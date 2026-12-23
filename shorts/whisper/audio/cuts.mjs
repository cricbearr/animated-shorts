// Writes cuts.json (shot ranges, camera cuts, the moments of the acting) from video/src/videos/whisper/story.ts, for make_audio.py.
// Usage: node shorts/whisper/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/whisper/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, mayor: m.MAYOR_T, bird: m.BIRD_T, vine: m.VINE_T, tear: { grab: m.at(13, 9), rip: m.at(13, 12), let: m.at(13, 14) + 6 }, walk: m.WALK0, runs: m.RUNS }));
console.log(shots.length, "shots,", cuts.length, "cuts");
