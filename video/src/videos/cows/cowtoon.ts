// Our own cartoon street cows (Indian zebu: hump, dewlap, short curved horns, droopy ears), drawn with the same Pen,
// plum ink and painted crescents as the people. Side body facing screen-right on a 1200 x 900 design canvas
// (hooves at y = 880); the head is either turned to the lens (front) or in profile (side). Plus a top view for the
// satellite shot and the big eye card for the "CCTV" close-up.
import { Pen, INK, mul, shade, blobPts, thickAngle, Blob } from "./toon";

type P2 = [number, number];
type C3 = [number, number, number];
const SH: C3 = [0.8, 0.78, 0.86];
export const COW_W = 1200, COW_H = 900, COW_SOLE = 880;

export type Coat = { base: string; patch?: string; muzzle: string; horn: string; hoof: string };
export const COATS: Coat[] = [
  { base: "#f4eee3", muzzle: "#e9b2a6", horn: "#e6dcc4", hoof: "#4a3a3a" },                      // white zebu
  { base: "#d8d4cf", muzzle: "#d9a39a", horn: "#efe6d2", hoof: "#3f3434" },                      // grey
  { base: "#bb7b47", muzzle: "#e2ab95", horn: "#efe3c8", hoof: "#3b2b26" },                      // brown
  { base: "#dfb57c", muzzle: "#eab6a2", horn: "#f1e6cf", hoof: "#43342c" },                      // sandy
  { base: "#f4eee3", patch: "#a8683c", muzzle: "#e9b2a6", horn: "#e6dcc4", hoof: "#4a3a3a" },    // white with brown patches
];

export type CowEyes = "lid" | "open" | "shut" | "wink" | "wide" | "squint";
export type CowOpts = {
  coat?: number; head?: "front" | "side"; eyes?: CowEyes; mouth?: "shut" | "moo" | "chew"; jaw?: number; tag?: number;
  tail?: number; look?: number; light?: number; seed?: number; headUp?: number;
};
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 48): P2[] => {
  const r = rad(rot), out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a);
    out.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return out;
};
/** filled, crescent-shaded, thick-thin inked shape */
const part = (p: Pen, pts: P2[], col: string, light: number, R: number, ow: number) => {
  p.shadedFill(pts, col, mul(col, SH), light, R, 0.4);
  p.inkRing(pts, ow, thickAngle(light));
};
/** tapered leg quad (top -> hoof), with a dark hoof */
const leg = (p: Pen, x: number, top: number, w0: number, w1: number, col: string, hoof: string, light: number, bend = 0) => {
  const bot = COW_SOLE - 34;
  const pts: P2[] = [[x - w0 / 2, top], [x + w0 / 2, top], [x + w1 / 2 + bend, bot], [x - w1 / 2 + bend, bot]];
  p.gradFill(pts, col, mul(col, SH), light, 0.3);
  p.poly(pts, null, 9);
  p.poly([[x - w1 / 2 - 3 + bend, bot], [x + w1 / 2 + 3 + bend, bot], [x + w1 / 2 + 6 + bend, COW_SOLE], [x - w1 / 2 - 4 + bend, COW_SOLE]], hoof, 9);
};

