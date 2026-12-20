// The CURRENT pipeline's light and character card, kept only for the bench's old/new comparison (VisualBenchOld).
// Copied behaviour of every short's world.ts / cast.ts: the `day` preset's two-tone and card uniforms, fog 60 -> 1500 m,
// a hemisphere light, the sun for shadows only, a camera-facing card (cardShade) that casts its own shadow, and the
// painted contact + shadow blobs (fxContact / fxShadow) at wetphone's offsets.
import * as THREE from "three";
import { TONE, CHAR, untone } from "./old/shade";
import { LIGHTS, LOOK } from "./old/lights";
import { cardShade, blobMaterial, CARD_K } from "./old/cardshade";
import { NOINK } from "./old/ink";
import { Pen, fxShadow, fxContact } from "../../shared/actor/toon";
import { skyMaterial, PRESETS, V3 } from "../../shared/render/lighting";

export class LegacyLight {
  sun = new THREE.DirectionalLight("#fff1dc", 3);
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0);
  sky: THREE.Mesh; skyMat: THREE.ShaderMaterial;
  fog = new THREE.Fog("#ffffff", 60, 1500);
  constructor(root: THREE.Object3D, private sunDir: V3) {
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.skyMat = skyMaterial(PRESETS.day, sunDir); // the sky is shared by both looks (not part of the comparison)
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    root.add(this.sun, this.sun.target, this.hemi, this.sky);
  }
  apply(scene: THREE.Scene, cam: THREE.Camera, shadow: { c: V3; r: number }) {
    const Lp = LIGHTS.day, K = LOOK.day, v = this.sunDir, s = shadow;
    this.sky.position.copy(cam.position);
    this.sun.position.set(s.c[0] + v[0] * 40, s.c[1] + v[1] * 40, s.c[2] + v[2] * 40); this.sun.target.position.set(...s.c); this.sun.target.updateMatrixWorld();
    const sc = this.sun.shadow.camera; sc.left = -s.r; sc.right = s.r; sc.top = s.r; sc.bottom = -s.r; sc.near = 5; sc.far = 90; sc.updateProjectionMatrix();
    TONE.uLitCol.value.set(...Lp.lit); TONE.uShadeCol.value.set(...Lp.shade); TONE.uShadeLift.value.set(...Lp.lift);
    TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad;
    CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
    this.sun.intensity = Lp.sunI; this.sun.color.set(Lp.sunCol);
    this.sun.shadow.bias = Lp.bias; this.sun.shadow.normalBias = Lp.normalBias * (s.r / 12);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    scene.environment = null;
    untone(Lp.fog, this.fog.color); this.fog.near = Lp.fogNear; this.fog.far = Lp.fogFar;
    scene.fog = this.fog; scene.background = null;
  }
}

const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const blobTex = (w: number, h: number, draw: (p: Pen) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(new Pen(c.getContext("2d")!)); // fx blobs draw in their own px
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
};
export class LegacyCard {
  card: THREE.Mesh; contact: THREE.Mesh; shadowBlob: THREE.Mesh;
  private cv = document.createElement("canvas"); private tex: THREE.CanvasTexture;
  constructor(parent: THREE.Object3D, private k = 2) {
    this.cv.width = 600 * k; this.cv.height = 1000 * k;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.card = new THREE.Mesh(BODY, cardShade(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide })));
    this.card.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    this.card.castShadow = true; this.card.receiveShadow = true; this.card.renderOrder = 1; this.card.layers.set(NOINK);
    this.card.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    const flat = (t: THREE.Texture) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMaterial(t)); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); m.renderOrder = 0.5; return m; };
    this.contact = flat(blobTex(128, 128, (p) => fxContact(p, "#5c5248"))); this.shadowBlob = flat(blobTex(128, 256, (p) => fxShadow(p, "#6a6058")));
    parent.add(this.card, this.contact, this.shadowBlob);
  }
  draw(fn: (p: Pen) => void) { const g = this.cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.k, 0, 0, this.k, 0, 0); fn(new Pen(g)); this.tex.needsUpdate = true; }
  place(p: V3, cam: THREE.Camera, sun: V3, o: { mirror?: boolean; floorY?: number } = {}) {
    const yaw = Math.atan2(cam.position.x - p[0], cam.position.z - p[2]), fy = o.floorY ?? 0;
    this.card.position.set(...p); this.card.rotation.set(0, yaw, 0); this.card.scale.set(o.mirror ? -1 : 1, 1, 1);
    this.contact.position.set(p[0], p[1] + fy + 0.022, p[2]); this.contact.scale.set(0.52, 0.4, 1);
    const sx = -sun[0], sz = -sun[2], l = Math.hypot(sx, sz);
    this.shadowBlob.position.set(p[0] + (sx / l) * 0.3, p[1] + fy + 0.018, p[2] + (sz / l) * 0.3);
    this.shadowBlob.rotation.set(-Math.PI / 2, 0, Math.atan2(sx, sz)); this.shadowBlob.scale.set(0.72, 0.9, 1);
  }
}
