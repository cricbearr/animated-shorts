// CAST KIT: how the recurring cast (king.ts ... president.ts) is drawn on the shared rig (shared/actor/rig/toon) without changing the rig.
// The rig draws the body, face, arms, walk and gestures as for everybody else. While it draws, `dressed` listens on the pen and adds the
// character's own parts at the right depth: head shape, hair, beard, suit, brows, resting mouth. So every pose, gesture, expression and walk
// in skill/CHARACTER_ACTING.md works, and hands stay in front of the suit.
// Hair and clothes are authored ONCE as a function of the angle round the head / chest (0 = his front, + = his left, 180 = the back) and
// turned to the view, so front, 3/4, side, 3/4 rear and rear always agree.
import { Pen, Outfit, FrontOpts, SideOpts, Expr, INK, LOOK, bodyFront, bodySide, headBlob, mix, shade } from "../actor/rig/toon";
import { rimLine } from "../actor/rig/rim";

export type P2 = [number, number];
export type View = { kind: "front" | "side" | "back"; /** body turn, head turn (the rig's units: 1 = three-quarter) */ t: number; q: number; light: number; /** false = empty hands */ hold?: boolean };
/** head or chest frame: centre, half width, half height, unit u (1 % of the head's width) */
export type Frame = { cx: number; cy: number; a: number; b: number; u: number; pts: P2[]; /** degrees the front is turned from the lens */ psi: number; view: View };
type Part = (p: Pen, f: Frame) => void;
export type CastChar = {
  name: string; outfit: Outfit; seed: number;
  /** the face he has when a short gives no expression */
  rest: Expr;
  /** head contour: crown and jaw roundness (2 = round, 3 = square), egg (- = narrower chin), then any change in head units (x, y in -1..1, y down) */
  head: { top?: number; jaw?: number; egg?: number; /** 0 = both sides equal when he turns */ bulge?: number; map?: (x: number, y: number) => P2 };
  /** where he looks when a short gives no `look` (-1..1) */
  look?: number;
  /** size of the eyes, 1 = the rig's */
  eyes?: number;
  /** the hair hides nose and cheek from behind */
  rearHair?: boolean;
  /** torso width, 1 = the rig's */
  torso?: number;
  suit: Part;                       // clipped inside the torso, under the hands
  overTorso?: Part;                 // over the torso's outline, under the hands (a tie that hangs past the hem)
  underTorso?: Part;                // behind the torso, in front of the legs
  behind?: Part;                    // behind the head, over the shoulders
  hair: Part;                       // on the head, under the face
  glass?: Part;                     // over the eyes
  brow: { col: string; w: number; len?: number; lift?: number; /** how far the middle of the brow is raised */ arch?: number };
  /** what he carries: drawn at the hand on his left side (screen-right from the front; the near hand from the side), under the fist. `up` = the hand is
   *  above the shoulder. Left out with { hold: false } */
  held?: (p: Pen, x: number, y: number, u: number, up: boolean, view: View) => void;
  /** shoes of his own in place of the rig's: ankle and toe in canvas units */
  foot?: (p: Pen, ank: P2, toe: P2, u: number, view: View) => void;
  /** on the skirt of a robe / long coat, before its outline: [top right, hem right .. hem left (11 points), top left] */
  hem?: (p: Pen, pts: P2[], u: number, view: View) => void;
  /** replaces the rig's closed mouths: `dash` (neutral, doubt, lips shut while talking) and `smirk` (smile, smug) */
  mouth?: { dash?: (p: Pen, x: number, y: number, u: number, k: number) => void; smirk?: (p: Pen, x: number, y: number, u: number, k: number) => void };
};

const HEAD_A = 134;                 // the rig's "compact" build: the same head and body as Roshan
/** what every member shares: Roshan's proportions, big eyes, black arms and hands, rim highlight */
export const CAST_BASE = { ...LOOK, build: "compact", bigEyes: true, noButtons: true, hat: null } satisfies Partial<Outfit>;
export const CAST_STRIDE = 0.72;    // short legs: the same step as Roshan
export const LIGHT = (-120 * Math.PI) / 180;

