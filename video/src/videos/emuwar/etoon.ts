// Our own 2D drawings for "The War Australia Lost to Birds" (Canvas2D through the Pen API): the cast's outfits, the emus
// (running, pecking, marching, in an army hat, the medalled narrator with his sandwich), emotion effect cards, props
// (the Lewis gun, sandwiches, the sandwich mountain, crumbs) and every in-world text gag: "WHEAT – DO NOT EAT",
// "WESTERN AUSTRALIA 1932", the "ARMY 0 – EMUS 1" scoreboard, "SANDWICHES WANTED: NO QUESTIONS ASKED", "BIRD WAR VETERAN",
// plus the frying-pan-and-flies analogy board.
import { Pen, INK, Outfit } from "./toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const RED = "#c8323a";
const FONT = `"Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif`;

/** text helper: centred by default, optional outline */
export const txt = (p: Pen, s: string, x: number, y: number, size: number, col: string,
  o: { align?: CanvasTextAlign; weight?: number; font?: string; stroke?: string; sw?: number; rot?: number; maxW?: number } = {}) => {
  const g = p.g;
  g.save();
  g.translate(x, y); if (o.rot) g.rotate(o.rot);
  g.font = `${o.weight ?? 900} ${size}px ${o.font ?? FONT}`;
  g.textAlign = o.align ?? "center"; g.textBaseline = "middle";
  if (o.maxW) { const w = g.measureText(s).width; if (w > o.maxW) g.scale(o.maxW / w, 1); }
  if (o.stroke) { g.lineJoin = "round"; g.lineWidth = o.sw ?? size * 0.16; g.strokeStyle = o.stroke; g.strokeText(s, 0, 0); }
  g.fillStyle = col; g.fillText(s, 0, 0);
  g.restore();
};
const rect = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string, ol = 8) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, ol);

// ---------------- emotion FX (unlit cards) ----------------
export const fxSweat = (p: Pen, t: number) => {
  const y = 90 + 120 * t, s = 1 - 0.3 * t;
  p.poly([[100, y - 70 * s], [100 + 42 * s, y + 10 * s], [100 + 30 * s, y + 42 * s], [100 - 30 * s, y + 42 * s], [100 - 42 * s, y + 10 * s]], "#8fd3ff", 9);
  p.ell(100 - 10 * s, y + 18 * s, 9 * s, 13 * s, "#e8f8ff", 0);
};
export const fxTears = (p: Pen, t: number) => {
  for (const side of [-1, 1]) {
    const x = 200 + side * 105;
    p.line([[x, 30], [x + side * 8, 120 + 30 * Math.sin(t * 12)], [x + side * 4, 260]], "#8fd3ff", 26);
    p.ell(x + side * 4, 270 - 20 * ((t * 3) % 1), 18, 22, "#8fd3ff", 7);
  }
};
export const fxShock = (p: Pen, t: number) => {
  const r0 = 150 + 18 * Math.sin(t * 25), r1 = r0 + 70;
  for (let i = 0; i < 9; i++) {
    const a = rad(-160 + i * 17.5);
    p.line([[250 + r0 * Math.cos(a), 300 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 300 + r1 * Math.sin(a)]], "#ffffff", 12);
  }
};
export const fxQuestion = (p: Pen, t: number) => txt(p, "?", 120, 160 - 8 * Math.sin(t * 8), 230, "#ffd84a", { stroke: INK, sw: 22, rot: 0.12 * Math.sin(t * 6) });
export const fxSparkle = (p: Pen, t: number) => {
  const star = (cx: number, cy: number, r: number) => {
    const pts: P2[] = [];
    for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.28 : r, a = rad(k * 45 - 90); pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    p.poly(pts, "#fff6b8", 7);
  };
  const s = 0.6 + 0.4 * Math.abs(Math.sin(t * 7));
  star(130, 150, 110 * s); star(235, 70, 50 * (1.6 - s));
};
export const fxAnger = (p: Pen, t: number) => {
  const s = 1 + 0.12 * Math.sin(t * 20);
  for (let i = 0; i < 4; i++) {
    const a = rad(45 + i * 90), cx = 130 + 46 * s * Math.cos(a), cy = 130 + 46 * s * Math.sin(a);
    p.arc(cx, cy, 34 * s, 34 * s, i * 90 + 135, i * 90 + 225, 20, INK);
    p.arc(cx, cy, 34 * s, 34 * s, i * 90 + 135, i * 90 + 225, 11, "#e2403a");
  }
};
export const fxSteam = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1, r = 30 + 40 * u;
    p.ell(150 + (i - 1) * 55 * (1 + u), 250 - 190 * u, r, r * 0.8, `rgba(250,250,250,${(0.95 * (1 - u)).toFixed(3)})`, 0);
  }
};
/** a spiky comic burst with a word in it ("CLICK!", "CLANK!", "RAT-TAT-TAT!", "FALL BACK!"), 500 x 400; t 0..1 pops it in */
export const fxWord = (p: Pen, t: number, word: string, col = RED, bg = "#fff3b0") => {
  const s = 0.75 + 0.3 * Math.min(1, t * 4);
  const pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const r = (i % 2 ? 118 : 182) * s, a = (i / 24) * Math.PI * 2; pts.push([250 + r * Math.cos(a) * 1.25, 200 + r * Math.sin(a)]); }
  p.poly(pts, bg, 9);
  txt(p, word, 250, 205, 96 * s, col, { stroke: INK, sw: 15, rot: -0.1, maxW: 400 * s });
};
/** muzzle flash (points +x), 300 x 200 */
export const fxMuzzle = (p: Pen, t: number) => {
  const k = 0.7 + 0.3 * Math.abs(Math.sin(t * 40));
  const pts: P2[] = [];
  for (let i = 0; i < 14; i++) { const r = (i % 2 ? 40 : 95) * k, a = (i / 14) * Math.PI * 2; pts.push([130 + r * Math.cos(a) * (Math.cos(a) > 0 ? 1.5 : 0.6), 100 + r * Math.sin(a)]); }
  p.poly(pts, "#ffd84a", 7);
  p.ell(125, 100, 30 * k, 22 * k, "#fff8d8", 0);
};

