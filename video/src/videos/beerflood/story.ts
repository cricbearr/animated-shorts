// Timeline of "London's Beer Tsunami": shots cut on the script lines (beats.ts, generated from the voice's word times),
// the St Giles set (New Street running +z from the brewery's back wall), the flood physics (front, crest, base level),
// and the camera grammar of the bridge short: cuts on big reframes, smootherstep glides, every hold creeps
// (0.15-0.35 %/f, ~0.6 %/f on punch words), 4-5 deg rolls on emphasis, 7-frame flip kicks on impacts.
import { TOTAL, SEG, F } from "./beats";
export { TOTAL, SEG, F };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- the set (metres) ----------------
/** New Street: x in [-SW, SW], from the brewery's back wall (outer face at z = WALL_Z) toward +z */
export const SW = 4, WALL_Z = -8, WALL_T = 0.6, STREET_END = 140;
/** the brewery storehouse: x in [-BX, BX], z in [BZ0, WALL_Z], walls BH tall */
export const BX = 18, BZ0 = -40, BH = 13;
/** the part of the back wall that bursts: x in [-GAP, GAP] */
export const GAP = 6;
export const VAT_R = 4.4, VAT_H = 6.7;
export const VAT_A: V3 = [-6.5, 0, -25]; // the one that bursts
export const VAT_B: V3 = [6.5, 0, -27];  // the neighbour (its stopcock is knocked off)
export const HOOPS = [0.95, 1.85, 2.75, 3.65, 4.55, 5.45, 6.3];
export const TAP: V3 = [VAT_B[0] - VAT_R - 0.25, 0.55, VAT_B[2]];
/** hogsheads standing in two tiers along the inside of the back wall */
export const BARREL_R = 0.42, BARREL_H = 1.05;
export const BARRELS: V3[] = [];
for (let tier = 0; tier < 2; tier++) for (let i = 0; i < 35; i++) BARRELS.push([-16.2 + i * 0.95, tier * (BARREL_H + 0.02), WALL_Z - WALL_T - BARREL_R - 0.12]);
/** the two houses on the east side that the flood knocks over (front on x = SW, body toward +x) */
export const FALLERS = [{ z: 24.5, w: 9, h: 8.4, si: 2, beat: "destroyed" as const }, { z: 33.5, w: 7, h: 7, si: 5, beat: "collapsed" as const }];
export const TAVERN = { z: 47, w: 9, h: 8.4, si: 6 }; // west side
export const CREW = { clerk: [-3.9, 0, -18.2] as V3, worker: [-2.55, 0, -17.6] as V3 };
export const ROOM: V3 = [0, 0, -400];   // the excise office
export const DESK = { x: 0.35, z: -401.7, w: 1.9, d: 0.85, h: 0.8 };
export const WINDOW = { x: -1.9, y0: 1.0, y1: 2.55, w: 1.25 };
export const CANDLES: V3 = [0, 0, -600]; // the candle window
export const SILL_Y = 1.12;
export const SEAT: V3 = [-1.4, 0, 50]; // the hangover man's barrel (end shot)

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => SEG[i] - 4; // cut a few frames before each script line
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(1), light: "day", sunAz: 120 },          // hook: the wave towers over New Street
  { id: 2, a: cut(1), b: cut(2), light: "day", sunAz: 110 },     // not a pub fight -> St Giles, 1814
  { id: 3, a: cut(2), b: cut(3), light: "day", sunAz: 120 },     // here's what happened: the brewery
  { id: 4, a: cut(3), b: cut(4), light: "day", sunAz: 100 },     // inside: barrels, the giant vats
  { id: 5, a: cut(4), b: cut(5), light: "day", sunAz: 110 },     // the hoop slips off
  { id: 6, a: cut(5), b: cut(7), light: "day", sunAz: 115 },     // panic? the clerk; not the first time
  { id: 7, a: cut(7), b: cut(8), light: "day", sunAz: 115 },     // "eh, it'll be fine"
  { id: 8, a: cut(8), b: cut(9), light: "day", sunAz: 130 },     // it was NOT fine
  { id: 9, a: cut(9), b: cut(10), light: "day", sunAz: 100 },    // an hour later: the vat bursts
  { id: 10, a: cut(10), b: cut(11), light: "day", sunAz: 110 },  // the neighbouring vat, the barrels
  { id: 11, a: cut(11), b: cut(12), light: "day", sunAz: 120 },  // the wall gives; the wave down the street
  { id: 12, a: cut(12), b: cut(13), light: "day", sunAz: 115 },  // houses fall, people swept away
  { id: 13, a: cut(13), b: cut(14), light: "day", sunAz: 120 },  // not a comedy: the flooded street
  { id: 14, a: cut(14), b: cut(15), light: "golden", sunAz: 35, sunEl: 10 }, // eight people died: candles
  { id: 15, a: cut(15), b: cut(16), light: "day", sunAz: 110 },  // the twist: the excise office
  { id: 16, a: cut(16), b: cut(17), light: "day", sunAz: 110 },  // the refund
  { id: 17, a: cut(17), b: cut(19), light: "day", sunAz: 110 },  // the window; "beer money"
  { id: 18, a: cut(19), b: TOTAL, light: "golden", sunAz: 10, sunEl: 8 },    // sunset: the worst hangover
];
export const XFADE: Record<number, number> = { 4: 8, 14: 12, 15: 10, 18: 10 };
export const FLASH_AT = cut(1);
export const BLACK_A = TOTAL - 14, BLACK_B = TOTAL - 3;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story physics ----------------
/** the hoop that slips: its height on the vat (starts sliding ~14 f before "slipped", clangs down 3 f after) */
export const HOOP_SLIDE0 = F.slipped - 14, HOOP_LAND = F.slipped + 3;
export const hoopY = (f: number) => {
  if (f < HOOP_SLIDE0) return HOOPS[0];
  const u = clamp01((f - HOOP_SLIDE0) / (HOOP_LAND - HOOP_SLIDE0));
  return HOOPS[0] + (0.06 - HOOPS[0]) * u * u;
};
/** staves bulge outward before the burst (m) */
export const bulge = (f: number) => (f < F.not - 6 ? 0 : 0.05 + 0.3 * smooth((f - F.not + 6) / Math.max(10, F.exploded - F.not + 6)) ** 2);
export const BURST = F.exploded;
/** brewery floor flood level inside the storehouse */
export const poolY = (f: number) => (f < BURST ? -0.2 : 0.02 + 1.3 * smooth((f - BURST) / 140));
/** frame each hogshead bursts (chain reaction along the row, far end first) */
export const barrelBurst = (i: number) => F.smashed + Math.round((i % 35) * 1.1) + (i >= 35 ? 1 : 0);
/** the back wall gives way */
export const WALL_GO = F.suddenly + 4;

