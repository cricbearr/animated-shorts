// "Why Babies Get Claps, Grandpas Get Sighs" as one three.js scene with four places, far apart on the map:
//   A (origin)  the living room on a holiday evening: plank floor, warm wallpaper over a wainscot, the window onto a
//               snowy street with the GO GRANDPA! banner over it, red curtains, the holiday tree (ornaments, twinkling
//               lights, a star, presents), the fireplace with stockings and a fire glow, the sofa, Grandpa's armchair with
//               a side table and lamp, a rug with toy blocks, string lights along the cornice
//   B (x 300)   the dining room: green wallpaper, the window with curtains (KC peeks out of the right one), the table
//               (cloth, runner, plates, the bowl of peas, a roast, candles, glasses), chairs, the high chair, a pendant
//               lamp, a sideboard with plates, a wreath
//   C (x -300)  the brain cutaway stage: a dark violet stage with a soft glow behind the brain card (cast.ts)
//   D (x -600)  the hallway: plank floor with a runner, cream wallpaper over a wainscot, the mirror (its glass is a cast
//               card that ages the reflection), the console table whose drawer slides out, the family photo wall,
//               a lamp, coat hooks, a plant, the front door
// Every surface near a lens is a Look v2 painter with relief (shared/surface.ts). update(id, f, camera) poses the camera,
// the drawer and the cast (cast.ts) for shot id at frame f.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad, prop } from "./build";
import { ctex } from "./paint";
import { planksRelief, plasterWall, woodPanel, rugRelief, quiltRelief, metalPlate, brickRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { goBanner, windowView, photoFrame } from "./stoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, ShotDef, V3 } from "./story";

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
const glowMat = (c: THREE.Color) => new THREE.MeshBasicMaterial({ color: c });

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
const sign = (root: THREE.Object3D, b: Batch | null, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw: number, board = true) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: 0xe6e6e6, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); root.add(m);
  if (board && b) {
    const n = V(Math.sin(yaw), 0, Math.cos(yaw)), c = V(...at).addScaledVector(n, -0.02);
    b.add(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.025), col("signBack", "#3a2a22"), new THREE.Matrix4().makeRotationY(yaw).setPosition(c));
  }
  return m;
};
const sprite = (R: THREE.Object3D, at: V3, size: number, c: THREE.Color, op = 1) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(...at); s.scale.setScalar(size); s.layers.set(NOINK); R.add(s); return s;
};
const lampPool = (R: THREE.Object3D, x: number, z: number, r: number, c: THREE.Color, y = 0.015) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, y, z); m.layers.set(NOINK); R.add(m);
};

/** a room shell: floor, ceiling, walls with a wainscot, skirting, dado rail, cornice; an optional window hole in the
 *  back wall (x centre, width, y0..y1) */
