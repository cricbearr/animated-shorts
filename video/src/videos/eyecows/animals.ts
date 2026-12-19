// Our own cartoon animals for "Why He Painted Eyes on His Cows' Butts" (Canvas2D through the Pen API, the same plum ink
// as the people): the cow seen from behind (the hero view: painted eyes on the rump, the tail, the head turning back
// over the shoulder), the cow from the side, and the lion (stalking low, sitting and confused, lying in the grass; a
// silhouette with glowing eyes for the night shots, so the viewer can't tell what it is before the reveal).
// Design units: AU metres each. Every animal stands on SOLE (its canvas's ground line).
import { Pen, INK, mul, mix } from "./toon";

type P2 = [number, number];
type C3 = [number, number, number];
export const AU = 0.0023; // m per design unit (a cow's rump is about 1.2 m wide, the hips 1.3 m up)
const SH: C3 = [0.78, 0.74, 0.84];
const rad = (d: number) => (d * Math.PI) / 180;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** closed (or open) Catmull-Rom spline through the points, n samples per span */
export const spline = (pts: P2[], closed = true, n = 10): P2[] => {
  const o: P2[] = [], N = pts.length, at = (i: number) => pts[closed ? (i + N) % N : Math.max(0, Math.min(N - 1, i))];
  const spans = closed ? N : N - 1;
  for (let i = 0; i < spans; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  if (!closed) o.push(pts[N - 1]);
  return o;
};
const ellP = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 40): P2[] => {
  const r = rad(rot), o: P2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a); o.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]); }
  return o;
};
const rotP = (pts: P2[], a: number, cx: number, cy: number): P2[] => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);

// ---------------- coats ----------------
export type Coat = { base: string; patch?: string; muzzle: string; horn: string; hoof: string; tuft: string; spots?: number };
export const COATS: Coat[] = [
  { base: "#d99a52", muzzle: "#f2c7a6", horn: "#f1e6cc", hoof: "#3a2a26", tuft: "#7a4a26" },                      // 0 tan (the farmer's first cow)
  { base: "#f4efe6", patch: "#3a3038", muzzle: "#f0b8aa", horn: "#eee2c6", hoof: "#2e2626", tuft: "#3a3038", spots: 1 }, // 1 white with black patches
  { base: "#b4582e", patch: "#f4ece0", muzzle: "#f2c2a8", horn: "#f1e6cc", hoof: "#3a2622", tuft: "#5a2a16", spots: 2 }, // 2 red-brown with a white face
  { base: "#8a6044", muzzle: "#e8b89a", horn: "#efe4cc", hoof: "#2e2422", tuft: "#4a2e1e" },                      // 3 brown (the neighbour's)
  { base: "#e6d6b4", patch: "#a06a3a", muzzle: "#f0bca4", horn: "#f1e6cc", hoof: "#3a2a26", tuft: "#a06a3a", spots: 3 }, // 4 cream with brown patches
  { base: "#b8b0a6", muzzle: "#e6b0a4", horn: "#efe6d0", hoof: "#2e2626", tuft: "#5a524a" },                      // 5 grey
];

/** soft colour fill with a crescent shade away from the light, then a thick-thin ink ring */
const part = (p: Pen, pts: P2[], col: string, light: number, R: number, ow = 11) => {
  p.shadedFill(pts, col, mul(col, SH), light, R, 0.4);
  p.poly(pts, null, ow);
};
/** coat patches (clipped into a body part) */
const patches = (p: Pen, clip: P2[], c: Coat, seed: number, box: [number, number, number, number]) => {
  if (!c.patch) return;
  p.clip(clip, () => {
    const [x0, y0, x1, y1] = box;
    for (let i = 0; i < 5; i++) {
      const cx = x0 + (x1 - x0) * hh(i, seed + 3), cy = y0 + (y1 - y0) * hh(i, seed + 4), r = (x1 - x0) * (0.12 + 0.12 * hh(i, seed + 5));
      const blob: P2[] = []; for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, rr = r * (0.75 + 0.45 * hh(k, seed + i * 7)); blob.push([cx + rr * Math.cos(a), cy + rr * 0.8 * Math.sin(a)]); }
      p.g.fillStyle = c.patch!; p.path(spline(blob, true, 4), true); p.g.fill();
    }
  });
};

// ---------------- painted eyes (the whole story) ----------------
export type PaintEyes = "none" | "good" | "cross" | "wink" | "half";
/** one big painted eye: white paint, a fat black pupil, a highlight, three lashes and a stern brow; look = pupil
 *  offset (-1..1, x), k = how much of the outline is painted (0..1, for the brush in frame 1), wobble for the bad copy */
