// Timeline of "Why He Dug Into the Snow to Stay Warm". Places (far apart on the map, all in metres):
//   RIDGE   (x 0)    a mountain ledge in a blizzard: the guide's snowdrift (he digs his cave into its face, pokes a vent in its
//                    roof), the rich climber's shiny gold dome tent ten feet away, the thermometer stake, peaks and pines in
//                    the haze. Seen in the storm (L1-L6), at midnight (L7, L11b, L13a) and on a sunny day next winter (L16)
//   TENT    (x 200)  inside the gold tent: the sleeping bag, the fancy heater, a lantern (L6b, L8)
//   CAVE    (x 400)  inside the snow cave: the snow bench, the candle niche, the vent hole with the ski pole, the tunnel pit
//                    (L9, L11a, L13-L15)
//   MACRO   (x 700)  snow crystals with air trapped between them (L10a)
//   CUT     (x 600)  the drift cut in half: the snow walls round the cave, a blanket pattern, air in and out (L10b, L12)
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
// LOOP: the last frames frame the rich man digging exactly as frame 0 frames the guide digging.
import { TOTAL, SEG, F, FREEZER_Q, EVEREST_Q, PLEASE_Q, RENT_Q } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F, FREEZER_Q, EVEREST_Q, PLEASE_Q, RENT_Q };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));

// ---------------- people: head-centre heights (m), standing; SIT_HY = head centre of someone sitting on a surface ----------------
export const HY = { guide: 1.438, rich: 1.447 };
export const SIT_HY = 0.86;
/** head centre of someone perched on a bench edge (rig mode "rise", pose 0, card on the floor) */
export const SEAT_HY = 1.12;

// ---------------- RIDGE ----------------
/** the snowdrift: half an ellipsoid on the ground */
export const DRIFT = { c: [-1.7, 0, -1.6] as V3, rx: 2.0, ry: 1.7, rz: 1.6 };
/** z of the drift's front face at (x, y) */
export const driftZ = (x: number, y: number) => DRIFT.c[2] + DRIFT.rz * Math.sqrt(Math.max(0, 1 - ((x - DRIFT.c[0]) / DRIFT.rx) ** 2 - (y / DRIFT.ry) ** 2));
/** the cave mouth he digs into the drift's face */
export const MOUTH: V3 = [-1.22, 0.5, driftZ(-1.22, 0.5)];
/** the vent he pokes through the drift's roof */
export const HOLE: V3 = [-0.9, 1.45, driftZ(-0.9, 1.45)];
export const GUIDE_D: V3 = [-0.55, 0, 0.32];        // digging, right of the mouth
export const GUIDE_P: V3 = [0.3, 0, -0.72];         // beside the drift, poking the roof
export const PILE: V3 = [0.12, 0, -0.32];           // the snow he throws out
/** the gold dome tent and its porch (the door faces the lens) */
/** draft 2: the tent's door is ten feet (about 2.9 m) to the right of the guide, at the same depth */
export const TENT = { c: [2.3, 0, -1.2] as V3, rx: 1.15, ry: 1.25, rz: 1.05 };
export const PORCH = { x0: 1.82, x1: 2.78, z0: -0.6, z1: -0.06, h: 0.98 };
export const DOOR: V3 = [2.3, 0.655, PORCH.z1 + 0.032];
export const RICH_D: V3 = [2.3, 0, 0.26];           // in front of the door
export const RICH_E: V3 = [2.48, 0, 0.22];          // bragging beside the RATED FOR EVEREST patch
export const TAG0: V3 = [2.59, 0.93, PORCH.z1 + 0.05]; // where the price tag's string is tied (the porch's front pole)
export const THERMO: V3 = [0.85, 0, -0.75];         // the stake
export const THERMO_F: V3 = [0.85, 1.12, -0.69];     // the thermometer's face
export const CHAIR: V3 = [1.25, 0, -0.2];           // next winter: the guide's camp chair
export const WATCH: V3 = [2.5, 1.05, 0.55];          // L13a: the rich man's wrist
/** the helicopter's flight (L5): in from the right, fights the gusts, turns back */
export const HELI_IN = 575, HELI_TURN = 606, HELI_OUT = 618;
export const heliAt = (f: number): { at: V3; mirror: boolean; tilt: number } => {
  const u = (f - HELI_IN) / (HELI_TURN - HELI_IN), back = Math.max(0, (f - HELI_TURN) / (HELI_OUT - HELI_TURN));
  const gust = 0.25 * Math.sin(f * 0.55) + 0.12 * Math.sin(f * 1.3);
  if (f < HELI_TURN) return { at: [7.2 - 5.4 * easeOut(u), 5.6 + gust, -7.5], mirror: false, tilt: 0.12 + 0.18 * Math.sin(f * 0.6) };
  return { at: [1.8 + 6 * back * back, 5.6 + 0.5 * back + gust, -7.5 - 1.5 * back], mirror: true, tilt: -0.22 + 0.1 * Math.sin(f * 0.7) };
};

