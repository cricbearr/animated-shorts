// THE POSE-LIBRARY RIG (approved on the acting bench, moved here 2026-12-22): front, 3/4, side, 3/4 rear and rear drawings with
// planted feet, pinned hands and gestures. Shorts that move the camera freely use this folder (stand.ts, orient.ts); shorts
// built on ../toon.ts stay on it. videos/actingbench/rig is the frozen copy the published soup short was made with.
// SHARED CHARACTER RIG (RETENTION.md 4d). New shorts import their cast drawing from here instead of copying toon.ts.
// Started from the socks short's toon.ts (2026-12-08) and extended with: talk mouths (the mouth is separate from the
// expression), a gesture set for both views, a seated -> standing in-between ("rise"), a run cycle, a walk / run
// amplitude (so a walker settles into a stand instead of freezing mid-stride) and a breathing layer.
// The timing side (lip-sync from words.json, gesture easing, distance-locked gait, layered idle) is in ./acting.ts.
// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
import { withRim } from "./rim";
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid" | "tall" | "lean" | "baby" | "compact";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build; bun?: string;
  /** knitted wool socks drawn ON the legs (striped tube along the shin + a soft sock foot) */
  sock?: { col: string; stripe: string; cuff: string };
  // ---- extra costume parts (2026-12-09); hats "quiff" (swept-up front) and "bald" (side tufts + comb-over) ----
  /** a pattern printed on the shirt / kurta */
  print?: { col: string; kind: "flowers" | "dots" | "check" | /** 2026-12-28: broad bands across the body */ "stripes" };
  /** sleeveless vest (bandi) over the shirt: two front panels */
  vest?: string;
  /** cloth below the waist over the legs: kurta hem (len ~0.45 of the leg) or a lungi (~0.85); stripe = woven check */
  skirt?: { col: string; len: number; stripe?: string };
  /** "short" = half sleeves (bare forearms), "none" = sleeveless banian (bare arms); "tee" (2026-12-27, Roshan) = half
   *  sleeves in the shirt colour over bare forearms, both with an ink outline (use it with armInk) */
  sleeve?: "short" | "none" | "tee";
  /** no buttons down the front (banian) */
  noButtons?: boolean;
  /** whistle on a cord round the neck (cord colour) */
  whistle?: string;
  /** 2026-12-28 (penguins): baggy trousers drawn over the legs (all the others have plain ink legs): colour, stripe colour, how far down they reach (default 0.9 of
   *  the leg) and how wide the hem is (default 1) */
  trousers?: { col: string; stripe?: string; len?: number; wide?: number };
  /** round spectacles */
  glasses?: boolean;
  /** pen tucked behind the ear (pen colour) */
  pen?: string;
  /** checked towel over the left shoulder */
  gamchha?: { col: string; check: string };
  /** 2026-12-12 (sticks short): hat "turban" = a wrapped turban (pagri) over the crown; band = its lower roll,
   *  jewel = a brooch at the front, plume = a feather rising from the brooch */
  turban?: { col: string; band?: string; jewel?: string; plume?: string };
  /** 2026-12-16 (coinedge draft 2): arms in the sleeve's own colour with an ink outline and small skin hands (the default
   *  thin half-ink arms vanish against bright walls) */
  armInk?: boolean;
  /** colour of the hands when it is not the skin (soot, gloves); with armInk */
  hands?: string;
  /** a big two-lobed moustache with an outline instead of the thin tapered one */
  bushy?: boolean;
  /** the colour of the top hat's band (default: the jacket's) */
  hatBand?: string;
  /** 2026-12-27 (Roshan): every face gets the big white eyes with pupils (lid -> half-lidded big eye, dot / small -> big,
   *  slit -> lidded big eye), so even his neutral face reads at phone size. Hat "messy" = a mop of uneven spikes with two
   *  stray hairs; build "compact" = a slightly bigger head on a shorter body */
  bigEyes?: boolean;
  /** 2026-12-27 (owner): arms and hands are plain black ink like the legs: no sleeve over the arm and no skin-coloured hand, whatever `sleeve` and
   *  `armInk` say. New shorts take it from LOOK */
  inkArms?: boolean;
  /** 2026-12-27 (owner): strength 0..1 of the thin highlight inside the outline on the light side (rim.ts); rimTint = its colour (default warm white; the
   *  scene's own light still colours the card). New shorts take it from LOOK */
  rim?: number; rimTint?: string;
  /** 2026-12-31 (Roshan's ink-and-shade look, rig/ink.ts): draws the whole figure through this pen instead of the plain one, wherever the outfit is used
   *  (bodyFront, bodySide, stand, walks). u = 1 % of the head's width */
  brush?: (p: Pen, view: { u: number; side: boolean; back: boolean; turn: number; headTurn: number }) => Pen;
};
/** the look of every new character (owner, 2026-12-27): black arms and hands, a rim highlight. Spread it into each Outfit: { ...LOOK, jacket: ... } */
export const LOOK = { inkArms: true, rim: 1 } satisfies Partial<Outfit>;
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const sstep = (x: number) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "sly" | "wink"
  // 2026-12-16 (coinedge draft 2): faces with big white eyes and pupils, readable at phone size
  | "scheme" | "grump" | "doubt" | "joy" | "wow" | "angry" | "smug" | "worry";
type EyeK = "big" | "bigHalf" | "bigLid" | "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "slyGrin" | "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick"
  | "talkS" | "talkW" | "talkO" | "talkE";
/** mouth shapes of a speaking character (lip-sync): overrides the expression's mouth, keeps its eyes and brows */
export type TalkShape = "shut" | "small" | "wide" | "round" | "teeth";
const TALK: Record<TalkShape, MouthK> = { shut: "dash", small: "talkS", wide: "talkW", round: "talkO", teeth: "talkE" };
/** arm gestures (front view). Two-handed: up, hips, cross, shrug. The rest use one arm (`side`, default screen-right). */
export type Gesture = "point" | "palm" | "up" | "wag" | "hips" | "facepalm" | "cross" | "count" | "chest" | "shrug" | "wave"
  /** 2026-12-11: clap = both palms meet in front of the chest, about 3 claps a second (t); grip = both hands low and forward on walker handles */
  | "clap" | "grip";
/** k: 0 = arm hanging, 1 = gesture reached (may overshoot a little, see acting.gestureK); t: seconds, for wag / wave */
export type GestureOpt = { name: Gesture; k?: number; side?: -1 | 1; t?: number };
export type SideGesture = "point" | "palm" | "up" | "wag";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  /** mischief: half-lidded eyes, inner brows down and outer up, a one-sided smirk (2026-12-09, the borrow short) */
  sly: { eye: ["slit", "slit"], brow: [2, -5], mouth: "smirk" },
  /** a wink: the facing-side eye shut in a happy arc, the other open, brows up, smirk */
  wink: { eye: ["dot", "happy"], brow: [-2, -4], mouth: "smirk" },
  scheme: { eye: ["bigLid", "bigLid"], brow: [5, -5], mouth: "slyGrin" },
  grump: { eye: ["bigHalf", "bigHalf"], brow: [4, 0], mouth: "frown" },
  doubt: { eye: ["bigHalf", "big"], brow: [1, -3], mouth: "dash" },
  joy: { eye: ["big", "big"], brow: [-3, -2], mouth: "grin" },
  wow: { eye: ["big", "big"], brow: [-6, -4], mouth: "o" },
  angry: { eye: ["bigLid", "bigLid"], brow: [6, -4], mouth: "teeth" },
  smug: { eye: ["bigHalf", "bigHalf"], brow: [-2, -4], mouth: "smirk" },
  worry: { eye: ["big", "big"], brow: [-5, 3], mouth: "wave" },
};
const isBig = (k: EyeK) => k === "big" || k === "bigHalf" || k === "bigLid";
const bigOf = (k: EyeK): EyeK => (k === "lid" ? "bigHalf" : k === "dot" || k === "small" ? "big" : k === "slit" ? "bigLid" : k);
type FaceDef = { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK };
const faceOf = (expr: Expr, bigEyes: boolean): FaceDef => { const F = FACE[expr]; return bigEyes ? { ...F, eye: [bigOf(F.eye[0]), bigOf(F.eye[1])] } : F; };
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k === "big" ? "bigHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "big": case "bigHalf": case "bigLid": {
      const rx = 10.5 * u, ry = 12 * u, px = x + look * 4.6 * u, py = ey + (kind === "big" ? 0.5 : 3) * u, E = ellPts(x, ey, rx, ry);
      p.poly(E, WHITE, 0);
      p.clip(E, () => {
        p.ell(px, py, 5 * u, 6 * u, INK, 0); p.ell(px - 1.6 * u, py - 2.4 * u, 1.7 * u, 2 * u, WHITE, 0);
        if (kind !== "big") { // the lid: level when bored, sloping down to the nose when scheming or angry
          const yi = ey + (kind === "bigLid" ? 1 : -2) * u, yo = ey + (kind === "bigLid" ? -9 : -2) * u, xi = x - side * 1.1 * rx, xo = x + side * 1.1 * rx;
          p.poly([[xi, ey - 1.3 * ry], [xo, ey - 1.3 * ry], [xo, yo], [xi, yi]], mul(skin, [0.95, 0.89, 0.87]), 0); p.stroke([[xi, yi], [xo, yo]], 3.2 * u);
        }
      });
      p.poly(E, null, 2.8 * u);
      break;
    }
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "slyGrin": { // a toothy grin pulled up on one side
      const q: P2[] = [], w = 14 * u * k;
      for (let i = 0; i <= 12; i++) { const t = i / 12; q.push([mx - w + 2 * w * t, my - (2 + 7 * t * t) * u + 2.5 * u * Math.sin(Math.PI * t)]); }
      for (let i = 12; i >= 0; i--) { const t = i / 12; q.push([mx - w + 2 * w * t, my - (2 + 7 * t * t) * u + 10.5 * u * Math.sin(Math.PI * Math.min(1, 0.04 + t * 0.96)) ** 0.8]); }
      p.poly(q, WHITE, 0);
      p.clip(q, () => { for (const j of [-0.5, 0, 0.5]) p.stroke([[mx + j * w, my - 12 * u], [mx + j * w, my + 12 * u]], 1.5 * u); });
      p.poly(q, null, 3 * u);
      break;
    }
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
    // ---- talk shapes ----
    case "talkS": p.ell(mx, my + u, 6 * u * k, 3.6 * u, MOUTH, 2.8 * u); break;
    case "talkW": {
      const rx = 9.5 * u * k, ry = 9 * u, cy = my + 2.5 * u, oval = ellPts(mx, cy, rx, ry);
      p.poly(oval, MOUTH, 0);
      p.clip(oval, () => {
        p.poly([[mx - rx, cy - ry], [mx + rx, cy - ry], [mx + rx, cy - ry + 4.5 * u], [mx - rx, cy - ry + 4.5 * u]], WHITE, 0);
        p.ell(mx, cy + 0.8 * ry, 0.62 * rx, 0.5 * ry, TONGUE, 0);
      });
      p.poly(oval, null, 3 * u);
      break;
    }
    case "talkO": p.ell(mx, my + 1.5 * u, 5.2 * u * k, 6.8 * u, MOUTH, 3 * u); break;
    case "talkE":
      p.poly([[mx - 10 * u * k, my - 3 * u], [mx + 10 * u * k, my - 3 * u], [mx + 8.5 * u * k, my + 4.5 * u], [mx - 8.5 * u * k, my + 4.5 * u]], WHITE, 3 * u);
      p.stroke([[mx - 9 * u * k, my + 0.6 * u], [mx + 9 * u * k, my + 0.6 * u]], 1.4 * u);
      break;
  }
};

