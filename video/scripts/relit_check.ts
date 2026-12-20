// Headless check of WetphoneRelit (no rendering): builds the published wetphone World with CPU canvases, runs its
// update() and the shared relight adapter on every frame, and reports how many materials were converted to the
// stylized renderer and whether anything threw. The published WetphoneShort is not involved.
//   npx esbuild scripts/relit_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --outfile=out/relit_check.cjs && node -r ./scripts/canvas_shim.cjs out/relit_check.cjs   (from video/)
import * as THREE from "three";
import { World } from "../src/videos/wetphone/world";
import { layersAt, TOTAL } from "../src/videos/wetphone/story";
import { relight, relitCardErrors } from "../src/shared/render/relight";

const w = new World({} as never), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.05, 1500);
let errs = 0, cardErr = 0;
for (let f = 0; f < TOTAL; f++) for (const l of layersAt(f)) {
  try { w.update(l.id, f, cam, scene); relight(w.root); cardErr += relitCardErrors(w.root); } catch (e) { if (++errs < 6) console.log(`f${f}: ${(e as Error).stack?.split("\n").slice(0, 3).join(" | ")}`); }
}
const kinds = new Map<string, number>();
w.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (!m || Array.isArray(m)) return; const k = m.type + (m.customProgramCacheKey?.().startsWith("cardLit") ? " (lit card)" : ""); kinds.set(k, (kinds.get(k) ?? 0) + 1); });
console.log(`frames ${TOTAL}, errors ${errs}, card picture mismatches ${cardErr}`); for (const [k, n] of kinds) console.log(`  ${k}: ${n}`);
process.exit(errs || cardErr ? 1 : 0);
