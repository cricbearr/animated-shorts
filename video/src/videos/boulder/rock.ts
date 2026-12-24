// The three big stones: the rock in two halves that fit each other (the crack is their common face), the ice that sits on that face, and the mayor's statue.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Buckets, bbox, lathe, place, prep, rod } from "../../shared/build/geo";
import { fbm, rng, vnoise } from "../../shared/render/noise";
import type { M } from "./mats";
import { CRACK, ROCK, STATUE, V3, c01, crackX, lp, openAt, sm } from "./story";

/** the uncut rock: a rounded block, chiselled flat in a few big planes, lumpy at arm's length, flat underneath */
const planes = (() => { const r = rng(19), l: { n: V3; d: number }[] = []; for (const [az, el, d] of [[20, 24, 0.9], [-38, 12, 0.93], [75, 20, 0.92], [118, 34, 0.9], [-95, 26, 0.93], [-140, 16, 0.92], [165, 30, 0.9], [-12, 62, 0.9], [60, 66, 0.92], [-120, 60, 0.9], [0, -8, 0.95], [-65, 46, 0.93], [40, 45, 0.9], [2, 30, 0.93], [-20, -2, 0.92], [35, 5, 0.9], [-60, 5, 0.9], [95, 5, 0.92], [-45, 72, 0.88], [140, 60, 0.9]]) { const a = ((az + 8 * (r() - 0.5)) * Math.PI) / 180, e = (el * Math.PI) / 180; l.push({ n: [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)], d }); } return l; })();
const shape = (x: number, y: number, z: number): V3 => { // a point of the unit sphere -> the rock's surface
  let p: V3 = [x, y, z]; const q = 1 / (Math.abs(x) ** 2.7 + Math.abs(y) ** 2.7 + Math.abs(z) ** 2.7) ** (1 / 2.7); p = p.map((v) => v * q) as V3;
  for (const c of planes) { const d = p[0] * c.n[0] + p[1] * c.n[1] + p[2] * c.n[2] - c.d; if (d > 0) p = p.map((v, i) => v - c.n[i] * d * 0.9) as V3; }
  const a = Math.atan2(z, x) / (2 * Math.PI) + 0.5, b = y * 0.5 + 0.5, seam = Math.abs(((a * 6) % 6) - 6) < 1e-9 ? 0 : 1, n = 0.15 * (fbm(a, b, 5, 4, 5, 4) - 0.5) + 0.05 * (vnoise(a, b, 9, 7, 3) - 0.5) + 0.04 * (vnoise(a, b, 18, 12, 8) - 0.5) * seam; const k = 1 + n;
  const Y = (p[1] * k + 1) * 0.5 * ROCK.h * 1.06 - 0.2; return [p[0] * k * ROCK.a * (Y < 0.5 ? 0.93 + 0.14 * c01(Y / 0.5) * 0.5 : 1), Math.max(-0.02, Y), p[2] * k * ROCK.c];
};
/** how far the rock's front face stands out (+z) at x, y: for the water, the ladder and the rope */
const front = new Map<string, number>();
export const rockZ = (x: number, y: number): number => { const k = `${x.toFixed(2)},${y.toFixed(2)}`, h = front.get(k); if (h !== undefined) return h; let best = 1.2, bd = 1e9; for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) { const a = (-0.5 + i / 59) * Math.PI * 0.98, e = (-0.5 + j / 59) * Math.PI * 0.98, p = shape(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = p[2]; } } front.set(k, best); return best; };

