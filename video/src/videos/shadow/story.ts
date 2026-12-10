// Timeline of "Lies Make Your Shadow Grow" (Lane B rule-world, RETENTION.md 1a as of 2026-12-10): in this building every
// lie makes your shadow grow. Places (one shot block each): the night stairwell (outside staircase up the right wing,
// layout.ts), the back gallery outside 4B (day), the landlord's office door (day), the school-bus stop in the courtyard
// (day), and the family's flat at night (apartment.ts, lines 9-16).
// Lines: L1 rule + frame 1 (dad climbing, his shadow ten times too big up the wall, two neighbours staring in their
// doorways), L2 a kid's tiny fib: his floor shadow stretches past his shoes, L3 the uncle's big one swallows the
// staircase (a resident tiptoes round it), L4 4B lady "loves" mom's cooking, her shadow knocks a plant off the rail,
// L5 the landlord measures shadows at his door, a kid grounded with a tape, L6-L7 dad's shadow climbs the stairs before
// he does, "Here comes the biggest liar in the building!" (KC peeks from behind the NO FIBBING sign), L8 school-bus stop:
// "Hey, shadow boy!", the narrator's tiny normal shadow, L9 he hides under the table, L10 mom sets three plates (one
// empty), L11 "I already ate.", L12 the lamp swings, dad's shadow rises over the whole wall, L13-L14 he never ate, his
// bites went onto their plates (tears), L15 "I'm full, Dad.", L16 the kid's shadow grows too, beside dad's (biggest
// motion, still growing at the cut -> loops into the rule).
// Framing (RETENTION.md 4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
import { TOTAL, SEG, F, HERE, HEY, IATE, FULL } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
import * as L from "./layout";
import { APT, TABLE, SEATS } from "./apartment";
export { TOTAL, SEG, F, HERE, HEY, IATE, FULL };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

/** head-centre height of a standing card (shared rig proportions): adult, kid; seated at a chair ("rise" pose 0) */
export const HY = 1.44, HY_KID = 1.07, HY_SIT = 1.12, HY_KID_SIT = 0.85, HY_KID_FLOOR = 0.71;
const G1 = L.galY(1), G2 = L.galY(2);
const ST = L.STAIR, SX = (ST.x0 + ST.x1) / 2;

