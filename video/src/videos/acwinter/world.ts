// "Why He Runs the AC in Winter" as one three.js scene with three places, far apart on the map:
//   CAR (origin)   a chunky teal hatchback parked nose-out on a wet paved driveway: the yellow house and white garage
//                  door behind it (a bare winter tree, a porch lamp, hedges), the street in front (sidewalk, road, a
//                  lamp post, houses and pines across). The car: hood, cabin pillars and roof, wheels, headlights,
//                  bumpers, the FOGGY plate, mirrors, wipers; inside a cream dash (the A/C panel, the clock, the
//                  defrost vent, two face vents), the steering wheel, slate seats with headrests, the rear-view mirror,
//                  an underside with the A/C drain tube. The windshield is a live fog sheet (stoon.fogSheet); the side
//                  and rear windows carry a lighter fog. The passenger window rolls down (L9-L10).
//   DUCT (x 300)   the stage for the A/C cutaway card (cast.ts): pale tiled floor, a pale blue wall, big silver ducts.
//   SUM (x -300)   a sunny patio: plank deck, a round white table, a white picket fence, a hedge, a striped parasol.
// Every surface near a lens is a Look v2 painter with relief (shared/surface.ts); hero props (the car, the A/C panel)
// are bold rounded shapes with a card-weight outline in a colour that contrasts with what is behind them.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad } from "./build";
import { ctex, cloudHD, grassHD } from "./paint";
import { plasterWall, woodPanel, pavingRelief, planksRelief, asphaltRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { fogSheet, plate, Fog } from "./stoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, ShotDef, V3 } from "./story";

// ---------------- assets (no Kenney models: everything is built here) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const glowTex = () => ctex("softGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

// ---------------- materials ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru: number, rv: number, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => surf(surfRep(s, ru, rv), extra));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- geometry helpers ----------------
/** a card-weight outline round a hero prop (RETENTION.md 4f): a slightly bigger back-faced shell in the ink colour */
const HULL = new THREE.MeshBasicMaterial({ color: "#2a1e2e", side: THREE.BackSide });
const hullBox = (parent: THREE.Object3D, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r = 0.02, t = 0.014) => {
  const w = Math.abs(x1 - x0) + 2 * t, h = Math.abs(y1 - y0) + 2 * t, d = Math.abs(z1 - z0) + 2 * t;
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r + t, w / 2.2, h / 2.2, d / 2.2)), HULL);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.layers.set(NOINK); parent.add(m);
  return m;
};
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
  b.add(g, m, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
/** a wall quad facing +z / -z */
const wallZ = (x0: number, x1: number, y0: number, y1: number, z: number, rep = 2) => quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), (x1 - x0) / rep, (y1 - y0) / rep);
const wallZb = (x0: number, x1: number, y0: number, y1: number, z: number, rep = 2) => quad(V(x1, y0, z), V(x0, y0, z), V(x0, y1, z), V(x1, y1, z), (x1 - x0) / rep, (y1 - y0) / rep);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
/** an unlit picture plane (lettering / painted views read in any light) on the NOINK layer */
const picture = (R: THREE.Object3D, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw = 0, tint = 0xe6e6e6) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: tint, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); R.add(m);
  return m;
};

// ---------------- the live fog glass ----------------
/** one pane of glass with a fog sheet painted on a canvas; repaints only when the (quantised) state changes */
class Glass {
  mesh: THREE.Mesh; private cv: HTMLCanvasElement; private tex: THREE.CanvasTexture; private key = "";
  constructor(R: THREE.Object3D, geo: THREE.BufferGeometry, w = 512, h = 320) {
    this.cv = document.createElement("canvas"); this.cv.width = w; this.cv.height = h;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.mesh.layers.set(NOINK); this.mesh.renderOrder = 2; R.add(this.mesh);
  }
  set(s: Fog, rain: number) {
    const q = (v: number) => Math.round(v * 40) / 40;
    const key = [s.amt, s.clr, s.creep, s.wipe, s.wipeK, s.smear, s.bloom, s.drip, rain].map(q).join("|");
    if (key === this.key) return;
    this.key = key;
    fogSheet(this.cv.getContext("2d")!, this.cv.width, this.cv.height, s, rain);
    this.tex.needsUpdate = true;
  }
}
const fogOf = (amt: number): Fog => ({ amt, clr: 0, creep: 0, wipe: 0, wipeK: 0, smear: 0, bloom: 0, drip: 0 });

