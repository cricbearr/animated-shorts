// THE EMPEROR: silver hair swept into a peak, a needle-sharp goatee, a long sleek midnight coat with gold edges, and pink bunny slippers nobody mentions.
import { CAST_BASE, CastChar, Edges, INK, N, NN, P2, facesUs, hairMass, mix, onChest, shape, spline, strands, turn, View } from "./kit";
import { Pen } from "../actor/rig/toon";
import { hemBand, mid, seam } from "./parts";

const HAIR = "#cfd3dc", LINE = "#8f95a5", COAT = "#2f3563", GOLD = "#f0bd45", SASH = "#e0594f", BUNNY = "#ffb3cb";
const FR: Edges = { top: [[-0.98, 0.1], [-1.1, -0.4], [-1.0, -0.92], [-0.56, -1.3], [0.04, -1.5], [0.6, -1.36], [1.02, -0.92], [1.1, -0.4], [0.98, 0.1]], low: [[-0.98, 0.1], [-0.88, -0.34], [-0.66, -0.7], [-0.3, -0.72], [0, -0.46], [0.3, -0.72], [0.66, -0.7], [0.88, -0.34], [0.98, 0.1]] };
const SD: Edges = { top: [[-0.86, 0.5], [-1.08, 0.24], [-1.14, -0.3], [-0.96, -0.86], [-0.46, -1.26], [0.16, -1.44], [0.66, -1.3], [0.92, -0.98], [0.9, -0.52]], low: [[-0.86, 0.5], [-0.44, 0.3], [-0.2, 0.16], [-0.06, -0.14], [0.1, -0.5], [0.36, -0.74], [0.56, -0.78], [0.76, -0.66], [0.9, -0.52]] };
const BK: Edges = { top: [[-0.98, 0.3], [-1.12, -0.3], [-1.02, -0.9], [-0.56, -1.3], [0, -1.46], [0.56, -1.32], [1.02, -0.9], [1.12, -0.3], [0.98, 0.3]], low: [[-0.98, 0.3], [-0.6, 0.5], [-0.24, 0.6], [0, 0.72], [0.24, 0.6], [0.6, 0.5], [0.98, 0.3]] };
/** a bunny slipper: fluffy body along the foot, two ears up, a face on the toe */
const slipper = (p: Pen, ank: P2, toe: P2, u: number, v: View) => {
  let dx = toe[0] - ank[0], dy = toe[1] - ank[1]; const l = Math.hypot(dx, dy) || 1, s = dx < 0 ? -1 : 1, long = Math.min(1, l / (16 * u)); dx /= l; dy /= l;
  const a = Math.atan2(dy * s, dx * s), cx = (ank[0] + toe[0]) / 2 + s * 2 * u, cy = (ank[1] + toe[1]) / 2 - 1.5 * u, w = (12 + 4.5 * long) * u, h = 8.4 * u;
  const R = (x: number, y: number): P2 => [cx + (x * s * Math.cos(a) - y * Math.sin(a)), cy + (x * s * Math.sin(a) + y * Math.cos(a))];
  const back = v.kind === "back", ex = back ? -2 : 4 * long;
  for (const [e, t] of [[-3.6, -0.34], [3.6, 0.1]]) { const E = (k: number): P2[] => Array.from({ length: 18 }, (_, i) => { const b = (i / 18) * 2 * Math.PI, x = Math.cos(b) * 3.6 * k, y = -14 + Math.sin(b) * 8.6 * k; return R((ex + e + x * Math.cos(t) - y * Math.sin(t)) * u, (x * Math.sin(t) + y * Math.cos(t)) * u); }); p.poly(E(1), BUNNY, 2.4 * u); p.poly(E(0.5), "#ff83a8", 0); }
  p.poly(Array.from({ length: 30 }, (_, i) => { const b = (i / 30) * 2 * Math.PI, k = 1 + 0.045 * Math.sin(9 * b); return R(Math.cos(b) * w * k, Math.min(5.4 * u, Math.sin(b) * h * k)); }), BUNNY, 2.6 * u);
  if (back) p.dot(...R(0, -1 * u), 4 * u, "#ffffff");
  else { const fx = w * 0.36 * long; for (const e of [-3.8, 3.8]) p.dot(...R(fx + e * u, -2.4 * u), 1.7 * u); p.dot(...R(fx + 0.6 * u, 0.8 * u), 1.7 * u, "#e2466f"); }
};
export const EMPEROR: CastChar = {
  name: "Emperor", seed: 36, rest: "smug", torso: 0.98,
  outfit: { ...CAST_BASE, skin: "#ecbf97", jacket: COAT, skirt: { col: "#2a2f59", len: 0.66 }, pants: "#2f3563", boots: "#ffb3cc" },
  head: { top: 2.1, jaw: 2, egg: -0.16, map: (x, y) => [x * 0.95, y > 0 ? y * 1.04 : y] },
  brow: { col: "#6f7485", w: 5.4, len: 1.2, lift: 2 },
  foot: slipper,
  hem: (p, pts, u, v) => { hemBand(p, pts, 4.6, GOLD, u, 1.6); if (v.kind === "front") seam(p, pts, 0.3 * v.t, GOLD, 4, u); else if (v.kind === "side") seam(p, pts, 0.72, GOLD, 4, u); else seam(p, pts, 0, INK, 2, u); },
  suit: (p, f) => {
    const u = f.u, lit = mix(COAT, "#ffffff", 0.14);
    if (f.view.kind === "back") { p.poly(NN(f, [[-0.62, -0.2], [0.62, -0.2], [0.52, 0.12], [-0.52, 0.12]]), lit, 2 * u); p.stroke(NN(f, [[-0.56, 0.13], [0.56, 0.13]]), 3 * u, GOLD); return; }
    const S = onChest(f, [[-1, -0.05], [-0.62, -0.1], [1, 0.76], [1, 1.0], [0.8, 1.0], [-1, 0.16]]); p.poly(S, SASH, 2.2 * u);
    p.stroke(onChest(f, [[0, 0.14], [0, 1.1]], false), 4 * u, GOLD);
    for (const s of [-1, 1]) { p.poly(onChest(f, [[s * 0.02, 0.17], [s * 0.05, -0.12], [s * 0.64, -0.14], [s * 0.54, 0.12]]), lit, 2 * u); p.stroke(onChest(f, [[s * 0.03, 0.16], [s * 0.52, 0.11]], false), 2.6 * u, GOLD); }
    for (let i = 0; i < 3; i++) for (const s of [-0.24, 0.24]) if (facesUs(f, s)) { const [x, y] = N(f, turn(f, s), 0.4 + i * 0.22); p.dot(x, y, 3.8 * u, INK); p.dot(x, y, 2.6 * u, GOLD); }
  },
  hair: (p, f) => {
    shape(p, f, hairMass(f, FR, SD, BK), HAIR, 4.4, 0.78, 0.4);
    const k = f.view.kind, d = 0.2 * f.view.q;
    if (k === "side") strands(p, f, [[[0.7, -0.88], [0.1, -1.0], [-0.6, -0.7], [-1.0, 0.0]], [[0.56, -1.14], [-0.1, -1.2], [-0.8, -0.86]], [[0.1, -0.72], [-0.34, -0.46], [-0.7, 0.2]]], LINE, 2);
    else if (k === "back") strands(p, f, [[[-0.7, -0.8], [-0.46, -0.1], [-0.16, 0.5]], [[0, -1.2], [0, 0.56]], [[0.7, -0.8], [0.46, -0.1], [0.16, 0.5]]], LINE, 2);
    else strands(p, f, [[[-0.16 + d, -0.72], [-0.3 + d, -1.0], [-0.58 + d * 0.5, -1.14]], [[0.02 + d, -0.7], [0.02 + d, -1.1], [0.02 + d * 0.5, -1.32]], [[0.2 + d, -0.72], [0.34 + d, -1.0], [0.6 + d * 0.5, -1.14]]], LINE, 2);
    if (k !== "back") { // thin curled moustache, goatee to a point
      const m = mid(f), w = k === "side" ? 0.7 : 1, c = "#a9aebb", y = 0.82;
      p.poly(spline(NN(f, [[m - 0.17 * w, y], [m, y - 0.06], [m + 0.17 * w, y], [m + 0.1 * w, y + 0.3], [m + (k === "side" ? 0.1 : 0.0), y + 0.62], [m - 0.1 * w, y + 0.3]]), true, 6), c, 3.2 * f.u);
      for (const s of k === "side" ? [-1] : [-1, 1]) p.poly(spline(NN(f, [[m, 0.29], [m + s * 0.2 * w, 0.27], [m + s * 0.42 * w, 0.33], [m + s * 0.54 * w, 0.2], [m + s * 0.46 * w, 0.39], [m + s * 0.2 * w, 0.37], [m, 0.36]]), true, 5), c, 2 * f.u);
    }
  },
};
