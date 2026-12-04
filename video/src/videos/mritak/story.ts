// Timeline of "Why This Farmer Threw His Own Funeral" (Lal Bihari 'Mritak'): one shot per script line (beats.ts, from the
// voice's word times), several camera setups per shot (a new picture every ~1-1.5 s, RETENTION.md §4), the places
// (the colony street from the cows short, the land office hall, the home room, the farm, the count room, the
// assembly hall, the library) and the camera grammar of the bridge short: cuts on big reframes, smootherstep glides,
// every hold creeps (0.15-0.35 %/f, ~0.6 %/f on punch words), 4-5 deg rolls on emphasis, 7-frame flip kicks.
import { TOTAL, SEG, F } from "./beats";
export { TOTAL, SEG, F };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- the colony (build.ts buildColony reads these) ----------------
export const ROAD = 4;
export const WALL_X = 6, GATE_W = 1.5, WALL_H = 1.35;
export const PORCH_X = 11.5;
export const JUNCTION_Z = -42;
export const SIGNAL: V3 = [-4.9, 0, -37.2];
export const GULLY_Z = 24;
export const FIELD: V3 = [210, 0, 0];   // the tiny farm
export const ROOM: V3 = [0, 0, -300];   // home: open-top room (table, cot, letters board)
export const ROOM_HX = 2.6, ROOM_HZ = 2.4, ROOM_H = 3.0;
export const WIN = { x0: -1.4, x1: -0.2, y0: 1.0, y1: 2.15 };

// ---------------- our places ----------------
/** head-centre height of a standing adult card (toon.ts proportions: (975 - 309) * 2.16 mm) */
export const HY = 1.44;
export const FUN: V3 = [0.2, 0, 16];            // the funeral bier in the street
export const HERO_FUN: V3 = [1.55, 0, 16.9];    // the hero standing beside it
export const WALK_Z0 = 38;                       // the hero walks down the street toward -z
export const OF: V3 = [0, 0, -500];              // land office hall: x -9..9, z -3.5..3.5 (relative)
export const OF_HX = 9, OF_HZ = 3.5, OF_H = 3.6;
export const DESK_X = [-5, 0, 5];                // three desks along the back, front edge at z = -0.75
export const DESK = { z0: -1.65, z1: -0.75, h: 0.78, w: 1.7 };
export const BEHIND_Z = -2.25, FRONT_Z = 0.15;    // officer / visitor spots (relative z)
export const desk = (i: number, dz = 0, dy = 0): V3 => [OF[0] + DESK_X[i], dy, OF[2] + dz];
/** register lying open on desk 0 */
export const REG: V3 = [OF[0] + DESK_X[0] + 0.05, DESK.h + 0.012, OF[2] - 1.12];
export const FARM: V3 = [FIELD[0], 0, FIELD[2]];
export const UNCLE_FARM: V3 = [FIELD[0] + 1.9, 0, FIELD[2] + 1.6];
/** home: the writing table against the left wall, hero sitting behind it facing +z */
export const TABLE = { x0: ROOM[0] - 1.9, x1: ROOM[0] - 0.3, z0: ROOM[2] - 1.5, z1: ROOM[2] - 0.6, h: 0.76 };
export const HERO_HOME: V3 = [ROOM[0] - 1.1, 0, ROOM[2] - 1.95];
export const PLATE: V3 = [ROOM[0] - 1.1, TABLE.h + 0.09, ROOM[2] - 0.82]; // nameplate standing on the table, facing +z
export const LETTER: V3 = [ROOM[0] - 0.75, TABLE.h + 0.006, ROOM[2] - 1.08];
export const STAGE_P: V3 = [0.4, 0, -28];        // rally platform in the street (0.6 m high)
export const STAGE_H = 0.6;
export const POSTER_Z = -28;                      // poster on the -x house front (x = -7)
export const BALLOT: V3 = [2.25, 0, -27.3];       // ballot box on a stool beside the platform
export const BIG_RALLY: V3 = [74, 0, JUNCTION_Z]; // the giant rally far down the cross road
export const COUNT: V3 = [0, 0, -1100];           // count room: table with two piles of ballots
export const AS: V3 = [0, 0, -700];               // assembly hall: x -10..10, z -8..8, open top
export const AS_HX = 10, AS_HZ = 8, AS_H = 6;
export const LIB: V3 = [0, 0, -900];              // library: x -5..5, z -4..4
export const LIB_HX = 5, LIB_HZ = 4, LIB_H = 3.4;
export const LDESK: V3 = [LIB[0] + 0.8, 0, LIB[2] - 0.9]; // issue desk (front edge z +0.45 rel)
export const SCREEN: V3 = [LIB[0] + 0.45, 1.12, LIB[2] - 1.05]; // the monitor face (faces +z)
export const CROWD_Z = -14;                        // association crowd in the street (golden)
export const GATE_PLATE: V3 = [WALL_X - 0.3, 1.42, GATE_W + 0.25]; // nameplate on the gate pillar, facing -x (the road)
export const HERO_GATE: V3 = [4.75, 0, 0.55];
/** cover still: the hero yelling in front of his own bier, the RIP banner readable above him */
export const COVER_F = TOTAL + 100;
export const COVER_HERO: V3 = [0.75, 0, 18.5];

