// NETANYAHU: big square forehead, thick sharply cut brows, short combed grey hair, angular jaw, dark suit and blue tie.
import { CAST_BASE, CastChar, P2, bump, cap, shape, strands, suit, table } from "./kit";

const HAIR = "#a9adb6", LINE = "#72767f", SUIT = "#3a3e4a";
const hairline = table([[0, -0.8], [18, -0.82], [34, -0.94], [48, -0.74], [60, -0.36], [72, 0.0], [84, 0.12], [98, -0.04], [120, 0.12], [180, 0.44]]);

export const NETANYAHU: CastChar = {
  name: "Netanyahu", seed: 26, rest: "stern", torso: 1.04,
  outfit: { ...CAST_BASE, skin: "#eebf98", jacket: SUIT, pants: "#3a3e4a", boots: "#241726" },
  head: { top: 2.7, jaw: 3.1, egg: -0.06, map: (x, y) => [x * 0.98, y < 0 ? y * 1.12 : y * 1.02] },
  brow: { col: "#4b4e58", w: 9.6, len: 1.14 },
  suit: suit({ jacket: SUIT, shirt: "#ffffff", tie: "#2f74d6", v: 0.6 }),
  hair: (p, f) => {
    shape(p, f, cap(f, hairline, (d) => 1.05 + 0.05 * bump(d, -90, 45)), HAIR, 4, 0.74);
    const k = f.view.kind, d = k === "side" ? 0.45 : 0.42 * f.view.q;
    if (k === "back") strands(p, f, [[[-0.42, -0.8], [-0.44, 0.14]], [[0, -0.9], [0, 0.22]], [[0.42, -0.8], [0.44, 0.14]]], LINE, 1.8);
    else {
      strands(p, f, (k === "side" ? [[[0.5, -1.02], [0, -1.0], [-0.6, -0.66]], [[-0.1, -0.7], [-0.5, -0.46], [-0.74, 0.0]]] : [[[d * 0.7 - 0.2, -0.93], [d * 0.5 - 0.24, -1.08]], [[d * 0.7 + 0.06, -0.94], [d * 0.5 + 0.06, -1.1]]]) as P2[][], LINE, 1.8);
      // cheek hollow and brow furrow: straight, hard lines
      for (const s of k === "side" ? [-1] : [-1, 1]) { const x = (k === "side" ? 0.3 : 0.36 * f.view.q) + s * 0.62; if (Math.abs(x) < 0.84) p.stroke([[f.cx + x * f.a, f.cy + 0.3 * f.b], [f.cx + (x - s * 0.13) * f.a, f.cy + 0.54 * f.b]], 2.1 * f.u, "rgba(130,72,48,0.55)"); }
    }
  },
};
