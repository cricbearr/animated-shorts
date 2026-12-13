// Timeline of "Why He Freezes His Bread". Places: the kitchen (origin; one continuous room: counter with the toaster,
// bread board and bread box under the window, a big side-by-side fridge-freezer, the DAY calendar, the hallway door),
// the corner shop's bread aisle (x 300), the giant slice cutaway (x -300; the slice stands on a huge cutting board, the
// two roommates tiny at its foot). The kitchen plays at four times: evening (L1-L4), the next morning (L5-L6), day
// two / three (L7b-L10), the jelly insert in the fridge (L13b) and the payoff (L15). The camera travels inside each
// place (glides, push-ins, punch-ins, slow orbits); places and times change on 8-10 frame crossfades.
// Lines: L1 he freezes his bread rock solid (knocks on it, into the freezer); L2 the roommate's fridge holds
// everything, he laughs; L3 "Frozen bread? The fridge keeps food fresh, genius!"; L4 his new loaf next to the milk;
// L5 next morning the slice snaps like a cracker; L6 "Who sold me this brick?"; L7 storms to the shop, a different
// brand, into the fridge again; L8 DAY 2, hard as a roof tile, he blames the baker; L9 the hero's slices on the counter
// are still squishy, DAY 3 (KC peeks out of the bread box); L10 a frozen slice into the toaster, golden toast pops out;
// L11-L13a the cutaway: stale bread still holds its water, baking soaks the starch soft, cooling locks it into crystals,
// the fridge locks it faster; L13b jelly setting in the fridge; L14 the freezer: ice, nothing moves; L15 the brick loaf
// becomes the doorstop and the roommate runs to the freezer with his loaf (frost blast) -> loops into the hook.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width;
// SUBJECTS is generated from the same table, so framing_check.mjs checks exactly what the camera does.
import { TOTAL, SEG, F, FROZEN, WHO } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F, FROZEN, WHO };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

/** head-centre height of the hero (adult) and of the roommate (tall build) */
export const HY = 1.46, HY_T = 1.5;

// ---------------- K: the kitchen (origin): back wall z -2.6, side walls x -3.6 / 3.6, ceiling 2.7 ----------------
export const KIT = { x0: -3.6, x1: 3.6, zb: -2.6, zf: 9.0, h: 2.7 };
export const COUNTER = { x0: -3.5, x1: -0.05, z0: -2.6, z1: -1.98, top: 0.92 };
/** the side-by-side fridge-freezer: freezer = left half, fridge = right half; doors hinged on the outer edges */
export const FR = { x0: 0.25, x1: 1.55, z0: -2.55, z1: -1.85, h: 1.9, mid: 0.9 };
export const FREEZER_IN: V3 = [(FR.x0 + FR.mid) / 2, 1.0, -2.42];
export const FRIDGE_IN: V3 = [(FR.mid + FR.x1) / 2, 1.0, -2.42];
/** the shelf spot right of the milk where his loaf goes (L4), and the jelly bowl (L13b) */
export const LOAF_SPOT: V3 = [FRIDGE_IN[0] + 0.07, 0.84, -2.3];
/** the glass shelves (they match the painted shelves of the insides) */
export const SHELVES = [0.354, 0.775, 1.27];
export const JELLY: V3 = [FRIDGE_IN[0] - 0.04, 0.465, -2.3];
export const WINDOW = { x: -1.75, y: 1.62, w: 1.15, h: 0.95 };
export const TOASTER: V3 = [-0.5, COUNTER.top, -2.3];
export const BOARD: V3 = [-1.05, COUNTER.top, -2.25];
export const BREADBOX: V3 = [-2.45, COUNTER.top, -2.32];
export const CAL: V3 = [-0.55, 1.68, KIT.zb + 0.02];
/** how far the fridge-freezer doors swing open (radians; wide, so they lie clear of the people beside them) */
export const FR_OPEN = 2.3;
/** the hallway door, hinged on its right edge (x 3.3), opens into the room */
export const DOOR = { x0: 2.5, x1: 3.3, h: 2.1 };
export const DOOR_OPEN = 1.35;   // radians
export const HERO_K: V3 = [0.6, 0, -1.22];       // in front of the freezer's opening (its door swings wide open to his left)
export const HERO_P: V3 = [-0.75, 0, -1.4];      // payoff: left of the open freezer door
export const ROOM_K: V3 = [2.32, 0, -1.4];
export const HERO_C: V3 = [-1.7, 0, -1.5];       // at the counter by his bread board (L9)
export const HERO_T: V3 = [-1.0, 0, -1.45];      // stepped over to the toaster (L10)
export const ROOM_D: V3 = [2.55, 0, -1.35];      // at the door (L15)
export const ROOM_F: V3 = [0.95, 0, -1.25];      // at the freezer (L15)
export const STOP_AT: V3 = [3.06, 0, -1.93];     // the brick loaf under the open door's free edge

