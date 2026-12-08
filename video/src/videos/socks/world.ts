// "Why Winter Mornings Feel So Cold" as one three.js scene: the shared bedroom (one continuous space: two beds, the
// window with the snowy roofs outside, the heater under it, nightstands, the dresser with the sock drawer, the laundry
// basket, posters, rug) and, far off the map, the sunny street for the car-window analogy. Every surface near a lens is a
// Look v2 painter with relief (shared/surface.ts); furniture is bevelled geometry; walls carry skirting, a dado rail and
// a wainscot. update(id, f, camera) poses everything for shot id at frame f.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad, prop, house } from "./build";
import { ctex, cloudHD, grassHD } from "./paint";
import { planksRelief, plasterWall, quiltRelief, rugRelief, woodPanel, asphaltRelief, pavingRelief, metalPlate, brickRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { Quilt, Bump, dropAt } from "../../shared/cloth";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { wallSign } from "./ftoon";
import { windowView, frost, icicles, nightsSign, socksLabel, sleepPoster, boltPoster } from "./stoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3 } from "./story";

// ---------------- assets (no Kenney models needed: plants and trees are the cartoon vegetation in build.ts) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const glowTex = () => ctex("softGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** the window's light on the floor: a soft-edged skewed pane with the cross bars, white (tinted by the material) */
const poolTex = () => ctex("winPool", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  g.filter = "blur(14px)";
  g.fillStyle = "rgba(255,255,255,1)";
  g.beginPath(); g.moveTo(170, 40); g.lineTo(342, 40); g.lineTo(470, 470); g.lineTo(42, 470); g.closePath(); g.fill();
  g.fillStyle = "rgba(0,0,0,1)"; g.globalCompositeOperation = "destination-out";
  g.fillRect(240, 30, 30, 460); g.beginPath(); g.moveTo(110, 230); g.lineTo(402, 230); g.lineTo(410, 256); g.lineTo(100, 256); g.fill();
  g.globalCompositeOperation = "source-over"; g.filter = "none";
});

