// The one hero prop of this short: the planet the keeper builds, as a single group on its brass stand (bench units:
// centre at y = P.y, radius R). Its state comes from story.planetAt(f): bare grey rock with craters -> a sky shell ->
// one side roasting / the other frozen -> spinning, a night half sweeping over -> the sea rising out of the lowlands ->
// clouds and rain -> soil, grass and trees popping up from the pole outward -> cut open for the iron core -> the Moon on
// its string. The humans stand at the north pole, so the globe can spin under them; the same group, scaled down, sits in
// the keeper's collection.
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex, rng } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import type { PlanetState } from "./story";
import { P as PC, R, SHELL, SHELL_Y, MOON, MOON_R } from "./story";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ss = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------- the shape: height of the ground in planet radii for a unit direction ----------------
const hash = (x: number, y: number, z: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, y: number, z: number) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t: number) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z);
  const c = (i: number, j: number, k: number) => hash(X + i, Y + j, Z + k);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w);
};
const fbm = (x: number, y: number, z: number) => 0.55 * vnoise(x, y, z) + 0.3 * vnoise(2.1 * x + 7, 2.1 * y, 2.1 * z + 3) + 0.15 * vnoise(4.3 * x, 4.3 * y + 11, 4.3 * z);
/** 0 = sea floor, 1 = land (the pole, where the humans stand, is always land; its shore is closest toward +z) */
const landK = (x: number, y: number, z: number) => {
  const phi = Math.acos(Math.max(-1, Math.min(1, y))), front = Math.max(0, z / (Math.hypot(x, z) || 1));
  const n = fbm(x * 1.9 + 5.2, y * 1.9 + 1.3, z * 1.9 + 8.8);
  const cap = 0.74 - 0.2 * front ** 2 + 0.16 * (n - 0.5);
  return Math.max(ss(0.5, 0.56, n), 1 - ss(cap - 0.07, cap + 0.05, phi));
};
const CRATERS: [number, number, number, number][] = [[-0.62, 0.35, 0.7, 0.3], [0.55, 0.05, 0.83, 0.36], [-0.2, -0.35, 0.91, 0.26], [0.85, 0.42, 0.3, 0.22], [-0.95, -0.1, 0.28, 0.3], [0.2, -0.75, 0.62, 0.3], [0.1, 0.1, -1, 0.4], [-0.6, 0.2, -0.77, 0.3]];
const craterAt = (x: number, y: number, z: number) => {
  let d = 0;
  for (const [cx, cy, cz, r] of CRATERS) { const l = Math.hypot(cx, cy, cz), a = Math.acos(Math.max(-1, Math.min(1, (x * cx + y * cy + z * cz) / l))) / r; if (a < 1.25) d += a < 0.8 ? -0.034 * (1 - (a / 0.8) ** 4) : 0.016 * Math.sin((Math.PI * (a - 0.8)) / 0.45); }
  return d;
};
export const groundR = (x: number, y: number, z: number) => {
  const k = landK(x, y, z), phi = Math.acos(Math.max(-1, Math.min(1, y))), flat = ss(0.3, 0.6, phi);
  return 0.905 + 0.095 * k + flat * k * 0.05 * ss(0.52, 0.8, fbm(x * 3.1, y * 3.1 + 4, z * 3.1)) + flat * craterAt(x, y, z);
};
export const SEA = 0.962;
/** a point on the ground at polar angle phi (rad) and azimuth az (0 = toward +z, + = toward +x), bench units */
export const onGround = (phi: number, az: number): [number, number, number] => {
  const d: [number, number, number] = [Math.sin(phi) * Math.sin(az), Math.cos(phi), Math.sin(phi) * Math.cos(az)], r = groundR(...d) * R;
  return [PC[0] + d[0] * r, PC[1] + d[1] * r, PC[2] + d[2] * r];
};

