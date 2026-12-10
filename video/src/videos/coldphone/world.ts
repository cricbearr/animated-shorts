// "Why Phones Die in the Cold" as one three.js scene with four places, far apart on the map:
//   A (origin)  the snowy bus stop: road with slush and tyre tracks, kerb, a snow-covered sidewalk, the glass shelter
//               (BATTERY SALE poster, bench, snow on the roof), the round BUS STOP sign, the -15° street thermometer,
//               snow banks, lamp posts, a hydrant, a bin, a picket fence, yards with snowy pines, two rows of houses;
//               the ride (a teal hatchback with snow on the roof) slides in at the end
//   B (x 300)   the frozen lake in the park: ice with cracks and skate marks, a snowy shore with drift lumps, pines,
//               far white hills, a bench, the WARMING HUT 2 MI sign
//   C (x -300)  inside the phone: the battery cell standing on the circuit board (chips, capacitors, a coil, traces);
//               its face carries the cutaway card (cast.ts)
//   D (x -600)  a kitchen: counter with cabinets, a window onto the snow, the fridge-freezer with its door open
// Every surface near a lens is a Look v2 painter with relief (shared/surface.ts). update(id, f, camera) poses the camera,
// the car and the cast (cast.ts) for shot id at frame f.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad, house } from "./build";
import { ctex, cloudHD } from "./paint";
import { snowRelief, iceRelief, asphaltRelief, plasterWall, woodPanel, metalPlate, pavingRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { tempBoard, batteryAd, hutSign, busStopSign } from "./stoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, ShotDef, V3 } from "./story";

// ---------------- assets (no Kenney models: the pines and bare trees are built here) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const glowTex = () => ctex("softGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

// ---------------- materials ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru: number, rv: number, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => surf(surfRep(s, ru, rv), extra));
const SNOW = () => snowRelief("cpSnow");
const SNOW_PLAIN = () => snowRelief("cpSnowPlain", { prints: false });
const snowM = (key: string, ru: number, rv: number, prints = true) => sm(key, prints ? SNOW() : SNOW_PLAIN(), ru, rv);
const capM = () => col("snowCap", "#f4f8fd");

// ---------------- geometry helpers ----------------
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
  b.add(g, m, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** an unlit sign face (lettering reads in any light) on the NOINK layer, plus an inked backing board */
const sign = (root: THREE.Object3D, b: Batch | null, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw: number, board = true) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: 0xe6e6e6, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); root.add(m);
  if (board && b) {
    const n = V(Math.sin(yaw), 0, Math.cos(yaw)), c = V(...at).addScaledVector(n, -0.02);
    b.add(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.025), col("signBack", "#3a2a22"), new THREE.Matrix4().makeRotationY(yaw).setPosition(c));
  }
  return m;
};
/** a snowy pine: stacked dark-green cones, each with a white cap, on a short trunk */
const pine = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const green = col("pineGreen" + (seed % 3), ["#2f6a4a", "#2a5e48", "#36724f"][seed % 3]), trunk = col("pineTrunk", "#5a3b2a");
  b.add(new THREE.CylinderGeometry(0.08 * h / 4, 0.12 * h / 4, h * 0.25, 8).translate(x, y + h * 0.12, z), trunk);
  const n = 4;
  for (let k = 0; k < n; k++) {
    const r = (0.42 - 0.08 * k) * h * 0.55, ch = h * 0.34, cy = y + h * 0.22 + k * h * 0.19;
    const rot = new THREE.Matrix4().makeRotationY(hh(seed, k) * 6.28).setPosition(x, cy + ch / 2, z);
    b.add(new THREE.ConeGeometry(r, ch, 11), green, rot);
    b.add(new THREE.ConeGeometry(r * 0.82, ch * 0.42, 11), capM(), new THREE.Matrix4().makeRotationY(hh(seed, k + 9) * 6.28).setPosition(x, cy + ch * 0.86, z));
  }
};
/** a bare winter tree: trunk + forked branches, snow along the tops */
const bareTree = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const bark = col("bark", "#4a3428");
  const limb = (a: THREE.Vector3, c: THREE.Vector3, r: number) => {
    const d = c.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r * 0.7, r, L, 7);
    g.translate(0, L / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    b.add(g, bark, new THREE.Matrix4().compose(a, q, V(1, 1, 1)));
  };
  const base = V(x, y, z), top = V(x, y + h * 0.55, z);
  limb(base, top, 0.12 * h / 5);
  for (let k = 0; k < 5; k++) {
    const a = hh(seed, k) * 6.28, up = h * (0.25 + 0.25 * hh(seed, k + 3)), out = h * (0.18 + 0.12 * hh(seed, k + 5));
    const e = V(x + out * Math.cos(a), y + h * 0.55 + up, z + out * Math.sin(a));
    limb(top, e, 0.06 * h / 5);
    b.add(new THREE.SphereGeometry(0.09 * h / 5, 6, 4).scale(1.6, 0.6, 1.6), capM(), new THREE.Matrix4().makeTranslation(e.x, e.y, e.z));
  }
};
/** a snow bank lump */
const lump = (b: Batch, x: number, y: number, z: number, sx: number, sy: number, sz: number, m: THREE.Material) =>
  b.add(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(sx, sy, sz), m, new THREE.Matrix4().makeTranslation(x, y, z));
