// Hanoi 1902 as one three.js scene: sky, clouds, the French-quarter street (grate, town hall, fires), the rat farm and
// the road into town, and the open-top sets far off the map: the bounty office, the bathroom, the two diagram boards
// and the alley. update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone, buildHanoi, lam, Batch, boxGeo, quad, prop } from "./build";
import { ctex, cloudHD, rep, brick } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { wallSign, wantedPoster, freeBoard } from "./rtoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3 } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_fat", "tree-high-round", "plant_bushLarge", "plant_bushDetailed", "plant_bush",
  "flower_redA", "flower_yellowA", "stall-red", "stall-green", "stall-bench", "cart", "lantern", "fence", "hedge"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`rattails/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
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
    const n = V(Math.sin(yaw), 0, Math.cos(yaw)), r = V(Math.cos(yaw), 0, -Math.sin(yaw)), c = V(...at).addScaledVector(n, -0.03);
    const geo = new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04);
    b.add(geo, col("signBack", "#4a3426"), new THREE.Matrix4().makeRotationY(yaw).setPosition(c));
    void r;
  }
  return m;
};
const wallTex = (key: string, top: string, low: string, line: string) => texM(key, 256, 512, (g) => {
  g.fillStyle = top; g.fillRect(0, 0, 256, 512); g.fillStyle = low; g.fillRect(0, 330, 256, 182);
  g.fillStyle = line; g.fillRect(0, 322, 256, 10);
  g.fillStyle = "rgba(90,70,50,0.07)"; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % 256, (i * 97) % 330, 30, 2);
});
const stoneFloor = (key: string, a: string, c: string) => lam(key, () => ({ map: ctex(key, 512, 512, (g) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? a : c; g.fillRect(x * 128, y * 128, 128, 128); }
  g.strokeStyle = "rgba(60,45,35,0.35)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
}) }));
/** open-top room: floor, four walls (a door gap in the front wall at x = c.x + door.x), skirting */
const room = (b: Batch, c: V3, hx: number, hz: number, h: number, wall: THREE.Material, floor: THREE.Material, door?: { x: number; w: number; h: number }, tiles = 4) => {
  const [cx, , cz] = c, t = 0.2;
  b.add(floorQ(cx - hx, cx + hx, cz - hz, cz + hz, 0.015, tiles * (hx / hz), tiles), floor);
  box(b, cx - hx - t, 0, cz - hz - t, cx + hx + t, h, cz - hz, wall);
  box(b, cx - hx - t, 0, cz - hz, cx - hx, h, cz + hz + t, wall);
  box(b, cx + hx, 0, cz - hz, cx + hx + t, h, cz + hz + t, wall);
  if (!door) box(b, cx - hx, 0, cz + hz, cx + hx, h, cz + hz + t, wall);
  else {
    const d0 = cx + door.x - door.w / 2, d1 = cx + door.x + door.w / 2;
    box(b, cx - hx, 0, cz + hz, d0, h, cz + hz + t, wall);
    box(b, d1, 0, cz + hz, cx + hx, h, cz + hz + t, wall);
    box(b, d0, door.h, cz + hz, d1, h, cz + hz + t, wall);
    // what's outside the door: a bright yard wall
    b.add(quad(V(d0 - 2, 0, cz + hz + 3), V(d1 + 2, 0, cz + hz + 3), V(d1 + 2, 3.5, cz + hz + 3), V(d0 - 2, 3.5, cz + hz + 3)), col("yardWall", "#efe0b8"));
  }
  const sk = col("skirt", "#6b4a34");
  box(b, cx - hx, 0, cz - hz, cx + hx, 0.12, cz - hz + 0.02, sk);
};
const filesTex = () => texM("fileStack", 256, 256, (g, r) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 9) { g.fillStyle = r() < 0.3 ? "#c8b48a" : r() < 0.5 ? "#d9a26a" : "#f3ecd8"; g.fillRect(0, y, 256, 7); g.fillStyle = "#c83a3a"; if (r() < 0.25) g.fillRect(100 + r() * 50, y, 6, 7); }
});
/** a desk with legs, a chair behind it, a file stack */
const deskAt = (b: Batch, x: number, z0: number, z1: number, w: number, h: number) => {
  const wood = col("deskWood", "#9a6a42"), dark = col("deskDark", "#6b4a30");
  box(b, x - w / 2, h - 0.06, z0, x + w / 2, h, z1, wood);
  box(b, x - w / 2, 0.08, z1 - 0.04, x + w / 2, h - 0.06, z1, dark); // modesty panel toward the visitor
  for (const sx of [-1, 1]) box(b, x + sx * (w / 2 - 0.06) - 0.04, 0, z0 + 0.04, x + sx * (w / 2 - 0.06) + 0.04, h - 0.06, z0 + 0.12, dark);
  box(b, x - 0.25, 0, z0 - 0.75, x + 0.25, 0.48, z0 - 0.3, dark); // chair seat
  box(b, x - 0.25, 0.48, z0 - 0.8, x + 0.25, 1.05, z0 - 0.74, dark);
  const fm = filesTex();
  box(b, x - w / 2 + 0.08, h, z0 + 0.06, x - w / 2 + 0.5, h + 0.42, z0 + 0.38, fm);
  box(b, x + w / 2 - 0.45, h, z0 + 0.06, x + w / 2 - 0.08, h + 0.28, z0 + 0.36, fm);
};
const fanAt = (root: THREE.Object3D, b: Batch, x: number, y: number, z: number) => {
  box(b, x - 0.02, y - 0.5, z - 0.02, x + 0.02, y + 0.4, z + 0.02, col("fanRod", "#3a3d47"));
  const g = new THREE.Group(), m = col("fanBlade", "#d9d2c4");
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 14), col("fanHub", "#3a3d47")); g.add(hub);
  for (let k = 0; k < 3; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.13).translate(0.38, 0, 0), m); bl.rotation.y = (k * Math.PI * 2) / 3; g.add(bl); }
  g.position.set(x, y - 0.55, z); g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.castShadow = true; mm.receiveShadow = true; } });
  root.add(g);
  return g;
};
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
/** a dynamic unlit sign: one mesh whose map is swapped per frame between pre-drawn textures */
const swapSign = (root: THREE.Object3D, b: Batch, maps: THREE.Texture[], at: V3, w: number, h: number, yaw: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: maps[0], color: 0xeeeeee, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); root.add(m);
  const n = V(Math.sin(yaw), 0, Math.cos(yaw)), c = V(...at).addScaledVector(n, -0.03);
  b.add(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04), col("signBack", "#4a3426"), new THREE.Matrix4().makeRotationY(yaw).setPosition(c));
  return m;
};
const flagTex = () => ctex("tricolour", 300, 200, (g) => { for (let i = 0; i < 3; i++) { g.fillStyle = ["#2a4fa0", "#f4f1ea", "#d0343a"][i]; g.fillRect(i * 100, 0, 100, 200); } });
/** the view through the office window: blue sky, house fronts across the street, rats on the cobbles */
const windowView = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#9fc7ee"; g.fillRect(0, 0, 400, 360);
  const cols = ["#ecdab2", "#d8a95f", "#c47a5c", "#efdcb8"];
  for (let i = 0; i < 4; i++) { g.fillStyle = cols[i]; g.fillRect(i * 100, 70 + (i % 2) * 20, 100, 220); g.fillStyle = "#3f6fb5"; for (let k = 0; k < 2; k++) g.fillRect(i * 100 + 20 + k * 40, 120 + (i % 2) * 20, 22, 34); }
  g.fillStyle = "#b8ab98"; g.fillRect(0, 290, 400, 70);
  for (let i = 0; i < 9; i++) { g.fillStyle = "#6a5d58"; g.beginPath(); g.ellipse(20 + i * 44, 320 + (i % 3) * 10, 14, 7, 0, 0, 7); g.fill(); }
};
const tileWall = () => texM("bathTile", 256, 512, (g) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 256, 512);
  for (let y = 300; y < 512; y += 32) for (let x = 0; x < 256; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? "#7fb3d5" : "#e8f2f8"; g.fillRect(x + 1, y + 1, 30, 30); }
  g.fillStyle = "#c9a24a"; g.fillRect(0, 292, 256, 8);
  g.fillStyle = "rgba(120,150,180,0.12)"; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 3, 290);
});
const barsTex = (open: boolean) => ctex("cageBars" + open, 256, 160, (g) => {
  g.clearRect(0, 0, 256, 160);
  g.fillStyle = "#4a3426"; g.fillRect(0, 0, 256, 12); g.fillRect(0, 148, 256, 12); g.fillRect(0, 0, 12, 160); g.fillRect(244, 0, 12, 160);
  if (!open) for (let x = 30; x < 240; x += 26) g.fillRect(x, 0, 6, 160);
});

export type Sets = {
  fans: THREE.Object3D[]; board: THREE.Mesh; boardMaps: THREE.Texture[]; poster: THREE.Mesh; posterMaps: THREE.Texture[];
  ribbonL: THREE.Group; ribbonR: THREE.Group; doors: THREE.Group[];
};
const buildSets = (R: THREE.Object3D, kit: Kit): Sets => {
  const b = new Batch(), fans: THREE.Object3D[] = [], doors: THREE.Group[] = [];
  const wood = col("deskWood", "#9a6a42"), dark = col("deskDark", "#6b4a30"), post = col("post", "#5a4a3a");
  // ---- the new sewer grate in the street, the ribbon, GRAND OPENING ----
  const [gx, , gz] = S.GRATE;
  box(b, gx - 0.72, 0, gz - 0.47, gx + 0.72, 0.035, gz + 0.47, col("grateRim", "#5a5a62"));
  box(b, gx - 0.6, 0.036, gz - 0.36, gx + 0.6, 0.038, gz + 0.36, col("grateHole", "#141418"));
  for (let i = 0; i < 9; i++) box(b, gx - 0.58 + i * 0.145, 0.035, gz - 0.36, gx - 0.53 + i * 0.145, 0.06, gz + 0.36, col("grateBar", "#3a3d47"));
  for (const sx of [-1, 1]) box(b, gx + sx * 1.7 - 0.05, 0, gz + 0.85, gx + sx * 1.7 + 0.05, 1.15, gz + 0.95, col("brass", "#c9a24a"));
  const ribbon = (sx: number) => {
    const g = new THREE.Group();
    g.position.set(gx + sx * 1.7, 1.05, gz + 0.9);
    ["#2a4fa0", "#f4f1ea", "#d0343a"].forEach((c, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.035, 0.015).translate(-sx * 0.85, 0.035 - i * 0.035, 0), col("ribbon" + i, c));
      m.castShadow = true; g.add(m);
    });
    R.add(g);
    return g;
  };
  const ribbonL = ribbon(-1), ribbonR = ribbon(1);
  for (const dx of [-0.45, 0.45]) box(b, gx - 2.5 + dx - 0.03, 0, gz + 0.3, gx - 2.5 + dx + 0.03, 1.3, gz + 0.36, post);
  sign(R, b, "grandOpening", 900, 360, (p) => wallSign(p, 900, 360, ["GRAND", "OPENING"], "#fff3c4", "#7a1a1a"), [gx - 2.5, 1.45, gz + 0.38], 1.2, 0.48, 0.3);
  sign(R, b, "plaque", 800, 320, (p) => wallSign(p, 800, 320, ["HANOI", "1902"], "#2f5a48", "#f6efdc", "#c9a24a"), S.PLAQUE, 1.3, 0.52, Math.PI / 2);
  // ---- the town hall front: name board, poster, flags ----
  sign(R, b, "hallName", 1400, 260, (p) => wallSign(p, 1400, 260, ["HOTEL DE VILLE"], "#f6efdc", "#2a2a2a", "#c9a24a"), [0, 5.0, S.HALL_Z + 0.04], 4.6, 0.85, 0);
  sign(R, b, "hallPoster", 600, 800, (p) => wantedPoster(p, 0), S.HALL_POSTER, 1.0, 1.33, 0);
  for (const sx of [-1, 1]) {
    box(b, sx * 4.6 - 0.04, 0, S.HALL_Z + 0.1, sx * 4.6 + 0.04, 8.6, S.HALL_Z + 0.18, post);
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), lam("tricolour", () => ({ map: flagTex(), side: THREE.DoubleSide })));
    fm.position.set(sx * 4.6 + sx * 0.78, 8.0, S.HALL_Z + 0.16); R.add(fm);
  }
  // ---- the bounty office ----
  {
    const [cx, , cz] = S.OF, D = S.DESK;
    room(b, S.OF, S.OF_HX, S.OF_HZ, S.OF_H, wallTex("officeWall", "#efe3c4", "#9fb8a0", "#5f8a6c"), stoneFloor("officeFloor", "#d8ccb2", "#c9b99a"), { x: 4.6, w: 1.4, h: 2.4 });
    // the counter
    box(b, cx - D.w / 2, D.h - 0.06, cz + D.z0, cx + D.w / 2, D.h, cz + D.z1, wood);
    box(b, cx - D.w / 2, 0, cz + D.z1 - 0.06, cx + D.w / 2, D.h - 0.06, cz + D.z1, dark);
    box(b, cx - D.w / 2, 0, cz + D.z0, cx - D.w / 2 + 0.06, D.h - 0.06, cz + D.z1, dark);
    box(b, cx + D.w / 2 - 0.06, 0, cz + D.z0, cx + D.w / 2, D.h - 0.06, cz + D.z1, dark);
    box(b, cx + 0.75, D.h, cz + D.z0 + 0.08, cx + 1.15, D.h + 0.09, cz + D.z0 + 0.4, col("coinTray", "#7a4f33"));
    for (let i = 0; i < 6; i++) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 14), col("coinGold", "#e8b84a"), new THREE.Matrix4().makeTranslation(cx + 0.82 + (i % 3) * 0.12, D.h + 0.1 + Math.floor(i / 3) * 0.012, cz + D.z0 + 0.2));
    box(b, cx - 0.9 - 0.25, 0, cz - 3.0 - 0.22, cx - 0.9 + 0.25, 0.5, cz - 3.0 + 0.22, dark); // his chair (he climbs it in shot 11)
    box(b, cx - 0.9 - 0.25, 0.5, cz - 3.25, cx - 0.9 + 0.25, 1.1, cz - 3.19, dark);
    fans.push(fanAt(R, b, cx, S.OF_H, cz - 1.8));
    // the clerk's desk, the dead-rat crate
    deskAt(b, cx - 3.9, cz - 2.3, cz - 1.6, 1.5, 0.78);
    box(b, cx - 5.4, 0, cz - 1.5, cx - 4.7, 0.6, cz - 0.9, col("crate", "#b08a5a"));
    sign(R, null, "deadCrate", 600, 360, (p) => wallSign(p, 600, 360, ["DEAD RATS", "NO THANKS"], "#f6efdc", "#7a1a1a"), [cx - 5.05, 0.33, cz - 0.88], 0.6, 0.36, 0, false);
    // back wall: the 1 TAIL = 1 CENT sign, the board, the poster, the window, cabinets
    const bz = cz - S.OF_HZ + 0.03;
    sign(R, b, "tailCent", 1300, 300, (p) => wallSign(p, 1300, 300, ["1 TAIL = 1 CENT"], "#ffe9a8", "#7a1a1a"), [cx, 2.75, bz], 2.6, 0.6, 0);
    const boardMaps = [false, true].map((br) => tex("freeBoard" + br, 900, 500, (p) => freeBoard(p, br)));
    const board = swapSign(R, b, boardMaps, S.BOARD, 1.5, 0.83, 0);
    const posterMaps = [0, 0.25, 0.5, 0.75, 1].map((k) => tex("poster" + k, 600, 800, (p) => wantedPoster(p, k)));
    const poster = swapSign(R, b, posterMaps, S.POSTER, 0.9, 1.2, 0);
    sign(R, null, "winView", 400, 360, windowView, [cx + (S.WIN.x0 + S.WIN.x1) / 2, (S.WIN.y0 + S.WIN.y1) / 2, bz + 0.005], S.WIN.x1 - S.WIN.x0, S.WIN.y1 - S.WIN.y0, 0, false);
    const frame = col("winFrame", "#f4f1ea");
    box(b, cx + S.WIN.x0 - 0.08, S.WIN.y0 - 0.1, bz, cx + S.WIN.x1 + 0.08, S.WIN.y0, bz + 0.12, frame);
    box(b, cx + S.WIN.x0 - 0.08, S.WIN.y1, bz, cx + S.WIN.x1 + 0.08, S.WIN.y1 + 0.08, bz + 0.06, frame);
    for (const x of [S.WIN.x0 - 0.08, (S.WIN.x0 + S.WIN.x1) / 2 - 0.03, S.WIN.x1]) box(b, cx + x, S.WIN.y0, bz, cx + x + 0.08 - (x === (S.WIN.x0 + S.WIN.x1) / 2 - 0.03 ? 0.02 : 0), S.WIN.y1, bz + 0.06, frame);
    for (const x of [-5.4, 5.0]) { box(b, cx + x - 0.45, 0, bz - 0.03, cx + x + 0.45, 1.9, bz + 0.45, col("almirah", "#7d9a8a")); box(b, cx + x - 0.43, 1.9, bz, cx + x + 0.35, 2.25, bz + 0.42, filesTex()); }
    // desk signs: 1 TAIL = 1 CENT standing on the counter, TAILS ONLY on its front
    sign(R, null, "deskTailCent", 700, 260, (p) => wallSign(p, 700, 260, ["1 TAIL = 1 CENT"], "#fff3c4", "#7a1a1a"), [cx - 1.0, D.h + 0.11, cz + D.z1 - 0.3], 0.5, 0.19, 0.25, false);
    sign(R, null, "tailsOnly", 700, 260, (p) => wallSign(p, 700, 260, ["TAILS ONLY!"], "#c8323a", "#ffffff", "#2a2a2a"), [cx - 0.85, D.h + 0.13, cz + D.z1 - 0.06], 0.62, 0.23, 0, false);
    for (let k = 0; k < 3; k++) box(b, cx - S.OF_HX, S.OF_H - 0.12, cz - 3 + k * 2.4, cx + S.OF_HX, S.OF_H, cz - 2.88 + k * 2.4, col("beam", "#6b4a34"));
    // ---- the bathroom with the fanciest toilet in town ----
    {
      const [bx, , bz2] = S.BATH, [tx, , tz] = S.TOILET, white = col("porcelain", "#f7f5f0"), gold = col("gold", "#d9a83a");
      room(b, S.BATH, S.BATH_HX, S.BATH_HZ, 3.0, tileWall(), stoneFloor("bathFloor", "#f4f1ea", "#2f3446"), undefined, 4);
      b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.36, 20), white, new THREE.Matrix4().makeTranslation(tx, 0.18, tz + 0.05));
      b.add(new THREE.CylinderGeometry(0.25, 0.19, 0.12, 24), white, new THREE.Matrix4().makeTranslation(tx, 0.42, tz + 0.05));
      const seat = new THREE.TorusGeometry(0.22, 0.035, 8, 24); seat.rotateX(Math.PI / 2);
      b.add(seat, gold, new THREE.Matrix4().makeTranslation(tx, 0.49, tz + 0.05));
      b.add(new THREE.CircleGeometry(0.19, 20).rotateX(-Math.PI / 2), col("bowlWater", "#7fb3d5"), new THREE.Matrix4().makeTranslation(tx, 0.455, tz + 0.05));
      box(b, tx - 0.24, 0.45, tz - 0.42, tx + 0.24, 0.95, tz - 0.22, white);
      box(b, tx - 0.27, 0.95, tz - 0.44, tx + 0.27, 1.0, tz - 0.2, gold);
      box(b, tx + 0.15, 0.82, tz - 0.22, tx + 0.24, 0.85, tz - 0.12, gold);
      box(b, bx - 1.3, 1.3, bz2 - S.BATH_HZ + 0.01, bx - 0.5, 2.1, bz2 - S.BATH_HZ + 0.05, gold); box(b, bx - 1.25, 1.35, bz2 - S.BATH_HZ + 0.05, bx - 0.55, 2.05, bz2 - S.BATH_HZ + 0.06, col("mirror", "#cfe6f2"));
      box(b, bx + 1.5, 1.2, bz2 - S.BATH_HZ + 0.01, bx + 1.56, 1.25, bz2 - S.BATH_HZ + 0.4, gold);
      box(b, bx + 1.42, 0.7, bz2 - S.BATH_HZ + 0.1, bx + 1.62, 1.22, bz2 - S.BATH_HZ + 0.34, col("towel", "#c25a7a"));
      sign(R, null, "bathLuxe", 600, 260, (p) => wallSign(p, 600, 260, ["DE LUXE"], "#2f3446", "#e8c45a", "#c9a24a"), [tx, 1.5, bz2 - S.BATH_HZ + 0.03], 0.5, 0.22, 0, false);
      prop(b, kit, "plant_bushDetailed", bx - 1.7, 0, bz2 - S.BATH_HZ + 0.6, 0.9);
    }
    fans.push(fanAt(R, b, cx - 3.9, S.OF_H, cz - 1.9));
    // ---- the two diagram boards: wooden frames on a plain backdrop (the drawing itself is a cast card) ----
    for (const at of [S.DIAG1, S.DIAG2]) {
      b.add(quad(V(at[0] - 4, 0, at[2] - 0.08), V(at[0] + 4, 0, at[2] - 0.08), V(at[0] + 4, 4, at[2] - 0.08), V(at[0] - 4, 4, at[2] - 0.08)), col("boardWall", "#3f5a6a"));
      const fw = col("boardFrame", "#8a5a34");
      box(b, at[0] - 0.62, at[1] - 0.82, at[2] - 0.06, at[0] + 0.62, at[1] - 0.74, at[2] + 0.02, fw);
      box(b, at[0] - 0.62, at[1] + 0.74, at[2] - 0.06, at[0] + 0.62, at[1] + 0.82, at[2] + 0.02, fw);
      for (const sx of [-1, 1]) box(b, at[0] + sx * 0.58 - 0.04, at[1] - 0.82, at[2] - 0.06, at[0] + sx * 0.58 + 0.04, at[1] + 0.82, at[2] + 0.02, fw);
    }
    // ---- the alley: brick walls, crates, barrels, a lantern ----
    {
      const [ax, , az] = S.ALLEY, bm = lam("alleyBrick", () => ({ map: rep(brick(), 2, 2) }));
      b.add(floorQ(ax - 1.5, ax + 1.5, az - 12, az + 10, 0.012, 1, 6), lam("cobbleAlley", () => ({ map: rep(ctex("alleyCobble", 256, 256, (g, r) => { g.fillStyle = "#867967"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "#9a8d7a" : "#7d705f"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 12 + r() * 10, 9 + r() * 6, r() * 3, 0, 7); g.fill(); } }), 1, 1) })));
      for (const sx of [-1, 1]) box(b, ax + sx * 1.5, 0, az - 12, ax + sx * 1.75, 5, az + 10, bm, 2);
      for (const [x, z, s] of [[-1.05, -2.4, 0.7], [-1.1, -3.3, 0.55], [1.1, 0.8, 0.6], [-1.0, 2.6, 0.65]] as const) box(b, ax + x - s / 2, 0, az + z - s / 2, ax + x + s / 2, s, az + z + s / 2, col("crate", "#b08a5a"));
      for (const [x, z] of [[1.05, -2.0], [1.1, -4.4]]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.85, 14), col("barrel", "#8a5a34"), new THREE.Matrix4().makeTranslation(ax + x, 0.43, az + z));
      prop(b, kit, "lantern", ax - 1.25, 0, az - 0.6, 2.8);
    }
    // ---- the rat farm: RAT FARM sign, the cage rack, hay ----
    {
      const [fx, fy, fz] = S.FARM_SIGN, yaw = Math.PI + 0.3;
      for (const dx of [-0.65, 0.65]) box(b, fx + dx * Math.cos(yaw) - 0.05, 0, fz - dx * Math.sin(yaw) - 0.05, fx + dx * Math.cos(yaw) + 0.05, fy + 0.4, fz - dx * Math.sin(yaw) + 0.05, post);
      sign(R, b, "ratFarm", 1000, 560, (p) => wallSign(p, 1000, 560, ["RAT FARM", "FRESH TAILS DAILY"], "#fff3c4", "#7a1a1a"), [fx, fy, fz], 1.75, 0.98, yaw);
      const W = S.CAGE.w, H = S.CAGE.h, Dd = S.CAGE.d, cw = col("cageWood", "#8a6a44"), bars = lam("cageBars", () => ({ map: barsTex(false), alphaTest: 0.5, side: THREE.DoubleSide }));
      for (const [x, y, z] of S.CAGES) {
        box(b, x - W / 2, y - 0.04, z - Dd / 2, x + W / 2, y, z + Dd / 2, cw);                // floor
        box(b, x - W / 2, y + H, z - Dd / 2, x + W / 2, y + H + 0.04, z + Dd / 2, cw);        // roof
        box(b, x - W / 2, y, z + Dd / 2 - 0.04, x + W / 2, y + H, z + Dd / 2, col("cageBack", "#5a4430")); // back
        for (const sx of [-1, 1]) b.add(quad(V(x + sx * W / 2, y, z - Dd / 2), V(x + sx * W / 2, y, z + Dd / 2), V(x + sx * W / 2, y + H, z + Dd / 2), V(x + sx * W / 2, y + H, z - Dd / 2)), bars);
        b.add(floorQ(x - W / 2 + 0.02, x + W / 2 - 0.02, z - Dd / 2, z + Dd / 2, y + 0.002, 1, 1), col("straw", "#e0c27a"));
        // the front door: bars on a hinge at the left edge, opening toward the lens (-z)
        const g = new THREE.Group();
        g.position.set(x - W / 2, y, z - Dd / 2 - 0.01);
        const dm = new THREE.Mesh(new THREE.PlaneGeometry(W, H).translate(W / 2, H / 2, 0), bars);
        dm.castShadow = true; g.add(dm); R.add(g); doors.push(g);
      }
      for (const x of [-6.1, -4.6, -3.0, -1.4]) box(b, x - 0.05, 0, S.CAGE_Z - 0.05, x + 0.05, 0.25, S.CAGE_Z + 0.95, cw);
      for (const [x, z] of [[-8.2, 157.5], [-8.6, 155.8], [1.6, 158.4]]) box(b, x - 0.6, 0, z - 0.4, x + 0.6, 0.7, z + 0.4, col("hay", "#e6c46a"));
    }
    b.build(R);
    return { fans, board, boardMaps, poster, posterMaps, ribbonL, ribbonR, doors };
  }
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
    buildHanoi(R, kit, sightLines());
    this.sets = buildSets(R, kit);
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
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

  private actor(list: Actor[], i: number, geo?: THREE.BufferGeometry) { while (list.length <= i) list.push(new Actor(this.root, geo)); return list[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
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
    // ceiling fans spin; the board breaks, the poster gets stamped, the ribbon is cut, the cage doors fly open
    const Z = this.sets;
    for (const fan of Z.fans) fan.rotation.y = t * 9.5;
    (Z.board.material as THREE.MeshBasicMaterial).map = Z.boardMaps[id > 11 || (id === 11 && f >= S.BOARD_BROKEN) ? 1 : 0];
    const pk = id === 16 ? Math.round(4 * S.clamp01((f - S.STAMP + 3) / 4)) : 0;
    (Z.poster.material as THREE.MeshBasicMaterial).map = Z.posterMaps[pk];
    const cutK = id > 2 ? 1 : id === 2 ? S.easeOut((f - S.CUT_RIBBON) / 8) : 0;
    Z.ribbonL.rotation.z = -1.35 * cutK; Z.ribbonR.rotation.z = 1.35 * cutK;
    const doorK = id === 17 ? S.easeOut((f - S.DOORS) / 7) : 0;
    Z.doors.forEach((d, i) => { d.rotation.y = 1.9 * S.clamp01(doorK * (1.15 - 0.05 * i)); });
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
