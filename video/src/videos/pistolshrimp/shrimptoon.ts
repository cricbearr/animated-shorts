// Our own cartoon cast for the pistol-shrimp short, drawn with the same Pen, plum ink and painted crescents as the
// people: the banded pistol shrimp (side view, one giant snapper claw, one slender claw, big cartoon eyes), a striped
// reef fish (alive / dead), a giant thumb, a snapping hand, a generic WWII-style submarine (no markings), a ship hull
// seen from below, and the effect cards (water jet, shockwave ring, sonar ping, gap arrow). No text anywhere.
import { Pen, INK, mul, thickAngle } from "./toon";

type P2 = [number, number];
type C3 = [number, number, number];
const SH: C3 = [0.8, 0.74, 0.86];
const WHITE = "#ffffff";
const rad = (d: number) => (d * Math.PI) / 180;
const ell = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 44): P2[] => {
  const r = rad(rot), out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a);
    out.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return out;
};
const rotP = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const part = (p: Pen, pts: P2[], col: string, light: number, R: number, ow: number) => {
  p.shadedFill(pts, col, mul(col, SH), light, R, 0.4);
  p.inkRing(pts, ow, thickAngle(light));
};
// ---------------- the pistol shrimp ----------------
export const S_DW = 1200, S_DH = 600, S_DSOLE = 560; // body centre stays at x = 500 (the claw reaches past 1000)
const BODY = "#f2784a", BAND = "#fff0dc", BELLY = "#ffb08a", CLAW = "#f06a3c", FINGER = "#e85f34", CLAW_TIP = "#ffe2c4";
export type SEyes = "open" | "lid" | "squint" | "shut" | "smug" | "wide" | "up" | "side";
export type SOpts = {
  open?: number; flex?: number; wig?: number; eyes?: SEyes; look?: number; brow?: number; mouth?: "none" | "flat" | "smirk" | "o";
  light?: number; walk?: number; phase?: number; tint?: string;
};
/** claw shoulder (where the big claw's arm leaves the body) and the closed tip, design units */
export const SHOULDER: P2 = [745, 420];
/** the claw is drawn at 1.55x about the shoulder (a real snapper claw is up to half the body) */
export const CS = 1.55;
const cs = (pts: P2[]): P2[] => pts.map(([x, y]) => [SHOULDER[0] + (x - SHOULDER[0]) * CS, SHOULDER[1] + (y - SHOULDER[1]) * CS]);
export const TIP: P2 = cs([[975, 300]])[0];
export const FLEX_A = -38; // degrees the whole claw lifts at flex 1
export const tipAt = (flex: number): P2 => rotP([TIP], rad(FLEX_A * flex), SHOULDER[0], SHOULDER[1])[0];

const shrimpEye = (p: Pen, x: number, y: number, r: number, o: SOpts, back: boolean) => {
  const kind = o.eyes ?? "open", look = o.look ?? 0, k = back ? 0.82 : 1, R = r * k;
  p.stroke([[x - 4, y + R * 0.9], [x - 10, y + R * 1.7]], 12 * k, mul(o.tint ?? BODY, [0.9, 0.85, 0.85])); // stalk
  p.ell(x, y, R, R * 1.08, WHITE, 7 * k);
  const lx = x + (kind === "up" ? 0.1 : kind === "side" ? -0.35 : look * 0.3) * R, ly = y + (kind === "up" ? -0.4 : 0.05) * R;
  if (kind === "shut") { p.ell(x, y, R, R * 1.08, o.tint ?? BODY, 7 * k); p.arc(x, y + 4, R * 0.62, R * 0.3, 20, 160, 6 * k); return; }
  if (kind === "wide") { p.dot(lx, ly, R * 0.34); return; }
  p.dot(lx, ly + 0.08 * R, R * 0.48);
  const lid = kind === "lid" || kind === "smug" ? 0.46 : kind === "squint" ? 0.62 : 0;
  if (lid > 0) {
    const yl = y - R * 1.08 + 2 * R * 1.08 * lid;
    p.clip(ell(x, y, R, R * 1.08), () => p.poly([[x - R - 4, y - R * 1.2], [x + R + 4, y - R * 1.2], [x + R + 4, yl + (kind === "smug" ? -6 : 0)], [x - R - 4, yl + (kind === "smug" ? 6 : 0)]], o.tint ?? BODY, 0));
    p.stroke([[x - R * 0.95, yl + (kind === "smug" ? 6 : 0)], [x + R * 0.95, yl + (kind === "smug" ? -6 : 0)]], 6 * k);
    if (kind === "squint") p.clip(ell(x, y, R, R * 1.08), () => p.poly([[x - R - 4, y + R * 0.75], [x + R + 4, y + R * 0.75], [x + R + 4, y + R * 1.2], [x - R - 4, y + R * 1.2]], o.tint ?? BODY, 0));
  }
  p.ell(x, y, R, R * 1.08, null, 7 * k);
};

