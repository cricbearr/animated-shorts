// Our own cartoon bare-nosed wombat (barrel body, stubby clawed legs, broad grey nose pad, small round ears), drawn
// with the same Pen, plum ink and painted crescents as the people. Side body facing screen-right on a 1000 x 700
// design canvas (soles at y = 680); the head is turned to the lens (front) or in profile (side). Plus a rear view
// (looking back over its shoulder) and two x-ray cards of the body (tiny factory / geometry department).
import { Pen, INK, mul, shade, blobPts, thickAngle, Blob } from "./toon";

type P2 = [number, number];
type C3 = [number, number, number];
const SH: C3 = [0.78, 0.76, 0.86];
export const W_W = 1000, W_H = 700, W_SOLE = 680;
const FUR = "#8f735e", BELLY = "#a88d76", NOSE = "#3a3036", EAR_IN = "#c79a8c", PAD = "#5a4648";

export type WEyes = "lid" | "open" | "shut" | "wide" | "squint" | "strain" | "smug";
export type WMouth = "shut" | "smirk" | "o" | "grit" | "flat";
export type WOpts = {
  head?: "front" | "side"; eyes?: WEyes; mouth?: WMouth; look?: number; lookY?: number; light?: number; seed?: number;
  phase?: number; walk?: number; squat?: number; sweat?: number; tilt?: number;
};
const rad = (d: number) => (d * Math.PI) / 180;
const ell = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 48): P2[] => {
  const r = rad(rot), out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a);
    out.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return out;
};
const part = (p: Pen, pts: P2[], col: string, light: number, R: number, ow: number) => {
  p.shadedFill(pts, col, mul(col, SH), light, R, 0.4);
  p.inkRing(pts, ow, thickAngle(light));
};
/** stubby leg: rounded column from `top` to the sole, foot pad and three claws; dx = swing of the foot */
const leg = (p: Pen, x: number, top: number, w: number, col: string, light: number, dx = 0) => {
  const bot = W_SOLE - 18;
  const pts: P2[] = [[x - w / 2, top], [x + w / 2, top], [x + w / 2 - 4 + dx, bot], [x - w / 2 + 4 + dx, bot]];
  p.gradFill(pts, col, mul(col, SH), light, 0.3);
  p.poly(pts, null, 9);
  const fx = x + dx + 8;
  p.ell(fx, bot + 4, w / 2 + 10, 18, col, 9);
  for (let k = -1; k <= 1; k++) p.stroke([[fx + 22 + k * 14, bot + 10], [fx + 30 + k * 14, W_SOLE + 2]], 6);
};

const eye = (p: Pen, kind: WEyes, x: number, y: number, sx: number, look: number, lookY: number, skin: string) => {
  const lx = x + look * 4, ly = y + lookY * 4;
  switch (kind) {
    case "open": p.ell(lx, ly, 12, 14, INK, 0); break;
    case "wide": p.ell(x, y, 20, 20, "#ffffff", 5); p.dot(lx + look * 3, ly + lookY * 3, 8); break;
    case "lid": case "smug":
      p.ell(lx, ly + 2, 12, 13, INK, 0);
      p.ell(x, y - 6, 20, 13, skin, 0, 180, 360);
      p.stroke([[x - 18, y - 2], [x + 18, y - 2 + (kind === "smug" ? sx * 3 : 0)]], 6);
      break;
    case "squint":
      p.ell(lx, y + 3, 11, 8, INK, 0);
      p.ell(x, y - 4, 20, 11, skin, 0, 180, 360);
      p.stroke([[x - 18, y + 0.5], [x + 18, y + 0.5]], 6);
      break;
    case "shut": p.arc(x, y - 2, 14, 8, 20, 160, 6); break;
    case "strain": // squeezed shut: > <
      p.stroke([[x - sx * 14, y - 12], [x + sx * 10, y], [x - sx * 14, y + 12]], 7); break;
  }
};

