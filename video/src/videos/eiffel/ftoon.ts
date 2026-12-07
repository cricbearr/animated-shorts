// Our own 2D drawings for "The Man Who Sold the Eiffel Tower" (Canvas2D through the Pen API): the cast's outfits, emotion
// effect cards, props (handshake, deed, fish hook, fish, money bags, suitcase of cash, envelopes, the OFFICIAL card, the
// rubbing fingers, the newspaper, the tips jar) and every in-world text gag: "SOLD!", "FOR SALE", "TOWER FOR SALE –
// SCRAP ONLY", "7,300 TONS OF IRON", "SECRET MEETING", "SEALED BIDS", "PARIS 1925", "TO VIENNA", "POLICE", "CAFE",
// "NOTHING HAPPENED TODAY", plus the bribe diagram board. Kept from the rat-tails template: txt, wallSign, the FX cards.
import { Pen, INK, Outfit, mix } from "./toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const PAPER = "#f6efdc", PAPER_SH = "#e4d8bb", RED = "#c8323a", GREEN = "#2f8a4a", BLUE_INK = "#26408a";
const FONT = `"Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif`;
const HAND = `"Marker Felt", "Comic Sans MS", "Chalkboard SE", "Bradley Hand", cursive`;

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
/** a few hand-written squiggles standing for a line of writing */
const scribble = (p: Pen, x0: number, x1: number, y: number, seed: number, col = "#5a5048", w = 3) => {
  const pts: P2[] = [];
  for (let x = x0; x <= x1; x += 9) pts.push([x, y + 6 * Math.sin(x * 0.21 + seed) + 3 * (rnd(seed, x) - 0.5)]);
  p.stroke(pts, w, col);
};

// ---------------- emotion FX (unlit cards) ----------------
/** sweat drop on a 200 x 300 canvas; t 0..1 slides it down */
export const fxSweat = (p: Pen, t: number) => {
  const y = 90 + 120 * t, s = 1 - 0.3 * t;
  p.poly([[100, y - 70 * s], [100 + 42 * s, y + 10 * s], [100 + 30 * s, y + 42 * s], [100 - 30 * s, y + 42 * s], [100 - 42 * s, y + 10 * s]].map(([x, yy], i) =>
    i === 0 ? [x, yy] as P2 : [x, yy] as P2), "#8fd3ff", 9);
  p.ell(100 - 10 * s, y + 18 * s, 9 * s, 13 * s, "#e8f8ff", 0);
};
/** tear streams on a 400 x 300 canvas (both eyes, falling) */
export const fxTears = (p: Pen, t: number) => {
  for (const side of [-1, 1]) {
    const x = 200 + side * 105;
    p.line([[x, 30], [x + side * 8, 120 + 30 * Math.sin(t * 12)], [x + side * 4, 260]], "#8fd3ff", 26);
    p.ell(x + side * 4, 270 - 20 * ((t * 3) % 1), 18, 22, "#8fd3ff", 7);
  }
};
/** shock lines radiating around a head on a 500 x 500 canvas */
export const fxShock = (p: Pen, t: number) => {
  const r0 = 150 + 18 * Math.sin(t * 25), r1 = r0 + 70;
  for (let i = 0; i < 9; i++) {
    const a = rad(-160 + i * 17.5);
    p.line([[250 + r0 * Math.cos(a), 300 + r0 * Math.sin(a)], [250 + r1 * Math.cos(a), 300 + r1 * Math.sin(a)]], "#ffffff", 12);
  }
};
/** question mark on a 240 x 300 canvas */
export const fxQuestion = (p: Pen, t: number) => txt(p, "?", 120, 160 - 8 * Math.sin(t * 8), 230, "#ffd84a", { stroke: INK, sw: 22, rot: 0.12 * Math.sin(t * 6) });
/** sparkle: two 4-point stars on a 300 x 300 canvas */
export const fxSparkle = (p: Pen, t: number) => {
  const star = (cx: number, cy: number, r: number) => {
    const pts: P2[] = [];
    for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.28 : r, a = rad(k * 45 - 90); pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    p.poly(pts, "#fff6b8", 7);
  };
  const s = 0.6 + 0.4 * Math.abs(Math.sin(t * 7));
  star(130, 150, 110 * s); star(235, 70, 50 * (1.6 - s));
};
/** anger mark (four curved ticks) on a 260 x 260 canvas */
export const fxAnger = (p: Pen, t: number) => {
  const s = 1 + 0.12 * Math.sin(t * 20);
  for (let i = 0; i < 4; i++) {
    const a = rad(45 + i * 90), cx = 130 + 46 * s * Math.cos(a), cy = 130 + 46 * s * Math.sin(a);
    p.arc(cx, cy, 34 * s, 34 * s, i * 90 + 135, i * 90 + 225, 20, INK);
    p.arc(cx, cy, 34 * s, 34 * s, i * 90 + 135, i * 90 + 225, 11, "#e2403a");
  }
};
/** steam puff from the head on a 300 x 300 canvas */
export const fxSteam = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1, r = 30 + 40 * u;
    p.ell(150 + (i - 1) * 55 * (1 + u), 250 - 190 * u, r, r * 0.8, `rgba(250,250,250,${(0.95 * (1 - u)).toFixed(3)})`, 0);
  }
};

// ---------------- signs ----------------
export const placard = (p: Pen, word1: string, word2: string, col = "#fff3c4") => {
  p.ol = 9;
  rect(p, 20, 20, 500, 380, col);
  txt(p, word1, 260, 140, 92, "#2a2a2a", { maxW: 440 });
  txt(p, word2, 260, 270, 104, RED, { maxW: 440 });
};
/** a hand-painted wall sign (board + lettering), any size; text lines top to bottom */
export const wallSign = (p: Pen, w: number, h: number, lines: string[], bg: string, fg: string, edge = "#3a2a20") => {
  p.ol = Math.max(6, h * 0.04);
  rect(p, 8, 8, w - 8, h - 8, edge, p.ol);
  rect(p, 8 + h * 0.07, 8 + h * 0.07, w - 8 - h * 0.07, h - 8 - h * 0.07, bg, 0);
  const n = lines.length, lh = (h * 0.72) / n;
  lines.forEach((s, i) => txt(p, s, w / 2, h * 0.14 + lh * (i + 0.5), lh * 0.78, fg, { maxW: w * 0.84 }));
};

