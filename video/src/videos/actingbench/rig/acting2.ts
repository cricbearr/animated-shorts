// ACTING BENCH: proposed reusable acting helpers (2026-12-21). Bench only until the owner approves; then they move to
// shared/actor (acting.ts / card.ts). Everything is a pure function of the frame number (deterministic, no state), and
// cheap: the heaviest is follow(), a 36-step spring per call.
import * as THREE from "three";
import { gait, gestureK, V3 } from "../../../shared/actor/acting";
import { SU } from "../../../shared/actor/card";
import type { Feet } from "./toon";

export type P2 = [number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------------------------------------------------------- card <-> world (today copied in each short's world.ts)
/** a world point seen on the card of somebody standing at `base` (design units), along the lens's ray to the card */
export const onCard = (cam: THREE.Camera, base: V3, P: V3, mirror = false, scale = 1): P2 => {
  const c = cam.position, yaw = Math.atan2(c.x - base[0], c.z - base[2]), nx = Math.sin(yaw), nz = Math.cos(yaw);
  const dx = P[0] - c.x, dy = P[1] - c.y, dz = P[2] - c.z;
  const t = ((base[0] - c.x) * nx + (base[2] - c.z) * nz) / (dx * nx + dz * nz || 1e-6);
  const X = c.x + dx * t - base[0], Y = c.y + dy * t - base[1], Z = c.z + dz * t - base[2];
  const x = (X * nz - Z * nx) / (SU * scale);
  return [300 + (mirror ? -x : x), 975 - Y / (SU * scale)];
};
/** +1 when a world direction points screen-right from this camera, -1 screen-left */
export const screenSide = (cam: THREE.Camera, dir: [number, number]) => {
  const r = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
  return Math.sign(r.x * dir[0] + r.z * dir[1]) || 1;
};

// ---------------------------------------------------------------- walk profiles (one parameter set, not five systems)
/** stride: step length x; arm: arm swing x; crouch: knees bent 0..1; lean: side-view forward lean (deg); head: head
 *  tilt (deg, + = chin down); speed is only a suggestion for the move's timing (m/s) */
export type WalkProfile = { stride: number; arm: number; crouch: number; lean: number; head: number; speed: number };
export const WALKS: Record<"normal" | "brisk" | "sneak" | "hesitant" | "tired", WalkProfile> = {
  normal: { stride: 1, arm: 1, crouch: 0, lean: 0, head: 0, speed: 1.2 },
  brisk: { stride: 1.18, arm: 1.5, crouch: 0, lean: 5, head: -2, speed: 1.8 },
  sneak: { stride: 0.62, arm: 0.25, crouch: 0.55, lean: 12, head: 4, speed: 0.75 },
  hesitant: { stride: 0.72, arm: 0.55, crouch: 0.05, lean: -1, head: 2, speed: 0.9 },
  tired: { stride: 0.7, arm: 0.3, crouch: 0.15, lean: 4, head: 9, speed: 0.7 },
};

/** start / stop weight shift for a move over [f0, f1] (side view lean, degrees): a small rock back before the first
 *  step (anticipation), the push forward into it, and a forward overshoot that settles after the stop */
export const startStop = (f: number, f0: number, f1: number) => {
  const pre = f < f0 ? -3 * Math.sin(Math.PI * clamp((f - (f0 - 8)) / 8)) : 0;
  const push = f >= f0 && f < f0 + 10 ? 4 * Math.sin(Math.PI * ((f - f0) / 10)) : 0;
  const d = f - f1, settle = d >= 0 && d < 24 ? 5 * Math.exp(-d / 6) * Math.cos(d * 0.42) : 0;
  return pre + push + settle;
};

/** planted feet for a FRONT / three-quarter view card: the gait's footholds put on the floor in the world (each foot
 *  beside the path by `hipW` m) and projected onto the card, so a planted foot never slides, whatever the view.
 *  Returns FrontOpts.plant ({ l, r } = screen-left / screen-right foot). */
export const plantFront = (cam: THREE.Camera, posAt: (f: number) => V3, f: number, f0: number, f1: number, o: { stride?: number; hipW?: number } = {}) => {
  const g = gait(posAt, f, f0, f1, { stride: o.stride });
  const pos = posAt(clamp(f, f0, f1)), d = g.dir[0] || g.dir[1] ? g.dir : dirOf(posAt, f0, f1);
  const perp: [number, number] = [-d[1], d[0]], hw = o.hipW ?? 0.075, U = 1 / SU;
  const foot = (x: number, h: number, side: number): V3 => [pos[0] + d[0] * (x / U) + perp[0] * hw * side, h / U, pos[2] + d[1] * (x / U) + perp[1] * hw * side];
  // which foot is screen-left depends on the card's own right vector (it faces the lens from where he stands), not the lens's
  const yaw = Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]), sPerp = Math.sign(Math.cos(yaw) * perp[0] - Math.sin(yaw) * perp[1]) || 1;
  // world-left foot (side -1) is "far", world-right (side +1) is "near"; whichever projects screen-left becomes l
  const A = foot(g.feet.far.x, g.feet.far.h, -1), B = foot(g.feet.near.x, g.feet.near.h, 1);
  // a foot in front of the card's plane would project below the bottom of the card and be cut off (bench render, frame
  // 212): move the plane toward the lens, just in front of the nearest foot, along the ray through the body's base point
  // and shrink the card by the same factor, so the body's image does not change at all
  const cx = cam.position.x, cz = cam.position.z, hd = Math.hypot(cx - pos[0], cz - pos[2]) || 1, tc = [(cx - pos[0]) / hd, (cz - pos[2]) / hd];
  const ahead = Math.max(0, ...[A, B].map((q) => (q[0] - pos[0]) * tc[0] + (q[2] - pos[2]) * tc[1])) + (A[1] + B[1] > 0 ? 0.03 : 0.03);
  const k = (hd - ahead) / hd, cp = cam.position;
  const base: V3 = [cp.x + (pos[0] - cp.x) * k, cp.y + (pos[1] - cp.y) * k, cp.z + (pos[2] - cp.z) * k];
  const a = onCard(cam, base, A, false, k), b = onCard(cam, base, B, false, k);
  const [L, R, hl, hr] = sPerp > 0 ? [a, b, g.feet.far.h, g.feet.near.h] : [b, a, g.feet.near.h, g.feet.far.h];
  return { plant: { l: [L[0], L[1] - 10, hl] as [number, number, number], r: [R[0], R[1] - 10, hr] as [number, number, number] }, gait: g, pos, base, scale: k };
};
const dirOf = (posAt: (f: number) => V3, f0: number, f1: number): [number, number] => {
  const a = posAt(f0), b = posAt(f1), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l];
};

