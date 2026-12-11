// Our own 2D drawings for "Why Babies Get Claps, Grandpas Get Sighs" (Canvas2D through the Pen API): the cast's outfits
// (the kid, his big brother, Grandpa, the baby sister, Mom and Dad), props (peas, the tea splash, the old photo, the
// family photo wall frames, the mirror reflection that ages, the brain cutaway with its reward centre, the cookie,
// confetti), emotion cards (hearts, sigh puff, Zzz, highlight circles) and the in-world text gags: "GO GRANDPA!",
// "REWARD CENTER", "FIRST STEPS!", the window view of a snowy evening street.
import { Pen, INK, Outfit, mix, bodyFront, FrontOpts } from "./toon";
import { txt, RED } from "./ftoon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rect = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string, ol = 8) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, ol);
const HAND = `"Marker Felt", "Comic Sans MS", "Chalkboard SE", "Bradley Hand", cursive`;

// ---------------- the cast ----------------
const SKIN = "#f0c8a4";
/** the kid (the hero, ~8): red holiday sweater with white dots, messy brown hair */
export const KID: Outfit = { jacket: "#d8423a", pants: "#2f4a7a", boots: "#f4f1ea", hat: "hair", hair: "#5a3420", skin: SKIN, buttons: "#d8423a", noButtons: true, print: { col: "#f6efe0", kind: "dots" }, build: "kid" };
/** his big brother (the doubter, ~15): green hoodie, swept-up quiff */
export const BRO: Outfit = { jacket: "#2f7a5a", pants: "#3b3f52", boots: "#2a2430", hat: "quiff", hair: "#4a2c1a", skin: SKIN, noButtons: true, build: "lean" };
/** the brother as an old man (his reflection in the hallway mirror, L12) */
export const BRO_OLD: Outfit = { ...BRO, hat: "bald", hair: "#dedad4", moustache: "#dedad4", glasses: true, skin: "#ecc6a6" };
/** Grandpa: cream shirt, brown knit vest, grey trousers, bald with white side tufts, white moustache, round glasses */
export const GRANDPA: Outfit = { jacket: "#efe4cc", pants: "#5f6270", boots: "#5a3b2a", hat: "bald", hair: "#eeeae2", moustache: "#eeeae2", glasses: true, vest: "#9a6a42", skin: "#f2c6a0", buttons: "#efe4cc", build: "stout" };
/** Grandpa ~40 years ago (the old photo): dark hair and moustache, no glasses */
/** Grandpa blushing (embarrassed: cheered like a baby, sighed at) */
export const GRANDPA_RED: Outfit = { ...GRANDPA, skin: mix("#f2c6a0", "#ec7f72", 0.45) };
export const GRANDPA_YOUNG: Outfit = { ...GRANDPA, hat: "hair", hair: "#3a2418", moustache: "#3a2418", glasses: false, skin: "#f0c8a4" };
/** the baby sister: a pink onesie, bald with big cheeks (the "baby" build) */
export const BABY: Outfit = { jacket: "#f4a6c0", pants: "#f4a6c0", boots: "#fbe3ec", hat: null, skin: "#ffd9bd", noButtons: true, print: { col: "#fbe3ec", kind: "dots" }, build: "baby" };
export const MOM: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#6a3e22", bun: "#6a3e22", skin: "#f2d0b0", noButtons: true };
export const DAD: Outfit = { jacket: "#3f6aa8", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#2a1e1a", skin: "#e8b48a", buttons: "#efe8d6" };

// ---------------- props ----------------
/** a spoonful of mashed peas tumbling: peas scatter from the top, bounce and roll; 400 x 400; t 0..1 */
export const peas = (p: Pen, t: number, n = 14) => {
  for (let i = 0; i < n; i++) {
    const a = rnd(3, i) * 2 - 1, vy = 0.3 + 0.7 * rnd(5, i), d = Math.min(1, t * (1.1 + 0.4 * rnd(7, i)));
    const x = 200 + a * 150 * d, y = 60 + 300 * Math.min(1, d * d * 1.4) - 60 * vy * Math.sin(Math.PI * Math.min(1, Math.max(0, d * 1.4 - 0.9) * 3));
    p.ell(x, y, 13, 12, mix("#6ab04c", "#4a8a34", rnd(9, i)), 4);
    p.dot(x - 4, y - 4, 3, "rgba(255,255,255,0.7)");
  }
  if (t < 0.35) p.ell(200, 60, 60, 26, "#8cc46a", 5); // the blob of mash leaving the spoon
};
/** tea sloshing out of a cup: a brown splash and drops, 400 x 400; t 0..1 */
export const teaSplash = (p: Pen, t: number) => {
  const e = Math.sin(Math.min(1, t * 1.4) * Math.PI);
  if (e > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 13; i++) { const h = (i % 2 ? 130 : 70) * e * (0.7 + 0.3 * Math.sin(i * 2.1)); pts.push([80 + (240 * i) / 12, 300 - h]); }
    p.poly([...pts, [320, 320], [80, 320]], "#b8743a", 7);
    p.ell(200, 318, 130, 18, "#9a5a2a", 6);
  }
  for (let i = 0; i < 7; i++) {
    const a = rad(205 + i * 20), d = 60 + 170 * t, y = 250 + d * Math.sin(a) + 260 * t * t;
    if (t > 0.06 && y < 380) p.ell(200 + d * Math.cos(a), y, 12 * (1 - t) + 5, 15 * (1 - t) + 6, "#b8743a", 5);
  }
};
/** hearts floating up (the family's "aww"), 300 x 300; t 0..1 loops */
export const fxHearts = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1, x = 70 + 80 * i + 20 * Math.sin(u * 7 + i), y = 260 - 220 * u, s = (22 + 14 * Math.sin(Math.PI * u)) * (i === 1 ? 1.25 : 1);
    const a = Math.sin(Math.PI * u);
    const pts: P2[] = [];
    for (let k = 0; k <= 30; k++) { const q = (k / 30) * Math.PI * 2; pts.push([x + s * 16 * Math.sin(q) ** 3 / 16, y - s * (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) / 16]); }
    p.g.globalAlpha = Math.min(1, a * 1.6);
    p.poly(pts, "#ff5c7a", 6);
    p.g.globalAlpha = 1;
  }
};
/** a long sigh: a grey puff drifting out and sagging, 300 x 240; t 0..1 */
export const fxSigh = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const r = (20 + 13 * i) * (0.4 + 0.8 * t), x = 40 + 58 * i * (0.4 + t), y = 110 + 22 * i * t;
    p.ell(x, y, r, r * 0.75, `rgba(214,220,232,${(0.9 * (1 - t)).toFixed(3)})`, 0);
  }
};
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
/** a camera flash pop (white star), 300 x 300; t 0..1 */
export const fxFlash = (p: Pen, t: number) => {
  const r = 30 + 120 * (1 - (1 - t) ** 2), a = 1 - t;
  const pts: P2[] = [];
  for (let i = 0; i < 16; i++) { const q = (i / 16) * Math.PI * 2, rr = i % 2 ? r * 0.35 : r; pts.push([150 + rr * Math.cos(q), 150 + rr * Math.sin(q)]); }
  p.g.globalAlpha = a; p.poly(pts, "#ffffff", 0); p.g.globalAlpha = 1;
};
/** confetti + streamers bursting and falling (the payoff), 900 x 1200; t 0..1.4 */
export const confetti = (p: Pen, t: number) => {
  const cols = ["#ff5c7a", "#ffd84a", "#4ac3ff", "#6ad06a", "#b67aff", "#ff9a3a"];
  for (let i = 0; i < 90; i++) {
    const a = rad(-160 + 140 * rnd(41, i)), v = 380 + 520 * rnd(43, i), u = Math.min(t, 1.4);
    const x = 450 + Math.cos(a) * v * u + 60 * Math.sin(u * 6 + i), y = 1050 + Math.sin(a) * v * u * 1.6 + 900 * u * u;
    if (y > 1220 || y < -40) continue;
    const w = 14 + 10 * rnd(47, i), h = 8 + 6 * rnd(53, i), rot = u * (6 + 8 * rnd(59, i)) + i;
    p.g.save(); p.g.translate(x, y); p.g.rotate(rot); p.g.scale(1, Math.cos(u * 9 + i)); p.poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], cols[i % 6], 3); p.g.restore();
  }
  for (let s = 0; s < 6; s++) { // curly streamers
    const a = rad(-150 + 24 * s), L = 700 * Math.min(1, t * 1.6), pts: P2[] = [];
    for (let k = 0; k <= 30; k++) { const d = (k / 30) * L; pts.push([450 + Math.cos(a) * d + 26 * Math.sin(k * 0.9 + s), 1050 + Math.sin(a) * d * 1.3 + 260 * (t * t) * (k / 30) + 26 * Math.cos(k * 0.9 + s)]); }
    p.stroke(pts, 13, INK); p.stroke(pts, 8, cols[s % 6]);
  }
};
/** the cookie that pops out of the reward centre ("like a free treat"), 300 x 300 */
export const cookie = (p: Pen, bite = 0) => {
  p.ell(150, 150, 110, 104, "#d9a35a", 8);
  p.ell(150, 150, 92, 86, "#e2b36a", 0);
  for (let i = 0; i < 9; i++) p.ell(150 + 70 * (rnd(61, i) - 0.5) * 1.6, 150 + 70 * (rnd(67, i) - 0.5) * 1.6, 13, 11, "#5a3420", 3);
  if (bite > 0) p.ell(250, 70, 48 * bite, 44 * bite, "#2a1a30", 0);
};

