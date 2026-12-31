// The light of draft 2 (owner, 2026-12-31): the scenery is dark, he stands in a portrait light, and the two belong together.
//   portrait()  a second light on one card: a key from one side that falls off from the head to the feet, a coloured fill on the other side and a thin rim inside the ink
//   Glow        the same light in the air behind him: a soft patch of lit fog or water, so that his black arms always stand against something lighter
// The lamp itself is real (place.ts: the lantern, the lamps of the party) and lights the wood, the rock and the sea with a PointLight.
import * as THREE from "three";
import type { LitCard } from "../../shared/actor/card";
import { OVERLAY } from "../../shared/render/layers";
import type { V3 } from "./story";

export type Look2 = { key: V3; fill: V3; rim: V3; /** where the key comes from on the screen: x right, y up */ dir?: [number, number]; /** light that is left at the feet, 0..1 */ low?: number; /** the middle of the light on the card, v (0 soles, 1 top) */ v?: number };
const SHADE = /* glsl */ `
{
  float sg = sign( dFdx( vMapUv.x ) + 1e-7 );
  vec2 q = vec2( ( vMapUv.x - 0.5 ) * 0.6 * sg, vMapUv.y - uPv );
  float side2 = smoothstep( -0.13, 0.12, dot( q, uPdir ) );
  float fall = mix( uPlow, 1.0, 1.0 - smoothstep( 0.1, 0.62, length( q * vec2( 1.0, 0.86 ) ) ) );
  outgoingLight *= mix( uPfill, uPkey, side2 ) * fall;
  vec2 o2 = vec2( -uPdir.x * sg / 0.6, -uPdir.y ) * 0.021;
  float a1 = texture2D( map, vMapUv + o2 ).a, a2 = texture2D( map, vMapUv + o2 * 1.55 ).a, ink = smoothstep( 0.03, 0.16, max( alb.r, max( alb.g, alb.b ) ) );
  outgoingLight += uPrim * ink * ( 1.0 - smoothstep( 0.2, 0.8, min( a1, a2 ) ) ) * ( 1.0 - side2 ) * mix( 0.35, 1.0, fall );
}
#include <opaque_fragment>`;
/** gives a card its own light; call the returned function every frame */
export const portrait = (k: LitCard) => {
  const m = k.card.material as THREE.MeshLambertMaterial, U = { uPkey: { value: new THREE.Color(1, 1, 1) }, uPfill: { value: new THREE.Color(1, 1, 1) }, uPrim: { value: new THREE.Color(0, 0, 0) }, uPdir: { value: new THREE.Vector2(-0.7, 0.7) }, uPlow: { value: 1 }, uPv: { value: 0.72 } }, before = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, gl) => { before(sh, gl); Object.assign(sh.uniforms, U); sh.fragmentShader = "uniform vec3 uPkey, uPfill, uPrim; uniform vec2 uPdir; uniform float uPlow, uPv;\n" + sh.fragmentShader.replace("#include <opaque_fragment>", SHADE); }; m.customProgramCacheKey = () => key() + "portrait";
  return (o: Look2) => { U.uPkey.value.setRGB(...o.key); U.uPfill.value.setRGB(...o.fill); U.uPrim.value.setRGB(...o.rim); const d = o.dir ?? [-0.7, 0.7], l = Math.hypot(...d) || 1; U.uPdir.value.set(d[0] / l, d[1] / l); U.uPlow.value = o.low ?? 0.6; U.uPv.value = o.v ?? 0.72; };
};
const glowTex = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!, g = c.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [s, a] of [[0, 1], [0.2, 0.82], [0.45, 0.42], [0.7, 0.13], [1, 0]]) g.addColorStop(s, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
export class Glow { m: THREE.Mesh; constructor(root: THREE.Object3D, order = 2) { this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, fog: false })); this.m.name = "glow"; this.m.layers.set(OVERLAY); this.m.renderOrder = order; this.m.frustumCulled = false; this.m.visible = false; root.add(this.m); }
  set(cam: THREE.Camera, p: V3, w: number, h: number, col: string, k: number) { const a = this.m.material as THREE.MeshBasicMaterial; this.m.visible = k > 0.01; this.m.position.set(...p); this.m.quaternion.copy(cam.quaternion); this.m.scale.set(w, h, 1); a.color.set(col); a.opacity = k; }
  off() { this.m.visible = false; } }
