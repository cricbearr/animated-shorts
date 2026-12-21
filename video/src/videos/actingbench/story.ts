// CHARACTER ACTING BENCH v2: timeline, layout and cameras. Each test runs twice in the same set from the same lens:
// first "CURRENT" (the shared rig as the shorts use it today, or bench v1 where the current rig cannot do it at all),
// then "PROPOSED".
import { LENS } from "../../shared/framing";
import { V3 } from "../../shared/actor/acting";
import type { PRESETS } from "../../shared/render/lighting";
export type { V3 };

export const FPS = 30;
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Seg = { id: string; a: number; b: number; title: string; old: boolean; oldLabel?: string };
export const SEGS: Seg[] = [
  { id: "turn", a: 0, b: 90, title: "1  Turn: front, 3/4, side, 3/4 rear, rear", old: true, oldLabel: "CURRENT: the card flips" },
  { id: "turn", a: 90, b: 240, title: "1  Turn: front, 3/4, side, 3/4 rear, rear", old: false },
  { id: "walk", a: 240, b: 360, title: "2  Walk, three-quarter view", old: true },
  { id: "walk", a: 360, b: 480, title: "2  Walk, three-quarter view", old: false },
  { id: "run", a: 480, b: 630, title: "3  Walk into a run, and stop", old: true, oldLabel: "CURRENT: one mode for the whole move" },
  { id: "run", a: 630, b: 800, title: "3  Walk into a run, and stop", old: false },
  { id: "talk", a: 800, b: 950, title: "4+5  Dialogue and reaction", old: true },
  { id: "talk", a: 950, b: 1100, title: "4+5  Dialogue and reaction", old: false },
  { id: "pull", a: 1100, b: 1220, title: "6  Grab, pull, break", old: true },
  { id: "pull", a: 1220, b: 1460, title: "6  Grab, pull, break", old: false },
  { id: "reach", a: 1460, b: 1550, title: "7  Reaching overhead", old: true, oldLabel: "BENCH v1: the arm crosses the face" },
  { id: "reach", a: 1550, b: 1670, title: "7  Reaching overhead", old: false },
  { id: "rope", a: 1670, b: 1790, title: "8  Rope: climb up, come down", old: true },
  { id: "rope", a: 1790, b: 2090, title: "8  Rope: climb up, come down", old: false },
];
export const TOTAL = 2090;
/** the focused follow-up (owner's review of v2): overhead reach within the proportions, the rope with it, orientation-aware
 *  feet on a curved walk, rear and three-quarter rear poses with gestures (composition CharacterActingFocus) */
export const SEGS_FOCUS: Seg[] = [
  { id: "reach2", a: 0, b: 90, title: "A  Reaching overhead", old: true, oldLabel: "BENCH v2: arms stretched to 2x" },
  { id: "reach2", a: 90, b: 220, title: "A  Reaching overhead", old: false },
  { id: "rope", a: 220, b: 520, title: "B  Rope, with the new reach", old: false },
  { id: "feet", a: 520, b: 660, title: "C  Feet on a curving walk", old: true, oldLabel: "BENCH v2: one foot shape, squashed side feet" },
  { id: "feet", a: 660, b: 800, title: "C  Feet on a curving walk", old: false },
  { id: "rear", a: 800, b: 860, title: "D  Rear and 3/4 rear poses", old: true, oldLabel: "CURRENT: no rear view" },
  { id: "rear", a: 860, b: 1040, title: "D  Rear and 3/4 rear poses", old: false },
];
export const TOTAL_FOCUS = 1040;
/** curved-walk validation (owner's review of the focus render): one continuous loop through every orientation (side,
 *  3/4, front, 3/4, side, 3/4 rear, rear, 3/4 rear, side) at walking pace, then the other way round slowly; footprints
 *  mark every planned foothold as it lands (composition CharacterWalkValidation) */
