// Channel logo concepts (YouTube profile picture, 800x800, shown as a circle) built from the KC mascot.
// A design sheet, not a video render. Run from video/:
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/logo_sheet.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=/tmp/logo_sheet.cjs && node /tmp/logo_sheet.cjs
// Writes ../channel/logo/logo_<a|b|c>.png (800x800) and ../channel/logo/logo_sheet.png (circle + small-size previews).
import { createCanvas, GlobalFonts, Image } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "fs";
import { drawMascot, KC } from "../src/shared/mascot";

GlobalFonts.registerFromPath(process.cwd() + "/public/fonts/Montserrat-VF.ttf", "M");
const OUT = process.cwd() + "/../channel/logo";
mkdirSync(OUT, { recursive: true });
const S = 800;

// sunburst: alternating rays around (cx, cy)
const burst = (g: any, cx: number, cy: number, a: string, b: string, n = 18, rot = 0) => {
  g.fillStyle = a; g.fillRect(0, 0, S, S);
  g.fillStyle = b;
  for (let i = 0; i < n; i++) {
    const t0 = rot + (i / n) * Math.PI * 2, t1 = t0 + Math.PI / n;
    g.beginPath(); g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(t0) * 1400, cy + Math.sin(t0) * 1400);
    g.lineTo(cx + Math.cos(t1) * 1400, cy + Math.sin(t1) * 1400);
    g.closePath(); g.fill();
  }
  // soft glow in the middle
  const rg = g.createRadialGradient(cx, cy, 0, cx, cy, 420);
  rg.addColorStop(0, "rgba(255,255,255,0.35)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, S, S);
};

// place a region of the 600x1000 mascot box (x0,y0,w) into the logo at (dx,dy) with width dw
const place = (g: any, opts: any, x0: number, y0: number, w: number, dx: number, dy: number, dw: number) => {
  const k = dw / w;
  g.save(); g.translate(dx - x0 * k, dy - y0 * k); g.scale(k, k); drawMascot(g, opts); g.restore();
};

const concepts: Record<string, (g: any) => void> = {
  // A: hero bust, grin, purple burst
  a: (g) => {
    burst(g, 400, 330, "#5a32a3", "#6f45c2", 20, 0.05);
    place(g, { pose: "hero", expr: "grin", wind: 0.25 }, 90, 50, 420, 85, 90, 630);
  },
  // B: peek over the bottom edge with a wink, orange burst, ledge in purple
  b: (g) => {
    burst(g, 400, 470, "#ff8a1f", "#ffa04a", 18, 0.1);
    place(g, { pose: "peek", expr: "wink", wind: 0.4 }, 70, 560, 460, 95, 150, 610);
    g.fillStyle = KC.suit; g.fillRect(0, 640, S, 200);
    g.strokeStyle = KC.ink; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 640); g.lineTo(S, 640); g.stroke();
    // redraw hands over the ledge edge so the fingers grip it
    g.save(); g.beginPath(); g.rect(0, 560, S, 100); g.clip();
    place(g, { pose: "peek", expr: "wink", wind: 0.4 }, 70, 560, 460, 95, 150, 610);
    g.restore();
  },
  // C: chai sip, smug, lime burst
  c: (g) => {
    burst(g, 400, 360, "#7cc02e", "#93d64a", 20, 0.0);
    place(g, { pose: "sip", expr: "smug", look: 0.5, wind: 0.15 }, 70, 50, 440, 75, 95, 650);
  },
};

const files: Record<string, Buffer> = {};
for (const [k, fn] of Object.entries(concepts)) {
  const c = createCanvas(S, S), g = c.getContext("2d") as any;
  fn(g);
  files[k] = c.toBuffer("image/png");
  writeFileSync(`${OUT}/logo_${k}.png`, files[k]);
}

// sheet: each concept as a circle (big), plus 88 px and 36 px circles, on YouTube-dark and light rows
const W = 1500, H = 820;
const sh = createCanvas(W, H), g = sh.getContext("2d") as any;
g.fillStyle = "#0f0f0f"; g.fillRect(0, 0, W, H);
g.fillStyle = "#fff"; g.font = "800 40px M"; g.fillText("Krrish Clips logo concepts", 50, 70);
const circ = (img: any, x: number, y: number, d: number) => {
  g.save(); g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); g.clip(); g.drawImage(img, x, y, d, d); g.restore();
};
Object.entries(files).forEach(([k, buf], i) => {
  const img = new Image(); img.src = buf;
  const x = 50 + i * 480;
  circ(img, x, 110, 420);
  g.fillStyle = "#fff"; g.font = "800 44px M"; g.fillText(k.toUpperCase(), x, 600);
  circ(img, x + 80, 560, 88);
  circ(img, x + 190, 586, 36);
  g.fillStyle = "#f9f9f9"; g.fillRect(x + 240, 560, 180, 88);
  circ(img, x + 250, 586, 36);
  g.fillStyle = "#0f0f0f"; g.font = "700 18px M"; g.fillText("Krrish Clips", x + 292, 610);
});
g.fillStyle = "#aaa"; g.font = "500 22px M";
g.fillText("A: hero bust     B: peeking cameo (wink)     C: chai sip (smug)      small circles = channel icon / comment size", 50, 720);
writeFileSync(`${OUT}/logo_sheet.png`, sh.toBuffer("image/png"));
console.log("ok");