// ---------------- signs ----------------
/** a hand-painted paper banner "GO GRANDPA!" taped over the window, 900 x 260 */
export const goBanner = (p: Pen) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 20; i++) pts.push([20 + 43 * i, 40 + 14 * Math.sin(i * 0.5)]);
  for (let i = 20; i >= 0; i--) pts.push([20 + 43 * i, 220 + 10 * Math.sin(i * 0.6 + 1)]);
  p.poly(pts, "#fff6dc", 8);
  const cols = ["#d8423a", "#2f7ae0", "#2f9a4a", "#e0a030"];
  "GO GRANDPA!".split("").forEach((c, i) => txt(p, c, 90 + i * 73, 132 + 8 * Math.sin(i), 122, cols[i % 4], { font: HAND, stroke: INK, sw: 8, rot: 0.12 * Math.sin(i * 1.7) }));
  for (const x of [40, 860]) rect(p, x - 22, 30, x + 22, 62, "rgba(240,236,220,0.9)", 0); // tape
};
/** the window view: a snowy evening street with lit windows, 800 x 700 */
export const windowView = (p: Pen) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 700);
  gr.addColorStop(0, "#1a2a5a"); gr.addColorStop(0.65, "#3a5490"); gr.addColorStop(1, "#7a8ac0");
  g.fillStyle = gr; g.fillRect(0, 0, 800, 700);
  for (let i = 0; i < 30; i++) p.dot(rnd(7, i) * 800, rnd(11, i) * 300, 2 + 2 * rnd(13, i), "#fff6d8");
  for (let i = 0; i < 6; i++) {
    const x = -40 + i * 150, w = 150 + 30 * rnd(17, i), h = 150 + 90 * rnd(19, i), y = 700 - h;
    p.poly([[x, 700], [x, y], [x + w / 2, y - 70], [x + w, y], [x + w, 700]], "#2a3462", 0);
    p.poly([[x - 10, y + 6], [x + w / 2, y - 76], [x + w + 10, y + 6], [x + w / 2, y - 56]], "#f4f8ff", 0);
    for (let k = 0; k < 2; k++) rect(p, x + 25 + k * 60, y + 40, x + 55 + k * 60, y + 80, rnd(23, i * 3 + k) > 0.3 ? "#ffd27a" : "#2a3460", 0);
    // string lights along the eaves
    for (let k = 0; k < 6; k++) p.dot(x + 10 + k * (w / 6), y + 10 + 6 * Math.sin(k), 5, ["#ff5c5c", "#ffd84a", "#5cc8ff", "#6ad06a"][(k + i) % 4]);
  }
  p.poly([[0, 640], [800, 620], [800, 700], [0, 700]], "#eef4ff", 0);
  for (let i = 0; i < 70; i++) p.dot(rnd(29, i) * 800, rnd(31, i) * 700, 2 + 3 * rnd(37, i), "rgba(255,255,255,0.85)");
};

