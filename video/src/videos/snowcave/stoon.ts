// Our own 2D drawings for "Why He Dug Into the Snow to Stay Warm" (Canvas2D through the Pen API): the two climbers' outfits,
// the snow shovel and the reaching arms drawn on the rig (FrontOpts.over), frost on the brows, ski goggles, and the prop /
// effect cards: flying snow clumps, the price tag, the tent door and its zipper, the thermometer face, the rescue helicopter
// with KC in the cockpit (his cameo), the frosted gold watch, the mitten on the lip of the tunnel, steam, air arrows, the
// FOR SALE sign, blizzard streaks and snowfall, breath puffs and shiver lines.
import { Pen, INK, Outfit, OverInfo, mix } from "./toon";
import { txt } from "./ftoon";
import { drawMascot } from "../../shared/mascot";

type P2 = [number, number];
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const rr = (x0: number, y0: number, x1: number, y1: number, r: number, n = 6): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) { const t = ((a + (90 * i) / n) * Math.PI) / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return pts;
};
const rot = (pts: P2[], a: number, cx: number, cy: number): P2[] => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const bez = (a: P2, k: P2, b: P2, n = 12): P2[] => { const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], o: P2[] = []; for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; o.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); } return o; };
/** a lumpy round blob (snow) around (cx, cy) */
const lumpy = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 22, k = 0.16): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, j = 1 + k * (hh(i, seed) - 0.5) + 0.08 * Math.sin(3 * a + seed); o.push([cx + rx * j * Math.cos(a), cy + ry * j * Math.sin(a)]); }
  return o;
};

// ---------------- the cast (both invented) ----------------
/** the mountain guide: a red-orange parka with its hood up, a full dark beard, sturdy boots */
export const GUIDE: Outfit = { jacket: "#e8502c", pants: "#34405c", boots: "#5a3a26", hat: "hood", cap: "#c93f24", moustache: "#4a2e1e", bushy: true, skin: "#d9a074", noButtons: true, build: "adult", armInk: true };
/** the rich climber: a shiny gold puffer, purple trousers, a slick swept-up quiff */
export const RICH: Outfit = { jacket: "#ffc93a", pants: "#6a3fb0", boots: "#2e2a36", hat: "quiff", hair: "#3a2418", skin: "#f7d2b2", buttons: "#fff2c0", build: "tall", armInk: true };
/** ... frozen: the face gone pale blue */
export const RICH_COLD: Outfit = { ...RICH, skin: "#dde6f2" };
/** ... next winter, digging hard: red in the face */
export const RICH_HOT: Outfit = { ...RICH, skin: "#f6b49a" };
export const GLOVE = "#7a4ac8";

// ---------------- arms that reach a point (FrontOpts.over, canvas units) ----------------
/** one arm from the shoulder to hand target H; the elbow drops down and out. hand: a small fist (or a mitten) */
export const reach = (p: Pen, g: OverInfo, side: 0 | 1, H: P2, hand = true, mitt?: string) => {
  const S = g.sh[side], dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1, L = Math.max(0.5 * g.HH, 0.515 * d);
  const b = Math.sqrt(Math.max(0, L * L - (d * d) / 4)) * 0.75, out = side ? 1 : -1;
  let nx = -dy / d, ny = dx / d;
  if (ny * 1.0 + nx * out * 0.8 < 0) { nx = -nx; ny = -ny; }
  const E: P2 = [(S[0] + H[0]) / 2 + nx * b, (S[1] + H[1]) / 2 + ny * b];
  const c = bez(S, E, H); p.stroke(c, 13 * g.u, INK); p.stroke(c, 8.6 * g.u, g.armCol);
  if (hand) fist(p, H, g.u, mitt ?? g.skin);
};
export const fist = (p: Pen, H: P2, u: number, col: string) => {
  p.ell(H[0], H[1], 11 * u, 10 * u, col, 2.6 * u);
  for (const k of [-1, 0, 1]) p.stroke([[H[0] + k * 4.8 * u, H[1] - 1 * u], [H[0] + k * 4.8 * u, H[1] + 6 * u]], 1.4 * u);
};