// ---------------- signs ----------------
/** a hand-painted board (frame + lettering), any size; text lines top to bottom */
export const wallSign = (p: Pen, w: number, h: number, lines: string[], bg: string, fg: string, edge = "#3a2a20") => {
  p.ol = Math.max(6, h * 0.04);
  rect(p, 8, 8, w - 8, h - 8, edge, p.ol);
  rect(p, 8 + h * 0.07, 8 + h * 0.07, w - 8 - h * 0.07, h - 8 - h * 0.07, bg, 0);
  const n = lines.length, lh = (h * 0.72) / n;
  lines.forEach((s, i) => txt(p, s, w / 2, h * 0.14 + lh * (i + 0.5), lh * 0.78, fg, { maxW: w * 0.84 }));
};
/** WHEAT – DO NOT EAT (the emus ignore it), 900 x 560 */
export const wheatSign = (p: Pen) => {
  p.ol = 14;
  rect(p, 10, 10, 890, 550, "#3a2a20", 14);
  rect(p, 40, 40, 860, 520, "#fff3c4", 0);
  txt(p, "WHEAT", 450, 165, 170, "#7a4a12", { maxW: 760 });
  txt(p, "DO NOT EAT", 450, 380, 128, RED, { maxW: 760 });
  // a little wheat ear doodle in each corner
  for (const x of [95, 805]) for (let k = 0; k < 4; k++) p.ell(x, 110 + k * 22, 11, 16, "#d9a441", 4);
};
/** the scoreboard: ARMY 0 – EMUS n, 1300 x 380 */
export const scoreboard = (p: Pen, emus: number) => {
  p.ol = 12;
  rect(p, 10, 10, 1290, 370, "#3a2a20", 12);
  rect(p, 40, 40, 1260, 340, "#2f5a48", 0);
  txt(p, "ARMY", 205, 192, 104, "#f6efdc", { maxW: 290 });
  rect(p, 375, 100, 505, 280, "#f6efdc", 8); txt(p, "0", 440, 195, 130, "#2a2a2a");
  rect(p, 595, 175, 705, 205, "#f6efdc", 6);
  txt(p, "EMUS", 900, 192, 104, "#f6efdc", { maxW: 290 });
  rect(p, 1070, 100, 1200, 280, emus ? "#ffe9a8" : "#f6efdc", 8); txt(p, String(emus), 1135, 195, 130, emus ? RED : "#2a2a2a");
};
/** SANDWICHES WANTED / NO QUESTIONS ASKED poster, 600 x 800 */
export const wantedPoster = (p: Pen) => {
  p.ol = 10;
  rect(p, 20, 20, 580, 780, "#f3e6c4", 10);
  txt(p, "SANDWICHES", 300, 110, 92, "#3a2a20", { maxW: 520 });
  txt(p, "WANTED", 300, 215, 110, RED, { maxW: 520 });
  sandwichAt(p, 300, 430, 1.25);
  txt(p, "NO QUESTIONS", 300, 630, 66, "#3a2a20", { maxW: 500 });
  txt(p, "ASKED", 300, 710, 66, "#3a2a20", { maxW: 500 });
};

