// LOOK TEST (2026-12-27, not a short): the three changes the owner asked for, 8 s without sound.
//   0-4 s  low sun through a castle gate: golden haze, dust, the sun patch, grass that glows        4-6 s  close: black arms and hands, the rim highlight
//   6-8 s  the same gate with its bars down: the light splits into beams
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { StageLight, PRESETS } from "../../shared/render/lighting";
import { sunbeam, glowThrough } from "../../shared/render/sunbeam";
import { pbr, Spec, calmStone, wood, mud, leaves, paintedMetal } from "../../shared/render/material";
import { rng } from "../../shared/render/noise";
import { Buckets, bbox, rod } from "../../shared/build/geo";
import { barrel, farLayer, grassTufts, ground, stoneTint } from "../../shared/build/env";
import { LitCard } from "../../shared/actor/card";
import { setCardLight } from "../../shared/actor/cardlit";
import { gestureK } from "../../shared/actor/acting";
import { LOOK, Outfit } from "../../shared/actor/rig/toon";
import { facing, stand } from "../../shared/actor/rig/stand";
import { glide, mix3 } from "../../shared/render/camera";

type V3 = [number, number, number];
export const LOOKTEST_FRAMES = 240;
const unit = (v: number[]): V3 => { const l = Math.hypot(...v); return v.map((x) => x / l) as V3; };
const SUN = unit([-0.34, 0.22, -0.94]);                       // low, behind the gate and a little to the left
const G = { hw: 1.15, spring: 1.9, t: 1.1, top: 3.05, h: 5.4 }; // the gate: half width, where the arch starts, wall thickness
const SMITH: V3 = [0.62, 0, 2.7], LADY: V3 = [-0.62, 0, 2.2];
const SMITH_O: Outfit = { ...LOOK, build: "stout", skin: "#e9b98a", hat: "cap", cap: "#2f6fc0", hair: "#4a2f20", jacket: "#c8394a", pants: "#3b4152", boots: "#4a3426", moustache: "#4a2f20" };
const LADY_O: Outfit = { ...LOOK, build: "adult", skin: "#f4c9a6", hat: "hair", hair: "#7a3f22", bun: "#7a3f22", jacket: "#2f8f83", skirt: { col: "#2f8f83", len: 0.7 }, pants: "#4a4038", boots: "#3a2a22" };

const buildSet = (root: THREE.Group) => {
  const T = { wall: calmStone("ltStone", ["#6f6f74", "#7f7f83", "#8f8e90", "#77777c"], 1.3), oak: wood("ltOak"), mud: mud("ltMud", 3, undefined, 0), iron: paintedMetal("ltIron", "#2c2b2e", 0.5), leaves: leaves("ltLeaves") };
  const S: Record<string, Spec> = {
    wall: { key: "ltWall", set: T.wall, vcol: true, normal: 1.2, vary: "blend" }, core: { key: "ltCore", color: "#55534f", rough: 1, vcol: true }, ground: { key: "ltGround", set: T.mud, vcol: true, normal: 1.1, vary: "blend" },
    oak: { key: "ltOakM", set: T.oak, vcol: true }, iron: { key: "ltIronM", set: T.iron, metal: 1, vcol: true }, grass: { key: "ltGrass", color: "#6f9a3a", rough: 0.75, vcol: true, side: THREE.DoubleSide },
    clump: { key: "ltClump", set: T.leaves, normal: 1, vary: "blend" }, hills: { key: "ltHills", color: "#ffffff", vcol: true, rough: 1, metal: 0 }, plain: { key: "ltPlain", color: "#c9b48f", rough: 0.9, vcol: true },
  };
  const grey = (t: number[], k: number): V3 => { const m = (t[0] + t[1] + t[2]) / 3; return t.map((v) => (m + (v - m) * 0.3) * k) as V3; };
  const M = (k: string) => pbr(S[k] ?? S.plain), Bk = new Buckets(), r = rng(7), J = (a: number, b: number) => a + (b - a) * r();
  // the wall in courses of big blocks on a solid core (no light leaks through the joints), leaving the arched gate open
  const ch = 0.36, half = (y: number) => (y < G.spring ? G.hw : y < G.top ? Math.sqrt(G.hw ** 2 - (y - G.spring) ** 2) : 0);
  for (let c = 0; c * ch < G.h; c++) {
    const y = c * ch, open = half(y);
    for (const s of [-1, 1]) {
      const x0 = open, L = 8.85 - x0; Bk.add("core", bbox([s * (x0 + 0.15 + L / 2), y + ch / 2, 0], [L, ch + 0.01, G.t - 0.1], 0));
      for (let x = x0; x < 9;) { const w = x === x0 && c % 2 ? 0.42 : J(0.62, 0.95), t = grey(stoneTint(r), J(0.9, 1.08)); Bk.add("wall", bbox([s * (x + w / 2), y + ch / 2, 0], [w - 0.018, ch - 0.018, G.t + J(-0.015, 0.02)], 0.022, { tint: t, off: [r() * 9, r() * 9] })); x += w; }
    }
  }
  for (let i = 0; i < 15; i++) { const a = ((i + 0.5) / 15) * Math.PI, R = G.hw + 0.17; Bk.add("wall", bbox([Math.cos(a) * R, G.spring + Math.sin(a) * R, 0], [0.36, (Math.PI * R) / 15 - 0.014, G.t + 0.1], 0.02, { roll: a, tint: grey(stoneTint(r), 1.14), off: [r() * 9, r() * 9] })); }
  // a plank trestle in the sun (its top edge catches the light) and two barrels in the shade
  Bk.add("oak", bbox([1.75, 0.82, 2.35], [0.95, 0.07, 0.5], 0.012)); for (const x of [1.38, 2.12]) for (const z of [2.15, 2.55]) Bk.add("oak", bbox([x, 0.4, z], [0.07, 0.8, 0.07], 0.01, { tint: 0.85 }));
  barrel(Bk, [-2.5, 0, 1.15], 1, 0.3, { stave: "oak", iron: "iron" }); barrel(Bk, [-3.2, 0, 1.45], 0.9, 1.1, { stave: "oak", iron: "iron" });
  ground(Bk, { center: [0, 0] }); farLayer(Bk, root, M, { center: [0, 0], houses: [], k: { house: "plain", roof: "plain" } });
  Bk.meshes(M, root, { cast: (k) => k !== "ground" && k !== "hills" });
  const path = (x: number, z: number) => Math.abs(x - 0.12 * z) < 0.75; // the trodden way through the gate stays clear
  grassTufts(root, glowThrough(M("grass"), 1), { x0: -5, x1: 5, z0: 0.65, z1: 7.5 }, (x, z) => (path(x, z) ? 0.06 : 1), { n: 5200, seed: 5, h: [0.12, 0.3] });
  grassTufts(root, M("grass"), { x0: -5, x1: 5, z0: -8, z1: -0.7 }, (x, z) => (path(x, z) ? 0.05 : 1), { n: 1600, seed: 6, h: [0.12, 0.28] });
  // the bars of the gate (last shot)
  const bars = new Buckets(), grid = new THREE.Group(); for (let i = -2; i <= 2; i++) bars.add("iron", rod([i * 0.38, 0, 0], [i * 0.38, half(G.spring + 0.001) ? G.spring + Math.sqrt(G.hw ** 2 - (i * 0.38) ** 2) : 3, 0], 0.035, 10)); for (const y of [0.7, 1.4, 2.1]) bars.add("iron", rod([-G.hw, y, 0], [G.hw, y, 0], 0.03, 10));
  bars.meshes(M, grid); root.add(grid); return { grid };
};

