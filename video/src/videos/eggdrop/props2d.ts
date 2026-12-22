// EGGDROP drawings in the character style (ink outlines): the parachute being cut, the drum, the splat on the hat, the chick.
import type { Pen, OverInfo } from "../../shared/actor/rig/toon";
type P2 = [number, number];
const arm = (g: Pen, i: OverInfo, side: 0 | 1, h: P2, drop = 14, u = i.u) => { const sh = i.sh[side], e: P2 = [(sh[0] + h[0]) / 2 + (side ? 26 : -26) * u, Math.max(sh[1], h[1]) + drop * u]; g.stroke([sh, e, h], 24 * u); g.stroke([sh, e, h], 16 * u, i.armCol); g.ell(h[0], h[1], 14 * u, 13 * u, i.skin, 5); };

/** a parachute held at the chest, a hole growing in it, scissors working through the cloth; the round piece drops out at the end */
export const cutting = (col: string, rib: string, f: number, u0: number, u = 0.82) => (g: Pen, i: OverInfo) => {
  const x = 300, y = i.chin + 122 * u, w = 172 * u, hole = 0.34 + 0.66 * Math.min(1, u0), snip = Math.abs(Math.sin(f * 0.45)), tug = 3 * u * Math.sin(f * 0.45), dome: P2[] = [];
  for (let k = 0; k <= 24; k++) { const a = Math.PI + (Math.PI * k) / 24; dome.push([x + w * Math.cos(a), y + 118 * u * Math.sin(a) + 2 * u * Math.sin(k * 1.3 + f * 0.2)]); } for (let k = 1; k < 24; k++) dome.push([x + w - (2 * w * k) / 24, y + (Math.abs(Math.sin((k / 24) * Math.PI * 4)) * 15 - 2) * u]);
  g.poly(dome, col, 6); g.clip(dome, () => { for (const d of [-0.62, -0.2, 0.24, 0.66]) g.stroke([[x + d * 24 * u, y - 118 * u], [x + d * 0.72 * w, y - 60 * u], [x + d * 1.36 * w, y + 14 * u]], 6 * u, rib); g.stroke([[x - w, y + 4 * u], [x, y + 16 * u], [x + w, y + 4 * u]], 10 * u, "rgba(40,10,30,0.14)"); });
  const hx = x - 26 * u, hy = y - 66 * u; g.ell(hx, hy, 54 * u * hole, 31 * u * hole, "#2c1a26", 5);
  const off = Math.max(0, (u0 - 1) * 60); if (off < 12 && u0 < 1) g.ell(hx - 20 * u * (1 - hole), hy, 30 * u * hole, 16 * u * hole, col, 3); else if (off < 40) g.ell(hx + off * 1.2 * u, hy + off * off * 0.12 * u, 40 * u, 20 * u * Math.abs(Math.cos(off * 0.3)) + 4, col, 4);
  const H: P2 = [x + 104 * u + tug, y - 78 * u]; for (const s of [-1, 1]) { const a = Math.PI - 0.1 + s * (0.07 + 0.24 * snip), t: P2 = [H[0] + 82 * u * Math.cos(a), H[1] + 82 * u * Math.sin(a)]; g.band([H, t], "#d3dbe3", 12 * u, 4 * u, "round"); g.ell(H[0] + 20 * u, H[1] - s * 13 * u, 12 * u, 10 * u, null, 6 * u); }
  arm(g, i, 0, [x - 140 * u, y - 22 * u], 14, u); arm(g, i, 1, [H[0] + 22 * u, H[1] + 4 * u], 14, u);
};

/** a snare drum on a strap; roll 0..1 = how hard the sticks work */
export const snare = (f: number, roll: number) => (g: Pen, i: OverInfo) => {
  const u = i.u, x = 300, y = i.chin + 104 * u, w = 78 * u, h = 62 * u; g.band([[x - 34 * u, i.chin + 8 * u], [x - w * 0.9, y]], "#f6ead2", 9 * u, 3 * u); g.band([[x + 34 * u, i.chin + 8 * u], [x + w * 0.9, y]], "#f6ead2", 9 * u, 3 * u);
  g.poly([[x - w, y], [x + w, y], [x + w, y + h], [x + w * 0.6, y + h + 15 * u], [x, y + h + 20 * u], [x - w * 0.6, y + h + 15 * u], [x - w, y + h]], "#c93a32", 6); const z: P2[] = []; for (let k = 0; k <= 8; k++) z.push([x - w * 0.94 + (k / 8) * w * 1.88, y + (k % 2 ? h * 0.92 : h * 0.3) + 13 * u * Math.sin((k / 8) * Math.PI)]); g.stroke(z, 5 * u, "#f6ead2");
  g.ell(x, y, w, 20 * u, "#f0c640", 6); g.ell(x, y - 2 * u, w * 0.88, 15 * u, "#fbf6ea", 4);
  for (const s of [0, 1] as const) { const d = s ? 1 : -1, up = roll * Math.max(0, Math.sin(f * 1.6 + s * Math.PI)), H: P2 = [x + d * 76 * u, y - 34 * u - 20 * u * up], tip: P2 = [x + d * 14 * u, y - 6 * u - 46 * u * up]; g.band([[H[0] + d * 14 * u, H[1] - 8 * u], tip], "#e2b377", 7 * u, 3 * u, "round"); g.ell(tip[0], tip[1], 7 * u, 6 * u, "#e2b377", 4); arm(g, i, s, H, 34); }
};

