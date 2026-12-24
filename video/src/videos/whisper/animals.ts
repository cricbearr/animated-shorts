// The parrot and the dog of "Why Nobody Entered This House": drawn on character cards with the same pen, ink and flat colours as the people.
// Card units: soles at y = 975, centre x = 300; Y(u) = u units above the soles.
import type { P2 } from "../../shared/actor/rig/acting2";
import type { Pen } from "../../shared/actor/rig/toon";

const Y = (u: number) => 975 - u, rad = (d: number) => (d * Math.PI) / 180, c01 = (x: number) => Math.max(0, Math.min(1, x)), lp = (a: number, b: number, k: number) => a + (b - a) * k;
/** a smooth closed outline through the points */
export const spl = (p: P2[], n = 7): P2[] => { const m = p.length, out: P2[] = []; for (let i = 0; i < m; i++) { const a = p[(i + m - 1) % m], b = p[i], c = p[(i + 1) % m], d = p[(i + 2) % m]; for (let j = 0; j < n; j++) { const t = j / n, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); out.push([f(0), f(1)]); } } return out; };
/** filled shape in our cel look: lit side flat, far side a step darker, thick-thin ink */
const LIGHT = rad(-130), form = (g: Pen, p: P2[], base: string, shadow: string, w = 9) => { g.gradFill(p, base, shadow, LIGHT, 0.42); g.poly(p, null, w); };
const oval = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 26): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a), r = rad(rot); return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)] as P2; });
/** a dark veil over what is drawn so far (someone standing out of the light) */
export const veil = (g: Pen, k: number, col = "10,14,32") => { if (k <= 0) return; const c = g.g; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };

/** only an outline in the dark: everything drawn so far turns nearly black, with a thin cold light along its upper edge (dx, dy = where the light comes from, units) */
let copy: HTMLCanvasElement | null = null;
export const nightEdge = (g: Pen, k = 1, dx = 3, dy = -6, rim = "#6f8fd6", body = "#070b18") => { const c = g.g, cv = c.canvas, q = cv.width / 600; copy ??= document.createElement("canvas"); if (copy.width !== cv.width || copy.height !== cv.height) { copy.width = cv.width; copy.height = cv.height; } const t = copy.getContext("2d")!; t.globalCompositeOperation = "copy"; t.drawImage(cv, 0, 0); t.globalCompositeOperation = "source-in"; t.fillStyle = body; t.fillRect(0, 0, cv.width, cv.height);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = body; c.fillRect(0, 0, cv.width, cv.height); c.globalAlpha = k; c.fillStyle = rim; c.fillRect(0, 0, cv.width, cv.height); c.globalAlpha = 1; c.drawImage(copy, -dx * q, -dy * q); c.restore(); };

// ================================================ the parrot ================================================
const G = { a: "#46b04f", b: "#2c8140", belly: "#a4d95f", bellyS: "#7dbb4a", wing: "#2f8f42", wingS: "#1f6a35", tip: "#2f7fc0", crest: "#e84a3c", crestS: "#b5302c", beak: "#f7bd3c", beakS: "#d58f22", low: "#c97c1f", foot: "#d98b2b", white: "#fff8e6", ink: "#241726" };
export type Bird = {
  /** where the beak points: 0 = at us, 90 = screen right, 180 = away from us */ head?: number; /** we see his back */ back?: boolean;
  /** eyelids 0 open .. 1 shut; brows: + up, - down, [left, right] */ lid?: number; brow?: [number, number]; look?: P2;
  beak?: number; crest?: number; tilt?: number; /** wing with the comb: 0 down .. 1 up */ comb?: number; /** the comb at work: angle of the wing and of the comb, radians up from level, pointing screen right (mirror the card for the other side) */ arm?: [number, number]; breath?: number; hunch?: number; towel?: boolean;
  /** 0..1: how deep he stands in the dark, and his eyes shining out of it */ dark?: number; glow?: boolean; /** 0..1: only his outline, a thin cold edge */ rim?: number; /** the left claw, stretched out: units from the middle of the body and above the soles */ claw?: P2 };
