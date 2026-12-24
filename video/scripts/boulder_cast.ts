// Sheet of the cast (drawings only, no render) -> out/boulder_cast.png
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { Pen, bodyFront, bodySide } from "../src/shared/actor/rig/toon";
import { drawMascot } from "../src/shared/mascot";
import { FOLK, LADY, MAYOR, STRONG, drawOx } from "../src/videos/boulder/people";
type Fn = (g: Pen) => void; const f = (o: any, x: any): Fn => (g) => bodyFront(g, o, { mode: "stand", seed: 3, ...x }), s = (o: any, x: any): Fn => (g) => bodySide(g, o, { mode: "stand", stance: 24, seed: 3, ...x });
const cells: [string, Fn][] = [["lady", f(LADY, { turn: -1, expr: "smile" })], ["lady side", s(LADY, { expr: "neutral" })], ["lady back", f(LADY, { back: true, turn: 1 })], ["mayor", f(MAYOR, { turn: 1, expr: "smug", gesture: { name: "point", k: 1 } })], ["mayor laugh", f(MAYOR, { expr: "laugh", gesture: { name: "hips", k: 1 } })], ["mayor side", s(MAYOR, { expr: "angry" })], ["strong", f(STRONG, { expr: "grin", gesture: { name: "hips", k: 1 } })], ["strong side", s(STRONG, { expr: "stern" })], ...FOLK.map((o, i) => [`folk ${i}`, f(o, { expr: "laugh", turn: i % 2 ? 1 : -1 })] as [string, Fn]), ["ox", (g) => drawOx(g, { coat: 0, step: 0.2, amp: 1, eye: "strain", puff: 0.4 })], ["ox 2", (g) => drawOx(g, { coat: 1, step: 0.6, amp: 1, low: 0.9, eye: "wide" })], ["KC", (g) => drawMascot(g.g, { pose: "hero", expr: "shock", wind: 0.4 } as any)]];
const C = 9, W = 240, H = 400, cv = createCanvas(W * C, H * Math.ceil(cells.length / C)), c = cv.getContext("2d"); c.fillStyle = "#9fb2c6"; c.fillRect(0, 0, cv.width, cv.height);
cells.forEach(([n, fn], i) => { const t = createCanvas(600, 1000); fn(new Pen(t.getContext("2d") as never)); c.drawImage(t, (i % C) * W, Math.floor(i / C) * H, W, H); c.fillStyle = "#111"; c.font = "14px sans-serif"; c.fillText(n, (i % C) * W + 6, Math.floor(i / C) * H + 16); });
writeFileSync("out/boulder_cast.png", cv.toBuffer("image/png"));
