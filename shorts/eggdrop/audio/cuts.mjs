// Writes cuts.json (shot ranges + every camera cut) from video/src/videos/eggdrop/story.ts, for make_audio.py.
// Usage: node shorts/eggdrop/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/eggdrop/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
// the swing's far points, so the gusts and the see-saw music land on them
const far = []; for (let f = m.SHEET.f0 + 40; f < m.SHEET.f1; f++) { const a = Math.abs(m.sheetAt(f - 1).swing), b = Math.abs(m.sheetAt(f).swing), c = Math.abs(m.sheetAt(f + 1).swing); if (b >= a && b > c && b > 0.1) far.push([f, m.sheetAt(f).swing]); }
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, far, pillow: m.PILLOW, wings: m.WINGS, sheet: m.SHEET, little: m.LITTLE }));
console.log(shots.length, "shots,", cuts.length, "cuts, swings", far.map((x) => x[0]).join(","));
