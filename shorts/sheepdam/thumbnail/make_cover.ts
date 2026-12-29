// Cover of "Why He Let Sheep Ruin His Dam" (thumbnail skill, 2026-12-29; see BRIEF.md). The farmer stands on his new dam with open arms, delighted, while a herd tramples it to crumbs under a black
// sky. It says nothing about what the hooves are good for. Drawn flat from the short's own people and sheep. Run from video/:
//   npx esbuild ../shorts/sheepdam/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.sd_cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.sd_cover.cjs [out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { FARMER } from "../../../video/src/videos/sheepdam/people";
import { billows } from "../../../video/src/videos/sheepdam/paint";
import { BOSS, SheepOpts, drawSheep, scarf } from "../../../video/src/videos/sheepdam/sheep";

GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const OUT = process.argv[2] ?? "../shorts/sheepdam/thumbnail/cover.png", W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#15101f", CREST = 1350;
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const lin = (y0: number, y1: number, s: [number, string][]) => { const q = g.createLinearGradient(0, y0, 0, y1); for (const [k, c] of s) q.addColorStop(k, c); return q; };

// ---- the black sky, with a pale strip of light over the hills ----
g.fillStyle = lin(0, 1150, [[0, "#1b2547"], [0.5, "#34466f"], [0.8, "#7f9ab8"], [1, "#d8e2dc"]]); g.fillRect(0, 0, W, H);
const PUFF = billows().map((t) => { const im = t.image as { width: number; height: number; data: Uint8Array }, n = im.width, c = createCanvas(n, n), d = c.getContext("2d") as any, z = d.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let j = 0; j < 4; j++) z.data[(y * n + x) * 4 + j] = im.data[((n - 1 - y) * n + x) * 4 + j] * [0.62, 0.68, 0.92, 1][j]; d.putImageData(z, 0, 0); return c; });
for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { const R = 620 + 200 * rnd(i + r * 7), x = -80 + i * 300 + 160 * rnd(i + r * 31), y = 690 - r * 175 + 60 * rnd(i + r * 17); g.save(); g.translate(x, y); if ((i + r) % 2) g.scale(-1, 1); g.drawImage(PUFF[(i + r * 3) % 4], -R * 0.62, -R / 2, R * 1.24, R); g.restore(); }
g.fillStyle = lin(0, 620, [[0, "rgba(16,20,52,0.55)"], [1, "rgba(16,20,52,0)"]]); g.fillRect(0, 0, W, 620);
for (const [y, c, a] of [[930, "#4d7a4c", 46], [1030, "#5f9446", 34]] as [number, string, number][]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + a * Math.sin(x * 0.006 + y) + a * 0.5 * Math.sin(x * 0.015)); g.lineTo(W, H); g.fill(); }

// the far side of the dam's top, under the herd
g.fillStyle = lin(1080, 1360, [[0, "#d9ab74"], [1, "#c4935c"]]); g.beginPath(); g.moveTo(0, 1500); for (let x = 0; x <= W; x += 6) g.lineTo(x, 1075 + 8 * Math.sin(x * 0.02) + 5 * Math.sin(x * 0.07)); g.lineTo(W, 1500); g.fill();

// ---- a sheep, feet at (x, y), k = its size ----
const sheep = (x: number, y: number, k: number, o: SheepOpts, dark = 0) => { const c = createCanvas(Math.ceil(900 * k), Math.ceil(1100 * k)), q = c.getContext("2d") as any; q.scale(k, k); q.translate(150, 60); drawSheep(new Pen(q) as any, { light: -2.3, ...o }); if (dark) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = `rgba(38,44,88,${dark})`; q.fillRect(0, 0, 4000, 4000); } g.drawImage(c, x - 450 * k, y - 1035 * k); };
const LK = ["wide", "happy", "wide", "calm", "happy"] as const;
// the herd behind him, row on row, coming over the crest
for (let r = 0; r < 6; r++) for (let i = 0; i < 9 - r; i++) { const k = 0.36 + r * 0.095, step = 370 * k, x = W / 2 + (i - (8 - r) / 2) * step + (r % 2) * 30 + 26 * (rnd(i + r * 9) - 0.5), n = i + r * 11; if (r > 3 && Math.abs(x - W / 2) < 170) continue; sheep(x, 1070 + r * 42 + 12 * rnd(n), k, { yaw: (W / 2 - x) * 0.02, seed: n + 3, look: LK[n % 5], mouth: n % 3 === 0 ? "baa" : "shut", ph: n * 1.7, amp: 1.6, run: 1 }, Math.max(0, 0.32 - r * 0.065)); }