// ---------------- shots: one per script line ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3); // cut a few frames before each script line
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(1), light: "day", sunAz: 120 },                    // hook: his own funeral, he's yelling
  { id: 2, a: cut(1), b: cut(2), light: "day", sunAz: 110 },               // 1970s, young farmer, land office, loan
  { id: 3, a: cut(2), b: cut(3), light: "day", sunAz: 120, sunEl: 62 },    // clerk, register, "you're dead"
  { id: 4, a: cut(3), b: cut(4), light: "golden", sunAz: 40, sunEl: 10 },  // the uncle pays, the farm is grabbed
  { id: 5, a: cut(4), b: cut(5), light: "day", sunAz: 120, sunEl: 62 },    // every office shrugs, "Next!"
  { id: 6, a: cut(5), b: cut(6), light: "day", sunAz: 150, sunEl: 62 },    // home: he adds Mritak to his name
  { id: 7, a: cut(6), b: cut(7), light: "day", sunAz: 140, sunEl: 62 },    // letters "the late", widow pension
  { id: 8, a: cut(7), b: cut(8), light: "day", sunAz: 120, sunEl: 62 },    // REJECTED
  { id: 9, a: cut(8), b: cut(9), light: "day", sunAz: 115 },               // election rally, ballot
  { id: 10, a: cut(9), b: cut(10), light: "day", sunAz: 130, sunEl: 62 },  // loses, still dead
  { id: 11, a: cut(10), b: cut(11), light: "day", sunAz: 120, sunEl: 62 }, // storms the assembly
  { id: 12, a: cut(11), b: cut(12), light: "day", sunAz: 120, sunEl: 62 }, // guards carry him out
  { id: 13, a: cut(12), b: cut(13), light: "golden", sunAz: 20, sunEl: 8 },// a hundred more; the Association
  { id: 14, a: cut(13), b: cut(14), light: "golden", sunAz: 160, sunEl: 12 }, // 30 June 1994: one line fixed
  { id: 15, a: cut(14), b: cut(15), light: "day", sunAz: 140, sunEl: 66 }, // a person is a line in a book
  { id: 16, a: cut(15), b: cut(16), light: "day", sunAz: 140, sunEl: 62 }, // the library screen says LOST
  { id: 17, a: cut(16), b: cut(17), light: "day", sunAz: 140, sunEl: 62 }, // only the screen can say you're back
  { id: 18, a: cut(17), b: TOTAL, light: "golden", sunAz: 30, sunEl: 8 },  // alive now, still "Mritak"
  { id: 19, a: TOTAL + 100, b: TOTAL + 101, light: "day", sunAz: 125 },    // the cover still (MritakCover), never in the film
];
export const XFADE: Record<number, number> = { 4: 8, 13: 10, 14: 10, 18: 10 };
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
/** the hero walks down the street (shot 2) */
export const walkZ = (f: number) => WALK_Z0 - 1.25 * ((f - A(2)) / FPS);
/** the stamp on the register (shot 3) and the REJECTED stamp (shot 8) */
export const STAMP_DEAD = F.register1 + 14;
export const STAMP_REJ = F.rejected;
/** the officer's pen crosses DECEASED out (shot 14) */
export const FIX_AT = F.line1 - 2;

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
/** straight down on a flat insert (register, letter, form), creeping closer */
const top = (at: V3, h: number, fov: number, f0: number, rate = 0.003, p0 = -1, punch = 0, roll = 0) => (f: number): Shot => {
  const k = pushK(f, f0, rate) * (p0 >= 0 ? pushK(f, p0, 0, punch, 30) : 1);
  return { pos: [at[0], at[1] + h * k, at[2] + 0.12 * h * k], look: at, fov, roll };
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const head = (p: V3, dy = 0): V3 => [p[0], p[1] + HY + dy, p[2]];

// shot 1: funeral
const S1a = orb(add(HERO_FUN, [0, 1.25, 0]), 2.1, 25, -6, 44, 0, 0.002, F.funeral, 0.006, 0.05);
const S1b = orb([0.6, 1.0, 16.3], 7.2, 15, 12, 46, F.stood, 0.0022);
const S1c = orb(head(HERO_FUN, -0.1), 1.55, -20, 2, 40, F.yelling, 0.003, F.alive1, 0.008, -0.04);
// shot 2: walk down the street, into the office, the loan
const S2a = (f: number): Shot => { const z = walkZ(f); return { pos: [-2.6, 2.6, z - 8.5], look: [-0.9, 1.4, z - 0.5], fov: 46 }; };
const S2b = (f: number): Shot => { const z = walkZ(f); return { pos: [0.3, 1.55, z - 2.6], look: [-1.05, 1.32, z], fov: 40, roll: 0.03 }; };
const S2c = orb([OF[0] + DESK_X[0] + 0.6, 1.5, OF[2] - 0.6], 8.6, 66, 10, 48, F.office1, 0.0025);
const S2d = orb(head(desk(0, FRONT_Z), -0.15), 1.6, 160, 4, 40, F.loan - 4, 0.003, F.loan, 0.006, 0.035);
// shot 3: the clerk, the register, "sorry, sir"
const S3a = orb([OF[0] + DESK_X[0], 1.2, OF[2] - 1.6], 2.9, 35, 6, 42, A(3), 0.0025);
const S3b = top(REG, 0.95, 40, F.register1, 0.003, STAMP_DEAD, 0.007);
const S3c = orb(head(desk(0, BEHIND_Z), -0.12), 1.5, 10, 4, 40, F.sorry, 0.003, F.sorry + 6, 0.006);
const S3d = orb(head(desk(0, FRONT_Z), -0.1), 1.35, 170, 2, 40, F.dead1 - 6, 0.003, F.dead1, 0.01, 0.05);
// shot 4: the uncle (golden), the envelope, the pen, the farm
const S4a = orb([OF[0] + DESK_X[2], 1.25, OF[2] - 0.9], 4.0, -25, 8, 44, A(4), 0.0025);
const S4b = top([OF[0] + DESK_X[2] + 0.15, DESK.h + 0.01, OF[2] - 1.0], 1.0, 40, F.paid - 2, 0.003);
const S4c = top(REG, 0.9, 40, F.write - 2, 0.003, F.write + 4, 0.006, 0.04);
const S4d = orb([FARM[0] + 0.6, 1.0, FARM[2] + 0.6], 8.5, 20, 16, 44, F.grab - 2, 0.003, F.farm, 0.006);
// shot 5: three desks, three shrugs, "Next!"
const S5a = orb(head(desk(0, BEHIND_Z), -0.2), 2.1, 12, 4, 40, A(5), 0.003);
const S5b = orb(head(desk(1, BEHIND_Z), -0.2), 2.0, -15, 4, 40, F.shrugs - 8, 0.003, F.shrugs, 0.006);
const S5c = orb(head(desk(2, BEHIND_Z), -0.2), 1.9, 18, 4, 40, F.paper1 - 3, 0.003, F.dead2, 0.006);
const S5d = orb([OF[0] + DESK_X[2], 1.45, OF[2] - 1.0], 3.3, 55, 6, 42, F.next - 6, 0.003, F.next, 0.008, -0.04);
// shot 6: home, writing on the nameplate
const S6a = orb([HERO_HOME[0], 1.0, HERO_HOME[2] + 0.5], 2.7, 12, 10, 42, A(6), 0.0025);
const S6b = orb(PLATE, 0.62, 0, 4, 40, F.mritak1 - 3, 0.003, F.mritak1 + 4, 0.006);
const S6c = orb([HERO_HOME[0], 0.9 + 0.12, HERO_HOME[2]], 1.4, -14, 4, 40, F.means - 4, 0.003, F.dead3, 0.007, 0.04);
// shot 7: the letter, the pension desk, the form
const S7a = top(LETTER, 0.75, 40, A(7), 0.003, F.late, 0.006);
const S7b = orb([OF[0] + DESK_X[2] + 0.3, 1.35, OF[2] - 0.6], 2.6, 110, 6, 42, F.applies - 4, 0.0025);
const S7c = top([OF[0] + DESK_X[2] + 0.1, DESK.h + 0.01, OF[2] - 1.05], 0.85, 40, F.widow - 4, 0.003, F.widow + 4, 0.006, -0.03);
// shot 8: REJECTED
const S8a = top([OF[0] + DESK_X[2] + 0.1, DESK.h + 0.01, OF[2] - 1.05], 0.7, 40, A(8), 0.0, STAMP_REJ, 0.012, 0.05);
const S8b = orb(head(desk(2, FRONT_Z), -0.1), 1.4, 165, 2, 40, STAMP_REJ + 12, 0.004);
// shot 9: election
const S9a = orb([STAGE_P[0], STAGE_H + 1.2, STAGE_P[2]], 5.2, 30, 6, 44, A(9), 0.0025);
const S9b = orb([BIG_RALLY[0] - 6, 3.0, BIG_RALLY[2]], 42, 270, 7, 40, F.prime - 4, 0.0015);
const S9c = orb([STAGE_P[0], STAGE_H + HY - 0.1, STAGE_P[2]], 1.6, 40, 0, 40, F.because - 4, 0.003, F.because + 6, 0.006, 0.04);
const S9d = orb([BALLOT[0], 0.95, BALLOT[2]], 1.35, 30, 14, 40, F.ballot - 8, 0.003, F.ballot, 0.008);
// shot 10: the count, tears
const S10a = orb([COUNT[0], 1.0, COUNT[2] - 0.2], 2.6, 10, 18, 42, A(10), 0.0025, F.loses, 0.006);
const S10b = orb(head([COUNT[0] + 1.25, 0, COUNT[2] + 0.4], -0.1), 1.35, 20, 2, 40, F.still1 - 4, 0.004);
// shot 11: the assembly
const S11a = orb([AS[0], 1.3, AS[2] + 6.0], 4.2, 180, 8, 46, A(11), 0.003, F.storms, 0.006);
const S11b = orb([AS[0], 2.2, AS[2] - 2.5], 10, 8, 18, 48, F.assembly - 3, 0.002);
const S11c = orb([AS[0], 1.5, AS[2] + 1.2], 3.0, -18, 6, 42, F.sign - 6, 0.003);
const S11d = orb(head([AS[0], 0, AS[2] + 1.2], -0.08), 1.4, 12, 2, 40, F.make - 4, 0.003, F.make, 0.01, -0.05);
// shot 12: carried out
const S12a = orb([AS[0] + 0.2, 1.15, AS[2] + 3.5], 3.6, 25, 6, 44, A(12), 0.003);
const S12b = orb([AS[0], 1.3, AS[2] + 7.0], 5.0, 180, 8, 44, F.out1 - 4, 0.0025);
const S12c = orb([AS[0], 1.05, AS[2] + 7.6], 1.4, 160, 4, 40, F.still2 - 4, 0.004);
// shot 13: the association (golden street)
const S13a = orb([1.2, 1.3, CROWD_Z + 7], 3.4, 30, 6, 42, A(13), 0.0025);
const S13b = orb([0, 1.6, CROWD_Z], 13, 10, 18, 46, F.hundred - 4, 0.002);
const S13c = orb([-1.6, 1.4, CROWD_Z + 2.2], 1.8, 20, 4, 40, F.paper2 - 6, 0.003);
const S13d = orb([0, 2.6, CROWD_Z - 1.5], 9, 0, 6, 46, F.association - 6, 0.002, F.association + 6, 0.005, 0.03);
// shot 14: dawn office: the calendar, the old hero waiting, the officer, the pen
const S14a = orb([OF[0] + DESK_X[0] + 0.4, 1.4, OF[2] - 0.8], 7.0, 55, 12, 46, A(14), 0.0022);
const S14b = orb([OF[0] + DESK_X[0] - 1.7, 1.75, OF[2] - OF_HZ + 0.02], 0.95, 0, 0, 40, F.june - 4, 0.003, F.y1994, 0.007);
const S14c = orb(head(desk(0, FRONT_Z), -0.12), 1.45, 160, 3, 40, F.years - 6, 0.003);
const S14d = orb(head(desk(0, BEHIND_Z), -0.25), 1.8, 15, 6, 40, F.officer - 4, 0.003);
const S14e = top(REG, 0.85, 40, F.line1 - 6, 0.003, F.register2, 0.006);
// shot 15: a person is a line in a book (register ECU)
const S15a = orb(REG, 0.8, 8, 48, 40, A(15), 0.003, -1, 0, 0.05);
const S15b = top(add(REG, [0.08, 0, 0.02]), 0.42, 40, F.person - 4, 0.004, F.line2, 0.008, 0.04);
// shot 16-17: the library
const S16a = orb([LIB[0], 1.4, LIB[2] - 0.5], 4.3, 20, 12, 48, A(16), 0.0025);
const S16b = orb(SCREEN, 0.75, 0, 0, 40, F.screen1 - 3, 0.003, F.lost, 0.008);
const S16c = orb([LDESK[0] - 0.55, 1.1, LDESK[2] + 1.05], 1.7, 25, 4, 40, F.holding - 6, 0.003, F.holding, 0.006, -0.03);
const S16d = orb([LDESK[0] + 0.25, 1.25, LDESK[2] - 0.6], 1.8, -20, 6, 40, F.librarian - 4, 0.003, F.believes, 0.005);
const S17a = orb(SCREEN, 0.95, 28, 6, 40, A(17), 0.003, F.back, 0.008, -0.04);
const S17b = orb([LDESK[0] - 0.55, 1.15, LDESK[2] + 1.05], 1.6, -15, 4, 40, F.back + 6, 0.004);
// shot 18: the gate, the nameplate, the grin
const S18a = orb([HERO_GATE[0], 1.25, HERO_GATE[2] + 0.4], 4.0, -70, 6, 44, A(18), 0.0025);
const S18a2 = orb([HERO_GATE[0], 1.2, HERO_GATE[2]], 2.3, -45, 4, 42, F.officially - 2, 0.003, F.alive3, 0.006, 0.035);
const S18b = orb(GATE_PLATE, 0.8, -90, 0, 40, F.mritak2 - 6, 0.003, F.mritak2, 0.007);
const S18c = orb(head(HERO_GATE, -0.1), 1.45, -80, 3, 40, F.name2 - 2, 0.0035);

// shot 19: the cover still (static)
const S19 = (): Shot => ({ pos: [0.75, 1.0, 22.5], look: [0.7, 1.6, 15.5], fov: 44 });

const CAMS: Record<number, Key[]> = {
  19: [{ f: 0, s: S19 }],
  1: [{ f: 0, s: S1a }, { f: F.stood, cut: true, s: S1b }, { f: F.yelling, cut: true, s: S1c }],
  2: [{ f: A(2), s: S2a }, { f: F.farmer - 2, cut: true, s: S2b }, { f: F.office1 - 2, cut: true, s: S2c }, { f: F.loan - 4, cut: true, s: S2d }],
  3: [{ f: A(3), s: S3a }, { f: F.register1 - 2, cut: true, s: S3b }, { f: F.sorry - 2, cut: true, s: S3c }, { f: F.dead1 - 6, cut: true, s: S3d }],
  4: [{ f: A(4), s: S4a }, { f: F.paid - 2, cut: true, s: S4b }, { f: F.write - 2, cut: true, s: S4c }, { f: F.grab - 2, cut: true, s: S4d }],
  5: [{ f: A(5), s: S5a }, { f: F.shrugs - 8, cut: true, s: S5b }, { f: F.paper1 - 3, cut: true, s: S5c }, { f: F.next - 6, cut: true, s: S5d }],
  6: [{ f: A(6), s: S6a }, { f: F.mritak1 - 3, cut: true, s: S6b }, { f: F.means - 4, cut: true, s: S6c }],
  7: [{ f: A(7), s: S7a }, { f: F.applies - 4, cut: true, s: S7b }, { f: F.widow - 4, cut: true, s: S7c }],
  8: [{ f: A(8), s: S8a }, { f: STAMP_REJ + 12, cut: true, s: S8b }],
  9: [{ f: A(9), s: S9a }, { f: F.prime - 4, cut: true, s: S9b }, { f: F.because - 4, cut: true, s: S9c }, { f: F.ballot - 8, cut: true, s: S9d }],
  10: [{ f: A(10), s: S10a }, { f: F.still1 - 4, cut: true, s: S10b }],
  11: [{ f: A(11), s: S11a }, { f: F.assembly - 3, cut: true, s: S11b }, { f: F.sign - 6, cut: true, s: S11c }, { f: F.make - 4, cut: true, s: S11d }],
  12: [{ f: A(12), s: S12a }, { f: F.out1 - 4, cut: true, s: S12b }, { f: F.still2 - 4, cut: true, s: S12c }],
  13: [{ f: A(13), s: S13a }, { f: F.hundred - 4, cut: true, s: S13b }, { f: F.paper2 - 6, cut: true, s: S13c }, { f: F.association - 6, cut: true, s: S13d }],
  14: [{ f: A(14), s: S14a }, { f: F.june - 4, cut: true, s: S14b }, { f: F.years - 6, cut: true, s: S14c }, { f: F.officer - 4, cut: true, s: S14d }, { f: F.line1 - 6, cut: true, s: S14e }],
  15: [{ f: A(15), s: S15a }, { f: F.person - 4, cut: true, s: S15b }],
  16: [{ f: A(16), s: S16a }, { f: F.screen1 - 3, cut: true, s: S16b }, { f: F.holding - 6, cut: true, s: S16c }, { f: F.librarian - 4, cut: true, s: S16d }, { f: F.screen2 - 3, cut: true, s: S16b }],
  17: [{ f: A(17), s: S17a }, { f: F.back + 6, cut: true, s: S17b }],
  18: [{ f: A(18), s: S18a }, { f: F.officially - 2, cut: true, s: S18a2 }, { f: F.mritak2 - 6, cut: true, s: S18b }, { f: F.name2 - 2, cut: true, s: S18c }],
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.funeral), 0.4], [T(F.alive1), 0.6], [T(STAMP_DEAD), 0.7], [T(F.dead1), 0.6], [T(F.paid), 0.3],
  [T(F.farm), 0.4], [T(F.next), 0.6], [T(F.dead3), 0.4], [T(STAMP_REJ), 1.0], [T(F.ballot), 0.4], [T(F.still1), 0.4],
  [T(F.storms), 0.7], [T(F.make), 0.8], [T(F.guards), 0.4], [T(F.association), 0.5], [T(FIX_AT + 6), 0.5], [T(F.lost), 0.5],
  [T(F.back), 0.5], [T(F.mritak2), 0.4]];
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
  D(0, 13), D(F.stood, 0), D(F.yelling, 13),
  D(A(2), 6), D(F.farmer - 2, 11), D(F.office1 - 2, 0), D(F.loan - 4, 12),
  D(A(3), 9), D(F.register1 - 2, 10), D(F.sorry - 2, 12), D(F.dead1 - 6, 13),
  D(A(4), 7), D(F.paid - 2, 10), D(F.write - 2, 10), D(F.grab - 2, 0),
  D(A(5), 11), D(F.shrugs - 8, 11), D(F.paper1 - 3, 11), D(F.next - 6, 9),
  D(A(6), 8), D(F.mritak1 - 3, 13), D(F.means - 4, 12),
  D(A(7), 10), D(F.applies - 4, 8), D(F.widow - 4, 10),
  D(A(8), 10), D(STAMP_REJ + 12, 13),
  D(A(9), 7), D(F.prime - 4, 0), D(F.because - 4, 12), D(F.ballot - 8, 12),
  D(A(10), 8), D(F.still1 - 4, 13),
  D(A(11), 8), D(F.assembly - 3, 0), D(F.sign - 6, 9), D(F.make - 4, 13),
  D(A(12), 8), D(F.out1 - 4, 6), D(F.still2 - 4, 13),
  D(A(13), 9), D(F.hundred - 4, 0), D(F.paper2 - 6, 12), D(F.association - 6, 0),
  D(A(14), 0), D(F.june - 4, 12), D(F.years - 6, 13), D(F.officer - 4, 11), D(F.line1 - 6, 10),
  D(A(15), 10), D(F.person - 4, 12),
  D(A(16), 0), D(F.screen1 - 3, 13), D(F.holding - 6, 11), D(F.librarian - 4, 11), D(F.screen2 - 3, 13),
  D(A(17), 13), D(F.back + 6, 12),
  D(A(18), 7), D(F.officially - 2, 11), D(F.mritak2 - 6, 13), D(F.name2 - 2, 13),
];
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  return { cInf: DOF[i].cInf };
};

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: A(2), b: F.farmer - 2, kit: "plant_bushDetailed", pos: [-4.6, 0, 30.6], s: 1.1 },
  { a: A(13), b: F.hundred - 4, kit: "plant_bush", pos: [3.2, 0, CROWD_Z + 9.4], s: 0.9 },
];