// ---------------- materials ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru: number, rv: number, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => surf(surfRep(s, ru, rv), extra));
const FLOOR = () => planksRelief("socksFloor", ["#b07a4a", "#a26c40", "#bf8a56", "#966236", "#ab7444"]);
const WALL = () => plasterWall("socksWall", "#a8bedc", { stripe: "#9ab2d4", stripeW: 64, motif: "#c4d4ea" });
const WAINS = () => woodPanel("socksWains", "#c9a27a", { panels: 3 });
const FURN = () => woodPanel("socksFurn", "#a8724a", { panels: 4 });
const BEDW = () => woodPanel("socksBedWood", "#7a4f30", { panels: 4 });
const RUG = () => rugRelief("socksRug", "#b8423a", "#2f4a7a", "#f2d48a");
export const QUILTS = {
  hero: () => quiltRelief("quiltHero", ["#e8a23a", "#d8423a", "#5a8fd0", "#f2e2c4"]),
  mate: () => quiltRelief("quiltMate", ["#3f6aa8", "#f2e2c4", "#6ab04c"]),
  q1: () => quiltRelief("quiltQ1", ["#6ab04c", "#f2e2c4", "#2f8a6a"]),
  q2: () => quiltRelief("quiltQ2", ["#c25a7a", "#f6d6a0", "#7a5aa8"]),
  q3: () => quiltRelief("quiltQ3", ["#e0c040", "#3f8a8a", "#f4eadc"]),
};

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
// ---------------- the bedroom ----------------
export type Sets = {
  heroQ: { g: THREE.Group; q: Quilt }; mateQ: { g: THREE.Group; q: Quilt }; pile: { g: THREE.Group; q: Quilt }[]; drawer: THREE.Group; grille: THREE.MeshBasicMaterial; heatGlow: THREE.Sprite;
  winView: THREE.MeshBasicMaterial; winMaps: THREE.Texture[]; frost: THREE.Mesh; frostMaps: THREE.Texture[]; ice: THREE.Mesh[];
  nights: THREE.Mesh; nightMaps: THREE.Texture[]; lampShade: THREE.MeshBasicMaterial; lampGlow: THREE.Sprite; pool: THREE.Mesh;
  car: THREE.Group; glass: THREE.Mesh;
};
const buildRoom = (R: THREE.Object3D) => {
  const walls = new Batch(), b = new Batch(), soft = new Batch();
  const { x0, x1, z0, z1, h } = S.ROOM;
  // floor, ceiling (casts no shadow), walls with a wainscot, dado rail, skirting and cornice
  b.add(floorQ(x0, x1, z0, z1, 0.0, (x1 - x0) / 2, (z1 - z0) / 2), sm("floorM", FLOOR(), 1, 1));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.4, z1 - z0 + 0.4).rotateX(Math.PI / 2), col("ceiling", "#e8e2d6"));
  ceil.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); ceil.castShadow = false; ceil.receiveShadow = false; R.add(ceil);
  const wallM = sm("wallM", WALL(), 1, 1), wainM = sm("wainM", WAINS(), 1, 1);
  const WT = 0.9; // wainscot top
  /** a wall strip from (ax, az) to (bx, bz), facing into the room, y from ya to yb, uv tiled every 2 m */
  const strip = (ax: number, az: number, bx: number, bz: number, ya: number, yb: number, m: THREE.Material) => {
    const L = Math.hypot(bx - ax, bz - az);
    walls.add(quad(V(ax, ya, az), V(bx, ya, bz), V(bx, yb, bz), V(ax, yb, az), L / 2, (yb - ya) / 2), m);
  };
  const { w: ww, y0: wy0, y1: wy1 } = S.WIN, wl = -ww / 2, wr = ww / 2;
  // back wall (z0) with the window hole
  for (const [ya, yb, m] of [[0, WT, wainM], [WT, h, wallM]] as const) {
    strip(x0, z0, wl, z0, ya, yb, m); strip(wr, z0, x1, z0, ya, yb, m);
    if (yb <= wy0) strip(wl, z0, wr, z0, ya, yb, m);
    else { if (ya < wy0) strip(wl, z0, wr, z0, ya, wy0, m); strip(wl, z0, wr, z0, Math.max(ya, wy1), yb, m); }
  }
  // side walls and the front wall (behind the cameras)
  for (const [ya, yb, m] of [[0, WT, wainM], [WT, h, wallM]] as const) {
    strip(x0, z1, x0, z0, ya, yb, m); strip(x1, z0, x1, z1, ya, yb, m); strip(x1, z1, x0, z1, ya, yb, m);
  }
  // trims: skirting, dado rail, cornice round the room
  const trim = col("trimWhite", "#efe8da"), dark = col("skirtDark", "#5a3a26");
  for (const [ax, az, bx2, bz] of [[x0, z0, x1, z0 + 0.03], [x0, z0, x0 + 0.03, z1], [x1 - 0.03, z0, x1, z1]] as const) {
    bevel(b, ax, 0, az, bx2, 0.12, bz + (bz === az ? 0.03 : 0), dark, 0.01);
    bevel(b, ax, WT - 0.03, az, bx2, WT + 0.04, bz + (bz === az ? 0.035 : 0), trim, 0.012);
    bevel(b, ax, h - 0.12, az, bx2, h, bz + (bz === az ? 0.05 : 0), trim, 0.015);
  }
  // window: reveal, frame, cross bars, sill
  const frame = col("winFrame", "#f4efe4");
  bevel(b, wl - 0.08, wy0 - 0.06, z0 - 0.02, wr + 0.08, wy0, z0 + 0.14, frame, 0.015);     // sill
  bevel(b, wl - 0.08, wy1, z0 - 0.02, wr + 0.08, wy1 + 0.07, z0 + 0.06, frame, 0.012);     // head
  for (const x of [wl - 0.08, wr]) bevel(b, x, wy0, z0 - 0.02, x + 0.08, wy1, z0 + 0.06, frame, 0.012);
  box(b, -0.025, wy0, z0 - 0.06, 0.025, wy1, z0 - 0.02, frame);                           // mullion
  box(b, wl, (wy0 + wy1) / 2 - 0.02, z0 - 0.06, wr, (wy0 + wy1) / 2 + 0.02, z0 - 0.02, frame); // transom
  // window reveal: the wall thickness round the hole (the view card sits behind it)
  walls.add(quad(V(wl, wy0, z0), V(wl, wy0, z0 - 0.25), V(wl, wy1, z0 - 0.25), V(wl, wy1, z0)), wallM);
  walls.add(quad(V(wr, wy0, z0 - 0.25), V(wr, wy0, z0), V(wr, wy1, z0), V(wr, wy1, z0 - 0.25)), wallM);
  walls.add(quad(V(wl, wy1, z0), V(wl, wy1, z0 - 0.25), V(wr, wy1, z0 - 0.25), V(wr, wy1, z0)), wallM);
  // curtains: two hanging folds either side of the window (soft batch, cast shadows)
  const curtain = col("curtain", "#c8423a");
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const cx = sx * (ww / 2 + 0.16 + k * 0.07);
    b.add(new THREE.CylinderGeometry(0.045, 0.06, h - 0.35 - 0.25, 10).translate(cx, 0.25 + (h - 0.6) / 2 + 0.1, z0 + 0.12 + 0.02 * (k % 2)), curtain);
  }
  box(b, -ww / 2 - 0.55, h - 0.3, z0 + 0.09, ww / 2 + 0.55, h - 0.27, z0 + 0.12, col("rod", "#3a2a22"));
  // ---- beds: frame, mattress, pillow, headboard; the sock guy's quilt is its own mesh (it flies off at dawn) ----
  const bedW = sm("bedWoodM", BEDW(), 1, 1), mattress = col("mattress", "#f2ece2"), pillow = col("pillow", "#fbf7ee"), sheet = col("sheet", "#e8eef6");
  const bed = (B: typeof S.HERO_BED, headLeft: boolean) => {
    bevel(b, B.x0, 0.12, B.z0, B.x1, 0.36, B.z1, bedW, 0.03);
    for (const x of [B.x0 + 0.04, B.x1 - 0.1]) for (const z of [B.z0 + 0.04, B.z1 - 0.1]) bevel(b, x, 0, z, x + 0.06, 0.13, z + 0.06, bedW, 0.01);
    bevel(soft, B.x0 + 0.03, 0.36, B.z0 + 0.02, B.x1 - 0.03, S.MATT, B.z1 - 0.02, mattress, 0.06);
    bevel(soft, B.x0 + 0.05, S.MATT - 0.03, B.z0 + 0.05, B.x1 - 0.05, S.MATT + 0.02, B.z1 + 0.0, sheet, 0.03);
    const hx = headLeft ? B.x0 : B.x1;
    bevel(b, hx - (headLeft ? 0.06 : 0), 0, B.z0, hx + (headLeft ? 0 : 0.06), 1.08, B.z1, bedW, 0.03);
    for (const z of [B.z0, B.z1 - 0.08]) bevel(b, hx - 0.05 + (headLeft ? -0.02 : 0.02), 0, z, hx + 0.05 + (headLeft ? -0.02 : 0.02), 1.15, z + 0.08, bedW, 0.02);
    const px = headLeft ? B.x0 + 0.38 : B.x1 - 0.38;
    soft.add(new RoundedBoxGeometry(0.5, 0.14, 0.72, 3, 0.06), pillow, new THREE.Matrix4().makeTranslation(px, S.MATT + 0.08, (B.z0 + B.z1) / 2 - 0.02));
    const fx = headLeft ? B.x1 : B.x0;
    bevel(b, fx - 0.04, 0, B.z0, fx + 0.04, 0.68, B.z1, bedW, 0.02);
  };
  bed(S.HERO_BED, true); bed(S.MATE_BED, false);
  // ---- nightstands, lamp, the heater, the dresser, the basket, the rug, a shelf, a plant ----
  const furn = sm("furnM", FURN(), 1, 1), knob = col("brassKnob", "#c9a24a");
  for (const N of [S.NS_HERO, S.NS_MATE]) {
    bevel(b, N.x0, 0.06, N.z0, N.x1, N.h, N.z1, furn, 0.02);
    bevel(b, N.x0 + 0.03, 0.3, N.z1 - 0.005, N.x1 - 0.03, 0.5, N.z1 + 0.012, furn, 0.01);
    b.add(new THREE.SphereGeometry(0.018, 8, 6), knob, new THREE.Matrix4().makeTranslation((N.x0 + N.x1) / 2, 0.4, N.z1 + 0.02));
    for (const x of [N.x0 + 0.03, N.x1 - 0.06]) bevel(b, x, 0, N.z1 - 0.06, x + 0.03, 0.07, N.z1 - 0.03, furn, 0.005);
  }
  // lamp on the sock guy's nightstand: brass stem + glowing shade (its glow is a sprite, on at night only)
  const lx = S.NS_HERO.x0 + 0.13, lz = S.NS_HERO.z0 + 0.16;
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.03, 16).translate(lx, S.NS_HERO.h + 0.015, lz), knob);
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8).translate(lx, S.NS_HERO.h + 0.17, lz), knob);
  const lampShade = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.7), side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 18, 1, true).translate(lx, S.NS_HERO.h + 0.38, lz), lampShade);
  shade.layers.set(NOINK); R.add(shade);
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.72, 0.36), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  lampGlow.position.set(lx, S.NS_HERO.h + 0.36, lz + 0.05); lampGlow.scale.setScalar(0.9); lampGlow.layers.set(NOINK); R.add(lampGlow);
  // heater: metal box, a glowing grille (colour per frame), feet, the dial (a cast card), a TOO HOT label
  const H = S.HEATER, metal = sm("heaterMetalM", metalPlate("heaterMetal", "#ddd5c6"), 1, 1);
  bevel(b, H.x0, 0.06, H.z0, H.x1, H.h, H.z1, metal, 0.04);
  for (const x of [H.x0 + 0.05, H.x1 - 0.1]) bevel(b, x, 0, H.z0 + 0.04, x + 0.05, 0.07, H.z1 - 0.02, col("heaterFoot", "#3a3a40"), 0.01);
  const grille = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.18, 0.08) });
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.32), grille);
  gm.position.set(-0.07, 0.36, H.z1 + 0.003); gm.layers.set(NOINK); R.add(gm);
  for (let k = 0; k < 6; k++) box(b, -0.3, 0.22 + k * 0.055, H.z1, 0.16, 0.232 + k * 0.055, H.z1 + 0.012, col("grilleBar", "#4a4652"));
  const heatGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.4, 0.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  heatGlow.position.set(-0.07, 0.38, H.z1 + 0.1); heatGlow.scale.setScalar(0.9); heatGlow.layers.set(NOINK); R.add(heatGlow);
  sign(R, null, "tooHot", 520, 180, (p) => wallSign(p, 520, 180, ["TOO HOT"], "#fff3c4", "#c8323a"), [-0.07, 0.63, H.z1 + 0.004], 0.34, 0.12, 0, false);
  // dresser with three drawers; the top drawer (the sock drawer) is its own group that slides out
  const D = S.DRESSER;
  bevel(b, D.x0, 0.05, D.z0, D.x1, D.h, D.z1, furn, 0.025);
  bevel(b, D.x0 - 0.02, D.h, D.z0 - 0.01, D.x1 + 0.02, D.h + 0.03, D.z1 + 0.02, furn, 0.012);
  for (let k = 0; k < 2; k++) {
    const y0 = 0.1 + k * 0.3;
    bevel(b, D.x0 + 0.04, y0, D.z1 - 0.01, D.x1 - 0.04, y0 + 0.26, D.z1 + 0.02, furn, 0.012);
    for (const x of [D.x0 + 0.3, D.x1 - 0.3]) b.add(new THREE.SphereGeometry(0.022, 8, 6), knob, new THREE.Matrix4().makeTranslation(x, y0 + 0.13, D.z1 + 0.035));
  }
  const drawer = new THREE.Group(), db = new Batch();
  bevel(db, D.x0 + 0.04, 0.72, D.z1 - 0.45, D.x1 - 0.04, 0.98, D.z1 + 0.02, furn, 0.012);
  bevel(db, D.x0 + 0.07, 0.95, D.z1 - 0.43, D.x1 - 0.07, 0.975, D.z1 - 0.03, col("drawerIn", "#6a4228"), 0.005);
  for (const x of [D.x0 + 0.3, D.x1 - 0.3]) db.add(new THREE.SphereGeometry(0.022, 8, 6), knob, new THREE.Matrix4().makeTranslation(x, 0.85, D.z1 + 0.035));
  db.build(drawer);
  drawer.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.matrixAutoUpdate = true; });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.13), new THREE.MeshBasicMaterial({ map: tex("socksLabel", 760, 240, socksLabel), color: 0xe6e6e6 }));
  label.position.set(S.LABEL[0], S.LABEL[1], S.LABEL[2] + 0.005); label.layers.set(NOINK); drawer.add(label);
  R.add(drawer);
  // things on the dresser: a mirror frame, a mug, a stack of books
  bevel(b, D.x0 + 0.15, D.h + 0.03, D.z0 + 0.05, D.x0 + 0.65, D.h + 0.75, D.z0 + 0.09, col("mirrorFrame", "#8a5a36"), 0.02);
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.64), new THREE.MeshBasicMaterial({ color: "#9fb8d0" }));
  mirror.position.set(D.x0 + 0.4, D.h + 0.39, D.z0 + 0.095); mirror.layers.set(NOINK); R.add(mirror);
  for (let k = 0; k < 3; k++) bevel(b, D.x1 - 0.42, D.h + 0.03 + k * 0.05, D.z0 + 0.1, D.x1 - 0.12 - k * 0.02, D.h + 0.075 + k * 0.05, D.z0 + 0.36, col("book" + k, ["#2f6a8a", "#c8423a", "#e0a030"][k]), 0.008);
  b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14).translate(D.x1 - 0.25, D.h + 0.23, D.z0 + 0.23), col("mug", "#f4efe4"));
  // laundry basket (KC peeks out of it once): wicker cylinder + clothes
  const [bx, , bz] = S.BASKET;
  b.add(new THREE.CylinderGeometry(0.24, 0.2, 0.46, 18, 1, true).translate(bx, 0.23, bz), lam("wicker", () => ({ map: ctex("wickerTex", 256, 128, (g) => { g.fillStyle = "#c9a26a"; g.fillRect(0, 0, 256, 128); for (let y = 0; y < 128; y += 12) for (let x = (y / 12) % 2 ? 0 : 8; x < 256; x += 16) { g.fillStyle = "#a07a46"; g.fillRect(x, y, 8, 10); } }), side: THREE.DoubleSide })));
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 18).translate(bx, 0.02, bz), col("basketBase", "#a07a46"));
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.11, 10, 8).scale(1.2, 0.6, 1).translate(bx - 0.08 + 0.08 * k, 0.43 + 0.02 * (k % 2), bz - 0.04 + 0.04 * k), col("cloth" + k, ["#5a8fd0", "#f2e2c4", "#6ab04c"][k]));
  // rug
  b.add(floorQ(-2.0, 2.0, -2.5, 0.8, 0.012, 1, 1), sm("rugM", RUG(), 1, 1));
  // shelf with books + plant on the right wall area, a desk chair at the front right
  bevel(b, 3.7, 1.55, S.ROOM.z0 + 0.02, 4.9, 1.59, S.ROOM.z0 + 0.3, furn, 0.01);
  for (let k = 0; k < 7; k++) bevel(b, 3.78 + k * 0.1, 1.59, S.ROOM.z0 + 0.05, 3.85 + k * 0.1, 1.59 + 0.2 + 0.06 * Math.sin(k * 2.1), S.ROOM.z0 + 0.25, col("sbook" + (k % 4), ["#c8423a", "#2f6a8a", "#e0a030", "#6ab04c"][k % 4]), 0.006);
  prop(b, {}, "plant_bushDetailed", 4.4, 0, S.ROOM.z0 + 0.45, 0.9);
  b.add(new THREE.CylinderGeometry(0.22, 0.16, 0.32, 14).translate(4.4, 0.16, S.ROOM.z0 + 0.45), col("pot", "#c8643f"));
  prop(b, {}, "plant_bushDetailed", -0.9, 0, S.ROOM.z0 + 0.4, 0.55);
  b.add(new THREE.CylinderGeometry(0.15, 0.11, 0.24, 14).translate(-0.9, 0.12, S.ROOM.z0 + 0.4), col("pot", "#c8643f"));
  // slippers by the sock guy's bed, a sock on the floor
  for (const dx of [0, 0.14]) b.add(new RoundedBoxGeometry(0.11, 0.05, 0.26, 2, 0.02), col("slipper", "#7a5aa8"), new THREE.Matrix4().makeTranslation(-2.2 + dx, 0.025, -2.25));
  // floor clutter in front of the beds (foreground for the low lenses): books, a mug, rolled socks, sneakers, a guitar case
  for (let k = 0; k < 4; k++) bevel(b, 0.75 + 0.02 * k, k * 0.045, 0.05 + 0.01 * k, 1.08 - 0.02 * k, (k + 1) * 0.045, 0.3 - 0.01 * k, col("fbook" + k, ["#2f6a8a", "#e0a030", "#c8423a", "#6ab04c"][k]), 0.008);
  b.add(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 14).translate(0.6, 0.055, -0.05), col("mug2", "#c8423a"));
  const sockTex = lam("sockBallM", () => ({ map: ctex("sockBallTex", 128, 128, (g) => { for (let y = 0; y < 128; y += 16) { g.fillStyle = (y / 16) % 2 ? "#f6ead2" : "#d8423a"; g.fillRect(0, y, 128, 16); } }) }));
  for (const [x, z, s2] of [[0.55, -0.6, 1], [0.72, -0.48, 0.85], [-1.25, 0.15, 0.9], [1.35, 0.3, 1]] as const) b.add(new THREE.SphereGeometry(0.075 * s2, 14, 10).scale(1.2, 0.8, 1), sockTex, new THREE.Matrix4().makeTranslation(x, 0.06 * s2, z));
  for (const dx of [0, 0.15]) b.add(new RoundedBoxGeometry(0.12, 0.09, 0.3, 3, 0.04), col("sneaker", "#f4f1ea"), new THREE.Matrix4().makeRotationY(0.4).setPosition(1.55 + dx, 0.045, -0.9 + dx * 0.3));
  for (const dx of [0, 0.15]) b.add(new RoundedBoxGeometry(0.13, 0.03, 0.31, 2, 0.012), col("sneakerSole", "#c8423a"), new THREE.Matrix4().makeRotationY(0.4).setPosition(1.55 + dx, 0.015, -0.9 + dx * 0.3));
  b.add(new RoundedBoxGeometry(0.42, 1.05, 0.14, 4, 0.06), col("guitarCase", "#2a2a30"), new THREE.Matrix4().makeRotationZ(0.18).setPosition(4.55, 0.52, -2.3));
  walls.build(R, false); b.build(R, true); soft.build(R, true);
  // soft quilts (shared/cloth.ts): the sock guy's (flies off at dawn), the roommate's own, and the three that drop onto him
  const quilt = (key: string, q: Surface, at: [number, number], spec: ConstructorParameters<typeof Quilt>[2]) => {
    const g = new THREE.Group(); g.position.set(at[0], 0, at[1]); R.add(g);
    const m = sm(key, q, (spec.x1 - spec.x0) / 1.0, (spec.z1 - spec.z0) / 1.0, { side: THREE.DoubleSide });
    return { g, q: new Quilt(g, m, spec) };
  };
  const HB = S.HERO_BED, MBd = S.MATE_BED, hz = (HB.z0 + HB.z1) / 2;
  const heroQ = quilt("quiltHeroM", QUILTS.hero(), [S.HQ_X, hz], { x0: -0.82, x1: 0.6, z0: -0.47, z1: 0.82, sx0: HB.x0 + 0.03 - S.HQ_X, sx1: HB.x1 - 0.03 - S.HQ_X, sz0: -0.455, sz1: 0.455, seed: 3 });
  const mateQ = quilt("quiltMateM", QUILTS.mate(), [S.MQ_X, hz], { x0: -0.9, x1: 0.6, z0: -0.47, z1: 0.8, sx0: MBd.x0 + 0.03 - S.MQ_X, sx1: MBd.x1 - 0.03 - S.MQ_X, sz0: -0.455, sz1: 0.455, seed: 7 });
  const pile = [QUILTS.q1(), QUILTS.q2(), QUILTS.q3()].map((qq, i) => quilt("quiltPile" + i, qq, [S.MQ_X - 0.03 * i, hz + 0.01 * i], { x0: -0.82 + 0.05 * i, x1: 0.62 - 0.03 * i, z0: -0.47, z1: 0.84 - 0.04 * i, sx0: MBd.x0 + 0.03 - S.MQ_X, sx1: MBd.x1 - 0.03 - S.MQ_X, sz0: -0.455, sz1: 0.455, seed: 11 + 5 * i, wrinkle: 0.009, pad: 0.03 * (i + 1) }));
  // the view through the window (night / dawn), the frost on the glass, icicles (dawn), the moonlight pool on the floor
  const winMaps = [false, true].map((dawn) => tex("winView" + dawn, 800, 700, (p) => windowView(p, dawn)));
  const winView = new THREE.MeshBasicMaterial({ map: winMaps[0], color: 0xffffff });
  const vm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.1), winView);
  vm.position.set(0, (wy0 + wy1) / 2, z0 - 0.35); vm.layers.set(NOINK); R.add(vm);
  const frostMaps = [0.35, 0.7, 1].map((k) => tex("frost" + k, 800, 700, (p) => frost(p, k)));
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(ww, wy1 - wy0), new THREE.MeshBasicMaterial({ map: frostMaps[0], transparent: true, depthWrite: false }));
  fr.position.set(0, (wy0 + wy1) / 2, z0 - 0.045); fr.layers.set(NOINK); R.add(fr);
  const iceMap = tex("icicles", 600, 200, (p) => icicles(p, 1));
  const ice = [
    { at: [0, wy1 - 0.08, z0 + 0.08] as V3, w: ww + 0.15 },
    { at: [-0.0, H.h - 0.06, H.z1 + 0.04] as V3, w: 0.8 },
  ].map(({ at, w }) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 3), new THREE.MeshBasicMaterial({ map: iceMap, transparent: true, alphaTest: 0.3, depthWrite: false })); m.position.set(...at); m.layers.set(NOINK); m.visible = false; R.add(m); return m; });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: new THREE.Color(0.18, 0.24, 0.42), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.position.set(0.25, 0.02, z0 + 1.35); pool.layers.set(NOINK); R.add(pool);
  // posters: SLEEP CHAMP (sock guy), NIGHTS AWAKE counter (roommate), a bolt poster by the shelf
  sign(R, b, "sleepPoster", 520, 720, sleepPoster, S.POSTER, 0.5, 0.69, 0);
  const nightMaps = [1, 2, 3].map((n) => tex("nights" + n, 600, 520, (p) => nightsSign(p, n)));
  const nights = sign(R, null, "nightsSign", 600, 520, (p) => nightsSign(p, 1), S.SIGN_N, 0.6, 0.52, 0);
  const nb = new Batch(); nb.add(new THREE.BoxGeometry(0.65, 0.57, 0.025), col("signBack", "#3a2a22"), new THREE.Matrix4().makeTranslation(S.SIGN_N[0], S.SIGN_N[1], S.SIGN_N[2] - 0.02)); nb.build(R);
  sign(R, null, "boltPoster", 520, 720, boltPoster, [4.3, 2.05, S.ROOM.z0 + 0.012], 0.38, 0.52, 0);
  return { heroQ, mateQ, pile, drawer, grille, heatGlow, winView, winMaps, frost: fr, frostMaps, ice, nights, nightMaps, lampShade, lampGlow, pool };
};

