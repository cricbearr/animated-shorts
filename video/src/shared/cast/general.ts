// THE GENERAL: square jaw, a peaked cap pulled level with the brows, a spotless green uniform, gold shoulder boards and a long row of very small medals.
import { CAST_BASE, CastChar, Edges, Frame, INK, P2, cap, facesUs, hairMass, mix, N, NN, onChest, shape, spline, table, turn } from "./kit";
import { Pen } from "../actor/rig/toon";

const GREEN = "#4f7d46", GOLD = "#f2c445", RED = "#d8433b", HAIR = "#8d8f96";
const nape = table([[0, -0.6], [50, -0.5], [66, -0.2], [80, 0.12], [94, 0.1], [104, 0.0], [124, 0.18], [180, 0.44]]);
const FR: Edges = { top: [[-1.02, -0.62], [-1.3, -1.0], [-1.18, -1.3], [-0.6, -1.5], [0, -1.6], [0.6, -1.5], [1.18, -1.3], [1.3, -1.0], [1.02, -0.62]], low: [[-1.02, -0.62], [-0.5, -0.56], [0, -0.54], [0.5, -0.56], [1.02, -0.62]] };
const SD: Edges = { top: [[-1.02, -0.5], [-1.2, -0.78], [-1.06, -1.12], [-0.5, -1.36], [0.1, -1.56], [0.7, -1.66], [1.16, -1.5], [1.24, -1.16], [1.0, -0.66]], low: [[-1.02, -0.5], [-0.5, -0.52], [0, -0.56], [0.5, -0.6], [1.0, -0.66]] };
const BFR: Edges = { top: [[-1.03, -0.86], [-0.5, -0.8], [0, -0.78], [0.5, -0.8], [1.03, -0.86]], low: [[-1.02, -0.56], [-0.5, -0.5], [0, -0.48], [0.5, -0.5], [1.02, -0.56]] };
const BSD: Edges = { top: [[-1.04, -0.74], [-0.5, -0.76], [0, -0.8], [0.5, -0.84], [1.01, -0.9]], low: [[-1.02, -0.46], [-0.5, -0.48], [0, -0.52], [0.5, -0.56], [1.0, -0.62]] };
const hat = (p: Pen, f0: Frame) => {
  const f = { ...f0, cy: f0.cy - 0.11 * f0.b }; // worn high enough to show the brows
  const u = f.u, k = f.view.kind, q = f.view.q;
  shape(p, f, hairMass(f, FR, SD, FR), GREEN, 4.4, 0.7);
  p.poly(hairMass(f, BFR, BSD, BFR), RED, 3.4 * u);
  if (k === "back") return;
  // the peak: a short black shield over the brows
  if (k === "side") p.poly(spline(NN(f, [[0.5, -0.6], [1.0, -0.66], [1.4, -0.44], [1.36, -0.36], [0.96, -0.46], [0.56, -0.48]]), true), INK, 2 * u);
  else { const d = 0.34 * q, w = 0.74 - 0.1 * Math.abs(q); p.poly(spline(NN(f, [[d - w, -0.55], [d, -0.5], [d + w, -0.55], [d + w * 0.8, -0.4], [d, -0.29], [d - w * 0.8, -0.4]]), true), INK, 2 * u); p.stroke(spline(NN(f, [[d - w * 0.5, -0.41], [d, -0.36], [d + w * 0.5, -0.41]])), 2 * u, "#6a6472"); }
  const [x, y] = N(f, k === "side" ? 0.88 : 0.52 * q, k === "side" ? -1.12 : -1.1), r = 9 * u, sq = k === "side" ? 0.5 : 1; // a plain gold star, no real badge
  p.poly(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * Math.PI - Math.PI / 2, l = i % 2 ? r * 0.46 : r; return [x + Math.cos(a) * l * sq, y + Math.sin(a) * l] as P2; }), GOLD, 2 * u);
};
export const GENERAL: CastChar = {
  name: "General", seed: 33, rest: "stern", torso: 1.1,
  outfit: { ...CAST_BASE, skin: "#dfa577", jacket: GREEN, pants: "#4f7d46", boots: "#241726" },
  head: { top: 2.6, jaw: 4.2, egg: 0.06, bulge: 0.3 },
  brow: { col: HAIR, w: 8, len: 1.05, lift: -1 },
  mouth: { dash: (p, x, y, u, k) => { p.stroke([[x - 10 * u * k, y], [x + 10 * u * k, y]], 4 * u); p.stroke([[x, y + 12 * u], [x, y + 17 * u]], 2.4 * u, "rgba(110,55,35,0.6)"); } },
  suit: (p, f) => {
    const u = f.u, lit = mix(GREEN, "#ffffff", 0.16);
    if (f.view.kind === "back") { p.poly(NN(f, [[-0.6, -0.2], [0.6, -0.2], [0.55, 0.13], [-0.55, 0.13]]), lit, 2 * u); p.stroke(NN(f, [[-1.1, 0.8], [1.1, 0.8]]), 10 * u, INK); p.stroke(NN(f, [[-1.1, 0.8], [1.1, 0.8]]), 6.4 * u, "#7a4a2c"); return; }
    p.stroke(onChest(f, [[0, 0.1], [0, 1.1]], false), 2 * u, mix(GREEN, INK, 0.5));
    for (const s of [-1, 1]) p.poly(onChest(f, [[s * 0.02, 0.15], [s * 0.04, -0.1], [s * 0.6, -0.12], [s * 0.52, 0.1]]), RED, 2 * u);
    for (let i = 0; i < 2; i++) if (facesUs(f, 0)) { const [x, y] = N(f, turn(f, 0), 0.32 + i * 0.22); p.dot(x, y, 3.6 * u, INK); p.dot(x, y, 2.3 * u, GOLD); }
    const B = onChest(f, [[-1, 0.8], [1, 0.8]], false); p.stroke(B, 10 * u, INK); p.stroke(B, 6.4 * u, "#7a4a2c"); if (facesUs(f, 0)) { const [x, y] = N(f, turn(f, 0), 0.8); p.poly([[x - 6 * u, y - 5 * u], [x + 6 * u, y - 5 * u], [x + 6 * u, y + 5 * u], [x - 6 * u, y + 5 * u]], GOLD, 2 * u); }
    // ten tiny medals in two rows on his left
    const C = ["#4b8fd6", "#e2604f", "#f0b63c", "#8a62b8", "#49a98a"];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const X = 0.2 + i * 0.145; if (!facesUs(f, X)) continue; const [x, y] = N(f, turn(f, X), 0.33 + r * 0.2), w = 3 * u * Math.max(0.45, Math.cos(Math.asin(X) + (f.psi * Math.PI) / 180)); p.poly([[x - w, y - 4 * u], [x + w, y - 4 * u], [x + w, y + 1.4 * u], [x - w, y + 1.4 * u]], C[(i + r * 2) % 5], 1.1 * u); p.dot(x, y + 4.4 * u, 3 * u, INK); p.dot(x, y + 4.4 * u, 2 * u, GOLD); }
  },
  overTorso: (p, f) => { // shoulder boards with a short fringe
    const u = f.u; for (const s of f.view.kind === "side" ? [0] : [-1, 1]) { const x = f.view.kind === "side" ? 0 : f.view.kind === "back" ? s * 0.78 : turn(f, s * 0.8), [a, b] = N(f, x, 0.1); for (let i = -2; i <= 2; i++) p.stroke([[a + i * 4.4 * u, b + 3 * u], [a + i * 4.8 * u, b + 10 * u]], 3.2 * u, "#c8951f"); p.ell(a, b, 13.5 * u, 5.4 * u, GOLD, 2.4 * u); }
  },
  hair: (p, f) => { shape(p, f, cap(f, nape, () => 1.02), HAIR, 3.6, 0.8); hat(p, f); },
};