// ---------------- the cast ----------------
export const OFFICIAL: Outfit = { jacket: "#f4f1ea", pants: "#ece6d6", boots: "#6b4a30", hat: "topee", moustache: "#7a5232", build: "stout", skin: "#f2c6a0", buttons: "#e8c45a" };
/** angry: the face flushes red */
export const red = (o: Outfit): Outfit => ({ ...o, skin: "#e2735e" });
/** pale: the colour drains out of the face */
export const pale = (o: Outfit): Outfit => ({ ...o, skin: "#e6e2d2" });
export const CLERK: Outfit = { jacket: "#3f5f8a", pants: "#2f3446", boots: INK, hat: "hair", hair: "#1d1614", skin: "#d9a77a", buttons: "#efe8d6" };
export const LADY: Outfit = { jacket: "#f4d6de", pants: "#3b3f52", boots: "#7a4f33", hat: "bighat", bun: "#7a4f33", dress: "#c25a7a", skin: "#f2d0b0" };
export const FIREMAN: Outfit = { jacket: "#c8323a", pants: "#2b2433", boots: INK, hat: "fireman", moustache: "#3a2a22", build: "stout", skin: "#e8b48a", belt: "#2b2433", buttons: "#e8c45a" };
const SKN = ["#d9a77a", "#c99067", "#b9825a", "#e0b48c", "#a86e48", "#f2c6a0"];
/** townsfolk and rat hunters: tunics and caps in muted period colours */
export const folk = (v: number): Outfit => {
  const top = ["#e9dcc0", "#8fa8c2", "#c9b48a", "#9cbf8a", "#d9c9a5", "#b5c9e6", "#c98a6a"];
  const skin = SKN[v % SKN.length];
  if (v % 4 === 1) return { jacket: mix(["#c25a7a", "#5a8fc2", "#3f9a7a", "#d9a441"][v % 4], "#ffffff", 0.25), pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#1d1614", bun: "#1d1614", dress: ["#8c4fa8", "#5a8fc2", "#3f9a7a", "#c25a7a"][v % 4], skin };
  const o: Outfit = { jacket: top[v % 7], pants: v % 2 ? "#5a4a3a" : "#3b3f52", boots: "#5a3b2a", hat: v % 3 === 0 ? "cap" : "hair", cap: ["#5a4a3a", "#3a3d47", "#8a6a4a"][v % 3], hair: v % 5 === 0 ? "#8a8580" : "#1d1614", skin };
  return v % 2 ? { ...o, moustache: o.hair } : o;
};

// ---------------- rats ----------------
export type RatExpr = "happy" | "shock" | "sly" | "worried";
export type RatOpts = { tail: boolean; phase: number; expr?: RatExpr; sit?: boolean; look?: boolean; light?: number };
const FUR = "#8d7f78", FUR_SH = "#6a5d58", BELLY = "#dccdc3", PINK = "#f0a0a8";
/** a cartoon rat in the 600 x 1000 people canvas, side view facing +x, feet on y = 975. phase 0..1 runs the legs;
 *  `look` turns the head back toward its own behind (the "where's my tail?" take) */
export const rat = (p: Pen, o: RatOpts) => {
  const ph = o.phase * Math.PI * 2, run = !o.sit, bob = run ? 14 * Math.abs(Math.sin(ph)) : 0;
  const cx = 330, cy = 870 - bob, ol = 9;
  p.ol = ol;
  // tail (behind everything): a long pink S-curve that whips with the run; or a tiny stub with a tuft
  if (o.tail) {
    const pts: P2[] = [];
    for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push([cx - 150 - 175 * t, cy + 10 - 90 * Math.sin(t * 2.6 + 0.3) * (0.6 + 0.4 * Math.sin(ph + t * 3)) + 40 * t]); }
    p.line(pts, PINK, 20);
  } else {
    p.ell(cx - 172, cy - 4, 24, 20, PINK, ol);
    p.stroke([[cx - 194, cy - 14], [cx - 214, cy - 30]], 6); p.stroke([[cx - 196, cy - 2], [cx - 222, cy - 4]], 6); p.stroke([[cx - 194, cy + 10], [cx - 214, cy + 22]], 6);
  }
  // far legs
  const leg = (x: number, a: number, col: string) => { const sx = run ? 26 * Math.sin(a) : 0; p.ell(x + sx, 946, 30, 18, col, ol); };
  leg(cx - 90, ph + Math.PI, FUR_SH); leg(cx + 95, ph, FUR_SH);
  // body
  const body: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; body.push([cx - 10 + 170 * Math.cos(a), cy - 30 + 100 * Math.sin(a) * (Math.sin(a) < 0 ? 1.05 : 0.9)]); }
  p.gradFill(body, FUR, FUR_SH, o.light ?? -Math.PI / 2, 0.35);
  p.clip(body, () => p.ell(cx + 20, cy + 40, 150, 60, BELLY, 0));
  p.poly(body, null, ol);
  // near legs
  leg(cx - 60, ph, FUR); leg(cx + 125, ph + Math.PI, FUR);
  // head: round skull + pointed snout; `look`: the head stays over the front shoulder but turns to look back along the body
  const back = !!o.look, hx = back ? cx + 100 : cx + 135, hy = back ? cy - 128 : cy - 95, s = back ? -1 : 1;
  const head: P2[] = [];
  for (let i = 0; i <= 30; i++) { const a = (i / 30) * Math.PI * 2; head.push([hx + 80 * Math.cos(a), hy + 70 * Math.sin(a)]); }
  const snout: P2[] = [[hx + s * 40, hy - 45], [hx + s * 112, hy + 8], [hx + s * 40, hy + 55]];
  p.ell(hx - s * 25, hy - 75, 46, 50, FUR, ol); p.ell(hx - s * 25, hy - 72, 28, 32, PINK, 0); // ear
  p.poly(snout, FUR, ol); p.poly(head, FUR, ol);
  p.clip(head, () => p.ell(hx + s * 30, hy + 30, 60, 30, BELLY, 0));
  p.ell(hx + s * 110, hy + 6, 15, 13, PINK, 6); // nose
  for (const dy of [-10, 6, 20]) p.stroke([[hx + s * 92, hy + 10], [hx + s * 140, hy + dy * 1.8]], 3);
  // face
  const ex = hx + s * 42, ey = hy - 12, e = o.expr ?? "happy";
  if (e === "shock") { p.ell(ex, ey, 22, 26, "#ffffff", 6); p.dot(ex + s * 4, ey, 8); }
  else if (e === "sly") { p.dot(ex, ey + 2, 9); p.stroke([[ex - 16, ey - 8], [ex + 16, ey - 4]], 6); }
  else if (e === "worried") { p.dot(ex, ey, 10); p.stroke([[ex - 14 * s, ey - 26], [ex + 12 * s, ey - 18]], 6); }
  else p.arc(ex, ey + 6, 13, 10, 200, 340, 7);
  if (e === "shock") p.ell(hx + s * 70, hy + 40, 11, 14, "#5a2a2a", 5);
  else p.arc(hx + s * 75, hy + 26, 20, 12, 20, 160, 6);
  // front paw (always at the front of the body)
  p.ell(back ? cx + 125 : hx + s * 10, cy + 20 - (run ? 12 * Math.sin(ph) : 0), 22, 18, FUR, ol);
};
/** draw a rat anywhere on a diagram canvas: (x, y) = feet, s = scale, flip = face left */
export const ratAt = (p: Pen, x: number, y: number, s: number, o: RatOpts, flip = false) => {
  const g = p.g;
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.translate(-320, -975); rat(p, o); g.restore();
};