const shell = (R: THREE.Object3D, b: Batch, key: string, Rm: { x0: number; x1: number; z0: number; z1: number; h: number }, floor: Surface, wall: Surface, wains: Surface,
  win?: { x: number; w: number; y0: number; y1: number }) => {
  const walls = new Batch(), { x0, x1, z0, z1, h } = Rm;
  b.add(floorQ(x0, x1, z0, z1, 0.0, (x1 - x0) / 2, (z1 - z0) / 2), sm(key + "Floor", floor, 1, 1));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.4, z1 - z0 + 0.4).rotateX(Math.PI / 2), col("ceiling", "#efe6d6"));
  ceil.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); ceil.castShadow = false; ceil.receiveShadow = false; R.add(ceil);
  const wallM = sm(key + "Wall", wall, 1, 1), wainM = sm(key + "Wains", wains, 1, 1), WT = 0.9;
  const strip = (ax: number, az: number, bx: number, bz: number, ya: number, yb: number, m: THREE.Material) => {
    const L = Math.hypot(bx - ax, bz - az);
    walls.add(quad(V(ax, ya, az), V(bx, ya, bz), V(bx, yb, bz), V(ax, yb, az), L / 2, (yb - ya) / 2), m);
  };
  for (const [ya, yb, m] of [[0, WT, wainM], [WT, h, wallM]] as const) {
    if (win) {
      const wl = win.x - win.w / 2, wr = win.x + win.w / 2;
      strip(x0, z0, wl, z0, ya, yb, m); strip(wr, z0, x1, z0, ya, yb, m);
      if (yb <= win.y0) strip(wl, z0, wr, z0, ya, yb, m);
      else { if (ya < win.y0) strip(wl, z0, wr, z0, ya, win.y0, m); strip(wl, z0, wr, z0, Math.max(ya, win.y1), yb, m); }
    } else strip(x0, z0, x1, z0, ya, yb, m);
    strip(x0, z1, x0, z0, ya, yb, m); strip(x1, z0, x1, z1, ya, yb, m); strip(x1, z1, x0, z1, ya, yb, m);
  }
  const trim = col("trimWhite", "#efe8da"), dark = col("skirtDark", "#5a3a26");
  for (const [ax, az, bx2, bz] of [[x0, z0, x1, z0 + 0.03], [x0, z0, x0 + 0.03, z1], [x1 - 0.03, z0, x1, z1]] as const) {
    bevel(b, ax, 0, az, bx2, 0.12, bz + (bz === az ? 0.03 : 0), dark, 0.01);
    bevel(b, ax, WT - 0.03, az, bx2, WT + 0.04, bz + (bz === az ? 0.035 : 0), trim, 0.012);
    bevel(b, ax, h - 0.12, az, bx2, h, bz + (bz === az ? 0.05 : 0), trim, 0.015);
  }
  if (win) {
    const wl = win.x - win.w / 2, wr = win.x + win.w / 2, frame = col("winFrame", "#f4efe4");
    bevel(b, wl - 0.08, win.y0 - 0.06, z0 - 0.02, wr + 0.08, win.y0, z0 + 0.14, frame, 0.015);
    bevel(b, wl - 0.08, win.y1, z0 - 0.02, wr + 0.08, win.y1 + 0.07, z0 + 0.06, frame, 0.012);
    for (const x of [wl - 0.08, wr]) bevel(b, x, win.y0, z0 - 0.02, x + 0.08, win.y1, z0 + 0.06, frame, 0.012);
    box(b, win.x - 0.025, win.y0, z0 - 0.06, win.x + 0.025, win.y1, z0 - 0.02, frame);
    box(b, wl, (win.y0 + win.y1) / 2 - 0.02, z0 - 0.06, wr, (win.y0 + win.y1) / 2 + 0.02, z0 - 0.02, frame);
    walls.add(quad(V(wl, win.y0, z0), V(wl, win.y0, z0 - 0.25), V(wl, win.y1, z0 - 0.25), V(wl, win.y1, z0)), wallM);
    walls.add(quad(V(wr, win.y0, z0 - 0.25), V(wr, win.y0, z0), V(wr, win.y1, z0), V(wr, win.y1, z0 - 0.25)), wallM);
    walls.add(quad(V(wl, win.y1, z0), V(wl, win.y1, z0 - 0.25), V(wr, win.y1, z0 - 0.25), V(wr, win.y1, z0)), wallM);
    const vm = new THREE.Mesh(new THREE.PlaneGeometry(win.w + 0.8, win.y1 - win.y0 + 0.7), new THREE.MeshBasicMaterial({ map: tex("winView", 800, 700, windowView), color: 0xffffff }));
    vm.position.set(win.x, (win.y0 + win.y1) / 2, z0 - 0.35); vm.layers.set(NOINK); R.add(vm);
    // curtains: hanging folds either side, a rod
    const curtain = col(key + "Curtain", key === "A" ? "#b8323a" : "#e0a030");
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
      const cx = win.x + sx * (win.w / 2 + 0.16 + k * 0.07);
      b.add(new THREE.CylinderGeometry(0.045, 0.06, h - 0.6, 10).translate(cx, 0.25 + (h - 0.6) / 2 + 0.1, z0 + 0.12 + 0.02 * (k % 2)), curtain);
    }
    box(b, win.x - win.w / 2 - 0.55, h - 0.3, z0 + 0.09, win.x + win.w / 2 + 0.55, h - 0.27, z0 + 0.12, col("rod", "#3a2a22"));
  }
  walls.build(R, false);
};

