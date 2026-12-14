// Timeline of "Why He Runs the AC in Winter". Places:
//   CAR (origin)  a chunky teal hatchback parked nose-out in a driveway on a cold, rainy December morning: the yellow
//                 house and garage behind it, the street in front (sidewalk, road, houses across). The two friends sit
//                 in front, the hero driving (x +0.45), his friend in the passenger seat (x -0.45). Faces are filmed from
//                 OUTSIDE through the windshield (the fog is on it); inserts (the A/C panel, the dash clock, the defrost
//                 vent, the inside of the glass) from between the seats; the drip from low under the front bumper.
//   DUCT (x 300)  the giant cutaway of the car's A/C box (diagram card) on a stage, the two friends tiny at its foot.
//   SUMMER (x -300) a sunny patio table with a sweating glass of lemonade (the analogy, <= 3 s).
// Lines: L1 he turns on the AC (snowflake) to clear his foggy windshield; L2 they're late (dash clock), his friend
// thinks he's lost it; L3 "It's freezing! We need heat, not ice!"; L4 the friend kills the AC (slap) and cranks the
// heater; L5 the glass fogs right back up, thicker; L6 his sleeve smears it into streaks, 9:01; L7 the hero taps the
// snowflake again, the fog shrinks away from the bottom up (the sky brightens; KC under an umbrella across the street);
// L8 "Oh sure, the magic snowflake."; L9 the friend leans out of his window: water dripping under the car (DRIP!);
// L10 "Your car is leaking! In winter!"; L11 their breath puffs hit the glass and bloom into fog; L12 the inside of the
// glass: a warm puff turns into droplets; L13 the A/C cutaway: the cold coil pulls the water out of the air; L14 the
// defrost vent blows warm, dry air up the glass, nothing left to fog; L15 a cold glass sweating in summer, then the coil
// sweating; L16 the puddle; the hero smugly taps the A/C off, the fog creeps back in from the edges; L17 the friend
// sheepishly reaches over and turns it on himself: the fog whooshes off the glass (wipers sweep) -> loops into L1.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width (or a
// fixed pos/look for the inserts inside the car, checked against the same box); SUBJECTS is generated from the table.
import { TOTAL, SEG, F, FREEZE, MAGIC, LEAK } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F, FREEZE, MAGIC, LEAK };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** line index (0-based) at frame f */
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

// ---------------- CAR (origin): the car faces +z (the street); the house is behind it ----------------
/** seated card bases (the card's floor sits 0.35 m below the hips: seat cushion top 0.62) */
export const HERO_P: V3 = [0.45, 0.27, -0.05];
export const FRI_P: V3 = [-0.45, 0.27, -0.05];
/** seated head-centre height above the card base: adult (hero) / tall (friend) */
export const HY = 1.117, HY_F = 1.095;
export const HEAD_H: V3 = [HERO_P[0], HERO_P[1] + HY, HERO_P[2]];
export const HEAD_F: V3 = [FRI_P[0], FRI_P[1] + HY_F, FRI_P[2]];
/** the car body: x -0.95..0.95, beltline 0.98, roof 1.92 */
export const CAR = { x: 0.95, belt: 0.98, roof: 1.92, front: 2.2, back: -2.05, sill: 0.32 };
/** the windshield: bottom edge (y, z) -> top edge (y, z), half width */
export const WS = { y0: 0.99, z0: 0.84, y1: 1.88, z1: 0.17, hw: 0.84 };
/** a point on the windshield's inner surface at (u 0..1 left->right seen from outside, v 0..1 bottom->top) */
export const wsAt = (u: number, v: number, inset = 0.012): V3 => {
  const y = WS.y0 + (WS.y1 - WS.y0) * v, z = WS.z0 + (WS.z1 - WS.z0) * v;
  return [-WS.hw + 2 * WS.hw * u, y - inset * 0.6, z - inset];
};
/** the dash: its face (toward the seats) at z DASH.face, top at y DASH.top */
export const DASH = { face: 0.5, top: 1.0, low: 0.55 };
/** the A/C panel (left: temperature dial, centre: the big snowflake button, right: fan dial) on the dash face */
export const PANEL: V3 = [0, 0.79, DASH.face - 0.036];
export const PANEL_W = 0.34, PANEL_H = 0.19;
/** the temperature dial sits on the friend's side of the panel (world -x), the fan dial on the hero's */
export const TEMP_DX = 0.105;
/** the dash clock and the sticky note above the panel */
export const CLOCK: V3 = [0.03, 0.94, DASH.face - 0.036];
export const NOTE: V3 = [-0.135, 0.94, DASH.face - 0.038];
/** the steering wheel (in front of the hero), the defrost vent slot on the dash top under the glass */
export const WHEEL: V3 = [0.45, 0.99, 0.33];
export const VENT: V3 = [0, DASH.top + 0.005, 0.76];
/** the glass macro card (inside of the windshield, between the two heads) */
export const GLASSM: V3 = [-0.06, 1.33, 0.465];
/** the A/C drain tube under the car and the puddle under it */
export const DRAIN: V3 = [-0.2, 0.27, 0.7];
/** the passenger door (its window rolls down in L9-L10) */
export const PDOOR = { x: -0.95, z0: 0.84, z1: -0.52 };
/** KC under an umbrella on the near sidewalk across the drive (seen through the windshield from inside) */
export const KC_AT: V3 = [-1.15, 0, 9.0];

