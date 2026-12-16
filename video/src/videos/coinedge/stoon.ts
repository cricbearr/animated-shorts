// Our own 2D drawings for "Why He Wrote on the Edge of Every Coin" (Canvas2D through the Pen API): the cast's outfits, the
// reaching arms and the broom drawn on the rig (FrontOpts.over), and the prop / effect cards: the shears, the forearms, the
// lantern staff, the calendar, the torn ticket, the sack, the pouring pouch, silver flecks, the dust cloud, the signs, the
// WANTED poster, the modern hand and street.
import { Pen, INK, Outfit, OverInfo, mix } from "./toon";
import { txt } from "./ftoon";

type P2 = [number, number];
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const rr = (x0: number, y0: number, x1: number, y1: number, r: number, n = 6): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) { const t = ((a + (90 * i) / n) * Math.PI) / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return pts;
};
const rot = (pts: P2[], a: number, cx: number, cy: number): P2[] => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);

// ---------------- the cast (all invented) ----------------
/** the thief: a lean man in a teal hood with a thin curled moustache */
export const THIEF: Outfit = { jacket: "#1fa59a", pants: "#4a3f5a", boots: "#3a2a30", hat: "hood", cap: "#178a80", moustache: "#2a1e1a", skin: "#f6d3b0", noButtons: true, build: "lean", armInk: true };
/** the apprentice: a kid in a red flat cap, a yellow shirt and a leather apron */
export const KID: Outfit = { jacket: "#ffc23a", vest: "#9a5c34", pants: "#3b5b9a", boots: "#5a3b2a", hat: "cap", cap: "#e0503a", skin: "#f8cda4", noButtons: true, build: "kid", armInk: true };
/** ... after it worked: the master's burgundy apron and a gold medal */
export const KID_WON: Outfit = { ...KID, vest: "#a82f4e", whistle: "#ffd24a" };
/** ... and the mayor's top hat */
export const KID_TOP: Outfit = { ...KID_WON, hat: "tophat", hatBand: "#2f5fc0" };
/** the proud master minter: tall, bald, a big curled moustache, burgundy coat with gold buttons */
export const MINTER: Outfit = { jacket: "#b03050", pants: "#3a3a4a", boots: "#2a2430", hat: "bald", hair: "#5a4034", moustache: "#5a4034", bushy: true, skin: "#f2c8a0", buttons: "#ffd24a", build: "tall", armInk: true };
export const MINTER_RED: Outfit = { ...MINTER, skin: "#f08a70" };
export const MAYOR: Outfit = { jacket: "#2f5fc0", pants: "#3a3a4a", boots: INK, hat: "tophat", sash: "#ffc83a", moustache: "#fbf6ea", bushy: true, skin: "#f6bc9c", buttons: "#ffd24a", whistle: "#ffd24a", build: "stout", armInk: true };
export const BAKER: Outfit = { jacket: "#fffaf0", pants: "#5a6a8a", boots: "#5a3b2a", hat: "toque", moustache: "#8a4a24", bushy: true, skin: "#f0b888", buttons: "#e0403a", build: "stout", armInk: true };
export const GUARD = (v: number): Outfit => ({ jacket: "#e03a3a", pants: "#4a4f62", boots: INK, hat: "shako", belt: "#fbf6ea", buttons: "#f2f7fc", skin: v ? "#c99067" : "#f6d3b0", moustache: v ? "#2a201a" : undefined, build: "adult", armInk: true });
export const LADY: Outfit = { jacket: "#ffd8e2", pants: "#3b3f52", boots: "#7a4f33", hat: "bonnet", dress: "#9a62d8", skin: "#f6d3b0", armInk: true };
/** today's kid with the coin */
export const TODAY: Outfit = { jacket: "#ff8a3a", pants: "#2f4f7a", boots: "#f4f0e8", hat: "cap", cap: "#3a7ae0", skin: "#d99c6c", noButtons: true, build: "kid", armInk: true };
/** the customer / the flower seller is the same drawing */