// ---------------- props ----------------
/** a one-cent coin, 300 x 300 */
export const coin = (p: Pen, spin = 0) => {
  const k = Math.max(0.15, Math.abs(Math.cos(spin)));
  p.ol = 10;
  p.ell(150, 150, 120 * k, 120, "#d9a441", 10);
  p.ell(150, 150, 96 * k, 96, "#f2c65a", 5);
  if (k > 0.6) txt(p, "1¢", 150, 156, 110, "#8a5a20", { maxW: 170 * k });
};
const tailCurve = (p: Pen, x0: number, y0: number, len: number, a: number, wig: number, w = 13) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, x = len * t, y = wig * Math.sin(t * 5 + a * 3); pts.push([x0 + x * Math.cos(a) - y * Math.sin(a), y0 + x * Math.sin(a) + y * Math.cos(a)]); }
  p.line(pts, PINK, w * (1 - 0.0), true);
};
/** a fistful of tails, 300 x 300 (knot at the bottom centre) */
export const tailBunch = (p: Pen, wig = 0) => {
  p.ol = 6;
  for (let i = 0; i < 6; i++) tailCurve(p, 150, 230, 170 + 20 * (i % 3), -Math.PI / 2 + (i - 2.5) * 0.28, 16 + 8 * Math.sin(wig + i), 11);
  p.ell(150, 238, 34, 26, "#f2c6a0", 6);
};
/** a tin bucket of tails, 400 x 400; k = how full */
export const bucket = (p: Pen, k = 1) => {
  p.ol = 9;
  p.poly([[70, 140], [330, 140], [300, 380], [100, 380]], "#8fa8b8", 9);
  p.stroke([[86, 260], [316, 260]], 6, "#6f8898");
  p.arc(200, 140, 150, 110, 180, 360, 8);
  const n = Math.round(10 * k);
  for (let i = 0; i < n; i++) tailCurve(p, 110 + (i * 23) % 180, 150, 90 + (i * 37) % 70, -Math.PI / 2 + ((i * 53) % 9 - 4) * 0.14, 14, 10);
  p.ell(200, 142, 130, 22, "#5a6f7a", 6);
};
/** the growing pile of tails on the desk, 800 x 500; k 0..1 */
export const tailPile = (p: Pen, k: number) => {
  p.ol = 7;
  const h = 120 + 330 * k, w = 220 + 160 * k;
  p.poly([[400 - w, 490], [400 - w * 0.6, 490 - h * 0.7], [400, 490 - h], [400 + w * 0.6, 490 - h * 0.7], [400 + w, 490]], "#e88a92", 7);
  for (let i = 0; i < 26 + 30 * k; i++) {
    const u = rnd(i, 1), v = rnd(i, 2), x = 400 + (u - 0.5) * 1.6 * w * (1 - v * 0.6), y = 488 - v * h * 0.95;
    tailCurve(p, x, y, 60 + 40 * rnd(i, 3), rnd(i, 4) * Math.PI * 2, 10, 8);
  }
};
/** the official's big ribbon scissors, 400 x 260 */
export const scissors = (p: Pen, open = 0.4) => {
  p.ol = 8;
  for (const s of [-1, 1]) {
    p.g.save(); p.g.translate(200, 130); p.g.rotate(s * open * 0.5);
    p.poly([[0, -10], [190, -4], [190, 4], [0, 10]], "#cfd6dc", 8);
    p.ell(-70, 0, 48, 34, null, 16); p.ell(-70, 0, 48, 34, null, 0);
    p.g.restore();
  }
  p.dot(200, 130, 8, "#e8c45a");
};
/** fire-hose nozzle spraying to the LEFT, 500 x 200 (hose comes in from the right) */
export const hose = (p: Pen, t: number) => {
  p.ol = 8;
  p.poly([[480, 80], [310, 70], [310, 130], [480, 120]], "#b5541c", 8);
  p.poly([[310, 82], [250, 90], [250, 110], [310, 118]], "#e3a92e", 8);
  for (let i = 0; i < 5; i++) { const u = (t * 2 + i / 5) % 1; p.ell(230 - 210 * u, 100 + 30 * u * u, 18 + 14 * u, 12 + 8 * u, "#8fd3ff", 4); }
};

