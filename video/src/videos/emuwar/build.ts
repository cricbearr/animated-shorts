// Static scenery: merged batches (one mesh per material), box-section strands rebuilt along a path every frame
// (chains, rails), and the town on both banks: gabled houses with painted facades, church, mill + chimneys, quay,
// hills and CC0 Kenney props (trees, lanterns, stalls, hedges).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0 } from "./story";
import * as ST from "./story";
import { brick, rng, ctex, rep, facadeHD, roofHD, stoneHD, grassHD, cobbleHD } from "./paint";
import { twoTone } from "./shade";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- materials (shared, cached) ----------------
const mats = new Map<string, THREE.Material>();
/** materials whose Strands are built as real interlocking chain links (MAT pass) instead of a textured box tube */
const CHAIN_MATS = new WeakSet<THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    if (key === "chainHD") {
      // MAT pass: the chain material (world.ts) becomes slate blue-grey iron with a soft painted-metal highlight;
      // its Strands switch to link geometry, so links read in close-ups (bank f1780, overhead f1650)
      const c = twoTone(new THREE.MeshPhongMaterial({ color: "#7a8490", specular: "#6c727b", shininess: 30 }));
      CHAIN_MATS.add(c);
      m = c as unknown as THREE.MeshLambertMaterial;
    } else m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};
const lamOf = new Map<string, THREE.MeshLambertMaterial>();
// the nature kit ships a teal palette; our valley wants storybook greens and browns
const GREENS = ["#62ae4c", "#56a447", "#72b853"];
const RECOLOR: Record<string, string> = { grass: "#6aab4f", leafsDark: "#4a9142", woodBark: "#8a5a3c", woodInner: "#e8cfa4", wood: "#a8724a",
  woodDark: "#7a4f33", dirt: "#8a6a4a", stone: "#b7b4ad" };
/** Kenney GLB materials -> Lambert, so the whole world shares one lighting model */
const toLambert = (m: THREE.Material) => {
  let l = lamOf.get(m.uuid);
  if (!l) {
    const s = m as THREE.MeshStandardMaterial;
    const col = m.name === "leafsGreen" ? GREENS[lamOf.size % 3] : RECOLOR[m.name];
    l = twoTone(new THREE.MeshLambertMaterial({ color: col ? new THREE.Color(col) : s.color?.clone() ?? new THREE.Color("#ffffff"), map: s.map ?? null, side: s.side, alphaTest: s.alphaTest }));
    lamOf.set(m.uuid, l);
  }
  return l;
};

// ---------------- geometry pieces ----------------
const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};
/** quad a,b,c,d counter-clockwise seen from its front; uv (u0,v0) at a, (u1,v1) at c */
export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};
export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};
/** axis box from min to max, texture tiled every `tile` metres (0 = one image per face) */
export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z], [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};

/** collects pieces by material and merges them into one static mesh per material */
export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  addObject(o: THREE.Object3D, m: THREE.Matrix4) {
    o.updateMatrixWorld(true);
    o.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      this.add(mesh.geometry, toLambert(Array.isArray(mesh.material) ? mesh.material[0] : mesh.material), new THREE.Matrix4().multiplyMatrices(m, mesh.matrixWorld));
    });
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

// ---------------- strands: box-section tube along a path, rebuilt in place ----------------
// chain-link template (MAT pass): a stadium-shaped ring tube in link space (x along the chain, y in the ring plane,
// z across), NS centre-line samples x NR tube sides, smooth normals (clean ink silhouettes, no facet creases)
const LNS = 16, LNR = 6;
type LinkT = { p: Float32Array; n: Float32Array; idx: number[]; pitch: number };
const linkTemplate = (h: number): LinkT => {
  const ow = h * 0.85, rb = ow * 0.14, ol = ow * 1.62, rc = ow / 2 - rb, hl = ol / 2 - rb - rc;
  const p = new Float32Array(LNS * LNR * 3), n = new Float32Array(LNS * LNR * 3), idx: number[] = [];
  for (let j = 0; j < LNS; j++) {
    const th = (2 * Math.PI * (j + 0.5)) / LNS, nx = Math.cos(th), ny = Math.sin(th);
    const cx = rc * nx + Math.sign(nx) * hl, cy = rc * ny;
    for (let k = 0; k < LNR; k++) {
      const ph = (2 * Math.PI * k) / LNR, cp = Math.cos(ph), sp = Math.sin(ph), o = (j * LNR + k) * 3;
      p[o] = cx + rb * cp * nx; p[o + 1] = cy + rb * cp * ny; p[o + 2] = rb * sp;
      n[o] = cp * nx; n[o + 1] = cp * ny; n[o + 2] = sp;
      const a = j * LNR + k, b = j * LNR + ((k + 1) % LNR), c = ((j + 1) % LNS) * LNR + ((k + 1) % LNR), d = ((j + 1) % LNS) * LNR + k;
      idx.push(a, d, c, a, c, b); // outward winding
    }
  }
  return { p, n, idx, pitch: ol - 4 * rb };
};

export class Strand {
  mesh: THREE.Mesh;
  private pos: Float32Array; private nor: Float32Array; private uv: Float32Array;
  private lt: LinkT | null = null; private maxLinks = 0;
  constructor(public n: number, public w: number, public h: number, mat: THREE.Material, public tile = 1, cast = true) {
    const g = new THREE.BufferGeometry();
    if (CHAIN_MATS.has(mat)) {
      // link mode: up to maxLinks interlocking links laid along the path every frame (draw range = links used)
      const lt = (this.lt = linkTemplate(h)), nv = LNS * LNR;
      this.maxLinks = 440;
      this.pos = new Float32Array(this.maxLinks * nv * 3); this.nor = new Float32Array(this.maxLinks * nv * 3); this.uv = new Float32Array(this.maxLinks * nv * 2);
      const idx = new Uint32Array(this.maxLinks * lt.idx.length);
      for (let l = 0; l < this.maxLinks; l++) for (let i = 0; i < lt.idx.length; i++) idx[l * lt.idx.length + i] = lt.idx[i] + l * nv;
      g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(this.uv, 2));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.setDrawRange(0, 0);
    } else {
      this.pos = new Float32Array(n * 12); this.nor = new Float32Array(n * 12); this.uv = new Float32Array(n * 8);
      g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(this.uv, 2));
      const idx: number[] = [];
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) {
        const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c = (i + 1) * 4 + ((k + 1) % 4), d = (i + 1) * 4 + k;
        idx.push(a, b, c, a, c, d);
      }
      g.setIndex(idx);
    }
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false; this.mesh.castShadow = cast; this.mesh.receiveShadow = true;
  }
  private T = new THREE.Vector3(); private S = new THREE.Vector3(); private N = new THREE.Vector3();
  /** link mode: links every `pitch` along the polyline, centred, alternating ring plane (vertical / horizontal) */
  private setLinks(pts: THREE.Vector3[], lt: LinkT) {
    const { T, S, N } = this, nv = LNS * LNR;
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = cum[cum.length - 1], count = Math.max(0, Math.min(this.maxLinks, Math.floor(total / lt.pitch)));
    const s0 = (total - (count - 1) * lt.pitch) / 2;
    let seg = 1;
    for (let l = 0; l < count; l++) {
      const s = s0 + l * lt.pitch;
      while (seg < pts.length - 1 && cum[seg] < s) seg++;
      const a = pts[seg - 1], b = pts[seg], u = (s - cum[seg - 1]) / Math.max(1e-6, cum[seg] - cum[seg - 1]);
      const px = a.x + (b.x - a.x) * u, py = a.y + (b.y - a.y) * u, pz = a.z + (b.z - a.z) * u;
      T.subVectors(b, a).normalize();
      S.set(-T.z, 0, T.x); // T x up
      if (S.lengthSq() < 1e-6) S.set(1, 0, 0);
      S.normalize(); N.crossVectors(S, T).normalize();
      const odd = l % 2 === 1;
      // ring plane: (T, N) for even links, (T, S) for odd links; z (thickness) across it
      const yx = odd ? S.x : N.x, yy = odd ? S.y : N.y, yz = odd ? S.z : N.z;
      const zx = odd ? -N.x : S.x, zy = odd ? -N.y : S.y, zz = odd ? -N.z : S.z;
      const base = l * nv * 3;
      for (let v = 0; v < nv * 3; v += 3) {
        const x = lt.p[v], y = lt.p[v + 1], z = lt.p[v + 2], o = base + v;
        this.pos[o] = px + T.x * x + yx * y + zx * z;
        this.pos[o + 1] = py + T.y * x + yy * y + zy * z;
        this.pos[o + 2] = pz + T.z * x + yz * y + zz * z;
        const nx = lt.n[v], ny = lt.n[v + 1], nz = lt.n[v + 2];
        this.nor[o] = T.x * nx + yx * ny + zx * nz;
        this.nor[o + 1] = T.y * nx + yy * ny + zy * nz;
        this.nor[o + 2] = T.z * nx + yz * ny + zz * nz;
      }
    }
    const g = this.mesh.geometry;
    g.setDrawRange(0, count * lt.idx.length);
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  }
  set(pts: THREE.Vector3[]) {
    if (this.lt) { this.setLinks(pts, this.lt); return; }
    const { T, S, N } = this;
    let len = 0;
    for (let i = 0; i < this.n; i++) {
      const p = pts[Math.min(i, pts.length - 1)];
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      T.subVectors(b, a).normalize();
      S.crossVectors(T, V(0, 1, 0));
      if (S.lengthSq() < 1e-6) S.set(1, 0, 0);
      S.normalize(); N.crossVectors(S, T).normalize();
      if (i) len += p.distanceTo(pts[Math.min(i - 1, pts.length - 1)]);
      for (let k = 0; k < 4; k++) {
        const sx = k === 0 || k === 3 ? -1 : 1, sy = k < 2 ? -1 : 1, j = (i * 4 + k) * 3;
        this.pos[j] = p.x + S.x * sx * this.w / 2 + N.x * sy * this.h / 2;
        this.pos[j + 1] = p.y + S.y * sx * this.w / 2 + N.y * sy * this.h / 2;
        this.pos[j + 2] = p.z + S.z * sx * this.w / 2 + N.z * sy * this.h / 2;
        const nx = S.x * sx + N.x * sy, ny = S.y * sx + N.y * sy, nz = S.z * sx + N.z * sy, nl = Math.hypot(nx, ny, nz);
        this.nor[j] = nx / nl; this.nor[j + 1] = ny / nl; this.nor[j + 2] = nz / nl;
        this.uv[(i * 4 + k) * 2] = k / 4; this.uv[(i * 4 + k) * 2 + 1] = len / this.tile;
      }
    }
    const g = this.mesh.geometry;
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.uv.needsUpdate = true;
  }
}

