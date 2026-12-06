// The channel mascot (skill/MASCOT.md): an ORIGINAL masked, caped hero for Krrish Clips, working name "KC".
// Plain Canvas2D, no three.js and no per-short toon.ts, so every short can drop him in as a card:
//   import { drawMascot, MASCOT_BOX } from "../../shared/mascot";
//   { key: `KC|${pose}|${expr}`, draw: (p) => drawMascot(p.g, { pose: "wave", expr: "grin" }), ... }
// Design box: 600 x 1000 units, feet at y = 975, centre x = 300 (the same frame as toon.ts bodyFront), so his card
// uses the same size/scale as the other people (1000 units = 2.16 m at SU). He is drawn about 1.9 m tall.
// Look (never change without the owner): teal suit, orange flared cape with yellow lining, a YELLOW rounded visor mask
// with tied tails (not a black half-mask), orange gloves and boots, white chest disc with a stroked "KC", black spiky
// hair, and his signature clay chai cup (kulhad). Nothing is taken from any film character.

export type MascotPose = "hero" | "wave" | "point" | "sip" | "peek";
export type MascotExpr = "grin" | "smug" | "shock" | "laugh" | "wink";
export type MascotOpts = {
  pose?: MascotPose;
  expr?: MascotExpr;
  /** pupils: -1 look left .. 1 look right (0 = at the camera) */
  look?: number;
  /** 1 = facing right (mirror the drawing) */
  flip?: boolean;
  /** carry the chai cup in the free hand (hero/wave/point) */
  cup?: boolean;
  /** cape flutter phase 0..1 (animate it with the frame) */
  wind?: number;
  /** outline width in design units (toon.ts Pen uses 12) */
  ol?: number;
};
export const MASCOT_BOX = { w: 600, h: 1000, sole: 975 } as const;

export const KC = {
  ink: "#241726",
  skin: "#f5c9a0",
  skinShade: "#e2ad82",
  hair: "#1d1a22",
  suit: "#1fa39a",
  suitShade: "#178178",
  cape: "#ff7a1a",
  capeShade: "#e0600c",
  lining: "#ffc93c",
  mask: "#ffd23f",
  maskShade: "#f0b520",
  glove: "#ff7a1a",
  belt: "#ffd23f",
  disc: "#fffaf0",
  letter: "#178178",
  cup: "#b5653a",
  cupRim: "#d98a5a",
  chai: "#c98b52",
  white: "#ffffff",
  mouth: "#7a2232",
  tongue: "#ff8a8a",
} as const;

type P = [number, number];
type G = CanvasRenderingContext2D;

const shape = (g: G, pts: P[], fill: string | null, ol: number, close = true) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  if (close) g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) { g.lineWidth = ol; g.strokeStyle = KC.ink; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
};
const ell = (g: G, x: number, y: number, rx: number, ry: number, fill: string | null, ol: number, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) { g.lineWidth = ol; g.strokeStyle = KC.ink; g.stroke(); }
};
/** quadratic-smoothed closed blob through points */
const blob = (g: G, pts: P[], fill: string, ol: number) => {
  g.beginPath();
  const n = pts.length, mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let m = mid(pts[n - 1], pts[0]);
  g.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) { const q = mid(pts[i], pts[(i + 1) % n]); g.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); }
  g.closePath();
  g.fillStyle = fill; g.fill();
  if (ol) { g.lineWidth = ol; g.strokeStyle = KC.ink; g.lineJoin = "round"; g.stroke(); }
};
/** inked limb: ink under-stroke, colour over-stroke */
const limb = (g: G, pts: P[], col: string, w: number, ol: number) => {
  g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = KC.ink; g.lineWidth = w + 2 * ol * 0.9; g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
};
const line = (g: G, pts: P[], w: number, col: string = KC.ink) => {
  g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
};

const glove = (g: G, x: number, y: number, ol: number, open = false, pointTo: P | null = null) => {
  if (pointTo) {
    const a = Math.atan2(pointTo[1] - y, pointTo[0] - x);
    limb(g, [[x, y], [x + Math.cos(a) * 42, y + Math.sin(a) * 42]], KC.glove, 16, ol);
  }
  if (open) for (let i = -2; i <= 1; i++) limb(g, [[x, y], [x + i * 13 + 6, y - 40]], KC.glove, 13, ol);
  ell(g, x, y, 31, 29, KC.glove, ol);
  if (open) limb(g, [[x + 22, y + 4], [x + 42, y - 14]], KC.glove, 13, ol);
};

