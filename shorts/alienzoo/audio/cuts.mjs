// Writes cuts.json (shot ranges + every camera cut) from video/src/videos/alienzoo/story.ts, for make_audio.py.
// Usage: node shorts/alienzoo/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/alienzoo/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const shots = m.SHOTS.filter((s) => s.a < m.TOTAL).map((s) => [s.id, s.a, s.b]);
const cuts = [];
for (const s of m.SHOTS) if (s.a < m.TOTAL) m.SETUPS[s.id].forEach((k, i) => { const f = i === 0 ? s.a : k.f; if (f > 0 && f < s.b && !k.dur) cuts.push(f); });
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts: [...new Set(cuts)].sort((a, b) => a - b), K: Object.fromEntries(["LAND", "RELEASE", "SPRAY", "AIR0", "FLICK", "POUR", "RISE", "RAIN0", "RAIN1", "SEED", "GROW0", "KC0", "RAYS0", "CUT0", "CUT1", "BALLIN", "FIELD0", "HANG0", "CLICK", "SECOND0", "SECOND1", "ARGUE0", "SLAP", "DOME0", "DOME1", "PEEK0", "FINGER0", "FINGER1", "ROCK0"].map((k) => [k, m[k]])) }));
console.log(shots.length, "shots,", cuts.length, "cuts");