// ---------------- rain ----------------
/** falling streaks in a box round the camera's subject; intensity 0..1 */
class Rain {
  lines: THREE.LineSegments; private n = 700; private seed: Float32Array;
  constructor(R: THREE.Object3D) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.n * 6), 3));
    this.seed = new Float32Array(this.n * 3);
    for (let i = 0; i < this.n; i++) { this.seed[i * 3] = hh(i, 1); this.seed[i * 3 + 1] = hh(i, 2); this.seed[i * 3 + 2] = hh(i, 3); }
    this.lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color(0.86, 0.92, 1.0), transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    this.lines.frustumCulled = false; this.lines.layers.set(NOINK); R.add(this.lines);
  }
  update(f: number, c: V3, k: number) {
    this.lines.visible = k > 0.02;
    if (!this.lines.visible) return;
    const t = f / FPS, p = this.lines.geometry.attributes.position as THREE.BufferAttribute, H = 6, W = 9, D = 9;
    const n = Math.round(this.n * k);
    for (let i = 0; i < this.n; i++) {
      if (i >= n) { p.setXYZ(i * 2, 0, -50, 0); p.setXYZ(i * 2 + 1, 0, -50, 0); continue; }
      const sx = this.seed[i * 3], sy = this.seed[i * 3 + 1], sz = this.seed[i * 3 + 2];
      const y = c[1] - 1.5 + H - ((t * 7.5 + sy * H) % H), x = c[0] + (sx - 0.5) * W - 0.08 * ((t * 7.5 + sy * H) % H), z = c[2] + (sz - 0.5) * D;
      p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.03, y + 0.32, z);
    }
    p.needsUpdate = true;
    (this.lines.material as THREE.LineBasicMaterial).opacity = 0.35 + 0.25 * k;
  }
}

