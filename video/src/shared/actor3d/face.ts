// Faces of the 3D puppets. An expression is a set of numbers, so one look melts into the next; the mouth opens with the loudness of the real voice.
import { c01, lp, sm } from "./mesh";
/** lid / low: upper and lower eyelid 0 open .. 1 shut (low 1 alone = a happy closed eye). by: brows up, ba: inner ends down (+ angry, - worried), bs: one brow higher.
 *  w, h: mouth width and opening; c: corners up (+) or down (-); s: crooked smile; t: teeth, px: pupil size, wob: wavy mouth */
export type Face = { lid: number; low: number; by: number; ba: number; bs: number; w: number; h: number; c: number; s: number; t: number; px: number; wob: number };
const F = (o: Partial<Face>): Face => ({ lid: 0.16, low: 0, by: 0, ba: 0, bs: 0, w: 0.5, h: 0, c: 0.1, s: 0, t: 0, px: 1, wob: 0, ...o });
export const FACES = {
  neutral: F({}), calm: F({ lid: 0.3, c: 0.25 }), smile: F({ c: 0.9, w: 0.62, by: 0.2, low: 0.12 }), happy: F({ low: 1, lid: 0, c: 1, w: 0.62, by: 0.45 }), smug: F({ lid: 0.46, low: 0.14, c: 0.6, s: 0.8, w: 0.56, bs: 0.7, by: 0.1 }), grin: F({ lid: 0.3, low: 0.3, c: 1.2, w: 0.95, h: 0.3, t: 1, ba: 0.25, by: 0.1 }),
  laugh: F({ low: 0.95, c: 1.1, w: 0.9, h: 0.95, t: 0.7, by: 0.55 }), joy: F({ low: 0.35, c: 1.1, w: 0.85, h: 0.7, t: 0.7, by: 0.7 }), wow: F({ lid: 0, c: 0, w: 0.34, h: 0.62, by: 1, px: 0.8 }), shock: F({ lid: -0.1, c: -0.5, w: 0.5, h: 0.85, by: 1.2, ba: -0.4, px: 0.6 }),
  doubt: F({ lid: 0.34, c: -0.25, s: 0.5, bs: 1.1, w: 0.42 }), worry: F({ c: -0.7, ba: -0.9, by: 0.5, w: 0.46, wob: 0.5 }), nervous: F({ c: -0.1, ba: -0.8, by: 0.6, w: 0.7, h: 0.16, t: 1, wob: 1, px: 0.72 }), sad: F({ lid: 0.3, c: -0.9, ba: -1, by: 0.3, w: 0.44 }),
  angry: F({ lid: 0.26, low: 0.16, c: -0.8, ba: 1.15, by: -0.35, w: 0.6 }), snarl: F({ lid: 0.26, low: 0.25, c: -0.7, ba: 1.2, by: -0.35, w: 0.8, h: 0.3, t: 1 }), stern: F({ lid: 0.3, c: -0.45, ba: 0.7, by: -0.2, w: 0.5 }), grump: F({ lid: 0.42, c: -0.8, ba: 0.5, by: -0.25, w: 0.48 }),
  pained: F({ lid: 0.9, low: 0.5, c: -0.6, ba: -0.4, by: -0.1, w: 0.75, h: 0.22, t: 1 }), dazed: F({ lid: 0.5, c: -0.1, w: 0.4, wob: 1, by: 0.4, bs: 0.5, px: 0.7 }), blow: F({ lid: 0.2, c: 0, w: 0.17, h: 0.2, by: 0.3 }), chew: F({ low: 0.8, c: 0.4, w: 0.4, by: 0.4 }),
  /** asleep (happy and laugh shut the eyes upward, which reads as laughing); the small half of a laugh, to go to and fro with laugh; carrying something heavy, mouth shut */
  sleep: F({ lid: 1, c: 0.35, w: 0.4 }), chuckle: F({ low: 0.95, c: 1.15, w: 0.8, h: 0.3, t: 1, by: 0.45 }), strain: F({ lid: 0.3, low: 0.22, c: -0.35, ba: 0.55, by: -0.15, w: 0.44 }),
} satisfies Record<string, Face>;
export type Look = keyof typeof FACES;
const mixF = (a: Face, b: Face, k: number): Face => { const o = {} as Face; for (const q of Object.keys(a) as (keyof Face)[]) o[q] = lp(a[q], b[q], k); return o; };
/** the face at frame f: each step starts there and melts in over 5 frames, with a blink on the change and now and then by itself */
export const faceAt = (f: number, steps: [number, Look][], seed = 1, n = 5): Face => { let o: Face = FACES[steps[0][1]], ch = -99; for (let i = 1; i < steps.length; i++) if (f >= steps[i][0]) { o = mixF(o, FACES[steps[i][1]], sm((f - steps[i][0] + 1) / n)); ch = steps[i][0]; }
  const P = 74 + ((seed * 17) % 40), u = (((f + seed * 31) % P) + P) % P, bl = Math.max(ch > 0 ? c01(1 - Math.abs(f - ch - 1) / 2.4) * 0.9 : 0, c01(1 - Math.abs(u - 3) / 2.6)); return o.low > 0.7 ? o : { ...o, lid: Math.max(o.lid, bl) }; };
/** a talking mouth: v = loudness 0..1 of the voice on this frame */
export const talking = (o: Face, v: number, f: number): Face => { const k = c01(v * 1.25), r = 0.5 + 0.5 * Math.sin(f * 1.9); return { ...o, h: Math.max(o.h * 0.25, 0.08 + 0.85 * k), w: lp(o.w, 0.42 + 0.36 * r, 0.6), t: Math.max(o.t, 0.5 + 0.4 * r), c: o.c * 0.7 }; };
