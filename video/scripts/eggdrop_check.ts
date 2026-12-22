// Headless check of the eggdrop pilot: runs every frame, prints the shot plan and draws the flat storyboard (scripts/storyboard.ts).
//   npx esbuild scripts/eggdrop_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts \
//     --outfile=out/eggdrop_check.cjs && node -r ./scripts/canvas_shim.cjs out/eggdrop_check.cjs [frames | run]   (from video/)
import * as THREE from "three";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { kitLoader, shoot, sheet } from "./storyboard";
import { arriveOf, plan, shotAt, startOf } from "../src/shared/render/direct";
import { eggWorld } from "../src/videos/eggdrop/world";
import { SCENE, SUN, TOTAL, WORDS } from "../src/videos/eggdrop/story";
mkdirSync("out", { recursive: true });
const main = async () => {
  const w = await eggWorld(kitLoader(resolve(__dirname, "../public/eggdrop/kenney"))), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), sun = new THREE.Vector3(...SUN).normalize(); scene.add(w.root);
  if (process.argv[2] === "run") {
    let err = 0, calls = 0, tris = 0; const bad: string[] = [];
    for (let f = 0; f < TOTAL; f++) try { w.frame(f, cam, scene); w.root.traverseVisible((o: any) => { if (o.isMesh && (o.position.length() > 2000 || Number.isNaN(o.position.x + o.scale.x + o.quaternion.x))) bad.push(`${f} ${o.name || o.geometry.type}`); }); } catch (e) { if (err++ < 3) console.log(f, e); }
    w.root.traverse((o: any) => { if (o.isMesh) { calls++; const g = o.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.instanceMatrix.count : 1); } });
    const p = plan(SCENE); console.table(p.rows.map(({ why, ...r }) => r)); console.log(p.notes, "frames", TOTAL, "errors", err, "bad transforms", bad.slice(0, 5), "meshes", calls, "triangles", (tris / 1e6).toFixed(2), "M"); return;
  }
  const auto = SCENE.shots.flatMap((s, i) => { const a = startOf(s), b = i + 1 < SCENE.shots.length ? startOf(SCENE.shots[i + 1]) : TOTAL, c = arriveOf(s); return [Math.round(Math.max(a, Math.min(c, b - 4)) + 2), Math.round(b - 3)]; });
  const want = process.argv[2] ? process.argv[2].split(",").map(Number) : auto, part = Number(process.env.PART ?? 0), per = Number(process.env.PER ?? 24), mine = want.slice(part * per, (part + 1) * per);
  // the wind ribbons use a shader the flat storyboard can't draw: plain white here
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide }); w.root.traverse((o: any) => { if (o.isMesh && o.geometry.attributes.al) { o.material = white; o.layers.set(0); } });
  const cells = mine.map((f) => { w.frame(f, cam, scene); w.root.traverse((o: any) => { if (o.isMesh && o.frustumCulled === false) o.geometry.boundingSphere = null; }); const word = WORDS.filter((x) => x.f <= f).pop(); return { px: shoot(w.root, cam, sun), label: `${f} ${shotAt(SCENE, f).id} "${word?.w ?? ""}"` }; });
  writeFileSync(`out/eggdrop_${part}.png`, sheet(cells)); console.log("drew", mine.join(","));
};
void main();
