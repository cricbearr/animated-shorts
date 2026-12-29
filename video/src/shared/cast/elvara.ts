// ELVARA: long, voluminous dark-brown hair past her shoulders, oval face, big eyes with lashes, a broad bright smile, dark blazer over a plain top.
import { CAST_BASE, CastChar, Edges, INK, P2, Frame, eyesOf, hairMass, shape, spline, strands, suit } from "./kit";
import { Pen } from "../actor/rig/toon";

const HAIR = "#5a3422", LINE = "#96613f", BLAZER = "#3d3a55", TOP = "#fff1dc";
const FR: Edges = { top: [[-0.98, 1.92], [-1.5, 1.42], [-1.42, 0.7], [-1.44, 0.0], [-1.22, -0.78], [-0.68, -1.24], [0, -1.38], [0.68, -1.26], [1.22, -0.78], [1.44, 0.0], [1.42, 0.7], [1.5, 1.42], [0.98, 1.92]], low: [[-0.98, 1.92], [-0.72, 1.5], [-0.66, 1.1], [-0.5, 0.7], [0, 0.5], [0.5, 0.7], [0.66, 1.1], [0.72, 1.5], [0.98, 1.92]] };
const SD: Edges = { top: [[-1.2, 2.06], [-1.72, 1.5], [-1.58, 0.8], [-1.62, 0.1], [-1.36, -0.66], [-0.9, -1.14], [-0.2, -1.36], [0.36, -1.28], [0.76, -1.04], [0.96, -0.82], [0.98, -0.74], [0.97, -0.68], [0.94, -0.6]], low: [[-1.2, 2.06], [-0.7, 1.96], [-0.3, 1.66], [-0.24, 1.2], [-0.1, 0.8], [0.1, 0.2], [0.4, -0.3], [0.7, -0.55], [0.94, -0.6]] };
const BK: Edges = { top: [[-0.94, 2.0], [-1.52, 1.46], [-1.4, 0.7], [-1.44, 0.0], [-1.22, -0.78], [-0.68, -1.24], [0, -1.36], [0.68, -1.24], [1.22, -0.78], [1.44, 0.0], [1.4, 0.7], [1.52, 1.46], [0.94, 2.0]], low: [[-0.94, 2.0], [-0.66, 1.86], [-0.4, 2.1], [-0.18, 1.92], [0, 2.14], [0.2, 1.92], [0.42, 2.1], [0.68, 1.86], [0.94, 2.0]] };
// the parted front over the forehead and down both cheeks: its lower edge frames the face
const FR2: Edges = { top: [[-0.86, 0.96], [-1.16, 0.4], [-1.14, -0.3], [-0.9, -0.88], [-0.44, -1.14], [0.1, -1.2], [0.52, -1.12], [0.92, -0.84], [1.14, -0.3], [1.16, 0.4], [0.86, 0.96]], low: [[-0.86, 0.96], [-0.82, 0.5], [-0.8, 0.1], [-0.72, -0.26], [-0.46, -0.6], [0.12, -0.92], [0.54, -0.62], [0.76, -0.26], [0.82, 0.1], [0.83, 0.5], [0.86, 0.96]] };
const SD2: Edges = { top: [[-0.2, 1.14], [-1.0, 0.7], [-1.1, -0.2], [-0.9, -0.8], [-0.4, -1.14], [0.1, -1.22], [0.5, -1.12], [0.78, -0.95], [0.93, -0.8], [0.99, -0.7], [0.98, -0.6]], low: [[-0.2, 1.14], [-0.14, 0.8], [-0.04, 0.4], [0.02, 0.04], [0.1, -0.28], [0.26, -0.52], [0.46, -0.66], [0.66, -0.72], [0.82, -0.72], [0.92, -0.66], [0.98, -0.6]] };
const locks = (p: Pen, f: Frame, M: P2[]) => {
  const k = f.view.kind;
  if (k === "side") strands(p, f, [[[-0.5, -0.9], [-1.1, -0.2], [-1.2, 0.8], [-1.3, 1.6]], [[-0.3, -0.5], [-0.8, 0.3], [-0.86, 1.0], [-0.92, 1.7]], [[-0.3, 0.5], [-0.5, 1.1], [-0.56, 1.64]]], LINE, 2.2, M);
  else if (k === "back") strands(p, f, [[[-0.7, -0.8], [-1.06, 0.1], [-1.0, 0.9], [-1.1, 1.5]], [[-0.24, -0.9], [-0.5, 0.2], [-0.42, 1.0], [-0.5, 1.7]], [[0.24, -0.9], [0.5, 0.2], [0.42, 1.0], [0.5, 1.7]], [[0.7, -0.8], [1.06, 0.1], [1.0, 0.9], [1.1, 1.5]]], LINE, 2.2, M);
  else strands(p, f, [[[-1.16, 0.2], [-1.12, 0.8], [-1.22, 1.4], [-1.0, 1.7]], [[1.16, 0.2], [1.12, 0.8], [1.22, 1.4], [1.0, 1.7]], [[-0.92, 1.0], [-0.94, 1.4]], [[0.92, 1.0], [0.94, 1.4]]], LINE, 2.2, M);
};
/** the broad smile: a wide row of teeth, corners up, a soft lower lip */
const smile = (p: Pen, x: number, y: number, u: number, k: number) => {
  const w = 15.5 * u * k, q = [...spline([[x - w, y - 5 * u], [x - w * 0.5, y - 2 * u], [x, y - 1.2 * u], [x + w * 0.5, y - 2 * u], [x + w, y - 5 * u]] as P2[]), ...spline([[x + w, y - 5 * u], [x + w * 0.62, y + 4.6 * u], [x, y + 8 * u], [x - w * 0.62, y + 4.6 * u], [x - w, y - 5 * u]] as P2[])];
  p.stroke(spline([[x - w * 0.5, y + 7.4 * u], [x, y + 10 * u], [x + w * 0.5, y + 7.4 * u]] as P2[]), 3.6 * u, "#c65a58");
  p.poly(q, "#ffffff", 3 * u);
};

