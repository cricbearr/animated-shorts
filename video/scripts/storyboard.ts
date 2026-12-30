// Flat-shaded storyboards without WebGL (a layout check, not a render): real cameras, set geometry and character drawings, average
// material colours, no shadows, blur or post. Import it from a short's headless check (scripts/cinebench_check.ts shows how).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { readFileSync } from "node:fs";
import { createCanvas } from "@napi-rs/canvas";

const W = 270, H = 480;
export const SB = { W, H };
/** loads a kit model from `dir` without its textures */
export const kitLoader = (dir: string) => { const gl = new GLTFLoader(); gl.register(() => ({ name: "stubTextures", loadTexture: () => Promise.resolve(new THREE.Texture()) }) as any);
  return (n: string) => new Promise<THREE.Object3D>((ok, no) => { const b = readFileSync(`${dir}/${n}.glb`); gl.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), dir + "/", (g) => ok(g.scene), no); }); };
const avg = new Map<any, number[]>();
const mean = (t: any): number[] => { if (!t) return [1, 1, 1]; let m = avg.get(t); if (m) return m; m = [1, 1, 1];
  try { const im = t.image; let d: any = typeof im?.data === "function" ? null : im?.data; /* the sketch canvas has a method called data */ if (!d && im?.getContext) d = im.getContext("2d").getImageData(0, 0, im.width, im.height).data;
    if (d) { const s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4 * 97) { s[0] += (d[i] / 255) ** 2.2; s[1] += (d[i + 1] / 255) ** 2.2; s[2] += (d[i + 2] / 255) ** 2.2; n++; } m = s.map((x) => x / n); if (!(m[0] + m[1] + m[2] >= 0.03)) m = [0.42, 0.36, 0.28]; } } catch { /* keep white */ }
  avg.set(t, m); return m; };