const C = (h: string) => new THREE.Color(h);
const PAL = { grey: C("#b4b1c0"), greyD: C("#8e8a9e"), greyL: C("#d2cfda"), soil: C("#c79a62"), soilD: C("#a97b48"), sand: C("#f3dc9c"), grass: C("#6cc24a"), grassD: C("#4ba23c"), rock: C("#a58a78"), snow: C("#f6f8fc"), hot: C("#ff5a26"), hotL: C("#ffb23a"), ice: C("#dff3ff"), iceD: C("#8fc8f2") };
const ico = (detail: number) => { const g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute("uv"); g.deleteAttribute("normal"); return mergeVertices(g, 1e-5); };
/** the same vertices without the front half (z > 0), for the cut-open view */
const backIndex = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position, ix = g.index!, out: number[] = [];
  for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (p.getZ(a) <= 0.0 && p.getZ(b) <= 0.0 && p.getZ(c) <= 0.0) out.push(a, b, c); }
  const h = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) h.setAttribute(k, g.attributes[k]); h.setIndex(out);
  return h;
};

const SHELL_V = "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }";
const SHELL_F = "uniform float uK; uniform vec3 uC; varying vec3 vN; varying vec3 vV; void main(){ float fr = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uC, uK * (0.02 + 0.5 * pow(fr, 4.5))); }";

const treeGeo = (kind: number) => {
  const parts: THREE.BufferGeometry[] = [], add = (g0: THREE.BufferGeometry, col: string) => {
    const g = g0.index ? g0.toNonIndexed() : g0; g.deleteAttribute("uv"); const n = g.attributes.position.count, c = C(col), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); parts.push(g); };
  add(new THREE.CylinderGeometry(0.045, 0.065, 0.3, 8).translate(0, 0.13, 0), "#8a5a3a");
  if (kind === 0) { add(new THREE.ConeGeometry(0.26, 0.42, 12).translate(0, 0.46, 0), "#2f8f4e"); add(new THREE.ConeGeometry(0.2, 0.36, 12).translate(0, 0.7, 0), "#3aa65a"); }
  else if (kind === 1) { add(new THREE.SphereGeometry(0.25, 16, 12).scale(1, 0.95, 1).translate(0, 0.5, 0), "#5cc04a"); for (const [x, y, z] of [[0.15, 0.5, 0.17], [-0.16, 0.58, 0.12], [0.02, 0.4, 0.24], [-0.12, 0.42, 0.2]]) add(new THREE.SphereGeometry(0.04, 8, 6).translate(x, y, z), "#e8343a"); }
  else { add(new THREE.SphereGeometry(0.2, 16, 12).translate(0.07, 0.48, 0), "#49ad45"); add(new THREE.SphereGeometry(0.17, 16, 12).translate(-0.1, 0.42, 0.04), "#63c650"); }
  return mergeGeometries(parts, false)!;
};
/** trees: [polar angle, azimuth, size, kind]; the front of the pole stays clear for the cameras */
const TREES: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [[0.52, -1.75, 1.75, 1], [0.74, 1.72, 1.7, 0], [0.66, 2.5, 1.5, 0], [0.62, -2.6, 1.6, 2], [0.55, 3.1, 1.4, 1], [0.78, 1.3, 1.15, 2], [0.78, -1.25, 1.1, 0]];
  const r = rng(12);
  for (let i = 0; i < 900 && out.length < 64; i++) {
    const y = 1 - 2 * r(), phi = Math.acos(y), az = (r() - 0.5) * 2 * Math.PI, kind = Math.floor(r() * 3), s = 0.55 + 0.45 * r();
    const x = Math.sin(phi) * Math.sin(az), z = Math.sin(phi) * Math.cos(az);
    if (phi < 0.8 || phi > 2.5 || landK(x, y, z) < 0.98 || groundR(x, y, z) < 0.985) continue;
    if (out.some((t) => Math.acos(Math.min(1, Math.cos(t[0]) * y + Math.sin(t[0]) * Math.sin(phi) * Math.cos(t[1] - az))) < 0.17)) continue;
    out.push([phi, az, s, kind]);
  }
  return out;
})();
const CLOUDS: [number, number, number, number][] = [[1.15, -0.95, 0.3, 1.36], [1.45, 0.75, 0.34, 1.34], [0.95, 1.9, 0.28, 1.4], [1.0, -2.2, 0.3, 1.38], [2.0, -0.35, 0.32, 1.34], [1.7, 2.6, 0.34, 1.36], [1.9, -1.8, 0.28, 1.34]];
const cloudGeo = () => mergeVertices(mergeGeometries([[0, 0, 0, 0.5], [0.46, -0.06, 0.02, 0.36], [-0.48, -0.07, 0, 0.38], [0.2, 0.16, 0.1, 0.36], [-0.2, 0.13, -0.06, 0.34]].map(([x, y, z, r]) => { const g = new THREE.SphereGeometry(r, 16, 12).translate(x, y, z); g.scale(1, 0.72, 0.8); return g; }), false)!);

