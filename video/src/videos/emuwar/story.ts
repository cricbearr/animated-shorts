// Timeline of "The War Australia Lost to Birds" (Western Australia, 1932): one shot per script line (beats.ts, from
// the voice's word times), several camera setups per shot (a new picture every ~1-1.5 s, RETENTION.md §4).
// Places: the wheat field with its fences and the WHEAT sign, the road with the WESTERN AUSTRALIA sign and the army
// camp, the waterhole, the bumpy paddock (the truck chase), the scoreboard, the farmhouse porch and its picnic table,
// the frying-pan analogy board, and the parade ground at sunset where the narrator waits.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS chosen by subject width;
// SUBJECTS is generated from the same table, so framing_check.mjs checks exactly what the camera does.
import { TOTAL, SEG, F } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

/** head-centre height of a standing adult card (toon.ts proportions) */
export const HY = 1.44;
/** emu card scale (people canvas 1000 units = 2.16 m -> an emu ~1.75 m to the crown) */
export const ES = 0.86;
/** emu head height above its feet at scale ES (canvas y ~170 standing) */
export const EHY = (975 - 170) * 0.00216 * ES;

// ---------------- the farm (build.ts buildOutback reads these) ----------------
export const ROAD_Z = -4, ROAD_HW = 2.5;               // dirt road along x
export const FENCE_Z = -10, FAR_FENCE_Z = -70;          // wheat field between them, x -40..40
export const GATE_HW = 1.6;                             // open gate gap at x = 0 in the near fence
export const WHEAT = { x0: -40, x1: 40, z0: -68, z1: -11.5 };
export const SIGN_WHEAT: V3 = [2.4, 1.25, FENCE_Z + 0.08];  // WHEAT – DO NOT EAT, faces +z
export const SIGN_ROAD: V3 = [-7.5, 1.75, -7.4];       // WESTERN AUSTRALIA 1932 (behind the road), faces +z
export const SCORE: V3 = [22, 2.6, -7.6];               // ARMY 0 – EMUS n, faces +z (out of sight of the camp shots)
export const TENT: V3 = [-15, 0, 7];
export const TRUCK_STOP: V3 = [-6, 0, -4];              // the truck parks here (heading +x)
export const OFFICER_P: V3 = [-4.6, 0, 0.6];
export const GUNNER_P: V3 = [-3.5, 0, -0.5];
export const SOLDIER_P: V3 = [-5.7, 0, -0.7];
export const FARMER_GATE: V3 = [0, 0, -8.4];
export const WATER: V3 = [-40, 0, 30];                  // waterhole ellipse rx 7, rz 5
export const WATER_R = { x: 7, z: 5 };
export const HIDE: V3 = [-40, 0, 40.5];                 // the soldiers behind the tussocks, facing the water (-z)
export const GUN_LEFT: V3 = [-10.5, 0, 4.5];            // the jammed gun left behind at the camp
export const HOUSE_C: V3 = [14, 0, 10];                 // farmhouse: front facade at z = 14
export const PORCH = { x0: 9.5, x1: 18.5, z0: 14, z1: 16.6, h: 0.32 };
export const FARMER_PORCH: V3 = [13.4, PORCH.h, 15.6];
export const EMU_PORCH: V3 = [15.2, 0, 17.6];
export const TABLE: V3 = [7.5, 0, 20.5];                // picnic table
export const PILE: V3 = [10.4, 0, 20.6];                // the sandwich mountain
export const POSTER: V3 = [5.6, 1.55, 21.6];            // SANDWICHES WANTED on a post, faces +z
export const HAT_EMU: V3 = [1.5, 0, 26];
export const HAT_EMU2: V3 = [2.4, 0, 24.6];
export const PARADE = { x0: -9, x1: 9, z0: 36, z1: 56 };
export const NARR: V3 = [0, 0, 84];
export const DIAG: V3 = [0, 1.5, -900];                 // the analogy board (1.08 x 1.5 m, faces +z)
export const CHASE_Z = 46;                              // the bumpy paddock
export const CHARGE: V3 = [-62, 0, -30];                // the hook: open scrub west of the field

