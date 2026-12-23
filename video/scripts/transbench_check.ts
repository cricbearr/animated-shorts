// Regression check of the four transition examples (videos/transbench): the moves in numbers, every frame headless, flat storyboards on request.
//   npx esbuild scripts/transbench_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/transbench_check.cjs
//   node -r ./scripts/canvas_shim.cjs out/transbench_check.cjs [0,40,..]   (from video/; frame numbers draw out/transbench.png)
import * as THREE from "three";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { kitLoader, sheet, shoot } from "./storyboard";
import { Cam, V3, camera, moments, plan, project, shutter, uncover } from "../src/shared/render/direct";
import { CLOCK_Y, SUN } from "../src/videos/eggdrop/story";
import { CUT, LEN, MAYOR_SIZE, NAMES, SCENES, STAND, THIEF_HEAD, WHEEL, WORDS, bakerAt3, camAt, cartX, mayorAt, minuteAt } from "../src/videos/transbench/takes";
import { transWorld } from "../src/videos/transbench/world";
mkdirSync("out", { recursive: true });
const N = NAMES.length * LEN, cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500); let bad = 0; const ok = (v: boolean, t: string) => { if (!v) bad++; console.log(v ? "ok  " : "FAIL", t); };
const dist = (a: V3, b: V3) => Math.hypot(...a.map((x, i) => x - b[i])), speed = (k: number, f: number) => { const a = camAt(k, f), b = camAt(k, f + 0.2), d = dist(a.focus, a.pos), q = project(b, a.focus); return Math.hypot((q.x * 9) / 16, q.y) / 2 / 0.2 + Math.abs(Math.log(dist(b.focus, b.pos) / d)) / 0.2; }; // frame heights a frame: turn + zoom
const main = async () => {
  const w = await transWorld(kitLoader(resolve(__dirname, "../public/eggdrop/kenney"))), scene = new THREE.Scene(); scene.add(w.root);
  if (process.argv[2]) { const sun = new THREE.Vector3(...SUN).normalize(), cells = process.argv[2].split(",").map(Number).map((f) => { w.frame(f, cam, scene); const s = f / 30, word = WORDS.filter((x) => x[1] <= s && x[2] + 0.35 > s).pop(); return { px: shoot(w.root, cam, sun), label: `${f} ${word?.[0] ?? ""}` }; }); writeFileSync("out/transbench.png", sheet(cells)); console.log("drew", cells.length); return; }
  let err = 0; for (let f = 0; f < N; f++) try { for (const m of w.shutter!(f)) w.frame(m.t, cam, scene); } catch (e) { if (err++ < 2) console.log(f, e); } ok(err === 0, `every frame of every moment runs (${N} frames)`);
  NAMES.forEach((n, k) => { const S = SCENES[n], p = plan(S); console.log(`     ${n}: ${Array.from({ length: LEN }, (_, f) => shutter(S, f).length).reduce((a, b) => a + b, 0) - LEN} extra pictures; notes: ${p.notes.join("; ") || "none"}`); });
  for (const k of [0, 1, 3]) { const v = SCENES[NAMES[k]].shots[1].join as { cut: number; via: { out: number; in: number } }, a = CUT - v.via.out, b = CUT + v.via.in, up = [speed(k, a + 1), speed(k, CUT - 3), speed(k, CUT - 1.3)], down = [speed(k, CUT + 0.1), speed(k, CUT + 3), speed(k, b - 1.3)];
    ok(up[0] < up[1] && up[1] < up[2] && down[0] > down[1] && down[1] > down[2], `${NAMES[k]}: speeds up to the join (${up.map((x) => x.toFixed(2)).join(" ")}) and settles after it (${down.map((x) => x.toFixed(2)).join(" ")})`); }
  ok([0, 1].every((k) => speed(k, LEN - 2) < 0.002), "through and whip end on a still, readable picture");
  { const u = uncover(SCENES.reveal, { by: mayorAt, half: MAYOR_SIZE.half, h: MAYOR_SIZE.h, spot: [THIEF_HEAD.at[0], 1.25, THIEF_HEAD.at[2]], spotHalf: THIEF_HEAD.half, a: 0, b: 119 }), u2 = uncover(SCENES.reveal, { by: bakerAt3, half: MAYOR_SIZE.half, h: 1.7, spot: [THIEF_HEAD.at[0], 1.25, THIEF_HEAD.at[2]], spotHalf: THIEF_HEAD.half, a: 0, b: 119 });
    ok(u.seconds >= 0.5 && u.seconds <= 0.7, `reveal: the mayor covers and uncovers the thief in ${u.seconds.toFixed(2)} s (frames ${u.from}-${u.to})`); ok(STAND >= u.hiddenFrom && STAND <= u.hiddenTo, `reveal: the thief stands up unseen (${STAND}, hidden ${u.hiddenFrom}-${u.hiddenTo})`); ok(Math.max(u.top, u2.top) < 0.97, `reveal: hat and heads stay inside the frame while they are in it (highest ${u.top.toFixed(2)} and ${u2.top.toFixed(2)} of 1)`);
    let first = 0; for (let f = 0; f < 60; f++) if (!first && Math.min(project(camAt(2, f), mayorAt(f)).x, 9) < -0.75) first = f; ok(!first, "reveal: the lens never overtakes the mayor"); }
  { const ring = (c: Cam, o: V3, r: number) => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, p = project(c, [o[0] + Math.sin(a) * r, o[1] + Math.cos(a) * r, o[2]]); return [p.x * 540, p.y * 960]; }), A = ring(camAt(3, CUT - 1e-3), [0, CLOCK_Y, 2.88], 1.95), B = ring(camAt(3, CUT), [cartX(CUT), WHEEL.y, WHEEL.z], WHEEL.r + WHEEL.tube), e = Math.max(...A.map((p, i) => Math.hypot(p[0] - B[i][0], p[1] - B[i][1])));
    ok(e < 1, `match: the dial and the wheel are the same circle to ${e.toFixed(2)} px (diameter ${Math.round(2 * A[3][0])} px of 1080)`); ok(Math.abs(minuteAt(CUT) - Math.PI / 3) < 1e-6, "match: the minute hand lies on a spoke at the join"); ok(moments(SCENES.match, CUT - 1).length > 1 && moments(SCENES.match, CUT - 2).length === 1 && moments(SCENES.match, CUT + 1).length === 1, "match: the mix lasts two frames"); }
  ok(NAMES.every((n) => camera(SCENES[n], 30).fov === 52), "one lens throughout"); process.exit(bad ? 1 : 0);
};
void main();
