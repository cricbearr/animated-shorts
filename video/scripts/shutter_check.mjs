// Runs scripts/shutter_check.ts in headless Chrome (from video/): node scripts/shutter_check.mjs [quick]. Test patterns only; pictures of them land in out/shutter/.
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import esbuild from "esbuild";
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const js = (await esbuild.build({ entryPoints: ["scripts/shutter_check.ts"], bundle: true, write: false, format: "iife", logLevel: "error", alias: { remotion: "./scripts/remotion_stub.ts" } })).outputFiles[0].text;
fs.mkdirSync("out/shutter", { recursive: true }); fs.writeFileSync("out/shutter/page.html", `<!doctype html><meta charset="utf-8"><body><script>${js.replace(/<\/script/g, "<\\/script")}</script>`);
const args = ["--headless=new", "--no-first-run", "--user-data-dir=" + fs.mkdtempSync("/tmp/shutter-"), ...(process.platform === "linux" ? ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : []), "--dump-dom", "file://" + fs.realpathSync("out/shutter/page.html") + (process.argv[2] === "quick" ? "#quick" : "")];
const r = spawnSync(CHROME, args, { encoding: "utf8", maxBuffer: 1e9, timeout: 900000 }), m = (r.stdout || "").match(/<pre id="r">([\s\S]*)<\/pre>/); if (!m) { console.error("no answer from Chrome", (r.stderr || "").slice(-1500)); process.exit(1); }
const { out, shots } = JSON.parse(m[1].replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&")); for (const [k, v] of Object.entries(shots)) fs.writeFileSync(`out/shutter/${k}.png`, Buffer.from(v.split(",")[1], "base64"));
console.log(out.join("\n")); process.exit(out.some((x) => x.startsWith("FAIL")) ? 1 : 0);