/** string lights: a sagging wire with small glowing bulbs from a to b */
const stringLights = (R: THREE.Object3D, b: Batch, a: V3, c: V3, n: number, sag = 0.12) => {
  const cols = [new THREE.Color(2.2, 0.6, 0.5), new THREE.Color(2.0, 1.7, 0.5), new THREE.Color(0.6, 1.5, 2.2), new THREE.Color(0.7, 2.0, 0.7)];
  const mats = cols.map((cc) => glowMat(cc));
  const wire = col("lightWire", "#2a3a2a");
  let prev: THREE.Vector3 | null = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = V(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * Math.sin(Math.PI * ((t * 4) % 1)), a[2] + (c[2] - a[2]) * t);
    if (prev) { const d = p.clone().sub(prev), L = d.length(); const g = new THREE.CylinderGeometry(0.006, 0.006, L, 4); g.translate(0, L / 2, 0); b.add(g, wire, new THREE.Matrix4().compose(prev, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mats[i % 4]); bulb.position.copy(p).add(V(0, -0.025, 0)); bulb.layers.set(NOINK); R.add(bulb);
    prev = p;
  }
};
/** a chair facing +z (yaw 0) or rotated; seat height s */
const chair = (b: Batch, x: number, z: number, yaw: number, wood: THREE.Material, s = 0.46, seatM?: THREE.Material) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const part = (g: THREE.BufferGeometry, mat: THREE.Material, px: number, py: number, pz: number) => b.add(g, mat, m.clone().multiply(new THREE.Matrix4().makeTranslation(px, py, pz)));
  part(new RoundedBoxGeometry(0.46, 0.05, 0.44, 2, 0.015), seatM ?? wood, 0, s, 0);
  for (const [dx, dz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) part(new THREE.BoxGeometry(0.04, s, 0.04), wood, dx, s / 2, dz);
  for (const dx of [-0.2, 0.2]) part(new THREE.BoxGeometry(0.04, 0.5, 0.04), wood, dx, s + 0.25, -0.2);
  part(new RoundedBoxGeometry(0.46, 0.12, 0.03, 2, 0.01), wood, 0, s + 0.42, -0.2);
  part(new RoundedBoxGeometry(0.46, 0.05, 0.03, 2, 0.01), wood, 0, s + 0.24, -0.2);
};

// ---------------- A: the living room ----------------
const buildLiving = (R: THREE.Object3D) => {
  const b = new Batch();
  shell(R, b, "A", S.ROOM_A, planksRelief("clFloorA", ["#b07a4a", "#a26c40", "#bf8a56", "#966236", "#ab7444"]),
    plasterWall("clWallA", "#e6c290", { stripe: "#dcb47e", stripeW: 56, motif: "#f0d4a8" }), woodPanel("clWainsA", "#8a5a36", { panels: 3 }), S.WIN_A);
  const Rm = S.ROOM_A;
  sign(R, null, "goBanner", 900, 260, goBanner, S.BANNER, 1.55, 0.45, 0, false);
  // the holiday tree: stacked cones, ornaments, glowing lights, a star; presents underneath
  const [tx, , tz] = S.TREE, needles = [col("treeG0", "#2a6a42"), col("treeG1", "#24603c"), col("treeG2", "#2f7448")];
  bevel(b, tx - 0.22, 0, tz - 0.22, tx + 0.22, 0.28, tz + 0.22, col("treePot", "#b8323a"), 0.04);
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.35, 8).translate(tx, 0.38, tz), col("trunk", "#5a3b2a"));
  for (let k = 0; k < 5; k++) {
    const r = 0.78 - 0.13 * k, h = 0.62, y = 0.42 + k * 0.36;
    b.add(new THREE.ConeGeometry(r, h, 14), needles[k % 3], new THREE.Matrix4().makeRotationY(hh(k, 2) * 6).setPosition(tx, y + h / 2, tz));
  }
  const ornCols = ["#d8423a", "#e8c45a", "#4a7ad8", "#e8e8f0", "#b067d8"];
  for (let i = 0; i < 26; i++) {
    const y = 0.55 + 1.65 * hh(i, 3), r = (0.78 - 0.13 * ((y - 0.42) / 0.36)) * (1 - ((y - 0.42) % 0.36) / 0.62) * 0.92 + 0.03, a = hh(i, 4) * 6.28;
    b.add(new THREE.SphereGeometry(0.045, 10, 8), col("orn" + (i % 5), ornCols[i % 5]), new THREE.Matrix4().makeTranslation(tx + r * Math.cos(a), y, tz + r * Math.sin(a)));
  }
  const bulbCols = [new THREE.Color(2.4, 1.9, 0.6), new THREE.Color(2.4, 0.7, 0.5), new THREE.Color(0.6, 1.6, 2.4)];
  for (let i = 0; i < 34; i++) {
    const y = 0.6 + 1.6 * hh(i, 5), r = Math.max(0.08, (0.8 - 0.13 * ((y - 0.42) / 0.36)) * (1 - ((y - 0.42) % 0.36) / 0.62)), a = hh(i, 6) * 6.28;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), glowMat(bulbCols[i % 3])); m.position.set(tx + r * Math.cos(a), y, tz + r * Math.sin(a)); m.layers.set(NOINK); R.add(m);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat(new THREE.Color(2.6, 2.1, 0.7))); star.position.set(tx, 2.38, tz); star.layers.set(NOINK); R.add(star);
  sprite(R, [tx, 2.38, tz + 0.05], 0.6, new THREE.Color(1, 0.8, 0.35), 0.8);
  sprite(R, [tx, 1.2, tz + 0.2], 2.0, new THREE.Color(0.55, 0.42, 0.25), 0.5);
  const gift = (x: number, z: number, w: number, h: number, c: string, rib: string) => {
    bevel(b, x - w / 2, 0, z - w / 2, x + w / 2, h, z + w / 2, col("gift" + c, c), 0.02);
    box(b, x - 0.02, 0.001, z - w / 2 - 0.002, x + 0.02, h + 0.004, z + w / 2 + 0.002, col("rib" + rib, rib));
    box(b, x - w / 2 - 0.002, 0.001, z - 0.02, x + w / 2 + 0.002, h + 0.004, z + 0.02, col("rib" + rib, rib));
  };
  gift(tx - 0.55, tz + 0.45, 0.32, 0.24, "#2f7ad8", "#e8c45a"); gift(tx - 0.15, tz + 0.62, 0.26, 0.3, "#d8423a", "#f4f1ea"); gift(tx + 0.4, tz + 0.5, 0.36, 0.2, "#6ab04c", "#d8423a");
  // the fireplace between the window and the tree: brick surround, mantel, stockings, fire glow
  const fx = 1.35, fz = Rm.z0;
  const brick = sm("clBrick", brickRelief("clBrickR", ["#b8583a", "#a84a30", "#c4664a"]), 1, 1);
  bevel(b, fx - 0.62, 0, fz, fx + 0.62, 1.08, fz + 0.32, brick, 0.02);
  box(b, fx - 0.36, 0.06, fz + 0.2, fx + 0.36, 0.62, fz + 0.33, col("hearth", "#1a1214"));
  bevel(b, fx - 0.75, 1.08, fz, fx + 0.75, 1.16, fz + 0.42, sm("clMantel", woodPanel("clMantelW", "#7a4f30", { panels: 2 }), 1, 1), 0.02);
  bevel(b, fx - 0.7, 0, fz + 0.32, fx + 0.7, 0.05, fz + 0.62, col("hearthStone", "#8a8278"), 0.01);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8).rotateZ(Math.PI / 2).translate(fx - 0.06 + 0.04 * (k % 2), 0.1 + 0.07 * k, fz + 0.28), col("log", "#5a3b2a"));
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 8), glowMat(new THREE.Color(2.6, 1.2, 0.3))); fire.position.set(fx, 0.38, fz + 0.27); fire.layers.set(NOINK); R.add(fire);
  sprite(R, [fx, 0.4, fz + 0.38], 1.2, new THREE.Color(1.0, 0.5, 0.15), 0.9);
  lampPool(R, fx, fz + 1.1, 1.1, new THREE.Color(0.5, 0.25, 0.08));
  ["#d8423a", "#2f9a4a", "#2f7ad8"].forEach((c, i) => {
    const x = fx - 0.45 + i * 0.45;
    bevel(b, x - 0.07, 0.72, fz + 0.4, x + 0.07, 1.06, fz + 0.45, col("stock" + c, c), 0.03);
    bevel(b, x - 0.07, 0.72, fz + 0.4, x + 0.15, 0.82, fz + 0.45, col("stock" + c, c), 0.03);
    bevel(b, x - 0.08, 0.98, fz + 0.39, x + 0.08, 1.06, fz + 0.46, col("stockCuff", "#f4f1ea"), 0.02);
  });
  for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10).translate(fx - 0.5 + 0.25 * k, 1.24, fz + 0.2), col("candle", "#f4efe4"));
  stringLights(R, b, [fx - 0.75, 1.17, fz + 0.43], [fx + 0.75, 1.17, fz + 0.43], 10, 0.05);
  // the sofa (Mom and Dad sit on it), Grandpa's armchair with a side table and lamp
  const So = S.SOFA, fabric = sm("clSofa", quiltRelief("clSofaQ", ["#3f7a8a", "#38707e", "#447f8f"], { n: 6 }), 1, 1), dk = col("sofaDark", "#2f5a66");
  bevel(b, So.x0, 0.1, So.z0, So.x1, So.seat - 0.08, So.z1, fabric, 0.06);
  bevel(b, So.x0 + 0.12, So.seat - 0.1, So.z0 + 0.18, So.x1 - 0.12, So.seat, So.z1, fabric, 0.05);
  bevel(b, So.x0, 0.1, So.z0, So.x1, 0.92, So.z0 + 0.22, fabric, 0.08);
  for (const x of [So.x0, So.x1 - 0.18]) bevel(b, x, 0.1, So.z0, x + 0.18, 0.66, So.z1, fabric, 0.07);
  for (const x of [So.x0 + 0.05, So.x1 - 0.1]) box(b, x, 0, So.z1 - 0.12, x + 0.05, 0.1, So.z1 - 0.07, dk);
  bevel(b, So.x0 + 0.3, So.seat, So.z0 + 0.2, So.x0 + 0.7, So.seat + 0.34, So.z0 + 0.34, col("pillowR", "#d8423a"), 0.06);
  bevel(b, So.x1 - 0.7, So.seat, So.z0 + 0.2, So.x1 - 0.3, So.seat + 0.34, So.z0 + 0.34, col("pillowY", "#e8c45a"), 0.06);
  const [ax, , az] = S.ARMCHAIR, leather = sm("clArm", quiltRelief("clArmQ", ["#9a5a3a", "#8e5234", "#a6643e"], { n: 3 }), 1, 1);
  bevel(b, ax - 0.48, 0.1, az - 0.42, ax + 0.48, 0.42, az + 0.4, leather, 0.06);
  bevel(b, ax - 0.48, 0.1, az - 0.42, ax + 0.48, 1.12, az - 0.2, leather, 0.1);
  for (const s of [-1, 1]) bevel(b, ax + s * 0.48 - (s > 0 ? 0.16 : 0), 0.1, az - 0.42, ax + s * 0.48 + (s < 0 ? 0.16 : 0), 0.68, az + 0.42, leather, 0.08);
  for (const [dx, dz] of [[-0.4, -0.35], [0.36, -0.35], [-0.4, 0.33], [0.36, 0.33]]) box(b, ax + dx, 0, az + dz, ax + dx + 0.05, 0.1, az + dz + 0.05, col("armLeg", "#3a2418"));
  bevel(b, ax - 0.28, 0.42, az - 0.2, ax + 0.28, 0.47, az + 0.36, col("blanketA", "#e8c45a"), 0.03); // a knitted throw on the seat
  const tbl = sm("clSideTbl", woodPanel("clSideTblW", "#7a4f30", { panels: 2 }), 1, 1);
  bevel(b, ax - 1.02, 0, az - 0.2, ax - 0.62, 0.58, az + 0.2, tbl, 0.02);
  b.add(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 14).translate(ax - 0.82, 0.6, az), col("brass", "#c9a24a"));
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8).translate(ax - 0.82, 0.77, az), col("brass", "#c9a24a"));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.22, 16, 1, true).translate(ax - 0.82, 1.02, az), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.7), side: THREE.DoubleSide }));
  shade.layers.set(NOINK); R.add(shade);
  sprite(R, [ax - 0.82, 1.0, az + 0.05], 1.0, new THREE.Color(1.0, 0.72, 0.36));
  lampPool(R, ax - 0.4, az + 0.4, 1.3, new THREE.Color(0.45, 0.3, 0.12));
  // the rug, toy blocks and a ball on it (foreground for the low lenses), string lights along the cornice
  b.add(floorQ(-1.6, 1.6, -1.9, 0.4, 0.012, 1, 1), sm("clRug", rugRelief("clRugR", "#b8423a", "#2f4a7a", "#f2d48a"), 1, 1));
  [["#d8423a", 0.9, 0.15], ["#2f7ad8", 1.05, 0.25], ["#e8c45a", 0.97, 0.2], ["#6ab04c", -1.25, -0.1], ["#b067d8", -1.1, 0.05]].forEach(([c, x, z], i) =>
    bevel(b, (x as number) - 0.05, 0.012 + (i === 2 ? 0.1 : 0), (z as number) - 0.05, (x as number) + 0.05, 0.112 + (i === 2 ? 0.1 : 0), (z as number) + 0.05, col("block" + c, c as string), 0.012));
  b.add(new THREE.SphereGeometry(0.09, 14, 10).translate(-0.3, 0.1, 0.55), col("ball", "#e8c45a"));
  stringLights(R, b, [Rm.x0 + 0.1, 2.56, Rm.z0 + 0.06], [Rm.x1 - 0.1, 2.56, Rm.z0 + 0.06], 34, 0.08);
  // a plant by the window, wall frames
  prop(b, {}, "plant_bushDetailed", -2.05, 0, Rm.z0 + 0.4, 0.95);
  b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 14).translate(-2.05, 0.15, Rm.z0 + 0.4), col("pot", "#c8643f"));
  for (const [x, y, w, h, c] of [[-3.3, 1.55, 0.5, 0.62, "#c4d8e8"], [-3.3, 2.2, 0.4, 0.3, "#e8d4c4"], [3.6, 1.65, 0.5, 0.5, "#d4e8c4"]] as const) {
    bevel(b, x - w / 2, y - h / 2, Rm.z0, x + w / 2, y + h / 2, Rm.z0 + 0.04, col("frameW", "#6a4228"), 0.01);
    box(b, x - w / 2 + 0.05, y - h / 2 + 0.05, Rm.z0 + 0.04, x + w / 2 - 0.05, y + h / 2 - 0.05, Rm.z0 + 0.045, col("art" + c, c));
  }
  b.build(R, true);
  lampPool(R, S.WIN_A.x, Rm.z0 + 1.0, 1.0, new THREE.Color(0.08, 0.12, 0.24));
};

