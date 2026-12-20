// Timeline of "Why He Never Puts a Wet Phone in Rice". Places (far apart on the map, all in metres):
//   KITCHEN (origin)  the friends' kitchen, one continuous room: the counter along the back wall under the open window
//                     (a deep sill where the hero's phone stands, the backyard pool seen outside), the giant RICE 10 KG
//                     sack on the counter, the red fridge with the INTERVIEW 9 AM!! note, the wall clock, the kitchen
//                     table with two chairs under a pendant lamp. Seen in the afternoon (party), at night (lamp), the
//                     next morning, and that night again.
//   POOL    (x 300)   the backyard party: the pool (turquoise water, white coping), the deck, loungers, a snack table,
//                     string lights, a palm, the fence and the back of the house. Frame 1 and the loop; the sneaker of
//                     the sand analogy sits on the near deck.
//   MACRO   (x -300)  the phone's charging port, giant: the phone lying on a wooden table, rice grains as big as fists
//                     (heaped round it in L7; on the bare table in L11 and L14)
//   CUT     (x -600)  the explainer card: the phone cut open (L13)
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS by subject width.
// LOOP: the last frames are framed exactly as frame 0 (the two friends at the pool edge, the phones leaving their hands).
import { TOTAL, SEG, F, ENJOY_Q } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F, ENJOY_Q };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const ramp = (f: number, a: number, b: number) => smooth((f - a) / Math.max(1, b - a));
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------- people: head-centre heights (m), standing ----------------
export const HY = { hero: 1.47, buddy: 1.4, guest: 1.43 };

// ---------------- KITCHEN ----------------
export const KIT = { x0: -3.6, x1: 3.6, zb: -2.6, zf: 6.0, h: 2.7 };
export const COUNTER = { x0: -3.5, x1: -0.1, z0: -2.6, z1: -1.98, top: 0.92 };
export const WINDOW = { x: -1.75, y: 1.68, w: 1.2, h: 1.0 };
/** the deep sill under the window (top surface) */
export const SILL = { x0: -2.5, x1: -1.0, z0: KIT.zb, z1: KIT.zb + 0.26, y: WINDOW.y - WINDOW.h / 2 + 0.03 };
/** the hero's phone standing on the sill, port down, leaning on the right jamb */
export const PH_SILL: V3 = [-1.27, SILL.y, KIT.zb + 0.13];
export const PH_H = 0.16;
/** the giant rice sack on the counter (base centre) and its mouth */
export const BAG: V3 = [-0.62, COUNTER.top, -2.24];
export const BAG_H = 0.56;
export const BAG_MOUTH: V3 = [BAG[0], BAG[1] + BAG_H, BAG[2] + 0.02];
export const FR = { x0: 0.25, x1: 1.25, z0: -2.55, z1: -1.92, h: 1.95 };
export const NOTE: V3 = [0.92, 1.46, FR.z1 + 0.012];
export const CLOCK: V3 = [2.05, 2.0, KIT.zb + 0.05];
export const TABLE = { c: [1.05, 0, 0.45] as V3, w: 1.5, d: 0.85, top: 0.76 };
export const SEAT_B: V3 = [1.0, 0, -0.18];             // the buddy's seat behind the table (he faces the lens)
export const LAMP: V3 = [1.05, KIT.h - 0.75, 0.45];
// cast marks
export const HERO_W: V3 = [-0.78, 0, -1.7];            // by the window (L2)
export const HERO_T: V3 = [1.95, 0, 0.0];              // beside the table (L16)
export const BUD_F: V3 = [1.72, 0, -1.48];             // by the fridge, dripping (L3)
export const BUD_C: V3 = [0.04, 0, -1.9];              // at the counter beside the sack (L4, L8)
export const BUD_Q: V3 = [0.42, 0, -1.18];             // the quote (L5)
export const HERO_Q: V3 = [-1.55, 0, -1.78];           // the hero in the back by the window during the quote
export const GUESTS_K: V3[] = [[-1.42, 0, -1.6], [0.75, 0, -1.35], [-2.35, 0, -1.25], [1.6, 0, -1.05], [-3.0, 0, -0.55], [2.6, 0, -0.75], [-1.9, 0, -0.35], [1.05, 0, -0.3]];
/** L3: the buddy walks in dripping from the hallway door to the fridge */
export const DOOR_K: V3 = [2.95, 0, -2.05];
export const walkF = (f: number): V3 => lerp3(DOOR_K, BUD_F, ramp(f, SEG[2] - 8, SEG[2] + 26));
export const POURER = 0;

