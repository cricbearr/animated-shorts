// Our own 2D drawings for "How to Keep a Human Alive" (Canvas2D through the Pen API): the two humans' clothes, the
// held-breath cheeks, the alien keeper (big head, antennae, white keeper's coat) and the keeper's arms (whole forearms
// with a sleeve that runs off the frame: pinching, pointing, waving, and holding the AIR can, the WATER jug, the SEEDS
// shaker and the IRON ball), the planet's cross-section, the signs (box, lamp, name plates, the glass rule, HELLO?) and the
// effects (air puffs, heat, frost, droplets, salt, spit, sun rays, the magnetic field, sighs).
import { Pen, INK, Outfit, mix } from "./toon";
import { txt } from "./ftoon";

type P2 = [number, number];
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const rr = (x0: number, y0: number, x1: number, y1: number, r: number): P2[] => {
  const pts: P2[] = [], c: [number, number, number][] = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= 6; i++) { const a = ((a0 + i * 15) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** superellipse outline */
const se = (cx: number, cy: number, a: number, b: number, n = 2.4, taper = 0): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / n, y = Math.sign(s) * Math.abs(s) ** e;
    pts.push([cx + a * Math.sign(c) * Math.abs(c) ** e * (1 + taper * y), cy + b * y]);
  }
  return pts;
};
/** smooth open curve through points (Catmull-Rom) */
const spl = (P: P2[], n = 10): P2[] => {
  const out: P2[] = [], g = (i: number) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
    out.push([f(0), f(1)]);
  }
  out.push(P[P.length - 1]);
  return out;
};

// ---------------- the humans ----------------
const SKIN_M = "#f4c8a0", SKIN_W = "#e0a070";
export const MAN: Outfit = { jacket: "#ff6a45", pants: "#34457a", boots: "#f6f2ea", hat: "hair", hair: "#93552c", skin: SKIN_M, noButtons: true, build: "adult" };
export const WOMAN: Outfit = { jacket: "#ffd23f", pants: "#4a4f62", boots: "#c8323a", hat: "hair", hair: "#2a1a18", bun: "#2a1a18", dress: "#ffd23f", skin: SKIN_W, noButtons: true, build: "lean" };
/** skin going blue (held breath) or red / icy (the roast-and-freeze gag) */
export const tinted = (o: Outfit, col: string, k: number): Outfit => (k <= 0 ? o : { ...o, skin: mix(o.skin!, col, clamp01(k)) });
/** held breath on a front card (design units 600 x 1000), eye line (hx, hy) (MAN: 300, 332): the mouth shut tiny, both cheeks blown up */
export const cheeks = (p: Pen, hx: number, hy: number, k: number, skin: string) => {
  p.ell(hx, hy + 58, 36, 32, skin, 0);                                 // covers the expression's own mouth
  for (const s of [-1, 1]) {
    const r = 30 + 15 * k, x = hx + s * (70 + 7 * k), y = hy + 62;
    p.ell(x, y, r, r * 0.9, mix(skin, "#ffffff", 0.16), 0);
    p.arc(x, y, r, r * 0.9, s > 0 ? -100 : 80, s > 0 ? 100 : 280, 10);
  }
  p.poly(rr(hx - 12, hy + 56, hx + 12, hy + 68, 6), INK, 0);
};

// ---------------- the keeper's palette ----------------
export const AL = { skin: "#b98cf2", skinSh: "#9468d6", pad: "#dcc2ff", coat: "#fdf8ee", coatSh: "#dcd6ea", cuff: "#ff6fa8", spot: "#a377e4" };

