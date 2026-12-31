// Design sheet of the 3D-look Roshan (flat canvas, not a video render) -> ../skill/roshan_3d.png, and out/roshan3d_check.png (more poses, to check). From video/:
//   npx esbuild scripts/roshan3d_sheet.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --outfile=out/roshan3d_sheet.cjs && node -r ./scripts/canvas_shim.cjs out/roshan3d_sheet.cjs
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "fs";
import { Pen, FrontOpts, SideOpts } from "../src/shared/actor/rig/toon";
import { roshan3dFront, roshan3dSide } from "../src/shared/roshan3d";
import { drawArm } from "../src/shared/props/hold";
mkdirSync("out", { recursive: true });
GlobalFonts.registerFromPath(process.cwd() + "/public/fonts/Montserrat-VF.ttf", "M");
type G = any;
/** the character on his own transparent canvas (as on his card in a short), region (x0, y0, w, h) of the 600 x 1000 box, placed dw wide */
const put = (g: G, draw: (p: Pen) => void, x0: number, y0: number, w: number, h: number, dx: number, dy: number, dw: number) => {
  const k = dw / w, c = createCanvas(Math.round(dw), Math.round(h * k)), q = c.getContext("2d") as G; q.scale(k, k); q.translate(-x0, -y0); draw(new Pen(q)); g.drawImage(c, dx, dy);
};
const F = (o: FrontOpts = {}) => (p: Pen) => roshan3dFront(p, o);
const S = (o: SideOpts = {}) => (p: Pen) => roshan3dSide(p, { stance: 24, ...o });
const ground = (g: G, x: number, y: number, r: number) => { g.save(); g.translate(x, y); g.scale(1, 0.16); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, "rgba(30,26,50,0.5)"); q.addColorStop(0.6, "rgba(30,26,50,0.18)"); q.addColorStop(1, "rgba(30,26,50,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); };
const bg = (g: G, W: number, H: number) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#4f78c4"); q.addColorStop(1, "#d9b3cf"); g.fillStyle = q; g.fillRect(0, 0, W, H); };
const label = (g: G, t: string, x: number, y: number) => { g.fillStyle = "#1d1a2c"; g.font = "600 24px M"; g.textAlign = "center"; g.fillText(t, x, y); };
{
  const W = 2400, H = 1900, c = createCanvas(W, H), g = c.getContext("2d") as G; bg(g, W, H);
  ground(g, 390, 1235, 260); put(g, F({ expr: "worry", gesture: { name: "shrug", k: 1 } }), 0, 0, 600, 1000, 20, 20, 745);
  const T: [string, (p: Pen) => void][] = [["front", F()], ["3/4", F({ turn: 1, expr: "smile" })], ["side", S()], ["3/4 rear", F({ back: true, turn: 1 })], ["rear", F({ back: true })]];
  T.forEach(([n, d], i) => { const x = 790 + i * 320; ground(g, x + 160, 566, 100); put(g, d, 50, 40, 500, 960, x, 30, 285); label(g, n, x + 145, 620); });
  (["worry", "shock", "joy", "angry", "smug", "laugh", "pained", "doubt", "wow", "nervous"] as FrontOpts["expr"][]).forEach((e, i) => {
    const x = 800 + (i % 5) * 320, y = 650 + Math.floor(i / 5) * 320; put(g, F({ expr: e, turn: i % 5 === 4 ? 0.8 : i % 5 === 2 ? -0.6 : 0 }), 60, 50, 480, 480, x + 10, y, 270); label(g, String(e), x + 145, y + 300);
  });
  // walk, run, gestures
  const A: [string, (p: Pen) => void][] = [["walk", S({ mode: "walk", phase: 0.05, stride: 0.72 })], ["walk", S({ mode: "walk", phase: 0.3, stride: 0.72 })], ["run", S({ mode: "run", phase: 0.1, stride: 0.72, expr: "shock" })], ["hips", F({ expr: "angry", gesture: { name: "hips", k: 1 } })], ["point", F({ turn: 0.8, expr: "joy", gesture: { name: "point", k: 1 } })], ["facepalm", F({ expr: "pained", gesture: { name: "facepalm", k: 1 } })], ["up", F({ expr: "laugh", gesture: { name: "up", k: 1 } })]];
  A.forEach(([n, d], i) => { const x = 40 + i * 335; ground(g, x + 160, 1848, 100); put(g, d, 0, 0, 600, 1000, x, 1320, 325); label(g, n, x + 40, 1360); });
  writeFileSync("../skill/roshan_3d.png", c.toBuffer("image/png"));
}
{ // every other body mode, two walk poses with a planted foot, a prop: to check, not for the sheet
  const W = 2200, H = 900, c = createCanvas(W, H), g = c.getContext("2d") as G; bg(g, W, H);
  const A: [string, (p: Pen) => void][] = [["sit", F({ mode: "sit" })], ["rise", F({ mode: "rise", pose: 0.4 })], ["fall", F({ mode: "fall", expr: "shock" })], ["march", F({ mode: "march", phase: 0.2 })], ["march rear", F({ mode: "march", phase: 0.2, back: true, turn: 0.6 })], ["swing", S({ mode: "swing", pose: 0.4 })], ["push", S({ mode: "push", pose: 1, expr: "angry" })],
    ["talk", F({ expr: "joy", talk: "wide", blink: 0.5 })], ["phone", F({ expr: "worry", prop: "phone", gesture: { name: "palm", k: 1 } })], ["over", F({ turn: -1, over: (p, i, l) => { if (l === "body") drawArm(p, i, i.sh[1], [470, 420], {}); } })]];
  A.forEach(([n, d], i) => { put(g, d, 0, 0, 600, 1000, 10 + (i % 10) * 217, 60 + (i % 2) * 380, 240); label(g, n, 110 + i * 217, 40); });
  writeFileSync("out/roshan3d_check.png", c.toBuffer("image/png"));
}
