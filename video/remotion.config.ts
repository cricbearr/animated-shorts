// Before every render: count the short's transition moves over all its scenes (scripts/check_transitions.mjs, guideline in skill/DIRECTING.md). More moves than the guideline is a warning; a move without a stated reason stops the render.
import { spawnSync } from "node:child_process";
const at = process.argv.indexOf("render");
if (at > 0) { const r = spawnSync(process.execPath, ["scripts/check_transitions.mjs", "--render", ...process.argv.slice(at + 1)], { stdio: "inherit" }); if (r.status !== 0) throw new Error("Not rendered: the transition check found an error (above). The rules are in skill/DIRECTING.md."); }
