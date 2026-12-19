// Design sheet of the eyecows animals and cast -> out/eyecows_sheet.png (a 2D design sheet, not a video render).
//   npx esbuild scripts/eyecows_sheet.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --outfile=out/eyecows_sheet.cjs && node out/eyecows_sheet.cjs
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "fs";
import { Pen } from "../src/shared/actor/toon";
import * as A from "../src/videos/eyecows/animals";
import * as D from "../src/videos/eyecows/stoon";
const cells: [string, number, number, (p: Pen) => void][] = [
  ["rear good", A.REAR_W, A.REAR_H, (p) => A.cowRear(p, { coat: 0, eyes: "good" })],
  ["rear half turn", A.REAR_W, A.REAR_H, (p) => A.cowRear(p, { coat: 1, eyes: "half", paintK: 0.6, head: "turn", face: "bored", tail: 0.4 })],
  ["rear cross", A.REAR_W, A.REAR_H, (p) => A.cowRear(p, { coat: 3, eyes: "cross", tail: -0.3 })],
  ["rear wink", A.REAR_W, A.REAR_H, (p) => A.cowRear(p, { coat: 4, eyes: "wink", head: "turn", face: "shock" })],
  ["side", A.SIDE_W, A.SIDE_H, (p) => A.cowSide(p, { coat: 2, eyes: "good" })],
  ["side graze", A.SIDE_W, A.SIDE_H, (p) => A.cowSide(p, { coat: 5, eyes: "none", graze: 1 })],
  ["lion stalk", A.LS_W, A.LS_H, (p) => A.lionStalk(p, { phase: 0.2 })],
  ["lion sil", A.LS_W, A.LS_H, (p) => { p.g.fillStyle = "#24305a"; p.g.fillRect(0, 0, A.LS_W, A.LS_H); A.lionStalk(p, { phase: 0.6, sil: true }); }],
  ["lion sit", A.LF_W, A.LF_H, (p) => A.lionSit(p, { expr: "confused", tilt: 0.15 })],
  ["lion lie", A.LL_W, A.LL_H, (p) => A.lionLie(p, { expr: "lick", lick: 1 })],
  ["eyes night", 400, 200, (p) => { p.g.fillStyle = "#3a4a70"; p.g.fillRect(0, 0, 400, 200); A.glowEyes(p, 0, 1, 100, true); }],
  ["eyes day", 400, 200, (p) => { p.g.fillStyle = "#8a7a3a"; p.g.fillRect(0, 0, 400, 200); A.glowEyes(p, 0, 0.9, 100, false); }],
  ["kc peek", 500, 400, (p) => { D.kcPeek(p, 1); }],
  ["board", 600, 760, (p) => D.missingBoard(p)],
  ["explainer", 1000, 1000, (p) => D.explainer(p, 0.6, true)],
  ["bell+rope", 500, 400, (p) => { D.cowbell(p); p.g.translate(300, 0); D.brokenRope(p, 0.4); }],
  ["top", 700, 700, (p) => { A.cowTop(p, 250, 380, 1, 0, true); A.lionTop(p, 560, 500, 0.8, 2.5); }],
];
const CW = 420, CH = 420, COLS = 4, rows = Math.ceil(cells.length / COLS);
const cv = createCanvas(CW * COLS, CH * rows), g = cv.getContext("2d") as unknown as CanvasRenderingContext2D;
g.fillStyle = "#cfe3c4"; g.fillRect(0, 0, CW * COLS, CH * rows);
cells.forEach(([t, w, h, d], i) => {
  const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH, k = Math.min((CW - 20) / w, (CH - 40) / h);
  g.save(); g.translate(x + (CW - w * k) / 2, y + 30); g.scale(k, k); d(new Pen(g)); g.restore();
  g.fillStyle = "#000"; g.font = "18px sans-serif"; g.fillText(t, x + 8, y + 20);
});
mkdirSync("out", { recursive: true }); writeFileSync("out/eyecows_sheet.png", cv.toBuffer("image/png"));