// ---------------- S: the corner shop (x 300) ----------------
export const SHOP = { x: 300, z: -2.2 };
export const SHELF = { x0: 297.4, x1: 302.6, z: -2.2, d: 0.5, tiers: [0.25, 0.7, 1.15, 1.6] };
export const GRAB: V3 = [300.15, 1.15, -2.05];   // the CLOUD loaf he takes (third tier)
export const ROOM_S: V3 = [300.35, 0, -1.4];

// ---------------- C: the giant slice (x -300) ----------------
export const CUTX = -300;
export const CUT = { c: [-300, 1.75, 0.08] as V3, w: 2.1, h: 3.0 };
export const cutAt = (xd: number, yd: number, dz = 0.02): V3 => [CUT.c[0] - CUT.w / 2 + (xd / 700) * CUT.w, CUT.c[1] + CUT.h / 2 - (yd / 1000) * CUT.h, CUT.c[2] + dz];
export const HERO_X: V3 = [-301.25, 0, 0.85];
export const ROOM_X: V3 = [-298.75, 0, 0.9];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOP0 = cut(6), SHOP1 = F.fridges - 8;
/** the explanation (RETENTION.md 4f: a diagram visit <= 4 s, <= 8 s in total, a face back on screen between visits) */
export const COOL0 = F.cooling - 3, LOCK0 = F.locks - 3, JELLY0 = F.jelly - 4, ICE0 = F.water14 + 8;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(4), light: "day", sunAz: 50, sunEl: 34 },            // L1-L4 the kitchen
  { id: 2, a: cut(4), b: SHOP0, light: "day", sunAz: 40, sunEl: 14 },        // L5-L6 next morning (low sun shaft through the window, dawn view)
  { id: 3, a: SHOP0, b: SHOP1, light: "day", sunAz: 55, sunEl: 34 },         // L7a the shop
  { id: 4, a: SHOP1, b: cut(11), light: "day", sunAz: 50, sunEl: 32 },       // L7b-L11 the kitchen, day two / three
  { id: 5, a: cut(11), b: COOL0, light: "day", sunAz: 45, sunEl: 36 },       // L12a diagram visit 1: baking soaks the starch soft
  { id: 6, a: COOL0, b: LOCK0, light: "day", sunAz: 50, sunEl: 32 },         // L12b "but cooling slowly": his slice stops steaming
  { id: 7, a: LOCK0, b: cut(12), light: "day", sunAz: 45, sunEl: 36 },       // L12c diagram visit 2: locks into crystals
  { id: 8, a: cut(12), b: JELLY0, light: "day", sunAz: 50, sunEl: 32 },      // L13a the fridge cold turns his new loaf to brick
  { id: 9, a: JELLY0, b: cut(13), light: "day", sunAz: 50, sunEl: 32 },      // L13b the jelly in the fridge
  { id: 10, a: cut(13), b: ICE0, light: "day", sunAz: 50, sunEl: 32 },       // L14a "In the freezer": the hero opens it
  { id: 11, a: ICE0, b: cut(14), light: "cold", sunAz: 45, sunEl: 36 },      // L14b diagram visit 3: ice, nothing moves
  { id: 12, a: cut(14), b: TOTAL, light: "day", sunAz: 50, sunEl: 32 },      // L15 the payoff
  { id: 13, a: TOTAL + 50, b: TOTAL + 200, light: "day", sunAz: 50, sunEl: 34 }, // Shorts cover still (never in the video)
];
export const COVER_ID = 13;
export const XFADE: Record<number, number> = { 2: 10, 3: 8, 4: 8, 5: 8, 6: 6, 7: 6, 8: 8, 9: 8, 10: 8, 11: 8, 12: 10 };
export const FLASH_AT = -100;
/** which place a shot plays in */
export const placeOf = (id: number): "K" | "S" | "C" => (id === 3 ? "S" : id === 5 || id === 7 || id === 11 ? "C" : "K");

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
/** the story frame the cover still is staged at (the hero knocking on his rock-solid loaf, the roommate laughing) */
export const COVER_STAGE = F.solid + 2;

