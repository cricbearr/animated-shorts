// Our own 2D drawings for "Why Phones Die in the Cold" (Canvas2D through the Pen API): the two friends' winter outfits,
// the big phone for inserts (percent / black / REC), the -15° street thermometer, the BATTERY SALE poster, the
// WARMING HUT sign, the round bus-stop sign, the thought bubble with the ride on the map, the battery cutaway (ions
// in the gel, frost creeping in, the voltage needle, the little phone icon), the honey jar, the honey stream, toast,
// falling snow, the snow wave the car throws up, snow caps that pile on heads, and the cold-weather effects.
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

// ---------------- the cast ----------------
/** the hero: orange puffer jacket with the hood up, dark jeans, brown boots */
export const HERO: Outfit = { jacket: "#f08a2c", pants: "#2f3a5a", boots: "#6a4128", hat: "hood", cap: "#f08a2c", skin: "#f0c8a4", buttons: "#f4e6c8", build: "adult" };
/** his friend: teal parka, red knit cap, tall and lean */
export const FRIEND: Outfit = { jacket: "#1f8f8a", pants: "#3b3f52", boots: "#2a2430", hat: "cap", cap: "#d8423a", skin: "#c99067", buttons: "#e8f0ee", build: "tall" };
export const frozen = (o: Outfit): Outfit => ({ ...o, skin: mix(o.skin ?? "#f0c8a4", "#bcd6ee", 0.55) });

// ---------------- the big phone (inserts, the friend's phone at 50 %) ----------------
/** a phone, 300 x 520: mode on (battery + percent), dead (black glass), rec (camera + REC); glow = screen halo */
export const phoneCard = (p: Pen, mode: "on" | "dead" | "rec", pct = 100, glow = 0, crack = 0) => {
  p.ol = 9;
  if (glow > 0 && mode !== "dead") {
    const g = p.g, gr = g.createRadialGradient(150, 260, 40, 150, 260, 260);
    gr.addColorStop(0, `rgba(190,230,255,${0.6 * glow})`); gr.addColorStop(1, "rgba(190,230,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 300, 520);
  }
  p.poly(rr(40, 30, 260, 490, 34), "#262630", 10);
  p.poly(rr(56, 60, 244, 460, 18), mode === "dead" ? "#0c0d14" : mode === "rec" ? "#33475a" : "#1f6fd0", 0);
  p.ell(150, 45, 22, 5, "#11121a", 0);
  if (mode === "dead") {
    const g = p.g;
    g.fillStyle = "rgba(255,255,255,0.14)"; g.beginPath(); g.moveTo(80, 80); g.lineTo(140, 80); g.lineTo(80, 260); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.07)"; g.beginPath(); g.moveTo(160, 80); g.lineTo(180, 80); g.lineTo(110, 300); g.lineTo(90, 300); g.closePath(); g.fill();
  } else if (mode === "rec") {
    p.ell(95, 100, 12, 12, "#ff3b3b", 0);
    txt(p, "REC", 150, 101, 34, "#ffffff", { align: "left" });
    const g = p.g; g.strokeStyle = "#ffffff"; g.lineWidth = 5;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(150 + sx * 70, 260 + sy * 90); g.lineTo(150 + sx * 70, 260 + sy * 130); g.lineTo(150 + sx * 40, 260 + sy * 130); g.stroke(); }
  } else {
    const low = pct <= 20, col = low ? "#ff4a3a" : pct < 45 ? "#ffd34a" : "#5fe07a";
    rect(p, 95, 170, 195, 225, "rgba(0,0,0,0)", 7); rect(p, 195, 186, 206, 209, "#ffffff", 0);
    rect(p, 100, 175, 100 + Math.max(3, 90 * pct / 100), 220, col, 0);
    txt(p, `${Math.round(pct)}%`, 150, 300, 92, "#ffffff", { stroke: "rgba(0,0,0,0.25)", sw: 8 });
  }
  if (crack > 0) for (let i = 0; i < 5; i++) p.stroke([[150, 260], [150 + 120 * Math.cos(i * 1.3), 260 + 160 * Math.sin(i * 1.3)]], 3, "rgba(230,240,255,0.7)");
};

