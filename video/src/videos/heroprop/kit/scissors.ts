// Tailor's shears that work: two forged halves that cross at a brass screw. Each half is a ground blade on one side of the screw and a
// painted loop on the other, so opening the loops opens the blades. Pivot at the origin, blades along +x, flat of the blade facing +z.
import * as THREE from "three";
import type { V3 } from "../../../shared/render/direct";
import { brass, enamel, inkMat, steel } from "./mats";

/** skins rings of points into one mesh; every strip between two rails keeps its own flat normal across, smooth along: crisp ground edges */
const loft = (rings: V3[][], tint: (rail: number) => number, cap = true) => {
  const m = rings[0].length, pos: number[] = [], col: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let k = 0; k < m; k++) { const b = pos.length / 3; rings.forEach((r, i) => { for (const q of [r[k], r[(k + 1) % m]]) { pos.push(...q); const t = tint(k); col.push(t, t, t); uv.push(q[0] * 9, q[1] * 9); } if (i) { const a = b + (i - 1) * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }); }
  if (cap) for (const e of [0, rings.length - 1]) { const b = pos.length / 3, r = rings[e]; r.forEach((q) => { pos.push(...q); col.push(0.9, 0.9, 0.9); uv.push(q[1] * 9, q[2] * 9); }); for (let k = 1; k + 1 < m; k++) if (e) ix.push(b, b + k + 1, b + k); else ix.push(b, b + k, b + k + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** a rod of oval section along a curve; r(u) = [across, through] */
type Path = { getPoint(u: number): THREE.Vector3; getTangent(u: number): THREE.Vector3 };
const sweep = (P: Path, n: number, r: (u: number) => [number, number], closed = false) => { // the curve lies in a plane of constant z
  const pos: number[] = [], ix: number[] = [], K = 14; for (let i = 0; i <= n; i++) { const u = i / n, p = P.getPoint(closed ? u % 1 : u), t = P.getTangent(closed ? u % 1 : u), [a, b] = r(u); for (let k = 0; k <= K; k++) { const w = (k / K) * Math.PI * 2; pos.push(p.x - t.y * a * Math.cos(w), p.y + t.x * a * Math.cos(w), p.z + b * Math.sin(w)); if (i && k) { const q = i * (K + 1) + k; ix.push(q - K - 2, q - 1, q - K - 1, q - K - 1, q - 1, q); } } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
export const LEN = { blade: 0.185, loop: 0.118 };   // metres: a big prop scissors, about two thirds of a head
export const LOOP: V3 = [-0.112, -0.037, 0];        // centre of the loop of the half whose blade is on top

export class Scissors {
  g = new THREE.Group(); halves: THREE.Group[]; open = 0; private under!: { at: THREE.BufferAttribute; full: Float32Array };
  constructor(root: THREE.Object3D, paint = "#20242c") {
    this.halves = [1, -1].map((s) => { // s = 1: blade above, loop below, in front of the other half
      const h = new THREE.Group(), T = 0.0052, z = (v: number) => s * v, add = (g: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; h.add(x); return x; };
      const rings: V3[][] = []; for (let i = 0; i <= 26; i++) { const u = i / 26, x = -0.03 + u * (LEN.blade + 0.03), t = Math.max(0, x / LEN.blade), e = -0.0035 + 0.0035 * t ** 6, back = x < 0 ? 0.0135 : lerp(0.0165, 0.0004, t ** 2.5) + 0.0035 * Math.sin(Math.PI * Math.min(1, t * 1.1)), th = T * (1 - 0.72 * t), gr = e + (back - e) * lerp(0.12, 0.46, smooth(t * 9)), y = (v: number) => s * v; rings.push([[x, y(e), 0], [x, y(e), z(lerp(T, 0.0004, smooth(t * 9)))], [x, y(gr), z(th)], [x, y(back - 0.0016), z(th * 0.94)], [x, y(back), z(th * 0.6)], [x, y(back), 0]]); }
      const body = loft(rings, (k) => (k === 1 ? 1.12 : k === 5 ? 0.7 : 0.84)); const sm = add(body, steel()); if (s < 0) { const at = body.attributes.position as THREE.BufferAttribute; this.under = { at, full: Float32Array.from(at.array) }; } (sm.material as THREE.Material).side = THREE.DoubleSide;
      // the shank bends down to the loop: one curve, thick where it meets the blade, painted from the collar on
      const [lx, ly] = LOOP, L = (a: number, r = 1): THREE.Vector3 => new THREE.Vector3(lx + 0.04 * r * Math.cos(a), s * (ly + 0.0285 * r * Math.sin(a)), z(T * 0.5)), join = L(0.62), P = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.022, s * 0.004, z(T * 0.5)), new THREE.Vector3(-0.042, s * 0.0005, z(T * 0.5)), new THREE.Vector3(-0.062, s * -0.009, z(T * 0.5)), join]);
      add(sweep(P, 20, (u) => [lerp(0.0105, 0.0078, u), lerp(0.0036, 0.0066, smooth(u * 2.2))]), enamel(paint)); add(sweep({ getPoint: (u) => L(u * Math.PI * 2), getTangent: (u) => { const a = u * Math.PI * 2; return new THREE.Vector3(-0.04 * Math.sin(a), s * 0.0285 * Math.cos(a), 0).normalize(); } }, 48, (u) => [0.0078 + 0.0022 * Math.max(0, -Math.sin(u * Math.PI * 2)), 0.0068], true), enamel(paint)); // the outer side of the loop is a little fatter, where the fingers push
      const collar = new THREE.TorusGeometry(0.0085, 0.0024, 8, 20); collar.scale(0.6, 1.25, 0.62); collar.rotateY(Math.PI / 2); collar.rotateZ(s * 0.12); collar.translate(-0.034, s * 0.003, z(T * 0.5)); add(collar, brass());
      this.g.add(h); return h; });
    const pin = (z: number, d: number) => { const head = new THREE.LatheGeometry([[0, 0.0032], [0.004, 0.003], [0.0074, 0.0018], [0.0086, 0], [0.0086, -0.0012]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 28); head.rotateX(Math.PI / 2 * d); head.translate(0, 0, z); const m = new THREE.Mesh(head, brass()); m.castShadow = true; this.g.add(m); }; pin(0.0056, 1); pin(-0.0056, -1);
    for (const d of [1, -1]) this.g.add(new THREE.Mesh(new THREE.BoxGeometry(0.0125, 0.0021, 0.0016).rotateZ(0.6 * d).translate(0, 0, 0.0086 * d), inkMat())); root.add(this.g);
  }
  /** a = angle of each blade from the middle line, radians */
  set(a: number) { this.open = a; this.halves[0].rotation.z = a; this.halves[1].rotation.z = -a; }
  /** the rear blade is under the cloth from `x` metres past the screw on: it ends there. Nothing given = the whole blade shows */
  dive(x = 1) { const { at, full } = this.under, a = at.array as Float32Array; for (let i = 0; i < full.length; i += 3) a[i] = Math.min(full[i], x); at.needsUpdate = true; }
  /** every point of the scissors in the parent's space (for lying them on something) */
  points(out: THREE.Vector3[] = []): THREE.Vector3[] { this.g.updateMatrixWorld(true); let n = 0; this.g.traverse((o) => { const p = (o as THREE.Mesh).geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i += 2) { const v = (out[n] ??= new THREE.Vector3()); n++; v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); } }); out.length = n; return out; }
  /** where the two edges cross right now (0 = at the screw, 1 = tips closed): the point that is cutting */
  cutAt(): number { return this.open <= 0 ? LEN.blade : Math.min(LEN.blade, 0.0035 / Math.tan(Math.max(0.001, this.open)) + 0.02); }
  /** centre of a loop in the scissors' own space: 0 = the lower one, 1 = the upper one */
  loop(i: 0 | 1): THREE.Vector3 { const s = i ? -1 : 1, v = new THREE.Vector3(LOOP[0], s * LOOP[1], 0), a = s * this.open; return new THREE.Vector3(v.x * Math.cos(a) - v.y * Math.sin(a), v.x * Math.sin(a) + v.y * Math.cos(a), 0); }
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** one snip per `n` frames: opens slowly, bites fast, rests a moment. Returns [blade angle, 0..1 how far the bite has gone, snip number] */
export const snip = (f: number, n = 17, wide = 0.27): [number, number, number] => { const i = Math.floor(f / n), u = f / n - i, open = u < 0.42 ? smooth(u / 0.42) : 1 - smooth((u - 0.46) / 0.3); return [0.03 + (wide - 0.03) * open, u < 0.46 ? 0 : smooth((u - 0.46) / 0.3), i]; };
