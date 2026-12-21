// Phase 4 regression run (visual overhaul, 2026-12-20). Run on the owner's Mac from video/:
//   REMOTION_TMP=/tmp/remotion-tmp node scripts/phase4_mac.mjs            (everything, ~40-70 min)
//   ... node scripts/phase4_mac.mjs --skip-drafts                          (no full-length drafts)
//   ... node scripts/phase4_mac.mjs --skip-timing                          (stills, software stills and drafts only)
//   ... node scripts/phase4_mac.mjs --presets[=golden,overcast,night,starter] (Phase 5 only: golden / overcast / night on
//       VisualBenchNew, stills + half-res drafts, and the StarterShort template; ~10 min)
// Bundles once, then for the pairs old renderer -> new shared renderer (same geometry, cameras, animation):
//   VisualBenchOld -> VisualBenchNew, WetphoneShort (published, untouched) -> WetphoneRelit
//   1. stills at 1080 x 1920, GPU (ANGLE/Metal): every frame of each pair, for the side-by-side comparisons
//   2. timing on GPU (gl=angle) and software WebGL (gl=swangle): two 20-frame ranges per composition at 1080 x 1920:
//      start-up (bundle open + texture painting + first frame) and steady seconds per frame, peak memory of the whole
//      Chrome process tree, and the renderer's own counters (draw calls, triangles, textures, programs, texture and
//      shadow memory, JS heap: shared/render/stats.ts; the published WetphoneShort has no counters, by design)
//   3. software-vs-GPU stills (2 frames per composition) to check software WebGL draws the same picture
//   4. half-res drafts of VisualBenchNew and WetphoneRelit for the QA gates (motion_check / look_check)
// Everything lands in out/phase4/ and is zipped to out/phase4.zip: attach that zip in the chat.
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const args = new Set(process.argv.slice(2));
const browserExecutable = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = path.resolve("out/phase4");
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ["stills", "gpu_vs_sw", "timing", "drafts"]) fs.mkdirSync(path.join(OUT, d), { recursive: true });

const PAIRS = [
  { old: "VisualBenchOld", new: "VisualBenchNew", stills: [45, 195, 315, 405, 525, 600], ranges: [[120, 139], [400, 419]] },
  { old: "WetphoneShort", new: "WetphoneRelit", stills: [60, 270, 480, 720, 930, 1140, 1410, 1680], ranges: [[270, 289], [930, 949]] },
];
const GLS = ["angle", "swangle"];
const report = { started: new Date().toISOString(), machine: { platform: os.platform(), arch: os.arch(), cpus: os.cpus().length, cpu: os.cpus()[0]?.model, memGB: +(os.totalmem() / 2 ** 30).toFixed(1), node: process.version }, glinfo: [], stills: [], timing: [], gpuVsSw: [], drafts: [], errors: [] };
const save = () => fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 1));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// peak memory of this process and every descendant (Chrome, its GPU and renderer helpers), sampled every 0.5 s
let peakKB = 0;
const treeKB = () => {
  try {
    const rows = execFileSync("ps", ["-axo", "pid=,ppid=,rss="], { encoding: "utf8" }).trim().split("\n").map((l) => l.trim().split(/\s+/).map(Number));
    const kids = new Map(); for (const [p, pp] of rows) { if (!kids.has(pp)) kids.set(pp, []); kids.get(pp).push(p); }
    const rss = new Map(rows.map(([p, , r]) => [p, r])), stack = [process.pid]; let sum = 0;
    while (stack.length) { const p = stack.pop(); sum += rss.get(p) ?? 0; stack.push(...(kids.get(p) ?? [])); }
    return sum;
  } catch { return 0; }
};
setInterval(() => { peakKB = Math.max(peakKB, treeKB()); }, 500).unref();

const browserLogs = (into, label) => (l) => {
  const t = l.text ?? "";
  if (t.startsWith("STATS ")) { try { into.push(JSON.parse(t.slice(6))); } catch { /* ignore */ } }
  else if (t.startsWith("GLINFO ")) { try { report.glinfo.push({ comp: label, ...JSON.parse(t.slice(7)) }); } catch { /* ignore */ } }
  else if (l.type === "error") report.errors.push({ comp: label, text: t.slice(0, 400) });
};

