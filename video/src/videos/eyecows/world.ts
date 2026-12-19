// "Why He Painted Eyes on His Cows' Butts" as one three.js scene with three places, far apart on the map (story.ts lists
// them): the village edge in dry savanna (the farmer's herd by his round hut, the tall grass and an acacia behind them,
// the MISSING board, the snapped rope's stake, the neighbour's thorn-fence ring and his hut, hills in the haze), the
// kitchen of the cookie analogy, and the explainer card. Only the place of the current shot is visible.
// Ground, walls and thatch use Look v2 painters with relief; hero props (the paint bucket, the fence, the cookie jar)
// are big, rounded, outlined and contrast with what is behind them (RETENTION.md 4f).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam, Batch, quad } from "./build";
import { ctex, cloudHD } from "./paint";
import { plasterWall, planksRelief, surf, surfRep, Surface } from "../../shared/surface";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { CARD_K } from "./cardshade";
import { Pen } from "./toon";
import { txt } from "./ftoon";
import { missingBoard, keepOut } from "./stoon";
import * as S from "./story";
import { SHOTS, camAt, ShotDef, V3, KX, MX } from "./story";

// ---------------- assets (everything is built here) ----------------
let kitP: Promise<Kit> | null = null;
export const loadKit = () => { if (!kitP) kitP = Promise.resolve({} as Kit); return kitP; };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const glowTex = () => ctex("softGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

// ---------------- relief painters of this short (same recipe as shared/surface.ts) ----------------
const rcache = new Map<string, Surface>();
const normalFrom = (hc: HTMLCanvasElement, strength: number) => {
  const w = hc.width, h = hc.height, src = hc.getContext("2d")!.getImageData(0, 0, w, h).data;
  const H = (x: number, y: number) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  const out = document.createElement("canvas"); out.width = w; out.height = h;
  const g = out.getContext("2d")!, im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y - 1) + 2 * H(x + 1, y) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x - 1, y) + H(x - 1, y + 1));
    const dy = (H(x - 1, y + 1) + 2 * H(x, y + 1) + H(x + 1, y + 1)) - (H(x - 1, y - 1) + 2 * H(x, y - 1) + H(x + 1, y - 1));
    let nx = -dx * strength, ny = dy * strength, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    const i = (y * w + x) * 4; d[i] = Math.round((nx * 0.5 + 0.5) * 255); d[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); d[i + 2] = Math.round((nz * 0.5 + 0.5) * 255); d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return out;
};
const relief = (key: string, S2: number, strength: number, scale: number, paint: (hg: CanvasRenderingContext2D, cg: CanvasRenderingContext2D) => void): Surface => {
  let s = rcache.get(key); if (s) return s;
  const mk = () => { const c = document.createElement("canvas"); c.width = c.height = S2; return c; };
  const hc = mk(), cc = mk(), hg = hc.getContext("2d")!, cg = cc.getContext("2d")!;
  hg.fillStyle = "rgb(128,128,128)"; hg.fillRect(0, 0, S2, S2);
  paint(hg, cg);
  const t = (c: HTMLCanvasElement, srgb: boolean) => { const x = new THREE.CanvasTexture(c); x.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 16; return x; };
  s = { map: t(cc, true), normalMap: t(normalFrom(hc, strength), false), normalScale: new THREE.Vector2(scale, scale) };
  rcache.set(key, s); return s;
};
/** wrap-around draw: fn(x, y) is called for the 9 tiles round a point so marks tile seamlessly */
const wrap = (S2: number, x: number, y: number, fn: (x: number, y: number) => void) => { for (const ox of [-S2, 0, S2]) for (const oy of [-S2, 0, S2]) fn(x + ox, y + oy); };
/** dry savanna ground: golden-green grass, worn sandy patches, three sizes of detail (patches, tufts, grit) */
const savanna = (key: string) => relief(key, 1024, 1.8, 0.9, (hg, cg) => {
  const S2 = 1024;
  cg.fillStyle = "#c9bd6a"; cg.fillRect(0, 0, S2, S2);
  for (let i = 0; i < 28; i++) { const x = hh(i, 1) * S2, y = hh(i, 2) * S2, r = S2 * (0.06 + 0.12 * hh(i, 3)), dirt = i % 3 === 0;
    wrap(S2, x, y, (X, Y) => { const g = cg.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, dirt ? "rgba(222,190,130,0.75)" : "rgba(150,170,70,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); cg.fillStyle = g; cg.fillRect(X - r, Y - r, 2 * r, 2 * r);
      const gh = hg.createRadialGradient(X, Y, 0, X, Y, r); gh.addColorStop(0, dirt ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.12)"); gh.addColorStop(1, "rgba(0,0,0,0)"); hg.fillStyle = gh; hg.fillRect(X - r, Y - r, 2 * r, 2 * r); }); }
  // grass tufts: little fans of blades in 3 tones, raised in the height field
  for (let i = 0; i < 1500; i++) {
    const x = hh(i, 7) * S2, y = hh(i, 8) * S2, n = 4 + Math.floor(hh(i, 9) * 4), L = 10 + 16 * hh(i, 10), tone = i % 3;
    const col = ["#a8a040", "#d8cc78", "#8a8a34"][tone];
    wrap(S2, x, y, (X, Y) => { if (X < -40 || Y < -40 || X > S2 + 40 || Y > S2 + 40) return; for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (k - n / 2) * 0.28 + 0.2 * (hh(i, k) - 0.5);
      for (const [g, c, w] of [[cg, col, 2.2], [hg, "rgba(255,255,255,0.35)", 3]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * L * 0.5, Y + Math.sin(a) * L * 0.6, X + Math.cos(a) * L, Y + Math.sin(a) * L); g.stroke(); } } });
  }
  // grit and small pebbles
  for (let i = 0; i < 5000; i++) { const x = hh(i, 21) * S2, y = hh(i, 22) * S2, s = 1 + 2 * hh(i, 23), up = i % 2 === 0; cg.fillStyle = up ? "rgba(255,248,220,0.18)" : "rgba(80,60,30,0.14)"; cg.fillRect(x, y, s, s); hg.fillStyle = up ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"; hg.fillRect(x, y, s, s); }
  for (let i = 0; i < 90; i++) { const x = hh(i, 31) * S2, y = hh(i, 32) * S2, r = 3 + 5 * hh(i, 33); wrap(S2, x, y, (X, Y) => { cg.fillStyle = "#b8a888"; cg.beginPath(); cg.ellipse(X, Y, r * 1.3, r, 0, 0, 7); cg.fill(); cg.fillStyle = "rgba(255,250,235,0.5)"; cg.beginPath(); cg.ellipse(X - r * 0.3, Y - r * 0.3, r * 0.5, r * 0.35, 0, 0, 7); cg.fill(); hg.fillStyle = "rgba(255,255,255,0.4)"; hg.beginPath(); hg.ellipse(X, Y, r * 1.3, r, 0, 0, 7); hg.fill(); }); }
});
/** a thatched roof: bundles of golden straw in overlapping rows, dark gaps between rows */
const thatch = (key: string, base: string) => relief(key, 512, 2.2, 1.0, (hg, cg) => {
  const S2 = 512; cg.fillStyle = base; cg.fillRect(0, 0, S2, S2);
  for (let row = 0; row < 8; row++) {
    const y0 = row * 64;
    cg.fillStyle = "rgba(60,40,10,0.35)"; cg.fillRect(0, y0 + 56, S2, 8); hg.fillStyle = "rgb(60,60,60)"; hg.fillRect(0, y0 + 56, S2, 8);
    for (let i = 0; i < 220; i++) { const x = hh(i + row * 300, 3) * S2, L = 40 + 24 * hh(i, row), c = ["#e8c870", "#c8a048", "#f4dc90", "#b08a38"][i % 4];
      for (const [g, col, w] of [[cg, c, 2], [hg, "rgba(255,255,255,0.5)", 2.5]] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y0 + 2); g.lineTo(x + 3 * (hh(i, 9) - 0.5), y0 + L); g.stroke(); } }
  }
});
/** kitchen floor: big two-colour terracotta and cream tiles with soft grout */
const tiles = (key: string) => relief(key, 512, 1.6, 0.8, (hg, cg) => {
  const S2 = 512, n = 4, s = S2 / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = (i + j) % 2 ? "#e8d6b4" : "#d8885a"; cg.fillStyle = c; cg.fillRect(i * s, j * s, s, s);
    const g = cg.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, "rgba(255,250,235,0.12)"); g.addColorStop(1, "rgba(60,30,10,0.08)"); cg.fillStyle = g; cg.fillRect(i * s, j * s, s, s);
    hg.fillStyle = "rgb(150,150,150)"; hg.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
  cg.strokeStyle = "rgba(120,90,60,0.6)"; cg.lineWidth = 5; for (let k = 0; k <= n; k++) { cg.beginPath(); cg.moveTo(k * s, 0); cg.lineTo(k * s, S2); cg.stroke(); cg.beginPath(); cg.moveTo(0, k * s); cg.lineTo(S2, k * s); cg.stroke(); }
});

// ---------------- materials ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru: number, rv: number, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => surf(surfRep(s, ru, rv), extra));
const mats = new Map<string, THREE.Material>();
const gloss = (key: string, c: string, shine = 60, spec = "#c8c8d0", map?: THREE.Texture) => { let m = mats.get(key); if (!m) { m = twoTone(new THREE.MeshPhongMaterial({ color: c, specular: spec, shininess: shine, map: map ?? null })); m.name = key; mats.set(key, m); } return m as THREE.MeshPhongMaterial; };

// ---------------- geometry helpers ----------------
const HULL = new THREE.MeshBasicMaterial({ color: "#241726", side: THREE.BackSide });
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
const flatGlow = (R: THREE.Object3D, at: V3, w: number, h: number, c: [number, number, number], op = 1) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(...c), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.set(...at); m.layers.set(NOINK); R.add(m); return m;
};

