// "How to Find Your Way Home in Fog": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-30 (only its pauses shortened).
// The rule of this short: the narrator only gives the order, the picture does the joke. Every line has something happening that the words don't say.
// The boat floats at the origin with its bow to +x. The party is under it. While they race, the boat stays put and the cliffs come past. The harbour stands at x 200.
import { Box, LENS } from "../../shared/framing";
import { Hit, Scene, V3, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
export { TOTAL };
export type { V3 };

const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** 0 before a, up over `up` frames, down again over `down` frames before b */
export const span = (f: number, a: number, b: number, up = 8, down = 8) => sm((f - a) / up) * (1 - sm((f - b + down) / down));

// ---- the beats of the acting ----
export const SHOUT = at(3, 3), HITS_CLIFF = at(3, 7) + 1, ECHO = at(3, 8) + 8, RUIN = at(5, 15) + 1, BURST_UP = at(6) - 3, POPUP = at(7) - 6, YANK = at(8, 3) - 1, KNOT = at(8, 5) + 3, HATTED = at(9, 8) + 3, RISE = at(10, 4) - 8, GIVE = at(12, 1), GIVEN = at(12, 3) + 12, GULP = at(13, 0) + 12, BURP = at(13, 2) + 4;
export const DANCE = at(14, 2) - 2, WORSE1 = at(15, 4) - 2, WORSE2 = at(15, 5) - 2, TENS = at(16) - 2, LEAPS = at(16, 3) - 6, TICK = at(17, 14), ALARM = at(18) - 2, GRAB = at(19, 2), GO = at(19, 5), CLIFF_L = at(20, 3), CLIFF_R = at(20, 7), CLICK = at(21, 11) - 4, HEARD = at(21, 15), SWERVE = HEARD + 4;
export const HARBOUR = at(23, 2) - 3, MOOR = at(23, 14) - 4, HOP = at(24) - 3, LANDED = HOP + 15, KISS = at(24, 1), UPAGAIN = at(25) - 9, FIX = at(25, 1), SASH = at(26, 4), SPEECH = at(26, 16) - 4;
/** draft 2: he goes down to the party himself: the leap off the boat, into the water, on the spot, air to breathe, and back into the boat */
export const PLUNGE = at(9) - 3, DIP = PLUNGE + 11, SUNK = DIP + 17, AIR = SUNK + 5, BACK = at(19) + 2, INBOAT = BACK + 14;

// ---- places (metres) ----
export const CLIFF_X = 8.6, PARTY_Y = -5.45, PX = 214.9, DECK = 0.74, FOGBANK = 187;
/** the party has its own floor: U puts a point that is measured like in the boat (his soles at 0.1, his eyes at 1.38) under water */
export const U = (p: V3): V3 => [p[0], p[1] + PARTY_Y + 0.8, p[2]];
/** the ship's lantern: where it hangs in the boat, and the best man's place when he hugs it from below */
export const LANTERN: V3 = [-0.86, 1.66, -0.26], HUG: V3 = [0.86, -1.5, 0.76], WATCH: V3 = [0.7, -0.66, 1.12];
/** the sea: a slow swell, the same formula for the water and for everything that floats */
const crest = (a: number) => 2 * ((Math.sin(a) + 1) / 2) ** 1.7 - 0.9;
export const swell = (x: number, z: number, t: number, k = 1) => k * (0.1 * crest(x * 0.85 + z * 0.25 + t * 1.35) + 0.07 * crest(z * 1.15 - x * 0.3 - t * 1.1) + 0.03 * Math.sin(x * 2.7 - z * 2.1 + t * 2.4));
/** is the boat racing: 0..1; and how far it has come, metres */
export const race = (f: number) => (f >= HARBOUR ? 0 : sm((f - GO) / 14));
const RUN = (() => { const a = [0]; for (let f = 1; f <= TOTAL + 2; f++) a.push(a[f - 1] + (0.35 * race(f - 0.5))); return a; })();
export const run = (f: number) => { const i = Math.max(0, Math.min(TOTAL, Math.floor(f))); return lp(RUN[i], RUN[i + 1], c01(f - i)); };
/** the swerves: sideways, metres, and which way the bow points, radians */
const swerveK = (f: number, f0: number, s: number) => s * Math.exp(-(((f - f0) / 9) ** 2));
export const side = (f: number) => swerveK(f, CLIFF_L + 3, -1) + swerveK(f, CLIFF_R + 3, 1) + swerveK(f, SWERVE + 8, 1.1);
export type Pose = { p: V3; roll: number; pitch: number; yaw: number };
/** the boat: where it floats and how it lies */
export const boatAt = (f: number): Pose => {
  const t = f / 30, r = race(f), kick = f >= SHOUT ? Math.exp(-(f - SHOUT) / 26) * Math.sin(Math.min(1.57, (f - SHOUT) / 5)) : 0, back = f >= ECHO ? Math.exp(-(f - ECHO) / 18) * Math.sin(Math.min(1.57, (f - ECHO) / 4)) : 0;
  if (f >= HARBOUR) { const u = c01((f - HARBOUR) / (MOOR - HARBOUR)), x = lp(FOGBANK - 4, PX - 2.0, 1 - (1 - u) ** 1.75), fly = f < HARBOUR + 26 ? 1.25 * Math.sin(Math.PI * c01((f - HARBOUR) / 26)) : 0, stop = f > MOOR ? 0.12 * Math.exp(-(f - MOOR) / 9) * Math.cos((f - MOOR) * 0.5) : 0; return { p: [x, swell(x, 0, t, 0.6) + fly, 0], roll: 0.03 * Math.sin(t * 2.1), pitch: 0.2 * (1 - u) * (f < HARBOUR + 13 ? 1 : f < HARBOUR + 26 ? 1 - (f - HARBOUR - 13) / 7 : 0.5) + stop, yaw: 0 }; }
  const dance = 0, hop = r * 0.34 * Math.max(0, Math.sin(run(f) * 0.62)) ** 1.5, tug = f > GRAB + 8 && f < GO ? 0.05 * sm((f - GRAB - 8) / 10) * Math.sin(f * 1.9) : 0, hug = span(f, at(17, 6), at(17, 13), 12, 10);
  return { p: [-0.55 * kick - 0.3 * back + tug, swell(0, 0, t) * (1 - 0.6 * r) + hop + 0.03 * r * Math.sin(f * 2.3) - 0.05 * hug, 1.0 * side(f)], roll: 0.05 * Math.sin(t * 1.7) + (f >= PLUNGE + 4 ? 0.16 * Math.exp(-(f - PLUNGE - 4) / 14) * Math.sin((f - PLUNGE - 4) * 0.45) : 0) - (f >= INBOAT ? 0.14 * Math.exp(-(f - INBOAT) / 9) * Math.sin((f - INBOAT) * 0.6) : 0) + dance * 0.13 * Math.sin(f * (f < WORSE2 ? 0.42 : 0.62)) - 0.32 * (side(f + 3) - side(f - 3)), pitch: 0.035 * Math.sin(t * 1.3 + 1) + 0.13 * kick - 0.08 * back + r * (0.1 + 0.12 * Math.cos(run(f) * 0.62)) - 0.05 * hug, yaw: 0.45 * (side(f + 4) - side(f - 4)) };
};
/** a point of the boat (x along it, y up, z across) in the world */
export const onBoat = (f: number, q: V3): V3 => { const b = boatAt(f), cr = Math.cos(b.roll), sr = Math.sin(b.roll), cp = Math.cos(b.pitch), sp = Math.sin(b.pitch), cy = Math.cos(b.yaw), sy = Math.sin(b.yaw); const y1 = q[1] * cr - q[2] * sr, z1 = q[1] * sr + q[2] * cr, x2 = q[0] * cp - y1 * sp, y2 = q[0] * sp + y1 * cp; return [b.p[0] + x2 * cy + z1 * sy, b.p[1] + y2, b.p[2] - x2 * sy + z1 * cy]; };
/** where he stands: in the boat, then on the pier */
export const FLOOR = 0.1;
/** he steps to the flag at the back, and later hangs on to its pole */
const stepX = (f: number) => (f >= at(20) - 2 && f < at(21) - 2 ? -0.78 : -0.05 - 0.5 * span(f, YANK - 14, KNOT + 6, 9, 9));
/** where he floats at the party */
const floating = (f: number): V3 => U([0.03 * Math.sin(f * 0.05), 0.1 + 0.045 * Math.sin(f * 0.11) + 0.4 * span(f, TENS + 4, at(17) - 3, 22, 1), 0]);
const arc = (a: V3, b: V3, u: number, h: number): V3 => add(mix3(a, b, u), [0, h * Math.sin(Math.PI * u), 0]);
export const himAt = (f: number): V3 => { const inBoat = onBoat(f, [stepX(f), FLOOR, 0]), wet: V3 = [0.2, -0.35, 1.2]; if (f >= PLUNGE && f < DIP) return arc(inBoat, wet, c01((f - PLUNGE) / (DIP - PLUNGE)), 0.75); if (f >= DIP && f < SUNK) return mix3(wet, floating(f), 1 - (1 - c01((f - DIP) / (SUNK - DIP))) ** 2.1); if (f >= SUNK && f < BACK) return floating(f); if (f >= BACK && f < INBOAT) return arc([0.15, -1.7, 1.05], inBoat, c01((f - BACK) / (INBOAT - BACK)), 1.75); if (f < HOP) return inBoat; const u = c01((f - HOP) / (LANDED - HOP)), to: V3 = [PX + 0.35, DECK, 0.1], p = mix3(inBoat, to, u); return [p[0], p[1] + 1.0 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0), p[2]]; };
/** his shout, the ring that runs to the cliff and back: x along the way, 0 = at his mouth, 1 = at the cliff */
export const ringOut = (f: number) => (f < HITS_CLIFF ? c01((f - SHOUT) / (HITS_CLIFF - SHOUT)) : 1 - c01((f - HITS_CLIFF) / (ECHO - HITS_CLIFF)));
export const MOUTH: V3 = [0.42, 1.42, 0.08];

