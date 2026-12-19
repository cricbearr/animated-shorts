// Cast sheet of the eyecows people with their held things -> out/eyecows_cast.png (a 2D design sheet, not a video render).
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "fs";
import { Pen, bodyFront, bodySide, FrontOpts, Outfit, OverInfo } from "../src/shared/actor/toon";
import * as D from "../src/videos/eyecows/stoon";
const ov = (fn: (p: Pen, g: OverInfo) => void): Partial<FrontOpts> => ({ noArms: true, over: (p, g, l) => { if (l === "body") fn(p, g); } });
const cells: [string, (p: Pen) => void][] = [
  ["farmer brush", (p) => bodyFront(p, D.FARMER, { mode: "stand", expr: "neutral", look: -0.6, ...ov((pp, g) => { D.brushHeld(pp, g, 0, [110, 560], 1); D.reach(pp, g, 1, [g.sh[1][0] + 12 * g.u, g.chin + g.HH], true); }) })],
  ["farmer count", (p) => bodyFront(p, D.FARMER, { mode: "stand", expr: "joy", gesture: { name: "count", k: 1 } })],
  ["neigh heave", (p) => bodyFront(p, D.NEIGHBOR, { mode: "stand", expr: "grump", ...ov((pp, g) => D.branchHeld(pp, g, 1)) })],
  ["neigh point talk", (p) => bodyFront(p, D.NEIGHBOR, { mode: "stand", expr: "smug", talk: "wide", gesture: { name: "point", k: 1, side: -1 } })],
  ["neigh laugh", (p) => bodyFront(p, D.NEIGHBOR, { mode: "stand", expr: "laugh", gesture: { name: "hips", k: 1 } })],
  ["neigh sneak", (p) => bodyFront(p, D.NEIGHBOR, { mode: "march", phase: 0.3, amp: 0.6, expr: "scheme", look: 0.5, ...ov((pp, g) => { D.brushHeld(pp, g, 1, [g.sh[1][0] + 40 * g.u, g.chin - 0.55 * g.HH], 1); D.bucketHeld(pp, g, 0, 0.3); }) })],
  ["kid moo", (p) => bodyFront(p, D.KID, { mode: "stand", expr: "joy", talk: "round", look: -0.8, ...ov((pp, g) => D.cupped(pp, g)) })],
  ["kid jar", (p) => bodyFront(p, D.KID, { mode: "stand", expr: "shock", look: 0.9, ...ov((pp, g) => { D.reach(pp, g, 0, [130, 640], true); D.reach(pp, g, 1, [g.sh[1][0] + 14 * g.u, g.chin + 0.4 * g.HH], true); }) })],
  ["mum side", (p) => bodySide(p, D.MUM, { mode: "stand", gesture: { name: "palm", k: 0.7 } })],
  ["mum front", (p) => bodyFront(p, D.MUM, { mode: "stand", expr: "stern", gesture: { name: "hips", k: 1 } })],
  ...D.VILLAGERS.map((o: Outfit, i) => [`vill${i}`, (p: Pen) => bodyFront(p, o, { mode: "stand", expr: i % 2 ? "laugh" : "grin", gesture: { name: i % 2 ? "point" : "hips", k: 1 } })] as [string, (p: Pen) => void]),
];
const CW = 300, CH = 480, COLS = 8, rows = Math.ceil(cells.length / COLS), K = (CH - 30) / 1000;
const cv = createCanvas(CW * COLS, CH * rows), g = cv.getContext("2d") as unknown as CanvasRenderingContext2D;
g.fillStyle = "#d8e8c8"; g.fillRect(0, 0, CW * COLS, CH * rows);
cells.forEach(([t, d], i) => { const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH; g.save(); g.translate(x + (CW - 600 * K) / 2, y + 26); g.scale(K, K); d(new Pen(g)); g.restore(); g.fillStyle = "#000"; g.font = "16px sans-serif"; g.fillText(t, x + 6, y + 18); });
mkdirSync("out", { recursive: true }); writeFileSync("out/eyecows_cast.png", cv.toBuffer("image/png"));