// ---------------- the cast ----------------
export const OFFICER: Outfit = { jacket: "#a3905e", pants: "#8a7a50", boots: "#5a3b2a", hat: "slouch", moustache: "#5a3b2a", build: "stout", skin: "#f0c49c", buttons: "#e8c45a", belt: "#6b4a30" };
export const GUNNER: Outfit = { jacket: "#9a8a5a", pants: "#7f7048", boots: "#5a3b2a", hat: "slouch", skin: "#f2c6a0", buttons: "#d9c99a", belt: "#6b4a30" };
export const SOLDIER: Outfit = { jacket: "#9c8c5c", pants: "#7f7048", boots: "#5a3b2a", hat: "slouch", skin: "#d9a77a", buttons: "#d9c99a", belt: "#6b4a30", moustache: "#2a1d18" };
export const FARMER: Outfit = { jacket: "#5a7fb0", pants: "#6b5a40", boots: "#5a3b2a", hat: "bush", skin: "#e8b48a", buttons: "#efe8d6" };
/** angry: the face flushes red */
export const red = (o: Outfit): Outfit => ({ ...o, skin: "#e2735e" });

// ---------------- emus ----------------
export type EmuExpr = "happy" | "smug" | "shock" | "sly" | "proud" | "chew";
export type EmuOpts = {
  /** 0..1 runs the legs (run) or the march step (march) */
  phase: number;
  gait?: "stand" | "run" | "march";
  expr?: EmuExpr;
  /** 0 = head up, 1 = beak on the ground (pecking) */
  peck?: number;
  hat?: boolean; medals?: boolean; sandwich?: boolean;
  /** medal banner text (default BIRD WAR VETERAN) */
  banner?: string;
  /** wing flap 0..1 (cheering) */
  flap?: number;
  /** blink 0..1 */
  blink?: number;
  light?: number;
};
const FEATH = "#6e5c4a", FEATH_SH = "#4a3d33", FEATH_HI = "#8a7660", NECK = "#86a0c2", NECK_SH = "#5f7898", BEAK = "#d9b98a", LEG = "#8d8d96", LEG_SH = "#6a6a74";
const HATC = "#8c7a52";
/** a cartoon emu in the 600 x 1000 people canvas, side view facing +x, toes on y = 975 */
export const emu = (p: Pen, o: EmuOpts) => {
  const ph = o.phase * Math.PI * 2, gait = o.gait ?? "stand", ol = 9;
  const run = gait === "run", march = gait === "march";
  const bob = run ? 22 * Math.abs(Math.sin(ph)) : march ? 8 * Math.abs(Math.sin(ph)) : 0;
  const bx = 270, by = 575 - bob;
  p.ol = ol;
  // legs: hip under the body, backward-bending ankle, three toes forward
  const leg = (hx: number, a: number, col: string, lift: number) => {
    const hip: P2 = [hx, by + 95], foot: P2 = [hx + 230 * Math.sin(a) * 0.55, 968 - lift];
    const knee: P2 = [(hip[0] + foot[0]) / 2 - 34 - 10 * Math.cos(a), (hip[1] + foot[1]) / 2 - 10];
    p.line([hip, knee, foot], col, 26);
    for (const d of [-0.35, 0, 0.35]) p.line([foot, [foot[0] + 48 * Math.cos(d), foot[1] + 10 + 14 * Math.sin(d)]], col, 12);
  };
  const swing = run ? 0.75 : march ? 0.5 : 0;
  const liftA = run ? 70 * Math.max(0, Math.sin(ph)) : march ? 90 * Math.max(0, Math.sin(ph)) : 0;
  const liftB = run ? 70 * Math.max(0, -Math.sin(ph)) : march ? 90 * Math.max(0, -Math.sin(ph)) : 0;
  leg(bx + 10, march ? 0.3 * Math.max(0, -Math.sin(ph)) : -swing * Math.sin(ph), LEG_SH, liftB);
  // tail fluff + body: a shaggy feather mound, fringe along the bottom and back
  const body: P2[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const fringe = sa > -0.2 || ca < -0.4 ? 14 * (i % 2 ? 1 : -0.4) : 0;
    const rx = 190 + fringe, ry = (sa < 0 ? 150 : 132) + fringe * 0.8;
    body.push([bx + rx * ca - (ca < 0 && sa > -0.3 ? 30 * (-ca) : 0), by + ry * sa - (ca > 0 ? 40 * ca * (sa < 0 ? 1 : 0.3) : 0)]);
  }
  p.gradFill(body, FEATH, FEATH_SH, o.light ?? -Math.PI / 2, 0.4);
  p.clip(body, () => {
    for (let k = 0; k < 16; k++) { // feather strokes
      const x = bx - 150 + rnd(k, 1) * 300, y = by - 90 + rnd(k, 2) * 180;
      p.stroke([[x, y], [x - 26, y + 34]], 5, k % 2 ? FEATH_HI : FEATH_SH);
    }
  });
  p.poly(body, null, ol);
  // the stubby wing (flaps when cheering)
  const fl = o.flap ?? 0;
  p.ell(bx + 30, by - 10 - 40 * fl, 70, 38, FEATH_SH, ol, 0, 360, -20 - 50 * fl);
  // medals and the BIRD WAR VETERAN banner on the breast
  if (o.medals) {
    for (let k = 0; k < 3; k++) {
      const mx = bx + 105 + k * 34, my = by - 70 + k * 8;
      rect(p, mx - 13, my - 40, mx + 13, my, ["#c8323a", "#2a4fa0", "#3f9a5a"][k], 4);
      p.ell(mx, my + 18, 19, 19, "#f2c65a", 5);
      p.ell(mx, my + 18, 9, 9, "#d9a441", 0);
    }
    const ribbon: P2[] = [[bx - 10, by + 30], [bx + 210, by + 4], [bx + 214, by + 62], [bx - 6, by + 88]];
    p.poly(ribbon, "#f6efdc", 6);
    txt(p, o.banner ?? "BIRD WAR VETERAN", bx + 102, by + 46, o.banner ? 46 : 30, RED, { rot: -0.12, maxW: 205 });
  }
  // near leg in front of the body
  leg(bx + 40, march ? 0.3 * Math.max(0, Math.sin(ph)) : swing * Math.sin(ph), LEG, liftA);
  // neck: up to the head, or bent down to peck
  const k = Math.max(0, Math.min(1, o.peck ?? 0));
  const base: P2 = [bx + 150, by - 70];
  const hU: P2 = [bx + 205, 170 - bob * 0.5], hD: P2 = [bx + 310, 900];
  const H: P2 = [hU[0] + (hD[0] - hU[0]) * k, hU[1] + (hD[1] - hU[1]) * k];
  const C: P2 = [base[0] + 40 + 120 * k, base[1] - 200 * (1 - k) - 60 * k];
  const neck: P2[] = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, a = (1 - t) ** 2, b2 = 2 * t * (1 - t), c = t * t; neck.push([a * base[0] + b2 * C[0] + c * H[0], a * base[1] + b2 * C[1] + c * H[1]]); }
  p.line(neck, NECK, 46);
  p.line(neck.slice(0, 5), FEATH_SH, 52); // feathers creep up the lower neck
  // head
  const e = o.expr ?? "happy", tilt = e === "proud" ? -0.25 : e === "smug" || e === "chew" ? -0.12 : 0;
  const g = p.g;
  g.save(); g.translate(H[0], H[1]); g.rotate(tilt + k * 0.9);
  const hx = 0, hy = 0;
  p.ell(hx, hy, 54, 46, NECK, ol);
  p.clip([[-60, -60], [60, -60], [60, -8], [-60, -2]], () => p.ell(hx - 6, hy - 10, 54, 40, FEATH_SH, 0)); // dark crown feathers
  for (let i = 0; i < 4; i++) p.stroke([[hx - 30 + i * 14, hy - 40], [hx - 38 + i * 14, hy - 62]], 6, FEATH_SH);
  const open = e === "shock" ? 1 : 0;
  // beak (pointing +x); open = shocked
  p.poly([[hx + 34, hy - 8], [hx + 112, hy + 4 - 6 * open], [hx + 36, hy + 12]], BEAK, 7);
  if (open) p.poly([[hx + 36, hy + 14], [hx + 100, hy + 32], [hx + 34, hy + 26]], BEAK, 7);
  else p.stroke([[hx + 40, hy + 6], [hx + 96, hy + 6]], 4);
  if (o.sandwich || e === "chew") sandwichAt(p, hx + 104, hy + 18, 0.45, -0.3);
  // eye + brow
  const ex = hx + 10, ey = hy - 10, bl = o.blink ?? 0;
  if (e === "shock") { p.ell(ex, ey, 20, 24, "#ffffff", 6); p.dot(ex + 4, ey, 7); p.stroke([[ex - 22, ey - 40], [ex + 18, ey - 46]], 6); }
  else if (e === "happy" || e === "proud") p.arc(ex, ey + 6, 15, 12, 200, 340, 7);
  else if (bl > 0.6) p.stroke([[ex - 15, ey + 2], [ex + 15, ey + 2]], 6);
  else {
    p.ell(ex, ey, 17, 19, "#fff6e8", 6); p.ell(ex + 4, ey + 2, 10, 11, "#c8782a", 0); p.dot(ex + 5, ey + 2, 5);
    if (e === "smug" || e === "chew") { p.poly([[ex - 20, ey - 22], [ex + 20, ey - 22], [ex + 20, ey - 2], [ex - 20, ey - 6]], NECK, 0); p.stroke([[ex - 19, ey - 4], [ex + 19, ey - 1]], 6); p.stroke([[ex - 16, ey - 34], [ex + 18, ey - 40]], 6); }
    else if (e === "sly") { p.poly([[ex - 20, ey - 22], [ex + 20, ey - 22], [ex + 20, ey], [ex - 20, ey]], NECK, 0); p.stroke([[ex - 19, ey], [ex + 19, ey - 3]], 6); }
  }
  // the army slouch hat on top (left brim pinned up at the back of the head)
  if (o.hat) {
    p.ell(hx - 4, hy - 40, 78, 13, "#7a6a46", 7);
    const crown: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = Math.PI * (i / 12); crown.push([hx - 4 - 46 * Math.cos(t), hy - 44 - 46 * Math.sin(t) ** 0.7]); }
    p.poly(crown, HATC, 7);
    p.band([[hx - 52, hy - 52], [hx + 44, hy - 52]], "#d9c99a", 11, 1);
    p.poly([[hx - 78, hy - 42], [hx - 60, hy - 96], [hx - 40, hy - 86], [hx - 48, hy - 44]], "#7a6a46", 7);
    p.ell(hx - 58, hy - 70, 8, 8, "#d9b44a", 3);
  }
  g.restore();
};
/** draw an emu anywhere on a diagram canvas: (x, y) = toes, s = scale, flip = face left */
export const emuAt = (p: Pen, x: number, y: number, s: number, o: EmuOpts, flip = false) => {
  const g = p.g;
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.translate(-300, -975); emu(p, o); g.restore();
};