// ---------------- effect cards ----------------
/** light bulb idea, 300 x 400 */
export const fxBulb = (p: Pen, t: number) => {
  const s = 1 + 0.06 * Math.sin(t * 14);
  for (let i = 0; i < 8; i++) { const a = rad(-180 + i * 25.7); p.line([[150 + 130 * s * Math.cos(a), 150 + 130 * s * Math.sin(a)], [150 + 170 * s * Math.cos(a), 150 + 170 * s * Math.sin(a)]], "#fff3b0", 10); }
  p.ell(150, 150, 95, 100, "#fff07a", 10);
  p.poly([[110, 240], [190, 240], [180, 300], [120, 300]], "#b8bcc4", 9);
  p.stroke([[118, 262], [182, 262]], 6); p.stroke([[120, 282], [180, 282]], 6);
  p.ell(120, 120, 22, 30, "#ffffff", 0);
};
/** stink lines (wavy green), 300 x 300 */
export const fxStink = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) {
    const pts: P2[] = [];
    for (let i = 0; i <= 12; i++) { const y = 280 - i * 22, x = 70 + k * 80 + 18 * Math.sin(i * 0.9 + t * 9 + k); pts.push([x, y]); }
    p.line(pts, "#9bd36a", 12);
  }
};
/** SNIP! burst with a pair of shears, 500 x 400 */
export const fxSnip = (p: Pen, t: number) => {
  const s = 0.8 + 0.25 * Math.min(1, t * 4);
  const pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const r = (i % 2 ? 120 : 190) * s, a = (i / 24) * Math.PI * 2; pts.push([250 + r * Math.cos(a) * 1.25, 200 + r * Math.sin(a)]); }
  p.poly(pts, "#fff3b0", 9);
  txt(p, "SNIP!", 250, 205, 110 * s, RED, { stroke: INK, sw: 16, rot: -0.12 });
};
/** "+1¢" pop, 260 x 160 */
export const fxCent = (p: Pen, t: number) => txt(p, "+1¢", 130, 90 - 20 * t, 110, "#f2c65a", { stroke: INK, sw: 16 });
/** a cartoon flame, 300 x 400, flickering with t */
export const fxFlame = (p: Pen, t: number) => {
  const f = (k: number) => Math.sin(t * 17 + k) * 14;
  p.ol = 9;
  p.poly([[60, 380], [40 + f(1), 250], [95 + f(2), 300], [110 + f(3), 120], [160 + f(4), 230], [190 + f(5), 40], [225 + f(6), 210], [250 + f(7), 150], [250, 380]], "#f5862a", 9);
  p.poly([[100, 380], [95 + f(2), 300], [140 + f(3), 300], [170 + f(5), 170], [200 + f(6), 290], [215, 380]], "#ffd84a", 0);
  p.ell(160, 360, 90, 26, "#7a4a2a", 7);
};
/** glowing eyes in the dark, 300 x 150 */
export const fxEyes = (p: Pen, t: number) => {
  const blink = t % 1 > 0.92 ? 0.2 : 1;
  for (const [x, y] of [[70, 60], [130, 64], [200, 90], [250, 88]]) p.ell(x, y, 16, 20 * blink, "#ffe45a", 0);
};
/** a newspaper held up, 520 x 400 */
export const newspaper = (p: Pen) => {
  p.ol = 8;
  rect(p, 20, 20, 500, 380, "#efe9da", 8);
  txt(p, "LE JOURNAL", 260, 62, 34, "#2a2a2a");
  p.stroke([[40, 88], [480, 88]], 4);
  txt(p, "PLAGUE?", 260, 160, 104, RED, { maxW: 440 });
  for (let i = 0; i < 6; i++) scribble(p, 50, i % 2 ? 250 : 470, 240 + i * 22, i);
  rect(p, 290, 225, 470, 350, "#c9c2b0", 5);
};
/** the PAID PER FIRE badge, 400 x 260 */
export const badge = (p: Pen) => {
  p.ol = 9;
  p.poly([[20, 40], [380, 40], [360, 200], [200, 250], [40, 200]], "#e3a92e", 9);
  txt(p, "PAID", 200, 100, 70, "#5a2a10");
  txt(p, "PER FIRE", 200, 170, 58, RED, { maxW: 300 });
};
/** TAILS WANTED poster, 600 x 800, with an optional BOUNTY CANCELLED stamp (k 0..1 slams it in) */
export const wantedPoster = (p: Pen, k = 0) => {
  p.ol = 10;
  rect(p, 20, 20, 580, 780, "#f3e6c4", 10);
  txt(p, "TAILS", 300, 120, 130, "#3a2a20", { maxW: 500 });
  txt(p, "WANTED", 300, 240, 110, RED, { maxW: 500 });
  tailCurve(p, 140, 430, 330, -0.25, 40, 26);
  txt(p, "1 CENT EACH", 300, 640, 70, "#3a2a20", { maxW: 500 });
  if (k > 0) {
    const s = 1 + 1.4 * (1 - Math.min(1, k)), g = p.g;
    g.save(); g.translate(300, 420); g.rotate(-0.32); g.scale(s, s); g.globalAlpha = Math.min(1, k * 1.5);
    p.poly([[-270, -110], [270, -110], [270, 110], [-270, 110]], null, 16);
    g.strokeStyle = RED; g.lineWidth = 12; g.strokeRect(-260, -100, 520, 200);
    txt(p, "BOUNTY", 0, -38, 92, RED); txt(p, "CANCELLED", 0, 52, 80, RED, { maxW: 480 });
    g.restore();
  }
};
/** RAT-FREE CITY IN: 3 DAYS, or ??? DAYS once it all goes wrong; 900 x 500 */
export const freeBoard = (p: Pen, broken: boolean) => {
  p.ol = 12;
  rect(p, 10, 10, 890, 490, "#3a2a20", 12);
  rect(p, 40, 40, 860, 460, "#2f5a48", 0);
  txt(p, "RAT-FREE CITY IN:", 450, 140, 84, "#f6efdc", { maxW: 780 });
  rect(p, 300, 220, 600, 420, "#f6efdc", 8);
  txt(p, broken ? "???" : "3", 450, 322, broken ? 130 : 170, broken ? RED : "#2a2a2a");
  txt(p, "DAYS", 735, 322, 70, "#f6efdc");
};

