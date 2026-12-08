// Timeline of "Why Winter Mornings Feel So Cold": one bedroom shared by the sock guy (left bed) and his roommate (right
// bed), on three winter nights and two cold dawns, plus the car-window analogy on a sunny street.
// The camera travels through the one continuous room (glides, push-ins, whip moves), with hard cuts only for jumps in
// time (RETENTION.md §4, 12-08: ≤ 1 hard cut per 3 s) and 8-frame crossfades at time-of-day / place changes.
// Lines (beats.ts from the voice's word times): L1 socks, L2 freezing window + roommate, L3 "Socks to cool down?",
// L4 three blankets + hoodie, L5 asleep in four minutes, L6 night two (hot water bottle, 2:00), L7 night three (heater to
// MAX, out cold), L8 5:00 alarm, the room bites like ice, L9 "Why is it colder in the morning?", L10 cutaway: the core
// cools, heat leaves through the feet, L11 vessels open wide + the car window, L12 blankets trap it, L13 coldest at
// dawn as the blanket comes off, L14 the roommate steals socks (the biggest motion) -> loops into the hook.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width;
// SUBJECTS is generated from the same table, so framing_check.mjs checks exactly what the camera does.
import { TOTAL, SEG, F } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

/** head-centre height of a standing adult card (toon.ts proportions); seated on a chair: 0.98 */
export const HY = 1.44;
export const HSIT = 0.98;
/** seated on a mattress (0.55 m) instead of a chair (0.46 m) */
export const BED_DY = 0.09;

// ---------------- the bedroom (origin; open-top set with a ceiling that casts no shadow) ----------------
export const ROOM = { x0: -5, x1: 5, z0: -3.6, z1: 9, h: 2.8 };
export const WIN = { x: 0, y0: 1.0, y1: 2.25, w: 1.2 };                // window in the back wall
export const MATT = 0.55;                                              // mattress top
export const HERO_BED = { x0: -3.1, x1: -1.0, z0: -3.55, z1: -2.6 };   // head end at x0 (left)
export const MATE_BED = { x0: 1.0, x1: 3.1, z0: -3.55, z1: -2.6 };     // head end at x1 (right)
export const HEATER = { x0: -0.38, x1: 0.38, z0: -3.52, z1: -3.22, h: 0.72 };
export const DIAL: V3 = [0.2, 0.47, -3.205];
export const NS_HERO = { x0: -3.65, x1: -3.15, z0: -3.55, z1: -3.05, h: 0.6 };
export const NS_MATE = { x0: 3.15, x1: 3.65, z0: -3.55, z1: -3.05, h: 0.6 };
export const ALARM: V3 = [-3.42, 0.6, -3.22];                          // alarm clock (card base)
export const STOPWATCH: V3 = [-3.33, 0.6, -3.16];
export const CLOCK2: V3 = [3.4, 0.6, -3.24];                            // digital clock (card base)
export const DRESSER = { x0: -4.95, x1: -3.85, z0: -3.55, z1: -3.0, h: 1.05 };
export const LABEL: V3 = [-4.4, 0.88, -2.975];                         // SOCKS – DO NOT TOUCH on the top drawer
export const BASKET: V3 = [-0.66, 0, -2.78];                           // laundry basket (KC peeks out)
export const SIGN_N: V3 = [2.05, 1.78, -3.585];                         // NIGHTS AWAKE over the roommate's bed
export const POSTER: V3 = [-2.05, 1.78, -3.585];                        // SLEEP CHAMP over the sock guy's bed
export const THERMO: V3 = [-3.22, 1.66, -3.52];                        // the core thermometer (cutaway card) on the wall above the nightstand

/** the sock guy sitting on the foot of his bed (frame 1), standing (dawn), lying asleep (feet at x, head left) */
export const HS: V3 = [-1.55, BED_DY, -2.42];
export const HERO_UP: V3 = [-1.6, 0, -2.15];
export const LIE = { feetX: -1.12, y: 0.8, z: -3.02, s: 0.86 };
export const HEAD_LIE: V3 = [-2.82, 0.82, -3.0];                       // head centre when lying
/** the roommate: on the foot of his bed (L2-L3), sitting up in bed under the pile (L4, L6, L12), at the heater (L7),
 *  standing in the cold (L9) */
