// LOOKBENCH world (bench only): the barbershop of the whisper short with its cast, in three treatments (A production, B refined, C cinematic), same geometry, same cameras, same main light per scene.
// Frames: light * 8 + view (32 stills), then two slow moves (candle: the wide with the girl; warm: parrot, dog and chair).
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import type { GradeParams } from "../../shared/render/grade";
import { PRESETS, Preset, StageLight, roomLight } from "../../shared/render/lighting";
import { OVERLAY } from "../../shared/render/layers";
import { CARD_LIT, CardLight, setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import { stand } from "../../shared/actor/rig/stand";
import type { OverInfo, Pen } from "../../shared/actor/rig/toon";
import { HandCard, drawArm } from "../../shared/props/hold";
import { contactPatch } from "../../shared/props/mats";
import { BACK, H, HX, PERCH, WIN, buildRoom } from "../whisper/room";
import { drawBird, drawDogCut } from "../whisper/animals";
import { GIRL, GS, longHair } from "../whisper/people";
import { CHAIR, DOG_IN } from "../whisper/story";
import { SoftFlame } from "../richbench/flame";
import { FIG, relight } from "./cards";
import { Look, SET, materials } from "./looks";

type V3 = [number, number, number];
export const LIGHTS = ["neutral", "candle", "moon", "warm"] as const, VIEWS = ["wide", "girl", "animals", "chair", "shelf", "floor", "window", "leather"] as const; type Light = (typeof LIGHTS)[number];
export const NV = VIEWS.length, STILLS = LIGHTS.length * NV, SLIDE = 75, FRAMES = STILLS + 2 * SLIDE, MOVES: [number, number][] = [[1, 0], [3, 2]];
const X = 40, GIRL_AT: V3 = [39.36, 0, 0.75], FLAME: V3 = [39.69, 0.87, 1.06], TOP: V3 = [CHAIR[0], PERCH, CHAIR[2] - 0.36];
/** p, l: camera and aim; foc: what is sharp; blur: production's / C's; key: where the candle stands when she doesn't hold it; bird: where and how big */
const CAM: { p: V3; l: V3; fov: number; foc: V3; blur: [number, number]; girl?: 1; dog?: V3; bird?: [V3, number]; key?: V3; turn: number }[] = [
  { p: [39.72, 1.34, 5.0], l: [40.02, 0.98, -0.4], fov: 46, foc: [39.7, 1, 0.5], blur: [2, 2.8], girl: 1, dog: [40.62, 0, 0.72], bird: [TOP, 0.74], turn: -0.12 },
  { p: [39.02, 1.16, 3.05], l: [39.66, 0.98, 0], fov: 33, foc: GIRL_AT, blur: [2, 3.2], girl: 1, turn: -0.3 },
  { p: [39.3, 1.42, 2.75], l: [39.86, 0.98, -0.5], fov: 42, foc: [39.95, 1.5, -0.35], blur: [2, 2.8], dog: [39.62, 0, 0.42], bird: [TOP, 0.74], key: [40.62, 0.2, 0.62], turn: -0.2 },
  { p: [38.72, 1.42, 1.95], l: [40.02, 0.84, -0.3], fov: 44, foc: [40, 0.8, -0.2], blur: [2, 2.8], key: [39.15, 0.2, 0.5], turn: -0.3 },
  { p: [39.0, 1.42, -0.36], l: [39.38, 1.2, -1.86], fov: 48, foc: [39.4, 1.1, -1.7], blur: [1, 1.8], bird: [[39.58, 1.016, -1.7], 0.42], key: [39.24, 1.205, -1.64], turn: 0 },
  { p: [39.05, 0.52, 2.05], l: [39.76, 0.42, -0.1], fov: 46, foc: [39.7, 0.4, 0.5], blur: [2, 2.8], dog: [39.62, 0, 0.62], key: [40.45, 0.2, 0.75], turn: -0.3 },
  { p: [40.86, 1.5, 0.75], l: [41.34, 1.46, -1.9], fov: 48, foc: [41.2, 1.5, -1.9], blur: [1, 1.8], key: [40.9, 1.205, -1.7], turn: 0 },
  { p: [39.42, 1.28, 0.72], l: [40.04, 0.82, -0.32], fov: 36, foc: [40.02, 0.8, -0.2], blur: [2, 2.8], key: [39.3, 1.2, 0.55], turn: -0.3 }];

const CL = (amb: V3, sun: V3, ground: V3): CardLight => ({ amb, sun, ground }), unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; }, MOON = unit([0.34, 0.47, -0.81]), LOW = unit([0.42, -0.05, 0.9]), FRONT = unit([-0.5, 0.6, 0.62]);
/** env ambient, key directional light, lamp the candle, side the room's main lamp (a point light with a shadow); the rest exists only in B and C (see SET in looks.ts and FIG in cards.ts) */
type Rig = { env: number; key: number; card: CardLight; floor: number; lamp: number; reach: number; wax: number; side: number; sideCol: string; sideAt: V3; glass: number; refl: number; soft: number;
  pool?: [V3, number]; far?: V3; roll?: number; fig?: { lamp?: V3; k: number; col: V3; turn: number; shade: V3; back: [V3, V3]; sat: number }; edge?: [V3, string, number]; haze?: [string, number, number, number]; fore?: number; grade?: GradeParams };