const lampPost = (b: Batch, x: number, y: number, z: number) => {
  const post = col("lampPost", "#2f3446");
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 10).translate(x, y + 2.1, z), post);
  b.add(new THREE.SphereGeometry(0.2, 12, 8), col("lampGlobe", "#f6efd8"), new THREE.Matrix4().makeTranslation(x, y + 4.42, z));
  b.add(new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, 0.6, 1.2), capM(), new THREE.Matrix4().makeTranslation(x, y + 4.58, z));
};

// ---------------- A: the bus stop ----------------
const buildStop = (R: THREE.Object3D) => {
  const b = new Batch();
  const road = sm("cpRoad", asphaltRelief("cpAsphalt"), 1, 1);
  b.add(floorQ(-70, 70, S.ROAD.z0, S.ROAD.z1, 0.0, 140 / 4, 8 / 4), road);
  // slush strips at the kerbs and darker tyre tracks down the lanes
  const slush = col("slush", "#c9d3df"), track = col("tyreTrack", "#4a4a52");
  for (const [z0, z1] of [[S.ROAD.z0, S.ROAD.z0 + 0.55], [S.ROAD.z1 - 0.6, S.ROAD.z1]] as const) b.add(floorQ(-70, 70, z0, z1, 0.004, 1, 1), slush);
  for (const zc of [1.0, 2.0, 4.4, 5.4]) b.add(floorQ(-70, 70, zc - 0.13, zc + 0.13, 0.006, 1, 1), track);
  for (let x = -66; x < 70; x += 4) b.add(floorQ(x, x + 2, 3.13, 3.27, 0.008, 1, 1), col("laneLine", "#e8c84a"));
  // kerbs (snow on top), the sidewalk and both verges
  const kerb = col("kerb", "#b9b1a4");
  for (const zk of [S.ROAD.z0, S.ROAD.z1]) for (let x = -70; x < 70; x += 1.2) {
    bevel(b, x, 0, zk - 0.12, x + 1.18, 0.15, zk + 0.12, kerb, 0.02);
  }
  b.add(floorQ(-70, 70, S.WALK.z0, S.WALK.z1 - 0.12, 0.14, 140 / 3.5, 4.9 / 3.5), snowM("cpWalkSnow", 1, 1));
  b.add(floorQ(-90, 90, -70, S.WALK.z0, 0.13, 180 / 4, 64 / 4), snowM("cpYardSnow", 1, 1, false));
  b.add(floorQ(-90, 90, S.ROAD.z1 + 0.12, 70, 0.13, 180 / 4, 63 / 4), snowM("cpFarSnow", 1, 1, false));
  // snow banks along the kerb (a gap at the stop) and on the far side
  const bankM = snowM("cpBank", 1, 1, false);
  for (let x = -34; x < 34; x += 1.15) {
    if (x > -3.2 && x < 3.4) continue;
    lump(b, x + 0.3 * hh(x, 1), 0.14, S.ROAD.z0 - 0.35, 0.7 + 0.3 * hh(x, 2), 0.38 + 0.2 * hh(x, 3), 0.42, bankM);
    lump(b, x + 0.4 * hh(x, 4), 0.14, S.ROAD.z1 + 0.4, 0.75 + 0.3 * hh(x, 5), 0.42 + 0.2 * hh(x, 6), 0.45, bankM);
  }
  // the shelter: dark metal frame, glass back + sides, roof with snow, a bench, the BATTERY SALE poster
  const Sh = S.SHELTER, frame = col("shelterFrame", "#2f3a4a");
  for (const x of [Sh.x0, Sh.x1]) for (const z of [Sh.zb, Sh.zf]) bevel(b, x - 0.05, 0.14, z - 0.05, x + 0.05, Sh.h, z + 0.05, frame, 0.015);
  bevel(b, Sh.x0 - 0.15, Sh.h, Sh.zb - 0.18, Sh.x1 + 0.15, Sh.h + 0.1, Sh.zf + 0.18, frame, 0.03);
  bevel(b, Sh.x0 - 0.12, Sh.h + 0.1, Sh.zb - 0.15, Sh.x1 + 0.12, Sh.h + 0.24, Sh.zf + 0.15, snowM("cpRoofSnow", 1, 1, false), 0.08);
  bevel(b, Sh.x0, 0.14, Sh.zb - 0.03, Sh.x1, 0.3, Sh.zb + 0.03, frame, 0.01);
  bevel(b, Sh.x0, Sh.h - 0.12, Sh.zb - 0.03, Sh.x1, Sh.h, Sh.zb + 0.03, frame, 0.01);
  const glass = new THREE.MeshLambertMaterial({ color: "#bfe0f2", transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const gb = new THREE.Mesh(new THREE.PlaneGeometry(Sh.x1 - Sh.x0 - 0.1, Sh.h - 0.45), glass); gb.position.set(0, 0.3 + (Sh.h - 0.45) / 2, Sh.zb); gb.layers.set(NOINK); R.add(gb);
  for (const x of [Sh.x0, Sh.x1]) { const gs = new THREE.Mesh(new THREE.PlaneGeometry(Sh.zf - Sh.zb - 0.4, Sh.h - 0.45), glass); gs.rotation.y = Math.PI / 2; gs.position.set(x, 0.3 + (Sh.h - 0.45) / 2, (Sh.zb + Sh.zf) / 2 - 0.2); gs.layers.set(NOINK); R.add(gs); }
  const bench = sm("cpBench", woodPanel("cpBenchPlank", "#9a6a42", { panels: 4 }), 1, 1);
  bevel(b, Sh.x0 + 0.2, 0.55, Sh.zb + 0.15, Sh.x1 - 0.2, 0.61, Sh.zb + 0.55, bench, 0.02);
  for (const x of [Sh.x0 + 0.35, Sh.x1 - 0.42]) box(b, x, 0.14, Sh.zb + 0.2, x + 0.07, 0.55, Sh.zb + 0.5, frame);
  bevel(b, S.AD[0] - 0.42, S.AD[1] - 0.58, Sh.zb + 0.01, S.AD[0] + 0.42, S.AD[1] + 0.58, Sh.zb + 0.04, col("adFrame", "#e8e8ec"), 0.02);
  sign(R, null, "cpBatteryAd", 500, 700, batteryAd, [S.AD[0], S.AD[1], Sh.zb + 0.045], 0.75, 1.05, 0, false);
  // the BUS STOP sign and the street thermometer
  const pole = col("signPole", "#9aa3ae");
  b.add(new THREE.CylinderGeometry(0.045, 0.05, 2.8, 10).translate(S.STOP[0], 0.14 + 1.4, S.STOP[2]), pole);
  b.add(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 24).rotateX(Math.PI / 2).translate(S.STOP[0], 2.55, S.STOP[2] + 0.01), col("signBackRound", "#2a2e3a"));
  sign(R, null, "cpBusStop", 300, 300, busStopSign, [S.STOP[0], 2.55, S.STOP[2] + 0.03], 0.56, 0.56, 0, false);
  b.add(new THREE.CylinderGeometry(0.06, 0.07, S.TEMP_Y, 10).translate(S.TEMP[0], S.TEMP_Y / 2, S.TEMP[2]), pole);
  bevel(b, S.TEMP[0] - 0.5, S.TEMP_Y - 0.32, S.TEMP[2] - 0.06, S.TEMP[0] + 0.5, S.TEMP_Y + 0.32, S.TEMP[2] + 0.03, col("tempCase", "#2a2e3a"), 0.03);
  bevel(b, S.TEMP[0] - 0.48, S.TEMP_Y + 0.32, S.TEMP[2] - 0.08, S.TEMP[0] + 0.48, S.TEMP_Y + 0.42, S.TEMP[2] + 0.05, capM(), 0.04);
  sign(R, null, "cpTemp", 420, 260, (p) => tempBoard(p, 0), [S.TEMP[0], S.TEMP_Y, S.TEMP[2] + 0.04], 0.92, 0.57, 0, false);
  // street furniture: lamps, a hydrant with a snow cap, a bin, a mailbox
  for (const x of [-20, -8, 8, 20]) lampPost(b, x, 0.14, S.ROAD.z0 - 0.6);
  const red = col("hydrant", "#c8323a");
  b.add(new THREE.CylinderGeometry(0.14, 0.16, 0.7, 14).translate(-4.4, 0.14 + 0.35, -1.6), red);
  b.add(new THREE.SphereGeometry(0.15, 12, 8).translate(-4.4, 0.14 + 0.72, -1.6), red);
  b.add(new THREE.SphereGeometry(0.17, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), capM(), new THREE.Matrix4().makeTranslation(-4.4, 0.14 + 0.84, -1.6));
  const bin = col("bin", "#2f6a4a");
  b.add(new THREE.CylinderGeometry(0.26, 0.24, 0.85, 16).translate(2.25, 0.14 + 0.43, -4.6), bin);
  b.add(new THREE.SphereGeometry(0.27, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), capM(), new THREE.Matrix4().makeTranslation(2.25, 0.14 + 0.86, -4.6));
  bevel(b, -3.3, 0.14, -5.4, -2.9, 1.1, -5.1, col("mailPost", "#5a3b2a"), 0.02);
  bevel(b, -3.45, 1.1, -5.6, -2.75, 1.45, -4.95, col("mailbox", "#2f5fa8"), 0.08);
  bevel(b, -3.47, 1.45, -5.62, -2.73, 1.55, -4.93, capM(), 0.05);
  // a white picket fence along the yards, pines and bare trees in the yards, two rows of houses
  const picket = col("picket", "#f2efe6");
  for (let x = -40; x < 40; x += 0.32) { if (x > -3.6 && x < -2.6) continue; bevel(b, x, 0.13, S.WALK.z0 - 0.06, x + 0.09, 0.95 + 0.05 * Math.sin(x * 9), S.WALK.z0 + 0.0, picket, 0.02); }
  for (const yb of [0.4, 0.75]) bevel(b, -40, yb, S.WALK.z0 - 0.12, 40, yb + 0.07, S.WALK.z0 - 0.06, picket, 0.01);
  for (let x = -40; x < 40; x += 1.6) bevel(b, x, 0.97, S.WALK.z0 - 0.08, x + 1.5, 1.04, S.WALK.z0 + 0.02, capM(), 0.03);
  [[-12, -9, 4.6], [-6.5, -10.5, 5.8], [5.5, -9.5, 5.2], [11, -11, 6.4], [-19, -10, 5.4], [18, -9.8, 4.8], [-26, -11.5, 6], [25, -10.5, 5.6]].forEach(([x, z, h], i) => pine(b, x, 0.13, z, h, i));
  [[-2.2, -8.6, 4.4], [2.6, -8.9, 4.0], [14.5, -8.2, 4.6], [-15.5, -8.4, 4.2]].forEach(([x, z, h], i) => bareTree(b, x, 0.13, z, h, i + 20));
  [[-28, 0], [-19, 1], [-10, 2], [-1, 3], [8, 4], [17, 5], [26, 6]].forEach(([x, si]) => house(b, x, -17, 0, 8.2, 7, 5.6 + (si % 3) * 1.2, si, 0.13));
  [[-24, 2], [-14, 4], [-4, 6], [6, 1], [16, 3], [26, 5]].forEach(([x, si]) => house(b, x, 21, Math.PI, 8.2, 7, 5.8 + (si % 2) * 1.2, si, 0.13));
  b.build(R);
  // the ride: a round little hatchback in teal (front toward -x), snow on the roof; posed per frame
  const car = new THREE.Group(), cb = new Batch();
  const paint = lam("cpCarPaint", () => ({ color: "#2fa39a" })), trimC = col("carTrim", "#2a2a30"), tyre = col("tyre", "#2a2a2e"), hub = col("hub", "#d9d2c4");
  const win = col("carGlassDark", "#3a4a5e");
  bevel(cb, -2.0, 0.32, -0.88, 2.0, 1.0, 0.88, paint, 0.22);
  bevel(cb, -1.45, 1.5, -0.84, 0.95, 1.62, 0.84, paint, 0.1);
  bevel(cb, -1.4, 1.62, -0.8, 0.9, 1.78, 0.8, capM(), 0.08);
  bevel(cb, -1.42, 0.98, -0.82, 0.92, 1.5, 0.82, win, 0.05);
  for (const [xa, xb] of [[0.78, 0.95], [-0.36, -0.26], [-1.45, -1.3]]) for (const z of [-0.84, 0.78]) bevel(cb, xa, 0.98, z, xb, 1.52, z + 0.06, paint, 0.03);
  bevel(cb, 1.9, 0.45, -0.7, 2.06, 0.7, 0.7, trimC, 0.05);
  for (const z of [-0.55, 0.55]) cb.add(new THREE.SphereGeometry(0.11, 10, 8), col("headlamp", "#fff6d8"), new THREE.Matrix4().makeTranslation(2.0, 0.78, z));
  const wheel = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20); wheel.rotateX(Math.PI / 2);
  const cap = new THREE.CylinderGeometry(0.16, 0.16, 0.26, 14); cap.rotateX(Math.PI / 2);
  for (const x of [-1.3, 1.3]) for (const z of [-0.8, 0.8]) { cb.add(wheel, tyre, new THREE.Matrix4().makeTranslation(x, 0.34, z)); cb.add(cap, hub, new THREE.Matrix4().makeTranslation(x, 0.34, z)); }
  cb.add(new THREE.BoxGeometry(0.2, 0.12, 0.08), paint, new THREE.Matrix4().makeTranslation(0.95, 1.05, 0.92));
  cb.build(car);
  car.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.matrixAutoUpdate = true; mm.castShadow = true; } });
  car.rotation.y = Math.PI; // drives toward -x
  car.visible = false;
  R.add(car);
  return { car };
};

