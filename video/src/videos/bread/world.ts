// "Why He Freezes His Bread" as one three.js scene with three places, far apart on the map:
//   K (origin)  the roommates' kitchen, one continuous room: tiled floor with a rug, crumbs, sneakers, a bin and a cat
//               bowl; the counter along the back wall (wood cabinets, stone top, blue backsplash, the toaster, the bread
//               box, a kettle, jars, a fruit bowl, a knife block, a plant) under the window; upper cabinets and a spice
//               shelf; the big side-by-side fridge-freezer (both doors swing open, painted insides, glass shelves, an
//               inside light); the hallway door; a beamed ceiling with a pendant lamp; a clock, a picture and coat hooks
//   S (x 300)   the corner shop's bread aisle: a long shelf unit with four tiers of loaves, price strips, the FRESH BREAD
//               sign, a cross aisle of cereal, fluorescent ceiling panels, a basket and a wet-floor sign on the floor
//   C (x -300)  the giant slice standing on a huge cutting board (crumbs as big as stones), a giant toaster and a
//               butter dish behind it against huge wall tiles; frost over everything for the freezer shot
// Every surface near a lens is a Look v2 painter with relief (shared/surface.ts). update(id, f, camera) poses the
// camera, the doors, the bread-box lid and the cast (cast.ts) for shot id at frame f.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad } from "./build";
import { ctex, cloudHD } from "./paint";
import { plasterWall, woodPanel, pavingRelief, planksRelief, marbleRelief, metalPlate, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { breadSign, fridgeInside, freezerInside } from "./stoon";
import { Motes } from "./detail";
import * as S from "./story";
import { FPS, SHOTS, camAt, ShotDef, V3 } from "./story";

// ---------------- assets (no Kenney models: everything is built here) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const glowTex = () => ctex("softGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const poolTex = () => ctex("lampPool", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.6, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

// ---------------- materials ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru: number, rv: number, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => surf(surfRep(s, ru, rv), extra));

// ---------------- geometry helpers ----------------
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
  b.add(g, m, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
/** a wall quad facing +z (back wall) / +x (left wall) / -x (right wall) */
const wallZ = (x0: number, x1: number, y0: number, y1: number, z: number) => quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), (x1 - x0) / 2, (y1 - y0) / 2);
const wallX = (z0: number, z1: number, y0: number, y1: number, x: number, facing: 1 | -1) =>
  facing > 0 ? quad(V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1), (z1 - z0) / 2, (y1 - y0) / 2) : quad(V(x, y0, z0), V(x, y0, z1), V(x, y1, z1), V(x, y1, z0), (z1 - z0) / 2, (y1 - y0) / 2);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** an unlit picture plane (lettering / painted insides read in any light) on the NOINK layer */
const picture = (R: THREE.Object3D, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw = 0, tint = 0xe6e6e6) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: tint, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); R.add(m);
  return m;
};
const lathe = (pts: [number, number][], seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** a 3D loaf: rounded body + a domed top, optional plastic-bag tint */
const loaf = (b: Batch, x: number, y: number, z: number, len: number, crust: string, yaw = 0) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const body = new RoundedBoxGeometry(len, 0.1, 0.13, 2, 0.03).translate(0, 0.05, 0);
  const dome = new THREE.CylinderGeometry(0.075, 0.075, len * 0.96, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).scale(1, 0.7, 0.9).translate(0, 0.1, 0);
  b.add(body, col("loaf" + crust, crust), m); b.add(dome, col("loaf" + crust, crust), m);
};

// ---------------- the window views ----------------
const windowView = (key: string, kind: "dusk" | "dawn" | "day") => tex(key, 600, 500, (p) => {
  const g = p.g, gr = g.createLinearGradient(0, 0, 0, 500);
  const sky = kind === "dusk" ? ["#3a3a7a", "#c86a8a", "#f2a86a"] : kind === "dawn" ? ["#7ab0e0", "#f8d8a0", "#ffb860"] : ["#5a9ce0", "#a8d0f0", "#e0f0fa"];
  gr.addColorStop(0, sky[0]); gr.addColorStop(0.6, sky[1]); gr.addColorStop(1, sky[2]); g.fillStyle = gr; g.fillRect(0, 0, 600, 500);
  if (kind === "dawn") { g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(420, 330, 46, 0, 7); g.fill(); }
  if (kind === "dusk") for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(255,255,230,0.8)"; g.fillRect((i * 97) % 600, (i * 37) % 160, 3, 3); }
  // rooftops and a tree across the street
  const roofC = kind === "dusk" ? "#2a2440" : kind === "dawn" ? "#8a5a5a" : "#b8604a";
  for (let i = 0; i < 5; i++) { const x = -40 + i * 140, h = 330 + 30 * Math.sin(i * 2.1); g.fillStyle = kind === "dusk" ? "#3a3450" : "#d8c4a8"; g.fillRect(x, h, 130, 500 - h); g.fillStyle = roofC; g.beginPath(); g.moveTo(x - 10, h); g.lineTo(x + 65, h - 60); g.lineTo(x + 140, h); g.fill();
    g.fillStyle = kind === "dusk" ? "#ffd27a" : "#6a8ab8"; g.fillRect(x + 30, h + 40, 26, 30); g.fillRect(x + 76, h + 40, 26, 30); }
  g.fillStyle = kind === "dusk" ? "#243a2a" : "#4a8a4a"; g.beginPath(); g.arc(90, 300, 80, 0, 7); g.fill(); g.beginPath(); g.arc(150, 260, 60, 0, 7); g.fill();
});

