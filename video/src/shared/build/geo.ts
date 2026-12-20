// Shared geometry kit for the stylized renderer (from the VisualBench, 2026-12-20).
// - Everything static is built in WORLD coordinates and merged per material (one draw call per material).
// - UVs are metric (box-projected from world position by the face's dominant axis), so every surface has the same
//   texel density and textures run continuously across pieces; `uvOff` shifts a piece's UVs so neighbours differ.
// - Per-piece tone variation goes into vertex colours (multiplies the albedo map in both looks).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];

/** keep only position / normal / uv / color, non-indexed, so any two pieces can be merged */
export const prep = (g: THREE.BufferGeometry, tint: number | V3 = 1): THREE.BufferGeometry => {
  let n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k);
  if (!n.attributes.normal) n.computeVertexNormals();
  if (!n.attributes.uv) n.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
  const c = typeof tint === "number" ? [tint, tint, tint] : tint, cnt = n.attributes.position.count, col = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) { col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; }
  n.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return n;
};

/** metric box-projected UVs from world position; `off` shifts them (per piece variety), `rot` swaps u/v (grain direction) */
export const worldUV = (g: THREE.BufferGeometry, off: [number, number] = [0, 0], rot = false) => {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u: number, v: number;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    if (rot) [u, v] = [v, u];
    uv.setXY(i, u + off[0], v + off[1]);
  }
  uv.needsUpdate = true;
  return g;
};

/** bevelled box centred at c (world), size s, edge radius r; optional yaw (rad) about its centre */
export const bbox = (c: V3, s: V3, r = 0.01, o: { tint?: number | V3; off?: [number, number]; rot?: boolean; yaw?: number; pitch?: number; roll?: number; seg?: number } = {}) => {
  const rr = Math.min(r, s[0] / 2.01, s[1] / 2.01, s[2] / 2.01);
  const g = prep(rr > 0.001 ? new RoundedBoxGeometry(s[0], s[1], s[2], o.seg ?? 2, rr) : new THREE.BoxGeometry(s[0], s[1], s[2]), o.tint ?? 1);
  if (o.pitch) g.rotateX(o.pitch);
  if (o.roll) g.rotateZ(o.roll);
  if (o.yaw) g.rotateY(o.yaw);
  g.translate(c[0], c[1], c[2]);
  return worldUV(g, o.off, o.rot);
};

/** any geometry placed at c (world) with optional rotation; keeps its own UVs unless metric = true */
export const place = (g0: THREE.BufferGeometry, c: V3, o: { tint?: number | V3; yaw?: number; pitch?: number; roll?: number; scale?: V3; metric?: boolean; off?: [number, number] } = {}) => {
  const g = prep(g0, o.tint ?? 1);
  if (o.scale) g.scale(...o.scale);
  if (o.pitch) g.rotateX(o.pitch);
  if (o.roll) g.rotateZ(o.roll);
  if (o.yaw) g.rotateY(o.yaw);
  g.translate(c[0], c[1], c[2]);
  return o.metric ? worldUV(g, o.off) : g;
};

/** a lathe (profile [radius, y] pairs) with UVs u = around, v = metres up */
export const lathe = (prof: [number, number][], seg = 32, uScale = 1) => {
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uScale, p.getY(i));
  return g;
};

/** a thin cylinder between two points (rods, legs, spokes, cords) */
export const rod = (a: V3, b: V3, r: number, seg = 10, tint: number | V3 = 1) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const g = prep(new THREE.CylinderGeometry(r, r, L, seg, 1), tint);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  g.applyQuaternion(q); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.3, uv.getY(i) * L);
  return g;
};

/** merge buckets: add(materialKey, geometry ...), then meshes(matFor) builds one shadowed mesh per material */
export class Buckets {
  private b = new Map<string, THREE.BufferGeometry[]>();
  add(key: string, ...gs: THREE.BufferGeometry[]) { const l = this.b.get(key) ?? []; l.push(...gs); this.b.set(key, l); }
  meshes(matFor: (key: string) => THREE.Material, parent: THREE.Object3D, o: { cast?: (k: string) => boolean } = {}) {
    for (const [k, gs] of this.b) {
      const g = mergeGeometries(gs, false);
      if (!g) throw new Error("merge failed: " + k);
      const m = new THREE.Mesh(g, matFor(k));
      m.castShadow = o.cast ? o.cast(k) : true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = k;
      parent.add(m);
    }
    this.b.clear();
  }
}

/** a cloth panel hanging from y0 down by h, width w along the wall tangent, gathered into folds; returns world geometry */
export const curtain = (c: V3, w: number, h: number, folds: number, along: "x" | "z", tie = 0.55, seed = 1) => {
  const g = new THREE.PlaneGeometry(w, h, 48, 40);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), down = (h / 2 - y) / h; // 0 at the rod, 1 at the hem
    const pinch = 1 - 0.55 * Math.exp(-((down - tie) ** 2) / 0.012);   // tie-back waist
    const xs = x * pinch + 0.05 * Math.sin(seed + down * 3) * down;
    const depth = 0.07 * Math.sin((x / w) * folds * Math.PI * 2 + seed) * (0.6 + 0.4 * down) * (1.2 - 0.5 * (1 - pinch));
    p.setXYZ(i, xs, y, depth);
  }
  g.computeVertexNormals();
  if (along === "z") g.rotateY(Math.PI / 2);
  g.translate(c[0], c[1] - h / 2, c[2]);
  return g;
};

/** jittered, smoothed rock (unit size, flattened by the caller's scale) for cobbles and wall stones */
export const rock = (seed: number, detail = 1, amp = 0.18) => {
  const g = new THREE.IcosahedronGeometry(0.5, detail);
  const p = g.attributes.position, h = (x: number, y: number, z: number) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 4.1) * 43758.5453; return v - Math.floor(v); };
  const key = (x: number, y: number, z: number) => `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`, seen = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = key(x, y, z);
    let s = seen.get(k);
    if (s === undefined) { s = 1 + amp * (h(x, y, z) - 0.5) * 2; seen.set(k, s); }
    p.setXYZ(i, x * s, y * s * (y < 0 ? 0.6 : 1), z * s); // flatter underside
  }
  const m = mergeVertices(g);
  m.computeVertexNormals();
  return m;
};

/** instanced pieces with per-instance colour; transforms from a callback */
export const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number, set: (i: number, o: THREE.Object3D, c: THREE.Color) => boolean) => {
  const im = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(), c = new THREE.Color();
  let k = 0;
  for (let i = 0; i < n; i++) {
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); c.setRGB(1, 1, 1);
    if (!set(i, o, c)) continue;
    o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, c); k++;
  }
  im.count = k; im.castShadow = true; im.receiveShadow = true;
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  return im;
};