// ---------------- grass clumps (lit, swaying cards) ----------------
/** a clump of dry grass blades, 512 x 512 (the base at the bottom middle); tall = long arching blades */
const grassTex = (v: number, tall: boolean) => ctex(`ecGrass${v}${tall ? "T" : "S"}`, 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512);
  const n = tall ? 34 : 26, tones = [["#c9a94a", "#e8d27a", "#9a8a32"], ["#b8b04a", "#dcd486", "#8a8430"], ["#d0b058", "#f0dc90", "#a88a38"]][v % 3];
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const x0 = 256 + (hh(i, v + 1) - 0.5) * (tall ? 200 : 260), lean = (hh(i, v + 2) - 0.5) * 1.6 + (x0 - 256) / 200, L = (tall ? 330 : 180) + (tall ? 160 : 90) * hh(i, v + 3);
    const tx = x0 + lean * L * 0.45, ty = 510 - L, cx = x0 + lean * L * 0.12, cy = 510 - L * 0.6, w = (tall ? 13 : 11) * (0.7 + 0.5 * hh(i, v + 4));
    g.beginPath(); g.moveTo(x0 - w, 512); g.quadraticCurveTo(cx - w * 0.6, cy, tx, ty); g.quadraticCurveTo(cx + w * 0.6, cy, x0 + w, 512); g.closePath();
    if (pass === 0) { g.lineWidth = 7; g.strokeStyle = "#3a2a1e"; g.lineJoin = "round"; g.stroke(); }
    else { const gr = g.createLinearGradient(0, 512, 0, ty); gr.addColorStop(0, tones[2]); gr.addColorStop(0.55, tones[i % 2 ? 0 : 1]); gr.addColorStop(1, tones[1]); g.fillStyle = gr; g.fill(); }
  }
  // seed heads on the tall clumps
  if (tall) for (let i = 0; i < 9; i++) { const x = 140 + 230 * hh(i, v + 9), y = 40 + 120 * hh(i, v + 10); g.fillStyle = "#f2dc96"; g.strokeStyle = "#3a2a1e"; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 9, 26, 0.3 * (hh(i, 11) - 0.5), 0, 7); g.fill(); g.stroke(); }
});
type Clump = { m: THREE.Group; ph: number; amp: number };
const GRASS_GEO = (() => { const a = new THREE.PlaneGeometry(1, 1); a.translate(0, 0.5, 0); return a; })();
const grassMat = (v: number, tall: boolean) => { const key = `ecGrassM${v}${tall}`; let m = mats.get(key); if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ map: grassTex(v, tall), alphaTest: 0.5, side: THREE.DoubleSide })); mats.set(key, m); } return m; };
const clump = (R: THREE.Object3D, list: Clump[], x: number, z: number, h: number, seed: number, tall: boolean) => {
  const G = new THREE.Group(), m = grassMat(seed % 3, tall);
  for (let k = 0; k < 2; k++) { const q = new THREE.Mesh(GRASS_GEO, m); q.scale.set(h * 1.05, h, 1); q.rotation.y = hh(seed, 5) * Math.PI + (k * Math.PI) / 2; q.receiveShadow = true; q.castShadow = false; q.layers.set(NOINK); G.add(q); }
  G.position.set(x, 0, z); R.add(G); list.push({ m: G, ph: hh(seed, 7) * 6.28, amp: tall ? 0.06 : 0.04 });
};

