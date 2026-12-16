// "Why He Wrote on the Edge of Every Coin" as one three.js scene with seven places, far apart on the map (story.ts lists
// them): the moonlit alley, the town square (mint front, bakery front, flower stall), the bakery, the coin hall of the mint,
// the giant-coin stage, the edging-wheel stage and today's street. Only the place of the current shot is visible.
// Every surface near a lens is a Look v2 painter with relief (shared/surface.ts); rooms keep 5-8 bold props, clean floors
// and walls that contrast with the heads in front of them (RETENTION.md 4f); the machines are built from real parts (4g).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad, house } from "./build";
import { ctex, cloudHD, cobbleHD } from "./paint";
import { plasterWall, woodPanel, pavingRelief, planksRelief, brickRelief, ashlarRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, panAt } from "./cast";
import { CoinMesh, metal, tintMetal } from "./coin";
import { CARD_K } from "./cardshade";
import { Pen } from "./toon";
import { txt } from "./ftoon";
import { board, poster, city, rays, shop } from "./stoon";
import * as S from "./story";
import { SHOTS, camAt, ShotDef, V3, AX, BX, MX, GX, DX, CX } from "./story";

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
const lathe = (pts: [number, number][], seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
/** unlit pictures go dark with the night (world.update); GLOWS are lit from behind */
const PICS: { m: THREE.MeshBasicMaterial; base: THREE.Color }[] = [], GLOWS = ["ceMintWin", "ceBakWin", "ceBakIn"];
/** an unlit picture plane (lettering / painted views read in any light) on the NOINK layer */
const picture = (R: THREE.Object3D, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw = 0, tint = 0xe6e6e6) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: tint, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); R.add(m);
  if (!GLOWS.includes(key)) PICS.push({ m: m.material as THREE.MeshBasicMaterial, base: new THREE.Color(tint) });
  return m;
};