const kulhad = (g: G, x: number, y: number, ol: number, wind: number) => {
  // clay cup, wider at the top, with chai and a steam curl
  shape(g, [[x - 30, y - 34], [x + 30, y - 34], [x + 22, y + 30], [x - 22, y + 30]], KC.cup, ol);
  ell(g, x, y - 34, 30, 9, KC.chai, ol * 0.8);
  line(g, [[x - 18, y - 4], [x + 18, y - 4]], 4, KC.cupRim);
  const s = Math.sin(wind * Math.PI * 2) * 6;
  g.globalAlpha = 0.85;
  line(g, [[x - 8, y - 48], [x - 18 + s, y - 70], [x - 4 + s, y - 92], [x - 14, y - 116]], 7, KC.white);
  line(g, [[x + 12, y - 50], [x + 4 - s, y - 72], [x + 16 - s, y - 94]], 6, KC.white);
  g.globalAlpha = 1;
};

const head = (g: G, cx: number, cy: number, expr: MascotExpr, look: number, ol: number, wind: number) => {
  // hair back (spiky tuft)
  blob(g, [[cx - 96, cy - 30], [cx - 104, cy - 92], [cx - 60, cy - 128], [cx - 40, cy - 160], [cx - 4, cy - 132], [cx + 20, cy - 172],
    [cx + 44, cy - 128], [cx + 92, cy - 140], [cx + 84, cy - 96], [cx + 104, cy - 40]], KC.hair, ol);
  // ears + face
  ell(g, cx - 98, cy + 8, 18, 26, KC.skin, ol);
  ell(g, cx + 98, cy + 8, 18, 26, KC.skin, ol);
  blob(g, [[cx - 96, cy - 60], [cx - 100, cy + 40], [cx - 60, cy + 104], [cx, cy + 118], [cx + 60, cy + 104], [cx + 100, cy + 40], [cx + 96, cy - 60],
    [cx + 40, cy - 104], [cx - 40, cy - 104]], KC.skin, ol);
  // fringe over the forehead
  blob(g, [[cx - 92, cy - 50], [cx - 70, cy - 96], [cx - 20, cy - 108], [cx + 40, cy - 104], [cx + 86, cy - 70], [cx + 60, cy - 66], [cx + 34, cy - 84],
    [cx + 10, cy - 60], [cx - 20, cy - 82], [cx - 50, cy - 56]], KC.hair, ol);
  // brows (above the mask)
  const bt = expr === "shock" ? -14 : expr === "smug" ? 8 : 0;
  line(g, [[cx - 72, cy - 40 + bt * 0.3], [cx - 24, cy - 48 - bt]], 13);
  line(g, [[cx + 24, cy - 48 - (expr === "smug" ? -6 : bt)], [cx + 72, cy - 40]], 13);
  // mask tails fluttering at the back-right
  const s = Math.sin(wind * Math.PI * 2) * 10;
  shape(g, [[cx + 96, cy - 12], [cx + 150, cy - 34 + s], [cx + 168, cy - 12 + s], [cx + 104, cy + 6]], KC.maskShade, ol);
  shape(g, [[cx + 98, cy + 4], [cx + 158, cy + 14 - s], [cx + 162, cy + 36 - s], [cx + 100, cy + 22]], KC.maskShade, ol);
  // the yellow rounded visor mask
  blob(g, [[cx - 112, cy - 22], [cx - 60, cy - 36], [cx, cy - 28], [cx + 60, cy - 36], [cx + 112, cy - 22], [cx + 114, cy + 26],
    [cx + 60, cy + 42], [cx, cy + 22], [cx - 60, cy + 42], [cx - 114, cy + 26]], KC.mask, ol);
  // eyes
  const ex = 44, ey = cy + 4;
  for (const sd of [-1, 1]) {
    if (expr === "wink" && sd === 1) { line(g, [[cx + ex - 22, ey + 2], [cx + ex, ey - 8], [cx + ex + 22, ey + 2]], 9); continue; }
    if (expr === "laugh") { line(g, [[cx + sd * ex - 22, ey + 6], [cx + sd * ex, ey - 10], [cx + sd * ex + 22, ey + 6]], 9); continue; }
    const big = expr === "shock" ? 1.18 : 1;
    ell(g, cx + sd * ex, ey, 25 * big, 28 * big, KC.white, ol * 0.75);
    const pr = expr === "shock" ? 8 : 11;
    ell(g, cx + sd * ex + look * 10, ey + 3, pr, pr + 1, KC.ink, 0);
    ell(g, cx + sd * ex + look * 10 + 4, ey - 2, 3.5, 3.5, KC.white, 0);
  }
  // nose
  line(g, [[cx + 4, cy + 44], [cx + 12, cy + 58], [cx + 2, cy + 62]], 6, KC.skinShade);
  // mouth
  const my = cy + 82;
  if (expr === "grin" || expr === "wink") {
    shape(g, [[cx - 44, my - 6], [cx + 44, my - 6], [cx + 30, my + 14], [cx, my + 22], [cx - 30, my + 14]], KC.mouth, ol * 0.8);
    shape(g, [[cx - 38, my - 5], [cx + 38, my - 5], [cx + 30, my + 3], [cx - 30, my + 3]], KC.white, 0);
  } else if (expr === "laugh") {
    blob(g, [[cx - 48, my - 10], [cx + 48, my - 10], [cx + 34, my + 26], [cx, my + 36], [cx - 34, my + 26]], KC.mouth, ol * 0.8);
    ell(g, cx, my + 20, 20, 10, KC.tongue, 0);
    shape(g, [[cx - 40, my - 9], [cx + 40, my - 9], [cx + 34, my - 1], [cx - 34, my - 1]], KC.white, 0);
  } else if (expr === "shock") {
    ell(g, cx, my + 6, 18, 24, KC.mouth, ol * 0.8);
  } else {
    // smug: lopsided smirk
    line(g, [[cx - 30, my + 4], [cx + 6, my + 8], [cx + 34, my - 8]], 9);
  }
};