export const lookTestWorld = (): StageWorld => {
  const root = new THREE.Group(), { grid } = buildSet(root), light = new StageLight(root, PRESETS.golden, SUN, []), smith = new LitCard(root, 3), lady = new LitCard(root, 3);
  const gate = { c: [0, G.top / 2, G.t / 2] as V3, w: 2 * G.hw, h: G.top, arch: (G.top - G.spring) / G.top, sun: light.sunDir, len: 5.2 };
  const air = sunbeam({ ...gate, haze: 0.42, dust: 110 }), beams = sunbeam({ ...gate, haze: 0.62, rays: 0.9, slats: 6, dust: 110, seed: 2 }); root.add(air.root, beams.root);
  return { root, prepare: (gl) => light.prepare(gl), frame: (f, cam, scene) => {
    const s = f < 120 ? 0 : f < 180 ? 1 : 2, u = s === 0 ? glide((f + 10) / 150) : s === 1 ? (f - 120) / 60 : (f - 180) / 60, t = f / 30;
    const C: { pos: V3; look: V3; fov: number } = [
      { pos: mix3([1.5, 1.25, 8.0], [0.7, 1.3, 6.4], u), look: mix3([0.1, 1.75, 0], [0.05, 1.6, 0], u), fov: 52 },
      { pos: mix3([1.5, 1.45, 5.75], [1.1, 1.42, 5.5], u), look: [0.62, 1.3, 2.7] as V3, fov: 36 },
      { pos: mix3([-0.9, 0.95, 7.4], [-0.45, 1.05, 6.7], u), look: [0.0, 1.6, 0] as V3, fov: 52 }][s];
    cam.position.set(...C.pos); cam.up.set(0, 1, 0); cam.lookAt(...C.look); cam.fov = C.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const cl = light.apply(scene, cam, { place: "out", shadow: { c: [0, 1, 3], r: 8 } });
    grid.visible = s === 2; air.show(s < 2, t); beams.show(s === 2, t); for (const a of [air, beams]) a.clearTo(cam, ...(s === 1 ? [SMITH] : [SMITH, LADY]));
    const g0 = gestureK(f, 40, 100), g1 = gestureK(f, 124, 178), away = s === 2;
    stand({ cam, sun: light.sunDir, card: smith, outfit: SMITH_O, seed: 5, t, at: SMITH, to: away ? facing(SMITH, LADY) : facing(SMITH, [s ? 0.9 : -0.6, 0, 7]), act: { front: { expr: s === 1 ? "smug" : "neutral", gesture: s === 1 ? { name: "hips", k: g1, t } : { name: "palm", k: g0, side: -1, t } }, side: { expr: "neutral" } } });
    stand({ cam, sun: light.sunDir, card: lady, outfit: LADY_O, seed: 8, t: t + 3, at: LADY, to: facing(LADY, s === 2 ? SMITH : [0.9, 0, 6]), act: { front: { expr: "neutral" }, side: { expr: "neutral" } } });
    setCardLight({ ...cl, edge: 0 });
    return { dof: { cInf: s === 1 ? 5 : 0, focus: SMITH } };
  } };
};