// ---------------- FARM ----------------
/** an acacia: a forked leaning trunk and a broad flat umbrella canopy */
const acacia = (b: Batch, x: number, z: number, s: number, seed: number) => {
  const bark = col("ecBark", "#6a4a32"), leaf = col("ecLeaf" + (seed % 2), seed % 2 ? "#5e8a3a" : "#6a943e"), leafD = col("ecLeafD", "#4a7430");
  const trunk = (a: V3, c: V3, r0: number, r1: number) => { const d = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]), L = d.length(); b.add(new THREE.CylinderGeometry(r1, r0, L, 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), bark); };
  const top = 3.6 * s;
  trunk([x, 0, z], [x + 0.3 * s, 1.9 * s, z], 0.22 * s, 0.16 * s);
  trunk([x + 0.3 * s, 1.9 * s, z], [x - 0.9 * s, top, z - 0.2 * s], 0.15 * s, 0.07 * s);
  trunk([x + 0.3 * s, 1.9 * s, z], [x + 1.3 * s, top - 0.2 * s, z + 0.2 * s], 0.14 * s, 0.07 * s);
  trunk([x + 0.3 * s, 1.9 * s, z], [x + 0.4 * s, top + 0.1 * s, z - 0.6 * s], 0.12 * s, 0.06 * s);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + seed, r = (1.2 + 0.6 * hh(i, seed)) * s;
    b.add(new THREE.SphereGeometry(1, 14, 8).scale((1.1 + 0.4 * hh(i, seed + 1)) * s, 0.32 * s, (0.9 + 0.3 * hh(i, seed + 2)) * s), i % 3 ? leaf : leafD, T4(x + 0.2 * s + r * Math.cos(a) * 0.8, top + 0.15 * s + 0.15 * s * hh(i, 4), z + r * Math.sin(a) * 0.55)); }
  b.add(new THREE.SphereGeometry(1, 18, 10).scale(1.9 * s, 0.4 * s, 1.3 * s), leaf, T4(x + 0.2 * s, top + 0.3 * s, z));
};
/** a round hut: an ochre mud wall with a dark doorway, a conical thatched roof with a little top-knot */
const hut = (R: THREE.Object3D, b: Batch, c: V3, r: number, wall: number, apex: number, seed: number, doorYaw = 0) => {
  const plaster = surfRep(plasterWall("ecMud" + seed, seed ? "#d89a5a" : "#e0a868", { stripe: seed ? "#a8542e" : "#b8603a", stripeW: 0.12 }), 3, 1);
  const wm = twoTone(new THREE.MeshLambertMaterial({ ...surf(plaster) }));
  const wg = new THREE.CylinderGeometry(r, r * 1.02, wall, 40, 1, true).translate(c[0], wall / 2, c[2]);
  const w = new THREE.Mesh(wg, wm); w.castShadow = true; w.receiveShadow = true; R.add(w);
  b.add(new THREE.CylinderGeometry(r * 1.05, r * 1.06, 0.14, 40).translate(c[0], 0.07, c[2]), col("ecHutBase", "#a8683e"));
  const th = sm("ecThatch" + seed, thatch("ecThatchS" + seed, seed ? "#d8b05a" : "#e2bc66"), 4, 1.5);
  const roofG = new THREE.ConeGeometry(r * 1.32, apex - wall + 0.2, 40, 4, true); roofG.translate(c[0], wall - 0.1 + (apex - wall + 0.2) / 2, c[2]);
  b.add(roofG, th);
  b.add(new THREE.CylinderGeometry(r * 1.32, r * 1.32, 0.06, 40, 1, true).translate(c[0], wall - 0.12, c[2]), col("ecEave", "#8a6a30"));
  b.add(new THREE.ConeGeometry(0.16, 0.34, 10).translate(c[0], apex + 0.12, c[2]), col("ecKnot", "#a8803a"));
  // the doorway: a dark arch facing doorYaw, a wooden frame
  const dx = Math.sin(doorYaw), dz = Math.cos(doorYaw), dm = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.15), new THREE.MeshBasicMaterial({ map: ctex("ecDoor", 128, 256, (g) => { g.clearRect(0, 0, 128, 256); g.fillStyle = "#2a1a14"; g.beginPath(); g.moveTo(6, 256); g.lineTo(6, 70); g.quadraticCurveTo(64, -10, 122, 70); g.lineTo(122, 256); g.fill(); g.strokeStyle = "#7a4a2a"; g.lineWidth = 12; g.stroke(); }), transparent: true, alphaTest: 0.3 }));
  dm.position.set(c[0] + dx * (r + 0.012), 0.6, c[2] + dz * (r + 0.012)); dm.rotation.y = doorYaw; dm.layers.set(NOINK); R.add(dm);
  return dm;
};
/** the thorn fence ring (hero prop): a tangled wall of dark branches with long thorns sticking out, with a low gap */
type Boma = { G: THREE.Group; shake: THREE.Group };
const buildBoma = (R: THREE.Object3D): Boma => {
  const Bm = S.BOMA, G = new THREE.Group(), shake = new THREE.Group(); G.position.set(Bm.c[0], 0, Bm.c[2]); R.add(G); G.add(shake);
  const tangle = ctex("ecTangle", 1024, 512, (g) => {
    g.fillStyle = "#4a3022"; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 520; i++) { const x = hh(i, 1) * 1024, y = hh(i, 2) * 512, a = (hh(i, 3) - 0.5) * 2.4, L = 40 + 120 * hh(i, 4), c = ["#7a4e30", "#8a5c38", "#5e3c26", "#a06c40"][i % 4];
      g.strokeStyle = "#1e120c"; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      if (i % 3 === 0) { g.strokeStyle = "#f2e6c8"; g.lineWidth = 2.5; const t = 0.5, px = x + Math.cos(a) * L * t, py = y + Math.sin(a) * L * t; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + 1.3) * 16, py + Math.sin(a + 1.3) * 16); g.stroke(); } }
    for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? "#6a8a3a" : "#7a9a40"; g.beginPath(); g.ellipse(hh(i, 9) * 1024, hh(i, 10) * 512, 7, 4, hh(i, 11) * 3, 0, 7); g.fill(); }
  });
  tangle.wrapS = THREE.RepeatWrapping; tangle.repeat.set(6, 1);
  const wallM = twoTone(new THREE.MeshLambertMaterial({ map: tangle, side: THREE.DoubleSide }));
  // the wall: a lumpy ring band, thick, its top ragged; the gap segment starts 0.62 m up
  const seg = 72, gapA = Math.atan2(S.GAP[0] - Bm.c[0], S.GAP[2] - Bm.c[2]);
  for (const side of [1.0, 0.86]) {
    const pos: number[] = [], uv: number[] = [];
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2, am = (a0 + a1) / 2;
      const dg = Math.abs(Math.atan2(Math.sin(am - gapA), Math.cos(am - gapA))), inGap = dg < 0.17;
      const y0 = inGap ? 0.55 + 0.12 * Math.abs(Math.sin(am * 37)) * (dg / 0.17) : 0, top = (a: number, k: number) => Bm.h * (0.9 + 0.1 * Math.sin(a * 7 + k) + 0.06 * hh(Math.round(a * 100), 3));
      const r = (a: number) => Bm.r * side * (1 + 0.04 * Math.sin(a * 5));
      const P = (a: number, y: number) => [Math.sin(a) * r(a), y, Math.cos(a) * r(a)];
      const q = [P(a0, y0), P(a1, y0), P(a1, top(a1, side)), P(a0, y0), P(a1, top(a1, side)), P(a0, top(a0, side))];
      for (const v of q) pos.push(...v);
      const u0 = i / seg, u1 = (i + 1) / seg;
      uv.push(u0, y0 / Bm.h, u1, y0 / Bm.h, u1, 1, u0, y0 / Bm.h, u1, 1, u0, 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, wallM); m.castShadow = true; m.receiveShadow = true; G.add(m);
  }
  // real branches poking out of the wall, round the whole ring and over the top (the silhouette of thorns)
  const b = new Batch(), bark = col("ecBranch", "#6a4430"), thorn = col("ecThorn", "#f2e6c8"), bs = new Batch();
  for (let i = 0; i < 260; i++) {
    const a = hh(i, 41) * Math.PI * 2, y = 0.2 + hh(i, 42) * (Bm.h + 0.1), out = 0.25 + 0.55 * hh(i, 43), tilt = (hh(i, 44) - 0.5) * 1.6;
    const inGap = Math.abs(Math.atan2(Math.sin(a - gapA), Math.cos(a - gapA))) < 0.2 && y < 0.75;
    if (inGap) continue;
    const r0 = Bm.r * 0.93, p0 = V(Math.sin(a) * r0, y, Math.cos(a) * r0), dir = V(Math.sin(a + tilt * 0.5), 0.3 * (hh(i, 45) - 0.3) + (y > Bm.h * 0.85 ? 0.6 : 0), Math.cos(a + tilt * 0.5)).normalize(), L = out + 0.3;
    const near = Math.abs(Math.atan2(Math.sin(a - gapA), Math.cos(a - gapA))) < 0.5 ? bs : b;
    const cyl = new THREE.CylinderGeometry(0.012, 0.03, L, 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)), c = p0.clone().addScaledVector(dir, L / 2);
    near.add(cyl.translate(c.x, c.y, c.z), bark);
    for (let k = 0; k < 3; k++) { const q = p0.clone().addScaledVector(dir, L * (0.35 + 0.22 * k)), side = V(-dir.z, 0.6, dir.x).normalize().multiplyScalar(k % 2 ? 1 : -1);
      near.add(new THREE.ConeGeometry(0.008, 0.11, 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), side)).translate(q.x + side.x * 0.05, q.y + side.y * 0.05, q.z + side.z * 0.05), thorn); }
  }
  // draft 4: the gap is torn, not a doorway: broken branches hang down over its top and poke in from its sides, a few lie
  // flattened in front of it (they tremble with the `shake` group)
  { const gc = V(Math.sin(gapA) * Bm.r, 0, Math.cos(gapA) * Bm.r), tx = V(Math.cos(gapA), 0, -Math.sin(gapA)), nrm = V(Math.sin(gapA), 0, Math.cos(gapA));
    const stick = (p0: THREE.Vector3, dir: THREE.Vector3, L: number, r: number, bt: Batch) => {
      const d = dir.clone().normalize(), cyl = new THREE.CylinderGeometry(r * 0.4, r, L, 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)), c = p0.clone().addScaledVector(d, L / 2);
      bt.add(cyl.translate(c.x, c.y, c.z), bark);
      for (let k = 0; k < 3; k++) { const q = p0.clone().addScaledVector(d, L * (0.3 + 0.25 * k)), sd = V(-d.z + 0.3, 0.7, d.x).normalize().multiplyScalar(k % 2 ? 1 : -1); bt.add(new THREE.ConeGeometry(0.007, 0.1, 4).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), sd)).translate(q.x + sd.x * 0.045, q.y + sd.y * 0.045, q.z + sd.z * 0.045), thorn); }
    };
    const gb = new Batch();
    for (let i = 0; i < 14; i++) { const u = (i / 13 - 0.5) * 0.95, top = 0.62 + 0.08 * hh(i, 91); const p0 = gc.clone().addScaledVector(tx, u).addScaledVector(nrm, 0.05 + 0.1 * hh(i, 92)); p0.y = top + 0.04;
      stick(p0, V(tx.x * (hh(i, 93) - 0.5) * 0.8 + nrm.x * 0.3, -1, tx.z * (hh(i, 93) - 0.5) * 0.8 + nrm.z * 0.3), 0.18 + 0.3 * hh(i, 94), 0.016, gb); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const p0 = gc.clone().addScaledVector(tx, s * (0.5 + 0.05 * hh(i, 95))).addScaledVector(nrm, 0.05); p0.y = 0.08 + 0.09 * i;
      stick(p0, V(-s * tx.x + nrm.x * 0.2, 0.15 * (hh(i, 96) - 0.5), -s * tx.z + nrm.z * 0.2), 0.25 + 0.2 * hh(i, 97), 0.014, gb); }
    gb.build(shake);
    for (let i = 0; i < 5; i++) { const p0 = gc.clone().addScaledVector(tx, (hh(i, 98) - 0.5) * 0.8).addScaledVector(nrm, 0.25 + 0.35 * hh(i, 99)); p0.y = 0.03; stick(p0, V(tx.x + (hh(i, 90) - 0.5), 0.02, tx.z + (hh(i, 90) - 0.5)), 0.35 + 0.2 * hh(i, 89), 0.015, b); } }
  b.build(G); bs.build(shake);
  // the KEEP OUT, THIEVES! sign tied to the front of the ring
  { const a = 0.2, r = Bm.r + 0.05; picture(G, "ecKeepOut", 520, 300, keepOut, [Math.sin(a) * r, 1.35, Math.cos(a) * r], 0.78, 0.45, a); }
  return { G, shake };
};

