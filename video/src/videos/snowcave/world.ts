// "Why He Dug Into the Snow to Stay Warm" as one three.js scene with five places, far apart on the map (story.ts lists
// them): the mountain ledge (the snowdrift with its cave mouth and vent, the gold dome tent, the thermometer stake, peaks and
// pines in the haze), inside the tent, inside the snow cave, the drift cut in half, and the snow-crystal macro.
// Only the place of the current shot is visible. Snow, fabric and rock use Look v2 painters with relief (shared/surface.ts);
// the hero props (the drift, the tent, the heater, the thermometer) are big, rounded, outlined and contrast with what is
// behind them (RETENTION.md 4f).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, quad } from "./build";
import { ctex, cloudHD } from "./paint";
import { snowRelief, quiltRelief, rugRelief, woodPanel, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { CARD_K } from "./cardshade";
import { Pen } from "./toon";
import { txt } from "./ftoon";
import * as S from "./story";
import { SHOTS, camAt, ShotDef, V3, TX, CVX, CUX, MAX } from "./story";

// ---------------- assets (everything is built here) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const glowTex = () => ctex("softGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** a dark hole dug into snow (draft 2: rough, broken edges, not a circle): deep navy inside, a ragged blue-white rim */
const holeTex = (seed: number) => ctex("scHole" + seed, 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  const ring = (k: number, j: number) => { const pts: [number, number][] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = 236 * k * (0.8 + 0.2 * Math.sin(3 * a + seed) * 0.6 + 0.2 * (Math.sin(i * 12.9898 + seed * 78.233 + j) * 43758.5453 % 1 + 1) % 1 * 0.9); pts.push([256 + r * Math.cos(a), 262 + r * 0.92 * Math.sin(a)]); } return pts; };
  const fill = (pts: [number, number][], c: string | CanvasGradient) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  fill(ring(1.0, 1), "#a9c0e2");
  const gr = g.createRadialGradient(256, 290, 10, 256, 262, 210); gr.addColorStop(0, "#0a1230"); gr.addColorStop(0.55, "#16234c"); gr.addColorStop(1, "#4a66a0");
  fill(ring(0.84, 2), gr);
  g.strokeStyle = "#241726"; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); ring(0.84, 2).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke();
  // broken crumbs of snow along the top lip and a few chips fallen in
  for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.1 + 0.8 * ((i * 0.618 + seed * 0.1) % 1)), r = 200 + 30 * ((i * 0.37) % 1); g.fillStyle = "#f4f8ff"; g.beginPath(); g.ellipse(256 + r * Math.cos(a), 262 + r * 0.92 * Math.sin(a), 14 + 10 * ((i * 0.53) % 1), 9 + 6 * ((i * 0.29) % 1), a, 0, 7); g.fill(); g.strokeStyle = "#241726"; g.lineWidth = 4; g.stroke(); }
  for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(200,220,245,0.85)"; g.beginPath(); g.ellipse(200 + 25 * i, 410 - 12 * (i % 2), 10, 6, 0, 0, 7); g.fill(); }
});
// ---------------- materials ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru: number, rv: number, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => surf(surfRep(s, ru, rv), extra));
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const SNOW = () => snowRelief("scSnow");
const SNOW_PLAIN = () => snowRelief("scSnowPlain", { prints: false });
const snowM = (key: string, ru: number, rv: number, prints = false, color?: string) => sm(key, prints ? SNOW() : SNOW_PLAIN(), ru, rv, color ? { color } : {});
const mats = new Map<string, THREE.Material>();
/** glossy painted metal / nylon through the world's two-tone shading */
const gloss = (key: string, c: string, shine = 60, spec = "#c8c8d0", map?: THREE.Texture) => { let m = mats.get(key); if (!m) { m = twoTone(new THREE.MeshPhongMaterial({ color: c, specular: spec, shininess: shine, map: map ?? null })); m.name = key; mats.set(key, m); } return m as THREE.MeshPhongMaterial; };

