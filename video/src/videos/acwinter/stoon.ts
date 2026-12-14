// Our own 2D drawings for "Why He Runs the AC in Winter" (Canvas2D through the Pen API): the two friends' winter
// clothes, the A/C panel (temperature dial, the big snowflake button, fan dial), the dash clock and the sticky note,
// the pressing hands, the windshield fog sheet (clear band, sleeve arc, streaks, creeping edges, breath blooms, beads),
// the inside-of-the-glass macro (warm puff -> droplets), the A/C box cutaway (wet air, cold coil, drain, heater core,
// vent), the sweating lemonade glass, the umbrella, the number plate, and the effects (breath puffs, drips, ripples,
// heat shimmer).
import { Pen, INK, Outfit } from "./toon";
import { txt } from "./ftoon";

type P2 = [number, number];
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rr = (x0: number, y0: number, x1: number, y1: number, r: number): P2[] => {
  const pts: P2[] = [], c: [number, number, number][] = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= 6; i++) { const a = ((a0 + i * 15) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------------- the cast ----------------
/** the hero (driver): red puffer jacket, dark hair, calm */
export const HERO: Outfit = { jacket: "#e0483e", pants: "#2f3a5a", boots: "#3a2a20", hat: "hair", hair: "#2a1e1a", skin: "#c98a5a", noButtons: true, build: "adult" };
/** his friend (passenger): tall, mustard hoodie, blue cap */
export const FRIEND: Outfit = { jacket: "#f2b33a", pants: "#4a4f62", boots: "#2a2430", hat: "cap", cap: "#2f6fd0", skin: "#f2d0b0", noButtons: true, build: "tall" };

// ---------------- a snowflake (the A/C icon) ----------------
const snowflake = (p: Pen, cx: number, cy: number, r: number, w: number, col: string) => {
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3 + Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a);
    p.stroke([[cx - dx * r, cy - dy * r], [cx + dx * r, cy + dy * r]], w, col);
    for (const s of [-1, 1]) {
      const bx = cx + s * dx * r * 0.58, by = cy + s * dy * r * 0.58, b = r * 0.34, ao = a + (s < 0 ? Math.PI : 0);
      for (const tw of [-0.75, 0.75]) p.stroke([[bx, by], [bx + Math.cos(ao + tw) * b, by + Math.sin(ao + tw) * b]], w * 0.8, col);
    }
  }
};

// ---------------- the A/C panel, 680 x 380 ----------------
/** ac 0..1 = the snowflake button's light; press 0..1 = pushed in; temp 0 (blue) .. 1 (full red); fan 0..1 */
export const acPanel = (p: Pen, ac: number, press: number, temp: number, fan: number) => {
  p.ol = 9;
  p.poly(rr(10, 10, 670, 370, 60), "#3a3e4c", 11);
  p.poly(rr(26, 26, 654, 354, 48), "#454a5a", 0);
  // the dials: temperature (left, blue -> red arc) and fan (right)
  const dial = (cx: number, k: number, hot: boolean) => {
    const cy = 200, r = 92;
    for (let i = 0; i < 24; i++) {
      const a0 = Math.PI * (0.75 + (1.5 * i) / 24), a1 = Math.PI * (0.75 + (1.5 * (i + 1)) / 24), u = i / 23;
      const col = hot ? `rgb(${Math.round(60 + 195 * u)},${Math.round(140 - 70 * u)},${Math.round(235 - 190 * u)})` : `rgba(240,240,240,${(0.3 + 0.7 * (u <= k ? 1 : 0.2)).toFixed(2)})`;
      p.arc(cx, cy, r + 26, r + 26, (a0 * 180) / Math.PI, (a1 * 180) / Math.PI, 16, col);
    }
    p.ell(cx, cy, r, r, "#2a2d38", 9);
    p.ell(cx, cy - 6, r - 14, r - 14, "#5a6072", 0);
    const a = Math.PI * (0.75 + 1.5 * k);
    p.stroke([[cx + Math.cos(a) * 20, cy + Math.sin(a) * 20], [cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18)]], 16, "#ffffff");
    if (!hot) for (let i = 0; i < 3; i++) { const b = (i * 2 * Math.PI) / 3 + k * 6; p.ell(cx + 26 * Math.cos(b), cy + 26 * Math.sin(b), 18, 9, "#9aa2b6", 0, 0, 360, (b * 180) / Math.PI); }
  };
  dial(130, fan, false);
  dial(550, temp, true);
  // the snowflake button: a big rounded square that sinks when pressed, glowing ice blue when on
  const dy = 10 * press, cx = 340, cy = 190 + dy;
  if (ac > 0.02) { const g = p.g, gr = g.createRadialGradient(cx, cy, 30, cx, cy, 190); gr.addColorStop(0, `rgba(120,210,255,${(0.75 * ac).toFixed(3)})`); gr.addColorStop(1, "rgba(120,210,255,0)"); g.fillStyle = gr; g.fillRect(cx - 190, cy - 190, 380, 380); }
  p.poly(rr(cx - 104, cy - 104 + 8 - 8 * press, cx + 104, cy + 104 + 8 - 8 * press, 34), "#1e2028", 0);
  p.poly(rr(cx - 104, cy - 104, cx + 104, cy + 104, 34), ac > 0.5 ? "#e8f7ff" : "#d6dae4", 10);
  snowflake(p, cx, cy - 12, 58, 13, ac > 0.5 ? "#1e8fe0" : "#6a7286");
  txt(p, "A/C", cx, cy + 70, 40, ac > 0.5 ? "#1e8fe0" : "#6a7286");
  // the LED strip over the button
  p.poly(rr(cx - 44, cy - 96, cx + 44, cy - 80, 8), ac > 0.5 ? "#5ad0ff" : "#2a2d38", 5);
};