/** the snow shovel held in both hands (canvas units): grip = the T-handle end, B = the middle of the blade's edge,
 *  load = snow on the blade 0..1, mitt = glove colour; the far hand on the grip, the near hand down the shaft */
export const shovelHeld = (p: Pen, g: OverInfo, grip: P2, B: P2, load: number, seed: number, mitt = "#3a3346") => {
  const u = g.u, dx = B[0] - grip[0], dy = B[1] - grip[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (t: number): P2 => [grip[0] + dx * t, grip[1] + dy * t];
  // the blade: a rounded orange scoop across the shaft's end, its edge at B
  const bw = 34 * u, bl = 40 * u, c: P2 = [B[0] - ux * bl * 0.5, B[1] - uy * bl * 0.5];
  const q = (a: number, b: number): P2 => [c[0] + ux * a * bl + nx * b * bw, c[1] + uy * a * bl + ny * b * bw];
  const blade: P2[] = [q(-0.5, -0.62), q(0.1, -0.98), q(0.5, -1.0), q(0.54, 0), q(0.5, 1.0), q(0.1, 0.98), q(-0.5, 0.62)];
  if (load > 0.02) p.poly(lumpy(...q(0.08, 0), bw * 0.9 * load, bl * 0.55 * load, seed), "#f4f9ff", 3 * u);
  p.poly(blade, "#ff8a1e", 3.2 * u);
  p.stroke([q(-0.42, -0.5), q(0.44, -0.86)], 2 * u, "rgba(255,255,255,0.55)");
  p.stroke([q(-0.5, 0), q(0.5, 0)], 2.2 * u, "#c95e0c");
  if (load > 0.02) p.poly(lumpy(...q(0.2, 0.1), bw * 0.75 * load, bl * 0.4 * load, seed + 3), "#ffffff", 2.4 * u);
  // the shaft and its T-handle
  const s0 = at(0.04), s1 = at(0.86);
  p.band([s0, s1], "#3c4256", 5.4 * u, 2 * u, "round");
  p.band([[grip[0] + nx * 13 * u, grip[1] + ny * 13 * u], [grip[0] - nx * 13 * u, grip[1] - ny * 13 * u]], "#2a2c38", 6 * u, 2 * u, "round");
  reach(p, g, 1, grip, true, mitt); reach(p, g, 0, at(0.45), true, mitt);
};

/** frost on a face (FrontOpts.over, "head" layer): white crystals over both brows and lashes, rime on the hair, an icicle
 *  under the nose; k 0..1 */
export const frostFace = (p: Pen, g: OverInfo, k: number) => {
  if (k <= 0.01) return;
  const u = g.u, by = g.hc - 0.16 * g.HH;
  for (const s of [-1, 1]) {
    const cx = 300 + s * 22 * u;
    for (let i = 0; i < 7; i++) {
      const t = (i - 3) / 3, x = cx + t * 13 * u, y = by - 3 * u * (1 - t * t), r = (3 + 4 * hh(i, s)) * u * k;
      p.poly([[x, y - r * 1.6], [x + r * 0.5, y - r * 0.3], [x + r * 1.4, y], [x + r * 0.5, y + r * 0.4], [x, y + r * 1.3], [x - r * 0.5, y + r * 0.4], [x - r * 1.4, y], [x - r * 0.5, y - r * 0.3]], "#ffffff", 1.2 * u);
    }
  }
  for (let i = 0; i < 9; i++) { const x = 300 + (i - 4) * 9 * u, y = g.hc - 0.43 * g.HH + 4 * u * Math.abs(i - 4) * 0.3; p.ell(x, y, 4 * u * k, 2.6 * u * k, "#f4fbff", 1 * u); }
  const ic = 12 * u * k;
  p.poly([[300 - 3 * u, g.hc + 0.1 * g.HH], [300 + 3 * u, g.hc + 0.1 * g.HH], [300, g.hc + 0.1 * g.HH + ic]], "#dff3ff", 1.2 * u);
};
/** ski goggles pushed up on the forehead (FrontOpts.over, "head" layer): a gold frame, a purple mirror lens, the strap */
export const goggles = (p: Pen, g: OverInfo) => {
  const u = g.u, y = g.hc - 0.3 * g.HH;
  p.band([[300 - 52 * u, y + 4 * u], [300 + 52 * u, y + 4 * u]], "#2e2a36", 6 * u, 1.4 * u);
  p.poly(rr(300 - 38 * u, y - 10 * u, 300 + 38 * u, y + 12 * u, 10 * u), "#ffcf3a", 2.6 * u);
  p.poly(rr(300 - 32 * u, y - 6 * u, 300 + 32 * u, y + 8 * u, 7 * u), "#8a5ae0", 1.8 * u);
  p.stroke([[300 - 24 * u, y - 2 * u], [300 - 8 * u, y - 4 * u]], 2.4 * u, "rgba(255,255,255,0.8)");
};

// ---------------- prop and effect cards ----------------
/** a clump of snow flung off the shovel, 300 x 300 */
export const snowClump = (p: Pen, seed: number) => {
  p.poly(lumpy(150, 158, 112, 92, seed, 20, 0.3), "#cfe0f2", 9);
  p.poly(lumpy(140, 140, 90, 72, seed + 1, 18, 0.26), "#ffffff", 0);
  for (let i = 0; i < 4; i++) p.ell(110 + 30 * i * hh(i, seed), 120 + 40 * hh(i, seed + 2), 10, 8, "#ffffff", 0);
};
/** the price tag on its string, 300 x 420: the string's knot at (150, 20) */
export const priceTag = (p: Pen) => {
  p.stroke([[150, 18], [150, 96]], 5, "#5a4a3a");
  const tag: P2[] = [[150, 92], [262, 150], [262, 404], [38, 404], [38, 150]];
  p.poly(tag, "#fff1b8", 10);
  p.ell(150, 140, 15, 15, "#5a4a3a", 5);
  txt(p, "$10,000", 150, 270, 70, "#1f3a7a", { maxW: 200 });
  p.stroke([[70, 340], [230, 340]], 6, "#c8323a");
};
/** the tent door, 600 x 720 (the porch's front face): zip 0..1 = the slider's way down the middle, open 0..1 = the two
 *  flaps pulled aside; glow = warm light inside (the heater, the lantern) */
export const tentDoor = (p: Pen, zip: number, open: number, glow: number) => {
  const g = p.g, Y0 = 470, R = 230;
  const out: P2[] = [[300 - R, 716], [300 - R, Y0]];
  for (let i = 1; i < 18; i++) { const a = Math.PI * (1 - i / 18); out.push([300 + R * Math.cos(a), Y0 - R * Math.sin(a)]); }
  out.push([300 + R, Y0], [300 + R, 716]);
  const top = Y0 - R;
  // the inside: dark, warm when lit
  const inner = `rgb(${Math.round(60 + 150 * glow)},${Math.round(36 + 80 * glow)},${Math.round(30 + 20 * glow)})`;
  p.poly(out, inner, 0);
  if (glow > 0.05) { const r = g.createRadialGradient(300, 600, 10, 300, 600, 300); r.addColorStop(0, `rgba(255,190,90,${(0.85 * glow).toFixed(3)})`); r.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = r; p.clip(out, () => g.fillRect(0, 0, 600, 720)); }
  // the slit opens behind the slider; then the flaps fold aside
  const zy = top + 8 + (712 - top - 8) * zip, w = R * open;
  for (const s of [-1, 1]) {
    const flap: P2[] = [];
    for (let i = 0; i <= 20; i++) {
      const y = top + ((716 - top) * i) / 20, inA = y < zy;
      const edge = 300 + s * (inA ? Math.max(6 * Math.sin((Math.PI * (y - top)) / Math.max(30, zy - top)) * (1 - open) + w * (0.6 + 0.4 * ((y - top) / (716 - top))), 2) : 0);
      flap.push([edge, y]);
    }
    const poly: P2[] = [...flap, [300 + s * (R + 40), 716], [300 + s * (R + 40), top - 20]];
    // nylon flap: a soft gradient toward the seam and two curved folds (draft 2: the straight lines read as wooden planks)
    p.clip(out, () => {
      p.poly(poly, "#f2b432", 9);
      p.clip(poly, () => {
        const gr = g.createLinearGradient(300, 0, 300 + s * (R + 40), 0); gr.addColorStop(0, "rgba(150,80,0,0.28)"); gr.addColorStop(0.35, "rgba(255,240,190,0.18)"); gr.addColorStop(1, "rgba(150,80,0,0.12)");
        g.fillStyle = gr; g.fillRect(0, 0, 600, 720);
        for (const k of [0.35, 0.7]) { const x0 = 300 + s * (w * 0.6 + (R - w * 0.6) * k); p.stroke([[x0 - s * 30, top + 60], [x0 + s * 10, top + 260], [x0 - s * 14, 500], [x0 + s * 18, 700]], 7, "rgba(170,95,10,0.32)"); p.stroke([[x0 - s * 22, top + 70], [x0 + s * 18, top + 270], [x0 - s * 6, 505]], 4, "rgba(255,245,210,0.45)"); }
      });
    });
  }
  if (open > 0.5) p.ell(300, top + 34, R * open, 30, "#d8961e", 8);
  // the zipper and its slider
  if (zip < 0.99 || open < 0.05) { p.stroke([[300, top + 6], [300, 712]], 6, "#7a4a10"); p.poly(rr(286, zy - 20, 314, zy + 20, 7), "#c8ccd8", 5); p.stroke([[300, zy + 18], [300, zy + 52]], 6, "#c8ccd8"); }
  // the webbing trim round the door, with a stitched line
  g.save(); p.path(out.slice(0, out.length), false); g.lineWidth = 34; g.strokeStyle = "#3a2a5a"; g.stroke(); g.setLineDash([12, 10]); g.lineWidth = 3; g.strokeStyle = "#ffd24a"; g.stroke(); g.restore();
  p.poly(out, null, 12);
};
/** the thermometer's face, 300 x 760: +10 at the top to -40 at the bottom, the red column, the reading on top;
 *  frost 0..1 = rime growing round the edges */
export const thermoFace = (p: Pen, temp: number, frost: number) => {
  p.poly(rr(18, 18, 282, 742, 60), "#ffffff", 12);
  const y = (d: number) => 210 + ((10 - d) / 50) * 430;
  p.poly(rr(126, y(10) - 30, 174, 680, 24), "#e9eef5", 7);
  for (let d = 10; d >= -40; d -= 5) { const big = d % 10 === 0; p.stroke([[big ? 186 : 186, y(d)], [big ? 226 : 210, y(d)]], big ? 7 : 4); if (big) txt(p, `${d}`, 76, y(d), 40, d < 0 ? "#2f5fc0" : "#c8323a", { maxW: 92 }); }
  const top = y(Math.max(-40, Math.min(10, temp)));
  p.poly(rr(136, top, 164, 690, 14), "#e8322e", 0);
  p.ell(150, 690, 44, 44, "#e8322e", 8);
  p.ell(138, 676, 12, 12, "rgba(255,255,255,0.75)", 0);
  // the reading
  const t = Math.round(temp);
  p.poly(rr(46, 52, 254, 156, 22), t < 0 ? "#2f5fc0" : "#3a9a5a", 8);
  txt(p, `${t}°`, 150, 106, 82, "#ffffff", { maxW: 190 });
  if (frost > 0.02) for (let i = 0; i < 40; i++) {
    const side = i % 4, s = hh(i, 3), r = (10 + 18 * hh(i, 4)) * frost;
    const x = side === 0 ? 24 + 10 * s : side === 1 ? 276 - 10 * s : 30 + 240 * s, yy = side < 2 ? 40 + 680 * hh(i, 5) : side === 2 ? 26 + 8 * s : 734 - 8 * s;
    p.poly([[x, yy - r], [x + r * 0.35, yy - r * 0.3], [x + r, yy], [x + r * 0.35, yy + r * 0.3], [x, yy + r], [x - r * 0.35, yy + r * 0.3], [x - r, yy], [x - r * 0.35, yy - r * 0.3]], "#f2faff", 2.5);
  }
};
/** the rescue helicopter, 1000 x 600, flying to the left; KC sits in the bubble (his cameo); spin = rotor phase,
 *  kc = his face ("shock" fighting the storm, "grin" + wave turning home) */
export const helicopter = (p: Pen, spin: number, kc: "shock" | "grin", wave: number) => {
  const g = p.g;
  // tail boom + fin + tail rotor
  p.poly([[560, 300], [930, 262], [940, 300], [570, 352]], "#e8423a", 9);
  p.poly([[880, 268], [960, 160], [985, 170], [940, 300]], "#e8423a", 8);
  p.ell(950, 200, 46, 12 + 30 * Math.abs(Math.sin(spin * 3)), "rgba(60,60,80,0.35)", 4);
  // skids
  for (const x of [300, 520]) p.stroke([[x, 420], [x - 20, 480]], 9, "#3a3a4a");
  p.stroke([[170, 482], [620, 482], [650, 466]], 11, "#3a3a4a");
  // body
  const body: P2[] = [[160, 330], [190, 240], [280, 196], [520, 196], [610, 250], [620, 360], [560, 420], [240, 430], [180, 400]];
  p.poly(body, "#e8423a", 11);
  p.poly([[230, 380], [600, 372], [596, 398], [236, 408]], "#ffffff", 0);
  p.poly([[440, 300], [470, 300], [470, 270], [500, 270], [500, 300], [530, 300], [530, 330], [500, 330], [500, 360], [470, 360], [470, 330], [440, 330]], "#ffffff", 5);
  // the bubble with KC in it
  const bub: P2[] = [[150, 340], [170, 250], [230, 205], [330, 198], [360, 260], [356, 380], [200, 400]];
  p.poly(bub, "#bfe4ff", 9);
  p.clip(bub, () => {
    g.save(); g.translate(140, 150); g.scale(0.36, 0.36);
    drawMascot(g, { pose: wave > 0.05 ? "wave" : "hero", expr: kc, look: kc === "shock" ? 0.6 : 0, wind: spin * 0.3 });
    g.restore();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(190, 400); g.lineTo(260, 200); g.lineTo(300, 200); g.lineTo(230, 400); g.fill();
  });
  p.poly(bub, null, 9);
  // the main rotor: hub, mast, a blurred disc and two blades
  p.poly(rr(370, 160, 430, 200, 10), "#3a3a4a", 7);
  p.ell(400, 150, 420, 26, "rgba(70,70,90,0.22)", 0);
  for (const s of [0, 1]) { const a = spin * 4 + s * Math.PI, L = 420 * Math.cos(a); p.line([[400, 150], [400 + L, 150 + 8 * Math.sin(a)]], "#4a4a5a", 13); }
  p.ell(400, 152, 18, 12, "#3a3a4a", 5);
};
/** the rich man's forearm with his frosted gold watch, 360 x 1000, reaching up from the bottom: the dial reads 2:00 AM */
export const watchArm = (p: Pen, frost: number, shake: number) => {
  const g = p.g, sl: P2[] = [[70, 420], [290, 420], [330, 1010], [30, 1010]];
  p.poly(sl, "#ffc93a", 10);
  p.clip(sl, () => { for (const [y0, y1] of [[560, 600], [720, 760], [880, 920]]) { g.fillStyle = "#e8a92a"; g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(180, y1 + 20, 360, y0); g.lineTo(360, y1); g.quadraticCurveTo(180, y1 + 40, 0, y1); g.fill(); } g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(90, 420, 26, 600); });
  p.poly(sl, null, 10);
  // the mitten
  p.poly(rr(92, 150, 268, 420, 80), GLOVE, 10);
  p.poly(rr(40, 250, 120, 380, 40), GLOVE, 9);
  // the watch on the cuff: a gold case, a white dial, hands at 2:00, AM
  const cx = 180 + shake * 4, cy = 470;
  p.poly(rr(cx - 120, cy - 40, cx + 120, cy + 40, 20), "#c8901e", 8);
  p.ell(cx, cy, 104, 104, "#ffd24a", 10);
  p.ell(cx, cy, 84, 84, "#fffaf0", 7);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.stroke([[cx + 66 * Math.sin(a), cy - 66 * Math.cos(a)], [cx + 78 * Math.sin(a), cy - 78 * Math.cos(a)]], i % 3 ? 4 : 8); }
  p.stroke([[cx, cy], [cx + 40 * Math.sin(Math.PI / 3), cy - 40 * Math.cos(Math.PI / 3)]], 11);
  p.stroke([[cx, cy], [cx, cy - 66]], 7);
  txt(p, "2:00 AM", cx, cy + 34, 30, "#1f3a7a", { maxW: 110 });
  p.ell(cx, cy, 9, 9, INK, 0);
  if (frost > 0.02) for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = (8 + 10 * hh(i, 7)) * frost, x = cx + 96 * Math.cos(a), y = cy + 96 * Math.sin(a); p.poly([[x, y - r], [x + r * 0.3, y], [x, y + r], [x - r * 0.3, y]], "#f2faff", 2); }
};
/** his frosted mitten slapping onto the lip of the tunnel, 360 x 1000, reaching up from the bottom (palm down at the top) */
export const mittArm = (p: Pen, frost: number) => {
  const g = p.g, sl: P2[] = [[80, 380], [280, 380], [320, 1010], [40, 1010]];
  p.poly(sl, "#ffc93a", 10);
  p.clip(sl, () => { g.fillStyle = "#e8a92a"; for (const y of [560, 760]) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(180, y + 60, 360, y); g.lineTo(360, y + 40); g.quadraticCurveTo(180, y + 100, 0, y + 40); g.fill(); } });
  p.poly(sl, null, 10);
  p.poly(rr(70, 120, 290, 400, 90), GLOVE, 10);
  p.poly(rr(26, 240, 110, 350, 40), GLOVE, 9);
  for (let i = 0; i < 18 * frost; i++) p.ell(90 + 180 * hh(i, 2), 140 + 120 * hh(i, 3), 10, 7, "#f2faff", 2);
};
/** steam curling up from a hot cup, 200 x 320, t loops */
export const steam = (p: Pen, t: number) => {
  for (let i = 0; i < 2; i++) {
    const pts: P2[] = [];
    for (let y = 300; y > 30; y -= 14) pts.push([80 + i * 44 + 18 * Math.sin(y * 0.045 + t * 6.28 + i * 2), y - 40 * ((t + i * 0.5) % 1)]);
    p.stroke(pts, 12, `rgba(255,255,255,${(0.8 - 0.2 * i).toFixed(2)})`);
  }
};
/** an air arrow drawn along a path up to k (0..1), 800 x 800 (canvas px path); warm = stale warm air, else fresh cold air */
export const airArrow = (p: Pen, path: P2[], k: number, warm: boolean) => {
  if (k <= 0.01) return;
  const n = Math.max(2, Math.round(path.length * k)), pts = path.slice(0, n), col = warm ? "#ff9a4a" : "#4ab0ff";
  p.stroke(pts, 34, INK); p.stroke(pts, 22, col);
  const a = pts[n - 1], b = pts[n - 2], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
  p.poly(rot([[a[0] + 44, a[1]], [a[0] - 14, a[1] - 34], [a[0] - 14, a[1] + 34]], ang, a[0], a[1]), col, 8);
};
/** a wooden FOR SALE sign on a stake, 420 x 520 */
export const forSale = (p: Pen) => {
  p.poly([[196, 260], [224, 260], [228, 520], [192, 520]], "#a8703c", 8);
  p.poly(rr(20, 30, 400, 280, 22), "#ffffff", 11);
  p.poly(rr(40, 50, 380, 260, 14), "#e8322e", 0);
  txt(p, "FOR", 210, 108, 76, "#ffffff");
  txt(p, "SALE", 210, 200, 96, "#ffffff", { maxW: 320 });
};