type FarmRig = { grass: Clump[]; boma: Boma; bucket: THREE.Group; lamp: THREE.Object3D[]; nhutDoor: THREE.Object3D };
const buildFarm = (R: THREE.Object3D): FarmRig => {
  const b = new Batch(), far = new Batch(), grass: Clump[] = [];
  b.add(floorQ(-80, 80, -90, 40, 0, 160 / 6, 130 / 6), sm("ecGround", savanna("ecSavanna"), 1, 1));
  // far: rolling hills and a flat mesa in the haze, a line of bush at their foot
  [[-70, -140, 60, 16], [-10, -170, 80, 22], [55, -150, 66, 18], [120, -175, 80, 24], [-130, -160, 70, 20]].forEach(([x, z, r, h], i) => far.add(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(r, h, r * 0.45), col("ecHill" + (i % 2), i % 2 ? "#8aa69a" : "#9ab0a0"), T4(x, -1, z)));
  far.add(new THREE.CylinderGeometry(26, 34, 18, 18).translate(30, 8, -120), col("ecMesa", "#b89a7a"));
  for (let i = 0; i < 40; i++) far.add(new THREE.SphereGeometry(1, 10, 6).scale(3 + 3 * hh(i, 3), 1.6 + 1.4 * hh(i, 4), 2.5), col("ecBush" + (i % 2), i % 2 ? "#6a8a4a" : "#7a9a52"), T4(-90 + i * 4.6 + 2 * hh(i, 5), 0.6, -42 - 10 * hh(i, 6)));
  { const fg = new THREE.Group(); far.build(fg, false); fg.traverse((o) => { (o as THREE.Mesh).receiveShadow = false; }); R.add(fg); }
  // acacias: the big one behind the tall grass, others along the horizon
  acacia(b, -2.0, -8.4, 1.25, 1); acacia(b, 4.4, -10.5, 1.0, 2); acacia(b, 13.5, -9.5, 1.15, 3); acacia(b, -11, -11, 1.1, 4); acacia(b, 22, -16, 1.2, 5); acacia(b, -20, -18, 1.3, 6);
  // the two huts
  hut(R, b, S.F_HUT.c, S.F_HUT.r, S.F_HUT.wall, S.F_HUT.apex, 0, 0.5);
  const nhutDoor = hut(R, b, S.N_HUT.c, S.N_HUT.r, S.N_HUT.wall, S.N_HUT.apex, 1, -0.4);
  // the farmer's yard: a water trough, clay pots, a hoe against the hut, a stool
  bevel(b, -6.7, 0, -0.95, -5.5, 0.42, -0.5, sm("ecTrough", planksRelief("ecTroughP", ["#8a5a3a", "#9a6a42", "#7a4e32"], { rows: 3 }), 1, 1), 0.04);
  b.add(new THREE.PlaneGeometry(1.1, 0.36).rotateX(-Math.PI / 2).translate(-6.1, 0.38, -0.72), col("ecWater", "#5aa0c8"));
  for (const [x, z, s] of [[-7.4, -1.75, 1], [-7.75, -2.05, 0.75], [-7.9, -1.45, 0.9]]) { const g = lathe([[0, 0], [0.16 * s, 0.02], [0.24 * s, 0.18 * s], [0.22 * s, 0.34 * s], [0.12 * s, 0.44 * s], [0.13 * s, 0.5 * s], [0, 0.5 * s]], 16); b.add(g, col("ecPot", "#b8603a"), T4(x, 0, z)); }
  { const h0 = V(-7.35, 0, -2.25), d = V(0.25, 1.4, -0.1); b.add(new THREE.CylinderGeometry(0.02, 0.02, d.length(), 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())).translate(h0.x + d.x / 2, d.y / 2, h0.z + d.z / 2), col("ecHoe", "#a8784a")); }
  // the path: worn sandy earth running between the yards
  { const path = ctex("ecPath", 512, 128, (g) => { g.clearRect(0, 0, 512, 128); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(222,196,140,0)"); gr.addColorStop(0.3, "rgba(222,196,140,0.85)"); gr.addColorStop(0.7, "rgba(222,196,140,0.85)"); gr.addColorStop(1, "rgba(222,196,140,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? "rgba(180,150,100,0.4)" : "rgba(250,236,200,0.5)"; g.fillRect(hh(i, 1) * 512, 30 + hh(i, 2) * 68, 3, 3); } });
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(26, 2.2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: path, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); pm.position.set(2.5, 0.008, 2.4); pm.rotation.y = 0.04; twoTone(pm.material as THREE.MeshLambertMaterial); pm.receiveShadow = true; R.add(pm); }
  // the MISSING board on the path, the stake (the rope and the bell are live cards, cast.ts)
  picture(R, "ecMissing", 600, 760, missingBoard, [S.BOARD[0], 0.92, S.BOARD[2]], 1.3, 1.646, -0.12);
  bevel(b, S.STAKE[0] - 0.05, 0, S.STAKE[2] - 0.05, S.STAKE[0] + 0.05, 0.85, S.STAKE[2] + 0.05, col("ecStake", "#8a5a34"), 0.02);
  b.add(new THREE.TorusGeometry(0.06, 0.018, 6, 14).rotateX(Math.PI / 2).translate(S.STAKE[0], 0.78, S.STAKE[2]), col("ecRope", "#d8b46a"));
  // the neighbour's yard: a wheelbarrow of thorn branches by his hut, a bench
  bevel(b, 11.9, 0.32, -0.6, 12.9, 0.38, -0.25, col("ecBench", "#9a6a42"), 0.02);
  for (const x of [12.0, 12.8]) bevel(b, x - 0.04, 0, -0.55, x + 0.04, 0.32, -0.3, col("ecBench", "#9a6a42"), 0.01);
  // ---- the paint bucket (hero prop): a white tin with a blue band, paint inside, a wire handle, outlined ----
  const bucket = new THREE.Group(); bucket.position.set(...S.BUCKET); R.add(bucket);
  { const bb = new Batch(), body = lathe([[0, 0], [0.15, 0], [0.16, 0.02], [0.185, 0.3], [0.19, 0.31], [0, 0.31]], 28);
    bb.add(body, gloss("ecBucket", "#eef2f8", 70, "#ffffff")); hullOf(bucket, body, new THREE.Matrix4(), 0.05);
    bb.add(new THREE.CylinderGeometry(0.182, 0.176, 0.08, 28, 1, true).translate(0, 0.16, 0), col("ecBucketBand", "#2f6fd0"));
    bb.add(new THREE.CircleGeometry(0.175, 28).rotateX(-Math.PI / 2).translate(0, 0.285, 0), col("ecPaintIn", "#fbf8f0"));
    bb.add(new THREE.TorusGeometry(0.19, 0.006, 6, 24, Math.PI).translate(0, 0.31, 0), col("ecWire", "#5a5a66"));
    for (let i = 0; i < 3; i++) bb.add(new THREE.CapsuleGeometry(0.012, 0.06 + 0.05 * i, 3, 6).translate(0.18 * Math.cos(1.2 + i * 0.5), 0.25 - 0.03 * i, 0.18 * Math.sin(1.2 + i * 0.5)), col("ecPaintIn", "#fbf8f0"));
    bb.build(bucket);
    picture(bucket, "ecPaintLabel", 300, 120, (p) => { txt(p, "PAINT", 150, 62, 84, "#2f6fd0"); }, [0, 0.235, 0.19], 0.2, 0.08); }
  // a splash of spilled paint by the bucket
  b.add(new THREE.CircleGeometry(0.22, 18).rotateX(-Math.PI / 2).scale(1.4, 1, 1).translate(S.BUCKET[0] + 0.25, 0.006, S.BUCKET[2] + 0.12), col("ecPaintIn", "#fbf8f0"));
  b.build(R);
  const boma = buildBoma(R);
  // ---- grass: tall clumps in the band behind the herd, clearings where the lion must be seen, short tufts elsewhere ----
  // a clearing in front of the tall grass (the lion lies there in L13 and stalks across it in L13b), a narrow gap so
  // the eyes deep in the grass can be seen in L2
  const clear = (x: number, z: number) =>
    (x > -6.2 && x < 0.5 && z > -4.05) ||
    (Math.abs(x - S.GRASS_EYES[0]) < 0.4 && z > S.GRASS_EYES[2] + 0.1);
  for (let i = 0; i < 420; i++) {
    const x = -8 + 11 * hh(i, 51), z = -7.4 + 4.6 * hh(i, 52);
    if (clear(x, z)) continue;
    clump(R, grass, x, z, 0.75 + 0.45 * hh(i, 53), i, true);
  }
  // a few blades in front of the eyes, so they peer out from between them (L2)
  for (const [dx, dz, h] of [[-0.22, 0.25, 0.62], [0.2, 0.3, 0.55], [0.02, 0.45, 0.42]]) clump(R, grass, S.GRASS_EYES[0] + dx, S.GRASS_EYES[2] + dz, h, 3333 + Math.round(dx * 100), true);
  for (let i = 0; i < 140; i++) {
    const x = -7 + 19 * hh(i, 61), z = -2.6 + 5.6 * hh(i, 62);
    if (Math.hypot(x - S.BOMA.c[0], z - S.BOMA.c[2]) < S.BOMA.r + 0.3) continue;
    if (Math.abs(x - S.C1[0]) < 1.2 && z > -1.6 && z < 1.4) continue;                 // keep the painting spot clean
    if (Math.abs(z - 2.4) < 1.0 && x > -3 && x < 9) continue;                         // the path
    if (x > -8 && x < 0.8 && z > -2.85 && z < 1.4) continue;                           // the low lenses of the night creep (L10) and the day stalk (L13b)
    clump(R, grass, x, z, 0.32 + 0.22 * hh(i, 63), i + 900, false);
  }
  // tall grass round the boma and beyond it
  for (let i = 0; i < 90; i++) { const a = hh(i, 71) * 6.28, r = S.BOMA.r + 0.6 + 2.2 * hh(i, 72), x = S.BOMA.c[0] + Math.sin(a) * r, z = S.BOMA.c[2] + Math.cos(a) * r; if (z > -0.6) continue; clump(R, grass, x, z, 0.7 + 0.4 * hh(i, 73), i + 1500, true); }
  // the neighbour's hut lantern (night)
  const lamp: THREE.Object3D[] = [];
  { const L: V3 = [S.N_HUT.c[0] - 0.6, 1.25, S.N_HUT.c[2] + S.N_HUT.r + 0.1]; const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.7) })); bulb.position.set(...L); bulb.layers.set(NOINK); R.add(bulb);
    lamp.push(bulb, glowSprite(R, L, 1.6, [1.0, 0.68, 0.3], 0.75), flatGlow(R, [L[0], 0.02, L[2] + 0.8], 3.2, 2.4, [0.5, 0.32, 0.12], 0.9)); }
  return { grass, boma, bucket, lamp, nhutDoor };
};