/** eyes on a front-facing cow head, centred at (x, y), sx = -1 left / +1 right */
const cowEye = (p: Pen, kind: CowEyes, x: number, y: number, sx: number, look: number, skin: string) => {
  const lx = x + look * 5;
  const lashes = () => { for (const k of [0, 1]) p.stroke([[x + sx * (10 + k * 7), y - 14 + k * 3], [x + sx * (19 + k * 8), y - 24 + k * 2]], 4.5); };
  switch (kind) {
    case "open": p.ell(lx, y, 14, 18, INK, 0); lashes(); break;
    case "wide": p.ell(x, y, 22, 22, "#ffffff", 5); p.dot(lx + look * 3, y + 2, 9); lashes(); break;
    case "lid": // deadpan half-lid: the suspicious default
      p.ell(lx, y + 2, 14, 15, INK, 0);
      p.ell(x, y - 6, 22, 14, skin, 0, 180, 360);
      p.stroke([[x - 20, y - 2], [x + 20, y - 2]], 6);
      lashes(); break;
    case "squint":
      p.ell(lx, y + 3, 13, 9, INK, 0);
      p.ell(x, y - 4, 22, 12, skin, 0, 180, 360);
      p.stroke([[x - 20, y + 0.5], [x + 20, y + 0.5]], 6);
      break;
    case "shut": p.arc(x, y - 2, 16, 9, 20, 160, 6); lashes(); break;
    case "wink": p.arc(x, y + 4, 17, 12, 200, 340, 6.5); lashes(); break;
  }
};

/** the head turned to the lens. (hx, hy) = centre of the skull. tag 0..1 = ear-tag light brightness */
export const cowHeadFront = (p: Pen, c: Coat, hx: number, hy: number, o: CowOpts, light: number) => {
  const eyes = o.eyes ?? "lid", mouth = o.mouth ?? "shut", jaw = o.jaw ?? 0, look = o.look ?? 0, tag = o.tag ?? 0;
  const ow = 10, base = c.base;
  // ears (droop out and down), tag on the screen-right ear
  for (const s of [-1, 1]) {
    const e = ell(hx + s * 132, hy - 42, 66, 25, s * 18);
    part(p, e, base, light, 66, ow);
    p.ell(hx + s * 140, hy - 40, 40, 11, mul(c.muzzle, [0.95, 0.88, 0.9]), 0, 0, 360, s * 18);
  }
  {
    const tx = hx + 150, ty = hy - 22;
    p.poly([[tx - 15, ty], [tx + 15, ty], [tx + 13, ty + 34], [tx - 13, ty + 34]], "#f2c230", 6);
    const led = tag > 0.05;
    if (led) { p.dot(tx, ty + 16, 20, `rgba(255,60,40,${0.35 * tag})`); p.dot(tx, ty + 16, 13, `rgba(255,90,60,${0.55 * tag})`); }
    p.ell(tx, ty + 16, 7, 7, led ? "#ff2a1e" : "#7a2a22", 4);
  }
  // horns: short, curving up and out
  for (const s of [-1, 1]) {
    const pts: P2[] = [[hx + s * 46, hy - 92], [hx + s * 74, hy - 96], [hx + s * 104, hy - 150], [hx + s * 112, hy - 182], [hx + s * 96, hy - 160], [hx + s * 70, hy - 128]];
    p.gradFill(pts, c.horn, shade(c.horn, 0.75), light, 0.3);
    p.poly(pts, null, 8);
  }
  // skull: wider forehead, long face tapering to the muzzle
  const H: Blob = { a: 104, b: 132, nTop: 2.1, nBot: 2.0, egg: -0.22, asym: 0, rot: 0, noise: 0.005, seed: (o.seed ?? 1) + 40 };
  const hp = blobPts(hx, hy + 10, H);
  part(p, hp, base, light, 110, ow);
  if (c.patch) p.clip(hp, () => p.ell(hx - 40, hy - 40, 60, 70, c.patch!, 0, 0, 360, 20));
  // forelock tuft
  p.poly([[hx - 30, hy - 112], [hx - 12, hy - 132], [hx, hy - 112], [hx + 14, hy - 134], [hx + 28, hy - 110], [hx, hy - 98]], mul(base, [0.9, 0.88, 0.92]), 6);
  // eyes; a wink closes the screen-right eye (her left)
  const ek = (s: number): CowEyes => (eyes === "wink" ? (s > 0 ? "wink" : "open") : eyes);
  for (const s of [-1, 1]) cowEye(p, ek(s), hx + s * 52, hy - 14, s, look, base);
  // muzzle (slides with the chewing jaw)
  const mx = hx + jaw * 12, my = hy + 92;
  p.ell(mx, my, 78, 50, c.muzzle, ow);
  for (const s of [-1, 1]) p.ell(mx + s * 30, my - 12, 11, 14, mul(c.muzzle, [0.45, 0.32, 0.34]), 0, 0, 360, s * 20);
  if (mouth === "moo") {
    p.ell(mx, my + 34, 34, 38, "#5a1e28", 7);
    p.ell(mx + 3, my + 52, 18, 12, "#e86e78", 0);
  } else if (mouth === "chew") {
    const w: P2[] = [];
    for (let i = 0; i <= 10; i++) w.push([mx - 30 + i * 6, my + 28 + 4 * Math.sin(i * 1.1 + jaw * 3)]);
    p.stroke(w, 6);
  } else p.arc(mx, my + 18, 26, 12, 30, 150, 6);
};

