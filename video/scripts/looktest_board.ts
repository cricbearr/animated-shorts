// Flat storyboard of the look test (a layout check, no rendering), and a run through every frame. From video/:
//   npx esbuild scripts/looktest_board.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/looktest_board.cjs && node -r ./scripts/canvas_shim.cjs out/looktest_board.cjs
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { sheet, shoot } from "./storyboard";
import { lookTestWorld, LOOKTEST_FRAMES } from "../src/videos/looktest/world";
const w = lookTestWorld(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root);
for (let f = 0; f < LOOKTEST_FRAMES; f++) w.frame(f, cam, scene);
let calls = 0, tris = 0; w.root.traverseVisible((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) { calls++; const g = o.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } });
const cells = [0, 60, 119, 121, 150, 179, 181, 239].map((f) => { w.frame(f, cam, scene); return { px: shoot(w.root, cam, new THREE.Vector3(-0.34, 0.5, -0.94).normalize()), label: `f${f}` }; });
writeFileSync("out/looktest_board.png", sheet(cells, 4)); console.log("every frame builds;", calls, "draw calls,", (tris / 1e6).toFixed(2), "M triangles");
