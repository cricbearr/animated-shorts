// TRANSBENCH joins (bench only, a prototype): how one shot becomes the next. Every shot is still a described shot of the shared direction
// layer (render/direct.ts) and is solved by its camera(); a join only bends the way out of the first and into the second.
//   push  the lens goes into a thing until it fills the frame and comes back out of the same thing somewhere else
//   whip  the lens turns away fast and lands on something else; the change of place hides in the blurred middle
//   match two things of the same outline at the same size and place in the frame; a very short dissolve carries one into the other
// The fourth technique (somebody passes close to the lens and uncovers the next picture) is staging: one shot, no join.
import { Cam, Shot, V3, camera, project } from "../../shared/render/direct";

export type Join = { kind: "cut" } | { kind: "push"; out: number; in: number; fillA: Fill; fillB: Fill } | { kind: "whip"; out: number; in: number; yaw: number; pitch: number } | { kind: "match"; mix: number };
/** the thing that fills the frame: its middle, and how little of the world is in view at the closest point */
export type Fill = { on: V3; size: number; az?: number; el?: number };
export type Clip = { id: string; a: Shot; b: Shot; seam: number; end: number; join: Join };

const lp = (a: number, b: number, k: number) => a + (b - a) * k, c01 = (x: number) => Math.max(0, Math.min(1, x)), at = (s: Shot, f: number): V3 => (typeof s.on === "function" ? s.on(f) : s.on);
/** one described shot at frame f, solved by the shared camera */
const solve = (s: Shot, f: number, from: number): Cam => camera({ a: from, b: 1e5, shots: [{ ...s, join: undefined }] }, f);
/** between a shot and its closest point: size changes by ratio, so the thing grows evenly to the eye */
const toward = (s: Shot, q: Fill, k: number, f: number, from: number): Cam => {
  const p = at(s, f), kk = 1 - (1 - k) ** 1.6, size = s.size * (1 - (s.creep ?? 0) / 100) ** Math.max(0, f - from); // the lens finds the thing first, then goes in
  return solve({ ...s, on: [0, 1, 2].map((i) => lp(p[i], q.on[i], kk)) as V3, size: Math.exp(lp(Math.log(size), Math.log(q.size), k)), az: lp(s.az, q.az ?? 0, k), el: lp(s.el, q.el ?? 0, k), at: [lp(s.at?.[0] ?? 0, 0, kk), lp(s.at?.[1] ?? 0.2, 0, kk)], creep: 0, blur: lp(s.blur ?? 0, 0, k) }, f, from);
};
const D = Math.PI / 180;
/** the lens turns on the spot */
const turn = (c: Cam, yaw: number, pitch: number): Cam => {
  const d = [0, 1, 2].map((i) => c.look[i] - c.pos[i]) as V3, l = Math.hypot(...d), y = Math.atan2(d[0], -d[2]) + yaw * D, p = Math.asin(d[1] / l) + pitch * D, w: V3 = [Math.cos(p) * Math.sin(y), Math.sin(p), -Math.cos(p) * Math.cos(y)], g = Math.hypot(...[0, 1, 2].map((i) => c.focus[i] - c.pos[i]));
  return { ...c, look: [0, 1, 2].map((i) => c.pos[i] + w[i]) as V3, focus: [0, 1, 2].map((i) => c.pos[i] + w[i] * g) as V3 };
};
const gone = (u: number) => c01(u) ** 2.4, land = (u: number) => 1 - (1 - c01(u)) ** 2.8;
/** which side of the join a moment is on, and the lens there. `side` forces one (the dissolve draws both) */
export const lens = (c: Clip, f: number, cut = false, side?: 0 | 1): { cam: Cam; side: 0 | 1 } => {
  const s = side ?? (f >= c.seam ? 1 : 0), shot = s ? c.b : c.a, from = s ? c.seam : 0, base = solve(shot, f, from), j = cut ? ({ kind: "cut" } as Join) : c.join;
  if (j.kind === "push") { const u = s ? (f - c.seam) / j.in : (f - c.seam + j.out) / j.out, k = s ? 1 - land(u) : gone(u); return { side: s, cam: k <= 0 ? base : toward(shot, s ? j.fillB : j.fillA, k, f, from) }; }
  if (j.kind === "whip") { const k = s ? -((1 - c01((f - c.seam) / j.in)) ** 3.2) : c01((f - c.seam + j.out) / j.out) ** 3; return { side: s, cam: k === 0 ? base : turn(base, j.yaw * k, j.pitch * k) }; }
  return { side: s, cam: base };
};
/** how far the picture moves during one frame, px at 1080 x 1920 */
export const speed = (c: Clip, f: number, cut = false): number => {
  const e = 0.02, s: 0 | 1 = f >= c.seam ? 1 : 0, A = lens(c, f, cut, s).cam, B = lens(c, f + e, cut, s).cam, g = Math.hypot(...[0, 1, 2].map((i) => A.focus[i] - A.pos[i])), p = project(B, [0, 1, 2].map((i) => A.pos[i] + (A.look[i] - A.pos[i]) * g) as V3);
  return Math.hypot(p.x * 540, p.y * 960) / e;
};
/** moments for the Stage's averaging. Whips are blurred over half a frame, as in direct.ts; a dissolve is the same averaging, with moments from both
 *  sides of the join. Side is coded into the number: + 10000 = the first shot, + 20000 = the second */
export const momentsOf = (c: Clip, f: number, cut = false): number[] => {
  if (cut) return [f];
  if (c.join.kind === "whip" && f >= c.seam - c.join.out && f < c.seam + c.join.in - 1) { const px = speed(c, f + 0.25) * 0.5, n = px < 24 ? 1 : Math.min(40, Math.ceil(px / 9)); return Array.from({ length: n }, (_, i) => f + (0.5 * i) / n); }
  if (c.join.kind === "match") { const n = c.join.mix, u = f - (c.seam - Math.floor(n / 2)); if (u >= 0 && u < n) { const k = Math.round(((u + 1) / (n + 1)) * 6); return Array.from({ length: 6 }, (_, i) => f + (i < k ? 20000 : 10000)); } }
  return [f];
};
