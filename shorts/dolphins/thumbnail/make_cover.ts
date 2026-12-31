// Cover of "How to Find Your Way Home in Fog" (thumbnail skill, 2026-12-31; see BRIEF.md). Drawn flat from the short's own man, boat and party hats:
// he is alone in the dark fog with his lantern, and party hats come up out of the water round his boat like shark fins. No dolphin is shown. Run from video/:
//   npx esbuild ../shorts/dolphins/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.cover.cjs [out.png]
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen } from "../../../video/src/shared/actor/rig/toon";
import type { FrontOpts, OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { roshanFront } from "../../../video/src/shared/roshan";
import { drawArm } from "../../../video/src/shared/props/hold";
import { drops } from "../../../video/src/videos/dolphins/people";

type P2 = [number, number];
const OUT = process.argv[2] ?? "../shorts/dolphins/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#0d0b18";
const lin = (a: P2, b: P2, s: [number, string][]) => { const q = g.createLinearGradient(...a, ...b); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const path = (q: P2[], close = true) => { g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); if (close) g.closePath(); };
const poly = (q: P2[], fill: any, lw = 0, ink = INK) => { path(q); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.lineJoin = "round"; g.strokeStyle = ink; g.stroke(); } };
const line = (q: P2[], w: number, s: any) => { path(q, false); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = s; g.stroke(); };
/** a soft patch of light or fog */
const glow = (x: number, y: number, rx: number, ry: number, c: string, k: number, mode = "source-over") => { g.save(); g.globalCompositeOperation = mode; g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 12; i++) { const u = i / 12; q.addColorStop(u, `rgba(${c},${(k * Math.exp(-3.6 * u * u) * (1 - u ** 4)).toFixed(3)})`); } g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
const HZ = 985;

// ---- night fog, and the lantern's light in it ----
g.fillStyle = lin([0, 0], [0, HZ], [[0, "#04212d"], [0.55, "#0a4354"], [1, "#1c6a7a"]]); g.fillRect(0, 0, W, HZ);
glow(520, 640, 760, 720, "214,132,62", 0.78); for (let i = 0; i < 16; i++) glow(1080 * rnd(i), 640 + 380 * rnd(i + 40), 300 + 240 * rnd(i + 80), 70 + 60 * rnd(i + 90), "128,190,202", 0.3); glow(120, 900, 520, 170, "150,205,214", 0.55); glow(980, 860, 540, 190, "140,198,210", 0.55); glow(540, 985, 900, 90, "150,205,214", 0.6);
// ---- the sea ----
g.fillStyle = lin([0, HZ], [0, H], [[0, "#1b6474"], [0.22, "#0c4354"], [0.6, "#072c3a"], [1, "#041c28"]]); g.fillRect(0, HZ, W, H - HZ);
for (let i = 0; i < 150; i++) { const v = rnd(i + 300) ** 1.5, y = HZ + 14 + v * (H - HZ), x = rnd(i + 500) * 1200 - 60, l = 24 + 170 * v * (0.5 + rnd(i + 700)), h = 3 + 15 * v; g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - h * 1.7, x + l, y); g.quadraticCurveTo(x, y - h * 0.4, x - l, y); g.fillStyle = i % 3 ? "rgba(70,150,166,0.36)" : "rgba(2,18,28,0.5)"; g.fill(); }
for (let i = 0; i < 46; i++) { const v = rnd(i + 900), y = 1300 + 560 * v, x = 400 + (rnd(i + 950) - 0.5) * (420 + 460 * v), l = 8 + 34 * v * rnd(i + 970); g.beginPath(); g.ellipse(x * 0.55 + 200, y, l * 1.8, 1.5 + 2.2 * v, 0, 0, 7); g.fillStyle = "rgba(255,166,80,0.34)"; g.fill(); }

