// "How to Keep a Human Alive" as one three.js scene with two places, far apart on the map:
//   BENCH (origin)  a butter-yellow plank bench against a mint wall: the planet on its stand (planet.ts), the heat lamp
//                   labelled SUN, the round window on space, a shelf of jars (AIR, WATER, SEEDS, IRON), a HUMAN CARE
//                   poster, the cardboard box (1 HUMAN, AIR NOT INCLUDED).
//   SHELF (x 300)   the collection: a white rack with two side columns of planets (ringed, striped, icy, lava, ...) and
//                   their name plates, a tall middle bay with the best shelf, the glass dome, a coral wall with round lamps.
// Hero props are bold rounded shapes with a card-weight outline in a colour that contrasts with what is behind them.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, quad } from "./build";
import { ctex, cloudHD, rng } from "./paint";
import { plasterWall, planksRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { CARD_K } from "./cardshade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { txt } from "./ftoon";
import { boxFront, plate, poster, rr } from "./stoon";
import { Planet } from "./planet";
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
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
/** a wall quad facing +z / -z */
const wallZ = (x0: number, x1: number, y0: number, y1: number, z: number, rep = 2) => quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), (x1 - x0) / rep, (y1 - y0) / rep);
const lathe = (pts: [number, number][], seg = 18) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
/** an unlit picture plane (lettering / painted views read in any light) on the NOINK layer */
const picture = (R: THREE.Object3D, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw = 0, tint = 0xe6e6e6) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: tint, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); R.add(m);
  return m;
};

/** a card-weight outline round any geometry: the same shape pushed out along its normals, back faces only */
const hull = (parent: THREE.Object3D, g: THREE.BufferGeometry, t = 0.035) => {
  const h = g.clone(), p = h.attributes.position, n = h.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
  const m = new THREE.Mesh(h, HULL); m.layers.set(NOINK); parent.add(m); return m;
};
const solid = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => { const k = new THREE.Mesh(g, m); k.castShadow = k.receiveShadow = true; parent.add(k); return k; };

