// KORVEN: a high flat-top block of slicked-back black hair over closely shaved sides, round face, thick brows, broad body, buttoned black suit with a stand collar.
import { CAST_BASE, CastChar, Edges, INK, N, NN, P2, bump, cap, facesUs, hairMass, mix, onChest, shape, strands, table, turn } from "./kit";

const HAIR = "#29242f", LINE = "#6a6376", SUIT = "#33343f", SKIN = "#f3c698";
const FR: Edges = { top: [[-0.95, -0.36], [-1.02, -0.8], [-1.01, -1.24], [-0.82, -1.5], [0, -1.62], [0.82, -1.5], [1.01, -1.24], [1.02, -0.8], [0.95, -0.36]], low: [[-0.95, -0.36], [-0.78, -0.56], [-0.54, -0.56], [-0.3, -0.68], [0, -0.62], [0.3, -0.68], [0.54, -0.56], [0.78, -0.56], [0.95, -0.36]] };
const SD: Edges = { top: [[-0.98, -0.12], [-1.1, -0.6], [-1.06, -1.05], [-0.78, -1.34], [-0.1, -1.54], [0.56, -1.66], [0.92, -1.5], [1.02, -1.08], [0.93, -0.56]], low: [[-0.98, -0.12], [-0.74, -0.26], [-0.48, -0.24], [-0.24, -0.38], [0, -0.34], [0.24, -0.5], [0.48, -0.5], [0.72, -0.62], [0.93, -0.56]] };
const BK: Edges = { top: [[-0.97, -0.12], [-1.04, -0.65], [-1.02, -1.15], [-0.82, -1.44], [0, -1.56], [0.82, -1.44], [1.02, -1.15], [1.04, -0.65], [0.97, -0.12]], low: [[-0.97, -0.12], [-0.74, -0.06], [-0.5, 0.06], [-0.24, 0.02], [0, 0.12], [0.24, 0.02], [0.5, 0.06], [0.74, -0.06], [0.97, -0.12]] };
const shaved = table([[0, -0.6], [40, -0.52], [58, -0.16], [74, 0.1], [90, 0.06], [104, -0.04], [124, 0.12], [180, 0.4]]);

export const KORVEN: CastChar = {
  name: "Korven", seed: 24, rest: "neutral", torso: 1.16,
  outfit: { ...CAST_BASE, skin: SKIN, jacket: SUIT, pants: "#33343f", boots: "#241726" },
  head: { top: 2, jaw: 2.5, egg: 0.05, map: (x, y) => [x * (1.04 + 0.05 * bump(y, 0.4, 0.4)), y] },
  brow: { col: INK, w: 8.2, len: 0.98 },
  suit: (p, f) => {
    const u = f.u, lit = mix(SUIT, "#ffffff", 0.16), seam = mix(SUIT, "#000000", 0.45);
    if (f.view.kind === "back") { p.poly(NN(f, [[-0.6, -0.2], [0.6, -0.2], [0.55, 0.13], [-0.55, 0.13]]), lit, 2 * u); return; }
    p.stroke(onChest(f, [[0, 0.1], [0, 1.1]], false), 2.2 * u, seam);
    for (const s of [-1, 1]) {
      p.poly(onChest(f, [[s * 0.015, 0.16], [s * 0.05, -0.1], [s * 0.6, -0.12], [s * 0.54, 0.1]]), lit, 2 * u); // stand collar
      p.poly(onChest(f, [[s * 0.28, 0.4], [s * 0.7, 0.4], [s * 0.7, 0.62], [s * 0.28, 0.62]]), mix(SUIT, "#ffffff", 0.05), 1.7 * u);
      p.poly(onChest(f, [[s * 0.26, 0.38], [s * 0.72, 0.38], [s * 0.72, 0.455], [s * 0.49, 0.5], [s * 0.26, 0.455]]), lit, 1.7 * u);
    }
    if (facesUs(f, 0)) for (let i = 0; i < 4; i++) { const [x, y] = N(f, turn(f, 0), 0.27 + i * 0.2); p.dot(x, y, 3.6 * u, INK); p.dot(x, y, 2.4 * u, "#8b8a99"); }
  },
  hair: (p, f) => {
    shape(p, f, cap(f, shaved, () => 1.0), mix(SKIN, HAIR, 0.62), 0, 0.85, 0.35, false);
    shape(p, f, hairMass(f, FR, SD, BK), HAIR, 4.4, 0.8, 0.4);
    const k = f.view.kind, d = k === "side" ? 0 : 0.14 * f.view.q; // slicked back
    strands(p, f, k === "side" ? [[[0.8, -0.7], [0.66, -0.96], [0, -0.92], [-0.82, -0.5]], [[0.9, -0.96], [0.6, -1.2], [-0.1, -1.14], [-0.84, -0.8]], [[0.82, -1.3], [0.3, -1.4], [-0.6, -1.12]]]
      : k === "back" ? [[[-0.6, -1.3], [-0.66, -0.7], [-0.6, -0.16]], [[-0.2, -1.4], [-0.22, -0.7], [-0.2, -0.1]], [[0.2, -1.4], [0.22, -0.7], [0.2, -0.1]], [[0.6, -1.3], [0.66, -0.7], [0.6, -0.16]]]
      : ([-0.66, -0.4, -0.13, 0.13, 0.4, 0.66].map((x, i) => [[x + d, -0.72 - (i % 2) * 0.05], [x * 1.12 + d * 0.6, -1.0], [x * 1.02 + d * 0.3, -1.32 - 0.08 * (1 - Math.abs(x))]]) as P2[][]), LINE, 2);
  },
};
