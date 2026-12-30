// THE CHANCELLOR: big round gold glasses, a white cloud of hair on each side of a bare crown, a teal coat with a collar up to the ears. Always looking elsewhere.
import { CAST_BASE, CastChar, Frame, INK, P2, eyesOf, facesUs, mix, N, NN, onChest, shape, spline, turn } from "./kit";
import { Pen } from "../actor/rig/toon";
import { Curl, curls, hemBand, seam } from "./parts";

const HAIR = "#f1eee6", LINE = "#b5b0a8", COAT = "#2f7f83", TRIM = "#f0c25a";
const L: Curl[] = [[-1.0, 0.16, 0.24], [-1.14, -0.14, 0.28], [-1.02, -0.46, 0.26]];
const R: Curl[] = [[1.02, -0.46, 0.26], [1.14, -0.14, 0.28], [1.0, 0.16, 0.24]];
const S: Curl[] = [[-0.62, 0.28, 0.24], [-0.86, 0.06, 0.28], [-0.98, -0.28, 0.28], [-0.62, -0.3, 0.3], [-0.36, -0.04, 0.26], [-0.44, 0.14, 0.2]];
const collar = (p: Pen, f: Frame) => {
  const c = mix(COAT, "#ffffff", 0.12), k = f.view.kind, u = f.u;
  if (k === "back") return;
  if (k === "side") { shape(p, f, NN(f, [[-1.04, 0.02], [0.3, 0.9], [0.66, 1.2], [0.5, 1.42], [-0.76, 1.42]]), c, 4); p.stroke(NN(f, [[-0.96, 0.12], [-0.7, 1.36]]), 2.6 * u, TRIM); return; }
  for (const s of [-1, 1]) { const q = f.view.q, m = (P: P2[]) => NN(f, P.map(([x, y]) => [s * x - 0.1 * q, y] as P2)); shape(p, f, m([[1.0, 0.3], [0.5, 0.8], [0.04, 1.3], [0.3, 1.56], [0.62, 1.62], [0.98, 1.44]]), c, 4); p.stroke(m([[0.97, 0.42], [0.92, 1.4], [0.62, 1.56], [0.32, 1.5], [0.08, 1.32]]), 2.6 * u, TRIM); }
};
export const CHANCELLOR: CastChar = {
  name: "Chancellor", seed: 32, rest: "wow", look: 0.9, torso: 0.92,
  outfit: { ...CAST_BASE, skin: "#a56c45", jacket: COAT, skirt: { col: "#2a7276", len: 0.5 }, pants: "#3b3a4c", boots: "#5b3a28" },
  head: { top: 2, jaw: 2.1, egg: -0.12, map: (x, y) => [x * 0.95, y < 0 ? y * 1.12 : y] },
  brow: { col: HAIR, w: 6.5, len: 1.1, lift: 6 },
  hem: (p, pts, u, v) => { hemBand(p, pts, 4, TRIM, u, 1.4); if (v.kind === "front") seam(p, pts, 0.3 * v.t, INK, 2, u); },
  suit: (p, f) => {
    const u = f.u, c = mix(COAT, "#ffffff", 0.12);
    if (f.view.kind === "back") { p.stroke(NN(f, [[0, 0.4], [0, 1.1]]), 1.8 * u, mix(COAT, INK, 0.5)); return; }
    p.poly(onChest(f, [[-0.3, -0.25], [0.3, -0.25], [0, 0.36]]), "#fff8ea", 1.8 * u);
    p.poly(onChest(f, [[-0.16, 0.06], [0, 0.13], [0.16, 0.06], [0.18, 0.24], [0, 0.16], [-0.18, 0.24]]), "#d9503f", 1.6 * u);
    for (const s of [-1, 1]) p.poly(onChest(f, [[s * 0.24, -0.25], [s * 0.86, -0.25], [s * 0.6, 0.16], [0, 0.42]]), c, 2 * u);
    p.stroke(onChest(f, [[0, 0.4], [0, 1.1]], false), 1.9 * u, INK);
    for (let i = 0; i < 3; i++) for (const s of [-0.17, 0.17]) if (facesUs(f, s)) { const [x, y] = N(f, turn(f, s), 0.52 + i * 0.19); p.dot(x, y, 3.4 * u, INK); p.dot(x, y, 2.1 * u, TRIM); }
  },
  behind: (p, f) => { if (f.view.kind === "front") curls(p, f, [...L, ...R].map(([x, y, r]) => [x - 0.1 * f.view.q, y, r] as Curl), HAIR, LINE, 0.86); collar(p, f); },
  hair: (p, f) => {
    if (f.view.kind === "side") curls(p, f, S, HAIR, LINE, 0.86);
    else if (f.view.kind === "back") {
      curls(p, f, [...L, [-0.66, 0.2, 0.3], [-0.24, 0.28, 0.3], [0.24, 0.28, 0.3], [0.66, 0.2, 0.3], ...R], HAIR, LINE, 0.86);
      shape(p, f, NN(f, [[-1.02, 0.4], [-0.5, 0.6], [0, 0.66], [0.5, 0.6], [1.02, 0.4], [0.84, 1.42], [-0.84, 1.42]]), mix(COAT, "#ffffff", 0.12), 4);
    } else if (Math.abs(f.view.q) > 0.4) { const m = f.view.q < 0 ? 1 : -1; curls(p, f, [[m * 0.86, 0.2, 0.22], [m * 0.96, -0.08, 0.27], [m * 0.9, -0.38, 0.24]], HAIR, LINE, 0.86); } // the tuft on the side turned to us
    if (f.view.kind !== "back") { const d = f.view.kind === "side" ? 0.3 : 0.3 * f.view.q; p.stroke(spline(NN(f, [[d - 0.02, -1.1], [d + 0.05, -1.32], [d + 0.2, -1.36]])), 3 * f.u, INK); p.stroke(spline(NN(f, [[d + 0.1, -1.1], [d + 0.2, -1.22], [d + 0.34, -1.2]])), 2.6 * f.u, INK); } // two last hairs
  },
  glass: (p, f) => {
    const u = f.u, E = eyesOf(f);
    for (const e of E) { const w = 14.2 * u * e.k, h = 16 * u; p.ell(e.x, e.y, w, h, "rgba(235,248,255,0.05)", 0); p.arc(e.x, e.y, w, h, 0, 360, 5.4 * u, INK); p.arc(e.x, e.y, w, h, 0, 360, 2.8 * u, TRIM); p.stroke([[e.x + w * 0.35, e.y - h * 0.62], [e.x + w * 0.66, e.y - h * 0.2]], 2.4 * u, "rgba(255,255,255,0.95)"); }
    if (E.length === 1) p.stroke([[E[0].x - 15 * u, E[0].y - 2 * u], [f.cx - 0.3 * f.a, f.cy - 3 * u]], 3 * u, INK);
  },
};