// ---------------- signs ----------------
/** the street thermometer board, 420 x 260: "-15°" in amber LEDs (flash 0..1 brightens it) */
export const tempBoard = (p: Pen, flash = 0) => {
  p.ol = 8;
  p.poly(rr(10, 10, 410, 250, 22), "#2a2e3a", 9);
  p.poly(rr(34, 40, 386, 220, 12), "#120f12", 0);
  const g = p.g, glow = 0.5 + 0.5 * flash;
  g.save(); g.shadowColor = `rgba(255,170,60,${glow})`; g.shadowBlur = 24;
  txt(p, "-15°", 210, 134, 132, flash > 0.5 ? "#ffd27a" : "#ffb24a", { font: "monospace" });
  g.restore();
  txt(p, "TEMP", 210, 236, 22, "#9aa0b0");
};
/** BATTERY SALE poster in the shelter, 500 x 700 */
export const batteryAd = (p: Pen) => {
  p.ol = 8;
  rect(p, 10, 10, 490, 690, "#fff4d6", 9);
  rect(p, 10, 10, 490, 150, "#d8423a", 0);
  txt(p, "BATTERY", 250, 62, 70, "#ffffff");
  txt(p, "SALE", 250, 122, 56, "#ffe27a");
  // a big cartoon battery
  p.poly(rr(160, 230, 340, 560, 26), "#2f8a4a", 9);
  rect(p, 215, 200, 285, 232, "#c9ccd2", 7);
  rect(p, 176, 360, 324, 544, "#5fe07a", 0);
  txt(p, "+", 250, 300, 80, "#ffffff");
  txt(p, "NEW!", 250, 620, 64, "#d8423a", { rot: -0.08 });
  p.poly(rr(10, 10, 490, 690, 4), null, 9);
};
/** WARMING HUT 2 MI -> on a wooden board, 600 x 300 */
export const hutSign = (p: Pen) => {
  p.ol = 9;
  p.poly([[20, 40], [520, 40], [585, 150], [520, 260], [20, 260]], "#a8743e", 10);
  for (let i = 0; i < 4; i++) p.stroke([[30, 80 + i * 50], [520, 84 + i * 50]], 3, "rgba(80,48,24,0.45)");
  txt(p, "WARMING HUT", 285, 118, 62, "#fff4d6", { stroke: INK, sw: 9 });
  txt(p, "2 MI", 285, 200, 64, "#fff4d6", { stroke: INK, sw: 9 });
  // snow on the top edge
  p.poly([[16, 44], [60, 26], [140, 34], [240, 22], [360, 32], [470, 24], [524, 42]], "#f6fbff", 7);
};
/** the round bus-stop sign, 300 x 300 */
export const busStopSign = (p: Pen) => {
  p.ol = 9;
  p.ell(150, 150, 135, 135, "#2f6fd0", 10);
  p.ell(150, 150, 110, 110, "#ffffff", 0);
  txt(p, "BUS", 150, 118, 64, "#2f6fd0");
  txt(p, "STOP", 150, 186, 58, "#2f6fd0");
  p.poly([[40, 70], [90, 30], [150, 18], [210, 30], [260, 70], [200, 52], [150, 46], [100, 52]], "#f6fbff", 6);
};
/** a thought bubble with the ride on a map (a car on a route), 420 x 380 */
export const rideBubble = (p: Pen, t = 0) => {
  p.ol = 8;
  p.ell(60, 340, 16, 13, "#ffffff", 7); p.ell(100, 300, 24, 20, "#ffffff", 7);
  const c: P2[] = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = 1 + 0.08 * Math.sin(a * 7); c.push([240 + 160 * r * Math.cos(a), 150 + 120 * r * Math.sin(a)]); }
  p.poly(c, "#ffffff", 9);
  p.poly(rr(130, 70, 350, 230, 16), "#cfe3c2", 7);
  p.stroke([[140, 180], [340, 120]], 14, "#ffffff"); p.stroke([[230, 76], [250, 224]], 14, "#ffffff");
  p.stroke([[160, 210], [235, 160], [320, 100]], 7, "#2f7ae0");
  const cx = 160 + 150 * ((t * 0.5) % 1), cy = 205 - 100 * ((t * 0.5) % 1);
  p.poly(rr(cx - 22, cy - 13, cx + 22, cy + 11, 7), "#e8423a", 6);
  p.ell(cx - 12, cy + 12, 6, 6, INK, 0); p.ell(cx + 12, cy + 12, 6, 6, INK, 0);
};