/** a walrus moustache: two full lobes that curl up at the tips; half = the profile's single lobe */
const bushyM = (p: Pen, mx: number, y: number, u: number, col: string, k: number, half = false) => {
  const L = (s: number): P2[] => [...curve([mx, y - 4.5 * u], [mx + s * 12 * u * k, y - 8 * u], [mx + s * 25 * u * k, y - 3 * u], 8), ...curve([mx + s * 25 * u * k, y - 3 * u], [mx + s * 17 * u * k, y + 10 * u], [mx, y + 3.5 * u], 8)];
  for (const s of half ? [-1] : [-1, 1]) { const q = L(s); p.poly(q, col, 2.8 * u); p.stroke([[mx + s * 6 * u * k, y - 1 * u], [mx + s * 14 * u * k, y + 0.5 * u]], 1.3 * u, mul(col, [0.7, 0.7, 0.7])); }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, talk?: TalkShape | null, bushy = false, turn = 0, bigEyes = false) => {
  // BENCH: turn slides the features toward the turn, keeps the near eye full and narrows the far one, adds a nose tick
  const tt = Math.min(1.5, Math.abs(turn)), td = Math.sign(turn) || 1;
  const u = W / 100, F = faceOf(expr, bigEyes), fx = cx + 7 * u * facing + 19 * u * turn, big = isBig(F.eye[0]);
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy + (big ? 1 * u : 0);
  for (const side of [-1, 1]) {
    const far = tt > 0 && side === td, x = fx + side * ex * (far ? 1 - 0.28 * tt : 1 + 0.04 * tt), ws = far ? 1 - 0.38 * tt : 1;
    const kind = eyeKind(F.eye[(facing || turn ? side === Math.sign(facing || turn) : side > 0) ? 1 : 0], lid);
    const g = p.g, [qx, qy] = p.P(x, ey);
    if (ws !== 1) { g.save(); g.translate(qx, qy); g.scale(ws, 1); g.translate(-qx, -qy); }
    eye(p, kind, x, ey, u, side, look + 0.5 * turn, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else if (big) taper(p, [x - side * 9 * u, ey + (-16.5 + dI) * u], [x + side * 10 * u, ey + (-16.5 + dO) * u], 5.6 * u, 3 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
    if (ws !== 1) g.restore();
  }
  if (tt > 0.35) { const nx = fx + td * ex * 0.55, k = Math.min(1, (tt - 0.35) / 0.4); p.stroke([[nx, ey + 4 * u], [nx + td * 3.5 * k * u, ey + 9.5 * u], [nx - td * 1 * u, ey + 10.5 * u]], 3 * u); }
  const mx = cx + 8 * u * facing + 21 * u * turn, my = cy + (bushy ? 27 : big ? 22 : 20) * u;
  mouth(p, talk ? TALK[talk] : F.mouth, mx, my, u);
  if (moustache && bushy) bushyM(p, mx, cy + 18.5 * u, u, moustache, 1);
  else if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false,
  talk?: TalkShape | null, bushy = false, bigEyes = false) => {
  const u = W / 100, F = faceOf(expr, bigEyes), ex = hx + 27 * u, ey = hy, big = isBig(F.eye[1]);
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else if (big) taper(p, [ex + 9 * u, ey + (-16.5 + dI) * u], [ex - 10 * u, ey + (-16.5 + dO) * u], 5.6 * u, 3 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, talk ? TALK[talk] : F.mouth, hx + 33 * u, hy + (bushy ? 27 : 21) * u, u, 0.62);
  if (moustache && bushy) bushyM(p, hx + 43 * u, hy + 15 * u, u, moustache, 0.85, true);
  else if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.bun) { // hair bun at the back of the head
    const bx = side ? cx - 0.78 * H.a : cx, by = side ? hc - 0.35 * H.b : hc - 0.95 * H.b, r = 0.42 * H.a;
    const bp = blobPts(bx, by, { ...H, a: r, b: r * 0.9, asym: 0, egg: 0, rot: 0, seed: H.seed + 5 });
    p.shadedFill(bp, o.bun, mul(o.bun, SH_FELT), light, r);
    p.inkRing(bp, ow * 0.8, thick);
  }
  if (o.hat === "bald") { // side tufts peeking out from behind the head, above the ears
    const col = o.hair ?? "#3a3a3a", u = H.a / 50;
    const tuft = (tx: number, ty: number, s: number) => {
      const tb = blobPts(tx, ty, { a: 0.09 * 2 * H.a, b: 0.15 * 2 * H.b, nTop: 2.4, nBot: 2, egg: -0.2, asym: 0.2 * s, rot: rad(-14 * s), noise: 0.05, seed: H.seed + 40 + s });
      p.shadedFill(tb, col, mul(col, SH_FELT), light, 0.18 * H.a, 0.35); p.inkRing(tb, ow * 0.8, thick);
      for (let k = 0; k < 3; k++) p.stroke([[tx + s * (4 + 5 * k) * u, ty - (14 - 9 * k) * u], [tx + s * (14 + 5 * k) * u, ty - (17 - 9 * k) * u]], 1.6 * u, INK);
    };
    if (side) tuft(cx - 0.9 * H.a, hc - 0.05 * H.b, -1);
    else for (const s of [-1, 1]) tuft(cx + s * 0.9 * H.a, hc - 0.1 * H.b, s);
  }
  if (o.hat !== "bonnet" && o.hat !== "hood") return;
  const hood = o.hat === "hood", hk = hood ? 1.24 : 1.17;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b + (hood ? 0.06 * H.b : 0), { ...H, a: H.a * hk, b: H.b * (hood ? 1.2 : 1.13), asym: 0, egg: 0.04, seed: H.seed + 3 });
  const hcol = hood ? (o.cap ?? o.jacket) : BONNET;
  p.shadedFill(bb, hcol, mul(hcol, SH_CLOTH), light, H.a * hk);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair" || o.hat === "quiff" || o.hat === "messy") {
    const isHair = o.hat !== "cap", messy = o.hat === "messy";
    const cut = crown + (o.hat === "cap" ? 0.3 : o.hat === "messy" ? 0.25 : 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && isHair && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (messy) { // a mop of uneven spikes: every stretch of the hairline is pushed out to a leaning tip
      const LEN = [10, 24, 13, 30, 16, 27, 12, 22, 9], LEAN = [0.5, -0.35, 0.45, -0.2, 0.3, -0.45, 0.35, -0.3, 0.4];
      const N = LEN.length, m = arc.length - 1, out: P2[] = [];
      for (let k = 0; k < N; k++) {
        const i0 = Math.round((k / N) * m), i1 = Math.round(((k + 1) / N) * m), ic = Math.round((i0 + i1) / 2);
        const [bx, by] = arc[ic], nl = Math.hypot(bx - cx, by - hc) || 1, nx = (bx - cx) / nl, ny = (by - hc) / nl;
        const [ax, ay] = arc[i0], [ex, ey] = arc[i1], lean = LEAN[k] * (side ? 1 : facing || 1);
        out.push(arc[i0], [bx + nx * LEN[k] * u + (ex - ax) * lean, by + ny * LEN[k] * u + (ey - ay) * lean]);
      }
      out.push(arc[m]);
      arc.length = 0; arc.push(...out);
    }
    if (isHair) { // scalloped lower edge (messy: an uneven jagged fringe)
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0], dip = messy ? [0, 5, -2, 6, 1, 4] : [0, 4, 0, 4, 0, 4];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + dip[i] * u]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (messy) { // two stray hairs off the crown and a couple of strand lines
      const sx = cx + (side ? -4 : 6 * (facing || 1)) * u, sy = crown - 6 * u;
      p.stroke(R(curve([sx, sy + 14 * u], [sx - 4 * u, sy - 16 * u], [sx + 13 * u, sy - 30 * u], 8)), 3.4 * u, mix(col, INK, 0.5));
      p.stroke(R(curve([sx - 14 * u, sy + 16 * u], [sx - 22 * u, sy - 4 * u], [sx - 30 * u, sy - 16 * u], 8)), 3.2 * u, mix(col, INK, 0.5));
      for (const k of [-0.5, 0.05, 0.5]) p.stroke(R([[cx + k * 0.6 * W - 5 * u, crown + 0.1 * HH], [cx + k * 0.6 * W + 3 * u, crown + 0.24 * HH]]), 1.6 * u);
    }
    if (o.hat === "quiff") { // a tall swept-up front: a leaning blob over the forehead + two comb strokes
      const qx = side ? cx + 0.2 * W : cx + 9 * u * (facing || 1), qy = crown + 0.02 * HH;
      const Q: Blob = { a: (side ? 0.36 : 0.34) * W, b: 0.19 * HH, nTop: 1.9, nBot: 2.4, egg: 0, asym: 0.1, rot: side ? rad(-18) : rad(-8 * (facing || 1)), noise: 0.01, seed: seed + 31 };
      const qp = R(blobPts(qx, qy, Q));
      p.shadedFill(qp, col, mul(col, SH_FELT), light, Q.a, 0.35);
      p.poly(qp, null, ow);
      for (const k of [-0.35, 0.15]) p.stroke(R([[qx + k * Q.a - 8 * u, qy + 0.5 * Q.b], [qx + k * Q.a + 4 * u, qy - 0.2 * Q.b], [qx + k * Q.a + 18 * u, qy - 0.55 * Q.b]]), 1.6 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "bald") {
    // shiny dome, two side tufts above the ears (one at the back in profile), three comb-over strands
    const col = o.hair ?? "#3a3a3a";
    for (let i = 0; i < 3; i++) {
      const y0 = crown + (0.07 + 0.035 * i) * HH;
      p.stroke(R(curve([cx - 0.42 * W, y0 + 8 * u], [cx + (side ? 4 : -2) * u, y0 - 4 * u], [cx + 0.4 * W, y0 + 6 * u], 8)), 1.8 * u, col);
    }
    const [sx, sy] = R([[cx + (side ? 0.1 : -0.18) * W, crown + 0.16 * HH]])[0];
    p.ell(sx, sy, 9 * u, 4 * u, "#ffffff", 0, 0, 360, -20);
  } else if (o.hat === "foil") {
    // home-made tinfoil cap: crumpled cone over the crown, silver with creases and a hot glint
    const yb = crown + 0.3 * HH, ht = 0.62 * HH, wb = 0.5 * W, lean = side ? -8 * u : 0;
    const pts: P2[] = [];
    const N = 14;
    for (let i = 0; i <= N; i++) { const t = i / N; pts.push([cx - wb + 2 * wb * t, yb + 4 * u * Math.sin(t * Math.PI) + (i % 2 ? 2.5 * u : 0)]); }
    pts.reverse();
    pts.push([cx - 0.36 * wb + lean * 0.5, yb - 0.45 * ht + 3 * u], [cx - 0.12 * wb + lean, yb - ht], [cx + 0.1 * wb + lean, yb - 0.94 * ht], [cx + 0.38 * wb + lean * 0.5, yb - 0.5 * ht - 2 * u]);
    const body = R(pts);
    p.shadedFill(body, "#dfe4ea", "#8a93a3", light, wb, 0.3);
    p.clip(body, () => {
      for (const [x0, y0, x1, y1] of [[-0.6, 0.1, -0.15, -0.8], [0.05, 0.05, 0.25, -0.7], [0.45, 0.0, 0.1, -0.45], [-0.3, -0.3, 0.3, -0.25]] as const)
        p.stroke(R([[cx + x0 * wb, yb + y0 * ht], [cx + x1 * wb, yb + y1 * ht]]), 1.6 * u, "#7d8594");
      const [gx, gy] = R([[cx - 0.22 * wb, yb - 0.5 * ht]])[0];
      p.ell(gx, gy, 6 * u, 3 * u, "#ffffff", 0, 0, 360, -50);
    });
    p.poly(body, null, ow);
  } else if (o.hat === "toque") {
    // 2026-12-16 (coinedge short): a baker's tall white hat: a straight band, a puffed crown with three soft pleats
    const col = o.cap ?? "#fbf7ee", yb = crown + 0.27 * HH, bh = 0.2 * HH, wb = 0.44 * W, top = yb - 0.78 * HH, ox = side ? -0.04 * W : 0;
    const puff: P2[] = [[cx - wb * 0.92, yb - bh]];
    for (let i = 0; i <= 20; i++) { const t = Math.PI * (i / 20), b = 1 + 0.06 * Math.cos(3 * t); puff.push([cx + ox - Math.cos(t) * wb * 1.32 * b, yb - bh - 0.06 * HH - Math.sin(t) ** 0.75 * (yb - bh - top) * b]); }
    puff.push([cx + wb * 0.92, yb - bh]);
    const body = R(puff);
    p.shadedFill(body, col, mul(col, [0.84, 0.84, 0.9]), light, wb * 1.3, 0.4);
    p.clip(body, () => { for (const k of [-0.5, 0.02, 0.52]) p.stroke(R(curve([cx + k * wb * 1.1, yb - bh], [cx + ox + k * wb * 1.35, yb - bh - 0.22 * HH], [cx + ox + k * wb * 1.5, yb - bh - 0.36 * HH], 8)), 1.8 * u, shade(col, 0.74)); });
    p.poly(body, null, ow);
    const band = R([...sag(yb, wb).reverse(), [cx - wb, yb - bh], [cx + wb, yb - bh]]);
    p.shadedFill(band, col, mul(col, [0.88, 0.88, 0.93]), light, wb, 0.4);
    p.poly(band, null, ow);
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.hatBand ?? o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "topee" || o.hat === "fireman") {
    // pith helmet (the official) / brass fire helmet: a dome over the crown with a sloped brim and a band
    const fire = o.hat === "fireman", col = fire ? "#e3a92e" : "#efe8d6", yb = crown + 0.3 * HH, ht = (fire ? 0.5 : 0.46) * HH, wb = 0.55 * W;
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI * (i / 16); dome.push([cx - wb * Math.cos(t), yb - ht * Math.sin(t) ** 0.8]); }
    const body = R([...sag(yb, wb).reverse(), ...dome]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => {
      p.band(R([[cx - wb - 4 * u, yb - 0.09 * HH], [cx + wb + 4 * u, yb - 0.09 * HH]]), fire ? "#b5541c" : "#c9b48a", 0.07 * HH, 0.8 * u);
      if (fire) p.band(R([[cx, yb - ht - 4 * u], [cx, yb - 0.12 * HH]]), "#f2cf6a", 7 * u, 1 * u);
    });
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 2 * u]])[0];
    p.ell(bx, by, 0.66 * W, 0.075 * HH, shade(col, 0.88), ow, 0, 360, (a * 180) / Math.PI);
    if (fire) { const [qx, qy] = R([[cx, yb - 0.25 * ht]])[0]; p.ell(qx, qy, 9 * u, 8 * u, "#c8323a", 2 * u); }
  } else if (o.hat === "slouch" || o.hat === "bush") {
    // slouch hat (army: khaki felt, brim pinned up on the left with a badge, puggaree band) / bush hat (farmer: brown, plain brim)
    const army = o.hat === "slouch", col = army ? "#8c7a52" : "#7a5838", yb = crown + 0.26 * HH, ht = 0.34 * HH, wb = 0.4 * W;
    const dome: P2[] = [];
    for (let i = 0; i <= 14; i++) { const t = Math.PI * (i / 14); dome.push([cx - wb * Math.cos(t), yb - ht * Math.sin(t) ** 0.7 + (Math.abs(i - 7) < 2 ? 3 * u : 0)]); }
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.82 * W, 0.085 * HH, shade(col, 0.86), ow, 0, 360, (a * 180) / Math.PI);
    if (army && !side) { // the pinned-up left brim: a half-disc standing up beside the crown
      const up = R([[cx - wb * 0.95, yb + 2 * u], [cx - 0.8 * W, yb - 0.02 * HH], [cx - 0.78 * W, yb - 0.22 * HH], [cx - wb * 1.05, yb - 0.3 * HH]]);
      p.shadedFill(up, shade(col, 0.95), mul(col, SH_FELT), light, wb, 0.4); p.poly(up, null, ow);
      const [gx, gy] = R([[cx - 0.72 * W, yb - 0.12 * HH]])[0];
      p.ell(gx, gy, 6 * u, 6 * u, "#d9b44a", 1.6 * u);
    }
    const body = R([...sag(yb, wb).reverse(), ...dome]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => p.band(R([[cx - wb - 4 * u, yb - 0.08 * HH], [cx + wb + 4 * u, yb - 0.08 * HH]]), army ? "#d9c99a" : "#3a2a20", 0.08 * HH, 0.8 * u));
    p.poly(body, null, ow);
  } else if (o.hat === "bighat") {
    // a lady's wide straw hat with a ribbon and a flower
    const col = "#f3e3c3", yb = crown + 0.24 * HH, ht = 0.3 * HH, wb = 0.36 * W;
    const dome: P2[] = [];
    for (let i = 0; i <= 14; i++) { const t = Math.PI * (i / 14); dome.push([cx - wb * Math.cos(t), yb - ht * Math.sin(t)]); }
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.92 * W, 0.11 * HH, shade(col, 0.92), ow, 0, 360, (a * 180) / Math.PI);
    const body = R([...sag(yb, wb).reverse(), ...dome]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wb, 0.4);
    p.clip(body, () => p.band(R([[cx - wb - 4 * u, yb - 0.07 * HH], [cx + wb + 4 * u, yb - 0.07 * HH]]), "#c25a7a", 0.09 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [fx, fy] = R([[cx + wb * 0.75, yb - 0.1 * HH]])[0];
    for (let k = 0; k < 5; k++) p.ell(fx + 9 * u * Math.cos(k * 1.26), fy + 9 * u * Math.sin(k * 1.26), 7 * u, 7 * u, "#f29ab0", 1.6 * u);
    p.ell(fx, fy, 5 * u, 5 * u, "#f5c32a", 1.6 * u);
  } else if (o.hat === "hood") {
    // hoodie hood: a soft rim band round the face + two drawstrings hanging from the chin
    const col = o.cap ?? o.jacket;
    p.arc(cx, hc + 0.02 * HH, 0.53 * W, 0.53 * HH, 190, 350, 6 * u, mul(col, [0.86, 0.86, 0.9]));
    const cy = hc + H.b * 0.98;
    for (const sx of [-1, 1]) { p.stroke([[cx + sx * 12 * u, cy - 2 * u], [cx + sx * 13 * u, cy + 26 * u]], 2.6 * u, "#f4f1ea"); p.dot(cx + sx * 13 * u, cy + 27 * u, 2.6 * u, "#c9c2b0"); }
  } else if (o.hat === "turban") {
    // 2026-12-12 (sticks short): a wrapped turban: a full dome over the crown, diagonal wrap folds, a lower roll (band),
    // an optional brooch + feather at the front. Side view: the dome sits back on the head.
    const T = o.turban ?? { col: "#e8a03a" }, col = T.col, dk = mul(col, SH_CLOTH);
    const yb = crown + 0.37 * HH, wb = 0.58 * W, top = crown - 0.17 * HH, ox = side ? -0.06 * W : 0;
    const pts: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([cx + ox + wb * (2 * t - 1), yb + 3 * u * Math.sin(t * Math.PI)]); }
    pts.reverse();
    for (let i = 1; i < 18; i++) {
      const a2 = Math.PI * (i / 18), bul = 1 + 0.05 * Math.sin(a2 * 3 + seed);
      pts.push([cx + ox - Math.cos(a2) * wb * 1.04 * bul, yb - Math.sin(a2) ** 0.85 * (yb - top) * bul]);
    }
    const body = R(pts);
    p.shadedFill(body, col, dk, light, wb, 0.35);
    p.clip(body, () => {
      for (let k = 0; k < 5; k++) { // the wraps: diagonal folds, alternating lean
        const y0 = yb - (0.12 + 0.17 * k) * (yb - top), s2 = k % 2 ? 1 : -1;
        p.stroke(R(curve([cx + ox - wb * 1.1, y0 + s2 * 10 * u], [cx + ox, y0 - 6 * u], [cx + ox + wb * 1.1, y0 - s2 * 10 * u], 10)), 2.2 * u, shade(col, 0.72));
        p.stroke(R(curve([cx + ox - wb * 1.1, y0 + s2 * 10 * u - 4 * u], [cx + ox, y0 - 10 * u], [cx + ox + wb * 1.1, y0 - s2 * 10 * u - 4 * u], 10)), 1.4 * u, mix(col, "#ffffff", 0.35));
      }
      if (T.band) p.band(R([[cx + ox - wb * 1.1, yb - 0.05 * HH], [cx + ox + wb * 1.1, yb - 0.05 * HH]]), T.band, 0.09 * HH, 0.8 * u);
    });
    p.poly(body, null, ow);
    if (T.plume) { // a feather curling up and back from the brooch
      const fx0 = cx + ox + (side ? 0.3 * W : 0.06 * W), fy0 = yb - 0.32 * (yb - top);
      const quill = R(curve([fx0, fy0], [fx0 + 0.16 * W, top - 0.04 * HH], [fx0 + 0.02 * W, top - 0.3 * HH], 12));
      p.line(quill, T.plume, 7 * u);
      p.stroke(quill, 1.2 * u, shade(T.plume, 0.7));
    }
    if (T.jewel) {
      const [jx, jy] = R([[cx + ox + (side ? 0.36 * W : 0.04 * W), yb - 0.3 * (yb - top)]])[0];
      p.ell(jx, jy, 8 * u, 9 * u, "#e8c45a", 2 * u);
      p.ell(jx, jy, 4.5 * u, 5 * u, T.jewel, 1.2 * u);
      p.dot(jx - 1.5 * u, jy - 2 * u, 1.3 * u, "#ffffff");
      for (const dx of [-1, 1]) p.dot(jx + dx * 11 * u, jy + 4 * u, 2.4 * u, "#f4f1ea");
    }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | "plate" | "tankard" | "ledger" | "coins" | "book" | "phone" | "teacup" | "walker" | ["hammer" | "stamp", number]
  /** 2026-12-12 (sticks short): ["stick", length 0..1] a stick held upright in the right hand (1 = full, 0.83 = cut one
   *  finger shorter); ["fan", k] ten sticks in both hands at the chest, k 0 = a tied bundle, 1 = fanned out;
   *  ["cut", k] a stick held across the chest in the left hand, a knife in the right: k 0..0.7 sawing, then the end
   *  piece drops off */
  | ["stick" | "fan" | "cut", number]
  /** 2026-12-12 (bread short): ["bread", kind] held in the right hand like a plate: 0 soft slice, 1 stale slice,
   *  2 stale slice snapped in half, 3 golden toast, 4 frozen slice, 5 loaf in a SOFTY bag, 6 bare stale "brick" loaf,
   *  7 frozen loaf in a bag, 8 loaf in a CLOUD bag */
  | ["bread", number];
/** what a held phone shows (prop "phone", 2026-12-10, coldphone short): battery percent, black (dead), recording, a map */
export type PhoneScreen = { mode: "on" | "dead" | "rec" | "map"; pct?: number; glow?: number };
/** a phone hidden under the jacket (k 0..1 = how far it is pushed in) or clamped in the armpit; glow = screen light leaking out */
export type Stash = { at: "chest" | "pit"; k?: number; glow?: number; buzz?: number };

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
  tall: { a: 110, torso: 1.12, legs: 1.62, tw: 0.7 },
  lean: { a: 112, torso: 1.06, legs: 1.36, tw: 0.64 },
  // a toddler (2026-12-11, claps short): big head on a short round body and stubby legs (Lorenz's baby schema)
  baby: { a: 124, torso: 0.62, legs: 0.56, tw: 0.9 },
  // 2026-12-27 (Roshan): a slightly oversized head on a compact body
  compact: { a: 134, torso: 0.88, legs: 1.0, tw: 0.88 },
};
const isBread = (prop: Prop | undefined): prop is ["bread", number] => Array.isArray(prop) && prop[0] === "bread";
const NO_BRIM = ["hair", "bonnet", "cap", "hood", "quiff", "bald", "turban", "toque", "messy"];
const hasBrim = (o: Outfit) => !!o.hat && !NO_BRIM.includes(o.hat);