/** side view facing screen-right on a 1200 x 600 canvas (body centre x = 500), soles at y = 560 */
export const shrimp = (p: Pen, o: SOpts) => {
  const light = o.light ?? rad(-120), ow = 9, body = o.tint ?? BODY, open = o.open ?? 0, flex = o.flex ?? 0, wig = o.wig ?? 0;
  const ph = (o.phase ?? 0) * Math.PI * 2, walk = o.walk ?? 0;
  // antennae (behind everything)
  p.g.lineCap = "round";
  p.stroke([[770, 318], [820, 200], [760, 90], [640, 40]], 5);
  p.stroke([[780, 324], [880, 230], [960, 150], [995, 70]], 5);
  p.stroke([[770, 330], [900, 300], [990, 250]], 4);
  // walking legs + swimmerets
  for (let i = 0; i < 5; i++) {
    const x0 = 520 + i * 46, sw = walk * 14 * Math.sin(ph + i * 1.3);
    p.stroke([[x0, 455], [x0 + 18 + sw, 515], [x0 + 6 + sw * 1.4, S_DSOLE - 4]], 9);
    p.stroke([[x0, 455], [x0 + 18 + sw, 515], [x0 + 6 + sw * 1.4, S_DSOLE - 4]], 4, mul(body, [0.95, 0.85, 0.8]));
  }
  for (let i = 0; i < 4; i++) { const x0 = 290 + i * 52; p.stroke([[x0, 470], [x0 + 10, 505]], 7); }
  // the slender small claw (behind the body side, lower), wiggles about its base
  {
    const a = rad(10 * wig), c: P2 = [735, 468];
    const arm = rotP([[735, 468], [800, 488], [850, 478]], a, c[0], c[1]);
    p.stroke(arm, 22, INK); p.stroke(arm, 13, mul(body, [1.02, 0.95, 0.92]));
    const pin = rotP([[848, 470], [900, 462], [902, 478], [850, 488]], a, c[0], c[1]);
    p.poly(pin, CLAW, 6);
    p.stroke(rotP([[880, 470], [904, 470]], a, c[0], c[1]), 4);
  }
  // tail fan
  const fan: P2[] = [[205, 448], [120, 410], [70, 440], [62, 490], [95, 535], [150, 540], [215, 500]];
  part(p, fan, BELLY, light, 90, ow);
  p.stroke([[195, 470], [90, 440]], 4); p.stroke([[195, 485], [80, 500]], 4); p.stroke([[198, 495], [130, 535]], 4);
  // abdomen: five overlapping banded segments, front to back (drawn back to front)
  const segs: [number, number, number, number][] = [[230, 470, 52, 46], [290, 455, 60, 56], [355, 440, 66, 64], [425, 428, 70, 70], [495, 420, 72, 74]];
  for (const [cx, cy, rx, ry] of segs) {
    const pts = ell(cx, cy, rx, ry);
    part(p, pts, body, light, ry * 1.2, ow);
    p.clip(pts, () => { p.ell(cx - rx * 0.78, cy, rx * 0.3, ry * 1.1, BAND, 0); p.ell(cx, cy + ry * 0.75, rx * 1.1, ry * 0.35, BELLY, 0); });
    p.ell(cx, cy, rx, ry, null, ow);
  }
  // carapace (head + thorax): big rounded shell with a hood over the eyes, a cream band, a little rostrum
  const cara: P2[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const rx = 150, ry = 105 + (s < 0 ? 12 * Math.max(0, c) : 0);
    cara.push([640 + rx * Math.sign(c) * Math.abs(c) ** 0.8, 395 + ry * Math.sign(s) * Math.abs(s) ** 0.9]);
  }
  part(p, cara, body, light, 150, ow + 1);
  p.clip(cara, () => {
    p.ell(560, 395, 26, 120, BAND, 0);
    p.ell(640, 478, 170, 34, BELLY, 0);
    for (let i = 0; i < 6; i++) p.dot(600 + i * 26 + (i % 2) * 8, 360 + (i % 3) * 22, 6, mul(body, [0.82, 0.7, 0.68]));
  });
  p.inkRing(cara, ow + 1, thickAngle(light));
  p.poly([[782, 338], [818, 330], [786, 352]], body, 6);
  // eyes (one slightly behind the other), brow and mouth
  shrimpEye(p, 728, 300, 40, o, true);
  shrimpEye(p, 694, 296, 44, o, false);
  const br = o.brow ?? 0;
  if (br) p.stroke([[652, 240 + 8 * br], [700, 236 - 10 * br], [736, 244 - 6 * br]], 8);
  const m = o.mouth ?? "none";
  if (m === "flat") p.stroke([[740, 392], [772, 392]], 6);
  else if (m === "smirk") p.line([[736, 392], [756, 398], [778, 384]], INK, 6, false);
  else if (m === "o") p.ell(758, 394, 10, 12, "#4a1e28", 5);
  // the giant snapper claw (in front of everything), lifted about the shoulder by `flex`
  p.rot = flex ? [rad(FLEX_A * flex), SHOULDER[0], SHOULDER[1]] : null;
  const arm: P2[] = cs([[SHOULDER[0] - 12, SHOULDER[1] + 18], [SHOULDER[0] + 14, SHOULDER[1] - 30], [812, 336], [834, 362], [790, 410], [SHOULDER[0] + 26, SHOULDER[1] + 26]]);
  part(p, arm, body, light, 90, ow);
  // palm (propodus): big bulbous oval
  const palm = cs(ell(852, 318, 96, 46, -5));
  part(p, palm, CLAW, light, 125, ow + 2);
  p.clip(palm, () => { p.poly(cs(ell(840, 348, 80, 14)), mul(CLAW, [1.08, 1.1, 1.12]), 0); p.poly(cs(ell(812, 300, 24, 8, -8)), "rgba(255,255,255,0.35)", 0); });
  p.inkRing(palm, ow + 2, thickAngle(light));
  // fixed finger
  const fixed = cs([[922, 302], [978, 304], [984, 316], [960, 332], [918, 338]]);
  p.poly(fixed, FINGER, 8);
  p.poly(cs([[962, 304], [978, 304], [984, 316], [970, 322]]), CLAW_TIP, 6);
  // dactyl (movable finger), hinged at the palm's upper front; open rotates it up
  const hinge: P2 = cs([[904, 280]])[0], A = rad(-62 * open);
  const dac = rotP(cs([[896, 268], [944, 270], [980, 290], [972, 302], [930, 298], [898, 296]]), A, hinge[0], hinge[1]);
  p.poly(dac, FINGER, 8);
  p.poly(rotP(cs([[958, 282], [980, 290], [972, 302], [956, 300]]), A, hinge[0], hinge[1]), CLAW_TIP, 6);
  p.dot(...hinge, 9);
  // the plunger tooth and its socket (the real mechanism, read in close-ups)
  p.poly(rotP(cs([[930, 298], [944, 312], [952, 298]]), A, hinge[0], hinge[1]), FINGER, 6);
  p.poly(cs(ell(946, 318, 8, 5)), mul(CLAW, [0.5, 0.4, 0.4]), 0);
  p.rot = null;
};