const paintedEye = (p: Pen, cx: number, cy: number, r: number, look: [number, number], k = 1, wobble = 0, seed = 1, browTilt = 1) => {
  if (k <= 0.01) return;
  const n = 36, pts: P2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, w = 1 + wobble * (hh(i, seed) - 0.5) * 0.35; pts.push([cx + r * 1.08 * w * Math.cos(a), cy + r * 0.9 * w * Math.sin(a)]); }
  const sm = spline(pts, true, 3);
  if (k < 0.999) {
    // the brush is still going round: a thick white stroke along the outline, then the rest
    const m = Math.max(2, Math.round(sm.length * Math.min(1, k / 0.7)));
    p.stroke(sm.slice(0, m), r * 0.22, "#fbf8f0");
    if (k > 0.7) { const u = (k - 0.7) / 0.3; p.g.globalAlpha = u; p.poly(sm, "#fbf8f0", 0); p.g.globalAlpha = 1; }
    if (k > 0.85) { const u = (k - 0.85) / 0.15; p.ell(cx + look[0] * r * 0.35, cy + look[1] * r * 0.3, r * 0.5 * u, r * 0.5 * u, "#141018", 0); }
    return;
  }
  p.poly(sm, "#fbf8f0", r * 0.16);
  // fresh paint drips under the eye
  for (let d = 0; d < 2; d++) { const x = cx + r * (-0.35 + 0.6 * d), L = r * (0.25 + 0.3 * hh(d, seed + 9)); p.stroke([[x, cy + r * 0.86], [x, cy + r * 0.86 + L]], r * 0.11, "#fbf8f0"); p.dot(x, cy + r * 0.86 + L, r * 0.075, "#fbf8f0"); }
  const px = cx + look[0] * r * 0.36, py = cy + look[1] * r * 0.3;
  p.ell(px, py, r * 0.52, r * 0.52, "#141018", 0);
  p.ell(px - r * 0.18, py - r * 0.2, r * 0.17, r * 0.15, "#ffffff", 0);
  p.dot(px + r * 0.18, py + r * 0.16, r * 0.07, "#ffffff");
  // lashes and a brow, painted with the same thick brush
  for (let i = 0; i < 3; i++) { const a = rad(-125 + 35 * i), x0 = cx + r * 1.08 * Math.cos(a), y0 = cy + r * 0.9 * Math.sin(a); p.stroke([[x0, y0], [x0 + r * 0.32 * Math.cos(a), y0 + r * 0.32 * Math.sin(a)]], r * 0.12, INK); }
  p.stroke([[cx - r * 1.05, cy - r * (1.25 - 0.18 * browTilt)], [cx, cy - r * 1.42], [cx + r * 1.05, cy - r * (1.25 + 0.18 * browTilt)]], r * 0.2, INK);
};
/** a painted eye that winks: a fat curved line with lashes */
const paintedWink = (p: Pen, cx: number, cy: number, r: number) => {
  const pts: P2[] = []; for (let i = 0; i <= 16; i++) { const a = rad(200 - (220 * i) / 16); pts.push([cx + r * Math.cos(a), cy + 0.1 * r - r * 0.5 * Math.sin(a) * -1]); }
  const arc: P2[] = []; for (let i = 0; i <= 16; i++) { const t = i / 16; arc.push([cx - r + 2 * r * t, cy + r * 0.1 - r * 0.42 * Math.sin(Math.PI * t)]); }
  p.stroke(arc, r * 0.34, INK); p.stroke(arc, r * 0.16, "#fbf8f0");
  for (let i = 0; i < 3; i++) { const t = 0.25 + 0.25 * i, x = cx - r + 2 * r * t, y = cy + r * 0.1 - r * 0.42 * Math.sin(Math.PI * t); p.stroke([[x, y + r * 0.1], [x + (i - 1) * r * 0.2, y + r * 0.45]], r * 0.11, INK); }
  void pts;
};

