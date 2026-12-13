// Our own 2D drawings for "Why He Freezes His Bread" (Canvas2D through the Pen API): the two roommates' home clothes,
// the tear-off DAY calendar, the FRESH BREAD shop sign, the loaf bag label with the baker's face, the inside of the
// fridge (crammed with everything) and of the freezer (frozen loaves), the jelly bowl, the bread board with the hero's
// slices under a tea towel, a roof tile, the toast popping out, the giant-slice cutaway (starch strands and water
// drops: baking, cooling, fridge cold, freezer ice), and the effects (crumbs, frost puffs, toaster heat).
import { Pen, INK, Outfit, mix } from "./toon";
import { txt } from "./ftoon";

type P2 = [number, number];
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rect = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string, ol = 8) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, ol);
const rr = (x0: number, y0: number, x1: number, y1: number, r: number): P2[] => {
  const pts: P2[] = [], c: [number, number, number][] = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= 6; i++) { const a = ((a0 + i * 15) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------------- the cast ----------------
/** the hero: green half-sleeve tee, jeans, a swept-up quiff */
export const HERO: Outfit = { jacket: "#3f9a5a", pants: "#2f4a7a", boots: "#f4f1ea", hat: "quiff", hair: "#2a1e1a", skin: "#d9a77a", sleeve: "short", noButtons: true, build: "adult" };
/** his roommate: tall, rust hoodie, grey joggers, messy ginger hair */
export const ROOMIE: Outfit = { jacket: "#d0623a", pants: "#5a5f72", boots: "#2a2430", hat: "hair", hair: "#c9823a", skin: "#f2d0b0", noButtons: true, build: "tall" };

// ---------------- a bread slice (shared by the board, the toast and the cutaway) ----------------
const sliceOutline = (cx: number, cy: number, w: number, h: number): P2[] => {
  const pts: P2[] = [], hw = w / 2, top = cy - h / 2, bot = cy + h / 2, sh = top + 0.34 * h;
  pts.push([cx - hw * 0.86, bot], [cx + hw * 0.86, bot], [cx + hw * 0.9, sh + 0.2 * h]);
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; pts.push([cx + hw * Math.cos(a), sh - 0.34 * h * Math.sin(a) - 0.05 * h * Math.sin(2 * a)]); }
  pts.push([cx - hw * 0.9, sh + 0.2 * h]);
  return pts;
};
/** one slice, flat on: kind 0 soft, 1 stale (greyer, cracked), 3 golden toast, 4 frozen; squish 0..1 dents it */
export const slice = (p: Pen, cx: number, cy: number, w: number, h: number, kind: number, squish = 0, ol = 7) => {
  const crust = ["#c98a4a", "#9c7448", "#9c7448", "#a8602a", "#c9b8a0"][kind], crumb = ["#f8e8c2", "#d9c9a0", "#d9c9a0", "#eab866", "#e4edf4"][kind];
  const sq = (pts: P2[]) => pts.map(([x, y]) => [x, y + squish * 0.12 * h * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (0.05 * w * w))] as P2);
  p.poly(sq(sliceOutline(cx, cy, w, h)), crust, ol);
  p.poly(sq(sliceOutline(cx, cy + 0.03 * h, w * 0.84, h * 0.82)), crumb, 0);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39, r = Math.sqrt((i + 0.5) / 22) * 0.36 * w;
    p.ell(cx + r * Math.cos(a), cy + 0.06 * h + r * Math.sin(a) * 0.8, (0.012 + 0.01 * rnd(i, 1)) * w, (0.009 + 0.008 * rnd(i, 2)) * w, kind === 3 ? "#c98a3a" : "rgba(150,110,60,0.38)", 0);
  }
  if (kind === 1) for (let i = 0; i < 4; i++) { const x = cx + (rnd(i, 3) - 0.5) * 0.6 * w, y = cy + (rnd(i, 4) - 0.4) * 0.5 * h; p.stroke([[x, y], [x + 0.06 * w, y + 0.08 * h], [x + 0.02 * w, y + 0.16 * h]], 0.012 * w, "#6a4a2a"); }
  if (kind === 3) for (let i = 0; i < 3; i++) p.stroke([[cx - 0.3 * w, cy - 0.05 * h + i * 0.16 * h], [cx + 0.3 * w, cy - 0.08 * h + i * 0.16 * h]], 0.03 * w, "rgba(150,80,20,0.55)");
  if (kind === 4) for (let i = 0; i < 10; i++) { const x = cx + (rnd(i, 5) - 0.5) * 0.7 * w, y = cy + (rnd(i, 6) - 0.4) * 0.6 * h, s = 0.04 * w; p.stroke([[x - s, y], [x + s, y]], 0.012 * w, "#ffffff"); p.stroke([[x, y - s], [x, y + s]], 0.012 * w, "#ffffff"); }
};

