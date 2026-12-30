// The dolphins of "How to Find Your Way Home in Fog", drawn with the same pen as the people (RENDERING.md 3.12): cards, never a 3D model.
//   upright()  out of the water or dancing under it: head up, flippers that work as arms, tail at the bottom. Design units, 600 x 1000, tail tips at y 965
//   swimmer()  from the side, drawn nose up (belly to the right); the world turns the card to where it swims
import type { Pen } from "../../shared/actor/rig/toon";
import { INK, shade } from "../../shared/actor/rig/toon";
import { rimLine } from "../../shared/actor/rig/rim";

export type P2 = [number, number];
export type Mood = "calm" | "happy" | "angry" | "bored" | "shock" | "squeeze" | "love" | "cry" | "sly" | "hope";
export type Look = { body: string; belly?: string; hat?: "top" | "cone" | "none" | "veil" | "cap"; hatCol?: string; bow?: string; monocle?: boolean; shades?: string; flower?: string; watch?: boolean; lashes?: boolean };
const L = (-130 * Math.PI) / 180, c01 = (x: number) => Math.max(0, Math.min(1, x)), lp = (a: number, b: number, k: number) => a + (b - a) * k;
const WHITE = "#fffaf2", MOUTH = "#7a2338", TONGUE = "#ef7288";
/** Catmull-Rom through points */
export const soft = (q: P2[], n = 5, open = false): P2[] => { const o: P2[] = [], N = q.length, g = (i: number) => (open ? q[Math.max(0, Math.min(N - 1, i))] : q[(i + N) % N]); for (let i = 0; i < (open ? N - 1 : N); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let j = 0; j < n; j++) { const t = j / n, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); } } if (open) o.push(q[N - 1]); return o; };
const oval = (x: number, y: number, rx: number, ry: number, r = 0, n = 30): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28319, u = rx * Math.cos(a), v = ry * Math.sin(a); return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)] as P2; });
/** the outline round two ovals: a snout seen from any side */
const hull = (a: P2[], b: P2[]): P2[] => { const p = [...a, ...b].sort((x, y) => x[0] - y[0] || x[1] - y[1]), cr = (o: P2, x: P2, y: P2) => (x[0] - o[0]) * (y[1] - o[1]) - (x[1] - o[1]) * (y[0] - o[0]), half = (q: P2[]) => { const h: P2[] = []; for (const x of q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], x) <= 0) h.pop(); h.push(x); } h.pop(); return h; }; return [...half(p), ...half([...p].reverse())]; };
const fill = (p: Pen, q: P2[], col: string, w = 11, k = 0.68, rim = 0.8) => { p.gradFill(q, col, shade(col, k), L, 0.42); if (rim) rimLine(p as never, q, col, L, { u: 2.6, k: rim } as never); p.poly(q, null, w); };

