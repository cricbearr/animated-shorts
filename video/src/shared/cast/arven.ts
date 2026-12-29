// ARVEN: big, neatly shaped white beard, white hair, rimless glasses, light kurta, sleeveless orange jacket with a lotus on the left pocket.
import { CAST_BASE, CastChar, Frame, P2, INK, N, NN, bump, cap, clamp, eyesOf, facesUs, mix, onChest, shape, spline, strands, table, turn } from "./kit";
import { Pen } from "../actor/rig/toon";

const HAIR = "#f3f1ec", LINE = "#b9b6b4", VEST = "#ee8130", KURTA = "#f3ead6", SKIN = "#d39a68";
const hairline = table([[0, -0.64], [34, -0.68], [56, -0.44], [74, 0.02], [96, 0.1], [118, 0.2], [180, 0.5]]);
const EDGE = table([[0, 0.34], [34, 0.36], [58, 0.28], [76, 0.0], [95, -0.12]]);
/** the beard: from the sideburns along the cheek line and round the chin, fullest at the chin */
const beard = (f: Frame): P2[] => {
  const side = f.view.kind === "side", q = f.view.kind === "back" ? 0 : f.view.q, c0 = side ? 72 : 90 - 13 * q, out: P2[] = [];
  // it ends at the sideburn: on the edge of the head from the front, a little inside it on the side he turns away from
  const end = (t: number) => (t > 96 ? -7 + 1.5 * (t - 96) : (Math.atan(EDGE(t)) * 180) / Math.PI - 3), a0 = end(90 - f.psi), a1 = side ? 136 : 180 - end(90 + f.psi);
  for (let i = 0; i <= 30; i++) {
    const d = a0 + ((a1 - a0) * i) / 30, a = (d * Math.PI) / 180, e = Math.exp(-(((d - c0) / 50) ** 2));
    let r = 1; for (const [px, py] of f.pts) { const x = (px - f.cx) / f.a, y = (py - f.cy) / f.b; if (Math.abs(((Math.atan2(y, x) - a + 9.42) % 6.283) - 3.14) < 0.06) r = Math.hypot(x, y); }
    const near = (x: number) => { const t = clamp(x / 42, 0, 1); return t * t * (3 - 2 * t); }; // flush with the cheek where it starts, full at the chin
    const k = r * (1.045 + 0.38 * e * near(d - a0) * near(a1 - d)); out.push(N(f, Math.cos(a) * k, Math.sin(a) * k));
  }
  return out;
};
const lotus = (p: Pen, x: number, y: number, r: number, sq: number, u: number) => {
  const petal = (deg: number, l: number, w: number, col: string) => {
    const a = (deg * Math.PI) / 180, R = (px: number, py: number): P2 => [x + (px * Math.cos(a) - py * Math.sin(a)) * sq, y + px * Math.sin(a) + py * Math.cos(a)];
    p.poly(spline([R(0, 0), R(-w, -l * 0.55), R(0, -l), R(w, -l * 0.55)], true, 5), col, 1.1 * u);
  };
  for (const s of [-1, 1]) petal(s * 66, r * 0.95, r * 0.24, "#f6a9bd");
  for (const s of [-1, 1]) petal(s * 34, r * 1.05, r * 0.27, "#fbc6d3");
  petal(0, r * 1.15, r * 0.3, "#ffe6ec");
};

