// CHARACTER ACTING BENCH world (composition CharacterActingBench in ActingBench.tsx, 58.5 s): every test runs twice in the same set from the
// same lens, first with the current shared rig and acting (what the shorts do today, soupbars draft 7 included), then
// with the proposed acting layer (rig/toon.ts fork options + rig/acting2.ts helpers). Nothing here touches shared code.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { StageLight, PRESETS, roomLight, ShotLight } from "../../shared/render/lighting";
import { LitCard, SU } from "../../shared/actor/card";
import { setCardLight } from "../../shared/actor/cardlit";
import * as OLD from "../../shared/actor/toon";
import * as NEW from "./rig/toon";
import { gait, idle, gestureK, talkShape, changeBlink, moveAt, Word } from "../../shared/actor/acting";
import { onCard, plantFront, autoView, sideFeet, WALKS, startStop, bodyK, follow, turn, sm, lerp, P2 } from "./rig/acting2";
import { buildBench, BenchDyn } from "./scene";
import { TOTAL, FPS, SEGS, segAt, camAt, PRESET, SUN, ROOM, WIN, DOOR, walk1, WALK1, WALK2, laneMoves, BAKER_AT, JAILER_AT, CLIP0, GRILLE as G, PULLER, BLOCK, CLIMB_Z, ROPE, V3 } from "./story";


const BAKER: OLD.Outfit = { build: "lean", skin: "#e8bf98", hat: "toque", hair: "#3a2a20", jacket: "#ece4d2", buttons: "#b8a888", armInk: true, pants: "#6e5a48", boots: "#4a3426" };
const JAILER: OLD.Outfit = { build: "stout", skin: "#d49a72", hat: "cap", cap: "#2e3f55", jacket: "#43607e", buttons: "#d8b455", belt: "#2a2220", armInk: true, pants: "#2e3240", boots: "#241c18", moustache: "#3a2618", bushy: true };
const SB = 5, SJ = 43;