// ---------------- B: the dining room ----------------
const buildDining = (R: THREE.Object3D) => {
  const b = new Batch();
  shell(R, b, "B", S.ROOM_B, planksRelief("clFloorB", ["#9a6a42", "#8e5e38", "#a87448", "#845632"]),
    plasterWall("clWallB", "#9ab88a", { stripe: "#8eac7e", stripeW: 70, motif: "#b4cca4" }), woodPanel("clWainsB", "#f2ead8", { panels: 3 }), S.WIN_B);
  const Rm = S.ROOM_B, T = S.TABLE, wood = sm("clTableW", woodPanel("clTableWP", "#8a5a36", { panels: 4 }), 1, 1);
  // the table: top, legs, a white cloth with a red runner
  bevel(b, T.x0, T.top - 0.05, T.z0, T.x1, T.top, T.z1, wood, 0.015);
  for (const [x, z] of [[T.x0 + 0.08, T.z0 + 0.08], [T.x1 - 0.13, T.z0 + 0.08], [T.x0 + 0.08, T.z1 - 0.13], [T.x1 - 0.13, T.z1 - 0.13]]) box(b, x, 0, z, x + 0.05, T.top - 0.05, z + 0.05, wood);
  bevel(b, T.x0 - 0.06, T.top, T.z0 - 0.06, T.x1 + 0.06, T.top + 0.006, T.z1 + 0.06, col("cloth", "#f6f2ea"), 0.003);
  for (const z of [T.z0 - 0.06, T.z1 + 0.06]) box(b, T.x0 - 0.06, T.top - 0.16, z - 0.003, T.x1 + 0.06, T.top, z + 0.003, col("cloth", "#f6f2ea"));
  box(b, T.x0 + 0.1, T.top + 0.006, (T.z0 + T.z1) / 2 - 0.13, T.x1 - 0.1, T.top + 0.01, (T.z0 + T.z1) / 2 + 0.13, col("runner", "#b8323a"));
  // plates, glasses, the roast, the bowl of peas, candles
  const plate = col("plate", "#ffffff"), rim = col("plateRim", "#4a7ab0"), glass = new THREE.MeshLambertMaterial({ color: "#d8ecf6", transparent: true, opacity: 0.55 });
  const setting = (x: number, z: number) => {
    b.add(new THREE.CylinderGeometry(0.13, 0.11, 0.02, 20).translate(x, T.top + 0.02, z), plate);
    b.add(new THREE.TorusGeometry(0.115, 0.008, 6, 20).rotateX(Math.PI / 2).translate(x, T.top + 0.03, z), rim);
    b.add(new THREE.SphereGeometry(0.05, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(x - 0.03, T.top + 0.03, z + 0.01), col("mash", "#f2e2b0"));
    for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.012, 6, 5), col("pea", "#5aa040"), new THREE.Matrix4().makeTranslation(x + 0.04 + 0.02 * (k % 3), T.top + 0.04, z - 0.02 + 0.02 * Math.floor(k / 3)));
    const gm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 14), glass); gm.position.set(x + 0.17, T.top + 0.07, z - 0.08); gm.layers.set(NOINK); R.add(gm);
  };
  for (const [x, z] of [[S.MOM_B[0], T.z0 + 0.18], [S.GP_B[0], T.z0 + 0.18], [S.DAD_B[0], T.z0 + 0.18], [T.x0 + 0.2, (T.z0 + T.z1) / 2], [T.x1 - 0.15, T.z1 - 0.15]]) setting(x, z);
  b.add(new THREE.CylinderGeometry(0.24, 0.2, 0.03, 24).translate(300.0, T.top + 0.025, -1.32), col("platter", "#f4efe4"));
  b.add(new THREE.SphereGeometry(0.15, 16, 12).scale(1.3, 0.75, 1).translate(300.0, T.top + 0.12, -1.32), col("roast", "#b8683a"));
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 8).rotateZ(s * 1.1).translate(300.0 + s * 0.2, T.top + 0.12, -1.32), col("roast", "#b8683a"));
  b.add(new THREE.CylinderGeometry(0.11, 0.08, 0.08, 18).translate(299.45, T.top + 0.05, -1.25), col("bowl", "#e8c45a"));
  b.add(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1).translate(299.45, T.top + 0.085, -1.25), col("peaHeap", "#5aa040"));
  for (const x of [299.7, 300.35]) {
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10).translate(x, T.top + 0.12, -1.48), col("candleR", "#d8423a"));
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.05, 6), glowMat(new THREE.Color(2.6, 1.8, 0.6))); fl.position.set(x, T.top + 0.26, -1.48); fl.layers.set(NOINK); R.add(fl);
    sprite(R, [x, T.top + 0.27, -1.47], 0.35, new THREE.Color(1.0, 0.7, 0.3));
  }
  // chairs: three behind the table, one at the left end (the kid), one at the front right (the brother)
  const chairM = sm("clChair", woodPanel("clChairW", "#6a4228", { panels: 2 }), 1, 1), cushion = col("cushion", "#b8323a");
  for (const x of [S.MOM_B[0], S.GP_B[0], S.DAD_B[0]]) chair(b, x, S.MOM_B[2] - 0.02, 0, chairM, 0.46, cushion);
  chair(b, S.KID_B[0], S.KID_B[2] - 0.27, 0, chairM, S.KID_CHAIR_SEAT, cushion);
  chair(b, S.BRO_B[0], S.BRO_B[2] - 0.27, 0, chairM, 0.46, cushion);
  // the high chair at the right end: tall legs, a seat, a tray
  const [hx, , hz] = S.HCHAIR, hcM = col("highChair", "#f4f1ea"), hcT = col("hcTray", "#e8c45a");
  for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) b.add(new THREE.CylinderGeometry(0.02, 0.025, S.HCHAIR_SEAT, 8).translate(hx + dx, S.HCHAIR_SEAT / 2, hz + dz), hcM);
  bevel(b, hx - 0.2, S.HCHAIR_SEAT - 0.04, hz - 0.2, hx + 0.2, S.HCHAIR_SEAT, hz + 0.18, hcM, 0.02);
  bevel(b, hx - 0.2, S.HCHAIR_SEAT, hz - 0.22, hx + 0.2, S.HCHAIR_SEAT + 0.45, hz - 0.18, hcM, 0.03);
  bevel(b, hx - 0.25, S.HCHAIR_SEAT + 0.18, hz + 0.14, hx + 0.25, S.HCHAIR_SEAT + 0.22, hz + 0.34, hcT, 0.03);
  b.add(new THREE.CylinderGeometry(0.06, 0.05, 0.03, 14).translate(hx + 0.08, S.HCHAIR_SEAT + 0.235, hz + 0.25), col("babyBowl", "#4ac3ff"));
  // the pendant lamp over the table, the sideboard with plates, a wreath
  b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.7, 4).translate(300.0, Rm.h - 0.35, -1.3), col("cord", "#2a2a30"));
  const pend = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 18, 1, true).translate(300.0, Rm.h - 0.82, -1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.1, 0.6), side: THREE.DoubleSide }));
  pend.layers.set(NOINK); R.add(pend);
  sprite(R, [300.0, Rm.h - 0.92, -1.3], 1.4, new THREE.Color(1.0, 0.75, 0.4), 0.8);
  lampPool(R, 300.0, -1.3, 1.6, new THREE.Color(0.4, 0.28, 0.1), T.top + 0.012);
  lampPool(R, 300.0, -0.6, 2.2, new THREE.Color(0.25, 0.16, 0.06));
  const sb = sm("clSideboard", woodPanel("clSideboardW", "#6a4228", { panels: 3 }), 1, 1);
  bevel(b, 296.3, 0, Rm.z0, 298.0, 0.85, Rm.z0 + 0.45, sb, 0.02);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 20).rotateX(Math.PI / 2 - 0.25).translate(296.6 + 0.4 * k, 1.0, Rm.z0 + 0.1), k % 2 ? plate : col("plateBlue", "#4a7ab0"));
  b.add(new THREE.TorusGeometry(0.28, 0.08, 10, 24).translate(298.6, 1.75, Rm.z0 + 0.06), col("wreath", "#2a6a42"));
  for (let k = 0; k < 8; k++) b.add(new THREE.SphereGeometry(0.035, 8, 6), col("berry", "#d8423a"), new THREE.Matrix4().makeTranslation(298.6 + 0.3 * Math.cos(k * 0.785), 1.75 + 0.3 * Math.sin(k * 0.785), Rm.z0 + 0.13));
  bevel(b, 298.5, 1.38, Rm.z0 + 0.06, 298.7, 1.5, Rm.z0 + 0.12, col("bow", "#d8423a"), 0.03);
  prop(b, {}, "plant_bushDetailed", 303.4, 0, Rm.z0 + 0.4, 1.0);
  b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 14).translate(303.4, 0.15, Rm.z0 + 0.4), col("pot", "#c8643f"));
  stringLights(R, b, [Rm.x0 + 0.1, 2.56, Rm.z0 + 0.06], [Rm.x1 - 0.1, 2.56, Rm.z0 + 0.06], 30, 0.08);
  b.add(floorQ(298.2, 302.2, -2.7, -0.1, 0.01, 1, 1), sm("clRugB", rugRelief("clRugBR", "#2f4a7a", "#b8423a", "#f2d48a"), 1, 1));
  b.build(R, true);
};