// ---- the party hats ----
const hat = (x: number, y: number, h: number, col: string, dark: string, tilt: number, far = 0) => {
  const w = h * 0.42, a = (tilt * Math.PI) / 180, R = (dx: number, dy: number): P2 => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)], ink = Math.max(5, h * 0.04), water = (k: number) => { g.beginPath(); g.ellipse(x, y, w * k, w * k * 0.3, 0, 0, 7); };
  // something big and dark hangs under it
  g.save(); g.globalAlpha = 0.5; water(1.75); g.fillStyle = "#02131d"; g.fill(); g.restore();
  for (const [k, o] of [[2.15, 0.3], [1.62, 0.5]] as const) { water(k); g.lineWidth = ink * 0.8; g.strokeStyle = `rgba(190,232,236,${o})`; g.stroke(); }
  g.save(); g.beginPath(); g.rect(0, 0, W, y); g.ellipse(x, y, w * 1.06, w * 0.27, 0, 0, Math.PI); g.clip();
  const q = [R(-w, h * 0.16), R(0, -h), R(w, h * 0.16)]; poly(q, lin(R(-w, 0), R(w, 0), [[0, col], [0.45, col], [1, dark]])); g.save(); path(q); g.clip(); for (let k = 0; k < 5; k++) line([R(-w * 1.3, h * (0.06 - k * 0.27)), R(w * 1.3, h * (-0.13 - k * 0.27))], h * 0.075, "#fff0d4"); g.fillStyle = lin(R(-w, 0), R(w, 0), [[0, "rgba(255,190,110,0.22)"], [0.45, "rgba(0,0,0,0)"], [1, "rgba(3,16,40,0.5)"]]); g.fillRect(x - 2 * h, y - 2 * h, 4 * h, 3 * h); g.restore(); poly(q, null, ink); g.restore();
  for (let k = 0; k < 7; k++) { const b = k * 0.9, p = R(h * 0.085 * Math.cos(b), -h * 1.01 + h * 0.085 * Math.sin(b)); g.beginPath(); g.arc(p[0], p[1], h * 0.062, 0, 7); g.fillStyle = k % 2 ? "#ffd24a" : "#ff7a8a"; g.fill(); g.lineWidth = ink * 0.55; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.ellipse(x, y, w * 1.1, w * 0.3, 0, 0, Math.PI); g.lineWidth = ink * 1.7; g.lineCap = "round"; g.strokeStyle = "#dff4f4"; g.stroke();
  if (far) glow(x, y - h * 0.4, h * 1.1, h * 1.0, "62,120,134", far);
};
hat(112, 1062, 158, "#46b98a", "#1f6d55", -5, 0.42); hat(985, 1058, 172, "#ffcf3a", "#b07a1c", 6, 0.36);

// ---- the boat: far rim, him, near side ----
const rim = (y0: number, dip: number, n = 40): P2[] => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [96 + 888 * u, y0 - 34 * (2 * u - 1) ** 2 + dip * Math.sin(Math.PI * u)] as P2; });
const farRim = rim(1078, -46), nearRim = rim(1078, 64);
poly([...farRim, ...nearRim.slice().reverse()], lin([0, 1020], [0, 1150], [[0, "#5a3416"], [1, "#a5682f"]])); line(farRim, 34, INK); line(farRim, 18, "#b87537");
// the pole and the lantern
line([[150, 1064], [150, 300]], 34, INK); line([[150, 1064], [150, 300]], 18, lin([138, 0], [164, 0], [[0, "#8a5526"], [1, "#e09a4c"]])); line([[150, 372], [254, 356], [254, 396]], 18, INK); line([[150, 372], [254, 356], [254, 396]], 8, "#d99b2f"); g.beginPath(); g.arc(150, 296, 26, 0, 7); g.fillStyle = "#ffcf5a"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();

type Fig = OverInfo; const FIST: P2[] = [];
const S = 1.95, HEAD: P2 = [664, 640];
{ const c = createCanvas(Math.ceil(900 * S), Math.ceil(1150 * S)), x = c.getContext("2d") as any; x.scale(S, S); x.translate(150, 90); let I: Fig | null = null;
  // both hands hold on to the boat: the arms go down behind the rim, the fists are drawn on top of it further down
  const arms: NonNullable<FrontOpts["over"]> = (p, i, l) => { if (l === "head") { I = i; drops(0.42, 3)(p, i, l); return; } for (const n of [0, 1] as const) drawArm(p, i, i.sh[n], [i.sh[n][0] + (n ? 14 : -62), i.sh[n][1] + 132], { side: n ? -1 : 1, len: 190 }); };
  roshanFront(new Pen(x), { expr: "worry", noArms: true, over: arms, headTilt: 5, tilt: 2, look: 0.9, shoulders: 0.8 });
  const i = I! as Fig, ox = HEAD[0] - ((i.hx ?? 300) + 150) * S, oy = HEAD[1] - (i.hc + 90) * S;
  // the portrait light: warm from the lantern on the left, cool and dark on the other side; it stays inside the drawing
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop"; const a = 254 - ox + 130, q = x.createLinearGradient(a, 0, a + 760, 0); for (const [k, v] of [[0, "rgba(255,196,110,0.30)"], [0.32, "rgba(255,170,90,0.06)"], [0.55, "rgba(10,30,60,0.12)"], [1, "rgba(4,20,48,0.62)"]] as const) q.addColorStop(k, v); x.fillStyle = q; x.fillRect(0, 0, c.width, c.height); const q2 = x.createLinearGradient(0, 760 - oy, 0, 1130 - oy); q2.addColorStop(0, "rgba(6,18,36,0)"); q2.addColorStop(1, "rgba(6,18,36,0.38)"); x.fillStyle = q2; x.fillRect(0, 0, c.width, c.height);
  g.save(); path([[0, 0], [W, 0], [W, 1078], ...nearRim.slice().reverse(), [0, 1078]]); g.clip(); g.shadowColor = "rgba(255,176,92,0.6)"; g.shadowBlur = 40; g.drawImage(c as any, ox, oy); g.restore(); for (const n of [0, 1] as const) FIST.push([ox + (i.sh[n][0] + (n ? 14 : -62) + 150) * S, oy + (i.sh[n][1] + 132 + 90) * S]); }
