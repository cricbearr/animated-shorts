// Flat storyboard of "Why This Village Has 300 Graves" (a layout check, no rendering), and a run through every frame:
//   npx esbuild scripts/graves_board.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/graves_board.cjs && node -r ./scripts/canvas_shim.cjs out/graves_board.cjs [frames, comma separated | from:to runs through every frame]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { SB, kitLoader, sheet, shoot } from "./storyboard";
import { SCENE, TOTAL, pictureAt } from "../src/videos/graves/story";
import { arriveOf, startOf } from "../src/shared/render/direct";
import { gravesWorld } from "../src/videos/graves/world";
const NT = [0.55, 0.62, 0.9], TONE: Record<string, number[]> = { hands: [0.62, 0.56, 0.8], open: NT, grain: NT, knew: NT, around: NT, box: NT, offer: NT, sneak: [0.66, 0.56, 0.74], dig: [0.62, 0.55, 0.76] };
(async () => {
  const t0 = Date.now(), w = await gravesWorld(kitLoader("public/graves/kenney")), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root); console.log("built in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  const arg = process.argv[2], S = SCENE.shots, end = (i: number) => (i + 1 < S.length ? startOf(S[i + 1]) : SCENE.b);
  if (arg?.includes(":")) { const [A, Z] = arg.split(":").map(Number); let calls = 0, tris = 0; const t1 = Date.now(); for (let f = A; f < Math.min(Z, TOTAL); f++) { w.frame(f, cam, scene); if (f % 25 === 0) { let c = 0, n = 0; w.root.traverseVisible((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) { c++; const g = o.geometry; n += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } }); calls = Math.max(calls, c); tris = Math.max(tris, n); } } console.log("every frame builds:", arg, "in", ((Date.now() - t1) / 1000).toFixed(0), "s. most draw calls", calls, "triangles", (tris / 1e6).toFixed(2), "M"); return; }
  const list = arg ? arg.split(",").map(Number) : S.flatMap((s, i) => [0.12, 0.85].map((k) => Math.round(arriveOf(s) + (Math.max(arriveOf(s) + 2, end(i)) - arriveOf(s)) * k)));
  const cells = list.map((f) => { w.frame(f, cam, scene); const id = pictureAt(f), px = shoot(w.root, cam, new THREE.Vector3(-0.5, 0.7, 0.5).normalize()), T = TONE[id.split("~")[0]]; if (T) for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) px[i + k] *= T[k]; return { px, label: `${id} f${f} ${(f / 30).toFixed(1)}s` }; });
  writeFileSync("out/graves_board.png", sheet(cells, 8)); console.log("drew", cells.length, SB.W);
})();
