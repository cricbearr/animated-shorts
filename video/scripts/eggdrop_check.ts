// Headless check of the eggdrop pilot: runs every frame, prints the shot plan and draws the flat storyboard (scripts/storyboard.ts).
//   npx esbuild scripts/eggdrop_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts \
//     --outfile=out/eggdrop_check.cjs && node -r ./scripts/canvas_shim.cjs out/eggdrop_check.cjs [frames | run]   (from video/)
import * as THREE from "three";
import { mkdirSync, writeFileSync } from "node:fs";
import { SB, shoot, sheet } from "./storyboard";
import { arriveOf, plan, shotAt, startOf } from "../src/shared/render/direct";
import { blockout } from "../src/videos/eggdrop/blockout";
import { SCENE, TOTAL, WORDS_EST } from "../src/videos/eggdrop/story";
mkdirSync("out", { recursive: true });
const w = blockout(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 800), sun = new THREE.Vector3(0.5, 0.75, 0.45).normalize(); scene.add(w.root); void SB;
if (process.argv[2] === "run") { let err = 0; for (let f = 0; f < TOTAL; f++) try { w.frame(f, cam, scene); } catch (e) { if (err++ < 3) console.log(f, String(e)); } const p = plan(SCENE); console.table(p.rows.map(({ why, ...r }) => r)); console.log(p.notes, "frames", TOTAL, "errors", err); process.exit(0); }
const auto = SCENE.shots.flatMap((s, i) => { const a = startOf(s), b = i + 1 < SCENE.shots.length ? startOf(SCENE.shots[i + 1]) : TOTAL, c = arriveOf(s); return [Math.round((Math.max(a, Math.min(c, b - 4)) + 2)), Math.round(b - 3)]; });
const want = process.argv[2] ? process.argv[2].split(",").map(Number) : auto, part = Number(process.env.PART ?? 0), per = Number(process.env.PER ?? 24), mine = want.slice(part * per, (part + 1) * per);
const cells = mine.map((f) => { w.frame(f, cam, scene); const word = WORDS_EST.filter((x) => x.f <= f).pop(); return { px: shoot(w.root, cam, sun), label: `${(f / 30).toFixed(1)}s ${shotAt(SCENE, f).id} "${word?.w ?? ""}"` }; });
writeFileSync(`out/eggdrop_${part}.png`, sheet(cells)); console.log("drew", mine.join(","));
