// Drawings only (no render): the character look of 2026-12-27, black arms and hands + the rim highlight, before / after -> out/look_sheet.png. From video/:
//   npx esbuild scripts/look_sheet.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --outfile=out/look_sheet.cjs && node -r ./scripts/canvas_shim.cjs out/look_sheet.cjs
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { Pen, bodyFront, bodySide, LOOK, Outfit } from "../src/shared/actor/rig/toon";
import { ROSHAN, ROSHAN_TOAST, ROSHAN_SEED } from "../src/shared/roshan";
const A: Outfit = { build: "adult", skin: "#f4c9a6", hat: "hair", hair: "#5a3a26", jacket: "#e0803a", pants: "#3b4a6b", boots: "#3a2a22", armInk: true };
const B: Outfit = { build: "stout", skin: "#c99067", hat: "cap", cap: "#2f6fc0", hair: "#2a1d16", jacket: "#c8394a", pants: "#3b4152", boots: "#5a3b2a", moustache: "#2a201a", armInk: true };
const C: Outfit = { build: "adult", skin: "#ffe2c2", hat: "tophat", jacket: "#2f8f83", pants: "#4a4038", boots: "#2b2320", armInk: true };
const D: Outfit = { build: "adult", skin: "#ecd0b6", hat: "quiff", hair: "#1f1a22", jacket: "#7b5ac9", pants: "#3b3f52", boots: "#4a3426", armInk: true, vest: "#4d3a86" };
const E: Outfit = { build: "tall", skin: "#d9a273", hat: "turban", turban: { col: "#d8453c", jewel: "#ffd24a" }, jacket: "#f0e2c0", skirt: { col: "#f0e2c0", len: 0.45 }, pants: "#b98a4a", boots: "#7a4a2a", armInk: true };
const n = (o: Outfit): Outfit => ({ ...o, ...LOOK }), L = (d: number) => (d * Math.PI) / 180;
const R: Outfit = ROSHAN, rs = ROSHAN_SEED;
type F = (g: Pen) => void; const f = (o: Outfit, x: any): F => (g) => bodyFront(g, o, { mode: "stand", seed: 3, ...x }), s = (o: Outfit, x: any): F => (g) => bodySide(g, o, { mode: "stand", stance: 24, seed: 3, ...x });
const cells: [string, F][] = [
  ["before", f(A, { gesture: { name: "point", k: 1 } })], ["after", f(n(A), { gesture: { name: "point", k: 1 } })], ["before", f(B, { gesture: { name: "cross", k: 1 }, seed: 5 })], ["after", f(n(B), { gesture: { name: "cross", k: 1 }, seed: 5 })],
  ["top hat", f(n(C), { gesture: { name: "hips", k: 1 }, seed: 7, turn: 0.6 })], ["light from the right", f(n(C), { gesture: { name: "palm", k: 1 }, seed: 7, light: L(-45) })], ["quiff", f(n(D), { gesture: { name: "shrug", k: 1 }, seed: 9 })],
  ["turban", f(n(E), { gesture: { name: "count", k: 1 }, seed: 11 })], ["side walk", s(n(B), { mode: "walk", phase: 0.1, seed: 5 })], ["side point", s(n(D), { gesture: { name: "point", k: 1 }, seed: 9 })], ["rear", f(n(A), { back: true, turn: 0.6 })], ["facepalm", f(n(A), { gesture: { name: "facepalm", k: 1 } })],
  ["Roshan before", f(ROSHAN_TOAST, { seed: rs, gesture: { name: "shrug", k: 1 } })], ["Roshan now", f(R, { seed: rs, gesture: { name: "shrug", k: 1 } })], ["worry", f(R, { seed: rs, turn: 1, expr: "worry" })], ["point", f(R, { seed: rs, gesture: { name: "point", k: 1 } })], ["side walk", s(R, { seed: rs, mode: "walk", phase: 0.1, stride: 0.72 })], ["cross", f(R, { seed: rs, gesture: { name: "cross", k: 1 } })],
];
const CW = 380, CH = 634, N = 6, cv = createCanvas(CW * N, CH * Math.ceil(cells.length / N)), c = cv.getContext("2d"); c.fillStyle = "#8fb3cf"; c.fillRect(0, 0, cv.width, cv.height);
cells.forEach(([t, fn], i) => { const k = createCanvas(1200, 2000), g = k.getContext("2d"); g.scale(2, 2); fn(new Pen(g as never)); c.drawImage(k, (i % N) * CW, Math.floor(i / N) * CH, CW, CH); c.fillStyle = "#111"; c.font = "20px sans-serif"; c.fillText(t, (i % N) * CW + 12, Math.floor(i / N) * CH + 26); });
writeFileSync("out/look_sheet.png", cv.toBuffer("image/png")); console.log("wrote out/look_sheet.png");
