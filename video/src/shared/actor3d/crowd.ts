// A real 3D crowd for the distance: one light puppet per person type and face, frozen into a single mesh and shown many times. They turn, hop and sway as a whole.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Build3, Pose3, Puppet } from "./puppet";
import type { V3 } from "./mesh";

/** everything visible of a puppet as one geometry with its colours in the vertices */
export const freeze = (P: Puppet): THREE.BufferGeometry => { P.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(P.root.parent!.matrixWorld).invert(), out: THREE.BufferGeometry[] = [], M = new THREE.Matrix4(); P.root.traverseVisible((o) => { const m = o as THREE.InstancedMesh; if (!m.isMesh || m.name === "a3line") return; const g0 = m.geometry, mat = m.material as THREE.MeshStandardMaterial, n = m.isInstancedMesh ? m.count : 1; for (let k = 0; k < n; k++) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()) as THREE.BufferGeometry; M.multiplyMatrices(inv, m.matrixWorld); if (m.isInstancedMesh) { const I = new THREE.Matrix4(); m.getMatrixAt(k, I); M.multiply(I); } g.applyMatrix4(M); for (const a of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(a)) g.deleteAttribute(a); const c = g.attributes.color as THREE.BufferAttribute, lum = mat.metalness > 0.5 ? 0.9 : 1; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * mat.color.r * lum, c.getY(i) * mat.color.g * lum, c.getZ(i) * mat.color.b * lum); out.push(g); } }); return mergeGeometries(out, false)!; };
const MAT = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, envMapIntensity: 0.9 }); m.name = "a3crowd"; return m; };
export class Crowd3 { private T: { m: THREE.InstancedMesh; n: number }[][]; private o = new THREE.Object3D();
  /** poses: one frozen pose per face or posture; they are drawn by put(type, pose, ...) */
  constructor(root: THREE.Object3D, builds: Build3[], poses: Pose3[], max = 14) { const mat = MAT(), hold = new THREE.Group(); this.T = builds.map((b) => { const P = new Puppet(hold, { ...b, low: true }), r = poses.map((p, i) => { P.set(() => p, 7 * i); const g = freeze(P), m = new THREE.InstancedMesh(g, mat, max); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.name = "a3crowd"; root.add(m); return { m, n: 0 }; }); P.dispose(); return r; }); }
  begin() { for (const t of this.T) for (const x of t) x.n = 0; }
  put(type: number, pose: number, p: V3, yaw: number, o: { sc?: number; lean?: number; roll?: number } = {}) { const t = this.T[type % this.T.length][pose]; if (t.n >= t.m.instanceMatrix.count) return; this.o.position.set(...p); this.o.rotation.set(o.lean ?? 0, yaw, o.roll ?? 0, "YXZ"); this.o.scale.setScalar(o.sc ?? 1); this.o.updateMatrix(); t.m.setMatrixAt(t.n++, this.o.matrix); }
  end() { for (const t of this.T) for (const x of t) { x.m.count = x.n; x.m.visible = x.n > 0; x.m.instanceMatrix.needsUpdate = true; } }
}
