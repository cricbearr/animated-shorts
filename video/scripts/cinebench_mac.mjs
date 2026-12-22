// The direction bench on the owner's Mac (~5 min). It uses the normal render command of any short (skill/SKILL.md step 9), so it also
// proves that motion blur and focus work in the ordinary path. Renders the scene at full size, one fast turn as a draft and once
// without blur (for timing), and re-renders 2 s of the published version to prove the shared stage still draws it the same.
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/cinebench_mac.mjs
// Needs ffmpeg. Everything lands in out/cinebench/ and out/cinebench.zip: attach the zip.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
const env = { ...process.env }; if (env.REMOTION_TMP) { fs.mkdirSync(env.REMOTION_TMP, { recursive: true }); env.TEMP = env.TMP = env.TMPDIR = env.REMOTION_TMP; }
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", OUT = path.resolve("out/cinebench"), MIX = path.resolve("../shorts/soupbars/audio/mix.wav"), P = (x) => path.join(OUT, x), report = { seconds: {} };
fs.mkdirSync(OUT, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const render = (id, file, ...flags) => {
  const t = Date.now(), r = spawnSync("npx", ["remotion", "render", "src/videos/cinebench/index.ts", id, P(file), "--concurrency=1", "--browser-executable", CHROME, "--codec", "h264", "--crf", "16", ...flags], { stdio: "inherit", env });
  if (r.status) { console.error(`${file} failed`); process.exit(1); } report.seconds[file] = Math.round((Date.now() - t) / 1000);
};
const had = (x) => fs.existsSync(P(x)), before = had("previous.mp4") || had("directed.mp4"); if (had("directed.mp4") && !had("previous.mp4")) fs.renameSync(P("directed.mp4"), P("previous.mp4"));
render("BenchDirected", "silent.mp4", "--scale", "1");
ff("-i", P("silent.mp4"), "-ss", String(262 / 30), "-t", String(344 / 30), "-i", MIX, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", P("directed.mp4")); fs.rmSync(P("silent.mp4"));
render("BenchDirected", "turn_draft.mp4", "--frames=100-129", "--scale", "0.5", "--props", '{"post":{"dpr":0.5}}');
render("BenchDirected", "turn_final.mp4", "--frames=100-129", "--scale", "1");
render("BenchDirected", "turn_noblur.mp4", "--frames=100-129", "--scale", "1", "--props", '{"stage":{"blur":false}}');
if (had("now.mp4")) { // the published version, 2 s, against the render made before the stage was touched
  render("BenchNow", "now_again.mp4", "--frames=0-59", "--scale", "1");
  const r = spawnSync("ffmpeg", ["-i", P("now_again.mp4"), "-i", P("now.mp4"), "-frames:v", "58", "-lavfi", "[0:v][1:v]ssim=shortest=1", "-f", "null", "-"], { encoding: "utf8" });
  report.published_unchanged_ssim = Number((r.stderr.match(/All:([\d.]+)/) || [])[1]);
}
if (before) ff("-i", P("previous.mp4"), "-i", P("directed.mp4"), "-filter_complex", "[0:v]pad=iw+24:ih:0:0:white[a];[a][1:v]hstack[v]", "-map", "[v]", "-map", "1:a:0", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", P("compare.mp4"));
fs.writeFileSync(P("report.json"), JSON.stringify(report, null, 1)); fs.rmSync(path.resolve("out/cinebench.zip"), { force: true });
execFileSync("zip", ["-q", "../cinebench.zip", "directed.mp4", "turn_draft.mp4", "turn_final.mp4", "turn_noblur.mp4", "report.json", ...(had("now_again.mp4") ? ["now_again.mp4"] : []), ...(before ? ["compare.mp4"] : [])], { cwd: OUT });
console.log(report, before ? "watch out/cinebench/compare.mp4 (left: your last render, right: corrected)" : "watch out/cinebench/directed.mp4");