// ---------------- the keeper's arms: one 800 x 1200 card ----------------
export type ArmKind = "pinch" | "point" | "wave" | "air" | "jug" | "seeds" | "iron" | "cup" | "rock" | "dome";
/** where each arm's working point sits on the card (design units): fingertips, nozzle, spout, shaker mouth, the ball */
export const TIP: Record<ArmKind, P2> = { pinch: [400, 1010], point: [400, 1120], wave: [400, 900], air: [400, 1120], jug: [166, 898], seeds: [400, 1120], iron: [400, 1060], cup: [400, 1000], rock: [400, 1010], dome: [400, 990] };
const finger = (p: Pen, pts: P2[], w: number) => {
  const c = spl(pts);
  p.line(c, AL.skin, w);
  const [ex, ey] = c[c.length - 1];
  p.ell(ex, ey, w * 0.36, w * 0.36, AL.pad, 0);
};
const sleeve = (p: Pen) => {
  const s: P2[] = [[262, -30], [560, -30], [520, 470], [290, 470]];
  p.poly(s, AL.coat, 14);
  p.clip(s, () => { p.poly([[470, -30], [560, -30], [520, 470], [440, 470]], AL.coatSh, 0); for (const y of [120, 270, 390]) p.stroke(spl([[300, y], [360, y + 26], [430, y + 14]]), 8, "rgba(80,60,120,0.28)"); });
  p.poly(s, null, 14);
  p.poly(rr(266, 452, 546, 534, 26), AL.cuff, 14);
  p.poly(rr(330, 526, 482, 640, 30), AL.skin, 13);                 // wrist
  p.poly(rr(440, 540, 474, 628, 14), AL.skinSh, 0);
};
const palm = (p: Pen, cx: number, cy: number, a: number, b: number) => {
  const s = se(cx, cy, a, b, 2.6, -0.06);
  p.poly(s, AL.skin, 13);
  p.clip(s, () => { p.ell(cx + a * 0.9, cy + 10, a * 0.55, b * 1.1, AL.skinSh, 0); for (const [x, y, r] of [[-0.45, -0.35, 13], [-0.15, -0.55, 9], [-0.5, 0.1, 8]]) p.dot(cx + x * a, cy + y * b, r, AL.spot); });
  p.poly(s, null, 13);
};
const label = (p: Pen, x: number, y: number, w: number, h: number, s: string, bg: string, fg: string, size: number) => {
  p.poly(rr(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 18), bg, 9);
  txt(p, s, x, y + 4, size, fg, { maxW: w - 26 });
};
/** a whole forearm coming down from the top edge (rotate the card for other directions); a = the jug's tilt 0..1 */
export const arm = (p: Pen, kind: ArmKind, a = 0) => {
  p.ol = 14;
  if (kind === "pinch" || kind === "rock") {
    // thumb behind, the sleeve, the palm, two fingers in front; the tips meet at (400, 1010)
    finger(p, [[352, 720], [286, 850], [330, 960], [386, 1004]], 70);
    sleeve(p); palm(p, 405, 690, 122, 108);
    finger(p, [[470, 730], [530, 850], [490, 960], [416, 1006]], 72);
    finger(p, [[420, 750], [470, 860], [448, 950], [404, 1000]], 66);
    return;
  }
  if (kind === "point") {
    finger(p, [[330, 720], [300, 800], [350, 850]], 68);
    sleeve(p);
    finger(p, [[400, 730], [408, 900], [400, 1084]], 74);
    palm(p, 405, 690, 122, 108);
    finger(p, [[478, 740], [500, 830], [450, 858]], 66);
    return;
  }
  if (kind === "wave") {
    sleeve(p);
    finger(p, [[320, 700], [230, 760], [190, 830]], 70);
    finger(p, [[350, 740], [320, 900], [290, 1030]], 70); finger(p, [[410, 750], [412, 930], [410, 1080]], 72); finger(p, [[465, 735], [510, 890], [540, 1010]], 70);
    palm(p, 405, 690, 128, 112);
    return;
  }
  if (kind === "cup" || kind === "dome") {
    // an open hand pressing down flat (palm on the dome's knob)
    sleeve(p);
    finger(p, [[320, 720], [230, 800], [214, 930]], 70); finger(p, [[480, 720], [570, 800], [586, 930]], 70);
    palm(p, 405, 700, 130, 112);
    finger(p, [[370, 770], [330, 870], [336, 970]], 70); finger(p, [[440, 770], [470, 870], [464, 970]], 70);
    return;
  }
  // ---- a hand round a thing: the thumb behind it, the thing, then the fingers over it ----
  finger(p, [[330, 690], [262, 760], [300, 850]], 72);
  sleeve(p); palm(p, 405, 680, 124, 104);
  if (kind === "air") {
    p.poly(rr(292, 740, 508, 1040, 40), "#5cc6f5", 14);
    p.poly(rr(312, 760, 346, 1020, 16), "rgba(255,255,255,0.55)", 0);
    p.poly(rr(340, 1034, 460, 1078, 14), "#e9eef6", 12); p.poly(rr(374, 1072, 426, 1112, 10), "#ff6fa8", 11);
    label(p, 400, 946, 190, 96, "AIR", "#ffffff", "#1f6fb8", 78);
  } else if (kind === "seeds") {
    p.poly(rr(292, 730, 508, 1010, 34), "#ffb63f", 14);
    p.poly(rr(312, 750, 344, 990, 16), "rgba(255,255,255,0.5)", 0);
    p.poly(rr(280, 1000, 520, 1086, 30), "#e9eef6", 13); for (const x of [330, 377, 424, 470]) p.dot(x, 1056, 12);
    label(p, 400, 946, 210, 84, "SEEDS", "#fff7dc", "#3f8a3a", 60);
  } else if (kind === "jug") {
    // the jug tips to the left as it pours; its spout ends at TIP.jug when a = 1
    const keep = p.rot; p.rot = [-1.02 * a, 400, 830];
    p.poly([[288, 690], [512, 690], [536, 1010], [500, 1050], [300, 1050], [264, 1010]], "#d8f1ff", 14);
    p.poly([[282, 800], [518, 800], [534, 1008], [498, 1042], [302, 1042], [266, 1008]], "#2f9be8", 0);
    p.poly([[288, 690], [512, 690], [536, 1010], [500, 1050], [300, 1050], [264, 1010]], null, 14);
    p.poly([[288, 690], [220, 668], [280, 762]], "#d8f1ff", 13);
    label(p, 400, 966, 226, 84, "WATER", "#ffffff", "#1f6fb8", 60);
    p.rot = keep;
  } else if (kind === "iron") {
    p.ell(400, 950, 128, 128, "#6b7280", 14); p.ell(356, 900, 40, 26, "#aab2c0", 0, 0, 360, -30);
    txt(p, "IRON", 400, 972, 74, "#f4f6fa", { stroke: INK, sw: 12 });
  }
  finger(p, [[300, 720], [276, 780], [330, 812]], 62);
  finger(p, [[486, 690], [552, 770], [484, 820]], 70); finger(p, [[500, 740], [560, 850], [486, 896]], 68);
};

