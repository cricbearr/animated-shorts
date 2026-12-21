// Writes cuts.json (shot ranges + every camera cut) from video/src/videos/soupbars/story.ts, for make_audio.py.
// Usage: node shorts/soupbars/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/soupbars/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const shots = m.SHOTS.filter((s) => s.a < m.TOTAL).map((s) => [s.id, s.a, s.b]);
const cuts = shots.map((s) => s[1]).filter((f) => f > 0 && !(m.NO_CUT ?? []).includes(f));
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, snap: m.SNAP, crumble: m.CRUMBLE, throws: m.THROWS }));
console.log(shots.length, "shots,", cuts.length, "cuts");
