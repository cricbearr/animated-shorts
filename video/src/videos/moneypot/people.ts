// The people of "Why She Boiled Her Money Every Night": a tiny old lady with a white bun and a blue shawl, a tall thief in stripes with a red beanie, a girl with a jam jar.
// And the long quilted oven glove that he steals from her: the sleeve the ring closes on.
import type { FrontOpts, OverInfo, Outfit, Pen } from "../../shared/actor/rig/toon";
import { INK, LOOK, shade } from "../../shared/actor/rig/toon";
import { rimLine } from "../../shared/actor/rig/rim";

export type P2 = [number, number];
export type Over = NonNullable<FrontOpts["over"]>;
export type Person = { o: Outfit; seed: number; sc: number; len?: number; over?: Over; rear?: Over; side?: Over };
const L = (-130 * Math.PI) / 180;
/** Catmull-Rom through closed points, so cloth and hair have no corners */
export const soft = (q: P2[], n = 5): P2[] => { const o: P2[] = [], N = q.length; for (let i = 0; i < N; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => q[(i + k + N) % N]); for (let j = 0; j < n; j++) { const t = j / n, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); } } return o; };
export const both = (...f: (Over | undefined)[]): Over => (p, i, l) => f.forEach((x) => x?.(p, i, l));
const fill = (p: Pen, q: P2[], col: string, u: number, k = 0.72, ol = 9) => { p.gradFill(q, col, shade(col, k), L, 0.42); rimLine(p as never, q, col, L, { u, k: 1 } as never); p.poly(q, null, ol); };

// ---------------- the old lady ----------------
const SHAWL = "#4467c4";
/** a knitted shawl over the shoulders with a pin, and the bib of an apron under it */
const shawl: Over = (p, i, l) => { if (l !== "body") return; const u = i.u, y = i.chin - 2 * u, h = i.hip;
  const bib = soft([[300 - 21 * u, y + 14 * u], [300 + 21 * u, y + 14 * u], [300 + 27 * u, h + 3 * u], [300 - 27 * u, h + 3 * u]], 3); fill(p, bib, "#fbf1dc", u, 0.84, 6);
  for (const s of [-1, 1]) { const q = soft([[300 + s * 1 * u, y + 3 * u], [300 + s * 24 * u, y + 1 * u], [300 + s * 41 * u, y + 11 * u], [300 + s * 46 * u, y + 30 * u], [300 + s * 31 * u, y + 37 * u], [300 + s * 14 * u, y + 35 * u], [300 - s * 3 * u, y + 24 * u]], 5); fill(p, q, SHAWL, u, 0.66, 8); for (const [a, b] of [[14, 12], [27, 11], [22, 23], [35, 22], [11, 24]] as const) p.ell(300 + s * a * u, y + b * u, 2.3 * u, 2.3 * u, "#a9c0ff", 0); for (const [a, b] of [[42, 34], [33, 40], [23, 40], [14, 38]] as const) p.stroke([[300 + s * a * u, y + (b - 4) * u], [300 + s * (a + 1) * u, y + (b + 5) * u]], 4.5, "#a9c0ff"); }
  p.ell(300, y + 18 * u, 5.6 * u, 5.6 * u, "#ffc93a", 6); p.ell(300, y + 18 * u, 2.2 * u, 2.2 * u, "#d8432f", 0); };