// ---------------- B: the frozen lake ----------------
const buildLake = (R: THREE.Object3D) => {
  const b = new Batch(), L = S.LAKE;
  b.add(floorQ(L.x - 80, L.x + 80, -110, 40, 0.0, 160 / 4, 150 / 4), snowM("cpLakeSnow", 1, 1));
  const iceS = surfRep(iceRelief("cpIce"), 5, 4);
  const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), lam("cpIceM", () => surf(iceS)));
  ice.scale.set(L.rx, 1, L.rz); ice.position.set(L.x, 0.025, L.z); ice.receiveShadow = true; R.add(ice);
  // the shore: drift lumps round the ice (none across the front, where the cameras stand)
  const bankM = snowM("cpShore", 1, 1, false);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2, x = L.x + (L.rx + 0.6) * Math.cos(a), z = L.z + (L.rz + 0.6) * Math.sin(a);
    if (z > L.z + L.rz * 0.55 && Math.abs(x - L.x) < 13) continue;
    lump(b, x, 0, z, 1.0 + 0.6 * hh(i, 1), 0.35 + 0.3 * hh(i, 2), 0.8 + 0.4 * hh(i, 3), bankM);
  }
  // pines behind and round the lake, bare trees, far white hills
  for (let i = 0; i < 46; i++) {
    const a = Math.PI * (1.05 + 0.9 * (i / 45)), rr = 1.2 + 0.5 * hh(i, 4);
    const x = L.x + (L.rx + 4) * rr * Math.cos(a), z = L.z + (L.rz + 4) * rr * Math.sin(a) - 2;
    pine(b, x, 0, z, 4.5 + 4 * hh(i, 5), i);
  }
  for (let i = 0; i < 10; i++) bareTree(b, L.x - 26 + i * 5.6 + 1.5 * hh(i, 6), 0, 6 + 8 * hh(i, 7), 4 + 2 * hh(i, 8), i + 40);
  const hill = snowM("cpHill", 1, 1, false);
  for (let i = 0; i < 7; i++) lump(b, L.x - 120 + i * 40, -2, -95 - 10 * hh(i, 9), 34 + 10 * hh(i, 10), 18 + 10 * hh(i, 11), 20, hill);
  // a bench on the shore (snow on the seat), lamp posts, the WARMING HUT sign
  const bench = sm("cpBench", woodPanel("cpBenchPlank", "#9a6a42", { panels: 4 }), 1, 1), iron = col("benchIron", "#2f3446");
  bevel(b, L.x + 8, 0.45, 2.2, L.x + 10, 0.52, 2.7, bench, 0.02);
  bevel(b, L.x + 8, 0.6, 2.68, L.x + 10, 0.95, 2.76, bench, 0.02);
  bevel(b, L.x + 8.02, 0.52, 2.22, L.x + 9.98, 0.62, 2.68, capM(), 0.04);
  for (const x of [L.x + 8.2, L.x + 9.7]) box(b, x, 0, 2.25, x + 0.06, 0.45, 2.65, iron);
  for (const x of [L.x - 14, L.x + 14]) lampPost(b, x, 0, 3.2);
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 1.9, 8).translate(S.HUT[0], 0.95, S.HUT[2] - 0.05), col("hutPost", "#6a4a2e"));
  sign(R, b, "cpHut", 600, 300, hutSign, [S.HUT[0], 1.55, S.HUT[2]], 1.0, 0.5, 0.25, true);
  b.build(R);
};