// ---------------- C: the brain cutaway stage ----------------
const buildBrainStage = (R: THREE.Object3D) => {
  const b = new Batch(), x = S.BRAIN.c[0];
  b.add(floorQ(x - 14, x + 14, -8, 8, 0.0, 7, 4), sm("clStage", metalPlate("clStageP", "#3a2f5a"), 1, 1));
  b.add(quad(V(x - 14, 0, -2.2), V(x + 14, 0, -2.2), V(x + 14, 9, -2.2), V(x - 14, 9, -2.2), 7, 3), sm("clStageBack", plasterWall("clStageBackP", "#2c2650", { stripe: "#332c5c", stripeW: 90 }), 1, 1));
  b.build(R, true);
  sprite(R, [x, 2.2, -1.5], 7, new THREE.Color(0.55, 0.35, 0.75), 0.9);
  sprite(R, [x + 0.15, 1.9, -0.6], 3.5, new THREE.Color(0.7, 0.5, 0.3), 0.6);
};

// ---------------- D: the hallway ----------------
export type Hall = { drawer: THREE.Group };
const buildHall = (R: THREE.Object3D): Hall => {
  const b = new Batch(), H = S.HALL;
  shell(R, b, "D", { x0: H.x0, x1: H.x1, z0: H.z0, z1: 4.0, h: H.h }, planksRelief("clFloorD", ["#a87448", "#9a6a42", "#b47e50", "#8e5e38"]),
    plasterWall("clWallD", "#efe0c0", { stripe: "#e6d4b0", stripeW: 48, motif: "#f6ead0" }), woodPanel("clWainsD", "#6a8a9a", { panels: 3 }));
  b.add(floorQ(H.x0 + 0.5, H.x1 - 0.5, -1.15, -0.25, 0.01, 1, 1), sm("clRunner", rugRelief("clRunnerR", "#7a3a5a", "#2f4a5a", "#e8c45a"), 1, 1));
  // the mirror frame (the glass is a cast card)
  const M = S.MIRROR, gold = col("mirrorGold", "#c9a24a");
  bevel(b, M.c[0] - M.w / 2 - 0.07, M.c[1] - M.h / 2 - 0.07, H.z0, M.c[0] + M.w / 2 + 0.07, M.c[1] + M.h / 2 + 0.07, H.z0 + 0.035, gold, 0.02);
  // the console table under it; its drawer slides out (L14)
  const C = S.CONSOLE, cw = sm("clConsole", woodPanel("clConsoleW", "#7a4f30", { panels: 3 }), 1, 1);
  bevel(b, C.x0, C.h - 0.05, C.z0, C.x1, C.h, C.z1, cw, 0.015);
  for (const x of [C.x0 + 0.03, C.x1 - 0.08]) for (const z of [C.z0 + 0.02, C.z1 - 0.07]) box(b, x, 0, z, x + 0.05, C.h - 0.05, z + 0.05, cw);
  box(b, C.x0 + 0.03, C.h - 0.2, C.z0 + 0.02, C.x0 + 0.25, C.h - 0.05, C.z1 - 0.02, cw);
  box(b, C.x1 - 0.25, C.h - 0.2, C.z0 + 0.02, C.x1 - 0.03, C.h - 0.05, C.z1 - 0.02, cw);
  b.add(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 14).translate(C.x1 - 0.2, C.h + 0.015, C.z0 + 0.18), col("brass", "#c9a24a"));
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8).translate(C.x1 - 0.2, C.h + 0.17, C.z0 + 0.18), col("brass", "#c9a24a"));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 16, 1, true).translate(C.x1 - 0.2, C.h + 0.4, C.z0 + 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.7), side: THREE.DoubleSide }));
  shade.layers.set(NOINK); R.add(shade);
  sprite(R, [C.x1 - 0.2, C.h + 0.38, C.z0 + 0.25], 0.9, new THREE.Color(1.0, 0.72, 0.36));
  lampPool(R, C.x1 - 0.2, C.z1 + 0.5, 1.2, new THREE.Color(0.45, 0.3, 0.12));
  b.add(new THREE.SphereGeometry(0.06, 10, 8).scale(1, 0.6, 1).translate(C.x0 + 0.25, C.h + 0.03, C.z0 + 0.22), col("keysBowl", "#4a7ab0"));
  const drawer = new THREE.Group(), db = new Batch();
  bevel(db, C.x0 + 0.27, C.h - 0.19, C.z0 + 0.04, C.x1 - 0.27, C.h - 0.06, C.z1 + 0.01, cw, 0.01);
  bevel(db, C.x0 + 0.3, C.h - 0.07, C.z0 + 0.06, C.x1 - 0.3, C.h - 0.065, C.z1 - 0.03, col("drawerIn", "#5a3420"), 0.003);
  db.add(new THREE.SphereGeometry(0.02, 8, 6), col("brassKnob", "#c9a24a"), new THREE.Matrix4().makeTranslation((C.x0 + C.x1) / 2, C.h - 0.125, C.z1 + 0.025));
  db.build(drawer);
  drawer.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.matrixAutoUpdate = true; });
  R.add(drawer);
  // the family photo wall
  S.FRAMES.forEach((fr) => sign(R, b, "photo_" + fr.who, 300, 380, (p) => photoFrame(p, fr.who, -2.1), fr.at, 0.5, 0.63, 0, false));
  // coat hooks with coats, a plant, the front door at the right end
  bevel(b, -596.6, 1.62, H.z0, -595.8, 1.7, H.z0 + 0.05, col("hookRail", "#6a4228"), 0.01);
  [["#3f6aa8", -596.45], ["#d8423a", -596.0]].forEach(([c, x]) => bevel(b, (x as number) - 0.17, 0.85, H.z0 + 0.03, (x as number) + 0.17, 1.62, H.z0 + 0.16, col("coat" + c, c as string), 0.08));
  prop(b, {}, "plant_bushDetailed", -603.9, 0, H.z0 + 0.35, 0.95);
  b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 14).translate(-603.9, 0.15, H.z0 + 0.35), col("pot", "#c8643f"));
  stringLights(R, b, [H.x0 + 0.1, 2.56, H.z0 + 0.06], [H.x1 - 0.1, 2.56, H.z0 + 0.06], 30, 0.08);
  b.build(R, true);
  return { drawer };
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
  private hall: Hall;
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
    R.add(this.hemi, this.sun, this.sun.target);
    buildLiving(R);
    buildDining(R);
    buildBrainStage(R);
    this.hall = buildHall(R);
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
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 4, 7, 30);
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

    // ---- the console drawer slides out (L14) ----
    const dk = id === 4 ? S.smooth((f - S.DRAWER0) / 10) : 0;
    this.hall.drawer.position.set(0, 0, 0.3 * dk);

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
    void FPS;
    return focus;
  }
}
export type { V3 };
