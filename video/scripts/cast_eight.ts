// Design sheets of the recurring cast (drawings only, no video render). From video/:
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/cast_eight.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/cast_eight.cjs && node -r ./scripts/canvas_shim.cjs out/cast_eight.cjs
// Writes ../skill/cast/cast_sheet.png (all eight, with phone-size heads) and ../skill/cast/<name>.png (five views, faces, gestures, colours).
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "fs";
import { Pen, FrontOpts, SideOpts, INK } from "../src/shared/actor/rig/toon";
import { CAST, CastChar, castFront, castSide } from "../src/shared/cast";

GlobalFonts.registerFromPath(process.cwd() + "/public/fonts/Montserrat-VF.ttf", "M");
const OUT = process.cwd() + "/../skill/cast"; mkdirSync(OUT, { recursive: true });
type G = any; type F = (p: Pen) => void;
/** the region (x0, y0, width w) of the 600x1000 design box placed at (dx, dy), dw wide */
const place = (g: G, draw: F, x0: number, y0: number, w: number, dx: number, dy: number, dw: number) => { const k = dw / w; g.save(); g.translate(dx - x0 * k, dy - y0 * k); g.scale(k, k); draw(new Pen(g)); g.restore(); };
const fr = (c: CastChar, o: FrontOpts = {}): F => (p) => castFront(p, c, o), sd = (c: CastChar, o: SideOpts = {}): F => (p) => castSide(p, c, o);
const text = (g: G, t: string, x: number, y: number, size: number, w = 600, col = "#6a5a62", al = "center") => { g.fillStyle = col; g.font = `${w} ${size}px M`; g.textAlign = al; g.fillText(t, x, y); };
const clipBox = (g: G, x: number, y: number, w: number, h: number, fn: () => void) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); };
const TRADE: Record<string, string> = { King: "tiny crooked crown, robe without pockets", Chancellor: "round glasses, collar up to the ears", General: "level cap, very small medals", "Prime Minister": "ginger curls, banana phone", Queen: "enormous hat, sleeps standing up", Emperor: "sleek long coat, bunny slippers", Duchess: "dramatic eyebrows, purse of old coupons", President: "suit too big, giant calculator" };

{
  const W = 3200, H = 1960, cv = createCanvas(W, H), g = cv.getContext("2d") as G;
  g.fillStyle = "#f3ecdd"; g.fillRect(0, 0, W, H);
  text(g, "THE LEADERS", 70, 120, 72, 900, INK, "left"); text(g, "eight invented recurring characters, same rig and proportions as Roshan", 72, 168, 30, 600, "#6a5a62", "left");
  g.fillStyle = "#d8cdb8"; g.fillRect(60, 1010, W - 120, 5);
  CAST.forEach((c, i) => {
    const x = 60 + i * 385; place(g, fr(c), 72, 90, 456, x, 180, 385); const [a, b] = TRADE[c.name].split(", ");
    text(g, c.name, x + 192, 1076, 40, 800, INK); text(g, a, x + 192, 1114, 21); text(g, b, x + 192, 1142, 21);
    clipBox(g, x, 1190, 385, 470, () => place(g, fr(c, { turn: i % 2 ? -1 : 1 }), 30, 60, 540, x + 4, 1200, 377)); place(g, fr(c), 60, 60, 480, x + 142, 1740, 100);
  });
  text(g, "phone size", 72, 1720, 26, 700, "#6a5a62", "left");
  writeFileSync(`${OUT}/cast_sheet.png`, cv.toBuffer("image/png"));
}
for (const c of CAST) {
  const W = 2400, H = 1660, cv = createCanvas(W, H), g = cv.getContext("2d") as G;
  g.fillStyle = "#f3ecdd"; g.fillRect(0, 0, W, H);
  text(g, c.name.toUpperCase(), 60, 104, 64, 900, INK, "left"); text(g, TRADE[c.name], 62, 148, 28, 600, "#6a5a62", "left");
  const V: [string, F][] = [["front", fr(c)], ["3/4", fr(c, { turn: 1 })], ["side", sd(c)], ["3/4 rear", fr(c, { back: true, turn: 1 })], ["rear", fr(c, { back: true })]];
  V.forEach(([n, d], i) => { const x = 40 + i * 465; place(g, d, 40, 40, 520, x, 170, 460); text(g, n, x + 230, 1050, 28, 700); });
  g.fillStyle = "#d8cdb8"; g.fillRect(60, 1000, W - 120, 5);
  (["neutral", "joy", "worry", "shock", "angry", "smug"] as const).forEach((e, i) => { const x = 40 + i * 232; clipBox(g, x, 1080, 226, 236, () => place(g, fr(c, { expr: e }), 70, 70, 460, x, 1080, 226)); text(g, e, x + 113, 1344, 22); });
  (["neutral", "laugh", "doubt", "wow", "pained", "nervous"] as const).forEach((e, i) => { const x = 40 + i * 232; clipBox(g, x, 1366, 226, 236, () => place(g, i % 2 ? sd(c, { expr: e }) : fr(c, { expr: e, turn: i === 2 ? -1 : 1 }), 70, 70, 460, x, 1366, 226)); text(g, e, x + 113, 1630, 22); });
  const act: [string, F][] = [["point", fr(c, { gesture: { name: "point", k: 1 }, turn: 0.6 })], ["cross", fr(c, { gesture: { name: "cross", k: 1 } })], ["walk", sd(c, { mode: "walk", phase: 0.1, stride: 0.72 })], ["shrug, tilted", fr(c, { gesture: { name: "shrug", k: 1 }, tilt: 5, headTilt: 7 })]];
  act.forEach(([n, d], i) => { const x = 1440 + i * 232; place(g, d, 20, 20, 560, x - 6, 1080, 244); text(g, n, x + 113, 1530, 22); });
  writeFileSync(`${OUT}/${c.name.toLowerCase().replace(" ", "_")}.png`, cv.toBuffer("image/png"));
}
console.log("sheets in skill/cast");