// ---------------- the reef fish ----------------
export const F_DW = 700, F_DH = 440;
const FISHES: [string, string, string][] = [["#ffd23f", "#2f6fd6", "#ffb020"], ["#ff8fb0", "#7a3fd0", "#ff6f9a"], ["#7fe3c0", "#1f8a8a", "#4ccaa0"], ["#ffa64d", "#ffffff", "#ff7f2a"]];
export type FOpts = { dead?: boolean; phase?: number; swim?: number; light?: number; v?: number; eyes?: "open" | "wide" | "x" };
/** side view facing screen-right on a 700 x 440 canvas, centred at (350, 220) */
export const fish = (p: Pen, o: FOpts) => {
  const [body, stripe, fin] = FISHES[(o.v ?? 0) % FISHES.length], light = o.light ?? rad(-120), ow = 8;
  const wag = rad(18 * (o.swim ?? 0) * Math.sin((o.phase ?? 0) * Math.PI * 2));
  // tail (wags about the peduncle)
  const tail = rotP([[160, 220], [70, 140], [52, 160], [90, 220], [52, 280], [70, 300]], wag, 160, 220);
  part(p, tail, fin, light, 80, ow);
  // dorsal + anal fins
  p.poly([[260, 130], [330, 72], [420, 92], [440, 128]], fin, ow);
  p.poly([[300, 312], [360, 352], [410, 318]], fin, ow);
  // body
  const bp = ell(360, 220, 210, 120);
  part(p, bp, body, light, 200, ow + 1);
  p.clip(bp, () => {
    p.ell(300, 220, 26, 140, stripe, 0, 0, 360, 8);
    p.ell(420, 220, 22, 140, stripe, 0, 0, 360, -6);
    p.ell(360, 300, 220, 40, mul(body, [1.05, 1.07, 1.1]), 0);
  });
  p.inkRing(bp, ow + 1, thickAngle(light));
  // pectoral fin
  p.poly(rotP([[430, 245], [380, 270], [372, 238]], -wag * 0.6, 430, 245), fin, 6);
  // eye + mouth
  const ex = 500, ey = 185, eyes = o.dead ? "x" : o.eyes ?? "open";
  if (eyes === "x") {
    p.ell(ex, ey, 30, 30, WHITE, 6);
    p.stroke([[ex - 16, ey - 16], [ex + 16, ey + 16]], 8); p.stroke([[ex + 16, ey - 16], [ex - 16, ey + 16]], 8);
    p.ell(560, 245, 16, 12, "#5a1e28", 5);
    p.ell(566, 256, 8, 7, "#e86e78", 3);
  } else {
    p.ell(ex, ey, eyes === "wide" ? 34 : 30, eyes === "wide" ? 34 : 30, WHITE, 6);
    p.dot(ex + 8, ey + 2, eyes === "wide" ? 11 : 15);
    p.arc(552, 232, 16, 9, 30, 150, 6);
  }
  p.stroke([[470, 160], [470, 280]], 4, mul(body, [0.82, 0.78, 0.7]));
};