// ---------------- CAR: the driveway, the house, the street ----------------
const buildDriveway = (R: THREE.Object3D) => {
  const b = new Batch(), sh = new Batch();
  // lawns (both sides of the drive, and across the street), the drive, the sidewalk, the road
  const lawn = lam("acLawn", () => ({ map: (() => { const t = grassHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), color: "#c8d8b0" }));
  b.add(floorQ(-30, -1.9, -9, 8.2, 0, 14, 9), lawn); b.add(floorQ(1.9, 30, -9, 8.2, 0, 14, 9), lawn); b.add(floorQ(-30, 30, 17.6, 40, 0, 30, 11), lawn);
  b.add(floorQ(-1.9, 1.9, -6, 8.2, 0.005, 1, 1), sm("acDrive", pavingRelief("acDriveP", ["#c9c2b6", "#bdb6aa", "#d2ccc0"], { cols: 4, rows: 4 }), 1.4, 5));
  b.add(floorQ(-30, 30, 8.2, 9.9, 0.03, 1, 1), sm("acWalk", pavingRelief("acWalkP", ["#d8d4cc", "#cfcac0", "#e0dcd4"], { cols: 2, rows: 1 }), 30, 1));
  b.add(floorQ(-30, 30, 16.0, 17.6, 0.03, 1, 1), sm("acWalk2", pavingRelief("acWalkP2", ["#d8d4cc", "#cfcac0", "#e0dcd4"], { cols: 2, rows: 1 }), 30, 1));
  b.add(floorQ(-30, 30, 9.9, 16.0, 0.0, 1, 1), sm("acRoad", asphaltRelief("acRoadP"), 12, 2));
  // curbs and the road's centre line
  for (const z of [9.9, 16.0]) bevel(b, -30, 0, z - 0.08, 30, 0.1, z + 0.08, col("acCurb", "#e4e0d8"), 0.02);
  for (let x = -28; x < 30; x += 3) box(b, x, 0.004, 12.92, x + 1.6, 0.008, 13.08, col("acLine", "#f2d24a"));
  // ---- the house behind the car: yellow siding wall, white garage door, front door, a window, porch lamp, roof ----
  const zw = -4.6;
  sh.add(wallZ(-9, 9, 0, 3.3, zw, 2.2), sm("acSiding", plasterWall("acSidingP", "#f4c95d", { stripe: "#e8b94c", stripeW: 22 }), 1, 1));
  sh.build(R, false);
  const white = col("acTrim", "#f6f2ea");
  for (let k = 0; k < 4; k++) bevel(b, -1.55, 0.04 + k * 0.57, zw, 1.55, 0.58 + k * 0.57, zw + 0.06, white, 0.03);
  bevel(b, -1.7, 0, zw, -1.55, 2.4, zw + 0.12, white, 0.02); bevel(b, 1.55, 0, zw, 1.7, 2.4, zw + 0.12, white, 0.02); bevel(b, -1.7, 2.32, zw, 1.7, 2.46, zw + 0.12, white, 0.02);
  // front door (red) with frame, porch light
  bevel(b, 3.0, 0, zw, 3.95, 2.15, zw + 0.06, col("acDoor", "#c8323a"), 0.03);
  bevel(b, 2.9, 0, zw, 3.0, 2.25, zw + 0.1, white, 0.02); bevel(b, 3.95, 0, zw, 4.05, 2.25, zw + 0.1, white, 0.02); bevel(b, 2.9, 2.15, zw, 4.05, 2.25, zw + 0.1, white, 0.02);
  b.add(new THREE.SphereGeometry(0.04, 10, 8), col("acKnob", "#e8c45a"), new THREE.Matrix4().makeTranslation(3.85, 1.05, zw + 0.09));
  const lampP: V3 = [2.65, 1.95, zw + 0.12];
  bevel(b, lampP[0] - 0.08, lampP[1] - 0.14, zw, lampP[0] + 0.08, lampP[1] + 0.14, zw + 0.16, col("acLampBox", "#2a2430"), 0.02);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.2) }));
  bulb.position.set(lampP[0], lampP[1], zw + 0.17); bulb.layers.set(NOINK); R.add(bulb);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.75, 0.4), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.set(lampP[0], lampP[1], zw + 0.25); glow.scale.setScalar(0.9); glow.layers.set(NOINK); R.add(glow);
  // a window with shutters (left) showing a warm room
  picture(R, "acHouseWin", 300, 300, (p) => {
    const g = p.g; g.fillStyle = "#fbe3b0"; g.fillRect(0, 0, 300, 300); g.fillStyle = "#e8a85a"; g.fillRect(0, 190, 300, 110);
    p.ell(90, 120, 40, 40, "#ffe9a8", 0); p.stroke([[150, 0], [150, 300]], 14, "#f6f2ea"); p.stroke([[0, 150], [300, 150]], 14, "#f6f2ea");
  }, [-3.6, 1.55, zw + 0.02], 1.2, 1.2);
  bevel(b, -4.3, 0.85, zw, -2.9, 0.95, zw + 0.16, white, 0.02);
  for (const s of [-1, 1]) bevel(b, -3.6 + s * 0.82 - 0.2, 0.95, zw, -3.6 + s * 0.82 + 0.2, 2.15, zw + 0.06, col("acShutter", "#2f6a8a"), 0.02);
  // the roof over the front: a sloping eave with a gutter
  const roofM = col("acRoof", "#8a4a3a");
  b.add(quad(V(-9.5, 3.3, zw + 0.6), V(9.5, 3.3, zw + 0.6), V(9.5, 4.9, zw - 2.0), V(-9.5, 4.9, zw - 2.0), 1, 1), roofM);
  bevel(b, -9.5, 3.18, zw + 0.5, 9.5, 3.32, zw + 0.68, col("acGutter", "#f6f2ea"), 0.03);
  bevel(b, -8.6, 0, zw + 0.05, -8.48, 3.2, zw + 0.17, col("acGutter", "#f6f2ea"), 0.03);
  // hedges along both sides of the drive
  const hedge = col("acHedge", "#4f8a4a");
  for (const x of [-2.6, 2.6]) for (let z = -3.8; z < 6.5; z += 1.2) b.add(new RoundedBoxGeometry(0.9, 0.85, 1.25, 3, 0.35), hedge, new THREE.Matrix4().makeTranslation(x + 0.1 * Math.sin(z * 3), 0.42, z));
  // a bare winter tree (left, behind the hedge)
  const bark = col("acBark", "#7a5a44");
  const tree = (x: number, z: number, s: number) => {
    b.add(new THREE.CylinderGeometry(0.09 * s, 0.16 * s, 2.6 * s, 8).translate(x, 1.3 * s, z), bark);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * 6.28 + 0.4, y = (1.5 + 0.18 * k) * s, l = (0.9 - 0.06 * k) * s;
      const g = new THREE.CylinderGeometry(0.025 * s, 0.06 * s, l, 6).translate(0, l / 2, 0);
      const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeRotationZ(-0.75 - 0.15 * (k % 2)));
      b.add(g, bark, m);
    }
  };
  tree(-4.6, -2.4, 1.15); tree(5.2, -2.9, 1.0);
  // the mailbox at the end of the drive (red on a post)
  bevel(b, 2.35, 0, 7.4, 2.45, 1.0, 7.5, col("acPost", "#6a4a34"), 0.01);
  bevel(b, 2.2, 1.0, 7.25, 2.6, 1.28, 7.7, col("acMail", "#d8423a"), 0.08);
  // ---- across the street: houses (cream, sky blue, pink) with roofs and painted fronts, pines, a lamp post ----
  const houseCols = ["#f4ead2", "#9fc8e8", "#f2b8c0", "#cfe6b8", "#f4d6a0"];
  for (let i = 0; i < 6; i++) {
    const x = -16 + i * 6.4, w = 5.0, zf = 22, h = 3.2 + 0.4 * (i % 2);
    bevel(b, x - w / 2, 0, zf, x + w / 2, h, zf + 5, col("acFar" + (i % 5), houseCols[i % 5]), 0.05);
    b.add(quad(V(x + w / 2 + 0.3, h, zf - 0.3), V(x - w / 2 - 0.3, h, zf - 0.3), V(x - w / 2 - 0.3, h + 1.4, zf + 2.5), V(x + w / 2 + 0.3, h + 1.4, zf + 2.5), 1, 1), col("acFarRoof", "#7a4a3a"));
    picture(R, "acFarFront" + (i % 3), 400, 260, (p) => {
      const g = p.g; g.clearRect(0, 0, 400, 260);
      for (const xx of [40, 270]) { g.fillStyle = "#fbe7b0"; g.fillRect(xx, 60, 90, 80); g.strokeStyle = "#f6f2ea"; g.lineWidth = 10; g.strokeRect(xx, 60, 90, 80); }
      g.fillStyle = ["#c8323a", "#2f6a8a", "#3f8a5a"][i % 3]; g.fillRect(165, 110, 70, 150);
    }, [x, 1.3, zf - 0.01], 4.0, 2.6, Math.PI);
  }
  const pine = col("acPine", "#2f6a4a");
  for (let i = 0; i < 7; i++) {
    const x = -18 + i * 6.1 + 2.6, z = 19.5 + 1.2 * hh(i, 1);
    b.add(new THREE.ConeGeometry(0.9, 2.6, 9).translate(x, 1.9, z), pine); b.add(new THREE.ConeGeometry(0.7, 2.0, 9).translate(x, 3.0, z), pine);
    b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.7, 6).translate(x, 0.35, z), bark);
  }
  bevel(b, -4.05, 0, 9.15, -3.95, 3.6, 9.25, col("acLampPost", "#3a3d4a"), 0.02);
  bevel(b, -4.35, 3.55, 9.1, -3.75, 3.7, 9.3, col("acLampPost", "#3a3d4a"), 0.03);
  // puddles on the wet drive (static, glossy)
  const pud = (x: number, z: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24).scale(w, d, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.72, 0.82), transparent: true, opacity: 0.55, depthWrite: false }));
    m.position.set(x, 0.012, z); m.layers.set(NOINK); R.add(m);
  };
  pud(1.1, 3.4, 0.7, 0.35); pud(-1.2, 5.8, 0.5, 0.28); pud(0.4, -3.2, 0.6, 0.3);
  b.build(R);
};

