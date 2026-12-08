// Our own 2D drawings for "Why Winter Mornings Feel So Cold" (Canvas2D through the Pen API): the sock guy and his
// roommate, the giant wool socks, the hot water bottle, the clocks (2:00, 5:00, the 4:00 stopwatch), the heater dial,
// the inside-the-body cutaway (core glow + heat flowing out through the feet), the core thermometer, heat waves, the
// window views (night / dawn) with frost, and the in-world text gags: "NIGHTS AWAKE 1/2/3", "SOCKS – DO NOT TOUCH",
// "MAX", "TOO HOT", "SLEEP CHAMP".
import { Pen, INK, Outfit, mix } from "./toon";
import { txt, RED } from "./ftoon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rect = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string, ol = 8) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, ol);
const rr = (x0: number, y0: number, x1: number, y1: number, r: number, n = 6): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]] as const)
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

// ---------------- the cast ----------------
export const SOCK_RED = "#d8423a", SOCK_CREAM = "#f6ead2";
/** the sock guy: blue pyjamas, messy brown hair; in his giant red wool socks (boots = the socks) */
export const HERO: Outfit = { jacket: "#4f86cf", pants: "#3f68aa", boots: SOCK_RED, hat: "hair", hair: "#4a2e1e", skin: "#f0c8a4", buttons: "#f4f1ea", sock: { col: SOCK_RED, stripe: SOCK_CREAM, cuff: SOCK_CREAM } };
/** the same before the socks go on (bare feet) */
export const HERO_BARE: Outfit = { ...HERO, boots: "#f0c8a4" };
/** the roommate: grey tee, ginger hair; later the mustard hoodie with the hood up */
export const MATE: Outfit = { jacket: "#8a9098", pants: "#3b3f52", boots: "#f2c6a0", hat: "hair", hair: "#c0682e", skin: "#f2c6a0", buttons: "#8a9098" };
export const MATE_HOOD: Outfit = { ...MATE, jacket: "#e0a030", hat: "hood", cap: "#e0a030", buttons: "#e0a030" };
export const hot = (o: Outfit): Outfit => ({ ...o, skin: "#e9765e" });
export const frozen = (o: Outfit): Outfit => ({ ...o, skin: "#cfe0ef" });
/** a driver in the car analogy is the sock guy in a T-shirt */
export const HERO_TEE: Outfit = { ...HERO, jacket: "#e8e2d4", buttons: "#e8e2d4", sock: undefined };

