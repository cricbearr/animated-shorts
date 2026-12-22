// Thin round cords along moving points: twisted twine for suspension lines, plain rolls for seams and hems. One mesh per set.
import * as THREE from "three";
import type { V3 } from "../../../shared/render/direct";
type Spec = { n: number; r: number; closed?: boolean; col: string };
export class CordSet {
  mesh: THREE.Mesh; private g = new THREE.BufferGeometry(); private off: number[] = []; private m: number[] = []; private D = 6;
  constructor(root: THREE.Object3D, private specs: Spec[], o: { twist?: boolean; rough?: number; div?: number } = {}) {
    const D = this.D, ix: number[] = [], col: number[] = []; let q = 0; const div = o.div ?? 2;
    specs.forEach((s) => { const m = s.closed ? s.n * div : (s.n - 1) * div + 1; this.off.push(q); this.m.push(m); const c = new THREE.Color(s.col); for (let i = 0; i <= (s.closed ? m : m - 1); i++) for (let k = 0; k < D; k++) { const t = o.twist ? ((k + i * 2) % 3 === 0 ? 0.62 : (k + i * 2) % 3 === 1 ? 1.06 : 0.9) : 1; col.push(c.r * t, c.g * t, c.b * t); } const rows = s.closed ? m : m - 1; for (let i = 0; i < rows; i++) for (let k = 0; k < D; k++) { const a = q + i * D + k, b = q + i * D + ((k + 1) % D); ix.push(a, b, a + D, b, b + D, a + D); } q += (rows + 1) * D; });
    this.g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(q * 3), 3)); this.g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(q * 3), 3)); this.g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); this.g.setIndex(ix);
    this.mesh = new THREE.Mesh(this.g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? 0.85, metalness: 0 })); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; root.add(this.mesh); this.div = div;
  }
  private div: number;
  set(i: number, pts: V3[]) {
    const s = this.specs[i], D = this.D, m = this.m[i], n = pts.length, P = this.g.attributes.position.array as Float32Array, N = this.g.attributes.normal.array as Float32Array, at = (k: number): V3 => (s.closed ? pts[((k % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, k))]);
    const pt = (j: number): V3 => { const u = j / this.div, k = Math.floor(u), t = u - k; if (!t) return at(k); const a = at(k - 1), b = at(k), c = at(k + 1), d = at(k + 2); return [0, 1, 2].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t)) as V3; };
    let ux = 0, uy = 0, uz = 1; for (let j = 0; j <= (s.closed ? m : m - 1); j++) { const c = pt(j), a = pt(s.closed ? j - 1 : Math.max(0, j - 1)), b = pt(s.closed ? j + 1 : Math.min(m - 1, j + 1)); let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; let d = ux * tx + uy * ty + uz * tz; if (Math.abs(d) > 0.98) { ux = ty; uy = tz; uz = tx; d = ux * tx + uy * ty + uz * tz; } ux -= tx * d; uy -= ty * d; uz -= tz * d; const q = Math.hypot(ux, uy, uz) || 1; ux /= q; uy /= q; uz /= q; const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux;
      for (let k = 0; k < D; k++) { const an = (k / D) * Math.PI * 2, cs = Math.cos(an), sn = Math.sin(an), o = (this.off[i] + j * D + k) * 3, nx = ux * cs + wx * sn, ny = uy * cs + wy * sn, nz = uz * cs + wz * sn; P[o] = c[0] + nx * s.r; P[o + 1] = c[1] + ny * s.r; P[o + 2] = c[2] + nz * s.r; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; } }
  }
  done() { this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
}