const glow = () => ctex("azGlow", 256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.35, "rgba(255,255,255,0.42)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });

export class Planet {
  root = new THREE.Group();
  private ball = new THREE.Group();                    // rock + sea + trees (spins about y)
  private rock: THREE.Mesh; private sea: THREE.Mesh;
  private full: [THREE.BufferGeometry, THREE.BufferGeometry]; private half: [THREE.BufferGeometry, THREE.BufferGeometry];
  private dirs: Float32Array; private meta: Float32Array; private col: THREE.BufferAttribute; private colKey = "";
  private trees: THREE.Mesh[] = []; private sky = new THREE.Group(); private clouds: THREE.Mesh[] = [];
  private shellF: THREE.ShaderMaterial; private shellB: THREE.ShaderMaterial; private shell = new THREE.Group();
  private night: THREE.Group; private nightM: THREE.MeshBasicMaterial;
  private rainCloud: THREE.Mesh; private rainM: THREE.MeshLambertMaterial; private rain: THREE.Mesh; private seeds: Float32Array;
  private moon = new THREE.Group(); private moonGlow: THREE.Sprite; private moonM: THREE.MeshLambertMaterial; private moonLit: THREE.MeshLambertMaterial; private string: THREE.Mesh; private moonBall: THREE.Mesh;
  stand = new THREE.Group();

  constructor(parent: THREE.Object3D, private space = false) {
    parent.add(this.root);
    this.ball.position.set(...PC); this.root.add(this.ball, this.stand);
    // ---- rock ----
    const g = ico(56), p = g.attributes.position as THREE.BufferAttribute, n = p.count;
    this.dirs = new Float32Array(p.array as Float32Array); this.meta = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, y, z), d: [number, number, number] = [x / l, y / l, z / l], r = groundR(...d);
      this.meta.set([r, fbm(d[0] * 6, d[1] * 6 + 2, d[2] * 6), craterAt(...d), Math.acos(d[1])], i * 4);
      p.setXYZ(i, d[0] * r, d[1] * r, d[2] * r);
    }
    g.computeVertexNormals();
    this.col = new THREE.BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute("color", this.col);
    // ---- sea (its colour follows the depth under it: light cyan at the shore) ----
    const w = ico(56), wp = w.attributes.position as THREE.BufferAttribute, wc = new Float32Array(wp.count * 3), deep = C("#1f7fdc"), mid = C("#36a6ee"), shal = C("#8fe6f2"), tmp = new THREE.Color();
    for (let i = 0; i < wp.count; i++) { const r = groundR(wp.getX(i), wp.getY(i), wp.getZ(i)), dep = SEA - r; tmp.copy(shal).lerp(mid, ss(0.0, 0.02, dep)).lerp(deep, ss(0.02, 0.05, dep)); wc.set([tmp.r, tmp.g, tmp.b], i * 3); }
    w.setAttribute("color", new THREE.BufferAttribute(wc, 3)); w.computeVertexNormals();
    this.full = [g, w]; this.half = [backIndex(g), backIndex(w)];
    this.rock = new THREE.Mesh(g, twoTone(new THREE.MeshLambertMaterial({ vertexColors: true })));
    this.sea = new THREE.Mesh(w, twoTone(new THREE.MeshPhongMaterial({ vertexColors: true, specular: "#9fc4e0", shininess: 70 })) as unknown as THREE.Material);
    for (const m of [this.rock, this.sea]) { m.castShadow = m.receiveShadow = true; this.ball.add(m); }
    // ---- trees ----
    const kinds = [0, 1, 2].map(treeGeo), tm = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true })), up = new THREE.Vector3(0, 1, 0);
    for (const [phi, az, , kind] of TREES) {
      const d = new THREE.Vector3(Math.sin(phi) * Math.sin(az), Math.cos(phi), Math.sin(phi) * Math.cos(az)), m = new THREE.Mesh(kinds[kind], tm);
      m.position.copy(d).multiplyScalar(R * groundR(d.x, d.y, d.z) - 0.015); m.quaternion.setFromUnitVectors(up, d); m.castShadow = m.receiveShadow = true; m.visible = false;
      this.trees.push(m); this.ball.add(m);
    }
    // ---- the sky shell: a light blue fill behind everything + a bright rim in front ----
    // the fill behind everything: faint in the lab; in open space it IS the sky (a blue bubble, paler near the ground)
    this.shellB = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 }, uTop: { value: C("#9fdcff") }, uLow: { value: C("#9fdcff") } }, transparent: true, side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform float uA; uniform vec3 uTop; uniform vec3 uLow; varying float vY; void main(){ gl_FragColor = vec4(mix(uLow, uTop, smoothstep(0.0, 0.95, vY)), uA); }" });
    this.shellF = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uC: { value: C("#c8f0ff") } }, vertexShader: SHELL_V, fragmentShader: SHELL_F, transparent: true, depthWrite: false });
    const sg = new THREE.SphereGeometry(1, 64, 40), sb = new THREE.Mesh(sg, this.shellB), sf = new THREE.Mesh(sg, this.shellF);
    sb.renderOrder = 2; sf.renderOrder = 6; for (const m of [sb, sf]) m.layers.set(NOINK);
    this.shell.add(sb, sf); this.shell.position.set(PC[0], PC[1] + SHELL_Y, PC[2]); this.root.add(this.shell);
    // ---- the night half ----
    const stars = ctex("azNight", 1024, 512, (c, r) => { c.fillStyle = "#16245e"; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,250,220,${0.5 + 0.5 * r()})`; c.beginPath(); c.arc(r() * 1024, r() * 512, 2 + 3 * r(), 0, 7); c.fill(); } });
    this.nightM = new THREE.MeshBasicMaterial({ map: stars, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    const nm = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32, 0, Math.PI), this.nightM); nm.layers.set(NOINK); nm.renderOrder = 5;
    nm.rotation.y = Math.PI / 2;                       // the half sphere around +x: the side away from the lamp
    this.night = new THREE.Group(); this.night.add(nm); this.night.position.set(PC[0], PC[1] + SHELL_Y, PC[2]); this.root.add(this.night);
    // ---- clouds, the rain cloud and its rain ----
    const cg = cloudGeo(), cm = twoTone(new THREE.MeshLambertMaterial({ color: "#f4f8ff" }));
    for (const [phi, az, s, r] of CLOUDS) { const m = new THREE.Mesh(cg, cm); m.position.set(Math.sin(phi) * Math.sin(az), Math.cos(phi), Math.sin(phi) * Math.cos(az)).multiplyScalar(r * R); m.rotation.y = az; m.userData.s = s * R; m.castShadow = true; m.receiveShadow = false; this.clouds.push(m); this.sky.add(m); }
    this.sky.position.set(...PC); this.root.add(this.sky);
    this.rainM = twoTone(new THREE.MeshLambertMaterial({ color: "#ffffff" }));
    this.rainCloud = new THREE.Mesh(cg, this.rainM); this.rainCloud.castShadow = false; this.root.add(this.rainCloud);
    const N = 150, rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 12), 3));
    { // each drop is a thin quad (two triangles would need an index: 4 points -> 6 indices)
      const ix: number[] = []; for (let i = 0; i < N; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); rg.setIndex(ix);
    }
    const rr = rng(5); this.seeds = new Float32Array(N * 3).map(() => rr());
    this.rain = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: C("#4fb4f6"), side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false }));
    this.rain.frustumCulled = false; this.rain.layers.set(NOINK); this.rain.renderOrder = 4; this.root.add(this.rain);
    // ---- the Moon: a little cratered ball on a string ----
    const mg = ico(20), mp = mg.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i), r = 1 + 1.6 * craterAt(x, y, z); mp.setXYZ(i, x * r, y * r, z * r); }
    mg.computeVertexNormals();
    this.moonM = twoTone(new THREE.MeshLambertMaterial({ color: "#d9d4c4" })); this.moonLit = twoTone(new THREE.MeshLambertMaterial({ color: "#ffeb9a" }), 5);
    this.moonBall = new THREE.Mesh(mg, this.moonM); this.moonBall.scale.setScalar(MOON_R);
    this.string = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 6, 6).translate(0, 3 + MOON_R * 0.9, 0), new THREE.MeshBasicMaterial({ color: "#3a2a4a" })); this.string.layers.set(NOINK);
    this.moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: new THREE.Color(1, 0.86, 0.5), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); this.moonGlow.scale.setScalar(MOON_R * 6.5); this.moonGlow.layers.set(NOINK);
    this.moon.add(this.moonBall, this.string, this.moonGlow); this.root.add(this.moon);
    // ---- the brass stand ----
    const brass = twoTone(new THREE.MeshPhongMaterial({ color: "#e9b03a", specular: "#8a6a20", shininess: 40 })) as unknown as THREE.Material, dark = twoTone(new THREE.MeshLambertMaterial({ color: "#6a4fb0" }));
    const addS = (geo: THREE.BufferGeometry, m: THREE.Material) => { const k = new THREE.Mesh(geo, m); k.castShadow = k.receiveShadow = true; this.stand.add(k); };
    const rs = 0.9, ys = PC[1] - Math.sqrt(R * R - rs * rs);
    addS(new THREE.LatheGeometry([[0, 0], [1.25, 0], [1.32, 0.08], [1.32, 0.5], [1.22, 0.6], [0, 0.6]].map(([x, y]) => new THREE.Vector2(x, y)), 48), dark);
    addS(new THREE.LatheGeometry([[0.0, 0.6], [0.62, 0.6], [0.36, 0.74], [0.26, 0.95], [0.34, ys - 0.28], [0.6, ys - 0.14], [rs + 0.02, ys - 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 40), brass);
    addS(new THREE.TorusGeometry(rs, 0.085, 14, 56).rotateX(Math.PI / 2).translate(0, ys, 0), brass);
  }

  private paint(s: PlanetState) {
    const q = (v: number) => Math.round(v * 60) / 60, key = [s.soil, s.green, s.roast].map(q).join("|");
    if (key === this.colKey) return;
    this.colKey = key;
    const a = this.col.array as Float32Array, c = new THREE.Color(), b = new THREE.Color(), n = this.col.count;
    for (let i = 0; i < n; i++) {
      const r = this.meta[i * 4], nz = this.meta[i * 4 + 1], cr = this.meta[i * 4 + 2], phi = this.meta[i * 4 + 3], x = this.dirs[i * 3] / 1;
      c.copy(PAL.greyD).lerp(PAL.greyL, ss(0.25, 0.75, nz)).lerp(PAL.grey, 0.45);
      if (cr < -0.004) c.lerp(PAL.greyD, 0.75 * ss(0.004, 0.03, -cr));
      if (r < 0.95) c.lerp(PAL.greyD, 0.55);
      const so = clamp01(s.soil * 1.6 - 0.6 * (phi / Math.PI));
      if (so > 0) { b.copy(PAL.soilD).lerp(PAL.soil, ss(0.3, 0.6, nz)).lerp(PAL.sand, 1 - ss(SEA + 0.006, SEA + 0.02, r)); c.lerp(b, so); }
      const gk = ss(0, 0.35, s.green * (Math.PI + 0.5) - phi);
      if (gk > 0) { b.copy(PAL.grassD).lerp(PAL.grass, ss(0.35, 0.6, nz)).lerp(PAL.sand, 1 - ss(SEA + 0.008, SEA + 0.017, r)).lerp(PAL.rock, ss(1.018, 1.03, r)).lerp(PAL.snow, ss(1.032, 1.042, r)); if (phi > 2.55) b.lerp(PAL.snow, ss(2.55, 2.7, phi)); c.lerp(b, gk); }
      if (s.roast > 0) {
        const hk = s.roast * ss(0.08, 0.5, -x + 0.12 * (nz - 0.5)), ck = s.roast * ss(0.08, 0.5, x + 0.12 * (nz - 0.5));
        if (hk > 0) { b.copy(PAL.hot).lerp(PAL.hotL, ss(0.45, 0.7, nz)); c.lerp(b, 0.92 * hk); }
        if (ck > 0) { b.copy(PAL.iceD).lerp(PAL.ice, ss(0.3, 0.55, nz)); c.lerp(b, 0.95 * ck); }
      }
      a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b;
    }
    this.col.needsUpdate = true;
  }

  update(s: PlanetState, t: number) {
    this.root.visible = s.visible; if (!s.visible) return;
    this.root.position.set(...s.at); this.root.scale.setScalar(s.scale);
    this.ball.position.set(PC[0], PC[1] + s.lift, PC[2]);
    this.ball.rotation.y = s.cut ? 0 : s.angle;
    this.paint(s);
    const set = s.cut ? this.half : this.full;
    this.rock.geometry = set[0]; this.sea.geometry = set[1];
    this.rock.scale.setScalar(R); this.sea.visible = s.sea > 0.01; this.sea.scale.setScalar(R * lerp(0.9, SEA, s.sea));
    for (const m of [this.rock, this.sea]) (m.material as THREE.Material).side = s.cut ? THREE.DoubleSide : THREE.FrontSide;
    this.trees.forEach((m, i) => {
      const [phi, , sz] = TREES[i], u = clamp01((s.trees * 3.2 - phi) / 0.35), k = u <= 0 ? 0 : u < 0.7 ? 1.18 * ss(0, 0.7, u) : 1.18 - 0.18 * ss(0.7, 1, u);
      m.visible = k > 0.01 && !(s.cut && m.position.z > 0); m.scale.setScalar(Math.max(0.001, k * sz * 0.86)); m.scale.y *= 1 + 0.025 * Math.sin(t * 2.2 + i * 1.7);
    });
    // sky
    this.shell.visible = s.air > 0.005; this.shell.scale.setScalar(SHELL * (0.45 + 0.55 * s.air)); const air = Math.min(1, s.air), ub = this.shellB.uniforms; this.shellF.uniforms.uK.value = air * (this.space ? 1.5 : 1);
    if (this.space) { ub.uA.value = 0.94 * air; (ub.uTop.value as THREE.Color).set(s.dark ? "#141c52" : "#3f9fee"); (ub.uLow.value as THREE.Color).set(s.dark ? "#26347e" : "#b4ecff"); }
    else ub.uA.value = 0.26 * air * (1 - 0.7 * s.dark);
    this.night.visible = s.night > 0.01; this.nightM.opacity = 0.62 * s.night; this.night.scale.setScalar(SHELL * 0.985); this.night.rotation.z = s.nightRot;
    this.sky.rotation.y = 0.06 * t; this.clouds.forEach((m, i) => { const k = clamp01(s.clouds * 1.6 - i * 0.1); m.visible = k > 0.01 && !s.cut; m.scale.setScalar(Math.max(0.001, k * m.userData.s)); });
    // the rain cloud over the pole (white while it fills, grey when it rains)
    const T = PC[1] + R, ck = s.rainCloud; this.rainCloud.visible = ck > 0.01;
    this.rainCloud.position.set(0.02 + 0.05 * Math.sin(t * 1.3), T + 1.9, -0.05); this.rainCloud.scale.set(1.2 * ck, 1.0 * ck, 1.0 * ck); this.rainM.color.set("#ffffff").lerp(C("#9fb0cc"), s.rain);
    this.rain.visible = s.rain > 0.02;
    if (this.rain.visible) {
      const a = this.rain.geometry.attributes.position as THREE.BufferAttribute, N = this.seeds.length / 3, H = 1.9;
      for (let i = 0; i < N; i++) {
        const on = i < N * s.rain, r0 = 0.86 * Math.sqrt(this.seeds[i * 3]), th = 6.283 * this.seeds[i * 3 + 1], x = r0 * Math.cos(th) * 1.05, z = r0 * Math.sin(th) * 0.85, y = on ? T + 1.78 - ((t * 4.2 + this.seeds[i * 3 + 2] * H) % H) : -50, w = 0.014, l = 0.2;
        a.setXYZ(i * 4, x - w, y, z); a.setXYZ(i * 4 + 1, x + w, y, z); a.setXYZ(i * 4 + 2, x + w, y + l, z); a.setXYZ(i * 4 + 3, x - w, y + l, z);
      }
      a.needsUpdate = true;
    }
    // the Moon
    this.moon.visible = s.moon > 0.01; this.moon.position.set(MOON[0], MOON[1] + 4.2 * (1 - s.moon), MOON[2]); this.moon.rotation.z = 0.07 * Math.sin(t * 2.6) * s.moonSwing;
    this.moonBall.material = s.moonOn > 0.5 ? this.moonLit : this.moonM; (this.moonGlow.material as THREE.SpriteMaterial).opacity = 0.75 * s.moonOn; this.string.visible = s.moonString;
  }
}
