// Timeline of "Why Babies Get Claps, Grandpas Get Sighs": the living room on a holiday evening (L1-L4, and again for
// the payoff L15), the dining room at dinner (L5-L11a), the brain cutaway (L11b-L12a), and the hallway with the mirror,
// the family photo wall and the console drawer with the old photo (L12b-L14). The camera travels inside each place
// (glides, push-ins, punch-ins, slow orbits); places change on 10-frame crossfades; one hard cut (L4, a jump in time).
// Lines (beats.ts from the voice's word times): L1 the kid cheers Grandpa's three wobbly steps on his walker (the baby
// wobbles beside him); L2 the holidays, the family on the sofa, the big brother mortified; L3 "Stop it! That's
// embarrassing!"; L4 he sighs every time Grandpa spills his tea; L5 at dinner the baby drops her peas: "aww!"; L6 Grandpa
// drops his peas: the table sighs; L7 the baby dozes off: out come the phones; L8 Grandpa dozes off (KC peeks from the
// curtain), the eye roll; L9 "Somebody wake him up."; L10 the kid claps louder, Grandpa beams; L11 big head, huge eyes,
// chubby cheeks -> the reward centre lights up, a free treat (cookie); L12 old age dims it; the mirror ages the brother,
// he pulls away; L13 the photo wall from baby to Grandpa; L14 the old photo: young Grandpa clapping at his first steps;
// L15 Grandpa stands, the brother cheers too (confetti, the biggest motion) -> loops into the hook.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
import { TOTAL, SEG, F, STOP, WAKE } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
import { moveAt } from "../../shared/actor/acting";
export { TOTAL, SEG, F, STOP, WAKE };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

// ---------------- the cast: card scales and head-centre heights (standing; seated = rise pose 0) ----------------
export const SC = { kid: 0.86, bro: 0.97, gp: 0.96, baby: 0.72, mom: 0.95, dad: 1.0 };
export const HC = { kid: 0.95, bro: 1.32, gp: 1.38, baby: 0.62, mom: 1.38, dad: 1.46 };
/** seated (rise pose 0): head centre above the floor */
export const HCS = { kid: 0.73, bro: 1.0, gp: 1.07, mom: 1.06, dad: 1.12 };
/** the baby sitting in the high chair (sit mode): head centre above the card's y */
export const HC_BABY_SIT = 0.48;

// ---------------- A: the living room (origin): back wall z -3.2, window centre x -0.6, tree back right ----------------
export const ROOM_A = { x0: -4.2, x1: 4.2, z0: -3.2, z1: 4.0, h: 2.7 };
export const WIN_A = { x: -0.6, w: 1.7, y0: 0.95, y1: 2.15 };
export const BANNER: V3 = [-0.6, 2.38, -3.17];
export const TREE: V3 = [2.75, 0, -2.45];
export const ARMCHAIR: V3 = [-2.35, 0, -1.95];     // Grandpa's armchair (faces +z)
export const SOFA = { x0: -1.9, x1: 0.7, z0: -3.15, z1: -2.3, seat: 0.44 };
export const MOM_A: V3 = [-1.25, 0, -2.25], DAD_A: V3 = [-0.05, 0, -2.25];
export const GP_SEAT: V3 = [ARMCHAIR[0], 0, ARMCHAIR[2] + 0.45];
export const BRO_A: V3 = [1.75, 0, -1.25];
export const KID_A: V3 = [-0.05, 0, -0.55];
/** L1: Grandpa's three wobbly steps on the walker (toward the camera), the baby wobbling beside him */
export const GP_W0: V3 = [-0.45, 0, -2.0], GP_W1: V3 = [-0.3, 0, -1.0];
export const WALK0 = -6, WALK1 = F.steps1 + 26;
export const gpWalk = moveAt(GP_W0, GP_W1, WALK0, WALK1, 0.2);
export const BB_W0: V3 = [-1.05, 0, -1.85], BB_W1: V3 = [-0.92, 0, -0.95];
export const bbWalk = moveAt(BB_W0, BB_W1, WALK0 + 4, WALK1 + 8, 0.2);
/** the step counter pops (1! 2! 3!) */
export const STEP_POPS = [F.three, F.wobbly + 6, F.steps1 + 6];
/** L4 (after the hard cut): Grandpa in his armchair with a cup of tea; the brother on the sofa arm */
export const BRO_A4: V3 = [0.58, 0, -2.25];
export const SPILL = F.spills + 2;
/** L15 the payoff: Grandpa stands up out of the armchair onto his walker; confetti */
export const RISE0 = F.stands - 6, RISE1 = RISE0 + 16;
export const BRO_A15: V3 = [-1.6, 0, -1.15], KID_A15: V3 = [-0.9, 0, -0.95], BABY_A15: V3 = [-1.3, 0, -0.5];
export const POP15 = F.cheers15 - 2;