const LAMP_AT: V3 = [X - 1.5, 2.45, 1.9], none = { lamp: 0, reach: 9, wax: 0, refl: 1, soft: 0 };
/** A: the light values of the production short. `warm` is production's comedy moonlight with a warm lamp in its place, since the short has no warm scene yet */
const A: Record<Light, Rig> = {
  neutral: { ...none, env: 1.5, key: 0, card: CL([0.74, 0.74, 0.74], [0.4, 0.4, 0.4], [0.5, 0.5, 0.5]), floor: 0.8, side: 7, sideCol: "#ffffff", sideAt: LAMP_AT, glass: 0.2 },
  candle: { env: 0.3, key: 1.15, card: CL([0.66, 0.5, 0.36], [0.78, 0.5, 0.24], [0.4, 0.26, 0.17]), floor: 0.62, lamp: 2.9, reach: 9, wax: 0.42, refl: 1, soft: 0, side: 0, sideCol: "#ffffff", sideAt: LAMP_AT, glass: 0 },
  moon: { ...none, env: 1.75, key: 5.6, card: CL([0.72, 0.77, 0.9], [0.4, 0.45, 0.56], [0.5, 0.54, 0.66]), floor: 0.82, side: 0, sideCol: "#ffffff", sideAt: LAMP_AT, glass: 0.34 },
  warm: { ...none, env: 1.6, key: 0, card: CL([0.86, 0.78, 0.68], [0.4, 0.34, 0.26], [0.6, 0.5, 0.4]), floor: 0.82, side: 9, sideCol: "#ffd9a6", sideAt: LAMP_AT, glass: 0.26 },
};
/** B: one light that lives somewhere and falls off, a cooler and weaker ambient outside it, highlights that roll off. Candle: 30 % less light, 18 % shorter reach, no stand-in light; the flame keeps its brightness */
const flat = (o: Partial<GradeParams>): GradeParams => ({ ky: [0.012, 0.112, 0.318, 0.638, 0.868, 0.95, 0.995], sat: [0.86, 0.98, 1.0], tintS: [0, 0], tintM: [0, 0], tintH: [0, 0], vig: [0.08, 0.55], ...o });
const B: Record<Light, Rig> = {
  neutral: { ...A.neutral, env: 1.22, side: 16, sideCol: "#fff4e6", refl: 2.15, soft: 1.2, glass: 0.24, card: CL([0.5, 0.51, 0.54], [0, 0, 0], [0.36, 0.35, 0.35]), floor: 0.5, pool: [[39.8, 1.1, 0.2], 2.8], far: [0.74, 0.77, 0.82], roll: 1.1, fig: { k: 1, col: [3.1, 2.9, 2.65], turn: 0.46, shade: [0.58, 0.6, 0.72], back: [unit([0.8, 0.5, -0.4]), [0.12, 0.13, 0.15]], sat: 0.97 }, grade: flat({}) },
  candle: { ...A.candle, env: 0.75, key: 0, lamp: 2.03, reach: 7.4, wax: 0.6, refl: 2.3, soft: 0.34, card: CL([0.19, 0.2, 0.26], [0, 0, 0], [0.13, 0.12, 0.14]), floor: 0.18, pool: [[0, 0, 0], 1.9], far: [0.66, 0.74, 0.9], roll: 1.4, fig: { k: 1, col: [0.5, 0.3, 0.15], turn: 0.55, shade: [0.4, 0.44, 0.64], back: [unit([0.7, 0.5, -0.5]), [0.05, 0.07, 0.12]], sat: 0.95 }, grade: flat({ ky: [0.018, 0.124, 0.335, 0.655, 0.88, 0.96, 1] }) },
  moon: { ...A.moon, env: 1.4, key: 6.2, refl: 3.1, soft: 0.85, glass: 0.16, card: CL([0.36, 0.41, 0.55], [0.12, 0.14, 0.19], [0.21, 0.23, 0.31]), floor: 0.36, pool: [[40.8, 1.1, -0.5], 2.5], far: [0.68, 0.74, 0.86], roll: 1.1, fig: { lamp: [41.7, 1.9, -1.4], k: 1, col: [0.55, 0.66, 0.92], turn: 0.55, shade: [0.42, 0.48, 0.7], back: [MOON, [0.24, 0.3, 0.44]], sat: 0.8 }, grade: flat({ ky: [0.024, 0.13, 0.338, 0.65, 0.87, 0.95, 1], sat: [0.8, 0.94, 1] }) },
  warm: { ...A.warm, env: 1.2, side: 18, sideCol: "#ffe0b8", refl: 2.1, soft: 1.4, glass: 0.25, card: CL([0.5, 0.48, 0.47], [0, 0, 0], [0.38, 0.34, 0.3]), floor: 0.55, pool: [[39.7, 1.1, 0.3], 2.8], far: [0.74, 0.76, 0.84], roll: 1.1, fig: { k: 1, col: [3.6, 2.95, 2.3], turn: 0.46, shade: [0.6, 0.55, 0.66], back: [unit([0.8, 0.5, -0.4]), [0.12, 0.13, 0.18]], sat: 0.98 }, grade: flat({}) },
};
/** C: B plus relation. Render 1 showed what earned its place: related colours, a cool room around a warm light, the rim. It also showed what only made the picture greyer and darker, and that is gone:
 *  the dark near edge, haze in lit scenes, most of the extra blur and the vignette */
