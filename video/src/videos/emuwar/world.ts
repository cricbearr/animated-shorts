// Western Australia 1932 as one three.js scene: sky, clouds, the wheat farm (field, fences, signs, farmhouse, porch,
// picnic table), the road and the army camp (tent, truck), the waterhole, the bumpy paddock, the parade ground, and the
// analogy board far off the map. update(id, f, camera) poses everything for shot `id` at frame f (pure function).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone, buildOutback, lam, Batch, boxGeo, quad, tri } from "./build";
import { ctex, cloudHD, rep, water } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { Pen } from "./toon";
import { wallSign, wheatSign, scoreboard, wantedPoster } from "./etoon";
import * as S from "./story";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3 } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_fat", "tree-high-round", "plant_bushLarge", "plant_bushDetailed", "plant_bush", "fence"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`emuwar/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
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
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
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
/** a dynamic unlit sign: one mesh whose map is swapped per frame between pre-drawn textures */
const swapSign = (root: THREE.Object3D, b: Batch, maps: THREE.Texture[], at: V3, w: number, h: number, yaw: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: maps[0], color: 0xeeeeee, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); root.add(m);
  const n = V(Math.sin(yaw), 0, Math.cos(yaw)), c = V(...at).addScaledVector(n, -0.03);
  b.add(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04), col("signBack", "#4a3426"), new THREE.Matrix4().makeRotationY(yaw).setPosition(c));
  return m;
};
/** two posts under a sign face at `at` (faces +z) */
const posts = (b: Batch, at: V3, w: number, h: number, m: THREE.Material) => {
  for (const sx of [-1, 1]) box(b, at[0] + sx * (w / 2 - 0.12) - 0.05, 0, at[2] - 0.1, at[0] + sx * (w / 2 - 0.12) + 0.05, at[1] - h / 2 + 0.05, at[2] - 0.0, m);
};
/** grass tussocks: clusters of thin cones (no sight-line culling: they are meant to hide the soldiers' legs) */
const tussock = (b: Batch, x: number, z: number, s: number, m: THREE.Material) => {
  const blade = new THREE.ConeGeometry(0.06, 0.7, 4, 1, true); blade.translate(0, 0.35, 0);
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4, rr = 0.12 * (k % 3);
    b.add(blade, m, new THREE.Matrix4().compose(V(x + rr * Math.cos(a), 0, z + rr * Math.sin(a)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25 * Math.cos(a), 0, 0.25 * Math.sin(a))), V(s, s * (0.8 + 0.1 * (k % 4)), s)));
  }
};

