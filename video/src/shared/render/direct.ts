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
export type Join = { f: number; n: number; ease?: Ease } | { cut: number; /** a transition move: the place still changes on this frame, but the lens carries across it */ via?: Via };
/** the thing that fills the frame at the join: its middle, and how many metres of world are in view at the closest point */
export type Fill = { on: Spot; size: number; az?: number; el?: number };
/** a round outline seen square on: its middle and radius */
export type Ring = { on: Spot; r: number; az?: number; el?: number };
/** Transition moves (approved 2026-12-23; skill/DIRECTING.md says when). `out` frames of speeding up before the join, `in` frames of settling after it: the
 *  lens is fastest at the join and rests at both ends.
 *  through: into a thing until it fills the frame, and back out of the same thing in the next place
 *  whip:    the lens turns away on the spot and lands on somebody else; the change of place hides in the fast middle
 *  match:   (rare) two round shapes at the same size and place in the frame, `fill` of its width; the solver lines them up. A two-frame mix, both sides exactly at the join */
export type Via = { kind: "through"; out: number; in: number; from: Fill; to: Fill } | { kind: "whip"; out: number; in: number; yaw: number; pitch?: number } | { kind: "match"; out: number; in: number; from: Ring; to: Ring; fill?: number };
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
  pass?: string;                 // the one thing that passes close to the lens on the way here (counted per short, skill/DIRECTING.md). A foreground reveal is a pass: check it with uncover()
  mark?: "slide" | "time";      // a deliberate transition without a cut: slide = the lens carries us from one subject to the next, time = the light runs forwards or back while we stay. Counted, so it needs its reason in `why`
};
/** a kick on an impact, gone in 7 frames: [frame, strength in degrees] */
export type Hit = [number, number];
/** a jerk of the camera on a heave: [frame, strength in degrees, side]. One sharp jump, then it swings back and settles in about a third of a second (a hit only rattles). side -1 / 1 = which way it tilts */
export type Jolt = [number, number, number];
/** a focus pull: from frame f over n frames to `on`, held until `until`, then back to the shot's own target over `back` frames */
export type Pull = { f: number; n: number; on: (f: number, cam: Cam) => V3; until: number; back: number };
/** soft: the whip blur of 2026-12-23, shorter and lighter while somebody is still in the picture. New shorts set it; scenes without it keep the blur they were approved with */
export type Scene = { a: number; b: number; shots: Shot[]; hits?: Hit[]; jolts?: Jolt[]; pulls?: Pull[]; soft?: boolean };
export type Cam = { pos: V3; look: V3; fov: number; roll: number; blur: number; focus: V3 };

const D = Math.PI / 180, IX = [0, 1, 2] as const;
const c01 = (x: number) => Math.max(0, Math.min(1, x)), lp = (a: number, b: number, k: number) => a + (b - a) * k;
const v3 = (fn: (i: number) => number) => IX.map(fn) as V3, dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const EASE: Record<Ease, (u: number) => number> = {
  glide: (u) => u * u * u * (u * (u * 6 - 15) + 10),
  lunge: (u) => (u < 0.35 ? 0.5 * (u / 0.35) ** 2.4 : 1 - 0.5 * ((1 - u) / 0.65) ** 2.6),
  whip: (u) => (u < 0.45 ? 0.5 * (u / 0.45) ** 3 : 1 - 0.5 * ((1 - u) / 0.55) ** 3),
};
const isCut = (j?: Join): j is { cut: number; via?: Via } => !!j && "cut" in j;
/** the frame a shot starts (its travel begins, or it cuts in) and the frame the lens has arrived */
export const startOf = (s: Shot, a = 0) => (!s.join ? a : isCut(s.join) ? s.join.cut : s.join.f);
export const arriveOf = (s: Shot, a = 0) => (!s.join ? a : isCut(s.join) ? s.join.cut + (s.join.via?.in ?? 0) : s.join.f + s.join.n);

/** the frame the lens starts to leave for this shot */
const leaves = (s: Shot, a = 0) => startOf(s, a) - (isCut(s.join) ? s.join.via?.out ?? 0 : 0);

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