// ---------------- arms that reach a point (FrontOpts.over, canvas units) ----------------
const bez = (a: P2, k: P2, b: P2, n = 12): P2[] => { const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], o: P2[] = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); } return o; };
/** one arm from the shoulder to hand target H; the elbow drops down and out. hand: a small skin fist with three knuckles */
export const reach = (p: Pen, g: OverInfo, side: 0 | 1, H: P2, hand = true) => {
  const S = g.sh[side], dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1, L = Math.max(0.5 * g.HH, 0.515 * d);
  const b = Math.sqrt(Math.max(0, L * L - (d * d) / 4)) * 0.75, out = side ? 1 : -1;
  let nx = -dy / d, ny = dx / d;
  if (ny * 1.0 + nx * out * 0.8 < 0) { nx = -nx; ny = -ny; }
  const E: P2 = [(S[0] + H[0]) / 2 + nx * b, (S[1] + H[1]) / 2 + ny * b];
  const c = bez(S, E, H); p.stroke(c, 10.4 * g.u, INK); p.stroke(c, 6.2 * g.u, g.armCol);
  if (hand) fist(p, H, g.u, g.skin);
};
export const fist = (p: Pen, H: P2, u: number, skin: string) => {
  p.ell(H[0], H[1], 10.5 * u, 9.6 * u, skin, 2.6 * u);
  for (const k of [-1, 0, 1]) p.stroke([[H[0] + k * 4.6 * u, H[1] - 1 * u], [H[0] + k * 4.6 * u, H[1] + 6 * u]], 1.4 * u);
};
/** the broom held in both hands; s = the sweep, -1 .. 1 (the head swings along the floor) */
export const broomHeld = (p: Pen, g: OverInfo, s: number, lift = 0) => {
  const u = g.u, T: P2 = [300 - (12 + 10 * s) * u, g.chin + 0.02 * g.HH], B: P2 = [300 + (44 + 30 * s) * u, 944 - lift];
  const at = (t: number): P2 => [T[0] + (B[0] - T[0]) * t, T[1] + (B[1] - T[1]) * t], a = Math.atan2(B[0] - T[0], B[1] - T[1]);
  p.band([T, B], "#c98a4a", 4.6 * u, 1.8 * u, "round");
  const hd = rot([[B[0] - 8 * u, B[1] - 14 * u], [B[0] + 8 * u, B[1] - 14 * u], [B[0] + 21 * u, B[1] + 14 * u], [B[0] - 21 * u, B[1] + 14 * u]], -a * 0.5, B[0], B[1]);
  p.poly(hd, "#e8b84a", 2.4 * u);
  for (let k = -2; k <= 2; k++) p.stroke([[hd[0][0] + ((k + 2) / 4) * (hd[1][0] - hd[0][0]), hd[0][1] + 4 * u], [hd[3][0] + ((k + 2) / 4) * (hd[2][0] - hd[3][0]), hd[3][1] - 3 * u]], 1.4 * u, "#8a5a20");
  p.band([[hd[0][0] - 1 * u, hd[0][1] + 5 * u], [hd[1][0] + 1 * u, hd[1][1] + 5 * u]], "#c8323a", 3 * u, 1 * u);
  reach(p, g, 1, at(0.24)); reach(p, g, 0, at(0.46));
};

// ---------------- forearms for the inserts ----------------
/** a whole forearm reaching in from off-screen, 360 x 1000 (from the A/C short): the sleeve runs off the bottom edge;
 *  "point" = the index finger out (tip at (180, 24)); "flat" = a palm-down hand with four fingers (tips at y ~30) */
export const reachArm = (p: Pen, kind: "point" | "flat", sleeve: string, sleeveSh: string, skin: string, skinSh: string, cuff: string) => {
  p.ol = 9;
  const g = p.g, sl: P2[] = [[96, 330], [264, 330], [300, 1010], [50, 1010]];
  p.poly(sl, sleeve, 10);
  g.save(); p.path(sl, true); g.clip();
  g.fillStyle = sleeveSh; g.beginPath(); g.moveTo(230, 330); g.lineTo(300, 1010); g.lineTo(220, 1010); g.lineTo(200, 330); g.fill();
  for (const [x0, y0] of [[110, 520], [190, 700], [120, 860]]) { g.strokeStyle = "rgba(0,0,0,0.22)"; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 50, y0 + 40, x0 + 90, y0 + 20); g.stroke(); }
  g.restore();
  p.poly(sl, null, 10);
  p.poly([[90, 352], [270, 352], [266, 300], [94, 300]], cuff, 9);
  p.poly([[118, 304], [242, 304], [236, 250], [124, 250]], skin, 8);
  if (kind === "point") {
    p.poly([[110, 262], [250, 262], [262, 200], [248, 150], [112, 150], [100, 200]], skin, 9);
    g.fillStyle = skinSh; g.beginPath(); g.moveTo(200, 262); g.lineTo(250, 262); g.lineTo(262, 200); g.lineTo(248, 150); g.lineTo(212, 150); g.fill();
    for (let k = 0; k < 3; k++) { const x = 148 + k * 34; p.poly([[x - 16, 150], [x + 16, 150], [x + 16, 186], [x - 16, 186]], skin, 7); p.stroke([[x - 9, 168], [x + 9, 168]], 4, "rgba(120,60,40,0.5)"); }
    p.poly(([[148, 158], [116, 158], [112, 90], [114, 40], [128, 20], [146, 22], [154, 44], [154, 92]] as P2[]).map(([x, y]) => [x + 16, y] as P2), skin, 8);
    p.stroke([[136, 102], [164, 100]], 4, "rgba(120,60,40,0.45)");
    p.poly([[140, 30], [160, 30], [162, 52], [138, 52]], "rgba(255,235,225,0.9)", 0);
    p.poly([[110, 240], [84, 220], [80, 186], [100, 172], [118, 196]], skin, 8);
  } else {
    p.poly([[104, 264], [256, 264], [266, 190], [254, 140], [106, 140], [94, 190]], skin, 9);
    for (let k = 0; k < 4; k++) { const x = 118 + k * 41, top = [48, 24, 28, 56][k]; p.poly([[x - 19, 156], [x + 19, 156], [x + 18, top + 16], [x + 8, top], [x - 8, top], [x - 18, top + 16]], skin, 7); p.stroke([[x - 10, 104], [x + 10, 104]], 4, "rgba(120,60,40,0.4)"); g.fillStyle = "rgba(255,235,225,0.9)"; g.fillRect(x - 9, top + 8, 18, 16); }
    p.poly([[106, 252], [64, 222], [46, 176], [66, 158], [96, 188], [116, 206]], skin, 8);
  }
};
/** the thief's shears seen from the side, 500 x 400: blades to the left (tip (40, 200)), pivot (230, 200), his fist on the
 *  grips; open 0..1. arm = the forearm running off to the right on a 1500 x 400 card (macro shots: it leaves the frame);
 *  otherwise the arm is drawn by `limb` so it joins his shoulder */