log("bundling ...");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const comps = new Map();
const comp = async (id, gl, inputProps) => {
  const k = id + gl + JSON.stringify(inputProps);
  if (!comps.has(k)) comps.set(k, await selectComposition({ serveUrl, id, inputProps, browserExecutable, chromiumOptions: { gl } }));
  return comps.get(k);
};
const still = async (id, gl, f, file) => {
  const t0 = Date.now(), inputProps = { stats: true };
  try {
    await renderStill({ composition: await comp(id, gl, inputProps), serveUrl, frame: f, output: file, imageFormat: "jpeg", jpegQuality: 95, scale: 1, inputProps,
      browserExecutable, chromiumOptions: { gl }, timeoutInMilliseconds: 240000, onBrowserLog: browserLogs([], id) });
    return { ok: true, s: +((Date.now() - t0) / 1000).toFixed(1) };
  } catch (e) { report.errors.push({ comp: id, gl, frame: f, text: String(e).slice(0, 400) }); return { ok: false }; }
};

// Phase 5 preset validation (--presets): the same bench shots under each preset + the starter template, then stop
const presetArg = process.argv.find((a) => a.startsWith("--presets"));
if (presetArg) {
  const only = presetArg.includes("=") ? presetArg.split("=")[1].split(",") : null;
  fs.mkdirSync(path.join(OUT, "presets"), { recursive: true });
  const jobs = [...["golden", "overcast", "night"].map((p) => ({ id: "VisualBenchNew", tag: p, props: { bench: { preset: p } }, frames: [45, 195, 315, 405, 525, 600] })),
    { id: "StarterShort", tag: "starter", props: {}, frames: [20, 90, 150, 220] }].filter((j) => !only || only.includes(j.tag));
  for (const j of jobs) {
    for (const f of j.frames) {
      const file = path.join(OUT, "presets", `${j.tag}_${f}.jpg`);
      try {
        await renderStill({ composition: await comp(j.id, "angle", j.props), serveUrl, frame: f, output: file, imageFormat: "jpeg", jpegQuality: 95, scale: 1, inputProps: j.props, browserExecutable, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 240000, onBrowserLog: browserLogs([], j.tag) });
        log("preset still", j.tag, f);
      } catch (e) { report.errors.push({ comp: j.tag, frame: f, text: String(e).slice(0, 400) }); log("FAILED", j.tag, f); }
    }
    const props = { ...j.props, post: { dpr: 0.5 } }, t0 = Date.now();
    try {
      await renderMedia({ composition: await comp(j.id, "angle", props), serveUrl, codec: "h264", crf: 18, outputLocation: path.join(OUT, "drafts", `${j.tag}.mp4`), inputProps: props,
        concurrency: 1, scale: 0.5, browserExecutable, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 300000, onBrowserLog: browserLogs([], j.tag) });
      report.drafts.push({ comp: j.tag, ok: true, minutes: +((Date.now() - t0) / 60000).toFixed(1) }); log("draft", j.tag);
    } catch (e) { report.drafts.push({ comp: j.tag, ok: false }); report.errors.push({ comp: j.tag, draft: true, text: String(e).slice(0, 400) }); }
    save();
  }
  report.finished = new Date().toISOString(); save();
  // a fresh zip every run: `zip` ADDS to an existing archive, so files from earlier runs used to ride along
  fs.rmSync(path.resolve(OUT, "../phase5.zip"), { force: true });
  try { execFileSync("zip", ["-qr", "../phase5.zip", "."], { cwd: OUT }); log("done: attach video/out/phase5.zip"); } catch { log("done: zip failed, attach video/out/phase4"); }
  process.exit(0);
}

// 1. comparison stills (GPU)
for (const p of PAIRS) for (const id of [p.old, p.new]) for (const f of p.stills) {
  const r = await still(id, "angle", f, path.join(OUT, "stills", `${id}_${f}.jpg`));
  report.stills.push({ comp: id, frame: f, ...r }); log("still", id, f, r.ok ? r.s + " s" : "FAILED"); save();
}