export const ME: V3 = [1.5, BED_DY, -2.42];
export const MB: V3 = [2.5, BED_DY, -3.08];
export const MH: V3 = [0.62, 0, -2.75];
export const MS: V3 = [1.6, 0, -2.15];
/** the pile on the roommate's lap: three quilts drop one by one (L4) */
export const PILE = { x0: 1.85, x1: 3.05, z0: -3.5, z1: -2.52, base: MATT + 0.04, t: 0.11 };
export const QUILT_F = [F.three4 - 3, F.blankets4 - 2, F.blankets4 + 10];
/** soft quilts (shared/cloth.ts): group centres along x, and what is under them (local coords, z = 0 at the bed's middle) */
export const HQ_X = -1.86, MQ_X = 2.45;
export type Bump = { x: number; z: number; h: number; rx: number; rz: number };
export const BODY_BUMPS: Bump[] = [                                     // the sleeper: torso, hips, legs
  { x: -0.54, z: 0.05, h: 0.28, rx: 0.32, rz: 0.3 }, { x: -0.12, z: 0.05, h: 0.2, rx: 0.26, rz: 0.28 }, { x: 0.31, z: 0.05, h: 0.12, rx: 0.32, rz: 0.22 },
];
export const EMPTY_BUMPS: Bump[] = [{ x: -0.3, z: 0.1, h: 0.07, rx: 0.3, rz: 0.3 }, { x: 0.25, z: -0.15, h: 0.05, rx: 0.25, rz: 0.2 }];
export const THROWN_BUMPS: Bump[] = [{ x: 0, z: -0.3, h: 0.16, rx: 0.75, rz: 0.12 }];
export const LAP_BUMPS: Bump[] = [{ x: 0.05, z: 0, h: 0.15, rx: 0.34, rz: 0.3 }, { x: -0.42, z: 0.02, h: 0.08, rx: 0.32, rz: 0.18 }];

// ---------------- the street (car-window analogy), far off the map ----------------
export const CAR: V3 = [600, 0, 0];                                     // car centre on the road; drives along +x
export const DRIVER: V3 = [600.25, 0.3, 0.32];                          // seated card in the driver's seat (faces +z)
export const ROLL0 = F.rolling - 1;                                    // the window starts rolling down

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const CAR_F = F.rolling - 3;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(5), light: "night", sunAz: 52, sunEl: 34 },        // L1-L5 night one
  { id: 2, a: cut(5), b: cut(6), light: "night", sunAz: 48, sunEl: 34 },   // L6 night two
  { id: 3, a: cut(6), b: cut(7), light: "night", sunAz: 55, sunEl: 32 },   // L7 night three
  { id: 4, a: cut(7), b: cut(9), light: "cold", sunAz: 45, sunEl: 28 },    // L8-L9 5 a.m.
  { id: 5, a: cut(9), b: CAR_F, light: "night", sunAz: 50, sunEl: 34 },    // L10-L11a the cutaway
  { id: 6, a: CAR_F, b: cut(11), light: "day", sunAz: 55, sunEl: 36 },     // L11b the car window
  { id: 7, a: cut(11), b: cut(12), light: "night", sunAz: 50, sunEl: 34 }, // L12 blankets trap it
  { id: 8, a: cut(12), b: cut(13), light: "cold", sunAz: 45, sunEl: 28 },  // L13 coldest at dawn, blanket off
  { id: 9, a: cut(13), b: TOTAL, light: "night", sunAz: 52, sunEl: 34 },   // L14 he steals the socks
  { id: 10, a: TOTAL + 50, b: TOTAL + 200, light: "night", sunAz: 52, sunEl: 34 }, // Shorts cover still (never in the video)
];
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 5: 8, 6: 8, 8: 8, 9: 8 };
export const FLASH_AT = cut(1);

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const A = (i: number) => SHOTS[i - 1].a;
export const B = (i: number) => SHOTS[i - 1].b;
export const lightAt = (id: number, _f: number): Light => SHOTS[id - 1].light;