// ---------------- C: inside the phone (the battery on the circuit board) ----------------
const pcbTex = (key: string, base: string, dark: boolean) => ctex(key, 1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  g.strokeStyle = dark ? "rgba(200,160,70,0.45)" : "rgba(220,180,80,0.8)"; g.lineWidth = 6; g.lineCap = "round";
  for (let i = 0; i < 60; i++) {
    let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { if (r() < 0.5) x += (r() - 0.5) * 400; else y += (r() - 0.5) * 400; g.lineTo(x, y); }
    g.stroke(); g.fillStyle = "rgba(230,200,110,0.9)"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
  }
  for (let i = 0; i < 200; i++) { g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(r() * 1024, r() * 1024, 3, 3); }
});
const buildCell = (R: THREE.Object3D) => {
  const b = new Batch(), C = S.CELL, x = C.x;
  const pcbT = pcbTex("cpPcb", "#1f6a4a", false); pcbT.wrapS = pcbT.wrapT = THREE.RepeatWrapping; pcbT.repeat.set(4, 3);
  b.add(floorQ(x - 14, x + 14, -9, 8, 0.0, 1, 1), lam("cpPcbM", () => ({ map: pcbT })));
  const backT = pcbTex("cpPcbBack", "#163a30", true); backT.wrapS = backT.wrapT = THREE.RepeatWrapping; backT.repeat.set(4, 2);
  b.add(quad(V(x - 14, 0, -6), V(x + 14, 0, -6), V(x + 14, 9, -6), V(x - 14, 9, -6)), lam("cpPcbBackM", () => ({ map: backT })));
  // the cell: dark rounded case, silver terminal tabs, a label strip down the side
  bevel(b, x - C.w / 2, C.y0, -0.9, x + C.w / 2, C.y0 + C.h, C.zf, col("cellCase", "#3a3d4a"), 0.12);
  for (const dx of [-0.5, 0.5]) bevel(b, x + dx - 0.18, C.y0 + C.h, -0.6, x + dx + 0.18, C.y0 + C.h + 0.12, -0.3, col("tab", "#c9ccd2"), 0.02);
  bevel(b, x + C.w / 2 - 0.02, C.y0 + 0.3, -0.75, x + C.w / 2 + 0.01, C.y0 + C.h - 0.3, -0.15, col("cellLabel", "#d8423a"), 0.01);
  // chips, capacitors, a coil around it
  const chip = col("chip", "#1a1b22"), pin = col("pin", "#c9ccd2");
  [[-3.2, -2.0, 1.4, 1.0], [2.9, -1.4, 1.1, 1.1], [-2.6, 1.6, 0.9, 0.7], [3.3, 1.9, 1.2, 0.8], [0.4, -3.8, 1.6, 1.0]].forEach(([dx, dz, w, d]) => {
    bevel(b, x + dx - w / 2, 0, dz - d / 2, x + dx + w / 2, 0.16, dz + d / 2, chip, 0.03);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) box(b, x + dx - w / 2 + 0.1 + k * (w - 0.2) / 5, 0, dz + s * (d / 2 + 0.04) - 0.03, x + dx - w / 2 + 0.14 + k * (w - 0.2) / 5, 0.05, dz + s * (d / 2 + 0.04) + 0.03, pin);
  });
  [[-2.0, -0.6, "#2f6fd0"], [-2.3, 0.4, "#e2a83a"], [2.1, 0.3, "#2f6fd0"], [2.4, -0.4, "#7a5ac9"], [-3.6, 0.2, "#e2a83a"]].forEach(([dx, dz, c], i) => {
    const h = 0.6 + 0.35 * hh(i, 1);
    b.add(new THREE.CylinderGeometry(0.2, 0.2, h, 16).translate(x + (dx as number), h / 2, dz as number), col("cap" + i, c as string));
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16).translate(x + (dx as number), h + 0.015, dz as number), pin);
  });
  b.add(new THREE.TorusGeometry(0.35, 0.12, 10, 24).rotateX(Math.PI / 2).translate(x + 3.4, 0.14, -0.2), col("coil", "#c8823a"));
  b.build(R);
  // a soft cold-blue glow behind the cell
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(0.25, 0.5, 0.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(x, 1.8, -1.5); glow.scale.setScalar(6); glow.layers.set(NOINK); R.add(glow);
};