// ---------------- props ----------------
/** one giant striped wool sock, 300 x 520, toe at the bottom-right; stretch 0..1 pulls the cuff up (being yanked on) */
export const sock = (p: Pen, stretch = 0, wig = 0) => {
  p.ol = 9;
  const top = 40 - 40 * stretch, cuffH = 70 + 30 * stretch;
  const body: P2[] = [[70, top], [210, top], [212, 330], [270, 400], [280, 455], [240, 495], [120, 492], [60, 455], [66, 330]];
  const g = p.g;
  p.poly(body, SOCK_RED, 9);
  p.clip(body, () => {
    // cream stripes, knit ribs
    for (let y = top + cuffH + 30; y < 330; y += 58) { g.fillStyle = SOCK_CREAM; g.fillRect(0, y + 4 * Math.sin(wig * 6 + y), 300, 24); }
    g.fillStyle = "#a82a26"; g.beginPath(); g.ellipse(250, 470, 60, 44, -0.3, 0, Math.PI * 2); g.fill();   // toe
    g.beginPath(); g.ellipse(90, 445, 42, 40, 0, 0, Math.PI * 2); g.fill();                               // heel
    g.strokeStyle = "rgba(60,10,10,0.25)"; g.lineWidth = 4;
    for (let x = 80; x < 210; x += 16) { g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + cuffH); g.stroke(); }
    for (let y = top + cuffH + 10; y < 470; y += 14) for (let x = 70 + ((y / 14) % 2) * 7; x < 270; x += 14) { g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x, y, 6, 4); }
  });
  // folded cuff
  p.poly([[60, top - 6], [220, top - 6], [218, top + cuffH], [62, top + cuffH]], SOCK_CREAM, 9);
  for (let x = 74; x < 210; x += 18) p.stroke([[x, top + 4], [x, top + cuffH - 6]], 4, "rgba(150,120,90,0.5)");
};
/** a rolled pair of socks (drawer explosion), 260 x 200 */
export const sockBall = (p: Pen, v = 0) => {
  p.ol = 8;
  const c = v % 2 ? "#3f8a5a" : SOCK_RED;
  p.ell(130, 105, 105, 78, c, 8);
  for (let k = -2; k <= 2; k++) p.arc(130, 105 + k * 26, 100 - Math.abs(k) * 12, 16, 200, 340, 12, SOCK_CREAM);
  p.ell(130, 105, 105, 78, null, 8);
};
/** red rubber hot water bottle, 300 x 400 */
export const hotWaterBottle = (p: Pen, t = 0) => {
  p.ol = 9;
  const pts: P2[] = [[110, 70], [190, 70], [195, 110], [255, 140], [262, 360], [240, 385], [60, 385], [38, 360], [45, 140], [105, 110]];
  p.poly(pts, "#e2463e", 9);
  for (let y = 170; y < 360; y += 26) p.stroke([[70, y], [230, y]], 5, "rgba(120,20,20,0.45)");
  p.poly([[112, 30], [188, 30], [190, 75], [110, 75]], "#2a2a30", 8);
  p.stroke([[80, 150], [70, 300]], 10, "rgba(255,255,255,0.35)");
  // a wisp of heat
  const k = 0.5 + 0.5 * Math.sin(t * 8);
  p.stroke([[150, 26 - 10 * k], [140, 0], [158, -20]], 6, "rgba(255,170,120,0.0)");
};
/** a bedside digital clock, 520 x 280, glowing red digits */
export const digitalClock = (p: Pen, text: string, glow = 1) => {
  p.ol = 9;
  p.poly(rr(20, 40, 500, 260, 40), "#2b2832", 9);
  p.poly(rr(60, 80, 460, 220, 20), "#140f14", 0);
  txt(p, text, 260, 152, 128, mix("#5a1414", "#ff3a2a", glow), { font: `"Courier New", monospace`, weight: 900 });
  txt(p, text, 260, 152, 128, `rgba(255,140,110,${0.25 * glow})`, { font: `"Courier New", monospace`, weight: 900, stroke: `rgba(255,60,40,${0.25 * glow})`, sw: 18 });
  p.dot(440, 205, 9, glow > 0.5 ? "#ff3a2a" : "#5a1414");
};
/** twin-bell alarm clock at five, 420 x 460; ring 0..1 shakes it */
export const alarmClock = (p: Pen, ring = 0, hour = 5) => {
  p.ol = 10;
  const j = ring > 0 ? 9 * Math.sin(ring * 60) : 0;
  p.rot = [rad(j * 0.6), 210, 260];
  p.line([[120, 410], [95, 445]], "#2f3446", 16); p.line([[300, 410], [325, 445]], "#2f3446", 16);
  p.ell(120, 105, 62, 50, "#e8c45a", 10, 180, 360, -30); p.ell(300, 105, 62, 50, "#e8c45a", 10, 180, 360, 30);
  p.line([[210, 92], [210, 120]], "#2f3446", 14);
  p.ell(210, 265, 160, 160, "#3f8ad8", 11);
  p.ell(210, 265, 128, 128, "#fbf6ea", 8);
  for (let i = 0; i < 12; i++) { const a = rad(i * 30); p.stroke([[210 + 108 * Math.sin(a), 265 - 108 * Math.cos(a)], [210 + 120 * Math.sin(a), 265 - 120 * Math.cos(a)]], i % 3 ? 5 : 10); }
  txt(p, "5", 210 + 82 * Math.sin(rad(150)), 265 - 82 * Math.cos(rad(150)), 44, INK);
  const ha = rad(hour * 30), ma = rad(hour === 5 ? 0 : 330);
  p.stroke([[210, 265], [210 + 100 * Math.sin(ma), 265 - 100 * Math.cos(ma)]], 11); p.stroke([[210, 265], [210 + 58 * Math.sin(ha), 265 - 58 * Math.cos(ha)]], 14);
  p.dot(210, 265, 12);
  p.rot = null;
  if (ring > 0) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const a = rad(-60 + k * 30) , r0 = 175 + 18 * ((ring * 7 + k) % 1);
    p.stroke([[210 + s * r0 * Math.cos(a), 220 + r0 * Math.sin(a)], [210 + s * (r0 + 44) * Math.cos(a), 220 + (r0 + 44) * Math.sin(a)]], 11);
  }
};
/** stopwatch reading 4:00, 400 x 470 */
export const stopwatch = (p: Pen, t = 0) => {
  p.ol = 10;
  p.poly([[175, 20], [225, 20], [225, 70], [175, 70]], "#c9c2b0", 9);
  p.ell(200, 270, 175, 175, "#e8e2d4", 11);
  p.ell(200, 270, 145, 145, "#fbf6ea", 8);
  txt(p, "4:00", 200, 275, 108, "#2a2a30");
  p.arc(200, 270, 160, 160, -90, -90 + 360 * Math.min(1, t), 14, "#2f8a4a");
};
/** the heater's dial, 320 x 320; k 0..1 turns LOW -> MAX */
export const heaterDial = (p: Pen, k: number) => {
  p.ol = 9;
  p.ell(160, 175, 130, 130, "#2b2832", 9);
  txt(p, "LOW", 70, 60, 40, "#9fc7ee"); txt(p, "MAX", 250, 60, 46, "#ff5a3a");
  const a = rad(-140 + 280 * k);
  p.ell(160, 175, 92, 92, "#4a4652", 7);
  p.line([[160, 175], [160 + 80 * Math.sin(a), 175 - 80 * Math.cos(a)]], "#f4f1ea", 16);
  p.dot(160, 175, 14, "#f4f1ea");
};
/** NIGHTS AWAKE tear-off counter, 600 x 520 */
export const nightsSign = (p: Pen, n: number, flip = 1) => {
  p.ol = 10;
  rect(p, 20, 20, 580, 500, "#2f3446", 10);
  txt(p, "NIGHTS", 300, 85, 70, "#f4f1ea");
  txt(p, "AWAKE", 300, 150, 70, "#f4f1ea");
  rect(p, 150, 200, 450, 470, "#fbf6ea", 8);
  const s = Math.max(0.05, flip);
  p.g.save(); p.g.translate(300, 335); p.g.scale(1, s); p.g.translate(-300, -335);
  txt(p, String(n), 300, 340, 240, RED);
  p.g.restore();
  for (let x = 170; x < 440; x += 30) p.dot(x, 212, 6, "#9a8c78");
};
/** the drawer label: SOCKS – DO NOT TOUCH, 760 x 240 */
export const socksLabel = (p: Pen) => {
  p.ol = 8;
  rect(p, 14, 14, 746, 226, "#fff3c4", 8);
  txt(p, "SOCKS", 380, 80, 92, RED);
  txt(p, "DO NOT TOUCH", 380, 172, 70, "#2a2a2a");
};
/** a wall poster: SLEEP CHAMP with a moon and a trophy, 520 x 720 */
export const sleepPoster = (p: Pen) => {
  p.ol = 9;
  rect(p, 14, 14, 506, 706, "#2a3a6a", 9);
  p.ell(260, 250, 120, 120, "#ffe9a8", 8);
  p.ell(310, 220, 105, 105, "#2a3a6a", 0);
  for (let i = 0; i < 9; i++) p.dot(60 + rnd(3, i) * 400, 60 + rnd(5, i) * 330, 6, "#ffe9a8");
  txt(p, "SLEEP", 260, 500, 96, "#ffe9a8");
  txt(p, "CHAMP", 260, 610, 96, "#f4f1ea");
};
/** a band poster for the roommate's side: a lightning bolt, 520 x 720 */
export const boltPoster = (p: Pen) => {
  p.ol = 9;
  rect(p, 14, 14, 506, 706, "#c8323a", 9);
  p.poly([[300, 80], [160, 380], [255, 380], [200, 640], [370, 300], [270, 300], [340, 80]], "#ffd84a", 9);
};

