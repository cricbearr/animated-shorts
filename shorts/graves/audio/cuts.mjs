// Writes cuts.json (shot ranges, camera cuts, the moments of the acting) from video/src/videos/graves/story.ts, for make_audio.py.
// Usage: node shorts/graves/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/graves/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, ride: m.RIDE, hoofs: Array.from({ length: m.RIDE.b - m.RIDE.a }, (_, i) => m.RIDE.a + i).filter((f) => Math.floor(((60 - m.rideX(f)) / 1.62) * 4) !== Math.floor(((60 - m.rideX(f - 1)) / 1.62) * 4)), drone: m.DRONE, count: m.COUNT, sneak: m.SNEAK, strokes: m.STROKES, clonk: m.CLONK, lid: { grip: m.LID.grip, up: m.LID.up, open: m.LID.open }, spill: m.SPILL, turn: m.TURN, pour: m.POUR, sad: m.SAD, button: m.BUTTON, lights: m.LIGHTS }));
console.log(shots.length, "shots,", cuts.length, "cuts");