/** flood state: front z (centre line), crest height, base level behind the crest, and how far back the beer reaches */
export type Flood = { on: boolean; zf: number; hc: number; hb: number; zb: number; t: number };
const NONE: Flood = { on: false, zf: -99, hc: 0, hb: 0, zb: -99, t: 0 };
/** the real flood: tau seconds after the wall gives */
export const floodAt = (f: number): Flood => {
  const tau = (f - WALL_GO) / FPS;
  if (tau < 0) return NONE;
  const zf = WALL_Z - 1 + 78 * (1 - Math.exp(-tau / 6.5));
  return { on: true, zf, hc: 4.6 * Math.exp(-tau / 16) + 0.3, hb: 1.9 * Math.exp(-tau / 11) + 0.45, zb: WALL_Z - 1.5, t: f / FPS };
};
/** the hook (a flash-forward): the wave is already halfway down the street and rolls over the lens */
const hookFlood = (f: number): Flood => {
  const k = f / Math.max(1, F.killed);
  const zf = f < F.killed ? 30 + 24 * k : 54 + 12 * ((f - F.killed) / Math.max(1, cut(1) - F.killed)) ** 1.3;
  return { on: true, zf, hc: 4.6, hb: 1.9, zb: 0, t: f / FPS };
};
export const floodFor = (id: number, f: number): Flood => {
  if (id === 1) return hookFlood(f);
  if (id === 11 || id === 12) return floodAt(f);
  if (id === 13) return { on: true, zf: STREET_END, hc: 0.85, hb: 0.85, zb: WALL_Z - 1.5, t: f / FPS }; // the street under a metre of beer
  return NONE;
};
/** height of the beer surface (world y) at x, z; <= 0 where there is none */
export const beerY = (x: number, z: number, fl: Flood) => {
  if (!fl.on || z < fl.zb) return -0.1;
  const zfx = fl.zf + 0.7 * Math.cos((Math.PI * x) / (2 * SW + 0.2)); // the middle runs ahead
  const s = zfx - z;
  if (s < -0.9) return -0.1;
  const t = fl.t;
  if (s < 0) { const u = (s + 0.9) / 0.9; return fl.hc * Math.pow(u, 0.55) * (0.97 + 0.03 * Math.sin(3 * x + 5 * t)); }
  const crest = fl.hb + (fl.hc - fl.hb) * Math.exp(-((s / 4.2) ** 2));
  const rip = 0.09 * Math.sin(0.85 * z - 4.5 * t + 1.3 * x) + 0.06 * Math.sin(1.7 * z + 3.1 * t - 2.1 * x);
  return Math.max(0.03, crest + rip * Math.min(1, fl.hb));
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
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
/** steady creep from f0 with a punch from p0 */
const push2 = (f: number, f0: number, rate: number, p0: number, punch: number, n = 30) => pushK(f, f0, rate) * pushK(f, p0, 0, punch, n);
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const A = (i: number) => SHOTS[i - 1].a;

/** the swept-away people ride just behind the crest */
export const sweptZ = (f: number) => floodAt(f).zf - 4.2;
const R = ROOM, C = CANDLES;
const S1a = (f: number) => dolly([1.3, 0.9, 67], [-0.4, 3.4, 44], push2(f, 0, 0.0022, F.beer, 0.006), { fov: 46, roll: 0.03 });
const S1b = (f: number) => dolly([0.6, 0.55, 69.5], [0.2, 4.2, 58], pushK(f, F.killed, 0.004), { fov: 52, roll: -0.05 });
const S2a = (f: number) => dolly([3.0, 1.55, TAVERN.z + 5.4], [-1.5, 1.4, TAVERN.z - 0.4], push2(f, A(2), 0.0022, F.fight, 0.006), { fov: 40 });
const S2b = (f: number) => dolly([17, 30, 78], [0, 4, 0], pushK(f, F.actual, 0.0025), { fov: 46 });
const S3a = (f: number) => dolly([2.6, 2.0, 15], [0, 7.5, WALL_Z], push2(f, A(3), 0.003, F.here, 0.006), { fov: 48, roll: 0.03 });
const S4a = (f: number) => dolly([13.2, 1.15, -12.6], [4, 1.0, -9.8], pushK(f, A(4), 0.003), { fov: 42 });
const S4b = (f: number) => dolly([4.2, 1.3, -12.9], [-6.2, 5.0, -24.5], pushK(f, F.enormous, 0.0022), { fov: 52, roll: 0.035 });
const HV: V3 = [VAT_A[0] + 0.9, 0.7, VAT_A[2] + VAT_R + 0.1]; // where the hoop comes down, on the vat's front
const S5a = (f: number) => dolly([HV[0] + 1.6, 1.35, HV[2] + 3.2], [HV[0], 0.75, HV[2]], push2(f, A(5), 0.0025, F.slipped, 0.007), { fov: 40, roll: 0.03 });
const CL = CREW.clerk, WK = CREW.worker;
const S6a = (f: number) => dolly([CL[0] + 1.9, 1.62, CL[2] + 3.4], [CL[0] + 0.1, 1.25, CL[2]], push2(f, A(6), 0.0022, F.first, 0.005), { fov: 40 });
const S7a = (f: number) => dolly([(CL[0] + WK[0]) / 2 + 0.9, 1.5, CL[2] + 4.6], [(CL[0] + WK[0]) / 2, 1.2, CL[2] + 0.2], push2(f, A(7), 0.0025, F.fine, 0.006), { fov: 40, roll: -0.03 });
const S8a = (f: number) => dolly([VAT_A[0] + 2.0, 0.55, VAT_A[2] + VAT_R + 2.6], [VAT_A[0] - 0.2, 3.8, VAT_A[2] + VAT_R - 0.4], push2(f, A(8), 0.003, F.not, 0.008), { fov: 50, roll: 0.05 });
const S9a = (f: number) => dolly([9.0, 3.1, -10.8], [-5.2, 3.6, -24.5], push2(f, A(9), 0.0022, F.exploded, 0.007), { fov: 46 });
const S10a = (f: number) => dolly([TAP[0] - 3.2, 1.45, TAP[2] + 4.6], [TAP[0] + 0.6, 1.1, TAP[2] + 0.2], push2(f, A(10), 0.0025, F.neighbouring, 0.006), { fov: 42 });
const S10b = (f: number) => dolly([15.2, 1.7, -14.6], [3, 1.05, WALL_Z - 1.2], pushK(f, F.smashed, 0.003, 0.006, 30), { fov: 44, roll: -0.035 });
const S11a = (f: number) => dolly([1.8, 2.2, 26], [0, 5.0, WALL_Z], push2(f, A(11), 0.0012, F.suddenly, 0.004), { fov: 42, roll: 0.03 });
const S11b = (f: number) => { const z = floodAt(f).zf; return { pos: [6, 26, z + 12], look: [0, 1, z - 4], fov: 46 } as Shot; };
const S12a = (f: number) => dolly([-3.2, 2.8, 57], [5.5, 4.0, 29], pushK(f, A(12), 0.0022, 0.005, 30), { fov: 44 });
const S12b = (f: number) => { const z = sweptZ(f); return { pos: [-3.1, 3.5, z + 7.6], look: [0.4, 1.8, z - 0.3], fov: 44, roll: 0.03 } as Shot; };
const S13a = (f: number) => dolly([2.6, 2.1, 56], [-0.6, 1.4, 40], pushK(f, A(13), 0.002), { fov: 42 });
const S14a = (f: number) => dolly([C[0] + 0.18, SILL_Y + 0.22, C[2] + 1.95], [C[0], SILL_Y + 0.12, C[2]], pushK(f, A(14), 0.0018), { fov: 40 });
const S15a = (f: number) => dolly([R[0] + 1.3, 1.75, R[2] + 3.8], [R[0] + 0.1, 1.3, DESK.z - 0.4], push2(f, A(15), 0.0022, F.twist, 0.006), { fov: 42 });
const S16a = (f: number) => dolly([DESK.x + 0.55, 1.45, DESK.z + 3.6], [DESK.x + 0.45, 1.15, DESK.z], push2(f, A(16), 0.0022, F.refund, 0.006), { fov: 40 });
const WV: V3 = [R[0] + WINDOW.x, (WINDOW.y0 + WINDOW.y1) / 2, R[2] - 3.5];
const S17a = (f: number) => dolly([WV[0] + 0.35, WV[1] + 0.05, WV[2] + 3.1], WV, push2(f, A(17), 0.0025, F.disaster, 0.006), { fov: 40 });
const TX: V3 = [DESK.x, 1.55, DESK.z - 0.6];
const S17b = (f: number) => dolly([TX[0] + 0.45, TX[1] + 0.02, TX[2] + 2.0], TX, push2(f, F.saying - 6, 0.0025, F.money, 0.008), { fov: 40 });
const S18a = (f: number) => dolly([3.0, 3.3, 44], [-0.6, 3.0, 4], pushK(f, A(18), 0.0022), { fov: 44 });
const SH: V3 = [SEAT[0], 1.85, SEAT[2] + 0.55];
const S18b = (f: number) => dolly([SH[0] + 0.5, SH[1] - 0.05, SH[2] + 2.3], SH, push2(f, F.worst - 4, 0.0025, F.hangover, 0.006), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: F.killed, cut: true, s: S1b }],
  2: [{ f: A(2), s: S2a }, { f: F.actual, cut: true, s: S2b }],
  3: [{ f: A(3) - 6, s: S3a }],
  4: [{ f: A(4) - 6, s: S4a }, { f: F.enormous - 10, dur: 32, s: S4b }],
  5: [{ f: A(5), s: S5a }, { f: F.slipped - 4, dur: 20, s: rolled(S5a, -0.035) }],
  6: [{ f: A(6), s: S6a }],
  7: [{ f: A(7), s: S7a }],
  8: [{ f: A(8), s: S8a }],
  9: [{ f: A(9), s: S9a }],
  10: [{ f: A(10), s: S10a }, { f: F.smashed, cut: true, s: S10b }],
  11: [{ f: A(11), s: S11a }, { f: F.gallons, cut: true, s: S11b }],
  12: [{ f: A(12), s: S12a }, { f: F.people, cut: true, s: S12b }],
  13: [{ f: A(13), s: S13a }],
  14: [{ f: A(14) - 6, s: S14a }],
  15: [{ f: A(15) - 5, s: S15a }],
  16: [{ f: A(16), s: S16a }],
  17: [{ f: A(17), s: S17a }, { f: F.saying - 6, cut: true, s: S17b }],
  18: [{ f: A(18) - 5, s: S18a }, { f: F.worst - 4, cut: true, s: S18b }],
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.beer), 0.5], [T(F.killed), 0.6], [T(HOOP_LAND), 0.6], [T(F.not), 0.5], [T(F.exploded), 1.2],
  [T(F.neighbouring), 0.5], [T(F.smashed + 2), 0.5], [T(F.suddenly), 0.9], [T(F.destroyed), 0.7], [T(F.collapsed), 0.6],
  [T(F.refund), 0.4], [T(F.money), 0.5]];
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
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const at = (p: V3) => () => p;
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },
  { f: F.killed, cInf: 0 },
  { f: A(2), cInf: 11, focus: at([-1.4, 1.5, TAVERN.z - 0.4]) },
  { f: F.actual, cInf: 0 },
  { f: A(3), cInf: 0 },
  { f: A(4), cInf: 8, focus: at([7, 1.0, -9.8]) },
  { f: F.enormous, cInf: 0 },
  { f: A(5), cInf: 13, focus: at(HV) },
  { f: A(6), cInf: 11, focus: at([CL[0], 1.55, CL[2]]) },
  { f: A(7), cInf: 10, focus: at([(CL[0] + WK[0]) / 2, 1.5, CL[2]]) },
  { f: A(8), cInf: 9, focus: at([VAT_A[0], 2.5, VAT_A[2] + VAT_R]) },
  { f: A(9), cInf: 0 },
  { f: A(10), cInf: 10, focus: at(TAP) },
  { f: F.smashed, cInf: 7, focus: at([6, 1.0, WALL_Z - 1.2]) },
  { f: A(11), cInf: 0 },
  { f: A(12), cInf: 0 },
  { f: F.people, cInf: 7, focus: (f) => [0, 1.8, sweptZ(f)] },
  { f: A(13), cInf: 0 },
  { f: A(14), cInf: 13, focus: at([C[0], SILL_Y + 0.12, C[2] + 0.12]) },
  { f: A(15), cInf: 8, focus: at([DESK.x, 1.4, DESK.z - 0.5]) },
  { f: A(16), cInf: 10, focus: at([DESK.x + 0.4, 1.3, DESK.z - 0.2]) },
  { f: A(17), cInf: 6, focus: at([WV[0], WV[1], WV[2] + 0.1]) },
  { f: F.saying - 6, cInf: 13, focus: at(TX) },
  { f: A(18), cInf: 0 },
  { f: F.worst - 4, cInf: 13, focus: at(SH) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: A(13), b: SHOTS[12].b, kit: "cart", pos: [2.5, 0, 50.5], s: 1.9, yaw: 2.2 },
];
