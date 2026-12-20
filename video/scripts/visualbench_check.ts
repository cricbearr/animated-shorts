// Headless check of the VisualBench, no rendering (same method as wetphone_check.ts): paints every texture set with CPU
// canvases, builds both looks' worlds, runs the character drawing + lighting for every frame, and ray-casts from each
// camera to its subject: subject hidden behind solids, camera inside / too close to geometry. Also prints the scene
// budget (draw calls, triangles, instances, texture memory) that the render cost depends on.
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/visualbench_check.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/visualbench_check.cjs && node -r ./scripts/canvas_shim.cjs out/visualbench_check.cjs  (from video/)
import * as THREE from "three";
import { paintAll } from "../src/videos/visualbench/mats";
import { StageLight, PRESETS } from "../src/shared/render/lighting";
import { LegacyLight } from "../src/videos/visualbench/legacy";
import { paintedSets } from "../src/shared/render/material";
import { buildScene, animateScene } from "../src/videos/visualbench/scene";
import { Carpenter } from "../src/videos/visualbench/actor";
import { SHOTS, TOTAL, camAt, shotAt, SUBJECTS, FPS, SUN } from "../src/videos/visualbench/story";
import { NOINK } from "../src/videos/visualbench/old/ink";

const t0 = Date.now();
const T = paintAll();
console.log(`textures painted in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
let errs = 0;
for (const look of ["new", "old"] as const) {
  const root = new THREE.Group(), refs = buildScene(look, T); root.add(refs.root);
  const nl = look === "new" ? new StageLight(root, PRESETS.day, SUN, []) : null, ol = look === "old" ? new LegacyLight(root, SUN) : null, actor = new Carpenter(look, root), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.02, 1500);
  scene.add(root);
  const t1 = Date.now();
  for (let f = 0; f < TOTAL; f++) {
    try {
      const s = shotAt(f), c = camAt(s.id, f);
      cam.position.set(...c.pos); cam.lookAt(...c.look); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const sh = { c: [0, 1, 0] as [number, number, number], r: 8 };
      const cl = nl ? nl.apply(scene, cam, { place: s.place === "in" ? "out" : "out", shadow: sh }) : undefined; ol?.apply(scene, cam, sh);
      actor.update(f, cam, SUN, cl); animateScene(refs, f / FPS);
    } catch (e) { errs++; if (errs < 8) console.log(`${look} f${f}: ${(e as Error).stack?.split("\n").slice(0, 4).join(" | ")}`); }
  }
  // budget
  let meshes = 0, tris = 0, inst = 0;
  refs.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    meshes++;
    const g = m.geometry, n = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
    const k = (m as unknown as THREE.InstancedMesh).isInstancedMesh ? (m as unknown as THREE.InstancedMesh).count : 1;
    inst += k > 1 ? k : 0; tris += n * k;
  });
  console.log(`${look}: ${TOTAL} frames updated in ${((Date.now() - t1) / 1000).toFixed(1)} s; ${meshes} draw calls, ${(tris / 1e6).toFixed(2)} M triangles, ${inst} instances`);
  if (look === "new") {
    // sight lines (only solid world meshes on layer 0)
    root.updateMatrixWorld(true);
    const solids: THREE.Object3D[] = []; refs.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.layers.mask === 1 && !(o.name === "dirt")) solids.push(o); });
    const rc = new THREE.Raycaster();
    for (const sub of SUBJECTS) {
      const sh = SHOTS.find((s) => s.id === sub.shot)!;
      let blocked = 0, close = 99, n = 0, what = ""; const lv = [0, 0, 0];
      for (let f = sh.a; f < sh.b; f += 3) {
        const c = camAt(sh.id, f), box = typeof sub.box === "function" ? sub.box(f) : sub.box;
        const from = new THREE.Vector3(...c.pos);
        for (const [li, dy] of [-0.3, 0, 0.3].entries()) {
          const to = new THREE.Vector3(box.c[0], box.c[1] + dy * box.h, box.c[2]), d = to.clone().sub(from), L = d.length();
          rc.set(from, d.normalize()); rc.far = L - 0.25; rc.near = 0;
          const hit = rc.intersectObjects(solids, false)[0];
          if (hit) { blocked++; lv[li]++; what = hit.object.name; }
          n++;
        }
        rc.set(from, new THREE.Vector3(...c.look).sub(from).normalize()); rc.far = 0.6;
        const h2 = rc.intersectObjects(solids, false)[0]; if (h2) close = Math.min(close, h2.distance);
      }
      console.log(`  shot ${sub.shot}: subject sight lines blocked ${blocked}/${n} [low ${lv[0]}, mid ${lv[1]}, high ${lv[2]}]${what ? " (by " + what + ")" : ""}${close < 99 ? `, geometry ${close.toFixed(2)} m in front of the lens` : ""}`);
    }
  }
}
let texBytes = 0; const seen = new Set<unknown>();
for (const s of paintedSets()) for (const t of [s.map, s.normal, s.orm]) { if (seen.has(t.image)) continue; seen.add(t.image); texBytes += t.image.width * t.image.height * 4 * 1.33; }
console.log(`texture memory (painted sets incl. mips): ${(texBytes / 1048576).toFixed(0)} MB; errors: ${errs}`);
process.exit(errs ? 1 : 0);
void NOINK;
