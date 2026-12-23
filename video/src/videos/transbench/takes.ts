// TRANSBENCH story: "the stolen loaf", four joins of two moments each, 4 s per join. Same town, light and people throughout (the eggdrop set,
// imported untouched). Nothing here is a short: it exists to compare joins.
import { LENS } from "../../shared/framing";
import type { V3 } from "../../shared/render/direct";
import { CLOCK_Y, HERO_AT, TOP } from "../eggdrop/story";
import type { CaptionWord } from "../../shared/Captions";
import type { Clip } from "./join";

export const LEN = 120, SEAM = 58;
export const BAKER_AT: V3 = [-4.35, 0, 6.2], THIEF_AT = HERO_AT, MAYOR_AT: V3 = [3.2, 0, 6.6], HIDE_AT: V3 = [5.05, 0, 4.0];
/** the loaf in somebody's arms, relative to the feet: chest height, in front of the body */
export const HELD: V3 = [0, 0.87, 0.24];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const loafA = plus(BAKER_AT, HELD), loafB = plus(THIEF_AT, HELD), AZ_A = 7, AZ_B = -9; // the loaf is held square to each lens, so nothing turns at the join
const low = (p: V3): V3 => [p[0], p[1] - 0.025, p[2]];

// ---- 3: two people search, one behind the other; behind them, barrels ----
export const SEARCH = { f0: -20, f1: 112, v: 0.044, z: 6.25, zb: 5.75 };
export const mayorAt = (f: number): V3 => [2.35 + SEARCH.v * f, 0, SEARCH.z];
export const bakerAt3 = (f: number): V3 => [3.35 + SEARCH.v * f, 0, SEARCH.zb];
/** the thief comes up behind the barrels only while the mayor's coat covers them */
export const PEEK = { f0: 57, f1: 64 };

// ---- 4: the clock's rim and the cart's wheel are the same circle in the frame; the hand and the spokes turn at the same speed ----
export const WHEEL = { r: 0.5, tube: 0.05, y: 0.55, z: 9.4 }, ROLL = 0.052; // metres per frame
export const cartX = (f: number) => 3.4 + ROLL * (f - SEAM);
export const spin = (f: number) => (cartX(f) - cartX(SEAM)) / WHEEL.r; // radians
/** the minute hand: up to twelve, the strike, then the hours run */
export const minuteAt = (f: number) => { const tick = 18, go = 32, w = ROLL / WHEEL.r; if (f < tick) return -0.21 * (1 - Math.floor((f / tick) * 2) / 2); if (f < go) return 0; const n = SEAM - go, u = f - go; return f < SEAM ? (w * u * u) / (2 * n) : (w * n) / 2 + w * (f - SEAM); };
const RIM = 1.95, CLOCK_SIZE = 11.2;