export const shears = (p: Pen, open: number, arm = false, sleeve = THIEF.jacket, skin = THIEF.skin!) => {
  const a = 0.42 * open, c: P2 = [230, 200];
  if (arm) { p.poly([[400, 150], [1500, 60], [1500, 420], [400, 254]], sleeve, 11); p.poly([[372, 142], [420, 134], [420, 268], [372, 260]], "#178a80", 9); for (const x of [620, 860, 1100]) p.stroke([[x, 190], [x + 40, 236], [x + 96, 226]], 8, "#12746c"); }
  for (const s of [-1, 1]) {
    p.poly(rot([[40, 200], [130, 200 - s * 30], [244, 200 - s * 20], [244, 200 + s * 8]], s * a, c[0], c[1]), s > 0 ? "#f2f7fc" : "#c2cfde", 8);
    p.line(rot([[236, 200], [300, 200 + s * 34], [342, 200 + s * 30]], -s * a * 0.8, c[0], c[1]), "#e0403a", 17);
  }
  p.ell(c[0], c[1], 15, 15, "#ffd24a", 6);
  // the fist round the grips
  p.poly(rr(292, 138, 384, 264, 36), skin, 9);
  for (const y of [166, 198, 230]) p.stroke([[296, y], [338, y]], 6);
  p.poly(rr(318, 112, 378, 154, 19), skin, 8);
};
/** an arm in front of everything, from a shoulder S to a hand at H (canvas px): outline, sleeve, cuff, hand.
 *  hand: "flat" = four fingers pressing down along the arm's direction, "point" = the index finger out, "none" */
export const limb = (p: Pen, S: P2, H: P2, E: P2, w: number, sleeve: string, skin: string, hand: "flat" | "point" | "none") => {
  const c = bez(S, E, H, 18), n = c.length, d: P2 = [c[n - 1][0] - c[n - 3][0], c[n - 1][1] - c[n - 3][1]], l = Math.hypot(d[0], d[1]) || 1, ux = d[0] / l, uy = d[1] / l;
  const at = (a: number, b: number): P2 => [H[0] + (ux * a - uy * b) * w, H[1] + (uy * a + ux * b) * w];
  p.stroke(c, w * 1.6, INK); p.stroke(c, w, sleeve);
  const cf: P2[] = [at(-0.5, -0.74), at(0.12, -0.74), at(0.12, 0.74), at(-0.5, 0.74)];
  if (hand === "none") return;
  if (hand === "flat") {
    for (let k = 0; k < 4; k++) { const b = -0.54 + 0.36 * k, L = [1.45, 1.75, 1.7, 1.4][k]; p.stroke([at(0.6, b), at(L, b * 1.1)], w * 0.62, INK); }
    p.ell(...at(0.55, 0), w * 0.82, w * 0.82, skin, w * 0.13);
    for (let k = 0; k < 4; k++) { const b = -0.54 + 0.36 * k, L = [1.45, 1.75, 1.7, 1.4][k]; p.stroke([at(0.5, b), at(L, b * 1.1)], w * 0.36, skin); }
    p.stroke([at(0.35, 0.6), at(0.85, 1.12)], w * 0.6, INK); p.stroke([at(0.3, 0.5), at(0.85, 1.12)], w * 0.34, skin);
  } else {
    p.stroke([at(0.6, -0.2), at(1.95, -0.2)], w * 0.68, INK); p.ell(...at(0.55, 0), w * 0.8, w * 0.8, skin, w * 0.13);
    p.stroke([at(0.5, -0.2), at(1.95, -0.2)], w * 0.42, skin); for (const b of [0.14, 0.44]) p.stroke([at(0.7, b), at(1.12, b)], w * 0.09);
  }
  p.poly(cf, mix(sleeve, INK, 0.14), w * 0.15);
};
/** the left hand's thumb and fingertips pinching the coin's near edge, 200 x 200 */
export const pinch = (p: Pen, skin = THIEF.skin!) => {
  p.poly(rot(rr(70, 40, 130, 168, 29), 0.35, 100, 100), skin, 9);
  p.poly(rot(rr(82, 52, 118, 92, 14), 0.35, 100, 100), "rgba(255,240,230,0.9)", 0);
};
/** silver flecks and slivers falling, 400 x 500; t 0..1 loops */
export const flecks = (p: Pen, t: number) => {
  for (let i = 0; i < 18; i++) { const u = (t + hh(i, 1)) % 1, x = 200 + (hh(i, 2) - 0.5) * (70 + 220 * u), y = 30 + 440 * u * u + 20 * u, s = 9 + 10 * hh(i, 3), a = u * 9 + i;
    p.poly(rot([[x - s, y], [x, y - s * 0.5], [x + s, y], [x, y + s * 0.5]], a, x, y), i % 3 ? "#eef4fb" : "#b4c0d0", 2.5); }
};
/** one curl of silver flying off a cut coin, 300 x 200 */
export const sliver = (p: Pen) => { p.poly([[20, 120], [80, 62], [160, 44], [240, 66], [284, 116], [232, 92], [158, 74], [86, 92]], "#eef4fb", 9); p.stroke([[70, 92], [160, 58], [236, 82]], 4, "#a9b6c8"); };

