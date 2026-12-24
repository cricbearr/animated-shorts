// The people of "Why Nobody Entered This House": outfits for the shared character rig, and the knee-length hair and beards drawn on top of it.
import type { FrontOpts, OverInfo, Outfit, Pen } from "../../shared/actor/rig/toon";
import { bodyFront, shade } from "../../shared/actor/rig/toon";
import type { P2 } from "../../shared/actor/rig/acting2";
import { pom, spl } from "./animals";
import { lp } from "./light";

const base = { hat: "hair", armInk: true, boots: "#2b211f" } as const;
export const MAYOR: Outfit = { ...base, build: "stout", skin: "#e9b792", hat: "tophat", hatBand: "#c9a23f", hair: "#8d8a86", jacket: "#5b3550", buttons: "#e8c45a", sash: "#c9a23f", pants: "#3a2f3d" };
export const GIRL: Outfit = { ...base, build: "kid", skin: "#e8b088", hair: "#d0592c", jacket: "#3f9a8e", pants: "#2f6f68" };
/** the girl's size next to a grown-up */
export const GS = 0.72;
const LIGHT = (-130 * Math.PI) / 180, BEARD = "#b3afa9";
export type Hair = { col: string; beard?: "whole" | "half"; /** tips to the side, design units */ sway?: number; /** 0..1: thrown up and out */ fly?: number; /** the curtain on the right is being cut: [height of the cut in head heights below the chin, how far the piece has fallen 0..1], the lower cut first */ snips?: [number, number][]; /** 0..1: everything that hangs has been cut loose and slides down */ drop?: number };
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
  if (layer === "body" && (h.drop ?? 0) < 1) for (const s of [-1, 1]) { const w = i.HH * 0.5, x0 = cx + s * w * 0.78, out = s * fl * 70 * u, up = fl * 60 * u, q = (k: number, y: number, t = 0): P2 => [x0 + s * w * k + sw * t + out * t, y - up * t * t];
    const p = spl([q(-0.36, i.hc), q(-0.32, i.chin + 30 * u, 0.3), q(-0.24, i.hip, 0.7), q(-0.16, kn - 20 * u, 1), q(-0.05, kn + 10 * u, 1.05), q(0.06, kn - 8 * u, 1), q(0.17, kn + 20 * u, 1.1), q(0.29, kn - 4 * u, 1), q(0.42, kn + 6 * u, 1.05), q(0.47, i.hip, 0.7), q(0.44, i.chin + 20 * u, 0.3), q(0.3, i.hc)], 4), d = shade(h.col, 0.7), all = () => { g.gradFill(p, h.col, d, LIGHT, 0.45); g.poly(p, null, 9); for (const k of [-0.1, 0.1, 0.28]) g.stroke(spl([q(k, i.chin + 14 * u, 0.2), q(k + 0.02, i.hip, 0.7), q(k, kn - 24 * u, 1), q(k + 0.02, i.hip, 0.7)], 5).slice(0, 11), 4.5, shade(h.col, 0.62)); };
    if (h.drop) { if (s > 0 && h.snips?.length) continue; const c = g.g; c.save(); c.translate(x0 + s * 50 * u * h.drop, i.hip + 760 * u * h.drop ** 1.7); c.rotate(s * 0.35 * h.drop); c.translate(-x0, -i.hip); all(); c.restore(); continue; }
    if (s < 0 || !h.snips?.some(([, k]) => k > 0)) { all(); continue; }
    // the pieces between the cuts: what is cut drops and tips over, what is left keeps a ragged edge
    const X0 = x0 - w * 0.8, X1 = x0 + w * 0.9, edge = (y: number): P2[] => Array.from({ length: 9 }, (_, n) => [X0 + ((X1 - X0) * n) / 8, y + (n % 2 ? 9 : -9) * u] as P2), cuts = h.snips.filter(([, k]) => k > 0).map(([y, k]) => [i.chin + y * i.HH, k] as const), piece = (top: P2[], bot: P2[], k: number) => { if (k >= 1) return; const c = g.g, m: P2 = [x0, (top[0][1] + bot[0][1]) / 2]; c.save(); c.translate(m[0] + 40 * u * k, m[1] + 560 * u * k ** 1.8); c.rotate(0.5 * k); c.translate(-m[0], -m[1]); const P = [...top, ...bot.slice().reverse()]; g.clip(P, all); g.clip(p, () => { if (top[0][1] > i.hc) g.stroke(top, 9); if (bot[0][1] < kn) g.stroke(bot, 9); }); c.restore(); };
    let bot = edge(kn + 200 * u); for (const [y, k] of cuts) { const top = edge(y); piece(top, bot, k); bot = top; } piece(edge(i.hc - 40 * u).map(([x]) => [x, i.hc - 40 * u] as P2), bot, 0); }
  else if (h.beard) beard(g, i, h.beard === "half" ? -1 : 0, sw);
} });
/** what the parrot leaves of the mayor (outfit with `hat: null`): the dog's cut on a man. A topknot in two storeys, one curl left over one ear, the other side bald, a strip he forgot; the half beard stays as it was.
 *  jig: the topknot wobbles, design units */
