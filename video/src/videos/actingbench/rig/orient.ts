// The pose library at work (bench rig until Phase 3): which authored drawing a yaw uses, the yaw between two people, and a
// walk along any path drawn through it with every foot on its planned foothold. Used by the bench and by soupbars.
import * as THREE from "three";
import { V3 } from "../../../shared/actor/acting";
import { LitCard, SU } from "../../../shared/actor/card";
import * as NEW from "./toon";
import { onCard, follow, sm, P2 } from "./acting2";
import { planGait, sideLegs, pathOf, GaitFrame } from "./locomotion";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** yaw in degrees: 0 front, 45 3/4, 90 side, 135 3/4 rear, 180 rear (+ = toward screen-right). The front drawing covers
 *  |yaw| <= 67.5 (turn = yaw / 45), the side drawing 67.5..112.5, the rear drawing beyond (turn = (180 - |yaw|) / 45) */
export const poseOf = (yaw: number) => {
  const a = Math.abs(yaw), sg = Math.sign(yaw) || 1;
  if (a <= 67.5) return { kind: "front" as const, turn: yaw / 45, mirror: false };
  if (a < 112.5) return { kind: "side" as const, turn: 0, mirror: sg < 0 };
  return { kind: "back" as const, turn: (sg * (180 - a)) / 45, mirror: false };
};
/** the yaw (degrees, as poseOf takes it) of somebody at `pos` facing the world direction `d`, seen from this lens */
export const yawOf = (cam: THREE.Camera, pos: V3, d: [number, number]) => {
  const c = cam.position, hd = Math.hypot(c.x - pos[0], c.z - pos[2]) || 1, tc = [(c.x - pos[0]) / hd, (c.z - pos[2]) / hd];
  return (Math.atan2(d[0] * tc[1] - d[1] * tc[0], d[0] * tc[0] + d[1] * tc[1]) * 180) / Math.PI;
};

export type WalkArgs = {
  cam: THREE.Camera; card: LitCard; outfit: NEW.Outfit; seed: number; light: number;
  /** the move: posAt over [f0, f1] (the same key always means the same path) */
  key: string; posAt: (f: number) => V3; f0: number; f1: number; f: number;
  stride?: number; idle: { blink: number; breath: number; tilt: number; headTilt: number };
  /** false: bench v2's squashed side feet and one foot shape (comparison only) */
  oriented?: boolean;
  /** acting on top of the walk (expression, gesture, shoulders...); tilt / headTilt / lean are added to the walk's own.
   *  proj puts a world point into the drawing (for hands on things) */
  act?: (o: { v: number; proj: (q: V3) => P2; kind: "front" | "side" | "back" }) => { front?: NEW.FrontOpts; side?: NEW.SideOpts };
};
/** a walk along any path, drawn through the pose library: the pose follows the direction of travel relative to the
 *  lens (side across the frame, 3/4 on a diagonal, front toward the lens, rear away), the head looks a little ahead
 *  along the path, and every foot is the planned foothold on the floor, projected, drawn with the shape it has from this
 *  lens. Returns how to place the card, and the footholds the drawing used (validation). */
