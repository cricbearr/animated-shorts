// YouTube channel banner, 2560x1440. Name and KC sit inside the 1546x423 centre safe area (what phones show).
// Run from video/ (needs @napi-rs/canvas):
//   npx esbuild scripts/banner.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --outfile=/tmp/banner.cjs
//   NODE_PATH=$PWD/node_modules node /tmp/banner.cjs
// Writes ../channel/banner/banner.png and banner_safe_preview.png (safe-area guides drawn on top).
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "fs";
import { drawMascot, KC } from "../src/shared/mascot";

GlobalFonts.registerFromPath(process.cwd() + "/public/fonts/Montserrat-VF.ttf", "M");
const OUT = process.cwd() + "/../channel/banner";
mkdirSync(OUT, { recursive: true });
const W = 2560, H = 1440;
const SAFE = { x: (W - 1546) / 2, y: (H - 423) / 2, w: 1546, h: 423 };

const draw = (guides: boolean) => {
  const c = createCanvas(W, H), g = c.getContext("2d") as any;
  // purple sunburst from the mascot's side
  const cx = SAFE.x + 220, cy = H / 2;
  g.fillStyle = "#5a32a3"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#6c42bd";
  const n = 28;
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * Math.PI * 2, t1 = t0 + Math.PI / n;
    g.beginPath(); g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(t0) * 3200, cy + Math.sin(t0) * 3200);
    g.lineTo(cx + Math.cos(t1) * 3200, cy + Math.sin(t1) * 3200);
    g.closePath(); g.fill();
  }
  const rg = g.createRadialGradient(cx, cy, 0, cx, cy, 900);
  rg.addColorStop(0, "rgba(255,255,255,0.32)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, W, H);

  // lime ledge across the bottom of the safe area; KC peeks over it with a wink
  const ledgeY = SAFE.y + SAFE.h - 40;
  const k = 0.95;                       // mascot box scale: peek head+hands span y 560..900 -> ~320 px tall
  const mx = cx - 300 * k, my = ledgeY - 900 * k;
  const kc = () => { g.save(); g.translate(mx, my); g.scale(k, k); drawMascot(g, { pose: "peek", expr: "wink", wind: 0.4 }); g.restore(); };
  kc();
  g.fillStyle = KC.cape; g.fillRect(0, ledgeY, W, H - ledgeY);
  g.fillStyle = "#6fb02a"; g.fillRect(0, ledgeY + 70, W, H - ledgeY - 70);
  g.strokeStyle = KC.ink; g.lineWidth = 14;
  g.beginPath(); g.moveTo(0, ledgeY); g.lineTo(W, ledgeY); g.stroke();
  // fingers back over the ledge edge
  g.save(); g.beginPath(); g.rect(0, ledgeY - 60, W, 100); g.clip(); kc(); g.restore();

  // wordmark: white with ink outline, orange accent
  const tx = SAFE.x + 460, ty = SAFE.y + 215;
  g.lineJoin = "round";
  let fs = 168; g.font = `900 ${fs}px M`;
  while (g.measureText("KRRISH CLIPS").width > SAFE.w - 460 - 50) { fs -= 2; g.font = `900 ${fs}px M`; }
  const word = (txt: string, x: number, fill: string) => {
    g.lineWidth = 26; g.strokeStyle = KC.ink; g.strokeText(txt, x, ty);
    g.fillStyle = fill; g.fillText(txt, x, ty);
  };
  word("KRRISH", tx, "#ffffff");
  const kw = g.measureText("KRRISH ").width;
  word("CLIPS", tx + kw, KC.mask);
  g.font = "700 54px M";
  g.lineWidth = 12; g.strokeStyle = KC.ink;
  const tag = "Everyday mysteries, animated";
  g.strokeText(tag, tx + 6, ty + 95); g.fillStyle = "#ffffff"; g.fillText(tag, tx + 6, ty + 95);

  if (guides) {
    g.lineWidth = 6; g.setLineDash([24, 16]);
    g.strokeStyle = "#ff3b3b"; g.strokeRect(SAFE.x, SAFE.y, SAFE.w, SAFE.h);            // all devices
    g.strokeStyle = "#ffe14a"; g.strokeRect((W - 2560) / 2 + 3, (H - 423) / 2 - 0, 2554, 423); // desktop max width
    g.strokeStyle = "#3bd1ff"; g.strokeRect((W - 1855) / 2, (H - 423) / 2, 1855, 423);  // tablet
  }
  return c.toBuffer("image/png");
};
writeFileSync(`${OUT}/banner.png`, draw(false));
writeFileSync(`${OUT}/banner_safe_preview.png`, draw(true));
console.log("ok");