// ---------------- the car ----------------
type CarRig = { ws: Glass; sides: Glass; pdoor: THREE.Group; dwin: Glass; wipers: THREE.Group[]; heads: THREE.Sprite[] };
const buildCar = (R: THREE.Object3D): CarRig => {
  const b = new Batch(), cab = new Batch(), C = S.CAR, W = S.WS;
  const teal = col("acTeal", "#2bb0a6"), tealD = col("acTealD", "#1f8f86"), dark = col("acDark", "#2a2d38"), chrome = col("acChrome", "#d8dde4");
  // ---- lower body: the engine block, the rear block, the driver's side panel, the floor; the passenger door is a group
  bevel(b, -C.x, C.sill, W.z0 - 0.02, C.x, C.belt, C.front, teal, 0.14);           // hood + front
  hullBox(R, -C.x, C.sill, W.z0 - 0.02, C.x, C.belt, C.front, 0.14);
  bevel(b, -C.x, C.sill, C.back, C.x, C.belt, -0.55, teal, 0.14);                  // rear
  hullBox(R, -C.x, C.sill, C.back, C.x, C.belt, -0.55, 0.14);
  bevel(b, C.x - 0.1, C.sill, -0.6, C.x, C.belt, W.z0, teal, 0.04);                 // driver's side panel
  box(b, -C.x + 0.05, C.sill, -0.6, C.x - 0.05, 0.42, W.z0, col("acFloor", "#3a3540"));
  // the underside (dark, so a low lens never sees into the body) and the A/C drain tube
  const under = new THREE.Mesh(new THREE.PlaneGeometry(2 * C.x - 0.1, C.front - C.back - 0.1).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#2a2a30" }));
  under.position.set(0, C.sill + 0.002, (C.front + C.back) / 2); R.add(under);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 8).translate(S.DRAIN[0], S.DRAIN[1] + 0.005, S.DRAIN[2]), dark);
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 8).rotateX(Math.PI / 2).translate(S.DRAIN[0], C.sill - 0.02, S.DRAIN[2] - 0.15), dark);
  // hood crease, front: bumper, grille, round headlights (lit: it's a dark rainy morning), the FOGGY plate
  bevel(b, -0.7, C.belt - 0.02, 1.2, 0.7, C.belt + 0.02, 2.0, tealD, 0.02);
  bevel(b, -C.x - 0.02, C.sill - 0.02, C.front - 0.12, C.x + 0.02, 0.56, C.front + 0.08, col("acBumper", "#e8e4dc"), 0.08);
  bevel(b, -0.45, 0.58, C.front - 0.05, 0.45, 0.84, C.front + 0.03, dark, 0.06);
  for (let k = 0; k < 4; k++) box(b, -0.4, 0.62 + k * 0.055, C.front + 0.03, 0.4, 0.64 + k * 0.055, C.front + 0.04, chrome);
  const heads: THREE.Sprite[] = [];
  for (const s of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 20).rotateX(Math.PI / 2).translate(s * 0.68, 0.74, C.front + 0.01), chrome);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.8, 1.4) }));
    lens.position.set(s * 0.68, 0.74, C.front + 0.06); lens.layers.set(NOINK); R.add(lens);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.92, 0.7), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
    gl.position.set(s * 0.68, 0.74, C.front + 0.12); gl.scale.setScalar(0.7); gl.layers.set(NOINK); R.add(gl); heads.push(gl);
  }
  picture(R, "acPlate", 520, 130, plate, [0, 0.43, C.front + 0.085], 0.52, 0.13);
  // rear lights + bumper
  bevel(b, -C.x - 0.02, C.sill - 0.02, C.back - 0.06, C.x + 0.02, 0.55, C.back + 0.1, col("acBumper", "#e8e4dc"), 0.08);
  for (const s of [-1, 1]) bevel(b, s * 0.78 - 0.12, 0.66, C.back - 0.02, s * 0.78 + 0.12, 0.86, C.back + 0.02, col("acTail", "#e8423a"), 0.03);
  // wheels (tyre + white hub), arches darkened
  for (const sx of [-1, 1]) for (const z of [-1.35, 1.35]) {
    b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 24).rotateZ(Math.PI / 2).translate(sx * 0.86, 0.36, z), col("acTyre", "#26252c"));
    b.add(new THREE.CylinderGeometry(0.18, 0.18, 0.25, 16).rotateZ(Math.PI / 2).translate(sx * 0.86, 0.36, z), col("acHub", "#e8e4dc"));
  }
  // ---- the cabin: pillars and the roof (cast no shadow, so the cabin stays lit), side mirrors ----
  const pil = (a: V3, c: V3, t = 0.06) => {
    const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), L = d.length();
    const g = new RoundedBoxGeometry(t, L, t * 1.4, 2, t * 0.4);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    cab.add(g, teal, new THREE.Matrix4().compose(new THREE.Vector3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), q, new THREE.Vector3(1, 1, 1)));
  };
  for (const s of [-1, 1]) {
    pil([s * (W.hw + 0.04), W.y0, W.z0], [s * (W.hw + 0.04), W.y1, W.z1], 0.08);                   // A
    pil([s * 0.9, C.belt, -0.56], [s * 0.9, C.roof - 0.04, -0.56], 0.09);                            // B
    pil([s * 0.88, C.belt, -1.95], [s * 0.86, C.roof - 0.04, -1.55], 0.1);                           // C
    bevel(b, s * 0.96 - 0.06, 1.02, W.z0 - 0.1, s * 0.96 + 0.06 + s * 0.12, 1.16, W.z0 + 0.02, teal, 0.03); // mirror
  }
  bevel(cab, -0.92, C.roof - 0.06, -1.6, 0.92, C.roof, W.z1 + 0.02, teal, 0.06);                      // roof
  bevel(cab, -0.88, C.roof - 0.09, -1.55, 0.88, C.roof - 0.06, W.z1, col("acLiner", "#e8e4dc"), 0.02); // liner
  bevel(cab, -0.95, W.y0 - 0.04, W.z0 - 0.04, 0.95, W.y0 + 0.02, W.z0 + 0.06, tealD, 0.02);           // cowl
  cab.build(R, false);
  // roof rails (a bit of character)
  for (const s of [-1, 1]) bevel(b, s * 0.72 - 0.03, C.roof, -1.4, s * 0.72 + 0.03, C.roof + 0.05, 0.0, dark, 0.02);
  // ---- inside: the cream dash, the A/C panel's housing, vents, the steering wheel, seats, mirror ----
  const cream = col("acDash", "#efe4cc"), D = S.DASH;
  bevel(b, -0.86, D.low, D.face, 0.86, D.top, W.z0 + 0.02, cream, 0.06);
  box(b, -0.55, D.top - 0.004, S.VENT[2] - 0.03, 0.55, D.top + 0.008, S.VENT[2] + 0.03, dark);      // the defrost vent slot
  for (let k = 0; k < 6; k++) box(b, -0.5 + k * 0.2, D.top + 0.008, S.VENT[2] - 0.03, -0.48 + k * 0.2, D.top + 0.012, S.VENT[2] + 0.03, chrome);
  for (const s of [-1, 1]) bevel(b, s * 0.62 - 0.1, 0.8, D.face - 0.02, s * 0.62 + 0.1, 0.92, D.face + 0.005, dark, 0.03); // face vents
  bevel(b, -0.2, 0.66, D.face - 0.03, 0.2, 0.92, D.face + 0.01, col("acStack", "#3a3e4c"), 0.03);    // the panel housing (the card sits on it)
  bevel(b, -0.17, 0.42, -0.5, 0.17, 0.62, D.face, col("acConsole", "#3a3540"), 0.04);                 // centre console
  // steering wheel: rim, three spokes, hub, column
  const wm = new THREE.Matrix4().makeTranslation(...S.WHEEL).multiply(new THREE.Matrix4().makeRotationX(0.45));
  b.add(new THREE.TorusGeometry(0.19, 0.028, 10, 32), dark, wm);
  for (const a of [0, 2.1, 4.2]) b.add(new THREE.BoxGeometry(0.17, 0.035, 0.02).translate(0.085, 0, 0).rotateZ(a - 1.57), dark, wm);
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16).rotateX(Math.PI / 2), col("acHorn", "#e0483e"), wm);
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 8).rotateX(Math.PI / 2 + 0.45).translate(0, 0, 0.16), dark, wm);
  // seats (slate blue: skin and hair read against them)
  const seat = col("acSeat", "#3e4a6a"), seatD = col("acSeatD", "#334060");
  for (const x of [S.HERO_P[0], S.FRI_P[0]]) {
    bevel(b, x - 0.27, 0.42, -0.48, x + 0.27, 0.62, 0.16, seat, 0.07);
    bevel(b, x - 0.26, 0.6, -0.6, x + 0.26, 1.48, -0.4, seat, 0.08);
    bevel(b, x - 0.16, 1.52, -0.58, x + 0.16, 1.72, -0.44, seatD, 0.06);
    box(b, x - 0.03, 1.46, -0.52, x - 0.02, 1.54, -0.5, chrome); box(b, x + 0.02, 1.46, -0.52, x + 0.03, 1.54, -0.5, chrome);
  }
  bevel(b, -0.85, 0.42, -1.55, 0.85, 0.66, -0.9, seat, 0.07); bevel(b, -0.85, 0.62, -1.75, 0.85, 1.35, -1.55, seat, 0.08); // rear bench
  // rear-view mirror on its stem
  bevel(b, -0.012, 1.74, 0.29, 0.012, C.roof - 0.08, 0.31, dark, 0.005);
  bevel(b, -0.13, 1.66, 0.3, 0.13, 1.75, 0.34, dark, 0.03);
  b.add(new THREE.PlaneGeometry(0.22, 0.07).rotateY(Math.PI).translate(0, 1.705, 0.298), col("acMirror", "#bcd4e8"));
  // ---- the passenger door (its window rolls down into it in L9-L10) ----
  const pdoor = new THREE.Group(), db = new Batch(), L = S.PDOOR.z0 - S.PDOOR.z1;
  bevel(db, -0.1, C.sill + 0.02, -L, 0, C.belt, 0, teal, 0.04);
  bevel(db, -0.105, 0.62, -L * 0.6, -0.09, 0.66, -L * 0.25, dark, 0.01);                              // handle
  bevel(db, -0.012, 0.5, -L + 0.08, 0.0, 0.94, -0.08, col("acDoorIn", "#3e4a6a"), 0.02);              // inner trim
  db.build(pdoor); pdoor.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
  hullBox(pdoor, -0.1, C.sill + 0.02, -L, 0, C.belt, 0, 0.04);
  // its window frame
  const fb = new Batch();
  bevel(fb, -0.07, C.belt, -L + 0.05, -0.02, C.roof - 0.06, -L + 0.11, teal, 0.02);
  bevel(fb, -0.07, C.roof - 0.1, -L + 0.05, -0.02, C.roof - 0.05, -0.18, teal, 0.02);
  fb.build(pdoor, false);
  const dwin = new Glass(pdoor, quad(V(-0.045, C.belt, 0), V(-0.045, C.belt, -L + 0.08), V(-0.045, C.roof - 0.08, -L + 0.08), V(-0.045, W.y1 - 0.1, -0.28), 1, 1), 256, 192);
  pdoor.position.set(S.PDOOR.x, 0, S.PDOOR.z0); R.add(pdoor);
  // ---- glass: the windshield (live fog), side windows and the rear window (lighter fog, one shared sheet) ----
  const ws = new Glass(R, quad(V(-W.hw, W.y0, W.z0), V(W.hw, W.y0, W.z0), V(W.hw, W.y1, W.z1), V(-W.hw, W.y1, W.z1), 1, 1));
  const sideGeo = new THREE.BufferGeometry();
  const parts = [
    quad(V(0.9, C.belt, -0.58), V(0.9, C.belt, W.z0), V(0.9, W.y1 - 0.06, W.z1 + 0.04), V(0.9, C.roof - 0.08, -0.58), 1, 1),
    quad(V(0.88, C.belt, -1.93), V(0.9, C.belt, -0.62), V(0.9, C.roof - 0.08, -0.62), V(0.86, C.roof - 0.08, -1.56), 1, 1),
    quad(V(-0.88, C.belt, -1.93), V(-0.9, C.belt, -0.62), V(-0.9, C.roof - 0.08, -0.62), V(-0.86, C.roof - 0.08, -1.56), 1, 1),
    quad(V(0.86, C.belt, -1.98), V(-0.86, C.belt, -1.98), V(-0.84, C.roof - 0.08, -1.58), V(0.84, C.roof - 0.08, -1.58), 1, 1),
  ];
  const merged = parts;
  const pos: number[] = [], uv: number[] = [], nrm: number[] = [];
  for (const g of merged) { pos.push(...(g.attributes.position.array as Float32Array)); uv.push(...(g.attributes.uv.array as Float32Array)); nrm.push(...(g.attributes.normal.array as Float32Array)); }
  sideGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); sideGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); sideGeo.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  const sides = new Glass(R, sideGeo, 256, 192);
  // the door window shares the side sheet's state (set with it each frame)
  (sides as unknown as { twin: Glass }).twin = dwin;
  // ---- wipers: two blades lying on the glass, pivoting about the glass normal ----
  const tilt = Math.atan2(W.z0 - W.z1, W.y1 - W.y0);
  const wipers: THREE.Group[] = [];
  for (const px of [-0.42, 0.22]) {
    const piv = new THREE.Group(); piv.position.set(px, W.y0 + 0.03, W.z0 + 0.03); piv.rotation.x = -tilt;
    const arm = new THREE.Group(), ab = new Batch();
    bevel(ab, 0, -0.012, 0.01, 0.6, 0.012, 0.035, dark, 0.01);
    ab.build(arm); arm.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
    arm.rotation.z = 0.08; piv.add(arm); R.add(piv); wipers.push(arm);
  }
  b.build(R);
  return { ws, sides, pdoor, dwin, wipers, heads };
};