// ---------------- set dressing around the lens ----------------
/** a sight line of the film: from the lens toward the shot's subject, `len` along d (d has unit forward component) */
export type Ray = { o: THREE.Vector3; d: THREE.Vector3; len: number; core: boolean };
let sight: Ray[] = [];
/** does any sight line pass through this box? (centre lines only for small props, so they can still frame a shot) */
const inTheWay = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, coreOnly = false) => {
  for (const { o, d, len, core } of sight) {
    if (coreOnly && !core) continue;
    let t0 = 0, t1 = len;
    for (const [oo, dd, a, b] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
      if (Math.abs(dd) < 1e-9) { if (oo < a || oo > b) t0 = Infinity; continue; }
      const ta = (a - oo) / dd, tb = (b - oo) / dd;
      t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
    }
    if (t0 <= t1) return true;
  }
  return false;
};

// ---------------- cartoon vegetation (MAT pass) ----------------
// Kenney's faceted low-poly trees and box hedges -> rounded storybook shapes: clustered smooth spheres for canopies
// (the two-tone sun term gives each lobe a lit cap and a cool belly), tapered trunks, rounded-box hedges. Smooth
// normals mean the world ink draws clean silhouettes and lobe-to-lobe folds instead of a crease on every facet.
type VegKind = "round" | "fat" | "tall" | "cone" | "bush" | "hedge";
const VEG: Record<string, VegKind> = {
  tree_oak: "round", tree_default: "round", tree_detailed: "round", tree_fat: "fat", "tree-high-round": "tall", tree: "tall",
  tree_cone: "cone", plant_bushLarge: "bush", plant_bushDetailed: "bush", plant_bush: "bush", hedge: "hedge",
};
const LEAF = ["#5aa83c", "#4c9a37", "#69b545", "#55a243", "#3f8f3c"];
/** canopy paint (equal px per metre on a unit sphere: 256 around x 128 pole to pole): light crown, darker belly,
 *  soft leaf-clump dabs (kept low contrast: the two-tone sun term does the main modelling) */
const leafTex = (i: number) => ctex("leafHD" + i, 256, 128, (g, r) => {
  const base = new THREE.Color(LEAF[i]), top = base.clone().offsetHSL(0.012, 0.03, 0.08), bot = base.clone().offsetHSL(-0.015, 0.0, -0.08);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#" + top.getHexString()); gr.addColorStop(0.42, "#" + base.getHexString()); gr.addColorStop(1, "#" + bot.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 46; k++) {
    const x = r() * 256, y = 10 + r() * 108, rad = 5 + r() * 9, light = y < 64 ? r() < 0.7 : r() < 0.25;
    for (const ox of [-256, 0, 256]) {
      g.strokeStyle = light ? "rgba(225,255,170,0.22)" : "rgba(20,70,30,0.2)"; g.lineWidth = 2.5; g.lineCap = "round";
      g.beginPath(); g.arc(x + ox, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
  }
});
const leafMat = (i: number) => lam("leafHD" + i, () => ({ map: leafTex(i) }));
const barkMat = () => lam("barkHD", () => ({ color: "#8f5d3b" }));
const vegGeo = new Map<string, THREE.BufferGeometry>();
const lobeGeo = (q: number) => {
  const k = "lobe" + q;
  let g = vegGeo.get(k);
  if (!g) { g = new THREE.SphereGeometry(1, [20, 14, 10][q], [14, 10, 7][q]); vegGeo.set(k, g); }
  return g;
};
const trunkGeo = () => {
  let g = vegGeo.get("trunk");
  if (!g) { g = new THREE.CylinderGeometry(0.6, 1, 1, 10, 1, true).translate(0, 0.5, 0); vegGeo.set("trunk", g); }
  return g;
};
/** rounded box (exact: inner box + radius), unit size along x, smooth normals; used for hedges */
const hedgeGeo = () => {
  let g = vegGeo.get("hedge");
  if (!g) {
    g = new THREE.BoxGeometry(1, 1, 1, 18, 10, 10);
    const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
    // per-axis rounding radii in unit space (~0.35 m at the ends, ~0.45 m on top / sides at 3.3 x 1.56 x 1.17 m);
    // flat bottom (it sits on the lawn)
    const R = [0.106, 0.29, 0.385], v = new THREE.Vector3(), e = new THREE.Vector3(), q = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (let a = 0; a < 3; a++) {
        const c = v.getComponent(a), lim = a === 1 && c < 0 ? 0.5 : 0.5 - R[a];
        q[a] = THREE.MathUtils.clamp(c, -lim, lim); e.setComponent(a, (c - q[a]) / R[a]);
      }
      const L = e.length();
      if (L < 1e-6) continue;
      e.divideScalar(L);
      p.setXYZ(i, q[0] + e.x * R[0], q[1] + e.y * R[1], q[2] + e.z * R[2]);
      const nn = new THREE.Vector3(e.x / R[0], e.y / R[1], e.z / R[2]).normalize();
      n.setXYZ(i, nn.x, nn.y, nn.z);
    }
    g.translate(0, 0.5, 0);
    vegGeo.set("hedge", g);
  }
  return g;
};
const yawQ = (a: number) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
/** half-width of a cartoon plant of kind k and height h (for the sight-line test) */
const vegRad = (k: VegKind, h: number) => (k === "hedge" ? 1.7 : k === "bush" ? 0.85 * h : k === "tall" ? 0.2 * h : k === "cone" ? 0.27 * h : k === "fat" ? 0.44 * h : 0.39 * h);
/** add one cartoon plant to a batch: base at (x, y, z), height h, q = lobe detail (0 near .. 2 far) */
const addVeg = (b: Batch, k: VegKind, x: number, y: number, z: number, h: number, seed: number, q = 0) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7), U = (a: number, c: number) => a + (c - a) * r();
  const leaf = leafMat(k === "cone" ? 4 : k === "hedge" ? 1 : Math.floor(r() * 4)), lobe = lobeGeo(q), yaw = r() * 6.28;
  const put = (px: number, py: number, pz: number, rad: number, sy = 0.9) =>
    b.add(lobe, leaf, new THREE.Matrix4().compose(V(x + px, y + py, z + pz), yawQ(r() * 6.28), V(rad, rad * sy, rad)));
  const trunk = (th: number, tr: number) =>
    b.add(trunkGeo(), barkMat(), new THREE.Matrix4().compose(V(x, y - 0.15, z), yawQ(yaw), V(tr, th + 0.15, tr)));
  const ring = (n: number, dist: number, r0: number, r1: number, cy: number, dy: number) => {
    const a0 = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * 6.28) / n + U(-0.35, 0.35), dd = dist * U(0.85, 1.12);
      put(Math.cos(a) * dd, cy + U(-dy, dy), Math.sin(a) * dd, U(r0, r1));
    }
  };
  if (k === "round" || k === "fat") {
    const f = k === "fat";
    trunk((f ? 0.4 : 0.48) * h, 0.055 * h);
    const cy = (f ? 0.58 : 0.64) * h;
    put(0, cy, 0, (f ? 0.29 : 0.26) * h);
    ring(f ? 5 : 4, (f ? 0.22 : 0.18) * h, (f ? 0.19 : 0.17) * h, (f ? 0.23 : 0.21) * h, cy - 0.05 * h, 0.04 * h);
    put(U(-0.05, 0.05) * h, cy + (f ? 0.15 : 0.17) * h, U(-0.05, 0.05) * h, (f ? 0.19 : 0.17) * h);
  } else if (k === "tall") {
    trunk(0.34 * h, 0.045 * h);
    put(0, 0.47 * h, 0, 0.17 * h, 1.3);
    put(U(-0.03, 0.03) * h, 0.65 * h, U(-0.03, 0.03) * h, 0.15 * h, 1.3);
    put(0, 0.82 * h, 0, 0.11 * h, 1.25);
    ring(3, 0.1 * h, 0.1 * h, 0.12 * h, 0.55 * h, 0.06 * h);
  } else if (k === "cone") {
    trunk(0.2 * h, 0.05 * h);
    put(0, 0.3 * h, 0, 0.26 * h, 0.62);
    put(0, 0.5 * h, 0, 0.2 * h, 0.66);
    put(0, 0.68 * h, 0, 0.14 * h, 0.75);
    put(0, 0.84 * h, 0, 0.08 * h, 1.0);
  } else if (k === "bush") {
    put(0, 0.46 * h, 0, 0.5 * h);
    ring(3, 0.42 * h, 0.32 * h, 0.38 * h, 0.32 * h, 0.04 * h);
  } else { // hedge segment, 3.3 m along local x
    b.add(hedgeGeo(), leaf, new THREE.Matrix4().compose(V(x, y - 0.06, z), new THREE.Quaternion(), V(3.3, h + 0.06, Math.max(0.9, h * 0.78))));
  }
};

// ---------------- painted cloth banner (MAT round 3) ----------------
// The Kenney banner is one flat face of the saturated colour atlas: in golden light it kept a uniform, hot red and
// read as pasted on. Ours is a hanging cloth with real folds (smooth normals, so the two-tone light rolls across
// them), a swallow-tail hem, a muted crimson (sat ~-25 %) with an ochre border and a diamond like the tower flags.
const BANNER_COL: Record<string, string> = { "banner-red": "#b8553a", "banner-green": "#4f8a5a" }; // warm red: no purple in shade
const FOLD = 0.27, CLOTH_W = 1.1, CLOTH_H = 2.6; // fold period across the cloth, cloth size (m)
const bannerTex = (col: string) => ctex("bannerHD" + col, 256, 700, (g) => {
  const W = 256, H = 700, base = new THREE.Color(col);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#" + base.clone().offsetHSL(0, 0, 0.04).getHexString()); gr.addColorStop(1, "#" + base.clone().offsetHSL(0, 0, -0.06).getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x++) { // painted fold shading, in phase with the geometry folds
    const s = Math.sin((x / W) * (CLOTH_W / FOLD) * Math.PI * 2);
    g.fillStyle = s > 0 ? `rgba(255,235,215,${0.1 * s})` : `rgba(60,15,15,${-0.12 * s})`; g.fillRect(x, 0, 1, H);
  }
  g.fillStyle = "#" + base.clone().offsetHSL(0, -0.05, -0.12).getHexString(); g.fillRect(0, 0, W, 54); // top hem
  g.strokeStyle = "#d1aa5c"; g.lineWidth = 9; g.strokeRect(20, 66, W - 40, H - 86);                 // ochre border
  g.strokeStyle = "rgba(60,30,20,0.45)"; g.lineWidth = 2; g.strokeRect(14, 60, W - 28, H - 74); g.strokeRect(26, 72, W - 52, H - 98);
  g.fillStyle = "#d1aa5c"; g.fillRect(0, 46, W, 8);
  const cx = W / 2, cy = 250; // emblem: diamond (the tower flags' motif) on a light disc
  g.fillStyle = "#efe2c2"; g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(60,30,20,0.55)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#d1aa5c"; g.beginPath(); g.moveTo(cx, cy - 46); g.lineTo(cx + 34, cy); g.lineTo(cx, cy + 46); g.lineTo(cx - 34, cy); g.closePath(); g.fill();
  g.strokeStyle = "rgba(60,30,20,0.6)"; g.lineWidth = 2.5; g.stroke();
});
const bannerGeo = () => {
  let geo = vegGeo.get("banner");
  if (!geo) {
    const w = CLOTH_W, hh = CLOTH_H, notch = 0.42;
    geo = new THREE.PlaneGeometry(w, hh, 16, 20).translate(0, -hh / 2, 0); // top edge at y = 0
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), t = -y / hh; // 0 top .. 1 bottom
      p.setY(i, y + notch * (1 - Math.abs(x) / (w / 2)) * t * t);                              // swallow-tail hem
      p.setZ(i, (0.025 + 0.055 * t) * Math.sin((x / FOLD) * Math.PI * 2 + 0.6) + 0.04 * t * t); // folds deepen downwards
    }
    geo.computeVertexNormals();
    vegGeo.set("banner", geo);
  }
  return geo;
};
/** gonfalon on a pole where the Kenney banner plate stood: its plate hung 0.4 x scale beside the placement point,
 *  facing local +-x, so the pole goes there (same framing) and the cloth faces that way */
