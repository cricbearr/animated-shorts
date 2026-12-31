// Writes cuts.json (shot ranges, camera cuts, the moments of the acting) from video/src/videos/moneypot/story.ts, for make_audio.py.
// Usage: node shorts/moneypot/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/moneypot/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, shut: m.SHUT, dip: m.DIP, carry: m.CARRY, cold: m.COLD, grab: m.GRAB, go: m.GO, fetch: m.FETCH, yank: m.YANK, plunge: m.PLUNGE, come: m.COME, peek: m.PEEK, run: m.RUN, pull: m.PULL, blow: m.BLOW, saw: m.SAW, teeth: Array.from({ length: 11 }, (_, i) => m.TOOTH(i + 1)), snap: m.SNAP, throw: m.THROW, land: m.LAND, back: m.BACK, drop: m.DROP, rattle: m.RATTLE, lift: m.LIFT, jump: m.JUMP, carrot: m.CARROT, pop: m.POP, shove: m.SHOVE, slide: m.SLIDE, tug: m.TUG2, lid: m.LID, home: m.HOME, knock: m.KNOCK, ask: m.ASK }));
console.log(shots.length, "shots,", cuts.length, "cuts");