const D = Math.PI / 180;
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** smooth curve through the points */
export const spline = (q: P2[], closed = false, n = 8): P2[] => {
  const out: P2[] = [], L = q.length, at = (i: number) => (closed ? q[(i + L) % L] : q[clamp(i, 0, L - 1)]);
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(q[L - 1]);
  return out;
};
/** a table [degrees, value] read with smooth steps; symmetric (|angle|) unless it has negative angles */
export const table = (T: P2[]) => (th: number) => {
  let a = ((((th + 180) % 360) + 360) % 360) - 180; if (T[0][0] >= 0) a = Math.abs(a);
  if (a <= T[0][0]) return T[0][1];
  for (let i = 1; i < T.length; i++) if (a <= T[i][0]) { const k = (a - T[i - 1][0]) / (T[i][0] - T[i - 1][0]), s = k * k * (3 - 2 * k); return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * s; }
  return T[T.length - 1][1];
};
export const N = (f: Frame, x: number, y: number): P2 => [f.cx + x * f.a, f.cy + y * f.b];
export const NN = (f: Frame, q: P2[]): P2[] => q.map(([x, y]) => N(f, x, y));
/** where something at screen place x (-1..1, seen from the front) is after the turn; hidden parts stop at the edge */
export const turn = (f: Frame, x: number) => Math.sin(clamp(Math.asin(clamp(x, -1, 1)) + f.psi * D, -Math.PI / 2, Math.PI / 2));
export const facesUs = (f: Frame, x: number) => Math.cos(Math.asin(clamp(x, -1, 1)) + f.psi * D) > 0.08;
/** +1 / -1: the way he faces on screen (0 = straight on) */
export const dirOf = (f: Frame) => (f.view.kind === "side" ? 1 : Math.sign(f.view.q));

