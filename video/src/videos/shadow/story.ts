// Timeline of "Never Lend Anything in This Society" (Lane B, RETENTION.md 1a): one day in the Golmaal Dham courtyard
// (layout.ts / society.ts). The camera travels through the one continuous set (glides, cranes, push-ins, orbits); hard
// cuts only for jumps in place (RETENTION.md 4, 12-08: <= 1 hard cut per 3 s) and 8-frame crossfades.
// Lines: L1 the rule (sugar out, a sack back), L2 the schemer found the loophole / the secretary found him, L3 one rupee
// -> a hundred rain back, L4 "Mera galla khaali!", L5 one chair -> forty stack up his balcony, L6 notices on every door +
// "Lending band! Bilkul band!", L7 lends louder "Le lo, sab le lo!", L8 one scooter -> twelve honk up the stairs (KC rides
// pillion), L9 one balloon -> a thousand lift the water tank, L10 purple, collar, "Ek aur udhaar, aur tum bahar!",
// L11 smile, lean, one slap, L12 every door bursts open, L13 two hundred neighbours come running, L14-L15 he sprints out
// of the gate with the society behind him (the biggest motion) -> loops into the rule.
// Framing (RETENTION.md 4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
import { TOTAL, SEG, F, MERA, LENDING, LELO, EKAUR } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
import * as L from "./layout";
export { TOTAL, SEG, F, MERA, LENDING, LELO, EKAUR };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

/** head-centre height of a standing card (shared rig proportions); the lean shopkeeper is shorter */
export const HY = 1.44, HY_LEAN = 1.33;
const G1 = L.galY(1);

// ---------------- where people stand ----------------
export const HERO_GAL = L.HERO_GAL;                                     // L1-L2, L7: on his gallery, first floor
export const NEXT_GAL: V3 = [L.doorAt(L.NEXT_DOOR).c[0], G1, L.YARD.z0 + 0.7];
export const SEC_YARD: V3 = [-0.6, 0, -4.6];                            // L2: below, looking up
export const SHOP_HERO = L.CUSTOMER_AT, SHOP_LALA = L.SHOPKEEPER_AT;    // L3-L4
export const CHAIR_HERO: V3 = [-5.2, 0, -6.55], CHAIR_AUNTY: V3 = [-5.2, 0, -8.55]; // L5: hands one chair to the aunty at her door
export const NAIL_DOORS = [-8.4, -5.2, -1.8, 1.8, 8.4];                 // L6: ground-floor back doors that get a notice
export const SEC_NAIL: V3 = [-1.15, 0, -8.35];               // beside the door, so the notice shows                             // hammering the notice onto the door at x -1.8
export const SEC_SHOUT: V3 = [-0.4, 0, -5.4];
export const STAIR_HERO: V3 = [4.6, 0, 5.2], STAIR_TAKER: V3 = [5.5, 0, 3.6];   // L8: hands his scooter over near the stair foot (side by side for the lens)
export const KID: V3 = [3.2, 0, -5.2], BALLOON_HERO: V3 = [4.3, 0, -4.6]; // L9: one balloon for the kid
export const DUEL_HERO: V3 = [-0.34, 0, 0.6], DUEL_SEC: V3 = [0.34, 0, 0.6]; // L10-L11: nose to nose, mid-courtyard
export const GATE_OUT: V3 = [0, 0, L.YARD.z1 + 6.5];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(2), light: "day", sunAz: 52, sunEl: 38 },        // L1-L2 the gallery, crane down to the secretary
  { id: 2, a: cut(2), b: cut(4), light: "day", sunAz: 58, sunEl: 36 },   // L3-L4 the kirana shop
  { id: 3, a: cut(4), b: cut(8), light: "day", sunAz: 46, sunEl: 40 },   // L5-L8 courtyard: chairs, notices, louder, scooters
  { id: 4, a: cut(8), b: cut(9), light: "day", sunAz: 62, sunEl: 34 },   // L9 the balloon and the water tank
  { id: 5, a: cut(9), b: cut(13), light: "day", sunAz: 50, sunEl: 36 },  // L10-L13 collar, slap, doors, the crowd
  { id: 6, a: cut(13), b: TOTAL, light: "day", sunAz: 40, sunEl: 32 },   // L14-L15 out of the gate
  { id: 7, a: TOTAL + 50, b: TOTAL + 200, light: "day", sunAz: 52, sunEl: 38 }, // cover still (never in the video)
];
export const XFADE: Record<number, number> = { 2: 8, 4: 8, 6: 8 };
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
export const CUP0 = 0, TAKE = F.society1 + 8;            // the cup slides out (already moving on frame 1); the neighbour's hand takes it
export const SACK0 = F.comes - 4, SACK_HIT = F.multiplied + 2; // the sack bursts out of the next door / slams into him
export const BULB = F.loophole - 2;                       // the light bulb over the schemer
export const FLICK = F.one3 - 4, COIN_LAND = F.rupee + 4;  // the coin flicked to the shopkeeper
export const SPIT = F.hundred3 - 2;                       // the cash box spits a hundred coins up
export const CHAIR_GIVE = F.chair - 8, CHAIR_FLY = F.forty - 6; // one chair handed over; forty fly back up to his balcony
export const STACK_N = 40;
export const NAIL0 = F.nails - 4;                          // hammer strikes, notices pop door after door
export const SCOOT_GIVE = F.scooter - 6, SCOOT0 = F.twelve - 4; // twelve scooters start up the stairs
export const KC0 = F.honking - 2, KC1 = KC0 + 34;          // KC rides pillion on scooter 5 (1.13 s)
export const BALLOON_GIVE = F.balloon - 4, BURST = F.thousand - 4, LIFT0 = F.lift - 2; // balloons burst out, the tank lifts off
export const PURPLE = F.purple - 2, GRAB = F.grabs - 2;
export const LEAN = F.leans - 2, SLAP = F.slap - 1;
export const DOORS0 = F.bursts - 6;                         // every door bursts open (a ripple over 14 frames)
export const CROWD0 = F.neighbours - 8;
export const RUN0 = F.sprints - 10;                          // he sprints for the gate

