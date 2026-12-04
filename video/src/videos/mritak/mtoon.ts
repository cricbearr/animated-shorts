// Our own 2D drawings for "Why This Farmer Threw His Own Funeral" (Canvas2D through the Pen API): the cast's outfits,
// the emotion effect cards (sweat drop, tears, shock lines, question mark, sparkle, anger mark), and every in-world
// text gag and paper insert: the register page (plain / stamped DECEASED / struck out / fixed / the person-into-a-line
// doodle), the bribe envelope, the "late Lal Bihari" letter, the widow pension form + REJECTED stamp, the 1994
// calendar, the nameplates, the posters, placards, protest signs, the Association banner and the library screen.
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

// ---------------- the cast ----------------
const SKN = ["#b9825a", "#a86e48", "#c99067", "#d9a77a", "#9a6440", "#c48a5e"];
export const HERO: Outfit = { jacket: "#f1e4c6", pants: "#efe9dc", boots: "#7a4f33", hat: "hair", hair: "#1d1614", moustache: "#1d1614", skin: "#b9825a" };
export const HERO_OLD: Outfit = { ...HERO, hair: "#9a948e", moustache: "#c4beb7" };
/** angry: the face (and hands) flush red */
export const red = (o: Outfit): Outfit => ({ ...o, skin: "#d4614f" });
export const CLERK: Outfit = { jacket: "#c2ab72", pants: "#6b5a45", boots: INK, hat: "hair", hair: "#262020", moustache: "#262020", build: "stout", skin: "#c99067", buttons: "#efe8d6" };
export const OFF2: Outfit = { jacket: "#e9e4d6", pants: "#3b3f52", boots: INK, hat: "hair", hair: "#3a302a", skin: "#a86e48" };
export const OFF3: Outfit = { jacket: "#8fa8c2", pants: "#4a4a52", boots: INK, hat: "cap", cap: "#3a3d47", moustache: "#3a2a22", build: "stout", skin: "#d9a77a" };
export const OFFICER: Outfit = { jacket: "#d9cfb2", pants: "#5a4a3a", boots: INK, hat: "hair", hair: "#5a524c", moustache: "#5a524c", build: "stout", skin: "#c48a5e", buttons: "#e8c45a" };
export const UNCLE: Outfit = { jacket: "#2b2433", pants: "#2b2433", boots: "#1a161f", hat: "hair", hair: "#1a161f", skin: "#3a3142", moustache: "#1a161f", build: "stout" };
export const WIFE: Outfit = { jacket: "#e6a03a", pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#1d1614", bun: "#1d1614", dress: "#c8323f", skin: "#b07a52" };
export const GUARD: Outfit = { jacket: "#b5a06a", pants: "#a8935e", boots: INK, hat: "cap", cap: "#6f5d34", moustache: "#2a1d1a", skin: "#a86e48", build: "stout", belt: "#5a3b2a" };
export const LIBRARIAN: Outfit = { jacket: "#5a8fc2", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#8a8580", bun: "#8a8580", dress: "#3f6fa0", skin: "#c99067" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#1d1614", build: "kid", skin: "#b9825a" };
/** villagers: men in kurtas, women in saris */
export const folk = (v: number): Outfit => {
  const kurta = ["#e9dcc0", "#9cc4d9", "#e8c25a", "#c9d9a5", "#f2f0ea", "#d9a5b5", "#b5c9e6"];
  const sari = ["#d9a441", "#c25a7a", "#5a8fc2", "#3f9a7a", "#e07b2f", "#8c4fa8"];
  const skin = SKN[v % SKN.length];
  if (v % 3 === 1) return { jacket: mix(sari[v % 6], "#ffffff", 0.25), pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#1d1614", bun: "#1d1614", dress: sari[v % 6], skin };
  const o: Outfit = { jacket: kurta[v % 7], pants: v % 2 ? "#efe9dc" : "#5a5a66", boots: "#6a4a32", hat: v % 4 === 0 ? "cap" : "hair", cap: "#f2f0ea", hair: v % 5 === 0 ? "#8a8580" : "#1d1614", skin };
  return v % 2 ? { ...o, moustache: o.hair } : o;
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

// ---------------- paper inserts ----------------
export type RegMode = "plain" | "dead" | "write" | "fix" | "doodle";
/** the land register lying open, 1000 x 700. k: stamp / pen / doodle progress 0..1 */
export const registerPage = (p: Pen, mode: RegMode, k: number) => {
  p.ol = 8;
  p.poly([[40, 70], [500, 40], [500, 680], [40, 650]], PAPER, 10);
  p.poly([[500, 40], [960, 70], [960, 650], [500, 680]], "#f2e9d2", 10);
  p.stroke([[500, 40], [500, 680]], 8, "#b9a780");
  txt(p, "LAND RECORDS 1975", 270, 105, 34, "#6a3a2a", { rot: -0.06 });
  txt(p, "KHATA No. 13", 730, 105, 30, "#6a3a2a", { rot: 0.06 });
  for (let i = 0; i < 9; i++) {
    const y = 175 + i * 52;
    p.stroke([[70, y + 24 - i * 0.6], [480, y + 22 - i * 3]], 2, "#b8ab90");
    p.stroke([[520, y + 22 - i * 3], [930, y + 24 + i * 0.6]], 2, "#b8ab90");
    if (i !== 4) { scribble(p, 90, 300 + 80 * rnd(i, 1), y, i); scribble(p, 540, 760 + 100 * rnd(i, 2), y + 2, i + 20); }
  }
  // our row on the left page
  const y = 175 + 4 * 52;
  if (mode === "doodle") {
    // a little person standing on the line flattens into the line itself
    const u = Math.min(1, Math.max(0, k)), cx = 250, base = y + 20, hgt = 150 * (1 - u) + 4;
    if (u < 0.98) {
      p.ell(cx, base - hgt + 22 * (1 - u), 22 * (1 - 0.5 * u), 22 * (1 - u) + 3, "#f1d0a8", 6);
      p.stroke([[cx, base - hgt + 44 * (1 - u)], [cx, base - 30 * (1 - u)]], 9, INK);
      p.stroke([[cx - 34, base - hgt * 0.62], [cx, base - hgt * 0.7], [cx + 34, base - hgt * 0.62]], 8, INK);
      p.stroke([[cx - 22, base], [cx, base - 30 * (1 - u)], [cx + 22, base]], 8, INK);
    }
    p.stroke([[110, base], [110 + 280 * (0.35 + 0.65 * u), base]], 7 + 6 * u, INK);
    txt(p, u > 0.6 ? "LINE No. 5" : "LAL BIHARI", 300, base + 40, 28, "#3a3530", { font: HAND, weight: 700 });
    return;
  }
  txt(p, "LAL BIHARI", 205, y, 38, BLUE_INK, { font: HAND, weight: 700, rot: -0.03 });
  txt(p, "AMILO", 395, y + 2, 30, BLUE_INK, { font: HAND, weight: 700 });
  const stamp = (word: string, col: string, s: number, rot: number) => {
    if (s <= 0) return;
    const g = p.g; g.save(); g.translate(300, y - 4); g.rotate(rot); g.scale(s, s);
    g.globalAlpha = 0.9; g.lineWidth = 9; g.strokeStyle = col; g.strokeRect(-200, -48, 400, 96); g.globalAlpha = 1; g.restore();
    txt(p, word, 300, y - 4, 64 * s, col, { rot, maxW: 370 * s });
  };
  if (mode === "dead") stamp("DECEASED", RED, k <= 0 ? 0 : k < 1 ? 1.6 - 0.6 * k : 1, -0.12);
  if (mode === "write") {
    if (k > 0) p.stroke([[120, y + 4], [120 + 330 * Math.min(1, k * 1.5), y - 2]], 9, INK);
    if (k > 0.6) txt(p, "DEAD", 300, y + 44, 40, INK, { font: HAND, weight: 700, rot: -0.05 });
  }
  if (mode === "fix") {
    stamp("DECEASED", RED, 1, -0.12);
    if (k > 0) {
      const u = Math.min(1, k * 1.4);
      p.stroke([[110, y + 20], [110 + 380 * u, y - 30]], 11, INK);
      p.stroke([[110, y - 30], [110 + 380 * u, y + 20]], 11, INK);
    }
    if (k > 0.65) txt(p, "ALIVE", 300, y + 80, 62, GREEN, { font: HAND, weight: 800, rot: -0.06, stroke: PAPER, sw: 8 });
  }
};
/** the bribe envelope, 420 x 280 */
export const envelope = (p: Pen) => {
  p.ol = 8;
  rect(p, 20, 30, 400, 250, "#c9a46a");
  p.poly([[20, 30], [210, 150], [400, 30]], "#b8915a", 8);
  txt(p, "Rs", 300, 205, 54, "#5a3b1e");
  for (let i = 0; i < 3; i++) rect(p, 60 + i * 10, 0 + i * 6, 250 + i * 10, 40 + i * 6, "#9cc49a", 6);
};
/** the "late Lal Bihari" letter, 700 x 900 */
export const letter = (p: Pen, k: number) => {
  p.ol = 9;
  p.poly([[30, 30], [670, 50], [660, 880], [40, 870]], PAPER, 10);
  txt(p, "To, The Collector,", 250, 110, 40, "#3a3530", { font: HAND, weight: 700 });
  txt(p, "Azamgarh", 190, 165, 40, "#3a3530", { font: HAND, weight: 700 });
  for (let i = 0; i < 6; i++) scribble(p, 80, 560 + 40 * rnd(i, 3), 260 + i * 62, i + 40, "#5a5048", 4);
  txt(p, "Yours faithfully,", 420, 680, 40, "#3a3530", { font: HAND, weight: 700 });
  const s = Math.min(1, Math.max(0, k));
  if (s > 0) {
    const g = p.g; g.save(); g.beginPath(); g.rect(0, 700, 120 + 560 * s, 200); g.clip();
    txt(p, "(Late) Lal Bihari", 400, 780, 64, BLUE_INK, { font: HAND, weight: 800, rot: -0.06 });
    g.restore();
  }
};
/** widow pension form with the REJECTED stamp, 800 x 1000; rej 0..1 = stamp coming down */
export const pensionForm = (p: Pen, rej: number) => {
  p.ol = 9;
  p.poly([[30, 30], [770, 30], [770, 970], [30, 970]], "#f3f0e6", 10);
  rect(p, 30, 30, 770, 150, "#d7e3c8", 9);
  txt(p, "WIDOW PENSION", 400, 92, 66, "#2f4a2a", { maxW: 700 });
  const rows: [string, string][] = [["NAME:", "Mrs. L. Bihari"], ["HUSBAND:", "Lal Bihari"], ["STATUS:", "DEAD"]];
  rows.forEach(([a, b], i) => {
    const y = 260 + i * 120;
    txt(p, a, 70, y, 40, "#2a2a2a", { align: "left" });
    txt(p, b, 360, y, 48, BLUE_INK, { align: "left", font: HAND, weight: 800 });
    p.stroke([[350, y + 34], [730, y + 34]], 3, "#9a9488");
  });
  rect(p, 660, 600, 730, 670, "#ffffff", 7);
  p.stroke([[670, 635], [690, 660], [740, 580]], 12, BLUE_INK);
  txt(p, "HUSBAND SIGNATURE:", 70, 760, 32, "#2a2a2a", { align: "left" });
  txt(p, "Lal Bihari", 560, 820, 56, BLUE_INK, { font: HAND, weight: 800, rot: -0.05 });
  if (rej > 0) {
    const s = rej < 1 ? 1.8 - 0.8 * rej : 1, g = p.g;
    g.save(); g.translate(400, 520); g.rotate(-0.22); g.scale(s, s);
    g.globalAlpha = 0.92; g.lineWidth = 16; g.strokeStyle = RED; g.strokeRect(-330, -95, 660, 190); g.globalAlpha = 1; g.restore();
    txt(p, "REJECTED", 400, 520, 128 * s, RED, { rot: -0.22, maxW: 620 * s });
  }
};
/** wall calendar, 500 x 700: JUNE 1994, the 30th ringed */
export const calendar = (p: Pen) => {
  p.ol = 9;
  rect(p, 20, 20, 480, 680, "#fbf8f0");
  rect(p, 20, 20, 480, 170, "#c8323a");
  txt(p, "JUNE", 250, 80, 72, "#ffffff");
  txt(p, "1994", 250, 145, 48, "#ffe9a8");
  for (let d = 1; d <= 30; d++) {
    const i = d + 2, x = 60 + (i % 7) * 63, y = 240 + Math.floor(i / 7) * 88;
    txt(p, String(d), x, y, 32, d === 30 ? RED : "#3a3530", { weight: 800 });
    if (d === 30) { p.ell(x, y, 36, 30, null, 0); p.arc(x, y, 38, 32, 0, 360, 7, RED); }
  }
};
/** the home nameplate being written: k 0..1 reveals MRITAK, 900 x 300 */
export const nameplate = (p: Pen, k: number) => {
  p.ol = 10;
  rect(p, 20, 20, 880, 280, "#8a5a34", 10);
  rect(p, 50, 50, 850, 250, "#f3e6c4", 7);
  txt(p, "LAL BIHARI", 450, 115, 80, "#3a2a20", { maxW: 760 });
  const s = Math.min(1, Math.max(0, k));
  if (s > 0) {
    const g = p.g; g.save(); g.beginPath(); g.rect(0, 150, 220 + 520 * s, 120); g.clip();
    txt(p, "MRITAK", 450, 205, 82, RED, { font: HAND, weight: 800, rot: -0.03 });
    g.restore();
  }
};
/** brass plate on the gate pillar, 600 x 260 */
export const gatePlate = (p: Pen) => {
  p.ol = 10;
  rect(p, 15, 15, 585, 245, "#c9a24a", 10);
  rect(p, 40, 40, 560, 220, "#e9cf7a", 6);
  txt(p, "LAL BIHARI", 300, 100, 70, "#3a2a10", { maxW: 500 });
  txt(p, "“MRITAK”", 300, 175, 62, "#7a1a1a", { maxW: 480 });
};
/** election poster, 600 x 800 */
export const poster = (p: Pen) => {
  p.ol = 9;
  rect(p, 20, 20, 580, 780, "#fff3c4");
  txt(p, "VOTE FOR", 300, 95, 76, "#2a2a2a", { maxW: 520 });
  // a cheerful little ghost
  p.poly([[200, 520], [200, 330], [230, 250], [300, 220], [370, 250], [400, 330], [400, 520], [366, 492], [333, 520], [300, 492], [266, 520], [233, 492]], "#ffffff", 10);
  p.ell(268, 330, 14, 20, INK, 0); p.ell(332, 330, 14, 20, INK, 0);
  p.arc(300, 380, 34, 22, 20, 160, 8, INK);
  txt(p, "THE DEAD MAN", 300, 640, 70, "#c8323a", { maxW: 520 });
  txt(p, "(I'M ALIVE)", 300, 725, 40, "#2a2a2a");
};
/** placard on a stick, 520 x 400 (board only) */
export const placard = (p: Pen, word1: string, word2: string, col = "#fff3c4") => {
  p.ol = 9;
  rect(p, 20, 20, 500, 380, col);
  txt(p, word1, 260, 140, 92, "#2a2a2a", { maxW: 440 });
  txt(p, word2, 260, 270, 104, RED, { maxW: 440 });
};
export const ALIVE_SIGNS: [string, string, string][] = [["I AM", "ALIVE", "#fff3c4"], ["STILL", "ALIVE", "#e6f2d8"], ["DEAD ON", "PAPER", "#fde3d8"],
  ["NOT A", "GHOST", "#e3ecfa"], ["ME", "ALSO", "#fff3c4"], ["ALIVE!", "ALIVE!", "#e6f2d8"]];
/** the Association banner, 1600 x 300 */
export const banner = (p: Pen) => {
  p.ol = 10;
  p.poly([[20, 20], [1580, 20], [1560, 150], [1580, 280], [20, 280], [40, 150]], "#f2c14a", 10);
  txt(p, "ASSOCIATION OF", 800, 95, 82, "#7a1a1a", { maxW: 1350 });
  txt(p, "DEAD PEOPLE", 800, 205, 100, "#2a2a2a", { maxW: 1350 });
};
/** library monitor face, 640 x 480: LOST or FOUND */
export const screenFace = (p: Pen, found: boolean) => {
  const g = p.g;
  g.fillStyle = "#13242a"; g.fillRect(0, 0, 640, 480);
  g.fillStyle = "rgba(120,255,170,0.06)"; for (let y = 0; y < 480; y += 6) g.fillRect(0, y, 640, 3);
  txt(p, "BOOK No. 1994", 320, 90, 44, "#7dffb0", { font: `"Courier New", Courier, monospace`, weight: 700 });
  txt(p, "STATUS:", 320, 200, 52, "#7dffb0", { font: `"Courier New", Courier, monospace`, weight: 700 });
  txt(p, found ? "FOUND" : "LOST", 320, 330, 150, found ? "#7dffb0" : "#ff5a4a", { stroke: "#13242a", sw: 6 });
};
/** a book held up by the kid, 300 x 380 */
export const book = (p: Pen) => {
  p.ol = 9;
  rect(p, 20, 20, 280, 360, "#3f6fb5");
  rect(p, 20, 20, 52, 360, "#2f4f8a", 9);
  txt(p, "BOOK", 170, 150, 50, "#ffe9a8");
  txt(p, "1994", 170, 220, 46, "#ffffff");
};
/** a hand-painted wall sign (board + lettering), any size; text lines top to bottom */
export const wallSign = (p: Pen, w: number, h: number, lines: string[], bg: string, fg: string, edge = "#3a2a20") => {
  p.ol = Math.max(6, h * 0.04);
  rect(p, 8, 8, w - 8, h - 8, edge, p.ol);
  rect(p, 8 + h * 0.07, 8 + h * 0.07, w - 8 - h * 0.07, h - 8 - h * 0.07, bg, 0);
  const n = lines.length, lh = (h * 0.72) / n;
  lines.forEach((s, i) => txt(p, s, w / 2, h * 0.14 + lh * (i + 0.5), lh * 0.78, fg, { maxW: w * 0.84 }));
};
/** a bundle of ballot papers (top face), 300 x 200 */
export const ballots = (p: Pen) => {
  p.ol = 6;
  rect(p, 10, 10, 290, 190, "#f3f0e6", 6);
  for (let i = 0; i < 4; i++) p.stroke([[30, 50 + i * 35], [270, 50 + i * 35]], 3, "#b8b2a6");
};