// ---------------- BENCH ----------------
type Lamp = { glow: THREE.Sprite; bulb: THREE.MeshBasicMaterial; beam: THREE.ShaderMaterial; head: THREE.Group; box: THREE.Group };
/** lab = everything that goes away in open space (bench, wall, window, jars, the lamp); R keeps the cardboard box */
const buildBench = (root: THREE.Object3D, R: THREE.Object3D): Lamp => {
  const b = new Batch(), zw = -6;
  b.add(floorQ(-16, 16, zw, 15, 0, 1, 1), sm("azBench", planksRelief("azBenchP", ["#ffd777", "#f9cb62", "#ffe08e"], { rows: 5 }), 4, 2.6));
  const wb = new Batch(); wb.add(wallZ(-16, 16, 0, 18, zw, 4), sm("azWall", plasterWall("azWallP", "#aee9da", { stripe: "#a2e1d1", stripeW: 70 }), 1, 1)); wb.build(R, false);
  bevel(b, -16, 0, zw, 16, 0.75, zw + 0.16, col("azTrim", "#8f6fe0"), 0.06);
  // ---- the round window on space ----
  const W: V3 = [3.35, 7.4, zw + 0.03], wr = 1.75;
  const view = new THREE.Mesh(new THREE.CircleGeometry(wr, 48), new THREE.MeshBasicMaterial({ map: ctex("azSpace", 1024, 1024, (g, r) => {
    const q = g.createLinearGradient(0, 0, 1024, 1024); q.addColorStop(0, "#2a2f86"); q.addColorStop(1, "#6a3fa8"); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,252,230,${0.4 + 0.6 * r()})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + 4 * r(), 0, 7); g.fill(); }
    const p = new Pen(g); p.ol = 12; p.ell(330, 380, 150, 150, "#ffb35a", 14); p.ell(290, 340, 46, 26, "#ffd99a", 0); p.stroke([[110, 470], [330, 420], [560, 300]], 34, "#241726"); p.stroke([[110, 470], [330, 420], [560, 300]], 18, "#ffe6b0");
    p.ell(760, 720, 92, 92, "#ff7fa8", 13); p.ell(730, 690, 22, 18, "#ffc0d4", 0);
  }) }));
  view.position.set(...W); view.layers.set(NOINK); R.add(view);
  b.add(new THREE.TorusGeometry(wr + 0.08, 0.2, 16, 56).translate(W[0], W[1], W[2] + 0.06), col("azRing", "#fdf8ee"));
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; b.add(new THREE.SphereGeometry(0.075, 10, 8).translate(W[0] + (wr + 0.08) * Math.cos(a), W[1] + (wr + 0.08) * Math.sin(a), W[2] + 0.25), col("azBolt", "#e9b03a")); }
  // ---- the jar shelf ----
  const sy = 5.55, sx = -3.6;
  bevel(b, sx - 1.75, sy - 0.16, zw, sx + 1.55, sy, zw + 0.95, col("azShelf", "#fdf8ee"), 0.06);
  for (const x of [sx - 1.35, sx + 1.15]) bevel(b, x - 0.07, sy - 0.75, zw, x + 0.07, sy - 0.12, zw + 0.6, col("azTrim", "#8f6fe0"), 0.04);
  [["AIR", "#5cc6f5", "#1f6fb8"], ["SEEDS", "#ffb63f", "#3f8a3a"], ["IRON", "#8a92a4", "#3a2a4a"]].forEach(([s, c, fg], i) => {
    const x = sx - 1.1 + i * 1.02, z = zw + 0.5;
    b.add(lathe([[0, 0], [0.36, 0], [0.4, 0.06], [0.4, 0.74], [0.32, 0.86], [0, 0.86]], 28).translate(x, sy, z), col("azJar" + s, c));
    b.add(lathe([[0, 0.86], [0.34, 0.86], [0.34, 1.02], [0, 1.02]], 28).translate(x, sy, z), col("azLid", "#ff6fa8"));
    picture(R, "azJarL" + s, 300, 170, (p) => { p.ol = 9; p.poly(rr(10, 10, 290, 160, 24), "#ffffff", 12); txt(p, s, 150, 90, 92, fg, { maxW: 240 }); }, [x, sy + 0.4, z + 0.42], 0.6, 0.34);
  });
  picture(R, "azPoster", 420, 560, poster, [-3.4, 8.6, zw + 0.03], 1.8, 2.4);
  b.build(R);
  // ---- the cardboard box he came in ----
  const B = S.BOXP, box = new THREE.Group(); box.position.set(...B); box.rotation.y = -0.24; root.add(box);
  const bg = new RoundedBoxGeometry(2.0, 1.6, 1.5, 3, 0.06).translate(0, 0.8, 0); solid(box, bg, col("azBox", "#f3b467")); hull(box, bg, 0.03);
  for (const s of [-1, 1]) { const f = solid(box, new RoundedBoxGeometry(0.95, 0.05, 1.46, 2, 0.02).translate(s * 0.47, 0, 0), col("azFlap", "#e09a4c")); f.position.set(s * 1.0, 1.6, 0); f.rotation.z = s * -0.75; }
  picture(box, "azBoxF", 700, 560, boxFront, [0, 0.8, 0.765], 1.9, 1.52);
  // ---- the heat lamp (the SUN) ----
  const L = S.LAMP, dir = new THREE.Vector3(S.P[0] - L[0], S.T - L[1], S.P[2] - L[2]).normalize(), orange = twoTone(new THREE.MeshPhongMaterial({ color: "#ff7a3a", specular: "#a04a20", shininess: 50 })) as unknown as THREE.Material;
  const head = new THREE.Group(); head.position.set(...L); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); R.add(head);
  const bowl = lathe([[0.0, 0.86], [0.2, 0.86], [0.34, 0.74], [0.44, 0.5], [0.86, 0.02], [0.92, -0.12], [0.84, -0.12], [0.4, 0.4], [0, 0.5]], 44); solid(head, bowl, orange); hull(head, lathe([[0, 0.86], [0.2, 0.86], [0.34, 0.74], [0.44, 0.5], [0.86, 0.02], [0.92, -0.12]], 44), 0.035);
  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.0) }), bm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18).translate(0, 0.02, 0), bulb); bm.layers.set(NOINK); head.add(bm);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1, 0.72, 0.3), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(3.4); glow.position.set(L[0] + dir.x * 0.2, L[1] + dir.y * 0.2, L[2] + 0.6); glow.layers.set(NOINK); R.add(glow);
  const beam = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0.3 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: "varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uK; varying float vY; void main(){ gl_FragColor = vec4(1.0, 0.8, 0.42, uK * vY * vY * 0.5); }" });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.5, 3.2, 40, 1, true).translate(0, -1.75, 0), beam); cone.layers.set(NOINK); cone.renderOrder = 3; head.add(cone);
  const arm = new Batch(), bar = (a: V3, c: V3, r: number, m: THREE.Material) => { const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), l = d.length(); arm.add(new THREE.CylinderGeometry(r, r, l, 14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), m); arm.add(new THREE.SphereGeometry(r * 1.7, 14, 10).translate(...c), m); };
  const pole = col("azPole", "#6a4fb0"), neck: V3 = [L[0] - dir.x * 0.85, L[1] - dir.y * 0.85, L[2] - dir.z * 0.85];
  bar([-4.5, 0.2, -1.6], [-4.9, 6.2, -1.4], 0.11, pole); bar([-4.9, 6.2, -1.4], neck, 0.1, pole); arm.add(lathe([[0, 0], [0.95, 0], [0.95, 0.16], [0.3, 0.32], [0, 0.32]], 36).translate(-4.5, 0, -1.6), pole); arm.build(R);
  picture(R, "azSunL", 300, 170, (p) => { p.ol = 10; p.poly(rr(10, 10, 290, 160, 40), "#fff3c4", 14); txt(p, "SUN", 150, 92, 112, "#c8323a"); }, [L[0] - dir.x * 0.42, L[1] - dir.y * 0.42 + 0.02, L[2] + 0.78], 0.78, 0.44, 0);
  return { glow, bulb, beam, head, box };
};

