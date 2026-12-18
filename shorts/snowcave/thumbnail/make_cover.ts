// Shorts cover for "Why He Dug Into the Snow" (thumbnail skill, 2026-12-18; see BRIEF.md).
// A flat 2D picture in the video's own drawing style, split by the snow's surface: above it, the rich climber frozen
// blue in front of his gold tent in the midnight blizzard; below it, the drift cut open: the guide warm in his
// candle-lit snow cave with a cup of tea. Run from video/:
//   npx esbuild ../shorts/snowcave/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --alias:three=$PWD/node_modules/three --outfile=node_modules/.sc_cover.cjs && node node_modules/.sc_cover.cjs [LINE1 LINE2] [out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, INK, bodyFront, OverInfo } from "../../../video/src/shared/actor/toon";
import * as D from "../../../video/src/videos/snowcave/stoon";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "WHO'S", L2 = process.argv[3] ?? "WARMER?", OUT = process.argv[4] ?? "../shorts/snowcave/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, p = new Pen(g);
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const glow = (x: number, y: number, r: number, st: [number, string][], clip?: P2[]) => { const q = g.createRadialGradient(x, y, 10, x, y, r); for (const [o, c] of st) q.addColorStop(o, c); g.fillStyle = q; if (clip) p.clip(clip, () => g.fillRect(0, 0, W, H)); else g.fillRect(0, 0, W, H); };
const SNOW_Y = (x: number) => 1060 + 26 * Math.sin(x * 0.006 + 0.7) + 14 * Math.sin(x * 0.017);

// ---------------- top: the midnight blizzard ----------------
{ const q = g.createLinearGradient(0, 0, 0, 1100); q.addColorStop(0, "#0f1c48"); q.addColorStop(0.7, "#2a4f9a"); q.addColorStop(1, "#4a72b8"); g.fillStyle = q; g.fillRect(0, 0, W, 1150); }
// far peaks
for (const [x, w, h2, c] of [[60, 520, 420, "#3a5a9a"], [620, 600, 480, "#33508e"], [330, 480, 300, "#4466a6"]] as [number, number, number, string][]) {
  p.poly([[x - w / 2, 1000], [x, 1000 - h2], [x + w / 2, 1000]], c, 0); p.poly([[x - w * 0.16, 1000 - h2 * 0.68], [x, 1000 - h2], [x + w * 0.16, 1000 - h2 * 0.68], [x + w * 0.06, 1000 - h2 * 0.62], [x - w * 0.04, 1000 - h2 * 0.7]], "#c8d8f2", 0);
}
// the gold tent, cold and dark (heater dead), the open door behind him
const TC: P2 = [600, 1060];
{ const dome: P2[] = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (i / 40); dome.push([TC[0] - 470 * Math.cos(a), TC[1] - 520 * Math.sin(a) ** 0.9]); }
  p.poly(dome, "#c89a2a", 16);
  p.clip(dome, () => { for (let k = 1; k < 7; k++) { const x = TC[0] - 470 + k * 134; p.stroke([[x, 1060], [TC[0] + (x - TC[0]) * 0.3, 545]], 7, "#8a6414"); }
    const q = g.createLinearGradient(0, 540, 0, 1060); q.addColorStop(0, "rgba(255,240,190,0.25)"); q.addColorStop(1, "rgba(20,30,80,0.35)"); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = TC[0] - 460 + 920 * hh(i, 3), y = 560 + 500 * hh(i, 4), r = 6 + 10 * hh(i, 5); p.poly([[x, y - r], [x + r * 0.3, y], [x, y + r], [x - r * 0.3, y]], "rgba(240,248,255,0.85)", 0); } });
  p.poly(dome, null, 16);
  for (const a of [0.5, -0.5]) { const pts: P2[] = []; for (let i = 0; i <= 30; i++) { const t = Math.PI * (i / 30); pts.push([TC[0] - 480 * Math.cos(t) * Math.cos(a), TC[1] - 530 * Math.sin(t) ** 0.9 + 18 * Math.sin(a) * Math.cos(t)]); } p.stroke(pts, 18, "#2e2a36"); }
  const door: P2[] = [[TC[0] - 190, 1060], [TC[0] - 190, 860]]; for (let i = 1; i < 16; i++) { const a = Math.PI * (1 - i / 16); door.push([TC[0] + 190 * Math.cos(a), 860 - 190 * Math.sin(a)]); } door.push([TC[0] + 190, 860], [TC[0] + 190, 1060]);
  p.poly(door, "#1c2240", 14); }
