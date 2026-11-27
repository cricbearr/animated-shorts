// St Giles, 1814, as one three.js scene: sky, clouds, New Street and its terraces, the brewery storehouse with its two
// giant hooped vats and the hogsheads, the back wall that gives way, the two houses that fall, the beer (the wave as a
// heightfield rebuilt every frame, the pool inside the storehouse, the bursting dome), the excise office, the candle
// window, and the cast. update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone, buildLondon, lam, Batch, house, boxGeo, barrelGeo, ironM } from "./build";
import { ctex, cloudHD, rep, brick } from "./paint";
import { Pen } from "./toon";
import { fxTavernSign, fxWindowView, refundPaper, PORTER, PORTER_MID, PORTER_LIT, FOAM } from "./beertoon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import * as S from "./story";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3, smooth, clamp01, F } from "./story";

// ---------------- assets ----------------
const KENNEY = ["lantern", "cart"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`beerflood/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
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
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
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

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const beerMat = () => lam("beer", () => ({ vertexColors: true, side: THREE.DoubleSide }));
const C_PORTER = new THREE.Color(PORTER), C_MID = new THREE.Color(PORTER_MID), C_LIT = new THREE.Color(PORTER_LIT), C_FOAM = new THREE.Color(FOAM);
const _c = new THREE.Color();

// ---------------- the wave: a heightfield over New Street, dense near the front ----------------
const NX = 18, NZ = 220;
class BeerSheet {
  mesh: THREE.Mesh; private pos: Float32Array; private col: Float32Array;
  constructor(root: THREE.Object3D) {
    const g = new THREE.BufferGeometry(), n = (NX + 1) * (NZ + 1);
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    const idx: number[] = [], uv = new Float32Array(n * 2);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, beerMat());
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.visible = false;
    root.add(this.mesh);
  }
  update(fl: S.Flood) {
    this.mesh.visible = fl.on;
    if (!fl.on) return;
    const zTop = fl.zf + 1.8, zBot = Math.max(fl.zb, fl.zf - 150), p = this.pos, c = this.col, t = fl.t;
    for (let j = 0; j <= NZ; j++) {
      const z = zTop - (zTop - zBot) * (j / NZ) ** 1.8;
      for (let i = 0; i <= NX; i++) {
        const x = -S.SW - 0.06 + ((2 * S.SW + 0.12) * i) / NX, k = (j * (NX + 1) + i) * 3, y = S.beerY(x, z, fl);
        p[k] = x; p[k + 1] = y; p[k + 2] = z;
        const s = fl.zf + 0.7 * Math.cos((Math.PI * x) / (2 * S.SW + 0.2)) - z, hr = clamp01(y / Math.max(0.3, fl.hc));
        let foam = s < 0 ? 0.3 + 0.7 * hr ** 3 : smooth((y - 0.62 * fl.hc) / (0.25 * fl.hc)) * Math.exp(-Math.max(0, s) / 3.5);
        const st = (0.5 + 0.5 * Math.sin(1.9 * x + 0.6 * z - 3 * t)) * (0.5 + 0.5 * Math.sin(0.9 * z + 2 * t + x));
        foam = Math.max(foam, 0.7 * smooth((st - 0.72) / 0.18));
        _c.copy(C_PORTER).lerp(C_MID, hr).lerp(C_LIT, 0.25 * hr * hr).lerp(C_FOAM, clamp01(foam));
        c[k] = _c.r; c[k + 1] = _c.g; c[k + 2] = _c.b;
      }
    }
    const g = this.mesh.geometry;
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  }
}

// ---------------- a giant vat: staves (instanced), iron hoops, lid, (tap) ----------------
const NST = 44;
class Vat {
  staves: THREE.InstancedMesh; hoops: THREE.Mesh[] = []; lid: THREE.Mesh; tap: THREE.Mesh | null = null;
  private m4 = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(0, 0, 0, "YXZ");
  constructor(root: THREE.Object3D, public c: V3, public bursts: boolean, withTap: boolean) {
    const R = S.VAT_R, H = S.VAT_H, w = ((2 * Math.PI * R) / NST) * 1.04;
    const g = new THREE.BoxGeometry(w, H, 0.2).translate(0, H / 2, 0);
    this.staves = new THREE.InstancedMesh(g, lam("vatStave", () => ({ color: "#ffffff" })), NST);
    const cols = ["#a8703f", "#9a6436", "#b17a47", "#a06a3a"].map((x) => new THREE.Color(x));
    for (let i = 0; i < NST; i++) this.staves.setColorAt(i, cols[(i * 7) % 4]);
    this.staves.castShadow = true; this.staves.receiveShadow = true; this.staves.frustumCulled = false;
    root.add(this.staves);
    for (const y of S.HOOPS) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(R + 0.11, 0.075, 8, 72).rotateX(Math.PI / 2), ironM());
      m.position.set(c[0], y, c[2]); m.castShadow = true; m.receiveShadow = true; root.add(m); this.hoops.push(m);
    }
    this.lid = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.05, R + 0.05, 0.16, 48), lam("vatLid", () => ({ color: "#8f5d36" })));
    this.lid.position.set(c[0], H + 0.08, c[2]); this.lid.castShadow = true; root.add(this.lid);
    if (withTap) {
      this.tap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.55, 14).rotateZ(Math.PI / 2), lam("brass", () => ({ color: "#c9a04a" })));
      this.tap.castShadow = true; root.add(this.tap);
    }
  }
  update(id: number, f: number) {
    const [cx, , cz] = this.c, R = S.VAT_R - 0.1, interior = id >= 4 && id <= 10;
    this.staves.visible = interior; this.lid.visible = interior; for (const h of this.hoops) h.visible = interior;
    if (this.tap) this.tap.visible = interior;
    if (!interior) return;
    const burst = this.bursts && f >= S.BURST, tb = (f - S.BURST) / FPS;
    for (let i = 0; i < NST; i++) {
      const a = (i / NST) * Math.PI * 2;
      if (!burst) {
        const b = this.bursts ? S.bulge(f) * (0.7 + 0.6 * hh(i, 1)) * (1 + 0.2 * Math.sin(f * 2.1 + i)) : 0;
        this.e.set(0, a, 0);
        this.m4.compose(V(cx + (R + b) * Math.sin(a), 0, cz + (R + b) * Math.cos(a)), this.q.setFromEuler(this.e), V(1, 1, 1));
      } else {
        const vr = 6 + 6 * hh(i, 2), vy = 2.5 + 4 * hh(i, 3), tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * 0.5)) / 9.8, tt = Math.min(tb, tl);
        const d = Math.min(8.5, vr * tt), y = Math.max(0.1, 0.5 + vy * tt - 4.9 * tt * tt), th = Math.min(Math.PI / 2, (2.2 + 2 * hh(i, 4)) * tb);
        this.e.set(th, a, 0);
        this.m4.compose(V(cx + (R + d) * Math.sin(a), tb >= tl ? 0.1 : y, cz + (R + d) * Math.cos(a)), this.q.setFromEuler(this.e), V(1, 1, 1));
      }
      this.staves.setMatrixAt(i, this.m4);
    }
    this.staves.instanceMatrix.needsUpdate = true;
    this.hoops.forEach((h, k) => {
      let y = S.HOOPS[k], sc = 1, tilt = 0;
      if (this.bursts && k === 0) { y = S.hoopY(f); const u = clamp01((f - S.HOOP_SLIDE0) / (S.HOOP_LAND - S.HOOP_SLIDE0)); tilt = 0.05 * u; }
      if (this.bursts && !burst) sc = 1 + S.bulge(f) / S.VAT_R;
      if (burst) {
        const vy = 3 + 1.2 * k, tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * y)) / 9.8, tt = Math.min(tb, tl);
        y = Math.max(0.08, y + vy * tt - 4.9 * tt * tt); sc = 1 + 0.5 * Math.min(1, tt * 1.5); tilt = 0.3 * hh(k, 5) * Math.min(1, tt * 2);
      }
      h.position.set(cx, y, cz); h.scale.set(sc, 1, sc); h.rotation.set(tilt, 0, tilt * 0.6);
    });
    if (burst) {
      const vy = 11, tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * S.VAT_H)) / 9.8, tt = Math.min(tb, tl);
      this.lid.position.set(cx + 2.5 * tt, Math.max(0.1, S.VAT_H + vy * tt - 4.9 * tt * tt), cz + 1.5 * tt);
      this.lid.rotation.set(Math.min(1.4, tt * 3), 0, Math.min(0.5, tt));
    } else { this.lid.position.set(cx, S.VAT_H + 0.08, cz); this.lid.rotation.set(0, 0, 0); }
    if (this.tap) {
      const T = S.TAP, t0 = (f - (F.neighbouring - 2)) / FPS;
      if (t0 < 0) { this.tap.position.set(...T); this.tap.rotation.set(0, 0, 0); }
      else { const tt = Math.min(t0, 0.75); this.tap.position.set(T[0] - 4 * tt, Math.max(0.12, T[1] + 3 * tt - 4.9 * tt * tt), T[2] + 1.2 * tt); this.tap.rotation.set(0, 0, 8 * tt); }
    }
  }
}

// ---------------- hogsheads ----------------
class Barrels {
  body: THREE.InstancedMesh; hoops: THREE.InstancedMesh; private m4 = new THREE.Matrix4(); private q = new THREE.Quaternion();
  constructor(root: THREE.Object3D, private spots: { p: V3; rot?: [number, number, number] }[]) {
    const g = barrelGeo();
    this.body = new THREE.InstancedMesh(g.body, lam("barrelWood", () => ({ map: rep(ctex("barrelStaves", 512, 128, (gg, r) => {
      const cols = ["#a8703f", "#9a6436", "#b17a47", "#a06a3a"];
      for (let i = 0; i < 16; i++) { gg.fillStyle = cols[Math.floor(r() * 4)]; gg.fillRect(i * 32, 0, 32, 128); gg.fillStyle = "#3a2416"; gg.fillRect(i * 32, 0, 3, 128); }
    }), 1, 1) })), spots.length);
    this.hoops = new THREE.InstancedMesh(g.hoops, ironM(), spots.length);
    for (const m of [this.body, this.hoops]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); }
  }
  /** show(i) -> null to hide, or a y offset/rotation override */
  update(vis: boolean, show: (i: number) => { dy?: number; rot?: [number, number, number] } | null) {
    this.body.visible = this.hoops.visible = vis;
    if (!vis) return;
    this.spots.forEach((s, i) => {
      const o = show(i), r = o?.rot ?? s.rot ?? [0, 0, 0];
      this.m4.compose(V(s.p[0], s.p[1] + (o?.dy ?? 0), s.p[2]), this.q.setFromEuler(new THREE.Euler(r[0], r[1], r[2])), o ? V(1, 1, 1) : V(1e-4, 1e-4, 1e-4));
      this.body.setMatrixAt(i, this.m4); this.hoops.setMatrixAt(i, this.m4);
    });
    this.body.instanceMatrix.needsUpdate = true; this.hoops.instanceMatrix.needsUpdate = true;
  }
}

// ---------------- the back wall section that bursts: 4 x 5 brick blocks ----------------
type Chunk = { m: THREE.Mesh; c: V3; delay: number; vz: number; vy: number; w: number; vx: number };
const makeChunks = (root: THREE.Object3D) => {
  const out: Chunk[] = [], mat = lam("brickWall", () => ({ map: rep(brick(), 1, 1) }));
  for (let ix = 0; ix < 4; ix++) for (let iy = 0; iy < 5; iy++) {
    const x0 = -S.GAP + ix * 3, y0 = iy * 3, y1 = Math.min(S.BH, y0 + 3), z0 = S.WALL_Z - S.WALL_T, z1 = S.WALL_Z;
    const c: V3 = [x0 + 1.5, (y0 + y1) / 2, (z0 + z1) / 2];
    const g = boxGeo(V(x0, y0, z0), V(x0 + 3, y1, z1), 3, true).translate(-c[0], -c[1], -c[2]);
    // boxGeo UVs start at 0 on every block: the blocks start on 3 m multiples, so the brick courses still line up
    const m = new THREE.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true; m.position.set(...c); root.add(m);
    const mid = Math.abs(ix - 1.5);
    out.push({ m, c, delay: Math.round(mid * 2 + (4 - iy) * 0.8), vz: 8 + 5 * hh(ix * 5 + iy, 1) - mid, vy: 1.5 + 2.5 * hh(ix * 5 + iy, 2) + iy * 0.4, w: 2 + 2.5 * hh(ix * 5 + iy, 3), vx: (ix - 1.5) * 1.2 });
  }
  return out;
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
  private rrCache = new Map<number, number>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private sheet: BeerSheet; private pool3: THREE.Mesh; private dome: THREE.Mesh;
  private vatA: Vat; private vatB: Vat; private barrels: Barrels; private street: Barrels; private debris: Barrels; private seat: Barrels;
  private chunks: Chunk[];
  private fallers: { pivot: THREE.Group; z: number; h: number; beat: number }[] = [];
  private puddles: THREE.Mesh[] = [];
  private paper: THREE.Mesh; private paperA: THREE.Texture; private paperB: THREE.Texture;
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; k: number }[] = [];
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
    buildLondon(R, kit, sightLines());
    // the two houses that fall: each built around a pivot on its front base edge (local +z = the street side)
    for (const h of S.FALLERS) {
      const g = new THREE.Group(), pivot = new THREE.Group(), b = new Batch();
      g.position.set(S.SW, 0, h.z); g.rotation.y = -Math.PI / 2;
      house(b, 0, -4, 0, h.w, 8, h.h, h.si);
      b.build(pivot);
      pivot.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
      g.add(pivot); R.add(g);
      this.fallers.push({ pivot, z: h.z, h: h.h, beat: F[h.beat] as number });
    }
    this.chunks = makeChunks(R);
    this.vatA = new Vat(R, S.VAT_A, true, false);
    this.vatB = new Vat(R, S.VAT_B, false, true);
    this.barrels = new Barrels(R, S.BARRELS.map((p) => ({ p })));
    this.street = new Barrels(R, [{ p: [-3.45, 0, S.TAVERN.z - 2.4] }, { p: [-3.4, 0, S.TAVERN.z - 3.35] }, { p: [-3.45, S.BARREL_H + 0.02, S.TAVERN.z - 2.9] }]);
    this.debris = new Barrels(R, [[-1.8, 0.42, 30], [1.6, 0.42, 38.5], [-0.4, 0.42, 58], [2.6, 0.42, 14]].map(([x, y, z], i) => ({ p: [x, y, z] as V3, rot: [Math.PI / 2, 0, 0.6 + i] as [number, number, number] })));
    this.seat = new Barrels(R, [{ p: S.SEAT }]);
    this.sheet = new BeerSheet(R);
    const pg = new THREE.PlaneGeometry(2 * S.BX - 1.2, S.WALL_Z - S.BZ0 - 1.2, 40, 36).rotateX(-Math.PI / 2);
    const pc = new Float32Array(pg.attributes.position.count * 3);
    for (let i = 0; i < pg.attributes.position.count; i++) { _c.copy(C_PORTER).lerp(C_MID, 0.5 + 0.5 * hh(i, 7) * 0.4); pc.set([_c.r, _c.g, _c.b], i * 3); }
    pg.setAttribute("color", new THREE.BufferAttribute(pc, 3));
    this.pool3 = new THREE.Mesh(pg, beerMat()); this.pool3.position.set(0, 0, (S.WALL_Z - S.WALL_T + S.BZ0) / 2); this.pool3.receiveShadow = true; R.add(this.pool3);
    const dg = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    const dc = new Float32Array(dg.attributes.position.count * 3);
    for (let i = 0; i < dg.attributes.position.count; i++) { _c.copy(C_MID).lerp(C_FOAM, smooth((dg.attributes.position.getY(i) - 0.55) / 0.4)); dc.set([_c.r, _c.g, _c.b], i * 3); }
    dg.setAttribute("color", new THREE.BufferAttribute(dc, 3));
    this.dome = new THREE.Mesh(dg, beerMat()); R.add(this.dome);
    // puddles left in the street at sunset
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), lam("puddle", () => ({ color: "#6b3d1c" })));
      m.position.set((hh(i, 1) - 0.5) * 6, 0.015, 6 + i * 6.5 + hh(i, 2) * 3); m.scale.set(0.9 + 1.4 * hh(i, 3), 1, 0.7 + 1.2 * hh(i, 4)); m.receiveShadow = true;
      this.puddles.push(m); R.add(m);
    }
    // the tavern's hanging sign (unlit so the pictogram reads), turned toward the street
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.11), new THREE.MeshBasicMaterial({ map: ctex("tavernSign", 420, 360, (g) => fxTavernSign(new Pen(g))), alphaTest: 0.5, side: THREE.DoubleSide, color: 0xe6e6e6 }));
    sign.position.set(-S.SW + 0.95, 3.3, S.TAVERN.z - 1.0); sign.rotation.y = 1.15; sign.layers.set(NOINK); R.add(sign);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.08), ironM()); arm.position.set(-S.SW + 0.75, 3.88, S.TAVERN.z - 1.0); R.add(arm);
    // the office window view and the refund paper
    const W = S.WINDOW, [rx, , rz] = S.ROOM;
    const view = new THREE.Mesh(new THREE.PlaneGeometry(W.w + 0.5, (W.w + 0.5) * 4 / 3), new THREE.MeshBasicMaterial({ map: ctex("windowView", 600, 800, (g) => fxWindowView(new Pen(g))), fog: false }));
    view.position.set(rx + W.x, (W.y0 + W.y1) / 2, rz - 3.5 - 0.5); view.layers.set(NOINK); R.add(view);
    this.paperA = ctex("paperA", 512, 640, (g) => refundPaper(g, false)); this.paperB = ctex("paperB", 512, 640, (g) => refundPaper(g, true));
    this.paper = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.paperA }));
    this.paper.position.set(S.DESK.x + 0.22, S.DESK.h + 0.004, S.DESK.z + 0.08); this.paper.rotation.y = 0.12; this.paper.layers.set(NOINK); R.add(this.paper);
    // chimney smoke
    const smokeT = smokeTex();
    for (let k = 0; k < 7; k++) {
      const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.layers.set(NOINK);
      this.smoke.push({ m, mat, k: k / 7 }); R.add(m);
    }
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

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  private pose(id: number, f: number) {
    const t = f / FPS, fl = S.floodFor(id, f);
    // vats, barrels, pools
    this.vatA.update(id, f); this.vatB.update(id, f);
    const inside = id >= 4 && id <= 10;
    this.barrels.update(inside, (i) => (id === 10 && f >= S.barrelBurst(i) ? null : {}));
    this.street.update(id <= 2, () => ({}));
    this.debris.update(id === 13 || id === 18, (i) => (id === 13 ? { dy: Math.max(0, S.beerY(0, 30 + i * 9, fl) - 0.55) + 0.05 * Math.sin(t * 2 + i) } : {}));
    this.seat.update(id === 18, () => ({}));
    const py = S.poolY(f);
    this.pool3.visible = inside && py > 0;
    if (this.pool3.visible) {
      this.pool3.position.y = py;
      const p = this.pool3.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.05 * Math.sin(0.8 * x + 3 * t) + 0.04 * Math.sin(1.1 * z - 2.4 * t)); }
      p.needsUpdate = true; this.pool3.geometry.computeVertexNormals();
    }
    const du = (f - S.BURST) / 26;
    this.dome.visible = id === 9 && du >= 0 && du < 1;
    if (this.dome.visible) {
      const r = S.VAT_R * (1 + 1.8 * du), h = S.VAT_H * (1.25 - du) * (1 - 0.2 * du);
      this.dome.position.set(S.VAT_A[0], 0, S.VAT_A[2]); this.dome.scale.set(r, Math.max(0.2, h), r);
    }
    this.sheet.update(fl);
    for (const m of this.puddles) m.visible = id === 18;
    // the back wall: whole until the flood, blocks flying out on "suddenly", lying in the street afterwards
    for (const ch of this.chunks) {
      const tb = (f - S.WALL_GO - ch.delay) / FPS;
      if (id < 11 || tb < 0) { ch.m.position.set(...ch.c); ch.m.rotation.set(0, 0, 0); ch.m.visible = true; continue; }
      const tl = (ch.vy + Math.sqrt(ch.vy * ch.vy + 2 * 9.8 * (ch.c[1] - 0.35))) / 9.8, tt = Math.min(id >= 13 ? 9 : tb, tl);
      ch.m.position.set(ch.c[0] + ch.vx * tt, Math.max(0.35, ch.c[1] + ch.vy * tt - 4.9 * tt * tt), ch.c[2] + ch.vz * tt);
      ch.m.rotation.set(Math.min(Math.PI / 2, ch.w * (id >= 13 ? 9 : tb)), 0, 0.2 * (ch.vx > 0 ? 1 : -1) * Math.min(1, tt));
    }
    // the falling houses
    for (const h of this.fallers) {
      const max = Math.asin(Math.min(1, 7.7 / (h.h + 3.4)));
      const u = id >= 13 ? 1 : id === 12 ? clamp01((f - h.beat + 6) / 22) : 0;
      h.pivot.rotation.x = max * (u < 1 ? u * u : 1) + (u >= 1 && id === 12 ? 0.03 * Math.max(0, 1 - (f - h.beat - 16) / 10) * Math.sin(f) : 0);
    }
    this.paper.visible = id >= 15 && id <= 17;
    (this.paper.material as THREE.MeshBasicMaterial).map = (id === 16 && f >= F.refund) || id === 17 ? this.paperB : this.paperA;
    void PORTER_LIT;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // shadow map kept still between frames (wombat flicker fix): one size per shot, centre snapped to the texel grid
    let Rr = this.rrCache.get(id);
    if (Rr === undefined) {
      let sum = 0, n = 0;
      for (let ff = s.a; ff < s.b; ff += 3) { const cc = camAt(id, ff); sum += Math.hypot(cc.look[0] - cc.pos[0], cc.look[1] - cc.pos[1], cc.look[2] - cc.pos[2]); n++; }
      Rr = Math.ceil(THREE.MathUtils.clamp((sum / Math.max(1, n)) * 1.15 + 7, 12, 95));
      if (s.light === "golden") Rr = Math.max(Rr, 30);
      this.rrCache.set(id, Rr);
    }
    const lf = sunDir.clone().negate(), lr = lf.clone().cross(V(0, 1, 0)).normalize(), lu = lr.clone().cross(lf).normalize();
    const texel = (2 * Rr) / this.sun.shadow.mapSize.x, snap = (v: number) => Math.round(v / texel) * texel;
    const sfocus = lr.clone().multiplyScalar(snap(focus.dot(lr))).addScaledVector(lu, snap(focus.dot(lu))).addScaledVector(lf, focus.dot(lf));
    this.sun.position.copy(sfocus).addScaledVector(sunDir, 220); this.sun.target.position.copy(sfocus);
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
    for (const sm of this.smoke) {
      const u = (t * 0.11 + sm.k) % 1, sz = 3 + u * 9;
      sm.m.position.set(13 - u * 18, 31 + u * 13 + u * u * 4, -34 + u * 3);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.85 * (1 - u) ** 1.2;
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    this.pose(id, f);
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1);
    const st = stage(id, f, { pos: cam.position, right, up, sun: sunDir });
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