// ---------------- the battery cutaway ----------------
/** the inside of the battery, 700 x 1000 (portrait, for the vertical frame): the minus side (dark graphite layers) on
 *  top, the plus side (red) at the bottom, the gel between with the ions (glowing + beads) streaming down. cold 0..1
 *  turns the gel icy-blue and thick (frost creeps in from the edges, the beads slow to a crawl); needle 0..1 = the
 *  VOLTS gauge on top; phonePct = the little phone icon (what the phone believes); sparkle 0..1 = every bead lights
 *  up ("the charge never left") */
export const batteryCut = (p: Pen, t: number, cold: number, needle: number, phonePct: number | null, sparkle = 0) => {
  p.ol = 9;
  const g = p.g, X0 = 60, X1 = 640, G0 = 330, G1 = 810;
  p.poly(rr(20, 150, 680, 990, 44), "#3a3d4a", 10);                       // the cell's case
  rect(p, X0, 190, X1, G0, "#2a2a30", 7);                                 // minus electrode (graphite layers)
  for (let i = 0; i < 5; i++) p.stroke([[X0 + 10, 210 + i * 26], [X1 - 10, 210 + i * 26]], 6, "#4a4a56");
  txt(p, "-", 350, 262, 90, "#9aa0b0");
  rect(p, X0, G1, X1, 950, "#b8423a", 7);                                 // plus electrode
  for (let i = 0; i < 5; i++) p.stroke([[X0 + 10, G1 + 20 + i * 26], [X1 - 10, G1 + 20 + i * 26]], 6, "#d86a5a");
  txt(p, "+", 350, 884, 90, "#ffd0c4");
  const gel = mix("#ffd98a", "#a8d8f4", cold);
  rect(p, X0, G0, X1, G1, gel, 0);
  // thickness: slow viscous bands
  for (let i = 0; i < 6; i++) {
    const y = G0 + 40 + i * 78, pts: P2[] = [];
    for (let x = X0 + 10; x <= X1 - 10; x += 20) pts.push([x, y + 8 * Math.sin(x * 0.03 + t * (4 - 3.6 * cold) + i)]);
    p.stroke(pts, 4 + 9 * cold, `rgba(255,255,255,${(0.18 + 0.25 * cold).toFixed(3)})`);
  }
  // frost creeping in from the edges
  if (cold > 0.05) for (let i = 0; i < 30; i++) {
    const side = i % 4, k = rnd(i, 3), reach = cold * (50 + 110 * rnd(i, 5));
    const x = side === 0 ? X0 + 4 + reach * 0.5 : side === 1 ? X1 - 4 - reach * 0.5 : X0 + 20 + k * (X1 - X0 - 40);
    const y = side === 2 ? G0 + 6 + reach * 0.4 : side === 3 ? G1 - 6 - reach * 0.4 : G0 + 20 + k * (G1 - G0 - 40);
    const sz = 10 + 18 * cold * rnd(i, 7);
    for (let a = 0; a < 3; a++) { const an = (a * Math.PI) / 3; p.stroke([[x - sz * Math.cos(an), y - sz * Math.sin(an)], [x + sz * Math.cos(an), y + sz * Math.sin(an)]], 4, "rgba(255,255,255,0.9)"); }
  }
  // the ions: beads streaming down; the cold slows them to a crawl
  const speed = 1.2 * (1 - 0.92 * cold);
  for (let i = 0; i < 24; i++) {
    const lane = i % 6, u = (rnd(i, 1) + t * speed * (0.8 + 0.4 * rnd(i, 2))) % 1;
    const x = X0 + 55 + lane * 94 + 10 * Math.sin(t * 6 * (1 - cold) + i), y = G0 + 25 + (G1 - G0 - 50) * u;
    if (sparkle > 0) { const gr = g.createRadialGradient(x, y, 0, x, y, 48); gr.addColorStop(0, `rgba(255,236,140,${(0.85 * sparkle).toFixed(3)})`); gr.addColorStop(1, "rgba(255,236,140,0)"); g.fillStyle = gr; g.fillRect(x - 48, y - 48, 96, 96); }
    if (cold < 0.5) p.stroke([[x, y - 22], [x, y - 44]], 4, "rgba(255,255,255,0.6)");             // speed streak
    p.ell(x, y, 16, 16, mix("#ff9a3a", "#ffd27a", sparkle), 5);
    txt(p, "+", x, y + 1, 22, "#ffffff");
  }
  // the gauge (VOLTS) on top
  p.poly(rr(170, 4, 430, 140, 30), "#f4efe4", 8);
  txt(p, "VOLTS", 300, 118, 28, "#3a3d4a");
  for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 + i / 6); p.stroke([[300 + 86 * Math.cos(a), 104 + 86 * Math.sin(a)], [300 + 102 * Math.cos(a), 104 + 102 * Math.sin(a)]], 5, i < 2 ? "#d8423a" : "#3a3d4a"); }
  const na = Math.PI * (1 + Math.max(0.03, Math.min(0.97, needle)));
  p.stroke([[300, 104], [300 + 90 * Math.cos(na), 104 + 90 * Math.sin(na)]], 8, "#d8423a");
  p.ell(300, 104, 12, 12, INK, 0);
  // the little phone icon top-right: what the phone believes
  if (phonePct !== null) {
    p.poly(rr(530, 0, 680, 220, 18), "#262630", 8);
    p.poly(rr(542, 22, 668, 198, 8), phonePct <= 0 ? "#0c0d14" : "#1f6fd0", 0);
    txt(p, `${Math.max(0, Math.round(phonePct))}%`, 605, 112, 46, phonePct <= 20 ? "#ff4a3a" : "#ffffff");
  }
};

