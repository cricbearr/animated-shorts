// SHENRO: round full cheeks, neat side-parted short black hair, smaller half-lidded eyes, a gentle smile, dark suit and red tie.
import { CAST_BASE, CastChar, Edges, P2, bump, NN, cap, hairMass, spline, strands, suit, table, union } from "./kit";

const HAIR = "#221d29", LINE = "#6a6478", SUIT = "#30394f";
const nape = table([[0, -0.6], [48, -0.5], [62, -0.2], [74, 0.08], [86, 0.1], [98, -0.02], [120, 0.14], [180, 0.46]]);
// the combed top: a low rise from the part (his left) over to the other side
const FR: Edges = { top: [[-0.97, -0.08], [-1.05, -0.5], [-0.94, -0.92], [-0.5, -1.2], [0.06, -1.25], [0.5, -1.14], [0.88, -0.86], [1.04, -0.48], [0.97, -0.08]], low: [[-0.97, -0.08], [-0.86, -0.38], [-0.52, -0.52], [0, -0.6], [0.4, -0.76], [0.66, -0.62], [0.97, -0.08]] };
const SD: Edges = { top: [[-0.96, 0.3], [-1.08, -0.16], [-1.0, -0.7], [-0.56, -1.1], [0, -1.24], [0.46, -1.22], [0.84, -1.04], [1.02, -0.78], [0.92, -0.52]], low: [[-0.96, 0.3], [-0.6, 0.0], [-0.2, -0.3], [0.1, -0.44], [0.4, -0.54], [0.7, -0.58], [0.92, -0.52]] };
const BK: Edges = { top: [[-0.98, 0.1], [-1.06, -0.36], [-0.95, -0.84], [-0.5, -1.14], [0, -1.22], [0.5, -1.15], [0.95, -0.84], [1.06, -0.36], [0.98, 0.1]], low: [[-0.98, 0.1], [-0.6, 0.2], [-0.3, 0.24], [0, 0.26], [0.3, 0.24], [0.6, 0.2], [0.98, 0.1]] };

export const SHENRO: CastChar = {
  name: "Shenro", seed: 25, rest: "smug", torso: 1.08, eyes: 0.82,
  outfit: { ...CAST_BASE, skin: "#f4cda0", jacket: SUIT, pants: "#30394f", boots: "#241726" },
  head: { top: 1.95, jaw: 2.55, egg: 0.02, map: (x, y) => [x * (0.99 + 0.11 * bump(y, 0.38, 0.38)), y] },
  brow: { col: HAIR, w: 5.4, len: 0.95, lift: -2 },
  mouth: { smirk: (p, x, y, u, k) => { p.arc(x, y - 3.4 * u, 8.6 * u * k, 4.4 * u, 18, 162, 3.8 * u); } },
  suit: suit({ jacket: SUIT, shirt: "#ffffff", tie: "#c92a35", v: 0.6 }),
  hair: (p, f) => {
    union(p, f, [cap(f, nape, () => 1.02), hairMass(f, FR, SD, BK)], HAIR, 2.1, 0.8);
    const k = f.view.kind, q = f.view.q;
    if (k === "front") { const m = 0.24 * q; strands(p, f, [[[0.42 + m, -0.78], [0.4 + m * 0.8, -0.96], [0.34 + m * 0.5, -1.1]]], "#cfc8d6", 2.6); strands(p, f, [[[0.22 + m, -0.84], [-0.24 + m, -0.86], [-0.68 + m * 0.6, -0.66]], [[0.16 + m * 0.7, -1.04], [-0.3 + m * 0.7, -1.02], [-0.72 + m * 0.5, -0.82]]] as P2[][], LINE, 1.8); }
    else if (k === "side") strands(p, f, [[[0.76, -0.8], [0.2, -0.86], [-0.5, -0.6]], [[0.56, -1.02], [0, -1.02], [-0.62, -0.8]]], LINE, 1.8);
    else strands(p, f, [[[-0.4, -0.86], [-0.5, -0.3]], [[0, -0.92], [0, -0.26]], [[0.4, -0.86], [0.5, -0.3]]], LINE, 1.8);
    if (k !== "back") { // full cheeks: a short soft line under each eye's outer side
      const c = k === "side" ? [[0.18, 1]] : [[-0.66 + 0.3 * q, 1], [0.66 + 0.3 * q, -1]];
      for (const [x, s] of c) if (Math.abs(x) < 0.86) p.stroke(spline(NN(f, [[x - s * 0.13, 0.3], [x, 0.23], [x + s * 0.12, 0.27], [x + s * 0.17, 0.36]])), 2.1 * f.u, "rgba(176,96,60,0.6)");
    }
  },
};