// ---------------- the keeper (behind the shelf), 1400 x 1500 ----------------
export type KExpr = "smile" | "love" | "shh" | "side";
/** look -1..1 (x), lid 0..1; the face centre sits at (700, 620) */
export const keeper = (p: Pen, e: KExpr, look: number, lid: number, bob: number) => {
  p.ol = 18;
  const cx = 700, cy = 600, g = p.g;
  // coat
  p.poly(rr(cx - 90, 930, cx + 90, 1130, 40), AL.skinSh, 16);          // neck
  const coat: P2[] = [[300, 3060], [330, 1520], [380, 1210], [540, 1080], [860, 1080], [1020, 1210], [1070, 1520], [1100, 3060]];
  p.poly(coat, AL.coat, 18);
  p.clip(coat, () => { p.poly([[880, 1080], [1080, 1180], [1120, 3060], [970, 3060], [950, 1520]], AL.coatSh, 0); });
  p.poly(coat, null, 18);
  p.poly([[560, 1070], [700, 1250], [840, 1070]], AL.skinSh, 14);
  p.poly([[540, 1080], [600, 1300], [700, 1240]], "#ffffff", 14); p.poly([[860, 1080], [800, 1300], [700, 1240]], "#ffffff", 14);
  p.line([[700, 1300], [700, 3060]], "#b9b2cc", 5); for (let i = 0; i < 6; i++) p.ell(660, 1480 + 240 * i, 20, 20, "#8f6fe0", 9);
  label(p, 880, 1400, 250, 92, "KEEPER", "#ffe25a", "#3a2a5a", 62);
  // antennae
  for (const s of [-1, 1]) {
    const tip: P2 = [cx + s * (250 + 14 * bob), 70 + 18 * bob * s];
    p.line(spl([[cx + s * 130, 260], [cx + s * 190, 160], tip]), AL.skin, 34);
    p.ell(tip[0], tip[1], 54, 54, AL.cuff, 16); p.ell(tip[0] - 16, tip[1] - 18, 15, 11, "#ffd3e4", 0);
  }
  // head: a wide soft bean
  const H = se(cx, cy, 500, 400, 2.5, -0.1);
  p.shadedFill(H, AL.skin, AL.skinSh, -2.1, 480, 0.4);
  p.clip(H, () => { for (const [x, y, r] of [[-330, -190, 34], [-260, -260, 22], [-380, -110, 18], [340, -200, 28], [280, -270, 18]]) p.dot(cx + x, cy + y, r, AL.spot); });
  p.poly(H, null, 20);
  // eyes
  for (const s of [-1, 1]) {
    const ex = cx + s * 210, ey = cy - 10, rx = 138, ry = 160;
    if (lid >= 1) { p.arc(ex, ey - 20, rx * 0.9, 60, 20, 160, 20); continue; }
    const E = se(ex, ey, rx, ry, 2.1);
    p.poly(E, "#ffffff", 16);
    p.clip(E, () => {
      const ix = ex + look * 56, iy = ey + (e === "shh" ? -18 : 14), r = e === "love" ? 112 : 92;
      p.ell(ix, iy, r, r * 1.08, "#3b1d6e", 0); p.ell(ix, iy + 22, r * 0.72, r * 0.62, "#6d3fc0", 0); p.ell(ix, iy, r * 0.5, r * 0.56, "#1c0d38", 0);
      p.dot(ix - 34, iy - 40, 30, "#ffffff"); p.dot(ix + 36, iy + 34, 15, "#ffffff");
      if (e === "love") { p.dot(ix + 30, iy - 46, 16, "#ffffff"); }
      if (lid > 0 || e === "side") { const h = e === "side" ? 0.5 : lid; p.poly([[ex - 170, ey - 190], [ex + 170, ey - 190], [ex + 170, ey - 160 + 300 * h], [ex - 170, ey - 160 + 300 * h]], AL.skin, 14); }
    });
    p.poly(E, null, 16);
  }
  // cheeks + mouth
  for (const s of [-1, 1]) p.ell(cx + s * 350, cy + 170, 62, 36, "#f59ad0", 0);
  if (e === "love") {
    const m: P2[] = []; for (let i = 0; i <= 20; i++) { const t = (i / 20) * Math.PI; m.push([cx + 105 * Math.cos(t), cy + 205 + 88 * Math.sin(t)]); }
    p.poly(m, "#5a1e4a", 15); p.clip(m, () => p.ell(cx, cy + 290, 60, 34, "#ff7fa8", 0)); p.poly(m, null, 15);
  } else if (e === "shh") p.ell(cx, cy + 238, 26, 30, "#5a1e4a", 13);
  else p.arc(cx, cy + 190, 78, 46, 15, 165, 17);
  if (e === "shh") {
    // a raised finger across the mouth, the fist under the chin
    const f = spl([[cx + 40, cy + 560], [cx + 22, cy + 400], [cx + 6, cy + 170]]);
    p.poly(rr(cx - 90, cy + 640, cx + 210, cy + 900, 70), AL.coat, 17); p.poly(rr(cx - 84, cy + 600, cx + 204, cy + 690, 30), AL.cuff, 15);
    p.line(f, AL.skin, 92); p.ell(cx + 6, cy + 168, 32, 34, AL.pad, 0);
    p.poly(se(cx + 60, cy + 530, 130, 100, 2.6), AL.skin, 16);
    for (let k = 0; k < 2; k++) finger(p, [[cx + 170, cy + 490 + 66 * k], [cx + 60, cy + 480 + 70 * k], [cx - 10, cy + 500 + 66 * k]], 60);
  }
  void g;
};