// ---------------- the cow from behind ----------------
export const REAR_W = 1000, REAR_H = 900, REAR_SOLE = 880;
/** the rear drawing is laid out on 900 units; it's shifted right by this so the turned head's far ear fits */
export const REAR_DX = 50;
export type CowFace = "bored" | "shock" | "blink" | "chew" | "sleepy";
export type RearOpts = {
  coat: number; eyes: PaintEyes;
  /** frame 1: how far the second (screen-right) eye is painted, 0..1 */
  paintK?: number;
  /** tail swish -1..1 and its sway phase */
  tail?: number;
  /** the head: "away" (only the ears show), "turn" (looking back over the left shoulder at the lens) */
  head?: "away" | "turn"; turn?: number; face?: CowFace; chew?: number; blink?: number;
  /** pupils of the good painted eyes (x, y) */
  look?: [number, number];
  light?: number; seed?: number;
  /** breathing 0..1 */
  breath?: number;
};
export const cowRear = (p: Pen, o: RearOpts) => {
  const c = COATS[o.coat] ?? COATS[0], L = o.light ?? rad(-120), seed = o.seed ?? 1, br = (o.breath ?? 0) * 6;
  p.ol = 11; p.g.save(); p.g.translate(REAR_DX, 0);
  const base = c.base, dark = mul(base, [0.66, 0.62, 0.7]);
  // the front legs, between and behind the hind legs (in shade)
  for (const x of [392, 508]) part(p, [[x - 26, 700], [x + 26, 700], [x + 24, 842], [x - 24, 842]], dark, L, 60, 9);
  for (const x of [392, 508]) { p.poly([[x - 28, 838], [x + 28, 838], [x + 30, 880], [x - 30, 880]], c.hoof, 9); p.stroke([[x, 846], [x, 880]], 4); }
  // the barrel bulging out on both sides behind the hips
  const belly = ellP(450, 520 - br * 0.3, 252 + br, 172 + br * 0.5);
  part(p, belly, base, L, 250);
  patches(p, belly, c, seed + 11, [200, 360, 700, 690]);
  p.poly(belly, null, 11);
  // the ears poking out on both sides when the head is turned away
  if ((o.head ?? "away") === "away") {
    for (const s of [-1, 1]) {
      const ex = 450 + s * 250, ey = 360;
      const ear = rotP(ellP(ex + s * 40, ey, 58, 24), s * rad(-14), ex, ey);
      part(p, ear, base, L, 60, 9);
      p.ell(ex + s * 46, ey + 2, 34, 11, c.muzzle, 0, 0, 360, s * -14);
      p.poly(rotP([[ex - s * 6, ey - 30], [ex + s * 30, ey - 66], [ex + s * 40, ey - 58], [ex + s * 12, ey - 22]], 0, ex, ey), c.horn, 8);
    }
  }
  // the head turned back over the left shoulder sits behind the rump
  if ((o.head ?? "away") === "turn") cowHeadBack(p, c, o, L);
  // the hind legs below the haunches: gaskin, the bony hock, a thin cannon, the fetlock and a split hoof
  for (const s of [-1, 1]) {
    const x = 450 + s * 112;
    const leg: P2[] = spline([[x - 58, 660], [x + 58, 660], [x + 52 * (s > 0 ? 1 : 0.8), 740], [x + 34, 790], [x + 28, 838], [x - 28, 838], [x - 30, 792], [x - 46 * (s > 0 ? 0.8 : 1), 740]], true, 6);
    part(p, leg, base, L, 110);
    patches(p, leg, c, seed + 20 + s, [x - 70, 660, x + 70, 840]);
    p.poly(leg, null, 11);
    p.stroke([[x + s * 30, 760], [x + s * 40, 770]], 5, mul(base, [0.6, 0.55, 0.6]));
    for (const k of [-1, 1]) p.poly(spline([[x + k * 2, 832], [x + k * 34, 834], [x + k * 38, 880], [x + k * 2, 880]], true, 2), c.hoof, 9);
  }
  // the rump: two big rounded haunches with the hip bones on top and the cleft down the middle
  const rump = spline([[214, 372], [300, 318], [450, 300 - br], [600, 318], [686, 372], [712, 500], [676, 640], [590, 712], [500, 700], [450, 664], [400, 700], [310, 712], [224, 640], [188, 500]], true, 8);
  part(p, rump, base, L, 300);
  patches(p, rump, c, seed + 31, [190, 300, 710, 710]);
  p.clip(rump, () => {
    const g = p.g, gr = g.createLinearGradient(450, 300, 450, 720); gr.addColorStop(0, "rgba(255,250,235,0.22)"); gr.addColorStop(0.45, "rgba(255,250,235,0)"); gr.addColorStop(1, "rgba(40,20,40,0.16)");
    g.fillStyle = gr; g.fillRect(150, 280, 600, 460);
    for (const s of [-1, 1]) { const rg = g.createRadialGradient(450 + s * 120, 470, 20, 450 + s * 120, 470, 220); rg.addColorStop(0, "rgba(255,250,240,0.18)"); rg.addColorStop(1, "rgba(255,250,240,0)"); g.fillStyle = rg; g.fillRect(150, 250, 600, 500); }
  });
  p.poly(rump, null, 12);
  p.stroke(spline([[450, 330], [446, 480], [450, 664]], false, 8), 6, mul(base, [0.55, 0.5, 0.58]));
  for (const s of [-1, 1]) p.stroke([[450 + s * 175, 332], [450 + s * 205, 326], [450 + s * 226, 344]], 6, mul(base, [0.6, 0.55, 0.62]));
  // the painted eyes, one on each haunch
  const lk = o.look ?? [0, 0.05];
  const E = [[338, 492], [562, 492]] as const, R = 74;
  if (o.eyes === "good" || o.eyes === "half") {
    paintedEye(p, E[0][0], E[0][1], R, lk, 1, 0, 3, 1);
    paintedEye(p, E[1][0], E[1][1], R, lk, o.eyes === "half" ? o.paintK ?? 0 : 1, 0, 5, -1);
  } else if (o.eyes === "cross") {
    // the neighbour's copy: wobbly, uneven, both pupils jammed into the middle
    paintedEye(p, E[0][0] + 8, E[0][1] - 18, R * 1.12, [0.95, 0.25], 1, 1, 7, 2.2);
    paintedEye(p, E[1][0] - 4, E[1][1] + 14, R * 0.82, [-0.95, -0.3], 1, 1, 9, -0.4);
  } else if (o.eyes === "wink") {
    paintedEye(p, E[0][0], E[0][1] - 6, R * 0.96, [0.2, 0.1], 1, 0.8, 11, 0.6);
    paintedWink(p, E[1][0], E[1][1], R * 0.95);
  }
  // the tail: from the top of the cleft down to a dark tuft, swishing
  const sw = o.tail ?? 0, tl = spline([[450, 318], [452 + 30 * sw, 430], [450 + 90 * sw, 600], [450 + 150 * sw, 730]], false, 10);
  p.line(tl, mul(base, [0.9, 0.86, 0.9]), 15);
  const tip = tl[tl.length - 1], ta = Math.atan2(tip[1] - tl[tl.length - 4][1], tip[0] - tl[tl.length - 4][0]);
  const tuft = rotP([[tip[0] - 22, tip[1] - 14], [tip[0] + 22, tip[1] - 14], [tip[0] + 30, tip[1] + 40], [tip[0] + 8, tip[1] + 76], [tip[0] - 4, tip[1] + 56], [tip[0] - 16, tip[1] + 78], [tip[0] - 30, tip[1] + 38]], ta - Math.PI / 2, tip[0], tip[1]);
  p.poly(spline(tuft, true, 3), c.tuft, 9);
  p.g.restore();
};
/** the head turned back over the left shoulder, looking at the lens (3/4 front); turn 0..1 swings it into view */
const cowHeadBack = (p: Pen, c: Coat, o: RearOpts, L: number) => {
  const k = Math.max(0, Math.min(1, o.turn ?? 1)), face = o.face ?? "bored";
  const hx = 122 + 60 * (1 - k), hy = 352 + 30 * (1 - k), a = rad(-8 + 18 * (1 - k));
  // the neck from the body's left flank
  const neck: P2[] = spline([[330, 340], [hx + 40, hy - 70], [hx + 20, hy + 60], [260, 560], [340, 500]], true, 6);
  part(p, neck, c.base, L, 160);
  p.poly(neck, null, 11);
  const P = (x: number, y: number): P2 => { const dx = x, dy = y; return [hx + dx * Math.cos(a) - dy * Math.sin(a), hy + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const ch = Math.sin((o.chew ?? 0) * Math.PI * 2) * 10;
  // ears and horns
  for (const s of [-1, 1]) {
    const ear = [P(s * 70, -64), P(s * 150, -86), P(s * 158, -62), P(s * 76, -36)];
    part(p, spline(ear, true, 4), c.base, L, 50, 9);
    p.poly(spline([P(s * 82, -60), P(s * 140, -76), P(s * 144, -64), P(s * 86, -46)], true, 3), c.muzzle, 0);
    p.poly(spline([P(s * 36, -96), P(s * 66, -140), P(s * 90, -150), P(s * 80, -132), P(s * 54, -92)], true, 3), c.horn, 8);
  }
  // the head: a long face narrowing into a broad pink muzzle
  const head = spline([P(-74, -104), P(0, -116), P(74, -104), P(84, -10), P(64, 80), P(70 + ch, 150), P(0 + ch, 176), P(-70 + ch, 150), P(-64, 80), P(-84, -10)], true, 6);
  part(p, head, c.base, L, 150);
  if (c.spots === 2) p.clip(head, () => { p.g.fillStyle = c.patch!; p.path(spline([P(-30, -110), P(30, -110), P(40, 40), P(0, 110), P(-40, 40)], true, 5), true); p.g.fill(); });
  if (c.spots === 1) p.clip(head, () => { p.g.fillStyle = c.patch!; p.path(spline([P(10, -120), P(90, -110), P(90, 20), P(40, -10)], true, 5), true); p.g.fill(); });
  p.poly(head, null, 11);
  const muz = spline([P(-64 + ch, 96), P(0 + ch, 84), P(64 + ch, 96), P(74 + ch, 150), P(0 + ch, 184), P(-74 + ch, 150)], true, 6);
  p.poly(muz, c.muzzle, 10);
  for (const s of [-1, 1]) { const n = P(s * 30 + ch, 140); p.ell(n[0], n[1], 12, 17, mul(c.muzzle, [0.55, 0.4, 0.45]), 0, 0, 360, s * 20); }
  const m = P(ch, 168); p.stroke([[m[0] - 28, m[1]], [m[0], m[1] + 4], [m[0] + 28, m[1]]], 5);
  // eyes: big, with heavy lids for the bored look
  for (const s of [-1, 1]) {
    const e = P(s * 44, -20);
    p.ell(e[0], e[1], 24, 26, "#ffffff", 7);
    const lid = face === "blink" || (o.blink ?? 0) > 0.5 ? 1 : face === "bored" || face === "chew" ? 0.55 : face === "sleepy" ? 0.75 : 0;
    const big = face === "shock" ? 1.25 : 1;
    if (lid < 0.99) { p.ell(e[0] + 4 * s * 0, e[1] + 6, 13 * big, 14 * big, "#1a1218", 0); p.dot(e[0] - 4, e[1] + 1, 4, "#ffffff"); }
    if (lid > 0.01) {
      const ly = e[1] - 26 + 52 * lid;
      p.clip(ellP(e[0], e[1], 24, 26), () => { p.g.fillStyle = mul(c.spots === 2 ? c.patch! : c.base, [0.92, 0.9, 0.92]); p.g.fillRect(e[0] - 30, e[1] - 30, 60, ly - (e[1] - 30)); });
      p.stroke([[e[0] - 24, ly], [e[0] + 24, ly]], 6);
    }
    p.ell(e[0], e[1], 24, 26, null, 7);
  }
};

// ---------------- the cow from the side (facing screen-right) ----------------
export const SIDE_W = 1200, SIDE_H = 900, SIDE_SOLE = 880;
export type SideCowOpts = { coat: number; eyes: PaintEyes; graze?: number; chew?: number; tail?: number; face?: CowFace; light?: number; seed?: number; breath?: number; step?: number };
export const cowSide = (p: Pen, o: SideCowOpts) => {
  const c = COATS[o.coat] ?? COATS[0], L = o.light ?? rad(-120), seed = o.seed ?? 1, g = Math.max(0, Math.min(1, o.graze ?? 0)), br = (o.breath ?? 0) * 5;
  p.ol = 11;
  const base = c.base, far = mul(base, [0.72, 0.68, 0.76]);
  const st = o.step ?? 0;
  const leg = (x: number, col: string, k: number) => {
    const dx = 14 * Math.sin(st * Math.PI * 2 + k);
    const pts = spline([[x - 44, 600], [x + 44, 600], [x + 34, 700], [x + 24 + dx, 836], [x - 24 + dx, 836], [x - 30, 712]], true, 5);
    part(p, pts, col, L, 90, 10);
    p.poly([[x - 30 + dx, 830], [x + 30 + dx, 830], [x + 34 + dx, 880], [x - 32 + dx, 880]], c.hoof, 9);
  };
  // far legs first
  leg(360, far, 1.6); leg(820, far, 0.4);
  // the tail at the back
  const sw = o.tail ?? 0, tl = spline([[262, 410], [236 - 30 * sw, 520], [228 - 50 * sw, 660], [226 - 60 * sw, 760]], false, 10);
  p.line(tl, base, 18);
  const tip = tl[tl.length - 1];
  p.poly(spline([[tip[0] - 20, tip[1] - 10], [tip[0] + 20, tip[1] - 10], [tip[0] + 22, tip[1] + 40], [tip[0], tip[1] + 74], [tip[0] - 22, tip[1] + 40]], true, 3), c.tuft, 9);
  // the barrel
  const body = spline([[262, 420], [330, 330], [520, 318 - br], [760, 330], [870, 372], [900, 470], [860, 600], [700, 660 + br], [450, 664 + br], [300, 620], [250, 520]], true, 8);
  part(p, body, base, L, 320);
  patches(p, body, c, seed + 41, [260, 320, 900, 660]);
  p.clip(body, () => { const gg = p.g, gr = gg.createLinearGradient(0, 320, 0, 670); gr.addColorStop(0, "rgba(255,250,235,0.2)"); gr.addColorStop(0.5, "rgba(255,250,235,0)"); gr.addColorStop(1, "rgba(40,20,40,0.16)"); gg.fillStyle = gr; gg.fillRect(240, 300, 680, 380); });
  p.poly(body, null, 12);
  p.stroke(spline([[300, 470], [350, 420], [420, 400]], false, 6), 5, mul(base, [0.6, 0.55, 0.62]));
  // a painted eye seen edge-on at the back of the rump (the good one reads as an eye even from the side)
  if (o.eyes !== "none") {
    const ex = 282, ey = 470;
    p.clip(body, () => { p.ell(ex + 6, ey, 30, 60, o.eyes === "wink" ? base : "#fbf8f0", 9); if (o.eyes !== "wink") p.ell(ex + 2 + (o.eyes === "cross" ? 14 : 0), ey + 4, 16, 30, "#141018", 0); });
  }
  // near legs
  leg(420, base, 0); leg(780, base, 2.2);
  // the neck and head: up, or down in the grass
  const hx = 1000 + 20 * g, hy = 420 + 300 * g, a = rad(18 + 52 * g);
  const neck = spline([[820, 360], [hx - 40, hy - 80], [hx + 10, hy - 30], [hx - 50, hy + 70], [840, 560]], true, 6);
  part(p, neck, base, L, 170);
  p.poly(neck, null, 11);
  const P = (x: number, y: number): P2 => [hx + x * Math.cos(a) - y * Math.sin(a), hy + x * Math.sin(a) + y * Math.cos(a)];
  const ch = Math.sin((o.chew ?? 0) * Math.PI * 2) * 6;
  // ear and horn
  p.poly(spline([P(-60, -70), P(-130, -100), P(-140, -78), P(-70, -44)], true, 4), base, 9);
  p.poly(spline([P(-20, -88), P(-10, -140), P(10, -150), P(4, -128), P(0, -86)], true, 3), c.horn, 8);
  const head = spline([P(-70, -90), P(10, -98), P(70, -60), P(130, 40), P(150 + ch, 110), P(100 + ch, 150), P(30, 120), P(-60, 40)], true, 6);
  part(p, head, base, L, 140);
  if (c.spots === 2) p.clip(head, () => { p.g.fillStyle = c.patch!; p.path(spline([P(-10, -100), P(50, -80), P(140, 80), P(110, 120)], true, 5), true); p.g.fill(); });
  p.poly(head, null, 11);
  p.poly(spline([P(96 + ch, 60), P(150 + ch, 92), P(150 + ch, 132), P(100 + ch, 156), P(80 + ch, 110)], true, 4), c.muzzle, 9);
  { const n = P(132 + ch, 100); p.ell(n[0], n[1], 9, 13, mul(c.muzzle, [0.55, 0.4, 0.45]), 0); }
  // the eye
  const e = P(10, -30), face = o.face ?? "bored";
  p.ell(e[0], e[1], 18, 20, "#ffffff", 6);
  if (face !== "blink") { p.ell(e[0] + 4, e[1] + 4, 10, 11, "#1a1218", 0); p.dot(e[0] + 1, e[1] + 1, 3, "#ffffff"); }
  if (face === "bored" || face === "chew" || face === "blink" || face === "sleepy") {
    const lid = face === "blink" ? 1 : face === "sleepy" ? 0.75 : 0.5, ly = e[1] - 20 + 40 * lid;
    p.clip(ellP(e[0], e[1], 18, 20), () => { p.g.fillStyle = mul(base, [0.92, 0.9, 0.92]); p.g.fillRect(e[0] - 24, e[1] - 24, 48, ly - (e[1] - 24)); });
    p.stroke([[e[0] - 18, ly], [e[0] + 18, ly]], 5);
  }
  p.ell(e[0], e[1], 18, 20, null, 6);
};

// ---------------- the lion ----------------
export const LION = { fur: "#e0a656", belly: "#f4d6a0", mane: "#a8582a", maneDark: "#7a3c1c", nose: "#5a2e2a", tuft: "#6a3418" };
/** night silhouette: everything in one deep navy, only the eyes glow */
const SIL = "#121834";
const fillOf = (col: string, sil: boolean) => (sil ? SIL : col);

/** the lion stalking, low to the ground, facing screen-right; 1300 x 700, ground at 680. phase = creep cycle, sil =
 *  silhouette (night: no colours, glowing eyes), freeze = 0..1 stops mid-step with the head raised, back = backing off */
export const LS_W = 1300, LS_H = 700, LS_SOLE = 680;
export const lionStalk = (p: Pen, o: { phase?: number; sil?: boolean; freeze?: number; light?: number; tail?: number; eyes?: "open" | "glow" | "wide" }) => {
  const sil = !!o.sil, L = o.light ?? rad(-120), ph = (o.phase ?? 0) * Math.PI * 2, fz = o.freeze ?? 0;
  p.ol = sil ? 6 : 11;
  const fur = fillOf(LION.fur, sil), mane = fillOf(LION.mane, sil);
  const legs = (xs: number[], col: string, off: number) => xs.forEach((x, i) => {
    const k = Math.sin(ph + off + i * Math.PI) * (1 - fz), lift = Math.max(0, k) * 26, dx = 40 * k;
    const knee: P2 = [x + 30 + dx * 0.5, 600 - lift * 0.5], foot: P2 = [x + 20 + dx, 674 - lift];
    p.line([[x, 460], knee, foot], col, 70, true);
    p.ell(foot[0] + 18, foot[1] - 4, 44, 20, col, sil ? 6 : 9);
  });
  // far legs
  legs([440, 860], sil ? SIL : mul(LION.fur, [0.72, 0.66, 0.72]), 1.3);
  // the tail: long and low, the tip twitching
  const tw = Math.sin(ph * 1.7) * 30 + (o.tail ?? 0) * 40;
  const tail = spline([[330, 430], [230, 470], [140, 500 + tw * 0.3], [70, 470 + tw]], false, 10);
  p.line(tail, fur, 22, true);
  const tt = tail[tail.length - 1];
  p.poly(spline([[tt[0] + 10, tt[1] - 16], [tt[0] - 30, tt[1] - 26], [tt[0] - 52, tt[1]], [tt[0] - 30, tt[1] + 24], [tt[0] + 8, tt[1] + 16]], true, 3), fillOf(LION.tuft, sil), 8);
  // the body: shoulders high at the front, the belly slung low
  const lift = 30 * fz;
  const body = spline([[320, 420], [420, 368], [640, 380], [830, 330 - lift], [930, 380 - lift], [940, 470], [860, 540], [620, 560], [420, 540], [330, 500]], true, 8);
  if (sil) p.poly(body, SIL, 6); else { part(p, body, fur, L, 340); p.clip(body, () => { p.g.fillStyle = LION.belly; p.path(spline([[420, 530], [620, 520], [860, 520], [860, 560], [420, 560]], true, 4), true); p.g.fill(); }); p.poly(body, null, 12); }
  // near legs
  legs([400, 820], fur, 0);
  // the head, low and forward, inside the mane
  const hx = 1040, hy = 420 - 40 * fz;
  const maneP: P2[] = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = (i % 2 ? 150 : 128) * (1 + 0.06 * hh(i, 4)); maneP.push([hx - 40 + r * Math.cos(a) * 0.95, hy + r * Math.sin(a)]); }
  const mp = spline(maneP, true, 3);
  if (sil) p.poly(mp, SIL, 6); else { part(p, mp, mane, L, 160); p.poly(mp, null, 11); }
  const head = spline([[hx - 60, hy - 76], [hx + 40, hy - 70], [hx + 120, hy - 10], [hx + 140, hy + 40], [hx + 110, hy + 82], [hx + 20, hy + 90], [hx - 60, hy + 50]], true, 6);
  if (sil) p.poly(head, SIL, 6); else { part(p, head, fur, L, 120); p.poly(head, null, 11); }
  if (!sil) {
    p.poly(spline([[hx + 60, hy + 26], [hx + 140, hy + 30], [hx + 132, hy + 80], [hx + 70, hy + 86]], true, 4), LION.belly, 8);
    p.poly([[hx + 126, hy + 12], [hx + 148, hy + 20], [hx + 136, hy + 40]], LION.nose, 6);
    p.ell(hx - 30, hy - 74, 26, 30, fur, 9);
  }
  // the eye: a glowing slit at night, a fierce eye by day
  const ex = hx + 54, ey = hy - 22, eyes = o.eyes ?? (sil ? "glow" : "open");
  if (eyes === "glow") glowEye(p, ex, ey, 26);
  else {
    const big = eyes === "wide" ? 1.3 : 1;
    p.ell(ex, ey, 24 * big, 16 * big, "#ffd84a", 7);
    p.ell(ex + 6, ey, 7, 13 * big, "#1a1218", 0);
    p.stroke([[ex - 30, ey - 26], [ex + 26, ey - 18]], 9);
  }
};
/** one glowing yellow eye with its halo (night) */
export const glowEye = (p: Pen, x: number, y: number, r: number, k = 1) => {
  const g = p.g, gr = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
  gr.addColorStop(0, `rgba(255,236,120,${(0.75 * k).toFixed(3)})`); gr.addColorStop(0.35, `rgba(255,214,70,${(0.32 * k).toFixed(3)})`); gr.addColorStop(1, "rgba(255,200,60,0)");
  g.fillStyle = gr; g.fillRect(x - r * 3.3, y - r * 3.3, r * 6.6, r * 6.6);
  p.ell(x, y, r, r * 0.66 * Math.max(0.08, k), "#fff27a", 0);
  if (k > 0.3) p.ell(x, y, r * 0.22, r * 0.56 * k, "#2a1a10", 0);
};
/** two glowing eyes in the dark grass (the "something"), 400 x 200; blink 0..1, k = brightness. Small soft glow, almond
 *  shapes with slit pupils, and grass blades drawn across them (night = blue-grey blades, day = golden) so they sit IN the
 *  grass instead of floating on top of it */
export const glowEyes = (p: Pen, blink = 0, k = 1, gap = 100, night = true, sway = 0) => {
  const o = Math.max(0.06, 1 - blink), g = p.g;
  // by day: the shadow down between the stems where it hides (soft and ragged, no box)
  if (!night) { for (let i = 0; i < 7; i++) { const x = 200 + (i - 3) * 34, y = 110 + 10 * Math.sin(i * 2.1), r = 46 + 14 * hh(i, 9), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(40,30,12,0.42)"); gr.addColorStop(1, "rgba(40,30,12,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.fill(); } }
  for (const s of [-1, 1]) {
    const x = 200 + s * gap / 2, y = 104;
    const gr = g.createRadialGradient(x, y, 0, x, y, 46); gr.addColorStop(0, `rgba(255,226,110,${(0.35 * k).toFixed(3)})`); gr.addColorStop(1, "rgba(255,220,90,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 46, 30, 0, 0, 7); g.fill();
    const h = 13 * o, w = 22;
    g.fillStyle = `rgba(255,${Math.round(214 + 30 * k)},${Math.round(80 + 40 * k)},${Math.min(1, 0.4 + 0.6 * k).toFixed(3)})`;
    g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - 2 * h * s * 0 - 2 * h, x + w, y + (s > 0 ? -3 : 3)); g.quadraticCurveTo(x, y + 2 * h, x - w, y); g.fill();
    if (o > 0.3) { g.fillStyle = "rgba(30,18,8,0.9)"; g.beginPath(); g.ellipse(x + 2 * s, y, 3, h * 0.85, 0, 0, 7); g.fill(); }
  }
  // blades across the eyes
  for (let i = 0; i < 11; i++) {
    const x0 = 40 + 320 * hh(i, 5), lean = (hh(i, 6) - 0.5) * 50 + sway * 12, w = 5 + 4 * hh(i, 7);
    g.fillStyle = night ? (i % 2 ? "#24304e" : "#2e3c5c") : (i % 2 ? "#b8983e" : "#d0b05a");
    g.beginPath(); g.moveTo(x0 - w, 200); g.quadraticCurveTo(x0 + lean * 0.3, 110, x0 + lean, 30 + 40 * hh(i, 8)); g.quadraticCurveTo(x0 + lean * 0.3 + w * 0.5, 110, x0 + w, 200); g.fill();
  }
};

/** a lion's face, front on (the sitting and lying lions); s = scale, tilt (rad), expr */
export type LionExpr = "confused" | "smug" | "lazy" | "shock" | "lick" | "fierce" | "sly";
const lionFace = (p: Pen, cx: number, cy: number, s: number, expr: LionExpr, tilt: number, blink: number, look = 0) => {
  const P = (x: number, y: number): P2 => [cx + (x * Math.cos(tilt) - y * Math.sin(tilt)) * s, cy + (x * Math.sin(tilt) + y * Math.cos(tilt)) * s];
  // mane: a big lumpy ring, two tones
  const outer: P2[] = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = (i % 2 ? 232 : 200) * (1 + 0.05 * hh(i, 2)); outer.push(P(r * Math.cos(a), 10 + r * Math.sin(a))); }
  p.poly(spline(outer, true, 3), LION.mane, 12 * s);
  const inner: P2[] = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = (i % 2 ? 176 : 156); inner.push(P(r * Math.cos(a), 14 + r * Math.sin(a))); }
  p.poly(spline(inner, true, 3), LION.maneDark, 0);
  // ears
  for (const sx of [-1, 1]) { p.ell(...P(sx * 104, -110), 38 * s, 34 * s, LION.fur, 10 * s); p.ell(...P(sx * 104, -106), 20 * s, 18 * s, "#c8804a", 0); }
  // face
  const face = spline([P(-118, -96), P(0, -122), P(118, -96), P(132, 10), P(96, 108), P(0, 136), P(-96, 108), P(-132, 10)], true, 6);
  p.poly(face, LION.fur, 11 * s);
  p.clip(face, () => { const g = p.g, c = P(0, -40), gr = g.createRadialGradient(c[0], c[1], 10 * s, c[0], c[1], 170 * s); gr.addColorStop(0, "rgba(255,240,200,0.35)"); gr.addColorStop(1, "rgba(120,60,20,0.18)"); g.fillStyle = gr; g.fillRect(cx - 200 * s, cy - 200 * s, 400 * s, 400 * s); });
  p.poly(face, null, 11 * s);
  // muzzle
  const mz = spline([P(-74, 30), P(0, 14), P(74, 30), P(82, 86), P(0, 124), P(-82, 86)], true, 6);
  p.poly(mz, LION.belly, 9 * s);
  p.poly(spline([P(-30, 18), P(30, 18), P(0, 54)], true, 3), LION.nose, 7 * s);
  p.stroke([P(0, 54), P(0, 76)], 6 * s);
  // mouth by expression
  if (expr === "smug" || expr === "sly") p.stroke(spline([P(-48, 80), P(-10, 90), P(30, 84), P(58, 66)], false, 6), 7 * s);
  else if (expr === "confused") p.stroke(spline([P(-46, 92), P(-20, 82), P(8, 94), P(36, 82), P(56, 90)], false, 6), 7 * s);
  else if (expr === "shock") p.ell(...P(0, 96), 22 * s, 26 * s, "#5a1a1a", 7 * s);
  else if (expr === "lick") { p.stroke(spline([P(-44, 82), P(0, 92), P(44, 82)], false, 6), 7 * s); p.poly(spline([P(-16, 88), P(16, 88), P(14, 124), P(0, 134), P(-14, 124)], true, 3), "#e8607a", 6 * s); }
  else if (expr === "lazy") p.stroke(spline([P(-40, 86), P(0, 94), P(40, 86)], false, 6), 7 * s);
  else p.stroke(spline([P(-46, 92), P(0, 80), P(46, 92)], false, 6), 7 * s);
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) p.dot(...P(sx * (36 + 16 * k), 56 + 10 * (k % 2)), 4 * s, "#7a4a2a");
  // eyes and brows
  for (const sx of [-1, 1]) {
    const e = P(sx * 52, -26);
    const big = expr === "confused" ? (sx < 0 ? 1.25 : 0.9) : expr === "shock" ? 1.3 : 1;
    const lid = Math.max(blink, expr === "lazy" ? 0.55 : expr === "smug" || expr === "sly" ? 0.4 : 0);
    p.ell(e[0], e[1], 30 * s * big, 30 * s * big, "#fff6d8", 8 * s);
    if (lid < 0.98) { p.ell(e[0] + look * 10 * s, e[1] + 4 * s, 15 * s * big, 17 * s * big, "#2a1a10", 0); p.dot(e[0] + look * 10 * s - 5 * s, e[1] - 3 * s, 5 * s, "#ffffff"); }
    if (lid > 0.02) p.clip(ellP(e[0], e[1], 30 * s * big, 30 * s * big), () => { p.g.fillStyle = LION.fur; p.g.fillRect(e[0] - 40 * s, e[1] - 34 * s * big, 80 * s, 64 * s * big * lid); });
    p.ell(e[0], e[1], 30 * s * big, 30 * s * big, null, 8 * s);
    const by = expr === "confused" ? (sx < 0 ? -92 : -58) : expr === "fierce" ? -54 : expr === "shock" ? -96 : -72;
    const inner2 = expr === "fierce" ? 16 : expr === "confused" && sx > 0 ? 10 : 0;
    p.stroke([P(sx * 24, by + inner2), P(sx * 80, by - (expr === "confused" && sx < 0 ? 14 : 0))], 12 * s, LION.maneDark);
  }
};
/** the lion sitting, front on, 900 x 1100, ground 1080: expr, head tilt (rad), tail flick */
export const LF_W = 900, LF_H = 1100, LF_SOLE = 1080;
export const lionSit = (p: Pen, o: { expr?: LionExpr; tilt?: number; blink?: number; tail?: number; light?: number; look?: number; breath?: number }) => {
  const L = o.light ?? rad(-120), br = (o.breath ?? 0) * 6;
  p.ol = 12;
  // haunches either side
  for (const s of [-1, 1]) { const h = ellP(450 + s * 190, 900, 150, 170); part(p, h, LION.fur, L, 170); p.poly(h, null, 12); p.ell(450 + s * 250, 1050, 70, 30, LION.fur, 10); }
  // the tail curled round the front
  const tw = (o.tail ?? 0) * 40;
  p.line(spline([[640, 1020], [560, 1066], [380, 1070], [260 + tw, 1040 - Math.abs(tw) * 0.4]], false, 10), LION.fur, 24, true);
  p.poly(spline([[290 + tw, 1010], [230 + tw, 1000], [210 + tw, 1040], [240 + tw, 1068], [282 + tw, 1052]], true, 3), LION.tuft, 8);
  // chest and front legs
  const chest = spline([[300, 560], [450, 520 - br], [600, 560], [640, 760], [600, 960], [300, 960], [260, 760]], true, 8);
  part(p, chest, LION.fur, L, 280);
  p.clip(chest, () => { p.g.fillStyle = LION.belly; p.path(spline([[380, 600], [520, 600], [540, 800], [450, 900], [360, 800]], true, 5), true); p.g.fill(); });
  p.poly(chest, null, 12);
  for (const s of [-1, 1]) { const x = 450 + s * 78; part(p, spline([[x - 50, 700], [x + 50, 700], [x + 46, 860], [x + 40, 1030], [x - 40, 1030], [x - 46, 860]], true, 5), LION.fur, L, 100, 11); p.ell(x + s * 6, 1046, 64, 34, LION.fur, 10); for (const k of [-1, 0, 1]) p.stroke([[x + s * 6 + k * 20, 1036], [x + s * 6 + k * 20, 1066]], 4); }
  lionFace(p, 450, 380, 1, o.expr ?? "confused", o.tilt ?? 0, o.blink ?? 0, o.look ?? 0);
};
/** the lion lying in the grass, head up and front on, 1400 x 760, ground 740; lick 0..1 raises a paw to the mouth */
export const LL_W = 1400, LL_H = 760, LL_SOLE = 740;
export const lionLie = (p: Pen, o: { expr?: LionExpr; tilt?: number; blink?: number; tail?: number; light?: number; lick?: number; look?: number; breath?: number }) => {
  const L = o.light ?? rad(-120), br = (o.breath ?? 0) * 6, lk = o.lick ?? 0;
  p.ol = 12;
  const tw = (o.tail ?? 0) * 40;
  p.line(spline([[300, 620], [180, 600], [110, 560 + tw * 0.4], [70, 600 + tw]], false, 10), LION.fur, 24, true);
  p.poly(spline([[90, 590 + tw], [40, 576 + tw], [24, 616 + tw], [56, 642 + tw], [92, 626 + tw]], true, 3), LION.tuft, 8);
  const body = spline([[260, 640], [360, 470 - br], [700, 440 - br], [960, 480], [1040, 640], [900, 730], [400, 730]], true, 8);
  part(p, body, LION.fur, L, 420);
  p.poly(body, null, 12);
  p.stroke(spline([[420, 620], [520, 560], [640, 620]], false, 6), 6, mul(LION.fur, [0.7, 0.62, 0.66]));
  // front paws on the ground, one lifted to the mouth to lick
  // the far front leg stretched out on the ground
  p.line([[900, 690], [1100, 712]], mul(LION.fur, [0.86, 0.8, 0.84]), 64, true);
  p.ell(1150, 716, 70, 30, mul(LION.fur, [0.86, 0.8, 0.84]), 10);
  lionFace(p, 1040, 380, 0.92, o.expr ?? "lazy", o.tilt ?? 0, o.blink ?? 0, o.look ?? 0);
  // the near front leg: flat on the ground, or raised so the paw is at the mouth (licking)
  const pawY = 712 - 250 * lk, pawX = 1180 - 90 * lk;
  p.line([[930, 640], [1010 + 30 * lk, 690 - 160 * lk], [pawX, pawY]], LION.fur, 70, true);
  p.ell(pawX + 20, pawY, 66, 34, LION.fur, 10, 0, 360, -20 * lk);
  for (const k of [-1, 0, 1]) p.stroke([[pawX + 60, pawY + k * 14], [pawX + 82, pawY + k * 14]], 4);
};

