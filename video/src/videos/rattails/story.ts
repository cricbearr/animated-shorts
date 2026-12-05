// Timeline of "Why Hanoi Paid for Rat Tails" (Hanoi, 1902): one shot per script line (beats.ts, from the voice's word
// times), several camera setups per shot (a new picture every ~1-1.5 s, RETENTION.md §4). Places: the bounty office,
// the French-quarter street (the new sewer grate, the town-hall steps, the fires), the bathroom with the fancy toilet,
// the two cutaway diagram boards (sewer highway, babies), the hunters' alley, and the rat farm + the road into town.
// Camera grammar of the bridge short: cuts on big reframes, smootherstep glides, every hold creeps (0.15-0.35 %/f,
// ~0.6 %/f on punch words), 4-5 deg rolls on emphasis, 7-frame flip kicks.
import { TOTAL, SEG, F } from "./beats";
export { TOTAL, SEG, F };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

/** head-centre height of a standing adult card (toon.ts proportions) */
export const HY = 1.44;

// ---------------- the street (build.ts buildHanoi reads these) ----------------
export const ROAD_X = 4, WALK_X = 6, STREET_Z0 = -74, STREET_Z1 = 74;
export const GRATE: V3 = [0, 0, 12];
export const PLAQUE: V3 = [-5.94, 3.0, 20];          // "HANOI 1902" on the left house front, facing +x
export const HALL_Z = -77;                            // town-hall front (faces +z) at the street's end
export const STEPS: V3 = [0, 0.6, -75.3];             // the official on the steps
export const HALL_POSTER: V3 = [-2.4, 1.7, -76.9];
export const NEWS_MAN: V3 = [0.9, 0, -3.2];
export const FF: V3 = [1.6, 0, 34];                   // the firefighter
export const FIRE0: V3 = [-0.8, 0, 32.6];
export const FIRES: V3[] = [[-0.8, 0, 32.6], [-3.2, 0, 29], [2.9, 0, 27.5], [-2.0, 0, 24.5], [0.8, 0, 22.5], [3.3, 0, 20], [-3.4, 0, 19], [-0.4, 0, 17.5], [2.2, 0, 36.8], [-3.0, 0, 37]];
// ---------------- the farm and the road into town ----------------
export const FARM_SIGN: V3 = [3.3, 1.9, 146];
export const CAGE_Z = 156;                             // cage fronts face -z (toward the road/lens)
export const CAGES: V3[] = [-5.4, -3.8, -2.2].flatMap((x) => [[x, 0.25, CAGE_Z + 0.45], [x, 1.2, CAGE_Z + 0.45]] as V3[]);
export const CAGE = { w: 1.4, h: 0.85, d: 0.9 };
export const FARMER1: V3 = [-0.9, 0, 154.3];
export const FARMER2: V3 = [-6.6, 0, 154.6];
export const ROAD_STAND_Z = 96.5;                      // the official and the clerk in the road at the end

// ---------------- the interiors (open-top sets far off the map) ----------------
export const OF: V3 = [0, 0, -500];                    // bounty office: x -6..6, z -4..4 (relative)
export const OF_HX = 6, OF_HZ = 4, OF_H = 3.6;
export const DESK = { z0: -2.3, z1: -1.4, h: 1.0, w: 2.6 };
export const of = (x: number, z: number, y = 0): V3 => [OF[0] + x, y, OF[2] + z];
export const OFFP = of(0, -2.95);                      // the official behind the counter
export const COUNTER = of(0, -0.85);                   // the hunter in front of it
export const DESKTOP = (x = 0, z = -1.85): V3 => of(x, z, DESK.h);
export const CLERK_DESK = of(-3.9, -2.95);             // the clerk at his own desk (left)
export const WIN = { x0: 2.5, x1: 4.1, y0: 1.0, y1: 2.45 }; // window in the back wall (relative x)
export const CLERK_WIN = of(3.3, -3.0);               // the clerk at the window
export const POSTER = of(-2.0, -OF_HZ + 0.03, 1.9);    // TAILS WANTED on the back wall
export const BOARD = of(-4.2, -OF_HZ + 0.03, 2.25);    // RAT-FREE CITY IN: 3 DAYS
export const BATH: V3 = [0, 0, -700];                  // bathroom: x -2.4..2.4, z -2.8..2.8
export const BATH_HX = 2.4, BATH_HZ = 2.8;
export const TOILET: V3 = [0.55, 0, -702.25];
export const LADY_P: V3 = [-0.05, 0, -701.6];
export const DIAG1: V3 = [0, 1.5, -900];               // sewer highway board (1.08 x 1.5 m, faces +z)
export const DIAG2: V3 = [0, 1.5, -1100];              // babies board
export const ALLEY: V3 = [0, 0, -1300];                // alley between two walls x +-1.5
export const HUNTER_A: V3 = [0.25, 0, -1301.5];