// ---------------- carried props ----------------
/** a guard's staff with a lantern on top, 200 x 1100 (foot at the bottom edge) */
export const staff = (p: Pen, glow: number) => {
  const g = p.g;
  if (glow > 0) { const r = g.createRadialGradient(100, 130, 10, 100, 130, 100); r.addColorStop(0, `rgba(255,214,120,${0.8 * glow})`); r.addColorStop(1, "rgba(255,214,120,0)"); g.fillStyle = r; g.fillRect(0, 20, 200, 220); }
  p.band([[100, 210], [100, 1090]], "#8a5a34", 17, 7, "round");
  p.poly([[62, 84], [138, 84], [146, 186], [54, 186]], glow > 0 ? "#ffe08a" : "#dfeaf2", 10);
  p.stroke([[100, 86], [100, 184]], 7); p.poly([[50, 84], [150, 84], [100, 34]], "#3a3446", 9); p.poly([[48, 184], [152, 184], [140, 210], [60, 210]], "#3a3446", 9);
  if (glow > 0) p.ell(100, 142, 12, 20, "#fff6d0", 0);
};
/** the thief's bulging sack of shaved coins, 560 x 560 (bottom at y 540) */
export const sack = (p: Pen, squash: number) => {
  p.ol = 12; const k = 1 - 0.12 * squash, y = (v: number) => 540 - (540 - v) * k;
  p.poly([[70, 540], [40, y(440)], [60, y(300)], [150, y(200)], [220, y(160)], [340, y(160)], [410, y(200)], [500, y(300)], [520, y(440)], [490, 540]], "#c9955a", 12);
  p.poly([[214, y(168)], [186, y(86)], [240, y(110)], [282, y(76)], [326, y(112)], [376, y(88)], [346, y(168)]], "#d9a86a", 11);
  p.line([[206, y(168)], [354, y(168)]], "#c8323a", 16);
  for (const [a, b] of [[120, 330], [440, 340], [170, 470]]) p.stroke([[a, y(b)], [a + 34, y(b + 30)]], 8, "#8a5a30");
  p.poly(rot(rr(300, y(330), 420, y(450), 8), 0.12, 360, y(390)), "#e8b06a", 8);
  for (const [cx, cy, r] of [[286, 372, 60], [196, 400, 46]] as const) { p.ell(cx, y(cy), r, r * 0.94, "#c3cedb", 9); p.ell(cx, y(cy), r * 0.66, r * 0.6, null, 5); p.stroke([[cx + r * 0.5, y(cy) - r * 0.9], [cx + r * 1.02, y(cy) + r * 0.1]], 12, "#c9955a"); }
};
/** his small pouch tipped over, silver dust pouring out of its mouth, 400 x 600; t = seconds, k = the flow 0..1 */
export const pouch = (p: Pen, t: number, k: number) => {
  if (k > 0.02) { for (let i = 0; i < 46; i++) { const u = (t * 2.4 + hh(i, 1)) % 1; if (hh(i, 4) > k) continue; const x = 118 - 18 * u + (hh(i, 2) - 0.5) * (22 + 50 * u), y = 232 + 350 * u; p.dot(x, y, 4 + 4 * hh(i, 3), i % 3 ? "#f2f6fb" : "#aab6c6"); } }
  p.ol = 10;
  const q = (pts: P2[]) => rot(pts, -0.85 - 0.25 * k, 220, 150);
  p.poly(q([[150, 210], [130, 130], [170, 60], [280, 60], [320, 130], [300, 210], [270, 236], [180, 236]]), "#8a5ac0", 11);
  p.line(q([[168, 222], [284, 222]]), "#e8c45a", 11);
  p.poly(q([[176, 236], [276, 236], [292, 272], [160, 272]]), "#a67ad8", 10);
};
/** a round bun on the far side of temptation, 400 x 300: the bun alone (the stand is 3D) */
export const bun = (p: Pen, t: number) => {
  const dome: P2[] = [];
  for (let i = 0; i <= 24; i++) { const a = Math.PI * (i / 24); dome.push([200 - 168 * Math.cos(a), 232 - 176 * Math.sin(a) ** 0.82]); }
  dome.push([352, 262], [324, 278], [76, 278], [48, 262]);
  p.poly(dome, "#d98f3e", 13);
  p.clip(dome, () => { p.ell(170, 124, 128, 58, "#eeb262", 0); p.ell(146, 100, 48, 16, "#ffe2ae", 0, 0, 360, -14); });
  p.poly(dome, null, 13);
  for (const [x, y] of [[150, 150], [210, 120], [250, 168], [190, 186], [116, 190]]) p.ell(x, y, 10, 6, "#fff0cc", 4, 0, 360, 25);
  for (const k of [0, 1, 2]) { const u = (t * 0.6 + k / 3) % 1; p.stroke([[130 + k * 70, 52 - 34 * u], [140 + k * 70, 36 - 34 * u], [128 + k * 70, 18 - 30 * u]], 7, `rgba(255,255,255,${0.8 * (1 - u)})`); }
};

