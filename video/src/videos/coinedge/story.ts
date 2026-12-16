// Timeline of "Why He Wrote on the Edge of Every Coin". Places (far apart on the map, all in metres):
//   ALLEY  (x -200)  a moonlit back alley: the thief at a barrel, shaving a big silver coin with tiny shears (L1), the same
//                    corner by day (L10, L13)
//   STREET (x 0)     the cobbled square: the TOWN MINT with its steps and sentry boxes, the bakery front and the flower
//                    stall at x 9..12 (the mayor L3, the night watch L7, the shopkeepers L13, the way out L15)
//   BAKERY (x 200)   the baker's counter with the brass scale (L2, L10-L11, L14-L15)
//   MINT   (x 400)   the coin hall: the red screw press, the bench, the edging machine with its crank wheel, the calendar
//   MACRO  (x 600)   giant coins on plinths (the reveal) and the torn ticket; DIE (x 700) the edging wheel at work
//   MODERN (x 800)   today: a hand flips a ridged coin in front of a city street
// The coin is the hero prop (coin.ts): 3D, with real ridges and letters on its rim, and cuts that really remove metal.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
// LOOP: the last frames put the flipped coin exactly where the thief's coin sits in frame 0 (same size, same angle).
import { TOTAL, SEG, F, BAKER_Q, MAYOR_Q, EASY_Q, KID_Q, NOBODY_Q } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
import { moveAt } from "../../shared/actor/acting";
export { TOTAL, SEG, F, BAKER_Q, MAYOR_Q, EASY_Q, KID_Q, NOBODY_Q };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));

// ---------------- people: head-centre heights (m) of each build, standing ----------------
export const HY = { thief: 1.326, baker: 1.42, mayor: 1.42, minter: 1.447, kid: 1.065, guard: 1.438, lady: 1.438 };

// ---------------- ALLEY ----------------
export const AX = -200;
export const THIEF_A: V3 = [AX, 0, 0];
export const BARREL = { c: [AX + 0.05, 0, 0.66] as V3, r: 0.37, top: 0.64 };
/** the coin he works on, held in front of his chest; the shears bite its upper right edge */
export const WORK: V3 = [AX - 0.04, 0.88, 0.36];
export const WORK_R = 0.17, WORK_T = 0.056, WORK_YAW = -0.5;
export const BITE: V3 = [WORK[0] + 0.125, WORK[1] + 0.07, WORK[2] + 0.02];
export const HEAP: V3 = [AX + 0.22, BARREL.top, 0.6];
export const ROW: { at: V3; r: number }[] = [0.088, 0.073, 0.058, 0.043].map((r, i) => ({ r, at: [AX - 0.2 + [0, 0.185, 0.335, 0.455][i] * 0.8, BARREL.top, 0.83 - 0.02 * i] }));

// ---------------- BAKERY ----------------
export const BX = 200;
export const COUNTER = { x0: BX - 1.8, x1: BX + 0.64, z0: 0.3, z1: 0.86, top: 0.92 };
export const SCALE: V3 = [BX - 1.25, COUNTER.top, 0.56];
export const BAKER_S: V3 = [BX - 0.87, 0, -0.22];          // beside the scale, so the beam never crosses his mouth (L2)
export const BAKER_C: V3 = [BX + 0.1, 0, -0.15];           // behind the counter's end (the selling spot)
/** behind the counter in L14-L15: a step back from the sack */
export const BAKER_16: V3 = [BX - 0.08, 0, -0.15];
export const CUST: V3 = [BX + 0.94, 0, 0.3];               // the customer's side
export const SPOT: V3 = [BX + 0.24, COUNTER.top, 0.6];     // where coins are put down
export const BUN: V3 = [BX - 0.58, COUNTER.top, 0.58];     // the bun on its little stand

// ---------------- MINT ----------------
export const MX = 400;
export const MAYOR_M: V3 = [MX - 0.62, 0, 0.3], MINTER_M: V3 = [MX + 0.42, 0, -0.1], KID_M: V3 = [MX + 1.35, 0, 0.25];
export const BENCH = { x0: MX + 2.1, x1: MX + 3.5, z0: -0.35, z1: 0.3, top: 0.86 };
export const PILE: V3 = [MX + 2.8, BENCH.top, 0.02];
export const MINTER_B: V3 = [MX + 2.8, 0, -0.72];
export const CAL: V3 = [MX - 1.3, 1.62, -2.93];
export const WHEEL: V3 = [MX - 1.72, 1.0, -0.12], WHEEL_R = 0.27;
export const KID_W: V3 = [MX - 1.3, 0, -0.2];
/** the coin lying on the edging machine */
export const ONMACH: V3 = [MX - 2.12, 1.165, -0.1];
export const LAUGH_G: V3 = [MX - 0.28, 0, -0.25];