// ---------------- shots: one per script line ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(1), light: "day", sunAz: 120, sunEl: 62 },          // he pays a cent a tail; tailless rats everywhere
  { id: 2, a: cut(1), b: cut(2), light: "day", sunAz: 110 },                // 1902, the shiny new sewers
  { id: 3, a: cut(2), b: cut(3), light: "day", sunAz: 120, sunEl: 62 },     // the rat highway; the fancy toilet
  { id: 4, a: cut(3), b: cut(4), light: "day", sunAz: 120 },                // plague fear; the proud official's plan
  { id: 5, a: cut(4), b: cut(5), light: "day", sunAz: 140 },                // "Bring me a rat tail!"
  { id: 6, a: cut(5), b: cut(6), light: "day", sunAz: 120, sunEl: 62 },     // tails only
  { id: 7, a: cut(6), b: cut(7), light: "day", sunAz: 120, sunEl: 62 },     // tails pour in, he's thrilled
  { id: 8, a: cut(7), b: cut(8), light: "day", sunAz: 130, sunEl: 62 },     // the clerk: streets no emptier
  { id: 9, a: cut(8), b: cut(9), light: "day", sunAz: 120, sunEl: 62 },     // "Nonsense!"
  { id: 10, a: cut(9), b: cut(10), light: "day", sunAz: 150, sunEl: 40 },   // one morning: a tailless rat on the desk
  { id: 11, a: cut(10), b: cut(11), light: "day", sunAz: 150, sunEl: 40 },  // then hundreds
  { id: 12, a: cut(11), b: cut(12), light: "day", sunAz: 40, sunEl: 64 },   // the alley: snip, let go
  { id: 13, a: cut(12), b: cut(13), light: "day", sunAz: 120, sunEl: 62 },  // babies grow new tails
  { id: 14, a: cut(13), b: cut(14), light: "day", sunAz: 160, sunEl: 40 }, // the rat farm
  { id: 15, a: cut(14), b: cut(15), light: "day", sunAz: 120 },             // the firefighter analogy
  { id: 16, a: cut(15), b: cut(16), light: "day", sunAz: 120, sunEl: 62 },  // BOUNTY CANCELLED
  { id: 17, a: cut(16), b: TOTAL, light: "golden", sunAz: 160, sunEl: 16 }, // the farmers let them all go (sun behind the lens: lit fronts)
  { id: 18, a: TOTAL + 50, b: TOTAL + 200, light: "day", sunAz: 125, sunEl: 55 }, // Shorts cover still (never in the video)
];
/** the cover still: a tailless rat on the counter looks back at its stub; behind it, out of focus, the official beams over his tails */
export const COVER_F = TOTAL + 100;
export const COVER_RAT: V3 = [OF[0] + 0.3, 1.0, OF[2] - 1.5];
export const XFADE: Record<number, number> = { 14: 10, 17: 8 };
export const FLASH_AT = cut(1);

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

