// Shot direction (2026-12-22, trial: optional, not the standard for every short). A scene is a list of shots described the way
// a director would say them: who it is about, how big, from which side and height, how the lens gets there and why. The lens
// position is solved from that. Successive shots are joined by camera travel or by a cut, whichever tells the moment better.
// How to use it: skill/DIRECTING.md. The older helpers in camera.ts stay as they are; both return { pos, look, fov, roll }.
export type V3 = [number, number, number];
export type Spot = V3 | ((f: number) => V3);

/** shot sizes: metres of world the frame height covers at the subject. A head with its hat is ~0.95 m: below ~1.2 the drawing itself feels blown up */
export const SIZE = { ECU: 0.42, CU: 1.2, MCU: 1.45, MS: 1.85, FULL: 2.6, WIDE: 4.4 } as const;

/** glide: even in and out, a considered move. lunge: off fast, lands soft, follows a sudden action. whip: a fast turn of the head, the only one with motion blur */
export type Ease = "glide" | "lunge" | "whip";
/** travel: leave the last shot at frame f and arrive n frames later. cut: the new shot simply starts at frame f */
export type Join = { f: number; n: number; ease?: Ease } | { cut: number };
export type Shot = {
  id: string;
  who: string;                   // the subject in words, for the shot plan
  why: string;                   // the reason this shot exists; no reason, no shot
  on: Spot;                      // focal target in the world: a head, a prop, a moving character (the lens follows it)
  size: number;                  // SIZE.x, or metres
  az: number;                    // the lens's side of the subject, degrees round it: 0 = +z, 90 = +x, -90 = -x. Travel turns through the numbers in between
  el: number;                    // lens height as an angle: + looks down on the subject, - looks up at it
  at?: [number, number];         // where the target sits in the frame, -1..1 (x right, y up)
  lens?: number;                 // vertical fov (LENS.x)
  roll?: number;                 // tilt, degrees
  blur?: number;                 // lens blur away from the focal target
  creep?: number;                // slow push during the hold, % of size per frame (0.3 = felt, not seen). Left out = a true static hold
  join?: Join;                   // every shot but the first
  pass?: string;                 // the one thing that passes close to the lens on the way here (at most one per short)
};
/** a kick on an impact, gone in 7 frames: [frame, strength in degrees] */
export type Hit = [number, number];
/** a focus pull: from frame f over n frames to `on`, held until `until`, then back to the shot's own target over `back` frames */
export type Pull = { f: number; n: number; on: (f: number, cam: Cam) => V3; until: number; back: number };
export type Scene = { a: number; b: number; shots: Shot[]; hits?: Hit[]; pulls?: Pull[] };
export type Cam = { pos: V3; look: V3; fov: number; roll: number; blur: number; focus: V3 };

const D = Math.PI / 180, IX = [0, 1, 2] as const;
const c01 = (x: number) => Math.max(0, Math.min(1, x)), lp = (a: number, b: number, k: number) => a + (b - a) * k;
const v3 = (fn: (i: number) => number) => IX.map(fn) as V3, dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const EASE: Record<Ease, (u: number) => number> = {
  glide: (u) => u * u * u * (u * (u * 6 - 15) + 10),
  lunge: (u) => (u < 0.35 ? 0.5 * (u / 0.35) ** 2.4 : 1 - 0.5 * ((1 - u) / 0.65) ** 2.6),
  whip: (u) => (u < 0.45 ? 0.5 * (u / 0.45) ** 3 : 1 - 0.5 * ((1 - u) / 0.55) ** 3),
};
const isCut = (j?: Join): j is { cut: number } => !!j && "cut" in j;
/** the frame a shot starts (its travel begins, or it cuts in) and the frame the lens has arrived */
export const startOf = (s: Shot, a = 0) => (!s.join ? a : isCut(s.join) ? s.join.cut : s.join.f);
export const arriveOf = (s: Shot, a = 0) => (!s.join ? a : isCut(s.join) ? s.join.cut : s.join.f + s.join.n);