// ---------------- DUCT (x 300): the A/C cutaway ----------------
export const DUCTX = 300;
export const DIAG = { c: [300, 1.2, 0.05] as V3, w: 2.7, h: 2.0 };
/** a point on the diagram card in its own 700 x 520 drawing units */
export const diagAt = (xd: number, yd: number, dz = 0.02): V3 => [DIAG.c[0] - DIAG.w / 2 + (xd / 700) * DIAG.w, DIAG.c[1] + DIAG.h / 2 - (yd / 520) * DIAG.h, DIAG.c[2] + dz];
export const HERO_D: V3 = [301.0, 0, 0.75];
export const FRI_D: V3 = [299.0, 0, 0.8];

// ---------------- SUMMER (x -300): the sweating glass ----------------
export const SUMX = -300;
export const TABLE = { c: [-300, 0, -0.3] as V3, r: 0.55, top: 0.74 };
export const LEMON: V3 = [-300.26, TABLE.top + 0.25, -0.12];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
/** the clearing (L7b): the rain eases and the light lifts as the fog shrinks away */
export const CLEAR0 = F.fog7 - 6;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: CLEAR0, light: "cold", sunAz: 60, sunEl: 34 },                 // L1-L7a the rainy morning
  { id: 2, a: CLEAR0, b: cut(12), light: "day", sunAz: 55, sunEl: 32 },            // L7b-L12 the rain eases
  { id: 3, a: cut(12), b: cut(13), light: "day", sunAz: 45, sunEl: 36 },           // L13 the A/C cutaway (visit 1)
  { id: 4, a: cut(13), b: cut(14), light: "day", sunAz: 55, sunEl: 32 },           // L14 the defrost vent, the clear glass
  { id: 5, a: cut(14), b: F.AC15 - 3, light: "day", sunAz: 40, sunEl: 44 },        // L15a the sweating glass in summer
  { id: 6, a: F.AC15 - 3, b: cut(15), light: "day", sunAz: 45, sunEl: 36 },        // L15b the coil sweats (visit 2)
  { id: 7, a: cut(15), b: TOTAL, light: "day", sunAz: 55, sunEl: 32 },             // L16-L17 the payoff
  { id: 8, a: TOTAL + 50, b: TOTAL + 200, light: "cold", sunAz: 60, sunEl: 34 },   // Shorts cover still (never in the video)
];
export const COVER_ID = 8;
export const XFADE: Record<number, number> = { 2: 12, 3: 10, 4: 10, 5: 10, 6: 10, 7: 10 };
export const FLASH_AT = -100;
/** which place a shot plays in */
export const placeOf = (id: number): "CAR" | "DUCT" | "SUM" => (id === 3 || id === 6 ? "DUCT" : id === 5 ? "SUM" : "CAR");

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
/** the story frame the cover still is staged at (the friend wiping, the hero smug, the fog half cleared) */
export const COVER_STAGE = F.foggy;

