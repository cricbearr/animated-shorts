// Timing helpers for the shared character rig (RETENTION.md 4d). Pure functions of the frame number: Remotion renders
// frames in any order, so nothing here keeps state between frames.
//   talkShape  lip-sync: the mouth shape for a quoted line, from that line's words in words.json
//   gestureK   a gesture's blend value: anticipation, overshoot, settle, hold, ease out
//   gait       walk / run phase locked to the distance travelled, with an amplitude that settles into a stand
//   idle       layered idle: breathing, weight shift, a head that follows a beat later, blinks
//   riseK      progress of a seated -> standing in-between
//   changeBlink  a blink across every expression change
import { Feet, Foot, RUN_CYCLE_M, RUN_DUTY, RUN_S, TalkShape, UNITS_PER_M, WALK_CYCLE_M, WALK_STEP } from "./toon";

export type Word = { w: string; s: number; e: number };
export type V3 = [number, number, number];

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const sstep = (x: number) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- lip-sync
/** the mouth shape a vowel group asks for (works for Roman-script Hindi too: "jhoothe" -> round, teeth) */
const vowelShape = (v: string): TalkShape => {
  const c = v[0].toLowerCase();
  if (c === "a") return "wide";
  if (c === "o" || c === "u") return "round";
  return "teeth"; // e, i, y
};
/** a word as a run of mouth shapes: per syllable [lead-in, vowel]; lips shut on m / b / p */
const wordShapes = (w: string): TalkShape[] => {
  const s = w.toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return ["small"];
  const out: TalkShape[] = [];
  const re = /([^aeiouy]*)([aeiouy]+)/g;
  let m: RegExpExecArray | null, last = 0;
  while ((m = re.exec(s))) {
    out.push(/[mbp]/.test(m[1]) ? "shut" : m[1] ? "small" : vowelShape(m[2]), vowelShape(m[2]));
    last = re.lastIndex;
  }
  if (!out.length) return ["small"]; // no vowel ("hmm", "tch")
  if (/[mbp]/.test(s.slice(last))) out.push("shut");
  return out;
};

/** Mouth shape at time `t` (seconds) for a character speaking `words` (the words of ONE quoted line, straight from
 *  words.json). Returns null outside the line, so the expression's own mouth shows. Shapes change "on twos" (12 per
 *  second), like hand-drawn animation; the narrator's words are never passed here. */
export const talkShape = (words: Word[], t: number, perSec = 12): TalkShape | null => {
  if (!words.length || t < words[0].s - 0.03 || t > words[words.length - 1].e + 0.06) return null;
  const tq = (Math.floor(t * perSec) + 0.5) / perSec;
  for (const w of words) {
    if (tq < w.s || tq >= w.e) continue;
    const sh = wordShapes(w.w), k = clamp((tq - w.s) / Math.max(1e-3, w.e - w.s), 0, 0.9999);
    return sh[Math.floor(k * sh.length)];
  }
  // between two words: a short gap keeps the mouth a little open, a real pause shuts it
  const next = words.find((w) => w.s > tq), prev = [...words].reverse().find((w) => w.e <= tq);
  return next && prev && next.s - prev.e < 0.12 ? "small" : "shut";
};

/** the words of one line: indices i0 .. i1 (inclusive) of words.json */
export const lineWords = (all: Word[], i0: number, i1: number): Word[] => all.slice(i0, i1 + 1);

// ---------------------------------------------------------------- gestures
/** Blend value of a gesture that starts at frame f0 and is released at frame f1: a small dip the other way
 *  (anticipation, 2 f), a fast move that overshoots (to 1.12 by 6 f), a settle to 1 (by 9 f), a hold, then an ease
 *  back to 0 over `out` frames. Land the gesture on the stressed word: f0 = that word's frame - 6. */
export const gestureK = (f: number, f0: number, f1: number, out = 7): number => {
  const rise = (a: number) => (a <= 0 ? 0 : a < 2 ? -0.12 * sstep(a / 2) : a < 6 ? -0.12 + 1.24 * sstep((a - 2) / 4) : a < 9 ? 1.12 - 0.12 * sstep((a - 6) / 3) : 1);
  if (f <= f1) return rise(f - f0);
  return f >= f1 + out ? 0 : rise(f1 - f0) * (1 - sstep((f - f1) / out));
};

