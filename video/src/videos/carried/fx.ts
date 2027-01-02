// Dust and puffs (from the butter short, this short's own copy).
import * as THREE from "three";
import { OVERLAY } from "../../shared/render/layers";
import { hash } from "../../shared/props/hash";
import type { V3 } from "./story";

export class Dust { private m: THREE.InstancedMesh; private n = 0; private o = new THREE.Object3D();
  constructor(root: THREE.Object3D, private max = 150, sprite?: THREE.Texture, op = 0.62) { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d")!; const g = c.createRadialGradient(64, 60, 6, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(0.55, "rgba(255,255,255,0.42)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); const t = sprite ?? new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, depthWrite: false }), max); this.m.layers.set(OVERLAY); this.m.renderOrder = 3; this.m.frustumCulled = false; root.add(this.m); this.m.setColorAt(0, new THREE.Color(1, 1, 1)); }
  begin() { this.n = 0; }
  put(cam: THREE.Camera, p: V3, size: number, col: THREE.Color, turn = 0) { if (this.n >= this.max || size <= 0.01) return; this.o.position.set(...p); this.o.quaternion.copy(cam.quaternion); this.o.rotateZ(turn); this.o.scale.setScalar(size); this.o.updateMatrix(); this.m.setMatrixAt(this.n, this.o.matrix); this.m.setColorAt(this.n++, col); }
  /** a burst at frame f0 round p: n puffs that jump out, swell and thin away (they shrink at the end: one material, one strength) */
  burst(cam: THREE.Camera, f: number, f0: number, p: V3, o: { n: number; r: number; size: number; life: number; up?: number; col: THREE.Color; flat?: number; seed?: number }) { const t = f - f0; if (t < 0 || t > o.life) return; const s0 = o.seed ?? 0; for (let i = 0; i < o.n; i++) { const L = o.life * (0.6 + 0.4 * hash(i, s0 + 1)), u = t / L; if (u >= 1) continue; const a = hash(i, s0 + 2) * 6.28, d = o.r * (0.35 + 0.65 * hash(i, s0 + 3)) * (1 - (1 - u) ** 2.4), e = Math.sin(Math.PI * Math.min(1, u * 0.5 + 0.12)) * (1 - u ** 3); this.put(cam, [p[0] + Math.cos(a) * d, p[1] + 0.12 + (o.up ?? 0.5) * (0.4 + 0.8 * hash(i, s0 + 4)) * (1 - (1 - u) ** 2), p[2] + Math.sin(a) * d * (o.flat ?? 1)], o.size * (0.6 + 0.7 * hash(i, s0 + 5)) * e * (0.7 + 0.9 * u), o.col, a); } }
  end(k = 1) { this.m.count = this.n; this.m.visible = this.n > 0; (this.m.material as THREE.MeshBasicMaterial).color.setScalar(k); this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}