const plus = (r: Rig, o: Partial<Rig>, f: Partial<NonNullable<Rig["fig"]>>): Rig => ({ ...r, ...o, fig: { ...r.fig!, ...f } });
const C: Record<Light, Rig> = {
  neutral: plus(B.neutral, { env: 1.24, far: [0.66, 0.74, 0.84], edge: [[41.9, 2.4, -1.1], "#c4d8ec", 3.2], grade: flat({ ky: [0.012, 0.11, 0.325, 0.665, 0.892, 0.966, 1], sat: [0.92, 1.06, 1.02], tintS: [0.006, -0.004], tintH: [-0.008, 0.004], vig: [0.1, 0.52] }) }, { turn: 0.62, back: [unit([0.8, 0.5, -0.4]), [0.28, 0.32, 0.36]] }),
  candle: plus(B.candle, { env: 1.0, refl: 2.9, far: [0.56, 0.74, 1.0], edge: [[41.9, 2.2, -1.2], "#8fa8d0", 1.6], haze: ["#2c3a4c", 0.3, 1.4, 5], grade: flat({ ky: [0.02, 0.126, 0.342, 0.668, 0.892, 0.968, 1], sat: [0.72, 1.0, 1], tintS: [0.012, -0.006], tintH: [-0.01, 0.006], vig: [0.14, 0.46] }) }, { turn: 0.72, back: [unit([0.7, 0.5, -0.5]), [0.12, 0.17, 0.28]] }),
  moon: plus(B.moon, { env: 1.5, refl: 3.3, far: [0.62, 0.72, 0.88], edge: [[38.0, 2.3, -1.2], "#ffb27a", 1.4], haze: ["#40536f", 0.26, 2, 6], grade: flat({ ky: [0.024, 0.13, 0.345, 0.665, 0.885, 0.962, 1], sat: [0.76, 0.98, 1], tintS: [0.006, -0.004], tintH: [0.004, -0.003], vig: [0.14, 0.46] }) }, { turn: 0.72, back: [MOON, [0.42, 0.52, 0.74]] }),
  warm: plus(B.warm, { env: 1.22, far: [0.66, 0.73, 0.86], edge: [[41.9, 2.4, -1.1], "#b9cdea", 3.0], grade: flat({ ky: [0.012, 0.11, 0.327, 0.67, 0.895, 0.968, 1], sat: [0.94, 1.07, 1.02], tintS: [0.008, -0.004], tintH: [-0.008, 0.005], vig: [0.1, 0.5] }) }, { turn: 0.62, back: [unit([0.8, 0.5, -0.4]), [0.26, 0.32, 0.42]] }),
};
export const RIGS = { A, B, C };