// ---------------- the planet cut open, 900 x 900 (the disc fills r = 440) ----------------
/** ball 0 = an empty hollow, > 0 the iron ball is in; melt 0..1 = grey iron -> glowing liquid; t = swirl */
export const crossSection = (p: Pen, ball: number, melt: number, t: number) => {
  const g = p.g, c = 450;
  p.ell(c, c, 440, 440, "#7a5a44", 16);
  p.ell(c, c, 408, 408, "#b5713f", 0); p.ell(c, c, 330, 330, "#cf8a4a", 8); p.ell(c, c, 250, 250, "#e2a862", 0);
  for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 180 + 230 * rnd(i, 1); p.ell(c + r * Math.cos(a), c + r * Math.sin(a), 16 + 12 * rnd(i, 2), 9 + 6 * rnd(i, 3), i % 2 ? "rgba(90,50,30,0.35)" : "rgba(255,225,170,0.4)", 0, 0, 360, 60 * i); }
  p.ell(c, c, 178, 178, "#5a3324", 14);
  if (ball <= 0) { txt(p, "IRON GOES HERE", c, c, 50, "#ffd9a0", { maxW: 290 }); return; }
  if (melt > 0) { const gr = g.createRadialGradient(c, c, 60, c, c, 420); gr.addColorStop(0, `rgba(255,190,70,${0.9 * melt})`); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.beginPath(); g.arc(c, c, 420, 0, 7); g.fill(); }
  p.ell(c, c, 168, 168, mix("#6b7280", "#ff8a1f", melt), 13);
  if (melt > 0.05) {
    p.ell(c, c, 118, 118, mix("#8a92a0", "#ffc73a", melt), 0); p.ell(c, c, 62, 62, mix("#aab2c0", "#fff3b8", melt), 0);
    for (let k = 0; k < 3; k++) { const a = t * 2.4 + k * 2.09, P: P2[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([c + (70 + 74 * u) * Math.cos(a + 1.5 * u), c + (70 + 74 * u) * Math.sin(a + 1.5 * u)]); } p.stroke(P, 15, `rgba(255,245,200,${0.9 * melt})`); }
  } else { p.ell(c - 60, c - 66, 46, 28, "#aab2c0", 0, 0, 360, -30); txt(p, "IRON", c, c + 14, 84, "#f4f6fa", { stroke: INK, sw: 13 }); }
};