// ---------------- the window ----------------
/** the view through the window: night (navy, moon, snowy roofs) or dawn (pale cold blue), 800 x 700 */
export const windowView = (p: Pen, dawn: boolean) => {
  const g = p.g;
  const gr = g.createLinearGradient(0, 0, 0, 700);
  if (dawn) { gr.addColorStop(0, "#9ec0e8"); gr.addColorStop(0.7, "#e2ecf6"); gr.addColorStop(1, "#f6e6e2"); }
  else { gr.addColorStop(0, "#0e1838"); gr.addColorStop(0.75, "#24356a"); gr.addColorStop(1, "#3a4a84"); }
  g.fillStyle = gr; g.fillRect(0, 0, 800, 700);
  if (!dawn) {
    for (let i = 0; i < 40; i++) p.dot(rnd(7, i) * 800, rnd(11, i) * 420, 2 + 3 * rnd(13, i), "#fff6d8");
    p.ell(600, 150, 70, 70, "#fff3c4", 0);
    const mg = g.createRadialGradient(600, 150, 60, 600, 150, 180); mg.addColorStop(0, "rgba(255,243,196,0.35)"); mg.addColorStop(1, "rgba(255,243,196,0)");
    g.fillStyle = mg; g.fillRect(400, 0, 400, 360);
  }
  // snowy rooftops with chimneys and lit windows
  const roof = dawn ? "#6a7a96" : "#1a2244", wall = dawn ? "#8a96ae" : "#232c52";
  for (let i = 0; i < 6; i++) {
    const x = -40 + i * 150, w = 150 + 30 * rnd(17, i), h = 140 + 90 * rnd(19, i), y = 700 - h;
    p.poly([[x, 700], [x, y], [x + w / 2, y - 70], [x + w, y], [x + w, 700]], wall, 0);
    p.poly([[x - 10, y + 6], [x + w / 2, y - 76], [x + w + 10, y + 6], [x + w / 2, y - 56]], "#f4f8ff", 0);
    p.poly([[x + w * 0.7, y - 40], [x + w * 0.8, y - 40], [x + w * 0.8, y - 90], [x + w * 0.7, y - 90]], roof, 0);
    p.ell(x + w * 0.75, y - 92, 22, 8, "#f4f8ff", 0);
    for (let k = 0; k < 2; k++) rect(p, x + 25 + k * 60, y + 40, x + 55 + k * 60, y + 80, dawn ? "#c4d2e6" : rnd(23, i * 3 + k) > 0.4 ? "#ffd27a" : "#2a3460", 0);
  }
  // falling snow
  for (let i = 0; i < 70; i++) p.dot(rnd(29, i) * 800, rnd(31, i) * 700, 2 + 3 * rnd(37, i), "rgba(255,255,255,0.85)");
};
/** frost creeping in from the window edges, 800 x 700, transparent; k 0..1 */
export const frost = (p: Pen, k: number) => {
  const g = p.g;
  if (k <= 0) return;
  g.strokeStyle = `rgba(240,248,255,${0.75})`; g.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const side = i % 4, s = rnd(41, i);
    let x = side === 0 ? 0 : side === 1 ? 800 : s * 800, y = side === 2 ? 0 : side === 3 ? 700 : s * 700;
    const ang = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2, len = (60 + 160 * rnd(43, i)) * k;
    g.lineWidth = 3 + 3 * rnd(47, i);
    // a fern: a spine with side twigs
    const ex = x + Math.cos(ang + (rnd(53, i) - 0.5)) * len, ey = y + Math.sin(ang + (rnd(53, i) - 0.5)) * len;
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    for (let t = 0.25; t < 1; t += 0.25) {
      const px = x + (ex - x) * t, py = y + (ey - y) * t, a2 = Math.atan2(ey - y, ex - x);
      for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a2 + sgn * 0.8) * len * 0.25, py + Math.sin(a2 + sgn * 0.8) * len * 0.25); g.stroke(); }
    }
  }
  const vg = g.createRadialGradient(400, 350, 120, 400, 350, 470);
  vg.addColorStop(0, "rgba(235,245,255,0)"); vg.addColorStop(1, `rgba(235,245,255,${0.55 * k})`);
  g.fillStyle = vg; g.fillRect(0, 0, 800, 700);
};