const bannerProp = (b: Batch, name: string, x0: number, y: number, z0: number, h: number, yaw0: number) => {
  const off = 0.4 * (h / 0.84), x = x0 + Math.cos(yaw0) * off, z = z0 - Math.sin(yaw0) * off, yaw = yaw0 + Math.PI / 2;
  if (inTheWay(x - 0.7, x + 0.7, y, y + h, z - 0.7, z + 0.7, true)) return;
  const col = BANNER_COL[name] ?? "#b4524b";
  const M = (px: number, py: number, pz: number) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z).multiply(new THREE.Matrix4().makeTranslation(px, py, pz));
  const pole = lam("bannerPole", () => ({ color: "#6e4b33" })), gold = lam("bannerGold", () => ({ color: "#c9a24e" }));
  b.add(new THREE.CylinderGeometry(0.045, 0.06, h, 10).translate(0, h / 2, 0), pole, M(0, 0, 0));
  b.add(new THREE.SphereGeometry(0.1, 14, 10), gold, M(0, h + 0.06, 0));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, CLOTH_W + 0.2, 8).rotateZ(Math.PI / 2), pole, M(0, h - 0.18, 0.06));
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.045, 10, 8), gold, M(s * (CLOTH_W / 2 + 0.12), h - 0.18, 0.06));
  b.add(bannerGeo(), lam("bannerHD" + col, () => ({ map: bannerTex(col), side: THREE.DoubleSide })), M(0, h - 0.2, 0.1));
};

// ---------------- Kenney props ----------------
const boxes = new Map<THREE.Object3D, THREE.Box3>();
/** place a Kenney model with its base on y, scaled to height h (left out when it would stand in front of the lens).
 *  Trees, bushes and hedges are drawn as cartoon vegetation, banners as painted cloth instead (MAT pass). */
export const prop = (b: Batch, kit: Kit, name: string, x: number, y: number, z: number, h: number, yaw = 0) => {
  if (name.startsWith("banner")) { bannerProp(b, name, x, y, z, h, yaw); return; }
  const vk = VEG[name];
  if (vk) {
    const rad = vegRad(vk, h);
    if (inTheWay(x - rad, x + rad, y, y + h, z - rad, z + rad, true)) return;
    const d = Math.hypot(x, z);
    addVeg(b, vk, x, y, z, h, x * 92.7 + z * 31.3 + yaw * 1000, d > 200 ? 2 : Math.abs(z) > 45 && d > 60 ? 1 : 0);
    return;
  }
  const o = kit[name];
  if (!o) return;
  let box = boxes.get(o);
  if (!box) { box = new THREE.Box3().setFromObject(o); boxes.set(o, box); }
  const s = h / Math.max(0.01, box.max.y - box.min.y), r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * s * 0.5;
  if (inTheWay(x - r, x + r, y, y + h, z - r, z + r, true)) return;
  b.addObject(o, new THREE.Matrix4().compose(V(x, y - box.min.y * s, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s)));
};

/** a Kenney model as its own object (two-tone materials), base at y = 0, scaled to height h (no sight-line test:
 *  used for the CAM agent's FOREGROUND framing objects, which are meant to stand in front of the lens) */
export const kitClone = (kit: Kit, name: string, h: number): THREE.Object3D | null => {
  const vk = VEG[name];
  if (vk) { // cartoon plant as its own object (MAT pass), base at y = 0
    const vb = new Batch(), grp = new THREE.Group();
    addVeg(vb, vk, 0, 0, 0, h, name.length * 977 + h * 131, 0);
    vb.build(grp, false);
    grp.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = true; } });
    return grp;
  }
  const o = kit[name];
  if (!o) return null;
  let box = boxes.get(o);
  if (!box) { box = new THREE.Box3().setFromObject(o); boxes.set(o, box); }
  const c = o.clone(true), s = h / Math.max(0.01, box.max.y - box.min.y);
  c.traverse((x) => {
    const m = x as THREE.Mesh;
    if (m.isMesh) { m.material = toLambert(Array.isArray(m.material) ? m.material[0] : m.material); m.castShadow = false; m.receiveShadow = true; }
  });
  const g = new THREE.Group();
  c.position.y = -box.min.y * s; c.scale.setScalar(s);
  g.add(c);
  return g;
};

// ---------------- houses ----------------
type Style = { wall: string; shutter: string; roof: string; timber?: boolean; brick?: boolean };
// MAT pass: warm ochre / cream / sandstone / salmon walls + one blue-grey (the old pinks, whites and grey-blues read
// lavender: the two-tone shade multiplies by a blue-violet, so a near-neutral albedo turns lilac on every shaded face)
// round 3: saturation -35 % on every wall (neutral warm grey / beige; the salmon became a warm greige)
// round 4: the pale greiges still read lavender-grey in shade -> a muted brick / cream / ochre / terracotta spread
const STYLES: Style[] = [
  { wall: "#ecdab2", shutter: "#3f6fb5", roof: "#d27a62" },              // cream
  { wall: "#d8a95f", shutter: "#2f6a43", roof: "#b8644f" },              // ochre
  { wall: "#c47a5c", shutter: "#2f5f6a", roof: "#8f97a8" },              // muted brick-red plaster
  { wall: "#efdcb8", shutter: "#2f5f6a", roof: "#c9775a", timber: true }, // cream timber frame
  { wall: "#ddbd78", shutter: "#5a3b2a", roof: "#d27a62" },              // straw ochre
  { wall: "#cc9a6c", shutter: "#3f6fb5", roof: "#8e7aa0" },              // terracotta sand
  { wall: "#e2c49a", shutter: "#8c3b4a", roof: "#c9775a" },              // warm sandstone
  { wall: "#e3d2b8", shutter: "#2f6a43", roof: "#8f97a8", brick: true },
];
const roofMat = (col: string) => lam("roof" + col, () => ({ map: roofHD(col, col === "#8f97a8"), side: THREE.DoubleSide }));

/** gabled house: front facade (local +z) at width w, depth d, wall height h, ridge along local x (left out if it blocks a shot) */
export const house = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, y = D0) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (inTheWay(x - hx, x + hx, y, y + h + d * 0.42 + 1.2, z - hz, z + hz)) return;
  const st = STYLES[si % STYLES.length];
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  const front = lam(`hf${si}_${w}_${h}`, () => ({ map: facadeHD(`hf${si}_${w}_${h}`, w, h, { ...st, door: true }) }));
  const side = lam(`hs${si}_${h}`, () => ({ map: facadeHD(`hs${si}_${h}`, 8, h, st) }));
  const wall = lam("wall" + st.wall, () => ({ color: st.brick ? "#c8643f" : st.wall }));
  const hw = w / 2, hd = d / 2, rh = d * 0.42, o = 0.35;
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(tri(V(-hw, h, -hd), V(-hw, h, hd), V(-hw, h + rh, 0)), wall, m);
  b.add(tri(V(hw, h, hd), V(hw, h, -hd), V(hw, h + rh, 0)), wall, m);
  const ru = (w + 2 * o) / 4, rv = Math.hypot(hd + o, rh) / 4, rm = roofMat(st.roof);
  b.add(quad(V(-hw - o, h - 0.25, hd + o), V(hw + o, h - 0.25, hd + o), V(hw + o, h + rh, 0), V(-hw - o, h + rh, 0), ru, rv), rm, m);
  b.add(quad(V(hw + o, h - 0.25, -hd - o), V(-hw - o, h - 0.25, -hd - o), V(-hw - o, h + rh, 0), V(hw + o, h + rh, 0), ru, rv), rm, m);
  const cx = hw * 0.45 * (si % 2 ? 1 : -1);
  b.add(boxGeo(V(cx - 0.4, h + rh * 0.3, -hd * 0.35 - 0.4), V(cx + 0.4, h + rh + 1.1, -hd * 0.35 + 0.4), 2), lam("chim", () => ({ map: rep(brick(), 1, 1) })), m);
  houseDetail(b, m, w, d, h, rh, cx);
};

// round 4: real 3D relief on every house (was a flat window-textured box): stone plinth, cornice under the eaves,
// window sills + lintel hoods matching facadeHD's window layout, front door step + door hood, chimney cap and pot
const UB = new THREE.BoxGeometry(1, 1, 1);
const trimM = () => lam("trimStone", () => ({ color: "#efe3c8" }));
const capM = () => lam("chimCap", () => ({ color: "#9a8778" }));
const plinthM = () => lam("plinthHD", () => ({ map: stoneHD("copeHD") }));
const ub = (b: Batch, mat: THREE.Material, m: THREE.Matrix4, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
  b.add(UB, mat, m.clone().multiply(new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion(), V(x1 - x0, y1 - y0, z1 - z0))));
