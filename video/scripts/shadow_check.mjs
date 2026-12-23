// node scripts/shadow_check.mjs [--before]     characters throw the shadow of their drawing: poses, overlaps, sun, candle, walking people, moving light. --before = with the old caster, for comparison
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import esbuild from "esbuild";
const js = (await esbuild.build({ entryPoints: ["scripts/shadow_check.ts"], bundle: true, write: false, format: "iife", logLevel: "error", alias: { remotion: path.resolve("scripts/remotion_stub.ts"), three: path.resolve("node_modules/three") } })).outputFiles[0].text, dir = fs.mkdtempSync(path.join(fs.realpathSync("/tmp"), "shadow-")), page = path.join(dir, "p.html"), before = process.argv.includes("--before");
fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><body><script>window.BEFORE=${before}</script><script>${js.replace(/<\/script/g, "<\\/script")}</script>`);
const chrome = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/opt/google/chrome/chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p)), r = spawnSync(chrome, ["--headless=new", "--no-first-run", "--user-data-dir=" + path.join(dir, "u"), ...(process.platform === "linux" ? ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : []), "--virtual-time-budget=600000", "--dump-dom", "file://" + page], { encoding: "utf8", maxBuffer: 1e9, timeout: 560000 });
const m = (r.stdout || "").match(/<pre id="r">([\s\S]*?)<\/pre>/), t = m ? m[1] : "no answer: " + (r.stderr || "").slice(-800); console.log(t); fs.rmSync(dir, { recursive: true, force: true }); process.exit(!before && /FAIL|EXCEPTION|no answer/.test(t) ? 1 : 0);