// ---------------- story timing ----------------
export const YANK = 2;                         // the sock is already being yanked on frame 1
export const SOCK_ON = F.socks1 + 6;           // first sock fully on
export const HOOD = F.hoodie - 1;              // the hood pops up
export const BOTTLE = F.bottle - 4;            // the hot water bottle appears in his arms
export const TURN0 = F.cranks - 2, TURN1 = F.max;           // the dial turns LOW -> MAX
export const RING = F.alarm - 3;               // the alarm starts ringing
export const JUMP = F.rings + 2;               // the sock guy leaps out of bed
export const FROST0 = F.bites - 4;             // frost and icicles grow
export const XRAY0 = F.see10 + 6;              // the cutaway fades in
export const COOL0 = F.core10, COOL1 = F.cool10 + 22;       // core glow shrinks / thermometer drops (night)
export const FLOW0 = F.dumps - 4;              // heat flows down the legs and out of the feet
export const WIDE0 = F.vessels - 4, WIDE1 = F.wide + 8;     // vessels open wide
export const DROP2 = F.coldest - 30, BOTTOM = F.coldest;    // dawn: the thermometer sinks to the bottom
export const YANKOFF = F.blanket13 + 2;        // the blanket is thrown off
export const OPEN = F.steals - 2;              // the drawer flies open; socks explode out
/** the roommate tiptoeing to the dresser (L14): x along -x, behind the foot of the sock guy's bed */
export const sneakAt = (f: number): V3 => { const u = clamp01((f - (SEG[13] - 4)) / 52); return [0.3 - 3.75 * smooth(u), 0, -2.2]; };
/** dial 0..1 */
export const dialK = (f: number) => smooth((f - TURN0) / (TURN1 - TURN0 + 2));

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** one camera setup: frame `box` seen from azimuth az (deg; 0 = from +z, 90 = from +x) with `lens`;
 *  rise = lens height above the box centre (m); creep rate per frame, optional punch-in at p0; orbit = degrees the
 *  camera swings round the box over the setup (keeps every hold moving) */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  /** glide into this setup over `dur` frames instead of cutting */
  dur?: number;
  /** blur at infinity (px at 1080 wide) */
  blur?: number;
  note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
