// Cover of "He Eats Breakfast on a 10-Foot Table" (thumbnail skill, 2026-12-27; see BRIEF.md). Drawn flat from his shared rig: seen from just above him, the
// table's posts run away to a tiny lawn with an ordinary, empty table on it. Nothing falls and nothing lies on the grass. Run from video/:
//   npx esbuild ../shorts/toast/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.cover.cjs [out.png]
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen } from "../../../video/src/shared/actor/rig/toon";
import type { FrontOpts, OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { ROSHAN, roshanFront } from "../../../video/src/shared/roshan";

type P2 = [number, number]; type P3 = [number, number, number];
const OUT = process.argv[2] ?? "../shorts/toast/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#15101f";
const lin = (a: P2, b: P2, s: [number, string][]) => { const q = g.createLinearGradient(...a, ...b); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ---- a lens a little above his head, looking down (metres) ----
const CAM: P3 = [-0.3, 4.45, 2.75], PITCH = (39 * Math.PI) / 180, F = 1190, cp = Math.cos(PITCH), sp = Math.sin(PITCH);
const dep = ([, y, z]: P3) => (CAM[2] - z) * cp + (CAM[1] - y) * sp;
const pr = (p: P3): P2 => { const up = (p[1] - CAM[1]) * cp + (CAM[2] - p[2]) * sp, d = dep(p); return [380 + ((p[0] - CAM[0]) * F) / d, 1110 - (up * F) / d]; };
const path = (q: P2[]) => { g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
const face = (q: P3[], fill: any, lw = 0) => { path(q.map(pr)); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); } };
/** a square post from a to b: tapers with the distance; lit on its left, dark on its right */
const beam = (a: P3, b: P3, w: number, lit: string, dark: string, ink = 10) => {
  const A = pr(a), B = pr(b), wa = (w * F) / dep(a) / 2, wb = (w * F) / dep(b) / 2, dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, s = nx > 0 ? 1 : -1;
  const at = (P: P2, r: number, k: number): P2 => [P[0] + nx * r * k * s, P[1] + ny * r * k * s];
  const ia = Math.max(3, ink * Math.min(1, 3 / dep(a))), ib = Math.max(3, ink * Math.min(1, 3 / dep(b)));
  const ux = (dx / l) * ib, uy = (dy / l) * ib, ex = (q: P2, k: number): P2 => [q[0] + ux * k, q[1] + uy * k];
  path([ex(at(A, wa + ia, -1), -1), ex(at(A, wa + ia, 1), -1), ex(at(B, wb + ib, 1), 1), ex(at(B, wb + ib, -1), 1)]); g.fillStyle = INK; g.fill();
  path([at(A, wa, -1), at(A, wa, 1), at(B, wb, 1), at(B, wb, -1)]); g.fillStyle = lit; g.fill();
  path([at(A, wa, 0.25), at(A, wa, 1), at(B, wb, 1), at(B, wb, 0.25)]); g.fillStyle = dark; g.fill();
};

// ---- sky, trees, lawn ----
g.fillStyle = lin([0, 0], [0, 640], [[0, "#1f86e0"], [0.65, "#5fbcf4"], [1, "#bfeaff"]]); g.fillRect(0, 0, W, H);
const cloud = (x: number, y: number, k: number) => { g.fillStyle = "#ffffff"; for (const [a, b, r] of [[-150, 20, 60], [-70, -16, 86], [30, -36, 104], [120, 0, 78], [190, 26, 50]]) { g.beginPath(); g.ellipse(x + a * k, y + b * k, r * k, r * k * 0.72, 0, 0, 7); g.fill(); } };
cloud(110, 330, 0.72); cloud(985, 250, 0.8);
const bush = (x: number, y: number, r: number, c: string, d: string) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = lin([x - r, y - r], [x + r, y + r], [[0, c], [1, d]]); g.fill(); };
for (let i = 0; i < 13; i++) bush(i * 92 - 10, 716 + 16 * rnd(i), 74 + 26 * rnd(i + 9), "#3f9a55", "#1f6b46");
const lawnTop = 742;
g.fillStyle = lin([0, lawnTop], [0, H], [[0, "#8fd04f"], [0.5, "#6cb83f"], [1, "#4a9a38"]]); g.fillRect(0, lawnTop, W, H);
g.save(); g.beginPath(); g.rect(0, lawnTop, W, H); g.clip();
for (let i = -14; i < 14; i += 2) face([[i * 0.62, 0, -14], [(i + 1) * 0.62, 0, -14], [(i + 1) * 0.62, 0, 1.95], [i * 0.62, 0, 1.95]], "rgba(225,255,140,0.2)");
for (let i = 0; i < 90; i++) { const [x, y] = pr([(rnd(i) - 0.5) * 7, 0, 1 - 6 * rnd(i + 200)]), s = 9; g.strokeStyle = i % 2 ? "rgba(30,95,40,0.5)" : "rgba(215,245,130,0.65)"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); for (const d of [-0.5, 0, 0.5]) { g.moveTo(x, y); g.lineTo(x + d * s, y - s); } g.stroke(); }
g.restore();