const N = LENS.normal, W = LENS.wide;
const HOOK = { on: [0, 1.36, 0.1] as V3, size: 1.76, az: 5, el: -3, at: [0, 0.1] as [number, number], lens: W };
const face = (f: number, y = 1.42): V3 => add(himAt(f), [0, y - 0.12, 0.05]);
/** the front dolphin of the race */
export const LEAD_X = 8;
const lead = (f: number): V3 => [LEAD_X, 0.62 + 0.25 * Math.max(0, Math.sin(f * 0.2)), 0.75 * side(f + 5)];
const HITS: Hit[] = [[ECHO, 0.8], [RUIN, 0.9], [BURST_UP + 3, 0.9], [GULP + 4, 0.6], [WORSE2 + 6, 0.5], [ALARM, 0.8], [GO, 1.0], [HARBOUR + 26, 0.8], [LANDED, 0.5], [SASH, 0.5]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "a head on a sea of fog, and two arms that have nothing to do with it", why: "The strangest picture first: only his head is left, lit from below, and his own hands come out of the fog from the wrong side and grab his face.", ...HOOK, creep: 0.35 },
  { id: "hook~lost", who: "a tiny boat in the middle of nowhere", why: "Back, until there is only white: that is how lost he is.", join: { f: at(1, 3) + 4, n: 34 }, on: [0, 1.0, 0], size: 6.0, az: 22, el: 9, at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "hook~hands", who: "his hands: gone, back, gone again", why: "In again for the game he plays with them.", join: { f: at(1, 10) + 2, n: 38 }, on: [0, 1.22, 0.15], size: 2.1, az: -10, el: 2, at: [0, 0.1], lens: W, creep: 0.25 },
  { id: "hook~breath", who: "his cheeks, full of air", why: "Closer while he swallows the shout he was told not to shout.", join: { f: at(1, 19) - 4, n: 30 }, on: [0, 1.32, 0.05], size: 1.6, az: 4, el: 0, at: [0, 0.12], lens: N, blur: 1, creep: 0.25 },
  { id: "shout", who: "him, shouting anyway", why: "Out, because this one needs room.", join: { f: at(3) - 2, n: 18, ease: "lunge" }, on: (f) => add(face(f, 1.3), [0.35, 0, 0]), size: 3.1, az: 30, el: 1, at: [0, 0.1], lens: W },
  { id: "shout~ring", who: "the shout itself", why: "We ride along with it: out to the cliff, and straight back into his face.", join: { f: SHOUT + 4, n: 16 }, on: (f) => [lp(0.5, CLIFF_X - 0.9, sm(ringOut(f - 1))), 1.5, 0.1], size: 5.0, az: 14, el: 2, at: [0, 0.08], lens: W },
  { id: "shout~where", who: "him, with his hair blown back, pointing", why: "And he has found the cliff, all by himself.", join: { f: ECHO - 10, n: 15 }, on: (f) => face(f, 1.32), size: 2.7, az: -14, el: 0, at: [0.04, 0.1], lens: W, creep: 0.3 },
  { id: "clever", who: "him, tapping his clever head", why: "Close, for the last proud second he gets.", join: { f: at(4) - 8, n: 24 }, on: (f) => face(f, 1.42), size: 1.65, az: 10, el: 1, at: [0, 0.1], lens: N, blur: 1, creep: 0.3 },
  { id: "dive", who: "the party under his boat", why: "The camera sinks through the water in one move: what he did not know.", join: { f: at(5) - 4, n: 50 }, on: [0, PARTY_Y + 1.62, 0], size: 5.7, az: 0, el: 3, at: [0, 0.1], lens: W, creep: 0.25 },
  { id: "dive~toast", who: "the best man and his glass", why: "In to the big moment: the glass goes up.", join: { f: at(5, 9) - 2, n: 32 }, on: [0.16, PARTY_Y + 1.55, 0.35], size: 3.1, az: 12, el: 1, at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "dive~ruin", who: "everything breaking at once", why: "Back a step, for the shout that arrives from above.", join: { f: RUIN - 8, n: 18, ease: "lunge" }, on: [0.1, PARTY_Y + 1.8, 0.1], size: 4.7, az: -6, el: 2, at: [0, 0.1], lens: W },
  { id: "dive~stem", who: "the best man, holding what is left of his glass", why: "Close on the slow look up.", join: { f: at(5, 18) - 6, n: 18 }, on: [0.5, PARTY_Y + 1.52, 0.4], size: 2.1, az: 4, el: 0, at: [0, 0.12], lens: N },
  { id: "mind", who: "the best man, nose to nose with him", why: "A cut, as sudden as he is.", join: { cut: BURST_UP }, on: [0.27, 1.22, 0.45], size: 2.95, az: -12, el: 1, at: [0, 0.1], lens: W, creep: 0.35 },
  { id: "mind~all", who: "eleven more of them", why: "Back and up, while they come up one after the other all round him.", join: { f: POPUP - 2, n: 26 }, on: [0, 0.85, 0.1], size: 5.6, az: -4, el: 19, at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "mind~book", who: "him, with a little book", why: "Down to what he pulls out from under his seat.", join: { f: at(7, 3) - 4, n: 28 }, on: (f) => face(f, 1.18), size: 2.35, az: 10, el: 5, at: [0, 0.12], lens: N, creep: 0.55 },
  { id: "tie", who: "page one", why: "The page says it before he does it.", join: { f: at(8) - 8, n: 16 }, on: (f) => add(himAt(f), [0.0, 1.0, 0.42]), size: 1.5, az: 4, el: 7, at: [0, 0.2], lens: N },
  { id: "tie~flag", who: "him and the only flag he has", why: "Back, to see where the tie comes from: he tears down his own flag.", join: { f: at(8, 2) - 6, n: 18, ease: "lunge" }, on: (f) => add(himAt(f), [-0.22, 1.42, 0]), size: 2.9, az: 6, el: 2, at: [0, 0.1], lens: W, creep: 0.3 },
  { id: "sink", who: "him, holding his nose, on his way down", why: "He is invited, so he goes: off the boat, through the surface and all the way down, and the lens goes with him.", join: { f: PLUNGE - 5, n: 14 }, on: (f) => add(himAt(f), [0.05, 1.05, 0]), size: 4.3, az: 10, el: 3, at: [0, 0.06], lens: W },
  { id: "look", who: "the best man, looking him over", why: "Round to the one who judges it, from top to bottom.", join: { f: SUNK - 5, n: 15 }, on: U([0.3, 1.22, 0.42]), size: 2.95, az: -12, el: 0, at: [0, 0.1], lens: W, creep: 0.2 },
  { id: "look~hat", who: "him, now with a party hat", why: "In for the verdict: it lands on his head.", join: { f: at(9, 7) + 2, n: 16 }, on: (f) => face(f, 1.46), size: 1.95, az: 4, el: 0, at: [0, 0.06], lens: N, creep: 0.3 },
  { id: "gift", who: "page two", why: "A cut to the next page.", join: { cut: at(10) - 3 }, on: (f) => add(himAt(f), [0.0, 1.0, 0.42]), size: 1.5, az: -4, el: 7, at: [0, 0.2], lens: N, creep: 0.4 },
  { id: "gift~groom", who: "the groom, who loves presents", why: "Over the edge of the book, in comes the groom, full of hope.", join: { f: RISE - 4, n: 24 }, on: U([0.6, 1.22, 0.98]), size: 2.55, az: 8, el: 1, at: [0, 0.08], lens: N, creep: 0.4 },
  { id: "search", who: "everything he owns, floating away", why: "A cut to the panic: a duck, a boot, a bucket come out from under his shirt and drift off.", join: { cut: at(11) - 3 }, on: (f) => add(himAt(f), [0.05, 1.2, 0]), size: 3.3, az: -10, el: 5, at: [0, 0.08], lens: W, creep: 0.3 },
  { id: "search~compass", who: "the compass that knows the way home", why: "And the one thing that is left. It could not be clearer.", join: { f: at(11, 4) - 9, n: 18 }, on: (f) => add(himAt(f), [0.02, 1.03, 0.46]), size: 0.95, az: 2, el: 3, at: [0, 0.12], lens: N, creep: 0.4 },
  { id: "hand", who: "him, hugging it, and the groom, waiting", why: "A cut to the tug of war between them.", join: { cut: at(12) - 3 }, on: U([0.36, 1.2, 0.5]), size: 3.05, az: -10, el: 1, at: [0, 0.1], lens: W, creep: 0.35 },
  { id: "gulp", who: "the groom, opening wide", why: "Closer, and closer to a mouth that should not be opening.", join: { f: GULP - 16, n: 20 }, on: U([0.66, 1.2, 0.98]), size: 2.35, az: 6, el: 0, at: [0, 0.08], lens: N, creep: 0.1 },
  { id: "dance", who: "page three", why: "A cut to the last page.", join: { cut: at(14) - 3 }, on: (f) => add(himAt(f), [0.0, 1.0, 0.42]), size: 1.5, az: 4, el: 7, at: [0, 0.2], lens: N, creep: 0.3 },
  { id: "dance~shy", who: "him, dancing with two fingers' worth of courage", why: "Back, to a very small dance and two judges.", join: { f: at(14, 2) - 6, n: 20 }, on: U([0, 1.25, 0]), size: 3.3, az: 0, el: 3, at: [0, 0.1], lens: W, creep: 0.25 },
  { id: "dance~worse", who: "him, giving up all dignity", why: "Low and close as he lets go.", join: { f: WORSE1 - 4, n: 24 }, on: U([0, 1.28, 0]), size: 2.75, az: 14, el: -3, at: [0, 0.1], lens: W, creep: 0.3 },
  { id: "dance~ten", who: "two perfect scores", why: "Back out, for the points.", join: { f: TENS - 6, n: 20 }, on: U([0, 1.35, -0.2]), size: 3.6, az: -4, el: 2, at: [0, 0.12], lens: W },
  { id: "leap", who: "the whole party swimming rings round him", why: "Further back: this is love.", join: { f: LEAPS - 4, n: 26 }, on: U([0, 1.6, 0]), size: 5.3, az: 12, el: 9, at: [0, 0.08], lens: W, creep: 0.2 },
  { id: "cry", who: "the groom, a fountain", why: "A cut to the happiest face there is.", join: { cut: at(17) - 3 }, on: U([-0.5, 1.25, 0.9]), size: 2.6, az: 6, el: 0, at: [0, 0.1], lens: N, creep: 0.3 },
  { id: "cry~hug", who: "the best man and the boat", why: "Straight up to the other one, who has the boat in his arms from below and will not let go of it.", join: { f: at(17, 4) - 8, n: 26 }, on: [HUG[0] + 0.02, -0.14, 0.6], size: 3.1, az: 14, el: -13, at: [0, 0.14], lens: N, creep: 0.2 },
  { id: "cry~time", who: "the watch on his chain", why: "Down the chain to the one thing nobody is looking at.", join: { f: at(17, 11) - 6, n: 26 }, on: WATCH, size: 0.98, az: 12, el: 2, at: [0, 0.14], lens: N, creep: 0.4 },
  { id: "wedding", who: "three faces that remember", why: "A cut to the scream.", join: { cut: ALARM }, on: U([0, 1.25, 0.6]), size: 4.25, az: 0, el: -1, at: [0, 0.08], lens: W, creep: 1.0 },
  { id: "rope", who: "him, thrown back into his boat, twelve dolphins and one rope", why: "A cut to the surface: everybody comes out of it at once.", join: { cut: at(19) - 2 }, on: [0.5, 0.95, 0.1], size: 5.8, az: 12, el: 15, at: [0, 0.08], lens: W, creep: 0.3 },
  { id: "rope~fly", who: "him, hanging on like a flag", why: "Back to the end of the rope, where he is.", join: { f: GO - 3, n: 24, ease: "lunge" }, on: (f) => add(boatAt(f).p, [-1.4, 1.2, 0]), size: 4.9, az: 16, el: 2, at: [0, 0.1], lens: W, creep: 0.1 },
  { id: "cliffs", who: "him, and a cliff on each side", why: "A cut to the front: we see them come before he does.", join: { cut: at(20) - 2 }, on: (f) => add([0, 0, 0.45 * boatAt(f).p[2]], [0.1, 1.25, 0]), size: 5.0, az: 86, el: 5, at: [0, 0.1], lens: W, creep: 0.1 },
  { id: "click", who: "the dolphins, flat out", why: "A cut to the ones who are not worried at all.", join: { cut: at(21) - 2 }, on: (f) => add(lead(f), [-1.7, 0.0, 0]), size: 4.3, az: -10, el: 6, at: [0, 0.14], lens: W, creep: 0.3 },
  { id: "click~noise", who: "the groom's nose, making a noise", why: "Up to the front one, for how they do it.", join: { f: CLICK - 16, n: 28 }, on: (f) => add(lead(f), [0.3, 0.2, 0]), size: 3.6, az: 4, el: 4, at: [0, 0.14], lens: W, creep: 0.1 },
  { id: "click~echo", who: "the cliff that answers", why: "Ahead with the noise and back with the answer: the same trip as his shout.", join: { f: HEARD - 22, n: 20 }, on: (f) => add(lead(f), [lp(0.95, 0.1, sm((f - HEARD - 5) / 16)), 0.7, 0]), size: 5.8, az: 12, el: 3, at: [0, 0.14], lens: W, creep: 0.1 },
  { id: "yes", who: "him, understanding it", why: "A cut to the slowest thought of his life.", join: { cut: at(22) - 2 }, on: (f) => add(himAt(f), [0.02, 1.42, 0]), size: 1.95, az: 30, el: 0, at: [0, 0.08], lens: N, creep: 0.3 },
  { id: "yes~you", who: "him and the best man", why: "Back, to the one it is about, who suddenly has to look at the sky.", join: { f: at(22, 2) - 6, n: 26 }, on: (f) => add(boatAt(f).p, [0.4, 1.18, 0.45]), size: 3.2, az: 4, el: 1, at: [0, 0.1], lens: W, creep: 0.2 },
  { id: "burst", who: "a boat flying out of the fog", why: "A cut to sunshine.", join: { cut: HARBOUR }, on: (f) => add(boatAt(f).p, [0.3, 1.15, 0]), size: 6.6, az: 62, el: 3, at: [0, 0.08], lens: W },
  { id: "burst~side", who: "the boat, landing", why: "Alongside as it hits the water, so that the turn towards home never lets go of him.", join: { f: HARBOUR + 18, n: 22 }, on: (f) => add(boatAt(f).p, [0.2, 1.05, 0]), size: 6.4, az: 6, el: 5, at: [0, 0.06], lens: W },
  { id: "burst~home", who: "the harbour", why: "Round the boat as it slides in, until we see home.", join: { f: at(23, 9) - 2, n: 34 }, on: (f) => add(boatAt(f).p, [1.2, 1.9, -0.5]), size: 7.8, az: -58, el: 7, at: [0, 0.02], lens: W, creep: 0.1 },
  { id: "land", who: "him, kissing the pier", why: "A cut to solid ground.", join: { cut: HOP }, on: (f) => mix3([himAt(f)[0], DECK + 1.0, 0.1], [PX + 1.12, DECK + 0.8, 0.1], span(f, HOP + 6, UPAGAIN + 8, 14, 14)), size: 3.7, az: -20, el: 5, at: [0, 0.1], lens: W, creep: 0.25 },
  { id: "fix", who: "two dolphins, tidying him up", why: "Closer: hands off the ground, chin up, tie straight.", join: { f: at(25) - 8, n: 26 }, on: [PX + 0.38, DECK + 1.12, 0.1], size: 3.5, az: -8, el: 1, at: [0, 0.1], lens: W, creep: 0.3 },
  { id: "ocean", who: "everybody who lives in the sea", why: "A cut to what he sees.", join: { cut: at(26, 8) - 1 }, on: [PX - 4.2, 1.0, 1.4], size: 6.4, az: 62, el: 13, at: [0, 0.12], lens: W, creep: 0.5 },
  { id: "speech", who: "him, taking a deep breath", why: "The breath is so deep that he sucks the fog back in: it closes round him until only his head is left, and that is the first picture again.", join: { cut: SPEECH }, on: [PX + 0.35, DECK + 1.28, 0.12], size: 2.05, az: -30, el: -2, at: [0, 0.07], lens: W, creep: 0.6 },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), bust = (y = 1.4, w = 0.62, h = 0.85) => (f: number): Box => bx(add(himAt(f), [0, y, 0]), w, h), page = (f: number): Box => bx(add(himAt(f), [0, 0.92, 0.42]), 0.42, 0.5, 0.1);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bust(1.36, 0.7, 0.8), "hook~lost": bx([0, 0.9, 0], 2.7, 2.0), "hook~hands": bust(1.28, 0.9, 1.0), "hook~breath": bust(1.28, 0.62, 0.8), shout: bust(1.35, 0.8, 1.0), "shout~ring": (f) => bx([lp(0.5, CLIFF_X - 0.9, sm(ringOut(f - 1))), 1.45, 0.1], 0.9, 1.2), "shout~where": bust(1.35, 0.9, 1.0), clever: bust(1.42),
  dive: bx([0, PARTY_Y + 1.5, 0], 2.6, 2.4), "dive~toast": bx([0.16, PARTY_Y + 1.5, 0.35], 1.4, 1.6), "dive~ruin": bx([0.1, PARTY_Y + 1.6, 0.1], 2.1, 2.0), "dive~stem": bx([0.5, PARTY_Y + 1.55, 0.4], 0.8, 1.0), mind: bx([0.3, 1.2, 0.45], 1.15, 1.2), "mind~all": bx([0, 0.8, 0.1], 2.2, 1.8, 0.8), "mind~book": bust(1.12, 0.75, 1.1),
  tie: page, "tie~flag": (f) => bx(add(himAt(f), [-0.22, 1.3, 0]), 1.2, 1.1), sink: bust(1.05, 0.9, 1.7), look: bx(U([0.32, 1.35, 0.42]), 1.15, 1.2), "look~hat": bust(1.55, 0.7, 1.1), gift: page, "gift~groom": bx(U([0.72, 1.25, 0.98]), 0.9, 1.4), search: bust(1.2, 1.3, 1.7), "search~compass": (f) => bx(add(himAt(f), [0.02, 1.02, 0.46]), 0.4, 0.44, 0.1), hand: bx(U([0.36, 1.3, 0.5]), 1.2, 1.1), gulp: bx(U([0.74, 1.25, 0.98]), 0.85, 1.4), dance: page, "dance~shy": bust(1.1, 1.3, 1.7), "dance~worse": bust(1.15, 1.2, 1.6), "dance~ten": bx(U([0, 1.3, -0.2]), 1.6, 1.6), leap: bx(U([0, 1.6, 0]), 2.5, 2.4),
  cry: bx(U([-0.62, 1.25, 0.95]), 0.9, 1.4), "cry~hug": bx([HUG[0], -0.15, 0.6], 1.3, 1.1), "cry~time": bx(WATCH, 0.3, 0.36, 0.1), wedding: bx(U([0, 1.3, 0.6]), 1.5, 1.3), rope: bx([0.6, 0.7, 0.1], 2.1, 1.6), "rope~fly": (f) => bx(add(boatAt(f).p, [-1.45, 1.15, 0]), 2.2, 1.4), cliffs: (f) => bx(add(boatAt(f).p, [0, 1.1, 0]), 1.0, 1.8), click: (f) => bx(add(lead(f), [-1.7, 0.05, 0]), 1.8, 1.1), "click~noise": (f) => bx(add(lead(f), [0.8, 0.2, 0]), 1.6, 1.0), "click~echo": (f) => bx(add(lead(f), [lp(1.5, 0.1, sm((f - HEARD - 5) / 16)), 0.5, 0]), 1.8, 1.4),
  yes: bust(1.4, 0.7, 0.9), "yes~you": (f) => bx(add(boatAt(f).p, [0.45, 1.25, 0.45]), 1.3, 1.1), burst: (f) => bx(add(boatAt(f).p, [0, 0.9, 0]), 2.6, 1.9, 1.0), "burst~side": (f) => bx(add(boatAt(f).p, [0, 0.9, 0]), 2.7, 1.9, 0.6), "burst~home": (f) => bx(add(boatAt(f).p, [0.6, 1.4, 0]), 2.6, 2.4), land: (f) => bx(mix3([himAt(f)[0], DECK + 0.95, 0.1], [PX + 1.0, DECK + 0.4, 0.1], span(f, HOP + 6, UPAGAIN + 8, 14, 14)), 1.5, 1.2), fix: bx([PX + 0.36, DECK + 1.15, 0.1], 1.4, 1.2), ocean: bx([PX - 4.0, 0.9, 1.4], 2.6, 1.6), speech: bx([PX + 0.35, DECK + 1.25, 0.1], 0.75, 1.0),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
