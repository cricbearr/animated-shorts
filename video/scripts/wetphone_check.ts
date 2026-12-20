// Headless check of the wetphone short, no rendering: builds the World with CPU canvases (scripts/canvas_shim.cjs),
// runs world.update() on every frame of the timeline (every cast drawing is painted into its canvas, so a crash in any
// drawing or set shows up here), and ray-casts from each camera to its look point: cameras inside geometry or under the
// floor, subjects hidden behind solids, and solid geometry within 1.5 m of the lens inside the frame.
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/wetphone_check.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/wetphone_check.cjs && node -r ./scripts/canvas_shim.cjs out/wetphone_check.cjs  (from video/)
import * as THREE from "three";
import { World } from "../src/videos/wetphone/world";
import { camAt, SHOTS, SETUPS, setupIdx, layersAt, TOTAL, placeOf } from "../src/videos/wetphone/story";
import { NOINK } from "../src/videos/wetphone/ink";

const w = new World({} as never);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.05, 1500);
let errs = 0, frames = 0;
const step = Number(process.argv[2] ?? 1);
const t0 = Date.now();
for (let f = 0; f < TOTAL; f += step) {
  for (const l of layersAt(f)) {
    try { w.update(l.id, f, cam, scene); frames++; } catch (e) { errs++; if (errs < 8) console.log(`f${f} shot ${l.id}: ${(e as Error).stack?.split("\n").slice(0, 4).join(" | ")}`); }
  }
}
console.log(`update(): ${frames} frames, ${errs} errors, ${((Date.now() - t0) / 1000).toFixed(1)} s`);

w.root.updateMatrixWorld(true);
const rc = new THREE.Raycaster();
type Row = { n: number; blocked: number; under: number; worst: number; hit?: string; cam?: string; near: number; nearAt?: string };
const res = new Map<string, Row>();
for (const s of SHOTS) {
  if (!SETUPS[s.id] || s.a > 100000) continue;
  // only this place's set is solid for this shot
  const solids: THREE.Object3D[] = [];
  w.update(s.id, s.a, cam, scene); w.root.updateMatrixWorld(true);
  w.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.layers.isEnabled(NOINK) && m.visible) { let v = true, p: THREE.Object3D | null = m; while (p) { if (!p.visible) v = false; p = p.parent; } if (v && !(m.material as THREE.Material & { transparent?: boolean }).transparent) solids.push(m); } });
  for (let f = s.a; f < s.b; f += 3) {
    const c = camAt(s.id, f), note = `S${s.id} ${placeOf(s.id)} ${SETUPS[s.id][setupIdx(s.id, f)].note}`;
    const p = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), d = lk.clone().sub(p), L = d.length();
    rc.set(p, d.normalize()); rc.far = L;
    const hits = rc.intersectObjects(solids, false).filter((h) => h.distance < L * 0.85 && h.distance > 0.02);
    const r = res.get(note) ?? { n: 0, blocked: 0, under: 0, worst: 1, near: 0 };
    r.n++; r.cam = c.pos.map((v) => v.toFixed(2)).join(",");
    if (hits.length) {
      r.blocked++; r.worst = Math.min(r.worst, hits[0].distance / L);
      const m = hits[0].object as THREE.Mesh, mat = m.material as THREE.MeshLambertMaterial;
      r.hit ??= `${mat.name || "#" + (mat.color?.getHexString?.() ?? "?")} at ${hits[0].point.toArray().map((v) => v.toFixed(2))}`;
    }
    if (p.y < 0.12) r.under++;
    const pc = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.05, 100); pc.position.copy(p); pc.lookAt(lk); pc.updateMatrixWorld();
    for (const [sx, sy] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9], [0, -0.9], [0, 0.9], [-0.9, 0], [0.9, 0]]) {
      rc.setFromCamera(new THREE.Vector2(sx, sy), pc); rc.far = 1.2;
      const h = rc.intersectObjects(solids, false).find((x) => !x.face || Math.abs(x.face.normal.clone().transformDirection(x.object.matrixWorld).y) < 0.9);
      if (h) { r.near++; r.nearAt ??= `${h.distance.toFixed(2)} m ${(h.object as THREE.Mesh).material && ((h.object as THREE.Mesh).material as THREE.Material).name} at ${h.point.toArray().map((v) => v.toFixed(2))}`; break; }
    }
    res.set(note, r);
  }
}
let bad = 0;
for (const [k, v] of res) if (v.blocked || v.under || v.near) { bad++; console.log(`${k}: blocked ${v.blocked}/${v.n} (${(v.worst * 100) | 0}%: ${v.hit ?? "-"}), under ${v.under}, near-lens ${v.near} (${v.nearAt ?? "-"}), cam ${v.cam}`); }
console.log(`${res.size} setups, ${bad} flagged`);