// ---------------- DUCT (x 300): the cutaway stage ----------------
const buildDuct = (R: THREE.Object3D) => {
  const b = new Batch(), X = S.DUCTX;
  b.add(floorQ(X - 12, X + 12, -6, 10, 0, 1, 1), sm("dcFloor", pavingRelief("dcFloorP", ["#e8ecf0", "#dde3ea", "#eef1f4"], { cols: 2, rows: 2 }), 12, 8));
  const sh = new Batch(); sh.add(wallZ(X - 14, X + 14, 0, 10, -2.0, 2.5), sm("dcWall", plasterWall("dcWallP", "#bfe0f2", { stripe: "#b2d6ec", stripeW: 60 }), 1, 1)); sh.build(R, false);
  // big silver ducts behind (far layer) and floor bolts
  const silver = col("dcSilver", "#c8d0da"), band = col("dcBand", "#9aa4b2");
  for (const [x, r] of [[-2.6, 0.55], [2.7, 0.45]] as [number, number][]) {
    b.add(new THREE.CylinderGeometry(r, r, 6, 24).translate(X + x, 3.0, -1.3), silver);
    for (let y = 0.6; y < 6; y += 1.1) b.add(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.08, 24).translate(X + x, y, -1.3), band);
  }
  bevel(b, X - 1.55, 0, -0.1, X + 1.55, 0.18, 0.25, col("dcPlinth", "#3a3e4c"), 0.04);
  b.build(R);
};

