// Cover of "Why She Boiled Her Money Every Night" (thumbnail skill, 2026-12-31; see BRIEF.md). Frame 1 of the short, pushed together: the bored old lady rains gold into an open pot that floats in
// boiling soup, and the thief grins in the dark window right behind her. It says nothing about the ring, heat or cold. Drawn flat from the short's own people. Run from video/:
//   npx esbuild ../shorts/moneypot/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.mp_cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.mp_cover.cjs [out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { OLD, Person, THIEF } from "../../../video/src/videos/moneypot/people";

GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const OUT = process.argv[2] ?? "../shorts/moneypot/thumbnail/cover.png", W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#1a1020";
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const lin = (x0: number, y0: number, x1: number, y1: number, s: [number, string][]) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const rad = (x: number, y: number, r: number, s: [number, string][]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const ell = (x: number, y: number, a: number, b: number, fill: string | null, line = 0, rot = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
const path = (p: [number, number][]) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

// ---- her warm wall, dark toward the edges ----
g.fillStyle = lin(0, 0, 0, 1300, [[0, "#8a4a22"], [0.45, "#c97b3a"], [1, "#a85a2a"]]); g.fillRect(0, 0, W, H);
g.fillStyle = rad(330, 900, 760, [[0, "rgba(255,206,120,0.75)"], [1, "rgba(255,190,100,0)"]]); g.fillRect(0, 0, W, H);

// ---- the window: cold night, him in it ----
const win = { x0: 560, x1: 1120, y0: 520, y1: 1190 };
g.save(); g.beginPath(); g.rect(win.x0, win.y0, win.x1 - win.x0, win.y1 - win.y0); g.clip();
g.fillStyle = lin(0, win.y0, 0, win.y1, [[0, "#0b1440"], [1, "#2c4a94"]]); g.fillRect(win.x0, win.y0, 600, 700);
for (const [x, y, s] of [[600, 1130, 1.0], [1050, 1120, 1.15]] as const) for (let k = 0; k < 5; k++) { const yy = y - k * 95 * s, ww = (150 - k * 26) * s; path([[x - ww, yy], [x, yy - 170 * s], [x + ww, yy]]); g.fillStyle = "#0f2340"; g.fill(); g.strokeStyle = "rgba(205,224,255,0.75)"; g.lineWidth = 9; g.beginPath(); g.moveTo(x - ww, yy); g.lineTo(x - ww * 0.45, yy - 80 * s); g.moveTo(x + ww, yy); g.lineTo(x + ww * 0.45, yy - 80 * s); g.stroke(); }
for (let i = 0; i < 26; i++) ell(win.x0 + rnd(i) * 540, win.y0 + rnd(i + 40) * 660, 4 + 6 * rnd(i + 80), 4 + 6 * rnd(i + 80), "rgba(255,255,255,0.85)");

/** one of the short's people, drawn at scale S with the middle of the feet at (x, y) in drawing units (300, 975) */
const person = (w: Person, x: number, y: number, S: number, o: Record<string, unknown>, arms?: (q: any, i: OverInfo) => void, tint?: string) => { const c = createCanvas(Math.ceil(900 * S), Math.ceil(1200 * S)), q = c.getContext("2d") as any; q.scale(S, S); q.translate(150, 100);
  bodyFront(new Pen(q) as any, w.o, { mode: "stand", seed: w.seed, light: -2.3, noArms: true, turn: 0, over: (p: any, i: OverInfo, l: any) => { w.over?.(p, i, l); if (l === "body") arms?.(q, i); }, ...o } as any);
  if (tint) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = tint; q.fillRect(0, 0, 9999, 9999); } g.drawImage(c, x - 450 * S, y - 1075 * S); };
// a glow behind his head, so that the hat and the face stand clear of the night
g.fillStyle = rad(860, 860, 330, [[0, "rgba(150,190,255,0.75)"], [1, "rgba(120,160,255,0)"]]); g.fillRect(win.x0, win.y0, 600, 700);
person(THIEF, 868, 1985, 1.72, { expr: "scheme", look: -1.3, headTilt: -8 }, (q, i) => { for (const n of [0, 1] as const) { const [x, y] = i.sh[n], d = n ? 1 : -1; q.lineCap = "round"; q.lineWidth = 15; q.strokeStyle = INK; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + d * 34, y + 40, x + d * 12, y + 95); q.stroke(); } });
g.restore();
// frame and snowy sill, and his hands on it
const bar = (x: number, y: number, w: number, h: number) => { g.fillStyle = lin(x, y, x + w, y + h, [[0, "#b8733c"], [1, "#7c4722"]]); g.fillRect(x, y, w, h); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(x, y, w, h); };
bar(win.x0 - 46, win.y0 - 40, 46, 720); bar(win.x0 - 70, win.y0 - 58, 640, 58);