/** the dash clock, 420 x 180: green digits on black */
export const dashClock = (p: Pen, time: string, blink: number) => {
  p.poly(rr(8, 8, 412, 172, 34), "#22252e", 10);
  p.poly(rr(30, 30, 390, 150, 22), "#0e1a14", 0);
  const g = p.g;
  g.save(); g.shadowColor = "rgba(90,255,150,0.9)"; g.shadowBlur = 18;
  txt(p, time, 210, 94, 104, blink > 0.5 ? "#9affc4" : "#5aff9a", { font: `"Courier New", monospace`, weight: 700 });
  g.restore();
};
/** a yellow sticky note, 260 x 260: WORK 9:00! */
export const stickyNote = (p: Pen) => {
  p.poly([[14, 18], [246, 10], [250, 244], [18, 250]], "#ffe25a", 9);
  p.poly([[14, 18], [246, 10], [247, 58], [15, 64]], "#ffd02a", 0);
  txt(p, "WORK", 132, 108, 62, "#c8323a", { rot: -0.04 });
  txt(p, "9:00!", 132, 186, 72, "#2a2e3a", { rot: -0.04 });
};

/** a hand pressing a button, 300 x 420: sleeve from the bottom, index finger up at the top; pressK bends the tip */
export const pressHand = (p: Pen, sleeve: string, skin: string, cuff: string) => {
  p.ol = 9;
  // sleeve
  p.poly([[70, 420], [96, 250], [214, 250], [236, 420]], sleeve, 10);
  p.poly([[90, 268], [218, 268], [214, 236], [94, 236]], cuff, 9);
  // fist + index finger
  p.poly(rr(96, 140, 212, 246, 40), skin, 10);
  p.poly(rr(120, 30, 168, 160, 24), skin, 10);
  for (let i = 0; i < 3; i++) p.stroke([[132 + i * 24, 168], [132 + i * 24, 196]], 5, "rgba(120,60,40,0.55)");
  p.poly([[180, 170], [228, 150], [236, 186], [196, 206]], skin, 9);
  p.ell(144, 56, 12, 9, "rgba(255,255,255,0.45)", 0);
};
/** a hand gripping a dial knob from above, 320 x 340 (twists with the dial) */
export const twistHand = (p: Pen, sleeve: string, skin: string, cuff: string) => {
  p.ol = 9;
  p.poly([[230, 340], [196, 210], [290, 180], [320, 300]], sleeve, 10);
  p.poly([[192, 222], [282, 194], [272, 168], [184, 196]], cuff, 9);
  p.poly(rr(60, 70, 230, 220, 54), skin, 10);
  for (let i = 0; i < 4; i++) p.poly(rr(56 + i * 40, 40, 92 + i * 40, 120, 18), skin, 9);
  p.poly([[200, 150], [250, 120], [262, 160], [214, 186]], skin, 9);
};