/** the head turned to the lens. (hx, hy) = skull centre, k = scale */
export const wombatHeadFront = (p: Pen, hx: number, hy: number, o: WOpts, light: number, k = 1) => {
  const eyes = o.eyes ?? "lid", mouth = o.mouth ?? "shut", look = o.look ?? 0, lookY = o.lookY ?? 0, ow = 10;
  for (const s of [-1, 1]) { // ears: small, round-tipped, a little apart
    const e = ell(hx + s * 104 * k, hy - 108 * k, 36 * k, 44 * k, s * 22);
    part(p, e, FUR, light, 40, ow);
    p.ell(hx + s * 104 * k, hy - 104 * k, 18 * k, 26 * k, EAR_IN, 0, 0, 360, s * 22);
  }
  const Hd: Blob = { a: 150 * k, b: 128 * k, nTop: 2.3, nBot: 2.1, egg: 0.12, asym: 0, rot: 0, noise: 0.006, seed: (o.seed ?? 1) + 40 };
  const hp = blobPts(hx, hy, Hd);
  part(p, hp, FUR, light, 140 * k, ow);
  // cheek fur tufts
  for (const s of [-1, 1]) p.stroke([[hx + s * 142 * k, hy + 26 * k], [hx + s * 160 * k, hy + 40 * k], [hx + s * 140 * k, hy + 50 * k]], 6);
  // muzzle patch + the broad bare nose pad
  p.ell(hx, hy + 58 * k, 98 * k, 62 * k, BELLY, 0);
  const nose: P2[] = [[hx - 62 * k, hy + 18 * k], [hx + 62 * k, hy + 18 * k], [hx + 72 * k, hy + 48 * k], [hx + 50 * k, hy + 78 * k], [hx - 50 * k, hy + 78 * k], [hx - 72 * k, hy + 48 * k]];
  p.gradFill(nose, NOSE, shade(NOSE, 0.7), light, 0.25);
  p.poly(nose, null, 8);
  p.ell(hx - 30 * k, hy + 36 * k, 18 * k, 7 * k, "rgba(255,255,255,0.22)", 0, 0, 360, -10);
  for (const s of [-1, 1]) p.ell(hx + s * 30 * k, hy + 60 * k, 13 * k, 9 * k, "#15101a", 0, 0, 360, s * 25);
  // mouth under the nose
  const my = hy + 102 * k;
  if (mouth === "o") p.ell(hx, my + 4 * k, 14 * k, 16 * k, "#4a1e28", 6);
  else if (mouth === "grit") { p.poly([[hx - 34 * k, my - 6 * k], [hx + 34 * k, my - 6 * k], [hx + 30 * k, my + 12 * k], [hx - 30 * k, my + 12 * k]], "#fbf6ea", 6); p.stroke([[hx - 30 * k, my + 3 * k], [hx + 30 * k, my + 3 * k]], 4); for (const xx of [-12, 12]) p.stroke([[hx + xx * k, my - 5 * k], [hx + xx * k, my + 11 * k]], 3.5); }
  else if (mouth === "smirk") p.line([[hx - 26 * k, my], [hx + 4 * k, my + 4 * k], [hx + 30 * k, my - 8 * k]], INK, 6, false);
  else if (mouth === "flat") p.stroke([[hx - 22 * k, my + 2 * k], [hx + 22 * k, my + 2 * k]], 6);
  else { p.stroke([[hx, hy + 80 * k], [hx, my]], 5); p.arc(hx - 13 * k, my, 13 * k, 8 * k, 0, 160, 5); p.arc(hx + 13 * k, my, 13 * k, 8 * k, 20, 180, 5); }
  for (const s of [-1, 1]) eye(p, eyes, hx + s * 64 * k, hy - 24 * k, s, look, lookY, FUR);
  if ((o.sweat ?? 0) > 0) for (const [dx, dy] of [[-150, -70], [158, -40]]) {
    const x = hx + dx * k, y = hy + dy * k + 10 * (o.sweat ?? 0);
    p.poly([[x, y - 22], [x + 12, y], [x + 8, y + 12], [x - 8, y + 12], [x - 12, y]], "#9fd6f2", 5);
  }
};