// ---------------- the two cutaway diagrams (1080 x 1500, drawn as cards) ----------------
/** the sewers as a rat highway under the street: rats racing in lanes, an EXIT: TOILETS sign up to a fancy house */
export const sewerDiagram = (p: Pen, t: number) => {
  const g = p.g;
  p.ol = 10;
  g.fillStyle = "#9fc7ee"; g.fillRect(0, 0, 1080, 420);
  // the fancy house on the street, cut open: a toilet upstairs
  rect(p, 560, 120, 1000, 420, "#efdcb8", 10);
  p.poly([[530, 130], [780, 20], [1030, 130]], "#c9775a", 10);
  rect(p, 640, 200, 760, 300, "#bfe0f2", 8); rect(p, 840, 200, 960, 300, "#bfe0f2", 8);
  p.ell(900, 392, 50, 20, "#ffffff", 8); rect(p, 870, 330, 930, 372, "#ffffff", 8); // toilet
  // street surface with cobbles
  rect(p, -10, 420, 1090, 470, "#b8ab98", 10);
  for (let x = 20; x < 1080; x += 60) p.ell(x, 445, 24, 12, "#a39584", 4);
  // earth
  g.fillStyle = "#8a6038"; g.fillRect(0, 470, 1080, 1030);
  for (let i = 0; i < 40; i++) p.ell(rnd(i, 7) * 1080, 500 + rnd(i, 8) * 980, 10 + 14 * rnd(i, 9), 7 + 8 * rnd(i, 9), "#7a5230", 0);
  // vertical pipe up to the toilet
  rect(p, 870, 400, 930, 760, "#b9c2c8", 10);
  // the big pipe: a highway with a dashed centre line
  rect(p, -20, 760, 1100, 1180, "#b9c2c8", 12);
  rect(p, -20, 800, 1100, 1140, "#4a4f5a", 0);
  for (let x = -100; x < 1180; x += 160) { const xx = x + ((t * 520) % 160); rect(p, xx, 962, xx + 80, 978, "#f2d24a", 0); }
  g.fillStyle = "#5f8fa8"; g.fillRect(-20, 1100, 1120, 40);
  // EXIT sign
  p.stroke([[780, 760], [780, 650]], 12, "#5a4a3a");
  rect(p, 610, 560, 960, 660, "#2f8a4a", 9);
  txt(p, "EXIT: TOILETS", 785, 612, 50, "#ffffff", { maxW: 320 });
  p.poly([[930, 612], [905, 595], [905, 629]], "#ffffff", 0);
  // racing rats in two lanes, plus speed lines; one turns up the exit pipe
  for (let i = 0; i < 7; i++) {
    const lane = i % 2, x = ((t * (360 + 60 * lane) + i * 230) % 1400) - 160, y = lane ? 1100 : 950;
    for (let k = 0; k < 3; k++) p.stroke([[x - 150 - 40 * k, y - 50 - 25 * k], [x - 80 - 40 * k, y - 50 - 25 * k]], 6, "#d9dde0");
    ratAt(p, x, y, 0.42, { tail: true, phase: (t * 3 + i * 0.3) % 1, expr: i % 3 ? "happy" : "sly" });
  }
  const up = (t * 0.8) % 1;
  ratAt(p, 900, 740 - 300 * up, 0.32, { tail: true, phase: (t * 4) % 1, expr: "happy" });
  txt(p, "RAT HIGHWAY", 300, 700, 64, "#f6efdc", { stroke: INK, sw: 12 });
};
/** one live rat -> babies -> every baby grows a new one-cent tail. kb: babies popping 0..1, kt: tails growing 0..1 */
export const babyDiagram = (p: Pen, t: number, kb: number, kt: number) => {
  const g = p.g;
  p.ol = 10;
  g.fillStyle = "#f3e2c0"; g.fillRect(0, 0, 1080, 1500);
  for (let i = 0; i < 26; i++) p.stroke([[rnd(i, 1) * 1080, 1150 + rnd(i, 2) * 300], [rnd(i, 1) * 1080 + 60, 1130 + rnd(i, 2) * 300]], 10, "#d9b56a");
  p.ell(540, 1300, 520, 160, "#e0c27a", 10); // straw nest
  ratAt(p, 540, 560, 0.85, { tail: false, phase: 0, sit: true, expr: "sly" });
  txt(p, "1 LIVE RAT", 540, 160, 90, "#3a2a20", { maxW: 900 });
  p.poly([[520, 600], [560, 600], [560, 700], [600, 700], [540, 770], [480, 700], [520, 700]], "#c8323a", 8);
  const N = 8, show = Math.round(N * Math.min(1, kb));
  for (let i = 0; i < show; i++) {
    const col = i % 4, row = Math.floor(i / 4), x = 210 + col * 220, y = 1040 + row * 210;
    const tail = kt * N > i;
    ratAt(p, x, y, 0.34, { tail, phase: (t * 2 + i * 0.25) % 1, sit: true, expr: tail ? "happy" : "worried" }, i % 2 === 1);
    if (tail && kt * N - i < 1.6) txt(p, "+1¢", x, y - 170 - 40 * (kt * N - i), 70, "#f2c65a", { stroke: INK, sw: 12 });
  }
};

// =====================================================================================================================
// "The Man Who Sold the Eiffel Tower"
// =====================================================================================================================
/** comic word burst (EXTRA!, SOLD!), 500 x 400; t 0..1 pops it in */
export const fxWord = (p: Pen, t: number, word: string, col = RED, bg = "#fff3b0") => {
  const s = 0.75 + 0.3 * Math.min(1, t * 4);
  const pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const r = (i % 2 ? 118 : 182) * s, a = (i / 24) * Math.PI * 2; pts.push([250 + r * Math.cos(a) * 1.25, 200 + r * Math.sin(a)]); }
  p.poly(pts, bg, 9);
  txt(p, word, 250, 205, 96 * s, col, { stroke: INK, sw: 15, rot: -0.1, maxW: 400 * s });
};

