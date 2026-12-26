// The people of "Why This Village Has 300 Graves": outfits for the shared character rig, the king's crown and the elder's beard, and the cart horse (drawn here).
import type { FrontOpts, OverInfo, Outfit, Pen } from "../../shared/actor/rig/toon";
import { mix, shade } from "../../shared/actor/rig/toon";

type P2 = [number, number];
type Over = NonNullable<FrontOpts["over"]>;
const L = (-130 * Math.PI) / 180;
const base = { hat: "hair", armInk: true, boots: "#2a2226" } as const;
/** the king's tax collector: tall, thin and brass-buttoned. The only strong blue in the village */
export const TAX: Outfit = { ...base, build: "tall", skin: "#f1c7a4", hat: "shako_tall", hair: "#4a2c1c", moustache: "#4a2c1c", jacket: "#2f62c4", buttons: "#f3cf5a", sash: "#eab53a", pants: "#e9e0cc", boots: "#2a2226" };
/** next autumn: the same coat, a lot more collector */
export const TAX_FAT: Outfit = { ...TAX, build: "stout", bushy: true };
/** Old Tom, who has been buried a few times: small, white tuft, big white moustache, green waistcoat, red neckerchief */
export const TOM: Outfit = { ...base, build: "lean", skin: "#f0bd97", hat: "quiff", hair: "#f4f1ec", moustache: "#f4f1ec", bushy: true, glasses: true, jacket: "#f0e8d6", vest: "#3f9a52", pants: "#4d443f", noButtons: true };
export const TOM_S = 0.86;
/** the village elder: bald, with a beard (drawn by `beard`) */
export const ELDER: Outfit = { ...base, build: "tall", skin: "#d9a17a", hat: "bald", hair: "#e9e6e0", moustache: "#e9e6e0", bushy: true, jacket: "#3a3645", pants: "#2f2c38", buttons: "#8f8a9c" };
/** the mourner who cannot keep a straight face */
export const GIRL: Outfit = { ...base, build: "lean", skin: "#f6d0ae", hair: "#d8642e", bun: "#d8642e", jacket: "#443a55", pants: "#352f42", skirt: { col: "#443a55", len: 0.78 }, noButtons: true };
export const GIRL_S = 0.94;
/** the two shruggers in front: a big man with a black moustache, a round-faced woman with a bonnet */
export const CRIER: Outfit = { ...base, build: "stout", skin: "#edb893", hair: "#2a2125", moustache: "#2a2125", bushy: true, jacket: "#33384a", pants: "#2b2d3a", buttons: "#7d8397" };
export const NEIGH: Outfit = { ...base, build: "adult", skin: "#b97c54", hat: "hair", hair: "#3a2a22", jacket: "#4b4038", pants: "#352f2d", glasses: true, buttons: "#a08d77" };
export const BOY: Outfit = { ...base, build: "kid", skin: "#f2c39c", hat: "cap", cap: "#5a5f74", hair: "#c98a3a", jacket: "#3c4152", pants: "#2f3040" };
export const KING: Outfit = { ...base, build: "stout", skin: "#f0bf98", hair: "#a2502a", moustache: "#a2502a", bushy: true, jacket: "#b52f3c", vest: "#f3ead6", pants: "#6a2430", noButtons: true, boots: "#4a2a22" };

/** everybody else, in black that is never quite black: charcoal, plum, bottle green, brown */
const COAT = ["#4a5068", "#5e4a64", "#46595d", "#64534a", "#3f4862", "#594a53", "#525d75", "#6a5864"], SKIN = ["#f1c6a2", "#c98f66", "#e8b48c", "#8f5c3c", "#f6d2b2", "#a96f4a"], HAIR = ["#2a2125", "#7a4a2a", "#c89a4a", "#8a8480", "#3f2c22", "#b3542c", "#d9d4cc"];
export const folk = (i: number): Outfit => {
  const b = (["adult", "stout", "tall", "lean", "adult", "lean", "stout", "adult"] as const)[i % 8], c = COAT[(i * 5 + 2) % 8], sk = SKIN[(i * 7 + 1) % 6], h = HAIR[(i * 3 + 2) % 7], woman = i % 3 === 1;
  if (woman) return { ...base, build: b === "tall" ? "adult" : b, skin: sk, jacket: c, pants: shade(c, 0.8), hair: h, ...(i % 2 ? { hat: "bonnet", dress: shade(c, 1.12) } : { bun: h, skirt: { col: c, len: 0.76 } }), noButtons: true };
  return { ...base, build: b, skin: sk, hair: h, jacket: c, pants: shade(c, 0.78), buttons: mix(c, "#ffffff", 0.4), hat: i % 4 === 2 ? "tophat" : i % 5 === 3 ? "bald" : "hair", hatBand: "#1d1a22", ...(i % 4 === 0 ? { moustache: h, bushy: true } : {}) };
};