/** 2026-12-16 (coinedge short): body geometry handed to FrontOpts.over, in final canvas units (the body tilt is already
 *  applied to the shoulders): shoulders [left, right], unit u, head height HH, chin / head centre / hip line */
export type OverInfo = { sh: [P2, P2]; u: number; HH: number; chin: number; hc: number; hip: number; armCol: string; skin: string; /** black arms and hands (Outfit.inkArms): draw reaching arms the same way */ ink?: boolean; /** where the middle of the head really is after sway and tilt (300 when upright) */ hx?: number };
export type FrontOpts = {
  /** 2026-12-16: leave the rig's own arms out (the short draws reaching arms itself, through `over`) */
  noArms?: boolean;
  /** 2026-12-16: draws on top of the torso ("body") and again on top of the head ("head"), in final canvas units
   *  (p.rot = null): reaching arms, a broom, an apron. Not part of the cache key: tag the key yourself */
  over?: (p: Pen, g: OverInfo, layer: "body" | "head") => void;
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall" | "rise"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** lip-sync: the mouth shape of this frame while the character speaks a quoted line (acting.talkShape); null = the expression's mouth */
  talk?: TalkShape | null;
  /** an arm gesture, blended from the hanging arm by k */
  gesture?: GestureOpt;
  /** breathing, -1 .. 1 (acting.idle): lifts the chest and head a little, never the feet */
  breath?: number;
  /** walk amplitude 0 .. 1 for march / stroll (acting.gait): 0 = standing still, so a walker settles instead of freezing mid-step */
  amp?: number;
  /** "rise" mode: 0 = seated on a chair / bed edge with both feet on the floor, 1 = standing. The card stays anchored at the FLOOR. */
  pose?: number;
  /** "rise" mode: seat height as a fraction of the standing hip height (default 0.52) */
  seat?: number;
  /** "head": right hand pressed to the temple (hangover); "shrug": both forearms out, palms up */
  hand?: "head" | "shrug";
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: number; seed?: number;
  /** BENCH: feet planted at these design points [x, ankle y, lift] for the screen-left / screen-right foot. The caller
   *  projects world footholds onto the card (actor2.plantFront), so a planted foot stays put on the floor in any view */
  plant?: { l: number[]; r: number[]; hips?: [number, number] };
  /** BENCH: shoulders raised (+) or dropped (-), -1 .. 1; the head sinks a little into raised shoulders */
  shoulders?: number;
  /** BENCH: arm swing scale while walking (default 1) */
  armSwing?: number;
  /** BENCH POSE LIBRARY: body turn toward screen-right (+) / left (-). 0 = front, 1 = three-quarter (45 deg), up to 1.5
   *  (the last in-between before the side drawing). With `back` the same turns seen from behind (3/4 rear, rear) */
  turn?: number;
  /** BENCH: the head's own turn (default = turn): the head leads a turn by a few frames, or looks while the body stays */
  headTurn?: number;
  /** BENCH: seen from behind (rear / three-quarter rear): no face, no buttons, hair at the nape */
  back?: boolean;
  /** BENCH: the hips and everything above them shifted sideways (design units): weight over the standing foot */
  hipShift?: number;
  /** BENCH: the hips lowered (+) in design units (a walk's bob from the locomotion plan, a dip before a turn) */
  hipDrop?: number;
  /** BENCH: arm swing -1..1 given directly (from the locomotion plan) instead of from mode + phase */
  swing?: number;
  /** how far each sock is pulled up [screen-left leg, screen-right leg]: 0 = bunched at the toes, 1 = on; < 0 = bare foot.
   *  Default: both on when the outfit has socks */
  socks?: [number, number];
  /** both hands grip the cuff of this leg (-1 / 1), pulling the sock up */
  grab?: -1 | 1;
  /** prop "phone": what its screen shows (default on, 100 %) */
  screen?: PhoneScreen;
  /** a phone under the jacket at the chest, or clamped in the right armpit (the right arm presses down on it) */
  stash?: Stash;
};

/** a held bread prop (prop ["bread", kind], 2026-12-12 bread short), drawn above the hand in the body's rotation */
const breadDraw = (p: Pen, hx: number, hy: number, u: number, kind: number, side: -1 | 1) => {
  const k = Math.round(kind);
  const sliceShape = (cx: number, cy: number, w: number, h: number, bite = 0): P2[] => {
    // a sandwich-slice outline: square bottom, two rounded shoulders on top
    const pts: P2[] = [], hw = w / 2, top = cy - h / 2, bot = cy + h / 2, sh = top + 0.34 * h;
    pts.push([cx - hw * 0.86, bot], [cx + hw * 0.86 - bite * w * 0.4, bot]);
    if (bite > 0) for (let i = 0; i <= 6; i++) pts.push([cx + hw * 0.86 - bite * w * 0.4 + (i % 2 ? 5 : -3) * u, bot - (i / 6) * (bot - sh)]);
    else pts.push([cx + hw * 0.9, sh + 0.2 * h]);
    for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; pts.push([cx + hw * Math.cos(a) * (bite > 0 && i < 5 ? 0.6 : 1), sh - 0.34 * h * Math.sin(a) - 0.05 * h * Math.sin(2 * a)]); }
    pts.push([cx - hw * 0.9, sh + 0.2 * h]);
    return pts;
  };
  if (k <= 4) {
    const w = 38 * u, h = 40 * u, cx = hx + side * 2 * u, cy = hy - 18 * u;
    const crust = ["#c98a4a", "#9c7448", "#9c7448", "#a8602a", "#c9b8a0"][k], crumb = ["#f8e8c2", "#d9c9a0", "#d9c9a0", "#eab866", "#e4edf4"][k];
    const outer = sliceShape(cx, cy, w, h, k === 2 ? 1 : 0), inner = sliceShape(cx, cy + 1.5 * u, w - 8 * u, h - 8 * u, k === 2 ? 1 : 0);
    p.poly(outer, crust, 2.4 * u);
    p.poly(inner, crumb, 0);
    for (let i = 0; i < 9; i++) { const a = i * 2.39, r = (0.15 + 0.6 * ((i * 0.37) % 1)) * w * 0.3; p.dot(cx + r * Math.cos(a) - (k === 2 ? 5 * u : 0), cy + 3 * u + r * Math.sin(a) * 0.9, (1.1 + (i % 3) * 0.5) * u, k === 3 ? "#c98a3a" : "rgba(150,110,60,0.45)"); }
    if (k === 1 || k === 2) { p.stroke([[cx - 9 * u, cy - 6 * u], [cx - 2 * u, cy + 2 * u], [cx - 6 * u, cy + 10 * u]], 1.4 * u, "#6a4a2a"); p.stroke([[cx + 6 * u, cy - 9 * u], [cx + 2 * u, cy + 1 * u]], 1.4 * u, "#6a4a2a"); }
    if (k === 3) { p.stroke([[cx - 10 * u, cy - 2 * u], [cx + 10 * u, cy - 4 * u]], 1.6 * u, "rgba(160,90,30,0.6)"); p.stroke([[cx - 10 * u, cy + 6 * u], [cx + 10 * u, cy + 4 * u]], 1.6 * u, "rgba(160,90,30,0.6)"); }
    if (k === 4) for (let i = 0; i < 7; i++) { const x = cx + (-14 + (i * 31) % 28) * u, y = cy + (-14 + (i * 17) % 26) * u; p.stroke([[x - 3 * u, y], [x + 3 * u, y]], 1.2 * u, "#ffffff"); p.stroke([[x, y - 3 * u], [x, y + 3 * u]], 1.2 * u, "#ffffff"); }
    p.dot(hx, hy, 5.5 * u);
    return;
  }
  // a loaf, side view (bread loaf with a domed top), held across the hand
  const w = 66 * u, h = 34 * u, cx = hx + side * 6 * u, cy = hy - 14 * u, x0 = cx - w / 2, x1 = cx + w / 2, y1 = cy + h / 2, ys = cy - h * 0.1;
  const loaf: P2[] = [[x0, y1], [x1, y1], [x1, ys]];
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI; loaf.push([cx + (w / 2) * Math.cos(a), ys - h * 0.62 * Math.sin(a) - 1.5 * u * Math.sin(a * 6)]); }
  const bag = k === 5 || k === 7 || k === 8, col = k === 6 ? "#9c7a52" : k === 7 ? "#d8c8a8" : "#d99a4a";
  p.poly(loaf, col, 2.4 * u);
  if (k === 6) { // stale: grey-brown, cracked like a brick
    p.stroke([[x0 + 10 * u, ys - 4 * u], [x0 + 22 * u, y1 - 6 * u]], 1.6 * u, "#5a3e22"); p.stroke([[cx + 4 * u, ys - 12 * u], [cx + 10 * u, ys + 2 * u], [cx + 4 * u, y1 - 4 * u]], 1.6 * u, "#5a3e22");
    p.stroke([[x1 - 12 * u, ys - 4 * u], [x1 - 18 * u, y1 - 8 * u]], 1.6 * u, "#5a3e22");
  } else for (let i = 0; i < 3; i++) p.stroke([[x0 + (16 + i * 16) * u, ys - 10 * u], [x0 + (24 + i * 16) * u, ys - 2 * u]], 2.2 * u, "rgba(120,70,30,0.7)");
  if (bag) {
    // plastic bag: a pale film over the loaf, twisted tie at one end, a printed label
    const film: P2[] = [[x0 - 4 * u, y1 + 2 * u], [x1 + 14 * u, y1], [x1 + 22 * u, cy - 4 * u], [x1 + 12 * u, ys - h * 0.66], [x0 - 4 * u, ys - h * 0.7]];
    p.poly(film, k === 7 ? "rgba(235,245,255,0.55)" : "rgba(255,255,255,0.28)", 1.6 * u);
    p.poly([[x1 + 14 * u, cy - 8 * u], [x1 + 26 * u, cy - 14 * u], [x1 + 26 * u, cy + 2 * u]], k === 5 ? "#e8423a" : "#2f6fd0", 1.4 * u);
    const lab = k === 8 ? "#4a8ee0" : k === 7 ? "#e8eef6" : "#ffd34a";
    p.poly([[cx - 18 * u, cy - 8 * u], [cx + 18 * u, cy - 8 * u], [cx + 18 * u, cy + 8 * u], [cx - 18 * u, cy + 8 * u]], lab, 1.4 * u);
    const g = p.g, [X, Y] = p.P(cx, cy), A = p.rot ? p.rot[0] : 0;
    g.save(); g.translate(X, Y); g.rotate(A); g.fillStyle = k === 8 ? "#ffffff" : "#c8323a"; g.font = `900 ${9 * u}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(k === 8 ? "CLOUD" : "SOFTY", 0, 0.5 * u); g.restore();
    if (k === 7) for (let i = 0; i < 10; i++) { const x = x0 + ((i * 37) % 62) * u, y = ys - 14 * u + ((i * 13) % 30) * u; p.stroke([[x - 3 * u, y], [x + 3 * u, y]], 1.3 * u, "#ffffff"); p.stroke([[x, y - 3 * u], [x, y + 3 * u]], 1.3 * u, "#ffffff"); }
  }
  p.dot(hx, hy, 5.5 * u);
};

/** the held phone (prop "phone"), upright in the hand, drawn in the body's rotation (p.rot) */
const phoneDraw = (p: Pen, hx: number, hy: number, u: number, sc: PhoneScreen | undefined, tilt: number) => {
  const w = 21 * u, h = 38 * u, cx = hx + 2 * u, cy = hy - 14 * u, mode = sc?.mode ?? "on";
  const body = rotPts(rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 4.5 * u), rad(tilt), hx, hy);
  p.poly(body, "#2a2a34", 2.6 * u);
  const scr = rotPts(rrect(cx - w / 2 + 2.6 * u, cy - h / 2 + 4 * u, cx + w / 2 - 2.6 * u, cy + h / 2 - 4 * u, 2 * u), rad(tilt), hx, hy);
  const pct = sc?.pct ?? 100, low = pct <= 20;
  p.poly(scr, mode === "dead" ? "#0e0f16" : mode === "rec" ? "#2c3a4a" : mode === "map" ? "#cfe3c2" : "#1f6fd0", 0);
  const g = p.g, [X, Y] = p.P(cx, cy), A = (p.rot ? p.rot[0] : 0) + rad(tilt);
  g.save(); g.translate(X, Y); g.rotate(A);
  if (mode === "dead") { // a glare stripe on black glass
    g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.moveTo(-w * 0.3, -h * 0.38); g.lineTo(-w * 0.05, -h * 0.38); g.lineTo(-w * 0.3, h * 0.1); g.closePath(); g.fill();
  } else if (mode === "rec") { // a red REC dot + frame corners
    g.fillStyle = "#ff3b3b"; g.beginPath(); g.arc(-w * 0.22, -h * 0.3, 2.6 * u, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.font = `bold ${6.2 * u}px sans-serif`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("REC", -w * 0.1, -h * 0.3);
    g.strokeStyle = "#ffffff"; g.lineWidth = 1.2 * u;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(sx * w * 0.3, sy * h * 0.18); g.lineTo(sx * w * 0.3, sy * h * 0.3); g.lineTo(sx * w * 0.18, sy * h * 0.3); g.stroke(); }
  } else if (mode === "map") { // a street map with a route and a little car
    g.strokeStyle = "#ffffff"; g.lineWidth = 2.4 * u;
    g.beginPath(); g.moveTo(-w * 0.4, h * 0.1); g.lineTo(w * 0.4, -h * 0.05); g.moveTo(-w * 0.05, -h * 0.4); g.lineTo(w * 0.08, h * 0.4); g.stroke();
    g.strokeStyle = "#2f7ae0"; g.lineWidth = 1.8 * u; g.beginPath(); g.moveTo(-w * 0.3, h * 0.3); g.lineTo(-w * 0.02, h * 0.06); g.lineTo(w * 0.25, -h * 0.25); g.stroke();
    g.fillStyle = "#e8423a"; g.fillRect(w * 0.18, -h * 0.31, 4.4 * u, 3 * u);
  } else { // the battery icon and the percent, big
    const bw = w * 0.52, bh = h * 0.2, by = -h * 0.12;
    g.strokeStyle = "#ffffff"; g.lineWidth = 1.5 * u; g.strokeRect(-bw / 2, by - bh / 2, bw, bh);
    g.fillStyle = "#ffffff"; g.fillRect(bw / 2, by - bh * 0.22, 1.6 * u, bh * 0.44);
    g.fillStyle = low ? "#ff4a3a" : pct < 45 ? "#ffd34a" : "#5fe07a"; g.fillRect(-bw / 2 + 1.2 * u, by - bh / 2 + 1.2 * u, Math.max(0.8 * u, (bw - 2.4 * u) * pct / 100), bh - 2.4 * u);
    g.fillStyle = "#ffffff"; g.font = `bold ${8.6 * u}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${Math.round(pct)}%`, 0, h * 0.14);
  }
  g.restore();
  if (mode !== "dead" && (sc?.glow ?? 0) > 0) { // the screen lighting up: a soft halo
    const k = sc!.glow!, r = 30 * u * (0.6 + 0.4 * k);
    const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(190,230,255,${0.45 * k})`); gr.addColorStop(1, "rgba(190,230,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill();
  }
  p.dot(hx - 6 * u, hy - 4 * u, 5.5 * u); // thumb over the edge
};
/** the phone clamped in the armpit: drawn under the arms (the upper arm covers its middle), a corner sticking out above
 *  and below the arm by the shoulder; dark, or lit with the screen glow leaking out; buzz = jitter + buzz marks */
