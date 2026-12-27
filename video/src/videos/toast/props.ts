// What is eaten on, stood on, spread and dropped: the slice of toast (hero), the tables (hero: the tall ones), the ladders, breakfast things, dust and crumbs, and the robin.
import * as THREE from "three";
import { Buckets, bbox, lathe, place, prep, rock, rod, worldUV } from "../../shared/build/geo";
import { OVERLAY } from "../../shared/render/layers";
import { hash } from "../../shared/props/hash";
import type { M } from "./mats";
import { FOOT_Y, LAD, LOW, SLICE, TB, TOP, V3, c01, lp } from "./story";

const lin = (h: string): V3 => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const group = (root: THREE.Object3D, mt: M, fill: (b: Buckets) => void, cast = true) => { const g = new THREE.Group(), b = new Buckets(); fill(b); b.meshes(mt, g, { cast: () => cast }); root.add(g); return g; };
const mul = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k];

// ---------------- the slice. Its own space: the middle is the origin, the buttered side looks up (+y), the round top of the loaf points to -z ----------------
const loaf = (k: number): THREE.Vector2[] => { const h = SLICE.h * k, q: THREE.Vector2[] = []; const cr = (x: number, y: number, r: number, a0: number, a1: number, n = 5) => { for (let i = 0; i <= n; i++) { const a = lp(a0, a1, i / n); q.push(new THREE.Vector2(x + r * Math.cos(a), y + r * Math.sin(a))); } }; const P = Math.PI, r = h * 0.16; cr(-h * 0.84 + r, -h + r, r, P, 1.5 * P); cr(h * 0.84 - r, -h + r, r, 1.5 * P, 2 * P); q.push(new THREE.Vector2(h * 0.84, h * 0.28)); cr(h * 0.72, h * 0.62, h * 0.3, -0.7, P * 0.62, 7); cr(-h * 0.72, h * 0.62, h * 0.3, P * 0.38, P + 0.7, 7); q.push(new THREE.Vector2(-h * 0.84, h * 0.28)); return q; };
const flatShape = (pts: THREE.Vector2[], depth: number, bevel: number, y: number, tint: V3) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: Math.max(0.0005, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, bevelOffset: -bevel, steps: 1 }); g.translate(0, 0, bevel); g.rotateX(-Math.PI / 2); return worldUV(place(g, [0, y, 0], { tint })); };
const blob = (r: number, seed: number, amp: number, n = 40) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = r * (1 + amp * Math.sin(a * 3 + seed) + amp * 0.7 * Math.sin(a * 5 + seed * 2.3) + amp * 0.4 * Math.sin(a * 8 + seed)); return new THREE.Vector2(Math.cos(a) * k, Math.sin(a) * k); });
const CR = lin("#9a5a26"), GO = lin("#eebd6c"), BR = lin("#d89a4b"), YE = lin("#ffd23c");
export type Kind = "butter" | "face" | "plain";
export class Slice {
  g: THREE.Group; private marks: THREE.Object3D[] = []; private spread: THREE.Object3D | null = null;
  constructor(root: THREE.Object3D, mt: M, public kind: Kind, seed = 1) {
    const t = SLICE.th / 2; this.g = group(root, mt, (b) => {
      b.add("crust", flatShape(loaf(1), SLICE.th, 0.006, -t, CR), flatShape(loaf(0.87), 0.004, 0, t - 0.0028, GO), flatShape(loaf(0.87), 0.004, 0, -t - 0.0012, BR));
      for (let i = 0; i < 3; i++) b.add("crust", bbox([0, -t - 0.0014, (i - 1) * 0.055 + 0.01], [0.15, 0.0018, 0.013], 0, { tint: mul(BR, 0.55) })); });
    if (kind === "butter") { this.spread = group(this.g, mt, (b) => { b.add("butter", flatShape(blob(0.083, seed, 0.09), 0.009, 0.003, t, YE)); }); const pat = group(this.g, mt, (b) => { b.add("butter", bbox([0.012, t + 0.015, 0.008], [0.052, 0.018, 0.046], 0.006, { yaw: 0.4 + seed, tint: mul(YE, 1.02) })); }); this.marks.push(pat); }
    if (kind === "face") { const ink: V3 = [0.32, 0.03, 0.04], y = t + 0.002, dot = (x: number, z: number, r: number, c: V3 = ink) => group(this.g, mt, (b) => { b.add("jam", place(new THREE.SphereGeometry(r, 14, 10), [x, y, z], { scale: [1, 0.35, 1], tint: c })); }); this.marks.push(dot(-0.038, -0.03, 0.017), dot(0.038, -0.03, 0.017)); for (let i = 0; i < 17; i++) { const a = lp(0.35, Math.PI - 0.35, i / 16); this.marks.push(dot(-0.062 * Math.cos(a), 0.012 + 0.05 * Math.sin(a), 0.0085)); } }
    this.g.visible = false; this.g.matrixAutoUpdate = true;
  }
  /** a = how far it has turned over its right edge (radians, clockwise seen from the front), yaw = its turn on the table */
  set(p: V3, a = 0, yaw = 0) { this.g.visible = true; this.g.position.set(...p); this.g.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)); }
  /** held up in a hand, its face toward the lens */
  show(p: V3, cam: THREE.Camera, roll = 0) { this.g.visible = true; this.g.position.set(...p); const y = Math.atan2(cam.position.x - p[0], cam.position.z - p[2]); this.g.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), y).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)); }
  /** how much of the face is drawn, or how far the butter is spread (0..1) */
  drawn(k: number) { if (this.kind === "face") this.marks.forEach((m, i) => (m.visible = i < 2 ? k > i * 0.08 : k > 0.2 + (0.8 * (i - 2)) / 17)); else if (this.spread) { this.spread.scale.set(lp(0.35, 1, k), 1, lp(0.35, 1, k)); this.spread.position.x = lp(-0.03, 0, k); } }
}
/** butter squeezed out from under a slice that lies on it */
export const squash = (root: THREE.Object3D, mt: M, seed: number) => { const g = group(root, mt, (b) => { b.add("butter", flatShape(blob(0.128, seed, 0.13), 0.012, 0.004, 0, YE)); for (let i = 0; i < 4; i++) { const a = hash(i, seed) * 6.28, d = 0.16 + 0.05 * hash(i, seed + 1), s = 0.012 + 0.012 * hash(i, seed + 2); b.add("butter", place(new THREE.SphereGeometry(s, 10, 8), [Math.cos(a) * d, 0.002, Math.sin(a) * d], { scale: [1, 0.45, 1], tint: YE })); } }); g.visible = false; return g; };
/** see-through copies of a falling slice, left hanging in the air like the stages of a stroboscope photo */
export class Ghosts { private s: Slice[];
  constructor(root: THREE.Object3D, mt: M, n: number) { this.s = Array.from({ length: n }, () => { const s = new Slice(root, mt, "butter", 1); s.g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const c = (m.material as THREE.MeshPhysicalMaterial).clone(); c.transparent = true; c.opacity = 0.42; c.depthWrite = false; m.material = c; m.castShadow = false; m.layers.set(OVERLAY); m.renderOrder = 2; }); return s; }); }
  hide() { this.s.forEach((x) => (x.g.visible = false)); }
  put(i: number, p: V3, a: number) { if (i < this.s.length) this.s[i].set(p, a); }
}