// ---------------- STREET ----------------
export const MINT_Z = -4;
/** the moon over the alley / the square */
export const MOON_A: V3 = [AX + 2.32, 7.3, -24], MOON_S: V3 = [-36.8, 45, -80];
export const DOORB: V3 = [9.5, 0, -3.2];                   // the bakery's front door
export const BAKER_D: V3 = [9.5, 0, -2.45], LADY_D: V3 = [10.75, 0, -2.2];

// ---------------- MACRO / DIE / MODERN ----------------
export const GX = 600, GR = 0.62, GT = 0.27, GTILT = -Math.PI / 2 + 0.36;
export const GPLAIN: V3 = [GX - 0.85, 1.02, 0], GEDGE: V3 = [GX + 0.85, 1.02, 0], TICKET: V3 = [GX + 2.65, 1.2, 0.02];
export const DX = 700, DR = 0.8, DT = 0.32;
export const DCOIN: V3 = [DX, 0.78, 0], DWHEEL: V3 = [DX - DR - 0.43, 0.78, 0.0], DWHEEL_R = 0.45;
export const CX = 800;
export const FHAND: V3 = [CX, 0.62, 0];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type Where = "ALLEY" | "BAKERY" | "STREET" | "MINT" | "MACRO" | "DIE" | "MODERN";
export type ShotDef = { id: number; a: number; b: number; light: Light; at: Where; sunAz?: number; sunEl?: number };
const seg = (i: number) => SEG[i] - 3;
const T0: [number, Light, Where, number, number][] = [
  [0, "night", "ALLEY", -62, 40],                 // 1  L1 the thief shaves the coin
  [seg(1), "day", "BAKERY", 55, 40],              // 2  L2 the baker yells at his scale
  [seg(2), "day", "STREET", 58, 38],              // 3  L3a the mayor marches into the mint
  [F.fix - 9, "day", "MINT", 55, 40],             // 4  L3b-L6
  [seg(6), "night", "STREET", 60, 42],            // 5  L7 the night watch, the thief behind them
  [seg(7), "day", "MINT", 50, 34],                // 6  L8-L9a the shaved pile, one day left, the crank
  [F.tiny + 8, "day", "DIE", 55, 46],             // 7  L9b lines and letters rolled into the rim
  [F.around - 3, "day", "MINT", 55, 38],          // 8  L9c all around every rim
  [seg(9), "day", "ALLEY", -58, 44],              // 9  L10a the thief shaves one
  [F.and_5 - 3, "day", "BAKERY", 55, 40],         // 10 L10b-L11
  [seg(11), "day", "MINT", 55, 40],               // 11 L12a the kid with the two coins
  [F.hides - 5, "day", "MACRO", 50, 46],          // 12 L12b the two cuts
  [seg(12), "day", "ALLEY", -58, 44],             // 13 L13a shave off one sliver
  [F.and_7 - 3, "day", "MACRO", 50, 46],          // 14 L13b the lines are gone; the bitten cookie
  [seg(13), "day", "BAKERY", 55, 40],             // 15 L14a the sack, the bun, the dust
  [F.baker_3 + 4, "day", "STREET", 52, 42],      // 16 L14b swept out of the door
  [seg(14), "day", "MINT", 55, 40],               // 17 L15 the broom for the master, the top hat for the kid
  [F.thats + 1, "day", "MODERN", 55, 44],             // 18 L16 today
];
export const SHOTS: ShotDef[] = T0.map(([a, light, at, sunAz, sunEl], i) => ({ id: i + 1, a, b: i + 1 < T0.length ? T0[i + 1][0] : TOTAL, light, at, sunAz, sunEl }));
SHOTS.push({ id: SHOTS.length + 1, a: TOTAL + 50, b: TOTAL + 200, light: "night", at: "ALLEY", sunAz: -62, sunEl: 40 }); // cover still
export const COVER_ID = SHOTS.length;
/** crossfade lengths (frames) at each place change */
export const XFADE: Record<number, number> = Object.fromEntries(SHOTS.slice(1, -1).map((s) => [s.id, 8]));
XFADE[13] = 6; XFADE[14] = 6; XFADE[7] = 6; XFADE[8] = 6; XFADE[16] = 6;
export const FLASH_AT = -100;
export const placeOf = (id: number): Where => SHOTS[id - 1].at;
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
export const COVER_F = TOTAL + 100, COVER_STAGE = 12;

