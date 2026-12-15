// Timeline of "How to Keep a Human Alive" (what-if, FICTION; "you" are the keeper). Places:
//   BENCH (origin)  the keeper's workbench in a bright mint room: one small planet on a brass stand, a human at its north
//                   pole, the heat lamp labelled SUN at the upper left, the cardboard box he came in, a round window on
//                   space, a shelf with jars. The planet is the set: every step changes it (planet.ts), so one place
//                   carries L1-L14 (bare rock, sky, hot / cold, night sweep, sea, rain, forest, cut open, Moon).
//   SHELF (x 300)   the collection: an open rack of planets with name plates, the finished Earth in the tall middle bay;
//                   the glass dome comes down over it; the keeper's face behind it.
// Lines: L1 hardest pet (frame 1: the hand lowers him onto a bare rock by his hair, cheeks puffed) | L2 he turns blue and
// gives you a look | L3 AIR can: the sky | L4 one side roasts, the other freezes | L5 a flick: it spins, night sweeps over
// | L6 the WATER jug: the ocean | L7 a sip, the spit | L8 the sun lifts the water, the salt stays, rain | L9 SEEDS: the
// forest, an apple (KC behind a tree with his chai) | L10 the SUN blasts him; the IRON ball melts in the middle: the field
// | L11 dark; the Moon on a string | L12 everything, but he sighs | L13 a second human: they argue | L14 EARTH | L15 the
// collection, the wave | L16 the dome, the best shelf, the rule | L17 ANYONE THERE? shh; another rock -> loops into L1.
import { TOTAL, SEG, F } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
/** pop: 0 -> 1 with a small overshoot */
export const pop = (u: number) => { const x = clamp01(u); return x < 0.65 ? 1.1 * smooth(x / 0.65) : 1.1 - 0.1 * smooth((x - 0.65) / 0.35); };
export const lineAt = (f: number) => { let i = 0; while (i + 1 < SEG.length && f >= SEG[i + 1] - 3) i++; return i; };

// ---------------- BENCH (units: the planet's radius is 1.5) ----------------
export const R = 1.5;
export const P: V3 = [0, 2.9, 0];
/** the north pole: where the human stands */
export const T = P[1] + R;
/** the sky shell: a bubble a little above the planet's centre, tall enough for a human */
export const SHELL = 2.52, SHELL_Y = 0.42;
/** human scale on the planet, eye line and crown above his feet */
export const HS = 0.78;
export const CROWN = 1.64 * HS;
/** sizes that were laid out for a 0.62 human scale by this much */
export const U = HS / 0.62;
export const MOON: V3 = [1.42, 6.2, -0.3], MOON_R = 0.44;
/** the SUN lamp's bulb */
export const LAMP: V3 = [-2.35, 8.1, -0.5];
export const BOXP: V3 = [2.15, 0, -1.7];
/** where he kneels at the shore (polar angle toward the camera) and the two spots of the pair */
export const SHORE_PHI = 0.3;
export const PAIR: [number, number] = [-0.37, 0.38];
export const KC_PHI = 0.42, KC_AZ = 1.95;

// ---------------- SHELF (x 300) ----------------
export const SX = 300, SS = 0.3;
/** the middle board's top; the planet group sits on it scaled by SS */
export const BOARD = 2.36;
export const EARTH_AT: V3 = [SX, BOARD + 0.1, 0];
export const sh = (p: V3): V3 => [EARTH_AT[0] + p[0] * SS, EARTH_AT[1] + p[1] * SS, EARTH_AT[2] + p[2] * SS];
export const ST = sh([0, T, 0])[1];
export const DOME = { r: 0.94, h: 1.35, top: 2.55 };
/** the keeper stands behind the rack: the card is 1400 x 3500, so his coat runs on below the board; top = the antennae */
const KTOP = 7.95;
export const KEEP: { at: V3; w: number; h: number } = { at: [SX, KTOP - 5.12, -2.3], w: 4.1, h: 10.24 };
/** he stretches up this much for the shh, so finger and fist clear the dome */
export const SHH_UP = 0.25;
/** the keeper's face centre: card y 600 of 3500 */
export const FACE: V3 = [SX, KTOP - (600 / 3500) * KEEP.h, KEEP.at[2]];