// ---------------- where people stand ----------------
/** the dad on the outside staircase: z along the flight, y from the step height */
export const onStair = (z: number): V3 => [SX, L.stairY(z), z];
/** frame 1 (L1-L3): climbing from z 6.7 to 3.9 (trudging, ~0.8 m/s) */
export const DAD_A0 = 0, DAD_A1 = 120;
export const dadA = (f: number): V3 => onStair(6.7 - 2.8 * (1 - (1 - clamp01((f - DAD_A0) / (DAD_A1 - DAD_A0))) ** 1.6));
/** L6-L7: walks in across the courtyard to the stair foot, then climbs */
const DAD_PATH: V3[] = [[5.7, 0, 8.55], [SX, 0, 7.75], [SX, 0, ST.z0 + 0.05]];
export const DAD_B0 = SEG[5] - 6, DAD_B1 = SEG[6] + 6, DAD_C1 = SEG[7] - 2;
export const dadB = (f: number): V3 => {
  if (f <= DAD_B1) {
    const u = smooth((f - DAD_B0) / (DAD_B1 - DAD_B0));
    const a = DAD_PATH[0], b = DAD_PATH[1], c = DAD_PATH[2];
    const l1 = Math.hypot(b[0] - a[0], b[2] - a[2]), l2 = Math.hypot(c[0] - b[0], c[2] - b[2]), d = u * (l1 + l2);
    if (d <= l1) return [a[0] + (b[0] - a[0]) * (d / l1), 0, a[2] + (b[2] - a[2]) * (d / l1)];
    const k = (d - l1) / l2; return [b[0] + (c[0] - b[0]) * k, 0, b[2] + (c[2] - b[2]) * k];
  }
  const u = clamp01((f - DAD_B1) / (DAD_C1 - DAD_B1));
  return onStair(ST.z0 + 0.05 - 3.1 * u);
};
export const NB_UP: V3 = [10.45, G1, -2.2], NB_UP2: V3 = [10.45, G2, -2.2];   // L1: two neighbours frozen in their doorways
export const FIB_KID: V3 = [6.9, 0, 6.2];                                       // L2: the tiny fib, at the stair foot
export const UNCLE_TOP: V3 = [SX, G1, 0.45];                                   // L3: the big one, at the top of the flight
export const TIPTOE0: V3 = [6.4, 0, 8.4], TIPTOE1: V3 = [6.6, 0, 4.6];          // L3: a resident tiptoes round the stair foot
export const GOSSIP: V3 = [10.5, G1, -2.0], GOSSIP2: V3 = [10.5, G1, -1.3];     // L7: behind the door chain
export const KC_AT: V3 = [9.18, 1.38, 7.66];                                    // L6: KC peeks out behind the NO FIBBING sign (its left edge)
// L4: the back gallery, first floor: mom at her door, the 4B lady at hers; the plant on the railing
export const MOM_GAL: V3 = [-3.55, G1, L.YARD.z0 + 0.75], LADY_GAL: V3 = [-2.55, G1, L.YARD.z0 + 0.75];
export const PLANT0: V3 = [-1.25, G1 + 1.12, L.GAL_Z - 0.06];
export const PLATE_4B: V3 = [-1.8, G1 + 1.66, L.YARD.z0 + 0.1];   // on the 4B door (closed)
// L5: the landlord's office (back block, ground floor), a resident's shadow under his tape; a grounded kid on the bench
export const LANDLORD: V3 = [5.05, 0, L.YARD.z0 + 0.95], RESIDENT: V3 = [4.0, 0, L.YARD.z0 + 1.35];
export const BENCH_KID: V3 = [7.15, 0, L.YARD.z0 + 0.62], BENCH_MOM: V3 = [6.35, 0, L.YARD.z0 + 1.45];
export const LIMIT_SIGN: V3 = [3.35, 1.72, L.YARD.z0 + 0.03];
// L8: the school-bus stop in the front-left of the courtyard
export const NARR_BUS: V3 = [-6.3, 0, 5.0];
export const BULLIES: V3[] = [[-5.15, 0, 5.55], [-4.5, 0, 4.9], [-5.55, 0, 6.35]];
export const BUS_SIGN: V3 = [-7.55, 0, 6.15];
// L9-L16: the flat
export const KID_WALK0: V3 = [APT.ox + 2.3, 0, APT.oz + 3.6], KID_WALK1: V3 = [APT.ox + 0.95, 0, APT.oz + 2.75];
export const KID_UNDER: V3 = [APT.ox + 0.25, -0.04, TABLE.c[2] + 0.05];
export const MOM_SET: V3 = [APT.ox - 0.95, 0, APT.oz + 1.55];
export const MOM_KITCHEN: V3 = [APT.ox - 2.75, 0, APT.oz + 1.3];
export { SEATS, TABLE, APT };
/** plate spots on the table: kid (front right), sister (front left), dad (back) */
export const PLATE_SPOT: V3[] = [[TABLE.c[0] + 0.4, TABLE.top, TABLE.c[2] + 0.25], [TABLE.c[0] - 0.4, TABLE.top, TABLE.c[2] + 0.25], [TABLE.c[0], TABLE.top, TABLE.c[2] - 0.25]];
export const POT_AT: V3 = [TABLE.c[0] - 0.05, TABLE.top, TABLE.c[2] + 0.02];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(3), light: "night", sunAz: 140, sunEl: 26 },       // L1-L3 the night stairwell
  { id: 2, a: cut(3), b: cut(4), light: "day", sunAz: 58, sunEl: 36 },     // L4 the back gallery, 4B
  { id: 3, a: cut(4), b: cut(5), light: "day", sunAz: 52, sunEl: 38 },     // L5 the landlord's door
  { id: 4, a: cut(5), b: cut(7), light: "night", sunAz: 140, sunEl: 26 },  // L6-L7 the stairwell again
  { id: 5, a: cut(7), b: cut(8), light: "day", sunAz: 60, sunEl: 34 },     // L8 the school-bus stop
  { id: 6, a: cut(8), b: TOTAL, light: "night", sunAz: 160, sunEl: 34 },   // L9-L16 the flat
  { id: 7, a: TOTAL + 50, b: TOTAL + 200, light: "night", sunAz: 140, sunEl: 26 }, // cover still (never in the video)
];
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8 };
export const FLASH_AT = -100;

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
export const KC0 = SEG[5] - 1, KC1 = KC0 + 34;               // KC peeks (1.13 s, ~16.2-17.4 s)
export const PLANT_HIT = F.knocked + 2, PLANT_LAND = F.plant + 4;
export const SLIDE0 = F.under - 8, SLIDE1 = F.table9 + 4;   // the kid slides under the table
export const PLATE_LAND = [F.me, F.sister, F.plate10 - 2];  // the three plates land (kid, sister, dad's empty one)
export const RICE_A = F.skipped - 6, RICE_B = F.onto - 2;    // dad scoops his rice onto the sister's / the kid's plate
export const PUSH0 = F.pushed - 2, PUSH1 = F.across + 10;    // the kid pushes his plate across