// ---------------- weather and breath ----------------
const rnd = (seed: number, i: number) => hh(i, seed);
/** falling snow (soft flakes), 540 x 960; off 0..1 scrolls down, drift = sideways wind (px per loop) */
export const snowfall = (p: Pen, seed: number, off: number, size: number, n: number, alpha = 0.9, drift = 0) => {
  const g = p.g;
  for (let i = 0; i < n; i++) {
    const x = ((rnd(seed, i) * 540 + 16 * Math.sin(off * 6.28 * 2 + i) - drift * off) % 540 + 540) % 540, y = ((rnd(seed, i + 500) + off) % 1) * 1000 - 20, r = size * (0.6 + 0.6 * rnd(seed, i + 900));
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${alpha})`); gr.addColorStop(0.6, `rgba(255,255,255,${alpha * 0.8})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};
/** wind-driven blizzard streaks, 540 x 960: long soft slanted dashes; off 0..1 scrolls them across */
export const streaks = (p: Pen, seed: number, off: number, n: number, len: number, w: number, alpha: number) => {
  const g = p.g; g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x0 = (((rnd(seed, i) + off * 1.6) % 1) * 760) - 110, y0 = ((rnd(seed, i + 300) + off * 0.5) % 1) * 1060 - 50, L = len * (0.5 + rnd(seed, i + 600));
    const gr = g.createLinearGradient(x0, y0, x0 - L, y0 - L * 0.32);
    gr.addColorStop(0, `rgba(255,255,255,${alpha})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.strokeStyle = gr; g.lineWidth = w * (0.6 + 0.8 * rnd(seed, i + 800));
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - L, y0 - L * 0.32); g.stroke();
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
/** a cold breath puff (white, soft), 300 x 240; t 0..1 */
export const fxBreath = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const r = (26 + 16 * i) * (0.4 + 0.8 * t), x = 40 + 60 * i * (0.4 + t), y = 140 - 16 * i * t;
    p.ell(x, y, r, r * 0.8, `rgba(245,250,255,${(0.85 * (1 - t)).toFixed(3)})`, 0);
  }
};
/** the heater's cough: a grey puff with a dark core, 400 x 400; t 0..1 */
export const coughPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.3, d = 70 * t, r = (40 + 22 * hh(i, 9)) * (0.5 + 0.8 * t);
    p.ell(200 + d * Math.cos(a), 210 + d * Math.sin(a) - 60 * t, r, r * 0.86, `rgba(${110 + 20 * i},${110 + 20 * i},${120 + 20 * i},${(0.9 * (1 - t * t)).toFixed(3)})`, 0);
  }
};
/** snow puffing out of the drift's roof where the pole breaks through, 300 x 300; t 0..1 */
export const snowPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32, d = 110 * Math.sqrt(t), r = (14 + 12 * hh(i, 4)) * (1 - 0.5 * t);
    p.ell(150 + d * Math.cos(a), 190 + d * Math.sin(a) + 60 * t * t, r, r, `rgba(255,255,255,${(1 - t).toFixed(3)})`, 0);
  }
};
export { mix };
