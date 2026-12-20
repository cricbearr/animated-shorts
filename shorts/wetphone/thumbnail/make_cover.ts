// Shorts cover for "Why He Never Puts a Wet Phone in Rice" (thumbnail skill, 2026-12-20; see BRIEF.md).
// A flat 2D picture in the video's own drawing style (shared rig + wetphone/stoon.ts): the buddy, smug, shoving his
// dripping phone into a giant sack of rice (L4), grains flying, one grain already at the port. Run from video/:
//   npx esbuild ../shorts/wetphone/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --alias:three=$PWD/node_modules/three --outfile=node_modules/.wp_cover.cjs && node node_modules/.wp_cover.cjs [LINE1 LINE2] [out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/videos/wetphone/toon";
import * as D from "../../../video/src/videos/wetphone/stoon";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "NEVER MAKE", L2 = process.argv[3] ?? "THIS MISTAKE", OUT = process.argv[4] ?? "../shorts/wetphone/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, p = new Pen(g);
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const INK = "#1a1a2e";

// ---- the kitchen wall: the video's sky blue, deeper at the top behind the words, a soft light behind the head ----
{ const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#2f6fb8"); q.addColorStop(0.36, "#6fb6e6"); q.addColorStop(1, "#bfe4f6"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
for (let x = -20; x < W; x += 54) { g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(x, 0, 18, H); }
{ const q = g.createRadialGradient(540, 860, 40, 540, 860, 560); q.addColorStop(0, "rgba(255,250,225,0.6)"); q.addColorStop(1, "rgba(255,250,225,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }

// ---- the buddy behind the counter, big: head centre at about y 700, leaning toward the sack ----
const S = 2.0, OX = 420 - 300 * S, OY = 720 - 309 * S;
g.save(); g.translate(OX, OY); g.scale(S, S);
bodyFront(new Pen(g), D.BUDDY, { mode: "stand", expr: "smug", look: 0.35, headTilt: 5, tilt: 3, noArms: true, light: -2.2, seed: 41 });
g.restore();
const C = (x: number, y: number): P2 => [OX + x * S, OY + y * S];   // card units -> cover pixels

// ---- the counter (wood front to the bottom edge, a stone top) ----
const CT = 1580;
{ const q = g.createLinearGradient(0, CT, 0, H); q.addColorStop(0, "#d8954e"); q.addColorStop(1, "#a8683a"); g.fillStyle = q; g.fillRect(0, CT, W, H - CT); }
for (const x of [20, 380, 740]) p.poly([[x + 20, CT + 70], [x + 320, CT + 70], [x + 320, H + 20], [x + 20, H + 20]], "#c98a4a", 8);
p.poly([[-20, CT - 34], [W + 20, CT - 34], [W + 20, CT + 22], [-20, CT + 22]], "#eeeae2", 10);

// ---- the giant sack on the counter: a soft canvas sack bulging out, a rolled top, rice heaped high in its mouth ----
const SX = 560, ST = 1130, SW = 400;
g.fillStyle = "#efe2c2"; g.strokeStyle = INK; g.lineWidth = 12; g.lineJoin = "round";
g.beginPath(); g.moveTo(SX - SW * 0.88, ST + 40);
g.bezierCurveTo(SX - SW * 1.12, ST + 220, SX - SW * 1.1, CT - 120, SX - SW * 0.9, CT - 30);
g.quadraticCurveTo(SX, CT + 6, SX + SW * 0.9, CT - 30);
g.bezierCurveTo(SX + SW * 1.1, CT - 120, SX + SW * 1.12, ST + 220, SX + SW * 0.88, ST + 40);
g.closePath(); g.fill(); g.stroke();
for (let i = 0; i < 7; i++) { const x = SX - SW * 0.6 + i * SW * 0.2; p.stroke([[x, ST + 110], [x + 14 * Math.sin(i * 2), CT - 60]], 5, "rgba(150,120,70,0.28)"); }
p.poly([[SX - SW * 0.94, ST + 8], [SX + SW * 0.94, ST + 8], [SX + SW * 0.9, ST + 70], [SX - SW * 0.9, ST + 70]], "#e2d0a8", 10);
p.ell(SX, ST + 10, SW * 0.92, 58, "#b8a07a", 10);
const grain = (x: number, y: number, s: number, a: number) => { g.save(); g.translate(x, y); g.rotate(a); p.ell(0, 0, 28 * s, 12 * s, "#fbf6ea", 4.5 * s); p.ell(-7 * s, -3.5 * s, 11 * s, 3.8 * s, "#ffffff", 0); g.restore(); };
// back half of the heap
for (let i = 0; i < 90; i++) { const u = hh(i, 1) * 2 - 1, x = SX + u * SW * 0.86, y = ST + 6 - 90 * (1 - u * u) + 50 * hh(i, 2); grain(x, y, 1.0 + 0.25 * hh(i, 3), hh(i, 4) * 3.1); }

// ---- the sack reads as rice: a big RICE label on its front and grains spilling over the rim ----
g.save(); g.translate(SX, ST + 250); g.rotate(-0.03); g.scale(1.1, 1.1); g.translate(-250, -180); D.riceLabel(p); g.restore();
// front half of the heap (in the mouth, below the phone)
for (let i = 0; i < 60; i++) { const u = hh(i, 21) * 2 - 1, x = SX + u * SW * 0.8, y = ST - 6 - 40 * (1 - u * u) + 60 * hh(i, 22); grain(x, y, 1.05 + 0.25 * hh(i, 23), hh(i, 24) * 3.1); }

// ---- the wet phone, held up over the open sack, dripping a stream of water into the rice ----
const ph: P2 = [770, 700], PH = 340, ROT = -0.1;
const bot: P2 = [ph[0] - Math.sin(ROT) * PH * 0.5, ph[1] + Math.cos(ROT) * PH * 0.5], top: P2 = [ph[0] + Math.sin(ROT) * PH * 0.5, ph[1] - Math.cos(ROT) * PH * 0.5];
// the water running off the bottom edge: a wobbly stream and big falling drops, a splash in the rice
{ const pts: P2[] = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([bot[0] - 10 + 8 * Math.sin(t * 9), bot[1] + t * (ST - 40 - bot[1])]); }
  p.line(pts, "#3fa8e8", 22, true); p.stroke(pts.map(([x, y]) => [x - 4, y] as P2), 6, "#dff4ff");
  for (const [dx, dy, s2] of [[-60, 60, 22], [44, 110, 18], [-30, 170, 26], [60, 210, 16]] as const) { const x = bot[0] + dx, y = bot[1] + dy;
    p.poly([[x, y - s2 * 1.7], [x + s2, y], [x, y + s2], [x - s2, y]], "#5ab8f0", 5); p.dot(x - s2 * 0.3, y - s2 * 0.3, s2 * 0.3, "#ffffff"); }
  for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI; p.stroke([[bot[0] - 10 + 30 * Math.cos(a), ST - 36 + 12 * Math.sin(a)], [bot[0] - 10 + 62 * Math.cos(a), ST - 44 + 26 * Math.sin(a)]], 8, "#3fa8e8"); } }
D.phone2D(p, ph, PH, ROT, "dead", 1, 0, 5);
// water beading all over it (bigger than the phone's own drops) and dripping off both sides
for (let i = 0; i < 6; i++) { const x = ph[0] + (hh(i, 31) - 0.5) * 150, y = ph[1] + (hh(i, 32) - 0.3) * 260, s2 = 14 + 8 * hh(i, 33); p.poly([[x, y - s2 * 1.6], [x + s2, y], [x, y + s2], [x - s2, y]], "rgba(190,236,255,0.95)", 4); p.dot(x - s2 * 0.3, y - s2 * 0.25, s2 * 0.28, "#ffffff"); }

// ---- his arm: a whole forearm from the shoulder, out and up to a grip on the phone's right edge (clear of the screen) ----
const sh = C(380, 470), elb: P2 = [sh[0] + 290, sh[1] + 10], fistP: P2 = [ph[0] + 92, ph[1] + 40];
p.stroke([sh, elb], 124, INK); p.stroke([sh, elb], 102, D.BUDDY.jacket);
p.stroke([elb, fistP], 82, INK); p.stroke([elb, fistP], 62, D.BUDDY.skin!);
p.ell(fistP[0], fistP[1], 58, 52, D.BUDDY.skin!, 10);
for (const k of [-1, 0, 1]) p.stroke([[fistP[0] - 26 + k * 22, fistP[1] + 34], [fistP[0] - 22 + k * 22, fistP[1] + 6]], 7, INK);
// the other arm holds the sack open
const sh2 = C(222, 470), el2: P2 = [sh2[0] - 120, sh2[1] + 180], h2: P2 = [SX - SW * 0.86, ST + 30];
p.stroke([sh2, el2], 124, INK); p.stroke([sh2, el2], 102, D.BUDDY.jacket);
p.stroke([el2, h2], 82, INK); p.stroke([el2, h2], 62, D.BUDDY.skin!);
p.ell(h2[0], h2[1], 58, 52, D.BUDDY.skin!, 10);

// ---- he's soaked too: water dripping off his quiff and chin, a puddle on the counter ----
for (const [x, y, s2] of [[OX + 175 * S, OY + 150 * S, 20], [OX + 420 * S, OY + 175 * S, 18], [OX + 300 * S, OY + 470 * S, 16]] as const) { p.poly([[x, y - s2 * 1.7], [x + s2, y], [x, y + s2], [x - s2, y]], "rgba(150,220,255,0.95)", 5); p.dot(x - s2 * 0.3, y - s2 * 0.3, s2 * 0.3, "#ffffff"); }
p.ell(SX + 300, CT - 6, 150, 18, "rgba(150,220,255,0.8)", 5);

// ---- the words: two lines in the upper band, clear of the Shorts UI ----
let y = 236;
for (const [t, col, max] of [[L1, "#ffffff", 150], [L2, "#ffe14a", 160]] as [string, string, number][]) {
  let s = max; const f = () => { g.font = `900 ${s}px Mont`; return g.measureText(t).width + 34; }; while (f() > 980) s -= 4;
  g.textAlign = "center"; g.textBaseline = "alphabetic"; const m = g.measureText(t), asc = m.actualBoundingBoxAscent, b = y + asc;
  g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 26; g.shadowOffsetX = 8; g.shadowOffsetY = 12; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(t, W / 2, b); g.restore();
  g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(t, W / 2, b); g.fillStyle = col; g.fillText(t, W / 2, b); console.log(t, s, "y", y, b); y = b + 44;
}
writeFileSync(OUT, cv.toBuffer("image/png"));
