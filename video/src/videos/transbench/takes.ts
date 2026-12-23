// TRANSITION EXAMPLES: one small regression example per approved transition move (skill/DIRECTING.md), 4 s each, on the shared direction layer
// (shared/render/direct.ts). The town, light and materials come from the eggdrop set, imported untouched. Nothing here is a short.
import { LENS } from "../../shared/framing";
import { Scene, V3, Exposure, camera, shutter } from "../../shared/render/direct";
import { CLOCK_Y, HERO_AT, TOP } from "../eggdrop/story";
import type { CaptionWord } from "../../shared/Captions";

export const LEN = 120, CUT = 58;
export const BAKER_AT: V3 = [-4.35, 0, 6.2], THIEF_AT = HERO_AT, MAYOR_AT: V3 = [3.2, 0, 6.6], HIDE_AT: V3 = [4.65, 0, 4.9];
/** the loaf in somebody's arms, relative to the feet: chest height, in front of the body, square to each lens so that nothing turns at the join */
export const HELD: V3 = [0, 0.87, 0.24], AZ_A = 7, AZ_B = -9, AZ_C = 6;
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], low = (p: V3): V3 => [p[0], p[1] - 0.025, p[2]], c01 = (x: number) => Math.max(0, Math.min(1, x));
export const loafA = plus(BAKER_AT, HELD), loafB = plus(THIEF_AT, HELD);

// ---- reveal: two people hurry past the barrels, and the mayor's coat uncovers the thief ----
export const PACE = 0.06; // metres a frame
export const mayorAt = (f: number): V3 => [2.2 + PACE * f, 0, 6.2];
export const bakerAt3 = (f: number): V3 => [3.1 + PACE * f, 0, 6.0];
/** the lens keeps pace with them, then eases to a stop at the barrels: it never overtakes them */
const FREE = 22, EASE = 22, pace = (f: number) => { const u = c01((f - FREE) / EASE); return PACE * (Math.min(f, FREE) + EASE * (u - u * u * u + (u * u * u * u) / 2)); };
export const lensX = (f: number) => 2.65 + pace(f);
/** he stands up on the frame the coat hides him completely (checked with uncover()) */
export const STAND = 41;
export const MAYOR_SIZE = { half: 0.3, h: 1.98 }, THIEF_HEAD = { at: [HIDE_AT[0], 0, HIDE_AT[2]] as V3, half: 0.24 };

// ---- match: the clock's rim and the wheel's rim are one circle; twelve spokes for twelve hours ----
export const WHEEL = { r: 0.512, tube: 0.038, y: 0.55, z: 4.3 }, ROLL = 0.0535; // metres a frame
export const cartX = (f: number) => 1.6 + ROLL * (f - CUT);
/** radians since the join */
export const spin = (f: number) => (ROLL * (f - CUT)) / (WHEEL.r + WHEEL.tube);
const RUN = (Math.PI / 3 / (ROLL / (WHEEL.r + WHEEL.tube))) * 2; // the minute hand speeds up to the wheel's speed and stands on two o'clock at the join, so every spoke meets an hour mark
/** the minute hand: up to twelve, the strike, then the hours run */
export const minuteAt = (f: number) => { const go = CUT - RUN; return f < 16 ? -0.21 * (f < 8 ? 1 : 0.5) : f < go ? 0 : ((Math.PI / 3) * (f - go) ** 2) / RUN ** 2; };

