// Vertical-frame framing math (RETENTION.md §4a). Pure TS, no three.js, so video/scripts/framing_check.mjs can run it
// in Node without rendering.
//
// Why shots looked cut at the sides: three.js `fov` is the VERTICAL angle. On a 9:16 frame the horizontal angle is
// only 2*atan(tan(fov/2) * 9/16): fov 40 -> 23 deg across (a long lens). With the camera 3-7 m away, anything wider
// than a person (a wombat, two characters side by side, a bridge) spilled past both edges. The reference keeps every
// subject whole inside the frame with background on both sides.
//
// Use: pick the subject box (whole body; for a close-up the head + shoulders), the side to shoot from, and a lens,
// then let fitShot() place the camera so the box fills <= 80 % of the width.

export type V3 = [number, number, number];
export const ASPECT = 1080 / 1920;

/** subject box: centre c (world), width w (x), height h (y), depth d (z, default = w) */
export type Box = { c: V3; w: number; h: number; d?: number };
export type CamLike = { pos: V3; look: V3; fov: number; roll?: number };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** horizontal angle of a vertical fov on a 9:16 frame */
export const hfov = (vfov: number, aspect = ASPECT) => deg(2 * Math.atan(Math.tan(rad(vfov) / 2) * aspect));
/** vertical fov that gives this horizontal angle */
export const vfovFor = (hdeg: number, aspect = ASPECT) => deg(2 * Math.atan(Math.tan(rad(hdeg) / 2) / aspect));

/** lens presets (vertical fov). Wide subjects need WIDE: fov 40 is only 23 deg across. */
export const LENS = {
  wide: 62, // ~37 deg across: establishing, crowds, a wide animal, two people side by side at full body
  normal: 52, // ~30 deg across: default medium shots, two-shots waist up
  portrait: 44, // ~26 deg across: one tall character, medium close-up
  tele: 36, // ~21 deg across: face close-ups only (one head), compresses the background
  ultra: 68, // ~42 deg across: wide lens close in, deep interiors and environment-led shots (visual overhaul 2026-12-20)
} as const;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** normalized screen coords of a world point: x, y in [-1, 1] inside the frame (+y up); z = depth (<= 0 behind) */
export const project = (cam: CamLike, p: V3, aspect = ASPECT) => {
  const f = norm(sub(cam.look, cam.pos));
  let r = norm(cross(f, [0, 1, 0]));
  let u = cross(r, f);
  const ro = cam.roll ?? 0;
  if (ro) {
    const c = Math.cos(ro), s = Math.sin(ro);
    [r, u] = [norm([r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s]), norm([u[0] * c - r[0] * s, u[1] * c - r[1] * s, u[2] * c - r[2] * s])];
  }
  const v = sub(p, cam.pos), z = dot(v, f), t = Math.tan(rad(cam.fov) / 2);
  return { x: dot(v, r) / (z * t * aspect), y: dot(v, u) / (z * t), z };
};

/** screen extent of a box: min/max x, y over its 8 corners; behind = some corner is behind the lens */
export const boxOnScreen = (cam: CamLike, b: Box, aspect = ASPECT) => {
  const d = b.d ?? b.w;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, behind = false;
  for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
    const q = project(cam, [b.c[0] + sx * b.w, b.c[1] + sy * b.h, b.c[2] + sz * d], aspect);
    if (q.z <= 0.05) behind = true;
    x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
  }
  return { x0, x1, y0, y1, behind };
};

export type FitOpts = {
  /** max share of the frame WIDTH the box may fill (default 0.8 -> 10 % margin each side) */
  fillW?: number;
  /** max share of the frame HEIGHT (default 0.7: room for headroom and the caption band) */
  fillH?: number;
  /** move the subject up the frame: 0 = centred, 0.25 = its centre sits a quarter-frame above the middle
   *  (faces above the caption band at 64-76 % height). Default 0.18. */
  lift?: number;
  /** camera height above the box centre in metres (eye-level = 0.25 * h). Default 0.25 * h */
  rise?: number;
  aspect?: number;
};

/**
 * Camera that frames box `b` whole, seen from direction `from` (a vector from the subject toward the camera, y ignored;
 * camera height comes from `rise`), with vertical fov `fov`. Returns {pos, look, fov} for a story.ts shot.
 * Binary-searches the distance so the box fits fillW of the width and fillH of the height.
 */
export const fitShot = (b: Box, from: V3, fov: number, o: FitOpts = {}): { pos: V3; look: V3; fov: number } => {
  const fillW = o.fillW ?? 0.8, fillH = o.fillH ?? 0.7, lift = o.lift ?? 0.18, aspect = o.aspect ?? ASPECT;
  const rise = o.rise ?? 0.25 * b.h;
  const dir = norm([from[0], 0, from[2]]);
  const at = (dist: number) => {
    const pos: V3 = [b.c[0] + dir[0] * dist, b.c[1] + rise, b.c[2] + dir[2] * dist];
    // aim below the centre so the subject sits `lift` above the middle of the frame
    const t = Math.tan(rad(fov) / 2) * dist;
    const look: V3 = [b.c[0], b.c[1] - lift * t, b.c[2]];
    return { pos, look, fov };
  };
  let lo = 0.3, hi = 400;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2, s = boxOnScreen(at(mid), b, aspect);
    const ok = !s.behind && Math.max(-s.x0, s.x1) <= fillW && (s.y1 - s.y0) / 2 <= fillH && s.y1 <= 0.95 && s.y0 >= -0.95;
    if (ok) hi = mid; else lo = mid;
  }
  return at(hi);
};

/** framing verdict for one camera + subject: FAIL = cut by an edge, WARN = inside the outer 10 % */
export const judge = (cam: CamLike, b: Box, aspect = ASPECT) => {
  const s = boxOnScreen(cam, b, aspect);
  const edge = Math.max(-s.x0, s.x1, -s.y0, s.y1);
  const side = Math.max(-s.x0, s.x1);
  const verdict = s.behind || edge > 1.0 ? "FAIL" : side > 0.8 || edge > 0.95 ? "WARN" : "OK";
  return { verdict, side, edge, ...s };
};