export const SEGS_WALKVAL: Seg[] = [
  { id: "loop", a: 0, b: 230, title: "Curved walk: a full loop", old: false, oldLabel: "walking pace, left round" },
  { id: "loop", a: 230, b: 600, title: "Curved walk: a full loop", old: false, oldLabel: "slow, right round" },
];
export const TOTAL_WALKVAL = 600;
export const LOOP = { c: [0, 0, -2.62] as V3, rx: 1.3, rz: 0.72 };
/** the two loops (local frames): start at the back centre, walk round with eased start and stop */
export const LOOPS = [
  { a: 0, f0: 10, f1: 214, dir: -1 },
  { a: 230, f0: 12, f1: 352, dir: 1 },
] as const;
export const loopAt = (i: number) => (lf: number): V3 => {
  const L = LOOPS[i], t = Math.min(1, Math.max(0, (lf - L.f0) / (L.f1 - L.f0))), e = 0.5 * t * t * (3 - 2 * t) + 0.5 * t;
  const th = -Math.PI / 2 + L.dir * 2 * Math.PI * e;
  return [LOOP.c[0] + LOOP.rx * Math.cos(th), 0, LOOP.c[2] + LOOP.rz * Math.sin(th)];
};
export const segIn = (list: Seg[]) => (f: number) => list.find((s) => f >= s.a && f < s.b) ?? list[list.length - 1];
export const segAt = segIn(SEGS);
export const PRESET: keyof typeof PRESETS = "day";

// ---------------- the room (the starter's proportions) ----------------
export const ROOM = { x0: -3, x1: 3, z0: -4, z1: 0, h: 2.9, t: 0.35, eave: 3.2, ridge: 4.6 };
export const WIN = { z0: -2.9, z1: -1.5, y0: 0.95, y1: 2.5 };
export const DOOR = { z0: -3.3, z1: -2.2, h: 2.15 };
export const SUN: V3 = (() => { const v = [-0.7, 0.6, -0.4], l = Math.hypot(...v); return v.map((x) => x / l) as V3; })();

// ---------------- 1: turning in place ----------------
export const TURN_AT: V3 = [-0.2, 0, -2.3];
/** body yaw in degrees per local frame: 0 front, 45 3/4, 90 side, 135 3/4 rear, 180 rear (+ = toward screen-right).
 *  Holds on the authored poses, eased moves between them; the drawing changes at 67.5 and 112.5 (pose library) */
const TURN_KEYS: [number, number][] = [[0, 0], [12, 0], [19, 45], [34, 45], [40, 90], [58, 90], [64, 135], [78, 135], [84, 180], [100, 180], [108, 112], [114, 45], [122, 0], [150, 0]];
export const yawAt = (lf: number) => {
  if (lf <= TURN_KEYS[0][0]) return TURN_KEYS[0][1];
  for (let i = 0; i < TURN_KEYS.length - 1; i++) {
    const [a, ya] = TURN_KEYS[i], [b, yb] = TURN_KEYS[i + 1];
    if (lf <= b) { const u = (lf - a) / (b - a), e = u * u * (3 - 2 * u); return ya + (yb - ya) * e; }
  }
  return TURN_KEYS[TURN_KEYS.length - 1][1];
};

// ---------------- 2: a three-quarter walk (toward the lens and screen-left) ----------------
export const WALK3 = { f0: 12, f1: 92, a: [0.45, 0, -3.35] as V3, b: [-0.65, 0, -1.75] as V3 };