const half = (s: 1 | -1): { skin: THREE.BufferGeometry; face: THREE.BufferGeometry } => {
  const ico = new THREE.IcosahedronGeometry(1, 40), P = ico.attributes.position, skin: number[] = [], face: number[] = [], deep: number[] = [], cx = (p: V3) => crackX(p[1], p[2]);
  for (let t = 0; t < P.count; t += 3) { const q = [0, 1, 2].map((k) => shape(P.getX(t + k), P.getY(t + k), P.getZ(t + k))), out = q.map((p) => s * (p[0] - cx(p)) < 0), v = q.map((p, k) => (out[k] ? [cx(p), p[1], p[2]] : p) as V3); const F = out.every(Boolean); (F ? face : skin).push(...v.flat()); if (F) deep.push(...q.map((p) => Math.abs(p[0] - cx(p)))); }
  const mk = (a: number[], own: boolean) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); const p = g.attributes.position; // smooth normals inside each part, a hard edge between them
    const N = new Map<string, V3>(), key = (i: number) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`, nn = new Float32Array(a.length), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1).sub(A); C.fromBufferAttribute(p, i + 2).sub(A); B.cross(C); for (let k = 0; k < 3; k++) { const m = N.get(key(i + k)) ?? [0, 0, 0]; m[0] += B.x; m[1] += B.y; m[2] += B.z; N.set(key(i + k), m); } }
    for (let i = 0; i < p.count; i++) { const m = N.get(key(i))!, l = Math.hypot(...m) || 1; for (let k = 0; k < 3; k++) nn[i * 3 + k] = m[k] / l; } g.setAttribute("normal", new THREE.BufferAttribute(nn, 3));
    const q = prep(g), c = q.attributes.color as THREE.BufferAttribute; for (let i = 0; i < c.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.abs(x - crackX(y, z)); if (own) { const e = (0.92 + 0.14 * Math.sin(y * 5 + z * 3) * Math.sin(z * 4 - y)) * lp(0.16, 1, sm((deep[i] - 0.05) / 0.5)); c.setXYZ(i, e, e, e * 1.02); continue; }
      // the skin: dark where it meets the ground, moss on the shaded shoulders, dark damp line along the crack
      const low = 0.62 + 0.38 * sm(y / 0.7), moss = 0.55 * sm((Math.sin(x * 2.1 + 1) * Math.sin(z * 1.7 - 0.5) + 0.35 * Math.sin(y * 3 + x * 4) - 0.38) / 0.4) * sm((nn[i * 3 + 1] - 0.05) / 0.5), wet = 1 - 0.42 * Math.exp(-((d / 0.11) ** 2)) * (z > 0 || y > 2.6 ? 1 : 0.4), k = low * wet; c.setXYZ(i, k * lp(1, 0.72, moss), k * lp(1, 0.86, moss), k * lp(1, 0.42, moss)); }
    const P2 = q.attributes.position, U = q.attributes.uv; for (let i = 0; i < P2.count; i += 3) { let ax = 0, ay = 0, az = 0; for (let k = 0; k < 3; k++) { ax += nn[(i + k) * 3]; ay += nn[(i + k) * 3 + 1]; az += nn[(i + k) * 3 + 2]; } ax = Math.abs(ax); ay = Math.abs(ay) * 0.8; az = Math.abs(az); for (let k = 0; k < 3; k++) { const x = P2.getX(i + k), y = P2.getY(i + k), z = P2.getZ(i + k); if (ay > ax && ay > az) U.setXY(i + k, x, z); else if (ax > az) U.setXY(i + k, z, y); else U.setXY(i + k, x, y); } }
    return q; };
  return { skin: mk(skin, false), face: mk(face, true) };
};
/** the sheet of ice on a half's inner face: thick in the middle, thin and scalloped at the rim */
const iceSheet = (s: 1 | -1) => { const n = 34, pos: number[] = [], ix: number[] = [], at = (i: number, j: number): V3 => { const a = (i / n) * Math.PI * 2, r = j / 10, rim = 1 + 0.1 * Math.sin(a * 5 + s) + 0.06 * Math.sin(a * 11), y = 2.15 + 1.32 * r * rim * Math.sin(a), z = 0.05 + 1.12 * r * rim * Math.cos(a), t = 0.075 * (1 - r ** 3) + 0.02 * Math.sin(y * 9 + z * 7) * (1 - r) + 0.004; return [crackX(y, z) - s * t, y, z]; };
  for (let j = 0; j <= 10; j++) for (let i = 0; i < n; i++) pos.push(...at(i, j)); for (let j = 0; j < 10; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n; if (s > 0) ix.push(a, b, c, b, d, c); else ix.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
export class Rock {
  g = new THREE.Group(); halves: THREE.Group[] = []; ice: THREE.Mesh[] = []; /** the darkness in the crack: the common face, a little smaller */ core: THREE.Mesh;
  constructor(mt: M, root: THREE.Object3D) {
    for (const s of [-1, 1] as const) { const G = new THREE.Group(), h = half(s); for (const [k, g] of [["rock", h.skin], ["fresh", h.face]] as const) { const m = new THREE.Mesh(g, mt(k)); m.castShadow = m.receiveShadow = true; G.add(m); } const i = new THREE.Mesh(iceSheet(s), mt("ice")); i.receiveShadow = true; G.add(i); this.ice.push(i);
      // icicles along the lower rim of the ice
      const r = rng(40 + s), cones: THREE.BufferGeometry[] = []; for (let k = 0; k < 9; k++) { const z = -0.75 + 0.18 * k, y = 2.15 - 1.32 * Math.sqrt(Math.max(0, 1 - ((z - 0.05) / 1.15) ** 2)) + 0.1, L = 0.12 + 0.2 * r(); cones.push(place(new THREE.ConeGeometry(0.03 + 0.015 * r(), L, 7), [crackX(y, z) - s * 0.03, y - L / 2, z], { pitch: Math.PI })); } const c = new THREE.Mesh(mergeGeometries(cones, false)!, mt("ice")); G.add(c); this.ice.push(c); G.matrixAutoUpdate = false; this.halves.push(G); this.g.add(G); }
    { const g = half(1).face, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = lp(1.8, p.getY(i), 0.955), z = p.getZ(i) * 0.965; p.setXYZ(i, crackX(y, z), y, z); } const m = mt("dark").clone(); m.side = THREE.DoubleSide; this.core = new THREE.Mesh(g, m); this.g.add(this.core); }
    root.add(this.g);
  }
  show(f: number, spring: boolean) { const T = new THREE.Matrix4(), A = new THREE.Matrix4(), B = new THREE.Matrix4(); this.halves.forEach((G, i) => { const s = i ? 1 : -1, o = openAt(f, s), j = o.shake * Math.sin(f * 7.3 + i * 2), px = 1.28; T.makeTranslation(s * (px + o.dx) + j, 0.02 * Math.sin(Math.min(1, o.th) * 3), 0); A.makeRotationZ(-s * o.th); B.makeTranslation(-s * px, 0, 0); G.matrix.copy(T.multiply(A).multiply(B)); G.matrixWorldNeedsUpdate = true; }); for (const m of this.ice) m.visible = !spring && f >= CRACK.bang; this.core.visible = f < CRACK.fall; }
}

/** the statue: the mayor in stone, twice his size: a chest, a belly, one hand on the hip, a scroll held to the sky. Feet on a plinth 1.15 m high */
export const PLINTH = { h: 1.15, w: 1.56 };
export const buildStatue = (mt: M, root: THREE.Object3D) => {
  const g = new THREE.Group(), B = new Buckets(), y0 = PLINTH.h, add = (...q: THREE.BufferGeometry[]) => B.add("carved", ...q), ball = (c: V3, r: V3, o: { roll?: number; pitch?: number; tint?: number } = {}) => add(place(new THREE.SphereGeometry(1, 30, 20), c, { scale: r, ...o, metric: true })), limb = (a: V3, b: V3, r: number, r2 = r) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), c = new THREE.CylinderGeometry(r2, r, L, 18), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); c.applyQuaternion(q); add(place(c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { metric: true })); };
  const w = PLINTH.w; B.add("carved", bbox([0, 0.1, 0], [w + 0.34, 0.2, w + 0.34], 0.03, { tint: 0.86 }), bbox([0, 0.27, 0], [w + 0.16, 0.16, w + 0.16], 0.05, { tint: 0.95 }), bbox([0, 0.64, 0], [w, 0.72, w], 0.02, { tint: 0.92 }), bbox([0, 1.03, 0], [w + 0.14, 0.12, w + 0.14], 0.04), bbox([0, 1.12, 0], [w + 0.04, 0.08, w + 0.04], 0.02, { tint: 1.03 }));
  // shoes, legs, coat
  for (const s of [-1, 1]) { ball([s * 0.27, y0 + 0.09, 0.12], [0.17, 0.12, 0.3]); limb([s * 0.26, y0 + 0.1, 0.02], [s * 0.2, y0 + 0.95, 0], 0.115, 0.15); }
  add(place(lathe([[0, 0], [0.52, 0], [0.6, 0.04], [0.66, 0.3], [0.68, 0.55], [0.62, 0.85], [0.5, 1.08], [0.3, 1.2], [0, 1.24]], 40), [0, y0 + 0.86, 0], { scale: [1, 1, 0.82], metric: true })); // the coat with its belly
  add(place(new THREE.TorusGeometry(0.66, 0.075, 12, 44), [0, y0 + 1.36, 0], { pitch: Math.PI / 2, scale: [1.01, 0.9, 0.83], metric: true, tint: 0.88 })); for (let k = 0; k < 3; k++) ball([0, y0 + 1.55 + k * 0.17, 0.53 - 0.055 * k * (k + 0.6)], [0.04, 0.04, 0.03], { tint: 0.8 }); add(bbox([0.36, y0 + 1.12, 0.52], [0.16, 0.42, 0.05], 0.02, { roll: 0.12, tint: 0.88 }));
  // his right arm holds a scroll to the sky, his left fist is on his hip
  limb([-0.46, y0 + 1.86, 0], [-0.86, y0 + 2.2, 0.08], 0.12, 0.1); limb([-0.86, y0 + 2.2, 0.08], [-0.92, y0 + 2.72, 0.12], 0.1, 0.085); ball([-0.86, y0 + 2.2, 0.08], [0.115, 0.115, 0.115]); ball([-0.92, y0 + 2.78, 0.12], [0.13, 0.13, 0.13]); add(place(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 18), [-0.92, y0 + 2.83, 0.14], { roll: 1.2, metric: true, tint: 1.08 })); for (const s of [-1, 1]) ball([-0.92 + s * 0.29, y0 + 2.83 + s * 0.115 * -1, 0.14], [0.055, 0.085, 0.085], { tint: 0.9 });
  limb([0.46, y0 + 1.86, 0], [0.94, y0 + 1.5, 0.02], 0.12, 0.1); limb([0.94, y0 + 1.5, 0.02], [0.62, y0 + 1.2, 0.2], 0.1, 0.085); ball([0.94, y0 + 1.5, 0.02], [0.11, 0.11, 0.11]); ball([0.62, y0 + 1.2, 0.22], [0.13, 0.12, 0.12]);
  // the head: nose, eyes under proud lids, the moustache, the top hat
  const H: V3 = [0, y0 + 2.42, 0.02]; ball(H, [0.44, 0.47, 0.42]); ball([0, H[1] - 0.02, 0.45], [0.085, 0.075, 0.09]); for (const s of [-1, 1]) { ball([s * 0.16, H[1] + 0.09, 0.36], [0.085, 0.095, 0.06], { tint: 1.08 }); add(bbox([s * 0.16, H[1] + 0.15, 0.4], [0.2, 0.05, 0.07], 0.02, { roll: s * -0.12, tint: 0.82 })); ball([s * 0.15, H[1] - 0.14, 0.4], [0.19, 0.075, 0.075], { roll: s * -0.3, tint: 0.78 }); ball([s * 0.32, H[1] - 0.12, 0.34], [0.08, 0.05, 0.05], { roll: s * 0.7, tint: 0.78 }); ball([s * 0.44, H[1], 0.0], [0.05, 0.1, 0.08]); } add(bbox([0, H[1] - 0.27, 0.375], [0.16, 0.025, 0.03], 0.01, { tint: 0.6 }));
  add(place(lathe([[0, 0], [0.6, 0], [0.62, 0.03], [0.6, 0.06], [0.38, 0.07], [0.37, 0.12], [0.4, 0.74], [0.42, 0.78], [0, 0.78]], 40), [0, H[1] + 0.27, 0], { roll: -0.06, metric: true })); add(place(new THREE.CylinderGeometry(0.385, 0.38, 0.12, 40, 1, true), [0.01, H[1] + 0.42, 0], { roll: -0.06, metric: true, tint: 0.78 }));
  // and a thin crack in the front of the plinth
  const line: [number, number][] = [[0.18, 1.0], [0.13, 0.86], [0.2, 0.74], [0.12, 0.6], [0.17, 0.46], [0.13, 0.3]]; line.slice(1).forEach((b, i) => { const a = line[i]; B.add("dark", rod([a[0], a[1], w / 2 + 0.002], [b[0], b[1], w / 2 + 0.002], 0.011 - 0.0012 * i, 6)); });
  B.meshes(mt, g); g.position.set(...STATUE); root.add(g); return g;
};
export const STATUE_TOP = PLINTH.h + 2.42 + 0.27 + 0.8;
/** the height of the rock's top at x, z (its upper side) */
const tops = new Map<string, number>();
export const rockTop = (x: number, z: number): number => { const k = `${x.toFixed(2)},${z.toFixed(2)}`, h = tops.get(k); if (h !== undefined) return h; let best = 0, bd = 1e9; for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) { const u = -1 + (2 * i) / 89, v = -1 + (2 * j) / 89, q = u * u + v * v; if (q > 0.98) continue; const p = shape(u, Math.sqrt(1 - q), v), d = Math.hypot(p[0] - x, p[2] - z); if (d < bd) { bd = d; best = p[1]; } } tops.set(k, best); return best; };