/** a long soft beard under the elder's moustache */
export const beard = (col: string): Over => (p, i, layer) => { if (layer !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.chin - 15 * u, q: P2[] = [[x - 30 * u, y - 6 * u], [x - 34 * u, y + 14 * u], [x - 22 * u, y + 44 * u], [x - 4 * u, y + 66 * u], [x + 6 * u, y + 64 * u], [x + 23 * u, y + 42 * u], [x + 34 * u, y + 14 * u], [x + 30 * u, y - 6 * u], [x + 12 * u, y + 7 * u], [x - 12 * u, y + 7 * u]]; const s = soft(q); p.gradFill(s, col, shade(col, 0.8), L, 0.4); p.poly(s, null, 9); for (const k of [-0.5, 0, 0.5]) p.stroke([[x + k * 30 * u, y + 18 * u], [x + k * 18 * u, y + 42 * u]], 4, shade(col, 0.68)); };
/** the crown, sitting on the hair */
export const crown: Over = (p, i, layer) => { if (layer !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc - 34 * u, w = 40 * u, q: P2[] = [[x - w, y + 8 * u], [x - w * 1.12, y - 28 * u], [x - w * 0.56, y - 10 * u], [x, y - 36 * u], [x + w * 0.56, y - 10 * u], [x + w * 1.12, y - 28 * u], [x + w, y + 8 * u], [x, y + 13 * u]]; p.gradFill(q, "#ffd95a", "#d9962a", L, 0.45); p.poly(q, null, 11); for (const [dx, dy, c] of [[-1.12, -30, "#e8463c"], [0, -39, "#3f8fd8"], [1.12, -30, "#e8463c"]] as const) p.ell(x + dx * w, y + dy * u, 5.5 * u, 5.5 * u, c, 7); for (const k of [-0.6, 0, 0.6]) p.ell(x + k * w, y + 1 * u, 4.5 * u, 4 * u, k ? "#3f8fd8" : "#e8463c", 5); };
/** a red neckerchief */
export const kerchief: Over = (p, i, layer) => { if (layer !== "body") return; const u = i.u, x = 300, y = i.chin + 1 * u; const q: P2[] = [[x - 27 * u, y - 3 * u], [x + 27 * u, y - 3 * u], [x + 19 * u, y + 9 * u], [x, y + 25 * u], [x - 19 * u, y + 9 * u]]; p.gradFill(q, "#e2473a", "#a92d2a", L, 0.4); p.poly(q, null, 8); };
/** several overlays on one body */
export const both = (...f: (Over | undefined)[]): Over => (p, i, l) => f.forEach((x) => x?.(p, i, l));
/** a white handkerchief in a hand (final canvas units) */
export const hanky = (g: Pen, q: P2, k = 1, wind = 0) => { const s = 1.05 * k, z: P2[] = soft([[q[0] - 26 * s, q[1] - 16 * s], [q[0] + 4 * s, q[1] - 24 * s], [q[0] + 29 * s, q[1] - 10 * s], [q[0] + (24 + 5 * wind) * s, q[1] + 24 * s], [q[0] + (4 + 6 * wind) * s, q[1] + 36 * s], [q[0] - (16 - 5 * wind) * s, q[1] + 27 * s], [q[0] - 30 * s, q[1] + 9 * s]]); g.gradFill(z, "#ffffff", "#cfd6e4", L, 0.4); g.poly(z, null, 7); g.stroke([[q[0] - 6 * s, q[1] - 6 * s], [q[0] + (2 + 4 * wind) * s, q[1] + 22 * s]], 3.5, "#aeb8cc"); };
/** tears that run down both cheeks; k = phase 0..1 */
export const tears = (k: number): Over => (p, i, layer) => { if (layer !== "head") return; const x = i.hx ?? 300, u = i.u; for (const s of [-1, 1]) for (const o of [0, 0.5]) { const t = (k + o + (s > 0 ? 0.25 : 0)) % 1, y = i.hc + (10 + 34 * t) * u, r = 4.4 * u * Math.sin(Math.PI * Math.min(1, 0.25 + t)); if (r > 1) p.ell(x + s * (23 + 5 * t) * u, y, r, r * 1.35, "#8fd0f4", 4); } };

/** Catmull-Rom through closed points, so cloth and hair have no corners */
export const soft = (q: P2[], n = 5): P2[] => { const o: P2[] = [], N = q.length; for (let i = 0; i < N; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => q[(i + k + N) % N]); for (let j = 0; j < n; j++) { const t = j / n, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); } } return o; };

export type { OverInfo };
