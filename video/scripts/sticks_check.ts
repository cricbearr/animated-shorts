// Headless check of the sticks short, no rendering: builds the World with CPU canvases (scripts/canvas_shim.cjs),
// poses every frame of the video (and the cover) through World.update, which draws every character / effect card
// into its canvas, and ray-casts each camera setup to its look point (cameras inside geometry or under the floor,
// subjects hidden behind walls / pillars, solid geometry within 1.5 m of the lens inside the frame).
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/sticks_check.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/sticks_check.cjs && node -r ./scripts/canvas_shim.cjs out/sticks_check.cjs  (from video/)
import * as THREE from "three";
import { World } from "../src/videos/sticks/world";
import { camAt, SHOTS, SETUPS, setupIdx, TOTAL, layersAt, COVER_F } from "../src/videos/sticks/story";
import { NOINK } from "../src/videos/sticks/ink";
const w = new World({} as never);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 1500);
let errs = 0, posed = 0;
const t0 = Date.now();
for (let f = 0; f < TOTAL; f++) for (const l of layersAt(f)) {
  try { w.update(l.id, f, cam, scene); posed++; } catch (e) { if (errs++ < 8) console.log(`frame ${f} shot ${l.id}:`, (e as Error).stack?.split("\n").slice(0, 3).join(" | ")); }
}
try { w.update(4, COVER_F, cam, scene); posed++; } catch (e) { errs++; console.log("cover:", (e as Error).message); }
console.log(`posed ${posed} layer-frames in ${((Date.now() - t0) / 1000).toFixed(1)} s, ${errs} errors`);
// sight lines
w.root.updateMatrixWorld(true);
const solids: THREE.Object3D[] = [];
w.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.visible && !m.layers.isEnabled(NOINK) && !(m.material as THREE.Material).transparent) solids.push(m); });
const rc = new THREE.Raycaster();
type Row = { n: number; blocked: number; under: number; worst: number; hit?: string; cam?: string; near: number; nearAt?: string };
const res = new Map<string, Row>();
for (const s of SHOTS) {
  if (s.a > TOTAL) continue;
  for (let f = s.a; f < s.b; f += 3) {
    const c = camAt(s.id, f), note = `S${s.id} ${SETUPS[s.id][setupIdx(s.id, f)].note}`;
    const p = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), d = lk.clone().sub(p), L = d.length();
    rc.set(p, d.normalize()); rc.far = L;
    const hits = rc.intersectObjects(solids, false).filter((h) => h.distance < L * 0.9 && h.distance > 0.02);
    const r = res.get(note) ?? { n: 0, blocked: 0, under: 0, worst: 1, near: 0 };
    r.n++; r.cam = c.pos.map((v) => v.toFixed(2)).join(",");
    if (hits.length) {
      r.blocked++; r.worst = Math.min(r.worst, hits[0].distance / L);
      const m = hits[0].object as THREE.Mesh, mc = (m.material as THREE.MeshLambertMaterial).color;
      r.hit ??= `#${mc?.getHexString?.() ?? "?"} at ${hits[0].point.toArray().map((v) => v.toFixed(2))}`;
    }
    if (p.y < 0.15) r.under++;
    const cm = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.05, 100); cm.position.copy(p); cm.lookAt(lk); cm.updateMatrixWorld();
    for (const [sx, sy] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9], [0, -0.9], [0, 0.9], [-0.9, 0], [0.9, 0]]) {
      rc.setFromCamera(new THREE.Vector2(sx, sy), cm); rc.far = 1.0;
      const h = rc.intersectObjects(solids, false).find((x) => !x.face || Math.abs(x.face.normal.clone().transformDirection(x.object.matrixWorld).y) < 0.9);
      if (h) { r.near++; r.nearAt ??= `${h.distance.toFixed(2)} m at ${h.point.toArray().map((v) => v.toFixed(2))} (${sx},${sy})`; break; }
    }
    res.set(note, r);
  }
}
let bad = 0;
for (const [k, v] of res) if (v.blocked || v.under || v.near) { bad++; console.log(`${k}: blocked ${v.blocked}/${v.n} (${(v.worst * 100) | 0}%: ${v.hit ?? "-"}), under ${v.under}, near-lens ${v.near} (${v.nearAt ?? "-"}), cam ${v.cam}`); }
console.log(`${[...res.values()].reduce((a, v) => a + v.n, 0)} frames, ${res.size} setups, ${bad} with a hit`);
