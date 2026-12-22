// Draft 11 of the soup short (package 3: new houses and plants) on the owner's Mac: the before / after comparison and the
// full draft, in one run (~10 min).
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/soupbars11_mac.mjs
// "Before" is the approved draft as it was committed (783edd4), checked out into a temporary folder and removed at the end.
//   1. the same 17 frames of both at 1080 x 1920, GPU: the sunset wide (178-205), the window views in every season, the storm,
//      and three frames the new assets must not change; compare/<frame>.jpg = old left, new right
//   2. four 20-frame ranges of each (cell, sunset wide, valley macro, storm): seconds per frame, start-up, peak memory, draw calls,
//      triangles, texture memory (shared/render/stats.ts)
//   3. the half-res draft 11 with its sound
//   --after skips the old version, --stills=192,888 renders only those frames of the new one, --dry only bundles and checks
// Everything lands in out/soupbars11/ and out/soupbars11.zip: attach the zip in the chat.
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.TMPDIR = process.env.REMOTION_TMP; }
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const DRY = process.argv.includes("--dry"), STILLS = process.argv.find((a) => a.startsWith("--stills="))?.slice(9).split(",").map(Number), KS = STILLS || process.argv.includes("--after") ? ["after"] : ["before", "after"], BEFORE = "783edd4", ID = "SoupbarsShort";
const browserExecutable = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromiumOptions = { gl: process.env.GL || "angle" };
const OUT = path.resolve("out/soupbars11"), old = path.join(os.tmpdir(), `soupbars-before-${process.pid}`);
const FRAMES = [178, 192, 205, 408, 640, 725, 866, 900, 948, 1000, 1062, 1170, 1320, 1527, 1690, 1728, 1812], RANGES = [[400, 419], [180, 199], [850, 869], [1040, 1059]];
fs.rmSync(OUT, { recursive: true, force: true }); for (const d of ["before", "after", "compare", "timing"]) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const report = { started: new Date().toISOString(), machine: { cpu: os.cpus()[0]?.model, memGB: +(os.totalmem() / 2 ** 30).toFixed(1) }, timing: [], errors: [] };
const save = () => fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 1));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const git = (...a) => execFileSync("git", a, { encoding: "utf8" });

let peakKB = 0;
const treeKB = () => { try {
  const rows = execFileSync("ps", ["-axo", "pid=,ppid=,rss="], { encoding: "utf8" }).trim().split("\n").map((l) => l.trim().split(/\s+/).map(Number));
  const kids = new Map(); for (const [p, pp] of rows) { if (!kids.has(pp)) kids.set(pp, []); kids.get(pp).push(p); }
  const rss = new Map(rows.map(([p, , r]) => [p, r])), stack = [process.pid]; let sum = 0;
  while (stack.length) { const p = stack.pop(); sum += rss.get(p) ?? 0; stack.push(...(kids.get(p) ?? [])); }
  return sum; } catch { return 0; } };
setInterval(() => { peakKB = Math.max(peakKB, treeKB()); }, 500).unref();

let ok = true;
try {
  if (KS.length > 1) { git("worktree", "add", "--detach", "--force", old, BEFORE); fs.symlinkSync(path.resolve("node_modules"), path.join(old, "video/node_modules")); }
  const serve = {};
  for (const [k, dir] of [["before", path.join(old, "video")], ["after", path.resolve(".")]].filter(([k]) => KS.includes(k))) { log("bundling", k); serve[k] = await bundle({ entryPoint: path.join(dir, "src/index.ts"), publicDir: path.join(dir, "public"), rootDir: dir }); }
  const comp = (k, inputProps) => selectComposition({ serveUrl: serve[k], id: ID, inputProps, browserExecutable, chromiumOptions });
  if (DRY) { for (const k of KS) { const c = await comp(k, {}); log("ok", k, c.durationInFrames, "frames", c.width, "x", c.height); } }
  else {
    for (const k of KS) {
      const c = await comp(k, {});
      for (const f of STILLS ?? FRAMES) try {
        await renderStill({ composition: c, serveUrl: serve[k], frame: f, output: path.join(OUT, k, `${f}.jpg`), imageFormat: "jpeg", jpegQuality: 92, scale: 1, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000,
          onBrowserLog: (l) => { if (l.type === "error") report.errors.push({ k, f, text: l.text.slice(0, 400) }); } }); log(k, "frame", f);
      } catch (e) { report.errors.push({ k, f, text: String(e).slice(0, 400) }); log("FAILED", k, f); }
    }
    if (KS.length > 1) for (const f of FRAMES) try { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(OUT, "before", `${f}.jpg`), "-i", path.join(OUT, "after", `${f}.jpg`), "-filter_complex", "hstack", "-q:v", "3", path.join(OUT, "compare", `${f}.jpg`)]); } catch (e) { report.errors.push({ f, text: "compare: " + String(e).slice(0, 200) }); }
    if (!STILLS) {
    const inputProps = { stats: true };
    for (const k of KS) { const c = await comp(k, inputProps); for (const [a, b] of RANGES) {
      const stats = []; peakKB = treeKB(); const t0 = Date.now(); let t1 = 0;
      try {
        await renderMedia({ composition: c, serveUrl: serve[k], codec: "h264", crf: 18, outputLocation: path.join(OUT, "timing", `${k}_${a}.mp4`), inputProps, frameRange: [a, b], concurrency: 1, scale: 1, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000,
          onProgress: ({ renderedFrames }) => { if (renderedFrames >= 1 && !t1) t1 = Date.now(); }, onBrowserLog: (l) => { if (l.text?.startsWith("STATS ")) stats.push(JSON.parse(l.text.slice(6))); } });
        const row = { k, range: [a, b], startupS: +((t1 - t0) / 1000).toFixed(1), perFrameS: +((Date.now() - t1) / 1000 / (b - a)).toFixed(3), peakMB: Math.round(peakKB / 1024), stats }; report.timing.push(row); log("timing", k, `${a}-${b}`, row.perFrameS, "s/frame, peak", row.peakMB, "MB");
      } catch (e) { report.errors.push({ k, range: [a, b], text: String(e).slice(0, 400) }); }
      save(); } }
    const props = { post: { dpr: 0.5 } }, silent = path.join(OUT, "draft11_silent.mp4"), t0 = Date.now();
    await renderMedia({ composition: await comp("after", props), serveUrl: serve.after, codec: "h264", crf: 18, outputLocation: silent, inputProps: props, concurrency: 1, scale: 0.5, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000,
      onProgress: ({ progress }) => process.stdout.write(`\rdraft 11: ${Math.round(progress * 100)} %   `) });
    report.draftMinutes = +((Date.now() - t0) / 60000).toFixed(1); console.log();
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", path.resolve("../shorts/soupbars/audio/mix.wav"), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", path.join(OUT, "draft11_sound.mp4")]);
    fs.rmSync(silent);
    }
  }
} catch (e) { ok = false; report.errors.push({ text: String(e.stack ?? e).slice(0, 1500) }); console.error(e); }
finally { save(); if (KS.length > 1) try { git("worktree", "remove", "--force", old); } catch { log("could not remove", old); } }
if (!DRY) { const zip = path.resolve("out/soupbars11.zip"); fs.rmSync(zip, { force: true }); try { execFileSync("zip", ["-qr", zip, ".", "-x", "timing/*"], { cwd: OUT }); log(ok ? "done: attach video/out/soupbars11.zip" : "finished with an error: attach video/out/soupbars11.zip anyway"); } catch { log("zip failed: attach the folder video/out/soupbars11"); } }
process.exit(ok ? 0 : 1);