const houseDetail = (b: Batch, m: THREE.Matrix4, w: number, d: number, h: number, rh: number, chx: number) => {
  const hw = w / 2, hd = d / 2, tm = trimM(), floors = Math.max(1, Math.floor(h / 2.8));
  b.add(boxGeo(V(-hw - 0.07, -0.05, -hd - 0.07), V(hw + 0.07, 0.45, hd + 0.07), 2), plinthM(), m);          // plinth
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, hd, hd + 0.17);                                   // cornice front
  ub(b, tm, m, -hw - 0.12, hw + 0.12, h - 0.52, h - 0.25, -hd - 0.17, -hd);                                 // cornice back
  for (const s of [-1, 1]) ub(b, tm, m, s < 0 ? -hw - 0.17 : hw, s < 0 ? -hw : hw + 0.17, h - 0.52, h - 0.25, -hd - 0.12, hd + 0.12);
  // windows: facadeHD puts nWin = floor(width / 2.2) per floor at (i + 0.5) / nWin, sill line fl * 2.8 + 0.9 m
  const wins = (len: number, door: boolean, at: (u: number) => [number, number], out: [number, number]) => {
    const n = Math.max(1, Math.floor(len / 2.2));
    for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
      const [px, pz] = at((i + 0.5) / n), yb = fl * 2.8 + 0.9;
      if (door && fl === 0 && i === Math.floor(n / 2)) {
        const along = (k: number) => [px + out[1] * k, pz - out[0] * k] as const; // along the wall (perpendicular to out)
        const [ax, az] = along(-0.82), [bx, bz] = along(0.82), [cx2, cz2] = along(-0.78), [dx2, dz2] = along(0.78);
        ub(b, plinthM(), m, Math.min(ax, bx, ax + out[0] * 0.5), Math.max(ax, bx, ax + out[0] * 0.5), 0, 0.2, Math.min(az, bz, az + out[1] * 0.5), Math.max(az, bz, az + out[1] * 0.5)); // step
        ub(b, tm, m, Math.min(cx2, dx2, cx2 + out[0] * 0.34), Math.max(cx2, dx2, cx2 + out[0] * 0.34), 2.3, 2.44, Math.min(cz2, dz2, cz2 + out[1] * 0.34), Math.max(cz2, dz2, cz2 + out[1] * 0.34)); // hood
        continue;
      }
      for (const [y0, y1, dep, half] of [[yb - 0.2, yb - 0.08, 0.14, 0.6], [yb + 1.33, yb + 1.43, 0.08, 0.55]] as const) {
        const ax = px - out[1] * half, az = pz + out[0] * half, bx = px + out[1] * half, bz = pz - out[0] * half;
        ub(b, tm, m, Math.min(ax, bx, ax + out[0] * dep), Math.max(ax, bx, ax + out[0] * dep), y0, y1, Math.min(az, bz, az + out[1] * dep), Math.max(az, bz, az + out[1] * dep));
      }
    }
  };
  wins(w, true, (u) => [-hw + u * w, hd], [0, 1]);            // front (+z), u from -x to +x
  wins(8, false, (u) => [hw - u * w, -hd], [0, -1]);          // back: side texture (8 m layout) stretched over w
  wins(8, false, (u) => [-hw, -hd + u * d], [-1, 0]);         // left side (-x): side texture is always the 8 m layout
  wins(8, false, (u) => [hw, hd - u * d], [1, 0]);            // right side (+x)
  // chimney cap + pot
  const cz = -hd * 0.35, top = h + rh + 1.1;
  ub(b, capM(), m, chx - 0.52, chx + 0.52, top, top + 0.16, cz - 0.52, cz + 0.52);
  b.add(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 10).translate(0, 0.21, 0), lam("chimPot", () => ({ color: "#b8684a" })), m.clone().multiply(new THREE.Matrix4().makeTranslation(chx, top + 0.16, cz)));
};

// ---------------- painted extras ----------------
const chapelTex = () => ctex("chapel", 512, 512, (g) => {
  g.fillStyle = "#e9e0cc"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(0,0,0,.06)"; for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 512, 2);
  for (const cx of [128, 384]) {
    g.fillStyle = "#33406b"; g.strokeStyle = "rgba(40,30,40,.85)"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(cx - 40, 430); g.lineTo(cx - 40, 190); g.arc(cx, 190, 40, Math.PI, 0); g.lineTo(cx + 40, 430); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(160,200,255,.35)"; g.fillRect(cx - 30, 200, 16, 220);
    g.strokeStyle = "#d9c9a0"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, 160); g.lineTo(cx, 430); g.moveTo(cx - 40, 300); g.lineTo(cx + 40, 300); g.stroke();
  }
});
const clockTex = () => ctex("clock", 256, 256, (g) => {
  g.fillStyle = "#f7f1e1"; g.strokeStyle = "#221f2e"; g.lineWidth = 12;
  g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.stroke();
  g.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a)); g.lineTo(128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a)); g.stroke(); }
  g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 62); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke();
});
/** round 4: St George's cross (England, 1831): white field, red cross (the old red + yellow diamond read as Vietnam's flag) */
export const flagTex = () => ctex("flagStGeorge", 256, 160, (g) => {
  g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 256, 160);
  g.fillStyle = "#c8323a"; g.fillRect(0, 62, 256, 36); g.fillRect(110, 0, 36, 160);
  g.fillStyle = "rgba(120,100,90,0.10)"; g.fillRect(0, 150, 256, 10); // soft hem shade
});

// ---------------- town ----------------
const inPark = (x: number, z: number) => z < 0 && x > 46 && x < 96 && z > -100 && z < -49;
const inMill = (x: number, z: number) => z < 0 && x > -66 && x < -14 && z > -90 && z < -54;
const inChurch = (x: number, z: number) => (z > 0 && x > 10 && x < 38 && z > 46 && z < 84) || (z > 0 && x > 86 && x < 110 && z > 60 && z < 84);