// ---------------- paper ----------------
/** the mint's wall calendar, 420 x 520: the big number of days left, the top page peeling away (flip 0..1) */
export const calendar = (p: Pen, flip: number, n = 1) => {
  p.ol = 12;
  p.poly(rr(20, 40, 400, 500, 18), "#f8f2e2", 12);
  p.poly([[20, 44], [400, 44], [400, 138], [20, 138]], "#c8323a", 12);
  for (const x of [110, 310]) { p.ell(x, 44, 17, 17, "#3a3446", 0); p.line([[x, 10], [x, 60]], "#d8dde4", 11); }
  const page = (n: string, w: string) => { txt(p, n, 210, 300, 230, "#2a2438"); txt(p, w, 210, 446, 58, "#e0403a", { maxW: 340 }); };
  txt(p, "FIX IT!", 210, 94, 62, "#fff6e0");
  if (n) page(String(n), n === 1 ? "DAY LEFT" : "DAYS LEFT"); else { p.stroke([[110, 300], [180, 370], [316, 210]], 62, INK); p.stroke([[110, 300], [180, 370], [316, 210]], 38, "#3ab86a"); txt(p, "FIXED!", 210, 450, 64, "#3a9a5a", { maxW: 340 }); }
  if (n === 1 && flip < 0.98) {
    const g = p.g; g.save(); g.translate(0, 138); g.transform(1, -0.25 * flip, 0.35 * flip, 1 - 0.85 * flip, 60 * flip, -50 * flip); g.translate(0, -138);
    p.poly([[26, 142], [394, 142], [394, 490], [26, 490]], flip > 0.5 ? "#e4dac2" : "#f8f2e2", 10);
    if (flip <= 0.5) { txt(p, "2", 210, 300, 230, "#2a2438"); txt(p, "DAYS LEFT", 210, 446, 58, "#c8323a", { maxW: 340 }); }
    g.restore();
  }
};
/** a big chocolate-chip cookie, 900 x 900 (centre 450, 450; r 340); n 0 = whole, 1.. = the bite is out, crumbs flying */
export const cookie = (p: Pen, n: number) => {
  const g = p.g, R = 340, C = 450, edge: P2[] = [], B: [number, number, number][] = [[742, 250, 96], [640, 196, 92], [764, 372, 92]];
  for (let i = 0; i < 72; i++) { const a = (i / 72) * 6.2832, r = R * (1 + 0.016 * Math.sin(a * 7) + 0.012 * Math.sin(a * 11 + 2)); edge.push([C + r * Math.cos(a), C + r * Math.sin(a)]); }
  p.poly(edge, "#e0a052", 20);
  p.clip(edge, () => {
    p.ell(C - 30, C - 36, R * 0.9, R * 0.88, "#f0b868", 0); p.ell(C - 90, C - 110, R * 0.5, R * 0.36, "#f8cc84", 0, 0, 360, -24);
    for (let i = 0; i < 26; i++) { const a = hh(i, 41) * 6.28, r = R * 0.9 * Math.sqrt(hh(i, 42)); p.ell(C + r * Math.cos(a), C + r * Math.sin(a), 7 + 6 * hh(i, 43), 5 + 4 * hh(i, 44), "#cf8a3e", 0); }
    for (const [x, y, s] of [[330, 300, 46], [500, 420, 52], [300, 520, 50], [480, 620, 46], [620, 560, 48], [400, 180, 38], [210, 400, 40], [640, 330, 44], [350, 700, 38], [560, 250, 36]]) { p.poly(rot(rr(x - s, y - s * 0.84, x + s, y + s * 0.84, s * 0.5), hh(x) * 1.2, x, y), "#5a3220", 10); p.ell(x - s * 0.28, y - s * 0.3, s * 0.3, s * 0.18, "#8a5638", 0, 0, 360, -24); }
  });
  p.poly(edge, null, 20);
  if (!n) return;
  g.save(); g.globalCompositeOperation = "destination-out"; for (const [x, y, r] of B) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.beginPath(); g.moveTo(690, 230); g.lineTo(900, 60); g.lineTo(900, 420); g.lineTo(760, 330); g.fill(); g.restore();
  // the ink edge of the bite: the parts of the three arcs that still lie inside the cookie and outside the other two
  for (const [i, [x, y, r]] of B.entries()) { let run: P2[] = []; const flush = () => { if (run.length > 1) p.stroke(run, 20); run = []; };
    for (let a = 0; a <= 90; a++) { const t = (a / 90) * 6.2832 - 0.6, X = x + r * Math.cos(t), Y = y + r * Math.sin(t), ok = Math.hypot(X - C, Y - C) < R && !B.some(([u, v, q], j) => j !== i && Math.hypot(X - u, Y - v) < q); if (ok) run.push([X, Y]); else flush(); } flush(); }
  for (let i = 0; i < 9; i++) { const u = n / 10, a = -1.5 + 1.9 * hh(i, 51), v = 190 + 170 * hh(i, 52), x = 690 + v * u * Math.cos(a), y = 290 + v * u * Math.sin(a) + 420 * u * u, s = (15 + 12 * hh(i, 53)) * (1 - 0.5 * u); if (u < 0.98 && x < 880) p.poly(rot([[x - s, y - s * 0.6], [x + s * 0.8, y - s], [x + s, y + s * 0.5], [x - s * 0.4, y + s]], u * 6 + i, x, y), i % 3 ? "#f0b868" : "#5a3220", 6); }
};
/** the broom on its own, 200 x 900 (head at the bottom) */
export const broomProp = (p: Pen) => {
  p.band([[100, 24], [100, 770]], "#c98a4a", 22, 9, "round");
  const hd: P2[] = [[70, 756], [130, 756], [184, 880], [16, 880]]; p.poly(hd, "#f2c24a", 11); for (let k = -2; k <= 2; k++) p.stroke([[100 + k * 14, 780], [100 + k * 34, 868]], 6, "#a06a20"); p.poly([[64, 764], [136, 764], [144, 794], [56, 794]], "#e0403a", 8);
};
/** the mayor's top hat on its own, 400 x 400 (brim at y ~318) */
export const topHat = (p: Pen) => { p.ol = 12; p.poly([[116, 306], [100, 70], [300, 70], [284, 306]], "#2e2a36", 13); p.poly([[113, 262], [287, 262], [284, 306], [116, 306]], "#2f5fc0", 8); p.ell(200, 312, 156, 26, "#2e2a36", 13); p.poly([[124, 90], [150, 90], [156, 250], [134, 250]], "rgba(255,255,255,0.14)", 0); };
/** the poster in the alley, 420 x 560 */
export const poster = (p: Pen) => {
  p.ol = 10; p.poly([[20, 24], [400, 14], [406, 540], [14, 546]], "#f2e4c0", 10);
  txt(p, "WANTED", 210, 84, 84, "#8a2f2a", { maxW: 350 }); txt(p, "COIN THIEF", 210, 152, 48, "#2a2438", { maxW: 330 });
  p.ell(210, 290, 92, 92, "#2a2438", 0); txt(p, "?", 210, 298, 140, "#f2e4c0");
  txt(p, "REWARD: 10 COINS", 210, 430, 42, "#2a2438", { maxW: 350 }); txt(p, "(full size)", 210, 484, 38, "#8a2f2a");
};
/** a painted board, w x h */
export const board = (p: Pen, w: number, h: number, lines: string[], bg: string, fg: string, size = 0.5) => {
  p.ol = 14; p.poly(rr(12, 12, w - 12, h - 12, 26), bg, 14); p.poly(rr(32, 32, w - 32, h - 32, 16), null, 6);
  lines.forEach((l, i) => txt(p, l, w / 2, (h * (i + 0.5)) / lines.length + (lines.length > 1 ? (i ? -10 : 10) : 4), (h / lines.length) * size, fg, { maxW: w - 100 }));
};

