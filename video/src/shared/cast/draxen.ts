// DRAXEN: swept-back golden-blond hair that juts over his forehead, orange tan, pursed lips, navy suit, a red tie that hangs far past the jacket.
import { CAST_BASE, CastChar, Edges, bump, hairMass, mix, shape, strands, suit, tie, onChest, NN, P2, INK } from "./kit";

const HAIR = "#f4bf3f", LINE = "#c88a1e", NAVY = "#2c3f7c", RED = "#e3262e";
const FR: Edges = { top: [[-1.0, 0.02], [-1.16, -0.5], [-1.1, -1.04], [-0.62, -1.42], [0.08, -1.56], [0.78, -1.44], [1.24, -1.06], [1.17, -0.5], [1.0, 0.02]], low: [[-1.0, 0.02], [-0.93, -0.36], [-0.78, -0.56], [-0.4, -0.6], [0.1, -0.68], [0.6, -0.72], [0.88, -0.54], [0.95, -0.34], [1.0, 0.02]] };
const SD: Edges = { top: [[-0.92, 0.6], [-1.3, 0.24], [-1.22, -0.5], [-0.82, -1.14], [-0.1, -1.42], [0.62, -1.48], [1.2, -1.24], [1.42, -0.86], [1.12, -0.62]], low: [[-0.92, 0.6], [-0.5, 0.36], [-0.2, 0.2], [0.02, -0.3], [0.24, -0.56], [0.5, -0.66], [0.74, -0.7], [0.94, -0.68], [1.12, -0.62]] };
const BK: Edges = { top: [[-0.95, 0.42], [-1.18, -0.2], [-1.14, -0.9], [-0.64, -1.36], [0, -1.5], [0.64, -1.4], [1.18, -0.96], [1.18, -0.2], [0.95, 0.42]], low: [[-0.95, 0.42], [-0.74, 0.66], [-0.5, 0.56], [-0.2, 0.72], [0, 0.6], [0.24, 0.74], [0.5, 0.58], [0.74, 0.66], [0.95, 0.42]] };
const S = suit({ jacket: NAVY, shirt: "#ffffff", tie: RED, v: 0.58, buttons: 0 });

export const DRAXEN: CastChar = {
  name: "Draxen", seed: 22, rest: "neutral", torso: 1.08,
  outfit: { ...CAST_BASE, skin: "#f0a35c", jacket: NAVY, pants: "#2c3f7c", boots: "#2a2230" },
  head: { top: 2.1, jaw: 2.8, egg: 0.0, map: (x, y) => [x * (1.02 + 0.05 * bump(y, 0.5, 0.35)), y] },
  brow: { col: "#d9992a", w: 7.6, len: 1.1 },
  mouth: { // pursed: a small pushed-out pair of lips
    dash: (p, x, y, u, k) => {
      const w = 7.2 * u * (0.45 + 0.55 * k), q: P2[] = [[x - w, y + 1 * u], [x - w * 0.45, y - 4.6 * u], [x, y - 3 * u], [x + w * 0.45, y - 4.6 * u], [x + w, y + 1 * u], [x + w * 0.5, y + 5.6 * u], [x - w * 0.5, y + 5.6 * u]];
      p.poly(q, "#dd7466", 2.6 * u); p.stroke([[x - w * 0.62, y + 0.8 * u], [x, y + 1.6 * u], [x + w * 0.62, y + 0.8 * u]], 2 * u);
      for (const s of [-1, 1]) p.stroke([[x + s * (w + 3.4 * u), y - 2.5 * u], [x + s * (w + 4.4 * u), y + 3 * u]], 1.8 * u, "rgba(120,50,20,0.55)");
    },
  },
  suit: S,
  underTorso: (p, f) => { if (f.view.kind === "back") tie(p, { ...f, psi: 0 }, mix(RED, INK, 0.15), 1.42, 0.17, 2.6); }, // from behind its tip still shows under the hem
  overTorso: (p, f) => {
    if (f.view.kind === "side") p.poly(NN(f, [[0.76, 0.17], [0.86, 0.17], [1.06, 1.26], [0.94, 1.42], [0.8, 1.26]]), RED, 2.6 * f.u); // hanging off the front of his belly
    else if (f.view.kind === "front") p.poly(onChest(f, [[-0.075, 0.17], [0.075, 0.17], [0.19, 1.26], [0, 1.42], [-0.19, 1.26]]), RED, 2.6 * f.u);
  },
  hair: (p, f) => {
    shape(p, f, hairMass(f, FR, SD, BK), HAIR, 4.4, 0.72, 0.4);
    const k = f.view.kind, q = f.view.q;
    if (k === "side") strands(p, f, [[[1.18, -0.86], [0.5, -1.06], [-0.3, -0.98], [-0.98, -0.4]], [[0.96, -1.16], [0.3, -1.26], [-0.5, -1.04]], [[0.3, -0.76], [-0.3, -0.62], [-0.86, 0.06]]], LINE, 2);
    else if (k === "back") strands(p, f, [[[-0.76, -0.86], [-0.5, -0.2], [-0.42, 0.4]], [[0, -1.2], [0.05, -0.4], [0, 0.4]], [[0.76, -0.86], [0.52, -0.2], [0.44, 0.4]]], LINE, 2);
    else { const d = 0.16 * q, m = q < 0 ? -1 : 1; strands(p, f, ([[[-0.86, -0.72], [-0.3, -0.94], [0.44, -0.98], [0.98, -0.8]], [[-0.8, -1.0], [-0.2, -1.22], [0.5, -1.26], [1.0, -1.06]], [[-0.4, -1.32], [0.1, -1.42], [0.6, -1.38]]] as P2[][]).map((l) => l.map(([x, y]) => [m * x + d * 0.4, y] as P2)), LINE, 2); }
  },
};