// ---------------- B: the dining room (x ~ 300) ----------------
export const ROOM_B = { x0: 296, x1: 306, z0: -3.2, z1: 4.0, h: 2.7 };
export const TABLE = { x0: 298.8, x1: 301.2, z0: -1.75, z1: -0.85, top: 0.76 };
export const MOM_B: V3 = [299.2, 0, -2.15], DAD_B: V3 = [299.95, 0, -2.15], GP_B: V3 = [300.75, 0, -2.15];
export const HCHAIR: V3 = [301.72, 0, -1.3];      // the high chair at the table's right end
export const HCHAIR_SEAT = 0.66;
export const BABY_B: V3 = [301.72, HCHAIR_SEAT - 0.05, -1.24];
export const KID_B: V3 = [298.28, 0, -1.3];
export const KID_CHAIR_SEAT = 0.46;
export const BRO_B: V3 = [299.15, 0, -0.32];
export const WIN_B = { x: 300.0, w: 1.4, y0: 1.0, y1: 2.1 };
/** KC peeks out from behind the right-hand curtain (one cameo, 1.3 s) */
export const KC_B: V3 = [301.2, 0.7, -3.0];
export const KC0 = F.dozes8 + 14, KC1 = KC0 + 39;
export const PEAS5 = F.drops5 + 2, PEAS6 = F.drops6 + 2;
export const PHONES0 = F.out7 - 4;
export const KIDUP0 = F.kid - 6;                  // the kid climbs up to stand on his chair (rise in-betweens)

// ---------------- C: the brain cutaway (x ~ -300) ----------------
export const BRAIN = { c: [-300, 2.05, 0] as V3, w: 3.2, h: 4.0 };
/** a point on the brain card from its 800 x 1000 design coordinates */
export const brainAt = (xd: number, yd: number, dz = 0.03): V3 => [BRAIN.c[0] - BRAIN.w / 2 + (xd / 800) * BRAIN.w, BRAIN.c[1] + BRAIN.h / 2 - (yd / 1000) * BRAIN.h, BRAIN.c[2] + dz];
export const SEEN: V3 = [-298.6, 2.95, 0.35];      // the portrait it is looking at (baby, then Grandpa)
export const glowK = (f: number) => smooth((f - F.light + 2) / 22) * (1 - smooth((f - F.opposite + 2) / 18));
export const dimK = (f: number) => smooth((f - F.opposite + 2) / 18);
export const COOKIE0 = F.free - 4;

