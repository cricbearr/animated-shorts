// Design sheet of the Golmaal Dham cast (src/shared/society/cast.ts) -> out/cast_sheet.png. Like actor_sheet.ts: a 2D
// canvas sheet for checking designs, not a video render.
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/cast_sheet.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/cast_sheet.cjs && node out/cast_sheet.cjs   (run from video/)
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "fs";
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts } from "../src/shared/actor/toon";
import { SCHEMER, SECRETARY, SHOPKEEPER, CastMember } from "../src/shared/society/cast";

const CW = 230, CH = 400, K = CW / 600;
type Cell = [string, (p: Pen) => void];
const F = (m: CastMember, fo: FrontOpts): ((p: Pen) => void) => (p) => bodyFront(p, m.outfit, { mode: "stand", seed: m.seed, ...fo });
const S = (m: CastMember, so: SideOpts): ((p: Pen) => void) => (p) => bodySide(p, m.outfit, { mode: "stand", seed: m.seed, ...so });
const row = (name: string, m: CastMember, signature: FrontOpts): { title: string; cells: Cell[] } => ({
  title: `${name}  "${m.catchphrase}"`,
  cells: [
    ["neutral", F(m, {})],
    ["catchphrase", F(m, { talk: "wide", ...signature })],
    ["stern + point", F(m, { expr: "stern", talk: "teeth", gesture: { name: "point", k: 1 } })],
    ["shock", F(m, { expr: "shock", gesture: { name: "up", k: 1 } })],
    ["grin", F(m, { expr: "grin" })],
    ["seated", F(m, { mode: "rise", pose: 0 })],
    ["rising", F(m, { mode: "rise", pose: 0.5 })],
    ["side", S(m, {})],
    ["side walk", S(m, { mode: "walk", phase: 0.15 })],
    ["side run", S(m, { mode: "run", phase: 0.55, expr: "nervous" })],
  ],
});
const rows = [
  row("SCHEMER (Jugnu)", SCHEMER, { expr: "smile", gesture: { name: "shrug", k: 1 } }),
  row("SECRETARY (Saxena-ji)", SECRETARY, { expr: "stern", prop: "book", gesture: { name: "wag", k: 1, side: -1, t: 0.05 } }),
  row("SHOPKEEPER (Lala)", SHOPKEEPER, { expr: "pained", gesture: { name: "facepalm", k: 1 } }),
];
const W = 10 * CW + 40, H = rows.length * (CH + 46) + 20;
const c = createCanvas(W, H), g = c.getContext("2d") as any;
g.fillStyle = "#f6efe0"; g.fillRect(0, 0, W, H);
rows.forEach((r, ri) => {
  const y0 = 14 + ri * (CH + 46);
  g.fillStyle = "#241726"; g.font = "bold 20px sans-serif"; g.fillText(r.title, 20, y0 + 18);
  g.fillStyle = "#d8cdb8"; g.fillRect(20, y0 + 24 + CH - 8, W - 40, 3);
  r.cells.forEach(([name, draw], ci) => {
    const x = 20 + ci * CW;
    g.save(); g.translate(x, y0 + 24 + (CH - 1000 * K)); g.scale(K, K); draw(new Pen(g)); g.restore();
    g.fillStyle = "#5a4a55"; g.font = "14px sans-serif"; g.fillText(name, x + 8, y0 + 24 + CH + 14);
  });
});
mkdirSync(process.cwd() + "/out", { recursive: true });
writeFileSync(process.cwd() + "/out/cast_sheet.png", c.toBuffer("image/png"));
console.log("wrote out/cast_sheet.png", W, H);
