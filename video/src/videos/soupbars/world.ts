// SOUPBARS world logic (no React: the headless check runs it too) for the short on the shared stylized renderer (from the starter template, README.md there).
//   world  scene.ts (cell, corridor, keep, pier)    light  StageLight per preset (golden, night, day)
//   cast   cast.ts: the baker, the jailer, the new prisoner, KC, on LitCards
//   props  2D in the hands (props2d.ts), 3D in the world (soup drops, rust, flakes, rope, rain)
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { StageLight, PRESETS, ShotLight, roomLight, PresetName } from "../../shared/render/lighting";
import { OVERLAY } from "../../shared/render/layers";
import { setCardLight } from "../../shared/actor/cardlit";
import { F } from "./beats";
import { paintAll } from "./mats";
import { buildScene, Dyn } from "./scene";
import { loadKit } from "./town";
import { makeCast, cardWorld } from "./cast";
import {
  TOTAL, FPS, SHOTS, shotAt, camAt, dofAt, CELL, WIN, DOOR, COR, BAR_X, BAR_Z, BAR_Y0, BAR_Y1, SUN_GOLD, SUN_DAY, SUN_NIGHT,
  BK1, rustAt, stainAt, thinAt, SNAP, CRUMBLE, THROWS, flash, dropY, barGrip, barBend, V3,
} from "./story";

export const SOUPBARS_FRAMES = TOTAL;

// ---------------- the places as light sees them ----------------
/** the storm: the verified night preset under heavy cloud, no moon disc, a darker exposure (the owner: draft 1's night
 *  was too bright; it ran at night expo x 1.15 with an open blue sky). Lightning lifts it on the flashes. */
const STORM = {
  ...PRESETS.night,
  sky: { zen: "#0a1124", mid: "#16203c", hor: "#2b3753", gnd: "#1b1d28", sunCol: [0.4, 0.45, 0.6] as [number, number, number], clouds: 0, disc: 0 },
  env: { ...PRESETS.night.env, out: 1.15 },
  expo: { out: 1.22, in: 1.22 },
};
/** the cell at night: moonlight through the bars, warm practicals (a lantern and a candle) and warm card light; the
 *  interior exposure is lifted so the frame stays bright enough for look_check (a lamplit room, not a dark one) */