export const ELVARA: CastChar = {
  name: "Elvara", seed: 28, rest: "smile", torso: 0.88,
  outfit: { ...CAST_BASE, skin: "#e0a478", jacket: BLAZER, pants: "#3d3a55", boots: "#241726" },
  head: { top: 2, jaw: 2.1, egg: -0.08, map: (x, y) => [x * 0.94, y > 0 ? y * 1.06 : y] }, rearHair: true,
  brow: { col: "#3e2216", w: 5.6, len: 1.16, lift: 1.5 },
  mouth: { smirk: smile },
  suit: suit({ jacket: BLAZER, shirt: TOP, v: 0.66, collar: false }),
  behind: (p, f) => { if (f.view.kind !== "back") { const M = hairMass(f, FR, SD, BK, 0.2); shape(p, f, M, HAIR, 4.4, 0.7, 0.4); locks(p, f, M); } },
  hair: (p, f) => {
    if (f.view.kind === "back") { const M = hairMass(f, FR, SD, BK, 0.16); shape(p, f, M, HAIR, 4.4, 0.7, 0.4); locks(p, f, M); return; }
    // joined to the mass behind: only the edge round the face gets a line
    const E = hairMass(f, FR2, SD2, FR2, 0.4); p.poly(E, HAIR, 0); p.stroke(E.slice(E.length / 2), 4 * f.u);
    const d = 0.24 * f.view.q; if (f.view.kind === "front") strands(p, f, [[[0.08 + d, -1.0], [-0.36 + d, -0.84], [-0.82 + d * 0.4, -0.34]], [[0.18 + d, -1.0], [0.5 + d, -0.84], [0.88 + d * 0.4, -0.34]]], LINE, 2, E);
  },
  glass: (p, f) => { for (const e of eyesOf(f)) for (const [a, l] of [[-0.5, 5], [-0.95, 4.4]] as const) { // lashes
    const x = e.x + e.s * Math.cos(a) * 11 * f.u * e.k, y = e.y + Math.sin(a) * 12.4 * f.u; p.stroke([[x, y], [x + e.s * l * f.u * e.k, y - l * 0.62 * f.u]], 2.8 * f.u, INK); } },
};
