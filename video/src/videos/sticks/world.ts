// "The Stick That Caught a Thief" as one three.js scene with two places, far apart on the map:
//   A (origin)  the throne hall: a marble floor with an inlaid border, red sandstone walls over a carved marble dado,
//               glowing jali screens with sun shafts and light pools, two rows of octagonal pillars with cusped
//               arches, the dais with the throne and its canopy in front of a painted niche, the ring on its velvet
//               cushion with the ROYAL RING plaque, a carpet runner to the entrance arch (garden view), hanging brass
//               lanterns, palms and urns, the storeroom alcove (shelves of pots, rolled carpets, sacks, the chest whose
//               lid is flung open) and the numbered stick rack with its gold thread and ten sticks
//   B (x 300)   the servants' quarters at night: a tiled floor, whitewashed walls, the barred window with the moon,
//               two rows of mats with pillows and quilts, wooden posts (KC peeks from behind one), wall niches with
//               oil lamps, a water pot, clothes on pegs, the thief's stool with the candle that burns down
// Every surface near a lens is a Look v2 painter with relief (shared/surface.ts). update(id, f, camera) poses the camera,
// the moving set pieces (the chest lid, the ring, the sticks, the candle, the pillow) and the cast (cast.ts).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad, prop } from "./build";
import { ctex } from "./paint";
import { planksRelief, plasterWall, woodPanel, rugRelief, quiltRelief, brickRelief, pavingRelief, marbleRelief, persianRug, ashlarRelief, surf, surfRep, Surface } from "../../shared/surface";
import { petals, standLamp, blindArch, dadoPanels, coffer, Motes, Smoke } from "./detail";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { throneNiche, ringPlaque, rackFront, jali, nightView, dayView, dawnView } from "./stoon";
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

const shaftTex = () => ctex("shaftGrad", 64, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.0)"); gr.addColorStop(0.15, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0.0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.5, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
});
/** a sun shaft: two crossed additive quads from `a` (the window) down to `b` (the floor), width w */
const shaft = (R: THREE.Object3D, a: V3, b: V3, w: number, c: THREE.Color, op = 0.5) => {
  const A = V(...a), Bv = V(...b), mid = A.clone().add(Bv).multiplyScalar(0.5), len = A.distanceTo(Bv);
  const dir = Bv.clone().sub(A).normalize();
  const mat = new THREE.MeshBasicMaterial({ map: shaftTex(), color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const g = new THREE.Group();
  for (const r of [0, Math.PI / 2]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mat); m.rotation.y = r; m.layers.set(NOINK); g.add(m); }
  g.position.copy(mid); g.quaternion.setFromUnitVectors(V(0, -1, 0), dir); R.add(g);
  return g;
};
const lathe = (pts: [number, number][], seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
/** a clay pot: lathe profile, terracotta, an incised band */
const pot = (b: Batch, x: number, y: number, z: number, s: number, c = "#b8643f") => {
  b.add(lathe([[0.0, 0], [0.16, 0.01], [0.24, 0.12], [0.26, 0.24], [0.2, 0.38], [0.11, 0.44], [0.12, 0.5], [0.0, 0.5]]).scale(s, s, s).translate(x, y, z), col("pot" + c, c));
  b.add(new THREE.TorusGeometry(0.255 * s, 0.012 * s, 5, 18).rotateX(Math.PI / 2).translate(x, y + 0.24 * s, z), col("potBand", "#7a3a22"));
};
/** a wall/floor shell with an optional opening in the front wall (z1) and in the back wall (z0) */
const shell = (R: THREE.Object3D, b: Batch, key: string, Rm: { x0: number; x1: number; z0: number; z1: number; h: number }, floor: Surface, wall: Surface, wains: Surface,
  o: { win?: { x: number; w: number; y0: number; y1: number }; view?: (p: Pen) => void; door?: { x: number; w: number; h: number }; doorView?: (p: Pen) => void; WT?: number; wainsCol?: string } = {}) => {
  const walls = new Batch(), { x0, x1, z0, z1, h } = Rm, WT = o.WT ?? 0.9;
  b.add(floorQ(x0, x1, z0, z1, 0.0, (x1 - x0) / 2, (z1 - z0) / 2), sm(key + "Floor", floor, 1, 1));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.4, z1 - z0 + 0.4).rotateX(Math.PI / 2), col(key + "ceiling", key === "A" ? "#d8b48a" : "#cfc2a8"));
  ceil.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); ceil.castShadow = false; ceil.receiveShadow = false; R.add(ceil);
  const wallM = sm(key + "Wall", wall, 1, 1), wainM = sm(key + "Wains", wains, 1, 1);
  const strip = (ax: number, az: number, bx: number, bz: number, ya: number, yb: number, m: THREE.Material) => {
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 1e-3 || yb - ya < 1e-3) return;
    walls.add(quad(V(ax, ya, az), V(bx, ya, bz), V(bx, yb, bz), V(ax, yb, az), L / 2, (yb - ya) / 2), m);
  };
  const holed = (ax: number, bx: number, z: number, hole: { l: number; r: number; y0: number; y1: number } | null, flip: boolean) => {
    for (const [ya, yb, m] of [[0, WT, wainM], [WT, h, wallM]] as const) {
      const S2 = (p: number, q: number, y0: number, y1: number) => (flip ? strip(q, z, p, z, y0, y1, m) : strip(p, z, q, z, y0, y1, m));
      if (!hole) { S2(ax, bx, ya, yb); continue; }
      S2(ax, hole.l, ya, yb); S2(hole.r, bx, ya, yb);
      if (yb <= hole.y0) S2(hole.l, hole.r, ya, yb);
      else { if (ya < hole.y0) S2(hole.l, hole.r, ya, hole.y0); S2(hole.l, hole.r, Math.max(ya, hole.y1), yb); }
    }
  };
  holed(x0, x1, z0, o.win ? { l: o.win.x - o.win.w / 2, r: o.win.x + o.win.w / 2, y0: o.win.y0, y1: o.win.y1 } : null, false);
  holed(x0, x1, z1, o.door ? { l: o.door.x - o.door.w / 2, r: o.door.x + o.door.w / 2, y0: 0, y1: o.door.h } : null, true);
  for (const [ya, yb, m] of [[0, WT, wainM], [WT, h, wallM]] as const) { strip(x0, z1, x0, z0, ya, yb, m); strip(x1, z0, x1, z1, ya, yb, m); }
  const trim = col(key + "trim", key === "A" ? "#f2ead8" : "#8a5a36"), dark = col(key + "skirt", key === "A" ? "#9a4a32" : "#5a3a26");
  for (const [ax, az, bx2, bz] of [[x0, z0, x1, z0 + 0.03], [x0, z0, x0 + 0.03, z1], [x1 - 0.03, z0, x1, z1], [x0, z1 - 0.03, x1, z1]] as const) {
    bevel(b, ax, 0, az, bx2, 0.14, bz + (bz === az ? 0.03 : 0), dark, 0.01);
    bevel(b, ax, WT - 0.03, az, bx2, WT + 0.05, bz + (bz === az ? 0.04 : 0), trim, 0.012);
    bevel(b, ax, h - 0.16, az, bx2, h, bz + (bz === az ? 0.06 : 0), trim, 0.015);
  }
  if (o.win) {
    const w = o.win, wl = w.x - w.w / 2, wr = w.x + w.w / 2, frame = col(key + "winFrame", "#6a4228");
    bevel(b, wl - 0.1, w.y0 - 0.08, z0 - 0.02, wr + 0.1, w.y0, z0 + 0.16, frame, 0.015);
    bevel(b, wl - 0.1, w.y1, z0 - 0.02, wr + 0.1, w.y1 + 0.1, z0 + 0.08, frame, 0.012);
    for (const x of [wl - 0.1, wr]) bevel(b, x, w.y0, z0 - 0.02, x + 0.1, w.y1, z0 + 0.08, frame, 0.012);
    for (let k = 1; k < 5; k++) b.add(new THREE.CylinderGeometry(0.016, 0.016, w.y1 - w.y0, 8).translate(wl + (w.w * k) / 5, (w.y0 + w.y1) / 2, z0 - 0.06), col("bars", "#3a3a40"));
    walls.add(quad(V(wl, w.y0, z0), V(wl, w.y0, z0 - 0.3), V(wl, w.y1, z0 - 0.3), V(wl, w.y1, z0)), wallM);
    walls.add(quad(V(wr, w.y0, z0 - 0.3), V(wr, w.y0, z0), V(wr, w.y1, z0), V(wr, w.y1, z0 - 0.3)), wallM);
    walls.add(quad(V(wl, w.y1, z0), V(wl, w.y1, z0 - 0.3), V(wr, w.y1, z0 - 0.3), V(wr, w.y1, z0)), wallM);
    walls.add(quad(V(wl, w.y0, z0 - 0.3), V(wl, w.y0, z0), V(wr, w.y0, z0), V(wr, w.y0, z0 - 0.3)), wallM);
    const vm = new THREE.Mesh(new THREE.PlaneGeometry(w.w + 1.2, w.y1 - w.y0 + 1.0), new THREE.MeshBasicMaterial({ map: tex(key + "winView", 800, 700, o.view!), color: 0xffffff }));
    vm.position.set(w.x, (w.y0 + w.y1) / 2, z0 - 0.5); vm.layers.set(NOINK); R.add(vm);
  }
  if (o.door) { // the entrance arch: thick reveals, a marble frame, the garden view beyond
    const d = o.door, dl = d.x - d.w / 2, dr = d.x + d.w / 2, mar = col("archMarble", "#f2ead8");
    for (const x of [dl - 0.3, dr]) bevel(b, x, 0, z1 - 0.1, x + 0.3, d.h + 0.3, z1 + 0.45, mar, 0.03);
    bevel(b, dl - 0.3, d.h, z1 - 0.1, dr + 0.3, d.h + 0.42, z1 + 0.45, mar, 0.03);
    const vm = new THREE.Mesh(new THREE.PlaneGeometry(d.w + 3, d.h + 2.5), new THREE.MeshBasicMaterial({ map: tex(key + "doorView", 800, 700, o.doorView!), color: new THREE.Color(1.15, 1.12, 1.05) }));
    vm.position.set(d.x, d.h / 2 + 0.9, z1 + 1.6); vm.rotation.y = Math.PI; vm.layers.set(NOINK); R.add(vm);
    b.add(floorQ(dl - 1.5, dr + 1.5, z1, z1 + 1.6, 0.0, 2, 1), sm(key + "Floor", floor, 1, 1));
  }
  walls.build(R, false);
};

