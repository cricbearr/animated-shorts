// TRANSBENCH world: the eggdrop town (scene and materials imported untouched) with the bench's own people, loaf, barrels and cart.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { PRESETS, StageLight } from "../../shared/render/lighting";
import { setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import { changeBlink, gestureK, idle } from "../../shared/actor/acting";
import type { Expr, FrontOpts, OverInfo, Outfit } from "../../shared/actor/rig/toon";
import { drawWalk } from "../../shared/actor/rig/orient";
import { drawnLight, ownArms, stand } from "../../shared/actor/rig/stand";
import { HandCard, drawArm } from "../../shared/props/hold";
import { barrel } from "../../shared/build/env";
import { Buckets, bbox, place, rod } from "../../shared/build/geo";
import type { V3 } from "../../shared/render/direct";
import { paintAll } from "../eggdrop/mats";
import { buildScene, loadKit, loaf } from "../eggdrop/scene";
import { SUN } from "../eggdrop/story";
import { BAKER_AT, CLIPS, HIDE_AT, LEN, MAYOR_AT, PEEK, REVEAL_PUSH, SEARCH, THIEF_AT, WHEEL, bakerAt3, cartX, loafA, loafB, mayorAt, minuteAt, searchSize, spin, wheelSize, AZ_A, AZ_B } from "./takes";
import { Clip, lens, momentsOf } from "./join";

const THIEF: Outfit = { build: "lean", skin: "#f0c8a2", hat: "cap", cap: "#4a5a3a", hair: "#3a2a22", jacket: "#4a5a3a", vest: "#c9a45a", armInk: true, pants: "#5b4a3c", boots: "#3b2a22" };
const MAYOR: Outfit = { build: "stout", skin: "#d9a077", hat: "tophat", hatBand: "#c33b3b", jacket: "#2f4668", buttons: "#e8c45a", sash: "#c33b3b", armInk: true, pants: "#2a3040", boots: "#1f1a1c", moustache: "#d8d4cc", bushy: true };
const BAKER: Outfit = { build: "stout", skin: "#efc09a", hat: "bald", hair: "#5c4030", jacket: "#f3efe4", buttons: "#c9b89a", armInk: true, pants: "#6a6f78", boots: "#33261e", moustache: "#5c4030" };
const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
const face = (f: number, s: [number, Expr][]) => { let e = s[0][1]; for (const [x, v] of s) if (f >= x) e = v; return { expr: e, blink: changeBlink(f, s.slice(1).map(([x]) => x)) }; };

/** clip 3 as one shot: the search shot, with a small push once he is uncovered */
const REVEAL: Clip = { ...CLIPS[2], seam: 1e4, a: { ...CLIPS[2].a } };
const lensAt = (k: number, f: number, cut: boolean, side?: 0 | 1) => {
  if (k === 2 && !cut) { const u = sm((f - REVEAL_PUSH.f) / REVEAL_PUSH.n), a = CLIPS[2].a, on = a.on as (f: number) => V3; return lens({ ...REVEAL, a: { ...a, size: lp(searchSize(f), REVEAL_PUSH.size, u), on: (g) => { const p = on(g); return [p[0], lp(p[1], 1.3, u), lp(p[2], 4.4, u)]; } } }, f); }
  // the cut versions are framed the way we would frame them today: a follow shot and a plain wide, not the matched pictures of the joins
  if (k === 2) return lens({ ...CLIPS[2], a: { ...CLIPS[2].a, size: 4.2, on: (g) => [mayorAt(g)[0] + 0.5, 1.18, 4.75] } }, f, cut, side);
  if (k === 3 && cut) { const c = CLIPS[3]; return lens({ ...c, b: { ...c.b, size: 4.4, on: (g) => [cartX(g) + 0.8, WHEEL.y + 0.62, WHEEL.z] } }, f, cut, side); }
  if (k === 3) { const c = CLIPS[3]; return lens({ ...c, b: { ...c.b, size: wheelSize(f) } }, f, cut, side); }
  return lens(CLIPS[k], f, cut, side);
};
export const camOf = lensAt;

export const transWorld = async (cut: boolean, load?: Parameters<typeof loadKit>[0]): Promise<StageWorld & { cast: Record<string, LitCard> }> => {
  const set = buildScene(paintAll(), await loadKit(load)), { root, M } = set, day = new StageLight(root, PRESETS.day, SUN); set.drape.visible = false;
  const Bk = new Buckets(); barrel(Bk, [HIDE_AT[0] - 0.36, 0, 4.66], 1.12, 0.3, { stave: "floor", iron: "iron" }); barrel(Bk, [HIDE_AT[0] + 0.36, 0, 4.7], 1.12, 1.9, { stave: "floor", iron: "iron" }); barrel(Bk, [HIDE_AT[0] + 1.05, 0, 4.5], 1.12, 0.9, { stave: "floor", iron: "iron" });
  Bk.add("oak", bbox([HIDE_AT[0] - 1.12, 0.32, 4.6], [0.66, 0.64, 0.6], 0.02, { yaw: 0.2 })); for (const y of [0.12, 0.32, 0.52]) Bk.add("beam", bbox([HIDE_AT[0] - 1.12, y, 4.6], [0.7, 0.05, 0.64], 0.012, { yaw: 0.2 })); Bk.meshes(M, root);
  const mesh = (gs: THREE.BufferGeometry[], k: string, to: THREE.Object3D) => gs.forEach((g) => { const m = new THREE.Mesh(g, M(k)); m.castShadow = m.receiveShadow = true; to.add(m); });
  const bread = new THREE.Group(); mesh(loaf([0, 0, 0], 0.66, 0.34, 0), "bread", bread); root.add(bread);
  // the getaway cart: two wheels on an axle, a flat bed, the loaf and friends, two shafts to his hands
  const cart = new THREE.Group(), wheels: THREE.Group[] = [-1, 1].map((s) => { const g = new THREE.Group(); mesh([new THREE.TorusGeometry(WHEEL.r, WHEEL.tube, 10, 48)].map((x) => place(x, [0, 0, 0])), "beam", g); mesh([place(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 18), [0, 0, 0], { pitch: Math.PI / 2 }), ...Array.from({ length: 8 }, (_, i) => rod([0, 0, 0], [Math.sin((i / 8) * Math.PI * 2) * WHEEL.r, Math.cos((i / 8) * Math.PI * 2) * WHEEL.r, 0], 0.026, 8))], "oak", g); g.position.set(0, WHEEL.y, s > 0 ? 0 : -1.0); cart.add(g); return g; });
  mesh([bbox([0, 0.94, -0.5], [1.5, 0.07, 0.78], 0.015), bbox([0, 1.06, -0.12], [1.5, 0.22, 0.05], 0.012), bbox([0, 1.06, -0.88], [1.5, 0.22, 0.05], 0.012), bbox([-0.74, 1.06, -0.5], [0.05, 0.22, 0.78], 0.012)], "oak", cart); mesh([rod([0, WHEEL.y, -1.05], [0, WHEEL.y, 0.02], 0.045)], "beam", cart); for (const z of [-0.2, -0.8]) mesh([rod([0.6, 0.92, z], [1.75, 0.72, z], 0.03)], "beam", cart);
  mesh([...loaf([0.05, 1.27, -0.42], 0.66, 0.34, 0.15), ...loaf([-0.45, 1.16, -0.55], 0.5, 0.26, 1.1, 0.92), ...loaf([0.52, 1.15, -0.6], 0.46, 0.25, 0.7, 0.96)], "bread", cart); root.add(cart);
  const thief = new LitCard(root), mayor = new LitCard(root), baker = new LitCard(root), hands = new HandCard(root, 0.34), all = [thief, mayor, baker, hands.card], out: [number, number] = [0, 1];

  const frame = (code: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const force = code >= 20000 ? 1 : code >= 10000 ? 0 : undefined, moment = code % 10000, k = Math.min(CLIPS.length - 1, Math.floor(moment / LEN)), u = moment - k * LEN, f = Math.floor(u + 1e-6), t = f / 30, { cam: c, side } = lensAt(k, u, cut, force as 0 | 1 | undefined);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const base = k === 0 || k === 1 ? { c: c.focus as V3, r: 3.4 } : { c: c.focus as V3, r: k === 3 && !side ? 8 : 4.2 }; setCardLight(day.apply(scene, cam, { place: "out", shadow: base })); const sun = day.sunDir;
    for (const x of all) x.visible = false; bread.visible = cart.visible = false; set.wave(f); const min = cut ? Math.min(0, minuteAt(u)) : minuteAt(u); set.minute.rotation.z = k === 3 ? -min : -1.2; set.hour.rotation.z = k === 3 ? -Math.max(0, min) / 12 : -0.35;
    const who = (card: LitCard, outfit: Outfit, seed: number, p: V3, to: [number, number], front: FrontOpts) => stand({ cam, sun, card, outfit, seed, t: t + k * 7, at: p, to, act: { front, side: { expr: front.expr } } });
    /** the loaf in both arms: hands on its two ends, in front of it */
    const hold = (card: LitCard, o: Outfit, seed: number, p: V3, l: V3, bob: number, az: number, front: FrontOpts) => { let info: OverInfo | null = null; bread.visible = true; const yaw = (az * Math.PI) / 180, cy = Math.cos(yaw), sy = Math.sin(yaw); bread.rotation.y = yaw; bread.position.set(l[0], l[1] + bob, l[2]); who(card, o, seed, p, out, { ...front, ...ownArms((_g, i) => { info = i; }) }); hands.ahead = 0.37; hands.begin(cam, p); const i = info as OverInfo | null; if (i) hands.draw((g) => { for (const s of [0, 1] as const) drawArm(g, i, hands.from(i.sh[s]), hands.see([l[0] + (s ? 0.27 : -0.27) * cy + 0.12 * sy, l[1] + bob - 0.03, l[2] - (s ? 0.27 : -0.27) * sy + 0.12 * cy]), { side: s ? 1 : -1 }); }, sun); };
    const walk = (card: LitCard, o: Outfit, seed: number, key: string, posAt: (f: number) => V3, f0: number, f1: number, act: { front: FrontOpts; side: { expr?: Expr } }) => { const w = drawWalk({ cam, card, outfit: o, seed, light: drawnLight(cam, sun), key, posAt, f0, f1, f, idle: idle(t, seed), stride: 0.62, act: () => act as never }); card.visible = true; card.place(w.at, cam, sun, { scale: w.scale, mirror: w.mirror }); };
    if (k === 0) { if (!side) hold(baker, BAKER, 61, BAKER_AT, loafA, 0.012 * Math.sin(f * 0.2), AZ_A, { ...face(f, [[0, "grin"], [24, "joy"]]), headTilt: 3 * Math.sin(f * 0.11), shoulders: 0.25 }); else hold(thief, THIEF, 5, THIEF_AT, loafB, 0.008 * Math.sin(f * 0.3), AZ_B, { ...face(f, [[0, "smug"], [96, "wink"]]), headTilt: -4 + 2 * Math.sin(f * 0.13), look: 0.3 }); }
    else if (k === 1) { if (!side) { const p = gestureK(f, 34, 200); who(mayor, MAYOR, 43, MAYOR_AT, out, { ...face(f, [[0, "doubt"], [20, "shock"], [34, "angry"]]), look: 0.7, tilt: 4 * p, headTilt: -3 * p, shoulders: 0.6 * Math.exp(-Math.max(0, f - 20) / 8) * (f >= 20 ? 1 : 0), gesture: p > 0 ? { name: "point", k: p, side: 1, t } : undefined }); } else { const j = f - CLIPS[1].seam; hold(thief, THIEF, 5, THIEF_AT, loafB, 0, 6, { ...face(f, [[0, "wow"]]), blink: j > 38 && j < 42 ? 1 : 0, look: 0, shoulders: 0.75 + 0.35 * Math.exp(-Math.max(0, j - 9) / 5) }); } }
    else if (k === 2) {
      const hid = cut ? f < CLIPS[2].seam : f < PEEK.f0; walk(mayor, MAYOR, 43, "tbMayor", mayorAt, SEARCH.f0, SEARCH.f1, { front: { expr: "doubt" }, side: { expr: "stern" } }); walk(baker, BAKER, 61, "tbBaker", bakerAt3, SEARCH.f0, SEARCH.f1, { front: { expr: "worry" }, side: { expr: "nervous" } }); if (cut && f >= CLIPS[2].seam) mayor.visible = baker.visible = false;
      if (!hid) { const up = cut ? 1 : sm((f - PEEK.f0) / (PEEK.f1 - PEEK.f0)); who(thief, THIEF, 5, [HIDE_AT[0], -0.62 * (1 - up) - 0.1, HIDE_AT[2]], out, { ...face(f, [[0, "nervous"], [100, "smug"]]), look: f < 98 ? 0.9 : 0, headTilt: f < 98 ? 5 : -3 }); } }
    else if (!side) { /* the clock alone */ }
    else { cart.visible = true; cart.position.set(cartX(u), 0, WHEEL.z); wheels.forEach((w) => (w.rotation.z = -spin(u) - minuteAt(CLIPS[3].seam))); walk(thief, THIEF, 5, "tbThief", (g) => [cartX(g) + 1.72, 0, WHEEL.z - 0.5], 0, 200, { front: { expr: "grin" }, side: { expr: "grin" } }); }
    return { dof: { cInf: c.blur, focus: c.focus } };
  };
  const moments = (f: number) => { const k = Math.min(CLIPS.length - 1, Math.floor(f / LEN)), o = k * LEN; return k === 2 ? [f] : momentsOf(CLIPS[k], f - o, cut).map((m) => (m >= 20000 ? 20000 + ((m - 20000) + o) : m >= 10000 ? 10000 + ((m - 10000) + o) : m + o)); };
  return { root, prepare: (gl) => day.prepare(gl), frame, moments, cast: { thief, mayor, baker } };
};
