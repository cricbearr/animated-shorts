// EGGDROP world: who stands where, what they do on which word, the falling eggs, the wind and the light. Cameras: story.ts.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { StageLight, PRESETS } from "../../shared/render/lighting";
import { setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import type { Outfit, Expr, FrontOpts, Pen, OverInfo } from "../../shared/actor/rig/toon";
import { ownArms, stand } from "../../shared/actor/rig/stand";
import { bodyK } from "../../shared/actor/rig/acting2";
import { changeBlink, gestureK, talkShape } from "../../shared/actor/acting";
import { drawMascot } from "../../shared/mascot";
import { shotAt, type V3 } from "../../shared/render/direct";
import { paintAll } from "./mats";
import { buildScene, loadKit } from "./scene";
import { ChickPose, cutting, drawChick, hatSplat, snare } from "./props2d";
import { Canopy, Cords, Egg, Swarm, Wind, featherGeo, hash, paperWings, pillowMesh, sliceMesh, splatGroup } from "./props3d";
import { BAKER_AT, CHAMP_AT, DRUM_AT, FOUNTAIN, HERO_AT, LITTLE, MARK, MAYOR_AT, PILLOW, RAIL_Z, SCENE, SHEET, STALL, SUN, SUN_GOLD, TEACHER_AT, TOP, TOTAL, WINGS, at, camAt, end, littleAt, momentsAt, pillowAt, said, sheetAt, start, wingsAt } from "./story";
export { TOTAL as EGGDROP_FRAMES };

// ---------------- the cast ----------------
const HERO: Outfit = { build: "lean", skin: "#f0c8a2", hat: "hair", hair: "#b5532a", glasses: true, jacket: "#f3e6c8", vest: "#2f8f83", armInk: true, pants: "#5b4a3c", boots: "#3b2a22" };
const CHAMP: Outfit = { build: "stout", skin: "#e9b48c", hat: "quiff", hair: "#e6c04a", jacket: "#6b3fa0", buttons: "#f0cf5a", sash: "#f0cf5a", armInk: true, pants: "#3a2c4e", boots: "#241c2a" };
const MAYOR: Outfit = { build: "stout", skin: "#d9a077", hat: "tophat", hatBand: "#c33b3b", jacket: "#2f4668", buttons: "#e8c45a", sash: "#c33b3b", armInk: true, pants: "#2a3040", boots: "#1f1a1c", moustache: "#d8d4cc", bushy: true };
const BAKER: Outfit = { build: "stout", skin: "#efc09a", hat: "bald", hair: "#5c4030", jacket: "#f3efe4", buttons: "#c9b89a", armInk: true, pants: "#6a6f78", boots: "#33261e", moustache: "#5c4030" };
const TEACHER: Outfit = { build: "tall", skin: "#d59b70", hat: "hair", hair: "#2d2420", bun: "#2d2420", glasses: true, jacket: "#3f6f8f", dress: "#3f6f8f", armInk: true, pants: "#3b3f52", boots: "#3a2a22" };
const DRUMMER: Outfit = { build: "adult", skin: "#c98d62", hat: "cap", cap: "#2f4668", hair: "#2a1d1a", jacket: "#e08a3c", buttons: "#fbf1d8", armInk: true, pants: "#3b3f52", boots: "#2b201a" };
const FOLK: Outfit[] = [
  { build: "lean", skin: "#e8bf98", hat: "bald", hair: "#7a5a3a", jacket: "#e08a3c", armInk: true, pants: "#4a4038", boots: "#33261e" }, { build: "adult", skin: "#c98d62", hat: "hair", hair: "#2a1d1a", bun: "#2a1d1a", dress: "#d2527a", jacket: "#d2527a", armInk: true, pants: "#3b3f52", boots: "#5a3b2a" },
  { build: "tall", skin: "#f0caa6", hat: "cap", cap: "#4d7a3c", jacket: "#86a85a", armInk: true, pants: "#51483e", boots: "#33261e" }, { build: "stout", skin: "#e0aa7a", hat: "bonnet", hair: "#8a5a3a", dress: "#4a86b8", jacket: "#4a86b8", armInk: true, pants: "#3b3f52", boots: "#5a3b2a" }];
const SPOT: V3[] = [[-2.75, 0, 5.0], [3.7, 0, 4.9], [-1.75, 0, 4.2], [0.95, 0, 4.1]];
const BACKS: V3[] = [[1.4, 0, 9.6], [3.2, 0, 10.4], [5.5, 0, 9.2], [-7.7, 0, 11.6], [-9.4, 0, 10.9], [6.9, 0, 7.6], [-8.3, 0, 5.9]];

const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
/** the face at frame f: the last step that has begun, with a blink on every change */
const face = (f: number, steps: [number, Expr][]) => { let e = steps[0][1]; for (const [x, v] of steps) if (f >= x) e = v; return { expr: e, blink: changeBlink(f, steps.slice(1).map(([x]) => x)) }; };
const Q4 = said(4, "you"), Q16 = said(16, "ha"), Q18 = said(18, "does", "count");
const KC = { f0: at(4, "before") - 2, f1: start(5) - 10 };

export const eggWorld = async (load?: Parameters<typeof loadKit>[0]): Promise<StageWorld & { cast: Record<string, LitCard> }> => {
  const set = buildScene(paintAll(), await loadKit(load)), { root, M } = set, day = new StageLight(root, PRESETS.day, SUN), gold = new StageLight(root, PRESETS.golden, SUN_GOLD);
  const sheet = new Canopy(root, M("cloth"), SHEET.r, "#7443b4", "#f3cb44"), little = new Canopy(root, M("cloth"), LITTLE.r, "#d6352d", "#f27f68", 0.2), cS = new Cords(root, M("string"), 8, 0.013), cL = new Cords(root, M("string"), 6, 0.006);
  const eB = new Egg(root, M, 0.13), eT = new Egg(root, M, 0.13), eC = new Egg(root, M, 0.14), eH = new Egg(root, M, 0.13, true), pillow = pillowMesh(M), wings = paperWings(M("paper")), splat = splatGroup(M), slice = sliceMesh(M); root.add(pillow, wings, splat, slice);
  const wind = new Wind(root, 12), feathers = new Swarm(root, featherGeo(), M("feather"), 44), water = new Swarm(root, new THREE.SphereGeometry(1, 8, 6), M("drop"), 170);
  const birds = Array.from({ length: 7 }, () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.12, s * 0.62, 0, -0.04, 0, 0, -0.16], 3)), M("feather")); w.geometry.computeVertexNormals(); g.add(w); } root.add(g); return g; });
  const card = () => new LitCard(root), hero = card(), champ = card(), mayor = card(), baker = card(), teacher = card(), drummer = card(), folk = FOLK.map(card), backs = BACKS.map(card), chick = card(), kc = card(), all = [hero, champ, mayor, baker, teacher, drummer, ...folk, ...backs, chick, kc], air = (c: LitCard) => { c.pool.visible = c.proxy.visible = false; c.cores.forEach((x) => (x.visible = false)); };
  splat.position.set(pillowAt(PILLOW.f1)[0], 0.012, pillowAt(PILLOW.f1)[2]);

  /** the lens takes the exact moment (fractions of a frame, for motion blur); the acting stays on whole frames */
  const frame = (moment: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const f = Math.floor(moment + 1e-6), t = f / 30, c = camAt(moment), out: [number, number] = [0, 1], shot = shotAt(SCENE, f).id, L4 = start(4), L5 = start(5), L19 = start(19), L20 = start(20), prize = f >= L19 && f < L20, spring = f >= L20;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const light = prize ? gold : day, sun = light.sunDir; for (const l of [day, gold]) l.sun.visible = l.sky.visible = l.bounce.visible = l === light;
    const reach = Math.hypot(...c.focus.map((v, i) => v - c.pos[i])) * Math.tan((c.fov * Math.PI) / 360); setCardLight(light.apply(scene, cam, { place: "out", shadow: { c: c.focus as V3, r: Math.max(3.4, Math.min(24, reach * 1.35)) } }));

    for (const x of all) x.visible = false; for (const x of [sheet.mesh, little.mesh, eB.g, eT.g, eC.g, eH.g, pillow, wings, splat, slice]) x.visible = false; cS.hide(); cL.hide(); set.drape.visible = false; wind.begin(); feathers.begin(); water.begin();
    const who = (card: LitCard, o: Outfit, seed: number, p: V3, to: [number, number], front: FrontOpts) => stand({ cam, sun, card, outfit: o, seed, t, at: p, to, act: { front, side: { expr: front.expr, talk: front.talk, headTilt: front.headTilt } as never } });
    const onHead = (fn: (g: Pen, i: OverInfo) => void): Partial<FrontOpts> => ({ over: (g, i, layer) => { if (layer === "head") fn(g, i); } });

    // ================= the clock: one minute to twelve, and it strikes when the eggs go over =================
    const strike = sm((f - at(5, "over") + 8) / 3), late = spring ? 0 : strike; set.minute.rotation.z = lp((Math.PI * 2) / 60, -0.02, late); set.hour.rotation.z = lp((Math.PI * 2) / 720, 0, late); set.wave(f);
    { const k = bodyK(f, KC.f0, KC.f1, 6, 6); set.leaves.forEach((g, i) => (g.rotation.y = (i ? 1 : -1) * -1.75 * k)); if (k > 0.05) { kc.visible = true; kc.draw((p) => drawMascot(p.g as unknown as Parameters<typeof drawMascot>[0], { pose: "sip", expr: f > KC.f0 + 24 ? "wink" : "smug", look: 0.4, wind: 0.5 + 0.5 * Math.sin(f * 0.12) })); kc.place([-0.03, TOP + 0.02, 1.95], cam, sun, { scale: 0.86 }); } }

    // ================= the balcony =================
    if (!prize) {
      const early = f < start(3) - 4, cut = early || (f >= start(3) - 10 && f < L5), gone = f >= LITTLE.f0, offer = gestureK(f, at(12, "opens") - 6, LITTLE.f0 + 16), low = f >= start(16) ? sm((f - start(16)) / 8) : 0, turned = f >= at(4, "howls") - 4 && f < L5;
      who(hero, HERO, 5, HERO_AT, turned ? [0.5, 0.87] : out, cut ? { ...face(f, [[0, "smile"], [at(4, "howls") - 2, "neutral"], [at(4, "dropped"), "smile"]]), headTilt: early ? -4 + 3 * Math.sin(f * 0.11) : 3, ...ownArms(cutting("#d8372e", "#f08a72", early ? f : 0, early ? f / 78 : 2)) }
        : spring ? { ...face(f, [[0, "smile_closed"]]), gesture: { name: "cross", k: 1, t } }
        : { ...face(f, [[0, "neutral"], [start(8), "wow"], [start(11), "neutral"], [start(12), "worry"], [at(12, "opens"), "neutral"], [at(13, "puffs"), "wow"], [start(15), "worry"]]), tilt: 2 * offer, look: offer > 0.3 && !gone ? 0.7 : 0, hipDrop: 11 * low, headTilt: 9 * low - 3 * offer, shoulders: -0.75 * low, gesture: offer > 0 ? { name: "palm", k: offer, side: 1, t } : undefined });
      const howl = bodyK(f, at(4, "howls") - 3, at(4, "you") + 2, 4, 6), b = howl * Math.abs(Math.sin(f * 0.52)), point = gestureK(f, at(4, "you") - 4, L5), ha = gestureK(f, at(16, "ha") - 4, start(17)), hb = ha * Math.abs(Math.sin(f * 0.55)), lets = gestureK(f, start(8) - 2, SHEET.f0 + 16), proud = gestureK(f, start(3) - 6, at(4, "looks") - 2), sink = bodyK(f, at(10, "stops"), start(12), 5, 10);
      who(champ, CHAMP, 43, CHAMP_AT, f >= at(4, "he") && f < L5 ? [-0.5, 0.87] : out, spring ? { ...face(f, [[0, "scheme"]]), headTilt: -5 + 3 * Math.sin(f * 0.13), ...ownArms(cutting("#f3cb44", "#7443b4", f, (f - L20) / 70, 0.76)) }
        : { ...face(f, [[0, "smug"], [at(4, "howls") - 3, "laugh"], [L5, "smug"], [at(8, "swallows"), "grin"], [at(9, "spills"), "smug"], [at(10, "stops") - 1, "shock"], [start(12), "worry"], [start(14), "neutral"], [at(16, "ha") - 4, "laugh"]]), talk: talkShape(Q4, t) ?? talkShape(Q16, t), tilt: 6 * howl + 3 * hb, headTilt: -8 * howl + 6 * b + 5 * hb, shoulders: b + 0.7 * hb + 0.6 * sink, hipDrop: 8 * b + 7 * hb + 5 * sink,
          gesture: point > 0 ? { name: "point", k: point, side: -1, t } : ha > 0 ? { name: "up", k: ha, side: 1, t } : lets > 0 ? { name: "up", k: lets, side: 1, t } : proud > 0 ? { name: "hips", k: proud, t } : undefined });
      const bUp = f < PILLOW.f0 + 6 ? gestureK(f, L5 - 6, PILLOW.f0 + 10) : 0, tUp = f < WINGS.f0 + 8 ? gestureK(f, L5 - 4, WINGS.f0 + 12) : 0; // both hold their eggs up from the drum roll until they let go
      who(baker, BAKER, 61, BAKER_AT, out, { ...face(f, [[0, "smile"], [L5, "grin"], [PILLOW.f1, "shock"], [start(8), "worry"]]), gesture: bUp > 0 ? { name: "up", k: bUp, side: 1, t } : undefined });
      who(teacher, TEACHER, 67, TEACHER_AT, out, { ...face(f, [[0, "neutral"], [L5, "smile"], [at(7, "flies"), "joy"], [WINGS.f1, "worry"]]), gesture: tUp > 0 ? { name: "up", k: tUp, side: 1, t } : undefined });
      if (f < SHEET.f0 + 5 && !spring) { const go = sm((f - SHEET.f0) / 5); set.drape.visible = true; set.drape.scale.set(1 - 0.5 * go, 1 - 0.95 * go, 1); }
      if (f < SHEET.f0 && !spring) { sheet.mesh.visible = eC.g.visible = true; sheet.mesh.position.set(CHAMP_AT[0] + 0.98, TOP + 1.72, CHAMP_AT[2] - 0.2); sheet.mesh.scale.setScalar(0.46); sheet.mesh.rotation.set(0.05, 0.4, 0.06); sheet.shape(1, f * 0.6); eC.g.position.set(CHAMP_AT[0] + 0.52, TOP + 0.77 + 0.17, RAIL_Z); eC.g.rotation.set(0, 0, 0.05 * Math.sin(f * 0.07)); }
    }

    // ================= the falls =================
    if (f >= L4 - 200 && f < L19) {
      const B0: V3 = [BAKER_AT[0] + 0.02, TOP + 1.98, 3.6], T0: V3 = [TEACHER_AT[0] + 0.02, TOP + 1.98, 3.5], rail = (x: number): V3 => [x, TOP + 0.98, RAIL_Z], lift = sm((f - L5 + 6) / 12), mix = (a: V3, b: V3, k: number) => a.map((v, i) => lp(v, b[i], k)) as V3;
      if (f < PILLOW.f1) { const p = f < PILLOW.f0 ? mix(mix(rail(BAKER_AT[0]), B0, lift), pillowAt(PILLOW.f0), sm((f - PILLOW.f0 + 7) / 7)) : pillowAt(f), q = f > PILLOW.f0 ? (f - PILLOW.f0) : 0; pillow.visible = eB.g.visible = true; pillow.position.set(...p); pillow.rotation.set(0.12 * Math.sin(q * 0.13), 0.3, 0.2 * Math.sin(q * 0.17)); eB.g.position.set(p[0] - 0.04 * Math.sin(q * 0.17), p[1] + 0.27, p[2]); eB.g.rotation.z = -0.16 * Math.sin(q * 0.17); }
      else { splat.visible = pillow.visible = true; const s = Math.min(1, 0.45 + 0.55 * sm((f - PILLOW.f1) / 4)); splat.scale.set(s, 1, s); pillow.position.set(splat.position.x + 0.62, 0.1, splat.position.z - 0.28); pillow.rotation.set(0.1, 0.9, 0.12); }
      if (f > PILLOW.f0) for (let i = 0; i < 40; i++) { const trail = i < 12, f0 = trail ? lp(PILLOW.f0 + 10, PILLOW.f1 - 4, i / 12) : PILLOW.f1, u = (f - f0) / 30; if (u < 0 || u > 5) continue; const p = pillowAt(f0), a = hash(i, 1) * 6.28, r = (0.25 + 0.95 * hash(i, 2)) * (1 - Math.exp(-3 * u)), y = trail ? p[1] - 0.8 * u : 0.2 + (0.5 + 1.25 * hash(i, 3)) * (1 - Math.exp(-4 * u)) - 0.34 * u; if (y < 0.02) continue; const s = 0.11 + 0.07 * hash(i, 4); feathers.put([p[0] + Math.cos(a) * r + 0.12 * Math.sin(u * 3 + i), y, p[2] + Math.sin(a) * r * 0.7], [s, s, s], [0.9 * Math.sin(u * 2.4 + i), a + u, 0.8 * Math.sin(u * 3.1 + i * 2)]); }
      if (f < WINGS.f1) { const p = f < WINGS.f0 ? mix(mix(rail(TEACHER_AT[0]), T0, lift), wingsAt(WINGS.f0), sm((f - WINGS.f0 + 7) / 7)) : wingsAt(f), q = wingsAt(f + 2), fl = f > WINGS.f0; eT.g.visible = wings.visible = true; eT.g.position.set(...p); wings.position.set(...p); wings.scale.setScalar(f < WINGS.f0 ? lp(0.3, 1, lift) : 1); wings.rotation.set(fl ? 0.35 : 0.1, fl ? -0.45 : 0, fl ? Math.max(-0.5, Math.min(0.5, (q[1] - p[1]) * 1.4)) + 0.1 * Math.sin(f * 0.3) : 0); eT.g.rotation.copy(wings.rotation); }
      else if (f < start(16)) { const u = (f - WINGS.f1) / 30; wings.visible = true; wings.scale.setScalar(1); wings.position.set(FOUNTAIN[0] + 0.55, 0.62 + 0.03 * Math.sin(f * 0.14), FOUNTAIN[2] + 0.55); wings.rotation.set(0.25, -0.5, 0.18 + 0.05 * Math.sin(f * 0.1)); eT.g.visible = true; eT.g.position.set(FOUNTAIN[0] + 0.5, 0.6 - 0.12 * sm(u), FOUNTAIN[2] + 0.55);
        if (u < 1.6) for (let i = 0; i < 46; i++) { const a = hash(i, 5) * 6.28, v = 1.2 + 2.6 * hash(i, 6), y = 0.62 + v * u * 1.35 - 4.6 * u * u, r = (0.15 + 1.0 * hash(i, 7)) * u * 1.5, s = 0.03 + 0.05 * hash(i, 8); if (y > 0.5) water.put([FOUNTAIN[0] + 0.5 + Math.cos(a) * r, y, FOUNTAIN[2] + 0.6 + Math.sin(a) * r], [s, s * 1.25, s]); } }
      if (f >= SHEET.f0 && f < start(12)) { // the big sheet: it bites the wind, then the wind slips out from under whichever side lifts
        const s = sheetAt(f), op = 0.1 + 0.9 * s.open; sheet.mesh.visible = true; sheet.mesh.scale.setScalar(1); sheet.mesh.position.set(...s.top); sheet.mesh.rotation.set(0, 0.2, s.swing * 0.55); sheet.shape(op * (f > SHEET.f1 ? 1 - 0.4 * sm((f - SHEET.f1) / 30) : 1) * (1 + 0.05 * Math.sin((f - SHEET.f0) * 0.4) * Math.exp(-(f - SHEET.f0) / 40)), f);
        if (f < SHEET.f1) { eC.g.visible = true; eC.g.position.set(...s.egg); eC.g.rotation.set(0, 0, s.swing); cS.tie(sheet, op, s.egg); }
        const m = sheet.mesh.matrixWorld, fill = bodyK(f, SHEET.f0 + 4, at(9, "wind") + 6, 10, 14), k = f >= at(9, "spills") - 6 && f < SHEET.f1 ? c01(Math.abs(s.swing) * 2.2 - 0.12) : 0, sd = Math.sign(s.swing) || 1, R = SHEET.r, H = sheet.h; sheet.mesh.updateMatrixWorld();
        if (fill > 0) for (let i = 0; i < 6; i++) { const w = i * 1.05 + 0.4, q = 0.35 + 0.4 * hash(i, 9); wind.add((u) => { const v = new THREE.Vector3(R * q * Math.cos(w) * (0.8 + 0.3 * u), lp(-3.4 * H, -0.5 * H, u), R * q * Math.sin(w) * (0.8 + 0.3 * u) + 0.4).applyMatrix4(m); return [v.x, v.y, v.z]; }, (f * 0.035 + hash(i, 10)) % 1.25, 0.32, 0.075, 0.6 * fill, cam.position); }
        if (k > 0) for (let i = 0; i < 9; i++) { const z = (i / 8 - 0.5) * 1.5, X = Math.sqrt(1 - Math.min(0.9, (z / 1.0) ** 2)) , P = new THREE.CatmullRomCurve3(([[0.3, -1.5, z * 0.5], [0.62, -1.08, z * 0.8], [0.98 * X, -1.06, z], [1.2 * X, -0.72, z * 1.05], [1.36 * X, -0.2, z * 1.1], [1.55 * X, 0.45, z * 1.15]] as V3[]).map(([x, y, zz]) => new THREE.Vector3(sd * x * R, y * H, zz * R))); wind.add((u) => { const v = P.getPoint(u).applyMatrix4(m); return [v.x, v.y, v.z]; }, (f * 0.042 + hash(i, 11)) % 1.25, 0.4, 0.11, 0.85 * k, cam.position); }
      }
      if (f >= at(12, "opens") - 2) { // the little one: the wind goes straight up through the hole, and it hangs still
        const s = littleAt(f), offerK = c01((f - at(12, "opens") + 6) / 9), fly = f >= LITTLE.f0, fall = sm((f - LITTLE.f1 - 4) / 24), op = fly ? 0.12 + 0.88 * s.open : 0.12, e: V3 = fly ? s.egg : [HERO_AT[0] + 0.38, TOP + 1.05 - 0.42 * (1 - sm(offerK)), HERO_AT[2] + 0.03], puff = 1 + 0.03 * Math.sin(f * 0.16);
        const top: V3 = fly ? [s.egg[0] + 0.5 * fall, lp(s.egg[1] + lp(0.62, LITTLE.len, s.open), 0.075, fall), s.egg[2] - 0.85 * fall] : [e[0], e[1] + 0.52, e[2] - 0.02];
        little.mesh.visible = f >= at(12, "opens") + 2; little.mesh.position.set(...top); little.mesh.rotation.set(0, 0.3, 0); little.shape(op * puff, f * (1 - 0.9 * fall), fall); if (little.mesh.visible) cL.tie(little, op * puff, f >= at(17, "beak") - 1 ? [e[0] + 0.07, e[1] + 0.02, e[2] - 0.1] : [e[0], e[1] + 0.13, e[2]]);
        eH.g.visible = true; eH.g.position.set(...e);
        const cr = at(15, "crack"), jolt = (x: number) => (f >= x && f < x + 9 ? 0.09 * Math.sin((f - x) * 1.5) * (1 - (f - x) / 9) : 0); eH.split(c01((f - cr) / 7) * 0.45 + 0.55 * c01((f - at(17, "until")) / 12)); eH.g.rotation.set(0, 0.35, jolt(cr) + jolt(cr + 14) + jolt(at(17, "until") + 1) + jolt(at(17, "tiny")));
        const pop = at(17, "beak") - 1, up = f - pop; eH.top.visible = up < 0; if (up < 0 && f >= at(17, "a")) eH.top.position.y = 0.012 * Math.abs(Math.sin((f - at(17, "a")) * 0.8)); else eH.top.position.y = 0;
        if (fly && f < LITTLE.f1 - 4) for (let i = 0; i < 7; i++) { const w = i * 0.9, R = LITTLE.r, H = little.h; wind.add((u) => { const q = u < 0.5 ? lp(0.75, 0.13, sm(u * 2)) : lp(0.13, 0.42, sm(u * 2 - 1)); return [top[0] + R * q * Math.cos(w + u), top[1] + lp(-2.5 * H, 2.9 * H, u), top[2] + R * q * Math.sin(w + u)]; }, (f * 0.05 + hash(i, 12)) % 1.2, 0.36, 0.036 - 0.018 * sm((f - at(13, "comes")) / 30), 0.85 * s.open * (1 - sm((f - at(13, "straight") - 6) / 34)), cam.position); }
        if (up >= 0) { const o: ChickPose = { cap: true, tilt: 7 * Math.sin(f * 0.18) * Math.exp(-up / 40), beak: up > 6 && Math.sin(f * 0.75) > 0.2 && f % 40 < 22 ? 1 : 0, blink: changeBlink(f, [pop + 22, pop + 64, pop + 98]), look: f >= start(18) ? 0.8 : 0.15, flap: f >= start(18) ? 0.4 * Math.abs(Math.sin(f * 0.3)) : 0 }; chick.visible = true; chick.draw((g) => drawChick(g, o)); const spring2 = 1 - Math.exp(-up / 3.2) * Math.cos(up * 0.75); chick.place([e[0], e[1] - 0.33 + 0.2 * spring2, e[2]], cam, sun, { scale: 0.245 }); air(chick); }
      }
    }
    { // the fountain keeps running
      const [x, , z] = FOUNTAIN; if (Math.hypot(cam.position.x - x, cam.position.z - z) < 26 && cam.position.y < 16) for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) { const u = (f * 0.035 + j / 12 + hash(i, 13)) % 1, a = (i / 9) * 6.283 + 0.2; const r = 0.72 + 0.42 * u, y = 1.9 + 0.12 * u - 1.4 * u * u; water.put([x + Math.cos(a) * r, y, z + Math.sin(a) * r], [0.022, 0.06, 0.022]); }
      if (shot === "height" || shot === "prize") birds.forEach((g, i) => { const u = (f - 110) / 150; g.visible = true; g.position.set(lp(-13, 12, u) + (i % 4) * 1.6 - i, 26 + 2 * Math.sin(u * 4 + i * 0.2) - (i % 3) * 0.9 - (i > 3 ? 7 : 0), 6 + (i % 3)); g.rotation.set(0.35, Math.PI / 2, 0); g.children.forEach((w, s) => (w.rotation.z = (s ? 1 : -1) * 0.65 * Math.sin(f * 0.55 + i * 1.3))); }); else birds.forEach((g) => (g.visible = false));
    }

    // ================= the square =================
    if (!prize && !spring) {
      const ask = gestureK(f, start(18) - 3, end(18) + 8), judge = f >= start(17), hit = f - SHEET.f1, flinch = hit >= 0 ? Math.exp(-hit / 6) : 0, up = f > start(9) && hit < 0;
      who(mayor, MAYOR, 71, judge ? [MARK[0] + 1.0, 0, MARK[2] - 0.1] : MAYOR_AT, judge ? [-0.75, 0.66] : out, { ...face(f, [[0, "neutral"], [start(11) - 20, "wow"], [SHEET.f1, "pained"], [SHEET.f1 + 16, "doubt"], [start(17), "doubt"]]), talk: talkShape(Q18, t), headTilt: up ? -5 : judge ? 3 : 0, hipDrop: 16 * flinch, shoulders: 0.9 * flinch, gesture: ask > 0 ? { name: "shrug", k: ask, t } : undefined, ...(hit >= 0 ? onHead(hatSplat(judge ? 1 : sm(hit / 26))) : {}) });
      const gasp = f >= at(15, "crack") && f < start(17), low = cam.position.y < 14 || shot === "height" || shot === "prize" || shot === "champion", first = f < L5;
      if (low) folk.forEach((x, i) => { const cheer = first && f > at(2, "town") ? 0.5 + 0.5 * Math.sin(f * 0.22 + i * 2) : 0; who(x, FOLK[i], 90 + i, SPOT[i], i === 0 && first ? [-0.9, -0.3] : [(MARK[0] - SPOT[i][0]) * 0.2, 1], { ...face(f, [[0, (["wow", "smile", "smile", "neutral"] as Expr[])[i]], [PILLOW.f1, i === 0 || i === 2 ? "shock" : "wow"], [start(8), "wow"], [start(12), "neutral"], [start(14), "wow"], [at(15, "crack"), "shock"], [start(17), "wow"], [start(18), "joy"]]), hipDrop: gasp ? 6 : 0, headTilt: gasp ? 7 : -4, gesture: cheer > 0 && i !== 0 ? { name: "up", k: cheer, side: 1, t: t + i } : undefined }); });
      if (first && low) backs.forEach((x, i) => { const cheer = i % 2 ? 0.5 + 0.5 * Math.sin(f * 0.25 + i * 1.4) : 0; who(x, { ...FOLK[(i * 3 + 1) % 4], ...(i % 3 === 0 ? { jacket: "#3f8f86", dress: undefined } : {}) }, 110 + i, BACKS[i], [(0 - BACKS[i][0]) * 0.1, -1], { expr: "smile", gesture: cheer > 0.05 ? { name: "up", k: cheer, side: 1, t: t + i } : undefined }); });
      else if (shot === "wings") who(backs[6], FOLK[1], 116, BACKS[6], [0.4, 0.9], { ...face(f, [[0, "wow"], [WINGS.f1, "shock"]]) });
      const roll = bodyK(f, L5 - 4, at(5, "go") + 8, 3, 6); if (low) who(drummer, DRUMMER, 83, DRUM_AT, [0.55, 0.83], { ...face(f, [[0, "neutral"], [L5 - 4, "stern"], [at(5, "go"), "wow"]]), headTilt: 2 * roll * Math.sin(f * 0.8), shoulders: 0.3 * roll, ...ownArms(snare(f, roll)) });
    }
    if (prize) { // evening at the baker's stall: the first slice goes to the smallest winner
      const give = at(19, "chick"), land = at(19, "first"), arm = gestureK(f, give - 5, land + 10), peck = f > land + 3 ? Math.max(0, Math.sin((f - land - 3) * 0.42)) : 0, hop = f < give ? Math.abs(Math.sin(f * 0.25)) * 0.02 : 0;
      who(hero, HERO, 5, [STALL[0] + 0.3, 0, STALL[2] - 0.92], [-0.1, 1], { ...face(f, [[0, "grin"], [give, "smile"], [land + 6, "smile_closed"]]), headTilt: 4 * arm, tilt: -2 * arm, look: -0.4 * arm, gesture: arm > 0 ? { name: "palm", k: arm, side: 1, t } : undefined });
      who(folk[2], FOLK[2], 92, [STALL[0] - 2.2, 0, 5.6], [0.5, 0.8], { expr: "smile" }); who(teacher, TEACHER, 67, [STALL[0] + 2.4, 0, 5.2], [-0.5, 0.8], { expr: "smile" });
      const u = sm((f - give + 2) / (land - give + 2)); slice.visible = true; slice.position.set(lp(STALL[0] + 0.56, STALL[0] + 0.29, u), lp(1.17, 1.13, u) + 0.08 * Math.sin(Math.PI * u), lp(8.2, 8.42, u)); slice.rotation.set(lp(0, -1.1, u), 0.15, 0);
      chick.visible = true; chick.draw((g) => drawChick(g, { look: f > give - 4 ? 0.7 : 0.1, peck, beak: peck > 0.2 && peck < 0.8 ? 1 : 0, flap: f < land ? 0.5 * Math.abs(Math.sin(f * 0.4)) : 0, blink: changeBlink(f, [L19 + 24, land - 8]) })); chick.place([STALL[0] + 0.03, 1.037 + hop, 8.34], cam, sun, { scale: 0.245, floorY: 0.004 }); chick.pool.scale.multiplyScalar(0.7);
    }
    wind.end(); feathers.end(); water.end();
    return { dof: { cInf: c.blur, focus: c.focus } };
  };
  return { root, prepare: (gl) => { day.prepare(gl); gold.prepare(gl); }, frame, moments: momentsAt, cast: { hero, champ, mayor, baker, teacher, drummer, chick, kc, folk0: folk[0], folk1: folk[1], folk2: folk[2], folk3: folk[3] } };
};