/** profile head facing screen-right, (hx, hy) = skull centre */
export const wombatHeadSide = (p: Pen, hx: number, hy: number, o: WOpts, light: number) => {
  const ow = 10, eyes = o.eyes ?? "lid";
  const ear = ell(hx - 62, hy - 100, 32, 42, -18);
  part(p, ear, FUR, light, 40, ow);
  p.ell(hx - 60, hy - 96, 15, 24, EAR_IN, 0, 0, 360, -18);
  const Hd: Blob = { a: 158, b: 112, nTop: 2.3, nBot: 2.2, egg: 0, asym: 0.14, rot: rad(8), noise: 0.006, seed: (o.seed ?? 1) + 50 };
  const hp = blobPts(hx + 10, hy + 6, Hd);
  part(p, hp, FUR, light, 130, ow);
  p.ell(hx + 112, hy + 40, 52, 46, BELLY, 0);
  const nose: P2[] = [[hx + 118, hy - 6], [hx + 160, hy + 4], [hx + 172, hy + 40], [hx + 160, hy + 66], [hx + 124, hy + 70], [hx + 108, hy + 34]];
  p.gradFill(nose, NOSE, shade(NOSE, 0.7), light, 0.25); p.poly(nose, null, 8);
  p.ell(hx + 152, hy + 46, 10, 7, "#15101a", 0, 0, 360, 30);
  p.arc(hx + 118, hy + 88, 20, 8, 20, 150, 5);
  const ex = hx + 34, ey = hy - 26;
  if (eyes === "shut" || eyes === "strain") p.arc(ex, ey - 2, 13, 8, 20, 160, 6);
  else { p.ell(ex + 3 + (o.look ?? 0) * 3, ey + 2, 11, 13, INK, 0); if (eyes === "lid" || eyes === "squint" || eyes === "smug") { p.ell(ex, ey - 6, 18, 12, FUR, 0, 180, 360); p.stroke([[ex - 16, ey - 2], [ex + 16, ey - 2]], 6); } }
};

/** the whole wombat, side body facing screen-right (mirror the card to face left) */
export const wombat = (p: Pen, o: WOpts) => {
  const light = o.light ?? rad(-120), seed = o.seed ?? 1, ow = 11;
  const ph = (o.phase ?? 0) * Math.PI * 2, walk = o.walk ?? 0, sq = o.squat ?? 0;
  const bob = walk * 6 * Math.cos(2 * ph) + sq * 26, far = mul(FUR, [0.76, 0.74, 0.84]);
  const sw = (k: number) => walk * 26 * Math.sin(ph + k * Math.PI);
  // tail nub
  p.ell(168, 410 + bob, 26, 18, FUR, 9, 0, 360, -20);
  leg(p, 300, 540 + bob, 92, far, light, sw(1));
  leg(p, 600, 540 + bob, 90, far, light, sw(0));
  const B: Blob = { a: 318, b: 192 - sq * 10, nTop: 2.2, nBot: 2.7, egg: -0.06, asym: 0.04, rot: rad(-3), noise: 0.006, seed: seed + 3 };
  const bp = blobPts(470, 452 + bob + sq * 8, B);
  p.shadedFill(bp, FUR, mul(FUR, SH), light, 300, 0.35);
  p.clip(bp, () => p.ell(500, 640 + bob, 300, 90, BELLY, 0));
  p.inkRing(bp, ow, thickAngle(light));
  // a few fur strokes on the flank
  for (const [x, y] of [[330, 380], [380, 410], [440, 372], [270, 452]] as P2[]) p.stroke([[x, y + bob], [x + 22, y + 12 + bob]], 4.5);
  leg(p, 345, 560 + bob, 98, FUR, light, sw(0));
  leg(p, 655, 560 + bob, 96, FUR, light, sw(1));
  if (o.head === "side") wombatHeadSide(p, 800, 352 + bob, o, light);
  else wombatHeadFront(p, 770, 330 + bob + sq * 10, o, light);
};

