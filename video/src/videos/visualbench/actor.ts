// The carpenter: drawn every frame with the shared rig (shared/actor), shown as a camera-facing card.
// NEW look integration:
//   - the visible card is lit by the scene (cardlit.ts) and receives real shadows; its shadow lookup is pushed 0.4 m
//     toward the sun, so it is never shadowed by its own caster but still by walls, window bars, the bench
//   - a separate SHADOW CASTER: the same drawing on a plane turned to face the sun, invisible to the camera, so the
//     cast shadow is the full silhouette at any camera angle (a camera-facing card casts a sliver when the sun is side-on)
//   - a soft contact shadow under the feet (cards are not in the AO pass, which would halo them)
// OLD look: cardShade (current pipeline), the camera-facing card itself casts, painted contact + shadow blobs.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, Outfit, Expr } from "../../shared/actor/toon";
import { gait, idle, gestureK } from "../../shared/actor/acting";
import { cardShade, blobMaterial, CARD_K } from "./old/cardshade";
import { cardLit, CARD_LIT } from "./cardlit";
import { NOINK } from "./old/ink";
import { Look } from "./materials";
import * as S from "./story";

const SU = 0.00216; // 1000 design units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const K = 2; // canvas px per design unit (1200 x 2000: crisp in the medium shots at 1080 x 1920)

/** the carpenter: rolled sleeves, a leather work vest, a red cap that reads against cream walls and blue sky */
export const CARPENTER: Outfit = {
  build: "adult", skin: "#c99067", hat: "cap", cap: "#c7402f", hair: "#2a1d16",
  jacket: "#2f7f8f", vest: "#7a4e2c", sleeve: "short", buttons: "#e9e2d0", armInk: true,
  pants: "#3b4152", boots: "#5a3b2a",
};

const hammerK = (f: number) => {
  for (const s of S.STRIKES) {
    if (f >= s - 14 && f < s - 4) { const u = (f - (s - 14)) / 10; return 1 - u * u * (3 - 2 * u); }
    if (f >= s - 4 && f <= s) { const u = (f - (s - 4)) / 4; return u * u; }
  }
  return 1;
};