// ---------------- KITCHEN ----------------
type KitchenRig = { steam: THREE.Object3D[] };
const buildKitchen = (R: THREE.Object3D): KitchenRig => {
  const b = new Batch(), x0 = KX - 2.6, x1 = KX + 2.6, zb = -1.6;
  b.add(floorQ(x0, x1, zb, 3, 0, 5.2 / 1.2, 4.6 / 1.2), sm("ecTiles", tiles("ecTilesS"), 1, 1));
  // draft 2: the walls are painted pictures (draft 1's lit walls came out a dark slate behind the cast): warm yellow
  // plaster with soft trowel marks, a teal tiled backsplash behind the counter
  const wallPic = (p: Pen, back: boolean) => { const g = p.g; g.fillStyle = "#f8de86"; g.fillRect(0, 0, 1040, 600);
    for (let i = 0; i < 70; i++) { const x = hh(i, 81) * 1040, y = hh(i, 82) * 600, r = 30 + 60 * hh(i, 83), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 2 ? "rgba(255,246,200,0.35)" : "rgba(220,180,90,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    if (back) { g.fillStyle = "#5ac0b8"; g.fillRect(0, 316, 1040, 112); for (let i = 0; i <= 26; i++) { g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(i * 40, 316, 3, 112); } for (const y of [344, 372, 400]) { g.fillRect(0, y, 1040, 3); }
      g.fillStyle = "#e8a84a"; g.fillRect(0, 500, 1040, 100); }
    g.fillStyle = "#3a9a94"; g.fillRect(0, 584, 1040, 16); };
  picture(R, "ecKWallB", 1040, 600, (p) => wallPic(p, true), [KX, 1.5, zb + 0.005], 5.2, 3.0, 0, 0xffffff);
  picture(R, "ecKWallL", 1040, 600, (p) => wallPic(p, false), [x0 + 0.005, 1.5, 0.7], 4.6, 3.0, Math.PI / 2, 0xffffff);
  b.add(quad(V(x0, 3.0, zb), V(x1, 3.0, zb), V(x1, 3.0, 3), V(x0, 3.0, 3), 2, 2), col("ecCeil", "#fff4d6"));
  // the counter: teal cabinets, a wooden top (the jar's stage, left), the stove (right)
  bevel(b, KX - 1.6, 0, zb, KX + 0.2, 0.86, zb + 0.62, gloss("ecCab", "#2f9aa0", 30), 0.03);
  bevel(b, KX - 1.65, 0.86, zb - 0.02, KX + 0.25, 0.92, zb + 0.66, sm("ecTop", planksRelief("ecTopP", ["#c8905a", "#b8804a", "#d89c62"], { rows: 4 }), 1, 1), 0.02);
  for (const x of [KX - 1.15, KX - 0.45]) { bevel(b, x - 0.3, 0.12, zb + 0.62, x + 0.3, 0.76, zb + 0.64, gloss("ecCabD", "#3aaab0", 30), 0.02); b.add(new THREE.SphereGeometry(0.025, 8, 6).translate(x + 0.2, 0.62, zb + 0.66), col("ecKnob", "#f2c23a")); }
  bevel(b, KX + 0.4, 0, zb, KX + 1.4, 0.9, zb + 0.66, gloss("ecStove", "#e8503a", 70), 0.04);
  bevel(b, KX + 0.5, 0.18, zb + 0.66, KX + 1.3, 0.62, zb + 0.68, col("ecOven", "#3a2a2a"), 0.02);
  const pot = lathe([[0, 0], [0.2, 0], [0.21, 0.24], [0.23, 0.25], [0, 0.25]], 24); b.add(pot, gloss("ecPot2", "#c8ccd8", 90, "#ffffff"), T4(KX + 0.9, 0.9, zb + 0.32));
  // a window with daylight, a shelf with plates
  picture(R, "ecWin", 400, 400, (p) => { const g = p.g; g.fillStyle = "#9fd0f0"; g.fillRect(20, 20, 360, 360); g.fillStyle = "#cfe8a0"; g.fillRect(20, 280, 360, 100); g.fillStyle = "#fff8e0"; g.beginPath(); g.ellipse(120, 120, 60, 30, 0, 0, 7); g.fill(); p.poly([[20, 20], [380, 20], [380, 380], [20, 380]], null, 26); p.stroke([[200, 20], [200, 380]], 18); p.stroke([[20, 200], [380, 200]], 18); }, [KX + 1.7, 1.75, zb + 0.01], 1.0, 1.0, 0, 0xffffff, true);
  bevel(b, KX - 1.5, 1.7, zb, KX - 0.3, 1.74, zb + 0.24, col("ecShelf", "#b8804a"), 0.01);
  for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 20).rotateX(Math.PI / 2).translate(KX - 1.3 + 0.38 * i, 1.88, zb + 0.08), col("ecPlate" + i, ["#f2f2f2", "#5ab0e0", "#f2c23a"][i]));
  // ---- the cookie jar (hero prop): a fat round red jar, a cream lid with a knob, COOKIES on it, outlined ----
  { const J = S.JAR, jg = lathe([[0, 0], [0.13, 0], [0.19, 0.06], [0.21, 0.18], [0.18, 0.3], [0.12, 0.34], [0, 0.34]], 28);
    b.add(jg, gloss("ecJar", "#e8403a", 80, "#ffd0c0"), T4(J[0], J[1], J[2])); hullOf(R, jg, T4(J[0], J[1], J[2]), 0.05);
    const lid = lathe([[0, 0], [0.135, 0], [0.13, 0.04], [0.04, 0.07], [0.05, 0.11], [0, 0.12]], 24);
    b.add(lid, gloss("ecLid", "#f6e8c8", 60), new THREE.Matrix4().makeRotationZ(0.5).setPosition(J[0] + 0.2, J[1] + 0.34, J[2] + 0.02));
    picture(R, "ecCookieLbl", 360, 140, (p) => { p.poly([[10, 10], [350, 10], [350, 130], [10, 130]], "#fff3d6", 10); txt(p, "COOKIES", 180, 72, 74, "#8a3a1a", { maxW: 310 }); }, [J[0], J[1] + 0.17, J[2] + 0.215], 0.26, 0.1); }
  // the hanging lamp
  const L: V3 = [KX - 0.2, 2.45, -0.4];
  b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4).translate(L[0], L[1] + 0.3, L[2]), col("ecCord", "#3a2a2a"));
  b.add(new THREE.ConeGeometry(0.22, 0.2, 18, 1, true).translate(L[0], L[1] + 0.05, L[2]), gloss("ecShade", "#2f9aa0", 40));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 1.0) })); bulb.position.set(L[0], L[1] - 0.04, L[2]); bulb.layers.set(NOINK); R.add(bulb);
  glowSprite(R, [L[0], L[1] - 0.05, L[2]], 0.9, [1.0, 0.85, 0.5], 0.6);
  b.build(R);
  return { steam: [] };
};