/** seen from behind (the famous rump), head peeking back over the right shoulder */
export const wombatRear = (p: Pen, o: WOpts) => {
  const light = o.light ?? rad(-120), ow = 11;
  wombatHeadFront(p, 700, 205, { ...o }, light, 0.82);
  for (const x of [372, 628]) { p.ell(x, W_SOLE - 18, 70, 24, FUR, 9); for (let k = -1; k <= 1; k++) p.stroke([[x + k * 22, W_SOLE - 6], [x + k * 24, W_SOLE + 4]], 6); }
  const B: Blob = { a: 282, b: 236, nTop: 2.1, nBot: 2.4, egg: -0.05, asym: 0, rot: 0, noise: 0.006, seed: 9 };
  const bp = blobPts(500, 432, B);
  part(p, bp, FUR, light, 280, ow);
  // the rump plate (rounder, slightly flatter fur) + tiny tail
  p.ell(500, 470, 150, 120, mul(FUR, [1.04, 1.03, 1.02]), 0);
  p.arc(500, 470, 150, 120, 200, 340, 5, "rgba(36,23,38,0.45)");
  p.ell(500, 420, 20, 14, mul(FUR, [0.9, 0.88, 0.92]), 7);
  for (const [x, y] of [[330, 330], [660, 360], [300, 520], [700, 540]] as P2[]) p.stroke([[x, y], [x + 18 * Math.sign(x - 500), y + 14]], 4.5);
};

