// HEROPROPBENCH studio: each prop on its own, draft on the left, new on the right, then both in close-up. Same sun, sky and painted
// materials as the short; a plain wall and an oak table so nothing hides the object.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import type { V3 } from "../../shared/render/direct";
import { PRESETS, StageLight } from "../../shared/render/lighting";
import { setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import { bbox } from "../../shared/build/geo";
import { matFor, paintAll, specs } from "../eggdrop/mats";
import { Canopy, Cords, Egg } from "../eggdrop/props3d";
import { SUN } from "../eggdrop/story";
import { Scissors, snip } from "../../shared/props/scissors";
import { RealEgg } from "../../shared/props/egg";
import { contactPatch } from "../../shared/props/mats";
import { ChuteView, placeEgg } from "./scene";
import { EGG_R, bakeHover } from "./drop";

export type Part = "scissors" | "parachute" | "egg";
export const SEG = 150, PARTS: Part[] = ["scissors", "parachute", "egg"], STUDIO = SEG * 3, PAIR = 84, OLD = 24; // both together, then the draft close up, then the new one
export const labelAt = (f: number) => { const u = f % SEG; return { part: PARTS[Math.floor(f / SEG)], mode: u < PAIR ? "pair" : u < PAIR + OLD ? "old" : "new" } as const; };
const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
/** the draft's scissors as eggdrop/props2d.ts draws them, on their own */
const oldScissors = (card: LitCard, f: number, cam: THREE.Camera, sun: V3, p: V3) => { card.draw((g) => { const u = 3, H: [number, number] = [430, 500], s0 = Math.abs(Math.sin(f * 0.45)); for (const s of [-1, 1]) { const a = Math.PI - 0.1 + s * (0.07 + 0.24 * s0), t: [number, number] = [H[0] + 82 * u * Math.cos(a), H[1] + 82 * u * Math.sin(a)]; g.band([H, t], "#d3dbe3", 12 * u, 4 * u, "round"); g.ell(H[0] + 20 * u, H[1] - s * 13 * u, 12 * u, 10 * u, null, 6 * u); } }); card.visible = true; card.place(p, cam, sun, { scale: 0.273, floorY: -9 }); card.pool.visible = card.proxy.visible = false; card.cores.forEach((c) => (c.visible = false)); };

export const propStudio = (): StageWorld & { bakeMs: number } => {
  const root = new THREE.Group(), M = matFor(specs(paintAll())), add = (k: string, g: THREE.BufferGeometry) => { const m = new THREE.Mesh(g, M(k)); m.castShadow = m.receiveShadow = true; root.add(m); }, light = new StageLight(root, PRESETS.day, SUN), t0 = Date.now();
  add("wall", bbox([0, 1.4, -1.5], [9, 5, 0.1], 0)); for (let i = 0; i < 9; i++) add("oak", bbox([0, -0.04, -0.72 + i * 0.18], [4.4, 0.08, 0.176], 0.008, { rot: false, tint: 0.92 + 0.035 * ((i * 5) % 4), off: [i * 1.7, i * 0.6] })); add("ground", bbox([0, -1.2, 0], [12, 0.1, 6], 0));
  const sc = new Scissors(root), card = new LitCard(root), HANG = { old: [-0.56, 0.42, -0.2] as V3, now: [0.56, 0.42, -0.2] as V3 };
  const chute = new Canopy(root, M("cloth"), 0.5, "#d6352d", "#f27f68", 0.2), cords = new Cords(root, M("string"), 6, 0.006), eOld = new Egg(root, M, EGG_R, true), eNew = new RealEgg(root, EGG_R, true), v = new THREE.Vector3(); placeEgg(eNew, HANG.now, 0);
  const belt = (i: number): V3 => { v.set(...eNew.belt(i)).applyMatrix4(eNew.g.matrixWorld); return [v.x, v.y, v.z]; }, hover = bakeHover(HANG.now, belt, SEG), view = new ChuteView(root, hover), patch = contactPatch(); root.add(patch); const bakeMs = Date.now() - t0;

  const frame = (f0: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const f = Math.floor(f0), { part, mode } = labelAt(f), u = f % SEG, near = mode !== "pair", x = near ? (mode === "old" ? -1 : 1) : 0, k = near ? (u - PAIR - (mode === "new" ? OLD : 0)) / 40 : u / PAIR;
    // [focus, distance, side angle, height angle] of the lens
    const L: Record<Part, [V3, number, number, number]> = { scissors: near ? [[x * 0.16, 0.62, 0], 0.62 - 0.07 * k, mode === "new" ? -14 + 26 * k : -4, 5] : [[0, 0.6, 0], 1.25, -5 + 10 * k, 4], parachute: near ? [[x * 0.56, mode === "new" ? 1.12 - 0.34 * sm(k) : 1.1 - 0.2 * k, -0.2], 1.5, -16 + 14 * k, -8 + 10 * k] : [[0, 0.94, -0.2], 3.7, -4 + 8 * k, 3], egg: near ? [[x * 0.2, 0.18, 0], 0.62 - 0.08 * k, -6 + 12 * k, 12] : [[0, 0.17, 0], 1.3, -5 + 10 * k, 12] }, [at, d, az, el] = L[part], A = (az * Math.PI) / 180, E = (el * Math.PI) / 180;
    cam.position.set(at[0] + d * Math.sin(A) * Math.cos(E), at[1] + d * Math.sin(E), at[2] + d * Math.cos(A) * Math.cos(E)); cam.up.set(0, 1, 0); cam.lookAt(...at); cam.fov = 52; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); setCardLight(light.apply(scene, cam, { place: "out", shadow: { c: at, r: part === "parachute" ? 2.6 : 1.5 } }));
    const sun = light.sunDir; card.visible = sc.g.visible = view.visible = chute.mesh.visible = eOld.g.visible = eNew.g.visible = patch.visible = false; cords.hide();
    if (part === "scissors") { oldScissors(card, u, cam, sun, [-0.2, 0.36, 0]); sc.g.visible = true; const [a] = snip(u, 26, 0.36); sc.set(a); const turn = near ? 0 : Math.sin(u * 0.05) * 0.5; sc.g.position.set(0.165, 0.62, 0); sc.g.rotation.set(0.25, Math.PI + turn, 0.12); }
    else if (part === "parachute") { const o = HANG.old; chute.mesh.visible = eOld.g.visible = view.visible = eNew.g.visible = true; chute.mesh.position.set(o[0], o[1] + 1, o[2]); chute.mesh.rotation.set(0, 0.3, 0); chute.shape(1 + 0.03 * Math.sin(u * 0.16), u); cords.tie(chute, 1, [o[0], o[1] + 0.13, o[2]]); eOld.g.position.set(...o); eOld.g.rotation.set(0, 0.35, 0); eOld.split(0); eOld.top.visible = true; eOld.top.position.y = 0; placeEgg(eNew, HANG.now, 0); eNew.crack(0); view.update(hover.frames(u)); }
    else { const kc = near ? c01((u - PAIR - (mode === "new" ? OLD + 8 : 6)) / (mode === "new" ? 30 : 12)) : c01((u - 40) / 34); eOld.g.visible = eNew.g.visible = patch.visible = true; eOld.g.position.set(-0.2, 0.177, 0); eOld.g.rotation.set(0, 0.35, 0); eOld.split(kc); placeEgg(eNew, [0.2, EGG_R * 1.3 + 0.001, 0], 0.045 + (kc > 0 && kc < 0.4 ? 0.03 * Math.sin(u * 1.3) : 0)); eNew.crack(kc); patch.position.set(0.2, 0.002, 0); patch.scale.set(0.27, 1, 0.25); }
    return { dof: { cInf: near ? 2.5 : 0, focus: at } };
  };
  return { root, prepare: (gl) => light.prepare(gl), frame, bakeMs };
};