/** frame at which door i bursts open (a ripple from the middle of the back block outward) */
export const doorBurstAt = (d: L.DoorId) => {
  const c = L.doorAt(d).c, r = Math.hypot(c[0], c[2] + 9) / 16;
  return DOORS0 + Math.round(r * 12) + d.floor * 2;
};
/** the schemer's sprint: from the duel spot through the gate, then right along the street; 7.5 m/s after a 0.3 s
 *  start, so he is under the gate on "gate" (gait() reads the same path, so the feet stay planted) */
const RUN_PTS: V3[] = [[DUEL_HERO[0], 0, DUEL_HERO[2]], [0, 0, L.YARD.z1 + 0.2], [1.5, 0, L.STREET.z0 + 2.0], [24, 0, L.STREET.z0 + 3.2]];
export const runAt = (f: number): V3 => {
  const t = Math.max(0, f - RUN0) / FPS, acc = 0.3, v = 7.5;
  let d = t < acc ? (0.5 * v * t * t) / acc : v * (t - acc / 2);
  for (let i = 1; i < RUN_PTS.length; i++) {
    const a = RUN_PTS[i - 1], b = RUN_PTS[i], seg = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (d <= seg || i === RUN_PTS.length - 1) { const u = Math.min(1, d / seg); return [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u]; }
    d -= seg;
  }
  return RUN_PTS[RUN_PTS.length - 1];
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
 *  above the box centre (m); creep rate per frame, optional punch-in at p0; orbit = degrees swung round the box */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  dur?: number; blur?: number; note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** head + shoulders of a standing person (CU) */
const headB = (p: V3, dy = 0, hy = HY): Box => bx([p[0], p[1] + hy - 0.1 + dy, p[2]], 0.62, 0.78, 0.3);
/** waist-up (MS) of one person */
const waist = (p: V3): Box => bx([p[0], p[1] + 1.22, p[2]], 0.95, 1.4, 0.4);
const body = (p: V3, w = 0.95, h = 2.2): Box => bx([p[0], p[1] + h / 2, p[2]], w, h, 0.4);
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
/** centre of a two-person box at body height (the people stand on the ground) */
const pair = (a: V3, b: V3, y = 1.0): V3 => { const m = mid(a, b); return [m[0], m[1] + y, m[2]]; };

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 frame 1: the schemer at his door, the steel cup of sugar already sliding out to the right; a hand takes it;
    // the next door bursts and a giant sugar sack slams into him (he lands sitting on it, grinning)
    { f: 0, box: bx([HERO_GAL[0] + 0.3, G1 + 1.22, HERO_GAL[2]], 1.05, 1.15, 0.4), az: 16, lens: LENS.portrait, fill: 0.78, fillH: 0.66, rise: 0.25, lift: 0.12, rate: 0.004, orbit: 5, blur: 12, note: "frame 1: the cup of sugar goes out of his door" },
    { f: SACK0 - 4, dur: 14, box: bx([HERO_GAL[0] + 0.5, G1 + 0.95, HERO_GAL[2]], 1.9, 1.7, 0.6), az: 24, lens: LENS.normal, rise: 0.4, lift: 0.08, rate: 0.004, p0: SACK_HIT, punch: 0.012, blur: 9, note: "the sack slams into him" },
    { f: SACK_HIT + 8, dur: 18, box: bx([HERO_GAL[0] - 0.05, G1 + 1.2, HERO_GAL[2] + 0.1], 0.8, 1.05, 0.4), az: 78, lens: LENS.portrait, rise: 0.15, lift: 0.1, rate: 0.003, blur: 12, note: "sitting on the sack, grinning (from along the gallery)" },
    // L2 "the schemer upstairs just found the loophole" (bulb), crane down past the railing to the secretary below
    { f: F.schemer2 - 10, dur: 18, box: bx([HERO_GAL[0] - 0.05, G1 + 1.35, HERO_GAL[2] + 0.1], 0.75, 1.25, 0.4), az: 64, lens: LENS.portrait, rise: 0.1, lift: 0.06, rate: 0.003, p0: BULB, punch: 0.005, blur: 12, note: "schemer CU: the light bulb" },
    { f: F.secretary2 - 22, dur: 26, box: bx([SEC_YARD[0], 1.25, SEC_YARD[2]], 1.0, 1.45, 0.4), az: 176, lens: LENS.normal, rise: 3.0, lift: 0.1, rate: 0.004, blur: 8, note: "crane down: from the gallery onto the secretary below, glaring up" },
    { f: F.found2 - 10, dur: 14, box: headB(SEC_YARD), az: 178, lens: LENS.portrait, rise: 1.5, rate: 0.004, p0: F.him2, punch: 0.01, blur: 13, note: "secretary CU: found him" },
  ],
  2: [
    // L3 at the kirana counter: one rupee flicked over; the cash box spits a hundred coins that rain on his head
    { f: A(2), box: bx(pair(SHOP_HERO, SHOP_LALA), 3.0, 2.0, 1.0), az: 64, lens: LENS.wide, fill: 0.76, rise: -0.35, lift: 0.08, rate: 0.005, orbit: 6, blur: 3, note: "the shop: schemer at the counter, the shopkeeper behind it" },
    { f: FLICK - 8, dur: 14, box: bx([(SHOP_HERO[0] + L.SHOP.counterX) / 2 - 0.2, 1.15, 2.85], 1.3, 0.8, 0.5), az: 22, lens: LENS.portrait, rise: 0.15, lift: 0.05, rate: 0.004, orbit: 8, blur: 10, note: "the coin spins onto the counter" },
    { f: SPIT - 6, dur: 14, box: headB(SHOP_LALA, 0, HY_LEAN), az: 80, lens: LENS.portrait, rate: 0.004, p0: SPIT + 4, punch: 0.01, blur: 12, note: "shopkeeper CU: the cash box spits coins" },
    { f: F.rain - 12, dur: 16, box: bx([SHOP_HERO[0], 1.6, SHOP_HERO[2]], 1.2, 2.4, 0.5), az: 36, lens: LENS.normal, rise: -0.6, lift: 0.04, rate: 0.004, p0: F.head, punch: 0.008, blur: 6, note: "a hundred rupees rain on his head" },
    // L4 "Mera galla khaali!" clutching the empty cash box; CREDIT sign behind
    { f: cut(3) - 4, dur: 16, box: bx([SHOP_LALA[0], 1.05, SHOP_LALA[2]], 0.95, 1.05, 0.4), az: 70, lens: LENS.normal, fill: 0.52, fillH: 0.5, rise: 0.3, lift: 0.12, rate: 0.0022, orbit: 12, blur: 9, note: "shopkeeper MS: clutches the cash box" },
    { f: F.mera - 10, dur: 14, box: headB(SHOP_LALA, 0, HY_LEAN), az: 66, lens: LENS.portrait, rate: 0.004, p0: F.khaali, punch: 0.01, roll: 0.04, blur: 13, note: "shopkeeper CU: Mera galla khaali!" },
  ],
  3: [
    // L5 one plastic chair for the aunty at her door; forty fly back up and stack on his gallery (crane up the stack)
    { f: A(3), box: bx(pair(CHAIR_HERO, CHAIR_AUNTY), 1.4, 2.0, 2.0), az: 32, lens: LENS.normal, rise: -0.45, lift: 0.06, rate: 0.005, orbit: 6, blur: 6, note: "he hands one red chair to the aunty" },
    { f: CHAIR_FLY - 6, dur: 20, box: (f) => bx([L.STACK[0], G1 + 0.4 + 0.03 * stackN(f), L.STACK[2]], 1.6, 1.6 + 0.06 * stackN(f), 0.8), az: 22, lens: LENS.normal, rise: -1.0, lift: 0.04, rate: 0.003, blur: 4, note: "forty chairs stack up his balcony" },
    { f: F.balcony - 14, dur: 18, box: bx([L.STACK[0] + 0.6, G1 + 1.5, L.STACK[2] + 0.2], 2.2, 3.4, 0.8), az: 14, lens: LENS.normal, rise: 0.5, rate: 0.004, p0: F.balcony, punch: 0.007, blur: 5, note: "the tower of chairs on his balcony" },
    // L6 the secretary nails a notice to every door; "Lending band! Bilkul band!"
    { f: cut(5), box: waist(SEC_NAIL), az: -12, lens: LENS.normal, rise: -0.25, rate: 0.005, orbit: 8, blur: 9, note: "secretary hammering a notice onto a door" },
    { f: F.notice - 4, dur: 18, box: bx([-1.8, 1.5, L.YARD.z0 + 0.1], 1.0, 1.1, 0.3), az: -14, lens: LENS.portrait, rise: 0.0, lift: 0.06, rate: 0.004, blur: 6, note: "a notice: NO LENDING" },
    { f: F.door6 - 8, dur: 16, box: bx([0.8, 1.5, L.YARD.z0 + 0.1], 3.6, 1.6, 0.4), az: 10, lens: LENS.normal, rise: -0.2, lift: 0.08, rate: 0.004, blur: 3, note: "the notices along the doors" },
    { f: F.lending - 14, dur: 14, box: headB(SEC_SHOUT), az: 20, lens: LENS.portrait, rate: 0.004, p0: F.band1, punch: 0.01, blur: 13, note: "secretary CU: Lending band!" },
    { f: F.bilkul - 6, dur: 14, box: waist(SEC_SHOUT), az: 30, lens: LENS.normal, rise: -0.15, rate: 0.004, p0: F.band2, punch: 0.01, roll: -0.04, blur: 9, note: "secretary MS: Bilkul band! (finger wag)" },
    // L7 the schemer just lends louder: on his gallery, the chair tower behind him, "Le lo, sab le lo!"
    { f: cut(6), box: waist(HERO_GAL), az: -20, lens: LENS.normal, rise: 0.35, rate: 0.005, orbit: -8, blur: 9, note: "schemer MS on his gallery, chairs behind" },
    { f: F.le1 - 10, dur: 14, box: headB(HERO_GAL), az: -10, lens: LENS.portrait, rise: 0.25, rate: 0.004, p0: F.sab, punch: 0.01, blur: 13, note: "schemer CU: Le lo, sab le lo!" },
    { f: F.lo2 - 2, dur: 16, box: bx([HERO_GAL[0], G1 + 0.6, HERO_GAL[2] + 0.4], 3.2, 3.0, 2.0), az: -24, lens: LENS.wide, fill: 0.7, rise: -1.6, lift: 0.06, rate: 0.004, blur: 3, note: "neighbours peek over the railings" },
    // L8 his rusty scooter to a neighbour at the stair foot; twelve scooters come honking up the stairs (KC pillion)
    { f: cut(7), box: bx(pair(STAIR_HERO, STAIR_TAKER), 2.2, 1.9, 1.0), az: -58, lens: LENS.normal, rise: -0.3, lift: 0.06, rate: 0.005, orbit: -6, blur: 6, note: "he wheels his rusty scooter over" },
    { f: SCOOT0 - 8, dur: 20, box: bx([(L.STAIR.x0 + L.STAIR.x1) / 2, L.FL * 0.55, (L.STAIR.z0 + L.STAIR.z1) / 2], 1.6, 4.4, 6.2), az: -84, lens: LENS.wide, fill: 0.72, fillH: 0.72, rise: -0.35, lift: 0.04, rate: 0.003, orbit: -6, blur: 2, note: "twelve scooters honk up the stairs" },
    { f: KC0 - 4, dur: 14, box: bx([(L.STAIR.x0 + L.STAIR.x1) / 2, L.stairY(4.6) + 1.0, 4.6], 1.4, 1.6, 1.4), az: -78, lens: LENS.normal, rise: -0.1, rate: 0.004, blur: 6, note: "scooters on the stairs (KC rides pillion)" },
    { f: F.stairs - 4, dur: 14, box: bx([(L.STAIR.x0 + L.STAIR.x1) / 2 - 0.3, L.FL + 0.8, L.STAIR.z1 + 0.4], 2.2, 1.9, 1.4), az: -60, lens: LENS.normal, rise: -0.3, rate: 0.004, p0: F.stairs + 4, punch: 0.008, blur: 6, note: "scooters spill onto the gallery" },
  ],
  4: [
    // L9 one balloon for a kid; a thousand burst out and lift the water tank off the roof (crane up)
    { f: A(4), box: bx(pair(KID, BALLOON_HERO), 1.8, 1.9, 1.0), az: 28, lens: LENS.normal, rise: -0.4, lift: 0.06, rate: 0.005, blur: 7, note: "one balloon for the kid" },
    { f: BURST - 6, dur: 24, box: (f) => bx([L.TANK.x, L.TANK.base + 1.6 + liftY(f) * 0.6, L.TANK.z + 1.0], 5.2, 5.5, 3.0), az: 10, lens: LENS.wide, fill: 0.66, rise: -6.0, lift: 0.0, rate: 0.003, blur: 2, note: "crane up: a thousand balloons, the tank lifts off the roof" },
    { f: F.roof - 10, dur: 14, box: (f) => bx([L.TANK.x, L.TANK.base + 1.2 + liftY(f), L.TANK.z], 3.2, 4.2, 2.4), az: 18, lens: LENS.normal, rise: -0.8, rate: 0.004, p0: F.roof, punch: 0.008, blur: 3, note: "the tank floats up, water spilling" },
  ],
  5: [
    // L10 the secretary goes purple and grabs him by the collar: "Ek aur udhaar, aur tum bahar!" (points at the gate)
    { f: A(5), box: headB(DUEL_SEC), az: 30, lens: LENS.portrait, rate: 0.004, p0: PURPLE + 2, punch: 0.01, blur: 13, note: "secretary CU goes purple, steam" },
    { f: GRAB - 8, dur: 14, box: bx([0, 1.32, DUEL_HERO[2]], 1.35, 1.05, 0.5), az: 6, lens: LENS.normal, fill: 0.62, rise: 0.0, rate: 0.004, p0: GRAB + 2, punch: 0.009, blur: 10, note: "two-shot: grabs him by the collar" },
    { f: F.ek - 8, dur: 14, box: headB(DUEL_SEC), az: 36, lens: LENS.portrait, rate: 0.004, p0: F.udhaar, punch: 0.009, blur: 13, note: "secretary CU: Ek aur udhaar" },
    { f: F.tum - 10, dur: 14, box: bx([DUEL_SEC[0] + 0.25, 1.3, DUEL_SEC[2]], 1.4, 1.4, 0.5), az: 24, lens: LENS.normal, rise: -0.1, rate: 0.004, p0: F.bahar, punch: 0.01, roll: 0.04, blur: 9, note: "aur tum bahar! (points at the gate)" },
    // L11 he smiles, leans in, and lends the secretary one slap
    { f: cut(10), box: headB(DUEL_HERO), az: -30, lens: LENS.portrait, rate: 0.004, p0: F.smiles + 4, punch: 0.008, blur: 13, note: "schemer CU: a slow smile" },
    { f: LEAN - 6, dur: 14, box: bx([0, 1.34, DUEL_HERO[2]], 1.3, 1.0, 0.5), az: -8, lens: LENS.normal, fill: 0.62, rise: 0, rate: 0.004, blur: 10, note: "he leans in, a wink" },
    { f: SLAP - 10, dur: 14, box: bx([0.12, 1.36, DUEL_HERO[2]], 1.2, 0.95, 0.5), az: 4, lens: LENS.normal, fill: 0.62, rate: 0.004, p0: SLAP, punch: 0.012, blur: 10, note: "SLAP: one cartoon tap, the secretary stunned" },
    // L12 every door in the society bursts open at once (pull back to the wide, low, tilted up at the galleries)
    { f: cut(11), box: bx([0, 3.7, L.YARD.z0 + 0.6], 7.4, 7.6, 1.0), az: 2, lens: LENS.wide, fill: 0.74, fillH: 0.74, rise: -2.9, lift: 0.02, rate: 0.003, blur: 0, note: "wide from the courtyard: every door bursts open, the pair in front" },
    { f: F.once - 16, dur: 22, box: bx([-9.6, 3.6, -1.5], 1.2, 7.0, 8.0), az: 90, lens: LENS.wide, fill: 0.74, rise: -2.6, lift: 0.0, rate: 0.003, blur: 0, note: "the left wing: heads in every doorway, the secretary grinning" },
    // L13 two hundred neighbours come running; he goes white
    { f: cut(12), box: bx([0, 1.1, -0.4], 4.4, 2.2, 4.4), az: -30, lens: LENS.wide, fill: 0.8, rise: 2.4, lift: 0.05, rate: 0.004, blur: 0, note: "the crowd pours out of every door, down the stairs" },
    { f: F.running - 4, dur: 14, box: headB(DUEL_HERO), az: 8, lens: LENS.portrait, rate: 0.0015, p0: F.return, punch: 0.008, blur: 12, note: "schemer CU: shock, sweat" },
  ],
  6: [
    // L14-L15 he sprints out through the gate with the whole society behind him: the camera backs out through the gate
    // ahead of him (board in frame <= 1 s), then rides along the chase in the street; the biggest motion is the last 3 s
    { f: A(6), box: (f) => body(runAt(f), 1.2, 2.3), az: 0, lens: LENS.normal, rise: -0.5, lift: 0.06, rate: 0.0, blur: 4, note: "he sprints at the camera, the society behind him" },
    { f: F.gate - 8, dur: 12, box: bx([0, 2.6, L.YARD.z1 + 0.1], 6.2, 5.0, 1.0), az: 0, lens: LENS.wide, fill: 0.72, fillH: 0.72, rise: -1.2, lift: 0.0, rate: 0.003, blur: 0, note: "out under the gate board" },
    { f: F.gate + 16, dur: 16, box: (f) => bx([runAt(f)[0] - 1.2, 1.2, runAt(f)[2]], 3.0, 2.3, 2.0), az: 100, lens: LENS.wide, fill: 0.8, rise: -0.55, lift: 0.08, rate: 0.0, blur: 0, note: "the chase coming at the lens along the street" },
    { f: F.all15 - 18, dur: 20, box: (f) => bx([runAt(f)[0] - 2.0, 1.25, runAt(f)[2] + 0.2], 3.6, 2.4, 2.4), az: 100, lens: LENS.wide, fill: 0.84, rise: -0.55, lift: 0.06, rate: 0.0, blur: 0, note: "the whole society chasing him, dust" },
  ],
  7: [
    // Shorts cover (thumbnail skill, 2026-12-09): one chair on his palm, the 40-chair tower beside him; top band clear for "1 -> 40"
    { f: TOTAL + 50, box: bx([HERO_GAL[0] - 0.75, G1 + 1.45, HERO_GAL[2]], 2.3, 2.9, 0.5), az: 14, lens: LENS.portrait, fill: 0.72, fillH: 0.64, rise: 0.3, lift: -0.06, rate: 0, blur: 6, note: "cover: one chair in his hand, forty beside him" },
  ],
};
/** chairs stacked so far (L5) */
export function stackN(f: number) { return Math.round(STACK_N * clamp01((f - CHAIR_FLY) / (F.balcony - CHAIR_FLY + 4))); }
/** the tank's lift above its platform (L9), m */
export function liftY(f: number) { const u = Math.max(0, f - LIFT0) / FPS; return 1.8 * u * u + 1.4 * u; }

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
  const pos: V3 = [look[0] + px * k, Math.max(0.4, look[1] + (pos0[1] - look[1]) * k), look[2] + pz * k];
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
  [T(SACK_HIT), 1.0], [T(SACK_HIT + 7), 0.6], [T(BULB), 0.4], [T(F.him2), 0.5], [T(COIN_LAND), 0.4], [T(SPIT + 2), 0.6], [T(F.head), 0.7],
  [T(F.mera), 0.4], [T(F.khaali), 0.6], [T(CHAIR_FLY + 4), 0.5], [T(F.balcony), 0.7], [T(NAIL0), 0.5], [T(NAIL0 + 9), 0.5], [T(NAIL0 + 18), 0.5],
  [T(F.band1), 0.6], [T(F.band2), 0.7], [T(F.sab), 0.5], [T(F.lo2), 0.5], [T(F.honking), 0.6], [T(F.stairs), 0.6], [T(BURST), 0.8],
  [T(F.lift), 0.6], [T(F.roof), 0.5], [T(PURPLE), 0.5], [T(GRAB), 0.7], [T(F.udhaar), 0.5], [T(F.bahar), 0.8], [T(SLAP), 1.1], [T(SLAP + 7), 0.6],
  [T(DOORS0 + 4), 0.9], [T(F.once), 0.7], [T(F.neighbours), 0.6], [T(F.return), 0.6], [T(F.gate), 0.7], [T(F.behind), 0.6], [T(F.shouting), 0.8], [T(F.rule), 0.9],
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
