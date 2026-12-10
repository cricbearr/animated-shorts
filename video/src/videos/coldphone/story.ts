// Timeline of "Why Phones Die in the Cold": a snowy bus stop (L1-L7, and again for the payoff L16), a frozen lake in
// the park (L8-L11), the inside of the battery (L12-L14a, the cutaway) and a kitchen with an open freezer for the
// honey analogy (L14b-L15). The camera travels inside each place (glides, push-ins, punch-ins, slow orbits); places
// change on 8-frame crossfades, so the short has almost no hard cuts (RETENTION.md §4, 12-08).
// Lines (beats.ts from the voice's word times): L1 40 % -> dead, shoved down his shirt; L2 -15°, the ride is on that
// phone, the friend loses it; L3 "Bro, it's dead! Buy a new battery!"; L4 the friend hugs his own phone like a teddy
// bear; L5 two minutes later (snow piles on their heads) the shirt buzzes; L6 the screen flicks on, the eye roll; L7
// "Lucky glitch."; L8 across the frozen lake the phone dies again (KC skates past); L9 into the armpit, the friend films;
// L10 "He's hatching his phone like an egg!"; L11 the armpit buzzes, 38 %; L12 the battery: charged bits through the
// gel; L13 cold: the gel thickens, the needle drops, the phone shows 0 %; L14a the charge never left (the beads glow);
// L14b-L15 frozen honey won't pour, body heat and it flows; L16 the friend's phone dies at 50 % and he quietly shoves
// it down his own shirt while their ride slides in and buries them in a snow wave (the biggest motion) -> loops.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width;
// SUBJECTS is generated from the same table, so framing_check.mjs checks exactly what the camera does.
import { TOTAL, SEG, F, BRO, LUCKY, EGG } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F, BRO, LUCKY, EGG };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

/** head-centre height of a standing adult card (the hero) and of the tall build (the friend) */
export const HY = 1.46, HY_T = 1.5;
/** where a held phone sits: in front of the chest (prop "phone", no gesture) and held out (gesture "palm") */
export const PH_CHEST = { dx: 0.1, y: 1.06 }, PH_OUT = { dx: 0.37, y: 1.2 };

// ---------------- A: the bus stop (origin): road z -1..7 (cameras stand on it), sidewalk z -6..-1, houses at z -16 ----------------
export const ROAD = { z0: -1, z1: 7 };
export const WALK = { z0: -6, z1: -1 };
export const SHELTER = { x0: -1.7, x1: 1.7, zb: -5.0, zf: -3.6, h: 2.45 };
export const AD: V3 = [0.9, 1.32, -4.96];          // BATTERY SALE poster on the back panel
export const STOP: V3 = [-2.4, 0, -1.6];           // bus-stop sign pole
export const TEMP: V3 = [2.55, 0, -1.9];           // the street thermometer pole (board at y 2.6)
export const TEMP_Y = 2.6;
/** people at the stop stand 4 cm into the sidewalk snow (its top is at y 0.14) */
export const GY = 0.1;
export const HERO_A: V3 = [-0.5, GY, -2.6];
export const FRIEND_A: V3 = [0.6, GY, -2.2];
/** the ride: slides in along the near lane from the right and stops beside them (L16) */
export const CAR_Z = 0.55, CAR0 = F.shirt16 - 26, CAR1 = F.shirt16 + 2;
export const carX = (f: number) => { const u = clamp01((f - CAR0) / (CAR1 - CAR0)); return 3.0 + 28 * (1 - u) ** 2.2; };
export const WAVE0 = CAR1 - 8;                    // the snow wave goes up as the car skids to a stop

// ---------------- B: the frozen lake (x ~ 300) ----------------
export const LAKE = { x: 300, z: -12, rx: 18, rz: 13 };
export const HUT: V3 = [289.2, 0, 1.4];            // WARMING HUT 2 MI sign on the shore
export const HERO_L: V3 = [300.2, 0, -5.2];
export const FRIEND_L: V3 = [301.6, 0, -4.7];
export const WALK0 = SEG[7] - 2, WALK1 = F.phone8 - 2;
export const heroWalk = (f: number): V3 => { const u = smooth((f - WALK0) / (WALK1 - WALK0)); return [293.6 + (HERO_L[0] - 293.6) * u, 0, HERO_L[2]]; };
export const friendWalk = (f: number): V3 => { const u = smooth((f - WALK0) / (WALK1 + 4 - WALK0)); return [295.0 + (FRIEND_L[0] - 295.0) * u, 0, FRIEND_L[2]]; };
/** KC skates past on the far ice (one cameo, 1.3 s) */
export const KC0 = F.then8 + 24, KC1 = KC0 + 39;