// ---------------- story timing ----------------
/** the shears: one snip every SNIP frames while he works */
export const SNIP = 13;
export const snipAt = (f: number) => { const u = ((f % SNIP) + SNIP) % SNIP / SNIP; return u < 0.62 ? smooth(u / 0.62) : 1 - smooth((u - 0.62) / 0.2); };
/** L2: the coin lands on the pan; the beam settles on the weight's side (the coin is too light) */
export const DROP2 = seg(1) + 12;
export const beamAt = (f: number) => { // + = the coin's pan (screen right) goes down
  if (f < DROP2) return -0.2;
  const t = (f - DROP2) / FPS; return Math.max(-0.23, -0.17 + 0.2 * Math.exp(-t * 2.6) * Math.cos(t * 13) * Math.min(1, t * 8));
};
/** L4: the guards stomp in from both sides */
export const guardIn = (sd: number) => moveAt([MX + sd * 1.2, 0, -0.5], [MX + sd * 0.44, 0, -0.5], GUARD_IN - 6, GUARD_IN + 12);
export const mayorWalk = moveAt([-2.35, 0, -1.5], [-0.3, 0, -3.15], seg(2) - 6, F.fix - 4);
export const THUD = F.coins_2 - 1;                           // L4 the fat coin lands
export const GUARD_IN = F.more - 4;
/** L7: the watch walks on at a steady pace; the second guard and the thief keep their distance */
export const NIGHT0 = seg(6) - 30, NIGHT1 = seg(7) + 30;
const march = (x: number) => moveAt([x, 0, -1.35], [x + 1.15 * (NIGHT1 - NIGHT0) / FPS, 0, -1.35], NIGHT0, NIGHT1, 0.02);
export const g1At = march(-5.5), g2At = march(-6.32), tip0 = march(-7.45);
/** he creeps up until his shears reach the rear guard's coat */
export const CREEP0 = F.right - 14, CREEP1 = F.them - 5;
export const tipAt = (f: number): V3 => { const p = tip0(f); return [p[0] + 0.49 * ramp(f, CREEP0, CREEP1), p[1], p[2]]; };
/** L7: the four snips, and the four silver buttons sewn down the back of the rear guard's coat (offset from him) */
export const SNIPS = [F.them + 2, F.off - 6, F.their + 1, F.buttons + 3];
export const BTN: V3[] = [[-0.045, 1.0, 0.05], [-0.06, 0.9, 0.05], [-0.065, 0.8, 0.05], [-0.055, 0.7, 0.05]];
/** L8 */
export const FLIP_CAL = F.one - 2;                          // the calendar page goes
export const CRANK0 = F.kid_2 - 8;
export const crankAt = (f: number) => Math.max(0, f - CRANK0) * 0.17;
/** L9 the die: the coin's turn (radians) */
export const dieTurn = (f: number) => 0.35 + Math.max(0, f - A(7) + 6) * 0.07;
/** L10-L11 */
export const strollIn = moveAt([BX + 2.5, 0, 0.42], CUST, A(10) - 10, F.buy + 4);
export const PUT10 = F.bread - 2, PICK11 = F.baker_2 - 4, SLIDE11 = F.slides;
/** L12-L13: the cuts on the giant coins */
export const CUT_P = F.cut - 6, CUT_E = F.pattern + 4;
export const BITE_AT = F.bite;
/** L14-L15 */
export const SACK = F.sack + 1, PULL = F.one_4 - 2, WANT = F.coins_4, POUR0 = F.silver_2 - 10, POUR1 = F.and_8 + 4, SWISH = F.baker_3 + 4, OUT = A(16) + 3;
/** the glass cover over the bun: how high it hangs above the stand (m) */
export const coverY = (f: number) => (f < PULL - 12 ? 0.34 : 0.34 * (1 - smooth((f - PULL + 8) / 8)));
/** the silver dust heaps: on the barrel (L1, L10, L13) and on the bakery counter (L15) */
export const HEAP_B: V3 = [BX + 0.46, COUNTER.top, 0.6];
export const heapK = (id: number, f: number) => (id === 1 || id > 18 ? 0.45 + 0.55 * ramp(f, 0, F.smaller + 10) : id === 15 ? ramp(f, POUR0 + 4, POUR1) : 0.8);
/** L15: the broom changes hands; the top hat lands */
export const GIVE0 = F.hands - 3, GIVE1 = F.broom - 18, HAT = F.top - 3, KID_IN = F.broom + 4;
export const MAYOR_P: V3 = [MX - 0.5, 0, 0.15], MINTER_P: V3 = [MX + 0.5, 0, 0.1], KID_P: V3 = [MX + 0.1, 0, 0.45], MINTER_S: V3 = [MX + 0.86, 0, -0.55];
/** L16 the flip */
export const FLIP = F.thats + 8;
export const flipCoin = (f: number): { at: V3; yaw: number; pitch: number; spin: number } => {
  const x = f - FLIP, up = 1 - (1 - clamp01(x / 46)) ** 2.4, end = ramp(f, TOTAL - 16, TOTAL - 3);
  const y = FHAND[1] + 0.535 + 0.5 * up - 0.04 * ramp(f, FLIP + 46, TOTAL);
  // two and a half fast turns that slow down to the rim-on view, then it settles at frame 0's angle
  const near = ramp(f, F.still - 14, F.still + 2) * (1 - end), show = -1.2 + 0.2 * Math.sin((f - F.still) / 16);
  return { at: [CX - 0.02 - 0.1 * near, y, 0.1 + 0.55 * near], yaw: x < 0 ? 0.2 : (show + (WORK_YAW - show) * end), pitch: x < 0 ? -1.35 : -1.35 + (1.35 - 0.12 + 6 * Math.PI) * easeOut(x / 52), spin: x < 0 ? 0 : 0.06 * x * (1 - end) };
};
/** KC cameo: his face struck on one coin of the shaved pile */
export const KC0 = A(6), KC1 = A(6) + 38;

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