// ---------------- the windshield fog sheet ----------------
export type Fog = { amt: number; clr: number; creep: number; wipe: number; wipeK: number; smear: number; bloom: number; drip: number };
/** the fog on the glass, W x H canvas (u 0..1 left -> right seen from OUTSIDE, v 0..1 bottom -> top). The clear zone
 *  rises from the defroster at the bottom middle; the sleeve arc and its streaks sit in front of the friend
 *  (screen-left); creep is fog growing in from every edge; bloom = two breath patches; drip = runs down the fog;
 *  beads = rain drops on the outside (always) */
export const fogSheet = (g: CanvasRenderingContext2D, W: number, H: number, s: Fog, rain: number) => {
  g.clearRect(0, 0, W, H);
  const cols = 64, rows = 40, cw = W / cols, ch = H / rows;
  const fogA = (u: number, v: number) => {
    // the full sheet with its clear band
    const edge = s.clr * (1 - 0.32 * (2 * u - 1) ** 2) + 0.035 * Math.sin(u * 23 + 1.7) + 0.025 * Math.sin(u * 51);
    let a = s.clr > 0.001 ? s.amt * sstep(edge, edge + 0.08, v) : s.amt;
    // creeping fog from all edges
    if (s.creep > 0) {
      const d = Math.min(u, 1 - u, v * 1.4, 1 - v) + 0.03 * Math.sin(u * 19 + v * 13);
      a = Math.max(a, 0.95 * (1 - sstep(s.creep * 0.5, s.creep * 0.5 + 0.08, d)));
    }
    // breath blooms in front of each face
    if (s.bloom > 0) for (const [bu, bv] of [[0.27, 0.48], [0.73, 0.48]]) {
      const r = Math.hypot((u - bu) * 1.6, v - bv), R = 0.2 * s.bloom;
      a = Math.max(a, 0.85 * s.bloom * (1 - sstep(R * 0.6, R, r + 0.02 * Math.sin(u * 40 + v * 30))));
    }
    // the sleeve arc (pivot below the friend's side), smeared into streaks
    if (s.wipeK > 0 && s.wipe > 0) {
      const px = 0.27, py = -0.18, rx = (u - px) * 1.55, ry = v - py, r = Math.hypot(rx, ry), ang = Math.atan2(ry, rx);
      const a0 = 2.35, a1 = 2.35 - 1.65 * s.wipe;
      if (r > 0.42 && r < 0.78 && ang <= a0 && ang >= a1) {
        const streak = 0.5 + 0.5 * Math.sin(r * 190);
        const left = s.smear * (0.25 + 0.55 * streak);
        a = Math.min(a, a * (1 - s.wipeK) + a * s.wipeK * left);
      }
    }
    return Math.min(1, a);
  };
  // fog cells (soft, a little mottled)
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const u = (i + 0.5) / cols, v = 1 - (j + 0.5) / rows;
    const a = fogA(u, v) * (0.86 + 0.1 * rnd(i * 7 + j, 3));
    if (a < 0.01) continue;
    g.fillStyle = `rgba(232,240,246,${Math.min(0.93, a * 0.9).toFixed(3)})`;
    g.fillRect(i * cw - 0.6, j * ch - 0.6, cw + 1.2, ch + 1.2);
  }
  // tiny condensation beads all over the fogged parts
  for (let k = 0; k < 420; k++) {
    const u = rnd(k, 1), v = rnd(k, 2), a = fogA(u, v);
    if (a < 0.35) continue;
    g.fillStyle = `rgba(255,255,255,${(0.6 * a).toFixed(2)})`;
    g.beginPath(); g.arc(u * W, (1 - v) * H, 1.2 + 2.2 * rnd(k, 3), 0, 7); g.fill();
  }
  // drips running down through the thick fog (L5-L6)
  if (s.drip > 0.05) for (let k = 0; k < 9; k++) {
    const u = 0.08 + 0.84 * rnd(k, 11), top = 0.92 - 0.2 * rnd(k, 12), len = (0.25 + 0.4 * rnd(k, 13)) * s.drip;
    if (fogA(u, top) < 0.4) continue;
    g.strokeStyle = "rgba(150,175,195,0.55)"; g.lineWidth = 3.5; g.lineCap = "round";
    g.beginPath(); g.moveTo(u * W, (1 - top) * H);
    for (let y = 0; y <= 1; y += 0.1) g.lineTo(u * W + 3 * Math.sin(y * 9 + k), (1 - top + len * y) * H);
    g.stroke();
    g.fillStyle = "rgba(170,195,215,0.8)"; g.beginPath(); g.arc(u * W, (1 - top + len) * H, 5, 0, 7); g.fill();
  }
  // rain beads on the outside of the glass and a glare streak (the glass reads as glass even when clear)
  for (let k = 0; k < Math.round(70 * rain + 25); k++) {
    const x = rnd(k, 21) * W, y = rnd(k, 22) * H, r = 2.5 + 4.5 * rnd(k, 23);
    g.fillStyle = "rgba(200,220,235,0.45)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.35, 0, 7); g.fill();
  }
  const gr = g.createLinearGradient(W * 0.55, 0, W * 0.8, H);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.45, "rgba(255,255,255,0.16)"); gr.addColorStop(0.55, "rgba(255,255,255,0.2)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(W * 0.62, 0); g.lineTo(W * 0.74, 0); g.lineTo(W * 0.52, H); g.lineTo(W * 0.4, H); g.closePath(); g.fill();
};