// ---------------- K: the kitchen ----------------
type KitchenRig = { freezer: THREE.Group; fridge: THREE.Group; hall: THREE.Group; lid: THREE.Group; views: Record<string, THREE.Mesh>; fridgeGlow: THREE.Sprite; freezerGlow: THREE.Sprite; shaft: THREE.Mesh; motes: Motes; lampGlow: THREE.Sprite };
const buildKitchen = (R: THREE.Object3D): KitchenRig => {
  const b = new Batch(), shell = new Batch(), K = S.KIT, C = S.COUNTER, Fr = S.FR;
  // ---- floor, walls, ceiling ----
  b.add(floorQ(K.x0, K.x1, K.zb, K.zf, 0.0, (K.x1 - K.x0) / 1.2, (K.zf - K.zb) / 1.2), sm("brTiles", pavingRelief("brTile", ["#ece2cc", "#c9a27a", "#e6d8bc", "#b8875e"], { cols: 4, rows: 4 }), 1, 1));
  const wall = sm("brWall", plasterWall("brWallP", "#f2e2b8", { stripe: "#ead6a2", stripeW: 40 }), 1, 1);
  const wains = sm("brWains", woodPanel("brWainsP", "#7fa88a", { panels: 4 }), 1, 1);
  shell.add(wallZ(K.x0, K.x1, 0.9, K.h, K.zb), wall); shell.add(wallZ(K.x0, K.x1, 0, 0.9, K.zb), wains);
  shell.add(wallX(K.zb, K.zf, 0.9, K.h, K.x0, 1), wall); shell.add(wallX(K.zb, K.zf, 0, 0.9, K.x0, 1), wains);
  shell.add(wallX(K.zb, K.zf, 0.9, K.h, K.x1, -1), wall); shell.add(wallX(K.zb, K.zf, 0, 0.9, K.x1, -1), wains);
  const trim = col("brTrim", "#f6efe0");
  for (const [x0, x1] of [[K.x0, K.x1]]) { box(shell, x0, 0.88, K.zb, x1, 0.94, K.zb + 0.03, trim); box(shell, x0, 0, K.zb, x1, 0.1, K.zb + 0.02, trim); box(shell, x0, K.h - 0.1, K.zb, x1, K.h, K.zb + 0.05, trim); }
  for (const [x, s] of [[K.x0, 1], [K.x1, -1]] as const) { box(shell, x, 0.88, K.zb, x + s * 0.03, 0.94, K.zf, trim); box(shell, x, K.h - 0.1, K.zb, x + s * 0.05, K.h, K.zf, trim); }
  shell.build(R, false);
  const ceilM = sm("brCeil", planksRelief("brCeilP", ["#e8d8b8", "#dccaa6", "#efe2c6"], { rows: 10 }), 1, 1);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(K.x1 - K.x0, K.zf - K.zb).rotateX(Math.PI / 2), ceilM);
  ceil.position.set(0, K.h, (K.zb + K.zf) / 2); ceil.castShadow = false; ceil.receiveShadow = false; R.add(ceil);
  const beams = new Batch(), beamM = sm("brBeam", woodPanel("brBeamP", "#8a5a34", { panels: 1 }), 1, 1);
  for (let z = K.zb + 0.5; z < K.zf; z += 1.1) bevel(beams, K.x0, K.h - 0.16, z - 0.08, K.x1, K.h, z + 0.08, beamM, 0.02);
  beams.build(R, false);
  // the pendant lamp over the room (glow + a warm pool on the floor)
  const lb = new Batch();
  lb.add(new THREE.CylinderGeometry(0.006, 0.006, 0.7, 6).translate(-1.3, K.h - 0.35, -1.0), col("cord", "#2a2430"));
  lb.add(lathe([[0.02, 0], [0.24, -0.2], [0.26, -0.22], [0.02, -0.02]], 24).translate(-1.3, K.h - 0.68, -1.0), col("lampShade", "#2f6a5a"));
  lb.build(R, false);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.2) }));
  bulb.position.set(-1.3, K.h - 0.86, -1.0); bulb.layers.set(NOINK); R.add(bulb);
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.75, 0.4), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  lampGlow.position.set(-1.3, K.h - 0.86, -1.0); lampGlow.scale.setScalar(1.1); lampGlow.layers.set(NOINK); R.add(lampGlow);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: new THREE.Color(0.32, 0.22, 0.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.position.set(-1.3, 0.006, -1.0); pool.layers.set(NOINK); R.add(pool);

  // ---- the counter: base cabinets, stone top, backsplash, upper cabinets, spice shelf ----
  const cab = sm("brCab", woodPanel("brCabP", "#c98a52", { panels: 3 }), 1, 1), top = sm("brTop", marbleRelief("brTopP", "#e8e4dc", "#9a9a9a", "#7a8a9a", { tiles: 2 }), 1, 1), knob = col("knob", "#c9a24a");
  bevel(b, C.x0, 0.08, C.z0, C.x1, C.top - 0.04, C.z1, cab, 0.02);
  box(b, C.x0, 0, C.z0, C.x1, 0.08, C.z1 - 0.06, col("kick", "#5a3b2a"));
  bevel(b, C.x0 - 0.02, C.top - 0.04, C.z0, C.x1 + 0.02, C.top, C.z1 + 0.03, top, 0.012);
  const nDoor = 6, dw = (C.x1 - C.x0 - 0.08) / nDoor;
  for (let k = 0; k < nDoor; k++) {
    const x0 = C.x0 + 0.04 + k * dw;
    bevel(b, x0 + 0.01, 0.14, C.z1 - 0.005, x0 + dw - 0.01, C.top - 0.12, C.z1 + 0.02, cab, 0.012);
    bevel(b, x0 + 0.05, 0.2, C.z1 + 0.018, x0 + dw - 0.05, C.top - 0.18, C.z1 + 0.03, cab, 0.008);
    b.add(new THREE.SphereGeometry(0.018, 8, 6), knob, new THREE.Matrix4().makeTranslation(x0 + (k % 2 ? 0.06 : dw - 0.06), C.top - 0.24, C.z1 + 0.04));
  }
  b.add(wallZ(C.x0, C.x1, C.top, C.top + 0.6, K.zb + 0.006), sm("brSplash", pavingRelief("brSplashT", ["#7fb2d8", "#8cc0e0", "#6fa4cc", "#9ccbe6"], { cols: 8, rows: 6 }), 1, 1));
  bevel(b, C.x0, 1.6, K.zb, -2.35, 2.35, K.zb + 0.36, cab, 0.02);
  for (const x of [-3.0, -2.62]) b.add(new THREE.SphereGeometry(0.018, 8, 6), knob, new THREE.Matrix4().makeTranslation(x, 1.68, K.zb + 0.38));
  // spice shelf + jars right of the window, a wall clock above the fridge
  bevel(b, -1.05, 1.98, K.zb, -0.1, 2.02, K.zb + 0.16, cab, 0.01);
  ["#d8423a", "#e8b84a", "#6ab04a", "#8a5a34", "#f2f2f2", "#c86a2a"].forEach((c, i) => {
    const x = -0.98 + i * 0.15;
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 10).translate(x, 2.08, K.zb + 0.08), col("jar" + c, c));
    b.add(new THREE.CylinderGeometry(0.037, 0.037, 0.025, 10).translate(x, 2.15, K.zb + 0.08), col("jarLid", "#3a3d4a"));
  });
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 28).rotateX(Math.PI / 2).translate((Fr.x0 + Fr.x1) / 2, 2.28, K.zb + 0.03), col("clockRim", "#2f3446"));
  picture(R, "brClock", 256, 256, (p) => { p.ell(128, 128, 116, 116, "#fbf6ea", 0); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; p.stroke([[128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a)], [128 + 108 * Math.cos(a), 128 + 108 * Math.sin(a)]], 6); } p.stroke([[128, 128], [128, 60]], 8); p.stroke([[128, 128], [180, 150]], 6); }, [(Fr.x0 + Fr.x1) / 2, 2.28, K.zb + 0.055], 0.3, 0.3);
  // the window (three views: dusk / dawn / day), its frame and sill, curtains
  const W = S.WINDOW, views: Record<string, THREE.Mesh> = {};
  for (const k of ["dusk", "dawn", "day"] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W.w, W.h), new THREE.MeshBasicMaterial({ map: windowView("brWin" + k, k), color: 0xe8e8e8 }));
    m.position.set(W.x, W.y, K.zb + 0.012); m.layers.set(NOINK); m.visible = false; R.add(m); views[k] = m;
  }
  const frame = col("winFrame", "#f6f1e4");
  bevel(b, W.x - W.w / 2 - 0.07, W.y - W.h / 2 - 0.07, K.zb, W.x + W.w / 2 + 0.07, W.y - W.h / 2, K.zb + 0.14, frame, 0.012);
  bevel(b, W.x - W.w / 2 - 0.07, W.y + W.h / 2, K.zb, W.x + W.w / 2 + 0.07, W.y + W.h / 2 + 0.07, K.zb + 0.07, frame, 0.012);
  for (const s of [-1, 1]) bevel(b, W.x + s * (W.w / 2 + 0.035) - 0.035, W.y - W.h / 2, K.zb, W.x + s * (W.w / 2 + 0.035) + 0.035, W.y + W.h / 2, K.zb + 0.07, frame, 0.012);
  box(b, W.x - 0.02, W.y - W.h / 2, K.zb, W.x + 0.02, W.y + W.h / 2, K.zb + 0.04, frame); box(b, W.x - W.w / 2, W.y - 0.02, K.zb, W.x + W.w / 2, W.y + 0.02, K.zb + 0.04, frame);
  const curtain = col("curtain", "#d8573a");
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.045, 0.06, 1.15, 10).translate(W.x + s * (W.w / 2 + 0.12 + k * 0.07), W.y + 0.02, K.zb + 0.16 + (k % 2) * 0.03), curtain);
  bevel(b, W.x - W.w / 2 - 0.45, W.y + W.h / 2 + 0.12, K.zb + 0.08, W.x + W.w / 2 + 0.45, W.y + W.h / 2 + 0.15, K.zb + 0.2, col("rod", "#8a5a34"), 0.01);
  // a light shaft from the window down onto the counter and floor (visible in the morning), with dust motes
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.4), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(0.55, 0.38, 0.18), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  shaft.position.set(W.x + 0.35, 1.1, -1.9); shaft.rotation.set(-0.45, 0.25, 0.35); shaft.layers.set(NOINK); shaft.visible = false; R.add(shaft);
  const motes = new Motes(R, [[W.x - 0.4, W.x + 1.0, 0.6, 2.0, -2.4, -1.4]], 60, new THREE.Color(1.0, 0.82, 0.55), 0.02);
  // ---- on the counter: toaster, bread box (lid hinged), kettle, fruit bowl, knife block, plant, jars, mugs ----
  const T = S.TOASTER, chrome = col("toasterRed", "#d8423a"), dark = col("slot", "#2a2026");
  bevel(b, T[0] - 0.17, T[1], T[2] - 0.1, T[0] + 0.17, T[1] + 0.21, T[2] + 0.1, chrome, 0.05);
  for (const dz of [-0.04, 0.04]) box(b, T[0] - 0.12, T[1] + 0.205, T[2] + dz - 0.012, T[0] + 0.12, T[1] + 0.215, T[2] + dz + 0.012, dark);
  bevel(b, T[0] + 0.17, T[1] + 0.12, T[2] - 0.02, T[0] + 0.2, T[1] + 0.15, T[2] + 0.02, col("lever", "#2f3446"), 0.008);
  const BB = S.BREADBOX, bbM = col("breadBox", "#3f7ab0");
  bevel(b, BB[0] - 0.24, BB[1], BB[2] - 0.15, BB[0] + 0.24, BB[1] + 0.16, BB[2] + 0.15, bbM, 0.03);
  const lid = new THREE.Group(), lb2 = new Batch();
  lb2.add(new THREE.CylinderGeometry(0.15, 0.15, 0.48, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).scale(1, 0.7, 1).translate(0, 0, 0.15), bbM);
  lb2.build(lid); lid.position.set(BB[0], BB[1] + 0.16, BB[2] - 0.15); lid.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; }); R.add(lid);
  b.add(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 16).translate(-2.7, C.top + 0.12, C.z0 + 0.25), col("kettle", "#e8e8ec"));
  b.add(new THREE.TorusGeometry(0.07, 0.014, 6, 12, Math.PI).translate(-2.7, C.top + 0.27, C.z0 + 0.25), col("kettleH", "#2f3446"));
  b.add(lathe([[0.0, 0], [0.16, 0.02], [0.2, 0.1], [0.0, 0.1]]).translate(-3.15, C.top, C.z0 + 0.3), col("bowl", "#f2f2f2"));
  [["#f2d24a", 0], ["#d8423a", 1], ["#6ab04a", 2], ["#f08a2c", 3]].forEach(([c, i]) => b.add(new THREE.SphereGeometry(0.05, 10, 8), col("fruit" + c, c as string), new THREE.Matrix4().makeTranslation(-3.15 + 0.07 * Math.cos((i as number) * 1.6), C.top + 0.12, C.z0 + 0.3 + 0.07 * Math.sin((i as number) * 1.6))));
  bevel(b, -0.28, C.top, C.z0 + 0.1, -0.16, C.top + 0.22, C.z0 + 0.24, col("knifeBlock", "#6a4128"), 0.02);
  for (let k = 0; k < 3; k++) box(b, -0.25 + k * 0.035, C.top + 0.22, C.z0 + 0.14, -0.24 + k * 0.035, C.top + 0.3, C.z0 + 0.2, col("knifeH", "#2a2430"));
  b.add(lathe([[0.0, 0], [0.09, 0], [0.11, 0.16], [0.0, 0.16]]).translate(-3.4 + 0.15, C.top, C.z0 + 0.22), col("pot", "#c8623a"));
  for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(0.07, 8, 6).scale(1, 0.6, 1), col("leaf", "#4a9142"), new THREE.Matrix4().makeTranslation(-3.25 + 0.06 * Math.cos(k), C.top + 0.22 + 0.04 * (k % 3), C.z0 + 0.22 + 0.06 * Math.sin(k)));
  [["#2f6fd0", -2.25], ["#f2c14a", -2.12]].forEach(([c, x]) => { b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 12).translate(x as number, C.top + 0.05, C.z0 + 0.48), col("mug" + c, c as string)); });
  // crumbs on the counter top near the bread board (real little pieces)
  for (let i = 0; i < 40; i++) b.add(new THREE.DodecahedronGeometry(0.006 + 0.006 * hh(i, 1)), col(i % 3 ? "crumb" : "crumbD", i % 3 ? "#e2c48a" : "#a8763e"), new THREE.Matrix4().makeTranslation(S.BOARD[0] - 0.4 + 0.8 * hh(i, 2), C.top + 0.005, C.z1 - 0.06 - 0.25 * hh(i, 3)));

  // ---- the fridge-freezer ----
  const white = sm("brFridge", metalPlate("brFridgeP", "#eef2f4"), 1, 1), steel = col("fridgeIn", "#dce8ee");
  bevel(b, Fr.x0, 0.0, Fr.z0, Fr.x1, Fr.h, Fr.z0 + 0.08, white, 0.03);                               // back
  for (const x of [Fr.x0, Fr.x1 - 0.05]) bevel(b, x, 0.0, Fr.z0, x + 0.05, Fr.h, Fr.z1, white, 0.02); // sides
  bevel(b, Fr.x0, Fr.h - 0.05, Fr.z0, Fr.x1, Fr.h, Fr.z1, white, 0.02);                              // top
  bevel(b, Fr.x0, 0.0, Fr.z0, Fr.x1, 0.12, Fr.z1, white, 0.02);                                      // base
  bevel(b, Fr.mid - 0.02, 0.0, Fr.z0, Fr.mid + 0.02, Fr.h, Fr.z1, white, 0.01);                       // divider
  const inner = (x0: number, x1: number, key: string, draw: (p: Pen) => void) => picture(R, key, 520, 900, draw, [(x0 + x1) / 2, (0.12 + Fr.h - 0.05) / 2, Fr.z0 + 0.085], x1 - x0 - 0.02, Fr.h - 0.18);
  inner(Fr.x0 + 0.05, Fr.mid - 0.02, "brFreezerIn", freezerInside);
  inner(Fr.mid + 0.02, Fr.x1 - 0.05, "brFridgeIn", fridgeInside);
  const glass = new THREE.MeshLambertMaterial({ color: "#d8f0fa", transparent: true, opacity: 0.45, depthWrite: false });
  for (const [x0, x1] of [[Fr.x0 + 0.05, Fr.mid - 0.02], [Fr.mid + 0.02, Fr.x1 - 0.05]]) for (const y of S.SHELVES) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.012, Fr.z1 - Fr.z0 - 0.12), glass); g.position.set((x0 + x1) / 2, y, (Fr.z0 + Fr.z1) / 2 - 0.02); g.layers.set(NOINK); R.add(g);
    box(b, x0, y - 0.01, Fr.z1 - 0.06, x1, y + 0.015, Fr.z1 - 0.04, steel);
  }
  // doors: each a group hinged on its outer edge; the outer face (metal), a handle, the inner liner with door bins
  const door = (sx: 1 | -1, w: number) => {
    const g = new THREE.Group(), db = new Batch(), x0 = sx > 0 ? 0 : -w, x1 = sx > 0 ? w : 0;
    bevel(db, x0, 0.02, -0.07, x1, Fr.h - 0.02, 0, white, 0.03);
    bevel(db, x0 + 0.03, 0.1, -0.12, x1 - 0.03, Fr.h - 0.1, -0.07, col("liner", "#e4eef4"), 0.02);
    for (const y of [0.5, 0.95, 1.4]) bevel(db, x0 + 0.04, y, -0.2, x1 - 0.04, y + 0.12, -0.1, col("bin", "#bfe0f2"), 0.01);
    // bottles in the fridge door bins, ice-cream tubs in the freezer's
    for (let k = 0; k < 3; k++) {
      const bx2 = x0 + 0.1 + k * (w - 0.2) / 2;
      if (sx < 0) db.add(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10).translate(bx2, 1.07, -0.16), col("bottle" + k, ["#6ab04a", "#d8423a", "#f2c14a"][k]));
      else db.add(new THREE.CylinderGeometry(0.06, 0.055, 0.1, 12).translate(bx2, 1.0, -0.15), col("tub" + k, ["#f2a8c0", "#8a5a34", "#f6efe0"][k]));
    }
    const hx = sx > 0 ? x1 - 0.06 : x0 + 0.06;
    bevel(db, hx - 0.018, 0.7, 0.0, hx + 0.018, 1.45, 0.05, col("handle", "#9aa3ae"), 0.012);
    db.build(g);
    g.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
    R.add(g);
    return g;
  };
  const freezer = door(1, Fr.mid - Fr.x0); freezer.position.set(Fr.x0, 0, Fr.z1);
  const fridge = door(-1, Fr.x1 - Fr.mid); fridge.position.set(Fr.x1, 0, Fr.z1);
  // magnets on the fridge door fronts
  const fridgeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(0.7, 0.85, 1.0), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  fridgeGlow.position.set(S.FRIDGE_IN[0], 1.5, Fr.z1 - 0.2); fridgeGlow.scale.setScalar(1.2); fridgeGlow.layers.set(NOINK); R.add(fridgeGlow);
  const freezerGlow = fridgeGlow.clone(); freezerGlow.material = (fridgeGlow.material as THREE.SpriteMaterial).clone(); freezerGlow.position.set(S.FREEZER_IN[0], 1.5, Fr.z1 - 0.2); R.add(freezerGlow);
  // a nail for the calendar
  b.add(new THREE.SphereGeometry(0.012, 6, 4), col("nail", "#5a5a5a"), new THREE.Matrix4().makeTranslation(S.CAL[0], S.CAL[1] + 0.2, S.CAL[2]));

  // ---- the hallway door (right part of the back wall), hinged on its right edge ----
  const D = S.DOOR, dfr = col("doorFrame", "#f6efe0");
  bevel(b, D.x0 - 0.08, 0, K.zb, D.x0, D.h + 0.08, K.zb + 0.08, dfr, 0.01); bevel(b, D.x1, 0, K.zb, D.x1 + 0.08, D.h + 0.08, K.zb + 0.08, dfr, 0.01);
  bevel(b, D.x0 - 0.08, D.h, K.zb, D.x1 + 0.08, D.h + 0.08, K.zb + 0.08, dfr, 0.01);
  picture(R, "brHall", 300, 600, (p) => {
    const g = p.g, gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "#5a4a6a"); gr.addColorStop(1, "#3a3044"); g.fillStyle = gr; g.fillRect(0, 0, 300, 600);
    g.fillStyle = "#7a5a3a"; g.fillRect(0, 470, 300, 130);
    p.stroke([[60, 120], [60, 300]], 8, "#2a2430"); for (const y of [140, 200]) p.ell(60, y, 16, 10, "#c9a24a", 4);
    p.poly([[40, 150], [90, 150], [100, 330], [30, 330]], "#2f6a8a", 6);
    g.fillStyle = "rgba(255,230,180,0.25)"; g.fillRect(180, 60, 90, 160);
  }, [(D.x0 + D.x1) / 2, D.h / 2, K.zb + 0.005], D.x1 - D.x0, D.h);
  const hall = new THREE.Group(), hb = new Batch(), dw2 = D.x1 - D.x0;
  const doorM = sm("brDoor", woodPanel("brDoorP", "#b8823a", { panels: 2 }), 1, 1);
  bevel(hb, -dw2, 0.01, 0, 0, D.h - 0.01, 0.045, doorM, 0.015);
  for (const y of [0.25, 1.15]) bevel(hb, -dw2 + 0.12, y, 0.04, -0.12, y + 0.75, 0.06, doorM, 0.01);
  hb.add(new THREE.SphereGeometry(0.035, 10, 8), col("doorKnob", "#d8b04a"), new THREE.Matrix4().makeTranslation(-dw2 + 0.08, 1.0, 0.08));
  hb.build(hall); hall.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
  hall.position.set(D.x1, 0, K.zb + 0.02); R.add(hall);
  // coat hooks with a jacket on the right wall, a framed picture on the left wall
  bevel(b, K.x1 - 0.04, 1.6, -1.4, K.x1, 1.68, -0.4, col("hookBoard", "#8a5a34"), 0.01);
  for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6).rotateZ(Math.PI / 2).translate(K.x1 - 0.06, 1.64, -1.2 + k * 0.35), col("hook", "#c9a24a"));
  bevel(b, K.x1 - 0.18, 0.95, -1.05, K.x1 - 0.06, 1.62, -0.75, col("jacket", "#2f4a7a"), 0.05);
  bevel(b, K.x0, 1.35, -1.6, K.x0 + 0.04, 2.05, -0.7, col("picFrame", "#2f3446"), 0.01);
  picture(R, "brPic", 400, 300, (p) => { const g = p.g; g.fillStyle = "#8ac0e0"; g.fillRect(0, 0, 400, 300); g.fillStyle = "#4a9142"; g.beginPath(); g.moveTo(0, 300); g.quadraticCurveTo(200, 120, 400, 260); g.lineTo(400, 300); g.fill(); g.fillStyle = "#f2c14a"; g.beginPath(); g.arc(300, 80, 30, 0, 7); g.fill(); }, [K.x0 + 0.045, 1.7, -1.15], 0.8, 0.6, Math.PI / 2);

  // ---- the floor: a rug, sneakers, a bin, a cat bowl, a shopping tote, crumbs ----
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1).rotateX(-Math.PI / 2), lam("brRug", () => ({ map: tex("brRugT", 512, 256, (p) => {
    const g = p.g; g.fillStyle = "#c8573a"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#f2d8a8"; g.fillRect(16, 16, 480, 224); g.fillStyle = "#2f6a8a"; g.fillRect(36, 36, 440, 184);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#f2c14a" : "#c8573a"; g.beginPath(); g.moveTo(70 + i * 46, 128); g.lineTo(92 + i * 46, 80); g.lineTo(114 + i * 46, 128); g.lineTo(92 + i * 46, 176); g.fill(); }
  }) })));
  rug.position.set(-1.3, 0.004, -1.15); rug.receiveShadow = true; R.add(rug);
  const shoe = (x: number, z: number, yaw: number, c: string) => {
    const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
    b.add(new RoundedBoxGeometry(0.11, 0.07, 0.28, 2, 0.03).translate(0, 0.035, 0), col("shoe" + c, c), m);
    b.add(new RoundedBoxGeometry(0.115, 0.02, 0.29, 2, 0.008).translate(0, 0.01, 0), col("sole", "#f4f1ea"), m);
  };
  shoe(3.05, -1.0, 0.3, "#2f6fd0"); shoe(3.25, -0.95, 0.1, "#2f6fd0");
  b.add(new THREE.CylinderGeometry(0.17, 0.15, 0.48, 16).translate(-3.3, 0.24, -0.4), col("bin", "#3a5a4a"));
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 16).translate(1.95, 0.025, -0.55), col("catBowl", "#d8423a"));
  bevel(b, -2.75, 0, -1.45, -2.4, 0.38, -1.25, col("tote", "#e8d8b0"), 0.04);
  b.add(new THREE.TorusGeometry(0.1, 0.012, 6, 12, Math.PI).translate(-2.575, 0.38, -1.35), col("toteH", "#8a5a34"));
  for (let i = 0; i < 60; i++) b.add(new THREE.DodecahedronGeometry(0.007 + 0.008 * hh(i, 4)), col(i % 3 ? "crumb" : "crumbD", i % 3 ? "#e2c48a" : "#a8763e"), new THREE.Matrix4().makeTranslation(-2.2 + 4.6 * hh(i, 5), 0.006, -1.9 + 2.6 * hh(i, 6)));
  b.build(R);
  const views2 = views;
  return { freezer, fridge, hall, lid, views: views2, fridgeGlow, freezerGlow, shaft, motes, lampGlow };
};