const eye = (p: Pen, x: number, y: number, s: number, side: number, mood: Mood, look: P2, lid: number, body: string, f: number) => {
  const rx = 33 * s, ry = 39 * s;
  if (lid > 0.7 && mood !== "happy" && mood !== "squeeze" && mood !== "love") { p.stroke([[x - rx, y + 4], [x, y + 11 * s], [x + rx, y + 4]], 10); return; }
  if (mood === "happy") { p.arc(x, y + 14 * s, 27 * s, 25 * s, 200, 340, 12); return; }
  if (mood === "squeeze") { p.stroke([[x - side * -22 * s, y - 19 * s], [x - side * 20 * s, y], [x - side * -22 * s, y + 19 * s]], 11); return; }
  if (mood === "love") { const k = s * (1.12 + 0.1 * Math.sin(f * 0.6)), q = soft([[x, y - 12 * k], [x + 17 * k, y - 32 * k], [x + 38 * k, y - 17 * k], [x + 30 * k, y + 11 * k], [x, y + 38 * k], [x - 30 * k, y + 11 * k], [x - 38 * k, y - 17 * k], [x - 17 * k, y - 32 * k]], 5); p.poly(q, "#f0405f", 7); p.ell(x - 15 * k, y - 14 * k, 6 * k, 8 * k, "#ffd3da", 0); return; }
  const big = mood === "shock" ? 1.18 : mood === "hope" ? 1.14 : 1, E = oval(x, y, rx * big, ry * big), pr = mood === "shock" ? 9 * s : mood === "hope" ? 22 * s : 16.5 * s, px = x + look[0] * 13 * s, py = y + look[1] * 13 * s + 2;
  p.poly(E, WHITE, 0); p.clip(E, () => { p.ell(px, py, pr, pr * 1.15, INK, 0); p.ell(px - pr * 0.35, py - pr * 0.42, pr * 0.34, pr * 0.4, WHITE, 0); if (mood === "hope") p.ell(px + pr * 0.4, py + pr * 0.4, pr * 0.2, pr * 0.22, WHITE, 0);
    const top = (yi: number, yo: number) => { const xi = x - side * rx * 1.25, xo = x + side * rx * 1.25; p.poly([[xi, y - ry * 1.6], [xo, y - ry * 1.6], [xo, yo], [xi, yi]], shade(body, 0.86), 0); p.stroke([[xi, yi], [xo, yo]], 9); };
    if (mood === "angry") top(y + 1 * s, y - 27 * s); else if (mood === "bored") top(y - 5 * s, y - 5 * s); else if (mood === "sly") top(y - 5 * s, y - 16 * s); else if (mood === "cry") { top(y - 27 * s, y - 9 * s); p.ell(x, y + ry * 0.95, rx, ry * 0.42, "#a9dcf7", 0); } });
  p.poly(E, null, 8);
};
const brow = (p: Pen, x: number, y: number, s: number, side: number, mood: Mood) => { const a: Record<Mood, [number, number, number]> = { calm: [-6, 0, 0], happy: [-14, -6, 0], angry: [16, -15, 13], bored: [2, -4, 9], shock: [-34, -26, 0], squeeze: [-4, 6, 0], love: [-22, -12, 0], cry: [-22, 8, 0], sly: [8, -18, 6], hope: [-32, -12, 0] }, [i, o] = a[mood]; p.stroke([[x - side * 23 * s, y + i * s], [x + side * 25 * s, y + o * s]], 11 * s, INK); };

