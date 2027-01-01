// Small things that fly (drops, crumbs, gold dust) and the fan of golden light behind a great idea.
import * as THREE from "three";
import { OVERLAY } from "../../shared/render/layers";
import { hash } from "../../shared/props/hash";
import type { V3 } from "./story";
/** small solid pieces: one mesh, a colour per piece */
export class Bits { lens: V3 | null = null; near = 0.7; private m: THREE.InstancedMesh; private n = 0; private o = new THREE.Object3D(); private c = new THREE.Color();
  constructor(root: THREE.Object3D, name: string, g: THREE.BufferGeometry, private max: number, mat: THREE.Material) { this.m = new THREE.InstancedMesh(g, mat, max); this.m.name = name; this.m.layers.set(OVERLAY); this.m.frustumCulled = false; root.add(this.m); this.m.setColorAt(0, new THREE.Color(1, 1, 1)); }
  begin() { this.n = 0; }
  put(p: V3, s: number | V3, col: string, r: V3 = [0, 0, 0]) { if (this.n >= this.max || (this.lens && Math.hypot(p[0] - this.lens[0], p[1] - this.lens[1], p[2] - this.lens[2]) < this.near)) return; this.o.position.set(...p); this.o.rotation.set(...r); if (typeof s === "number") this.o.scale.setScalar(s); else this.o.scale.set(...s); this.o.updateMatrix(); this.m.setMatrixAt(this.n, this.o.matrix); this.m.setColorAt(this.n++, this.c.set(col)); }
  /** thrown up from p at f0, gone when it is back on the floor */
  splash(f: number, f0: number, p: V3, o: { n: number; v: number; spread: number; size: number; seed?: number; dir?: V3; floor?: number; col?: string }) { const t = (f - f0) / 30; if (t < 0 || t > 1.4) return; const s = o.seed ?? 0; for (let i = 0; i < o.n; i++) { const a = hash(i, s + 1) * 6.283, k = 0.35 + 0.65 * hash(i, s + 2), v = o.v * (0.5 + 0.6 * hash(i, s + 3)), d = o.dir ?? [0, 0, 0], q: V3 = [p[0] + (Math.cos(a) * o.spread * k + d[0]) * t, p[1] + (v + d[1]) * t - 4.9 * t * t, p[2] + (Math.sin(a) * o.spread * k + d[2]) * t]; if (q[1] < (o.floor ?? 0)) continue; const z = o.size * (0.5 + 0.8 * hash(i, s + 4)); this.put(q, [z, z * 1.3, z], o.col ?? "#dcecf8"); } }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}
/** a fan of soft beams behind him, turning slowly */
export class Rays { m: THREE.Mesh; private u = { uT: { value: 0 }, uK: { value: 0 } };
  constructor(root: THREE.Object3D) { this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }",
    fragmentShader: "varying vec2 vUv; uniform float uT, uK; void main(){ vec2 q = vUv * 2.0 - 1.0; float r = length( q ), a = atan( q.y, q.x ); float b = smoothstep( 0.05, 0.75, 0.5 + 0.5 * sin( a * 9.0 + uT * 0.5 ) ) * 0.75 + 0.25 * ( 0.5 + 0.5 * sin( a * 23.0 - uT * 0.8 ) ); float k = uK * ( 0.34 * b * smoothstep( 1.0, 0.12, r ) + 0.9 * exp( - r * r * 9.0 ) ); gl_FragColor = vec4( vec3( 1.0, 0.72, 0.26 ) * k, 1.0 ); }" })); this.m.layers.set(OVERLAY); this.m.renderOrder = 0; this.m.frustumCulled = false; this.m.visible = false; root.add(this.m); }
  set(cam: THREE.Camera, p: V3, s: number, t: number, k: number) { this.m.visible = k > 0.01; this.m.position.set(...p); this.m.quaternion.copy(cam.quaternion); this.m.scale.setScalar(s); this.u.uT.value = t; this.u.uK.value = k; }
}