// ---------------- tables. Their own space: the middle of the floor under them is the origin ----------------
type Paint = { top: string; legs: string };
export const RED: Paint = { top: "#ef5b4c", legs: "#fff3dc" }, BLUE: Paint = { top: "#fff3dc", legs: "#3f74c9" };
const tableTop = (b: Buckets, y: number, P: Paint) => { const top = lin(P.top), leg = lin(P.legs); for (let i = 0; i < 4; i++) b.add("paint", bbox([0, y - TB.t / 2, (i - 1.5) * (TB.d / 2)], [TB.w * 2, TB.t, TB.d / 2 - 0.006], 0.01, { tint: mul(top, 0.94 + 0.05 * (i % 3)) })); for (const s of [-1, 1]) { b.add("paint", bbox([0, y - TB.t - 0.045, s * (TB.d - 0.06)], [TB.w * 2 - 0.12, 0.09, 0.025], 0.006, { tint: leg })); b.add("paint", bbox([s * (TB.w - 0.06), y - TB.t - 0.045, 0], [0.025, 0.09, TB.d * 2 - 0.12], 0.006, { tint: leg })); } };
const legs = (b: Buckets, y0: number, y1: number, P: Paint) => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.add("paint", place(new THREE.CylinderGeometry(0.032, 0.022, y1 - y0, 14), [x * (TB.w - 0.07), (y0 + y1) / 2, z * (TB.d - 0.07)], { tint: lin(P.legs) })); };
export const lowTable = (root: THREE.Object3D, mt: M, P: Paint, at: V3) => { const g = group(root, mt, (b) => { tableTop(b, LOW, P); legs(b, 0, LOW - TB.t, P); }); g.position.set(...at); return g; };
/** a normal table whose four short legs are strapped to four ten-foot posts */
export const tallTable = (root: THREE.Object3D, mt: M, P: Paint, at: V3) => { const g = group(root, mt, (b) => {
  tableTop(b, TOP, P); legs(b, TOP - LOW, TOP - TB.t, P);
  const foot = (x: number, z: number): V3 => [x * (TB.w + 0.05), 0, z * (TB.d + 0.05)], head = (x: number, z: number): V3 => [x * (TB.w - 0.012), TOP - TB.t - 0.12, z * (TB.d - 0.07)], on = (x: number, z: number, y: number): V3 => { const a = foot(x, z), c = head(x, z), k = y / c[1]; return [lp(a[0], c[0], k), y, lp(a[2], c[2], k)]; };
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const a = foot(x, z), c = head(x, z), L = Math.hypot(c[0] - a[0], c[1], c[2] - a[2]); const g0 = bbox([0, 0, 0], [0.058, L, 0.058], 0.008, { rot: true, tint: 0.92 + 0.08 * (x + z), off: [x, z] }), m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(c[0] - a[0], c[1], c[2] - a[2]).normalize())).setPosition((a[0] + c[0]) / 2, c[1] / 2, (a[2] + c[2]) / 2); g0.applyMatrix4(m); b.add("oak", g0);
    for (const y of [TOP - LOW + 0.07, TOP - 0.3]) { const q = on(x, z, y); b.add("steel", bbox([q[0] - x * 0.028, y, q[2]], [0.13, 0.035, 0.085], 0.006)); } }
  for (const y of [0.85, 1.75]) { for (const z of [-1, 1]) if (z > 0 || y > 1) { const p = on(-1, z, y), q = on(1, z, y); b.add("oak", bbox([0, y, p[2] + z * 0.036], [q[0] - p[0] + 0.1, 0.06, 0.024], 0.006, { tint: 1.06, off: [y, 0] })); } for (const x of [-1, 1]) { const p = on(x, -1, y - 0.12), q = on(x, 1, y - 0.12); b.add("oak", bbox([p[0] + x * 0.036, y - 0.12, 0], [0.024, 0.06, q[2] - p[2] + 0.1], 0.006, { rot: true, tint: 1.06 })); } }
}); g.position.set(...at); return g; };
/** a plain ladder that leans on the back edge of a tall table. Its foot is the origin, so that it can rock */
export const ladder = (root: THREE.Object3D, mt: M, at: V3) => { const g = group(root, mt, (b) => { const slope = (LAD.z1 - LAD.z0) / TOP, z = (y: number) => slope * y, H = TOP + 0.03, w = (y: number) => lp(0.27, 0.19, y / H); for (const s of [-1, 1]) b.add("pale", rod([s * w(0), 0, 0], [s * w(H), H, z(H)], 0.03, 12, 0.95)); for (let k = -8; k <= 3; k++) { const y = FOOT_Y - 0.02 + k * 0.275; if (y < 0.1 || y > H - 0.05) continue; b.add("pale", rod([-w(y) - 0.035, y, z(y)], [w(y) + 0.035, y, z(y)], 0.02, 10, k === 0 ? 1.1 : 1.02)); } for (const s of [-1, 1]) b.add("dark", bbox([s * w(0), 0.03, 0], [0.075, 0.07, 0.075], 0.015)); }); g.position.set(at[0], at[1], at[2] + LAD.z0); return g; };
export const chair = (root: THREE.Object3D, mt: M, c: string, at: V3, yaw: number) => { const g = group(root, mt, (b) => { const t = lin(c); b.add("paint", bbox([0, 0.45, 0], [0.42, 0.045, 0.42], 0.012, { tint: t })); for (const x of [-0.17, 0.17]) { b.add("paint", rod([x, 0, 0.17], [x, 0.44, 0.17], 0.018, 10, t), rod([x, 0, -0.18], [x * 0.95, 0.95, -0.22], 0.019, 10, t)); } for (const y of [0.64, 0.78, 0.92]) b.add("paint", bbox([0, y, -0.2], [0.38, 0.07, 0.022], 0.008, { tint: t })); }); g.position.set(...at); g.rotation.y = yaw; return g; };