// ---------------- the rule: shadow growth (1 = an ordinary shadow) ----------------
/** dad's stairwell shadow: frame 1 already ten times too big; it swells on "grow" (L1) and "biggest" (L6), and in L7
 *  creeps up the stairs ahead of him */
export const dadShadowA = (f: number) => 3.6 + 0.6 * easeOut((f - F.grow1) / 10) + 0.04 * Math.sin(f * 0.21);
export const dadShadowB = (f: number) => 3.7 + 0.7 * easeOut((f - F.biggest6) / 10) + 0.04 * Math.sin(f * 0.21);
export const dadCreep = (f: number) => clamp01((f - F.climbs + 6) / 40);
/** L2 the tiny fib: the kid's floor shadow stretches past his shoes */
export const fibGrow = (f: number) => 1 + 1.2 * easeOut((f - F.fib) / 14) + 0.6 * easeOut((f - F.stretches) / 16);
/** L3 the big one: the uncle's shadow pours down the whole staircase */
export const bigGrow = (f: number) => 0.6 + 3.0 * easeOut((f - F.big3) / 12) + 0.6 * easeOut((f - F.swallows) / 14);
/** L4 the lady's shadow lunges at the plant on "shadow" -> "knocked" */
export const ladyGrow = (f: number) => 1.15 + 0.75 * easeOut((f - F.shadow4 + 4) / 10);
export const ladyLunge = (f: number) => easeOut((f - F.shadow4 - 2) / 8);
/** L12 dad's shadow rises over the whole wall; L16 the kid's grows too */
export const aptDad = (f: number) => (f < F.grew12 - 4 ? 1.25 : 1.25 + 2.3 * easeOut((f - F.grew12 + 4) / 26));
export const aptKid = (f: number) => (f < F.grew16 - 8 ? 1.0 : 1.0 + 2.0 * clamp01((f - F.grew16 + 8) / 40) ** 0.8);
/** the hanging lamp's swing (rad): set off when dad says it (L12) and again as the kid says his (L16) */
export const lampSwing = (f: number) => {
  let a = 0;
  for (const [f0, amp] of [[F.shadow12 - 4, 0.34], [F.first - 6, 0.3]] as [number, number][]) {
    const t = (f - f0) / FPS;
    if (t > 0) a += amp * Math.sin(t * 3.4) * Math.exp(-t * 0.45);
  }
  return a;
};
/** plate i position at frame f (L10 the three plates land, L15 the kid's plate slides across); null = not on the table yet */
export const plateAt = (i: number, f: number): V3 | null => {
  const line = lineAt(f);
  if (line < 9) return null;
  const land = PLATE_LAND[i], s = PLATE_SPOT[i];
  if (line === 9 && f < land) {
    if (f < land - 10) return null;
    const u = (f - (land - 10)) / 10, from: V3 = [MOM_SET[0] + 0.35, 1.05, MOM_SET[2] + 0.25];
    return [from[0] + (s[0] - from[0]) * u, from[1] + (s[1] - from[1]) * u + 0.12 * Math.sin(u * Math.PI), from[2] + (s[2] - from[2]) * u];
  }
  if (i === 0 && line >= 14) {
    const u = smooth((f - PUSH0) / (PUSH1 - PUSH0)), to: V3 = [TABLE.c[0] + 0.12, TABLE.top, TABLE.c[2] - 0.2];
    return [s[0] + (to[0] - s[0]) * u, s[1], s[2] + (to[2] - s[2]) * u];
  }
  return s;
};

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
 *  above the box centre (m); creep rate per frame (negative = pull back), optional punch-in at p0; orbit = degrees */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  dur?: number; blur?: number; note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** head + shoulders (CU) at head-centre height hy above p */
