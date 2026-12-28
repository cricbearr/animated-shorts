// Cover of "Why He Cut a Hole in His Umbrella" (thumbnail skill, 2026-12-28; see BRIEF.md). Drawn flat from the short's own people: he cuts a hole in his open
// umbrella in the rain, the seller behind him is in tears of laughter. No little hat over the hole, no wind through it, no umbrella inside out. Run from video/:
//   npx esbuild ../shorts/umbrella/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.cover.cjs [out.png]
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { FrontOpts, OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { roshanFront } from "../../../video/src/shared/roshan";
import { TRADER, both, curls, drops, tears } from "../../../video/src/videos/umbrella/people";

type P2 = [number, number];
const OUT = process.argv[2] ?? "../shorts/umbrella/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#15101f";
const lin = (a: P2, b: P2, s: [number, string][]) => { const q = g.createLinearGradient(...a, ...b); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const path = (q: P2[], close = true) => { g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); if (close) g.closePath(); };
const poly = (q: P2[], fill: any, lw = 0, ink = INK) => { path(q); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.lineJoin = "round"; g.strokeStyle = ink; g.stroke(); } };
const line = (q: P2[], w: number, s: any) => { path(q, false); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = s; g.stroke(); };
const mix = (a: number[], b: number[], k: number) => "#" + a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join("");
const rect = (x: number, y: number, w: number, h: number, c: any) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

// ---- the wet street, simplified: his blue shopfront, the purple tea shop behind the seller ----
rect(0, 0, W, H, lin([0, 0], [0, H], [[0, "#7f9cb8"], [1, "#6f8aa6"]]));
rect(0, 250, 690, 900, lin([0, 250], [0, 1150], [[0, "#2c62ac"], [1, "#234f90"]])); rect(690, 250, 390, 900, lin([0, 250], [0, 1150], [[0, "#6a3f97"], [1, "#54307c"]]));
rect(0, 214, W, 44, "#c3cfda"); rect(0, 258, W, 12, "rgba(15,20,50,0.35)");
for (const x of [36, 356]) { rect(x, 330, 280, 330, "rgba(12,30,80,0.28)"); rect(x + 14, 344, 252, 302, "#2f69b6"); rect(x, 700, 280, 400, "rgba(12,30,80,0.28)"); rect(x + 14, 714, 252, 372, "#2a5fa8"); }
rect(726, 470, 354, 400, "#432765"); rect(744, 488, 336, 364, "#e8b978"); rect(890, 488, 16, 364, "#432765");
rect(0, 1150, W, 770, lin([0, 1150], [0, H], [[0, "#93a5b9"], [1, "#74879f"]])); for (let i = 0; i < 5; i++) line([[0, 1240 + i * i * 34 + i * 60], [W, 1240 + i * i * 34 + i * 60]], 5, "rgba(50,65,95,0.32)");

// ---- the seller's giant umbrella over him, and its pole ----
{ const C: P2 = [900, 300], rx = 470, n = 7, top: P2 = [900, 20], pts: P2[] = [];
  line([[930, 200], [930, 1200]], 40, INK); line([[930, 200], [930, 1200]], 20, "#dfe8f2");
  for (let i = 0; i <= n; i++) pts.push([C[0] - rx + (2 * rx * i) / n, C[1] - 26 * Math.sin((Math.PI * i) / n)]);
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 30]; g.beginPath(); g.moveTo(...top); g.quadraticCurveTo(a[0] + (top[0] - a[0]) * 0.25, a[1] - 190, ...a); g.quadraticCurveTo(...m, ...b); g.quadraticCurveTo(b[0] + (top[0] - b[0]) * 0.25, b[1] - 190, ...top); g.closePath(); g.fillStyle = i % 2 ? "#f2f1ea" : "#22a35c"; g.fill(); g.lineWidth = 11; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); }
}
// rain behind them
g.save(); for (let i = 0; i < 70; i++) { const x = rnd(i) * 1300 - 100, y = rnd(i + 99) * 1500, l = 60 + 70 * rnd(i + 200); if (x > 560 && y > 150) continue; line([[x, y], [x + l * 0.36, y + l]], 4, `rgba(225,240,255,${0.35 + 0.3 * rnd(i + 5)})`); } g.restore();

type Fig = { at: (q: P2) => P2; i: OverInfo; S: number };
const figure = (draw: (p: Pen, over: FrontOpts["over"]) => void, S: number, head: P2, extra?: FrontOpts["over"]): Fig => { const c = createCanvas(Math.ceil(900 * S), Math.ceil(1100 * S)), x = c.getContext("2d") as any; x.scale(S, S); x.translate(150, 60); let I: OverInfo | null = null; draw(new Pen(x), (p, i, l) => { extra?.(p, i, l); if (l === "head") I = i; }); const i = I! as OverInfo, hx = i.hx ?? 300, ox = head[0] - (hx + 150) * S, oy = head[1] - (i.hc + 60) * S; g.save(); g.shadowColor = "rgba(8,14,40,0.45)"; g.shadowBlur = 24; g.shadowOffsetX = 8; g.drawImage(c as any, ox, oy); g.restore(); return { at: (q) => [ox + (q[0] + 150) * S, oy + (q[1] + 60) * S], i, S }; };
/** a black arm like the rig's, as thick as a cover needs */
const arm = (a: P2, e: P2, h: P2, w: number, fist: number) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...e, ...h); g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(h[0], h[1], fist, 0, 7); g.fillStyle = INK; g.fill(); };

