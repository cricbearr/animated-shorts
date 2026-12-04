// Lal Bihari's world as one three.js scene: sky, clouds, the colony street (funeral, rally, the "dead" crowd, his gate),
// the tiny farm, his home room, and the open-top sets far off the map: the land office hall, the count room, the
// assembly hall and the library. update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone, buildColony, lam, Batch, boxGeo, quad, prop } from "./build";
import { ctex, cloudHD, rep } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { wallSign, calendar, poster, banner, screenFace, gatePlate, ballots } from "./mtoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3 } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_fat", "tree-high-round", "plant_bushLarge", "plant_bushDetailed", "plant_bush",
  "flower_redA", "flower_yellowA", "stall-red", "stall-green", "stall-bench", "cart"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`mritak/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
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
const spines = () => texM("bookSpines", 512, 512, (g, r) => {
  g.fillStyle = "#6b4a34"; g.fillRect(0, 0, 512, 512);
  const cols = ["#c8323a", "#3f6fb5", "#2f8a4a", "#e0b54a", "#7b5ac9", "#d98c63", "#2f5f6a", "#efe3c8"];
  for (let sh = 0; sh < 4; sh++) {
    let x = 6; const y0 = sh * 128 + 14, y1 = sh * 128 + 120;
    while (x < 500) { const w = 10 + r() * 16, h = 70 + r() * 36; g.fillStyle = cols[Math.floor(r() * 8)]; g.fillRect(x, y1 - h, w, h); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x + 2, y1 - h + 10, w - 4, 3); x += w + 1.5; }
    g.fillStyle = "#4a3426"; g.fillRect(0, y1, 512, 8);
  }
});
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
/** the RIP banner on two bamboo poles as its own group (the cover still swaps it for a smaller copy) */
const ripRig = (root: THREE.Object3D, c: V3, w: number, h: number, poles: number[], bamboo: THREE.Material) => {
  const g = new THREE.Group();
  for (const px of poles) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, c[1] + h / 2 + 0.1, 0.1), bamboo); m.position.set(px, (c[1] + h / 2 + 0.1) / 2, c[2] - 0.05); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04), col("signBack", "#4a3426")); board.position.set(c[0], c[1], c[2] - 0.03); board.castShadow = true; g.add(board);
  sign(g, null, "ripBanner", 1200, 300, (p) => wallSign(p, 1200, 300, ["RIP LAL BIHARI"], "#f4f1ea", "#2a2a2a", "#6b4a34"), c, w, h, 0, false);
  root.add(g);
  return g;
};
const buildSets = (R: THREE.Object3D, kit: Kit) => {
  const b = new Batch(), fans: THREE.Object3D[] = [];
  let ripMain!: THREE.Group, ripCover!: THREE.Group;
  const bamboo = col("bamboo", "#c9a25a"), white = col("sheet", "#f4f1ea"), mari = col("marigold", "#f29a1e"), mari2 = col("marigold2", "#f5c32a");
  // ---- the funeral in the street: a charpai bier with a white sheet and marigold garlands, a RIP banner ----
  {
    const [x, , z] = S.FUN;
    box(b, x - 1.0, 0.42, z - 0.48, x + 1.0, 0.52, z + 0.48, col("charpai", "#8a5a34"));
    for (const [dx, dz] of [[-0.94, -0.42], [0.94, -0.42], [-0.94, 0.42], [0.94, 0.42]]) box(b, x + dx - 0.05, 0, z + dz - 0.05, x + dx + 0.05, 0.45, z + dz + 0.05, col("charpai", "#8a5a34"));
    box(b, x - 0.9, 0.52, z - 0.4, x + 0.9, 0.64, z + 0.4, white);
    box(b, x - 0.55, 0.64, z - 0.22, x + 0.6, 0.7, z + 0.22, white);
    const ball = new THREE.SphereGeometry(0.075, 8, 6);
    for (let i = 0; i < 24; i++) { const u = i / 23; b.add(ball, i % 2 ? mari : mari2, new THREE.Matrix4().makeTranslation(x - 0.9 + 1.8 * u, 0.68 + 0.05 * Math.sin(u * 9), z + 0.44)); }
    for (let i = 0; i < 9; i++) b.add(ball, i % 2 ? mari2 : mari, new THREE.Matrix4().makeTranslation(x - 0.3 + (i % 3) * 0.25, 0.75, z - 0.15 + Math.floor(i / 3) * 0.15));
    ripMain = ripRig(R, [x + 0.25, 2.75, z - 1.88], 3.9, 0.95, [x - 1.8, x + 2.3], bamboo);
    // the cover still's copy: narrower and higher, so it reads above his head in a close vertical frame
    ripCover = ripRig(R, [S.COVER_HERO[0], 3.15, 15.3], 2.8, 0.7, [S.COVER_HERO[0] - 1.5, S.COVER_HERO[0] + 1.5], bamboo);
    ripCover.visible = false;
  }
  // ---- street dressing: stalls, a cart, the AZAMGARH sign ----
  for (const [n, x, z, yaw] of [["stall-red", -5.3, 33, Math.PI / 2], ["stall-green", 5.3, 37, -Math.PI / 2], ["stall-bench", -5.0, 41, Math.PI / 2], ["cart", 4.9, 27.5, 0.4], ["stall-red", 5.3, 22, -Math.PI / 2]] as const) prop(b, kit, n, x, 0, z, 2.4, yaw);
  for (const sx of [-0.55, 0.55]) box(b, -5.0 + sx - 0.04, 0, 30.4, -5.0 + sx + 0.04, 2.6, 30.48, col("post", "#5a4a3a"));
  sign(R, b, "azamgarh", 700, 240, (p) => wallSign(p, 700, 240, ["AZAMGARH"], "#ffe9a8", "#2a2a2a", "#2f5f6a"), [-5.0, 2.3, 30.4], 1.6, 0.55, Math.PI);
  // ---- the land office hall ----
  {
    const [cx, , cz] = S.OF;
    room(b, S.OF, S.OF_HX, S.OF_HZ, S.OF_H, wallTex("officeWall", "#ece2c4", "#8fb69a", "#5f8a6c"), stoneFloor("officeFloor", "#d8ccb2", "#c9b99a"), { x: 7.2, w: 1.4, h: 2.4 });
    S.DESK_X.forEach((dx, i) => {
      deskAt(b, cx + dx, cz + S.DESK.z0, cz + S.DESK.z1, S.DESK.w, S.DESK.h);
      fans.push(fanAt(R, b, cx + dx, S.OF_H, cz - 0.6));
      sign(R, b, "deskSign" + i, 900, 260, (p) => wallSign(p, 900, 260, [["LAND RECORDS", "ENQUIRY", "PENSIONS"][i]], "#f6efdc", "#2a2a2a"), [cx + dx, 2.55, cz - S.OF_HZ + 0.02], 1.7, 0.49, 0);
      sign(R, null, "nextSign", 500, 200, (p) => wallSign(p, 500, 200, ["NEXT!"], "#c8323a", "#ffffff", "#2a2a2a"), [cx + dx + 0.45, S.DESK.h + 0.11, cz + S.DESK.z1 + 0.012], 0.42, 0.17, 0, false);
    });
    for (let i = 0; i < 5; i++) { const x = cx - 7.6 + i * 3.5; if (S.DESK_X.some((d) => Math.abs(cx + d - x) < 1.2)) continue; box(b, x - 0.5, 0, cz - S.OF_HZ, x + 0.5, 1.9, cz - S.OF_HZ + 0.5, col("almirah", "#7d9a8a")); box(b, x - 0.48, 1.9, cz - S.OF_HZ + 0.02, x + 0.4, 2.3, cz - S.OF_HZ + 0.45, filesTex()); }
    for (let i = 0; i < 6; i++) box(b, cx - 8.6 + (i % 2) * 0.55, 0, cz - 2.8 + Math.floor(i / 2) * 0.55, cx - 8.15 + (i % 2) * 0.55, 0.5 + 0.35 * ((i * 7) % 3), cz - 2.35 + Math.floor(i / 2) * 0.55, filesTex());
    sign(R, b, "noArguing", 800, 300, (p) => wallSign(p, 800, 300, ["NO ARGUING", "WITH RECORDS"], "#ffe9a8", "#7a1a1a"), [cx - S.OF_HX + 0.02, 2.2, cz + 0.4], 1.5, 0.56, Math.PI / 2);
    sign(R, null, "calendar94", 500, 700, (p) => calendar(p), [cx + S.DESK_X[0] - 1.7, 1.75, cz - S.OF_HZ + 0.02], 0.42, 0.59, 0, false);
    for (let k = 0; k < 4; k++) box(b, cx - S.OF_HX, S.OF_H - 0.12, cz - 2.6 + k * 1.75, cx + S.OF_HX, S.OF_H, cz - 2.48 + k * 1.75, col("beam", "#6b4a34"));
  }
  // ---- the home room: his writing table and a stool (the room itself comes from buildColony) ----
  {
    const T = S.TABLE, wood = col("tableWood", "#a8724a");
    box(b, T.x0, T.h - 0.05, T.z0, T.x1, T.h, T.z1, wood);
    for (const [x, z] of [[T.x0 + 0.06, T.z0 + 0.06], [T.x1 - 0.06, T.z0 + 0.06], [T.x0 + 0.06, T.z1 - 0.06], [T.x1 - 0.06, T.z1 - 0.06]]) box(b, x - 0.04, 0, z - 0.04, x + 0.04, T.h - 0.05, z + 0.04, wood);
    box(b, S.HERO_HOME[0] - 0.25, 0, S.HERO_HOME[2] - 0.2, S.HERO_HOME[0] + 0.25, 0.42, S.HERO_HOME[2] + 0.2, col("stool", "#7a4f33"));
    box(b, T.x1 - 0.35, T.h, T.z0 + 0.1, T.x1 - 0.12, T.h + 0.12, T.z0 + 0.3, col("inkpot", "#2a2c40"));
  }
  // ---- the tiny farm: one small plot of furrows in the big field, a fence, his uncle's board ----
  {
    const [fx, , fz] = S.FARM;
    b.add(floorQ(fx - 2.4, fx + 2.4, fz - 1.8, fz + 1.8, 0.03, 1, 1), texM("furrows", 512, 384, (g) => {
      g.fillStyle = "#8a6038"; g.fillRect(0, 0, 512, 384);
      for (let y = 10; y < 384; y += 32) { g.fillStyle = "#6b4528"; g.fillRect(0, y, 512, 12); g.fillStyle = "#5fa64a"; for (let x = 12; x < 512; x += 30) { g.beginPath(); g.ellipse(x, y + 4, 9, 6, 0, 0, 7); g.fill(); } }
    }));
    const fence = col("fenceWood", "#a8724a");
    for (let i = 0; i <= 8; i++) for (const [x0, z0, x1, z1] of [[fx - 2.5, fz - 1.9, fx + 2.5, fz - 1.9], [fx - 2.5, fz + 1.9, fx + 2.5, fz + 1.9]]) { const u = i / 8, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; box(b, x - 0.04, 0, z - 0.04, x + 0.04, 0.75, z + 0.04, fence); }
    for (const z of [fz - 1.9, fz + 1.9]) { box(b, fx - 2.5, 0.55, z - 0.02, fx + 2.5, 0.62, z + 0.02, fence); box(b, fx - 2.5, 0.3, z - 0.02, fx + 2.5, 0.36, z + 0.02, fence); }
    box(b, fx - 1.4, 0, fz + 2.15, fx - 1.32, 1.5, fz + 2.23, col("post", "#5a4a3a"));
    sign(R, b, "mineNow", 600, 360, (p) => wallSign(p, 600, 360, ["MINE", "NOW"], "#fff3c4", "#7a1a1a"), [fx - 1.36, 1.55, fz + 2.26], 0.9, 0.54, 0.3);
  }
  // ---- the rally: platform in the street, posters, the ballot box; the giant rally down the cross road ----
  {
    const [px, , pz] = S.STAGE_P;
    box(b, px - 1.3, 0, pz - 0.9, px + 1.3, S.STAGE_H, pz + 0.9, col("stagePlanks", "#a8724a"));
    box(b, px - 1.32, S.STAGE_H, pz - 0.92, px + 1.32, S.STAGE_H + 0.04, pz + 0.92, col("stageCloth", "#e07b2f"));
    sign(R, b, "posterWall", 600, 800, poster, [-6.96, 2.1, S.POSTER_Z - 1.5], 1.4, 1.87, Math.PI / 2);
    for (const sx of [-0.6, 0.6]) box(b, px - 2.2 + sx - 0.04, 0, pz - 0.84, px - 2.2 + sx + 0.04, 2.5, pz - 0.76, col("post", "#5a4a3a"));
    sign(R, b, "posterBoard", 600, 800, poster, [px - 2.2, 1.75, pz - 0.74], 1.05, 1.4, 0.45);
    const [bx, , bz] = S.BALLOT;
    box(b, bx - 0.28, 0, bz - 0.28, bx + 0.28, 0.55, bz + 0.28, col("stool", "#7a4f33"));
    box(b, bx - 0.24, 0.55, bz - 0.2, bx + 0.24, 0.95, bz + 0.2, col("ballotSteel", "#8a9a8e"));
    box(b, bx - 0.1, 0.95, bz - 0.015, bx + 0.1, 0.958, bz + 0.015, col("slot", "#1a1a1a"));
    sign(R, null, "ballotLabel", 500, 260, (p) => wallSign(p, 500, 260, ["BALLOT", "BOX"], "#f3f0e6", "#2a2a2a"), [bx, 0.76, bz + 0.205], 0.4, 0.21, 0, false);
    // bunting over the street
    const pen = [col("flagA", "#e07b2f"), col("flagB", "#f4f1ea"), col("flagC", "#3f9a7a"), col("flagD", "#e8c45a")];
    for (let i = 0; i < 18; i++) { const x = -4.2 + i * 0.5, y = 3.9 - 0.5 * Math.sin((i / 17) * Math.PI); b.add(new THREE.BufferGeometry().setFromPoints([V(x - 0.18, y, pz - 1.6), V(x + 0.18, y, pz - 1.6), V(x, y - 0.42, pz - 1.6)]), pen[i % 4]); }
    const [gx, , gz] = S.BIG_RALLY;
    box(b, gx - 2, 0, gz - 7, gx + 4, 1.6, gz + 7, col("bigStage", "#a8724a"));
    b.add(quad(V(gx + 2.5, 1.6, gz + 7), V(gx + 2.5, 1.6, gz - 7), V(gx + 2.5, 9, gz - 7), V(gx + 2.5, 9, gz + 7)), texM("backdrop", 512, 256, (g) => {
      const c = ["#e07b2f", "#f4f1ea", "#3f9a7a", "#e8c45a", "#c8323a", "#3f6fb5"];
      for (let i = 0; i < 12; i++) { g.fillStyle = c[i % 6]; g.fillRect(i * 43, 0, 43, 256); }
      g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 0, 512, 40);
    }));
    for (let i = 0; i < 14; i++) { const z = gz - 9 + i * 1.4; box(b, gx - 3, 0, z - 0.04, gx - 2.92, 6, z + 0.04, col("post", "#5a4a3a")); b.add(quad(V(gx - 2.96, 4.9, z), V(gx - 2.96, 4.9, z + 1.0), V(gx - 2.96, 5.9, z + 1.0), V(gx - 2.96, 5.9, z)), pen[i % 4]); }
  }
  // ---- the count room: a table with two piles of ballots ----
  {
    const [cx, , cz] = S.COUNT;
    room(b, S.COUNT, 3, 3, 3.2, wallTex("countWall", "#e9e2d0", "#c9b48a", "#8a6a4a"), stoneFloor("countFloor", "#cfc3a8", "#bfb093"), undefined, 3);
    box(b, cx - 1.1, 0.74, cz - 0.6, cx + 1.1, 0.8, cz + 0.2, col("deskWood", "#9a6a42"));
    for (const [dx, dz] of [[-1.0, -0.5], [1.0, -0.5], [-1.0, 0.1], [1.0, 0.1]]) box(b, cx + dx - 0.04, 0, cz + dz - 0.04, cx + dx + 0.04, 0.74, cz + dz + 0.04, col("deskDark", "#6b4a30"));
    const bal = lam("ballotTop", () => ({ map: ctex("ballots", 300, 200, (g) => ballots(new Pen(g))) })), side = filesTex();
    for (let k = 0; k < 9; k++) { const w = 0.32 - (k % 2) * 0.02; box(b, cx - 0.55 - w / 2, 0.8 + k * 0.13, cz - 0.3 - 0.11, cx - 0.55 + w / 2, 0.93 + k * 0.13, cz - 0.3 + 0.11, k === 8 ? bal : side); }
    box(b, cx + 0.45, 0.8, cz - 0.32, cx + 0.62, 0.815, cz - 0.24, bal);
    sign(R, null, "lblWinner", 500, 180, (p) => wallSign(p, 500, 180, ["WINNER"], "#e6f2d8", "#2a2a2a"), [cx - 0.55, 0.9, cz - 0.185], 0.36, 0.13, 0, false);
    sign(R, null, "lblDead", 500, 180, (p) => wallSign(p, 500, 180, ["DEAD MAN"], "#fde3d8", "#7a1a1a"), [cx + 0.53, 0.86, cz - 0.185], 0.3, 0.11, 0, false);
  }
  // ---- the assembly hall: tiered benches either side of a red aisle, the speaker's dais ----
  {
    const [cx, , cz] = S.AS;
    room(b, S.AS, S.AS_HX, S.AS_HZ, S.AS_H, wallTex("asWall", "#efe6cc", "#8a5a34", "#5a3b22"), lam("asFloor", () => ({ map: rep(ctex("asWood", 256, 256, (g, r) => { for (let i = 0; i < 8; i++) { g.fillStyle = ["#9a6a42", "#a8724a", "#8f6038"][Math.floor(r() * 3)]; g.fillRect(0, i * 32, 256, 30); } }), 1, 1) })), { x: 0, w: 2.2, h: 2.8 }, 6);
    b.add(floorQ(cx - 1.0, cx + 1.0, cz - S.AS_HZ, cz + S.AS_HZ, 0.02, 1, 6), col("carpet", "#b8323a"));
    const bench = col("bench", "#7a4f33"), cush = col("cushion", "#3f8a5a");
    for (let r = 0; r < 4; r++) for (const sx of [-1, 1]) {
      const z = cz - 3.2 + r * 1.8, y = r * 0.25, x0 = cx + sx * 1.6, x1 = cx + sx * 8.6;
      if (r) box(b, x0, 0, z - 0.6, x1, y, z + 0.9, col("tier", "#8f6038"));
      box(b, x0, y, z - 0.25, x1, y + 0.45, z + 0.25, bench);
      box(b, x0, y + 0.45, z - 0.22, x1, y + 0.5, z + 0.22, cush);
      box(b, x0, y + 0.5, z + 0.32, x1, y + 1.0, z + 0.4, bench);
    }
    box(b, cx - 2.2, 0, cz - 7.9, cx + 2.2, 0.8, cz - 6.0, col("dais", "#8a5a34"));
    box(b, cx - 1.2, 0.8, cz - 6.6, cx + 1.2, 1.9, cz - 6.1, col("daisDesk", "#6b4a30"));
    box(b, cx - 0.45, 0.8, cz - 7.75, cx + 0.45, 3.0, cz - 7.5, col("chairHigh", "#7a1a1a"));
    sign(R, b, "assemblySign", 1400, 300, (p) => wallSign(p, 1400, 300, ["STATE ASSEMBLY"], "#f2c14a", "#3a2a10", "#5a3b22"), [cx, 4.4, cz - S.AS_HZ + 0.02], 5.6, 1.2, 0);
    for (const sx of [-1, 1]) box(b, cx + sx * 1.6, 0, cz + S.AS_HZ - 0.4, cx + sx * 1.3, 3.2, cz + S.AS_HZ, col("pillar", "#e7d6b0"));
  }
  // ---- the library: shelves on three walls, the issue desk, the monitor ----
  let screen: THREE.Mesh;
  const lost = ctex("scrLost", 640, 480, (g) => screenFace(new Pen(g), false)), found = ctex("scrFound", 640, 480, (g) => screenFace(new Pen(g), true));
  {
    const [cx, , cz] = S.LIB, sp = spines();
    room(b, S.LIB, S.LIB_HX, S.LIB_HZ, S.LIB_H, wallTex("libWall", "#efe6d6", "#b59a7a", "#7a5a3a"), stoneFloor("libFloor", "#d9cdb5", "#cbbd9f"), { x: 3.4, w: 1.2, h: 2.3 }, 4);
    for (let i = 0; i < 4; i++) box(b, cx - 4.8 + i * 2.45, 0, cz - S.LIB_HZ, cx - 2.6 + i * 2.45, 2.6, cz - S.LIB_HZ + 0.45, sp);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) box(b, cx + sx * S.LIB_HX - sx * 0.45, 0, cz - 3.2 + i * 2.2, cx + sx * S.LIB_HX, 2.6, cz - 1.2 + i * 2.2, sp);
    const [dx, , dz] = S.LDESK;
    box(b, dx - 1.1, 0, dz - 0.45, dx + 1.1, 0.92, dz + 0.45, col("libDesk", "#8a5a34"));
    box(b, dx - 1.12, 0.92, dz - 0.47, dx + 1.12, 0.96, dz + 0.47, col("libTop", "#6b4a30"));
    const [sx2, sy, sz] = S.SCREEN;
    box(b, sx2 - 0.3, 0.96, sz - 0.45, sx2 + 0.3, sy + 0.24, sz - 0.01, col("monitor", "#d9d2c4"));
    screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.35), new THREE.MeshBasicMaterial({ map: lost, color: 0xffffff }));
    screen.position.set(sx2, sy, sz + 0.002); screen.layers.set(NOINK); R.add(screen);
    for (let k = 0; k < 5; k++) box(b, dx + 0.35 + (k % 2) * 0.05, 0.96 + k * 0.07, dz - 0.1, dx + 0.75 + (k % 2) * 0.05, 1.02 + k * 0.07, dz + 0.18, col("libBook" + (k % 3), ["#c8323a", "#3f6fb5", "#2f8a4a"][k % 3]));
    sign(R, b, "libSign", 1000, 300, (p) => wallSign(p, 1000, 300, ["LIBRARY", "SILENCE PLEASE"], "#f6efdc", "#2a2a2a"), [cx - 2.2, 2.95, cz - S.LIB_HZ + 0.47], 1.8, 0.54, 0);
  }
  // ---- the association banner over the golden street, the brass plate on his gate ----
  for (const sx of [-3.7, 3.7]) box(b, sx - 0.05, 0, S.CROWD_Z - 6.05, sx + 0.05, 4.4, S.CROWD_Z - 5.95, bamboo);
  sign(R, null, "assocBanner", 1600, 300, banner, [0, 3.7, S.CROWD_Z - 5.98], 7.0, 1.31, 0, false);
  sign(R, null, "gatePlate", 600, 260, gatePlate, S.GATE_PLATE, 0.55, 0.24, -Math.PI / 2, false);
  b.build(R);
  return { fans, screen: screen!, lost, found, ripMain, ripCover };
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
  private fans: THREE.Object3D[] = [];
  private ripMain!: THREE.Group; private ripCover!: THREE.Group;
  private screen!: THREE.Mesh; private scrLost!: THREE.Texture; private scrFound!: THREE.Texture;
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
    buildColony(R, kit, S, sightLines());
    const sets = buildSets(R, kit);
    this.fans = sets.fans; this.screen = sets.screen; this.scrLost = sets.lost; this.scrFound = sets.found; this.ripMain = sets.ripMain; this.ripCover = sets.ripCover;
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
    // ceiling fans spin; the library screen says LOST until "back"
    for (const fan of this.fans) fan.rotation.y = t * 9.5;
    this.ripMain.visible = id !== 19; this.ripCover.visible = id === 19;
    (this.screen.material as THREE.MeshBasicMaterial).map = id === 17 && f >= S.F.back - 2 ? this.scrFound : this.scrLost;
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