// ---------------- shots: one per script line ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(1), light: "day", sunAz: 130, sunEl: 55 },          // 20,000 birds beat an army with machine guns
  { id: 2, a: cut(1), b: cut(2), light: "day", sunAz: 120 },                // 1932: emus storm the wheat
  { id: 3, a: cut(2), b: cut(3), light: "day", sunAz: 120, sunEl: 58 },     // the army arrives
  { id: 4, a: cut(3), b: cut(4), light: "day", sunAz: 140 },                // "Birds? This'll take one afternoon!"
  { id: 5, a: cut(4), b: cut(5), light: "day", sunAz: 130, sunEl: 50 },     // the waterhole: open fire, the gun jams
  { id: 6, a: cut(5), b: cut(6), light: "day", sunAz: 120, sunEl: 60 },     // they scatter; frying pan vs flies
  { id: 7, a: cut(6), b: cut(7), light: "day", sunAz: 120 },                // bolt the gun on a truck, give chase
  { id: 8, a: cut(7), b: cut(8), light: "day", sunAz: 130, sunEl: 55 },     // the bumpy paddock
  { id: 9, a: cut(8), b: cut(9), light: "day", sunAz: 120 },                // after a week: fall back!
  { id: 10, a: cut(9), b: cut(10), light: "day", sunAz: 130, sunEl: 58 },   // ARMY 0 – EMUS 1
  { id: 11, a: cut(10), b: cut(11), light: "day", sunAz: 120, sunEl: 55 },  // they keep the jammed gun
  { id: 12, a: cut(11), b: cut(12), light: "day", sunAz: 140, sunEl: 50 },  // the swap on the porch
  { id: 13, a: cut(12), b: cut(13), light: "day", sunAz: 140, sunEl: 50 },  // "A free machine gun? Deal!"
  { id: 14, a: cut(13), b: cut(14), light: "golden", sunAz: 160, sunEl: 18 }, // next morning: the sandwiches are gone
  { id: 15, a: cut(14), b: cut(15), light: "day", sunAz: 130, sunEl: 55 },  // one emu in a soldier's hat
  { id: 16, a: cut(15), b: cut(16), light: "golden", sunAz: 160, sunEl: 14 }, // a second; then all 20,000 marching
  { id: 17, a: cut(16), b: cut(17), light: "golden", sunAz: 150, sunEl: 10 }, // "And how do I know all this?"
  { id: 18, a: cut(17), b: TOTAL, light: "golden", sunAz: 150, sunEl: 10 },   // "Because I was there."
  { id: 19, a: TOTAL + 50, b: TOTAL + 200, light: "golden", sunAz: 150, sunEl: 12 }, // Shorts cover still (never in the video)
];
export const XFADE: Record<number, number> = { 14: 8, 16: 8 };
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
export const FIRE0 = F.fire - 1;            // the gun opens fire (into the air: nobody is hit)
export const JAM = F.jams;                  // CLICK!
export const CLANK = F.bolt + 6;            // the gun is bolted onto the truck
export const FLIP = F.one10 - 2;            // scoreboard EMUS 0 -> 1
export const HAT_ON = F.wearing + 2;        // the hat lands on the emu's head
export const SWAP = F.swap + 4;             // the gun slides across to the farmer