// ---- the seller, crying with laughter, pointing at him ----
const sel = figure((p, over) => bodyFront(p, TRADER.o, { mode: "stand", seed: TRADER.seed, expr: "laugh", noArms: true, light: -2.3, headTilt: 5, tilt: 4, shoulders: 0.5, over } as unknown as FrontOpts), 1.2, [868, 660], both(TRADER.over, curls(0.9), tears(5)));
{ const a = sel.at(sel.i.sh[0]), b = sel.at(sel.i.sh[1]); arm([a[0] + 12, a[1] + 10], [a[0] - 84, a[1] + 96], [a[0] + 52, a[1] + 132], 18, 22); arm([b[0] - 10, b[1] + 10], [b[0] + 90, b[1] + 96], [b[0] - 44, b[1] + 140], 18, 22); }

// ---- him ----
const he = figure((p, over) => roshanFront(p, { expr: "scheme", noArms: true, light: -2.3, headTilt: -5, over } as unknown as FrontOpts), 1.62, [372, 640], drops(0.32, 4));

// ---- his umbrella, open towards us: eight panels, the hole with its bare ribs, the piece still hanging on ----
const U: P2 = [500, 1372], R = 498, TY = 0.93, HR = 0.43, N = 8, ROT = Math.PI / 8;
/** r 0..1 out from the tip, a = angle (0 right, anticlockwise). The tip sits a little high: we see it from slightly above */
const um = (r: number, a: number): P2 => { const v = (((a - ROT) / (Math.PI / 4)) % 1 + 1) % 1, dip = 1 - 0.085 * Math.sin(Math.PI * v) * r ** 3; return [U[0] + Math.cos(a) * r * R * dip, U[1] - Math.sin(a) * r * R * TY * dip - 34 * (1 - r * r)]; };
const H0 = 0.72, H1 = 5.75; // the cut runs anticlockwise from H0 to H1 (-0.53): between them, on the right, the cloth still holds
const jag = (a: number) => HR + 0.015 * Math.sin(a * 7 + 0.6) + 0.013 * Math.sin(a * 17 + 1) + 0.007 * Math.sin(a * 41);
const ring = (f: (a: number) => P2, a0: number, a1: number, n = 120) => Array.from({ length: n + 1 }, (_, k) => f(a0 + ((a1 - a0) * k) / n));
const hole = ring((a) => um(jag(a), a), 0, 2 * Math.PI, 180);
// what is seen through it: the dark inside, his shirt, the shaft, the ribs
g.save(); path(hole); g.clip(); { const c = he.at([300, 0])[0]; rect(0, 900, W, 900, "#b4c5d6"); g.fillStyle = lin([0, 1150], [0, 1450], [[0, "#f2b632"], [1, "#c98d1f"]]); g.beginPath(); g.ellipse(c + 66, 1090, 190, 270, 0, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); for (const s of [-1, 1]) line([[c + 66 + s * 62, 1350], [c + 66 + s * 66, 1700]], 52, INK), line([[c + 66 + s * 62, 1350], [c + 66 + s * 66, 1700]], 32, "#3f5f9a"); } g.restore();
const tip = um(0, 0);
{ const a = tip, b: P2 = [tip[0] - 46, tip[1] + 210]; g.save(); path(hole); g.clip(); line([a, b], 30, INK); line([a, b], 14, "#c7d3e2"); g.restore(); }
for (let k = 0; k < N; k++) { const a = ROT + (k * Math.PI) / 4, q = [tip, um(HR + 0.03, a)]; line(q, 15, INK); line(q, 6, "#eef4fb"); }
g.beginPath(); g.arc(tip[0], tip[1], 20, 0, 7); g.fillStyle = "#dfe8f2"; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
// cloth
g.save(); g.shadowColor = "rgba(8,14,40,0.5)"; g.shadowBlur = 34; g.shadowOffsetY = 12; g.beginPath(); ring((a) => um(1, a), 0, 2 * Math.PI, 240).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); hole.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = "#e0321f"; g.fill("evenodd"); g.restore();
for (let k = 0; k < N; k++) { const a0 = ROT + (k * Math.PI) / 4, a1 = a0 + Math.PI / 4, m = (a0 + a1) / 2, lit = 0.5 + 0.5 * Math.cos(m - 2.2), q = [...ring((a) => um(1, a), a0, a1, 24), ...ring((a) => um(jag(a), a), a1, a0, 24)]; g.fillStyle = lin(um(HR, m), um(1, m), [[0, mix([190, 30, 20], [255, 96, 72], lit)], [1, mix([150, 18, 16], [232, 48, 32], lit)]]); path(q); g.fill(); }
for (let k = 0; k < N; k++) { const a = ROT + (k * Math.PI) / 4; line([um(jag(a), a), um(0.72, a), um(1, a)], 7, "rgba(90,8,14,0.75)"); }
line([...ring((a) => um(1, a), 0, 2 * Math.PI, 240)], 15, INK); line([...hole], 13, INK);
for (let k = 0; k < N; k++) { const p = um(1.015, ROT + (k * Math.PI) / 4); g.beginPath(); g.arc(p[0], p[1], 13, 0, 7); g.fillStyle = "#f4f8ff"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
// the round piece, folded out to the right by the wind: it shows its darker back
{ const h0 = um(jag(H0), H0), h1 = um(jag(H1), H1), out: P2[] = []; for (let k = 0; k <= 60; k++) { const s = k / 60, a = Math.PI * s, r = 178; const mx = h0[0] + (h1[0] - h0[0]) * s, my = h0[1] + (h1[1] - h0[1]) * s; out.push([mx + Math.sin(a) * r * (1 + 0.05 * Math.sin(k * 1.9)) + 26 * Math.sin(a), my - 46 * Math.sin(a) * (1 - s) + 34 * Math.sin(a) * s - Math.cos(a) * 26]); }
  g.save(); g.shadowColor = "rgba(40,0,10,0.55)"; g.shadowBlur = 22; g.shadowOffsetY = 14; poly([h0, ...out, h1], lin(h0, [h0[0] + 210, h0[1] + 200], [[0, "#a51a12"], [1, "#7c100f"]])); g.restore(); poly([h0, ...out, h1], null, 13); const mid = out[30]; line([um(HR + 0.02, 0.1), [mid[0] - 30, mid[1]]], 7, "rgba(60,4,10,0.7)"); }

// ---- the scissors, biting on ----
const bite = um(HR + 0.005, H0 - 0.02);
{ const A = 0.98, L = 262, B = 208, pv: P2 = [bite[0] - Math.cos(A) * 118, bite[1] - Math.sin(A) * 118]; const dir = (a: number, l: number, o = 0): P2 => [pv[0] + Math.cos(a) * l - Math.sin(a) * o, pv[1] + Math.sin(a) * l + Math.cos(a) * o];
  const b = he.at(he.i.sh[1]), a = he.at(he.i.sh[0]), hr = dir(A + Math.PI, B - 44), hl = um(0.985, 2.62); arm([b[0] - 2, b[1] + 18], [b[0] + 40, b[1] + 84], hr, 26, 10); // his cutting arm runs behind the handles
  for (const s of [-1, 1] as const) { const a = A + s * 0.23, b = A + Math.PI + s * 0.3; const blade = [dir(a, -24, s * 20), dir(a, 60, s * 27), dir(a, L * 0.7, s * 20), dir(a, L, -s * 3), dir(a, 40, -s * 9), dir(a, -24, -s * 14)]; const ring0 = dir(b, B); line([dir(b, 10), dir(b, B - 60)], 44, INK); g.beginPath(); g.ellipse(ring0[0], ring0[1], 66, 50, b, 0, 7); g.lineWidth = 44; g.strokeStyle = INK; g.stroke(); line([dir(b, 10), dir(b, B - 60)], 22, "#4c6fb0"); g.beginPath(); g.ellipse(ring0[0], ring0[1], 66, 50, b, 0, 7); g.lineWidth = 22; g.strokeStyle = "#4c6fb0"; g.stroke(); poly(blade, lin(dir(a, 0, -30), dir(a, 0, 30), [[0, "#ffffff"], [1, "#b9c9de"]]), 12); }
  g.beginPath(); g.arc(pv[0], pv[1], 17, 0, 7); g.fillStyle = "#ffd24a"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  // his arms: one through the handles, one on the rim
  g.beginPath(); g.arc(hr[0], hr[1], 38, 0, 7); g.fillStyle = INK; g.fill(); arm([a[0] + 10, a[1] + 22], [a[0] - 130, a[1] + 40], hl, 25, 34); }

// rain in front (never across his face) and drops that burst on the cloth
for (let i = 0; i < 26; i++) { const x = rnd(i + 300) * 1150 - 40, y = rnd(i + 400) * 1800, l = 120 + 80 * rnd(i + 500); if (x > 90 && x < 1010 && y > 260 && y < 1560) continue; if (x > 520 && y > 200 && y < 1100) continue; line([[x, y], [x + l * 0.36, y + l]], 7, "rgba(238,247,255,0.72)"); }
for (const [r, a] of [[0.8, 2.2], [0.8, 2.6], [0.7, 3.6], [0.82, 4.3], [0.72, 5.1], [0.84, 0.35]]) { const p = um(r, a); for (const d of [-0.7, 0, 0.7]) line([[p[0] + 16 * Math.sin(d), p[1] - 12 * Math.cos(d)], [p[0] + 40 * Math.sin(d), p[1] - 34 * Math.cos(d)]], 7, "rgba(255,255,255,0.85)"); }
{ const q = g.createRadialGradient(500, 900, 760, 540, 960, 1300); q.addColorStop(0, "rgba(8,18,50,0)"); q.addColorStop(1, "rgba(8,18,50,0.45)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
writeFileSync(OUT, cv.toBuffer("image/png"));
