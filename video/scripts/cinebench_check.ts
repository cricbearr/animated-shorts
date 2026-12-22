// Headless check for the direction bench (no WebGL, no rendering): runs every frame, prints the shot plan, measures what covers a
// face or a subtitle, and draws a flat storyboard (scripts/storyboard.ts).
//   npx esbuild scripts/cinebench_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts \
//     --outfile=out/cinebench_check.cjs && node -r ./scripts/canvas_shim.cjs out/cinebench_check.cjs [frames | faces]   (from video/)
import * as THREE from "three";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { SB, kitLoader, shoot, sheet } from "./storyboard";
import { plan, project, shotAt as directedShot } from "../src/shared/render/direct";
import { soupWorld } from "../src/videos/soupbars/world";
import { shotAt } from "../src/videos/soupbars/story";
import { WORDS } from "../src/videos/soupbars/captions";
import { directedWorld } from "../src/videos/cinebench/world";
import { A, B, SCENE, bakerHead, camAt, jailerHead, momentsAt } from "../src/videos/cinebench/takes";

const load = kitLoader(resolve(__dirname, "../public/soupbars/kenney")), sun = new THREE.Vector3(-1, 0.22, -0.3).normalize(), { W, H } = SB;
const fresh = () => ({ scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(52, 9 / 16, 0.02, 1500) });

const storyboard = async (want: number[]) => {
  for (const [name, make] of [["now", soupWorld], ["directed", directedWorld]] as const) {
    if (process.env.ONLY && process.env.ONLY !== name) continue;
    const w = await make(load), { scene, cam } = fresh(), cells: { px: Uint8ClampedArray; label: string }[] = []; scene.add(w.root); let err = 0;
    for (let f = A; f < B; f++) { try { w.frame(f, cam, scene); } catch (e) { if (err++ < 3) console.log(name, f, String(e)); }
      if (want.includes(f)) cells.push({ px: shoot(w.root, cam, sun), label: `${(f / 30).toFixed(1)} s  f${f}  ${name === "now" ? "shot " + shotAt(f).id : directedShot(SCENE, f).id}` }); }
    writeFileSync(`out/cinebench_${name}.png`, sheet(cells)); console.log(name, "frames", B - A, "errors", err);
  }
  const p = plan(SCENE); console.table(p.rows.map(({ why, ...r }) => r)); p.notes.forEach((n) => console.log("look again:", n));
  let m = 0, fast = 0, top = 0; for (let f = A; f < B; f++) { const n = momentsAt(f).length; m += n; if (n > 1) fast++; top = Math.max(top, n); } console.log(`motion blur: ${fast} of ${B - A} frames, ${m} moments in all, at most ${top}`);
};

/** what covers eyes, brows, moustache and mouth, and what sits under the subtitle, per frame (share of the pixels) */
const faces = async () => {
  const w = await directedWorld(load), { scene, cam } = fresh(); scene.add(w.root); const step = Number(process.env.STEP ?? 2), out: string[] = [];
  for (let f = A; f < B; f += step) {
    w.frame(f, cam, scene); const c = camAt(f), all = shoot(w.root, cam, sun), row: string[] = [];
    const word = WORDS.filter((x) => x[1] <= f / 30).pop()!, half = Math.min(0.46, 0.028 * word[0].length + 0.01); // Montserrat 900 at 92 px: ~0.056 of the width per letter
    const cap = (x: number, y: number) => Math.abs(y / H - 0.7) < 0.03 && Math.abs(x / W - 0.5) < half;
    for (const [who, head] of [["jailer", jailerHead], ["baker", bakerHead(f)]] as const) {
      const p = project(c, head), card = w.cast[who]; if (p.z < 0.3 || Math.abs(p.x) > 0.95 || (who === "baker" && f < 372)) continue;
      const hide: THREE.Object3D[] = []; w.root.traverse((o: any) => { if (o.isMesh && o.visible && o !== card.card) { o.visible = false; hide.push(o); } });
      const own = shoot(w.root, cam, sun); hide.forEach((o) => (o.visible = true));
      const k = Math.tan((c.fov * Math.PI) / 360) * p.z, R = (0.3 / k) * (H / 2), cx = ((p.x + 1) / 2) * W, cy = ((1 - p.y) / 2) * H, at = (x: number, y: number) => (y * W + x) * 4;
      const m: number[][] = []; for (let y = Math.max(0, Math.round(cy - 0.2 * R)); y < Math.min(H, cy + 0.72 * R); y++) for (let x = Math.max(0, Math.round(cx - 0.6 * R)); x < Math.min(W, cx + 0.6 * R); x++) if (Math.hypot(x - cx, y - cy) < 0.74 * R) m.push([x, y]);
      const med = [0, 1, 2].map((q) => m.map(([x, y]) => own[at(x, y) + q]).sort((a, b) => a - b)[m.length >> 1]); // the skin
      const feat = m.filter(([x, y]) => Math.hypot(...[0, 1, 2].map((q) => own[at(x, y) + q] - med[q])) > 70);
      const hid = feat.filter(([x, y]) => [0, 1, 2].some((q) => Math.abs(own[at(x, y) + q] - all[at(x, y) + q]) > 12)).length, mouth = feat.filter(([, y]) => y > cy + 0.2 * R), mh = mouth.filter(([x, y]) => [0, 1, 2].some((q) => Math.abs(own[at(x, y) + q] - all[at(x, y) + q]) > 12)).length, cc = feat.filter(([x, y]) => cap(x, y)).length;
      row.push(`${who} face covered ${Math.round((100 * hid) / Math.max(1, feat.length))} % (mouth ${Math.round((100 * mh) / Math.max(1, mouth.length))} %), subtitle on features ${Math.round((100 * cc) / Math.max(1, feat.length))} %, head ${((2 * R) / H).toFixed(2)} of the height`);
    }
    if (w.cast.hand.card.visible) { const hd = w.cast.hand.card, was = hd.visible; hd.visible = false; const no = shoot(w.root, cam, sun); hd.visible = was; let n = 0, t = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cap(x, y)) { t++; const i = (y * W + x) * 4; if ([0, 1, 2].some((q) => Math.abs(no[i + q] - all[i + q]) > 12)) n++; } row.push(`jar behind the subtitle ${Math.round((100 * n) / t)} %`); }
    out.push(`f${f} ${directedShot(SCENE, f).id.padEnd(6)} "${word[0]}" ${momentsAt(f).length > 1 ? "(turning) " : ""}${row.join(" | ")}`);
  }
  console.log(out.join("\n"));
};
mkdirSync("out", { recursive: true });
(process.argv[2] === "faces" ? faces() : storyboard((process.argv[2] ?? "262,300,310,316,320,326,345,362,376,396,425,450,480,508,518,526,545,562,566,569,572,576,579,582,586,592,597,604").split(",").map(Number))).catch((e) => { console.error(e); process.exit(1); });
