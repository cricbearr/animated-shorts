// Timeline of "The Stick That Caught a Thief" (a traditional folk tale, retold): the throne hall by day (L1-L8: the
// hook, the vanished ring, the search of the storeroom alcove, the emperor's outburst, Birbal walking in, the ten sticks
// in their rack, his claim, the nervous laugh), the servants' quarters at night (L9-L12: nine asleep, one awake, the
// candle burning down, the knife, the cut, the shavings under the pillow, KC peeking from behind a pillar), and the
// throne hall at sunrise (L13-L17: Birbal sets the sticks back in the rack, nine the same, one shorter, the thief
// sweating, "Sticks don't grow...", the guards rush in, his turban flies off and the ring drops out).
// The camera travels inside each place (glides, follow moves along the row and the rack, push-ins, punch-ins, orbits);
// a few hard cuts for jumps in place; the places change on 10-frame crossfades.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
import { TOTAL, SEG, F, FIRED, CLAIM, GUILTY } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
import { moveAt } from "../../shared/actor/acting";
export { TOTAL, SEG, F, FIRED, CLAIM, GUILTY };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

// ---------------- the cast: card scales and head-centre heights (standing; seated = rise pose 0) ----------------
export const SC = { bir: 1.02, emp: 1.0, serv: 0.95, thief: 0.96, guard: 1.0 };
export const HC = { bir: 1.39, emp: 1.44, serv: 1.39, thief: 1.31, guard: 1.44 };
/** the emperor seated on the throne (rise pose 0): head centre above the dais */
export const HCS_EMP = 1.11;
/** the thief sitting on his mat (sit mode): head centre above the floor */
export const HC_THIEF_SIT = 0.82;