/** the truck for shot id at frame f: position (wheels on the ground), heading yaw (0 = +x), body pitch/roll */
export type TruckPose = { p: V3; yaw: number; pitch: number; roll: number; on: boolean };
export const truckAt = (id: number, f: number): TruckPose => {
  const t = f / FPS;
  const still = (p: V3, yaw = 0): TruckPose => ({ p, yaw, pitch: 0, roll: 0, on: true });
  if (id === 3) { // drives in along the road and stops
    const u = easeOut((f - A(3)) / 34);
    return still([TRUCK_STOP[0] - 26 * (1 - u), 0, TRUCK_STOP[2]]);
  }
  if (id === 7) { // parked, then roars off after the emus
    const u = Math.max(0, (f - F.give + 4) / FPS);
    return still([TRUCK_STOP[0] + 3.5 * u * u + 2 * u, 0, TRUCK_STOP[2]]);
  }
  if (id === 8) { // bouncing across the paddock (+x), the cab nodding and rocking
    const x = 14 + 6.5 * (t - A(8) / FPS);
    return { p: [x, 0.16 * Math.abs(Math.sin(t * 8.5)), CHASE_Z], yaw: 0, pitch: 0.07 * Math.sin(t * 8.5 + 0.6), roll: 0.06 * Math.sin(t * 6.1), on: true };
  }
  if (id === 9) { // pulls out along the road (-x)
    const u = Math.max(0, (f - F.pulls + 6) / FPS);
    return { p: [TRUCK_STOP[0] - 2.6 * u * u - 1.5 * u, 0, TRUCK_STOP[2]], yaw: Math.PI, pitch: 0, roll: 0, on: true };
  }
  if (id >= 4 && id <= 6) return still(TRUCK_STOP);
  if (id === 19) return still(COVER_TRUCK, Math.PI); // fleeing toward -x on the horizon
  return { ...still([0, -50, 0]), on: false }; // gone for good
};
/** a point on the truck (local: x forward, y up, z left->right of the cab) in world space */
export const onTruck = (tp: TruckPose, lx: number, ly: number, lz: number): V3 => {
  const c = Math.cos(tp.yaw), s = Math.sin(tp.yaw);
  return [tp.p[0] + lx * c + lz * s, tp.p[1] + ly + lx * tp.pitch * 0.6, tp.p[2] - lx * s + lz * c];
};
/** the emu that jogs alongside the truck in shot 8 and overtakes it */
export const jogEmu = (f: number): V3 => {
  const tp = truckAt(8, f);
  return [tp.p[0] - 1.2 + 0.11 * Math.max(0, f - (F.emus8 - 4)), 0, CHASE_Z + 3.0];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 44, roll: 0, ...c });
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** one camera setup: frame `box` seen from azimuth az (deg; 0 = from +z, 90 = from +x) with `lens`;
 *  rise = lens height above the box centre (m); creep rate per frame, optional punch-in at p0 */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number;
  /** glide into this setup over `dur` frames instead of cutting */
  dur?: number;
  /** blur at infinity (px at 1080 wide) */
  blur?: number;
  note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** person box: whole body (feet at p) */
const body = (p: V3, w = 0.9, h = 2.15): Box => bx([p[0], p[1] + h / 2, p[2]], w, h, 0.4);
/** head + shoulders of a person (CU) */
const headB = (p: V3, dy = 0): Box => bx([p[0], p[1] + HY - 0.1 + dy, p[2]], 0.62, 0.78, 0.3);
/** an emu: whole bird / head + neck CU */
const emuB = (p: V3, sc = 1): Box => bx([p[0] + 0.12 * sc, p[1] + 0.9 * sc, p[2]], 1.15 * sc, 1.85 * sc, 0.4);
const emuHead = (p: V3, sc = 1): Box => bx([p[0] + 0.45 * sc, p[1] + EHY * sc - 0.12, p[2]], 0.7 * sc, 0.8 * sc, 0.3);

const tp3 = (f: number) => truckAt(3, f), tp7 = (f: number) => truckAt(7, f), tp8 = (f: number) => truckAt(8, f), tp9 = (f: number) => truckAt(9, f);
const truckBox = (tp: TruckPose): Box => bx([tp.p[0], 1.25, tp.p[2]], 4.8, 2.6, 2.2);

