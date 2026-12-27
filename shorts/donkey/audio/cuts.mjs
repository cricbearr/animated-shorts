// Writes cuts.json (shot ranges, camera cuts, the moments of the acting) from video/src/videos/donkey/story.ts, for make_audio.py.
// Usage: node shorts/donkey/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/donkey/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
const w = m.WALK, r = (x) => ({ a: x.a, b: x.b });
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, walk: Object.fromEntries(Object.entries(w).map(([k, v]) => [k, r(v)])), yawn: m.YAWN, up: Array.from({ length: 10 }, (_, i) => m.UP(i)), run: { a: m.RUN.a, b: m.RUN.b }, spill: m.SPILL, flaps: m.FLAP, after: Object.fromEntries(Object.entries(m.AFTER).map(([k, v]) => [k, r(v)])), bag: m.BAG, spin: m.SPIN, give: m.GIVE, lids: m.LIDS, handsK: m.HANDS_K }));
console.log(shots.length, "shots,", cuts.length, "cuts");
