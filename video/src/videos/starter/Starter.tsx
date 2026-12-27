// STARTER short: the shared stylized renderer end to end (copy this folder for a new short; README.md has the steps).
//   world   scene.ts (shared/build builders + shared/render/material PBR)       light  StageLight + a preset per shot
//   actor   shared rig drawing (shared/actor/rig/toon + acting) on a LitCard       post   Stage (AO, lens blur, bloom, grade)
//   words   <Captions> over the picture (captions.ts from make_captions.py)    sound  muxed with ffmpeg after the render
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { Stage, StageWorld, useOnce } from "../../shared/render/Stage";
import { StageLight, PRESETS, ShotLight, roomLight } from "../../shared/render/lighting";
import { LitCard } from "../../shared/actor/card";
import { setCardLight } from "../../shared/actor/cardlit";
import { bodyFront, LOOK, Outfit } from "../../shared/actor/rig/toon";
import { gait, idle, gestureK } from "../../shared/actor/acting";
import { Captions } from "../../shared/Captions";
import { WORDS } from "./captions";
import { paintAll } from "./mats";
import { buildScene } from "./scene";
import { TOTAL, FPS, SHOTS, shotAt, camAt, dofAt, charPos, WALK, GESTURE, GESTURE2, SUN, ROOM, WIN, DOOR, V3 } from "./story";

export const STARTER_FRAMES = TOTAL;

/** one outfit per character: colours that read against this set's walls (new characters every short). LOOK = black arms and hands + the rim highlight,
 *  on every character of this channel */
const HERO: Outfit = {
  ...LOOK,
  build: "adult", skin: "#c99067", hat: "cap", cap: "#d8a12c", hair: "#2a1d16",
  jacket: "#6a3f8f", buttons: "#e9e2d0", pants: "#3b4152", boots: "#5a3b2a",
};

/** the room as light sees it (the "sunlit" indoor preset: a window and an open door, a sun patch on the floor) */
const INTERIORS = [roomLight("sunlit", ROOM, [
  { wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1, kind: "window" },
  { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door" },
], { patches: [{ c: [-1.0, 0, -1.05], w: 1.7, d: 1.3, yaw: 0.35 }], bounceAt: [-1.0, 0.35, -1.1] })];

/** per shot: the shadow frustum (centre, half size in metres) around what that camera sees */
const SHOT_LIGHT: Record<number, ShotLight> = {
  1: { place: 0, shadow: { c: [0, 1.4, -2], r: 5.2 } },
  2: { place: 0, shadow: { c: [-1.2, 1.2, -2.2], r: 3.2 } },
};

const starterWorld = (): StageWorld => {
  const root = new THREE.Group();
  root.add(buildScene(paintAll()));
  // one StageLight per preset the short uses (the PMREMs are built in prepare)
  const lights = new Map(Array.from(new Set(SHOTS.map((s) => s.preset))).map((p) => [p, new StageLight(root, PRESETS[p], SUN, INTERIORS)]));
  lights.forEach((l, p) => { if (p !== SHOTS[0].preset) l.sun.visible = l.sky.visible = false; });
  const card = new LitCard(root);
  return {
    root,
    prepare: (gl) => lights.forEach((l) => l.prepare(gl)),
    frame: (f, cam, scene) => {
      const s = shotAt(f), c = camAt(s.id, f), light = lights.get(s.preset)!;
      lights.forEach((l) => { const on = l === light; l.sun.visible = l.sky.visible = on; l.bounce.visible = on; });
      cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
      cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const cl = light.apply(scene, cam, SHOT_LIGHT[s.id]);
      // the character: walk cycle locked to distance, layered idle, a hand gesture on the quoted line (RETENTION.md 4d)
      const t = f / FPS, id = idle(t, 17), gt = gait(WALK.path, f, WALK.f0, WALK.f1), g1 = gestureK(f, GESTURE.f0, GESTURE.f1), g2 = gestureK(f, GESTURE2.f0, GESTURE2.f1), gk = Math.max(g1, g2);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), sv = new THREE.Vector3(...light.sunDir);
      const canvasLight = Math.round(Math.atan2(-sv.y, sv.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
      card.draw((pen) => bodyFront(pen, HERO, {
        mode: f < WALK.f1 + 4 ? "march" : "stand", phase: gt.phase, amp: gt.amp, expr: gk > 0.3 ? "grin" : "neutral",
        blink: id.blink, breath: id.breath, tilt: id.tilt, headTilt: id.headTilt, light: canvasLight, seed: 17,
        gesture: g2 > 0 ? { name: "palm", k: g2, t } : g1 > 0 ? { name: "point", k: g1 } : undefined,
      }));
      card.place(charPos(f) as V3, cam, light.sunDir, { floorY: 0.008 });
      setCardLight({ ...cl, edge: 0 });
      return { dof: dofAt(f) };
    },
  };
};

export const StarterShort: React.FC = () => {
  const world = useOnce(starterWorld, "starter (shared renderer)");
  return (
    <AbsoluteFill>
      {world ? <Stage world={world} /> : null}
      <Captions words={WORDS} />
    </AbsoluteFill>
  );
};
