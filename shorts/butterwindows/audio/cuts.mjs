// Writes cuts.json (shot ranges, camera cuts, the moments of the acting) from video/src/videos/butterwindows/story.ts, for make_audio.py.
// Usage: node shorts/butterwindows/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/butterwindows/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, wipe1: m.WIPE1, clink: m.CLINK, pound: m.POUND, capup: m.CAPUP, snows: m.SNOWS, walk: m.WALK, enter: m.ENTER, flip: m.FLIP, lid: m.LID, popkc: m.POPKC, upch: m.UPCH, dropch: m.DROPCH, fog: { left: m.FOG.left, right: m.FOG.right, round: m.FOG.round, side: [0, 1, 2, 3, 4].map(m.FOG.side) }, draw: m.DRAW, wipe2: m.WIPE2, macro: m.MACRO, turn: m.TURN, glint: m.GLINT, rise: m.RISE, burst: m.BURST, breath: m.BREATH, smile: m.SMILE, mist: m.MIST, grin: m.GRIN, shake: m.SHAKE, button: m.BUTTON, coin: m.COIN.up, cross: m.CROSS, throws: m.THROWS, slam: m.SLAM, snap: m.SNAP, march: m.MARCH, plant: m.PLANT, grab: m.GRAB, bite: m.BITE, doors: m.DOORS, keys: m.KEYS, offer: m.OFFER }));
console.log(shots.length, "shots,", cuts.length, "cuts");