// ---------------- props ----------------
/** the Lewis gun, side view, muzzle +x, 700 x 260 (on its bipod) */
export const lewisGun = (p: Pen, jam = 0) => {
  p.ol = 8;
  p.line([[505, 158], [470, 245]], "#3a3d47", 10); p.line([[515, 158], [565, 245]], "#3a3d47", 10); // bipod
  p.poly([[40, 118], [210, 128], [210, 158], [70, 184], [40, 176]], "#8a5a34", 8); // stock
  p.poly([[175, 150], [205, 150], [196, 210], [168, 206]], "#6b4a30", 7); // grip
  rect(p, 200, 104, 560, 162, "#3d4046", 8); // the fat cooling shroud
  for (let x = 230; x < 550; x += 26) p.stroke([[x, 110], [x, 156]], 4, "#5a5e66");
  rect(p, 560, 122, 650, 142, "#2f3238", 7); // barrel
  p.poly([[650, 116], [680, 112], [680, 152], [650, 148]], "#2f3238", 7);
  p.ell(300, 92, 92, 20, "#4a4e56", 8); // the pan magazine
  p.ell(300, 86, 92, 20, "#5f646d", 8);
  p.ell(300, 86, 20, 6, "#3d4046", 0);
  if (jam > 0) for (let i = 0; i < 3; i++) { const u = (jam + i / 3) % 1; p.ell(600 + 30 * i, 80 - 70 * u, 20 + 18 * u, 16 + 12 * u, `rgba(235,235,235,${(0.9 * (1 - u)).toFixed(3)})`, 0); }
};
/** a triangle sandwich (crust up), centred at x, y; s = scale (1 = 160 wide) */
export const sandwichAt = (p: Pen, x: number, y: number, s = 1, rot = 0) => {
  const g = p.g;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  p.ol = 7;
  p.poly([[-80, 40], [80, 40], [0, -70]], "#d9a35a", 7);   // back slice crust
  p.poly([[-72, 34], [72, 34], [0, -60]], "#f6e6bf", 0);
  const wav: P2[] = []; for (let i = 0; i <= 10; i++) wav.push([-84 + i * 16.8, 44 + (i % 2 ? 9 : -2)]);
  p.line(wav, "#6cbf4a", 12);                                  // lettuce
  rect(p, -76, 50, 76, 60, "#e04a3a", 5);                      // tomato
  rect(p, -80, 60, 80, 68, "#f5c32a", 5);                      // cheese
  p.poly([[-82, 68], [82, 68], [70, 92], [-70, 92]], "#e8c88e", 7); // bottom slice
  g.restore();
};
export const sandwich = (p: Pen) => sandwichAt(p, 150, 115, 1.4);
/** the 20,000-sandwich mountain, 900 x 700 */
export const sandwichPile = (p: Pen) => {
  p.ol = 8;
  p.poly([[20, 690], [300, 260], [450, 120], [600, 260], [880, 690]], "#e8c88e", 9);
  for (let i = 0; i < 70; i++) {
    const v = rnd(i, 2) ** 0.8, w = 400 * (0.15 + v), x = 450 + (rnd(i, 1) - 0.5) * 2 * w, y = 160 + v * 520;
    sandwichAt(p, x, y, 0.42 + 0.12 * rnd(i, 3), (rnd(i, 4) - 0.5) * 0.8);
  }
  p.line([[450, 125], [450, -0 + 20]], "#6b4a30", 10);
  rect(p, 450, 20, 640, 90, "#fff3c4", 6);
  txt(p, "20,000", 545, 57, 46, RED, { maxW: 170 });
};
/** an empty plate with crumbs, flat insert, 500 x 340 */
export const crumbs = (p: Pen) => {
  p.ol = 7;
  p.ell(250, 170, 210, 120, "#f4f1ea", 8);
  p.ell(250, 170, 160, 88, "#e6e1d6", 0);
  for (let i = 0; i < 26; i++) p.ell(110 + rnd(i, 1) * 280, 100 + rnd(i, 2) * 140, 5 + 6 * rnd(i, 3), 4 + 5 * rnd(i, 4), "#d9a35a", 2);
};

