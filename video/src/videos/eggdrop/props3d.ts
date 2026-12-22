// EGGDROP moving props: cloth canopies that breathe, eggs that crack open, ribbons of wind, feathers and water.
import * as THREE from "three";
import { bbox, lathe, prep, rod } from "../../shared/build/geo";
import { OVERLAY } from "../../shared/render/layers";
import type { V3 } from "../../shared/render/direct";
type Mat = (k: string) => THREE.Material;
export const hash = (i: number, k = 0) => { let h = (i * 374761393 + k * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
const c01 = (x: number) => Math.max(0, Math.min(1, x)), lp = (a: number, b: number, k: number) => a + (b - a) * k;

/** a round canopy of N puffed gores in two colours; `hole` = the open part at the top, 0..1. Origin at its top */
export class Canopy {
  mesh: THREE.Mesh; private g = new THREE.BufferGeometry(); private S = 4; private M = 9; h: number;
  constructor(root: THREE.Object3D, mat: THREE.Material, public r: number, a: string, b: string, private hole = 0, private N = 16) {
    this.h = r * 0.74; const { S, M } = this, col: number[] = [], uv: number[] = [], ix: number[] = [], A = new THREE.Color(a), B = new THREE.Color(b), per = (S + 1) * (M + 1);
    for (let i = 0; i < N; i++) { const c = i % 2 ? A : B; for (let s = 0; s <= S; s++) for (let j = 0; j <= M; j++) { const k = s === 0 || s === S ? 0.8 : 1; col.push(c.r * k, c.g * k, c.b * k); uv.push((i + s / S) * 0.4 * r * (j / M), (j / M) * r * 1.4); } for (let s = 0; s < S; s++) for (let j = 0; j < M; j++) { const q = i * per + s * (M + 1) + j, w = q + M + 1; ix.push(q, w, q + 1, w, w + 1, q + 1); } }
    this.g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * per * 3), 3)); this.g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); this.g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); this.g.setIndex(ix);
    this.mesh = new THREE.Mesh(this.g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; root.add(this.mesh); this.shape(1, 0);
  }
  /** where a cord meets the hem (local), w = angle */
  rim(w: number, open: number): THREE.Vector3 { const k = lp(0.26, 1, open); return new THREE.Vector3(this.r * k * Math.cos(w), -this.h * lp(1.35, 1, open), this.r * k * Math.sin(w)); }
  /** open 0 (a limp bunch) .. 1 (full of wind); t in frames drives the flutter; flat 0..1 lets it collapse on the ground */
  shape(open: number, t: number, flat = 0) {
    const { S, M, N, r, h } = this, p = this.g.attributes.position as THREE.BufferAttribute, k = lp(0.26, 1, open), ky = lp(1.35, 1, open) * (1 - 0.93 * flat), wr = lp(0.06, 0.014, open) + 0.05 * flat; let n = 0;
    for (let i = 0; i < N; i++) for (let s = 0; s <= S; s++) for (let j = 0; j <= M; j++) { const v = j / M, th = (lp(this.hole, 1, v) * Math.PI) / 2, w = ((i + s / S) / N) * Math.PI * 2, b = Math.sin((Math.PI * s) / S), rr = r * k * Math.sin(th) * (1 + 0.055 * b * open) + r * wr * v * Math.sin(w * 7 + t * 0.21), y = -h * ky * (1 - Math.cos(th)) + 0.11 * r * b * v ** 7 * (1 - flat) + r * wr * v * v * Math.sin(w * 5 + t * 0.33 + v * 3) + 0.05 * r * flat * Math.sin(w * 3 + v * 9); p.setXYZ(n++, rr * Math.cos(w), y, rr * Math.sin(w)); }
    p.needsUpdate = true; this.g.computeVertexNormals();
  }
}

/** cords from the hem to the egg */
export class Cords {
  m: THREE.Mesh[]; private up = new THREE.Vector3(0, 1, 0);
  constructor(root: THREE.Object3D, mat: THREE.Material, n: number, r: number) { this.m = Array.from({ length: n }, () => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), mat); x.castShadow = true; root.add(x); return x; }); }
  tie(c: Canopy, open: number, to: V3, ph = 0.3) { c.mesh.updateMatrixWorld(); this.m.forEach((m, i) => { const a = c.rim((i / this.m.length) * Math.PI * 2 + ph, open).applyMatrix4(c.mesh.matrixWorld), d = new THREE.Vector3(...to).sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(this.up, d.normalize()); m.scale.set(1, l, 1); m.visible = true; }); }
  hide() { this.m.forEach((m) => (m.visible = false)); }
}

