// Headless check for the cinematography bench (no WebGL, no rendering): runs every frame of both versions and draws a flat-shaded
// storyboard (real cameras, set geometry and character drawings, average material colours, no shadows, blur or post).
//   npx esbuild scripts/cinebench_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts \
//     --outfile=out/cinebench_check.cjs && node -r ./scripts/canvas_shim.cjs out/cinebench_check.cjs [frames]   (from video/)
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { soupWorld } from "../src/videos/soupbars/world";
import { directedWorld } from "../src/videos/cinebench/world";
import { A, B, PICTURES, SAMPLES } from "../src/videos/cinebench/takes";
import { pictureAt } from "../src/videos/cinebench/direct";
import { shotAt } from "../src/videos/soupbars/story";

const W = 270, H = 480;
const gl = new GLTFLoader(), dir = resolve(__dirname, "../public/soupbars/kenney");
gl.register(() => ({ name: "stubTextures", loadTexture: () => Promise.resolve(new THREE.Texture()) }) as any);
const load = (n: string) => new Promise<THREE.Object3D>((ok, no) => { const b = readFileSync(`${dir}/${n}.glb`); gl.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), dir + "/", (g) => ok(g.scene), no); });

const avg = new Map<any, number[]>();
const mean = (t: any): number[] => { if (!t) return [1, 1, 1]; let m = avg.get(t); if (m) return m; m = [1, 1, 1];
  try { const im = t.image; let d: any = im?.data; if (!d && im?.getContext) d = im.getContext("2d").getImageData(0, 0, im.width, im.height).data;
    if (d) { const s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4 * 97) { s[0] += (d[i] / 255) ** 2.2; s[1] += (d[i + 1] / 255) ** 2.2; s[2] += (d[i + 2] / 255) ** 2.2; n++; } m = s.map((x) => x / n); if (!(m[0] + m[1] + m[2] >= 0.03)) m = [0.42, 0.36, 0.28]; } } catch { /* keep white */ }
  avg.set(t, m); return m; };
const shoot = (root: THREE.Object3D, cam: THREE.PerspectiveCamera, sun: THREE.Vector3) => {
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
      if (nx * (cam.position.x - A0[0]) + ny * (cam.position.y - A0[1]) + nz * (cam.position.z - A0[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const sh = 0.62 + 0.28 * Math.max(0, nx * sun.x + ny * sun.y + nz * sun.z) + 0.1 * ny, vc = C && mat.vertexColors ? [C.getX(a), C.getY(a), C.getZ(a)] : [1, 1, 1], col = [0, 1, 2].map((i) => 255 * Math.min(1, base[i] * vc[i] * sh * 1.5) ** (1 / 2.2));
      const ip = 1 / p[2], iq = 1 / q[2], ir = 1 / r[2];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, w1 = ((q[0] - X) * (r[1] - Y) - (q[1] - Y) * (r[0] - X)) / ar, w2 = ((r[0] - X) * (p[1] - Y) - (r[1] - Y) * (p[0] - X)) / ar, w3 = 1 - w1 - w2; if (w1 < 0 || w2 < 0 || w3 < 0) continue; const z = 1 / (w1 * ip + w2 * iq + w3 * ir), k = y * W + x; if (z >= zb[k]) continue; zb[k] = z; const j = k * 4; px[j] = col[0]; px[j + 1] = col[1]; px[j + 2] = col[2]; }
    }
  };
  root.traverseVisible((o: any) => { if (!o.isMesh) return; const m = o.material;
    if (m?.map?.isCanvasTexture && o.renderOrder === 1 && o.geometry.type === "PlaneGeometry") { cards.push(o); return; }
    if (m.colorWrite === false || m.isShaderMaterial || m.transparent || o.layers.mask === 16 || o.layers.mask === 8) return;
    if (o.isInstancedMesh) { const I = new THREE.Matrix4(), c = new THREE.Color(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, I); if (o.instanceColor) o.getColorAt(i, c); else c.set(1, 1, 1); one(o.geometry, new THREE.Matrix4().multiplyMatrices(o.matrixWorld, I), m, c); } return; }
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere!).applyMatrix4(o.matrixWorld); if (!fr.intersectsSphere(sph)) return; one(o.geometry, o.matrixWorld, m); });
  for (const o of cards) { // the drawings: ray-cast every pixel onto the card, alpha-tested
    const im = o.material.map.image, d = im.getContext("2d").getImageData(0, 0, im.width, im.height).data, inv = new THREE.Matrix4().copy(o.matrixWorld).invert(), e = cam.position.clone().applyMatrix4(inv), SU = 0.00216, w0 = 600 * SU, h0 = 1000 * SU, yb = (975 - 1000) * SU, v = new THREE.Vector3(), fw = new THREE.Vector3(); cam.getWorldDirection(fw);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { v.set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(cam).applyMatrix4(inv).sub(e); const t = -e.z / v.z; if (!(t > 0)) continue; const X = e.x + v.x * t, Y = e.y + v.y * t, uu = X / w0 + 0.5, vv = 1 - (Y - yb) / h0; if (uu < 0 || uu >= 1 || vv < 0 || vv >= 1) continue;
      const i = (Math.floor(vv * im.height) * im.width + Math.floor(uu * im.width)) * 4; if (d[i + 3] < 128) continue; const q = new THREE.Vector3(X, Y, 0).applyMatrix4(o.matrixWorld).sub(cam.position), z = q.dot(fw), k = y * W + x; if (z >= zb[k] || z < 0.03) continue; zb[k] = z; px[k * 4] = d[i]; px[k * 4 + 1] = d[i + 1]; px[k * 4 + 2] = d[i + 2]; } }
  return px;
};
const main = async () => {
  mkdirSync("out", { recursive: true });
  const want = (process.argv[2] ?? "270,300,326,350,376,392,430,462,500,520,530,556,572,584,596,604").split(",").map(Number), sun = new THREE.Vector3(-1, 0.22, -0.3).normalize();
  for (const [name, make] of [["now", soupWorld], ["directed", directedWorld]] as const) {
    if (process.env.ONLY && process.env.ONLY !== name) continue;
    const w = await make(load), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.02, 1500); scene.add(w.root); let err = 0, near = 9;
    const cols = Math.min(8, want.length), sheet = createCanvas(W * cols, (H + 22) * Math.ceil(want.length / cols)), g = sheet.getContext("2d"); g.fillStyle = "#111"; g.fillRect(0, 0, sheet.width, sheet.height);
    for (let f = A; f < B; f++) { try { w.frame(f, cam, scene); } catch (e) { if (err++ < 3) console.log(name, f, String(e)); }
      const n = want.indexOf(f); if (n < 0) continue; const c = createCanvas(W, H), im = c.getContext("2d").createImageData(W, H); im.data.set(shoot(w.root, cam, sun)); c.getContext("2d").putImageData(im as any, 0, 0);
      const x = (n % cols) * W, y = Math.floor(n / cols) * (H + 22); g.drawImage(c, x, y + 22); g.fillStyle = "#fff"; g.font = "15px sans-serif"; g.fillText(`${(f / 30).toFixed(1)} s  f${f}  ${name === "now" ? "shot " + shotAt(f).id : pictureAt(PICTURES, f).id}`, x + 6, y + 16); }
    writeFileSync(`out/cinebench_${name}.png`, sheet.toBuffer("image/png")); console.log(name, "frames", B - A, "errors", err, name === "directed" ? `renders ${SAMPLES.length} moments` : "");
  }
};
main().catch((e) => { console.error(e); process.exit(1); });
