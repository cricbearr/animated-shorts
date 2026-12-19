// Timeline of "Why He Painted Eyes on His Cows' Butts". Places (far apart on the map, all in metres):
//   FARM    (x 0)    one continuous village edge in dry savanna: the farmer's herd grazing by his round hut (painted cows,
//                    the paint bucket), the tall grass behind them under an acacia (where the eyes blink and the lion lies),
//                    the MISSING board and a stake with a snapped rope on the path, and the neighbour's thorn-fence ring
//                    (boma) with his three cows inside and his hut beside it. Seen by day, at sunset, at night, next morning.
//   MAP     (x 400)  the explainer card, top view: the painted eyes "watch" the blind spot, the lion gives up (L14)
//   KITCHEN (x 200)  the cookie analogy: a kid sneaks a cookie and freezes the second Mom turns around (L15)
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
// The culprit stays hidden until "You see, the thief was a lion" (L13): before that the night shots show only glowing
// eyes, a dark shape in the grass and a gap in the fence (the owner's note on script v1).
// LOOP: the last frames are framed exactly as frame 0 (the farmer starting the second eye on the same cow).
import { TOTAL, SEG, F, THIEF_Q, BRAINS_Q } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
import { AU } from "./animals";
export { TOTAL, SEG, F, THIEF_Q, BRAINS_Q };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- people: head-centre heights (m), standing ----------------
export const HY = { farmer: 1.4, neighbor: 1.42, kid: 1.065, mum: 1.438, villager: 1.43 };
/** the cow cards: the rump's centre height and the top of the back (m) */
export const RUMP_Y = (880 - 500) * AU, BACK_Y = (880 - 300) * AU;