// ---------------- SHELF ----------------
const bands = (key: string, cols: string[], wob = 14) => ctex(key, 1024, 512, (g) => { const h = 512 / cols.length; cols.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, i * h + (i ? wob * Math.sin((x / 1024) * 12.566 + i * 2.1) : -20)); g.lineTo(1024, 512); g.fill(); }); });
const blots = (key: string, base: string, cols: string[], n: number, r0: number, r1: number) => ctex(key, 1024, 512, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const x = r() * 1024, y = 60 + r() * 392, a = r0 + (r1 - r0) * r(); for (const dx of [-1024, 0, 1024]) { g.beginPath(); g.ellipse(x + dx, y, a * 1.3, a, r() * 0.4, 0, 7); g.fill(); } } });
type Toy = { m: THREE.Object3D; v: number };
const buildShelf = (R: THREE.Object3D, lab: THREE.Object3D): { dome: THREE.Group; toys: Toy[] } => {
  const b = new Batch(), X = S.SX, zw = -6;
  const wb = new Batch(); wb.add(wallZ(X - 16, X + 16, -2, 18, zw, 4), sm("shWall", plasterWall("shWallP", "#ffc9b4", { stripe: "#ffbfa8", stripeW: 80 }), 1, 1)); wb.build(lab, false);
  const fb = new Batch(); fb.add(floorQ(X - 16, X + 16, zw, 15, 0, 1, 1), sm("shFloor", planksRelief("shFloorP", ["#9ad8e8", "#8ccfe2", "#a8e0ee"], { rows: 5 }), 4, 2.6)); fb.build(lab);
  // round wall lamps high up behind
  for (const x of [-4.4, 0, 4.4]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.35, 1.0) })); m.position.set(X + x, 8.6, zw + 0.6); m.layers.set(NOINK); lab.add(m); const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1, 0.8, 0.5), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); g.position.set(X + x, 8.6, zw + 0.9); g.scale.setScalar(2.6); g.layers.set(NOINK); lab.add(g); }
  // the rack: four uprights, side boards, the best shelf in the middle
  const white = col("shRack", "#fffaf0"), lilac = col("shEdge", "#8f6fe0"), B = [0.78, 2.18, 3.58, 4.98], gold = col("shGold", "#ffd23f");
  for (const x of [-3.45, -1.2, 1.2, 3.45]) bevel(b, X + x - 0.08, 0, -0.62, X + x + 0.08, 6.5, 0.62, white, 0.05);
  for (const s of [-1, 1]) { for (const y of B) { bevel(b, X + s * 1.2, y - 0.14, -0.6, X + s * 3.45, y, 0.64, white, 0.04); bevel(b, X + s * 1.28, y - 0.15, 0.64, X + s * 3.37, y - 0.005, 0.69, lilac, 0.02); } bevel(b, X + s * 1.12, 6.4, -0.66, X + s * 3.55, 6.58, 0.68, lilac, 0.05); }
  bevel(b, X - 1.2, S.BOARD - 0.2, -1.0, X + 1.2, S.BOARD, 1.02, white, 0.06); bevel(b, X - 1.2, S.BOARD - 0.22, 1.02, X + 1.2, S.BOARD + 0.01, 1.08, gold, 0.03);
  // the velvet-topped base under the dome
  b.add(lathe([[0, 0], [1.02, 0], [1.04, 0.05], [0.98, 0.1], [0, 0.1]], 56).translate(X, S.BOARD, 0), gold);
  // ---- the other planets ----
  const toys: Toy[] = [], stand = col("shCup", "#6a4fb0");
  const put = (x: number, y: number, r: number, map: THREE.Texture, name: string, ring?: string, tilt = 0.3) => {
    b.add(lathe([[0, 0], [0.3, 0], [0.3, 0.05], [0.1, 0.1], [0.1, 0.2], [0.22, 0.28]], 28).translate(X + x, y, 0), stand);
    const g = new THREE.Group(), cy = y + 0.22 + r; g.position.set(X + x, cy, 0); R.add(g);
    const sg = new THREE.SphereGeometry(r, 48, 32), ball = solid(g, sg, lam("toy" + name, () => ({ map }))); toys.push({ m: ball, v: 0.35 + 0.1 * (toys.length % 3) });
    if (ring) { const rg = solid(g, new THREE.TorusGeometry(r * 1.55, r * 0.17, 8, 64).scale(1, 1, 0.22), lam("toyR" + name, () => ({ color: ring }))); rg.rotation.set(Math.PI / 2 - tilt, 0.25, 0); }
    picture(R, "pl" + name, 600, 180, (p) => plate(p, name), [X + x, y - 0.075, 0.705], 0.95, 0.285);
  };
  put(-2.32, B[3], 0.44, bands("tyGas", ["#ffb35a", "#ffe0a0", "#f08a4a", "#ffd080", "#e87a4a", "#ffe0a0", "#f7a45a", "#ffcf80"]), "JUST GAS");
  put(-2.32, B[2], 0.36, bands("tyRing", ["#f7d68a", "#eec06a", "#fae6b0", "#e8b45a", "#f7d68a"], 6), "SHOW-OFF", "#fff0c8");
  put(-2.32, B[1], 0.42, blots("tyRed", "#e8643a", ["#c84a2a", "#f58a5a", "#b8402a"], 26, 20, 70), "TOO DUSTY");
  put(-2.32, B[0], 0.4, blots("tyTeal", "#2bb0a6", ["#5fe0c8", "#1f8a88"], 22, 16, 60), "SMELLS ODD");
  put(2.32, B[3], 0.42, bands("tyIce", ["#e6f7ff", "#b8e4fa", "#d4f0ff", "#9cd4f4", "#e6f7ff"], 10), "TOO COLD", "#ffffff", -0.35);
  put(2.32, B[1], 0.43, blots("tyLava", "#3a2a3a", ["#ff6a2a", "#ffb03a", "#ff4a1a"], 24, 10, 46), "TOO HOT");
  put(2.32, B[0], 0.38, blots("tyPink", "#ff8fc0", ["#ffc0dc", "#e8609a"], 24, 14, 50), "TOO STICKY");
  b.build(R);
  // ---- the glass dome ----
  const dome = new THREE.Group(); dome.position.set(X, S.BOARD + 0.1, 0); R.add(dome);
  const D = S.DOME, pts: [number, number][] = [[D.r, 0], [D.r, D.h - 0.02]]; for (let i = 0; i <= 14; i++) { const a = (i / 14) * (Math.PI / 2); pts.push([D.r * Math.cos(a), D.h + (D.top - 0.12 - D.h) * Math.sin(a)]); }
  const glass = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "varying vec3 vN; varying vec3 vV; void main(){ float fr = 1.0 - abs(dot(normalize(vN), normalize(vV))); float s = smoothstep(0.2, 0.26, vN.x + 0.8) * (1.0 - smoothstep(0.34, 0.4, vN.x + 0.8)); gl_FragColor = vec4(vec3(0.93, 0.98, 1.0), 0.07 + 0.8 * pow(fr, 3.2) + 0.3 * s); }" });
  const gm = new THREE.Mesh(lathe(pts, 72), glass); gm.layers.set(NOINK); gm.renderOrder = 8; dome.add(gm);
  solid(dome, new THREE.TorusGeometry(D.r + 0.01, 0.05, 12, 64).rotateX(Math.PI / 2).translate(0, 0.04, 0), gold); solid(dome, new THREE.SphereGeometry(0.1, 18, 14).translate(0, D.top - 0.04, 0), gold); solid(dome, new THREE.CylinderGeometry(0.2, 0.24, 0.05, 24).translate(0, D.top - 0.13, 0), gold);
  void rng;
  return { dome, toys };
};