// ---------------- effects ----------------
/** the cloud of silver dust and flour blown out of the bakery door, 900 x 900; t 0..1 */
export const dustCloud = (p: Pen, t: number) => {
  for (let i = 0; i < 17; i++) { const a = hh(i, 1) * 6.28, r = (70 + 300 * hh(i, 2)) * (0.35 + 0.75 * t), s = (64 + 92 * hh(i, 3)) * (0.6 + 0.7 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.15)));
    p.ell(450 + r * Math.cos(a), 480 + 0.7 * r * Math.sin(a), s, s * 0.9, i % 3 ? "#f6f2ea" : "#dfe6ef", 9); }
  for (let i = 0; i < 12; i++) { const a = hh(i, 5) * 6.28, r = (60 + 260 * hh(i, 6)) * (0.35 + 0.75 * t), s = (50 + 70 * hh(i, 7)) * 0.9; p.ell(450 + r * Math.cos(a), 470 + 0.7 * r * Math.sin(a), s, s * 0.88, i % 3 ? "#f6f2ea" : "#e6ecf3", 0); }
  for (let i = 0; i < 16; i++) { const a = hh(i, 8) * 6.28, r = 440 * (0.3 + 0.7 * t) * (0.5 + 0.5 * hh(i, 9)), x = 450 + r * Math.cos(a), y = 460 + r * 0.8 * Math.sin(a), s = 12; p.poly([[x, y - s * 1.6], [x + s * 0.5, y], [x, y + s * 1.6], [x - s * 0.5, y]], "#ffffff", 3); }
};
/** glint star, 300 x 300 */
export const glint = (p: Pen, t: number) => { const s = Math.sin(Math.PI * t), g = p.g; g.save(); g.translate(150, 150); g.rotate(0.5 * t); for (const [L, w] of [[140, 17], [78, 12]]) { for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(0, -L * s); g.lineTo(w * s, 0); g.lineTo(-w * s, 0); g.fill(); } g.rotate(Math.PI / 4); } g.restore(); };
/** a red ring drawn round the bald patch, 500 x 400; k 0..1 = how much of it is drawn */
export const ring = (p: Pen, k: number) => { const pts: P2[] = []; for (let i = 0; i <= 60 * k; i++) { const a = -1.2 + (i / 60) * 6.6, r = 1 + 0.03 * Math.sin(i * 0.4); pts.push([250 + 220 * r * Math.cos(a), 200 + 165 * r * Math.sin(a)]); } if (pts.length > 1) { p.stroke(pts, 30, INK); p.stroke(pts, 18, "#ff4a3a"); } };