// ---------------- breakfast ----------------
export const plate = (root: THREE.Object3D, mt: M, rim = "#4f9fc9") => group(root, mt, (b) => { b.add("china", place(lathe([[0, 0], [0.1, 0], [0.165, 0.02], [0.168, 0.024], [0.1, 0.009], [0, 0.009]], 40), [0, 0, 0], { tint: lin("#fdfaf2") }), place(new THREE.TorusGeometry(0.155, 0.005, 8, 44), [0, 0.0205, 0], { pitch: Math.PI / 2, tint: lin(rim) })); });
export const mug = (root: THREE.Object3D, mt: M, col: string) => group(root, mt, (b) => { const t = lin(col); b.add("china", place(lathe([[0, 0], [0.05, 0], [0.056, 0.01], [0.056, 0.115], [0.05, 0.118], [0.047, 0.1], [0, 0.098]], 28), [0, 0, 0], { tint: t }), place(new THREE.TorusGeometry(0.034, 0.009, 9, 20), [0.066, 0.06, 0], { tint: t })); b.add("tea", place(new THREE.CylinderGeometry(0.0475, 0.0475, 0.003, 24), [0, 0.101, 0])); });
export const jam = (root: THREE.Object3D, mt: M) => group(root, mt, (b) => { b.add("jam", place(lathe([[0, 0], [0.045, 0], [0.05, 0.012], [0.05, 0.085], [0.042, 0.1], [0, 0.1]], 24), [0, 0, 0], { tint: [0.62, 0.03, 0.06] })); b.add("paint", place(lathe([[0, 0.1], [0.046, 0.1], [0.048, 0.122], [0, 0.124]], 24), [0, 0, 0], { tint: lin("#fff3dc") })); b.add("flat", bbox([0, 0.045, 0.049], [0.055, 0.04, 0.006], 0.002, { tint: lin("#fff6dc") })); });
/** the butter: a dish with a big yellow block, a slice already cut off */
export const butterDish = (root: THREE.Object3D, mt: M) => group(root, mt, (b) => { b.add("china", bbox([0, 0.008, 0], [0.235, 0.016, 0.145], 0.008, { tint: lin("#7cc0d8") }), bbox([0, 0.018, 0], [0.2, 0.012, 0.115], 0.006, { tint: lin("#b9e0ec") })); b.add("butter", bbox([-0.014, 0.058, 0], [0.135, 0.07, 0.078], 0.01, { tint: YE }), bbox([0.079, 0.031, 0.005], [0.022, 0.066, 0.076], 0.006, { roll: -1.2, tint: YE })); });
/** origin in the hand, the blade points to -x */
export const knife = (root: THREE.Object3D, mt: M) => { const g = group(root, mt, (b) => { b.add("dark", bbox([0.03, 0, 0], [0.1, 0.02, 0.024], 0.008)); b.add("steel", bbox([-0.085, 0, 0], [0.14, 0.006, 0.03], 0.003)); b.add("butter", bbox([-0.13, 0.008, 0], [0.045, 0.012, 0.026], 0.005, { tint: YE })); }); g.visible = false; return g; };
/** a squeezy jam pen: the tip is the origin */
export const jamPen = (root: THREE.Object3D, mt: M) => { const g = group(root, mt, (b) => { b.add("jam", place(lathe([[0, 0], [0.006, 0.004], [0.014, 0.045]], 14), [0, 0, 0], { tint: [0.5, 0.03, 0.05] })); b.add("china", place(lathe([[0.016, 0.043], [0.026, 0.055], [0.026, 0.16], [0.014, 0.175], [0, 0.175]], 18), [0, 0, 0], { tint: lin("#ff8fc0") })); }); g.visible = false; return g; };

