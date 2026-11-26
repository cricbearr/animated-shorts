// The bush as one three.js scene: sky, clouds, dry grass, the burrow mound, rocks, a log, gum trees, the slope test,
// "your" room, the cutaway gut (animated half-pipe intestine + the travelling poop that turns into a cube), the 3D
// poop cubes, and the cast. update(id, f, camera) poses everything for shot `id` at frame f.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, Ray, kitClone, buildBush, lam } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, W_GEO } from "./cast";
import * as S from "./story";
import { FPS, SHOTS, camAt, FOREGROUND, ShotDef, V3, smooth, clamp01 } from "./story";

// ---------------- assets ----------------
const KENNEY = ["grass_large", "log_large"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`wombat/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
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

// ---------------- 3D poop ----------------
let cubeG: THREE.BufferGeometry | null = null, ballG: THREE.BufferGeometry | null = null;
const cubeGeo = () => (cubeG ??= new RoundedBoxGeometry(S.CUBE, S.CUBE, S.CUBE, 3, S.CUBE * 0.14));
const ballGeo = () => (ballG ??= new THREE.SphereGeometry(0.05, 28, 16));
const poopTex = () => ctex("poopHD", 256, 256, (g, r) => {
  g.fillStyle = "#7c5335"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { g.fillStyle = r() > 0.5 ? "rgba(60,36,20,0.35)" : "rgba(170,120,80,0.22)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 9, 1.5 + r() * 3, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(196,170,110,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const x = r() * 256, y = r() * 256, a = r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 * Math.cos(a), y + 14 * Math.sin(a)); g.stroke(); } // grass fibres
});
const poopMat = () => lam("poop", () => ({ map: poopTex() }));

// ---------------- the cutaway gut (shot 6) ----------------
// A half-pipe of intestine (the lower half, cut along its length) lying along +x: inner wall animated per frame
// (a slow peristaltic wave in the soft regions, a balloon stretch on "stretch", a squeeze ring around the poop),
// two lengthwise stiff strips (deeper red, thicker wall) that barely move, a flat cut rim, an outer wall, and a
// dark-pink body cavity around it (hides the sky). The poop rides along the bottom and morphs from a soft sausage
// into a rounded cube (superellipsoid exponent 2 -> 9) as the squeeze passes.
const NX = 170, NP = 44;
const STIFF = (phi: number) => { const a = Math.exp(-(((phi - 0.8) / 0.2) ** 4)), b = Math.exp(-(((phi - (Math.PI - 0.8)) / 0.2) ** 4)); return Math.max(a, b); };
class Gut {
  g = new THREE.Group();
  private inner: THREE.Mesh; private pos: Float32Array; private poop: THREE.Mesh; private base: Float32Array;
  constructor(root: THREE.Object3D) {
    const [gx, , gz] = S.GUT, Y = S.GUT_Y, R = S.GUT_R, L = S.GUT_L, TH = 0.22;
    // inner wall (animated), vertex colours soft pink / stiff deep red
    const geo = new THREE.BufferGeometry(), n = (NX + 1) * (NP + 1);
    this.pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = [];
    const soft = new THREE.Color("#ee8e8f"), stiff = new THREE.Color("#b9475d"), c = new THREE.Color();
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NP; j++) {
      const k = i * (NP + 1) + j, phi = (j / NP) * Math.PI;
      c.copy(soft).lerp(stiff, STIFF(phi)); col.set([c.r, c.g, c.b], k * 3);
      uv.set([i / NX * 8, j / NP], k * 2);
      if (i < NX && j < NP) { const a = k, b = k + NP + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    this.inner = new THREE.Mesh(geo, lam("gutInner", () => ({ vertexColors: true, side: THREE.DoubleSide })));
    this.inner.receiveShadow = true; this.inner.castShadow = false; // a moving double-sided surface in its own shadow map = crawling acne
    this.inner.position.set(gx, Y, gz);
    this.g.add(this.inner);
    // outer wall + cut rim (static)
    const outer = new THREE.CylinderGeometry(R + TH, R + TH, 2 * L, 48, 1, true, Math.PI / 2, Math.PI);
    outer.rotateZ(Math.PI / 2);
    const om = new THREE.Mesh(outer, lam("gutOuter", () => ({ color: "#d9707a", side: THREE.DoubleSide })));
    om.position.set(gx, Y, gz); om.castShadow = true; om.receiveShadow = false; this.g.add(om);
    const rimM = lam("gutRim", () => ({ color: "#f6b8ad" }));
    for (const sz of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.BoxGeometry(2 * L, 0.03, TH + 0.02), rimM);
      rim.position.set(gx, Y - 0.015, gz + sz * (R + TH / 2)); rim.receiveShadow = true; this.g.add(rim);
    }
    for (const sx of [-1, 1]) { // end cuts: half-rings
      const ring = new THREE.RingGeometry(R, R + TH, 40, 1, Math.PI, Math.PI); ring.rotateY(Math.PI / 2);
      const m = new THREE.Mesh(ring, lam("gutRimEnd", () => ({ color: "#f3aea6", side: THREE.DoubleSide }))); m.position.set(gx + sx * L, Y, gz); this.g.add(m);
    }
    // body cavity: floor, soft loops of other intestine around, a dark-pink dome (no sky in here)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48).rotateX(-Math.PI / 2), lam("cavityFloor", () => ({ color: "#8c3f55" })));
    floor.position.set(gx, 0, gz); floor.receiveShadow = true; this.g.add(floor);
    const loopM = lam("gutLoop", () => ({ color: "#e27e86" }));
    for (const [dx, dz, rr, tube, rot] of [[-6, -6.5, 3.2, 1.0, 0.3], [5, -7, 2.8, 0.95, -0.4], [12, -4.5, 3.0, 1.0, 0.9], [-14, -3.5, 3.4, 1.1, -0.2], [2, -11, 3.6, 1.1, 0.1], [-9, 6, 2.6, 0.9, 0.6], [9, 6.5, 2.8, 0.9, -0.7]] as const) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(rr, tube, 18, 48), loopM);
      t.rotation.set(-Math.PI / 2 + 0.25, 0, rot); t.position.set(gx + dx, tube * 0.85, gz + dz); t.castShadow = true; t.receiveShadow = true; this.g.add(t);
    }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(34, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#6b2c42"), side: THREE.BackSide, fog: false }));
    dome.position.set(gx, 0, gz); dome.layers.set(NOINK); this.g.add(dome);
    // the poop (superellipsoid morph target)
    const sg = new THREE.SphereGeometry(1, 48, 28);
    this.base = new Float32Array(sg.attributes.position.array as Float32Array);
    this.poop = new THREE.Mesh(sg, poopMat()); this.poop.castShadow = true; this.poop.receiveShadow = false; this.g.add(this.poop);
    this.g.visible = false;
    root.add(this.g);
  }
  /** inner radius at axial x (local), angle phi (0 = near rim, pi = far rim), frame f */
  private radius(x: number, phi: number, f: number) {
    const t = f / FPS, st = STIFF(phi), fall = Math.sin(phi) ** 0.7;
    const stretch = smooth((f - S.F.stretch + 6) / 10) * (1 - smooth((f - S.F.stiffer - 18) / 14));
    const wave = (0.05 + 0.13 * stretch) * Math.sin(2 * Math.PI * (x / 3.2 - t * 0.55));
    let r = S.GUT_R + (1 - st) * wave * fall - 0.07 * st * fall;
    const px = S.poopX(f);
    if (f >= S.F.follow) { const d = (x - px) / 0.75; r -= (1 - 0.7 * st) * 0.3 * Math.exp(-d * d) * fall * smooth((f - S.F.squeeze + 40) / 30); }
    // flicker fix: the wave and the squeeze used to push the wall through the poop, so the moving intersection line
    // (and the ink drawn along it) crawled every frame. Keep the wall just outside the poop's bounding box: in the
    // cross-section, a ray from the axis at angle phi leaves the box at s = min((h - yc)/sin(phi), h/|cos(phi)|).
    const { h, sx, yc } = this.poopBox(f), half = h * sx, w = clamp01((half + 0.12 - Math.abs(x - px)) / 0.12);
    if (w > 0) {
      const sn = Math.max(1e-3, Math.sin(phi)), cs = Math.abs(Math.cos(phi));
      const out = Math.min((h - yc) / sn, cs > 1e-3 ? h / cs : 1e9);
      if ((-h - yc) / sn <= out) r = Math.max(r, w * (out + 0.04));
    }
    return r;
  }
  /** poop half-size h, x stretch sx, centre height yc relative to the gut axis (the morph pose at frame f) */
  private poopBox(f: number) {
    const m = smooth((f - (S.F.squeeze - 30)) / (S.F.cubes - 6 - (S.F.squeeze - 30)));
    const h = 0.4, sx = 1.55 - 0.55 * m;
    return { m, h, sx, yc: -S.GUT_R + h + 0.03 };
  }
  update(id: number, f: number) {
    this.g.visible = id === 6;
    if (!this.g.visible) return;
    const L = S.GUT_L, p = this.pos;
    for (let i = 0; i <= NX; i++) {
      const x = -L + (2 * L * i) / NX;
      for (let j = 0; j <= NP; j++) {
        const phi = (j / NP) * Math.PI, r = this.radius(x, phi, f), k = (i * (NP + 1) + j) * 3;
        p[k] = x; p[k + 1] = -r * Math.sin(phi); p[k + 2] = r * Math.cos(phi);
      }
    }
    const geo = this.inner.geometry;
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    // poop: sausage -> rounded cube
    const { m, h, sx, yc } = this.poopBox(f), n = 2 + 7 * m;
    const out = this.poop.geometry.attributes.position.array as Float32Array, b = this.base;
    for (let i = 0; i < b.length; i += 3) {
      const x = b[i], y = b[i + 1], z = b[i + 2];
      const s = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (1 / n) || 1;
      out[i] = (x / s) * h * sx; out[i + 1] = (y / s) * h; out[i + 2] = (z / s) * h;
    }
    this.poop.geometry.attributes.position.needsUpdate = true; this.poop.geometry.computeVertexNormals();
    this.poop.position.set(S.GUT[0] + S.poopX(f), S.GUT_Y + yc, S.GUT[2]); // no per-frame wobble (it read as jitter)
    this.poop.rotation.set(0, 0.25 * m, 0);
  }
}
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private wombats: Actor[] = [];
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
  private cubes: THREE.Mesh[] = []; private balls: THREE.Mesh[] = []; private gut: Gut;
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
    buildBush(R, kit, S, sightLines());
    this.gut = new Gut(R);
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
    // Shadow map kept still between frames (flicker fix): one size per shot (a size that changed every frame with the
    // camera distance rescaled the shadow texels every frame), and its centre snapped to the shadow-texel grid in
    // light space (a centre that slid with a moving look point made every shadow edge and acne pattern shimmer).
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
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    this.gut.update(id, f);
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0, ci = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1, isW = p.geo === "wombat";
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.0 * sc2, p.z), 3.5 * sc2))) continue;
      const a = isW ? this.actor(this.wombats, ci++, W_GEO) : this.actor(this.actors, ai++);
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
    for (let i = ci; i < this.wombats.length; i++) this.wombats[i].mesh.visible = false;
    // ---- 3D poop: cubes + the round ball ----
    let ki = 0, bi = 0;
    for (const so of st.solids) {
      const list = so.kind === "cube" ? this.cubes : this.balls, i = so.kind === "cube" ? ki++ : bi++;
      while (list.length <= i) { const m = new THREE.Mesh(so.kind === "cube" ? cubeGeo() : ballGeo(), poopMat()); m.castShadow = true; m.receiveShadow = false; m.rotation.order = "YXZ"; this.root.add(m); list.push(m); }
      const m = list[i], sc = so.s ?? 1;
      m.visible = sc > 0.01; m.position.set(so.x, so.y, so.z); m.rotation.set(so.rx ?? 0, so.ry ?? 0, so.rz ?? 0); m.scale.setScalar(Math.max(0.01, sc));
    }
    for (let i = ki; i < this.cubes.length; i++) this.cubes[i].visible = false;
    for (let i = bi; i < this.balls.length; i++) this.balls[i].visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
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
