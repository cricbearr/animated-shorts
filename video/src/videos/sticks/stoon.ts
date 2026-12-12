// Our own 2D drawings for "The Stick That Caught a Thief" (a traditional folk tale retold; every design is ours):
// the cast's outfits (Birbal, the emperor, ten servants with the thief among them, two guards), props (the shoe, the
// turned-out pocket, the "grows one finger" ghost, wood shavings, the flying turban, the falling ring), emotion cards
// (Zzz, highlight circle) and the in-world text gags: the "SEARCHED ✓" stamp, the "ROYAL RING" plaque, the numbered
// stick rack (1-10), plus the textures of the palace (jali lattice, the throne niche, the night window).
import { Pen, INK, Outfit, mix } from "./toon";
import { txt, RED } from "./ftoon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rect = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string, ol = 8) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, ol);

// ---------------- the cast ----------------
/** Birbal (the hero): tall and lean, green angarkha to the knee, gold sash, saffron turban with a red roll and a teal
 *  brooch, a thin black moustache */
export const BIRBAL: Outfit = { jacket: "#2f7a5a", pants: "#f4efe4", boots: "#8a4a2a", hat: "turban", turban: { col: "#f0a030", band: "#c8323a", jewel: "#2fa0a0" },
  moustache: "#2a1e1a", belt: "#e8c45a", buttons: "#e8c45a", skin: "#d9a077", skirt: { col: "#2f7a5a", len: 0.62 }, build: "lean" };
/** the emperor (never named): stout, red brocade robe with a gold sash, white turban with a ruby brooch and a white plume */
export const EMPEROR: Outfit = { jacket: "#b8323a", pants: "#f4efe4", boots: "#e8c45a", hat: "turban", turban: { col: "#f6f1e4", band: "#e8c45a", jewel: "#c8323a", plume: "#f6f1e4" },
  moustache: "#3a2418", sash: "#e8c45a", buttons: "#e8c45a", belt: "#e8c45a", skin: "#e0aa80", skirt: { col: "#b8323a", len: 0.78 }, build: "stout" };
/** the emperor red-faced with rage (L4) */
export const EMPEROR_RED: Outfit = { ...EMPEROR, skin: mix("#e0aa80", "#e2554a", 0.5) };
/** the thief: one of the ten, lean, mustard kurta, a small maroon turban, thin moustache */
export const THIEF: Outfit = { jacket: "#d89a3a", pants: "#efe6d2", boots: "#6a4426", hat: "turban", turban: { col: "#8a2a3a" }, moustache: "#2a1e1a",
  skin: "#c99067", skirt: { col: "#d89a3a", len: 0.45 }, noButtons: true, build: "lean" };
/** the thief once his turban has flown off (L17): bald with side tufts */
export const THIEF_BARE: Outfit = { ...THIEF, hat: "bald", hair: "#2a1e1a" };
/** the ten servants (index 6 is the thief): cotton kurtas, some with a vest, plain turbans or bare heads */
export const THIEF_I = 6;
export const SERVANTS: Outfit[] = [
  { jacket: "#e8dcc4", pants: "#efe6d2", boots: "#6a4426", hat: "turban", turban: { col: "#f4efe4" }, skin: "#d9a077", skirt: { col: "#e8dcc4", len: 0.45 }, noButtons: true, vest: "#5a6a8a" },
  { jacket: "#9ab0c8", pants: "#efe6d2", boots: "#5a3b2a", hat: "hair", hair: "#1d1614", skin: "#c99067", skirt: { col: "#9ab0c8", len: 0.45 }, noButtons: true, build: "stout" },
  { jacket: "#c9b48a", pants: "#efe6d2", boots: "#6a4426", hat: "turban", turban: { col: "#c8643f" }, moustache: "#2a1e1a", skin: "#e0aa80", skirt: { col: "#c9b48a", len: 0.45 }, noButtons: true },
  { jacket: "#e0c8a8", pants: "#efe6d2", boots: "#5a3b2a", hat: "bald", hair: "#5a5048", skin: "#d9a077", skirt: { col: "#e0c8a8", len: 0.45 }, noButtons: true, vest: "#7a3a3a", build: "stout" },
  { jacket: "#a8b8a0", pants: "#efe6d2", boots: "#6a4426", hat: "turban", turban: { col: "#e8dcc4" }, skin: "#c99067", skirt: { col: "#a8b8a0", len: 0.45 }, noButtons: true, build: "lean" },
  { jacket: "#d4b8a0", pants: "#efe6d2", boots: "#5a3b2a", hat: "hair", hair: "#2a1e1a", moustache: "#2a1e1a", skin: "#e0aa80", skirt: { col: "#d4b8a0", len: 0.45 }, noButtons: true },
  THIEF,
  { jacket: "#b8c4d4", pants: "#efe6d2", boots: "#6a4426", hat: "turban", turban: { col: "#4a6a8a" }, skin: "#d9a077", skirt: { col: "#b8c4d4", len: 0.45 }, noButtons: true, build: "stout" },
  { jacket: "#e8dcc4", pants: "#efe6d2", boots: "#5a3b2a", hat: "hair", hair: "#3a2418", skin: "#c99067", skirt: { col: "#e8dcc4", len: 0.45 }, noButtons: true, vest: "#3f6a4a" },
  { jacket: "#c4a888", pants: "#efe6d2", boots: "#6a4426", hat: "turban", turban: { col: "#f4efe4" }, moustache: "#5a5048", skin: "#e0aa80", skirt: { col: "#c4a888", len: 0.45 }, noButtons: true },
];
/** a palace guard: navy coat, red vest, red turban with a gold roll, a big moustache */
export const GUARD: Outfit = { jacket: "#2f3f6a", pants: "#efe6d2", boots: "#3a2418", hat: "turban", turban: { col: "#c8323a", band: "#e8c45a" }, moustache: "#1d1614",
  vest: "#c8323a", belt: "#e8c45a", skin: "#c99067", skirt: { col: "#2f3f6a", len: 0.5 }, build: "stout", buttons: "#e8c45a" };