// ---------------- D: the kitchen ----------------
const buildKitchen = (R: THREE.Object3D) => {
  const b = new Batch(), K = S.KIT, C = S.COUNTER, Fr = S.FRIDGE;
  b.add(floorQ(K.x0, K.x1, K.z0, 4, 0.0, (K.x1 - K.x0) / 1.6, 7 / 1.6), sm("cpTiles", pavingRelief("cpTile", ["#e8dcc4", "#d6c8ae", "#ece2cc"], { cols: 4, rows: 4 }), 1, 1));
  const wall = sm("cpKitWall", plasterWall("cpKitWallP", "#f2dca0", { stripe: "#ead08e", stripeW: 48 }), 1, 1);
  b.add(quad(V(K.x0, 0, K.z0), V(K.x1, 0, K.z0), V(K.x1, K.h, K.z0), V(K.x0, K.h, K.z0), (K.x1 - K.x0) / 2, K.h / 2), wall);
  b.add(quad(V(K.x0, 0, 4), V(K.x0, 0, K.z0), V(K.x0, K.h, K.z0), V(K.x0, K.h, 4), 7 / 2, K.h / 2), wall);
  b.add(quad(V(K.x1, 0, K.z0), V(K.x1, 0, 4), V(K.x1, K.h, 4), V(K.x1, K.h, K.z0), 7 / 2, K.h / 2), wall);
  // backsplash tiles
  b.add(quad(V(C.x0, C.top, K.z0 + 0.005), V(C.x1, C.top, K.z0 + 0.005), V(C.x1, C.top + 0.5, K.z0 + 0.005), V(C.x0, C.top + 0.5, K.z0 + 0.005), 4, 1), sm("cpSplash", pavingRelief("cpSplashT", ["#7fb2d8", "#8cc0e0", "#74a8d0"], { cols: 6, rows: 4 }), 1, 1));
  // counter: wooden base cabinets, a stone top, handles; upper cabinets
  const wood = sm("cpCab", woodPanel("cpCabP", "#c98a52", { panels: 3 }), 1, 1), top = col("cpTop", "#8e939c"), knob = col("knob", "#c9a24a");
  bevel(b, C.x0, 0.06, C.z0, C.x1, C.top - 0.04, C.z1, wood, 0.02);
  bevel(b, C.x0 - 0.02, C.top - 0.04, C.z0, C.x1 + 0.02, C.top, C.z1 + 0.03, top, 0.015);
  for (let k = 0; k < 4; k++) { const x0 = C.x0 + 0.05 + k * ((C.x1 - C.x0 - 0.1) / 4); bevel(b, x0, 0.12, C.z1 - 0.005, x0 + (C.x1 - C.x0 - 0.1) / 4 - 0.04, C.top - 0.1, C.z1 + 0.015, wood, 0.01); b.add(new THREE.SphereGeometry(0.02, 8, 6), knob, new THREE.Matrix4().makeTranslation(x0 + 0.2, C.top - 0.2, C.z1 + 0.03)); }
  bevel(b, C.x0, 1.62, K.z0, C.x0 + 2.0, 2.32, K.z0 + 0.36, wood, 0.02);
  // the window onto the snow over the counter's left end
  const wv = tex("cpKitWin", 600, 500, (p) => {
    const g = p.g, gr = g.createLinearGradient(0, 0, 0, 500); gr.addColorStop(0, "#9ec4ea"); gr.addColorStop(1, "#e4eef8"); g.fillStyle = gr; g.fillRect(0, 0, 600, 500);
    g.fillStyle = "#f6fbff"; g.beginPath(); g.moveTo(0, 360); g.quadraticCurveTo(200, 300, 380, 350); g.quadraticCurveTo(500, 380, 600, 330); g.lineTo(600, 500); g.lineTo(0, 500); g.fill();
    for (let i = 0; i < 5; i++) { const x = 60 + i * 120; g.fillStyle = "#2f6a4a"; g.beginPath(); g.moveTo(x, 200); g.lineTo(x - 40, 340); g.lineTo(x + 40, 340); g.fill(); g.fillStyle = "#f6fbff"; g.beginPath(); g.moveTo(x, 200); g.lineTo(x - 18, 262); g.lineTo(x + 18, 262); g.fill(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc((i * 97) % 600, (i * 53) % 500, 4, 0, 7); g.fill(); }
  });
  const wx = C.x0 + 2.75, wy = 1.75;
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.95), new THREE.MeshBasicMaterial({ map: wv, color: 0xe8e8e8 }));
  wm.position.set(wx, wy, K.z0 + 0.008); wm.layers.set(NOINK); R.add(wm);
  const frame = col("winFrameK", "#f4efe4");
  bevel(b, wx - 0.66, wy - 0.54, K.z0, wx + 0.66, wy - 0.48, K.z0 + 0.12, frame, 0.012);
  bevel(b, wx - 0.66, wy + 0.48, K.z0, wx + 0.66, wy + 0.54, K.z0 + 0.06, frame, 0.012);
  for (const s of [-1, 1]) bevel(b, wx + s * 0.63 - 0.03, wy - 0.5, K.z0, wx + s * 0.63 + 0.03, wy + 0.5, K.z0 + 0.06, frame, 0.012);
  box(b, wx - 0.02, wy - 0.48, K.z0, wx + 0.02, wy + 0.48, K.z0 + 0.04, frame);
  // a toaster and a kettle on the counter
  bevel(b, C.x0 + 0.4, C.top, C.z0 + 0.12, C.x0 + 0.75, C.top + 0.22, C.z0 + 0.34, col("toaster", "#d8423a"), 0.05);
  b.add(new THREE.CylinderGeometry(0.11, 0.13, 0.26, 16).translate(C.x0 + 1.2, C.top + 0.13, C.z0 + 0.25), col("kettle", "#e8e8ec"));
  // the fridge-freezer: white body, the freezer compartment open (frosty inside), its door swung out
  const white = col("fridgeWhite", "#eef2f4");
  bevel(b, Fr.x0, 0.0, Fr.z0, Fr.x1, Fr.fz - 0.02, Fr.z1, white, 0.05);
  bevel(b, Fr.x0, Fr.fz, Fr.z0, Fr.x1, Fr.h, Fr.z0 + 0.06, white, 0.03);                  // back of the freezer box
  for (const x of [Fr.x0, Fr.x1 - 0.05]) bevel(b, x, Fr.fz, Fr.z0, x + 0.05, Fr.h, Fr.z1, white, 0.02);
  bevel(b, Fr.x0, Fr.h - 0.05, Fr.z0, Fr.x1, Fr.h, Fr.z1, white, 0.02);
  bevel(b, Fr.x0, Fr.fz - 0.02, Fr.z0, Fr.x1, Fr.fz + 0.03, Fr.z1, white, 0.02);
  const inside = tex("cpFreezer", 400, 300, (p) => {
    const g = p.g; g.fillStyle = "#cfe6f6"; g.fillRect(0, 0, 400, 300);
    g.fillStyle = "#b4d4ec"; g.fillRect(0, 140, 400, 12);
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.arc((i * 71) % 400, (i * 37) % 300, 6 + (i % 3) * 3, 0, 7); g.fill(); }
    g.fillStyle = "#e8423a"; g.fillRect(40, 168, 110, 90); g.fillStyle = "#3f6aa8"; g.fillRect(220, 60, 120, 76);
  });
  const im = new THREE.Mesh(new THREE.PlaneGeometry(Fr.x1 - Fr.x0 - 0.1, Fr.h - Fr.fz - 0.08), new THREE.MeshBasicMaterial({ map: inside, color: 0xe0e0e0 }));
  im.position.set((Fr.x0 + Fr.x1) / 2, (Fr.fz + Fr.h) / 2, Fr.z0 + 0.065); im.layers.set(NOINK); R.add(im);
  const door = new THREE.Group(), db = new Batch();
  bevel(db, 0, 0, -0.05, Fr.x1 - Fr.x0, Fr.h - Fr.fz, 0.0, white, 0.03);
  bevel(db, 0.05, 0.05, -0.1, Fr.x1 - Fr.x0 - 0.05, Fr.h - Fr.fz - 0.05, -0.05, col("doorInner", "#dce6ee"), 0.02);
  db.build(door);
  door.position.set(Fr.x1, Fr.fz, Fr.z1); door.rotation.y = -1.75; // hinged on the right, swung wide open
  door.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
  // a handle on the fridge door
  bevel(b, Fr.x0 + 0.06, 0.6, Fr.z1, Fr.x0 + 0.1, 1.1, Fr.z1 + 0.05, col("handle", "#9aa3ae"), 0.015);
  R.add(door);
  b.build(R);
  // the cold mist out of the freezer
  const mist = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(0.75, 0.85, 1.0), transparent: true, opacity: 0.55, depthWrite: false }));
  mist.position.set((Fr.x0 + Fr.x1) / 2, Fr.fz + 0.25, Fr.z1 + 0.25); mist.scale.setScalar(1.1); mist.layers.set(NOINK); R.add(mist);
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = [];
  private car: THREE.Group;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 500;
    R.add(this.hemi, this.sun, this.sun.target);
    const maps = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.cold.cloud));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.3, d = 520 + (i % 3) * 70;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.05, 1.05, 1.08), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 60 + (i % 4) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.car = buildStop(R).car;
    buildLake(R);
    buildCell(R);
    buildKitchen(R);
  }

  private shotSun(id: number, s: ShotDef, Lp: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? Lp.az), el = THREE.MathUtils.degToRad(s.sunEl ?? Lp.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s: ShotDef = SHOTS[id - 1], Lp = LIGHTS[s.light];
    const c = camAt(id, f), t = f / FPS;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 9, 60);
    this.sun.position.copy(focus).addScaledVector(sunDir, 120); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 260; sc.updateProjectionMatrix();
    this.sun.shadow.bias = Lp.bias; this.sun.shadow.normalBias = Lp.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...Lp.lit); TONE.uShadeCol.value.set(...Lp.shade); TONE.uShadeLift.value.set(...Lp.lift);
    TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad;
    CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(Lp.fog, this.fog.color); this.fog.near = Lp.fogNear; this.fog.far = Lp.fogFar;
    scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);

    // ---- the ride slides in (L16): skids to a stop with a little bounce ----
    const carOn = id === 5 && f >= S.CAR0;
    this.car.visible = carOn;
    if (carOn) {
      const x = S.carX(f), stop = f >= S.CAR1 ? Math.exp(-(f - S.CAR1) / 5) * Math.sin((f - S.CAR1) * 1.2) : 0;
      this.car.position.set(x, 0, S.CAR_Z); this.car.rotation.set(0.02 * stop, Math.PI + (f < S.CAR1 ? 0.08 * Math.sin(t * 9) : 0), 0);
    }

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const st = stage(id, f, { pos: cam.position, right, up, sun: sunDir, fwd: V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 2).negate(), fov: cam.fov });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.0 * sc2, p.z), 3.5 * sc2))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = Lp.actorShadow && !p.noShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!p.cam && !this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(Math.abs(p.w), p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.face) e.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.rot ?? 0);
      else if (p.fixed !== undefined) e.mesh.rotation.set(0, p.fixed, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
export type { V3 };