export const mayorCut = (jig = 0, sway = 0): Partial<FrontOpts> => ({ over: (g, i, layer) => {
  if (layer !== "head") return; const u = i.u, H = i.HH, hc = i.hc, col = MAYOR.hair!, c: [string, string, string] = ["#c9c5be", "#94908b", "#8d8984"]; g.ol = 9;
  beard(g, i, -1, sway * u);
  for (const [x, y] of [[0.34, -0.2], [0.44, -0.08], [0.22, -0.3], [-0.2, -0.27]] as const) g.stroke([[300 + x * H, hc + y * H], [300 + (x + 0.035) * H, hc + (y - 0.05) * H]], 4, shade(MAYOR.skin!, 0.72)); // stubble
  { const p: P2[] = []; for (let k = 0; k <= 6; k++) p.push([300 + (0.2 + 0.06 * k) * H, hc + (-0.39 + 0.05 * k - (k % 2 ? 0.075 : 0)) * H]); for (let k = 6; k >= 0; k--) p.push([300 + (0.17 + 0.055 * k) * H, hc + (-0.3 + 0.05 * k + (k % 2 ? 0.03 : 0)) * H]); g.gradFill(p, c[0], c[1], LIGHT, 0.45); g.poly(p, null, 7); } // the strip he forgot
  const j = jig * u, ex = 300 - 0.62 * H; { const lock = spl([[300 - 0.4 * H, hc - 0.3 * H], [300 - 0.56 * H, hc - 0.2 * H], [ex - 0.06 * H, hc + 0.02 * H], [ex - 0.1 * H + sway * 0.6 * u, hc + 0.3 * H], [ex + 0.05 * H + sway * 0.6 * u, hc + 0.3 * H], [ex + 0.1 * H, hc + 0.02 * H], [300 - 0.42 * H, hc - 0.14 * H]], 5); g.gradFill(lock, c[0], c[1], LIGHT, 0.45); g.poly(lock, null, 8); } void col; pom(g, ex - 0.03 * H + sway * u, hc + 0.36 * H, 0.2 * H, 7, 0.16, 0, c);
  pom(g, 300 + j * 0.4, hc - 0.64 * H, 0.33 * H, 9, 0.16, 0, c); pom(g, 300 + 0.2 * H + j, hc - 1.04 * H, 0.19 * H, 7, 0.16, 0, c); // the topknot
} });
/** the last cut: what comes off his head, t seconds after it. The curls start round the edge of the head and drift down past the face */
export const mayorCurls = (g: Pen, i: OverInfo, t: number) => { const H = i.HH; g.ol = 8; for (const [x, y, vx, r, up] of [[-0.62, -0.1, -46, 0.16, 60], [0.66, -0.2, 52, 0.19, 95], [-0.42, -0.42, -66, 0.13, 130], [0.5, 0.12, 26, 0.13, 20], [0.3, -0.5, 74, 0.15, 150]] as const) { const X = 300 + x * H + vx * t + 14 * Math.sin(t * 6 + x * 9), Z = i.hc + y * H - up * t + 640 * t * t; pom(g, X, Z, r * H, 8, 0.16, t * 3 * Math.sign(vx), ["#c9c5be", "#94908b", "#8d8984"]); } };
/** and just before it: the comb has pulled a lock straight up. tip = where the comb holds it */
export const mayorLock = (g: Pen, i: OverInfo, tip: P2, k: number) => { if (k <= 0) return; const H = i.HH, b = i.hc - 0.4 * H, X = lp(300 + 0.16 * H, tip[0], k), Z = lp(b - 0.05 * H, tip[1], k), p = spl([[300 - 0.16 * H, b + 0.03 * H], [lp(300 - 0.02 * H, X, 0.45) - 0.07 * H, lp(b, Z, 0.55)], [X - 0.07 * H, Z], [X + 0.02 * H, Z - 0.05 * H], [X + 0.1 * H, Z + 0.02 * H], [lp(300 + 0.3 * H, X, 0.5) + 0.07 * H, lp(b, Z, 0.5)], [300 + 0.42 * H, b + 0.1 * H], [300 + 0.12 * H, b + 0.09 * H]], 5); g.ol = 9; g.gradFill(p, MAYOR.hair!, shade(MAYOR.hair!, 0.7), LIGHT, 0.45); g.poly(p, null, 9); for (const s of [0, 0.12]) g.stroke([[300 + (0.05 + s) * H, b], [X + (s - 0.03) * H, Z + 0.06 * H]], 4.5, shade(MAYOR.hair!, 0.62)); };
/** the town. 0 and 1 are the two neighbours of the first shot; 2 also hammers in shot 5 and strolls through shot 26 */
const F = (build: Outfit["build"], skin: string, hair: string, jacket: string, pants: string): Outfit => ({ ...base, build, skin, hair, jacket, pants });
export const FOLK: Outfit[] = [F("lean", "#f0c8a2", "#6b4427", "#bf5a30", "#4a4038"), F("stout", "#c98d62", "#3a2a2c", "#5a8a50", "#3c3a30"), F("tall", "#e4b48c", "#d8a745", "#476b9a", "#39404d"), F("lean", "#a86f48", "#7d7876", "#94506c", "#3f3338"), F("stout", "#eec09a", "#a5452c", "#c79a3c", "#4b4137"), F("tall", "#8f5c3c", "#2f2528", "#3f8c8a", "#33383f"), F("lean", "#f3cfae", "#c9c2b8", "#6b5a9c", "#3b3548"), F("tall", "#d9a27a", "#8a5a34", "#a83f45", "#40363a")];
/** the same hair from behind: one sheet from the crown to the knees */
export const backHair = (h: Hair): Partial<FrontOpts> => ({ over: (g, i, layer) => { if (layer !== "head") return; const u = i.u, kn = i.hip + (950 - i.hip) * 0.52, sw = (h.sway ?? 0) * u, w = i.HH * 0.46, y0 = i.hc - i.HH * 0.19, hx = i.hx ?? 300, cx = (i.sh[0][0] + i.sh[1][0]) / 2, q = (k: number, y: number, t = 0): P2 => [hx + (cx - hx) * Math.min(1, t) + k * w + sw * t, y]; g.ol = 9; const tips: P2[] = Array.from({ length: 11 }, (_, n) => q(0.96 - n * 0.192, kn + (n % 2 ? 24 : -6) * u, 1)), p: P2[] = [q(-0.98, y0), ...spl([q(-0.98, y0), q(-1.1, i.chin + 20 * u, 0.3), q(-1.08, i.hip, 0.7), q(-0.98, kn - 14 * u, 1)], 6).slice(0, 18), ...tips.reverse(), ...spl([q(0.98, kn - 14 * u, 1), q(1.08, i.hip, 0.7), q(1.1, i.chin + 20 * u, 0.3), q(0.98, y0)], 6).slice(0, 18), q(0.98, y0)]; g.gradFill(p, h.col, shade(h.col, 0.7), LIGHT, 0.45); g.poly(p, null, 9); for (const k of [-0.66, -0.3, 0.04, 0.38, 0.72]) g.stroke([q(k, i.chin + 10 * u, 0.2), q(k * 1.03, i.hip, 0.7), q(k, kn - 26 * u, 1)], 4.5, shade(h.col, 0.6)); } });
/** and from the side (he looks to the right): a sheet over back and arm, the beard in front of the chest. u, HH, chin, hc, hip as the front drawing reports them for this build */
export const sideHair = (g: Pen, i: Pick<OverInfo, "u" | "HH" | "chin" | "hc" | "hip">, h: Hair) => { const u = i.u, kn = i.hip + (950 - i.hip) * 0.52, sw = (h.sway ?? 0) * u, y0 = i.hc + i.HH * 0.2; g.ol = 9; g.rot = null;
  if (h.beard) { const b: P2[] = [[322, i.chin - i.HH * 0.2], ...spl([[318, i.chin + 40 * u], [322 + sw * 0.5, i.hip], [352 + sw, kn - 8 * u], [376 + sw, kn + 26 * u], [398 + sw, kn - 6 * u], [410 + sw * 0.6, i.hip], [412, i.chin + 30 * u], [402, i.chin - i.HH * 0.1]], 6).slice(0, 42), [402, i.chin - i.HH * 0.12], [372, i.chin - i.HH * 0.08]]; g.gradFill(b, BEARD, shade(BEARD, 0.74), LIGHT, 0.4); g.poly(b, null, 9); for (const k of [346, 376]) g.stroke([[k, i.chin + 26 * u], [k + 4 + sw * 0.5, i.hip], [k + 10 + sw, kn - 30 * u]], 4, shade(BEARD, 0.62)); }
  const x0 = 300 - i.HH * 0.52, e = i.hip, p: P2[] = [[x0 + 5, y0 - 4], ...spl([[x0 + 2, y0], [x0 - 14, i.chin + 40 * u], [x0 - 10 + sw * 0.7, e], [x0 + 6 + sw, kn - 8 * u], [x0 + 26 + sw, kn + 24 * u], [x0 + 42 + sw, kn - 2 * u], [x0 + 66 + sw, kn + 30 * u], [x0 + 88 + sw, kn + 2 * u], [x0 + 112 + sw, kn + 26 * u], [x0 + 130 + sw, kn - 8 * u], [x0 + 142 + sw * 0.7, e], [x0 + 136, i.chin + 30 * u], [x0 + 122, y0 + 6]], 5).slice(0, 61), [x0 + 118, y0]]; g.gradFill(p, h.col, shade(h.col, 0.7), LIGHT, 0.45); g.stroke(p, 9); for (const k of [30, 66, 102]) g.stroke([[x0 + k, i.chin], [x0 + k + sw * 0.7, e], [x0 + k + sw, kn - 24 * u]], 4.5, shade(h.col, 0.62)); };
/** what hangs on the hook in shot 23: his own hat and the half he lost, from the same drawing as shot 4 */
export const drawTrophy = (g: Pen, swing = 0) => {
  let info: OverInfo | null = null; const c = g.g; c.save(); c.beginPath(); c.rect(0, 0, 600, 0.1); c.clip(); bodyFront(g, MAYOR, { mode: "stand", seed: 21, over: (_g, i, l) => { if (l === "head") info = i; } }); c.restore();
  const i = info as OverInfo | null; if (!i) return; const brim = i.hc - i.HH * HAT.brim; g.rot = null; g.ol = 9;
  const y0 = brim + i.HH * 0.09; beard(g, i, 1, swing, y0); g.line([[300 - i.HH * 0.03, y0 + i.HH * 0.1], [300 + i.HH * 0.37, y0 + i.HH * 0.1]], "#d8342c", 15);
  c.save(); c.beginPath(); c.rect(204, 0, 180, brim); c.rect(0, brim - 12, 600, 12); c.clip(); bodyFront(g, MAYOR, { mode: "stand", seed: 21 }); c.restore();
};
/** where the hat ends, in head heights above the middle of the head */
export const HAT = { brim: 0.24 };
