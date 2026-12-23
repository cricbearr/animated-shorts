// Headless check of the transition bench: runs every frame of both versions, measures the joins, and draws flat storyboards (scripts/storyboard.ts).
//   npx esbuild scripts/transbench_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/transbench_check.cjs
//   node -r ./scripts/canvas_shim.cjs out/transbench_check.cjs run | joins 0,40,.. | cuts 0,40,..   (from video/)
import * as THREE from "three";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { kitLoader, sheet, shoot } from "./storyboard";
import { CLIPS, LEN, WORDS } from "../src/videos/transbench/takes";
import { camOf, transWorld } from "../src/videos/transbench/world";
import { project } from "../src/shared/render/direct";
import { SUN } from "../src/videos/eggdrop/story";
mkdirSync("out", { recursive: true });
const make = async (cut: boolean) => { const w = await transWorld(cut, kitLoader(resolve(__dirname, "../public/eggdrop/kenney"))), scene = new THREE.Scene(); scene.add(w.root); return { w, scene }; };
const cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), N = CLIPS.length * LEN;
const main = async () => {
  const mode = process.argv[2] ?? "run";
  if (mode !== "run") { const { w, scene } = await make(mode === "cuts"), sun = new THREE.Vector3(...SUN).normalize(), cells = process.argv[3].split(",").map(Number).map((f) => { w.frame(f, cam, scene); const s = (f % 10000) / 30, word = WORDS.filter((x) => x[1] <= s && x[2] + 0.35 > s).pop(); return { px: shoot(w.root, cam, sun), label: `${f} ${word?.[0] ?? ""}` }; }); writeFileSync(`out/transbench_${mode}.png`, sheet(cells)); console.log("drew", cells.length); return; }
  for (const cut of [true, false]) { const { w, scene } = await make(cut); let err = 0, draws = 0, t = Date.now(); for (let f = 0; f < N; f++) try { w.frame(f, cam, scene); draws += w.moments!(f).length; } catch (e) { if (err++ < 2) console.log(f, e); } t = Date.now() - t; let meshes = 0, tris = 0; w.root.traverse((o: any) => { if (o.isMesh) { meshes++; const g = o.geometry; tris += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } }); console.log(cut ? "cuts" : "joins", "errors", err, "pictures drawn", draws, "for", N, "frames; ms per frame", (t / N).toFixed(1), "meshes", meshes, "triangles", Math.round(tris)); for (let k = 0; k < CLIPS.length; k++) console.log("  ", CLIPS[k].id, Array.from({ length: LEN }, (_, i) => w.moments!(k * LEN + i).length).reduce((a, b) => a + b, 0), "pictures"); }
  // how fast the picture moves, % of frame height per second, on the subject's plane
  for (let k = 0; k < CLIPS.length; k++) { const v: number[] = []; for (let f = 0; f < LEN - 1; f++) { const a = camOf(k, f, false, f >= CLIPS[k].seam && k !== 2 ? 1 : 0).cam, b = camOf(k, f + 0.5, false, f >= CLIPS[k].seam && k !== 2 ? 1 : 0).cam, d = Math.hypot(...[0, 1, 2].map((i) => a.focus[i] - a.pos[i])); let s = 0; for (const [x, y] of [[0, 0], [-0.8, 0.8], [0.8, 0.8], [-0.8, -0.8], [0.8, -0.8]]) { const g = Math.tan((a.fov * Math.PI) / 360) * d, r = new THREE.Vector3(...a.look).sub(new THREE.Vector3(...a.pos)).normalize(), rt = new THREE.Vector3().crossVectors(r, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(rt, r), p = new THREE.Vector3(...a.pos).addScaledVector(r, d).addScaledVector(rt, x * g * 9 / 16).addScaledVector(up, y * g), q = project(b, [p.x, p.y, p.z]); s += Math.hypot((q.x - x) * 9 / 16, q.y - y) / 2 / 5; } v.push(s * 2 * 30 * 100); }
    const fast = v.map((x, i) => (x >= 90 ? i : -1)).filter((i) => i >= 0); console.log(CLIPS[k].id.padEnd(8), "peak", Math.round(Math.max(...v)), "% of frame height per s; fast (over 90)", fast.length ? `${fast[0]}-${fast[fast.length - 1]} = ${((fast[fast.length - 1] - fast[0] + 1) / 30).toFixed(2)} s` : "never", "; still at the end", Math.round(v.slice(-12).reduce((a, b) => a + b, 0) / 12)); }
};
void main();
