// The hero prop bench on the owner's Mac (~5 min). Renders each prop alone (draft against new), the same moments of the production short with
// the draft's props and with the new ones at full size, puts them side by side, and measures time and GPU load. Production files are only read.
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/heroprop_mac.mjs
// Needs ffmpeg. Everything lands in out/heroprop/ and out/heroprop.zip: attach the zip.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
const env = { ...process.env }; if (env.REMOTION_TMP) { fs.mkdirSync(env.REMOTION_TMP, { recursive: true }); env.TEMP = env.TMP = env.TMPDIR = env.REMOTION_TMP; }
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", OUT = path.resolve("out/heroprop"), MIX = path.resolve("../shorts/eggdrop/audio/mix.wav"), P = (x) => path.join(OUT, x), report = { seconds: {}, seconds_per_frame: {}, stats: {} };
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const render = (id, file, [a, b], ...flags) => {
  const t = Date.now(), r = spawnSync("npx", ["remotion", "render", "src/videos/heroprop/index.ts", id, P(file), `--frames=${a}-${b}`, "--concurrency=1", "--browser-executable", CHROME, "--codec", "h264", "--crf", "16", ...flags], { stdio: "inherit", env });
  if (r.status) { console.error(`${file} failed`); process.exit(1); } const s = (Date.now() - t) / 1000; report.seconds[file] = Math.round(s); report.seconds_per_frame[file] = +(s / (b - a + 1)).toFixed(3);
};
const PARTS = [["cut", 0, 121], ["drop", 1250, 1545], ["hatch", 1639, 1745]]; // the hole, the flight and landing, the hatching
render("PropStudio", "studio.mp4", [0, 449], "--scale", "1");
render("DraftScene", "splat.mp4", [600, 634], "--scale", "1"); // the broken egg on the stones, its white repaired
for (const [n, a, b] of PARTS) for (const [id, k] of [["DraftScene", "draft"], ["PropScene", "new"]]) render(id, `${n}_${k}.mp4`, [a, b], "--scale", "1");
for (const [n, a, b] of PARTS) ff("-i", P(`${n}_draft.mp4`), "-i", P(`${n}_new.mp4`), "-ss", String(a / 30), "-t", String((b - a + 1) / 30), "-i", MIX, "-filter_complex", "[0:v]pad=iw+24:ih:0:0:white[l];[l][1:v]hstack[v]", "-map", "[v]", "-map", "2:a:0", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", P(`compare_${n}.mp4`));
// GPU load of the heaviest moment, draft against new: draw calls, triangles, memory
for (const id of ["DraftScene", "PropScene"]) { const r = spawnSync("npx", ["remotion", "render", "src/videos/heroprop/index.ts", id, P(`stats_${id}.mp4`), "--frames=1400-1410", "--scale", "1", "--concurrency=1", "--browser-executable", CHROME, "--props", '{"stats":true}', "--log", "verbose"], { encoding: "utf8", env, maxBuffer: 1e9 }); report.stats[id] = `${r.stdout}\n${r.stderr}`.split("\n").filter((l) => /triangles|draw|tris|calls/i.test(l)).slice(-2).map((l) => l.trim().slice(0, 400)); fs.rmSync(P(`stats_${id}.mp4`), { force: true }); }
fs.writeFileSync(P("report.json"), JSON.stringify(report, null, 1)); fs.rmSync(path.resolve("out/heroprop.zip"), { force: true });
execFileSync("zip", ["-q", "../heroprop.zip", "studio.mp4", "splat.mp4", "cut_new.mp4", "drop_new.mp4", "hatch_new.mp4", ...PARTS.map(([n]) => `compare_${n}.mp4`), "report.json"], { cwd: OUT });
console.log(report, "watch out/heroprop/studio.mp4, splat.mp4 and the three compare_*.mp4 (left: draft, right: new)");