// ---------------- the analogy board (1080 x 1500): swatting flies with a frying pan ----------------
/** t = seconds into the scene: the pan swings, the fly cloud splits into little groups and zips off untouched */
export const panBoard = (p: Pen, t: number) => {
  const g = p.g;
  p.ol = 10;
  g.fillStyle = "#cfe7f5"; g.fillRect(0, 0, 1080, 1500);
  g.fillStyle = "#9fd07a"; g.fillRect(0, 1180, 1080, 320);
  p.stroke([[0, 1180], [1080, 1180]], 10);
  // the cartoon guy (bottom left): bean head, angry face, stick body
  const sw = Math.sin(Math.min(1, t / 0.5) * Math.PI * 0.95 + (t > 0.5 ? (t - 0.5) * 9 : 0)) * 0.9;
  const hx = 300, hy = 820;
  p.line([[hx, hy + 110], [hx, hy + 330]], "#3f6fb5", 46);
  p.line([[hx - 10, hy + 330], [hx - 60, hy + 470]], "#3b3f52", 34); p.line([[hx + 10, hy + 330], [hx + 60, hy + 470]], "#3b3f52", 34);
  p.ell(hx, hy, 95, 105, "#f2c6a0", 9);
  p.stroke([[hx - 52, hy - 30], [hx - 12, hy - 14]], 9); p.stroke([[hx + 52, hy - 30], [hx + 12, hy - 14]], 9);
  p.dot(hx - 30, hy + 4, 10); p.dot(hx + 30, hy + 4, 10);
  p.arc(hx, hy + 62, 30, 14, 200, 340, 9);
  // the arm and the giant frying pan, swinging up at the cloud
  const sx = hx + 30, sy = hy + 160, a = -1.2 + sw * 1.6;
  const ax = sx + 220 * Math.cos(a), ay = sy + 220 * Math.sin(a);
  p.line([[sx, sy], [ax, ay]], "#3f6fb5", 30);
  const px = ax + 210 * Math.cos(a), py = ay + 210 * Math.sin(a);
  p.line([[ax, ay], [px, py]], "#3a2a20", 30);
  p.ell(px + 120 * Math.cos(a), py + 120 * Math.sin(a), 135, 125, "#3d4046", 12, 0, 360, (a * 180) / Math.PI);
  p.ell(px + 120 * Math.cos(a), py + 120 * Math.sin(a), 100, 92, "#5f646d", 0, 0, 360, (a * 180) / Math.PI);
  txt(p, "MACHINE GUN", px + 120 * Math.cos(a), py + 120 * Math.sin(a), 32, "#ffffff", { rot: a + Math.PI / 2, maxW: 170 });
  // the fly cloud: one ball that splits into groups and zips away
  const split = Math.max(0, Math.min(1, (t - 0.35) / 0.8));
  const C: P2 = [700, 420];
  for (let i = 0; i < 36; i++) {
    const grp = i % 6, ga = (grp / 6) * Math.PI * 2 + 0.4, d = 40 + 70 * rnd(i, 1);
    const ox = C[0] + Math.cos(ga) * (420 * split) + Math.cos(i * 2.3 + t * 9) * d * 0.6;
    const oy = C[1] + Math.sin(ga) * (330 * split) + Math.sin(i * 1.7 + t * 11) * d * 0.6;
    p.ell(ox - 8, oy - 9, 9, 6, "rgba(255,255,255,0.85)", 3, 0, 360, -30);
    p.ell(ox + 8, oy - 9, 9, 6, "rgba(255,255,255,0.85)", 3, 0, 360, 30);
    p.ell(ox, oy, 8, 7, "#2a2a2a", 0);
  }
  txt(p, "EMUS", C[0] + 10, C[1] - 120 - 200 * split, 64, "#2a2a2a", { stroke: "#ffffff", sw: 12 });
  if (t > 0.7) txt(p, "WHIFF!", 640, 700, 120, RED, { stroke: INK, sw: 16, rot: -0.15 });
};