// ---------------- story timing ----------------
/** A/C presses: the hero turns it on (L1), the friend kills it (L4), the hero taps it again (L7), the hero taps it off
 *  smugly (L16), the friend turns it on himself (L17) */
export const PRESS1 = F.AC1 - 2, KILL = F.AC4 + 3, TAP7 = F.snowflake7 + 3, OFF16 = F.squeezed + 10, PRESS17 = F.AC17 + 2;
export const acOn = (f: number) => (f >= PRESS1 && f < KILL) || (f >= TAP7 && f < OFF16) || f >= PRESS17;
/** the heater dial: cranked to full red (L4), back to warm-centre when the hero taps the A/C again */
export const CRANK0 = F.heater4 - 4, CRANK1 = F.full + 2;
export const tempDial = (f: number) => (f < CRANK0 ? 0.55 : f < CRANK1 ? 0.55 + 0.45 * smooth((f - CRANK0) / (CRANK1 - CRANK0)) : f < TAP7 ? 1 : 0.8);
/** the friend's sleeve wipes: one in frame 1 (already moving), the big one in L6 */
export const WIPE1: [number, number] = [0, 34];
export const WIPE2: [number, number] = [F.sleeve - 4, F.streaks + 8];
/** the dash clock: 8:58 -> 8:59 on "late", 9:00 on "smears", 9:01 on "later" */
export const clockAt = (f: number) => (f < F.late + 4 ? "8:58" : f < F.smears ? "8:59" : f < F.later + 2 ? "9:00" : "9:01");
/** L9-L10: the passenger window rolls down, the friend leans out of it (roll 0..1) and back in before L11 */
export const DOOR0 = SEG[8] - 4, LEAN0 = SEG[8] + 4, LEAN1 = LEAN0 + 12, BACK0 = cut(10) - 2;
export const winDown = (id: number, f: number) => (id !== 2 ? 0 : f < DOOR0 ? 0 : f < BACK0 ? smooth((f - DOOR0) / 8) : 0);
export const leanK = (id: number, f: number) => (id !== 2 || f < LEAN0 || f >= BACK0 ? 0 : smooth((f - LEAN0) / (LEAN1 - LEAN0)));
/** the drips under the car: start when the A/C is on (they were dripping before he looked), one every DRIP_T frames */
export const DRIP_T = 17, DRIP_HIT = F.dripping + 4;
/** KC cameo: under an umbrella across the drive, seen through the clearing windshield (1.3 s) */
export const KC0 = F.away - 2, KC1 = KC0 + 39;
/** L11: the breath puffs from both mouths reach the glass and bloom into fog, then the A/C wipes them away */
export const PUFF0 = F.fog11 - 6, PUFF_HIT = F.breath - 2;
/** L17 ending: the wipers sweep once as the fog whooshes off */
export const WIPERS0 = PRESS17 + 6;

/** the windshield's fog: amt = density of the full fog sheet, clr = height of the clear zone from the bottom (the
 *  defroster clears from the middle of the bottom edge up), creep = fog creeping in from all edges (L16), wipe /
 *  smear = the friend's sleeve arc, bloom = breath patches (L11) */