export const drawBird = (g: Pen, o: Bird = {}) => {
  const h = o.head ?? 0, hs = o.hunch ?? 0, br = (o.breath ?? 0) * 3, lid = o.lid ?? 0, crest = o.crest ?? 0.35, cx = 300, by = 118 + br * 0.5, back = !!o.back, cb = o.arm ? 1 : o.comb ?? 0; g.ol = 9;
  // tail, feet
  form(g, spl([[268, Y(66)], [262, Y(14)], [282, Y(-17)], [300, Y(-6)], [318, Y(-17)], [338, Y(14)], [332, Y(66)]]), G.tip, "#1f5c92");
  g.stroke([[300, Y(30)], [300, Y(-2)]], 4); // (the card ends 25 units under his feet: a longer tail was cut off flat)
  const leg = (s: number, fx: number, fy: number) => { if (s < 0 && o.claw) { const kx = Math.min(cx - 128, (cx - 60 + fx) / 2), ky = Math.max(fy + 44, 92); g.line([[cx - 60, Y(44)], [kx, Y(ky)], [fx, Y(fy + 12)]], G.foot, 17); for (const t of [-27, 0, 27]) g.line([[fx, Y(fy + 13)], [fx + t, Y(fy - 5)]], G.foot, 12); return; } g.line([[cx + s * 34, Y(44)], [fx, Y(fy + 8)]], G.foot, 13); for (const t of [-15, 1, 16]) g.line([[fx, Y(fy + 9)], [fx + t, Y(fy - 3)]], G.foot, 9); };
  leg(1, cx + 37, 0); if (!o.claw) leg(-1, cx - 37, 0);
  // body: a pear that has eaten well
  const sh = 204 - hs * 6 + br, body = spl([[300, Y(6)], [226, Y(22)], [194, Y(88)], [206, Y(160)], [236, Y(sh)], [300, Y(sh + 24)], [364, Y(sh)], [394, Y(160)], [406, Y(88)], [374, Y(22)]]); form(g, body, G.a, G.b, 10);
  if (!back) { const L = spl([[300, Y(14)], [250, Y(30)], [236, Y(92)], [256, Y(160)], [300, Y(182)], [344, Y(160)], [364, Y(92)], [350, Y(30)]]); g.gradFill(L, G.belly, G.bellyS, LIGHT, 0.5); for (const [x, y] of [[276, 128], [312, 132], [292, 96], [328, 98], [272, 62], [308, 60]]) g.arc(x, Y(y), 13, 9, 20, 160, 4.5, "#6da542"); }
  // wings: folded; the right one can lift a comb
  const wing = (s: number) => { const q = (x: number, y: number): P2 => [cx + s * x, Y(y)], drop = hs * 10; form(g, spl(back ? [q(62, 196), q(104, 150 - drop), q(112, 78 - drop), q(70, 10), q(18, 30), q(10, 110), q(24, 176)] : [q(82, 188), q(112, 146 - drop), q(122, 74 - drop), q(100, 18), q(78, 60), q(70, 128)]), G.wing, G.wingS); const f = back ? [[96, 60, 62, 26], [100, 96, 58, 66], [96, 130, 50, 106]] : [[116, 62, 86, 44], [118, 98, 80, 84]]; for (const [x0, y0, x1, y1] of f) g.stroke([q(x0, y0), q((x0 + x1) / 2, Math.min(y0, y1) - 7), q(x1, y1)], 5); };
  wing(-1); if (cb < 0.05) wing(1); if (back) g.stroke([[300, Y(188)], [300, Y(44)]], 4, G.wingS);
  if (o.towel) { const s = -1, T: P2[] = [[cx + s * 88, Y(196)], [cx + s * 36, Y(214)], [cx + s * 30, Y(96)], [cx + s * 86, Y(86)]]; g.gradFill(T, "#fdfaf2", "#cfd3dc", LIGHT, 0.5); g.poly(T, null, 7); for (const y of [112, 128]) g.stroke([[cx + s * 84, Y(y - 8)], [cx + s * 33, Y(y)]], 6, "#d8342c"); }
  if (o.claw) leg(-1, cx + o.claw[0], o.claw[1]);
  // head
  const c = g.g, tl = o.tilt ?? 0, hx = cx, hy = Y(258 - hs * 26 + br), R = 80; g.rot = [rad(tl), hx, hy + 50]; const p3 = (deg: number) => { const a = rad(deg + h); return { x: hx + R * Math.sin(a), c: Math.cos(a) }; }, side = Math.abs(((h + 540) % 360) - 180), away = side > 118, prof = side > 52 && !away, sg = Math.sin(rad(h)) >= 0 ? 1 : -1;
  if (!o.rim) { // crest: four soft feathers that stand up when he is awake
    const up = lp(0.15, 1, crest) * (1 - 0.5 * hs), F = (x: number, len: number, a: number) => { const L = len * (0.55 + 0.55 * up), an = rad(a * (1.25 - 0.45 * up)), ux = Math.sin(an), uy = -Math.cos(an), b: P2 = [hx + x, hy - 60], t: P2 = [b[0] + ux * L, b[1] + uy * L]; form(g, spl([[b[0] - 13, b[1] + 14], [b[0] + ux * L * 0.5 - 13, b[1] + uy * L * 0.5], t, [b[0] + ux * L * 0.5 + 13, b[1] + uy * L * 0.5], [b[0] + 13, b[1] + 14]]), G.crest, G.crestS, 8); }, sh2 = prof ? -sg * 14 : away ? 0 : -Math.sin(rad(h)) * 14; F(-30 + sh2, 62, -34); F(32 + sh2, 62, 36); F(-10 + sh2, 86, -10); F(12 + sh2, 78, 14); }
  form(g, spl([[hx, hy - 78], [hx - 58, hy - 58], [hx - 84, hy - 4], [hx - 78, hy + 44], [hx - 40, hy + 68], [hx, hy + 72], [hx + 40, hy + 68], [hx + 78, hy + 44], [hx + 84, hy - 4], [hx + 58, hy - 58]]), G.a, G.b, 10);
  const eyeAt = (x: number, y: number, w: number, i: 0 | 1) => { const rx = 27 * w, ry = 29, lk = o.look ?? [0, 0], glow = o.glow, E = oval(x, y, rx, ry); if (glow) return; g.poly(E, G.white, 7); g.clip(E, () => { g.ell(x + lk[0] * 10 * w, y - lk[1] * 9 + lid * 6, 11 * Math.max(0.6, w), 14, G.ink, 0); g.dot(x + lk[0] * 10 * w - 4, y - lk[1] * 9 + lid * 6 - 5, 4, "#ffffff"); if (lid > 0.02) { const ly = y - ry + 2 * ry * lid; g.poly([[x - 40, y - ry - 6], [x + 40, y - ry - 6], [x + 40, ly], [x - 40, ly]], "#7cc56c", 0); g.stroke([[x - 34, ly], [x + 34, ly]], 8); } }); g.poly(E, null, 7); const b = (o.brow ?? [0, 0])[i], dir = i ? 1 : -1; g.stroke([[x - dir * 22 * w, y - 41 - b * 12 + 4], [x + dir * 26 * w, y - 41 - b * 17]], 11); };
  const open = c01(o.beak ?? 0);
  if (!away && !prof) {
    const L = p3(-27), RR = p3(27), B = p3(0), w = Math.max(0.72, B.c), bx = hx + (B.x - hx) * 0.8; g.ell(hx - 52 + (B.x - hx) * 0.2, hy + 30, 15, 9, "#7ed06a", 0); g.ell(hx + 52 + (B.x - hx) * 0.2, hy + 30, 15, 9, "#7ed06a", 0);
    eyeAt(L.x, hy - 8, Math.max(0.5, L.c), 0); eyeAt(RR.x, hy - 8, Math.max(0.5, RR.c), 1);
    const y0 = hy + 4, jaw = 40 * open; if (open > 0.03) { form(g, spl([[bx - 19 * w, y0 + 34], [bx - 17 * w, y0 + 46 + jaw], [bx, y0 + 58 + jaw], [bx + 17 * w, y0 + 46 + jaw], [bx + 19 * w, y0 + 34]]), G.low, "#8f5414", 8); g.ell(bx, y0 + 44 + jaw * 0.72, 9, 7, "#d9584e", 0); }
    const sk = Math.sin(rad(h)) * 14; form(g, spl([[bx, y0 - 10], [bx - 27 * w, y0 + 2], [bx - 30 * w, y0 + 28], [bx - 14 * w + sk * 0.4, y0 + 44], [bx + sk, y0 + 74], [bx + 14 * w + sk * 0.4, y0 + 44], [bx + 30 * w, y0 + 28], [bx + 27 * w, y0 + 2]]), G.beak, G.beakS, 9); for (const s of [-1, 1]) g.dot(bx + s * 9 * w, y0 + 6, 3.4); g.stroke([[bx - 12 + sk * 0.2, y0 + 20], [bx - 8 + sk * 0.5, y0 + 40]], 5, "#ffe08a");
  } else if (prof) {
    const s = sg, q = (x: number, y: number): P2 => [hx + s * x, hy + y], a = open * 0.5, turnA = (P: P2[], an: number, ox: number, oy: number): P2[] => P.map(([x, y]) => { const X = x - ox, Z = y - oy; return q(ox + X * Math.cos(an) - Z * Math.sin(an), oy + X * Math.sin(an) + Z * Math.cos(an)); });
    form(g, spl(turnA([[56, 22], [62, 44], [96, 50], [118, 36], [104, 24]], a * 0.95, 56, 24)), G.low, "#8f5414", 8); if (open > 0.1) g.ell(q(84, 26)[0], q(84, 26 + 14 * open)[1], 14, 6, "#d9584e", 0);
    form(g, spl(turnA([[52, -26], [92, -30], [128, -4], [138, 34], [128, 58], [114, 34], [92, 24], [56, 28]], -a * 0.6, 56, 0)), G.beak, G.beakS, 9); eyeAt(q(26, 0)[0], hy - 10, 0.9, s > 0 ? 1 : 0); g.ell(q(12, 0)[0], hy + 32, 15, 9, "#7ed06a", 0);
  } else for (const [x, y] of [[0, -34], [-22, -6], [22, -6], [-42, 24], [0, 24], [42, 24]]) g.stroke([[hx + x - 8, hy + y - 7], [hx + x, hy + y + 6], [hx + x + 8, hy + y - 7]], 5, G.wingS); // feathers, not a face
  g.rot = null;
  if (cb >= 0.05) { // the lifted wing: shoulder, tip, comb between two feathers
    const a = o.arm ? o.arm[0] : lp(-1.35, 0.72, cb), sx = cx + 78, sy = Y(168), L = 108, e: P2 = [sx + Math.cos(a) * L, sy - Math.sin(a) * L], n: P2 = [Math.sin(a), Math.cos(a)], at = (u: number, v: number): P2 => [sx + (e[0] - sx) * u + n[0] * v, sy + (e[1] - sy) * u + n[1] * v];
    const k = o.arm ? o.arm[1] : lp(-0.4, 1.25, cb), H = (u: number, v: number): P2 => [e[0] + Math.cos(k) * u - Math.sin(k) * v, e[1] - Math.sin(k) * u - Math.cos(k) * v]; // comb: spine and teeth
    form(g, [H(-26, -7), H(108, -7), H(108, 9), H(-26, 9)], "#4a3a48", "#2d2230", 7); for (let i = 0; i < 9; i++) g.line([H(14 + i * 11, -9), H(14 + i * 11, -30)], "#4a3a48", 4.5, false);
    form(g, spl([at(-0.1, -26), at(0.4, -34), at(0.86, -26), at(1.12, -12), at(1.05, 4), at(1.14, 18), at(0.84, 26), at(0.4, 38), at(-0.08, 30)]), G.wing, G.wingS); g.stroke([at(0.42, 12), at(0.7, 16), at(0.98, 4)], 5);
  }
  void c; if (o.rim) nightEdge(g, o.rim); else veil(g, (o.dark ?? 0) * 0.86);
  if (o.glow) { const w = Math.max(0.6, Math.cos(rad(h))); for (const d of [-27, 27]) { const q = p3(d), x = q.x, y = hy - 8; g.rot = [rad(tl), hx, hy + 50]; g.ell(x, y, 21 * Math.max(0.6, q.c), 22, "#ffd84a", 0); g.ell(x + 3, y, 6 * w, 13, "#1a1420", 0); if (lid > 0.02) { const ly = y - 24 + 48 * lid; g.poly([[x - 28, y - 28], [x + 28, y - 28], [x + 28, ly], [x - 28, ly]], o.rim ? "#070b18" : "#141a30", 0); } g.rot = null; } }
};
/** only his eyes, for the dark */
export const drawEyes = (g: Pen, o: { col: string; ink?: string; lid?: number; look?: P2; r?: number; gap?: number; y: number; slit?: boolean }) => { const r = o.r ?? 26, d = o.gap ?? 36, lid = o.lid ?? 0; for (const s of [-1, 1]) { const x = 300 + s * d, E = oval(x, o.y, r, r * 1.06), lk = o.look ?? [0, 0]; if (lid > 0.97) { g.stroke([[x - r * 0.8, o.y], [x + r * 0.8, o.y]], 5, o.col); continue; } g.clip(E, () => { const top = o.y - r * 1.06 + 2.12 * r * lid, B: P2[] = [[x - 80, top], [x + 80, top], [x + 80, o.y + 90], [x - 80, o.y + 90]]; g.clip(B, () => { g.poly(B, o.col, 0); g.ell(x + lk[0] * r * 0.4, o.y - lk[1] * r * 0.4, o.slit ? r * 0.26 : r * 0.42, o.slit ? r * 0.62 : r * 0.46, o.ink ?? "#141018", 0); }); }); } };
/** shot 11's shadow and shot 22's mirror use the same head: seen from the side, beak opening like shears */
export const snipBeak = (f: number, hits: number[]) => { let k = 0.12; for (const h of hits) { const u = f - h; if (u >= -9 && u < 0) k = Math.max(k, 0.12 + 0.88 * Math.sin((c01((u + 9) / 8) * Math.PI) / 2)); if (u >= 0 && u < 3) k = Math.max(k * (u < 1 ? 1 : 0), 1 - u / 2); } return k; };