/** the depth of the last picture from shoot(), metres (1e9 = nothing there): for a short's own fog and puffs */
export let depth = new Float32Array(W * H);
/** one frame as RGBA bytes, W x H */
export const shoot = (root: THREE.Object3D, cam: THREE.PerspectiveCamera, sun: THREE.Vector3) => {
  const px = new Uint8ClampedArray(W * H * 4), zb = new Float32Array(W * H).fill(1e9), PV = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y / H, i = (y * W + x) * 4; px[i] = 238 - 20 * k; px[i + 1] = 205 - 5 * k; px[i + 2] = 160 + 30 * k; px[i + 3] = 255; }
  const fr = new THREE.Frustum().setFromProjectionMatrix(PV), sph = new THREE.Sphere(), cards: any[] = [];
  root.updateMatrixWorld(true);
  const one = (g: THREE.BufferGeometry, M: THREE.Matrix4, mat: any, ic?: THREE.Color) => {
    const P = g.attributes.position as any, C = g.attributes.color as any, idx = g.index, n = idx ? idx.count : P.count, MVP = new THREE.Matrix4().multiplyMatrices(PV, M).elements, E = M.elements;
    const mc = mean(mat.map),  c0 = mat.color ?? new THREE.Color(0.6, 0.6, 0.6), base = [c0.r * mc[0] * (ic?.r ?? 1), c0.g * mc[1] * (ic?.g ?? 1), c0.b * mc[2] * (ic?.b ?? 1)], sx = new Float32Array(P.count), sy = new Float32Array(P.count), sw = new Float32Array(P.count);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = MVP[3] * x + MVP[7] * y + MVP[11] * z + MVP[15]; sw[i] = w; sx[i] = ((MVP[0] * x + MVP[4] * y + MVP[8] * z + MVP[12]) / w + 1) * W / 2; sy[i] = (1 - (MVP[1] * x + MVP[5] * y + MVP[9] * z + MVP[13]) / w) * H / 2; }
    const wp = (i: number) => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); return [E[0] * x + E[4] * y + E[8] * z + E[12], E[1] * x + E[5] * y + E[9] * z + E[13], E[2] * x + E[6] * y + E[10] * z + E[14]]; };
    for (let t = 0; t < n; t += 3) { const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, c = idx ? idx.getX(t + 2) : t + 2; if (sw[a] < 0.03 || sw[b] < 0.03 || sw[c] < 0.03) { if (!clipTri(a, b, c)) continue; }
      else tri([sx[a], sy[a], sw[a]], [sx[b], sy[b], sw[b]], [sx[c], sy[c], sw[c]], a, b, c); }
    function clipTri(a: number, b: number, c: number) { // triangles crossing the lens plane: clip and fan
      const q = [a, b, c].map((i) => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); return [MVP[0] * x + MVP[4] * y + MVP[8] * z + MVP[12], MVP[1] * x + MVP[5] * y + MVP[9] * z + MVP[13], MVP[3] * x + MVP[7] * y + MVP[11] * z + MVP[15]]; }), o: number[][] = [], e = 0.03;
      for (let i = 0; i < 3; i++) { const u = q[i], v = q[(i + 1) % 3]; if (u[2] >= e) o.push(u); if (u[2] >= e !== v[2] >= e) { const k = (e - u[2]) / (v[2] - u[2]); o.push(u.map((x, j) => x + (v[j] - x) * k)); } }
      const s = o.map((r) => [(r[0] / r[2] + 1) * W / 2, (1 - r[1] / r[2]) * H / 2, r[2]]); for (let i = 1; i + 1 < s.length; i++) tri(s[0], s[i], s[i + 1], a, b, c); return true; }
    function tri(p: number[], q: number[], r: number[], a: number, b: number, c: number) {
      const x0 = Math.max(0, Math.floor(Math.min(p[0], q[0], r[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(p[0], q[0], r[0]))), y0 = Math.max(0, Math.floor(Math.min(p[1], q[1], r[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(p[1], q[1], r[1]))); if (x0 > x1 || y0 > y1) return;
      const ar = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); if (Math.abs(ar) < 1e-6) return;
      const A0 = wp(a), B0 = wp(b), C0 = wp(c), u = [B0[0] - A0[0], B0[1] - A0[1], B0[2] - A0[2]], v = [C0[0] - A0[0], C0[1] - A0[1], C0[2] - A0[2]]; let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      if (mat.side === THREE.BackSide) { const f = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); if (f < 0) return; } // an ink skin: only its far side shows
      if (nx * (cam.position.x - A0[0]) + ny * (cam.position.y - A0[1]) + nz * (cam.position.z - A0[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const sh = 0.62 + 0.28 * Math.max(0, nx * sun.x + ny * sun.y + nz * sun.z) + 0.1 * ny, vc = C && mat.vertexColors ? [C.getX(a), C.getY(a), C.getZ(a)] : [1, 1, 1], col = [0, 1, 2].map((i) => 255 * Math.min(1, base[i] * vc[i] * sh * 1.5) ** (1 / 2.2));
      const ip = 1 / p[2], iq = 1 / q[2], ir = 1 / r[2];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, w1 = ((q[0] - X) * (r[1] - Y) - (q[1] - Y) * (r[0] - X)) / ar, w2 = ((r[0] - X) * (p[1] - Y) - (r[1] - Y) * (p[0] - X)) / ar, w3 = 1 - w1 - w2; if (w1 < 0 || w2 < 0 || w3 < 0) continue; const z = 1 / (w1 * ip + w2 * iq + w3 * ir), k = y * W + x; if (z >= zb[k]) continue; zb[k] = z; const j = k * 4; px[j] = col[0]; px[j + 1] = col[1]; px[j + 2] = col[2]; }
    }
  };
  root.traverseVisible((o: any) => { if (!o.isMesh) return; const m = o.material;
    if (m?.map?.isCanvasTexture && o.renderOrder === 1 && o.geometry.type === "PlaneGeometry") { if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { const I = new THREE.Matrix4(); o.getMatrixAt(i, I); cards.push({ material: m, matrixWorld: I.premultiply(o.matrixWorld) }); } else cards.push(o); return; }
    if (m.colorWrite === false || m.isShaderMaterial || m.transparent || o.layers.mask === 16 || o.layers.mask === 8) return;
    if (o.isInstancedMesh) { const I = new THREE.Matrix4(), c = new THREE.Color(); for (let i = 0; i < o.count; i += o.name === "meadow" ? 3 : 1) { o.getMatrixAt(i, I); if (o.instanceColor) o.getColorAt(i, c); else c.set(1, 1, 1); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const WM = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, I); sph.copy(o.geometry.boundingSphere!).applyMatrix4(WM); if (!fr.intersectsSphere(sph)) continue; one(o.geometry, new THREE.Matrix4().multiplyMatrices(o.matrixWorld, I), m, c); } return; }
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere!).applyMatrix4(o.matrixWorld); if (!fr.intersectsSphere(sph)) return; one(o.geometry, o.matrixWorld, m); });
  const pics = new Map<any, any>(); for (const o of cards) { // the drawings: ray-cast every pixel onto the card, alpha-tested
    const im = o.material.map.image; { const c = new THREE.Vector3(0, 1.05, 0).applyMatrix4(o.matrixWorld); if (!fr.intersectsSphere(new THREE.Sphere(c, 1.4))) continue; } let d = pics.get(im); if (!d) pics.set(im, (d = im.getContext("2d").getImageData(0, 0, im.width, im.height).data)); const inv = new THREE.Matrix4().copy(o.matrixWorld).invert(), e = cam.position.clone().applyMatrix4(inv), SU = 0.00216, w0 = 600 * SU, h0 = 1000 * SU, yb = (975 - 1000) * SU, v = new THREE.Vector3(), fw = new THREE.Vector3(); cam.getWorldDirection(fw);
    let bx0 = W, bx1 = 0, by0 = H, by1 = 0; for (const [X, Y] of [[-0.65, -0.06], [0.65, -0.06], [-0.65, 2.11], [0.65, 2.11]]) { v.set(X, Y, 0).applyMatrix4(o.matrixWorld); const z = v.clone().sub(cam.position).dot(fw); if (z < 0.05) { bx0 = by0 = 0; bx1 = W; by1 = H; break; } v.project(cam); bx0 = Math.min(bx0, (v.x + 1) * W / 2); bx1 = Math.max(bx1, (v.x + 1) * W / 2); by0 = Math.min(by0, (1 - v.y) * H / 2); by1 = Math.max(by1, (1 - v.y) * H / 2); } bx0 = Math.max(0, Math.floor(bx0)); by0 = Math.max(0, Math.floor(by0)); bx1 = Math.min(W, Math.ceil(bx1)); by1 = Math.min(H, Math.ceil(by1));
    for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) { v.set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(cam).applyMatrix4(inv).sub(e); const t = -e.z / v.z; if (!(t > 0)) continue; const X = e.x + v.x * t, Y = e.y + v.y * t, uu = X / w0 + 0.5, vv = 1 - (Y - yb) / h0; if (uu < 0 || uu >= 1 || vv < 0 || vv >= 1) continue;
      const i = (Math.floor(vv * im.height) * im.width + Math.floor(uu * im.width)) * 4; if (d[i + 3] < 128) continue; const q = new THREE.Vector3(X, Y, 0).applyMatrix4(o.matrixWorld).sub(cam.position), z = q.dot(fw), k = y * W + x; if (z >= zb[k] || z < 0.03) continue; zb[k] = z; px[k * 4] = d[i]; px[k * 4 + 1] = d[i + 1]; px[k * 4 + 2] = d[i + 2]; } }
  depth = zb; return px;
};

/** a contact sheet: `cells` are pictures from shoot() with a label each */
export const sheet = (cells: { px: Uint8ClampedArray; label: string }[], cols = 8) => {
  const c = Math.min(cols, cells.length), s = createCanvas(W * c, (H + 22) * Math.ceil(cells.length / c)), g = s.getContext("2d"); g.fillStyle = "#111"; g.fillRect(0, 0, s.width, s.height);
  cells.forEach((k, i) => { const t = createCanvas(W, H), im = t.getContext("2d").createImageData(W, H), x = (i % c) * W, y = Math.floor(i / c) * (H + 22); im.data.set(k.px); t.getContext("2d").putImageData(im as any, 0, 0); g.drawImage(t, x, y + 22); g.fillStyle = "#fff"; g.font = "15px sans-serif"; g.fillText(k.label, x + 6, y + 16); });
  return s.toBuffer("image/png");
};