/** one camera setup: frame `box` seen from azimuth az (deg; 0 = from +z, 90 = from +x) with `lens`; rise = lens height
 *  above the box centre (m); creep rate per frame, optional punch-in at p0; orbit = degrees the camera swings round the
 *  box over the setup; cam = an explicit camera (the loop's last frames) */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  fixed?: { pos: V3; look: V3 }; cam?: () => Cam;
  /** glide into this setup over `dur` frames instead of cutting */
  dur?: number;
  /** blur at infinity (px at 1080 wide) */
  blur?: number;
  /** keep the lens at the fitted height (skip the low-camera rule, RETENTION.md §4e) */
  keepHeight?: boolean;
  note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
const N = LENS.normal, P = LENS.portrait;
/** head and shoulders of somebody standing at p */
const faceB = (p: V3, hy: number, w = 0.74, h = 0.82): Box => bx([p[0], p[1] + hy - 0.02, p[2]], w, h, 0.2);
/** waist-up */
const bust = (p: V3, hy: number, w = 1.0, h = 1.0, dx = 0): Box => bx([p[0] + dx, p[1] + hy - 0.14, p[2]], w, h, 0.3);
const face = (f: number, p: V3, hy: number, az: number, o: Partial<Setup> = {}): Setup => ({ f, box: faceB(p, hy), az, lens: P, fill: 0.9, fillH: 0.62, rise: 0.04, lift: 0.14, rate: 0.0022, blur: 7, keepHeight: true, ...o });