// ---------------- dust, crumbs and drops, a glint ----------------
export class Dust { private m: THREE.InstancedMesh; private n = 0; private o = new THREE.Object3D();
  constructor(root: THREE.Object3D, private max = 90) { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!; const g = c.createRadialGradient(64, 60, 6, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(0.55, "rgba(255,255,255,0.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.6, depthWrite: false }), max); this.m.layers.set(OVERLAY); this.m.renderOrder = 3; this.m.frustumCulled = false; root.add(this.m); this.m.setColorAt(0, new THREE.Color(1, 1, 1)); }
  begin() { this.n = 0; }
  put(cam: THREE.Camera, p: V3, size: number, col: THREE.Color, turn = 0) { if (this.n >= this.max || size <= 0.004) return; this.o.position.set(...p); this.o.quaternion.copy(cam.quaternion); this.o.rotateZ(turn); this.o.scale.setScalar(size); this.o.updateMatrix(); this.m.setMatrixAt(this.n, this.o.matrix); this.m.setColorAt(this.n++, col); }
  burst(cam: THREE.Camera, f: number, f0: number, p: V3, o: { n: number; r: number; size: number; life: number; up?: number; col: THREE.Color; seed?: number }) { const t = f - f0; if (t < 0 || t > o.life) return; const s0 = o.seed ?? 0; for (let i = 0; i < o.n; i++) { const L = o.life * (0.6 + 0.4 * hash(i, s0 + 1)), u = t / L; if (u >= 1) continue; const a = hash(i, s0 + 2) * 6.28, d = o.r * (0.35 + 0.65 * hash(i, s0 + 3)) * (1 - (1 - u) ** 2.4), e = Math.sin(Math.PI * Math.min(1, u * 0.5 + 0.12)) * (1 - u ** 3); this.put(cam, [p[0] + Math.cos(a) * d, p[1] + 0.03 + (o.up ?? 0.2) * (0.4 + 0.8 * hash(i, s0 + 4)) * (1 - (1 - u) ** 2), p[2] + Math.sin(a) * d], o.size * (0.6 + 0.7 * hash(i, s0 + 5)) * e * (0.7 + 0.9 * u), o.col, a); } }
  /** steam over a mug */
  steam(cam: THREE.Camera, f: number, p: V3, col: THREE.Color, seed: number) { for (let i = 0; i < 3; i++) { const u = (f / 46 + i / 3 + hash(i, seed)) % 1; this.put(cam, [p[0] + 0.018 * Math.sin(u * 7 + i * 2), p[1] + 0.13 + 0.17 * u, p[2]], 0.075 * Math.sin(Math.PI * u), col, u * 2); } }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}
export class Bits { private m: THREE.InstancedMesh; private o = new THREE.Object3D(); private n = 0;
  constructor(root: THREE.Object3D, mt: M, key: string, private max: number, tint: V3, geo: THREE.BufferGeometry = rock(7, 1, 0.3)) { this.m = new THREE.InstancedMesh(prep(geo, tint), mt(key), max); this.m.castShadow = true; this.m.frustumCulled = false; root.add(this.m); }
  begin() { this.n = 0; }
  put(p: V3, s: V3, r: V3) { if (this.n >= this.max) return; this.o.position.set(...p); this.o.rotation.set(...r); this.o.scale.set(...s); this.o.updateMatrix(); this.m.setMatrixAt(this.n++, this.o.matrix); }
  /** thrown out of p at frame f0; they fall on the floor at y and lie still */
  spray(f: number, f0: number, p: V3, o: { n: number; v: number; up: number; size: number; seed: number; until: number }) { const t = (f - f0) / 30; if (t < 0 || f > o.until) return; for (let i = 0; i < o.n; i++) { const a = hash(i, o.seed) * 6.28, v = o.v * (0.35 + 0.65 * hash(i, o.seed + 1)), w = o.up * (0.4 + 0.6 * hash(i, o.seed + 2)), T = (2 * w) / 9.8, s = Math.min(t, T), z = o.size * (0.5 + 0.9 * hash(i, o.seed + 3) ** 2); this.put([p[0] + Math.cos(a) * (0.11 + v * s), p[1] + 0.006 + w * s - 4.9 * s * s, p[2] + Math.sin(a) * (0.11 + v * s)], [z, z * 0.7, z], [a + s * 9, a, s * 6]); } }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; }
}
/** a four-pointed glint */
export const glint = (root: THREE.Object3D, mt: M) => { const s = new THREE.Shape(); for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.16 : 1; if (i) s.lineTo(r * Math.cos(a), r * Math.sin(a)); else s.moveTo(r * Math.cos(a), r * Math.sin(a)); } const m = new THREE.Mesh(new THREE.ShapeGeometry(s), (mt("star") as THREE.Material)); m.layers.set(OVERLAY); m.renderOrder = 4; m.visible = false; root.add(m); return m; };

/** a robin that looks along +z; wings beat with `flap` */
export const bird = (root: THREE.Object3D, mt: M) => { const g = new THREE.Group(), br = lin("#7a5a40"), re = lin("#e8632e"), b = new Buckets(), ell = (c: V3, s: V3, t: V3, seg = 16) => b.add("flat", place(new THREE.SphereGeometry(1, seg, 12), c, { scale: s, tint: t }));
  ell([0, 0.085, -0.005], [0.042, 0.045, 0.062], br); ell([0, 0.08, 0.02], [0.036, 0.04, 0.045], re); ell([0, 0.138, 0.032], [0.034, 0.032, 0.034], br); ell([0, 0.13, 0.044], [0.027, 0.024, 0.026], re); for (const s of [-1, 1]) { ell([s * 0.021, 0.145, 0.056], [0.0075, 0.0085, 0.006], [0.01, 0.01, 0.01], 8); b.add("dark", rod([s * 0.016, 0.045, 0.004], [s * 0.018, 0, 0.012], 0.0032, 5)); } b.add("dark", place(new THREE.ConeGeometry(0.008, 0.03, 8), [0, 0.136, 0.078], { pitch: Math.PI / 2 })); b.add("flat", bbox([0, 0.082, -0.088], [0.034, 0.008, 0.075], 0.003, { pitch: 0.25, tint: mul(br, 0.8) })); b.meshes(mt, g);
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(), q = new Buckets(); q.add("flat", place(new THREE.SphereGeometry(1, 14, 8), [s * 0.045, 0, -0.012], { scale: [0.05, 0.007, 0.036], tint: mul(br, 0.85) })); q.meshes(mt, w); w.position.set(s * 0.03, 0.1, 0); g.add(w); return w; }); root.add(g); g.visible = false; g.scale.setScalar(1.1);
  return { g, set: (p: V3, yaw: number, flap: number | null) => { g.visible = true; g.position.set(...p); g.rotation.set(0, yaw, 0); wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (flap === null ? -1.25 : 0.2 + 0.8 * Math.sin(flap)))); } }; };
void c01;
