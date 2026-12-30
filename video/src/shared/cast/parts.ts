// Parts the leaders share: curls, beards, skirts of robes and coats, lashes. See kit.ts for the frames.
import { Frame, INK, N, NN, P2, clamp, eyesOf, mix, shape, spline, union } from "./kit";
import { Pen } from "../actor/rig/toon";

export type Curl = [number, number, number];
/** a head of curls: overlapping round locks with one outline round them all, a short line inside some of them */
export const curls = (p: Pen, f: Frame, C: Curl[], col: string, line: string, dark = 0.78) => {
  const ring = ([x, y, r]: Curl): P2[] => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 2 * Math.PI, k = 1 + 0.03 * Math.sin(3 * a + x * 9); return N(f, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); });
  union(p, f, C.map(ring), col, 2.2, dark);
  C.forEach(([x, y, r], i) => { if (i % 2 === 0) { const [cx, cy] = N(f, x, y); p.arc(cx, cy, r * f.a * 0.5, r * f.b * 0.5, 150 + (i % 3) * 40, 330 + (i % 3) * 40, 2 * f.u, line); } });
};
/** curls for a 3/4 view: between the front list and the side list, mirrored for the other side */
export const mixCurls = (f: Frame, FR: Curl[], SD: Curl[], k0 = 0.5): Curl[] => {
  if (f.view.kind === "side") return SD; const q = f.view.q, k = Math.min(1, Math.abs(q) * k0), m = q < 0 ? -1 : 1;
  return FR.map((c, i) => { const s = SD[Math.min(i, SD.length - 1)], a = m > 0 ? c : ([-FR[FR.length - 1 - i][0], FR[FR.length - 1 - i][1], FR[FR.length - 1 - i][2]] as Curl); return [m * (a[0] + (s[0] - a[0]) * k), a[1] + (s[1] - a[1]) * k, a[2] + (s[2] - a[2]) * k] as Curl; });
};
/** a beard from sideburn to sideburn: `edge(angle round the head)` = its upper line, full = how far it stands off the chin, wave = curly rim */
export const beard = (p: Pen, f: Frame, edge: (th: number) => number, col: string, full = 0.3, wave = 0.05, dark = 0.8) => {
  if (f.view.kind === "back") return;
  const side = f.view.kind === "side", c0 = side ? 72 : 90 - 13 * f.view.q, D = Math.PI / 180, out: P2[] = [];
  const end = (t: number) => (t > 96 ? -7 + 1.5 * (t - 96) : Math.atan(edge(t)) / D - 3), a0 = end(90 - f.psi), a1 = side ? 136 : 180 - end(90 + f.psi), ease = (x: number) => { const t = clamp(x / 42, 0, 1); return t * t * (3 - 2 * t); };
  for (let i = 0; i <= 60; i++) {
    const d = a0 + ((a1 - a0) * i) / 60, a = d * D, e = Math.exp(-(((d - c0) / 50) ** 2));
    let r = 1, best = 9; for (const [px, py] of f.pts) { const x = (px - f.cx) / f.a, y = (py - f.cy) / f.b, dd = Math.abs(((Math.atan2(y, x) - a + 9.4248) % 6.2832) - 3.1416); if (dd < best) { best = dd; r = Math.hypot(x, y); } }
    const k = r * (1.045 + full * e * ease(d - a0) * ease(a1 - d) + wave * Math.abs(Math.sin((d * Math.PI) / 17)) * ease(d - a0) * ease(a1 - d)); out.push(N(f, Math.cos(a) * k, Math.sin(a) * k));
  }
  const th = (x: number) => Math.asin(clamp(x, -1, 1)) / D - f.psi, L = side ? -0.36 : f.psi > 6 ? Math.sin((f.psi - 96) * D) : -1, R = f.psi < -6 ? Math.sin((f.psi + 96) * D) : 1.02, low: P2[] = [];
  for (let i = 0; i <= 24; i++) { const x = L + ((R - L) * i) / 24, t = th(x); low.push(N(f, x, t < -96 ? 0.4 : edge(t))); }
  shape(p, f, [...out, ...low], col, 4.2, dark);
};
/** where the middle of the mouth is across the head */
export const mid = (f: Frame) => (f.view.kind === "side" ? 0.7 : 0.42 * f.view.q);
/** lashes on the outer side of each eye */
export const lashes = (p: Pen, f: Frame, w = 2.8, l0 = 5) => { for (const e of eyesOf(f)) for (const [a, l] of [[-0.45, l0], [-0.92, l0 * 0.88]] as const) { const x = e.x + e.s * Math.cos(a) * 11 * f.u * e.k, y = e.y + Math.sin(a) * 12.4 * f.u; p.stroke([[x, y], [x + e.s * l * f.u * e.k, y - l * 0.62 * f.u]], w * f.u, INK); } };
/** a band along the hem of a robe, h units high */
export const hemBand = (p: Pen, pts: P2[], h: number, col: string, u: number, line = 2) => { const low = pts.slice(1, 12); p.poly([...low.map(([x, y]) => [x, y + 3 * u] as P2), ...[...low].reverse().map(([x, y]) => [x, y - h * u] as P2)], col, line * u); };
/** the open front of a long coat: the edge from the waist to the hem; x = -1..1 across */
export const seam = (p: Pen, pts: P2[], x: number, col: string, w: number, u: number) => { const k = (x + 1) / 2, T = [pts[12][0] + (pts[0][0] - pts[12][0]) * k, pts[0][1]] as P2, B = [pts[11][0] + (pts[1][0] - pts[11][0]) * k, pts[6][1]] as P2; p.stroke([T, B], w * u, col); };
export const poly = (p: Pen, f: Frame, q: P2[], col: string, ol = 2, smooth = false) => p.poly(smooth ? spline(NN(f, q), true, 6) : NN(f, q), col, ol * f.u);
export { mix };
