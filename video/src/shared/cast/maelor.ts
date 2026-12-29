// MAELOR: carefully styled dark-brown hair with a lifted front, sharp angular jaw, bright young eyes, dark fitted suit and dark tie.
import { CAST_BASE, CastChar, Edges, P2, cap, hairMass, strands, suit, table, union } from "./kit";

const HAIR = "#53331f", LINE = "#8f6240", SUIT = "#27335a";
const nape = table([[0, -0.6], [46, -0.52], [58, -0.2], [70, 0.16], [80, 0.26], [92, 0.02], [118, 0.14], [180, 0.46]]);
const FR: Edges = { top: [[-0.96, -0.06], [-1.06, -0.52], [-1.0, -0.98], [-0.56, -1.34], [0.06, -1.5], [0.6, -1.42], [1.0, -1.06], [1.06, -0.52], [0.96, -0.06]], low: [[-0.96, -0.06], [-0.84, -0.46], [-0.5, -0.6], [0, -0.7], [0.48, -0.67], [0.82, -0.5], [0.96, -0.06]] };
const SD: Edges = { top: [[-0.96, 0.3], [-1.09, -0.16], [-1.04, -0.74], [-0.6, -1.14], [0.04, -1.34], [0.62, -1.46], [1.06, -1.3], [1.16, -0.96], [0.92, -0.6]], low: [[-0.96, 0.3], [-0.6, 0.0], [-0.2, -0.28], [0.1, -0.46], [0.42, -0.6], [0.7, -0.66], [0.92, -0.6]] };
const BK: Edges = { top: [[-0.97, 0.1], [-1.06, -0.4], [-1.0, -0.9], [-0.54, -1.26], [0, -1.38], [0.54, -1.3], [1.0, -0.94], [1.06, -0.4], [0.97, 0.1]], low: [[-0.97, 0.1], [-0.6, 0.2], [-0.3, 0.24], [0, 0.26], [0.3, 0.24], [0.6, 0.2], [0.97, 0.1]] };

export const MAELOR: CastChar = {
  name: "Maelor", seed: 27, rest: "smile", torso: 0.9,
  outfit: { ...CAST_BASE, skin: "#f3c9a4", jacket: SUIT, pants: "#27335a", boots: "#241726" },
  // straight cheeks to a jaw corner, then a clean cut to a narrow chin
  head: { top: 2, jaw: 4.2, egg: 0, map: (x, y) => { const lim = y < 0.1 ? 0.97 : y < 0.46 ? 0.97 - 0.16 * (y - 0.1) : 0.912 - 1.42 * (y - 0.46) ** 1.4; return [Math.sign(x) * Math.min(Math.abs(x) * 0.97, lim), y > 0 ? y * 1.06 : y]; } },
  brow: { col: "#3f2616", w: 6, len: 1.1 },
  suit: suit({ jacket: SUIT, shirt: "#ffffff", tie: "#1c2238", v: 0.56 }),
  hair: (p, f) => {
    union(p, f, [cap(f, nape, () => 1.02), hairMass(f, FR, SD, BK)], HAIR, 2.1, 0.74);
    const k = f.view.kind, q = f.view.q, s = q < 0 ? -1 : 1, d = 0.12 * q;
    if (k === "front") strands(p, f, ([[[-0.52, -0.78], [-0.1, -1.0], [0.46, -1.08], [0.76, -0.96]], [[-0.62, -0.96], [-0.2, -1.2], [0.36, -1.28]], [[-0.1, -0.78], [0.3, -0.86], [0.7, -0.76]]] as P2[][]).map((l) => l.map(([x, y]) => [s * x + d, y] as P2)), LINE, 2);
    else if (k === "side") strands(p, f, [[[1.0, -0.86], [0.5, -1.08], [-0.3, -0.92], [-0.8, -0.46]], [[0.86, -1.18], [0.3, -1.2], [-0.4, -1.04]], [[0.5, -0.76], [0, -0.7], [-0.5, -0.4]]], LINE, 2);
    else strands(p, f, [[[-0.44, -1.0], [-0.52, -0.24]], [[0, -1.08], [0, -0.18]], [[0.44, -1.0], [0.52, -0.24]]], LINE, 1.8);
  },
};
