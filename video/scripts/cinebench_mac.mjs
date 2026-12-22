// The cinematography benchmark on the owner's Mac (~3 min): renders 11.5 s of the soup short as published and re-directed, adds the
// short's own sound to both, and puts them side by side.
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/cinebench_mac.mjs
// Needs ffmpeg. Everything lands in out/cinebench/ (now.mp4, directed.mp4, compare.mp4) and out/cinebench.zip: attach the zip.
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.env.REMOTION_TMP; }
import path from "node:path";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const browserExecutable = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions = { gl: process.env.GL || "angle" };
const OUT = path.resolve("out/cinebench"), MIX = path.resolve("../shorts/soupbars/audio/mix.wav"), FROM = 262 / 30, LEN = 344 / 30;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a), errors = [];
log("bundling");
const serveUrl = await bundle({ entryPoint: path.resolve("src/videos/cinebench/index.ts"), publicDir: path.resolve("public") });
for (const [id, name] of [["BenchNow", "now"], ["BenchDirected", "directed"]]) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000 });
  if (process.argv.includes("--dry")) { log("ok", id, composition.durationInFrames, "frames"); continue; }
  const t0 = Date.now(), raw = path.join(OUT, `${name}_silent.mp4`);
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 16, outputLocation: raw, concurrency: 1, scale: 1, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000,
    onBrowserLog: (l) => { if (l.type === "error") errors.push({ id, text: l.text.slice(0, 400) }); }, onProgress: ({ progress }) => process.stdout.write(`\r${name} ${Math.round(progress * 100)} %  `) });
  console.log();
  ff("-i", raw, "-ss", String(FROM), "-t", String(LEN), "-i", MIX, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", path.join(OUT, `${name}.mp4`));
  fs.rmSync(raw); log(name, "done in", Math.round((Date.now() - t0) / 1000), "s");
}
if (process.argv.includes("--dry")) process.exit(0);
ff("-i", path.join(OUT, "now.mp4"), "-i", path.join(OUT, "directed.mp4"), "-filter_complex", "[0:v]pad=iw+24:ih:0:0:white[a];[a][1:v]hstack[v]", "-map", "[v]", "-map", "0:a:0", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", path.join(OUT, "compare.mp4"));
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify({ finished: new Date().toISOString(), errors }, null, 1));
fs.rmSync(path.resolve("out/cinebench.zip"), { force: true });
try { execFileSync("zip", ["-qr", "../cinebench.zip", "."], { cwd: OUT }); } catch { log("zip failed: attach the three mp4 files"); }
log(errors.length ? `${errors.length} browser errors (in report.json)` : "no errors", "- watch out/cinebench/compare.mp4 (left: published, right: directed)");
process.exit(0);