const ZIG = 14, eggP = (r: number, ph: number, w: number): V3 => { const y = Math.cos(ph) * r * 1.3, k = r * Math.sin(ph) * (1 - 0.13 * Math.cos(ph)); return [k * Math.cos(w), y, k * Math.sin(w)]; };
const seam = (w: number) => { const x = ((w / (Math.PI * 2)) * ZIG) % 1, tri = Math.abs(x - 0.5) * 2; return Math.PI * (0.42 + 0.05 * (tri - 0.5) + 0.012 * Math.sin(w * 3)); };
/** an egg made of two shells that meet along a zigzag; whole until the top is lifted */
export class Egg {
  g = new THREE.Group(); top: THREE.Mesh; bottom: THREE.Mesh; crack: THREE.Mesh; private full: number;
  constructor(root: THREE.Object3D, M: Mat, public r: number, lined = false) {
    const half = (up: boolean) => { const n = ZIG * 4, m = 12, pos: number[] = [], col: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const w = (i / n) * Math.PI * 2, s = seam(w), ph = up ? (s * j) / m : lp(s, Math.PI, j / m), sp = hash(i % n, j + (up ? 0 : 50)) > 0.93 ? 0.86 : 1; pos.push(...eggP(r, ph, w)); col.push(sp, sp * 0.97, sp * 0.93); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j, w = q + m + 1; ix.push(q, w, q + 1, w, w + 1, q + 1); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix);
      const nn: number[] = [], v = new THREE.Vector3(); for (let i = 0; i < pos.length; i += 3) { v.set(pos[i], pos[i + 1] / 1.69, pos[i + 2]).normalize(); nn.push(v.x, v.y, v.z); } g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); const x = new THREE.Mesh(g, M("shell")); x.castShadow = x.receiveShadow = true; return x; };
    this.top = half(true); this.bottom = half(false); const L: THREE.BufferGeometry[] = [], n = ZIG * 2; for (let i = 0; i < n; i++) { const a = ((i / n) * Math.PI * 2 + 1.1) % (Math.PI * 2), b = a + (Math.PI * 2) / n; L.push(rod(eggP(r * 1.004, seam(a), a), eggP(r * 1.004, seam(b), b), r * 0.022, 5)); }
    const cnt = L.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(cnt * 3), Nn = new Float32Array(cnt * 3); let o = 0; L.forEach((g) => { P.set(g.attributes.position.array as Float32Array, o * 3); Nn.set(g.attributes.normal.array as Float32Array, o * 3); o += g.attributes.position.count; }); const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(P, 3)); G.setAttribute("normal", new THREE.BufferAttribute(Nn, 3)); this.full = cnt; this.crack = new THREE.Mesh(G, M("crack")); this.crack.visible = false; this.g.add(this.top, this.bottom); if (lined) this.g.add(this.crack); root.add(this.g);
  }
  /** the crack runs round the shell, k 0..1 */
  split(k: number) { this.crack.visible = k > 0; this.crack.geometry.setDrawRange(0, Math.floor((this.full * k) / 6) * 6); }
}

/** soft white ribbons that follow a path: the wind, drawn only where the story needs to see it */
export class Wind {
  mesh: THREE.Mesh; private g = new THREE.BufferGeometry(); private k = 0; private SEG = 14;
  constructor(root: THREE.Object3D, private n: number) {
    const { SEG } = this, ix: number[] = []; for (let i = 0; i < n; i++) for (let j = 0; j < SEG; j++) { const q = (i * (SEG + 1) + j) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    this.g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * (SEG + 1) * 6), 3)); this.g.setAttribute("al", new THREE.BufferAttribute(new Float32Array(n * (SEG + 1) * 2), 1)); this.g.setIndex(ix);
    this.mesh = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "attribute float al; varying float vA; void main(){ vA = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(vec3(1.0, 1.0, 1.0), vA); }" }));
    this.mesh.frustumCulled = false; this.mesh.layers.set(OVERLAY); this.mesh.renderOrder = 2; root.add(this.mesh);
  }
  begin() { this.k = 0; (this.g.attributes.position.array as Float32Array).fill(0); (this.g.attributes.al.array as Float32Array).fill(0); }
  /** one ribbon along path(0..1), covering [u - len, u] */
  add(path: (u: number) => V3, u: number, len: number, width: number, alpha: number, eye: THREE.Vector3) {
    if (this.k >= this.n || alpha <= 0.01) return; const { SEG } = this, p = this.g.attributes.position as THREE.BufferAttribute, al = this.g.attributes.al as THREE.BufferAttribute, a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3();
    for (let j = 0; j <= SEG; j++) { const v = c01(u - len + (len * j) / SEG), e = Math.sin((Math.PI * j) / SEG), q = (this.k * (SEG + 1) + j) * 2; a.set(...path(v)); b.set(...path(Math.min(1, v + 0.01))); d.copy(b).sub(a); if (d.lengthSq() < 1e-10) { b.set(...path(v - 0.01)); d.copy(a).sub(b); } s.copy(eye).sub(a).cross(d).normalize().multiplyScalar(width * e * 0.5); p.setXYZ(q, a.x + s.x, a.y + s.y, a.z + s.z); p.setXYZ(q + 1, a.x - s.x, a.y - s.y, a.z - s.z); const fade = alpha * e * c01(v * 6) * c01((1 - v) * 4); al.setX(q, fade); al.setX(q + 1, fade); }
    this.k++; p.needsUpdate = al.needsUpdate = true;
  }
  end() { this.g.attributes.position.needsUpdate = this.g.attributes.al.needsUpdate = true; this.mesh.visible = this.k > 0; }
}