export const SETUPS: Record<number, Setup[]> = {
  1: [
    { f: 0, box: bx([CHARGE[0], 1.0, CHARGE[2] - 3], 6.0, 2.0, 6), az: 0, lens: LENS.wide, rise: -0.35, rate: 0.004, blur: 0, note: "wall of emus charging" },
    { f: F.army1 - 2, box: headB(HIDE), az: 175, lens: LENS.portrait, rate: 0.003, p0: F.machine1, punch: 0.008, blur: 13, note: "gunner sweating" },
    { f: F.guns1 - 4, box: emuB(GUN_LEFT), az: 10, lens: LENS.portrait, rise: -0.3, rate: 0.003, roll: 0.04, blur: 12, note: "emu, foot on the gun" },
  ],
  2: [
    { f: A(2), box: bx([SIGN_ROAD[0] + 0.4, 1.35, SIGN_ROAD[2] - 0.6], 3.0, 2.7, 1.5), az: 8, lens: LENS.normal, rate: 0.0025, blur: 8, note: "WESTERN AUSTRALIA 1932" },
    { f: F.emus2 - 2, box: bx([0, 1.1, FAR_FENCE_Z + 2], 5.5, 2.2, 3), az: 0, lens: LENS.wide, rise: 0.6, rate: 0.003, blur: 0, note: "emus leap the far fence" },
    { f: F.wheat - 3, box: bx([3.1, 1.0, FENCE_Z - 0.8], 2.6, 2.0, 1.8), az: 4, lens: LENS.normal, fill: 0.5, rate: 0.003, p0: F.wheat + 4, punch: 0.006, blur: 10, note: "pecking by the WHEAT sign" },
    { f: F.farmers2 - 4, box: headB(FARMER_GATE), az: 180, lens: LENS.portrait, rate: 0.003, p0: F.vanish - 6, punch: 0.008, blur: 13, note: "farmer CU" },
    { f: F.crops - 3, box: bx([0, 0.8, -28], 16, 2, 18), az: 0, lens: LENS.wide, rise: 8, rate: 0.002, blur: 0, note: "the field full of emus" },
  ],
  3: [
    { f: A(3), box: (f) => truckBox(tp3(f)), az: 20, lens: LENS.wide, rate: 0.002, blur: 0, note: "the army truck drives in" },
    { f: F.soldiers3 - 3, box: bx([-4.6, 1.08, -0.2], 3.0, 2.15, 1.5), az: 0, lens: LENS.normal, rate: 0.003, blur: 10, note: "three soldiers salute" },
    { f: F.two - 3, box: bx([TRUCK_STOP[0] - 1.3, 1.25, TRUCK_STOP[2]], 1.9, 0.9, 1.4), az: 10, lens: LENS.portrait, rise: 0.4, rate: 0.003, p0: F.machine3, punch: 0.007, blur: 12, note: "two Lewis guns" },
  ],
  4: [
    { f: A(4), box: headB(OFFICER_P), az: 6, lens: LENS.portrait, rate: 0.003, p0: F.birds4 + 2, punch: 0.008, roll: 0.04, blur: 13, note: "officer CU laughing" },
    { f: F.take - 4, box: bx([-4.0, 1.25, -0.4], 2.4, 2.4, 2.2), az: 12, lens: LENS.normal, fill: 0.5, rate: 0.003, p0: F.afternoon, punch: 0.007, roll: -0.04, blur: 11, note: "officer + nervous farmer" },
  ],
  5: [
    { f: A(5), box: bx([HIDE[0], 0.8, HIDE[2]], 2.6, 1.6, 1.4), az: 180, lens: LENS.normal, rise: -0.2, rate: 0.003, blur: 10, note: "soldiers hide in the tussocks" },
    { f: F.thousand - 3, box: bx([WATER[0], 1.0, WATER[2] - 1], 10, 2, 8), az: 20, lens: LENS.wide, rise: 3.5, rate: 0.002, blur: 0, note: "a thousand emus at the waterhole" },
    { f: F.open - 4, box: bx([HIDE[0] + 0.2, 0.95, HIDE[2]], 1.7, 1.5, 1), az: 172, lens: LENS.portrait, rate: 0.003, p0: FIRE0, punch: 0.007, blur: 12, note: "open fire (into the air)" },
    { f: F.jams - 3, box: bx([HIDE[0] + 0.25, 0.75, HIDE[2] - 0.2], 1.3, 1.1, 0.8), az: 168, lens: LENS.portrait, fill: 0.46, rate: 0.003, p0: JAM, punch: 0.008, roll: 0.05, blur: 14, note: "CLICK!" },
  ],
  6: [
    { f: A(6), box: bx([-40, 0.8, 14], 13, 1.6, 13), az: 15, lens: LENS.wide, rise: 11, rate: 0.0018, blur: 0, note: "the flock splits" },
    { f: F.scatter - 3, box: body([-38, 0, 36]), az: 190, lens: LENS.normal, rate: 0.003, blur: 9, note: "groups zip past a dizzy soldier" },
    { f: F.like - 4, box: bx([DIAG[0], DIAG[1], DIAG[2]], 1.08, 1.5, 0.1), az: 0, lens: LENS.normal, rise: 0, lift: 0.04, rate: 0.0018, blur: 0, note: "pan board" },
    { f: F.frying - 4, box: bx([DIAG[0] + 0.12, DIAG[1] + 0.1, DIAG[2]], 0.7, 0.95, 0.1), az: 0, lens: LENS.normal, rise: 0, lift: 0.04, rate: 0.003, p0: F.pan, punch: 0.007, blur: 0, note: "pan board closer" },
  ],
  7: [
    { f: A(7), box: bx([TRUCK_STOP[0] - 1.2, 1.55, TRUCK_STOP[2]], 1.9, 1.9, 1.8), az: 25, lens: LENS.normal, fill: 0.5, rate: 0.003, p0: CLANK, punch: 0.008, blur: 10, note: "bolting the gun on" },
    { f: F.give - 4, box: (f) => truckBox(tp7(f)), az: -30, lens: LENS.wide, rate: 0.002, blur: 0, note: "truck roars off" },
  ],
  8: [
    { f: A(8), box: (f) => truckBox(tp8(f)), az: 20, lens: LENS.wide, rate: 0.0015, blur: 6, note: "truck bouncing" },
    { f: F.gunner - 3, box: (f) => { const p = onTruck(tp8(f), -1.2, 1.0, 0); return bx([p[0], p[1] + 1.25, p[2]], 1.3, 1.5, 0.8); }, az: 15, lens: LENS.portrait, rate: 0.002, blur: 11, note: "gunner flopping" },
    { f: F.emus8 - 4, box: (f) => { const e = jogEmu(f); return bx([e[0] - 0.9, 1.1, e[2] - 1.2], 4.2, 2.3, 4); }, az: 12, lens: LENS.wide, rate: 0.0015, blur: 4, note: "emu jogs past the truck" },
  ],
  9: [
    { f: A(9), box: headB(OFFICER_P), az: -8, lens: LENS.portrait, rate: 0.003, p0: F.week, punch: 0.007, blur: 13, note: "officer red, steaming" },
    { f: F.pulls - 3, box: (f) => { const t = truckAt(9, f); return bx([t.p[0] + 1.5, 1.3, ROAD_Z + 1.5], 4.6, 2.6, 4); }, az: 12, lens: LENS.wide, rate: 0.0015, blur: 0, note: "truck pulls out" },
    { f: F.fall1 - 4, box: (f) => { const p = onTruck(tp9(f), -1.3, 1.0, 0); return bx([p[0], p[1] + 1.15, p[2]], 1.6, 1.9, 1); }, az: 20, lens: LENS.portrait, rate: 0.002, blur: 11, note: "FALL BACK!" },
  ],
  10: [
    { f: A(10), box: bx([SCORE[0], 2.0, SCORE[2] + 0.8], 3.4, 3.4, 2), az: 4, lens: LENS.normal, rate: 0.0025, p0: FLIP, punch: 0.008, blur: 7, note: "scoreboard + cheering emus" },
  ],
  11: [
    { f: A(11), box: bx([GUN_LEFT[0] + 0.3, 1.0, GUN_LEFT[2] - 0.3], 3.6, 2.0, 3), az: 10, lens: LENS.normal, rate: 0.0025, blur: 9, note: "emus round the gun" },
    { f: F.keep - 3, box: emuB(GUN_LEFT), az: 12, lens: LENS.portrait, rise: 0.1, fill: 0.52, rate: 0.003, p0: F.jammed, punch: 0.007, blur: 12, note: "emu pats the gun" },
  ],
  12: [
    { f: A(12), box: bx([14.3, 1.2, 16.6], 2.3, 2.3, 2.4), az: 18, lens: LENS.normal, fill: 0.5, rate: 0.0025, p0: SWAP, punch: 0.006, blur: 10, note: "the swap on the porch" },
    { f: F.sandwiches - 4, box: bx([PILE[0] + 0.6, 1.25, PILE[2] + 0.5], 4.0, 2.5, 2.5), az: 8, lens: LENS.wide, rise: -0.4, rate: 0.003, p0: F.sandwiches, punch: 0.006, blur: 6, note: "the sandwich mountain" },
  ],
  13: [
    { f: A(13), box: headB(FARMER_PORCH, -0.1), az: 10, lens: LENS.portrait, rate: 0.003, p0: F.deal, punch: 0.01, roll: 0.05, blur: 13, note: "farmer hugs the gun" },
  ],
  14: [
    { f: A(14), box: bx([TABLE[0] + 0.6, 1.1, TABLE[2] - 0.3], 2.1, 2.2, 2), az: 6, lens: LENS.normal, rate: 0.0025, p0: F.gone, punch: 0.007, blur: 9, note: "empty table, farmer ??" },
    { f: F.nobody - 3, box: bx([POSTER[0], POSTER[1], POSTER[2]], 0.95, 1.25, 0.1), az: 0, lens: LENS.portrait, rise: 0, lift: 0.24, fill: 0.5, rate: 0.003, blur: 9, note: "SANDWICHES WANTED" },
  ],
  15: [
    { f: A(15), box: bx([HAT_EMU[0] + 0.2, 0.95, HAT_EMU[2]], 1.6, 1.9, 1), az: 10, lens: LENS.portrait, rate: 0.0025, blur: 10, note: "the hat lands" },
    { f: F.hat - 3, box: emuHead(HAT_EMU), az: 14, lens: LENS.tele, rate: 0.003, p0: F.hat, punch: 0.007, roll: 0.04, blur: 13, note: "emu in a hat CU" },
  ],
  16: [
    { f: A(16), box: bx([2.0, 1.0, 25.2], 1.8, 1.9, 2), az: 10, lens: LENS.normal, rate: 0.003, blur: 10, note: "a second hat" },
    { f: F.all16 - 3, box: bx([0, 1.0, 44], 10, 2, 14), az: 0, lens: LENS.wide, rise: 1.6, rate: 0.002, blur: 0, note: "20,000 marching at sunset" },
    { f: F.marching - 3, box: bx([0, 0.6, PARADE.z0 + 0.4], 3.4, 1.2, 1), az: 0, lens: LENS.normal, rise: -0.32, rate: 0.002, blur: 8, note: "feet in step" },
  ],
  17: [
    { f: A(17), box: bx([NARR[0] + 0.35, 1.3, NARR[2]], 0.9, 1.0, 0.4), az: 8, lens: LENS.portrait, lift: 0.08, fill: 0.55, rate: 0.003, blur: 13, note: "narrator CU" },
  ],
  19: [
    { f: TOTAL + 50, box: bx([NARR[0] + 0.25, 1.0, NARR[2]], 1.15, 1.9, 0.5), az: 8, lens: LENS.portrait, rise: -0.55, lift: 0.04, fill: 0.62, rate: 0, blur: 10, note: "cover: the veteran" },
  ],
  18: [
    { f: A(18), box: bx([NARR[0] + 0.35, 1.3, NARR[2]], 0.9, 1.0, 0.4), az: 8, lens: LENS.portrait, lift: 0.08, fill: 0.55, rate: 0.0, blur: 13, note: "narrator CU (hold)" },
    { f: A(18) + 4, box: bx([NARR[0] + 0.2, 1.0, NARR[2]], 1.15, 1.85, 0.6), az: 8, lens: LENS.portrait, lift: 0.1, rate: 0.0, dur: 22, blur: 11, note: "pull back: medals + sandwich" },
  ],
};
/** the parade marches along +x: x of column c at frame f (wraps inside the parade ground) */
export const marchX = (c: number, f: number) => { const w = PARADE.x1 - PARADE.x0 + 6; return PARADE.x0 - 3 + ((((c * 2.1 + 1.3 * f / FPS) % w) + w) % w); };

