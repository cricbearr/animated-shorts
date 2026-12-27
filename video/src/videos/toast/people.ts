// The neighbour of "He Eats Breakfast on a 10-Foot Table": dressing gown, glasses, a bun and three curlers. The man is Roshan (shared/roshan.ts).
import type { FrontOpts, OverInfo, Outfit } from "../../shared/actor/rig/toon";
import { shade, type Pen } from "../../shared/actor/rig/toon";

type Over = NonNullable<FrontOpts["over"]>;
type P2 = [number, number];
const L = (-130 * Math.PI) / 180;
export const NEXT: Outfit = { build: "adult", skin: "#f4c9a6", hat: "hair", hair: "#9a4a2a", bun: "#9a4a2a", glasses: true, jacket: "#b86fd0", skirt: { col: "#b86fd0", len: 0.8 }, pants: "#f3ead6", boots: "#ff9fb6", noButtons: true, armInk: true };
export const NEXT_SEED = 8;
/** three pink curlers on top of her hair, and the collar and belt of the dressing gown */
export const curlers: Over = (p, i, layer) => {
  const u = i.u, x = i.hx ?? 300;
  if (layer === "body") { const y = i.chin; for (const s of [-1, 1]) { const q: P2[] = [[300 + s * 26 * u, y + 2 * u], [300 + s * 12 * u, y + 1 * u], [300 - s * 1 * u, y + 34 * u], [300 + s * 9 * u, y + 37 * u]]; p.gradFill(q, "#ffe3f1", "#e7b7d3", L, 0.4); p.poly(q, null, 7); } const b = i.hip - 20 * u, q: P2[] = [[300 - 42 * u, b - 4 * u], [300 + 42 * u, b - 4 * u], [300 + 42 * u, b + 5 * u], [300 - 42 * u, b + 5 * u]]; p.poly(q, "#ffd4e8", 7); p.ell(300, b, 7 * u, 7 * u, "#ffd4e8", 7); return; }
  for (const [dx, dy, r] of [[-25, -40, -0.45], [0, -49, 0], [25, -40, 0.45]] as const) { const cx = x + dx * u, cy = i.hc + dy * u, w = 12 * u, h = 7.5 * u, c = Math.cos(r), s = Math.sin(r), at = (a: number, b: number): P2 => [cx + a * c - b * s, cy + a * s + b * c]; const q: P2[] = [at(-w, -h), at(w, -h), at(w * 1.12, 0), at(w, h), at(-w, h), at(-w * 1.12, 0)]; p.gradFill(q, "#ff8fc0", shade("#ff8fc0", 0.8), L, 0.4); p.poly(q, null, 8); for (const k of [-0.45, 0, 0.45]) p.stroke([at(k * w, -h * 0.7), at(k * w, h * 0.7)], 4, "#c9558b"); }
};
/** the man's arm: like shared/props/hold drawArm, but a T-shirt sleeve down to the elbow and a bare forearm (skill/ROSHAN.md) */
export const teeArm = (g: Pen, i: OverInfo, sh: P2, h: P2, o: { len: number; side: 1 | -1 }) => {
  const k = 0.82, dx = h[0] - sh[0], dy = h[1] - sh[1], d = Math.hypot(dx, dy) || 1, R = Math.min(o.len, Math.max(0.72 * o.len, d * 1.1)), out = 0.5 * Math.sqrt(Math.max(0, R * R - d * d)), e: P2 = [(sh[0] + h[0]) / 2 + (o.side * out * dy) / d, (sh[1] + h[1]) / 2 - (o.side * out * dx) / d], m = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const A = m(sh, e, 0.62), B = m(e, h, 0.38), bend = Array.from({ length: 11 }, (_, n) => m(m(A, e, n / 10), m(e, B, n / 10), n / 10)), all: P2[] = [sh, ...bend, h], cut = m(sh, e, 0.86);
  g.stroke(all, 25 * k); g.stroke(all, 16.5 * k, i.skin); g.stroke([sh, m(sh, e, 0.6), cut], 36 * k); g.stroke([sh, m(sh, e, 0.6), cut], 26 * k, i.armCol); g.ell(h[0], h[1], 15 * k, 14 * k, i.skin, 5);
};
export type { OverInfo };