// ---------------- TENT (inside) ----------------
export const TX = 200;
export const DOME_T = { c: [TX, 0, 0.0] as V3, rx: 2.4, ry: 1.9, rz: 3.0 };
export const RICH_T: V3 = [TX - 0.12, 0, -0.95];
export const HEATER: V3 = [TX + 0.6, 0, -0.42];
export const BUTTON: V3 = [HEATER[0] - 0.06, 0.46, HEATER[2] + 0.22];

// ---------------- CAVE (inside) ----------------
export const CVX = 400;
export const DOME_C = { c: [CVX, 0, 0.1] as V3, rx: 2.5, ry: 2.0, rz: 3.1 };
export const BENCH = { x0: CVX - 1.15, x1: CVX + 1.2, z0: -2.7, z1: -0.86, top: 0.36 };
/** the guide perched on the bench's front edge (card on the floor, legs down) */
export const GUIDE_C: V3 = [CVX + 0.05, 0, -0.78];
export const CANDLE: V3 = [CVX + 1.25, 0.78, -1.55];
export const VENT: V3 = [CVX + 0.18, DOME_C.ry - 0.01, -0.95];
export const PIT = { c: [CVX - 0.42, 0, 0.42] as V3, r: 0.42 };
export const CTHERMO: V3 = [CVX + 0.78, 0.82, -1.12];

// ---------------- CUT / MACRO ----------------
export const CUX = 600, MAX = 700;
export const SHELL = { c: [CUX, 0, -0.2] as V3, rx: 2.5, ry: 2.25, rz: 1.8, ix: 1.6, iy: 1.6, iz: 1.15 };
export const GUIDE_X: V3 = [CUX - 0.1, 0, -0.55];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold" | "lamp" | "evening";
export type Where = "RIDGE" | "TENT" | "CAVE" | "MACRO" | "CUT";
/** swap: [frame, light]: the light changes inside the shot (the heater dies) */
export type ShotDef = { id: number; a: number; b: number; light: Light; at: Where; sunAz?: number; sunEl?: number; swap?: [number, Light] };
const seg = (i: number) => SEG[i] - 3;
export const DIES = F.dies + 2;
const T0: [number, Light, Where, number, number][] = [
  [0, "evening", "RIDGE", 62, 14],                // 1  L1-L4: digging, the tent, the laugh, the vent
  [seg(4), "evening", "RIDGE", 62, 14],           // 2  L5-L6a: -30, the helicopter turns back, "rated for Everest"
  [F.switching - 6, "lamp", "TENT", 60, 38],      // 3  L6b: the heater goes on
  [seg(6), "night", "RIDGE", 60, 40],             // 4  L7: the wind pounds the tent
  [seg(7), "lamp", "TENT", 60, 38],               // 5  L8: frost, chattering teeth, the heater dies (light swaps)
  [seg(8), "lamp", "CAVE", 50, 36],               // 6  L9: tea in the snow cave
  [seg(9), "cold", "MACRO", 50, 40],              // 7  L10a: snow is mostly trapped air
  [F.so - 4, "cold", "CUT", 50, 40],              // 8  L10b: like a thick blanket
  [seg(10), "lamp", "CAVE", 50, 36],              // 9  L11a: around freezing inside
  [F.even - 4, "night", "RIDGE", 60, 40],         // 10 L11b: minus forty outside
  [seg(11), "cold", "CUT", 50, 40],               // 11 L12: the hole was for fresh air
  [seg(12), "night", "RIDGE", 60, 40],            // 12 L13a: two a.m. on his gold watch
  [F.the_9 - 2, "lamp", "CAVE", 50, 36],          // 13 L13b-L15: he crawls in, begs; "Rent's due."
  [seg(16) - 1, "day", "RIDGE", 55, 36],          // 14 L16: next winter he digs first
];
export const SHOTS: ShotDef[] = T0.map(([a, light, at, sunAz, sunEl], i) => ({ id: i + 1, a, b: i + 1 < T0.length ? T0[i + 1][0] : TOTAL, light, at, sunAz, sunEl }));
SHOTS[4].swap = [DIES, "night"];
SHOTS.push({ id: SHOTS.length + 1, a: TOTAL + 50, b: TOTAL + 200, light: "evening", at: "RIDGE", sunAz: 62, sunEl: 14 }); // cover still
export const COVER_ID = SHOTS.length;
/** crossfade lengths (frames) at each place change */
export const XFADE: Record<number, number> = {};
// draft 2: slow crossfades (motion_check read the 6-8 f ones as hard cuts)
SHOTS.slice(1, -1).forEach((s, i) => { if (s.at !== SHOTS[i].at) XFADE[s.id] = 18; });
XFADE[12] = 12; XFADE[13] = 14;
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
export const lightAt = (id: number, f: number): Light => { const s = SHOTS[id - 1]; return s.swap && f >= s.swap[0] ? s.swap[1] : s.light; };
export const COVER_F = TOTAL + 100, COVER_STAGE = 30;