// ---------------- signs ----------------
/** the tear-off calendar on the kitchen wall, 300 x 380: "DAY n"; flip 0..1 tears the old page off (it curls away) */
export const calendar = (p: Pen, day: number, flip = 0) => {
  p.ol = 8;
  rect(p, 20, 20, 280, 370, "#f4f1ea", 9);
  rect(p, 20, 20, 280, 110, "#c8323a", 0);
  p.poly([[20, 20], [280, 20], [280, 370], [20, 370]], null, 9);
  for (const x of [80, 150, 220]) p.ell(x, 30, 9, 9, "#3a3d4a", 0);
  txt(p, "DAY", 150, 72, 64, "#ffffff");
  txt(p, String(day), 150, 250, 210, "#2a2e3a");
  if (flip > 0 && flip < 1) {
    // the old page tearing off: a curl lifting from the bottom
    const y = 370 - 260 * flip;
    p.poly([[20, 110], [280, 110], [280, y], [150, y + 40 * flip], [20, y]], "#f8f6f0", 7);
    txt(p, String(day - 1), 150, lerp(250, 200, flip), 210 * (1 - 0.6 * flip), "rgba(42,46,58,0.8)");
  }
};
/** the FRESH BREAD sign hanging over the shop aisle, 640 x 240 */
export const breadSign = (p: Pen) => {
  p.ol = 9;
  p.poly(rr(12, 12, 628, 228, 30), "#f2c14a", 10);
  p.poly(rr(34, 34, 606, 206, 20), "#a8502a", 0);
  txt(p, "FRESH BREAD", 320, 124, 92, "#fff4d6", { stroke: INK, sw: 10 });
  slice(p, 64, 120, 52, 56, 0, 0, 5); slice(p, 576, 120, 52, 56, 0, 0, 5);
};
/** a loaf bag label with the baker's smiling face (the one he blames), 420 x 300; mad 0..1 = the roommate's fist dent */
export const bakerLabel = (p: Pen, brand: "CLOUD" | "SOFTY", dent = 0) => {
  p.ol = 8;
  const bg = brand === "CLOUD" ? "#4a8ee0" : "#ffd34a";
  p.poly(rr(10, 10, 410, 290, 40), bg, 9);
  // the baker: round face, white hat, moustache, a wink and a thumbs-up grin
  p.ell(110, 170, 70, 70, "#f2c69a", 8);
  p.poly([[50, 120], [60, 50], [95, 70], [120, 38], [150, 66], [170, 54], [168, 122]], "#ffffff", 8);
  p.ell(88, 160, 7, 10, INK, 0); p.arc(132, 162, 10, 6, 200, 340, 5);
  p.poly([[78, 196], [110, 188], [142, 196], [126, 206], [94, 206]], "#7a4a2a", 5);
  p.arc(110, 214, 22, 12, 20, 160, 5);
  txt(p, brand, 285, 126, brand === "CLOUD" ? 86 : 92, brand === "CLOUD" ? "#ffffff" : "#c8323a", { stroke: INK, sw: 9 });
  txt(p, "BREAD", 285, 214, 58, brand === "CLOUD" ? "#fff4d6" : "#2f4a7a");
  if (dent > 0) { p.ell(110, 170, 70 * dent, 18 * dent, "rgba(60,40,30,0.3)", 0); }
};

// ---------------- inside the fridge-freezer ----------------
/** the fridge compartment's back panel with everything crammed in (the roommate trusts it with everything), 520 x 900.
 *  Shelves at y 300 / 560 / 780. The milk jug stands on the middle shelf at x 120..200; the gap right of it (x 230..400)
 *  stays empty for his loaf (a card placed by cast.ts) */
