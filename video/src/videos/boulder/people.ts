// The people of "Why She Watered a Rock Every Night": outfits for the shared character rig, and the oxen (drawn here).
import type { Outfit, Pen } from "../../shared/actor/rig/toon";
import { shade, mix } from "../../shared/actor/rig/toon";

type P2 = [number, number];
const base = { hat: "hair", armInk: true, boots: "#3a2a22" } as const;
/** the old lady: small, a grey bun, round glasses, a mustard cardigan over a long green skirt */
export const LADY: Outfit = { ...base, build: "lean", skin: "#f0c3a0", hair: "#dcd8d4", bun: "#dcd8d4", glasses: true, jacket: "#e0a32e", vest: "#f3ead6", pants: "#3f7a5c", skirt: { col: "#3f7a5c", len: 0.74, stripe: "#e9d9a8" }, noButtons: true };
/** her size next to a grown-up */
export const LS = 0.76;
/** the mayor: as wide as he is proud. Crimson coat, gold sash and chain, a top hat with a gold band */
export const MAYOR: Outfit = { ...base, build: "stout", skin: "#eab08c", hat: "tophat", hatBand: "#e2b43c", hair: "#4a2f22", moustache: "#4a2f22", bushy: true, jacket: "#b3303a", buttons: "#f0c850", sash: "#e2b43c", pants: "#2f3350", boots: "#241d22" };
export const STRONG: Outfit = { ...base, build: "stout", skin: "#cf8f63", hat: "bald", hair: "#2a201e", moustache: "#2a201e", bushy: true, jacket: "#e9e2d0", print: { col: "#c8413a", kind: "check" }, sleeve: "none", belt: "#4a3226", noButtons: true, pants: "#40566e" };
const F = (build: Outfit["build"], skin: string, hair: string, jacket: string, pants: string, more: Partial<Outfit> = {}): Outfit => ({ ...base, build, skin, hair, jacket, pants, ...more });
/** the town, laughing. 5 is the boy with the plant food */
export const FOLK: Outfit[] = [F("tall", "#eabf97", "#a5552c", "#3f78a8", "#3b3f4d"), F("stout", "#b97c54", "#2c2224", "#6b9a4a", "#3f3a33", { moustache: "#2c2224" }), F("lean", "#f3cfae", "#d9a441", "#a8508a", "#4a3a56", { bun: "#d9a441", skirt: { col: "#6a3f78", len: 0.7 }, noButtons: true }), F("adult", "#8f5c3c", "#221a1c", "#e08a3a", "#38424f"), F("tall", "#e8b58d", "#7d7876", "#4f9a94", "#40363a", { moustache: "#8d8886" }), F("kid", "#e8b088", "#c8632c", "#3c86b8", "#7a5a36", { hat: "cap", cap: "#d8483c" })];