type Lens = { pos: V3; yaw: number; pitch: number; fov: number; roll: number; blur: number; dist: number };
const solve = (p: Shot, f: number, f0: number): Lens => {
  const on = typeof p.on === "function" ? p.on(f) : p.on, fov = p.lens ?? 52, at = p.at ?? [0, 0.2];
  const size = p.size * (1 - (p.creep ?? 0) / 100) ** Math.max(0, f - f0), d = size / (2 * Math.tan((fov * D) / 2));
  const ca = Math.cos(p.az * D), sa = Math.sin(p.az * D), ce = Math.cos(p.el * D), se = Math.sin(p.el * D);
  const back: V3 = [ce * sa, se, ce * ca], right: V3 = [ca, 0, -sa], up: V3 = [-se * sa, ce, -se * ca];
  const ox = -at[0] * (size / 2) * (9 / 16), oy = -at[1] * (size / 2);
  return { pos: v3((i) => on[i] + right[i] * ox + up[i] * oy + back[i] * d), yaw: -p.az, pitch: -p.el, fov, roll: p.roll ?? 0, blur: p.blur ?? 0, dist: d };
};
const mix = (a: Lens, b: Lens, k: number): Lens => ({ pos: v3((i) => lp(a.pos[i], b.pos[i], k)), yaw: lp(a.yaw, b.yaw, k), pitch: lp(a.pitch, b.pitch, k),
  fov: lp(a.fov, b.fov, k), roll: lp(a.roll, b.roll, k), blur: lp(a.blur, b.blur, k), dist: lp(a.dist, b.dist, k) });

/** the lens's axes in the world: forward, right, up (roll left out) */
export const axes = (c: { pos: V3; look: V3 }): { fw: V3; rt: V3; up: V3 } => {
  const l = Math.hypot(...v3((i) => c.look[i] - c.pos[i])), fw = v3((i) => (c.look[i] - c.pos[i]) / l), h = Math.hypot(fw[0], fw[2]) || 1, rt: V3 = [-fw[2] / h, 0, fw[0] / h];
  return { fw, rt, up: [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]] };
};
/** the world point at frame position (x, y), -1..1, `dist` metres in front of the lens: a prop that keeps its place while the world turns */
export const inFrame = (c: Cam, x: number, y: number, dist: number): V3 => {
  const { fw, rt, up } = axes(c), t = Math.tan((c.fov * D) / 2) * dist;
  return v3((i) => c.pos[i] + fw[i] * dist + (rt[i] * x * t * 9) / 16 + up[i] * y * t);
};
/** where a world point lands in the frame (-1..1) and how far in front of the lens it is (roll left out) */
export const project = (c: { pos: V3; look: V3; fov: number }, p: V3): { x: number; y: number; z: number } => {
  const { fw, rt, up } = axes(c), d = v3((i) => p[i] - c.pos[i]), z = dot(d, fw), t = Math.tan((c.fov * D) / 2) * Math.max(z, 1e-4);
  return { x: (dot(d, rt) / t) * (16 / 9), y: dot(d, up) / t, z };
};

/** the shot on screen, or the one the lens is travelling to */
export const shotAt = (s: Scene, f: number): Shot => { let r = s.shots[0]; for (const x of s.shots) if (f >= startOf(x, s.a)) r = x; return r; };

/** the one camera of a scene at any (also fractional) frame. Between two joined shots the lens moves in a straight line while it turns */
export const camera = (s: Scene, f: number): Cam => {
  let first = 0; s.shots.forEach((x, i) => { if (isCut(x.join) && f >= x.join.cut) first = i; });
  const run = s.shots.slice(first), f0 = arriveOf(run[0], s.a);
  let L = solve(run[0], f, f0);
  for (const x of run.slice(1)) { const j = x.join; if (!j || isCut(j)) break; const k = EASE[j.ease ?? "glide"](c01((f - j.f) / j.n)); if (k > 0) L = mix(L, solve(x, f, j.f + j.n), k); }
  let kick = 0, twist = 0;
  for (const [h, k] of s.hits ?? []) { const n = f - h; if (n >= 0 && n < 7) { const e = k * (1 - n / 7) ** 2, sg = Math.floor(n) % 2 ? -1 : 1; kick += sg * e; twist -= 0.5 * sg * e; } }
  const y = L.yaw * D, q = (L.pitch + kick) * D, dir: V3 = [Math.cos(q) * Math.sin(y), Math.sin(q), -Math.cos(q) * Math.cos(y)], along = (d: number) => v3((i) => L.pos[i] + dir[i] * d);
  const cam: Cam = { pos: L.pos, look: along(1), fov: L.fov, roll: (L.roll + twist) * D, blur: L.blur, focus: along(L.dist) };
  let dist = L.dist;
  for (const p of s.pulls ?? []) { const k = EASE.glide(c01((f - p.f) / p.n)) * (1 - EASE.glide(c01((f - p.until) / p.back))); if (k > 0) { const t = p.on(f, cam); dist = 1 / lp(1 / dist, 1 / Math.max(0.05, dot(v3((i) => t[i] - cam.pos[i]), dir)), k); } }
  return { ...cam, focus: along(dist) };
};