export const CLIPS: Clip[] = [
  { id: "through", seam: SEAM, end: LEN,
    a: { id: "prize", who: "the baker and his loaf", why: "Meet the loaf: it is what everybody will chase.", on: [BAKER_AT[0], 1.3, BAKER_AT[2]], size: 2.0, az: AZ_A, el: 2, at: [0, 0.2], lens: LENS.normal, blur: 3, creep: 0.12 },
    b: { id: "roof", who: "the thief and the same loaf", why: "Follow the loaf, not the thief: we come out of it and find whose arms it is in.", on: [THIEF_AT[0], TOP + 1.3, THIEF_AT[2]], size: 2.0, az: AZ_B, el: 1, at: [0, 0.2], lens: LENS.normal, blur: 3, creep: 0.12 },
    join: { kind: "push", out: 11, in: 12, fillA: { on: low(loafA), size: 0.27, az: AZ_A }, fillB: { on: low(loafB), size: 0.27, az: AZ_B } } },
  { id: "whip", seam: SEAM, end: LEN,
    a: { id: "shout", who: "the mayor", why: "He sees him. The arm gives the direction.", on: [MAYOR_AT[0], 1.42, MAYOR_AT[2]], size: 2.0, az: -8, el: 1, at: [-0.1, 0.24], lens: LENS.normal, blur: 3, creep: 0.1 },
    b: { id: "caught", who: "the thief", why: "The lens goes where the finger points and stops dead on him.", on: [THIEF_AT[0], TOP + 1.42, THIEF_AT[2]], size: 1.75, az: 6, el: 2, at: [0, 0.24], lens: LENS.normal, blur: 4 },
    join: { kind: "whip", out: 7, in: 9, yaw: 62, pitch: 9 } },
  { id: "reveal", seam: 62, end: LEN,
    a: { id: "search", who: "the mayor and the baker", why: "We search with them, at their pace. The lens slows before they do, so they walk out of its picture.", on: (f) => [lp(2.85, HIDE_AT[0], sm((f + 4) / 62)), 1.18, 4.75], size: 4.5, az: 0, el: 1, at: [0, 0.2], lens: LENS.normal, blur: 2 },
    b: { id: "hidden", who: "the thief", why: "The coat that hid him uncovers him: we know, they don't. Then hold still.", on: [HIDE_AT[0], 1.3, HIDE_AT[2]], size: 2.0, az: 0, el: 1, at: [0, 0.22], lens: LENS.normal, blur: 3 },
    join: { kind: "cut" } },
  { id: "match", seam: SEAM, end: LEN,
    a: { id: "clock", who: "the clock", why: "Twelve: his time is up, and time runs.", on: [0, CLOCK_Y, 2.96], size: CLOCK_SIZE, az: 0, el: 0, at: [0, 0.16], lens: LENS.normal },
    b: { id: "wheel", who: "the thief and the cart", why: "The hours became the road: the dial is the wheel he gets away on.", on: (f) => [cartX(f) + 0.8 * sm((f - SEAM - 8) / 34), WHEEL.y + 0.62 * sm((f - SEAM - 8) / 34), WHEEL.z], size: ((WHEEL.r + WHEEL.tube) / RIM) * CLOCK_SIZE, az: 0, el: 0, at: [0, 0.16], lens: LENS.normal },
    join: { kind: "match", mix: 5 } },
];
/** the wheel shot widens to show who pulls the cart */
export const wheelSize = (f: number) => lp(((WHEEL.r + WHEEL.tube) / RIM) * CLOCK_SIZE, 4.4, sm((f - SEAM - 8) / 34));
/** the search shot closes in while they walk, so that the mayor passes near the lens just as he passes the barrels */
export const searchSize = (f: number) => lp(4.5, 2.9, sm((f - 4) / 52));
/** the reveal is one shot: what a viewer sees of clip 3 comes from `a` until the end, with this small push once he is uncovered */
export const REVEAL_PUSH = { f: 74, n: 34, size: 2.35 };

const say = (k: number, w: [string, number, number][]): CaptionWord[] => w.map(([t, a, b]) => [t, (k * LEN + a) / 30, (k * LEN + b) / 30]);
/** captions as in our shorts (no voice in this bench): they show whether a join and the words get in each other's way */
export const WORDS: CaptionWord[] = [
  ...say(0, [["This loaf", 6, 16], ["won", 16, 24], ["first prize.", 24, 42], ["By noon", 68, 80], ["it was", 80, 88], ["up here.", 88, 106]]),
  ...say(1, [["\"Stop!\"", 22, 38], ["\"Thief!\"", 40, 54], ["He", 72, 80], ["froze.", 80, 100]]),
  ...say(2, [["They", 4, 12], ["looked", 12, 22], ["in every", 22, 32], ["corner.", 32, 50], ["Almost.", 86, 106]]),
  ...say(3, [["The clock", 4, 14], ["struck", 14, 22], ["twelve,", 22, 40], ["and he", 70, 80], ["was gone.", 80, 102]]),
];