// the rich climber, frozen: pale blue, frost on his brows and hair, an icicle, goggles, arms clamped round himself
const K1 = 1.62, R1: P2 = [560, 690];
const over1 = (q: Pen, oi: OverInfo, layer: "body" | "head") => { if (layer === "head") { D.goggles(q, oi); D.frostFace(q, oi, 1); } };
g.save(); g.translate(R1[0] - 300 * K1, R1[1] - 300 * K1); g.scale(K1, K1);
bodyFront(new Pen(g), D.RICH_COLD, { mode: "stand", expr: "worry", talk: "teeth", gesture: { name: "cross", k: 1 }, look: 0.6, headTilt: -5, tilt: 2, seed: 41, light: -Math.PI / 4, over: over1 });
g.restore();
// shiver lines either side of his head
g.save(); g.translate(R1[0] - 330, R1[1] - 230); g.scale(1.65, 1.5); D.fxShiver(new Pen(g), 0.3); g.restore();
// a breath puff freezing in the air
g.save(); g.translate(R1[0] + 150, R1[1] + 40); g.scale(1.2, 1.2); D.fxBreath(new Pen(g), 0.35); g.restore();
// blizzard streaks and flakes over the top half
for (let i = 0; i < 70; i++) { const x = W * hh(i, 7) * 1.3 - 100, y = 1060 * hh(i, 8), L = 90 + 160 * hh(i, 9); const q = g.createLinearGradient(x, y, x - L, y - L * 0.32); q.addColorStop(0, "rgba(255,255,255,0.75)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.strokeStyle = q; g.lineWidth = 4 + 5 * hh(i, 10); g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L, y - L * 0.32); g.stroke(); }
for (let i = 0; i < 90; i++) { const x = W * hh(i, 11), y = 1060 * hh(i, 12), r = 3 + 8 * hh(i, 13); p.ell(x, y, r, r, "rgba(255,255,255,0.9)", 0); }

// ---------------- bottom: the drift cut open, the warm cave ----------------
const surf: P2[] = []; for (let x = 0; x <= W; x += 20) surf.push([x, SNOW_Y(x)]);
const below: P2[] = [...surf, [W, H], [0, H]];
p.poly(below, "#e8f0fb", 0);
p.clip(below, () => {
  // packed snow full of trapped air, a little bluer deeper down
  const q = g.createLinearGradient(0, 1060, 0, H); q.addColorStop(0, "#f4f8ff"); q.addColorStop(1, "#c4d6ee"); g.fillStyle = q; g.fillRect(0, 1000, W, 920);
  for (let i = 0; i < 260; i++) { const x = W * hh(i, 21), y = 1080 + 840 * hh(i, 22), r = 6 + 12 * hh(i, 23); g.fillStyle = "rgba(170,205,245,0.55)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "rgba(120,160,215,0.5)"; g.lineWidth = 2; g.stroke(); }
});
// the cave: a warm dome lit by a candle
const CC: P2 = [540, 1560];
const cave: P2[] = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (i / 40); cave.push([CC[0] - 420 * Math.cos(a), CC[1] - 430 * Math.sin(a) ** 0.85]); }
cave.push([CC[0] + 420, H + 20], [CC[0] - 420, H + 20]);
p.poly(cave, "#ffcf8a", 0);
glow(CC[0] + 250, CC[1] - 90, 620, [[0, "#ffe7b0"], [0.45, "#ffb860"], [1, "#e07a3a"]], cave);
p.clip(cave, () => { for (let i = 0; i < 40; i++) { const x = CC[0] - 400 + 800 * hh(i, 31), y = CC[1] - 420 + 380 * hh(i, 32); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 30 + 30 * hh(i, 33), Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } });
// the snow bench with an orange pad, the candle in its niche
// the snow bench along the back, an orange pad on it
p.poly([[CC[0] - 405, CC[1] - 40], [CC[0] + 405, CC[1] - 40], [CC[0] + 405, H + 20], [CC[0] - 405, H + 20]], "#f6dcc0", 0);
p.poly([[CC[0] - 405, CC[1] - 40], [CC[0] + 405, CC[1] - 40]], null, 12);
p.poly([[CC[0] - 330, CC[1] - 56], [CC[0] + 330, CC[1] - 56], [CC[0] + 330, CC[1] - 30], [CC[0] - 330, CC[1] - 30]], "#ff8a1e", 9);
{ const cx = CC[0] + 300, cy = CC[1] - 132; p.poly([[cx - 26, cy], [cx + 26, cy], [cx + 26, cy + 76], [cx - 26, cy + 76]], "#fff6e0", 8); glow(cx, cy - 34, 170, [[0, "rgba(255,250,210,0.95)"], [0.3, "rgba(255,200,110,0.5)"], [1, "rgba(255,150,60,0)"]], cave); p.poly([[cx, cy - 66], [cx + 16, cy - 26], [cx, cy - 6], [cx - 16, cy - 26]], "#fff2a0", 6); }
p.poly(cave.slice(0, 41), null, 18);
// the guide, warm: perched on the bench, eyes closed, a cup of tea steaming
const K2 = 1.28, G2: P2 = [470, 1330];
g.save(); g.translate(G2[0] - 300 * K2, G2[1] - 450 * K2); g.scale(K2, K2);
bodyFront(new Pen(g), D.GUIDE, { mode: "rise", pose: 0, prop: "teacup", expr: "smile_closed", look: 0, headTilt: 6, tilt: -2, seed: 23, light: Math.PI * 0.85 });
g.restore();
g.save(); g.translate(G2[0] + 130, G2[1] + 10); g.scale(1.2, 1.2); D.steam(new Pen(g), 0.3); g.restore();
// the vent through the roof: the ski pole and a warm wisp escaping into the storm
{ const vx = 880, vy = SNOW_Y(880); p.poly([[vx - 26, vy - 4], [vx + 26, vy - 4], [vx + 16, CC[1] - 395], [vx - 16, CC[1] - 395]], "#3a4f86", 6);
  p.stroke([[vx + 6, vy + 60], [vx + 40, vy - 170]], 13, "#2e3448"); p.ell(vx + 22, vy - 40, 30, 8, "#e8322e", 6); p.stroke([[vx + 38, vy - 166], [vx + 44, vy - 204]], 18, "#e8322e");
  g.save(); g.translate(vx - 110, vy - 300); g.scale(0.9, 0.9); D.steam(new Pen(g), 0.6); g.restore(); }
// a ragged snow lip along the surface
p.stroke(surf, 16, INK);
for (let i = 0; i < 18; i++) { const x = 64 * i + 30 * hh(i, 41), y = SNOW_Y(x) - 6 + 6 * hh(i, 44); p.ell(x, y, 26 + 30 * hh(i, 42), 10 + 12 * hh(i, 43), "#f6f9ff", 6, 0, 360, (hh(i, 45) - 0.5) * 20); }

// ---------------- the words: two lines in the upper band ----------------
let y = 230;
for (const [t, col, max] of [[L1, "#ffffff", 190], [L2, "#ffb84a", 210]] as [string, string, number][]) {
  let s = max; const f = () => { g.font = `900 ${s}px Mont`; return g.measureText(t).width + 34; }; while (f() > 960) s -= 4;
  g.textAlign = "center"; g.textBaseline = "alphabetic"; const m = g.measureText(t), asc = m.actualBoundingBoxAscent, b = y + asc;
  g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 26; g.shadowOffsetX = 8; g.shadowOffsetY = 12; g.lineWidth = 36; g.strokeStyle = "#1a102c"; g.strokeText(t, W / 2, b); g.restore();
  g.lineWidth = 36; g.strokeStyle = "#1a102c"; g.strokeText(t, W / 2, b); g.fillStyle = col; g.fillText(t, W / 2, b); console.log(t, s, "y", y, b); y = b + 44;
}
writeFileSync(OUT, cv.toBuffer("image/png"));