export const buildTown = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(11);
  sight = rays;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  for (const bank of [-1, 1]) {
    const away = bank > 0 ? Math.PI : 0; // fronts face the river
    // riverfront rows, fronts on the quay at |z| = 36.5
    for (const sx of [-1, 1]) {
      let x = 8.5;
      while (x < 134) {
        const w = pick([7, 9]), h = pick([7, 8.4, 9.8]), cx = sx * (x + w / 2), cz = bank * 40.5;
        house(b, cx, cz, away, w, 8, h, Math.floor(r() * 8));
        x += w + (r() < 0.25 ? 2.5 : 0.25);
      }
    }
    // main street, fronts on |x| = 6
    for (const sx of [-1, 1]) {
      let z = 46;
      while (z < 150) {
        const w = pick([7, 9]), h = pick([7, 8.4, 9.8]);
        if (!inChurch(sx * 10, bank * (z + w / 2))) house(b, sx * 10, bank * (z + w / 2), sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, Math.floor(r() * 8));
        z += w + (r() < 0.2 ? 3 : 0.3);
      }
    }
    // back rows
    for (const zf of [52, 66, 80, 96]) for (const sx of [-1, 1]) {
      let x = 17 + r() * 4;
      while (x < 124) {
        const w = pick([7, 9]), h = pick([7, 8.4, 9.8]), cx = sx * (x + w / 2), cz = bank * (zf + 4 + r() * 2);
        if (r() > 0.22 && !inPark(cx, cz) && !inMill(cx, cz) && !inChurch(cx, cz)) house(b, cx, cz, away, w, 8, h, Math.floor(r() * 8));
        x += w + 1 + r() * 4;
      }
    }
  }
  // church on the far bank: nave, tower, spire, clock
  const ch = lam("chapel", () => ({ map: chapelTex() })), st = lam("towerstone", () => ({ map: stoneHD("tstoneHD") })); // 2048 canvas at its own repeat 0.5 (paint.ts)
  b.add(boxGeo(V(18.5, D0, 57), V(29.5, D0 + 9, 80), 6), ch);
  const sl = roofMat("#8f97a8");
  b.add(quad(V(18.1, D0 + 8.8, 57), V(18.1, D0 + 8.8, 80.4), V(24, D0 + 13.5, 80.4), V(24, D0 + 13.5, 57), 6, 2), sl);
  b.add(quad(V(29.9, D0 + 8.8, 80.4), V(29.9, D0 + 8.8, 57), V(24, D0 + 13.5, 57), V(24, D0 + 13.5, 80.4), 6, 2), sl);
  b.add(tri(V(18.5, D0 + 9, 80), V(29.5, D0 + 9, 80), V(24, D0 + 13.5, 80)), st);
  b.add(boxGeo(V(21.4, D0, 51.6), V(26.6, D0 + 19, 57), 4), st);
  b.add(boxGeo(V(21.1, D0 + 18.6, 51.3), V(26.9, D0 + 19.4, 57.3), 4), st);
  const spire = new THREE.ConeGeometry(4.0, 13, 4, 1);
  spire.rotateY(Math.PI / 4);
  b.add(spire, sl, new THREE.Matrix4().makeTranslation(24, D0 + 19.4 + 6.5, 54.3));
  b.add(tri(V(29.5, D0 + 9, 57), V(18.5, D0 + 9, 57), V(24, D0 + 13.5, 57)), st);
  b.add(quad(V(25.1, D0 + 12.4, 51.55), V(22.9, D0 + 12.4, 51.55), V(22.9, D0 + 14.6, 51.55), V(25.1, D0 + 14.6, 51.55)), lam("clock", () => ({ map: clockTex(), alphaTest: 0.5 })));
  // mill (near bank) + chimneys with smoke handled in the world
  const mill = lam("mill", () => ({ map: facadeHD("mill", 30, 13, { wall: "#b5543c", shutter: "#3b3f52", brick: true }) }));
  const millS = lam("mills", () => ({ map: facadeHD("mills", 12, 13, { wall: "#b5543c", shutter: "#3b3f52", brick: true }) }));
  b.add(quad(V(-58, D0, -70), V(-28, D0, -70), V(-28, D0 + 13, -70), V(-58, D0 + 13, -70)), mill);
  b.add(quad(V(-28, D0, -82), V(-58, D0, -82), V(-58, D0 + 13, -82), V(-28, D0 + 13, -82)), mill);
  b.add(quad(V(-58, D0, -82), V(-58, D0, -70), V(-58, D0 + 13, -70), V(-58, D0 + 13, -82)), millS);
  b.add(quad(V(-28, D0, -70), V(-28, D0, -82), V(-28, D0 + 13, -82), V(-28, D0 + 13, -70)), millS);
  b.add(quad(V(-58.4, D0 + 12.8, -69.6), V(-27.6, D0 + 12.8, -69.6), V(-27.6, D0 + 16.5, -76), V(-58.4, D0 + 16.5, -76), 8, 2), sl);
  b.add(quad(V(-27.6, D0 + 12.8, -82.4), V(-58.4, D0 + 12.8, -82.4), V(-58.4, D0 + 16.5, -76), V(-27.6, D0 + 16.5, -76), 8, 2), sl);
  b.add(tri(V(-58, D0 + 13, -82), V(-58, D0 + 13, -70), V(-58, D0 + 16.5, -76)), millS);
  b.add(tri(V(-28, D0 + 13, -70), V(-28, D0 + 13, -82), V(-28, D0 + 16.5, -76)), millS);
  const chim = lam("chimney", () => ({ map: rep(brick(), 2, 8) })), soot = lam("soot", () => ({ color: "#4a3442" }));
  for (const [x, z, hh] of [[-22, -77, 30], [-80, 93, 24]] as const) {
    b.add(new THREE.CylinderGeometry(0.95, 1.35, hh, 14, 1, true), chim, new THREE.Matrix4().makeTranslation(x, D0 + hh / 2, z));
    b.add(new THREE.CylinderGeometry(1.15, 1.1, 1.3, 14), soot, new THREE.Matrix4().makeTranslation(x, D0 + hh + 0.3, z));
  }
  house(b, -80, 100, Math.PI, 16, 10, 9.8, 7);
  // hills around the valley
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" })), lam("hillC", () => ({ color: "#8bbf63" }))];
  ([[-360, 250, 190, 52, 120], [140, 380, 240, 64, 140], [430, 150, 170, 48, 130], [-440, -130, 190, 44, 150], [-90, -390, 250, 58, 140],
    [320, -330, 210, 54, 130], [520, -60, 160, 40, 120], [-560, 60, 200, 46, 140]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  // trees: quays, gardens, valley, hilltops
  const trees = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree-high-round", "tree"];
  for (const bank of [-1, 1]) for (let x = -130; x <= 130; x += 22) if (Math.abs(x) > 12) prop(b, kit, pick(trees), x + r() * 4, D0, bank * 33.6, 7 + r() * 2.5, r() * 6);
  for (let i = 0; i < 140; i++) {
    const x = (r() - 0.5) * 520, z = (r() < 0.5 ? -1 : 1) * (48 + r() * 220);
    if (inPark(x, z) || inMill(x, z) || inChurch(x, z) || Math.abs(x) < 16) continue;
    prop(b, kit, pick(trees), x, D0, z, 7 + r() * 4, r() * 6);
  }
  for (let i = 0; i < 60; i++) {
    const a = r() * Math.PI * 2, d = 230 + r() * 160;
    prop(b, kit, pick(["tree_cone", "tree_default", "tree_oak"]), Math.cos(a) * d * 1.3, D0, Math.sin(a) * d, 12 + r() * 6, r() * 6);
  }
  // quay furniture
  for (const bank of [-1, 1]) {
    for (let x = -126; x <= 126; x += 12) if (Math.abs(x) > 5) prop(b, kit, "lantern", x, D0, bank * 31.0, 2.8);
    prop(b, kit, "banner-red", 5.4, D0, bank * 31.6, 3.6, bank > 0 ? Math.PI : 0);
  }
  prop(b, kit, "stall-red", -14, D0, -34, 3.2);
  prop(b, kit, "stall-green", -21.5, D0, -34.4, 3.2, 0.1);
  // round 4: this cart sat blurred in shot 11's bottom-left corner (lens at 14, 10.5, -47) as a grey "mushroom"
  // (bed + handle + wheel); moved 3.5 m along the quay, out of that frame, still dressing the market
  prop(b, kit, "cart", 17.0, D0, -34.0, 2.2, 1.2);
  prop(b, kit, "stall-bench", 20, D0, -32.2, 1.0);
  prop(b, kit, "stall-green", 16, D0, 34, 3.2, Math.PI);
  prop(b, kit, "stall-red", 23.5, D0, 34.3, 3.2, Math.PI);
  prop(b, kit, "cart", -15, D0, 33.6, 2.2, 2.4);
  prop(b, kit, "windmill", 98, D0, 72, 16, -0.6);
  prop(b, kit, "canoe", -19, 0.02, 27.6, 0.7, 1.5);
  prop(b, kit, "canoe", 31, 0.02, -28.2, 0.7, -1.4);
  for (let i = 0; i < 14; i++) prop(b, kit, "lily_large", (r() - 0.5) * 120, 0.03, (r() < 0.5 ? -1 : 1) * (27.2 + r() * 2.2), 0.08, r() * 6);
  // park around the swing (near bank, x 50..92, z -96..-56)
  for (const [n, x, z, h] of [["tree_oak", 58, -66, 9.5], ["tree_fat", 84, -64, 8], ["tree_detailed", 54, -84, 9], ["tree_default", 88, -86, 9],
    ["tree_oak", 79, -95, 10], ["tree-high-round", 61, -94, 9], ["tree_default", 92, -73, 8.5]] as const) prop(b, kit, n, x, D0, z, h, x);
  for (let x = 50; x < 92; x += 3.2) prop(b, kit, "hedge", x, D0, -57, 1.5);
  for (const [x, z] of [[62, -76], [77, -71], [66, -82], [75, -80], [57, -73]]) prop(b, kit, pick(["plant_bushLarge", "plant_bushDetailed", "plant_bush"]), x, D0, z, 1.3);
  // flowers only (inked grass tufts read as green boxes), and none inside the swing's 4 m circle
  for (let i = 0; i < 26; i++) {
    const f = pick(["flower_redA", "flower_yellowA", "flower_purpleA"]), x = 56 + r() * 30, z = -60 - r() * 32;
    if (Math.hypot(x - 70, z + 75) > 4) prop(b, kit, f, x, D0, z, 0.5);
  }
  prop(b, kit, "stall-bench", 76.5, D0, -79.5, 1.0, Math.PI);
  prop(b, kit, "lantern", 64.5, D0, -71, 2.8);
  b.build(root);
  sight = [];
};

// ======================= the colony (cows short) =======================
// Indian colony street: flat-roofed two/three-storey houses in pastel plaster with parapets, chajjas (window shades),
// balconies, black water tanks and dish antennas on the roofs; our compound wall + gate; the junction with a traffic
// signal; a gully; power poles; a far pasture (satellite shot) and an isolated open-top room (indoor shots).
type FStyle = { wall: string; frame: string; trim: string };
const FSTYLES: FStyle[] = [
  { wall: "#a9d3b5", frame: "#2f6a5a", trim: "#eef3e6" }, // mint
  { wall: "#e9aaa2", frame: "#8c3b4a", trim: "#f6e9dc" }, // salmon pink
  { wall: "#ecd27a", frame: "#3f6fb5", trim: "#fbf3d8" }, // butter yellow
  { wall: "#a9c8e6", frame: "#2f4f8a", trim: "#eef4fb" }, // sky blue
  { wall: "#efc19a", frame: "#5a3b2a", trim: "#fbefe2" }, // peach
  { wall: "#ecdab2", frame: "#2f6a43", trim: "#fbf4e4" }, // cream
  { wall: "#d98c63", frame: "#2f5f6a", trim: "#f3e2cf" }, // terracotta
];
const TANK = () => lam("waterTank", () => ({ color: "#2e2c36" }));
const CONC = () => lam("concrete", () => ({ color: "#d9d2c4" }));
const IRON = () => lam("ironGreen", () => ({ color: "#2f5a48" }));
const POLE = () => lam("poleGrey", () => ({ color: "#8d8a86" }));
const WIRE = () => lam("wireDark", () => ({ color: "#2a2630" }));

/** flat-roofed house: front facade on local +z (width w), depth d, height h; parapet, chajjas, balcony, roof tank */
export const flatHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, si: number, extras = 1, cull = true) => {
  const across = Math.abs(Math.sin(yaw)) > 0.5, hx = (across ? d : w) / 2 + 0.6, hz = (across ? w : d) / 2 + 0.6;
  if (cull && inTheWay(x - hx, x + hx, 0, h + 2.4, z - hz, z + hz)) return;
  const st = FSTYLES[si % FSTYLES.length];
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const front = lam(`ff${si}_${w}_${h}`, () => ({ map: facadeHD(`ff${si}_${w}_${h}`, w, h, { wall: st.wall, shutter: st.frame, door: true, indian: true }) }));
  const side = lam(`fs${si}_${d}_${h}`, () => ({ map: facadeHD(`fs${si}_${d}_${h}`, d, h, { wall: st.wall, shutter: st.frame, indian: true }) }));
  const hw = w / 2, hd = d / 2, tm = lam("trim" + st.trim, () => ({ color: st.trim })), wall = lam("fw" + st.wall, () => ({ color: st.wall }));
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), front, m);
  b.add(quad(V(hw, 0, -hd), V(-hw, 0, -hd), V(-hw, h, -hd), V(hw, h, -hd)), side, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), side, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), side, m);
  b.add(quad(V(-hw, h, hd), V(hw, h, hd), V(hw, h, -hd), V(-hw, h, -hd)), CONC(), m); // roof slab
  // parapet (0.9 m) with a trim coping
  for (const [x0, x1, z0, z1] of [[-hw, hw, hd - 0.18, hd], [-hw, hw, -hd, -hd + 0.18], [-hw, -hw + 0.18, -hd, hd], [hw - 0.18, hw, -hd, hd]] as const) {
    ub(b, wall, m, x0, x1, h, h + 0.85, z0, z1);
    ub(b, tm, m, x0 - 0.04, x1 + 0.04, h + 0.85, h + 0.95, z0 - 0.04, z1 + 0.04);
  }
  ub(b, tm, m, -hw - 0.05, hw + 0.05, -0.05, 0.4, -hd - 0.05, hd + 0.05); // plinth band
  // chajjas over every window of the front (facadeHD layout: nWin per floor, sills at fl * 2.8 + 0.9)
  const floors = Math.max(1, Math.floor(h / 2.8)), n = Math.max(1, Math.floor(w / 2.2));
  for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
    const px = -hw + ((i + 0.5) / n) * w, yb = fl * 2.8 + 0.9;
    if (fl === 0 && i === Math.floor(n / 2)) { ub(b, CONC(), m, px - 0.9, px + 0.9, 2.35, 2.45, hd, hd + 0.75); continue; } // door canopy
    ub(b, CONC(), m, px - 0.68, px + 0.68, yb + 1.5, yb + 1.58, hd, hd + 0.45);
    ub(b, tm, m, px - 0.62, px + 0.62, yb - 0.16, yb - 0.06, hd, hd + 0.12);
  }
  // first-floor balcony on wide houses, with an iron railing
  if (extras && floors > 1 && w >= 8) {
    const bx0 = -hw + 0.6, bx1 = -hw + 0.6 + Math.min(4.2, w * 0.45);
    ub(b, CONC(), m, bx0, bx1, 2.75, 2.9, hd, hd + 1.1);
    ub(b, IRON(), m, bx0, bx1, 3.75, 3.82, hd + 1.04, hd + 1.1);
    for (let xx = bx0; xx <= bx1 + 1e-6; xx += 0.22) ub(b, IRON(), m, xx - 0.02, xx + 0.02, 2.9, 3.78, hd + 1.05, hd + 1.09);
  }
  if (extras) {
    // roof: black water tank on a stand, sometimes a dish antenna
    const tx = hw * 0.45 * (si % 2 ? 1 : -1), tz = -hd * 0.3;
    b.add(new THREE.CylinderGeometry(0.62, 0.62, 1.1, 18).translate(0, 0.55, 0), TANK(), m.clone().multiply(new THREE.Matrix4().makeTranslation(tx, h + 0.35, tz)));
    ub(b, CONC(), m, tx - 0.75, tx + 0.75, h, h + 0.35, tz - 0.75, tz + 0.75);
    if (false) { // no dish antennas in the 1970s
      const dish = new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, 0.9);
      dish.rotateX(-0.9);
      b.add(dish, lam("dish", () => ({ color: "#e9e6e0", side: THREE.DoubleSide })), m.clone().multiply(new THREE.Matrix4().makeTranslation(-tx, h + 1.25, hd - 0.6)));
      ub(b, POLE(), m, -tx - 0.03, -tx + 0.03, h, h + 1.2, hd - 0.63, hd - 0.57);
    }
  }
};