// ---------------- signs and labels ----------------
export const boxFront = (p: Pen) => {               // 700 x 560: the box the human came in
  p.ol = 12;
  p.poly(rr(10, 10, 690, 550, 22), "#f3b467", 14);
  p.poly(rr(40, 40, 660, 200, 18), "#c8323a", 0); txt(p, "1 HUMAN", 350, 124, 128, "#ffffff", { maxW: 560 });
  txt(p, "AIR NOT", 350, 288, 104, "#3a2233"); txt(p, "INCLUDED", 350, 396, 104, "#3a2233", { maxW: 560 });
  for (const x of [120, 350, 580]) p.poly([[x - 34, 500], [x, 456], [x + 34, 500]], "#3a2233", 0);
};
export const plate = (p: Pen, s: string, bg = "#fff3c4", fg = "#3a2a4a") => {  // 600 x 180 name plate
  p.ol = 11; p.poly(rr(10, 10, 590, 170, 34), bg, 13);
  if (s) txt(p, s, 300, 96, 104, fg, { maxW: 520 });
};
export const ruleSign = (p: Pen) => {               // 700 x 460
  p.ol = 12; p.poly(rr(12, 12, 688, 448, 40), "#ffffff", 16); p.poly(rr(34, 34, 666, 150, 26), "#e2403a", 0);
  txt(p, "ONE RULE", 350, 94, 84, "#ffffff"); txt(p, "NEVER TAP", 350, 236, 112, "#2a2233", { maxW: 600 }); txt(p, "THE GLASS", 350, 356, 112, "#2a2233", { maxW: 600 });
};
export const helloBoard = (p: Pen) => {             // 520 x 560 cardboard on a stick
  p.ol = 11; p.line([[260, 320], [260, 550]], "#a8703f", 26); p.poly(rr(14, 14, 506, 330, 22), "#f3dcae", 13);
  txt(p, "ANYONE", 260, 120, 116, "#c8323a", { maxW: 440 }); txt(p, "THERE?", 260, 238, 116, "#c8323a", { maxW: 440 });
};

