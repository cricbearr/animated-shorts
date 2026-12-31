// Writes cuts.json (shot ranges, camera cuts, the moments of the acting) from video/src/videos/dolphins/story.ts, for make_audio.py.
// Usage: node shorts/dolphins/audio/cuts.mjs   (after `cd video && npm ci`)
import { build } from "../../../video/node_modules/esbuild/lib/main.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), "cuts-")), "story.mjs");
await build({ entryPoints: [resolve(here, "../../../video/src/videos/dolphins/story.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const m = await import(pathToFileURL(out).href);
const st = (s) => (!s.join ? 0 : "cut" in s.join ? s.join.cut : s.join.f);
const shots = m.SCENE.shots.map((s, i, l) => [s.id, st(s), i + 1 < l.length ? st(l[i + 1]) : m.TOTAL]);
const cuts = m.SCENE.shots.filter((s) => s.join && "cut" in s.join).map(st);
writeFileSync(join(here, "cuts.json"), JSON.stringify({ shots, cuts, ...Object.fromEntries(["SHOUT", "HITS_CLIFF", "ECHO", "RUIN", "BURST_UP", "POPUP", "YANK", "KNOT", "HATTED", "RISE", "GIVE", "GIVEN", "GULP", "BURP", "DANCE", "WORSE1", "WORSE2", "TENS", "LEAPS", "TICK", "ALARM", "GRAB", "GO", "CLIFF_L", "CLIFF_R", "CLICK", "HEARD", "SWERVE", "HARBOUR", "MOOR", "HOP", "LANDED", "UPAGAIN", "FIX", "SASH", "SPEECH", "PLUNGE", "DIP", "SUNK", "AIR", "BACK", "INBOAT"].map((k) => [k, m[k]])) }));
console.log(shots.length, "shots,", cuts.length, "cuts");