const body = (p: V3, w = 0.9, h = 2.15): Box => bx([p[0], p[1] + h / 2, p[2]], w, h, 0.4);
/** head + shoulders of a person (CU); sit = seated card */
const headB = (p: V3, dy = 0, sit = false): Box => bx([p[0], p[1] + (sit ? HSIT : HY) - 0.1 + dy, p[2]], 0.62, 0.78, 0.3);
/** waist-up (MS) of one person */
const waist = (p: V3, sit = false): Box => bx([p[0], p[1] + (sit ? 0.82 : 1.25), p[2]], 0.95, sit ? 1.0 : 1.35, 0.4);
const LIE_HEAD = bx([HEAD_LIE[0] + 0.12, HEAD_LIE[1] + 0.05, HEAD_LIE[2]], 0.78, 0.62, 0.4);
const BED_WIDE = bx([-2.0, 0.78, -3.0], 2.35, 1.1, 1.0);
const PILE_MS = bx([2.45, 1.02, -3.0], 1.45, 1.5, 1.0);

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 the hook: pulling on a giant wool sock, both hands on the cuff, tug by tug; low lens, frost on the window behind
    // owner's note (draft 2): the sock is the subject; he is seen from the shoulders down, the lens at his shoulder height
    { f: 0, box: bx([-1.66, 0.38, -2.4], 0.34, 0.62, 0.15), az: 12, lens: LENS.portrait, fill: 0.86, fillH: 0.93, rise: 0.36, lift: 0.0, rate: 0.003, orbit: 3, blur: 10, note: "frame 1: shoulders down, pulling the sock on" },
    { f: F.wool - 14, dur: 20, box: bx([-1.7, 0.3, -2.38], 0.28, 0.46, 0.15), az: 6, lens: LENS.portrait, fill: 0.8, fillH: 0.9, rise: 0.42, lift: 0.0, rate: 0.003, orbit: 3, blur: 12, note: "the sock on his leg, from shoulder height" },
    { f: F.colder - 18, dur: 18, box: headB(HS, 0, true), az: 14, lens: LENS.portrait, rise: -0.1, rate: 0.004, p0: F.colder, punch: 0.009, blur: 12, note: "sock guy CU: grin, cold breath" },
    // L2 (after the white flash) the frozen window, then across the room to the roommate
    { f: cut(1), box: bx([0, 1.62, -3.55], 1.45, 1.45, 0.2), az: 0, lens: LENS.normal, rise: -0.25, lift: 0.04, rate: 0.006, orbit: 6, blur: 0, note: "the frosted window, snow outside" },
    { f: F.freezing + 2, dur: 28, box: waist(ME, true), az: -18, lens: LENS.normal, rise: -0.4, rate: 0.004, orbit: -6, blur: 9, note: "roommate MS on his bed, staring" },
    { f: F.lost - 14, dur: 18, box: headB(ME, 0, true), az: -12, lens: LENS.portrait, rise: -0.1, rate: 0.004, p0: F.lost, punch: 0.008, blur: 12, note: "roommate CU: finger at temple, ?" },
    // L3 "Socks to cool down? That's not how heat works!"
    { f: cut(2) - 8, dur: 18, box: waist(ME, true), az: -26, lens: LENS.normal, rise: -0.42, rate: 0.004, p0: F.socks3, punch: 0.006, roll: 0.04, blur: 9, note: "roommate laughs, points" },
    { f: F.heat3 - 12, dur: 20, box: bx([0, 0.85, -2.42], 3.6, 1.5, 0.6), az: 28, lens: LENS.wide, fill: 0.76, rise: -0.45, lift: 0.1, rate: 0.005, orbit: 3, blur: 2, note: "two-shot: HA HA vs the unbothered sock guy" },
    // L4 three blankets drop on him, the hood pops up, he sweats, wide awake
    { f: cut(3), box: PILE_MS, az: -14, lens: LENS.normal, rise: -0.35, rate: 0.006, orbit: -10, blur: 8, note: "three quilts drop on the roommate" },
    { f: F.hoodie - 14, dur: 18, box: headB(MB, 0, true), az: -10, lens: LENS.portrait, rate: 0.004, p0: F.hoodie, punch: 0.01, blur: 12, note: "the hood pops up" },
    { f: F.sweating - 14, dur: 24, box: headB(MB, 0, true), az: 22, lens: LENS.portrait, rate: 0.004, p0: F.awake4, punch: 0.009, roll: -0.04, blur: 13, note: "red, sweating, wide awake" },
    // L5 meanwhile: asleep in four minutes, snoring like a tractor (KC peeks from the laundry basket)
    { f: cut(4), box: BED_WIDE, az: 12, lens: LENS.normal, fill: 0.66, rise: -0.4, rate: 0.005, orbit: 8, blur: 4, note: "sock guy asleep, socks poking out; KC in the basket" },
    { f: F.four - 16, dur: 18, box: bx([STOPWATCH[0] + 0.05, STOPWATCH[1] + 0.13, STOPWATCH[2]], 0.46, 0.42, 0.2), az: 6, lens: LENS.portrait, rise: 0.05, lift: 0.08, rate: 0.004, orbit: 8, p0: F.four, punch: 0.009, blur: 12, note: "stopwatch: 4:00" },
    { f: F.snoring - 16, dur: 20, box: LIE_HEAD, az: 10, lens: LENS.portrait, rate: 0.004, orbit: 6, p0: F.tractor, punch: 0.011, blur: 12, note: "snoring like a tractor" },
  ],
  2: [
    // L6 night two: the counter flips to 2, the hot water bottle, 2:00
    { f: A(2), box: bx([2.25, 1.35, -3.25], 1.55, 1.75, 0.8), az: -12, lens: LENS.normal, rise: -0.5, rate: 0.007, orbit: -12, blur: 6, note: "NIGHTS AWAKE flips to 2" },
    { f: F.bottle - 18, dur: 22, box: PILE_MS, az: -22, lens: LENS.normal, rise: -0.35, rate: 0.004, orbit: 6, p0: F.bottle, punch: 0.006, blur: 8, note: "hugging the hot water bottle" },
    { f: F.awake6 - 14, dur: 18, box: headB(MB, 0, true), az: -14, lens: LENS.portrait, rate: 0.004, blur: 13, note: "roommate CU: still awake, glaring" },
    { f: F.two - 16, dur: 18, box: bx([CLOCK2[0], CLOCK2[1] + 0.09, CLOCK2[2]], 0.5, 0.36, 0.2), az: -6, lens: LENS.portrait, rise: 0.1, lift: 0.06, rate: 0.004, orbit: -8, p0: F.two, punch: 0.009, blur: 12, note: "2:00 on the clock" },
  ],
  3: [
    // L7 night three: the counter flips to 3, he cranks the heater to MAX, the sock guy is out cold first
    { f: A(3), box: bx([2.25, 1.35, -3.25], 1.55, 1.75, 0.8), az: -4, lens: LENS.normal, rise: -0.5, rate: 0.006, orbit: 8, blur: 6, note: "NIGHTS AWAKE flips to 3" },
    { f: F.cranks - 18, dur: 20, box: waist(MH), az: -16, lens: LENS.normal, rise: -0.6, rate: 0.004, orbit: -6, blur: 8, note: "roommate at the heater" },
    { f: F.max - 16, dur: 18, box: bx([0.06, 0.48, -3.2], 0.62, 0.5, 0.2), az: -4, lens: LENS.portrait, rise: 0.08, lift: 0.06, rate: 0.004, orbit: 6, p0: F.max, punch: 0.01, blur: 10, note: "the dial hits MAX, TOO HOT" },
    { f: F.out - 18, dur: 22, box: LIE_HEAD, az: 14, lens: LENS.portrait, rate: 0.004, orbit: 6, p0: F.cold7, punch: 0.008, blur: 12, note: "the sock guy, out cold" },
  ],
  4: [
    // L8 5:00: crane down the frosted window to the alarm clock; it rings, he leaps out, the room bites like ice;
    // L9 "Why is it colder in the morning?"
    { f: A(4), box: bx([-1.6, 1.55, -3.4], 1.2, 1.2, 0.3), az: 6, lens: LENS.normal, rise: 0.2, rate: 0.005, blur: 4, note: "dawn: frost on the window" },
    { f: A(4) + 6, dur: 26, box: bx([ALARM[0], ALARM[1] + 0.13, ALARM[2]], 0.44, 0.46, 0.2), az: 8, lens: LENS.portrait, rise: 0.1, lift: 0.06, rate: 0.004, orbit: 8, p0: F.rings, punch: 0.012, blur: 12, note: "the alarm clock rings at 5" },
    { f: JUMP - 12, dur: 18, box: waist(HERO_UP), az: 12, lens: LENS.normal, rise: -0.6, rate: 0.004, blur: 8, note: "sock guy leaps out, shivering" },
    { f: F.bites - 14, dur: 18, box: bx([0, 1.1, -3.4], 1.5, 2.1, 0.4), az: 0, lens: LENS.normal, rise: -0.5, lift: 0.08, rate: 0.005, orbit: 6, blur: 4, note: "frost + icicles grow over the window and heater" },
    { f: F.ice - 14, dur: 18, box: headB(HERO_UP), az: 14, lens: LENS.portrait, rate: 0.004, p0: F.ice, punch: 0.008, blur: 13, note: "sock guy CU: frozen, breath" },
    { f: cut(8), box: waist(MS), az: -18, lens: LENS.normal, rise: -0.6, rate: 0.005, orbit: -8, roll: -0.04, blur: 8, note: "roommate shouts at the ceiling" },
    { f: F.colder9 - 10, dur: 18, box: headB(MS), az: 10, lens: LENS.portrait, rate: 0.004, p0: F.morning9, punch: 0.01, blur: 13, note: "roommate CU: why?!" },
  ],
  5: [
    // L10 the cutaway: the core cools (thermometer drops), heat leaves through the feet; L11a the vessels open wide
    { f: A(5), box: BED_WIDE, az: 8, lens: LENS.normal, fill: 0.66, rise: -0.35, rate: 0.005, orbit: 8, blur: 3, note: "asleep; the inside view fades in" },
    { f: F.core10 - 16, dur: 20, box: bx([-2.95, 0.98, -3.0], 1.25, 1.05, 0.6), az: 10, lens: LENS.normal, rise: -0.1, rate: 0.004, orbit: 6, p0: F.cool10, punch: 0.007, blur: 8, note: "core glow shrinks, thermometer drops" },
    { f: F.dumps - 20, dur: 26, box: bx([-1.25, 0.86, -2.95], 0.8, 0.85, 0.5), az: 14, lens: LENS.portrait, rate: 0.004, p0: F.feet, punch: 0.009, blur: 11, note: "heat follows the legs out of the feet" },
    { f: cut(10) - 8, dur: 18, box: bx([-1.12, 0.9, -2.9], 0.55, 0.6, 0.3), az: 6, lens: LENS.portrait, rate: 0.005, orbit: 14, p0: F.wide, punch: 0.01, blur: 12, note: "inside the sock: vessels open wide" },
    { f: F.wide - 2, dur: 20, box: bx([-1.75, 0.85, -3.0], 1.6, 1.0, 0.8), az: 18, lens: LENS.normal, rise: -0.2, rate: 0.005, blur: 6, note: "heat waves pour off the socks" },
  ],
  6: [
    // L11b like rolling down a car window
    { f: A(6), box: bx([DRIVER[0] - 0.05, 1.28, 0.86], 1.0, 0.95, 0.4), az: 8, lens: LENS.normal, rise: -0.05, rate: 0.005, p0: F.window, punch: 0.008, blur: 6, note: "driver CU through the window, it rolls down" },
    { f: F.window - 12, dur: 18, box: bx([CAR[0], 0.9, CAR[2]], 4.3, 1.8, 2.0), az: 24, lens: LENS.wide, fill: 0.78, rise: -0.6, lift: 0.12, rate: 0.004, blur: 2, note: "the car on the sunny street, heat pours out" },
  ],
  7: [
    // L12 three blankets just trap it in
    { f: A(7), box: PILE_MS, az: -16, lens: LENS.normal, rise: -0.35, rate: 0.006, p0: F.trap, punch: 0.007, orbit: -10, blur: 8, note: "heat bounces back under the pile" },
    { f: F.trap - 8, dur: 18, box: headB(MB, 0, true), az: -8, lens: LENS.portrait, rate: 0.004, blur: 12, note: "roommate CU: boiling" },
  ],
  8: [
    // L13 by morning the core hits its coldest, right as the blanket comes off
    { f: A(8), box: bx([-3.0, 1.0, -3.0], 1.35, 1.1, 0.6), az: 10, lens: LENS.normal, rise: -0.15, rate: 0.005, orbit: 8, blur: 8, note: "dawn: asleep, the thermometer sinking" },
    { f: F.coldest - 18, dur: 18, box: bx([THERMO[0], THERMO[1], THERMO[2]], 0.32, 0.8, 0.2), az: 6, lens: LENS.portrait, rise: 0, lift: 0.0, rate: 0.005, orbit: 14, p0: F.coldest, punch: 0.005, blur: 10, note: "the thermometer hits the bottom" },
    { f: F.blanket13 - 18, dur: 18, box: bx([-2.0, 1.0, -2.85], 2.4, 1.6, 1.0), az: 12, lens: LENS.normal, fill: 0.74, rise: -0.5, rate: 0.005, blur: 4, note: "the blanket flies off" },
    { f: F.off - 6, dur: 18, box: headB(HERO_UP), az: 14, lens: LENS.portrait, rate: 0.004, p0: F.off + 4, punch: 0.008, blur: 13, note: "sock guy CU: frozen" },
  ],
  9: [
    // L14 the roommate tiptoes to the dresser, gulps, yanks the drawer: socks explode out (the biggest motion)
    { f: A(9), box: (f) => body(sneakAt(f), 1.1, 2.2), az: 6, lens: LENS.normal, rise: -0.6, rate: 0.003, blur: 4, note: "roommate tiptoes past the sleeping sock guy" },
    { f: F.swallows - 16, dur: 20, box: bx([-4.2, 1.15, -2.7], 0.95, 1.05, 0.6), az: 14, lens: LENS.normal, rise: -0.3, rate: 0.004, p0: F.pride, punch: 0.008, blur: 9, note: "gulp at SOCKS – DO NOT TOUCH" },
    { f: OPEN - 14, dur: 18, box: bx([-4.3, 1.05, -2.55], 1.7, 1.9, 1.0), az: 18, lens: LENS.normal, fill: 0.55, rise: -0.5, rate: 0.003, orbit: 10, p0: OPEN, punch: 0.007, blur: 3, note: "the drawer flies open: a sock explosion" },
  ],
  10: [
    { f: TOTAL + 50, box: bx([-1.5, 0.7, -2.38], 1.0, 1.32, 0.6), az: 18, lens: LENS.normal, fill: 0.66, rise: -0.5, lift: 0.08, rate: 0, blur: 5, note: "cover: pulling the sock on" },
  ],
};

