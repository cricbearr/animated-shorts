// THE KING: a tiny crown that never sits straight, big curly chestnut beard, plain red robe with a cream collar and hem. No pockets.
import { CAST_BASE, CastChar, Frame, INK, N, P2, cap, mix, onChest, spline, table, NN } from "./kit";
import { Pen } from "../actor/rig/toon";
import { beard, hemBand, mid } from "./parts";

const HAIR = "#8a4a26", LINE = "#5e2f17", ROBE = "#c9303c", FUR = "#fbf1dc", GOLD = "#f5c23c";
const hairline = table([[0, -0.72], [36, -0.7], [58, -0.42], [76, 0.0], [96, 0.14], [120, 0.3], [180, 0.62]]);
const EDGE = table([[0, 0.3], [34, 0.34], [58, 0.28], [76, 0.02], [95, -0.12]]);
const crown = (p: Pen, f: Frame) => {
  const k = f.view.kind, x0 = k === "side" ? 0.02 : k === "back" ? -0.34 : 0.34 + 0.06 * f.view.q, a = ((k === "back" ? -1 : 1) * 17 * Math.PI) / 180, w = 0.34, h = 0.5, y0 = -0.92;
  const R = (x: number, y: number): P2 => { const [X, Y] = N(f, x0, y0); return [X + (x * Math.cos(a) - y * Math.sin(a)) * f.a, Y + (x * Math.sin(a) + y * Math.cos(a)) * f.a]; };
  p.poly([R(-w, 0), R(-w * 1.18, -h * 0.86), R(-w * 0.5, -h * 0.42), R(0, -h), R(w * 0.5, -h * 0.42), R(w * 1.18, -h * 0.86), R(w, 0)], GOLD, 4 * f.u);
  p.stroke([R(-w, -0.1), R(w, -0.1)], 2 * f.u, "#b77f16");
  for (const [x, y, c] of [[-w * 1.18, -h * 0.9, "#fff3c4"], [0, -h * 1.05, "#fff3c4"], [w * 1.18, -h * 0.9, "#fff3c4"], [0, -0.23, "#e2454b"]] as const) { const q = R(x, y); p.dot(q[0], q[1], 5 * f.u, INK); p.dot(q[0], q[1], 3.2 * f.u, c); }
};
export const KING: CastChar = {
  name: "King", seed: 31, rest: "smile", torso: 1.16,
  outfit: { ...CAST_BASE, skin: "#f8cba6", jacket: ROBE, skirt: { col: "#bd2b37", len: 0.8 }, pants: "#5a4038", boots: "#7a4a2c" },
  head: { top: 1.95, jaw: 2.4, egg: 0.02 },
  brow: { col: HAIR, w: 8, len: 1.15, lift: 1 },
  mouth: { smirk: (p, x, y, u, k) => p.arc(x, y - 2 * u, 8 * u * k, 4.6 * u, 15, 165, 4 * u) },
  hem: (p, pts, u) => hemBand(p, pts, 11, FUR, u),
  suit: (p, f) => {
    const u = f.u, spot = (x: number, y: number) => { const [a, b] = N(f, x, y); p.stroke([[a, b], [a, b + 4 * u]], 3 * u, INK); };
    if (f.view.kind === "back") { p.poly(NN(f, [[-1.2, -0.3], [1.2, -0.3], [1.1, 0.26], [0.5, 0.38], [0, 0.42], [-0.5, 0.38], [-1.1, 0.26]]), FUR, 2.4 * u); for (const x of [-0.6, -0.2, 0.2, 0.6]) spot(x, 0.18); return; }
    p.stroke(onChest(f, [[0, 0.3], [0, 1.1]], false), 2 * u, mix(ROBE, INK, 0.5));
    p.poly([...onChest(f, [[-1, -0.3], [1, -0.3], [0.98, 0.2]], false), ...spline(onChest(f, [[0.98, 0.2], [0.5, 0.4], [0, 0.48], [-0.5, 0.4], [-0.98, 0.2]], false))], FUR, 2.4 * u);
    if (f.view.kind === "side") for (const x of [-0.6, -0.1, 0.4]) spot(x, 0.2); else for (const x of [-0.74, -0.4, 0.4, 0.74]) spot(x, 0.24);
    p.stroke(spline(onChest(f, [[-1, 0.76], [0, 0.82], [1, 0.76]], false)), 7 * u, INK); p.stroke(spline(onChest(f, [[-1, 0.76], [0, 0.82], [1, 0.76]], false)), 4 * u, GOLD);
  },
  hair: (p, f) => {
    beard(p, f, EDGE, HAIR, 0.3, 0.075);
    const H = cap(f, hairline, (d) => 1.05 + 0.05 * Math.abs(Math.sin((d * Math.PI) / 26))); (p as any).shadedFill(H, HAIR, mix(HAIR, INK, 0.4), f.view.light, f.a, 0.35); p.poly(H, null, 4.2 * f.u);
    if (f.view.kind !== "back") {
      const m = mid(f), k = f.view.kind === "side" ? 0.7 : 1;
      for (const s of f.view.kind === "side" ? [-1] : [-1, 1]) p.poly(spline(NN(f, [[m, 0.27], [m + s * 0.2 * k, 0.23], [m + s * 0.4 * k, 0.3], [m + s * 0.55 * k, 0.24], [m + s * 0.46 * k, 0.43], [m + s * 0.18 * k, 0.42], [m, 0.36]]), true, 5), mix(HAIR, "#ffffff", 0.1), 2 * f.u);
      for (const x of f.view.kind === "side" ? [0.2, 0.55] : [-0.4, 0, 0.4]) { const [a, b] = N(f, x + 0.24 * f.view.q, 0.92); p.arc(a, b, 8 * f.u, 7 * f.u, 20, 200, 2 * f.u, LINE); }
    } else for (const [x, y] of [[-0.45, -0.2], [0.1, 0.1], [0.5, -0.3]]) { const [a, b] = N(f, x, y); p.arc(a, b, 8 * f.u, 7 * f.u, 20, 200, 2 * f.u, LINE); }
    crown(p, f);
  },
};
