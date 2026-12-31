// THE INK-AND-SHADE LOOK (owner, 2026-12-31, after a style reference he brought; only the way of drawing is borrowed, the man is ours): the same rig, poses
// and walks. White face with soft lavender shading, a medium even ink line, solid black eyes with a glint, no nose, thin black stick limbs with dot hands,
// a hoodie with the hood always up and a small simple fringe under it, and the volume in the clothes (light side, dark side, folds, a shine).
// InkPen takes the rig's own drawing calls; the rig is not changed. It needs a transparent canvas (the character cards have one): the soft shadow of one part
// on the next lands only on what is already drawn (source-atop).
import { Pen, INK, Outfit, mix, mul, shade } from "./toon";
type P2 = [number, number];
export type Ramp = { hi: string; base: string; lo: string; deep: string };
export const ramp = (base: string, o: Partial<Ramp> = {}): Ramp => ({ hi: mix(base, "#fff1d8", 0.4), base, lo: mix(shade(base, 0.6), "#33206a", 0.2), deep: mix(shade(base, 0.36), "#1c1436", 0.3), ...o });
export type InkOutfit = Outfit & { ink: { skin: Ramp; hair: Ramp; /** colour of the hood's cords */ cord?: string; line?: number;  /** a thin light edge round arms and hands where they cross the clothes (dark clothes) */ halo?: string } };

const LIGHT = -2 * Math.PI / 3, LX = Math.cos(LIGHT), LY = Math.sin(LIGHT); // where the light comes from, on the canvas
const FAR = 20000, LINE = "#17111c";
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const rgba = (h: string, a: number) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
const isHex = (c: unknown): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
const box = (q: P2[]) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2 }; };

/** a smooth closed or open curve through the points */
const spline = (k: P2[], close: boolean, n = 8): P2[] => {
  const N = k.length, at = (i: number) => (close ? k[(i + N) % N] : k[clamp(i, 0, N - 1)]), out: P2[] = [];
  for (let i = 0; i < (close ? N : N - 1); i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t); out.push([q(0), q(1)]); }
  if (!close) out.push(k[N - 1]); return out;
};