// ---------------- A: the throne hall ----------------
export type Hall = { lid: THREE.Group; ring: THREE.Group; sticks: THREE.Mesh[]; shaftsDay: THREE.Object3D[]; shaftsDawn: THREE.Object3D[]; rack: THREE.Group; smoke: Smoke; motes: Motes; flames: THREE.Object3D[] };
const stickGeo = (() => { const g = new THREE.CylinderGeometry(0.019, 0.022, 1, 10); g.translate(0, 0.5, 0); return g; })();
const barkMat = () => lam("bark", () => surf(surfRep(planksRelief("bark", ["#9a6a3e", "#8a5a34", "#a8784a"], { size: 512, rows: 3 }), 0.25, 2), {}));
const buildHall = (R: THREE.Object3D): Hall => {
  const b = new Batch(), H = S.HALL;
  // (12-12 detail pass) veined marble with inlaid stars, big ashlar blocks instead of brick-sized courses
  const marble = marbleRelief("stMarbleA", "#f4efe6", "#8a8a9a", "#2f6a5a", { tiles: 4 });
  const sandstone = ashlarRelief("stAshlarA", ["#c8704a", "#bc6440", "#d07a52", "#b85e3c"], { cols: 2, rows: 3, mortar: "#e6b08a" });
  shell(R, b, "A", H, marble, sandstone, plasterWall("stDadoA", "#f2ead8", { stripe: "#e8dcc4", stripeW: 64, motif: "#d4a85a" }),
    { door: { x: 0, w: 2.6, h: 3.4 }, doorView: dayView, WT: 1.1 });
  // inlaid border bands in the marble (dark green + gold), the carpet runner to the dais
  const inlay = col("inlayG", "#2f6a5a"), gold = col("gold", "#d8b04a");
  for (const z of [-4.8, 5.6]) box(b, H.x0 + 0.4, 0.003, z - 0.05, H.x1 - 0.4, 0.008, z + 0.05, inlay);
  for (const x of [H.x0 + 0.4, H.x1 - 0.4]) box(b, x - 0.05, 0.003, -4.8, x + 0.05, 0.008, 5.6, inlay);
  // the runner: ONE hand-knotted carpet (medallion, floral field, borders, fringe), with a little thickness
  // (draft 3) the runner starts at z 2.4: the lenses on the servants' row now look over marble, petals and lamps, not a
  // metre of blurred carpet; a finer, deeper-toned pattern
  b.add(floorQ(-0.95, 0.95, 2.4, 5.9, 0.016, 1, 1), lam("stRunnerP2", () => surf(persianRug("stRunnerP2", { field: "#6a1622", medal: "#c9a24a", border: "#16224a", accent: "#d8c8a8", ink: "#1e0e12" }, { w: 1024, h: 1888 }))));
  for (const x of [-0.95, 0.95]) box(b, x - 0.004, 0, 2.4, x + 0.004, 0.016, 5.9, col("rugEdge", "#2a1418"));
  box(b, -0.95, 0, 2.396, 0.95, 0.016, 2.404, col("rugEdge", "#2a1418"));
  // the dais: marble platform, two steps, gold edge
  const D = S.DAIS, mWhite = sm("stDais", plasterWall("stDaisP", "#f4ede0", { motif: "#d8c8a8" }), 1, 1);
  bevel(b, D.x0, 0, D.z0, D.x1, D.top, D.z1, mWhite, 0.02);
  bevel(b, D.x0 + 0.4, 0, D.z1, D.x1 - 0.4, D.top * 0.66, D.z1 + 0.3, mWhite, 0.02);
  bevel(b, D.x0 + 0.6, 0, D.z1 + 0.3, D.x1 - 0.6, D.top * 0.33, D.z1 + 0.6, mWhite, 0.02);
  box(b, D.x0, D.top - 0.04, D.z1 - 0.02, D.x1, D.top - 0.01, D.z1 + 0.005, gold);
  b.add(floorQ(D.x0 + 0.1, D.x1 - 0.1, D.z0 + 0.1, D.z1 - 0.1, D.top + 0.004, 1, 1), lam("stDaisRugP", () => surf(persianRug("stDaisRugP", { field: "#1d2c58", medal: "#c8323a", border: "#8a1e2a", accent: "#e8c45a", ink: "#120c18" }, { w: 2048, h: 1024 }))));
  // the painted niche behind the throne
  sign(R, null, "throneNiche", 1024, 1400, throneNiche, [0, 2.6, H.z0 + 0.04], 2.9, 3.96, 0, false);
  bevel(b, -1.62, 0.45, H.z0, -1.42, 4.6, H.z0 + 0.14, col("nicheFrame", "#f2ead8"), 0.03);
  bevel(b, 1.42, 0.45, H.z0, 1.62, 4.6, H.z0 + 0.14, col("nicheFrame", "#f2ead8"), 0.03);
  // the throne: seat, back with a rounded crest, arms, bolsters; the canopy on four gold posts
  const [ex, ey, ez0] = S.EMP, ez = ez0 - 0.26, red = sm("stThroneR", quiltRelief("stThroneQ", ["#b8323a", "#a82a32", "#c43a42"], { n: 4 }), 1, 1);
  bevel(b, ex - 0.62, ey, ez - 0.55, ex + 0.62, ey + 0.38, ez + 0.2, gold, 0.03);
  bevel(b, ex - 0.55, ey + 0.38, ez - 0.5, ex + 0.55, ey + 0.45, ez + 0.15, red, 0.04);
  bevel(b, ex - 0.62, ey + 0.42, ez - 0.62, ex + 0.62, ey + 1.45, ez - 0.48, gold, 0.03);
  bevel(b, ex - 0.52, ey + 0.5, ez - 0.5, ex + 0.52, ey + 1.32, ez - 0.42, red, 0.04);
  b.add(new THREE.SphereGeometry(0.62, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 0.12).translate(ex, ey + 1.45, ez - 0.55), gold);
  for (const s of [-1, 1]) {
    bevel(b, ex + s * 0.62 - (s > 0 ? 0.12 : 0), ey + 0.42, ez - 0.5, ex + s * 0.62 + (s < 0 ? 0.12 : 0), ey + 0.78, ez + 0.18, gold, 0.03);
    b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 14).rotateX(Math.PI / 2).translate(ex + s * 0.42, ey + 0.6, ez - 0.3), col("bolster", "#e8c45a"));
    b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(ex + s * 0.62, ey + 0.84, ez + 0.14), gold);
  }
  for (const [dx, dz] of [[-0.95, -0.9], [0.95, -0.9], [-0.95, 0.45], [0.95, 0.45]]) {
    b.add(new THREE.CylinderGeometry(0.035, 0.045, 2.5, 10).translate(ex + dx, ey + 1.25, ez + dz), gold);
    b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(ex + dx, ey + 2.52, ez + dz), gold);
  }
  b.add(new THREE.SphereGeometry(1.05, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 0.8).translate(ex, ey + 2.55, ez - 0.22), col("canopy", "#b8323a"));
  b.add(new THREE.CylinderGeometry(0.06, 0.02, 0.4, 8).translate(ex, ey + 3.35, ez - 0.22), gold);
  for (let k = 0; k < 16; k++) { // the scalloped valance
    const a = (k / 16) * Math.PI * 2;
    b.add(new THREE.SphereGeometry(0.11, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(ex + 1.0 * Math.cos(a), ey + 2.55, ez - 0.22 + 0.78 * Math.sin(a)), col("valance", "#e8c45a"));
  }
  // the ring pedestal: a carved column, a velvet cushion, the ROYAL RING plaque
  const [rx, ry, rz] = S.RING;
  b.add(lathe([[0, 0], [0.2, 0], [0.2, 0.06], [0.12, 0.12], [0.09, 0.4], [0.11, 0.55], [0.08, 0.75], [0.16, 0.86], [0.18, 0.9], [0, 0.9]]).translate(rx, S.DAIS.top, rz), col("pedestal", "#f2ead8"));
  bevel(b, rx - 0.17, ry - 0.11, rz - 0.15, rx + 0.17, ry - 0.02, rz + 0.15, col("velvet", "#7a1e3a"), 0.04);
  for (const [dx, dz] of [[-0.16, -0.14], [0.16, -0.14], [-0.16, 0.14], [0.16, 0.14]]) b.add(new THREE.SphereGeometry(0.02, 6, 5).translate(rx + dx, ry - 0.1, rz + dz), gold);
  sign(R, b, "ringPlaque", 400, 140, ringPlaque, [rx, S.DAIS.top + 0.62, rz + 0.135], 0.3, 0.105, 0, false);
  const ring = new THREE.Group(), rb = new Batch();
  rb.add(new THREE.TorusGeometry(0.045, 0.011, 10, 24), gold);
  rb.add(new THREE.SphereGeometry(0.02, 12, 10).translate(0, 0.056, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.25, 0.3) }));
  rb.build(ring);
  ring.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.matrixAutoUpdate = true; });
  ring.position.set(rx, ry + 0.035, rz); R.add(ring);
  const glint = sprite(ring, [0, 0.06, 0.02], 0.25, new THREE.Color(1.0, 0.85, 0.5), 0.9); glint.name = "glint";
  // the pillars: two rows of octagonal sandstone shafts with bases, capitals, brackets and cusped arches between them
  const shaftM = sm("stPillar", brickRelief("stPillarB", ["#c8704a", "#bc6440", "#d07a52"], { mortar: "#d88a62" }), 0.5, 1), capM = col("capital", "#f2ead8");
  const PZ = [-4.4, -1.4, 1.6, 4.4];
  for (const px of [-3.9, 3.9]) {
    for (const pz of PZ) {
      bevel(b, px - 0.34, 0, pz - 0.34, px + 0.34, 0.36, pz + 0.34, capM, 0.03);
      b.add(new THREE.CylinderGeometry(0.22, 0.25, 3.3, 8).translate(px, 0.36 + 1.65, pz), shaftM);
      b.add(new THREE.CylinderGeometry(0.34, 0.24, 0.3, 8).translate(px, 3.81, pz), capM);
      bevel(b, px - 0.4, 3.96, pz - 0.4, px + 0.4, 4.1, pz + 0.4, capM, 0.02);
      for (const k of [0, 1, 2]) b.add(new THREE.TorusGeometry(0.24, 0.025, 6, 16).rotateX(Math.PI / 2).translate(px, 0.6 + k * 1.3, pz), col("pillarBand", "#e8c45a"));
    }
    // a beam on the capitals and a cusped arch panel between each pair
    bevel(b, px - 0.22, 4.1, PZ[0] - 0.4, px + 0.22, 4.5, PZ[3] + 0.4, sm("stBeam", sandstone, 1, 0.25), 0.02);
    for (let i = 0; i < PZ.length - 1; i++) {
      const z0 = PZ[i] + 0.25, z1 = PZ[i + 1] - 0.25, zc = (z0 + z1) / 2, half = (z1 - z0) / 2;
      const pts: THREE.Vector2[] = [];
      for (let k = 0; k <= 28; k++) { const a = Math.PI * (k / 28), cusp = 0.08 * Math.abs(Math.sin(a * 5)); pts.push(new THREE.Vector2(-Math.cos(a) * (half - cusp), 3.1 + Math.sin(a) * (0.95 - cusp) + (k === 14 ? 0.12 : 0))); }
      const shape = new THREE.Shape([new THREE.Vector2(-half, 4.1), new THREE.Vector2(-half, 3.1), ...pts, new THREE.Vector2(half, 3.1), new THREE.Vector2(half, 4.1)]);
      const g = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false }).rotateY(Math.PI / 2).translate(px - 0.1, 0, zc);
      b.add(g, col("archPanel", "#f2ead8"));
    }
  }
  // jali screens in both side walls (glowing daylight behind the stone lattice) with sun shafts to the floor
  const jaliMat = new THREE.MeshLambertMaterial({ map: tex("jali", 512, 512, jali), alphaTest: 0.5, side: THREE.DoubleSide });
  const shaftsDay: THREE.Object3D[] = [], shaftsDawn: THREE.Object3D[] = [];
  for (const sx of [-1, 1]) for (const jz of [-3.0, 0.1, 3.0]) {
    const x = sx * (H.x1 - 0.02), w = 1.1, y0 = 1.6, y1 = 3.3;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6) }));
    back.position.set(x + sx * 0.008, (y0 + y1) / 2, jz); back.rotation.y = -sx * Math.PI / 2; back.layers.set(NOINK); R.add(back);
    const jm = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), jaliMat); jm.position.set(x - sx * 0.01, (y0 + y1) / 2, jz); jm.rotation.y = -sx * Math.PI / 2; R.add(jm);
    bevel(b, x - 0.12, y0 - 0.1, jz - w / 2 - 0.1, x + 0.12, y0, jz + w / 2 + 0.1, col("jaliSill", "#f2ead8"), 0.02);
    const top = new THREE.Shape(); top.moveTo(-w / 2 - 0.1, 0); top.lineTo(-w / 2 - 0.1, 0.12); top.quadraticCurveTo(0, 0.7, w / 2 + 0.1, 0.12); top.lineTo(w / 2 + 0.1, 0); top.lineTo(-w / 2 - 0.1, 0);
    b.add(new THREE.ExtrudeGeometry(top, { depth: 0.2, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x - 0.1, y1, jz), col("jaliSill", "#f2ead8"));
    if (sx > 0) { // the sun comes in from the right (screen right in most shots): shafts to the floor
      shaftsDay.push(shaft(R, [x - 0.2, 2.5, jz], [x - 2.6, 0.02, jz + 0.5], 0.9, new THREE.Color(1.0, 0.92, 0.72), 0.32));
      shaftsDawn.push(shaft(R, [x - 0.2, 2.5, jz], [x - 5.2, 0.02, jz + 0.9], 1.0, new THREE.Color(1.0, 0.62, 0.3), 0.5));
      lampPool(R, x - 2.6, jz + 0.5, 1.0, new THREE.Color(0.35, 0.3, 0.2));
    }
  }
  // hanging brass lanterns (glow), on chains from the ceiling
  for (const [lx, lz] of [[-2.2, -3.2], [2.2, -3.2], [-2.2, 1.0], [2.2, 1.0], [0, 3.6]]) {
    b.add(new THREE.CylinderGeometry(0.006, 0.006, 1.4, 4).translate(lx, H.h - 0.7, lz), col("chain", "#5a4a30"));
    b.add(lathe([[0, 0], [0.12, 0.04], [0.16, 0.2], [0.12, 0.38], [0.04, 0.46], [0, 0.5]], 8).translate(lx, H.h - 1.95, lz), col("brassL", "#c9a24a"));
    const gm = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glowMat(new THREE.Color(2.4, 1.6, 0.6))); gm.position.set(lx, H.h - 1.75, lz); gm.layers.set(NOINK); R.add(gm);
    sprite(R, [lx, H.h - 1.75, lz], 1.1, new THREE.Color(1.0, 0.7, 0.35), 0.7);
  }
  // palms and brass urns along the runner, cushions by the dais
  for (const [px, pz] of [[-5.4, 4.9], [5.4, 4.9], [-2.6, -4.6], [2.6, -4.6]]) {
    pot(b, px, 0, pz, 1.1, "#c9a24a");
    prop(b, {}, "plant_bushDetailed", px, 0.5, pz, 1.1);
  }
  for (const [cx2, cz] of [[-1.6, -4.35], [1.6, -4.35]]) bevel(b, cx2 - 0.3, 0, cz - 0.3, cx2 + 0.3, 0.18, cz + 0.3, col("floorCushion", "#2f6a5a"), 0.08);
  // the storeroom alcove (left): shelves of pots, rolled carpets, sacks, the chest
  const shelfM = sm("stShelf", woodPanel("stShelfW", "#7a4a2a", { panels: 3 }), 1, 1);
  for (const sy of [0.5, 1.2, 1.9]) bevel(b, H.x0 + 0.05, sy, -4.6, H.x0 + 0.55, sy + 0.05, 1.0, shelfM, 0.01);
  for (const sz of [-4.6, -1.8, 1.0]) box(b, H.x0 + 0.05, 0, sz - 0.04, H.x0 + 0.55, 2.0, sz + 0.04, shelfM);
  for (let k = 0; k < 14; k++) { const sy = [0, 0.55, 1.25, 1.95][k % 4] ; if (sy === 0) continue; pot(b, H.x0 + 0.3, sy, -4.3 + 0.38 * k, 0.55 + 0.2 * hh(k, 4), ["#b8643f", "#c9a24a", "#8a5a3a", "#2f6a5a"][k % 4]); }
  for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.5, 12).rotateZ(Math.PI / 2).rotateY(0.3).translate(-5.2, 0.13 + 0.25 * k, -3.9), col("rolled" + k, ["#9a2a32", "#2f3f6a", "#c9a24a"][k]));
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.28, 12, 10).scale(1, 1.15, 0.9).translate(-5.7 + 0.45 * k, 0.3, 0.6 + 0.1 * k), col("sack", "#cdb48a"));
  const [cx, , cz] = S.CHEST, wood = sm("stChest", woodPanel("stChestW", "#6a3a22", { panels: 2 }), 1, 1), strap = col("strap", "#c9a24a");
  // the chest: long along z, its front (+x) toward the room; the lid hinges on the back edge (x - 0.3)
  bevel(b, cx - 0.3, 0, cz - 0.42, cx + 0.3, 0.5, cz + 0.42, wood, 0.02);
  for (const dz of [-0.3, 0.3]) box(b, cx - 0.31, 0.02, cz + dz - 0.03, cx + 0.31, 0.5, cz + dz + 0.03, strap);
  box(b, cx - 0.25, 0.48, cz - 0.36, cx + 0.25, 0.502, cz + 0.36, col("chestIn", "#2a160e"));
  b.add(new THREE.SphereGeometry(0.035, 10, 8).translate(cx + 0.31, 0.42, cz), strap);
  const lid = new THREE.Group(), lb = new Batch();
  lb.add(new RoundedBoxGeometry(0.62, 0.14, 0.86, 2, 0.05).translate(0.31, 0.07, 0), wood);
  for (const dz of [-0.3, 0.3]) lb.add(new THREE.BoxGeometry(0.63, 0.15, 0.06).translate(0.31, 0.07, dz), strap);
  lb.build(lid);
  lid.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.matrixAutoUpdate = true; });
  lid.position.set(cx - 0.3, 0.5, cz); R.add(lid);
  // the stick rack: a long beam with ten numbered slots, brass posts at the ends, the gold thread across the tops
  const rackG = new THREE.Group(), rk = new Batch();
  const rackM = sm("stRack", woodPanel("stRackW", "#7a4a2a", { panels: 6 }), 1, 1), rx0 = S.SLOT(0)[0] - 0.3, rx1 = S.SLOT(9)[0] + 0.3;
  bevel(rk, rx0, 0, S.RACK.z - 0.09, rx1, S.RACK.base, S.RACK.z + 0.09, rackM, 0.015);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(rx1 - rx0, S.RACK.base * 0.9), new THREE.MeshBasicMaterial({ map: tex("rackFront", 2048, 128, (p) => rackFront(p, 10, 2048 * 0.45 / (rx1 - rx0), 2048 * 0.3 / (rx1 - rx0))), color: 0xdddddd }));
  front.position.set((rx0 + rx1) / 2, S.RACK.base / 2, S.RACK.z + 0.092); front.layers.set(NOINK); rackG.add(front);
  const tY = S.RACK.base + S.RACK.stick + 0.012;
  for (const x of [rx0 + 0.06, rx1 - 0.06]) {
    rk.add(new THREE.CylinderGeometry(0.02, 0.025, tY + 0.06 - S.RACK.base, 10).translate(x, (tY + 0.06 + S.RACK.base) / 2, S.RACK.z), gold);
    rk.add(new THREE.SphereGeometry(0.04, 10, 8).translate(x, tY + 0.07, S.RACK.z), gold);
  }
  rk.add(new THREE.CylinderGeometry(0.0035, 0.0035, rx1 - rx0 - 0.12, 6).rotateZ(Math.PI / 2).translate((rx0 + rx1) / 2, tY, S.RACK.z), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.2, 0.45) }));
  rk.build(rackG, true); R.add(rackG);
  const sticks: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(stickGeo, barkMat()); const [sx2, , sz2] = S.SLOT(i);
    m.position.set(sx2, S.RACK.base, sz2); m.scale.set(1, S.RACK.stick, 1); m.castShadow = true; m.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.019, 10).rotateX(-Math.PI / 2).translate(0, 1.0005, 0), col("stickEnd", "#e6c48e")); m.add(cap);
    R.add(m); sticks.push(m);
  }
  // ---- (12-12 detail pass) ----
  // a coffered painted ceiling with sandstone beams (the low cameras see it)
  const cm = new THREE.MeshLambertMaterial({ map: (() => { const t = coffer().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((H.x1 - H.x0) / 2.4, (H.z1 - H.z0) / 2.4); t.needsUpdate = true; return t; })() });
  const ceil2 = new THREE.Mesh(new THREE.PlaneGeometry(H.x1 - H.x0, H.z1 - H.z0).rotateX(Math.PI / 2), cm); ceil2.position.set(0, H.h - 0.012, (H.z0 + H.z1) / 2); R.add(ceil2);
  for (let z = H.z0 + 1.2; z < H.z1; z += 2.4) bevel(b, H.x0, H.h - 0.28, z - 0.14, H.x1, H.h - 0.01, z + 0.14, sm("stBeamC", sandstone, 4, 0.25), 0.02);
  // carved marble panels along the side walls' dado, blind arches (marble frames, carved sandstone inside)
  for (const sx of [-1, 1]) {
    dadoPanels(b, { at: [sx * (H.x1 - 0.005), 0, (H.z0 + H.z1) / 2], n: [-sx, 0, 0] }, H.z1 - H.z0 - 0.4, 1.1, 10);
    for (const az of [-4.6, -1.45, 1.55, 4.5]) blindArch(b, { at: [sx * (H.x1 - 0.005), 0, az], n: [-sx, 0, 0] }, 1.1, 1.25, 1.35, 0.65);
  }
  for (const ax of [-5.2, -3.4, 3.4, 5.2]) blindArch(b, { at: [ax, 0, H.z0 + 0.005], n: [0, 0, 1] }, 1.25, 1.25, 1.45, 0.7);
  for (const ax of [-4.9, -3.0, 3.0, 4.9]) blindArch(b, { at: [ax, 0, H.z1 - 0.005], n: [0, 0, -1] }, 1.15, 1.25, 1.35, 0.65);
  for (const sx of [-1, 1]) dadoPanels(b, { at: [sx * 4.05, 0, H.z1 - 0.005], n: [0, 0, -1] }, 4.6, 1.1, 3);
  // floor lamps lining the runner and the dais front; rose petals over the floor; brass urns at the pillars
  const flames: THREE.Object3D[] = [];
  // (draft 4) brass standing lamps along the carpet (beyond the row's lenses) and either side of the dais steps
  for (const z of [3.2, 5.35]) for (const x of [-1.25, 1.25]) flames.push(...standLamp(R, b, x, 0, z));
  for (const x of [-1.85, 1.85]) flames.push(...standLamp(R, b, x, 0, D.z1 + 0.35, 0.7));
  petals(b, -3.2, 3.2, -4.3, 5.7, 0.016, 900, 3, (x, z) => Math.abs(x) > 3.55 && Math.abs(z - 1.6) < 0.4);
  petals(b, D.x0 + 0.2, D.x1 - 0.2, D.z0 + 0.2, D.z1 - 0.2, D.top + 0.005, 120, 9);
  for (const px of [-3.9, 3.9]) for (const pz of [-4.4, -1.4, 1.6, 4.4]) pot(b, px - Math.sign(px) * 0.55, 0, pz + 0.45, 0.6, "#c9a24a");
  // an incense burner on the dais (its smoke curls up through the light), a brass tray of fruit by the throne
  const ib: V3 = [-1.65, D.top, -5.35];
  b.add(lathe([[0, 0], [0.12, 0], [0.04, 0.05], [0.03, 0.55], [0.1, 0.62], [0.12, 0.7], [0, 0.7]], 14).translate(ib[0], ib[1], ib[2]), gold);
  b.add(new THREE.CylinderGeometry(0.22, 0.2, 0.03, 20).translate(1.2, D.top + 0.02, -4.75), gold);
  for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(0.05 + 0.015 * (k % 3), 10, 8).translate(1.2 + 0.1 * Math.cos(k), D.top + 0.08 + 0.03 * (k % 2), -4.75 + 0.1 * Math.sin(k)), col("fruit" + (k % 3), ["#e8a030", "#c8323a", "#6ab04c"][k % 3]));
  b.build(R, true);
  const smoke = new Smoke(R, [ib[0], ib[1] + 0.74, ib[2]]);
  // dust motes hanging in the sun shafts (day and dawn)
  const motes = new Motes(R, [-3.0, 0.1, 3.0].map((jz) => [3.6, 6.2, 0.15, 2.6, jz - 0.5, jz + 1.2]), 70, new THREE.Color(1.0, 0.9, 0.7), 0.022);
  return { lid, ring, sticks, shaftsDay, shaftsDawn, rack: rackG, smoke, motes, flames };
};

