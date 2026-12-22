// A sewn parachute: gores of real cloth with raised seams, a hem and a vent band, cords from every seam to a ring, and a sling round the
// load. One pattern serves both the limp cloth in somebody's hands and the canopy in the air, so it is the same object in both shots.
import * as THREE from "three";
import type { V3 } from "../../../shared/render/direct";
import { Sim } from "./sim";
import { clothMat, panelTexture } from "./mats";
import { CordSet } from "./cord";

export type Pattern = { r: number; N: number; S: number; rings: number[]; /** index of the ring that is doubled for a cut */ cut?: number; C: number; id: (c: number, j: number) => number; rest: (c: number, j: number) => V3 };
/** rings run from the vent (or the centre) to the hem, 0..1 along the gore. S = columns per gore */
export const pattern = (r: number, N: number, S: number, rings: number[], cut?: number): Pattern => { const C = N * S; return { r, N, S, rings, cut, C, id: (c, j) => j * C + ((c % C) + C) % C, rest: (c, j) => { const t = (rings[j] * Math.PI) / 2, a = (c / C) * Math.PI * 2; return [r * Math.sin(t) * Math.cos(a), -0.74 * r * (1 - Math.cos(t)), r * Math.sin(t) * Math.sin(a)]; } }; };
const D = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** adds the cloth to a sim. The gores are cut a little wider than the gap between the seams, which is what makes them puff and fold. until(c) = the frame column c of the cut ring is snipped */
export const sew = (s: Sim, p: Pattern, place: (rest: V3, c: number, j: number) => V3, o: { fuller?: number; mass?: number; until?: (c: number) => number } = {}) => {
  const base = s.n, J = p.rings.length, full = o.fuller ?? 1.1; for (let j = 0; j < J; j++) for (let c = 0; c < p.C; c++) s.node(place(p.rest(c, j), c, j), o.mass ?? 1);
  const I = (c: number, j: number) => base + p.id(c, j), seam = (c: number) => ((c % p.S) + p.S) % p.S === 0;
  for (let j = 0; j < J; j++) { const k = 1 + (full - 1) * Math.min(1, p.rings[j] * 2.2) * (j === J - 1 ? 0.55 : 1); for (let c = 0; c < p.C; c++) {
    s.link(I(c, j), I(c + 1, j), D(p.rest(c, j), p.rest(c + 1, j)) * k, { soft: 0.22 }); s.link(I(c, j), I(c + 2, j), D(p.rest(c, j), p.rest(c + 2, j)) * k, { k: 0.035 });
    if (j + 1 < J) { const doubled = p.cut === j; if (doubled) { s.link(I(c, j), I(c, j + 1), 0, { until: o.until?.(c) }); continue; } s.link(I(c, j), I(c, j + 1), D(p.rest(c, j), p.rest(c, j + 1)) * (seam(c) ? 0.985 : 1.015), { soft: 0.4 }); const d = D(p.rest(c, j), p.rest(c + 1, j + 1)) * (1 + (k - 1) * 0.5); s.link(I(c, j), I(c + 1, j + 1), d, { k: 0.25, soft: 0.25 }); s.link(I(c + 1, j), I(c, j + 1), d, { k: 0.25, soft: 0.25 }); if (j + 2 < J && p.cut !== j + 1) s.link(I(c, j), I(c, j + 2), D(p.rest(c, j), p.rest(c, j + 2)) * 1.0, { k: seam(c) ? 0.12 : 0.035 }); s.face(I(c, j), I(c + 1, j + 1), I(c, j + 1)); s.face(I(c, j), I(c + 1, j), I(c + 1, j + 1)); }
  } }
  return base;
};
/** draws the cloth: colour by gore, normals smooth over the seams, seam ribs, hem and vent band as thin rolled edges */
export class ClothMesh {
  mesh: THREE.Mesh; ribs: CordSet; private g = new THREE.BufferGeometry(); private map: number[] = []; private J: number; private nr: Float32Array; private lines: { ids: number[] }[] = [];
  constructor(root: THREE.Object3D, private p: Pattern, a: string, b: string, o: { glow?: number; rib?: number; edge?: string; hide?: (c: number, j: number) => boolean } = {}) {
    const { N, S, C, rings } = p, J = (this.J = rings.length), A = new THREE.Color(a), B = new THREE.Color(b), col: number[] = [], uv: number[] = [], ix: number[] = []; let q = 0;
    for (let n = 0; n < N; n++) { const c = n % 2 ? A : B; for (let s = 0; s <= S; s++) for (let j = 0; j < J; j++) { this.map.push(p.id(n * S + s, j)); col.push(c.r, c.g, c.b); uv.push(s / S, 1 - rings[j]); }
      for (let s = 0; s < S; s++) for (let j = 0; j < J - 1; j++) { if (p.cut === j || o.hide?.(n * S + s, j)) continue; const e = q + s * J + j, w = e + J; ix.push(e, w + 1, e + 1, e, w, w + 1); } q += (S + 1) * J; }
    this.g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.map.length * 3), 3)); this.g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(this.map.length * 3), 3)); this.g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); this.g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); this.g.setIndex(ix); this.nr = new Float32Array(C * J * 3);
    this.mesh = new THREE.Mesh(this.g, clothMat(panelTexture(), o.glow ?? 0.5)); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; root.add(this.mesh);
    const rb = o.rib ?? 0.0032, edge = o.edge ?? a, first = p.cut !== undefined ? p.cut + 1 : 0; // ribs start at the cut, so the vent looks sewn, not torn
    const R: { n: number; r: number; closed?: boolean; col: string }[] = []; for (let n = 0; n < N; n++) { const ids = Array.from({ length: J - first }, (_, j) => j + first).filter((j, k, l) => l.slice(0, k + 1).every((q) => !o.hide?.(n * S, q))).map((j) => p.id(n * S, j)); if (ids.length < 2) continue; this.lines.push({ ids }); R.push({ n: ids.length, r: rb * 0.8, col: edge }); }
    { const all = Array.from({ length: C }, (_, c) => c), hid = all.filter((c) => o.hide?.(c, J - 1)), open = (() => { let best = [0, 0], run = 0; for (let c = 0; c < 2 * C; c++) { run = hid.includes(c % C) ? 0 : run + 1; if (run > best[1]) best = [c - run + 1, Math.min(run, C)]; } return best; })(), ids = hid.length ? Array.from({ length: open[1] }, (_, k) => p.id(open[0] + k, J - 1)) : all.map((c) => p.id(c, J - 1)); this.lines.push({ ids }); R.push({ n: ids.length, r: rb * 1.25, closed: !hid.length, col: edge }); } if (p.cut === undefined) { this.lines.push({ ids: Array.from({ length: C }, (_, c) => p.id(c, 0)) }); R.push({ n: C, r: rb * 1.5, closed: true, col: edge }); }
    this.ribs = new CordSet(root, R, { twist: false, rough: 0.9 });
  }
  set visible(v: boolean) { this.mesh.visible = v; this.ribs.mesh.visible = v; }
  update(x: ArrayLike<number>, base = 0) {
    const { C } = this.p, J = this.J, nr = this.nr.fill(0), P = this.g.attributes.position.array as Float32Array, Nn = this.g.attributes.normal.array as Float32Array, b3 = base * 3;
    const tri = (a: number, b: number, c: number) => { const A = b3 + a * 3, B = b3 + b * 3, D2 = b3 + c * 3, ux = x[B] - x[A], uy = x[B + 1] - x[A + 1], uz = x[B + 2] - x[A + 2], wx = x[D2] - x[A], wy = x[D2 + 1] - x[A + 1], wz = x[D2 + 2] - x[A + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; for (const i of [a * 3, b * 3, c * 3]) { nr[i] += nx; nr[i + 1] += ny; nr[i + 2] += nz; } };
    for (let j = 0; j < J - 1; j++) { if (this.p.cut === j) continue; for (let c = 0; c < C; c++) { const a = this.p.id(c, j), b = this.p.id(c + 1, j + 1), d = this.p.id(c, j + 1), e = this.p.id(c + 1, j); tri(a, b, d); tri(a, e, b); } }
    if (this.p.cut !== undefined) { const j = this.p.cut; for (let c = 0; c < C; c++) { const a = this.p.id(c, j) * 3, b = this.p.id(c, j + 1) * 3, d = Math.hypot(x[b3 + a] - x[b3 + b], x[b3 + a + 1] - x[b3 + b + 1], x[b3 + a + 2] - x[b3 + b + 2]); if (d < 0.004) for (let k = 0; k < 3; k++) nr[a + k] = nr[b + k] = nr[a + k] + nr[b + k]; } }
    for (let i = 0; i < this.map.length; i++) { const s = this.map[i] * 3, l = Math.hypot(nr[s], nr[s + 1], nr[s + 2]) || 1; for (let k = 0; k < 3; k++) { P[i * 3 + k] = x[b3 + s + k]; Nn[i * 3 + k] = nr[s + k] / l; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
    this.lines.forEach((l, i) => this.ribs.set(i, l.ids.map((id) => { const s = b3 + id * 3; return [x[s], x[s + 1], x[s + 2]] as V3; }))); this.ribs.done();
  }
}
