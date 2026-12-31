// Small moving things: dust, steam and snow puffs, and pieces that are thrown and come to rest (from the sheep dam short, this short's own copy).
import * as THREE from "three";
import { prep, rock } from "../../shared/build/geo";
import { OVERLAY } from "../../shared/render/layers";
import { hash } from "../../shared/props/hash";
import type { M } from "./mats";
import type { V3 } from "./story";

export class Dust { private m: THREE.InstancedMesh; private n = 0; private o = new THREE.Object3D();
  constructor(root: THREE.Object3D, private max = 150, sprite?: THREE.Texture, op = 0.62) { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!; const g = c.createRadialGradient(64, 60, 6, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(0.55, "rgba(255,255,255,0.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); const t = sprite ?? new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false }), max); this.m.layers.set(OVERLAY); this.m.renderOrder = 3; this.m.frustumCulled = false; root.add(this.m); this.m.setColorAt(0, new THREE.Color(1, 1, 1)); }
  begin() { this.n = 0; }
  put(cam: THREE.Camera, p: V3, size: number, col: THREE.Color, turn = 0) { if (this.n >= this.max || size <= 0.01) return; this.o.position.set(...p); this.o.quaternion.copy(cam.quaternion); this.o.rotateZ(turn); this.o.scale.setScalar(size); this.o.updateMatrix(); this.m.setMatrixAt(this.n, this.o.matrix); this.m.setColorAt(this.n++, col); }
  /** a burst at frame f0 round p: n puffs that jump out, swell and thin away (they shrink at the end: one material, one strength) */
  burst(cam: THREE.Camera, f: number, f0: number, p: V3, o: { n: number; r: number; size: number; life: number; up?: number; col: THREE.Color; flat?: number; seed?: number }) { const t = f - f0; if (t < 0 || t > o.life) return; const s0 = o.seed ?? 0; for (let i = 0; i < o.n; i++) { const L = o.life * (0.6 + 0.4 * hash(i, s0 + 1)), u = t / L; if (u >= 1) continue; const a = hash(i, s0 + 2) * 6.28, d = o.r * (0.35 + 0.65 * hash(i, s0 + 3)) * (1 - (1 - u) ** 2.4), e = Math.sin(Math.PI * Math.min(1, u * 0.5 + 0.12)) * (1 - u ** 3); this.put(cam, [p[0] + Math.cos(a) * d, p[1] + 0.12 + (o.up ?? 0.5) * (0.4 + 0.8 * hash(i, s0 + 4)) * (1 - (1 - u) ** 2), p[2] + Math.sin(a) * d * (o.flat ?? 1)], o.size * (0.6 + 0.7 * hash(i, s0 + 5)) * e * (0.7 + 0.9 * u), o.col, a); } }
  end(k = 1) { this.m.count = this.n; this.m.visible = this.n > 0; (this.m.material as THREE.MeshBasicMaterial).color.setScalar(k); this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}
export class Bits { private m: THREE.InstancedMesh; private o = new THREE.Object3D(); private n = 0;
  constructor(root: THREE.Object3D, mt: M, key: string, private max: number, geo: THREE.BufferGeometry = prep(rock(7, 1, 0.3))) { this.m = new THREE.InstancedMesh(geo, mt(key), max); this.m.castShadow = true; this.m.frustumCulled = false; root.add(this.m); }
  begin() { this.n = 0; }
  put(p: V3, s: V3, r: V3) { if (this.n >= this.max) return; this.o.position.set(...p); this.o.rotation.set(...r); this.o.scale.set(...s); this.o.updateMatrix(); this.m.setMatrixAt(this.n++, this.o.matrix); }
  /** thrown out of p at frame f0, they fall, hop once and lie still */
  spray(f: number, f0: number, p: (i: number) => V3, o: { n: number; v: number; up: number; size: number; seed: number; until?: number; toward?: V3 }) { const t = (f - f0) / 30; if (t < 0 || f > (o.until ?? 1e9)) return; for (let i = 0; i < o.n; i++) { const a = hash(i, o.seed) * 6.28, q = p(i), v = o.v * (0.35 + 0.65 * hash(i, o.seed + 1)), w = o.up * (0.4 + 0.6 * hash(i, o.seed + 2)), g = 9.8, T = (w + Math.sqrt(w * w + 2 * g * Math.max(0.02, q[1] - 0.03))) / g, s = Math.min(t, T), d = Math.min(1, Math.max(0, t - T) * 5), T2 = o.toward ?? [0, 0, 0], sz = o.size * (0.4 + 0.9 * hash(i, o.seed + 3) ** 2); this.put([q[0] + (Math.cos(a) * v + T2[0]) * s + Math.cos(a) * 0.12 * d, Math.max(0.03, q[1] + w * s - 0.5 * g * s * s) + (t > T ? 0.07 * Math.sin(Math.PI * d) : 0), q[2] + (Math.sin(a) * v + T2[2]) * s + Math.sin(a) * 0.12 * d], [sz, sz * 0.7, sz * 0.85], [a + s * 9, a * 2, s * 7 * (hash(i, o.seed + 4) - 0.5) * 2]); } }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; }
}