// ---------------- geometry helpers ----------------
/** a card-weight outline round a hero prop (RETENTION.md 4f): a slightly bigger back-faced shell in the ink colour */
const HULL = new THREE.MeshBasicMaterial({ color: "#2a1e2e", side: THREE.BackSide });
const hullOf = (parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Matrix4, grow: number) => {
  const g = geo.clone(); g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox!.getCenter(c);
  g.translate(-c.x, -c.y, -c.z); g.scale(1 + grow, 1 + grow, 1 + grow); g.translate(c.x, c.y, c.z);
  const o = new THREE.Mesh(g, HULL); o.applyMatrix4(m); o.layers.set(NOINK); parent.add(o); return o;
};
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  b.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const lathe = (pts: [number, number][], seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
const T4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
/** unlit pictures go dark with the night (world.update) */
const PICS: { m: THREE.MeshBasicMaterial; base: THREE.Color }[] = [];
const picture = (R: THREE.Object3D, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw = 0, tint = 0xe6e6e6, glow = false) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: tint, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); R.add(m);
  if (!glow) PICS.push({ m: m.material as THREE.MeshBasicMaterial, base: new THREE.Color(tint) });
  return m;
};
const glowSprite = (R: THREE.Object3D, at: V3, size: number, c: [number, number, number], op = 0.85) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(...c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(...at); s.scale.setScalar(size); s.layers.set(NOINK); R.add(s); return s;
};
const flatGlow = (R: THREE.Object3D, at: V3, w: number, h: number, c: [number, number, number], op = 1, upright = false) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(...c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  if (!upright) m.rotation.x = -Math.PI / 2; m.position.set(...at); m.layers.set(NOINK); R.add(m); return m;
};
/** half an ellipsoid on the ground (y >= 0), with a little lumpiness so it reads as piled snow */
const halfDome = (rx: number, ry: number, rz: number, lump = 0.03, seed = 1, seg = 64) => {
  const g = new THREE.SphereGeometry(1, seg, seg / 2, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + lump * (Math.sin(3 * a + seed) * 0.6 + Math.sin(7 * a + 2 * seed + y * 4) * 0.4) * Math.min(1, y * 3 + 0.2);
    p.setXYZ(i, x * rx * k, y * ry * (1 + lump * 0.5 * Math.sin(5 * a + seed)), z * rz * k);
  }
  g.computeVertexNormals(); return g;
};
const ellN = (e: { c: V3; rx: number; ry: number; rz: number }, p: V3) => new THREE.Vector3((p[0] - e.c[0]) / e.rx ** 2, p[1] / e.ry ** 2, (p[2] - e.c[2]) / e.rz ** 2).normalize();
/** a dark, rough-edged hole on a curved snow surface, with uneven lumps of snow piled round its lip */
const holeDecal = (R: THREE.Object3D, at: V3, n: THREE.Vector3, rx: number, ry: number, seed = 1) => {
  const G = new THREE.Group(), disc = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: holeTex(seed), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  disc.scale.set(rx, ry, 1); disc.layers.set(NOINK); disc.renderOrder = 2; G.add(disc);
  const lb = new Batch(), lm = snowM("scLip", 1, 1, false, "#f6f9ff");
  // draft 3: small, flattened, irregular crumbs sized to the hole, mostly along its top (a regular ring of big lumps read as a flower)
  const m0 = Math.min(rx, ry);
  for (let i = 0; i < 8; i++) { if (hh(i, seed + 5) < 0.25) continue; const a = Math.PI * (0.05 + 0.9 * ((i + 0.5 * hh(i, seed)) / 8)) * (i % 3 === 2 ? -0.5 : 1), r = 1.0 + 0.18 * hh(i, seed + 1), s2 = m0 * (0.14 + 0.16 * hh(i, seed + 2));
    lb.add(new THREE.DodecahedronGeometry(1, 1).scale(s2 * 1.6, s2 * 0.9, s2 * 0.45), lm, new THREE.Matrix4().makeRotationZ(a + hh(i, seed + 3)).setPosition(rx * r * Math.cos(a), ry * r * Math.sin(a), 0.01)); }
  lb.build(G); G.children.forEach((c) => { if (c !== disc) { (c as THREE.Mesh).scale.set(1, 1, 1); } });
  G.position.set(...at); G.lookAt(at[0] + n.x, at[1] + n.y, at[2] + n.z); G.position.addScaledVector(n, 0.012); R.add(G);
  return G;
};
/** a snowy pine: stacked dark-green cones, each with a white cap, on a short trunk */
const pine = (b: Batch, x: number, y: number, z: number, h: number, seed: number) => {
  const green = col("scPine" + (seed % 3), ["#2f6a4a", "#2a5e48", "#36724f"][seed % 3]), trunk = col("scTrunk", "#5a3b2a");
  b.add(new THREE.CylinderGeometry((0.08 * h) / 4, (0.12 * h) / 4, h * 0.25, 8).translate(x, y + h * 0.12, z), trunk);
  for (let k = 0; k < 4; k++) {
    const r = (0.42 - 0.08 * k) * h * 0.55, ch = h * 0.34, cy = y + h * 0.22 + k * h * 0.19;
    b.add(new THREE.ConeGeometry(r, ch, 11), green, new THREE.Matrix4().makeRotationY(hh(seed, k) * 6.28).setPosition(x, cy + ch / 2, z));
    b.add(new THREE.ConeGeometry(r * 0.82, ch * 0.42, 11), col("scCap", "#f4f8fd"), new THREE.Matrix4().makeRotationY(hh(seed, k + 9) * 6.28).setPosition(x, cy + ch * 0.86, z));
  }
};
/** a boulder with a snow cap */
const rock = (b: Batch, x: number, z: number, s: number, seed: number) => {
  const g = new THREE.DodecahedronGeometry(s, 0); g.scale(1.3, 0.8, 1);
  b.add(g, col("scRock", "#6a7088"), new THREE.Matrix4().makeRotationY(hh(seed, 1) * 6).setPosition(x, s * 0.45, z));
  b.add(new THREE.SphereGeometry(s * 0.95, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2.6).scale(1.25, 0.5, 1.0), col("scCap", "#f4f8fd"), T4(x, s * 0.72, z));
};
/** a mountain: a faceted cone of blue rock under a big snow cap */
const peak = (b: Batch, x: number, z: number, r: number, h: number, seed: number) => {
  const rk = new THREE.ConeGeometry(r, h, 7, 1); rk.rotateY(hh(seed, 2) * 6);
  b.add(rk, col("scPeak" + (seed % 2), seed % 2 ? "#7c8bb0" : "#6f7fa6"), T4(x, h / 2 - 2, z));
  const cap = new THREE.ConeGeometry(r * 0.52, h * 0.52, 7, 1); cap.rotateY(hh(seed, 2) * 6);
  b.add(cap, col("scPeakSnow", "#f6f9ff"), T4(x, h - h * 0.26 - 2 + 0.05, z));
};
/** a ski pole: grip, strap, a dark shaft, the basket near the tip; built along +y from the tip (0) to the grip (len) */
const skiPole = (len = 1.25) => {
  const G = new THREE.Group(), b = new Batch(), sh = gloss("scPoleShaft", "#2e3448", 70);
  b.add(new THREE.CylinderGeometry(0.012, 0.009, len - 0.05, 8).translate(0, (len - 0.05) / 2 + 0.03, 0), sh);
  b.add(new THREE.ConeGeometry(0.01, 0.04, 6).rotateX(Math.PI).translate(0, 0.015, 0), col("scPoleTip", "#c8ccd8"));
  b.add(new THREE.TorusGeometry(0.06, 0.01, 6, 18).rotateX(Math.PI / 2).translate(0, 0.1, 0), col("scBasket", "#e8322e"));
  b.add(new THREE.CylinderGeometry(0.022, 0.02, 0.16, 10).translate(0, len - 0.06, 0), gloss("scGrip", "#e8322e", 40));
  b.build(G); G.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
  return G;
};
/** place a pole so that its tip is at a and it points to b */
const aimPole = (G: THREE.Object3D, a: V3, b: V3) => {
  G.position.set(...a); G.quaternion.setFromUnitVectors(V(0, 1, 0), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
};

// ---------------- RIDGE ----------------
type RidgeRig = { tent: THREE.Group; gold: THREE.MeshPhongMaterial; mouth: THREE.Group; vent: THREE.Group; pole: THREE.Group; pile: THREE.Group; night: THREE.Object3D[]; doorGlow: THREE.Object3D; ventGlow: THREE.Object3D; summer: THREE.Object3D[]; lantern: THREE.Object3D[] };
const buildRidge = (R: THREE.Object3D): RidgeRig => {
  const b = new Batch(), far = new Batch();
  b.add(floorQ(-70, 70, -80, 40, 0, 140 / 4, 120 / 4), snowM("scGround", 1, 1, true));
  // far peaks in the haze, a near ridge line of snow, pines in the middle distance
  [[-70, -150, 46, 70], [-20, -175, 60, 92], [35, -160, 50, 78], [85, -190, 62, 96], [-115, -185, 52, 80], [140, -170, 48, 66]].forEach(([x, z, r, h], i) => peak(far, x, z, r, h, i));
  for (let i = 0; i < 8; i++) far.add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(14 + 8 * hh(i, 3), 3 + 3 * hh(i, 4), 8), snowM("scRidge", 3, 1), T4(-60 + i * 17, 0, -48 - 8 * hh(i, 5)));
  { const fg2 = new THREE.Group(); far.build(fg2, false); fg2.traverse((o) => { (o as THREE.Mesh).receiveShadow = false; }); R.add(fg2); }
  // low snow drifts near the lens: they dress the bottom of the frame on the ledge
  for (const [x, z, w2, h2] of [[-1.8, 1.7, 0.7, 0.22], [-0.2, 2.3, 0.5, 0.16], [1.1, 1.9, 0.6, 0.2], [3.3, 1.6, 0.8, 0.26], [4.4, 0.4, 0.6, 0.22]]) b.add(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(w2, h2, w2 * 0.7), snowM("scFore", 1, 1, false, "#f2f6fd"), T4(x, 0, z));
  [[-6.5, -9, 4.6], [-9, -13, 5.8], [-3.5, -16, 5.2], [5.5, -11, 5.0], [8.5, -15, 6.4], [12, -9.5, 4.4], [-13, -8, 5.4], [16, -13, 5.8], [-17, -17, 6], [21, -18, 5.6], [-4.8, -5.8, 3.2], [6.8, -6.5, 3.6]].forEach(([x, z, h], i) => pine(b, x, 0, z, h, i));
  rock(b, -4.2, -2.6, 0.7, 1); rock(b, 4.6, -3.2, 0.9, 2); rock(b, -5.6, 0.8, 0.5, 3); rock(b, 5.2, 0.6, 0.45, 4);
  // ---- the snowdrift (hero prop): a big rounded mound, blue-white, outlined ----
  const D = S.DRIFT, dg = halfDome(D.rx, D.ry, D.rz, 0.035, 3), dm = new THREE.Matrix4().makeTranslation(...D.c);
  b.add(dg, snowM("scDrift", 3, 2, false, "#f4f8ff"), dm); hullOf(R, dg, dm, 0.012);
  // snow lumps along its foot and round the camp
  for (let i = 0; i < 9; i++) { const a = -0.2 + i * 0.42, x = D.c[0] + D.rx * 1.02 * Math.cos(a), z = D.c[2] + D.rz * 1.02 * Math.sin(a); b.add(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.38 + 0.2 * hh(i, 1), 0.18 + 0.1 * hh(i, 2), 0.3), snowM("scLump", 1, 1), T4(x, 0, z)); }
  const mouth = holeDecal(R, S.MOUTH, ellN(D, S.MOUTH), 0.44, 0.4, 3);
  const vent = holeDecal(R, S.HOLE, ellN(D, S.HOLE), 0.08, 0.075, 7);
  // snow chunks dug out and dropped at the mouth's foot
  for (let i = 0; i < 7; i++) b.add(new THREE.DodecahedronGeometry(0.07 + 0.06 * hh(i, 31), 1).scale(1.3, 0.8, 1), snowM("scChunk", 1, 1, false, "#f2f6fd"), T4(S.MOUTH[0] - 0.35 + 0.12 * i + 0.05 * hh(i, 32), 0.04, S.MOUTH[2] + 0.25 + 0.25 * hh(i, 33)));
  const pile = new THREE.Group(), pg = halfDome(0.55, 0.32, 0.45, 0.12, 7, 32); pile.add(new THREE.Mesh(pg, snowM("scPile", 1, 1, false, "#f8fbff"))); pile.position.set(...S.PILE); R.add(pile);
  // ---- the gold dome tent (hero prop): glossy panels with seams, black poles over it, the porch with the door ----
  const T = S.TENT, tent = new THREE.Group(); tent.position.set(...T.c); R.add(tent);
  const seams = ctex("scTentSeams", 1024, 512, (g) => {
    g.fillStyle = "#ffc93a"; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 8; i++) { const x = i * 128; const gr = g.createLinearGradient(x, 0, x + 128, 0); gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(0.5, "rgba(255,240,180,0)"); gr.addColorStop(1, "rgba(150,90,0,0.18)"); g.fillStyle = gr; g.fillRect(x, 0, 128, 512); g.fillStyle = "#b27a12"; g.fillRect(x - 3, 0, 6, 512); }
    g.fillStyle = "#b27a12"; g.fillRect(0, 300, 1024, 6); g.fillStyle = "#3a2a5a"; g.fillRect(0, 470, 1024, 42);
  });
  const gold = gloss("scGold", "#ffffff", 90, "#fff2c0", seams);
  const tb = new Batch(), dome = halfDome(T.rx, T.ry, T.rz, 0.012, 5);
  tb.add(dome, gold); hullOf(tent, dome, new THREE.Matrix4(), 0.014);
  const arch = new THREE.Shape(), pw = (S.PORCH.x1 - S.PORCH.x0) / 2, ps = S.PORCH.h - pw;
  arch.moveTo(-pw, 0); arch.lineTo(-pw, ps); arch.absarc(0, ps, pw, Math.PI, 0, true); arch.lineTo(pw, 0); arch.closePath();
  const porch = new THREE.ExtrudeGeometry(arch, { depth: S.PORCH.z1 - S.PORCH.z0, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, S.PORCH.z0 - T.c[2]);
  tb.add(porch, gloss("scGoldP", "#ffc93a", 90, "#fff2c0")); hullOf(tent, porch, new THREE.Matrix4(), 0.02);
  const poleM = gloss("scPoles", "#2e2a36", 60);
  for (const a of [Math.PI / 4, -Math.PI / 4]) {
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 32; i++) { const t = Math.PI * (i / 32), r = 1.02; pts.push(V(Math.cos(t) * T.rx * r * Math.cos(a), Math.sin(t) * T.ry * r, Math.cos(t) * T.rz * r * Math.sin(a))); }
    tb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.022, 8), poleM);
  }
  { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 20; i++) { const t = Math.PI * (i / 20); pts.push(V(Math.cos(t) * (pw + 0.01), ps + Math.sin(t) * (pw + 0.01), S.PORCH.z1 - T.c[2] + 0.035)); } tb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.02, 8), poleM); }
  // guy lines to stakes, a skirt of snow round the base
  for (const [sx, sz] of [[-1, -0.4], [1, -0.4], [-0.8, 0.9], [0.8, 0.9]]) {
    const a = V(sx * T.rx * 0.78, T.ry * 0.62, sz * T.rz * 0.6), e = V(sx * (T.rx + 0.7), 0.02, sz * (T.rz + 0.5)), d = e.clone().sub(a);
    tb.add(new THREE.CylinderGeometry(0.005, 0.005, d.length(), 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())).translate((a.x + e.x) / 2, (a.y + e.y) / 2, (a.z + e.z) / 2), col("scGuy", "#e8322e"));
    tb.add(new THREE.ConeGeometry(0.02, 0.12, 6).rotateX(Math.PI).translate(e.x, 0.04, e.z), col("scStake", "#c8ccd8"));
  }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; if (Math.sin(a) > 0.75) continue; tb.add(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.32, 0.12 + 0.06 * hh(i, 4), 0.26), snowM("scLump", 1, 1), T4(Math.cos(a) * T.rx, 0, Math.sin(a) * T.rz)); }
  tb.build(tent);
  tent.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
  // the RATED FOR EVEREST patch sewn on the dome's front-left
  { const x = -0.78, y = 0.7, z = T.rz * Math.sqrt(Math.max(0, 1 - (x / T.rx) ** 2 - (y / T.ry) ** 2)), n = V(x / T.rx ** 2, y / T.ry ** 2, z / T.rz ** 2).normalize();
    const m = picture(tent, "scEverest", 600, 360, (pp) => { pp.ol = 10; pp.poly([[20, 20], [580, 20], [580, 340], [20, 340]], "#c8323a", 12); pp.poly([[50, 270], [170, 110], [230, 190], [300, 70], [420, 270]], "#ffffff", 8); pp.poly([[260, 130], [300, 70], [340, 130], [320, 140], [300, 120], [280, 142]], "#c8e4ff", 0); txt(pp, "RATED FOR", 430, 130, 58, "#ffffff", { maxW: 270 }); txt(pp, "EVEREST", 300, 300, 74, "#ffe066", { maxW: 520 }); }, [x + n.x * 0.015, y + n.y * 0.015, z + n.z * 0.015], 0.66, 0.4);
    m.quaternion.setFromUnitVectors(V(0, 0, 1), n); }
  // ---- the thermometer on its stake (the face is a live card, cast.ts) ----
  const Th = S.THERMO, wood = sm("scStakeW", woodPanel("scStakeWP", "#a8703c", { panels: 1 }), 1, 1);
  bevel(b, Th[0] - 0.035, 0, Th[2] - 0.035, Th[0] + 0.035, 1.5, Th[2] + 0.035, wood, 0.01);
  b.add(new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1), col("scCap", "#f4f8fd"), T4(Th[0], 1.5, Th[2]));
  { const g = new RoundedBoxGeometry(0.27, 0.65, 0.04, 3, 0.04), m = T4(S.THERMO_F[0], S.THERMO_F[1], S.THERMO_F[2] - 0.03); b.add(g, col("scThermoB", "#2f5fc0"), m); hullOf(R, g, m, 0.04); }
  // ---- camp gear: the guide's red pack and skis by the drift, the rich man's gold suitcase by the tent ----
  bevel(b, -3.15, 0, -0.1, -2.6, 0.62, 0.22, gloss("scPack", "#d8402a", 20), 0.08); bevel(b, -3.08, 0.5, -0.12, -2.67, 0.72, 0.2, gloss("scPackL", "#b83420", 20), 0.06);
  for (const [dx, a] of [[0, 0.08], [0.16, -0.06]]) b.add(new RoundedBoxGeometry(0.09, 1.7, 0.03, 2, 0.015), gloss("scSki", dx ? "#2f8ad8" : "#2f8ad8", 70), new THREE.Matrix4().makeRotationZ(a).setPosition(-3.55 + dx, 0.78, -0.55));
  bevel(b, 3.35, 0, -0.35, 3.9, 0.42, -0.1, gloss("scCase", "#ffd24a", 90, "#fff2c0"), 0.04); bevel(b, 3.53, 0.42, -0.24, 3.72, 0.48, -0.2, col("scCaseH", "#3a2a5a"), 0.01);
  // a camp lantern on a stake beside the porch
  const LS: V3 = [S.PORCH.x0 - 0.28, 0, S.PORCH.z1 + 0.05];
  b.add(new THREE.CylinderGeometry(0.015, 0.015, 1.3, 6).translate(LS[0], 0.65, LS[2]), col("scIronS", "#2e2a36"));
  b.add(new THREE.TorusGeometry(0.09, 0.008, 6, 16, Math.PI).translate(LS[0] + 0.09, 1.3, LS[2]), col("scIronS", "#2e2a36"));
  b.add(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 10).translate(LS[0] + 0.18, 1.17, LS[2]), col("scIronS", "#2e2a36"));
  b.add(new THREE.ConeGeometry(0.09, 0.07, 10).translate(LS[0] + 0.18, 1.04 + 0.2, LS[2]), col("scIronS", "#2e2a36"));
  b.build(R);
  // ---- moving / per-shot parts ----
  const pole = skiPole(); R.add(pole);
  const lbulb = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.7) })); lbulb.position.set(LS[0] + 0.18, 1.1, LS[2]); lbulb.layers.set(NOINK); R.add(lbulb);
  const lantern = [lbulb, glowSprite(R, [LS[0] + 0.18, 1.1, LS[2] + 0.05], 1.2, [1.0, 0.68, 0.3], 0.75), flatGlow(R, [LS[0] + 0.2, 0.015, LS[2] + 0.4], 2.2, 1.8, [0.5, 0.3, 0.1], 0.9)];
  const night: THREE.Object3D[] = [], doorGlow = flatGlow(R, [T.c[0], 0.02, S.PORCH.z1 + 0.7], 2.6, 1.8, [0.7, 0.42, 0.14], 1);
  night.push(doorGlow, glowSprite(R, [T.c[0], 0.6, T.c[2] + 0.2], 3.4, [0.7, 0.42, 0.14], 0.5));
  const ventGlow = glowSprite(R, [S.HOLE[0], S.HOLE[1] + 0.15, S.HOLE[2]], 0.9, [0.6, 0.45, 0.25], 0.55);
  // next winter: the guide's camp chair
  const summer: THREE.Object3D[] = [];
  { const cb = new Batch(), C = S.CHAIR, fr = gloss("scChairF", "#3a3a4a", 40), cl = col("scChairC", "#2f8ad8");
    for (const [x, z] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) cb.add(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6).translate(C[0] + x, 0.25, C[2] + z), fr);
    bevel(cb, C[0] - 0.27, 0.42, C[2] - 0.22, C[0] + 0.27, 0.46, C[2] + 0.22, cl, 0.02); bevel(cb, C[0] - 0.27, 0.45, C[2] - 0.26, C[0] + 0.27, 0.95, C[2] - 0.22, cl, 0.02);
    const g = new THREE.Group(); cb.build(g); R.add(g); summer.push(g); }
  return { tent, gold, mouth, vent, pole, pile, night, doorGlow, ventGlow, summer, lantern };
};