/** a glass of sea water, 200 x 260; lvl 0..1 */
export const waterGlass = (p: Pen, lvl: number) => {
  p.ol = 10; const G: P2[] = [[30, 16], [170, 16], [150, 240], [50, 240]];
  p.poly(G, "rgba(235,250,255,0.95)", 0);
  const y = 232 - 176 * lvl, w = (v: number) => 20 * ((v - 16) / 224);
  if (lvl > 0.03) p.poly([[36 + w(y), y], [164 - w(y), y], [146, 232], [54, 232]], "#2f9be8", 0);
  p.stroke([[56, 60], [66, 190]], 12, "rgba(255,255,255,0.9)"); p.poly(G, null, 13);
};
/** a poster for the back wall: how to feed one, 420 x 560 */
export const poster = (p: Pen) => {
  p.ol = 9; p.poly(rr(10, 10, 410, 550, 14), "#fff7e2", 12); p.poly(rr(28, 28, 392, 116, 10), "#ff6fa8", 0); txt(p, "HUMAN CARE", 210, 74, 56, "#ffffff", { maxW: 330 });
  p.ell(210, 220, 62, 60, "#f4c8a0", 10); p.dot(190, 216, 8); p.dot(230, 216, 8); p.arc(210, 226, 24, 18, 20, 160, 8); p.line([[210, 286], [210, 400]], "#ff6a45", 40);
  p.stroke([[150, 350], [270, 350]], 12); p.stroke([[198, 400], [180, 490]], 13); p.stroke([[222, 400], [240, 490]], 13);
  for (const [x, y, c] of [[80, 200, "#5cc6f5"], [80, 330, "#2f9be8"], [340, 200, "#ffd23f"], [340, 330, "#5bb84a"]] as [number, number, string][]) { p.ell(x, y, 30, 30, c, 9); }
};

// ---------------- effects ----------------
/** a soft round puff, 300 x 300: overlapping feathered blobs */
export const puffCard = (p: Pen, u: number, col = "236,248,255", seed = 1) => {
  const g = p.g, a = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85;
  for (let i = 0; i < 7; i++) {
    const an = i * 0.9 + seed, d = i ? 24 + 40 * u : 0, x = 150 + d * Math.cos(an), y = 150 + d * Math.sin(an), r = 46 + 34 * u + 12 * rnd(seed, i), q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${col},${(0.85 * a).toFixed(3)})`); q.addColorStop(0.6, `rgba(${col},${(0.6 * a).toFixed(3)})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};