// ---------------- OPEN SPACE (the alternative to the lab) ----------------
const starTex = () => ctex("azStar4", 128, 128, (g) => {
  const q = g.createRadialGradient(64, 64, 0, 64, 64, 60); q.addColorStop(0, "rgba(255,255,255,0.9)"); q.addColorStop(0.18, "rgba(255,255,255,0.35)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 7 : 50, a = (i * Math.PI) / 4; g.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a)); } g.fill();
});
type Space = { root: THREE.Group; stars: THREE.Sprite[]; sun: THREE.Group; rays: THREE.Group; ball: THREE.MeshBasicMaterial; corona: THREE.Sprite; dome: THREE.Mesh };
const buildSpace = (R: THREE.Object3D): Space => {
  const root = new THREE.Group(); R.add(root);
  // the far sky: deep indigo with soft nebula clouds and small round stars
  const map = ctex("azGalaxy", 4096, 2048, (g, r) => {
    const q = g.createLinearGradient(0, 0, 0, 2048); q.addColorStop(0, "#0a0d30"); q.addColorStop(0.5, "#171448"); q.addColorStop(1, "#0c0c34"); g.fillStyle = q; g.fillRect(0, 0, 4096, 2048);
    const cols = ["90,60,190", "190,60,150", "40,110,190", "110,50,170"];
    for (let i = 0; i < 90; i++) { const x = r() * 4096, y = 1024 + 620 * Math.sin(x / 520 + 0.6) * 0.55 + (r() - 0.5) * 700, R0 = 150 + 330 * r(), a = 0.05 + 0.1 * r(); for (const dx of [-4096, 0, 4096]) { const n = g.createRadialGradient(x + dx, y, 0, x + dx, y, R0); n.addColorStop(0, `rgba(${cols[i % 4]},${a})`); n.addColorStop(1, `rgba(${cols[i % 4]},0)`); g.fillStyle = n; g.fillRect(x + dx - R0, y - R0, 2 * R0, 2 * R0); } }
    for (let i = 0; i < 2600; i++) { const s = 0.8 + 2.2 * r() ** 3; g.fillStyle = `rgba(${i % 7 ? "255,255,255" : i % 2 ? "255,226,170" : "170,220,255"},${0.35 + 0.65 * r()})`; g.beginPath(); g.arc(r() * 4096, 120 + r() * 1800, s * 1.5, 0, 7); g.fill(); }
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(140, 64, 40), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, depthWrite: false, fog: false })); dome.renderOrder = -2; dome.layers.set(NOINK); dome.frustumCulled = false; root.add(dome);
  // nearer four-point stars that twinkle and slide against the far sky when the camera moves
  const stars: THREE.Sprite[] = [], r = rng(77), st = starTex();
  for (const X of [0, S.SX]) for (let i = 0; i < 80; i++) {
    const near = i % 3 === 0, z = near ? -5 - 6 * r() : -12 - 16 * r(), w = near ? 7 : 16, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: new THREE.Color(...([[1.5, 1.5, 1.6], [1.6, 1.35, 0.9], [1.0, 1.4, 1.7]][i % 3]) as [number, number, number]), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    s.position.set(X + (r() - 0.5) * 2 * w, -7 + 24 * r(), z); s.userData = { s: (near ? 0.16 : 0.36) * (0.6 + 0.9 * r()), p: r() * 6.28, v: 1.2 + 2.4 * r() }; s.layers.set(NOINK); s.renderOrder = -1; stars.push(s); root.add(s);
  }
  // the Sun itself, where the lamp hangs in the lab
  const sun = new THREE.Group(); sun.position.set(...S.LAMP); root.add(sun);
  const ball = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.6, 0.04), fog: false }), bm = new THREE.Mesh(new THREE.SphereGeometry(0.86, 40, 28), ball); bm.layers.set(NOINK); sun.add(bm);
  const rays = new THREE.Group(), rm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.98, 0.3, 0.015), fog: false, side: THREE.DoubleSide });
  for (let i = 0; i < 12; i++) { const L = i % 2 ? 0.34 : 0.52, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.17, 0.98, 0, 0.17, 0.98, 0, 0, 0.98 + L, 0], 3)); const m = new THREE.Mesh(g, rm); m.rotation.z = (i * Math.PI) / 6; m.layers.set(NOINK); rays.add(m); }
  sun.add(rays);
  const rimM = new THREE.Mesh(new THREE.SphereGeometry(0.93, 40, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.1, 0.01), fog: false, side: THREE.BackSide })); rimM.layers.set(NOINK); sun.add(rimM);
  const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.34, 0.04), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); corona.position.z = -0.3; corona.layers.set(NOINK); sun.add(corona);
  return { root, stars, sun, rays, ball, corona, dome };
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
  private planet: Planet; private lamp: Lamp; private lab = new THREE.Group(); private spaceSet: Space | null = null; private dome: THREE.Group; private toys: Toy[];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit, private space = false) {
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
    R.add(this.lab);
    this.lamp = buildBench(R, this.lab);
    const s = buildShelf(R, this.lab); this.dome = s.dome; this.toys = s.toys;
    this.planet = new Planet(R, space);
    if (space) { this.spaceSet = buildSpace(R); this.lab.visible = false; this.sky.visible = false; for (const c of this.clouds) c.visible = false; }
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

    // ---- the planet, the lamp, the dome, the other planets turning on their stands ----
    const ps = S.planetAt(id, f);
    this.planet.update(ps, id === 5 ? (f - S.TOTAL) / FPS : t);
    const night = id === 2;
    // lights out really means dark: the key drops to about a third, and the people with it
    if (night) TONE.uLitCol.value.multiplyScalar(0.34); CARD_K.uGain.value = night ? 0.62 : 1.03;
    const blast = id === 1 && f >= S.RAYS0 ? 0.5 + 0.5 * Math.sin(t * 22) : 0, lift = id === 1 && f >= S.RISE[0] && f < S.RAIN0 ? 1 : 0, roast = ps.roast, hot = Math.max(roast, lift, blast);
    this.lamp.bulb.color.setRGB(...(night ? [0.5, 0.42, 0.4] : [2.2 + 1.6 * hot, 1.7 + 0.9 * hot, 0.8 + 0.2 * hot]) as [number, number, number]);
    (this.lamp.glow.material as THREE.SpriteMaterial).opacity = night ? 0 : 0.55 + 0.4 * hot; this.lamp.glow.scale.setScalar(3.0 + 1.0 * hot);
    this.lamp.beam.uniforms.uK.value = night ? 0 : 0.28 + 0.7 * hot;
    if (this.spaceSet) {
      const sp = this.spaceSet, X = id === 4 ? S.SX : 0, ts = id === 5 ? (f - S.TOTAL) / FPS : t;
      this.planet.stand.visible = id === 4;
      sp.dome.position.set(X, 3, 0); sp.dome.rotation.y = 0.012 * ts;
      for (const s of sp.stars) { const u = s.userData; s.scale.setScalar(u.s * (0.75 + 0.35 * Math.sin(ts * u.v + u.p))); (s.material as THREE.SpriteMaterial).opacity = 0.65 + 0.35 * Math.sin(ts * u.v * 1.3 + u.p); }
      sp.sun.visible = id !== 4 && !night; sp.sun.scale.setScalar(1 + 0.16 * hot + 0.02 * Math.sin(ts * 5)); sp.rays.rotation.z = 0.35 * ts;
      sp.ball.color.setRGB(1.0, 0.6 - 0.2 * hot, 0.04); sp.corona.scale.setScalar(4.2 + 1.6 * hot); (sp.corona.material as THREE.SpriteMaterial).opacity = 0.5 + 0.2 * hot;
      // the opening (bare rock) gets a brighter sky: it is the part people decide on; the next rock matches it for the loop
      const open = id === 5 ? 1 : id === S.COVER_ID ? 0.35 : id === 1 ? 1 - S.smooth((f - S.AIR0) / 30) : 0;
      (sp.dome.material as THREE.MeshBasicMaterial).color.setScalar((night ? 0.9 : 1.2) + 0.9 * open);
      // the box he came in floats beside the rock; the growing sky pushes it down and out, clear of the bubble
      const named = id === 3 && f >= S.SEG[13] - 3, bx = this.lamp.box, away = id === 5 || id === S.COVER_ID ? 0 : id === 1 ? S.smooth((f - S.AIR0 + 8) / 20) : 1, lp = (a: number, b: number) => a + (b - a) * away;
      bx.visible = id !== S.COVER_ID;
      bx.position.set(lp(S.BOXP[0] + 0.1, named ? 2.5 : 1.75), lp(0.75, -1.65) + 0.12 * Math.sin(ts * 1.1), lp(S.BOXP[2], 0.7)); bx.scale.setScalar(lp(1, 0.78)); bx.rotation.set(0.1 * Math.sin(ts * 0.7), -0.24 + 0.08 * Math.sin(ts * 0.5), 0.16 + 0.07 * Math.sin(ts * 0.9));
    }
    this.dome.visible = id === 4 && f >= S.DOME0 - 4; this.dome.position.y = S.BOARD + 0.1 + S.domeY(f);
    for (const k of this.toys) k.m.rotation.y = k.v * t;

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const st = stage(id, f, { pos: cam.position, right, up, sun: sunDir, fwd: V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 2).negate(), fov: cam.fov }, this.space);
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
      e2.r = this.pool.req(p.key, p.cw, p.ch, p.k ?? 1, p.draw);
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