// ---------------- TENT (inside) ----------------
type TentRig = { grill: THREE.MeshBasicMaterial; heatGlow: THREE.Object3D[]; frost: THREE.MeshBasicMaterial; lamp: THREE.Object3D[] };
const buildTentIn = (R: THREE.Object3D): TentRig => {
  const b = new Batch(), D = S.DOME_T;
  // the floor: a plain plush carpet in deep purple with one gold border ring (draft 2: the striped rug was noise)
  const carpet = ctex("scCarpet", 1024, 1024, (g) => { g.fillStyle = "#5a3a9a"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(hh(i, 51) * 1024, hh(i, 52) * 1024, 3, 3); } g.strokeStyle = "#ffc93a"; g.lineWidth = 34; g.beginPath(); g.arc(512, 512, 430, 0, 7); g.stroke(); g.strokeStyle = "#b88a1a"; g.lineWidth = 8; g.beginPath(); g.arc(512, 512, 395, 0, 7); g.stroke(); });
  b.add(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2).scale(D.rx, 1, D.rz).translate(D.c[0], 0, D.c[2]), lam("scCarpetM", () => ({ map: carpet })));
  const inner = halfDome(D.rx, D.ry, D.rz, 0, 1, 48); inner.translate(...D.c);
  const fab = surfRep(quiltRelief("scQuiltT", ["#ffcf4a", "#f6c23a", "#ffd866", "#efba30"], { n: 6 }), 6, 2);
  const wall = new THREE.Mesh(inner, twoTone(new THREE.MeshLambertMaterial({ ...surf(fab), side: THREE.BackSide }))); wall.receiveShadow = true; R.add(wall);
  // frost on the walls (L8): a slightly smaller shell of white crystals that fades in
  const frostT = ctex("scFrostT", 1024, 512, (g) => { g.clearRect(0, 0, 1024, 512); for (let i = 0; i < 900; i++) { const x = hh(i, 1) * 1024, y = hh(i, 2) * 512, r = 3 + 12 * hh(i, 3) ** 2; g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3 + hh(i, 4); g.beginPath(); g.moveTo(x - r * Math.cos(a), y - r * Math.sin(a)); g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); g.stroke(); } } });
  frostT.wrapS = frostT.wrapT = THREE.RepeatWrapping; frostT.repeat.set(3, 1);
  const frost = new THREE.MeshBasicMaterial({ map: frostT, transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide });
  { const fg = halfDome(D.rx * 0.985, D.ry * 0.985, D.rz * 0.985, 0, 1, 48); fg.translate(...D.c); const fm = new THREE.Mesh(fg, frost); fm.layers.set(NOINK); fm.renderOrder = 2; R.add(fm); }
  // the sleeping bag round his legs (draft 2: a real quilted bag, not a capsule): a flat rounded body with sewn channels,
  // the open top folded back at his waist, a gold pillow behind him
  const Rt = S.RICH_T, quilt = ctex("scBagQ", 512, 1024, (g) => { g.fillStyle = "#7a4ac8"; g.fillRect(0, 0, 512, 1024); for (let y = 0; y < 1024; y += 128) { const gr = g.createLinearGradient(0, y, 0, y + 128); gr.addColorStop(0, "rgba(255,255,255,0.16)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(40,10,80,0.28)"); g.fillStyle = gr; g.fillRect(0, y, 512, 128); g.fillStyle = "#4a2a8a"; g.fillRect(0, y + 124, 512, 6); } g.fillStyle = "#ffc93a"; g.fillRect(440, 0, 14, 1024); });
  { const bg = new RoundedBoxGeometry(0.78, 0.26, 1.25, 4, 0.12), m = T4(Rt[0], 0.13, Rt[2] + 0.5); b.add(bg, twoTone(new THREE.MeshPhongMaterial({ map: quilt, specular: "#e8dcff", shininess: 60 })), m); hullOf(R, bg, m, 0.02); }
  bevel(b, Rt[0] - 0.4, 0.2, Rt[2] - 0.02, Rt[0] + 0.4, 0.34, Rt[2] + 0.18, gloss("scBagH", "#9a6ae0", 60, "#f0e8ff"), 0.06);
  b.add(new THREE.SphereGeometry(0.3, 18, 12).scale(1.4, 0.7, 0.5).translate(Rt[0] - 0.05, 0.3, Rt[2] - 0.42), gloss("scPillow", "#ffd24a", 60, "#fff2c0"));
  bevel(b, D.c[0] - 1.35, 0, D.c[2] - 0.9, D.c[0] - 0.75, 0.46, D.c[2] - 0.55, gloss("scCase", "#ffd24a", 90, "#fff2c0"), 0.04);
  // ---- the fancy heater (hero prop): a gold dome on feet, a round grill that glows, a big red button ----
  const H = S.HEATER, hb = new Batch(), gm = gloss("scHeater", "#ffcf3a", 100, "#fff6d0");
  const body = lathe([[0, 0.06], [0.24, 0.06], [0.27, 0.12], [0.27, 0.4], [0.22, 0.55], [0.12, 0.6], [0, 0.61]], 28);
  hb.add(body, gm, T4(...H)); hullOf(R, body, T4(...H), 0.03);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; hb.add(new THREE.CylinderGeometry(0.025, 0.035, 0.07, 8).translate(H[0] + 0.2 * Math.cos(a), 0.035, H[2] + 0.2 * Math.sin(a)), col("scHeatFoot", "#3a2a5a")); }
  hb.add(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 14).rotateX(Math.PI / 2).translate(...S.BUTTON), col("scButton", "#e8322e"));
  hb.build(R);
  const grill = new THREE.MeshBasicMaterial({ color: new THREE.Color("#3a2a2a") });
  { const gr = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), grill); gr.position.set(H[0], 0.3, H[2] + 0.272); gr.layers.set(NOINK); R.add(gr);
    const bars = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.015, 6, 32), gm); bars.position.copy(gr.position); bars.position.z += 0.005; R.add(bars);
    for (let k = -2; k <= 2; k++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.32 * Math.sqrt(1 - (k / 3) ** 2), 0.012), gloss("scChrome", "#d8dce8", 110, "#ffffff")); bar.position.set(H[0] + k * 0.06, 0.3, H[2] + 0.28); R.add(bar); }
    // the coils behind the bars glow with the grill
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.05 + 0.04 * k, 0.008, 6, 28), grill); c.position.set(H[0], 0.3, H[2] + 0.276); c.layers.set(NOINK); R.add(c); } }
  const heatGlow = [glowSprite(R, [H[0], 0.3, H[2] + 0.35], 0.9, [1.0, 0.45, 0.12], 0.8), flatGlow(R, [H[0] - 0.2, 0.012, H[2] + 0.4], 1.6, 1.3, [0.6, 0.28, 0.08], 1)];
  // the lantern hanging from the apex
  const L: V3 = [D.c[0] - 0.1, D.ry - 0.32, D.c[2] - 0.2];
  b.add(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 4).translate(L[0], L[1] + 0.2, L[2]), col("scCord", "#3a2a5a"));
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.025, 10).translate(L[0], L[1] + 0.08, L[2]), col("scLanternT", "#3a2a5a"));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.9) })); bulb.position.set(...L); bulb.layers.set(NOINK); R.add(bulb);
  const lamp = [bulb, glowSprite(R, L, 1.2, [1.0, 0.8, 0.45], 0.7)];
  // a string of warm fairy lights looping round the dome
  for (let i = 0; i < 40; i++) { const a = Math.PI * (0.15 + 0.7 * (i / 39)) + Math.PI, sag = 0.08 * Math.abs(Math.sin(i * 0.9)), yy = 1.15 - sag, k = Math.sqrt(Math.max(0, 1 - (yy / D.ry) ** 2)) * 0.97;
    const x = D.c[0] + D.rx * k * Math.cos(a), z = D.c[2] + D.rz * k * Math.sin(a), m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(...(i % 3 ? [2.0, 1.4, 0.6] : [2.0, 0.8, 0.6])) }));
    m.position.set(x, yy, z); m.layers.set(NOINK); R.add(m); lamp.push(m); }
  b.build(R);
  return { grill, heatGlow, frost, lamp };
};

