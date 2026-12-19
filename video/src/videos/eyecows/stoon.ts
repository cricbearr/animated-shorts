// Our own 2D drawings for "Why He Painted Eyes on His Cows' Butts" (Canvas2D through the Pen API): the cast's outfits,
// the paintbrush and the reaching arms drawn on the rig (FrontOpts.over), the paint bucket, the thorn branch, the kid's
// cupped hands, and the prop / effect cards: the MISSING board, the broken rope, the cowbell, the explainer card (top
// view: the real eyes' and the painted eyes' sight lines, the lion giving up), and KC peeking over the fence (his cameo).
import { Pen, INK, Outfit, OverInfo } from "./toon";
import { txt } from "./ftoon";
import { drawMascot } from "../../shared/mascot";
import { cowTop, lionTop, spline } from "./animals";

type P2 = [number, number];
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const rr = (x0: number, y0: number, x1: number, y1: number, r: number, n = 6): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) { const t = ((a + (90 * i) / n) * Math.PI) / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return pts;
};
const bez = (a: P2, k: P2, b: P2, n = 12): P2[] => { const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], o: P2[] = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); } return o; };

// ---------------- the cast (all invented) ----------------
/** the farmer: a wide straw hat, a sky-blue short-sleeved shirt, khaki trousers, a calm face */
export const FARMER: Outfit = { jacket: "#3f8ee0", pants: "#c8a46a", boots: "#5a3a26", hat: "bush", cap: "#e8c66a", skin: "#8a5636", sleeve: "short", noButtons: false, buttons: "#f4f1ea", build: "lean", armInk: true };
/** the neighbour: stout, a red checked shirt, a yellow cap, a big moustache */
export const NEIGHBOR: Outfit = { jacket: "#d8402a", pants: "#3a4a6a", boots: "#3a2a22", hat: "cap", cap: "#f2c23a", moustache: "#2a1a14", bushy: true, skin: "#a8683e", build: "stout", print: { col: "#a82a1a", kind: "check" }, armInk: true };
/** the village kid: an orange tee, a green cap */
export const KID: Outfit = { jacket: "#f08a2c", pants: "#2f5f9a", boots: "#f4f1ea", hat: "cap", cap: "#2f9a5a", skin: "#7a4a2e", build: "kid", sleeve: "short", noButtons: true, armInk: true };
/** the kid's mum in the kitchen */
export const MUM: Outfit = { jacket: "#f2c94a", pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#1d1614", bun: "#1d1614", dress: "#2f9aa0", skin: "#8a5636", armInk: true };
/** villagers in the crowd */
export const VILLAGERS: Outfit[] = [
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#1d1614", skin: "#7a4a2e", sleeve: "short" },
  { jacket: "#e8c44a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#1d1614", bun: "#1d1614", dress: "#c25a7a", skin: "#9a6040" },
  { jacket: "#2f9a8a", pants: "#5a4a3a", boots: "#4a3426", hat: "cap", cap: "#e8503a", skin: "#6a3e26" },
  { jacket: "#e87a9a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a1d18", bun: "#2a1d18", dress: "#5a7ac8", skin: "#8a5636" },
  { jacket: "#5d8a3a", pants: "#3b3f52", boots: "#4a3426", hat: "bald", moustache: "#d8d4cc", skin: "#7a4a2e", build: "stout" },
];
export const PAINT = "#fbf8f0";

// ---------------- arms and held things (FrontOpts.over, canvas units) ----------------
/** one arm from the shoulder to hand target H; the elbow drops down and out */
export const reach = (p: Pen, g: OverInfo, side: 0 | 1, H: P2, hand = true) => {
  const S = g.sh[side], dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1, L = Math.max(0.5 * g.HH, 0.515 * d);
  const b = Math.sqrt(Math.max(0, L * L - (d * d) / 4)) * 0.75, out = side ? 1 : -1;
  let nx = -dy / d, ny = dx / d;
  if (ny * 1.0 + nx * out * 0.8 < 0) { nx = -nx; ny = -ny; }
  const E: P2 = [(S[0] + H[0]) / 2 + nx * b, (S[1] + H[1]) / 2 + ny * b];
  const c = bez(S, E, H); p.stroke(c, 14 * g.u, INK); p.stroke(c, 9.4 * g.u, g.armCol);
  if (hand) fist(p, H, g.u, g.skin);
};
export const fist = (p: Pen, H: P2, u: number, col: string) => {
  p.ell(H[0], H[1], 11 * u, 10 * u, col, 2.6 * u);
  for (const k of [-1, 0, 1]) p.stroke([[H[0] + k * 4.8 * u, H[1] - 1 * u], [H[0] + k * 4.8 * u, H[1] + 6 * u]], 1.4 * u);
};
/** a big house-painting brush held in one hand: the bristle tip lands on `tip` (canvas units), the handle runs back
 *  toward the shoulder; wet = white paint on the bristles */
export const brushHeld = (p: Pen, g: OverInfo, side: 0 | 1, tip: P2, wet = 1, len = 1.35) => {
  const u = g.u, S = g.sh[side], dx = S[0] - tip[0], dy = S[1] - tip[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
  const L = 74 * u * len, grip: P2 = [tip[0] + ux * L, tip[1] + uy * L], neck: P2 = [tip[0] + ux * 26 * u, tip[1] + uy * 26 * u];
  // the handle, the metal ferrule, the bristles
  p.band([neck, [grip[0] + ux * 24 * u, grip[1] + uy * 24 * u]], "#c8823a", 7 * u, 2 * u, "round");
  const fw = 16 * u, f0: P2 = [neck[0] + ux * 2 * u, neck[1] + uy * 2 * u], f1: P2 = [tip[0] + ux * 16 * u, tip[1] + uy * 16 * u];
  p.poly([[f0[0] + nx * fw * 0.7, f0[1] + ny * fw * 0.7], [f1[0] + nx * fw, f1[1] + ny * fw], [f1[0] - nx * fw, f1[1] - ny * fw], [f0[0] - nx * fw * 0.7, f0[1] - ny * fw * 0.7]], "#c8ccd8", 2.4 * u);
  const br: P2[] = [[f1[0] + nx * fw, f1[1] + ny * fw], [tip[0] + nx * fw * 1.05, tip[1] + ny * fw * 1.05], [tip[0] - ux * 3 * u, tip[1] - uy * 3 * u], [tip[0] - nx * fw * 1.05, tip[1] - ny * fw * 1.05], [f1[0] - nx * fw, f1[1] - ny * fw]];
  p.poly(br, wet > 0.5 ? PAINT : "#6a4a2a", 2.6 * u);
  if (wet > 0.5) p.dot(tip[0] - ux * 2 * u + nx * 4 * u, tip[1] + 6 * u, 3.2 * u, PAINT);
  reach(p, g, side, grip);
};
/** a thorny acacia branch held up overhead in both hands (canvas units; k 0 = at the chest, 1 = high, swung to the left) */
export const branchHeld = (p: Pen, g: OverInfo, k: number) => {
  const u = g.u, y = g.chin - (0.2 + 1.0 * k) * g.HH, x = 300 - 30 * u * k;
  const a: P2 = [x - 130 * u, y + 18 * u], b: P2 = [x + 130 * u, y - 18 * u];
  thornBranch(p, a, b, u, 7);
  reach(p, g, 0, [x - 46 * u, y + 7 * u]); reach(p, g, 1, [x + 46 * u, y - 5 * u]);
};
/** a thorny branch from a to b: a crooked brown stick, side twigs, long white thorns, a few small leaves */
export const thornBranch = (p: Pen, a: P2, b: P2, u: number, seed: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (t: number, o = 0): P2 => [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o];
  const main = [0, 0.25, 0.5, 0.75, 1].map((t, i) => at(t, (hh(i, seed) - 0.5) * 14 * u));
  p.line(main, "#7a4a2a", 9 * u, true);
  for (let i = 0; i < 7; i++) {
    const t = 0.1 + 0.8 * (i / 6), s = i % 2 ? 1 : -1, r = at(t), e: P2 = [r[0] + (ux * 0.4 + nx * s) * 46 * u, r[1] + (uy * 0.4 + ny * s) * 46 * u];
    p.line([r, e], "#7a4a2a", 4.5 * u, true);
    for (let k = 0; k < 3; k++) { const q: P2 = [r[0] + (e[0] - r[0]) * (0.3 + 0.3 * k), r[1] + (e[1] - r[1]) * (0.3 + 0.3 * k)]; p.stroke([q, [q[0] + nx * s * 13 * u - ux * 4 * u, q[1] + ny * s * 13 * u - uy * 4 * u]], 3 * u, "#f4ecd8"); }
    if (i % 3 === 0) p.ell(e[0], e[1], 9 * u, 5 * u, "#6a9a3a", 2 * u, 0, 360, (Math.atan2(e[1] - r[1], e[0] - r[0]) * 180) / Math.PI);
  }
};
/** the kid's hands cupped round the mouth (mooing) */
export const cupped = (p: Pen, g: OverInfo) => {
  const u = g.u, y = g.hc + 0.22 * g.HH;
  reach(p, g, 0, [300 - 26 * u, y], false); reach(p, g, 1, [300 + 26 * u, y], false);
  for (const s of [-1, 1]) p.poly([[300 + s * 10 * u, y - 16 * u], [300 + s * 34 * u, y - 22 * u], [300 + s * 40 * u, y + 14 * u], [300 + s * 12 * u, y + 18 * u]], g.skin, 2.6 * u);
};
/** the paint bucket held by its wire handle, hanging from one hand */
export const bucketHeld = (p: Pen, g: OverInfo, side: 0 | 1, sway: number) => {
  const u = g.u, S = g.sh[side], o = side ? 1 : -1, H: P2 = [S[0] + o * 16 * u, g.hip + 0.12 * g.HH];
  reach(p, g, side, H);
  p.g.save(); p.g.translate(H[0], H[1]); p.g.rotate(sway * 0.2); p.g.translate(-H[0], -H[1]);
  p.stroke(bez([H[0] - 26 * u, H[1] + 34 * u], [H[0], H[1] - 6 * u], [H[0] + 26 * u, H[1] + 34 * u]), 3 * u, "#5a5a66");
  p.poly([[H[0] - 30 * u, H[1] + 32 * u], [H[0] + 30 * u, H[1] + 32 * u], [H[0] + 25 * u, H[1] + 84 * u], [H[0] - 25 * u, H[1] + 84 * u]], "#e8edf4", 2.6 * u);
  p.poly([[H[0] - 30 * u, H[1] + 32 * u], [H[0] + 30 * u, H[1] + 32 * u], [H[0] + 29 * u, H[1] + 40 * u], [H[0] - 29 * u, H[1] + 40 * u]], PAINT, 2 * u);
  p.stroke([[H[0] - 12 * u, H[1] + 40 * u], [H[0] - 12 * u, H[1] + 56 * u]], 4 * u, PAINT);
  p.g.restore();
};

// ---------------- prop and effect cards ----------------
/** the village board: MISSING: 3 COWS, three cow doodles on it, 600 x 760 (the post at the bottom) */
export const missingBoard = (p: Pen) => {
  p.poly([[276, 420], [324, 420], [330, 760], [270, 760]], "#8a5a34", 9);
  p.poly(rr(30, 30, 570, 470, 26), "#c8925a", 12);
  p.poly(rr(56, 56, 544, 444, 18), "#f6ecd4", 7);
  for (let i = 0; i < 4; i++) p.ell(56 + (i % 2) * 488, 56 + Math.floor(i / 2) * 388, 10, 10, "#7a7a86", 4);
  txt(p, "MISSING:", 300, 132, 92, "#c8323a", { maxW: 440 });
  txt(p, "3 COWS", 300, 244, 110, "#2a2430", { maxW: 440 });
  for (let i = 0; i < 3; i++) {
    const x = 150 + 150 * i, y = 360;
    p.ell(x, y, 50, 30, "#ffffff", 6); p.ell(x + 46, y - 18, 20, 16, "#ffffff", 5);
    for (const k of [-1, 1]) p.stroke([[x + k * 30, y + 26], [x + k * 30, y + 50]], 6);
    p.stroke([[x - 54, y - 36], [x + 70, y + 46]], 8, "#c8323a");
  }
};
/** KEEP OUT, THIEVES! tied to the neighbour's fence, 520 x 300 */
export const keepOut = (p: Pen) => {
  p.poly(rr(20, 30, 500, 270, 18), "#f2c23a", 11);
  for (const x of [70, 450]) { p.stroke([[x, 30], [x - 10, 0]], 6, "#5a3a26"); p.dot(x, 40, 9, "#5a3a26"); }
  txt(p, "KEEP OUT,", 260, 110, 74, "#2a2430", { maxW: 420 });
  txt(p, "THIEVES!", 260, 206, 92, "#c8323a", { maxW: 420 });
};
/** the snapped rope dangling from the stake, 200 x 400; swing -1..1 */
export const brokenRope = (p: Pen, swing: number) => {
  const pts = spline([[100, 20], [104 + 10 * swing, 120], [110 + 30 * swing, 230], [118 + 46 * swing, 330]], false, 8);
  p.line(pts, "#d8b46a", 16, true);
  const e = pts[pts.length - 1];
  for (let i = 0; i < 5; i++) p.stroke([[e[0], e[1]], [e[0] + (i - 2) * 9, e[1] + 30 + 8 * hh(i, 3)]], 5, "#d8b46a");
};
/** a cowbell on its leather strap lying in the grass, 300 x 260 */
export const cowbell = (p: Pen) => {
  p.stroke(spline([[40, 210], [80, 160], [160, 150], [250, 190]], false, 8), 16, INK);
  p.stroke(spline([[40, 210], [80, 160], [160, 150], [250, 190]], false, 8), 10, "#8a4a2a");
  p.poly([[110, 120], [190, 120], [222, 236], [78, 236]], "#d8a43a", 10);
  p.poly([[118, 132], [140, 132], [128, 226], [96, 226]], "rgba(255,248,210,0.7)", 0);
  p.ell(150, 240, 18, 12, "#5a4a3a", 6);
};
/** KC peeking over the top of the thorn fence (the cameo): his head and two hands on the branches, 500 x 360 */
export const kcPeek = (p: Pen, up: number) => {
  const g = p.g;
  g.save(); g.translate(250, 220 + 210 * (1 - up)); g.scale(1.1, 1.1); g.translate(-300, -760);
  drawMascot(g, { pose: "peek", expr: "shock", look: -0.4 });
  g.restore();
};

// ---------------- the explainer card (top view), 1000 x 1000 ----------------
/** k: 0..1 story progress of the card: 0-0.3 the lion sneaks up behind a plain cow (its real eyes look ahead, a blind
 *  spot behind), 0.3-0.6 the cow turns and spots it -> the lion gives up; 0.6-1 a painted cow: the fake eyes "watch"
 *  the blind spot, the lion stops before it even starts */
export const explainer = (p: Pen, k: number, painted: boolean) => {
  const g = p.g;
  g.fillStyle = "#cfe0a0"; g.fillRect(0, 0, 1000, 1000);
  for (let i = 0; i < 260; i++) { const x = hh(i, 1) * 1000, y = hh(i, 2) * 1000; p.stroke([[x, y], [x + 6, y - 18]], 4, "rgba(90,130,40,0.5)"); p.stroke([[x + 8, y], [x + 16, y - 14]], 3, "rgba(240,250,200,0.6)"); }
  const cx = 500, cy = 420;
  // the sight cones: the real eyes look forward (up), the painted eyes "look" backwards (down)
  const cone = (a0: number, a1: number, r: number, col: string, oy: number) => {
    g.save(); g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy + oy); for (let i = 0; i <= 20; i++) { const a = a0 + ((a1 - a0) * i) / 20; g.lineTo(cx + r * Math.cos(a), cy + oy + r * Math.sin(a)); } g.closePath(); g.fill(); g.restore();
  };
  const spotted = painted ? k > 0.45 : k > 0.5;
  cone(-Math.PI / 2 - 0.85, -Math.PI / 2 + 0.85, 420, "rgba(255,240,120,0.55)", -120);
  if (painted) cone(Math.PI / 2 - 0.75, Math.PI / 2 + 0.75, 380, spotted ? "rgba(255,120,80,0.55)" : "rgba(255,240,120,0.5)", 110);
  cowTop(p, cx, cy, 0.95, painted ? 0 : 5, painted);
  // the lion: creeps up the middle from the bottom; stops and turns away when spotted
  const u = Math.min(1, k / 0.45), ly = 960 - 300 * u, back = spotted ? Math.min(1, (k - (painted ? 0.45 : 0.5)) / 0.4) : 0;
  lionTop(p, cx + 40 * Math.sin(u * 6) * (1 - back) + 120 * back, ly + 160 * back, 0.7, back * 2.6);
  if (spotted) {
    const x = cx + 40, y = ly - 120 + 160 * back, s = Math.min(1, back * 4);
    txt(p, "!", x, y, 160 * s, "#ffe23a", { stroke: INK, sw: 18 });
  }
};
export { rr };