/** filled, shaded, outlined shape in canvas points; rim = with the highlight on the light side */
export const shape = (p: Pen, f: Frame, pts: P2[], col: string, ol = 4.2, dark = 0.66, shift = 0.35, rim = true) => {
  let x0 = Infinity, x1 = -Infinity; for (const [x] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  (rim ? p.shadedFill : Pen.prototype.shadedFill).call(p, pts, col, mix(shade(col, dark), INK, 0.08), f.view.light, Math.max(30, (x1 - x0) / 2), shift);
  if (ol) p.poly(pts, null, ol * f.u);
};
/** comb lines, kept inside `within` when given */
export const strands = (p: Pen, f: Frame, lines: P2[][], col: string, w = 1.7, within?: P2[]) => { const go = () => { for (const l of lines) p.stroke(spline(NN(f, l)), w * f.u, col); }; if (within) p.clip(within, go); else go(); };
/** several overlapping pieces as one shape: the outline runs only round the outside */
export const union = (p: Pen, f: Frame, parts: P2[][], col: string, ol = 4.2, dark = 0.72) => { for (const q of parts) p.poly(q, null, 2 * ol * f.u); parts.forEach((q, i) => shape(p, f, q, col, 0, dark, 0.4, i === parts.length - 1 && Math.sin(f.view.light) < -0.3)); }; // no highlight where two pieces meet

/** the head's outline from the left end (hL) over the crown to the right end (hR), pushed out by vol(angle: 0 = right, -90 = up, 180 = left) */
const over = (f: Frame, hL: number, hR: number, vol: (deg: number) => number): P2[] => {
  const out: P2[] = [];
  for (let i = 18; i <= 90; i++) {
    const q = f.pts[i % 72], x = (q[0] - f.cx) / f.a, y = (q[1] - f.cy) / f.b;
    if (y > (x < 0 ? hL : hR)) continue;
    const k = vol(Math.atan2(y, x) / D); out.push(N(f, x * k, y * k));
  }
  return out;
};
/** half width of the head at height y, on one side */
const widthAt = (f: Frame, y: number, s: number) => {
  let w = 0;
  for (let i = 0; i < 72; i++) {
    const a = f.pts[i], b = f.pts[(i + 1) % 72], ya = (a[1] - f.cy) / f.b, yb = (b[1] - f.cy) / f.b; if ((ya - y) * (yb - y) > 0 || ya === yb) continue;
    const X = (a[0] + ((b[0] - a[0]) * (y - ya)) / (yb - ya) - f.cx) / f.a; if (X * s > 0) w = Math.max(w, Math.abs(X));
  }
  return w || 0.5;
};
/** close-cut hair: everything above the hairline `line(angle round the head) -> y`, seen from this view */
export const cap = (f: Frame, line: (th: number) => number, vol: (deg: number) => number = () => 1.03): P2[] => {
  // on the side he turns to, the hairline runs almost along the head's edge: stop there instead of drawing a sliver
  const dir = dirOf(f), lim = 1 - 0.13 * (f.view.kind === "side" ? 1 : Math.min(1, Math.abs(f.view.q)));
  const at = (x: number) => line(Math.asin(clamp(x, dir < 0 ? -lim : -1, dir > 0 ? lim : 1)) / D - f.psi), pts = over(f, at(-1), at(1), vol), low: P2[] = [];
  // the lower edge follows the head's real width at each height
  for (let i = 0; i <= 80; i++) { const x = Math.cos((i / 80) * Math.PI), y = at(x); low.push(N(f, x * widthAt(f, y, x < 0 ? -1 : 1), y)); }
  return [...pts, ...low];
};

/** bigger hair: an upper and a lower edge, each left to right, authored for front, side (facing right) and rear; 3/4 views are the in-betweens */
export type Edges = { top: P2[]; low: P2[] };
export const hairMass = (f: Frame, FR: Edges, SD: Edges, BK: Edges, toSide = 0.45): P2[] => {
  const { kind, q } = f.view, k = Math.min(1, Math.abs(q) * toSide), flip = (e: P2[]) => (q < 0 ? e.map(([x, y]) => [-x, y] as P2).reverse() : e);
  const mixE = (a: P2[], b: P2[]) => a.map(([x, y], i) => [x + (b[i][0] - x) * k, y + (b[i][1] - y) * k] as P2);
  const e = (w: "top" | "low") => (kind === "side" ? SD[w] : mixE((kind === "back" ? BK : FR)[w], flip(SD[w])));
  return NN(f, [...spline(e("top")), ...spline(e("low")).reverse()]);
};
/** bump at y = c, width w */
export const bump = (y: number, c: number, w: number) => Math.exp(-(((y - c) / w) ** 2));

// ---------------------------------------------------------------- clothes (torso frame: x -1..1 across, y 0 = chin .. 1 = hem)
/** a shape on the chest, authored from the front, turned to the view */
export const onChest = (f: Frame, q: P2[], close = true): P2[] => {
  const out: P2[] = [], L = q.length;
  for (let i = 0; i < (close ? L : L - 1); i++) { const a = q[i], b = q[(i + 1) % L]; for (let k = 0; k < 6; k++) { const t = k / 6; out.push(N(f, turn(f, a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t)); } }
  if (!close) out.push(N(f, turn(f, q[L - 1][0]), q[L - 1][1]));
  return out;
};
export type Suit = { jacket: string; shirt: string; tie?: string; /** how far down the opening goes */ v?: number; buttons?: number; lapel?: string; /** false = a plain top under the jacket */ collar?: boolean };
export const suit = (o: Suit): Part => (p, f) => {
  const u = f.u, v = o.v ?? 0.6, lap = o.lapel ?? mix(o.jacket, "#ffffff", 0.13);
  if (f.view.kind === "back") { p.poly(NN(f, [[-0.62, -0.2], [0.62, -0.2], [0.5, 0.075], [-0.5, 0.075]]), o.shirt, 1.6 * u); p.poly(NN(f, [...spline([[-1.2, -0.06], [-0.5, 0.05], [0, 0.07], [0.5, 0.05], [1.2, -0.06]]), ...spline([[1.2, 0.06], [0.5, 0.17], [0, 0.19], [-0.5, 0.17], [-1.2, 0.06]])]), lap, 1.8 * u); return; }
  p.poly(onChest(f, [[-0.44, -0.25], [0.44, -0.25], [0.36, 0.1], [0, v], [-0.36, 0.1]]), o.shirt, 0);
  if (o.tie) tie(p, f, o.tie, v + 0.02);
  for (const s of [-1, 1]) {
    if (o.collar !== false) p.poly(onChest(f, [[s * 0.02, 0], [s * 0.42, -0.06], [s * 0.36, 0.17], [s * 0.14, 0.1]]), o.shirt, 1.4 * u);
    p.poly(onChest(f, [[s * 0.4, -0.25], [s * 0.72, -0.25], [s * 0.7, 0.2], [s * 0.54, 0.235], [s * 0.6, 0.31], [0, v + 0.03], [s * 0.34, 0.12]]), lap, 1.8 * u); // lapel with its notch
  }
  p.stroke(onChest(f, [[0, v + 0.03], [0.02, 1.05]], false), 1.8 * u, INK);
  for (let i = 0; i < (o.buttons ?? 1); i++) if (facesUs(f, 0.07)) { const [x, y] = N(f, turn(f, 0.08), v + 0.13 + i * 0.16); p.dot(x, y, 2.6 * u, INK); p.dot(x, y, 1.5 * u, mix(o.jacket, "#ffffff", 0.35)); }
};
/** knot and blade; end = where the tip is */
export const tie = (p: Pen, f: Frame, col: string, end: number, w = 0.13, ol = 1.8) => {
  p.poly(onChest(f, [[-0.07, 0.17], [0.07, 0.17], [w, end - 0.1], [0, end], [-w, end - 0.1]]), col, ol * f.u);
  p.poly(onChest(f, [[-0.12, 0.02], [0.12, 0.02], [0.07, 0.18], [-0.07, 0.18]]), shade(col, 0.88), ol * f.u);
};

/** eye centres on the head as the rig places them (far eye pulled in when turned) */
export const eyesOf = (f: Frame): { x: number; y: number; k: number; s: number }[] => {
  const u = f.u, y = f.cy + u;
  if (f.view.kind === "side") return [{ x: f.cx + 27 * u, y, k: 1, s: 1 }];
  const q = f.view.q, tt = Math.min(1.5, Math.abs(q)), td = Math.sign(q) || 1, fx = f.cx + 19 * u * q;
  return [-1, 1].map((s) => { const far = tt > 0 && s === td; return { x: fx + s * 13 * u * (far ? 1 - 0.28 * tt : 1 + 0.04 * tt), y, k: far ? 1 - 0.38 * tt : 1, s }; });
};

// ---------------------------------------------------------------- the pen listener
/** draw(): any rig drawing of c.outfit on this pen, in this view */
export const dressed = (p: Pen, c: CastChar, view: View, draw: () => void) => {
  const own = p as unknown as Record<string, unknown>, g = p.g, u = HEAD_A / 50, skin = c.outfit.skin!, near = (a: number, b: number, e = 0.06) => Math.abs(a - b) < e * u;
  const boots = c.outfit.boots, hands: { x: number; y: number; m: DOMMatrix; rot: number[] | null }[] = [];
  /** the item in his hand, then the fist again on top of it */
  const carry = (h: { x: number; y: number; m: DOMMatrix; rot: number[] | null }) => { if (!c.held) return; const keep = p.rot; g.save(); g.setTransform(h.m); p.rot = h.rot; hands.length = 0; c.held(p, h.x, h.y, u, !!T && h.y < T.cy + 0.05 * T.b, view); O.dot.call(p, h.x, h.y, 5.5 * u); p.rot = keep; g.restore(); };
  const O = { shadedFill: p.shadedFill, gradFill: p.gradFill, inkRing: p.inkRing, poly: p.poly, dot: p.dot, stroke: p.stroke, arc: p.arc, ell: p.ell };
  let T: Frame | null = null, H: Frame | null = null, face = false, brows = 0, skip = 0, rear = -1, M: DOMMatrix | null = null;
  const side = view.kind === "side", back = view.kind === "back";
  const centre = (q: P2[]): P2 => [(q[18][0] + q[54][0]) / 2, (q[18][1] + q[54][1]) / 2];
  const afterBrow = () => { if (++brows === (side ? 1 : 2) && c.glass && H) { g.save(); if (M) g.setTransform(M); face = false; c.glass(p, H); face = true; g.restore(); } };
  // smaller eyes: while an eye is drawn (up to its brow) its points move toward its centre; the outline keeps its weight
  if (c.eyes) own.P = (x: number, y: number): P2 => {
    if (face && H && brows < (side ? 1 : 2)) { const e = eyesOf(H)[brows]; x = e.x + (x - e.x) * c.eyes!; y = e.y + (y - e.y) * c.eyes!; }
    return Pen.prototype.P.call(p, x, y) as P2;
  };
  own.gradFill = (pts: P2[], base: string, ...r: any[]) => {
    if (!T && base === c.outfit.jacket && pts.length === 72) {
      const [cx, cy] = centre(pts), k = c.torso ?? 1; for (const q of pts) q[0] = cx + (q[0] - cx) * k;
      const bot = Math.max(...pts.map((q) => q[1])), HH = 2 * headBlob(c.seed, HEAD_A).b, chin = bot - 0.88 * HH; // compact torso: 0.88 heads from chin to hem
      T = { cx, cy: chin, a: ((pts[0][0] - pts[36][0]) / 2), b: bot - chin, u, pts, psi: side ? 62 : back ? 180 : 27 * view.t, view };
      if (c.underTorso) c.underTorso(p, T);
    }
    O.gradFill.call(p, pts, base, ...(r as [string, number]));
  };
  own.shadedFill = (pts: P2[], base: string, ...r: any[]) => {
    if (T && !H && base === skin && pts.length === 72) {
      const [cx, cy] = centre(pts), b = Math.hypot(pts[18][0] - pts[54][0], pts[18][1] - pts[54][1]) / 2;
      // his own contour in place of the seed's, in the same point order; a slight bulge to the side he faces, like the rig's
      const S = c.head, bulge = (side ? 0.1 : 0.05 * clamp(view.q, -1, 1)) * (S.bulge ?? 1);
      pts.forEach((q, i) => {
        const a = (i / 72) * 2 * Math.PI, C = Math.cos(a), s = Math.sin(a), e = 2 / (s < 0 ? S.top ?? 1.9 : S.jaw ?? 2.4), Y = Math.sign(s) * Math.abs(s) ** e;
        let X = Math.sign(C) * Math.abs(C) ** e * (1 + (S.egg ?? -0.08) * Y); const m = S.map ? S.map(X, Y) : ([X, Y] as P2); X = m[0] * (1 + bulge * Math.sign(m[0]));
        q[0] = cx + X * HEAD_A; q[1] = cy + m[1] * b;
      });
      H = { cx, cy, a: HEAD_A, b, u, pts, psi: side ? 72 : back ? 180 - 45 * view.q : 30 * view.q, view }; M = g.getTransform();
      if (c.behind) c.behind(p, H);
    }
    (O.shadedFill as any).call(p, pts, base, ...r);
  };
  own.inkRing = (pts: P2[], ...r: any[]) => {
    if (!T && pts.length === 13 && c.hem) p.clip(pts, () => c.hem!(p, pts, u, view));
    if (T && pts === T.pts) { p.clip(pts, () => c.suit(p, T!)); (O.inkRing as any).call(p, pts, ...r); if (c.overTorso) c.overTorso(p, T); return; }
    (O.inkRing as any).call(p, pts, ...r);
    if (H && pts === H.pts) { c.hair(p, H); face = !back; if (back && Math.abs(view.q) > 0.3) rear = 0; }
  };
  // brows: the rig's own strokes, so they follow every expression, in this character's colour and weight
  // 3/4 rear: the rig ends with the nose tip, the cheek line and an eyelash; the lash would sit on the hair, and long hair hides all three
  const hidden = () => { if (rear < 0) return false; const i = rear++; if (i >= 2) rear = -1; return i === 2 || !!c.rearHair; };
  own.poly = (pts: P2[], fill: string | null, ol?: number) => {
    if (rear === 0 && hidden()) return;
    if (c.foot && !T && pts.length === 24 && (fill === boots || fill === shade(boots, 0.82))) { const m: P2 = [(pts[0][0] + pts[12][0]) / 2, (pts[0][1] + pts[12][1]) / 2]; c.foot(p, [2 * m[0] - pts[0][0], 2 * m[1] - pts[0][1] - 1.5 * u], [pts[0][0], pts[0][1] - 1.5 * u], u, view); return; }
    if (!face || pts.length !== 4 || fill !== INK || ol !== 0) return O.poly.call(p, pts, fill, ol);
    const a: P2 = [(pts[0][0] + pts[3][0]) / 2, (pts[0][1] + pts[3][1]) / 2], b: P2 = [(pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2], B = c.brow, dl = ((B.len ?? 1) - 1) / 2, ly = -(B.lift ?? 0) * u;
    const A2: P2 = [a[0] - (b[0] - a[0]) * dl, a[1] - (b[1] - a[1]) * dl + ly], B2: P2 = [b[0] + (b[0] - a[0]) * dl, b[1] + (b[1] - a[1]) * dl + ly], dx = B2[0] - A2[0], dy = B2[1] - A2[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * u, ny = (dx / l) * u;
    const e = (t: number, w: number, s: number): P2 => [A2[0] + dx * t + s * nx * w, A2[1] + dy * t + s * ny * w - (t === 0.5 ? (B.arch ?? 0) * u : 0)], w = B.w;
    const q = spline([e(0, w * 0.42, 1), e(0.5, w * 0.5, 1), e(1, w * 0.2, 1), e(1, w * 0.2, -1), e(0.5, w * 0.5, -1), e(0, w * 0.42, -1)], true, 5);
    face = false; O.poly.call(p, q, B.col, B.col === INK ? 0 : 1.6 * u); face = true; skip = 2; afterBrow();
  };
  own.dot = (x: number, y: number, r: number, fill?: string) => { if (skip > 0) { skip--; return; } O.dot.call(p, x, y, r, fill);
    if (c.held && view.hold !== false && !H && near(r, 5.5 * u) && (!fill || fill === INK) && (side ? !!T : back ? x < 300 : x > 300)) { const h = { x, y, m: g.getTransform(), rot: p.rot ? [...p.rot] : null }; if (back) carry(h); else hands.splice(0, 9, h); }
  };
  own.ell = (cx: number, cy: number, rx: number, ry: number, ...r: any[]) => { (O.ell as any).call(p, cx, cy, rx, ry, ...r); if (c.held && view.hold !== false && !H && near(rx, 7.5 * u) && near(ry, 5.5 * u) && (side ? !!T : back ? cx < 300 : cx > 300)) { const h = { x: cx, y: cy, m: g.getTransform(), rot: p.rot ? [...p.rot] : null }; if (back) carry(h); else hands.splice(0, 9, h); } }; // an open palm
  own.arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill?: string) => {
    if (face && a0 === 200 && near(rx, 9 * u) && near(ry, 3 * u)) { // the raised brows of a shocked face
      O.arc.call(p, cx, cy, rx * (c.brow.len ?? 1), ry, a0, a1, (c.brow.w * 0.9 + 1.8) * u, INK); if (c.brow.col !== INK) O.arc.call(p, cx, cy, rx * (c.brow.len ?? 1), ry, a0, a1, c.brow.w * 0.8 * u, c.brow.col); afterBrow(); return;
    }
    if (face && a0 === 10 && a1 === 150 && c.mouth?.smirk) { const k = rx / (7 * u); face = false; c.mouth.smirk(p, cx - u, cy + 3 * u, u, k); face = true; return; }
    O.arc.call(p, cx, cy, rx, ry, a0, a1, w, fill);
  };
  own.stroke = (pts: P2[], w: number, fill?: string) => {
    if (rear > 0 && hidden()) return;
    if (c.foot && !T && pts.length === 2 && w < 12 * u) { if (fill === boots || fill === shade(boots, 0.82)) { c.foot(p, pts[0], pts[1], u, view); return; } if (near(w, 7.5 * u + 3, 0.02)) return; }
    if (face && c.mouth?.dash && pts.length === 2 && near(w, 4 * u) && near(pts[1][1] - pts[0][1], -0.8 * u)) { const k = (pts[1][0] - pts[0][0]) / (11 * u); face = false; c.mouth.dash(p, (pts[0][0] + pts[1][0]) / 2, pts[0][1], u, k); face = true; return; }
    O.stroke.call(p, pts, w, fill);
  };
  try { draw(); if (hands[0]) { p.rot = null; carry(hands[0]); } } finally { for (const k of [...Object.keys(O), "P"]) delete own[k]; }
};

// ---------------------------------------------------------------- drawing calls (the same options as the rig's)
export const castFront = (p: Pen, c: CastChar, o: FrontOpts & { hold?: boolean } = {}) => {
  const t = clamp(o.turn ?? 0, -1.5, 1.5), light = o.light ?? LIGHT;
  dressed(p, c, { kind: o.back ? "back" : "front", t, q: clamp(o.headTurn ?? t, -1.5, 1.5), light, hold: o.hold }, () => bodyFront(p, c.outfit, { mode: "stand", expr: c.rest, look: c.look, ...o, seed: c.seed }));
};
export const castSide = (p: Pen, c: CastChar, o: SideOpts & { hold?: boolean } = {}) =>
  dressed(p, c, { kind: "side", t: 0, q: 0, light: o.light ?? LIGHT, hold: o.hold }, () => bodySide(p, c.outfit, { mode: "stand", stance: 24, expr: c.rest, ...o, seed: c.seed }));
export { rimLine, mix, shade, INK };
