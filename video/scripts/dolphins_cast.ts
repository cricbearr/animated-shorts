// Drawings only (no render): the dolphins and his extras in "How to Find Your Way Home in Fog" -> out/dolphins_cast.png. From video/:
//   npx esbuild scripts/dolphins_cast.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --outfile=out/dolphins_cast.cjs && node -r ./scripts/canvas_shim.cjs out/dolphins_cast.cjs
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { Pen } from "../src/shared/actor/rig/toon";
import { BEST, BRIDE, GROOM, GUESTS, swimmer, upright } from "../src/videos/dolphins/dolphin";
type F = (g: Pen) => void;
const cells: [string, F][] = [
  ["groom calm", (g) => upright(g, GROOM, { turn: 0.5 })], ["groom hope", (g) => upright(g, GROOM, { mood: "hope", l: [180, 420], r: [420, 420], smile: 1 })], ["best angry yell", (g) => upright(g, BEST, { turn: -0.8, mood: "angry", mouth: 1, l: [90, 380], r: [500, 620], bend: -30 })], ["bored", (g) => upright(g, GUESTS[1], { mood: "bored", turn: 0.3 })], ["love", (g) => upright(g, GUESTS[4], { mood: "love", mouth: 0.4, l: [250, 520], r: [350, 520] })], ["cry", (g) => upright(g, GROOM, { mood: "cry", tears: true, mouth: 0.5, f: 12 })], ["shock", (g) => upright(g, BEST, { mood: "shock", mouth: 0.8, l: [150, 330], r: [450, 330] })], ["gulp", (g) => upright(g, GROOM, { mood: "squeeze", gulp: 560, turn: 0.4 })],
  ["bride", (g) => upright(g, BRIDE, { turn: -0.4, mood: "calm" })], ["shades", (g) => upright(g, GUESTS[2], { turn: 0.4, mouth: 0.3, bend: 40 })], ["happy", (g) => upright(g, GUESTS[7], { mood: "happy", mouth: 0.7, l: [120, 260], r: [480, 260], bend: -40 })], ["sly", (g) => upright(g, BEST, { mood: "sly", turn: 1 })],
  ["swim", (g) => swimmer(g, GROOM, { phase: 0 })], ["swim bend", (g) => swimmer(g, GUESTS[0], { phase: 1.5, bend: 1, mood: "happy" })], ["swim open", (g) => swimmer(g, BEST, { phase: 3, mouth: 1 })], ["swim angry", (g) => swimmer(g, GUESTS[4], { phase: 4.5, bend: -0.6, mood: "angry" })],
];
const CW = 300, CH = 500, N = 8, cv = createCanvas(CW * N, CH * Math.ceil(cells.length / N)), c = cv.getContext("2d"); c.fillStyle = "#c9dcdf"; c.fillRect(0, 0, cv.width, cv.height);
cells.forEach(([t, fn], i) => { const k = createCanvas(600, 1000); fn(new Pen(k.getContext("2d") as never)); c.drawImage(k, (i % N) * CW, Math.floor(i / N) * CH, CW, CH); c.fillStyle = "#111"; c.font = "18px sans-serif"; c.fillText(t, (i % N) * CW + 8, Math.floor(i / N) * CH + 18); });
writeFileSync("out/dolphins_cast.png", cv.toBuffer("image/png"));