// ---------------- FARM ----------------
/** the farmer's herd, seen from behind (rear cards); coats from animals.COATS. C1 is frame 1's cow */
export const HERD: { p: V3; coat: number }[] = [{ p: [-3.0, 0, -0.9], coat: 3 }, { p: [-1.0, 0, -0.4], coat: 0 }, { p: [0.95, 0, -0.85], coat: 2 }];
export const C1: V3 = HERD[1].p;
/** where the painted eyes are on C1 (world): the screen-left and screen-right eye */
export const EYE_L: V3 = [C1[0] - 112 * AU, (880 - 492) * AU, C1[2] + 0.01], EYE_R: V3 = [C1[0] + 112 * AU, (880 - 492) * AU, C1[2] + 0.01];
export const FARMER_P: V3 = [-0.05, 0, -0.2];        // beside C1's rump, painting
export const BUCKET: V3 = [0.24, 0, 0.18];
export const GRASS_EYES: V3 = [-1.25, 0.6, -4.6];     // L2: something blinks in the tall grass
export const BOARD: V3 = [2.45, 0, -0.45];             // the MISSING board
export const STAKE: V3 = [1.55, 0, 0.75], BELL: V3 = [1.25, 0.0, 1.15];
export const BOMA = { c: [7.6, 0, -2.85] as V3, r: 2.3, h: 2.75 };
/** the low gap under the thorn fence (front-left of the ring) */
export const GAP: V3 = [6.05, 0, -1.15];
export const N_HUT = { c: [10.95, 0, -1.5] as V3, r: 1.2, wall: 1.35, apex: 2.35 };
export const F_HUT = { c: [-8.7, 0, -4.3] as V3, r: 1.5, wall: 1.6, apex: 3.0 };
export const NEIGH_F: V3 = [6.0, 0, 0.75];            // L4-L5: stacking the fence
/** the neighbour's three cows inside the ring (side cards); the first is the one taken in L9 */
export const NCOWS: { p: V3; coat: number; mirror?: boolean }[] = [{ p: [6.9, 0, -2.05], coat: 1 }, { p: [8.25, 0, -3.55], coat: 5, mirror: true }, { p: [8.55, 0, -1.9], coat: 4 }];
/** L18: the neighbour's two painted cows outside his gate next morning (rear cards) */
export const NPAINT: { p: V3; coat: number; eyes: "cross" | "wink" }[] = [{ p: [6.7, 0, 0.35], coat: 5, eyes: "cross" }, { p: [8.65, 0, 0.15], coat: 4, eyes: "wink" }];
export const NEIGH_M: V3 = [7.7, 0, 1.05];             // L18: proud between them
/** sunset crowd (L6) and the neighbour mocking (L7), the kid mooing (L8) */
export const CROWD: V3[] = [[-3.55, 0, -1.9], [-2.0, 0, -2.25], [-0.15, 0, -2.0], [1.55, 0, -2.3], [2.35, 0, -1.75]];
export const NEIGH_E: V3 = [2.75, 0, 0.75];
export const KID_P: V3 = [-0.05, 0, 0.95];
/** L12 (morning): the farmer counting his cows */
export const FARMER_M: V3 = [-1.95, 0, 0.85];
/** the lion: lying in the grass under the acacia (L13), sitting by the neighbour's gate looking at his cows (L19) */
export const LION_LIE: V3 = [-1.4, 0, -3.35];
export const LION_SIT: V3 = [5.05, 0, 2.6];
/** L13b: the lion stalking through the grass by day */
export const stalkDay = (f: number): V3 => lerp3([-4.6, 0, -3.6], [-2.2, 0, -3.1], ramp(f, F.and_5 - 4, F.the_11 + 4));
/** L9: the dark shape crosses to the gap and slips under the fence */
export const shapeAt = (f: number): V3 => lerp3([3.4, 0, -0.35], [GAP[0] + 0.55, 0, GAP[2] - 0.7], ramp(f, F.something_2 - 8, F.fence_2 + 4));
/** L10: the glowing eyes creep up behind the painted herd, freeze, then back away into the dark */
export const creepAt = (f: number): V3 => {
  if (f < F.freezes) return lerp3([-3.9, 0, -4.9], [-1.45, 0, -2.35], ramp(f, F.then_2, F.freezes));
  if (f < F.backs - 4) return [-1.45, 0, -2.35];
  return lerp3([-1.45, 0, -2.35], [-2.4, 0, -5.6], ramp(f, F.backs - 4, F.dark + 6));
};
/** L17: the neighbour tiptoes from his hut to his cows with the brush and the bucket */
export const sneakAt = (f: number): V3 => lerp3([9.6, 0, -0.35], [8.0, 0, 1.9], ramp(f, F.the_14 - 6, F.paintbrush + 14));
/** the paint on C1's second eye (0..1): frame 0 starts it, it's done on "butt"; L20 starts it again (the loop) */
export const PAINT0 = 0.12;
export const paintK = (f: number) => (f < F.so_3 ? PAINT0 + (1 - PAINT0) * ramp(f, 0, F.butt - 2) : PAINT0 * clamp01((f - F.head) / (TOTAL - F.head)));
/** L20: the farmer dips the brush in the bucket, lifts it with a glance at the lens, then starts the second eye */
export const DIP1 = F.would + 6, GLANCE1 = F.head - 2;

// ---------------- MAP / KITCHEN ----------------
export const MX = 400, KX = 200;
export const JAR: V3 = [KX - 0.42, 0.92, -1.25];      // the cookie jar on the counter
export const KID_K: V3 = [KX - 1.02, 0, -0.6];
export const MUM_K: V3 = [KX + 0.75, 0, -0.62];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold" | "lamp" | "evening";
export type Where = "FARM" | "MAP" | "KITCHEN";
export type ShotDef = { id: number; a: number; b: number; light: Light; at: Where; sunAz?: number; sunEl?: number };
const seg = (i: number) => SEG[i] - 3;
const T0: [number, Light, Where, number, number][] = [
  [0, "day", "FARM", 58, 38],                 // 1  L1-L5: painting, the cow turns, the eyes in the grass, the board, the fence, "Paint won't stop a thief"
  [seg(5), "evening", "FARM", 62, 16],        // 2  L6-L8: the village laughs, "more eyes than brains", the kid moos (KC peeks)
  [seg(8) + 6, "night", "FARM", 55, 40],      // 3  L9-L11: under the fence, a cow gone, the eyes creep up, freeze, back away
  [seg(11), "day", "FARM", 60, 30],           // 4  L12-L13: morning, all three there; the reveal: a lion, stalking
  [seg(13), "day", "MAP", 50, 60],            // 5  L14: the explainer card
  [seg(14), "lamp", "KITCHEN", 60, 38],       // 6  L15: the cookie jar
  [seg(15), "day", "FARM", 58, 38],           // 7  L16: these eyes never blink
  [seg(16), "night", "FARM", 55, 40],         // 8  L17: the neighbour sneaks over with a paintbrush
  [seg(17), "day", "FARM", 60, 32],           // 9  L18-L20: the bad eyes, the confused lion, the loop
];
export const SHOTS: ShotDef[] = T0.map(([a, light, at, sunAz, sunEl], i) => ({ id: i + 1, a, b: i + 1 < T0.length ? T0[i + 1][0] : TOTAL, light, at, sunAz, sunEl }));
SHOTS.push({ id: SHOTS.length + 1, a: TOTAL + 50, b: TOTAL + 200, light: "day", at: "FARM", sunAz: 58, sunEl: 38 }); // cover still
export const COVER_ID = SHOTS.length;
/** crossfade lengths (frames) at each change of place or light (slow: motion_check reads 6-8 f fades as cuts) */
export const XFADE: Record<number, number> = {};
SHOTS.slice(1, -1).forEach((s, i) => { if (s.at !== SHOTS[i].at || s.light !== SHOTS[i].light) XFADE[s.id] = 16; });
XFADE[5] = 12; XFADE[6] = 12; XFADE[7] = 12;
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
export const COVER_F = TOTAL + 100, COVER_STAGE = 40;