/** rosy cheeks and two wrinkles beside the eyes; the bun on top with a wooden needle through it */
const cheeks: Over = (p, i, l) => { if (l !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc + 17 * u; for (const s of [-1, 1]) { p.ell(x + s * 27 * u, y, 7 * u, 4.6 * u, "#f39a8c", 0); } };
const topBun: Over = (p, i, l) => { if (l !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc - 47 * u; p.stroke([[x - 24 * u, y - 13 * u], [x + 25 * u, y + 5 * u]], 6 * u, INK); p.stroke([[x - 24 * u, y - 13 * u], [x + 25 * u, y + 5 * u]], 3 * u, "#c98d4e"); const q = soft([[x - 17 * u, y + 7 * u], [x - 19 * u, y - 5 * u], [x - 9 * u, y - 16 * u], [x + 9 * u, y - 16 * u], [x + 19 * u, y - 5 * u], [x + 17 * u, y + 7 * u], [x, y + 11 * u]], 5); fill(p, q, "#f4f3f0", u, 0.8, 9); p.arc(x + 1 * u, y - 2 * u, 9 * u, 8 * u, 200, 380, 3.6, "#c3c3c8"); };
const nape = (col: string): Over => (p, i, l) => { if (l !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc, q = soft([[x - 44 * u, y - 12 * u], [x - 45 * u, y + 14 * u], [x - 30 * u, y + 33 * u], [x, y + 37 * u], [x + 30 * u, y + 33 * u], [x + 45 * u, y + 14 * u], [x + 44 * u, y - 12 * u], [x, y - 24 * u]]); p.gradFill(q, col, shade(col, 0.7), L, 0.4); p.poly(q, null, 8); };

// ---------------- the thief ----------------
const RED = "#e0452f";
/** a red beanie with a rolled edge and a bobble */
const beanie: Over = (p, i, l) => { if (l !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc - 23 * u, q = soft([[x - 41 * u, y + 2 * u], [x - 41 * u, y - 17 * u], [x - 27 * u, y - 36 * u], [x, y - 43 * u], [x + 27 * u, y - 36 * u], [x + 41 * u, y - 17 * u], [x + 41 * u, y + 2 * u], [x, y + 6 * u]], 5); fill(p, q, RED, u, 0.64); for (const s of [-24, -9, 9, 24]) p.stroke([[x + s * u, y - 8 * u], [x + s * 0.55 * u, y - 36 * u]], 3.6, shade(RED, 0.72)); p.ell(x, y - 45 * u, 9 * u, 8.5 * u, "#fff1dc", 8);
  const b = soft([[x - 44 * u, y - 10 * u], [x, y - 5 * u], [x + 44 * u, y - 10 * u], [x + 44 * u, y + 5 * u], [x, y + 10 * u], [x - 44 * u, y + 5 * u]], 4); fill(p, b, "#f4674c", u, 0.7, 8); for (const s of [-34, -20, -6, 8, 22, 36]) p.stroke([[x + s * u, y - 6 * u + Math.abs(s) * -0.08 * u], [x + s * u, y + 4 * u + Math.abs(s) * -0.08 * u]], 3.6, shade(RED, 0.8)); };
/** a thin moustache with two proud curls, and a chin patch */
const curls: Over = (p, i, l) => { if (l !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc + 14 * u; for (const s of [-1, 1]) p.stroke(Array.from({ length: 13 }, (_, k): P2 => { const t = k / 12, a = t < 0.62 ? 0 : ((t - 0.62) / 0.38) * 4.4; return t < 0.62 ? [x + s * (2 + 34 * t) * u, y + (2.2 * Math.sin(t * 5) - 1) * u] : [x + s * (23 + 5.2 * Math.sin(a)) * u, y + (-5.6 + 5.2 * Math.cos(a)) * u]; }), 4 * u, "#2b1d24"); };
/** a mustard scarf, knotted at the side */
const scarf: Over = (p, i, l) => { if (l !== "body") return; const u = i.u, y = i.chin + 1 * u, C = "#f2b632"; const t = soft([[300 + 15 * u, y + 6 * u], [300 + 27 * u, y + 9 * u], [300 + 30 * u, y + 37 * u], [300 + 17 * u, y + 39 * u]], 3); fill(p, t, C, u, 0.7, 7); const q = soft([[300 - 27 * u, y - 4 * u], [300, y + 1 * u], [300 + 27 * u, y - 4 * u], [300 + 28 * u, y + 7 * u], [300, y + 14 * u], [300 - 28 * u, y + 7 * u]], 4); fill(p, q, C, u, 0.7, 7); };
/** flour all over him: k 0..1 */
export const floury = (k: number): Over => (p, i, l) => { if (k <= 0) return; const u = i.u, F = "#fffaf0"; p.g.save(); p.g.globalAlpha = 0.93 * k; if (l === "body") for (const [a, b, r] of [[-20, 18, 10], [14, 30, 12], [-6, 46, 9], [24, 12, 7], [20, 58, 8], [-22, 62, 8]] as const) p.ell(300 + a * u, i.chin + b * u, r * u, r * 0.7 * u, F, 0); else { const x = i.hx ?? 300, y = i.hc; for (const [a, b, r] of [[-20, -48, 15], [6, -58, 17], [26, -44, 13], [-33, 6, 9], [32, 10, 8], [0, 26, 6]] as const) p.ell(x + a * u, y + b * u, r * u, r * 0.62 * u, F, 0); } p.g.restore(); };
/** a sweat drop on the temple; k = phase 0..1 */
export const sweat = (k: number): Over => (p, i, l) => { if (l !== "head") return; const x = i.hx ?? 300, u = i.u; for (const [s, o] of [[-1, 0], [1, 0.5]] as const) { const t = (((k + o) % 1) + 1) % 1, r = 5.4 * u * Math.sin(Math.PI * Math.min(1, 0.2 + t)); if (r > 1.5) { const cx = x + s * (41 + 3 * t) * u, cy = i.hc + (-8 + 46 * t) * u; p.poly(soft([[cx, cy - r * 1.9], [cx + r, cy], [cx, cy + r * 1.05], [cx - r, cy]], 4), "#a9dcf7", 5); } } };

const P = (o: Partial<Outfit>, seed: number, over?: Over, sc = 1): Person => ({ o: { ...LOOK, hat: "hair", hair: "#3a2a22", jacket: "#888888", pants: "#555555", boots: "#33262a", ...o } as Outfit, seed, sc, over, side: over, rear: over });
export const OLD: Person = { ...P({ build: "compact", skin: "#f6cfae", hair: "#f4f3f0", glasses: true, jacket: "#fbf1dc", skirt: { col: "#c9503f", len: 0.86 }, noButtons: true, boots: "#4a3338", bigEyes: true }, 8, both(shawl, cheeks, topBun), 0.84), rear: both(nape("#f4f3f0"), topBun), side: both(cheeks, topBun) };
export const THIEF: Person = { ...P({ build: "tall", skin: "#eeb68c", hair: "#2b1d24", jacket: "#f6ecd8", print: { col: "#2f3350", kind: "stripes" }, trousers: { col: "#4a4766" }, noButtons: true, boots: "#2b1d24", bigEyes: true }, 13, both(scarf, curls, beanie), 1.08), rear: both(nape("#2b1d24"), beanie), side: beanie };
export const JARGIRL: Person = P({ build: "lean", skin: "#a5673f", hair: "#2a1c1a", bun: "#2a1c1a", jacket: "#ffc83d", noButtons: true, trousers: { col: "#3f6fb8" }, bigEyes: true }, 31);

/** an arm in the long oven glove, shoulder to hand (drawing units): thick quilted cloth over the ink arm. bend = which way the elbow goes; `open` = no mitten (the hand is inside something) */
export const gloveArm = (g: Pen, i: { u: number }, sh: P2, h: P2, o: { bend?: number; len?: number; open?: boolean; k?: number } = {}) => { const u = i.u * (o.k ?? 1), dx = h[0] - sh[0], dy = h[1] - sh[1], d = Math.hypot(dx, dy) || 1, len = Math.max(d * 1.02, o.len ?? 219), out = 0.5 * Math.sqrt(Math.max(0, len * len - d * d)) * (o.bend ?? 1), e: P2 = [(sh[0] + h[0]) / 2 - (out * dy) / d, (sh[1] + h[1]) / 2 + (out * dx) / d];
  const q = (t: number): P2 => { const a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; return [a * sh[0] + b * e[0] + c * h[0], a * sh[1] + b * e[1] + c * h[1]]; }, C = "#ef8fa0", pts = Array.from({ length: 15 }, (_, k) => q(k / 14)), cap = g.g.lineCap; void cap;
  g.stroke(pts, 25 * u, INK); g.stroke(pts, 19.5 * u, C); g.stroke(pts.map(([x, y]): P2 => [x + 4.6 * u, y + 2 * u]), 7 * u, shade(C, 0.86)); g.stroke(pts.map(([x, y]): P2 => [x - 5.5 * u, y - 2.5 * u]), 2.6 * u, "#ffd3da");
  for (let k = 1; k < 8; k++) { const t = k / 8, a = q(t - 0.02), b = q(t + 0.02), nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1, c = q(t), w = 9 * u; g.stroke([[c[0] - (nx / l) * w, c[1] - (ny / l) * w], [c[0] + (nx / l) * w * 0.2, c[1] + (ny / l) * w * 0.2 + 3 * u], [c[0] + (nx / l) * w, c[1] + (ny / l) * w]], 2.6, shade(C, 0.66)); }
  { const a = q(0.02), b = q(0.1), nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1; for (const [w, c] of [[9, INK], [5.6, "#fff3e2"]] as const) g.stroke([[b[0] - (nx / l) * 11 * u, b[1] - (ny / l) * 11 * u], [b[0] + (nx / l) * 11 * u, b[1] + (ny / l) * 11 * u]], w * u, c); }
  if (!o.open) { g.ell(h[0], h[1], 12.5 * u, 12 * u, C, 6); g.arc(h[0], h[1], 8.5 * u, 8 * u, 190, 260, 2.6 * u, "#ffd3da"); } };
export type { OverInfo };