// ---- the dam: its trodden top and its crumbling face ----
const crest = (x: number) => CREST + 16 * Math.sin(x * 0.011) + 12 * Math.sin(x * 0.037 + 1) + 9 * Math.sin(x * 0.09);
g.fillStyle = lin(CREST - 60, H, [[0, "rgba(196,147,92,0)"], [0.09, "#c4935c"], [0.27, "#a87848"], [1, "#5f3f29"]]); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, crest(x) - 46); g.lineTo(W, H); g.fill();
const LAY = [1560, 1685, 1815]; LAY.forEach((y0, n) => { const e = (x: number) => y0 + 14 * Math.sin(x * 0.009 + n * 2) + 9 * Math.sin(x * 0.041 + n); g.fillStyle = ["#93663f", "#b18150", "#7c5436"][n]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, e(x)); g.lineTo(W, H); g.fill(); g.strokeStyle = "rgba(45,24,18,0.75)"; g.lineWidth = 13; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, e(x)); g.stroke(); g.strokeStyle = "rgba(255,214,150,0.4)"; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, e(x) + 13); g.stroke(); });
const print = (x: number, y: number, s: number, a: number) => { g.save(); g.translate(x, y); g.scale(s, s * 0.62); g.rotate(a); g.fillStyle = "rgba(255,222,165,0.55)"; g.beginPath(); g.ellipse(0, 5, 52, 50, 0, 0, 7); g.fill(); g.fillStyle = "#4b2d1d"; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 7, 38); g.bezierCurveTo(d * 50, 34, d * 46, -20, d * 9, -44); g.bezierCurveTo(d * 2, -10, d * 2, 16, d * 7, 38); g.fill(); } g.restore(); };
for (let i = 0; i < 44; i++) { const x = 40 + (i * 0.618 % 1) * 1000, y = CREST + 8 + 165 * rnd(i + 60); print(x, y, 0.62 + 0.4 * ((y - CREST) / 165), 0.7 * (rnd(i + 5) - 0.5)); }
const lump = (x: number, y: number, r: number, s: number) => { const path = () => { g.beginPath(); P.forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); }, P = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.283, q = r * (0.78 + 0.4 * rnd(i + s * 8)); return [x + q * Math.cos(a), y + q * 0.85 * Math.sin(a)]; }); path(); g.fillStyle = "#a9774a"; g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(255,221,164,0.55)"; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.45, r * 0.8, r * 0.5, -0.4, 0, 7); g.fill(); g.restore(); path(); g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); };

// ---- two big sheep that stamp the edge to pieces beside him ----
sheep(150, 1535, 1.12, { yaw: 24, seed: 9, look: "wide", mouth: "baa", ph: 0.9, amp: 1.9, run: 1 });
sheep(940, 1540, 1.12, { ...BOSS, yaw: -24, look: "happy", mouth: "baa", ph: 2.6, amp: 1.9, run: 1, over: (p: any, h: any) => scarf(p, h) });
// ---- the farmer: arms wide open ----
const S = 1.36, c = createCanvas(1000 * S, 1120 * S), q = c.getContext("2d") as any; q.scale(S, S); q.translate(200, 60);
const arms = (i: OverInfo) => { for (const n of [0, 1] as const) { const [ax, ay] = i.sh[n], d = n ? 1 : -1, E = [ax + d * 92, ay + 26], P = [ax + d * 168, ay - 78]; for (const [w, col] of [[38, INK], [21, "#3a2b45"]] as [number, string][]) { q.lineWidth = w; q.strokeStyle = col; q.lineCap = "round"; q.lineJoin = "round"; q.beginPath(); q.moveTo(ax, ay + 4); q.quadraticCurveTo(E[0], E[1] + 12, P[0], P[1]); q.stroke(); } q.fillStyle = INK; q.beginPath(); q.arc(P[0], P[1], 27, 0, 7); q.fill(); q.fillStyle = "rgba(150,130,190,0.55)"; q.beginPath(); q.arc(P[0] - 8, P[1] - 9, 7, 0, 7); q.fill(); } };
bodyFront(new Pen(q) as any, FARMER.o, { mode: "stand", seed: FARMER.seed, light: -2.3, expr: "joy", noArms: true, turn: 0, headTilt: -4, over: (p: any, i: OverInfo, l: any) => { if (l === "body") arms(i); FARMER.over?.(p, i, l); } } as any);
g.fillStyle = "rgba(40,20,20,0.45)"; g.beginPath(); g.ellipse(560, 1580, 210, 26, 0, 0, 7); g.fill(); g.drawImage(c, 540 - 500 * S, 1590 - 1035 * S);
for (const [x, y, r, s] of [[50, 1600, 40, 1], [285, 1585, 30, 2], [800, 1600, 36, 3], [1025, 1610, 30, 4], [370, 1690, 24, 5], [700, 1700, 26, 6], [300, 1440, 24, 7], [772, 1455, 26, 8], [335, 1335, 15, 9], [735, 1350, 16, 10], [40, 1390, 20, 11], [1040, 1400, 20, 12]] as const) lump(x, y, r, s);

// ---- the words ----
g.textAlign = "center"; g.lineJoin = "round"; const word = (t: string, y: number, size: number, col: string) => { g.font = `900 ${size}px Mont`; g.save(); g.shadowColor = "rgba(10,8,30,0.6)"; g.shadowBlur = 26; g.shadowOffsetY = 10; g.strokeStyle = INK; g.lineWidth = 46; g.strokeText(t, W / 2, y); g.restore(); g.fillStyle = col; g.fillText(t, W / 2, y); };
word("COME IN!", 418, 180, "#ffd93b");
writeFileSync(OUT, cv.toBuffer("image/png")); console.log(OUT);