export type FogState = { amt: number; clr: number; creep: number; wipe: number; wipeK: number; smear: number; bloom: number; drip: number; hole: number; fu: number; fv: number; hu: number; hv: number };
export const fogAt = (id: number, f0: number): FogState => {
  const f = id === COVER_ID ? COVER_STAGE : f0;
  const s: FogState = { amt: 1, clr: 0, creep: 0, wipe: 0, wipeK: 0, smear: 0, bloom: 0, drip: 0, hole: 0, fu: 0.27, fv: 0.48, hu: 0.73, hv: 0.48 };
  if (placeOf(id) !== "CAR") return s;
  if (id === COVER_ID) return { ...s, amt: 1.1, clr: 0.42, hole: 1, drip: 0.6 };
  if (f < KILL + 60) {
    // L1-L4: the A/C slowly clears a band from the bottom (the faces show by L3)
    s.clr = 0.78 * smooth((f - PRESS1) / 150);
    // the hero's own wiped peephole (frame 1: his face is seen through it)
    s.hole = 1 - smooth((f - 90) / 60);
    if (f < 40) { s.wipe = clamp01((f - WIPE1[0]) / (WIPE1[1] - WIPE1[0])); s.wipeK = 0.55; s.smear = 0.25; }
    else { s.wipe = 1; s.wipeK = 0.45 * (1 - smooth((f - 40) / 60)); s.smear = 0.25; }
    if (f >= KILL) s.clr *= 1 - 0.15 * smooth((f - KILL) / 60);
    return s;
  }
  if (f < WIPE2[0]) {
    // L5: the heater alone: the fog rolls back up over the clear band, thicker than before
    const k = smooth((f - F.fogs + 4) / (F.back5 + 18 - F.fogs));
    s.clr = 0.66 * (1 - k); s.amt = 1 + 0.2 * smooth((f - F.thicker + 4) / 14); s.drip = smooth((f - F.thicker) / 20);
    return s;
  }
  if (f < TAP7) {
    // L6: his sleeve wipes an arc, it smears into streaks
    s.amt = 1.2; s.drip = 1;
    s.wipe = clamp01((f - WIPE2[0]) / (WIPE2[1] - WIPE2[0])); s.wipeK = 0.9; s.smear = smooth((f - F.smears) / 22);
    return s;
  }
  if (f < OFF16) {
    // L7: the A/C again: the clear zone races up from the bottom; the streaks go with it
    const k = easeOut((f - TAP7) / (F.seconds + 6 - TAP7));
    s.amt = 1.2 * (1 - 0.3 * k); s.clr = 1.15 * k; s.drip = 1 - k;
    s.wipe = 1; s.wipeK = 0.9 * (1 - k); s.smear = 1 - k;
    // L11: breath puffs bloom on the glass for a moment
    if (f >= PUFF_HIT - 4) s.bloom = Math.sin(Math.PI * clamp01((f - PUFF_HIT + 4) / 46));
    return s;
  }
  // L16: the A/C off: the fog creeps in from the edges; L17 the friend turns it on: it whooshes off from the bottom up
  s.amt = 0; s.clr = 1.15;
  const creep = 0.55 * smooth((f - OFF16) / 60);
  const whoosh = easeOut((f - PRESS17) / 16);
  s.creep = f < PRESS17 ? creep : creep * (1 - whoosh);
  return s;
};
/** rain: heavy on the rainy morning, a drizzle after the clearing */
export const rainAt = (id: number) => (id === 1 || id === COVER_ID ? 1 : placeOf(id) === "CAR" ? 0.35 : 0);

// ---------------- cutaway state ----------------
/** A/C box diagram: t (flow phase, s), coil (how cold the coil glows), drip (water drops on the coil swelling and
 *  dripping out of the drain), heat (heater core glow), zoom (0 = whole box, 1 = the coil) */