export type LookWorld = StageWorld & { room: ReturnType<typeof buildRoom>; cards: LitCard[]; patches: THREE.Object3D[]; soft: THREE.Mesh; env: [THREE.MeshStandardMaterial, number][]; now: () => { rig: Rig; light: Light; dir: V3; look: Look }; EYE: V3 };
export const lookWorld = async (look: Look): Promise<LookWorld> => {
  const root = new THREE.Group(), { mt, env, mirror } = materials(look), rich = look !== "A", room = buildRoom(mt); root.add(room.g); if (mirror) room.g.traverse((o) => { const m = o as THREE.Mesh; if (m.material === room.glass) m.material = mirror; }); const EYE: V3 = [X - 0.35, 1.25, 0.35];
  const box = { x0: X - HX, x1: X + HX, z0: BACK, z1: 2.6, h: H }, win = { wall: "z0" as const, kind: "window" as const, a: WIN.x0, b: WIN.x1, y0: WIN.y0, y1: WIN.y1 }, front = { wall: "z1" as const, kind: "door" as const, a: X - 1.6, b: X + 1.6, y0: 0.3, y1: 2.8 }, pre = (col: string): Preset => ({ ...PRESETS.night, sun: { col, I: 1, inK: 1 }, env: { ...PRESETS.night.env, in: 1, bounce: 0 }, expo: { out: 1, in: 1 } });
  const L: Record<Light, StageLight> = { neutral: new StageLight(root, pre("#ffffff"), FRONT, [roomLight("soft", box, [{ ...front, k: 1.2 }], { walls: "#b8b8b8", floor: "#a8a8a8", ceiling: "#a0a0a0" })]), candle: new StageLight(root, pre("#ffb066"), LOW, [roomLight("lamplit", box, [{ ...win, k: 0.1 }], { walls: "#5f7aa6", floor: "#51648c", ceiling: "#3d4a6e" })]), moon: new StageLight(root, pre("#d6e0ff"), MOON, [roomLight("lamplit", box, [{ ...win, k: 4.5 }, { ...front, k: 0.75 }], { walls: "#a9bfd8", floor: "#b4c0d2", ceiling: "#7f8fae", patches: [] })]), warm: new StageLight(root, pre("#ffffff"), FRONT, [roomLight("soft", box, [{ ...front, k: 1.0 }], { walls: "#c8ab84", floor: "#a88a68", ceiling: "#9c8a74" })]) }, DIR: Record<Light, V3> = { neutral: FRONT, candle: LOW, moon: MOON, warm: FRONT }; for (const k of LIGHTS) L[k].sunDir = DIR[k];
  const side = new THREE.PointLight("#ffffff", 0, 9, 2); side.shadow.mapSize.setScalar(rich ? 2048 : 1024); side.shadow.bias = -0.002; side.shadow.normalBias = rich ? 0.035 : 0.02; side.shadow.radius = rich ? 7 : 4; side.shadow.camera.near = 0.1; root.add(side); const edge = new THREE.PointLight("#ffffff", 0, 7, 2); if (look === "C") root.add(edge);
  const lamp = room.candle.lamp; lamp.shadow.mapSize.setScalar(1024); lamp.shadow.bias = -0.003; lamp.shadow.normalBias = 0.03; lamp.shadow.radius = 8; lamp.shadow.camera.near = 0.06; lamp.castShadow = false; const flame = rich ? new SoftFlame(root) : null; if (rich) room.candle.g.traverse((o) => { o.castShadow = false; });
  // the shop front behind the camera, seen only by the reflections: two tall panes with soft edges
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160; { const c = cv.getContext("2d")!, w = c.createLinearGradient(0, 0, 0, 160); w.addColorStop(0, "#4c4c4c"); w.addColorStop(1, "#2a2622"); c.fillStyle = w; c.fillRect(0, 0, 256, 160); for (const [x, q] of [[26, 74], [150, 52]]) for (let i = 0; i < 8; i++) { const g = c.createLinearGradient(0, 18, 0, 150); g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(1, "rgba(120,120,120,0.1)"); c.fillStyle = g; c.fillRect(x + i, 18 + i, q - 2 * i, 122 - 2 * i); } }
  const st = new THREE.CanvasTexture(cv); st.colorSpace = THREE.SRGBColorSpace; const soft = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.1), new THREE.MeshBasicMaterial({ map: st, fog: false, side: THREE.DoubleSide })); soft.position.set(X, 1.57, 2.7); soft.rotation.y = Math.PI; soft.visible = false; root.add(soft);
  /** three.js copies map and alphaTest from the caster's own material onto the custom shadow material (WebGLShadowMap getDepthMaterial). The shared card's caster carries neither, so the whole card
   *  threw the shadow, from a sun and from a lamp alike (seen in renders 1 and 2, measured 2026-12-23: 18 times the drawing's area). Here the caster carries the drawing */
  const cut = (c: LitCard) => { const m = c.caster.material as THREE.MeshBasicMaterial; m.map = (c.card.material as THREE.MeshLambertMaterial).map; m.alphaTest = 0.5; return c; }, card = () => { const c = cut(new LitCard(root)); return rich ? relight(c) : c; }, girl = card(), dog = card(), bird = card(), hand = new HandCard(root, 0.24); cut(hand.card); if (rich) relight(hand.card); const cards = [girl, dog, bird, hand.card], bare = (c: LitCard, ao: boolean) => { c.pool.visible = false; c.proxy.visible = ao && c.proxy.visible; c.cores.forEach((x) => (x.visible = false)); };
  // darkness where heavy things and feet meet the floor
  const patches = rich ? [0, 1, 2, 3].map((i) => { const m = contactPatch(); m.position.y = 0.006 + i * 0.0006; root.add(m); return m; }) : [], lay = (i: number, p: V3 | null, s: number, k: number, r = 1) => { const m = patches[i]; if (!m) return; m.visible = !!p; if (!p) return; m.position.x = p[0]; m.position.z = p[2]; m.scale.set(s, 1, s * r); (m.material as THREE.ShaderMaterial).uniforms.uK.value = k; };
  let gl: THREE.WebGLRenderer | null = null, state = { rig: A.neutral, light: "neutral" as Light, dir: FRONT, look }; const maps = new Map<string, THREE.Texture>();
  /** photograph the lit room once per light and let the materials reflect that: one still picture, no live reflections */
  const reflect = (scene: THREE.Scene, key: string) => { if (!gl || maps.has(key)) return maps.get(key) ?? null; const g = gl; if (root.parent !== scene) scene.add(root); const rt = g.getRenderTarget(), ac = g.autoClear, vis = cards.map((c) => c.card.visible), hz = SET.uHaze.value.w, fo = SET.uFore.value; SET.uHaze.value.w = SET.uFore.value = 0; cards.forEach((c) => (c.card.visible = false)); soft.visible = true; const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(0.05, 40, cube); cc.layers.enable(OVERLAY); cc.position.set(...EYE); root.add(cc); cc.updateMatrixWorld(); g.autoClear = true; for (const [m] of env) m.envMap = null; cc.update(g, scene); const pm = new THREE.PMREMGenerator(g), t = pm.fromCubemap(cube.texture).texture; pm.dispose(); root.remove(cc); cube.dispose(); g.setRenderTarget(rt); g.autoClear = ac; soft.visible = false; SET.uHaze.value.w = hz; SET.uFore.value = fo; cards.forEach((c, i) => (c.card.visible = vis[i])); maps.set(key, t); return t; };

  const frame = (moment: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const f = Math.min(FRAMES - 1, Math.floor(moment + 1e-6)), move = f >= STILLS ? MOVES[Math.floor((f - STILLS) / SLIDE)] : null, light = LIGHTS[move ? move[0] : Math.floor(f / NV)], V = CAM[move ? move[1] : f % NV], u = move ? ((f - STILLS) % SLIDE) / (SLIDE - 1) : 0.5, R = RIGS[look][light], sun = DIR[light], candle = light === "candle", open = light !== "candle";
    const az = move ? (u - 0.5) * 0.5 : 0, k = move ? 1.05 - 0.14 * u : 1, dx = (V.p[0] - V.l[0]) * k, dz = (V.p[2] - V.l[2]) * k; cam.position.set(V.l[0] + dx * Math.cos(az) + dz * Math.sin(az), V.p[1], V.l[2] - dx * Math.sin(az) + dz * Math.cos(az)); cam.up.set(0, 1, 0); cam.lookAt(...V.l); cam.fov = V.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    for (const q of LIGHTS) L[q].sun.visible = L[q].sky.visible = L[q].bounce.visible = q === light; L[light].apply(scene, cam, { place: 0, shadow: { c: [X, 1.2, 0], r: 3.6 } }, { env: R.env }); L[light].sun.intensity = R.key; scene.fog = null; state = { rig: R, light, dir: sun, look };
    const held = !!V.girl && candle, at: V3 = V.girl ? FLAME : V.key!, fl = 1 + 0.05 * Math.sin(f * 0.61) + 0.03 * Math.sin(f * 1.13 + 1); setCardLight(R.card); CARD_LIT.uFaceFloor.value = R.floor;
    // the set: curtain up by candlelight, down otherwise; cut hair on the floor only in the warm scene
    room.chair.set(V.turn, 0); room.right.show(open ? 1230 : 1130); room.strip.show(open ? 1230 : 1130); room.fur.visible = room.old.visible = light === "warm"; room.brush.visible = room.big.visible = room.small.visible = false; room.night.visible = open; (room.night.material as THREE.MeshBasicMaterial).color.setRGB(...((rich ? (light === "neutral" ? [0.5, 0.56, 0.62] : light === "warm" ? [0.2, 0.29, 0.5] : [0.13, 0.21, 0.46]) : light === "neutral" ? [0.75, 0.75, 0.75] : light === "warm" ? [0.42, 0.55, 0.85] : [0.24, 0.36, 0.78]) as V3)); room.glass.emissiveIntensity = R.glass; if (mirror) mirror.emissiveIntensity = R.glass;
    room.candle.set(at, f, candle ? 1 : 0, -1, 0, cam); room.candle.g.visible = candle; lamp.intensity = candle ? R.lamp * fl : 0; lamp.distance = R.reach; lamp.castShadow = rich && candle; (mt("wax") as THREE.MeshStandardMaterial).emissiveIntensity = candle ? R.wax : 0; if (flame) { flame.set(at, f, candle ? 1 : 0, cam); room.candle.flame.visible = false; }
    side.intensity = R.side; side.castShadow = R.side > 0; side.color.set(R.sideCol); side.position.set(...R.sideAt); if (R.edge) { edge.position.set(...R.edge[0]); edge.color.set(R.edge[1]); edge.intensity = R.edge[2]; } else edge.intensity = 0;
    if (rich) { // the parts of the light only B and C have
      const [pc, pr] = R.pool!, p = candle ? at : pc; SET.uPool.value.set(p[0], p[1], p[2], pr); SET.uFar.value.setRGB(...R.far!); SET.uRoll.value = R.roll!; SET.uTop.value = at[1] - 0.02; const h = R.haze, dist = Math.hypot(V.p[0] - V.foc[0], V.p[1] - V.foc[1], V.p[2] - V.foc[2]); if (h) { const c = new THREE.Color(h[0]); SET.uHaze.value.set(c.r, c.g, c.b, h[1]); SET.uDepth.value.set(dist + 0.3, dist + 3.2, dist * 0.5); } else SET.uHaze.value.w = 0; SET.uFore.value = R.fore ?? 0;
      const F = R.fig!, lp = candle ? ([at[0], at[1] + 0.05, at[2]] as V3) : (F.lamp ?? R.sideAt); FIG.uLamp.value.set(...lp); FIG.uFall.value = candle ? 0.3 : 0.55; FIG.uLampCol.value.setRGB(...F.col).multiplyScalar(F.k * (candle ? fl : 1)); FIG.uKeyK.value = F.turn; FIG.uShade.value.setRGB(...F.shade); FIG.uBack.value.set(...F.back[0]); FIG.uBackCol.value.setRGB(...F.back[1]); FIG.uSat.value = F.sat; FIG.uAir.value.w = 0; }
    /** the cast shadow follows the scene's real light, so its outline is right */
    const from = (p: V3): V3 => { if (!rich || light === "moon") return sun; const q = candle ? at : R.sideAt; return unit([q[0] - p[0], q[1] - p[1] - 0.6, q[2] - p[2]]); };
    for (const c of cards) c.visible = false; lay(0, CHAIR, 1.5, 1); lay(1, [DOG_IN[0], 0, DOG_IN[2]], 0.85, 0.85); lay(2, V.dog ?? null, 0.8, 0.85, 0.5); lay(3, V.girl ? GIRL_AT : null, 0.55, 0.9, 0.5);
    if (V.bird) { const [p, s] = V.bird; bird.visible = true; bird.draw((g) => drawBird(g, { towel: true, comb: 1, lid: 0.5, brow: [-0.1, 0.3], look: [0, 0.1], head: 6 })); bird.place(p, cam, from(p), { scale: s }); bare(bird, rich); } if (V.dog) { dog.visible = true; dog.draw((g) => drawDogCut(g, { look: [0.3, 0.2], lid: 0.2, droop: 0.6 })); dog.place(V.dog, cam, from(V.dog), { scale: 0.88 }); }
    if (V.girl) { let info: OverInfo | null = null; const hair = longHair({ col: GIRL.hair! }), to = from(GIRL_AT); stand({ cam, sun: to, card: girl, outfit: GIRL, seed: 7, t: 1.2, at: GIRL_AT, to: [0.05, 1], act: { front: { expr: "nervous", look: 0.4, noArms: held, over: (g, i, l) => { if (l === "body") info = i; hair.over!(g, i, l); } } } }); girl.place(GIRL_AT, cam, to, { scale: GS }); const i = info as OverInfo | null; if (i && held) { hand.begin(cam, GIRL_AT); hand.draw((g: Pen) => drawArm(g, i, hand.from([300 + (i.sh[1][0] - 300) * GS, 975 - (975 - i.sh[1][1]) * GS]), hand.see([at[0], at[1] - 0.2, at[2] - 0.03]), { side: 1, len: 176, k: 0.74 }), to); if (rich) hand.card.caster.visible = false; } }
    if (rich) { (soft.material as THREE.MeshBasicMaterial).color.set(candle ? "#ffca96" : light === "moon" ? "#a9bdf0" : light === "warm" ? "#ffe2bd" : "#ffffff").multiplyScalar(R.soft); const m = reflect(scene, light); for (const [x, q] of env) { if (x.envMap !== m) { x.envMap = m; x.needsUpdate = true; } x.envMapIntensity = q * R.refl; } }
    return { dof: { cInf: V.blur[look === "C" ? 1 : 0], focus: V.foc }, ...(R.grade ? { grade: R.grade } : {}) };
  };
  return { root, prepare: (g) => { gl = g; for (const l of Object.values(L)) l.prepare(g); }, frame, room, cards, patches, soft, env, now: () => state, EYE };
};