const checkerTex = (key: string, a: string, b: string, grout: string) => {
  const t = ctex(key, 512, 512, (g) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 256, j * 256, 256, 256); }
    for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,255,255,${(0.03 + 0.04 * hh(k, 7)).toFixed(3)})`; g.fillRect(hh(k, 8) * 512, hh(k, 9) * 512, 3 + 6 * hh(k, 10), 2 + 4 * hh(k, 11)); }
    g.strokeStyle = grout; g.lineWidth = 6; for (const v of [0, 256, 512]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  return t;
};
const wallX = (z0: number, z1: number, y0: number, y1: number, x: number, facing: 1 | -1, rep = 2) =>
  facing > 0 ? quad(V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1), (z1 - z0) / rep, (y1 - y0) / rep) : quad(V(x, y0, z0), V(x, y0, z1), V(x, y1, z1), V(x, y1, z0), (z1 - z0) / rep, (y1 - y0) / rep);
const T4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
const mats = new Map<string, THREE.Material>();
/** glossy painted metal through the world's two-tone shading */
const gloss = (key: string, c: string, shine = 60, spec = "#c8c8d0") => { let m = mats.get(key); if (!m) { m = twoTone(new THREE.MeshPhongMaterial({ color: c, specular: spec, shininess: shine })); m.name = key; mats.set(key, m); } return m; };
const brass = () => gloss("ceBrass", "#d9a83c", 70, "#fff0c0");
const glowSprite = (R: THREE.Object3D, at: V3, size: number, c: [number, number, number], op = 0.85) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(...c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(...at); s.scale.setScalar(size); s.layers.set(NOINK); R.add(s); return s;
};
const flatGlow = (R: THREE.Object3D, at: V3, w: number, h: number, c: [number, number, number], op = 1, upright = false) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(...c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  if (!upright) m.rotation.x = -Math.PI / 2; m.position.set(...at); m.layers.set(NOINK); R.add(m); return m;
};
const lantern = (R: THREE.Object3D, b: Batch, at: V3, s = 1) => {
  const [x, y, z] = at, iron = col("ceIron", "#34303e");
  b.add(new THREE.CylinderGeometry(0.085 * s, 0.07 * s, 0.03 * s, 8).translate(x, y - 0.13 * s, z), iron); b.add(new THREE.ConeGeometry(0.12 * s, 0.1 * s, 8).translate(x, y + 0.16 * s, z), iron);
  for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.785; b.add(new THREE.CylinderGeometry(0.008 * s, 0.008 * s, 0.25 * s, 5).translate(x + 0.075 * s * Math.cos(a), y, z + 0.075 * s * Math.sin(a)), iron); }
  const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.05 * s, 0.2 * s, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.8) })); bulb.position.set(x, y, z); bulb.layers.set(NOINK); R.add(bulb);
  return bulb;
};
const barrel = (b: Batch, x: number, z: number, r: number, h: number, c = "#a8703c") => {
  const pts: [number, number][] = [[0, 0]]; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([r * (0.86 + 0.14 * Math.sin(Math.PI * u)), u * h]); } pts.push([r * 0.8, h], [r * 0.8, h - 0.015], [0, h - 0.015]);
  b.add(lathe(pts, 22), sm("ceBarrel", planksRelief("ceBarrelP", [c, "#b87e48", "#9a6434"], { rows: 8 }), 3, 1), T4(x, 0, z));
  for (const u of [0.16, 0.8]) b.add(new THREE.CylinderGeometry(r * (0.875 + 0.14 * Math.sin(Math.PI * u)), r * (0.875 + 0.14 * Math.sin(Math.PI * u)), 0.05, 22, 1, true).translate(x, u * h, z), col("ceHoop", "#4a4658"));
};
const crate = (b: Batch, x: number, y: number, z: number, s: number, yaw = 0) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z), wood = sm("ceCrate", woodPanel("ceCrateP", "#c08a50", { panels: 1 }), 1, 1), edge = col("ceCrateE", "#8a5c30");
  b.add(new RoundedBoxGeometry(s, s, s, 2, 0.015).translate(0, s / 2, 0), wood, m);
  for (const [dx, dz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) b.add(new THREE.BoxGeometry(0.06, s + 0.01, 0.06).translate(dx * (s / 2 - 0.02), s / 2, dz * (s / 2 - 0.02)), edge, m);
  for (const y2 of [0.03, s - 0.03]) b.add(new THREE.BoxGeometry(s + 0.02, 0.06, 0.06).translate(0, y2, s / 2 - 0.015), edge, m);
};
/** a low house with a pitched roof and small windows that are lit at night */
const cottage = (R: THREE.Object3D, b: Batch, night: THREE.Object3D[], x: number, z: number, w: number, h: number, wall: string, roof: string, k: number) => {
  bevel(b, x - w / 2, 0, z - 2.4, x + w / 2, h, z, col("ceCot" + wall, wall), 0.02); bevel(b, x - w / 2 - 0.12, h - 0.06, z - 2.5, x + w / 2 + 0.12, h + 0.06, z + 0.12, col("cePale", "#fbf3e0"), 0.02);
  b.add(quad(V(x - w / 2 - 0.2, h, z + 0.2), V(x + w / 2 + 0.2, h, z + 0.2), V(x + w / 2 + 0.2, h + 1.05, z - 1.2), V(x - w / 2 - 0.2, h + 1.05, z - 1.2), 1, 1), col("ceCotR" + roof, roof)); bevel(b, x + w * 0.22, h + 0.3, z - 1.2, x + w * 0.22 + 0.34, h + 1.45, z - 0.86, col("ceChim", "#b8604a"), 0.02);
  const n = Math.max(2, Math.round(w / 1.1)), PB = "#8fc8ee";
  for (let i = 0; i < n; i++) {
    const wx = x - w / 2 + ((i + 0.5) * w) / n, wy = 1.02;
    bevel(b, wx - 0.27, wy - 0.36, z, wx + 0.27, wy + 0.36, z + 0.05, col("cePale", "#fbf3e0"), 0.01);
    const pane = (c: THREE.Color, dz: number) => { const mt = new THREE.MeshBasicMaterial({ color: c }), m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.58), mt); m.position.set(wx, wy, z + 0.06 + dz); m.layers.set(NOINK); R.add(m); return { m, mt }; };
    PICS.push({ m: pane(new THREE.Color(PB), 0).mt, base: new THREE.Color(PB) });
    if ((i * 2 + k) % 3) night.push(pane(new THREE.Color(1.5, 1.02, 0.42), 0.006).m, flatGlow(R, [wx, wy, z + 0.1], 1.3, 1.5, [0.5, 0.3, 0.1], 0.8, true));
  }
};
/** the moon with its halo, far away; night only */
const moonAt = (R: THREE.Object3D, at: V3, r: number): THREE.Object3D[] => {
  const disc = (x: number, y: number, z: number, q: number, c: [number, number, number]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(q, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), fog: false })); m.position.set(x, y, z); m.layers.set(NOINK); R.add(m); return m; };
  const out: THREE.Object3D[] = [disc(...at, r, [1.15, 1.1, 0.88])];
  for (const [dx, dy, s] of [[-0.35, 0.25, 0.2], [0.3, -0.1, 0.27], [-0.1, -0.45, 0.15]]) out.push(disc(at[0] + dx * r, at[1] + dy * r, at[2] + 0.05, r * s, [0.92, 0.88, 0.7]));
  const h = glowSprite(R, [at[0], at[1], at[2] - 0.1], r * 7, [0.4, 0.5, 0.85], 0.75); (h.material as THREE.SpriteMaterial).fog = false; out.push(h);
  return out;
};
const heap = (R: THREE.Object3D, at: V3) => { // the pile of silver dust: a smooth lumpy mound with an outline and bright grains
  const hAt = (u: number) => 0.088 * Math.max(0, Math.cos((Math.min(1, u) * Math.PI) / 2)) ** 1.25;
  const g = new THREE.LatheGeometry(Array.from({ length: 17 }, (_, i) => new THREE.Vector2(Math.max((0.13 * (16 - i)) / 16, 1e-4), hAt((16 - i) / 16))), 40), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.06 * Math.sin(3 * a + 1) + 0.04 * Math.sin(7 * a); p.setXYZ(i, x * k, p.getY(i) * (1 + 0.07 * Math.sin(5 * a)), z * k); }
  g.computeVertexNormals();
  const G = new THREE.Group(), o = new THREE.Mesh(g, HULL), m = new THREE.Mesh(g, metal("ceDust", null, "#dfe8f2")); o.scale.set(1.07, 1.09, 1.07); m.castShadow = true;
  const grain = new THREE.OctahedronGeometry(0.0048); for (const q of [m, o]) G.add(q);
  for (let i = 0; i < 60; i++) { const a = hh(i, 5) * 6.28, u = i < 46 ? Math.sqrt(hh(i, 6)) * 0.94 : 1.1 + 0.3 * hh(i, 6), s = new THREE.Mesh(grain, metal(i % 2 ? "ceGrainW" : "ceGrainD", null, i % 2 ? "#ffffff" : "#9fb2cc")); s.position.set(0.13 * u * Math.cos(a), hAt(u) + 0.003, 0.13 * u * Math.sin(a)); G.add(s); }
  G.children.forEach((q) => q.layers.set(NOINK)); G.position.set(...at); R.add(G); return G;
};

// ---------------- ALLEY ----------------
type AlleyRig = { heap: THREE.Group; glows: THREE.Object3D[] };
const buildAlley = (R: THREE.Object3D): AlleyRig => {
  const b = new Batch(), sh = new Batch(), X = AX, zb = -1.75;
  b.add(floorQ(X - 9, X + 9, -7, 7, 0, 2.25, 1.75), lam("ceCobbleA", () => ({ map: (() => { const t = cobbleHD().clone(); t.repeat.set(1, 1); t.needsUpdate = true; return t; })() })));
  // the back wall: warm brick over a stone base, a shuttered window, a plank door; side houses close the alley in
  const wr = X + 0.3;
  sh.add(wallZ(X - 3.2, wr, 0.55, 4.4, zb, 1.9), sm("ceBrickA", brickRelief("ceBrickAP", ["#c8764e", "#b8663f", "#d58a5e", "#be7048"], { mortar: "#d8bfa0" }), 1, 1));
  bevel(b, wr - 0.02, 0, zb - 1.2, wr + 0.16, 4.5, zb + 0.07, col("ceQuoin", "#e8d8bc"), 0.02);
  sh.add(wallZ(X - 3.2, X + 3.4, 0, 0.55, zb + 0.05, 1.4), sm("ceBaseA", ashlarRelief("ceBaseAP", ["#b9b0a4", "#a9a094", "#c6bdb0"], { cols: 3, rows: 2 }), 1, 1));
  sh.add(wallX(zb, 4, 0, 4.2, X - 3.2, 1, 2), sm("cePlA", plasterWall("cePlAP", "#e0c08a", {}), 1, 1)); sh.add(wallX(zb, 4, 0, 4.2, X + 3.2, -1, 2), sm("cePlA2", plasterWall("cePlA2P", "#9fb4c8", {}), 1, 1));
  sh.build(R, false);
  const wood = sm("ceDoorA", planksRelief("ceDoorAP", ["#7a5236", "#6a4630", "#885c3e"], { rows: 5 }), 1, 1), trim = col("ceTrimA", "#e8dcc0"), iron = col("ceIron", "#34303e");
  bevel(b, X - 1.95, 0, zb, X - 1.05, 2.05, zb + 0.08, wood, 0.02); bevel(b, X - 2.05, 0, zb, X - 1.95, 2.15, zb + 0.13, trim, 0.02); bevel(b, X - 1.05, 0, zb, X - 0.95, 2.15, zb + 0.13, trim, 0.02); bevel(b, X - 2.05, 2.05, zb, X - 0.95, 2.17, zb + 0.13, trim, 0.02);
  for (const y of [0.4, 1.6]) bevel(b, X - 1.93, y, zb + 0.08, X - 1.3, y + 0.07, zb + 0.1, iron, 0.01);
  // right of the corner: a low garden wall, rooftops with lit windows and the moon over them
  bevel(b, wr + 0.1, 0.5, zb - 0.1, X + 3.4, 0.92, zb + 0.06, sm("ceLowA", ashlarRelief("ceLowAP", ["#d8c8ac", "#ccba9c", "#e2d4ba"], { cols: 4, rows: 1 }), 2, 1), 0.02); bevel(b, wr + 0.1, 0.9, zb - 0.16, X + 3.4, 0.98, zb + 0.12, trim, 0.02);
  const glowsA: THREE.Object3D[] = [];
  cottage(R, b, glowsA, X + 0.9, -7.2, 2.3, 1.75, "#f2c48a", "#c9674a", 1); cottage(R, b, glowsA, X + 3.5, -8.2, 2.6, 2.2, "#a9cfe0", "#8a5a8a", 2); cottage(R, b, glowsA, X + 6.4, -7.6, 2.6, 1.8, "#f0dcb0", "#c9674a", 0); cottage(R, b, glowsA, X - 1.9, -8.4, 2.6, 2.1, "#f0dcb0", "#5a8a9a", 1);
  b.add(floorQ(X - 12, X + 14, -40, -7, 0.001, 8, 8), col("ceGrassA", "#8fbf6a"));
  // the WANTED poster, the wall lantern on its bracket
  picture(R, "cePoster", 420, 560, poster, [X - 0.42, 1.34, zb + 0.03], 0.46, 0.613, 0, 0xf4f4f4);
  const La: V3 = [X - 0.5, 2.08, zb + 0.38];
  bevel(b, La[0] - 0.02, La[1] + 0.25, zb, La[0] + 0.02, La[1] + 0.29, La[2] + 0.03, iron, 0.01); b.add(new THREE.TorusGeometry(0.1, 0.012, 6, 14, Math.PI).rotateY(Math.PI / 2).translate(La[0], La[1] + 0.16, zb + 0.2), iron);
  lantern(R, b, La, 1.15);
  const glows: THREE.Object3D[] = [...glowsA, glowSprite(R, [La[0], La[1], La[2] + 0.05], 1.3, [1.0, 0.72, 0.34]), flatGlow(R, [La[0], La[1] - 0.3, zb + 0.06], 2.4, 2.9, [0.62, 0.36, 0.11], 1, true), flatGlow(R, [X - 0.2, 0.012, 0.3], 3.4, 2.8, [0.34, 0.2, 0.06], 1), flatGlow(R, [S.BARREL.c[0], S.BARREL.top + 0.004, S.BARREL.c[2]], 1.0, 1.0, [0.5, 0.32, 0.12], 1)];
  // the barrel he works on, a candle lantern on it, crates, a second barrel
  barrel(b, S.BARREL.c[0], S.BARREL.c[2], S.BARREL.r, S.BARREL.top); b.add(new THREE.CylinderGeometry(S.BARREL.r * 0.86, S.BARREL.r * 0.86, 0.02, 24).translate(S.BARREL.c[0], S.BARREL.top - 0.01, S.BARREL.c[2]), sm("ceBarTop", planksRelief("ceBarTopP", ["#c08a50", "#b47e46", "#cc985c"], { rows: 4 }), 1, 1));
  crate(b, X - 1.28, 0, -0.9, 0.62, 0.2); crate(b, X - 1.2, 0.62, -0.95, 0.42, -0.3); crate(b, X + 1.35, 0, -0.75, 0.58, -0.25); barrel(b, X + 1.95, -1.15, 0.32, 0.85);
  // washing on a line over the alley, rooftops and the moon behind
  for (let k = 0; k < 2; k++) { const w = 0.34 + 0.12 * hh(k, 1), x = X - 1.9 + k * 0.85; bevel(b, x, 3.02 - 0.55 - 0.15 * hh(k, 2), -0.95, x + w, 3.02, -0.92, col("ceWash" + (k % 4), ["#f6f0e2", "#e0605a", "#5a9ad0", "#f2c24a"][k % 4]), 0.02); }
  b.add(new THREE.CylinderGeometry(0.008, 0.008, 6.4, 5).rotateZ(Math.PI / 2).translate(X, 3.03, -0.935), iron);
  glows.push(...moonAt(R, S.MOON_A, 1.35));
  b.build(R);
  return { heap: heap(R, S.HEAP), glows };
};

// ---------------- BAKERY ----------------
type BakeryRig = { beam: THREE.Group; panL: THREE.Group; panR: THREE.Group; cover: THREE.Group; heap: THREE.Group };
const loafShape = (b: Batch, x: number, y: number, z: number, len: number, crust: string, yaw = 0) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z), c = col("ceLoaf" + crust, crust);
  b.add(new THREE.SphereGeometry(0.5, 14, 10).scale(len, 0.2, 0.2).translate(0, 0.085, 0), c, m);
  for (const k of [-0.25, 0, 0.25]) b.add(new THREE.BoxGeometry(0.02, 0.012, 0.12).rotateY(0.5).translate(k * len, 0.182 - 0.1 * k * k, 0), col("ceScore", "#f6dca8"), m);
};
const buildBakery = (R: THREE.Object3D): BakeryRig => {
  const b = new Batch(), sh = new Batch(), X = BX, zb = -2.1, H = 3.0, x0 = X - 3.2, x1 = X + 3.2, zf = 4;
  b.add(floorQ(x0, x1, zb, zf, 0, 6.4 / 1.2, 6.1 / 1.2), lam("ceCheckB", () => ({ map: checkerTex("ceCheckBT", "#f6ead2", "#d98e6a", "#c9ac8c") })));
  const wall = sm("ceWallB", plasterWall("ceWallBP", "#bfe0a4", { stripe: "#b4d798", stripeW: 46 }), 1, 1), wains = sm("ceWainB", woodPanel("ceWainBP", "#f4ead2", { panels: 4 }), 1, 1), trim = col("ceTrimB", "#f8f1e0");
  sh.add(wallZ(x0, x1, 0.95, H, zb), wall); sh.add(wallZ(x0, x1, 0, 0.95, zb), wains); sh.add(wallX(zb, zf, 0.95, H, x0, 1), wall); sh.add(wallX(zb, zf, 0, 0.95, x0, 1), wains); sh.add(wallX(zb, zf, 0.95, H, x1, -1), wall); sh.add(wallX(zb, zf, 0, 0.95, x1, -1), wains);
  box(sh, x0, 0.93, zb, x1, 1.0, zb + 0.04, trim); box(sh, x0, H - 0.1, zb, x1, H, zb + 0.06, trim);
  sh.build(R, false);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(6.4, zf - zb).rotateX(Math.PI / 2), sm("ceCeilB", planksRelief("ceCeilBP", ["#ecdcb8", "#e0cea6", "#f2e4c4"], { rows: 10 }), 1, 1)); ceil.position.set(X, H, (zb + zf) / 2); R.add(ceil);
  const beams = new Batch(); for (let z = zb + 0.4; z < zf; z += 1.1) bevel(beams, x0, H - 0.17, z - 0.08, x1, H, z + 0.08, sm("ceBeamB", woodPanel("ceBeamBP", "#9a6538", { panels: 1 }), 1, 1), 0.02); beams.build(R, false);
  // the counter: red-brown panels, a thick pale wooden top with an outline
  const C = S.COUNTER, red = sm("ceCountB", woodPanel("ceCountBP", "#b8553a", { panels: 3 }), 1, 1);
  bevel(b, C.x0, 0, C.z0 + 0.05, C.x1 - 0.04, C.top - 0.06, C.z1 - 0.05, red, 0.02); bevel(b, C.x0 - 0.04, C.top - 0.07, C.z0, C.x1, C.top, C.z1, sm("ceTopB", planksRelief("ceTopBP", ["#e8c68e", "#dfba80", "#efd09c"], { rows: 4 }), 2, 1), 0.02);
  for (let k = 0; k < 4; k++) { const x = C.x0 + 0.1 + k * 0.58; bevel(b, x, 0.14, C.z1 - 0.06, x + 0.48, C.top - 0.16, C.z1 - 0.025, red, 0.02); }
  hullBox(R, C.x0 - 0.04, C.top - 0.07, C.z0, C.x1, C.top, C.z1, 0.02, 0.012);
  picture(R, "ceCountSign", 900, 300, (p) => board(p, 900, 300, ["OUR DAILY BREAD", "1 BUN, 1 COIN"], "#fff6dc", "#a8422e", 0.56), [X - 1.1, 0.47, C.z1 - 0.018], 0.98, 0.327, 0, 0xf4f4f4);
  // the bread shelves (right of centre) and the brick oven (left) with its fire
  const shelf = sm("ceShelfB", woodPanel("ceShelfBP", "#a86c3c", { panels: 1 }), 1, 1), crusts = ["#d9953f", "#c47c30", "#e8ac58", "#b06a2a"];
  for (const y of [1.28, 1.74, 2.2]) { bevel(b, X - 0.35, y - 0.04, zb, X + 1.75, y, zb + 0.36, shelf, 0.01); for (let k = 0; k < 5; k++) loafShape(b, X - 0.1 + k * 0.41, y, zb + 0.18, 0.34, crusts[(k + Math.round(y * 7)) % 4], 0.1 * (hh(k, y) - 0.5)); }
  for (const x of [X - 0.35, X + 1.72]) bevel(b, x, 1.1, zb, x + 0.04, 2.42, zb + 0.34, shelf, 0.01);
  const ov = X - 2.15, bk = sm("ceOvenB", brickRelief("ceOvenBP", ["#d08a62", "#c27a52", "#dc9a72"], { mortar: "#ead8bc" }), 1, 1);
  bevel(b, ov - 0.85, 0, zb, ov + 0.85, 2.0, zb + 0.8, bk, 0.04); b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.8, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.42, 1).translate(ov, 2.0, zb + 0.4), bk);
  picture(R, "ceOvenIn", 400, 300, (p) => { const g = p.g; g.clearRect(0, 0, 400, 300); g.beginPath(); g.moveTo(10, 300); g.lineTo(10, 170); g.arc(200, 170, 190, Math.PI, 0); g.lineTo(390, 300); g.closePath(); g.fillStyle = "#4a2420"; g.fill(); g.lineWidth = 22; g.strokeStyle = "#8a4a34"; g.stroke(); for (const [x, h, c] of [[110, 120, "#ff8a2a"], [200, 170, "#ff8a2a"], [290, 130, "#ff8a2a"], [160, 90, "#ffd24a"], [240, 100, "#ffd24a"]] as [number, number, string][]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 44, 290); g.quadraticCurveTo(x - 30, 290 - h * 0.6, x, 290 - h); g.quadraticCurveTo(x + 34, 290 - h * 0.5, x + 44, 290); g.fill(); } }, [ov, 1.22, zb + 0.815], 1.05, 0.79, 0, 0xffffff);
  glowSprite(R, [ov, 1.15, zb + 0.95], 1.5, [1, 0.55, 0.2], 0.55);
  // the HONEST WEIGHT board, a window with the day outside on the right wall side
  picture(R, "ceHonest", 900, 260, (p) => board(p, 900, 260, ["HONEST WEIGHT"], "#c8423a", "#fff2d0", 0.5), [X - 0.85, 2.52, zb + 0.06], 1.3, 0.375);
  picture(R, "ceWinB", 400, 480, (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, "#6ab0ee"); gr.addColorStop(1, "#d6ecfa"); g.fillStyle = gr; g.fillRect(0, 0, 400, 480); for (const [x, y, c] of [[20, 290, "#e8b87a"], [170, 250, "#d98a6a"], [300, 310, "#efd9a8"]] as [number, number, string][]) { p.poly([[x, y], [x + 120, y], [x + 120, 480], [x, 480]], c, 7); p.poly([[x - 12, y], [x + 60, y - 70], [x + 132, y]], "#b8604a", 7); } p.stroke([[200, 0], [200, 480]], 16, "#f8f1e0"); p.stroke([[0, 230], [400, 230]], 16, "#f8f1e0"); }, [X + 2.45, 1.75, zb + 0.02], 0.95, 1.14, 0, 0xffffff);
  for (const s of [-1, 1]) bevel(b, X + 2.45 + s * 0.52 - 0.05, 1.12, zb, X + 2.45 + s * 0.52 + 0.05, 2.38, zb + 0.08, trim, 0.01); bevel(b, X + 1.88, 1.1, zb, X + 3.02, 1.19, zb + 0.16, trim, 0.01); bevel(b, X + 1.88, 2.31, zb, X + 3.02, 2.4, zb + 0.08, trim, 0.01);
  // flour sacks by the counter
  for (const [x, s] of [[X - 2.55, 1], [X + 2.55, 0.9]]) b.add(new THREE.SphereGeometry(0.34 * s, 16, 12).scale(1, 1.25, 0.85).translate(x, 0.36 * s, -0.7), col("ceFlour", "#f1e6cc"));
  // ---- the brass scale: base, column, a moving beam, two hanging pans, the iron weight ----
  const Sc = S.SCALE, br = brass();
  b.add(lathe([[0, 0], [0.15, 0], [0.15, 0.025], [0.06, 0.05], [0.022, 0.09], [0.018, 0.29], [0.032, 0.31], [0, 0.35]], 20), br, T4(...Sc));
  const beam = new THREE.Group(), bb = new Batch(); bevel(bb, -0.28, -0.011, -0.011, 0.28, 0.014, 0.011, br, 0.01); bb.add(new THREE.SphereGeometry(0.026, 12, 8), br); bb.add(new THREE.ConeGeometry(0.012, 0.11, 8).translate(0, 0.06, 0), col("ceNeedle", "#c8323a")); bb.build(beam); beam.position.set(Sc[0], Sc[1] + 0.295, Sc[2] + 0.02); R.add(beam);
  const pan = (weight: boolean) => {
    const G = new THREE.Group(), pb = new Batch();
    pb.add(lathe([[0, 0], [0.09, 0.003], [0.125, 0.022], [0.128, 0.028], [0.09, 0.011], [0, 0.008]], 24), br);
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5, p0 = V(0.12 * Math.cos(a), 0.025, 0.12 * Math.sin(a)), d = V(0, 0.225, 0).sub(p0), g = new THREE.CylinderGeometry(0.0035, 0.0035, d.length(), 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())).translate((p0.x) / 2, (p0.y + 0.225) / 2, p0.z / 2); pb.add(g, col("ceChain", "#8a6a2a")); }
    if (weight) { pb.add(lathe([[0, 0.01], [0.07, 0.01], [0.075, 0.02], [0.062, 0.1], [0.02, 0.115], [0.02, 0.135], [0.032, 0.15], [0, 0.165]], 18), col("ceWeight", "#4a4f62")); }
    pb.build(G); R.add(G);
    if (weight) picture(G, "ceWlab", 200, 120, (p) => { p.g.clearRect(0, 0, 200, 120); txt(p, "1 COIN", 100, 62, 62, "#fff2c0", { maxW: 186 }); }, [0, 0.055, 0.078], 0.11, 0.066);
    return G;
  };
  const panL = pan(true), panR = pan(false);
  // ---- the bun's little stand with its sign, the glass cover ----
  const Bn = S.BUN;
  b.add(lathe([[0, 0], [0.09, 0], [0.09, 0.015], [0.03, 0.03], [0.025, 0.08], [0.16, 0.095], [0.165, 0.11], [0, 0.11]], 24), col("ceStand", "#5ab0d8"), T4(...Bn));
  picture(R, "ceBunSign", 520, 150, (p) => board(p, 520, 150, ["1 BUN = 1 WHOLE COIN"], "#fff6dc", "#c8323a", 0.36), [Bn[0], Bn[1] + 0.045, Bn[2] + 0.185], 0.34, 0.098);
  const cover = new THREE.Group(), glass = new THREE.MeshLambertMaterial({ color: "#dff4ff", transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.25, 1), glass); dome.layers.set(NOINK); dome.renderOrder = 3; cover.add(dome);
  const cb = new Batch(); cb.add(new THREE.SphereGeometry(0.025, 12, 8).translate(0, 0.232, 0), br); cb.add(new THREE.TorusGeometry(0.17, 0.006, 6, 30).rotateX(Math.PI / 2), br); cb.build(cover); cover.position.set(Bn[0], Bn[1] + 0.11, Bn[2]); R.add(cover);
  b.build(R);
  for (const G of [beam, panL, panR, cover]) G.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
  return { beam, panL, panR, cover, heap: heap(R, S.HEAP_B) };
};

// ---------------- MINT: the coin hall ----------------
type MintRig = { wheel: THREE.Group; die: THREE.Group; fly: THREE.Group; heap: THREE.Group };
const crankWheel = (r: number) => {
  const G = new THREE.Group(), b = new Batch(), red = gloss("ceWheelRed", "#d8452f"), br = brass();
  b.add(new THREE.TorusGeometry(r, 0.024, 12, 40), red); b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 16).rotateX(Math.PI / 2), br);
  for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.013, 0.018, r, 8).translate(0, r / 2, 0).rotateZ(k * 1.2566), red);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 10).rotateX(Math.PI / 2).translate(0.2, 0, 0.06), col("ceKnobW", "#e8c690"));
  b.build(G); G.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; }); return G;
};
/** a toothed edging wheel lying flat: a red disc with a ring of steel teeth */
const dieWheel = (r: number, h: number) => {
  const G = new THREE.Group(), b = new Batch(), n = Math.round((r * 2 * Math.PI) / (S.DR * 3 * (Math.PI / 180)) / 1) , steel = gloss("ceDieSteel", "#7d8799", 80);
  b.add(new THREE.CylinderGeometry(r * 0.955, r * 0.955, h, 48), steel);
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; b.add(new THREE.BoxGeometry(r * 0.07, h, r * Math.PI / n).translate(r * 0.965, 0, 0).rotateY(a), steel); }
  b.add(new THREE.CylinderGeometry(r * 0.72, r * 0.72, h * 1.12, 40), gloss("ceWheelRed", "#d8452f")); b.add(new THREE.CylinderGeometry(r * 0.22, r * 0.26, h * 1.5, 24), brass());
  for (let k = 0; k < 5; k++) { const a = k * 1.2566; b.add(new THREE.CylinderGeometry(r * 0.07, r * 0.07, h * 1.2, 12).translate(r * 0.48 * Math.cos(a), 0, r * 0.48 * Math.sin(a)), col("ceBolt", "#f2d9a0")); }
  b.build(G); G.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; }); return G;
};
const buildMint = (R: THREE.Object3D): MintRig => {
  const b = new Batch(), sh = new Batch(), X = MX, zb = -3.0, H = 3.9, x0 = X - 4.4, x1 = X + 4.6, zf = 5;
  b.add(floorQ(x0, x1, zb, zf, 0, 1, 1), sm("ceFloorM", planksRelief("ceFloorMP", ["#d8ac74", "#cfa268", "#e0b680"], { rows: 8 }), 4, 3.4));
  const wall = sm("ceWallM", plasterWall("ceWallMP", "#a9d6de", { stripe: "#9fcdd6", stripeW: 70 }), 1, 1), dado = sm("ceDadoM", ashlarRelief("ceDadoMP", ["#e8dcc6", "#ded0b8", "#f0e6d2"], { cols: 3, rows: 2 }), 1, 1), trim = col("ceTrimM", "#f6eedc");
  sh.add(wallZ(x0, x1, 1.0, H, zb), wall); sh.add(wallZ(x0, x1, 0, 1.0, zb), dado); sh.add(wallX(zb, zf, 1.0, H, x0, 1), wall); sh.add(wallX(zb, zf, 0, 1.0, x0, 1), dado); sh.add(wallX(zb, zf, 1.0, H, x1, -1), wall); sh.add(wallX(zb, zf, 0, 1.0, x1, -1), dado);
  box(sh, x0, 0.97, zb, x1, 1.05, zb + 0.05, trim); box(sh, x0, H - 0.14, zb, x1, H, zb + 0.08, trim); sh.build(R, false);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, zf - zb).rotateX(Math.PI / 2), sm("ceCeilM", planksRelief("ceCeilMP", ["#e6d6b4", "#dac8a2", "#eee0c2"], { rows: 12 }), 1, 1)); ceil.position.set((x0 + x1) / 2, H, (zb + zf) / 2); R.add(ceil);
  const beams = new Batch(); for (let z = zb + 0.5; z < zf; z += 1.3) bevel(beams, x0, H - 0.22, z - 0.1, x1, H, z + 0.1, sm("ceBeamM", woodPanel("ceBeamMP", "#8a5a34", { panels: 1 }), 1, 1), 0.02); beams.build(R, false);
  // two tall arched windows with the sky in them, a shaft of sun with dust in it
  for (const wx of [X - 2.75, X + 2.1]) {
    picture(R, "ceArch", 400, 640, (p) => { const g = p.g; g.clearRect(0, 0, 400, 640); const path = () => { g.beginPath(); g.moveTo(18, 640); g.lineTo(18, 200); g.arc(200, 200, 182, Math.PI, 0); g.lineTo(382, 640); g.closePath(); }; path(); const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#6cb4f0"); gr.addColorStop(1, "#dff0fb"); g.fillStyle = gr; g.fill(); g.save(); g.clip(); for (const [x, y, r] of [[120, 200, 44], [180, 180, 56], [240, 204, 42]]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = "#c97a5a"; g.beginPath(); g.moveTo(40, 560); g.lineTo(130, 470); g.lineTo(220, 560); g.fill(); g.fillStyle = "#e8cfa0"; g.fillRect(52, 560, 156, 90); g.fillStyle = "#b8604a"; g.beginPath(); g.moveTo(210, 590); g.lineTo(300, 500); g.lineTo(390, 590); g.fill(); g.fillStyle = "#d9b27a"; g.fillRect(224, 590, 160, 60); g.restore(); p.stroke([[200, 20], [200, 640]], 15, "#f6eedc"); for (const y of [210, 420]) p.stroke([[18, y], [382, y]], 15, "#f6eedc"); path(); g.lineWidth = 34; g.strokeStyle = "#f6eedc"; g.stroke(); }, [wx, 2.15, zb + 0.03], 1.25, 2.0, 0, 0xffffff);
    bevel(b, wx - 0.72, 1.1, zb, wx + 0.72, 1.2, zb + 0.2, trim, 0.02);
  }
  const shaft = flatGlow(R, [X + 1.4, 1.5, -1.5], 1.5, 4.2, [0.34, 0.3, 0.2], 0.7, true); shaft.rotation.set(-0.35, 0.2, 0.42);
  // ---- the screw press: a red iron arch on a stone block, the screw, the swinging arm with two brass balls ----
  const px = X, pz = -2.05, red = gloss("cePress", "#cf3f30"), dark = gloss("cePressD", "#3f4456", 40);
  bevel(b, px - 0.75, 0, pz - 0.5, px + 0.75, 0.6, pz + 0.5, sm("ceBlockM", ashlarRelief("ceBlockMP", ["#cfc4b0", "#c2b6a2", "#dacfbc"], { cols: 2, rows: 2 }), 1, 1), 0.04);
  const arch = new THREE.Shape(); arch.moveTo(-0.62, 0); arch.lineTo(-0.62, 1.0); arch.absarc(0, 1.0, 0.62, Math.PI, 0, true); arch.lineTo(0.62, 0); arch.lineTo(0.36, 0); arch.lineTo(0.36, 0.95); arch.absarc(0, 0.95, 0.36, 0, Math.PI, false); arch.lineTo(-0.36, 0); arch.closePath();
  b.add(new THREE.ExtrudeGeometry(arch, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 18 }).translate(px, 0.6, pz - 0.13), red);
  bevel(b, px - 0.3, 0.6, pz - 0.2, px + 0.3, 0.82, pz + 0.22, dark, 0.03); b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 24).translate(px, 0.86, pz), brass()); b.add(new THREE.CylinderGeometry(0.11, 0.15, 0.22, 20).translate(px, 1.17, pz), dark);
  b.add(new THREE.CylinderGeometry(0.07, 0.07, 1.4, 16).translate(px, 1.95, pz), gloss("ceScrew", "#aab3c2", 80)); for (let y = 1.3; y < 2.6; y += 0.075) b.add(new THREE.TorusGeometry(0.075, 0.014, 6, 18).rotateX(Math.PI / 2 + 0.12).translate(px, y, pz), dark);
  const fly = new THREE.Group(), fb = new Batch(); fb.add(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 12).rotateZ(Math.PI / 2), dark); for (const s of [-1, 1]) fb.add(new THREE.SphereGeometry(0.17, 20, 14).translate(s * 1.0, 0, 0), brass()); fb.add(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 18), red); fb.build(fly); fly.position.set(px, 2.66, pz); fly.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; }); R.add(fly);
  picture(R, "ceMintIn", 900, 240, (p) => board(p, 900, 240, ["100% SILVER", "(mostly)"], "#2f4f86", "#f6e4a8", 0.6), [px, 3.28, zb + 0.06], 1.5, 0.4);
  // coin chests along the wall
  for (const [cx, c] of [[X - 3.6, "#a8683a"], [X + 3.5, "#a8683a"]] as [number, string][]) { bevel(b, cx - 0.42, 0, zb + 0.15, cx + 0.42, 0.5, zb + 0.7, sm("ceChestM", woodPanel("ceChestMP", c, { panels: 2 }), 1, 1), 0.03); for (const dx of [-0.3, 0.3]) bevel(b, cx + dx - 0.04, 0, zb + 0.13, cx + dx + 0.04, 0.52, zb + 0.72, brass(), 0.01); b.add(new THREE.SphereGeometry(0.36, 18, 10, 0, 6.28, 0, 1.57).scale(1, 0.5, 0.62).translate(cx, 0.5, zb + 0.42), metal("ceCoinsM", null, "#e2eaf3")); }
  // ---- the workbench ----
  const B = S.BENCH, oak = sm("ceBenchM", woodPanel("ceBenchMP", "#b87a44", { panels: 2 }), 1, 1);
  bevel(b, B.x0 - 0.05, B.top - 0.08, B.z0, B.x1 + 0.05, B.top, B.z1, sm("ceBenchT", planksRelief("ceBenchTP", ["#dcaf74", "#d2a468", "#e6bc84"], { rows: 4 }), 2, 1), 0.02); hullBox(R, B.x0 - 0.05, B.top - 0.08, B.z0, B.x1 + 0.05, B.top, B.z1, 0.02, 0.012);
  // a solid cabinet under the top: three deep drawers with brass knobs and coin labels
  bevel(b, B.x0, 0.0, B.z0 + 0.04, B.x1, B.top - 0.08, B.z1 - 0.05, col("ceBenchBody", "#2f6f8a"), 0.02);
  for (let k = 0; k < 3; k++) for (const [y0, y1] of [[0.06, 0.38], [0.42, 0.74]]) { const x = B.x0 + 0.05 + k * 0.45; bevel(b, x, y0, B.z1 - 0.06, x + 0.4, y1, B.z1 - 0.02, col("ceDrawer", "#3f88a6"), 0.02); b.add(new THREE.SphereGeometry(0.026, 12, 8).translate(x + 0.2, (y0 + y1) / 2 - 0.05, B.z1 - 0.005), brass()); picture(R, "ceDrLab", 220, 80, (p) => board(p, 220, 80, ["SILVER"], "#f6eedc", "#2a2438", 0.5), [x + 0.2, (y0 + y1) / 2 + 0.06, B.z1 - 0.016], 0.2, 0.073); }
  // ---- the edging machine: an oak table, a red iron housing, the toothed wheel, the crank wheel on its axle ----
  const Wh = S.WHEEL, O = S.ONMACH;
  bevel(b, X - 2.75, 0.68, -0.5, X - 1.82, 0.76, 0.22, oak, 0.02); for (const x of [X - 2.7, X - 1.97]) for (const z of [-0.45, 0.08]) bevel(b, x, 0, z, x + 0.1, 0.68, z + 0.1, oak, 0.015);
  bevel(b, X - 2.66, 0.76, -0.4, X - 1.9, 1.06, 0.14, red, 0.05); hullBox(R, X - 2.66, 0.76, -0.4, X - 1.9, 1.06, 0.14, 0.05, 0.014);
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 28).translate(O[0], 1.095, O[2]), dark); b.add(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 10).rotateZ(Math.PI / 2).translate(Wh[0] - 0.14, Wh[1], Wh[2]), dark);
  bevel(b, Wh[0] - 0.06, 0.76, Wh[2] - 0.06, Wh[0] + 0.02, Wh[1] + 0.05, Wh[2] - 0.02, red, 0.015); bevel(b, X - 1.95, 0.76, -0.2, Wh[0] + 0.02, 0.82, 0.02, red, 0.015);
  const wheel = crankWheel(S.WHEEL_R); wheel.position.set(...Wh); R.add(wheel);
  const die = dieWheel(0.16, 0.06); die.position.set(O[0] - 0.315, O[1] - 0.005, O[2]); R.add(die);
  // a shelf of coin jars under the calendar
  bevel(b, S.CAL[0] - 0.42, 1.1, zb, S.CAL[0] + 0.42, 1.14, zb + 0.22, oak, 0.01);
  for (let k = 0; k < 4; k++) for (let j = 0; j < 2 + ((k * 3) % 4); j++) b.add(new THREE.CylinderGeometry(0.062, 0.062, 0.02, 18).translate(S.CAL[0] - 0.3 + k * 0.2, 1.152 + j * 0.0215, zb + 0.12), metal("ceStackM" + (j % 2), null, j % 2 ? "#c4d0de" : "#eef3f9"));
  b.build(R);
  return { wheel, die, fly, heap: heap(R, [S.PILE[0] + 0.03, S.BENCH.top, S.PILE[2] + 0.215]) };
};

// ---------------- STREET: the town square ----------------
type StreetRig = { night: THREE.Object3D[]; day: THREE.Object3D[] };
const buildStreet = (R: THREE.Object3D): StreetRig => {
  const b = new Batch(), sh = new Batch(), night: THREE.Object3D[] = [], day: THREE.Object3D[] = [];
  b.add(floorQ(-26, 30, -14, 14, 0, 7, 3.5), lam("ceCobbleS", () => ({ map: (() => { const t = cobbleHD().clone(); t.repeat.set(1, 1); t.needsUpdate = true; return t; })() })));
  // ---- the mint: a pale stone front, a blue door between columns, arched windows, steps, the TOWN MINT board ----
  const zf = S.MINT_Z, stone = sm("ceMintF", ashlarRelief("ceMintFP", ["#efe0c4", "#e6d4b4", "#f6ead2"], { cols: 3, rows: 4 }), 1, 1), pale = col("cePale", "#fbf3e0"), base = sm("ceMintB", ashlarRelief("ceMintBP", ["#b4aa9c", "#a69c8e", "#c0b7a9"], { cols: 3, rows: 2 }), 1, 1);
  sh.add(wallZ(-4.6, 4.6, 0.7, 5.6, zf, 2.4), stone); sh.add(wallZ(-4.6, 4.6, 0, 0.7, zf + 0.06, 1.6), base); sh.add(wallX(zf - 5, zf, 0, 5.6, 4.6, 1, 2.4), stone); sh.add(quad(V(-4.6, 0, zf - 5), V(-4.6, 0, zf), V(-4.6, 5.6, zf), V(-4.6, 5.6, zf - 5), 2, 2.3), stone); sh.build(R, false);
  bevel(b, -4.8, 5.5, zf - 0.2, 4.8, 5.85, zf + 0.3, pale, 0.04); bevel(b, -4.7, 2.95, zf, 4.7, 3.1, zf + 0.14, pale, 0.03);
  const ped = new THREE.Shape([[-2.2, 0], [2.2, 0], [0, 1.1]].map(([x, y]) => new THREE.Vector2(x, y))); b.add(new THREE.ExtrudeGeometry(ped, { depth: 0.35, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 5.85, zf - 0.1), pale);
  bevel(b, -0.75, 0.3, zf, 0.75, 2.75, zf + 0.1, sm("ceMintD", woodPanel("ceMintDP", "#2f5f9a", { panels: 2 }), 1, 1), 0.03); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.045, 12, 8).translate(s * 0.12, 1.45, zf + 0.14), brass()); box(b, -0.012, 0.3, zf + 0.1, 0.012, 2.75, zf + 0.115, col("ceIron", "#34303e"));
  for (const s of [-1, 1]) { b.add(lathe([[0, 0], [0.25, 0], [0.25, 0.12], [0.2, 0.18], [0.17, 0.25], [0.15, 2.35], [0.2, 2.45], [0.25, 2.52], [0.25, 2.62], [0, 2.62]], 22), pale, T4(s * 1.12, 0.3, zf + 0.42)); }
  bevel(b, -1.5, 2.9, zf, 1.5, 3.1, zf + 0.75, pale, 0.03); bevel(b, -1.7, 0, zf, 1.7, 0.15, zf + 1.1, pale, 0.03); bevel(b, -1.55, 0.15, zf, 1.55, 0.3, zf + 0.8, pale, 0.03);
  picture(R, "ceTownMint", 1200, 300, (p) => board(p, 1200, 300, ["TOWN MINT"], "#2f4f86", "#f6e4a8", 0.62), [0, 3.62, zf + 0.12], 3.0, 0.75, 0, 0xf4f4f4);
  for (const wx of [-3.2, 3.2, -2.1]) if (wx !== -2.1) {
    picture(R, "ceMintWin", 300, 460, (p) => { const g = p.g; g.clearRect(0, 0, 300, 460); const path = () => { g.beginPath(); g.moveTo(16, 450); g.lineTo(16, 150); g.arc(150, 150, 134, Math.PI, 0); g.lineTo(284, 450); g.closePath(); }; path(); g.fillStyle = "#8ac4ea"; g.fill(); g.fillStyle = "rgba(255,255,255,0.5)"; g.save(); g.clip(); g.beginPath(); g.moveTo(40, 450); g.lineTo(170, 10); g.lineTo(220, 10); g.lineTo(90, 450); g.fill(); g.restore(); p.stroke([[150, 20], [150, 450]], 12, "#fbf3e0"); p.stroke([[16, 220], [284, 220]], 12, "#fbf3e0"); path(); g.lineWidth = 26; g.strokeStyle = "#fbf3e0"; g.stroke(); }, [wx, 1.85, zf + 0.04], 1.1, 1.69, 0, 0xffffff);
    bevel(b, wx - 0.68, 0.92, zf, wx + 0.68, 1.02, zf + 0.2, pale, 0.02);
    { const pn = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.74, 0.3), transparent: true, opacity: 0.78 })); pn.position.set(wx, 1.75, zf + 0.045); pn.layers.set(NOINK); R.add(pn); night.push(pn, flatGlow(R, [wx, 1.85, zf + 0.06], 2.6, 3.0, [0.5, 0.32, 0.12], 0.9, true)); }
  }
  for (const s of [-1, 1]) { // striped sentry boxes
    const x = s * 2.25, st = ctex("ceSentry", 128, 256, (g) => { g.fillStyle = "#f8f0de"; g.fillRect(0, 0, 128, 256); g.fillStyle = "#d8452f"; for (let k = -2; k < 5; k++) { g.beginPath(); g.moveTo(0, k * 64); g.lineTo(128, k * 64 + 64); g.lineTo(128, k * 64 + 96); g.lineTo(0, k * 64 + 32); g.fill(); } });
    b.add(boxGeo(V(x - 0.32, 0, zf + 0.15), V(x + 0.32, 2.0, zf + 0.75), 0), lam("ceSentryM", () => ({ map: st }))); box(b, x - 0.2, 0.05, zf + 0.74, x + 0.2, 1.7, zf + 0.765, col("ceSentryIn", "#4a4458")); b.add(new THREE.ConeGeometry(0.52, 0.4, 4).rotateY(Math.PI / 4).translate(x, 2.2, zf + 0.45), col("ceSentryR", "#2f5f9a"));
  }
  // ---- the houses round the square (painted fronts, tiled roofs, real sills and cornices) ----
  cottage(R, b, night, -6.6, -8.2, 2.9, 2.0, "#f2c48a", "#c9674a", 1); cottage(R, b, night, -9.8, -7.4, 3.0, 2.3, "#a9cfe0", "#8a5a8a", 2); cottage(R, b, night, -13.2, -8.0, 3.2, 2.1, "#f0dcb0", "#5a8a9a", 0); b.add(floorQ(-40, 30, -60, -14, 0.001, 8, 8), col("ceGrassA", "#8fbf6a")); house(b, 16.6, -6.6, 0, 6, 6, 6.6, 4, 0); house(b, 23, -7, 0, 6, 6, 7.4, 5, 0); house(b, 5.9, -11.5, 0, 6.4, 5, 8.2, 2, 0); house(b, -2, -14.5, 0, 8, 5, 9.8, 6, 0); house(b, 12, -13.5, 0, 7, 5, 9.4, 3, 0);
  // a clock tower behind the roofs
  bevel(b, -10.2, 0, -17, -8.2, 5.4, -15, stone, 0.05); b.add(new THREE.ConeGeometry(1.75, 2.2, 4).rotateY(Math.PI / 4).translate(-9.2, 6.5, -16), col("ceTowerR", "#b8604a")); picture(R, "ceClockT", 256, 256, (p) => { p.ell(128, 128, 118, 118, "#fbf6ea", 12); for (let i = 0; i < 12; i++) { const a = i * 0.5236; p.stroke([[128 + 88 * Math.cos(a), 128 + 88 * Math.sin(a)], [128 + 102 * Math.cos(a), 128 + 102 * Math.sin(a)]], 7); } p.stroke([[128, 128], [128, 56]], 10); p.stroke([[128, 128], [176, 150]], 8); }, [-9.2, 4.5, -14.94], 1.4, 1.4);
  // ---- the bakery front: yellow plaster, a red door standing open, the bread window, the striped awning, the sign ----
  const bz = S.DOORB[2], bxc = S.DOORB[0], ywall = sm("ceBakF", plasterWall("ceBakFP", "#f6d27a", { stripe: "#efc968", stripeW: 80 }), 1, 1), red = col("ceBakRed", "#c8423a");
  const bs = new Batch(); bs.add(wallZ(bxc - 2.4, bxc - 0.48, 0, 3.6, bz), ywall); bs.add(wallZ(bxc + 0.48, bxc + 2.7, 0, 3.6, bz), ywall); bs.add(wallZ(bxc - 0.48, bxc + 0.48, 2.15, 3.6, bz), ywall); bs.add(wallX(bz - 4, bz, 0, 3.6, bxc + 2.7, 1), ywall); bs.add(quad(V(bxc - 2.4, 0, bz - 4), V(bxc - 2.4, 0, bz), V(bxc - 2.4, 3.6, bz), V(bxc - 2.4, 3.6, bz - 4), 2, 1.8), ywall); bs.build(R, false);
  picture(R, "ceBakIn", 300, 640, (p) => { const g = p.g; g.fillStyle = "#e8b070"; g.fillRect(0, 0, 300, 640); g.fillStyle = "#c98a50"; g.fillRect(0, 470, 300, 170); for (const y of [150, 270, 390]) { p.stroke([[0, y], [300, y]], 12, "#8a5a34"); for (const x of [60, 150, 240]) p.ell(x, y - 26, 38, 20, "#f2c878", 6); } }, [bxc, 1.07, bz - 0.35], 1.1, 2.2);
  for (const s of [-1, 1]) bevel(b, bxc + s * 0.52 - 0.05, 0, bz - 0.3, bxc + s * 0.52 + 0.05, 2.2, bz + 0.08, pale, 0.02); bevel(b, bxc - 0.57, 2.13, bz - 0.3, bxc + 0.57, 2.26, bz + 0.08, pale, 0.02);
  { const g = new THREE.BoxGeometry(0.92, 2.08, 0.05).translate(-0.46, 1.05, 0).rotateY(0.32).translate(bxc - 0.46, 0, bz + 0.06); b.add(g, sm("ceBakD", woodPanel("ceBakDP", "#c8423a", { panels: 2 }), 1, 1)); }
  picture(R, "ceBakWin", 640, 480, (p) => { const g = p.g; g.fillStyle = "#fff0c8"; g.fillRect(0, 0, 640, 480); for (const y of [210, 410]) { p.stroke([[0, y], [640, y]], 16, "#a86c3c"); for (let i = 0; i < 4; i++) { const x = 90 + i * 152; p.ell(x, y - 46, 64, 38, ["#d9953f", "#e8ac58", "#c47c30"][(i + (y > 300 ? 1 : 0)) % 3], 8); for (const d of [-24, 0, 24]) p.stroke([[x + d - 8, y - 62], [x + d + 8, y - 40]], 6, "#fff0cc"); } } g.fillStyle = "rgba(255,255,255,0.3)"; g.beginPath(); g.moveTo(80, 480); g.lineTo(280, 0); g.lineTo(360, 0); g.lineTo(160, 480); g.fill(); }, [bxc + 1.6, 1.45, bz + 0.03], 1.6, 1.2, 0, 0xffffff);
  for (const [a0, a1, b0, b1] of [[0.74, 2.46, 0.76, 0.86], [0.74, 2.46, 2.04, 2.13]]) bevel(b, bxc + a0, b0, bz, bxc + a1, b1, bz + 0.14, pale, 0.02); for (const x of [0.74, 2.38]) bevel(b, bxc + x, 0.8, bz, bxc + x + 0.08, 2.1, bz + 0.1, pale, 0.02);
  for (let k = 0; k < 10; k++) { const w = 0.48, x = bxc - 2.1 + k * w; b.add(quad(V(x, 2.36, bz + 1.0), V(x + w, 2.36, bz + 1.0), V(x + w, 2.82, bz + 0.02), V(x, 2.82, bz + 0.02), 1, 1), k % 2 ? pale : red); bevel(b, x, 2.2, bz + 0.97, x + w, 2.37, bz + 1.0, k % 2 ? pale : red, 0.01); }
  picture(R, "ceBakSign", 900, 220, (p) => board(p, 900, 220, ["FRESH BREAD"], "#8a4a2a", "#ffe6a8", 0.58), [bxc + 0.2, 3.18, bz + 0.06], 2.2, 0.54, 0, 0xf4f4f4);
  b.add(quad(V(bxc - 2.7, 3.5, bz + 0.45), V(bxc + 3.0, 3.5, bz + 0.45), V(bxc + 3.0, 5.2, bz - 2), V(bxc - 2.7, 5.2, bz - 2), 1, 1), col("ceBakRoof", "#c9674a")); bevel(b, bxc - 2.7, 3.42, bz + 0.36, bxc + 3.0, 3.52, bz + 0.5, pale, 0.02); bevel(b, bxc - 0.65, 0, bz + 0.02, bxc + 0.65, 0.07, bz + 0.55, base, 0.02);
  // the flower seller's stall: a green cart with buckets of flowers
  const fx0 = S.LADY_D[0] + 0.55, fz = S.LADY_D[2] - 0.55; bevel(b, fx0, 0.45, fz - 0.3, fx0 + 1.6, 0.56, fz + 0.35, col("ceCart", "#4a9a6a"), 0.02); for (const x of [0.3, 1.3]) { b.add(new THREE.TorusGeometry(0.26, 0.035, 8, 26).translate(fx0 + x, 0.28, fz + 0.38), col("ceCartW", "#8a5a34")); for (let k = 0; k < 3; k++) b.add(new THREE.BoxGeometry(0.5, 0.025, 0.025).rotateZ(k * 1.047).translate(fx0 + x, 0.28, fz + 0.38), col("ceCartW", "#8a5a34")); }
  for (let k = 0; k < 4; k++) { const x = fx0 + 0.2 + k * 0.4; b.add(lathe([[0, 0], [0.12, 0], [0.16, 0.26], [0, 0.26]], 14), col("ceBucket", "#b4c0cf"), T4(x, 0.56, fz)); for (let j = 0; j < 9; j++) { const a = j * 2.4, r = 0.05 + 0.1 * hh(j, k); b.add(new THREE.SphereGeometry(0.055, 8, 6).translate(x + r * Math.cos(a), 0.96 + 0.09 * hh(j, k + 3), fz + r * Math.sin(a)), col("ceFl" + k, ["#f25a7a", "#ffd24a", "#b070e0", "#ff8a4a"][k])); b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4).translate(x + r * 0.6 * Math.cos(a), 0.86, fz + r * 0.6 * Math.sin(a)), col("ceStem", "#3f8a4a")); } }
  // lamp posts (lit at night), a trough of flowers, loose stones
  for (const [x, z] of [[-3.0, -0.1], [2.9, -2.6], [6.6, -1.6], [13.2, -2.2]]) {
    if (x === -3.0) continue;
    b.add(new THREE.CylinderGeometry(0.035, 0.05, 2.7, 10).translate(x, 1.35, z), col("ceIron", "#34303e")); b.add(new THREE.CylinderGeometry(0.1, 0.13, 0.2, 10).translate(x, 0.1, z), col("ceIron", "#34303e"));
    const bulb = lantern(R, b, [x, 2.86, z], 1.4); night.push(glowSprite(R, [x, 2.86, z + 0.05], 1.9, [1.0, 0.72, 0.34]), flatGlow(R, [x, 0.02, z + 0.3], 4.6, 4.0, [0.4, 0.26, 0.1], 1)); void bulb;
  }
  night.push(...moonAt(R, S.MOON_S, 6));
  b.build(R);
  return { night, day };
};

// ---------------- MACRO, DIE: the giant coins ----------------
const stageRoom = (R: THREE.Object3D, b: Batch, X: number, key: string, a: string, r: string, glow: string, floor: string, yc: number, w = 8) => {
  picture(R, key + "Rays", 1024, 1024, (p) => rays(p, a, r, glow), [X, yc, -4.6], 13, 13, 0, 0xffffff);
  b.add(floorQ(X - w, X + w, -4.6, 6, key === "ceDie" ? -2.2 : 0, 1, 1), col(key + "Fl", floor));
};
const buildMacro = (R: THREE.Object3D) => {
  const b = new Batch(), X = GX;
  stageRoom(R, b, X + 0.8, "ceMac", "#3fa4e0", "#58b6ec", "rgba(190,236,255,0.75)", "#ffe2a0", 1.4);
  const plinth = sm("cePlinth", ashlarRelief("cePlinthP", ["#ffffff", "#f6f2ea", "#fffdf6"], { cols: 2, rows: 2 }), 1, 1);
  for (const c of [S.GPLAIN, S.GEDGE]) { b.add(lathe([[0, 0], [0.52, 0], [0.52, 0.1], [0.42, 0.16], [0.36, 0.26], [0.34, 0.6], [0.4, 0.66], [0.4, 0.74], [0, 0.74]], 30), plinth, T4(c[0], 0, c[2] - 0.05)); }
  // the cookie's own pedestal, like the coins'
  b.add(lathe([[0, 0], [0.46, 0], [0.46, 0.1], [0.37, 0.16], [0.31, 0.26], [0.29, 0.6], [0.35, 0.66], [0.35, 0.74], [0, 0.74]], 30), plinth, T4(S.TICKET[0], 0, S.TICKET[2] - 0.02));
  // big soft shapes far behind: an arch of stacked coins
  const gold = (j: number) => metal("ceGold" + (j % 2), null, j % 2 ? "#ffb92e" : "#ffd65a");
  for (let k = 0; k < 8; k++) { const x = X - 4.6 + k * 1.25, n = [5, 8, 3, 6, 9, 4, 7, 5][k]; for (let j = 0; j < n; j++) b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.13, 30).translate(x + 0.04 * Math.sin(j * 2.1 + k), 0.065 + j * 0.14, -2.7 - 0.5 * (k % 2)), gold(j + k)); }
  // loose gold coins on the floor in front (dresses the strip under the captions)
  [[-1.75, 0.95], [-1.15, 1.35], [0.2, 1.4], [0.0, 0.9], [1.6, 1.3], [2.2, 0.95], [2.95, 1.25], [-0.6, 1.9], [0.9, 1.9], [1.95, 1.85]].forEach(([x, z], j) => {
    const n = j % 4 === 1 ? 2 : 1; for (let k = 0; k < n; k++) b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.065, 30).translate(X + x + 0.03 * k, 0.033 + 0.068 * k, z), gold(j + k));
  });
  b.build(R);
};
/** a big spoked gear wheel facing the lens (the works behind the edging wheel) */
const gear = (r: number, c: string, key: string) => {
  const n = Math.round(r * 18), sh = new THREE.Shape();
  for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.88; if (i) sh.lineTo(Math.cos(a) * q, Math.sin(a) * q); else sh.moveTo(q, 0); } sh.closePath();
  for (let k = 0; k < 5; k++) { const a0 = k * 1.2566 + 0.16, a1 = (k + 1) * 1.2566 - 0.16, h = new THREE.Path(); h.absarc(0, 0, r * 0.7, a0, a1, false); h.absarc(0, 0, r * 0.3, a1 - 0.2, a0 + 0.2, true); h.closePath(); sh.holes.push(h); }
  const G = new THREE.Group(), b = new Batch(); b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 10 }), gloss(key, c, 50)); b.add(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.3, 20).rotateX(Math.PI / 2).translate(0, 0, 0.1), brass()); b.build(G); G.children.forEach((m) => { (m as THREE.Mesh).matrixAutoUpdate = true; }); return G;
};
type DieRig = { die: THREE.Group; gears: [THREE.Group, number][] };
const buildDie = (R: THREE.Object3D): DieRig => {
  const b = new Batch(), X = DX, C = S.DCOIN, Wd = S.DWHEEL;
  stageRoom(R, b, X, "ceDie", "#ffcf6a", "#ffdb86", "rgba(255,250,220,0.8)", "#8a5a3a", 1.2);
  for (let k = 0; k < 13; k++) b.add(new THREE.SphereGeometry(0.035, 12, 8).translate(X - 2.3 + k * 0.36, 0.2, 1.06), brass());
  const red = gloss("cePress", "#cf3f30"), dark = gloss("cePressD", "#3f4456", 40);
  bevel(b, X - 2.6, -2.2, -1.25, X + 2.4, 0.42, 1.05, red, 0.1); hullBox(R, X - 2.6, -2.2, -1.25, X + 2.4, 0.42, 1.05, 0.1, 0.02);
  // the housing's front: two inset panels with brass frames (this strip sits under the captions)
  for (const [x0, x1] of [[-2.1, -0.2], [-0.05, 1.85]]) { bevel(b, X + x0, -1.7, 1.02, X + x1, -0.02, 1.08, gloss("ceBrass", "#d9a83c", 70, "#fff0c0"), 0.03); bevel(b, X + x0 + 0.07, -1.63, 1.04, X + x1 - 0.07, -0.09, 1.1, gloss("cePanelD", "#b8332a"), 0.03); }
  b.add(new THREE.CylinderGeometry(0.6, 0.66, 0.18, 40).translate(C[0], 0.51, C[2]), dark); b.add(new THREE.CylinderGeometry(0.3, 0.34, 0.18, 30).translate(Wd[0], 0.5, Wd[2]), dark);
  // two smooth steel rollers behind hold the coin against the wheel
  for (const [x, z] of [[0.62, -0.78], [1.04, 0.02]]) { const L = Math.hypot(x, z), k = (S.DR + 0.17) / L; b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.44, 26).translate(C[0] + x * k, C[1], C[2] + z * k), gloss("ceRoller", "#8f9ab0", 80)); b.add(new THREE.SphereGeometry(0.07, 14, 10).translate(C[0] + x * k, C[1] + 0.24, C[2] + z * k), brass()); }
  for (const [x, z] of [[-2.05, 0.9], [1.35, 0.9]]) b.add(new THREE.SphereGeometry(0.06, 14, 10).scale(1, 0.6, 1).translate(X + x, 0.43, z), brass());
  b.build(R);
  const die = dieWheel(S.DWHEEL_R, 0.36); die.position.set(...Wd); R.add(die);
  const gears: [THREE.Group, number][] = [];
  for (const [x, y, r2, c, k, s] of [[-1.15, 2.35, 1.05, "#3f9ad0", "ceGearA", 1], [0.95, 2.75, 0.95, "#e0503a", "ceGearB", -1], [0.15, 4.25, 0.8, "#4ab08a", "ceGearC", 1], [2.35, 1.5, 0.7, "#3f9ad0", "ceGearA", 1]] as [number, number, number, string, string, number][]) { const g = gear(r2, c, k); g.position.set(X + x, y, -2.9); R.add(g); gears.push([g, (s * 1) / r2]); }
  return { die, gears };
};

// ---------------- MODERN ----------------
/** a real street of today: paving and a kerb under the kid, the road, two shops across it, the city in the haze */
const buildModern = (R: THREE.Object3D) => {
  const b = new Batch(), X = CX;
  picture(R, "ceCity", 1200, 1600, city, [X, 3.6, -13], 15, 20, 0, 0xffffff);
  b.add(floorQ(X - 8, X + 8, -1.15, 5, 0, 8, 3), sm("cePave", ashlarRelief("cePaveP", ["#e6dfd2", "#dad2c4", "#efe9dd"], { cols: 2, rows: 2 }), 1, 1));
  bevel(b, X - 8, -0.2, -1.36, X + 8, 0.02, -1.14, col("ceKerb", "#f4efe4"), 0.03);
  b.add(floorQ(X - 9, X + 9, -5.0, -1.3, -0.1, 4, 1), col("ceRoad", "#8d97ae")); for (let k = -5; k < 6; k++) bevel(b, X + k * 1.5 - 0.42, -0.1, -2.5, X + k * 1.5 + 0.42, -0.09, -2.36, col("ceDash", "#fbf6e6"), 0.004);
  bevel(b, X - 9, -0.2, -6.2, X + 9, 0.02, -5.0, col("ceKerb", "#f4efe4"), 0.03);
  picture(R, "ceShopA", 900, 1000, (p) => shop(p, "#ffd98a", "#f2c46a", "#c8423a", "HONEST WEIGHT", "bread"), [X - 1.55, 1.78, -6.0], 3.15, 3.5, 0, 0xffffff);
  picture(R, "ceShopB", 900, 1000, (p) => shop(p, "#a8dcc4", "#8cc8ae", "#2f7ac0", "COIN LAUNDRY", "wash"), [X + 1.68, 1.78, -6.0], 3.15, 3.5, 0, 0xffffff);
  // a lamp post and a young tree in a tub on the near pavement
  b.add(new THREE.CylinderGeometry(0.035, 0.05, 3.2, 10).translate(X + 0.72, 1.6, -1.0), col("ceIron", "#34303e")); b.add(new THREE.CylinderGeometry(0.09, 0.12, 0.2, 12).translate(X + 0.72, 0.1, -1.0), col("ceIron", "#34303e"));
  b.add(lathe([[0, 0], [0.2, 0], [0.25, 0.36], [0.2, 0.36], [0, 0.33]], 20), col("ceTub", "#e0704a"), T4(X - 1.2, 0, -0.95)); b.add(new THREE.CylinderGeometry(0.035, 0.045, 0.7, 8).translate(X - 1.2, 0.66, -0.95), col("ceTrunk", "#8a5a34"));
  for (const [x, y, r] of [[0, 1.25, 0.34], [-0.22, 1.08, 0.25], [0.22, 1.1, 0.25]]) b.add(new THREE.SphereGeometry(r, 18, 14).translate(X - 1.2 + x, y, -0.95), col("ceLeafT", "#62c46e"));
  b.build(R);
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private coins: CoinMesh[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private clouds: THREE.Mesh[] = []; private stars: THREE.InstancedMesh;
  private sets = new Map<string, THREE.Group>();
  private alley: AlleyRig; private bakery: BakeryRig; private mint: MintRig; private street: StreetRig; private die: DieRig;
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
    { const g = new THREE.CircleGeometry(1, 8), n = 260; this.stars = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.0, 1.1), fog: false }), n);
      const o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = hh(i, 21) * 6.283, el = 0.1 + 0.6 * hh(i, 22), d = 900; o.position.set(Math.cos(a) * Math.cos(el) * d, Math.sin(el) * d, Math.sin(a) * Math.cos(el) * d); o.lookAt(0, 0, 0); o.scale.setScalar(1.0 + 1.9 * hh(i, 23) ** 3); o.updateMatrix(); this.stars.setMatrixAt(i, o.matrix); }
      this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
    const set = <T>(k: string, f: (g: THREE.Group) => T): T => { const g = new THREE.Group(); this.sets.set(k, g); R.add(g); return f(g); };
    this.alley = set("ALLEY", buildAlley); this.bakery = set("BAKERY", buildBakery); this.mint = set("MINT", buildMint); this.street = set("STREET", buildStreet);
    set("MACRO", buildMacro); this.die = set("DIE", buildDie); set("MODERN", buildModern);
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
  private coin(i: number) { while (this.coins.length <= i) this.coins.push(new CoinMesh(this.root)); return this.coins[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s: ShotDef = SHOTS[id - 1], Lp = LIGHTS[s.light];
    const c = camAt(id, f), t = f / S.FPS;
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
    TONE.uLitCol.value.set(...Lp.lit); { const k = s.light === "day" && /ALLEY|STREET/.test(S.placeOf(id)) ? 0.76 : 1; TONE.uShadeCol.value.set(Lp.shade[0] * k, Lp.shade[1] * k, Lp.shade[2] * (k < 1 ? 0.84 : 1)); } // outdoors keeps real shadows; rooms stay bright TONE.uShadeLift.value.set(...Lp.lift);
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
    const nt = s.light === "night", fl = Lp.flat ?? [1, 1, 1];
    for (const m of this.clouds) { m.visible = !nt; m.lookAt(cam.position.x, m.position.y, cam.position.z); }
    this.stars.visible = nt; this.stars.position.copy(cam.position);
    for (const p of PICS) p.m.color.setRGB(p.base.r * fl[0], p.base.g * fl[1], p.base.b * fl[2]);
    // the lantern over the alley keeps the thief's face warm and bright against the blue (the hook must read at once)
    const lamp = nt && S.placeOf(id) === "ALLEY";
    CARD_K.uGain.value = lamp ? 0.86 : Lp.charGain ?? 1.03; CARD_K.uTintK.value = Lp.charTintK ?? 0.55;
    if (lamp) CHAR.uCharTint.value.set(1.0, 0.93, 0.9);
    const ck: V3 = lamp ? [0.82, 0.82, 0.9] : nt ? [0.5, 0.6, 0.95] : [1, 1, 1], cf: V3 = lamp ? [0.86, 0.8, 0.78] : nt ? [0.5, 0.58, 0.85] : [1, 1, 1];
    tintMetal(...ck); Fx.tint.setRGB(...cf);

    // ---- the moving parts of the current place ----
    const at = S.placeOf(id), fs = id === S.COVER_ID ? S.COVER_STAGE : f, dark = s.light === "night";
    for (const [k, g] of this.sets) g.visible = k === at;
    if (at === "ALLEY") {
      this.alley.heap.scale.setScalar(1.5 * S.heapK(id, fs));
      for (const g of this.alley.glows) g.visible = dark;
    } else if (at === "BAKERY") {
      const B = this.bakery, b = S.beamAt(fs);
      B.beam.rotation.z = -b; B.panL.position.set(...panAt(-1, fs)); B.panR.position.set(...panAt(1, fs));
      B.cover.position.y = S.BUN[1] + 0.11 + S.coverY(fs); B.cover.visible = id === 15 && fs > S.PULL - 12;
      const hk = S.heapK(id, fs); B.heap.visible = id === 15 && hk > 0.02; B.heap.scale.setScalar(Math.max(0.02, 1.6 * hk));
    } else if (at === "MINT") {
      const a = id === 6 ? S.crankAt(fs) : id === 8 ? 7 : 0;
      this.mint.wheel.rotation.z = -a; this.mint.die.rotation.y = -a; this.mint.fly.rotation.y = 0.5 + 0.5 * Math.sin(t * 0.9);
      this.mint.heap.visible = id === 6; this.mint.heap.scale.setScalar(0.8);
    } else if (at === "STREET") {
      for (const g of this.street.night) g.visible = dark;
    } else if (at === "DIE") {
      this.die.die.rotation.y = (-S.dieTurn(fs) * S.DR) / S.DWHEEL_R;
      for (const [g, k] of this.die.gears) g.rotation.z = 1.2 * k * S.dieTurn(fs);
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
    st.coins.forEach((c, i) => this.coin(i).set(c));
    for (let i = st.coins.length; i < this.coins.length; i++) this.coins[i].g.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
export type { V3 };