// ---------------- honey ----------------
/** the honey jar, 400 x 520: full of golden honey; frost 0..1 (white rime, from the freezer); drip 0..1 = honey
 *  sagging out of the open mouth (the jar is drawn upright; the caller rotates the card to tip it) */
export const honeyJar = (p: Pen, frost: number, drip = 0) => {
  p.ol = 9;
  const body = rr(70, 120, 330, 500, 60);
  p.poly(body, "#f3a826", 10);
  p.clip(body, () => {
    const g = p.g;
    g.fillStyle = "rgba(255,230,140,0.55)"; g.fillRect(100, 150, 50, 320);
    g.fillStyle = "rgba(180,100,10,0.35)"; g.fillRect(270, 140, 60, 360);
    if (frost > 0) { g.fillStyle = `rgba(240,250,255,${0.55 * frost})`; g.fillRect(70, 120, 260, 380); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.8 * frost})`; g.fillRect(80 + rnd(i, 1) * 240, 130 + rnd(i, 2) * 360, 6, 6); } }
  });
  p.poly(body, null, 10);
  rect(p, 105, 70, 295, 125, "#e8e2d4", 8);                                // the open neck
  p.poly(rr(110, 250, 290, 370, 14), "#fff4d6", 7);                         // label
  txt(p, "HONEY", 200, 312, 50, "#a85a10");
  if (drip > 0) p.poly([[150, 72], [250, 72], [240, 72 - 80 * drip], [210, 72 - 110 * drip], [175, 72 - 85 * drip]], "#f3a826", 7);
};
/** a stream of honey falling (golden ribbon with folds), 160 x 600; k = how much has come out (length) */
export const honeyStream = (p: Pen, t: number, k: number) => {
  p.ol = 7;
  const L = 600 * Math.min(1, k), pts: P2[] = [];
  for (let y = 0; y <= L; y += 20) pts.push([80 + 10 * Math.sin(y * 0.03 + t * 12), y]);
  if (pts.length > 1) { p.line(pts, "#f3a826", 34); p.stroke(pts.map(([x, y]) => [x - 8, y] as P2), 6, "rgba(255,236,160,0.8)"); }
};
/** toast on a plate, 420 x 260, honey 0..1 = the golden puddle spreading on it */
export const toast = (p: Pen, honey: number) => {
  p.ol = 8;
  p.ell(210, 200, 200, 52, "#f4f1ea", 8);
  p.poly([[100, 60], [320, 60], [340, 90], [330, 200], [90, 200], [80, 90]], "#d99a4a", 8);
  p.poly([[116, 80], [304, 80], [318, 100], [310, 186], [110, 186], [100, 100]], "#f2d08a", 0);
  if (honey > 0) p.ell(210, 135, 90 * honey, 42 * honey, "#f3a826", 5);
};

// ---------------- snow ----------------
/** falling snow, 540 x 960, one depth layer; off 0..1 scrolls it down (wraps) */
export const snowfall = (p: Pen, seed: number, off: number, size: number, n: number, alpha = 0.9) => {
  const g = p.g;
  for (let i = 0; i < n; i++) {
    const x = rnd(seed, i) * 540 + 16 * Math.sin(off * 6.28 * 2 + i), y = ((rnd(seed, i + 500) + off) % 1) * 1000 - 20, r = size * (0.6 + 0.6 * rnd(seed, i + 900));
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${alpha})`); gr.addColorStop(0.6, `rgba(255,255,255,${alpha * 0.8})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};
/** the snow wave a sliding car throws up, 900 x 520, t 0..1 */
export const snowWave = (p: Pen, t: number) => {
  const g = p.g, k = Math.sin(Math.PI * Math.min(1, t)) ;
  for (let i = 0; i < 70; i++) {
    const a = Math.PI * (0.05 + 0.9 * rnd(i, 1)), d = (120 + 360 * rnd(i, 2)) * (0.3 + 0.9 * t), r = (26 + 40 * rnd(i, 3)) * (0.6 + 0.6 * k);
    const x = 450 + d * Math.cos(a) * (rnd(i, 4) < 0.5 ? -1 : 1), y = 500 - d * Math.sin(a) * 0.9 + 160 * t * t;
    g.fillStyle = `rgba(250,253,255,${(0.95 * (1 - Math.max(0, t - 0.6) / 0.4)).toFixed(3)})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};
/** a little snow cap that piles on a head / shoulder, 300 x 160, k 0..1 grows it */
export const snowCap = (p: Pen, k: number) => {
  const h = 20 + 100 * k;
  p.poly([[20, 150], [60, 150 - h * 0.7], [110, 150 - h], [170, 150 - h * 0.95], [230, 150 - h * 0.75], [280, 150]], "#f6fbff", 7);
  p.stroke([[70, 150 - h * 0.55], [140, 150 - h * 0.78]], 6, "rgba(190,215,240,0.8)");
};

// ---------------- effects ----------------
/** shiver lines either side of a head, 400 x 300 */
export const fxShiver = (p: Pen, t: number) => {
  const j = 8 * Math.sin(t * 50);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const x = 200 + s * (130 + k * 26) + j, y = 90 + k * 50;
    p.stroke([[x, y], [x + s * 10, y + 14], [x, y + 28], [x + s * 10, y + 42]], 8);
  }
};
/** a cold breath puff (white, soft), 300 x 240 */
export const fxBreath = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const r = (26 + 16 * i) * (0.4 + 0.8 * t), x = 40 + 60 * i * (0.4 + t), y = 140 - 16 * i * t;
    p.ell(x, y, r, r * 0.8, `rgba(245,250,255,${(0.85 * (1 - t)).toFixed(3)})`, 0);
  }
};
/** rising heat waves (warmth), 300 x 420 */
export const heatWaves = (p: Pen, t: number, k = 1, col = "255,140,70") => {
  for (let i = 0; i < 3; i++) {
    const x = 80 + i * 70, pts: P2[] = [];
    for (let y = 400; y > 40; y -= 20) pts.push([x + 16 * Math.sin(y * 0.04 + t * 8 + i), y - 60 * ((t + i / 3) % 1)]);
    p.stroke(pts, 12, `rgba(${col},${(0.75 * k).toFixed(3)})`);
  }
};
