// THE DUCHESS: a tower of lilac-grey hair, eyebrows that do most of the talking, dusty pink dress with a lace collar, and a vintage purse full of old coupons.
import { CAST_BASE, CastChar, INK, cap, table, N, NN, P2, facesUs, mix, onChest, shape, spline, strands, turn } from "./kit";
import { Pen } from "../actor/rig/toon";
import { curls, hemBand, lashes, mid } from "./parts";

const HAIR = "#b9aed0", LINE = "#8475a3", DRESS = "#cf7f92", LACE = "#fff4e4", BAG = "#8a5a3c", GOLD = "#edbf4d", LIP = "#c8394c";
const hairline = table([[0, -0.7], [30, -0.68], [52, -0.44], [72, 0.02], [92, 0.16], [120, 0.3], [180, 0.52]]);
/** the purse, hanging from the hand by its strap; two yellowed coupons stick out */
export const purse = (p: Pen, x: number, y: number, u: number) => {
  const w = 21 * u, t = y + 17 * u, b = t + 29 * u;
  p.arc(x, t + 1 * u, 13 * u, 18 * u, 180, 360, 6.4 * u); p.arc(x, t + 1 * u, 13 * u, 18 * u, 180, 360, 3 * u, BAG);
  for (const [dx, a] of [[-7, -0.24], [5, 0.16]]) { const R = (px: number, py: number): P2 => [x + dx * u + (px * Math.cos(a) - py * Math.sin(a)) * u, t + 5 * u + (px * Math.sin(a) + py * Math.cos(a)) * u]; p.poly([R(-6, 0), R(-6, -16), R(6, -16), R(6, 0)], "#efe0a8", 1.8 * u); p.stroke([R(-3.4, -11.6), R(3.4, -11.6)], 1.7 * u, "#a08b4c"); p.stroke([R(-3.4, -8), R(1.6, -8)], 1.5 * u, "#a08b4c"); }
  p.poly(spline([[x - w * 0.8, t], [x, t - 1.5 * u], [x + w * 0.8, t], [x + w, t + 17 * u], [x + w * 0.84, b], [x, b + 1.5 * u], [x - w * 0.84, b], [x - w, t + 17 * u]], true, 5), BAG, 3 * u);
  p.stroke([[x - w * 0.78, t + 2.4 * u], [x + w * 0.78, t + 2.4 * u]], 7 * u, INK); p.stroke([[x - w * 0.78, t + 2.4 * u], [x + w * 0.78, t + 2.4 * u]], 4 * u, GOLD);
  for (const s of [-1, 1]) { p.dot(x + s * 2.6 * u, t - 2 * u, 3.9 * u, INK); p.dot(x + s * 2.6 * u, t - 2 * u, 2.6 * u, GOLD); }
  p.stroke(spline([[x - w * 0.62, t + 12 * u], [x, t + 18 * u], [x + w * 0.62, t + 12 * u]]), 1.8 * u, mix(BAG, INK, 0.5));
};
export const DUCHESS: CastChar = {
  name: "Duchess", seed: 37, rest: "doubt", torso: 0.9, rearHair: true,
  outfit: { ...CAST_BASE, skin: "#fbe0cd", jacket: DRESS, skirt: { col: "#c37386", len: 0.84 }, pants: "#6b4650", boots: "#6d3346" },
  head: { top: 2, jaw: 1.95, egg: -0.12, map: (x, y) => [x * 0.94, y > 0 ? y * 1.03 : y] },
  brow: { col: INK, w: 11, len: 1.12, lift: 3, arch: 5 },
  mouth: { dash: (p, x, y, u, k) => { const w = 7 * u * (0.5 + 0.5 * k); p.poly([[x - w, y], [x - w * 0.45, y - 4 * u], [x, y - 2.4 * u], [x + w * 0.45, y - 4 * u], [x + w, y], [x, y + 4.4 * u]], LIP, 2 * u); p.stroke([[x - w * 0.7, y + 0.2 * u], [x + w * 0.7, y + 0.2 * u]], 1.7 * u); } },
  held: (p, x, y, u) => purse(p, Math.min(x, 600 - 24 * u), y, u),
  hem: (p, pts, u) => { hemBand(p, pts, 7, LACE, u); for (let i = 1; i < 11; i++) p.dot((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2 - 3.4 * u, 1.5 * u, DRESS); },
  suit: (p, f) => {
    const u = f.u, back = f.view.kind === "back"; if (!back) for (let i = 0; i < 3; i++) if (facesUs(f, 0)) { const [x, y] = N(f, turn(f, 0), 0.52 + i * 0.18); p.dot(x, y, 3 * u, INK); p.dot(x, y, 2 * u, LACE); }
    const n = 7; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1, x = back ? t * 0.9 : turn(f, t * 0.9), [a, b] = N(f, x, 0.2 - 0.12 * t * t); p.ell(a, b, 15 * u, 11 * u, LACE, 2 * u); } // scalloped lace
    p.poly(NN(f, [[-0.86, -0.3], [0.86, -0.3], [0.8, 0.06], [0.4, 0.17], [0, 0.2], [-0.4, 0.17], [-0.8, 0.06]]), LACE, 0);
    if (!back && facesUs(f, 0)) { const [x, y] = N(f, turn(f, 0), 0.24); p.ell(x, y, 7 * u, 8.4 * u, GOLD, 2.2 * u); p.ell(x, y, 3.8 * u, 5 * u, "#49a98a", 0); }
  },
  hair: (p, f) => {
    // a tower of rolls, the smallest on top; the lowest one sits on the hairline
    const k = f.view.kind, d = k === "side" ? -0.12 : 0, lean = k === "side" ? -0.1 : -0.05 * f.view.q, el = (x: number, y: number, a: number, b: number): P2[] => Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); return N(f, x + Math.sign(c) * Math.abs(c) ** 0.8 * a, y + Math.sign(s) * Math.abs(s) ** 0.8 * b); });
    const T: [number, number, number, number][] = [[d + 3 * lean, -2.02, 0.3, 0.2], [d + 2 * lean, -1.72, 0.62, 0.25], [d + lean, -1.38, 0.86, 0.28], [d, -1.0, 1.04, 0.3]];
    for (const [x, y, a, b] of T.slice(0, 3)) { shape(p, f, el(x, y, a, b), HAIR, 4, 0.78, 0.4); strands(p, f, [[[x - a * 0.7, y - b * 0.1], [x - a * 0.2, y - b * 0.5], [x + a * 0.36, y - b * 0.42]]], LINE, 2.2); }
    shape(p, f, cap(f, hairline, (g) => 1.06 + 0.05 * Math.exp(-(((g + 90) / 60) ** 2))), HAIR, 4, 0.8);
    { const [x, y, a, b] = T[3]; shape(p, f, el(x, y, a, b), HAIR, 4, 0.78, 0.4); strands(p, f, [[[x - a * 0.76, y], [x - a * 0.2, y - b * 0.44], [x + a * 0.4, y - b * 0.4]], [[x - a * 0.4, y + b * 0.5], [x + a * 0.1, y + b * 0.3], [x + a * 0.66, y + b * 0.3]]], LINE, 2.2); }
    const [a, b] = N(f, (k === "back" ? -0.4 : 0.4) + d + lean, -1.4); p.stroke([[a - 21 * f.u, b + 12 * f.u], [a + 18 * f.u, b - 12 * f.u]], 5.4 * f.u, INK); p.stroke([[a - 21 * f.u, b + 12 * f.u], [a + 18 * f.u, b - 12 * f.u]], 2.6 * f.u, GOLD); p.dot(a + 19 * f.u, b - 13 * f.u, 5.6 * f.u, INK); p.dot(a + 19 * f.u, b - 13 * f.u, 3.9 * f.u, "#fff6ea"); // hairpin
    if (k === "side") curls(p, f, [[-0.1, 0.18, 0.15], [-0.12, 0.42, 0.14], [-0.08, 0.64, 0.12]], HAIR, LINE);
    else if (k === "front") for (const s of [-1, 1]) { const x = s * 0.99 - (s * f.view.q < 0 ? s * 0.16 * Math.abs(f.view.q) : -s * 0.02); curls(p, f, [[x, 0.2, 0.14], [x + s * 0.03, 0.43, 0.14], [x, 0.65, 0.12]], HAIR, LINE); } // ringlets
    if (k !== "back") { const [x, y] = N(f, mid(f) - (k === "side" ? 0.26 : 0.3), 0.4); p.dot(x, y, 2.4 * f.u); }
  },
  glass: (p, f) => lashes(p, f, 2.8, 5),
};