// ---------------- A: the throne hall (origin). Dais at the back (z < -5), the entrance arch at z +6 ----------------
export const HALL = { x0: -6.5, x1: 6.5, z0: -7.0, z1: 6.0, h: 5.2 };
export const DAIS = { x0: -2.1, x1: 2.1, z0: -7.0, z1: -5.0, top: 0.45 };
export const EMP: V3 = [0, DAIS.top, -5.6];
export const RING: V3 = [1.3, DAIS.top + 1.0, -5.45];
export const SERV_Z = -2.0;
export const SERV = (i: number): V3 => [-2.025 + 0.45 * i, 0, SERV_Z + (i % 2 ? -0.06 : 0.04)];
export const THIEF_I = 6;
export const RACK = { z: -1.45, base: 0.1, stick: 0.72, cut: 0.12 };
export const SLOT = (i: number): V3 => [-2.025 + 0.45 * i, 0, RACK.z];
export const stickTop = (i: number, cut: boolean) => RACK.base + RACK.stick - (cut && i === THIEF_I ? RACK.cut : 0);
/** L1 (the hook): Birbal in front of the row, fanning out the ten sticks */
export const BIR_HOOK: V3 = [-0.3, 0, -0.85];
export const FAN0 = -8, FAN1 = 16;
/** L2: the ring on its cushion vanishes */
export const POOF = F.vanished + 1;
/** L3: the storeroom alcove on the left: a chest whose lid is flung open, a guard; a servant's pocket, a shoe */
export const CHEST: V3 = [-5.55, 0, -2.6];
export const G1_A: V3 = [-4.75, 0, -2.25];
export const POCK_S: V3 = [-5.0, 0, -0.25], G2_A: V3 = [-4.35, 0, 0.0];
export const LID0 = F.searched - 4, STAMP_CHEST = F.room + 2, POCKET0 = F.pocket - 2, STAMP_POCKET = F.pocket + 8, SHOE0 = F.shoe - 8, STAMP_SHOE = F.shoe + 6;
/** L4: the emperor rises from the throne */
export const EMP_RISE0 = SEG[3] - 8, EMP_RISE1 = EMP_RISE0 + 14;
/** L5: Birbal walks in from the entrance arch to his mark at the rack's left end */
export const BIR_IN0: V3 = [-1.4, 0, 5.2], BIR_A: V3 = [-2.85, 0, -1.0];
export const WALK5_0 = SEG[4] - 8, WALK5_1 = F.sticks5 + 22;
export const birWalk = moveAt(BIR_IN0, BIR_A, WALK5_0, WALK5_1, 0.2);
/** L7: his claim; the ghost of a stick growing one finger */
export const GHOST0 = F.grow7 - 2;
/** L9-L12 B: the servants' quarters at night (x ~ 300). Two rows of five mats; the thief sits up on mat 7 */
export const QROOM = { x0: 296.5, x1: 306.8, z0: -2.7, z1: 6.5, h: 3.0 };
export const MAT = (i: number): V3 => [297.7 + 2.0 * (i % 5), 0, i < 5 ? -1.75 : 0.45];
export const MAT_LEN = 1.85;
export const THIEF_MAT = 7;
/** the thief's hip spot on his mat (he sits there, facing the lens) */
export const THIEF_B: V3 = [MAT(THIEF_MAT)[0] + 0.25, 0.06, MAT(THIEF_MAT)[2]];
export const CANDLE: V3 = [THIEF_B[0] + 0.7, 0, THIEF_B[2] + 0.35];
export const PILLOW: V3 = [MAT(THIEF_MAT)[0] - 0.62, 0.06, MAT(THIEF_MAT)[2]];
export const KC_P: V3 = [303.95, 0.0, -0.85];
export const PILLAR_B = [{ x: 299.65, z: -0.6 }, { x: 303.7, z: -0.6 }];
export const MELT0 = F.stared, MELT1 = F.then11 + 2;
export const CUT0 = F.grabbed + 6, CUT1 = F.length11 + 4;
export const HIDE0 = F.hid - 2, HIDE1 = F.pillow + 10;
export const LIE0 = F.smiled - 12, LIE1 = LIE0 + 10;
export const SNUFF = F.dark - 1;
export const KC0 = F.hid + 6, KC1 = KC0 + 40;
/** L13-L17 A at sunrise: Birbal walks the rack, dropping each stick into its slot; the reveal; the guards rush in */
export const BIR_S0: V3 = [-3.05, 0, -0.95], BIR_C: V3 = [2.75, 0, -0.95];
export const WALK13_0 = SEG[12] + 6, WALK13_1 = F.palace - 2;
export const birRack = moveAt(BIR_S0, BIR_C, WALK13_0, WALK13_1, 0.15);
/** the frame at which stick i drops into its slot (when Birbal passes it) */
export const dropF = (i: number) => { const x = SLOT(i)[0]; for (let f = WALK13_0; f <= WALK13_1; f++) if (birRack(f)[0] >= x - 0.2) return f; return WALK13_1; };
export const G1_E: V3 = [-2.85, 0, -2.25], G2_E: V3 = [3.4, 0, -2.3];
export const G1_T: V3 = [0.2, 0, -1.78], G2_T: V3 = [1.15, 0, -1.78];
export const RUSH0 = F.always - 8, RUSH1 = F.cut17 + 2;
export const g1Rush = moveAt(G1_E, G1_T, RUSH0, RUSH1, 0.2), g2Rush = moveAt(G2_E, G2_T, RUSH0, RUSH1, 0.2);
export const POP_T = F.his + 1;           // the thief's turban pops off, the ring drops out
export const EMP_RISE_S0 = F.shorter + 4, EMP_RISE_S1 = EMP_RISE_S0 + 14;
export const SHORT_HIT = F.shorter;

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(8), light: "day", sunAz: 55, sunEl: 34 },          // L1-L8 the throne hall by day
  { id: 2, a: cut(8), b: cut(12), light: "night", sunAz: 50, sunEl: 30 },  // L9-L12 the servants' quarters at night
  { id: 3, a: cut(12), b: TOTAL, light: "golden", sunAz: 62, sunEl: 16 },  // L13-L17 the throne hall at sunrise
  { id: 4, a: TOTAL + 50, b: TOTAL + 200, light: "night", sunAz: 50, sunEl: 30 }, // Shorts cover still (never in the video): the night cut
];
export const XFADE: Record<number, number> = { 2: 10, 3: 10 };
export const FLASH_AT = -100;
export const placeOf = (id: number): "A" | "B" => (id === 2 || id === 4 ? "B" : "A");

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
export const COVER_F = TOTAL + 100;
/** the cover still (thumbnail skill, concept "Why cut it?"): the thief, wide awake by candlelight, sawing the end off
 *  his own stick, the others asleep behind him (L11, the knife mid-stroke, before the piece drops) */