const thinBeam = (a: THREE.Vector3, c: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(c), th);
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
};
/** sagging wire between two points as a few thin beams */
const wire = (b: Batch, a: THREE.Vector3, c: THREE.Vector3, sag = 0.5) => {
  const n = 6, pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return a.clone().lerp(c, u).add(V(0, -sag * 4 * u * (1 - u), 0)); });
  for (let i = 0; i < n; i++) b.add(thinBeam(pts[i], pts[i + 1], 0.03), WIRE());
};

const tiles = () => ctex("floorTiles", 512, 512, (g) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e8dcc4" : "#d7c6a6"; g.fillRect(x * 64, y * 64, 64, 64); }
  g.strokeStyle = "rgba(90,70,50,0.25)"; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
});
const asphalt = () => ctex("asphalt", 512, 512, (g, r) => {
  g.fillStyle = "#6b6770"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * 512, r() * 512, 3 + r() * 5, 3 + r() * 5); }
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(40,36,44,0.12)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 60, 15 + r() * 30, r() * 3, 0, 7); g.fill(); }
});
const dust = () => ctex("dustGround", 512, 512, (g, r) => {
  g.fillStyle = "#cdb98f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.6 ? "rgba(120,150,70,0.18)" : r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(90,70,40,0.08)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 14, 3 + r() * 9, r() * 3, 0, 7); g.fill(); }
});
const fieldGrass = () => ctex("fieldGrass", 512, 512, (g, r) => {
  g.fillStyle = "#86b85a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "rgba(60,110,40,0.14)" : "rgba(210,230,140,0.12)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 5 + r() * 18, 3 + r() * 10, r() * 3, 0, 7); g.fill(); }
});
const flatQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);