// ---------------------------------------------------------------- walking and running
export type Gait = {
  mode: "walk" | "run";
  /** exact foot placement for bodySide ({ mode, feet }): the planted foot never moves on the floor */
  feet: Feet;
  /** cycle phase 0 .. 1, locked to distance, and the settle amplitude: for bodyFront ({ mode: "march", phase, amp }) */
  phase: number; amp: number;
  /** ground speed at this frame, m/s */
  speed: number;
  /** direction of travel in the ground plane (unit x, z); [0, 0] when still */
  dir: [number, number];
  moving: boolean;
};
export type GaitOpts = {
  /** stride multiplier, the same value that is passed to the body drawing (default 1) */
  stride?: number;
  /** run when the peak speed of the move exceeds this (m/s, default 2.2); or force it with `run` */
  runAbove?: number; run?: boolean;
  /** card scale of the character (default 1): a half-size character takes half-size steps */
  scale?: number;
  fps?: number;
};

/** Footstep plan in the distance domain. s = ground covered so far, D = the whole move, both in design units.
 *  Feet are planted at fixed spots on the floor: both at 0 before the move, then alternately every step, the last
 *  one at D, and the other foot closes up to D. The step is stretched or shortened a little (D / a whole number of
 *  steps) so the move always ends with the feet together. A foot is on the ground while the body passes from S/2
 *  behind its spot to S/2 ahead of it, and swings to its next spot in between, leaving and landing at zero ground
 *  speed. Walking: S = step, so one foot is always down. Running: S = 2 * duty * step, so there is a flight phase. */
const footPlan = (s: number, D: number, stepNom: number, duty: number, lift: number, run: boolean): Feet => {
  if (D < 1e-4) { const still: Foot = { x: 0, h: 0, stance: true, s: 0.5 }; return { near: still, far: { ...still }, amp: 0, air: -1 }; } // no move: standing
  const N = Math.max(1, Math.round(D / stepNom)), st = D / N, S = run ? 2 * duty * st : st, n = N + 3;
  const P: number[] = [0, 0], land: number[] = [-1e9, -1e9];
  for (let k = 1; k <= N; k++) { P.push(k * st); land.push(k * st - S / 2); }
  P.push(D); land.push(D);
  const up = (j: number) => (j === 0 ? 0 : P[j] + S / 2);
  const foot = (par: number): Foot & { up: number; down: number } => {
    let j = par;
    while (j + 2 < n && land[j + 2] <= s) j += 2;
    if (j + 2 < n && s > up(j)) { // swinging from P[j] to P[j + 2]
      const tau = clamp((s - up(j)) / Math.max(1e-6, land[j + 2] - up(j)), 0, 1), len = P[j + 2] - P[j];
      const world = P[j] + len * (tau - Math.sin(2 * Math.PI * tau) / (2 * Math.PI));
      return { x: world - s, h: lift * clamp(len / (2 * stepNom), 0.3, 1) * Math.sin(Math.PI * (run ? tau ** 0.7 : tau)), stance: false, s: tau, up: up(j), down: land[j + 2] };
    }
    const x = P[j] - s;
    return { x, h: 0, stance: true, s: clamp((S / 2 - x) / Math.max(1e-6, S), 0, 1), up: 0, down: 0 };
  };
  const a = foot(0), b = foot(1);
  const air = !a.stance && !b.stance ? clamp((s - Math.max(a.up, b.up)) / Math.max(1e-6, Math.min(a.down, b.down) - Math.max(a.up, b.up)), 0, 1) : -1;
  return { near: { x: a.x, h: a.h, stance: a.stance, s: a.s }, far: { x: b.x, h: b.h, stance: b.stance, s: b.s }, amp: sstep(Math.min(s, D - s) / (0.6 * st)), air };
};

/** Distance-locked gait (RETENTION.md 4d "nobody glides"). `posAt(f)` is the character's world position at frame f,
 *  the same function the cast uses to place the card; [f0, f1] is the frame span of the move. The feet are planted
 *  on fixed spots along the path, so however posAt speeds up or slows down, a foot on the ground stays where it is.
 *  The move starts and ends with the feet together. Side view: bodySide(p, o, { mode: g.mode, feet: g.feet }).
 *  Front / back view (feet don't travel across the frame): bodyFront(p, o, { mode: "march", phase: g.phase, amp: g.amp }). */