/** profile head facing screen-right, (hx, hy) = skull centre */
export const cowHeadSide = (p: Pen, c: Coat, hx: number, hy: number, o: CowOpts, light: number) => {
  const ow = 10, base = c.base, mouth = o.mouth ?? "shut", tag = o.tag ?? 0;
  // far ear + horn behind
  p.poly([[hx - 30, hy - 70], [hx - 10, hy - 84], [hx + 6, hy - 140], [hx - 6, hy - 150], [hx - 22, hy - 118]], shade(c.horn, 0.85), 8);
  const ear = ell(hx - 70, hy - 30, 62, 24, 28);
  part(p, ear, base, light, 60, ow);
  p.poly([[hx - 85, hy - 4], [hx - 60, hy - 6], [hx - 62, hy + 28], [hx - 84, hy + 28]], "#f2c230", 6);
  p.ell(hx - 72, hy + 12, 7, 7, tag > 0.05 ? "#ff2a1e" : "#7a2a22", 4);
  const H: Blob = { a: 128, b: 78, nTop: 2.2, nBot: 2.2, egg: 0, asym: 0.18, rot: rad(32), noise: 0.005, seed: (o.seed ?? 1) + 50 };
  const hp = blobPts(hx + 20, hy + 20, H);
  part(p, hp, base, light, 110, ow);
  if (c.patch) p.clip(hp, () => p.ell(hx - 20, hy - 10, 50, 40, c.patch!, 0));
  p.poly([[hx + 4, hy - 64], [hx + 26, hy - 60], [hx + 42, hy - 120], [hx + 34, hy - 134], [hx + 20, hy - 104]], c.horn, 8);
  // muzzle at the front-bottom end
  const mx = hx + 104, my = hy + 78;
  p.ell(mx, my, 50, 40, c.muzzle, ow, 0, 360, 30);
  p.ell(mx + 26, my - 14, 8, 11, mul(c.muzzle, [0.45, 0.32, 0.34]), 0, 0, 360, 30);
  if (mouth === "moo") { p.ell(mx - 6, my + 30, 22, 26, "#5a1e28", 7, 0, 360, 30); }
  else p.arc(mx - 14, my + 18, 22, 10, 40, 150, 6);
  // eye
  const ex = hx + 18, ey = hy - 18, k = o.eyes ?? "lid";
  if (k === "shut" || k === "wink") p.arc(ex, ey - 2, 15, 9, 20, 160, 6);
  else { p.ell(ex + 3, ey + 2, 12, 15, INK, 0); if (k === "lid" || k === "squint") { p.ell(ex, ey - 6, 20, 13, base, 0, 180, 360); p.stroke([[ex - 18, ey - 2], [ex + 18, ey - 2]], 6); } }
  p.stroke([[ex + 12, ey - 14], [ex + 22, ey - 26]], 4.5);
};

