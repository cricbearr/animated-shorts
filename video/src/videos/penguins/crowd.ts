// Two hundred men from a dozen drawings: each drawing is made once per frame and shown many times, as instances of its card (and of the card that throws its shadow).
import * as THREE from "three";
import { LitCard } from "../../shared/actor/card";
import type { Pen } from "../../shared/actor/rig/toon";
import type { V3 } from "./story";

export class Crowd { private T: { card: LitCard; face: THREE.InstancedMesh; cast: THREE.InstancedMesh; n: number }[]; private o = new THREE.Object3D();
  constructor(root: THREE.Object3D, public size: number, private max = 40, k = 1.4) { const hidden = new THREE.Group(); hidden.visible = false; root.add(hidden);
    this.T = Array.from({ length: size }, () => { const card = new LitCard(hidden, k), mk = (m: THREE.Mesh) => { const x = new THREE.InstancedMesh(m.geometry, m.material, max); x.layers.mask = m.layers.mask; x.renderOrder = m.renderOrder; x.castShadow = m.castShadow; x.receiveShadow = m.receiveShadow; x.customDepthMaterial = m.customDepthMaterial; x.onBeforeRender = m.onBeforeRender; x.frustumCulled = false; x.count = 0; root.add(x); return x; }; return { card, face: mk(card.card), cast: mk(card.caster), n: 0 }; }); }
  begin() { for (const t of this.T) t.n = 0; }
  /** this frame's drawing for template i */
  draw(i: number, fn: (g: Pen) => void, cam: THREE.Camera, sun: V3) { this.T[i].card.draw(fn); this.T[i].card.place([0, 0, 0], cam, sun); }
  put(i: number, p: V3, cam: THREE.Camera, sun: V3, o: { sc?: number; mirror?: boolean; shadow?: boolean } = {}) { const t = this.T[i]; if (t.n >= this.max) return; const s = o.sc ?? 1; this.o.position.set(...p); this.o.scale.set(o.mirror ? -s : s, s, s); this.o.rotation.set(0, Math.atan2(cam.position.x - p[0], cam.position.z - p[2]), 0); this.o.updateMatrix(); t.face.setMatrixAt(t.n, this.o.matrix); if (o.shadow === false) this.o.scale.setScalar(1e-4); this.o.rotation.set(0, Math.atan2(sun[0], sun[2]), 0); this.o.updateMatrix(); t.cast.setMatrixAt(t.n++, this.o.matrix); }
  end() { for (const t of this.T) for (const m of [t.face, t.cast]) { m.count = t.n; m.visible = t.n > 0; m.instanceMatrix.needsUpdate = true; } }
}
