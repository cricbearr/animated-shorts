// Headless check for the CharacterActingBench (no WebGL, no rendering): runs every frame's camera, light and acting
// logic, counts errors and NaN poses, and writes a pose sheet of the 2D character drawings (design sheet, like
// actor_sheet.ts) at the frames given, for checking limbs and contact points before the owner renders.
//   npx esbuild scripts/actingbench_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --alias:remotion=./scripts/remotion_stub.ts --outfile=out/actingbench_check.cjs && node -r ./scripts/canvas_shim.cjs out/actingbench_check.cjs [frames]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { createCanvas } from "@napi-rs/canvas";
import { benchWorld } from "../src/videos/actingbench/world";
import { TOTAL, segAt } from "../src/videos/actingbench/story";
const w = benchWorld(), scene = new THREE.Scene(); scene.add(w.root);
const cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.02, 1500);
const cards: THREE.Mesh[] = []; w.root.traverse((o: any) => { if (o.isMesh && o.material?.map?.isCanvasTexture && o.geometry?.type === "PlaneGeometry" && o.renderOrder === 1) cards.push(o); });
const want = (process.argv[2] ?? "").split(",").filter(Boolean).map(Number);
const cell = 200, rows = Math.max(1, Math.ceil((want.length * 1.3) / 8)), sheet = createCanvas(cell * 8, (cell * 5 / 3 + 20) * rows), g = sheet.getContext("2d");
g.fillStyle = "#cfd6cf"; g.fillRect(0, 0, sheet.width, sheet.height);
let errors = 0, nan = 0, slot = 0;
for (let f = 0; f < TOTAL; f++) {
  try { w.frame(f, cam, scene); } catch (e) { errors++; if (errors < 6) console.log("frame", f, segAt(f).id, String((e as Error).stack).split("\n").slice(0, 3).join(" | ")); }
  cards.forEach((c) => { const p = c.position; if (![p.x, p.y, p.z, c.scale.x, c.scale.y].every(Number.isFinite)) nan++; });
  const i = want.indexOf(f);
  if (i >= 0) cards.forEach((c, k) => {
    if (!c.visible) return;
    const n = slot++, x = (n % 8) * cell, y = Math.floor(n / 8) * (cell * 5 / 3 + 20), img = (c.material as any).map.image;
    g.drawImage(img, x, y + 20, cell, cell * 5 / 3);
    g.fillStyle = "#000"; g.font = "16px sans-serif"; g.fillText(`${f} ${segAt(f).id}${segAt(f).old ? " old" : ""}${k ? " J" : ""}`, x + 4, y + 16);
  });
}
console.log("frames", TOTAL, "cards", cards.length, "errors", errors, "non-finite placements", nan);
if (want.length) { writeFileSync("out/actingbench_sheet.png", sheet.toBuffer("image/png")); console.log("sheet out/actingbench_sheet.png"); }
