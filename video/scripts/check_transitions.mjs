// Counts the transition moves of a whole short before it is rendered and lists each with its reason. The guideline comes from skill/DIRECTING.md: going over it is a warning.
//   node scripts/check_transitions.mjs <short>      e.g. eggdrop (the folder in src/videos), from video/
// remotion.config.ts runs it by itself before every `npx remotion render` and stops the render on an error (a move without a reason, or a shot list it can't see). Exit code: 0 fine or only warnings, 1 error.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), DOC = path.resolve(ROOT, "../skill/DIRECTING.md"), VIDEOS = path.join(ROOT, "src/videos"), tell = (level, t) => console.log(`${{ error: "ERROR  ", warning: "WARNING", ok: "ok     ", note: "note   " }[level]} ${t}`);
const load = async (file) => { const js = (await esbuild.build({ entryPoints: [file], bundle: true, write: false, platform: "node", format: "cjs", logLevel: "silent", absWorkingDir: ROOT, nodePaths: [path.join(ROOT, "node_modules")], alias: { remotion: path.join(ROOT, "scripts/remotion_stub.ts") }, loader: { ".png": "dataurl", ".glb": "dataurl", ".wav": "dataurl", ".mp3": "dataurl" } })).outputFiles[0].text, m = { exports: {} }; new Function("module", "exports", "require", js)(m, m.exports, createRequire(file)); return m.exports; };
const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []));
const isScene = (v) => !!v && typeof v === "object" && Array.isArray(v.shots) && typeof v.a === "number" && typeof v.b === "number";

/** every Scene a short's folder exports, by name, and the shot lists that were written but not exported */
const scenesOf = async (dir) => {
  const seen = new Set(), scenes = {}, hidden = [], put = (name, v) => { if (seen.has(v)) return; seen.add(v); let k = name; for (let i = 2; scenes[k]; i++) k = `${name} (${i})`; scenes[k] = v; };
  for (const f of files(dir)) { const src = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1"); if (!/\bScene\b[^;]*from\s*["'][^"']*render\/direct["']/.test(src)) continue;
    const lists = (src.match(/\bshots\s*:/g) || []).length; if (!lists) continue; const before = seen.size, m = await load(f);
    for (const [name, v] of Object.entries(m)) { if (isScene(v)) put(name, v); else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (isScene(x)) put(Array.isArray(v) ? `${name}[${k}]` : k, x); }
    if (seen.size - before < lists) hidden.push(`${path.relative(ROOT, f)} writes ${lists} shot list${lists > 1 ? "s" : ""} but exports ${seen.size - before} scene${seen.size - before === 1 ? "" : "s"}: export them all, or their moves can't be counted`); }
  return { scenes, hidden };
};
export const check = async (dir, { bench = false } = {}) => {
  const name = path.basename(dir), { readRules, validate, where } = await load(path.join(ROOT, "src/shared/render/limits.ts")); let rules; try { rules = readRules(fs.readFileSync(DOC, "utf8")); } catch (e) { tell("error", e.message); return 1; }
  let got; try { got = await scenesOf(dir); } catch (e) { tell("error", `${name}: its scenes can't be loaded: ${e.message.split("\n")[0]}`); return 1; }
  const { scenes, hidden } = got, count = Object.keys(scenes).length; for (const h of hidden) tell("error", h);
  if (!count) { if (!hidden.length) tell("note", `${name}: no scenes from the direction layer, so there is nothing to count. Camera moves written by hand are not checked.`); return hidden.length ? 1 : 0; }
  const r = validate(scenes, rules), errors = bench ? [] : r.issues.filter((x) => x.level === "error"), warnings = r.issues.filter((x) => x.level === "warning");
  console.log(`${name}: ${count} scene${count > 1 ? "s" : ""}, ${r.moves} transition move${r.moves === 1 ? "" : "s"} (guideline ${rules.most.move}), ${r.reveals} foreground reveal${r.reveals === 1 ? "" : "s"} (${rules.most.reveal})${bench ? ". A bench: listed only" : ""}`);
  r.found.forEach((m, i) => console.log(`   ${i + 1}. ${where(m)}: ${m.why || "NO REASON"}`)); for (const x of errors) tell("error", `${where(x.at)}: ${x.text}`); for (const x of warnings) tell("warning", `${where(x.at)}: ${x.text}`);
  if (!bench && !errors.length && !hidden.length) tell("ok", `${name}: every move has a reason${warnings.length ? `, ${warnings.length} thing${warnings.length > 1 ? "s" : ""} to review` : ""}`); return errors.length || hidden.length ? 1 : 0;
};
/** the same count as data, for the report a short's own render script writes: node scripts/check_transitions.mjs <short> --json */
export const report = async (dir) => { const { readRules, validate } = await load(path.join(ROOT, "src/shared/render/limits.ts")), rules = readRules(fs.readFileSync(DOC, "utf8")), { scenes } = await scenesOf(dir), r = validate(scenes, rules); return { count: r.moves, guideline: rules.most.move, reveals: r.reveals, moves: r.found.map((m) => ({ shot: m.shot, frame: m.frame, seconds: +(m.frame / 30).toFixed(1), kind: m.kind, reason: m.why })), warnings: r.issues.filter((x) => x.level === "warning").map((x) => `${x.at.shot}: ${x.text}`) }; };
/** the words of a `remotion render` command -> the folder it draws. Shorts are registered in src/Root.tsx; benches have an entry file of their own */
const folderOf = (words) => {
  const entry = words.find((w) => /\.tsx?$/.test(w)), own = entry && path.resolve(ROOT, entry) !== path.join(ROOT, "src/index.ts"); if (own) return { dir: path.dirname(path.resolve(ROOT, entry)), bench: true };
  const root = fs.readFileSync(path.join(ROOT, "src/Root.tsx"), "utf8"), comp = [...root.matchAll(/<(?:Composition|Still)\s+id="([^"]+)"\s+component=\{(\w+)\}/g)].find((m) => words.includes(m[1])); if (!comp) return null;
  const from = [...root.matchAll(/import\s*\{([^}]*)\}\s*from\s*"\.\/videos\/([^/"]+)\//g)].find((m) => m[1].split(",").some((x) => x.trim() === comp[2])); return from ? { dir: path.join(VIDEOS, from[2]) } : null;
};
const args = process.argv.slice(2);
if (args[0] === "--render") { const t = folderOf(args.slice(1)); if (!t) { tell("warning", "transition check: can't tell which short this renders, so its moves were not counted"); process.exit(0); } process.exit(await check(t.dir, t)); }
else if (args[0]) { const dir = fs.existsSync(path.join(VIDEOS, args[0])) ? path.join(VIDEOS, args[0]) : path.resolve(args[0]); if (!fs.existsSync(dir)) { tell("error", `there is no short called ${args[0]}`); process.exit(1); } if (args.includes("--json")) { console.log(JSON.stringify(await report(dir))); process.exit(0); } process.exit(await check(dir, { bench: fs.existsSync(path.join(dir, "index.ts")) })); }
else { console.log("node scripts/check_transitions.mjs <short>"); process.exit(1); }
