// The people of "Why Ten Suspects Pulled a Donkey's Tail": ten suspects, the judge and his wife, the market crowd. Outfits for the shared character rig,
// and what the rig does not have: the wig, the cook's hat, aprons, hands behind the back, and hands with or without soot.
import type { FrontOpts, OverInfo, Outfit, Pen } from "../../shared/actor/rig/toon";
import { LOOK, mix, shade } from "../../shared/actor/rig/toon";

type P2 = [number, number];
export type Over = NonNullable<FrontOpts["over"]>;
const L = (-130 * Math.PI) / 180, /* the new look, with skin hands: in this story black hands mean soot (CHARACTER_ACTING.md, the exception) */ base = { ...LOOK, inkArms: false, armInk: true, hat: "hair", boots: "#3a2a26" } as const;
/** Catmull-Rom through closed points, so cloth and hair have no corners */
export const soft = (q: P2[], n = 5): P2[] => { const o: P2[] = [], N = q.length; for (let i = 0; i < N; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => q[(i + k + N) % N]); for (let j = 0; j < n; j++) { const t = j / n, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); } } return o; };

/** tall white cook's hat */
const cookHat: Over = (p, i, layer) => { if (layer !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc - 30 * u, w = 40 * u, q = soft([[x - w, y], [x - w * 1.02, y - 22 * u], [x - w * 1.42, y - 38 * u], [x - w * 0.95, y - 56 * u], [x, y - 61 * u], [x + w * 0.95, y - 56 * u], [x + w * 1.42, y - 38 * u], [x + w * 1.02, y - 22 * u], [x + w, y], [x, y + 6 * u]]); p.gradFill(q, "#ffffff", "#cdd3df", L, 0.4); p.poly(q, null, 10); p.stroke([[x - w * 1.0, y - 18 * u], [x, y - 12 * u], [x + w * 1.0, y - 18 * u]], 5, "#b8bfce"); for (const k of [-0.45, 0.4]) p.stroke([[x + k * w, y - 26 * u], [x + k * w * 1.1, y - 44 * u]], 4, "#c3cad8"); };
/** a white apron: bib and skirt, over the body */
const apron = (col = "#fbf6ea"): Over => (p, i, layer) => { if (layer !== "body") return; const u = i.u, top = i.chin + 22 * u, h = i.hip, w = 30 * u, q = soft([[300 - w * 0.72, top], [300 + w * 0.72, top], [300 + w * 0.95, h - 22 * u], [300 + w * 1.35, h - 4 * u], [300 + w * 1.4, h + 48 * u], [300, h + 54 * u], [300 - w * 1.4, h + 48 * u], [300 - w * 1.35, h - 4 * u], [300 - w * 0.95, h - 22 * u]], 4); p.gradFill(q, col, shade(col, 0.8), L, 0.4); p.poly(q, null, 7); p.stroke([[300 - w * 1.2, h - 10 * u], [300 + w * 1.2, h - 10 * u]], 5, shade(col, 0.72)); };
/** the judge's wig: rolls of white curls down both sides, and his white bands */
export const wig: Over = (p, i, layer) => { const u = i.u;
  if (layer === "body") { const y = i.chin + 2 * u; for (const s of [-1, 1]) { const q: P2[] = [[300 + s * 1 * u, y], [300 + s * 13 * u, y], [300 + s * 17 * u, y + 40 * u], [300 + s * 3 * u, y + 42 * u]]; p.gradFill(q, "#ffffff", "#cdd4e2", L, 0.4); p.poly(q, null, 7); } return; }
  const x = i.hx ?? 300, y = i.hc, C = "#f7f3ea", D = "#c9c4bd", curl = (cx: number, cy: number, r: number) => { const e: P2[] = []; for (let k = 0; k <= 28; k++) { const a = (k / 28) * 6.2832; e.push([cx + r * 1.12 * Math.cos(a), cy + r * Math.sin(a)]); } p.shadedFill(e, C, D, L, r * 1.1, 0.4); p.poly(e, null, 8); p.arc(cx, cy + r * 0.1, r * 0.5, r * 0.42, 200, 470, 4, "#a9a39c"); };
  const top = soft([[x - 50 * u, y - 6 * u], [x - 54 * u, y - 34 * u], [x - 30 * u, y - 60 * u], [x, y - 66 * u], [x + 30 * u, y - 60 * u], [x + 54 * u, y - 34 * u], [x + 50 * u, y - 6 * u], [x + 38 * u, y - 28 * u], [x, y - 34 * u], [x - 38 * u, y - 28 * u]]); p.gradFill(top, C, D, L, 0.45); p.poly(top, null, 10); p.stroke([[x, y - 64 * u], [x, y - 37 * u]], 4, "#a9a39c"); for (const s of [-1, 1]) { p.stroke([[x + s * 22 * u, y - 59 * u], [x + s * 24 * u, y - 34 * u]], 4, "#b5afa8"); for (const [dy, r, dx] of [[42, 14, 50], [20, 15, 54], [-4, 15, 54]] as const) curl(x + s * dx * u, y + dy * u, r * u); } };
/** cake crumbs and cream on a moustache that says nothing about it */
export const crumbs: Over = (p, i, layer) => { if (layer !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc; for (const [dx, dy, r, c] of [[-15, 30, 3.4, "#c98a4b"], [-6, 34, 2.6, "#e2ab69"], [16, 31, 3.2, "#c98a4b"], [9, 36, 2.4, "#e2ab69"], [20, 24, 4.6, "#ff9fb8"], [-21, 25, 3.6, "#fff6ea"]] as const) p.ell(x + dx * u, y + dy * u, r * u, r * 0.85 * u, c, 4); };
/** fur collar and gold chain of a very rich man */
const fur: Over = (p, i, layer) => { if (layer !== "body") return; const u = i.u, y = i.chin + 5 * u; for (let k = 0; k <= 10; k++) { const a = Math.PI * (k / 10), x = 300 - 50 * u * Math.cos(a), yy = y + 24 * u * Math.sin(a); p.ell(x, yy, 11 * u, 10 * u, k % 2 ? "#fff3dc" : "#f3e2c2", 7); } const c: P2[] = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * (k / 16); c.push([300 - 33 * u * Math.cos(a), y + 22 * u + 32 * u * Math.sin(a)]); } p.stroke(c, 11, "#3a2413"); p.stroke(c, 6, "#ffd24a"); p.ell(300, y + 57 * u, 9 * u, 9 * u, "#ffd24a", 7); };
/** the back of a head: hair all the way down to the nape */
const hairBack = (col: string, top = -47, bun = false): Over => (p, i, layer) => { if (layer !== "head") return; const x = i.hx ?? 300, u = i.u, y = i.hc, q = soft([[x - 50 * u, y + top * 0.35 * u], [x - 51 * u, y + 14 * u], [x - 40 * u, y + 40 * u], [x - 16 * u, y + 51 * u], [x + 16 * u, y + 51 * u], [x + 40 * u, y + 40 * u], [x + 51 * u, y + 14 * u], [x + 50 * u, y + top * 0.35 * u], [x + 30 * u, y + top * u], [x - 30 * u, y + top * u]]); p.gradFill(q, col, shade(col, 0.62), L, 0.4); p.poly(q, null, 11); for (const k of [-0.6, -0.2, 0.25, 0.62]) p.stroke([[x + k * 40 * u, y + (top * 0.3 + 8) * u], [x + k * 34 * u, y + 40 * u]], 4, shade(col, 0.6)); if (bun) { const b: P2[] = []; for (let k = 0; k <= 30; k++) { const a = (k / 30) * 6.2832; b.push([x + 21 * u * Math.cos(a), y - 24 * u + 19 * u * Math.sin(a)]); } p.gradFill(b, col, shade(col, 0.66), L, 0.4); p.poly(b, null, 10); p.arc(x, y - 23 * u, 11 * u, 9 * u, 200, 470, 5, shade(col, 0.6)); } };
/** the same collar from behind */
const furBack: Over = (p, i, layer) => { if (layer !== "body") return; const u = i.u, y = i.chin + 6 * u; for (let k = 0; k <= 8; k++) p.ell(300 + (k - 4) * 11 * u, y + 3 * u * Math.cos((k - 4) * 0.4), 11 * u, 11 * u, k % 2 ? "#fff3dc" : "#f3e2c2", 7); };
/** drops of sweat that run down the temples; k = phase 0..1 */
export const sweat = (k: number): Over => (p, i, layer) => { if (layer !== "head") return; const x = i.hx ?? 300, u = i.u; for (const [s, o] of [[-1, 0], [1, 0.45], [-1, 0.6]] as const) { const t = (k + o) % 1, r = 5.2 * u * Math.sin(Math.PI * Math.min(1, 0.2 + t)); if (r > 1.5) { const cx = x + s * (39 + 3 * t) * u, cy = i.hc + (-20 + 50 * t) * u; const q: P2[] = soft([[cx, cy - r * 1.9], [cx + r, cy], [cx, cy + r * 1.05], [cx - r, cy]], 4); p.poly(q, "#a9dcf7", 5); } } };
/** several overlays on one body */
export const both = (...f: (Over | undefined)[]): Over => (p, i, l) => f.forEach((x) => x?.(p, i, l));

export type Person = { o: Outfit; seed: number; sc: number; len?: number; over?: Over; /** what of it is seen from behind, and from the side */ rear?: Over; side?: Over };
const P = (o: Partial<Outfit> & { jacket: string; pants: string }, seed: number, over?: Over, sc = 1, len?: number): Person => ({ o: { ...base, ...o } as Outfit, seed, sc, over, len });
/** the ten, in the order they stand and go in. The merchant is the last one */
export const TEN: Person[] = [
  P({ build: "stout", skin: "#f1c19b", hair: "#7a4a2a", moustache: "#7a4a2a", bushy: true, jacket: "#f4efe2", pants: "#5a5f74", buttons: "#c9b48a" }, 3, both(apron("#ffffff"), cookHat)),
  P({ build: "lean", skin: "#b97a50", hat: "cap", cap: "#eac56a", hair: "#3a2a22", moustache: "#3a2a22", jacket: "#e9dcb4", vest: "#4f8d3c", pants: "#6d5a3c", noButtons: true }, 8),
  P({ build: "tall", skin: "#f3cba6", hat: "shako", hair: "#4a2c1c", moustache: "#4a2c1c", jacket: "#2f5cb8", sash: "#f3c23c", buttons: "#f3cf5a", pants: "#efe7d2" }, 12),
  P({ build: "adult", skin: "#f6d0ae", hat: "bonnet", hair: "#c9803a", jacket: "#e58a34", dress: "#e58a34", pants: "#8a4a2a", noButtons: true }, 5, apron()),
  P({ build: "kid", skin: "#d59a6e", hat: "cap", cap: "#3f9a86", hair: "#3f2c22", jacket: "#e3bf4e", pants: "#5b5a78" }, 9, undefined, 1, 150),
  P({ build: "tall", skin: "#eebd96", hat: "bald", hair: "#d5d0c8", jacket: "#4a4660", vest: "#efe9da", pants: "#3a3850", noButtons: true }, 17),
  P({ build: "stout", skin: "#c98d62", bun: "#8f3f22", hair: "#8f3f22", jacket: "#5a8fd0", skirt: { col: "#5a8fd0", len: 0.78 }, pants: "#3b5b8a", noButtons: true }, 22, apron("#f6efe0")),
  P({ build: "adult", skin: "#f0bf98", hat: "tophat", hatBand: "#d8b25a", hair: "#a8562c", moustache: "#a8562c", bushy: true, jacket: "#8a5a34", buttons: "#e6c36a", pants: "#574234" }, 27),
  P({ build: "lean", skin: "#f7d3b0", bun: "#5a3222", hair: "#5a3222", jacket: "#1fa592", skirt: { col: "#1fa592", len: 0.78 }, pants: "#17766a", noButtons: true }, 31, apron(), 0.93),
  P({ build: "stout", skin: "#f3bd98", hat: "tophat", hatBand: "#ffd24a", hair: "#2a2125", moustache: "#2a2125", bushy: true, jacket: "#8d3aa0", vest: "#f0b93c", pants: "#4c2560", noButtons: true, boots: "#2a2226" }, 36, fur, 1.04),
];
export const GIRL = 8, MERCHANT = 9;
export const JUDGE = P({ build: "tall", skin: "#f2c5a0", hat: "bald", hair: "#f7f3ea", glasses: true, jacket: "#33509e", skirt: { col: "#33509e", len: 0.9 }, pants: "#26397a", noButtons: true }, 41, wig);
export const WIFE = P({ build: "stout", skin: "#f4c8a4", bun: "#c7bfb6", hair: "#c7bfb6", jacket: "#d3506e", skirt: { col: "#d3506e", len: 0.8 }, pants: "#8e2f48", noButtons: true }, 44, apron());
const COAT = ["#e0693f", "#3f8fbf", "#f0b944", "#6aa84f", "#b4568f", "#4aa7a0", "#d9524a", "#7c6fc0"], SKIN = ["#f1c6a2", "#c98f66", "#e8b48c", "#8f5c3c", "#f6d2b2", "#a96f4a"], HAIR = ["#2a2125", "#7a4a2a", "#c89a4a", "#8a8480", "#3f2c22", "#b3542c"];
/** the market crowd */
export const folk = (i: number): Person => { const b = (["adult", "stout", "lean", "tall", "adult", "lean", "stout"] as const)[i % 7], c = COAT[(i * 5 + 2) % 8], sk = SKIN[(i * 7 + 1) % 6], h = HAIR[(i * 5 + 2) % 6], woman = i % 2 === 1;
  return woman ? P({ build: b === "tall" ? "adult" : b, skin: sk, jacket: c, pants: shade(c, 0.7), hair: h, ...(i % 4 === 1 ? { hat: "bonnet", dress: c } : { bun: h, skirt: { col: c, len: 0.76 } }), noButtons: true }, 60 + i) : P({ build: b, skin: sk, hair: h, jacket: c, pants: mix(shade(c, 0.5), "#4a4a5c", 0.5), buttons: mix(c, "#ffffff", 0.6), hat: i % 4 === 2 ? "cap" : i % 6 === 4 ? "bald" : "hair", cap: COAT[(i * 3 + 5) % 8], ...(i % 4 === 0 ? { moustache: h, bushy: true } : {}) }, 60 + i); };

// ---------------- arms ----------------
/** an open palm toward us. soot: the whole hand is black, with a grey shine and a smear up the cuff */
export const palm = (g: Pen, q: P2, skin: string, r: number, soot: boolean) => { g.ell(q[0], q[1], r, r * 0.96, soot ? "#26232a" : skin, 6); if (soot) { g.arc(q[0], q[1], r * 0.6, r * 0.56, 205, 290, 5, "#77727f"); g.ell(q[0] + r * 0.25, q[1] + r * 0.2, r * 0.2, r * 0.13, "#4b4751", 0); } };
/** an arm from the shoulder that folds behind the back: drawn behind everything that is on the card already */
export const armBehind = (g: Pen, i: OverInfo, n: 0 | 1, len = 199) => { const s = i.sh[n], sg = n ? 1 : -1, k = len / 199, pts: P2[] = soft2([[s[0], s[1]], [s[0] + sg * 30 * k, s[1] + 78 * k], [s[0] + sg * 6 * k, s[1] + 138 * k], [s[0] - sg * 46 * k, s[1] + 142 * k]]), c = g.g; c.save(); c.globalCompositeOperation = "destination-over"; g.stroke(pts, 14.5, i.armCol); g.stroke(pts, 22); c.restore(); g.stroke(pts.slice(0, 5), 13.5, i.armCol); };
const soft2 = (q: P2[]): P2[] => { const o: P2[] = []; for (let i = 0; i + 1 < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; for (let j = 0; j < 7; j++) { const t = j / 7, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); } } o.push(q[q.length - 1]); return o; };
TEN[0].rear = both(hairBack("#7a4a2a", -34), cookHat); TEN[GIRL].rear = hairBack("#5a3222", -47, true); TEN[0].side = cookHat; TEN[MERCHANT].side = furBack; TEN[MERCHANT].rear = both(furBack, hairBack("#2a2125", -20));
JUDGE.side = wig;
