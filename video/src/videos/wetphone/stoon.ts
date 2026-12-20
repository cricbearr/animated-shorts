// Our own 2D drawings for "Why He Never Puts a Wet Phone in Rice" (Canvas2D through the Pen API): the cast's outfits,
// the reaching arms and held things drawn on the rig (FrontOpts.over: phones, the rice bag, a spoon and bowl, a tie),
// and the prop / effect cards: a generic phone (no brand) with its screens (dead, "Good morning!", the interview call),
// flying rice grains, water drips, the INTERVIEW 9 AM sticky note, the RICE 10 KG label, the clock face, the window
// views (the backyard pool by day, by night, in the morning), the sneaker of the sand analogy, the explainer card (a
// phone cut open: water hiding inside, rice stuck outside, grains in the port) and KC peeking over the sill (cameo).
import { Pen, INK, Outfit, OverInfo } from "./toon";
import { txt } from "./ftoon";
import { drawMascot } from "../../shared/mascot";

type P2 = [number, number];
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const rr = (x0: number, y0: number, x1: number, y1: number, r: number, n = 6): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) { const t = ((a + (90 * i) / n) * Math.PI) / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return pts;
};
const bez = (a: P2, k: P2, b: P2, n = 12): P2[] => { const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], o: P2[] = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); } return o; };