// ---------------- shots (place / light blocks) ----------------
export type Light = "day" | "golden" | "night" | "cold";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const ROCK0 = F.grab - 4;
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(10), light: "day", sunAz: -118, sunEl: 44 },                 // L1-L10 the build
  { id: 2, a: cut(10), b: F.light11 + 6, light: "night", sunAz: 112, sunEl: 42 },    // L11 lights out, the Moon goes up
  { id: 3, a: F.light11 + 6, b: cut(14), light: "day", sunAz: -118, sunEl: 44 },     // L11b-L14 the Moon is on; the pair; EARTH
  { id: 4, a: cut(14), b: ROCK0, light: "day", sunAz: -118, sunEl: 44 },             // L15-L17a the collection
  { id: 5, a: ROCK0, b: TOTAL, light: "day", sunAz: -118, sunEl: 44 },               // L17b another rock -> frame 1
  { id: 6, a: TOTAL + 50, b: TOTAL + 200, light: "day", sunAz: -118, sunEl: 44 },    // Shorts cover still (never in the video)
];
export const COVER_ID = 6;
/** the cover frames him a little right of centre, so the finger has room on the left */
export const COVER_X = -0.05;
export const COVER_F = TOTAL + 100;
export const XFADE: Record<number, number> = { 2: 10, 3: 12, 4: 12, 5: 10 };
export const FLASH_AT = -100;
export const placeOf = (id: number): "BENCH" | "SHELF" => (id === 4 ? "SHELF" : "BENCH");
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
/** the human being lowered by his hair: his feet's height over the pole. Frame 0 continues the last frame of the video
 *  (the same constant speed), so the loop has no jump */
export const DROP_V = 0.026, DROP_H = 0.56, LAND = 24;
export const dropAt = (f: number) => (f >= LAND ? 0 : f < 16 ? DROP_H - DROP_V * f : (DROP_H - DROP_V * 16) * (1 - smooth((f - 16) / (LAND - 16))));
/** ... and the same drop at the end of the video (f counted back from TOTAL) */
export const dropEnd = (f: number) => DROP_H + DROP_V * (TOTAL - f) + 0.012 * Math.max(0, TOTAL - 16 - f) ** 1.6;
export const RELEASE = LAND + 4;
/** L2 his skin goes blue; he breathes out when the air is there */
export const blueAt = (f: number) => (f < F.turns - 4 ? 0 : f < SEG[3] ? 0.85 * smooth((f - F.turns + 4) / 22) : 0.85 * (1 - smooth((f - SEG[3]) / 14)));
export const puffK = (f: number) => (f < SEG[3] - 2 ? 0.35 + 0.65 * smooth((f - 20) / 110) : 0);
/** L3 the can sprays, the sky inflates */
export const SPRAY: [number, number] = [F.wrap - 2, F.sky + 6];
export const AIR0 = F.air3 - 6;
/** L5 the flick */
export const FLICK = F.spin - 1;
/** L6 the pour */
export const POUR: [number, number] = [F.pour - 2, F.gone + 4];
/** L8 the droplets go up, the salt stays, the rain comes down */
export const RISE: [number, number] = [F.sun8, F.drop - 4];
export const RAIN0 = F.drop - 2, RAIN1 = SEG[8] - 4;
/** L9 the seeds */
export const SEED: [number, number] = [F.sprinkle - 2, F.seeds + 14];
export const GROW0 = F.seeds - 2;
export const KC0 = F.fresh + 4, KC1 = KC0 + 40;
/** L10: rays, then the cut-open view, the ball dropped in, melting; the shield */
export const RAYS0 = F.sun10 - 2, CUT0 = F.melt - 10, CUT1 = F.invisible - 10, BALLIN = F.melt + 14, FIELD0 = F.invisible - 8;
/** L11 the Moon comes down on its string, the click */
export const HANG0 = F.hang - 8, CLICK = F.light11;
/** L13 the second human touches down */
export const SECOND0 = SEG[12] - 4, SECOND1 = F.second + 4, ARGUE0 = F.five - 4;
/** L14 the EARTH plate */
export const SLAP = F.earth + 1;
/** L16 the dome; the tapping finger */
/** L16 the keeper leans in from the left behind the rack */
export const PEEK0 = F.best - 12;
/** ... leans out again when they ask, and back in for the shh */
export const DUCK0 = SEG[16] - 14, DUCK1 = SEG[16] - 2, UP0 = F.stay - 12;
export const SIGN: V3 = [SX + 1.66, 4.32, 0.78];
export const DOME0 = F.gets16 - 6, DOME1 = F.case + 2, FINGER0 = F.never - 4, FINGER1 = F.tap + 2;

