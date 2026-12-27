// Headless world check for a short on the shared renderer (no WebGL, no rendering): builds the world, runs every
// frame's camera and character contact logic, prints the draw-call budget. Copy it per short and change the imports.
//   npx esbuild scripts/starter_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --outfile=out/starter_check.cjs && node -r ./scripts/canvas_shim.cjs out/starter_check.cjs   (from video/)
import * as THREE from "three";
import { paintAll } from "../src/videos/starter/mats";
import { buildScene } from "../src/videos/starter/scene";
import { TOTAL, shotAt, camAt, charPos, SUN } from "../src/videos/starter/story";
import { LitCard } from "../src/shared/actor/card";
import { bodyFront } from "../src/shared/actor/rig/toon";
const t0 = Date.now(), root = buildScene(paintAll()); console.log("built in", ((Date.now() - t0) / 1000).toFixed(1), "s");
let calls = 0, tris = 0, inst = 0; root.traverse((o: any) => { if (o.isMesh) { calls++; const g = o.geometry, n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; tris += n * (o.isInstancedMesh ? o.count : 1); if (o.isInstancedMesh) inst += o.count; } });
console.log("draw calls", calls, "triangles", (tris / 1e6).toFixed(2), "M", "instances", inst);
const card = new LitCard(root), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.02, 1500); let feet = 0;
for (let f = 0; f < TOTAL; f++) { const c = camAt(shotAt(f).id, f); cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld();
  card.draw((p) => bodyFront(p, { jacket: "#6a3f8f", pants: "#333", boots: "#533" }, { mode: "stand" })); card.place(charPos(f), cam, SUN); feet += (card as any).contact.feet.length; }
console.log("frames", TOTAL, "avg feet found", (feet / TOTAL).toFixed(2), "errors 0");
