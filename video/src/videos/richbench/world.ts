// RICHBENCH world (bench only): the barbershop of the whisper short, built once with a chosen look, seen by the same nine cameras in four kinds of light.
// Frames: light * 9 + view (36 stills), then two slow camera slides at the chair (candle, comedy) that show highlights moving.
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
import { RICH, enrich } from "./cards";
import { SoftFlame } from "./flame";
import { HOOK, Look, materials } from "./looks";

type V3 = [number, number, number];
export const LIGHTS = ["neutral", "candle", "dark", "comedy"] as const, VIEWS = ["wood", "chair", "leather", "metal", "tiles", "mirror", "curtain", "animals", "girl"] as const;
export const STILLS = 36, SLIDE = 75, FRAMES = STILLS + 2 * SLIDE;
const X = 40, CAM: { p: V3; l: V3; fov: number; turn: number; blur: number }[] = [
  { p: [38.98, 1.36, -0.62], l: [39.32, 1.02, -1.86], fov: 46, turn: 0, blur: 1 }, { p: [38.72, 1.42, 1.75], l: [40.02, 0.84, -0.3], fov: 44, turn: -0.3, blur: 2 }, { p: [39.42, 1.28, 0.72], l: [40.04, 0.82, -0.32], fov: 36, turn: -0.3, blur: 2 }, { p: [40.72, 1.52, -0.78], l: [41.02, 1.42, -1.94], fov: 40, turn: 0, blur: 1 }, { p: [39.0, 0.6, 1.45], l: [40.02, 0.12, -0.3], fov: 44, turn: -0.3, blur: 1 },
  { p: [39.06, 1.5, -0.2], l: [39.26, 1.52, -2], fov: 50, turn: 0, blur: 1 }, { p: [40.95, 1.5, 0.9], l: [41.72, 1.36, -1.9], fov: 48, turn: 0, blur: 1 }, { p: [39.35, 1.5, 2.15], l: [39.72, 1.12, -0.6], fov: 48, turn: 0, blur: 2 }, { p: [39.28, 1.02, 2.3], l: [39.42, 0.92, 0.5], fov: 42, turn: -0.3, blur: 2 }];
const DOG: V3 = [39.05, 0, 0.15], GIRL_AT: V3 = [39.2, 0, 0.75], FLAME: V3 = [39.53, 0.87, 1.06], KEYS: V3[] = [[39.92, 1.22, -1.05], [39.05, 1.12, 0.85], [39.2, 1.32, -0.2], [40.62, 1.34, -1.02], [39.3, 0.72, 0.72], [39.7, 1.36, -1.0], [41.1, 1.22, -0.72], [40.72, 1.05, 0.8], [39.53, 0.87, 1.06]];

