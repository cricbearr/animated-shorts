// Headless world check for the soupbars short (no WebGL, no rendering): builds the world, runs every frame's camera,
// light, props and character logic, prints the draw-call budget and how often each card is on screen.
//   npx esbuild scripts/soupbars_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts \
//     --outfile=out/soupbars_check.cjs && node -r ./scripts/canvas_shim.cjs out/soupbars_check.cjs [frames]   (from video/)
// With a comma-separated frame list it also writes out/soupbars_layout.png: the character drawings placed through the real
// camera over a line drawing of the window, bars, rope and grille (a contact and framing diagram, not a render).
import * as THREE from "three";
import { soupWorld } from "../src/videos/soupbars/world";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { createCanvas } from "@napi-rs/canvas";
import { REACH } from "../src/videos/actingbench/rig/toon";
import { TOTAL, shotAt, WIN, CELL, DOOR, GRILLE_X, ROPE_BOT } from "../src/videos/soupbars/story";
const main = async () => {
// the town kit from disk (the render loads it with staticFile)
const gl = new GLTFLoader(), dir = resolve(__dirname, "../public/soupbars/kenney");
// no image decoding in Node: the colormap becomes a blank texture (the geometry and materials are what is checked)
gl.register(() => ({ name: "stubTextures", loadTexture: () => Promise.resolve(new THREE.Texture()) }) as any);
let kitN = 0;
const load = (n: string) => new Promise<THREE.Object3D>((ok, no) => { const b = readFileSync(`${dir}/${n}.glb`); gl.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), dir + "/", (g) => { kitN++; ok(g.scene); }, no); });
const t0 = Date.now(), w = await soupWorld(load); console.log("built in", ((Date.now() - t0) / 1000).toFixed(1), "s, kit pieces", kitN);
const scene = new THREE.Scene(); scene.add(w.root);
let calls = 0, tris = 0, inst = 0;
w.root.traverse((o: any) => { if (o.isMesh) { calls++; const g = o.geometry, n = g.index ? g.index.count / 3 : (g.attributes.position?.count ?? 0) / 3; tris += n * (o.isInstancedMesh ? o.count || 1 : 1); if (o.isInstancedMesh) inst += o.instanceMatrix.count; } });
console.log("meshes", calls, "triangles", (tris / 1e6).toFixed(2), "M", "instances", inst);
const cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.02, 1500);
const cards: THREE.Mesh[] = []; w.root.traverse((o: any) => { if (o.isMesh && o.material?.map?.isCanvasTexture && o.geometry?.type === "PlaneGeometry" && o.renderOrder === 1) cards.push(o); });
const seen = new Map<number, number>(); let errors = 0;
// every visible instanced mesh must have been placed: an untouched matrix is a unit-size copy at the world's origin
// (draft 9: 90 unplaced dust specks were a 2 m white ball in the cell)
const insts: THREE.InstancedMesh[] = []; w.root.traverse((o: any) => { if (o.isInstancedMesh) insts.push(o); }); const I0 = new THREE.Matrix4(), Mi = new THREE.Matrix4(); let unplaced = 0;
// ---- the layout sheet ----
const want = (process.argv[2] ?? "").split(",").filter(Boolean).map(Number), CW = 216, CH = 384, COLS = 8;
const sheet = createCanvas(CW * COLS, CH * Math.max(1, Math.ceil(want.length / COLS))), sg = sheet.getContext("2d");
const bars: THREE.Mesh[] = []; w.root.traverse((o: any) => { if (o.isMesh && o.geometry?.type === "CylinderGeometry" && Math.abs(o.position.x + 2.22) < 0.01 && Math.abs(o.position.y - 1.55) < 0.02) bars.push(o); });
const layout = (f: number, ox: number, oy: number) => {
  const g = sg as any, px = (x: number, y: number, z: number): [number, number, boolean] => { const v = new THREE.Vector3(x, y, z), d = v.clone().applyMatrix4(cam.matrixWorldInverse).z; v.project(cam); return [ox + (v.x + 1) * CW / 2, oy + (1 - v.y) * CH / 2, d < -0.03]; };
  const line = (pts: number[][], col: string, lw: number, close = false) => { const q = pts.map((p) => px(p[0], p[1], p[2])); if (q.some((r) => !r[2])) return; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); q.forEach((r, i) => (i ? g.lineTo(r[0], r[1]) : g.moveTo(r[0], r[1]))); if (close) g.closePath(); g.stroke(); };
  const hole = (x: number) => [[x, WIN.y0, WIN.z0], [x, WIN.y0, WIN.z1], [x, WIN.y1, WIN.z1], [x, WIN.y1, WIN.z0]];
  g.save(); g.beginPath(); g.rect(ox, oy, CW, CH); g.clip();
  const night = shotAt(f).id >= 12 && shotAt(f).id <= 14; g.fillStyle = night ? "#8fa3c4" : "#e6ddc8"; g.fillRect(ox, oy, CW, CH);
  const xo = CELL.x0 - CELL.t, out = cam.position.x < xo;
  line([[CELL.x0, 0, CELL.z0], [CELL.x0, 0, CELL.z1]], "#998", 1); line([[CELL.x1, 0, CELL.z0], [CELL.x1, 0, CELL.z1]], "#998", 1);
  line([[CELL.x1, 0, DOOR.z0], [CELL.x1, DOOR.h, DOOR.z0], [CELL.x1, DOOR.h, DOOR.z1], [CELL.x1, 0, DOOR.z1]], "#776", 1.5);
  line(hole(CELL.x0), "#665", 1.5, true); line(hole(xo), "#443", 1.5, true);
  type It = { d: number; draw: () => void }; const items: It[] = [], dist = (p: THREE.Vector3) => p.distanceTo(cam.position);
  bars.filter((b) => b.visible).forEach((b) => { b.updateMatrixWorld(); const a = b.geometry.attributes.position, pts: number[][] = [];
    for (let k = 0; k <= 12; k++) { const y = -0.57 + 1.14 * (k / 12); let best = -1, bd = 9, sx = 0, sz = 0, n = 0; for (let i = 0; i < a.count; i++) if (Math.abs(a.getY(i) - y) < 0.03) { sx += a.getX(i); sz += a.getZ(i); n++; bd = 0; best = i; } if (best < 0 || bd) continue; const v = new THREE.Vector3(sx / n, y, sz / n).applyMatrix4(b.matrixWorld); pts.push([v.x, v.y, v.z]); }
    items.push({ d: dist(b.getWorldPosition(new THREE.Vector3())), draw: () => line(pts, "#a4501c", 3) }); });
  if (f >= 1252 && f < 1705) items.push({ d: Math.hypot(cam.position.x + 2.6, cam.position.z + 1.45, cam.position.y - 0.5), draw: () => line([[-2.22, 1.3, -1.233], [-2.61, 0.99, -1.45], [ROPE_BOT[0], ROPE_BOT[1], ROPE_BOT[2]]], "#fff", 2.5) });
  if (!night) items.push({ d: Math.hypot(cam.position.x - GRILLE_X, cam.position.z + 1.4), draw: () => { if (f >= 1331 && f < 1784) return; for (let k = 0; k <= 6; k++) { const z = DOOR.z0 + (DOOR.z1 - DOOR.z0) * (k / 6); line([[GRILLE_X, 0, z], [GRILLE_X, DOOR.h, z]], "rgba(60,60,70,0.55)", 1.5); } } });
  // the cell wall with the doorway in it hides whoever is on the other side
  const door = (x: number) => [[x, 0, DOOR.z0], [x, 0, DOOR.z1], [x, DOOR.h, DOOR.z1], [x, DOOR.h, DOOR.z0]], w0 = CELL.x1, w1 = CELL.x1 + CELL.t;
  cards.forEach((c) => { let vis: THREE.Object3D | null = c; while (vis) { if (!vis.visible) return; vis = vis.parent; } c.updateMatrixWorld();
    const W = 600 * 0.00216, H = 1000 * 0.00216, y0 = (975 - 1000) * 0.00216, co = [[-W / 2, y0 + H], [W / 2, y0 + H], [-W / 2, y0]].map(([x, y]) => { const v = new THREE.Vector3(x, y, 0).applyMatrix4(c.matrixWorld); return px(v.x, v.y, v.z); });
    if (co.some((q) => !q[2])) return; const img = (c.material as any).map.image, iw = img.width, ih = img.height;
    items.push({ d: dist(c.position.clone().setY(cam.position.y)), draw: () => { g.save();
      if (out && c.position.x > xo) for (const x of [xo, CELL.x0]) if (c.position.x > x) { const q = hole(x).map((p) => px(p[0], p[1], p[2])); g.beginPath(); q.forEach((r, i) => (i ? g.lineTo(r[0], r[1]) : g.moveTo(r[0], r[1]))); g.closePath(); g.clip(); }
      const far = cam.position.x > w1 ? c.position.x < w0 : !out && cam.position.x < w0 && c.position.x > w1;
      if (far) for (const x of [w0, w1]) { const q = door(x).map((p) => px(p[0], p[1], p[2])); if (q.every((r) => r[2])) { g.beginPath(); q.forEach((r, i) => (i ? g.lineTo(r[0], r[1]) : g.moveTo(r[0], r[1]))); g.closePath(); g.clip(); } }
      g.transform((co[1][0] - co[0][0]) / iw, (co[1][1] - co[0][1]) / iw, (co[2][0] - co[0][0]) / ih, (co[2][1] - co[0][1]) / ih, co[0][0], co[0][1]); g.drawImage(img, 0, 0); g.restore(); } }); });
  items.sort((a, b) => b.d - a.d).forEach((i) => i.draw());
  g.fillStyle = "#000"; g.fillRect(ox, oy, 66, 17); g.fillStyle = "#ff0"; g.font = "13px sans-serif"; g.fillText(`${f} s${shotAt(f).id}`, ox + 3, oy + 13); g.strokeStyle = "#333"; g.lineWidth = 1; g.strokeRect(ox, oy, CW, CH); g.restore();
};
const arm = new Map<number, [number, number]>();
for (let f = 0; f < TOTAL; f++) {
  try { w.frame(f, cam, scene); } catch (e) { errors++; if (errors < 5) console.log("frame", f, "shot", shotAt(f).id, String(e)); }
  for (const m of insts) { let v: THREE.Object3D | null = m; while (v && v.visible) v = v.parent; if (v || !m.count) continue; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, Mi); if (Mi.equals(I0)) { unplaced++; if (unplaced < 4) console.log("unplaced instance: frame", f, "shot", shotAt(f).id, "of", m.count); break; } } }
  { const id = shotAt(f).id, a = arm.get(id) ?? [0, 0]; if (REACH.max > 0 || REACH.short > 0) arm.set(id, [Math.max(a[0], REACH.max), a[1] + (REACH.short ? 1 : 0)]); if (REACH.short && process.env.SHORTS) console.log("short reach", f); REACH.max = 0; REACH.short = 0; }
  { const n = want.indexOf(f); if (n >= 0) layout(f, (n % COLS) * CW, Math.floor(n / COLS) * CH); }
  cards.forEach((c, i) => { if (c.visible) seen.set(i, (seen.get(i) ?? 0) + 1); });
}
console.log("frames", TOTAL, "cards", cards.length, "visible frames per card", [...seen.entries()].map(([i, n]) => `${i}:${n}`).join(" "), "errors", errors, "unplaced instances", unplaced);
console.log("pinned hands, per shot: longest arm (x its length), frames where a hand misses its grip:", [...arm.entries()].map(([i, [m, n]]) => `s${i} ${m.toFixed(2)}/${n}`).join("  "));
if (want.length) { writeFileSync("out/soupbars_layout.png", sheet.toBuffer("image/png")); console.log("layout out/soupbars_layout.png"); }
};
main().catch((e) => { console.error(e); process.exit(1); });