// ---- the ordinary table far below, empty (drawn at 0.72 of its size: from up there it must look small) ----
g.fillStyle = "rgba(20,70,35,0.42)"; path(([[-0.45, 0, 0.5], [0.75, 0, 0.5], [0.75, 0, -0.5], [-0.45, 0, -0.5]] as P3[]).map(pr)); g.fill();
{ const x = 1.42, z = -0.25, w = 0.42, d = 0.3, t = 0.55, L = "#fbf3e2", D = "#cfc0a4";
  g.fillStyle = "rgba(20,70,35,0.42)"; path(([[x - w + 0.2, 0, z + d], [x + w + 0.45, 0, z + d], [x + w + 0.45, 0, z - d], [x - w + 0.2, 0, z - d]] as P3[]).map(pr)); g.fill();
  // chair behind it
  const cz = z - 0.5; for (const s of [-1, 1]) beam([x + s * 0.15, 0.72, cz - 0.14], [x + s * 0.15, 0, cz - 0.14], 0.06, L, D, 8);
  for (const y of [0.69, 0.54]) beam([x - 0.15, y, cz - 0.14], [x + 0.15, y, cz - 0.14], 0.07, L, L, 8);
  face([[x - 0.17, 0.34, cz + 0.14], [x + 0.17, 0.34, cz + 0.14], [x + 0.17, 0.34, cz - 0.14], [x - 0.17, 0.34, cz - 0.14]], L, 6);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam([x + a * (w - 0.08), t, z + b * (d - 0.08)], [x + a * (w - 0.08), 0, z + b * (d - 0.08)], 0.08, L, D, 8);
  face([[x - w, t - 0.08, z + d], [x + w, t - 0.08, z + d], [x + w, t, z + d], [x - w, t, z + d]], "#b8322c", 6);
  face([[x - w, t, z + d], [x + w, t, z + d], [x + w, t, z - d], [x - w, t, z - d]], "#ea4a3f", 6);
}

// ---- shadow, ladder and the tall posts ----
const TOP = 3.05, tw = 0.58, td = 0.42, A = "#f0aa58", B = "#b56f2e", C = "#fbf3e2", CD = "#cfc0a4";
for (const s of [-1, 1]) beam([s * 0.2, 2.9, -0.62], [s * 0.27, 0, -0.2], 0.07, C, CD, 9);
for (let i = 0; i < 9; i++) { const k = i / 9, y = 0.25 + 2.6 * k, z = -0.24 - 0.36 * k; beam([-0.26 + 0.05 * k, y, z], [0.26 - 0.05 * k, y, z], 0.05, C, CD, 7); }
const post = (sx: number, sz: number) => { const x = sx * (tw - 0.07), z = sz * (td - 0.07); beam([x, TOP - 0.1, z], [x, 0, z], 0.12, A, B, 12); for (const y of [2.45, 2.05]) beam([x - 0.1, y, z], [x + 0.1, y, z], 0.09, "#ffffff", "#c9d2e4", 9); };
const brace = (z: number, y: number) => beam([-tw + 0.07, y, z], [tw - 0.07, y, z], 0.07, A, B, 9);
post(-1, -1); post(1, -1); brace(-td + 0.07, 1.0);
for (const s of [-1, 1]) beam([s * (tw - 0.07), 1.0, -td + 0.07], [s * (tw - 0.07), 1.0, td - 0.07], 0.07, A, B, 9);
post(-1, 1); post(1, 1); brace(td - 0.07, 1.0);

