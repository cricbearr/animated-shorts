// Paris 1925 as one three.js scene: sky, clouds, the street (police station, cafe, news kiosk), the Champ de Mars and
// the Eiffel Tower (real size, iron lattice), the limo, and the open-top sets far off the map: the hotel suite, Poisson's
// parlour, the bribe board and the railway platform. update(id, f, camera) poses everything for shot id at frame f.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone, buildParis, lam, Batch, boxGeo, quad, prop } from "./build";
import { ctex, cloudHD, stoneHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { wallSign, legSign, forSalePoster, paperPlain } from "./ftoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3 } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_fat", "tree-high-round", "plant_bushLarge", "plant_bushDetailed", "plant_bush",
  "stall-green", "stall-bench", "cart", "lantern", "hedge"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`eiffel/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

/** every lens position of the film looking at its subject (houses blocking them are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, Math.min(S.TOTAL - 1, f))), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

// ---------------- our sets ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const texM = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => lam(key, () => ({ map: ctex(key, w, h, draw) }));
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
/** an unlit sign face (so the lettering reads in any light) on the NOINK layer, plus an inked backing board */
const sign = (root: THREE.Object3D, b: Batch | null, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw: number, board = true) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(key, cw, ch, (g) => draw(new Pen(g))), color: 0xeeeeee, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); root.add(m);
  if (board && b) {
    const n = V(Math.sin(yaw), 0, Math.cos(yaw)), c = V(...at).addScaledVector(n, -0.03);
    b.add(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04), col("signBack", "#4a3426"), new THREE.Matrix4().makeRotationY(yaw).setPosition(c));
  }
  return m;
};
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
const wallTex = (key: string, top: string, low: string, line: string) => texM(key, 256, 512, (g) => {
  g.fillStyle = top; g.fillRect(0, 0, 256, 512); g.fillStyle = low; g.fillRect(0, 330, 256, 182);
  g.fillStyle = line; g.fillRect(0, 322, 256, 10);
  g.fillStyle = "rgba(90,70,50,0.07)"; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % 256, (i * 97) % 330, 30, 2);
});
const stripeWall = (key: string, a: string, c: string, line: string) => texM(key, 256, 512, (g) => {
  for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? a : c; g.fillRect(x, 0, 32, 512); }
  g.fillStyle = "#7a4a3a"; g.fillRect(0, 340, 256, 172); g.fillStyle = line; g.fillRect(0, 330, 256, 12);
});
const woodFloor = (key: string) => lam(key, () => ({ map: ctex(key, 512, 512, (g, r) => {
  for (let y = 0; y < 512; y += 64) for (let x = -((y / 64) % 2) * 128; x < 512; x += 256) { g.fillStyle = r() < 0.5 ? "#9a6a42" : "#8a5a36"; g.fillRect(x, y, 254, 62); }
}) }));
/** room: floor, four walls (the front wall at z1 is behind the cameras), skirting, and a ceiling that casts no shadow
 *  (so the sun still lights the set, but no sky shows over the walls in the tall 9:16 frame) */
const room = (R: THREE.Object3D, b: Batch, c: V3, hx: number, z0: number, z1: number, h: number, wall: THREE.Material, floor: THREE.Material, tiles = 4) => {
  const [cx, , cz] = c, t = 0.2;
  b.add(floorQ(cx - hx, cx + hx, cz + z0, cz + z1, 0.015, tiles * ((2 * hx) / (z1 - z0)), tiles), floor);
  box(b, cx - hx - t, 0, cz + z0 - t, cx + hx + t, h, cz + z0, wall);
  box(b, cx - hx - t, 0, cz + z0, cx - hx, h, cz + z1 + t, wall);
  box(b, cx + hx, 0, cz + z0, cx + hx + t, h, cz + z1 + t, wall);
  box(b, cx - hx, 0, cz + z1, cx + hx, h, cz + z1 + t, wall);
  box(b, cx - hx, 0, cz + z0, cx + hx, 0.12, cz + z0 + 0.02, col("skirt", "#6b4a34"));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * hx + 0.4, z1 - z0 + 0.4).rotateX(Math.PI / 2), col("ceiling", "#f2e8d0"));
  ceil.position.set(cx, h, cz + (z0 + z1) / 2); ceil.castShadow = false; ceil.receiveShadow = false;
  R.add(ceil);
};
/** the tower's iron lattice: bars round the edge and an X of cross-bracing, transparent between (alpha-tested) */
const latticeTex = () => ctex("eiffelLattice", 256, 256, (g) => {
  // bar widths keep ~67 % coverage, so the mip-averaged alpha stays over the 0.5 cut and the tower stays solid far away
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#5a3e2c"; g.lineCap = "square";
  g.lineWidth = 46; g.strokeRect(15, 0, 226, 256);
  g.lineWidth = 26; g.beginPath(); g.moveTo(15, 0); g.lineTo(241, 256); g.moveTo(241, 0); g.lineTo(15, 256); g.stroke();
  g.lineWidth = 22; g.beginPath(); g.moveTo(0, 6); g.lineTo(256, 6); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
  g.strokeStyle = "#8a6448"; g.lineWidth = 32; g.strokeRect(15, 0, 226, 256);
  g.lineWidth = 14; g.beginPath(); g.moveTo(15, 0); g.lineTo(241, 256); g.moveTo(241, 0); g.lineTo(15, 256); g.stroke();
  g.lineWidth = 11; g.beginPath(); g.moveTo(0, 6); g.lineTo(256, 6); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
});
const ironM = () => lam("eiffelIron", () => ({ map: latticeTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
const ironSolid = () => col("eiffelSolid", "#7a5a44");
/** the Eiffel Tower: four lattice legs to the first platform, a lattice frustum to the second, a tall shaft to the
 *  third, the top cabin and mast; decorative arches between the legs. Real size (300 m), centred on S.TOWER. */
const buildTower = (R: THREE.Object3D) => {
  const b = new Batch(), m = ironM(), sol = ironSolid(), [cx, , cz] = S.TOWER, hw = S.towerHW;
  /** one lattice band between heights y0..y1 of a square frustum with half-widths w0..w1, tiled every ~tile m */
  const band = (y0: number, y1: number, w0: number, w1: number, ox = 0, oz = 0, tile = 9) => {
    const nu = Math.max(1, Math.round((2 * w0) / tile)), nv = Math.max(1, Math.round((y1 - y0) / tile));
    const c = (x: number, y: number, z: number) => V(cx + ox + x, y, cz + oz + z);
    b.add(quad(c(-w0, y0, w0), c(w0, y0, w0), c(w1, y1, w1), c(-w1, y1, w1), nu, nv), m);
    b.add(quad(c(w0, y0, -w0), c(-w0, y0, -w0), c(-w1, y1, -w1), c(w1, y1, -w1), nu, nv), m);
    b.add(quad(c(-w0, y0, -w0), c(-w0, y0, w0), c(-w1, y1, w1), c(-w1, y1, -w1), nu, nv), m);
    b.add(quad(c(w0, y0, w0), c(w0, y0, -w0), c(w1, y1, -w1), c(w1, y1, w1), nu, nv), m);
  };
  // legs: each a square frustum whose outer corner follows the tower profile; leg width 26 m at the foot, 14 m at 57 m
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const N = 4;
    for (let k = 0; k < N; k++) {
      const y0 = (57 * k) / N, y1 = (57 * (k + 1)) / N, lw0 = 26 - (12 * k) / N, lw1 = 26 - (12 * (k + 1)) / N;
      const o0 = hw(y0), o1 = hw(y1), c0 = o0 - lw0 / 2, c1 = o1 - lw1 / 2;
      // the frustum is centred on the leg's diagonal; offsets interpolate with height
      const legBand = (ya: number, yb: number, wa: number, wb: number, ca: number, cb: number) => {
        const c = (x: number, y: number, z: number, cc: number) => V(cx + sx * cc + x, y, cz + sz * cc + z);
        const nu = 2, nv = 2;
        b.add(quad(c(-wa, ya, wa, ca), c(wa, ya, wa, ca), c(wb, yb, wb, cb), c(-wb, yb, wb, cb), nu, nv), m);
        b.add(quad(c(wa, ya, -wa, ca), c(-wa, ya, -wa, ca), c(-wb, yb, -wb, cb), c(wb, yb, -wb, cb), nu, nv), m);
        b.add(quad(c(-wa, ya, -wa, ca), c(-wa, ya, wa, ca), c(-wb, yb, wb, cb), c(-wb, yb, -wb, cb), nu, nv), m);
        b.add(quad(c(wa, ya, wa, ca), c(wa, ya, -wa, ca), c(wb, yb, -wb, cb), c(wb, yb, wb, cb), nu, nv), m);
      };
      legBand(y0, y1, lw0 / 2, lw1 / 2, c0, c1);
    }
    // stone pier under each foot
    const c0 = hw(0) - 13;
    box(b, cx + sx * c0 - 14, 0, cz + sz * c0 - 14, cx + sx * c0 + 14, 1.6, cz + sz * c0 + 14, col("pier", "#cfc3ad"));
  }
  // decorative arches between the legs, following the slope of the faces
  const archM = col("eiffelArch", "#6e4f3a");
  for (let side = 0; side < 4; side++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const th = (i / 24) * Math.PI, ax = 37 * Math.cos(th), ay = 6 + 33 * Math.sin(th), d = hw(ay) + 0.4;
      pts.push(side === 0 ? V(cx + ax, ay, cz + d) : side === 1 ? V(cx - ax, ay, cz - d) : side === 2 ? V(cx + d, ay, cz - ax) : V(cx - d, ay, cz + ax));
    }
    for (let i = 0; i < 24; i++) {
      const a = pts[i], c = pts[i + 1], dir = c.clone().sub(a), len = dir.length();
      const g = new THREE.BoxGeometry(len + 0.3, 2.4, 1.0);
      const mm = new THREE.Matrix4().lookAt(a, c, V(0, 1, 0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2));
      mm.setPosition(a.clone().add(c).multiplyScalar(0.5));
      b.add(g, archM, mm);
    }
  }
  // first platform (57 m) with its gallery, second (115 m), the shaft, third platform + cabin (276 m), the mast
  const plat = (y: number, w: number, t: number, skirt: number) => {
    box(b, cx - w, y - t, cz - w, cx + w, y, cz + w, sol);
    box(b, cx - w - 0.6, y - t - skirt, cz - w - 0.6, cx + w + 0.6, y - t, cz + w + 0.6, col("eiffelSkirt", "#8a6a50"));
    box(b, cx - w, y, cz - w, cx + w, y + 1.4, cz + w, m, 0);
  };
  band(57, 115, hw(57) - 2, hw(115) - 1, 0, 0, 8);
  band(115, 276, hw(115) - 1, hw(276), 0, 0, 7);
  plat(59, hw(57) + 1.5, 2.2, 4.5);
  plat(116, hw(115) + 1, 1.6, 2.5);
  plat(278, hw(276) + 1.5, 1.5, 1.2);
  box(b, cx - 4, 279, cz - 4, cx + 4, 286, cz + 4, col("eiffelCabin", "#8a6a50"));
  b.add(new THREE.CylinderGeometry(0.6, 1.4, 16, 10).translate(cx, 294, cz), sol);
  b.build(R);
};

/** a 1920s black limousine (local x forward, wheels on y = 0), its own group so it can drive in */
const makeLimo = (R: THREE.Object3D) => {
  const g = new THREE.Group(), b = new Batch();
  const body = col("limoBody", "#1e1e26"), trim = col("limoTrim", "#c9c2b0"), tyre = col("tyre", "#2a2a2e"), glass = col("limoGlass", "#bfe0f2"), red = col("limoSeat", "#8a2a2a");
  box(b, -2.4, 0.45, -0.85, 2.3, 1.05, 0.85, body);
  box(b, 1.2, 1.05, -0.7, 2.3, 1.25, 0.7, body);                   // bonnet
  box(b, 2.28, 0.5, -0.6, 2.38, 1.2, 0.6, trim);                   // radiator
  box(b, -1.9, 1.05, -0.86, 0.9, 1.95, 0.86, body);                // cabin
  box(b, -1.6, 1.25, -0.87, 0.6, 1.8, 0.87, glass);                // side windows
  box(b, 0.85, 1.2, -0.75, 0.95, 1.85, 0.75, glass);               // windscreen
  box(b, -1.85, 1.08, -0.75, 0.85, 1.12, 0.75, red);
  for (const z of [-0.95, 0.95]) box(b, -2.3, 0.3, z - 0.15, 2.3, 0.4, z + 0.15, body); // running boards
  const wheel = new THREE.CylinderGeometry(0.42, 0.42, 0.24, 18); wheel.rotateX(Math.PI / 2);
  const cap = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 12); cap.rotateX(Math.PI / 2);
  for (const x of [-1.6, 1.6]) for (const z of [-0.85, 0.85]) { b.add(wheel, tyre, new THREE.Matrix4().makeTranslation(x, 0.42, z)); b.add(cap, trim, new THREE.Matrix4().makeTranslation(x, 0.42, z)); }
  for (const z of [-0.5, 0.5]) b.add(new THREE.SphereGeometry(0.14, 10, 8), col("lamp", "#f4f1d0"), new THREE.Matrix4().makeTranslation(2.35, 1.25, z));
  b.build(g);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.matrixAutoUpdate = true; mm.castShadow = true; } });
  R.add(g);
  return g;
};
/** the railway carriage (green, gold trim, windows), local x along the rails; the con man's window at x = +1.2 */
const makeCarriage = (R: THREE.Object3D) => {
  const g = new THREE.Group(), b = new Batch();
  const green = col("carGreen", "#2f5a48"), gold = col("carGold", "#c9a24a"), roof = col("carRoof", "#3a3d47"), glass = col("carGlass", "#bfe0f2"), tyre = col("tyre", "#2a2a2e");
  box(b, -7, 0.75, -1.35, 7, 3.0, 1.35, green);
  box(b, -7.2, 3.0, -1.5, 7.2, 3.35, 1.5, roof);
  box(b, -7, 1.45, 1.351, 7, 1.52, 1.36, gold);
  for (let k = -3; k <= 3; k++) { if (k === 1) continue; box(b, k * 1.9 - 0.55, 1.65, 1.352, k * 1.9 + 0.55, 2.55, 1.37, glass); }
  box(b, 1.2 - 0.62, 1.6, 1.352, 1.2 + 0.62, 2.6, 1.37, col("carWinDark", "#4a3a3a")); // the open window (he leans out in front of it)
  const wheel = new THREE.CylinderGeometry(0.48, 0.48, 0.2, 18); wheel.rotateX(Math.PI / 2);
  for (const x of [-5.2, -4, 4, 5.2]) for (const z of [-1.1, 1.1]) b.add(wheel, tyre, new THREE.Matrix4().makeTranslation(x, 0.48, z));
  b.build(g);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.matrixAutoUpdate = true; mm.castShadow = true; } });
  R.add(g);
  return g;
};

export type Sets = { legSign: THREE.Mesh; legMaps: THREE.Texture[]; limo: THREE.Group; carriage: THREE.Group };
const buildSets = (R: THREE.Object3D, kit: Kit): Sets => {
  const b = new Batch(), post = col("post", "#3a3d47"), wood = col("deskWood", "#9a6a42"), dark = col("deskDark", "#6b4a30");
  buildTower(R);
  // ---- the sign on the north-east leg (SOLD / FOR SALE swap per shot) ----
  const legMaps = [true, false].map((sold) => tex("legSign" + sold, 1000, 520, (p) => legSign(p, sold)));
  const legSignM = new THREE.Mesh(new THREE.PlaneGeometry(S.LEG_SIGN_W, S.LEG_SIGN_H * 1.04), new THREE.MeshBasicMaterial({ map: legMaps[0], color: 0xeeeeee, side: THREE.DoubleSide, alphaTest: 0.4 }));
  legSignM.position.set(...S.LEG_SIGN); legSignM.layers.set(NOINK); R.add(legSignM);
  // ---- Champ de Mars signs ----
  sign(R, b, "paris1925", 900, 560, (p) => wallSign(p, 900, 560, ["PARIS", "1925"], "#2f5a48", "#f6efdc", "#c9a24a"), S.SIGN_1925, 1.3, 0.81, 0);
  box(b, S.SIGN_1925[0] - 0.06, 0, S.SIGN_1925[2] - 0.12, S.SIGN_1925[0] + 0.06, S.SIGN_1925[1] + 0.9, S.SIGN_1925[2] - 0.04, post);
  b.add(new THREE.SphereGeometry(0.22, 12, 8), col("lampGlobe", "#fff6d8"), new THREE.Matrix4().makeTranslation(S.SIGN_1925[0], S.SIGN_1925[1] + 1.05, S.SIGN_1925[2] - 0.08));
  sign(R, b, "tonsSign", 1000, 600, (p) => wallSign(p, 1000, 600, ["7,300 TONS", "OF IRON"], "#fff3c4", "#3a2a20"), S.TONS_SIGN, 1.8, 1.08, 0);
  for (const sx of [-1, 1]) box(b, S.TONS_SIGN[0] + sx * 0.75 - 0.05, 0, S.TONS_SIGN[2] - 0.1, S.TONS_SIGN[0] + sx * 0.75 + 0.05, S.TONS_SIGN[1] - 0.5, S.TONS_SIGN[2] - 0.02, post);
  sign(R, b, "saleStand", 900, 560, (p) => wallSign(p, 900, 560, ["TOWER FOR SALE", "SCRAP ONLY"], "#f6efdc", "#c8323a"), [S.TOUR[0] - 4.2, 1.5, S.TOUR[2] - 3.5], 1.6, 1.0, 0.2);
  for (const sx of [-1, 1]) box(b, S.TOUR[0] - 4.2 + sx * 0.66 - 0.05, 0, S.TOUR[2] - 3.6, S.TOUR[0] - 4.2 + sx * 0.66 + 0.05, 1.0, S.TOUR[2] - 3.5, post);
  for (let i = 0; i < 6; i++) prop(b, kit, "stall-bench", -12 + i * 6.5, 0, -300 + (i % 2) * 1.0 - 60 * Math.floor(i / 3), 1.0, Math.PI / 2 * (i % 2 ? 1 : -1));
  // ---- the street: police sign + blue lamp, the cafe awning and tables, the news kiosk ----
  sign(R, b, "policeSign", 1000, 300, (p) => wallSign(p, 1000, 300, ["POLICE"], "#2a4fa0", "#ffffff", "#f4f1ea"), [-5.9, 3.0, S.POLICE_Z], 2.2, 0.66, Math.PI / 2);
  b.add(new THREE.SphereGeometry(0.2, 12, 8), col("blueLamp", "#5a8fe0"), new THREE.Matrix4().makeTranslation(-5.6, 2.55, S.POLICE_Z + 1.5));
  box(b, -5.95, 2.4, S.POLICE_Z + 1.47, -5.6, 2.44, S.POLICE_Z + 1.53, post);
  {
    const z = S.CAFE_Z, aw = texM("awning", 256, 128, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? "#f4f1ea" : "#c8323a"; g.fillRect(x, 0, 32, 128); } });
    b.add(quad(V(5.96, 2.9, z - 4.2), V(5.96, 2.9, z + 4.2), V(4.6, 2.35, z + 4.2), V(4.6, 2.35, z - 4.2), 4, 1), aw);
    sign(R, b, "cafeSign2", 900, 300, (p) => wallSign(p, 900, 300, ["CAFE"], "#2f5a48", "#ffe9a8", "#c9a24a"), [5.93, 2.0, z - 2.6], 1.2, 0.4, -Math.PI / 2);
    sign(R, b, "cafeSign", 900, 300, (p) => wallSign(p, 900, 300, ["CAFE"], "#2f5a48", "#ffe9a8", "#c9a24a"), [5.92, 3.45, z], 1.8, 0.6, -Math.PI / 2);
    for (const c of [S.CUSTOMER_P, S.CON_CAFE]) {
      box(b, c[0] + 0.1, c[1], c[2] - 0.22, c[0] + 0.56, c[1] + 0.44, c[2] + 0.22, post);
      box(b, c[0] + 0.56, c[1] + 0.44, c[2] - 0.22, c[0] + 0.62, c[1] + 1.0, c[2] + 0.22, post);
    }
    for (const t of [S.CAFE_TABLE, S.CAFE_TABLE2]) {
      b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), col("cafeTop", "#f2ece0"), new THREE.Matrix4().makeTranslation(t[0], t[1] + 0.74, t[2]));
      b.add(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 8), post, new THREE.Matrix4().makeTranslation(t[0], t[1] + 0.37, t[2]));
      b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 12), post, new THREE.Matrix4().makeTranslation(t[0], t[1] + 0.015, t[2]));
    }
  }
  {
    const [kx, ky, kz] = S.KIOSK;
    b.add(new THREE.CylinderGeometry(0.75, 0.75, 2.4, 16).translate(kx, ky + 1.2, kz), col("kioskGreen", "#2f5a48"));
    b.add(new THREE.ConeGeometry(1.0, 0.8, 16).translate(kx, ky + 2.8, kz), col("kioskRoof", "#3a3d47"));
    b.add(new THREE.SphereGeometry(0.14, 8, 6), col("brass", "#c9a24a"), new THREE.Matrix4().makeTranslation(kx, ky + 3.25, kz));
    sign(R, null, "newsSign", 600, 220, (p) => wallSign(p, 600, 220, ["NEWS"], "#fff3c4", "#2a2a2a"), [kx - 0.77, ky + 2.0, kz], 0.9, 0.33, -Math.PI / 2, false);
    for (let i = 0; i < 5; i++) sign(R, null, "kioskPaper" + (i % 4), 520, 400, (p) => paperPlain(p, i), [kx - 0.77, ky + 0.75 + 0.42 * Math.floor(i / 3), kz - 0.45 + 0.45 * (i % 3)], 0.4, 0.31, -Math.PI / 2, false);
  }
  // ---- the hotel suite: striped walls, the long table, chairs, the easel, the door with SECRET MEETING, the window ----
  {
    const [cx, , cz] = S.HT, T = S.TABLE;
    room(R, b, S.HT, S.HT_HX, -S.HT_HZ, S.HT_Z1, S.HT_H, stripeWall("suiteWall", "#efe3c4", "#e6d6b0", "#c9a24a"), woodFloor("suiteFloor"));
    box(b, cx + T.x0, T.h - 0.06, cz + T.z0, cx + T.x1, T.h, cz + T.z1, col("tableGreen", "#2f6a48"));
    box(b, cx + T.x0 - 0.04, T.h - 0.1, cz + T.z0 - 0.04, cx + T.x1 + 0.04, T.h - 0.06, cz + T.z1 + 0.04, dark);
    for (const sx of [T.x0 + 0.15, T.x1 - 0.15]) for (const sz of [T.z0 + 0.15, T.z1 - 0.15]) box(b, cx + sx - 0.05, 0, cz + sz - 0.05, cx + sx + 0.05, T.h - 0.1, cz + sz + 0.05, dark);
    for (const p of [S.LAUGHER, S.POI_HT, S.DEALERS[3]]) { box(b, p[0] - 0.24, 0, p[2] - 0.62, p[0] + 0.24, 0.46, p[2] - 0.12, dark); box(b, p[0] - 0.24, 0.46, p[2] - 0.66, p[0] + 0.24, 1.05, p[2] - 0.6, dark); }
    // easel + poster
    const [ex, , ez] = S.EASEL;
    for (const sx of [-1, 1]) box(b, ex + sx * 0.4 - 0.03, 0, ez - 0.05, ex + sx * 0.4 + 0.03, 1.9, ez + 0.01, wood);
    sign(R, b, "forSalePoster", 600, 800, forSalePoster, [ex, 1.55, ez + 0.05], 0.9, 1.2, 0);
    // the back wall: the door (SECRET MEETING), a framed window with the tower outside, a portrait, a plant
    const bz = cz - S.HT_HZ + 0.03;
    box(b, S.DOOR_SIGN[0] - 0.55, 0, bz, S.DOOR_SIGN[0] + 0.55, 2.3, bz + 0.05, col("door", "#7a4a2a"));
    box(b, S.DOOR_SIGN[0] + 0.32, 1.0, bz + 0.05, S.DOOR_SIGN[0] + 0.4, 1.08, bz + 0.12, col("brass", "#c9a24a"));
    sign(R, null, "secretMeeting", 700, 420, (p) => wallSign(p, 700, 420, ["SECRET", "MEETING"], "#fff3c4", "#c8323a"), [S.DOOR_SIGN[0], S.DOOR_SIGN[1], bz + 0.09], 0.75, 0.45, 0, false);
    sign(R, null, "suiteWindow", 500, 420, (p) => { const g = p.g; g.fillStyle = "#9fc7ee"; g.fillRect(0, 0, 500, 420); g.save(); g.translate(250, 380); g.scale(0.9, 0.9); g.translate(-250, -380); p.poly([[200, 380], [235, 220], [245, 110], [250, 30], [255, 110], [265, 220], [300, 380], [270, 380], [250, 330], [230, 380]], "#7a5a44", 6); g.restore(); g.fillStyle = "#cfe3d0"; g.fillRect(0, 380, 500, 40); }, [cx - 0.6, 1.85, bz + 0.01], 1.4, 1.18, 0, false);
    const fr = col("winFrame", "#f4f1ea");
    box(b, cx - 1.36, 1.2, bz, cx + 0.16, 1.26, bz + 0.12, fr); box(b, cx - 1.36, 2.44, bz, cx + 0.16, 2.5, bz + 0.06, fr);
    for (const x of [-1.36, -0.63, 0.1]) box(b, cx + x, 1.26, bz, cx + x + 0.06, 2.44, bz + 0.06, fr);
    sign(R, b, "suitePlaque", 700, 260, (p) => wallSign(p, 700, 260, ["GRAND HOTEL"], "#2f3446", "#e8c45a", "#c9a24a"), [cx + 3.6, 2.6, bz + 0.02], 1.3, 0.48, 0);
    prop(b, kit, "plant_bushDetailed", cx - 5.2, 0, cz - 3.7, 1.1);
    prop(b, kit, "plant_bushDetailed", cx + 5.2, 0, cz - 3.7, 1.1);
    box(b, cx - S.HT_HX, 3.7, cz - S.HT_HZ, cx + S.HT_HX, 3.84, cz - S.HT_HZ + 0.2, col("cornice", "#c9a24a"));
  }
  // ---- Poisson's parlour: wallpaper, the dinner table, a lamp, a clock ----
  {
    const [cx, , cz] = S.PH;
    room(R, b, S.PH, S.PH_HX, -S.PH_HZ, S.PH_Z1, S.PH_H, wallTex("parlourWall", "#d9b8a0", "#7a5a44", "#5a3a2a"), woodFloor("parlourFloor"));
    const tx = cx + 0.35, tz = cz - 0.25;
    box(b, tx - 0.9, 0.72, tz - 0.5, tx + 0.9, 0.78, tz + 0.5, col("clothWhite", "#f2ece0"));
    for (const sx of [-0.8, 0.8]) for (const sz of [-0.42, 0.42]) box(b, tx + sx - 0.04, 0, tz + sz - 0.04, tx + sx + 0.04, 0.72, tz + sz + 0.04, dark);
    box(b, S.POI_PH[0] - 0.24, 0, S.POI_PH[2] - 0.62, S.POI_PH[0] + 0.24, 0.46, S.POI_PH[2] - 0.12, dark); box(b, S.POI_PH[0] - 0.24, 0.46, S.POI_PH[2] - 0.66, S.POI_PH[0] + 0.24, 1.05, S.POI_PH[2] - 0.6, dark);
    b.add(new THREE.CylinderGeometry(0.03, 0.12, 0.45, 10).translate(tx - 0.6, 1.0, tz - 0.2), col("brass", "#c9a24a"));
    b.add(new THREE.ConeGeometry(0.22, 0.24, 14, 1, true).translate(tx - 0.6, 1.3, tz - 0.2), col("lampShade", "#f2d48a"));
    sign(R, null, "parlourClock", 256, 256, (p) => { p.ell(128, 128, 110, 110, "#f7f1e1", 10); p.stroke([[128, 128], [128, 50]], 10); p.stroke([[128, 128], [180, 150]], 8); }, [cx - 1.8, 2.2, cz - S.PH_HZ + 0.04], 0.5, 0.5, 0, false);
    prop(b, kit, "plant_bush", cx + 2.8, 0, cz - 2.4, 0.9);
  }
  // ---- the bribe board: a wooden frame on a plain backdrop (the drawing itself is a cast card) ----
  {
    const at = S.DIAG;
    b.add(quad(V(at[0] - 4, 0, at[2] - 0.08), V(at[0] + 4, 0, at[2] - 0.08), V(at[0] + 4, 4, at[2] - 0.08), V(at[0] - 4, 4, at[2] - 0.08)), col("boardWall", "#3f5a6a"));
    const fw = col("boardFrame", "#8a5a34");
    box(b, at[0] - 0.62, at[1] - 0.82, at[2] - 0.06, at[0] + 0.62, at[1] - 0.74, at[2] + 0.02, fw);
    box(b, at[0] - 0.62, at[1] + 0.74, at[2] - 0.06, at[0] + 0.62, at[1] + 0.82, at[2] + 0.02, fw);
    for (const sx of [-1, 1]) box(b, at[0] + sx * 0.58 - 0.04, at[1] - 0.82, at[2] - 0.06, at[0] + sx * 0.58 + 0.04, at[1] + 0.82, at[2] + 0.02, fw);
  }
  // ---- the railway platform: platform floor, rails, the station wall with arches, lamps, TO VIENNA ----
  {
    const [px, , pz] = S.TR, stone = lam("platformStone", () => ({ map: stoneHD("platHD", ["#cfc3ad", "#c6b9a2", "#d6cbb6", "#bfb19a"], "#9a8c78") }));
    b.add(floorQ(px - 40, px + 40, pz - 1.4, pz + 6, 0.02, 20, 3), stone);
    b.add(floorQ(px - 60, px + 60, pz - 12, pz - 1.4, 0.0, 30, 4), col("ballast", "#8a8278"));
    for (const z of [S.TRAIN_Z - 0.75, S.TRAIN_Z + 0.75]) box(b, px - 60, 0, z - 0.05, px + 60, 0.12, z + 0.05, col("rail", "#5a5a62"));
    for (let x = -58; x <= 58; x += 1.2) box(b, px + x - 0.12, 0, S.TRAIN_Z - 1.1, px + x + 0.12, 0.06, S.TRAIN_Z + 1.1, col("sleeper", "#6b4a30"));
    box(b, px - 40, 0, pz - 1.6, px + 40, 0.02, pz - 1.4, col("platEdge", "#e8d98a"));
    const arch = texM("stationWall", 512, 512, (g) => {
      g.fillStyle = "#d9c6a0"; g.fillRect(0, 0, 512, 512);
      for (const ax of [128, 384]) { g.fillStyle = "#5a6a7a"; g.beginPath(); g.moveTo(ax - 80, 512); g.lineTo(ax - 80, 220); g.arc(ax, 220, 80, Math.PI, 0); g.lineTo(ax + 80, 512); g.fill(); }
      g.fillStyle = "rgba(90,70,50,0.18)"; for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 512, 4);
    });
    b.add(floorQ(px - 40, px + 40, pz + 6, pz + 20, 0.015, 20, 4), stone);
    b.add(quad(V(px - 40, 0, pz + 20), V(px + 40, 0, pz + 20), V(px + 40, 9, pz + 20), V(px - 40, 9, pz + 20), 8, 1), arch);
    b.add(quad(V(px + 40, 0, pz + 20), V(px - 40, 0, pz + 20), V(px - 40, 9, pz + 20), V(px + 40, 9, pz + 20), 8, 1), arch);
    b.add(quad(V(px + 40, 0, pz - 16), V(px - 40, 0, pz - 16), V(px - 40, 7, pz - 16), V(px + 40, 7, pz - 16), 8, 1), arch);
    sign(R, b, "toVienna", 1000, 300, (p) => wallSign(p, 1000, 300, ["TO VIENNA"], "#f6efdc", "#2a2a2a", "#2f5a48"), S.TRAIN_SIGN, 2.0, 0.6, 0);
    for (const dx of [-0.85, 0.85]) box(b, S.TRAIN_SIGN[0] + dx - 0.05, 0, S.TRAIN_SIGN[2] - 0.1, S.TRAIN_SIGN[0] + dx + 0.05, S.TRAIN_SIGN[1] - 0.3, S.TRAIN_SIGN[2] - 0.02, post);
    for (let x = -24; x <= 24; x += 8) { box(b, px + x - 0.06, 0, pz + 2.5, px + x + 0.06, 3.4, pz + 2.62, post); b.add(new THREE.SphereGeometry(0.2, 10, 8), col("lampGlobe", "#fff6d8"), new THREE.Matrix4().makeTranslation(px + x, 3.55, pz + 2.56)); }
  }
  b.build(R);
  return { legSign: legSignM, legMaps, limo: makeLimo(R), carriage: makeCarriage(R) };
};
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private sets!: Sets;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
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
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.3, d = 600 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    buildParis(R, kit, sightLines());
    this.sets = buildSets(R, kit);
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset, key = id) {
    let v = this.sunCache.get(key);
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
    this.sunCache.set(key, v);
    return v;
  }

  private actor(list: Actor[], i: number, geo?: THREE.BufferGeometry) { while (list.length <= i) list.push(new Actor(this.root, geo)); return list[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s0 = SHOTS[id - 1], lt = S.lightAt(id, f), s: ShotDef = lt === s0.light ? s0 : { ...s0, light: lt, sunAz: 150, sunEl: 14 }, L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L, lt === s0.light ? id : id + 100);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // the leg sign: SOLD from the hook to the start of the last shot, FOR SALE in the last setup (he hung a new one)
    const Z = this.sets, sold = !(id === 13 && f >= S.HANG - 6);
    (Z.legSign.material as THREE.MeshBasicMaterial).map = Z.legMaps[sold ? 0 : 1];
    const sw = id === 1 ? 0.05 * Math.sin(t * 5.2) * Math.exp(-t * 0.4) + 0.012 * Math.sin(t * 2.1) : id === 13 && f >= S.HANG - 6 ? 0.09 * Math.sin((f - S.HANG + 6) * 0.3) * Math.exp(-(f - S.HANG + 6) / 30) : 0.012 * Math.sin(t * 2.1);
    Z.legSign.rotation.set(0, 0, sw);
    const lp = S.limoAt(id, f);
    Z.limo.visible = lp.on; Z.limo.position.set(...lp.p); Z.limo.rotation.set(0, lp.yaw, 0);
    Z.carriage.position.set(S.trainX(id === 10 ? f : 0), 0, S.TRAIN_Z);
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
      a.mesh.castShadow = L.actorShadow;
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