// ---------------- MAP: a dark mat behind the explainer card ----------------
const buildMap = (R: THREE.Object3D) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: "#8aa060" })); m.position.set(MX, 1.0, -0.2); m.layers.set(NOINK); R.add(m);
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
  private clouds: THREE.Mesh[] = []; private stars: THREE.InstancedMesh; private moon: THREE.Sprite;
  private sets = new Map<string, THREE.Group>();
  private farm: FarmRig; private kitchen: KitchenRig;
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
      m.position.set(Math.cos(a) * d, 45 + (i % 4) * 26, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    { const g = new THREE.CircleGeometry(1, 8), n = 320; this.stars = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.0, 1.1), fog: false }), n);
      const o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = hh(i, 21) * 6.283, el = 0.06 + 0.6 * hh(i, 22), d = 900; o.position.set(Math.cos(a) * Math.cos(el) * d, Math.sin(el) * d, Math.sin(a) * Math.cos(el) * d); o.lookAt(0, 0, 0); o.scale.setScalar(1.0 + 1.9 * hh(i, 23) ** 3); o.updateMatrix(); this.stars.setMatrixAt(i, o.matrix); }
      this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars); }
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex("ecMoon", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,220,0.5)"); gr.addColorStop(1, "rgba(255,250,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff8dc"; g.beginPath(); g.arc(128, 128, 44, 0, 7); g.fill(); g.fillStyle = "rgba(220,210,170,0.6)"; for (const [x, y, r] of [[112, 116, 9], [142, 140, 7], [130, 104, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }), depthWrite: false, fog: false }));
    this.moon.scale.setScalar(90); this.moon.layers.set(NOINK); R.add(this.moon);
    const set = <T>(k: string, f: (g: THREE.Group) => T): T => { const g = new THREE.Group(); this.sets.set(k, g); R.add(g); return f(g); };
    this.farm = set("FARM", buildFarm); this.kitchen = set("KITCHEN", buildKitchen); set("MAP", buildMap);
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
    TONE.uLitCol.value.set(...Lp.lit); TONE.uShadeCol.value.set(...Lp.shade); TONE.uShadeLift.value.set(...Lp.lift);
    TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad;
    CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(Lp.fog, this.fog.color); this.fog.near = Lp.fogNear; this.fog.far = at === "FARM" ? Math.min(Lp.fogFar, 420) : Lp.fogFar;
    scene.fog = this.fog; scene.background = null;
    const nt = light === "night", fl = Lp.flat ?? [1, 1, 1];
    const cc = light === "evening" ? [1.05, 0.88, 0.86] : [1.0, 1.0, 1.04];
    for (const m of this.clouds) { m.visible = !nt && at === "FARM"; m.lookAt(cam.position.x, m.position.y, cam.position.z); (m.material as THREE.MeshBasicMaterial).color.setRGB(cc[0], cc[1], cc[2]); }
    this.stars.visible = nt && at === "FARM"; this.stars.position.copy(cam.position);
    this.moon.visible = nt && at === "FARM"; this.moon.position.set(cam.position.x - 380, cam.position.y + 300, cam.position.z - 700);
    for (const p of PICS) p.m.color.setRGB(p.base.r * fl[0], p.base.g * fl[1], p.base.b * fl[2]);
    CARD_K.uGain.value = Lp.charGain ?? 1.03; CARD_K.uTintK.value = Lp.charTintK ?? 0.55;
    Fx.tint.setRGB(...(nt ? ([0.6, 0.68, 0.95] as V3) : ([1, 1, 1] as V3)));

    // ---- the moving parts of the current place ----
    const fs = id === S.COVER_ID ? S.COVER_STAGE : f;
    for (const [k, g] of this.sets) g.visible = k === at;
    if (at === "FARM") {
      const Fm = this.farm, wind = nt ? 0.7 : 1;
      for (const cl of Fm.grass) { cl.m.rotation.z = cl.amp * wind * Math.sin(t * 1.6 + cl.ph); cl.m.rotation.x = 0.5 * cl.amp * wind * Math.sin(t * 1.1 + cl.ph * 1.7); }
      Fm.boma.G.scale.y = S.fenceK(id, fs);
      // the thorns shake while it squeezes under, and are still trembling in the gap shot after it
      const shk = id === 3 && fs >= S.SHAKE0 && fs < S.F.then_2 ? Math.sin(fs * 2.3) * (0.25 + 0.75 * Math.max(0, 1 - (fs - S.SHAKE0) / (S.SHAKE1 - S.SHAKE0))) : 0;
      Fm.boma.shake.position.set(0.03 * shk, 0, 0.02 * shk); Fm.boma.shake.rotation.y = 0.02 * shk;
      Fm.bucket.visible = id === 1 || id === 4 || id === 7 || id === 9 || id === S.COVER_ID;
      for (const g of Fm.lamp) g.visible = nt;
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
    return focus;
  }
}
export type { V3 };