// ---------------- story timing ----------------
/** the dig cycle (frames per scoop); u 0..1: 0 blade in the snow, 0.45 loaded at the hip, 0.7 the fling, 1 back down */
export const DIG = 20;
export const digU = (f: number, f0 = 0) => ((((f - f0) % DIG) + DIG) % DIG) / DIG;
/** how far the cave mouth is dug (0..1), L1 */
export const mouthK = (f: number) => 0.45 + 0.55 * ramp(f, 0, F.warm + 10);
/** L2: the zipper (0..1 down), the door flaps open, he rises out of the doorway */
export const ZIP0 = F.unzips - 2, ZIP1 = F.unzips + 12, RISE0 = F.unzips + 10, RISE1 = F.shiny + 6;
/** L4: the pole goes in, the hole is open after POKE */
export const POKE0 = F.pokes - 4, POKE = F.small + 2;
/** L5: the thermometer's reading (degrees) */
export const tempAt = (id: number, f: number) => (id === 2 ? -8 - 22 * ramp(f, F.drops - 2, F.thirty + 8) : id === 10 ? -30 - 10 * ramp(f, F.minus_2 - 4, F.forty + 6) : id === 9 ? 0 : -30);
/** L6b: the heater */
export const HEAT_ON = F.heater - 2;
/** L8: frost on his brows (0..1), teeth, the heater's cough and death */
export const frostK = (f: number) => ramp(f, F.frost - 2, F.eyebrows + 10);
export const COUGH = F.coughs, heatAt = (id: number, f: number) => (id === 3 ? (f < HEAT_ON ? 0 : ramp(f, HEAT_ON, HEAT_ON + 8)) : id === 5 ? (f < COUGH ? 1 : f < DIES ? 0.35 + 0.55 * Math.abs(Math.sin((f - COUGH) * 0.9)) * (1 - ramp(f, COUGH, DIES)) : 0) : 0);
/** L7: gust strength on the tent */
export const gustAt = (f: number) => 0.55 + 0.45 * Math.abs(Math.sin(f * 0.21)) * (0.6 + 0.4 * Math.sin(f * 0.53));
/** L13: his frozen hand slaps the lip of the pit, then he rises waist-up out of it */
export const SLAP = F.crawls + 2, UP0 = F.into_2, UP1 = F.shaking + 4;
/** the card's foot height while he climbs out of the pit (his waist ends at the floor) */
export const pitY = (f: number) => -1.45 + 0.85 * ramp(f, UP0, UP1);
/** L14-L15 */
export const PALM = F.hand - 4;
/** L16 */
export const DIG16 = A(14);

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
 *  box over the setup; cam = an explicit camera per frame (the macro fly-through, the sky, the loop's last frames) */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  cam?: (f: number) => Cam;
  /** glide into this setup over `dur` frames instead of cutting */
  dur?: number;
  /** blur at infinity (px at 1080 wide) */
  blur?: number;
  /** keep the lens at the fitted height (skip the low-camera rule, RETENTION.md §4e) */
  keepHeight?: boolean;
  note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
const N = LENS.normal, P = LENS.portrait, W = LENS.wide;
/** head and shoulders of somebody standing (or sitting, hy = SIT_HY) at p */
const faceB = (p: V3, hy: number, w = 0.74, h = 0.82): Box => bx([p[0], p[1] + hy - 0.02, p[2]], w, h, 0.2);
/** waist-up */
const bust = (p: V3, hy: number, w = 1.0, h = 1.0, dx = 0): Box => bx([p[0] + dx, p[1] + hy - 0.14, p[2]], w, h, 0.3);
const face = (f: number, p: V3, hy: number, az: number, o: Partial<Setup> = {}): Setup => ({ f, box: faceB(p, hy), az, lens: P, fill: 0.9, fillH: 0.62, rise: 0.04, lift: 0.14, rate: 0.0022, blur: 6, keepHeight: true, ...o });

/** the macro fly-through: the lens drifts forward between the crystals */
const macroCam = (f: number): Cam => { const u = clamp01((f - A(7) + 4) / (B(7) - A(7) + 8)); return { pos: [MAX + 0.15 - 0.3 * u, 0.02 + 0.08 * u, 2.6 - 1.7 * glide(u)], look: [MAX - 0.05, 0.0, -2.5], fov: P, roll: 0.06 - 0.1 * u }; };
/** L5: the lens tilts up into the storm sky after the helicopter */
const skyCam = (f: number): Cam => { const h = heliAt(Math.min(Math.max(f, HELI_IN), HELI_OUT)), u = clamp01((f - (F.and_3 - 6)) / 60); return { pos: [1.5, 1.0 - 0.2 * u, 3.8], look: [2.3 + 0.2 * (h.at[0] - 2.3), 4.0 + 0.4 * u, -8], fov: N, roll: 0.02 * Math.sin(f * 0.2) }; };
/** L2: "ten feet away": the lens trucks sideways from the guide to the tent door, so the distance is travelled on screen */
const truckCam = (f: number): Cam => { const u = glide(clamp01((f - (F.ten - 8)) / 40)), x = GUIDE_D[0] + 0.1 + (DOOR[0] - GUIDE_D[0] - 0.1) * u; return { pos: [x - 0.25, 1.05, 3.6], look: [x, 0.78, 0.0], fov: N, roll: 0 }; };

export const SETUPS: Record<number, Setup[]> = {
  1: [
    { f: 0, box: bx([-0.82, 1.04, 0.12], 1.16, 1.24, 0.6), az: 20, lens: P, fill: 0.93, fillH: 0.72, rise: 0.08, lift: 0.08, rate: 0.0028, orbit: 5, keepHeight: true, note: "frame 1: the guide digging into the drift at dusk, snow flying" },
    { f: F.a_3 - 10, dur: 28, box: bx([-0.98, 0.86, -0.42], 2.7, 1.8, 1.4), az: 14, lens: N, fill: 0.93, fillH: 0.74, rise: 0.05, lift: 0.04, rate: 0.002, orbit: -6, keepHeight: true, note: "a snowdrift: the whole drift, him half inside it" },
    { f: F.ten - 14, dur: 26, box: (f) => bx(truckCam(f).look, 1.4, 1.6, 0.6), az: 0, lens: N, cam: truckCam, keepHeight: true, note: "ten feet away: the lens trucks from the guide to the tent door" },
    { f: F.rich - 2, dur: 26, box: bx([DOOR[0], 0.82, PORCH.z1 - 0.06], 1.45, 1.66, 0.6), az: -4, lens: N, fill: 0.9, fillH: 0.74, rise: 0.02, lift: 0.04, rate: 0.003, keepHeight: true, note: "the tent door: the zip, the flaps open" },
    { f: F.tenthousanddollar - 5, box: (f) => bx(tagAt(f).c, 0.36, 0.44, 0.12), az: -4, lens: P, fill: 0.78, fillH: 0.6, rise: 0.02, lift: 0.06, rate: 0.006, orbit: 10, blur: 5, keepHeight: true, note: "insert: the $10,000 price tag swinging" },
    { f: F.tent - 1, box: bust(RICH_D, HY.rich, 1.02, 1.16), az: -6, lens: P, fill: 0.92, fillH: 0.72, rise: -0.04, lift: 0.08, rate: 0.003, orbit: 6, keepHeight: true, note: "he laughs" },
    face(F.sleeping - 18, RICH_D, HY.rich, 4, { dur: 26, note: "You're sleeping in a freezer, buddy!" }),
    { f: F.enjoy - 14, dur: 26, box: bust(RICH_D, HY.rich, 1.1, 1.2), az: -18, lens: P, fill: 0.9, fillH: 0.72, rise: -0.02, lift: 0.08, rate: 0.003, orbit: 8, keepHeight: true, note: "Enjoy your ice box! (waving toward the guide)" },
    face(F.the - 12, GUIDE_D, HY.guide, 10, { dur: 26, note: "the guide just smiles" }),
    { f: F.pokes - 10, box: bx([-0.3, 1.22, -0.86], 1.62, 1.36, 0.8), az: 24, lens: N, fill: 0.93, fillH: 0.72, rise: 0.12, lift: 0.04, rate: 0.003, keepHeight: true, note: "he pokes the pole through the drift's roof" },
    { f: F.hole - 14, dur: 26, box: bx([HOLE[0], HOLE[1] + 0.04, HOLE[2]], 0.52, 0.44, 0.3), az: 22, lens: P, fill: 0.8, fillH: 0.6, rise: 0.25, lift: 0.04, rate: 0.008, orbit: 16, blur: 5, keepHeight: true, note: "insert: one small, rough hole in the roof" },
  ],
  2: [
    { f: A(2) - 3, box: bx(THERMO_F, 0.36, 0.64, 0.1), az: 8, lens: P, fill: 0.86, fillH: 0.62, rise: 0.04, lift: 0.08, rate: 0.005, orbit: 10, blur: 5, keepHeight: true, note: "the thermometer drops to -30" },
    { f: F.and_3 - 10, dur: 26, box: bx([2.3, 5.6, -7.5], 3.6, 2.2, 1), az: 0, lens: N, cam: skyCam, keepHeight: true, note: "no helicopter can fly: it fights the gusts and turns back (KC in the cockpit)" },
    { f: F.my - 6, box: bx([2.1, 1.06, 0.0], 1.4, 1.46, 0.8), az: -14, lens: N, fill: 0.92, fillH: 0.72, rise: -0.04, lift: 0.06, rate: 0.003, orbit: 8, keepHeight: true, note: "My tent is rated for Everest!" },
    face(F.climber_2 - 12, RICH_E, HY.rich, -4, { dur: 26, note: "the climber brags" }),
  ],
  3: [
    { f: A(3) - 3, box: bx([TX + 0.22, 0.62, -0.72], 1.1, 0.9, 0.6), az: 10, lens: N, fill: 0.92, fillH: 0.7, rise: 0.06, lift: 0.02, rate: 0.005, orbit: 10, keepHeight: true, note: "he switches on his fancy heater" },
  ],
  4: [
    { f: A(4) - 3, box: bx([1.5, 0.75, -0.9], 3.2, 1.5, 2.2), az: -4, lens: N, fill: 0.93, fillH: 0.62, rise: -0.2, lift: 0.04, rate: 0.003, orbit: 8, keepHeight: true, note: "midnight: the tent glowing and shaking, the dark drift beside it" },
    { f: F.pounding - 12, dur: 28, box: bx([TENT.c[0], 0.72, PORCH.z1 - 0.26], 1.42, 1.12, 0.4), az: 4, lens: P, fill: 0.92, fillH: 0.66, rise: -0.05, lift: 0.04, rate: 0.004, p0: F.drum, punch: 0.006, keepHeight: true, note: "pounding his tent like a drum" },
  ],
  5: [
    face(A(5) - 3, RICH_T, SIT_HY, 4, { box: faceB(RICH_T, SIT_HY, 0.66, 0.7), rate: 0.004, orbit: 12, note: "frost creeps over his eyebrows" }),
    face(F.teeth - 12, RICH_T, SIT_HY, -4, { dur: 26, box: faceB(RICH_T, SIT_HY, 0.6, 0.64), p0: F.chattering, punch: 0.004, orbit: -10, note: "his teeth start chattering" }),
    { f: F.and_4 - 10, dur: 28, box: bx([TX + 0.22, 0.62, -0.7], 1.06, 0.86, 0.6), az: 18, lens: N, fill: 0.92, fillH: 0.7, rise: 0.06, lift: 0.02, rate: 0.006, orbit: 16, keepHeight: true, note: "the heater coughs and dies" },
  ],
  6: [
    { f: A(6) - 4, box: bx([CVX + 0.1, 0.9, -0.85], 1.36, 1.3, 0.6), az: 8, lens: W, fill: 0.92, fillH: 0.72, rise: 0.0, lift: 0.06, rate: 0.003, orbit: -8, keepHeight: true, note: "inside the snow: the guide on his bench, the candle" },
    face(F.sipping - 14, GUIDE_C, SEAT_HY, 6, { dur: 26, box: faceB(GUIDE_C, SEAT_HY, 0.72, 0.76), orbit: 8, note: "sipping hot tea" }),
    { f: F.calm - 12, dur: 28, box: bx([CVX + 0.12, 0.98, -0.95], 1.4, 1.96, 0.6), az: -8, lens: W, fill: 0.92, fillH: 0.78, rise: 0.1, lift: 0.0, rate: 0.003, orbit: -6, keepHeight: true, note: "calm as a Sunday morning (the vent above him)" },
  ],
  7: [
    { f: A(7) - 3, box: bx([MAX - 0.05, 0.0, -2.3], 0.8, 0.8, 0.4), az: 0, lens: P, cam: macroCam, keepHeight: true, note: "snow is mostly trapped air" },
  ],
  8: [
    { f: A(8) - 3, box: bx([CUX, 1.0, -0.2], 3.9, 2.1, 0.4), az: 0, lens: N, fill: 0.9, fillH: 0.7, rise: 0.25, lift: 0.04, rate: 0.006, orbit: 14, keepHeight: true, note: "the drift cut in half: it wraps him like a thick blanket" },
  ],
  9: [
    { f: A(9) - 3, box: bx([CVX + 0.4, 0.92, -0.9], 1.34, 1.22, 0.6), az: -10, lens: W, fill: 0.92, fillH: 0.72, rise: 0.05, lift: 0.05, rate: 0.004, orbit: 10, keepHeight: true, note: "around freezing inside: the guide and the thermometer at 0" },
  ],
  10: [
    { f: A(10) - 3, box: bx(THERMO_F, 0.36, 0.64, 0.1), az: 8, lens: P, fill: 0.86, fillH: 0.62, rise: 0.04, lift: 0.08, rate: 0.005, orbit: -10, blur: 5, keepHeight: true, note: "minus forty outside" },
    { f: F.outside - 12, dur: 26, box: bust(RICH_D, HY.rich, 0.98, 1.08), az: -6, lens: P, fill: 0.92, fillH: 0.72, rise: -0.04, lift: 0.08, rate: 0.003, keepHeight: true, note: "the rich man shivering at his door" },
  ],
  11: [
    { f: A(11) - 3, box: bx([CUX + 0.1, 1.3, -0.2], 2.6, 2.4, 0.4), az: 0, lens: N, fill: 0.9, fillH: 0.74, rise: 0.25, lift: 0.04, rate: 0.006, orbit: -14, keepHeight: true, note: "the hole in the roof: fresh air in, stale air out" },
  ],
  12: [
    { f: A(12) - 3, box: bx(WATCH, 0.42, 0.42, 0.1), az: -6, lens: P, fill: 0.82, fillH: 0.6, rise: 0.02, lift: 0.06, rate: 0.008, orbit: 10, blur: 5, keepHeight: true, note: "insert: 2:00 AM on his frosted gold watch" },
  ],
  13: [
    { f: A(13) - 4, box: bx([CVX - 0.12, 0.7, -0.16], 1.22, 1.4, 1.3), az: 8, lens: W, fill: 0.92, fillH: 0.72, rise: 0.1, lift: 0.04, rate: 0.003, keepHeight: true, note: "his frozen hand slaps the lip of the tunnel" },
    { f: F.tunnel - 14, dur: 26, box: bx([PIT.c[0], 0.56, PIT.c[2] - 0.05], 0.92, 1.1, 0.4), az: 8, lens: W, fill: 0.92, fillH: 0.66, rise: 0.05, lift: 0.1, keepHeight: true, note: "he crawls up out of the tunnel, shaking" },
    { f: F.please - 14, dur: 26, box: bx([PIT.c[0], 0.84, PIT.c[2] - 0.05], 0.64, 0.68, 0.3), az: 4, lens: N, fill: 0.9, fillH: 0.62, rise: 0.04, lift: 0.14, rate: 0.0025, orbit: 6, blur: 6, keepHeight: true, note: "Please! Let me in! I'll pay anything!" },
    { f: F.the_11 - 12, dur: 26, box: bx([GUIDE_C[0] - 0.08, SEAT_HY - 0.06, GUIDE_C[2]], 0.98, 0.92, 0.4), az: -6, lens: N, fill: 0.92, fillH: 0.66, rise: 0.04, lift: 0.12, rate: 0.003, keepHeight: true, note: "the guide holds out one hand" },
    { f: F.rents - 14, dur: 24, box: bx([CVX - 0.16, 0.84, -0.16], 1.18, 1.06, 1.3), az: 10, lens: W, fill: 0.92, fillH: 0.66, rise: 0.04, lift: 0.06, rate: 0.003, keepHeight: true, note: "Rent's due. (payoff on a medium)" },
  ],
  14: [
    { f: A(14) - 3, box: bx([0.3, 0.92, -0.2], 2.9, 1.84, 1.2), az: 14, lens: N, fill: 0.93, fillH: 0.74, rise: 0.05, lift: 0.04, rate: 0.002, keepHeight: true, note: "next winter: the rich man digs, the guide in his chair, the tent FOR SALE" },
    { f: F.first - 10, dur: 30, box: bx([-0.82, 1.04, 0.12], 1.16, 1.24, 0.6), az: 20, lens: P, cam: () => loopCam(), keepHeight: true, note: "loop: framed exactly as frame 0" },
  ],
  15: [
    { f: TOTAL + 50, box: bx([-0.82, 1.04, 0.12], 1.16, 1.24, 0.6), az: 20, lens: P, fill: 0.93, fillH: 0.7, rise: 0.08, lift: 0.08, rate: 0, keepHeight: true, note: "cover" },
  ],
};
/** the price tag on its string: the swing angle and the card's centre */
export const tagAt = (f: number): { c: V3; rot: number } => {
  const a = 0.35 * Math.sin(f * 0.21) * (0.6 + 0.4 * Math.sin(f * 0.07)), L = 0.2;
  return { c: [TAG0[0] + L * Math.sin(a), TAG0[1] - L * Math.cos(a) - 0.06, TAG0[2] + 0.01], rot: a };
};
/** frame 0's camera (the loop's last frames land on it) */
let loopC: Cam | null = null;
const loopCam = (): Cam => { if (!loopC) loopC = run(1, SETUPS[1], 0); return loopC; };

const dirOf = (az: number): V3 => [Math.sin((az * Math.PI) / 180), 0, Math.cos((az * Math.PI) / 180)];
const boxAt = (s: Setup, f: number) => (typeof s.box === "function" ? s.box(f) : s.box);
const fitCache = new Map<Setup, { pos: V3; look: V3; c0: V3 }>();
const setupCam = (s: Setup, f: number, end: number): Cam => {
  if (s.cam) return s.cam(f);
  let fc = fitCache.get(s);
  if (!fc) {
    const b0 = boxAt(s, s.f);
    let rise = s.rise ?? 0.25 * b0.h, lift = s.lift ?? 0.18;
    if (!s.keepHeight && b0.h >= 0.95 && b0.c[1] > 0.7) { rise = Math.min(rise, 0.62 - b0.c[1]); lift = Math.min(lift, 0.06); }
    // `fill` is the size at the END of the setup: start wider by what the push-in and the orbit will add
    const kEnd = pushK(end, s.f, s.rate ?? 0.0025) * (s.p0 !== undefined && s.punch ? pushK(end, s.p0, 0, s.punch, 30) : 1);
    const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: (s.fill ?? 0.6) * kEnd * (s.orbit ? 0.97 : 1), fillH: (s.fillH ?? 0.58) * kEnd, lift, rise });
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

/** impact kicks on the big hits only (RETENTION.md 4f: calm camera) */
const KICKS: [number, number][] = [[T(POKE), 0.4], [T(F.drum), 0.6], [T(DIES), 0.4], [T(SLAP), 0.7]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
/** the storm shakes the lens a little in the night exteriors */
const shakeAt = (id: number, f: number) => (id === 4 ? 0.35 * gustAt(f) : 0);
export const camAt = (id: number, f: number): Cam => {
  const c = run(id, SETUPS[id], f), a = kickAt(T(f)) + shakeAt(id, f) * Math.sin(f * 1.7);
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