/** the whole cow, side body facing screen-right (mirror the card to face left) */
export const cow = (p: Pen, o: CowOpts) => {
  const c = COATS[(o.coat ?? 0) % COATS.length], light = o.light ?? rad(-120), seed = o.seed ?? 1;
  const base = c.base, far = mul(base, [0.78, 0.76, 0.84]), ow = 11, up = o.headUp ?? 0;
  const tail = o.tail ?? 0;
  // tail (behind): from the rump, hanging with a swish, dark tuft
  const tx = 285, ty = 400, sw = 60 * tail;
  p.line([[tx, ty], [tx - 30 + sw * 0.3, ty + 140], [tx - 26 + sw, ty + 300]], mul(base, [0.85, 0.82, 0.88]), 14);
  p.ell(tx - 26 + sw, ty + 330, 20, 42, "#3d2f2f", 7, 0, 360, -sw * 0.2);
  // far legs
  leg(p, 395, 560, 58, 40, far, c.hoof, light, -6);
  leg(p, 835, 560, 60, 40, far, c.hoof, light, 8);
  // neck + dewlap (under the head)
  const front = o.head !== "side";
  const nx = front ? 975 : 1000, ny = (front ? 380 : 420) - up;
  p.poly([[815, 380], [nx - 40, ny - 70], [nx + 50, ny + 40], [920, 620], [840, 600]], base, ow);
  p.poly([[860, 560], [905, 690], [950, 640], [nx + 10, ny + 70]], mul(base, [0.95, 0.93, 0.97]), ow);
  // hump over the shoulders, then the barrel
  const hump = ell(770, 352, 82, 62, -8);
  part(p, hump, base, light, 80, ow);
  const B: Blob = { a: 318, b: 152, nTop: 2.3, nBot: 2.7, egg: 0.04, asym: 0.03, rot: rad(-2), noise: 0.006, seed: seed + 3 };
  const bp = blobPts(590, 500, B);
  p.shadedFill(bp, base, mul(base, SH), light, 300, 0.35);
  if (c.patch) p.clip(bp, () => {
    p.ell(470 + 60 * rnd(seed, 1), 470, 90, 70, c.patch!, 0, 0, 360, 15);
    p.ell(700, 560 + 30 * rnd(seed, 2), 70, 55, c.patch!, 0, 0, 360, -10);
  });
  p.inkRing(bp, ow, thickAngle(light));
  // near legs (overlap the belly)
  leg(p, 440, 585, 64, 44, base, c.hoof, light, 4);
  leg(p, 880, 575, 64, 44, base, c.hoof, light, -4);
  // head
  if (front) cowHeadFront(p, c, nx + 10, ny - 10, o, light);
  else cowHeadSide(p, c, nx, ny, o, light);
};

/** top view for the satellite shot (400 x 800 canvas, head toward canvas top) */
export const cowTop = (p: Pen, coat: number, seed = 1) => {
  const c = COATS[coat % COATS.length], base = c.base;
  p.ell(206, 430, 120, 270, "rgba(40,30,60,0.28)", 0); // soft shadow, offset down-right
  p.line([[200, 650], [196 + 12 * (rnd(seed, 3) - 0.5), 760]], mul(base, [0.85, 0.82, 0.88]), 12);
  p.ell(200, 420, 112, 250, base, 11);
  if (c.patch) p.clip(ell(200, 420, 112, 250), () => p.ell(170, 470, 60, 80, c.patch!, 0));
  p.ell(200, 270, 70, 60, mul(base, [0.93, 0.91, 0.95]), 9); // hump
  for (const s of [-1, 1]) p.ell(200 + s * 52, 130, 34, 14, base, 8, 0, 360, s * 25);
  for (const s of [-1, 1]) p.poly([[200 + s * 22, 96], [200 + s * 34, 92], [200 + s * 46, 62], [200 + s * 38, 58]], c.horn, 6);
  p.ell(200, 120, 48, 70, base, 10);
  p.ell(200, 66, 34, 24, c.muzzle, 8);
};

