// The transition bench on the owner's Mac (~4 min): the same four pairs of story moments, joined by our usual cut and by each technique, at full
// size, then side by side. It also measures what the motion blur of the whip costs. Production files are only read.
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/transbench_mac.mjs
// Needs ffmpeg. Everything lands in out/transbench/ and out/transbench.zip: attach the zip.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
const env = { ...process.env }; if (env.REMOTION_TMP) { fs.mkdirSync(env.REMOTION_TMP, { recursive: true }); env.TEMP = env.TMP = env.TMPDIR = env.REMOTION_TMP; }
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", OUT = path.resolve("out/transbench"), P = (x) => path.join(OUT, x), report = { seconds: {}, stats: {} };
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const remotion = (id, file, ...flags) => ["remotion", "render", "src/videos/transbench/index.ts", id, P(file), "--scale", "1", "--concurrency=1", "--browser-executable", CHROME, "--codec", "h264", "--crf", "16", ...flags];
const render = (id, file, ...flags) => { const t = Date.now(), r = spawnSync("npx", remotion(id, file, ...flags), { stdio: "inherit", env }); if (r.status) { console.error(`${file} failed`); process.exit(1); } report.seconds[file] = +((Date.now() - t) / 1000).toFixed(1); };
render("TransCuts", "cuts.mp4"); render("TransJoins", "joins.mp4");
const CLIPS = ["through", "whip", "reveal", "match"];
CLIPS.forEach((n, i) => ff("-i", P("cuts.mp4"), "-i", P("joins.mp4"), "-filter_complex", `[0:v]trim=start_frame=${i * 120}:end_frame=${i * 120 + 120},setpts=PTS-STARTPTS,pad=iw+24:ih:0:0:white[l];[1:v]trim=start_frame=${i * 120}:end_frame=${i * 120 + 120},setpts=PTS-STARTPTS[r];[l][r]hstack[v]`, "-map", "[v]", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", P(`compare_${i + 1}_${n}.mp4`)));
// what each technique costs: the same 40 frames with and without it
for (const [n, a] of [["through", 40], ["whip", 160], ["reveal", 280], ["match", 400]]) for (const id of ["TransCuts", "TransJoins"]) { render(id, `cost_${n}_${id}.mp4`, `--frames=${a}-${a + 39}`); fs.rmSync(P(`cost_${n}_${id}.mp4`)); }
{ const r = spawnSync("npx", remotion("TransJoins", "stats.mp4", "--frames=300-306", "--props", '{"stats":true}', "--log", "verbose"), { encoding: "utf8", env, maxBuffer: 1e9 }); report.stats = `${r.stdout}\n${r.stderr}`.split("\n").filter((l) => /STATS/.test(l)).slice(-1).map((l) => l.trim().slice(0, 400)); fs.rmSync(P("stats.mp4"), { force: true }); }
fs.writeFileSync(P("report.json"), JSON.stringify(report, null, 1)); fs.rmSync(path.resolve("out/transbench.zip"), { force: true });
execFileSync("zip", ["-q", "../transbench.zip", "cuts.mp4", "joins.mp4", ...CLIPS.map((n, i) => `compare_${i + 1}_${n}.mp4`), "report.json"], { cwd: OUT });
console.log(report, "watch out/transbench/joins.mp4 (the four joins in a row), then the four compare_*.mp4 (left: our usual cut, right: the technique)");
