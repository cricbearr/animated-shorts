// Sight-line check, no rendering: builds a short's World with CPU canvases (scripts/canvas_shim.cjs), steps every
// camera setup and ray-casts from the lens to its look point against the set's geometry. Reports cameras inside a
// block or under the floor and subjects hidden behind walls, columns or props (railings in front of a gallery shot
// are expected). Written for the first Golmaal Dham short; change the three imports for another short.
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/sightline_check.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/sightline.cjs && node -r ./scripts/canvas_shim.cjs out/sightline.cjs  (from video/)
import * as THREE from "three";
import { World } from "../src/videos/borrow/world";
import { camAt, SHOTS, SETUPS, setupIdx } from "../src/videos/borrow/story";
import { NOINK } from "../src/videos/borrow/ink";
const w = new World({} as never);
w.root.updateMatrixWorld(true);
const solids: THREE.Object3D[] = [];
w.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.layers.isEnabled(NOINK)) solids.push(m); });
const rc = new THREE.Raycaster();
type Row = { n: number; blocked: number; under: number; worst: number; hit?: string; cam?: string };
const res = new Map<string, Row>();
for (const s of SHOTS) {
  if (!SETUPS[s.id] || s.a > 100000) continue;
  for (let f = s.a; f < Math.min(s.b, s.a + 2000); f += 4) {
    const c = camAt(s.id, f), note = `S${s.id} ${SETUPS[s.id][setupIdx(s.id, f)].note}`;
    const p = new THREE.Vector3(...c.pos), lk = new THREE.Vector3(...c.look), d = lk.clone().sub(p), L = d.length();
    rc.set(p, d.normalize()); rc.far = L;
    const hits = rc.intersectObjects(solids, false).filter((h) => h.distance < L * 0.9 && h.distance > 0.02);
    const r = res.get(note) ?? { n: 0, blocked: 0, under: 0, worst: 1 };
    r.n++; r.cam = c.pos.map((v) => v.toFixed(1)).join(",");
    if (hits.length) {
      r.blocked++; r.worst = Math.min(r.worst, hits[0].distance / L);
      const m = hits[0].object as THREE.Mesh, mc = (m.material as THREE.MeshLambertMaterial).color;
      r.hit ??= `#${mc?.getHexString?.() ?? "?"} at ${hits[0].point.toArray().map((v) => v.toFixed(1))}`;
    }
    if (p.y < 0.15) r.under++;
    res.set(note, r);
  }
}
let bad = 0;
for (const [k, v] of res) if (v.blocked || v.under) { bad++; console.log(`${k}: blocked ${v.blocked}/${v.n} (first hit at ${(v.worst * 100) | 0}% of the way: ${v.hit ?? "-"}), under the floor ${v.under}, cam ${v.cam}`); }
console.log(`${[...res.values()].reduce((a, v) => a + v.n, 0)} frames, ${res.size} setups, ${bad} with a hit`);