// ---------------- C: inside the battery (x ~ -300): the cell stands on the phone's circuit board ----------------
export const CELL = { x: -300, w: 2.2, h: 3.05, y0: 0.08, zf: 0 };
export const CUT = { c: [-300, 1.6, 0.014] as V3, w: 2.0, h: 2.857 };       // the cutaway card on the cell's face (700 x 1000)
/** a point on the cutaway card from its 700 x 1000 design coordinates */
export const cutAt = (xd: number, yd: number, dz = 0.02): V3 => [CUT.c[0] - CUT.w / 2 + (xd / 700) * CUT.w, CUT.c[1] + CUT.h / 2 - (yd / 1000) * CUT.h, CUT.c[2] + dz];
export const coldK = (f: number) => smooth((f - F.cold13 + 2) / (F.slow + 14 - F.cold13));
export const needleK = (f: number) => 0.82 - 0.74 * smooth((f - F.voltage + 2) / (F.drops + 12 - F.voltage));
export const sparkK = (f: number) => smooth((f - F.charge + 2) / 12);

// ---------------- D: the kitchen (x ~ -600): counter + window on the back wall (z -3), fridge-freezer on the right ----------------
export const KIT = { x0: -604, x1: -595, z0: -3, h: 2.7 };
export const COUNTER = { x0: -603, x1: -597.9, z0: -3, z1: -2.38, top: 0.92 };
export const FRIDGE = { x0: -597.85, x1: -596.95, z0: -3, z1: -2.32, h: 1.95, fz: 1.28 };   // freezer = top part above fz
export const TOAST: V3 = [-599.0, COUNTER.top + 0.01, -2.5];
export const FRIEND_K: V3 = [-598.6, 0, -2.05];
export const HERO_K: V3 = [-599.6, 0, -2.0];
export const HONEY0 = F.honey - 6;                 // the kitchen fades in on "honey"
/** the jar: held upside down over the toast (L14b), hugged at the hero's chest (L15a), tipped over the toast (L15b) */
export const HUG0 = SEG[14] - 2, POUR0 = F.flows - 6;

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(7), light: "cold", sunAz: 55, sunEl: 26 },            // L1-L7 the bus stop
  { id: 2, a: cut(7), b: cut(11), light: "cold", sunAz: 48, sunEl: 20 },      // L8-L11 the frozen lake
  { id: 3, a: cut(11), b: HONEY0, light: "night", sunAz: 40, sunEl: 40 },     // L12-L14a inside the battery
  { id: 4, a: HONEY0, b: cut(15), light: "day", sunAz: 55, sunEl: 34 },       // L14b-L15 the kitchen
  { id: 5, a: cut(15), b: TOTAL, light: "cold", sunAz: 52, sunEl: 26 },       // L16 back at the bus stop
  { id: 6, a: TOTAL + 50, b: TOTAL + 200, light: "cold", sunAz: 48, sunEl: 20 }, // Shorts cover still (never in the video)
];
export const XFADE: Record<number, number> = { 2: 10, 3: 10, 4: 10, 5: 10 };
export const FLASH_AT = -100;
/** which place a shot plays in */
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
/** the story frame the cover still is staged at (the lake, 38 % glowing, the friend filming) */
export const COVER_STAGE = F.pct38 + 8;

