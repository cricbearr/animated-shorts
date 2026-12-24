// Cover of "Why Nobody Entered This House" (thumbnail skill, 2026-12-24; see BRIEF.md). A flat 2D picture from the short's own drawings: the girl holds up
// her candle, and the thing in the dark (animals.ts drawBird, outline only) leans over her with its two yellow eyes. Run from video/:
//   npx esbuild ../shorts/whisper/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.wh_cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.wh_cover.cjs [LINE1 LINE2 out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { drawBird } from "../../../video/src/videos/whisper/animals";
import { GIRL, longHair } from "../../../video/src/videos/whisper/people";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "YOU'RE", L2 = process.argv[3] ?? "NEXT", OUT = process.argv[4] ?? "../shorts/whisper/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#0d0b16";
const glow = (c: any, x: number, y: number, r: number, stops: [number, string][], op = "source-over") => { const q = c.createRadialGradient(x, y, 0, x, y, r); for (const [k, s] of stops) q.addColorStop(k, s); c.save(); c.globalCompositeOperation = op; c.fillStyle = q; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };
const FL: P2 = [232, 1010]; // the flame

// ---- the room: night-blue boards, warm where the candle reaches ----
{ const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#0a1230"); q.addColorStop(0.45, "#16265a"); q.addColorStop(1, "#0b1433"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
for (let i = 0; i < 9; i++) { const x = i * 128 - 20; g.fillStyle = i % 2 ? "rgba(255,255,255,0.028)" : "rgba(0,0,0,0.10)"; g.fillRect(x, 0, 128, H); g.fillStyle = "rgba(4,7,20,0.55)"; g.fillRect(x, 0, 7, H); }
glow(g, 560, 800, 760, [[0, "rgba(92,130,220,0.55)"], [0.6, "rgba(60,90,180,0.22)"], [1, "rgba(0,0,0,0)"]]);
glow(g, FL[0], FL[1], 620, [[0, "rgba(255,176,74,0.75)"], [0.35, "rgba(236,130,44,0.36)"], [1, "rgba(0,0,0,0)"]]);

// ---- the thing behind her ----
const layer = (s: number) => { const c = createCanvas(600 * s, 1000 * s), x = c.getContext("2d") as any; x.scale(s, s); return { c, x }; };
{ const S = 3.1, b = layer(S); drawBird(new Pen(b.x), { rim: 1, glow: true, head: -4, hunch: 0.5, crest: 0, lid: 0.3, tilt: -5 }); g.save(); g.shadowColor = "rgba(90,130,235,0.55)"; g.shadowBlur = 46; g.drawImage(b.c, 590 - 300 * S, 862 - (975 - 245) * S); g.restore(); }
for (const x of [506, 672]) glow(g, x, 862, 150, [[0, "rgba(255,214,60,0.16)"], [1, "rgba(255,200,40,0)"]], "lighter");

// ---- the girl, lit from her candle on the left ----
const S = 2.4, a = layer(S); let I: OverInfo | null = null; const hair = longHair({ col: GIRL.hair!, sway: 3 });
bodyFront(new Pen(a.x), GIRL, { mode: "stand", expr: "worry", look: 0, headTilt: 3, shoulders: 0.7, noArms: true, light: 3.0, seed: 7, over: (p, i, l) => { if (l === "head") I = i; hair.over!(p, i, l); } });
const i = I! as OverInfo, OX = 575 - 300 * S, OY = 1262 - i.hc * S, C = (x: number, y: number): P2 => [OX + x * S, OY + y * S];
{ const c = a.x; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-atop"; const q = c.createLinearGradient((300 - 150) * S, 0, (300 + 150) * S, 0); q.addColorStop(0, "rgba(255,170,60,0.22)"); q.addColorStop(0.42, "rgba(255,170,60,0.02)"); q.addColorStop(0.6, "rgba(12,18,60,0.10)"); q.addColorStop(1, "rgba(10,16,58,0.62)"); c.fillStyle = q; c.fillRect(0, 0, 600 * S, 1000 * S); const v = c.createLinearGradient(0, i.chin * S, 0, (i.hip + 60) * S); v.addColorStop(0, "rgba(8,10,34,0)"); v.addColorStop(1, "rgba(8,10,34,0.6)"); c.fillStyle = v; c.fillRect(0, 0, 600 * S, 1000 * S); }
g.save(); g.shadowColor = "rgba(5,6,20,0.85)"; g.shadowBlur = 34; g.drawImage(a.c, OX, OY); g.restore();

// ---- her arm and the candle ----
const p = new Pen(g), sh = C(i.sh[0][0] + 12, i.sh[0][1] + 16), hand: P2 = [FL[0] + 10, 1392], el: P2 = [Math.min(sh[0], hand[0] + 130) - 20, 1560];
const sleeve = (w: number, col: any, inn: number) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "butt"; g.lineJoin = "round"; g.beginPath(); g.moveTo(sh[0] + inn, sh[1]); g.lineTo(sh[0], sh[1]); g.quadraticCurveTo(el[0], el[1], hand[0] + 34, hand[1] + 34); g.stroke(); };
{ const q = g.createLinearGradient(hand[0], 0, sh[0] + 30, 0); q.addColorStop(0, "#3fae92"); q.addColorStop(1, "#33806f"); sleeve(94, INK, 12); sleeve(68, q, 26); }
const box = (x: number, y: number, w: number, h: number, r: number, f: any) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); };
{ const q = g.createLinearGradient(FL[0] - 44, 0, FL[0] + 44, 0); q.addColorStop(0, "#ffe9b8"); q.addColorStop(0.55, "#ffd48a"); q.addColorStop(1, "#d98a45"); box(FL[0] - 42, 1090, 84, 250, 16, q); g.fillStyle = "#fff6da"; g.beginPath(); g.ellipse(FL[0], 1096, 32, 11, 0, 0, 7); g.fill(); }
{ const q = g.createLinearGradient(0, 1322, 0, 1372); q.addColorStop(0, "#ffcf5a"); q.addColorStop(1, "#b9711f"); g.beginPath(); g.ellipse(FL[0], 1345, 128, 34, 0, 0, 7); g.fillStyle = q; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); }
p.ell(hand[0] + 6, hand[1] + 4, 56, 50, "#f6c99a", 11);
g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(FL[0], 1092); g.lineTo(FL[0] + 2, 1060); g.stroke();
glow(g, FL[0], FL[1], 300, [[0, "rgba(255,214,120,0.85)"], [0.3, "rgba(255,170,64,0.38)"], [1, "rgba(255,150,40,0)"]], "lighter");
const flame = (k: number, col: string) => { const [x, y] = [FL[0], FL[1] + 58]; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 60 * k, y - 20 * k, x - 44 * k, y - 88 * k, x + 6 * k, y - 176 * k); g.bezierCurveTo(x + 44 * k, y - 96 * k, x + 60 * k, y - 22 * k, x, y); g.fillStyle = col; g.fill(); };
flame(1, "#ff9a2e"); flame(0.76, "#ffd257"); flame(0.45, "#fffbe6");

// ---- edges a little darker, then the words ----
{ const q = g.createRadialGradient(540, 960, 620, 540, 960, 1220); q.addColorStop(0, "rgba(4,6,18,0)"); q.addColorStop(1, "rgba(4,6,18,0.72)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
const word = (t: string, y: number, size: number, col: string) => { g.font = `900 ${size}px Mont`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 22; g.shadowOffsetY = 10; g.lineWidth = 40; g.strokeStyle = INK; g.strokeText(t, 540, y); g.restore(); g.fillStyle = col; g.fillText(t, 540, y); };
word(L1, 384, 190, "#ffffff"); word(L2, 552, 190, "#ffd93b");
writeFileSync(OUT, cv.toBuffer("image/png"));
