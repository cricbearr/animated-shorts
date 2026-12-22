// CINEBENCH: the soup short's frames 262-606 (8.7-20.2 s), re-directed. Same words, sound, set, light, characters and lines.
// Frames are the published short's own, so every beat (F.x) is the word it names.
//
// The idea behind it: the scene is a change of power. The jailer starts huge and above, the baker small and below; the one
// quiet question turns it round, and the last picture is the baker's grin.
import { LENS } from "../../shared/framing";
import { F } from "../soupbars/beats";
import { SIZE, Take, V3 } from "./direct";

export const A = 262, B = 606;
export const JAILER_AT: V3 = [2.45, 0, -1.4];
/** the baker stays where he is for the whole scene, then takes two steps to the bars to ask (published: three spots, by cut) */
export const STEP = { f0: 418, f1: 452, a: [0.23, 0, -1.5] as V3, b: [0.45, 0, -1.5] as V3 };
const sm = (u: number) => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
export const bakerAt = (f: number): V3 => { const k = sm((f - STEP.f0) / (STEP.f1 - STEP.f0)); return [STEP.a[0] + (STEP.b[0] - STEP.a[0]) * k, 0, STEP.a[2]]; };
const bakerHead = (f: number): V3 => { const p = bakerAt(f); return [p[0], 1.44, p[2]]; };
const jailerHead: V3 = [JAILER_AT[0], 1.53, JAILER_AT[2]];
export const JAR: V3 = [2.0, 1.22, -1.73];
/** the ladle's four hits on the grille (as published) */
export const HITS = [F.bangs, F.bangs + 11, F.on - 2, F.bars_2 + 1];

// The line between the two of them runs along x; every take stays on its +z side, so the baker is always screen-left looking
// right and the jailer screen-right looking left, whichever way the lens faces.
export const TAKES: Take[] = [
  { id: "threat", a: 262, b: 372, why: "Low behind the baker: his back fills the foreground, the jailer stands over him past the bars. Each clang kicks the lens. On \"Throw my soup\" the lens lunges past his shoulder into the jailer's face.",
    start: { on: jailerHead, size: 4.3, az: -78.5, el: -13, at: [0.3, 0.14], lens: LENS.ultra },
    moves: [{ f: F.throw - 7, n: 26, ease: "lunge", to: { size: 1.14, az: -79, el: -11, at: [0.02, 0.22], lens: LENS.portrait, roll: 5 } }],
    creep: 0.22, hits: HITS.map((h) => [h, 0.55] as [number, number]).concat([[F.one, 0.25]]),
    focus: { on: jailerHead, blur: 5 } },
  { id: "small", a: 372, b: 524, why: "\"You eat half\": from over the jailer's shoulder, high, the baker is small. Then the lens comes down, passes between the bars and stops eye to eye with him for the one quiet question.",
    start: { on: bakerHead, size: 3.9, az: 77, el: 17, at: [-0.2, 0.14], lens: LENS.wide },
    moves: [{ f: F.half - 2, n: 20, to: { size: 4.4, el: 19 } }, { f: F.the_4 - 14, n: 60, to: { size: 1.2, az: 74, el: 1, at: [0, 0.24], lens: LENS.normal } }, { f: F.i - 2, n: 26, to: { size: 0.98 } }],
    creep: 0.1, focus: { on: bakerHead, blur: 5 } },
  { id: "laugh", a: 524, b: 566, why: "The laugh lands on the cut: below him in the corridor, tilted, the lens swinging round as he throws his head back.",
    start: { on: jailerHead, size: 1.15, az: -13, el: -24, at: [-0.05, 0.34], lens: LENS.normal, roll: -7 },
    moves: [{ f: 520, n: 62, ease: "settle", to: { az: 16, size: 1.4, roll: -3 } }],
    creep: 0, hits: [[F.salt_2, 0.4]], focus: { on: jailerHead, blur: 4 } },
  { id: "jar", a: 566, b: B, why: "The jar comes in huge and sharp; on \"jar\" the focus pulls to the baker's grin behind it, and the lens goes to him. He won.",
    start: { on: JAR, size: 0.92, az: 76, el: 3, at: [0.36, -0.08], lens: LENS.normal },
    moves: [{ f: F.whole - 3, n: 30, to: { on: bakerHead, size: 1.17, az: 90, el: 0, at: [0, 0.2] } }],
    creep: 0.1, focus: { on: JAR, blur: 9, rack: { f: F.whole + 3, n: 12, on: bakerHead } } },
];
export const takeAt = (f: number) => TAKES.find((t) => f >= t.a && f < t.b) ?? TAKES[TAKES.length - 1];
