// The things the story turns on: the bill in its red folder, the paper with two sides, the coupon, the tip jar, the lobsters, the chairs, the candles.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { bbox, lathe, place, prep, rod } from "../../shared/build/geo";
import { OVERLAY } from "../../shared/render/layers";
import { hash } from "../../shared/props/hash";
import type { M } from "./mats";
import { V3 } from "./story";

export const lin = (c: string): V3 => { const x = new THREE.Color(c); return [x.r, x.g, x.b]; };
const FONT = "Montserrat, Arial Black, Arial, sans-serif";
type Draw = (c: CanvasRenderingContext2D, W: number, H: number) => void;
export const picture = (w: number, h: number, draw: Draw, o: { rough?: number; side?: THREE.Side } = {}) => { const cv = document.createElement("canvas"), W = 640, H = Math.round((640 * h) / w); cv.width = W; cv.height = H; draw(cv.getContext("2d")!, W, H); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? 0.75, metalness: 0, side: o.side ?? THREE.FrontSide })); };
export const words = (c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col: string, max = 9999) => { c.fillStyle = col; c.font = `900 ${px}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y, max); };
const solid = (m: THREE.Mesh, cast = true) => { m.castShadow = cast; m.receiveShadow = true; return m; };
const merged = (gs: THREE.BufferGeometry[], mat: THREE.Material) => solid(new THREE.Mesh(mergeGeometries(gs, false)!, mat));

/** a red folder that stands like a tent, BILL in gold on both sides, white paper sticking out on top */
export const buildBill = (mt: M) => {
  const g = new THREE.Group(), w = 0.3, h = 0.36, a = 0.27, red = lin("#c4242c"), leaves: THREE.BufferGeometry[] = [];
  const side = (s: number) => { const c: V3 = [0, (h / 2) * Math.cos(a), s * (h / 2) * Math.sin(a) ]; leaves.push(bbox([c[0], c[1], c[2]], [w, h, 0.012], 0.005, { tint: red, pitch: -s * a })); const p = picture(w - 0.02, h - 0.02, (q, W, H) => { q.fillStyle = "#c4242c"; q.fillRect(0, 0, W, H); q.strokeStyle = "#f6cf63"; q.lineWidth = 16; q.strokeRect(26, 26, W - 52, H - 52); words(q, "BILL", W / 2, H * 0.53, W * 0.4, "#ffe08a", W * 0.82); }, { rough: 0.5 }); p.position.set(c[0], c[1] + 0.008 * Math.sin(a), c[2] + s * 0.0085); p.rotation.set(-s * a, s > 0 ? 0 : Math.PI, 0, "YXZ"); if (s < 0) p.rotation.set(-a, Math.PI, 0, "YXZ"); g.add(solid(p, false)); };
  side(1); side(-1); g.add(merged(leaves, mt("paint"))); g.add(merged([bbox([0.02, h * Math.cos(a) + 0.012, 0], [w * 0.8, 0.075, 0.006], 0.001, { tint: [0.95, 0.93, 0.88] })], mt("paint"))); return g;
};
/** the paper from the folder. Front: a very long total. Back: three words */
export const buildPaper = () => {
  const g = new THREE.Group(), w = 0.36, h = 0.47;
  const front = picture(w, h, (c, W, H) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); words(c, "BILL", W / 2, 95, 118, "#c4242c"); c.fillStyle = "#8b8794"; for (let i = 0; i < 6; i++) { const y = 190 + i * 62; c.fillRect(60, y, 150 + 130 * hash(i, 4), 20); c.fillRect(W - 60 - 90 - 40 * hash(i, 5), y, 90 + 40 * hash(i, 5), 20); } c.fillStyle = "#241726"; c.fillRect(50, H - 235, W - 100, 10); words(c, "98,764", W / 2, H - 130, 150, "#241726", W * 0.86); });
  const back = picture(w, h, (c, W, H) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.strokeStyle = "#2f9a5a"; c.lineWidth = 22; c.strokeRect(34, 34, W - 68, H - 68); words(c, "ON THE", W / 2, H * 0.36, 128, "#2f9a5a", W * 0.78); words(c, "HOUSE", W / 2, H * 0.58, 160, "#2f9a5a", W * 0.8); });
  back.rotation.y = Math.PI; front.position.z = 0.002; back.position.z = -0.002; g.add(solid(front), solid(back, false)); return g;
};
/** her coupon: yellow with age, corners gone, and the date */
export const buildCoupon = () => { const m = picture(0.4, 0.25, (c, W, H) => { c.fillStyle = "#e6c878"; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(120,78,28,${0.05 + 0.09 * hash(i, 1)})`; c.beginPath(); c.arc(W * hash(i, 2), H * hash(i, 3), 12 + 46 * hash(i, 4), 0, 7); c.fill(); } c.strokeStyle = "#7a4a1e"; c.lineWidth = 9; c.setLineDash([26, 16]); c.strokeRect(22, 22, W - 44, H - 44); c.setLineDash([]); words(c, "1 FREE SOUP", W / 2, H * 0.36, 82, "#5e3212", W * 0.84); words(c, "ENDS 1802", W / 2, H * 0.68, 70, "#a8281f", W * 0.7); }, { side: THREE.DoubleSide, rough: 0.9 }); return solid(m); };
/** the map of line 4: two lands and a dashed line between them */
export const buildMap = () => solid(picture(0.62, 0.4, (c, W, H) => { c.fillStyle = "#9fd0e6"; c.fillRect(0, 0, W, H); const blob = (x: number, y: number, r: number, col: string, s: number) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * 6.283, q = r * (1 + 0.16 * Math.sin(3 * a + s) + 0.08 * Math.sin(7 * a + s)); c.lineTo(x + q * 1.25 * Math.cos(a), y + q * Math.sin(a)); } c.fill(); }; blob(W * 0.32, H * 0.5, H * 0.35, "#8fbf5a", 1); blob(W * 0.68, H * 0.5, H * 0.35, "#f0b152", 4); c.strokeStyle = "#c4242c"; c.lineWidth = 16; c.setLineDash([34, 20]); c.beginPath(); c.moveTo(W * 0.5, H * 0.08); c.quadraticCurveTo(W * 0.54, H * 0.5, W * 0.49, H * 0.92); c.stroke(); }, { side: THREE.DoubleSide }));
/** the tip jar: thick glass, a cream label, a few coins */
export const buildJar = (mt: M) => {
  const g = new THREE.Group(), glass = new THREE.Mesh(lathe([[0, 0.006], [0.1, 0.006], [0.115, 0.03], [0.115, 0.2], [0.09, 0.24], [0.088, 0.262], [0.1, 0.266], [0.1, 0.285], [0.084, 0.285]], 36), mt("crystal")); glass.layers.set(OVERLAY); glass.renderOrder = 2; g.add(glass);
  g.add(merged([place(new THREE.TorusGeometry(0.095, 0.011, 10, 36).rotateX(Math.PI / 2), [0, 0.276, 0]), place(new THREE.CylinderGeometry(0.1, 0.1, 0.014, 32), [0, 0.008, 0])], mt("gold")));
  const n = 9, coins: THREE.BufferGeometry[] = []; for (let i = 0; i < n; i++) { const a = hash(i, 11) * 6.283, r = 0.06 * Math.sqrt(hash(i, 12)); coins.push(place(new THREE.CylinderGeometry(0.03, 0.03, 0.007, 18), [r * Math.cos(a), 0.024 + 0.009 * (i / 2), r * Math.sin(a)], { pitch: 0.4 * (hash(i, 13) - 0.5), roll: 0.4 * (hash(i, 14) - 0.5) })); } g.add(merged(coins, mt("gold")));
  const cv = document.createElement("canvas"); cv.width = 640; cv.height = 384; const c = cv.getContext("2d")!; c.fillStyle = "#fff4d8"; c.fillRect(0, 0, 640, 384); c.strokeStyle = "#c4242c"; c.lineWidth = 20; c.strokeRect(22, 22, 596, 340); words(c, "TIPS", 320, 200, 210, "#c4242c", 520); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const label = solid(new THREE.Mesh(new THREE.CylinderGeometry(0.1175, 0.1175, 0.13, 30, 1, true, -0.95, 1.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })), false); label.position.y = 0.115; g.add(label); return g;
};
/** an empty lobster: a body in rings, a fan, two claws. x = its length */
export const lobster = (s = 1): THREE.BufferGeometry[] => { const R = (k: number) => lin(k ? "#d8402a" : "#ea5a38"), o: THREE.BufferGeometry[] = [], ball = (p: V3, q: V3, t: V3, yaw = 0) => o.push(place(new THREE.SphereGeometry(1, 14, 10), [p[0] * s, p[1] * s, p[2] * s], { scale: [q[0] * s, q[1] * s, q[2] * s], tint: t, yaw })); ball([0.05, 0.045, 0], [0.075, 0.045, 0.048], R(0)); for (let i = 0; i < 4; i++) ball([-0.03 - 0.034 * i, 0.038 - 0.004 * i, 0], [0.028, 0.036 - 0.004 * i, 0.044 - 0.005 * i], R(i % 2)); for (const a of [-0.6, 0, 0.6]) ball([-0.185, 0.016, 0.045 * a], [0.036, 0.008, 0.02], R(0), a);
  for (const z of [-1, 1]) { ball([0.115, 0.035, 0.06 * z], [0.04, 0.012, 0.012], R(1), -0.7 * z); ball([0.18, 0.045, 0.085 * z], [0.052, 0.026, 0.032], R(0), -0.25 * z); ball([0.215, 0.05, 0.055 * z], [0.034, 0.016, 0.014], R(1), 0.2 * z); o.push(rod([0.115 * s, 0.07 * s, 0.015 * z * s], [0.24 * s, 0.13 * s, 0.05 * z * s], 0.003 * s, 5, R(1))); for (const x of [0.02, 0.05]) o.push(rod([x * s, 0.035 * s, 0.04 * z * s], [(x - 0.01) * s, 0.004 * s, 0.1 * z * s], 0.005 * s, 5, R(1))); } for (const z of [-1, 1]) ball([0.115, 0.082, 0.02 * z], [0.011, 0.011, 0.011], [0.02, 0.015, 0.02]); return o; };
