// The cinematography benchmark on the owner's Mac (~7 min): renders 11.5 s of the soup short as published and as one
// continuous camera, adds the short's own sound to both, and puts them side by side. The fast turns are drawn at several moments
// per frame and averaged here, which is true motion blur (the renderer itself is not changed).
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/cinebench_mac.mjs
// Needs ffmpeg. Everything lands in out/cinebench/ (now.mp4, directed.mp4, compare.mp4) and out/cinebench.zip: attach the zip.
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.env.REMOTION_TMP; }
import path from "node:path";
import { execFileSync } from "node:child_process";
import { average } from "./cinebench_blur.mjs";
import { bundle } from "@remotion/bundler";
import { renderFrames, renderMedia, selectComposition } from "@remotion/renderer";

const browserExecutable = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions = { gl: process.env.GL || "angle" };
const OUT = path.resolve("out/cinebench"), MIX = path.resolve("../shorts/soupbars/audio/mix.wav"), FROM = 262 / 30, LEN = 344 / 30;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a), errors = [];
log("bundling");
const serveUrl = await bundle({ entryPoint: path.resolve("src/videos/cinebench/index.ts"), publicDir: path.resolve("public") });
const pick = (id) => selectComposition({ serveUrl, id, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000 });
const common = { serveUrl, concurrency: 1, scale: 1, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000 };
const now = await pick("BenchNow"), samples = await pick("BenchSamples"), counts = samples.props.counts; // moments per frame, in order
if (counts.length !== now.durationInFrames || counts.reduce((a, b) => a + b, 0) !== samples.durationInFrames) throw new Error("sample list does not match the scene");
if (process.argv.includes("--dry")) { log("ok", now.durationInFrames, "frames,", samples.durationInFrames, "moments"); process.exit(0); }
const onBrowserLog = (id) => (l) => { if (l.type === "error") errors.push({ id, text: l.text.slice(0, 400) }); };
const sound = (raw, name) => { ff("-i", raw, "-ss", String(FROM), "-t", String(LEN), "-i", MIX, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", path.join(OUT, `${name}.mp4`)); fs.rmSync(raw); };
{
  const raw = path.join(OUT, "now_silent.mp4");
  await renderMedia({ ...common, composition: now, codec: "h264", crf: 16, outputLocation: raw, onBrowserLog: onBrowserLog("BenchNow"), onProgress: ({ progress }) => process.stdout.write(`\rnow ${Math.round(progress * 100)} %  `) });
  console.log(); sound(raw, "now"); log("now done");
}
{
  const dir = path.join(OUT, "moments"), avg = path.join(OUT, "frames"), raw = path.join(OUT, "directed_silent.mp4"); fs.mkdirSync(dir); fs.mkdirSync(avg);
  await renderFrames({ ...common, composition: samples, inputProps: {}, outputDir: dir, imageFormat: "jpeg", jpegQuality: 98, onStart: () => undefined, onBrowserLog: onBrowserLog("BenchSamples"),
    onFrameUpdate: (n) => process.stdout.write(`\rdirected ${Math.round((100 * n) / samples.durationInFrames)} %  `) });
  console.log(); average(dir, counts, avg);
  ff("-framerate", "30", "-i", path.join(avg, "%05d.png"), "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", raw);
  fs.rmSync(dir, { recursive: true }); fs.rmSync(avg, { recursive: true }); sound(raw, "directed"); log("directed done");
}
ff("-i", path.join(OUT, "now.mp4"), "-i", path.join(OUT, "directed.mp4"), "-filter_complex", "[0:v]pad=iw+24:ih:0:0:white[a];[a][1:v]hstack[v]", "-map", "[v]", "-map", "0:a:0", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", path.join(OUT, "compare.mp4"));
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify({ finished: new Date().toISOString(), errors }, null, 1));
fs.rmSync(path.resolve("out/cinebench.zip"), { force: true });
try { execFileSync("zip", ["-qr", "../cinebench.zip", "."], { cwd: OUT }); } catch { log("zip failed: attach the three mp4 files"); }
log(errors.length ? `${errors.length} browser errors (in report.json)` : "no errors", "- watch out/cinebench/compare.mp4 (left: published, right: directed)");
process.exit(0);