export class Carpenter {
  card: THREE.Mesh; caster: THREE.Mesh | null = null; contact: THREE.Mesh; shadowBlob: THREE.Mesh | null = null;
  private cv = document.createElement("canvas");
  private tex: THREE.CanvasTexture;
  private lastDir: [number, number] = [0.89, 0.45];
  private sunW = { value: new THREE.Vector3(...S.SUN) };
  constructor(public look: Look, parent: THREE.Object3D) {
    this.cv.width = 600 * K; this.cv.height = 1000 * K;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    if (look === "new") {
      const m = cardLit(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide }));
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        prev(sh, r);
        sh.uniforms.uSunW = this.sunW;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 uSunW;")
          .replace("#include <shadowmap_vertex>", "#ifdef USE_SHADOWMAP\nvec4 wpSaved = worldPosition; worldPosition.xyz += uSunW * 0.4;\n#endif\n#include <shadowmap_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition = wpSaved;\n#endif");
      };
      this.card = new THREE.Mesh(BODY, m);
      this.card.castShadow = false;
      this.caster = new THREE.Mesh(BODY, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0, side: THREE.DoubleSide }));
      this.caster.customDepthMaterial = depth; this.caster.castShadow = true; this.caster.layers.set(NOINK);
      this.caster.rotation.y = Math.atan2(S.SUN[0], S.SUN[2]);
      parent.add(this.caster);
      this.contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMaterial(radial(0.5)));
    } else {
      this.card = new THREE.Mesh(BODY, cardShade(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide })));
      this.card.customDepthMaterial = depth; this.card.castShadow = true;
      this.contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMaterial(canvasTex(128, 128, (p) => fxContact(p, "#5c5248"))));
      this.shadowBlob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMaterial(canvasTex(128, 256, (p) => fxShadow(p, "#6a6058"))));
      this.shadowBlob.rotation.x = -Math.PI / 2; this.shadowBlob.layers.set(NOINK); this.shadowBlob.renderOrder = 0.5;
      parent.add(this.shadowBlob);
    }
    this.card.receiveShadow = true; this.card.rotation.order = "YXZ"; this.card.renderOrder = 1; this.card.layers.set(NOINK);
    this.card.onBeforeRender = (r) => { const rt = r.getRenderTarget(); const px = (rt ? rt.height : r.domElement.height) / 1920; CARD_K.uPx.value = px; CARD_LIT.uPx.value = px; };
    this.contact.rotation.x = -Math.PI / 2; this.contact.layers.set(NOINK); this.contact.renderOrder = 0.5;
    parent.add(this.card, this.contact);
  }

  update(f: number, cam: THREE.PerspectiveCamera) {
    const shot = S.shotAt(f), p = S.charPos(f), t = f / S.FPS, id = idle(t, 31);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const sun = new THREE.Vector3(...S.SUN), light = Math.round(Math.atan2(-sun.y, sun.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(K, 0, 0, K, 0, 0);
    const pen = new Pen(g);
    let mirror = false;
    if (f < 375) {
      // inside: walks in toward us (front view, distance-locked steps), then works at the bench
      const w = S.WALK_IN, gt = gait(w.path, f, w.f0, w.f1);
      const expr: Expr = shot.id === 2 ? "stern" : "neutral";
      const working = f >= 165;
      bodyFront(pen, CARPENTER, {
        mode: f < w.f1 + 4 ? "march" : "stand", phase: gt.phase, amp: gt.amp, expr, blink: id.blink, breath: id.breath,
        tilt: id.tilt * 1.2, headTilt: id.headTilt * 1.5 + (shot.id === 2 ? -2 : 0), light, seed: 31,
        prop: working ? ["hammer", hammerK(f)] : null, look: shot.id === 2 ? -0.3 : 0,
      });
    } else {
      // outside: side view walk out of the door, across the yard, stop, point at the gate
      const w = S.WALK_OUT, gt = gait(w.path, f, w.f0, w.f1);
      if (gt.moving) this.lastDir = gt.dir;
      const dir = new THREE.Vector3(this.lastDir[0], 0, this.lastDir[1]);
      mirror = dir.dot(right) < 0;
      const pk = gestureK(f, S.POINT.f0, S.POINT.f1);
      bodySide(pen, CARPENTER, {
        mode: gt.mode, feet: gt.feet, expr: pk > 0.3 ? "grin" : "neutral", blink: id.blink, breath: id.breath, light: mirror ? Math.PI - light : light, seed: 31,
        gesture: pk > 0 ? { name: "point", k: pk } : undefined,
      });
    }
    this.tex.needsUpdate = true;
    // place the card at the feet, facing the camera
    const yaw = Math.atan2(cam.position.x - p[0], cam.position.z - p[2]);
    this.card.position.set(p[0], p[1], p[2]); this.card.rotation.set(0, yaw, 0); this.card.scale.set(mirror ? -1 : 1, 1, 1);
    if (this.caster) { this.caster.position.set(p[0], p[1], p[2]); this.caster.scale.set(mirror ? -1 : 1, 1, 1); }
    // on the cobbles the decal must clear the stone tops (~0.06 m); old look: wetphone's offsets
    const gy = f >= 375 ? 0.062 : 0.008;
    this.contact.position.set(p[0], p[1] + (this.look === "new" ? gy : f >= 375 ? 0.062 : 0.022), p[2]);
    this.contact.scale.set(this.look === "new" ? 0.62 : 0.52, this.look === "new" ? 0.4 : 0.4, 1);
    if (this.shadowBlob) {
      const sx = -sun.x, sz = -sun.z, l = Math.hypot(sx, sz);
      this.shadowBlob.position.set(p[0] + (sx / l) * 0.3, p[1] + (f >= 375 ? 0.06 : 0.018), p[2] + (sz / l) * 0.3);
      this.shadowBlob.rotation.set(-Math.PI / 2, 0, Math.atan2(sx, sz)); this.shadowBlob.scale.set(0.72, 0.9, 1);
    }
    // ambient and sun on the card, matched to where he stands (new look)
    if (this.look === "new") {
      const inside = f < 375;
      CARD_LIT.uAmb.value.setRGB(...(inside ? [0.66, 0.62, 0.56] : [0.6, 0.62, 0.66]) as [number, number, number]);
      CARD_LIT.uSun.value.setRGB(...(inside ? [0.62, 0.56, 0.46] : [0.6, 0.56, 0.48]) as [number, number, number]);
      CARD_LIT.uGround.value.setRGB(...(inside ? [0.62, 0.58, 0.52] : [0.62, 0.52, 0.4]) as [number, number, number]);
    }
    return { pos: p };
  }
}

const canvasTex = (w: number, h: number, draw: (p: Pen) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!; draw(new Pen(g)); // the fx blobs draw in their own 128 px canvas units
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
};
/** soft multiply blob for the new contact shadow: dark centre (strength k), smooth falloff to white */
const radial = (k: number) => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  const v = (a: number) => { const x = Math.round(255 * (1 - k * a)); return `rgb(${x},${x},${Math.round(x * 0.98)})`; };
  gr.addColorStop(0, v(1)); gr.addColorStop(0.35, v(0.75)); gr.addColorStop(0.7, v(0.25)); gr.addColorStop(1, "rgb(255,255,255)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
