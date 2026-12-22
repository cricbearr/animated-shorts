// Somebody standing somewhere, facing something in the world: which drawing to use (front, 3/4, side, rear) follows from the
// lens, so a new camera angle never means redrawing the acting. For people who walk, use drawWalk (orient.ts).
import * as THREE from "three";
import { V3, idle } from "../acting";
import { LitCard } from "../card";
import { Pen, OverInfo, Outfit, FrontOpts, SideOpts, bodyFront, bodySide } from "./toon";
import { poseOf, yawOf } from "./orient";

/** the ground direction from one person to another, or to a prop */
export const facing = (from: V3, to: V3): [number, number] => { const x = to[0] - from[0], z = to[2] - from[2], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
/** the drawing's light direction for this lens, in 45 degree steps so the shading never flickers */
export const drawnLight = (cam: THREE.Camera, sun: V3) => { const rt = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion); return Math.round(Math.atan2(-sun[1], new THREE.Vector3(...sun).dot(rt)) / (Math.PI / 4)) * (Math.PI / 4); };
/** the short draws the arms itself (reaching, holding a prop), on top of the body */
export const ownArms = (fn: (g: Pen, i: OverInfo) => void): Partial<FrontOpts> => ({ noArms: true, over: (g, i, layer) => { if (layer === "body") fn(g, i); } });

export type StandArgs = {
  cam: THREE.Camera; sun: V3; card: LitCard; outfit: Outfit; seed: number; t: number; // t in seconds
  at: V3; to: [number, number];                 // where the feet are, and the world direction the person faces (facing())
  act?: { front?: FrontOpts; side?: SideOpts };  // the acting, for the front / rear drawings and for the side drawing
};
/** draws and places the person; idle breathing, blinks and small head moves are added to the acting. Returns the drawing used */
export const stand = (a: StandArgs) => {
  const pose = poseOf(yawOf(a.cam, a.at, a.to)), i = idle(a.t, a.seed), light = drawnLight(a.cam, a.sun), blink = (b: unknown) => Math.max(Number(i.blink), Number(b ?? 0));
  a.card.visible = true;
  if (pose.kind === "side") { const x = a.act?.side ?? {}; a.card.draw((g) => bodySide(g, a.outfit, { mode: "stand", stance: 24, light, seed: a.seed, breath: i.breath, ...x, blink: blink(x.blink), headTilt: i.headTilt * 0.4 + (x.headTilt ?? 0) })); }
  else { const x = a.act?.front ?? {}; a.card.draw((g) => bodyFront(g, a.outfit, { mode: "stand", light, seed: a.seed, breath: i.breath, turn: pose.turn, headTurn: pose.turn, back: pose.kind === "back", ...x, blink: blink(x.blink), tilt: i.tilt * 0.5 + (x.tilt ?? 0), headTilt: i.headTilt * 0.5 + (x.headTilt ?? 0) })); }
  a.card.place(a.at, a.cam, a.sun, { mirror: pose.mirror });
  return pose;
};
