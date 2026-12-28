// Cover of "Why 200 Prisoners Walked Like Penguins" (thumbnail skill, 2026-12-28; see BRIEF.md). The oldest prisoner waddles past the great wall, perfectly calm,
// and his shadow is a penguin. No dirt, no digging, no lowered wall: that is the story. Drawn flat from the short's own character. Run from video/:
//   npx esbuild ../shorts/penguins/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.pg_cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.pg_cover.cjs [LINE1 LINE2 out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { OLD, oldMouth } from "../../../video/src/videos/penguins/people";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "ACT", L2 = process.argv[3] ?? "NATURAL", OUT = process.argv[4] ?? "../shorts/penguins/thumbnail/cover.png", env = (k: string, d: number) => Number(process.env[k] ?? d);
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#15101f", GY = 1560;
const lin = (x0: number, y0: number, x1: number, y1: number, s: [number, string][]) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ---- the great wall in full sun: big blocks, each its own tone ----
g.fillStyle = "#a08d74"; g.fillRect(0, 0, W, H); const TONES = ["#efdcb6", "#e6cfa4", "#f5e6c6", "#dfc79f", "#ead6b4"], RH = 130; let n = 0;
for (let r = 0; r * RH < GY; r++) for (let x = -140 * (r % 2) - 60 * rnd(r + 50); x < W; n++) { const w = 200 + 130 * rnd(n), y = GY - (r + 1) * RH; g.fillStyle = TONES[Math.floor(rnd(n + 300) * 5)]; g.beginPath(); g.roundRect(x + 5, y + 5, w - 10, RH - 10, 16); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(x + 20, y + 12, w - 44, 7); g.fillStyle = "rgba(110,80,50,0.28)"; g.fillRect(x + 20, y + RH - 18, w - 40, 7); if (rnd(n + 900) > 0.6) { g.fillStyle = "rgba(140,110,75,0.35)"; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + w * (0.25 + 0.2 * k), y + RH * (0.35 + 0.3 * rnd(n + k)), 9, 5, 0, 0, 7); g.fill(); } } x += w; }
g.fillStyle = lin(0, 0, 0, 900, [[0, "rgba(46,96,190,0.5)"], [0.7, "rgba(90,130,200,0.12)"], [1, "rgba(90,130,200,0)"]]); g.fillRect(0, 0, W, GY);
// ---- the yard ----
g.fillStyle = lin(0, GY, 0, H, [[0, "#d29a5a"], [1, "#a86d38"]]); g.fillRect(0, GY, W, H - GY); g.fillStyle = "rgba(90,55,30,0.5)"; g.fillRect(0, GY - 4, W, 12);
for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? "rgba(120,72,36,0.45)" : "rgba(255,226,170,0.45)"; g.beginPath(); g.ellipse(rnd(i + 40) * W, GY + 30 + rnd(i + 80) * 320, 12 + 16 * rnd(i), 5, 0, 0, 7); g.fill(); }

// ---- the shadow: a penguin in profile, one flipper out, its feet at his ----
const sh = createCanvas(W, H), sx = sh.getContext("2d") as any; { const q = sx; q.fillStyle = "#1e1a5c"; q.translate(env("SX", 694), GY + 10); q.scale(env("SS", 0.91), env("SS", 0.91)); q.rotate(0.05);
  q.beginPath(); q.moveTo(-150, 0); q.bezierCurveTo(-330, -160, -330, -520, -170, -690); q.bezierCurveTo(-150, -740, -160, -900, -20, -938); q.bezierCurveTo(80, -960, 150, -910, 168, -842); q.lineTo(300, -806); q.bezierCurveTo(316, -798, 312, -780, 294, -776); q.lineTo(166, -752); q.bezierCurveTo(160, -720, 190, -690, 216, -640); q.bezierCurveTo(330, -470, 310, -150, 170, 0); q.closePath(); q.fill();
  for (const [d, hx, hy, tx, ty] of [[-1, -200, -630, -440, -330], [1, 214, -610, 372, -330]] as number[][]) { q.beginPath(); q.moveTo(hx, hy); q.bezierCurveTo(hx + d * 110, hy + 50, tx, ty - 130, tx, ty); q.bezierCurveTo(tx, ty + 34, tx - d * 30, ty + 34, tx - d * 54, ty + 8); q.bezierCurveTo(tx - d * 110, ty - 60, hx, hy + 220, hx - d * 20, hy + 230); q.closePath(); q.fill(); }
  for (const x of [-90, 110]) { q.beginPath(); q.ellipse(x + 20, 6, 96, 26, 0, 0, 7); q.fill(); } }