// ---------------- POOL ----------------
export const PX = 300;
export const POOL = { c: [PX, 0, 0] as V3, w: 6.0, d: 3.6, water: -0.16 };
/** the two at the far edge of the pool, facing the lens across the water */
export const HERO_P: V3 = [PX - 0.5, 0, -2.18], BUD_P: V3 = [PX + 0.52, 0, -2.18];
export const GUEST_P: V3 = [PX - 1.45, 0, -2.3];
/** the party behind them on the back deck (dancing, cups in hand) */
export const PARTY_P: V3[] = [[PX - 3.2, 0, -4.2], [PX - 1.9, 0, -4.9], [PX - 0.6, 0, -4.4], [PX + 0.9, 0, -5.0], [PX + 2.0, 0, -4.3], [PX + 3.3, 0, -4.8], [PX - 2.6, 0, -3.3], [PX + 2.8, 0, -3.4]];
export const DOOR_P: V3 = [PX + 2.6, 0, -5.1];        // the back door the buddy sprints to
export const SHOE: V3 = [PX + 2.1, 0, 2.45];          // the buddy with a wet sneaker and a sand bucket on the near deck (L14b)
/** where each phone leaves its owner's hand (L1 / the loop) */
export const DROP: V3[] = [[HERO_P[0] + 0.24, 1.18, HERO_P[2] + 0.12], [BUD_P[0] - 0.22, 1.2, BUD_P[2] + 0.12]];
/** a phone falling into the pool: dt frames after release -> position, spin; under water after ~13 frames */
export const fallAt = (i: number, dt: number): { p: V3; rot: number; under: boolean } => {
  const s = Math.max(0, dt) / FPS, d = DROP[i], y = d[1] - 4.9 * s * s, z = d[2] + 0.9 * s, x = d[0] + (i ? -0.15 : 0.12) * s;
  return { p: [x, Math.max(POOL.water - 0.1, y), z], rot: (i ? -1 : 1) * (0.4 + 9 * s), under: y < POOL.water };
};
/** frame 0 shows the phones 4 frames after they left the hands; the loop releases them 4 frames before the end */
export const REL0 = -4, REL1 = TOTAL - 4;
export const splashT = (dt: number) => clamp01((dt - 12) / 26);
/** L1b: the buddy sprints from the pool edge to the back door */
export const runAt = (f: number): V3 => lerp3([BUD_P[0] + 0.3, 0, BUD_P[2] - 0.3], DOOR_P, ramp(f, F.and - 2, F.the + 6));