// ---- the pot of soup: only its near half and its rim ----
const SX = 540, SY = 1475, RX = 610, RY = 205;
bar(win.x0 - 90, 1172, 700, 64); g.fillStyle = "#eef4ff"; g.beginPath(); g.moveTo(win.x0 - 60, 1180); for (let x = win.x0 - 60; x <= W + 20; x += 10) g.lineTo(x, 1150 + 10 * Math.sin(x * 0.03)); g.lineTo(W + 20, 1190); g.lineTo(win.x0 - 60, 1190); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
for (const x of [735, 1005]) { ell(x, 1150, 33, 31, INK); ell(x - 9, 1140, 8, 7, "rgba(150,130,190,0.6)"); }

// ---- her: large, bored, looking at us; one hand rains the gold ----
const limb = (a: [number, number], e: [number, number], b: [number, number]) => { for (const [w, c] of [[46, INK], [18, "#3a2b45"]] as const) { g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...e, ...b); g.stroke(); } };
// the arm that rains the gold comes out from under her shawl
limb([430, 1075], [610, 1175], [668, 965]); ell(664, 940, 42, 39, INK); ell(651, 926, 10, 9, "rgba(150,130,190,0.6)");
person(OLD, 292, 1812, 1.72, { expr: "neutral", headTilt: -3 }, undefined);

// ---- the cauldron ----
path([[-90, SY], [W + 90, SY], [W + 40, H + 10], [-40, H + 10]]); g.fillStyle = lin(0, SY, 0, H, [[0, "#3a3040"], [1, "#1c1622"]]); g.fill(); ell(SX, SY + 14, RX + 62, RY + 62, "#3a3040", 12); ell(SX, SY - 4, RX + 40, RY + 40, "#4d4152"); ell(SX, SY, RX, RY, "#17111b");
g.save(); g.beginPath(); g.ellipse(SX, SY + 26, RX - 8, RY - 14, 0, 0, 7); g.clip(); g.fillStyle = rad(SX, SY - 20, 660, [[0, "#ffc552"], [0.45, "#f7992b"], [1, "#d8671a"]]); g.fillRect(0, 1200, W, 520);
g.lineWidth = 12; g.strokeStyle = "rgba(255,222,130,0.55)"; for (const [a, b] of [[330, 100], [450, 142], [560, 178]] as const) { g.beginPath(); g.ellipse(SX, SY + 40, a, b, 0, 0.2, 2.7); g.stroke(); } g.restore();
const carrot = (x: number, y: number, r: number, a: number, c = "#f0641c") => { ell(x, y + r * 0.28, r, r * 0.55, shadeOf(c), 8, a); ell(x, y, r, r * 0.55, c, 8, a); ell(x, y, r * 0.45, r * 0.22, "rgba(255,226,150,0.75)", 0, a); }, shadeOf = (c: string) => (c === "#f0641c" ? "#b63f0e" : "#3d7a22");
for (const [x, y, r, a, c] of [[150, 1450, 50, -0.2, 0], [250, 1570, 58, 0.15, 0], [905, 1440, 48, 0.2, 0], [830, 1580, 60, -0.1, 0], [985, 1520, 40, 0, 1], [90, 1530, 36, 0.2, 1]] as const) carrot(x, y, r, a, c ? "#6fb83a" : undefined);
const bubble = (x: number, y: number, r: number) => { ell(x, y, r, r * 0.92, "rgba(255,205,105,0.9)", 6); ell(x - r * 0.35, y - r * 0.35, r * 0.24, r * 0.18, "#fff6d8"); };
for (const [x, y, r] of [[330, 1420, 30], [195, 1505, 24], [760, 1430, 32], [890, 1505, 22], [715, 1610, 30], [390, 1625, 26], [300, 1490, 17], [800, 1500, 16]] as const) bubble(x, y, r);

g.fillStyle = rad(540, 1250, 330, [[0, "rgba(255,232,130,0.8)"], [1, "rgba(255,210,80,0)"]]); g.fillRect(200, 910, 680, 680); // the gold lights up what is behind it