// ---------------- 3: walk -> run -> stop along x ----------------
export const RUN_Z = -2.2, RUN_X0 = -2.7, RUN_X1 = 2.65;
/** speed profile (m/s), seconds from the start; scaled so the move covers RUN_X0..RUN_X1 */
const vRaw = (t: number) => {
  const r = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const e = (x: number) => x * x * (3 - 2 * x);
  return 1.25 * e(r(0, 0.55, t)) + 1.85 * e(r(1.3, 1.95, t)) - 3.1 * e(r(2.45, 3.55, t));
};
export const RUN = { f0: 10, f1: 10 + Math.round(3.6 * FPS) };
const RUN_S = (() => { const out: number[] = [0]; for (let i = 1; i <= RUN.f1 - RUN.f0; i++) out.push(out[i - 1] + Math.max(0, vRaw(i / FPS)) / FPS); const k = (RUN_X1 - RUN_X0) / out[out.length - 1]; return out.map((x) => x * k); })();
export const runAt = (lf: number): V3 => {
  const i = Math.min(RUN_S.length - 1, Math.max(0, lf - RUN.f0)), j = Math.floor(i), u = i - j;
  const s = RUN_S[j] + (RUN_S[Math.min(RUN_S.length - 1, j + 1)] - RUN_S[j]) * u; return [RUN_X0 + s, 0, RUN_Z];
};

// ---------------- 4+5: the baker asks, the jailer reacts ----------------
export const BAKER_AT: V3 = [-0.42, 0, -2.45], JAILER_AT: V3 = [0.4, 0, -2.55];
/** the clip public/actingbench/dialogue.wav starts at 15.45 s of the soupbars voice; word times relative to the clip */
export const CLIP0 = 15.45;

// ---------------- 6: the grille and the bar ----------------
export const GRILLE = { x: -0.9, z: -3.2, y0: 0.25, y1: 2.05, bars: [-1.26, -1.08, -0.9, -0.72, -0.54], mid: 1.15 };
export const PULLER: V3 = [-0.9, 0, -2.86];

// ---------------- 7+8: the rope ----------------
export const ROPE = { x: 1.75, z: -3.25, top: 2.86 };
export const ROPE_BASE: V3 = [ROPE.x - 0.3, 0, ROPE.z];

// ---------------- C: a curving walk: across the frame (side), round toward the lens (3/4), then at it (front) ----------------
export const FEETW = { f0: 10, f1: 124, a: [1.4, 0, -3.35] as V3, c: [-2.0, 0, -3.25] as V3, b: [-1.05, 0, -1.55] as V3 };
export const feetPath = (lf: number): V3 => {
  const t = Math.min(1, Math.max(0, (lf - FEETW.f0) / (FEETW.f1 - FEETW.f0))), u = t * t * (3 - 2 * t) * 0.55 + t * 0.45, w = 1 - u;
  const { a, b, c } = FEETW; return [w * w * a[0] + 2 * w * u * c[0] + u * u * b[0], 0, w * w * a[2] + 2 * w * u * c[2] + u * u * b[2]];
};

// ---------------- cameras ----------------
export const camAt = (s: Seg, f: number, follow: (f: number) => V3): Cam => {
  const k = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case "rear":
    case "turn": return { pos: [-0.2, 1.3, -0.35], look: [-0.2, 0.95, -2.3], fov: LENS.normal };
    case "loop": { const p = follow(f); return { pos: [p[0] * 0.55, 1.95, -0.2], look: [p[0] * 0.85, 0.62, p[2] - 0.1], fov: LENS.ultra }; }
    case "feet":
    case "walk": return { pos: [-0.15, 1.45, -0.25], look: [-0.25, 0.75, -2.5], fov: LENS.ultra };
    case "run": { const x = follow(f)[0]; return { pos: [x * 0.8, 1.05, -0.25], look: [x * 0.88, 0.85, RUN_Z], fov: LENS.wide }; }
    case "talk": return { pos: [-0.02, 1.42, -0.3 - 0.08 * k], look: [-0.02, 1.15, -2.5], fov: LENS.wide };
    case "pull": return { pos: [0.95, 1.25, -2.85], look: [-0.9, 1.12, -2.86], fov: LENS.wide };
    default: { const y = follow(f)[1]; return { pos: [ROPE.x - 0.25, 1.25 + 0.85 * y, -1.05], look: [ROPE.x - 0.22, 1.2 + 0.85 * y, ROPE.z], fov: LENS.wide }; }
  }
};