export const diagState = (id: number, f: number) => {
  const t = f / FPS;
  if (id === 6) return { t, coil: 1, drip: 1, heat: 0.4, sweat: smooth((f - A(6)) / 20) };
  return { t, coil: smooth((f - A(3) + 4) / 14), drip: smooth((f - F.pulls + 6) / 24), heat: smooth((f - F.air13 + 10) / 14) * 0.5, sweat: 0 };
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
 *  camera swings round the box over the setup (keeps every hold moving); fixed = an explicit pos / look (inserts
 *  inside the car, where fitShot's distance would put the lens behind a seat) */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  fixed?: { pos: V3; look: V3 };
  /** glide into this setup over `dur` frames instead of cutting */
  dur?: number;
  /** blur at infinity (px at 1080 wide) */
  blur?: number;
  /** keep the lens at the fitted height (skip the low-camera rule, RETENTION.md §4e) */
  keepHeight?: boolean;
  note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** head + shoulders of a seated person (CU), seen through the windshield */
const headB = (h: V3): Box => bx([h[0], h[1] - 0.08, h[2]], 0.62, 0.72, 0.3);
/** a face close-up through the windshield (tele from just over the hood: head >= ~1/3 of the frame height) */
const faceB = (h: V3): Box => bx([h[0], h[1] + 0.02, h[2]], 0.6, 0.7, 0.2);
/** both friends, chests up, through the windshield (frontal) */
const TWO = bx([0, 1.3, -0.05], 1.3, 0.62, 0.3);
/** both friends from a 3/4 front angle (their heads stack in depth, so the lens can come closer) */
const TWO3 = bx([0, 1.32, -0.05], 1.1, 0.6, 0.9);
const two3 = (f: number, az: number, extra: Partial<Setup> = {}): Setup => ({ f, box: TWO3, az, lens: LENS.normal, rise: 0.1, lift: 0.06, fill: 0.84, rate: 0.0015, keepHeight: true, ...extra });
/** the A/C panel (insert from between the seats) */
const PANELB = bx(PANEL, 0.36, 0.22, 0.05);
const inside = (look: V3, back = 0.62, up = 0.06): { pos: V3; look: V3 } => ({ pos: [look[0], look[1] + up, look[2] - back], look });
/** the friend's head while leaning out of his door (L9-L10) */
export const LEAN_HEAD: V3 = [-0.94, 1.31, -0.05];

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 frame 1: both of them through the fogged windshield: the friend wiping a hole with his sleeve, the hero
    // reaching for the dash, breath puffs (already moving)
    // frame 1: 3/4 from the hero's side, close: the hero (near) smug in his wiped peephole reaching for the dash, his
    // friend (far) wiping his side of the glass with a sleeve, rain on the glass, breath puffs (already moving)
    two3(0, 30, { fill: 0.94, orbit: 5, rate: 0.002, note: "frame 1: 3/4 two-shot, hero's peephole, friend wiping" }),
    // the A/C button: his finger presses the snowflake (it lights up)
    { f: F.AC1 - 10, box: PANELB, az: 180, lens: LENS.wide, fixed: inside([PANEL[0], PANEL[1] + 0.01, PANEL[2]], 0.8, 0.14), rate: 0.003, p0: PRESS1, punch: 0.004, keepHeight: true, note: "the AC: snowflake pressed" },
    // in the middle of winter: the car in the rainy driveway
    { f: F.middle - 6, box: bx([0, 1.0, 0.2], 2.3, 2.0, 4.3), az: 28, lens: LENS.normal, fill: 0.75, rate: 0.004, orbit: 8, note: "in the middle of winter: the car in the rain" },
    // to clear his foggy windshield: back through the glass, the clear band growing from the bottom
    two3(F.clear1 - 10, 30, { dur: 20, note: "to clear his foggy windshield" }),
    // L2 they're late: the dash clock flips 8:58 -> 8:59 (sticky note WORK 9:00)
    { f: F.late - 8, box: bx([-0.05, 0.94, CLOCK[2]], 0.3, 0.12, 0.05), az: 180, lens: LENS.wide, fixed: inside([-0.05, 0.94, CLOCK[2]], 0.66, 0.1), rate: 0.004, keepHeight: true, note: "they're late: the dash clock" },
    { f: F.friend2 - 8, box: faceB(HEAD_F), az: -8, lens: LENS.tele, fill: 0.78, rise: 0.04, rate: 0.002, orbit: -6, blur: 10, keepHeight: true, note: "his friend thinks he's lost it" },
    // L3 "It's freezing! We need heat, not ice!"
    { f: SEG[2] - 6, dur: 12, box: faceB(HEAD_F), az: -4, lens: LENS.tele, fill: 0.7, rise: 0.02, rate: 0.002, p0: F.freezing, punch: 0.006, blur: 11, keepHeight: true, note: "friend CU: It's freezing!" },
    two3(F.need - 8, -32, { dur: 18, note: "two-shot: we need heat, not ice" }),
    // L4 he kills the AC (slap) and cranks the heater dial to the red
    { f: SEG[3] - 4, box: PANELB, az: 180, lens: LENS.wide, fixed: inside([PANEL[0], PANEL[1] + 0.01, PANEL[2]], 0.8, 0.14), rate: 0.003, p0: KILL, punch: 0.004, keepHeight: true, note: "kills the AC (slap)" },
    { f: F.blasts - 8, dur: 14, box: bx([PANEL[0] - TEMP_DX, PANEL[1], PANEL[2]], 0.22, 0.2, 0.05), az: 180, lens: LENS.wide, fixed: inside([PANEL[0] - TEMP_DX, PANEL[1] + 0.01, PANEL[2]], 0.42, 0.1), rate: 0.004, keepHeight: true, note: "blasts the heater on full (dial to red)" },
    two3(F.full - 6, 30, { orbit: 6, note: "heat waves: the friend basks, the hero facepalms" }),
    // L5 the glass fogs right back up, thicker than before
    { f: F.back5 - 10, dur: 22, box: bx([0, 1.28, -0.05], 1.3, 0.7, 0.4), az: 0, lens: LENS.normal, rise: 0.12, lift: 0.08, fill: 0.68, rate: 0.003, p0: F.thicker, punch: 0.005, keepHeight: true, note: "the fog rolls back, thicker" },
    // L6 his sleeve smears it into streaks
    { f: SEG[5] - 6, dur: 16, box: bx([HEAD_F[0] + 0.12, HEAD_F[1] - 0.05, HEAD_F[2]], 0.9, 0.78, 0.3), az: -10, lens: LENS.portrait, rise: 0.06, rate: 0.004, orbit: -6, keepHeight: true, note: "his sleeve smears it into streaks" },
    // they're getting later: 9:01
    { f: F.getting - 8, box: bx([-0.05, 0.94, CLOCK[2]], 0.3, 0.12, 0.05), az: 180, lens: LENS.wide, fixed: inside([-0.05, 0.94, CLOCK[2]], 0.62, 0.1), rate: 0.004, keepHeight: true, note: "getting later: 9:01" },
    // L7 the hero taps the snowflake again
    { f: SEG[6] - 4, dur: 14, box: PANELB, az: 180, lens: LENS.wide, fixed: inside([PANEL[0], PANEL[1] + 0.01, PANEL[2]], 0.8, 0.14), rate: 0.003, p0: TAP7, punch: 0.004, keepHeight: true, note: "taps the snowflake again" },
  ],
  2: [
    // L7b the fog shrinks away from the bottom up: both faces come out, the light lifts
    { f: A(2), box: TWO, az: 0, lens: LENS.normal, rise: 0.12, lift: 0.08, fill: 0.72, rate: 0.003, keepHeight: true, note: "the fog shrinks away" },
    // KC across the drive, seen out through the clearing glass (POV from between the seats)
    { f: KC0 - 8, box: bx([KC_AT[0], 0.95, KC_AT[2]], 0.9, 1.9, 0.6), az: 180, lens: LENS.wide, fixed: { pos: [0.02, 1.42, 0.0], look: [-0.42, 1.02, 6.0] }, rate: 0.0006, keepHeight: true, note: "POV out of the windshield: KC under an umbrella" },
    // L8 "Oh sure, the magic snowflake."
    { f: SEG[7] - 4, box: faceB(HEAD_F), az: -6, lens: LENS.tele, fill: 0.78, rise: 0.03, rate: 0.002, blur: 10, keepHeight: true, note: "friend CU: Oh sure" },
    two3(F.magic - 10, 32, { dur: 16, note: "the magic snowflake (hero smirks)" }),
    // L9 the friend rolls his window down and leans out: water dripping under the car
    { f: SEG[8] - 4, box: bx([-1.0, 1.05, 0.1], 1.1, 1.4, 0.8), az: -42, lens: LENS.normal, rate: 0.003, orbit: 6, note: "the window rolls down, he leans out" },
    { f: F.water9 - 10, dur: 16, box: bx([DRAIN[0], 0.13, DRAIN[2]], 0.3, 0.26, 0.1), az: -14, lens: LENS.portrait, fixed: { pos: [DRAIN[0] - 0.26, 0.2, DRAIN[2] + 1.45], look: [DRAIN[0], 0.11, DRAIN[2]] }, rate: 0.003, keepHeight: true, note: "under the car: the drip (DRIP!)" },
    // L10 "Your car is leaking! In winter!"
    { f: SEG[9] - 6, box: faceB(LEAN_HEAD), az: -50, lens: LENS.tele, fill: 0.7, rise: -0.18, rate: 0.002, p0: F.leaking, punch: 0.006, blur: 11, keepHeight: true, note: "friend CU leaning out: Your car is leaking!" },
    { f: F.winter10 - 10, dur: 16, box: bx([-0.6, 1.25, -0.05], 1.3, 0.8, 0.5), az: -76, lens: LENS.normal, rise: 0.05, rate: 0.003, keepHeight: true, note: "through the open window: the hero calm" },
    // L11 that fog is their own breath: both exhale, the puffs hit the glass and bloom
    { f: SEG[10] - 4, box: TWO, az: 0, lens: LENS.normal, rise: 0.12, lift: 0.08, fill: 0.72, rate: 0.003, keepHeight: true, note: "their own breath on the glass" },
    // L12 the inside of the glass: warm, wet air turns back into droplets
    { f: SEG[11] - 6, box: bx(GLASSM, 0.3, 0.3, 0.05), az: 180, lens: LENS.wide, fixed: inside(GLASSM, 0.7, 0.02), rate: 0.0015, blur: 8, keepHeight: true, note: "macro: warm wet air hits the cold glass" },
    { f: F.turns12 - 6, dur: 16, box: bx([GLASSM[0] - 0.05, GLASSM[1] - 0.06, GLASSM[2]], 0.2, 0.26, 0.05), az: 180, lens: LENS.wide, fixed: inside([GLASSM[0] - 0.05, GLASSM[1] - 0.06, GLASSM[2]], 0.55, 0.02), rate: 0.002, blur: 8, keepHeight: true, note: "macro: turns back into droplets (one runs down)" },
  ],
  3: [
    // L13 the A/C cutaway, visit 1 (3.4 s): the coil goes cold, the water comes out of the air and drips away
    { f: A(3), box: bx([DUCTX, 1.2, 0.3], 2.8, 2.1, 0.5), az: -6, lens: LENS.normal, fill: 0.86, fillH: 0.7, lift: 0.05, rate: 0.003, keepHeight: true, note: "the A/C box cutaway (the two of them at its foot)" },
    { f: F.pulls - 12, dur: 16, box: bx(diagAt(300, 250), 1.3, 1.25, 0.2), az: 4, lens: LENS.portrait, rate: 0.004, blur: 7, keepHeight: true, note: "the coil pulls the water out of the air" },
  ],
  4: [
    // L14 the defrost vent blows warm, dry air up the glass
    { f: A(4), box: bx([0.28, 1.06, VENT[2]], 0.26, 0.18, 0.1), az: 180, lens: LENS.wide, fixed: { pos: [0.22, 1.36, 0.08], look: [0.28, 1.04, 0.76] }, rate: 0.0015, keepHeight: true, note: "the vent: warm, dry air up the glass" },
    // nothing left to fog: the glass crystal clear, both faces
    two3(F.dry - 8, -30, { orbit: 6, note: "nothing left to fog" }),
  ],
  5: [
    // L15a a cold glass sweating in summer (<= 3 s)
    { f: A(5), box: bx([LEMON[0], LEMON[1] - 0.02, LEMON[2]], 0.42, 0.56, 0.3), az: 8, lens: LENS.portrait, rise: 0.06, rate: 0.004, p0: F.sweating, punch: 0.006, blur: 9, keepHeight: true, note: "a cold glass sweating in summer" },
  ],
  6: [
    // L15b the coil sweats it out (visit 2, 1.6 s)
    { f: A(6), box: bx(diagAt(300, 260), 1.2, 1.15, 0.2), az: -3, lens: LENS.portrait, rate: 0.005, p0: F.sweats, punch: 0.007, blur: 7, keepHeight: true, note: "the AC sweats it out" },
  ],
  7: [
    // L16 the puddle: the drip under the car
    { f: A(7), box: bx([DRAIN[0], 0.13, DRAIN[2]], 0.3, 0.26, 0.1), az: -14, lens: LENS.portrait, fixed: { pos: [DRAIN[0] + 0.22, 0.19, DRAIN[2] + 1.5], look: [DRAIN[0], 0.09, DRAIN[2]] }, rate: 0.003, keepHeight: true, note: "that puddle" },
    // the hero smugly taps the A/C off; the fog creeps back in from the edges
    two3(F.squeezed - 6, 30, { orbit: -6, note: "the hero taps it off, the fog creeps back" }),
    // L17 the friend reaches over and presses the snowflake himself
    { f: F.reaches - 4, box: PANELB, az: 180, lens: LENS.wide, fixed: inside([PANEL[0], PANEL[1] + 0.01, PANEL[2]], 0.8, 0.14), rate: 0.003, p0: PRESS17, punch: 0.004, keepHeight: true, note: "the friend presses it himself" },
    // the payoff: the fog whooshes off the glass, the wipers sweep (biggest motion), loop into L1
    { f: PRESS17 + 2, box: bx([0, 1.27, -0.05], 1.4, 0.75, 0.4), az: 2, lens: LENS.normal, rise: 0.12, lift: 0.08, fill: 0.72, rate: 0.005, keepHeight: true, note: "payoff: the fog whooshes off, wipers sweep" },
  ],
  8: [
    // Shorts cover: frame-1 composition
    // Shorts cover (thumbnail skill, concept C "The clear patch"): the hero big and smug in the one clear patch of a
    // fogged windshield, the A/C glow under his chin, his friend frozen in the fog behind his shoulder; the subject sits
    // low (lift < 0) so the upper band stays clear for the composited text; make_cover.py mirrors it (hero on the left)
    { f: TOTAL + 50, box: bx([0.16, 1.3, -0.05], 0.98, 0.62, 0.6), az: 32, lens: LENS.portrait, rise: 0.08, lift: -0.12, fill: 0.86, rate: 0, keepHeight: true, note: "cover: the hero in the clear patch, friend in the fog" },
  ],
};