// the dialogue clip's words (soupbars voice, 15.45 s on): the baker's question, the jailer's reply
const W = (w: string, s: number, e: number): Word => ({ w, s: s - CLIP0, e: e - CLIP0 });
const ASK = [W("Could", 15.69, 16.25), W("I", 16.25, 16.35), W("get", 16.35, 16.47), W("extra", 16.47, 16.75), W("salt?", 16.75, 17.25)];
const REPLY = [W("Salt?", 17.52, 18.58), W("Take", 18.98, 19.07), W("the", 19.07, 19.23), W("whole", 19.23, 19.39), W("jar.", 19.39, 19.71)];
const fr = (s: number) => Math.round((s - CLIP0) * FPS); // a voice time as a clip frame

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const INTERIORS = [roomLight("sunlit", ROOM, [
  { wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1, kind: "window" },
  { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door" },
], { patches: [{ c: [-1.6, 0, -2.0], w: 1.5, d: 1.2, yaw: 0.35 }], bounceAt: [-1.2, 0.35, -2.0] })];
const SHOT: Record<string, ShotLight> = {
  walk: { place: 0, shadow: { c: [-1.0, 1, -2.4], r: 3.4 } }, lane: { place: 0, shadow: { c: [0, 1, -2.4], r: 3.6 } },
  talk: { place: 0, shadow: { c: [0, 1.1, -2.5], r: 2.2 } }, pull: { place: 0, shadow: { c: [-0.9, 1.1, -2.9], r: 2.0 } },
  climb: { place: 0, shadow: { c: [1.2, 1.2, -2.5], r: 2.6 } },
};

// ---------------- positions per test (also drive the following cameras) ----------------
const laneAt = (old: boolean) => { const mv = laneMoves(old); return (lf: number) => { let m = mv[0]; for (const x of mv) if (lf >= x.f0 - 0.5) m = x; return { m, pos: m.at(lf) }; }; };
const LANE = { old: laneAt(true), new: laneAt(false) };
// climb, proposed: the body's base point (soles) through the climb (local frames)
const CW = { f0: 2, f1: 30, a: [-0.35, 0, CLIMB_Z] as V3, b: [0.66, 0, CLIMB_Z] as V3 };
const climbWalk = moveAt(CW.a, CW.b, CW.f0, CW.f1, 0.25);
const TOPW = { f0: 140, f1: 156, a: [1.12, BLOCK.top, CLIMB_Z] as V3, b: [1.4, BLOCK.top, CLIMB_Z] as V3 };
const topWalk = moveAt(TOPW.a, TOPW.b, TOPW.f0, TOPW.f1, 0.3);
const keys = (k: [number, number, number][], lf: number) => { // piecewise eased [frame, x, y]
  if (lf <= k[0][0]) return [k[0][1], k[0][2]];
  for (let i = 0; i < k.length - 1; i++) if (lf <= k[i + 1][0]) { const u = sm((lf - k[i][0]) / (k[i + 1][0] - k[i][0])); return [lerp(k[i][1], k[i + 1][1], u), lerp(k[i][2], k[i + 1][2], u)]; }
  return [k[k.length - 1][1], k[k.length - 1][2]];
};
const ROPE_STEP = 22, R0 = 180, ROPE_N = 3, HANG = 1.05, DROP0 = R0 + ROPE_N * ROPE_STEP; // hand over hand: 3 steps of 0.3 m
const ropeY = (lf: number) => { // body base height on the rope: holds while a hand moves, then lowers 0.3 m
  if (lf < R0) return HANG;
  const i = Math.min(ROPE_N, Math.floor((lf - R0) / ROPE_STEP)), w = (lf - R0) - i * ROPE_STEP;
  return HANG - 0.3 * i - (i < ROPE_N ? 0.3 * sm((w - 9) / 12) : 0);
};
/** grips on the rope before step i: the moving hand goes to 0.15 m below the other one */
const ropeGrips = (i: number) => { let a = 2.5, b = 2.28; for (let j = 0; j < i; j++) { if (j % 2 === 0) a = b - 0.15; else b = a - 0.15; } return [a, b]; };
const climbBase = (lf: number): V3 => {
  if (lf < 32) return climbWalk(lf);
  if (lf < 140) { const [x, y] = keys([[44, 0.66, 0], [52, 0.66, 0.15], [60, 0.66, 0.1], [70, 0.66, 0.12], [100, 0.74, 0.6], [118, 0.98, 0.78], [134, 1.12, BLOCK.top]], lf); return [x, y, CLIMB_Z]; }
  if (lf < 158) return topWalk(lf);
  if (lf < 180) { const [x, y] = keys([[158, 1.4, BLOCK.top], [166, 1.44, BLOCK.top], [180, 1.62, HANG]], lf); return [x, y, CLIMB_Z]; }
  if (lf < DROP0) return [1.62, ropeY(lf), CLIMB_Z];
  const [x, y] = keys([[DROP0, 1.62, ropeY(DROP0)], [DROP0 + 10, 1.55, 0], [270, 1.55, 0]], lf); return [x, y, CLIMB_Z];
};
const climbOldBase = (lf: number): V3 => {
  const [x, y] = keys([[20, 0.66, 0], [34, 1.12, BLOCK.top], [60, 1.12, BLOCK.top], [70, 1.78, BLOCK.top], [110, 1.78, 0]], lf);
  return [x, y, CLIMB_Z];
};
const follow3 = (f: number): V3 => {
  const s = segAt(f), lf = f - s.a;
  if (s.id === "lane") { const a = (s.old ? LANE.old : LANE.new)(lf - 5).pos, b = (s.old ? LANE.old : LANE.new)(lf - 15).pos; return [(a[0] + b[0]) / 2, 0, a[2]]; }
  if (s.id === "climb") return s.old ? climbOldBase(lf - 8) : climbBase(lf - 8);
  return [0, 0, 0];
};

// ---------------- the bar: bend angle and snap per test ----------------
const OLD_SNAP = 72, NEW_SNAP = 150;
const barState = (old: boolean, lf: number) => old
  ? { th: (17 * Math.PI / 180) * sm((lf - 35) / 34), snapped: lf >= OLD_SNAP }
  : { th: (17 * Math.PI / 180) * sm((lf - 102) / 48), snapped: lf >= NEW_SNAP };
/** a point on the bent middle bar at height y (lower half hinged at the bottom rail, upper half at the top rail) */
const onBar = (th: number, y: number): V3 => [G.x, y, G.z + (y < G.mid ? y - G.y0 : G.y1 - y) * Math.tan(th)];

export const benchWorld = (): StageWorld => {
  const { root, dyn } = buildBench();
  const light = new StageLight(root, PRESETS[PRESET], SUN, INTERIORS);
  const baker = new LitCard(root), jailer = new LitCard(root);
  const v3 = new THREE.Vector3();
  return {
    root,
    prepare: (gl) => light.prepare(gl),
    frame: (f, cam, scene) => {
      const s = segAt(f), lf = f - s.a, t = f / FPS, c = camAt(f, follow3);
      cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
      cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const cl = light.apply(scene, cam, SHOT[s.id]);
      setCardLight(cl);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), sv = v3.set(...light.sunDir);
      const L = Math.round(Math.atan2(-sv.y, sv.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
      const sun = light.sunDir;
      jailer.visible = false; baker.visible = true;
      const idB = idle(t, SB), idJ = idle(t, SJ);
      const place = (card: LitCard, pos: V3, o: { mirror?: boolean; floorY?: number; sx?: number; sy?: number; air?: boolean; scale?: number } = {}) => {
        card.visible = true;
        card.place(pos, cam, sun, { floorY: o.floorY ?? 0.008, mirror: o.mirror, scale: o.scale });
        if (o.sx !== undefined || o.sy !== undefined) for (const m of [card.card, card.caster]) { m.scale.x *= o.sx ?? 1; m.scale.y *= o.sy ?? 1; }
        if (o.air) { card.pool.visible = false; card.cores.forEach((x) => (x.visible = false)); }
      };
      // bar: rest, bent, or snapped (the upper half leaves with the hands)
      const bar = barState(s.old, lf), pullOn = s.id === "pull";
      const th = pullOn ? bar.th : 0, snapped = pullOn && bar.snapped;
      dyn.barLow.rotation.x = th; dyn.barLow.scale.y = 1 / Math.cos(th);
      dyn.barUp.rotation.x = -th; dyn.barUp.scale.y = 1 / Math.cos(th); dyn.barUp.visible = !snapped;
      dyn.barPiece.visible = snapped;

      if (s.id === "walk") walkTest(s.old, lf);
      else if (s.id === "lane") laneTest(s.old, lf);
      else if (s.id === "talk") talkTest(s.old, lf);
      else if (s.id === "pull") pullTest(s.old, lf, bar.th);
      else climbTest(s.old, lf);
      return { dof: { cInf: 0, focus: [0, 1.2, -2.4] } };

      // ======================= 1. walk, three-quarter view =======================
      function walkTest(old: boolean, lf: number) {
        const leg = lf < WALK2.f0 - 4 ? WALK1 : WALK2, pos = walk1(clamp(lf, WALK1.f0, WALK2.f1));
        if (old) {
          // as in the shorts: the front-view card glides along any path while the legs cycle in place
          const g = gait(walk1, lf, leg.f0, leg.f1);
          baker.draw((p) => OLD.bodyFront(p, BAKER, { mode: "stroll", lift: 42, phase: g.phase, amp: g.amp, expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, pos);
          return;
        }
        // across the frame: side view, feet planted and foreshortened; a turn to face the lens; toward the lens: front view
        // with each foot projected from its spot on the floor
        const d1: [number, number] = [WALK1.b[0] - WALK1.a[0], WALK1.b[2] - WALK1.a[2]], l1 = Math.hypot(...d1), v = autoView(cam, pos, [d1[0] / l1, d1[1] / l1]);
        const tr = turn(lf, 63);
        if (lf < 65) {
          const g = sideFeet(walk1, lf, WALK1.f0, WALK1.f1, v.fs, 0.85);
          baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "walk", feet: g.feet, stride: 0.85, lean: startStop(lf, WALK1.f0, WALK1.f1) * 0.8, headTilt: 0.4 * follow((x) => startStop(x, WALK1.f0, WALK1.f1), lf),
            expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, pos, { mirror: v.mirror, sx: lf >= 63 ? tr.sx : 1 });
        } else {
          const { plant, gait: g, base, scale } = plantFront(cam, walk1, lf, WALK2.f0, WALK2.f1, { stride: 0.72 });
          // a foot nearer the lens than the body projects below the soles; the card has only 25 units below them, so the
          // drawing is raised DROP units on the card and the card lowered by the same amount (the image is unchanged).
          // In the shared rig this becomes a bottom margin on LitCard.
          const DROP = 70;
          baker.draw((p) => { p.g.translate(0, -DROP); NEW.bodyFront(p, BAKER, { mode: "stroll", lift: 42, phase: g.phase, amp: g.amp, plant, look: 0.3 * Math.sin(lf * 0.05),
            tilt: idB.tilt * (1 - g.amp), headTilt: idB.headTilt * 0.6, expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }); });
          place(baker, [base[0], base[1] - DROP * SU * scale, base[2]], { sx: lf < 67 ? tr.sx : 1, scale, floorY: 0.008 });
        }
      }

      // ======================= 2. start / stop and walk styles (side view) =======================
      function laneTest(old: boolean, lf: number) {
        const { m, pos } = (old ? LANE.old : LANE.new)(lf), dir = Math.sign(m.b[0] - m.a[0]) || 1, mirror = dir < 0;
        if (old) {
          const g = gait(m.at, lf, m.f0, m.f1);
          baker.draw((p) => OLD.bodySide(p, BAKER, { mode: "walk", feet: g.feet, expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, pos, { mirror });
          return;
        }
        const P = WALKS[m.p], g = gait(m.at, lf, m.f0, m.f1, { stride: P.stride });
        const inMove = sm((lf - m.f0 + 8) / 8) * (1 - sm((lf - m.f1) / 14));
        // hesitant: stops, turns to look back, turns again and goes on (a turn = the card closing to an edge and opening)
        let sx = 1, look = false;
        if (m.p === "hesitant" && lf >= 276 && lf < 300) { const a = turn(lf, 279), b = turn(lf, 292); look = (a.second && !b.second); sx = lf < 286 ? a.sx : b.sx; }
        const expr: NEW.Expr = m.p === "sneak" ? "scheme" : m.p === "brisk" ? "stern" : m.p === "hesitant" ? (look ? "worry" : "nervous") : m.p === "tired" ? "neutral" : "neutral";
        const lean = P.lean * inMove + startStop(lf, m.f0, m.f1) * (m.p === "normal" ? 1 : 0.6);
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "walk", feet: g.feet, stride: P.stride, armSwing: P.arm, crouch: P.crouch * inMove, lean,
          headTilt: P.head * inMove + 0.4 * follow((x) => startStop(x, m.f0, m.f1), lf), expr, blink: m.p === "tired" ? Math.max(0.5, idB.blink) : idB.blink, breath: idB.breath, light: L, seed: SB }));
        place(baker, pos, { mirror: look ? !mirror : mirror, sx });
      }

      // ======================= 3+4. speaking and reacting =======================
      function talkTest(old: boolean, lf: number) {
        const tt = lf / FPS, ask = talkShape(ASK, tt), reply = talkShape(REPLY, tt);
        const could = fr(15.69), extra = fr(16.47), qEnd = fr(17.25), saltR = fr(17.52), take0 = fr(18.98), jarEnd = fr(19.71);
        if (old) {
          // as in the short: the baker's one arm, the jailer's face and lips
          const g = gestureK(lf, could - 6, 150);
          baker.draw((p) => OLD.bodySide(p, BAKER, { mode: "stand", expr: "smile", talk: ask, gesture: g > 0 ? { name: "palm", k: g, t } : undefined, blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, BAKER_AT);
          jailer.draw((p) => OLD.bodyFront(p, JAILER, { mode: "stand", expr: lf < take0 ? "laugh" : "grin", look: -0.4, talk: reply, blink: idJ.blink, breath: idJ.breath, tilt: idJ.tilt, headTilt: idJ.headTilt, light: L, seed: SJ }));
          place(jailer, JAILER_AT);
          return;
        }
        // the baker: a small rock back, then leans in to ask; the chin lifts on the question; palm up on "extra salt";
        // the jailer's laugh pushes him back a little, a few frames after it starts
        const leanIn = 7 * bodyK(lf, could - 4, qEnd + 4, 9, 16) - 2 * Math.sin(Math.PI * clamp((lf - (could - 12)) / 8)), recoil = -4 * bodyK(lf, saltR + 6, take0, 5, 20);
        const gB = gestureK(lf, extra - 6, qEnd + 2);
        const exB: NEW.Expr = lf < saltR + 6 ? "smile" : lf < take0 + 8 ? "worry" : "nervous";
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "stand", stance: 26, lean: leanIn + recoil, headTilt: -6 * bodyK(lf, extra, qEnd + 6, 6, 12) + 5 * bodyK(lf, jarEnd, 160, 8, 10),
          expr: exB, talk: ask, gesture: gB > 0 ? { name: "palm", k: gB, t } : undefined, blink: Math.max(idB.blink, changeBlink(lf, [saltR + 6, take0 + 8])), breath: idB.breath, light: L, seed: SB }));
        place(baker, BAKER_AT);
        // the jailer: still while he listens (eyes on the baker, head cocked); a take after the question ends (eyes, then
        // head, then shoulders); the laugh bounces the shoulders and leans him away; "take the whole jar" leans in with an
        // open hand toward the baker; then he settles
        const tk = { eyes: sm((lf - qEnd - 2) / 3), head: sm((lf - qEnd - 5) / 5) };
        const laughK = bodyK(lf, saltR, take0 - 2, 4, 10), bounce = laughK * Math.abs(Math.sin((lf - saltR) * 0.5));
        const offer = bodyK(lf, take0 - 3, jarEnd + 6, 8, 14), gJ = gestureK(lf, take0 - 6, jarEnd + 4);
        const exJ: NEW.Expr = lf < qEnd + 2 ? "neutral" : lf < saltR ? "doubt" : lf < take0 - 2 ? "laugh" : "grin";
        jailer.draw((p) => NEW.bodyFront(p, JAILER, { mode: "stand", expr: exJ, talk: reply, facing: -0.55 - 0.3 * offer, look: -1.25 * (1 - 0.6 * laughK),
          headTilt: -4 * bodyK(lf, could + 6, qEnd, 10, 10) + 5 * tk.head * (1 - laughK) * (1 - offer) + idJ.headTilt * 0.5 + 2 * bounce,
          tilt: 4 * laughK + 1.5 * bounce - 5 * offer + idJ.tilt * 0.5, shoulders: 0.35 * tk.head * (1 - offer) + 0.35 * bounce,
          gesture: gJ > 0 ? { name: "palm", k: gJ, side: -1, t } : undefined, blink: Math.max(idJ.blink, changeBlink(lf, [qEnd + 2, saltR, take0 - 2])), breath: idJ.breath, light: L, seed: SJ }));
        place(jailer, JAILER_AT);
      }

      // ======================= 5. grab, pull, snap =======================
      function pullTest(old: boolean, lf: number, th: number) {
        const pieceAt = (a: V3, b: V3) => { // the snapped piece through two world points (the hands), 0.9 m long
          const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize();
          dyn.barPiece.position.copy(A.clone().add(d.clone().multiplyScalar(0.35))); dyn.barPiece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        };
        if (old) {
          // as in the short: the face strains, the bar bends on its own, the piece hangs in front of the face
          const ex: OLD.Expr = lf < 30 ? "scheme" : lf < 45 ? "angry" : lf < OLD_SNAP ? "pained" : lf < OLD_SNAP + 14 ? "wow" : "joy";
          baker.draw((p) => OLD.bodyFront(p, BAKER, { mode: "stand", expr: ex, look: 0, blink: idB.blink, breath: idB.breath, tilt: idB.tilt, headTilt: idB.headTilt, light: L, seed: SB }));
          place(baker, PULLER);
          if (lf >= OLD_SNAP) pieceAt([PULLER[0] + 0.05, 1.25, PULLER[2] - 0.12], [PULLER[0] - 0.05, 1.62, PULLER[2] - 0.32]);
          return;
        }
        const gripN = (tt: number) => onBar(tt, 1.06), gripF = (tt: number) => onBar(tt, 1.26);
        if (lf < 49) {
          // notice: eyes, then face to the bar (screen-right); then a check over each shoulder; the eyes lead the head
          const faceAt = (x: number) => x < 24 ? 0.8 * sm((x - 8) / 7) : x < 38 ? lerp(0.8, -1, sm((x - 24) / 6)) : lerp(-1, 0.9, sm((x - 38) / 6));
          const tr = turn(lf, 47);
          baker.draw((p) => NEW.bodyFront(p, BAKER, { mode: "stand", expr: lf < 24 ? "neutral" : "scheme", look: 1.7 * faceAt(lf + 3), facing: faceAt(lf), shoulders: 0.45 * sm((lf - 24) / 6),
            tilt: idB.tilt * 0.5 + 2.5 * faceAt(lf - 2) * sm((lf - 24) / 6), headTilt: idB.headTilt * 0.5 + 5 * faceAt(lf - 4) * sm((lf - 24) / 6), blink: Math.max(idB.blink, changeBlink(lf, [24, 38])), breath: idB.breath, light: L, seed: SB }));
          place(baker, PULLER, { sx: lf >= 47 ? tr.sx : 1 });
          return;
        }
        // side view from here (the turn's second half opens into it)
        const tr = turn(lf, 47);
        let base = PULLER, lean = 0, crouch = 0, headTilt = 0, ex: NEW.Expr = "scheme";
        let hN: V3 | null = null, hF: V3 | null = null, legs: { near: [number, number, number]; far: [number, number, number] } | undefined;
        const stand = (nearX: number, farX: number, farLift = 0): typeof legs => ({ near: [300 + nearX, 965, 0], far: [300 + farX, 965 - farLift, farLift > 0 ? 10 : 0] });
        const rest = (side: number): V3 => [base[0], 0.85, base[2] - 0.05 - 0.04 * side];
        const e = sm((lf - 96) / 54); // pulling effort
        if (lf < NEW_SNAP) {
          // anticipation (crouch, rock back) -> reach in an arc (near hand, then far) -> set the feet -> pull
          crouch = 0.25 * sm((lf - 56) / 8) + 0.15 * e; lean = -4 * Math.sin(Math.PI * clamp((lf - 56) / 14)) - 6 * sm((lf - 80) / 16) - 16 * e + (e > 0.55 ? 1.3 * Math.sin(lf * 2.2) * e : 0);
          const reachN = sm((lf - 64) / 8), reachF = sm((lf - 71) / 8), arc = (k: number) => 0.12 * Math.sin(Math.PI * k);
          const toward = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + arc(k), lerp(a[2], b[2], k)];
          hN = toward(rest(1), gripN(th), reachN); hF = toward(rest(-1), gripF(th), reachF);
          const step = sm((lf - 82) / 10);
          legs = stand(18 + 12 * step, -6 - 64 * step, 22 * Math.sin(Math.PI * clamp((lf - 82) / 10)));
          headTilt = -5 * e; ex = lf < 96 ? "scheme" : lf < 118 ? "angry" : "pained";
        } else {
          // the snap: resistance gone, the hands fly back and up with the piece, the body falls back two steps and
          // catches itself, overshoots forward a little, settles, then looks at what is in its hands
          const back = moveAt(PULLER, [PULLER[0], 0, PULLER[2] + 0.3], NEW_SNAP + 2, NEW_SNAP + 20, 0.2);
          base = back(lf);
          const g = gait(back, lf, NEW_SNAP + 2, NEW_SNAP + 20, { stride: 0.7 });
          legs = { near: [300 + 30 - g.feet.near.x, 965 - g.feet.near.h, 0], far: [300 - 70 - g.feet.far.x * 0.9, 965 - g.feet.far.h, 0] };
          const d = lf - NEW_SNAP, fly = sm(d / 6), drop = sm((d - 14) / 14);
          lean = d < 4 ? -22 - 8 * sm(d / 4) : d < 22 ? lerp(-30, -6, sm((d - 4) / 18)) : -6 * (1 - sm((d - 22) / 8)) + 5 * Math.exp(-Math.max(0, d - 26) / 6) * Math.sin(Math.max(0, d - 26) * 0.35);
          crouch = 0.4 * (1 - sm((d - 20) / 16));
          const snapN = gripN(bar.th), snapF = gripF(bar.th);
          const flyTo = (h: V3, up: number): V3 => [h[0], h[1] + 0.18 * up, h[2] + 0.32 * fly];
          const hold = (side: number): V3 => [base[0], (side > 0 ? 1.0 : 1.16) + 0.08 * sm((d - 40) / 12), base[2] - (side > 0 ? 0.26 : 0.42)];
          hN = lf < NEW_SNAP + 14 ? flyTo(snapN, fly) : (() => { const a = flyTo(snapN, 1), b = hold(1); return [lerp(a[0], b[0], drop), lerp(a[1], b[1], drop), lerp(a[2], b[2], drop)] as V3; })();
          hF = lf < NEW_SNAP + 14 ? flyTo(snapF, fly) : (() => { const a = flyTo(snapF, 1), b = hold(-1); return [lerp(a[0], b[0], drop), lerp(a[1], b[1], drop), lerp(a[2], b[2], drop)] as V3; })();
          headTilt = d < 30 ? -6 : 12 * sm((d - 34) / 10);
          ex = d < 12 ? "shock" : d < 44 ? "wow" : "joy";
          pieceAt(hN, hF);
          // the piece continues past the top hand: pivot it a little longer through the far hand
        }
        const hn = hN!, hf = hF!;
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "stand", legs, crouch, lean, headTilt, expr: ex, reachNear: onCard(cam, base, hn), reachFar: onCard(cam, base, hf), grip: true,
          blink: Math.max(idB.blink, changeBlink(lf, [96, 118, NEW_SNAP, NEW_SNAP + 12])), breath: idB.breath * (lf > 96 && lf < NEW_SNAP ? 0 : 1), light: L, seed: SB }));
        place(baker, base, { sx: lf < 51 ? tr.sx : 1 });
      }

      // ======================= 6. climb up, then down a rope =======================
      function climbTest(old: boolean, lf: number) {
        if (old) {
          // as in the short: the card squashes up onto the block, stands, glides to the rope and slides down it
          const pos = climbOldBase(lf), sq = lf >= 20 && lf < 34 ? Math.sin(Math.PI * (lf - 20) / 14) : 0;
          baker.draw((p) => OLD.bodyFront(p, BAKER, { mode: lf > 20 && lf < 34 ? "stroll" : "stand", phase: lf * 0.08, amp: sq, expr: lf < 60 ? "scheme" : "joy", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, pos, { sx: 1 - 0.42 * sq, sy: 1 - 0.4 * sq, floorY: pos[1] > 0.01 && pos[1] < BLOCK.top - 0.01 ? -9 : pos[1] + 0.008, air: lf > 70 && lf < 110 });
          return;
        }
        const base = climbBase(lf), D = (w: V3) => onCard(cam, base, w);
        let lean = 0, crouch = 0, headTilt = 0, ex: NEW.Expr = "neutral", air = false, floorY = base[1] + 0.008;
        let hN: V3 | undefined, hF: V3 | undefined, legs: { near: [number, number, number]; far: [number, number, number] } | undefined, feet: OLD.Feet | undefined;
        const edgeN: V3 = [BLOCK.x0 + 0.03, BLOCK.top + 0.01, CLIMB_Z + 0.04], edgeF: V3 = [BLOCK.x0 + 0.06, BLOCK.top + 0.01, CLIMB_Z - 0.04];
        const ank = (w: V3, pitch = 0): [number, number, number] => { const q = D(w); return [q[0], q[1] - 8, pitch]; };
        const handLerp = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 0.1 * Math.sin(Math.PI * k), lerp(a[2], b[2], k)];
        const restH = (side: number): V3 => [base[0] - 0.02 - 0.06 * side, base[1] + 0.82, base[2]];
        if (lf < 44) {
          const g = gait(climbWalk, lf, CW.f0, CW.f1);
          feet = g.feet; lean = startStop(lf, CW.f0, CW.f1) * 0.7;
          headTilt = -14 * sm((lf - 31) / 7); crouch = 0.42 * sm((lf - 37) / 7);
          if (lf >= 36) { const k = sm((lf - 36) / 7); hN = handLerp(restH(1), [base[0] - 0.22, base[1] + 0.75, base[2]], k); hF = handLerp(restH(-1), [base[0] - 0.25, base[1] + 0.8, base[2]], k); }
          ex = lf < 31 ? "neutral" : "scheme";
        } else if (lf < 134) {
          // hop to the edge, hang, foot up on the face, pull up (slow start: weight), knee onto the top
          const k = sm((lf - 44) / 7);
          hN = handLerp([base[0] - 0.22, base[1] + 0.75, base[2]], edgeN, k); hF = handLerp([base[0] - 0.25, base[1] + 0.8, base[2]], edgeF, sm((lf - 46) / 7));
          air = lf > 46; floorY = -9;
          crouch = lf < 52 ? 0.42 * (1 - sm((lf - 44) / 5)) : 0.35;
          lean = lf < 70 ? 6 : lf < 100 ? lerp(6, 34, sm((lf - 70) / 30)) : lerp(34, 18, sm((lf - 100) / 18));
          // feet: hanging -> near foot on a low hold -> far foot on a higher hold -> near foot up onto the top (a mantle) ->
          // far foot up beside it; then he stands up on the top as the hands come off the edge
          const footN: V3 = [BLOCK.x0 - 0.05, 0.45, CLIMB_Z], footF: V3 = [BLOCK.x0 - 0.05, 0.8, CLIMB_Z];
          const hangN = D([base[0] + 0.02, base[1] - 0.05, base[2]]), hangF = D([base[0] - 0.03, base[1] - 0.02, base[2]]);
          const nA = D(footN), fA = D(footF), nTopP = D([BLOCK.x0 + 0.14, BLOCK.top + 0.03, CLIMB_Z]), fTopP = D([BLOCK.x0 + 0.04, BLOCK.top + 0.03, CLIMB_Z]);
          const mv = (a: P2, b: P2, k: number, lift: number, pitch: number): [number, number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - 8 - lift * Math.sin(Math.PI * k), pitch * k];
          const nUp = sm((lf - 60) / 9), fUp = sm((lf - 80) / 8), nTop = sm((lf - 92) / 14), fTop = sm((lf - 104) / 12);
          legs = { near: nTop > 0 ? mv(nA, nTopP, nTop, 60, 0) : mv(hangN, nA, nUp, 40, 20), far: fTop > 0 ? mv(fA, fTopP, fTop, 50, 0) : mv(hangF, fA, fUp, 40, 25) };
          if (lf >= 118) { // standing up on the top: the hands come off the edge, the legs straighten under him
            const u = sm((lf - 118) / 14); crouch = 0; lean = lerp(18, 0, u) + 4 * Math.sin(Math.PI * u);
            legs = { near: [nTopP[0], nTopP[1] - 8, 0], far: [fTopP[0], fTopP[1] - 8, 0] };
            hN = handLerp(edgeN, restH(1), u); hF = handLerp(edgeF, restH(-1), u); air = false; floorY = BLOCK.top + 0.008;
          }
          headTilt = lf < 70 ? -10 : -4; ex = lf < 70 ? "scheme" : lf < 118 ? "pained" : "joy";
        } else if (lf < 180) {
          floorY = BLOCK.top + 0.008;
          if (lf < 158) { const g = gait(topWalk, lf, TOPW.f0, TOPW.f1, { stride: 0.6 }); feet = g.feet; ex = "scheme"; lean = startStop(lf, TOPW.f0, TOPW.f1) * 0.6; }
          // reach out to the rope, crouch, then swing onto it (feet come off the top and pinch the rope below the hands)
          const k = sm((lf - 154) / 8), sw = sm((lf - 166) / 14);
          const gripA: V3 = [ROPE.x - 0.02, 2.5, CLIMB_Z + 0.03], gripB: V3 = [ROPE.x - 0.02, 2.28, CLIMB_Z - 0.03];
          if (lf >= 150) { hN = handLerp(restH(1), gripA, k); hF = handLerp(restH(-1), gripB, sm((lf - 157) / 8)); lean = 14 * k * (1 - sw); crouch = 0.3 * k * (1 - sw); headTilt = -8 * k; ex = "scheme"; }
          if (lf >= 166) {
            air = true; floorY = -9;
            const fN = D([ROPE.x - 0.06, base[1] + 0.32, CLIMB_Z]), fF = D([ROPE.x - 0.04, base[1] + 0.26, CLIMB_Z]), st = D([base[0], BLOCK.top, CLIMB_Z]);
            legs = { near: [lerp(st[0] + 18, fN[0], sw), lerp(st[1] - 8, fN[1] - 8, sw), 30 * sw], far: [lerp(st[0] - 6, fF[0], sw), lerp(st[1] - 8, fF[1] - 8, sw), 20 * sw] };
            crouch = 0.3 * sw;
          }
        } else if (lf < DROP0) {
          // hand over hand: the top hand lets go and grips below the other, then the body lowers 0.3 m on both hands;
          // the feet pinch the rope on a knot and slide down with the body
          air = true; floorY = -9; ex = "pained";
          const i = Math.min(ROPE_N - 1, Math.floor((lf - R0) / ROPE_STEP)), w = (lf - R0) - i * ROPE_STEP, [a0, b0] = ropeGrips(i), k = sm(w / 9);
          // grips: hand A (near) moves on even steps, B (far) on odd steps, each to 0.15 m below the other hand
          const yA = i % 2 === 0 ? lerp(a0, b0 - 0.15, k) + 0.06 * Math.sin(Math.PI * k) : a0, yB = i % 2 === 1 ? lerp(b0, a0 - 0.15, k) + 0.06 * Math.sin(Math.PI * k) : b0;
          hN = [ROPE.x - 0.02, yA, CLIMB_Z + 0.03]; hF = [ROPE.x - 0.02, yB, CLIMB_Z - 0.03];
          const fN = D([ROPE.x - 0.06, base[1] + 0.32, CLIMB_Z]), fF = D([ROPE.x - 0.04, base[1] + 0.26, CLIMB_Z]);
          legs = { near: [fN[0], fN[1] - 8, 30], far: [fF[0], fF[1] - 8, 20] }; crouch = 0.3;
          headTilt = 8 * Math.sin(Math.PI * clamp(w / ROPE_STEP)); // he glances down at each step
        } else {
          // the last drop: let go, land with bent knees (squash), straighten (recovery)
          const d = lf - DROP0, land = 10, [ga, gb] = ropeGrips(ROPE_N);
          crouch = d < land ? 0.2 : 0.55 * Math.exp(-(d - land) / 5);
          ex = d < land ? "wow" : "joy"; air = d < land - 1; floorY = air ? -9 : 0.008;
          if (d < land) { legs = { near: [318, 945, 15], far: [292, 950, 10] }; const k = sm(d / 4); hN = handLerp([ROPE.x - 0.02, ga, CLIMB_Z + 0.03], restH(1), k); hF = handLerp([ROPE.x - 0.02, gb, CLIMB_Z - 0.03], restH(-1), k); }
          lean = d < land ? 0 : 8 * Math.exp(-(d - land) / 6);
        }
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: feet ? "walk" : "stand", feet, legs, crouch, lean, headTilt, expr: ex,
          reachNear: hN ? D(hN) : undefined, reachFar: hF ? D(hF) : undefined, grip: !!hN, armsOver: !!hN && hN[1] > base[1] + 1.15, blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
        place(baker, base, { floorY, air });
      }
    },
  };
};

