// 2D effect cards for the beer flood (our own drawings, Canvas2D through the Pen API): the foam lip on the wave crest,
// beer splashes, the gush from a burst tap, the clerk's thought bubble (hoops have slipped before), candle flames,
// the tavern's hanging sign (a tankard pictogram, no text), the excise office's window view and the refund paper.
import { Pen, INK } from "./toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const PORTER = "#5b3417", PORTER_MID = "#7f4a22", PORTER_LIT = "#a8692f", FOAM = "#f6ead0", FOAM_SH = "#d9c39a";

/** foam lip curling over the crest, on an 800 x 300 canvas (bottom edge = crest line); t animates the lumps */
export const fxFoam = (p: Pen, seed: number, t: number) => {
  const g = p.g;
  // brown curl under the foam (the wave face rolling forward)
  g.beginPath(); g.moveTo(0, 300); g.lineTo(0, 210);
  for (let i = 0; i <= 16; i++) { const x = (800 * i) / 16; g.lineTo(x, 200 - 18 * Math.sin(i * 1.3 + t * 3 + seed)); }
  g.lineTo(800, 300); g.closePath(); g.fillStyle = PORTER_MID; g.fill();
  // lumpy foam: overlapping cream discs, shadowed bellies, plum ink ring
  const n = 11;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const x = 30 + (740 * i) / (n - 1) + 18 * (rnd(seed, i) - 0.5), r = 58 + 34 * rnd(seed, i + 40) + 6 * Math.sin(t * 4 + i);
    const y = 205 - 40 * rnd(seed, i + 80) - 8 * Math.sin(t * 3 + i * 0.7);
    if (pass === 0) p.ell(x, y, r + 6, r * 0.78 + 6, INK, 0);
    else { p.ell(x, y, r, r * 0.78, FOAM, 0); p.ell(x + 6, y + r * 0.32, r * 0.78, r * 0.36, FOAM_SH, 0); }
  }
  for (let i = 0; i < 7; i++) p.dot(60 + i * 110 + 30 * rnd(seed, i + 9), 120 + 50 * rnd(seed, i + 19) - 10 * Math.sin(t * 5 + i), 9, FOAM);
};

/** beer splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxBeerSplash = (p: Pen, t: number, seed = 1) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 300 : 150) * rise * (0.7 + 0.3 * Math.sin(i * 1.7 + seed));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], PORTER_LIT, 10);
    p.poly(pts.slice(3, 16).map(([x, y]) => [x, y + 40 * rise] as P2).concat([[c + 200, size - 110], [c - 200, size - 110]]), PORTER_MID, 0);
    p.ell(c, size - 100, 360, 46, FOAM, 10);
  }
  for (let i = 0; i < 9; i++) {
    const a = rad(200 + i * 16), d = 120 + 380 * t, y = size - 170 + d * Math.sin(a) + 520 * t * t, r = 28 * (1 - t) + 7;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, i % 3 ? PORTER_LIT : FOAM, 7);
  }
};

/** gush from a burst tap on an 800 x 500 canvas: the jet leaves at the left edge (x 20, y 160) and lands bottom right */
export const fxGush = (p: Pen, t: number) => {
  const g = p.g, w = 70 + 10 * Math.sin(t * 20);
  const path = (k: number): P2[] => Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [20 + 640 * u, 160 + k + 300 * u * u - 40 * u]; });
  const top = path(-w / 2), bot = path(w / 2).reverse();
  p.poly([...top, ...bot], PORTER_LIT, 9);
  p.line(path(-w * 0.15).slice(1, 13), FOAM, 10, false);
  // landing foam
  for (let i = 0; i < 6; i++) p.ell(600 + 34 * i * Math.cos(i * 2.1 + t * 9), 450 - 18 * Math.abs(Math.sin(i * 1.7 + t * 11)), 40 - 3 * i, 24, i % 2 ? FOAM : FOAM_SH, 6);
  void g;
};

/** thought bubble on a 600 x 500 canvas: three slipped iron hoops lying on the floor, each with a tally stroke */
export const fxThought = (p: Pen, k = 1) => {
  for (const [x, y, r] of [[120, 470, 16], [175, 420, 24]] as const) p.ell(x, y, r, r, "#ffffff", 7);
  p.ell(330, 220, 250, 175, "#ffffff", 9);
  const n = Math.max(0, Math.min(3, Math.round(3 * k)));
  for (let i = 0; i < n; i++) {
    const x = 210 + i * 120, y = 250;
    p.ell(x, y, 50, 18, null, 12);
    p.ell(x, y, 50, 18, null, 0);
    p.g.strokeStyle = "#4a4f5c"; p.g.lineWidth = 7; p.g.beginPath(); p.g.ellipse(x, y, 50, 18, 0, 0, Math.PI * 2); p.g.stroke();
    p.stroke([[x - 8, 150], [x + 6, 110]], 12);
  }
};