export const gait = (posAt: (f: number) => V3, f: number, f0: number, f1: number, o: GaitOpts = {}): Gait => {
  const fps = o.fps ?? 30, stride = o.stride ?? 1, sc = o.scale ?? 1;
  const step = (a: number, b: number) => { const p = posAt(a), q = posAt(b); return Math.hypot(q[0] - p[0], q[2] - p[2]); };
  const speedAt = (i: number) => (step(i - 1, i + 1) * fps) / 2;
  let peak = 0, D = 0, s = 0;
  const fe = clamp(f, f0, f1);
  for (let i = f0; i <= f1; i++) {
    peak = Math.max(peak, speedAt(i));
    if (i > f0) { D += step(i - 1, i); if (i <= fe) s = D; }
  }
  const run = o.run ?? peak > (o.runAbove ?? 2.2);
  const toU = UNITS_PER_M / sc; // metres on the floor -> design units of this character
  const stepU = (run ? RUN_S / (2 * RUN_DUTY) : WALK_STEP) * stride;
  const feet = footPlan(s * toU, D * toU, stepU, RUN_DUTY, run ? 96 : 40, run);
  const p = posAt(fe - 1), q = posAt(fe + 1), dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz);
  const inMove = f > f0 && f < f1;
  return { mode: run ? "run" : "walk", feet, phase: (s / ((run ? RUN_CYCLE_M : WALK_CYCLE_M) * stride * sc)) % 1, amp: feet.amp,
    speed: inMove ? speedAt(fe) : 0, dir: l > 1e-6 ? [dx / l, dz / l] : [0, 0], moving: inMove };
};

/** a move from a to b over frames f0 .. f1 that eases in and out (use as posAt for gait and for placing the card) */
export const moveAt = (a: V3, b: V3, f0: number, f1: number, ease = 0.25) => (f: number): V3 => {
  const u = clamp((f - f0) / Math.max(1, f1 - f0), 0, 1);
  // trapezoid speed profile: accelerate over `ease`, cruise, decelerate over `ease`
  const e = clamp(ease, 0.01, 0.5), top = 1 / (1 - e);
  const k = u < e ? (top * u * u) / (2 * e) : u > 1 - e ? 1 - (top * (1 - u) * (1 - u)) / (2 * e) : top * (u - e / 2);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

// ---------------------------------------------------------------- idle
export type Idle = { breath: number; tilt: number; headTilt: number; blink: number };
/** Layered idle for a standing or seated character at time t (seconds). Every seed gets its own breathing rate,
 *  weight-shift rate and blink times, so two characters in a shot never move together. Feed the result into
 *  FrontOpts: breath, tilt (add to the pose's own tilt), headTilt, blink. */
export const idle = (t: number, seed: number): Idle => {
  const two = Math.PI * 2, r = (k: number) => rnd(seed, 40 + k);
  const breath = Math.sin(two * (0.22 + 0.09 * r(1)) * t + two * r(2));
  const shiftAt = (x: number) => 1.0 * Math.sin(two * (0.08 + 0.05 * r(3)) * x + two * r(4)) + 0.45 * Math.sin(two * (0.27 + 0.1 * r(5)) * x + two * r(6));
  const tilt = shiftAt(t);
  // the head follows the body a beat later and adds a slow drift of its own
  const headTilt = -0.7 * shiftAt(t - 0.22) + 0.8 * Math.sin(two * (0.13 + 0.07 * r(7)) * t + two * r(8));
  // blinks: one every 2.2 - 4.6 s, 4 frames long (half, shut, shut, half)
  const period = 2.2 + 2.4 * r(9), n = Math.floor((t + period * r(10)) / period), into = (t + period * r(10)) - n * period;
  const jitter = 0.5 * rnd(seed + n, 77), b = (into - jitter) * 30;
  const blink = b >= 0 && b < 4 ? (b < 1 || b >= 3 ? 0.5 : 1) : 0;
  return { breath, tilt, headTilt, blink };
};

// ---------------------------------------------------------------- pose changes
/** progress 0 .. 1 of a seated -> standing in-between that starts at frame f0 and takes n frames (default 10).
 *  Run it backwards (1 - riseK) to sit down. Use as FrontOpts.pose with mode "rise". */
export const riseK = (f: number, f0: number, n = 10) => clamp((f - f0) / n, 0, 1);

/** eyelid 0 .. 1 that shuts across every expression change (frames listed in `changes`), so a face never snaps from
 *  one expression to the next; combine with idle().blink by taking the larger value */
export const changeBlink = (f: number, changes: number[]): number => {
  let lid = 0;
  for (const c of changes) { const d = Math.abs(f - c); lid = Math.max(lid, d <= 1 ? 1 : d === 2 ? 0.5 : 0); }
  return lid;
};