// ---------------- CAVE (inside) ----------------
type CaveRig = { flame: THREE.Object3D[] };
const buildCave = (R: THREE.Object3D): CaveRig => {
  const b = new Batch(), D = S.DOME_C, P = S.PIT;
  // the floor: packed snow with the round tunnel pit at front-left
  const fl = new THREE.Shape(); fl.moveTo(D.c[0] - D.rx - 0.2, -(D.c[2] + D.rz + 0.3)); fl.lineTo(D.c[0] + D.rx + 0.2, -(D.c[2] + D.rz + 0.3)); fl.lineTo(D.c[0] + D.rx + 0.2, -(D.c[2] - D.rz - 0.3)); fl.lineTo(D.c[0] - D.rx - 0.2, -(D.c[2] - D.rz - 0.3)); fl.closePath();
  const h = new THREE.Path(); for (let i = 0; i <= 22; i++) { const a = -(i / 22) * Math.PI * 2, r = P.r * (0.9 + 0.12 * hh(i % 22, 41)); const x = P.c[0] + r * Math.cos(a), y = -P.c[2] + r * 0.9 * Math.sin(a); if (i) h.lineTo(x, y); else h.moveTo(x, y); } fl.holes.push(h);
  const fg = new THREE.ShapeGeometry(fl, 40); fg.rotateX(-Math.PI / 2);
  { const uv = fg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.6, uv.getY(i) / 1.6); }
  b.add(fg, snowM("scCaveFloor", 1, 1, true, "#e8f0fb"));
  // the pit: a dark shaft going down, the lip ring
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(P.r, P.r * 0.9, 1.7, 30, 1, true), new THREE.MeshLambertMaterial({ color: "#3a4f86", side: THREE.BackSide })); pit.scale.z = 0.9; pit.position.set(P.c[0], -0.85, P.c[2]); R.add(pit);
  { const bot = new THREE.Mesh(new THREE.CircleGeometry(P.r, 30), new THREE.MeshBasicMaterial({ color: "#0c1430" })); bot.rotation.x = -Math.PI / 2; bot.position.set(P.c[0], -1.6, P.c[2]); bot.layers.set(NOINK); R.add(bot);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(P.r * 0.99, P.r * 0.9, 1.6, 30, 1, true), new THREE.MeshBasicMaterial({ map: ctex("scPitShade", 32, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(10,16,40,0)"); gr.addColorStop(1, "rgba(10,16,40,0.95)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 256); }), transparent: true, depthWrite: false, side: THREE.BackSide }));
    sh.scale.z = 0.9; sh.position.set(P.c[0], -0.81, P.c[2]); sh.layers.set(NOINK); R.add(sh); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2 * hh(i, 43), r = P.r * (1.06 + 0.1 * hh(i, 44)), s2 = 0.07 + 0.06 * hh(i, 45); b.add(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(s2 * 1.6, s2 * 0.9, s2 * 1.2), snowM("scLip", 1, 1, false, "#f6f9ff"), T4(P.c[0] + r * Math.cos(a), 0, P.c[2] + r * 0.9 * Math.sin(a))); }
  // the dome: carved snow, blue-white, with shovel scoops
  const dg = halfDome(D.rx, D.ry, D.rz, 0.025, 4, 56); dg.translate(...D.c);
  const scoops = ctex("scScoops", 1024, 512, (g) => { g.fillStyle = "#eef4fc"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 160; i++) { const x = hh(i, 1) * 1024, y = hh(i, 2) * 512, w = 50 + 60 * hh(i, 3); const gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, "rgba(160,185,225,0.32)"); gr.addColorStop(0.7, "rgba(190,210,240,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - w, y - w, 2 * w, 2 * w); g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 3; g.beginPath(); g.arc(x, y + w * 0.3, w * 0.8, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } });
  scoops.wrapS = scoops.wrapT = THREE.RepeatWrapping; scoops.repeat.set(3, 1.5);
  const wall = new THREE.Mesh(dg, twoTone(new THREE.MeshLambertMaterial({ map: scoops, side: THREE.BackSide }))); wall.receiveShadow = true; R.add(wall);
  // the bench: a raised snow block, an orange foam pad, his red sleeping bag rolled up at the back
  const Bn = S.BENCH;
  bevel(b, Bn.x0, 0, Bn.z0, Bn.x1, Bn.top, Bn.z1, snowM("scBenchC", 1, 1, false, "#d6e4f6"), 0.08);
  { const g = new RoundedBoxGeometry(Bn.x1 - Bn.x0, Bn.top, Bn.z1 - Bn.z0, 3, 0.08), m = T4((Bn.x0 + Bn.x1) / 2, Bn.top / 2, (Bn.z0 + Bn.z1) / 2); hullOf(R, g, m, 0.012); }
  // a plaid wool blanket thrown over the bench's left end
  { const plaid = ctex("scPlaid", 256, 256, (g) => { g.fillStyle = "#2f6a4a"; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(232,64,44,0.75)"; g.fillRect(k * 64 + 20, 0, 18, 256); g.fillRect(0, k * 64 + 20, 256, 18); g.fillStyle = "rgba(255,220,120,0.6)"; g.fillRect(k * 64 + 50, 0, 4, 256); g.fillRect(0, k * 64 + 50, 256, 4); } });
    bevel(b, Bn.x0 + 0.05, Bn.top + 0.01, Bn.z0 + 0.4, Bn.x0 + 0.75, Bn.top + 0.07, Bn.z1 + 0.03, lam("scPlaidM", () => ({ map: plaid })), 0.03);
    bevel(b, Bn.x0 + 0.05, 0.05, Bn.z1 + 0.0, Bn.x0 + 0.75, Bn.top + 0.07, Bn.z1 + 0.05, lam("scPlaidM", () => ({ map: plaid })), 0.02); }
  // icicles hanging from the roof round the vent and along the walls
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, rr = i < 8 ? 0.25 + 0.15 * hh(i, 61) : 0.55 + 0.25 * hh(i, 62), x = (i < 8 ? S.VENT[0] : D.c[0]) + D.rx * rr * Math.cos(a) * (i < 8 ? 0.4 : 1), z = (i < 8 ? S.VENT[2] : D.c[2]) + D.rz * rr * Math.sin(a) * (i < 8 ? 0.3 : 1);
    const y = D.ry * Math.sqrt(Math.max(0.02, 1 - ((x - D.c[0]) / D.rx) ** 2 - ((z - D.c[2]) / D.rz) ** 2)) - 0.02, L = 0.08 + 0.16 * hh(i, 63);
    b.add(new THREE.ConeGeometry(0.018 + 0.012 * hh(i, 64), L, 6).rotateX(Math.PI).translate(x, y - L / 2, z), lam("scIcicle", () => ({ color: "#cfe9ff" })));
  }
  // a carved ledge in the back wall with a tin mug, a little book and a coil of rope
  bevel(b, CVX - 0.9, 0.95, D.c[2] - D.rz * 0.86, CVX + 0.2, 1.02, D.c[2] - D.rz * 0.86 + 0.32, snowM("scLedge", 1, 1, false, "#e2ecf8"), 0.04);
  b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 14).translate(CVX - 0.6, 1.065, D.c[2] - D.rz * 0.86 + 0.16), gloss("scTin", "#5a8ad8", 80));
  bevel(b, CVX - 0.38, 1.02, D.c[2] - D.rz * 0.86 + 0.08, CVX - 0.18, 1.06, D.c[2] - D.rz * 0.86 + 0.24, col("scBook", "#c8323a"), 0.01);
  b.add(new THREE.TorusGeometry(0.07, 0.022, 8, 20).rotateX(Math.PI / 2).translate(CVX + 0.02, 1.045, D.c[2] - D.rz * 0.86 + 0.16), col("scRope", "#e8b84a"));
  bevel(b, Bn.x0 + 0.25, Bn.top, Bn.z0 + 0.35, Bn.x1 - 0.25, Bn.top + 0.035, Bn.z1 - 0.06, col("scPad", "#ff8a1e"), 0.015);
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.9, 18).rotateZ(Math.PI / 2).translate(CVX - 0.55, Bn.top + 0.2, Bn.z0 + 0.6), gloss("scBagC", "#d8402a", 30));
  // the candle in its niche (the warm light of the cave), a red thermos, his backpack on the floor
  const C = S.CANDLE;
  bevel(b, C[0] - 0.2, 0, C[2] - 0.18, C[0] + 0.2, C[1], C[2] + 0.14, snowM("scShelf", 1, 1), 0.06);
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12).translate(C[0], C[1] + 0.06, C[2]), col("scCandle", "#fff6e0"));
  const fm = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8).scale(1, 1.8, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.6) })); fm.position.set(C[0], C[1] + 0.15, C[2]); fm.layers.set(NOINK); R.add(fm);
  const flame = [fm, glowSprite(R, [C[0], C[1] + 0.15, C[2] + 0.05], 0.9, [1.0, 0.7, 0.35], 0.8), flatGlow(R, [C[0] - 0.1, C[1] + 0.25, C[2] - 0.12], 1.6, 1.3, [0.42, 0.28, 0.12], 0.9, true), flatGlow(R, [CVX + 0.3, 0.012, -0.3], 2.6, 2.0, [0.22, 0.15, 0.06], 1)];
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 14).translate(CVX + 0.62, Bn.top + 0.13, Bn.z1 - 0.22), gloss("scThermos", "#e8322e", 80));
  b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 14).translate(CVX + 0.62, Bn.top + 0.285, Bn.z1 - 0.22), gloss("scThermosC", "#3a3a4a", 60));
  bevel(b, CVX + 0.85, 0, -0.25, CVX + 1.3, 0.55, 0.1, gloss("scPack", "#d8402a", 20), 0.08);
  // the vent: a small hole at the top with the ski pole poking through it
  const V0 = S.VENT;
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), new THREE.MeshBasicMaterial({ map: holeTex(11), transparent: true, depthWrite: false })); d.rotation.x = Math.PI / 2; d.position.set(V0[0], V0[1] - 0.04, V0[2]); d.layers.set(NOINK); R.add(d); }
  const pole = skiPole(); aimPole(pole, [V0[0] - 0.02, V0[1] - 0.18, V0[2] + 0.01], [V0[0] + 0.1, V0[1] + 2, V0[2] - 0.1]); R.add(pole);
  // the thermometer on a stake planted in the bench (L11a; the face is a live card)
  bevel(b, S.CTHERMO[0] - 0.025, Bn.top, S.CTHERMO[2] - 0.06, S.CTHERMO[0] + 0.025, S.CTHERMO[1] - 0.2, S.CTHERMO[2] - 0.01, sm("scStakeW", woodPanel("scStakeWP", "#a8703c", { panels: 1 }), 1, 1), 0.01);
  { const g = new RoundedBoxGeometry(0.2, 0.5, 0.035, 3, 0.03), m = T4(S.CTHERMO[0], S.CTHERMO[1], S.CTHERMO[2] - 0.03); b.add(g, col("scThermoB", "#2f5fc0"), m); hullOf(R, g, m, 0.04); }
  b.build(R);
  return { flame };
};