// ---------------- hands (the cast's style: puffy rounded shapes, flat skin + soft crescent, thick-thin plum ink) ----------------
const SKINH = "#c99067"; // "you" (cast.ts YOU) skin
const SLEEVE = "#4f8fd0";
/** a rounded capsule from a to b (radius r at a, r2 at b), clockwise */
const capsule = (a: P2, b: P2, r: number, r2 = r, n = 14): P2[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], ang = Math.atan2(dy, dx), out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = ang + Math.PI / 2 + (i / n) * Math.PI; out.push([a[0] + r * Math.cos(t), a[1] + r * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = ang - Math.PI / 2 + (i / n) * Math.PI; out.push([b[0] + r2 * Math.cos(t), b[1] + r2 * Math.sin(t)]); }
  return out;
};
const skinPart = (p: Pen, pts: P2[], light: number, R: number, ow: number, col = SKINH) => {
  p.shadedFill(pts, col, mul(col, [0.86, 0.8, 0.84]), light, R, 0.4);
  p.inkRing(pts, ow, thickAngle(light));
};
/** a giant cartoon fist with the thumb up, on a 600 x 1000 canvas, resting at y = 980 */
export const thumbHand = (p: Pen, light: number) => {
  const ow = 16;
  skinPart(p, capsule([300, 960], [300, 930], 150), light, 160, ow, SLEEVE);          // sleeve cuff
  skinPart(p, capsule([330, 650], [345, 250], 72, 66), light, 120, ow);              // thumb
  p.poly(ell(345, 262, 34, 26), mul(SKINH, [1.12, 1.1, 1.08]), 0);                   // nail
  const fist = ell(300, 770, 180, 165);
  skinPart(p, fist, light, 190, ow);
  for (let i = 0; i < 3; i++) { const y = 690 + i * 78; p.arc(205, y, 70, 30, 200, 340, 9); } // curled finger creases
  p.arc(300, 640, 58, 30, 20, 160, 9);
};
/** a cartoon hand trying to snap, on an 800 x 800 canvas; k 0 = pinched ready, 1 = slipped, limp */
export const snapHand = (p: Pen, k: number, light: number) => {
  const ow = 15, dn = 130 * k;
  skinPart(p, capsule([420, 800], [420, 700], 92), light, 120, ow, SLEEVE);          // sleeve
  for (const [x, y, r] of [[330, 470, 46], [318, 548, 44], [326, 622, 40]] as [number, number, number][]) // curled fingers
    skinPart(p, ell(x, y, r + 8, r), light, 50, ow);
  skinPart(p, ell(430, 560, 120, 130), light, 140, ow);                                // palm
  skinPart(p, capsule([450, 450], [462, 250 + dn], 40, 36), light, 80, ow);          // middle finger (slides down when it slips)
  const th = rotP(capsule([520, 560], [548, 300], 44, 38), rad(-18 * k), 520, 560);   // thumb, pressing the middle finger
  skinPart(p, th, light, 80, ow);
  if (k > 0.6) { // a sad little puff instead of a snap
    const a = (k - 0.6) / 0.4;
    for (let i = 0; i < 3; i++) p.ell(600 + 34 * i + 20 * a, 250 - 32 * i - 30 * a, 20 - 4 * i, 16 - 4 * i, `rgba(236,236,236,${(0.9 * (1 - a * 0.6)).toFixed(3)})`, 6);
  }
};

