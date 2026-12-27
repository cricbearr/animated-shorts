// Roshan Tales channel art from the lead's own drawing (design sheets, not video renders). Run from video/:
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/roshan_brand.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/roshan_brand.cjs && node -r ./scripts/canvas_shim.cjs out/roshan_brand.cjs
// Writes:
//   ../skill/roshan_concept.png                              character sheet (turnaround, faces, gestures, colours)
//   ../channel/roshan-tales/logo/logo_<a|b|c>.png            800x800 concepts; logo.png = the one in LOGO_PICK
//   ../channel/roshan-tales/logo/logo_sheet.png              circle and small-size previews
//   ../channel/roshan-tales/banner/banner.png                2560x1440; name and face inside the 1546x423 safe area
//   ../channel/roshan-tales/banner/banner_safe_preview.png   the same with the safe-area guides
import { createCanvas, GlobalFonts, Image } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "fs";
import { Pen, FrontOpts, SideOpts } from "../src/shared/actor/rig/toon";
import { ROSHAN, RT, roshanFront, roshanSide } from "../src/shared/roshan";

GlobalFonts.registerFromPath(process.cwd() + "/public/fonts/Montserrat-VF.ttf", "M");
const ROOT = process.cwd() + "/..";
const LOGO_PICK = "a";
type G = any;

/** draw Roshan's 600x1000 design box with its region (x0, y0, width w) placed at (dx, dy), dw wide */
const place = (g: G, draw: (p: Pen) => void, x0: number, y0: number, w: number, dx: number, dy: number, dw: number) => {
  const k = dw / w;
  g.save(); g.translate(dx - x0 * k, dy - y0 * k); g.scale(k, k); draw(new Pen(g)); g.restore();
};
const front = (o: FrontOpts) => (p: Pen) => roshanFront(p, o);
const side = (o: SideOpts) => (p: Pen) => roshanSide(p, { stance: 24, ...o });

/** flat colour with alternating rays from (cx, cy) and a soft glow */
const burst = (g: G, W: number, H: number, cx: number, cy: number, a: string, b: string, n: number, glow: number) => {
  g.fillStyle = a; g.fillRect(0, 0, W, H);
  g.fillStyle = b;
  const R = Math.hypot(W, H);
  for (let i = 0; i < n; i++) {
    const t0 = 0.07 + (i / n) * Math.PI * 2, t1 = t0 + Math.PI / n;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t0) * R, cy + Math.sin(t0) * R); g.lineTo(cx + Math.cos(t1) * R, cy + Math.sin(t1) * R); g.closePath(); g.fill();
  }
  const rg = g.createRadialGradient(cx, cy, 0, cx, cy, glow);
  rg.addColorStop(0, "rgba(255,255,255,0.32)"); rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
};

// ---------------------------------------------------------------- character sheet
{
  const W = 2400, H = 1500, c = createCanvas(W, H), g = c.getContext("2d") as G;
  g.fillStyle = "#f3ecdd"; g.fillRect(0, 0, W, H);
  g.fillStyle = RT.ink; g.font = "900 64px M"; g.fillText("ROSHAN", 60, 100);
  g.font = "600 28px M"; g.fillStyle = "#6a5a62"; g.fillText("the lead of Roshan Tales: the same man in every short", 62, 144);
  const label = (t: string, x: number, y: number) => { g.fillStyle = "#6a5a62"; g.font = "600 22px M"; g.fillText(t, x, y); };
  // big front
  place(g, front({ expr: "worry", gesture: { name: "shrug", k: 1 } }), 0, 0, 600, 70, 190, 690);
  // turnaround
  const turn: [string, (p: Pen) => void][] = [["front", front({})], ["3/4", front({ turn: 1, expr: "smile" })], ["side", side({})], ["3/4 rear", front({ back: true, turn: 1 })], ["rear", front({ back: true })]];
  turn.forEach(([n, d], i) => { const x = 800 + i * 310; place(g, d, 0, 0, 600, x, 150, 330); label(n, x + 120, 730); });
  g.fillStyle = "#d8cdb8"; g.fillRect(820, 692, 1520, 4);
  // faces (head only)
  const faces: FrontOpts["expr"][] = ["neutral", "worry", "nervous", "shock", "wow", "doubt", "smug", "joy", "pained", "angry"];
  faces.forEach((e, i) => {
    const x = 830 + (i % 5) * 310, y = 790 + Math.floor(i / 5) * 340;
    g.save(); g.beginPath(); g.rect(x, y, 270, 270); g.clip(); place(g, front({ expr: e }), 105, 118, 390, x, y, 270); g.restore();
    label(String(e), x + 90, y + 302);
  });
  // colours
  const sw: [string, string][] = [["T-shirt", ROSHAN.jacket], ["jeans", ROSHAN.pants], ["sneakers", ROSHAN.boots], ["hair", ROSHAN.hair!], ["skin", ROSHAN.skin!], ["channel teal", RT.teal], ["coral", RT.coral]];
  sw.forEach(([n, col], i) => { const x = 60 + i * 104; g.fillStyle = col; g.fillRect(x, 1370, 84, 60); g.strokeStyle = RT.ink; g.lineWidth = 4; g.strokeRect(x, 1370, 84, 60); g.fillStyle = "#6a5a62"; g.font = "600 15px M"; g.fillText(n, x, 1455); g.fillText(col, x, 1474); });
  writeFileSync(`${ROOT}/skill/roshan_concept.png`, c.toBuffer("image/png"));
}