// ---------------- story timing ----------------
/** L1-L2: the cow turns her head back over her shoulder (0..1), unimpressed */
export const TURN0 = F.turns - 4, TURN1 = F.around + 4;
/** L2: the glowing eyes in the grass blink on "blinks" */
export const BLINK2 = F.blinks + 2;
/** L4: the neighbour heaves a branch up onto the fence; the fence grows */
export const HEAVE0 = F.piles - 4, HEAVE1 = F.thorn + 6;
export const fenceK = (id: number, f: number) => (id === 1 ? 0.82 + 0.18 * ramp(f, HEAVE1 - 4, F.taller + 4) : 1);
/** L9: the fence branches shake where the shape squeezes under */
export const SHAKE0 = F.under - 2, SHAKE1 = F.fence_2 + 10;
/** L10: the freeze (the lion's eyes stop moving, the pupils narrow) */
export const FREEZE = F.freezes + 2;
/** L15: Mom turns around; the kid freezes */
export const MUM_TURN = F.turns_2 - 2;
/** L16: the cow's real eyes blink twice, the painted ones never */
export const blinkReal = (f: number) => ((f >= F.never - 2 && f < F.never + 3) || (f >= F.blink - 1 && f < F.blink + 4) ? 1 : 0);
/** L19: the lion's head tilts one way, then the other (rad) */
export const lionTilt = (f: number) => 0.22 * Math.sin(Math.max(0, f - F.and_8) * 0.07) * ramp(f, F.and_8, F.just + 6);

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
 *  box over the setup; cam = an explicit camera per frame */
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
const N = LENS.normal, P = LENS.portrait, W = LENS.wide, TL = LENS.tele;
/** head and shoulders of somebody standing at p */
const faceB = (p: V3, hy: number, w = 0.66, h = 0.76): Box => bx([p[0], p[1] + hy - 0.02, p[2]], w, h, 0.2);
/** waist-up */
const bust = (p: V3, hy: number, w = 1.0, h = 1.0, dx = 0): Box => bx([p[0] + dx, p[1] + hy - 0.16, p[2]], w, h, 0.3);
const face = (f: number, p: V3, hy: number, az: number, o: Partial<Setup> = {}): Setup => ({ f, box: faceB(p, hy), az, lens: P, fill: 0.9, fillH: 0.6, rise: 0.04, lift: 0.14, rate: 0.0022, blur: 6, keepHeight: true, ...o });
/** a cow's rump from behind (the painted eyes), its centre at the eyes */
const rumpB = (p: V3, w = 1.25, h = 0.95): Box => bx([p[0], RUMP_Y + 0.04, p[2]], w, h, 0.3);