// ---------------- the submarine and the ship ----------------
export const SUB_DW = 1600, SUB_DH = 500;
/** generic WWII-style submarine, side view facing screen-right, 1600 x 500, hull axis at y = 300 */
export const sub = (p: Pen, light: number) => {
  const ow = 12, hull = "#5f6e7e", dark = "#3c4652";
  p.poly([[60, 300], [10, 230], [26, 300], [10, 370]], dark, ow); // rudder
  p.ell(78, 300, 18, 54, "#8a7a5a", 8); // propeller
  const hp: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + (i / 40) * Math.PI; hp.push([1390 + 190 * Math.cos(a), 300 + 92 * Math.sin(a)]); }
  hp.push([150, 360], [96, 316], [110, 270], [150, 240]);
  part(p, hp, hull, light, 700, ow);
  p.clip(hp, () => { p.poly([[80, 330], [1600, 330], [1600, 420], [80, 420]], dark, 0); p.stroke([[160, 248], [1450, 248]], 5, "#7d8b9a"); });
  p.inkRing(hp, ow, thickAngle(light));
  const sail: P2[] = [[690, 214], [720, 120], [930, 118], [968, 150], [990, 214]];
  part(p, sail, hull, light, 160, ow);
  p.band([[790, 120], [790, 40]], "#8d949c", 8, 4, "round"); p.band([[790, 40], [820, 40]], "#8d949c", 8, 4, "round");
  p.band([[860, 118], [860, 70]], "#8d949c", 6, 3, "round");
  p.band([[1120, 212], [1210, 196]], "#4c5763", 12, 4, "round"); // deck gun
  p.poly([[1100, 214], [1140, 196], [1150, 214]], dark, 6);
  for (let i = 0; i < 6; i++) p.dot(300 + i * 170, 290, 7, "#2c333c");
};
/** a ship's hull seen from below (dark silhouette on a 1000 x 260 canvas, bow to the right) */
export const hullBelow = (p: Pen) => {
  p.poly([[40, 130], [90, 60], [760, 50], [980, 130], [760, 210], [90, 200]], "#1b2a3d", 0);
  p.poly([[120, 130], [150, 98], [740, 92], [900, 130], [740, 168], [150, 162]], "#24374e", 0);
};