const pitPhone = (p: Pen, st: Stash, tcx: number, chin: number, Ta: number, HH: number, u: number) => {
  const glow = clamp(st.glow ?? 0, 0, 1), bz = st.buzz ?? 0, g = p.g, jig = bz ? 1.6 * u * Math.sin(bz * 60) : 0;
  const cx = tcx + 1.07 * Ta + jig, cy = chin + 0.22 * HH;
  const ph = rotPts(rrect(cx - 10 * u, cy - 19 * u, cx + 10 * u, cy + 19 * u, 4 * u), rad(-30), cx, cy);
  p.poly(ph, "#2a2a34", 2.4 * u);
  const scr = rotPts(rrect(cx - 7.5 * u, cy - 15.5 * u, cx + 7.5 * u, cy + 15.5 * u, 2.5 * u), rad(-30), cx, cy);
  p.poly(scr, glow > 0.05 ? mix("#1f6fd0", "#bfe6ff", 0.5 * glow) : "#0e0f16", 0);
  if (glow > 0) {
    const [X, Y] = p.P(cx, cy), r = 44 * u;
    const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(170,225,255,${0.6 * glow})`); gr.addColorStop(1, "rgba(170,225,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill();
  }
  if (bz) for (const s of [-1, 1]) {
    const bx = cx + s * 20 * u, by = cy - 14 * u, ph2 = Math.sin(bz * 40) * 2 * u;
    p.stroke([[bx + s * ph2, by - 8 * u], [bx + s * (5 * u + ph2), by - 3 * u], [bx + s * ph2, by + 2 * u], [bx + s * (5 * u + ph2), by + 7 * u]], 2 * u, "#f6e05a");
  }
};
/** a phone-shaped lump under the jacket at the chest, with leaking light */
const stashDraw = (p: Pen, st: Stash, o: Outfit, tcx: number, chin: number, Ta: number, HH: number, u: number) => {
  const k = clamp(st.k ?? 1, 0, 1), glow = clamp(st.glow ?? 0, 0, 1), bz = st.buzz ?? 0, g = p.g;
  const jig = bz ? 1.6 * u * Math.sin(bz * 60) : 0;
  if (st.at === "chest") {
    const cx = tcx + 0.18 * Ta + jig, cy = chin + 0.42 * HH + (1 - k) * -0.22 * HH, w = 22 * u, h = 34 * u;
    const lump = rotPts(rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 7 * u), rad(-10), cx, cy);
    p.poly(lump, mix(o.jacket, "#ffffff", 0.18), 1.8 * u);
    p.stroke(rotPts([[cx - w * 0.3, cy + h * 0.18], [cx + w * 0.3, cy + h * 0.24]], rad(-10), cx, cy), 1.4 * u, mul(o.jacket, [0.7, 0.7, 0.78]));
    if (glow > 0) {
      const [X, Y] = p.P(cx, cy), r = 46 * u;
      const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(170,225,255,${0.55 * glow})`); gr.addColorStop(1, "rgba(170,225,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill();
    }
  }
  if (bz) for (const s of [-1, 1]) { // buzz marks either side of the lump
    const bx = tcx + 0.18 * Ta + s * 22 * u, by = chin + 0.42 * HH;
    const ph2 = Math.sin(bz * 40) * 2 * u;
    p.stroke([[bx + s * ph2, by - 8 * u], [bx + s * (5 * u + ph2), by - 3 * u], [bx + s * ph2, by + 2 * u], [bx + s * (5 * u + ph2), by + 7 * u]], 2 * u, "#f6e05a");
  }
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};
/** BENCH: a foot drawn from where it points in the world. toe = the design-space vector from the ankle to the toe as the
 *  lens sees it (a side-on foot is ~16u long; a foot pointing at or away from the lens projects short). Side-on it is
 *  the long profile; turned toward the lens it shortens and widens into the rounded toe cap; pointing away, the heel.
 *  pitch (rad) tips it in the picture plane (heel strike, toe off), less the more it points along the line of sight */
export const footOriented = (p: Pen, ank: P2, toe: P2, pitch: number, w: number, col: string, u: number) => {
  const len = Math.hypot(toe[0], toe[1]), fl = clamp(len / (16 * u), 0, 1.15);
  let dx = len > 1e-3 ? toe[0] / len : 1, dy = len > 1e-3 ? toe[1] / len : 0;
  const pr = pitch * Math.min(1, fl), c = Math.cos(pr), sn = Math.sin(pr); [dx, dy] = [dx * c - dy * sn, dx * sn + dy * c];
  // a shoe as a rounded outline along the toe direction: long and slim side-on, short and wide (the toe cap) end-on
  const L = 13 * u * Math.max(0.3, fl), H = 3.5 * u * Math.max(0.6, fl), a = (L + H) / 2, bw = (w / 2 + 1.2 * u) * (1 + 0.45 * (1 - Math.min(1, fl)));
  const cx = ank[0] + dx * (L - H) / 2, cy = ank[1] + dy * (L - H) / 2 + 1.5 * u, pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2, ca = Math.cos(t) * a, sb = Math.sin(t) * bw * (Math.cos(t) > 0 ? 1 : 0.92); pts.push([cx + dx * ca - dy * sb, cy + dy * ca + dx * sb]); }
  p.poly(pts, col, col === INK ? 0 : 3 * u);
};