// ---- transition moves: how far along the lens is, 0 at rest .. 1 at the join ----
const LEAVE = { through: 2.4, whip: 3, match: 2.4 } as const, LAND = { through: 2.8, whip: 3.2, match: 2.8 } as const;
/** the closest point of a move, square on to the thing */
const close = (v: Via, side: 0 | 1, L: Lens, f: number): Lens | null => {
  if (v.kind === "whip") return null; const q = side ? v.to : v.from, size = v.kind === "through" ? (q as Fill).size : ((q as Ring).r * 32) / (9 * (v.fill ?? 0.92));
  return solve({ id: "", who: "", why: "", on: q.on, size, az: q.az ?? 0, el: q.el ?? 0, at: [0, 0], lens: L.fov, blur: 0 }, f, f);
};
const toward = (L: Lens, v: Via, side: 0 | 1, k: number, f: number): Lens => {
  if (k <= 0) return L; const T = close(v, side, L, f);
  if (!T) { const w = v as Extract<Via, { kind: "whip" }>, sg = side ? -1 : 1; return { ...L, yaw: L.yaw + sg * w.yaw * k, pitch: L.pitch + sg * (w.pitch ?? 0) * k }; }
  const mid = (l: Lens) => { const y = l.yaw * D, q = l.pitch * D, d: V3 = [Math.cos(q) * Math.sin(y), Math.sin(q), -Math.cos(q) * Math.cos(y)]; return v3((i) => l.pos[i] + d[i] * l.dist); }, A = mid(L), B = mid(T), kk = 1 - (1 - k) ** 1.6; // it finds the thing first, then goes in; the size changes by ratio, so the thing grows evenly to the eye
  const dist = Math.exp(lp(Math.log(L.dist), Math.log(T.dist), k)), yaw = lp(L.yaw, T.yaw, k), pitch = lp(L.pitch, T.pitch, k), y = yaw * D, q = pitch * D, dir: V3 = [Math.cos(q) * Math.sin(y), Math.sin(q), -Math.cos(q) * Math.cos(y)];
  return { ...L, pos: v3((i) => lp(A[i], B[i], kk) - dir[i] * dist), yaw, pitch, roll: L.roll * (1 - k), blur: L.blur * (1 - k), dist };
};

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
  const came = run[0].join, next = run.slice(1).find((x) => isCut(x.join))?.join;
  if (isCut(came) && came.via) L = toward(L, came.via, 1, (1 - c01((f - came.cut) / came.via.in)) ** LAND[came.via.kind], f);
  if (isCut(next) && next.via) L = toward(L, next.via, 0, c01((f - next.cut + next.via.out) / next.via.out) ** LEAVE[next.via.kind], f);
  let kick = 0, twist = 0;
  for (const [h, k] of s.hits ?? []) { const n = f - h; if (n >= 0 && n < 7) { const e = k * (1 - n / 7) ** 2, sg = Math.floor(n) % 2 ? -1 : 1; kick += sg * e; twist -= 0.5 * sg * e; } }
  for (const [h, k, side] of s.jolts ?? []) { const n = f - h; if (n >= 0 && n < 14) { const e = k * Math.exp(-n / 3.4) * Math.cos(n * 1.15) * (1 - n / 14); kick += e; twist += 0.8 * side * e; } }
  const y = L.yaw * D, q = (L.pitch + kick) * D, dir: V3 = [Math.cos(q) * Math.sin(y), Math.sin(q), -Math.cos(q) * Math.cos(y)], along = (d: number) => v3((i) => L.pos[i] + dir[i] * d);
  const cam: Cam = { pos: L.pos, look: along(1), fov: L.fov, roll: (L.roll + twist) * D, blur: L.blur, focus: along(L.dist) };
  let dist = L.dist;
  for (const p of s.pulls ?? []) { const k = EASE.glide(c01((f - p.f) / p.n)) * (1 - EASE.glide(c01((f - p.until) / p.back))); if (k > 0) { const t = p.on(f, cam); dist = 1 / lp(1 / dist, 1 / Math.max(0.05, dot(v3((i) => t[i] - cam.pos[i]), dir)), k); } }
  return { ...cam, focus: along(dist) };
};

/** how far the picture moves in half a frame, px at 1080 x 1920, on the subject's plane */
const shift = (s: Scene, f: number): number => {
  const a = camera({ ...s, hits: [], jolts: [], pulls: [] }, f), b = camera({ ...s, hits: [], jolts: [], pulls: [] }, f + 0.499), d = Math.hypot(...v3((i) => a.focus[i] - a.pos[i])); let m = 0;
  for (const [x, y] of [[0, 0], [-0.7, 0.7], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7]]) { const p = project(b, inFrame(a, x, y, d)); m = Math.max(m, p.z <= 0 ? 960 : Math.hypot((p.x - x) * 540, (p.y - y) * 960)); }
  return m;
};
/** the soft whip blur: a third of a frame at full speed (it was half), fading out below ~400 px a frame, where a face or a hat is still in the picture,
 *  and drawn in finer steps so that an outline smears instead of splitting into lines */
