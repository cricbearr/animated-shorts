// Flat storyboard of "Why She Watered a Rock Every Night" (a layout check, no rendering), and a run through every frame:
//   npx esbuild scripts/boulder_board.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/boulder_board.cjs && node -r ./scripts/canvas_shim.cjs out/boulder_board.cjs [frames, comma separated | all]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { SB, kitLoader, sheet, shoot } from "./storyboard";
import { SCENE, TOTAL } from "../src/videos/boulder/story";
import { arriveOf, shotAt, startOf } from "../src/shared/render/direct";
import { boulderWorld } from "../src/videos/boulder/world";
const TONE: Record<string, number[]> = { hook: [0.95, 0.76, 0.78], size: [0.95, 0.76, 0.78], climb: [0.95, 0.76, 0.78], crack: [0.95, 0.76, 0.78], again: [0.95, 0.76, 0.78], loop: [0.95, 0.76, 0.78], march: [0.5, 0.58, 0.85], sign: [0.5, 0.58, 0.85], listen: [0.55, 0.62, 0.88], bang: [0.5, 0.58, 0.85], inside: [0.75, 0.8, 0.95] };
(async () => {
  const t0 = Date.now(), w = await boulderWorld(kitLoader("public/boulder/kenney")), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root); console.log("built in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  const arg = process.argv[2], S = SCENE.shots, end = (i: number) => (i + 1 < S.length ? startOf(S[i + 1]) : SCENE.b);
  if (arg === "all") { let calls = 0, tris = 0; const t1 = Date.now(); for (let f = 0; f < TOTAL; f++) { w.frame(f, cam, scene); if (f % 100 === 0) { let c = 0, n = 0; w.root.traverseVisible((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) { c++; const g = o.geometry; n += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } }); calls = Math.max(calls, c); tris = Math.max(tris, n); } } console.log("every frame builds:", TOTAL, "in", ((Date.now() - t1) / 1000).toFixed(0), "s. most draw calls", calls, "triangles", (tris / 1e6).toFixed(2), "M"); return; }
  const list = arg ? arg.split(",").map(Number) : S.flatMap((s, i) => [0.12, 0.85].map((k) => Math.round(arriveOf(s) + (Math.max(arriveOf(s) + 2, end(i)) - arriveOf(s)) * k)));
  const cells = list.map((f) => { w.frame(f, cam, scene); const id = shotAt(SCENE, f).id, px = shoot(w.root, cam, new THREE.Vector3(-0.5, 0.7, 0.5).normalize()), T = TONE[id]; if (T) for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) px[i + k] *= T[k]; return { px, label: `${id} f${f} ${(f / 30).toFixed(1)}s` }; });
  writeFileSync("out/boulder_board.png", sheet(cells, 8)); console.log("drew", cells.length, SB.W);
})();
