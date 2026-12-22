// CINEBENCH, PROTOTYPE (2026-12-22): a shot described the way a director would say it, solved into a camera.
// Bench only. Nothing in production imports this file; it moves to shared/ only if the owner approves the audit.
//
// Today a short writes camera positions in world metres (pos, look, fov) and the picture is whatever comes out. Here a take
// states the picture (who it is about, how big, from which side and height, where in the frame) and the lens position
// is solved from it. Moves interpolate the picture too, so the subject keeps its size and place while the camera travels.
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };

/** shot sizes: metres of world the frame height covers at the subject */
export const SIZE = { ECU: 0.42, CU: 0.8, MCU: 1.1, MS: 1.55, FULL: 2.6, WIDE: 4.4 } as const;

export type Frame = {
  on: V3 | ((f: number) => V3);  // focal target in the world (a head, a prop, a moving character)
  size: number;                  // SIZE.x, or metres
  az: number;                    // the lens's side of the subject, degrees round it: 0 = +z, 90 = +x, -90 = -x
  el: number;                    // lens height as an angle: + looks down on the subject (weak), - looks up at it (strong)
  at?: [number, number];         // where the target sits in the frame, -1..1 (x right, y up); [0, 0.2] = just above the middle
  lens?: number;                 // vertical fov (LENS.x)
  roll?: number;                 // dutch tilt, degrees
};
export type Ease = "glide" | "lunge" | "settle" | "linear";
/** from frame f, over n frames, go to these values (only the ones named change) */
export type Move = { f: number; n: number; to: Partial<Frame>; ease?: Ease };
export type Take = {
  id: string; a: number; b: number; why: string;
  start: Frame; moves?: Move[];
  creep?: number;                // the push that never stops, % of size per frame (0.15 = barely felt, 0.6 = pressure)
  hits?: [number, number][];     // [frame, strength in degrees]: a kick on an impact, gone in 7 frames
  focus?: { on: V3 | ((f: number) => V3); blur: number; rack?: { f: number; n: number; on: V3 | ((f: number) => V3) } };
};

const D = Math.PI / 180, c01 = (x: number) => Math.max(0, Math.min(1, x));
const EASE: Record<Ease, (u: number) => number> = {
  glide: (u) => u * u * u * (u * (u * 6 - 15) + 10),   // even in and out: a considered move
  lunge: (u) => (u < 0.35 ? 0.5 * (u / 0.35) ** 2.4 : 1 - 0.5 * ((1 - u) / 0.65) ** 2.6), // off fast, lands soft: follows a sudden action
  settle: (u) => 1 - (1 - u) ** 3,                     // already moving at the cut, comes to rest on the subject
  linear: (u) => u,
};
const lp = (a: number, b: number, k: number) => a + (b - a) * k;
const v = (p: V3 | ((f: number) => V3), f: number) => (typeof p === "function" ? p(f) : p);
const mixV = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];

type Solved = { on: V3; size: number; az: number; el: number; at: [number, number]; lens: number; roll: number };
const full = (x: Frame, f: number): Solved => ({ on: v(x.on, f), size: x.size, az: x.az, el: x.el, at: x.at ?? [0, 0.2], lens: x.lens ?? 52, roll: x.roll ?? 0 });

/** the camera of a take at frame f */
export const solve = (t: Take, f: number): Cam => {
  let s = full(t.start, f);
  for (const m of t.moves ?? []) {
    const k = EASE[m.ease ?? "glide"](c01((f - m.f) / m.n)); if (k <= 0) continue;
    const to = m.to;
    s = { on: to.on ? mixV(s.on, v(to.on, f), k) : s.on, size: to.size ? s.size * (to.size / s.size) ** k : s.size, az: lp(s.az, to.az ?? s.az, k), el: lp(s.el, to.el ?? s.el, k),
      at: to.at ? [lp(s.at[0], to.at[0], k), lp(s.at[1], to.at[1], k)] : s.at, lens: lp(s.lens, to.lens ?? s.lens, k), roll: lp(s.roll, to.roll ?? s.roll, k) };
  }
  const size = s.size * (1 - (t.creep ?? 0.15) / 100) ** (f - t.a), d = size / (2 * Math.tan((s.lens * D) / 2));
  const ca = Math.cos(s.az * D), sa = Math.sin(s.az * D), ce = Math.cos(s.el * D), se = Math.sin(s.el * D);
  const back: V3 = [ce * sa, se, ce * ca], right: V3 = [ca, 0, -sa], up: V3 = [-se * sa, ce, -se * ca];
  const ox = -s.at[0] * (size / 2) * (9 / 16), oy = -s.at[1] * (size / 2);
  const look: V3 = [0, 1, 2].map((i) => s.on[i] + right[i] * ox + up[i] * oy) as V3;
  let kick = 0, twist = 0;
  for (const [h, k] of t.hits ?? []) { const n = f - h; if (n >= 0 && n < 7) { const e = k * (1 - n / 7) ** 2; kick += (n % 2 ? -1 : 1) * e; twist += (n % 2 ? 0.5 : -0.5) * e; } }
  const pos: V3 = [0, 1, 2].map((i) => look[i] + back[i] * d) as V3;
  return { pos, look: [look[0], look[1] + Math.tan(kick * D) * d, look[2]], fov: s.lens, roll: (s.roll + twist) * D };
};
/** where the lens is focused, with a focus pull if the take has one */
export const focusOf = (t: Take, f: number): { cInf: number; focus: V3 } => {
  const F = t.focus; if (!F) return { cInf: 0, focus: v(t.start.on, f) };
  const r = F.rack; return { cInf: F.blur, focus: r ? mixV(v(F.on, f), v(r.on, f), EASE.glide(c01((f - r.f) / r.n))) : v(F.on, f) };
};
