// Flat storyboard of "Why 200 Prisoners Walked Like Penguins" (a layout check, no rendering), and a run through every frame:
//   npx esbuild scripts/penguins_board.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/penguins_board.cjs && node -r ./scripts/canvas_shim.cjs out/penguins_board.cjs [frames, comma separated | from:to runs through every frame]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { SB, kitLoader, sheet, shoot } from "./storyboard";
import { SCENE, TOTAL, pictureAt } from "../src/videos/penguins/story";
import { arriveOf, startOf } from "../src/shared/render/direct";
import { penguinsWorld } from "../src/videos/penguins/world";
const G = [1.08, 0.95, 0.78], C = [0.85, 0.74, 0.6], TONE: Record<string, number[]> = { jailed: C, rip: C, nowhere: C, fade: C, crawl: [0.75, 0.6, 0.45], out: G, legs: G, hats: G, rain: [0.8, 0.86, 0.95] };
(async () => {
  const t0 = Date.now(), w = await penguinsWorld(kitLoader("public/penguins/kenney")), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root); console.log("built in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  const arg = process.argv[2], S = SCENE.shots, end = (i: number) => (i + 1 < S.length ? startOf(S[i + 1]) : SCENE.b);
  if (arg?.includes(":")) { const [A, Z] = arg.split(":").map(Number); let calls = 0, tris = 0; const t1 = Date.now(); for (let f = A; f < Math.min(Z, TOTAL); f++) { w.frame(f, cam, scene); if (f % 25 === 0) { let c = 0, n = 0; w.root.traverseVisible((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) { c++; const g = o.geometry; n += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } }); calls = Math.max(calls, c); tris = Math.max(tris, n); } } console.log("every frame builds:", arg, "in", ((Date.now() - t1) / 1000).toFixed(0), "s. most draw calls", calls, "triangles", (tris / 1e6).toFixed(2), "M"); return; }
  const list = arg ? arg.split(",").map(Number) : S.flatMap((s, i) => [0.12, 0.85].map((k) => Math.round(arriveOf(s) + (Math.max(arriveOf(s) + 2, end(i)) - arriveOf(s)) * k)));
  const cells = list.map((f) => { w.frame(f, cam, scene); const id = pictureAt(f), px = shoot(w.root, cam, new THREE.Vector3(-0.5, 0.7, 0.5).normalize()), T = TONE[id.split("~")[0]]; if (id === "snow") for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) px[i + k] = px[i + k] * 0.75 + 60; if (T) for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) px[i + k] *= T[k]; return { px, label: `${id} f${f} ${(f / 30).toFixed(1)}s` }; });
  writeFileSync("out/penguins_board.png", sheet(cells, 8)); console.log("drew", cells.length, SB.W);
})();