const softSpan = (s: Scene, f: number): { px: number; len: number } => { const v = 2 * shift(s, f), t = c01((v - 90) / 330), len = 0.33 * t * t * (3 - 2 * t); return { px: v * len, len }; };
const softly = (s: Scene, f: number): number[] => { const { px, len } = softSpan(s, f), n = Math.min(40, Math.ceil(px / 5)); return px < 8 ? [f] : Array.from({ length: n }, (_, i) => f + (len * i) / n); };
/** is frame f inside a whip whose blur is the soft one? */
const softWhip = (s: Scene, f: number): boolean => {
  for (const x of s.shots) { const j = x.join; if (isCut(j) && j.via && f >= j.cut - j.via.out && f < j.cut + j.via.in) return j.via.kind === "whip"; }
  const j = shotAt(s, f).join; return !!s.soft && !!j && !isCut(j) && j.ease === "whip" && f < j.f + j.n;
};
/** the moments a frame is drawn at for motion blur (half-open shutter); give it to StageWorld.moments. Selective on purpose (owner,
 *  2026-12-22): only the fast middle of a whip turn is blurred, along its own direction. Pushes, follows, lunges and holds are always
 *  one clean picture, and so is the landing of a whip, where a small smear would only double the face.
 *  A shape match uses the same averaging for its two-frame mix: both sides stand exactly at the join, so the two outlines are one */
export const moments = (s: Scene, f: number): number[] => {
  for (const x of s.shots) { const j = x.join; if (!isCut(j) || !j.via || f < j.cut - j.via.out || f >= j.cut + j.via.in) continue;
    if (j.via.kind === "whip") return softly(s, f);
    if (j.via.kind === "match" && (f === j.cut - 1 || f === j.cut)) { const a = j.cut - 1e-3, b = j.cut; return f < j.cut ? [a, a, b] : [b, b, a]; }
    return [f]; }
  const j = shotAt(s, f).join, px = j && !isCut(j) && j.ease === "whip" && f < j.f + j.n ? shift(s, f) : 0; if (s.soft && px) return softly(s, f);
  const n = px < 24 ? 1 : Math.min(40, Math.ceil(px / 6)); return Array.from({ length: n }, (_, i) => f + (0.5 * i) / n);
};

/** one picture of a blurred frame: drawn at t, and smeared from where the lens points at the start of its share of the blur to where it points at the end */
export type Exposure = { t: number; turn?: { at: Cam; from: Cam; to: Cam }; taps?: number };
const REACH = 40, DRIFT = 3; // px one picture is smeared over, and px that something 1 m from the lens may slide sideways in that time (a smear can't show that: more pictures do)
/** what StageWorld.shutter wants, for new shorts: the pictures behind frame f. The soft whip blur in about an eighth of the pictures `moments` needs, and without steps */
export const shutter = (s: Scene, f: number): Exposure[] => {
  const { px, len } = softWhip(s, f) ? softSpan(s, f) : { px: 0, len: 0 }; if (px < 8) return moments(s, f).map((t) => ({ t }));
  const a = camera(s, f), b = camera(s, f + len), slide = (Math.hypot(...v3((i) => b.pos[i] - a.pos[i])) * 960) / Math.tan((a.fov * D) / 2), n = Math.min(40, Math.max(1, Math.ceil(px / REACH), Math.ceil(slide / DRIFT))), step = len / n;
  return Array.from({ length: n }, (_, i) => { const t = f + step * (i + 0.5); return { t, turn: { at: camera(s, t), from: camera(s, t - step / 2), to: camera(s, t + step / 2) }, taps: Math.max(4, Math.ceil(px / n / 2.5)) }; });
};

/** a foreground reveal in numbers: somebody `by` (feet), `half` metres wide each way and `h` tall, passes between the lens and `spot`. Returns the frames he touches
 *  the spot (aim for 0.5-0.7 s), the frames he hides it completely (change what stands there then), and the highest point of his hat while he is in the picture (keep it under 1) */
