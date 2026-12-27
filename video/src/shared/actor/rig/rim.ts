// THE RIM HIGHLIGHT (owner, 2026-12-27): a thin light line just INSIDE the outline on the side the light comes from, fading out at both ends. With the soft
// crescent on the other side it makes a flat shape read as round. Never on the outline itself (cardlit's old back-light rim sat there).
// Outfit.rim switches it on for everything the rig shades (head, hats, hair, clothes) and for shapes a short shades in FrontOpts.over; for a shape filled
// by hand (longHair, a prop drawing) call rimLine after the fill and before the outline.
type P2 = [number, number];
type AnyPen = { g: CanvasRenderingContext2D; P(x: number, y: number): P2; shadedFill: (...a: any[]) => void; gradFill: (...a: any[]) => void };

const ch = (c: string, i: number) => parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16);
/** u = the rig's unit (1 % of the head's width); k = strength 0..1; lift = how far the line goes from the shape's colour to the light's; w = width in u */
export type Rim = { u: number; k?: number; lift?: number; w?: number; gap?: number; tint?: string };

export const rimLine = (p: AnyPen, pts: P2[], base: string, light: number, o: Rim) => {
  if (!/^#[0-9a-f]{6}$/i.test(base) || pts.length < 3) return;
  const g = p.g, u = o.u, k = o.k ?? 0.8, lift = o.lift ?? 0.6, tint = o.tint ?? "#fff6e4", lx = Math.cos(light), ly = Math.sin(light);
  const Q = pts.map(([x, y]) => p.P(x, y));
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity; // extent along the light and across it
  for (const [x, y] of Q) { const a = x * lx + y * ly, b = -x * ly + y * lx; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  const R = (b1 - b0) / 2, small = Math.min(1, Math.min(a1 - a0, b1 - b0) / (34 * u)); // small parts get a thinner line, tiny ones none
  if (small < 0.22) return;
  const gap = (o.gap ?? 3.5) * u * Math.max(0.6, small), w = (o.w ?? 2.7) * u * small, bm = (b0 + b1) / 2;
  const top = Q.reduce((m, q) => { const a = q[0] * lx + q[1] * ly - 0.35 * Math.abs(-q[0] * ly + q[1] * lx - bm); return a > m[0] ? ([a, q] as [number, P2]) : m; }, [-Infinity, Q[0]] as [number, P2])[1];
  const trace = (d: number) => { Q.forEach(([x, y], i) => (i ? g.lineTo(x - lx * d, y - ly * d) : g.moveTo(x - lx * d, y - ly * d))); g.closePath(); };
  const col = [0, 1, 2].map((i) => Math.round(ch(base, i) + (ch(tint, i) - ch(base, i)) * lift)).join(",");
  const gr = g.createRadialGradient(top[0], top[1], 0, top[0], top[1], Math.max(1, 1.02 * R));
  gr.addColorStop(0, `rgba(${col},${k})`); gr.addColorStop(0.5, `rgba(${col},${k})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.save();
  g.beginPath(); trace(0); g.clip(); g.beginPath(); trace(gap); g.clip();
  // the shape minus itself moved a little away from the light: a crescent that thins out by itself
  g.beginPath(); g.rect(-4000, -4000, 9000, 9000); trace(gap + w); g.fillStyle = gr; g.fill("evenodd");
  g.restore();
};

/** runs fn with the pen's shaded fills followed by their rim line: strong on hats and hair, medium on clothes, faint on skin */
export const withRim = (p: AnyPen, o: { k: number; tint?: string; skin: string; u: number; light: number }, fn: () => void) => {
  const own = p as unknown as Record<string, unknown>, sf = p.shadedFill, gf = p.gradFill, r = { u: o.u, tint: o.tint };
  p.shadedFill = function (this: AnyPen, ...a: any[]) { sf.apply(this, a); const skin = a[1] === o.skin; rimLine(this, a[0], a[1], a[3], skin ? { ...r, k: 0.5 * o.k, lift: 0.75, w: 2.2 } : { ...r, k: 0.9 * o.k }); };
  p.gradFill = function (this: AnyPen, ...a: any[]) { gf.apply(this, a); rimLine(this, a[0], a[1], a[3], { ...r, k: 0.65 * o.k, lift: 0.5 }); };
  try { fn(); } finally { delete own.shadedFill; delete own.gradFill; }
};
