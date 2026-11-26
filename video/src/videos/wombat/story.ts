// Timeline of "This Animal Literally Poops CUBES": shots timed to shorts/wombat/voice/words.json (30 fps), the bush
// layout, the cutaway gut, and the camera grammar of the bridge short: cuts on big reframes, smootherstep glides,
// every hold creeps (0.15-0.35 %/f, ~0.6 %/f on punch words), 4-5 deg rolls on emphasis, 7-frame flip kicks.
export const FPS = 30;
export const TOTAL = 2032;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- places (bush around the burrow; the mound faces +z) ----------------
export const BURROW: V3 = [0, 0, 0];
export const MOUND = { rx: 1.5, ry: 0.55, rz: 1.3 };
export const HOLE: V3 = [0, 0.2, 1.18];
export const CUBE = 0.09;                       // cartoon cube edge (real ones are ~2 cm)
export const W_HOME: V3 = [0.6, 0, 2.6];        // the wombat's usual spot (body faces +x)
export const ROCK: V3 = [1.9, 0, 2.4]; export const ROCK_TOP = 0.36; export const ROCK_R = 0.36;
export const LOG: V3 = [-2.3, 0, 3.0]; export const LOG_TOP = 0.44;
export const LOG_W: V3 = [-2.55, 0, 3.6];
export const SLOPE: V3 = [5.5, 0, -3.0]; export const SLOPE_HI = 0.5, SLOPE_LO = 0.12, SLOPE_HX = 0.6;
export const STACK: V3 = [-0.9, 0, 3.4];
export const STACK_W: V3 = [-0.35, 0, 3.6];
export const SCI: V3 = [2.75, 0, 2.95];
/** territory rocks around the burrow (each gets cubes on top in 8c) */
export const TERR: [number, number, number, number][] = [[-3.6, -0.6, 0.3, 2], [3.4, -1.8, 0.34, 1], [-2.4, -3.8, 0.28, 2], [4.6, 1.2, 0.3, 2], [-5.0, 2.2, 0.32, 1], [1.2, -4.2, 0.3, 2]];
export const ROOM: V3 = [0, 0, -300];
export const GUT: V3 = [0, 0, -600]; export const GUT_Y = 1.3, GUT_R = 1.0, GUT_L = 14;
/** golden ending: the wombat on top of the mound, a row of stacks behind */
export const TOP_W: V3 = [-0.15, 0.52, 0.25];