// ---------------- effect cards ----------------
/** water jet streak on an 800 x 200 canvas (shoots to the right); len 0..1 */
export const fxJet = (p: Pen, len: number) => {
  const g = p.g, x1 = 40 + 740 * len;
  const gr = g.createLinearGradient(40, 0, x1, 0);
  gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.7, "rgba(210,248,255,0.85)"); gr.addColorStop(1, "rgba(200,240,255,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(40, 82); g.quadraticCurveTo(x1 * 0.7, 70, x1, 100); g.quadraticCurveTo(x1 * 0.7, 130, 40, 118); g.closePath(); g.fill();
  for (let i = 0; i < 4; i++) { const y = 60 + i * 27, a = 0.2 + 0.5 * len; p.stroke([[60 + i * 30, y], [60 + i * 30 + 300 * len, y + (y - 100) * 0.15]], 5, `rgba(255,255,255,${a.toFixed(2)})`); }
};
/** shockwave ring on a 600 x 600 canvas; t 0..1 thins and fades it */
export const fxShock = (p: Pen, t: number) => {
  const g = p.g, a = 1 - t;
  g.beginPath(); g.ellipse(300, 300, 280, 280, 0, 0, Math.PI * 2); g.strokeStyle = `rgba(255,255,255,${(0.95 * a).toFixed(3)})`; g.lineWidth = 6 + 16 * a; g.stroke();
  g.beginPath(); g.ellipse(300, 300, 252, 252, 0, 0, Math.PI * 2); g.strokeStyle = `rgba(190,240,255,${(0.6 * a).toFixed(3)})`; g.lineWidth = 4 + 10 * a; g.stroke();
  g.beginPath(); g.ellipse(300, 300, 228, 228, 0, 0, Math.PI * 2); g.strokeStyle = `rgba(150,220,255,${(0.3 * a).toFixed(3)})`; g.lineWidth = 3 + 6 * a; g.stroke();
};
/** sonar ping: a downward arc band on an 800 x 400 canvas; broken = scrambled into jittery dashes */
export const fxPing = (p: Pen, t: number, broken: number) => {
  const g = p.g, a = 1 - t;
  for (let i = 0; i < 40; i++) {
    const a0 = Math.PI * (0.08 + 0.84 * (i / 40)), a1 = Math.PI * (0.08 + 0.84 * ((i + 1) / 40));
    if (broken > 0 && (i * 7) % 3 === 0) continue;
    const j = broken * 22 * Math.sin(i * 12.9898 + t * 40);
    g.beginPath(); g.ellipse(400, 0, 380 + j, 360 + j, 0, a0, a1);
    g.strokeStyle = `rgba(200,255,240,${(0.85 * a * (1 - 0.35 * broken)).toFixed(3)})`; g.lineWidth = 10; g.lineCap = "round"; g.stroke();
  }
};
/** dashed double arrow on a 600 x 160 canvas (the gap between the claw and the fish) */
export const fxGap = (p: Pen) => {
  for (let x = 70; x < 530; x += 50) p.stroke([[x, 80], [x + 26, 80]], 12, "#ffffff");
  p.poly([[20, 80], [70, 50], [70, 110]], "#ffffff", 0); p.poly([[580, 80], [530, 50], [530, 110]], "#ffffff", 0);
};
