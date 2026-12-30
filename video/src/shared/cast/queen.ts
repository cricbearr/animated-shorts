// THE QUEEN: an enormous violet hat with a gold band and a sweeping feather, long dark hair, pearls, a plum gown. Can sleep standing, eyes open.
import { CAST_BASE, CastChar, Edges, Frame, INK, N, NN, P2, hairMass, mix, onChest, shape, spline, strands } from "./kit";
import { Pen } from "../actor/rig/toon";
import { hemBand, lashes } from "./parts";

const HAIR = "#33233f", LINE = "#6d5480", GOWN = "#8c3f8f", HAT = "#6a3fb0", GOLD = "#f3c548", PLUME = "#ff8fb8", LIP = "#c33f57";
const FR: Edges = { top: [[-0.6, 1.62], [-1.06, 1.4], [-1.16, 0.7], [-1.16, 0.0], [-1.04, -0.6], [0, -1.05], [1.04, -0.6], [1.16, 0.0], [1.16, 0.7], [1.06, 1.4], [0.6, 1.62]], low: [[-0.6, 1.62], [-0.5, 1.1], [0, 0.7], [0.5, 1.1], [0.6, 1.62]] };
const SD: Edges = { top: [[-0.7, 1.74], [-1.24, 1.5], [-1.3, 0.8], [-1.26, 0.0], [-1.06, -0.6], [-0.2, -1.05], [0.4, -0.95], [0.7, -0.8], [0.8, -0.7], [0.8, -0.6], [0.8, -0.5]], low: [[-0.7, 1.74], [-0.16, 1.5], [0.0, 0.8], [0.1, 0.0], [0.8, -0.5]] };
const SIDELOCK: Edges = { top: [[-0.98, 0.72], [-1.06, 0.2], [-1.04, -0.4], [0, -1.04], [1.04, -0.4], [1.06, 0.2], [0.98, 0.72]], low: [[-0.98, 0.72], [-0.88, 0.2], [-0.74, -0.24], [0, -0.66], [0.74, -0.24], [0.88, 0.2], [0.98, 0.72]] };
const SLS: Edges = { top: [[-0.2, 1.2], [-1.06, 0.6], [-1.04, -0.4], [-0.2, -1.04], [0.5, -0.94], [0.84, -0.7], [0.9, -0.5]], low: [[-0.2, 1.2], [-0.06, 0.6], [0.02, 0.04], [0.2, -0.3], [0.5, -0.5], [0.74, -0.52], [0.9, -0.5]] };
const hat = (p: Pen, f: Frame) => {
  const u = f.u, k = f.view.kind, m = k === "back" ? -1 : 1, tilt = (m * -7 * Math.PI) / 180, d = k === "side" ? 0 : k === "back" ? 0 : 0.1 * f.view.q;
  const R = (x: number, y: number): P2 => { const [X, Y] = N(f, d, -0.72); return [X + (x * Math.cos(tilt) - y * Math.sin(tilt)) * f.a, Y + (x * Math.sin(tilt) + y * Math.cos(tilt)) * f.a]; };
  const plume = () => { const s = spline(([[0.5, -0.24], [0.98, -0.62], [1.36, -0.66], [1.66, -0.36], [1.7, 0.0]] as P2[]).map(([x, y]) => R(m * x, y))), n = s.length, L: P2[] = [], Q: P2[] = []; s.forEach((c, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (4 + 17 * Math.sin(Math.PI * Math.min(1, 0.12 + (i / (n - 1)) * 0.86)) ** 0.8 * (i % 4 === 3 ? 0.8 : 1)) * u; L.push([c[0] - ((b[1] - a[1]) / l) * w, c[1] + ((b[0] - a[0]) / l) * w]); Q.push([c[0] + ((b[1] - a[1]) / l) * w, c[1] - ((b[0] - a[0]) / l) * w]); }); p.poly([...L, ...Q.reverse()], PLUME, 3.4 * u); p.stroke(s, 2.4 * u, "#c9527f"); };
  // crown, band, then the wide brim that dips over the forehead
  shape(p, f, spline([[-0.76, 0.02], [-0.78, -0.4], [-0.6, -0.72], [0, -0.82], [0.6, -0.72], [0.78, -0.4], [0.76, 0.02]].map(([x, y]) => R(x, y)) as P2[]), HAT, 4.4, 0.72);
  p.poly([...spline([[-0.77, -0.22], [0, -0.1], [0.77, -0.22]].map(([x, y]) => R(x, y)) as P2[]), ...spline([[0.77, 0.02], [0, 0.12], [-0.77, 0.02]].map(([x, y]) => R(x, y)) as P2[])], GOLD, 3 * u);
  plume();
  const brim = spline([[-1.74, 0.08], [-1.5, -0.1], [-0.8, -0.06], [0, 0.0], [0.8, -0.06], [1.5, -0.1], [1.74, 0.08], [1.3, 0.24], [0.6, 0.3], [0, 0.32], [-0.6, 0.3], [-1.3, 0.24]].map(([x, y]) => R(x, y)) as P2[], true);
  shape(p, f, brim, mix(HAT, "#ffffff", 0.08), 4.4, 0.7); p.stroke(spline([[-1.3, 0.12], [-0.6, 0.18], [0, 0.2], [0.6, 0.18], [1.3, 0.12]].map(([x, y]) => R(x, y)) as P2[]), 2 * u, mix(HAT, INK, 0.35));
};
export const QUEEN: CastChar = {
  name: "Queen", seed: 35, rest: "neutral", torso: 0.88, rearHair: true,
  outfit: { ...CAST_BASE, skin: "#b97a50", jacket: GOWN, skirt: { col: "#803a84", len: 0.92 }, pants: "#4a2a50", boots: "#f3c548" },
  head: { top: 2, jaw: 2.1, egg: -0.1, map: (x, y) => [x * 0.94, y > 0 ? y * 1.05 : y] },
  brow: { col: HAIR, w: 5, len: 1.1, lift: 0 },
  mouth: { dash: (p, x, y, u, k) => { const w = 7.6 * u * k; p.poly([[x - w, y], [x - w * 0.4, y - 3.6 * u], [x, y - 2.2 * u], [x + w * 0.4, y - 3.6 * u], [x + w, y], [x, y + 4.6 * u]], LIP, 2 * u); p.stroke([[x - w * 0.7, y], [x + w * 0.7, y]], 1.8 * u); } },
  hem: (p, pts, u) => { hemBand(p, pts, 7, GOLD, u); for (const k of [3, 5, 7, 9]) p.stroke([[(pts[k][0] - 300) * 0.8 + 300, pts[0][1] + 18 * u], [pts[k][0], pts[k][1] - 9 * u]], 1.8 * u, "rgba(50,15,55,0.45)"); },
  suit: (p, f) => {
    const u = f.u;
    if (f.view.kind === "back") return;
    p.poly(onChest(f, [[-0.52, -0.25], [0.52, -0.25], [0.4, 0.14], [0, 0.26], [-0.4, 0.14]]), "#b97a50", 2.2 * u);
    for (const [y, n] of [[0.12, 7], [0.24, 9]] as const) for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1, q = onChest(f, [[t * (y < 0.2 ? 0.42 : 0.5), y - 0.1 * t * t], [t, y]], false)[0]; p.dot(q[0], q[1], 4 * u, INK); p.dot(q[0], q[1], 2.9 * u, "#fff6ea"); }
    const B = spline(onChest(f, [[-1, 0.72], [0, 0.8], [1, 0.72]], false)); p.stroke(B, 8 * u, INK); p.stroke(B, 5 * u, GOLD);
  },
  behind: (p, f) => { if (f.view.kind !== "back") { const M = hairMass(f, FR, SD, FR, 0.25); shape(p, f, M, HAIR, 4.4, 0.8); strands(p, f, f.view.kind === "side" ? [[[-0.8, 0.2], [-0.86, 1.4]], [[-0.44, 0.5], [-0.46, 1.4]]] : [[[-1.0, 0.4], [-0.9, 1.4]], [[1.0, 0.4], [0.9, 1.4]]], LINE, 2, M); } },
  hair: (p, f) => {
    if (f.view.kind === "back") { const B: Edges = { top: FR.top, low: [[-0.6, 1.62], [-0.3, 1.7], [0, 1.64], [0.3, 1.7], [0.6, 1.62]] }, M = hairMass(f, B, B, B, 0); shape(p, f, M, HAIR, 4.4, 0.8); strands(p, f, [[[-0.6, -0.2], [-0.56, 1.4]], [[-0.1, -0.2], [-0.14, 1.5]], [[0.5, -0.2], [0.52, 1.4]]], LINE, 2, M); }
    else { const E = hairMass(f, SIDELOCK, SLS, SIDELOCK, 0.4); p.poly(E, HAIR, 0); p.stroke(E.slice(E.length / 2), 4 * f.u); }
    hat(p, f);
  },
  glass: (p, f) => { lashes(p, f, 3, 6); },
};