// ---------------- S: the corner shop ----------------
type ShopRig = { grab: THREE.Group };
const buildShop = (R: THREE.Object3D): ShopRig => {
  const b = new Batch(), shell = new Batch(), X = S.SHOP.x, Sh = S.SHELF;
  b.add(floorQ(X - 8, X + 8, -4, 6, 0, 16 / 1.4, 10 / 1.4), sm("shFloor", pavingRelief("shTile", ["#f2f2ee", "#e4e4de", "#d8dce0"], { cols: 3, rows: 3 }), 1, 1));
  shell.add(wallZ(X - 8, X + 8, 0, 3.2, -3.0), sm("shWall", plasterWall("shWallP", "#e8f0e0", { stripe: "#dce8d4", stripeW: 60 }), 1, 1));
  shell.build(R, false);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(16, 10).rotateX(Math.PI / 2), col("shCeil", "#f4f4f0")); ceil.position.set(X, 3.2, 1); ceil.castShadow = false; R.add(ceil);
  // fluorescent panels (emissive) with glow
  for (const x of [X - 3, X, X + 3]) for (const z of [-1.6, 0.6]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.8, 1.7) })); m.position.set(x, 3.17, z); m.layers.set(NOINK); R.add(m);
  }
  // the shelf unit: uprights, back panel, four tiers with price strips, loaves on every tier
  const metal = col("shelfMetal", "#e8eaec"), strip = col("priceStrip", "#f2c14a");
  bevel(b, Sh.x0, 0, Sh.z - Sh.d / 2 - 0.05, Sh.x1, 2.05, Sh.z - Sh.d / 2, col("shelfBack", "#c8d0d8"), 0.01);
  for (let x = Sh.x0; x <= Sh.x1 + 0.01; x += (Sh.x1 - Sh.x0) / 4) bevel(b, x - 0.03, 0, Sh.z - Sh.d / 2, x + 0.03, 2.05, Sh.z + Sh.d / 2, metal, 0.01);
  const crusts = ["#d99a4a", "#c98a3a", "#e8b86a", "#a8602a", "#d8b48a"];
  for (const ty of Sh.tiers) {
    bevel(b, Sh.x0, ty - 0.03, Sh.z - Sh.d / 2, Sh.x1, ty, Sh.z + Sh.d / 2, metal, 0.01);
    box(b, Sh.x0, ty - 0.06, Sh.z + Sh.d / 2, Sh.x1, ty, Sh.z + Sh.d / 2 + 0.01, strip);
    for (let x = Sh.x0 + 0.2; x < Sh.x1 - 0.15; x += 0.36) {
      if (Math.abs(x - S.GRAB[0]) < 0.12 && Math.abs(ty - S.GRAB[1]) < 0.05) continue;
      const i = Math.round(x * 10 + ty * 7);
      loaf(b, x, ty, Sh.z - 0.05 + 0.08 * hh(i, 1), 0.3, crusts[i % 5], 0.05 * (hh(i, 2) - 0.5));
      // the bag's label (blue CLOUD / yellow SOFTY / red / green brands)
      box(b, x - 0.06, ty + 0.05, Sh.z + 0.02 + 0.08 * hh(i, 1) - 0.05, x + 0.06, ty + 0.1, Sh.z + 0.03 + 0.08 * hh(i, 1) - 0.05, col("label" + (i % 4), ["#4a8ee0", "#ffd34a", "#d8423a", "#6ab04a"][i % 4]));
    }
  }
  // the CLOUD loaf he takes
  const grab = new THREE.Group(), gb = new Batch();
  loaf(gb, 0, 0, 0, 0.3, "#d99a4a");
  box(gb, -0.06, 0.05, 0.065, 0.06, 0.1, 0.075, col("label0", "#4a8ee0"));
  gb.build(grab); grab.position.set(S.GRAB[0], S.GRAB[1], Sh.z - 0.05); grab.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; }); R.add(grab);
  // the FRESH BREAD sign hanging over the aisle on two wires
  picture(R, "shSign", 640, 240, breadSign, [X, 2.55, Sh.z + 0.1], 1.6, 0.6);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.005, 0.005, 0.4, 4).translate(X + s * 0.7, 3.0, Sh.z + 0.1), col("wire", "#3a3d4a"));
  // a cross aisle of cereal boxes on the left, a basket and a wet-floor sign on the floor
  for (const ty of [0.25, 0.7, 1.15, 1.6]) {
    bevel(b, X - 4.6, ty - 0.03, -1.4, X - 4.1, ty, 1.6, metal, 0.01);
    for (let z = -1.2; z < 1.5; z += 0.22) bevel(b, X - 4.5, ty, z - 0.08, X - 4.2, ty + 0.3, z + 0.08, col("cereal" + Math.round(z * 10 + ty * 3) % 4, ["#f2a83a", "#d8423a", "#2f6fd0", "#6ab04a"][Math.abs(Math.round(z * 10 + ty * 3)) % 4]), 0.01);
  }
  const red = col("basket", "#d8423a");
  bevel(b, X + 1.35, 0, -0.95, X + 1.8, 0.24, -0.65, red, 0.03);
  b.add(new THREE.TorusGeometry(0.2, 0.012, 6, 14, Math.PI).translate(X + 1.575, 0.24, -0.8), red);
  const yel = col("wetSign", "#f2c14a");
  for (const s of [-1, 1]) { const m = new THREE.Matrix4().makeRotationX(s * 0.2).setPosition(X - 1.7, 0.32, -0.6 + s * 0.06); b.add(new THREE.BoxGeometry(0.3, 0.64, 0.015), yel, m); }
  for (let i = 0; i < 30; i++) b.add(new THREE.BoxGeometry(0.03, 0.002, 0.02), col("receipt", "#f4f4f0"), new THREE.Matrix4().makeRotationY(hh(i, 1) * 3).setPosition(X - 2 + 4 * hh(i, 2), 0.002, -1.6 + 3 * hh(i, 3)));
  b.build(R);
  return { grab };
};