// ---------------- setups -> camera ----------------
const dirOf = (az: number): V3 => [Math.sin((az * Math.PI) / 180), 0, Math.cos((az * Math.PI) / 180)];
const boxAt = (s: Setup, f: number) => (typeof s.box === "function" ? s.box(f) : s.box);
const fitCache = new Map<Setup, { pos: V3; look: V3; c0: V3 }>();
const setupCam = (s: Setup, f: number, end: number): Cam => {
  let fc = fitCache.get(s);
  if (!fc) {
    const b0 = boxAt(s, s.f);
    const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: s.fill ?? 0.6, fillH: s.fillH ?? 0.58, lift: s.lift ?? 0.18, rise: s.rise ?? 0.25 * b0.h });
    fc = { pos: r.pos, look: r.look, c0: b0.c };
    fitCache.set(s, fc);
  }
  const b = boxAt(s, f), off: V3 = [b.c[0] - fc.c0[0], b.c[1] - fc.c0[1], b.c[2] - fc.c0[2]];
  const k = pushK(f, s.f, s.rate ?? 0.0025) * (s.p0 !== undefined && s.punch ? pushK(f, s.p0, 0, s.punch, 30) : 1);
  const look = add(fc.look, off), pos0 = add(fc.pos, off);
  // slow orbit round the look point (degrees over the setup's life)
  let px = pos0[0] - look[0], pz = pos0[2] - look[2];
  if (s.orbit) {
    const u = clamp01((f - s.f) / Math.max(30, end - s.f)), a = ((s.orbit * Math.PI) / 180) * (u - 0.5);
    const c = Math.cos(a), sn = Math.sin(a), x2 = px * c + pz * sn, z2 = -px * sn + pz * c; px = x2; pz = z2;
  }
  const pos: V3 = [look[0] + px * k, look[1] + (pos0[1] - look[1]) * k, look[2] + pz * k];
  return { pos, look, fov: s.lens, roll: s.roll ?? 0 };
};
const run = (id: number, keys: Setup[], f: number) => {
  const endOf = (i: number) => (i + 1 < keys.length ? keys[i + 1].f : SHOTS[id - 1].b);
  let cur = setupCam(keys[0], f, endOf(0));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.dur ? mixCam(cur, setupCam(k, f, endOf(i)), glide((f - k.f) / k.dur)) : setupCam(k, f, endOf(i));
  }
  return cur;
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.socks1), 0.4], [T(F.colder), 0.4], [T(F.freezing), 0.4], [T(F.lost), 0.4], [T(F.socks3), 0.6],
  [T(F.works), 0.5], [T(QUILT_F[0] + 6), 0.6], [T(QUILT_F[1] + 6), 0.6], [T(QUILT_F[2] + 6), 0.7], [T(F.hoodie), 0.5], [T(F.awake4), 0.5],
  [T(F.four), 0.5], [T(F.snoring), 0.5], [T(F.tractor), 0.8], [T(F.tractor + 6), 0.5], [T(F.night2 + 4), 0.5], [T(F.bottle), 0.5], [T(F.two), 0.6],
  [T(F.night3 + 4), 0.5], [T(F.max), 0.7], [T(F.cold7), 0.5], [T(F.rings), 0.9], [T(F.rings + 8), 0.6], [T(JUMP), 0.6], [T(F.bites), 0.6], [T(F.ice), 0.6],
  [T(F.why), 0.6], [T(F.morning9), 0.7], [T(F.cool10), 0.4], [T(F.feet), 0.5], [T(F.wide), 0.5], [T(F.window), 0.5], [T(F.trap), 0.6],
  [T(F.coldest), 0.7], [T(YANKOFF), 0.8], [T(F.off), 0.7], [T(F.pride), 0.4], [T(OPEN), 1.0], [T(OPEN + 7), 0.7], [T(F.socks14), 0.8]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(id, SETUPS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- framing gate: one subject per camera setup (framing_check.mjs) ----------------
export type Subject = { shot: number; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
export const SUBJECTS: Subject[] = SHOTS.flatMap((s) => SETUPS[s.id].map((k, i, arr) => ({
  shot: s.id, a: i === 0 ? s.a : s.a + Math.ceil((Math.max(s.a, k.f + (k.dur ?? 0)) - s.a) / 3) * 3, b: i + 1 < arr.length ? Math.min(s.b, arr[i + 1].f) : s.b, box: k.box, note: k.note,
})).filter((x) => x.b > x.a));

// ---------------- lens ----------------
export const setupIdx = (id: number, f: number) => { const keys = SETUPS[id]; let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++; return i; };
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const s = shotAt(f), keys = SETUPS[s.id];
  return { cInf: keys[setupIdx(s.id, f)].blur ?? 8 };
};

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
export const COVER_F = TOTAL + 100;
