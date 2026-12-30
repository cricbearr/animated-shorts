// The cast standing and walking in a 3D scene: the same calls as rig/stand.ts and rig/orient.ts, with the character in place of outfit + seed.
import * as THREE from "three";
import { StandArgs, drawnLight, stand } from "../actor/rig/stand";
import { WalkArgs, drawWalk, poseOf, yawOf } from "../actor/rig/orient";
import { pathOf, planGait } from "../actor/rig/locomotion";
import { LitCard } from "../actor/card";
import { Pen } from "../actor/rig/toon";
import { CAST_STRIDE, CastChar, View, clamp, dressed } from "./kit";

/** the card, with everything drawn on it dressed as c */
const cardOf = (card: LitCard, c: CastChar, v: View): LitCard =>
  new Proxy(card, { get: (o, k) => { if (k === "draw") return (fn: (p: Pen) => void, ...r: unknown[]) => (o.draw as any)((p: Pen) => dressed(p, c, v, () => fn(p)), ...r); const x = (o as any)[k]; return typeof x === "function" ? x.bind(o) : x; }, set: (o, k, x) => { (o as any)[k] = x; return true; } });

/** as `stand` (rig/stand.ts) */
export const castStand = (c: CastChar, a: Omit<StandArgs, "outfit" | "seed"> & { hold?: boolean }) => {
  const pose = poseOf(yawOf(a.cam, a.at, a.to)), fo = a.act?.front ?? {}, t = fo.turn ?? pose.turn, light = drawnLight(a.cam, a.sun), side = pose.kind === "side";
  const v: View = { kind: pose.kind, t: side ? 0 : clamp(t, -1.5, 1.5), q: side ? 0 : clamp(fo.headTurn ?? pose.turn, -1.5, 1.5), light, hold: a.hold };
  return stand({ ...a, card: cardOf(a.card, c, v), outfit: c.outfit, seed: c.seed, act: { front: { expr: c.rest, look: c.look, ...fo }, side: { expr: c.rest, ...a.act?.side } } });
};
/** as `drawWalk` (rig/orient.ts); his step length is set */
export const castWalk = (c: CastChar, a: Omit<WalkArgs, "outfit" | "seed"> & { hold?: boolean }) => {
  const stride = a.stride ?? CAST_STRIDE, g = planGait(a.key, a.posAt, a.f0, a.f1, { stride })(a.f), P = pathOf(a.key), pos = a.posAt(clamp(a.f, a.f0, a.f1));
  const yaw = yawOf(a.cam as THREE.Camera, pos, P.dir(g.s)), head = yawOf(a.cam as THREE.Camera, pos, P.dir(Math.min(P.D, g.s + 0.45))), pose = poseOf(yaw);
  const v: View = { kind: pose.kind, t: pose.turn, q: pose.kind === "front" ? clamp(head / 45, -1.5, 1.5) : pose.turn, light: a.light, hold: a.hold };
  return drawWalk({ ...a, stride, card: cardOf(a.card, c, v), outfit: c.outfit, seed: c.seed, act: (o) => { const x = a.act?.(o) ?? {}; return { front: { expr: c.rest, look: c.look, ...x.front }, side: { expr: c.rest, ...x.side } }; } });
};
