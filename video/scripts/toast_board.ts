// Flat storyboard of "He Eats Breakfast on a 10-Foot Table" (a layout check, no rendering), and a run through every frame:
//   npx esbuild scripts/toast_board.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/toast_board.cjs && node -r ./scripts/canvas_shim.cjs out/toast_board.cjs [frames, comma separated | from:to runs through every frame]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { SB, kitLoader, sheet, shoot } from "./storyboard";
import { SCENE, TOTAL, pictureAt } from "../src/videos/toast/story";
import { arriveOf, startOf } from "../src/shared/render/direct";
import { toastWorld } from "../src/videos/toast/world";
(async () => {
  const t0 = Date.now(), w = await toastWorld(kitLoader("public/toast/kenney")), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root); w.root.traverse((o: any) => { if (o.isMesh && o.material.opacity === 0.42) { o.material.transparent = false; o.layers.set(0); } }); console.log("built in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  const arg = process.argv[2], S = SCENE.shots, end = (i: number) => (i + 1 < S.length ? startOf(S[i + 1]) : SCENE.b);
  if (arg?.includes(":")) { const [A, Z] = arg.split(":").map(Number); let calls = 0, tris = 0; const t1 = Date.now(); for (let f = A; f < Math.min(Z, TOTAL); f++) { w.frame(f, cam, scene); if (f % 25 === 0) { let c = 0, n = 0; w.root.traverseVisible((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) { c++; const g = o.geometry; n += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } }); calls = Math.max(calls, c); tris = Math.max(tris, n); } } console.log("every frame builds:", arg, "in", ((Date.now() - t1) / 1000).toFixed(0), "s. most draw calls", calls, "triangles", (tris / 1e6).toFixed(2), "M"); return; }
  const list = arg ? arg.split(",").map(Number) : S.flatMap((s, i) => [0.12, 0.85].map((k) => Math.round(arriveOf(s) + (Math.max(arriveOf(s) + 2, end(i)) - arriveOf(s)) * k)));
  const cells = list.map((f) => { w.frame(f, cam, scene); const id = pictureAt(f), px = shoot(w.root, cam, new THREE.Vector3(-0.5, 0.7, 0.5).normalize()); return { px, label: `${id} f${f} ${(f / 30).toFixed(1)}s` }; });
  writeFileSync("out/toast_board.png", sheet(cells, 8)); console.log("drew", cells.length, SB.W);
})();