export const SETUPS: Record<number, Setup[]> = {
  1: [
    { f: 0, box: bx([AX + 0.07, 1.14, 0.2], 0.86, 1.02, 0.3), az: 6, lens: P, fill: 0.95, fillH: 0.66, rise: 0.06, lift: 0.1, rate: 0.0026, orbit: 3, keepHeight: true, note: "frame 1: the thief shaving a silver coin" },
    { f: F.making - 8, dur: 26, box: bx([AX + 0.05, 1.08, 0.45], 0.9, 1.1, 0.4), az: 12, lens: P, fill: 0.95, fillH: 0.78, rise: 0.22, lift: 0.0, rate: 0.003, orbit: 8, keepHeight: true, note: "the money smaller: the coins shrink, the dust heap grows" },
  ],
  2: [
    { f: A(2) - 6, box: bx([SCALE[0] + 0.2, 1.33, 0.1], 1.02, 0.98, 0.4), az: 4, lens: P, fill: 0.97, fillH: 0.74, rise: 0.12, lift: 0.1, rate: 0.003, keepHeight: true, note: "the coin drops on the scale: too light" },
    { f: F.coins + 5, dur: 18, box: bx([BAKER_S[0] - 0.02, 1.44, BAKER_S[2]], 0.74, 0.8, 0.2), az: 6, lens: P, fill: 0.95, fillH: 0.66, rise: 0.06, lift: 0.14, rate: 0.003, p0: F.yesterday, punch: 0.005, keepHeight: true, note: "close on the baker shouting" },
    { f: F.and - 4, box: bx([BX + 0.52, 1.3, 0.1], 1.24, 0.92, 0.3), az: 24, lens: N, fill: 0.95, rise: 0.06, lift: 0.04, rate: 0.003, orbit: -12, keepHeight: true, note: "nobody trusts the money: he waves her coin away" },
  ],
  3: [
    { f: A(3) - 6, box: (f) => { const p = mayorWalk(f); return bx([p[0] + 0.06, 1.1, p[2]], 0.94, 2.16, 0.4); }, az: 16, lens: N, fill: 0.9, fillH: 0.8, lift: -0.06, rate: 0.002, orbit: -14, note: "the mayor marches into the mint" },
  ],
  4: [
    { f: A(4) - 6, box: bx([MAYOR_M[0] + 0.09, 1.44, MAYOR_M[2]], 0.86, 1.0, 0.2), az: 10, lens: P, fill: 0.95, fillH: 0.7, rise: -0.05, lift: 0.06, rate: 0.003, orbit: 6, keepHeight: true, note: "Fix it in a week" },
    { f: F.or - 4, dur: 16, box: bx([MX - 0.08, 1.35, 0.1], 1.34, 1.1, 0.3), az: -26, lens: N, fill: 0.95, fillH: 0.7, rise: 0.02, lift: 0.02, rate: 0.003, p0: F.down, punch: 0.006, orbit: 8, keepHeight: true, note: "or I shut you down!" },
    { f: SEG[3] - 4, dur: 18, box: bust(MINTER_M, HY.minter, 1.02, 1.14), az: 12, lens: N, fill: 0.9, fillH: 0.7, rise: -0.1, keepHeight: true, lift: 0.04, rate: 0.003, orbit: 12, note: "the proud master minter puffs up" },
    face(F.easy - 9, MINTER_M, HY.minter, 4, { dur: 24, box: bust(MINTER_M, HY.minter, 0.84, 0.92, 0.03), note: "Easy!" }),
    { f: F.thicker - 4, box: bx([PILE[0], BENCH.top + 0.1, PILE[2] + 0.08], 0.56, 0.24, 0.2), az: -14, lens: N, fill: 0.94, rise: 0.3, lift: 0.0, rate: 0.004, p0: THUD, punch: 0.006, orbit: 8, keepHeight: true, note: "thicker coins" },
    { f: GUARD_IN, box: bx([MX, 1.28, -0.5], 1.5, 1.5, 0.2), az: -6, lens: N, fill: 0.97, fillH: 0.78, rise: -0.15, keepHeight: true, lift: 0.0, rate: 0.003, orbit: 8, note: "and more guards" },
    { f: SEG[4] - 7, dur: 20, box: bx([KID_M[0] + 0.06, 0.74, KID_M[2]], 0.86, 1.4, 0.3), az: 14, lens: N, fill: 0.92, fillH: 0.78, rise: -0.1, lift: -0.04, rate: 0.0028, orbit: -12, keepHeight: true, note: "his apprentice, the kid who sweeps the floor" },
    face(F.says - 8, KID_M, HY.kid, -6, { dur: 30, box: bx([KID_M[0] + 0.11, 1.02, KID_M[2] + 0.05], 0.78, 0.84, 0.2), blur: 0, note: "Let's write on the edge" }),
    { f: F.edge - 14, dur: 24, box: bx([KID_M[0] + 0.1, 1.04, KID_M[2] + 0.08], 0.8, 0.7, 0.1), az: -8, lens: P, fill: 0.95, rise: 0.04, lift: 0.1, rate: 0.003, keepHeight: true, note: "the edge: he turns the plain rim to us" },
    { f: SEG[5] - 4, dur: 24, box: bx([MX + 0.08, 1.3, -0.15], 1.28, 1.08, 0.2), az: 18, lens: N, fill: 0.95, fillH: 0.7, rise: -0.02, lift: 0.04, rate: 0.003, orbit: -12, keepHeight: true, note: "the whole mint cracks up" },
    face(F.nobody_2 - 12, MINTER_M, HY.minter, 8, { dur: 28, box: bust(MINTER_M, HY.minter, 0.84, 0.92, 0.03), p0: F.edge_2 - 4, punch: 0.004, note: "Nobody looks at the edge!" }),
  ],
  5: [
    { f: A(5) - 6, box: (f) => { const a = g1At(f), b = g2At(f); return bx([(a[0] + b[0]) / 2 + 0.05, 1.12, a[2]], 1.5, 2.16, 0.2); }, az: 14, lens: N, fill: 0.95, fillH: 0.8, lift: -0.06, rate: 0.001, orbit: 10, note: "the guards march out with lanterns" },
    { f: F.and_3 - 3, dur: 28, box: (f) => { const p = tipAt(f), g = g2At(f); return bx([(p[0] + g[0]) / 2, 0.98, p[2]], 1.5, 1.86, 0.3); }, az: 8, lens: N, fill: 0.95, fillH: 0.78, lift: -0.04, rate: 0.002, orbit: -6, note: "the thief tiptoes right behind them" },
    { f: F.right, dur: 24, box: (f) => { const p = tipAt(f), g = g2At(f); return bx([(p[0] + g[0]) / 2 + 0.05, 1.0, p[2]], 1.24, 1.5, 0.3); }, az: 4, lens: P, fill: 0.98, fillH: 0.8, rise: 0.0, lift: 0.04, rate: 0.0015, keepHeight: true, note: "snip, snip, snip: the buttons come off, the guard marches on" },
  ],
  6: [
    { f: A(6) - 6, box: bx([PILE[0], BENCH.top + 0.3, PILE[2] - 0.1], 0.86, 0.9, 0.3), az: -8, lens: N, fill: 0.95, fillH: 0.72, rise: 0.18, lift: 0.2, rate: 0.004, orbit: 10, keepHeight: true, note: "the shaved pile (KC's coin)" },
    face(F.are - 4, MINTER_B, HY.minter, 6, { dur: 18, box: bx([MINTER_B[0], 1.3, MINTER_B[2] + 0.4], 0.92, 1.14, 0.3), lift: 0.2, note: "the minter's jaw drops" }),
    { f: SEG[8] - 4, box: bx(CAL, 0.62, 0.78, 0.05), az: 8, lens: P, fill: 0.95, fillH: 0.56, rise: -0.08, lift: 0.15, rate: 0.004, orbit: -8, keepHeight: true, note: "one day left" },
    { f: F.kid_2 - 6, box: bx([MX - 1.46, 0.92, -0.15], 1.14, 1.26, 0.3), az: 12, lens: N, fill: 0.95, fillH: 0.74, rise: -0.08, lift: -0.02, rate: 0.004, orbit: -8, keepHeight: true, note: "the apprentice cranks the edging machine" },
  ],
  7: [
    { f: A(7) - 6, box: bx([DX - 0.14, DCOIN[1], 0.3], 1.86, 0.5, 0.4), az: 10, lens: N, fill: 0.95, rise: 0.5, lift: 0.0, rate: 0.006, orbit: -16, keepHeight: true, note: "lines and letters rolled into the rim" },
  ],
  8: [
    face(A(8) - 6, KID_W, HY.kid, 6, { box: bx([KID_W[0] + 0.13, 1.05, KID_W[2] + 0.08], 0.8, 0.84, 0.2), blur: 0, rate: 0.005, orbit: -14, note: "all around every rim: he holds it up" }),
  ],
  9: [
    { f: A(9) - 6, box: bx([AX + 0.07, 1.14, 0.2], 0.86, 1.02, 0.3), az: -14, lens: P, fill: 0.95, fillH: 0.66, rise: 0.06, lift: 0.1, rate: 0.004, orbit: 14, keepHeight: true, note: "next day, the thief shaves one" },
  ],
  10: [
    { f: A(10) - 6, box: (f) => bx([BX + 0.1 + 0.46 * (strollIn(f)[0] - BX), 1.26, 0.1], 1.34, 1.0, 0.3), az: 24, lens: N, fill: 0.95, rise: 0.04, lift: 0.04, rate: 0.003, orbit: -10, keepHeight: true, note: "he strolls in to buy bread" },
    face(F.baker_2 - 10, BAKER_C, HY.baker, -4, { dur: 30, box: bx([BAKER_C[0] + 0.1, 1.5, BAKER_C[2]], 0.9, 0.94, 0.3), note: "the baker just looks at the edge" }),
    { f: F.slides - 10, dur: 20, box: bx([BX + 0.2, 1.22, 0.3], 0.96, 0.92, 0.3), az: 12, lens: N, fill: 0.95, rise: 0.3, lift: 0.02, rate: 0.004, keepHeight: true, note: "slides it right back" },
    face(F.right_2 - 6, CUST, HY.thief, 6, { dur: 26, box: bust(CUST, HY.thief, 0.86, 0.9), note: "the thief's face falls" }),
  ],
  11: [
    { f: A(11) - 6, box: bx([MX + 0.3, 0.98, 0.45], 1.02, 0.94, 0.3), az: -12, lens: P, fill: 0.92, fillH: 0.62, rise: 0.02, lift: 0.1, rate: 0.004, orbit: 10, keepHeight: true, note: "a plain edge (the kid, the minter sweeping behind)" },
  ],
  12: [
    { f: A(12) - 6, box: bx([GPLAIN[0], GPLAIN[1] - 0.02, 0.2], 1.36, 0.78, 0.6), az: 5, lens: N, fill: 0.94, rise: 0.22, lift: 0.04, rate: 0.004, keepHeight: true, note: "the plain rim hides the cut" },
    { f: F.but_2 - 5, dur: 16, box: bx([GEDGE[0], GEDGE[1] - 0.02, 0.2], 1.36, 0.78, 0.6), az: -4, lens: N, fill: 0.94, rise: 0.22, lift: 0.04, rate: 0.003, p0: CUT_E + 2, punch: 0.008, keepHeight: true, note: "the pattern shows it" },
  ],
  13: [
    { f: A(13) - 6, box: bx([AX + 0.07, 0.98, 0.3], 0.72, 0.62, 0.2), az: 10, lens: P, fill: 0.94, fillH: 0.62, rise: 0.06, lift: 0.08, rate: 0.005, orbit: -10, keepHeight: true, note: "shave off one sliver" },
  ],
  14: [
    { f: A(14) - 6, box: bx([GEDGE[0], GEDGE[1] - 0.08, GR], 0.86, 0.36, 0.1), az: 10, lens: P, fill: 0.92, rise: 0.08, lift: 0.08, rate: 0.005, orbit: -12, keepHeight: true, note: "the lines are gone" },
    { f: F.like - 4, dur: 16, box: bx(TICKET, 1.04, 0.98, 0.1), az: -6, lens: N, fill: 0.82, rise: 0.1, lift: 0.06, rate: 0.004, orbit: 6, p0: BITE_AT, punch: 0.006, keepHeight: true, note: "like a cookie with a bite missing" },
  ],
  15: [
    { f: A(15) - 6, box: bx([BX + 0.5, 1.22, 0.3], 1.24, 1.06, 0.3), az: 12, lens: N, fill: 0.95, fillH: 0.66, rise: 0.1, lift: 0.02, rate: 0.003, p0: SACK, punch: 0.005, orbit: -10, keepHeight: true, note: "a whole sack of coins" },
    { f: F.cant - 7, dur: 22, box: bx([BUN[0] + 0.3, 1.27, 0.3], 1.0, 0.88, 0.2), az: -6, lens: N, fill: 0.95, rise: 0.16, lift: 0.08, rate: 0.004, orbit: 10, keepHeight: true, note: "it can't buy one bun" },
    { f: F.so - 4, dur: 22, box: bx([BX + 0.48, 1.2, 0.3], 1.22, 1.04, 0.3), az: 14, lens: N, fill: 0.95, fillH: 0.66, rise: 0.1, lift: 0.02, rate: 0.004, orbit: -12, keepHeight: true, note: "he pours out silver dust" },
    face(F.dust + 4, BAKER_16, HY.baker, -4, { dur: 22, box: bx([BAKER_16[0] + 0.1, 1.46, BAKER_16[2]], 0.98, 0.98, 0.3), note: "the baker has had enough" }),
  ],
  16: [
    { f: A(16) - 6, box: bx([DOORB[0] + 0.32, 0.98, -1.9], 1.5, 1.95, 0.6), az: 8, lens: N, fill: 0.95, fillH: 0.8, lift: -0.1, rate: 0.004, orbit: -8, note: "swept out of the door in a cloud of dust" },
  ],
  17: [
    { f: A(17) - 6, box: bx([MX + 0.02, 1.26, 0.12], 1.5, 1.08, 0.3), az: -8, lens: N, fill: 0.97, fillH: 0.7, rise: 0.0, lift: 0.06, rate: 0.003, orbit: 8, keepHeight: true, note: "the mayor hands the master minter the broom" },
    { f: KID_IN, box: bx([MX + 0.32, 1.14, 0.2], 1.12, 1.2, 0.3), az: 10, lens: P, fill: 0.95, fillH: 0.72, rise: -0.02, lift: 0.06, rate: 0.003, orbit: -8, p0: HAT, punch: 0.006, keepHeight: true, note: "the kid gets the top hat, the minter sulks behind him" },
  ],
  18: [
    { f: A(18) - 6, box: bx([CX - 0.22, 1.12, -0.1], 1.02, 0.98, 0.2), az: 6, lens: P, fill: 0.95, fillH: 0.7, rise: -0.04, lift: 0.1, rate: 0.002, orbit: -6, blur: 2.5, keepHeight: true, note: "today: a kid flips a coin" },
    { f: F.still - 12, dur: 22, box: bx([CX - 0.26, 1.4, -0.1], 0.92, 0.98, 0.2), az: 5, lens: P, blur: 3, fill: 0.95, fillH: 0.62, rise: -0.06, lift: 0.14, rate: 0.004, keepHeight: true, note: "still has ridges" },
    { f: TOTAL - 16, dur: 14, box: (f) => bx(flipCoin(f).at, 0.36, 0.36, 0.1), az: 6, lens: P, cam: () => loopCam(), keepHeight: true, note: "the coin lands where the thief's coin sits in frame 0" },
  ],
  19: [
    { f: TOTAL + 50, box: bx([AX + 0.07, 1.14, 0.2], 0.86, 1.02, 0.3), az: 6, lens: P, fill: 0.95, fillH: 0.66, rise: 0.06, lift: 0.02, rate: 0, keepHeight: true, note: "cover" },
  ],
};
/** frame 0's camera moved from the thief's coin to the flipped coin */
let loopC: Cam | null = null;
const loopCam = (): Cam => {
  if (!loopC) { const c = run(1, SETUPS[1], 0), e = flipCoin(TOTAL).at, d: V3 = [e[0] - WORK[0], e[1] - WORK[1], e[2] - WORK[2]]; loopC = { ...c, pos: add(c.pos, d), look: add(c.look, d) }; }
  return loopC;
};