/** many small copies of one shape, placed each frame; unplaced ones are hidden */
export class Swarm {
  im: THREE.InstancedMesh; private o = new THREE.Object3D(); private k = 0;
  constructor(root: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, private n: number) { this.im = new THREE.InstancedMesh(g, m, n); this.im.frustumCulled = false; this.im.castShadow = true; this.im.count = 0; root.add(this.im); }
  begin() { this.k = 0; }
  put(p: V3, s: V3, rot: V3 = [0, 0, 0]) { if (this.k >= this.n) return; this.o.position.set(...p); this.o.rotation.set(...rot); this.o.scale.set(...s); this.o.updateMatrix(); this.im.setMatrixAt(this.k++, this.o.matrix); }
  end() { this.im.count = this.k; this.im.visible = this.k > 0; this.im.instanceMatrix.needsUpdate = true; }
}
export const featherGeo = () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.quadraticCurveTo(-0.1, 0.24, 0.5, 0.02); s.quadraticCurveTo(0, -0.2, -0.5, 0); const g = new THREE.ShapeGeometry(s, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * p.getX(i) ** 2); g.computeVertexNormals(); return g; };

/** a broken egg on the ground: wavy white, domed yolk, two bits of shell */
export const splatGroup = (M: Mat) => {
  const g = new THREE.Group(), add = (x: THREE.BufferGeometry, k: string) => { const m = new THREE.Mesh(x, M(k)); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const w = lathe([[0, 0.032], [0.2, 0.03], [0.42, 0.022], [0.5, 0.008], [0.505, 0]], 56), p = w.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 7) + 0.05 * Math.sin(a * 11 + 2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } w.computeVertexNormals(); add(w, "white");
  add(new THREE.SphereGeometry(0.17, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(0.04, 0.028, 0.02), "yolk"); return g;
};
/** paper wings folded from one sheet, a crease along each */
export const paperWings = (mat: THREE.Material) => { const pos: number[] = []; for (const s of [-1, 1]) { const A = [0, 0.04, 0.2], B = [0, 0.02, -0.2], C = [s * 0.95, 0.34, -0.1], D = [s * 0.55, 0.26, 0.26], E = [s * 0.45, 0.13, 0]; for (const t of [[A, D, E], [D, C, E], [C, B, E], [B, A, E]]) for (const v of t) pos.push(...v); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
export const pillowMesh = (M: Mat) => { const g = prep(new THREE.SphereGeometry(0.5, 28, 18), [0.33, 0.5, 0.78]), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, z = p.getZ(i) * 2, q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55, X = q(x), Z = q(z), corner = Math.abs(X * Z) ** 2; p.setXYZ(i, X * 0.36 * (1 + 0.12 * corner), p.getY(i) * 0.4 * (1 - 0.55 * corner), Z * 0.27 * (1 + 0.12 * corner)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, M("cloth")); m.castShadow = m.receiveShadow = true; return m; };
/** a cut slice of bread, crust round pale crumb */
export const sliceMesh = (M: Mat) => { const s = (k: number, d: number, col: V3) => { const h = new THREE.Shape(); h.moveTo(-0.1 * k, -0.09 * k); h.lineTo(0.1 * k, -0.09 * k); h.lineTo(0.1 * k, 0.02 * k); h.bezierCurveTo(0.16 * k, 0.12 * k, 0.05 * k, 0.12 * k, 0, 0.1 * k); h.bezierCurveTo(-0.05 * k, 0.12 * k, -0.16 * k, 0.12 * k, -0.1 * k, 0.02 * k); const g = new THREE.ExtrudeGeometry(h, { depth: d, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return prep(g, col); }, g = new THREE.Group(); for (const x of [s(1, 0.03, [0.52, 0.27, 0.1]), s(0.86, 0.038, [0.92, 0.78, 0.52])]) { const m = new THREE.Mesh(x, M("bread")); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };
void bbox;