// ---------------- the street + the car ----------------
const buildStreet = (R: THREE.Object3D) => {
  const b = new Batch(), [cx, , cz] = S.CAR;
  const road = sm("roadM", asphaltRelief("asphalt"), 1, 1);
  b.add(floorQ(cx - 60, cx + 60, cz - 4, cz + 4, 0.0, 60 / 4, 4 / 4 * 2), road);
  for (let x = -58; x < 60; x += 4) b.add(floorQ(cx + x, cx + x + 2, cz - 0.07, cz + 0.07, 0.004, 1, 1), col("laneLine", "#f2ead2"));
  const pave = sm("paveM", pavingRelief("paving", ["#cfc3ad", "#c4b7a0", "#d8cdb8", "#bcae96"]), 1, 1);
  b.add(floorQ(cx - 60, cx + 60, cz + 4.18, cz + 9, 0.14, 120 / 3, 4.8 / 3), pave);
  b.add(floorQ(cx - 60, cx + 60, cz - 9, cz - 4.18, 0.14, 120 / 3, 4.8 / 3), pave);
  const kerb = col("kerb", "#b9b1a4");
  for (const s of [-1, 1]) for (let x = -60; x < 60; x += 1.2) bevel(b, cx + x, 0, cz + s * 4.0 - 0.09, cx + x + 1.18, 0.15, cz + s * 4.0 + 0.09 + (s > 0 ? 0.09 : -0.09), kerb, 0.02);
  // houses along the far side (facing +z), a brick wall segment, trees, lamps, a hydrant and a bench near the lens
  [[-26, 0], [-17, 1], [-8, 2], [1, 3], [10, 4], [19, 5], [28, 6]].forEach(([x, si]) => house(b, cx + x, cz - 14, 0, 8.4, 7, 6.6 + (si % 3) * 1.2, si, 0));
  b.add(floorQ(cx - 80, cx + 80, cz - 60, cz - 9, 0.13, 40, 13), lam("lawn", () => ({ map: grassHD() })));
  b.add(floorQ(cx - 80, cx + 80, cz + 9, cz + 40, 0.13, 40, 8), lam("lawn", () => ({ map: grassHD() })));
  const brickM = sm("brickWallM", brickRelief("brickWall", ["#b8644f", "#a8583f", "#c87a5a", "#9a5040"]), 1, 1);
  box(b, cx - 40, 0.14, cz - 9.6, cx + 40, 1.1, cz - 9.3, brickM, 0);
  for (let x = -30; x <= 30; x += 7.5) prop(b, {}, x % 15 ? "tree_oak" : "tree_fat", cx + x + 2, 0.14, cz - 7, 5.5 + (Math.abs(x) % 3));
  const post = col("lampPost", "#2f3446");
  for (let x = -24; x <= 24; x += 12) {
    b.add(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 10).translate(cx + x, 0.14 + 2.1, cz - 4.7), post);
    b.add(new THREE.SphereGeometry(0.2, 12, 8), col("lampGlobeDay", "#f4efd8"), new THREE.Matrix4().makeTranslation(cx + x, 4.45, cz - 4.7));
  }
  const red = col("hydrant", "#c8323a");
  b.add(new THREE.CylinderGeometry(0.14, 0.16, 0.7, 14).translate(cx + 3.2, 0.14 + 0.35, cz + 4.9), red);
  b.add(new THREE.SphereGeometry(0.15, 12, 8).translate(cx + 3.2, 0.14 + 0.72, cz + 4.9), red);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10).rotateZ(Math.PI / 2).translate(cx + 3.2 + s * 0.17, 0.14 + 0.5, cz + 4.9), red);
  const bench = sm("benchWood", woodPanel("benchPlank", "#9a6a42", { panels: 4 }), 1, 1);
  bevel(b, cx - 3.8, 0.55, cz + 6.2, cx - 1.8, 0.62, cz + 6.7, bench, 0.02);
  bevel(b, cx - 3.8, 0.7, cz + 6.68, cx - 1.8, 1.05, cz + 6.76, bench, 0.02);
  for (const x of [-3.6, -2.0]) box(b, cx + x, 0.14, cz + 6.25, cx + x + 0.06, 0.55, cz + 6.7, post);
  b.build(R);
  // the car: a round little hatchback in teal, its own group; the driver's window glass slides down
  const car = new THREE.Group(), cb = new Batch();
  const paint = lam("carPaint", () => ({ color: "#2fa39a" })), trimC = col("carTrim", "#2a2a30"), tyre = col("tyre", "#2a2a2e"), hub = col("hub", "#d9d2c4"), seat = col("carSeat", "#4a3a3a");
  const inner = col("carInner", "#2e2a34");
  bevel(cb, -2.0, 0.32, -0.88, 2.0, 1.0, 0.88, paint, 0.22);                   // body + doors (hide the driver below the sill)
  bevel(cb, -1.45, 1.5, -0.84, 0.95, 1.62, 0.84, paint, 0.1);                 // roof
  for (const [xa, xb] of [[0.78, 0.95], [-0.36, -0.26], [-1.45, -1.3]]) for (const z of [-0.84, 0.78]) bevel(cb, xa, 0.98, z, xb, 1.52, z + 0.06, paint, 0.03); // A / B / C pillars
  bevel(cb, -1.45, 0.98, -0.84, 0.95, 1.5, -0.76, inner, 0.02);               // far side, seen from the inside (dark)
  bevel(cb, -1.45, 0.98, -0.84, -1.38, 1.5, 0.84, inner, 0.02);               // back of the cabin
  bevel(cb, -1.3, 1.02, 0.79, -0.37, 1.48, 0.8, col("carRearGlass", "#7a9ab2"), 0.01); // rear side window (tinted)
  bevel(cb, 1.9, 0.45, -0.7, 2.06, 0.7, 0.7, trimC, 0.05);
  for (const z of [-0.55, 0.55]) cb.add(new THREE.SphereGeometry(0.11, 10, 8), col("headlamp", "#fff6d8"), new THREE.Matrix4().makeTranslation(2.0, 0.78, z));
  bevel(cb, -0.25, 0.9, -0.05, -0.08, 1.42, 0.62, seat, 0.05);                // driver's seat back (behind his card)
  bevel(cb, 0.55, 1.0, -0.6, 0.75, 1.12, 0.6, inner, 0.03);                   // dashboard
  cb.add(new THREE.TorusGeometry(0.17, 0.025, 8, 20).rotateY(Math.PI / 2), trimC, new THREE.Matrix4().makeTranslation(0.6, 1.18, 0.32)); // steering wheel
  const wheel = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20); wheel.rotateX(Math.PI / 2);
  const cap = new THREE.CylinderGeometry(0.16, 0.16, 0.26, 14); cap.rotateX(Math.PI / 2);
  for (const x of [-1.3, 1.3]) for (const z of [-0.8, 0.8]) { cb.add(wheel, tyre, new THREE.Matrix4().makeTranslation(x, 0.34, z)); cb.add(cap, hub, new THREE.Matrix4().makeTranslation(x, 0.34, z)); }
  cb.add(new THREE.BoxGeometry(0.14, 0.06, 0.04), trimC, new THREE.Matrix4().makeTranslation(0.45, 0.88, 0.9));            // door handle
  cb.add(new THREE.BoxGeometry(0.2, 0.12, 0.08), paint, new THREE.Matrix4().makeTranslation(0.95, 1.05, 0.92));            // mirror
  cb.build(car);
  car.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.matrixAutoUpdate = true; mm.castShadow = true; } });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.46), new THREE.MeshBasicMaterial({ map: ctex("carGlass", 256, 128, (g) => {
    g.fillStyle = "rgba(190,224,242,0.42)"; g.fillRect(0, 0, 256, 128);
    g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(40, 0); g.lineTo(90, 0); g.lineTo(40, 128); g.lineTo(-10, 128); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(120, 0); g.lineTo(140, 0); g.lineTo(90, 128); g.lineTo(70, 128); g.fill();
  }), transparent: true, depthWrite: false }));
  glass.position.set(0.25, 1.25, 0.86); glass.layers.set(NOINK); car.add(glass);
  car.position.set(cx, 0, cz);
  R.add(car);
  return { car, glass };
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
  private cloudMaps: THREE.Texture[];
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private sets: Sets;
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
    void discTex;
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 500;
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud));
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.3, d = 600 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(S.CAR[0] + Math.cos(a) * d, 110 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.sets = { ...buildRoom(R), ...buildStreet(R) };
    for (const fg of FOREGROUND) void fg;
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(list: Actor[], i: number) { while (list.length <= i) list.push(new Actor(this.root)); return list[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s: ShotDef = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 9, 60);
    this.sun.position.copy(focus).addScaledVector(sunDir, 120); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 260; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b;
    // ---- the room per frame ----
    const Z = this.sets, night = s.light === "night", dawn = s.light === "cold", line = S.lineAt(f);
    Z.winView.map = Z.winMaps[dawn ? 1 : 0];
    // frost: light at night, thick at dawn (grows on "bites")
    const fk = dawn ? (id === 4 && f < S.FROST0 ? 1 : 2) : f >= S.F.freezing - 2 || id > 1 ? 1 : 0;
    (Z.frost.material as THREE.MeshBasicMaterial).map = Z.frostMaps[fk];
    const iceK = dawn ? (id === 4 ? S.clamp01((f - S.FROST0) / 14) : 1) : 0;
    for (const m of Z.ice) { m.visible = iceK > 0.02; m.scale.set(1, Math.max(0.02, iceK), 1); }
    Z.lampGlow.visible = night; Z.lampShade.color.setRGB(night ? 1.6 : 0.95, night ? 1.2 : 0.92, night ? 0.7 : 0.82);
    (Z.pool.material as THREE.MeshBasicMaterial).color.setRGB(night ? 0.16 : 0.3, night ? 0.22 : 0.34, night ? 0.42 : 0.42);
    // heater: dark until he cranks it (L7), then glowing hot; off at dawn; glowing again under the trapped heat (L12)
    const heat = line === 6 ? 0.25 + 0.75 * S.dialK(f) : line === 11 ? 0.6 : 0;
    Z.grille.color.setRGB(0.5 + 2.6 * heat, 0.18 + 0.9 * heat, 0.08 + 0.2 * heat);
    Z.heatGlow.visible = heat > 0.05; Z.heatGlow.scale.setScalar(0.6 + 0.9 * heat + 0.05 * Math.sin(t * 9));
    (Z.heatGlow.material as THREE.SpriteMaterial).opacity = Math.min(1, heat * 1.2);
    // the NIGHTS AWAKE counter: 1 on night one, flips to 2 / 3 on "night two" / "night three"
    const flipF = id === 2 ? S.F.night2 + 4 : id === 3 ? S.F.night3 + 4 : -999;
    const n = id === 2 ? (f < flipF ? 1 : 2) : id === 3 ? (f < flipF ? 2 : 3) : id >= 4 ? 3 : 1;
    (Z.nights.material as THREE.MeshBasicMaterial).map = Z.nightMaps[n - 1];
    const fl = f - flipF;
    Z.nights.scale.set(1, fl >= -4 && fl < 4 ? Math.max(0.08, Math.abs(fl) / 4) : 1, 1);
    // the sock guy's quilt: soft over him while he sleeps (his body shapes it, the socks stick out at the foot), rumpled
    // when he is up, thrown back when he leaps out at 5:00, and at dawn (L13) it flies off fluttering on "blanket"
    const sleeping = (line >= 4 && line <= 6) || line === 9 || line === 10 || line === 11 || line === 13 || (line === 7 && f < S.JUMP) || (line === 12 && f < S.YANKOFF);
    const HQ = Z.heroQ;
    HQ.g.position.set(S.HQ_X, 0, (S.HERO_BED.z0 + S.HERO_BED.z1) / 2); HQ.g.rotation.set(0, 0, 0);
    let hst: { top: number; hang: number; squash?: number; flutter?: number; bumps: Bump[] } = { top: S.MATT + 0.02, hang: 1, bumps: sleeping ? S.BODY_BUMPS : S.EMPTY_BUMPS };
    if (sleeping) hst.squash = 1 + 0.02 * Math.sin(t * 1.6);                      // he breathes under it
    if (line === 4 && f >= S.F.tractor - 2) hst.squash = 1 + 0.06 * Math.sin(t * 40); // the tractor snore shakes it
    if ((id === 4 && f >= S.JUMP) || (line === 8)) { const u = S.easeOut((f - S.JUMP) / 8); hst = { top: S.MATT + 0.02, hang: 1 - 0.65 * u, bumps: S.THROWN_BUMPS.map((b) => ({ ...b, h: b.h * u })).concat(S.EMPTY_BUMPS) }; }
    if (id === 8 && f >= S.YANKOFF) {
      const u = (f - S.YANKOFF) / FPS;
      HQ.g.position.set(S.HQ_X + 1.6 * u, 2.4 * u - 2.2 * u * u, (S.HERO_BED.z0 + S.HERO_BED.z1) / 2 + 0.6 * u);
      HQ.g.rotation.set(0.5 * u, 0.5 * u, -1.3 * u);
      hst = { top: S.MATT + 0.02, hang: Math.max(0, 1 - u * 5), flutter: 0.06 + 0.06 * Math.min(1, u * 3), bumps: S.EMPTY_BUMPS };
    }
    HQ.q.update({ ...hst, t });
    // the roommate's own quilt and the pile: three quilts drop one by one in L4 (fall, flutter, land, squash, settle)
    const lap = (i: number): Bump[] => S.LAP_BUMPS.map((b) => ({ ...b, h: b.h + 0.015 * i }));
    Z.mateQ.q.update({ top: S.MATT + 0.02, hang: 1, bumps: line === 7 || line === 8 || line === 13 || line === 6 ? S.EMPTY_BUMPS : lap(0), t });
    Z.pile.forEach((P, i) => {
      const top = S.MATT + 0.02 + 0.05 * (i + 1), away = line === 6 || line === 7 || line === 8 || line === 13;
      let on = line >= 3, dy = 0, hang = 1, squash = 1, flutter = 0;
      if (line === 3) { const d = dropAt(f, S.QUILT_F[i], 1.5, 9); on = f >= S.QUILT_F[i] - 1; dy = d.dy; hang = d.hang; squash = d.squash; flutter = d.flutter; }
      P.g.visible = on;
      P.g.position.y = dy;
      P.q.update({ top, hang, squash, flutter, t: t + i, bumps: away ? S.EMPTY_BUMPS.map((b) => ({ ...b, h: b.h + 0.04 * i })) : lap(i + 1) });
    });
    // the sock drawer flies open on "steals"
    const open = id === 9 ? S.easeOut((f - S.OPEN) / 5) : 0;
    Z.drawer.position.set(0, 0, 0.36 * open);
    // the car's window rolls down
    const roll = id === 6 ? S.smooth((f - S.ROLL0) / 16) : 0;
    Z.glass.position.y = 1.25 - 0.44 * roll;
    Z.car.visible = id === 6;
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const st = stage(id, f, { pos: cam.position, right, up, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.0 * sc2, p.z), 3.5 * sc2))) continue;
      const a = this.actor(this.actors, ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow && !p.noShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(Math.abs(p.w), p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.face) { e.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.rot ?? 0); }
      else if (p.fixed !== undefined) { e.mesh.rotation.set(0, p.fixed, p.rot ?? 0); }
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
