// Curved-walk validation (headless, no rendering): runs CharacterWalkValidation frame by frame and measures, for every
// planted foot, how far the drawn ankle lands on screen from its planned foothold (pixels at 1080 x 1920), whether a
// planted foot moves on screen while it is planted (camera motion removed), and every change of pose.
//   npx esbuild scripts/walkval_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --alias:remotion=./scripts/remotion_stub.ts --outfile=out/walkval_check.cjs && node -r ./scripts/canvas_shim.cjs out/walkval_check.cjs
import * as THREE from "three";
import { benchWorld } from "../src/videos/actingbench/world";
import { SEGS_WALKVAL, TOTAL_WALKVAL } from "../src/videos/actingbench/story";
import { SU } from "../src/shared/actor/card";
type Rec = { kind: string; DROP: number; feet: { F: [number, number, number]; d: [number, number]; stance: boolean }[] };
const dbg: Rec[] = []; (globalThis as { __walkDbg?: unknown[] }).__walkDbg = dbg;
const w = benchWorld(SEGS_WALKVAL), scene = new THREE.Scene(); scene.add(w.root);
const cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.02, 1500);
const cards: THREE.Mesh[] = []; w.root.traverse((o: any) => { if (o.isMesh && o.material?.map?.isCanvasTexture && o.geometry?.type === "PlaneGeometry" && o.renderOrder === 1) cards.push(o); });
const px = (v: THREE.Vector3) => { const q = v.clone().project(cam); return [(q.x + 1) * 540, (1 - q.y) * 960]; };
let maxErr = 0, n = 0, switches: string[] = [], last = "", maxSlip = 0; const prevPlanted = new Map<string, [number, number]>();
for (let f = 0; f < TOTAL_WALKVAL; f++) {
  dbg.length = 0; w.frame(f, cam, scene);
  const r = dbg[0]; if (!r) continue;
  if (r.kind !== last) { switches.push(`${f}:${r.kind}`); last = r.kind; }
  const card = cards[0]; card.updateMatrixWorld();
  r.feet.forEach((ft, i) => {
    // the drawn ankle (design point d, drawing raised DROP on the card, ankle 10 units above the sole) back to the world
    const local = new THREE.Vector3((ft.d[0] - 300) * SU, (975 - (ft.d[1] - r.DROP)) * SU, 0), world = local.applyMatrix4(card.matrixWorld);
    const a = px(world), b = px(new THREE.Vector3(...ft.F)), e = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (ft.stance) {
      maxErr = Math.max(maxErr, e); n++;
      // slip: the same foothold seen from this frame's camera vs where its drawn ankle was, re-seen from this camera
      const key = `${f > 229 ? 1 : 0}:${ft.F.map((x) => x.toFixed(3)).join(",")}`, prev = prevPlanted.get(key);
      if (prev) maxSlip = Math.max(maxSlip, Math.hypot(a[0] - b[0] - prev[0], a[1] - b[1] - prev[1]));
      prevPlanted.set(key, [a[0] - b[0], a[1] - b[1]]);
    }
  });
}
console.log("planted-foot samples", n, "| max drawn-vs-planned offset", maxErr.toFixed(2), "px | max frame-to-frame slip", maxSlip.toFixed(2), "px");
console.log("pose changes:", switches.join(" "));