// near side of the boat
{ const n = 40, bottom: P2[] = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [150 + 780 * u, 1318 + 30 * Math.sin(Math.PI * u) - 40 * (2 * u - 1) ** 4] as P2; }), side = [...nearRim, ...bottom.slice().reverse()];
  poly(side, lin([0, 1090], [0, 1350], [[0, "#f6e3bd"], [0.36, "#f1dab0"], [0.361, "#d8402c"], [1, "#7d1d1c"]]), 16); g.save(); path(side); g.clip(); g.fillStyle = lin([96, 0], [984, 0], [[0, "rgba(255,180,90,0.18)"], [0.4, "rgba(0,0,0,0)"], [1, "rgba(4,16,44,0.55)"]]); g.fillRect(0, 1000, W, 400); g.restore(); poly(side, null, 16);
  line(nearRim, 42, INK); line(nearRim, 24, lin([96, 0], [984, 0], [[0, "#e6a254"], [0.5, "#c07c3a"], [1, "#6f4622"]])); line(bottom, 18, "#dff4f4"); line(bottom.map(([x, y]) => [x, y + 24] as P2), 8, "rgba(190,232,236,0.4)"); }
for (const [x] of FIST) { const y = nearRim.reduce((b, q) => (Math.abs(q[0] - x) < Math.abs(b[0] - x) ? q : b))[1] - 6; g.beginPath(); g.ellipse(x, y, 40, 33, 0, 0, 7); g.fillStyle = "#1c1220"; g.fill(); for (const k of [-1, 0, 1]) line([[x + k * 20, y + 4], [x + k * 21, y + 30]], 17, "#1c1220"); line([[x - 24, y - 17], [x + 4, y - 24]], 5, "rgba(255,186,110,0.75)"); }
// fog in front of the boat's ends
glow(40, 1250, 300, 90, "120,176,188", 0.5); glow(1060, 1235, 320, 95, "110,166,180", 0.5);
// the lantern hangs in front
{ const x = 254, y = 486; glow(x, y, 330, 330, "255,180,86", 0.62, "lighter"); poly([[x - 58, y - 62], [x - 26, y - 96], [x + 26, y - 96], [x + 58, y - 62]], "#d99b2f", 11); poly([[x - 46, y - 58], [x + 46, y - 58], [x + 52, y + 56], [x - 52, y + 56]], "#ffe9b0", 11); glow(x, y, 62, 70, "255,255,240", 1); poly([[x - 62, y + 58], [x + 62, y + 58], [x + 50, y + 84], [x - 50, y + 84]], "#d99b2f", 11); for (const s of [-16, 16]) line([[x + s, y - 56], [x + s * 1.1, y + 54]], 5, "rgba(120,70,20,0.7)"); }
// the near hats, in front of everything
hat(520, 1512, 222, "#8a6be0", "#43318a", -3); hat(200, 1470, 318, "#3fb6c9", "#175f74", -7); hat(884, 1512, 384, "#e8404f", "#7d1830", 5);
// darker corners
g.fillStyle = lin([0, 0], [0, 260], [[0, "rgba(2,14,22,0.55)"], [1, "rgba(2,14,22,0)"]]); g.fillRect(0, 0, W, 260); g.fillStyle = lin([0, 1560], [0, H], [[0, "rgba(2,14,22,0)"], [1, "rgba(2,14,22,0.7)"]]); g.fillRect(0, 1560, W, 360);
writeFileSync(OUT, cv.toBuffer("image/png")); console.log("wrote", OUT);