/** a baggy trouser leg round a drawn leg (hip .. ankle): a tube that widens to the hem, shaded on one side, with stripes across it */
const trouserOn = (p: Pen, leg: P2[], t: NonNullable<Outfit["trousers"]>, u: number, light: number, far = false) => {
  const L = [0]; for (let i = 1; i < leg.length; i++) L.push(L[i - 1] + Math.hypot(leg[i][0] - leg[i - 1][0], leg[i][1] - leg[i - 1][1]));
  const D = L[L.length - 1] * (t.len ?? 0.9), N = 14, at = (s: number): P2 => { let i = 1; while (i < leg.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [leg[i - 1][0] + (leg[i][0] - leg[i - 1][0]) * k, leg[i - 1][1] + (leg[i][1] - leg[i - 1][1]) * k]; };
  const C: P2[] = Array.from({ length: N + 1 }, (_, i) => at((D * i) / N)), nrm = (i: number): P2 => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const w = (i: number) => (12.5 + 4.5 * (i / N) ** 1.5) * u * (t.wide ?? 1), side = (sg: number) => C.map((c, i): P2 => { const n = nrm(i); return [c[0] + n[0] * w(i) * sg, c[1] + n[1] * w(i) * sg]; }), A = side(1), B = side(-1), pts: P2[] = [...A, ...B.reverse()], col = far ? mix(t.col, INK, 0.18) : t.col;
  p.gradFill(pts, col, mul(col, SH_CLOTH), light);
  if (t.stripe) { const g = p.g; g.save(); g.beginPath(); pts.forEach((q, i) => { const [x, y] = p.P(q[0], q[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.clip(); // the stripes end at the outline
    for (let i = 2; i <= N; i += 4) { const a = A[i], b = side(-1)[i], m: P2 = [(a[0] + b[0]) / 2 , (a[1] + b[1]) / 2 + 2.5 * u]; p.stroke([a, m, b], 8.4 * u, far ? mix(t.stripe, INK, 0.18) : t.stripe); } g.restore(); }
  p.stroke(A, 4.6 * u); p.stroke([...side(-1)], 4.6 * u); p.stroke([A[N], side(-1)[N]], 4.6 * u);
};
/** a wool sock on a stick leg: the knit tube follows the leg curve from the ankle up (k = pulled-up fraction; a pulled
 *  sock stretches at the cuff, an unpulled one bunches in rings over the foot); returns the cuff point */
const sockOn = (p: Pen, leg: P2[], heel: P2, toe: P2, k: number, s: NonNullable<Outfit["sock"]>, u: number): P2 => {
  const kk = clamp(k, 0, 1), cover = 0.1 + 0.42 * kk, n = leg.length - 1;
  // arc-length sub-polyline from (1 - cover) to the ankle
  const len: number[] = [0];
  for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(leg[i][0] - leg[i - 1][0], leg[i][1] - leg[i - 1][1]));
  const L = len[n], a0 = L * (1 - cover), pts: P2[] = [];
  for (let i = 0; i < n; i++) if (len[i + 1] >= a0) {
    if (!pts.length) { const t = (a0 - len[i]) / Math.max(1e-6, len[i + 1] - len[i]); pts.push(lerp2(leg[i], leg[i + 1], t)); }
    pts.push(leg[i + 1]);
  }
  const W = 12.5 * u, bunch = 1 - kk;
  // the sock foot: a fat rounded stroke heel -> toe, toe and heel patches
  p.line([heel, toe], s.col, W * 1.05);
  p.dot(toe[0], toe[1], W * 0.46, mix(s.col, INK, 0.25)); p.dot(heel[0], heel[1], W * 0.42, mix(s.col, INK, 0.25));
  // bunched rings over the foot while it is still being pulled on
  for (let r = 0; r < Math.round(3 * bunch); r++) {
    const c = lerp2(heel, toe, 0.15 + 0.12 * r);
    p.ell(c[0], c[1] - (3 + 3 * r) * u, W * (0.62 + 0.08 * bunch), 3.4 * u, s.col, 2.2 * u);
  }
  // the knit tube along the shin
  p.line(pts, s.col, W);
  // stripes across the tube, following the curve
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / d, ty = (y1 - y0) / d;
    for (let a = (9 * u - acc) % (9 * u); a < d; a += 9 * u) {
      const cx = x0 + tx * a, cy = y0 + ty * a, hw = W * 0.5;
      p.stroke([[cx - ty * hw, cy + tx * hw], [cx + ty * hw, cy - tx * hw]], 3.6 * u, s.stripe);
    }
    acc = (acc + d) % (9 * u);
  }
  // folded cuff: wider while it is being stretched up
  const c0 = pts[0], c1 = pts[Math.min(1, pts.length - 1)], d = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) || 1, tx = (c1[0] - c0[0]) / d, ty = (c1[1] - c0[1]) / d;
  const cw = W * (0.62 + 0.25 * bunch), ch = 3.4 * u;
  p.poly([[c0[0] - ty * cw - tx * ch, c0[1] + tx * cw - ty * ch], [c0[0] + ty * cw - tx * ch, c0[1] - tx * cw - ty * ch], [c0[0] + ty * cw + tx * ch, c0[1] - tx * cw + ty * ch], [c0[0] - ty * cw + tx * ch, c0[1] + tx * cw + ty * ch]], s.cuff, 2.2 * u);
  return c0;
};

// ---------------- costume parts ----------------
/** an arm stroke: sleeve colour, or bare skin with a half sleeve over the upper arm */
/** the little skin hand at the end of an outlined arm (Outfit.armInk) */
const skinHand = (p: Pen, hx: number, hy: number, u: number, skin: string, hand: string, d: P2) => {
  const l = Math.hypot(d[0], d[1]) || 1, e: P2 = [hx + (d[0] / l) * 15 * u, hy + (d[1] / l) * 15 * u];
  if (hand === "finger") { p.stroke([[hx, hy], e], 8 * u, INK); p.stroke([[hx, hy], e], 4 * u, skin); }
  p.ell(hx, hy, (hand === "palm" ? 9.5 : 7.6) * u, (hand === "palm" ? 7 : 7.2) * u, skin, 2.4 * u);
  if (hand === "finger") p.stroke([[hx, hy], [hx + (d[0] / l) * 10 * u, hy + (d[1] / l) * 10 * u]], 4 * u, skin);
};
const armPaint = (p: Pen, c: P2[], w: number, sleeveCol: string, o: Outfit, skin: string) => {
  if (o.inkArms) { p.stroke(c, w * 1.12, INK); return; } // as thick as the legs
  if (!o.sleeve) { if (o.armInk) p.stroke(c, w * 1.95, INK); p.stroke(c, o.armInk ? w * 1.2 : w, sleeveCol); return; }
  if (o.sleeve === "tee") { // outlined bare arm with an outlined half sleeve over the upper part
    const up = c.slice(0, Math.max(3, Math.ceil(c.length * 0.42)));
    p.stroke(c, w * 1.95, INK); p.stroke(c, w * 1.2, skin);
    p.stroke(up, w * 2.6, INK); p.stroke(up, w * 1.85, sleeveCol);
    return;
  }
  p.stroke(c, w, mix(skin, INK, 0.28));
  if (o.sleeve === "short") p.stroke(c.slice(0, 5), w * 1.3, mix(o.jacket, INK, 0.3));
};
/** print / vest drawn inside the torso clip; front = true for the front view (vest = two panels), else profile */
const torsoCloth = (p: Pen, o: Outfit, tcx: number, chin: number, torsoBot: number, Ta: number, HH: number, u: number, front: boolean, seed: number) => {
  if (o.print?.kind === "stripes") for (let y = chin - 0.1 * HH, i = 0; y < torsoBot + 0.3 * HH; y += 19 * u, i++) {
    const q: P2[] = []; for (let k = 0; k <= 8; k++) { const a = -1 + k / 4; q.push([tcx + a * 1.4 * Ta, y + (front ? 4 * u * (1 - a * a) : 1.5 * u * a)]); }
    p.stroke(q, 9.6 * u, o.print.col);
  }
  if (o.print && o.print.kind !== "stripes") {
    const pc = o.print.col, step = 17 * u;
    for (let y = chin - 0.2 * HH, r = 0; y < torsoBot + 0.1 * HH; y += step, r++)
      for (let x = tcx - 1.3 * Ta + (r % 2) * step * 0.5; x < tcx + 1.3 * Ta; x += step) {
        const jx = x + (rnd(seed + r, x) - 0.5) * 5 * u, jy = y + (rnd(seed, x + r) - 0.5) * 5 * u;
        if (o.print.kind === "flowers") { for (let k = 0; k < 5; k++) p.dot(jx + 3.2 * u * Math.cos(k * 1.257), jy + 3.2 * u * Math.sin(k * 1.257), 2.2 * u, pc); p.dot(jx, jy, 1.4 * u, INK); }
        else if (o.print.kind === "dots") p.dot(jx, jy, 2.4 * u, pc);
      }
    if (o.print.kind === "check") for (let k = -6; k <= 6; k++) {
      p.stroke([[tcx + k * 12 * u, chin - 0.3 * HH], [tcx + k * 12 * u, torsoBot + 0.2 * HH]], 2.2 * u, pc);
      p.stroke([[tcx - 1.4 * Ta, chin + k * 12 * u + 0.4 * HH], [tcx + 1.4 * Ta, chin + k * 12 * u + 0.4 * HH]], 2.2 * u, pc);
    }
  }
  if (o.vest) {
    const vs = mul(o.vest, SH_CLOTH);
    if (front) for (const s of [-1, 1]) {
      const pts: P2[] = [[tcx + s * 0.14 * Ta, chin + 0.06 * HH], [tcx + s * 0.55 * Ta, chin - 0.1 * HH], [tcx + s * 1.5 * Ta, chin - 0.1 * HH],
        [tcx + s * 1.5 * Ta, torsoBot + 0.2 * HH], [tcx + s * 0.1 * Ta, torsoBot + 0.04 * HH]];
      p.poly(pts, s < 0 ? o.vest : mix(o.vest, vs, 0.35), 2 * u);
    } else p.poly([[tcx - 1.5 * Ta, chin - 0.1 * HH], [tcx + 0.42 * Ta, chin - 0.1 * HH], [tcx + 0.55 * Ta, torsoBot + 0.2 * HH], [tcx - 1.5 * Ta, torsoBot + 0.2 * HH]], o.vest, 2 * u);
  }
};
/** cloth hanging from the waist: top width tw0, hem width tw1 at hemY; wob shifts the hem sideways (walking) */
const skirtCloth = (p: Pen, o: Outfit, x0: number, x1: number, topY: number, hemY: number, flare: number, wob: number, light: number, thick: number, u: number) => {
  const sk = o.skirt!, pts: P2[] = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([x0 - flare + (x1 - x0 + 2 * flare) * t + wob, hemY + 3 * u * Math.sin(t * Math.PI * 3)]); }
  pts.reverse();
  pts.push([x0, topY], [x1, topY]);
  const tp = [...pts.slice(-1), ...pts.slice(0, -1)];
  p.gradFill(tp, sk.col, mul(sk.col, SH_CLOTH), light);
  if (sk.stripe) p.clip(tp, () => {
    for (let k = 0; k < 4; k++) p.stroke([[x0 - flare - 10 * u, hemY - (6 + 11 * k) * u], [x1 + flare + 10 * u, hemY - (6 + 11 * k) * u]], (k ? 2 : 4) * u, sk.stripe!);
    for (let x = x0 - flare; x < x1 + flare; x += 16 * u) p.stroke([[x + wob * 0.5, topY], [x + wob, hemY]], 1.6 * u, sk.stripe!);
  });
  p.inkRing(tp, 4.2 * u, thick);
};
/** whistle on a cord, or a gamchha over the shoulder; front view (side = false) or profile */
const neckThings = (p: Pen, o: Outfit, tcx: number, chin: number, Ta: number, HH: number, u: number, side: boolean) => {
  if (o.whistle) {
    const w: P2 = side ? [tcx + 0.75 * Ta, chin + 0.48 * HH] : [tcx + 0.12 * Ta, chin + 0.5 * HH];
    if (side) p.stroke([[tcx + 0.15 * Ta, chin + 0.02 * HH], [w[0] - 2 * u, w[1] - 6 * u]], 2 * u, o.whistle);
    else for (const s of [-1, 1]) p.stroke([[tcx + s * 0.32 * Ta, chin + 0.03 * HH], [w[0] + s * 2 * u, w[1] - 6 * u]], 2 * u, o.whistle);
    p.poly(rrect(w[0] - 8 * u, w[1] - 5 * u, w[0] + 8 * u, w[1] + 5 * u, 4 * u), "#c9ced6", 2 * u);
    p.dot(w[0] + 3 * u, w[1], 2 * u);
  }
  if (o.gamchha) {
    const g = o.gamchha, a: P2 = side ? [tcx - 0.9 * Ta, chin + 0.7 * HH] : [tcx - 0.95 * Ta, chin + 0.02 * HH];
    const pts: P2[] = side ? [a, [tcx - 0.3 * Ta, chin - 0.02 * HH], [tcx + 0.55 * Ta, chin + 0.04 * HH], [tcx + 0.75 * Ta, chin + 0.62 * HH]]
      : [a, [tcx - 0.68 * Ta, chin - 0.03 * HH], [tcx - 0.42 * Ta, chin + 0.2 * HH], [tcx - 0.5 * Ta, chin + 0.72 * HH]];
    p.band(pts, g.col, 13 * u, 1.8 * u, "round");
    for (let k = 1; k < pts.length; k++) {
      const m = lerp2(pts[k - 1], pts[k], 0.5);
      p.stroke([[m[0] - 5 * u, m[1] - 3 * u], [m[0] + 5 * u, m[1] + 3 * u]], 2.2 * u, g.check);
    }
    const e = pts[pts.length - 1];
    for (let k = -1; k <= 1; k++) p.stroke([[e[0] + k * 4 * u, e[1] + 5 * u], [e[0] + k * 4.5 * u, e[1] + 11 * u]], 1.6 * u, g.check);
  }
};
/** round spectacles + a pen behind the ear; ex = eye centres (front: two, profile: one) */
const faceThings = (p: Pen, o: Outfit, eyes: P2[], ear: P2, u: number, side: boolean) => {
  if (o.glasses) {
    for (const [x, y] of eyes) p.ell(x, y - u, 12.5 * u, 11.5 * u, null, 2.8 * u);
    if (eyes.length === 2) p.arc((eyes[0][0] + eyes[1][0]) / 2, eyes[0][1] - 2 * u, (eyes[1][0] - eyes[0][0]) / 2 - 12.5 * u, 3 * u, 200, 340, 2.4 * u);
    else p.stroke([[eyes[0][0] - 12.5 * u, eyes[0][1] - 2 * u], [ear[0] + 4 * u, ear[1] - 6 * u]], 2.4 * u);
  }
  if (o.pen) {
    const a: P2 = [ear[0] - (side ? 6 : -2) * u, ear[1] - 16 * u], b: P2 = [ear[0] + (side ? 14 : 8) * u, ear[1] + 12 * u];
    p.band([a, b], o.pen, 4.5 * u, 1.4 * u, "round");
    p.dot(a[0], a[1], 2.6 * u, "#f4f1ea");
  }
};

/** one stick (sticks short): a bark-brown rod from a to b with knots and pale cut ends; w in design units */
export const stickDraw = (p: Pen, a: P2, b: P2, w: number, u: number, seed = 0) => {
  p.band([a, b], "#9a6a3e", w, 1.6 * u, "round");
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[0] - a[0]) / L, ny = (b[1] - a[1]) / L;
  p.stroke([[a[0] - ny * w * 0.22, a[1] + nx * w * 0.22], [b[0] - ny * w * 0.22, b[1] + nx * w * 0.22]], 1.4 * u, "#c4925a");
  for (let k = 0; k < 2; k++) {
    const t = 0.3 + 0.4 * rnd(seed + 3, k), x = a[0] + nx * L * t, y = a[1] + ny * L * t;
    p.ell(x + ny * w * 0.2, y - nx * w * 0.2, w * 0.28, w * 0.2, "#6a4426", 0);
  }
  p.ell(b[0], b[1], w * 0.5, w * 0.5, "#e6c48e", 1.2 * u);
};
/** the stick props in the hands (sticks short): see Prop */
const drawSticks = (p: Pen, kind: "stick" | "fan" | "cut", k: number, hl: P2 | undefined, hr: P2 | undefined, u: number) => {
  const W = 7 * u;
  if (kind === "stick" && hr) {
    const len = 330 * u, up = len * (0.72 - (1 - k)) , down = len * 0.28; // a cut stick loses its top end
    stickDraw(p, [hr[0] + 2 * u, hr[1] + down], [hr[0] - 2 * u, hr[1] - up], W, u, 1);
    p.dot(hr[0], hr[1], 6 * u);
  } else if (kind === "fan" && hl && hr) {
    // closed (k 0) the tied bundle leans up over the right shoulder; open (k 1) a fan of ten rising from the hands at the
    // right shoulder, spread from near-vertical to 75 deg right of it, all of it clear of the head
    const cx = (hl[0] + hr[0]) / 2, cy = (hl[1] + hr[1]) / 2, len = 330 * u, lean = 52 * (1 - k) + 50 * k;
    for (let i = 0; i < 10; i++) {
      const s2 = i / 9 - 0.5, ang = rad(-90 + lean + 70 * s2 * k), off = (1 - k) * s2 * 9 * W;
      const dx = Math.cos(ang), dy = Math.sin(ang), x0 = cx - dy * off, y0 = cy + dx * off;
      stickDraw(p, [x0 - dx * len * (0.3 - 0.12 * k), y0 - dy * len * (0.3 - 0.12 * k)], [x0 + dx * len * (0.7 + 0.12 * k), y0 + dy * len * (0.7 + 0.12 * k)], W, u, i + 2);
    }
    if (k < 0.5) { // the red cord round the bundle
      const half = 5 * W * (1 - k) + 2 * u, a = rad(-90 + lean), dx = Math.cos(a), dy = Math.sin(a), mx = cx + dx * 70 * u, my = cy + dy * 70 * u;
      p.band([[mx + dy * half, my - dx * half], [mx - dy * half, my + dx * half]], "#c8323a", 6 * u, 1.2 * u);
    }
    p.dot(hl[0], hl[1], 6 * u); p.dot(hr[0], hr[1], 6 * u);
  } else if (kind === "cut" && hl && hr) {
    const y = hl[1] - 6 * u, x0 = hl[0] - 70 * u, xc = hr[0] + 22 * u, x1 = hr[0] + 62 * u;
    const drop = k < 0.7 ? 0 : (k - 0.7) / 0.3;
    stickDraw(p, [x0, y + 3 * u], [drop > 0 ? xc : x1, y], W, u, 4);
    if (drop > 0) { // the end piece falls away, turning
      const fx = xc + 22 * u + 30 * u * drop, fy = y + 210 * u * drop * drop, ang = 1.4 * drop;
      stickDraw(p, [fx - 18 * u * Math.cos(ang), fy - 18 * u * Math.sin(ang)], [fx + 18 * u * Math.cos(ang), fy + 18 * u * Math.sin(ang)], W, u, 5);
    }
    // the knife in the right hand: handle under the fist, the blade pressing down on the stick
    const bob = k < 0.7 ? 5 * u * Math.sin(k * Math.PI * 18) : -8 * u;
    p.band([[hr[0], hr[1] + 6 * u], [hr[0] + 10 * u, hr[1] - 14 * u]], "#5a3420", 9 * u, 1.4 * u, "round");
    p.poly([[xc - 4 * u, y - 26 * u + bob], [xc + 6 * u, y - 26 * u + bob], [xc + 3 * u, y + 6 * u + bob], [xc - 2 * u, y + 2 * u + bob]], "#d4dae2", 1.8 * u);
    p.stroke([[xc + 3 * u, y - 22 * u + bob], [xc + 1.5 * u, y + 2 * u + bob]], 1.2 * u, "#ffffff");
    p.stroke([[hr[0] + 8 * u, hr[1] - 12 * u], [xc, y - 24 * u + bob]], 3 * u, "#5a3420");
    p.dot(hl[0], hl[1], 6 * u); p.dot(hr[0], hr[1], 6 * u);
  }
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  if (o.brush) p = o.brush(p, { u: (2 * BUILD[o.build ?? "adult"].a) / 100, side: false, back: !!opts.back, turn: opts.turn ?? 0, headTurn: opts.headTurn ?? opts.turn ?? 0 });
  if (!o.rim) return bodyFrontIn(p, o, opts);
  withRim(p, { k: o.rim, tint: o.rimTint, skin: o.skin ?? SKIN, u: (2 * headBlob(opts.seed ?? 1, BUILD[o.build ?? "adult"].a, 1).a) / 100, light: opts.light ?? DEF_LIGHT }, () => bodyFrontIn(p, o, opts));
};
const bodyFrontIn = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, hand,
    light = DEF_LIGHT, facing = 0, seed = 1, talk = null, gesture, breath = 0, amp = 1, pose = 0, seat = 0.52 } = opts;
  const am = clamp(amp, 0, 1);
  // rise: lean forward first, then the hips lift, then straighten (hands push off the seat during the first half)
  const rk = clamp(pose, 0, 1), hipK = sstep((rk - 0.22) / 0.68), leanK = mode === "rise" ? Math.sin(Math.PI * clamp(rk / 0.9, 0, 1)) ** 1.3 : 0;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  // BENCH pose library: turn (body) and headTurn (head) in quarter-view units, hipShift for weight transfer
  const tq = clamp(opts.turn ?? 0, -1.5, 1.5), tt = Math.min(1, Math.abs(tq)), dir = Math.sign(tq) || 1, hq = clamp(opts.headTurn ?? tq, -1.5, 1.5), hs = opts.hipShift ?? 0, back = !!opts.back;
  const H = headBlob(seed, Bd.a, Math.abs(hq) > 0.3 ? Math.sign(hq) : facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = am * (mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0);
  const standBot = sole - Bd.legs * HH;
  const torsoBot = (mode === "sit" ? sole - 0.2 * HH : mode === "rise" ? standBot + (1 - hipK) * (1 - seat) * Bd.legs * HH : standBot + bob) + (opts.hipDrop ?? 0);
  const chin = torsoBot - Bd.torso * HH * (1 - 0.15 * leanK) - breath * 1.6 * u, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = o.inkArms ? INK : o.armInk ? o.jacket : mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  const sockK = (side: number) => (opts.socks ? opts.socks[side < 0 ? 0 : 1] : o.sock ? 1 : -1);
  const cuffs: (P2 | null)[] = [null, null];
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      const leg = curve(h, k, f), sk = sockK(side);
      p.stroke(leg, legW, legCol);
      if (sk >= 0 && o.sock) cuffs[side < 0 ? 0 : 1] = sockOn(p, leg, [f[0] - side * 2 * u, f[1]], [f[0] + side * 13 * u, f[1] - 5 * u], sk, o.sock, u);
      else footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, sk < 0 && o.sock ? skin : footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (mode === "rise") {
    // feet stay planted on the floor; the knees start out to the sides at seat height (thighs toward the camera) and straighten
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], fx = 300 + side * (22 + 9 * (1 - hipK)) * u, fy = sole - 4 * u;
      const kSeat: P2 = [300 + side * 41 * u, hipY + 0.1 * HH], kStand: P2 = [(h[0] + fx) / 2 + side * 1.5 * u, (hipY + fy) / 2];
      const leg = curve(h, lerp2(kSeat, kStand, hipK), [fx, fy]), sk = sockK(side);
      p.stroke(leg, legW, legCol); if (o.trousers) trouserOn(p, leg, o.trousers, u, light);
      if (sk >= 0 && o.sock) cuffs[side < 0 ? 0 : 1] = sockOn(p, leg, [fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u], sk, o.sock, u);
      else footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, sk < 0 && o.sock ? skin : footCol);
    }
  } else if (opts.plant && !o.dress) {
    // BENCH: each foot at its planted design point; the knee bows out a little more the shorter hip-to-foot gets
    const L0 = sole - 4 * u - (standBot - 0.12 * HH);
    for (const side of [-1, 1] as const) {
      // the hips: projected from the world with the feet when given (a 3/4 walk turns the pelvis with the stride), else fixed
      const [fx, fy, lf] = side < 0 ? opts.plant.l : opts.plant.r, hx = (opts.plant.hips ? opts.plant.hips[side < 0 ? 0 : 1] : 300 + side * 15 * u * (1 - 0.3 * tt)) + hs;
      const d = Math.hypot(fx - hx, fy - hipY), bend = Math.sqrt(Math.max(0, (L0 / 2) ** 2 - (d / 2) ** 2)), kd = tt > 0.45 ? dir : side, fd = tt > 0.45 ? dir : side;
      let leg: P2[];
      if (tt > 0.45) {
        // turned: a two-bone leg whose knee points the way he faces, foreshortened (it bends partly toward the lens)
        const dx = fx - hx, dy = fy - hipY, dd = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, (L0 / 2) ** 2 - (Math.min(dd, L0) / 2) ** 2)) * 0.55;
        let nx = -dy / dd, ny = dx / dd; if (nx * kd < 0) { nx = -nx; ny = -ny; }
        leg = [[hx, hipY], [(hx + fx) / 2 + nx * h, (hipY + fy) / 2 + ny * h], [fx, fy]];
      } else leg = curve([hx, hipY], [(hx + fx) / 2 + kd * (1.5 * u + 0.4 * bend), (hipY + fy) / 2 - 0.15 * bend], [fx, fy]);
      const sk = sockK(side), tip = -Math.min(1, lf / 60) * 5 * u, toe = (back ? 6 : 13) * u, tv = (side < 0 ? opts.plant.l : opts.plant.r);
      p.stroke(leg, legW, legCol); if (o.trousers) trouserOn(p, leg, o.trousers, u, light);
      if (tv.length > 4 && !(sk >= 0 && o.sock)) { footOriented(p, [fx, fy], [tv[3], tv[4]], -Math.min(1, lf / 60) * 0.5 * Math.sign(tv[3] || 1), footW, footCol, u); continue; }
      if (sk >= 0 && o.sock) cuffs[side < 0 ? 0 : 1] = sockOn(p, leg, [fx - fd * 3 * u, fy], [fx + fd * (toe + u), fy + 0.5 * u + tip], sk, o.sock, u);
      else footStroke(p, [fx - fd * 3 * u, fy], [fx + fd * toe, fy + 0.5 * u + tip], footW, sk < 0 && o.sock ? skin : footCol);
    }
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = am * (mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0);
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L, far = tt > 0 && side === dir;
      const hx = 300 + side * 15 * u * (1 - 0.3 * tt) + hs, fx = 300 + side * 22 * u * (1 - 0.4 * tt) - dir * 5 * u * tt + hs * 0.3, fy = sole - 4 * u - up - (far ? 5 * u * tt : 0);
      const kd = tt > 0.45 ? dir : side, fd = tt > 0.45 ? dir : side, toe = (back ? 6 : tt > 0.45 ? 11 + 3 * tt : 13) * u;
      const k: P2 = [(hx + fx) / 2 + kd * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      const leg = curve([hx, hipY], k, [fx, fy]), sk = sockK(side);
      p.stroke(leg, legW, far ? mix(legCol, INK, 0.25) : legCol); if (o.trousers) trouserOn(p, leg, o.trousers, u, light);
      if (sk >= 0 && o.sock) cuffs[side < 0 ? 0 : 1] = sockOn(p, leg, [fx - fd * 3 * u, fy], [fx + fd * (toe + u), fy + 0.5 * u], sk, o.sock, u);
      else footStroke(p, [fx - fd * 3 * u, fy], [fx + fd * toe, fy + 0.5 * u], footW, sk < 0 && o.sock ? skin : footCol);
    }
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = am * (mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0);
  const A = tilt + sway;
  p.rot = A || hs ? [rad(A), 300, hipY, hs, 0] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall" && mode !== "rise";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing + 0.05 * tq, rot: 0, noise: 0.006, seed: seed + 7 };
  T.a *= 1 - 0.13 * tt;
  const tcx = 300 + 3 * u * facing - dir * 3 * u * tt, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const shK = opts.shoulders ?? 0, sh = (side: number): P2 => [tcx + side * (tt > 0 && side === dir ? 0.85 - 0.3 * tt : 0.85) * T.a, chin + 0.12 * HH - shK * 0.07 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), far = tt > 0 && side === dir, ex = tcx + side * (1.12 * T.a + 4 * u) * (far ? 1 - 0.35 * tt : 1);
    // front view: the hands swing in and out; turned: forward and back along the way he faces, the forearm lifting
    const hx = ex + side * 3 * u + (1 - tt) * (-side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd)) + tt * dir * 15 * u * fwd;
    return [S, [ex + tt * dir * 5 * u * fwd, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * (9 + 6 * tt) * u]];
  };
  const sw = opts.swing ?? (mode === "march" || mode === "stroll" ? am * Math.sin(two * phase) * (opts.armSwing ?? 1) : 0);
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; over?: boolean; hand?: "dot" | "finger" | "palm"; dir?: P2 };
  const arms: Arm[] = [];
  // gesture targets: elbow e and hand h per arm; layer = behind the torso / in front of it / over the face
  type GArm = { side: number; e: P2; h: P2; layer: "back" | "front" | "over"; hand: "dot" | "finger" | "palm"; dir?: P2 };
  const X = (side: number, k: number, extra = 0) => tcx + side * (k * T.a + extra * u);
  const both = (f: (side: number, S: P2) => Omit<GArm, "side">): GArm[] => [-1, 1].map((side) => ({ side, ...f(side, sh(side)) }));
  const gestureArms = (name: Gesture, s: number, gt: number): GArm[] => {
    const S = sh(s);
    switch (name) {
      case "point": return [{ side: s, e: [X(s, 1.25, 14), S[1] - 0.02 * HH], h: [X(s, 1.5, 34), S[1] - 0.18 * HH], layer: "back", hand: "finger" }];
      case "palm": return [{ side: s, e: [X(s, 1.15, 6), S[1] + 0.36 * HH], h: [X(s, 1.3, 22), S[1] + 0.12 * HH], layer: "back", hand: "palm" }];
      case "up": return both((side, Q) => ({ e: [X(side, 1.2, 12), Q[1] - 0.2 * HH], h: [X(side, 1.3, 20), Q[1] - 0.72 * HH], layer: "back", hand: "palm" }));
      case "wag": { const w = Math.sin(two * 3.2 * gt); return [{ side: s, e: [X(s, 1.12, 6), S[1] + 0.3 * HH], h: [X(s, 0.95, 8) + 7 * u * w, S[1] - 0.3 * HH], layer: "front", hand: "finger", dir: [0.25 * w, -1] }]; }
      case "hips": return both((side, Q) => ({ e: [X(side, 1.22, 13), Q[1] + 0.4 * HH], h: [X(side, 0.98), torsoBot - 0.3 * HH], layer: "front", hand: "dot" }));
      case "facepalm": return [{ side: s, e: [X(s, 1.15, 12), S[1] + 0.05 * HH], h: [300 + s * 3 * u, hc - 0.04 * H.b], layer: "over", hand: "palm" }];
      case "cross": return both((side, Q) => ({ e: [X(side, 1.15, 6), Q[1] + 0.42 * HH], h: [tcx - side * 0.45 * T.a, Q[1] + 0.36 * HH - side * 4 * u], layer: "front", hand: "dot" }));
      case "count": return [{ side: s, e: [X(s, 1.1, 6), S[1] + 0.4 * HH], h: [tcx + s * 0.55 * T.a, S[1] + 0.02 * HH], layer: "front", hand: "finger", dir: [0, -1] }];
      case "chest": return [{ side: s, e: [X(s, 1.15, 8), S[1] + 0.4 * HH], h: [tcx + s * 0.15 * T.a, S[1] + 0.22 * HH], layer: "front", hand: "palm" }];
      case "shrug": return both((side, Q) => ({ e: [X(side, 1.18, 8), Q[1] + 0.34 * HH], h: [X(side, 1.4, 24), Q[1] + 0.02 * HH], layer: "back", hand: "palm" }));
      case "clap": { const o = 0.5 + 0.5 * Math.cos(two * 3 * gt), gap = (2 + 20 * o) * u;
        return both((side, Q) => ({ e: [X(side, 1.12, 6), Q[1] + 0.38 * HH], h: [tcx + side * gap, Q[1] + 0.1 * HH - 3 * u * o], layer: "front", hand: "palm" })); }
      case "grip": return both((side, Q) => ({ e: [X(side, 1.2, 10), Q[1] + 0.42 * HH], h: [X(side, 1.0, 9), torsoBot + 0.02 * HH], layer: "front", hand: "dot" }));
      default: { const w = Math.sin(two * 2.6 * gt); return [{ side: s, e: [X(s, 1.1, 10) + 3 * u * w, S[1] - 0.22 * HH], h: [X(s, 1.18, 16) + 12 * u * w, S[1] - 0.6 * HH], layer: "back", hand: "palm" }]; }
    }
  };
  const grabAt = opts.grab ? cuffs[opts.grab < 0 ? 0 : 1] : null;
  if (grabAt) {
    // both hands on the cuff, in the (tilted) upper-body space
    const g = rotAbout(grabAt, -rad(A), [300, hipY]);
    for (const side of [-1, 1]) {
      const S = sh(side), Hd: P2 = [g[0] + side * 6 * u, g[1] - 2 * u];
      arms.push({ pts: [S, [(S[0] + Hd[0]) / 2 + side * 14 * u, (S[1] + Hd[1]) / 2 - 2 * u], Hd], front: true });
    }
  } else if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (mode === "rise") for (const side of [-1, 1]) {
    const S = sh(side), pk = 1 - sstep(rk / 0.6), hg = hang(side, 0);
    arms.push({ pts: [S, lerp2(hg[1], [X(side, 1.2, 10), S[1] + 0.42 * HH], pk), lerp2(hg[2], [X(side, 1.25, 13), torsoBot + 0.03 * HH], pk)], front: false });
    // 2026-12-11: a held prop (teacup, phone, ...) stays in the right hand while seated / rising
    if (side === 1 && (prop === "teacup" || prop === "phone" || prop === "book" || prop === "plate" || prop === "tankard" || isBread(prop)))
      arms[1] = { pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true };
  } else if (hand === "shrug") for (const side of [-1, 1]) {
    const S = sh(side);
    arms.push({ pts: [S, [tcx + side * (1.18 * T.a + 8 * u), S[1] + 0.34 * HH], [tcx + side * (1.4 * T.a + 24 * u), S[1] + 0.02 * HH]], front: false });
  } else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (hand === "head") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.25 * T.a + 16 * u, S[1] - 0.05 * HH], [300 + 1.02 * H.a, hc + 0.12 * H.b]], front: true });
    } else if (prop === "icecream" || prop === "plate" || prop === "tankard" || prop === "ledger" || prop === "coins" || prop === "book" || prop === "phone" || prop === "teacup" || isBread(prop)) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  if (opts.stash?.at === "pit") {
    // the phone clamped in the right armpit: the right elbow presses in against the side, the forearm folds across the
    // belly, and the left hand reaches over and squeezes the right elbow in (hugging the arm to the body)
    const S = sh(1), E: P2 = [tcx + 1.22 * T.a, S[1] + 0.46 * HH];
    arms[1] = { pts: [S, E, [tcx + 0.12 * T.a, chin + 0.66 * HH]], front: true };
    arms[0] = { pts: [sh(-1), [tcx - 0.55 * T.a, S[1] + 0.52 * HH], [E[0] - 6 * u, E[1] + 2 * u]], front: true, hand: "palm" };
  }
  // 2026-12-12 (sticks short): the stick props place the hands themselves (any mode but a fall)
  const stickProp = Array.isArray(prop) && (prop[0] === "stick" || prop[0] === "fan" || prop[0] === "cut") && mode !== "fall" ? prop : null;
  if (stickProp) {
    const k = clamp(stickProp[1], 0, 1);
    if (stickProp[0] === "stick") {
      const S = sh(1);
      arms[1] = { pts: [S, [tcx + 1.1 * T.a + 6 * u, S[1] + 0.42 * HH], [tcx + 0.62 * T.a, S[1] + 0.38 * HH]], front: true };
    } else if (stickProp[0] === "fan") {
      // 2026-12-12: k 0 = the bundle at the chest; opening, both hands rise to the right shoulder so the fan spreads
      // up and out beside the head (it used to fan from the chest, through the neck)
      const S1 = sh(1), S0 = sh(-1);
      const grip = lerp2([tcx + 0.05 * T.a, S1[1] + 0.3 * HH], [tcx + 1.32 * T.a + 8 * u, S1[1] - 0.02 * HH], k);
      arms[1] = { pts: [S1, lerp2([tcx + 1.12 * T.a + 6 * u, S1[1] + 0.36 * HH], [tcx + 1.55 * T.a + 16 * u, S1[1] + 0.3 * HH], k), [grip[0] + 4 * u, grip[1] + 6 * u]], front: true };
      arms[0] = { pts: [S0, lerp2([tcx - 1.12 * T.a - 6 * u, S0[1] + 0.36 * HH], [tcx - 0.2 * T.a, S1[1] + 0.42 * HH], k), [grip[0] - 6 * u, grip[1] + 14 * u]], front: true };
    } else {
      const S0 = sh(-1), S1 = sh(1), kx = k < 0.7 ? 0.5 + 0.08 * Math.sin(k * Math.PI * 9) : 0.5;
      arms[0] = { pts: [S0, [tcx - 1.12 * T.a - 6 * u, S0[1] + 0.38 * HH], [tcx - 0.55 * T.a, S0[1] + 0.36 * HH]], front: true };
      arms[1] = { pts: [S1, [tcx + 1.15 * T.a + 8 * u, S1[1] + 0.3 * HH], [tcx + kx * T.a, S1[1] + 0.26 * HH]], front: true };
    }
  }
  const propArm = arms[1];
  const gesture2 = gesture ?? (prop === "walker" && mode !== "sit" && mode !== "fall" ? { name: "grip" as Gesture, k: 1 } : undefined);
  if (gesture2) {
    const gesture = gesture2;
    const gk = gesture.k ?? 1;
    for (const g of gestureArms(gesture.name, gesture.side ?? 1, gesture.t ?? 0)) {
      const i = g.side < 0 ? 0 : 1, from = arms[i] ? arms[i].pts : hang(g.side, 0);
      arms[i] = { pts: [from[0], lerp2(from[1], g.e, gk), lerp2(from[2], g.h, gk)], front: g.layer !== "back" && gk > 0.5,
        over: g.layer === "over" && gk > 0.6, hand: gk > 0.6 ? g.hand : "dot", dir: g.dir };
    }
  }
  if (opts.noArms) arms.length = 0;
  const overInfo = (): OverInfo => {
    const R2 = (q: P2) => { const r = rotAbout(q, rad(A), [300, hipY]); return [r[0] + hs, r[1]] as P2; };
    const n = rotAbout([300, chin], rad(A), [300, hipY]), h = rotAbout([300, hc], rad(A + headTilt), [300, chin]);
    return { sh: [R2(sh(-1)), R2(sh(1))], u, HH, chin, hc, hip: hipY, armCol, skin, ink: !!o.inkArms, hx: h[0] + n[0] - 300 + hs };
  };
  /** the walking frame (prop "walker", 2026-12-11): in front of the legs, posts from the hand grips down to the floor,
   *  a front cross bar at knee height, rubber feet; the hands are drawn over the grips */
  const walkerDraw = () => {
    const al = "#c9ced6", gripC = "#3a3d47";
    const hs = [arms[0], arms[1]].map((a, i) => a ? a.pts[2] : ([tcx + (i ? 1 : -1) * T.a, torsoBot] as P2));
    const posts = hs.map((h, i) => { const sd = i ? 1 : -1; return [[h[0] + sd * 2 * u, h[1] + 2 * u], [h[0] + sd * 9 * u, sole - 6 * u]] as [P2, P2]; });
    const kneeY = (torsoBot + sole) / 2 + 0.1 * HH;
    const at = (q: [P2, P2], y: number): P2 => { const t = (y - q[0][1]) / Math.max(1, q[1][1] - q[0][1]); return [q[0][0] + (q[1][0] - q[0][0]) * t, y]; };
    p.band([at(posts[0], kneeY), at(posts[1], kneeY)], al, 4.2 * u, 1.6 * u, "round");
    p.band([at(posts[0], kneeY + 0.32 * HH), at(posts[1], kneeY + 0.32 * HH)], al, 3.4 * u, 1.4 * u, "round");
    for (const q of posts) {
      p.band(q, al, 4.6 * u, 1.6 * u, "round");
      p.ell(q[1][0], q[1][1] + 1.5 * u, 6 * u, 3.4 * u, gripC, 1.4 * u);
      p.band([[q[0][0] - 6 * u, q[0][1] - 1 * u], [q[0][0] + 6 * u, q[0][1] - 1 * u]], gripC, 6 * u, 1.6 * u, "round");
    }
  };
  const drawArm = (a: Arm) => {
    armPaint(p, curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol, o, skin);
    const [hx, hy] = a.pts[2];
    if (o.armInk && !o.inkArms && !a.over) { skinHand(p, hx, hy, u, o.hands ?? skin, String(a.hand), a.dir ?? [hx - a.pts[1][0], hy - a.pts[1][1]]); return; }
    if (a.hand === "finger") { // a pointing / raised index finger
      const d = a.dir ?? [hx - a.pts[1][0], hy - a.pts[1][1]], l = Math.hypot(d[0], d[1]) || 1;
      p.stroke([[hx, hy], [hx + (d[0] / l) * 11 * u, hy + (d[1] / l) * 11 * u]], 3.6 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (a.hand === "palm") p.ell(hx, hy, (a.over ? 15 : 7.5) * u, (a.over ? 10 : 5.5) * u, INK, 0);
    else p.dot(hx, hy, 5.5 * u);
  };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (o.skirt && mode !== "fall") {
    const sat = mode === "sit" ? 0 : mode === "rise" ? hipK : 1, len = o.skirt.len * Bd.legs * HH * (0.3 + 0.7 * sat);
    skirtCloth(p, o, tcx - 0.92 * T.a, tcx + 0.92 * T.a, torsoBot - 0.3 * HH, torsoBot + len, (4 + 10 * o.skirt.len) * u * (mode === "sit" ? 2 : 1), 3 * u * sw, light, thick, u);
  }
  // seen from behind every arm is behind the torso (a hand on the hip or across the chest shows only its elbow)
  for (const a of arms) if (!a.front || back) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      if (back) { // BENCH rear artwork: collar band, centre-back seam, a darker yoke under the collar
        if (o.print?.kind === "stripes") torsoCloth(p, { ...o, vest: undefined }, tcx, chin, torsoBot, T.a, HH, u, true, seed);
        const sx = tcx - dir * 0.32 * T.a * tt;
        p.band([[tcx - 0.5 * T.a, chin + 0.03 * HH], [tcx + 0.5 * T.a, chin + 0.03 * HH]], shade(o.jacket, 0.82), 0.09 * HH, 0);
        p.stroke([[sx, chin + 0.1 * HH], [sx + dir * 2 * u * tt, torsoBot - 0.04 * HH]], 1.8 * u, "rgba(40,30,30,0.45)");
        p.stroke([[tcx - 0.7 * T.a, chin + 0.24 * HH], [tcx + 0.7 * T.a, chin + 0.24 * HH]], 1.4 * u, "rgba(40,30,30,0.3)");
      } else torsoCloth(p, o, tcx, chin, torsoBot, T.a, HH, u, true, seed);
      if (o.sleeve === "none") p.arc(tcx, chin - 0.02 * HH, 0.42 * T.a, 0.16 * HH, 20, 160, 2.4 * u); // banian scoop neck
      if (!o.noButtons) for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        if (back) continue;
        const bx = tcx + 2 * u * facing + dir * 0.45 * T.a * tt;
        p.dot(bx, y, 2.2 * u + 0.8 * u, INK); p.dot(bx, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    neckThings(p, o, tcx, chin, T.a, HH, u, false);
  }
  if (opts.stash?.at === "pit" && !dress) pitPhone(p, opts.stash, tcx, chin, T.a, HH, u);
  if (prop === "walker") walkerDraw();
  // in front of the body: hands holding props
  for (const a of arms) if (a.front && !a.over && !back) {
    drawArm(a);
    if (a !== propArm) continue;
    const [hx, hy] = a.pts[2];
    if (prop === "tankard") { // pewter pint pot with a foam head, handle toward the body
      const x0 = hx - 16 * u, x1 = hx + 12 * u, y0 = hy - 30 * u, y1 = hy + 6 * u;
      p.poly([[x0, y0], [x1, y0], [x1 + 2 * u, y1], [x0 - 2 * u, y1]], "#9aa0aa", 2.4 * u);
      p.stroke([[x0 + 3 * u, y0 + 8 * u], [x0 + 2 * u, y1 - 6 * u]], 2 * u, "#d7dbe0");
      p.arc(x0 - 1 * u, (y0 + y1) / 2, 9 * u, 12 * u, 90, 270, 3.4 * u, INK);
      for (const [cx, r] of [[x0 + 5 * u, 8], [hx - 2 * u, 10], [x1 - 4 * u, 8]] as const) p.ell(cx, y0 - 2 * u, r * u, 6 * u, "#f6ecd3", 1.8 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "ledger") { // open ledger: two pages, ruled lines
      p.poly([[hx - 40 * u, hy - 20 * u], [hx, hy - 14 * u], [hx, hy + 8 * u], [hx - 40 * u, hy + 2 * u]], "#f3ead2", 2.2 * u);
      p.poly([[hx, hy - 14 * u], [hx + 36 * u, hy - 20 * u], [hx + 36 * u, hy + 2 * u], [hx, hy + 8 * u]], "#efe4c8", 2.2 * u);
      for (let k = 0; k < 3; k++) { p.stroke([[hx - 34 * u, hy - 12 * u + k * 6 * u], [hx - 6 * u, hy - 8 * u + k * 6 * u]], 1.2 * u, "#8a7d6a"); p.stroke([[hx + 6 * u, hy - 8 * u + k * 6 * u], [hx + 30 * u, hy - 12 * u + k * 6 * u]], 1.2 * u, "#8a7d6a"); }
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "book") { // a rule book, clutched to the chest: thick cover, page edges, a label
      const B = rotPts(rrect(hx - 30 * u, hy - 44 * u, hx + 8 * u, hy + 6 * u, 3 * u), rad(-8), hx, hy);
      p.poly(rotPts([[hx - 26 * u, hy - 42 * u], [hx + 12 * u, hy - 42 * u], [hx + 12 * u, hy + 8 * u], [hx - 26 * u, hy + 8 * u]], rad(-8), hx, hy), "#f3ead2", 2 * u);
      p.poly(B, "#2f4f86", 2.4 * u);
      p.poly(rotPts([[hx - 23 * u, hy - 30 * u], [hx + 1 * u, hy - 30 * u], [hx + 1 * u, hy - 20 * u], [hx - 23 * u, hy - 20 * u]], rad(-8), hx, hy), "#e8c45a", 1.4 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "coins") { // tied cloth money bag
      p.ell(hx - 4 * u, hy - 14 * u, 22 * u, 19 * u, "#c9a25a", 2.4 * u);
      p.poly([[hx - 12 * u, hy - 34 * u], [hx + 4 * u, hy - 34 * u], [hx - 1 * u, hy - 28 * u], [hx - 7 * u, hy - 28 * u]], "#c9a25a", 2 * u);
      p.stroke([[hx - 12 * u, hy - 30 * u], [hx + 4 * u, hy - 30 * u]], 2.4 * u, "#7a4f2a");
      p.ell(hx - 2 * u, hy - 12 * u, 7 * u, 7 * u, "#f1cf5a", 1.8 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "plate") { // steel thali with a stack of rotis
      p.ell(hx - 6 * u, hy - 4 * u, 40 * u, 9 * u, "#c7ccd4", 2.4 * u);
      p.ell(hx - 6 * u, hy - 6 * u, 32 * u, 6 * u, "#aeb4bd", 0);
      for (let k = 0; k < 4; k++) p.ell(hx - 6 * u, hy - 9 * u - k * 4 * u, 26 * u, 6 * u, k % 2 ? "#e2b26a" : "#d9a35a", 1.6 * u);
      p.dot(hx - 14 * u, hy - 22 * u, 2.2 * u, "#8a5a2a"); p.dot(hx + 4 * u, hy - 21 * u, 2 * u, "#8a5a2a");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "teacup") { // a teacup on its saucer, steam curl above it
      p.ell(hx - 4 * u, hy - 2 * u, 18 * u, 4.5 * u, "#f4f1ea", 2 * u);
      p.poly([[hx - 15 * u, hy - 22 * u], [hx + 7 * u, hy - 22 * u], [hx + 4 * u, hy - 5 * u], [hx - 12 * u, hy - 5 * u]], "#f4f1ea", 2.2 * u);
      p.ell(hx - 4 * u, hy - 22 * u, 11 * u, 3 * u, "#9a5a2a", 1.6 * u);
      p.arc(hx + 8 * u, hy - 15 * u, 5 * u, 5 * u, -90, 90, 2.4 * u, INK);
      p.stroke([[hx - 4 * u, hy - 28 * u], [hx - 1 * u, hy - 34 * u], [hx - 5 * u, hy - 40 * u]], 1.6 * u, "rgba(255,255,255,0.8)");
      p.dot(hx, hy, 5.5 * u);
    } else if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      if (prop[0] === "stamp") { // rubber stamp held upright, pad down
        const k = clamp(prop[1], 0, 1), sy = hy + 6 * u * k;
        p.band([[hx, sy - 20 * u], [hx, sy + 8 * u]], "#8a5a34", 6 * u, 1.5 * u, "round");
        p.ell(hx, sy - 22 * u, 9 * u, 8 * u, "#8a5a34", 2 * u);
        p.poly([[hx - 15 * u, sy + 8 * u], [hx + 15 * u, sy + 8 * u], [hx + 15 * u, sy + 16 * u], [hx - 15 * u, sy + 16 * u]], "#b8323a", 2.2 * u);
        p.dot(hx, sy, 5.5 * u);
      } else if (prop[0] === "hammer") {
        const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
        const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
        p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
        p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
        p.dot(hx, hy, 5.5 * u);
      }
    }
  }
  if (stickProp) drawSticks(p, stickProp[0], clamp(stickProp[1], 0, 1), arms[0]?.pts[2], arms[1]?.pts[2], u);
  if (prop === "phone") { // in the gesturing hand when only the left arm gestures, else in the right hand
    const left = !!gesture && (gesture.side ?? 1) < 0 && (gesture.k ?? 1) > 0 && ["palm", "point", "wag", "count", "chest", "facepalm"].includes(gesture.name);
    const a = arms[left ? 0 : 1];
    if (a) phoneDraw(p, a.pts[2][0], a.pts[2][1], u, opts.screen, left ? -4 : 4);
  }
  if (isBread(prop)) { // in the left hand when the left arm presents it (palm / chest), else in the right hand
    const left = !!gesture && (gesture.side ?? 1) < 0 && (gesture.k ?? 1) > 0 && ["palm", "chest"].includes(gesture.name);
    const a = arms[left ? 0 : 1];
    if (a) breadDraw(p, a.pts[2][0], a.pts[2][1], u, prop[1], left ? -1 : 1);
  }
  if (opts.stash?.at === "chest" && !dress) stashDraw(p, opts.stash, o, tcx, chin, T.a, HH, u);
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  if (opts.over) { p.rot = null; opts.over(p, overInfo(), "body"); }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx0, cpy] = rotAbout([300, chin], rad(A), [300, hipY]), cpx = cpx0 + hs;
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hcH = hc + Math.max(0, opts.shoulders ?? 0) * 0.045 * HH;
  hatBehind(p, o, H, 300, hcH, light, thick, ow, false);
  const hp = blobPts(300, hcH, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, 300, hcH, light, seed, facing, false);
  const brim = hasBrim(o);
  if (back) { // the back of the head: hair at the nape under the hat, slid away from the way he faces
    if (o.hair) p.clip(hp, () => p.ell(300 - 10 * u * hq, hcH + 0.62 * H.b, 0.8 * H.a, 0.42 * H.b, o.hair!, 0));
    // three-quarter rear: the tip of the nose past the cheek's edge, the cheek line, an eyelash tick (he is looking away)
    const tr = Math.min(1, Math.abs(hq)), hd = Math.sign(hq) || 1;
    if (tr > 0.3) {
      const ex = 300 + hd * 0.985 * H.a, k = Math.min(1, (tr - 0.3) / 0.4);
      p.ell(ex + hd * 2.5 * u * k, hcH + 5 * u, 4.5 * u * k, 4 * u, skin, 2.2 * u);
      p.stroke([[300 + hd * 0.72 * H.a, hcH + 0.22 * H.b], [300 + hd * 0.86 * H.a, hcH + 0.48 * H.b]], 2 * u, "rgba(40,30,30,0.55)");
      p.stroke([[ex - hd * 3 * u, hcH - 9 * u], [ex + hd * 1.5 * u * k, hcH - 12 * u]], 2.4 * u);
      if (o.moustache) p.ell(ex + hd * 1 * u, hcH + 15 * u, 5 * u * k, 4 * u, o.moustache, 0);
    }
  } else {
    faceFront(p, 300, hcH, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", talk, o.bushy, hq, !!o.bigEyes);
    const fx = 300 + 7 * u * facing + 19 * u * hq; faceThings(p, o, [[fx - 13 * u, hcH], [fx + 13 * u, hcH]], [300 + 0.98 * H.a, hcH - 0.05 * H.b], u, false);
  }
  // a hand over the face (facepalm) is drawn last, in the body's rotation
  if (!back && arms.some((a) => a.over)) { p.rot = A || hs ? [rad(A), 300, hipY, hs, 0] : null; for (const a of arms) if (a.over) drawArm(a); }
  p.rot = null;
  if (opts.over) opts.over(p, overInfo(), "head");
};

/** design units per metre (370 units = one 0.8 m walking step) */
export const UNITS_PER_M = 462.5;
/** run: the planted foot travels RUN_S units under the body and is on the ground RUN_DUTY of the cycle (the rest is flight / swing) */
export const RUN_S = 300, RUN_DUTY = 0.36;
/** one walking step, design units (0.8 m) */
export const WALK_STEP = 370;
/** ground covered by one full cycle (two steps) at stride 1, in metres: phase = distance / (cycle * stride). See acting.gait. */
export const WALK_CYCLE_M = (2 * 370) / UNITS_PER_M, RUN_CYCLE_M = RUN_S / RUN_DUTY / UNITS_PER_M;

/** one foot in the side view, relative to the hip line, in design units: x forward, h above the floor;
 *  stance = planted (s = progress through the stance), else swinging (s = progress through the swing) */
export type Foot = { x: number; h: number; stance: boolean; s: number };
/** both feet from a footstep plan (acting.gait): the planted foot is fixed on the floor, so nothing slides.
 *  amp 0 .. 1 = how far into the move the body posture is (lean, arm swing); air = flight progress of a run, or -1 */
export type Feet = { near: Foot; far: Foot; amp: number; air: number };

export type SideOpts = {
  /** 2026-12-27: like FrontOpts.over, for the side drawing (a hat, a wig, a collar that the rig doesn't have). Called with the lean and the head's tilt still set on the pen, so what
   *  it draws leans along: give upright coordinates. Without it a hand-drawn hat vanished in the middle of a turn */
  over?: (p: Pen, g: OverInfo, layer: "body" | "head") => void;
  /** 2026-12-16: leave the near arm out (the short draws a reaching arm itself) */
  noNearArm?: boolean;
  /** exact foot placement from acting.gait: replaces `phase` for walk / run (the planted way; use it for every
   *  character the viewer can see walking). `phase` + `amp` stay for crowds and marching columns. */
  feet?: Feet;
  /** "walk" = "march". "run": forward lean, bent pumping arms, a flight phase with both feet off the ground */
  phase?: number; expr?: Expr; mode?: "march" | "walk" | "run" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** walk / run amplitude 0 .. 1 (acting.gait): shrinks the stride, lift, lean and arm swing so the character settles into a stand */
  amp?: number;
  /** lip-sync mouth shape for this frame (acting.talkShape); null = the expression's mouth */
  talk?: TalkShape | null;
  /** near-arm gesture, blended from the walking / hanging arm by k */
  gesture?: { name: SideGesture; k?: number; t?: number };
  /** breathing, -1 .. 1 */
  breath?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  /** BENCH: extra forward (+) / back (-) lean of the upper body about the hip, degrees */
  lean?: number;
  /** BENCH: head tilt about the chin, degrees (+ = nods forward, toward where he faces) */
  headTilt?: number;
  /** BENCH: knees bent, 0 .. 1 (the hip drops 20 % of the leg) */
  crouch?: number;
  /** BENCH: feet apart while standing, design units */
  stance?: number;
  /** BENCH: arm swing scale while walking (default 1) */
  armSwing?: number;
  /** BENCH: each ankle at a given design point [x, y, toe pitch deg], optionally with the toe vector as the lens sees it
   *  [.., toeX, toeY] (orientation-aware feet: a diagonal walk projects the real foot direction) */
  legs?: { near: number[]; far: number[] };
  /** BENCH: torso extension 0..1 (the chest lifts and lengthens a little: an overhead reach) */
  extend?: number;
  /** BENCH: hands pinned to these final canvas points (two-bone arms, rubber-hose stretch up to 20 %) */
  reachNear?: [number, number]; reachFar?: [number, number];
  /** BENCH: fists (gripping) on the reaching hands */
  grip?: boolean;
  /** BENCH: draw the near arm over the head (hands reaching up past the face: climbing, hanging) */
  armsOver?: boolean;
  /** BENCH: the hip lowered (+) / raised (-) in design units (locomotion: bob, the drop at contact, the run's flight) */
  hipDrop?: number;
  /** BENCH: procedural arms, [shoulder angle, elbow bend] in degrees (0 = hanging, + = forward) for near and far arm */
  armAng?: { near: [number, number]; far: [number, number] };
  /** BENCH: shoulders raised (+) 0..1 (effort, a shrug) */
  shoulder?: number;
  /** BENCH: elbows of reaching arms point forward and up instead of down and back (an overhead reach that clears the face) */
  elbowUp?: boolean;
  /** BENCH: how far a reaching arm may stretch (x its length, default 1.2). These proportions (a 0.43 m arm under a
   *  0.45 m head) cannot reach above the hat; the authored overhead reach lets both bones lengthen, rubber-hose style */
  stretch?: number;
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** BENCH: reach statistics for the headless check: the longest arm drawn (x its length) and how many reaches fell short */
export const REACH = { max: 0, short: 0 };
/** BENCH: two-bone leg whose knee always points forward (+x), also when the ankle is up near the hip (a foot up on a
 *  ledge, knees to the chest): of the two solutions, the one with the knee further forward */
const ikFwd = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx);
  const k1: P2 = [hip[0] + l1 * Math.cos(b - A), hip[1] + l1 * Math.sin(b - A)], k2: P2 = [hip[0] + l1 * Math.cos(b + A), hip[1] + l1 * Math.sin(b + A)];
  return k1[0] >= k2[0] ? k1 : k2;
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  if (o.brush) p = o.brush(p, { u: (2 * BUILD[o.build ?? "adult"].a) / 100, side: true, back: false, turn: 0, headTurn: 0 });
  if (!o.rim) return bodySideIn(p, o, opts);
  withRim(p, { k: o.rim, tint: o.rimTint, skin: o.skin ?? SKIN, u: (2 * headBlob(opts.seed ?? 1, BUILD[o.build ?? "adult"].a, 1).a) / 100, light: opts.light ?? DEF_LIGHT }, () => bodySideIn(p, o, opts));
};
const bodySideIn = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1, amp = 1, talk = null, gesture, breath = 0 } = opts;
  const mode = opts.mode === "walk" ? "march" : opts.mode ?? "march", run = mode === "run", am = clamp(amp, 0, 1);
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean; toe?: P2 };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march" || run) {
    // duty = the share of the cycle each foot spends on the ground: 0.5 walking (one foot is always down), RUN_DUTY running
    // (a flight phase with both feet off the ground). S = how far the planted foot travels under the body.
    const FT = opts.feet, S0 = (run ? RUN_S : WALK_STEP) * stride, pa = FT ? clamp(FT.amp, 0, 1) : am;
    const duty = run ? RUN_DUTY : 0.5, S = S0 * am;
    const liftH = (run ? 96 : Math.max(22, 40 + 70 * (stomp - 1))) * am;
    const st = (ph: number): Foot => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < duty) { const s = c / duty; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - duty) / (1 - duty); // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / (2 * Math.PI * duty)) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * (run ? s ** 0.7 : s)), stance: false, s };
    };
    const nL = FT ? FT.near : st(0), fL = FT ? FT.far : st(0.5);
    if (run) {
      // bounce: lowest at mid-stance (knee bent), highest in mid-flight
      let frac = 0.9 - 0.05 * Math.cos(2 * two * (phase - duty / 2));
      if (FT) {
        const pl = nL.stance ? nL : fL.stance ? fL : null;
        frac = pl ? 0.9 - 0.05 * Math.cos(Math.PI * clamp(pl.x / (S0 / 2), -1, 1)) : 0.95 + 0.03 * Math.sin(Math.PI * clamp(FT.air, 0, 1));
      }
      hipY = ankY - legLen * (0.995 + (frac - 0.995) * pa);
      lean = 14 * pa;
      nearFwd = S0 > 1 ? clamp(nL.x / (0.7 * S0), -1, 1) * (FT ? pa : 1) : 0;
    } else {
      const stance = FT && nL.stance && fL.stance ? (Math.abs(nL.x) < Math.abs(fL.x) ? nL : fL) : nL.stance ? nL : fL;
      const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s) * (FT ? pa : 1));
      hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
      // 7 deg at contact (feet apart), 1 deg at passing
      lean = FT ? 6 * clamp(Math.abs(nL.x - fL.x) / S0, 0, 1) + pa : (4 + 3 * Math.cos(2 * two * phase)) * am;
      nearFwd = FT ? clamp(nL.x / (S0 / 2), -1.2, 1.2) : S > 1 ? nL.x / (S / 2) : 0;
    }
    const kick = run ? 55 : 35;
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(kick * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else if (opts.legs) {
    hipY = ankY - legLen * 0.995 + (opts.crouch ?? 0) * 0.2 * legLen + (opts.hipDrop ?? 0);
    for (const [L, near] of [[opts.legs.far, false], [opts.legs.near, true]] as const) legs.push({ ank: [L[0], L[1]], pitch: rad(L[2] ?? 0), near, toe: L.length > 4 ? [L[3], L[4]] : undefined });
  } else {
    const st = (opts.stance ?? 0) / 2;
    hipY = ankY - legLen * 0.995 + (opts.crouch ?? 0) * 0.2 * legLen;
    legs.push({ ank: [300 - 4 * u - st, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u + st, ankY], pitch: 0, near: true });
  }
  if ((mode === "march" || run) && opts.crouch) hipY += opts.crouch * 0.2 * legLen;
  lean += opts.lean ?? 0;
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH - breath * 1.6 * u - (opts.extend ?? 0) * 0.06 * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : opts.legs ? ikFwd(hip, L.ank, l1, l2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol); if (o.trousers) trouserOn(p, curve(hp0, knee, L.ank), o.trousers, u, light, !L.near);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch), fcol = L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82);
    if (L.toe) footOriented(p, L.ank, L.toe, L.pitch, 7.5 * u, fcol, u);
    else footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u], 7.5 * u, fcol);
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = o.inkArms ? INK : o.armInk ? o.jacket : mix(o.jacket, INK, 0.5), farArm = o.inkArms ? INK : o.armInk ? mix(o.jacket, INK, 0.2) : mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH - (opts.shoulder ?? 0) * 0.06 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  /** a runner's arm: bent at the elbow, forearm forward */
  const runArm = (ang: number): [P2, P2, P2] => {
    const bend = opts.feet ? clamp(opts.feet.amp, 0, 1) : am;
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.48, S[1] + Math.cos(ang) * aLen * 0.48], a2 = ang + rad(16 + 68 * bend);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.46, e[1] + Math.cos(a2) * aLen * 0.46]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else if (run) { near = runArm(rad(-48) * nearFwd); far = runArm(rad(48) * nearFwd); }
  else { const sa = (opts.feet ? 1 : am) * (opts.armSwing ?? 1); near = swingArm(rad(-30) * nearFwd * sa); far = mode === "march" ? swingArm(rad(30) * nearFwd * sa) : null; }
  let nearHand: "dot" | "finger" | "palm" = "dot", nearDir: P2 | undefined;
  if (gesture) {
    const gk = gesture.k ?? 1, w = Math.sin(two * 3.2 * (gesture.t ?? 0));
    const G: Record<SideGesture, { e: P2; h: P2; hand: "finger" | "palm"; dir?: P2 }> = {
      point: { e: [S[0] + 0.26 * HH, S[1] + 0.05 * HH], h: [S[0] + 0.54 * HH, S[1] - 0.04 * HH], hand: "finger" },
      palm: { e: [S[0] + 0.16 * HH, S[1] + 0.36 * HH], h: [S[0] + 0.5 * HH, S[1] + 0.16 * HH], hand: "palm" },
      up: { e: [S[0] + 0.38 * HH, S[1] - 0.04 * HH], h: [S[0] + 0.72 * HH, S[1] - 0.56 * HH], hand: "palm" },
      wag: { e: [S[0] + 0.3 * HH, S[1] + 0.2 * HH], h: [S[0] + 0.64 * HH + 7 * u * w, S[1] - 0.26 * HH], hand: "finger", dir: [0.25 * w, -1] },
    };
    const g = G[gesture.name];
    near = [near[0], lerp2(near[1], g.e, gk), lerp2(near[2], g.h, gk)];
    if (gk > 0.6) { nearHand = g.hand; nearDir = g.dir; }
  }
  if (opts.armAng) {
    // BENCH: procedural arms (locomotion): the upper arm at the shoulder angle, the forearm bent forward by the elbow angle
    const arm = (Sh: P2, [a, b]: [number, number]): [P2, P2, P2] => {
      const A1 = rad(a), A2 = rad(a + b), e: P2 = [Sh[0] + Math.sin(A1) * aLen * 0.5, Sh[1] + Math.cos(A1) * aLen * 0.5];
      return [Sh, e, [e[0] + Math.sin(A2) * aLen * 0.48, e[1] + Math.cos(A2) * aLen * 0.48]];
    };
    near = arm(S, opts.armAng.near); far = arm([S[0] - 4 * u, S[1] - 2 * u], opts.armAng.far); nearHand = "dot"; nearDir = undefined;
  }
  if (opts.reachNear || opts.reachFar) {
    // BENCH: hands pinned to canvas points; the arm is drawn inside the lean rotation, so undo it first
    const th = -rad(lean), c = Math.cos(th), sn = Math.sin(th);
    const unrot = (q: [number, number]): P2 => { const dx = q[0] - 300, dy = q[1] - hipY; return [300 + dx * c - dy * sn, hipY + dx * sn + dy * c]; };
    const ikArm = (Sh: P2, H0: P2): [P2, P2, P2] => {
      const st = opts.stretch ?? 1.2;
      let dx = H0[0] - Sh[0], dy = H0[1] - Sh[1], d = Math.hypot(dx, dy) || 1;
      REACH.max = Math.max(REACH.max, Math.min(d, aLen * st) / aLen); if (d > aLen * st * 1.02) REACH.short++;
      if (d > aLen * st) { dx *= (aLen * st) / d; dy *= (aLen * st) / d; d = aLen * st; }
      // a stretched reach keeps a little bend at the elbow (both bones lengthen), so it never locks into a straight stick
      const Le = opts.stretch ? Math.min(aLen * st, Math.max(aLen, d / 0.93)) : aLen;
      const Hd: P2 = [Sh[0] + dx, Sh[1] + dy], h = Math.sqrt(Math.max(0, (Le / 2) ** 2 - (d / 2) ** 2));
      let nx = -dy / d, ny = dx / d; const pref: P2 = opts.elbowUp ? [0.85, -0.5] : [-0.6, 0.8]; if (nx * pref[0] + ny * pref[1] < 0) { nx = -nx; ny = -ny; } // elbow down and back (or forward and up)
      return [Sh, [(Sh[0] + Hd[0]) / 2 + nx * h, (Sh[1] + Hd[1]) / 2 + ny * h], Hd];
    };
    if (opts.reachNear) { near = ikArm(S, unrot(opts.reachNear)); nearHand = "dot"; nearDir = undefined; }
    if (opts.reachFar) far = ikArm([S[0] - 4 * u, S[1] - 2 * u], unrot(opts.reachFar));
  }
  if (o.skirt && mode !== "swing") {
    const sw = run ? 1.6 : 1, flare = (4 + 14 * o.skirt.len) * u * sw;
    skirtCloth(p, o, tcx - 0.95 * T.a, tcx + 0.95 * T.a, torsoBot - 0.3 * HH, torsoBot + o.skirt.len * Bd.legs * HH * (run ? 0.92 : 1), flare, -6 * u * nearFwd, light, thick, u);
  }
  if (far) { armPaint(p, curve(far[0], far[1], far[2]), 5.2 * u, farArm, o, skin); if (o.armInk && !o.inkArms) skinHand(p, far[2][0], far[2][1], u, o.hands ?? mul(skin, [0.9, 0.86, 0.86]), "dot", [0, 1]); else p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    torsoCloth(p, o, tcx, chin, torsoBot, T.a, HH, u, false, seed);
    if (!o.dress && !o.noButtons) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  neckThings(p, o, tcx, chin, T.a, HH, u, true);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  const drawNear = () => {
      armPaint(p, curve(near[0], near[1], near[2]), 5.2 * u, armCol, o, skin);
    {
      const [hx0, hy0] = near[2];
      if (o.armInk && !o.inkArms) skinHand(p, hx0, hy0, u, o.hands ?? skin, String(nearHand), nearDir ?? [hx0 - near[1][0], hy0 - near[1][1]]);
      else if (nearHand === "finger") {
        const d = nearDir ?? [hx0 - near[1][0], hy0 - near[1][1]], l = Math.hypot(d[0], d[1]) || 1;
        p.stroke([[hx0, hy0], [hx0 + (d[0] / l) * 11 * u, hy0 + (d[1] / l) * 11 * u]], 3.6 * u);
        p.dot(hx0, hy0, 5.5 * u);
      } else if (nearHand === "palm") p.ell(hx0, hy0, 7.5 * u, 5.5 * u, INK, 0);
      else p.dot(hx0, hy0, 5.5 * u);
    }
  };
  const info: OverInfo = { sh: [S, S], u, HH, chin, hc, hip: hipY, armCol, skin, ink: !!o.inkArms, hx: 300 + 4 * u }; opts.over?.(p, info, "body");
  if (!opts.noNearArm && !opts.armsOver) drawNear();
  // ---- head ----
  const hx = 300 + 4 * u;
  if (opts.headTilt) { const [cpx, cpy] = rotAbout([hx, chin], rad(lean), [300, hipY]); p.rot = [rad(lean + opts.headTilt), hx, chin, cpx - hx, cpy - chin]; }
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = hasBrim(o);
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", talk, o.bushy, !!o.bigEyes);
  faceThings(p, o, [[hx + 27 * u, hc]], [hx - 18 * u, hc - 2 * u], u, true);
  opts.over?.(p, info, "head");
  if (!opts.noNearArm && opts.armsOver) { p.rot = lean ? [rad(lean), 300, hipY] : null; drawNear(); }
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
