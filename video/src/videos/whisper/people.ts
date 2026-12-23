// The people of "Why Nobody Entered This House": outfits for the shared character rig, and the knee-length hair and beards drawn on top of it.
import type { FrontOpts, OverInfo, Outfit, Pen } from "../../shared/actor/rig/toon";
import { bodyFront, shade } from "../../shared/actor/rig/toon";
import type { P2 } from "../../shared/actor/rig/acting2";
import { spl } from "./animals";

const base = { hat: "hair", armInk: true, boots: "#2b211f" } as const;
export const MAYOR: Outfit = { ...base, build: "stout", skin: "#e9b792", hat: "tophat", hatBand: "#c9a23f", hair: "#8d8a86", jacket: "#5b3550", buttons: "#e8c45a", sash: "#c9a23f", pants: "#3a2f3d" };
export const GIRL: Outfit = { ...base, build: "kid", skin: "#e8b088", hair: "#d0592c", jacket: "#3f9a8e", pants: "#2f6f68" };
/** the girl's size next to a grown-up */
export const GS = 0.72;
const LIGHT = (-130 * Math.PI) / 180, BEARD = "#b3afa9";
export type Hair = { col: string; beard?: "whole" | "half"; /** tips to the side, design units */ sway?: number; /** 0..1: thrown up and out */ fly?: number };
/** the beard from the chin to the knees. half -1 = what the mayor keeps, 1 = what he lost, 0 = all of it */
export const beard = (g: Pen, i: OverInfo, half: -1 | 0 | 1, sw = 0, y0 = i.chin - i.HH * 0.2) => {
  const u = i.u, cx = 300, w = i.HH * 0.36, kn = i.hip + (950 - i.hip) * 0.52, off = y0 - (i.chin - i.HH * 0.2), X = (k: number, y: number, s = 0): P2 => [cx + k * w + s * sw, y + off];
  const L: P2[] = [X(-1, i.chin - i.HH * 0.2), X(-0.98, i.chin + 60 * u), X(-0.86, i.hip, 0.5), X(-0.5, kn - 14 * u, 1), X(-0.24, kn + 16 * u, 1), X(0, kn + 30 * u, 1)], R: P2[] = [X(0.24, kn + 16 * u, 1), X(0.5, kn - 14 * u, 1), X(0.86, i.hip, 0.5), X(0.98, i.chin + 60 * u), X(1, i.chin - i.HH * 0.2)], top: P2[] = [X(0.5, i.chin - i.HH * 0.14), X(0, i.chin - i.HH * 0.17), X(-0.5, i.chin - i.HH * 0.14)];
  const cut: P2[] = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [cx + (k % 2 ? 6 : -4) * u + sw * (1 - t), kn + 26 * u + (i.chin - i.HH * 0.1 - kn - 26 * u) * t + off] as P2; }); // the straight, slightly ragged scissor cut
  const p = half === 0 ? [...L, ...R, ...top] : half < 0 ? [...L, ...cut, X(-0.5, i.chin - i.HH * 0.14)] : [...cut.slice().reverse(), ...R, X(0.5, i.chin - i.HH * 0.14)];
  if (half < 0) { const stub: P2[] = [X(0.02, i.chin - i.HH * 0.14), ...Array.from({ length: 7 }, (_, k) => X(0.08 + k * 0.15, i.chin + (k % 2 ? 2 : 15) * u)), X(1, i.chin - i.HH * 0.2), X(0.5, i.chin - i.HH * 0.14)]; g.gradFill(stub, BEARD, shade(BEARD, 0.78), LIGHT, 0.4); g.poly(stub, null, 8); }
  g.gradFill(p, BEARD, shade(BEARD, 0.74), LIGHT, 0.4); g.poly(p, null, 9); for (const k of half ? [half * 0.32, half * 0.66] : [-0.62, -0.2, 0.24, 0.64]) g.stroke([X(k, i.chin + 24 * u), X(k * 0.96, i.hip, 0.5), X(k * 0.62, kn - 26 * u, 1)], 4, shade(BEARD, 0.62));
};
/** two curtains of hair in front of the shoulders (over the body, under the head) */
export const longHair = (h: Hair): Partial<FrontOpts> => ({ over: (g, i, layer) => {
  const u = i.u, cx = 300, kn = i.hip + (950 - i.hip) * 0.52, sw = (h.sway ?? 0) * u, fl = h.fly ?? 0; g.ol = 9;
  if (layer === "body") for (const s of [-1, 1]) { const w = i.HH * 0.5, x0 = cx + s * w * 0.78, out = s * fl * 70 * u, up = fl * 60 * u, q = (k: number, y: number, t = 0): P2 => [x0 + s * w * k + sw * t + out * t, y - up * t * t];
    const p = spl([q(-0.36, i.hc), q(-0.32, i.chin + 30 * u, 0.3), q(-0.24, i.hip, 0.7), q(-0.16, kn - 20 * u, 1), q(-0.05, kn + 10 * u, 1.05), q(0.06, kn - 8 * u, 1), q(0.17, kn + 20 * u, 1.1), q(0.29, kn - 4 * u, 1), q(0.42, kn + 6 * u, 1.05), q(0.47, i.hip, 0.7), q(0.44, i.chin + 20 * u, 0.3), q(0.3, i.hc)], 4), d = shade(h.col, 0.7); g.gradFill(p, h.col, d, LIGHT, 0.45); g.poly(p, null, 9);
    for (const k of [-0.1, 0.1, 0.28]) g.stroke(spl([q(k, i.chin + 14 * u, 0.2), q(k + 0.02, i.hip, 0.7), q(k, kn - 24 * u, 1), q(k + 0.02, i.hip, 0.7)], 5).slice(0, 11), 4.5, shade(h.col, 0.62)); }
  else if (h.beard) beard(g, i, h.beard === "half" ? -1 : 0, sw);
} });
/** what hangs on the hook in shot 23: his own hat and the half he lost, from the same drawing as shot 4 */
export const drawTrophy = (g: Pen, swing = 0) => {
  let info: OverInfo | null = null; const c = g.g; c.save(); c.beginPath(); c.rect(0, 0, 600, 0.1); c.clip(); bodyFront(g, MAYOR, { mode: "stand", seed: 21, over: (_g, i, l) => { if (l === "head") info = i; } }); c.restore();
  const i = info as OverInfo | null; if (!i) return; const brim = i.hc - i.HH * HAT.brim; g.rot = null; g.ol = 9;
  const y0 = brim + i.HH * 0.09; beard(g, i, 1, swing, y0); g.line([[300 - i.HH * 0.03, y0 + i.HH * 0.1], [300 + i.HH * 0.37, y0 + i.HH * 0.1]], "#d8342c", 15);
  c.save(); c.beginPath(); c.rect(204, 0, 180, brim); c.rect(0, brim - 12, 600, 12); c.clip(); bodyFront(g, MAYOR, { mode: "stand", seed: 21 }); c.restore();
};
/** where the hat ends, in head heights above the middle of the head */
export const HAT = { brim: 0.24 };