export const COVER_STAGE = F.grabbed + 6 + 26;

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

export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  dur?: number; blur?: number; note?: string;
  /** opt out of the low-camera rule (a deliberate high angle) */
  keepHeight?: boolean;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** head + shoulders of a person whose head centre is at hy above p */
const headB = (p: V3, hy: number, s = 1): Box => bx([p[0], p[1] + hy - 0.06 * s, p[2]], 0.66 * s, 0.82 * s, 0.3);
/** waist-up of a person (head centre hy) */
const waist = (p: V3, hy: number, s = 1): Box => bx([p[0], p[1] + hy - 0.32 * s, p[2]], 0.95 * s, 1.25 * s, 0.4);
const lerp = (a: number, b: number, u: number) => a + (b - a) * clamp01(u);
const T6 = SERV(THIEF_I);
const ROW = (x: number, w = 1.6, h = 1.25): Box => bx([x, 1.05, SERV_Z], w, h, 0.4);

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 the hook: Birbal smirking, fanning out the ten sticks; the servants nervous in a row behind him
    { f: 0, box: bx([BIR_HOOK[0] + 0.25, 1.0, -1.35], 1.75, 1.85, 1.3), az: 10, lens: LENS.normal, fill: 0.78, rise: -0.45, lift: 0.1, rate: 0.004, orbit: 8, blur: 7, note: "frame 1: Birbal fanning the ten sticks, the servants behind" },
    { f: F.stick1 - 6, dur: 18, box: bx([BIR_HOOK[0], HC.bir - 0.3, BIR_HOOK[2]], 0.95, 1.15, 0.4), az: -6, lens: LENS.portrait, rise: -0.25, rate: 0.004, p0: F.told, punch: 0.008, blur: 10, note: "Birbal: the same stick for every servant" },
    { f: F.thiefs1 - 12, dur: 18, box: ROW(0.55, 1.5, 0.95), az: 8, lens: LENS.normal, fill: 0.7, rise: -0.1, rate: 0.004, p0: F.overnight, punch: 0.008, blur: 8, note: "the servants gulp: the thief's would grow overnight" },
    // L2 the emperor's gold ring vanished; ten servants swore they never touched it
    { f: SEG[1] - 6, dur: 22, box: bx([0.55, DAIS.top + 0.95, -5.5], 2.5, 2.1, 1.0), az: 6, lens: LENS.normal, fill: 0.74, rise: -0.35, rate: 0.003, orbit: -6, blur: 6, note: "the emperor on his throne, the ring on its cushion" },
    { f: F.gold - 6, dur: 12, box: bx([RING[0], RING[1] - 0.12, RING[2]], 0.5, 0.62, 0.3), az: -12, lens: LENS.tele, rate: 0.004, p0: F.vanished, punch: 0.01, blur: 12, note: "the gold ring... vanished (poof)" },
    { f: F.vanished + 8, box: headB(EMP, HCS_EMP, 1.05), az: 4, lens: LENS.portrait, rise: -0.15, rate: 0.004, p0: F.vanished + 10, punch: 0.008, blur: 12, note: "emperor CU: shock" },
    { f: F.ten2 - 6, box: (f) => ROW(lerp(-1.4, 1.3, (f - F.ten2 + 6) / 54), 1.6, 1.3), az: 8, lens: LENS.normal, fill: 0.7, rise: -0.15, rate: 0.002, blur: 8, note: "ten servants swear they never touched it (follow along the row)" },
    { f: F.never - 6, dur: 12, box: headB(T6, HC.thief), az: 6, lens: LENS.portrait, rate: 0.004, p0: F.touched, punch: 0.008, blur: 12, note: "the thief CU: never touched it (arms crossed, sweat)" },
    // L3 the guards search every room, every pocket, every shoe: SEARCHED stamps
    { f: SEG[2] - 3, box: bx([CHEST[0] + 0.45, 0.85, -2.45], 1.55, 1.75, 1.0), az: 68, lens: LENS.normal, fill: 0.7, fillH: 0.5, lift: 0.06, rise: -0.3, rate: 0.003, orbit: 6, p0: STAMP_CHEST, punch: 0.008, blur: 7, note: "the guard flings the chest open: SEARCHED" },
    { f: F.pocket - 10, dur: 10, box: bx([(POCK_S[0] + G2_A[0]) / 2, 1.05, -0.12], 1.45, 1.45, 0.6), az: 58, lens: LENS.normal, fill: 0.7, rise: -0.2, rate: 0.004, p0: STAMP_POCKET, punch: 0.008, blur: 8, note: "a pocket turned out: SEARCHED" },
    { f: F.shoe - 10, dur: 10, box: bx([G2_A[0] - 0.1, HC.guard - 0.18, G2_A[2]], 0.95, 0.95, 0.4), az: 48, lens: LENS.portrait, rate: 0.004, p0: STAMP_SHOE, punch: 0.008, blur: 11, note: "a guard peers into a shoe: SEARCHED" },
    { f: F.found - 8, dur: 14, box: bx([-4.85, 1.0, -1.1], 2.2, 2.0, 2.6), az: 62, lens: LENS.normal, fill: 0.74, rise: -0.3, rate: 0.004, orbit: 6, blur: 6, note: "found nothing: both guards shrug" },
    // L4 "Find my ring, or all ten of you are fired!"
    { f: SEG[3] - 8, box: bx([EMP[0], DAIS.top + 1.05, EMP[2]], 1.2, 2.0, 0.6), az: 0, lens: LENS.normal, rise: -0.55, lift: 0.12, rate: 0.004, p0: F.ring4, punch: 0.008, blur: 8, note: "the emperor rises, shouting (low angle)" },
    { f: F.all4 - 6, dur: 8, box: ROW(0, 4.0, 1.3), az: -6, lens: LENS.wide, fill: 0.8, rise: -0.15, rate: 0.004, p0: F.ten4, punch: 0.006, blur: 5, note: "all ten of you: the row trembles" },
    { f: F.fired - 6, dur: 6, box: headB([EMP[0], EMP[1], EMP[2]], HC.emp, 1.05), az: 4, lens: LENS.portrait, rise: -0.25, rate: 0.006, p0: F.fired, punch: 0.012, blur: 12, note: "emperor CU: FIRED! (steam)" },
    // L5 Birbal walks in from the entrance with a bundle of sticks (toward the lens)
    { f: WALK5_0 + 3, box: (f) => { const b = birWalk(f); return bx([b[0], 1.05, b[2]], 1.1, 2.05, 0.6); }, az: 180, lens: LENS.normal, fill: 0.62, rise: -0.4, lift: 0.1, rate: 0.002, blur: 6, note: "Birbal walks in under the entrance arch" },
    { f: F.bundle - 10, dur: 12, box: (f) => { const b = birWalk(f); return bx([b[0], 1.12, b[2]], 0.85, 0.95, 0.4); }, az: 172, lens: LENS.portrait, rise: -0.1, rate: 0.003, p0: F.sticks5, punch: 0.008, blur: 10, note: "...with a bundle of sticks" },
    // L6 the ten sticks in their rack: same wood, same length, not a hair of difference (follow move along the tops)
    { f: SEG[5] - 6, box: (f) => bx([lerp(-2.0, 0.9, (f - SEG[5] + 6) / 52), 0.62, RACK.z], 1.25, 0.95, 0.3), az: 24, lens: LENS.normal, fill: 0.72, rise: -0.15, rate: 0.002, blur: 7, note: "the ten sticks in their numbered rack (follow move)" },
    { f: F.hair - 10, dur: 12, box: bx([SLOT(5)[0] - 0.2, stickTop(5, false) - 0.02, RACK.z], 0.95, 0.42, 0.2), az: 6, lens: LENS.tele, rise: 0.05, rate: 0.004, p0: F.difference, punch: 0.008, blur: 9, note: "not a hair of difference: the gold thread touches every top" },
    // L7 "By morning, the thief's stick will grow exactly one finger longer."
    { f: SEG[6] - 6, box: headB(BIR_A, HC.bir, 1.15), az: -14, lens: LENS.portrait, rise: -0.1, rate: 0.004, p0: F.grow7, punch: 0.006, blur: 12, note: "Birbal CU: the claim" },
    { f: F.exactly - 8, dur: 10, box: bx([BIR_A[0] + 0.12, 1.6, BIR_A[2]], 0.8, 1.05, 0.3), az: -10, lens: LENS.portrait, rate: 0.004, p0: F.one7, punch: 0.008, blur: 10, note: "exactly one finger longer: the ghost grows on his stick" },
    { f: F.longer - 4, dur: 12, box: bx([BIR_A[0] + 1.0, 1.1, -1.55], 2.0, 1.5, 1.3), az: -8, lens: LENS.normal, fill: 0.74, rise: -0.25, rate: 0.004, orbit: -6, blur: 7, note: "Birbal and the servants, each holding his stick" },
    // L8 the servants laughed, but nobody laughed too loud
    { f: SEG[7] - 4, dur: 12, box: (f) => ROW(lerp(-1.3, 1.6, (f - SEG[7] + 4) / 44), 1.6, 1.3), az: 10, lens: LENS.normal, fill: 0.7, rise: -0.15, rate: 0.002, blur: 8, note: "the servants laugh (follow along the row)" },
    { f: F.nobody - 6, dur: 10, box: headB(T6, HC.thief), az: 4, lens: LENS.portrait, rate: 0.004, p0: F.loud, punch: 0.01, blur: 12, note: "the thief stops laughing first: gulp" },
  ],
  2: [
    // L9 that night: nine asleep, one awake
    { f: A(2), box: bx([THIEF_B[0] - 0.8, 0.48, -0.1], 2.0, 1.0, 2.0), az: 10, lens: LENS.normal, fill: 0.82, fillH: 0.6, rise: 0.15, lift: -0.04, rate: 0.004, orbit: 8, blur: 6, note: "the quarters at night: rows of sleepers, the moonlight through the bars (low glide)" },
    { f: F.slept - 10, dur: 14, box: (f) => bx([lerp(MAT(5)[0] - 0.4, MAT(6)[0] + 0.4, (f - F.slept + 10) / 40), 0.42, MAT(5)[2]], 2.0, 0.85, 0.6), az: 14, lens: LENS.normal, fill: 0.72, rise: 0.4, rate: 0.002, blur: 7, note: "slept like babies (follow along the front row)" },
    { f: F.babies + 2, dur: 12, box: bx([THIEF_B[0] - 0.1, 0.62, THIEF_B[2]], 1.6, 1.25, 0.8), az: 6, lens: LENS.normal, fill: 0.7, rise: 0.1, rate: 0.004, blur: 8, note: "the front row: one sits up" },
    // L10 one didn't
    { f: SEG[9] - 4, dur: 8, box: headB(THIEF_B, HC_THIEF_SIT, 1.0), az: 4, lens: LENS.tele, rate: 0.004, p0: F.didnt, punch: 0.012, blur: 13, note: "the thief CU: wide awake" },
    // L11 he stares at his stick for hours, grabs a knife, cuts off one finger's length
    { f: SEG[10] - 2, dur: 10, box: bx([THIEF_B[0] + 0.3, 0.62, THIEF_B[2] + 0.1], 1.25, 1.15, 0.8), az: -16, lens: LENS.normal, fill: 0.7, rise: 0.05, rate: 0.003, orbit: 10, blur: 8, note: "staring at his stick by the candle" },
    { f: F.hours - 8, dur: 10, box: bx([CANDLE[0], 0.42, CANDLE[2]], 0.5, 0.62, 0.3), az: -10, lens: LENS.portrait, rate: 0.004, blur: 10, note: "for hours: the candle burns down" },
    { f: F.grabbed - 6, dur: 8, box: bx([THIEF_B[0], 0.56, THIEF_B[2]], 0.9, 0.78, 0.4), az: 8, lens: LENS.portrait, rate: 0.004, p0: F.cut11, punch: 0.008, blur: 11, note: "he grabs a knife" },
    { f: F.one11 - 6, dur: 8, box: bx([THIEF_B[0] + 0.1, 0.5, THIEF_B[2]], 0.55, 0.45, 0.3), az: 4, lens: LENS.tele, rate: 0.004, p0: F.length11, punch: 0.01, blur: 12, note: "cut off one finger's length: the end drops" },
    { f: F.safe - 10, dur: 10, box: headB(THIEF_B, HC_THIEF_SIT, 1.05), az: -6, lens: LENS.portrait, rate: 0.004, blur: 12, note: "just to be safe (sly)" },
    // L12 he hides the shavings under his pillow (KC peeks from behind a pillar) and smiles in the dark
    { f: SEG[11] - 4, dur: 10, box: bx([(PILLOW[0] + THIEF_B[0]) / 2, 0.45, THIEF_B[2]], 1.3, 0.95, 0.6), az: 14, lens: LENS.normal, fill: 0.7, rise: 0.05, rate: 0.004, blur: 8, note: "the shavings go under the pillow" },
    { f: KC0 - 4, dur: 10, box: bx([KC_P[0] - 0.15, 0.62, KC_P[2]], 0.8, 1.15, 0.4), az: -8, lens: LENS.portrait, rate: 0.004, blur: 9, note: "KC peeks from behind a pillar" },
    { f: KC1 - 2, dur: 10, box: bx([PILLOW[0] + 0.2, 0.4, PILLOW[2]], 1.0, 0.7, 0.4), az: 6, lens: LENS.portrait, rise: 0.08, rate: 0.004, p0: SNUFF, punch: 0.008, blur: 11, note: "he lies down, smiles; the candle goes out" },
  ],
  3: [
    // L13 at sunrise Birbal lines up all ten sticks (walks the rack, each drops into its slot)
    { f: A(3), box: bx([-0.3, 1.3, -2.8], 4.4, 2.6, 3.0), az: 18, lens: LENS.wide, fill: 0.86, rise: -0.5, lift: 0.08, rate: 0.003, orbit: 6, blur: 4, note: "the hall at sunrise: sun shafts, the row, the empty rack" },
    { f: F.birbal13 - 8, dur: 12, box: (f) => { const b = birRack(f); return bx([b[0] + 0.25, 0.95, -1.2], 1.55, 1.75, 0.8); }, az: 12, lens: LENS.normal, fill: 0.72, rise: -0.3, rate: 0.002, blur: 7, note: "Birbal walks the rack, the sticks drop in (follow)" },
    { f: F.palace - 8, dur: 10, box: bx([1.0, 0.42, RACK.z], 2.6, 0.85, 0.5), az: -8, lens: LENS.normal, fill: 0.76, rise: -0.2, lift: -0.16, rate: 0.004, blur: 7, note: "on the palace floor (low)" },
    // L14 nine were the same (follow move along the tops) / L15 one was shorter
    { f: SEG[13] - 4, dur: 6, box: (f) => bx([lerp(-1.9, SLOT(THIEF_I)[0], (f - SEG[13] + 4) / 34), stickTop(0, true) - 0.04, RACK.z], 0.95, 0.45, 0.2), az: 10, lens: LENS.portrait, rise: 0.03, rate: 0.001, blur: 9, note: "nine the same (follow along the tops)" },
    { f: F.one15 - 2, dur: 8, box: bx([SLOT(THIEF_I)[0], stickTop(THIEF_I, true) + 0.02, RACK.z], 0.7, 0.42, 0.2), az: 4, lens: LENS.tele, rise: 0.04, rate: 0.004, p0: SHORT_HIT, punch: 0.012, blur: 12, note: "one was shorter (circle, !)" },
    // L16 the servant holding it is already sweating
    { f: SEG[15] - 4, dur: 14, box: bx([T6[0], 1.0, SERV_Z + 0.1], 1.0, 1.45, 0.6), az: 2, lens: LENS.portrait, rise: -0.1, rate: 0.004, blur: 10, note: "tilt up: the thief behind his stick, gripping it" },
    { f: F.already - 6, dur: 8, box: headB(T6, HC.thief, 1.0), az: 0, lens: LENS.tele, rate: 0.004, p0: F.sweating, punch: 0.012, blur: 13, note: "the thief CU: sweating buckets" },
    // L17 "Sticks don't grow. But a guilty man will always cut his." -> the guards rush in; the ring drops out
    { f: SEG[16] - 3, box: headB(BIR_C, HC.bir, 1.15), az: -10, lens: LENS.portrait, rise: -0.1, rate: 0.004, p0: F.grow17, punch: 0.006, blur: 12, note: "Birbal CU: Sticks don't grow." },
    { f: F.but17 - 6, dur: 10, box: bx([(BIR_C[0] + T6[0]) / 2 + 0.2, 1.2, -1.5], 2.9, 1.55, 1.3), az: -26, lens: LENS.normal, fill: 0.78, rise: -0.25, rate: 0.004, p0: F.guilty, punch: 0.006, blur: 7, note: "a guilty man: Birbal points at the thief (two in depth)" },
    { f: F.always - 2, dur: 10, box: bx([T6[0] + 0.25, 1.05, -2.0], 3.1, 2.1, 1.4), az: 6, lens: LENS.wide, fill: 0.7, rise: -0.3, lift: 0.08, rate: 0.004, orbit: 12, blur: 6, note: "the guards rush in, the turban flies, the ring drops (biggest motion)" },
  ],
  4: [
    { f: TOTAL + 50, box: bx([THIEF_B[0] + 0.12, 0.58, THIEF_B[2]], 0.74, 0.74, 0.4), az: -10, lens: LENS.portrait, fill: 0.82, fillH: 0.4, rise: 0.12, lift: -0.24, rate: 0, blur: 9, keepHeight: true, note: "cover: the thief sawing his own stick by candlelight, sleepers behind" },
  ],
};

