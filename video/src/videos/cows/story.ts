// Timeline of "Cows Are Government Spies": shots timed to shorts/cows/voice/words.json (30 fps), the colony layout,
// and the camera grammar of the bridge short: cuts on big reframes, smootherstep glides 18-40 f, every hold creeps
// (0.15-0.35 %/f, ~0.6 %/f on punch words), 4-5 deg rolls on emphasis, 7-frame flip kicks on impacts.
export const FPS = 30;
export const TOTAL = 2221;
export const D0 = 0; // ground level
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- places ----------------
// street along z (road x -4..4); our house on +x: compound wall at x = 6 with the gate at z -1.5..1.5, porch at x = 11
export const ROAD = 4;
export const WALL_X = 6, GATE_W = 1.5, WALL_H = 1.35;
export const PORCH_X = 11.5; // house front
export const GATE_COW: V3 = [4.7, 0, 0.2];
export const NARR_GATE: V3 = [6.75, 0, 0.6];
export const JUNCTION_Z = -42;
export const SIGNAL: V3 = [-4.9, 0, -37.2];
export const SIGNAL_COW: V3 = [-1.2, 0, -39.5];
export const GULLY_Z = 24; // lane off the -x side
export const GULLY_COW: V3 = [-13.5, 0, 24.2];
export const FIELD: V3 = [210, 0, 0]; // pasture far east of the colony (satellite shot)
export const ROOM: V3 = [0, 0, -300]; // narrator's room (isolated box, open top for the sun)
export const ROOM_HX = 2.6, ROOM_HZ = 2.4, ROOM_H = 3.0;
export const WIN = { x0: -1.4, x1: -0.2, y0: 1.0, y1: 2.15 }; // window in the back wall (z = ROOM.z - ROOM_HZ), x relative to ROOM
export const WIN_COW: V3 = [ROOM[0] + 1.0, 0, ROOM[2] - ROOM_HZ - 1.25];
export const NARR_ROOM: V3 = [ROOM[0] - 1.95, 0, ROOM[2] - 1.85];
export const DOOR: V3 = [PORCH_X, 0, 3.2]; // front door of our house (mum)
export const NARR_PORCH: V3 = [9.4, 0, 1.4];
/** five cows at the gate next morning */
export const FIVE: V3[] = [[4.7, 0, 0.2], [3.3, 0, -1.6], [3.0, 0, 1.9], [1.6, 0, -0.1], [4.5, 0, 3.4]];

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 102, light: "day", sunAz: 130 },      // hook: gate cow, low angle
  { id: 2, a: 102, b: 252, light: "day", sunAz: 120 },    // colony aerial -> signal cow
  { id: 3, a: 252, b: 387, light: "day", sunAz: 120 },    // gully cow -> gate cow staring
  { id: 4, a: 387, b: 614, light: "day", sunAz: 120 },    // exhibit one: vision (eye ECU)
  { id: 5, a: 614, b: 856, light: "day", sunAz: 110 },    // exhibit two: voice ID, ear-tag light
  { id: 6, a: 856, b: 1119, light: "day", sunAz: 120 },   // exhibit three: chewing = processing
  { id: 7, a: 1119, b: 1344, light: "day", sunAz: 140, sunEl: 55 }, // exhibit four: satellite view, satellite overhead
  { id: 8, a: 1344, b: 1493, light: "golden", sunAz: 40, sunEl: 8 }, // last night: whisper over the gate
  { id: 9, a: 1493, b: 1555, light: "golden", sunAz: 40, sunEl: 8 }, // "moo"
  { id: 10, a: 1555, b: 1705, light: "day", sunAz: 110 }, // one cow -> five cows
  { id: 11, a: 1705, b: 1879, light: "day", sunAz: 120 }, // mum with rotis
  { id: 12, a: 1879, b: 1954, light: "day", sunAz: 120 }, // he turns to look at mum
  { id: 13, a: 1954, b: 2082, light: "day", sunAz: 150, sunEl: 62 }, // indoors, whispering into the corner
  { id: 14, a: 2082, b: TOTAL, light: "day", sunAz: 150, sunEl: 62 }, // cow in the window: moo + wink
];
export const XFADE: Record<number, number> = { 8: 8, 10: 8, 13: 8 };
export const FLASH_AT = 102;
/** fade to black at the very end (after the wink) */
export const BLACK_A = 2203, BLACK_B = 2213;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story beats (frames) ----------------
export const F = {
  staring: 355, eyeCut: 524, cctv: 577, moo1: 803, signed: 826, chew0: 870, processing: 1079,
  sat: 1300, whisper: 1423, moo2: 1516, unlucky: 1614, mum: 1705, turn: 1885, corner: 1954,
  window: 2096, push: 2128, moo3: 2160, wink: 2184,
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
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const G = GATE_COW;
/** the gate cow's head (skull centre) in world space: cast.ts places the card so its drawn head lands here */
export const GATE_HEAD: V3 = [5.0, 1.12, 0.3];
const GH = GATE_HEAD, HEAD_Y = GH[1];
// cow card faces the lens; its drawn head sits toward the card's +x end (screen right when unmirrored)
// 1: hook, low angle from the road at the gate cow (head turned to the lens), slow push
const S1a = (f: number) => dolly([1.2, 0.45, -3.6], [GH[0] - 0.4, 0.95, GH[2]], pushK(f, 0, 0.003), { fov: 46, roll: 0.04 });
const S1b = (f: number) => dolly([2.4, 0.9, -2.2], [GH[0], HEAD_Y + 0.05, GH[2]], pushK(f, 52, 0.0035), { fov: 40, roll: -0.03 });
// 2: aerial over the colony looking down the street to the junction -> the signal cow
const S2a = (f: number) => zoom([7, 26, 34], [0, 0, -30], 44, pushK(f, 102, 0.002));
const S2b = (f: number) => dolly([3.5, 1.3, -31.5], [SIGNAL_COW[0] + 0.3, 1.5, SIGNAL_COW[2]], pushK(f, 190, 0.003), { fov: 42, roll: 0.035 });
// 3: gully cow (lane between houses), then our gate cow staring, punch on "staring"
const S3a = (f: number) => zoom([-5.2, 1.5, 21.4], [GULLY_COW[0], 1.2, GULLY_COW[2]], 40, pushK(f, 252, 0.003), { roll: -0.03 });
const S3b = (f: number) => dolly([0.4, 1.5, -2.6], [GH[0], HEAD_Y, GH[2]], pushK(f, 293, 0.0022, 0.006, 32), { fov: 40 });
// 4: exhibit one: 3/4 MS of the cow; ECU of the eye (fx card) with a punch on "CCTV"
const S4a = (f: number) => dolly([1.3, 1.35, -3.0], [GH[0] - 0.3, 0.95, GH[2]], pushK(f, 387, 0.0025), { fov: 40 });
export const EYE_AT: V3 = [GH[0], GH[1] + 0.03, GH[2]];
const S4b = (f: number) => dolly([EYE_AT[0] - 0.95, EYE_AT[1] + 0.02, EYE_AT[2] - 1.0], EYE_AT, pushK(f, F.eyeCut, 0.0025, 0.007, 36), { fov: 36 });
// 5: exhibit two: MS of the cow, closer on "Why would a cow need voice ID", then the ear tag on "signed report"
const S5a = (f: number) => dolly([0.2, 1.4, -3.2], [GH[0] - 0.4, 0.95, GH[2]], pushK(f, 614, 0.002), { fov: 42 });
const S5b = (f: number) => dolly([2.0, 1.55, -1.7], [GH[0], HEAD_Y + 0.05, GH[2]], pushK(f, 734, 0.0025), { fov: 38, roll: 0.04 });
const S5c = (f: number) => dolly([2.85, 1.7, -0.95], [GH[0] + 0.12, HEAD_Y + 0.1, GH[2]], pushK(f, 820, 0.004), { fov: 36, roll: -0.035 });
// 6: exhibit three: head CU chewing; steam on "processing data"
const S6a = (f: number) => dolly([2.0, 1.5, -1.6], [GH[0], HEAD_Y, GH[2]], pushK(f, 856, 0.002), { fov: 40 });
const S6b = (f: number) => dolly([3.0, 1.42, -1.05], [GH[0], HEAD_Y - 0.03, GH[2]], pushK(f, 1046, 0.0025, 0.006, 32), { fov: 38, roll: 0.04 });
// 7: exhibit four: straight down on the field from "Google Earth" height (north = screen up), then up at a satellite
const S7a = (f: number) => zoom([FIELD[0], 24, FIELD[2] + 0.3], [FIELD[0], 0, FIELD[2]], 40, pushK(f, 1119, 0.0022));
const S7b = (f: number) => zoom([FIELD[0] - 1.5, 0.9, FIELD[2] + 8], [FIELD[0] + 0.5, 6.5, FIELD[2] - 4], 50, pushK(f, F.sat, 0.003), { roll: -0.05 });
// 8: golden, along the compound wall: cow outside on the left, him leaning over the gate on the right
const S8a = (f: number) => dolly([2.0, 1.6, -3.4], [5.9, 1.3, 0.45], pushK(f, 1344, 0.0025), { fov: 42 });
const S8b = (f: number) => dolly([3.0, 1.62, -2.3], [6.0, 1.45, 0.45], pushK(f, 1410, 0.003, 0.006, 30), { fov: 38, roll: 0.035 });
// 9: the cow's answer, CU from the narrator's side
const S9a = (f: number) => dolly([3.2, 1.3, -1.6], [GH[0], HEAD_Y, GH[2]], pushK(f, 1493, 0.003), { fov: 38, roll: -0.03 });
// 10: morning, from the porch over the compound: one cow -> five
const S10a = (f: number) => dolly([10.6, 2.6, -1.6], [3.8, 0.85, 0.7], pushK(f, 1555, 0.002), { fov: 42 });
const S10b = (f: number) => dolly([10.2, 2.55, -1.4], [3.2, 0.85, 0.8], pushK(f, F.unlucky, 0.002, 0.006, 30), { fov: 44, roll: 0.04 });
// 11: mum in the doorway, him in the near left of the frame
const S11a = (f: number) => dolly([7.4, 1.5, -1.0], [DOOR[0] - 0.2, 1.35, DOOR[2]], pushK(f, 1705, 0.002), { fov: 40 });
const S11b = (f: number) => dolly([8.3, 1.55, 0.2], [DOOR[0] - 0.1, 1.45, DOOR[2]], pushK(f, 1820, 0.0025), { fov: 36, roll: 0.03 });
// 12: he slowly turns to the lens (mum behind the lens): slow push, roll on "spy's"
const S12a = (f: number) => dolly([NARR_PORCH[0] + 0.1, 1.62, NARR_PORCH[2] + 2.2], [NARR_PORCH[0], 1.62, NARR_PORCH[2]], pushK(f, 1879, 0.004), { fov: 38 });
// 13: indoors: whispering into the corner (window to the right of him)
const S13a = (f: number) => dolly([ROOM[0] + 1.3, 1.6, ROOM[2] + 1.4], [ROOM[0] - 1.25, 1.45, ROOM[2] - 2.1], pushK(f, 1954, 0.0022), { fov: 50 });
// 14: same room, cow rises into the window; push through to its face; moo + wink
const S14a = (f: number) => dolly([ROOM[0] + 1.25, 1.6, ROOM[2] + 1.3], [ROOM[0] - 1.1, 1.5, ROOM[2] - 2.1], pushK(f, 2082, 0.002), { fov: 50 });
export const WIN_HEAD: V3 = [ROOM[0] - 0.8, 1.55, ROOM[2] - ROOM_HZ - 0.7];
const S14b = (f: number) => dolly([WIN_HEAD[0] + 0.15, 1.58, ROOM[2] + 0.2], WIN_HEAD, pushK(f, F.push, 0.004), { fov: 34 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 52, dur: 30, s: S1b }],
  2: [{ f: 102, s: S2a }, { f: 190, cut: true, s: S2b }],
  3: [{ f: 252, s: S3a }, { f: 293, cut: true, s: S3b }],
  4: [{ f: 387, s: S4a }, { f: F.eyeCut, cut: true, s: S4b }],
  5: [{ f: 614, s: S5a }, { f: 734, cut: true, s: S5b }, { f: 808, dur: 26, s: S5c }],
  6: [{ f: 856, s: S6a }, { f: 1046, cut: true, s: S6b }],
  7: [{ f: 1119, s: S7a }, { f: F.sat, cut: true, s: S7b }],
  8: [{ f: 1340, s: S8a }, { f: 1410, dur: 28, s: S8b }],
  9: [{ f: 1493, s: S9a }, { f: 1512, dur: 18, s: rolled(S9a, 0.04) }],
  10: [{ f: 1551, s: S10a }, { f: F.unlucky, cut: true, s: S10b }],
  11: [{ f: 1701, s: S11a }, { f: 1820, dur: 30, s: S11b }],
  12: [{ f: 1879, s: S12a }, { f: 1900, dur: 26, s: rolled(S12a, 0.04) }],
  13: [{ f: 1950, s: S13a }],
  14: [{ f: 2082, s: S14a }, { f: F.push, dur: 34, s: S14b }],
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.cctv), 0.5], [T(F.moo2), 1.0], [T(F.unlucky), 0.8], [T(F.moo3), 0.6]];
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
const cowHead = (): V3 => [GH[0], GH[1], GH[2]];
export const DOF: Dof[] = [
  { f: 0, cInf: 14, focus: cowHead },
  { f: 102, cInf: 0 },                                     // aerial
  { f: 190, cInf: 12, focus: () => [SIGNAL_COW[0] + 0.6, 1.5, SIGNAL_COW[2]] },
  { f: 252, cInf: 10, focus: () => [GULLY_COW[0], 1.3, GULLY_COW[2]] },
  { f: 293, cInf: 13, focus: cowHead },
  { f: 387, cInf: 11, focus: cowHead },
  { f: F.eyeCut, cInf: 14 },                               // eye ECU (focus = look)
  { f: 614, cInf: 10, focus: cowHead },
  { f: 734, cInf: 13, focus: cowHead },
  { f: 856, cInf: 13, focus: cowHead },
  { f: 1119, cInf: 0 },                                    // satellite view
  { f: F.sat, cInf: 5 },
  { f: 1344, cInf: 7 },                                    // golden two-shot
  { f: 1410, cInf: 10, focus: () => [NARR_GATE[0], 1.55, NARR_GATE[2]] },
  { f: 1493, cInf: 14, focus: cowHead },
  { f: 1555, cInf: 0 },                                    // morning wide (count the cows)
  { f: 1705, cInf: 10, focus: () => [DOOR[0], 1.5, DOOR[2]] },
  { f: 1879, cInf: 13, focus: () => [NARR_PORCH[0], 1.62, NARR_PORCH[2]] },
  { f: 1954, cInf: 8, focus: () => [NARR_ROOM[0], 1.55, NARR_ROOM[2]] },
  { f: F.push, dur: 34, cInf: 12, focus: () => WIN_HEAD },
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
  { a: 252, b: 293, kit: "plant_bushDetailed", pos: [-6.0, 0, 22.3], s: 0.9, yaw: 0.4 },     // gully: bush at the lane mouth
  { a: 1555, b: 1705, kit: "plant_bushLarge", pos: [9.3, 0, -1.9], s: 1.0, yaw: 1.1 },       // porch pot plant, bottom left
  { a: 1705, b: 1879, kit: "plant_bush", pos: [8.6, 0, -0.2], s: 0.8 },                      // mum shot: plant near the lens
];
export const add3 = add;
