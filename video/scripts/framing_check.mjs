#!/usr/bin/env node
// Framing gate (RETENTION.md §4a), runs in Node from the camera math alone -- no rendering.
//
//   node video/scripts/framing_check.mjs <name> [--step 3]
//
// Needs `export const SUBJECTS: Subject[]` in video/src/videos/<name>/story.ts (see the bridge template), one entry
// per camera setup: the box of what that setup is ABOUT (whole body for MS/wide; head + shoulders for a CU).
// For every listed frame range it samples camAt(shot, f) and reports:
//   FAIL  the subject box crosses a frame edge (cut off), or is behind the lens
//   WARN  the box reaches the outer 10 % of the width (or 5 % of the height)
// Also lists CAMS keys that have no SUBJECTS entry, and lenses narrower than 21 deg across.
// Exit code 1 on any FAIL. Fix by widening the lens (LENS in src/shared/framing.ts), pulling back with fitShot(),
// or declaring a smaller subject (a CU is about a face, not the whole animal).
import { build } from "esbuild";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const name = process.argv[2];
if (!name) { console.error("usage: node video/scripts/framing_check.mjs <name> [--step 3]"); process.exit(2); }
const si = process.argv.indexOf("--step");
const step = si > 0 ? Number(process.argv[si + 1]) : 3;

const entry = resolve(here, "..", "src", "videos", name, "story.ts");
const out = join(mkdtempSync(join(tmpdir(), "framing-")), "story.mjs");
const fr = resolve(here, "..", "src", "shared", "framing.ts");
const shim = join(dirname(out), "entry.ts");
const { writeFileSync } = await import("node:fs");
writeFileSync(shim, `export * from ${JSON.stringify(entry)};\nexport { judge, hfov } from ${JSON.stringify(fr)};\n`);
await build({ entryPoints: [shim], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error",
  loader: { ".png": "empty", ".jpg": "empty", ".glb": "empty" } });
const m = await import(pathToFileURL(out).href);

if (!m.camAt || !m.SHOTS) { console.error("story.ts must export camAt and SHOTS"); process.exit(2); }
const subjects = m.SUBJECTS ?? [];
if (!subjects.length) { console.error(`no SUBJECTS exported from ${name}/story.ts: declare one box per camera setup (see bridge/story.ts)`); process.exit(2); }

let fails = 0, warns = 0, narrow = new Set();
const covered = new Map();
for (const s of subjects) {
  const shot = m.SHOTS.find((x) => x.id === s.shot);
  if (!shot) { console.log(`?? SUBJECTS entry for unknown shot ${s.shot}`); continue; }
  const a = s.a ?? shot.a, b = s.b ?? shot.b;
  let worst = null;
  for (let f = a; f < b; f += step) {
    const cam = m.camAt(s.shot, f);
    const box = typeof s.box === "function" ? s.box(f) : s.box;
    const j = m.judge(cam, box);
    if (m.hfov(cam.fov) < 21) narrow.add(`shot ${s.shot} f${f}: fov ${cam.fov.toFixed(1)} = ${m.hfov(cam.fov).toFixed(1)} deg across`);
    if (!worst || j.edge > worst.edge) worst = { ...j, f };
    covered.set(`${s.shot}:${f}`, true);
  }
  if (!worst) continue;
  const tag = `${worst.verdict.padEnd(4)} shot ${String(s.shot).padStart(2)} f${a}-${b}${s.note ? ` (${s.note})` : ""}`;
  const pos = `x ${worst.x0.toFixed(2)}..${worst.x1.toFixed(2)}  y ${worst.y0.toFixed(2)}..${worst.y1.toFixed(2)} at f${worst.f}`;
  if (worst.verdict === "FAIL") fails++;
  if (worst.verdict === "WARN") warns++;
  console.log(`${tag.padEnd(46)} ${pos}${worst.behind ? "  (behind lens)" : ""}`);
}
// frames with no subject declared
let gaps = 0;
for (const sh of m.SHOTS) for (let f = sh.a; f < sh.b; f += step) if (!covered.has(`${sh.id}:${f}`)) gaps++;
if (gaps) console.log(`\n${gaps} sampled frames have no SUBJECTS entry (every camera setup needs one)`);
if (narrow.size) { console.log(`\nlenses narrower than 21 deg across (face CUs only):`); for (const n of [...narrow].slice(0, 12)) console.log("  " + n); }
console.log(`\n${fails} FAIL, ${warns} WARN`);
process.exit(fails ? 1 : 0);