const dirOf = (az: number): V3 => [Math.sin((az * Math.PI) / 180), 0, Math.cos((az * Math.PI) / 180)];
const boxAt = (s: Setup, f: number) => (typeof s.box === "function" ? s.box(f) : s.box);
const fitCache = new Map<Setup, { pos: V3; look: V3; c0: V3 }>();
const setupCam = (s: Setup, f: number, end: number): Cam => {
  if (s.cam) return s.cam();
  let fc = fitCache.get(s);
  if (!fc) {
    const b0 = boxAt(s, s.f);
    if (s.fixed) fc = { pos: s.fixed.pos, look: s.fixed.look, c0: b0.c };
    else {
      // (12-12, RETENTION.md §4e) low cameras: a medium or wide shot of standing people is taken from about knee height
      // (<= 0.62 m) and tilts up, so the floor recedes into the bottom quarter and the ceiling and walls fill the top
      let rise = s.rise ?? 0.25 * b0.h, lift = s.lift ?? 0.18;
      if (!s.keepHeight && b0.h >= 0.95 && b0.c[1] > 0.7) { rise = Math.min(rise, 0.62 - b0.c[1]); lift = Math.min(lift, 0.06); }
      // `fill` is the size at the END of the setup: start wider by what the push-in and the orbit will add
      const kEnd = pushK(end, s.f, s.rate ?? 0.0025) * (s.p0 !== undefined && s.punch ? pushK(end, s.p0, 0, s.punch, 30) : 1);
      const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: (s.fill ?? 0.6) * kEnd * (s.orbit ? 0.97 : 1), fillH: (s.fillH ?? 0.58) * kEnd, lift, rise });
      fc = { pos: r.pos, look: r.look, c0: b0.c };
    }
    fitCache.set(s, fc);
  }
  const b = boxAt(s, f), off: V3 = [b.c[0] - fc.c0[0], b.c[1] - fc.c0[1], b.c[2] - fc.c0[2]];
  const k = pushK(f, s.f, s.rate ?? 0.0025) * (s.p0 !== undefined && s.punch ? pushK(f, s.p0, 0, s.punch, 30) : 1);
  const look = add(fc.look, off), pos0 = add(fc.pos, off);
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

/** impact kicks on the big hits only (RETENTION.md 4f: calm camera) */
const KICKS: [number, number][] = [[T(DROP2), 0.3], [T(F.down), 0.6], [T(THUD), 0.9], [T(CUT_E + 2), 0.5], [T(SACK), 0.9], [T(OUT), 0.9]];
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
  // RETENTION.md 4f: lens blur only on single-face close-ups and macro inserts (long lens, small subject box)
  const s = shotAt(f), k = SETUPS[s.id][setupIdx(s.id, f)], b = boxAt(k, f);
  return { cInf: k.blur && b.w <= 1.3 ? k.blur : 0 };
};

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
