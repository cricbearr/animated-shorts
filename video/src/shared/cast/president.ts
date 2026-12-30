// THE PRESIDENT: bald and beaming, a huge black handlebar moustache, a sky-blue suit two sizes too big, a spotted orange tie and a calculator the size of a tray.
import { CAST_BASE, CastChar, INK, N, NN, P2, clamp, facesUs, mix, onChest, shape, spline, strands, suit, tie, turn } from "./kit";
import { Pen } from "../actor/rig/toon";
import { mid } from "./parts";

const SUIT = "#5fa8dc", TIE = "#f0752e", HAIR = "#2b2024";
/** giant calculator, held by its lower corner; text = what its screen shows */
export const calculator = (p: Pen, x: number, y: number, u: number, deg = 8, text = "0.00") => {
  const a = (deg * Math.PI) / 180, R = (px: number, py: number): P2 => [x + (px * Math.cos(a) - py * Math.sin(a)) * u, y + (px * Math.sin(a) + py * Math.cos(a)) * u], box = (x0: number, y0: number, x1: number, y1: number): P2[] => [R(x0, y0), R(x1, y0), R(x1, y1), R(x0, y1)];
  p.poly(box(-7, -50, 39, 12), "#4a4658", 3.4 * u); p.poly(box(-2.5, -45, 34.5, -31), "#c9e8b4", 2 * u);
  const g = p.g, [tx, ty] = p.P(...R(32, -34)); g.save(); g.translate(tx, ty); g.rotate(a + (p.rot ? p.rot[0] : 0)); g.fillStyle = "#2f4a2c"; g.font = `800 ${10 * u}px Montserrat, M, sans-serif`; g.textAlign = "right"; g.fillText(text, 0, 0); g.restore();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const X = -1 + c * 9.2, Y = -27 + r * 11.6; p.poly(box(X, Y, X + 8, Y + 8.6), c === 3 ? "#f0752e" : "#f3efe6", 1.4 * u); }
};
const base = suit({ jacket: SUIT, shirt: "#ffffff", v: 0.7, buttons: 1 });
export const PRESIDENT: CastChar = {
  name: "President", seed: 38, rest: "joy", torso: 1.24,
  outfit: { ...CAST_BASE, skin: "#e6ab7e", jacket: SUIT, pants: "#5fa8dc", trousers: { col: "#5599cb", wide: 1.25, len: 0.98 }, boots: "#7a4a2c" },
  head: { top: 1.9, jaw: 2.7, egg: 0.06 },
  brow: { col: HAIR, w: 9, len: 1.1, lift: 2 },
  held: (p, x, y, u, up, v) => calculator(p, v.kind === "back" ? x - 32 * u : Math.min(x, 600 - 49 * u), y + (up ? 0 : 6 * u), u, v.kind === "back" ? -6 : 8),
  suit: (p, f) => { base(p, f); if (f.view.kind !== "back") for (const s of [-1, 1]) p.stroke(onChest(f, [[s * 0.42, 0.78], [s * 0.76, 0.76]], false), 2.6 * f.u, mix(SUIT, INK, 0.55)); },
  overTorso: (p, f) => { // big shoulder pads and the wide tie
    const u = f.u;
    if (f.view.kind !== "back") { tie(p, f, TIE, 0.74, 0.2, 2.2); for (const [x, y] of [[0, 0.28], [-0.07, 0.4], [0.07, 0.48], [-0.05, 0.6]]) if (facesUs(f, x)) { const [a, b] = N(f, clamp(turn(f, x), -0.95, 0.95), y); p.dot(a, b, 2.6 * u, "#fff3d6"); } }
  },
  hair: (p, f) => {
    // only a dark fringe from ear to ear round the back
    const F = (q: P2[]) => { const P = spline(NN(f, q), true); shape(p, f, P, HAIR, 3.4, 0.8); };
    if (f.view.kind === "back") { F([[-1.05, -0.24], [-0.9, -0.04], [-0.62, -0.06], [-0.4, 0.08], [0, 0.04], [0.4, 0.08], [0.62, -0.06], [0.9, -0.04], [1.05, -0.24], [1.08, 0.14], [0.98, 0.44], [0.7, 0.72], [0.36, 0.66], [0, 0.78], [-0.36, 0.66], [-0.7, 0.72], [-0.98, 0.44], [-1.08, 0.14]]); strands(p, f, [[[-0.6, 0.18], [-0.56, 0.4]], [[-0.2, 0.24], [-0.18, 0.46]], [[0.2, 0.24], [0.18, 0.46]], [[0.6, 0.18], [0.56, 0.4]]], "#6b5a60", 2); }
    else if (f.view.kind === "side") { F([[-0.2, -0.22], [-0.12, 0.02], [-0.2, 0.26], [-0.42, 0.22], [-0.6, 0.4], [-0.88, 0.44], [-1.05, 0.2], [-1.02, -0.02], [-0.7, 0.0], [-0.4, -0.06]]); strands(p, f, [[[-0.34, 0.04], [-0.38, 0.16]], [[-0.62, 0.1], [-0.68, 0.3]], [[-0.86, 0.1], [-0.88, 0.32]]], "#6b5a60", 2); }
    else for (const s of [-1, 1]) { const n = Math.max(0, -f.view.q * s); if (f.view.q * s > 0.35) continue; F([[1.02, -0.22], [1.1, 0.02], [1.03, 0.26], [0.92 - 0.12 * n, 0.24], [0.9 - 0.26 * n, 0.02], [0.93 - 0.2 * n, -0.2]].map(([x, y]) => [s * x, y] as P2)); }
    if (f.view.kind !== "back") {
      const d = f.view.kind === "side" ? 0.1 : 0.2 * f.view.q; p.stroke(spline(NN(f, [[d - 0.4, -0.78], [d - 0.24, -0.86], [d - 0.08, -0.88]])), 5 * f.u, "rgba(255,255,255,0.65)"); // shine
    }
  },
  glass: (p, f) => { // the moustache, under the nose, over the cheeks, its ends curled up
    const m = mid(f), side = f.view.kind === "side", q = f.view.q;
    for (const s of side ? [-1] : [-1, 1]) { const k = side ? 0.86 : s * q > 0 ? 1 - 0.42 * Math.abs(q) : 1 + 0.04 * Math.abs(q); p.poly(spline(NN(f, ([[0, 0.22], [0.2, 0.2], [0.42, 0.3], [0.6, 0.26], [0.7, 0.1], [0.8, 0.12], [0.76, 0.34], [0.56, 0.47], [0.3, 0.45], [0.1, 0.38], [0, 0.35]] as P2[]).map(([x, y]) => [m + s * x * k, y] as P2)), true, 6), HAIR, 2 * f.u); }
  },
};