// ---------------- C: the giant slice ----------------
type CutRig = { frost: THREE.Mesh };
const buildCut = (R: THREE.Object3D): CutRig => {
  const b = new Batch(), X = S.CUTX, C = S.CUT;
  // the huge cutting board (the floor), the huge wall tiles behind
  b.add(floorQ(X - 12, X + 12, -8, 10, 0.0, 24 / 3, 18 / 3), sm("cbBoard", planksRelief("cbBoardP", ["#c9945a", "#b8823a", "#d8a46a"], { rows: 6 }), 1, 1));
  bevel(b, X - 12, -0.3, -8, X + 12, 0.0, 10, col("cbEdge", "#8a5a34"), 0.05);
  const tiles = sm("cbTiles", pavingRelief("cbTileP", ["#7fb2d8", "#8cc0e0", "#6fa4cc"], { cols: 2, rows: 2 }), 1, 1);
  const sh = new Batch(); sh.add(wallZ(X - 14, X + 14, 0, 14, -7), tiles); sh.build(R, false);
  // the giant slice: an extruded slice outline (crust sides), the cutaway card goes on its face (cast.ts)
  const w = 2.04, h = 2.7, cy = C.c[1] - 0.12, shp = new THREE.Shape();
  const hw = w / 2, sh2 = cy + h / 2 - 0.34 * h;
  shp.moveTo(-hw * 0.86, cy - h / 2); shp.lineTo(hw * 0.86, cy - h / 2); shp.lineTo(hw * 0.9, sh2 - 0.2 * h);
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI; shp.lineTo(hw * Math.cos(a), sh2 + 0.34 * h * Math.sin(a) + 0.05 * h * Math.sin(2 * a)); }
  shp.lineTo(-hw * 0.9, sh2 - 0.2 * h); shp.closePath();
  const ex = new THREE.ExtrudeGeometry(shp, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 6 });
  ex.translate(X, 0, C.c[2] - 0.4);
  b.add(ex, col("cbCrust", "#b8743a"));
  // crumbs as big as stones on the board round its foot
  for (let i = 0; i < 70; i++) {
    const r = 0.03 + 0.07 * hh(i, 1), x = X - 3.5 + 7 * hh(i, 2), z = -0.6 + 3.6 * hh(i, 3);
    if (Math.abs(x - X) < 1.2 && z < 0.4) continue;
    b.add(new THREE.DodecahedronGeometry(r).scale(1, 0.7, 1), col(i % 3 ? "bigCrumb" : "bigCrumbD", i % 3 ? "#e8cc94" : "#b8803e"), new THREE.Matrix4().makeRotationY(hh(i, 4) * 3).setPosition(x, r * 0.5, z));
  }
  // a giant toaster and a butter dish behind (far layer)
  bevel(b, X - 5.4, 0, -4.6, X - 2.6, 2.6, -3.0, col("cbToaster", "#d8423a"), 0.35);
  for (const dz of [-0.4, 0.4]) box(b, X - 5.0, 2.58, -3.8 + dz - 0.12, X - 3.0, 2.62, -3.8 + dz + 0.12, col("slot", "#2a2026"));
  bevel(b, X + 2.6, 0, -4.4, X + 5.0, 0.6, -3.0, col("cbDish", "#f2f2f2"), 0.12);
  bevel(b, X + 2.9, 0.6, -4.2, X + 4.6, 1.2, -3.2, col("cbButter", "#f6e08a"), 0.08);
  b.build(R);
  // frost over the board and the slice for the freezer shot
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(16, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ctex("cbFrost", 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(240,250,255,${(0.35 + 0.5 * hh(i, 1)).toFixed(2)})`; g.beginPath(); g.arc(hh(i, 2) * 512, hh(i, 3) * 512, 1 + 4 * hh(i, 4), 0, 7); g.fill(); }
  }), transparent: true, depthWrite: false }));
  frost.position.set(X, 0.01, 1); frost.layers.set(NOINK); frost.visible = false; R.add(frost);
  return { frost };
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
  private k: KitchenRig; private s: ShopRig; private c: CutRig;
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
    const maps = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.3, d = 520 + (i % 3) * 70;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.05, 1.05, 1.08), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 60 + (i % 4) * 30, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.k = buildKitchen(R);
    this.s = buildShop(R);
    this.c = buildCut(R);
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

    // ---- the kitchen's moving parts ----
    const kr = this.k, fo = S.freezerOpen(id, f), ro = S.fridgeOpen(id, f);
    kr.freezer.rotation.y = -S.FR_OPEN * fo; kr.fridge.rotation.y = S.FR_OPEN * ro;
    (kr.freezerGlow.material as THREE.SpriteMaterial).opacity = 0.7 * fo; kr.freezerGlow.visible = fo > 0.02;
    (kr.fridgeGlow.material as THREE.SpriteMaterial).opacity = 0.7 * ro; kr.fridgeGlow.visible = ro > 0.02;
    kr.hall.rotation.y = S.doorAngle(id, f);
    const kc = id === 4 && f >= S.KC0 - 4 && f < S.KC1 + 4 ? Math.sin(Math.PI * S.clamp01((f - S.KC0 + 4) / (S.KC1 - S.KC0 + 8))) : 0;
    kr.lid.rotation.x = -1.2 * Math.min(1, kc * 1.6);
    const view = id === 1 || id === 9 ? "dusk" : id === 2 ? "dawn" : "day";
    for (const k in kr.views) kr.views[k].visible = k === view;
    kr.shaft.visible = id === 2; kr.motes.pts.visible = id === 2 || id === 4; kr.motes.update(f);
    kr.lampGlow.visible = id === 1 || id === 9;
    // ---- the shop: the CLOUD loaf leaves the shelf when he takes it ----
    this.s.grab.visible = !(id === 3 && f >= S.TAKE);
    // ---- the cutaway: frost for the freezer ----
    this.c.frost.visible = id === 7;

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
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.face) e2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.rot ?? 0);
      else if (p.fixed !== undefined) e2.mesh.rotation.set(0, p.fixed, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    void t;
    return focus;
  }
}
export type { V3 };