const N = LENS.normal;
export const SCENES: Record<"through" | "whip" | "reveal" | "match", Scene> = {
  through: { a: 0, b: LEN, soft: true, shots: [
    { id: "prize", who: "the baker and his loaf", why: "Meet the loaf: it is what everybody will chase.", on: [BAKER_AT[0], 1.3, BAKER_AT[2]], size: 2.0, az: AZ_A, el: 2, at: [0, 0.2], lens: N, blur: 3, creep: 0.12 },
    { id: "roof", who: "the thief and the same loaf", why: "Follow the loaf, not the thief: we come out of it and find whose arms it is in.", on: [THIEF_AT[0], TOP + 1.3, THIEF_AT[2]], size: 2.0, az: AZ_B, el: 1, at: [0, 0.2], lens: N, blur: 3, creep: 0.1,
      join: { cut: CUT, via: { kind: "through", out: 11, in: 14, from: { on: low(loafA), size: 0.27, az: AZ_A }, to: { on: low(loafB), size: 0.27, az: AZ_B } } } }] },
  whip: { a: 0, b: LEN, soft: true, shots: [
    { id: "shout", who: "the mayor", why: "He sees him. The arm gives the direction.", on: [MAYOR_AT[0], 1.42, MAYOR_AT[2]], size: 2.0, az: -8, el: 1, at: [-0.1, 0.24], lens: N, blur: 3 },
    { id: "caught", who: "the thief", why: "The lens goes where the finger points and stops dead on him.", on: [THIEF_AT[0], TOP + 1.42, THIEF_AT[2]], size: 1.8, az: AZ_C, el: 2, at: [0, 0.24], lens: N, blur: 4, join: { cut: CUT, via: { kind: "whip", out: 7, in: 10, yaw: 62, pitch: 9 } } }] },
  reveal: { a: 0, b: LEN, soft: true, shots: [
    { id: "search", who: "the mayor and the baker", why: "We hurry along with them. The lens stops at the barrels; they don't.", on: (f) => [lensX(f), 1.2, 4.75], size: 4.25, az: 0, el: 1, at: [0, 0.1], lens: N, blur: 1 },
    { id: "hidden", who: "the thief", why: "The coat uncovers him: we know, they don't. Move in once they are gone, then hold still.", pass: "the mayor", on: [HIDE_AT[0], 1.3, HIDE_AT[2]], size: 2.1, az: 0, el: 1, at: [0, 0.2], lens: N, blur: 3, join: { f: 57, n: 26 } }] },
  match: { a: 0, b: LEN, soft: true, shots: [
    { id: "clock", who: "the clock", why: "Twelve: his time is up, and time runs.", on: [0, CLOCK_Y, 2.96], size: 11.2, az: 0, el: 0, at: [0, 0.16], lens: N },
    { id: "wheel", who: "the thief and the cart", why: "The hours became the road: the dial is the wheel he gets away on.", on: (f) => [cartX(f) + 0.85, 1.12, WHEEL.z], size: 4.3, az: 0, el: 1, at: [0, 0.12], lens: N,
      join: { cut: CUT, via: { kind: "match", out: 13, in: 26, from: { on: [0, CLOCK_Y, 2.88], r: 1.95 }, to: { on: (f) => [cartX(f), WHEEL.y, WHEEL.z], r: WHEEL.r + WHEEL.tube } } } }] },
};
export const NAMES = Object.keys(SCENES) as (keyof typeof SCENES)[];
export const camAt = (k: number, f: number) => camera(SCENES[NAMES[k]], f);
export const shutterAt = (f: number): Exposure[] => { const k = Math.min(NAMES.length - 1, Math.floor(f / LEN)); return shutter(SCENES[NAMES[k]], f - k * LEN).map((e) => ({ ...e, t: e.t + k * LEN })); };

const say = (k: number, w: [string, number, number][]): CaptionWord[] => w.map(([t, a, b]) => [t, (k * LEN + a) / 30, (k * LEN + b) / 30]);
/** captions as in our shorts (there is no voice here): they show whether a move and the words get in each other's way */
export const WORDS: CaptionWord[] = [
  ...say(0, [["This loaf", 6, 16], ["won", 16, 24], ["first prize.", 24, 38], ["By noon", 70, 80], ["it was", 80, 88], ["up here.", 88, 106]]),
  ...say(1, [["\"Stop!\"", 22, 34], ["\"Thief!\"", 36, 42], ["He", 72, 80], ["froze.", 80, 100]]),
  ...say(2, [["They", 2, 8], ["looked", 8, 16], ["in every", 16, 24], ["corner.", 24, 36], ["Almost.", 84, 104]]),
  ...say(3, [["The clock", 2, 10], ["struck", 10, 16], ["twelve,", 16, 32], ["and he", 74, 82], ["was gone.", 82, 102]]),
];
