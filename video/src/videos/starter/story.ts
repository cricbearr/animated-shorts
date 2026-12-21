// STARTER: the template for every new short on the shared stylized renderer (copy this folder; see README.md).
// Timeline: 2 shots, 8 s, one character, one room with a sunlit window and a door onto the outside.
//   S1  0-120    environment-led wide (LENS.ultra): he walks in from the bright doorway toward the table, the camera
//                dollies and pans with him (character ~25-35 % of the frame height, RETENTION.md 4h)
//   S2  120-240  medium behind the table (LENS.normal): an arc round him while he gestures; restrained lens blur
// framing_check.mjs reads SHOTS, camAt and SUBJECTS from this file. Replace the layout, path and cameras per story.
import { LENS, Box } from "../../shared/framing";
import { moveAt, V3 } from "../../shared/actor/acting";
import { glide, mix3, orbit } from "../../shared/render/camera";
import type { PRESETS } from "../../shared/render/lighting";
export type { V3 };

export const FPS = 30;
export const TOTAL = 240;
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** place: an interior index (into INTERIORS in Starter.tsx) or "out"; preset: the lighting preset of the shot */
export type ShotDef = { id: number; a: number; b: number; place: number | "out"; preset: keyof typeof PRESETS };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 120, place: 0, preset: "day" },
  { id: 2, a: 120, b: 240, place: 0, preset: "day" },
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- layout (metres, y up), shared with scene.ts ----------------
export const ROOM = { x0: -3, x1: 3, z0: -4, z1: 0, h: 2.9, t: 0.35, eave: 3.2, ridge: 4.6 };
export const WIN = { z0: -2.9, z1: -1.5, y0: 0.95, y1: 2.5 };   // left wall (x = x0): the sun comes in here
export const DOOR = { z0: -2.6, z1: -1.5, h: 2.15 };              // right wall (x = x1), onto the outside
export const TABLE = { x0: -1.9, x1: -0.5, z0: -2.35, z1: -1.65, top: 0.78 };
/** world direction TOWARD the sun: from the window side, high enough for a floor patch inside */
export const SUN: V3 = (() => { const v = [-0.7, 0.6, -0.4], l = Math.hypot(...v); return v.map((x) => x / l) as V3; })();

// ---------------- the character ----------------
const DOOR_IN: V3 = [3.3, 0, -2.05], STAND: V3 = [-1.2, 0, -2.62];
export const WALK = { f0: 6, f1: 112, path: moveAt(DOOR_IN, STAND, 6, 112, 0.22) };
export const GESTURE = { f0: 150, f1: 186 }, GESTURE2 = { f0: 200, f1: 232 };
export const charPos = (f: number): V3 => WALK.path(Math.min(Math.max(f, WALK.f0), WALK.f1));
const body = (f: number): Box => { const p = charPos(f); return { c: [p[0], 0.95, p[2]], w: 0.8, h: 1.9, d: 0.4 }; };

// ---------------- cameras ----------------
const cam1 = (f: number): Cam => {
  // low in the front-left corner, dollying right while it pans from the doorway to him (keeps moving: motion gate)
  const u = glide(f / 150), p = charPos(f + 4); // ease past the cut: still moving when the shot ends
  return { pos: mix3([-2.45, 0.62, -0.4], [-1.55, 0.78, -0.35], u), look: [p[0] + 0.1, 0.98, p[2]], fov: LENS.ultra, roll: 0.01 * (1 - u) };
};
// across the table: an arc round him from front-right to front-left (shared orbit), the jug and table edge in the
// foreground, the dressed back wall behind; the arc keeps the frame changing (motion gate) without a cut
// the ease spans 95..265, wider than the shot, so the arc never slows to a stop on screen (run 2: a full ease in and
// out measured near-static 26 %, median 12 on this 8 s template)
const cam2 = orbit({ c: STAND, a0: 44, a1: 132, r0: 2.1, r1: 2.15, y0: 1.3, y1: 1.16, look0: [STAND[0], 1.24, STAND[2]], fov: LENS.normal }, 95, 265);
export const camAt = (id: number, f: number): Cam => [cam1, cam2][id - 1](f);

/** lens blur per shot (cInf px at 1080 wide; 0 = sharp): restrained on mediums, none on environment-led wides */
export const dofAt = (f: number): { cInf: number; focus: V3 } => {
  const p = charPos(f);
  return { cInf: shotAt(f).id === 2 ? 5 : 0, focus: [p[0], 1.3, p[2]] };
};

// framing gate (RETENTION.md 4a): one subject box per camera setup
export const SUBJECTS: { shot: number; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string }[] = [
  { shot: 1, box: (f) => body(f), note: "walk in (environment-led)" },
  { shot: 2, box: { c: [STAND[0], 1.3, STAND[2]], w: 0.75, h: 1.0, d: 0.3 }, note: "waist-up behind the table" },
];
