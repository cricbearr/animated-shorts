// A real-looking egg: a shell with thickness and a pale inside, freckles, and a fracture that starts at one point and runs round it.
import * as THREE from "three";
import type { V3 } from "../../../shared/render/direct";
import { hash } from "../../eggdrop/props3d";
import { crumbly, inkMat, shellMat } from "./mats";
import { CordSet } from "./cord";

const N = 120, TAU = Math.PI * 2, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** the fracture line: uneven teeth, some long, some short; the same line is painted on the shell and splits the mesh */
const LINE = (() => { const knots: [number, number][] = []; let c = 0, up = 1; while (c < N) { knots.push([c, up * lerp(0.02, 0.072, hash(knots.length, 51)) + 0.03 * Math.sin((c / N) * TAU * 2 + 1)]); up = hash(knots.length, 53) > 0.12 ? -up : up; c += 2 + Math.floor(4.6 * hash(knots.length, 52)); } const o = new Array<number>(N + 1); for (let i = 0; i <= N; i++) { let k = 0; while (k < knots.length - 1 && knots[k + 1][0] <= i) k++; const [a, va] = knots[k], [b, vb] = knots[k + 1] ?? [N, knots[0][1]]; o[i] = Math.PI * 0.41 + lerp(va, vb, (i - a) / Math.max(1, b - a)); } o[N] = o[0]; return o; })();
export const PIP = 0.28;                                   // where it starts, turns round the egg (0.25 = +z)
/** cracks.r = when a spot breaks (0..1), cracks.g = where the crack is */
const crackTexture = () => {
  const W = 1024, H = 512, mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; }, t = mk(), l = mk(), T = t.getContext("2d")!, L = l.getContext("2d")!; T.fillStyle = L.fillStyle = "#000"; T.fillRect(0, 0, W, H); L.fillRect(0, 0, W, H); T.fillStyle = "#f00"; T.fillRect(0, 0, W, H);
  const seg = (x0: number, y0: number, x1: number, y1: number, time: number, w: number) => { for (const o of [-W, 0, W]) { T.strokeStyle = `rgb(${Math.round(Math.min(0.97, Math.max(0.01, time)) * 255)},0,0)`; T.lineWidth = w + 9; T.lineCap = "round"; T.beginPath(); T.moveTo(x0 + o, y0); T.lineTo(x1 + o, y1); T.stroke(); L.strokeStyle = "#0f0"; L.lineWidth = w; L.lineCap = "round"; L.beginPath(); L.moveTo(x0 + o, y0); L.lineTo(x1 + o, y1); L.stroke(); } };
  const away = (u: number) => { const d = Math.abs(((u - PIP + 1.5) % 1) - 0.5); return d * 2; }, X = (i: number) => (i / N) * W, Y = (p: number) => (p / Math.PI) * H, branch = (u: number, p: number, dir: number, len: number, t0: number, w: number, seed: number, deep = 0) => { let x = u * W, y = Y(p), a = dir, n = 0; while (len > 0 && n < 9) { const s = lerp(12, 26, hash(seed + n, 61)), nx = x + (Math.cos(a) * s) / Math.max(0.35, Math.sin((y / H) * Math.PI)), ny = y + Math.sin(a) * s; seg(x, y, nx, ny, t0 + n * 0.035, w * (1 - n * 0.08)); if (deep < 1 && n === 2) branch(nx / W, (ny / H) * Math.PI, a + (hash(seed, 63) > 0.5 ? 0.9 : -0.9), len * 0.5, t0 + n * 0.035 + 0.03, w * 0.7, seed + 70, 1); x = nx; y = ny; a = dir + 1.3 * (hash(seed + n, 62) - 0.5); len -= s; n++; } };
  for (let k = 0; k < 13; k++) branch((PIP + (k / 13 - 0.5) * 1.9 * 0.5 + 1) % 1, LINE[Math.floor(((PIP + (k / 13 - 0.5) * 0.95 + 1) % 1) * N)], (k % 2 ? -1 : 1) * lerp(1.0, 2.1, hash(k, 64)), lerp(36, 96, hash(k, 65)), 0.12 + 0.8 * away((PIP + (k / 13 - 0.5) * 0.95 + 1) % 1), 2.6, 200 + k * 10);
  for (let k = 0; k < 5; k++) branch(PIP, LINE[Math.floor(PIP * N)], (k / 5) * TAU + 0.4, lerp(26, 54, hash(k, 66)), 0.01 + 0.012 * k, 3.4, 400 + k * 10, 1);
  for (let i = 0; i < N; i++) seg(X(i), Y(LINE[i]), X(i + 1), Y(LINE[i + 1]), 0.06 + 0.86 * away((i + 0.5) / N), 3.8);
  const a = T.getImageData(0, 0, W, H), b = L.getImageData(0, 0, W, H).data; for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b[i + 1]; a.data[i + 2] = 0; } T.putImageData(a, 0, 0); const x = new THREE.CanvasTexture(t); x.colorSpace = THREE.NoColorSpace; x.generateMipmaps = false; x.minFilter = THREE.LinearFilter; return x;
};
export class RealEgg {
  g = new THREE.Group(); top = new THREE.Group(); bottom = new THREE.Group(); private u: { uK: { value: number } };
  constructor(root: THREE.Object3D, public r: number, sling = false) {
    const { m, u } = shellMat(crackTexture()); this.u = u; const at = (ph: number, w: number, q: number): V3 => { const k = q * Math.sin(ph) * (1 - 0.13 * Math.cos(ph)); return [k * Math.cos(w), Math.cos(ph) * q * 1.3, k * Math.sin(w)]; }, th = r * 0.036;
    for (const up of [true, false]) { const rows = 22, pos: number[] = [], uv: number[] = [], ix: number[] = [], P2: number[] = [], C2: number[] = [], I2: number[] = [], span = (i: number, j: number) => (up ? (LINE[i] * j) / rows : lerp(LINE[i], Math.PI, j / rows)), wd = (i: number) => (i / N) * TAU;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= rows; j++) { const ph = span(i, j); pos.push(...at(ph, wd(i), r)); uv.push(i / N, 1 - ph / Math.PI); P2.push(...at(ph, wd(i), r - th)); const d = up ? 1 : lerp(1, 0.72, j / rows); C2.push(0.96 * d, 0.9 * d, 0.82 * d); if (i && j) { const a = (i - 1) * (rows + 1) + j - 1, b = a + rows + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); I2.push(a, a + 1, b, b, a + 1, b + 1); } }
      const outer = new THREE.BufferGeometry(); outer.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); outer.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); outer.setIndex(ix); { const nn: number[] = [], v = new THREE.Vector3(); for (let i = 0; i < pos.length; i += 3) { v.set(pos[i], pos[i + 1] / 1.69, pos[i + 2]).normalize(); nn.push(v.x, v.y, v.z); } outer.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); }
      let b = P2.length / 3; for (let i = 0; i <= N; i++) { P2.push(...at(LINE[i], wd(i), r * 0.9995), ...at(LINE[i], wd(i), r - th)); C2.push(1, 0.95, 0.88, 0.95, 0.88, 0.8); if (i) { const a = b + (i - 1) * 2; I2.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const inner = new THREE.BufferGeometry(); inner.setAttribute("position", new THREE.Float32BufferAttribute(P2, 3)); inner.setAttribute("color", new THREE.Float32BufferAttribute(C2, 3)); inner.setIndex(I2); inner.computeVertexNormals(); const to = up ? this.top : this.bottom; for (const [g, mat] of [[outer, m], [inner, crumbly()]] as const) { const x = new THREE.Mesh(g, mat); x.castShadow = x.receiveShadow = true; to.add(x); } }
    this.g.add(this.top, this.bottom); root.add(this.g);
    if (sling) { // a net cup: a belt under the widest part, straps beneath, and a coil that the egg can stand in
      const ring = (ph: number, k: number, n = 30): V3[] => Array.from({ length: n }, (_, i) => at(ph, (i / n) * TAU, r * k)), strap = (w: number): V3[] => Array.from({ length: 13 }, (_, i) => at(lerp(BELT, Math.PI * 0.9, i / 12), w, r * 1.02)), S = 8, c = new CordSet(this.bottom, [{ n: 30, r: 0.0034, closed: true, col: "#f0e4c8" }, { n: 24, r: 0.0062, closed: true, col: "#e3d2ac" }, ...Array.from({ length: S }, () => ({ n: 13, r: 0.0027, col: "#f0e4c8" }))], { twist: true }); c.set(0, ring(BELT, 1.025)); c.set(1, ring(Math.PI * 0.865, 1.07, 24)); for (let i = 0; i < S; i++) c.set(2 + i, strap((i / S) * TAU + 0.3)); c.done(); for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 10, 8), inkMatLight()); k.position.set(...this.belt(i)); k.castShadow = true; this.bottom.add(k); } }
  }
  /** where the four risers are tied to the belt (egg space) */
  belt(i: number): V3 { const w = (i / 4) * TAU + 0.65, k = this.r * 1.045 * Math.sin(BELT) * (1 - 0.13 * Math.cos(BELT)); return [k * Math.cos(w), Math.cos(BELT) * this.r * 1.3, k * Math.sin(w)]; }
  /** 0 = whole .. 1 = cracked all the way round; the halves work loose near the end */
  crack(k: number) { this.u.uK.value = k; const loose = Math.max(0, (k - 0.8) / 0.2); this.top.position.y = 0.0022 * loose; this.top.rotation.set(0.012 * loose, 0, -0.015 * loose); }
}
const BELT = Math.PI * 0.6; let knot: THREE.Material | null = null; const inkMatLight = () => (knot ??= new THREE.MeshStandardMaterial({ color: "#e3d2ac", roughness: 0.9 })); void inkMat;
