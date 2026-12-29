// KORVEN: a high flat-top block of slicked-back black hair, sides faded to the skin and in line with a square face, thick brows, broad body, buttoned black suit with a stand collar.
import { CAST_BASE, CastChar, Edges, Frame, INK, N, NN, P2, cap, facesUs, hairMass, mix, onChest, shape, strands, table, turn } from "./kit";
import { Pen } from "../actor/rig/toon";

const HAIR = "#29242f", LINE = "#6a6376", SUIT = "#33343f", SKIN = "#f3c698";
// the block stands straight up from the sides of his square face, in one line with them
const LOW: P2[] = [[-0.985, -0.4], [-0.8, -0.5], [-0.5, -0.59], [-0.2, -0.62], [0, -0.62], [0.2, -0.62], [0.5, -0.59], [0.8, -0.5], [0.985, -0.4]], NAPE: P2[] = LOW.map(([x]) => [x, -0.4]);
const FR: Edges = { top: [[-0.985, -0.4], [-0.985, -0.8], [-0.985, -1.24], [-0.88, -1.5], [0, -1.57], [0.88, -1.5], [0.985, -1.24], [0.985, -0.8], [0.985, -0.4]], low: LOW };
const SD: Edges = { top: [[-0.985, -0.4], [-0.985, -0.8], [-0.985, -1.16], [-0.86, -1.42], [0, -1.55], [0.88, -1.6], [0.985, -1.36], [0.985, -0.9], [0.985, -0.55]], low: [[-0.985, -0.4], [-0.8, -0.42], [-0.5, -0.44], [-0.2, -0.47], [0, -0.5], [0.2, -0.54], [0.5, -0.59], [0.8, -0.62], [0.985, -0.55]] };
const BK: Edges = { top: FR.top, low: NAPE };
const shaved = table([[0, -0.6], [36, -0.56], [50, -0.4], [64, 0.1], [78, 0.4], [180, 0.5]]);
/** the fade: hair colour at the block, thinning to bare skin by the ears and the nape */
const fade = (p: Pen, f: Frame) => p.clip(cap(f, shaved, () => 1), () => {
  const a = p.P(...N(f, 0, -0.42)), b = p.P(...N(f, 0, 0.36)), gr = p.g.createLinearGradient(a[0], a[1], b[0], b[1]);
  for (const [t, k] of [[0, 1], [0.18, 0.86], [0.45, 0.5], [0.72, 0.18], [1, 0]] as const) gr.addColorStop(t, `rgba(41,36,47,${k})`);
  p.path(NN(f, [[-1.2, -1.2], [1.2, -1.2], [1.2, 0.6], [-1.2, 0.6]]), true); p.g.fillStyle = gr; p.g.fill();
});

export const KORVEN: CastChar = {
  name: "Korven", seed: 24, rest: "neutral", torso: 1.16,
  outfit: { ...CAST_BASE, skin: SKIN, jacket: SUIT, pants: "#33343f", boots: "#241726" },
  head: { top: 3.6, jaw: 4, egg: 0, bulge: 0 },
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
    fade(p, f);
    const M = hairMass(f, FR, SD, BK), top = M.slice(0, 65); // no line where the block meets the fade or the forehead
    shape(p, f, M, HAIR, 0, 0.8, 0.4); p.stroke(top, 4.6 * f.u);
    const k = f.view.kind, d = k === "side" ? 0 : 0.14 * f.view.q; // slicked back
    strands(p, f, k === "side" ? [[[0.8, -0.7], [0.66, -0.96], [0, -0.92], [-0.82, -0.5]], [[0.9, -0.96], [0.6, -1.2], [-0.1, -1.14], [-0.84, -0.8]], [[0.82, -1.3], [0.3, -1.4], [-0.6, -1.12]]]
      : k === "back" ? [[[-0.6, -1.3], [-0.66, -0.7], [-0.6, -0.16]], [[-0.2, -1.4], [-0.22, -0.7], [-0.2, -0.1]], [[0.2, -1.4], [0.22, -0.7], [0.2, -0.1]], [[0.6, -1.3], [0.66, -0.7], [0.6, -0.16]]]
      : ([-0.66, -0.4, -0.13, 0.13, 0.4, 0.66].map((x, i) => [[x + d, -0.72 - (i % 2) * 0.05], [x * 1.12 + d * 0.6, -1.0], [x * 1.02 + d * 0.3, -1.32 - 0.08 * (1 - Math.abs(x))]]) as P2[][]), LINE, 2);
  },
};