export const uncover = (s: Scene, o: { by: (f: number) => V3; half: number; h: number; spot: V3; spotHalf: number; a: number; b: number }) => {
  let from = -1, to = -1, h0 = -1, h1 = -1, top = -9; for (let f = o.a; f <= o.b; f++) { const c = camera(s, f), { rt } = axes(c), side = (p: V3, k: number) => project(c, v3((i) => p[i] + rt[i] * k)), p = o.by(f), y = p[1] + 0.6 * o.h, m: V3 = [p[0], y, p[2]], l = side(m, -o.half).x, r = side(m, o.half).x, a = side(o.spot, -o.spotHalf).x, b = side(o.spot, o.spotHalf).x;
    if (r > a && l < b) { if (from < 0) from = f; to = f; if (l <= a && r >= b) { if (h0 < 0) h0 = f; h1 = f; } } if (Math.abs(project(c, m).x) < 1) top = Math.max(top, project(c, [p[0], p[1] + o.h, p[2]]).y); }
  return { from, to, seconds: (to - from + 1) / 30, hiddenFrom: h0, hiddenTo: h1, top };
};

/** the deliberate transition moves of a scene: joins with a `via`, fast turns inside one place, foreground passes, and marked slides and time changes. How many a short may have is counted over all its scenes: limits.ts */
export const moves = (s: Scene): { shot: string; frame: number; kind: Via["kind"] | "reveal" | "slide" | "time"; why: string }[] => s.shots.flatMap((x) => {
  const at = { shot: x.id, frame: startOf(x, s.a), why: x.why }, j = x.join, kind = isCut(j) ? j.via?.kind : j?.ease === "whip" ? ("whip" as const) : undefined; return [...(kind ? [{ ...at, kind }] : []), ...(x.pass ? [{ ...at, kind: "reveal" as const }] : []), ...(x.mark ? [{ ...at, kind: x.mark }] : [])];
});

/** the shot plan as rows, and what to look at again before rendering. It informs; it is not a gate. The limits per short are checked by scripts/check_transitions.mjs */
export const plan = (s: Scene, fps = 30) => {
  const notes: string[] = [], name = (m: number) => (m < 1 ? "extreme close-up" : m < 1.35 ? "close-up" : m < 1.7 ? "medium close-up" : m < 2.3 ? "medium" : m < 3.4 ? "full" : "wide");
  const rows = s.shots.map((x, i) => {
    const st = startOf(x, s.a), ar = arriveOf(x, s.a), end = i + 1 < s.shots.length ? startOf(s.shots[i + 1], s.a) : s.b, hold = end - ar, last = x.size * (1 - (x.creep ?? 0) / 100) ** Math.max(0, hold);
    if (!x.why.trim()) notes.push(`${x.id}: no reason given, drop it or say why`);
    if (i && !x.join) notes.push(`${x.id}: say how the lens gets here (travel or cut)`);
    if (hold < 8) notes.push(`${x.id}: the lens rests only ${hold} frames before it leaves`);
    if (last < 1.1) notes.push(`${x.id}: ends at ${last.toFixed(2)} m, tight enough to enlarge the drawing`);
    return { at: +(st / fps).toFixed(1), seconds: +((end - st) / fps).toFixed(1), who: x.who, size: `${name(x.size)}, ${x.size.toFixed(2)} to ${last.toFixed(2)} m`, lens: `side ${x.az}, height ${x.el}`,
      gets_there: !x.join ? "opens on it" : isCut(x.join) ? (x.join.via ? `${x.join.via.kind}, ${x.join.via.out} frames out, ${x.join.via.in} in` : "cut") : `${x.join.ease ?? "glide"} over ${x.join.n} frames`, hold: x.creep ? `push ${x.creep} %/frame` : "static", why: x.why };
  });
  if (!s.soft && moves(s).some((m) => m.kind === "whip")) notes.push("whip blur is the old, stronger one: set soft: true (new shorts)");
  s.shots.forEach((x, i) => { if (i && isCut(x.join) && x.join.via) { const rest = x.join.cut - x.join.via.out - arriveOf(s.shots[i - 1], s.a), stay = (i + 1 < s.shots.length ? leaves(s.shots[i + 1], s.a) : s.b) - arriveOf(x, s.a); if (rest < 8) notes.push(`${x.id}: only ${rest} still frames before the ${x.join.via.kind}`); if (stay < 12) notes.push(`${x.id}: only ${stay} still frames after the ${x.join.via.kind}`); } });
  const fast = s.shots.filter((x) => x.join && !isCut(x.join) && x.join.ease === "whip"); fast.forEach((x, i) => { if (i && startOf(x) - arriveOf(fast[i - 1]) < 24) notes.push(`${x.id}: a second fast turn within 0.8 s of the last one`); });
  return { rows, notes };
};