// ---------------- CUT: the drift cut in half ----------------
type CutRig = { blanket: THREE.MeshBasicMaterial; flame: THREE.Object3D[] };
const buildCut = (R: THREE.Object3D): CutRig => {
  const b = new Batch(), Sh = S.SHELL, z0 = Sh.c[2];
  picture(R, "scCutBack", 1024, 1024, (p) => {
    const g = p.g, gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#1f3a7a"); gr.addColorStop(0.65, "#3f6ab4"); gr.addColorStop(1, "#7fa6dc"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${(0.4 + 0.5 * hh(i, 3)).toFixed(2)})`; g.beginPath(); g.arc(hh(i, 1) * 1024, hh(i, 2) * 640, 1.5 + 2.5 * hh(i, 4), 0, 7); g.fill(); }
    g.fillStyle = "#c8daf2"; g.beginPath(); g.moveTo(0, 820); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, 760 - 90 * Math.abs(Math.sin(x * 0.006 + 1)) - 40 * hh(x, 5)); g.lineTo(1024, 1024); g.lineTo(0, 1024); g.fill();
  }, [CUX, 2.6, -5.5], 13, 13, 0, 0xffffff, true);
  // the ground cut open: snow on top of packed layers and rock
  bevel(b, CUX - 6, -1.4, -4, CUX + 6, 0, z0, col("scCutGround", "#b9cbe6"), 0.02);
  const strata = picture(R, "scStrata", 1024, 256, (p) => { const g = p.g; const bands: [number, string][] = [[0, "#f4f8ff"], [50, "#dbe7f6"], [100, "#c6d6ee"], [150, "#9aa8c4"], [200, "#6f7894"]]; for (const [y, c] of bands) { g.fillStyle = c; g.fillRect(0, y, 1024, 60); } for (let i = 0; i < 70; i++) { g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(hh(i, 1) * 1024, 60 + hh(i, 2) * 90, 3 + 4 * hh(i, 3), 0, 7); g.fill(); } }, [CUX, -0.7, z0 + 0.003], 12, 1.4, 0, 0xffffff, true);
  void strata;
  b.add(floorQ(CUX - 6, CUX + 6, -4, z0, 0.001, 3, 1), snowM("scCutTop", 1, 1));
  // the shell: the back half of the drift's outer surface and of the cave's inner surface
  const outer = new THREE.SphereGeometry(1, 48, 24, Math.PI, Math.PI, 0, Math.PI / 2).scale(Sh.rx, Sh.ry, Sh.rz).translate(...Sh.c);
  { const ob = new Batch(); ob.add(outer, snowM("scCutOut", 2, 1, false, "#f4f8ff")); ob.build(R, false); } // no shadow into the cave: the diagram stays bright
  const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, Math.PI, Math.PI, 0, Math.PI / 2).scale(Sh.ix, Sh.iy, Sh.iz).translate(...Sh.c), twoTone(new THREE.MeshLambertMaterial({ color: "#e4eefa", side: THREE.BackSide })));
  inner.receiveShadow = true; R.add(inner);
  // the cut face: a ring of snow full of trapped air (bubbles), a vent slot at the top, a blanket pattern that fades in
  const ring = new THREE.Shape(); ring.absellipse(0, 0, Sh.rx, Sh.ry, 0, Math.PI, false); ring.lineTo(-Sh.ix, 0); ring.absellipse(0, 0, Sh.ix, Sh.iy, Math.PI, 0, true); ring.lineTo(Sh.rx, 0);
  const rg = new THREE.ShapeGeometry(ring, 48); { const uv = rg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + Sh.rx) / (2 * Sh.rx), uv.getY(i) / Sh.ry); }
  rg.translate(Sh.c[0], 0, z0 + 0.004);
  const airT = ctex("scAirSnow", 1024, 512, (g) => { g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 520; i++) { const x = hh(i, 1) * 1024, y = hh(i, 2) * 512, r = 5 + 11 * hh(i, 3); g.fillStyle = "#cfe6ff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "#8fb6e8"; g.lineWidth = 2; g.stroke(); g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 7); g.fill(); } });
  const face = new THREE.Mesh(rg, twoTone(new THREE.MeshLambertMaterial({ map: airT }))); R.add(face);
  const quiltT = ctex("scQuilt", 1024, 512, (g) => { const cols = ["#e8505a", "#f6c23a", "#4ab0d8", "#8a5ae0", "#5ab86a"]; for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { g.fillStyle = cols[(i + j * 3) % 5]; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 5; g.setLineDash([14, 10]); g.strokeRect(i * 128 + 10, j * 128 + 10, 108, 108); g.setLineDash([]); g.strokeStyle = "#2a1e2e"; g.lineWidth = 4; g.strokeRect(i * 128, j * 128, 128, 128); } });
  const blanket = new THREE.MeshBasicMaterial({ map: quiltT, transparent: true, opacity: 0, depthWrite: false });
  { const m = new THREE.Mesh(rg, blanket); m.position.z = 0.003; m.layers.set(NOINK); m.renderOrder = 2; R.add(m); }
  { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, Sh.ry - Sh.iy + 0.06), new THREE.MeshBasicMaterial({ color: "#1c2a58" })); sl.position.set(Sh.c[0] + 0.18, (Sh.ry + Sh.iy) / 2, z0 + 0.01); sl.layers.set(NOINK); sl.renderOrder = 3; R.add(sl); }
  // the tunnel out at the bottom right (a dark notch through the wall)
  { const tn = new THREE.Mesh(new THREE.PlaneGeometry(Sh.rx - Sh.ix + 0.1, 0.42), new THREE.MeshBasicMaterial({ color: "#1c2a58" })); tn.position.set(Sh.c[0] + (Sh.rx + Sh.ix) / 2, 0.21, z0 + 0.01); tn.layers.set(NOINK); tn.renderOrder = 3; R.add(tn); }
  // inside: a snow bench, the candle
  bevel(b, CUX - 0.9, 0, z0 - 0.9, CUX + 0.7, 0.34, z0 - 0.45, snowM("scBench", 1, 1, false, "#f2f7fd"), 0.06);
  const fm = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 1.8, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.6) })); fm.position.set(CUX + 0.62, 0.5, z0 - 0.6); fm.layers.set(NOINK); R.add(fm);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 12).translate(CUX + 0.62, 0.41, z0 - 0.6), col("scCandle", "#fff6e0"));
  const flame = [fm, glowSprite(R, [CUX + 0.62, 0.5, z0 - 0.5], 1.4, [1.0, 0.7, 0.35], 0.7)];
  b.build(R);
  return { blanket, flame };
};

