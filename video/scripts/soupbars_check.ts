// Headless world check for the soupbars short (no WebGL, no rendering): builds the world, runs every frame's camera,
// light, props and character logic, prints the draw-call budget and how often each card is on screen.
//   npx esbuild scripts/soupbars_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts \
//     --outfile=out/soupbars_check.cjs && node -r ./scripts/canvas_shim.cjs out/soupbars_check.cjs   (from video/)
import * as THREE from "three";
import { soupWorld } from "../src/videos/soupbars/world";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { TOTAL, shotAt } from "../src/videos/soupbars/story";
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
for (let f = 0; f < TOTAL; f++) {
  try { w.frame(f, cam, scene); } catch (e) { errors++; if (errors < 5) console.log("frame", f, "shot", shotAt(f).id, String(e)); }
  cards.forEach((c, i) => { if (c.visible) seen.set(i, (seen.get(i) ?? 0) + 1); });
}
console.log("frames", TOTAL, "cards", cards.length, "visible frames per card", [...seen.entries()].map(([i, n]) => `${i}:${n}`).join(" "), "errors", errors);
};
main().catch((e) => { console.error(e); process.exit(1); });