// ---------------------------------------------------------------- logo concepts (800x800, shown as a circle)
{
  const S = 800, OUT = `${ROOT}/channel/roshan-tales/logo`;
  mkdirSync(OUT, { recursive: true });
  const bust = (g: G, o: FrontOpts) => place(g, front(o), 60, 100, 480, 0, 0, S);
  const concepts: Record<string, [string, (g: G) => void]> = {
    a: ["worried, teal", (g) => { burst(g, S, S, 400, 380, RT.teal, RT.tealRay, 18, 430); bust(g, { expr: "worry" }); }],
    b: ["shocked, coral", (g) => { burst(g, S, S, 400, 380, RT.coral, "#f47264", 18, 430); bust(g, { expr: "shock" }); }],
    c: ["nervous, navy", (g) => { burst(g, S, S, 400, 380, "#2b3f78", "#35508f", 18, 430); bust(g, { expr: "nervous" }); }],
  };
  const files: Record<string, Buffer> = {};
  for (const [k, [, fn]] of Object.entries(concepts)) {
    const c = createCanvas(S, S), g = c.getContext("2d") as G;
    fn(g); files[k] = c.toBuffer("image/png");
    writeFileSync(`${OUT}/logo_${k}.png`, files[k]);
  }
  writeFileSync(`${OUT}/logo.png`, files[LOGO_PICK]);
  // sheet: each concept as a circle, plus 88 px and 36 px circles on dark and light
  const W = 1500, H = 760, sh = createCanvas(W, H), g = sh.getContext("2d") as G;
  g.fillStyle = "#0f0f0f"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#fff"; g.font = "800 40px M"; g.fillText("Roshan Tales logo concepts", 50, 70);
  const circ = (img: any, x: number, y: number, d: number) => { g.save(); g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); g.clip(); g.drawImage(img, x, y, d, d); g.restore(); };
  Object.entries(files).forEach(([k, buf], i) => {
    const img = new Image(); img.src = buf;
    const x = 50 + i * 480;
    circ(img, x, 110, 420);
    g.fillStyle = "#fff"; g.font = "800 44px M"; g.fillText(k.toUpperCase(), x, 600);
    circ(img, x + 80, 560, 88); circ(img, x + 190, 586, 36);
    g.fillStyle = "#f9f9f9"; g.fillRect(x + 240, 560, 190, 88);
    circ(img, x + 250, 586, 36);
    g.fillStyle = "#0f0f0f"; g.font = "700 18px M"; g.fillText("Roshan Tales", x + 292, 610);
    g.fillStyle = "#aaa"; g.font = "500 22px M"; g.fillText(concepts[k][0], x, 690);
  });
  writeFileSync(`${OUT}/logo_sheet.png`, sh.toBuffer("image/png"));
}

// ---------------------------------------------------------------- banner (2560x1440)
{
  const W = 2560, H = 1440, OUT = `${ROOT}/channel/roshan-tales/banner`;
  mkdirSync(OUT, { recursive: true });
  const SAFE = { x: (W - 1546) / 2, y: (H - 423) / 2, w: 1546, h: 423 };
  const draw = (guides: boolean) => {
    const c = createCanvas(W, H), g = c.getContext("2d") as G;
    const k = 1.0, cx = SAFE.x + 200, top = SAFE.y + 16;       // his hair and head (design y 130..500) sit inside the safe area
    burst(g, W, H, cx, top + 235 * k, RT.teal, RT.tealRay, 28, 900);
    // floor: he stands full height on TVs, where the whole image shows
    const floorY = top + (968 - 130) * k;
    g.fillStyle = "#0f6d73"; g.fillRect(0, floorY - 26, W, H - floorY + 26);
    g.strokeStyle = RT.ink; g.lineWidth = 14; g.beginPath(); g.moveTo(0, floorY - 26); g.lineTo(W, floorY - 26); g.stroke();
    g.save(); g.translate(cx - 300 * k, top - 130 * k); g.scale(k, k); roshanFront(new Pen(g), { expr: "worry" }); g.restore();   // arms down: nothing is cut by the phone crop
    // wordmark
    const tx = SAFE.x + 420, ty = SAFE.y + 215;
    g.lineJoin = "round";
    let fs = 168; g.font = `900 ${fs}px M`;
    while (g.measureText("ROSHAN TALES").width > SAFE.w - 420 - 40) { fs -= 2; g.font = `900 ${fs}px M`; }
    const word = (txt: string, x: number, fill: string) => { g.lineWidth = 26; g.strokeStyle = RT.ink; g.strokeText(txt, x, ty); g.fillStyle = fill; g.fillText(txt, x, ty); };
    word("ROSHAN", tx, "#ffffff");
    word("TALES", tx + g.measureText("ROSHAN ").width, RT.shirt);
    g.font = "700 54px M"; g.lineWidth = 12; g.strokeStyle = RT.ink;
    const tag = "Ordinary days, gone wrong";
    g.strokeText(tag, tx + 6, ty + 95); g.fillStyle = "#ffffff"; g.fillText(tag, tx + 6, ty + 95);
    if (guides) {
      g.lineWidth = 6; g.setLineDash([24, 16]);
      g.strokeStyle = "#ff3b3b"; g.strokeRect(SAFE.x, SAFE.y, SAFE.w, SAFE.h);           // all devices
      g.strokeStyle = "#ffe14a"; g.strokeRect(3, (H - 423) / 2, 2554, 423);               // desktop max width
      g.strokeStyle = "#3bd1ff"; g.strokeRect((W - 1855) / 2, (H - 423) / 2, 1855, 423);  // tablet
    }
    return c.toBuffer("image/png");
  };
  writeFileSync(`${OUT}/banner.png`, draw(false));
  writeFileSync(`${OUT}/banner_safe_preview.png`, draw(true));
}
console.log("ok");