/** how far the picture moves in half a frame, px at 1080 x 1920, on the subject's plane */
const shift = (s: Scene, f: number): number => {
  const a = camera({ ...s, hits: [], pulls: [] }, f), b = camera({ ...s, hits: [], pulls: [] }, f + 0.499), d = Math.hypot(...v3((i) => a.focus[i] - a.pos[i])); let m = 0;
  for (const [x, y] of [[0, 0], [-0.7, 0.7], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7]]) { const p = project(b, inFrame(a, x, y, d)); m = Math.max(m, p.z <= 0 ? 960 : Math.hypot((p.x - x) * 540, (p.y - y) * 960)); }
  return m;
};
/** the moments a frame is drawn at for motion blur (half-open shutter); give it to StageWorld.moments. Selective on purpose (owner,
 *  2026-12-22): only the fast middle of a whip turn is blurred, along its own direction. Pushes, follows, lunges and holds are always
 *  one clean picture, and so is the landing of a whip, where a small smear would only double the face */
export const moments = (s: Scene, f: number): number[] => {
  const j = shotAt(s, f).join, px = j && !isCut(j) && j.ease === "whip" && f < j.f + j.n ? shift(s, f) : 0;
  const n = px < 24 ? 1 : Math.min(40, Math.ceil(px / 6)); return Array.from({ length: n }, (_, i) => f + (0.5 * i) / n);
};

/** the shot plan as rows, and what to look at again before rendering. It informs; it is not a gate */
export const plan = (s: Scene, fps = 30) => {
  const notes: string[] = [], name = (m: number) => (m < 1 ? "extreme close-up" : m < 1.35 ? "close-up" : m < 1.7 ? "medium close-up" : m < 2.3 ? "medium" : m < 3.4 ? "full" : "wide");
  const rows = s.shots.map((x, i) => {
    const st = startOf(x, s.a), ar = arriveOf(x, s.a), end = i + 1 < s.shots.length ? startOf(s.shots[i + 1], s.a) : s.b, hold = end - ar, last = x.size * (1 - (x.creep ?? 0) / 100) ** Math.max(0, hold);
    if (!x.why.trim()) notes.push(`${x.id}: no reason given, drop it or say why`);
    if (i && !x.join) notes.push(`${x.id}: say how the lens gets here (travel or cut)`);
    if (hold < 8) notes.push(`${x.id}: the lens rests only ${hold} frames before it leaves`);
    if (last < 1.1) notes.push(`${x.id}: ends at ${last.toFixed(2)} m, tight enough to enlarge the drawing`);
    return { at: +(st / fps).toFixed(1), seconds: +((end - st) / fps).toFixed(1), who: x.who, size: `${name(x.size)}, ${x.size.toFixed(2)} to ${last.toFixed(2)} m`, lens: `side ${x.az}, height ${x.el}`,
      gets_there: !x.join ? "opens on it" : isCut(x.join) ? "cut" : `${x.join.ease ?? "glide"} over ${x.join.n} frames`, hold: x.creep ? `push ${x.creep} %/frame` : "static", why: x.why };
  });
  const passes = s.shots.filter((x) => x.pass); if (passes.length > 1) notes.push(`${passes.length} foreground passes: the limit is one per short`);
  const fast = s.shots.filter((x) => x.join && !isCut(x.join) && x.join.ease === "whip"); fast.forEach((x, i) => { if (i && startOf(x) - arriveOf(fast[i - 1]) < 24) notes.push(`${x.id}: a second fast turn within 0.8 s of the last one`); });
  return { rows, notes };
};