/** the same beak as the shadow that looks like shears: it opens wide and slowly, snaps shut on the snip, all the way, and stays shut for a moment */
export const shearBeak = (f: number, hits: number[]) => { const last = hits.filter((h) => f >= h).pop(), next = hits.find((h) => f < h); if (last !== undefined && f < last + 6) return 0; if (next !== undefined && f >= next - 2) return (next - f) / 3; const from = last === undefined ? -99 : last + 6, u = c01((f - from) / 9); return next === undefined ? 0 : u * u * (3 - 2 * u); };

// ================================================ the dog ================================================
const D = { fur: "#f3e7cd", furS: "#cfb98f", tone: "#d9c49a", skin: "#f2bfa9", skinS: "#d4917c", nose: "#2b1f22", red: "#d8342c", tag: "#f2c43c" };
const collar = (g: Pen, a: P2, b: P2, sag: number) => { const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag]; g.line([a, m, b], D.red, 17); g.ell(m[0], m[1] + 17, 13, 13, D.tag, 6); };
/** a clump of curls: a lumpy ball */
export const pom = (g: Pen, x: number, y: number, r: number, n = 8, k = 0.16, rot = 0, c: [string, string, string] = [D.fur, D.furS, D.tone]) => { const p: P2[] = []; for (let i = 0; i < n * 6; i++) { const a = (i / (n * 6)) * Math.PI * 2 + rot, q = r * (1 - k + k * Math.abs(Math.sin((n * (a - rot)) / 2)) * 1.6); p.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } form(g, p, c[0], c[1], 8); g.arc(x - r * 0.15, y + r * 0.05, r * 0.38, r * 0.3, 30, 200, 4.5, c[2]); };
export type Dog = { look?: P2; lid?: number; shiver?: number; tail?: number; droop?: number; wag?: number; step?: number };
/** after: shaved, except where the barber lost interest */
export const drawDogCut = (g: Pen, o: Dog = {}) => {
  const sx = (o.shiver ?? 0) * 3, X = (x: number) => x + sx, wag = o.tail ?? 0; g.ol = 9;
  const leg = (x: number, tone: string, bald: boolean) => { if (bald) { g.line([[X(x), Y(120)], [X(x + 2), Y(70)], [x, Y(16)]], tone, 17); pom(g, x, Y(34), 27, 7); g.line([[x - 13, Y(6)], [x + 5, Y(6)]], D.skin, 12); } else { const p: P2[] = [[X(x - 26), Y(150)], [X(x + 26), Y(150)]]; for (let i = 0; i <= 6; i++) p.push([x + 34 - i * 11.4, Y(i % 2 ? 22 : 0)]); form(g, p, D.fur, D.furS, 8); for (const k of [-12, 4, 16]) g.stroke([[x + k, Y(120)], [x + k * 1.2, Y(34)]], 4.5, D.tone); } };
  leg(372, D.skinS, true); leg(262, D.skinS, true);
  g.line([[X(404), Y(182)], [X(434 + wag * 8), Y(214)], [X(440 + wag * 16), Y(250)]], D.skin, 12); pom(g, X(442 + wag * 18), Y(276), 32, 8);
  form(g, spl([[X(222), Y(196)], [X(232), Y(132)], [X(286), Y(108)], [X(350), Y(112)], [X(402), Y(128)], [X(414), Y(176)], [X(392), Y(206)], [X(330), Y(204)], [X(268), Y(216)]]), D.skin, D.skinS, 10);
  for (const x of [318, 340, 362]) g.stroke([[X(x), Y(176)], [X(x + 5), Y(150)], [X(x), Y(134)]], 4.5, D.skinS); // ribs
  { const p: P2[] = []; for (let i = 0; i <= 8; i++) p.push([X(300 + i * 11), Y(204 + (i % 2 ? 22 : 8))]); for (let i = 8; i >= 0; i--) p.push([X(300 + i * 11), Y(186 + (i % 2 ? 2 : 8))]); form(g, p, D.fur, D.furS, 7); } // the strip he forgot
  leg(240, D.skin, true); leg(346, D.fur, false);
  // head: a sad little face under a very proud topknot
  const hx = X(212), hy = Y(284), dr = o.droop ?? 0; g.line([[X(240), Y(196)], [X(226), Y(236)]], D.skin, 44); collar(g, [X(198), Y(226)], [X(262), Y(222)], 12);
  const ear = (s: number, furry: boolean) => { const ex = hx + s * 52, p = spl([[ex - s * 10, hy - 34], [ex + s * 16, hy - 22], [ex + s * (26 + dr * 3), hy + 24], [ex + s * 12, hy + 60 + dr * 8], [ex - s * 8, hy + 34]]); form(g, p, furry ? D.fur : D.skin, furry ? D.furS : D.skinS, 9); if (furry) pom(g, ex + s * 12, hy + 60 + dr * 8, 25, 7); };
  ear(1, false); form(g, spl([[hx, hy - 52], [hx - 46, hy - 38], [hx - 60, hy + 4], [hx - 46, hy + 42], [hx, hy + 54], [hx + 46, hy + 42], [hx + 58, hy + 4], [hx + 46, hy - 38]]), D.skin, D.skinS, 10); ear(-1, true);
  pom(g, hx + 4, hy - 76, 40, 9); pom(g, hx + 26, hy - 124, 23, 7); // topknot in two storeys
  g.ell(hx - 8, hy + 24, 30, 22, "#f8d6c6", 0); const lk = o.look ?? [0, 0], lid = o.lid ?? 0;
  for (const s of [-1, 1]) { const x = hx - 4 + s * 25, y = hy - 6, E = oval(x, y, 18, 21); g.poly(E, "#ffffff", 7); g.clip(E, () => { g.ell(x + lk[0] * 7, y - lk[1] * 7 + 3, 9, 11, D.nose, 0); g.dot(x + lk[0] * 7 - 3, y - lk[1] * 7 - 2, 3.4, "#ffffff"); if (lid > 0) { const ly = y - 21 + 42 * lid; g.poly([[x - 26, y - 26], [x + 26, y - 26], [x + 26, ly], [x - 26, ly]], D.skinS, 0); g.stroke([[x - 24, ly], [x + 24, ly]], 6); } }); g.poly(E, null, 7); g.stroke([[x + s * 15, y - 25], [x - s * 11, y - 36]], 7); }
  g.poly(spl([[hx - 24, hy + 12], [hx - 8, hy + 7], [hx + 8, hy + 12], [hx - 4, hy + 27], [hx - 12, hy + 27]]), D.nose, 4); g.arc(hx - 8, hy + 50, 17, 11, 205, 335, 6.5);
};
/** tufts of his fur on their way down: [x, y, how much it is turned] in card units; the pieces the shears take off */
export const drawTufts = (g: Pen, t: [number, number, number][], k = 1) => { g.ol = 7; for (const [x, y, a] of t) { pom(g, x, Y(y), 38 * k, 8, 0.14, a); pom(g, x + 36 * k * Math.cos(a), Y(y) + 36 * k * Math.sin(a), 22 * k, 7, 0.14, a); } };
/** before: a mop on legs (the same nose, tongue and collar) */
export const drawDogMop = (g: Pen, o: Dog & { rear?: boolean } = {}) => {
  g.ol = 9; const st = o.step ?? 0, wg = o.wag ?? 0, mop = (x0: number, x1: number, top: number, bot: number, n: number, sw = 0) => { const p: P2[] = [], w = x1 - x0; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push([x0 + w * u, Y(lp(bot + 40, top, Math.sin(Math.PI * (0.16 + 0.68 * u)) ** 0.7))]); } for (let i = 0; i <= n; i++) { const u = 1 - i / n; p.push([x0 + w * u + sw * Math.sin(i * 1.7), Y(bot + (i % 2 ? 24 : 0) + 4 * Math.sin(i * 2.3))]); } form(g, p, D.fur, D.furS, 10); for (let i = 1; i < n; i += 2) { const x = x0 + (w * i) / n; g.stroke([[x, Y(lp(bot, top, 0.72))], [x + sw * 0.5 + 3, Y(lp(bot, top, 0.4))], [x + sw, Y(bot + 34)]], 5, D.tone); } };
  if (o.rear) { g.line([[300, Y(208)], [312 + wg * 16, Y(262)], [340 + wg * 34, Y(292)]], D.fur, 22); mop(206, 394, 226, 6, 11, st * 6); g.stroke([[300, Y(196)], [300 + st * 4, Y(60)]], 5, D.tone); return; }
  g.line([[424, Y(170)], [456 + wg * 10, Y(214)], [470 + wg * 22, Y(250)]], D.fur, 22); mop(214, 446, 216, 4, 13, st * 7); collar(g, [172, Y(112)], [262, Y(108)], 16); mop(146, 286, 304, 96, 9, st * 5);
  g.poly(spl([[178, Y(190)], [198, Y(196)], [218, Y(190)], [204, Y(168)], [192, Y(168)]]), D.nose, 4); form(g, spl([[190, Y(158)], [188, Y(128)], [199, Y(116)], [211, Y(128)], [208, Y(158)]]), "#ef8a92", "#c95d6c", 6);
};