/** a name tag hanging on a string under the floating planet, 600 x 420 */
export const hangTag = (p: Pen, s: string) => {
  p.ol = 11; p.line([[300, 10], [262, 130], [300, 246]], "#ffffff", 9); p.line([[300, 10], [338, 130], [300, 246]], "#ffffff", 9);
  p.poly(rr(12, 226, 588, 406, 36), "#fff3c4", 14); p.ell(300, 250, 13, 13, "#3a2a4a", 0); txt(p, s, 300, 330, 116, "#3a2a4a", { maxW: 520 });
};
export const snowStar = (p: Pen, r = 1) => {         // 200 x 200
  for (const [w, c] of [[30, INK], [15, "#ffffff"]] as [number, string][]) for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3, dx = Math.cos(a) * 74 * r, dy = Math.sin(a) * 74 * r; p.stroke([[100 - dx, 100 - dy], [100 + dx, 100 + dy]], w, c);
    for (const s of [-1, 1]) for (const t of [-0.7, 0.7]) p.stroke([[100 + s * dx * 0.6, 100 + s * dy * 0.6], [100 + s * dx * 0.6 + s * 24 * Math.cos(a + t), 100 + s * dy * 0.6 + s * 24 * Math.sin(a + t)]], w * 0.8, c);
  }
};
export const flame = (p: Pen, u: number) => {        // 200 x 260
  const w = 10 * Math.sin(u * 12.57); p.ol = 10;
  p.poly(spl([[100, 246], [34, 190], [52, 120], [80, 92 + w], [88, 20 + w], [140, 88 - w], [168, 170], [146, 226], [100, 246]]), "#ff6a2a", 11);
  p.poly(spl([[100, 236], [68, 196], [84, 150], [104, 116 + w], [132, 172], [128, 216], [100, 236]]), "#ffd23f", 0);
};
export const dropCard = (p: Pen, col = "#3aa8f0") => { p.ol = 8; p.poly(spl([[60, 12], [104, 86], [96, 130], [60, 148], [24, 130], [16, 86], [60, 12]]), col, 9); p.ell(44, 104, 9, 17, "rgba(255,255,255,0.85)", 0); }; // 120 x 160
export const saltCard = (p: Pen) => { p.ol = 8; p.poly([[60, 14], [106, 40], [106, 88], [60, 112], [14, 88], [14, 40]], "#ffffff", 9); p.stroke([[14, 40], [60, 64], [106, 40]], 6, "#b8c4d8"); p.stroke([[60, 64], [60, 110]], 6, "#b8c4d8"); }; // 120 x 126
/** a spit arc of drops flying to the right, 500 x 300; u 0..1 */
export const spit = (p: Pen, u: number) => {
  p.ol = 7;
  for (let i = 0; i < 11; i++) { const k = clamp01(u * 1.5 - i * 0.035), v = 0.75 + 0.5 * rnd(i, 1), x = 20 + 440 * k * v, y = 120 - 130 * k * (0.5 + 0.6 * rnd(i, 2)) + 250 * k * k; if (k > 0 && k < 1) p.ell(x, y, 27 - 10 * rnd(i, 3), 22 - 8 * rnd(i, 3), "#1f62dc", 8), p.ell(x - 7, y - 6, 7, 5, "#d8f0ff", 0); }
};
export const seedCard = (p: Pen) => { p.ol = 8; p.ell(50, 50, 24, 36, "#8a5a2a", 9); p.ell(42, 38, 6, 12, "#d8a860", 0); }; // 100 x 100
export const apple = (p: Pen, bites: number) => {    // 200 x 220
  p.ol = 10; p.poly(se(100, 126, 78, 76, 2.2, -0.08), "#e8343a", 12); p.ell(70, 100, 14, 22, "#ff9a90", 0);
  p.line([[100, 56], [108, 22]], "#6a4426", 9); p.poly(spl([[110, 44], [150, 14], [176, 34], [140, 56], [110, 44]]), "#5bb84a", 8);
  const g = p.g; g.save(); g.globalCompositeOperation = "destination-out"; for (let i = 0; i < bites; i++) { g.beginPath(); g.arc(184 - i * 34, 112 + (i % 2) * 44, 40, 0, 7); g.fill(); } g.restore();
};
/** a chunky sun ray (zig-zag bolt with an arrow head), 500 x 160, pointing right */
export const rayCard = (p: Pen, u: number) => {
  p.ol = 11; const P: P2[] = []; for (let i = 0; i <= 18; i++) P.push([24 + i * 20, 80 + 30 * Math.sin(i * 1.05 - u * 6.283)]);
  p.line(P, "#ff7a2a", 24); p.poly([[370, 22], [482, 80], [370, 138]], "#ff7a2a", 12); p.stroke(P, 8, "#ffe25a");
};
/** the magnetic field: dipole loops round the planet (planet radius = 200 in the 1200 x 1200 card) */
export const fieldCard = (p: Pen, k: number, t: number) => {
  const g = p.g; g.lineCap = "round";
  { // the outer shell: one closed ring round the whole sky bubble (2.95 m = 393 px, centred a little above the planet)
    const P: P2[] = []; for (let i = 0; i <= 90; i++) { const a = -Math.PI / 2 - 0.5 + (i / 90) * 2 * Math.PI; P.push([600 + 393 * Math.cos(a), 544 + 393 * Math.sin(a)]); }
    const Q = P.slice(0, Math.max(2, Math.round(P.length * clamp01(k))));
    p.stroke(Q, 40, "#1c3f9e"); p.stroke(Q, 24, "#4fdcff"); g.save(); g.setLineDash([34, 66]); g.lineDashOffset = -t * 150; p.stroke(Q, 11, "#ffffff"); g.restore();
  }
  for (const [L, w] of [[1.45, 20], [1.85, 18]]) for (const s of [-1, 1]) {
    const P: P2[] = [];
    for (let i = 0; i <= 60; i++) { const th = 0.02 + (Math.PI - 0.04) * (i / 60), r = 200 * L * Math.sin(th) ** 2; if (r < 205) continue; P.push([600 + s * r * Math.sin(th), 600 - r * Math.cos(th)]); }
    const n = Math.max(2, Math.round(P.length * clamp01(k))), Q = P.slice(0, n);
    p.stroke(Q, w + 16, "#1c3f9e"); p.stroke(Q, w, "#4fdcff");
    g.save(); g.setLineDash([26, 58]); g.lineDashOffset = -t * 150; p.stroke(Q, w * 0.5, "#ffffff"); g.restore();
  }
};
/** a spark where a ray bounces off the shield, 200 x 200 */
export const spark = (p: Pen, u: number) => { for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, r0 = 20 + 50 * u, r1 = r0 + 40 * (1 - u); p.stroke([[100 + r0 * Math.cos(a), 100 + r0 * Math.sin(a)], [100 + r1 * Math.cos(a), 100 + r1 * Math.sin(a)]], 13 * (1 - u) + 3, i % 2 ? "#ffffff" : "#ffe25a"); } };
/** waving / speech scribble over the arguing pair, 320 x 260 */
export const grumble = (p: Pen, seed: number, col: string) => {
  p.ol = 10; p.poly(spl([[36, 120], [60, 36], [160, 14], [270, 40], [296, 120], [250, 190], [150, 196], [110, 240], [104, 194], [50, 176], [36, 120]]), "#ffffff", 12);
  const P: P2[] = []; for (let i = 0; i <= 9; i++) P.push([84 + i * 18, 106 + (i % 2 ? -30 : 30) * (0.6 + 0.6 * rnd(seed, i))]); p.stroke(P, 14, col);
};
