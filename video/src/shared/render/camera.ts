// Camera moves for the stylized renderer (visual overhaul 2026-12-20). Every move is a pure function of the frame
// (smootherstep easing), returns { pos, look, fov, roll } for story.ts, and ends on a subject. Pair every setup with a
// SUBJECTS box and run framing_check.mjs (RETENTION.md 4a). Lenses: shared/framing.ts LENS (ultra = wide lens close in).
// Guidelines (from the bench): low lenses (0.4-1.2 m) with the ground in the bottom quarter, 3/4 angles to walls
// (never square on), foreground depth (a bench edge, a door frame) for medium shots, slow arcs and push-ins that end
// on the subject, environment-led wides where the character is 20-40 % of the frame.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const glide = (u: number) => { const t = clamp01(u); return t * t * t * (t * (t * 6 - 15) + 10); };
export const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** push / pull / arc between two framings over f0..f1 (position, target, fov and roll all eased) */
export const push = (a: Cam, b: Cam, f0: number, f1: number) => (f: number): Cam => {
  const u = glide((f - f0) / Math.max(1, f1 - f0));
  return { pos: mix3(a.pos, b.pos, u), look: mix3(a.look, b.look, u), fov: a.fov + (b.fov - a.fov) * u, roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * u };
};

/** orbit round a centre: angle a0 -> a1 (degrees, in the ground plane), radius r0 -> r1, height y0 -> y1; the target
 *  can drift from `look0` to `look1` (e.g. from the character to the wider scene as the orbit opens up) */
export const orbit = (o: { c: V3; a0: number; a1: number; r0: number; r1: number; y0: number; y1: number; look0: V3 | ((f: number) => V3); look1?: V3; fov: number }, f0: number, f1: number) => (f: number): Cam => {
  const u = glide((f - f0) / Math.max(1, f1 - f0)), a = ((o.a0 + (o.a1 - o.a0) * u) * Math.PI) / 180, r = o.r0 + (o.r1 - o.r0) * u;
  const l0 = typeof o.look0 === "function" ? o.look0(f) : o.look0;
  return { pos: [o.c[0] + Math.cos(a) * r, o.y0 + (o.y1 - o.y0) * u, o.c[2] + Math.sin(a) * r], look: o.look1 ? mix3(l0, o.look1, u * 0.8) : l0, fov: o.fov };
};

/** a tracking shot beside a moving subject: camera at `side` (unit ground vector from the subject toward the camera)
 *  x distance, `lag` frames behind, height h; frames the subject with `lead` metres of room in the travel direction */
export const track = (posAt: (f: number) => V3, o: { side: V3; dist: number | ((f: number) => number); h: number; lag?: number; lead?: number; dir?: V3; lookH?: number; fov: number; fMin?: number }) => (f: number): Cam => {
  const p = posAt(Math.max(o.fMin ?? -1e9, f - (o.lag ?? 4))), q = posAt(f), d = typeof o.dist === "function" ? o.dist(f) : o.dist, dir = o.dir ?? [0, 0, 0], ld = o.lead ?? 0;
  return { pos: [p[0] + o.side[0] * d, o.h, p[2] + o.side[2] * d], look: [q[0] + dir[0] * ld, o.lookH ?? 0.95, q[2] + dir[2] * ld], fov: o.fov };
};