// ---------------- the brain cutaway (C) ----------------
/** a big side-view head in cross-section: the brain with folds, the reward centre (nucleus accumbens) as a small spot
 *  that glows gold (glow 0..1, pulsing with t) or turns grey-blue (dim 0..1), the REWARD CENTER label with an arrow,
 *  and the eye looking right at what it sees; 800 x 1000 */
export const brainCut = (p: Pen, t: number, glow: number, dim: number) => {
  const g = p.g;
  // head silhouette (facing right), neck
  const head: P2[] = [];
  for (let i = 0; i <= 60; i++) { const a = rad(-200 + (i / 60) * 250), r = 330 + 20 * Math.sin(a * 2); head.push([380 + r * Math.cos(a) * 1.02, 430 + r * Math.sin(a) * 1.08]); }
  head.push([690, 520], [705, 600], [668, 640], [690, 700], [640, 760], [560, 780], [520, 940], [300, 940], [300, 760], [130, 640]);
  p.poly(head, "#ffe0c4", 10);
  // the skull window
  const brainPts: P2[] = [];
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2, r = 250 + 14 * Math.sin(a * 7) + 8 * Math.sin(a * 13); brainPts.push([380 + r * Math.cos(a) * 1.08, 400 + r * Math.sin(a) * 0.82]); }
  p.poly(brainPts, mix("#f4a6b8", "#9aa6c4", dim * 0.7), 9);
  p.clip(brainPts, () => {
    for (let k = 0; k < 16; k++) { // folds
      const pts: P2[] = [], y0 = 190 + k * 28, ph = rnd(71, k) * 6;
      for (let x = 100; x <= 680; x += 20) pts.push([x, y0 + 22 * Math.sin(x * 0.035 + ph) + 10 * Math.sin(x * 0.09 + ph * 2)]);
      p.stroke(pts, 6, mix("#d97a94", "#7a86a6", dim * 0.7));
    }
  });
  // the reward centre: glow rings, then the spot
  const cx = 420, cy = 470, pulse = 0.85 + 0.15 * Math.sin(t * 10);
  if (glow > 0.01) {
    const r = 180 * glow * pulse, gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, `rgba(255,236,140,${0.95 * glow})`); gr.addColorStop(0.4, `rgba(255,200,80,${0.55 * glow})`); gr.addColorStop(1, "rgba(255,180,60,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    for (let k = 0; k < 3; k++) { const u = (t * 1.4 + k / 3) % 1; p.g.globalAlpha = glow * (1 - u); p.ell(cx, cy, 40 + 150 * u, 34 + 128 * u, null, 6); p.g.globalAlpha = 1; }
  }
  p.ell(cx, cy, 38, 32, mix(mix("#c98aa0", "#ffd84a", glow), "#8a96b4", dim), 7);
  // the eye at the front of the face
  p.ell(640, 380, 34, 26, "#ffffff", 6); p.dot(652, 382, 13);
  // label + arrow (sign: matches the voice's "reward center")
  rect(p, 470, 790, 790, 880, "#fff3c4", 8);
  txt(p, "REWARD", 630, 818, 46, RED, { maxW: 290 });
  txt(p, "CENTER", 630, 857, 40, INK, { maxW: 290 });
  p.stroke([[520, 790], [cx + 30, cy + 50]], 12, INK); p.stroke([[520, 790], [cx + 30, cy + 50]], 6, "#fff3c4");
  p.poly([[cx + 18, cy + 38], [cx + 62, cy + 52], [cx + 34, cy + 82]], INK, 0);
};