// 1b. contact-shadow debug stills: decal quads tinted magenta by strength (VisualBenchNew)
for (const f of [405, 525, 600]) {
  const file = path.join(OUT, "stills", `debug_contact_${f}.jpg`), inputProps = { stats: true, stage: { debug: "contact" } };
  try {
    await renderStill({ composition: await comp("VisualBenchNew", "angle", inputProps), serveUrl, frame: f, output: file, imageFormat: "jpeg", jpegQuality: 95, scale: 1, inputProps, browserExecutable, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 240000 });
    log("contact debug still", f);
  } catch (e) { report.errors.push({ comp: "VisualBenchNew", debug: f, text: String(e).slice(0, 400) }); }
}

// 2. timing, GPU and software
if (!args.has("--skip-timing")) for (const gl of GLS) for (const p of PAIRS) for (const id of [p.old, p.new]) for (const [a, b] of p.ranges) {
  const stats = [], inputProps = { stats: true };
  peakKB = treeKB();
  const t0 = Date.now(); let tFirst = 0, ok = true;
  try {
    await renderMedia({ composition: await comp(id, gl, inputProps), serveUrl, codec: "h264", crf: 18, outputLocation: path.join(OUT, "timing", `${gl}_${id}_${a}.mp4`), inputProps,
      frameRange: [a, b], concurrency: 1, scale: 1, browserExecutable, chromiumOptions: { gl }, timeoutInMilliseconds: 300000,
      onProgress: ({ renderedFrames }) => { if (renderedFrames >= 1 && !tFirst) tFirst = Date.now(); }, onBrowserLog: browserLogs(stats, id) });
  } catch (e) { ok = false; report.errors.push({ comp: id, gl, range: [a, b], text: String(e).slice(0, 400) }); }
  const t1 = Date.now(), n = b - a + 1;
  const row = { gl, comp: id, range: [a, b], ok, totalS: +((t1 - t0) / 1000).toFixed(1), startupS: tFirst ? +((tFirst - t0) / 1000).toFixed(1) : null,
    perFrameS: tFirst ? +((t1 - tFirst) / 1000 / Math.max(1, n - 1)).toFixed(2) : null, peakMB: Math.round(peakKB / 1024), stats };
  report.timing.push(row); save();
  log("timing", gl, id, `${a}-${b}`, ok ? `${row.perFrameS} s/frame, start-up ${row.startupS} s, peak ${row.peakMB} MB` : "FAILED");
}

// 3. software vs GPU: same frames through swangle
for (const p of PAIRS) for (const id of [p.old, p.new]) for (const f of [p.stills[1], p.stills[4]]) {
  const r = await still(id, "swangle", f, path.join(OUT, "gpu_vs_sw", `${id}_${f}_sw.jpg`));
  report.gpuVsSw.push({ comp: id, frame: f, ...r }); log("software still", id, f, r.ok ? r.s + " s" : "FAILED"); save();
}

// 4. half-res drafts for the QA gates
if (!args.has("--skip-drafts")) for (const id of ["VisualBenchNew", "WetphoneRelit"]) {
  const inputProps = { post: { dpr: 0.5 } }, t0 = Date.now();
  try {
    await renderMedia({ composition: await comp(id, "angle", inputProps), serveUrl, codec: "h264", crf: 18, outputLocation: path.join(OUT, "drafts", `${id}.mp4`), inputProps,
      concurrency: 1, scale: 0.5, browserExecutable, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 300000,
      onProgress: ({ progress }) => { if (Math.round(progress * 100) % 10 === 0) process.stdout.write(`\r${id} draft ${Math.round(progress * 100)} %   `); } });
    report.drafts.push({ comp: id, ok: true, minutes: +((Date.now() - t0) / 60000).toFixed(1) });
  } catch (e) { report.drafts.push({ comp: id, ok: false }); report.errors.push({ comp: id, draft: true, text: String(e).slice(0, 400) }); }
  console.log(); save();
}

report.finished = new Date().toISOString(); save();
// the draft folder is large: zip everything except the timing clips (they only exist to be timed)
fs.rmSync(path.resolve(OUT, "../phase4.zip"), { force: true });
try { execFileSync("zip", ["-qr", "../phase4.zip", ".", "-x", "timing/*"], { cwd: OUT }); log("done: attach video/out/phase4.zip"); }
catch { log("done: zip failed, attach the folder video/out/phase4 (without timing/)"); }
process.exit(0);
