// The whole of "Why Nobody Entered This House" on the owner's Mac: picture, sound and a small report with the time of every frame.
//   cd ~/Desktop/animated-shorts && git pull && cd video && REMOTION_TMP=/tmp/remotion-tmp node scripts/whisper_mac.mjs          -> out/whisper/draft_sound.mp4 + draft_report.json (half size)
//   ... node scripts/whisper_mac.mjs --final                                                                              -> out/whisper/final_sound.mp4 + final_report.json (1080 x 1920), only after the draft is approved
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
const env = { ...process.env }; if (env.REMOTION_TMP) { fs.mkdirSync(env.REMOTION_TMP, { recursive: true }); env.TEMP = env.TMP = env.TMPDIR = env.REMOTION_TMP; }
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", FINAL = process.argv.includes("--final"), name = FINAL ? "final" : "draft", OUT = path.resolve("out/whisper"), P = (x) => path.join(OUT, x), MIX = path.resolve("../shorts/whisper/audio/mix.wav");
fs.mkdirSync(OUT, { recursive: true }); if (!fs.existsSync(MIX)) { console.error("the sound is missing: run git pull"); process.exit(1); }
// the deliberate transitions, counted over all scenes, each with its reason: a warning over the guideline, a stop only for a move without a reason
execFileSync(process.execPath, ["scripts/check_transitions.mjs", "whisper"], { stdio: "inherit" }); const transitions = JSON.parse(execFileSync(process.execPath, ["scripts/check_transitions.mjs", "whisper", "--json"], { encoding: "utf8" }));
const props = FINAL ? { stats: true } : { stats: true, post: { dpr: 0.5 } }, args = ["remotion", "render", "src/index.ts", "WhisperShort", P(`${name}.mp4`), "--scale", FINAL ? "1" : "0.5", "--props", JSON.stringify(props), "--concurrency=1", "--browser-executable", CHROME, "--codec", "h264", "--crf", FINAL ? "16" : "18", "--log", "verbose"];
console.log(`rendering the ${name}, 1949 frames ...`); const t0 = Date.now(), p = spawn("npx", args, { env }); let log = "", shown = 0; for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { log += d; const n = (log.match(/TIME \{/g) || []).length; if (n >= shown + 200) { shown = n; console.log(`   about ${Math.min(n, 1931)} frames`); } });
p.on("close", (code) => {
  if (code) { console.error(log.slice(-4000), "\nthe render failed: send this text"); process.exit(1); }
  const lines = (tag) => { const all = [...log.matchAll(new RegExp(`${tag} (\\{.*?\\})`, "g"))].map((m) => { try { return JSON.parse(m[1].replace(/\\"/g, '"')); } catch { return null; } }).filter(Boolean); return all.filter((x, i) => all.findIndex((y) => y.f === x.f) === i); }, t = lines("TIME"), med = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? Math.round(s[s.length >> 1]) : null; };
  const report = { gpu: (log.match(/GLINFO (\{.*?\})/) || [])[1] || "", seconds: Math.round((Date.now() - t0) / 1000), transitions, median_ms: med(t.map((x) => x.ms)), slow: t.filter((x) => x.ms > 400).map((x) => [x.f, Math.round(x.ms)]), stats: lines("STATS").filter((x) => x.f % 100 === 0), frames: t.map((x) => [x.f, Math.round(x.ms), x.calls]), errors: [...new Set((log.match(/(THREE\.[^\n]{0,200}|WebGL[^\n]{0,160}(?:error|warning|lost)[^\n]{0,160})/gi) || []))].slice(0, 20) };
  fs.writeFileSync(P(`${name}_report.json`), JSON.stringify(report)); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", P(`${name}.mp4`), "-i", MIX, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", P(`${name}_sound.mp4`)]); fs.rmSync(P(`${name}.mp4`));
  console.log(`done in ${report.seconds} s, ${report.median_ms} ms a frame. Attach out/whisper/${name}_sound.mp4 and out/whisper/${name}_report.json`);
});
