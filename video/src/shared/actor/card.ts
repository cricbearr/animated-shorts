// LitCard: how a shared-rig character sits in the stylized 3D world (visual overhaul 2026-12-20).
//   card     the drawing on a camera-facing plane (soles at y = 0), lit by cardlit.ts, receives real shadows
//   caster   the same drawing on a plane turned to face the sun, invisible to the camera, castShadow: the cast shadow is
//            the full silhouette at any camera angle (a camera-facing card casts a sliver when the sun is side-on).
//            Double-sided on purpose: three draws one-sided materials' BACK faces into the shadow map.
//   contact  two multiply decals at the feet: a tight dark core (where the soles meet the floor) and a wide soft
//            occlusion pool (the body blocking sky light). Cards are not in the AO pass, so this is their AO.
// Usage per frame: card.draw((pen) => bodyFront(pen, outfit, {...})); card.place(pos, cam, { mirror, floorY }).
import * as THREE from "three";
import { Pen } from "./toon";
import { cardLit, CARD_LIT } from "./cardlit";
import { OVERLAY } from "../render/layers";

export const SU = 0.00216; // 1000 design units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();

const multiply = (map: THREE.Texture) => new THREE.MeshBasicMaterial({
  map, transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
});
/** radial multiply blob: centre darkness k, falloff profile p (higher = tighter core) */
export const radialBlob = (k: number, p = 1) => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!, img = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const d = Math.min(1, Math.hypot(x - 63.5, y - 63.5) / 63.5), a = Math.pow(1 - d * d * (3 - 2 * d), p), v = Math.round(255 * (1 - k * a)), i = (y * 128 + x) * 4;
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = Math.round(v * 0.985 + 3); img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const CORE = () => radialBlob(0.55, 2.2), POOL = () => radialBlob(0.28, 1);

export class LitCard {
  card: THREE.Mesh; caster: THREE.Mesh; core: THREE.Mesh; pool: THREE.Mesh;
  private cv = document.createElement("canvas");
  private tex: THREE.CanvasTexture;
  private sunW = { value: new THREE.Vector3(0, 1, 0) };
  /** k = canvas px per design unit (2 = crisp in medium shots at 1080 x 1920) */
  constructor(parent: THREE.Object3D, private k = 2) {
    this.cv.width = 600 * k; this.cv.height = 1000 * k;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    this.card = new THREE.Mesh(BODY, cardLit(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide }), this.sunW));
    this.card.castShadow = false; this.card.receiveShadow = true; this.card.renderOrder = 1; this.card.layers.set(OVERLAY);
    this.card.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_LIT.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.caster = new THREE.Mesh(BODY, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    this.caster.customDepthMaterial = depth; this.caster.castShadow = true; this.caster.layers.set(OVERLAY);
    const flat = (m: THREE.Material) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); x.rotation.x = -Math.PI / 2; x.layers.set(OVERLAY); x.renderOrder = 0.5; return x; };
    this.pool = flat(multiply(POOL())); this.core = flat(multiply(CORE()));
    parent.add(this.card, this.caster, this.pool, this.core);
  }
  /** clear the canvas and draw this frame's pose (design units, 600 x 1000, soles at y = 975) */
  draw(fn: (p: Pen) => void) {
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.k, 0, 0, this.k, 0, 0);
    fn(new Pen(g));
    this.tex.needsUpdate = true;
  }
  /** place at the feet, facing the camera. sun: world direction toward the sun. floorY: height of the decals (above
   *  bumpy ground such as cobbles). walk: 0..1 widens the contact along the card while walking (side view) */
  place(pos: [number, number, number], cam: THREE.Camera, sun: [number, number, number], o: { mirror?: boolean; floorY?: number; walk?: number; scale?: number } = {}) {
    const sc = o.scale ?? 1, m = o.mirror ? -1 : 1, yaw = Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]);
    this.sunW.value.set(...sun);
    this.card.position.set(...pos); this.card.rotation.set(0, yaw, 0); this.card.scale.set(m * sc, sc, sc);
    this.caster.position.set(...pos); this.caster.rotation.set(0, Math.atan2(sun[0], sun[2]), 0); this.caster.scale.set(m * sc, sc, sc);
    const fy = pos[1] + (o.floorY ?? 0.008), w = o.walk ?? 0;
    this.core.position.set(pos[0], fy + 0.001, pos[2]); this.core.rotation.set(-Math.PI / 2, 0, yaw); this.core.scale.set((0.34 + 0.22 * w) * sc, 0.2 * sc, 1);
    this.pool.position.set(pos[0], fy, pos[2]); this.pool.rotation.set(-Math.PI / 2, 0, yaw); this.pool.scale.set((0.9 + 0.2 * w) * sc, 0.62 * sc, 1);
  }
  set visible(v: boolean) { this.card.visible = this.caster.visible = this.core.visible = this.pool.visible = v; }
}