export type Up = { turn?: number; mood?: Mood; mouth?: number; smile?: number; look?: P2; blink?: number; bend?: number; l?: P2 | null; r?: P2 | null; lBack?: boolean; rBack?: boolean; hat?: number; hatTilt?: number; f?: number; gulp?: number; squash?: number; tears?: boolean; cheeks?: number; tail?: number; over?: (p: Pen, T: (x: number, y: number) => P2) => void; under?: (p: Pen, T: (x: number, y: number) => P2) => void };
/** flippers reach at most this far from the shoulder */
export const REACH = 235;
export const upright = (p: Pen, D: Look, o: Up = {}) => {
  const t = o.turn ?? 0, bend = o.bend ?? 0, sq = o.squash ?? 0, f = o.f ?? 0, body = D.body, belly = D.belly ?? "#eef6fb", m = o.mood ?? "calm", mo = c01(o.mouth ?? 0), look = o.look ?? [t * 0.8, 0], ch = o.cheeks ?? 0;
  /** the body leans and squashes as one piece; its tail stays */
  const T = (x: number, y: number): P2 => { const k = (940 - y) / 640; return [300 + (x - 300) * (1 + sq * 0.5) + bend * Math.sign(k) * Math.abs(k) ** 1.7, 940 - (940 - y) * (1 - sq)]; };
  const W = (y: number) => { const q: [number, number][] = [[196, 0], [205, 52], [235, 92], [290, 117], [350, 121], [430, 124], [520, 131], [610, 120], [700, 95], [790, 63], [860, 39], [905, 30]]; let i = 0; while (i < q.length - 2 && y > q[i + 1][0]) i++; const k = c01((y - q[i][0]) / (q[i + 1][0] - q[i][0])), w = lp(q[i][1], q[i + 1][1], k), g = o.gulp === undefined ? 0 : 52 * Math.exp(-(((y - o.gulp) / 46) ** 2)); return w + g; };
  const ys = [205, 235, 290, 350, 430, 520, 610, 700, 790, 860, 905], S = (s: number): P2[] => ys.map((y) => T(300 + s * W(y) + t * 4 * Math.sin((y - 200) / 200), y));
  // tail flukes, dorsal fin
  const tw = (o.tail ?? 0) * 26; for (const s of [-1, 1]) fill(p, soft([T(300 - s * 10, 880), T(300 + s * 40 + tw, 905), T(300 + s * 112 + tw, 925), T(300 + s * 134 + tw, 958), T(300 + s * 70 + tw, 948), T(300 + tw * 0.6, 938)], 5), shade(body, 0.9), 10);
  if (Math.abs(t) > 0.25) { const s = -Math.sign(t), a = Math.min(1, Math.abs(t)); fill(p, soft([T(300 + s * 92, 470), T(300 + s * (118 + 62 * a), 500), T(300 + s * (124 + 92 * a), 566), T(300 + s * (112 + 30 * a), 572), T(300 + s * 90, 612)], 5), shade(body, 0.86), 10); }
  if (D.hat === "veil") { const c = T(300 + t * 6, 214), v = soft([[c[0] - 60, c[1] - 26], [c[0], c[1] - 54], [c[0] + 60, c[1] - 26], [c[0] + 150, c[1] + 150], [c[0] + 196, c[1] + 420], [c[0] + 90, c[1] + 450], [c[0], c[1] + 430], [c[0] - 90, c[1] + 450], [c[0] - 196, c[1] + 420], [c[0] - 150, c[1] + 150]], 5); fill(p, v, "#fffdf8", 9, 0.88, 0); }
  o.under?.(p, T);
  const flip = (s: number, h: P2 | null | undefined, back: boolean) => { const A = T(300 + s * 92, 478), rest = T(300 + s * 196, 640); let H = h ?? rest; const dx = H[0] - A[0], dy = H[1] - A[1], d = Math.hypot(dx, dy) || 1, q = Math.min(1, REACH / d); H = [A[0] + dx * q, A[1] + dy * q]; const u = [(H[0] - A[0]), (H[1] - A[1])], l = Math.hypot(u[0], u[1]) || 1, n: P2 = [-u[1] / l, u[0] / l], sag = s * (h ? 16 : 10), P = (k: number, w: number): P2 => [A[0] + u[0] * k + n[0] * (w + sag * Math.sin(Math.PI * k)), A[1] + u[1] * k + n[1] * (w + sag * Math.sin(Math.PI * k))];
    fill(p, soft([P(-0.1, 30), P(0.22, 40), P(0.55, 36), P(0.86, 24), P(1.03, 4), P(0.95, -15), P(0.6, -25), P(0.25, -30), P(-0.1, -26)], 5), shade(body, back ? 0.82 : 0.95), 10); };
  if (o.lBack) flip(-1, o.l, true); if (o.rBack) flip(1, o.r, true);
  // body
  const out = soft([...S(1), ...S(-1).reverse(), T(300, 192)].map((q) => q), 5); fill(p, out, body, 12, 0.66);
  p.clip(out, () => { const b = soft([T(300 + t * 26, 385), T(300 + t * 24 + 76, 430), T(300 + t * 28 + 88, 530), T(300 + t * 24 + 76, 650), T(300 + t * 14 + 42, 780), T(300, 875), T(300 + t * 14 - 42, 780), T(300 + t * 24 - 76, 650), T(300 + t * 28 - 88, 530), T(300 + t * 24 - 76, 430)], 5); p.gradFill(b, belly, shade(belly, 0.82), L, 0.45); for (let k = 0; k < 4; k++) { const y = 590 + k * 42; p.stroke([T(300 + t * 24 - 34 + k * 5, y), T(300 + t * 24, y + 9), T(300 + t * 24 + 34 - k * 5, y)], 5, shade(belly, 0.8)); } }); p.poly(out, null, 12);
  if (o.gulp !== undefined) { const c = T(300 + t * 22, o.gulp); p.ell(c[0], c[1], 66, 64, null, 9); p.ell(c[0], c[1], 50, 48, null, 5); p.ell(c[0], c[1] - 78, 15, 14, null, 8); const a = f * 0.9; p.stroke([[c[0] - 34 * Math.sin(a), c[1] + 34 * Math.cos(a)], [c[0] + 34 * Math.sin(a), c[1] - 34 * Math.cos(a)]], 8, "#d8293c"); }
  // what hangs on the chest, under the jaw
  if (D.bow) { const b = T(300 + t * 30, 492); for (const s of [-1, 1]) fill(p, soft([[b[0], b[1]], [b[0] + s * 52, b[1] - 30], [b[0] + s * 60, b[1]], [b[0] + s * 52, b[1] + 30]], 4), D.bow, 9); p.ell(b[0], b[1], 15, 16, shade(D.bow, 1.15), 8); }
  if (D.flower) { const b = T(300 - 84 + t * 20, 556); for (let k = 0; k < 6; k++) p.ell(b[0] + 15 * Math.cos(k * 1.047), b[1] + 15 * Math.sin(k * 1.047), 11, 11, D.flower, 5); p.ell(b[0], b[1], 9, 9, "#ffd24a", 5); }
  // face: eyes above a snout that points the way it looks
  const ex = 300 + t * 34, sp = 55 - 7 * Math.abs(t), ey = 300; for (const s of [-1, 1]) { const k = s === Math.sign(t) ? 1 - 0.14 * Math.abs(t) : 1, q = T(ex + s * sp, ey); eye(p, q[0], q[1], k, s, m, look, o.blink ?? 0, body, f); const b = T(ex + s * sp, ey - 58); if (m !== "happy" && m !== "squeeze") brow(p, b[0], b[1], k, s, m); if (D.lashes) for (const a of [-0.5, 0, 0.5]) p.stroke([[q[0] + s * 30 + a * 8, q[1] - 26 + a * 14], [q[0] + s * 46 + a * 12, q[1] - 40 + a * 24]], 6); }
  const by = 384, B0 = T(300 + t * 38, by), B1 = T(300 + t * 158, by + 12), r1 = lp(50, 30, Math.abs(t)), drop = mo * 96, up = oval(B0[0], B0[1], 66, 41, t * 0.12), tip = oval(B1[0], B1[1], r1, 27, t * 0.12);
  if (mo > 0.04) { const j0 = oval(B0[0], B0[1] + 12 + drop * 0.45, 56, 32 + drop * 0.35), j1 = oval(B1[0] - t * drop * 0.55, B1[1] + 10 + drop, r1 * 0.86, 19), jaw = hull(j0, j1); fill(p, jaw, belly, 10, 0.84, 0); const inn = hull(oval(B0[0], B0[1] + drop * 0.4, 47, 22 + drop * 0.34), oval(B1[0] - t * drop * 0.4, B1[1] + drop * 0.68, r1 * 0.68, 10 + drop * 0.12)); p.poly(inn, MOUTH, 6); p.clip(inn, () => { p.ell(lp(B0[0], B1[0], 0.45), B0[1] + drop * 0.98 + 8, 38, 20 + drop * 0.1, TONGUE, 0); }); }
  const snout = hull(up, tip); fill(p, snout, shade(body, 1.05), 11, 0.72); if (mo > 0.2) { const a = lp(B0[0], B1[0], 0.5), y = lp(B0[1], B1[1], 0.5) + 30, w = 40 + 26 * Math.abs(t); p.poly(soft([[a - w, y - 5], [a + w, y - 5], [a + w * 0.94, y + 8], [a - w * 0.94, y + 8]], 3), WHITE, 5); for (let k = -2; k <= 2; k++) p.stroke([[a + k * w * 0.32, y - 3], [a + k * w * 0.32, y + 7]], 3); }
  else { const s = o.smile ?? (m === "angry" || m === "cry" || m === "bored" ? -1 : 1), a = lp(B0[0], B1[0], 0.5), w = 46 + 28 * Math.abs(t), y = B0[1] + 20; p.stroke(soft([[a - w, y - 13 * s], [a - w * 0.5, y + 3 * s], [a, y + 9 * s], [a + w * 0.5, y + 3 * s], [a + w, y - 13 * s]], 4, true), 9); }
  if (ch) for (const s of [-1, 1]) { const q = T(ex + s * 92, 366); p.ell(q[0], q[1], 34 * ch, 30 * ch, shade(body, 1.12), 8); }
  { const n = T(300 + t * 60, 352); p.ell(n[0], n[1], 5, 3.4, INK, 0); }
  if (o.tears) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const u = ((f * 0.055 + k / 4 + (s > 0 ? 0.12 : 0)) % 1 + 1) % 1, q = T(ex + s * (sp + 26), ey + 4), x = q[0] + s * 150 * u, y = q[1] - 150 * u + 330 * u * u, r = 13 + 7 * Math.sin(u * 3.1); p.poly(soft([[x, y - r * 1.5], [x + r, y], [x, y + r], [x - r, y]], 4), "#a9dcf7", 7); }
  // glasses, flippers, hat
  if (D.monocle) { const q = T(ex + sp, ey); p.ell(q[0], q[1], 46, 50, null, 15); p.ell(q[0], q[1], 46, 50, null, 7); g2(p, q); p.stroke(soft([[q[0] + 34, q[1] + 36], [q[0] + 50, q[1] + 100], [q[0] + 20, q[1] + 170]], 5, true), 5, "#e9b83a"); }
  if (D.shades) { for (const s of [-1, 1]) { const q = T(ex + s * sp, ey), g = soft([[q[0] - 48, q[1] - 30], [q[0] + 48, q[1] - 30], [q[0] + 40, q[1] + 28], [q[0], q[1] + 40], [q[0] - 40, q[1] + 28]], 4); p.poly(g, D.shades, 9); p.stroke([[q[0] - 26, q[1] - 14], [q[0] - 6, q[1] + 10]], 8, "#ffffff"); } }
  if (o.l !== undefined && !o.lBack) flip(-1, o.l, false); else if (!o.lBack) flip(-1, null, false);
  if (!o.rBack) flip(1, o.r, false);
  if (D.hat && D.hat !== "none") { const dy = o.hat ?? 0, a = (((o.hatTilt ?? 0) + bend * 0.05 + t * 4) * Math.PI) / 180, c = T(300 + t * 6, 214), R = (x: number, y: number): P2 => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] - dy + x * Math.sin(a) + y * Math.cos(a)]; hat(p, D, R, f); }
  o.over?.(p, T);
};
const g2 = (p: Pen, q: P2) => { p.ell(q[0], q[1], 46, 50, null, 0); const g = oval(q[0], q[1], 46, 50); p.poly(g, null, 0); p.path(g, true); p.g.strokeStyle = "#e9b83a"; p.g.lineWidth = 7; p.g.stroke(); };
const hat = (p: Pen, D: Look, R: (x: number, y: number) => P2, f: number) => {
  const col = D.hatCol ?? "#2b2536";
  if (D.hat === "top") { fill(p, [R(-62, 6), R(-70, -128), R(70, -128), R(62, 6)], "#3b3350", 10, 0.6); p.poly([R(-64, -8), R(-65, -36), R(65, -36), R(64, -8)], D.hatCol ?? "#e8404f", 7); fill(p, soft([R(-112, 2), R(-60, 14), R(0, 18), R(60, 14), R(112, 2), R(98, 22), R(0, 34), R(-98, 22)], 5), "#3b3350", 10, 0.6); }
  else if (D.hat === "cone") { const q = [R(-54, 14), R(0, -132), R(54, 14)]; fill(p, q, col, 9, 0.75); p.clip(q, () => { for (let k = 0; k < 4; k++) p.stroke([R(-70, -8 - k * 38), R(70, -34 - k * 38)], 11, "#fff6dc"); }); p.poly(q, null, 9); for (let k = 0; k < 7; k++) { const a = k * 0.9 + f * 0.05, b = R(17 * Math.cos(a), -134 + 17 * Math.sin(a)); p.ell(b[0], b[1], 10, 10, k % 2 ? "#ffd24a" : "#ff7a8a", 4); } }
  else if (D.hat === "cap") { fill(p, soft([R(-78, 14), R(-70, -38), R(0, -70), R(70, -38), R(78, 14), R(0, 24)], 5), "#ffffff", 9, 0.8); fill(p, soft([R(-84, 2), R(0, 10), R(84, 2), R(84, 26), R(0, 36), R(-84, 26)], 4), "#2a4a86", 9); }
  else for (let k = -3; k <= 3; k++) { const b = R(k * 29, -4 - 16 * (1 - (k / 3) ** 2)); p.ell(b[0], b[1], 19, 19, k % 2 ? "#ffd1dc" : "#ff9db3", 7); p.ell(b[0], b[1], 6, 6, "#ffd24a", 0); }
};