// ---------------- top-down icons for the explainer card ----------------
/** a cow from above, nose up (toward -y), 300 x 520 around (0, 0) */
export const cowTop = (p: Pen, cx: number, cy: number, s: number, coat: number, eyes: boolean) => {
  const c = COATS[coat] ?? COATS[0], P = (x: number, y: number): P2 => [cx + x * s, cy + y * s];
  const body = spline([P(-90, -150), P(0, -176), P(90, -150), P(104, 40), P(96, 170), P(0, 196), P(-96, 170), P(-104, 40)], true, 6);
  p.poly(body, c.base, 10);
  patches(p, body, c, 77, [cx - 100 * s, cy - 180 * s, cx + 100 * s, cy + 200 * s]);
  p.poly(body, null, 10);
  p.poly(spline([P(-46, -170), P(46, -170), P(40, -270), P(0, -290), P(-40, -270)], true, 4), c.base, 10);
  p.poly(spline([P(-30, -270), P(30, -270), P(26, -300), P(0, -310), P(-26, -300)], true, 3), c.muzzle, 8);
  for (const sx of [-1, 1]) p.ell(...P(sx * 64, -214), 34 * s, 14 * s, c.base, 8);
  p.line([P(0, 190), P(6, 260)], c.base, 12 * s, true);
  if (eyes) for (const sx of [-1, 1]) { p.ell(...P(sx * 44, 150), 22 * s, 18 * s, "#fbf8f0", 6); p.dot(...P(sx * 44, 156), 9 * s, "#141018"); }
};
/** a lion from above, crouched, nose toward angle a (rad, 0 = screen up), around (cx, cy) */
export const lionTop = (p: Pen, cx: number, cy: number, s: number, a: number) => {
  const P = (x: number, y: number): P2 => [cx + (x * Math.cos(a) - y * Math.sin(a)) * s, cy + (x * Math.sin(a) + y * Math.cos(a)) * s];
  p.line([P(0, 150), P(30, 240), P(10, 300)], LION.fur, 14 * s, true);
  p.ell(...P(10, 304), 16 * s, 16 * s, LION.tuft, 6);
  for (const [x, y] of [[-70, -60], [70, -60], [-70, 110], [70, 110]]) p.ell(...P(x, y), 26 * s, 34 * s, LION.fur, 8);
  p.poly(spline([P(-70, -90), P(0, -110), P(70, -90), P(76, 90), P(0, 160), P(-76, 90)], true, 6), LION.fur, 10);
  const m: P2[] = []; for (let i = 0; i < 18; i++) { const t = (i / 18) * Math.PI * 2, r = (i % 2 ? 96 : 80) * s; m.push([P(0, -150)[0] + r * Math.cos(t), P(0, -150)[1] + r * Math.sin(t)]); }
  p.poly(spline(m, true, 3), LION.mane, 10);
  p.ell(...P(0, -160), 50 * s, 56 * s, LION.fur, 9);
  p.poly(spline([P(-16, -206), P(16, -206), P(0, -222)], true, 2), LION.nose, 4);
};
export { mix };