export class InkPen extends Pen {
  o: InkOutfit; u: number; hq = 0; tq = 0; side = false; back = false;
  private head: P2[] | null = null; private torso: P2[] | null = null; private eyes: P2[][] = []; private arm: [P2[], number] | null = null; private boots: string[]; private lid: string; private legs: string[]; private lw: number;
  constructor(g: CanvasRenderingContext2D, o: InkOutfit, u: number) {
    super(g); this.o = o; this.u = u; this.boots = [o.boots, shade(o.boots, 0.82)]; this.lw = (o.ink.line ?? 2.9) * u;
    const leg = mix(o.pants, INK, 0.55); this.lid = mul(o.skin!, [0.95, 0.89, 0.87]); this.legs = [leg, mix(leg, INK, 0.25), mix(o.pants, INK, 0.75)]; // colours the rig works out itself
  }
  // ---- shading tools ----
  private dev(x: number, y: number): P2 { const m = this.g.getTransform(); return [m.a * x + m.c * y, m.b * x + m.d * y]; }
  /** runs draw() far outside the canvas and keeps only its blurred shadow, moved by (dx, dy) */
  private ghost(col: string, blur: number, dx: number, dy: number, draw: () => void) {
    const g = this.g, m = g.getTransform(), [ox, oy] = this.dev(FAR + dx, dy);
    g.shadowColor = col; g.shadowBlur = blur * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); g.shadowOffsetX = ox; g.shadowOffsetY = oy; g.fillStyle = "#000"; g.strokeStyle = "#000";
    g.translate(-FAR, 0); draw();
  }
  private drop(draw: () => void, d: number, blur: number, a: number) {
    const g = this.g, u = this.u; g.save(); g.globalCompositeOperation = "source-atop"; this.ghost(`rgba(30,18,66,${a})`, blur * u, -LX * d * u, -LY * d * u, draw); g.restore();
  }
  private inner(pts: P2[], col: string, blur: number, dx: number, dy: number) {
    const g = this.g, b = box(pts), m = 4 * blur + Math.abs(dx) + Math.abs(dy) + 60; g.save();
    this.ghost(col, blur, dx, dy, () => { this.path(pts, true); g.rect(b.x0 - m, b.y0 - m, 2 * (b.rx + m), 2 * (b.ry + m)); g.fill("evenodd"); }); g.restore();
  }
  private line2(pts: P2[], w: number, col = LINE, close = true) { const g = this.g; this.path(pts, close); g.lineJoin = "round"; g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
  /** a closed shape: ink line round a softly lit solid */
  private solid(pts: P2[], R: Ramp, detail?: () => void, line = this.lw) {
    const g = this.g, b = box(pts), r = Math.min(b.rx, b.ry), C = this.P(b.cx, b.cy), big = Math.max(b.rx, b.ry);
    const gr = g.createRadialGradient(C[0] + LX * 0.55 * r, C[1] + LY * 0.6 * big, 0, C[0] + LX * 0.3 * r, C[1] + LY * 0.3 * big, 1.6 * big);
    gr.addColorStop(0, mix(R.base, R.hi, 0.6)); gr.addColorStop(0.4, R.base); gr.addColorStop(1, mix(R.base, R.lo, 0.65));
    this.path(pts, true); g.fillStyle = gr; g.fill();
    g.save(); this.path(pts, true); g.clip(); detail?.();
    this.inner(pts, rgba(R.lo, 0.85), 0.42 * r, LX * 0.26 * r, LY * 0.2 * r); this.inner(pts, rgba(R.deep, 0.35), 0.16 * r, LX * 0.07 * r, LY * 0.05 * r); g.restore();
    this.line2(pts, line);
  }

  // ---- the hood (always up) and the fringe under it ----
  /** the hood's outer shape and the edge of its opening, turned with the head; q = turn of the head in quarter views */
  private hoodShape(): { O: P2[]; E: P2[] | null } {
    const b = box(this.head!), q = this.hq, S = (x: number, y: number): P2 => [b.cx + x * b.rx, b.cy + y * b.ry];
    if (this.side) {
      const E = spline([S(0.5, 1.12), S(0.2, 0.72), S(0.07, 0.2), S(0.1, -0.3), S(0.34, -0.74), S(0.66, -1.02)], false);
      return { E, O: [...E, ...spline([S(0.66, -1.02), S(0.3, -1.22), S(-0.25, -1.32), S(-0.85, -1.22), S(-1.34, -0.86), S(-1.32, -0.2), S(-1.16, 0.4), S(-0.82, 0.9), S(-0.3, 1.16), S(0.5, 1.12)], false).slice(1)] };
    }
    const O: P2[] = [], sh = (this.back ? 0.1 : -0.1) * q, E: P2[] = [];
    for (let i = 0; i < 72; i++) {
      const t = (i / 72) * 2 * Math.PI, X = Math.cos(t), Y = Math.sin(t), k = 1.19 * (1 - 0.1 * Math.max(0, Y) ** 2 + 0.02 * Math.max(0, -Y));
      O.push(S(sh * (1 - 0.3 * Y) + k * Math.sign(X) * Math.abs(X) ** 0.92, (Y < 0 ? 1.2 : 1.1) * Y - 0.09 * Math.max(0, -Y) ** 14));
      E.push(S(0.27 * q + (0.87 - 0.1 * Math.abs(q)) * Math.sign(X) * Math.abs(X) ** 0.86 * (1 - 0.05 * Y), 0.2 + (Y < 0 ? 1.0 : 1.1) * Math.sign(Y) * Math.abs(Y) ** 0.9));
    }
    return { O, E: this.back ? null : E };
  }
  private fringe() { // a simple swept fringe
    const b = box(this.head!), q = this.side ? 0 : this.hq, R = this.o.ink.hair, u = this.u, S = (x: number, y: number): P2 => (this.side ? [b.cx + (0.62 + 0.36 * x) * b.rx, b.cy + y * b.ry] : [b.cx + (0.27 * q + (1 - 0.12 * Math.abs(q)) * x) * b.rx, b.cy + y * b.ry]);
    const tip = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number): P2[] => { const o: P2[] = []; for (let i = 0; i <= 8; i++) { const t = i / 8, m = 1 - t; o.push(S(m * m * x0 + 2 * m * t * cx + t * t * x1, m * m * y0 + 2 * m * t * cy + t * t * y1)); } return o; };
    const F = [...tip(-0.8, -0.5, -0.5, -0.5, -0.3, -0.72), ...tip(-0.3, -0.72, -0.24, -0.56, -0.02, -0.5), ...tip(-0.02, -0.5, 0.1, -0.6, 0.14, -0.74), ...tip(0.14, -0.74, 0.34, -0.56, 0.8, -0.52), S(0.8, -1.0), S(-0.8, -1.0)];
    this.g.save(); this.path(this.side ? this.head! : this.hoodShape().O, true); this.g.clip();
    this.drop(() => { this.path(F, true); this.g.fill(); }, 2.5, 3, 0.3);
    this.solid(F, R, () => { for (const [x, y, x1, y1] of [[-0.36, -0.84, -0.6, -0.6], [-0.2, -0.84, -0.12, -0.6], [0.26, -0.84, 0.5, -0.62]]) this.line2([S(x, y), S((x + x1) / 2 - 0.03, (y + y1) / 2), S(x1, y1)], 1.5 * u, rgba(R.hi, 0.6), false); }, 0.8 * this.lw);
    this.g.restore();
  }
  private trace(p: P2[]) { p.forEach(([x, y], i) => { const [X, Y] = this.P(x, y); if (i) this.g.lineTo(X, Y); else this.g.moveTo(X, Y); }); this.g.closePath(); }
  private hood() {
    const g = this.g, u = this.u, R = ramp(this.o.jacket), { O, E } = this.hoodShape(), b = box(O), hole = E && !this.side, S = (x: number, y: number): P2 => [b.cx + x * b.rx, b.cy + y * b.ry];
    const region = () => { g.beginPath(); this.trace(O); if (hole) this.trace(E!); };
    this.drop(() => { region(); g.fill("evenodd"); }, 4, 5, 0.34); // on the face and the shoulders
    g.save(); if (hole) { g.beginPath(); g.rect(b.x0 - 900, b.y0 - 900, 2 * b.rx + 1800, 2 * b.ry + 1800); this.trace(E!); g.clip("evenodd"); }
    this.solid(O, R, () => {
      const fold = (k: P2[], w: number, a: number) => this.line2(spline(k, false), w * u, rgba(R.deep, a), false);
      if (this.back) { const d = 0.3 * this.hq; fold([S(d, -1), S(d * 1.3, -0.3), S(d, 0.4), S(d * 0.6, 1)], 1.3, 0.7); fold([S(-0.62, 0.5), S(-0.3, 0.78), S(0.1, 0.84)], 1.5, 0.5); fold([S(0.68, 0.42), S(0.42, 0.7), S(0.16, 0.78)], 1.3, 0.5); }
      else if (this.side) { fold([S(-0.62, 0.62), S(-0.36, 0.4), S(-0.2, 0.02)], 1.5, 0.55); fold([S(-0.36, 0.84), S(-0.12, 0.62), S(0.02, 0.34)], 1.2, 0.5); fold([S(-0.72, -0.5), S(-0.42, -0.66), S(-0.12, -0.62)], 1.3, 0.45); }
      else { fold([S(0.86, 0.1), S(0.92, 0.36), S(0.84, 0.62)], 1.3, 0.5); fold([S(-0.2, -0.98), S(-0.06, -0.9), S(0.12, -0.95)], 1.3, 0.5); }
      if (E) { this.line2(E, 13 * u, rgba(R.deep, 0.7), !!hole); this.line2(E, 11 * u, mix(R.base, R.hi, 0.18), !!hole); } // the thick rim of the opening
      const sh = spline(this.side ? [S(-0.8, -0.52), S(-0.5, -0.8), S(-0.1, -0.9)] : [S(-0.86, -0.2), S(-0.74, -0.58), S(-0.46, -0.84)], false); this.line2(sh, 2 * u, "rgba(255,250,240,0.5)", false);
    });
    g.restore();
    if (hole) { g.save(); g.beginPath(); this.trace(O); g.clip(); this.line2(E!, 0.85 * this.lw); g.restore(); } else if (E) this.line2(E, 0.85 * this.lw, LINE, false);
  }

  // ---- the rig's own calls ----
  shadedFill(pts: P2[], base: string) {
    if (base !== this.o.skin) return this.solid(pts, ramp(base));
    this.head = pts; if (!this.back) { const { O } = this.hoodShape(); this.path(O, true); this.g.fillStyle = ramp(this.o.jacket).deep; this.g.fill(); this.line2(O, this.lw); } // the lining behind the head
    this.drop(() => { this.path(pts, true); this.g.fill(); }, 7, 10, 0.5); this.solid(pts, this.o.ink.skin);
  }
  gradFill(pts: P2[], base: string) {
    const u = this.u, b = box(pts), R = ramp(base), g = this.g, st = this.o.ink.cord; this.torso = pts;
    // a line across the shirt at height y (0 collar .. 1 hem) that bends round the body
    const round = (k: number, bow = 9): P2[] => { const q: P2[] = []; for (let i = 0; i <= 20; i++) { const t = -1 + i / 10; q.push([b.cx + t * b.rx * 1.06, b.y0 + 2 * b.ry * k + bow * u * Math.sqrt(Math.max(0, 1.13 - t * t))]); } return q; };
    this.drop(() => { this.path(pts, true); g.fill(); }, 3, 5, 0.35);
    this.solid(pts, R, () => {
      this.line2(round(0.885), 1.2 * u, rgba(R.deep, 0.85), false); this.line2(round(0.905), 0.9 * u, rgba(R.hi, 0.5), false); // hem
      const X = (t: number) => b.cx + t * b.rx, Y = (k: number) => b.y0 + 2 * b.ry * k, f = this.side ? 0.35 : 0;
      for (const [x0, y0, x1, y1, w] of [[0.86, 0.42, 0.5, 0.49, 1.5], [0.9, 0.72, 0.42, 0.8, 1.7], [0.7, 0.8, 0.36, 0.86, 1.1], [-0.88, 0.74, -0.55, 0.81, 1.3]] as const) { // folds
        const c: P2[] = []; for (let i = 0; i <= 8; i++) { const t = i / 8; c.push([X(x0 + (x1 - x0) * t - f * 0.2), Y(y0 + (y1 - y0) * t) + 3 * u * Math.sin(Math.PI * t)]); } this.line2(c, w * u, rgba(R.deep, 0.6), false);
      }
      if (!this.back) { // the front pocket and the two cords of the hood
        const px = this.side ? 0.5 : 0.3 * this.tq, pw = this.side ? 0.52 : 0.62 - 0.08 * Math.abs(this.tq), K = (x: number, y: number): P2 => [X(px + x * pw), Y(y)];
        const pk: P2[] = [K(-0.62, 0.6), K(0.62, 0.6), K(1, 0.76), K(1, 0.875), K(-1, 0.875), K(-1, 0.76)];
        this.path(pk, true); g.fillStyle = rgba(R.lo, 0.35); g.fill(); this.line2(pk, 1.5 * u, rgba(LINE, 0.85));
        this.line2([K(-0.58, 0.625), K(-0.9, 0.765)], 0.8 * u, rgba(R.hi, 0.6), false);
        if (st) for (const d of this.side ? [0] : [-1, 1]) { const x = (this.side ? 0.62 : 0.3 * this.tq) + 0.2 * d, c: P2[] = [[X(x), Y(0.14)], [X(x + 0.03 * d), Y(0.32)], [X(x + 0.05 * d), Y(d < 0 ? 0.47 : 0.44)]]; this.line2(c, 3.6 * u, LINE, false); this.line2(c, 1.9 * u, st, false); this.line2([[c[2][0], c[2][1] - 2 * u], [c[2][0], c[2][1] + 1.5 * u]], 4.6 * u, LINE, false); }
      }
      const sh: P2[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10; sh.push([X(-0.76 - 0.07 * Math.sin(Math.PI * t)), Y(0.4 + 0.34 * t)]); } // the shine down the light side
      this.line2(sh, 1.7 * u, "rgba(255,250,240,0.55)", false);
    });
  }
  inkRing(pts: P2[]) { if (pts === this.head) { if (!this.back) this.fringe(); this.hood(); } else if (pts !== this.torso) this.line2(pts, this.lw); }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, u = this.u, w = ol ?? this.ol, b = box(pts), near = (r: number, v: number) => Math.abs(r - v * u) < 0.4 * u;
    const ball = (kx: number, ky: number) => { const q: P2[] = []; for (let i = 0; i < 40; i++) { const t = (i / 40) * 2 * Math.PI; q.push([b.cx + kx * u * Math.cos(t), b.cy + ky * u * Math.sin(t)]); } super.poly(q, LINE, 0); };
    if (!fill) { if (this.eyes.includes(pts)) return; if (w) this.line2(pts, 0.8 * w); return; }
    if (this.back && fill === this.o.skin) return; // the nose tip past the cheek
    if (this.boots.includes(fill)) return this.shoe(pts, fill);
    if (fill === "#ffffff" && !w && near(b.rx, 10.5) && near(b.ry, 12)) { this.eyes.push(pts); return; } // solid black eyes: no white, no ring
    if (fill === INK && pts.length > 40) {
      if (near(b.rx, 5) && near(b.ry, 6)) return ball(5.8, 8); // the pupil is the eye
      if (near(b.rx, 3.8) || near(b.rx, 3)) { ball(4.8, 7); super.ell(b.cx - 1.5 * u, b.cy - 2.6 * u, 1.5 * u, 1.9 * u, "#ffffff", 0); return; }
      if (b.rx > 6 * u) return this.hand(b.cx, b.cy, b.rx * 0.8, b.ry * 0.85);
    }
    if (fill === this.lid) { this.path(pts, true); g.fillStyle = this.o.ink.skin.base; g.fill(); return; }
    if (fill === "#5a1e28") { super.poly(pts, "#4a1620", 0); this.clip(pts, () => this.inner(pts, "rgba(16,0,10,0.8)", 4 * u, 0, 3 * u)); if (w) this.line2(pts, 0.85 * w); return; }
    super.poly(pts, fill, 0); if (w) this.line2(pts, 0.8 * w);
  }
  private hand(x: number, y: number, rx: number, ry: number) {
    if (this.o.ink.halo) { const g = this.g; g.save(); g.globalCompositeOperation = "source-atop"; super.ell(x, y, rx + this.u, ry + this.u, this.o.ink.halo, 0); g.restore(); if (this.arm) this.line2(...this.arm, LINE, false); }
    this.drop(() => { const [X, Y] = this.P(x, y); this.g.beginPath(); this.g.arc(X, Y, rx, 0, 7); this.g.fill(); }, 2, 3, 0.35);
    super.ell(x, y, rx, ry, LINE, 0); super.ell(x - 0.32 * rx, y - 0.36 * ry, 0.24 * rx, 0.2 * ry, "#8d859c", 0);
  }
  private shoe(pts: P2[], col: string) { const b = box(pts), g = this.g, u = this.u; this.solid(pts, ramp(col), () => { const [, y] = this.P(b.cx, b.y1); g.fillStyle = "#f6f2ea"; g.fillRect(b.x0 - 40, y - 2.6 * u, 2 * b.rx + 80, 9 * u); this.line2([[b.x0 - 9, b.y1 - 2.6 * u], [b.x1 + 9, b.y1 - 2.6 * u]], 0.8 * u, LINE, false); }, 0.72 * this.lw); }
  /** a thin black limb: smooth at the joints, a light edge so it reads as round */
  private limb(raw: P2[], w: number) {
    let pts = raw; const k = raw.length === 3 ? 0.12 : 0.25, u = this.u, g = this.g;
    for (let n = 0; n < 2; n++) pts = pts.length < 3 ? pts : [pts[0], ...pts.slice(1).flatMap((q, i): P2[] => { const p = pts[i], at = (t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return [at(k), at(1 - k)]; }), pts[pts.length - 1]];
    this.drop(() => { this.path(pts, false); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = w; g.stroke(); }, 2.4, 3, 0.35);
    if (this.o.ink.halo) { g.save(); g.globalCompositeOperation = "source-atop"; this.line2(pts, w + 2 * u, this.o.ink.halo, false); g.restore(); } // a black arm on dark cloth
    this.line2(pts, w, LINE, false); g.save(); g.translate(-0.24 * w, -0.05 * w); this.line2(pts, 0.55 * u, "rgba(150,140,170,0.65)", false); g.restore();
    this.arm = [pts.slice(-Math.max(2, Math.ceil(pts.length * 0.12))), w]; return pts;
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const u = this.u;
    if (this.legs.includes(fill)) { this.limb(pts, 0.68 * w); return; }
    if (this.boots.includes(fill)) {
      const A = pts[0], B = pts[pts.length - 1], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, ex = dx / l, ey = dy / l, h = 4.8 * u, q: P2[] = [], up = ex < 0 ? -1 : 1;
      for (let i = 0; i < 48; i++) { const t = (i / 48) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), X = (c > 0 ? l : 0) + c * (c > 0 ? 4.6 : 3.8) * u, Y = s > 0 ? Math.min(s * h * 1.3, 0.8 * h) : s * h * (c > 0 ? 0.84 : 1.14); q.push([A[0] + ex * X - ey * Y * up, A[1] + ey * X + ex * Y * up]); }
      return this.shoe(q, fill);
    }
    if (fill === INK) {
      if (this.boots.length && w > 10 * u - 1e-6) return;
      if (Math.abs(w - (7.5 * u + 3)) < 0.01) return; // the rig's line round a shoe
      if (w >= 5 * u) { this.limb(pts, 0.68 * w); return; }
      if (pts.length === 3 && Math.abs(w - 3 * u) < 0.01) return; // no nose
      if (this.back) return; // the eyelash past the cheek
      return this.line2(pts, 0.82 * w, LINE, false);
    }
    if (isHex(fill)) super.stroke(pts, w, fill);
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") { if (rim) super.band(pts, fill, w, rim, cap); }
  dot(cx: number, cy: number, r: number, fill = INK) { if (fill === INK && Math.abs(r - 5.5 * this.u) < 0.01) return this.hand(cx, cy, 0.86 * r, 0.86 * r); super.dot(cx, cy, r, fill === INK ? LINE : fill); }
}

/** gives an outfit the look: use the result anywhere an Outfit goes (bodyFront, bodySide, stand, drawWalk) */
export const inkLook = (o: Omit<InkOutfit, "brush">): InkOutfit => ({ ...o, brush: (p, v) => {
  const q = new InkPen(p.g, o, v.u); q.ol = p.ol; q.side = v.side; q.back = v.back; q.tq = clamp(v.turn, -1.5, 1.5); q.hq = clamp(v.headTurn, -1.5, 1.5); return q;
} });