// ---------------- the hallway (D) ----------------
/** the brother's reflection in the mirror, aging from k = 0 (him) to 1 (him as an old man); 500 x 700 */
export const mirrorFace = (p: Pen, k: number, t: number, light: number, presence = 1) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 500, 700);
  gr.addColorStop(0, "#c8dcec"); gr.addColorStop(1, "#8aa6c0"); g.fillStyle = gr; g.fillRect(0, 0, 500, 700);
  const draw = (o: Outfit, a: number, expr: FrontOpts["expr"]) => {
    if (a * presence <= 0.01) return;
    g.save(); g.globalAlpha = a * presence; g.translate(500, 0); g.scale(-1, 1); // a mirror flips him
    g.translate(250 - 300 * 1.3, 270 - 360 * 1.3); g.scale(1.3, 1.3); // his head centre (design y ~360) near the top third
    bodyFront(p, o, { mode: "stand", expr, light, seed: 41, breath: Math.sin(t * 2.4) * 0.5 });
    g.restore();
  };
  draw(BRO, 1 - k, k < 0.5 ? "neutral" : "shock");
  draw(BRO_OLD, k, "shock");
  // glass sheen
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(40, 0); g.lineTo(150, 0); g.lineTo(30, 260); g.lineTo(0, 260); g.closePath(); g.fill();
};
/** a framed family photo on the hallway wall: a portrait bust of one of the family at one age; 300 x 380 */
export type Portrait = "baby" | "kid" | "teen" | "dad" | "grandpa";
export const photoFrame = (p: Pen, who: Portrait, light: number) => {
  const g = p.g;
  rect(p, 6, 6, 294, 374, "#8a5a36", 8);
  rect(p, 30, 30, 270, 350, ["#f6e0c4", "#d8e8f4", "#e4f0d8", "#f0dce4", "#efe4cc"][["baby", "kid", "teen", "dad", "grandpa"].indexOf(who)], 5);
  const o = who === "baby" ? BABY : who === "kid" ? KID : who === "teen" ? BRO : who === "dad" ? DAD : GRANDPA;
  // head centre in design units (sole 975) per build, so every portrait is head and shoulders
  const hcY = { baby: 584, kid: 480, teen: 360, dad: 310, grandpa: 316 }[who], sc = who === "baby" ? 0.7 : 0.72;
  p.clip([[30, 30], [270, 30], [270, 350], [30, 350]], () => {
    g.save(); g.translate(150 - 300 * sc, 150 - hcY * sc); g.scale(sc, sc);
    bodyFront(p, o, { mode: "stand", expr: who === "baby" ? "laugh" : who === "grandpa" ? "neutral" : "smile", light, seed: 7 + who.length });
    g.restore();
  });
};
/** the old photo: young Grandpa sitting on the rug, clapping, while a toddler (the brother) takes his first steps;
 *  sepia, white border, a hand-written caption; 700 x 600 */