// ---------------- emotion / effect cards ----------------
export const fxZzz = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1;
    txt(p, "Z", 90 + 120 * u + 15 * Math.sin(u * 8), 250 - 210 * u, 50 + 50 * u, `rgba(255,255,255,${(Math.sin(Math.PI * u)).toFixed(3)})`, { stroke: `rgba(36,23,38,${(Math.sin(Math.PI * u)).toFixed(3)})`, sw: 10 });
  }
};
/** a hand-drawn highlight circle that draws itself on (k 0..1) and wobbles, 400 x 400 */
export const fxCircle = (p: Pen, k: number, t: number) => {
  const pts: P2[] = [], n = Math.max(2, Math.round(64 * Math.min(1, k * 1.15)));
  for (let i = 0; i <= n; i++) { const a = -1.9 + (i / 64) * Math.PI * 2.15, r = 160 + 8 * Math.sin(a * 3 + t * 6); pts.push([200 + r * Math.cos(a), 200 + r * 0.92 * Math.sin(a)]); }
  p.stroke(pts, 20, INK); p.stroke(pts, 12, "#ffd84a");
};
/** the rubber-stamp gag: a red "SEARCHED ✓" impression slapped on (k 0..1: drops in big, lands with a squash), 500 x 260 */
export const fxStamp = (p: Pen, k: number) => {
  const s = k < 0.5 ? 1.6 - 1.2 * (k / 0.5) : 1 + 0.08 * Math.sin((k - 0.5) * 18) * (1 - k);
  const g = p.g;
  g.save(); g.translate(250, 130); g.rotate(-0.14); g.scale(s, s); g.translate(-250, -130);
  g.globalAlpha = Math.min(1, k * 3);
  const col = "#c8203a";
  p.ol = 0;
  for (const [o, w] of [[12, 12], [30, 5]] as const) {
    const pts: P2[] = [[20 + o, 30 + o], [480 - o, 30 + o], [480 - o, 230 - o], [20 + o, 230 - o], [20 + o, 30 + o]];
    p.stroke(pts, w, col);
  }
  txt(p, "SEARCHED", 215, 134, 68, col, { maxW: 330 });
  p.stroke([[392, 130], [414, 160], [452, 92]], 16, col);
  g.globalAlpha = 1; g.restore(); p.ol = 12;
};
/** a jutti (curled-toe slipper) held up, sole toward us, 300 x 240 */
export const shoe = (p: Pen) => {
  p.poly([[30, 150], [70, 92], [150, 70], [230, 78], [262, 60], [284, 34], [292, 64], [266, 120], [220, 168], [120, 186], [44, 184]], "#b8323a", 8);
  p.poly([[70, 140], [110, 104], [180, 92], [232, 100], [214, 140], [130, 160]], "#2a1a1a", 0);
  for (let i = 0; i < 6; i++) p.dot(84 + 26 * i, 172 - 4 * Math.sin(i), 5, "#e8c45a");
  p.stroke([[60, 120], [150, 84], [236, 86]], 4, "#e8c45a");
};
/** a turned-out pocket: an empty white lining flopping out, 200 x 220; t wiggles it */
export const pocketOut = (p: Pen, t: number) => {
  const w = 8 * Math.sin(t * 14);
  p.poly([[40, 20], [160, 20], [170 + w, 120], [140 + w, 200], [60 + w, 200], [30 + w, 120]], "#f6f1e4", 7);
  p.stroke([[60, 60], [140, 60]], 3, "#d4ccb8");
  p.dot(110 + w, 160, 4, "#d4ccb8");
};
/** "the thief's stick will grow exactly one finger longer": a dashed ghost extension growing on a stick's top, a finger
 *  measuring it and an up arrow; 300 x 500; k 0..1 grows it */