const headB = (p: V3, hy = HY, s = 1): Box => bx([p[0], p[1] + hy - 0.1 * s, p[2]], 0.62 * s, 0.78 * s, 0.3);
/** waist-up (MS) of one person */
const waist = (p: V3, hy = HY): Box => bx([p[0], p[1] + hy - 0.22, p[2]], 0.95, 1.4 * (hy / HY), 0.4);
const body = (p: V3, w = 0.95, h = 2.2): Box => bx([p[0], p[1] + h / 2, p[2]], w, h, 0.4);
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const pair = (a: V3, b: V3, y = 1.0): V3 => { const m = mid(a, b); return [m[0], m[1] + y, m[2]]; };
const S6 = SEATS;

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 frame 1: dad trudges up the stairs with his grocery bags; his shadow, ten times too big, spills up the wall
    { f: 0, box: (f) => { const p = dadA(f); return bx([p[0] + 0.3, p[1] + 1.7, p[2] - 0.5], 2.6, 3.6, 1.0); }, az: -72, lens: LENS.normal, fill: 0.74, fillH: 0.62, rise: -0.9, lift: 0.1, rate: 0.003, orbit: 5, blur: 6, note: "frame 1: dad on the stairs, his giant shadow up the wall" },
    { f: F.lie1 - 6, dur: 26, box: bx([9.7, 4.7, 2.6], 4.2, 8.6, 9.0), az: -100, lens: LENS.wide, fill: 0.8, fillH: 0.74, rise: -2.6, lift: 0.04, rate: 0.002, p0: F.grow1, punch: 0.006, blur: 2, note: "crane up: the shadow over three floors, two neighbours frozen in their doors" },
    // L2 a tiny fib: the kid at the stair foot, then his floor shadow stretching past his shoes
    { f: cut(1), box: waist(FIB_KID, HY_KID), az: -40, lens: LENS.portrait, rise: 0.1, rate: 0.004, orbit: 6, blur: 11, note: "the fibbing kid, a sly grin" },
    { f: F.stretches - 12, dur: 14, box: bx([FIB_KID[0] + 0.25, 0.3, FIB_KID[2] - 0.55], 1.25, 0.75, 1.4), az: -20, lens: LENS.normal, rise: 0.45, lift: 0.06, rate: 0.004, blur: 8, note: "his shadow stretches past his shoes" },
    // L3 a big one: the uncle at the top of the flight, his shadow pours down the whole staircase; a resident tiptoes round it
    { f: cut(2), box: bx([7.9, 2.1, 4.0], 2.6, 4.6, 7.0), az: -62, lens: LENS.wide, fill: 0.78, fillH: 0.72, rise: -0.8, lift: 0.04, rate: 0.003, orbit: -6, blur: 2, note: "the whole staircase swallowed in black, a resident tiptoeing" },
    { f: F.staircase - 14, dur: 14, box: headB(UNCLE_TOP), az: -70, lens: LENS.portrait, rise: 0.05, rate: 0.003, p0: F.staircase, punch: 0.006, blur: 12, note: "the uncle CU, whistling innocently" },
  ],
  2: [
    // L4 the 4B lady tastes mom's cooking at the doors; her shadow lunges and knocks the plant off the railing
    { f: A(2), box: bx(pair(MOM_GAL, LADY_GAL, 1.25), 2.3, 1.5, 0.6), az: 16, lens: LENS.normal, rise: 0.0, lift: 0.1, rate: 0.005, orbit: 6, blur: 7, note: "mom and the 4B lady at the doors, the 4B plate" },
    { f: F.loved - 10, dur: 14, box: headB(LADY_GAL), az: 24, lens: LENS.portrait, rate: 0.004, p0: F.cooking, punch: 0.008, blur: 13, note: "the lady CU: 'loves' it" },
    { f: F.shadow4 - 10, dur: 14, box: bx([-1.9, G1 + 1.45, L.YARD.z0 + 0.8], 2.6, 2.6, 1.6), az: 10, lens: LENS.normal, fill: 0.74, rise: -0.3, lift: 0.08, rate: 0.004, blur: 4, note: "her shadow lunges along the wall at the plant" },
    { f: F.plant - 8, dur: 10, box: headB(MOM_GAL), az: 6, lens: LENS.portrait, rate: 0.004, p0: PLANT_LAND, punch: 0.01, blur: 13, note: "mom CU: shock at the crash" },
  ],
  3: [
    // L5 the landlord measures a resident's shadow at his door; SHADOW LIMIT sign; a kid grounded on the bench with a tape
    { f: A(3), box: bx(pair(LANDLORD, RESIDENT, 1.0), 2.0, 2.1, 1.0), az: 18, lens: LENS.normal, rise: -0.3, lift: 0.06, rate: 0.005, orbit: 6, blur: 6, note: "the landlord at his door, tape on a resident's shadow" },
    { f: F.door5 - 8, dur: 12, box: bx(LIMIT_SIGN, 0.8, 0.7, 0.2), az: 4, lens: LENS.portrait, rise: 0.0, lift: 0.0, rate: 0.004, blur: 6, note: "sign: SHADOW LIMIT 2 METRES" },
    { f: F.kids - 8, dur: 14, box: bx(pair(BENCH_KID, BENCH_MOM, 0.75), 1.8, 1.65, 1.0), az: -14, lens: LENS.normal, rise: 0.0, lift: 0.08, rate: 0.004, p0: F.tape, punch: 0.007, blur: 7, note: "the kid grounded, his mom with a measuring tape" },
  ],
  4: [
    // L6 dad walks in across the courtyard to the stair foot (KC peeks out behind the NO FIBBING sign); the shadow already huge
    { f: A(4), box: (f) => body(dadB(f), 1.1, 2.15), az: -60, lens: LENS.normal, rise: -0.3, lift: 0.08, rate: 0.002, blur: 6, note: "dad walks in, tired, the bags; KC behind the sign" },
    { f: F.shadow6 - 10, dur: 24, box: bx([9.6, 4.9, 5.0], 3.0, 9.4, 7.0), az: -94, lens: LENS.wide, fill: 0.76, fillH: 0.74, rise: -2.8, lift: 0.04, rate: 0.0008, p0: F.biggest6, punch: 0.002, blur: 2, note: "the biggest shadow in the building, three floors high" },
    // L7 it climbs the stairs before he does (the camera rides alongside); the gossips behind the door chain; his tired smile
    { f: cut(6), dur: 18, box: (f) => { const p = dadB(f); return bx([p[0] + 0.3, p[1] + 1.6, p[2] - 0.7], 2.4, 3.4, 1.0); }, az: -78, lens: LENS.normal, rise: -0.6, lift: 0.1, rate: 0.0, blur: 6, note: "the shadow climbs ahead of him" },
    { f: F.here - 12, dur: 12, box: bx(pair(GOSSIP, GOSSIP2, 1.3), 1.5, 1.3, 1.0), az: -104, lens: LENS.normal, rise: -0.3, rate: 0.004, p0: F.liar, punch: 0.009, blur: 9, note: "the gossips: Here comes the biggest liar!" },
    { f: F.building7 - 4, dur: 12, box: (f) => headB(dadB(f)), az: -64, lens: LENS.portrait, rise: -0.15, rate: 0.003, blur: 12, note: "dad CU: a tired smile" },
  ],
  5: [
    // L8 the school-bus stop: kids pointing and laughing; "Hey, shadow boy!"; his small face; his tiny ordinary shadow
    { f: A(5), box: bx([-5.5, 0.95, 5.45], 3.2, 1.9, 2.0), az: 24, lens: LENS.wide, fill: 0.76, rise: -0.2, lift: 0.08, rate: 0.005, orbit: 6, blur: 3, note: "kids pointing and laughing, SCHOOL BUS sign" },
    { f: F.hey - 10, dur: 12, box: headB(BULLIES[0], HY_KID, 0.85), az: 40, lens: LENS.portrait, rise: 0.05, rate: 0.004, p0: F.boy, punch: 0.01, blur: 13, note: "bully CU: Hey, shadow boy!" },
    { f: F.dad8 - 14, dur: 12, box: headB(NARR_BUS, HY_KID, 0.85), az: -10, lens: LENS.portrait, rise: 0.15, rate: 0.004, blur: 13, note: "narrator CU: small, a sweat drop" },
    { f: F.today - 10, dur: 12, box: bx([NARR_BUS[0] + 0.15, 0.35, NARR_BUS[2] - 0.4], 1.2, 0.8, 1.2), az: 8, lens: LENS.normal, rise: 0.5, lift: 0.04, rate: 0.004, blur: 9, note: "his tiny ordinary shadow" },
  ],
  6: [
    // L9 he hides under the table to catch him; eye level between the chair legs
    { f: A(6), box: bx([APT.ox + 0.7, 0.95, APT.oz + 2.4], 3.0, 1.9, 2.0), az: 16, lens: LENS.wide, fill: 0.78, rise: -0.1, lift: 0.06, rate: 0.004, orbit: 5, blur: 4, note: "the flat at night: the kid slips under the table" },
    { f: SLIDE1 - 4, dur: 12, box: headB(KID_UNDER, HY_KID_FLOOR, 0.8), az: 14, lens: LENS.portrait, rise: -0.15, rate: 0.004, blur: 13, note: "under the table: his eyes, peeking" },
    // L10 mom sets three plates; the third one empty
    { f: cut(9), box: bx([APT.ox - 0.3, 1.0, APT.oz + 2.0], 2.6, 1.8, 1.8), az: 12, lens: LENS.normal, fill: 0.66, rise: 0.4, lift: 0.06, rate: 0.003, orbit: 3, blur: 5, note: "mom sets the plates: rice, rice" },
    { f: F.empty - 12, dur: 12, box: bx([PLATE_SPOT[2][0], TABLE.top + 0.08, PLATE_SPOT[2][2]], 0.62, 0.42, 0.4), az: 8, lens: LENS.portrait, rise: 0.38, lift: 0.0, rate: 0.004, p0: F.plate10, punch: 0.008, blur: 10, note: "one empty plate" },
    // L11 dad smiles at them: "I already ate."
    { f: cut(10), box: waist(S6.dad, HY_SIT), az: 6, lens: LENS.normal, rise: 0.1, rate: 0.004, orbit: 5, blur: 9, note: "dad MS: smiles at the kids" },
    { f: F.i11 - 12, dur: 12, box: headB(S6.dad, HY_SIT), az: 4, lens: LENS.portrait, rate: 0.004, p0: F.ate11, punch: 0.008, blur: 13, note: "dad CU: I already ate." },
    // L12 the lamp swings, his shadow rises over the whole wall
    { f: cut(11), box: bx([APT.ox, 1.45, APT.oz + 1.0], 4.4, 2.75, 2.2), az: 2, lens: LENS.wide, fill: 0.8, fillH: 0.74, rise: -0.45, lift: 0.04, rate: 0.003, blur: 3, note: "the shadow grows over the whole wall" },
    // L13 he never ate (dad's warm smile); the kid under the table realises
    { f: cut(12), dur: 12, box: headB(S6.dad, HY_SIT), az: -8, lens: LENS.portrait, rise: 0.0, rate: 0.004, blur: 13, note: "dad CU: smiling, hungry" },
    { f: F.once - 10, dur: 12, box: headB(KID_UNDER, HY_KID_FLOOR, 0.8), az: 22, lens: LENS.portrait, rise: -0.15, rate: 0.004, p0: F.once, punch: 0.008, blur: 13, note: "kid CU under the table: realises" },
    // L14 every bite he skipped went onto their plates: his spoon moves his rice across; the kid's eyes well up
    { f: cut(13), box: bx([TABLE.c[0], TABLE.top + 0.25, TABLE.c[2]], 1.6, 0.85, 1.0), az: 10, lens: LENS.normal, rise: 0.75, lift: 0.0, rate: 0.004, orbit: 6, blur: 6, note: "his rice goes onto their plates" },
    { f: F.plates14 - 10, dur: 12, box: headB(KID_UNDER, HY_KID_FLOOR, 0.8), az: 18, lens: LENS.portrait, rise: -0.15, rate: 0.004, blur: 13, note: "kid CU under the table: tears" },
    // L15 tonight he pushes his plate across: "I'm full, Dad."; dad looks up
    { f: cut(14), box: bx(pair(S6.kid, S6.dad, 0.95), 1.6, 1.3, 1.8), az: 34, lens: LENS.normal, rise: 0.25, lift: 0.06, rate: 0.004, orbit: -6, blur: 6, note: "the kid pushes his plate across to dad" },
    { f: F.im - 12, dur: 12, box: headB(S6.kid, HY_KID_SIT, 0.85), az: 30, lens: LENS.portrait, rise: 0.05, rate: 0.004, p0: F.full, punch: 0.008, blur: 13, note: "kid CU: I'm full, Dad." },
    { f: F.dad15 - 6, dur: 10, box: headB(S6.dad, HY_SIT), az: 12, lens: LENS.portrait, rate: 0.004, blur: 13, note: "dad CU: looks up" },
    // L16 the kid's shadow grows too, beside dad's: pull back from the wall, both still growing at the cut (biggest motion)
    { f: cut(15), dur: 10, box: bx([APT.ox + 0.15, 1.45, APT.oz + 1.4], 3.6, 2.6, 3.0), az: 6, lens: LENS.wide, fill: 0.72, fillH: 0.7, rise: -0.25, lift: 0.04, rate: -0.0035, orbit: 10, blur: 3, note: "two shadows side by side, both growing" },
  ],
  7: [
    // Shorts cover: dad on the stairs, the giant shadow over the wall
    { f: TOTAL + 50, box: bx([9.2, 3.2, 4.6], 2.8, 5.2, 2.0), az: -72, lens: LENS.normal, fill: 0.74, fillH: 0.66, rise: -1.2, lift: -0.04, rate: 0, blur: 4, note: "cover: dad and his giant shadow" },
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
  let px = pos0[0] - look[0], pz = pos0[2] - look[2];
  if (s.orbit) {
    const u = clamp01((f - s.f) / Math.max(30, end - s.f)), a = ((s.orbit * Math.PI) / 180) * (u - 0.5);
    const c = Math.cos(a), sn = Math.sin(a), x2 = px * c + pz * sn, z2 = -px * sn + pz * c; px = x2; pz = z2;
  }
  const pos: V3 = [look[0] + px * k, Math.max(0.15, look[1] + (pos0[1] - look[1]) * k), look[2] + pz * k];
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
const KICKS: [number, number][] = [
  [T(F.grow1), 0.5], [T(F.fib), 0.3], [T(F.big3), 0.6], [T(F.swallows), 0.5], [T(F.shadow4), 0.5], [T(PLANT_HIT), 0.7], [T(PLANT_LAND), 1.0],
  [T(F.checks), 0.3], [T(F.grounded), 0.5], [T(F.biggest6), 0.6], [T(F.liar), 0.6], [T(F.building7), 0.4], [T(F.hey), 0.6], [T(F.boy), 0.7],
  [T(F.today), 0.4], [T(SLIDE1), 0.3], [T(PLATE_LAND[0]), 0.25], [T(PLATE_LAND[1]), 0.25], [T(PLATE_LAND[2]), 0.35], [T(F.grew12), 0.5],
  [T(F.wall), 0.4], [T(F.once), 0.3], [T(PUSH1 - 6), 0.3], [T(F.grew16), 0.5],
];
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
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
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

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
export const COVER_F = TOTAL + 100;
