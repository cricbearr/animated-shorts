// CHARACTER ACTING BENCH v2 world (composition CharacterActingBench in ActingBench.tsx). Every test runs twice in the
// same set from the same lens: CURRENT (the shared rig as the shorts use it, or bench v1 where the rig cannot do it),
// then PROPOSED: the pose library (rig/toon.ts: front, 3/4, side, 3/4 rear, rear), the locomotion plan
// (rig/locomotion.ts) and the acting helpers (rig/acting2.ts). Nothing here touches shared code.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { StageLight, PRESETS, roomLight, ShotLight } from "../../shared/render/lighting";
import { LitCard, SU } from "../../shared/actor/card";
import { setCardLight } from "../../shared/actor/cardlit";
import * as OLD from "../../shared/actor/toon";
import * as NEW from "./rig/toon";
import { gait, idle, gestureK, talkShape, changeBlink, moveAt, Word } from "../../shared/actor/acting";
import { onCard, bodyK, follow, turn, sm, lerp, P2 } from "./rig/acting2";
import { planGait, sideLegs } from "./rig/locomotion";
import { buildBench } from "./scene";
import { TOTAL, FPS, segAt, camAt, PRESET, SUN, ROOM, WIN, DOOR, TURN_AT, yawAt, WALK3, RUN, runAt, BAKER_AT, JAILER_AT, CLIP0, GRILLE as G, PULLER, ROPE, ROPE_BASE, V3 } from "./story";

const BAKER: OLD.Outfit = { build: "lean", skin: "#e8bf98", hat: "toque", hair: "#3a2a20", jacket: "#ece4d2", buttons: "#b8a888", armInk: true, pants: "#6e5a48", boots: "#4a3426" };
const JAILER: OLD.Outfit = { build: "stout", skin: "#d49a72", hat: "cap", cap: "#2e3f55", jacket: "#43607e", buttons: "#d8b455", belt: "#2a2220", armInk: true, pants: "#2e3240", boots: "#241c18", moustache: "#3a2618", bushy: true };
const SB = 5, SJ = 43;

