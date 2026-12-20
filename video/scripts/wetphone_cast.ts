// Cast and prop sheet of the wetphone short -> out/wetphone_cast.png (a 2D design sheet, not a video render).
//   npx esbuild scripts/wetphone_cast.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --outfile=out/wetphone_cast.cjs && node out/wetphone_cast.cjs
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "fs";
import { Pen, bodyFront, bodySide, FrontOpts, OverInfo } from "../src/shared/actor/toon";
import * as D from "../src/videos/wetphone/stoon";
const ov = (fn: (p: Pen, g: OverInfo) => void): Partial<FrontOpts> => ({ noArms: true, over: (p, g, l) => { if (l === "body") fn(p, g); } });
const people: [string, (p: Pen) => void][] = [
  ["hero tap", (p) => bodyFront(p, D.HERO, { mode: "stand", expr: "neutral", look: -0.2, headTilt: -8, ...ov((pp, g) => { const L: [number, number] = [300 - 4 * g.u, g.chin + 1.12 * g.HH]; D.reach(pp, g, 0, [L[0] - 10 * g.u, L[1] + 6 * g.u], false); D.palm(pp, L, g.u, g.skin, 1); D.phoneHeld(pp, g, 1, [300 + 6 * g.u, g.chin + 0.8 * g.HH], "dead", { wet: 1, size: 0.9 }); }) })],
  ["hero hold wet / palm", (p) => bodyFront(p, D.HERO, { mode: "stand", expr: "doubt", look: -0.7, ...ov((pp, g) => { D.phoneHeld(pp, g, 1, [300 + 30 * g.u, g.chin + 0.55 * g.HH], "dead", { wet: 1, rot: 0.1 }); const P: [number, number] = [300 - 95 * g.u, g.chin + 0.55 * g.HH]; D.reach(pp, g, 0, P, false); D.palm(pp, P, g.u, g.skin, -1); }) })],
  ["hero cross smug", (p) => bodyFront(p, D.HERO, { mode: "stand", expr: "smug", gesture: { name: "cross", k: 1 } })],
  ["hero letting go", (p) => bodyFront(p, D.HERO, { mode: "stand", expr: "shock", ...ov((pp, g) => { for (const sd of [0, 1] as const) { const H: [number, number] = [300 + (sd ? 1 : -1) * 50 * g.u, g.chin + 1.2 * g.HH]; D.reach(pp, g, sd, H, false); D.palm(pp, H, g.u, g.skin, sd ? 1 : -1); } }) })],
  ["buddy wet worry", (p) => bodyFront(p, D.BUDDY, { mode: "stand", expr: "worry", ...ov((pp, g) => { D.phoneHeld(pp, g, 1, [300 + 26 * g.u, g.chin + 0.6 * g.HH], "dead", { wet: 1, rot: 0.15 }); D.reach(pp, g, 0, [300 - 36 * g.u, g.hip]); }) })],
  ["buddy laugh point", (p) => bodyFront(p, D.BUDDY, { mode: "stand", expr: "laugh", gesture: { name: "point", k: 1, side: -1 } })],
  ["buddy smug talk", (p) => bodyFront(p, D.BUDDY, { mode: "stand", expr: "smug", talk: "wide", gesture: { name: "wag", k: 1, side: -1, t: 0.3 } })],
  ["buddy dig (rice phone)", (p) => bodyFront(p, D.BUDDY, { mode: "stand", expr: "dazed", headTilt: 9, ...ov((pp, g) => { D.phoneHeld(pp, g, 0, [300 - 20 * g.u, g.chin + 0.55 * g.HH], "rice", { grains: 2 }); D.reach(pp, g, 1, [300 + 34 * g.u, g.hip]); }) })],
  ["buddy seated plug", (p) => bodyFront(p, D.BUDDY, { mode: "rise", pose: 0, seat: 0.75, expr: "pained", ...ov((pp, g) => { const H: [number, number] = [300 - 6 * g.u, g.chin + 0.62 * g.HH]; D.phoneHeld(pp, g, 1, H, "dead"); D.reach(pp, g, 0, [H[0] - 4 * g.u, H[1] + 14 * g.u]); }) })],
  ["buddy shirt call", (p) => bodyFront(p, D.BUDDY_SHIRT, { mode: "rise", pose: 0, seat: 0.75, expr: "nervous", talk: "small", ...ov((pp, g) => { D.tie(pp, g); D.phoneHeld(pp, g, 1, [300 + 22 * g.u, g.chin + 0.48 * g.HH], "call", { size: 1.05, rot: -0.08 }); D.reach(pp, g, 0, [300 - 36 * g.u, g.chin + 1.05 * g.HH]); }) })],
  ["buddy eat", (p) => bodyFront(p, D.BUDDY, { mode: "rise", pose: 0, seat: 0.75, expr: "angry", ...ov((pp, g) => D.bowlEat(pp, g, 0.9)) })],
  ["buddy run", (p) => bodySide(p, D.BUDDY, { mode: "run", phase: 0.3, expr: "worry" })],
  ["shoe pour", (p) => bodyFront(p, D.BUDDY, { mode: "stand", expr: "smug", look: -0.5, ...ov((pp, g) => D.shoeDemo(pp, g, 1, 0.6, 0, 0.3)) })],
  ["shoe flip", (p) => bodyFront(p, D.BUDDY, { mode: "stand", expr: "doubt", headTilt: 8, ...ov((pp, g) => D.shoeDemo(pp, g, 1, 1, 1, 0.3)) })],
  ["buddy pj dig", (p) => bodyFront(p, D.BUDDY_PJ, { mode: "stand", expr: "pained", ...ov((pp, g) => { D.phoneHeld(pp, g, 0, [300 - 20 * g.u, g.chin + 0.55 * g.HH], "rice", { grains: 2 }); D.reach(pp, g, 1, [300 + 34 * g.u, g.hip]); }) })],
  ["guest pour", (p) => bodyFront(p, D.GUESTS[0], { mode: "stand", expr: "grin", look: 0.7, ...ov((pp, g) => { D.bagPour(pp, g, 1); }) })],
  ...D.GUESTS.map((o, i) => [`guest${i}`, (p: Pen) => bodyFront(p, o, { mode: "stand", expr: i % 2 ? "laugh" : "joy", gesture: { name: i % 2 ? "up" : "clap", k: 1, t: 0.2 } })] as [string, (p: Pen) => void]),
];
const props: [string, number, number, (p: Pen) => void][] = [
  ["phone dead/wet", 300, 500, (p) => D.phone2D(p, [150, 250], 400, 0.2, "dead", 1, 0, 3)],
  ["phone morning", 300, 500, (p) => D.phone2D(p, [150, 250], 420, 0, "morning")],
  ["phone call", 300, 500, (p) => D.phone2D(p, [150, 250], 420, 0, "call")],
  ["phone rice", 300, 500, (p) => D.phone2D(p, [150, 250], 400, 0, "rice", 0, 3)],
  ["note", 400, 400, D.stickyNote], ["label", 500, 360, D.riceLabel], ["clock", 256, 256, D.clockFace],
  ["view day", 600, 500, (p) => D.windowView(p, "day")], ["view night", 600, 500, (p) => D.windowView(p, "night")], ["view dawn", 600, 500, (p) => D.windowView(p, "dawn")],
  ["sneaker", 600, 360, (p) => D.sneaker(p, 1, 1, 0.3)], ["bucket", 300, 300, (p) => D.sandBucket(p, 0.8)], ["kc", 500, 400, (p) => D.kcPeek(p, 1)],
  ["explainer .3", 1000, 1000, (p) => D.explainer(p, 0.3)], ["explainer 1", 1000, 1000, (p) => D.explainer(p, 1)],
  ["grains", 400, 400, (p) => D.grainsFx(p, 0.5)], ["flick", 300, 300, (p) => D.flickFx(p, 0.5)], ["breeze", 600, 300, (p) => { p.g.fillStyle = "#6a8ab8"; p.g.fillRect(0, 0, 600, 300); D.breezeFx(p, 0.4); }],
  ["stream", 200, 600, (p) => D.riceStream(p, 0.3)], ["drips", 200, 400, (p) => D.dripsFx(p, 0.4)],
];
const CW = 300, CH = 480, COLS = 9, K = (CH - 30) / 1000;
const r1 = Math.ceil(people.length / COLS), r2 = Math.ceil(props.length / COLS);
const cv = createCanvas(CW * COLS, CH * (r1 + r2)), g = cv.getContext("2d") as unknown as CanvasRenderingContext2D;
g.fillStyle = "#a8d8f0"; g.fillRect(0, 0, CW * COLS, CH * (r1 + r2));
people.forEach(([t, d], i) => { const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH; g.save(); g.translate(x + (CW - 600 * K) / 2, y + 26); g.scale(K, K); d(new Pen(g)); g.restore(); g.fillStyle = "#000"; g.font = "16px sans-serif"; g.fillText(t, x + 6, y + 18); });
props.forEach(([t, w, h, d], i) => { const x = (i % COLS) * CW, y = (r1 + Math.floor(i / COLS)) * CH, k = Math.min((CW - 20) / w, (CH - 40) / h); g.save(); g.translate(x + (CW - w * k) / 2, y + 30); g.scale(k, k); d(new Pen(g)); g.restore(); g.fillStyle = "#000"; g.font = "16px sans-serif"; g.fillText(t, x + 6, y + 18); });
mkdirSync("out", { recursive: true }); writeFileSync("out/wetphone_cast.png", cv.toBuffer("image/png"));