export type Ox = { coat: number; step: number; amp: number; low?: number; eye?: "strain" | "calm" | "wide"; sway?: number; puff?: number };
const COATS = [["#b98054", "#8f5c39"], ["#e8dcc6", "#c4b394"], ["#7c5138", "#573626"]];
/** an ox from the front, pulling: 600 x 1000 like every card, feet at y = 975, about 1.55 m to the shoulder at scale 1. step = phase of the feet, amp = how much they lift, low = head down 0..1 */
export const drawOx = (p: Pen, o: Ox) => {
  const [c, d] = COATS[o.coat % 3], L = (-130 * Math.PI) / 180, low = o.low ?? 0.5, sw = o.sway ?? 0, two = Math.PI * 2, bob = o.amp * 10 * Math.cos(two * 2 * o.step), cx = 300 + sw * 0.5, top = 330 + bob;
  p.ol = 11; p.rot = null;
  const oval = (x: number, y: number, a: number, b: number, n = 40, sq = 2.3): P2[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * two, q = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / sq); return [x + a * q(Math.cos(t)), y + b * q(Math.sin(t))]; });
  const blob = (q: P2[], a: string, b: string, w = 11) => { p.gradFill(q, a, b, L, 0.42); p.poly(q, null, w); };
  const leg = (x: number, ph: number, back: boolean) => { const up = Math.max(0, Math.sin(two * (o.step + ph))) * 46 * o.amp, y = 962 - up - (back ? 26 : 0), col = back ? shade(d, 0.72) : c, w = back ? 30 : 37; const q: P2[] = [[x - w, 690], [x + w, 690], [x + w * 0.72, y - 40], [x + w * 0.86, y], [x - w * 0.86, y], [x - w * 0.72, y - 40]]; blob(q, col, back ? shade(d, 0.6) : d, 10); const h: P2[] = [[x - w * 0.84, y - 28], [x + w * 0.84, y - 28], [x + w * 1.0, y + 12], [x - w * 1.0, y + 12]]; p.poly(h, "#3b2d2a", 9); p.line([[x, y - 8], [x, y + 12]], "#1d1517", 6); };
  leg(cx - 66, 0.5, true); leg(cx + 66, 0, true);
  // the barrel of the body, foreshortened
  blob(oval(cx, top + 235, 176, 215, 44, 2.5), c, d);
  p.line([[cx - 92, top + 390], [cx, top + 412], [cx + 92, top + 390]], shade(d, 0.8), 7);
  leg(cx - 98, 0, false); leg(cx + 98, 0.5, false);
  // the head, low and in front
  const hx = cx + sw, hy = top + 120 + 95 * low + bob * 0.4;
  for (const s of [-1, 1]) { // horns, then ears
    const h: P2[] = [[hx + s * 58, hy - 88], [hx + s * 128, hy - 112], [hx + s * 168, hy - 176], [hx + s * 160, hy - 226], [hx + s * 136, hy - 176], [hx + s * 104, hy - 146], [hx + s * 48, hy - 128]]; p.gradFill(h, "#f6ead0", "#c9b48c", L, 0.4); p.poly(h, null, 9);
    const e: P2[] = [[hx + s * 80, hy - 66], [hx + s * 150, hy - 78], [hx + s * 192, hy - 46], [hx + s * 150, hy - 20], [hx + s * 86, hy - 30]]; blob(e, c, d, 9); p.poly([[hx + s * 104, hy - 56], [hx + s * 150, hy - 62], [hx + s * 170, hy - 46], [hx + s * 146, hy - 34], [hx + s * 106, hy - 42]], "#e2a090", 0.01);
  }
  const face: P2[] = [[hx - 92, hy - 92], [hx - 50, hy - 122], [hx + 50, hy - 122], [hx + 92, hy - 92], [hx + 96, hy - 20], [hx + 76, hy + 60], [hx + 88, hy + 118], [hx + 56, hy + 158], [hx - 56, hy + 158], [hx - 88, hy + 118], [hx - 76, hy + 60], [hx - 96, hy - 20]]; blob(face, mix(c, "#ffffff", 0.08), d);
  p.poly([[hx - 30, hy - 118], [hx - 12, hy - 58], [hx + 6, hy - 84], [hx + 22, hy - 52], [hx + 34, hy - 118], [hx + 4, hy - 140]], shade(c, 0.72), 8);
  const mz = oval(hx, hy + 112, 88, 54, 36, 2.6); p.gradFill(mz, "#f0c0ae", "#cf9484", L, 0.4); p.poly(mz, null, 10); for (const s of [-1, 1]) p.ell(hx + s * 36, hy + 98, 13, 17, "#6e3f3b", 5);
  if (o.eye === "strain") { p.line([[hx - 30, hy + 140], [hx + 30, hy + 140]], "#5a2f30", 7); for (const k of [-16, 0, 16]) p.line([[hx + k, hy + 132], [hx + k, hy + 148]], "#5a2f30", 5); } else if (o.eye === "wide") p.ell(hx, hy + 140, 22, 16, "#5a2430", 6); else p.stroke([[hx - 24, hy + 138], [hx, hy + 145], [hx + 24, hy + 138]], 6);
  for (const s of [-1, 1]) { const x = hx + s * 50, y = hy - 24; if (o.eye === "strain") { p.stroke([[x - s * 22, y - 12], [x + s * 14, y + 2], [x - s * 20, y + 14]], 8); p.stroke([[x - 28, y - 34 + s * 7], [x + 28, y - 34 - s * 7]], 9); } else { const k = o.eye === "wide" ? 1.3 : 1; p.ell(x, y, 19 * k, 23 * k, "#ffffff", 7); p.ell(x + 2, y + 2, 9, 11, "#1d1517", 0.01); if (o.eye !== "wide") p.line([[x - 21, y - 14], [x + 21, y - 14]], shade(c, 0.6), 9); } }
  if (o.puff) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (o.puff + i * 0.5) % 1; p.ell(hx + s * (50 + 90 * u), hy + 104 + 26 * u, 10 + 20 * u, 8 + 15 * u, `rgba(255,255,255,${0.75 * (1 - u)})`, 0.01); }
};
/** where the yoke lies on an ox: the middle of the neck, metres above the ground at scale 1 */
export const YOKE_Y = (975 - 390) * 0.00216;
/** the back of a head: hair instead of the rig's bare nape. Give it to the front drawing's `over` when somebody walks away from the lens */
export const nape = (col: string, brim = 0.2) => (g: Pen, i: { HH: number; hc: number; hx?: number }, layer: "body" | "head") => { if (layer !== "head") return; const x = i.hx ?? 300, a = i.HH * 0.485, y0 = i.hc - i.HH * brim, q: P2[] = []; for (let k = 0; k <= 28; k++) { const t = Math.PI * (k / 28), y = i.hc + Math.sin(t) * a * 0.86 - 0.02 * i.HH; q.push([x + Math.cos(t) * a * 0.985, Math.max(y0, y)]); } q.push([x - a * 0.97, y0], [x + a * 0.97, y0]); g.ol = 9; g.gradFill(q, col, shade(col, 0.7), (-130 * Math.PI) / 180, 0.42); g.poly(q, null, 9); for (const k of [-0.5, -0.12, 0.28, 0.62]) g.stroke([[x + k * a, y0 + 14], [x + k * a * 0.94, i.hc + a * 0.42]], 5, shade(col, 0.55)); };