// ---- him, behind the table ----
const S = 1.52, AT: P2 = [492, 470], c = createCanvas(600 * S, 1000 * S), x = c.getContext("2d") as any; x.scale(S, S); let I: OverInfo | null = null;
roshanFront(new Pen(x), { expr: "neutral", noArms: true, light: -2.3, over: (_: Pen, i: OverInfo, l: "body" | "head") => { if (l === "head") I = i; } } as unknown as FrontOpts);
const i = I! as OverInfo, OX = AT[0] - 300 * S, OY = AT[1] - i.hc * S, at = (q: P2): P2 => [OX + q[0] * S, OY + q[1] * S];
g.save(); g.shadowColor = "rgba(10,40,70,0.45)"; g.shadowBlur = 26; g.shadowOffsetX = 8; g.beginPath(); g.rect(0, 0, W, pr([0, TOP, -td])[1] + 60); g.clip(); g.drawImage(c, OX, OY); g.restore();

// ---- the tall table's top ----
{ const lip = 0.13, fl: P3 = [-tw, TOP, td], fr: P3 = [tw, TOP, td], br: P3 = [tw, TOP, -td], bl: P3 = [-tw, TOP, -td], dn = (p: P3, k = lip): P3 => [p[0], p[1] - k, p[2]];
  face([dn(fl, 0.26), dn(fr, 0.26), fr, fl], C, 13);
  face([dn(fl, 0.09), dn(fr, 0.09), fr, fl], "#b8322c", 13);
  face([fl, fr, br, bl], lin(pr(bl), pr(fr), [[0, "#ff6355"], [1, "#df3f36"]]), 13); }