/** candle flame + glow on a 160 x 320 canvas (flame base at y 300) */
export const fxFlame = (p: Pen, t: number, seed: number) => {
  const g = p.g, sway = 6 * Math.sin(t * 7 + seed * 2.3) + 3 * Math.sin(t * 13 + seed);
  const gr = g.createRadialGradient(80, 220, 4, 80, 220, 80);
  gr.addColorStop(0, "rgba(255,214,140,0.55)"); gr.addColorStop(1, "rgba(255,190,110,0)");
  g.fillStyle = gr; g.fillRect(0, 120, 160, 200);
  const tip: P2 = [80 + sway, 140 - 8 * Math.sin(t * 9 + seed)];
  const pts: P2[] = [];
  for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI * 2, r = 30; pts.push([80 + r * Math.cos(a), 270 + r * 0.9 * Math.sin(a)]); }
  p.poly([[50, 262], tip, [110, 262], ...pts.filter(([, y]) => y >= 262)], "#ffc94a", 5);
  p.poly([[66, 268], [80 + sway * 0.5, 200], [94, 268], [80, 292]], "#fff2c2", 0);
  p.stroke([[80, 300], [80, 280]], 5);
};

/** hanging tavern sign on a 420 x 360 canvas: bracket, chains, board with a foaming tankard pictogram (no text) */
export const fxTavernSign = (p: Pen) => {
  p.stroke([[10, 30], [410, 30]], 14);
  p.stroke([[80, 30], [80, 80]], 6); p.stroke([[340, 30], [340, 80]], 6);
  p.poly([[40, 80], [380, 80], [380, 340], [40, 340]], "#2f5a48", 10);
  p.poly([[60, 100], [360, 100], [360, 320], [60, 320]], null, 5);
  // tankard
  p.poly([[150, 170], [260, 170], [266, 300], [144, 300]], "#c9cdd3", 8);
  p.arc(146, 235, 30, 40, 90, 270, 12);
  for (const [x, r] of [[160, 26], [205, 32], [250, 26]] as const) p.ell(x, 168, r, 20, "#f6ecd3", 6);
};

/** the excise office window view on a 600 x 800 canvas: rooftops of St Giles over a brown flooded street */
export const fxWindowView = (p: Pen) => {
  const g = p.g;
  const sky = g.createLinearGradient(0, 0, 0, 500); sky.addColorStop(0, "#6a9fe0"); sky.addColorStop(1, "#cfe0f2");
  g.fillStyle = sky; g.fillRect(0, 0, 600, 800);
  const roofs: [number, number, number, string][] = [[-20, 330, 170, "#c47a5c"], [140, 290, 150, "#ddbd78"], [280, 340, 160, "#ecdab2"], [430, 300, 190, "#cc9a6c"]];
  for (const [x, y, w, c] of roofs) {
    p.poly([[x, 800], [x, y], [x + w / 2, y - 70], [x + w, y], [x + w, 800]], c, 7);
    p.poly([[x - 6, y + 4], [x + w / 2, y - 74], [x + w + 6, y + 4]], "#8f97a8", 7);
    for (let k = 0; k < 2; k++) p.poly([[x + 25 + k * 70, y + 50], [x + 60 + k * 70, y + 50], [x + 60 + k * 70, y + 110], [x + 25 + k * 70, y + 110]], "#2f3a52", 5);
  }
  p.poly([[440, 120], [470, 120], [470, 300], [440, 300]], "#b5543c", 6); // the brewery chimney
  p.poly([[0, 560], [600, 545], [600, 800], [0, 800]], "#6b3d1c", 8);
  for (let i = 0; i < 6; i++) p.line([[20 + i * 30, 600 + i * 34], [300 + i * 40, 592 + i * 34], [580, 600 + i * 34]], "#e9d7b0", 6, false);
};

/** the refund paper on a 512 x 640 canvas: ruled lines (no text), a seal ribbon; `stamped` adds the red stamp mark */
export const refundPaper = (g: CanvasRenderingContext2D, stamped: boolean) => {
  g.fillStyle = "#f4ecd6"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "rgba(60,40,30,0.55)"; g.lineWidth = 6;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(60, 110 + i * 46); g.lineTo(i % 3 === 2 ? 300 : 452, 110 + i * 46); g.stroke(); }
  g.fillStyle = "#c9a25a"; g.beginPath(); g.arc(110, 560, 40, 0, Math.PI * 2); g.fill();
  if (stamped) {
    g.save(); g.translate(350, 540); g.rotate(-0.18);
    g.strokeStyle = "#c22f38"; g.lineWidth = 14; g.strokeRect(-110, -48, 220, 96);
    g.lineWidth = 10; g.beginPath(); g.moveTo(-70, 0); g.lineTo(-20, 30); g.lineTo(70, -30); g.stroke(); // a tick, no words
    g.restore();
  }
  g.strokeStyle = "#2b1d24"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 630);
};