/** the dome's height over its seat */
export const domeY = (f: number) => (f < DOME0 ? 5 : f >= DOME1 ? 0 : 5 * (1 - smooth((f - DOME0) / (DOME1 - DOME0))));

const ramp = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
export type PlanetState = {
  visible: boolean; at: V3; scale: number; lift: number; angle: number; air: number; roast: number; night: number; nightRot: number; sea: number; soil: number;
  green: number; trees: number; clouds: number; rainCloud: number; rain: number; cut: boolean; moon: number; moonOn: number; moonString: boolean; moonSwing: number; dark: number;
};
/** the spin: a burst at the flick that settles; still again for the sea, the trees and the cut (so the cards keep their
 *  footing), then a slow turn once Earth is finished */
export const angleAt = (f: number) => {
  const u = Math.max(0, f - FLICK), T1 = SEG[5] - 3 - FLICK, burst = 4 * Math.PI * (1 - (1 - clamp01(u / T1)) ** 1.7);
  return u < T1 ? burst : 0;
};
export const planetAt = (id: number, f0: number): PlanetState => {
  const f = id === COVER_ID ? F.look : f0;
  const s: PlanetState = { visible: true, at: [0, 0, 0], scale: 1, lift: 0, angle: 0, air: 0, roast: 0, night: 0, nightRot: 0, sea: 0, soil: 0, green: 0, trees: 0, clouds: 0, rainCloud: 0, rain: 0, cut: false, moon: 0, moonOn: 0, moonString: true, moonSwing: 1, dark: 0 };
  if (id === 5) { s.lift = 4.6 * (1 - smooth((f - ROCK0 - 2) / 24)) ** 1.4; return s; }
  if (id === 4) return { ...s, at: EARTH_AT, scale: SS, angle: 0.2 * Math.sin((f - A(4)) / 60), air: 1, sea: 1, soil: 1, green: 1, trees: 1, clouds: 1, moon: 1, moonOn: 1, moonString: false };
  s.air = f < AIR0 ? 0 : pop((f - AIR0) / 26);
  s.roast = ramp(f, F.one4 - 2, F.roasts + 8) * (1 - ramp(f, FLICK + 6, F.day));
  s.angle = angleAt(f);
  s.night = ramp(f, FLICK + 4, FLICK + 16) * (1 - ramp(f, SEG[5] - 12, SEG[5] - 2));
  s.nightRot = -(2 * Math.PI * Math.max(0, f - FLICK)) / 40;
  s.sea = ramp(f, POUR[0] + 8, POUR[1] + 6) * (1 - 0.1 * ramp(f, RISE[0], RISE[1]) + 0.1 * ramp(f, RAIN0, RAIN1));
  s.rainCloud = f >= RISE[0] + 14 && f < RAIN1 + 8 ? pop((f - RISE[0] - 14) / 40) * (1 - ramp(f, RAIN1 - 8, RAIN1 + 8)) : 0;
  s.rain = ramp(f, RAIN0, RAIN0 + 8) * (1 - ramp(f, RAIN1 - 12, RAIN1));
  s.soil = ramp(f, RAIN0 + 4, RAIN1 - 6);
  s.green = ramp(f, GROW0, GROW0 + 50); s.trees = clamp01((f - GROW0 - 6) / 56);
  s.clouds = clamp01((f - F.fresh) / 34);
  s.cut = id === 1 && f >= CUT0 && f < CUT1;
  s.moon = f < HANG0 ? 0 : easeOut((f - HANG0) / 22); s.moonOn = f >= CLICK ? 1 : 0; s.moonString = f < SEG[13] - 3; s.moonSwing = 1 - 0.7 * ramp(f, CLICK, CLICK + 60);
  s.dark = id === 2 ? 1 : 0; if (id === 2) { s.night = 0.75; s.nightRot = -Math.PI / 2 + 0.5; }
  // the globe rocks a little once it has trees (it never turns far enough to bring a tree in front of them)
  if (f >= SEG[8] - 3 && !s.cut) s.angle = 0.1 * Math.sin((f - SEG[8]) / 26);
  if (id === 3 && f >= SEG[13] - 3) s.angle += 0.006 * (f - SEG[13] + 3);
  return s;
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** one camera setup: frame `box` from azimuth az (deg; 0 = from +z, 90 = from +x) with `lens`; rise = lens height above the
 *  box centre (m); rate = creep per frame, punch-in at p0; orbit = degrees swung round the box over the setup */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; fillH?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number; orbit?: number;
  fixed?: { pos: V3; look: V3 };
  /** glide into this setup over `dur` frames instead of cutting */
  dur?: number;
  /** blur at infinity (px at 1080 wide) */
  blur?: number;
  note?: string;
};
const bx = (x: number, y: number, z: number, w: number, h: number, d = 0.4): Box => ({ c: [x, y, z], w, h, d });
const mb = (x: number, cy: number, w: number, h: number, d = 0.4): Box => bx(x, T + cy * U, 0, w * U, h * U, d);
/** him, head to toe / his face / the planet with him on it / planet + sky shell */
const MAN = mb(0, 0.52, 1.05, 1.08), FACEB = mb(0, 0.83, 0.4, 0.4, 0.2), PLAN = bx(0, P[1] + 0.7, 0, 3.1, 4.45, 1.2), WIDEB = bx(0, P[1] + 0.55, 0, 4.9, 5.7, 1.2);
const START = mb(0, 0.8, 1.0, 1.4);
const faceCam = (f: number, o: Partial<Setup> = {}): Setup => ({ f, box: FACEB, az: 0, lens: LENS.tele, rise: 0.02, lift: 0.16, rate: 0.002, ...o });
const manCam = (f: number, o: Partial<Setup> = {}): Setup => ({ f, box: MAN, az: 0, lens: LENS.portrait, rise: 0.06, lift: 0.16, rate: 0.002, ...o });
const planCam = (f: number, o: Partial<Setup> = {}): Setup => ({ f, box: PLAN, az: 0, lens: LENS.normal, rise: 0.5, lift: 0.14, rate: 0.002, ...o });
const wideCam = (f: number, o: Partial<Setup> = {}): Setup => ({ f, box: WIDEB, az: 0, lens: LENS.normal, fill: 0.82, rise: 0.5, lift: 0.1, rate: 0.002, ...o });
const SY = P[1] + Math.cos(SHORE_PHI) * R, SZ = Math.sin(SHORE_PHI) * R;
const SHOREM = bx(0, SY + 0.52 * U, SZ, 1.05 * U, 1.08 * U), SHOREF = bx(0, SY + 0.8 * U, SZ, 0.46 * U, 0.46 * U, 0.2);
const SEX = SX, E0 = ST;
const PAIRF = bx(SEX, E0 + 0.23, 0, 0.52, 0.42, 0.1);