// ---------------- MACRO / CUT ----------------
export const MX = -300, CX = -600;
/** the giant phone lying on the table, its port end facing +z at z = 0 */
export const MPH = { w: 1.25, t: 0.13, l: 2.6 };
export const PORT: V3 = [MX, MPH.t / 2, 0.0];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold" | "lamp" | "evening";
export type Where = "KITCHEN" | "POOL" | "MACRO" | "CUT";
export type ShotDef = { id: number; a: number; b: number; light: Light; at: Where; sunAz?: number; sunEl?: number };
const seg = (i: number) => SEG[i] - 3;
export const GRAIN_OUT0 = F.and_6 + 8;               // the MACRO shot of the grain rolling out
export const STARCH0 = F.into_3 - 18;                // the MACRO shot of the starch going in
const T0: [number, Light, Where, number, number][] = [
  [0, "day", "POOL", 58, 40],                 // 1  L1: the phones fall into the pool; he fishes his out; no rice, thanks
  [seg(1), "day", "KITCHEN", 60, 38],         // 2  L2: taps it on his palm, stands it on the sill by the open window
  [seg(2), "day", "KITCHEN", 60, 38],         // 3  L3-L6: the buddy dripping, the note, the sack, the shake, "Enjoy..", the party
  [seg(6), "day", "MACRO", 50, 45],           // 4  L7: three grains slide into the port
  [seg(7), "night", "KITCHEN", 60, 36],       // 5  L8-L9: midnight, two, four; the window phone in the night breeze (KC)
  [seg(9), "day", "KITCHEN", 62, 30],         // 6  L10-L11a: 8:55, plugs it in, nothing; bangs it on the table
  [GRAIN_OUT0, "day", "MACRO", 50, 45],       // 7  L11b: a grain of rice rolls out of the port
  [seg(11), "day", "KITCHEN", 62, 30],        // 8  L12: by the window, the screen lights up: "Good morning!"
  [seg(12), "day", "CUT", 50, 60],            // 9  L13: the explainer: the water is inside, the rice can't reach it
  [STARCH0, "day", "MACRO", 50, 45],          // 10 L14a: starch and grains into the port
  [F.like_2 - 3, "day", "POOL", 58, 40],      // 11 L14b: drying your shoes by filling them with sand
  [seg(14), "day", "KITCHEN", 62, 34],        // 12 L15-L16: air and time; nine sharp, the interview on his friend's phone
  [seg(16), "night", "KITCHEN", 60, 36],      // 13 L17: that night, rice for dinner
  [seg(17), "day", "POOL", 58, 40],           // 14 L18: the selfie at the pool edge; the loop
];
export const SHOTS: ShotDef[] = T0.map(([a, light, at, sunAz, sunEl], i) => ({ id: i + 1, a, b: i + 1 < T0.length ? T0[i + 1][0] : TOTAL, light, at, sunAz, sunEl }));
SHOTS.push({ id: SHOTS.length + 1, a: TOTAL + 50, b: TOTAL + 200, light: "day", at: "POOL", sunAz: 58, sunEl: 40 }); // cover still
export const COVER_ID = SHOTS.length;
/** crossfade lengths (frames) at each change of place or light (slow: motion_check reads 6-8 f fades as cuts) */
export const XFADE: Record<number, number> = {};
SHOTS.slice(1, -1).forEach((s, i) => { if (s.at !== SHOTS[i].at || s.light !== SHOTS[i].light) XFADE[s.id] = 12; });
XFADE[2] = 14; XFADE[5] = 16; XFADE[13] = 16;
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
export const COVER_F = TOTAL + 100, COVER_STAGE = 6;

