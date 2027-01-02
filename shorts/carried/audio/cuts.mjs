// Writes cuts.json (shot ranges, camera cuts, the moments of the acting) from video/src/videos/carried/story.ts, for make_audio.py.
// Usage: node shorts/carried/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/carried/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
/** frames between two steps of the four friends on the street: half a cycle of the walk */
const step = (0.6 * 1.07) / 2 / m.SPEED; let loop0 = m.TOTAL; while (loop0 - step > m.OUT + 16) loop0 -= step;
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, step, loop0, stop: m.STOP, go: m.GO, turn: m.TURN, night: m.NIGHT.a, dawn: m.DAWN, beda: m.BED.a, bedb: m.BED.b, puff: m.BED.puff, squash: m.BED.squash, dusk: m.DUSK, out: m.OUT, spin1a: m.SPIN1.a, spin1b: m.SPIN1.b, spin2a: m.SPIN2.a, offa: m.OFF.a, offb: m.OFF.b, jumpa: m.JUMP.a, jumpb: m.JUMP.b, feet: m.CHECK.feet, hair: m.CHECK.hair, ruler: m.CHECK.ruler, all: m.CHECK.all, point: m.POINT, hata: m.HATFLY.a, hatb: m.HATFLY.b, marcha: m.MARCH.a }));
console.log(shots.length, "shots,", cuts.length, "cuts, a step every", step.toFixed(2), "frames");