/** extreme close-up of the cow's eye: the wet dark eye is a fisheye view of the whole street (1000 x 1000) */
export const cowEyeECU = (p: Pen, coat: number) => {
  const c = COATS[coat % COATS.length], g = p.g;
  g.fillStyle = c.base; g.fillRect(0, 0, 1000, 1000);
  // fur shading
  const gr = g.createRadialGradient(500, 520, 150, 500, 520, 700);
  gr.addColorStop(0, c.base); gr.addColorStop(1, mul(c.base, SH)); g.fillStyle = gr; g.fillRect(0, 0, 1000, 1000);
  const eye = ell(500, 540, 330, 250, 0, 96);
  p.clip(eye, () => {
    // fisheye street: sky dome, curved road, ring of colony houses, a tiny man in a foil cap
    g.fillStyle = "#1e1a2a"; g.fillRect(0, 0, 1000, 1000);
    const sky = g.createRadialGradient(500, 700, 80, 500, 700, 560);
    sky.addColorStop(0, "#9fc4ec"); sky.addColorStop(0.7, "#4f7fc4"); sky.addColorStop(1, "#23305a");
    g.fillStyle = sky; g.beginPath(); g.ellipse(500, 720, 520, 420, 0, Math.PI, 0); g.fill();
    const cols = ["#e8c48a", "#c47a5c", "#9fc2a6", "#ecdab2", "#d8a95f", "#b7c7e0", "#e2a3a0"];
    for (let i = 0; i < 13; i++) {
      const a = Math.PI + (i + 0.5) * (Math.PI / 13), r0 = 330, hgt = 90 + 40 * ((i * 7) % 3);
      const x0 = 500 + Math.cos(a) * r0, y0 = 720 + Math.sin(a) * r0 * 0.8;
      g.save(); g.translate(x0, y0); g.rotate(a + Math.PI / 2);
      g.fillStyle = cols[i % cols.length]; g.fillRect(-34, -hgt, 68, hgt);
      g.fillStyle = "rgba(40,50,80,0.55)"; for (let k = 0; k < 2; k++) g.fillRect(-20 + k * 24, -hgt + 20, 14, 18);
      g.restore();
    }
    g.fillStyle = "#59545e"; g.beginPath(); g.ellipse(500, 760, 380, 150, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#e8e2d0"; g.lineWidth = 6; g.setLineDash([26, 20]); g.beginPath(); g.ellipse(500, 760, 300, 90, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.setLineDash([]);
    // tiny narrator
    g.fillStyle = "#e0aa7a"; g.beginPath(); g.arc(560, 655, 14, 0, 7); g.fill();
    g.fillStyle = "#cfd5de"; g.beginPath(); g.moveTo(544, 650); g.lineTo(560, 622); g.lineTo(576, 650); g.fill();
    g.fillStyle = "#e0b64a"; g.fillRect(549, 668, 22, 30);
    // the wet dome: dark rim and two highlights
    const rim = g.createRadialGradient(500, 540, 180, 500, 540, 360);
    rim.addColorStop(0, "rgba(10,8,18,0)"); rim.addColorStop(0.75, "rgba(10,8,18,0.15)"); rim.addColorStop(1, "rgba(10,8,18,0.85)");
    g.fillStyle = rim; g.fillRect(0, 0, 1000, 1000);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(360, 420, 60, 34, -0.5, 0, 7); g.fill();
    g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(430, 380, 18, 12, -0.5, 0, 7); g.fill();
    // a small red light in the corner of the eye
    g.fillStyle = "rgba(255,40,30,0.35)"; g.beginPath(); g.arc(735, 455, 26, 0, 7); g.fill();
    g.fillStyle = "#ff2a1e"; g.beginPath(); g.arc(735, 455, 13, 0, 7); g.fill();
  });
  p.inkRing(eye, 22, rad(70));
  // lashes along the upper rim
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.12 + i * 0.095), x = 500 + 340 * Math.cos(a), y = 540 + 255 * Math.sin(a);
    p.stroke([[x, y], [x + 40 * Math.cos(a) - 10, y + 60 * Math.sin(a) - 18]], 16);
  }
};