export const SETUPS: Record<number, Setup[]> = {
  1: [
    // L1 frame 1: a huge purple hand lowers him by his hair onto a bare grey rock, cheeks puffed, legs dangling
    { f: 0, box: START, az: 0, lens: LENS.portrait, rise: 0.05, lift: 0.1, rate: 0.0015, note: "frame 1: lowered by the hair onto the rock" },
    wideCam(F.hardest + 8, { dur: 30, az: 8, orbit: 18, rate: 0.0024, box: bx(0.15, P[1] + 0.8, 0, 4.5, 5.8, 1.2), note: "pull back: the planet on the keeper's bench" }),
    // L2 a bare rock; he turns blue; the look
    planCam(F.bare - 12, { dur: 24, az: -6, note: "on a bare rock" }),
    faceCam(F.turns - 10, { dur: 18, p0: F.blue, punch: 0.004, note: "he turns blue" }),
    faceCam(F.gives - 4, { dur: 14, box: mb(0, 0.8, 0.56, 0.56, 0.2), az: 14, p0: F.look - 4, punch: 0.006, note: "he gives you a look" }),
    // L3 the AIR can; the sky inflates round the planet
    { f: SEG[2] - 4, box: mb(0.1, 0.7, 1.75, 1.6), az: -10, lens: LENS.normal, rate: 0.002, note: "wrap the rock in air" },
    wideCam(F.air3 - 4, { dur: 24, az: 6, orbit: 6, note: "that's the sky" }),
    // L4 he breathes; one side roasts, the other freezes
    manCam(SEG[3] - 4, { dur: 18, az: 4, note: "now he breathes" }),
    planCam(F.one4 - 8, { dur: 20, orbit: 4, rate: 0.003, note: "one side roasts, the other freezes" }),
    faceCam(F.freezes - 6, { box: mb(0, 0.72, 0.6, 0.66, 0.2), rate: 0.004, note: "half roasted, half frozen" }),
    // L5 the flick: it spins; the night half sweeps over him
    planCam(SEG[4] - 3, { az: 10, rate: 0.003, note: "give it a spin" }),
    manCam(F.day - 12, { dur: 18, az: 0, rate: 0.003, box: mb(0, 0.55, 1.4, 1.3), note: "day and night" }),
    // L6 thirsty; the jug; the rock goes under
    faceCam(SEG[5] - 3, { box: mb(0, 0.76, 0.56, 0.6, 0.2), az: -8, note: "thirsty" }),
    wideCam(F.pour - 12, { dur: 22, az: 0, box: bx(0.3, P[1] + 1.1, 0, 4.1, 5.8, 1.2), note: "you pour in water" }),
    planCam(F.most - 4, { dur: 26, az: 16, orbit: 20, rate: 0.002, note: "most of the rock is gone: the ocean" }),
    // L7 the sip and the spit
    { f: SEG[6] - 3, box: SHOREM, az: 0, lens: LENS.portrait, rise: 0.06, lift: 0.16, rate: 0.002, note: "he takes a glass" },
    { f: F.big - 6, dur: 14, box: SHOREF, az: 6, lens: LENS.tele, rise: 0.02, lift: 0.16, rate: 0.003, note: "one big sip" },
    { f: F.spits - 8, dur: 12, box: bx(0.26 * U, SY + 0.58 * U, SZ, 1.35 * U, 1.05 * U), az: -4, orbit: 16, lens: LENS.portrait, rise: 0.06, lift: 0.16, rate: 0.004, note: "spits it right out" },
    { f: F.salty - 8, dur: 14, box: SHOREF, az: 2, lens: LENS.tele, rise: 0.02, lift: 0.16, rate: 0.003, note: "too salty" },
    // L8 the sun lifts the water, leaves the salt; rain
    { f: SEG[7] - 3, box: bx(-0.45, P[1] + 1.9, 0, 4.4, 6.6, 1.2), az: 0, lens: LENS.normal, fill: 0.8, fillH: 0.72, rise: 0.2, lift: 0.06, rate: 0.002, note: "the sun lifts the water up" },
    { f: F.leave - 8, dur: 20, box: bx(0, P[1] + R * 0.86, R * 0.62, 1.5, 1.2, 0.6), az: 0, lens: LENS.portrait, rise: 0.4, lift: 0.14, rate: 0.003, note: "leaves the salt behind" },
    { f: F.drop - 8, dur: 22, box: mb(0, 0.82, 1.5, 1.75), az: -8, lens: LENS.normal, rate: 0.002, note: "drops it back down" },
    faceCam(F.rain - 12, { dur: 16, box: mb(0, 0.76, 0.62, 0.62, 0.2), rate: 0.003, note: "that's rain" }),
    // L9 his stomach; the seeds; an apple; KC behind a tree; the forest
    manCam(SEG[8] - 3, { az: 6, rate: 0.003, note: "his stomach's growling" }),
    wideCam(F.sprinkle - 10, { dur: 20, az: -4, box: bx(0.15, P[1] + 1.1, 0, 3.9, 5.6, 1.2), note: "sprinkle some seeds" }),
    manCam(F.snacks - 6, { dur: 18, az: -6, box: mb(0, 0.55, 1.2, 1.12), note: "snacks" }),
    { f: F.fresh - 2, dur: 18, box: mb(0.34, 0.5, 1.4, 1.15), az: 14, lens: LENS.portrait, rise: 0.1, lift: 0.14, rate: 0.002, note: "fresh air (KC behind a tree)" },
    planCam(F.forest - 8, { dur: 22, az: -12, note: "that's the forest" }),
    // L10 the sun blasts him; the planet cut open, the iron melts in the middle; the shield
    { f: SEG[9] - 3, box: bx(-1.1, P[1] + 3.5, 0, 3.5, 5.0, 0.8), az: 0, lens: LENS.normal, fill: 0.8, fillH: 0.72, rise: 0, lift: 0.08, rate: 0.003, note: "the sun blasts him" },
    manCam(F.blasting - 2, { dur: 16, az: -6, box: mb(-0.1, 0.55, 1.45, 1.2), note: "he ducks" }),
    planCam(CUT0, { az: 0, rise: 0.2, rate: 0.002, note: "cut open: the ball goes in" }),
    { f: F.iron - 4, dur: 20, box: bx(0, P[1], 0.05, 2.0, 2.0, 0.2), az: 0, lens: LENS.normal, rise: 0.1, lift: 0.12, rate: 0.004, note: "it melts in the middle" },
    wideCam(CUT1, { az: 0, orbit: 5, box: bx(0, P[1] + 0.8, 0, 5.4, 6.0, 1.2), rate: 0.003, note: "his invisible shield" }),
    manCam(F.shield - 2, { dur: 16, az: 8, note: "smug behind the shield" }),
  ],
  2: [
    // L11 lights out: he's scared; the Moon comes down on its string
    manCam(A(2) - 8, { az: -4, note: "scared of the dark" }),
    { f: F.hang - 10, dur: 20, box: bx(0.6, T + 1.25, 0, 2.7, 3.0), az: 0, lens: LENS.normal, rate: 0.002, note: "hang up a night light" },
  ],
  3: [
    { f: A(3) - 8, box: bx(0.6, T + 1.25, 0, 2.7, 3.0), az: 0, lens: LENS.normal, rate: 0.002, note: "that's the Moon" },
    // L12 everything, but he sits there, sighing
    wideCam(SEG[11] - 3, { az: -8, orbit: 6, box: bx(0.1, P[1] + 1.1, 0, 4.2, 5.8, 1.2), note: "now he has everything" }),
    manCam(F.sits - 12, { dur: 22, az: 4, box: mb(0, 0.4, 1.0, 0.86), note: "he just sits there, sighing" }),
    // L13 the second human; they argue; happy
    { f: SEG[12] - 3, box: mb(0.0, 0.78, 1.3, 1.6), az: 0, lens: LENS.portrait, rate: 0.002, note: "a second human" },
    { f: F.five - 8, dur: 18, box: mb(0.0, 0.62, 1.12, 1.2), az: 0, lens: LENS.portrait, rise: 0.04, lift: 0.16, orbit: 6, rate: 0.002, note: "they're arguing" },
    { f: F.know - 8, dur: 18, box: mb(0.0, 0.74, 1.08, 0.76, 0.2), az: -4, lens: LENS.portrait, rise: 0.02, lift: 0.16, rate: 0.003, note: "that's how you know they're happy" },
    // L14 EARTH
    wideCam(SEG[13] - 3, { az: 0, orbit: 8, box: bx(0, P[1] + 0.6, 0, 4.4, 6.4, 1.2), lift: 0.17, fill: 0.78, rate: 0.003, note: "and that's Earth" }),
  ],
  4: [
    // L15 the collection: a travel down the rack to Earth; the pair waves
    { f: A(4) - 8, box: (f) => bx(SX - 1.85 + 0.018 * Math.max(0, f - A(4)), 4.1 - 0.012 * Math.max(0, f - A(4)), 0, 2.3, 2.6), az: -6, lens: LENS.normal, rate: 0.001, note: "all the planets in your collection" },
    { f: F.only - 12, dur: 22, box: bx(SX, 3.4, 0, 1.7, 2.0, 0.9), az: 0, lens: LENS.portrait, rise: 0.1, lift: 0.14, rate: 0.002, note: "it's the only one" },
    { f: F.waves - 12, dur: 16, box: PAIRF, az: 0, lens: LENS.portrait, rise: 0.02, lift: 0.18, rate: 0.002, note: "that waves back" },
    // L16 the dome, the best shelf, the rule
    { f: SEG[15] - 3, box: bx(SX, 3.7, 0, 2.1, 2.8, 1.2), az: 0, lens: LENS.portrait, rise: 0.1, lift: 0.08, rate: 0.002, note: "its own glass case" },
    { f: F.best - 10, dur: 24, box: bx(SX, 4.3, -0.6, 4.2, 5.2, 1.0), az: 2, orbit: 3, lens: LENS.normal, fill: 0.8, rise: -0.2, lift: 0.08, rate: 0.002, note: "the best shelf (the keeper, proud)" },
    { f: F.rule - 8, dur: 20, box: bx(SX + 0.7, 4.15, 0.4, 3.2, 2.6, 0.8), az: 0, lens: LENS.portrait, rise: 0.1, lift: 0.1, rate: 0.002, p0: F.tap, punch: 0.004, note: "one rule: never tap the glass" },
    // L17 ANYONE THERE?; shh
    { f: SEG[16] - 3, box: bx(SX, E0 + 0.3, 0, 0.68, 0.66, 0.1), az: 0, lens: LENS.portrait, rise: 0.02, lift: 0.14, rate: 0.002, note: "when they ask if anyone's out there" },
    { f: F.stay - 10, dur: 18, box: bx(SX, FACE[1] + SHH_UP - 0.02, FACE[2], 3.3, 3.0, 0.4), az: 0, lens: LENS.normal, rise: 0.1, lift: 0.17, rate: 0.003, note: "stay quiet" },
  ],
  5: [
    // L17b another rock comes down onto the stand; the next human comes down by his hair -> frame 1
    planCam(A(5) - 8, { az: 0, rate: 0.001, note: "grab another rock" }),
    { f: F.warn - 12, dur: 34, box: START, az: 0, lens: LENS.portrait, rise: 0.05, lift: 0.1, rate: 0, note: "the next human: into frame 1" },
  ],
  6: [
    // Shorts cover plate (shorts/alienzoo/thumbnail/BRIEF.md): blue in the face on the bare rock, the keeper's finger an
    // inch from his cheek; the top third stays empty for the text
    { f: TOTAL + 50, box: bx(COVER_X, T + 0.585, 0, 0.8, 1.42), az: 0, lens: LENS.portrait, fill: 1, fillH: 1, rise: 0.02, lift: -0.06, rate: 0, note: "cover: did I break it?" },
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
      const rise = s.rise ?? 0.12 * b0.h, lift = s.lift ?? 0.12;
      const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: s.fill ?? 0.75, fillH: s.fillH ?? 0.66, lift, rise });
      fc = { pos: r.pos, look: r.look, c0: b0.c };
    }
    fitCache.set(s, fc);
  }
  const b = boxAt(s, f), off: V3 = [b.c[0] - fc.c0[0], b.c[1] - fc.c0[1], b.c[2] - fc.c0[2]];
  const k = pushK(f, s.f, 1.35 * (s.rate ?? 0.0025)) * (s.p0 !== undefined && s.punch ? pushK(f, s.p0, 0, s.punch, 30) : 1);
  const look = add(fc.look, off), pos0 = add(fc.pos, off);
  let px = pos0[0] - look[0], pz = pos0[2] - look[2];
  const orbit = s.orbit ?? (s.rate === 0 || s.f <= 0 ? 0 : (Math.round(s.f) % 2 ? 7 : -7));   // every hold drifts round its subject
  if (orbit) {
    const u = clamp01((f - s.f) / Math.max(30, end - s.f)), a = ((orbit * Math.PI) / 180) * (u - 0.5);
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

/** impact kicks on the big hits only */
const KICKS: [number, number][] = [[LAND / FPS, 0.5], [FLICK / FPS, 0.5], [BALLIN / FPS, 0.5], [SLAP / FPS, 0.8], [DOME1 / FPS, 0.5]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(id, SETUPS[id], f), a = kickAt(f / FPS);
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