export const ARVEN: CastChar = {
  name: "Arven", seed: 21, rest: "smile",
  outfit: { ...CAST_BASE, skin: SKIN, jacket: KURTA, skirt: { col: KURTA, len: 0.42 }, pants: "#8a8478", boots: "#6b4a30" },
  head: { jaw: 2.5, egg: -0.05, map: (x, y) => [x * (1 + 0.04 * bump(y, 0.2, 0.35)), y] },
  brow: { col: HAIR, w: 8, len: 1.12, lift: 1 },
  mouth: { smirk: (p, x, y, u, k) => p.arc(x, y - 3 * u, 8.5 * u * k, 4.6 * u, 15, 165, 4 * u) },
  suit: (p, f) => {
    const u = f.u, dark = mix(VEST, INK, 0.28);
    if (f.view.kind === "back") {
      p.gradFill(f.pts, VEST, dark, f.view.light); p.poly(NN(f, [[-0.62, -0.2], [0.62, -0.2], [0.55, 0.1], [-0.55, 0.1]]), mix(VEST, "#ffffff", 0.14), 1.8 * u);
      p.stroke(NN(f, [[0, 0.62], [0, 1.05]]), 1.7 * u, dark); return;
    }
    p.gradFill(f.pts, VEST, dark, f.view.light);
    p.poly(onChest(f, [[-0.2, -0.25], [0.2, -0.25], [0.17, 0.3], [0.14, 0.75], [0.22, 1.2], [-0.22, 1.2], [-0.14, 0.75], [-0.17, 0.3]]), KURTA, 2.6 * u);
    p.stroke(onChest(f, [[0, 0], [0, 1.05]], false), 1.5 * u, mix(KURTA, INK, 0.4));
    for (let i = 0; i < 3; i++) if (facesUs(f, 0)) { const [x, y] = N(f, turn(f, 0), 0.24 + 0.2 * i); p.dot(x, y, 2.1 * u, mix(KURTA, INK, 0.55)); }
    for (const s of [-1, 1]) {
      p.poly(onChest(f, [[s * 0.1, 0.0], [s * 0.6, -0.1], [s * 0.56, 0.12], [s * 0.15, 0.2]]), mix(VEST, "#ffffff", 0.16), 1.8 * u); // stand collar
    }
    // his left pocket (screen-right from the front) with the lotus over it
    const at = clamp(turn(f, 0.49), -0.95, 0.95);
    if (facesUs(f, 0.49)) {
      p.stroke(onChest(f, [[0.29, 0.5], [0.69, 0.5]], false), 2.4 * u, INK);
      const [x, y] = N(f, at, 0.45); lotus(p, x, y, 12.5 * u, clamp(Math.cos(Math.asin(0.49) + (f.psi * Math.PI) / 180) * 1.25, 0.3, 1), u);
    }
  },
  // from behind the beard still shows on both sides of the jaw
  behind: (p, f) => { if (f.view.kind === "back") for (const s of [-1, 1]) shape(p, f, spline(NN(f, [[0.7, 0.34], [0.94, 0.34], [1.05, 0.56], [1.0, 0.88], [0.74, 1.14], [0.36, 1.12], [0.3, 0.8]].map(([x, y]) => [s * x, y] as P2)), true), HAIR, 4.2, 0.84); },
  hair: (p, f) => {
    const hair = cap(f, hairline, (d) => 1.05 + 0.07 * bump(d, -90, 50));
    if (f.view.kind !== "back") {
      const out = beard(f), th = (x: number) => (Math.asin(clamp(x, -1, 1)) * 180) / Math.PI - f.psi;
      const rad = Math.PI / 180, L = f.view.kind === "side" ? -0.36 : f.psi > 6 ? Math.sin((f.psi - 96) * rad) : -1, R = f.psi < -6 ? Math.sin((f.psi + 96) * rad) : 1.02, low: P2[] = []; for (let i = 0; i <= 24; i++) { const x = L + ((R - L) * i) / 24, t = th(x); low.push(N(f, x, t < -96 ? 0.4 : EDGE(t))); }
      const pts = [...out, ...low]; shape(p, f, pts, HAIR, 4.2, 0.84);
      // moustache: two lobes over the mouth
      const mx = f.view.kind === "side" ? 0.7 : 0.42 * f.view.q, k = f.view.kind === "side" ? 0.62 : 1;
      for (const s of f.view.kind === "side" ? [-1] : [-1, 1]) p.poly(spline(NN(f, [[mx, 0.27], [mx + s * 0.2 * k, 0.25], [mx + s * 0.44 * k, 0.43], [mx + s * 0.18 * k, 0.42], [mx, 0.36]]), true, 5), "#ffffff", 1.7 * f.u);
      const c = f.view.kind === "side" ? 0.5 : 0.24 * f.view.q; // comb lines round the chin
      strands(p, f, [[[c - 0.42, 0.72], [c - 0.34, 0.98], [c - 0.2, 1.12]], [[c, 0.86], [c, 1.06], [c, 1.2]], [[c + 0.42, 0.72], [c + 0.34, 0.98], [c + 0.2, 1.12]]].slice(0, f.view.kind === "side" ? 2 : 3) as P2[][], LINE, 1.8);
    }
    shape(p, f, hair, HAIR, 4.2, 0.82);
    const d = f.view.kind === "back" ? 0 : f.view.kind === "side" ? -0.35 : 0.2 * f.view.q; // combed back
    strands(p, f, [[[d - 0.3, -0.76], [d - 0.36, -0.95]], [[d + 0.02, -0.78], [d, -1.02]], [[d + 0.34, -0.76], [d + 0.36, -0.95]]], LINE, 1.8, hair);
    if (f.view.kind === "back") strands(p, f, [[[-0.4, 0.1], [-0.36, 0.38]], [[0, 0.14], [0, 0.44]], [[0.4, 0.1], [0.36, 0.38]]], LINE, 1.8);
  },
  glass: (p, f) => { // rimless: a faint lens with a thin edge and a glint, a thin bridge and arms
    const u = f.u, E = eyesOf(f), wire = "#8d95a3";
    for (const e of E) {
      const w = 12.7 * u * e.k, h = 14.6 * u, q: P2[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); q.push([e.x + Math.sign(c) * Math.abs(c) ** 0.72 * w, e.y + 0.6 * u + Math.sign(s) * Math.abs(s) ** 0.72 * h]); }
      p.poly(q, "rgba(220,240,255,0.10)", 0); p.path(q, true); p.g.strokeStyle = wire; p.g.lineWidth = 1.3 * u; p.g.stroke();
      p.stroke([[e.x + w * 0.42, e.y - h * 0.55], [e.x + w * 0.72, e.y - h * 0.1]], 2 * u, "rgba(255,255,255,0.95)");
    }
    if (E.length === 2) p.arc((E[0].x + E[1].x) / 2, E[0].y - 1 * u, 2.4 * u, 2.4 * u, 190, 350, 1.8 * u, wire);
    else p.stroke([[E[0].x - 12.7 * u, E[0].y - 2 * u], [f.cx - 0.2 * f.a, f.cy - 3 * u]], 2.2 * u, wire);
  },
};