// ---------------- story timing ----------------
export const SLAP = F.one1;                 // coin slapped on the counter
export const CUT_RIBBON = F.built + 2;      // the ribbon is cut
export const POP = F.pop + 1;               // the rat pops out of the toilet
export const BOARD_BROKEN = F.hundreds - 3; // "3" -> "???"
export const STAMP = F.cancels + 2;         // BOUNTY CANCELLED
export const DOORS = F.open + 2;            // the cage doors fly open
/** the pile of tails on the counter grows from shot 6 on */
export const pileK = (f: number) => clamp01((f - A(6)) / (F.tails9 - A(6)));

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** orbit framing: lens `dist` m from `look`, azimuth az deg (0 = from +z, 90 = from +x), elevation el deg;
 *  creeps in from f0 at `rate` per frame, with an optional punch-in starting at p0 */
const orb = (look: V3, dist: number, az: number, el: number, fov: number, f0: number, rate = 0.0025, p0 = -1, punch = 0, roll = 0) => (f: number): Shot => {
  const k = pushK(f, f0, rate) * (p0 >= 0 ? pushK(f, p0, 0, punch, 30) : 1), d = dist * k;
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return { pos: [look[0] + d * Math.cos(e) * Math.sin(a), look[1] + d * Math.sin(e), look[2] + d * Math.cos(e) * Math.cos(a)], look, fov, roll };
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** framing point a little below a head, so faces sit in the upper half (above the caption band) */
const face = (p: V3, dy = -0.18): V3 => [p[0], p[1] + HY + dy, p[2]];

// shot 1: the coin, the bucket, the street of tailless rats
const S1a = orb(face(OFFP, -0.22), 1.75, 10, 2, 40, 0, 0.002, SLAP - 2, 0.007, 0.04);
const S1b = orb(DESKTOP(0.75, -1.75), 1.0, 18, 22, 40, F.every1 - 2, 0.003);
const S1c = orb([0, 0.3, 6], 13, 8, 30, 46, F.city1 - 2, 0.0022);
const S1d = orb([0.35, 0.16, 7.2], 1.35, 28, 5, 40, F.no1 - 4, 0.003, F.no1 + 2, 0.007, -0.04);
// shot 2: 1902, the grate with its ribbon, eyes under it
const S2a = orb(add(PLAQUE, [0, -1.2, 0]), 6.8, 62, 4, 44, A(2), 0.0022);
const S2b = orb([0.2, 1.05, 12.6], 4.3, 18, 8, 44, F.french - 2, 0.0025, CUT_RIBBON, 0.006);
const S2c = orb([0, 0.05, 12], 1.25, 0, 52, 40, F.sewers1 - 2, 0.003);
// shot 3: the sewer highway board, the fancy toilet, the shriek
const S3a = orb(add(DIAG1, [0, -0.05, 0]), 2.05, 0, 0, 40, A(3), 0.0018);
const S3a2 = orb([0.12, DIAG1[1] - 0.2, DIAG1[2]], 1.2, 0, 0, 40, F.highway - 4, 0.003, F.highway, 0.006, 0.04);
const S3b = orb(add(TOILET, [0, 0.62, 0]), 1.55, 8, 12, 42, F.pop - 4, 0.003, POP, 0.008);
const S3c = orb([0.25, 1.0, -701.9], 3.0, -4, 6, 44, F.fanciest - 4, 0.003, F.toilets, 0.007, 0.05);
// shot 4: plague fear in the street; the proud official; the light bulb
const S4a = orb([0, 1.25, -5], 5.6, 14, 8, 44, A(4), 0.0025);
const S4b = orb(face(NEWS_MAN, -0.25), 1.55, 22, 2, 40, F.plague - 4, 0.003, F.plague, 0.007);
const S4c = orb(face(OFFP, -0.35), 2.6, -14, 6, 42, F.proud - 3, 0.0025);
const S4d = orb(face(OFFP, -0.12), 1.45, 10, 2, 40, F.brilliant - 4, 0.003, F.plan, 0.008, 0.04);
// shot 5: the town-hall steps; the crowd
const S5a = orb(add(face(STEPS, -0.3), [0, 0, 0]), 2.4, 10, -5, 42, A(5), 0.003, F.bring, 0.006, -0.04);
const S5b = orb([0, 1.3, -64.5], 4.6, 180, 6, 44, F.pay - 2, 0.0025, F.cent2, 0.006);
// shot 6: TAILS ONLY; the clerk and the dead-rat crate
const S6a = orb(add(DESKTOP(-0.85, -1.46), [0, 0.05, 0]), 1.75, 6, 4, 40, A(6), 0.003, F.tails6 + 4, 0.006);
const S6b = orb(face(CLERK_DESK, -0.2), 1.7, 12, 2, 40, F.nobody - 2, 0.003, F.dead, 0.007);
// shot 7: the queue; the pile; the thrilled official
const S7a = orb(of(0.2, -1.6, 1.45), 5.2, 22, 10, 46, A(7), 0.0022);
const S7b = orb(DESKTOP(-0.75, -1.95), 1.45, 4, 14, 40, F.thousand - 4, 0.003, F.thousand, 0.006);
const S7c = orb(face(OFFP, -0.15), 1.45, -14, 2, 40, F.thrilled - 14, 0.003, F.thrilled, 0.008, 0.04);
// shot 8: the clerk frowning; two-shot; the street seen from upstairs
const S8a = orb(face(CLERK_WIN, -0.2), 1.6, -22, 2, 40, A(8), 0.003, F.frowning, 0.006);
const along = (f0: number) => (f: number): Shot => { const k = pushK(f, f0, 0.002); return { pos: [OF[0] + 2.03 + 3.47 * k, 1.5, OF[2] - 3.08 + 1.28 * k], look: of(2.03, -3.08, 1.3), fov: 46 }; };
const S8b = along(F.sir - 2);
const S8c = (f: number): Shot => { const k = pushK(f, F.streets - 3, 0.002); return { pos: [-4.6, 4.6, 6 + 4 * (1 - k)], look: [0.6, 0.3, -2], fov: 44 }; };
// shot 9: "Nonsense!"; the pile
const S9a = orb(face(OFFP, -0.15), 1.5, 14, 2, 40, A(9), 0.003, F.nonsense, 0.009, -0.05);
const S9b = along(F.look - 3);
// shot 10: golden morning: the rat on the desk, no tail, his face
const S10a = orb(of(0, -2.2, 1.3), 3.7, 20, 10, 44, A(10), 0.0025);
const ratX = (f: number) => -1.15 + 2.3 * clamp01((f - F.rat10 + 2) / 40);
const S10b = (f: number): Shot => { const x = ratX(f); return orb([x * 0.6, DESK.h + 0.22, OF[2] - 1.85], 1.35, 6, 12, 40, F.rat10 - 2, 0.003)(f); };
const S10c = orb(DESKTOP(1.15, -1.85), 0.8, -62, 9, 40, F.desk + 4, 0.003, F.desk + 12, 0.006);
const S10d = orb(face(OFFP, -0.12), 1.4, -8, 2, 40, F.no10 - 2, 0.003, F.no10, 0.011, 0.05);
// shot 11: another; hundreds
const S11a = orb(DESKTOP(0, -1.9), 1.9, 24, 16, 42, A(11), 0.003);
const S11b = orb(of(-0.6, -1.4, 1.3), 5.5, 22, 18, 48, F.hundreds - 3, 0.002);
// shot 12: the alley
const S12a = orb(face(HUNTER_A, -0.25), 1.9, 18, 4, 40, A(12), 0.003, F.catching, 0.006);
const S12b = orb(add(HUNTER_A, [0.25, 1.2, 0]), 1.75, 18, 4, 40, F.snipping - 2, 0.003, F.snipping + 2, 0.008, 0.04);
const S12c = orb([0.25, 0.45, HUNTER_A[2] + 1.2], 3.1, 14, 7, 42, F.letting - 3, 0.003);
// shot 13: the babies board
const S13a = orb(add(DIAG2, [0, -0.05, 0]), 2.1, 0, 0, 40, A(13), 0.002, F.babies, 0.005);
const S13b = orb([0, 1.12, DIAG2[2]], 1.2, 0, 0, 40, F.every13 - 3, 0.003, F.cent13, 0.007);
// shot 14: the farm
const S14a = orb([3.0, 1.75, 146], 3.4, 196, 4, 44, A(14), 0.0025);
const S14b = orb([-3.6, 1.0, CAGE_Z], 4.2, 198, 8, 44, F.farmed - 2, 0.0025);
const S14c = orb(face(FARMER1, -0.22), 1.6, 196, 3, 40, F.just - 3, 0.003, F.just + 6, 0.006);
// shot 15: the firefighter
const S15a = orb(add(FF, [-1.0, 1.15, -0.6]), 3.2, 32, 6, 44, A(15), 0.0025);
const S15b = orb(add(FF, [0.05, 0.86, 0]), 0.95, 14, 0, 40, F.fire - 6, 0.003, F.fire, 0.008);
const S15c = orb([0.3, 1.2, 28], 7.0, 10, 13, 46, F.pretty - 2, 0.002);
const S15d = orb(face(FF, -0.18), 1.5, -18, 2, 40, F.fires - 6, 0.003, F.fires, 0.007, -0.04);
// shot 16: the stamp; the red face
const S16a = orb(add(POSTER, [0, -0.05, 0]), 1.35, 0, 0, 40, A(16), 0.002, STAMP, 0.012, 0.05);
const S16b = orb(face(OFFP, -0.15), 1.45, 10, 2, 40, F.bounty - 6, 0.004);
// shot 17: the farmers shrug; the cages; the doors; the road into town
const S17a = orb([-3.4, 1.2, CAGE_Z - 1.0], 3.4, 190, 6, 44, A(17), 0.0025);
const S17b = orb([-3.8, 1.1, CAGE_Z], 6.6, 204, 10, 46, F.useless - 3, 0.002);
const S17c = orb([-3.8, 1.0, CAGE_Z], 4.3, 194, 9, 44, F.open - 3, 0.003, DOORS, 0.006);
const S18 = (f: number): Shot => ({ pos: [OF[0] + 0.35, 1.4, OF[2] - 0.3], look: [OF[0] + 0.2, 1.15, OF[2] - 2.2], fov: 40, roll: 0 });
const S17d = (f: number): Shot => { const k = pushK(f, F.let - 3, 0.0025); return { pos: [1.1, 0.55, ROAD_STAND_Z + 5.4 * k], look: [0, 1.25, ROAD_STAND_Z], fov: 44, roll: 0.03 }; };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: F.every1 - 2, cut: true, s: S1b }, { f: F.city1 - 2, cut: true, s: S1c }, { f: F.no1 - 4, cut: true, s: S1d }],
  2: [{ f: A(2), s: S2a }, { f: F.french - 2, cut: true, s: S2b }, { f: F.sewers1 - 2, cut: true, s: S2c }],
  3: [{ f: A(3), s: S3a }, { f: F.highway - 4, cut: true, s: S3a2 }, { f: F.pop - 4, cut: true, s: S3b }, { f: F.fanciest - 4, cut: true, s: S3c }],
  4: [{ f: A(4), s: S4a }, { f: F.plague - 4, cut: true, s: S4b }, { f: F.proud - 3, cut: true, s: S4c }, { f: F.brilliant - 4, cut: true, s: S4d }],
  5: [{ f: A(5), s: S5a }, { f: F.pay - 2, cut: true, s: S5b }],
  6: [{ f: A(6), s: S6a }, { f: F.nobody - 2, cut: true, s: S6b }],
  7: [{ f: A(7), s: S7a }, { f: F.thousand - 4, cut: true, s: S7b }, { f: F.thrilled - 14, cut: true, s: S7c }],
  8: [{ f: A(8), s: S8a }, { f: F.sir - 2, cut: true, s: S8b }, { f: F.streets - 3, cut: true, s: S8c }],
  9: [{ f: A(9), s: S9a }, { f: F.look - 3, cut: true, s: S9b }],
  10: [{ f: A(10), s: S10a }, { f: F.rat10 - 2, cut: true, s: S10b }, { f: F.desk + 4, cut: true, s: S10c }, { f: F.no10 - 2, cut: true, s: S10d }],
  11: [{ f: A(11), s: S11a }, { f: F.hundreds - 3, cut: true, s: S11b }],
  12: [{ f: A(12), s: S12a }, { f: F.snipping - 2, cut: true, s: S12b }, { f: F.letting - 3, cut: true, s: S12c }],
  13: [{ f: A(13), s: S13a }, { f: F.every13 - 3, cut: true, s: S13b }],
  14: [{ f: A(14), s: S14a }, { f: F.farmed - 2, cut: true, s: S14b }, { f: F.just - 3, cut: true, s: S14c }],
  15: [{ f: A(15), s: S15a }, { f: F.fire - 6, cut: true, s: S15b }, { f: F.pretty - 2, cut: true, s: S15c }, { f: F.fires - 6, cut: true, s: S15d }],
  16: [{ f: A(16), s: S16a }, { f: F.bounty - 6, cut: true, s: S16b }],
  18: [{ f: A(18), s: S18 }],
  17: [{ f: A(17), s: S17a }, { f: F.useless - 3, cut: true, s: S17b }, { f: F.open - 3, cut: true, s: S17c }, { f: F.let - 3, cut: true, s: S17d }],
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(SLAP), 0.7], [T(F.no1), 0.4], [T(CUT_RIBBON), 0.4], [T(POP), 0.6], [T(F.toilets), 0.6], [T(F.plague), 0.4],
  [T(F.plan), 0.5], [T(F.bring), 0.6], [T(F.dead), 0.4], [T(F.thousand), 0.4], [T(F.sir), 0.3], [T(F.nonsense), 0.7], [T(F.no10), 0.8],
  [T(F.hundreds), 0.6], [T(F.snipping), 0.6], [T(F.cent13), 0.4], [T(F.fires), 0.5], [T(STAMP), 1.0], [T(F.bounty), 0.4], [T(DOORS), 0.6], [T(F.let), 0.5]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