/** the army truck: a 1930s flatbed (local x forward, wheels on y = 0), its own group so it can drive and bounce */
const makeTruck = (R: THREE.Object3D) => {
  const g = new THREE.Group(), b = new Batch();
  const olive = col("truckOlive", "#6f7a4a"), dark = col("truckDark", "#3a3d32"), wood = col("truckWood", "#9a7048"), tyre = col("tyre", "#2a2a2e"), hub = col("hub", "#b8b0a0");
  box(b, -2.3, 0.55, -0.85, 2.0, 0.75, 0.85, dark);                 // chassis
  box(b, 1.55, 0.75, -0.75, 2.35, 1.35, 0.75, olive);              // bonnet
  box(b, 2.32, 0.78, -0.6, 2.4, 1.3, 0.6, col("grille", "#c9c2b0")); // radiator
  box(b, 0.45, 0.75, -0.9, 1.6, 2.15, 0.9, olive);                 // cab
  box(b, 1.0, 1.45, -0.91, 1.5, 1.95, 0.91, col("cabWin", "#bfe0f2")); // side windows
  box(b, 0.38, 2.15, -0.95, 1.65, 2.22, 0.95, dark);               // cab roof
  box(b, -2.35, 0.75, -0.95, 0.4, 0.95, 0.95, wood);               // bed floor
  for (const z of [-0.95, 0.95]) box(b, -2.35, 0.95, z - 0.04, 0.4, 1.32, z + 0.04, wood); // side boards
  box(b, -2.39, 0.95, -0.95, -2.31, 1.32, 0.95, wood);             // tailboard
  for (const z of [-0.95, 0.95]) box(b, 1.45, 0.7, z - 0.18, 2.3, 0.78, z + 0.18, dark); // mudguards
  const wheel = new THREE.CylinderGeometry(0.42, 0.42, 0.26, 18); wheel.rotateX(Math.PI / 2);
  const cap = new THREE.CylinderGeometry(0.16, 0.16, 0.28, 12); cap.rotateX(Math.PI / 2);
  for (const x of [-1.55, 1.75]) for (const z of [-0.88, 0.88]) { b.add(wheel, tyre, new THREE.Matrix4().makeTranslation(x, 0.42, z)); b.add(cap, hub, new THREE.Matrix4().makeTranslation(x, 0.42, z)); }
  for (const z of [-0.5, 0.5]) b.add(new THREE.SphereGeometry(0.12, 10, 8), col("lamp", "#f4f1d0"), new THREE.Matrix4().makeTranslation(2.33, 1.42, z));
  b.build(g);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.matrixAutoUpdate = true; m.castShadow = true; } });
  g.rotation.order = "YZX";
  R.add(g);
  return g;
};
/** the army tent: a khaki ridge tent (prism) on poles */
const makeTent = (R: THREE.Object3D) => {
  const g = new THREE.Group(), b = new Batch(), cv = col("canvas", "#a89a66");
  const [x, , z] = S.TENT, L = 3.4, Wd = 2.8, H = 2.1;
  b.add(tri(V(x - L / 2, 0, z - Wd / 2), V(x - L / 2, 0, z + Wd / 2), V(x - L / 2, H, z)), cv);
  b.add(tri(V(x + L / 2, 0, z + Wd / 2), V(x + L / 2, 0, z - Wd / 2), V(x + L / 2, H, z)), cv);
  b.add(quad(V(x - L / 2, 0, z + Wd / 2), V(x + L / 2, 0, z + Wd / 2), V(x + L / 2, H, z), V(x - L / 2, H, z)), cv);
  b.add(quad(V(x + L / 2, 0, z - Wd / 2), V(x - L / 2, 0, z - Wd / 2), V(x - L / 2, H, z), V(x + L / 2, H, z)), cv);
  box(b, x - L / 2 - 0.02, 0, z - 0.03, x - L / 2 + 0.04, H + 0.25, z + 0.03, col("pole", "#5a4a3a"));
  box(b, x + L / 2 - 0.04, 0, z - 0.03, x + L / 2 + 0.02, H + 0.25, z + 0.03, col("pole", "#5a4a3a"));
  b.build(g);
  R.add(g);
  return g;
};