// ---------------- story timing ----------------
/** L2: the tap on the palm (a 0..1 tap pulse, ~3 taps a second while tapping) */
export const TAP0 = F.taps - 4, TAP1 = F.and_2 - 2;
export const tapK = (f: number) => (f >= TAP0 && f < TAP1 ? Math.max(0, Math.sin(((f - TAP0) / 10) * Math.PI * 2)) : 0);
/** L2: the phone is on the sill from this frame (he lets go) */
export const ON_SILL = F.it_2 + 2;
/** L4: the phone drops into the sack; the shaking */
export const DUMP = F.phone_3 + 4;
export const SHAKE0 = F.shakes - 4, SHAKE1 = F.enjoy - 2;
export const shakeK = (f: number) => (f >= SHAKE0 && f < SHAKE1 ? Math.sin((f - SHAKE0) * 1.1) * Math.min(1, (f - SHAKE0) / 4, (SHAKE1 - f) / 4) : 0);
/** L6: the guest tips another bag in */
export const POUR0 = F.tips - 6, POUR1 = F.nobody - 2;
/** L7: when each of the three grains slides into the port (frames) */
export const GRAIN_IN = [F.three + 2, F.grains + 4, F.straight + 4];
/** L8: the buddy digs the phone out (0..1) in each of the three visits */
export const DIG = [F.digs - 2, F.again - 6, F.again_2 - 6];
/** L9: KC peeks over the sill from outside (cameo, ~1.3 s) */
export const KC0 = F.just_2 - 2, KC1 = F.catching + 10;
/** L10: plugs the cable in */
export const PLUG = F.plugs + 6;
/** L11: the bang on the table */
export const BANG = F.table - 2;
/** L11b: the grain pops out of the port and rolls toward the lens */
export const ROLL0 = F.and_6 + 14;
/** L12: the window phone lights up */
export const LIGHTS_UP = F.lights;
/** L14a: the starch dust drifts into the port */
export const DUST0 = STARCH0 + 4;
/** L14b: the sand pours into the shoe */
export const SAND0 = F.filling - 6;
/** L16: the interview call */
export const CALL0 = F.the_14 - 4;
/** L17: spoonfuls (0..1 lift) */
export const scoopK = (f: number) => (f >= F.eats - 4 ? Math.max(0, Math.sin(((f - F.eats + 4) / 18) * Math.PI)) : 0);
/** the wall clock (hours, 0..24) */
export const clockAt = (id: number, f: number): number => {
  if (id === 2 || id === 3) return 16.25 + (f / FPS) / 3600;
  if (id === 5) {
    if (f < F.he_5) return 23.83 + 0.17 * ramp(f, A(5), F.midnight + 6);
    if (f < F.again) return 24 + 2 * ramp(f, F.at_3 - 8, F.two + 4);
    if (f < F.again_2) return 26 + 2 * ramp(f, F.at_4 - 8, F.four + 4);
    return 28.4;
  }
  if (id === 6) return 8 + 55 / 60 + (f - A(6)) / FPS / 3600 * 60;
  if (id === 8) return 8.97;
  if (id === 12) return 8.97 + 0.03 * ramp(f, F.at_5, F.sharp + 2);
  if (id === 13) return 20.6;
  return 16.3;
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
/** frame 1: the two friends at the pool edge, waist up, hands and phones in frame */
const FRAME1: Box = { c: [PX + 0.01, 1.2, HERO_P[2] + 0.12], w: 1.75, h: 1.0, d: 0.5 };
const sillB = (w = 0.42, h = 0.4): Box => bx([PH_SILL[0] - 0.05 * w / 0.42, PH_SILL[1] + 0.09 + 0.05 * (w - 0.3), PH_SILL[2] + 0.02], w, h, 0.2);
const clockB = bx([CLOCK[0], CLOCK[1], CLOCK[2] + 0.05], 0.5, 0.5, 0.1);
/** the seated buddy at the table, waist up */
const seatB = (w = 1.15, h = 1.0, dx = 0): Box => bx([SEAT_B[0] + dx, 1.02, SEAT_B[2] + 0.2], w, h, 0.5);

/** MACRO: low on the table, the port end of the giant phone */
const portCam = (f: number, a: number, b: number, from: V3, to: V3): Cam => {
  const u = glide((f - a) / Math.max(1, b - a));
  return { pos: lerp3(from, to, u), look: [MX, 0.07, -0.05], fov: N, roll: 0.02 - 0.03 * u };
};
/** L11b: low on the table, following the grain as it rolls out toward the lens */
const grainCam = (f: number): Cam => { const u = glide((f - A(7)) / (B(7) - A(7))), r = clamp01((f - ROLL0) / 30); return { pos: [MX - 0.32 + 0.3 * u, 0.32 - 0.12 * u, 1.8 - 0.35 * u], look: [MX + 0.02, 0.06, 0.0 + 0.4 * r], fov: N, roll: 0.03 - 0.05 * u }; };
/** CUT: straight onto the card, slowly pushing in */
const cutCam = (f: number): Cam => { const u = clamp01((f - A(9)) / (B(9) - A(9))); return { pos: [CX + 0.5 - 0.9 * u, 1.0 + 0.25 * Math.sin(u * 3), 5.0 - 1.3 * u], look: [CX + 0.1 - 0.2 * u, 1.0, 0], fov: N, roll: 0.05 - 0.1 * u }; };
/** L1b: tracking the buddy's sprint while the hero holds his dripping phone up */
const runCam = (f: number): Cam => { const u = glide((f - (F.and - 4)) / 44); return { pos: [HERO_P[0] + 0.2 + 0.15 * u, 1.3, HERO_P[2] + 3.3 - 0.2 * u], look: [HERO_P[0] + 0.25 + 0.2 * u, 1.05, HERO_P[2] - 0.4 - 0.3 * u], fov: N, roll: 0 }; };
/** L14b: low on the deck beside the sneaker */

export const SETUPS: Record<number, Setup[]> = {
  1: [
    { f: 0, box: FRAME1, az: 0, lens: N, fill: 0.95, fillH: 0.78, rise: -0.18, lift: 0.0, rate: 0.004, orbit: 6, keepHeight: true, note: "frame 1: two shocked faces, both phones tumbling out of their hands" },
    { f: 9, dur: 14, box: bx([PX + 0.01, 0.25, -1.8], 1.4, 0.95, 0.4), az: 0, lens: N, fill: 0.95, fillH: 0.78, rise: 0.35, lift: 0.0, rate: 0.005, orbit: -8, keepHeight: true, note: "SPLASH: the phones hit the pool" },
    { f: F.and - 4, box: bx([HERO_P[0] + 0.1, 1.1, HERO_P[2]], 0.9, 1.5, 0.4), az: 0, lens: N, cam: runCam, keepHeight: true, note: "he fishes his out dripping; the buddy sprints for the house" },
    { f: F.near - 10, dur: 14, box: bx([(HERO_P[0] + GUEST_P[0]) / 2 + 0.05, 1.22, HERO_P[2]], 1.6, 1.25, 0.4), az: -10, lens: N, fill: 0.94, fillH: 0.74, rise: -0.04, lift: 0.08, rate: 0.004, keepHeight: true, note: "a guest offers him the rice bowl: no thanks" },
  ],
  2: [
    { f: A(2) - 3, box: bx([HERO_W[0] + 0.02, 0.98, HERO_W[2] + 0.1], 0.48, 0.5, 0.3), az: 6, lens: P, fill: 0.9, fillH: 0.74, rise: 0.16, lift: 0.0, rate: 0.005, orbit: 10, blur: 6, keepHeight: true, note: "he taps it on his palm, port facing down (hands CU)" },
    { f: F.and_2 - 6, dur: 16, box: bx([(HERO_W[0] + PH_SILL[0]) / 2, 1.3, -2.05], 1.25, 1.15, 0.6), az: -28, lens: N, fill: 0.94, fillH: 0.78, rise: 0.0, lift: 0.04, rate: 0.004, orbit: 8, keepHeight: true, note: "stands it on the sill" },
    { f: F.open - 6, dur: 20, box: sillB(0.4, 0.46), az: -14, lens: P, fill: 0.9, fillH: 0.7, rise: 0.04, lift: 0.04, rate: 0.006, keepHeight: true, note: "by the open window (the curtain in the breeze)" },
  ],
  3: [
    { f: A(3) - 3, box: bust(BUD_F, HY.buddy, 1.05, 1.15, -0.15), az: -6, lens: P, fill: 0.92, fillH: 0.74, rise: -0.04, lift: 0.08, rate: 0.004, keepHeight: true, note: "his buddy's phone drowned too (dripping by the fridge)" },
    { f: F.and_3 - 6, dur: 14, box: bx(NOTE, 0.42, 0.42, 0.1), az: -4, lens: P, fill: 0.84, fillH: 0.62, rise: 0.02, lift: 0.02, rate: 0.005, keepHeight: true, note: "INTERVIEW 9 AM!!" },
    { f: F.so - 4, box: bx([(BUD_C[0] + BAG[0]) / 2, 1.22, -1.95], 1.35, 1.3, 0.6), az: 10, lens: N, fill: 0.94, fillH: 0.76, rise: -0.05, lift: 0.06, rate: 0.004, orbit: 10, keepHeight: true, note: "dumps his phone into a giant bag of rice" },
    { f: F.bag - 8, dur: 12, box: bx([BAG[0], BAG[1] + 0.3, BAG[2]], 0.75, 0.75, 0.4), az: 4, lens: P, fill: 0.88, fillH: 0.66, rise: 0.05, lift: 0.04, rate: 0.006, keepHeight: true, note: "the giant bag: RICE 10 KG" },
    { f: F.and_4 - 4, dur: 10, box: bx([(BUD_C[0] + BAG[0]) / 2, 1.25, -1.95], 1.25, 1.25, 0.6), az: -8, lens: N, fill: 0.93, fillH: 0.76, rise: -0.05, lift: 0.06, rate: 0.005, keepHeight: true, note: "shakes it like popcorn" },
    { f: F.enjoy - 2, box: bx([(BUD_Q[0] + HERO_Q[0]) / 2 + 0.25, 1.2, -1.45], 2.3, 1.55, 0.8), az: 8, lens: N, fill: 0.96, fillH: 0.78, rise: -0.1, lift: 0.04, rate: 0.004, keepHeight: true, note: "the buddy laughs at him: Enjoy your dead phone" },
    face(F.genius - 8, BUD_Q, HY.buddy, -6, { dur: 14, note: "genius! Rice sucks the water out!" }),
    { f: F.the_4 - 4, box: bx([-0.2, 1.15, -0.9], 4.4, 1.9, 1.6), az: 4, lens: W, fill: 0.97, fillH: 0.8, rise: 0.25, lift: 0.0, rate: 0.006, orbit: 12, keepHeight: true, note: "the whole party cheers (eight guests, balloons)" },
    { f: F.and_5 - 4, dur: 12, box: bx([(GUESTS_K[POURER][0] + BAG[0]) / 2, 1.3, -1.95], 1.25, 1.3, 0.5), az: -12, lens: N, fill: 0.93, fillH: 0.76, rise: -0.04, lift: 0.06, rate: 0.005, keepHeight: true, note: "someone tips in another bag" },
  ],
  4: [
    { f: A(4) - 3, box: bx([MX, 0.07, 0.02], 0.42, 0.14, 0.1), az: 0, lens: N, cam: (f) => portCam(f, A(4), B(4), [MX + 0.42, 0.3, 1.45], [MX + 0.1, 0.17, 0.95]), keepHeight: true, note: "three grains slide straight into his charging port" },
  ],
  5: [
    { f: A(5) - 3, box: clockB, az: -4, lens: P, fill: 0.8, fillH: 0.56, rise: 0.0, lift: 0.0, rate: 0.006, keepHeight: true, note: "midnight (the clock)" },
    { f: F.he_5 - 6, dur: 10, box: bx([(BUD_C[0] + BAG[0]) / 2, 1.22, -1.95], 1.3, 1.2, 0.6), az: 8, lens: N, fill: 0.93, fillH: 0.76, rise: -0.05, lift: 0.06, rate: 0.005, keepHeight: true, note: "he digs it out to check" },
    { f: F.at_3 - 8, dur: 8, box: clockB, az: 4, lens: P, fill: 0.8, fillH: 0.56, rate: 0.006, keepHeight: true, note: "two (the clock)" },
    { f: F.two + 6, dur: 8, box: bust(BUD_C, HY.buddy, 1.0, 1.05, -0.2), az: -10, lens: P, fill: 0.92, fillH: 0.74, rise: -0.04, lift: 0.08, rate: 0.005, keepHeight: true, note: "again" },
    { f: F.at_4 - 8, dur: 8, box: clockB, az: -6, lens: P, fill: 0.8, fillH: 0.56, rate: 0.006, keepHeight: true, note: "four (the clock)" },
    { f: F.four + 6, dur: 8, box: bx([(BUD_C[0] + BAG[0]) / 2, 1.2, -1.95], 1.3, 1.2, 0.6), az: 14, lens: N, fill: 0.93, fillH: 0.76, rise: -0.05, lift: 0.06, rate: 0.005, keepHeight: true, note: "again (half asleep)" },
    { f: F.the_5 - 4, dur: 14, box: bx([PH_SILL[0] - 0.2, PH_SILL[1] + 0.15, PH_SILL[2] + 0.03], 0.78, 0.62, 0.2), az: 6, lens: P, fill: 0.9, fillH: 0.7, rise: 0.04, lift: 0.04, rate: 0.005, keepHeight: true, note: "the window phone just sits there, catching the breeze (KC peeks in)" },
  ],
  6: [
    { f: A(6) - 3, box: clockB, az: 6, lens: P, fill: 0.8, fillH: 0.56, rate: 0.006, keepHeight: true, note: "eight fifty-five" },
    { f: F.the_7 - 4, dur: 12, box: seatB(1.2, 1.05), az: -6, lens: N, fill: 0.93, fillH: 0.76, rise: -0.05, lift: 0.06, rate: 0.005, keepHeight: true, note: "the buddy plugs his phone in: nothing" },
    { f: F.nothing - 6, dur: 10, box: seatB(0.8, 0.75, 0.1), az: -10, lens: P, fill: 0.9, fillH: 0.7, rise: 0.0, lift: 0.08, rate: 0.006, keepHeight: true, note: "Nothing." },
    { f: F.he_6 - 4, box: seatB(1.3, 1.1), az: 10, lens: N, fill: 0.94, fillH: 0.78, rise: -0.05, lift: 0.04, rate: 0.004, keepHeight: true, note: "he bangs it on the table" },
  ],
  7: [
    { f: A(7) - 3, box: (f) => bx([MX + 0.03, 0.07, 0.02 + 0.5 * clamp01((f - ROLL0) / 60)], 0.36, 0.14, 0.1), az: 0, lens: N, cam: grainCam, keepHeight: true, note: "a single grain of rice rolls out of the port" },
  ],
  8: [
    { f: A(8) - 3, box: sillB(0.42, 0.46), az: -10, lens: P, fill: 0.9, fillH: 0.7, rise: 0.06, lift: 0.04, rate: 0.006, keepHeight: true, note: "then by the window, a screen lights up" },
    { f: F.lights - 6, dur: 12, box: bx([PH_SILL[0], PH_SILL[1] + 0.085, PH_SILL[2]], 0.13, 0.19, 0.05), az: 2, lens: P, fill: 0.86, fillH: 0.66, rise: 0.02, lift: 0.0, rate: 0.006, keepHeight: true, note: "Good morning!" },
  ],
  9: [
    { f: A(9) - 3, box: bx([CX, 1.0, 0], 1.4, 2.4, 0.05), az: 0, lens: N, cam: cutCam, keepHeight: true, note: "the explainer: water hiding inside, the rice can't reach it" },
  ],
  10: [
    { f: A(10) - 3, box: bx([MX, 0.07, 0.02], 0.42, 0.14, 0.1), az: 0, lens: N, cam: (f) => portCam(f, A(10), B(10), [MX + 0.25, 0.28, 1.3], [MX + 0.06, 0.18, 0.95]), keepHeight: true, note: "it just drops starch and grains into the port" },
  ],
  11: [
    { f: A(11) - 3, box: bust(SHOE, HY.buddy, 1.0, 1.05), az: -8, lens: P, fill: 0.92, fillH: 0.76, rise: -0.04, lift: 0.06, rate: 0.006, orbit: 12, keepHeight: true, note: "like drying your shoes by filling them with sand (the buddy tries it)" },
  ],
  12: [
    { f: A(12) - 3, box: bx([PH_SILL[0] - 0.02, PH_SILL[1] + 0.1, PH_SILL[2]], 0.22, 0.28, 0.05), az: 12, lens: P, fill: 0.9, fillH: 0.7, rise: 0.05, lift: 0.04, rate: 0.006, orbit: -10, keepHeight: true, note: "air and time do the real drying (breeze, vapour)" },
    { f: F.at_5 - 8, dur: 10, box: clockB, az: -6, lens: P, fill: 0.8, fillH: 0.56, rate: 0.006, keepHeight: true, note: "nine sharp" },
    { f: F.the_14 - 4, dur: 10, box: seatB(1.25, 1.05, 0.05), az: -8, lens: N, fill: 0.94, fillH: 0.78, rise: -0.05, lift: 0.06, rate: 0.005, keepHeight: true, note: "the buddy takes his interview on the hero's phone" },
    { f: F.his_8 - 10, dur: 14, box: bx([(SEAT_B[0] + HERO_T[0]) / 2 + 0.05, 1.15, -0.1], 1.7, 1.3, 0.6), az: 6, lens: N, fill: 0.95, fillH: 0.78, rise: -0.05, lift: 0.06, rate: 0.004, keepHeight: true, note: "on his friend's phone (the hero beside him)" },
  ],
  13: [
    { f: A(13) - 3, box: seatB(1.3, 1.1), az: 8, lens: N, fill: 0.94, fillH: 0.78, rise: -0.05, lift: 0.06, rate: 0.004, keepHeight: true, note: "that night, he eats the evidence" },
    { f: F.rice_6 - 8, dur: 12, box: bx([SEAT_B[0], 1.32, SEAT_B[2] + 0.2], 0.7, 0.7, 0.3), az: -6, lens: P, fill: 0.9, fillH: 0.66, rise: 0.02, lift: 0.1, rate: 0.006, keepHeight: true, note: "rice for dinner (payoff on a close shot)" },
  ],
  14: [
    { f: A(14) - 3, box: FRAME1, az: 0, lens: N, cam: (f) => intoLoop(f), keepHeight: true, note: "the selfie at the pool edge; would you? (loop: framed as frame 0)" },
  ],
  15: [
    { f: TOTAL + 50, box: FRAME1, az: 0, lens: N, fill: 0.95, fillH: 0.78, rise: -0.18, lift: 0.0, rate: 0, keepHeight: true, note: "cover" },
  ],
};
/** frame 0's camera (the loop's last frames land on it) */
let loopC: Cam | null = null;
const loopCam = (): Cam => { if (!loopC) loopC = run(1, SETUPS[1], 0); return loopC; };
/** L18: start closer and swung to the side, glide out and round into frame 0's framing, landing on it on the last frame */
const intoLoop = (f: number): Cam => {
  const c = loopCam(), u = glide((f - (A(14) - 3)) / (TOTAL - (A(14) - 3))), k = 0.92 + 0.08 * u, a = (1 - u) * -0.2;
  const dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2], x2 = dx * Math.cos(a) + dz * Math.sin(a), z2 = -dx * Math.sin(a) + dz * Math.cos(a);
  return { pos: [c.look[0] + x2 * k, c.look[1] + (c.pos[1] - c.look[1]) * k + 0.08 * (1 - u), c.look[2] + z2 * k], look: [c.look[0], c.look[1] + 0.06 * (1 - u), c.look[2]], fov: c.fov, roll: 0 };
};

/** every fitted setup pushes in at least 0.45 % a frame and swings 12 degrees unless set (eyecows draft 2: "too lazy") */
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
const KICKS: [number, number][] = [[T(12), 0.45], [T(DUMP + 2), 0.35], [T(BANG + 2), 0.55]];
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
void TL;