/** per camera key: blur at infinity (px at 1080 wide); focus = the key's look point (wides stay sharp) */
export type Dof = { f: number; cInf: number };
const D = (f: number, cInf: number): Dof => ({ f, cInf });
export const DOF: Dof[] = [
  D(0, 13), D(F.every1 - 2, 11), D(F.city1 - 2, 0), D(F.no1 - 4, 14),
  D(A(2), 4), D(F.french - 2, 8), D(F.sewers1 - 2, 10),
  D(A(3), 0), D(F.highway - 4, 0), D(F.pop - 4, 11), D(F.fanciest - 4, 9),
  D(A(4), 7), D(F.plague - 4, 13), D(F.proud - 3, 10), D(F.brilliant - 4, 13),
  D(A(5), 12), D(F.pay - 2, 8),
  D(A(6), 11), D(F.nobody - 2, 12),
  D(A(7), 6), D(F.thousand - 4, 11), D(F.thrilled - 14, 13),
  D(A(8), 12), D(F.sir - 2, 7), D(F.streets - 3, 0),
  D(A(9), 13), D(F.look - 3, 7),
  D(A(10), 7), D(F.rat10 - 2, 8), D(F.desk + 4, 14), D(F.no10 - 2, 13),
  D(A(11), 10), D(F.hundreds - 3, 0),
  D(A(12), 12), D(F.snipping - 2, 13), D(F.letting - 3, 12),
  D(A(13), 0), D(F.every13 - 3, 0),
  D(A(14), 7), D(F.farmed - 2, 8), D(F.just - 3, 13),
  D(A(15), 9), D(F.fire - 6, 13), D(F.pretty - 2, 0), D(F.fires - 6, 13),
  D(A(16), 11), D(F.bounty - 6, 13),
  D(A(17), 9), D(F.useless - 3, 0), D(F.open - 3, 10), D(F.let - 3, 9), D(A(18), 9),
];
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  return { cInf: DOF[i].cInf };
};

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