// ---------------- B: the servants' quarters at night ----------------
export type Quarters = { candle: THREE.Group; flame: THREE.Object3D[]; pillow: THREE.Object3D; motes: Motes; coverCandle: THREE.Group };
const buildQuarters = (R: THREE.Object3D): Quarters => {
  const b = new Batch(), Q = S.QROOM;
  shell(R, b, "B", Q, pavingRelief("stFloorB", ["#b8704a", "#a8643f", "#c47a52", "#9a5a38"], { cols: 6, rows: 6 }),
    plasterWall("stWallB", "#e8dcc4", { stripe: "#e0d2b8", stripeW: 90 }), plasterWall("stWainsB", "#b8643f", { stripe: "#a8583a", stripeW: 40 }),
    { win: { x: 301.7, w: 1.3, y0: 1.25, y1: 2.35 }, view: nightView, WT: 0.75 });
  // the mats, pillows and quilts (every mat but the thief's has a sleeper under its quilt)
  const quiltCols = ["#4a6a9a", "#9a4a4a", "#5a8a5a", "#8a6a3a", "#6a5a8a", "#3a7a7a", "#9a6a4a", "#b8643f", "#4a5a7a", "#7a4a6a"];
  for (let i = 0; i < 10; i++) {
    const [mx, , mz] = S.MAT(i), L = S.MAT_LEN;
    b.add(floorQ(mx - L / 2, mx + L / 2, mz - 0.38, mz + 0.38, 0.015, 1, 0.5), sm("stMat" + (i % 3), rugRelief("stMatR" + (i % 3), ["#c9a46a", "#b8945a", "#d4b47a"][i % 3], "#7a5a3a", "#e8c45a"), 1, 1));
    if (i === S.THIEF_MAT) continue;
    bevel(b, mx - L / 2 + 0.04, 0.015, mz - 0.22, mx - L / 2 + 0.38, 0.17, mz + 0.22, col("pillowB", "#efe6d2"), 0.07);
    bevel(b, mx - L / 2 + 0.42, 0.015, mz - 0.34, mx + L / 2 - 0.05, 0.26, mz + 0.34, sm("stQuilt" + i, quiltRelief("stQuiltQ" + i, [quiltCols[i], shadeHex(quiltCols[i], 0.88), shadeHex(quiltCols[i], 1.1)], { n: 5 }), 1, 1), 0.1);
  }
  // the thief's mat: his quilt kicked down in a heap, his pillow (it lifts as he hides the shavings)
  const [tx, , tz] = S.MAT(S.THIEF_MAT);
  bevel(b, tx + 0.45, 0.015, tz - 0.3, tx + 0.92, 0.2, tz + 0.3, sm("stQuilt7", quiltRelief("stQuiltQ7", ["#b8643f", "#a8583a", "#c47a52"], { n: 3 }), 1, 1), 0.1);
  const pillow = new THREE.Group(), pb = new Batch();
  bevel(pb, -0.18, 0, -0.22, 0.18, 0.15, 0.22, col("pillowB", "#efe6d2"), 0.07);
  pb.build(pillow); pillow.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) mm.matrixAutoUpdate = true; });
  pillow.position.set(S.PILLOW[0], 0.015, S.PILLOW[2]); R.add(pillow);
  // the stool with the candle (it burns down "for hours")
  const [kx, , kz] = S.CANDLE, stoolM = sm("stStool", woodPanel("stStoolW", "#6a3a22", { panels: 2 }), 1, 1);
  bevel(b, kx - 0.16, 0.18, kz - 0.14, kx + 0.16, 0.22, kz + 0.14, stoolM, 0.01);
  for (const [dx, dz] of [[-0.12, -0.1], [0.12, -0.1], [-0.12, 0.1], [0.12, 0.1]]) box(b, kx + dx - 0.015, 0, kz + dz - 0.015, kx + dx + 0.015, 0.18, kz + dz + 0.015, stoolM);
  b.add(new THREE.CylinderGeometry(0.07, 0.05, 0.02, 14).translate(kx, 0.23, kz), col("candleDish", "#c9a24a"));
  const candle = new THREE.Group();
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1, 12).translate(0, 0.5, 0), col("wax", "#f4ead2")); candle.add(wax);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 6), glowMat(new THREE.Color(2.6, 1.7, 0.6))); fl.position.set(0, 1.02, 0); fl.layers.set(NOINK); candle.add(fl);
  candle.position.set(kx, 0.24, kz); candle.scale.set(1, 0.24, 1); R.add(candle);
  const flameGlow = sprite(R, [kx, 0.5, kz + 0.03], 1.2, new THREE.Color(1.0, 0.66, 0.3), 0.85);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: new THREE.Color(0.45, 0.28, 0.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.position.set(kx - 0.4, 0.02, kz - 0.1); pool.layers.set(NOINK); R.add(pool);
  // wooden posts with brackets, a beam
  const postM = sm("stPost", woodPanel("stPostW", "#6a4228", { panels: 2 }), 0.3, 1);
  for (const p of S.PILLAR_B) {
    bevel(b, p.x - 0.13, 0, p.z - 0.13, p.x + 0.13, Q.h, p.z + 0.13, postM, 0.02);
    bevel(b, p.x - 0.2, 0, p.z - 0.2, p.x + 0.2, 0.12, p.z + 0.2, col("postBase", "#8a8278"), 0.02);
    bevel(b, p.x - 0.4, Q.h - 0.3, p.z - 0.15, p.x + 0.4, Q.h - 0.18, p.z + 0.15, postM, 0.02);
  }
  bevel(b, Q.x0, Q.h - 0.18, -0.75, Q.x1, Q.h, -0.45, postM, 0.02);
  // wall niches with oil lamps, a water pot, clothes on pegs
  for (const nx of [298.2, 305.2]) {
    box(b, nx - 0.25, 1.3, Q.z0, nx + 0.25, 1.75, Q.z0 + 0.02, col("niche", "#3a2a22"));
    b.add(new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(nx, 1.36, Q.z0 + 0.12), col("diya", "#b8643f"));
    const d = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.04, 6), glowMat(new THREE.Color(2.6, 1.6, 0.5))); d.position.set(nx, 1.4, Q.z0 + 0.12); d.layers.set(NOINK); R.add(d);
    sprite(R, [nx, 1.42, Q.z0 + 0.16], 0.9, new THREE.Color(1.0, 0.62, 0.28), 0.8);
    lampPool(R, nx, Q.z0 + 0.9, 1.1, new THREE.Color(0.35, 0.2, 0.08));
  }
  pot(b, 305.9, 0, 1.6, 1.0, "#b8643f"); pot(b, 306.2, 0, 2.2, 0.8, "#8a5a3a");
  bevel(b, 297.0, 1.7, Q.z0, 299.0, 1.76, Q.z0 + 0.05, col("pegRail", "#6a4228"), 0.01);
  [["#d89a3a", 297.4], ["#9ab0c8", 298.0], ["#e8dcc4", 298.6]].forEach(([c, x]) => bevel(b, (x as number) - 0.17, 1.0, Q.z0 + 0.03, (x as number) + 0.17, 1.7, Q.z0 + 0.12, col("cloth" + c, c as string), 0.08));
  lampPool(R, 301.7, Q.z0 + 1.6, 1.6, new THREE.Color(0.1, 0.14, 0.3));
  // ---- (12-12 detail pass) ----
  // rafters under the ceiling, a shelf of brass pots and folded cloth, a hanging lantern, a charpai leaning on the wall,
  // sandals by the mats, a brass lota by each pillow, moonlight falling through the window bars onto the floor
  for (let z = Q.z0 + 0.3; z < Q.z1; z += 0.55) bevel(b, Q.x0, Q.h - 0.14, z - 0.05, Q.x1, Q.h - 0.01, z + 0.05, postM, 0.01);
  const shelfB = sm("stShelfB", woodPanel("stShelfBW", "#6a4228", { panels: 2 }), 1, 1);
  for (const sy of [1.05, 1.55]) bevel(b, 302.9, sy, Q.z0, 304.9, sy + 0.04, Q.z0 + 0.3, shelfB, 0.01);
  for (let k = 0; k < 7; k++) {
    const x = 303.05 + 0.27 * k, sy = k < 4 ? 1.09 : 1.59;
    if (k % 3 === 2) bevel(b, x - 0.1, sy, Q.z0 + 0.05, x + 0.1, sy + 0.12, Q.z0 + 0.25, col("folded" + k, ["#c8643f", "#4a6a9a", "#e8dcc4"][k % 3]), 0.03);
    else pot(b, x, sy, Q.z0 + 0.15, 0.42, k % 2 ? "#c9a24a" : "#b8643f");
  }
  b.add(new THREE.CylinderGeometry(0.005, 0.005, 0.6, 4).translate(300.6, Q.h - 0.3, 1.6), col("chainB", "#3a3020"));
  b.add(lathe([[0, 0], [0.09, 0.03], [0.11, 0.15], [0.08, 0.28], [0, 0.32]], 8).translate(300.6, Q.h - 0.92, 1.6), col("lanternB", "#8a6a3a"));
  const ll = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowMat(new THREE.Color(1.6, 1.0, 0.4))); ll.position.set(300.6, Q.h - 0.78, 1.6); ll.layers.set(NOINK); R.add(ll);
  sprite(R, [300.6, Q.h - 0.78, 1.6], 0.9, new THREE.Color(0.9, 0.55, 0.25), 0.55);
  const cot = new THREE.Group(), cb = new Batch(), cw = col("cotWood", "#7a4a2a");
  for (const x of [-0.42, 0.42]) cb.add(new THREE.BoxGeometry(0.06, 1.9, 0.06).translate(x, 0.95, 0), cw);
  for (const y of [0.05, 1.85]) cb.add(new THREE.BoxGeometry(0.9, 0.06, 0.06).translate(0, y, 0), cw);
  for (let k = 0; k < 14; k++) cb.add(new THREE.CylinderGeometry(0.008, 0.008, 1.8, 4).rotateZ(k % 2 ? 0.4 : -0.4).translate(-0.3 + 0.045 * k, 0.95, 0.01), col("cotRope", "#d8c49a"));
  cb.build(cot); cot.position.set(Q.x1 - 0.25, 0, 1.2); cot.rotation.set(0, -Math.PI / 2, -0.18); R.add(cot);
  for (let i = 0; i < 10; i++) {
    const [mx, , mz] = S.MAT(i);
    for (const d of [-0.07, 0.07]) bevel(b, mx + S.MAT_LEN / 2 + 0.1, 0, mz + d - 0.035, mx + S.MAT_LEN / 2 + 0.33, 0.035, mz + d + 0.035, col("sandal", "#5a3420"), 0.012);
    b.add(lathe([[0, 0], [0.05, 0.01], [0.07, 0.06], [0.04, 0.1], [0.035, 0.13], [0.045, 0.14], [0, 0.14]], 12).translate(mx - S.MAT_LEN / 2 - 0.12, 0, mz + 0.28), col("lota", "#c9a24a"));
  }
  b.build(R, true);
  shaft(R, [301.7, 1.8, Q.z0 + 0.05], [301.3, 0.02, -0.4], 1.0, new THREE.Color(0.55, 0.68, 1.0), 0.32);
  const motesB = new Motes(R, [[300.9, 302.4, 0.2, 1.9, -2.5, -0.3]], 90, new THREE.Color(0.7, 0.8, 1.0), 0.02);
  // the cover still only: a candle in a brass dish on the mat right beside the thief, lighting his face and the knife
  const coverCandle = new THREE.Group(), ccb = new Batch(), cc: V3 = [S.THIEF_B[0] + 0.36, 0.015, S.THIEF_B[2] + 0.3];
  ccb.add(new THREE.CylinderGeometry(0.07, 0.05, 0.02, 14).translate(cc[0], cc[1] + 0.01, cc[2]), col("candleDish", "#c9a24a"));
  ccb.add(new THREE.CylinderGeometry(0.025, 0.028, 0.16, 12).translate(cc[0], cc[1] + 0.1, cc[2]), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.86, 0.62) })); // self-lit warm wax (the night light turned it blue)
  ccb.build(coverCandle);
  const cfl = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 6), glowMat(new THREE.Color(2.6, 1.7, 0.6))); cfl.position.set(cc[0], cc[1] + 0.21, cc[2]); cfl.layers.set(NOINK); coverCandle.add(cfl);
  sprite(coverCandle, [cc[0], cc[1] + 0.23, cc[2] + 0.02], 0.5, new THREE.Color(1.0, 0.85, 0.5), 1.0);
  sprite(coverCandle, [cc[0], cc[1] + 0.23, cc[2] + 0.02], 1.9, new THREE.Color(1.0, 0.6, 0.25), 0.9);
  const cpool = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: new THREE.Color(0.5, 0.3, 0.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  cpool.position.set(cc[0] - 0.2, 0.03, cc[2] - 0.1); cpool.layers.set(NOINK); coverCandle.add(cpool);
  coverCandle.visible = false; R.add(coverCandle);
  return { candle, flame: [fl, flameGlow, pool], pillow, motes: motesB, coverCandle };
};
const shadeHex = (c: string, k: number) => { const n = parseInt(c.slice(1), 16); const ch = (v: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0"); return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`; };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private hall: Hall; private q: Quarters;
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
    this.hall = buildHall(R);
    this.q = buildQuarters(R);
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

    // ---- the moving set pieces ----
    const day = id === 1, dawn = id === 3, H = this.hall;
    for (const o of H.shaftsDay) o.visible = day;
    for (const o of H.shaftsDawn) o.visible = dawn;
    // (12-12) live atmosphere: incense smoke, dust motes in the light shafts
    H.smoke.update(f); H.motes.update(f); this.q.motes.update(f);
    H.motes.pts.visible = day || dawn;
    // the rack stands in the hall from L6 on (Birbal brings it with the sticks)
    H.rack.visible = dawn || (day && f >= S.SEG[5] - 12);
    // the chest lid flung open (L3)
    H.lid.rotation.z = day ? 1.9 * S.easeOut((f - S.LID0) / 8) : 0;
    // the ring: on its cushion until it vanishes (L2); at the end it drops out of the thief's turban and bounces
    const [rx, ry, rz] = S.RING;
    if (day) { H.ring.visible = f < S.POOF && f >= S.SEG[1] - 30; H.ring.position.set(rx, ry + 0.035, rz); H.ring.rotation.set(Math.PI / 2 - 0.35, 0, 0); }
    else if (dawn && id === 3 && f >= S.POP_T) {
      const u = (f - S.POP_T) / FPS, g = 9.8, y0 = S.HC.thief + 0.3, vx = 0.5, vy = 1.2;
      let y = y0 + vy * u - 0.5 * g * u * u, x = S.SERV(S.THIEF_I)[0] + vx * u, z = S.SERV_Z + 0.35 + 0.25 * u;
      const tHit = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - 0.012))) / g;
      if (u > tHit) { // bounces, then rolls and wobbles to a stop
        const u2 = u - tHit, v2 = 2.2, b2 = Math.max(0, v2 * u2 - 0.5 * g * u2 * u2) * (u2 < 2 * v2 / g ? 1 : 0);
        y = 0.012 + b2 * (u2 < 0.45 ? 1 : 0.3); x = S.SERV(S.THIEF_I)[0] + vx * tHit + 0.35 * (1 - Math.exp(-u2 * 2.5)); z = S.SERV_Z + 0.35 + 0.25 * tHit + 0.3 * (1 - Math.exp(-u2 * 2.5));
      }
      H.ring.visible = true; H.ring.position.set(x, y + 0.045, z); H.ring.rotation.set(u * 9, u * 4, 0);
    } else H.ring.visible = false;
    // the sticks: in the rack for L6 by day; dropped in one by one at sunrise, the thief's one finger short
    H.sticks.forEach((m, i) => {
      let vis = false, drop = 0;
      if (day) vis = f >= S.SEG[5] - 12 && f < S.SEG[6] - 3;
      else if (dawn) { const d0 = S.dropF(i); vis = f >= d0; drop = Math.max(0, 1 - (f - d0) / 4); }
      m.visible = vis;
      const len = S.RACK.stick - (dawn && i === S.THIEF_I ? S.RACK.cut : 0);
      m.scale.set(1, len, 1); m.position.y = S.RACK.base + 0.35 * drop * drop;
    });
    // the candle burns down for hours, then goes out (L11-L12); the pillow lifts as the shavings go under it
    const fq = id === 4 ? S.COVER_STAGE : f; // the cover still poses the quarters at its own story frame
    const Q = this.q, melt = S.smooth((fq - S.MELT0) / (S.MELT1 - S.MELT0));
    Q.candle.scale.set(1, 0.24 - 0.17 * melt, 1);
    const lit = fq < S.SNUFF;
    Q.coverCandle.visible = id === 4;
    for (const o of Q.flame) o.visible = lit;
    Q.flame[1].position.y = 0.24 + (0.24 - 0.17 * melt) + 0.03;
    const lift = Math.sin(Math.PI * S.clamp01((fq - S.HIDE0) / (S.HIDE1 - S.HIDE0)));
    Q.pillow.position.y = 0.015 + 0.16 * lift; Q.pillow.rotation.z = -0.35 * lift;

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
