// VAREK: tall bare forehead, thin light-brown hair far back on it, narrow lips, pale skin, dark suit, quiet tie.
import { CAST_BASE, CastChar, bump, cap, shape, strands, suit, table } from "./kit";

const HAIR = "#b48d5e", LINE = "#85633c", SUIT = "#3b4254";
const hairline = table([[0, -0.86], [16, -0.88], [34, -1.0], [50, -0.8], [62, -0.4], [74, -0.02], [84, 0.1], [98, -0.06], [118, 0.1], [180, 0.44]]);

export const VAREK: CastChar = {
  name: "Varek", seed: 23, rest: "neutral", torso: 0.96,
  outfit: { ...CAST_BASE, skin: "#f7dcc6", jacket: SUIT, pants: "#3b4254", boots: "#2a2230" },
  head: { top: 2.15, jaw: 2.3, egg: -0.08, map: (x, y) => [x * 0.97, y < 0 ? y * 1.13 : y] },
  brow: { col: "#9b7748", w: 4.6, len: 1.08, lift: -1 },
  mouth: { dash: (p, x, y, u, k) => { p.stroke([[x - 7 * u * k, y + 0.6 * u], [x, y - 0.6 * u], [x + 7 * u * k, y + 0.6 * u]], 2.7 * u); p.stroke([[x - 3 * u * k, y + 5 * u], [x + 3 * u * k, y + 5 * u]], 1.6 * u, "rgba(90,40,40,0.4)"); } },
  suit: suit({ jacket: SUIT, shirt: "#ffffff", tie: "#6d4a5c", v: 0.6 }),
  hair: (p, f) => {
    shape(p, f, cap(f, hairline, (d) => 1.045 + 0.02 * bump(d, -90, 40)), HAIR, 4, 0.72);
    const d = f.view.kind === "back" ? 0 : f.view.kind === "side" ? 0.42 : 0.42 * f.view.q, on = f.view.kind !== "back";
    if (on) { // forehead lines
      p.stroke([[f.cx + (d - 0.24) * f.a, f.cy - 0.6 * f.b], [f.cx + d * f.a, f.cy - 0.63 * f.b], [f.cx + (d + 0.24) * f.a, f.cy - 0.6 * f.b]], 1.7 * f.u, "rgba(120,70,50,0.42)");
      p.stroke([[f.cx + (d - 0.16) * f.a, f.cy - 0.74 * f.b], [f.cx + (d + 0.16) * f.a, f.cy - 0.74 * f.b]], 1.5 * f.u, "rgba(120,70,50,0.32)");
    }
    if (f.view.kind === "back") strands(p, f, [[[-0.42, -0.7], [-0.4, 0.2]], [[0, -0.8], [0, 0.26]], [[0.42, -0.7], [0.4, 0.2]]], LINE, 1.6);
    else if (f.view.kind === "side") strands(p, f, [[[0.1, -1.04], [-0.4, -0.82], [-0.72, -0.3]], [[-0.16, -0.7], [-0.5, -0.4], [-0.7, 0.05]]], LINE, 1.6);
  },
};