const CL = (amb: V3, sun: V3, ground: V3): CardLight => ({ amb, sun, ground });
/** one light set-up. env: strength of the room's ambient light; key: the directional light (moon, or the stand-in for the candle's shadows); lamp: the candle */
type Rig = { env: number; key: number; dir: V3; card: CardLight; floor: number; lamp: number; reach: number; shadow: boolean; wax: number; soft: number; refl: number; back: [V3, V3]; side: number; sideCol: string; glass: number; grade?: GradeParams };
const unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; }, MOON_DIR = unit([0.34, 0.47, -0.81]), LOW = unit([0.42, -0.05, 0.9]);
/** calmer colour in the shadows, a small lift of the blacks, highlights that may reach white */
const GRADE_NEW: GradeParams = { ky: [0.018, 0.122, 0.33, 0.655, 0.885, 0.965, 1], sat: [0.82, 0.98, 1.0], tintS: [0.008, 0.006], tintM: [0, 0], tintH: [0, 0], vig: [0.12, 0.5] };
const NOW: Record<(typeof LIGHTS)[number], Rig> = {
  neutral: { env: 1.5, key: 0, dir: unit([-0.5, 0.6, 0.62]), card: CL([0.74, 0.74, 0.74], [0.4, 0.4, 0.4], [0.5, 0.5, 0.5]), floor: 0.8, lamp: 0, reach: 9, shadow: false, wax: 0, soft: 0.8, refl: 1, back: [[0, 1, -1], [0, 0, 0]], side: 7, sideCol: "#ffffff", glass: 0.2 },
  candle: { env: 0.3, key: 1.15, dir: LOW, card: CL([0.66, 0.5, 0.36], [0.78, 0.5, 0.24], [0.4, 0.26, 0.17]), floor: 0.62, lamp: 2.9, reach: 9, shadow: false, wax: 0.42, soft: 0, refl: 1, back: [[0, 1, -1], [0, 0, 0]], side: 0, sideCol: "#ffffff", glass: 0 },
  dark: { env: 0.19, key: 0.02, dir: LOW, card: CL([0.46, 0.53, 0.76], [0.1, 0.12, 0.18], [0.2, 0.22, 0.32]), floor: 0.4, lamp: 0, reach: 9, shadow: false, wax: 0, soft: 0, refl: 1, back: [[0, 1, -1], [0, 0, 0]], side: 0.55, sideCol: "#8ea4ff", glass: 0 },
  comedy: { env: 1.75, key: 5.6, dir: MOON_DIR, card: CL([0.72, 0.77, 0.9], [0.4, 0.45, 0.56], [0.5, 0.54, 0.66]), floor: 0.82, lamp: 0, reach: 9, shadow: false, wax: 0, soft: 0, refl: 1, back: [[0, 1, -1], [0, 0, 0]], side: 0, sideCol: "#ffffff", glass: 0.34 },
};
const rig = (look: Look, l: (typeof LIGHTS)[number]): Rig => {
  const n = NOW[l]; if (look === "now") return n; if (l === "neutral") return look === "dim" ? n : { ...n, refl: 2.3 };
  // "dim": only what was asked for: a third less light from the candle, a slightly shorter reach
  if (look === "dim") return l === "candle" ? { ...n, lamp: n.lamp * 0.65, key: n.key * 0.65, wax: n.wax * 0.65, reach: 7, card: CL([0.56, 0.43, 0.32], [0.52, 0.33, 0.16], [0.32, 0.21, 0.14]) } : n; if (look === "mat") return { ...n, soft: l === "comedy" ? 1.2 : 0.3, refl: l === "comedy" ? 2.5 : l === "dark" ? 2.4 : 1.6 }; // a reflected room is darker than painted walls of light: evened out here
  if (l === "candle") return { ...n, env: 0.62, key: 0, lamp: 1.9, reach: 6.5, shadow: true, wax: 0.6, soft: 0.3, refl: 1.6, card: CL([0.36, 0.33, 0.36], [0, 0, 0], [0.24, 0.19, 0.17]), floor: 0.4, back: [unit([0.7, 0.5, -0.5]), [0.05, 0.07, 0.13]], grade: GRADE_NEW };
  if (l === "dark") return { ...n, env: 0.75, key: 0, soft: 0.7, refl: 3, side: 1.25, sideCol: "#a9b9ee", card: CL([0.42, 0.48, 0.64], [0, 0, 0], [0.22, 0.24, 0.32]), floor: 0.42, back: [unit([0.75, 0.45, -0.5]), [0.2, 0.26, 0.42]], grade: GRADE_NEW };
  return { ...n, env: 1.7, key: 7.5, soft: 2.6, refl: 1.65, side: 6, sideCol: "#fff0dc", glass: 0.34, card: CL([0.8, 0.81, 0.87], [0.32, 0.35, 0.42], [0.54, 0.55, 0.6]), floor: 0.88, back: [MOON_DIR, [0.34, 0.4, 0.5]], grade: GRADE_NEW };
};