// ---------------- wombat card geometry (mirrors wombattoon.ts: 1000 x 700 canvas, soles at 680) ----------------
export const SUW = 0.0011;
export const W_HEAD_DX = (770 - 500) * SUW, W_HEAD_DY = (680 - 330) * SUW;
export const W_RUMP_DX = (190 - 500) * SUW, W_RUMP_DY = (680 - 430) * SUW;
export const headOf = (w: V3): V3 => [w[0] + W_HEAD_DX, w[1] + W_HEAD_DY, w[2]]; // body facing +x

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 137, light: "day", sunAz: 120 },       // hook: straining face -> the cube on the rock
  { id: 2, a: 137, b: 296, light: "day", sunAz: 110 },     // meet the wombat: out of the burrow, cubes pop out
  { id: 3, a: 296, b: 433, light: "day", sunAz: 120 },     // not a game creature: deadpan CU, floating cube drops
  { id: 4, a: 433, b: 661, light: "day", sunAz: 120 },     // real cubes -> how? -> the rump -> x-ray factory
  { id: 5, a: 661, b: 797, light: "day", sunAz: 110 },     // things get weird; the scientist
  { id: 6, a: 797, b: 1180, light: "day", sunAz: 140, sunEl: 62 }, // inside: the cutaway gut
  { id: 7, a: 1180, b: 1364, light: "day", sunAz: 120 },   // you digesting (room) -> geometry department x-ray
  { id: 8, a: 1364, b: 1504, light: "day", sunAz: 115 },   // why cubes: marking territory
  { id: 9, a: 1504, b: 1616, light: "day", sunAz: 125 },   // round poop rolls, cube stays
  { id: 10, a: 1616, b: 1738, light: "day", sunAz: 120 },  // invented... (dramatic pause)
  { id: 11, a: 1738, b: 1786, light: "day", sunAz: 130 },  // STACKABLE
  { id: 12, a: 1786, b: 1943, light: "golden", sunAz: 8, sunEl: 8 },  // millions of years: block factory at sunset
  { id: 13, a: 1943, b: TOTAL, light: "golden", sunAz: 30, sunEl: 8 }, // nature has no business being this weird
];
export const XFADE: Record<number, number> = { 6: 8, 7: 8, 12: 10 };
export const FLASH_AT = 137;
export const BLACK_A = 2014, BLACK_B = 2024;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story beats (frames, from words.json) ----------------
export const F = {
  rockCut: 58, geometry: 109, walkEnd: 192, sideCut: 212, pops: [232, 244, 255, 265],
  float0: 300, drop: 403, how: 514, rearCut: 524, butt: 566, xray: 579,
  weird: 703, sci: 728, sciShock: 752, gut: 797, stretch: 935, stiffer: 992, follow: 1012, poop0: 1016, squeeze: 1099, cubes: 1152,
  you: 1180, dept0: 1250, dept: 1330, why: 1364, logCut: 1418, mark: 1462, terr: 1474,
  ball: 1508, rollOff: 1548, cubeOn: 1556, easily: 1592, invented: 1616, pause: 1690, stack: 1738,
  gold: 1786, factory: 1886, last: 1943, lastPop: 1996,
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
/** push with a punch that starts at a later frame (p0) */
const push2 = (f: number, f0: number, rate: number, p0: number, punch: number, n = 30) => pushK(f, f0, rate) * pushK(f, p0, 0, punch, n) / (f >= p0 ? 1 : 1);
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const H = headOf(W_HOME);
const RT: V3 = [ROCK[0], ROCK_TOP + CUBE / 2, ROCK[2]];
const G = GUT;
/** where the travelling poop is (x along the gut axis) */
export const poopX = (f: number) => -8 + 10 * smooth((f - F.poop0) / (F.cubes - F.poop0 - 4));
export const TH = headOf(TOP_W);

const S1a = (f: number) => dolly([H[0] + 0.12, H[1] + 0.03, H[2] + 0.95], H, pushK(f, 0, 0.003), { fov: 40, roll: 0.03 });
const S1b = (f: number) => dolly([RT[0] - 0.16, RT[1] + 0.05, RT[2] + 0.58], [RT[0], RT[1] + 0.005, RT[2]], push2(f, F.rockCut, 0.0028, F.geometry, 0.007), { fov: 38, roll: -0.035 });
const S2a = (f: number) => dolly([3.4, 1.25, 6.2], [0.35, 0.32, 1.9], pushK(f, 137, 0.002), { fov: 42 });
const S2b = (f: number) => dolly([0.38, 0.48, 4.15], [0.42, 0.26, 2.6], push2(f, F.sideCut, 0.002, F.pops[3], 0.005), { fov: 40, roll: 0.03 });
const FLOAT: V3 = [H[0] + 0.26, H[1] + 0.06, H[2] + 0.12];
export const FLOAT_AT = FLOAT;
const S3a = (f: number) => dolly([H[0] + 0.55, H[1] + 0.07, H[2] + 0.95], [H[0] + 0.12, H[1], H[2]], push2(f, 296, 0.0022, F.drop, 0.006), { fov: 38 });
const S4a = (f: number) => dolly([RT[0] - 0.22, RT[1] + 0.03, RT[2] + 0.48], [RT[0] + 0.02, RT[1], RT[2]], push2(f, 433, 0.0025, F.how, 0.007), { fov: 36, roll: 0.035 });
const S4b = (f: number) => dolly([W_HOME[0] - 0.95, 0.44, W_HOME[2] + 0.2], [W_HOME[0], 0.26, W_HOME[2]], push2(f, F.rearCut, 0.003, F.butt, 0.007), { fov: 40, roll: -0.04 });
const S4c = (f: number) => dolly([W_HOME[0] + 0.02, 0.42, W_HOME[2] + 1.35], [W_HOME[0], 0.28, W_HOME[2]], pushK(f, F.xray, 0.0035), { fov: 40 });
const S5a = (f: number) => dolly([W_HOME[0] + 0.1, 0.5, W_HOME[2] + 1.5], [W_HOME[0] - 0.02, 0.27, W_HOME[2]], push2(f, 661, 0.0022, F.weird, 0.008), { fov: 40, roll: 0.03 });
const S5b = (f: number) => dolly([2.0, 0.95, 5.3], [2.05, 0.55, 2.7], pushK(f, F.sci, 0.0025), { fov: 40 });
const S6a = (f: number) => dolly([G[0] - 9.5, G[1] + 3.6, G[2] + 2.2], [G[0] - 3, G[1] + 0.9, G[2]], pushK(f, F.gut, 0.003), { fov: 44, roll: -0.03 });
const S6b = (f: number) => dolly([G[0] - 1.2, G[1] + 2.6, G[2] + 1.9], [G[0] - 0.2, G[1] + 0.65, G[2] - 0.2], pushK(f, 901, 0.0022), { fov: 42 });
const S6c = (f: number) => { const x = poopX(f); return dolly([G[0] + x - 2.6, G[1] + 2.5, G[2] + 1.7], [G[0] + x + 0.3, G[1] + 0.75, G[2]], push2(f, F.follow, 0.0015, F.cubes, 0.007), { fov: 40, roll: 0.03 }); };
const S7a = (f: number) => dolly([ROOM[0] + 0.5, 1.55, ROOM[2] + 2.6], [ROOM[0], 1.4, ROOM[2]], pushK(f, F.you, 0.003), { fov: 40 });
const S7b = (f: number) => dolly([W_HOME[0] + 0.2, 0.45, W_HOME[2] + 1.3], [W_HOME[0], 0.28, W_HOME[2]], push2(f, F.dept0, 0.003, F.dept, 0.007), { fov: 40, roll: 0.035 });
const S8a = (f: number) => dolly([H[0] + 0.4, H[1] + 0.1, H[2] + 0.95], [H[0] + 0.05, H[1] - 0.02, H[2]], pushK(f, F.why, 0.003), { fov: 40, roll: -0.03 });
const S8b = (f: number) => dolly([LOG[0] + 0.55, 0.62, LOG[2] + 2.0], [LOG[0] + 0.05, 0.42, LOG[2] + 0.2], push2(f, F.logCut, 0.0025, F.mark, 0.006), { fov: 40 });
const S8c = (f: number) => dolly([1.3, 2.3, 7.4], [0.0, 0.25, 0.2], pushK(f, F.terr, 0.003), { fov: 46 });
const SL: V3 = [SLOPE[0], (SLOPE_HI + SLOPE_LO) / 2 + 0.05, SLOPE[2]];
const S9a = (f: number) => dolly([SL[0] + 0.15, SL[1] + 0.22, SL[2] + 1.6], [SL[0] + 0.15, SL[1] - 0.05, SL[2]], push2(f, F.ball, 0.002, F.easily, 0.006), { fov: 42 });
const S10a = (f: number) => dolly([H[0] + 0.45, H[1] + 0.04, H[2] + 1.0], [H[0] + 0.06, H[1], H[2]], pushK(f, F.invented, 0.0024), { fov: 40 });
const S11a = (f: number) => dolly([STACK[0] + 0.3, 0.1, STACK[2] + 0.95], [STACK[0] + 0.05, 0.36, STACK[2]], pushK(f, F.stack, 0.003, 0.007, 30), { fov: 48, roll: 0.05 });
const S12a = (f: number) => dolly([TOP_W[0] + 1.6, 1.1, TOP_W[2] + 4.4], [TOP_W[0] + 0.2, 0.62, TOP_W[2] - 0.2], push2(f, F.gold, 0.0022, F.factory, 0.005), { fov: 42 });
const S13a = (f: number) => dolly([TH[0] + 0.45, TH[1] + 0.05, TH[2] + 1.0], [TH[0] + 0.05, TH[1], TH[2]], push2(f, F.last, 0.0025, F.lastPop, 0.005), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: F.rockCut, cut: true, s: S1b }],
  2: [{ f: 137, s: S2a }, { f: F.sideCut, cut: true, s: S2b }],
  3: [{ f: 296, s: S3a }, { f: F.drop - 6, dur: 20, s: rolled(S3a, 0.04) }],
  4: [{ f: 433, s: S4a }, { f: F.rearCut, cut: true, s: S4b }, { f: F.xray, cut: true, s: S4c }],
  5: [{ f: 661, s: S5a }, { f: F.sci, cut: true, s: S5b }],
  6: [{ f: 793, s: S6a }, { f: 901, cut: true, s: S6b }, { f: F.follow, cut: true, s: S6c }],
  7: [{ f: 1176, s: S7a }, { f: F.dept0, cut: true, s: S7b }],
  8: [{ f: 1364, s: S8a }, { f: F.logCut, cut: true, s: S8b }, { f: F.terr, cut: true, s: S8c }],
  9: [{ f: 1504, s: S9a }],
  10: [{ f: 1616, s: S10a }, { f: 1660, dur: 30, s: rolled(S10a, 0.035) }],
  11: [{ f: 1738, s: S11a }],
  12: [{ f: 1781, s: S12a }],
  13: [{ f: 1943, s: S13a }, { f: 1990, dur: 22, s: rolled(S13a, -0.035) }],
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.geometry), 0.5], [T(F.drop + 4), 0.6], [T(F.butt), 0.4], [T(F.cubes), 0.6], [T(F.dept), 0.5],
  [T(F.mark), 0.4], [T(F.easily), 0.4], [T(F.stack), 1.0], [T(F.lastPop), 0.4]];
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
const head = (): V3 => H;
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: head },
  { f: F.rockCut, cInf: 15, focus: () => RT },
  { f: 137, cInf: 0 },
  { f: F.sideCut, cInf: 11, focus: () => [W_HOME[0], 0.3, W_HOME[2]] },
  { f: 296, cInf: 13, focus: head },
  { f: 433, cInf: 15, focus: () => RT },
  { f: F.rearCut, cInf: 12, focus: () => [W_HOME[0] - 0.2, 0.3, W_HOME[2]] },
  { f: F.xray, cInf: 10, focus: () => [W_HOME[0], 0.3, W_HOME[2]] },
  { f: 661, cInf: 10, focus: () => [W_HOME[0], 0.3, W_HOME[2]] },
  { f: F.sci, cInf: 7, focus: () => [SCI[0], 0.9, SCI[2]] },
  { f: F.gut, cInf: 0 },
  { f: 901, cInf: 6 },
  { f: F.follow, cInf: 8, focus: (f) => [G[0] + poopX(f), G[1] + GUT_Y - 0.55, G[2]] },
  { f: F.you, cInf: 10, focus: () => [ROOM[0], 1.5, ROOM[2]] },
  { f: F.dept0, cInf: 10, focus: () => [W_HOME[0], 0.3, W_HOME[2]] },
  { f: F.why, cInf: 13, focus: head },
  { f: F.logCut, cInf: 10, focus: () => [LOG[0], 0.45, LOG[2] + 0.3] },
  { f: F.terr, cInf: 0 },
  { f: F.ball, cInf: 11, focus: () => SL },
  { f: F.invented, cInf: 13, focus: head },
  { f: F.stack, cInf: 9, focus: () => [STACK[0], 0.35, STACK[2]] },
  { f: F.gold, cInf: 5, focus: () => [TOP_W[0], 0.75, TOP_W[2]] },
  { f: F.last, cInf: 13, focus: () => TH },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects (Kenney / cartoon plants), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 137, b: F.sideCut, kit: "grass_large", pos: [2.7, 0, 5.0], s: 0.45, yaw: 0.4 },
  { a: F.sci, b: 797, kit: "grass_large", pos: [1.35, 0, 4.4], s: 0.4, yaw: 1.1 },
  { a: F.terr, b: 1504, kit: "plant_bush", pos: [1.95, 0, 5.9], s: 0.7 },
  { a: F.gold, b: F.last, kit: "grass_large", pos: [0.95, 0, 3.6], s: 0.5, yaw: 2.0 },
];
export const add3 = add;