export const fridgeInside = (p: Pen) => {
  const g = p.g;
  const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, "#eef6fb"); gr.addColorStop(1, "#cfe2ee");
  g.fillStyle = gr; g.fillRect(0, 0, 520, 900);
  p.ol = 6;
  for (const y of [300, 560, 780]) { rect(p, 0, y, 520, y + 14, "rgba(200,230,245,0.9)", 5); }
  // top shelf: a pair of sneakers (!), a jar, a phone, an apple
  p.poly([[40, 290], [40, 240], [70, 222], [120, 236], [170, 262], [175, 290]], "#e8423a", 6); p.stroke([[60, 248], [110, 252]], 5, "#ffffff");
  p.poly([[180, 290], [180, 246], [210, 228], [260, 242], [305, 266], [310, 290]], "#e8423a", 6); p.stroke([[200, 254], [250, 258]], 5, "#ffffff");
  p.poly(rr(330, 200, 390, 290, 10), "#c8823a", 6); rect(p, 326, 186, 394, 206, "#f2c14a", 5);
  p.poly(rr(410, 230, 460, 290, 6), "#262630", 5); rect(p, 416, 236, 454, 284, "#1f6fd0", 0);
  p.ell(485, 268, 22, 22, "#d8423a", 5);
  // middle shelf: the milk jug, (gap for the loaf), a cereal box, bananas
  p.poly([[120, 560], [120, 440], [140, 410], [140, 380], [180, 380], [180, 410], [200, 440], [200, 560]], "#ffffff", 7);
  rect(p, 140, 372, 180, 386, "#2f6fd0", 5); p.poly(rr(128, 470, 192, 520, 8), "#2f6fd0", 0); txt(p, "MILK", 160, 497, 26, "#ffffff");
  p.poly([[420, 560], [420, 360], [505, 360], [505, 560]], "#f2a83a", 6); p.ell(462, 440, 26, 26, "#fff4d6", 0);
  p.poly([[20, 560], [30, 500], [80, 470], [100, 480], [60, 510], [50, 560]], "#f2d24a", 6);
  // bottom shelf: a book, a remote, a sock, potatoes
  p.poly([[30, 780], [30, 640], [140, 640], [140, 780]], "#2f4f86", 6); rect(p, 46, 670, 124, 696, "#e8c45a", 4);
  p.poly(rr(170, 700, 250, 780, 10), "#3a3d4a", 5); for (let i = 0; i < 4; i++) p.ell(190 + (i % 2) * 36, 718 + Math.floor(i / 2) * 26, 7, 7, "#d8423a", 0);
  p.poly([[280, 780], [290, 690], [330, 690], [330, 740], [380, 760], [380, 780]], "#7b5ac9", 6); p.stroke([[290, 710], [330, 710]], 6, "#ffffff");
  for (let i = 0; i < 4; i++) p.ell(420 + (i % 2) * 44, 752 - Math.floor(i / 2) * 30, 26, 20, "#b88a52", 5);
  // crisper drawer
  rect(p, 20, 800, 500, 890, "rgba(210,235,245,0.8)", 6); p.ell(150, 846, 36, 26, "#6ab04a", 5); p.ell(320, 850, 40, 26, "#d8423a", 5);
};
/** the freezer compartment's back panel: frosty, a stack of the hero's frozen loaves, ice trays, 520 x 900 */
export const freezerInside = (p: Pen) => {
  const g = p.g;
  const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, "#dbeefa"); gr.addColorStop(1, "#b9d8ee");
  g.fillStyle = gr; g.fillRect(0, 0, 520, 900);
  p.ol = 6;
  for (const y of [300, 560, 780]) rect(p, 0, y, 520, y + 14, "rgba(220,240,250,0.95)", 5);
  // the hero's frozen loaves, stacked (bags with frost)
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    const x = 40 + c * 230, y = 470 - r * 74;
    p.poly(rr(x, y, x + 200, y + 80, 30), "#d8c8a8", 6);
    p.poly(rr(x - 4, y - 6, x + 206, y + 86, 32), "rgba(235,245,255,0.5)", 4);
    rect(p, x + 60, y + 24, x + 140, y + 54, "#ffd34a", 4);
  }
  // ice trays, a tub, peas
  for (const x of [40, 280]) { rect(p, x, 720, x + 200, 776, "#e8f4fb", 5); for (let k = 0; k < 6; k++) rect(p, x + 10 + k * 31, 730, x + 36 + k * 31, 766, "#cfe6f6", 3); }
  p.poly(rr(60, 180, 220, 296, 14), "#f2f2f2", 6); p.poly(rr(60, 170, 220, 198, 10), "#d8423a", 5);
  p.poly(rr(280, 210, 460, 296, 16), "#5aa04a", 6);
  // frost on the walls
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${(0.5 + 0.4 * rnd(i, 1)).toFixed(2)})`; g.beginPath(); g.arc(rnd(i, 2) * 520, rnd(i, 3) * 900, 4 + 8 * rnd(i, 4), 0, 7); g.fill(); }
};
/** a jelly in a glass bowl, 400 x 340; wob = sloshing (liquid), set 0..1 = firm and glossy */
export const jelly = (p: Pen, t: number, wob: number, set: number) => {
  p.ol = 8;
  const surf: P2[] = [];
  for (let i = 0; i <= 20; i++) { const x = 70 + 13 * i; surf.push([x, 150 - 70 * set * Math.sin((i / 20) * Math.PI) + wob * 18 * Math.sin(i * 0.9 + t * 14)]); }
  const body: P2[] = [...surf, [330, 250], [300, 300], [100, 300], [70, 250]];
  p.poly(body, mix("#e8423a", "#c8203a", set), 0);
  p.g.fillStyle = `rgba(255,255,255,${(0.2 + 0.35 * set).toFixed(2)})`; p.g.beginPath(); p.g.ellipse(150, 170 - 40 * set, 34, 14, -0.3, 0, 7); p.g.fill();
  // the glass bowl over it
  p.poly([[50, 130], [350, 130], [330, 260], [290, 310], [110, 310], [70, 260]], "rgba(220,240,255,0.25)", 8);
  p.stroke([[70, 140], [86, 250]], 6, "rgba(255,255,255,0.7)");
};
/** the hero's bread board: a wooden board, three soft slices half under a checked tea towel, 520 x 300; towel 0..1 lifts
 *  the towel away; squish 0..1 dents the front slice */
export const breadBoard = (p: Pen, towel: number, squish: number) => {
  p.ol = 8;
  p.poly(rr(20, 200, 500, 290, 20), "#b8823a", 8);
  for (let i = 0; i < 4; i++) p.stroke([[40, 220 + i * 18], [480, 222 + i * 18]], 3, "rgba(110,60,20,0.35)");
  slice(p, 130, 150, 150, 160, 0, 0, 7); slice(p, 260, 145, 150, 160, 0, 0, 7); slice(p, 380, 160, 150, 160, 0, squish, 7);
  if (towel < 1) {
    const lift = 220 * towel, ang = -0.5 * towel;
    const pts: P2[] = [[40, 120 - lift], [480, 100 - lift * 1.2], [500, 210 - lift * 0.6], [30, 230 - lift * 0.4]];
    const rot = (q: P2): P2 => { const c = Math.cos(ang), s = Math.sin(ang); return [40 + (q[0] - 40) * c - (q[1] - 200) * s, 200 + (q[0] - 40) * s + (q[1] - 200) * c]; };
    const tw = pts.map(rot);
    p.poly(tw, "#f4f1ea", 7);
    p.clip(tw, () => { for (let k = 0; k < 9; k++) { const a = rot([60 + k * 52, 80 - lift]), b = rot([60 + k * 52, 260 - lift]); p.stroke([a, b], 14, "rgba(200,50,58,0.6)"); } for (let k = 0; k < 4; k++) { const a = rot([0, 120 + k * 32 - lift]), b = rot([520, 100 + k * 32 - lift]); p.stroke([a, b], 14, "rgba(200,50,58,0.45)"); } });
  }
};
/** a terracotta roof tile, 300 x 200 (the slice is as hard as this) */
export const roofTile = (p: Pen) => {
  p.ol = 8;
  p.poly([[30, 170], [270, 170], [250, 40], [50, 40]], "#c8623a", 8);
  for (let i = 0; i < 3; i++) p.stroke([[80 + i * 70, 50], [70 + i * 74, 160]], 8, "rgba(120,40,20,0.4)");
  p.stroke([[60, 60], [240, 60]], 6, "rgba(255,200,170,0.6)");
};
/** the toast flying up out of the toaster, 300 x 340, spin = rotation (rad), glow = steam */
export const toastPop = (p: Pen, spin: number, steam: number, t: number) => {
  const g = p.g;
  g.save(); g.translate(150, 190); g.rotate(spin); g.translate(-150, -190);
  slice(p, 150, 190, 180, 190, 3, 0, 8);
  g.restore();
  for (let i = 0; i < 3; i++) {
    const pts: P2[] = [];
    for (let y = 90; y > 0; y -= 10) pts.push([110 + i * 40 + 8 * Math.sin(y * 0.1 + t * 9 + i), y]);
    p.stroke(pts, 7, `rgba(255,255,255,${(0.7 * steam).toFixed(2)})`);
  }
};

// ---------------- the giant-slice cutaway ----------------
export type CutState = {
  /** 0 = one big lens, 1 = two lenses stacked (top: on the counter, slow; bottom: in the fridge, fast) */
  two: number;
  heat: number;   // oven glow round the slice
  soak: number;   // granules swell with water into soft loose strands
  lock: number;   // strands line up into hard crystal bundles (top lens in two-lens mode)
  lockB: number;  // bottom lens (fridge) lock
  cold: number;   // fridge cold: blue frost round the edges
  ice: number;    // freezer: the water drops are ice, the strands frozen still
  drops: number;  // water drops visible (stale: trapped inside the crystals)
  temp: number;   // thermometer level 0 (freezer) .. 1 (oven)
};
/** the starch micro-view inside one round lens at (cx, cy) radius r */
const lens = (p: Pen, cx: number, cy: number, r: number, t: number, s: CutState, lock: number, cold: number, icon: "board" | "fridge" | "freezer" | null) => {
  const g = p.g, ice = s.ice;
  const ring: P2[] = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; ring.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  p.poly(ring, mix(mix("#fbefd2", "#ffe2b0", s.heat * (1 - lock)), "#d8ecf8", Math.max(cold * 0.6, ice * 0.85)), 0);
  p.clip(ring, () => {
    // starch: 14 strands. loose (wiggling, soft) -> locked into 3 straight crystal bundles; before soaking they are
    // curled-up granules
    const still = ice > 0.5 ? 0 : 1, tt = still ? t : 0;
    for (let i = 0; i < 14; i++) {
      const bx = cx + r * (rnd(i, 1) - 0.5) * 1.3, by = cy + r * (rnd(i, 2) - 0.5) * 1.3, ang = rnd(i, 3) * 6.28;
      const bundle = i % 3, bcx = cx + r * [-0.42, 0.38, -0.02][bundle], bcy = cy + r * [-0.32, -0.12, 0.44][bundle], bang = [0.5, -0.7, 0.1][bundle];
      const slot = Math.floor(i / 3) - 2;
      const pts: P2[] = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10 - 0.5;
        // granule (tight spiral) -> loose strand
        const sa = k * 1.1 + i, sr = 0.06 * r * (0.3 + 0.7 * (k / 10));
        const gx = bx + sr * Math.cos(sa), gy = by + sr * Math.sin(sa);
        const wig = 0.07 * r * Math.sin(k * 1.4 + tt * 3 + i) * (1 - lock);
        const lx = bx + u * 0.42 * r * Math.cos(ang) - wig * Math.sin(ang), ly = by + u * 0.42 * r * Math.sin(ang) + wig * Math.cos(ang);
        const cxk = bcx + u * 0.36 * r * Math.cos(bang) - slot * 0.045 * r * Math.sin(bang), cyk = bcy + u * 0.36 * r * Math.sin(bang) + slot * 0.045 * r * Math.cos(bang);
        const x1 = lerp(gx, lx, s.soak), y1 = lerp(gy, ly, s.soak);
        pts.push([lerp(x1, cxk, lock), lerp(y1, cyk, lock)]);
      }
      const colLoose = mix("#f2c878", "#f8e4b4", s.soak), colLock = "#ffffff";
      p.line(pts, mix(colLoose, colLock, lock), 0.05 * r * (1 + 0.6 * s.soak * (1 - lock)), true);
      if (ice > 0) p.stroke(pts, 0.02 * r, `rgba(190,225,250,${(0.8 * ice).toFixed(2)})`);
    }
    // crystal bundle frames (hard edges) once locked
    if (lock > 0.4) for (let b = 0; b < 3; b++) {
      const bcx = cx + r * [-0.42, 0.38, -0.02][b], bcy = cy + r * [-0.32, -0.12, 0.44][b], bang = [0.5, -0.7, 0.1][b];
      const hw = 0.22 * r, hh2 = 0.14 * r, c = Math.cos(bang), sn = Math.sin(bang);
      const q = (x: number, y: number): P2 => [bcx + x * c - y * sn, bcy + x * sn + y * c];
      p.poly([q(-hw, -hh2), q(hw, -hh2), q(hw, hh2), q(-hw, hh2)], null, 0);
      p.stroke([q(-hw, -hh2), q(hw, -hh2), q(hw, hh2), q(-hw, hh2), q(-hw, -hh2)], 0.018 * r, `rgba(80,120,170,${((lock - 0.4) / 0.6).toFixed(2)})`);
    }
    // water drops: free (before soaking), absorbed into the strands (soft), squeezed and trapped in the crystals (stale)
    const dropA = clamp01(1 - s.soak * 1.4) + s.drops;
    if (dropA > 0.02) for (let i = 0; i < 12; i++) {
      const free: P2 = [cx + r * (rnd(i, 7) - 0.5) * 1.4, cy + r * (rnd(i, 8) - 0.5) * 1.4 + 0.04 * r * Math.sin(tt * 2 + i)];
      const b = i % 3, trap: P2 = [cx + r * [-0.42, 0.38, -0.02][b] + 0.12 * r * (rnd(i, 9) - 0.5), cy + r * [-0.32, -0.12, 0.44][b] + 0.08 * r * (rnd(i, 10) - 0.5)];
      const [x, y] = s.drops > 0 ? trap : free, d = 0.055 * r * Math.min(1, dropA);
      if (ice > 0.5) {
        p.poly([[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d]], "#e8f6ff", 0.012 * r);
        p.stroke([[x - d * 0.5, y - d * 0.5], [x + d * 0.1, y - d * 0.5]], 0.012 * r, "#ffffff");
      } else {
        p.poly([[x, y - 1.6 * d], [x + d, y], [x + 0.7 * d, y + 0.8 * d], [x - 0.7 * d, y + 0.8 * d], [x - d, y]], "#4aa8ec", 0.01 * r);
        p.dot(x - 0.3 * d, y - 0.2 * d, 0.25 * d, "#d8f0ff");
      }
    }
    // frost creeping in from the rim (fridge cold / freezer)
    const fr = Math.max(cold, ice);
    if (fr > 0.05) for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2, reach = r * (0.08 + 0.2 * fr * rnd(i, 11)), x = cx + (r - reach) * Math.cos(a), y = cy + (r - reach) * Math.sin(a), sz = 0.05 * r * (0.5 + fr);
      for (let k = 0; k < 3; k++) { const an = (k * Math.PI) / 3 + a; p.stroke([[x - sz * Math.cos(an), y - sz * Math.sin(an)], [x + sz * Math.cos(an), y + sz * Math.sin(an)]], 0.012 * r, "rgba(255,255,255,0.95)"); }
    }
    if (ice > 0) { g.fillStyle = `rgba(200,235,255,${(0.28 * ice).toFixed(2)})`; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    if (s.heat > 0 && lock < 0.5) { const gr = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r); gr.addColorStop(0, "rgba(255,150,60,0)"); gr.addColorStop(1, `rgba(255,140,50,${(0.45 * s.heat).toFixed(2)})`); g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
  });
  // the brass lens rim with a glint
  p.ell(cx, cy, r, r, null, 0.07 * r);
  p.arc(cx, cy, r + 0.035 * r, r + 0.035 * r, 0, 360, 0.05 * r, "#d8b04a");
  p.arc(cx, cy, r * 0.86, r * 0.86, 200, 250, 0.03 * r, "rgba(255,255,255,0.7)");
  // what this lens shows, as a little icon on the rim (no words): bread board / fridge / freezer
  if (icon) {
    const ix = cx + 0.8 * r, iy = cy - 0.8 * r, s2 = 0.2 * r;
    p.ell(ix, iy, s2 * 1.15, s2 * 1.15, "#ffffff", 0.03 * r);
    if (icon === "board") { p.poly([[ix - s2 * 0.8, iy + s2 * 0.5], [ix + s2 * 0.8, iy + s2 * 0.5], [ix + s2 * 0.8, iy + s2 * 0.25], [ix - s2 * 0.8, iy + s2 * 0.25]], "#b8823a", 0.02 * r); slice(p, ix, iy - s2 * 0.1, s2, s2 * 0.9, 0, 0, 0.02 * r); }
    else {
      p.poly(rr(ix - s2 * 0.5, iy - s2 * 0.8, ix + s2 * 0.5, iy + s2 * 0.8, s2 * 0.15), icon === "fridge" ? "#eef2f4" : "#cfe6f6", 0.025 * r);
      p.stroke([[ix - s2 * 0.5, iy - (icon === "fridge" ? s2 * 0.25 : -s2 * 0.1)], [ix + s2 * 0.5, iy - (icon === "fridge" ? s2 * 0.25 : -s2 * 0.1)]], 0.02 * r);
      if (icon === "freezer") for (let k = 0; k < 3; k++) { const an = (k * Math.PI) / 3; p.stroke([[ix - s2 * 0.3 * Math.cos(an), iy - s2 * 0.35 - s2 * 0.3 * Math.sin(an)], [ix + s2 * 0.3 * Math.cos(an), iy - s2 * 0.35 + s2 * 0.3 * Math.sin(an)]], 0.02 * r, "#4a8ee0"); }
    }
  }
};
/** the face of the giant slice, 700 x 1000: crust round a crumb field, the thermometer on the right, one or two lenses */
export const breadCut = (p: Pen, t: number, s: CutState) => {
  p.ol = 10;
  const g = p.g;
  const stale = s.drops > 0 && s.ice < 0.1;
  slice(p, 350, 540, 680, 900, stale ? 1 : s.ice > 0.3 ? 4 : 0, 0, 12);
  // oven glow: warm halo inside the crust
  // oven glow / fridge cold, clipped to the slice (the card is transparent round it)
  p.clip(sliceOutline(350, 540, 680, 900), () => {
    if (s.heat > 0) { const gr = g.createRadialGradient(350, 560, 150, 350, 560, 440); gr.addColorStop(0, "rgba(255,160,60,0)"); gr.addColorStop(1, `rgba(255,120,40,${(0.5 * s.heat).toFixed(2)})`); g.fillStyle = gr; g.fillRect(0, 0, 700, 1000); }
    if (s.cold > 0) { const gr = g.createRadialGradient(350, 560, 150, 350, 560, 460); gr.addColorStop(0, "rgba(120,190,255,0)"); gr.addColorStop(1, `rgba(120,190,255,${(0.45 * s.cold).toFixed(2)})`); g.fillStyle = gr; g.fillRect(0, 0, 700, 1000); }
  });
  // thermometer on the right edge (no numbers: the red line drops from the oven to the freezer)
  const tx = 618, ty0 = 300, ty1 = 760;
  p.poly(rr(tx - 26, ty0 - 20, tx + 26, ty1 + 10, 26), "#f4f1ea", 8);
  p.ell(tx, ty1 + 30, 40, 40, s.temp > 0.35 ? "#d8423a" : "#4a8ee0", 8);
  const lvl = lerp(ty1, ty0 + 10, clamp01(s.temp));
  rect(p, tx - 11, lvl, tx + 11, ty1 + 10, s.temp > 0.35 ? "#d8423a" : "#4a8ee0", 0);
  for (let i = 0; i <= 6; i++) p.stroke([[tx - 26, ty0 + i * 76], [tx - 12, ty0 + i * 76]], 5);
  if (s.two < 0.5) lens(p, 330, 560, 250, t, s, s.lock, s.cold, s.ice > 0.3 ? "freezer" : null);
  else {
    lens(p, 320, 380, 165, t, { ...s, cold: 0 }, s.lock, 0, "board");
    lens(p, 320, 760, 165, t, s, s.lockB, s.cold, "fridge");
  }
};

// ---------------- effects ----------------
/** crumbs flying out of a snapped slice, 400 x 400, t 0..1 */
export const fxCrumbs = (p: Pen, t: number) => {
  for (let i = 0; i < 18; i++) {
    const a = rnd(i, 1) * 6.28, d = (40 + 160 * rnd(i, 2)) * t, x = 200 + d * Math.cos(a), y = 200 + d * Math.sin(a) + 220 * t * t;
    const s = 8 + 10 * rnd(i, 3);
    p.poly([[x - s, y - s * 0.6], [x + s * 0.8, y - s], [x + s, y + s * 0.7], [x - s * 0.6, y + s]], rnd(i, 4) < 0.5 ? "#d9c9a0" : "#9c7448", 3);
  }
};
/** a frost cloud bursting out of an opened freezer, 600 x 600, t 0..1 */
export const fxFrost = (p: Pen, t: number, k = 1) => {
  const g = p.g;
  for (let i = 0; i < 16; i++) {
    const a = rnd(i, 1) * 6.28, d = (30 + 220 * rnd(i, 2)) * (0.2 + t), r = (50 + 70 * rnd(i, 3)) * (0.4 + t);
    const x = 300 + d * Math.cos(a), y = 300 + d * Math.sin(a) * 0.7;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const al = (0.75 * k * (1 - t)).toFixed(3);
    gr.addColorStop(0, `rgba(235,246,255,${al})`); gr.addColorStop(1, "rgba(235,246,255,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 10; i++) {
    const a = rnd(i, 5) * 6.28, d = 260 * t * (0.5 + rnd(i, 6)), x = 300 + d * Math.cos(a), y = 300 + d * Math.sin(a), s = 12 + 10 * rnd(i, 7);
    if (t < 0.9) for (let kk = 0; kk < 3; kk++) { const an = (kk * Math.PI) / 3 + t * 3; p.stroke([[x - s * Math.cos(an), y - s * Math.sin(an)], [x + s * Math.cos(an), y + s * Math.sin(an)]], 4, "rgba(255,255,255,0.95)"); }
  }
};
/** toaster glow + heat waves over its slots, 300 x 420 */
export const heatWaves = (p: Pen, t: number, k = 1, col = "255,140,70") => {
  for (let i = 0; i < 3; i++) {
    const x = 80 + i * 70, pts: P2[] = [];
    for (let y = 400; y > 40; y -= 20) pts.push([x + 16 * Math.sin(y * 0.04 + t * 8 + i), y - 60 * ((t + i / 3) % 1)]);
    p.stroke(pts, 12, `rgba(${col},${(0.75 * k).toFixed(3)})`);
  }
};

// ---------------- loaves as cards (sliding onto a shelf, into the freezer, the doorstop) ----------------
/** a loaf side-on, 400 x 240: 5 SOFTY bag, 6 the stale brick (cracked, grey-brown), 7 frozen in its bag, 8 CLOUD bag */
export const loafCard = (p: Pen, kind: number) => {
  p.ol = 8;
  const x0 = 40, x1 = 330, y1 = 200, ys = 120, cx = (x0 + x1) / 2, w = x1 - x0;
  const pts: P2[] = [[x0, y1], [x1, y1], [x1, ys]];
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; pts.push([cx + (w / 2) * Math.cos(a), ys - 90 * Math.sin(a) - 6 * Math.sin(a * 6)]); }
  p.poly(pts, kind === 6 ? "#9c7a52" : kind === 7 ? "#d8c8a8" : "#d99a4a", 9);
  if (kind === 6) {
    for (const c of [[[90, 60], [120, 140], [100, 195]], [[200, 40], [215, 110], [190, 190]], [[290, 80], [270, 160]]] as P2[][]) p.stroke(c, 6, "#5a3e22");
    for (let i = 0; i < 6; i++) p.ell(70 + i * 45, 160 + 10 * Math.sin(i), 8, 5, "rgba(80,60,40,0.4)", 0);
    return;
  }
  for (let i = 0; i < 3; i++) p.stroke([[100 + i * 70, 70], [130 + i * 70, 105]], 9, "rgba(120,70,30,0.7)");
  p.poly([[x0 - 12, y1 + 8], [x1 + 40, y1 + 4], [x1 + 64, 130], [x1 + 36, 20], [x0 - 12, 18]], kind === 7 ? "rgba(235,245,255,0.55)" : "rgba(255,255,255,0.3)", 5);
  p.poly([[x1 + 40, 110], [x1 + 76, 88], [x1 + 76, 150]], kind === 8 ? "#2f6fd0" : "#e8423a", 5);
  p.poly(rr(cx - 80, 105, cx + 80, 170, 12), kind === 8 ? "#4a8ee0" : kind === 7 ? "#e8eef6" : "#ffd34a", 6);
  txt(p, kind === 8 ? "CLOUD" : "SOFTY", cx, 140, 44, kind === 8 ? "#ffffff" : "#c8323a", { stroke: INK, sw: 6 });
  if (kind === 7) for (let i = 0; i < 16; i++) { const x = 50 + rnd(i, 1) * 280, y = 40 + rnd(i, 2) * 150, s = 9; p.stroke([[x - s, y], [x + s, y]], 4, "#ffffff"); p.stroke([[x, y - s], [x, y + s]], 4, "#ffffff"); }
};

/** the Shorts cover's hero prop, 440 x 480: a loaf frozen solid, seen end-on (the bread-slice silhouette reads at phone
 *  size), its body receding to the right, rimed with frost, icicles hanging off it, cold vapour curling up; no lettering */
export const frozenLoafCover = (p: Pen) => {
  p.ol = 10;
  const g = p.g;
  // the loaf's body behind the end face (depth to the right)
  const face = sliceOutline(190, 250, 300, 320), body = face.map(([x, y]) => [x + 90, y - 40] as P2);
  p.poly(body, "#b9824e", 10);
  for (let i = 0; i < 4; i++) p.stroke([[150 + i * 50, 120 - 18 * Math.sin(i)], [210 + i * 50, 95 - 18 * Math.sin(i)]], 9, "rgba(255,255,255,0.75)");
  // the end face: frosted crust ring round an icy crumb
  p.poly(face, "#c8925a", 11);
  p.poly(sliceOutline(190, 258, 250, 266), "#eaf4fb", 0);
  for (let i = 0; i < 26; i++) { const a = i * 2.39, r = Math.sqrt((i + 0.5) / 26) * 100; p.ell(190 + r * Math.cos(a), 270 + r * Math.sin(a) * 0.85, 5 + 3 * rnd(i, 1), 4 + 2 * rnd(i, 2), "rgba(150,185,215,0.55)", 0); }
  // frost rime on the crust edge and ice crystals on the crumb
  for (let i = 0; i < 30; i++) { const q2 = face[Math.floor(rnd(i, 3) * face.length)]; p.dot(q2[0] + (rnd(i, 4) - 0.5) * 14, q2[1] + (rnd(i, 5) - 0.5) * 14, 5 + 5 * rnd(i, 6), "#ffffff"); }
  for (let i = 0; i < 9; i++) {
    const x = 120 + rnd(i, 7) * 150, y = 190 + rnd(i, 8) * 140, s = 12 + 8 * rnd(i, 9);
    for (let k = 0; k < 3; k++) { const an = (k * Math.PI) / 3; p.stroke([[x - s * Math.cos(an), y - s * Math.sin(an)], [x + s * Math.cos(an), y + s * Math.sin(an)]], 5, "#ffffff"); }
  }
  // icicles hanging off the bottom edge
  for (let i = 0; i < 6; i++) { const x = 70 + i * 44 + 8 * rnd(i, 10), y = 405, l = 34 + 34 * rnd(i, 11); p.poly([[x - 11, y], [x + 11, y], [x + 1, y + l]], "#dff1fb", 6); p.stroke([[x - 3, y + 4], [x - 1, y + l * 0.6]], 4, "#ffffff"); }
  // cold vapour curling up off the top
  for (let i = 0; i < 3; i++) {
    const pts: P2[] = [];
    for (let y = 70; y > 0; y -= 8) pts.push([150 + i * 70 + 12 * Math.sin(y * 0.12 + i * 2), y]);
    p.stroke(pts, 10, "rgba(235,246,255,0.85)");
  }
  void g;
};
