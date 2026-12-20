// The carpenter: acting with the shared rig (shared/actor), shown through the shared LitCard (new look: scene-lit card,
// real full-silhouette cast shadow, two-layer contact shadow, hemisphere ambient, grounding) or the current pipeline's
// card (old look: cardShade + painted blobs). Same drawing, same timing in both.
import * as THREE from "three";
import { bodyFront, bodySide, Outfit, Expr, Pen } from "../../shared/actor/toon";
import { gait, idle, gestureK } from "../../shared/actor/acting";
import { LitCard } from "../../shared/actor/card";
import { setCardLight, CardLight } from "../../shared/actor/cardlit";
import { LegacyCard } from "./legacy";
import { Look } from "./mats";
import * as S from "./story";

/** rolled sleeves, a leather work vest, a red cap that reads against cream walls and blue sky */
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
  private lit: LitCard | null = null; private old: LegacyCard | null = null;
  private lastDir: [number, number] = [0.89, 0.45];
  constructor(public look: Look, parent: THREE.Object3D) {
    if (look === "new") this.lit = new LitCard(parent); else this.old = new LegacyCard(parent);
  }
  update(f: number, cam: THREE.PerspectiveCamera, sun: S.V3, light?: CardLight) {
    const shot = S.shotAt(f), p = S.charPos(f), t = f / S.FPS, id = idle(t, 31);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const sunV = new THREE.Vector3(...sun), canvasLight = Math.round(Math.atan2(-sunV.y, sunV.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    let mirror = false, walk = 0, draw: (pen: Pen) => void;
    if (f < 375) {
      const w = S.WALK_IN, gt = gait(w.path, f, w.f0, w.f1), expr: Expr = shot.id === 2 ? "stern" : "neutral";
      draw = (pen) => bodyFront(pen, CARPENTER, {
        mode: f < w.f1 + 4 ? "march" : "stand", phase: gt.phase, amp: gt.amp, expr, blink: id.blink, breath: id.breath,
        tilt: id.tilt * 1.2, headTilt: id.headTilt * 1.5 + (shot.id === 2 ? -2 : 0), light: canvasLight, seed: 31,
        prop: f >= 165 ? ["hammer", hammerK(f)] : null, look: shot.id === 2 ? -0.3 : 0,
      });
    } else {
      const w = S.WALK_OUT, gt = gait(w.path, f, w.f0, w.f1);
      if (gt.moving) this.lastDir = gt.dir;
      mirror = new THREE.Vector3(this.lastDir[0], 0, this.lastDir[1]).dot(right) < 0;
      walk = gt.amp;
      const pk = gestureK(f, S.POINT.f0, S.POINT.f1), l2 = mirror ? Math.PI - canvasLight : canvasLight;
      draw = (pen) => bodySide(pen, CARPENTER, { mode: gt.mode, feet: gt.feet, expr: pk > 0.3 ? "grin" : "neutral", blink: id.blink, breath: id.breath, light: l2, seed: 31, gesture: pk > 0 ? { name: "point", k: pk } : undefined });
    }
    const floorY = f < 375 ? 0.008 : 0.028; // decals clear the cobbles outside
    if (this.lit) { this.lit.draw(draw); this.lit.place(p, cam, sun, { mirror, floorY, walk }); if (light) setCardLight(light); }
    if (this.old) { this.old.draw(draw); this.old.place(p, cam, sun, { mirror, floorY: f < 375 ? 0 : 0.03 }); }
  }
}