export type ColonySpec = {
  WALL_X: number; GATE_W: number; WALL_H: number; PORCH_X: number; JUNCTION_Z: number; SIGNAL: [number, number, number]; GULLY_Z: number;
  FIELD: [number, number, number]; ROOM: [number, number, number]; ROOM_HX: number; ROOM_HZ: number; ROOM_H: number;
  WIN: { x0: number; x1: number; y0: number; y1: number };
};
export const buildColony = (root: THREE.Object3D, kit: Kit, S: ColonySpec, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(23);
  sight = rays;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  // ---- ground: dusty earth everywhere, asphalt street + cross road, mud shoulders, the field ----
  const D = lam("dust", () => ({ map: rep(dust(), 1, 1) })), A = lam("asphalt", () => ({ map: rep(asphalt(), 1, 1) }));
  b.add(flatQ(-900, 900, -900, 900, 0, 120, 120), D);
  b.add(flatQ(-4, 4, -160, 160, 0.012, 1, 40), A);
  b.add(flatQ(-160, 160, S.JUNCTION_Z - 4, S.JUNCTION_Z + 4, 0.013, 40, 1), A);
  const dash = lam("roadPaint", () => ({ color: "#e9e3cf" }));
  for (let z = -156; z < 156; z += 6) if (Math.abs(z - S.JUNCTION_Z) > 6) b.add(flatQ(-0.07, 0.07, z, z + 2.6, 0.02, 1, 1), dash);
  for (let x = -18; x <= 18; x += 1.1) if (Math.abs(x) > 4.5) b.add(flatQ(x, x + 0.6, S.JUNCTION_Z - 3.9, S.JUNCTION_Z - 2.6, 0.02, 1, 1), dash); // zebra
  b.add(flatQ(S.FIELD[0] - 90, S.FIELD[0] + 90, S.FIELD[2] - 90, S.FIELD[2] + 90, 0.01, 18, 18), lam("fieldGrass", () => ({ map: rep(fieldGrass(), 1, 1) })));
  // ---- houses: +x row (our plot z -7..7 and the junction left out), -x row (gully gap) ----
  const row = (sx: number, z0: number, z1: number, xf: number) => {
    let z = z0;
    while (z < z1) {
      const w = pick([7, 8, 9, 10]), h = pick([5.8, 5.8, 8.6, 8.6, 11.4]), d = 10;
      if (z + w > z1) break;
      flatHouse(b, sx * (xf + d / 2), z + w / 2, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, d, h, Math.floor(r() * 7));
      z += w + (r() < 0.3 ? 1.2 : 0.15);
    }
  };
  row(1, -130, S.JUNCTION_Z - 5, 7.5); row(1, S.JUNCTION_Z + 5, -7.5, 7.5); row(1, 7.5, 130, 7.5);
  row(-1, -130, S.JUNCTION_Z - 5, 7); row(-1, S.JUNCTION_Z + 5, S.GULLY_Z - 1.4, 7); row(-1, S.GULLY_Z + 1.4, 130, 7);
  // back rows behind both sides (rooftop skyline for the aerial)
  for (const sx of [-1, 1]) for (const xf of [21, 35]) {
    let z = -128 + r() * 6;
    while (z < 128) {
      const w = pick([8, 9, 10]), h = pick([5.8, 8.6, 8.6, 11.4]);
      if (Math.abs(z + w / 2 - S.JUNCTION_Z) > 9 && !(sx < 0 && xf === 21 && Math.abs(z + w / 2 - S.GULLY_Z) < 9))
        flatHouse(b, sx * (xf + 5), z + w / 2, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 10, h, Math.floor(r() * 7));
      z += w + 0.6 + r() * 2;
    }
  }
  // end of the gully: a house facing down the lane
  flatHouse(b, -23, S.GULLY_Z, Math.PI / 2, 9, 6, 8.6, 2);
  // houses along the cross road
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) {
    let x = 8;
    while (x < 70) { const w = pick([8, 9]); flatHouse(b, sx * (x + w / 2), S.JUNCTION_Z + sz * 9.5, sz > 0 ? Math.PI : 0, w, 10, pick([5.8, 8.6]), Math.floor(r() * 7)); x += w + 0.3; }
  }
  // ---- our house + compound wall + gate ----
  const ourW = 13;
  flatHouse(b, S.PORCH_X + 5, 0, -Math.PI / 2, ourW, 10, 8.6, 5, 1, false);
  const cw = lam("compound", () => ({ map: facadeHD("compound", 12, 1.4, { wall: "#efe2c4", shutter: "#efe2c4", plain: true }) })), cap = lam("wallCap", () => ({ color: "#c7b796" }));
  const segs: [number, number][] = [[-6.5, -S.GATE_W], [S.GATE_W, 6.5]];
  for (const [z0, z1] of segs) { b.add(boxGeo(V(S.WALL_X - 0.12, 0, z0), V(S.WALL_X + 0.12, S.WALL_H, z1), 0), cw); b.add(boxGeo(V(S.WALL_X - 0.16, S.WALL_H, z0), V(S.WALL_X + 0.16, S.WALL_H + 0.08, z1), 0), cap); }
  for (const sz of [-1, 1]) { b.add(boxGeo(V(S.WALL_X, 0, sz * 6.5 - 0.12), V(S.PORCH_X, S.WALL_H, sz * 6.5 + 0.12), 0), cw); b.add(boxGeo(V(S.WALL_X, S.WALL_H, sz * 6.5 - 0.16), V(S.PORCH_X, S.WALL_H + 0.08, sz * 6.5 + 0.16), 0), cap); }
  for (const sz of [-1, 1]) { // gate pillars with caps and a lamp
    const zc = sz * (S.GATE_W + 0.25);
    b.add(boxGeo(V(S.WALL_X - 0.28, 0, zc - 0.28), V(S.WALL_X + 0.28, 1.8, zc + 0.28), 0), lam("pillar", () => ({ color: "#e7d6b0" })));
    b.add(boxGeo(V(S.WALL_X - 0.34, 1.8, zc - 0.34), V(S.WALL_X + 0.34, 1.92, zc + 0.34), 0), cap);
  }
  const gi = IRON();
  for (const [y0, y1] of [[0.12, 0.2], [0.62, 0.68], [1.12, 1.2]]) b.add(boxGeo(V(S.WALL_X - 0.03, y0, -S.GATE_W), V(S.WALL_X + 0.03, y1, S.GATE_W), 0), gi);
  for (let z = -S.GATE_W + 0.08; z < S.GATE_W; z += 0.16) b.add(boxGeo(V(S.WALL_X - 0.02, 0.12, z - 0.018), V(S.WALL_X + 0.02, 1.32, z + 0.018), 0), gi);
  for (const z of [-S.GATE_W + 0.02, -0.02, 0.02, S.GATE_W - 0.02]) b.add(boxGeo(V(S.WALL_X - 0.04, 0.1, z - 0.03), V(S.WALL_X + 0.04, 1.34, z + 0.03), 0), gi);
  b.add(flatQ(S.WALL_X, S.PORCH_X, -6.5, 6.5, 0.018, 6, 6), lam("porchTiles", () => ({ map: rep(tiles(), 1, 1) })));
  b.add(boxGeo(V(S.PORCH_X - 1.6, 0, -2.2), V(S.PORCH_X, 0.32, 2.2), 0), CONC()); // porch step
  for (const [n, x, z, h] of [["plant_bushDetailed", 7.0, -5.5, 1.1], ["plant_bush", 7.0, 5.5, 0.9], ["flower_redA", 10.2, -4.0, 0.55], ["flower_yellowA", 10.2, 4.6, 0.5]] as const) prop(b, kit, n, x, 0, z, h, x);
  // ---- junction: traffic signal ----
  const [sxp, , szp] = S.SIGNAL;
  b.add(new THREE.CylinderGeometry(0.09, 0.11, 4.2, 10).translate(0, 2.1, 0), lam("signalPole", () => ({ color: "#3b3f46" })), new THREE.Matrix4().makeTranslation(sxp, 0, szp));
  b.add(boxGeo(V(sxp - 0.24, 3.0, szp - 0.2), V(sxp + 0.24, 4.3, szp + 0.2), 0), lam("signalBox", () => ({ color: "#2a2c31" })));
  for (const [y, col] of [[3.95, "#ff3a2a"], [3.62, "#4a3a1e"], [3.29, "#1e3a26"]] as const) {
    const lens = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16); lens.rotateZ(Math.PI / 2);
    const mat = col === "#ff3a2a" ? new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.35, 0.25) }) : lam("lens" + col, () => ({ color: col }));
    b.add(lens, mat, new THREE.Matrix4().makeTranslation(sxp + 0.26, y, szp));
  }
  // ---- power poles + wires down both sides of the street ----
  for (const sx of [-1, 1]) {
    const zs: number[] = [];
    for (let z = -126; z <= 126; z += 18) if (Math.abs(z - S.JUNCTION_Z) > 5 && !(sx > 0 && Math.abs(z) < 7)) zs.push(z + (sx > 0 ? 4 : 0));
    zs.forEach((z, i) => {
      const x = sx * 5.1;
      if (inTheWay(x - 0.3, x + 0.3, 0, 8, z - 0.3, z + 0.3, true)) return;
      b.add(new THREE.CylinderGeometry(0.1, 0.13, 8, 8).translate(0, 4, 0), POLE(), new THREE.Matrix4().makeTranslation(x, 0, z));
      b.add(boxGeo(V(x - 0.7, 7.3, z - 0.05), V(x + 0.7, 7.42, z + 0.05), 0), POLE());
      const nz = zs[i + 1];
      if (nz !== undefined) for (const dx of [-0.6, 0, 0.6]) wire(b, V(x + dx, 7.42, z), V(x + dx, 7.42, nz), 0.55);
    });
  }
  // ---- trees (neem-ish rounds) along the street and in gaps; trees around the field ----
  const trees = ["tree_oak", "tree_fat", "tree_default", "tree-high-round"];
  for (let z = -120; z < 120; z += 15) for (const sx of [-1, 1]) if (r() < 0.45 && Math.abs(z - S.JUNCTION_Z) > 8 && !(sx > 0 && Math.abs(z) < 9)) prop(b, kit, pick(trees), sx * 6.3, 0, z + r() * 4, 6 + r() * 2.5, r() * 6);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, d = 78 + r() * 14; prop(b, kit, pick(trees), S.FIELD[0] + Math.cos(a) * d, 0, S.FIELD[2] + Math.sin(a) * d, 8 + r() * 3, r() * 6); }
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 170 + r() * 200; prop(b, kit, pick(trees), Math.cos(a) * d * 1.2, 0, Math.sin(a) * d, 10 + r() * 5, r() * 6); }
  // ---- the room: open top, tiled floor, mint walls, a barred window in the back wall, the neighbour's wall outside ----
  const [rx, , rz] = S.ROOM, hx = S.ROOM_HX, hz = S.ROOM_HZ, H = S.ROOM_H, Wn = S.WIN;
  const inW = lam("roomWall", () => ({ color: "#bfe0c8" }));
  b.add(flatQ(rx - hx, rx + hx, rz - hz, rz + hz, 0.015, 3, 3), lam("roomTiles", () => ({ map: rep(tiles(), 1, 1) })));
  const bz = rz - hz;
  b.add(boxGeo(V(rx - hx, 0, bz - 0.2), V(rx + Wn.x0, H, bz), 0), inW);
  b.add(boxGeo(V(rx + Wn.x1, 0, bz - 0.2), V(rx + hx, H, bz), 0), inW);
  b.add(boxGeo(V(rx + Wn.x0, 0, bz - 0.2), V(rx + Wn.x1, Wn.y0, bz), 0), inW);
  b.add(boxGeo(V(rx + Wn.x0, Wn.y1, bz - 0.2), V(rx + Wn.x1, H, bz), 0), inW);
  b.add(boxGeo(V(rx - hx - 0.2, 0, rz - hz - 0.2), V(rx - hx, H, rz + hz + 0.2), 0), inW);
  b.add(boxGeo(V(rx + hx, 0, rz - hz - 0.2), V(rx + hx + 0.2, H, rz + hz + 0.2), 0), inW);
  b.add(boxGeo(V(rx - hx, 0, rz + hz), V(rx + hx, H, rz + hz + 0.2), 0), inW);
  b.add(boxGeo(V(rx - hx, 0, rz - hz + 0.001), V(rx + hx, 0.12, rz - hz + 0.02), 0), lam("skirting", () => ({ color: "#8fb79b" })));
  const frame = lam("winFrame", () => ({ color: "#2f6a5a" }));
  for (const [x0, x1, y0, y1] of [[Wn.x0 - 0.06, Wn.x1 + 0.06, Wn.y0 - 0.06, Wn.y0], [Wn.x0 - 0.06, Wn.x1 + 0.06, Wn.y1, Wn.y1 + 0.06], [Wn.x0 - 0.06, Wn.x0, Wn.y0, Wn.y1], [Wn.x1, Wn.x1 + 0.06, Wn.y0, Wn.y1]] as const)
    b.add(boxGeo(V(rx + x0, y0, bz + 0.001), V(rx + x1, y1, bz + 0.05), 0), frame);
  for (let x = Wn.x0 + 0.16; x < Wn.x1 - 0.05; x += 0.2) b.add(boxGeo(V(rx + x - 0.012, Wn.y0, bz - 0.12), V(rx + x + 0.012, Wn.y1, bz - 0.1), 0), gi);
  // a few things in the room: a cot, a calendar-less pinboard of red strings, a table with a radio
  b.add(boxGeo(V(rx + 0.9, 0.38, rz + 0.2), V(rx + 2.5, 0.52, rz + 2.3), 0), lam("cotCloth", () => ({ color: "#d9a441" })));
  for (const [dx, dz] of [[0.95, 0.25], [2.45, 0.25], [0.95, 2.25], [2.45, 2.25]]) b.add(boxGeo(V(rx + dx - 0.05, 0, rz + dz - 0.05), V(rx + dx + 0.05, 0.38, rz + dz + 0.05), 0), lam("cotLeg", () => ({ color: "#7a4f33" })));
  b.add(boxGeo(V(rx - hx + 0.02, 1.2, rz - 0.2), V(rx - hx + 0.05, 2.1, rz + 1.2), 0), lam("pinboard", () => ({ map: ctex("aliveBoard", 512, 340, (g) => {
    // his protest board: copies of letters and press cuttings, I AM ALIVE in red
    g.fillStyle = "#b98a5a"; g.fillRect(0, 0, 512, 340);
    const pts: [number, number, number][] = [[70, 70, -0.08], [200, 60, 0.05], [340, 75, -0.04], [450, 90, 0.07], [110, 230, 0.06], [260, 240, -0.06], [410, 250, 0.04]];
    for (const [x, y, r] of pts) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "#f3ede2"; g.fillRect(-48, -38, 96, 76); g.fillStyle = "#8a8070";
      for (let k = 0; k < 4; k++) g.fillRect(-38, -24 + k * 14, 60 + (k % 2) * 16, 4); g.restore(); }
    g.fillStyle = "#c8323a"; g.font = "900 54px 'Arial Black', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.save(); g.translate(256, 165); g.rotate(-0.05); g.fillText("I AM ALIVE", 0, 0); g.restore();
  }) })));
  // outside the window: the neighbour's wall and a strip of sky
  b.add(quad(V(rx - 6, 0, bz - 5.5), V(rx + 6, 0, bz - 5.5), V(rx + 6, 4.6, bz - 5.5), V(rx - 6, 4.6, bz - 5.5)), lam("nbrWall", () => ({ map: facadeHD("nbr", 12, 4.6, { wall: "#e9aaa2", shutter: "#8c3b4a", indian: true }) })));
  b.build(root);
  sight = [];
};

