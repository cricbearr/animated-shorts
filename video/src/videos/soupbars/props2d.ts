// SOUPBARS 2D props drawn on the character cards (design units, 600 x 1000, soles at y = 975): reaching arms, the
// soup bowl, the jailer's ladle, the SALT jar, and the effect cards (shock lines, sparkle). Arms and hands follow
// RETENTION.md 4g: whole arms from the shoulder, round palms.
import { Pen, OverInfo, INK } from "../../shared/actor/toon";

type P2 = [number, number];
const bez = (a: P2, c: P2, b: P2, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]];
});
const rot = (pts: P2[], a: number, cx: number, cy: number): P2[] => pts.map(([x, y]) => {
  const dx = x - cx, dy = y - cy; return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
});
const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, n = 28): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });

/** a whole arm from the shoulder to the hand H (one outlined curve, the elbow bowing outward), with a round fist */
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
  p.ell(H[0], H[1], 10.5 * u, 9.6 * u, skin, 2.6 * u); // round, no knuckles (RETENTION.md 4g)
};

/** the wooden soup bowl: tilt (rad, + = tipping toward screen-right), fill 0..1 of soup showing */
export const bowl = (p: Pen, x: number, y: number, u: number, tilt: number, fill = 1) => {
  const w = 27 * u, h = 13 * u;
  const cup: P2[] = rot([[x - w, y], ...bez([x - w, y], [x, y + h * 2.1], [x + w, y]).slice(1)], tilt, x, y + h * 0.3);
  p.poly(cup, "#9b6236", 3 * u);
  p.poly(rot([[x - w * 0.8, y + h * 0.35], [x + w * 0.8, y + h * 0.35], [x + w * 0.6, y + h * 0.75], [x - w * 0.6, y + h * 0.75]], tilt, x, y + h * 0.3), "rgba(60,30,12,0.25)", 0);
  p.poly(rot(ellPts(x, y, w, h * 0.42), tilt, x, y + h * 0.3), "#6e3f1f", 3 * u);
  if (fill > 0.05) p.poly(rot(ellPts(x, y + h * 0.05 * (1 - fill), w * (0.78 + 0.18 * fill), h * 0.32 * (0.6 + 0.4 * fill)), tilt, x, y + h * 0.3), "#d0812f", 2 * u);
  if (fill > 0.4) p.ell(...rot([[x - w * 0.25, y - h * 0.02]], tilt, x, y + h * 0.3)[0], 6 * u, 2 * u, "rgba(255,230,180,0.65)", 0);
};

/** the jailer's iron ladle from the hand H at angle a (rad, 0 = pointing screen-right) */
export const ladle = (p: Pen, H: P2, a: number, u: number) => {
  const L = 95 * u, e: P2 = [H[0] + Math.cos(a) * L, H[1] + Math.sin(a) * L];
  p.band([[H[0] - Math.cos(a) * 10 * u, H[1] - Math.sin(a) * 10 * u], e], "#5b5e66", 3.6 * u, 1.6 * u, "round");
  p.ell(e[0] + Math.cos(a) * 12 * u, e[1] + Math.sin(a) * 12 * u, 15 * u, 10 * u, "#3e4148", 3 * u, 0, 360, (a * 180) / Math.PI);
  p.ell(e[0] + Math.cos(a) * 11 * u, e[1] + Math.sin(a) * 11 * u - 2 * u, 9 * u, 4.5 * u, "#6c7079", 0, 0, 360, (a * 180) / Math.PI);
};

