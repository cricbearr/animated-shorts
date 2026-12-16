// Shorts cover for "Why He Wrote on the Edge of Every Coin" (thumbnail skill, 2026-12-16; see BRIEF.md).
// A flat 2D picture in the video's own drawing style: the thief from stoon.ts on the shared rig, his shears, and the coin
// (drawn flat here, with a worried sun) about to lose a slice. Run from video/:
//   npx esbuild ../shorts/coinedge/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --alias:three=$PWD/node_modules/three --outfile=node_modules/.ce_cover.cjs && node node_modules/.ce_cover.cjs [LINE1 LINE2] [out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, INK, bodyFront } from "../../../video/src/shared/actor/toon";
import * as D from "../../../video/src/videos/coinedge/stoon";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "SHAVING", L2 = process.argv[3] ?? "MONEY?", OUT = process.argv[4] ?? "../shorts/coinedge/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, p = new Pen(g);
const at = (x: number, y: number, s: number, r: number, d: (p: Pen) => void, sy = s) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, sy); d(new Pen(g)); g.restore(); };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---- the alley wall at night: big calm bricks, navy, a warm lamp pool behind his head ----
const mixc = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i2) => Math.round(v + (b[i2] - v) * k)).join(",")})`;
const lampK = (x: number, y: number) => Math.max(0, 1 - Math.hypot((x - 560) / 760, (y - 930) / 860)) ** 0.8;
g.fillStyle = "#1b2a5c"; g.fillRect(0, 0, W, H);
const glow = (x: number, y: number, r: number, st: [number, string][]) => { const q = g.createRadialGradient(x, y, 10, x, y, r); for (const [o, c] of st) q.addColorStop(o, c); g.fillStyle = q; g.fillRect(0, 0, W, H); };
glow(560, 930, 820, [[0, "#b8661e"], [0.6, "#7a4a3a"], [1, "#1b2a5c"]]);
const bh = 118, bw = 268;
for (let r = 0; r < 17; r++) for (let c = -1; c < 5; c++) {
  const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh, v = 0.92 + 0.16 * hh(r * 7 + c, 3), k = lampK(x + bw / 2, y + bh / 2);
  const q = Math.min(1, k * 1.3), A = [43 * v, 64 * v, 132 * v], M = [196 * v, 104 * v, 62 * v], Z = [255 * v, 186 * v, 74 * v];
  g.fillStyle = q < 0.4 ? mixc(A, M, q / 0.4) : mixc(M, Z, (q - 0.4) / 0.6); g.beginPath(); g.roundRect(x + 5, y + 5, bw - 10, bh - 10, 12); g.fill();
}
glow(540, 960, 1250, [[0, "rgba(10,12,40,0)"], [0.62, "rgba(10,12,40,0)"], [1, "rgba(10,12,40,0.6)"]]);

// ---- the thief: head about half the width, shoulders low in the frame ----
const K = 2.28, TX = 560 - 300 * K, TY = 905 - 361 * K;
const toC = (x: number, y: number): P2 => [TX + x * K, TY + y * K];
const C: P2 = [392, 1420], R = 276, CUT = -0.95;                       // the coin; CUT = the direction of the slice (rad)
at(TX, TY, K, 0, (q) => bodyFront(q, D.THIEF, { mode: "stand", expr: "scheme", look: -0.9, headTilt: -6, tilt: 2, seed: 17, light: -Math.PI / 4, noArms: true, over: () => {} }));

// ---- the barrel he works on, with the heap of stolen silver shavings ----
p.poly([[40, 1770], [1040, 1770], [1090, 1960], [-10, 1960]], "#a8642e", 18); p.ell(540, 1770, 500, 74, "#d99a52", 18);
for (const [x0, w0] of [[250, 300], [520, 380], [330, 250]]) p.stroke([[x0, 1752 + (x0 % 40)], [x0 + w0, 1752 + (x0 % 40)]], 6, "#b87838");
// (curls of metal, not a smooth white mound: that read as powder)
for (let i = 0; i < 24; i++) { const row = i < 9 ? 0 : i < 16 ? 1 : i < 21 ? 2 : 3, n0 = [0, 9, 16, 21][row], cnt = [9, 7, 5, 3][row], u = (i - n0 + 0.5) / cnt - 0.5, x = 806 + u * [350, 268, 180, 90][row] + 10 * (hh(i, 5) - 0.5), y = 1776 - row * 44 + 10 * (hh(i, 6) - 0.5), s = 0.36 + 0.1 * hh(i, 7), ro = (hh(i, 8) - 0.5) * 1.6;
  g.save(); g.translate(x, y); g.rotate(ro); g.scale(s, s); g.translate(-152, -80); const q = new Pen(g); q.poly([[10, 124], [70, 44], [158, 16], [248, 42], [298, 120], [236, 108], [158, 84], [80, 108]], i % 3 === 0 ? "#b4c4da" : i % 3 === 1 ? "#dfe9f4" : "#c8d5e6", 24); q.stroke([[72, 82], [160, 48], [240, 74]], 12, "#ffffff"); g.restore(); }

// ---- the coin: a thick silver disc turned a little to the right, its sun scared of the blades ----
const disc = (cx: number, cy: number, r: number): P2[] => { const o: P2[] = []; const d = 0.8; for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2, t = Math.atan2(Math.sin(a - CUT), Math.cos(a - CUT)), m = Math.cos(t) > d ? d / Math.cos(t) : 1; o.push([cx + r * m * Math.cos(a), cy + r * m * Math.sin(a)]); } return o; };
const far = disc(C[0] - 44, C[1] + 34, R), face = disc(C[0], C[1], R);
g.save(); g.shadowColor = "rgba(8,8,30,0.55)"; g.shadowBlur = 50; g.shadowOffsetY = 26; p.poly(far, "#7d90b2", 24); g.restore();
for (let i = 0; i <= 14; i++) { const u = i / 14; const q = disc(C[0] - 44 * (1 - u), C[1] + 34 * (1 - u), R); p.poly(q, i % 14 === 0 ? "#7d90b2" : "#a9bbd4", 0); }
p.poly(face, "#eaf1f9", 17);
p.clip(face, () => { p.ell(C[0], C[1], R * 0.87, R * 0.87, "#cbd8e8", 9); g.save(); g.translate(C[0], C[1]); g.rotate(-0.7); g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(-400, -150, 800, 62); g.fillRect(-400, -66, 800, 22); g.restore(); });
for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.1, n = 0.2, r0 = R * 0.52, r1 = R * (i % 2 ? 0.7 : 0.8); if (Math.cos(a - CUT) > 0.8) continue; p.poly([[C[0] + r0 * Math.cos(a - n), C[1] + r0 * Math.sin(a - n)], [C[0] + r1 * Math.cos(a), C[1] + r1 * Math.sin(a)], [C[0] + r0 * Math.cos(a + n), C[1] + r0 * Math.sin(a + n)]], "#ffffff", 8); }
p.ell(C[0], C[1], R * 0.53, R * 0.53, "#ffffff", 13);
for (const s of [-1, 1]) { const ex = C[0] + s * 54, ey = C[1] - 16; p.ell(ex, ey, 39, 46, "#ffffff", 9); p.ell(ex + 15, ey - 17, 16, 19, INK, 0); p.ell(ex + 20, ey - 23, 5, 6, "#ffffff", 0); p.stroke([[ex - s * 30, ey - 76 ], [ex + s * 24, ey - 60]], 12); }
{ const m: P2[] = []; for (let i = 0; i <= 24; i++) m.push([C[0] - 56 + i * 4.7, C[1] + 74 + 11 * Math.sin(i * 0.95)]); p.stroke(m, 12); }
{ const dx = C[0] - 172, dy = C[1] - 84, dr: P2[] = [[dx, dy - 62]]; for (let i = 0; i <= 20; i++) { const a = -0.5 + (i / 20) * 4.14; dr.push([dx + 34 * Math.cos(a), dy + 34 * Math.sin(a)]); } p.poly(dr, "#5cc2f8", 11); p.ell(dx - 10, dy + 6, 7, 12, "#ffffff", 0); }
// the raw cut edge shines
{ const c0 = CUT, d = R * 0.8, hw = R * 0.58, n: P2 = [Math.cos(c0), Math.sin(c0)], t: P2 = [-n[1], n[0]]; p.stroke([[C[0] + n[0] * d - t[0] * hw, C[1] + n[1] * d - t[1] * hw], [C[0] + n[0] * d + t[0] * hw, C[1] + n[1] * d + t[1] * hw]], 13, "#ffffff"); }

// ---- arms: his left hand holds the coin from below, his right works the shears ----
const limb = (S: P2, Hd: P2, E: P2, hand: "none") => D.limb(p, S, Hd, E, 48, D.THIEF.jacket, D.THIEF.skin!, hand);
const SR = toC(357, 509);
// the slice he has just cut off, lifting away from the coin
const n: P2 = [Math.cos(CUT), Math.sin(CUT)], tv: P2 = [-n[1], n[0]], cc: P2 = [C[0] + n[0] * R * 0.8, C[1] + n[1] * R * 0.8];
{ const cap: P2[] = [], th = Math.acos(0.8), o: P2 = [n[0] * 44 - tv[0] * 14, n[1] * 44 - tv[1] * 14]; for (let i = 0; i <= 20; i++) { const a = CUT - th + (2 * th * i) / 20; cap.push([C[0] + R * Math.cos(a) + o[0], C[1] + R * Math.sin(a) + o[1]]); }
  p.poly(cap.map(([x, y]) => [x - 30, y + 22] as P2), "#8ea2c4", 15); p.poly(cap, "#f2f7fd", 15); }
// the shears come along the cut from the lower right: tip at (40,200) of 500 x 400, the fist at about (338,200)
const ss = 1.16, sr = Math.atan2(tv[1], tv[0]), tip: P2 = [cc[0] - tv[0] * 24 + n[0] * 14, cc[1] - tv[1] * 24 + n[1] * 14];
const loc = (x: number, y: number): P2 => [tip[0] + ss * ((x - 40) * Math.cos(sr) - (y - 200) * Math.sin(sr)), tip[1] + ss * ((x - 40) * Math.sin(sr) + (y - 200) * Math.cos(sr))];
limb(SR, loc(352, 206), [1000, 1385], "none");
g.save(); g.translate(tip[0], tip[1]); g.rotate(sr); g.scale(ss, ss); g.translate(-40, -200); D.shears(new Pen(g), 0.5); g.restore();
// thumb and fingers on the coin's lower left edge
at(C[0] - R * 0.78 - 60, C[1] + R * 0.5 - 60, 0.9, 0.5, (q) => D.pinch(q)); 
// silver flecks falling onto the heap, one glint
for (let i = 0; i < 16; i++) { const x = 725 + 150 * hh(i, 1), y = 1440 + 190 * hh(i, 2), s = 8 + 11 * hh(i, 3); p.poly([[x - s, y], [x, y - s * 0.6], [x + s, y], [x, y + s * 0.6]], i % 3 ? "#f4f9ff" : "#b9c8dc", 5); }
at(C[0] + R * 0.83 - 96, C[1] + R * 0.52 - 96, 0.64, 0, (q) => D.glint(q, 0.5));

// ---- the words: two lines in the upper band, clear of the Shorts UI ----
let y = 250;
for (const [t, col, max] of [[L1, "#ffffff", 190], [L2, "#ffe14a", 218]] as [string, string, number][]) {
  let s = max; const f = () => { g.font = `900 ${s}px Mont`; return g.measureText(t).width + 34; }; while (f() > 940) s -= 4;
  g.textAlign = "center"; g.textBaseline = "alphabetic"; const m = g.measureText(t), asc = m.actualBoundingBoxAscent, b = y + asc;
  g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 26; g.shadowOffsetX = 8; g.shadowOffsetY = 12; g.lineWidth = 36; g.strokeStyle = "#1a102c"; g.strokeText(t, W / 2, b); g.restore();
  g.lineWidth = 36; g.strokeStyle = "#1a102c"; g.strokeText(t, W / 2, b); g.fillStyle = col; g.fillText(t, W / 2, b); console.log(t, s, "y", y, b); y = b + 48;
}
writeFileSync(OUT, cv.toBuffer("image/png"));