export type Swim = { phase?: number; amp?: number; bend?: number; mood?: Mood; mouth?: number; f?: number; /** a small upright-hat drawn on the crown */ hat?: number; flap?: number };
/** the swimmer's length in design units, nose at y 60 */
export const SWIM_L = 860;
export const swimmer = (p: Pen, D: Look, o: Swim = {}) => {
  const ph = o.phase ?? 0, A = o.amp ?? 1, bend = o.bend ?? 0, body = D.body, belly = D.belly ?? "#eef6fb", mo = c01(o.mouth ?? 0), m = o.mood ?? "calm";
  const X = (s: number) => 290 + bend * 110 * (4 * (s - 0.45) ** 2 - 0.35) + A * 44 * Math.sin(ph - s * 4.2) * (0.15 + s) ** 1.6, C = (s: number): P2 => [X(s), 60 + s * SWIM_L], N = (s: number): P2 => { const a = C(s - 0.01), b = C(s + 0.01), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, at = (s: number, w: number): P2 => { const c = C(s), n = N(s); return [c[0] + n[0] * w, c[1] + n[1] * w]; };
  // + = belly side (right), - = back (left)
  const back: [number, number][] = [[0.008, -8], [0.05, -18], [0.1, -24], [0.13, -52], [0.18, -76], [0.27, -92], [0.4, -96], [0.55, -80], [0.7, -52], [0.82, -28], [0.89, -17]], bel: [number, number][] = [[0.89, 15], [0.82, 24], [0.7, 46], [0.55, 74], [0.4, 90], [0.27, 84], [0.18, 62], [0.12, 34], [0.105, 24]];
  // flukes
  const fk = 0.75 + 0.3 * Math.sin(ph - 4.2); fill(p, soft([at(0.87, -10), at(0.925, -52 * fk - 26), at(0.985, -96 * fk - 18), at(0.96, -38 * fk), at(0.935, 0), at(0.965, 34 * fk), at(0.99, 88 * fk + 10), at(0.93, 46 * fk + 22), at(0.87, 10)], 5), shade(body, 0.86), 10);
  fill(p, soft([at(0.36, -84), at(0.42, -128), at(0.5, -178), at(0.505, -120), at(0.56, -72)], 5), shade(body, 0.88), 10);
  { const a = at(0.15, 6), jaw = mo * 0.62, J = (q: P2): P2 => { const u = q[0] - a[0], v = q[1] - a[1]; return [a[0] + u * Math.cos(jaw) - v * Math.sin(jaw), a[1] + u * Math.sin(jaw) + v * Math.cos(jaw)]; }; if (mo > 0.05) { p.poly([a, at(0.03, 4), J(at(0.035, 6)), J(at(0.1, 20))], MOUTH, 7); fill(p, soft([at(0.17, 40), J(at(0.1, 28)), J(at(0.05, 23)), J(at(0.022, 12)), J(at(0.04, 4)), J(at(0.1, 6)), a], 4), belly, 9, 0.84, 0); } }
  const out = soft([...back.map(([s, w]) => at(s, w)), ...bel.map(([s, w]) => at(s, w)), ...(mo > 0.05 ? ([[0.09, 8], [0.03, 6]] as P2[]) : ([[0.06, 20], [0.018, 14]] as P2[])).map(([s, w]) => at(s, w))], 5); fill(p, out, body, 12, 0.7);
  p.clip(out, () => { const b = soft([at(0.0, 6), at(0.1, 8), at(0.2, 28), at(0.4, 34), at(0.6, 30), at(0.8, 8), at(0.86, 60), at(0.5, 140), at(0.2, 120), at(0.02, 50)], 5); p.gradFill(b, belly, shade(belly, 0.84), L, 0.5); }); p.poly(out, null, 12);
  if (mo <= 0.05) p.stroke(soft([at(0.02, 7), at(0.08, 9), at(0.125, 14), at(0.155, 2)], 4, true), 8);
  { const q = at(0.185, -20), P = (dx: number, dy: number): P2 => [q[0] + dx, q[1] + dy]; const E = oval(q[0], q[1], 31, 27); if (m === "happy" || m === "squeeze") p.stroke(soft([P(12, -24), P(-8, -10), P(-8, 10), P(12, 24)], 4, true), 11); else { p.poly(E, WHITE, 0); p.clip(E, () => { p.ell(q[0] + 2, q[1] - 6, 15, 14, INK, 0); p.ell(q[0] - 4, q[1] - 1, 5, 5, WHITE, 0); if (m === "angry") { p.poly([P(-40, -40), P(-3, -40), P(-20, 40), P(-40, 40)], shade(body, 0.86), 0); p.stroke([P(-3, -40), P(-20, 40)], 8); } }); p.poly(E, null, 8); } }
  const fl = o.flap ?? 0; fill(p, soft([at(0.3, 34), at(0.36, 100 + 34 * fl), at(0.44, 158 + 44 * fl), at(0.455, 112 + 34 * fl), at(0.4, 38)], 5), shade(body, 0.92), 10);
  if (D.bow) { const b = at(0.265, 52); for (const s of [-1, 1]) fill(p, soft([[b[0], b[1]], [b[0] + 26, b[1] + s * 34], [b[0] + 2, b[1] + s * 46], [b[0] - 24, b[1] + s * 30]], 4), D.bow, 8); p.ell(b[0], b[1], 12, 12, D.bow, 7); }
  if (D.hat === "top" || D.hat === "cone") { const c = at(0.175, -72), n = N(0.175), k = 0.72, a = Math.atan2(-n[1], -n[0]) + Math.PI / 2, dy = o.hat ?? 0, R = (x: number, y: number): P2 => [c[0] + k * (x * Math.cos(a) - (y - dy) * Math.sin(a)), c[1] + k * (x * Math.sin(a) + (y - dy) * Math.cos(a))]; hat(p, D, R, o.f ?? 0); }
};

/** who is who */
export const GROOM: Look = { body: "#6f9fd6", hat: "top", bow: "#e8404f", flower: "#ffffff" };
export const BEST: Look = { body: "#4c78b4", bow: "#ffc53a", monocle: true, flower: "#ff7a8a" };
export const BRIDE: Look = { body: "#9fc3e8", hat: "veil", lashes: true };
const G = ["#6ea9d9", "#5f8dc6", "#86b7dc", "#557fba", "#79a7cf", "#6594cc", "#8bb4e0", "#5a86b6", "#75a0d8", "#6290bd"], H = ["#ff9f3a", "#46b98a", "#e8609a", "#8a6be0", "#ffcf3a", "#e8404f", "#3fb6c9", "#ff7a4a", "#9ad14a", "#d267c9"];
/** the other ten guests: party hats, one pair of sunglasses, a few bow ties */
export const GUESTS: Look[] = G.map((body, i) => ({ body, hat: "cone", hatCol: H[i], ...(i % 3 === 1 ? { bow: H[(i + 4) % 10] } : {}), ...(i === 2 || i === 7 ? { shades: "#2b2536" } : {}) }));
