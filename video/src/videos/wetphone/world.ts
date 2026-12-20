// "Why He Never Puts a Wet Phone in Rice" as one three.js scene with four places, far apart on the map (story.ts lists
// them): the friends' kitchen (the counter under the open window with its deep sill, the giant RICE sack, the red fridge
// with the INTERVIEW note, the wall clock, the table under a pendant lamp), the backyard pool party, the giant charging
// port on a table (MACRO), and the explainer card (CUT). Only the place of the current shot is visible.
// Surfaces near a lens are Look v2 painters with relief; hero props (the rice sack, the phone on the sill, the clock, the
// fridge) are big, rounded, outlined and contrast with the wall behind them (RETENTION.md 4f).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, boxGeo, quad } from "./build";
import { ctex, cloudHD } from "./paint";
import { plasterWall, woodPanel, planksRelief, marbleRelief, pavingRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { CARD_K } from "./cardshade";
import { Pen } from "./toon";
import { stickyNote, riceLabel, clockFace, windowView, phone2D, rr } from "./stoon";
import { txt as txt2 } from "./ftoon";
import { Motes } from "./detail";
import * as S from "./story";
import { SHOTS, camAt, ShotDef, V3 } from "./story";

// ---------------- assets (everything is built here) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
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
const mats = new Map<string, THREE.Material>();
const gloss = (key: string, c: string, shine = 60, spec = "#c8c8d0", map?: THREE.Texture) => { let m = mats.get(key); if (!m) { m = twoTone(new THREE.MeshPhongMaterial({ color: c, specular: spec, shininess: shine, map: map ?? null })); m.name = key; mats.set(key, m); } return m as THREE.MeshPhongMaterial; };

// ---------------- geometry helpers ----------------
/** a card-weight outline round a hero prop (RETENTION.md 4f): a slightly bigger back-faced shell in the ink colour */
const HULL = new THREE.MeshBasicMaterial({ color: "#2a1e2e", side: THREE.BackSide });
const hullBox = (parent: THREE.Object3D, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r = 0.02, t = 0.012) => {
  const w = Math.abs(x1 - x0) + 2 * t, h = Math.abs(y1 - y0) + 2 * t, d = Math.abs(z1 - z0) + 2 * t;
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r + t, w / 2.2, h / 2.2, d / 2.2)), HULL);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.layers.set(NOINK); parent.add(m);
  return m;
};
const hullOf = (parent: THREE.Object3D, geo: THREE.BufferGeometry, grow: number) => {
  const g = geo.clone(); g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox!.getCenter(c);
  g.translate(-c.x, -c.y, -c.z); g.scale(1 + grow, 1 + grow, 1 + grow); g.translate(c.x, c.y, c.z);
  const o = new THREE.Mesh(g, HULL); o.layers.set(NOINK); parent.add(o); return o;
};
const checkerTex = (key: string, a: string, b: string, grout: string, n = 2) => {
  const t = ctex(key, 512, 512, (g) => {
    const s = 512 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * s, j * s, s, s); }
    for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(255,255,255,${(0.03 + 0.04 * hh(k, 7)).toFixed(3)})`; g.fillRect(hh(k, 8) * 512, hh(k, 9) * 512, 3 + 6 * hh(k, 10), 2 + 4 * hh(k, 11)); }
    g.strokeStyle = grout; g.lineWidth = 6; for (let v = 0; v <= n; v++) { g.beginPath(); g.moveTo(v * s, 0); g.lineTo(v * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, v * s); g.lineTo(512, v * s); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  return t;
};
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  b.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const wallZ = (x0: number, x1: number, y0: number, y1: number, z: number, s = 2) => quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), (x1 - x0) / s, (y1 - y0) / s);
const wallX = (z0: number, z1: number, y0: number, y1: number, x: number, facing: 1 | -1) =>
  facing > 0 ? quad(V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1), (z1 - z0) / 2, (y1 - y0) / 2) : quad(V(x, y0, z0), V(x, y0, z1), V(x, y1, z1), V(x, y1, z0), (z1 - z0) / 2, (y1 - y0) / 2);
const lathe = (pts: [number, number][], seg = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
const T4 = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
/** unlit pictures go dark with the night (world.update) */
const PICS: { m: THREE.MeshBasicMaterial; base: THREE.Color }[] = [];
const picture = (R: THREE.Object3D, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw = 0, tint = 0xe8e8e8, glow = false) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: tint, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); R.add(m);
  if (!glow) PICS.push({ m: m.material as THREE.MeshBasicMaterial, base: new THREE.Color(tint) });
  return m;
};
const glowSprite = (R: THREE.Object3D, at: V3, size: number, c: [number, number, number], op = 0.85) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(...c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(...at); s.scale.setScalar(size); s.layers.set(NOINK); R.add(s); return s;
};
const tube = (b: Batch, a: V3, c: V3, r0: number, r1: number, m: THREE.Material, seg = 8) => {
  const d = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]), L = d.length();
  b.add(new THREE.CylinderGeometry(r1, r0, L, seg).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), m);
};

// ---------------- a 3D phone (no brand): body, screen, port slot; screens swap textures ----------------
type Phone3 = { G: THREE.Group; scr: THREE.Mesh; tex: Record<string, THREE.Texture> };
const screenTex = (kind: "dead" | "morning") => tex("wpScr" + kind, 200, 400, (p) => {
  const g = p.g; g.fillStyle = "#151824"; g.fillRect(0, 0, 200, 400);
  if (kind === "dead") { g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.moveTo(0, 160); g.lineTo(120, 0); g.lineTo(200, 0); g.lineTo(0, 260); g.closePath(); g.fill(); return; }
  g.save(); g.translate(100, 200); g.scale(1.0, 1.0); g.translate(-100, -200);
  phone2D(p, [100, 200], 430, 0, "morning"); g.restore();
});
const phone3 = (R: THREE.Object3D, h: number): Phone3 => {
  const G = new THREE.Group(), w = h * 0.5, t = h * 0.075, b = new Batch();
  const body = new RoundedBoxGeometry(w, h, t, 3, Math.min(w * 0.18, t / 2.05));
  b.add(body, gloss("wpPhone", "#2c3040", 80, "#9aa0b8"));
  b.add(new THREE.BoxGeometry(w * 0.3, t * 0.36, t * 0.4).translate(0, -h / 2 + t * 0.1, 0), col("wpPort", "#0c0e16"));
  b.add(new THREE.BoxGeometry(t * 0.4, h * 0.12, t * 0.5).translate(w / 2, h * 0.18, 0), col("wpBtn", "#3a3f52"));
  b.build(G); hullOf(G, body, 0.06);
  const T = { dead: screenTex("dead"), morning: screenTex("morning") };
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, h * 0.92), new THREE.MeshBasicMaterial({ map: T.dead, color: new THREE.Color(1, 1, 1) }));
  scr.position.set(0, 0, t / 2 + 0.0015); scr.layers.set(NOINK); G.add(scr);
  R.add(G);
  return { G, scr, tex: T };
};


// ---------------- party decorations (balloons on ribbons, bunting) ----------------
const balloons = (R: THREE.Object3D, b: Batch, at: V3, n: number, seed: number, h = 1.2) => {
  const cols = ["#e8483a", "#f2c94a", "#3f9ae8", "#f26a9a", "#3fb8a0", "#b05ad8"];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed, r = 0.12 + 0.08 * hh(i, seed), top: V3 = [at[0] + r * Math.cos(a), at[1] + h + 0.12 * hh(i, seed + 1), at[2] + r * Math.sin(a) * 0.6];
    const g = new THREE.SphereGeometry(0.15, 18, 14).scale(1, 1.18, 1).translate(...top);
    b.add(g, gloss("wpBalloon" + (i + seed) % 6, cols[(i + seed) % 6], 90, "#ffffff"));
    b.add(new THREE.ConeGeometry(0.025, 0.04, 8).rotateX(Math.PI).translate(top[0], top[1] - 0.19, top[2]), col("wpKnotB" + (i + seed) % 6, cols[(i + seed) % 6]));
    tube(b, [top[0], top[1] - 0.2, top[2]], at, 0.003, 0.003, col("wpRibbon", "#fbf8f0"), 4);
  }
};
const bunting = (b: Batch, a: V3, c: V3, n: number, sag = 0.25) => {
  const cols = ["#e8483a", "#f2c94a", "#3f9ae8", "#3fb8a0", "#f26a9a"];
  const P = (t: number): V3 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (c[2] - a[2]) * t];
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, p0 = P(t0), p1 = P(t1); tube(b, p0, p1, 0.004, 0.004, col("wpString", "#5a3a26"), 4);
    const m = P((t0 + t1) / 2), w = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) * 0.42, yaw = Math.atan2(p1[2] - p0[2], p1[0] - p0[0]);
    const tri = new THREE.BufferGeometry(); tri.setAttribute("position", new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, -0.2, 0], 3)); tri.computeVertexNormals();
    tri.rotateY(-yaw); tri.translate(m[0], m[1] - 0.01, m[2]);
    b.add(tri, lam("wpFlag" + (i % 5), () => ({ color: cols[i % 5], side: THREE.DoubleSide }))); }
};

// ---------------- KITCHEN ----------------
type KitchenRig = {
  views: Record<string, THREE.Mesh>; hourH: THREE.Group; minH: THREE.Group; bag: THREE.Group; sill: Phone3; sillGlow: THREE.Sprite;
  curtains: THREE.Group[]; lampGlow: THREE.Sprite; lampPool: THREE.Mesh; bulb: THREE.Mesh; shaft: THREE.Mesh; motes: Motes;
  tableSack: THREE.Group; tablePhone: THREE.Group;
};
const sackGeo = (h: number, r: number, slump = 0) => lathe([[0, 0], [r * 0.9, 0], [r, 0.04 * h], [r * (1.04 + 0.2 * slump), 0.35 * h], [r * (0.98 + 0.25 * slump), 0.7 * h * (1 - 0.45 * slump)], [r * 0.86, 0.9 * h * (1 - 0.5 * slump)], [r * 0.95, h * (1 - 0.5 * slump)], [r * 0.92, h * (1 - 0.5 * slump) + 0.02], [r * 0.82, h * (1 - 0.5 * slump)]], 32);
const riceTopTex = () => { const t = ctex("wpRiceTop", 256, 256, (g) => { g.fillStyle = "#f6f0e0"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const x = hh(i, 1) * 256, y = hh(i, 2) * 256; g.fillStyle = i % 3 ? "#fffdf6" : "#ddd3bc"; g.save(); g.translate(x, y); g.rotate(hh(i, 3) * 3); g.beginPath(); g.ellipse(0, 0, 7, 3, 0, 0, 7); g.fill(); g.restore(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const buildKitchen = (R: THREE.Object3D): KitchenRig => {
  const b = new Batch(), shell = new Batch(), K = S.KIT, C = S.COUNTER, Fr = S.FR, W = S.WINDOW;
  // ---- floor (big cream / terracotta tiles), a round rug under the table ----
  b.add(floorQ(K.x0, K.x1, K.zb, K.zf, 0.0, (K.x1 - K.x0) / 1.2, (K.zf - K.zb) / 1.2), lam("wpChecker", () => ({ map: checkerTex("wpCheckerT", "#f6ecd8", "#e8a87e", "#d8c8b0") })));
  { const rug = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48).rotateX(-Math.PI / 2), twoTone(new THREE.MeshLambertMaterial({ map: ctex("wpRug", 512, 512, (g) => { g.fillStyle = "#3f7ac8"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); for (const [r, c] of [[210, "#f2c94a"], [180, "#3f7ac8"], [120, "#f6efe0"], [90, "#e8563a"], [40, "#f6efe0"]] as const) { g.fillStyle = c; g.beginPath(); g.arc(256, 256, r, 0, 7); g.fill(); } }), polygonOffset: true, polygonOffsetFactor: -2 })));
    rug.position.set(S.TABLE.c[0], 0.004, S.TABLE.c[2] - 0.1); rug.receiveShadow = true; R.add(rug); }
  // ---- walls: sky-blue plaster over a white wainscot (the cream sack, the red fridge and the faces read against it) ----
  const wall = sm("wpWall", plasterWall("wpWallP", "#a8d8f0", { stripe: "#9ccfe8", stripeW: 40 }), 1, 1);
  const wains = sm("wpWains", woodPanel("wpWainsP", "#f6f0e2", { panels: 4 }), 1, 1);
  const wx0 = W.x - W.w / 2, wx1 = W.x + W.w / 2, wy0 = W.y - W.h / 2, wy1 = W.y + W.h / 2;
  shell.add(wallZ(K.x0, wx0, 0.9, K.h, K.zb), wall); shell.add(wallZ(wx1, K.x1, 0.9, K.h, K.zb), wall);
  shell.add(wallZ(wx0, wx1, wy1, K.h, K.zb), wall); shell.add(wallZ(wx0, wx1, 0.9, wy0, K.zb), wall);
  shell.add(wallZ(K.x0, K.x1, 0, 0.9, K.zb), wains);
  shell.add(wallX(K.zb, K.zf, 0.9, K.h, K.x0, 1), wall); shell.add(wallX(K.zb, K.zf, 0, 0.9, K.x0, 1), wains);
  shell.add(wallX(K.zb, K.zf, 0.9, K.h, K.x1, -1), wall); shell.add(wallX(K.zb, K.zf, 0, 0.9, K.x1, -1), wains);
  const trim = col("wpTrim", "#f6efe0");
  box(shell, K.x0, 0.88, K.zb, K.x1, 0.94, K.zb + 0.03, trim); box(shell, K.x0, 0, K.zb, K.x1, 0.1, K.zb + 0.02, trim); box(shell, K.x0, K.h - 0.1, K.zb, K.x1, K.h, K.zb + 0.05, trim);
  for (const [x, s] of [[K.x0, 1], [K.x1, -1]] as const) { box(shell, x, 0.88, K.zb, x + s * 0.03, 0.94, K.zf, trim); box(shell, x, K.h - 0.1, K.zb, x + s * 0.05, K.h, K.zf, trim); }
  shell.build(R, false);
  const ceilM = sm("wpCeil", planksRelief("wpCeilP", ["#f2e8d4", "#e8dcc2", "#f6eedc"], { rows: 10 }), 1, 1);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(K.x1 - K.x0, K.zf - K.zb).rotateX(Math.PI / 2), ceilM);
  ceil.position.set(0, K.h, (K.zb + K.zf) / 2); ceil.castShadow = false; ceil.receiveShadow = false; R.add(ceil);
  { const beams = new Batch(), beamM = sm("wpBeam", woodPanel("wpBeamP", "#9a6a3e", { panels: 1 }), 1, 1); for (let z = K.zb + 0.6; z < K.zf; z += 1.2) bevel(beams, K.x0, K.h - 0.14, z - 0.07, K.x1, K.h, z + 0.07, beamM, 0.02); beams.build(R, false); }
  // ---- the pendant lamp over the table ----
  const L = S.LAMP, lb = new Batch();
  lb.add(new THREE.CylinderGeometry(0.006, 0.006, K.h - L[1] - 0.18, 6).translate(L[0], (K.h + L[1] + 0.18) / 2, L[2]), col("wpCord", "#2a2430"));
  lb.add(lathe([[0.02, 0.2], [0.3, 0.0], [0.32, -0.02], [0.02, 0.18]], 28).translate(L[0], L[1], L[2]), col("wpShade", "#e8b83a"));
  lb.build(R, false);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.2) }));
  bulb.position.set(L[0], L[1] + 0.02, L[2]); bulb.layers.set(NOINK); R.add(bulb);
  const lampGlow = glowSprite(R, [L[0], L[1] + 0.02, L[2]], 1.2, [1.0, 0.75, 0.4], 0.75);
  const lampPool = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: new THREE.Color(0.3, 0.2, 0.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  lampPool.position.set(L[0], S.TABLE.top + 0.006, L[2]); lampPool.layers.set(NOINK); R.add(lampPool);

  // ---- the counter: base cabinets, stone top, backsplash, a sink, upper cabinets on the left, a shelf on the right ----
  const cab = sm("wpCab", woodPanel("wpCabP", "#d8954e", { panels: 3 }), 1, 1), top = sm("wpTop", marbleRelief("wpTopP", "#eeeae2", "#a8a8a8", "#8a9aaa", { tiles: 2 }), 1, 1), knob = col("wpKnob", "#c9a24a");
  bevel(b, C.x0, 0.08, C.z0, C.x1, C.top - 0.04, C.z1, cab, 0.02);
  box(b, C.x0, 0, C.z0, C.x1, 0.08, C.z1 - 0.06, col("wpKick", "#5a3b2a"));
  bevel(b, C.x0 - 0.02, C.top - 0.04, C.z0, C.x1 + 0.02, C.top, C.z1 + 0.03, top, 0.012);
  const nDoor = 6, dw = (C.x1 - C.x0 - 0.08) / nDoor;
  for (let k = 0; k < nDoor; k++) {
    const x0 = C.x0 + 0.04 + k * dw;
    bevel(b, x0 + 0.01, 0.14, C.z1 - 0.005, x0 + dw - 0.01, C.top - 0.12, C.z1 + 0.02, cab, 0.012);
    bevel(b, x0 + 0.05, 0.2, C.z1 + 0.018, x0 + dw - 0.05, C.top - 0.18, C.z1 + 0.03, cab, 0.008);
    b.add(new THREE.SphereGeometry(0.018, 8, 6), knob, T4(x0 + (k % 2 ? 0.06 : dw - 0.06), C.top - 0.24, C.z1 + 0.04));
  }
  { const sp = checkerTex("wpSplashT", "#fbf6ea", "#e8f2f0", "#cfd8d0", 4); sp.repeat.set(5, 1); b.add(wallZ(C.x0, wx0 - 0.08, C.top, C.top + 0.56, K.zb + 0.006, 999), lam("wpSplash", () => ({ map: sp }))); b.add(wallZ(wx1 + 0.08, C.x1, C.top, C.top + 0.56, K.zb + 0.006, 999), lam("wpSplash", () => ({ map: sp }))); }
  // the sink under the left half of the window and a tall faucet
  bevel(b, -2.95, C.top - 0.005, -2.5, -2.35, C.top + 0.012, -2.08, gloss("wpSteel", "#c8d0d8", 90, "#ffffff"), 0.02);
  box(b, -2.88, C.top + 0.0, -2.44, -2.42, C.top + 0.016, -2.14, col("wpSinkIn", "#7a8a98"));
  tube(b, [-2.65, C.top, -2.52], [-2.65, C.top + 0.34, -2.52], 0.018, 0.016, gloss("wpSteel", "#c8d0d8", 90, "#ffffff"));
  tube(b, [-2.65, C.top + 0.34, -2.52], [-2.65, C.top + 0.3, -2.34], 0.016, 0.014, gloss("wpSteel", "#c8d0d8", 90, "#ffffff"));
  // a kettle and a fruit bowl on the counter (left), a cutting board
  b.add(lathe([[0, 0], [0.1, 0], [0.12, 0.06], [0.11, 0.18], [0.06, 0.24], [0, 0.25]], 20).translate(-3.2, C.top, -2.3), gloss("wpKettle", "#3fb8a0", 70));
  tube(b, [-3.1, C.top + 0.14, -2.3], [-3.0, C.top + 0.2, -2.3], 0.014, 0.01, gloss("wpKettle", "#3fb8a0", 70));
  bevel(b, -2.2, C.top, -2.4, -1.85, C.top + 0.025, -2.12, sm("wpBoard", planksRelief("wpBoardP", ["#c8945a", "#b8844a"], { rows: 3 }), 1, 1), 0.01);
  // upper cabinets left of the window, an open shelf with jars right of it
  bevel(b, C.x0, 1.58, K.zb, -2.55, 2.38, K.zb + 0.36, cab, 0.02);
  for (const x0 of [C.x0, C.x0 + 0.48]) { bevel(b, x0 + 0.02, 1.61, K.zb + 0.355, x0 + 0.46, 2.35, K.zb + 0.375, cab, 0.01); b.add(new THREE.SphereGeometry(0.016, 8, 6), knob, T4(x0 + (x0 === C.x0 ? 0.4 : 0.08), 1.7, K.zb + 0.39)); }
  bevel(b, -0.95, 1.92, K.zb, -0.12, 1.96, K.zb + 0.26, col("wpShelf", "#f6efe0"), 0.01);
  for (let k = 0; k < 4; k++) { const x = -0.82 + k * 0.2, hgt = 0.18 + 0.05 * (k % 2); b.add(new THREE.CylinderGeometry(0.06, 0.06, hgt, 14).translate(x, 1.96 + hgt / 2, K.zb + 0.13), col("wpJar" + k, ["#f2e8d0", "#e8a85a", "#c8e0f0", "#f2c94a"][k])); b.add(new THREE.CylinderGeometry(0.064, 0.064, 0.03, 14).translate(x, 1.96 + hgt + 0.015, K.zb + 0.13), col("wpLid" + (k % 2), k % 2 ? "#e8483a" : "#3f9a4a")); }

  // ---- the window: three views, a frame, the raised lower sash (the bottom half open), the deep sill, curtains ----
  const views: Record<string, THREE.Mesh> = {};
  for (const k of ["day", "night", "dawn"] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W.w, W.h), new THREE.MeshBasicMaterial({ map: tex("wpWin" + k, 600, 500, (p) => windowView(p, k)), color: 0xe8e8e8 }));
    m.position.set(W.x, W.y, K.zb - 0.004); m.layers.set(NOINK); m.visible = false; R.add(m); views[k] = m;
  }
  const frame = col("wpWinFrame", "#fbf8f0");
  bevel(b, wx0 - 0.08, wy1, K.zb - 0.02, wx1 + 0.08, wy1 + 0.08, K.zb + 0.08, frame, 0.012);
  for (const s of [-1, 1]) bevel(b, W.x + s * (W.w / 2 + 0.04) - 0.04, wy0, K.zb - 0.02, W.x + s * (W.w / 2 + 0.04) + 0.04, wy1, K.zb + 0.08, frame, 0.012);
  // the raised sash: its frame and glass across the upper half (the lower half is open to the breeze)
  bevel(b, wx0, W.y + 0.02, K.zb + 0.0, wx1, W.y + 0.07, K.zb + 0.05, frame, 0.01);
  bevel(b, wx0, wy1 - 0.05, K.zb + 0.0, wx1, wy1, K.zb + 0.05, frame, 0.01);
  box(b, W.x - 0.02, W.y + 0.05, K.zb, W.x + 0.02, wy1, K.zb + 0.04, frame);
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(W.w, W.h / 2 - 0.06), new THREE.MeshBasicMaterial({ color: "#e8f6ff", transparent: true, opacity: 0.16, depthWrite: false })); gl.position.set(W.x, W.y + W.h / 4 + 0.02, K.zb + 0.026); gl.layers.set(NOINK); R.add(gl);
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.08, W.h / 2 - 0.1), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false })); glint.position.set(W.x - 0.3, W.y + W.h / 4, K.zb + 0.028); glint.rotation.z = -0.35; glint.layers.set(NOINK); R.add(glint); }
  const Sl = S.SILL;
  bevel(b, Sl.x0, Sl.y - 0.05, Sl.z0 - 0.02, Sl.x1, Sl.y, Sl.z1, col("wpSill", "#fbf8f0"), 0.015);
  hullBox(R, Sl.x0, Sl.y - 0.05, Sl.z0 - 0.02, Sl.x1, Sl.y, Sl.z1, 0.015, 0.008);
  // a little cactus in a pot on the sill (left)
  b.add(lathe([[0, 0], [0.06, 0], [0.07, 0.09], [0, 0.09]], 16).translate(-2.3, Sl.y, Sl.z0 + 0.12), col("wpPot", "#e8742c"));
  b.add(new THREE.CapsuleGeometry(0.035, 0.08, 4, 10).translate(-2.3, Sl.y + 0.16, Sl.z0 + 0.12), col("wpCactus", "#3f9a4a"));
  // curtains: groups hinged at the rod (they sway in the breeze); each is a few folds
  const curtainM = col("wpCurtain", "#f2d24a"), curtains: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(), cb = new Batch();
    for (let k = 0; k < 4; k++) cb.add(new THREE.CylinderGeometry(0.045, 0.065, 1.2, 10).translate(s * (k * 0.07), -0.62, (k % 2) * 0.03), curtainM);
    cb.build(g); g.position.set(W.x + s * (W.w / 2 + 0.14), wy1 + 0.16, K.zb + 0.18); R.add(g); curtains.push(g);
  }
  bevel(b, wx0 - 0.5, wy1 + 0.14, K.zb + 0.1, wx1 + 0.5, wy1 + 0.17, K.zb + 0.24, col("wpRod", "#8a5a34"), 0.01);
  // a light shaft from the window (morning) with dust motes
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.4), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(0.5, 0.36, 0.18), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  shaft.position.set(W.x + 0.35, 1.15, -1.9); shaft.rotation.set(-0.45, 0.25, 0.35); shaft.layers.set(NOINK); shaft.visible = false; R.add(shaft);
  const motes = new Motes(R, [[W.x - 0.5, W.x + 0.9, 0.9, 2.1, -2.45, -1.5]], 60, new THREE.Color(1.0, 0.85, 0.6), 0.02);
  // ---- the phone on the sill (hero prop): standing port down, leaning back on the right jamb ----
  const sill = phone3(R, S.PH_H);
  sill.G.position.set(S.PH_SILL[0], S.PH_SILL[1] + S.PH_H / 2 + 0.002, S.PH_SILL[2]); sill.G.rotation.set(-0.1, -0.12, 0.0);
  const sillGlow = glowSprite(R, [S.PH_SILL[0], S.PH_SILL[1] + S.PH_H / 2, S.PH_SILL[2] + 0.05], 0.5, [1.0, 0.8, 0.45], 0.0);

  // ---- the giant rice sack (hero prop): cream sack, rolled top, the RICE 10 KG label, rice heaped in its mouth ----
  const bag = new THREE.Group(); bag.position.set(...S.BAG); R.add(bag);
  { const bb = new Batch(), g0 = sackGeo(S.BAG_H, 0.22);
    bb.add(g0, twoTone(new THREE.MeshLambertMaterial({ color: "#efe2c2", side: THREE.DoubleSide })));
    bb.add(new THREE.TorusGeometry(0.205, 0.03, 8, 32).rotateX(Math.PI / 2).translate(0, S.BAG_H - 0.01, 0), col("wpSackRoll", "#e2d0a8"));
    bb.build(bag); hullOf(bag, g0, 0.04);
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1), twoTone(new THREE.MeshLambertMaterial({ map: riceTopTex() })));
    rice.position.set(0, S.BAG_H - 0.06, 0); rice.receiveShadow = true; bag.add(rice);
    const lbl = picture(bag, "wpRiceLabel", 500, 360, riceLabel, [0, 0.26, 0.232], 0.3, 0.216); lbl.rotation.x = -0.05; }
  // ---- the red fridge (closed) with magnets and the INTERVIEW 9 AM!! note ----
  { const red = col("wpFridgeRed", "#e0483e");
    bevel(b, Fr.x0, 0.0, Fr.z0, Fr.x1, Fr.h, Fr.z1, red, 0.04); hullBox(R, Fr.x0, 0.0, Fr.z0, Fr.x1, Fr.h, Fr.z1, 0.04);
    box(b, Fr.x0 + 0.02, 1.22, Fr.z1, Fr.x1 - 0.02, 1.24, Fr.z1 + 0.004, col("wpFridgeGap", "#8a2a24"));
    for (const [x, y0, y1] of [[Fr.x0 + 0.1, 1.4, 1.8], [Fr.x0 + 0.1, 0.6, 1.05]] as const) { bevel(b, x - 0.025, y0, Fr.z1, x + 0.025, y1, Fr.z1 + 0.06, col("wpHandle", "#f4ecd8"), 0.02); hullBox(R, x - 0.025, y0, Fr.z1, x + 0.025, y1, Fr.z1 + 0.06, 0.02, 0.006); }
    for (const [x, y, c] of [[0.55, 1.7, "#3f9ae8"], [1.05, 1.1, "#f2c94a"], [0.7, 0.85, "#3f9a4a"]] as const) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12).rotateX(Math.PI / 2).translate(x, y, Fr.z1 + 0.01), col("wpMag" + c, c));
    picture(R, "wpNote", 400, 400, stickyNote, S.NOTE, 0.3, 0.3); }
  // ---- the wall clock: rim, face, two hands on pivots ----
  const Ck = S.CLOCK;
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32).rotateX(Math.PI / 2).translate(Ck[0], Ck[1], Ck[2]), col("wpClockRim", "#2f6ae0"));
  picture(R, "wpClock", 256, 256, clockFace, [Ck[0], Ck[1], Ck[2] + 0.027], 0.34, 0.34);
  const hand = (len: number, w: number, c: string) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.008).translate(0, len / 2 - 0.02, 0), new THREE.MeshBasicMaterial({ color: c })); m.layers.set(NOINK); g.add(m); g.position.set(Ck[0], Ck[1], Ck[2] + 0.034); R.add(g); return g; };
  const hourH = hand(0.1, 0.018, "#2a2430"), minH = hand(0.14, 0.011, "#2a2430");
  { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#e8483a" })); cap.position.set(Ck[0], Ck[1], Ck[2] + 0.042); cap.layers.set(NOINK); R.add(cap); }
  // ---- the table, two chairs ----
  const Tb = S.TABLE, wood = sm("wpTable", planksRelief("wpTableP", ["#c8884a", "#b87a40", "#d4945a"], { rows: 5 }), 1, 1), legM = col("wpLeg", "#8a5634");
  bevel(b, Tb.c[0] - Tb.w / 2, Tb.top - 0.05, Tb.c[2] - Tb.d / 2, Tb.c[0] + Tb.w / 2, Tb.top, Tb.c[2] + Tb.d / 2, wood, 0.02);
  hullBox(R, Tb.c[0] - Tb.w / 2, Tb.top - 0.05, Tb.c[2] - Tb.d / 2, Tb.c[0] + Tb.w / 2, Tb.top, Tb.c[2] + Tb.d / 2, 0.02, 0.007);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bevel(b, Tb.c[0] + sx * (Tb.w / 2 - 0.08) - 0.03, 0, Tb.c[2] + sz * (Tb.d / 2 - 0.08) - 0.03, Tb.c[0] + sx * (Tb.w / 2 - 0.08) + 0.03, Tb.top - 0.05, Tb.c[2] + sz * (Tb.d / 2 - 0.08) + 0.03, legM, 0.01);
  const chair = (x: number, z: number, yaw: number) => { const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), cm = col("wpChair", "#3f9a8a"), cb = new Batch();
    bevel(cb, -0.22, 0.44, -0.22, 0.22, 0.48, 0.22, cm, 0.015);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bevel(cb, sx * 0.18 - 0.02, 0, sz * 0.18 - 0.02, sx * 0.18 + 0.02, 0.44, sz * 0.18 + 0.02, cm, 0.008);
    bevel(cb, -0.22, 0.48, -0.24, 0.22, 0.95, -0.2, cm, 0.015);
    const g = new THREE.Group(); cb.build(g); g.applyMatrix4(m); R.add(g); };
  chair(S.SEAT_B[0], S.SEAT_B[2] - 0.12, 0);
  // the slumped, nearly empty sack and the dead phone on the table (L17)
  const tableSack = new THREE.Group(); { const g0 = sackGeo(0.36, 0.2, 1); const bb = new Batch(); bb.add(g0, twoTone(new THREE.MeshLambertMaterial({ color: "#efe2c2", side: THREE.DoubleSide }))); bb.build(tableSack); hullOf(tableSack, g0, 0.04);
    picture(tableSack, "wpRiceLabel2", 500, 360, riceLabel, [0, 0.13, 0.225], 0.26, 0.19).rotation.x = 0.2;
    tableSack.position.set(Tb.c[0] + 0.48, Tb.top, Tb.c[2] - 0.12); tableSack.rotation.set(0.15, 0.4, 0.25); R.add(tableSack); }
  const tablePhone = new THREE.Group(); { const p = phone3(tablePhone, 0.15); p.G.rotation.set(-Math.PI / 2, 0, 0.5); p.G.position.set(0, 0.006, 0); tablePhone.position.set(Tb.c[0] - 0.1, Tb.top, Tb.c[2] + 0.15); R.add(tablePhone); }
  // ---- the hallway door on the right of the back wall, a framed picture, a wall socket ----
  { const D = { x0: 2.55, x1: 3.35, h: 2.1 }, dfr = col("wpDoorFrame", "#f6efe0");
    bevel(b, D.x0 - 0.08, 0, K.zb, D.x0, D.h + 0.08, K.zb + 0.08, dfr, 0.01); bevel(b, D.x1, 0, K.zb, D.x1 + 0.08, D.h + 0.08, K.zb + 0.08, dfr, 0.01); bevel(b, D.x0 - 0.08, D.h, K.zb, D.x1 + 0.08, D.h + 0.08, K.zb + 0.08, dfr, 0.01);
    const doorM = sm("wpDoor", woodPanel("wpDoorP", "#c8823a", { panels: 2 }), 1, 1);
    bevel(b, D.x0, 0.01, K.zb + 0.01, D.x1, D.h - 0.01, K.zb + 0.05, doorM, 0.015);
    for (const y of [0.25, 1.15]) bevel(b, D.x0 + 0.12, y, K.zb + 0.045, D.x1 - 0.12, y + 0.75, K.zb + 0.065, doorM, 0.01);
    b.add(new THREE.SphereGeometry(0.035, 10, 8), col("wpDoorKnob", "#d8b04a"), T4(D.x0 + 0.08, 1.0, K.zb + 0.09));
    picture(R, "wpFrame", 300, 240, (p) => { p.poly([[10, 10], [290, 10], [290, 230], [10, 230]], "#8a5a34", 10); const g = p.g, gr = g.createLinearGradient(0, 30, 0, 210); gr.addColorStop(0, "#7ac4f0"); gr.addColorStop(1, "#f2e0a0"); g.fillStyle = gr; g.fillRect(30, 30, 240, 180); g.fillStyle = "#3a9a4a"; g.beginPath(); g.moveTo(30, 210); g.lineTo(120, 110); g.lineTo(200, 170); g.lineTo(270, 120); g.lineTo(270, 210); g.fill(); g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(210, 80, 22, 0, 7); g.fill(); }, [K.x1 - 0.02, 1.7, -0.6], 0.6, 0.48, -Math.PI / 2);
    bevel(b, 1.6, 0.32, K.zb, 1.72, 0.46, K.zb + 0.015, col("wpSocket", "#fbf8f0"), 0.01); }
  // a tall plant by the left wall, a stool, a trash bin, a towel on the oven rail
  b.add(lathe([[0, 0], [0.16, 0], [0.2, 0.38], [0, 0.38]], 20).translate(-3.2, 0, -0.9), col("wpPlantPot", "#e8742c"));
  for (let k = 0; k < 9; k++) b.add(new THREE.SphereGeometry(0.17, 10, 8).scale(1, 1.4, 0.6), col("wpLeaf" + (k % 2), k % 2 ? "#3f9a4a" : "#5ab05a"), new THREE.Matrix4().makeRotationY(k * 0.7).setPosition(-3.2 + 0.18 * Math.cos(k * 0.7), 0.7 + 0.12 * (k % 4), -0.9 + 0.18 * Math.sin(k * 0.7)));
  // the party: balloons tied to the chair and the counter end, bunting across the room under the beams
  balloons(R, b, [S.COUNTER.x0 + 0.2, S.COUNTER.top, -2.2], 4, 1, 0.95);
  balloons(R, b, [-3.25, 0.0, -0.15], 5, 3, 1.55);
  bunting(b, [K.x0 + 0.05, 2.45, -2.2], [K.x1 - 0.05, 2.45, -2.2], 18, 0.22);
  bunting(b, [K.x0 + 0.05, 2.4, -0.6], [K.x1 - 0.05, 2.4, 0.4], 16, 0.25);
  b.build(R);
  return { views, hourH, minH, bag, sill, sillGlow, curtains, lampGlow, lampPool, bulb, shaft, motes, tableSack, tablePhone };
};

// ---------------- POOL ----------------
const waterTex = () => { const t = ctex("wpWater", 512, 512, (g) => {
  g.fillStyle = "#2ec0e2"; g.fillRect(0, 0, 512, 512);
  // caustic network: wobbly light lines, tiled
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 70; i++) {
    const x = hh(i, 1 + pass) * 512, y = hh(i, 3 + pass) * 512, r = 26 + 30 * hh(i, 5);
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { g.strokeStyle = pass ? "rgba(255,255,255,0.55)" : "rgba(150,240,255,0.5)"; g.lineWidth = pass ? 3 : 6; g.beginPath();
      for (let k = 0; k <= 7; k++) { const a = (k / 7) * Math.PI * 2, rr2 = r * (0.8 + 0.3 * Math.sin(k * 2.3 + i)); const X = x + ox + rr2 * Math.cos(a), Y = y + oy + rr2 * 0.7 * Math.sin(a); if (k) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); }
  }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
type PoolRig = { water: THREE.Texture; ring: THREE.Group; bulbs: THREE.Sprite[] };
const buildPool = (R: THREE.Object3D): PoolRig => {
  const b = new Batch(), far = new Batch(), P = S.POOL, px0 = P.c[0] - P.w / 2, px1 = P.c[0] + P.w / 2, pz0 = P.c[2] - P.d / 2, pz1 = P.c[2] + P.d / 2, X = S.PX;
  // the deck round the pool (four slabs leave the hole), paving with relief; a lawn beyond the fence
  const deck = sm("wpDeck", pavingRelief("wpDeckP", ["#f2e6cc", "#e8d8b8", "#f6eedc"], { cols: 3, rows: 4 }), 1, 1);
  const slab = (x0: number, x1: number, z0: number, z1: number) => b.add(floorQ(x0, x1, z0, z1, 0, (x1 - x0) / 2.2, (z1 - z0) / 2.2), deck);
  slab(X - 7, X + 7, -6.2, pz0); slab(X - 7, X + 7, pz1, 7); slab(X - 7, px0, pz0, pz1); slab(px1, X + 7, pz0, pz1);
  for (const [x0, x1, z0, z1] of [[X - 80, X + 80, -80, -6.2], [X - 80, X - 7, -6.2, 60], [X + 7, X + 80, -6.2, 60], [X - 7, X + 7, 7, 60]] as const) b.add(floorQ(x0, x1, z0, z1, -0.01, (x1 - x0) / 5, (z1 - z0) / 5), col("wpLawn", "#7ac45a"));
  // the basin: tiled walls and floor
  const tile = lam("wpPoolTile", () => ({ map: (() => { const t = checkerTex("wpPoolTileT", "#8adcf0", "#7ad0ea", "#5ab8d8", 8); t.repeat.set(1, 1); return t; })() }));
  const D = 1.3;
  b.add(quad(V(px0, -D, pz0), V(px1, -D, pz0), V(px1, 0, pz0), V(px0, 0, pz0), P.w / 1.2, D / 1.2), tile);
  b.add(quad(V(px1, -D, pz1), V(px0, -D, pz1), V(px0, 0, pz1), V(px1, 0, pz1), P.w / 1.2, D / 1.2), tile);
  b.add(quad(V(px0, -D, pz1), V(px0, -D, pz0), V(px0, 0, pz0), V(px0, 0, pz1), P.d / 1.2, D / 1.2), tile);
  b.add(quad(V(px1, -D, pz0), V(px1, -D, pz1), V(px1, 0, pz1), V(px1, 0, pz0), P.d / 1.2, D / 1.2), tile);
  b.add(floorQ(px0, px1, pz0, pz1, -D, P.w / 1.2, P.d / 1.2), tile);
  // the water surface (animated caustics)
  const wt = waterTex(); wt.repeat.set(P.w / 1.6, P.d / 1.6);
  { const wm = new THREE.MeshPhongMaterial({ map: wt, color: "#bff4ff", specular: "#ffffff", shininess: 90, transparent: true, opacity: 0.92 }); twoTone(wm);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.d).rotateX(-Math.PI / 2), wm); w.position.set(P.c[0], P.water, P.c[2]); w.receiveShadow = true; w.layers.set(NOINK); R.add(w); }
  // the white coping, rounded and outlined
  const cop = col("wpCoping", "#fbf8f0");
  for (const [x0, z0, x1, z1] of [[px0 - 0.22, pz0 - 0.22, px1 + 0.22, pz0], [px0 - 0.22, pz1, px1 + 0.22, pz1 + 0.22], [px0 - 0.22, pz0, px0, pz1], [px1, pz0, px1 + 0.22, pz1]] as const) { bevel(b, x0, -0.02, z0, x1, 0.06, z1, cop, 0.03); hullBox(R, x0, -0.02, z0, x1, 0.06, z1, 0.03, 0.006); }
  // a ladder at the far right corner
  for (const dx of [0, 0.42]) { tube(b, [px1 - 0.7 + dx, -0.6, pz0 + 0.12], [px1 - 0.7 + dx, 0.7, pz0 + 0.12], 0.022, 0.022, gloss("wpSteel", "#c8d0d8", 90, "#ffffff")); tube(b, [px1 - 0.7 + dx, 0.7, pz0 + 0.12], [px1 - 0.7 + dx, 0.75, pz0 - 0.2], 0.022, 0.022, gloss("wpSteel", "#c8d0d8", 90, "#ffffff")); }
  // the back of the house: warm plaster, the kitchen window (curtains inside), the back door, the eave
  const hw = sm("wpHouse", plasterWall("wpHouseP", "#f2c88a", { stripe: "#e8b878", stripeW: 60 }), 1, 1);
  b.add(wallZ(X - 7, X + 7, 0, 3.3, -6.2), hw);
  bevel(b, X - 7.2, 3.2, -6.6, X + 7.2, 3.45, -5.8, col("wpEave", "#c8583a"), 0.03);
  picture(R, "wpHouseWin", 360, 300, (p) => { p.poly([[8, 8], [352, 8], [352, 292], [8, 292]], "#fbf8f0", 12); const g = p.g; g.fillStyle = "#a8d8f0"; g.fillRect(24, 24, 312, 252); g.fillStyle = "#f2d24a"; g.fillRect(24, 24, 60, 252); g.fillRect(276, 24, 60, 252); g.fillStyle = "#e8a87e"; g.fillRect(84, 200, 192, 76); p.stroke([[180, 24], [180, 150]], 8, "#fbf8f0"); p.stroke([[24, 150], [336, 150]], 8, "#fbf8f0"); }, [X - 2.0, 1.65, -6.17], 1.5, 1.25);
  bevel(b, S.DOOR_P[0] - 0.55, 0, -6.22, S.DOOR_P[0] + 0.55, 2.2, -6.1, col("wpBackDoorF", "#fbf8f0"), 0.02);
  picture(R, "wpBackDoor", 200, 400, (p) => { const g = p.g; g.fillStyle = "#5a7a9a"; g.fillRect(0, 0, 200, 400); g.fillStyle = "rgba(200,235,255,0.5)"; g.fillRect(20, 20, 160, 300); p.stroke([[100, 20], [100, 320]], 6, "#fbf8f0"); g.fillStyle = "#d8b04a"; g.beginPath(); g.arc(170, 220, 8, 0, 7); g.fill(); }, [S.DOOR_P[0], 1.05, -6.08], 0.95, 2.05);
  // the fences on the two sides (vertical boards) and a hedge
  const fence = sm("wpFence", planksRelief("wpFenceP", ["#e8c896", "#dcb884", "#f0d4a4"], { rows: 14 }), 1, 1);
  for (const x of [X - 6.9, X + 6.9]) b.add(quad(V(x, 0, x < X ? 7 : -6.2), V(x, 0, x < X ? -6.2 : 7), V(x, 1.9, x < X ? -6.2 : 7), V(x, 1.9, x < X ? 7 : -6.2), 13.2 / 2, 1.9 / 2), fence);
  for (let i = 0; i < 26; i++) far.add(new THREE.SphereGeometry(1, 10, 8).scale(1.1, 0.9 + 0.4 * hh(i, 2), 0.9), col("wpHedge" + (i % 2), i % 2 ? "#4a9a4a" : "#5aaa52"), T4(X - 13 + i * 1.0 + 0.4 * hh(i, 3), 1.6 + 0.3 * hh(i, 4), -7.2));
  // a palm behind the right side of the deck
  { const trunk = col("wpPalm", "#a07a4a"), leaf = col("wpFrond", "#3f9a4a"), leaf2 = col("wpFrond2", "#5ab04a"), base: V3 = [X + 5.4, 0, -4.6];
    let p0 = base; for (let i = 0; i < 7; i++) { const p1: V3 = [base[0] + 0.12 * Math.sin(i * 0.5) * i * 0.3, (i + 1) * 0.55, base[2]]; tube(b, p0, p1, 0.17 - i * 0.012, 0.15 - i * 0.012, trunk, 10); b.add(new THREE.TorusGeometry(0.15 - i * 0.012, 0.025, 6, 14).rotateX(Math.PI / 2).translate(p1[0], p1[1] - 0.04, p1[2]), col("wpPalmRing", "#8a6238")); p0 = p1; }
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; for (let s = 0; s < 4; s++) { const r = 0.4 + s * 0.45, y = 3.9 + 0.35 * s - 0.22 * s * s; b.add(new THREE.SphereGeometry(1, 10, 6).scale(0.34, 0.06, 0.16), k % 2 ? leaf : leaf2, new THREE.Matrix4().makeRotationY(-a).setPosition(p0[0] + r * Math.cos(a), y, p0[2] + r * Math.sin(a))); } } }
  // two loungers and an umbrella, a snack table with bowls and cups, a speaker, potted plants by the door
  const lounger = (x: number, z: number, yaw: number) => { const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), cb = new Batch(), frm = col("wpLoungerF", "#fbf8f0"), pad = col("wpLoungerP", "#3fb8a0");
    bevel(cb, -0.35, 0.28, -0.95, 0.35, 0.36, 0.55, pad, 0.04); for (const sx of [-1, 1]) for (const sz of [-1, 1]) bevel(cb, sx * 0.3 - 0.03, 0, sz * 0.8 - 0.03, sx * 0.3 + 0.03, 0.3, sz * 0.8 + 0.03, frm, 0.01);
    cb.add(new RoundedBoxGeometry(0.7, 0.08, 0.7, 2, 0.03).rotateX(-0.9).translate(0, 0.6, -1.1), pad);
    const g = new THREE.Group(); cb.build(g); g.applyMatrix4(m); R.add(g); };
  lounger(X + 3.6, -3.6, 0.15); lounger(X + 4.6, -3.4, -0.1);
  tube(b, [X + 4.1, 0, -4.4], [X + 4.1, 2.4, -4.4], 0.03, 0.03, col("wpPole", "#fbf8f0"));
  { const um = new THREE.ConeGeometry(1.35, 0.5, 12, 1, true).translate(X + 4.1, 2.45, -4.4); b.add(um, twoTone(new THREE.MeshLambertMaterial({ map: ctex("wpUmb", 512, 64, (g) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#fbf8f0" : "#e8483a"; g.fillRect(i * 512 / 12, 0, 512 / 12 + 1, 64); } }), side: THREE.DoubleSide }))); }
  const Tx = X - 3.9, Tz = -3.4;
  bevel(b, Tx - 0.75, 0.72, Tz - 0.4, Tx + 0.75, 0.76, Tz + 0.4, col("wpSnackTop", "#fbf8f0"), 0.02);
  b.add(new THREE.BoxGeometry(1.5, 0.3, 0.8).translate(Tx, 0.57, Tz), twoTone(new THREE.MeshLambertMaterial({ map: ctex("wpCloth", 256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#fbf8f0" : "#3f7ac8"; g.fillRect(i * 32, 0, 33, 64); } }) })));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bevel(b, Tx + sx * 0.68 - 0.02, 0, Tz + sz * 0.33 - 0.02, Tx + sx * 0.68 + 0.02, 0.42, Tz + sz * 0.33 + 0.02, col("wpSnackLeg", "#8a5634"), 0.01);
  for (let k = 0; k < 3; k++) { const x = Tx - 0.45 + k * 0.45; b.add(lathe([[0, 0], [0.12, 0], [0.17, 0.08], [0, 0.04]], 20).translate(x, 0.76, Tz), col("wpSBowl" + k, ["#f2c94a", "#e8483a", "#3fb8a0"][k])); b.add(new THREE.SphereGeometry(0.13, 14, 8).scale(1, 0.4, 1).translate(x, 0.82, Tz), col("wpFood" + k, ["#fbf6ea", "#f2a03a", "#8ad04a"][k])); }
  for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.04, 0.032, 0.12, 12).translate(Tx - 0.5 + k * 0.25, 0.82, Tz + 0.28), col("wpCup" + (k % 3), ["#e8483a", "#3f7ac8", "#f2c94a"][k % 3]));
  bevel(b, Tx + 0.95, 0, Tz - 0.15, Tx + 1.3, 0.55, Tz + 0.15, col("wpSpeaker", "#2a2d3a"), 0.03);
  for (const y of [0.15, 0.38]) b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16).rotateX(Math.PI / 2).translate(Tx + 1.125, y, Tz + 0.16), col("wpCone", "#5a5f72"));
  for (const x of [S.DOOR_P[0] - 0.9, S.DOOR_P[0] + 0.9]) { b.add(lathe([[0, 0], [0.22, 0], [0.26, 0.45], [0, 0.45]], 18).translate(x, 0, -5.8), col("wpBigPot", "#e8742c")); for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(0.2, 10, 8).scale(1, 1.5, 0.6), col("wpLeaf" + (k % 2), k % 2 ? "#3f9a4a" : "#5ab05a"), new THREE.Matrix4().makeRotationY(k * 0.9).setPosition(x + 0.18 * Math.cos(k * 0.9), 0.8 + 0.1 * (k % 3), -5.8 + 0.18 * Math.sin(k * 0.9))); }
  // towels and flip-flops on the near deck
  bevel(b, X - 1.6, 0.0, 2.3, X - 0.6, 0.03, 2.8, col("wpTowel", "#f2c94a"), 0.01);
  for (const dx of [0, 0.14]) b.add(new THREE.CapsuleGeometry(0.05, 0.14, 4, 10).rotateX(Math.PI / 2).scale(1, 0.25, 1).translate(X + 0.9 + dx, 0.012, 2.5), col("wpFlop", "#e84a8a"));
  // string lights from the eave to two poles at the front corners
  const bulbs: THREE.Sprite[] = [], wire = col("wpWire", "#3a3040");
  for (const [x0, x1] of [[X - 6.5, X + 0.2], [X - 0.2, X + 6.5]] as const) {
    const a: V3 = [x0 < X ? X - 6.5 : X + 6.5, 3.15, -6.0], c: V3 = [x0 < X ? X - 3.5 : X + 3.5, 2.85, 3.5];
    tube(b, [c[0], 0, c[2]], [c[0], 2.95, c[2]], 0.035, 0.03, col("wpLightPole", "#5a3a26"));
    for (let i = 0; i < 12; i++) { const t0 = i / 12, t1 = (i + 1) / 12, sag = (t: number) => -0.6 * 4 * t * (1 - t); const P0: V3 = [a[0] + (c[0] - a[0]) * t0, a[1] + (c[1] - a[1]) * t0 + sag(t0), a[2] + (c[2] - a[2]) * t0], P1: V3 = [a[0] + (c[0] - a[0]) * t1, a[1] + (c[1] - a[1]) * t1 + sag(t1), a[2] + (c[2] - a[2]) * t1];
      tube(b, P0, P1, 0.008, 0.008, wire, 4);
      const cc = [[1.0, 0.85, 0.3], [1.0, 0.45, 0.35], [0.45, 0.8, 1.0]][i % 3] as [number, number, number];
      const bm = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(cc[0] * 1.6, cc[1] * 1.6, cc[2] * 1.6) })); bm.position.set(P1[0], P1[1] - 0.07, P1[2]); bm.layers.set(NOINK); R.add(bm);
      bulbs.push(glowSprite(R, [P1[0], P1[1] - 0.07, P1[2]], 0.35, cc, 0.5)); }
    void x1;
  }
  // a floating donut ring in the pool
  const ring = new THREE.Group(); { const rg = new THREE.TorusGeometry(0.38, 0.15, 12, 28).rotateX(Math.PI / 2); const m = twoTone(new THREE.MeshLambertMaterial({ map: ctex("wpRing", 256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#fbf8f0" : "#f26a9a"; g.fillRect(i * 32, 0, 33, 64); } }) }));
    const mesh = new THREE.Mesh(rg, m); mesh.castShadow = true; ring.add(mesh); hullOf(ring, rg, 0.03); ring.position.set(X + 1.7, P.water + 0.05, 0.4); R.add(ring); }
  // balloons by the door and the snack table, bunting on the house, the POOL PARTY! banner
  balloons(R, b, [S.DOOR_P[0] - 0.9, 0.45, -5.8], 5, 2, 1.4); balloons(R, b, [Tx + 0.7, 0.76, Tz], 4, 4, 1.0); balloons(R, b, [X - 6.4, 0, 1.0], 5, 6, 1.6);
  bunting(b, [X - 6.8, 3.05, -6.05], [X + 6.8, 3.05, -6.05], 26, 0.35);
  picture(R, "wpBanner", 900, 220, (p) => { p.poly([[10, 20], [890, 20], [870, 200], [30, 200]], "#f2c94a", 12); txt2(p, "POOL PARTY!", 450, 112, 130, "#e8483a"); }, [X + 0.2, 2.55, -6.15], 3.2, 0.78);
  { const fg = new THREE.Group(); far.build(fg, false); R.add(fg); }
  b.build(R);
  return { water: wt, ring, bulbs };
};

// ---------------- MACRO: the giant port ----------------
type MacroRig = { heap: THREE.InstancedMesh; gin: THREE.Mesh[]; gout: THREE.Mesh; gst: THREE.Mesh[]; loose: THREE.InstancedMesh };
const GRAIN = new THREE.CapsuleGeometry(0.028, 0.1, 6, 12).rotateZ(Math.PI / 2).scale(1, 0.9, 1);
const buildMacro = (R: THREE.Object3D): MacroRig => {
  const b = new Batch(), X = S.MX, M = S.MPH;
  // the table: giant planks; a far wall in the kitchen's blue with a bright window glow
  b.add(floorQ(X - 8, X + 8, -9, 6, 0, 16 / 3.2, 15 / 3.2), sm("wpMacroTable", planksRelief("wpMacroTableP", ["#c8884a", "#b87a40", "#d4945a"], { rows: 6 }), 1, 1));
  b.add(wallZ(X - 12, X + 12, 0, 8, -9), sm("wpWall", plasterWall("wpWallP", "#a8d8f0", { stripe: "#9ccfe8", stripeW: 40 }), 1, 1));
  picture(R, "wpMacroWin", 300, 240, (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, "#bfe4fa"); gr.addColorStop(1, "#fff4d8"); g.fillStyle = gr; g.fillRect(0, 0, 300, 240); }, [X + 1.6, 2.6, -8.98], 3.6, 2.6, 0, 0xffffff, true);
  // the phone, lying flat, port end toward the lens
  const body = new RoundedBoxGeometry(M.w, M.t, M.l, 4, M.t / 2.05).translate(X, M.t / 2, -M.l / 2);
  b.add(body, gloss("wpPhoneBig", "#2c3040", 70, "#9aa0b8")); hullOf(R, body, 0.008);
  b.add(new THREE.BoxGeometry(M.w * 0.86, 0.004, M.l * 0.9).translate(X, M.t + 0.001, -M.l / 2), gloss("wpScreenBig", "#151824", 120, "#ffffff"));
  // the port: a dark rounded slot with a tongue of contacts inside; speaker and mic holes either side
  { const slot = new RoundedBoxGeometry(0.34, 0.06, 0.04, 2, 0.028).translate(X, M.t / 2, 0.002); b.add(slot, col("wpSlot", "#08090e"));
    b.add(new THREE.BoxGeometry(0.22, 0.012, 0.03).translate(X, M.t / 2, 0.012), col("wpTongue", "#c8a24a"));
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 10).rotateX(Math.PI / 2).translate(X + s * (0.3 + i * 0.045), M.t / 2, 0.004), col("wpHole", "#08090e")); }
  // the heap of rice round it (L7), giant grains
  const riceM = twoTone(new THREE.MeshPhongMaterial({ color: "#f2e8d0", specular: "#ffffff", shininess: 60 })); riceM.name = "wpGrain";
  const n = 420, heap = new THREE.InstancedMesh(GRAIN, riceM, n), o = new THREE.Object3D();
  let k = 0;
  for (let i = 0; k < n && i < 5000; i++) {
    const x = X + (hh(i, 1) - 0.5) * 4.4, z = -3.2 + hh(i, 2) * 4.8, onPhone = Math.abs(x - X) < M.w / 2 + 0.05 && z < 0.02;
    const nearPort = Math.abs(x - X) < 0.24 && z > 0 && z < 0.32;   // keep the port itself in view
    if (nearPort) continue;
    const dy = Math.max(0, 0.22 - 0.08 * Math.hypot((x - X) * 0.6, z + 1.0)) * (0.5 + 0.5 * hh(i, 3)) + (onPhone ? M.t : 0);
    if (z > 1.0 || (z > 0.28 && Math.abs(x - X) < 1.0) || (z > 0.25 && hh(i, 4) > 0.5)) continue;
    o.position.set(x, 0.02 + dy, z); o.rotation.set(hh(i, 5) * 0.8, hh(i, 6) * Math.PI, hh(i, 7) * 0.8); o.scale.setScalar(0.9 + 0.2 * hh(i, 8)); o.updateMatrix(); heap.setMatrixAt(k++, o.matrix);
  }
  heap.count = k; heap.castShadow = true; heap.receiveShadow = true; R.add(heap);
  // loose grains on the bare table (L11, L14)
  const loose = new THREE.InstancedMesh(GRAIN, riceM, 14); for (let i = 0; i < 14; i++) { const a = hh(i, 11) * Math.PI * 2, r = 0.9 + 1.6 * hh(i, 12); o.position.set(X + Math.cos(a) * r, 0.03, Math.min(0.35, 0.3 + Math.sin(a) * r * 0.6)); o.rotation.set(0, hh(i, 13) * 3, 0); o.scale.setScalar(1); o.updateMatrix(); loose.setMatrixAt(i, o.matrix); } loose.castShadow = true; R.add(loose);
  const grain = () => { const m = new THREE.Mesh(GRAIN, riceM); m.castShadow = true; m.receiveShadow = true; R.add(m); hullOf(m, GRAIN, 0.12).position.set(0, 0, 0); return m; };
  const gin = [grain(), grain(), grain()], gout = grain(), gst = [grain(), grain()];
  b.build(R);
  return { heap, gin, gout, gst, loose };
};
const buildCut = (_R: THREE.Object3D) => { /* the explainer is an fx card (cast.ts) */ };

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
  private sets = new Map<string, THREE.Group>();
  private k: KitchenRig; private p: PoolRig; private mc: MacroRig;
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
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.0, 1.0, 1.04), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(S.PX + Math.cos(a) * d, 45 + (i % 4) * 26, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    const set = <T>(k: string, f: (g: THREE.Group) => T): T => { const g = new THREE.Group(); this.sets.set(k, g); R.add(g); return f(g); };
    this.k = set("KITCHEN", buildKitchen); this.p = set("POOL", buildPool); this.mc = set("MACRO", buildMacro); set("CUT", buildCut);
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
    cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
    const fl = Lp.flat ?? [1, 1, 1];
    for (const m of this.clouds) { m.visible = at === "POOL"; m.lookAt(cam.position.x, m.position.y, cam.position.z); }
    for (const p of PICS) p.m.color.setRGB(p.base.r * fl[0], p.base.g * fl[1], p.base.b * fl[2]);
    CARD_K.uGain.value = Lp.charGain ?? 1.03; CARD_K.uTintK.value = Lp.charTintK ?? 0.55;
    Fx.tint.setRGB(1, 1, 1);

    // ---- the moving parts of the current place ----
    const fs = id === S.COVER_ID ? S.COVER_STAGE : f;
    for (const [k, g] of this.sets) g.visible = k === at;
    if (at === "KITCHEN") {
      const kr = this.k, lamp = light === "lamp" || light === "night";
      const view = lamp ? "night" : id === 6 || id === 8 ? "dawn" : "day";
      for (const k in kr.views) kr.views[k].visible = k === view;
      const hrs = S.clockAt(id, fs);
      kr.minH.rotation.z = -((hrs % 1) * Math.PI * 2); kr.hourH.rotation.z = -(((hrs % 12) / 12) * Math.PI * 2);
      // the phone on the sill: there from the moment he lets go (L2) until the buddy has it for the call (L16)
      const onSill = (id === 2 && fs >= S.ON_SILL) || id === 5 || id === 6 || id === 8 || (id === 12 && fs < S.CALL0);
      kr.sill.G.visible = onSill;
      const lit = (id === 8 && fs >= S.LIGHTS_UP) || id === 12;
      (kr.sill.scr.material as THREE.MeshBasicMaterial).map = lit ? kr.sill.tex.morning : kr.sill.tex.dead;
      const gk = id === 8 ? S.ramp(fs, S.LIGHTS_UP - 2, S.LIGHTS_UP + 6) : lit ? 1 : 0;
      (kr.sill.scr.material as THREE.MeshBasicMaterial).color.setScalar(lit ? 0.55 + 0.45 * gk : 1);
      (kr.sillGlow.material as THREE.SpriteMaterial).opacity = 0.7 * gk; kr.sillGlow.visible = onSill && gk > 0.01;
      // the curtains in the breeze (stronger with the window open at night and in L15)
      const br = id === 5 || id === 12 ? 1.6 : 0.8;
      kr.curtains.forEach((g, i) => { g.rotation.x = -0.06 * br * (0.6 + 0.4 * Math.sin(t * 1.3 + i)) - 0.03 * br * Math.sin(t * 3.1 + i * 2); g.rotation.z = (i ? -1 : 1) * 0.04 * br * Math.sin(t * 1.7 + i); });
      // the sack: on the counter until dinner; shaking (L4), a bump when the phone lands, a bounce while rice pours in (L6)
      kr.bag.visible = id !== 13;
      const shk = id === 3 ? S.shakeK(fs) : 0, bump = id === 3 && fs >= S.DUMP && fs < S.DUMP + 8 ? Math.sin((fs - S.DUMP) * 1.4) * (1 - (fs - S.DUMP) / 8) : 0;
      const pour = id === 3 && fs >= S.POUR0 + 8 && fs < S.POUR1 ? 0.012 * Math.sin(fs * 0.9) : 0;
      const dig = id === 5 && S.DIG.some((d) => fs >= d && fs < d + 18) ? 0.015 * Math.sin(fs * 1.3) : 0;
      kr.bag.position.set(S.BAG[0] + 0.035 * shk, S.BAG[1] + 0.02 * Math.abs(shk) + 0.01 * Math.abs(bump) + pour, S.BAG[2]);
      kr.bag.rotation.set(0.02 * bump, 0, 0.14 * shk + 0.04 * bump + dig);
      kr.lampGlow.visible = lamp; kr.lampPool.visible = lamp; (kr.bulb.material as THREE.MeshBasicMaterial).color.setRGB(lamp ? 2.4 : 1.1, lamp ? 1.9 : 1.0, lamp ? 1.2 : 0.8);
      const morning = id === 6 || id === 8 || id === 12;
      kr.shaft.visible = morning; kr.motes.pts.visible = morning; kr.motes.update(f);
      kr.tableSack.visible = id === 13; kr.tablePhone.visible = id === 13;
    } else if (at === "POOL") {
      const pr = this.p;
      pr.water.offset.set(0.03 * t, 0.02 * Math.sin(t * 0.4));
      pr.ring.position.y = S.POOL.water + 0.05 + 0.015 * Math.sin(t * 2.2); pr.ring.rotation.y = 0.15 * t; pr.ring.rotation.z = 0.04 * Math.sin(t * 1.7);
      pr.bulbs.forEach((s2, i) => { (s2.material as THREE.SpriteMaterial).opacity = 0.35 + 0.15 * Math.sin(t * 3 + i); });
    } else if (at === "MACRO") {
      const m = this.mc, X = S.MX, mt = S.MPH.t / 2;
      m.heap.visible = id === 4; m.loose.visible = id !== 4;
      // L7: three grains slide from the heap edge into the slot (they shrink into it)
      const slide = (g: THREE.Mesh, f0: number, from: V3, slot: number) => {
        const u = S.clamp01((fs - f0) / 14), into = S.clamp01((fs - f0 - 10) / 8);
        g.visible = into < 1;
        g.position.set(from[0] + (X + slot - from[0]) * S.smooth(u), from[1] + (mt - from[1]) * S.smooth(u), from[2] + (0.01 - from[2]) * S.smooth(u) - 0.06 * into);
        g.rotation.set(0, Math.PI / 2 * (1 - u) + 0.0, 0); g.scale.setScalar(1 - 0.5 * into);
      };
      m.gin.forEach((g) => { g.visible = false; }); m.gst.forEach((g) => { g.visible = false; }); m.gout.visible = false;
      if (id === 4) { const from: V3[] = [[X - 0.32, 0.12, 0.28], [X + 0.3, 0.1, 0.3], [X - 0.05, 0.16, 0.34]]; m.gin.forEach((g, i) => slide(g, S.GRAIN_IN[i], from[i], (i - 1) * 0.08)); }
      if (id === 10) { const from: V3[] = [[X - 0.25, 0.04, 0.4], [X + 0.22, 0.04, 0.42]]; m.gst.forEach((g, i) => slide(g, S.DUST0 + 8 + i * 9, from[i], (i ? 1 : -1) * 0.05)); }
      if (id === 7) {
        // L11b: it pops out of the slot, drops to the table and rolls toward the lens
        const u = (fs - S.ROLL0) / S.FPS, g = m.gout;
        g.visible = true;
        if (u < 0) { g.position.set(X + 0.02, mt, -0.01); g.rotation.set(0, Math.PI / 2, 0); }
        else { const z = 0.02 + 0.24 * u + 0.05 * Math.min(u, 0.3), y = Math.max(0.03, mt + 0.6 * u - 4.9 * u * u); g.position.set(X + 0.02 + 0.05 * u, y, Math.min(z, 0.62)); g.rotation.set(-z / 0.03, Math.PI / 2, 0); }
      }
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
      a.setGeo(p.geo);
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
    void rr;
    return focus;
  }
}
export type { V3 };