// ---------------- the cast (all invented) ----------------
/** the hero: calm, lean, a teal short-sleeved shirt with white dots, sand trousers, dark curly hair */
export const HERO: Outfit = { jacket: "#1f9e9a", pants: "#d8b886", boots: "#f4f1ea", hat: "hair", hair: "#2a1d18", skin: "#c98a5e", sleeve: "short", print: { col: "#e8fbf6", kind: "dots" }, build: "lean", armInk: true };
/** his buddy: stout and loud, an orange tee, blue jeans, a ginger quiff */
export const BUDDY: Outfit = { jacket: "#f2782c", pants: "#3a5a9a", boots: "#e84a3a", hat: "quiff", hair: "#c8582a", skin: "#f2c6a0", sleeve: "short", noButtons: true, build: "stout", armInk: true };
/** the buddy dressed for the interview call: a white shirt (the tie is drawn on), messy hair */
export const BUDDY_SHIRT: Outfit = { ...BUDDY, jacket: "#f4f6fa", buttons: "#c8cdd8", noButtons: false, sleeve: undefined };
/** party guests */
export const GUESTS: Outfit[] = [
  { jacket: "#e84a8a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#1d1614", bun: "#1d1614", dress: "#f2c94a", skin: "#8a5636", armInk: true },
  { jacket: "#5a7ae8", pants: "#2f3446", boots: "#f4f1ea", hat: "cap", cap: "#f2c23a", skin: "#a8683e", sleeve: "short", noButtons: true, armInk: true },
  { jacket: "#8ad04a", pants: "#3b3f52", boots: "#5a3a26", hat: "hair", hair: "#e8c070", skin: "#f2d0b0", sleeve: "short", noButtons: true, armInk: true },
  { jacket: "#b05ad8", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a1d18", bun: "#2a1d18", dress: "#2fb8a0", skin: "#6a3e26", armInk: true },
  { jacket: "#f2c23a", pants: "#2f5f9a", boots: "#e84a3a", hat: "cap", cap: "#e8483a", skin: "#c98a5e", sleeve: "short", noButtons: true, print: { col: "#e8483a", kind: "dots" }, armInk: true },
  { jacket: "#3fb8a0", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#c8582a", bun: "#c8582a", dress: "#f26a9a", skin: "#f2c6a0", armInk: true },
  { jacket: "#e8483a", pants: "#2f3446", boots: "#f4f1ea", hat: "quiff", hair: "#1d1614", skin: "#8a5636", sleeve: "short", noButtons: true, print: { col: "#ffffff", kind: "flowers" }, armInk: true },
  { jacket: "#f6f2e8", pants: "#5a7ae8", boots: "#3a2a22", hat: "bald", moustache: "#5a4030", skin: "#e8b48a", build: "stout", sleeve: "short", noButtons: true, armInk: true },
];
/** the buddy at night: striped pyjamas, the quiff flattened by the pillow */
export const BUDDY_PJ: Outfit = { ...BUDDY, jacket: "#8aa8e8", pants: "#8aa8e8", print: { col: "#5a78c8", kind: "check" }, sleeve: undefined, noButtons: false, buttons: "#f4f1ea", boots: "#3a4a8a" };
export const RICE = "#fbf6ea", RICE_SH = "#e4dcc6";
export const WATER = "#7fd0f2";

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
/** an open flat palm (seen from above, fingers to `dir`): for the tap on the palm */
export const palm = (p: Pen, H: P2, u: number, col: string, dir = 1) => {
  p.ell(H[0], H[1], 16 * u, 11 * u, col, 2.6 * u);
  for (let k = 0; k < 4; k++) p.ell(H[0] + dir * 18 * u, H[1] - 7 * u + k * 4.6 * u, 8 * u, 2.6 * u, col, 2 * u);
  p.ell(H[0] - dir * 2 * u, H[1] - 12 * u, 5 * u, 7 * u, col, 2 * u, 0, 360, -30 * dir);
};

export type Screen = "dead" | "glow" | "morning" | "call" | "rice" | "off";
/** a phone (no brand): centre c, height h (canvas units), rotation rot (rad); screen; wet 0..1 adds drips; port marks the
 *  charging port on the bottom edge (grains = rice stuck in it) */
export const phone2D = (p: Pen, c: P2, h: number, rot: number, screen: Screen, wet = 0, grains = 0, seed = 0) => {
  const g = p.g, w = h * 0.5, r = h * 0.09, ol = Math.max(2, h * 0.035);
  g.save(); g.translate(c[0], c[1]); g.rotate(rot);
  p.poly(rr(-w / 2, -h / 2, w / 2, h / 2, r), "#2c3040", ol);
  const sx = w / 2 - h * 0.035, sy = h / 2 - h * 0.04;
  const scr = rr(-sx, -sy, sx, sy, r * 0.7);
  if (screen === "dead" || screen === "off" || screen === "rice") {
    p.poly(scr, "#151824", 0);
    g.fillStyle = "rgba(255,255,255,0.10)"; g.beginPath(); g.moveTo(-sx, -sy * 0.2); g.lineTo(sx * 0.3, -sy); g.lineTo(sx, -sy); g.lineTo(-sx, sy * 0.4); g.closePath(); g.fill();
  } else if (screen === "morning" || screen === "glow") {
    p.clip(scr, () => {
      const gr = g.createLinearGradient(0, -sy, 0, sy); gr.addColorStop(0, "#ffb35a"); gr.addColorStop(0.55, "#ffe08a"); gr.addColorStop(1, "#8fd4ff");
      g.fillStyle = gr; g.fillRect(-sx, -sy, 2 * sx, 2 * sy);
      g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(0, sy * 0.3, sx * 0.55, Math.PI, 0); g.fill();
      for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; p.stroke([[sx * 0.7 * Math.cos(a), sy * 0.3 + sx * 0.7 * Math.sin(a)], [sx * 0.9 * Math.cos(a), sy * 0.3 + sx * 0.9 * Math.sin(a)]], h * 0.012, "#fff6c8"); }
      if (screen === "morning") {
        txt(p, "7:30", 0, -sy * 0.62, h * 0.12, "#ffffff", { stroke: "#c86a2a", sw: h * 0.012 });
        txt(p, "Good", 0, -sy * 0.3, h * 0.085, "#3a2a40", { maxW: sx * 1.8 });
        txt(p, "morning!", 0, -sy * 0.12, h * 0.085, "#3a2a40", { maxW: sx * 1.8 });
      }
    });
  } else if (screen === "call") {
    p.clip(scr, () => {
      g.fillStyle = "#cfe4f2"; g.fillRect(-sx, -sy, 2 * sx, 2 * sy);
      // the interviewer: an invented friendly face in an office
      g.fillStyle = "#e8ddc8"; g.fillRect(-sx, sy * 0.1, 2 * sx, sy);
      p.poly([[-sx * 0.7, sy], [-sx * 0.55, sy * 0.25], [sx * 0.55, sy * 0.25], [sx * 0.7, sy]], "#3a4a6a", h * 0.01);
      p.ell(0, -sy * 0.08, sx * 0.42, sx * 0.5, "#c98a5e", h * 0.01);
      p.ell(0, -sy * 0.3, sx * 0.44, sx * 0.24, "#3a2a20", 0, 180, 360);
      p.dot(-sx * 0.15, -sy * 0.1, h * 0.012); p.dot(sx * 0.15, -sy * 0.1, h * 0.012);
      p.arc(0, -sy * 0.0, sx * 0.14, sx * 0.08, 20, 160, h * 0.008);
      p.poly(rr(-sx * 0.95, -sy * 0.96, sx * 0.95, -sy * 0.72, h * 0.02), "#2f6ae0", 0);
      txt(p, "INTERVIEW", 0, -sy * 0.84, h * 0.06, "#ffffff", { maxW: sx * 1.7 });
      p.ell(0, sy * 0.8, sx * 0.2, sx * 0.2, "#e8443a", h * 0.008);
    });
  }
  // camera dot and the port slot at the bottom
  p.dot(0, -sy + h * 0.025, h * 0.012, "#0c0e16");
  p.poly(rr(-w * 0.14, h / 2 - ol * 0.5, w * 0.14, h / 2 + ol * 0.5, ol * 0.4), "#0c0e16", 0);
  for (let i = 0; i < grains; i++) p.ell(-w * 0.07 + i * w * 0.07, h / 2 + ol * 0.9, h * 0.022, h * 0.012, RICE, Math.max(1, h * 0.006));
  if (wet > 0) for (let i = 0; i < 6; i++) {
    const x = (-0.4 + 0.8 * hh(i, seed + 1)) * w, y = (-0.4 + 0.8 * hh(i, seed + 2)) * h, s = h * (0.03 + 0.02 * hh(i, seed + 3)) * wet;
    p.poly([[x, y - s * 1.6], [x + s, y], [x, y + s], [x - s, y]], "rgba(190,236,255,0.9)", Math.max(1, h * 0.006));
    p.dot(x - s * 0.3, y - s * 0.2, s * 0.25, "#ffffff");
  }
  g.restore();
};
/** a phone held in one hand at H: the hand wraps its lower half */
export const phoneHeld = (p: Pen, g: OverInfo, side: 0 | 1, H: P2, screen: Screen, o: { rot?: number; wet?: number; size?: number; grains?: number; seed?: number } = {}) => {
  const u = g.u, h = 70 * u * (o.size ?? 1), rot = o.rot ?? 0;
  reach(p, g, side, H, false);
  phone2D(p, [H[0] + Math.sin(rot) * h * 0.25, H[1] - Math.cos(rot) * h * 0.25], h, rot, screen, o.wet ?? 0, o.grains ?? 0, o.seed ?? 0);
  p.ell(H[0], H[1] + 2 * u, 12 * u, 9 * u, g.skin, 2.6 * u);
  p.stroke([[H[0] - 10 * u, H[1] - 2 * u], [H[0] + 8 * u, H[1] - 6 * u]], 1.6 * u);
};
/** a tie on the interview shirt (drawn over the body) */
export const tie = (p: Pen, g: OverInfo) => {
  const u = g.u, x = 300, y = g.chin + 4 * u;
  p.poly([[x - 7 * u, y], [x + 7 * u, y], [x + 4 * u, y + 9 * u], [x - 4 * u, y + 9 * u]], "#c8323a", 2.2 * u);
  p.poly([[x - 4 * u, y + 9 * u], [x + 4 * u, y + 9 * u], [x + 10 * u, y + 62 * u], [x, y + 74 * u], [x - 10 * u, y + 62 * u]], "#c8323a", 2.2 * u);
  p.stroke([[x - 6 * u, y + 30 * u], [x + 7 * u, y + 20 * u]], 2 * u, "#e8a03a"); p.stroke([[x - 8 * u, y + 50 * u], [x + 8 * u, y + 40 * u]], 2 * u, "#e8a03a");
};
/** a paper bag of rice held tipped in both hands, pouring (k 0 = upright, 1 = fully tipped); returns the spout point */
export const bagPour = (p: Pen, g: OverInfo, k: number): P2 => {
  const u = g.u, cx = 300 + 40 * u * k, cy = g.chin + 0.9 * g.HH - 30 * u * k, a = 1.6 * k;
  const ca = Math.cos(a), sa = Math.sin(a), R = (x: number, y: number): P2 => [cx + x * ca - y * sa, cy + x * sa + y * ca];
  const body = [R(-30, -46), R(30, -46), R(34, 48), R(-34, 48)].map((v) => [v[0], v[1]] as P2).map(([x, y]) => [cx + (x - cx) * u, cy + (y - cy) * u] as P2);
  const S = (x: number, y: number): P2 => { const v = R(x, y); return [cx + (v[0] - cx) * u, cy + (v[1] - cy) * u]; };
  reach(p, g, 0, S(-30, 20)); reach(p, g, 1, S(30, -20));
  p.poly(body, "#e8d4a8", 2.6 * u);
  p.poly([S(-31, -46), S(31, -46), S(28, -58), S(-28, -58)], "#d8c090", 2.2 * u);
  p.poly([S(-22, -12), S(22, -12), S(22, 22), S(-22, 22)], "#f6efdc", 1.6 * u);
  p.g.save(); const L = S(0, 4); p.g.translate(L[0], L[1]); p.g.rotate(a); txt(p, "RICE", 0, 0, 13 * u, "#c8323a"); p.g.restore();
  fist(p, S(-30, 20), u, g.skin); fist(p, S(30, -20), u, g.skin);
  return S(0, -58);
};
/** a bowl of rice held at the chest in one hand, a spoon in the other (scoop 0..1 up to the mouth) */
export const bowlEat = (p: Pen, g: OverInfo, scoop: number) => {
  const u = g.u, B: P2 = [300 - 26 * u, g.chin + 0.5 * g.HH];
  reach(p, g, 0, [B[0], B[1] + 8 * u], false);
  p.ell(B[0], B[1] - 2 * u, 34 * u, 10 * u, RICE, 2.4 * u);
  for (let i = 0; i < 9; i++) p.ell(B[0] - 22 * u + i * 5.5 * u, B[1] - 6 * u + (i % 3) * 2 * u, 3 * u, 1.6 * u, RICE_SH, 0);
  p.poly([[B[0] - 34 * u, B[1]], [B[0] + 34 * u, B[1]], [B[0] + 22 * u, B[1] + 26 * u], [B[0] - 22 * u, B[1] + 26 * u]], "#3f8ee0", 2.6 * u);
  p.stroke([[B[0] - 28 * u, B[1] + 9 * u], [B[0] + 28 * u, B[1] + 9 * u]], 2 * u, "#f4f1ea");
  fist(p, [B[0] - 14 * u, B[1] + 22 * u], u, g.skin);
  const Hs: P2 = [300 + 30 * u - 10 * u * scoop, g.chin + (0.45 - 0.4 * scoop) * g.HH], tip: P2 = [Hs[0] - 22 * u, Hs[1] - 10 * u];
  p.band([Hs, tip], "#c8ccd8", 5 * u, 1.8 * u, "round");
  p.ell(tip[0] - 4 * u, tip[1] - 2 * u, 9 * u, 6 * u, "#c8ccd8", 2 * u);
  if (scoop > 0.2) p.ell(tip[0] - 4 * u, tip[1] - 5 * u, 7 * u, 4 * u, RICE, 1.4 * u);
  reach(p, g, 1, Hs);
};

// ---------------- prop and effect cards ----------------
/** flying rice grains, 400 x 400; t 0..1 (they arc up and out from the bottom middle) */
export const grainsFx = (p: Pen, t: number, seed = 0, n = 16) => {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (hh(i, seed) - 0.5) * 1.8, v = 220 + 140 * hh(i, seed + 1), x = 200 + Math.cos(a) * v * t, y = 360 + Math.sin(a) * v * t + 420 * t * t;
    if (y > 395) continue;
    p.ell(x, y, 11, 5.5, RICE, 3, 0, 360, (hh(i, seed + 2) * 180) | 0);
  }
};
/** a stream of rice grains falling from the top to the bottom of a 200 x 600 card; t loops it */
export const riceStream = (p: Pen, t: number) => {
  for (let i = 0; i < 26; i++) { const y = ((hh(i, 5) + t * 1.6) % 1) * 600, x = 100 + (hh(i, 6) - 0.5) * (30 + y * 0.1); p.ell(x, y, 9, 4.5, RICE, 2.6, 0, 360, 70 + 40 * hh(i, 7)); }
};
/** water drips falling off something, 200 x 400; t 0..1 */
export const dripsFx = (p: Pen, t: number, seed = 0) => {
  for (let i = 0; i < 5; i++) { const ph = (t + hh(i, seed)) % 1, x = 30 + 140 * hh(i, seed + 1), y = 20 + 360 * ph * ph, s = 9 * (1 - 0.3 * ph);
    p.poly([[x, y - s * 1.8], [x + s, y], [x, y + s], [x - s, y]], "rgba(150,220,255,0.95)", 3); p.dot(x - s * 0.3, y - s * 0.3, s * 0.3, "#ffffff"); }
};
/** droplets flicked out of the port when he taps the phone, 300 x 300 (they fly down from the top middle); t 0..1 */
export const flickFx = (p: Pen, t: number, seed = 0) => {
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (hh(i, seed) - 0.5) * 1.4, v = 150 + 90 * hh(i, seed + 1), x = 150 + Math.cos(a) * v * t, y = 30 + Math.sin(a) * v * t + 160 * t * t, s = 11 * (1 - 0.5 * t);
    if (y > 290) continue; p.poly([[x, y - s * 1.6], [x + s, y], [x, y + s], [x - s, y]], "rgba(150,220,255,0.95)", 3); p.dot(x - s * 0.3, y - s * 0.3, s * 0.3, "#ffffff"); }
};
/** soft breeze lines drifting across a 600 x 300 card; t loops them */
export const breezeFx = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) { const x = ((t * 0.9 + i * 0.27) % 1) * 760 - 120, y = 60 + i * 60, a = Math.min(1, Math.max(0, Math.sin(((t * 0.9 + i * 0.27) % 1) * Math.PI)));
    const pts: P2[] = []; for (let k = 0; k <= 10; k++) pts.push([x + k * 14, y + 10 * Math.sin(k * 0.6 + t * 6 + i)]);
    pts.push([x + 150, y - 14], [x + 136, y - 26]);
    p.g.globalAlpha = 0.85 * a; p.stroke(pts, 7, "#ffffff"); p.g.globalAlpha = 1; }
};
/** steam / vapour wisps rising off the drying phone, 200 x 300; t loops */
export const vapourFx = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) { const ph = (t + i / 3) % 1, x = 60 + i * 40, y = 280 - 240 * ph;
    const pts: P2[] = []; for (let k = 0; k <= 6; k++) pts.push([x + 14 * Math.sin(k * 0.9 + ph * 7), y - k * 12]);
    p.g.globalAlpha = Math.sin(ph * Math.PI) * 0.8; p.stroke(pts, 6, "#ffffff"); p.g.globalAlpha = 1; }
};
/** the yellow sticky note on the fridge: INTERVIEW 9 AM!! 400 x 400 */
export const stickyNote = (p: Pen) => {
  p.poly([[20, 30], [380, 16], [388, 380], [26, 392]], "#ffe45a", 9);
  p.poly([[20, 30], [380, 16], [381, 70], [21, 84]], "#f6d23a", 0);
  txt(p, "INTERVIEW", 204, 150, 64, "#2a2430", { maxW: 330, rot: -0.03 });
  txt(p, "9 AM!!", 204, 260, 110, "#c8323a", { maxW: 320, rot: -0.03 });
  p.stroke([[80, 330], [320, 318]], 7, "#c8323a");
};
/** the label on the giant rice sack, 500 x 360 */
export const riceLabel = (p: Pen) => {
  p.poly(rr(20, 20, 480, 340, 30), "#fbf6ea", 9);
  p.poly(rr(40, 40, 460, 150, 18), "#2f8a4a", 0);
  txt(p, "RICE", 250, 98, 96, "#ffffff", { maxW: 380 });
  txt(p, "10 KG", 250, 216, 84, "#c8323a", { maxW: 360 });
  for (let i = 0; i < 9; i++) p.ell(120 + i * 32, 296 + (i % 2) * 8, 13, 6, RICE_SH, 3, 0, 360, -20 + 10 * i);
};
/** the kitchen clock face (the hands are separate meshes), 256 x 256 */
export const clockFace = (p: Pen) => {
  p.ell(128, 128, 118, 118, "#fbf6ea", 0);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.stroke([[128 + 92 * Math.cos(a), 128 + 92 * Math.sin(a)], [128 + 108 * Math.cos(a), 128 + 108 * Math.sin(a)]], i % 3 ? 5 : 10); }
  for (const [n, a] of [["12", -90], ["3", 0], ["6", 90], ["9", 180]] as const) txt(p, n, 128 + 70 * Math.cos((a * Math.PI) / 180), 128 + 70 * Math.sin((a * Math.PI) / 180), 30, "#2a2430");
};
/** the backyard seen through the kitchen window: the pool, string lights, a palm, the fence; kind = time of day */
export const windowView = (p: Pen, kind: "day" | "night" | "dawn") => {
  const g = p.g, W = 600, H = 500, gr = g.createLinearGradient(0, 0, 0, H);
  const sky = kind === "night" ? ["#0f1c44", "#26407a", "#3a5a96"] : kind === "dawn" ? ["#8ac4f0", "#ffe0b0", "#ffc07a"] : ["#4aa2ec", "#9fd2f6", "#d8f0fc"];
  gr.addColorStop(0, sky[0]); gr.addColorStop(0.55, sky[1]); gr.addColorStop(1, sky[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (kind === "night") { for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(255,255,230,0.9)"; g.fillRect(hh(i, 1) * W, hh(i, 2) * 220, 3, 3); } g.fillStyle = "#fff8dc"; g.beginPath(); g.arc(470, 90, 34, 0, 7); g.fill(); g.fillStyle = "#26407a"; g.beginPath(); g.arc(486, 80, 30, 0, 7); g.fill(); }
  if (kind === "dawn") { g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(120, 300, 50, 0, 7); g.fill(); }
  const dk = kind === "night" ? 0.45 : 1, c = (hex: string) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255; return `rgb(${(r * dk) | 0},${(gg * dk) | 0},${(b * (kind === "night" ? 0.75 : 1)) | 0})`; };
  // the fence and a palm
  g.fillStyle = c("#e8d4b0"); g.fillRect(0, 250, W, 90); for (let x = 0; x < W; x += 34) { g.fillStyle = c("#d4bc94"); g.fillRect(x, 250, 4, 90); }
  g.fillStyle = c("#8a6a44"); g.beginPath(); g.moveTo(470, 340); g.quadraticCurveTo(500, 220, 470, 120); g.lineTo(482, 120); g.quadraticCurveTo(512, 220, 486, 340); g.fill();
  for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.5; g.strokeStyle = c("#3f9a4a"); g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(476, 122); g.quadraticCurveTo(476 + 60 * Math.cos(a), 122 + 40 * Math.sin(a) - 30, 476 + 110 * Math.cos(a), 122 + 70 * Math.sin(a) + 20); g.stroke(); }
  // the lawn and the pool (seen from the house, a bright turquoise oval with a white rim)
  g.fillStyle = c("#7ac45a"); g.fillRect(0, 330, W, 170);
  g.fillStyle = c("#f2ead8"); g.beginPath(); g.ellipse(270, 410, 230, 62, 0, 0, 7); g.fill();
  g.fillStyle = c("#3ac0e0"); g.beginPath(); g.ellipse(270, 410, 206, 50, 0, 0, 7); g.fill();
  g.strokeStyle = kind === "night" ? "rgba(140,220,255,0.6)" : "rgba(255,255,255,0.7)"; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(140 + i * 46, 400 + (i % 2) * 14); g.lineTo(176 + i * 46, 398 + (i % 2) * 14); g.stroke(); }
  if (kind === "night") { const gl = g.createRadialGradient(270, 410, 10, 270, 410, 220); gl.addColorStop(0, "rgba(90,220,255,0.55)"); gl.addColorStop(1, "rgba(90,220,255,0)"); g.fillStyle = gl; g.fillRect(40, 330, 460, 170); }
  // string lights across the top
  g.strokeStyle = c("#3a3040"); g.lineWidth = 3; g.beginPath(); g.moveTo(-10, 200); g.quadraticCurveTo(300, 280, 610, 190); g.stroke();
  for (let i = 0; i < 11; i++) { const t = i / 10, x = -10 + 620 * t, y = (1 - t) * (1 - t) * 200 + 2 * (1 - t) * t * 280 + t * t * 190 + 10; g.fillStyle = kind === "day" ? ["#ffd84a", "#ff7a5a", "#7ad0ff"][i % 3] : "#ffe890"; g.beginPath(); g.arc(x, y, kind === "night" ? 8 : 6, 0, 7); g.fill(); }
};
/** a wet canvas sneaker, side view, 600 x 360; sand 0..1 = how full of sand (spilling over the top), wet = drips */
export const sneaker = (p: Pen, sand: number, wet: number, t: number) => {
  const sole: P2[] = [[40, 300], [560, 300], [574, 270], [560, 252], [44, 256], [28, 280]];
  p.poly([[60, 256], [70, 170], [150, 120], [250, 110], [330, 150], [420, 190], [530, 212], [566, 252], [44, 256]], "#e84a4a", 9);
  p.poly(sole, "#f6f2e8", 9);
  p.stroke([[40, 282], [560, 282]], 5, "#c8c0b0");
  p.poly([[440, 196], [532, 214], [560, 250], [470, 252]], "#f6f2e8", 6);
  for (let i = 0; i < 5; i++) { const x = 250 + i * 30; p.stroke([[x, 132 + i * 9], [x + 26, 150 + i * 9]], 8, "#fbf6ea"); }
  // the opening and the sand heaped in it, spilling down the heel
  p.ell(160, 122, 86, 20, "#5a2a2a", 7);
  if (sand > 0) {
    p.ell(160, 122 - 14 * sand, 84, 18 + 16 * sand, "#e8c886", 6);
    for (let i = 0; i < 26; i++) p.dot(100 + 120 * hh(i, 3), 110 - 20 * sand + 26 * hh(i, 4), 3, "#c8a460");
    if (sand > 0.6) { p.poly([[76, 130], [96, 128], [92, 250], [70, 252]], "#e8c886", 5); for (let i = 0; i < 6; i++) p.dot(82 + 6 * hh(i, 5), 150 + 18 * i, 3, "#c8a460"); }
  }
  if (wet > 0) for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + hh(i, 9)) % 1, x = 90 + 400 * hh(i, 10), y = 260 + 90 * ph, s = 8 * wet; p.poly([[x, y - s * 1.6], [x + s, y], [x, y + s], [x - s, y]], "rgba(150,220,255,0.95)", 3); }
  // a dark wet patch on the canvas
  if (wet > 0) { p.g.fillStyle = "rgba(120,20,30,0.28)"; p.g.beginPath(); p.g.ellipse(300, 200, 120, 40, 0.1, 0, 7); p.g.fill(); }
};
/** the buddy's demo (L14b): a wet sneaker held in the left hand, opening up; the right hand tips a toy bucket of sand
 *  into it (pour 0..1), then he turns the shoe over (flip 0..1): wet sand slumps out, the water still drips */
