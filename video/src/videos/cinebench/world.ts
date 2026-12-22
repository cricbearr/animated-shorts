// CINEBENCH "directed" version: the soup short's own set (scene.ts, mats.ts, town.ts, imported untouched), its golden light and
// its characters, under one continuous camera. The published short is not edited; its version of the scene plays from its own code.
// Bench only: the light and window-shaft setup is copied from soupbars/world.ts, which does not export it.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { StageLight, PRESETS, ShotLight, roomLight } from "../../shared/render/lighting";
import { OVERLAY } from "../../shared/render/layers";
import { setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import type { Pen, OverInfo } from "../../shared/actor/toon";
import { gestureK, talkShape, changeBlink, idle } from "../../shared/actor/acting";
import * as RIG from "../actingbench/rig/toon";
import { bodyK, sm, lerp, onCard, P2 } from "../actingbench/rig/acting2";
import { drawWalk, poseOf, yawOf } from "../actingbench/rig/orient";
import { paintAll } from "../soupbars/mats";
import { buildScene } from "../soupbars/scene";
import { loadKit } from "../soupbars/town";
import { BAKER, JAILER } from "../soupbars/cast";
import { F, THROW_Q, SALT_Q, JAR_Q } from "../soupbars/beats";
import { reach, fist, ladle, saltJar } from "../soupbars/props2d";
import { CELL, WIN, DOOR, COR, BAR_X, BAR_Y0, BAR_Y1, BAR_Z, SUN_GOLD } from "../soupbars/story";
import { V3 } from "./direct";
import { camAt, bakerAt, STEP, HITS, JAILER_AT, SALT } from "./takes";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hash = (i: number, k = 0) => { let h = (i * 374761393 + k * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
const face = (steps: [number, RIG.Expr][], f: number): { expr: RIG.Expr; blink: number } => {
  let e = steps[0][1]; for (const [x, val] of steps) if (f >= x) e = val;
  return { expr: e, blink: changeBlink(f, steps.slice(1).map(([x]) => x)) };
};

// ---------------- the golden cell as soupbars/world.ts lights it ----------------
const INT_GOLD = roomLight("sunlit", { x0: CELL.x0, x1: CELL.x1, z0: CELL.z0, z1: CELL.z1, h: CELL.h }, [
  { wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1, kind: "window" }, { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door", k: 0.9 },
], { walls: "#cbb99a", floor: "#9a9282", ceiling: "#6e5038", patches: [], bounceAt: [1.2, 0.8, -1.1] });
const INT_COR = roomLight("soft", { x0: COR.x0, x1: COR.x1, z0: COR.z0, z1: COR.z1, h: COR.h }, [
  { wall: "x1", a: -1.9, b: -1.1, y0: 1.35, y1: 2.15, kind: "window" }, { wall: "x0", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door", k: 1.3 }], { walls: "#9b958a", floor: "#8a8274" });
/** one camera, one light: nothing may change while the lens turns (the published shots ran 1.36-1.57 here) */
const LIGHT: ShotLight & { sky: number } = { place: 0, expo: 1.46, sky: 0.65, shadow: { c: [1.1, 1.2, -1.35], r: 3.4 } };

export const directedWorld = async (load?: Parameters<typeof loadKit>[0]): Promise<StageWorld> => {
  const { root, dyn: d } = buildScene(paintAll(), await loadKit(load));
  const light = new StageLight(root, PRESETS.golden, SUN_GOLD, [INT_GOLD, INT_COR]);
  const baker = new LitCard(root), jailer = new LitCard(root), hand = new LitCard(root);

  // ---- the set as the published short has it at 262-606 (supper at sunset, before the salt) ----
  d.rustA.u.uRust.value = d.rustB.u.uRust.value = 0.12; d.rustA.u.uThin.value = d.rustB.u.uThin.value = 0;
  d.bars.forEach((b, i) => { b.visible = true; b.position.set(BAR_X, (BAR_Y0 + BAR_Y1) / 2, BAR_Z[i]); });
  d.newBars.forEach((b) => (b.visible = false)); d.stains.forEach((m) => (m.opacity = 0.1)); d.tally.draw(22);
  d.pool.visible = d.saltJar.visible = d.bowlFloor.visible = d.rope.visible = d.snow.visible = d.bolt.visible = d.glows.visible = false;
  d.shelfJars.children.forEach((g) => (g.visible = false)); d.lamp.intensity = 1.4; d.lantern.intensity = d.candle.intensity = 0;
  d.drops.count = d.flakes.count = d.rain.count = 0;
  d.mats.clump.color.setRGB(0.95, 0.95, 0.95);
  const back = new THREE.Vector3(...light.sunDir).multiplyScalar(-1).normalize();
  { // the light shaft through the bars
    const e = back.clone().multiplyScalar(3.4), x0 = CELL.x0 - 0.3, c = [[WIN.z0 + 0.05, WIN.y0 + 0.03], [WIN.z1 - 0.05, WIN.y0 + 0.03], [WIN.z1 - 0.05, WIN.y1 - 0.03], [WIN.z0 + 0.05, WIN.y1 - 0.03]], pos: number[] = [], al: number[] = [];
    for (let i = 0; i < 4; i++) { const [za, ya] = c[i], [zb, yb] = c[(i + 1) % 4]; for (const [z, y, k] of [[za, ya, 0], [zb, yb, 0], [zb, yb, 1], [za, ya, 0], [zb, yb, 1], [za, ya, 1]]) { pos.push(x0 + e.x * k, y + e.y * k, z + e.z * k); al.push(1 - k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("al", new THREE.Float32BufferAttribute(al, 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: "attribute float al; varying float vA; void main(){ vA = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * 0.07 * vA * vA, 1.0); }" }));
    m.layers.set(OVERLAY); m.renderOrder = 2; root.add(m);
  }
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: "#fff1d0", transparent: true, opacity: 0.55, depthWrite: false, fog: false }), 90);
  motes.layers.set(OVERLAY); motes.frustumCulled = false; root.add(motes);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const dust = (f: number, eye: THREE.Vector3) => { for (let i = 0; i < 90; i++) {
    const e = 0.15 + hash(i, 11) * 2.6, z = WIN.z0 + 0.1 + hash(i, 12) * 0.8, y = WIN.y0 + 0.1 + hash(i, 13) * 0.8;
    p.set(CELL.x0 + back.x * e, y + back.y * e + 0.05 * Math.sin(f * 0.02 + i), z + back.z * e + 0.04 * Math.sin(f * 0.017 + i * 1.7) + f * 0.004 * (hash(i, 14) - 0.5));
    m4.compose(p, q, s.setScalar((0.0018 + hash(i, 15) * 0.0016) * clamp(p.distanceTo(eye) / 1.4, 0.15, 1))); motes.setMatrixAt(i, m4); } motes.instanceMatrix.needsUpdate = true; };

  /** the lens takes the exact moment (fractions of a frame, for motion blur); the acting stays on whole frames */
  const frame = (moment: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const f = Math.floor(moment + 1e-6), c = camAt(moment), t = f / 30;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    light.sun.visible = light.sky.visible = light.bounce.visible = true;
    setCardLight(light.apply(scene, cam, LIGHT, { sky: LIGHT.sky })); dust(f, cam.position);
    const sun = light.sunDir, right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), cl = Math.round(Math.atan2(-sun[1], new THREE.Vector3(...sun).dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    let jit = 0; for (const x of HITS) { const dd = f - x; if (dd >= 0 && dd < 8) jit = 0.012 * Math.sin(dd * 3) * (1 - dd / 8); }
    d.grille.rotation.y = 0; d.grille.position.x = 1.72 + jit;

    /** somebody standing at `at` facing the world direction `to`: the drawing (front, 3/4, side, rear) follows from the lens */
    const stand = (card: LitCard, o: RIG.Outfit, seed: number, at: V3, to: [number, number], act: { front?: RIG.FrontOpts; side?: RIG.SideOpts }) => {
      const pose = poseOf(yawOf(cam, at, to)), i = idle(t, seed); card.visible = true;
      if (pose.kind === "side") { const x = act.side ?? {}; card.draw((g) => RIG.bodySide(g, o, { mode: "stand", stance: 24, light: cl, seed, breath: i.breath, ...x, blink: Math.max(Number(i.blink), Number(x.blink ?? 0)), headTilt: i.headTilt * 0.4 + (x.headTilt ?? 0) })); }
      else { const x = act.front ?? {}; card.draw((g) => RIG.bodyFront(g, o, { mode: "stand", light: cl, seed, breath: i.breath, turn: pose.turn, headTurn: pose.turn, back: pose.kind === "back", ...x, blink: Math.max(Number(i.blink), Number(x.blink ?? 0)), tilt: i.tilt * 0.5 + (x.tilt ?? 0), headTilt: i.headTilt * 0.5 + (x.headTilt ?? 0) })); }
      card.place(at, cam, sun, { mirror: pose.mirror }); return pose;
    };
    const arms = (fn: (g: Pen, i: OverInfo) => void): Partial<RIG.FrontOpts> => ({ noArms: true, over: (g, i, layer) => { if (layer === "body") fn(g, i); } });
    baker.visible = jailer.visible = hand.visible = false;
    const IN: [number, number] = [-1, 0], OUT: [number, number] = [1, 0]; // the jailer faces into the cell, the baker faces the grille

    // ---- the baker: flinches at every clang, shrinks from the shout, sinks at "half", steps up and asks, reads the salt, grins ----
    if (f < F.and) {
      const near = HITS.map((x) => f - x).filter((n) => n >= 0 && n < 8).sort((a, b) => a - b)[0], jolt = near === undefined ? 0 : Math.exp(-near / 2.5), shout = bodyK(f, F.throw + 2, 372, 4, 10);
      stand(baker, BAKER, 5, bakerAt(f), OUT, { front: { shoulders: 0.8 * jolt + 0.7 * shout, hipDrop: 6 * jolt + 12 * shout, headTilt: 3 * jolt, tilt: 3 * shout, expr: "nervous" }, side: { shoulder: 0.8 * jolt + 0.6 * shout, lean: -5 * shout, expr: "nervous" } });
    } else {
      const sink = bodyK(f, F.half + 2, F.the_4 - 4, 7, 14), one = gestureK(f, F.one_2 - 4, F.thing + 8), breath = Math.sin(Math.PI * clamp((f - F.could + 14) / 12)), ask = gestureK(f, F.extra - 6, 530), rise = bodyK(f, F.extra - 2, 530, 6, 10), got = bodyK(f, 592, 640, 6, 8);
      const i = idle(t, 5), w = drawWalk({ cam, card: baker, outfit: BAKER, seed: 5, light: cl, key: "cineStep", posAt: bakerAt, f0: STEP.f0, f1: STEP.f1, f, idle: i, stride: 0.75,
        act: () => ({ front: { ...face([[F.and, "nervous"], [F.half + 5, "worry"], [F.the_4, "neutral"], [F.only + 4, "smile"], [540, "wow"], [584, "smile"], [597, "scheme"]], f), talk: f >= F.could - 1 && f < 540 ? talkShape(SALT_Q, t) : null,
          shoulders: 0.5 * bodyK(f, F.and, F.half + 4, 3, 8) - 0.7 * sink + 0.5 * breath + 0.5 * got, headTilt: 9 * sink - 3 * one - 5 * rise + 6 * got, tilt: 2 * sink - 2 * rise + 2 * got, hipDrop: 8 * sink, look: sink > 0.4 ? 0 : f < 540 ? 0.5 : lerp(0.8, 0.1, got),
          gesture: one > 0 ? { name: "count", k: one, side: 1, t } : ask > 0 ? { name: "palm", k: ask, side: 1, t } : undefined } }) });
      baker.visible = true; baker.place(w.at, cam, sun, { scale: w.scale, mirror: w.mirror });
    }

    // ---- the jailer: bangs, shouts, laughs, hands over the salt ----
    if (f < F.throw + 1) {
      const ks = HITS.map((x) => f - x).filter((n) => n > -8).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 99;
      const sw = ks < 0 ? sm((ks + 8) / 8) : 1 - sm(ks / 6) * 0.9, hit = ks >= 0 && ks < 7 ? Math.exp(-ks / 2.2) : 0, H: P2 = [lerp(410, 352, sw), lerp(410, 560, sw)], an = lerp(-2.3, 0.7, sw);
      stand(jailer, JAILER, 43, JAILER_AT, IN, { front: { ...face([[262, "stern"], [F.bangs - 6, "angry"]], f), tilt: lerp(5, -5, sw), hipDrop: 9 * hit, hipShift: lerp(8, -6, sw), shoulders: lerp(0.6, 0, sw), headTilt: lerp(-4, 3, sw) + 4 * hit * Math.sin(ks * 2.4),
        ...arms((g, i) => { reach(g, i, 0, [226, 676 - 10 * hit]); ladle(g, H, an, i.u); reach(g, i, 1, H); }) } });
    } else if (f < 450) {
      const wag = gestureK(f, F.throw - 4, F.time + 2), loom = bodyK(f, F.throw - 1, 372, 6, 8);
      stand(jailer, JAILER, 43, JAILER_AT, IN, { front: { expr: "angry", talk: talkShape(THROW_Q, t), tilt: -3 * loom, hipDrop: 14 * loom, headTilt: 5 * loom + 1.5 * Math.sin((f - F.throw) * 0.55) * wag, shoulders: 0.4 * wag + 0.3 * loom, gesture: wag > 0 ? { name: "wag", k: wag, side: -1, t } : undefined } });
    } else {
      const l = bodyK(f, F.salt_2 - 4, 575, 4, 9), b = l * Math.abs(Math.sin((f - F.salt_2) * 0.52)), tk = f >= F.salt_2 + 8 ? talkShape(JAR_Q, t) : null, up = sm((f - SALT.up) / 8);
      stand(jailer, JAILER, 43, JAILER_AT, IN, { front: { expr: "laugh", talk: tk, tilt: 5 * l, headTilt: -8 * l + 5 * b, shoulders: 0.8 * b, hipDrop: 7 * b,
        ...arms((g, i) => { reach(g, i, 0, [lerp(226, 268, sm((f - 520) / 6)), 640 - 9 * b]); if (up <= 0) reach(g, i, 1, [386, 672 - 6 * b]); }) } });
      if (up > 0) { // the salt, in world space: up at his chest, between two bars, then it keeps its place in the frame while the cell turns behind it
        const fw = cam.getWorldDirection(new THREE.Vector3()), rt = right, uv = new THREE.Vector3().crossVectors(rt, fw), T = Math.tan((c.fov * Math.PI) / 360);
        const u = sm((f - SALT.in) / 15), far = lerp(SALT.near.dist, SALT.end.dist, u), sx = lerp(SALT.near.sx, SALT.end.sx, u), sy = lerp(SALT.near.sy, SALT.end.sy, u);
        const toX = fw.x + rt.x * sx * T * 9 / 16 + uv.x * sy * T, dist = toX > 0.01 ? Math.min(far, (1.66 - cam.position.x) / toX) : far; // once inside, it never swings back through the bars
        const held = cam.position.clone().addScaledVector(fw, dist).addScaledVector(rt, sx * dist * T * 9 / 16).addScaledVector(uv, sy * dist * T);
        const go = sm((f - SALT.push) / (SALT.in - SALT.push)), J = new THREE.Vector3(SALT.from[0], SALT.from[1] - 0.2 * (1 - up), SALT.from[2]).lerp(held, go), base: V3 = [J.x, 0, J.z], H = onCard(cam, base, [J.x, J.y - 0.05, J.z]);
        const S = new THREE.Vector3(2.38, 1.13, -1.16), ahead = S.clone().sub(cam.position).dot(fw), s2: P2 = ahead > 0.3 ? onCard(cam, base, [S.x, S.y, S.z]) : [900, 520], E: P2 = [clamp(s2[0], 120, 900), clamp(s2[1], 300, 800)], k = 0.82, mid: P2 = [(H[0] + E[0]) / 2, (H[1] + E[1]) / 2 + 26];
        hand.visible = true;
        hand.draw((g) => { g.stroke([E, mid, H], 19 * k, "#241726"); g.stroke([E, mid, H], 13 * k, JAILER.jacket as string); saltJar(g, H[0], H[1] - 30 * k, k, 0.05 * Math.sin(f * 0.6) * (1 - go), 0); fist(g, [H[0] + 5, H[1] + 2], k, JAILER.skin!); });
        hand.place(base, cam, sun, { floorY: -9 }); hand.pool.visible = hand.proxy.visible = false; hand.cores.forEach((x) => (x.visible = false)); hand.caster.visible = false;
      }
    }
    return { dof: { cInf: c.blur, focus: c.focus } };
  };
  return { root, prepare: (gl) => light.prepare(gl), frame };
};
