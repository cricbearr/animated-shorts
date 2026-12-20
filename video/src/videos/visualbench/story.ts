// VisualBench timeline: 5 shots, 21 s, one carpenter, one continuous place (a stone workshop that opens onto a yard).
//   S1  0-165    interior follow: he comes in through the bright doorway, walks toward us into the window light; the
//                camera pans with him from the door to the bench (environment-led -> medium)
//   S2  165-285  low hero medium across the bench: hammering, bench edge and vise in the foreground, ceiling beams
//   S3  285-375  macro insert: hand plane and shavings in the window beam, him soft behind (shallow focus)
//   S4  375-495  exterior low tracking shot: out of the building's shadow into the sun, over the cobbles, past a puddle
//   S5  495-630  low orbit that rises over the yard wall and ends wide: him small in a deep, backlit yard
// The same cameras, sun and timing drive both looks (old / new). framing_check.mjs reads SHOTS, camAt, SUBJECTS.
import { LENS, Box } from "../../shared/framing";
import { moveAt, V3 } from "../../shared/actor/acting";

export const FPS = 30;
export const TOTAL = 630;
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type ShotDef = { id: number; a: number; b: number; place: "in" | "out" };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 165, place: "in" }, { id: 2, a: 165, b: 285, place: "in" }, { id: 3, a: 285, b: 375, place: "in" },
  { id: 4, a: 375, b: 495, place: "out" }, { id: 5, a: 495, b: 630, place: "out" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- layout (metres; y up). Shared with scene.ts ----------------
export const ROOM = { x0: -3, x1: 3, z0: -4, z1: 0, h: 3.0, t: 0.35, eave: 3.3, ridge: 4.75 };
export const WIN = { z0: -2.9, z1: -1.5, y0: 1.0, y1: 2.65 };          // in the left wall (x = -3)
export const DOOR = { z0: -2.6, z1: -1.5, h: 2.15 };                    // in the right wall (x = +3), onto the yard
export const BENCH = { x0: -2.85, x1: -0.85, z0: -1.95, z1: -1.2, top: 0.91 };
export const PLANE_AT: V3 = [-1.9, BENCH.top, -1.55];                  // the hand plane, inside the window beam
export const YARD = { x0: 3.35, x1: 13, z0: -6.5, z1: 6, gate: [0.6, 2.2] as [number, number] };
export const PUDDLE: V3 = [5.6, 0, -2.25];
export const TREE: V3 = [8.0, 0, 4.4];
/** towards the sun (world): from the left-back of the workshop, 36.7 deg up (the window beam lands on him at the bench) */
export const SUN: V3 = (() => { const v = [-0.7, 0.6, -0.4], l = Math.hypot(...v); return v.map((x) => x / l) as V3; })();

// ---------------- the carpenter ----------------
export const AT_BENCH: V3 = [-2.45, 0, -2.3];
const IN_DOOR: V3 = [3.15, 0, -2.05];
export const WALK_IN = { f0: 8, f1: 150, path: moveAt(IN_DOOR, AT_BENCH, 8, 150, 0.2) };
const OUT_DOOR: V3 = [3.6, 0, -2.05], STOP: V3 = [10.0, 0, 1.2];
export const WALK_OUT = { f0: 380, f1: 575, path: moveAt(OUT_DOOR, STOP, 380, 575, 0.18) };
export const STOP_AT = STOP;
/** hammer strikes in S2 (frame of impact) */
export const STRIKES = [182, 196, 210, 224, 246, 260, 274];
export const POINT = { f0: 588, f1: 622 };

export const charPos = (f: number): V3 =>
  f < 375 ? (f <= WALK_IN.f1 ? WALK_IN.path(Math.max(f, WALK_IN.f0)) : AT_BENCH) : WALK_OUT.path(Math.min(Math.max(f, WALK_OUT.f0), WALK_OUT.f1));
const box = (f: number, h = 1.9): Box => { const p = charPos(f); return { c: [p[0], h / 2, p[2]], w: 0.8, h, d: 0.4 }; };

// ---------------- cameras ----------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glide = (u: number) => { const t = clamp01(u); return t * t * t * (t * (t * 6 - 15) + 10); };
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const W = LENS.wide, N = LENS.normal;
/** a wider lens close in (42 deg across): the reference's interior look; proposed as LENS.ultra for Phase 3 */
const UW = 68;

const cam1 = (f: number): Cam => {
  // low in the front-left corner; looks at the doorway, then pans with him as he walks toward us into the light
  // ... and cranes up from 0.42 m to 1.1 m as he passes behind the bench, so it ends looking over the bench at him
  const u = glide((f - 4) / 158), p = charPos(f), up = glide((f - 30) / 80);
  const pos = mix([-2.5, 0.42, -0.42], [-0.4, 0.42, -0.34], u); pos[1] += 0.62 * up;
  const chest: V3 = [p[0], 0.94, p[2]];
  const look = mix(mix([2.6, 1.15, -2.05], chest, clamp01((f - 10) / 40)), chest, clamp01((f - 50) / 60));
  return { pos, look, fov: UW, roll: 0.012 * (1 - u) };
};
const cam2 = (f: number): Cam => {
  // bench height, looking up past the bench edge; a slow arc and push
  const u = glide((f - 165) / 120);
  return { pos: mix([-0.8, 0.86, -0.38], [-1.66, 0.82, -0.4], u), look: mix([-2.38, 1.24, -2.3], [-2.45, 1.2, -2.3], u), fov: N, roll: 0.02 - 0.035 * u };
};
const cam3 = (f: number): Cam => {
  // a macro slide along the bench top over the plane, him soft behind
  const u = glide((f - 285) / 90);
  return { pos: mix([-1.4, 1.06, -0.82], [-1.66, 1.04, -0.78], u), look: mix([-1.92, 0.95, -1.56], [-1.9, 0.95, -1.55], u), fov: N };
};
const FWD4: V3 = [-0.45, 0, 0.89];  // perpendicular to the walk: the sun comes from screen right
const cam4 = (f: number): Cam => {
  // the camera trails him by a few frames and leads the frame in his direction of travel (room ahead of him)
  const p = charPos(Math.max(375, f - 4)), q = charPos(f), u = glide((f - 375) / 120), d = 3.3 - 0.3 * u;
  return { pos: [p[0] - FWD4[0] * d, 0.46 + 0.06 * u, p[2] - FWD4[2] * d], look: [q[0] + 0.89 * 0.12, 0.95, q[2] + 0.45 * 0.12], fov: N };
};
const cam5 = (f: number): Cam => {
  // orbit around where he stops: from a low 3/4 medium round and up over the yard wall to a wide
  const u = glide((f - 495) / 135), p = charPos(f), S = STOP;
  const a = (139 + (63 - 139) * u) * (Math.PI / 180), r = 2.5 + 3.2 * u, y = 1.05 + 2.0 * u;
  const pos: V3 = [S[0] + Math.cos(a) * r, y, S[2] + Math.sin(a) * r];
  const look = mix(add(p, [0.2, 1.0, 0]), add(S, [-1.2, 1.2, -1.5]), u * 0.8);
  return { pos, look, fov: W };
};
export const camAt = (id: number, f: number): Cam => [cam1, cam2, cam3, cam4, cam5][id - 1](f);
export const camFor = (f: number) => camAt(shotAt(f).id, f);

/** lens blur per shot (cInf px at 1080 wide; 0 = sharp). Restrained on mediums (decision 2026-12-20), strong on the macro */
export const dofAt = (f: number): { cInf: number; focus: V3 } => {
  const s = shotAt(f), p = charPos(f), chest: V3 = [p[0], 1.35, p[2]];
  if (s.id === 3) return { cInf: 13, focus: [PLANE_AT[0], PLANE_AT[1] + 0.05, PLANE_AT[2]] };
  return { cInf: s.id === 2 ? 5 : s.id === 4 ? 4 : 0, focus: chest };
};

// framing gate (RETENTION.md 4a): one subject per setup; environment-led setups still keep the subject whole
export const SUBJECTS: { shot: number; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string }[] = [
  { shot: 1, box: (f) => box(f), note: "walk in, follow" },
  { shot: 2, box: { c: [AT_BENCH[0], 1.25, AT_BENCH[2]], w: 0.75, h: 1.0, d: 0.3 }, note: "waist-up over the bench" },
  { shot: 3, box: { c: [PLANE_AT[0], PLANE_AT[1] + 0.05, PLANE_AT[2]], w: 0.32, h: 0.14, d: 0.12 }, note: "plane macro" },
  { shot: 4, box: (f) => box(f), note: "tracking" },
  { shot: 5, box: (f) => box(f), note: "orbit to wide (env-led)" },
];