/** L2: from the painted cow up and over the herd into the tall grass, onto the eyes */
const grassCam = (f: number): Cam => {
  const u = glide((f - (F.and - 6)) / 46);
  const a: Cam = { pos: [-0.55, 1.15, 2.2], look: [-0.8, 0.9, -0.4], fov: N, roll: 0 };
  const b: Cam = { pos: [-1.2, 0.72, -2.55], look: [GRASS_EYES[0], GRASS_EYES[1] + 0.02, GRASS_EYES[2]], fov: P, roll: 0.01 };
  const c = mixCam(a, b, u), k = pushK(f, F.and + 40, 0.004);
  return { ...c, pos: [c.look[0] + (c.pos[0] - c.look[0]) * k, c.look[1] + (c.pos[1] - c.look[1]) * k, c.look[2] + (c.pos[2] - c.look[2]) * k] };
};
/** L4: "taller than his hut": the lens cranes up the fence until the top clears the neighbour's hut roof */
const craneCam = (f: number): Cam => {
  const u = glide((f - (F.taller - 10)) / 34);
  return { pos: [8.6 - 0.6 * u, 0.6 + 1.8 * u, 9.0 + 2.0 * u], look: [8.7, 1.1 + 1.2 * u, -1.6], fov: W, roll: 0 };
};
/** L9: the lens follows the dark shape low along the grass to the gap under the fence */
const shapeCam = (f: number): Cam => { const s = shapeAt(f); return { pos: [s[0] - 0.3, 0.55, 4.2], look: [s[0], 0.5, s[2]], fov: N, roll: 0 }; };
/** L9b: inside the ring, from the back: the empty spot where a cow slept, the bell, the gap behind it */
const ringCam = (f: number): Cam => { const u = clamp01((f - (F.and_2 - 4)) / (F.then_2 - F.and_2)); return { pos: [5.3 + 0.55 * u, 0.5 + 0.12 * u, 1.85 - 0.5 * u], look: [GAP[0] + 0.05 - 0.1 * u, 0.36, GAP[2]], fov: P, roll: -0.03 + 0.05 * u }; };
/** L10: low in the grass, the eyes creeping toward the herd */
const creepCam = (f: number): Cam => { const c = creepAt(Math.min(f, F.freezes)); return { pos: [c[0] - 3.4, 0.72, c[2] + 3.2], look: [c[0], 0.5, c[2]], fov: N, roll: -0.01 }; };
/** L11: the eyes back away into the dark (the lens holds, the eyes shrink) */
const backCam = (f: number): Cam => { const u = clamp01((f - F.and_4) / 60); return { pos: [-1.0, 0.72 - 0.05 * u, -0.5 - 0.5 * u], look: [-1.35, 0.6, -3.1], fov: P, roll: 0.02 * u }; };
/** L13: the lens pushes through the tall grass to the lion lying under the acacia */
const revealCam = (f: number): Cam => {
  const u = glide((f - (F.you - 4)) / 56);
  return { pos: [LION_LIE[0] - 0.2, 0.7 - 0.05 * u, LION_LIE[2] + 7.0 - 2.0 * u], look: [LION_LIE[0], 0.6, LION_LIE[2]], fov: W, roll: 0 };
};
/** L13b: tracking the lion stalking by day, low beside it */
const stalkCam = (f: number): Cam => { const s = stalkDay(f); return { pos: [s[0] + 0.3, 0.5, s[2] + 4.6], look: [s[0], 0.5, s[2]], fov: W, roll: 0 }; };
/** L17: tracking the neighbour tiptoeing to his cows at night */
const sneakCam = (f: number): Cam => { const s = sneakAt(f); return { pos: [s[0] + 0.25, 1.0, s[2] + 3.3], look: [s[0], 1.0, s[2]], fov: N, roll: 0 }; };
/** MAP: straight down onto the card, slowly pushing in */
const mapCam = (f: number): Cam => { const u = clamp01((f - A(5)) / (B(5) - A(5))); return { pos: [MX, 1.0, 4.9 - 0.8 * u], look: [MX, 1.0, 0], fov: N, roll: 0.03 - 0.05 * u }; };