/** egg on the top hat: white over the brim of the crown, a yolk on top, one slow run down the front. k = 0..1 how far it has run */
export const hatSplat = (k: number) => (g: Pen, i: OverInfo) => {
  const u = i.u, x = 300, y = i.hc - 1.08 * i.HH, w = 36 * u, d = (a: number) => a * u * (0.4 + 0.6 * k), e: P2[] = [[x - w - 4 * u, y - 2 * u], [x - w * 0.5, y - 13 * u], [x + w * 0.5, y - 13 * u], [x + w + 4 * u, y - 2 * u], [x + w + 3 * u, y + d(16)], [x + w * 0.7, y + d(11)], [x + w * 0.52, y + d(30)], [x + w * 0.28, y + d(12)], [x - w * 0.02, y + d(14)], [x - w * 0.2, y + d(46)], [x - w * 0.42, y + d(13)], [x - w * 0.74, y + d(10)], [x - w - 2 * u, y + d(24)]];
  const s: P2[] = []; for (let j = 0; j < e.length; j++) { const a = e[(j + e.length - 1) % e.length], b = e[j], c = e[(j + 1) % e.length], q = e[(j + 2) % e.length]; for (let t = 0; t < 1; t += 0.2) { const h = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - q[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + q[n]) * t ** 3); s.push([h(0), h(1)]); } }
  g.poly(s, "#fdf8ea", 5); g.arc(x, y - 6 * u, 21 * u, 17 * u, 180, 360, 5 * u); g.poly(Array.from({ length: 17 }, (_, j) => { const a = Math.PI + (Math.PI * j) / 16; return [x + 20 * u * Math.cos(a), y - 5 * u + 17 * u * Math.sin(a)] as P2; }), "#f7b41e", 4); g.ell(x - 7 * u, y - 14 * u, 4 * u, 3 * u, "#ffe28a", 0);
};

export type ChickPose = { look?: number; beak?: number; blink?: number; cap?: boolean; flap?: number; peck?: number; tilt?: number };
/** the chick, drawn big (soles at y 975, about 620 units tall): give LitCard a small scale */
export const drawChick = (g: Pen, o: ChickPose = {}) => {
  const Y = "#ffd23f", S = "#eeb52c", O = "#f08a2c", pk = o.peck ?? 0, hx = 300 + 40 * pk * ((o.look ?? 0) >= 0 ? 1 : -1), hy = 535 + 190 * pk, fl = o.flap ?? 0, L = (o.look ?? 0) * 26;
  for (const s of [-1, 1]) { g.stroke([[300 + s * 55, 900], [300 + s * 60, 962]], 22, O); g.stroke([[300 + s * 60 - 34, 966], [300 + s * 60, 958], [300 + s * 60 + 34, 966]], 16, O); }
  g.ell(300, 765, 178, 168, Y); g.clip(Array.from({ length: 40 }, (_, k) => [300 + 172 * Math.cos((k / 40) * 6.283), 765 + 162 * Math.sin((k / 40) * 6.283)] as P2), () => g.ell(300, 900, 200, 90, S, 0));
  for (const s of [-1, 1]) g.ell(300 + s * (166 + 26 * fl), 760 - 46 * fl, 78, 40, S, 11, 0, 360, s * (62 - 88 * fl));
  const c = Math.cos(((o.tilt ?? 0) * Math.PI) / 180), sn = Math.sin(((o.tilt ?? 0) * Math.PI) / 180), R = (x: number, y: number): P2 => [hx + x * c - y * sn, hy + x * sn + y * c], el = (x: number, y: number, rx: number, ry: number, col: string | null, ol = 0) => { const [a, b] = R(x, y); g.ell(a, b, rx, ry, col, ol, 0, 360, o.tilt ?? 0); };
  if (!o.cap) for (const [dx, h] of [[-26, 40], [0, 62], [26, 38]]) g.stroke([R(dx * 0.4, -150), R(dx, -150 - h)], 20, INK), g.stroke([R(dx * 0.4, -146), R(dx, -150 - h)], 9, Y);
  el(0, 0, 172, 160, Y, 12); for (const s of [-1, 1]) { el(s * 108 + L * 0.5, 40, 30, 20, "#ff9d6b"); if ((o.blink ?? 0) > 0.6) g.stroke([R(s * 68 + L - 22, -4), R(s * 68 + L, 6), R(s * 68 + L + 22, -4)], 11, INK); else { el(s * 68 + L, -8, 25, 31, INK); el(s * 68 + L + 8, -19, 9, 10, "#ffffff"); } }
  const b = o.beak ?? 0; g.poly([R(L - 36, 34), R(L, 22), R(L + 36, 34), R(L, 52 - 4 * b)], O, 9); if (b > 0.05) g.poly([R(L - 26, 42), R(L + 26, 42), R(L, 52 + 34 * b)], "#c9601c", 9);
  if (o.cap) { const rim: P2[] = []; for (let k = 0; k <= 10; k++) rim.push(R(-150 + 30 * k, -78 + (k % 2 ? -24 : 8))); const top: P2[] = []; for (let k = 1; k < 16; k++) { const a = (Math.PI * k) / 16; top.push(R(150 * Math.cos(a), -78 - 128 * Math.sin(a))); } g.poly([...rim, ...top], "#fbf0dc", 11); }
};
const INK = "#241726";