const dirOf = (az: number): V3 => [Math.sin((az * Math.PI) / 180), 0, Math.cos((az * Math.PI) / 180)];
const boxAt = (s: Setup, f: number) => (typeof s.box === "function" ? s.box(f) : s.box);
const fitCache = new Map<Setup, { pos: V3; look: V3; c0: V3 }>();
const setupCam = (s: Setup, f: number, end: number): Cam => {
  let fc = fitCache.get(s);
  if (!fc) {
    const b0 = boxAt(s, s.f);
    // (12-12, RETENTION.md §4e) low cameras: a medium or wide shot of standing people is taken from about knee height
    // (<= 0.62 m) and tilts up, so the floor recedes into the bottom quarter, the dressed floor sits close to the lens,
    // and walls / arches / ceiling fill the top; face close-ups keep their own height
    let rise = s.rise ?? 0.25 * b0.h, lift = s.lift ?? 0.18;
    if (!s.keepHeight && b0.h >= 0.95 && b0.c[1] > 0.7) { rise = Math.min(rise, 0.62 - b0.c[1]); lift = Math.min(lift, 0.06); }
    const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: s.fill ?? 0.6, fillH: s.fillH ?? 0.58, lift, rise });
    fc = { pos: r.pos, look: r.look, c0: b0.c };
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
    // (draft 3) a glide always takes >= 20 frames, so it reads as camera travel, not a cut (motion_check counted the
    // 6-12 frame glides of draft 2 as hard cuts: 25 in 49 s)
    cur = k.dur ? mixCam(cur, setupCam(k, f, endOf(i)), glide((f - k.f) / Math.max(20, k.dur))) : setupCam(k, f, endOf(i));
  }
  return cur;
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.told), 0.3], [T(F.overnight), 0.35], [T(POOF), 0.6], [T(F.vanished + 10), 0.4], [T(F.swore), 0.3],
  [T(LID0 + 6), 0.5], [T(STAMP_CHEST), 0.7], [T(STAMP_POCKET), 0.7], [T(STAMP_SHOE), 0.7], [T(F.ring4), 0.4], [T(F.ten4), 0.4], [T(F.fired), 1.0],
  [T(F.sticks5), 0.3], [T(F.difference), 0.4], [T(F.one7), 0.4], [T(F.loud), 0.5], [T(F.didnt), 0.5], [T(F.knife), 0.4], [T(CUT1), 0.6],
  [T(F.pillow), 0.3], [T(SNUFF), 0.4], [T(F.floor), 0.3], [T(SHORT_HIT), 1.0], [T(F.sweating), 0.6], [T(F.grow17), 0.4], [T(F.guilty), 0.5],
  [T(RUSH1), 0.8], [T(POP_T), 1.0], [T(POP_T + 10), 0.6]];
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
  shot: s.id, a: i === 0 ? s.a : s.a + Math.ceil((Math.max(s.a, k.f + (k.dur ? Math.max(20, k.dur) : 0)) - s.a) / 3) * 3, b: i + 1 < arr.length ? Math.min(s.b, arr[i + 1].f) : s.b, box: k.box, note: k.note,
})).filter((x) => x.b > x.a));

// ---------------- lens ----------------
export const setupIdx = (id: number, f: number) => { const keys = SETUPS[id]; let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++; return i; };
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const s = shotAt(f), keys = SETUPS[s.id];
  return { cInf: keys[setupIdx(s.id, f)].blur ?? 8 };
};

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
