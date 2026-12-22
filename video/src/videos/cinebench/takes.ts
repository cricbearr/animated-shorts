// CINEBENCH v3: the soup short's frames 262-606 (8.7-20.2 s) as one continuous camera. Same words, sound, set, light,
// characters and lines. Frames are the published short's own, so every beat (F.x) is the word it names.
//
// The idea: we are locked in with the baker, so the lens never leaves his cell. It turns to whoever holds the power: the
// jailer, the baker who has to answer him, the jailer again, and last the baker, because he won.
// The one pass: on "take the whole jar" the salt comes between the bars, close to the lens, and the lens turns with it.
import { LENS } from "../../shared/framing";
import { Cam, Scene, V3, camera, inFrame, moments } from "../../shared/render/direct";
import { F } from "../soupbars/beats";

export const A = 262, B = 606;
export const JAILER_AT: V3 = [2.45, 0, -1.4];
/** the baker stays where he is for the whole scene, then takes two steps toward the bars to ask (published: three spots, by cut) */
export const STEP = { f0: 418, f1: 452, a: [0.23, 0, -1.5] as V3, b: [0.45, 0, -1.5] as V3 };
const c01 = (u: number) => Math.max(0, Math.min(1, u)), sm = (u: number) => { const t = c01(u); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
const mix = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];
export const bakerAt = (f: number): V3 => mix(STEP.a, STEP.b, sm((f - STEP.f0) / (STEP.f1 - STEP.f0)));
export const bakerHead = (f: number): V3 => { const p = bakerAt(f); return [p[0], 1.44, p[2]]; };
export const jailerHead: V3 = [JAILER_AT[0], 1.53, JAILER_AT[2]];
/** the ladle's four hits on the grille (as published) */
export const HITS = [F.bangs, F.bangs + 11, F.on - 2, F.bars_2 + 1];

/** the salt: raised beside him, through the gap next to his face (the grille's rods are 12 cm apart), then it keeps its place
 *  in the frame, under the faces, while the cell turns behind it */
export const SALT = { up: 553, push: 560, gap: 568, in: 575, from: [2.16, 1.2, -1.02] as V3, bars: [1.72, 1.135, -1.03] as V3 };
export const saltAt = (f: number, cam: Cam): V3 => {
  const u = sm((f - SALT.in) / 15), sx = lp(0.64, 0.52, u), sy = lp(-0.28, -0.2, sm((f - SALT.in - 6) / 12)), far = lp(0.32, 0.74, u), one = inFrame(cam, sx, sy, 1)[0] - cam.pos[0];
  const held = inFrame(cam, sx, sy, one > 0.01 ? Math.min(far, (1.655 - cam.pos[0]) / one) : far); // once inside, it never swings back through the bars
  if (f >= SALT.in) return held;
  const from: V3 = [SALT.from[0], SALT.from[1] - 0.2 * (1 - sm((f - SALT.up) / 8)), SALT.from[2]];
  return f < SALT.gap ? mix(from, SALT.bars, c01((f - SALT.push) / (SALT.gap - SALT.push)) ** 1.6) : mix(SALT.bars, held, 1 - (1 - c01((f - SALT.gap) / (SALT.in - SALT.gap))) ** 2);
};

export const SCENE: Scene = {
  a: A, b: B,
  shots: [
    { id: "threat", who: "the jailer, over the baker's shoulder", why: "We stand with the baker: his back in front, the jailer filling the door past the bars.",
      on: jailerHead, size: 4.3, az: -71.5, el: -4, at: [0.4, 0.12], lens: LENS.ultra, blur: 5, creep: 0.3 },
    { id: "shout", who: "the jailer", why: "\"Throw my soup one more time\": the lens leaves the baker's shoulder and takes the shout in the face, through one gap in the bars.",
      join: { f: F.bars_2, n: 22, ease: "lunge" }, on: jailerHead, size: 1.45, az: -79, el: -5, at: [0, 0.24], lens: LENS.ultra, roll: 2.5, blur: 5, creep: 0.25 },
    { id: "small", who: "the baker", why: "\"And you eat half\": turn to the man it is aimed at, seen from a little above, alone in the cell.",
      join: { f: F.half - 21, n: 24, ease: "whip" }, on: bakerHead, size: 1.85, az: 62, el: 13, at: [-0.05, 0.22], lens: LENS.ultra, blur: 3, creep: 0.3 },
    { id: "ask", who: "the baker", why: "The quiet question: come down to his eyes and stay there. One slow push, nothing else.",
      join: { f: F.but + 8, n: 60 }, on: bakerHead, size: 1.27, az: 60, el: 0, at: [0, 0.24], lens: LENS.normal, blur: 5, creep: 0.28 },
    { id: "laugh", who: "the jailer", why: "\"Salt?\": the turn lands on the laugh.",
      join: { f: F.salt + 7, n: 21, ease: "whip" }, on: jailerHead, size: 1.57, az: -70.8, el: -4, at: [0, 0.38], lens: LENS.ultra, blur: 5, creep: 0.12 },
    { id: "salt", who: "the baker and the salt", why: "The salt comes through the bars, and the lens turns with it to the baker's grin. He won.", pass: "the salt jar",
      join: { f: 573, n: 21, ease: "whip" }, on: bakerHead, size: 1.45, az: 62, el: 1, at: [-0.24, 0.36], lens: LENS.wide, blur: 4, creep: 0.3 },
  ],
  hits: [...HITS.map((h) => [h, 0.5] as [number, number]), [F.salt_2, 0.3]],
  pulls: [{ f: 562, n: 9, on: saltAt, until: 582, back: 9 }], // the label is sharp while it matters, then the grin
};
export const camAt = (f: number) => camera(SCENE, f);
export const momentsAt = (f: number) => moments(SCENE, f);