export type RichWorld = StageWorld & { room: ReturnType<typeof buildRoom>; cards: LitCard[]; cards3: THREE.Object3D[]; soft: THREE.Mesh; env: [THREE.MeshStandardMaterial, number][]; now: () => { rig: Rig; light: (typeof LIGHTS)[number]; look: Look }; EYE: V3 };
export const richWorld = async (look: Look): Promise<RichWorld> => {
  const root = new THREE.Group(), { mt, env, mirror } = materials(look), rich = env.length > 0, room = buildRoom(mt); root.add(room.g); if (mirror) room.g.traverse((o) => { const m = o as THREE.Mesh; if (m.material === room.glass) m.material = mirror; }); const EYE: V3 = [X - 0.35, 1.25, 0.35];
  const box = { x0: X - HX, x1: X + HX, z0: BACK, z1: 2.6, h: H }, win = { wall: "z0" as const, kind: "window" as const, a: WIN.x0, b: WIN.x1, y0: WIN.y0, y1: WIN.y1 }, pre = (col: string): Preset => ({ ...PRESETS.night, sun: { col, I: 1, inK: 1 }, env: { ...PRESETS.night.env, in: 1, bounce: 0 }, expo: { out: 1, in: 1 } });
  const nightBox = roomLight("lamplit", box, [{ ...win, k: 0.1 }], { walls: "#5f7aa6", floor: "#51648c", ceiling: "#3d4a6e" }), moonBox = roomLight("lamplit", box, [{ ...win, k: 4.5 }, { wall: "z1", kind: "door", a: X - 1.6, b: X + 1.6, y0: 0.3, y1: 2.8, k: 0.75 }], { walls: "#a9bfd8", floor: "#b4c0d2", ceiling: "#7f8fae", patches: [] }), plainBox = roomLight("soft", box, [{ wall: "z1", kind: "door", a: X - 1.6, b: X + 1.6, y0: 0.3, y1: 2.8, k: 1.2 }], { walls: "#b8b8b8", floor: "#a8a8a8", ceiling: "#a0a0a0" });
  const L = { neutral: new StageLight(root, pre("#ffffff"), NOW.neutral.dir, [plainBox]), candle: new StageLight(root, pre("#ffb066"), LOW, [nightBox]), dark: new StageLight(root, pre("#ffb066"), LOW, [nightBox]), comedy: new StageLight(root, pre("#d6e0ff"), MOON_DIR, [moonBox]) }; for (const [k, v] of Object.entries(L)) v.sunDir = NOW[k as keyof typeof NOW].dir;
  const side = new THREE.PointLight("#ffffff", 0, 9, 2); side.position.set(X - 1.5, 2.45, 1.9); side.shadow.mapSize.set(1024, 1024); side.shadow.bias = -0.002; side.shadow.normalBias = 0.02; side.shadow.radius = 4; side.shadow.camera.near = 0.1; root.add(side);
  const lamp = room.candle.lamp; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.003; lamp.shadow.normalBias = 0.02; lamp.shadow.radius = 5; lamp.shadow.camera.near = 0.06; const flame = look === "new" ? new SoftFlame(root) : null;
  // the shop front behind the camera, as light: two tall panes. Only the reflections see it
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160; { const c = cv.getContext("2d")!; { const w = c.createLinearGradient(0, 0, 0, 160); w.addColorStop(0, "#4a4a4a"); w.addColorStop(1, "#2a2420"); c.fillStyle = w; c.fillRect(0, 0, 256, 160); } for (const [x, w] of [[26, 74], [150, 52]]) { const g = c.createLinearGradient(0, 18, 0, 150); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#5a5a5a"); c.fillStyle = g; c.fillRect(x, 18, w, 122); c.fillStyle = "#141414"; c.fillRect(x + w / 2 - 2, 18, 4, 122); c.fillRect(x, 64, w, 4); } }
  const st = new THREE.CanvasTexture(cv); st.colorSpace = THREE.SRGBColorSpace; const soft = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.1), new THREE.MeshBasicMaterial({ map: st, fog: false, side: THREE.DoubleSide })); soft.position.set(X, 1.57, 2.7); soft.rotation.y = Math.PI; soft.visible = false; root.add(soft);
  const card = () => { const c = new LitCard(root); return look === "new" ? enrich(c) : c; }, girl = card(), dog = card(), bird = card(), hand = new HandCard(root, 0.24); if (look === "new") enrich(hand.card); const cards = [girl, dog, bird, hand.card], air = (c: LitCard) => { c.pool.visible = c.proxy.visible = false; c.cores.forEach((x) => (x.visible = false)); };
  // darkness where heavy things and feet meet the floor
  const patches = rich ? [[CHAIR, 1.5, 1], [[DOG_IN[0], 0, DOG_IN[2]], 0.85, 0.8], [DOG, 0.75, 0.75], [GIRL_AT, 0.5, 0.8]].map(([p, s, k], i) => { const m = contactPatch(); m.position.set((p as V3)[0], 0.006 + i * 0.0006, (p as V3)[2]); m.scale.set(s as number, 1, (s as number) * (i > 1 ? 0.55 : 1)); (m.material as THREE.ShaderMaterial).uniforms.uK.value = k; root.add(m); return m; }) : [];
  let gl: THREE.WebGLRenderer | null = null, state = { rig: NOW.neutral, light: "neutral" as (typeof LIGHTS)[number], look }; const maps = new Map<string, THREE.Texture>();
  /** photograph the lit room once per light, from the middle of it, and let the materials reflect that */
  const reflect = (scene: THREE.Scene, key: string) => { if (!gl || maps.has(key)) return maps.get(key) ?? null; const g = gl; if (root.parent !== scene) scene.add(root); const rt = g.getRenderTarget(), ac = g.autoClear, vis = cards.map((c) => c.card.visible); cards.forEach((c) => (c.card.visible = false)); soft.visible = true; const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(0.05, 40, cube); cc.layers.enable(OVERLAY); cc.position.set(...EYE); root.add(cc); cc.updateMatrixWorld(); g.autoClear = true; for (const [m] of env) m.envMap = null; cc.update(g, scene); const pm = new THREE.PMREMGenerator(g), t = pm.fromCubemap(cube.texture).texture; pm.dispose(); root.remove(cc); cube.dispose(); g.setRenderTarget(rt); g.autoClear = ac; soft.visible = false; cards.forEach((c, i) => (c.card.visible = vis[i])); maps.set(key, t); return t; };

  const frame = (moment: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const f = Math.min(FRAMES - 1, Math.floor(moment + 1e-6)), slide = f >= STILLS, s = slide ? Math.floor((f - STILLS) / SLIDE) : 0, light = LIGHTS[slide ? (s ? 3 : 1) : Math.floor(f / 9)], vi = slide ? 1 : f % 9, view = VIEWS[vi], V = CAM[vi], u = slide ? ((f - STILLS) % SLIDE) / (SLIDE - 1) : 0.5, R = rig(look, light), t = 1.2 + f * 0.0;
    const az = slide ? (u - 0.5) * 0.9 : 0, dx = V.p[0] - V.l[0], dz = V.p[2] - V.l[2]; cam.position.set(V.l[0] + dx * Math.cos(az) + dz * Math.sin(az), V.p[1], V.l[2] - dx * Math.sin(az) + dz * Math.cos(az)); cam.up.set(0, 1, 0); cam.lookAt(...V.l); cam.fov = V.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); state = { rig: R, light, look };
    for (const [k, v] of Object.entries(L)) v.sun.visible = v.sky.visible = v.bounce.visible = k === light; const Lt = L[light]; Lt.apply(scene, cam, { place: 0, shadow: { c: [X, 1.2, 0], r: 3.6 } }, { env: R.env }); Lt.sun.intensity = R.key; scene.fog = null; const sun = R.dir;
    setCardLight(R.card); CARD_LIT.uFaceFloor.value = R.floor; const inHand = view === "girl", at: V3 = inHand ? FLAME : KEYS[vi], fl = 1 + 0.05 * Math.sin(f * 0.61) + 0.03 * Math.sin(f * 1.13 + 1);
    // the set: chair turned a little, curtain up in the dark and down after it
    room.chair.set(V.turn, 0); const down = light === "comedy" || light === "neutral"; room.right.show(down ? 1230 : 1130); room.strip.show(down ? 1230 : 1130); room.fur.visible = room.old.visible = light === "comedy"; room.brush.visible = room.big.visible = room.small.visible = false; room.night.visible = down; (room.night.material as THREE.MeshBasicMaterial).color.setRGB(...((light === "neutral" ? [0.75, 0.75, 0.75] : look === "new" ? [0.5, 0.68, 1.25] : [0.24, 0.36, 0.78]) as V3)); room.glass.emissiveIntensity = R.glass; if (mirror) mirror.emissiveIntensity = R.glass * 0.5;
    const candle = R.lamp > 0; room.candle.set(at, f, candle ? 1 : 0, -1, 0, cam); room.candle.g.visible = candle; lamp.intensity = R.lamp * fl; lamp.distance = R.reach; HOOK.uTop.value = at[1] - 0.02; (mt("wax") as THREE.MeshStandardMaterial).emissiveIntensity = R.wax * (candle ? 1 : 0); if (flame) { flame.set(at, f, candle && room.candle.g.visible ? 1 : 0, cam); room.candle.flame.visible = false; }
    side.intensity = R.side; side.castShadow = R.side > 0 && (light === "neutral" || look === "new"); lamp.castShadow = R.shadow; side.color.set(R.sideCol); if (light === "dark" && look !== "new") { side.position.set(X - 1.35, 1.35, 1.45); } else if (light === "dark") side.position.set(X + 1.9, 2.3, -1.2); else side.position.set(X - 1.5, 2.45, 1.9); RICH.uLamp.value.set(...at); RICH.uLamp.value.y += 0.05; RICH.uLampCol.value.setRGB(1.05, 0.62, 0.3).multiplyScalar(candle ? 0.62 * fl : 0); RICH.uBack.value.set(...R.back[0]); RICH.uBackCol.value.setRGB(...R.back[1]); if (light !== "candle" && look === "new" && R.side) { RICH.uLamp.value.copy(side.position); RICH.uLampCol.value.set(R.sideCol).multiplyScalar(light === "dark" ? 0.15 : 1.0); }
    // the cast
    for (const c of cards) c.visible = false; patches.forEach((p, i) => (p.visible = i < 2 || (i === 2 && view === "animals") || (i === 3 && inHand)));
    if (view === "animals") { bird.visible = true; bird.draw((g) => drawBird(g, { towel: true, comb: 1, lid: 0.5, brow: [-0.1, 0.3], look: [0, 0.1], head: 6 })); bird.place([CHAIR[0], PERCH, CHAIR[2] - 0.36], cam, sun, { scale: 0.74 }); air(bird); dog.visible = true; dog.draw((g) => drawDogCut(g, { look: [0.3, 0.2], lid: 0.2, droop: 0.6 })); dog.place(DOG, cam, sun, { scale: 0.88 }); }
    if (inHand) { let info: OverInfo | null = null; const hair = longHair({ col: GIRL.hair! }); stand({ cam, sun, card: girl, outfit: GIRL, seed: 7, t, at: GIRL_AT, to: [0.05, 1], act: { front: { expr: "nervous", look: 0.4, noArms: candle, over: (g, i, l) => { if (l === "body") info = i; hair.over!(g, i, l); } } } }); girl.place(GIRL_AT, cam, sun, { scale: GS }); const i = info as OverInfo | null; if (i && candle) { hand.begin(cam, GIRL_AT); hand.draw((g: Pen) => drawArm(g, i, hand.from([300 + (i.sh[1][0] - 300) * GS, 975 - (975 - i.sh[1][1]) * GS]), hand.see([at[0], at[1] - 0.2, at[2] - 0.03]), { side: 1, len: 176, k: 0.74 }), sun); } }
    // reflections
    if (rich) { (soft.material as THREE.MeshBasicMaterial).color.set(light === "candle" ? "#ffca96" : light === "dark" ? "#9fb4ee" : light === "comedy" ? "#fff6ea" : "#ffffff").multiplyScalar(R.soft); const m = reflect(scene, light); for (const [x, k] of env) { if (x.envMap !== m) { x.envMap = m; x.needsUpdate = true; } x.envMapIntensity = k * R.refl; } }
    return { dof: { cInf: V.blur, focus: V.l }, ...(R.grade ? { grade: R.grade } : {}) };
  };
  return { root, prepare: (g) => { gl = g; for (const l of Object.values(L)) l.prepare(g); }, frame, room, cards, cards3: patches, soft, env, now: () => state, EYE };
};