// ---------------- story timing ----------------
export const DEAD1 = F.forty + 8;                  // L1: 40 % -> black
export const STUFF0 = F.shoves1 - 8, STUFF1 = F.shirt1 + 2;   // the phone goes down his shirt
export const BUBBLE0 = F.ride - 4, BUBBLE1 = F.friend2 - 2;   // the ride thought bubble
export const SNOW0 = SEG[4] - 2, SNOW1 = F.shirt5 - 4;        // two minutes: snow piles on their heads
export const BUZZ0 = F.buzzing - 8;                // the chest lump buzzes
export const OUT6 = SEG[5] - 2, ON6 = F.flicks;    // pulled out; the screen flicks on (39 %)
export const LIFT8 = F.phone8 - 2, DEAD8 = F.dies8 + 4;      // lake: phone up (map), dies again
export const PIT0 = F.jams - 2;                    // into the armpit
export const FILM0 = F.friend9 + 2;                // the friend starts filming
export const BUZZ11 = F.buzzes - 4, OUT11 = F.lights - 8, ON11 = F.lights; // the armpit buzzes, out, 38 %
export const DEAD16 = F.pct50 + 8;                 // the friend's phone dies at 50 %
export const LOOK16 = DEAD16 + 6, HIDE0 = F.quietly + 2, HIDE1 = F.shoves16 + 14;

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
/** head + shoulders of a person (CU) */
const headB = (p: V3, hy = HY, dy = 0): Box => bx([p[0], p[1] + hy - 0.1 + dy, p[2]], 0.62, 0.78, 0.3);
/** waist-up (MS) of one person */
const waist = (p: V3): Box => bx([p[0], p[1] + 1.25, p[2]], 0.95, 1.35, 0.4);
/** a held-out phone (gesture palm, screen-right of the holder) */
const phoneB = (p: V3, w = 0.42, h = 0.5, s = 1): Box => bx([p[0] + s * PH_OUT.dx, p[1] + PH_OUT.y + 0.02, p[2] + 0.05], w, h, 0.1);
const TWO_A = bx([0.05, GY + 1.3, -2.4], 2.0, 1.65, 0.6);
const TWO_L = bx([300.9, 1.3, -4.95], 2.2, 1.7, 0.6);

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 the hook: his face + the phone held up at 40 %, shivering (already moving); push onto the screen as it dies;
    // pull back as he shoves it down his shirt
    { f: 0, box: bx([HERO_A[0] + 0.16, GY + 1.33, HERO_A[2]], 0.8, 0.72, 0.3), az: 8, lens: LENS.portrait, rise: -0.05, lift: 0.04, rate: 0.004, orbit: 5, blur: 12, note: "frame 1: hero CU, phone up at 40 %" },
    { f: F.forty - 10, dur: 21, box: bx([HERO_A[0] + 0.2, GY + 1.4, HERO_A[2]], 0.85, 0.85, 0.3), az: 6, lens: LENS.portrait, rise: 0.0, lift: 0.02, rate: 0.004, p0: DEAD1, punch: 0.01, blur: 13, note: "his face + the phone: 40 % -> black, shock" },
    { f: STUFF0 - 6, dur: 24, box: waist(HERO_A), az: 14, lens: LENS.normal, rise: -0.35, rate: 0.004, p0: F.shirt1, punch: 0.007, orbit: 6, blur: 9, note: "shoves it down his shirt" },
    // L2 whip to the -15° board; back to him (the ride thought bubble); across to the friend laughing
    { f: SEG[1] - 6, dur: 24, box: bx([TEMP[0], TEMP_Y, TEMP[2]], 1.05, 0.72, 0.2), az: -6, lens: LENS.portrait, rise: 0.05, lift: 0.04, rate: 0.004, orbit: -6, p0: F.minus, punch: 0.009, blur: 6, note: "the -15° board" },
    { f: BUBBLE0 - 12, dur: 26, box: bx([HERO_A[0] + 0.25, GY + 1.78, HERO_A[2]], 1.05, 1.05, 0.4), az: 6, lens: LENS.portrait, rise: -0.15, lift: 0.04, rate: 0.004, orbit: 5, blur: 10, note: "thought bubble: the ride is on that phone" },
    { f: F.friend2 - 12, dur: 24, box: waist(FRIEND_A), az: -14, lens: LENS.normal, rise: -0.35, rate: 0.004, p0: F.losing, punch: 0.008, roll: 0.03, blur: 9, note: "the friend loses it laughing" },
    // L3 "Bro, it's dead! Buy a new battery!" (points at the BATTERY SALE poster)
    { f: SEG[2] - 8, dur: 24, box: headB(FRIEND_A, HY_T), az: -10, lens: LENS.portrait, rate: 0.004, p0: F.dead, punch: 0.009, blur: 12, note: "friend CU: Bro, it's dead!" },
    { f: F.buy - 12, dur: 26, box: bx([0.35, GY + 1.3, -3.3], 2.5, 1.95, 1.2), az: 16, lens: LENS.normal, fill: 0.72, rise: -0.4, lift: 0.08, rate: 0.004, orbit: 6, blur: 5, note: "two-shot: points at BATTERY SALE" },
    // L4 he hugs his own phone like a teddy bear, mocking him
    { f: SEG[3] - 6, dur: 24, box: waist(FRIEND_A), az: -18, lens: LENS.normal, rise: -0.35, rate: 0.004, orbit: -8, blur: 9, note: "friend hugs his phone like a teddy bear" },
    { f: F.teddy - 10, dur: 21, box: bx([FRIEND_A[0], GY + 1.3, FRIEND_A[2]], 0.75, 0.85, 0.3), az: -10, lens: LENS.portrait, rate: 0.004, p0: F.teddy, punch: 0.008, blur: 12, note: "teddy-bear CU" },
    { f: F.mocking - 10, dur: 24, box: headB(HERO_A), az: 10, lens: LENS.portrait, rate: 0.004, orbit: 6, blur: 13, note: "hero CU: unbothered" },
    // L5 two minutes later (snow piles on their heads); his shirt starts buzzing
    { f: SEG[4] - 8, dur: 26, box: TWO_A, az: 4, lens: LENS.normal, fill: 0.7, rise: -0.3, rate: 0.004, orbit: 6, blur: 6, note: "two minutes later: snow on their heads" },
    { f: F.shirt5 - 12, dur: 24, box: bx([HERO_A[0] + 0.06, GY + 1.22, HERO_A[2]], 0.62, 0.72, 0.3), az: 8, lens: LENS.portrait, rate: 0.004, p0: F.buzzing, punch: 0.01, blur: 12, note: "the chest lump buzzes" },
    // L6 the screen flicks back on; the friend rolls his eyes
    { f: OUT6 - 4, dur: 21, box: bx([HERO_A[0] + 0.2, GY + 1.4, HERO_A[2]], 0.85, 0.85, 0.3), az: 4, lens: LENS.portrait, rate: 0.004, p0: ON6, punch: 0.01, blur: 14, note: "the screen flicks back on: 39 %" },
    { f: F.friend6 - 12, dur: 24, box: headB(FRIEND_A, HY_T), az: -12, lens: LENS.portrait, rate: 0.004, p0: F.rolls, punch: 0.008, roll: -0.03, blur: 13, note: "friend rolls his eyes" },
    // L7 "Lucky glitch."
    { f: SEG[6] - 8, dur: 18, box: TWO_A, az: 20, lens: LENS.normal, fill: 0.68, rise: -0.3, rate: 0.006, orbit: 8, blur: 6, note: "Lucky glitch (shrug)" },
  ],
  2: [
    // L8 across the frozen lake (KC skates past far out on the ice); he checks the map; the phone dies again
    { f: A(2), box: (f) => bx([(heroWalk(f)[0] + friendWalk(f)[0]) / 2, 1.15, -4.95], 3.0, 2.3, 0.6), az: 6, lens: LENS.normal, fill: 0.78, rise: -0.15, lift: 0.1, rate: 0.002, orbit: 4, blur: 4, note: "walking across the frozen lake (tracking); KC skates past" },
    { f: F.phone8 - 14, dur: 26, box: waist(HERO_L), az: 10, lens: LENS.normal, rise: -0.35, rate: 0.004, orbit: 6, blur: 8, note: "hero checks the map" },
    { f: F.dies8 - 10, dur: 18, box: bx([HERO_L[0] + 0.2, 1.4, HERO_L[2]], 0.85, 0.85, 0.3), az: 6, lens: LENS.portrait, rate: 0.004, p0: DEAD8, punch: 0.01, blur: 14, note: "his face + the phone: it dies again" },
    // L9 into the armpit; the friend starts filming
    { f: SEG[8] - 6, dur: 24, box: waist(HERO_L), az: 14, lens: LENS.normal, rise: -0.35, rate: 0.004, p0: F.armpit9, punch: 0.008, blur: 9, note: "jams it into his armpit" },
    { f: F.friend9 - 12, dur: 26, box: TWO_L, az: -16, lens: LENS.normal, fill: 0.7, rise: -0.35, rate: 0.004, orbit: -8, blur: 6, note: "the friend starts filming" },
    // L10 "He's hatching his phone like an egg!"
    { f: SEG[9] - 6, dur: 21, box: bx([FRIEND_L[0] - 0.15, 1.42, FRIEND_L[2]], 0.85, 0.8, 0.3), az: -10, lens: LENS.portrait, rate: 0.004, p0: F.egg, punch: 0.009, blur: 12, note: "friend CU filming: hatching like an egg!" },
    { f: F.phone10 - 4, dur: 21, box: headB(HERO_L), az: 12, lens: LENS.portrait, rate: 0.004, orbit: 6, blur: 13, note: "hero CU: hatching it" },
    // L11 the armpit buzzes; 38 %; the friend's jaw drops
    { f: SEG[10] - 6, dur: 21, box: bx([HERO_L[0] + 0.2, 1.22, HERO_L[2]], 0.72, 0.72, 0.3), az: 10, lens: LENS.portrait, rate: 0.004, p0: F.buzzes, punch: 0.01, blur: 12, note: "the armpit buzzes" },
    { f: OUT11 - 6, dur: 21, box: bx([HERO_L[0] + 0.2, 1.4, HERO_L[2]], 0.85, 0.85, 0.3), az: 6, lens: LENS.portrait, rate: 0.004, p0: F.pct38, punch: 0.012, blur: 14, note: "his face + the phone: 38 %!" },
    { f: F.pct38 + 10, dur: 21, box: TWO_L, az: 6, lens: LENS.normal, fill: 0.7, rise: -0.3, rate: 0.006, orbit: 6, blur: 6, note: "friend shocked" },
  ],
  3: [
    // L12 inside the battery: the charged bits stream through the gel; L13 cold: thick and slow, the needle drops, the
    // phone icon shows 0 %; L14a the charge never left (every bead lights up)
    { f: A(3), box: bx([CELL.x, 1.62, 0.02], 2.3, 3.1, 0.15), az: 0, lens: LENS.normal, fill: 0.74, fillH: 0.64, rise: 0.0, lift: 0.04, rate: 0.0025, blur: 3, note: "inside the battery" },
    { f: F.charged - 14, dur: 26, box: bx([CELL.x, 1.35, 0.02], 1.5, 1.6, 0.2), az: 8, lens: LENS.portrait, rate: 0.004, orbit: 6, blur: 8, note: "tiny charged bits through the gel" },
    { f: SEG[12] - 6, dur: 26, box: bx([CELL.x, 1.55, 0.02], 2.2, 2.9, 0.15), az: -6, lens: LENS.normal, fill: 0.74, fillH: 0.64, lift: 0.04, rate: 0.0025, blur: 4, note: "cold creeps in: thick and slow" },
    { f: F.voltage - 14, dur: 24, box: bx(cutAt(300, 75), 0.9, 0.55, 0.2), az: 4, lens: LENS.portrait, rate: 0.004, p0: F.drops, punch: 0.009, blur: 10, note: "the voltage needle drops" },
    { f: F.phone13 - 12, dur: 24, box: bx(cutAt(605, 110), 0.55, 0.8, 0.2), az: -6, lens: LENS.portrait, rate: 0.004, p0: F.empty, punch: 0.01, blur: 10, note: "the phone thinks it's empty: 0 %" },
    { f: SEG[13] - 6, dur: 26, box: bx([CELL.x, 1.5, 0.02], 2.1, 2.7, 0.15), az: 6, lens: LENS.normal, fill: 0.72, fillH: 0.62, lift: 0.04, rate: 0.002, p0: F.never, punch: 0.004, blur: 4, note: "the charge never left: the beads glow" },
  ],
  4: [
    // L14b frozen honey won't pour; the jar is still full; L15 body heat, and it flows again
    { f: A(4), box: bx([FRIEND_K[0] - 0.25, 1.25, FRIEND_K[2] - 0.2], 1.6, 1.75, 0.8), az: -12, lens: LENS.normal, fill: 0.68, rise: -0.3, rate: 0.004, orbit: -6, blur: 7, note: "honey too cold to pour (open freezer)" },
    { f: F.pour - 10, dur: 21, box: bx([FRIEND_K[0] - 0.22, 1.42, FRIEND_K[2] - 0.1], 0.8, 0.95, 0.4), az: -6, lens: LENS.portrait, rate: 0.004, orbit: 8, blur: 12, note: "jar upside down: nothing comes out" },
    { f: F.jar - 8, dur: 21, box: bx([FRIEND_K[0] - 0.3, 1.6, FRIEND_K[2] - 0.2], 0.5, 0.6, 0.3), az: -2, lens: LENS.portrait, rate: 0.004, p0: F.full, punch: 0.01, blur: 14, note: "the jar is still full" },
    { f: HUG0 - 4, dur: 21, box: waist(HERO_K), az: 10, lens: LENS.normal, rise: -0.3, rate: 0.004, p0: F.heat, punch: 0.008, blur: 9, note: "body heat: he hugs the jar" },
    { f: POUR0 - 6, dur: 18, box: bx([TOAST[0], 1.2, TOAST[2] + 0.1], 0.8, 0.85, 0.4), az: 6, lens: LENS.portrait, rate: 0.005, orbit: 8, blur: 12, note: "it flows again" },
  ],
  5: [
    // L16 the friend's phone dies at 50 %; he looks round and quietly shoves it down his own shirt; the ride slides in
    // and throws a snow wave over both (the biggest motion of the short) -> loops into the hook
    { f: A(5), box: bx([FRIEND_A[0] + 0.2, GY + 1.38, FRIEND_A[2]], 0.85, 0.85, 0.3), az: -8, lens: LENS.portrait, rate: 0.004, blur: 12, note: "friend CU: his phone at 50 %" },
    { f: F.phone16 - 8, dur: 18, box: bx([FRIEND_A[0] + 0.2, GY + 1.45, FRIEND_A[2]], 0.85, 0.85, 0.3), az: -4, lens: LENS.portrait, rate: 0.004, p0: DEAD16, punch: 0.011, blur: 14, note: "50 % -> black" },
    { f: DEAD16 + 4, dur: 21, box: waist(FRIEND_A), az: -14, lens: LENS.normal, rise: -0.35, rate: 0.004, orbit: -6, blur: 9, note: "looks round, quietly shoves it down his shirt" },
    { f: CAR1 - 16, dur: 24, box: bx([0.4, GY + 1.2, -2.1], 2.6, 1.9, 0.8), az: 10, lens: LENS.normal, fill: 0.74, rise: -0.1, lift: 0.08, rate: 0.004, orbit: 4, blur: 4, note: "two-shot: the ride's nose skids in, the snow wave buries them" },
  ],
  6: [
    { f: TOTAL + 50, box: bx([HERO_L[0] + 0.6, 1.28, HERO_L[2] + 0.2], 2.0, 1.6, 0.6), az: 8, lens: LENS.normal, fill: 0.72, rise: -0.3, lift: 0.08, rate: 0, blur: 5, note: "cover: 38 % glowing, the friend filming" },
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
const KICKS: [number, number][] = [[T(DEAD1), 0.5], [T(F.shirt1), 0.4], [T(F.minus), 0.5], [T(F.losing), 0.5], [T(F.dead), 0.6], [T(F.battery3), 0.5],
  [T(F.teddy), 0.4], [T(F.buzzing), 0.6], [T(ON6), 0.6], [T(F.rolls), 0.4], [T(F.glitch), 0.4], [T(DEAD8), 0.7], [T(F.armpit9), 0.5],
  [T(F.egg), 0.6], [T(F.buzzes), 0.6], [T(F.pct38), 0.9], [T(F.pct38 + 7), 0.5], [T(F.drops), 0.6], [T(F.empty), 0.6], [T(F.never), 0.4],
  [T(F.pour), 0.4], [T(F.full), 0.5], [T(F.heat), 0.4], [T(F.flows), 0.5], [T(DEAD16), 0.7], [T(HIDE1), 0.5], [T(WAVE0), 1.0], [T(WAVE0 + 6), 0.8], [T(WAVE0 + 12), 0.6]];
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