/** the big SALT jar (white glazed, a blue band, the word on it); tilt rad, pour 0..1 = salt stream from the mouth */
export const saltJar = (p: Pen, x: number, y: number, u: number, tilt = 0, pour = 0) => {
  const w = 22 * u, h = 44 * u, c = (pts: P2[]) => rot(pts, tilt, x, y);
  p.poly(c([[x - w, y - h * 0.4], [x - w * 1.05, y + h * 0.5], [x - w * 0.8, y + h * 0.6], [x + w * 0.8, y + h * 0.6], [x + w * 1.05, y + h * 0.5], [x + w, y - h * 0.4], [x + w * 0.6, y - h * 0.55], [x - w * 0.6, y - h * 0.55]]), "#f1ede2", 3.4 * u);
  p.poly(c([[x - w * 1.02, y - h * 0.05], [x + w * 1.02, y - h * 0.05], [x + w * 1.04, y + h * 0.28], [x - w * 1.04, y + h * 0.28]]), "#2f63a8", 2.2 * u);
  p.poly(c([[x - w * 0.62, y - h * 0.55], [x + w * 0.62, y - h * 0.55], [x + w * 0.62, y - h * 0.72], [x - w * 0.62, y - h * 0.72]]), "#c9a046", 2.6 * u);
  const g = p.g; g.save(); g.translate(x, y + h * 0.115); g.rotate(tilt);
  g.font = `900 ${Math.round(15 * u)}px Montserrat, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff";
  g.fillText("SALT", 0, 0); g.restore();
  if (pour > 0.02) {
    const m = c([[x, y - h * 0.7]])[0];
    for (let i = 0; i < 14; i++) { const t = (i / 14) * pour; p.dot(m[0] + Math.sin(i * 2.7) * 5 * u + Math.sin(tilt) * 10 * u, m[1] + t * 60 * u, 1.8 * u, "#fbfaf4"); }
  }
};

/** the snapped bar held in the fists: an orange rod with flaking ends (a to b) */
export const barPiece = (p: Pen, a: P2, b: P2, u: number) => {
  p.band([a, b], "#b25a24", 4 * u, 1.6 * u, "round");
  for (let i = 0; i < 6; i++) { const t = i / 5, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; p.dot(x + 4 * u, y, 2.2 * u, i % 2 ? "#e08a3c" : "#7a3410"); }
};

// ---------------- effect cards (drawn on their own 500 x 500 canvas) ----------------
export const fxShock = (g: CanvasRenderingContext2D, t: number) => {
  g.lineCap = "round";
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2, r0 = 150 + 18 * Math.sin(t * 20 + i), r1 = r0 + 60 + 20 * ((i * 7) % 3);
    g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(250 + Math.cos(a) * r0, 250 + Math.sin(a) * r0); g.lineTo(250 + Math.cos(a) * r1, 250 + Math.sin(a) * r1); g.stroke();
    g.strokeStyle = "#fff6c8"; g.lineWidth = 7; g.stroke();
  }
};
export const fxSparkle = (g: CanvasRenderingContext2D, t: number) => {
  const k = Math.sin(Math.min(1, t) * Math.PI), s = 60 + 140 * k;
  g.save(); g.translate(250, 250); g.rotate(t * 1.2);
  g.fillStyle = "#fff7c2"; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.22 : s, a = (i / 8) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke(); g.restore();
};

// ---------------- painted signs ----------------
export const paintNotice = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#ead9b0"; g.beginPath();
  g.moveTo(14, 10); g.lineTo(w - 10, 18); g.lineTo(w - 16, h - 12); g.lineTo(10, h - 18); g.closePath(); g.fill();
  g.strokeStyle = "#8a6a3a"; g.lineWidth = 6; g.stroke();
  g.fillStyle = "#3a2414"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 62px Montserrat, Arial Black, sans-serif"; g.fillText("CRIME:", w / 2, h * 0.22);
  g.font = "900 70px Montserrat, Arial Black, sans-serif"; g.fillText("ONE LOAF", w / 2, h * 0.44);
  // a loaf drawn under the words
  g.fillStyle = "#c98a3c"; g.strokeStyle = "#3a2414"; g.lineWidth = 7;
  g.beginPath(); g.ellipse(w / 2, h * 0.74, 120, 58, 0, Math.PI, 0); g.lineTo(w / 2 + 120, h * 0.8); g.lineTo(w / 2 - 120, h * 0.8); g.closePath(); g.fill(); g.stroke();
  for (const dx of [-60, 0, 60]) { g.beginPath(); g.moveTo(w / 2 + dx - 22, h * 0.68); g.lineTo(w / 2 + dx + 18, h * 0.62); g.stroke(); }
  g.fillStyle = "#5a5a5e"; g.beginPath(); g.arc(w / 2, 26, 9, 0, Math.PI * 2); g.fill();
};
/** tally marks scratched in the stone: n groups of five */
export const paintTally = (g: CanvasRenderingContext2D, w: number, h: number, n: number) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(58,40,26,0.85)"; g.lineCap = "round"; g.lineWidth = 6;
  const cols = 7, gw = w / cols, gh = 74;
  for (let i = 0; i < n; i++) {
    const cx = (i % cols) * gw + 10, cy = Math.floor(i / cols) * gh + 10, j = (k: number) => ((i * 13 + k * 7) % 9) - 4;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx + 8 + k * 11 + j(k) * 0.4, cy + j(k + 1)); g.lineTo(cx + 6 + k * 11 + j(k) * 0.3, cy + 52 + j(k + 2) * 0.5); g.stroke(); }
    g.beginPath(); g.moveTo(cx - 2, cy + 40 + j(5) * 0.5); g.lineTo(cx + 54, cy + 10 + j(6) * 0.5); g.stroke();
  }
};
export const paintLabel = (text: string, col: string) => (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, w, h);
  g.strokeStyle = col; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle";
  const words = text.split(" ");
  // the words stay inside the border whatever the label's shape
  const font = (px: number) => { g.font = `900 ${px}px Montserrat, Arial Black, sans-serif`; }, base = words.length > 1 ? 74 : 96; font(base);
  const k = Math.min(1, (w - 64) / Math.max(...words.map((t) => g.measureText(t).width)), words.length > 1 ? (h - 44) / (82 * words.length) : 1); font(base * k);
  words.forEach((t, i) => g.fillText(t, w / 2, h / 2 + (i - (words.length - 1) / 2) * 82 * k));
};
/** a lightning bolt with a glow (additive) */
export const paintBolt = (g: CanvasRenderingContext2D, w: number, h: number) => {
  let x = w * 0.5, y = 0; const pts: P2[] = [[x, y]];
  let s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  while (y < h) { y += 30 + r() * 50; x += (r() - 0.5) * 90; pts.push([x, y]); }
  for (const [lw, col] of [[38, "rgba(140,170,255,0.25)"], [16, "rgba(200,215,255,0.6)"], [6, "rgba(255,255,255,1)"]] as [number, string][]) {
    g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = "round"; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke();
  }
};
