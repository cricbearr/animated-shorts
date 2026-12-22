// CINEBENCH, PROTOTYPE (v2, 2026-12-22): shots described the way a director would say them, solved into ONE continuous camera.
// Bench only. Nothing in production imports this file; it moves to shared/ only if the owner approves the audit.
//
// A picture states what the viewer sees (who it is about, how big, from which side and height, where in the frame); the
// lens position is solved from it. Each picture also says how the lens arrives there (`join`), so a scene is a chain of
// pictures the camera travels between. There is no cut unless somebody asks for one.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number; blur: number; focus: V3 };

/** shot sizes: metres of world the frame height covers at the subject */
export const SIZE = { ECU: 0.42, CU: 0.8, MCU: 1.1, MS: 1.55, FULL: 2.6, WIDE: 4.4 } as const;

type Spot = V3 | ((f: number) => V3);
export type Picture = {
  id: string; why: string;       // the reason for the picture; one without a reason gets dropped
  on: Spot;                      // focal target in the world (a head, a prop, a moving character)
  size: number;                  // SIZE.x, or metres
  az: number;                    // the lens's side of the subject, degrees round it: 0 = +z, 90 = +x, -90 = -x
  el: number;                    // lens height as an angle: + looks down on the subject, - looks up at it
  at?: [number, number];         // where the target sits in the frame, -1..1 (x right, y up)
  lens?: number;                 // vertical fov (LENS.x)
  roll?: number;                 // tilt, degrees
  blur?: number;                 // lens blur behind and in front of the target
  creep?: number;                // the push that never stops, % of size per frame (0.15 = barely felt)
  join?: { f: number; n: number; ease?: Ease }; // how the lens gets here from the last picture: leave at f, arrive n frames later
};
export type Ease = "glide" | "lunge" | "whip";
export type Hit = [number, number]; // [frame, strength in degrees]: a kick on an impact, gone in 7 frames

const D = Math.PI / 180, c01 = (x: number) => Math.max(0, Math.min(1, x)), lp = (a: number, b: number, k: number) => a + (b - a) * k;
const EASE: Record<Ease, (u: number) => number> = {
  glide: (u) => u * u * u * (u * (u * 6 - 15) + 10),   // even in and out: a considered move
  lunge: (u) => (u < 0.35 ? 0.5 * (u / 0.35) ** 2.4 : 1 - 0.5 * ((1 - u) / 0.65) ** 2.6), // off fast, lands soft: follows a sudden action
  whip: (u) => (u < 0.45 ? 0.5 * (u / 0.45) ** 3 : 1 - 0.5 * ((1 - u) / 0.55) ** 3),      // slow, very fast, soft landing: a turn of the head
};

type Lens = { pos: V3; yaw: number; pitch: number; fov: number; roll: number; blur: number; dist: number };
const solve = (p: Picture, f: number, f0: number): Lens => {
  const on = typeof p.on === "function" ? p.on(f) : p.on, fov = p.lens ?? 52, at = p.at ?? [0, 0.2];
  const size = p.size * (1 - (p.creep ?? 0.15) / 100) ** Math.max(0, f - f0), d = size / (2 * Math.tan((fov * D) / 2));
  const ca = Math.cos(p.az * D), sa = Math.sin(p.az * D), ce = Math.cos(p.el * D), se = Math.sin(p.el * D);
  const back: V3 = [ce * sa, se, ce * ca], right: V3 = [ca, 0, -sa], up: V3 = [-se * sa, ce, -se * ca];
  const ox = -at[0] * (size / 2) * (9 / 16), oy = -at[1] * (size / 2);
  return { pos: [0, 1, 2].map((i) => on[i] + right[i] * ox + up[i] * oy + back[i] * d) as V3, yaw: -p.az, pitch: -p.el, fov, roll: p.roll ?? 0, blur: p.blur ?? 0, dist: d };
};
const mix = (a: Lens, b: Lens, k: number): Lens => ({ pos: [0, 1, 2].map((i) => lp(a.pos[i], b.pos[i], k)) as V3, yaw: lp(a.yaw, b.yaw, k), pitch: lp(a.pitch, b.pitch, k),
  fov: lp(a.fov, b.fov, k), roll: lp(a.roll, b.roll, k), blur: lp(a.blur, b.blur, k), dist: lp(a.dist, b.dist, k) });

/** the one camera of a scene, at any (also fractional) frame. Between two pictures the lens moves in a straight line and
 *  turns through -z (yaw 0), so two people facing each other are joined by a turn, never by a jump. */
export const camera = (pics: Picture[], hits: Hit[], f: number, f0: number): Cam => {
  let L = solve(pics[0], f, f0);
  for (const p of pics.slice(1)) { const j = p.join!, k = EASE[j.ease ?? "glide"](c01((f - j.f) / j.n)); if (k > 0) L = mix(L, solve(p, f, j.f + j.n), k); }
  let kick = 0, twist = 0;
  for (const [h, k] of hits) { const n = f - h; if (n >= 0 && n < 7) { const e = k * (1 - n / 7) ** 2; kick += (Math.floor(n) % 2 ? -1 : 1) * e; twist += (Math.floor(n) % 2 ? 0.5 : -0.5) * e; } }
  const y = L.yaw * D, q = (L.pitch + kick) * D, dir: V3 = [Math.cos(q) * Math.sin(y), Math.sin(q), -Math.cos(q) * Math.cos(y)];
  const along = (d: number) => [0, 1, 2].map((i) => L.pos[i] + dir[i] * d) as V3;
  return { pos: L.pos, look: along(1), fov: L.fov, roll: (L.roll + twist) * D, blur: L.blur, focus: along(L.dist) };
};
/** the picture the lens is on, or travelling to */
export const pictureAt = (pics: Picture[], f: number) => [...pics].reverse().find((p) => !p.join || f >= p.join.f) ?? pics[0];
/** how many moments a frame needs for clean motion blur (half-open shutter): 1 when the lens is slow */
export const samplesOf = (pics: Picture[], f: number, f0: number): number => {
  const a = camera(pics, [], f, f0), b = camera(pics, [], f + 0.5, f0), da = [0, 1, 2].map((i) => a.look[i] - a.pos[i]), db = [0, 1, 2].map((i) => b.look[i] - b.pos[i]);
  const px = (Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) / D / a.fov) * 1920;
  return px < 14 ? 1 : Math.min(32, Math.ceil(px / 9));
};