export const shoeDemo = (p: Pen, g: OverInfo, pour: number, sand: number, flip: number, t: number) => {
  const u = g.u, S: P2 = [300 - 46 * u, g.chin + 0.62 * g.HH], k = 0.21 * u, rot = -0.12 + Math.PI * 0.95 * flip;
  const at = (x: number, y: number): P2 => { const dx = (x - 300) * k, dy = (y - 230) * k; return [S[0] + dx * Math.cos(rot) - dy * Math.sin(rot), S[1] + dx * Math.sin(rot) + dy * Math.cos(rot)]; };
  const grip = at(470, 250);
  reach(p, g, 0, grip, false);
  const gg = p.g; gg.save(); gg.translate(S[0], S[1]); gg.rotate(rot); gg.scale(k, k); gg.translate(-300, -230);
  sneaker(p, sand * (1 - flip), 1, t); gg.restore();
  fist(p, grip, u, g.skin);
  const O = at(160, 110);
  if (flip > 0.4) for (let i = 0; i < 12; i++) { const ph = (t * 1.4 + hh(i, 4)) % 1, x = O[0] + (hh(i, 5) - 0.5) * 34 * u, y = O[1] + 6 * u + ph * 120 * u; p.ell(x, y, (4 + 3 * hh(i, 6)) * u, (3 + 2 * hh(i, 7)) * u, "#c8a460", 1.6 * u); }
  const Bk: P2 = [O[0] - 4 * u - 6 * u * pour, O[1] - 74 * u - 6 * u * pour];
  reach(p, g, 1, [Bk[0] + 22 * u, Bk[1] - 4 * u], false);
  gg.save(); gg.translate(Bk[0], Bk[1]); gg.scale(0.42 * u, 0.42 * u); gg.translate(-150, -150); sandBucket(p, pour); gg.restore();
  fist(p, [Bk[0] + 22 * u, Bk[1] - 4 * u], u, g.skin);
  if (pour > 0.6 && flip < 0.2) for (let i = 0; i < 34; i++) { const y = ((hh(i, 3) + t * 1.8) % 1), M: P2 = [Bk[0] - 22 * u, Bk[1] + 14 * u], x = M[0] + (O[0] - M[0]) * y + (hh(i, 4) - 0.5) * 9 * u, yy = M[1] + (O[1] - M[1]) * y; p.dot(x, yy, (1.6 + 1.4 * hh(i, 5)) * u, i % 3 ? "#e8c886" : "#c8a460"); }
};
/** a toy sand bucket tipped over the shoe, 300 x 300; k 0..1 tip */
export const sandBucket = (p: Pen, k: number) => {
  const g = p.g; g.save(); g.translate(150, 150); g.rotate(-0.3 - 1.6 * k);
  p.poly([[-70, -80], [70, -80], [52, 80], [-52, 80]], "#3a9ae8", 9);
  p.stroke([[-70, -60], [70, -60]], 8, "#2a7ac8");
  p.stroke(bez([-68, -80], [0, -170], [68, -80]), 6, "#2a2430");
  p.ell(0, -80, 70, 16, "#e8c886", 7);
  g.restore();
};
/** sand pouring from the top of a 200 x 500 card */
export const sandStream = (p: Pen, t: number) => {
  for (let i = 0; i < 60; i++) { const y = ((hh(i, 3) + t * 1.8) % 1) * 500, x = 100 + (hh(i, 4) - 0.5) * (24 + y * 0.12); p.dot(x, y, 4 + 3 * hh(i, 5), i % 3 ? "#e8c886" : "#c8a460"); }
};
/** KC peeking over the windowsill (the cameo): his head and two hands on the sill, 500 x 400 */
export const kcPeek = (p: Pen, up: number) => {
  const g = p.g;
  g.save(); g.translate(250, 250 + 200 * (1 - up)); g.scale(1.05, 1.05); g.translate(-300, -760);
  drawMascot(g, { pose: "peek", expr: "grin", look: -0.5 });
  g.restore();
};

