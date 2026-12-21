// CHARACTER ACTING BENCH: timeline, layout and cameras. Each test runs twice in the same set and from the same lens:
// first with the current shared rig ("CURRENT"), then with the proposed acting layer ("PROPOSED").
import { LENS } from "../../shared/framing";
import { moveAt, V3 } from "../../shared/actor/acting";
import type { PRESETS } from "../../shared/render/lighting";
export type { V3 };

export const FPS = 30;
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Seg = { id: string; a: number; b: number; title: string; old: boolean };
export const SEGS: Seg[] = [
  { id: "walk", a: 0, b: 120, title: "1  Walk, three-quarter view", old: true },
  { id: "walk", a: 120, b: 240, title: "1  Walk, three-quarter view", old: false },
  { id: "lane", a: 240, b: 345, title: "2  Start and stop", old: true },
  { id: "lane", a: 345, b: 735, title: "2  Start, stop and walk styles", old: false },
  { id: "talk", a: 735, b: 885, title: "3+4  Speaking and reacting", old: true },
  { id: "talk", a: 885, b: 1035, title: "3+4  Speaking and reacting", old: false },
  { id: "pull", a: 1035, b: 1155, title: "5  Grab, pull, snap", old: true },
  { id: "pull", a: 1155, b: 1365, title: "5  Grab, pull, snap", old: false },
  { id: "climb", a: 1365, b: 1485, title: "6  Climb up, then down a rope", old: true },
  { id: "climb", a: 1485, b: 1755, title: "6  Climb up, then down a rope", old: false },
];
export const TOTAL = 1755;
export const segAt = (f: number) => SEGS.find((s) => f >= s.a && f < s.b) ?? SEGS[SEGS.length - 1];
export const PRESET: keyof typeof PRESETS = "day";

// ---------------- the room (the starter's proportions) ----------------
export const ROOM = { x0: -3, x1: 3, z0: -4, z1: 0, h: 2.9, t: 0.35, eave: 3.2, ridge: 4.6 };
export const WIN = { z0: -2.9, z1: -1.5, y0: 0.95, y1: 2.5 };
export const DOOR = { z0: -3.3, z1: -2.2, h: 2.15 };
export const SUN: V3 = (() => { const v = [-0.7, 0.6, -0.4], l = Math.hypot(...v); return v.map((x) => x / l) as V3; })();

// ---------------- 1: across the room on a diagonal (crossing the frame), a turn, then toward the lens ----------------
export const WALK1 = { f0: 10, f1: 62, a: [-0.05, 0, -2.86] as V3, b: [-2.0, 0, -2.45] as V3 };
export const WALK2 = { f0: 70, f1: 108, a: WALK1.b, b: [-1.37, 0, -1.68] as V3 };
const w1 = moveAt(WALK1.a, WALK1.b, WALK1.f0, WALK1.f1, 0.25), w2 = moveAt(WALK2.a, WALK2.b, WALK2.f0, WALK2.f1, 0.25);
export const walk1 = (lf: number): V3 => (lf < WALK2.f0 ? w1(lf) : w2(lf));

// ---------------- 2: the side lane (along x) ----------------
export const LANE_Z = -2.45;
const L = (x: number): V3 => [x, 0, LANE_Z];
/** the moves of the lane test, local frames (0 = segment start); profile name per move */
export const LANE_OLD = [{ f0: 10, f1: 90, a: L(-2.4), b: L(0.4), p: "normal" as const }];
export const LANE_NEW = [
  { f0: 12, f1: 82, a: L(-2.4), b: L(0.4), p: "normal" as const, label: "normal: weight shift before the first step, settle after the stop" },
  { f0: 104, f1: 146, a: L(0.4), b: L(-2.0), p: "brisk" as const, label: "brisk" },
  { f0: 165, f1: 238, a: L(-2.0), b: L(-0.3), p: "sneak" as const, label: "sneaking" },
  { f0: 252, f1: 276, a: L(-0.3), b: L(0.15), p: "hesitant" as const, label: "hesitant (stops, checks, goes on)" },
  { f0: 300, f1: 322, a: L(0.15), b: L(0.6), p: "hesitant" as const, label: "hesitant (stops, checks, goes on)" },
  { f0: 330, f1: 388, a: L(0.6), b: L(-0.5), p: "tired" as const, label: "tired" },
];
export const laneMoves = (old: boolean) => (old ? LANE_OLD : LANE_NEW).map((m) => ({ ...m, at: moveAt(m.a, m.b, m.f0, m.f1, m.p === "brisk" ? 0.2 : 0.3) }));

// ---------------- 3+4: the baker asks, the jailer reacts ----------------
export const BAKER_AT: V3 = [-0.42, 0, -2.45], JAILER_AT: V3 = [0.4, 0, -2.55];
/** the clip public/actingbench/dialogue.wav starts at 15.45 s of the soupbars voice; word times relative to the clip */
export const CLIP0 = 15.45;

// ---------------- 5: the grille and the bar ----------------
export const GRILLE = { x: -0.9, z: -3.2, y0: 0.25, y1: 2.05, bars: [-1.26, -1.08, -0.9, -0.72, -0.54], mid: 1.15 };
export const PULLER: V3 = [-0.9, 0, -2.74];

// ---------------- 6: the block and the knotted rope ----------------
export const BLOCK = { x0: 0.95, x1: 1.55, z0: -2.95, z1: -2.15, top: 1.45 };
export const CLIMB_Z = -2.55;
export const ROPE = { x: 1.95, z: CLIMB_Z, top: 2.82, knots: [0.32, 0.62, 0.92, 1.22, 1.52, 1.82] };

// ---------------- cameras (static or slow: the bench is for judging contact, not for pace) ----------------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const camAt = (f: number, follow: (f: number) => V3): Cam => {
  const s = segAt(f), k = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case "walk": return { pos: [-0.2, 1.45, -0.25], look: [-1.3, 0.75, -2.5], fov: LENS.ultra };
    case "lane": { const x = follow(f)[0]; return { pos: [x * 0.85, 1.05, -0.25], look: [x * 0.92, 0.88, LANE_Z], fov: LENS.wide }; }
    case "talk": return { pos: [-0.02, 1.42, -0.3 - 0.08 * k], look: [-0.02, 1.15, -2.5], fov: LENS.wide };
    case "pull": return { pos: [0.95, 1.25, -2.85], look: [-0.9, 1.12, -2.86], fov: LENS.wide };
    default: { const p = follow(f); return { pos: [lerp(0.6, p[0], 0.7), 1.3 + p[1] * 0.9, -0.3], look: [lerp(0.8, p[0], 0.85), 1.05 + p[1] * 0.9, CLIMB_Z], fov: LENS.wide }; }
  }
};