export const SETUPS: Record<number, Setup[]> = {
  1: [
    { f: 0, box: bx([C1[0] + 0.3, 0.98, C1[2] + 0.1], 1.95, 1.5, 0.5), az: 12, lens: N, fill: 0.95, fillH: 0.76, rise: -0.06, lift: 0.08, rate: 0.0024, orbit: 6, keepHeight: true, note: "frame 1: the farmer painting a giant eye on the cow's rump" },
    { f: F.the - 10, dur: 22, box: bx([C1[0] - 0.42, 1.12, C1[2] + 0.02], 1.3, 1.1, 0.3), az: -6, lens: P, fill: 0.92, fillH: 0.7, rise: 0.0, lift: 0.1, rate: 0.003, keepHeight: true, note: "the cow turns round, totally unimpressed" },
    { f: F.and - 6, dur: 20, box: bx(GRASS_EYES, 0.5, 0.32, 0.1), az: 0, lens: P, cam: grassCam, keepHeight: true, note: "behind them, something blinks in the tall grass" },
    { f: F.three - 4, box: bx([BOARD[0] + 0.05, 1.45, BOARD[2]], 1.3, 1.5, 0.2), az: -8, lens: P, fill: 0.86, fillH: 0.66, rise: 0.0, lift: 0.06, rate: 0.004, orbit: 8, keepHeight: true, note: "MISSING: 3 COWS" },
    { f: F.month - 10, dur: 26, box: bx([STAKE[0] - 0.1, 0.5, STAKE[2] + 0.18], 0.95, 0.95, 0.5), az: 14, lens: P, fill: 0.88, fillH: 0.66, rise: 0.25, lift: 0.04, rate: 0.004, keepHeight: true, note: "the snapped rope, the bell in the grass: without a sound" },
    { f: F.so - 4, box: bx([NEIGH_F[0] + 0.3, 1.3, NEIGH_F[2] - 0.3], 2.0, 2.6, 0.8), az: -14, lens: N, fill: 0.93, fillH: 0.82, rise: -0.6, lift: 0.04, rate: 0.005, orbit: 14, keepHeight: true, note: "the neighbour heaves a thorn branch onto his fence" },
    { f: F.taller - 10, dur: 30, box: bx([8.7, 1.4, -1.6], 6.9, 2.8, 0.5), az: 0, lens: W, cam: craneCam, keepHeight: true, note: "taller than his hut" },
    { f: F.paint - 6, box: bust(NEIGH_F, HY.neighbor, 0.98, 1.06), az: -8, lens: P, fill: 0.92, fillH: 0.72, rise: -0.04, lift: 0.1, rate: 0.003, keepHeight: true, note: "Paint won't stop a thief, buddy!" },
  ],
  2: [
    { f: A(2) - 3, box: bx([-1.1, 1.05, -1.3], 3.3, 1.95, 0.8), az: 6, lens: N, fill: 0.98, fillH: 0.78, rise: -0.2, lift: 0.02, rate: 0.006, orbit: 14, keepHeight: true, note: "by sunset the whole village gathers to laugh (crowd wide, <= 2 s)" },
    { f: F.laugh - 8, dur: 24, box: bx([-1.3, 0.75, -0.6], 3.0, 1.2, 0.5), az: -6, lens: N, fill: 0.98, fillH: 0.7, rise: -0.25, lift: 0.02, rate: 0.006, orbit: -12, keepHeight: true, note: "the painted herd from behind" },
    { f: F.the_5 - 4, box: bust(NEIGH_E, HY.neighbor, 1.1, 1.18), az: 18, lens: P, fill: 0.92, fillH: 0.74, rise: -0.06, lift: 0.08, rate: 0.003, orbit: 8, keepHeight: true, note: "the neighbour cracks up (KC peeks over the fence behind him)" },
    face(F.your - 10, NEIGH_E, HY.neighbor, 10, { dur: 20, note: "Your cows have more eyes than brains!" }),
    { f: F.a_4 - 6, box: bx([(KID_P[0] + C1[0]) / 2, 0.86, (KID_P[2] + C1[2]) / 2], 1.7, 1.3, 1), az: -38, lens: N, fill: 0.93, fillH: 0.72, rise: -0.2, lift: 0.06, rate: 0.003, orbit: 6, keepHeight: true, note: "a little kid moos right at one" },
  ],
  3: [
    { f: A(3) - 3, box: (f) => bx([shapeAt(f)[0], 0.5, shapeAt(f)[2]], 1.8, 1.0, 0.1), az: 0, lens: N, cam: shapeCam, keepHeight: true, note: "that night, something slips under the thorn fence" },
    { f: F.and_2 - 4, box: bx([GAP[0] + 0.05, 0.38, GAP[2]], 0.8, 0.55, 0.2), az: 0, lens: P, cam: ringCam, keepHeight: true, note: "the gap under the fence, a fallen cowbell in it: one of the neighbour's cows is gone" },
    { f: F.then_2 - 4, box: (f) => bx([creepAt(Math.min(f, F.freezes))[0], 0.5, creepAt(Math.min(f, F.freezes))[2]], 1.85, 1.0, 0.1), az: 0, lens: N, cam: creepCam, keepHeight: true, note: "it creeps up behind the painted herd, belly low" },
    { f: F.eye - 8, box: rumpB(C1, 1.2, 0.9), az: -8, lens: P, fill: 0.88, fillH: 0.62, rise: -0.05, lift: 0.08, rate: 0.005, p0: F.eye_2, punch: 0.008, keepHeight: true, note: "eye to eye with a cow's butt (the lion's view)" },
    { f: F.it_2 - 4, box: bx([-1.15, 0.55, -2.35], 0.6, 0.36, 0.2), az: 35, lens: TL, fill: 0.74, fillH: 0.5, rise: 0.04, lift: 0.06, rate: 0.006, keepHeight: true, note: "it stares" },
    { f: F.and_4 - 2, dur: 20, box: (f) => bx([creepAt(f)[0] + 0.3, 0.6, creepAt(f)[2]], 0.72, 0.36, 0.05), az: 0, lens: P, cam: backCam, keepHeight: true, note: "and slowly backs away into the dark" },
  ],
  4: [
    { f: A(4) - 3, box: bx([FARMER_M[0] + 0.35, 1.0, FARMER_M[2] - 0.5], 2.1, 1.85, 0.8), az: 10, lens: N, fill: 0.94, fillH: 0.78, rise: -0.25, lift: 0.04, rate: 0.005, orbit: 12, keepHeight: true, note: "by morning his whole herd is still there (he counts three)" },
    { f: F.you - 4, box: bx([LION_LIE[0], 0.5, LION_LIE[2]], 2.35, 1.1, 0.1), az: 0, lens: W, cam: revealCam, keepHeight: true, note: "You see, the thief was a lion" },
    { f: F.and_5 - 4, box: (f) => bx([stalkDay(f)[0], 0.55, stalkDay(f)[2]], 2.6, 1.0, 0.1), az: 0, lens: W, cam: stalkCam, keepHeight: true, note: "lions hunt by surprise" },
  ],
  5: [
    { f: A(5) - 3, box: bx([MX, 1.0, 0], 1.4, 2.4, 0.05), az: 0, lens: N, cam: mapCam, keepHeight: true, note: "the moment they think they've been spotted, they give up" },
  ],
  6: [
    { f: A(6) - 3, box: bx([KX - 0.15, 1.05, -0.8], 2.4, 1.9, 0.6), az: -6, lens: N, fill: 0.94, fillH: 0.76, rise: -0.15, lift: 0.04, rate: 0.003, keepHeight: true, note: "like sneaking a cookie" },
    { f: F.freezing - 8, dur: 20, box: bx([KX - 0.75, 1.05, -0.9], 1.0, 0.9, 0.5), az: -10, lens: P, fill: 0.92, fillH: 0.7, rise: 0.0, lift: 0.08, rate: 0.004, keepHeight: true, note: "the hand in the jar" },
    { f: F.mom - 8, dur: 18, box: bx([KX - 0.12, 1.12, -0.75], 2.1, 1.4, 0.5), az: -4, lens: N, fill: 0.94, fillH: 0.74, rise: -0.05, lift: 0.06, rate: 0.003, keepHeight: true, note: "freezing the second Mom turns around" },
  ],
  7: [
    { f: A(7) - 3, box: bx([C1[0] - 0.4, 1.1, C1[2]], 1.4, 1.15, 0.3), az: -4, lens: P, fill: 0.92, fillH: 0.72, rise: 0.0, lift: 0.08, rate: 0.004, keepHeight: true, note: "and these eyes never blink (the real ones do)" },
  ],
  8: [
    { f: A(8) - 3, box: (f) => bx([sneakAt(f)[0], 1.0, sneakAt(f)[2]], 1.1, 1.95, 0.3), az: 0, lens: N, cam: sneakCam, keepHeight: true, note: "the next night the neighbour sneaks over with a paintbrush" },
  ],
  9: [
    { f: A(9) - 3, box: bx([NEIGH_M[0], 1.0, 0.75], 2.2, 1.95, 0.5), az: 4, lens: N, fill: 0.97, fillH: 0.82, rise: -0.25, lift: 0.04, rate: 0.006, orbit: 14, keepHeight: true, note: "by morning his cows have the worst eyes ever (he's proud)" },
    { f: F.one_3 - 6, box: rumpB(NPAINT[0].p, 1.3, 1.0), az: 0, lens: P, fill: 0.9, fillH: 0.66, rise: 0.0, lift: 0.08, rate: 0.005, keepHeight: true, note: "one cross-eyed" },
    { f: F.one_4 - 6, dur: 16, box: rumpB(NPAINT[1].p, 1.3, 1.0), az: 0, lens: P, fill: 0.9, fillH: 0.66, rise: 0.0, lift: 0.08, rate: 0.005, keepHeight: true, note: "one winking" },
    { f: F.and_8 - 6, box: bx([LION_SIT[0], 0.82, LION_SIT[2]], 1.6, 1.75, 0.4), az: -20, lens: N, fill: 0.93, fillH: 0.78, rise: -0.25, lift: 0.06, rate: 0.003, orbit: 6, keepHeight: true, note: "the lion just sits there, staring, totally confused (payoff on a medium)" },
    { f: F.so_3 - 4, box: bx([C1[0] + 0.3, 0.98, C1[2] + 0.1], 1.95, 1.5, 0.5), az: 12, lens: N, cam: (f) => intoLoop(f), keepHeight: true, note: "the farmer at his cow again: would you? (loop: framed as frame 0)" },
  ],
  10: [
    { f: TOTAL + 50, box: bx([C1[0] + 0.3, 0.98, C1[2] + 0.1], 1.95, 1.5, 0.5), az: 12, lens: N, fill: 0.95, fillH: 0.76, rise: -0.06, lift: 0.08, rate: 0, keepHeight: true, note: "cover" },
  ],
};
/** frame 0's camera (the loop's last frames land on it); a slow push toward it during L20 */
let loopC: Cam | null = null;
const loopCam = (): Cam => { if (!loopC) loopC = run(1, SETUPS[1], 0); return loopC; };
/** L20: start pulled back and swung to the side, push and swing into frame 0's framing, landing on it on the last frame */
const intoLoop = (f: number): Cam => {
  const c = loopCam(), u = glide((f - (F.so_3 - 4)) / (TOTAL - (F.so_3 - 4))), k = 1.2 - 0.2 * u, a = (1 - u) * 0.3;
  const dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2], x2 = dx * Math.cos(a) + dz * Math.sin(a), z2 = -dx * Math.sin(a) + dz * Math.cos(a);
  return { pos: [c.look[0] + x2 * k, c.look[1] + (c.pos[1] - c.look[1]) * k, c.look[2] + z2 * k], look: c.look, fov: c.fov, roll: 0 };
};