// ---------------- today ----------------
/** a modern hand flicking a coin, 420 x 1000: a hoodie sleeve, a loose fist, the thumb up (k 0 = cocked, 1 = flicked) */
export const flipHand = (p: Pen, k: number) => {
  p.ol = 10; const skin = "#d99c6c", g = p.g;
  p.poly([[110, 400], [310, 400], [360, 1010], [60, 1010]], "#f2703a", 12);
  for (const [x, y] of [[120, 560], [220, 720], [110, 860]]) p.stroke([[x, y], [x + 50, y + 34], [x + 100, y + 12]], 8, "#b84a1e");
  p.poly([[104, 424], [316, 424], [312, 362], [108, 362]], "#d95a26", 10);
  p.poly([[140, 372], [280, 372], [284, 300], [136, 300]], skin, 10);
  p.poly(rr(104, 160, 318, 322, 52), skin, 11);
  g.fillStyle = "rgba(150,80,40,0.28)"; g.beginPath(); g.ellipse(270, 290, 46, 24, -0.4, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) { const y = 176 + i * 34; p.poly(rr(206, y, 322, y + 37, 17), skin, 8); }
  p.poly(rot(rr(128, 52, 190, 208, 30), -0.12 + 0.62 * (1 - k), 158, 196), skin, 10);
  p.poly(rot(rr(142, 60, 176, 98, 14), -0.12 + 0.62 * (1 - k), 158, 196), "rgba(255,238,226,0.95)", 0);
};
/** the street behind it, 1200 x 1600: today's city in soft flat colours without ink lines, so the kid and the coin stand out */
export const city = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 1600); gr.addColorStop(0, "#4ab0f4"); gr.addColorStop(0.7, "#c4eaff"); g.fillStyle = gr; g.fillRect(0, 0, 1200, 1600);
  const sun = g.createRadialGradient(960, 250, 20, 960, 250, 420); sun.addColorStop(0, "rgba(255,246,200,1)"); sun.addColorStop(0.22, "rgba(255,240,180,0.9)"); sun.addColorStop(0.25, "rgba(255,240,190,0.4)"); sun.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = sun; g.fillRect(0, 0, 1200, 800);
  for (const [x, y, s] of [[230, 300, 1.1], [700, 470, 1.2], [470, 130, 0.8]]) for (const [dx, dy, r] of [[-80, 10, 56], [0, -24, 78], [84, 8, 60], [0, 22, 70]]) p.ell(x + dx * s, y + dy * s, r * s * 1.2, r * s * 0.8, "#ffffff", 0);
  for (const [x, y, w, c] of [[-20, 700, 190, "#a8cdea"], [150, 600, 200, "#9cc4e6"], [520, 660, 180, "#a8cdea"], [820, 580, 210, "#9cc4e6"], [1010, 690, 220, "#a8cdea"]] as [number, number, number, string][]) p.poly([[x, y], [x + w, y], [x + w, 1600], [x, 1600]], c, 0);
  const B: [number, number, number, string, string][] = [[0, 860, 240, "#ffb08a", "#f09a74"], [250, 780, 210, "#8fd0f0", "#78bde0"], [470, 900, 220, "#ffe08a", "#f0cc70"], [700, 800, 220, "#c8b0f0", "#b49ae0"], [930, 880, 270, "#a0e0c0", "#88ccaa"]];
  for (const [x, y, w, c, d] of B) { p.poly([[x, y], [x + w, y], [x + w, 1600], [x, 1600]], c, 0); p.poly([[x + w * 0.8, y], [x + w, y], [x + w, 1600], [x + w * 0.8, 1600]], d, 0); for (let j = 0; y + 50 + j * 96 < 1330; j++) for (let i = 0; i < Math.floor((w * 0.78) / 62); i++) p.poly(rr(x + 20 + i * 60, y + 40 + j * 96, x + 56 + i * 60, y + 96 + j * 96, 6), (i + j) % 3 ? "#f4fbff" : "#fff6cc", 0); }
  p.poly([[0, 1370], [1200, 1370], [1200, 1600], [0, 1600]], "#9aa4b8", 0); p.poly([[0, 1330], [1200, 1330], [1200, 1376], [0, 1376]], "#f0ece2", 0);
  for (const [x, r] of [[70, 120], [420, 90], [1120, 130]]) { p.line([[x, 1345], [x, 1180]], "#9a7048", 0); p.poly([[x - 11, 1150], [x + 11, 1150], [x + 13, 1345], [x - 13, 1345]], "#9a7048", 0); for (const [dx, dy, k] of [[0, 0, 1], [-0.6, 0.35, 0.7], [0.6, 0.35, 0.7]]) p.ell(x + dx * r, 1110 + dy * r, r * k, r * k, "#62c46e", 0); p.ell(x - 0.3 * r, 1080, r * 0.5, r * 0.4, "#86dc8c", 0); }
};
/** a red city bus seen from the side, driving left, 1400 x 640 (wheels touch the bottom edge) */
export const bus = (p: Pen) => {
  p.ol = 12;
  p.poly([...rr(20, 40, 1380, 540, 70)], "#e8503e", 14); p.poly([[26, 400], [1374, 400], [1374, 452], [26, 452]], "#fff2d0", 8);
  p.poly(rr(48, 110, 190, 370, 30), "#bfe6fa", 10); for (let i = 0; i < 5; i++) p.poly(rr(400 + i * 190, 110, 560 + i * 190, 320, 24), "#bfe6fa", 10);
  p.poly(rr(222, 110, 366, 520, 20), "#a9d8f2", 10); p.line([[294, 116], [294, 514]], "#e8503e", 8);
  for (let i = 0; i < 5; i++) p.poly([[430 + i * 190, 312], [480 + i * 190, 118], [512 + i * 190, 118], [462 + i * 190, 312]], "rgba(255,255,255,0.55)", 0);
  p.ell(54, 470, 20, 24, "#ffe27a", 8); for (const x of [470, 1130]) { p.ell(x, 540, 92, 92, "#3a3446", 12); p.ell(x, 540, 44, 44, "#dfe6ef", 9); }
};
/** one shop front of today's street, 900 x 1000: the painted upper floor, the sign, a big window, a door; kind picks the window */
export const shop = (p: Pen, wall: string, wallSh: string, awn: string, name: string, kind: "bread" | "wash") => {
  const g = p.g; p.ol = 12; p.poly([[6, 6], [894, 6], [894, 994], [6, 994]], wall, 12); p.poly([[12, 12], [888, 12], [888, 54], [12, 54]], wallSh, 0);
  for (const x of [130, 370, 610]) { p.poly(rr(x, 90, x + 160, 280, 10), "#fff8ea", 10); p.poly(rr(x + 20, 110, x + 140, 262, 4), "#9fd4f2", 7); p.line([[x + 80, 112], [x + 80, 260]], "#fff8ea", 7); }
  p.poly(rr(40, 330, 860, 450, 18), awn, 12); txt(p, name, 450, 392, 78, "#fff6dc", { maxW: 760 });
  for (let i = 0; i < 10; i++) p.poly([[40 + i * 82, 462], [122 + i * 82, 462], [122 + i * 82, 530], [81 + i * 82, 552], [40 + i * 82, 530]], i % 2 ? "#fff6e4" : awn, 8);
  p.poly(rr(60, 560, 600, 880, 10), "#fff3cf", 12);
  if (kind === "bread") for (const y of [700, 840]) { p.line([[66, y], [594, y]], "#a86c3c", 12); for (let i = 0; i < 4; i++) p.ell(130 + i * 132, y - 40, 52, 30, i % 2 ? "#d9953f" : "#e8ac58", 8); }
  else for (let i = 0; i < 3; i++) { p.poly(rr(84 + i * 170, 650, 236 + i * 170, 872, 12), "#f4f8fc", 9); p.ell(160 + i * 170, 772, 52, 52, "#7cc4ec", 10); p.ell(148 + i * 170, 760, 18, 14, "rgba(255,255,255,0.8)", 0); p.line([[104 + i * 170, 682], [150 + i * 170, 682]], "#e0503a", 9); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(130, 876); g.lineTo(250, 566); g.lineTo(310, 566); g.lineTo(190, 876); g.fill();
  p.poly(rr(650, 560, 840, 990, 10), awn, 12); p.poly(rr(684, 600, 806, 800, 8), "#bfe6fa", 9); p.ell(670, 800, 9, 22, "#ffd24a", 6);
  p.poly([[12, 892], [640, 892], [640, 990], [12, 990]], wallSh, 8);
};
/** two-tone rays behind the giant coins, 1024 x 1024 */
export const rays = (p: Pen, a: string, b: string, glow: string) => {
  const g = p.g; g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); g.fillStyle = b;
  for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; g.beginPath(); g.moveTo(512, 560); g.lineTo(512 + 1200 * Math.cos(t), 560 + 1200 * Math.sin(t)); g.lineTo(512 + 1200 * Math.cos(t + 0.196), 560 + 1200 * Math.sin(t + 0.196)); g.fill(); }
  const r = g.createRadialGradient(512, 560, 10, 512, 560, 420); r.addColorStop(0, glow); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 1024, 1024);
};
/** the halo round a carried lantern, 200 x 200 */
export const halo = (p: Pen) => { const g = p.g, r = g.createRadialGradient(100, 100, 4, 100, 100, 98); r.addColorStop(0, "rgba(255,214,120,0.85)"); r.addColorStop(0.3, "rgba(255,196,90,0.4)"); r.addColorStop(1, "rgba(255,180,80,0)"); g.fillStyle = r; g.fillRect(0, 0, 200, 200); };
void mix;