// ---------------- story timing ----------------
/** L1: knocks on the frozen loaf (rock, solid), then slides it into the freezer */
export const KNOCK1 = F.rock + 2, KNOCK2 = F.solid + 4, IN0 = F.keep1 - 6, IN1 = F.soft1 + 4;
/** the freezer door: open through L1, shut at the end of L1 (and open again at the payoff) */
export const freezerOpen = (id: number, f: number) => {
  if (id === 1 || id === COVER_ID) return f < IN1 + 6 ? 1 : 1 - smooth((f - IN1 - 6) / 10);
  if (id === 10) return smooth((f - A(10) + 6) / 9);                                    // "In the freezer": he opens it
  if (id === 12) return smooth((f - ROOM0 + 6) / 7);                                     // the payoff: flung open
  return 0;
};
/** the fridge door: opened in L2 (everything), open through L4 (the loaf in), shut at the end of L4; opened in the
 *  morning (L5), for the new loaf (L7b) and for the jelly (L13b) */
export const fridgeOpen = (id: number, f: number) => {
  if (id === 1 || id === COVER_ID) return f < SEG[1] - 2 ? 0 : f < F.milk + 4 ? smooth((f - SEG[1] + 2) / 9) : 1 - smooth((f - F.milk - 4) / 7);
  if (id === 2) return smooth((f - A(2) + 4) / 10);
  if (id === 4) return 1 - smooth((f - F.again + 6) / 6);
  if (id === 8) return smooth((f - A(8) + 6) / 8);                                     // L13a he opens it again
  if (id === 9) return 1;
  return 0;
};
/** L4: his new loaf slides onto the shelf next to the milk */
export const SLIDE0 = F.next4 - 4, SLIDE1 = F.milk;
/** L5: grabs a slice, it snaps */
export const SNAP = F.snaps + 2;
/** L7: storms down the shop aisle, takes a CLOUD loaf */
export const WALK_S0 = SHOP0 - 2, WALK_S1 = F.buys - 4;
export const roomShop = (f: number): V3 => { const u = smooth((f - WALK_S0) / (WALK_S1 - WALK_S0)); return [302.6 + (ROOM_S[0] - 302.6) * u, 0, ROOM_S[2]]; };
export const TAKE = F.buys + 2;
/** L7b: the CLOUD loaf into the fridge, door slammed */
export const SLAM = F.again + 2;
/** L8: the calendar flips to 2 (and to 3 in L9); the roof tile pops beside the slice; he knocks it; he blames the baker */
export const FLIP2 = F.two8 - 2, FLIP3 = F.three9 - 2;
export const dayAt = (id: number, f: number) => (id <= 3 || id === COVER_ID ? 1 : id > 4 ? 3 : f < FLIP2 ? 1 : f < FLIP3 ? 2 : 3);
export const TILE0 = F.roof - 2, CLONK = F.tile + 4;
/** L9: the towel comes off the hero's slices; he squishes one; KC peeks out of the bread box */
export const TOWEL0 = F.few - 2, SQUISH0 = F.squishy - 4;
export const KC0 = F.heros - 6, KC1 = KC0 + 40;
/** L10: he steps over to the toaster, the frozen slice goes in, lever down, golden toast pops */
export const STEP0 = SEG[9] - 2, STEP1 = F.drops - 2;
export const heroStep = (f: number): V3 => { const u = smooth((f - STEP0) / (STEP1 - STEP0)); return [HERO_C[0] + (HERO_T[0] - HERO_C[0]) * u, 0, HERO_C[2] + (HERO_T[2] - HERO_C[2]) * u]; };
export const DROP0 = F.drops + 2, LEVER = F.toaster + 4, POP = F.pops;
/** L15: the brick loaf under the door, the door bonks it, he runs to the freezer with his loaf, flings it open */
export const WEDGE = F.loaf15, BONK = F.door + 4, RUN0 = F.finally - 2, RUN1 = F.room - 2, ROOM0 = F.room - 2, SHOVE = F.freezer15 - 4;
export const roomRun = (f: number): V3 => { const u = smooth((f - RUN0) / (RUN1 - RUN0)); return [ROOM_D[0] + (ROOM_F[0] - ROOM_D[0]) * u, 0, ROOM_D[2] + (ROOM_F[2] - ROOM_D[2]) * u]; };
/** the hallway door angle: open wide (L15), the draft swings it shut onto the loaf at BONK, it bounces back */
export const doorAngle = (id: number, f: number) => {
  if (id !== 12) return 0.08;
  if (f < BONK - 8) return DOOR_OPEN;
  if (f < BONK) return DOOR_OPEN - (DOOR_OPEN - 1.1) * smooth((f - BONK + 8) / 8);
  return 1.1 + 0.08 * Math.exp(-(f - BONK) / 5) * Math.sin((f - BONK) * 1.3);
};