export const growGhost = (p: Pen, k: number, t: number) => {
  const top = 330, ext = 110 * Math.min(1, k * 1.3);
  const g = p.g;
  g.save(); g.setLineDash([16, 12]); g.lineWidth = 6; g.strokeStyle = "#fff3b0";
  g.strokeRect(130, top - ext, 40, ext); g.restore();
  p.ell(150, top - ext, 20, 6, "rgba(255,243,176,0.5)", 0);
  if (k > 0.4) { // the measuring finger beside it
    const a = Math.min(1, (k - 0.4) / 0.3);
    g.globalAlpha = a;
    p.poly([[196, top - ext + 4], [252, top - ext - 2], [258, top + 4], [200, top + 8]], "#e0aa80", 6);
    p.ell(200, top - ext / 2 + 4, 10, ext / 2 + 4, "#e0aa80", 6);
    p.stroke([[204, top - ext + 30], [214, top - ext + 30]], 3, INK);
    g.globalAlpha = 1;
  }
  // the up arrow, bobbing
  const ay = top - ext - 60 - 10 * Math.sin(t * 6);
  p.poly([[150, ay - 60], [196, ay], [168, ay], [168, ay + 50], [132, ay + 50], [132, ay], [104, ay]], "#ffd84a", 7);
};
/** wood shavings and the cut-off end piece in a little heap, 300 x 200 */
export const shavings = (p: Pen) => {
  for (let i = 0; i < 9; i++) {
    const x = 60 + 180 * rnd(71, i), y = 110 + 50 * rnd(73, i), r = 16 + 12 * rnd(79, i);
    p.arc(x, y, r, r * 0.6, 200 + 40 * rnd(83, i), 520, 7, "#e6c48e");
    p.arc(x, y, r, r * 0.6, 200 + 40 * rnd(83, i), 520, 2.5, "#8a5a34");
  }
  p.poly([[110, 150], [190, 132], [196, 156], [116, 174]], "#9a6a3e", 6);
  p.ell(193, 144, 9, 12, "#e6c48e", 4);
};
/** the thief's maroon turban flying off, tumbling; 300 x 240 */
export const turbanFly = (p: Pen) => {
  p.ell(150, 140, 110, 70, "#8a2a3a", 8);
  for (let k = 0; k < 4; k++) p.arc(150, 150 + 10 * k - 20, 105, 50, 200, 340, 4, "#6a1e2c");
  p.stroke([[60, 120], [30, 90], [50, 60]], 14, INK); p.stroke([[60, 120], [30, 90], [50, 60]], 8, "#8a2a3a");
};
/** the emperor's gold ring with a ruby (flat card), 240 x 240; spin 0..1 squashes it */
export const ring2D = (p: Pen, spin = 0) => {
  const sx = 0.35 + 0.65 * Math.abs(Math.cos(spin * Math.PI * 2));
  p.g.save(); p.g.translate(120, 130); p.g.scale(sx, 1); p.g.translate(-120, -130);
  p.ell(120, 140, 80, 78, "#e8c45a", 10);
  p.ell(120, 140, 56, 54, "rgba(0,0,0,0)", 0);
  p.g.globalCompositeOperation = "destination-out"; p.ell(120, 140, 50, 48, "#000000", 0); p.g.globalCompositeOperation = "source-over";
  p.ell(120, 140, 50, 48, null, 8);
  p.ell(120, 58, 28, 26, "#c8323a", 8);
  p.dot(112, 50, 6, "#ffffff");
  p.stroke([[66, 110], [80, 92]], 6, "#fff3b0");
  p.g.restore();
};