// ---- the stone money pot, open, heaped with gold ----
const PX = 540, PB = 1590; // its waterline
ell(PX, PB - 6, 268, 74, "rgba(150,60,10,0.55)");
const half: [number, number][] = [[250, 0], [258, -40], [240, -95], [196, -140], [152, -165], [142, -185], [142, -262]], prof: [number, number][] = [...half.map(([x, y]): [number, number] => [PX + x, PB + y]), ...[...half].reverse().map(([x, y]): [number, number] => [PX - x, PB + y])];
g.beginPath(); g.moveTo(...prof[0]); for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i], m: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (i === half.length) g.lineTo(...b); else g.quadraticCurveTo(...a, ...m); } g.lineTo(...prof[prof.length - 1]); g.ellipse(PX, PB, 250, 62, 0, Math.PI, 0, true); g.closePath();
g.fillStyle = lin(PX - 250, 0, PX + 250, 0, [[0, "#e9eef0"], [0.45, "#c6ced3"], [1, "#7f8a95"]]); g.fill(); g.lineWidth = 13; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke();
g.lineWidth = 8; g.strokeStyle = "rgba(60,64,78,0.6)"; g.beginPath(); g.ellipse(PX, PB - 78, 246, 56, 0, 0.12, Math.PI - 0.12); g.stroke();
const RIM = PB - 262; ell(PX, RIM, 158, 44, "#dfe5e8", 12); ell(PX, RIM, 122, 30, "#6a4a16", 6);
const coin = (x: number, y: number, r: number, tilt: number, sq: number, k = 1) => { const w = r * 0.17; g.save(); g.translate(x, y); g.rotate(tilt); const e = (dy: number, c: string, l = 0, q = 1) => { g.beginPath(); g.ellipse(0, dy, r * q, r * sq * q, 0, 0, 7); g.fillStyle = c; g.fill(); if (l) { g.lineWidth = l; g.strokeStyle = INK; g.stroke(); } }; e(w, "#b8740c", 9 * k); e(0, "#ffce36", 9 * k); e(0, "#f2a91a", 0, 0.74); e(-r * sq * 0.05, "#ffdf63", 0, 0.62); g.lineWidth = 5 * k; g.strokeStyle = "#fff6c4"; g.beginPath(); g.ellipse(0, 0, r * 0.86, r * sq * 0.86, 0, 3.5, 4.8); g.stroke(); g.restore(); };
for (let r = 0; r < 4; r++) { const n = 5 - r; for (let i = 0; i < n; i++) { const s = r * 9 + i; coin(PX + (i - (n - 1) / 2) * 62 + 12 * (rnd(s) - 0.5), RIM - 6 - r * 33 - 6 * rnd(s + 3), 53, 0.7 * (rnd(s + 9) - 0.5), 0.56 + 0.22 * rnd(s + 5), 0.8); } }
// the coins in the air
for (const [x, y, r, t, q] of [[628, 975, 44, 0.6, 0.8], [592, 1062, 42, -0.7, 0.5], [542, 1132, 44, 0.45, 0.85]] as const) coin(x, y, r, t, q);

// ---- steam at the edges only, a darker top and bottom, the words ----
for (const [x, y, r, a] of [[60, 1290, 170, 0.34], [1010, 1330, 170, 0.34], [150, 1170, 120, 0.2]] as const) { g.fillStyle = rad(x, y, r, [[0, `rgba(255,246,228,${a})`], [1, "rgba(255,246,228,0)"]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); }
g.fillStyle = lin(0, 0, 0, 560, [[0, "rgba(38,14,20,0.75)"], [1, "rgba(38,14,20,0)"]]); g.fillRect(0, 0, W, 560); g.fillStyle = lin(0, 1600, 0, H, [[0, "rgba(20,10,20,0)"], [1, "rgba(20,10,20,0.75)"]]); g.fillRect(0, 1600, W, 320);
g.textAlign = "center"; g.lineJoin = "round"; const word = (t: string, y: number, size: number, col: string) => { g.font = `900 ${size}px Mont`; g.save(); g.shadowColor = "rgba(10,8,30,0.6)"; g.shadowBlur = 26; g.shadowOffsetY = 10; g.strokeStyle = INK; g.lineWidth = 46; g.strokeText(t, W / 2, y); g.restore(); g.fillStyle = col; g.fillText(t, W / 2, y); };
word("NO LOCK", 386, 182, "#ffffff");
writeFileSync(OUT, cv.toBuffer("image/png")); console.log(OUT);