/** draft 2 (the owner: "too lazy"): every fitted setup pushes in at least 0.4 % a frame and swings 9 degrees unless set */
const rateOf = (s: Setup) => Math.max(s.rate ?? 0.005, 0.0045);
const orbitOf = (s: Setup) => s.orbit ?? (Math.round(s.f) % 2 ? 12 : -12);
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
    const kEnd = pushK(end, s.f, rateOf(s)) * (s.p0 !== undefined && s.punch ? pushK(end, s.p0, 0, s.punch, 30) : 1);
    const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: (s.fill ?? 0.6) * kEnd * (orbitOf(s) ? 0.97 : 1), fillH: (s.fillH ?? 0.58) * kEnd, lift, rise });
    fc = { pos: r.pos, look: r.look, c0: b0.c };
    fitCache.set(s, fc);
  }
  const b = boxAt(s, f), off: V3 = [b.c[0] - fc.c0[0], b.c[1] - fc.c0[1], b.c[2] - fc.c0[2]];
  const k = pushK(f, s.f, rateOf(s)) * (s.p0 !== undefined && s.punch ? pushK(f, s.p0, 0, s.punch, 30) : 1);
  const look = add(fc.look, off), pos0 = add(fc.pos, off);
  let px = pos0[0] - look[0], pz = pos0[2] - look[2];
  const orb = orbitOf(s);
  if (orb) {
    const u = clamp01((f - s.f) / Math.max(30, end - s.f)), a = ((orb * Math.PI) / 180) * (u - 0.5);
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
const KICKS: [number, number][] = [[T(HEAVE1), 0.5], [T(FREEZE), 0.4], [T(MUM_TURN + 4), 0.4]];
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