g.save(); g.globalAlpha = 0.35; g.filter = "blur(24px)"; g.drawImage(sh, 0, 0); g.globalAlpha = 0.84; g.filter = "blur(4px)"; g.drawImage(sh, 0, 0); g.restore();

/** the arms by hand, thick enough for a phone: stiff striped sleeves, the hands turned out flat like wing tips */
const wings = (c2: any, i: OverInfo) => { for (const n of [0, 1] as const) { const [ax, ay] = i.sh[n], d = n ? 1 : -1, A: P2 = [ax, ay + 6], a = n ? 0.62 : 0.8, L = 118, E: P2 = [A[0] + d * Math.sin(a) * L, A[1] + Math.cos(a) * L]; c2.save(); c2.lineCap = "round";
  c2.save(); c2.translate(E[0], E[1]); c2.rotate(d > 0 ? -0.12 : 0.12); c2.beginPath(); c2.moveTo(-6 * d, -17); c2.bezierCurveTo(d * 26, -24, d * 62, -14, d * 66, -2); c2.bezierCurveTo(d * 62, 12, d * 22, 20, -6 * d, 15); c2.closePath(); c2.fillStyle = "#ffcf9f"; c2.fill(); c2.lineWidth = 9; c2.strokeStyle = INK; c2.lineJoin = "round"; c2.stroke(); c2.lineWidth = 4; for (const y of [-6, 4]) { c2.beginPath(); c2.moveTo(d * 36, y); c2.lineTo(d * 56, y + 1); c2.stroke(); } c2.restore();
  for (const [w, col] of [[45, INK], [28, "#f58426"]] as [number, string][]) { c2.lineWidth = w; c2.strokeStyle = col; c2.beginPath(); c2.moveTo(...A); c2.lineTo(...E); c2.stroke(); }
  c2.lineCap = "butt"; c2.lineWidth = 28; c2.strokeStyle = "#ffe9c4"; for (const k of [0.3, 0.6, 0.9]) { const at = (u: number): P2 => [A[0] + (E[0] - A[0]) * u, A[1] + (E[1] - A[1]) * u]; c2.beginPath(); c2.moveTo(...at(k - 0.055)); c2.lineTo(...at(k + 0.055)); c2.stroke(); } c2.restore(); } };

// ---- the old man, mid-waddle: rocking onto one foot, arms like stiff little wings ----
const S = env("MS", 1.3), c = createCanvas(900 * S, 1060 * S), x = c.getContext("2d") as any; x.scale(S, S); x.translate(150, 20); const C = -0.95;
const o = { ...OLD.o, skin: "#ffcf9f", hair: "#fbf8f2" } as typeof OLD.o;
bodyFront(new Pen(x) as any, o, { mode: "stand", seed: OLD.seed, light: -2.3, expr: "smug", noArms: true, turn: 0.18, headTurn: 0.18, look: 0, tilt: 9 * C, hipShift: 15 * C, headTilt: -6 * C, plant: { l: [270, 965 - 44 * Math.max(0, C), 0], r: [330, 965 - 44 * Math.max(0, -C), 0] }, over: (p: any, i: OverInfo, l: any) => { if (l === "body") wings(x, i); OLD.over?.(p, i, l); oldMouth(0.75, 0)?.(p, i, l); } } as any);
const MX = env("MX", 376), MY = env("MY", 1735); g.save(); g.fillStyle = "rgba(60,26,30,0.5)"; g.beginPath(); g.ellipse(MX + 40, MY - 4, 260, 34, 0, 0, 7); g.fill(); g.shadowColor = "rgba(255,240,200,0.0)"; g.drawImage(c, MX - 450 * S, MY - 995 * S); g.restore();

// ---- the words ----
g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; const word = (t: string, y: number, size: number, col: string) => { g.font = `900 ${size}px Mont`; let w = g.measureText(t).width; if (w > 920) { size *= 920 / w; g.font = `900 ${size}px Mont`; } g.save(); g.shadowColor = "rgba(20,10,40,0.55)"; g.shadowBlur = 26; g.shadowOffsetY = 10; g.strokeStyle = INK; g.lineWidth = 46; g.strokeText(t, W / 2, y); g.restore(); g.fillStyle = col; g.fillText(t, W / 2, y); };
word(L1, env("Y1", 394), env("F1", 186), "#ffffff"); word(L2, env("Y2", 568), env("F2", 190), "#ffd93b");
writeFileSync(OUT, cv.toBuffer("image/png")); console.log(OUT);