const dirOf = (az: number): V3 => [Math.sin((az * Math.PI) / 180), 0, Math.cos((az * Math.PI) / 180)];
const boxAt = (s: Setup, f: number) => (typeof s.box === "function" ? s.box(f) : s.box);
const fitCache = new Map<Setup, { pos: V3; look: V3; c0: V3 }>();
const setupCam = (s: Setup, f: number, end: number): Cam => {
  let fc = fitCache.get(s);
  if (!fc) {
    const b0 = boxAt(s, s.f);
    if (s.fixed) fc = { pos: s.fixed.pos, look: s.fixed.look, c0: b0.c };
    else {
      // (12-12, RETENTION.md §4e) low cameras: a medium or wide shot of standing people is taken from about knee height
      // (<= 0.62 m) and tilts up, so the floor recedes into the bottom quarter and the ceiling and walls fill the top
      let rise = s.rise ?? 0.25 * b0.h, lift = s.lift ?? 0.18;
      if (!s.keepHeight && b0.h >= 0.95 && b0.c[1] > 0.7) { rise = Math.min(rise, 0.62 - b0.c[1]); lift = Math.min(lift, 0.06); }
      const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: s.fill ?? 0.6, fillH: s.fillH ?? 0.58, lift, rise });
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
const KICKS: [number, number][] = [[T(KILL), 0.7], [T(TAP7), 0.5], [T(DRIP_HIT), 0.5], [T(PRESS17), 0.6]];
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