// ---------------- the inside of the glass (L12), 600 x 600 ----------------
/** cold glass (pale blue, rain beads blurred behind), a warm puff drifting in from the left (cream cloud carrying tiny
 *  water dots); hit 0..1 = the puff flattens on the glass and its dots turn into droplets; bead 0..1 = droplets grow
 *  and the biggest runs down */
export const glassMacro = (p: Pen, t: number, puff: number, hit: number, bead: number) => {
  const g = p.g;
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "#bcdcf2"); gr.addColorStop(1, "#d8eefa");
  g.fillStyle = gr; g.fillRect(0, 0, 600, 600);
  // the street outside, soft (rain beads on the far side)
  for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(140,170,200,0.35)"; g.beginPath(); g.arc(rnd(k, 1) * 600, rnd(k, 2) * 600, 6 + 10 * rnd(k, 3), 0, 7); g.fill(); }
  // frost-cold sheen: a few icy lines in the corners
  for (let k = 0; k < 10; k++) { const x = rnd(k, 4) < 0.5 ? 30 * rnd(k, 5) : 570 + 30 * rnd(k, 5), y = 600 * rnd(k, 6); p.stroke([[x, y], [x + 30 * (rnd(k, 7) - 0.5), y + 40]], 4, "rgba(255,255,255,0.7)"); }
  // the warm puff
  if (puff > 0 && hit < 1) {
    const cx = -80 + 330 * puff + 40 * hit, cy = 290, rx = 150 + 60 * hit, ry = 120 - 30 * hit, al = 0.92 * (1 - hit * 0.85);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28, x = cx + rx * 0.55 * Math.cos(a + t), y = cy + ry * 0.5 * Math.sin(a + t * 0.7), r = 70 + 20 * Math.sin(i + t * 2);
      const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(255,236,210,${al.toFixed(3)})`); rg.addColorStop(1, "rgba(255,236,210,0)");
      g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // the water it carries: little blue dots
    for (let k = 0; k < 26; k++) {
      const x = cx + (rnd(k, 8) - 0.5) * rx * 1.3, y = cy + (rnd(k, 9) - 0.5) * ry * 1.3;
      p.ell(x, y, 5, 5, `rgba(60,150,230,${(1 - hit).toFixed(2)})`, 0);
    }
    // warm shimmer lines
    for (let i = 0; i < 3; i++) p.stroke([[cx - 90 + i * 60, cy + 60], [cx - 70 + i * 60, cy - 10], [cx - 90 + i * 60, cy - 70]], 6, `rgba(255,170,90,${(0.6 * (1 - hit)).toFixed(2)})`);
  }
  // droplets on the glass
  if (hit > 0) for (let k = 0; k < 34; k++) {
    const x = 170 + 360 * rnd(k, 10), y = 150 + 300 * rnd(k, 11), r = (3 + 13 * rnd(k, 12)) * (0.3 + 0.7 * hit) * (0.6 + 0.6 * bead);
    if (rnd(k, 13) > hit + 0.15) continue;
    p.ell(x, y, r, r * 1.05, "rgba(150,200,235,0.9)", Math.min(5, r * 0.35));
    p.ell(x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.3, "#ffffff", 0);
  }
  // the biggest droplet runs down with a clear trail
  if (bead > 0.4) {
    const k2 = clamp01((bead - 0.4) / 0.6), x = 380, y0 = 300, y = y0 + 230 * k2;
    p.stroke([[x, y0], [x + 4, (y0 + y) / 2], [x, y]], 10, "rgba(220,240,255,0.8)");
    p.ell(x, y, 17, 19, "rgba(150,200,235,0.95)", 5); p.ell(x - 6, y - 7, 6, 6, "#ffffff", 0);
  }
  // the glass edge (seal) at the bottom
  p.poly([[0, 560], [600, 560], [600, 600], [0, 600]], "#2a2d38", 0);
};

// ---------------- the A/C box cutaway, 700 x 520 ----------------
export type Diag = { t: number; coil: number; drip: number; heat: number; sweat: number };
/** the A/C box cut open: wet cabin air (blue dots) blown in from the left by the fan, through the COLD coil (blue fins,
 *  frost) where the water sticks, beads and drips into the drain tube (out under the car), then through the HEATER core
 *  (orange fins) and out of the vent up to the windshield sliver at the top right: warm, dry air (no dots) */
export const acDiagram = (p: Pen, s: Diag) => {
  p.ol = 9;
  const g = p.g;
  // the box housing (cut open)
  p.poly(rr(20, 70, 620, 420, 40), "#eef2f6", 12);
  p.poly(rr(40, 92, 600, 398, 28), "#ffffff", 0);
  // the outlet duct up to the windshield
  p.poly([[520, 92], [600, 92], [640, 30], [690, 0], [700, 60], [660, 92], [600, 150], [520, 150]], "#eef2f6", 10);
  p.poly([[628, 14], [700, 0], [700, 40], [640, 46]], "#bfe3f6", 7);
  // the drain tube down out of the bottom
  p.poly([[268, 398], [296, 398], [296, 500], [268, 500]], "#3a3d4a", 8);
  // the fan (left)
  const fx = 110, fy = 250;
  p.ell(fx, fy, 62, 62, "#d6dce6", 9);
  for (let i = 0; i < 5; i++) { const a = s.t * 9 + (i * 2 * Math.PI) / 5; p.ell(fx + 30 * Math.cos(a), fy + 30 * Math.sin(a), 26, 11, "#8a94a8", 6, 0, 360, (a * 180) / Math.PI); }
  p.ell(fx, fy, 12, 12, "#3a3d4a", 0);
  // the cold coil (evaporator)
  const cx0 = 230, cx1 = 330, top = 120, bot = 380, cold = s.coil;
  p.poly([[cx0, top], [cx1, top], [cx1, bot], [cx0, bot]], `rgb(${Math.round(190 - 110 * cold)},${Math.round(205 - 40 * cold)},${Math.round(220 + 30 * cold)})`, 10);
  for (let x = cx0 + 10; x < cx1; x += 14) p.stroke([[x, top + 6], [x, bot - 6]], 5, "rgba(255,255,255,0.75)");
  for (let k = 0; k < 7 * cold; k++) { const y = top + 25 + k * 34; p.stroke([[cx0 + 12, y], [cx1 - 12, y + 8]], 4, "rgba(255,255,255,0.9)"); }
  txt(p, "COLD", (cx0 + cx1) / 2, top - 22, 34, "#1e6fd0", { stroke: "#ffffff", sw: 8 });
  // the heater core
  const hx0 = 420, hx1 = 500, heat = s.heat;
  p.poly([[hx0, top + 30], [hx1, top + 30], [hx1, bot - 30], [hx0, bot - 30]], `rgb(${Math.round(220 + 30 * heat)},${Math.round(150 - 20 * heat)},${Math.round(90 - 40 * heat)})`, 10);
  for (let x = hx0 + 10; x < hx1; x += 14) p.stroke([[x, top + 36], [x, bot - 36]], 5, "rgba(255,230,200,0.8)");
  txt(p, "HEAT", (hx0 + hx1) / 2, top + 6, 34, "#d8502a", { stroke: "#ffffff", sw: 8 });
  // air flow: wet dots before the coil, none after; warm arrows out of the vent
  const flow = (s.t * 0.9) % 1;
  for (let k = 0; k < 16; k++) {
    const x = 60 + ((rnd(k, 1) * 160 + flow * 160) % 160), y = 130 + 240 * rnd(k, 2);
    p.ell(x, y, 8, 8, "#3a8ee0", 4);
  }
  for (let k = 0; k < 3; k++) {
    const x = 350 + ((k * 60 + flow * 180) % 180), y = 180 + 70 * k;
    p.stroke([[x - 30, y], [x + 20, y]], 10, "rgba(170,190,210,0.9)"); p.poly([[x + 20, y - 14], [x + 42, y], [x + 20, y + 14]], "rgba(170,190,210,0.95)", 4);
  }
  for (let k = 0; k < 3; k++) {
    const x = 510 + ((k * 40 + flow * 90) % 90), y = 160 - k * 10;
    p.stroke([[x - 30, y + 40], [x, y], [x + 30, y - 30]], 11, `rgba(255,140,70,${(0.4 + 0.6 * heat).toFixed(2)})`);
  }
  // water: beads on the coil fins, swelling and dripping down into the tube
  const d = s.drip, sw = s.sweat;
  for (let k = 0; k < 18; k++) {
    const x = cx0 + 8 + (cx1 - cx0 - 16) * rnd(k, 3), y = top + 20 + (bot - top - 40) * rnd(k, 4), r = (4 + 7 * rnd(k, 5)) * (0.4 + 0.6 * Math.max(d, sw)) * (1 + 0.5 * sw);
    if (d < 0.05 && sw < 0.05) break;
    p.ell(x, y, r, r * 1.1, "#5ab4f2", 4); p.ell(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.3, "#ffffff", 0);
  }
  if (d > 0.3 || sw > 0.1) for (let k = 0; k < 4; k++) {
    const u = (s.t * (1.1 + 0.8 * sw) + k / 4) % 1, x = 282, y = bot + 6 + 110 * u;
    p.ell(x, y, 9 + 4 * sw, 11 + 4 * sw, "#5ab4f2", 4);
  }
  // the drip leaves the tube (under the car)
  txt(p, "DRAIN", 282, 470, 26, "#ffffff", { stroke: "#3a3d4a", sw: 8, rot: -1.5708 });
};

// ---------------- the sweating lemonade glass, 400 x 600 ----------------
/** sweat 0..1: droplets bead and run down, a wet ring spreads under the glass */
export const sweatGlass = (p: Pen, t: number, sweat: number) => {
  p.ol = 9;
  const g = p.g;
  // wet ring on the table
  p.ell(200, 560, 150 + 30 * sweat, 26 + 4 * sweat, `rgba(120,160,200,${(0.25 + 0.4 * sweat).toFixed(2)})`, 0);
  // the glass: lemonade inside, ice cubes, a striped straw, a lemon slice on the rim
  const body: P2[] = [[70, 90], [330, 90], [300, 560], [100, 560]];
  p.poly([[96, 160], [304, 160], [298, 550], [102, 550]], "#ffe46a", 0);
  for (let k = 0; k < 4; k++) { const x = 130 + k * 42, y = 200 + (k % 2) * 60; p.poly(rr(x, y, x + 64, y + 60, 12), "rgba(240,252,255,0.85)", 6); }
  p.poly([[248, 20], [262, 16], [236, 300], [222, 300]], "#ffffff", 6);
  for (let i = 0; i < 6; i++) p.stroke([[254 - i * 2.6, 30 + i * 45], [250 - i * 2.6, 50 + i * 45]], 9, "#e8423a");
  p.poly(body, "rgba(220,240,255,0.25)", 11);
  p.stroke([[100, 110], [126, 520]], 10, "rgba(255,255,255,0.8)");
  p.ell(90, 98, 58, 58, "#ffd23a", 8, 200, 380); p.ell(90, 98, 44, 44, "#fff3a8", 0, 200, 380);
  // frosty cold sheen + the sweat: beads that grow and run down
  for (let k = 0; k < 40; k++) {
    const x = 105 + 190 * rnd(k, 1), y0 = 120 + 400 * rnd(k, 2), r = (3 + 8 * rnd(k, 3)) * (0.4 + 0.6 * sweat);
    const run = rnd(k, 4) < 0.25 ? clamp01(sweat * 1.6 - 0.4) * ((t * 0.3 + rnd(k, 5)) % 1) * 140 : 0;
    if (run > 0) p.stroke([[x, y0], [x, y0 + run]], r * 0.9, "rgba(200,230,250,0.7)");
    p.ell(x, y0 + run, r, r * 1.1, "rgba(200,235,255,0.95)", 3); p.ell(x - r * 0.3, y0 + run - r * 0.35, r * 0.3, r * 0.3, "#ffffff", 0);
  }
  void g;
};

/** a big umbrella over KC, 500 x 340 */
export const umbrella = (p: Pen) => {
  p.ol = 10;
  const pts: P2[] = [[20, 250]];
  for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; pts.push([250 + 230 * Math.cos(a), 250 + 210 * Math.sin(a)]); }
  pts.push([480, 250]);
  for (let i = 0; i < 4; i++) { pts.push([420 - i * 120 + 60, 222]); pts.push([420 - i * 120, 250]); }
  p.poly(pts, "#e8423a", 11);
  for (let i = 1; i < 4; i++) { const a = Math.PI + (i / 4) * Math.PI; p.stroke([[250, 40], [250 + 230 * Math.cos(a) * 0.98, 250 + 210 * Math.sin(a) * 0.2 + 10]], 6, "rgba(120,20,20,0.5)"); }
  p.stroke([[250, 40], [250, 340]], 10);
  p.ell(250, 34, 12, 12, "#2a2430", 0);
};

/** the number plate, 520 x 130: FOGGY */
export const plate = (p: Pen) => {
  p.poly(rr(8, 8, 512, 122, 16), "#f6f4ea", 9);
  p.poly(rr(22, 22, 498, 108, 10), null, 4);
  txt(p, "FOGGY", 260, 68, 78, "#26408a");
};

// ---------------- effects ----------------
/** a frosty breath puff, 300 x 300, t 0..1 (swells and fades; the card itself drifts) */
export const fxBreath = (p: Pen, t: number) => {
  const g = p.g;
  for (let i = 0; i < 5; i++) {
    const x = 150 + 30 * Math.sin(i * 2.1) * (0.4 + t), y = 150 + 40 * Math.sin(i * 1.3 + t * 3), r = (30 + 14 * i) * (0.5 + t);
    const al = (0.62 * Math.sin(Math.PI * Math.min(1, t * 1.2))).toFixed(3);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(245,250,255,${al})`); gr.addColorStop(1, "rgba(245,250,255,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};
/** a falling water drop, 120 x 160 */
export const drop = (p: Pen) => { p.poly([[60, 10], [100, 95], [92, 130], [60, 150], [28, 130], [20, 95]], "#5ab4f2", 7); p.dot(46, 100, 10, "#e6f6ff"); };
/** ripple rings on the puddle (flat), 400 x 400, t 0..1 */
export const ripple = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const u = t - i * 0.18;
    if (u <= 0 || u >= 1) continue;
    p.ell(200, 200, 30 + 160 * u, 30 + 160 * u, null, 7 * (1 - u));
  }
};
/** the puddle (flat), 400 x 400: glossy grey-blue with a sky glint; k 0..1 grows it */
export const puddle = (p: Pen, k: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.28, r = (80 + 110 * k) * (1 + 0.12 * Math.sin(a * 3) + 0.06 * Math.sin(a * 7)); pts.push([200 + r * Math.cos(a), 200 + r * Math.sin(a)]); }
  p.poly(pts, "#8fb1cc", 0);
  p.ell(170, 170, 40 + 40 * k, 12 + 10 * k, "rgba(255,255,255,0.55)", 0, 0, 360, -20);
};
/** heat shimmer rising out of a vent, 300 x 420 */
export const heatWaves = (p: Pen, t: number, k = 1, col = "255,140,70") => {
  for (let i = 0; i < 4; i++) {
    const x = 50 + i * 66, pts: P2[] = [];
    for (let y = 400; y > 30; y -= 20) pts.push([x + 16 * Math.sin(y * 0.04 + t * 8 + i), y - 60 * ((t + i / 4) % 1)]);
    p.stroke(pts, 12, `rgba(${col},${(0.7 * k).toFixed(3)})`);
  }
};
void INK;