/** wood chips and curls flying off the knife blade (the cover's cut), 300 x 300: they spray up and to the right */
export const fxChips = (p: Pen) => {
  for (let i = 0; i < 9; i++) {
    const a = rad(-80 + 70 * rnd(101, i)), d = 40 + 110 * rnd(103, i), x = 60 + Math.cos(a) * d * 1.3, y = 220 + Math.sin(a) * d;
    if (i % 3 === 0) { p.arc(x, y, 14, 9, 30, 300, 8, "#e6c48e"); p.arc(x, y, 14, 9, 30, 300, 2.5, "#8a5a34"); }
    else { const r = rad(rnd(107, i) * 180); p.poly([[x - 9 * Math.cos(r), y - 9 * Math.sin(r)], [x + 9 * Math.cos(r), y + 9 * Math.sin(r)], [x + 9 * Math.cos(r) + 3, y + 9 * Math.sin(r) + 4], [x - 9 * Math.cos(r) + 3, y - 9 * Math.sin(r) + 4]], "#e6c48e", 3); }
  }
  for (let i = 0; i < 4; i++) p.stroke([[40, 230 - 12 * i], [70 + 12 * i, 200 - 20 * i]], 4, "rgba(255,240,200,0.8)"); // speed ticks off the blade
};

// ---------------- signs and painted textures ----------------
/** the little brass plaque at the ring's cushion: "ROYAL RING", 400 x 140 */
export const ringPlaque = (p: Pen) => {
  rect(p, 10, 10, 390, 130, "#c9a24a", 8);
  rect(p, 26, 24, 374, 116, "#e8c45a", 3);
  txt(p, "ROYAL RING", 200, 72, 52, "#5a3a1a", { maxW: 330 });
};
/** the front of the stick rack: ten painted numbers 1-10, slot spacing `step` px, 2048 x 128 */
export const rackFront = (p: Pen, n: number, step: number, x0: number) => {
  rect(p, 0, 0, 2048, 128, "#7a4a2a", 0);
  for (let i = 0; i < 40; i++) p.stroke([[0, 10 + 3 * i + 6 * Math.sin(i)], [2048, 12 + 3 * i]], 1.5, "rgba(40,20,10,0.25)");
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step;
    p.ell(x, 64, 44, 44, "#f4efe4", 6);
    txt(p, String(i + 1), x, 66, 56, "#5a2a1a");
  }
};
/** the jali lattice: a star-and-hexagon stone screen; holes are transparent (alphaTest), 512 x 512 tiles */
export const jali = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#e2b48a"; g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = "destination-out";
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const cx = 64 + 128 * i, cy = 64 + 128 * j, pts: P2[] = [];
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, r = k % 2 ? 26 : 50; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    p.poly(pts, "#000000", 0);
    for (const [dx, dy] of [[64, 0], [0, 64]]) p.ell(cx + dx, cy + dy, 10, 10, "#000000", 0);
  }
  g.globalCompositeOperation = "source-over";
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const cx = 64 + 128 * i, cy = 64 + 128 * j, pts: P2[] = [];
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, r = k % 2 ? 29 : 53; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    p.poly(pts, null, 5);
  }
};
/** the painted niche behind the throne: a cusped arch with a floral vine, 1024 x 1400 */
export const throneNiche = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 1400);
  gr.addColorStop(0, "#2a3f7a"); gr.addColorStop(1, "#1d2c58");
  const arch: P2[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI * (i / 40), cusp = 18 * Math.abs(Math.sin(a * 7));
    arch.push([512 - Math.cos(a) * (420 - cusp), 560 - Math.sin(a) * (440 - cusp) - (i === 20 ? 60 : 0)]);
  }
  const pts: P2[] = [[92, 1400], ...arch, [932, 1400]];
  p.path(pts, true); g.fillStyle = gr; g.fill();
  p.poly(pts, null, 14);
  p.stroke(pts.slice(1, -1).map(([x, y]) => [512 + (x - 512) * 1.06, 560 + (y - 560) * 1.06] as P2), 22, "#e8c45a");
  for (let i = 0; i < 26; i++) { // the vine: leaves and flowers climbing both sides
    const s = i % 2 ? 1 : -1, y = 1340 - 40 * i, x = 512 + s * (300 - 6 * Math.max(0, i - 14) * 4) + 30 * Math.sin(i);
    p.ell(x, y, 26, 14, "#3a8a5a", 4, 0, 360, 30 * s);
    if (i % 3 === 0) { for (let k = 0; k < 5; k++) p.ell(x + 22 * Math.cos(k * 1.26), y + 22 * Math.sin(k * 1.26), 13, 13, "#e8c45a", 3); p.dot(x, y, 9, "#c8323a"); }
  }
  for (let i = 0; i < 40; i++) p.dot(140 + 744 * rnd(91, i), 700 + 600 * rnd(93, i), 4, "rgba(232,196,90,0.6)");
};
/** the view through the quarters' window at night: a big moon over palace domes and stars, 800 x 700 */
export const nightView = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 700);
  gr.addColorStop(0, "#0e1840"); gr.addColorStop(0.7, "#24366e"); gr.addColorStop(1, "#3a4a86");
  g.fillStyle = gr; g.fillRect(0, 0, 800, 700);
  for (let i = 0; i < 50; i++) p.dot(800 * rnd(5, i), 420 * rnd(7, i), 2 + 2 * rnd(9, i), "rgba(255,250,220,0.9)");
  g.fillStyle = "rgba(255,240,190,0.25)"; g.beginPath(); g.arc(560, 170, 120, 0, Math.PI * 2); g.fill();
  p.ell(560, 170, 74, 74, "#fff6d8", 0);
  p.ell(538, 156, 12, 10, "#f0e2b8", 0); p.ell(582, 190, 16, 12, "#f0e2b8", 0);
  const sil = "#141c3a";
  const dome = (x: number, w: number, y: number) => {
    const pts: P2[] = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI * (i / 20); pts.push([x - Math.cos(a) * w, y - Math.sin(a) * w * 1.1 - (i === 10 ? w * 0.35 : 0)]); }
    p.poly([...pts, [x + w, 700], [x - w, 700]], sil, 0);
    p.stroke([[x, y - w * 1.45], [x, y - w * 1.75]], 6, sil);
  };
  rect(p, 0, 520, 800, 700, sil, 0);
  dome(180, 110, 520); dome(470, 70, 540); dome(680, 90, 530);
  for (const x of [40, 330, 770]) { rect(p, x - 14, 330, x + 14, 700, sil, 0); p.ell(x, 330, 22, 30, sil, 0); }
  for (let i = 0; i < 6; i++) p.ell(120 + 110 * i, 600, 8, 12, "rgba(255,200,110,0.8)", 0);
};
/** sunrise through the hall's arches: a pale gold sky over the gardens, 800 x 700 */
export const dawnView = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 700);
  gr.addColorStop(0, "#f4b88a"); gr.addColorStop(0.55, "#ffd89a"); gr.addColorStop(1, "#fff0c8");
  g.fillStyle = gr; g.fillRect(0, 0, 800, 700);
  g.fillStyle = "rgba(255,255,230,0.6)"; g.beginPath(); g.arc(420, 520, 140, 0, Math.PI * 2); g.fill();
  p.ell(420, 520, 70, 70, "#fffbe8", 0);
  for (let i = 0; i < 5; i++) p.ell(120 + 150 * i, 610 + 20 * Math.sin(i), 70, 40, "#5a8a5a", 0);
  for (let i = 0; i < 4; i++) p.ell(140 + 180 * i, 180 + 40 * rnd(3, i), 90, 18, "rgba(255,236,210,0.8)", 0);
};
/** the day view through the hall's arches: blue sky, a garden with cypresses and a pool, 800 x 700 */
export const dayView = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 700);
  gr.addColorStop(0, "#4f8cdb"); gr.addColorStop(0.7, "#a9c8ec"); gr.addColorStop(1, "#d8e6f4");
  g.fillStyle = gr; g.fillRect(0, 0, 800, 700);
  for (let i = 0; i < 4; i++) { p.ell(120 + 190 * i, 140 + 30 * rnd(5, i), 80, 26, "#fbf8f1", 0); p.ell(150 + 190 * i, 128 + 30 * rnd(5, i), 50, 22, "#ffffff", 0); }
  rect(p, 0, 520, 800, 700, "#6aa05a", 0);
  for (let i = 0; i < 7; i++) { const x = 60 + 115 * i; p.ell(x, 470, 22, 90, "#2f6a42", 4); }
  rect(p, 200, 590, 600, 640, "#6ab0d8", 4);
};
export { mix, RED, rad };