export const oldPhoto = (p: Pen, light: number) => {
  const g = p.g;
  rect(p, 6, 6, 694, 594, "#f8f2e4", 8);
  rect(p, 40, 40, 660, 500, "#e2c9a0", 4);
  p.clip([[40, 40], [660, 40], [660, 500], [40, 500]], () => {
    // a living room corner: wallpaper stripes, a rug
    for (let x = 40; x < 660; x += 44) rect(p, x, 40, x + 22, 360, "#d6b98e", 0);
    p.poly([[40, 360], [660, 360], [660, 500], [40, 500]], "#b88a5a", 0);
    p.ell(350, 440, 260, 50, "#a0603a", 4);
    g.save(); g.translate(220 - 300 * 0.5, 470 - 975 * 0.5); g.scale(0.5, 0.5);
    bodyFront(p, GRANDPA_YOUNG, { mode: "sit", expr: "laugh", light, seed: 3, gesture: { name: "clap", k: 1, t: 0.1 } });
    g.restore();
    g.save(); g.translate(470 - 300 * 0.36, 470 - 975 * 0.36); g.scale(0.36, 0.36);
    bodyFront(p, { ...BABY, jacket: "#7ab0e0", pants: "#7ab0e0", boots: "#e0eef8", print: undefined }, { mode: "march", phase: 0.2, amp: 0.7, expr: "grin", light, seed: 5, gesture: { name: "up", k: 0.8 }, tilt: 6 });
    g.restore();
    // sepia wash
    g.fillStyle = "rgba(160,110,50,0.28)"; g.fillRect(40, 40, 620, 460);
  });
  txt(p, "FIRST STEPS!", 350, 548, 60, "#4a3a8a", { font: HAND, rot: -0.03 });
};

export { mix };