// ---------------- the cast ----------------
/** the con man: black frock coat, gold buttons, top hat, thin moustache */
export const CONMAN: Outfit = { jacket: "#2e2a36", pants: "#3a3446", boots: INK, hat: "tophat", moustache: "#2a1e1a", buttons: "#e8c45a", skin: "#f2c6a0", belt: null };
/** Poisson, the scrap dealer: stout, brown suit, flat cap, walrus moustache */
export const POISSON: Outfit = { jacket: "#8a6a44", pants: "#5a4a3a", boots: "#5a3b2a", hat: "cap", cap: "#6a5440", moustache: "#5a3a22", build: "stout", skin: "#f0c8a4", buttons: "#d9c9a0" };
/** the dealer who laughs: grey hair, grey moustache, blue-grey suit */
export const LAUGHER: Outfit = { jacket: "#5f7a8a", pants: "#3b3f52", boots: INK, hat: "hair", hair: "#8a8580", moustache: "#8a8580", build: "stout", skin: "#e8b48a", buttons: "#d9dde0" };
export const DEALER: Outfit[] = [
  { jacket: "#6b5a7a", pants: "#3b3646", boots: INK, hat: "cap", cap: "#3a3d47", moustache: "#3a2a22", skin: "#e0b48c" },
  { jacket: "#7a6a48", pants: "#4a4034", boots: "#5a3b2a", hat: "hair", hair: "#1d1614", skin: "#c99067" },
  { jacket: "#4f6a58", pants: "#3b3f52", boots: INK, hat: "cap", cap: "#8a6a4a", moustache: "#7a5232", build: "stout", skin: "#f2c6a0" },
  { jacket: "#8a5a4a", pants: "#3b3646", boots: INK, hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", skin: "#d9a77a" },
];
export const WIFE: Outfit = { jacket: "#b5c9e6", pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#4a3020", bun: "#4a3020", dress: "#3f5f8a", skin: "#f2d0b0" };
export const WAITER: Outfit = { jacket: "#2a2a30", pants: "#2a2a30", boots: INK, hat: "hair", hair: "#1d1614", moustache: "#1d1614", buttons: "#f4f1ea", dress: "#f7f5f0", skin: "#e8c09a" };
export const CUSTOMER: Outfit = { jacket: "#e8b0c0", pants: "#3b3f52", boots: "#7a4f33", hat: "bighat", bun: "#7a4f33", dress: "#c25a7a", skin: "#f2d0b0" };
export const NEWSBOY: Outfit = { jacket: "#c98a6a", pants: "#5a4a3a", boots: "#5a3b2a", hat: "cap", cap: "#3a3d47", build: "kid", skin: "#f2c6a0" };

// ---------------- signs ----------------
/** the sign hanging on the tower leg: SOLD! (red) or FOR SALE (green), 1000 x 520 with its two ropes */
export const legSign = (p: Pen, sold: boolean) => {
  p.ol = 14;
  p.stroke([[170, 0], [230, 120]], 14, "#c9a46a"); p.stroke([[830, 0], [770, 120]], 14, "#c9a46a");
  rect(p, 40, 110, 960, 500, "#4a3426", 14);
  rect(p, 70, 140, 930, 470, sold ? "#fff3c4" : "#f6efdc", 0);
  if (sold) txt(p, "SOLD!", 500, 315, 250, RED, { stroke: INK, sw: 18, rot: -0.05, maxW: 800 });
  else { txt(p, "FOR SALE", 500, 260, 150, GREEN, { stroke: INK, sw: 14, maxW: 800 }); txt(p, "ASK FOR THE OFFICIAL", 500, 410, 62, "#3a2a20", { maxW: 780 }); }
};
/** a tiny Eiffel Tower sketch (for the poster and the deed), centred at cx, base at y, height h */
const towerSketch = (p: Pen, cx: number, y: number, h: number, col = "#7a5a44", rust = false) => {
  const w = h * 0.42;
  p.poly([[cx - w / 2, y], [cx - w * 0.16, y - h * 0.42], [cx - w * 0.07, y - h * 0.75], [cx - 4, y - h], [cx + 4, y - h], [cx + w * 0.07, y - h * 0.75], [cx + w * 0.16, y - h * 0.42], [cx + w / 2, y],
    [cx + w * 0.27, y], [cx, y - h * 0.18], [cx - w * 0.27, y]], col, 7);
  p.stroke([[cx - w * 0.22, y - h * 0.38], [cx + w * 0.22, y - h * 0.38]], 9);
  p.stroke([[cx - w * 0.11, y - h * 0.64], [cx + w * 0.11, y - h * 0.64]], 7);
  if (rust) for (let i = 0; i < 9; i++) p.ell(cx + (rnd(3, i) - 0.5) * w * 0.6, y - h * (0.1 + 0.6 * rnd(4, i)), 10 + 10 * rnd(5, i), 7 + 6 * rnd(6, i), "#c06a2a", 0);
};
/** TOWER FOR SALE – SCRAP ONLY poster on the easel, 600 x 800 */
export const forSalePoster = (p: Pen) => {
  p.ol = 10;
  rect(p, 20, 20, 580, 780, "#f3e6c4", 10);
  txt(p, "TOWER", 300, 105, 120, "#3a2a20", { maxW: 520 });
  txt(p, "FOR SALE", 300, 215, 100, RED, { maxW: 520 });
  towerSketch(p, 300, 640, 360, "#7a5a44", true);
  rect(p, 60, 668, 540, 760, "#3a2a20", 0);
  txt(p, "SCRAP ONLY", 300, 716, 68, "#ffe9a8", { maxW: 460 });
};
/** SEALED BIDS box with a slot, 500 x 420 */
export const bidBox = (p: Pen) => {
  p.ol = 10;
  p.poly([[60, 120], [440, 120], [470, 400], [30, 400]], "#9a6a42", 10);
  p.poly([[60, 120], [440, 120], [400, 60], [100, 60]], "#b8875a", 10);
  p.poly([[180, 78], [320, 78], [330, 100], [170, 100]], INK, 0);
  rect(p, 90, 190, 410, 330, "#f6efdc", 7);
  txt(p, "SEALED", 250, 232, 58, "#3a2a20", { maxW: 290 });
  txt(p, "BIDS", 250, 296, 70, RED, { maxW: 290 });
};
/** an envelope with a wax seal, 300 x 200 */
export const envelope = (p: Pen) => {
  p.ol = 8;
  rect(p, 20, 30, 280, 180, "#f3ead2", 8);
  p.stroke([[20, 30], [150, 115], [280, 30]], 6);
  p.ell(150, 115, 26, 26, RED, 6);
};
/** the fake OFFICIAL card he flashes, 420 x 270 */
export const idCard = (p: Pen) => {
  p.ol = 9;
  rect(p, 15, 15, 405, 255, "#f6efdc", 9);
  rect(p, 15, 15, 405, 70, "#2a4fa0", 0);
  txt(p, "OFFICIAL", 210, 52, 52, "#ffffff", { maxW: 360 });
  rect(p, 40, 100, 150, 225, "#d9cdb0", 6);
  p.ell(95, 150, 26, 30, "#f2c6a0", 5); p.poly([[60, 225], [130, 225], [120, 190], [70, 190]], "#2e2a36", 5); p.poly([[70, 120], [120, 120], [116, 92], [74, 92]], "#2e2a36", 5);
  scribble(p, 175, 380, 130, 1); scribble(p, 175, 330, 165, 2);
  txt(p, "(TOTALLY REAL)", 280, 210, 30, RED, { maxW: 220 });
};
/** two hands clasped in a handshake, 420 x 300 */
export const handshake = (p: Pen, ph = 0) => {
  p.ol = 9;
  const dy = 14 * Math.sin(ph * Math.PI * 2);
  p.poly([[0, 120 + dy], [150, 110 + dy], [160, 190 + dy], [0, 200 + dy]], "#2e2a36", 9);           // his black sleeve
  p.poly([[420, 120 - dy], [270, 110 - dy], [260, 190 - dy], [420, 200 - dy]], "#8a6a44", 9);        // Poisson's brown sleeve
  p.ell(200, 150, 70, 50, "#f2c6a0", 9);
  p.ell(230, 158, 62, 44, "#f0c8a4", 9);
  p.stroke([[190, 120], [250, 128]], 5); p.stroke([[188, 145], [252, 152]], 5); p.stroke([[192, 170], [248, 176]], 5);
};
/** DEED: EIFFEL TOWER (a rolled-down scroll), 400 x 520 */
export const deed = (p: Pen) => {
  p.ol = 9;
  rect(p, 40, 40, 360, 480, "#f6efdc", 9);
  p.ell(200, 40, 170, 22, "#e4d8bb", 9); p.ell(200, 480, 170, 22, "#e4d8bb", 9);
  txt(p, "DEED", 200, 110, 70, "#3a2a20");
  txt(p, "EIFFEL TOWER", 200, 170, 44, RED, { maxW: 290 });
  towerSketch(p, 200, 420, 200);
  p.ell(300, 420, 30, 30, RED, 6);
};
/** the fish hook on its line dangling the deed (k 0..1 = how far it has dropped), 400 x 900 */
export const fishHook = (p: Pen, swing: number) => {
  const g = p.g;
  g.save(); g.translate(200, 0); g.rotate(0.08 * Math.sin(swing * Math.PI * 2)); g.translate(-200, 0);
  p.stroke([[200, 0], [200, 330]], 6, "#e8e8e8");
  p.stroke([[200, 330], [200, 420], [170, 450], [140, 420]], 12, "#9aa0aa");
  g.translate(0, 360); g.scale(0.9, 0.9); g.translate(22, 0);
  deed(p);
  g.restore();
};
/** a cartoon fish with Poisson's walrus moustache and flat cap, 420 x 300 */
export const fishFace = (p: Pen, t: number) => {
  p.ol = 9;
  const wag = 10 * Math.sin(t * 18);
  p.poly([[300, 150], [400, 80 + wag], [395, 220 + wag]], "#4fa3c9", 9);
  p.ell(190, 150, 135, 95, "#6cc0e0", 9);
  p.ell(170, 175, 95, 45, "#bfe6f2", 0);
  p.ell(120, 120, 26, 28, "#ffffff", 6); p.ell(126, 122, 10, 12, INK, 0);
  p.poly([[95, 175], [140, 160], [175, 178], [140, 196]], "#5a3a22", 6);
  p.poly([[70, 70], [230, 60], [250, 92], [60, 100]], "#6a5440", 8);
};
/** a bag of money with FRANCS on it, 400 x 420 */
export const moneyBag = (p: Pen) => {
  p.ol = 9;
  p.ell(200, 270, 160, 140, "#d9c28a", 9);
  p.poly([[150, 140], [250, 140], [280, 80], [120, 80]], "#d9c28a", 9);
  p.stroke([[140, 140], [260, 140]], 14, "#8a5a34");
  txt(p, "FRANCS", 200, 285, 62, "#3a2a20", { maxW: 260 });
};
/** the open suitcase bursting with banknotes, 640 x 420 */
export const suitcase = (p: Pen, t: number) => {
  p.ol = 9;
  rect(p, 40, 200, 600, 400, "#7a4a2a", 9);
  p.poly([[40, 200], [600, 200], [560, 40], [80, 40]], "#8a5a34", 9);
  for (let i = 0; i < 14; i++) {
    const x = 80 + 480 * rnd(7, i), y = 120 + 90 * rnd(8, i) - 30 * Math.abs(Math.sin(t * 6 + i)), r = (rnd(9, i) - 0.5) * 0.9;
    const g = p.g; g.save(); g.translate(x, y); g.rotate(r);
    rect(p, -60, -28, 60, 28, "#8fc98a", 6); p.ell(0, 0, 16, 16, "#5fa05a", 0);
    g.restore();
  }
  rect(p, 270, 285, 370, 320, "#c9a24a", 6);
};
/** a hand rubbing finger and thumb (the money gesture), 300 x 300; t animates the rub */
export const fingersRub = (p: Pen, t: number) => {
  p.ol = 9;
  const k = 10 * Math.sin(t * 22);
  p.poly([[60, 300], [70, 190], [150, 160], [210, 200], [200, 300]], "#2e2a36", 9);
  p.ell(150, 170, 62, 58, "#f2c6a0", 9);
  p.ell(150 + k, 105, 22, 42, "#f2c6a0", 8);
  p.ell(198 - k, 128, 34, 18, "#f2c6a0", 8);
  for (const [x, y] of [[230, 60], [250, 110], [90, 70]]) txt(p, "$", x, y + 4 * Math.sin(t * 9 + x), 40, "#e8b84a", { stroke: INK, sw: 6 });
};
/** the front page: LE JOURNAL, a big NOTHING HAPPENED TODAY headline, a weather box; 560 x 420 */
export const frontPage = (p: Pen) => {
  p.ol = 8;
  rect(p, 20, 20, 540, 400, "#efe9da", 8);
  txt(p, "LE JOURNAL", 280, 62, 40, "#2a2a2a");
  p.stroke([[40, 92], [520, 92]], 4);
  txt(p, "NOTHING", 280, 150, 92, RED, { maxW: 470 });
  txt(p, "HAPPENED TODAY", 280, 228, 54, "#2a2a2a", { maxW: 470 });
  for (let i = 0; i < 5; i++) scribble(p, 50, i % 2 ? 250 : 300, 285 + i * 22, i);
  rect(p, 330, 272, 510, 390, "#c9c2b0", 5);
  txt(p, "SUNNY", 420, 330, 36, "#3a2a20");
};
/** a plain folded paper with a small headline (the pile he reads), 520 x 400 */
export const paperPlain = (p: Pen, seed: number) => {
  p.ol = 8;
  rect(p, 20, 20, 500, 380, "#efe9da", 8);
  txt(p, "LE JOURNAL", 260, 62, 34, "#2a2a2a");
  p.stroke([[40, 88], [480, 88]], 4);
  txt(p, ["CAT RESCUED", "RAIN TOMORROW", "NEW HATS", "BREAD PRICES"][seed % 4], 260, 150, 54, "#2a2a2a", { maxW: 440 });
  for (let i = 0; i < 6; i++) scribble(p, 50, i % 2 ? 250 : 470, 220 + i * 24, i + seed);
};
/** TIPS jar, 300 x 400 */
export const tipsJar = (p: Pen) => {
  p.ol = 9;
  p.poly([[60, 110], [240, 110], [255, 370], [45, 370]], "rgba(200,230,240,0.9)", 9);
  p.ell(150, 110, 92, 18, "#cfe6f2", 8);
  for (let i = 0; i < 6; i++) p.ell(90 + (i % 3) * 60, 330 - Math.floor(i / 3) * 34, 26, 12, "#e8b84a", 5);
  rect(p, 70, 180, 230, 260, "#f6efdc", 6);
  txt(p, "TIPS", 150, 222, 56, RED);
};
/** STAFF badge, 300 x 160 */
export const staffBadge = (p: Pen) => { p.ol = 7; rect(p, 15, 15, 285, 145, "#f6efdc", 7); txt(p, "STAFF", 150, 82, 74, "#2a4fa0"); };
/** a cafe table plate with a croissant and coffee (on the table), 400 x 300 */
export const coffee = (p: Pen) => {
  p.ol = 8;
  p.ell(140, 170, 110, 60, "#f7f5f0", 8);
  p.poly([[80, 170], [120, 130], [170, 125], [210, 160], [170, 185], [110, 190]], "#e3a54a", 7);
  p.ell(300, 160, 60, 30, "#f7f5f0", 8); p.ell(300, 150, 42, 18, "#6a4a30", 5);
};
/** the dinner plate with a fish on it (Poisson's parlour), 400 x 260 */
export const fishPlate = (p: Pen) => {
  p.ol = 8;
  p.ell(200, 140, 180, 100, "#f7f5f0", 8);
  p.poly([[290, 140], [350, 95], [350, 185]], "#9aa8b2", 7);
  p.ell(200, 140, 105, 48, "#b9c6ce", 7);
  p.ell(140, 128, 10, 10, INK, 0);
};
/** the bribe diagram board (1080 x 1500): OFFICIALS (hands out under the desk) TAKE BRIBES; CON MEN (halo) NEVER ASK.
 *  t = seconds since the shot started; the right panel drops in at tRight */
export const bribeBoard = (p: Pen, t: number, tRight: number) => {
  const g = p.g;
  p.ol = 10;
  g.fillStyle = "#2f5a48"; g.fillRect(0, 0, 1080, 1500);
  txt(p, "PARIS, 1925", 540, 90, 70, "#f6efdc");
  // top: three officials at desks, each with a hand out sideways under the desk
  rect(p, 50, 160, 1030, 760, "#f6efdc", 10);
  txt(p, "OFFICIALS", 540, 220, 76, "#2a2a2a");
  for (let i = 0; i < 3; i++) {
    const cx = 220 + i * 320, bob = 6 * Math.sin(t * 6 + i);
    p.ell(cx, 380 + bob, 52, 58, "#f2c6a0", 9);
    p.poly([[cx - 40, 350 + bob], [cx + 40, 350 + bob], [cx + 34, 312 + bob], [cx - 34, 312 + bob]], "#2a4fa0", 8);
    p.stroke([[cx - 22, 400 + bob], [cx + 22, 400 + bob]], 6);
    p.poly([[cx - 70, 440], [cx + 70, 440], [cx + 80, 560], [cx - 80, 560]], "#3f5f8a", 9);
    rect(p, cx - 130, 520, cx + 130, 600, "#9a6a42", 9);
    const hx = cx + 150 + 12 * Math.sin(t * 5 + i);
    p.stroke([[cx + 60, 560], [hx, 620]], 22, "#3f5f8a"); p.ell(hx + 12, 624, 26, 18, "#f2c6a0", 7);
    txt(p, "$", hx + 14, 584 + 8 * Math.sin(t * 7 + i), 44, "#e8b84a", { stroke: INK, sw: 7 });
  }
  txt(p, "TAKE BRIBES", 540, 700, 84, RED, { maxW: 900 });
  // bottom: the con man with a halo, NEVER ASK (drops in)
  const u = clamp1((t - tRight) / 0.35);
  if (u > 0) {
    g.save(); g.translate(0, (1 - easeB(u)) * -500);
    rect(p, 50, 820, 1030, 1440, "#fff3c4", 10);
    txt(p, "CON MEN", 540, 880, 76, "#2a2a2a");
    const cx = 540, cy = 1080;
    p.ell(cx, cy - 120, 80, 18, null, 10); g.strokeStyle = "#e8c45a"; g.lineWidth = 12; g.beginPath(); g.ellipse(cx, cy - 120, 80, 18, 0, 0, 7); g.stroke();
    p.ell(cx, cy, 70, 78, "#f2c6a0", 9);
    p.poly([[cx - 52, cy - 50], [cx + 52, cy - 50], [cx + 44, cy - 150], [cx - 44, cy - 150]], "#2e2a36", 9);
    p.ell(cx, cy - 50, 84, 12, "#1d1b22", 8);
    p.arc(cx, cy + 22, 26, 12, 20, 160, 7);
    p.poly([[cx - 110, cy + 90], [cx + 110, cy + 90], [cx + 130, cy + 230], [cx - 130, cy + 230]], "#2e2a36", 9);
    for (const sx of [-1, 1]) p.ell(cx + sx * 150, cy + 150, 30, 34, "#f2c6a0", 8);
    txt(p, "NEVER ASK", 540, 1360, 96, GREEN, { maxW: 900 });
    g.restore();
  }
};
const clamp1 = (x: number) => Math.max(0, Math.min(1, x));
const easeB = (u: number) => { const c = 1.7; const x = u - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
