// The land of "Why He Let Sheep Ruin His Dam" as plain functions (no three.js), so the shot plan, the ground, the water, the people and the sheep all agree on it.
// Two streams come down from the hills in the north (-z) to one town in the south (+z). The farmer's stream runs along x = 0, his dam stands at the origin. The engineer's
// valley lies further up in the east; below his dam it points straight at the farmer's lake and only then bends away: a flood that is too fast for the bend jumps the ridge.
export type V3 = [number, number, number];
export type P2 = [number, number];
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** the engineer's dam: its foot in plan, and the way its valley runs there (downstream) */
const E0: P2 = [21, -22], ED: P2 = (() => { const l = Math.hypot(-0.51, 0.86); return [-0.51 / l, 0.86 / l]; })(), along = (s: number): P2 => [E0[0] + ED[0] * s, E0[1] + ED[1] * s];
/** the streams, from the hills to the town */
export const F_LINE: P2[] = [[2, -110], [0, -45], [0, 0], [0, 14], [-3, 30], [-6, 46], [-6, 90]], E_LINE: P2[] = [[50, -112], along(-38), along(0), along(12.5), [16.6, -4], [16, 7], [13, 19], [9.5, 31], [6, 46], [6, 90]];
const toLine = (x: number, z: number, L: P2[]) => { let m = 1e9; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = L[i], dx = L[i + 1][0] - a, dz = L[i + 1][1] - b, t = c01(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(x - a - dx * t, z - b - dz * t)); } return m; };
const bed = (z: number) => (z < 0 ? -z * 0.045 : -0.09 * Math.min(40, z));
export const bedF = bed, bedE = (z: number) => bed(z) + 3 * (1 - sm((z + 8) / 34));
/** the meadows beside the streams */
export const high = (x: number, z: number) => { const n = 0.28 * Math.sin(x * 0.21 + 1.1) * Math.cos(z * 0.17) + 0.12 * Math.sin(x * 0.53 + z * 0.41), north = 5.7 + 0.12 * Math.max(0, Math.min(22, x - 2)) + Math.max(0, -z) * 0.045 + n - 1.7 * Math.exp(-((x - 8.6) ** 2 + (z + 8.5) ** 2) / 26) /* the low place in the ridge */, k = sm((z - 6) / 26), t = lp(north, -2.5 + 0.4 * n, k);
  return t + sm((-19 - x) / 34) * 13 + sm((x - 37) / 34) * 13 + sm((-52 - z) / 46) * (24 + 9 * Math.sin(x * 0.045 + 0.8) + 5 * Math.sin(x * 0.11)) + (Math.abs(x) > 26 ? 2.4 * sm((Math.abs(x) - 26) / 20) * Math.sin(x * 0.09 + z * 0.06) : 0); };
export const distF = (x: number, z: number) => toLine(x, z, F_LINE), distE = (x: number, z: number) => toLine(x, z, E_LINE);
export const groundY = (x: number, z: number) => { const T = high(x, z), soft = lp(1, 0.55, sm((z - 10) / 24)), f = lp(bedF(z), T, sm((distF(x, z) - 3.2 * soft) / (5.6 * soft))), e = lp(bedE(z), T, sm((distE(x, z) - 2.6 * soft) / (5.0 * soft))); return lp(Math.min(f, e), 5.25, sm((2.6 - Math.hypot(x - 9.2, z - 7)) / 1.6)) /* a level spot on the ridge for the two builders */; };

/** a dam: o = the middle of its foot, yaw = which way is downstream, h = its full height, top = half its width at the top, sl = metres out per metre down, lay = one layer */
export type Dam = { o: V3; yaw: number; h: number; top: number; sl: number; lay: number };
export const F: Dam = { o: [0, 0, 0], yaw: 0, h: 5.0, top: 2.6, sl: 0.95, lay: 0.625 }, E: Dam = { o: [E0[0], bedE(E0[1]), E0[1]], yaw: Math.atan2(ED[0], ED[1]), h: 3.9, top: 2.0, sl: 1.0, lay: 0.6 };
export const YE = (E.yaw * 180) / Math.PI;
/** a point of a dam: u across the valley (+ = right when you look upstream), y above its foot, w downstream */
export const loc = (d: Dam, u: number, y: number, w: number): V3 => { const c = Math.cos(d.yaw), s = Math.sin(d.yaw); return [d.o[0] + u * c + w * s, d.o[1] + y, d.o[2] - u * s + w * c]; };
export const dirOf = (d: Dam, u: number, w: number): P2 => { const c = Math.cos(d.yaw), s = Math.sin(d.yaw); return [u * c + w * s, -u * s + w * c]; };
/** half the width of a dam's top when it is H high */
export const hw = (d: Dam, H: number) => d.top + (d.h - H) * d.sl;
/** what a foot stands on: the top of the dam, its slope, or the bank beside it. Height in the world */
export const surf = (d: Dam, u: number, w: number, H: number) => { const p = loc(d, u, 0, w), g = groundY(p[0], p[2]), a = Math.abs(w), t = hw(d, H); return Math.max(g, d.o[1] + (a <= t ? H : H - (a - t) / d.sl)); };
export const onDam = (d: Dam, u: number, w: number, H: number): V3 => { const p = loc(d, u, 0, w); return [p[0], surf(d, u, w, H), p[2]]; };
export const onLand = (x: number, z: number): V3 => [x, groundY(x, z), z];
/** the way the water takes when it jumps the ridge: from the broken dam into the farmer's lake */
export const JUMP: V3[] = [along(-1), along(5), along(10), [13.4, -9.8], [9.6, -8.6], [6.2, -7.6], [3, -6.4], [0.5, -4.6]].map(([x, z]) => [x, groundY(x, z), z]);
/** the two other places: a street in the town, and the ground cut open */
export const STREET: V3 = [600, 0, 0], CUT: V3 = [800, 0, 0];