const NIGHT_CELL = {
  ...PRESETS.night,
  sun: { col: "#aebfff", I: 1.3, el: 34, inK: 0.7 },
  // draft 3 read as day: the window showed the night preset's blue sky and clouds at interior exposure. A deep navy
  // sky with the moon, no clouds, and the room's light from the lantern and candle instead of a lifted exposure.
  sky: { zen: "#050a1c", mid: "#0b1430", hor: "#17234a", gnd: "#101220", sunCol: [0.55, 0.6, 0.75] as [number, number, number], clouds: 0, disc: 0.9 },
  env: { ...PRESETS.night.env, in: 1.9 },
  expo: { out: 1.35, in: 1.42 },
  // visual review: a cooler ambient (it read as the golden shots); the warmth stays in the lantern and candle pools
  card: { ...PRESETS.night.card, ambIn: [0.78, 0.72, 0.66] as [number, number, number], sunIn: [0.46, 0.53, 0.74] as [number, number, number], groundIn: [0.62, 0.55, 0.48] as [number, number, number] },
};
const SUN_MOON: V3 = (() => { const v: V3 = [-0.85, 0.55, -0.3], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();
const cellBox = { x0: CELL.x0, x1: CELL.x1, z0: CELL.z0, z1: CELL.z1, h: CELL.h };
const cellOpen = [
  { wall: "x0" as const, a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1, kind: "window" as const },
  { wall: "x1" as const, a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door" as const, k: 0.9 },
];
const INT_GOLD = roomLight("sunlit", cellBox, cellOpen, { walls: "#cbb99a", floor: "#9a9282", ceiling: "#6e5038", patches: [], bounceAt: [1.2, 0.8, -1.1] });
const INT_DAY = roomLight("sunlit", cellBox, cellOpen, { walls: "#cbb99a", floor: "#9a9282", ceiling: "#6e5038", patches: [{ c: [-1.15, 0, -1.25], w: 1.0, d: 0.9, yaw: 0.2 }], bounceAt: [-1.15, 0.35, -1.25] });
const INT_NIGHT = roomLight("lamplit", { x0: CELL.x0, x1: CELL.x1, z0: CELL.z0, z1: CELL.z1, h: CELL.h }, [
  { wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1, kind: "window", k: 0.9 }, { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door" }],
  { walls: "#cfab80", floor: "#94785a", ceiling: "#5e4632" });
const INT_COR = roomLight("soft", { x0: COR.x0, x1: COR.x1, z0: COR.z0, z1: COR.z1, h: COR.h }, [
  { wall: "x1", a: -1.9, b: -1.1, y0: 1.35, y1: 2.15, kind: "window" }, { wall: "x0", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h, kind: "door", k: 1.3 }], { walls: "#9b958a", floor: "#8a8274" });

/** per shot: the shadow frustum round what the camera sees */
const SHADOW: Record<number, { c: V3; r: number }> = {
  1: { c: [-1.0, 1.2, -1.0], r: 3.2 }, 2: { c: [-1.1, 1.0, -0.8], r: 2.8 }, 3: { c: [1.2, -6, -1.4], r: 16 }, 4: { c: [-1.3, 1.2, -0.5], r: 2.6 },
  5: { c: [0.8, 1.1, -1.2], r: 3.6 }, 6: { c: [1.0, 1.1, -1.4], r: 3.6 }, 7: { c: [1.8, 1.2, -1.3], r: 2.8 }, 8: { c: [-1.3, 1.2, -1.0], r: 2.8 },
  9: { c: [1.6, 1.2, -1.6], r: 3.4 }, 10: { c: [BAR_X, 1.5, -1.3], r: 1.2 }, 11: { c: [-1.6, 1.3, -1.3], r: 2.4 }, 12: { c: [-2.4, 0, -1.4], r: 12 },
  13: { c: [-2.4, 1.5, -1.4], r: 2.2 }, 14: { c: [-2.8, -2, -1.4], r: 9 }, 15: { c: [0, 0.8, -1.2], r: 3.4 }, 16: { c: [3000, 0.6, 0], r: 2.0 },
  17: { c: [2998.4, 0.6, 0.2], r: 3.2 }, 18: { c: [-1.6, 1.2, -1.1], r: 2.6 }, 19: { c: [-2.0, 1.3, -1.3], r: 2.0 }, 20: { c: [0.8, 1.0, -1.2], r: 3.4 },
  21: { c: [-1.4, 1.1, -1.0], r: 2.6 }, 22: { c: [0.8, 1.1, -1.2], r: 3.8 },
};

// ---------------- small helpers ----------------
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (i: number, k = 0) => { let h = (i * 374761393 + k * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
/** an effect card: a camera-facing plane with its own canvas (shock lines, sparkle) */
export class FxCard {
  mesh: THREE.Mesh; private cv = document.createElement("canvas"); private tex: THREE.CanvasTexture;
  constructor(root: THREE.Object3D) {
    this.cv.width = this.cv.height = 500; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    this.mesh.layers.set(OVERLAY); this.mesh.renderOrder = 3; this.mesh.visible = false; root.add(this.mesh);
  }
  show(cam: THREE.Camera, at: V3, size: number, draw: (g: CanvasRenderingContext2D) => void) {
    const g = this.cv.getContext("2d")!; g.clearRect(0, 0, 500, 500); draw(g); this.tex.needsUpdate = true;
    const toCam = new THREE.Vector3().subVectors(cam.position, new THREE.Vector3(...at)).normalize().multiplyScalar(0.15);
    this.mesh.position.set(at[0] + toCam.x, at[1] + toCam.y, at[2] + toCam.z); this.mesh.quaternion.copy(cam.quaternion); this.mesh.scale.setScalar(size); this.mesh.visible = true;
  }
}

// ---------------- the world ----------------
export const soupWorld = async (load?: Parameters<typeof loadKit>[0]): Promise<StageWorld> => {
  const kit = await loadKit(load);
  const { root, dyn } = buildScene(paintAll(), kit);
  const L: Record<string, StageLight> = {
    golden: new StageLight(root, PRESETS.golden, SUN_GOLD, [INT_GOLD, INT_COR]),
    night: new StageLight(root, STORM, SUN_NIGHT, [INT_DAY, INT_COR]),
    nightIn: new StageLight(root, NIGHT_CELL, SUN_MOON, [INT_NIGHT, INT_COR]),
    day: new StageLight(root, PRESETS.day, SUN_DAY, [INT_DAY, INT_COR]),
  };
  const fx = new FxCard(root), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3(1, 1, 1);
  const cast = makeCast(root, dyn, fx);
  const soupMat = (dyn.drops.material as THREE.Material);
  const streams = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), soupMat); m.frustumCulled = false; m.visible = false; root.add(m); return m; });
  /** a tube through pts with a radius per point (8 sides, capped by the taper) */
  const tube = (pts: V3[], rad: number[]) => {
    const P = pts.map((p) => new THREE.Vector3(...p)), pos: number[] = [], nor: number[] = [], idx: number[] = [], S = 8;
    for (let i = 0; i < P.length; i++) {
      const t = (i < P.length - 1 ? P[i + 1].clone().sub(P[i]) : P[i].clone().sub(P[i - 1])).normalize();
      const a = Math.abs(t.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), nA = new THREE.Vector3().crossVectors(t, a).normalize(), nB = new THREE.Vector3().crossVectors(t, nA);
      for (let j = 0; j < S; j++) { const th = (j / S) * Math.PI * 2, nn = nA.clone().multiplyScalar(Math.cos(th)).add(nB.clone().multiplyScalar(Math.sin(th))); pos.push(P[i].x + nn.x * rad[i], P[i].y + nn.y * rad[i], P[i].z + nn.z * rad[i]); nor.push(nn.x, nn.y, nn.z); }
    }
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c = a + S, e = b + S; idx.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  };
  // the middle bar gets its own geometry, bent per frame from its rest shape
  dyn.bars[2].geometry = dyn.bars[2].geometry.clone(); dyn.bars[2].frustumCulled = false;
  const barRest = (dyn.bars[2].geometry.attributes.position.array as Float32Array).slice();
  const rainPos: number[][] = Array.from({ length: 700 }, (_, i) => [hash(i, 1) * 8 - 4, hash(i, 2) * 8, 1 + hash(i, 3) * 9]);
  // the light shaft through the barred window (golden and morning) and dust motes drifting in it
  const shaft = (dir: V3, k: number) => {
    const d = new THREE.Vector3(-dir[0], -dir[1], -dir[2]).normalize().multiplyScalar(3.4), x0 = CELL.x0 - 0.3;
    const c = [[WIN.z0 + 0.05, WIN.y0 + 0.03], [WIN.z1 - 0.05, WIN.y0 + 0.03], [WIN.z1 - 0.05, WIN.y1 - 0.03], [WIN.z0 + 0.05, WIN.y1 - 0.03]];
    const pos: number[] = [], al: number[] = [];
    for (let i = 0; i < 4; i++) { const [za, ya] = c[i], [zb, yb] = c[(i + 1) % 4];
      for (const [z, y, e] of [[za, ya, 0], [zb, yb, 0], [zb, yb, 1], [za, ya, 0], [zb, yb, 1], [za, ya, 1]] as [number, number, number][]) { pos.push(x0 + d.x * e, y + d.y * e, z + d.z * e); al.push(1 - e); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("al", new THREE.Float32BufferAttribute(al, 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uK: { value: k } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: "attribute float al; varying float vA; void main(){ vA = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform float uK; varying float vA; void main(){ gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * uK * vA * vA, 1.0); }" });
    const mesh = new THREE.Mesh(g, m); mesh.layers.set(OVERLAY); mesh.renderOrder = 2; mesh.visible = false; root.add(mesh); return mesh;
  };
  const shaftGold = shaft(L.golden.sunDir, 0.07), shaftDay = shaft(L.day.sunDir, 0.04);
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: "#fff1d0", transparent: true, opacity: 0.55, depthWrite: false, fog: false }), 90);
  motes.layers.set(OVERLAY); motes.frustumCulled = false; root.add(motes);
  const moteAt = (dir: V3, f: number, eye: THREE.Vector3) => {
    const d = new THREE.Vector3(-dir[0], -dir[1], -dir[2]).normalize();
    for (let i = 0; i < 90; i++) {
      const e = 0.15 + hash(i, 11) * 2.6, z = WIN.z0 + 0.1 + hash(i, 12) * 0.8, y = WIN.y0 + 0.1 + hash(i, 13) * 0.8, dr = f * 0.004;
      v.set(CELL.x0 + d.x * e, y + d.y * e + 0.05 * Math.sin(f * 0.02 + i), z + d.z * e + 0.04 * Math.sin(f * 0.017 + i * 1.7) + dr * (hash(i, 14) - 0.5));
      q.identity(); m4.compose(v, q, new THREE.Vector3(1, 1, 1).multiplyScalar((0.0018 + hash(i, 15) * 0.0016) * clamp(v.distanceTo(eye) / 1.4, 0.15, 1))); // smaller, and never big blobs right at the lens
      motes.setMatrixAt(i, m4);
    }
    motes.count = 90; motes.instanceMatrix.needsUpdate = true;
  };

  const frame = (f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const s = shotAt(f), c = camAt(s.id, f), light = L[s.preset as PresetName], t = f / FPS;
    for (const l of Object.values(L)) { const on = l === light; l.sun.visible = l.sky.visible = on; l.bounce.visible = on; }
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
    cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const night = s.preset === "night", fl = night ? flash(f) : 0, lamp = s.preset === "nightIn";
    dyn.lantern.intensity = lamp ? 9 * (1 + 0.05 * Math.sin(f * 0.9) + 0.03 * Math.sin(f * 2.3)) : 0; dyn.candle.intensity = lamp ? 3 * (1 + 0.12 * Math.sin(f * 1.7)) : 0; dyn.glows.visible = lamp;
    const SL: ShotLight = { place: s.place === 1 ? 1 : s.place, shadow: SHADOW[s.id], expo: s.expo };
    const cl = light.apply(scene, cam, SL, { expo: 1 + 0.9 * fl, env: 1 + 1.2 * fl, sky: s.sky ?? (s.place !== "out" && s.preset !== "nightIn" ? 0.78 : 1) });
    setCardLight(cl);
    const sun = light.sunDir;
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), sv = new THREE.Vector3(...sun);
    const canvasLight = Math.round(Math.atan2(-sv.y, sv.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);

    world(dyn, f, s.id, cam, fl);
    const inCell = s.place !== "out", gold = inCell && s.preset === "golden", day = inCell && s.preset === "day";
    shaftGold.visible = gold; shaftDay.visible = day; motes.visible = gold || day;
    if (gold || day) moteAt(gold ? L.golden.sunDir : L.day.sunDir, f, cam.position);

    cast(f, s, cam, sun, canvasLight);
    return { dof: dofAt(f) };
  };

  return { root, prepare: (gl) => Object.values(L).forEach((l) => l.prepare(gl)), frame };

  // ---------------- the world over time ----------------
  function world(d: Dyn, f: number, id: number, cam: THREE.PerspectiveCamera, fl: number) {
    const rust = rustAt(f), thin = thinAt(f);
    d.rustA.u.uRust.value = rust; d.rustB.u.uRust.value = rust; d.rustA.u.uThin.value = thin;
    const crumble = id === 18 ? clamp((f - CRUMBLE.f0) / (CRUMBLE.f1 - CRUMBLE.f0)) : f >= CRUMBLE.f1 ? 1 : 0;
    d.rustB.u.uThin.value = thin + (1 - thin) * clamp(crumble * 2.2);
    const oldBars = f < 1705, escaped = f >= 1252;
    d.bars.forEach((b, i) => {
      b.visible = oldBars && !(i === 2 && escaped) && !((i === 1 || i === 3) && crumble >= 1);
      b.position.set(BAR_X, (BAR_Y0 + BAR_Y1) / 2, BAR_Z[i]); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1);
      if ((i === 1 || i === 3) && crumble > 0.3) { const k = sm((crumble - 0.3) / 0.7); b.scale.set(1 - 0.5 * k, 1 - k, 1 - 0.5 * k); b.position.y = BAR_Y0 + (BAR_Y1 - BAR_Y0) * (1 - k) / 2; }
      // the grille-side jitter of the bars when the ladle bangs is on the grille; the middle bar's twist and snap:
      // the middle bar bends in his hands until it snaps (cast.ts then carries the piece in his hand)
      if (i === 2) {
        const pa = b.geometry.attributes.position as THREE.BufferAttribute, k = f >= 1130 && f < SNAP.snap ? barGrip(f).k : 0, cy = (BAR_Y0 + BAR_Y1) / 2;
        for (let n = 0; n < pa.count; n++) { const y = barRest[n * 3 + 1], [dx, dz] = barBend(cy + y, k); pa.setXYZ(n, barRest[n * 3] + dx, y, barRest[n * 3 + 2] + dz); }
        pa.needsUpdate = true;
      }
      b.updateMatrixWorld();
    });
    d.newBars.forEach((b) => (b.visible = !oldBars));
    // the grille: banged (shot 5), open in the morning, swung shut behind the new prisoner
    let ang = 0, jit = 0;
    if (id === 15) ang = 1.75 * sm((f - 1331) / 10);
    if (id === 20) ang = 1.75 * (1 - sm((f - 1784) / 12));
    if (id === 5 && f < 318) for (const x of [F.bangs, F.bangs + 11, F.on - 2, F.bars_2 + 1]) { const dd = f - x; if (dd >= 0 && dd < 8) jit = 0.012 * Math.sin(dd * 3) * (1 - dd / 8); }
    d.grille.rotation.y = ang; d.grille.position.x = 1.72 + jit;
    // stains, the soup pool, the tally, the jar, the morning bowl, the rope, snow
    const st = stainAt(f); d.stains.forEach((m, i) => (m.opacity = id >= 12 && id <= 14 ? st * 0.06 : st)); // the blue storm light turns the orange red
    d.pool.visible = f >= 600 && f < 1705 && !(id >= 12 && id <= 14); d.pool.scale.set(0.042 + 0.03 * st, 1, 0.08 + 0.16 * st);
    d.tally.draw(f < 606 ? 22 : f < 995 ? 22 + Math.floor(((f - 606) / 389) * 40) : 63);
    d.saltJar.visible = f >= 606 && f < 1705;
    // the emptied SALT jars pile up on the shelf over the six years (gone with the new prisoner)
    const empties = f < 606 || f >= 1705 ? 0 : f < 995 ? 1 + Math.floor(((f - 606) / 389) * 4) : 5;
    d.shelfJars.children.forEach((g, i) => (g.visible = i < empties));
    d.bowlFloor.visible = f >= 1331 && f < 1705;
    d.rope.visible = f >= 1252 && f < 1705;
    const winter = f >= 690 && f < 760;
    d.snow.visible = winter;
    // seasons outside the window: summer at the start, autumn while the salt goes in, winter at the splash, spring after
    const season = f < 560 ? [1, 1, 1] : f < 690 ? [1.45, 1.0, 0.55] : f < 760 ? [2.1, 1.75, 2.9] : [1, 1.05, 0.95];
    const st9 = id >= 12 && id <= 14 ? [0.34, 0.38, 0.44] : [1, 1, 1]; // the storm: the open ground sat 2-3 times brighter than the keep and read as snow
    d.mats.hills.color.setRGB(season[0] * st9[0], season[1] * st9[1], season[2] * st9[2]); 
    // package 3: the plants and the village dim with the ground in the storm (a little less: their silhouettes should read); a light frost on the roofs in winter
    const stP = id >= 12 && id <= 14 ? [0.5, 0.56, 0.62] : [1, 1, 1], fr = winter ? [1.18, 1.22, 1.32] : [1, 1, 1];
    d.mats.clump.color.setRGB(season[0] * 0.95 * stP[0], season[1] * 0.95 * stP[1], season[2] * 0.95 * stP[2]); d.mats.village.color.setRGB(stP[0] * fr[0], stP[1] * fr[1], stP[2] * fr[2]);
    d.mats.ground.color.setRGB(winter ? 3.2 : st9[0], winter ? 3.5 : st9[1], winter ? 4.4 : st9[2]); d.mats.grassy.color.setRGB(season[0], season[1], season[2]);
    // the corridor lantern
    d.lamp.intensity = f < 995 || f >= 1705 ? 1.4 : f >= 1331 ? 0.5 : 0;
    // the jars on the pier: the nail in salt water rusts first
    const tl = id === 16 ? clamp((f - 1452) / 70) : id === 17 ? 1 : 0;
    d.nailSalt.u.uRust.value = tl; d.nailWater.u.uRust.value = 0.1 * tl;
    d.waterSalt.color.setRGB(lerp(0.66, 1, tl), lerp(0.87, 0.36, tl), lerp(0.95, 0.07, tl)); // what the water lets through: pale blue, then rusty amber
    // lightning: the bolt behind the keep in the wide
    d.bolt.visible = id === 12 && fl > 0.2 && f < 1060; (d.bolt.material as THREE.MeshBasicMaterial).opacity = fl; d.bolt.lookAt(cam.position);
    // rain in front of the lens on the storm shots
    if (id >= 12 && id <= 14) {
      let n = 0;
      for (const [x0, y0, z0] of rainPos) {
        const y = ((y0 - f * 0.62) % 8 + 8) % 8 - 4;
        v.set(x0 + y * 0.08, y, -z0).applyMatrix4(cam.matrixWorld);
        q.setFromEuler(new THREE.Euler(0, 0, 0.08)); m4.compose(v, q, s3); d.rain.setMatrixAt(n++, m4);
      }
      d.rain.count = n; d.rain.instanceMatrix.needsUpdate = true;
    } else d.rain.count = 0;
    soup(d, f, id, cam);
    flakes(d, f, id);
  }

  /** soup in the air (draft 3: a liquid stream, not beads): each throw is a tapered tube of broth along the arc from the
   *  bowl to the bars, its head breaking into a few drops; where it hits, flattened splats stick to the bars and run down */
  function soup(d: Dyn, f: number, id: number, cam: THREE.PerspectiveCamera) {
    let n = 0;
    const set = (p: V3, sx: number, sy: number, sz: number) => { v.set(...p); q.identity(); m4.compose(v, q, new THREE.Vector3(sx, sy, sz)); d.drops.setMatrixAt(n++, m4); };
    const inCell = id === 1 || id === 8;
    streams.forEach((m) => (m.visible = false));
    if (inCell) THROWS.forEach((tf, ti) => {
      const k = f - tf; if (k < 0 || k > 75) return;
      const src = cardWorld(cam, BK1, [492, 446]), dst: V3 = [BAR_X + 0.03, 1.5 + 0.08 * Math.sin(tf), -1.4 + 0.1 * Math.cos(tf)], DUR = 10;
      const arc = (u: number): V3 => [lerp(src[0], dst[0], u), lerp(src[1], dst[1], u) + 0.3 * Math.sin(Math.PI * u), lerp(src[2], dst[2], u)];
      const head = clamp(k / DUR), tail = clamp((k - 5) / DUR);
      if (head - tail > 0.02) {
        const N = 14, pts: V3[] = [], rad: number[] = [];
        for (let i = 0; i <= N; i++) { const u = lerp(tail, head, i / N); pts.push(arc(u)); rad.push(0.004 + 0.012 * Math.pow(i / N, 0.7) * (head < 1 ? 1 : 0.6)); }
        const m = streams[ti]; m.geometry.dispose(); m.geometry = tube(pts, rad); m.visible = true;
        // the head breaks up: a few drops just ahead of it
        if (head < 1) for (let i = 0; i < 5; i++) { const u = Math.min(1, head + 0.02 + i * 0.025), p = arc(u), r = 0.006 + hash(i, tf + 2) * 0.006; set([p[0], p[1] + (hash(i, tf + 4) - 0.5) * 0.05, p[2] + (hash(i, tf + 6) - 0.5) * 0.06], r * 1.6, r, r); }
      }
      // splats: flattened against the bars (and the sill), then running down
      if (k >= DUR) for (let i = 0; i < 14; i++) {
        const a = k - DUR - i * 0.3; if (a < 0) continue;
        const z = dst[2] + (hash(i, tf + 9) - 0.5) * 0.55, near = BAR_Z.reduce((x, b) => (Math.abs(b - z) < Math.abs(x - z) ? b : x)), onBar = Math.abs(near - z) < 0.07;
        const y0 = dst[1] + (hash(i, tf + 3) - 0.5) * 0.4, r = 0.012 + hash(i, tf + 7) * 0.012, fade = 1 - clamp((a - 45) / 15);
        if (fade <= 0) continue;
        if (onBar) { const y = Math.max(WIN.y0 + 0.05, y0 - 0.004 * a - 0.0003 * a * a); set([BAR_X + 0.019, y, near], r * 0.35 * fade, r * (1.2 + Math.min(1.2, a * 0.05)) * fade, r * 0.9 * fade); }
        else if (a < 8) { const p: V3 = [BAR_X - 0.05 * a, y0 - 0.004 * a * a, z]; set(p, r * 0.6, r * 0.6, r * 0.6); }
      }
    });
    if (id === 10) set([BAR_X + 0.02, dropY(f), BAR_Z[3]], 0.011, 0.019, 0.011);
    d.drops.count = n; d.drops.instanceMatrix.needsUpdate = true;
  }

  /** rust flakes: a burst from the snapped bar's ends, a shower from the bars the ladle crumbles */
  function flakes(d: Dyn, f: number, id: number) {
    let n = 0;
    const put = (p: V3, r: number, a: number) => { v.set(...p); q.setFromEuler(new THREE.Euler(a, a * 1.7, a * 0.6)); m4.compose(v, q, new THREE.Vector3(r, r * 0.35, r)); d.flakes.setMatrixAt(n++, m4); };
    if (id === 13 && f >= SNAP.snap) for (let i = 0; i < 40; i++) {
      const a = (f - SNAP.snap) / 30, end = i % 2 ? 1.12 : 2.02, vx = -0.6 - hash(i, 1) * 1.4, vz = (hash(i, 2) - 0.5) * 1.2, vy = 0.4 + hash(i, 3) * 1.2;
      const y = end + vy * a - 4.9 * a * a; if (y < -3) continue;
      put([BAR_X + vx * a, y, -1.4 + vz * a], 0.007 + hash(i, 4) * 0.01, f * 0.3 + i);
    }
    if ((id === 18 && f >= CRUMBLE.f0) || (id === 18 && f >= CRUMBLE.poke)) for (let i = 0; i < 80; i++) {
      const born = CRUMBLE.poke + hash(i, 5) * (CRUMBLE.f1 - CRUMBLE.poke); if (f < born) continue;
      const a = (f - born) / 30, bz = i % 2 ? BAR_Z[1] : BAR_Z[3], y0 = BAR_Y0 + 0.1 + hash(i, 6) * (BAR_Y1 - BAR_Y0 - 0.2), y = Math.max(WIN.y0 + 0.045, y0 - 4.9 * a * a);
      put([BAR_X + 0.03 + (hash(i, 7) - 0.3) * 0.08 * Math.min(a * 3, 1), y, bz + (hash(i, 8) - 0.5) * 0.12 * Math.min(a * 3, 1)], 0.006 + hash(i, 9) * 0.011, y > WIN.y0 + 0.05 ? f * 0.25 + i : i);
    }
    d.flakes.count = n; d.flakes.instanceMatrix.needsUpdate = true;
  }
};