/** a gilded chair with a navy cushion; the sitter looks along +z, the seat is 0.44 m high */
export const buildChair = (mt: M) => {
  const g = new THREE.Group(), gold: THREE.BufferGeometry[] = [], blue = lin("#28407c"), V: THREE.BufferGeometry[] = []; for (const x of [-0.23, 0.23]) { gold.push(rod([x, 0, 0.2], [x, 0.42, 0.2], 0.022, 10), rod([x, 0, -0.24], [x, 0.44, -0.22], 0.022, 10), rod([x, 0.44, -0.22], [x * 0.98, 1.2, -0.3], 0.026, 10), place(new THREE.SphereGeometry(0.042, 14, 10), [x * 0.98, 1.235, -0.302])); }
  gold.push(bbox([0, 0.4, -0.01], [0.52, 0.055, 0.5], 0.02), bbox([0, 1.17, -0.297], [0.46, 0.06, 0.04], 0.018), bbox([0, 0.6, -0.236], [0.44, 0.04, 0.035], 0.012)); V.push(bbox([0, 0.455, 0.0], [0.47, 0.075, 0.44], 0.035, { tint: blue }), bbox([0, 0.885, -0.262], [0.4, 0.5, 0.06], 0.03, { tint: blue, pitch: -0.1 })); g.add(merged(gold, mt("gold")), merged(V, mt("velvet"))); return g;
};
/** five candles on a low gold stand; flames are little unlit drops that lean with the draught */
export class Candles { g = new THREE.Group(); private f: THREE.Mesh[] = []; private lamp = new THREE.PointLight("#ffb765", 0, 3.4, 2); spots: V3[] = [];
  constructor(mt: M) { const gold = [lathe([[0, 0], [0.17, 0], [0.175, 0.02], [0.06, 0.035], [0.035, 0.09], [0.05, 0.1], [0, 0.1]], 32)].map((x) => prep(x)), wax: THREE.BufferGeometry[] = []; for (let i = 0; i < 5; i++) { const a = (i / 4) * 6.283 + 0.4, r = i === 4 ? 0 : 0.19, h = i === 4 ? 0.25 : 0.17 + 0.025 * (i % 2), y0 = i === 4 ? 0.1 : 0.085, p: V3 = [r * Math.cos(a), y0, r * Math.sin(a)]; if (i < 4) gold.push(rod([0, 0.06, 0], [p[0], 0.075, p[2]], 0.012, 8)); gold.push(place(new THREE.CylinderGeometry(0.042, 0.03, 0.02, 18), p)); wax.push(place(new THREE.CylinderGeometry(0.021, 0.023, h, 16), [p[0], y0 + h / 2, p[2]])); this.spots.push([p[0], y0 + h + 0.03, p[2]]); }
    this.g.add(merged(gold, mt("gold")), merged(wax, mt("wax"))); const drop = lathe([[0, -0.03], [0.012, -0.022], [0.017, -0.006], [0.012, 0.018], [0.005, 0.042], [0, 0.058]], 14); for (const s of this.spots) { const m = new THREE.Mesh(drop, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.55, 0.55), fog: false })); m.position.set(...s); m.layers.set(OVERLAY); this.f.push(m); this.g.add(m); } this.lamp.position.set(0, 0.5, 0); this.g.add(this.lamp); }
  /** k: 1 = burning, 0 = out; wind leans the flames */
  set(t: number, k: (i: number) => number, wind = 0, dir = 0) { let s = 0; this.f.forEach((m, i) => { const q = k(i); s += q; m.visible = q > 0.02; m.scale.set(1 + 0.1 * Math.sin(t * 17 + i * 2), (1 + 0.16 * Math.sin(t * 13 + i * 3)) * (0.4 + 0.6 * q), 1); const lean = 0.08 * Math.sin(t * 9 + i) + 1.0 * wind; m.rotation.set(lean * Math.sin(dir), 0, -lean * Math.cos(dir)); }); this.lamp.intensity = 0.2 * s * (1 + 0.06 * Math.sin(t * 21)); } }