// the dialogue clip's words (soupbars voice, 15.45 s on): the baker's question, the jailer's reply
const W = (w: string, s: number, e: number): Word => ({ w, s: s - CLIP0, e: e - CLIP0 });
const ASK = [W("Could", 15.69, 16.25), W("I", 16.25, 16.35), W("get", 16.35, 16.47), W("extra", 16.47, 16.75), W("salt?", 16.75, 17.25)];
const REPLY = [W("Salt?", 17.52, 18.58), W("Take", 18.98, 19.07), W("the", 19.07, 19.23), W("whole", 19.23, 19.39), W("jar.", 19.39, 19.71)];
const fr = (s: number) => Math.round((s - CLIP0) * FPS);

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const INTERIORS = [roomLight("sunlit", ROOM, [
  { wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1, kind: "window" },
  { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door" },
], { patches: [{ c: [-1.6, 0, -2.0], w: 1.5, d: 1.2, yaw: 0.35 }], bounceAt: [-1.2, 0.35, -2.0] })];
const SHOT: Record<string, ShotLight> = {
  turn: { place: 0, shadow: { c: [-0.2, 1, -2.3], r: 1.8 } }, walk: { place: 0, shadow: { c: [-0.1, 1, -2.5], r: 2.6 } },
  run: { place: 0, shadow: { c: [0, 1, -2.2], r: 3.6 } }, talk: { place: 0, shadow: { c: [0, 1.1, -2.5], r: 2.2 } },
  pull: { place: 0, shadow: { c: [-0.9, 1.1, -2.9], r: 2.0 } }, reach: { place: 0, shadow: { c: [1.5, 1.2, -3.2], r: 2.0 } },
  rope: { place: 0, shadow: { c: [1.5, 1.4, -3.2], r: 2.4 } },
};

// ---------------- the pose library: which authored drawing a yaw uses ----------------
/** yaw in degrees: 0 front, 45 3/4, 90 side, 135 3/4 rear, 180 rear (+ = toward screen-right). The front drawing covers
 *  |yaw| <= 67.5 (turn = yaw / 45), the side drawing 67.5..112.5, the rear drawing beyond (turn = (180 - |yaw|) / 45) */
const poseOf = (yaw: number) => {
  const a = Math.abs(yaw), sg = Math.sign(yaw) || 1;
  if (a <= 67.5) return { kind: "front" as const, turn: yaw / 45, mirror: false };
  if (a < 112.5) return { kind: "side" as const, turn: 0, mirror: sg < 0 };
  return { kind: "back" as const, turn: (sg * (180 - a)) / 45, mirror: false };
};

// ---------------- positions that drive the following cameras ----------------
const walk3 = moveAt(WALK3.a, WALK3.b, WALK3.f0, WALK3.f1, 0.3);
const keys = (k: [number, number, number][], lf: number): [number, number] => { // piecewise eased [frame, a, b]
  if (lf <= k[0][0]) return [k[0][1], k[0][2]];
  for (let i = 0; i < k.length - 1; i++) if (lf <= k[i + 1][0]) { const u = sm((lf - k[i][0]) / (k[i + 1][0] - k[i][0])); return [lerp(k[i][1], k[i + 1][1], u), lerp(k[i][2], k[i + 1][2], u)]; }
  return [k[k.length - 1][1], k[k.length - 1][2]];
};
const k1 = (k: [number, number][], lf: number) => keys(k.map(([f, a]) => [f, a, 0]), lf)[0];

// rope, proposed: the body's base height through the climb (local frames)
const ROPE_Y: [number, number][] = [[0, 0], [36, 0], [42, 0.2], [48, 0.3], [70, 0.3], [80, 0.65], [104, 0.65], [116, 1.0], [164, 1.0], [180, 0.67], [194, 0.67], [214, 0.34], [228, 0], [300, 0]];
const ropeY = (lf: number) => k1(ROPE_Y, lf);
const ropeOldY = (lf: number) => k1([[0, 0], [20, 0], [50, 1.0], [70, 1.0], [110, 0], [120, 0]], lf);
const follow3 = (f: number): V3 => {
  const s = segAt(f), lf = f - s.a;
  if (s.id === "run") { const a = runAt(lf - 4), b = runAt(lf - 14); return [(a[0] + b[0]) / 2, 0, a[2]]; }
  if (s.id === "rope") return [0, s.old ? ropeOldY(lf - 6) : ropeY(lf - 6), 0];
  return [0, 0, 0];
};

// ---------------- the bar ----------------
const OLD_SNAP = 72, NEW_SNAP = 160;
/** proposed: the bar gives in three pulls and springs back a little between them (resistance) */
const barTh = (old: boolean, lf: number) => {
  const D = Math.PI / 180;
  if (old) return 17 * D * sm((lf - 35) / 34);
  const pull = (a: number, b: number, to: number, from: number) => lerp(from, to, sm((lf - a) / (b - a))) - (lf > b ? 1.2 * Math.exp(-(lf - b) / 5) * Math.sin((lf - b) * 0.9) : 0);
  const th = lf < 104 ? 0 : lf < 120 ? pull(104, 118, 5, 0) : lf < 140 ? pull(122, 138, 11, 4.2) : pull(142, NEW_SNAP, 17, 10.2);
  return Math.max(0, th) * D;
};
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
      setCardLight(light.apply(scene, cam, SHOT[s.id]));
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), sv = v3.set(...light.sunDir);
      const L = Math.round(Math.atan2(-sv.y, sv.dot(right)) / (Math.PI / 4)) * (Math.PI / 4), sun = light.sunDir;
      jailer.visible = false; baker.visible = true;
      const idB = idle(t, SB), idJ = idle(t, SJ);
      const place = (card: LitCard, pos: V3, o: { mirror?: boolean; floorY?: number; sx?: number; sy?: number; air?: boolean; scale?: number } = {}) => {
        card.visible = true;
        card.place(pos, cam, sun, { floorY: o.floorY ?? 0.008, mirror: o.mirror, scale: o.scale });
        if (o.sx !== undefined || o.sy !== undefined) for (const m of [card.card, card.caster]) { m.scale.x *= o.sx ?? 1; m.scale.y *= o.sy ?? 1; }
        if (o.air) { card.pool.visible = false; card.cores.forEach((x) => (x.visible = false)); }
      };
      /** draw a character at a yaw through the pose library; front/back options apply to the front and rear drawings,
       *  side options to the side drawing */
      const drawYaw = (card: LitCard, o: OLD.Outfit, seed: number, pos: V3, yaw: number, headYaw: number, fo: NEW.FrontOpts, so: Parameters<typeof NEW.bodySide>[2]) => {
        const P = poseOf(yaw);
        if (P.kind === "side") card.draw((p) => NEW.bodySide(p, o, { light: L, seed, ...so }));
        else card.draw((p) => NEW.bodyFront(p, o, { light: L, seed, ...fo, turn: P.turn, back: P.kind === "back", headTurn: P.kind === "front" ? clamp(headYaw / 45, -1.5, 1.5) : P.turn }));
        place(card, pos, { mirror: P.mirror });
        return P;
      };
      // the bar
      const pullOn = s.id === "pull", th = pullOn ? barTh(s.old, lf) : 0, snapped = pullOn && lf >= (s.old ? OLD_SNAP : NEW_SNAP);
      dyn.barLow.rotation.x = th; dyn.barLow.scale.y = 1 / Math.cos(th);
      dyn.barUp.rotation.x = -th; dyn.barUp.scale.y = 1 / Math.cos(th); dyn.barUp.visible = !snapped;
      dyn.barPiece.visible = snapped;

      ({ turn: turnTest, walk: walkTest, run: runTest, talk: talkTest, pull: pullTest, reach: reachTest, rope: ropeTest } as Record<string, (old: boolean, lf: number) => void>)[s.id](s.old, lf);
      return { dof: { cInf: 0, focus: [0, 1.2, -2.4] } };

      // ======================= 1. turn =======================
      function turnTest(old: boolean, lf: number) {
        if (old) {
          // the current way: a card flip (the drawing narrows to an edge and opens as the other view)
          const flips = [20, 46, 60, 80], i = flips.filter((x) => lf >= x).length, side = i % 2 === 1, tr = flips.map((x) => turn(lf, x)).find((x) => x.k > 0 && x.k < 1);
          if (side) baker.draw((p) => OLD.bodySide(p, BAKER, { mode: "stand", expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          else baker.draw((p) => OLD.bodyFront(p, BAKER, { mode: "stand", expr: "neutral", blink: idB.blink, breath: idB.breath, tilt: idB.tilt, headTilt: idB.headTilt, light: L, seed: SB }));
          place(baker, TURN_AT, { mirror: i >= 3 && side, sx: tr ? tr.sx : 1 });
          return;
        }
        // authored poses with eased turns between them: the eyes lead (look), the head leads the body by 3 frames, the
        // body dips a little while it turns, and the arms swing out and settle (follow-through)
        const yaw = yawAt(lf), hy = yawAt(lf + 3), vel = (yawAt(lf + 1) - yawAt(lf - 1)) / 2, velL = (yawAt(lf - 2) - yawAt(lf - 4)) / 2;
        const dip = 7 * clamp(Math.abs(vel) / 8), sw = clamp(-velL / 10, -0.6, 0.6) + 0.5 * follow((x) => clamp(-(yawAt(x) - yawAt(x - 2)) / 20, -0.6, 0.6), lf);
        drawYaw(baker, BAKER, SB, TURN_AT, yaw, hy,
          { mode: "stand", expr: "neutral", look: clamp((yawAt(lf + 5) - yaw) / 20, -1, 1), hipDrop: dip, swing: sw, blink: Math.max(idB.blink, Math.abs(vel) > 6 ? 0.5 : 0), breath: idB.breath, tilt: idB.tilt * 0.6, headTilt: idB.headTilt * 0.6 },
          { mode: "stand", expr: "neutral", hipDrop: dip, blink: idB.blink, breath: idB.breath });
      }

      // ======================= 2. walk, three-quarter view =======================
      function walkTest(old: boolean, lf: number) {
        const pos = walk3(clamp(lf, WALK3.f0, WALK3.f1));
        if (old) {
          const g = gait(walk3, lf, WALK3.f0, WALK3.f1);
          baker.draw((p) => OLD.bodyFront(p, BAKER, { mode: "stroll", lift: 42, phase: g.phase, amp: g.amp, expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, pos);
          return;
        }
        // the locomotion plan's footholds on the floor, each foot beside the path, projected onto a card plane moved just
        // in front of the nearest foot (and the drawing raised on the card), so a planted foot stays put on the floor
        const g = planGait("walk3", walk3, WALK3.f0, WALK3.f1, { stride: 0.85 })(lf);
        const dx = WALK3.b[0] - WALK3.a[0], dz = WALK3.b[2] - WALK3.a[2], dl = Math.hypot(dx, dz), d: [number, number] = [dx / dl, dz / dl], perp: [number, number] = [-d[1], d[0]];
        const footW = (fs: { s: number; h: number }, side: number): V3 => [WALK3.a[0] + d[0] * fs.s + perp[0] * 0.075 * side, fs.h, WALK3.a[2] + d[1] * fs.s + perp[1] * 0.075 * side];
        const FA = footW(g.A, 1), FB = footW(g.B, -1), cp = cam.position, hd = Math.hypot(cp.x - pos[0], cp.z - pos[2]), tc = [(cp.x - pos[0]) / hd, (cp.z - pos[2]) / hd];
        const ahead = Math.max(0, ...[FA, FB].map((q) => (q[0] - pos[0]) * tc[0] + (q[2] - pos[2]) * tc[1])) + 0.03, k = (hd - ahead) / hd;
        const base: V3 = [cp.x + (pos[0] - cp.x) * k, cp.y + (pos[1] - cp.y) * k, cp.z + (pos[2] - cp.z) * k];
        const yaw = Math.atan2(cp.x - pos[0], cp.z - pos[2]), sPerp = Math.sign(Math.cos(yaw) * perp[0] - Math.sin(yaw) * perp[1]) || 1;
        const a = onCard(cam, base, FA, false, k), b = onCard(cam, base, FB, false, k);
        const [Lp, Rp, hl, hr, stl, str] = sPerp > 0 ? [b, a, g.B.h, g.A.h, g.B.stance, g.A.stance] : [a, b, g.A.h, g.B.h, g.A.stance, g.B.stance];
        const DROP = 70, U = 1 / SU;
        const plant = { l: [Lp[0], Lp[1] - 10 + DROP, hl * U] as [number, number, number], r: [Rp[0], Rp[1] - 10 + DROP, hr * U] as [number, number, number] };
        // weight over the standing foot (hips shift toward it), arms against the legs, a lean into the walk
        const wl = stl ? 1 : 0.2, wr = str ? 1 : 0.2, hs = 0.3 * ((wl * Lp[0] + wr * Rp[0]) / (wl + wr) - 300);
        const sw = clamp((g.A.s - g.B.s) / 0.35, -1, 1) * 0.9 * sm(g.v / 0.4);
        baker.draw((p) => { p.g.translate(0, -DROP); NEW.bodyFront(p, BAKER, { mode: "stand", turn: -1, headTurn: -1.05, plant: { l: [plant.l[0], plant.l[1] - DROP, plant.l[2]], r: [plant.r[0], plant.r[1] - DROP, plant.r[2]] },
          hipShift: hs, hipDrop: g.hipDrop * 0.9, swing: sw, tilt: -0.45 * g.lean - 0.6 * follow((x) => planGait("walk3", walk3, WALK3.f0, WALK3.f1, { stride: 0.85 })(x).lean, lf) + idB.tilt * (1 - sm(g.v / 0.4)),
          headTilt: idB.headTilt * 0.5 + 0.08 * g.hipDrop, look: -0.4, expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }); });
        place(baker, [base[0], base[1] - DROP * SU * k, base[2]], { scale: k, floorY: 0.008 });
      }

      // ======================= 3. walk -> run -> stop =======================
      function runTest(old: boolean, lf: number) {
        const pos = runAt(lf);
        if (old) {
          const g = gait(runAt, lf, RUN.f0, RUN.f1);
          baker.draw((p) => OLD.bodySide(p, BAKER, { mode: g.mode, feet: g.feet, expr: "neutral", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, pos);
          return;
        }
        const plan = planGait("run", runAt, RUN.f0, RUN.f1), g = plan(lf);
        const leanF = follow((x) => plan(x).lean, lf, 1.8, 0.4);
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "stand", legs: sideLegs(g), hipDrop: g.hipDrop, lean: g.lean + 0.8 * leanF, armAng: { near: g.armNear, far: g.armFar },
          headTilt: -0.4 * g.lean + 1.2 * leanF + 0.05 * g.hipDrop, expr: g.runK > 0.5 ? "stern" : g.v > 0.2 ? "neutral" : "smile", blink: idB.blink, breath: idB.breath * (1 - g.runK), light: L, seed: SB }));
        place(baker, pos);
      }

      // ======================= 4+5. dialogue and reaction =======================
      function talkTest(old: boolean, lf: number) {
        const tt = lf / FPS, ask = talkShape(ASK, tt), reply = talkShape(REPLY, tt);
        const could = fr(15.69), extra = fr(16.47), qEnd = fr(17.25), saltR = fr(17.52), take0 = fr(18.98), jarEnd = fr(19.71);
        if (old) {
          const g = gestureK(lf, could - 6, 150);
          baker.draw((p) => OLD.bodySide(p, BAKER, { mode: "stand", expr: "smile", talk: ask, gesture: g > 0 ? { name: "palm", k: g, t } : undefined, blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, BAKER_AT);
          jailer.draw((p) => OLD.bodyFront(p, JAILER, { mode: "stand", expr: lf < take0 ? "laugh" : "grin", look: -0.4, talk: reply, blink: idJ.blink, breath: idJ.breath, tilt: idJ.tilt, headTilt: idJ.headTilt, light: L, seed: SJ }));
          place(jailer, JAILER_AT);
          return;
        }
        // the baker, three-quarter toward the jailer. Anticipation: a small rock back with a breath in; the ask: the torso
        // leans toward him, the head cocks on "salt?", the near hand opens palm-up on "extra" and holds through the
        // question, then drops with the follow-through; the laugh pushes him back a beat later (shoulders drop, the head
        // turns a little away); "take the whole jar" turns him back, surprised
        const rock = -1.8 * Math.sin(Math.PI * clamp((lf - (could - 12)) / 9));
        const lean = 4 * bodyK(lf, could - 3, qEnd + 4, 9, 16) - 3 * bodyK(lf, saltR + 6, take0 + 2, 5, 18);
        const gB = gestureK(lf, extra - 6, qEnd + 4), away = bodyK(lf, saltR + 6, take0 + 4, 6, 10);
        const exB: NEW.Expr = lf < saltR + 6 ? "smile" : lf < take0 + 8 ? "worry" : lf < take0 + 22 ? "wow" : "nervous";
        baker.draw((p) => NEW.bodyFront(p, BAKER, { mode: "stand", turn: 1, headTurn: 1.15 - 0.5 * away, look: 1.1 - 0.6 * away, tilt: rock + lean + idB.tilt * 0.4,
          headTilt: 6 * bodyK(lf, extra + 2, qEnd + 6, 6, 12) - 3 * away + idB.headTilt * 0.4, shoulders: 0.15 * Math.sin(Math.PI * clamp((lf - (could - 12)) / 9)) + 0.22 * bodyK(lf, extra + 4, qEnd + 2, 6, 10) - 0.25 * away,
          expr: exB, talk: ask, gesture: gB > 0 ? { name: "palm", k: gB, side: 1, t } : undefined, blink: Math.max(idB.blink, changeBlink(lf, [saltR + 6, take0 + 8, take0 + 22])), breath: idB.breath, light: L, seed: SB }));
        place(baker, BAKER_AT);
        // the jailer, three-quarter toward the baker. Still while he listens (eyes on him, head cocked); a take after the
        // question: eyes (2 f), head back (5 f), shoulders up (8 f); the laugh: leans away, shoulders bounce, a hand on
        // his belly; "take the whole jar": leans in, offers an open hand, holds, then settles back
        const tkH = sm((lf - qEnd - 5) / 5), tkS = sm((lf - qEnd - 8) / 6);
        const laughK = bodyK(lf, saltR, take0 - 2, 4, 10), bounce = laughK * Math.abs(Math.sin((lf - saltR) * 0.5));
        const offer = bodyK(lf, take0 - 3, jarEnd + 8, 8, 14), gJ = gestureK(lf, take0 - 6, jarEnd + 6), belly = bodyK(lf, saltR + 2, take0 - 4, 6, 8);
        const exJ: NEW.Expr = lf < qEnd + 2 ? "neutral" : lf < saltR ? "doubt" : lf < take0 - 2 ? "laugh" : "grin";
        jailer.draw((p) => NEW.bodyFront(p, JAILER, { mode: "stand", turn: -1, headTurn: -1.1 - 0.25 * offer + 0.4 * laughK, look: -1.2 * (1 - 0.6 * laughK), expr: exJ, talk: reply,
          headTilt: -4 * bodyK(lf, could + 6, qEnd, 10, 10) + 4 * tkH * (1 - laughK) * (1 - offer) + 3 * bounce + idJ.headTilt * 0.4,
          tilt: 5 * laughK + 1.2 * bounce - 5 * offer + 1.5 * tkH * (1 - laughK) * (1 - offer) + idJ.tilt * 0.4, shoulders: 0.35 * tkS * (1 - offer) * (1 - laughK) + 0.4 * bounce,
          gesture: gJ > 0 ? { name: "palm", k: gJ, side: -1, t } : belly > 0 ? { name: "chest", k: belly, side: 1, t } : undefined,
          blink: Math.max(idJ.blink, changeBlink(lf, [qEnd + 2, saltR, take0 - 2])), breath: idJ.breath, light: L, seed: SJ }));
        place(jailer, JAILER_AT);
      }

      // ======================= 6. grab, pull, break =======================
      function pullTest(old: boolean, lf: number) {
        const pieceAt = (a: V3, b: V3) => {
          const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize();
          dyn.barPiece.position.copy(A.clone().add(d.clone().multiplyScalar(0.35))); dyn.barPiece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        };
        if (old) {
          const ex: OLD.Expr = lf < 30 ? "scheme" : lf < 45 ? "angry" : lf < OLD_SNAP ? "pained" : lf < OLD_SNAP + 14 ? "wow" : "joy";
          baker.draw((p) => OLD.bodyFront(p, BAKER, { mode: "stand", expr: ex, blink: idB.blink, breath: idB.breath, tilt: idB.tilt, headTilt: idB.headTilt, light: L, seed: SB }));
          place(baker, PULLER);
          if (lf >= OLD_SNAP) pieceAt([PULLER[0] + 0.05, 1.25, PULLER[2] - 0.12], [PULLER[0] - 0.05, 1.62, PULLER[2] - 0.32]);
          return;
        }
        // 0-58: he notices the bar (eyes, then head), checks over each shoulder (the head leads the body; the body turns a
        // little with it), then turns to it through the 3/4 pose into the side view
        if (lf < 58) {
          const bodyY = k1([[0, 0], [16, 15], [26, -12], [36, -12], [44, 20], [50, 45], [58, 90]], lf), headY = k1([[0, 0], [10, 0], [16, 45], [24, -62], [34, -62], [40, 55], [46, 50], [58, 90]], lf);
          drawYaw(baker, BAKER, SB, PULLER, bodyY, headY, { mode: "stand", expr: lf < 16 ? "neutral" : "scheme", look: clamp(k1([[0, 0], [8, 1], [21, -1.2], [37, 1.2], [58, 1]], lf), -1.3, 1.3), shoulders: 0.4 * sm((lf - 20) / 6) * (1 - sm((lf - 46) / 8)),
            blink: Math.max(idB.blink, changeBlink(lf, [16])), breath: idB.breath, tilt: idB.tilt * 0.5, headTilt: idB.headTilt * 0.5 }, { mode: "stand", expr: "scheme", blink: idB.blink });
          return;
        }
        let base = PULLER, lean = 0, crouch = 0, headTilt = 0, shoulder = 0, ex: NEW.Expr = "scheme", grip = false;
        let hN: V3, hF: V3, legs: { near: [number, number, number]; far: [number, number, number] } | undefined, armAng: { near: [number, number]; far: [number, number] } | undefined;
        const stand = (nearX: number, farX: number, farLift = 0): typeof legs => ({ near: [300 + nearX, 965, 0], far: [300 + farX, 965 - farLift, farLift > 0 ? 10 : 0] });
        const rest = (side: number): V3 => [base[0], 0.86, base[2] - 0.06 - 0.03 * side];
        const gripN = (b: number) => onBar(b, 1.06), gripF = (b: number) => onBar(b, 1.26);
        if (lf < NEW_SNAP) {
          // anticipation (crouch, rock back, hands back) -> reach in an arc -> contact: the hands settle and close before
          // any force -> the feet set (back foot steps back) -> three pulls: lean back, shoulders up, the bar gives a
          // little each time and springs back between them, so the body is drawn forward again (resistance)
          const pulls = [[104, 118], [122, 138], [142, NEW_SNAP]] as const;
          const pk = pulls.map(([a, b]) => bodyK(lf, a, b, 6, 5)).reduce((x, y) => Math.max(x, y), 0), effort = sm((lf - 100) / 60);
          crouch = 0.25 * sm((lf - 58) / 8) + 0.12 * sm((lf - 88) / 10) + 0.1 * effort;
          lean = -4 * Math.sin(Math.PI * clamp((lf - 58) / 12)) + 2 * Math.sin(Math.PI * clamp((lf - 80) / 8)) - 6 * sm((lf - 90) / 10) - (8 + 7 * effort) * pk + (pk > 0.7 && lf > 142 ? 1.3 * Math.sin(lf * 2.2) : 0);
          shoulder = 0.55 * pk;
          const reachN = sm((lf - 66) / 9), reachF = sm((lf - 70) / 9), arc = (k: number) => 0.12 * Math.sin(Math.PI * k);
          const toward = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + arc(k), lerp(a[2], b[2], k)];
          const back = (side: number): V3 => { const r = rest(side), k = Math.sin(Math.PI * clamp((lf - 58) / 10)); return [r[0], r[1] + 0.02 * k, r[2] + 0.1 * k]; };
          hN = toward(back(1), gripN(th), reachN); hF = toward(back(-1), gripF(th), reachF);
          grip = lf >= 82;
          const step = sm((lf - 90) / 10);
          legs = stand(18 + 12 * step, -6 - 66 * step, 22 * Math.sin(Math.PI * clamp((lf - 90) / 10)));
          headTilt = -6 * pk + 3 * Math.sin(Math.PI * clamp((lf - 80) / 8)); ex = lf < 82 ? "scheme" : lf < 104 ? "angry" : pk > 0.5 ? "pained" : "angry";
        } else {
          // the break: resistance gone at once. The hands fly back and up with the piece, the body falls back and takes
          // two quick steps to catch itself, the free arm swings out back for balance, the head whips forward then back
          // (overlap), a forward overshoot, settle; then he brings the piece up and looks at it
          const d = lf - NEW_SNAP, back = moveAt(PULLER, [PULLER[0], 0, PULLER[2] + 0.34], NEW_SNAP + 2, NEW_SNAP + 22, 0.15);
          base = back(lf);
          const g = planGait("pullback", back, NEW_SNAP + 2, NEW_SNAP + 22, { stride: 0.8 })(lf), sl = sideLegs(g, -1);
          const st = 1 - sm((d - 2) / 6);
          legs = { near: [sl.near[0] + 30 * st, sl.near[1], 0], far: [sl.far[0] - 72 * st, sl.far[1], 0] };
          const fly = sm(d / 5), drop = sm((d - 26) / 14), up = sm((d - 46) / 14);
          lean = d < 4 ? -22 - 10 * sm(d / 4) : d < 26 ? lerp(-32, -4, sm((d - 4) / 22)) : -4 * (1 - sm((d - 26) / 8)) + 5 * Math.exp(-Math.max(0, d - 28) / 6) * Math.sin(Math.max(0, d - 28) * 0.35);
          crouch = 0.42 * (1 - sm((d - 18) / 18));
          const s0 = gripN(th), s1 = gripF(th), flyTo = (h: V3, k: number): V3 => [h[0], h[1] + 0.2 * k, h[2] + 0.34 * fly];
          const hold = (side: number): V3 => [base[0], (side > 0 ? 1.0 : 1.16) + 0.1 * up, base[2] - (side > 0 ? 0.26 : 0.42) - 0.04 * up];
          const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
          hN = mix(flyTo(s0, fly), hold(1), drop);
          // the far hand lets go of the piece as he stumbles and swings out back for balance, then comes back to it
          const free = sm((d - 4) / 5) * (1 - sm((d - 22) / 10));
          hF = mix(mix(flyTo(s1, fly), hold(-1), drop), [base[0], 1.35, base[2] + 0.42], free);
          headTilt = d < 4 ? 0 : d < 14 ? 10 * Math.sin(Math.PI * (d - 4) / 10) : d < 40 ? -3 : 12 * up;
          shoulder = 0.3 * (1 - fly) + 0.2 * up;
          ex = d < 12 ? "shock" : d < 46 ? "wow" : "joy";
          grip = true;
          pieceAt(hN, free > 0.5 ? [hN[0], hN[1] + 0.3, hN[2] - 0.2] : hF);
        }
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "stand", legs, crouch, lean, headTilt, shoulder, armAng, expr: ex, reachNear: onCard(cam, base, hN), reachFar: onCard(cam, base, hF), grip,
          blink: Math.max(idB.blink, changeBlink(lf, [82, 104, NEW_SNAP, NEW_SNAP + 12, NEW_SNAP + 46])), breath: idB.breath * (lf > 100 && lf < NEW_SNAP ? 0 : 1), light: L, seed: SB }));
        place(baker, base);
      }

      // ======================= 7. reaching overhead =======================
      function reachTest(old: boolean, lf: number) {
        // he reaches up for the rope above his head, one hand and then the other, takes hold, then lets go again
        const base = ROPE_BASE, gN: V3 = [ROPE.x - 0.02, 1.9, ROPE.z + 0.02], gF: V3 = [ROPE.x - 0.03, 1.66, ROPE.z - 0.02];
        const rest = (side: number): V3 => [base[0] - 0.02 * side, 0.85, base[2]];
        const T0 = old ? 10 : 22, kN = sm((lf - T0) / 12) * (1 - sm((lf - (old ? 70 : 96)) / 12)), kF = sm((lf - T0 - 12) / 12) * (1 - sm((lf - (old ? 74 : 100)) / 12));
        const arc = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k) + 0.08 * Math.sin(Math.PI * k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
        const hN = arc(rest(1), gN, kN), hF = arc(rest(-1), gF, kF), up = Math.max(kN, kF);
        if (old) {
          baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "stand", expr: "scheme", reachNear: onCard(cam, base, hN), reachFar: onCard(cam, base, hF), grip: kN > 0.9, armsOver: hN[1] > 1.3, stretch: 2, blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, base);
          return;
        }
        // proposed: the eyes and chin go up first; the elbow comes forward and up so the forearm passes in front of the
        // face's edge, not across it; the hand closes above the hat, the arm drawn behind the head; shoulders rise and he
        // leans back a touch to see; up on his toes for the far reach
        const look = sm((lf - 10) / 8);
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "stand", expr: lf < 10 ? "neutral" : "scheme", headTilt: -12 * look * (1 - sm((lf - 104) / 10)), lean: -4 * up, shoulder: 0.5 * up, elbowUp: true, stretch: 2,
          legs: { near: [306, 965 - 14 * kF, 20 * kF], far: [294, 965 - 14 * kF, 20 * kF] }, hipDrop: -14 * kF,
          reachNear: onCard(cam, base, hN), reachFar: onCard(cam, base, hF), grip: kN > 0.9, blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
        place(baker, base);
      }

      // ======================= 8. rope: climb up, come down =======================
      function ropeTest(old: boolean, lf: number) {
        const RX = ROPE.x, RZ = ROPE.z;
        if (old) {
          // as in the short: the front card glides up the rope and slides back down, nothing touching it
          const y = ropeOldY(lf);
          baker.draw((p) => OLD.bodyFront(p, BAKER, { mode: "stand", expr: lf < 50 ? "scheme" : "joy", blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
          place(baker, [RX - 0.2, y, RZ + 0.06], { air: y > 0.01, floorY: y > 0.01 ? -9 : 0.008 });
          return;
        }
        const y = ropeY(lf), base: V3 = [ROPE_BASE[0], y, RZ], D = (w: V3) => onCard(cam, base, w);
        // hands: authored grips per phase (top hand above the hat, the other at the forehead or chest), moving one at a
        // time; the moving hand arcs out from the rope and back onto it
        const HK: [number, number, number][] = [ // frame, near y, far y
          [0, 0.85, 0.85], [20, 0.85, 0.85], [32, 1.98, 0.85], [40, 1.98, 1.76],
          [78, 1.98, 1.76], [86, 1.98, 2.32], [114, 1.98, 2.32], [122, 2.66, 2.32],
          [150, 2.66, 2.32], [158, 2.04, 2.32], [180, 2.04, 2.32], [188, 2.04, 1.72], [214, 2.04, 1.72], [220, 1.5, 1.72], [232, 1.5, 1.72], [240, 1.5, 0.85], [246, 0.85, 0.85]];
        const [yn, yf] = keys(HK, lf), onRope = (yy: number, side: number, moving: boolean): V3 => yy < 1.0 ? [base[0] - 0.02 * side, 0.85 + y, RZ] : [RX - 0.02 - (moving ? 0.1 : 0), yy, RZ + 0.02 * side];
        const mvN = HK.some(([f], i) => i > 0 && lf > HK[i - 1][0] && lf < f && HK[i - 1][1] !== HK[i][1]), mvF = HK.some(([f], i) => i > 0 && lf > HK[i - 1][0] && lf < f && HK[i - 1][2] !== HK[i][2]);
        const hN = onRope(yn, 1, mvN), hF = onRope(yf, -1, mvF);
        // feet: on the floor -> hanging -> the foot lock (knees up, feet squeezing the rope) -> standing up on the lock
        // (hips extend, the body rises while the feet stay) -> lock again higher -> coming down: the feet slide with the
        // body, loosen, reach for the floor toes first, the knees take the weight
        const lock = (fy: number): { near: [number, number, number]; far: [number, number, number] } => { const a = D([RX - 0.05, fy, RZ]), b = D([RX - 0.09, fy + 0.04, RZ]); return { near: [a[0], a[1] - 8, 30], far: [b[0], b[1] - 8, 20] }; };
        const hang = (): { near: [number, number, number]; far: [number, number, number] } => { const a = D([base[0] + 0.04, y + 0.02, RZ]), b = D([base[0] - 0.03, y + 0.05, RZ]); return { near: [a[0], a[1] - 8, 25], far: [b[0], b[1] - 8, 15] }; };
        const lerpLegs = (a: ReturnType<typeof hang>, b: ReturnType<typeof hang>, k: number, lift = 30): ReturnType<typeof hang> => ({
          near: [lerp(a.near[0], b.near[0], k), lerp(a.near[1], b.near[1], k) - lift * Math.sin(Math.PI * k), lerp(a.near[2], b.near[2], k)],
          far: [lerp(a.far[0], b.far[0], k), lerp(a.far[1], b.far[1], k) - lift * Math.sin(Math.PI * k), lerp(a.far[2], b.far[2], k)] });
        let legs: ReturnType<typeof hang> | undefined, crouch = 0, lean = 0, headTilt = 0, shoulder = 0, ex: NEW.Expr = "scheme", air = y > 0.02;
        const lockAt = (f0: number) => ropeY(f0) + 0.28;
        if (lf < 36) { headTilt = -12 * sm((lf - 6) / 8); shoulder = 0.4 * sm((lf - 20) / 10); crouch = 0.3 * sm((lf - 28) / 6); lean = -3 * sm((lf - 20) / 10); }
        else if (lf < 60) { legs = lerpLegs(hang(), hang(), 0); crouch = 0.3 * (1 - sm((lf - 36) / 6)); shoulder = 0.5; headTilt = -8; ex = "angry"; }
        // climb cycles: [lock start, lock end, stand end]
        const cycles = [[60, 70, 80], [96, 104, 116]] as const;
        for (const [a, b, c2] of cycles) if (lf >= a && lf < c2 + 16) {
          const L0 = lockAt(a), k = sm((lf - a) / (b - a));
          legs = lf < b ? lerpLegs(hang(), lock(L0), k, 10) : lock(L0); // knees up, feet onto the rope; then they stay there
          shoulder = 0.6 * (1 - sm((lf - b) / (c2 - b))) + 0.25; ex = lf < b ? "angry" : "pained"; headTilt = -8 + 4 * sm((lf - b) / (c2 - b));
          lean = 6 * sm((lf - b) / (c2 - b)); // hips forward under the hands as he stands up on the lock
        }
        if (lf >= 132 && lf < 150) { legs = lock(lockAt(96)); ex = "joy"; headTilt = 12 * Math.sin(Math.PI * clamp((lf - 132) / 18)); }
        // coming down: hand under hand while the feet hold; then the feet loosen and slide down with the body
        const down = [[150, 158, 164, 180], [180, 188, 194, 214]] as const; // [hand moves, hand done, body lowers from, to]
        for (const [a, , b, c2] of down) if (lf >= a && lf < c2) {
          legs = lock(lf < b ? ropeY(a) + 0.28 : y + 0.28); // the feet slide with the body once it lowers
          ex = "scheme"; headTilt = 10; shoulder = 0.3; lean = 3 * sm((lf - b) / 6) * (1 - sm((lf - c2 + 6) / 6));
        }
        // the controlled release: legs reach down (toes first), the body lowers, the knees take the weight, then the
        // hands let go one at a time and the arms come down
        if (lf >= 214) {
          const toes = sm((lf - 214) / 8), land = sm((lf - 226) / 6), give = lf >= 228 ? Math.exp(-(lf - 228) / 6) * Math.sin(Math.PI * clamp((lf - 228) / 12)) : 0;
          legs = lerpLegs(lock(ropeY(214) + 0.28), { near: [306, 965 - (1 - land) * 10, 25 * (1 - land)], far: [292, 965 - (1 - land) * 8, 15 * (1 - land)] }, toes, 0);
          crouch = 0.5 * give; air = lf < 227; ex = lf < 232 ? "scheme" : "joy"; headTilt = 8 * (1 - land) - 4 * give; lean = 4 * give;
          if (lf > 246) legs = undefined;
        }
        baker.draw((p) => NEW.bodySide(p, BAKER, { mode: "stand", legs, crouch, lean, headTilt, shoulder, elbowUp: true, stretch: 2, expr: ex,
          reachNear: D(hN), reachFar: D(hF), grip: hN[1] > 1.2 || hF[1] > 1.2, blink: idB.blink, breath: idB.breath, light: L, seed: SB }));
        place(baker, base, { air, floorY: air ? -9 : 0.008 });
      }
    },
  };
};