// ---------------- MACRO: snow crystals with air between them ----------------
type MacroRig = { bubbles: THREE.Sprite[] };
const flakeShape = (seed: number) => {
  const sh = new THREE.Shape(), arms = 6, pts: THREE.Vector2[] = [];
  for (let k = 0; k < arms; k++) {
    const a = (k / arms) * Math.PI * 2, b2 = a + Math.PI / arms, P = (r: number, t: number) => new THREE.Vector2(r * Math.cos(t), r * Math.sin(t));
    const w = 0.07, br = 0.52 + 0.1 * hh(seed, k);
    pts.push(P(0.12, a - 0.5), P(br - 0.06, a - w), P(br + 0.06, a - 0.34), P(br + 0.1, a - 0.28), P(0.86, a - w * 0.6), P(1, a), P(0.86, a + w * 0.6), P(br + 0.1, a + 0.28), P(br + 0.06, a + 0.34), P(br - 0.06, a + w), P(0.12, b2 - 0.5 + 0.5));
  }
  sh.setFromPoints(pts); return sh;
};
const buildMacro = (R: THREE.Object3D): MacroRig => {
  picture(R, "scMacroBack", 512, 512, (p) => { const g = p.g, gr = g.createRadialGradient(256, 256, 20, 256, 256, 360); gr.addColorStop(0, "#7ab4ec"); gr.addColorStop(1, "#2f5fae"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }, [MAX, 0, -6], 14, 14, 0, 0xffffff, true);
  const b = new Batch(), wm = new THREE.MeshBasicMaterial({ color: "#ffffff" }), bm = new THREE.MeshBasicMaterial({ color: "#dcefff" });
  for (let i = 0; i < 34; i++) {
    const s = 0.22 + 0.32 * hh(i, 1), x = MAX + (hh(i, 2) - 0.5) * 3.4, y = (hh(i, 3) - 0.5) * 4.4, z = 0.4 - 4.6 * hh(i, 4);
    const g = new THREE.ExtrudeGeometry(flakeShape(i), { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
    const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.6 * (hh(i, 5) - 0.5), 0.8 * (hh(i, 6) - 0.5), hh(i, 7) * 6)), V(s, s, s));
    b.add(g, i % 3 ? wm : bm, m); hullOf(R, g, m, 0.06);
  }
  b.build(R, false);
  const bubbles: THREE.Sprite[] = [];
  const bt = ctex("scBubble", 128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = "rgba(120,190,255,0.45)"; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke(); g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.arc(46, 44, 12, 0, 7); g.fill(); });
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, transparent: true, depthWrite: false })); s.position.set(MAX + (hh(i, 12) - 0.5) * 3, (hh(i, 13) - 0.5) * 3.6, 0.2 - 4 * hh(i, 14)); s.scale.setScalar(0.18 + 0.16 * hh(i, 15)); s.layers.set(NOINK); R.add(s); bubbles.push(s); }
  return { bubbles };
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
  private clouds: THREE.Mesh[] = []; private stars: THREE.InstancedMesh;
  private sets = new Map<string, THREE.Group>();
  private ridge: RidgeRig; private tentIn: TentRig; private cave: CaveRig; private cut: CutRig; private macro: MacroRig;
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
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.0, 1.0, 1.04), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 50 + (i % 4) * 26, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    { const g = new THREE.CircleGeometry(1, 8), n = 260; this.stars = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.0, 1.1), fog: false }), n);
      const o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = hh(i, 21) * 6.283, el = 0.1 + 0.6 * hh(i, 22), d = 900; o.position.set(Math.cos(a) * Math.cos(el) * d, Math.sin(el) * d, Math.sin(a) * Math.cos(el) * d); o.lookAt(0, 0, 0); o.scale.setScalar(1.0 + 1.9 * hh(i, 23) ** 3); o.updateMatrix(); this.stars.setMatrixAt(i, o.matrix); }
      this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
    const set = <T>(k: string, f: (g: THREE.Group) => T): T => { const g = new THREE.Group(); this.sets.set(k, g); R.add(g); return f(g); };
    this.ridge = set("RIDGE", buildRidge); this.tentIn = set("TENT", buildTentIn); this.cave = set("CAVE", buildCave); this.cut = set("CUT", buildCut); this.macro = set("MACRO", buildMacro);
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
    v = { c, r: THREE.MathUtils.clamp(Math.min(dMax, 14) * 1.15 + 4 + spread, 7, 30) };
    this.shadowCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s: ShotDef = SHOTS[id - 1], light = S.lightAt(id, f), Lp = LIGHTS[light];
    const c = camAt(id, f), t = f / S.FPS;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.03; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look);
    cam.layers.enable(NOINK);
    const K = LOOK[light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const sh = this.shotShadow(id, s), Rr = sh.r;
    this.sun.position.copy(sh.c).addScaledVector(sunDir, 120); this.sun.target.position.copy(sh.c);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 260; sc.updateProjectionMatrix();
    this.sun.shadow.bias = Lp.bias; this.sun.shadow.normalBias = Lp.normalBias * (Rr / 12);
    const at = S.placeOf(id);
    TONE.uLitCol.value.set(...Lp.lit); { const k = /day|cold/.test(light) && at === "RIDGE" ? 0.86 : 1; TONE.uShadeCol.value.set(Lp.shade[0] * k, Lp.shade[1] * k, Lp.shade[2] * (k < 1 ? 0.95 : 1)); } TONE.uShadeLift.value.set(...Lp.lift);
    TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad;
    CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    // the storm: thick haze outdoors in the blizzard, clear next winter
    const storm = at === "RIDGE" && light !== "day";
    untone(Lp.fog, this.fog.color); this.fog.near = storm ? 8 : Lp.fogNear; this.fog.far = storm ? 120 : Lp.fogFar;
    scene.fog = this.fog; scene.background = null;
    const nt = light === "night", fl = Lp.flat ?? [1, 1, 1];
    const cc = light === "evening" ? [1.05, 0.86, 0.84] : [1.0, 1.0, 1.04];
    for (const m of this.clouds) { m.visible = !nt; m.lookAt(cam.position.x, m.position.y, cam.position.z); (m.material as THREE.MeshBasicMaterial).color.setRGB(cc[0], cc[1], cc[2]); }
    this.stars.visible = nt && !storm; this.stars.position.copy(cam.position);
    for (const p of PICS) p.m.color.setRGB(p.base.r * fl[0], p.base.g * fl[1], p.base.b * fl[2]);
    CARD_K.uGain.value = Lp.charGain ?? 1.03; CARD_K.uTintK.value = Lp.charTintK ?? 0.55;
    // the tent interior after the heater dies: a cold blue night, the faces still readable
    if (at === "TENT" && nt) { CARD_K.uGain.value = 0.82; CHAR.uCharTint.value.set(0.82, 0.9, 1.15); }
    Fx.tint.setRGB(...(nt ? ([0.62, 0.7, 0.95] as V3) : ([1, 1, 1] as V3)));

    // ---- the moving parts of the current place ----
    const fs = id === S.COVER_ID ? S.COVER_STAGE : f;
    for (const [k, g] of this.sets) g.visible = k === at;
    if (at === "RIDGE") {
      const Rg = this.ridge, next = id === 14;
      const mk = id === 1 ? S.mouthK(fs) : next ? 0.3 + 0.35 * S.ramp(fs, S.DIG16, S.TOTAL) : 1;
      Rg.mouth.scale.setScalar(Math.max(0.05, mk));
      Rg.pile.scale.set(0.4 + 0.8 * mk, 0.3 + 0.9 * mk, 0.4 + 0.8 * mk); Rg.pile.visible = !next || mk > 0.35;
      Rg.vent.visible = !next && (id > 1 || fs >= S.POKE);
      // the ski pole: held by the guide as he pokes (L4), then left standing in the vent
      const pk = id === 1 ? S.ramp(fs, S.POKE0, S.POKE) : 1, inD = id === 1 && fs < S.POKE + 6 ? 0.18 * pk : 0.12;
      const n = ellN(S.DRIFT, S.HOLE), tip: V3 = [S.HOLE[0] - n.x * inD, S.HOLE[1] - n.y * inD, S.HOLE[2] - n.z * inD];
      const held = id === 1 && fs < S.POKE + 10, top: V3 = held ? [S.GUIDE_P[0] - 0.22, 1.62 - 0.1 * pk, S.GUIDE_P[2] + 0.12] : [S.HOLE[0] + 0.35, S.HOLE[1] + 1.1, S.HOLE[2] + 0.12];
      const tipA: V3 = held ? [tip[0] + (top[0] - tip[0]) * 0.12 * (1 - pk), tip[1] + 0.25 * (1 - pk), tip[2]] : tip;
      aimPole(Rg.pole, tipA, top); Rg.pole.visible = !next && (id > 1 || fs >= S.POKE0 - 12);
      // the tent: it shakes in the midnight gusts; it glows when the heater is on (L7)
      const gust = id === 4 ? S.gustAt(fs) : nt ? 0.4 : 0.06, wob = gust * (0.035 * Math.sin(fs * 1.9) + 0.02 * Math.sin(fs * 3.7));
      Rg.tent.rotation.z = wob; Rg.tent.scale.set(1 + 0.6 * wob, 1 - 0.3 * Math.abs(wob), 1 - 0.4 * wob);
      const glowK = id === 4 ? 1 : 0;
      Rg.gold.emissive.setRGB(0.55 * glowK, 0.32 * glowK, 0.08 * glowK);
      for (const g of Rg.night) g.visible = glowK > 0;
      Rg.ventGlow.visible = nt;
      for (const g of Rg.summer) g.visible = next;
      for (const g of Rg.lantern) g.visible = !next;
    } else if (at === "TENT") {
      const T = this.tentIn, h = S.heatAt(id, fs);
      T.grill.color.setRGB(0.23 + 2.2 * h, 0.16 + 0.75 * h, 0.16 + 0.1 * h);
      for (const g of T.heatGlow) { g.visible = h > 0.02; ((g as THREE.Mesh).material as THREE.Material & { opacity: number }).opacity = 0.8 * h; }
      T.frost.opacity = id === 5 ? 0.85 * S.frostK(fs) : 0;
      for (const g of T.lamp) g.visible = !nt;
    } else if (at === "CAVE") {
      const fl2 = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 29);
      for (const g of this.cave.flame) g.scale.setScalar(g.userData.s0 ?? (g.userData.s0 = g.scale.x)), g.scale.multiplyScalar(fl2);
    } else if (at === "CUT") {
      this.cut.blanket.opacity = id === 8 ? 0.85 * S.ramp(fs, S.F.wraps - 4, S.F.blanket + 2) : 0;
    } else if (at === "MACRO") {
      this.macro.bubbles.forEach((s2, i) => { const k = 1 + 0.25 * S.ramp(fs, S.F.trapped - 4, S.F.air) * Math.sin(t * 9 + i), base = s2.userData.b ?? (s2.userData.b = s2.scale.x); s2.scale.setScalar(base * k); });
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
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
export type { V3 };