const KC_LETTERS = (g: G, x: number, y: number) => {
  // stroked "KC" (no font needed, so cards look the same everywhere)
  line(g, [[x - 30, y - 22], [x - 30, y + 22]], 10, KC.letter);
  line(g, [[x - 8, y - 22], [x - 28, y], [x - 8, y + 22]], 10, KC.letter);
  g.beginPath(); g.arc(x + 20, y, 20, Math.PI * 0.28, Math.PI * 1.72); g.lineWidth = 10; g.strokeStyle = KC.letter; g.lineCap = "round"; g.stroke();
};

/** draw the mascot into a 600 x 1000 design box (scale the context first if your card is a different size) */
export const drawMascot = (g: G, o: MascotOpts = {}) => {
  const pose = o.pose ?? "hero", expr = o.expr ?? "grin", look = o.look ?? 0, ol = o.ol ?? 12, wind = o.wind ?? 0;
  g.save();
  if (o.flip) { g.translate(MASCOT_BOX.w, 0); g.scale(-1, 1); }
  const cx = 300;

  if (pose === "peek") {
    // head + hands over a ledge at y = 900 (the short supplies the wall/crate); for hidden cameos
    head(g, cx, 790, expr, look, ol, wind);
    glove(g, cx - 120, 900, ol);
    glove(g, cx + 120, 900, ol);
    g.restore();
    return;
  }

  const sh = 384, hip = 640, sole = MASCOT_BOX.sole;
  const sway = Math.sin(wind * Math.PI * 2) * 14;
  // ---- cape (behind everything) ----
  blob(g, [[cx - 92, sh - 14], [cx + 92, sh - 14], [cx + 150 + sway, 640], [cx + 178 + sway, 836], [cx + 120 + sway, 812], [cx + 70 + sway, 846],
    [cx, 818], [cx - 70 + sway, 846], [cx - 120 + sway, 812], [cx - 178 + sway, 836], [cx - 150 + sway, 640]], KC.cape, ol);
  // lining slivers at the flared edges
  shape(g, [[cx - 150 + sway, 650], [cx - 176 + sway, 830], [cx - 150 + sway, 822], [cx - 128 + sway, 660]], KC.lining, 0);
  shape(g, [[cx + 150 + sway, 650], [cx + 176 + sway, 830], [cx + 150 + sway, 822], [cx + 128 + sway, 660]], KC.lining, 0);

  // ---- legs + boots ----
  for (const sd of [-1, 1]) {
    limb(g, [[cx + sd * 40, hip], [cx + sd * 46, 800], [cx + sd * 50, 905]], KC.suit, 58, ol);
    blob(g, [[cx + sd * 18, 880], [cx + sd * 78, 880], [cx + sd * 84, 940], [cx + sd * 108, 952], [cx + sd * 104, sole], [cx + sd * 16, sole], [cx + sd * 14, 930]], KC.glove, ol);
  }

  // ---- arms behind the torso first (the shoulder end is covered by the torso) ----
  const arms: { L: P[]; R: P[]; LH: P; RH: P; Lopen?: boolean; Ropen?: boolean; Rpoint?: P; cupAt?: P } =
    pose === "wave" ? { L: [[cx - 86, sh + 14], [cx - 160, sh - 70], [cx - 150, sh - 176]], LH: [cx - 150, sh - 186], Lopen: true,
                        R: [[cx + 86, sh + 14], [cx + 150, sh + 120], [cx + 122, 614]], RH: [cx + 118, 618] }
    : pose === "point" ? { L: [[cx - 86, sh + 14], [cx - 170, sh + 8], [cx - 236, sh - 6]], LH: [cx - 240, sh - 8], Rpoint: [cx - 330, sh - 12],
                        R: [[cx + 86, sh + 14], [cx + 150, sh + 120], [cx + 122, 614]], RH: [cx + 118, 618] }
    : pose === "sip" ? { L: [[cx - 86, sh + 14], [cx - 172, sh + 84], [cx - 136, sh - 20]], LH: [cx - 134, sh - 24], cupAt: [cx - 136, sh - 60],
                        R: [[cx + 86, sh + 14], [cx + 170, 500], [cx + 96, 600]], RH: [cx + 92, 604] }
    : { L: [[cx - 86, sh + 14], [cx - 170, 500], [cx - 96, 600]], LH: [cx - 92, 604],
        R: [[cx + 86, sh + 14], [cx + 170, 500], [cx + 96, 600]], RH: [cx + 92, 604] };

  // ---- torso ----
  blob(g, [[cx - 96, sh - 6], [cx + 96, sh - 6], [cx + 104, sh + 60], [cx + 78, hip - 40], [cx + 70, hip + 8], [cx - 70, hip + 8], [cx - 78, hip - 40], [cx - 104, sh + 60]], KC.suit, ol);
  // side shade
  shape(g, [[cx + 60, sh + 30], [cx + 96, sh + 60], [cx + 74, hip - 40], [cx + 66, hip]], KC.suitShade, 0);
  // belt + buckle
  shape(g, [[cx - 76, hip - 34], [cx + 76, hip - 34], [cx + 74, hip - 4], [cx - 74, hip - 4]], KC.belt, ol);
  shape(g, [[cx - 18, hip - 40], [cx + 18, hip - 40], [cx + 18, hip + 2], [cx - 18, hip + 2]], KC.maskShade, ol * 0.8);
  // chest disc with KC
  ell(g, cx, 470, 50, 50, KC.disc, ol);
  KC_LETTERS(g, cx - 4, 470);
  // cape clasps at the shoulders
  ell(g, cx - 82, sh + 4, 15, 15, KC.mask, ol * 0.8);
  ell(g, cx + 82, sh + 4, 15, 15, KC.mask, ol * 0.8);

  // ---- arms ----
  limb(g, arms.L, KC.suit, 44, ol);
  limb(g, arms.R, KC.suit, 44, ol);
  glove(g, arms.LH[0], arms.LH[1], ol, !!arms.Lopen, arms.Rpoint ?? null);
  glove(g, arms.RH[0], arms.RH[1], ol, !!arms.Ropen);
  if (arms.cupAt) kulhad(g, arms.cupAt[0], arms.cupAt[1], ol, wind);
  else if (o.cup) kulhad(g, arms.RH[0] + 6, arms.RH[1] - 30, ol, wind);

  // ---- neck + head ----
  limb(g, [[cx, sh - 30], [cx, sh - 4]], KC.skinShade, 46, ol);
  head(g, cx, 232, pose === "sip" && expr === "grin" ? "smug" : expr, look, ol, wind);
  g.restore();
};