/** the "something" at night: a low dark hump moving through the grass, no legs or tail to read, two glowing eyes at the
 *  front, grass blades across its bottom; 900 x 500, ground 490. phase rocks it as it creeps, k = eye brightness */
export const TH_W = 900, TH_H = 500, TH_SOLE = 490;
export const shadowThing = (p: Pen, o: { phase?: number; k?: number; blink?: number; eyesOnly?: boolean }) => {
  const ph = (o.phase ?? 0) * Math.PI * 2, bob = 8 * Math.sin(ph * 2), k = o.k ?? 1;
  if (!o.eyesOnly) {
    const hump: P2[] = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, x = 120 + 640 * t, y = 470 - (190 + 60 * Math.sin(Math.PI * t * 0.9 + 0.3)) * Math.sin(Math.PI * t) ** 0.7 + bob * Math.sin(Math.PI * t); hump.push([x, y + 12 * hh(i, 3)]); }
    hump.push([780, 500], [100, 500]);
    const g = p.g, gr = g.createLinearGradient(0, 220, 0, 500); gr.addColorStop(0, "#0e1430"); gr.addColorStop(1, "#141c40");
    p.path(spline(hump, true, 3), true); g.fillStyle = gr; g.fill();
    // grass blades in front of it
    for (let i = 0; i < 46; i++) { const x = 90 + 720 * hh(i, 7), L = 80 + 120 * hh(i, 8), lean = (hh(i, 9) - 0.5) * 40 + 10 * Math.sin(ph + i);
      p.g.fillStyle = i % 3 ? "#2a3a5a" : "#3a4a6a"; p.path([[x - 8, 500], [x + lean, 500 - L], [x + 8, 500]], true); p.g.fill(); }
  }
  for (const s of [-1, 1]) glowEye(p, 690 + s * 44, 330 + bob * 0.6, 22, k * Math.max(0.06, 1 - (o.blink ?? 0)));
};