// ---------------- the mechanism (shown, not told) ----------------
/** inside-the-body cutaway of the sleeper lying head-left, 1000 x 420. cool 0..1 shrinks and cools the core glow;
 *  flow 0..1 sends heat (red arrows) down the legs and out through the feet; t animates */
export const xrayBody = (p: Pen, cool: number, flow: number, t: number) => {
  const g = p.g;
  p.ol = 8;
  // a cartoon body seen from the side, lying head-left: head, torso, an arm along it, two legs to the feet
  g.save(); g.globalAlpha *= 0.8;
  const fill = "#c4e2f6";
  p.poly(rr(170, 130, 560, 290, 70), fill, 8);                               // torso
  p.line([[540, 190], [930, 196]], fill, 52); p.line([[540, 236], [930, 236]], fill, 52); // legs
  p.line([[925, 196], [968, 160]], fill, 40); p.line([[925, 236], [968, 200]], fill, 40); // feet, toes up
  p.line([[230, 170], [420, 180], [520, 196]], "#b4d6ee", 30);               // arm
  p.ell(100, 210, 82, 86, fill, 8);                                          // head
  p.line([[165, 205], [182, 210]], fill, 46, false);                          // neck
  g.restore();
  // core glow at the chest
  const r = 120 - 50 * cool, hot = mix("#ff7a2a", "#5aa0e6", cool);
  const cg = g.createRadialGradient(330, 210, 10, 330, 210, r);
  cg.addColorStop(0, mix("#fff0b0", "#e6f4ff", cool)); cg.addColorStop(0.5, hot); cg.addColorStop(1, "rgba(255,120,60,0)");
  g.fillStyle = cg; g.beginPath(); g.ellipse(330, 210, r * 1.3, r, 0, 0, Math.PI * 2); g.fill();
  // arteries to the feet
  for (const [dy, ly] of [[-12, 196], [12, 236]]) p.stroke([[330, 210 + dy * 0.5], [540, ly], [920, ly], [955, ly - 30]], 8 + 7 * flow, "rgba(214,48,48,0.85)");
  // heat travelling down the legs and leaving through the feet
  if (flow > 0) for (let k = 0; k < 6; k++) {
    const u = (t * 0.9 + k / 6) % 1, x = 380 + 560 * u, y = (k % 2 ? 236 : 196) + 4 * Math.sin(u * 20 + k);
    const a = Math.min(1, flow * 1.4) * (u > 0.92 ? (1 - u) / 0.08 : 1);
    p.poly([[x - 26, y - 16], [x + 18, y], [x - 26, y + 16]], `rgba(255,96,40,${a.toFixed(3)})`, 0);
  }
  if (flow > 0) for (let k = 0; k < 4; k++) {
    const u = (t * 0.8 + k / 4) % 1, x = 960 + 30 * u, y = 210 - 150 * u;
    p.stroke([[x, y + 40], [x + 14, y + 20], [x - 4, y], [x + 10, y - 20]], 9, `rgba(255,110,50,${(flow * (1 - u)).toFixed(3)})`);
  }
};
/** the core thermometer, 220 x 640; level 0..1 (1 = warm), cold turns it blue */
export const thermometer = (p: Pen, level: number, cold: number, flash = 0) => {
  p.ol = 9;
  p.poly(rr(70, 60, 150, 520, 40), "#fbf6ea", 9);
  p.ell(110, 560, 62, 62, "#fbf6ea", 9);
  const col = mix("#e2463e", "#4a8fe0", cold), top = 500 - 420 * level;
  p.ell(110, 560, 46, 46, col, 0);
  p.poly([[94, 560], [94, top], [126, top], [126, 560]], col, 0);
  for (let y = 100; y < 500; y += 40) p.stroke([[150, y], [128, y]], 5);
  txt(p, "CORE", 110, 30, 40, "#2a2a30");
  if (flash > 0) p.ell(110, 560, 62 + 30 * flash, 62 + 30 * flash, null, 8);
};
/** the foot inside the sock: blood vessels opening wide, 420 x 420; wide 0..1 */
export const veinFoot = (p: Pen, wide: number, t: number) => {
  const g = p.g;
  p.ol = 9;
  const foot: P2[] = [[120, 30], [250, 30], [255, 250], [330, 300], [350, 360], [310, 400], [140, 395], [100, 350], [110, 250]];
  g.save(); g.globalAlpha = 0.85; p.poly(foot, "#ffd6c4", 9); g.restore();
  const w = 6 + 18 * wide;
  for (const [x0, x1] of [[160, 150], [205, 230], [180, 290]]) p.stroke([[x0, 20], [x0 + 5, 200], [x1, 330], [x1 + 20, 380]], w, "#d83030");
  for (let k = 0; k < 5; k++) {
    const u = (t + k / 5) % 1, x = 120 + 230 * rnd(61, k), y = 360 - 300 * u;
    p.stroke([[x, y + 30], [x + 12, y + 15], [x - 4, y], [x + 8, y - 15]], 8, `rgba(255,110,50,${(wide * (1 - u)).toFixed(3)})`);
  }
};
/** heat waves rising, 300 x 420, soft; k 0..1 strength */
export const heatWaves = (p: Pen, t: number, k = 1, col = "255,120,60") => {
  for (let i = 0; i < 4; i++) {
    const u = (t + i / 4) % 1, x = 60 + i * 60, y = 400 - 360 * u, pts: P2[] = [];
    for (let s = 0; s <= 8; s++) pts.push([x + 16 * Math.sin(s * 1.3 + t * 9 + i), y - s * 12]);
    p.stroke(pts, 10, `rgba(${col},${(k * Math.sin(Math.PI * u)).toFixed(3)})`);
  }
};
/** heat trapped under the blanket pile: arrows rise and bounce back down, 700 x 360 */
export const trappedHeat = (p: Pen, t: number) => {
  p.arc(350, 360, 330, 300, 190, 350, 14, "rgba(255,240,220,0.0)");
  for (let k = 0; k < 7; k++) {
    const u = (t * 1.2 + k / 7) % 1, x = 90 + k * 85, up = u < 0.5, y = up ? 330 - 380 * u : 140 + 380 * (u - 0.5);
    const a = up ? 0 : Math.PI;
    p.poly([[x + 22 * Math.sin(a), y - 22 * Math.cos(a)], [x + 18 * Math.cos(a), y + 18 * Math.sin(a) + (up ? 10 : -10)], [x - 18 * Math.cos(a), y - 18 * Math.sin(a) + (up ? 10 : -10)]], "rgba(255,90,40,0.9)", 0);
    if (!up && u < 0.58) p.stroke([[x - 20, 140], [x + 20, 140]], 6, "rgba(255,240,200,0.9)");
  }
};