// ---------------- setups -> camera ----------------
const dirOf = (az: number): V3 => [Math.sin((az * Math.PI) / 180), 0, Math.cos((az * Math.PI) / 180)];
const boxAt = (s: Setup, f: number) => (typeof s.box === "function" ? s.box(f) : s.box);
const fitCache = new Map<Setup, { pos: V3; look: V3; c0: V3 }>();
const setupCam = (s: Setup, f: number): Cam => {
  let fc = fitCache.get(s);
  if (!fc) {
    const b0 = boxAt(s, s.f);
    const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: s.fill ?? 0.6, fillH: 0.58, lift: s.lift ?? 0.18, rise: s.rise ?? 0.25 * b0.h });
    fc = { pos: r.pos, look: r.look, c0: b0.c };
    fitCache.set(s, fc);
  }
  const b = boxAt(s, f), off: V3 = [b.c[0] - fc.c0[0], b.c[1] - fc.c0[1], b.c[2] - fc.c0[2]];
  const k = pushK(f, s.f, s.rate ?? 0.0025) * (s.p0 !== undefined && s.punch ? pushK(f, s.p0, 0, s.punch, 30) : 1);
  const look = add(fc.look, off), pos0 = add(fc.pos, off);
  const pos: V3 = [look[0] + (pos0[0] - look[0]) * k, look[1] + (pos0[1] - look[1]) * k, look[2] + (pos0[2] - look[2]) * k];
  return { pos, look, fov: s.lens, roll: s.roll ?? 0 };
};
const run = (keys: Setup[], f: number) => {
  let cur = setupCam(keys[0], f);
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.dur ? mixCam(cur, setupCam(k, f), glide((f - k.f) / k.dur)) : setupCam(k, f);
  }
  return cur;
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.birds1), 0.5], [T(F.guns1), 0.5], [T(F.stormed), 0.5], [T(F.vanish), 0.4], [T(F.sends), 0.3],
  [T(F.afternoon), 0.6], [T(FIRE0), 0.5], [T(FIRE0 + 6), 0.3], [T(JAM), 0.9], [T(F.scatter), 0.4], [T(F.pan), 0.6], [T(CLANK), 0.7],
  [T(F.chase), 0.4], [T(F.bumpy), 0.5], [T(F.aim), 0.4], [T(F.fall1), 0.6], [T(F.fall2), 0.5], [T(FLIP), 0.9], [T(F.keep), 0.4],
  [T(SWAP), 0.4], [T(F.sandwiches), 0.6], [T(F.deal), 0.8], [T(F.gone), 0.6], [T(HAT_ON), 0.6], [T(F.all16), 0.4], [T(F.step), 0.4]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(SETUPS[id], f), a = kickAt(T(f));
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
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const s = shotAt(f), keys = SETUPS[s.id];
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
  return { cInf: keys[i].blur ?? 8 };
};

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
/** the cover: the medalled veteran emu towers over the camera at sunset, sandwich in beak; far behind him the army truck flees in a dust cloud */
export const COVER_F = TOTAL + 100;
export const COVER_EMU: V3 = [NARR[0], 0, NARR[2]];
export const COVER_TRUCK: V3 = [NARR[0] - 13, 0, NARR[2] - 38]; // small on the horizon, left of the emu, inside the frame // left of the emu, clear of his body