export const drawWalk = (a: WalkArgs) => {
  const { cam, card, outfit, seed, light, f0, f1, f, idle } = a, oriented = a.oriented ?? true;
  const plan = planGait(a.key, a.posAt, f0, f1, { stride: a.stride ?? 0.85 }), g = plan(f), P = pathOf(a.key), pos = a.posAt(clamp(f, f0, f1));
  const cp = cam.position, hd = Math.hypot(cp.x - pos[0], cp.z - pos[2]) || 1, tc: [number, number] = [(cp.x - pos[0]) / hd, (cp.z - pos[2]) / hd], rt: [number, number] = [tc[1], -tc[0]];
  const yaw = yawOf(cam, pos, P.dir(g.s)), headYaw = yawOf(cam, pos, P.dir(Math.min(P.D, g.s + 0.45))), pose = poseOf(yaw);
  // footholds in the world, each beside the path; the toe points along the path, turned out 8 degrees
  const foot = (st: GaitFrame["A"], side: number) => {
    const d = P.dir(st.s), pr: [number, number] = [-d[1], d[0]], c = P.at(st.s), F: V3 = [c[0] + pr[0] * 0.075 * side, st.h, c[2] + pr[1] * 0.075 * side];
    const to = (8 * Math.PI / 180) * side, td: [number, number] = [d[0] * Math.cos(to) - d[1] * Math.sin(to), d[0] * Math.sin(to) + d[1] * Math.cos(to)];
    return { F, T: [F[0] + td[0] * 0.14, F[1], F[2] + td[1] * 0.14] as V3, pr };
  };
  const A = foot(g.A, 1), B = foot(g.B, -1);
  const ahead = Math.max(0, ...[A.F, B.F].map((q) => (q[0] - pos[0]) * tc[0] + (q[2] - pos[2]) * tc[1])) + 0.03, k = (hd - ahead) / hd;
  const base: V3 = [cp.x + (pos[0] - cp.x) * k, cp.y + (pos[1] - cp.y) * k, cp.z + (pos[2] - cp.z) * k];
  const proj = (q: V3) => onCard(cam, base, q, pose.mirror, k);
  const pt = (x: { F: V3; T: V3 }, h: number, pitch: number) => { const p = proj(x.F), b = proj(x.T); return oriented ? [p[0], p[1] - 10, pitch, b[0] - p[0], b[1] - p[1], h] : [p[0], p[1] - 10, pitch, NaN, NaN, h]; };
  const DROP = 70, U = 1 / SU, lean = g.lean + 0.6 * follow((x) => plan(x).lean, f);
  const aSide = Math.sign(A.pr[0] * tc[0] + A.pr[1] * tc[1]) || 1; // +1: foot A is on the lens side
  const act = a.act?.({ v: g.v, proj, kind: pose.kind }) ?? {};
  if (pose.kind === "side") {
    const nearA = aSide > 0, fs = Math.abs(Math.sin((yaw * Math.PI) / 180)), so = act.side ?? {};
    const pa = pt(A, g.A.h, g.A.pitch), pb = pt(B, g.B.h, g.B.pitch), sl = sideLegs(g, fs);
    const legs = oriented ? { near: (nearA ? pa : pb).slice(0, 5), far: (nearA ? pb : pa).slice(0, 5) } : { near: [...sl.near], far: [...sl.far] };
    card.draw((p) => { p.g.translate(0, -DROP); NEW.bodySide(p, outfit, { mode: "stand", legs, hipDrop: g.hipDrop,
      armAng: nearA ? { near: g.armNear, far: g.armFar } : { near: g.armFar, far: g.armNear }, expr: "neutral", blink: idle.blink, breath: idle.breath, light, seed,
      ...so, lean: lean + (so.lean ?? 0), headTilt: 0.05 * g.hipDrop + (so.headTilt ?? 0) }); });
  } else {
    // which hip each foot belongs to follows the world (A is the right foot as the card sees it), never the feet's
    // momentary screen order, so the legs cannot swap when a swinging foot passes the standing one
    const pa = pt(A, g.A.h * U, 0), pb = pt(B, g.B.h * U, 0), aRight = (A.pr[0] * rt[0] + A.pr[1] * rt[1]) * (pose.mirror ? -1 : 1) > 0;
    const [Lp, Rp, stl, str] = aRight ? [pb, pa, g.B.stance, g.A.stance] : [pa, pb, g.A.stance, g.B.stance];
    const asPlant = (q: number[]) => (oriented ? [q[0], q[1], q[5], q[3], q[4]] : [q[0], q[1], q[5]]);
    // hips at the same world spacing as the feet, seen from this lens (their screen order follows the feet's sides)
    const hipAt = (side: number) => { const pr = A.pr, c: V3 = [pos[0] + pr[0] * 0.075 * side, 0.66, pos[2] + pr[1] * 0.075 * side]; return proj(c)[0]; };
    const hA = hipAt(1), hB = hipAt(-1), hipsLR: [number, number] = aRight ? [hB, hA] : [hA, hB];
    // keep the hips at least a little apart in the drawing (end-on to the lens the projection collapses them)
    const mid = (hipsLR[0] + hipsLR[1]) / 2, half = Math.max(12, Math.abs(hipsLR[1] - hipsLR[0]) / 2), hipsXY: [number, number] = [mid - half, mid + half];
    const wl = stl ? 1 : 0.2, wr = str ? 1 : 0.2, hs = 0.3 * ((wl * Lp[0] + wr * Rp[0]) / (wl + wr) - 300);
    const sw = clamp((g.A.s - g.B.s) / 0.35, -1, 1) * 0.9 * sm(g.v / 0.4) * (aRight ? 1 : -1) * (pose.kind === "back" ? -1 : 1), fo = act.front ?? {};
    card.draw((p) => { p.g.translate(0, -DROP); NEW.bodyFront(p, outfit, { mode: "stand", turn: pose.turn, back: pose.kind === "back", headTurn: pose.kind === "front" ? clamp(headYaw / 45, -1.5, 1.5) : pose.turn,
      plant: { l: asPlant(Lp), r: asPlant(Rp), hips: oriented ? [hipsXY[0] - (mid - 300), hipsXY[1] - (mid - 300)] : undefined }, hipShift: hs, hipDrop: g.hipDrop * 0.9, swing: sw, look: clamp((headYaw - yaw) / 30, -1, 1),
      expr: "neutral", blink: idle.blink, breath: idle.breath, light, seed,
      ...fo, tilt: -Math.sign(pose.turn || 0) * 0.45 * lean + (fo.tilt ?? 0), headTilt: idle.headTilt * 0.5 + 0.08 * g.hipDrop + (fo.headTilt ?? 0) }); });
  }
  return { at: [base[0], base[1] - DROP * SU * k, base[2]] as V3, scale: k, mirror: pose.mirror, kind: pose.kind, DROP, feet: [{ F: A.F, d: proj(A.F), stance: g.A.stance }, { F: B.F, d: proj(B.F), stance: g.B.stance }] };
};