const flat = (X: number, z: number, r: number, fill: string, lw: number, y = TOP) => { const q: P2[] = []; for (let n = 0; n < 48; n++) q.push(pr([X + r * Math.cos(n * 0.1309), y, z + r * Math.sin(n * 0.1309)])); path(q); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
/** an upright pot: base and rim circles joined */
const pot = (X: number, z: number, r: number, h: number, a: string, b: string, inside: string) => { const lo = pr([X, TOP, z]), hi = pr([X, TOP + h, z]), rl = (r * F) / dep([X, TOP, z]), rh = (r * F) / dep([X, TOP + h, z]); const e = 0.72; g.beginPath(); g.moveTo(lo[0] - rl, lo[1]); g.ellipse(lo[0], lo[1], rl, rl * e, 0, Math.PI, 0, true); g.lineTo(hi[0] + rh, hi[1]); g.ellipse(hi[0], hi[1], rh, rh * e, 0, 0, Math.PI, true); g.closePath(); g.fillStyle = lin([lo[0] - rl, 0], [lo[0] + rl, 0], [[0, a], [1, b]]); g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(hi[0], hi[1], rh, rh * e, 0, 0, 7); g.fillStyle = inside; g.fill(); g.stroke(); return { hi, rh, lo, rl }; };
// plate with the buttered slice
flat(0.02, 0.1, 0.27, "#ffffff", 12); flat(0.02, 0.1, 0.24, "#57a9e0", 0); flat(0.02, 0.1, 0.222, "#ffffff", 0);
{ const y = TOP + 0.05, e = 0.165, zc = 0.13, crust: P3[] = [[-e, y, zc + e], [e, y, zc + e], [e, y, zc - 0.05], [e * 1.12, y, zc - 0.1], [e * 0.8, y, zc - e], [-e * 0.8, y, zc - e], [-e * 1.12, y, zc - 0.1], [-e, y, zc - 0.05]];
  face(crust.map(([a, b, d]) => [a, b - 0.04, d + 0.005] as P3), "#8f5220", 12); face(crust, "#b9712f", 11); face(crust.map(([a, b, d]) => [a * 0.82, b, zc + (d - zc) * 0.82] as P3), "#f6cf8c");
  const m = pr([0, y, zc]); g.beginPath(); g.save(); g.translate(...m); g.scale(1.0, 0.72); g.translate(-m[0], -m[1]); g.moveTo(m[0] - 48, m[1] - 8); g.bezierCurveTo(m[0] - 44, m[1] - 50, m[0] + 40, m[1] - 46, m[0] + 50, m[1] - 8); g.bezierCurveTo(m[0] + 58, m[1] + 30, m[0] + 14, m[1] + 22, m[0] - 4, m[1] + 34); g.bezierCurveTo(m[0] - 30, m[1] + 42, m[0] - 54, m[1] + 24, m[0] - 48, m[1] - 8); g.fillStyle = "#ffe23d"; g.fill(); g.restore(); }
const mh = pr([-0.4, TOP + 0.17, 0.06]), mr = (0.085 * F) / dep([-0.4, TOP + 0.17, 0.06]); g.lineWidth = 34; g.strokeStyle = INK; g.beginPath(); g.arc(mh[0] + mr, mh[1] + 44, 24, 0, 7); g.stroke(); g.lineWidth = 14; g.strokeStyle = "#178e95"; g.stroke();
const mug = pot(-0.4, 0.06, 0.085, 0.17, "#25aeb4", "#0f6d74", "#5a3420");

// ---- his arms: T-shirt sleeve, bare forearm; the right hand has the knife ----
const arm = (q: [P2, P2, P2], w: number) => { const pt = (t: number): P2 => [(1 - t) ** 2 * q[0][0] + 2 * t * (1 - t) * q[1][0] + t * t * q[2][0], (1 - t) ** 2 * q[0][1] + 2 * t * (1 - t) * q[1][1] + t * t * q[2][1]], go = (a: number, b: number, lw: number, s: string) => { g.strokeStyle = s; g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); for (let n = 0; n <= 24; n++) { const p = pt(a + ((b - a) * n) / 24); n ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); };
  go(0, 1, w + 24, INK); go(0, 1, w, ROSHAN.skin); go(0, 0.5, w + 44, INK); go(0, 0.5, w + 20, ROSHAN.jacket); };
const fist = (px: number, py: number, r: number) => { g.beginPath(); g.arc(px, py, r, 0, 7); g.fillStyle = ROSHAN.skin; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); };
const sL = at([i.sh[0][0], i.sh[0][1] + 10]), sR = at([i.sh[1][0], i.sh[1][1] + 10]), hL: P2 = [mug.hi[0] - mug.rh + 4, mug.hi[1] + 44], pl = pr([0, TOP + 0.05, 0.1]), hR: P2 = [pl[0] + 150, pl[1] - 64];
arm([sL, [sL[0] - 125, sL[1] + 60], hL], 34); fist(hL[0], hL[1], 29);
arm([sR, [sR[0] + 130, sR[1] + 60], hR], 34);
{ const tip: P2 = [pl[0] + 14, pl[1] - 2]; const line = (a: P2, b: P2, w: number, s: string) => { g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }; const mid: P2 = [pl[0] + 112, pl[1] - 46]; line(tip, mid, 38, INK); line(tip, mid, 17, "#eef4fb"); line(mid, [hR[0] + 34, hR[1] - 14], 44, INK); line(mid, [hR[0] + 34, hR[1] - 14], 22, "#3a3550"); }
fist(hR[0], hR[1], 29);

{ const q = g.createRadialGradient(540, 860, 780, 540, 960, 1300); q.addColorStop(0, "rgba(10,40,60,0)"); q.addColorStop(1, "rgba(10,40,60,0.38)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
writeFileSync(OUT, cv.toBuffer("image/png"));