// ---------------- effects ----------------
/** floating Zzz, 300 x 300 */
export const fxZzz = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1;
    txt(p, "Z", 90 + 120 * u + 15 * Math.sin(u * 8), 250 - 210 * u, 50 + 50 * u, `rgba(255,255,255,${(Math.sin(Math.PI * u)).toFixed(3)})`, { stroke: `rgba(36,23,38,${(Math.sin(Math.PI * u)).toFixed(3)})`, sw: 10 });
  }
};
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
/** an icicle row, 600 x 200 */
export const icicles = (p: Pen, k = 1) => {
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 66, l = (40 + 120 * rnd(71, i)) * k;
    p.poly([[x - 18, 10], [x + 18, 10], [x + 2, 10 + l]], "#dff2ff", 5);
    p.stroke([[x - 6, 18], [x - 2, 6 + l * 0.6]], 4, "rgba(255,255,255,0.9)");
  }
  p.poly([[0, 0], [600, 0], [600, 16], [0, 16]], "#f4fbff", 5);
};
/** a blanket flung through the air (patchwork), 700 x 400; t animates the flap */
export const flyingBlanket = (p: Pen, t: number) => {
  const w = 18 * Math.sin(t * 10);
  const pts: P2[] = [[40, 120 + w], [350, 60 - w], [660, 110 + w], [640, 330 - w], [340, 360 + w], [60, 310 - w]];
  p.poly(pts, "#e8a23a", 10);
  p.clip(pts, () => {
    const g = p.g;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ["#e8a23a", "#5a8fd0", "#d8423a", "#6ab04c"][(i + j) % 4]; g.fillRect(i * 120, j * 100 + w * 0.5, 118, 98); }
  });
  p.poly(pts, null, 10);
};