// ---------------- SUM (x -300): the sunny patio ----------------
const buildSummer = (R: THREE.Object3D) => {
  const b = new Batch(), X = S.SUMX, T = S.TABLE;
  b.add(floorQ(X - 12, X + 12, -3.0, 8, 0, 1, 1), sm("smDeck", planksRelief("smDeckP", ["#d8a86a", "#cc9a5c", "#e2b478"], { rows: 8 }), 6, 3));
  const lawn = lam("smLawn", () => ({ map: (() => { const t = grassHD(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), color: "#b8e090" }));
  b.add(floorQ(X - 40, X + 40, -40, -3.0, 0, 30, 14), lawn);
  // white picket fence and a hedge behind it
  const white = col("smPicket", "#f8f6f0");
  for (let x = X - 6; x <= X + 6; x += 0.22) { bevel(b, x - 0.06, 0, -3.2, x + 0.06, 1.05, -3.14, white, 0.02); b.add(new THREE.ConeGeometry(0.085, 0.14, 4).rotateY(Math.PI / 4).translate(x, 1.12, -3.17), white); }
  for (const y of [0.3, 0.8]) bevel(b, X - 6, y, -3.26, X + 6, y + 0.08, -3.2, white, 0.02);
  for (let x = X - 7; x < X + 7; x += 1.3) b.add(new THREE.SphereGeometry(0.9, 10, 8).scale(1, 0.9, 0.8).translate(x, 1.1, -4.2), col("smHedge", "#5aa04a"));
  // the round table (white top, teal legs) and a chair
  b.add(new THREE.CylinderGeometry(T.r, T.r, 0.05, 32).translate(T.c[0], T.top - 0.025, T.c[2]), col("smTop", "#f8f6f0"));
  b.add(new THREE.CylinderGeometry(0.04, 0.05, T.top - 0.05, 10).translate(T.c[0], (T.top - 0.05) / 2, T.c[2]), col("smLeg", "#2bb0a6"));
  b.add(new THREE.CylinderGeometry(0.3, 0.32, 0.04, 20).translate(T.c[0], 0.02, T.c[2]), col("smLeg", "#2bb0a6"));
  // a striped parasol over it
  const stripes = ["#e8423a", "#f8f6f0"];
  for (let k = 0; k < 8; k++) b.add(new THREE.ConeGeometry(1.4, 0.45, 8, 1, true, (k * Math.PI) / 4, Math.PI / 4).translate(T.c[0], 2.35, T.c[2]), col("smPara" + (k % 2), stripes[k % 2]));
  b.add(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 8).translate(T.c[0], 1.2, T.c[2]), col("smPole", "#8a5a34"));
  b.build(R);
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
  private car: CarRig; private rain: Rain;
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
    buildDriveway(R);
    this.car = buildCar(R);
    buildDuct(R);
    buildSummer(R);
    this.rain = new Rain(R);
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

  private shadowCache = new Map<number, { c: THREE.Vector3; r: number }>();
  private shotShadow(id: number, s: ShotDef) {
    let v = this.shadowCache.get(id);
    if (v) return v;
    const pts: THREE.Vector3[] = []; let dMax = 0;
    for (let f = s.a; f < s.b; f += 2) {
      const c = camAt(id, f); pts.push(new THREE.Vector3(...c.look));
      dMax = Math.max(dMax, Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]));
    }
    const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, pts.length));
    const spread = pts.reduce((m, p) => Math.max(m, p.distanceTo(c)), 0);
    v = { c, r: THREE.MathUtils.clamp(dMax * 1.15 + 6 + spread, 9, 40) };
    this.shadowCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s: ShotDef = SHOTS[id - 1], Lp = LIGHTS[s.light];
    const c = camAt(id, f), t = f / FPS;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    // one fixed shadow frustum per shot (no crawling shadow edges)
    const sh = this.shotShadow(id, s);
    const Rr = sh.r;
    this.sun.position.copy(sh.c).addScaledVector(sunDir, 120); this.sun.target.position.copy(sh.c);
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

    // ---- the car's moving parts ----
    const fs = id === S.COVER_ID ? S.COVER_STAGE : f;
    const rain = S.rainAt(id), car = this.car, place = S.placeOf(id);
    if (place === "CAR") {
      car.ws.set(S.fogAt(id, fs), rain);
      // side and rear windows: heavy fog on the rainy morning, lighter after the clearing, creeping back in L16
      const fg = S.fogAt(id, fs), sideAmt = id === 1 || id === S.COVER_ID ? 0.85 : 0.3 + 0.9 * fg.creep;
      car.sides.set(fogOf(sideAmt), rain);
      (car.sides as unknown as { twin: Glass }).twin.set(fogOf(sideAmt), rain);
      // the passenger window slides down into the door (L9-L10)
      car.dwin.mesh.position.y = -0.9 * S.winDown(id, fs); car.dwin.mesh.visible = S.winDown(id, fs) < 0.98;
      // wipers: resting, one sweep at the payoff
      const wk = id === 7 && fs >= S.WIPERS0 ? Math.sin(Math.PI * S.clamp01((fs - S.WIPERS0) / 22)) : 0;
      for (const w of car.wipers) w.rotation.z = 0.08 + 1.75 * wk;
      for (const h of car.heads) (h.material as THREE.SpriteMaterial).opacity = id === 1 ? 0.75 : 0.45;
    }
    this.rain.update(f, c.look, rain);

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
    void t; void wallZb; void woodPanel;
    return focus;
  }
}
export type { V3 };
