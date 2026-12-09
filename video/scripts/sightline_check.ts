// Sight-line check, no rendering: builds a short's World with CPU canvases (scripts/canvas_shim.cjs), steps every
// camera setup and ray-casts from the lens to its look point against the set's geometry. Reports cameras inside a
// block or under the floor and subjects hidden behind walls, columns or props (railings in front of a gallery shot
// are expected), solid geometry within 1.5 m of the lens inside the frame (blurred blobs, a camera grazing a pillar), and
// how long the society's gate board is on screen (RETENTION.md 1a: <= 1 s). Written for the first Golmaal Dham short;
// change the imports for another short.
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/sightline_check.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/sightline.cjs && node -r ./scripts/canvas_shim.cjs out/sightline.cjs  (from video/)
import * as THREE from "three";
import { World } from "../src/videos/borrow/world";
import { camAt, SHOTS, SETUPS, setupIdx } from "../src/videos/borrow/story";
import { NOINK } from "../src/videos/borrow/ink";
import { GATE, YARD } from "../src/videos/borrow/layout";
import { TOTAL, layersAt } from "../src/videos/borrow/story";
const w = new World({} as never);
w.root.updateMatrixWorld(true);
const solids: THREE.Object3D[] = [];
w.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.layers.isEnabled(NOINK)) solids.push(m); });
const rc = new THREE.Raycaster();
type Row = { n: number; blocked: number; under: number; worst: number; hit?: string; cam?: string; near: number; nearAt?: string };
const res = new Map<string, Row>();
for (const s of SHOTS) {
  if (!SETUPS[s.id] || s.a > 100000) continue;
  for (let f = s.a; f < Math.min(s.b, s.a + 2000); f += 4) {
    const c = camAt(s.id, f), note = `S${s.id} ${SETUPS[s.id][setupIdx(s.id, f)].note}`;
    const p = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), d = lk.clone().sub(p), L = d.length();
    rc.set(p, d.normalize()); rc.far = L;
    const hits = rc.intersectObjects(solids, false).filter((h) => h.distance < L * 0.9 && h.distance > 0.02);
    const r = res.get(note) ?? { n: 0, blocked: 0, under: 0, worst: 1, near: 0 };
    r.n++; r.cam = c.pos.map((v) => v.toFixed(1)).join(",");
    if (hits.length) {
      r.blocked++; r.worst = Math.min(r.worst, hits[0].distance / L);
      const m = hits[0].object as THREE.Mesh, mc = (m.material as THREE.MeshLambertMaterial).color;
      r.hit ??= `#${mc?.getHexString?.() ?? "?"} at ${hits[0].point.toArray().map((v) => v.toFixed(1))}`;
    }
    if (p.y < 0.15) r.under++;
    // near-lens geometry: rays to the frame corners and edge midpoints (floors excluded)
    const cam = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.05, 100); cam.position.copy(p); cam.lookAt(lk); cam.updateMatrixWorld();
    for (const [sx, sy] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9], [0, -0.9], [0, 0.9], [-0.9, 0], [0.9, 0]]) {
      rc.setFromCamera(new THREE.Vector2(sx, sy), cam); rc.far = 1.5;
      const h = rc.intersectObjects(solids, false).find((x) => !x.face || Math.abs(x.face.normal.clone().transformDirection(x.object.matrixWorld).y) < 0.9);
      if (h) { r.near++; r.nearAt ??= `${h.distance.toFixed(2)} m at ${h.point.toArray().map((v) => v.toFixed(1))}`; break; }
    }
    res.set(note, r);
  }
}
let bad = 0;
for (const [k, v] of res) if (v.blocked || v.under || v.near) { bad++; console.log(`${k}: blocked ${v.blocked}/${v.n} (${(v.worst * 100) | 0}%: ${v.hit ?? "-"}), under floor ${v.under}, near-lens ${v.near} (${v.nearAt ?? "-"}), cam ${v.cam}`); }
// the gate board on screen: its centre inside the frame, in front of the lens and not hidden
let board = 0; const bc = new THREE.Vector3(0, GATE.boardY + 0.55, YARD.z1 + 0.15);
for (let f = 0; f < TOTAL; f++) {
  const l = layersAt(f).slice(-1)[0], c = camAt(l.id, f), cam = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.05, 500);
  cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld();
  const q = bc.clone().project(cam);
  if (q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) {
    const d = bc.clone().sub(cam.position), L2 = d.length(); rc.set(cam.position, d.normalize()); rc.far = L2 - 0.3;
    if (!rc.intersectObjects(solids, false).length) board++;
  }
}
console.log(`gate board on screen: ${board} frames (${(board / 30).toFixed(2)} s)`);
console.log(`${[...res.values()].reduce((a, v) => a + v.n, 0)} frames, ${res.size} setups, ${bad} with a hit`);