// ---------------- x-ray cards ----------------
const XR = "#1d3150", XL = "#8fe0ff";
/** the wombat's side silhouette as an x-ray, with (mode) a tiny factory or a geometry department inside; t = seconds */
export const wombatXray = (p: Pen, mode: "factory" | "geometry", t: number) => {
  const g = p.g;
  const body = blobPts(470, 452, { a: 318, b: 192, nTop: 2.2, nBot: 2.7, egg: -0.06, asym: 0.04, rot: rad(-3), noise: 0.006, seed: 4 });
  const head = blobPts(770, 330, { a: 150, b: 128, nTop: 2.3, nBot: 2.1, egg: 0.12, asym: 0, rot: 0, noise: 0.006, seed: 41 });
  const legs: P2[][] = [300, 600, 345, 655].map((x) => [[x - 46, 540], [x + 46, 540], [x + 44, W_SOLE], [x - 44, W_SOLE]]);
  const ears = [-1, 1].map((s) => ell(770 + s * 104, 222, 36, 44, s * 22));
  const all = [...legs, body, head, ...ears];
  for (const s of all) p.poly(s, XR, 0);
  for (const s of all) p.clip(s, () => {
    g.strokeStyle = "rgba(143,224,255,0.16)"; g.lineWidth = 3;
    for (let x = 0; x < 1000; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 700); g.stroke(); }
    for (let y = 0; y < 700; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(1000, y); g.stroke(); }
  });
  for (const s of all) p.line(s.concat([s[0]]), XL, 10, false);
  // faint skull, spine and ribs
  g.strokeStyle = "rgba(220,244,255,0.55)"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.moveTo(190, 360); g.quadraticCurveTo(450, 290, 680, 330); g.stroke();
  for (let i = 0; i < 6; i++) { const x = 430 + i * 38; g.beginPath(); g.moveTo(x, 322 - i * 2); g.quadraticCurveTo(x - 10, 400, x + 6, 470); g.stroke(); }
  g.beginPath(); g.ellipse(790, 320, 95, 70, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "rgba(220,244,255,0.55)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(790 + s * 40, 300, 16, 18, 0, 0, 7); g.fill(); }
  const ink = (w = 5) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };
  const cube = (x: number, y: number, s: number) => {
    g.fillStyle = "#8a5a36"; g.fillRect(x - s / 2, y - s / 2, s, s);
    g.fillStyle = "#a8724a"; g.beginPath(); g.moveTo(x - s / 2, y - s / 2); g.lineTo(x - s / 2 + s * 0.3, y - s / 2 - s * 0.3); g.lineTo(x + s / 2 + s * 0.3, y - s / 2 - s * 0.3); g.lineTo(x + s / 2, y - s / 2); g.closePath(); g.fill();
    g.fillStyle = "#6a4228"; g.beginPath(); g.moveTo(x + s / 2, y - s / 2); g.lineTo(x + s / 2 + s * 0.3, y - s / 2 - s * 0.3); g.lineTo(x + s / 2 + s * 0.3, y + s / 2 - s * 0.3); g.lineTo(x + s / 2, y + s / 2); g.closePath(); g.fill();
    ink(4); g.strokeRect(x - s / 2, y - s / 2, s, s);
    g.beginPath(); g.moveTo(x - s / 2, y - s / 2); g.lineTo(x - s / 2 + s * 0.3, y - s / 2 - s * 0.3); g.lineTo(x + s / 2 + s * 0.3, y - s / 2 - s * 0.3); g.lineTo(x + s / 2 + s * 0.3, y + s / 2 - s * 0.3); g.lineTo(x + s / 2, y + s / 2); g.moveTo(x + s / 2, y - s / 2); g.lineTo(x + s / 2 + s * 0.3, y - s / 2 - s * 0.3); g.stroke();
  };
  const worker = (x: number, y: number, arm: number) => {
    ink(5); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 34); g.moveTo(x, y + 34); g.lineTo(x - 9, y + 56); g.moveTo(x, y + 34); g.lineTo(x + 9, y + 56); g.stroke();
    g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x + 18 * Math.cos(arm), y + 10 - 18 * Math.sin(arm)); g.stroke();
    g.fillStyle = "#ffe2c2"; g.beginPath(); g.ellipse(x, y - 12, 12, 13, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#f2c230"; g.beginPath(); g.ellipse(x, y - 20, 14, 8, 0, Math.PI, 0); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(x - 4, y - 12, 2.2, 0, 7); g.arc(x + 4, y - 12, 2.2, 0, 7); g.fill();
  };
  if (mode === "factory") {
    // a sawtooth-roof factory, chimney puffing, conveyor belt carrying cubes out to the rump
    const fx = 470, fy = 470;
    g.fillStyle = "#c9ced8"; g.fillRect(fx - 120, fy - 60, 240, 110);
    g.fillStyle = "#9aa3b4"; g.beginPath(); g.moveTo(fx - 120, fy - 60);
    for (let i = 0; i < 4; i++) { g.lineTo(fx - 120 + i * 60, fy - 100); g.lineTo(fx - 120 + i * 60 + 60, fy - 60); }
    g.closePath(); g.fill(); ink(5); g.stroke(); g.strokeRect(fx - 120, fy - 60, 240, 110);
    g.fillStyle = "#f2d16b"; for (let i = 0; i < 3; i++) { g.fillRect(fx - 92 + i * 70, fy - 30, 36, 30); g.strokeRect(fx - 92 + i * 70, fy - 30, 36, 30); }
    g.fillStyle = "#5a4648"; g.fillRect(fx + 40, fy + 10, 40, 40); g.strokeRect(fx + 40, fy + 10, 40, 40);
    g.fillStyle = "#b8604a"; g.fillRect(fx - 100, fy - 170, 34, 110); g.strokeRect(fx - 100, fy - 170, 34, 110);
    for (let k = 0; k < 3; k++) { const u = ((t * 0.8 + k / 3) % 1); g.fillStyle = `rgba(235,240,248,${0.85 * (1 - u)})`; g.beginPath(); g.arc(fx - 83 + 20 * u, fy - 185 - 70 * u, 14 + 16 * u, 0, 7); g.fill(); }
    // conveyor from the factory door to the rump
    const by = 568;
    g.fillStyle = "#4a5568"; g.fillRect(200, by, 290, 16); ink(4); g.strokeRect(200, by, 290, 16);
    for (let x = 215; x < 490; x += 34) { g.fillStyle = "#cbd5e1"; g.beginPath(); g.arc(x, by + 24, 9, 0, 7); g.fill(); g.stroke(); }
    for (let k = 0; k < 4; k++) { const u = ((t * 0.35 + k / 4) % 1); cube(470 - 250 * u, by - 18, 30); }
    // spinning gear
    const gx = 640, gy = 440, a0 = t * 2.5; g.fillStyle = "#e0b64a"; g.beginPath();
    for (let i = 0; i < 16; i++) { const a = a0 + (i / 16) * Math.PI * 2, r = i % 2 ? 34 : 46; g.lineTo(gx + r * Math.cos(a), gy + r * Math.sin(a)); }
    g.closePath(); g.fill(); ink(4); g.stroke(); g.fillStyle = XR; g.beginPath(); g.arc(gx, gy, 12, 0, 7); g.fill(); g.stroke();
  } else {
    // geometry department: a cube on a plinth, a worker squaring it with a set square, one with a compass, one with a ruler
    const cx = 480, cy = 470;
    g.fillStyle = "#9aa3b4"; g.fillRect(cx - 70, cy + 40, 140, 34); ink(4); g.strokeRect(cx - 70, cy + 40, 140, 34);
    cube(cx - 8, cy + 6, 66);
    // set square against the cube's corner
    g.fillStyle = "rgba(255,214,120,0.85)"; g.beginPath(); g.moveTo(cx - 110, cy + 40); g.lineTo(cx - 110, cy - 70); g.lineTo(cx - 40, cy + 40); g.closePath(); g.fill(); ink(4); g.stroke();
    g.beginPath(); g.moveTo(cx - 110, cy + 22); g.lineTo(cx - 92, cy + 22); g.lineTo(cx - 92, cy + 40); g.stroke();
    worker(cx - 150, cy - 10, 0.2 + 0.25 * Math.sin(t * 4));
    // compass drawing an arc
    const ca = 0.6 + 0.4 * Math.sin(t * 3);
    worker(cx + 120, cy - 20, 2.4);
    ink(5); g.beginPath(); g.moveTo(cx + 104, cy - 2); g.lineTo(cx + 70 + 30 * Math.cos(ca), cy + 30); g.moveTo(cx + 104, cy - 2); g.lineTo(cx + 140, cy + 30); g.stroke();
    g.strokeStyle = "rgba(143,224,255,0.8)"; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(cx + 140, cy + 30, 70, Math.PI * 1.05, Math.PI * (1.05 + 0.3 * ca)); g.stroke(); g.setLineDash([]);
    // ruler worker on a ladder
    worker(cx + 20, cy - 130, -0.3);
    g.fillStyle = "#f2efe6"; g.save(); g.translate(cx + 30, cy - 70); g.rotate(-0.15 + 0.08 * Math.sin(t * 5)); g.fillRect(-60, -8, 120, 16); ink(4); g.strokeRect(-60, -8, 120, 16);
    for (let i = -50; i <= 50; i += 10) { g.beginPath(); g.moveTo(i, -8); g.lineTo(i, i % 20 === 0 ? 2 : -2); g.stroke(); }
    g.restore();
    // dotted right-angle markers around the cube
    g.strokeStyle = "rgba(143,224,255,0.9)"; g.lineWidth = 4; g.setLineDash([8, 8]);
    g.strokeRect(cx - 52, cy - 38, 88, 88); g.setLineDash([]);
  }
};