// ---------------- the explainer card (a phone cut open), 1000 x 1000 ----------------
/** k 0..1: 0-0.5 the phone is cut open: water drops hiding inside round the board; rice grains press round the outside
 *  but the arrows bounce off the sealed shell (X); 0.5-1 grains and white starch dust slide into the port at the bottom */
export const explainer = (p: Pen, k: number, t = 0) => {
  const g = p.g;
  g.fillStyle = "#f2a04a"; g.fillRect(0, 0, 1000, 1000);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(hh(i, 1) * 1000, hh(i, 2) * 1000, 6 + 10 * hh(i, 3), 0, 7); g.fill(); }
  // rice grains crowding round the phone
  for (let i = 0; i < 70; i++) {
    const a = hh(i, 4) * Math.PI * 2, rx = 300 + 150 * hh(i, 5), ry = 420 + 120 * hh(i, 6), x = 500 + Math.cos(a) * rx, y = 470 + Math.sin(a) * ry;
    if (Math.abs(x - 500) < 230 && Math.abs(y - 470) < 400) continue;
    const j = 14 * Math.sin(t * 9 + i * 1.7), dx = Math.cos(a) * j, dy = Math.sin(a) * j;
    p.ell(x - dx, y - dy, 22, 11, RICE, 5, 0, 360, ((hh(i, 7) * 180) | 0) + 8 * Math.sin(t * 5 + i));
  }
  // the phone cut open: shell, the board inside, the battery, and the water hiding in the gaps
  p.poly(rr(290, 90, 710, 860, 70), "#2c3040", 14);
  p.poly(rr(320, 120, 680, 830, 50), "#3fa86a", 0);
  for (let i = 0; i < 9; i++) p.stroke([[340 + i * 38, 140], [340 + i * 38, 300 + 40 * (i % 3)]], 6, "#e8c23a");
  p.poly(rr(360, 430, 640, 760, 26), "#5a6a8a", 8); txt(p, "BATTERY", 500, 595, 44, "#dfe6f2", { maxW: 240 });
  for (const [x, y, s] of [[370, 360, 1.2], [620, 330, 1], [480, 250, 0.9], [650, 520, 1.1], [345, 520, 0.9], [560, 800, 1.1], [420, 790, 0.9]] as const) {
    const sz = 34 * s * (1 + 0.08 * Math.sin(t * 6 + x)), wy = y + 14 * Math.sin(t * 3 + x * 0.1); p.poly([[x, wy - sz * 1.7], [x + sz, wy], [x, wy + sz], [x - sz, wy]], WATER, 7); p.dot(x - sz * 0.3, wy - sz * 0.25, sz * 0.25, "#ffffff");
  }
  // arrows from the rice bouncing off the shell (rice can't reach inside)
  const a1 = Math.min(1, k / 0.25);
  for (const [x0, y0, x1, y1] of [[120, 330, 270, 380], [880, 420, 730, 460], [140, 640, 270, 620], [860, 700, 730, 680]] as const) {
    const bo = a1 >= 1 ? 0.25 * Math.abs(Math.sin(t * 5 + x0)) : 0, ex = x0 + (x1 - x0) * (a1 - bo), ey = y0 + (y1 - y0) * (a1 - bo);
    p.line([[x0, y0], [ex, ey]], "#c8323a", 16, true);
    if (a1 >= 1) { const cx = x1 + (x1 > 500 ? 30 : -30), cy = y1 - 40; p.stroke([[cx - 26, cy - 26], [cx + 26, cy + 26]], 16, "#c8323a"); p.stroke([[cx + 26, cy - 26], [cx - 26, cy + 26]], 16, "#c8323a"); }
  }
  // the port at the bottom edge: starch dust and grains slide in
  p.poly(rr(440, 846, 560, 880, 10), "#0c0e16", 0);
  const a2 = Math.max(0, Math.min(1, (k - 0.5) / 0.4));
  for (let i = 0; i < 5; i++) { const y = 960 - 90 * a2 - i * 6, x = 470 + i * 15; p.ell(x, Math.max(870, y), 16, 8, RICE, 4, 0, 360, 80); }
  if (a2 > 0) for (let i = 0; i < 40; i++) { const x = 450 + 100 * hh(i, 8), y = 900 + 80 * hh(i, 9) - 40 * a2; g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(x, y, 3 + 3 * hh(i, 10), 0, 7); g.fill(); }
  if (a2 > 0.6) txt(p, "STARCH", 500, 950, 54, "#c8323a", { stroke: "#ffffff", sw: 10 });
};
