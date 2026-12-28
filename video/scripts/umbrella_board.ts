// Flat storyboard of "Why He Cut a Hole in His Umbrella" (a layout check, no rendering), and a run through every frame:
//   npx esbuild scripts/umbrella_board.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/umbrella_board.cjs && node -r ./scripts/canvas_shim.cjs out/umbrella_board.cjs [frames, comma separated | from:to runs through every frame]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { SB, sheet, shoot } from "./storyboard";
import { SCENE, TOTAL, pictureAt } from "../src/videos/umbrella/story";
import { arriveOf, startOf } from "../src/shared/render/direct";
import { umbrellaWorld } from "../src/videos/umbrella/world";
const TONE: Record<string, number[]> = {};
(async () => {
  const t0 = Date.now(), w = await umbrellaWorld(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root); w.root.traverse((o: any) => { if (o.name === "gusts") { o.material.transparent = false; o.layers.set(0); } }); console.log("built in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  const arg = process.argv[2], S = SCENE.shots, end = (i: number) => (i + 1 < S.length ? startOf(S[i + 1]) : SCENE.b);
  if (arg?.includes(":")) { const [A, Z] = arg.split(":").map(Number); let calls = 0, tris = 0; const t1 = Date.now(); for (let f = A; f < Math.min(Z, TOTAL); f++) { w.frame(f, cam, scene); if (f % 25 === 0) { let c = 0, n = 0; w.root.traverseVisible((o: any) => { if (o.isMesh && o.geometry?.attributes?.position) { c++; const g = o.geometry; n += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } }); calls = Math.max(calls, c); tris = Math.max(tris, n); } } console.log("every frame builds:", arg, "in", ((Date.now() - t1) / 1000).toFixed(0), "s. most draw calls", calls, "triangles", (tris / 1e6).toFixed(2), "M"); return; }
  // "motion": ten flat frames a second, small and grey, for the movement measurement (no picture is kept): ... umbrella_board.cjs motion 0 300, then 300 600 ... (memory) -> out/umbrella_motion.rgb, 90 x 160 rgb24
  if (arg === "motion") { const parts: Buffer[] = []; for (let f = Number(process.argv[3] ?? 0); f < Math.min(TOTAL, Number(process.argv[4] ?? TOTAL)); f += 3) { w.frame(f, cam, scene); const px = shoot(w.root, cam, new THREE.Vector3(-0.5, 0.7, 0.5).normalize()), H = px.length / 4 / SB.W, o = Buffer.alloc(90 * 160 * 3); for (let y = 0; y < 160; y++) for (let x = 0; x < 90; x++) for (let k = 0; k < 3; k++) { let s = 0, n = 0; for (let b = Math.floor((y * H) / 160); b < Math.floor(((y + 1) * H) / 160); b++) for (let a = Math.floor((x * SB.W) / 90); a < Math.floor(((x + 1) * SB.W) / 90); a++) { s += px[(b * SB.W + a) * 4 + k]; n++; } o[(y * 90 + x) * 3 + k] = s / Math.max(1, n); } parts.push(o); } writeFileSync("out/umbrella_motion.rgb", Buffer.concat(parts), { flag: process.argv[3] && process.argv[3] !== "0" ? "a" : "w" }); console.log("frames", parts.length); return; }
  const list = arg ? arg.split(",").map(Number) : S.flatMap((s, i) => [0.12, 0.85].map((k) => Math.round(arriveOf(s) + (Math.max(arriveOf(s) + 2, end(i)) - arriveOf(s)) * k)));
  const cells = list.map((f) => { w.frame(f, cam, scene); const id = pictureAt(f), px = shoot(w.root, cam, new THREE.Vector3(-0.5, 0.7, 0.5).normalize()), T = TONE[id.split("~")[0]]; if (T) for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) px[i + k] *= T[k]; return { px, label: `${id} f${f} ${(f / 30).toFixed(1)}s` }; });
  writeFileSync(process.argv[3] ?? "out/umbrella_board.png", sheet(cells, 7)); console.log("drew", cells.length, SB.W);
})();