// ---------------- D: the hallway (x ~ -600): back wall z -1.6 ----------------
export const HALL = { x0: -604.5, x1: -595.5, z0: -1.6, h: 2.7 };
export const MIRROR = { c: [-602.4, 1.42, -1.56] as V3, w: 0.62, h: 0.86 };
export const CONSOLE = { x0: -603.05, x1: -601.75, z0: -1.6, z1: -1.18, h: 0.8 };
export const BRO_D: V3 = [-601.75, 0, -0.95];
export const BRO_D_BACK: V3 = [-601.35, 0, -0.45];
export const AGE0 = F.whispers - 2, AGE1 = F.future + 12;
export const PULL0 = F.pull - 4, PULL1 = F.away + 16;
export const broBack = moveAt(BRO_D, BRO_D_BACK, PULL0, PULL1, 0.3);
export const FRAMES: { who: "baby" | "kid" | "teen" | "dad" | "grandpa"; at: V3 }[] = [
  { who: "baby", at: [-600.4, 1.32, -1.57] }, { who: "kid", at: [-599.55, 1.6, -1.57] }, { who: "teen", at: [-598.7, 1.34, -1.57] },
  { who: "dad", at: [-597.85, 1.62, -1.57] }, { who: "grandpa", at: [-597.0, 1.38, -1.57] },
];
export const BRO_D13: V3 = BRO_D_BACK;
/** L14: the brother walks back to the console, opens its drawer, lifts the old photo */
export const BRO_D14: V3 = [-601.8, 0, -0.75];
export const broTo14 = moveAt(BRO_D13, BRO_D14, SEG[13] - 8, F.finds + 4, 0.25);
export const DRAWER0 = F.finds - 2, LIFT0 = F.photo - 6, LIFT1 = F.photo + 10;

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const B_END = F.light - 4, C_END = F.whispers - 4;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(4), light: "night", sunAz: 50, sunEl: 32 },          // L1-L4 the living room
  { id: 2, a: cut(4), b: B_END, light: "night", sunAz: 45, sunEl: 36 },      // L5-L11a the dining room
  { id: 3, a: B_END, b: C_END, light: "night", sunAz: 40, sunEl: 40 },       // L11b-L12a the brain
  { id: 4, a: C_END, b: cut(14), light: "night", sunAz: 55, sunEl: 34 },     // L12b-L14 the hallway
  { id: 5, a: cut(14), b: TOTAL, light: "night", sunAz: 50, sunEl: 32 },     // L15 the living room again
  { id: 6, a: TOTAL + 50, b: TOTAL + 200, light: "night", sunAz: 50, sunEl: 32 }, // Shorts cover still (never in the video)
];
export const XFADE: Record<number, number> = { 2: 10, 3: 10, 4: 10, 5: 10 };
export const FLASH_AT = -100;
export const placeOf = (id: number): "A" | "B" | "C" | "D" => (id === 1 || id === 5 ? "A" : id === 2 || id === 6 ? "B" : id === 3 ? "C" : "D");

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
/** the cover still (thumbnail skill, concept "Same mess"): Grandpa and the baby side by side at dinner, both dropping
 *  their peas; hearts over the baby, a sigh over Grandpa (staged in cast.ts stageCover) */
export const COVER_STAGE = F.peas6 + 6;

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
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** head + shoulders of a person whose head centre is at height hy */
const headB = (p: V3, hy: number, s = 1): Box => bx([p[0], p[1] + hy - 0.08 * s, p[2]], 0.62 * s, 0.76 * s, 0.3);
/** waist-up of a person (head centre hy) */
const waist = (p: V3, hy: number, s = 1): Box => bx([p[0], p[1] + hy - 0.32 * s, p[2]], 0.95 * s, 1.2 * s, 0.4);

