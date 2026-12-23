// The whip pan before and after the faster blur, and all four transition moves once more, on the owner's Mac (~5 min).
//   cd ~/Desktop/animated-shorts/video && REMOTION_TMP=/tmp/remotion-tmp node scripts/transbench_mac.mjs
// "Before" is the real old code: commit b03bac1, checked out next to the project in a temporary folder and removed at the end. Everything lands in out/transbench.zip: attach it.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
const env = { ...process.env }; if (env.REMOTION_TMP) { fs.mkdirSync(env.REMOTION_TMP, { recursive: true }); env.TEMP = env.TMP = env.TMPDIR = env.REMOTION_TMP; }
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", OUT = path.resolve("out/transbench"), P = (x) => path.join(OUT, x), WAS = "b03bac1", OLD = path.join(fs.realpathSync("/tmp"), "shorts_before"), BENCH = ["src/videos/transbench/index.ts", "Transitions"], EGG = ["src/index.ts", "EggdropShort"], report = { gpu: "", whip: {}, load: {} };
const git = (...a) => execFileSync("git", a, { stdio: ["ignore", "pipe", "pipe"] }).toString(), clean = () => { try { git("worktree", "remove", "--force", OLD); } catch { /* not there */ } fs.rmSync(OLD, { recursive: true, force: true }); git("worktree", "prune"); };
/** one render; watches the memory of the browser it starts (all its processes, GPU included) */
const run = (cwd, what, file, a, b, ...flags) => new Promise((done) => {
  const p = spawn("npx", ["remotion", "render", ...what, P(file), `--frames=${a}-${b}`, "--scale", "1", "--concurrency=1", "--browser-executable", CHROME, "--codec", "h264", "--crf", "16", ...flags], { cwd, env }); let log = "", mb = 0; for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { log += d; });
  const look = setInterval(() => { try { const kb = execFileSync("ps", ["-axo", "rss=,command="], { maxBuffer: 1e8 }).toString().split("\n").filter((l) => /puppeteer_dev_chrome_profile/.test(l)).reduce((s, l) => s + parseInt(l, 10), 0); mb = Math.max(mb, kb / 1024); } catch { /* next time */ } }, 400);
  p.on("close", (code) => { clearInterval(look); if (code) { console.error(log.slice(-4000), `\n${file} failed`); clean(); process.exit(1); } done({ log, mb: Math.round(mb) }); });
});
const lines = (log, tag) => { const all = [...log.matchAll(new RegExp(`${tag} (\\{.*?\\})`, "g"))].map((m) => { try { return JSON.parse(m[1].replace(/\\"/g, '"')); } catch { return null; } }).filter(Boolean); return all.filter((x, i) => all.findIndex((y) => y.f === x.f) === i); };
const STATS = ["--props", '{"stats":true}', "--log", "verbose"], A = 150, B = 210, FAST = [172, 188]; // the turn is frames 171-188
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); clean(); git("worktree", "add", "--detach", OLD, WAS); const old = path.join(OLD, "video"); fs.symlinkSync(path.resolve("node_modules"), path.join(old, "node_modules")); fs.copyFileSync("src/shared/render/stats.ts", path.join(old, "src/shared/render/stats.ts")); // the same clock in both
console.log("1/3 the four moves ..."); await run(".", BENCH, "transitions.mp4", 0, 479);
console.log("2/3 the whip, old and new, twice each ...");
for (const [name, cwd] of [["before", old], ["after", "."], ["before", old], ["after", "."]]) {
  const { log, mb } = await run(cwd, BENCH, `whip_${name}.mp4`, A, B, ...STATS), t = lines(log, "TIME").filter((x) => x.f > A + 2), fast = t.filter((x) => x.f >= FAST[0] && x.f <= FAST[1]), still = t.filter((x) => x.f < FAST[0] - 2 || x.f > FAST[1] + 3), mean = (l) => Math.round(l.reduce((s, x) => s + x.ms, 0) / l.length), top = fast.reduce((m, x) => (x.ms > m.ms ? x : m), fast[0]);
  report.gpu ||= (log.match(/GLINFO (\{.*?\})/) || [])[1] || ""; (report.whip[name] ??= []).push({ still_ms: mean(still), whip_ms: mean(fast), peak_ms: Math.round(top.ms), peak_frame: top.f, browser_MB: mb, frames: t.map((x) => [x.f, Math.round(x.ms), x.calls]) }); report.load[name] = lines(log, "STATS").slice(-3);
}
console.log("3/3 an approved whip of the eggdrop draft: it must not change ..."); await run(old, EGG, "egg_before.mp4", 1590, 1614); await run(".", EGG, "egg_after.mp4", 1590, 1614); clean();
fs.writeFileSync(P("report.json"), JSON.stringify(report)); fs.rmSync(path.resolve("out/transbench.zip"), { force: true }); execFileSync("zip", ["-q", "-r", "../transbench.zip", "."], { cwd: OUT });
for (const [k, v] of Object.entries(report.whip)) console.log(k.padEnd(7), v.map((x) => `still ${x.still_ms} ms, whip ${x.whip_ms} ms, slowest frame ${x.peak_ms} ms, memory ${x.browser_MB} MB`).join("  |  ")); console.log("done: attach out/transbench.zip");
