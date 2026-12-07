// KC concept sheet -> skill/mascot_concept.png (a design sheet, not a video render).
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/mascot_sheet.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=/tmp/mascot_sheet.cjs && node /tmp/mascot_sheet.cjs   (run from video/)
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { drawMascot, MascotOpts, KC as KC1, KC_V2 } from "../src/shared/mascot";
// VARIANT=v2 draws the colour variant into skill/mascot_concept_v2.png
const V2 = process.env.VARIANT === "v2";
const KC = V2 ? KC_V2 : KC1;
const PAL = V2 ? { palette: KC_V2 } : {};
GlobalFonts.registerFromPath(process.cwd() + "/public/fonts/Montserrat-VF.ttf", "M");
const big: MascotOpts = { pose: "hero", expr: "grin", cup: true, wind: 0.2 };
const smalls: [string, MascotOpts][] = [
  ["wave", { pose: "wave", expr: "laugh", wind: 0.5 }],
  ["point", { pose: "point", expr: "shock", look: -1, wind: 0.7 }],
  ["sip", { pose: "sip", expr: "smug", look: 0.6, wind: 0.1 }],
  ["peek (hidden cameo)", { pose: "peek", expr: "wink", wind: 0.4 }],
];
const W = 1800, H = 1520;
const c = createCanvas(W, H), g = c.getContext("2d") as any;
const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#fdf6e6"); bg.addColorStop(1, "#f3e3c3");
g.fillStyle = bg; g.fillRect(0, 0, W, H);
g.fillStyle = KC.ink; g.font = "800 64px M"; g.fillText(V2 ? "KC  -  Krrish Clips mascot (colour v2)" : "KC  -  Krrish Clips mascot (concept)", 60, 100);
g.font = "500 30px M"; g.fillStyle = "#5a4a55";
g.fillText(V2 ? "Same hero, new colours: purple suit, lime cape, orange visor mask, white gloves and boots" : "Original masked hero: teal suit, orange cape, yellow visor mask, signature chai cup", 60, 150);
// big hero
g.save(); g.translate(70, 175); g.scale(1.18, 1.18); drawMascot(g, { ...big, ...PAL }); g.restore();
// ledge for peek + small poses
const cols = [[800, 170], [1260, 170], [800, 770], [1260, 770]];
smalls.forEach(([name, o], i) => {
  const [x, y] = cols[i];
  g.save(); g.translate(x, y); g.scale(0.6, 0.6);
  if (o.pose === "peek") { g.fillStyle = "#b08a5a"; g.fillRect(40, 900, 520, 100); g.strokeStyle = KC.ink; g.lineWidth = 12; g.strokeRect(40, 900, 520, 100); }
  drawMascot(g, { ...o, ...PAL }); g.restore();
  g.fillStyle = KC.ink; g.font = "700 34px M"; g.fillText(name, x + 60, y + (o.pose === "peek" ? 655 : 620));
});
// palette chips
const chips: [string, string][] = [["suit", KC.suit], ["cape", KC.cape], ["lining", KC.lining], ["mask", KC.mask], ["skin", KC.skin], ["cup", KC.cup], ["ink", KC.ink]];
chips.forEach(([n, col], i) => { const x = 80 + i * 95, y = 1430; g.fillStyle = col; g.fillRect(x, y, 70, 50); g.strokeStyle = KC.ink; g.lineWidth = 4; g.strokeRect(x, y, 70, 50); g.fillStyle = KC.ink; g.font = "500 20px M"; g.fillText(n, x, y - 10); });
writeFileSync(process.cwd() + (V2 ? "/../skill/mascot_concept_v2.png" : "/../skill/mascot_concept.png"), c.toBuffer("image/png"));