export type Sets = { truck: THREE.Group; tent: THREE.Group; score: THREE.Mesh; scoreMaps: THREE.Texture[] };
const buildSets = (R: THREE.Object3D, kit: Kit): Sets => {
  const b = new Batch(), post = col("post", "#5a4a3a");
  void kit;
  // ---- signs ----
  sign(R, b, "wheatSign", 900, 560, wheatSign, S.SIGN_WHEAT, 1.5, 0.93, 0);
  posts(b, S.SIGN_WHEAT, 1.5, 0.93, post);
  sign(R, b, "roadSign", 900, 560, (p) => wallSign(p, 900, 560, ["WESTERN", "AUSTRALIA", "1932"], "#f6efdc", "#2a2a2a", "#2f5a48"), S.SIGN_ROAD, 1.4, 0.87, 0);
  posts(b, S.SIGN_ROAD, 1.4, 0.87, post);
  const scoreMaps = [0, 1].map((n) => tex("score" + n, 1300, 380, (p) => scoreboard(p, n)));
  const score = swapSign(R, b, scoreMaps, S.SCORE, 2.9, 0.85, 0);
  posts(b, S.SCORE, 2.9, 0.85, post);
  sign(R, b, "sandwichPoster", 600, 800, wantedPoster, S.POSTER, 0.9, 1.2, 0);
  box(b, S.POSTER[0] - 0.06, 0, S.POSTER[2] - 0.12, S.POSTER[0] + 0.06, S.POSTER[1] + 0.7, S.POSTER[2] - 0.04, post);
  // ---- the waterhole: water, a muddy rim, reeds and logs; tussocks in front of the soldiers' hide ----
  {
    const [wx, , wz] = S.WATER, wr = S.WATER_R;
    const rim = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    b.add(rim, col("mudRim", "#8a6a48"), new THREE.Matrix4().compose(V(wx, 0.014, wz), new THREE.Quaternion(), V(wr.x + 1.2, 1, wr.z + 1.0)));
    b.add(rim, lam("waterHole", () => ({ map: rep(water(), 3, 2) })), new THREE.Matrix4().compose(V(wx, 0.02, wz), new THREE.Quaternion(), V(wr.x, 1, wr.z)));
    const grassM = col("tussock", "#8f9a4e");
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; tussock(b, wx + (wr.x + 1.6) * Math.cos(a), wz + (wr.z + 1.4) * Math.sin(a), 1.0 + 0.4 * (i % 3), grassM); }
    for (const dx of [-1.4, -0.7, 0, 0.7, 1.4, 2.0, -2.0]) tussock(b, S.HIDE[0] + dx, S.HIDE[2] - 0.75 + 0.1 * Math.sin(dx * 3), 1.25, grassM);
    const log = new THREE.CylinderGeometry(0.25, 0.28, 3.2, 12); log.rotateZ(Math.PI / 2);
    b.add(log, col("log", "#7a5a3c"), new THREE.Matrix4().makeRotationY(0.4).setPosition(wx + 8.5, 0.24, wz - 2));
    b.add(log, col("log", "#7a5a3c"), new THREE.Matrix4().makeRotationY(-0.9).setPosition(wx - 9, 0.24, wz + 3));
  }
  // ---- the picnic table ----
  {
    const [tx, , tz] = S.TABLE, w = col("tableWood", "#a8784a");
    box(b, tx - 0.95, 0.72, tz - 0.42, tx + 0.95, 0.78, tz + 0.42, w);
    for (const sx of [-1, 1]) { box(b, tx + sx * 0.75 - 0.05, 0, tz - 0.36, tx + sx * 0.75 + 0.05, 0.72, tz + 0.36, w); box(b, tx - 0.95, 0.42, tz + sx * 0.72 - 0.14, tx + 0.95, 0.47, tz + sx * 0.72 + 0.14, w); }
  }
  // ---- the analogy board: a wooden frame on a plain backdrop (the drawing itself is a cast card) ----
  {
    const at = S.DIAG;
    b.add(quad(V(at[0] - 4, 0, at[2] - 0.08), V(at[0] + 4, 0, at[2] - 0.08), V(at[0] + 4, 4, at[2] - 0.08), V(at[0] - 4, 4, at[2] - 0.08)), col("boardWall", "#3f5a6a"));
    const fw = col("boardFrame", "#8a5a34");
    box(b, at[0] - 0.62, at[1] - 0.82, at[2] - 0.06, at[0] + 0.62, at[1] - 0.74, at[2] + 0.02, fw);
    box(b, at[0] - 0.62, at[1] + 0.74, at[2] - 0.06, at[0] + 0.62, at[1] + 0.82, at[2] + 0.02, fw);
    for (const sx of [-1, 1]) box(b, at[0] + sx * 0.58 - 0.04, at[1] - 0.82, at[2] - 0.06, at[0] + sx * 0.58 + 0.04, at[1] + 0.82, at[2] + 0.02, fw);
  }
  // ---- the narrator's spot: a little campfire ring at dusk ----
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; b.add(new THREE.SphereGeometry(0.14, 8, 6), col("fireStone", "#8a8278"), new THREE.Matrix4().makeTranslation(S.NARR[0] - 1.6 + 0.45 * Math.cos(a), 0.08, S.NARR[2] - 1.2 + 0.45 * Math.sin(a))); }
  b.build(R);
  return { truck: makeTruck(R), tent: makeTent(R), score, scoreMaps };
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
    buildOutback(R, kit, sightLines());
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
    // the truck drives, bounces and leaves; the tent is struck when the army pulls out; the scoreboard flips
    const Z = this.sets, tp = S.truckAt(id, f);
    Z.truck.visible = tp.on;
    Z.truck.position.set(...tp.p); Z.truck.rotation.set(tp.roll, tp.yaw, tp.pitch);
    Z.tent.visible = (id >= 3 && id < 9) || (id === 9 && f < S.F.pulls);
    (Z.score.material as THREE.MeshBasicMaterial).map = Z.scoreMaps[id > 10 || (id === 10 && f >= S.FLIP) ? 1 : 0];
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