// ---------------- cutaway state ----------------
export const cutState = (id: number, f: number) => {
  const s = { two: 0, heat: 0, soak: 1, lock: 1, lockB: 1, cold: 0, ice: 0, drops: 1, temp: 0.42 };
  if (id === 11) {
    // the freezer: drops freeze into cubes, the strands stop dead
    const k = smooth((f - F.ice + 8) / 12);
    return { ...s, soak: 1, lock: 0.25, drops: 1, ice: Math.max(0.15, k), cold: 1, temp: 0.04 };
  }
  if (id === 5) {
    // baking: the granules soak up the water drops and swell into soft loose strands (oven glow)
    return { ...s, heat: 1, soak: smooth((f - F.soak + 8) / 26), lock: 0, lockB: 0, drops: 0, temp: 0.97 };
  }
  // id 7, cooling: the strands lock back into hard crystal bundles, the water trapped inside
  const lock = smooth((f - LOCK0 + 2) / (F.crystals + 4 - LOCK0));
  return { ...s, heat: 0, soak: 1, lock, lockB: lock, drops: clamp01((lock - 0.6) / 0.4), temp: 0.42 + 0.3 * (1 - lock) };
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
  /** keep the lens at the fitted height (skip the low-camera rule, RETENTION.md §4e) */
  keepHeight?: boolean;
  note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** head + shoulders of a person (CU) */
const headB = (p: V3, hy = HY, dy = 0): Box => bx([p[0], p[1] + hy - 0.1 + dy, p[2]], 0.62, 0.78, 0.3);
/** waist-up (MS) of one person */
const waist = (p: V3, dx = 0): Box => bx([p[0] + dx, p[1] + 1.25, p[2]], 0.95, 1.35, 0.4);
/** face + a held prop at chest height, screen-right of the holder */
const faceProp = (p: V3, hy = HY, dx = 0.18): Box => bx([p[0] + dx, p[1] + hy - 0.22, p[2]], 0.85, 0.85, 0.3);
const H = HERO_K, R = ROOM_K;

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 the hook: his face + the frosty loaf held up, knocking on it (already moving); punch on "rock solid";
    // pull back as he slides it into the open freezer
    { f: 0, box: faceProp(H, HY, 0.2), az: 12, lens: LENS.portrait, rate: 0.004, orbit: 6, blur: 12, note: "frame 1: hero CU knocking on his frozen loaf" },
    { f: F.rock - 8, dur: 16, box: faceProp(H, HY, 0.24), az: 8, lens: LENS.portrait, rate: 0.004, p0: KNOCK2, punch: 0.01, blur: 13, note: "rock solid: KNOCK KNOCK" },
    { f: IN0 - 8, dur: 18, box: bx([0.45, 1.25, -1.6], 1.4, 1.45, 0.6), az: 8, lens: LENS.normal, rise: -0.3, rate: 0.004, orbit: -6, blur: 8, note: "into the freezer to keep it soft" },
    // L2 glide right onto the fridge: crammed with everything; across to the roommate laughing
    { f: SEG[1] - 4, dur: 22, box: bx([(FRIDGE_IN[0] + ROOM_K[0]) / 2, 1.15, -1.75], 1.55, 1.6, 0.6), az: -6, lens: LENS.normal, rise: -0.3, rate: 0.004, blur: 7, note: "the roommate opens his fridge: trusts it with everything" },
    { f: F.everything - 6, dur: 16, box: bx([FRIDGE_IN[0], 1.25, -2.3], 0.6, 0.75, 0.3), az: -2, lens: LENS.portrait, rate: 0.004, p0: F.everything + 4, punch: 0.009, blur: 10, note: "sneakers, a phone, a book... in the fridge" },
    { f: F.laughs - 12, dur: 20, box: waist(R), az: -14, lens: LENS.normal, rise: -0.35, rate: 0.004, orbit: -6, blur: 9, note: "the roommate laughs at him" },
    // L3 "Frozen bread? The fridge keeps food fresh, genius!"
    { f: SEG[2] - 6, dur: 18, box: headB(R, HY_T), az: -8, lens: LENS.portrait, rate: 0.004, p0: F.bread3, punch: 0.008, blur: 12, note: "roommate CU: Frozen bread?" },
    { f: F.fridge3 - 10, dur: 22, box: bx([1.5, 1.3, -1.35], 1.5, 1.55, 1.6), az: 24, lens: LENS.wide, fill: 0.7, rise: -0.3, rate: 0.004, orbit: 6, blur: 6, note: "two-shot in depth: keeps food fresh, genius" },
    { f: F.genius - 4, dur: 14, box: headB(H), az: 14, lens: LENS.portrait, rate: 0.005, orbit: 6, blur: 13, note: "hero CU: unbothered" },
    // L4 his new loaf, onto the shelf next to the milk
    { f: SEG[3] - 6, dur: 20, box: faceProp(R, HY_T, 0.18), az: -12, lens: LENS.portrait, rate: 0.004, orbit: -6, blur: 11, note: "roommate shows off his new loaf" },
    { f: SLIDE0 - 10, dur: 18, box: bx([LOAF_SPOT[0] - 0.08, LOAF_SPOT[1] + 0.05, -2.3], 0.6, 0.55, 0.3), az: -4, lens: LENS.tele, rate: 0.004, p0: SLIDE1, punch: 0.008, blur: 10, keepHeight: true, note: "next to the milk" },
  ],
  2: [
    // L5 next morning: the low sun through the window; he yawns into the fridge, grabs a slice, it snaps
    { f: A(2), box: waist(R, -0.1), az: -16, lens: LENS.normal, rise: -0.35, rate: 0.004, orbit: 8, blur: 8, note: "next morning: yawning at the fridge" },
    { f: F.slice5 - 10, dur: 18, box: faceProp(R, HY_T, 0.2), az: -8, lens: LENS.portrait, rate: 0.003, p0: SNAP, punch: 0.006, blur: 13, note: "the slice snaps like a cracker" },
    // L6 "Who sold me this brick?"
    { f: SEG[5] - 6, dur: 14, box: bx([R[0], R[1] + HY_T - 0.05, R[2]], 0.95, 1.0, 0.3), az: -4, lens: LENS.portrait, rate: 0.005, p0: F.brick, punch: 0.008, roll: -0.03, blur: 12, note: "Who sold me this brick?" },
  ],
  3: [
    // L7a the shop: he storms down the bread aisle (tracking), grabs a different brand, holds it up
    { f: A(3), box: (f) => bx([roomShop(f)[0] - 0.2, 1.15, -1.75], 1.6, 1.9, 0.8), az: 8, lens: LENS.normal, rise: -0.3, rate: 0.002, blur: 6, note: "storms down the bread aisle" },
    { f: F.different - 8, dur: 12, box: faceProp(ROOM_S, HY_T, 0.18), az: -6, lens: LENS.portrait, rate: 0.005, p0: F.brand, punch: 0.01, blur: 12, note: "a different brand: CLOUD" },
  ],
  4: [
    // L7b home again: into the fridge, door slammed
    { f: A(4), box: bx([1.75, 1.2, -1.6], 1.4, 1.5, 0.6), az: -18, lens: LENS.normal, rise: -0.3, rate: 0.004, p0: SLAM, punch: 0.008, note: "fridges it again (slam)" },
    // L8 DAY 2; hard as a roof tile (CLONK); he yells at the baker on the bag
    { f: SEG[7] - 6, dur: 14, box: bx([CAL[0], CAL[1], CAL[2] + 0.05], 0.55, 0.62, 0.1), az: 4, lens: LENS.portrait, rate: 0.005, keepHeight: true, note: "the calendar flips to DAY 2" },
    { f: F.hard8 - 6, dur: 10, box: faceProp(R, HY_T, 0.22), az: -10, lens: LENS.portrait, rate: 0.004, p0: CLONK, punch: 0.01, blur: 13, note: "hard as a roof tile: CLONK" },
    { f: F.blames - 10, dur: 16, box: bx([R[0] + 0.1, 1.3, R[2]], 0.95, 1.0, 0.4), az: -6, lens: LENS.portrait, rate: 0.004, p0: F.baker, punch: 0.009, blur: 11, note: "he blames the baker on the bag" },
    // L9 meanwhile: the hero's slices on the bread board (KC peeks out of the bread box); squish; DAY 3
    { f: SEG[8] - 8, dur: 22, box: bx([-1.7, 1.15, -1.85], 1.9, 1.6, 0.8), az: 10, lens: LENS.normal, rise: -0.25, rate: 0.004, orbit: 6, note: "meanwhile: his slices on the counter; KC in the bread box" },
    { f: SQUISH0 - 10, dur: 14, box: bx([BOARD[0], BOARD[1] + 0.14, BOARD[2] + 0.05], 0.55, 0.45, 0.3), az: 4, lens: LENS.tele, rate: 0.004, p0: F.squishy + 2, punch: 0.009, blur: 10, keepHeight: true, note: "still squishy (macro insert)" },
    { f: F.day9 - 8, dur: 12, box: bx([CAL[0], CAL[1], CAL[2] + 0.05], 0.55, 0.62, 0.1), az: -4, lens: LENS.portrait, rate: 0.005, keepHeight: true, note: "DAY 3" },
    // L10 a frozen slice into the toaster; golden toast pops out
    { f: SEG[9] - 4, dur: 16, box: bx([HERO_T[0] + 0.25, 1.2, HERO_T[2] - 0.2], 1.15, 1.35, 0.6), az: 12, lens: LENS.normal, rise: -0.3, rate: 0.004, orbit: 6, note: "frozen slice into the toaster" },
    { f: F.out10 - 10, dur: 12, box: bx([(HERO_T[0] + TOASTER[0]) / 2 + 0.05, 1.2, -1.85], 1.05, 1.3, 0.6), az: 6, lens: LENS.normal, rate: 0.004, p0: POP, punch: 0.006, keepHeight: true, note: "out pops golden toast" },
    { f: F.golden - 6, dur: 12, box: faceProp(HERO_T, HY, 0.2), az: 10, lens: LENS.portrait, rate: 0.004, orbit: 6, blur: 13, note: "hero CU: perfect golden toast" },
    // L11 the roommate's jaw drops; his stale slice still beads water: it isn't dry
    { f: F.toast - 2, dur: 10, box: faceProp(R, HY_T, 0.2), az: -10, lens: LENS.portrait, rate: 0.002, p0: F.dry, punch: 0.005, blur: 12, note: "roommate CU: stale, but not dry (a water bead)" },
  ],
  5: [
    // L12a diagram visit 1 (2.7 s): the oven glow, then into the lens: the starch soaks up water and goes soft
    { f: A(5), box: bx([CUTX, 1.75, 0.08], 2.3, 3.1, 0.2), az: -6, lens: LENS.normal, fill: 0.74, fillH: 0.64, lift: 0.04, rate: 0.003, keepHeight: true, note: "baking: the giant slice in the oven glow" },
    { f: F.soak - 12, dur: 16, box: bx(cutAt(330, 560), 1.6, 1.6, 0.2), az: 6, lens: LENS.portrait, rate: 0.004, blur: 8, keepHeight: true, note: "the starch soaks up water and goes soft" },
  ],
  6: [
    // L12b "but cooling slowly": his warm slice stops steaming
    { f: A(6), box: faceProp(R, HY_T, 0.2), az: -8, lens: LENS.portrait, rate: 0.006, blur: 12, note: "roommate CU: his slice cools, the steam fades" },
  ],
  7: [
    // L12c diagram visit 2 (1.9 s): the strands lock back into hard crystals
    { f: A(7), box: bx(cutAt(330, 560), 1.5, 1.5, 0.2), az: -4, lens: LENS.portrait, rate: 0.004, p0: F.crystals, punch: 0.007, blur: 8, keepHeight: true, note: "locks it back into hard crystals" },
  ],
  8: [
    // L13a he opens the fridge on a fresh loaf: the cold hits it and it turns to brick in a second
    { f: A(8), box: bx([(FRIDGE_IN[0] + R[0]) / 2, 1.15, -1.75], 1.6, 1.5, 0.6), az: -6, lens: LENS.normal, rise: -0.3, rate: 0.002, p0: F.lock13, punch: 0.005, note: "fridge cold: the fresh loaf turns to brick" },
  ],
  9: [
    // L13b like jelly setting in the fridge (insert on the shelf, the bowl wobbles, then sets)
    { f: A(9), box: bx([JELLY[0], JELLY[1] + 0.02, JELLY[2]], 0.46, 0.4, 0.3), az: -3, lens: LENS.tele, rate: 0.003, p0: F.fridge13b, punch: 0.005, blur: 10, keepHeight: true, note: "jelly setting in the fridge (macro insert)" },
  ],
  10: [
    // L14a "In the freezer": the hero opens it, frost rolls out
    { f: A(10), box: waist(H, -0.05), az: 8, lens: LENS.normal, rise: -0.35, rate: 0.005, note: "the hero opens the freezer" },
  ],
  11: [
    // L14b diagram visit 3 (2.4 s): the drops turn to ice; then the tiny pair, frozen too
    { f: A(11), box: bx(cutAt(330, 560), 1.5, 1.5, 0.2), az: -4, lens: LENS.portrait, rate: 0.004, p0: F.ice, punch: 0.008, blur: 8, keepHeight: true, note: "the water turns to ice" },
    { f: F.cant - 10, dur: 14, box: bx([CUTX, 1.15, 0.5], 3.0, 2.3, 0.8), az: 8, lens: LENS.normal, fill: 0.74, rise: -0.2, lift: 0.08, rate: 0.004, orbit: 6, keepHeight: true, note: "can't move at all (they're frozen too)" },
  ],
  12: [
    // L15 the brick loaf wedged under the door; the door bonks it; he runs into frame to the freezer, frost blast
    { f: A(12), box: bx([ROOM_D[0] + 0.25, 1.1, ROOM_D[2] - 0.2], 1.3, 1.6, 0.6), az: -20, lens: LENS.normal, rise: -0.25, rate: 0.004, orbit: -6, note: "wedges the brick loaf under the door" },
    { f: BONK - 12, dur: 12, box: bx([STOP_AT[0] - 0.1, 0.25, STOP_AT[2] + 0.1], 0.75, 0.55, 0.4), az: -14, lens: LENS.portrait, rise: 0.05, rate: 0.004, p0: BONK, punch: 0.01, blur: 9, keepHeight: true, note: "the door can't shut (floor-level insert)" },
    { f: RUN0 - 2, dur: 14, box: bx([ROOM_F[0] - 0.15, 1.2, ROOM_F[2] - 0.15], 1.25, 1.5, 0.6), az: 8, lens: LENS.normal, rise: -0.25, rate: 0.002, note: "payoff MS: he runs in, flings the freezer open (frost blast) -> loop" },
  ],
  13: [
    // Shorts cover (thumbnail skill 2026-12-13, concept A "Keeps it soft?"): the hero's grinning face and his frosted,
    // rock-solid loaf held up big beside it, knock ticks, the open freezer's frost behind; head at ~45-58 % of the
    // height, the upper band clear for the composited text (shorts/bread/thumbnail/make_cover.py)
    { f: TOTAL + 50, box: bx([H[0] + 0.2, H[1] + HY - 0.12, H[2]], 0.92, 0.8, 0.4), az: 6, lens: LENS.portrait, fill: 0.86, fillH: 0.62, rise: 0.05, lift: -0.27, rate: 0, keepHeight: true, note: "cover: hero CU with the rock-solid frozen loaf" },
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
    // (<= 0.62 m) and tilts up, so the floor recedes into the bottom quarter and the ceiling and walls fill the top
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
    cur = k.dur ? mixCam(cur, setupCam(k, f, endOf(i)), glide((f - k.f) / k.dur)) : setupCam(k, f, endOf(i));
  }
  return cur;
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
/** impact kicks on the big hits only (RETENTION.md 4f: calm camera) */
const KICKS: [number, number][] = [[T(SNAP), 0.8], [T(SLAM), 0.6], [T(CLONK), 0.6], [T(POP), 0.6], [T(F.lock13), 0.6], [T(F.ice), 0.6],
  [T(BONK), 0.8], [T(ROOM0 + 4), 0.9]];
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
  return { cInf: k.blur && k.lens <= LENS.portrait && (b.w <= 1.0 || placeOf(s.id) === "C") ? k.blur : 0 };
};

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