/** which view a walker is drawn in: side view when the walk crosses the frame (|travel . card right| > 0.5), front view
 *  with planted feet (plantFront) when it comes toward or goes away from the lens. fs = the side view's foreshortening
 *  (multiply the gait's foot x offsets by it, or the feet slide on a diagonal walk); mirror = he walks screen-left */
export const autoView = (cam: THREE.Camera, pos: V3, dir: [number, number]) => {
  const yaw = Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]), d = Math.cos(yaw) * dir[0] - Math.sin(yaw) * dir[1];
  return { side: Math.abs(d) > 0.5, fs: Math.abs(d), mirror: d < 0 };
};
/** side-view feet with the foreshortening applied (a diagonal walk seen from the side covers less screen) */
export const sideFeet = (posAt: (f: number) => V3, f: number, f0: number, f1: number, fs: number, stride = 1) => {
  const g = gait(posAt, f, f0, f1, { stride });
  const k = (x: Feet["near"]) => ({ ...x, x: x.x * fs });
  return { ...g, feet: { ...g.feet, near: k(g.feet.near), far: k(g.feet.far) } };
};

// ---------------------------------------------------------------- acting beats
/** a body beat that starts at f0 and releases at f1: a slower, softer version of gestureK for the torso and head
 *  (the arm leads, the body follows: call it with f0 a few frames after the gesture's) */
export const bodyK = (f: number, f0: number, f1: number, inN = 9, outN = 12) => {
  if (f < f0) return 0;
  if (f <= f1) return sm((f - f0) / inN);
  return sm((f1 - f0) / inN) * (1 - sm((f - f1) / outN));
};
export { gestureK };
/** the value a beat had `n` frames ago: overlapping action (the head follows the body a beat later) */
export const lag = (fn: (f: number) => number, f: number, n: number) => fn(f - n);
/** a damped spring following fn (secondary motion: a hat, a belly, a dangling hand), deterministic: it is re-simulated
 *  over the last 36 frames each call. Returns the spring's lag behind fn (0 when fn is still) */
export const follow = (fn: (f: number) => number, f: number, hz = 2.2, damp = 0.35) => {
  const w = 2 * Math.PI * hz, dt = 1 / 30;
  let x = fn(f - 36), v = 0;
  for (let i = f - 35; i <= f; i++) { const target = fn(i); const a = -w * w * (x - target) - 2 * damp * w * v; v += a * dt; x += v * dt; }
  return x - fn(f);
};
/** a turn in place between two views (front <-> side, or side flipping direction): the card narrows to an edge and
 *  opens again in the new view over n frames. Returns the card's x scale and which half of the turn we are in */
export const turn = (f: number, f0: number, n = 4) => {
  const u = clamp((f - f0) / n);
  return { sx: Math.max(0.12, Math.abs(Math.cos(Math.PI * u))), second: u >= 0.5, k: u };
};
/** a take: notice (eyes), hold, then the reaction (head and shoulders), each a few frames after the last.
 *  Returns 0..1 weights per layer for an event at frame ev */
export const take = (f: number, ev: number, o: { eyes?: number; head?: number; body?: number } = {}) => ({
  eyes: sm((f - ev - (o.eyes ?? 3)) / 3),
  head: sm((f - ev - (o.head ?? 6)) / 6),
  body: sm((f - ev - (o.body ?? 9)) / 8),
});

export type { Feet };
