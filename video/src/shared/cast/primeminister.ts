// THE PRIME MINISTER: a cloud of ginger curls, freckles, a bright orange jacket, a long turquoise scarf, and a banana she takes calls on.
import { CAST_BASE, CastChar, INK, N, NN, P2, clamp, facesUs, mix, onChest, spline, turn } from "./kit";
import { Pen } from "../actor/rig/toon";
import { Curl, curls, lashes, mixCurls } from "./parts";

const HAIR = "#d9622b", LINE = "#9c3f17", JACKET = "#f39a2c", SCARF = "#27b3b0", BAN = "#ffd93b";
const FR: Curl[] = [[-0.98, 0.52, 0.32], [-1.18, 0.1, 0.36], [-1.14, -0.4, 0.38], [-0.84, -0.84, 0.38], [-0.36, -1.12, 0.38], [0.36, -1.12, 0.38], [0.84, -0.84, 0.38], [1.14, -0.4, 0.38], [1.18, 0.1, 0.36], [0.98, 0.52, 0.32]];
const SD: Curl[] = [[-0.62, 0.72, 0.32], [-1.02, 0.46, 0.38], [-1.24, 0.0, 0.42], [-1.14, -0.52, 0.42], [-0.76, -0.94, 0.42], [-0.24, -1.16, 0.4], [0.26, -1.14, 0.36], [0.62, -0.92, 0.3], [0.62, -0.92, 0.3], [0.62, -0.92, 0.3]];
const FRINGE: Curl[] = [[-0.84, -0.5, 0.26], [-0.5, -0.78, 0.29], [-0.1, -0.9, 0.3], [0.32, -0.84, 0.29], [0.72, -0.62, 0.27]];
const SFR: Curl[] = [[-0.66, 0.4, 0.34], [-0.72, -0.04, 0.38], [-0.5, -0.46, 0.38], [-0.08, -0.72, 0.36], [0.42, -0.84, 0.3]];
/** a banana along a direction; the stalk is at the top */
export const banana = (p: Pen, x: number, y: number, u: number, deg: number, L = 52, flip = 1) => {
  const a = (deg * Math.PI) / 180, R = (px: number, py: number): P2 => [x + (px * flip * Math.cos(a) - py * Math.sin(a)) * u, y + (px * flip * Math.sin(a) + py * Math.cos(a)) * u], h = L / 2;
  p.poly([...spline([R(-4, -h), R(5, -h * 0.55), R(8, 0), R(5, h * 0.55), R(-4, h)]), ...spline([R(-4, h), R(-7, h * 0.5), R(-6, 0), R(-7, -h * 0.5), R(-4, -h)])], BAN, 2.6 * u);
  p.stroke(spline([R(-3, -h * 0.7), R(2.6, -h * 0.2), R(1.8, h * 0.4), R(-3, h * 0.8)]), 1.8 * u, "#c99a1c"); p.stroke([R(-4, -h), R(-8, -h - 7)], 5 * u, INK); p.dot(...R(-4.4, h), 3 * u, "#5a3b1e");
};
export const PRIME_MINISTER: CastChar = {
  name: "Prime Minister", seed: 34, rest: "smile", torso: 0.94, rearHair: true,
  outfit: { ...CAST_BASE, skin: "#fbd6b4", jacket: JACKET, pants: "#2c4a63", boots: "#d8453e" },
  head: { top: 2, jaw: 2.15, egg: -0.08, map: (x, y) => [x * 0.96, y] },
  brow: { col: "#b04c1f", w: 6, len: 1.05 },
  held: (p, x, y, u, up, v) => (up ? banana(p, x + 1 * u, y - 2 * u, u, v.kind === "side" ? -14 : 8, 56) : banana(p, x + 3 * u, y + 12 * u, u, v.kind === "back" ? 16 : -16, 50, v.kind === "back" ? -1 : 1)),
  suit: (p, f) => {
    const u = f.u, lap = mix(JACKET, "#ffffff", 0.22);
    if (f.view.kind !== "back") {
      p.poly(onChest(f, [[-0.4, -0.25], [0.4, -0.25], [0, 0.72]]), "#fff8ea", 1.8 * u); for (const s of [-1, 1]) p.poly(onChest(f, [[s * 0.36, -0.25], [s * 0.74, -0.25], [s * 0.6, 0.36], [0, 0.76]]), lap, 1.8 * u);
      p.stroke(onChest(f, [[0, 0.76], [0, 1.1]], false), 1.8 * u, INK);
      for (const s of [-1, 1]) p.stroke(onChest(f, [[s * 0.4, 0.8], [s * 0.72, 0.8]], false), 2.2 * u, mix(JACKET, INK, 0.55));
      if (facesUs(f, 0)) { const [x, y] = N(f, turn(f, 0.08), 0.88); p.dot(x, y, 3.2 * u, INK); p.dot(x, y, 2 * u, "#fff3c4"); }
    }
  },
  overTorso: (p, f) => { // the scarf: round the neck, one long end down the front
    const u = f.u, k = f.view.kind, d = k === "back" ? 0 : 1, lit = mix(SCARF, "#ffffff", 0.42);
    if (d) { const x = clamp(turn(f, -0.3), -0.86, 0.86), w = k === "side" ? 0.15 : 0.17, E = spline(NN(f, [[x, 0.12], [x - 0.03, 0.45], [x - 0.06, 0.94]])), q: P2[] = [...E.map(([a, b]) => [a - w * f.a, b] as P2), ...[...E].reverse().map(([a, b]) => [a + w * f.a, b] as P2)];
      for (let i = -1; i <= 1; i++) { const [a, b] = E[E.length - 1]; p.stroke([[a + i * 6 * u, b], [a + i * 6.4 * u, b + 7 * u]], 3 * u, SCARF); }
      p.poly(q, SCARF, 2.8 * u); for (const t of [6, 11]) { const [a, b] = E[t]; p.stroke([[a - w * f.a * 0.86, b], [a + w * f.a * 0.86, b]], 4 * u, lit); } }
    p.poly(spline(NN(f, [[-0.7, -0.1], [0, 0.02], [0.7, -0.1], [0.78, 0.08], [0.4, 0.23], [0, 0.27], [-0.4, 0.23], [-0.78, 0.08]]), true), SCARF, 3 * u);
    for (const x of [-0.42, 0.06, 0.5]) p.stroke(NN(f, [[x, 0.04], [x - 0.06, 0.21]]), 4 * u, lit);
  },
  behind: (p, f) => { if (f.view.kind !== "back") curls(p, f, mixCurls(f, FR, SD, 0.42), HAIR, LINE); },
  hair: (p, f) => {
    if (f.view.kind === "back") { curls(p, f, [[-0.3, -0.3, 0.5], [0.3, -0.3, 0.5], [-0.3, 0.25, 0.46], [0.3, 0.25, 0.46], [-0.66, 0.5, 0.36], [0, 0.62, 0.38], [0.66, 0.5, 0.36], [-0.7, 0, 0.44], [0.7, 0, 0.44], [0, -0.75, 0.46], ...FR], HAIR, LINE); return; }
    curls(p, f, mixCurls(f, FRINGE, SFR, 0.42), HAIR, LINE);
    const c = f.view.kind === "side" ? [0.42] : [-0.52 + 0.34 * f.view.q, 0.52 + 0.34 * f.view.q]; // freckles
    for (const x of c) if (Math.abs(x) < 0.84) for (const [dx, dy] of [[-0.09, 0], [0, 0.06], [0.09, 0]]) { const [a, b] = N(f, x + dx, 0.32 + dy); p.dot(a, b, 1.9 * f.u, "#d98a5a"); }
  },
  glass: (p, f) => lashes(p, f, 2.6, 4.6),
};
