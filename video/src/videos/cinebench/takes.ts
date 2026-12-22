// CINEBENCH v2: the soup short's frames 262-606 (8.7-20.2 s) as ONE continuous camera, no cuts. Same words, sound, set, light,
// characters and lines. Frames are the published short's own, so every beat (F.x) is the word it names.
//
// The idea: we are locked in with the baker, so the lens never leaves his cell. It turns to whoever holds the power: the
// jailer, the baker who has to answer him, the jailer again, and last the baker, because he won.
// The one pass (owner's rule: one per short, and it must tell the story): on "take the whole jar" the salt comes between the bars, close
// to the lens, and the lens turns with it to the baker. It is the thing that will break the bars.
import { LENS } from "../../shared/framing";
import { F } from "../soupbars/beats";
import { camera, samplesOf, Hit, Picture, V3 } from "./direct";

export const A = 262, B = 606;
export const JAILER_AT: V3 = [2.45, 0, -1.4];
/** the baker stays where he is for the whole scene, then takes two steps toward the bars to ask (published: three spots, by cut) */
export const STEP = { f0: 418, f1: 452, a: [0.23, 0, -1.5] as V3, b: [0.45, 0, -1.5] as V3 };
const sm = (u: number) => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
export const bakerAt = (f: number): V3 => { const k = sm((f - STEP.f0) / (STEP.f1 - STEP.f0)); return [STEP.a[0] + (STEP.b[0] - STEP.a[0]) * k, 0, STEP.a[2]]; };
const bakerHead = (f: number): V3 => { const p = bakerAt(f); return [p[0], 1.44, p[2]]; };
const jailerHead: V3 = [JAILER_AT[0], 1.53, JAILER_AT[2]];
/** the ladle's four hits on the grille (as published) */
export const HITS = [F.bangs, F.bangs + 11, F.on - 2, F.bars_2 + 1];
/** the salt: raised, pushed between the bars, carried round with the lens (world.ts draws it) */
export const SALT = { up: 553, push: 561, in: 572, from: [2.2, 1.17, -1.05] as V3, near: { sx: 0.62, sy: -0.08, dist: 0.34 }, end: { sx: 0.52, sy: -0.2, dist: 0.74 } };

export const PICTURES: Picture[] = [
  { id: "threat", why: "From behind the baker: his back in front, the jailer filling the door past the bars.",
    on: jailerHead, size: 4.3, az: -71.5, el: -4, at: [0.4, 0.12], lens: LENS.ultra, blur: 5, creep: 0.3 },
  { id: "shout", why: "\"Throw my soup one more time\": the lens leaves the baker's shoulder and takes the shout in the face.",
    join: { f: F.throw - 8, n: 26, ease: "lunge" }, on: jailerHead, size: 1.22, az: -71, el: -5, at: [0, 0.24], lens: LENS.wide, roll: 2.5, blur: 5, creep: 0.4 },
  { id: "small", why: "\"And you eat half\": turn to the man it is aimed at, seen from a little above, alone in the cell.",
    join: { f: F.half - 21, n: 24, ease: "whip" }, on: bakerHead, size: 1.85, az: 62, el: 13, at: [-0.05, 0.22], lens: LENS.ultra, blur: 3, creep: 0.3 },
  { id: "ask", why: "The quiet question: come down to his eyes and stay there. One slow push, nothing else.",
    join: { f: F.but + 8, n: 60 }, on: bakerHead, size: 1.1, az: 60, el: 0, at: [0, 0.26], lens: LENS.normal, blur: 5, creep: 0.32 },
  { id: "laugh", why: "\"Salt?\": the turn lands on the laugh.",
    join: { f: F.salt + 7, n: 21, ease: "whip" }, on: jailerHead, size: 1.66, az: -71, el: -4, at: [0, 0.4], lens: LENS.wide, blur: 5, creep: 0.25 },
  { id: "salt", why: "The salt comes through the bars, and the lens turns with it to the baker's grin. He won.",
    join: { f: 573, n: 21, ease: "whip" }, on: bakerHead, size: 1.45, az: 62, el: 1, at: [-0.24, 0.36], lens: LENS.wide, blur: 4, creep: 0.4 },
];
const KICKS: Hit[] = [...HITS.map((h) => [h, 0.5] as Hit), [F.salt_2, 0.3]];
export const camAt = (f: number) => camera(PICTURES, KICKS, f, A);
/** every moment the Mac renders: slow frames once, fast frames several times and averaged (true motion blur) */
export const SAMPLES: { f: number; n: number; t: number }[] = [];
for (let f = A; f < B; f++) { const n = samplesOf(PICTURES, f, A); for (let i = 0; i < n; i++) SAMPLES.push({ f, n, t: f + (0.5 * i) / n }); }