/** the L1 trio: Grandpa on his walker, the baby beside him, the kid clapping */
const trio = (f: number): Box => { const g = gpWalk(f); return bx([g[0] - 0.2, 0.82, g[2]], 1.3, 1.5, 0.6); };
const TABLE_B = bx([300.45, 1.0, -1.75], 2.9, 1.2, 1.3);

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 the hook: the kid mid-clap cheering, Grandpa mid-step on his walker grinning, the baby wobbling beside him
    { f: 0, box: trio, az: 10, lens: LENS.normal, fill: 0.74, rise: -0.3, lift: 0.1, rate: 0.003, orbit: 6, blur: 8, note: "frame 1: kid cheering + Grandpa's wobbly steps + the baby" },
    { f: F.like1 - 10, dur: 22, box: (f) => { const g = gpWalk(f); return bx([g[0] - 0.3, 0.95, g[2]], 1.15, 1.35, 0.5); }, az: 4, lens: LENS.normal, fill: 0.72, rise: -0.2, rate: 0.004, p0: F.walk, punch: 0.006, blur: 10, note: "Grandpa + the baby side by side: like a baby's first walk" },
    // L2 the holidays (the tree), the family on the sofa, the big brother mortified
    { f: SEG[1] - 6, dur: 24, box: bx([TREE[0] - 0.1, 1.15, TREE[2]], 1.5, 2.1, 0.8), az: -14, lens: LENS.normal, fill: 0.72, rise: -0.3, rate: 0.004, orbit: -6, blur: 6, note: "the holiday tree, lights twinkling" },
    { f: F.familys - 12, dur: 26, box: bx([-0.55, 0.95, -1.5], 1.7, 1.6, 1.8), az: 6, lens: LENS.normal, fill: 0.72, rise: -0.3, rate: 0.004, orbit: 6, blur: 6, note: "the whole family: Mom + Dad on the sofa waving, Grandpa, the baby, the kid" },
    { f: F.big2 - 12, dur: 24, box: waist(BRO_A, HC.bro), az: -12, lens: LENS.normal, rise: -0.35, rate: 0.004, p0: F.mortified, punch: 0.009, blur: 9, note: "the big brother: mortified (facepalm)" },
    // L3 "Stop it! That's embarrassing!"
    { f: SEG[2] - 6, dur: 18, box: headB(BRO_A, HC.bro), az: -8, lens: LENS.portrait, rate: 0.004, p0: F.embarrassing, punch: 0.009, blur: 12, note: "brother CU: Stop it! That's embarrassing!" },
    // L4 (hard cut, later that evening) the brother sighs; Grandpa spills his tea; the brother sighs again
    { f: SEG[3] - 3, box: waist(BRO_A4, HCS.bro), az: 10, lens: LENS.normal, rise: -0.3, rate: 0.004, orbit: 6, blur: 9, note: "the brother on the sofa arm, a big sigh" },
    { f: F.grandpa4 - 12, dur: 22, box: bx([GP_SEAT[0] + 0.1, HCS.gp - 0.38, GP_SEAT[2]], 1.0, 1.15, 0.5), az: 8, lens: LENS.normal, rise: -0.15, rate: 0.003, p0: SPILL, punch: 0.005, blur: 10, note: "Grandpa's teacup trembles; the tea spills" },
  ],
  2: [
    // L5 dinner: the table; the baby drops her peas; "aww!"
    { f: A(2), box: TABLE_B, az: 40, lens: LENS.wide, fill: 0.8, rise: -0.1, lift: 0.08, rate: 0.003, orbit: 6, blur: 4, note: "dinner: the family round the table" },
    { f: F.baby5 - 12, dur: 22, box: bx([BABY_B[0], BABY_B[1] + HC_BABY_SIT - 0.1, BABY_B[2]], 0.75, 0.85, 0.4), az: -10, lens: LENS.portrait, rate: 0.004, p0: PEAS5, punch: 0.01, blur: 12, note: "baby CU: drops her mashed peas" },
    { f: F.everyone - 12, dur: 24, box: bx([(MOM_B[0] + DAD_B[0]) / 2, HCS.mom - 0.2, MOM_B[2]], 1.45, 0.95, 0.6), az: 4, lens: LENS.normal, fill: 0.66, rise: 0.1, rate: 0.003, p0: F.aww, punch: 0.006, blur: 6, note: "everyone: aww! (hearts)" },
    // L6 Grandpa drops his peas: the whole table sighs
    { f: SEG[5] - 8, dur: 22, box: bx([GP_B[0], 0.95, GP_B[2] + 0.2], 0.78, 0.92, 0.4), az: 2, lens: LENS.portrait, rate: 0.004, p0: PEAS6, punch: 0.006, blur: 12, note: "Grandpa CU: drops his peas" },
    { f: F.whole6 - 12, dur: 24, box: TABLE_B, az: 48, lens: LENS.wide, fill: 0.74, rise: -0.1, lift: 0.08, rate: 0.003, orbit: -6, p0: F.sighs6, punch: 0.005, blur: 4, note: "the whole table sighs" },
    // L7 the baby dozes off; out come the phones
    { f: SEG[6] - 8, dur: 22, box: bx([BABY_B[0], BABY_B[1] + HC_BABY_SIT - 0.08, BABY_B[2]], 0.75, 0.85, 0.4), az: -12, lens: LENS.portrait, rate: 0.004, orbit: -6, blur: 12, note: "baby dozes off in her high chair" },
    { f: PHONES0 - 8, dur: 22, box: bx([299.5, 0.95, -1.2], 1.5, 1.2, 1.9), az: 10, lens: LENS.normal, fill: 0.7, rise: 0.1, rate: 0.004, p0: F.phones, punch: 0.009, blur: 6, note: "out come the phones (flashes)" },
    // L8 Grandpa dozes off over his plate (KC peeks from the curtain); the brother rolls his eyes
    { f: SEG[7] - 8, dur: 22, box: bx([(GP_B[0] + BABY_B[0]) / 2, 0.95, -1.7], 1.5, 1.1, 0.9), az: 8, lens: LENS.normal, fill: 0.74, rise: 0.0, rate: 0.004, orbit: 6, blur: 7, note: "Grandpa dozes over his plate; KC peeks from the curtain" },
    { f: F.brother8 - 12, dur: 22, box: headB(BRO_B, HCS.bro), az: 14, lens: LENS.portrait, rate: 0.004, p0: F.rolls, punch: 0.009, roll: 0.03, blur: 13, note: "brother CU: rolls his eyes" },
    // L9 "Somebody wake him up." (thumb at Grandpa)
    { f: SEG[8] - 6, dur: 14, box: waist(BRO_B, HCS.bro), az: 20, lens: LENS.normal, fill: 0.62, rise: -0.1, rate: 0.006, orbit: 6, blur: 8, note: "Somebody wake him up (points at Grandpa)" },
    // L10 the kid stands on his chair clapping; Grandpa beams
    { f: SEG[9] - 4, dur: 22, box: bx([KID_B[0], HC.kid - 0.35, KID_B[2]], 0.95, 1.25, 0.4), az: -16, lens: LENS.normal, rise: -0.1, rate: 0.004, p0: F.louder, punch: 0.009, blur: 9, note: "the kid jumps up, clapping louder" },
    { f: F.grandpa10 - 6, box: headB(GP_B, HCS.gp, 1.15), az: 4, lens: LENS.portrait, rate: 0.004, p0: F.beams, punch: 0.01, blur: 13, note: "Grandpa wakes up beaming" },
    // L11a the baby: big head, huge eyes, chubby cheeks (circled)
    { f: SEG[10] - 6, dur: 22, box: bx([BABY_B[0], BABY_B[1] + HC_BABY_SIT - 0.02, BABY_B[2]], 0.6, 0.62, 0.3), az: -6, lens: LENS.portrait, fill: 0.5, rate: 0.0035, p0: F.huge, punch: 0.004, orbit: 14, roll: 0.02, blur: 14, note: "baby CU: big head, huge eyes, chubby cheeks" },
  ],
  3: [
    // L11b the reward centre lights up; a free treat (the cookie); L12a old age: it dims
    { f: A(3), box: bx(BRAIN.c, 3.3, 4.1, 0.2), az: 0, lens: LENS.normal, fill: 0.74, fillH: 0.66, lift: 0.04, rate: 0.0025, blur: 3, note: "the brain cutaway" },
    { f: F.reward - 12, dur: 24, box: bx(brainAt(470, 520), 1.6, 1.7, 0.2), az: 6, lens: LENS.portrait, rate: 0.004, p0: F.center, punch: 0.008, orbit: 6, blur: 6, note: "the reward centre glows" },
    { f: COOKIE0 - 6, dur: 14, box: bx(brainAt(470, 380), 1.4, 1.5, 0.2), az: 2, lens: LENS.portrait, rate: 0.005, p0: F.treat, punch: 0.01, blur: 6, note: "a free treat: the cookie pops out" },
    { f: F.old12 - 8, dur: 22, box: bx([-299.2, 2.15, 0.1], 3.0, 3.4, 0.4), az: -6, lens: LENS.normal, fill: 0.74, fillH: 0.62, lift: 0.04, rate: 0.003, p0: F.opposite, punch: 0.005, blur: 4, note: "old age: the glow dims" },
  ],
  4: [
    // L12b the mirror: his reflection ages; he pulls away
    { f: A(4), box: bx([(MIRROR.c[0] + BRO_D[0]) / 2, 1.2, -1.2], 1.55, 1.6, 0.6), az: 14, lens: LENS.normal, fill: 0.72, rise: 0.0, rate: 0.004, orbit: 5, blur: 7, note: "the brother at the hallway mirror" },
    { f: F.whispers + 4, dur: 26, box: bx(MIRROR.c, 0.68, 0.92, 0.1), az: 8, lens: LENS.portrait, rate: 0.004, p0: F.future, punch: 0.007, blur: 9, note: "the reflection ages" },
    { f: PULL0 - 6, dur: 22, box: (f) => { const b = broBack(f); return waist(b, HC.bro); }, az: 12, lens: LENS.normal, rise: -0.3, rate: 0.003, orbit: 6, blur: 9, note: "he pulls away" },
    // L13 the photo wall: baby -> kid -> teen -> dad -> Grandpa (follow move along the frames); the brother looking
    { f: SEG[12] - 6, dur: 12, box: bx(FRAMES[0].at, 0.6, 0.72, 0.1), az: 4, lens: LENS.portrait, rate: 0.003, blur: 8, note: "photo: the baby" },
    { f: F.better - 6, dur: 14, box: bx(FRAMES[1].at, 0.6, 0.72, 0.1), az: 2, lens: LENS.portrait, rate: 0.003, blur: 8, note: "photo: the kid" },
    { f: F.day - 10, dur: 16, box: bx(FRAMES[2].at, 0.6, 0.72, 0.1), az: 0, lens: LENS.portrait, rate: 0.003, blur: 8, note: "photo: the teen" },
    { f: F.grandpa13 - 12, dur: 18, box: bx(FRAMES[4].at, 0.6, 0.72, 0.1), az: -4, lens: LENS.portrait, rate: 0.004, p0: F.shows, punch: 0.006, blur: 8, note: "photo: Grandpa" },
    { f: F.heading - 6, dur: 16, box: bx([-600.3, 1.25, -1.0], 2.6, 1.6, 1.0), az: 8, lens: LENS.normal, fill: 0.74, rise: 0.0, rate: 0.004, orbit: 5, blur: 6, note: "the brother looking at Grandpa's photo" },
    // L14 he walks to the console, opens the drawer, lifts the old photo; CU of the photo; his face softens
    { f: SEG[13] - 6, dur: 22, box: (f) => { const b = broTo14(f); return bx([b[0] - 0.15, 1.0, b[2] - 0.2], 1.5, 1.7, 0.6); }, az: 10, lens: LENS.normal, fill: 0.72, rise: -0.1, rate: 0.003, blur: 7, note: "he finds the old photo in the drawer" },
    { f: F.young - 10, dur: 20, box: bx([BRO_D14[0], 1.04, BRO_D14[2] + 0.2], 0.62, 0.55, 0.1), az: 2, lens: LENS.portrait, rate: 0.004, p0: F.clapping, punch: 0.006, blur: 12, note: "the old photo: young Grandpa clapping at his first steps" },
    { f: F.first14 - 8, dur: 18, box: headB(BRO_D14, HC.bro), az: 6, lens: LENS.portrait, rate: 0.004, p0: F.steps14, punch: 0.006, blur: 13, note: "brother CU: his face softens" },
  ],
  5: [
    // L15 Grandpa stands up onto his walker; the brother cheers too: confetti (the biggest motion) -> loops into the hook
    { f: A(5), box: bx([GP_SEAT[0] + 0.4, 0.95, -1.35], 1.5, 1.55, 0.6), az: 12, lens: LENS.normal, fill: 0.74, rise: -0.2, lift: 0.08, rate: 0.004, orbit: 6, blur: 6, note: "Grandpa in his armchair, the brother beside him" },
    { f: RISE0 - 6, dur: 18, box: bx([GP_SEAT[0], 1.0, GP_SEAT[2]], 1.0, 1.55, 0.5), az: 6, lens: LENS.normal, rise: -0.25, rate: 0.004, p0: RISE1, punch: 0.006, blur: 9, note: "Grandpa stands up onto his walker" },
    { f: F.brother15 - 10, dur: 16, box: bx([-1.75, 0.95, -1.1], 1.6, 1.65, 0.8), az: 12, lens: LENS.normal, fill: 0.66, rise: -0.15, lift: 0.08, rate: 0.005, orbit: 10, blur: 5, note: "the brother cheers too: confetti" },
  ],
  6: [
    { f: TOTAL + 50, box: bx([(GP_B[0] + BABY_B[0]) / 2 + 0.07, 0.98, -1.7], 1.0, 0.7, 0.9), az: 20, lens: LENS.normal, fill: 0.9, rise: 0.05, lift: -0.16, rate: 0, blur: 9, note: "cover: Grandpa and the baby, same mess, opposite reactions" },
  ],
};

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
const KICKS: [number, number][] = [...STEP_POPS.map((f) => [T(f), 0.35] as [number, number]), [T(F.mortified), 0.4], [T(F.embarrassing), 0.5], [T(SPILL), 0.6],
  [T(PEAS5), 0.5], [T(F.aww), 0.4], [T(PEAS6), 0.5], [T(F.sighs6), 0.4], [T(F.phones), 0.5], [T(F.rolls), 0.4], [T(F.claps), 0.4], [T(F.beams), 0.5],
  [T(F.head), 0.3], [T(F.huge), 0.3], [T(F.cheeks), 0.3], [T(F.light), 0.5], [T(F.treat), 0.6], [T(F.opposite), 0.4], [T(F.future), 0.5],
  [T(F.pull), 0.4], [T(F.photo), 0.4], [T(RISE1), 0.5], [T(POP15), 1.0], [T(POP15 + 6), 0.8], [T(POP15 + 12), 0.6]];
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

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