// ======================= Hanoi 1902 (rat tails short) =======================
// The French-quarter street: grass ground, a cobbled street (z -80..78) with stone sidewalks, rows of European houses
// facing it (fronts on |x| = 6, a second row behind), the town hall closing the street at z = -77 with its steps,
// lanterns; past the town's far end a dirt road runs out to the rat farm (barn, fences, trees) and far hills.
export const buildHanoi = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(31);
  sight = rays;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const flat = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
  b.add(flat(-900, 900, -900, 900, 0, 225, 225), lam("grassHD", () => ({ map: grassHD() })));
  b.add(flat(-6, 6, -80, 78, 0.012, 3, 39.5), lam("cobbleHD", () => ({ map: cobbleHD() })));
  const walk = lam("walkStone", () => ({ map: stoneHD("walkHD", ["#d8ccb6", "#cfc2ab", "#ddd2bd", "#c8bba3"], "#a39584") }));
  for (const sx of [-1, 1]) b.add(boxGeo(V(sx < 0 ? -6 : 4.2, 0, -77), V(sx < 0 ? -4.2 : 6, 0.12, 78), 2), walk);
  b.add(flat(-2.6, 2.6, 78, 180, 0.01, 1, 20), lam("dirtRoad", () => ({ color: "#c2a272" })));
  // street rows + back rows
  for (const sx of [-1, 1]) for (const [xr, gap] of [[10, 0.3], [20.5, 1.5]] as const) {
    let z = -72;
    while (z < 72) {
      const w = pick([7, 9]), h = xr > 15 ? pick([8.4, 9.8, 11]) : pick([7, 8.4, 9.8]);
      house(b, sx * xr, z + w / 2, sx < 0 ? Math.PI / 2 : -Math.PI / 2, w, 8, h, Math.floor(r() * 8));
      z += w + gap + (r() < 0.15 ? 2 : 0);
    }
  }
  // the town hall and its steps
  house(b, 0, -82, 0, 18, 10, 11, 1);
  const stepM = lam("steps", () => ({ map: stoneHD("stepHD", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293") }));
  for (let k = 0; k < 3; k++) b.add(boxGeo(V(-4 + k * 0.3, 0, -77 + 0), V(4 - k * 0.3, 0.2 * (k + 1), -74.3 + k * 0.0 - k * 0.45), 2), stepM);
  // lanterns, a few trees in the gaps, market stalls
  for (const sx of [-1, 1]) for (let z = -66; z <= 70; z += 14) prop(b, kit, "lantern", sx * 5.35, 0.12, z + (sx > 0 ? 7 : 0), 3.0);
  prop(b, kit, "stall-red", -4.9, 0.12, 42, 2.6, Math.PI / 2);
  prop(b, kit, "stall-green", 4.9, 0.12, 50, 2.6, -Math.PI / 2);
  prop(b, kit, "cart", 4.6, 0.12, -30, 2.0, 0.5);
  prop(b, kit, "stall-bench", -4.8, 0.12, -20, 1.0, Math.PI / 2);
  // the farm: barn, fences along the road, trees, bushes
  house(b, 9.5, 163, -Math.PI / 2, 10, 8, 6, 2);
  for (let z = 112; z < 176; z += 2.2) for (const sx of [-1, 1]) if (z < 138 || z > 166) prop(b, kit, "fence", sx * 3.1, 0, z, 1.0, Math.PI / 2);
  for (let i = 0; i < 70; i++) {
    const x = (r() < 0.5 ? -1 : 1) * (9 + r() * 60), z = 84 + r() * 160;
    if (Math.abs(x - 9.5) < 8 && Math.abs(z - 163) < 9) continue;
    prop(b, kit, pick(["tree_oak", "tree_default", "tree_fat", "tree-high-round"]), x, 0, z, 6 + r() * 4, r() * 6);
  }
  for (let i = 0; i < 14; i++) prop(b, kit, pick(["plant_bushLarge", "plant_bush", "plant_bushDetailed"]), (r() < 0.5 ? -1 : 1) * (4.5 + r() * 6), 0, 113 + r() * 24, 1.0 + r() * 0.6);
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2, d = 140 + r() * 200;
    prop(b, kit, pick(["tree_default", "tree_oak", "tree_fat"]), Math.cos(a) * d, 0, Math.sin(a) * d, 9 + r() * 6, r() * 6);
  }
  // far hills
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" })), lam("hillC", () => ({ color: "#8bbf63" }))];
  ([[-360, 250, 190, 52, 120], [140, 380, 240, 64, 140], [430, 150, 170, 48, 130], [-440, -130, 190, 44, 150], [-90, -390, 250, 58, 140],
    [320, -330, 210, 54, 130], [520, -60, 160, 40, 120], [-560, 60, 200, 46, 140]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root);
  sight = [];
};

// ---------------- the farm, Western Australia 1932 ----------------
const paddockHD = () => ctex("paddockHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#b9a35e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { g.fillStyle = ["#c7b06a", "#a8924f", "#bda866", "#9f9a55", "#cdb874"][i % 5]; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 8 + r() * 14); }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(150,90,50,0.18)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 50, 10 + r() * 30, r() * 3, 0, 7); g.fill(); }
});
const stubbleHD = () => ctex("stubbleHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#d9b45a"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 16) { g.fillStyle = y % 32 ? "#cfa94f" : "#e2c06a"; g.fillRect(0, y, 1024, 7); }
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? "#c19a44" : "#ead08a"; g.fillRect(r() * 1024, r() * 1024, 2, 6 + r() * 8); }
});
const dirtHD = () => ctex("dirtHD", 512, 512, (g, r) => {
  g.fillStyle = "#c98a55"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = ["#b97a48", "#d69a62", "#c08050", "#a86e40"][i % 4]; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 9, 2 + r() * 5, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(120,70,40,0.35)"; g.lineWidth = 6; for (const y of [150, 360]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + 8); g.stroke(); }
});
export const buildOutback = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(1932);
  sight = rays;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  const flat = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
  b.add(flat(-900, 900, -900, 900, 0, 150, 150), lam("paddockHD", () => ({ map: paddockHD() })));
  const W = ST.WHEAT;
  b.add(flat(W.x0 - 1, W.x1 + 1, ST.FAR_FENCE_Z, ST.FENCE_Z, 0.008, 10, 7.5), lam("stubbleHD", () => ({ map: stubbleHD() })));
  b.add(flat(-120, 120, ST.ROAD_Z - ST.ROAD_HW, ST.ROAD_Z + ST.ROAD_HW, 0.012, 48, 1), lam("dirtHD", () => ({ map: dirtHD() })));
  b.add(flat(-14, 14, 30, 72, 0.01, 6, 9), lam("dirtHD", () => ({ map: dirtHD() }))); // the parade ground
  // the wheat: golden tufts in rows, bare patches where the emus have eaten, none right at a lens
  const tuft = new THREE.ConeGeometry(0.2, 0.95, 6, 1, true); tuft.translate(0, 0.475, 0);
  const ear = new THREE.SphereGeometry(0.11, 6, 4); ear.scale(1, 1.6, 1); ear.translate(0, 0.95, 0);
  const wm = [lam("wheatA", () => ({ color: "#e0b450" })), lam("wheatB", () => ({ color: "#d4a444" })), lam("wheatC", () => ({ color: "#ebc466" }))];
  const earM = lam("wheatEar", () => ({ color: "#f0cf72" }));
  const bare: [number, number, number][] = [[-12, -30, 4], [9, -24, 3.5], [-20, -48, 5], [18, -44, 4], [0, -56, 3], [-30, -20, 3.5], [26, -18, 3]];
  const nearLens = (x: number, z: number) => sight.some((s) => (s.o.x - x) ** 2 + (s.o.z - z) ** 2 < 4.5 && s.o.y < 2.2);
  for (let z = W.z0; z < W.z1; z += 1.05) for (let x = W.x0; x < W.x1; x += 0.95) {
    const xx = x + (r() - 0.5) * 0.4, zz = z + (r() - 0.5) * 0.3;
    if (bare.some(([bx, bz, br]) => (xx - bx) ** 2 + (zz - bz) ** 2 < br * br)) continue;
    if (Math.abs(xx) < ST.GATE_HW + 0.4 && zz > -14) continue; // a path in from the gate
    if (nearLens(xx, zz) || inTheWay(xx - 0.2, xx + 0.2, 0, 1.0, zz - 0.2, zz + 0.2, true)) continue;
    const s = 0.8 + r() * 0.45, m = new THREE.Matrix4().compose(V(xx, 0, zz), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6), V(s, s, s));
    b.add(tuft, wm[Math.floor(r() * 3) % 3], m);
    if (zz > -45 && Math.abs(xx) < 26) b.add(ear, earM, m);
  }
  // fences: near fence (gate gap at x = 0) and far fence
  for (let x = W.x0; x < W.x1; x += 2.2) {
    if (Math.abs(x + 1.1) > ST.GATE_HW + 0.2) prop(b, kit, "fence", x + 1.1, 0, ST.FENCE_Z, 1.0, 0);
    prop(b, kit, "fence", x + 1.1, 0, ST.FAR_FENCE_Z, 1.0, 0);
  }
  for (let z = ST.FAR_FENCE_Z; z < ST.FENCE_Z; z += 2.2) for (const x of [W.x0 - 0.6, W.x1 + 0.6]) prop(b, kit, "fence", x, 0, z + 1.1, 1.0, Math.PI / 2);
  // the farmhouse, its porch, a shed
  const [hx, , hz] = ST.HOUSE_C, P = ST.PORCH;
  house(b, hx, hz, 0, 9, 8, 4.2, 4);
  const plank = lam("porchPlanks", () => ({ color: "#a8784a" })), postM = lam("porchPost", () => ({ color: "#7a5434" }));
  b.add(boxGeo(V(P.x0, 0, P.z0), V(P.x1, P.h, P.z1)), plank);
  for (const x of [P.x0 + 0.1, P.x1 - 0.3]) b.add(boxGeo(V(x, P.h, P.z1 - 0.25), V(x + 0.18, 2.9, P.z1 - 0.07)), postM);
  b.add(boxGeo(V(P.x0 - 0.2, 2.9, P.z0 - 0.1), V(P.x1 + 0.2, 3.02, P.z1 + 0.25)), lam("porchRoof", () => ({ color: "#8f97a8" })));
  house(b, 25, 2, -Math.PI / 2, 6, 5, 3.2, 2);
  // trees (gums) and scrub, far from the sets
  for (let i = 0; i < 140; i++) {
    const a = r() * Math.PI * 2, d = 45 + r() * 260, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (x > W.x0 - 6 && x < W.x1 + 6 && z > ST.FAR_FENCE_Z - 4 && z < ST.FENCE_Z + 2) continue;
    prop(b, kit, pick(["tree-high-round", "tree_default", "tree-high-round", "tree_fat"]), x, 0, z, 7 + r() * 6, r() * 6);
  }
  for (let i = 0; i < 26; i++) prop(b, kit, "tree-high-round", -60 + r() * 120, 0, ST.FAR_FENCE_Z - 8 - r() * 30, 8 + r() * 5, r() * 6); // the bush beyond the far fence
  for (const [x, z, h] of [[-22, 12, 7], [-26, 3, 8], [22, 24, 7.5], [-4, 16, 6.5], [30, 14, 8], [-52, 44, 7], [-28, 46, 7.5], [8, 36, 7]] as const) prop(b, kit, "tree-high-round", x, 0, z, h, x);
  for (let i = 0; i < 40; i++) prop(b, kit, pick(["plant_bush", "plant_bushLarge"]), -70 + r() * 140, 0, 4 + r() * 90, 0.6 + r() * 0.6, r() * 6);
  // the bumpy paddock: low dirt mounds along the chase line
  const mound = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const dm = lam("moundDirt", () => ({ color: "#c08452" }));
  for (let x = 6; x < 70; x += 2.6 + r() * 1.5) for (const dz of [-1.6, 1.4, 3.6, -3.4]) {
    if (r() < 0.35) continue;
    b.add(mound, dm, new THREE.Matrix4().compose(V(x + r(), -0.02, ST.CHASE_Z + dz + (r() - 0.5)), new THREE.Quaternion(), V(0.7 + r() * 0.6, 0.12 + r() * 0.12, 0.6 + r() * 0.5)));
  }
  // far hills, red-ochre and olive
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#b98a5a" })), lam("hillB", () => ({ color: "#9a9a5e" })), lam("hillC", () => ({ color: "#c49a64" }))];
  ([[-360, 250, 190, 40, 120], [140, 380, 240, 52, 140], [430, 150, 170, 36, 130], [-440, -130, 190, 34, 150], [-90, -390, 250, 46, 140],
    [320, -330, 210, 42, 130], [520, -60, 160, 30, 120], [-560, 60, 200, 36, 140]] as const).forEach(([x, z, sx, sy, sz], i) =>
    b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));
  b.build(root);
  sight = [];
};
