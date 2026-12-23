// The four transition examples on the owner's Mac (~3 min): one full-size video of the approved moves in a row, and what each move costs the GPU.
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/transbench_mac.mjs
// Everything lands in out/transbench/ and out/transbench.zip: attach the zip.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
const env = { ...process.env }; if (env.REMOTION_TMP) { fs.mkdirSync(env.REMOTION_TMP, { recursive: true }); env.TEMP = env.TMP = env.TMPDIR = env.REMOTION_TMP; }
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", OUT = path.resolve("out/transbench"), P = (x) => path.join(OUT, x), LEN = 120, NAMES = ["through", "whip", "reveal", "match"], report = { gpu: "", startup_s: 0, ms_per_frame: {}, load: {} };
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const run = (file, a, b, ...flags) => { const t = Date.now(), r = spawnSync("npx", ["remotion", "render", "src/videos/transbench/index.ts", "Transitions", P(file), `--frames=${a}-${b}`, "--scale", "1", "--concurrency=1", "--browser-executable", CHROME, "--codec", "h264", "--crf", "16", ...flags], { encoding: "utf8", env, maxBuffer: 1e9 }); if (r.status) { console.error(r.stdout, r.stderr, `${file} failed`); process.exit(1); } if (file.startsWith("_")) fs.rmSync(P(file)); return { s: (Date.now() - t) / 1000, log: `${r.stdout}\n${r.stderr}` }; };
console.log("rendering the four moves ..."); run("transitions.mp4", 0, 4 * LEN - 1);
// time: the start of a render (browser, textures, world) is measured on its own and taken off, so what is left is drawing
console.log("measuring ..."); const zero = Math.min(run("_z1.mp4", 10, 10).s, run("_z2.mp4", 10, 10).s); report.startup_s = +zero.toFixed(1);
const ms = (a, b, ...fl) => Math.round(((run("_t.mp4", a, b, ...fl).s - zero) * 1000) / (b - a));
NAMES.forEach((n, k) => { report.ms_per_frame[n] = { still: ms(k * LEN + 88, k * LEN + 118), move: ms(k * LEN + 44, k * LEN + 74) }; }); report.ms_per_frame.whip.move_without_blur = ms(LEN + 44, LEN + 74, "--props", '{"stage":{"blur":false}}');
// load: draw calls, triangles and memory of one frame at the middle of each move, every pass and every blur picture counted (printed on frames that divide by 10)
NAMES.forEach((n, k) => { const { log } = run("_s.mp4", k * LEN + 49, k * LEN + 61, "--props", '{"stats":true}', "--log", "verbose"); report.gpu ||= (log.match(/GLINFO (\{.*?\})/) || [])[1] || ""; const all = [...log.matchAll(/STATS (\{.*?\})/g)].map((m) => { try { return JSON.parse(m[1].replace(/\\"/g, '"')); } catch { return m[1]; } }); report.load[n] = all.filter((x, i) => all.findIndex((y) => y.f === x.f) === i).slice(-2); });
fs.writeFileSync(P("report.json"), JSON.stringify(report, null, 1)); fs.rmSync(path.resolve("out/transbench.zip"), { force: true }); execFileSync("zip", ["-q", "../transbench.zip", "transitions.mp4", "report.json"], { cwd: OUT });
console.log(JSON.stringify(report, null, 1), "\nwatch out/transbench/transitions.mp4");
