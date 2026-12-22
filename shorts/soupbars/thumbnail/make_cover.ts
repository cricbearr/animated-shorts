// Shorts cover for "Why He Threw His Soup at the Prison Bars" (thumbnail skill, 2026-12-22; see BRIEF.md).
// Drawn flat in the video's own art (the baker from the acting rig, the short's colours): frame 1's moment, staged tighter. The
// grinning baker has just flung his bowl and the soup bursts on the bars of the night window. Run from video/:
//   npx esbuild ../shorts/soupbars/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --alias:three=$PWD/node_modules/three --outfile=node_modules/.sb_cover.cjs && node node_modules/.sb_cover.cjs [LINE1 LINE2] [out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront, INK, Outfit } from "../../../video/src/videos/actingbench/rig/toon";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "6 YEARS", L2 = process.argv[3] ?? "OF THIS?", OUT = process.argv[4] ?? "../shorts/soupbars/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, p = new Pen(g);
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const BAKER: Outfit = { build: "lean", skin: "#e8bf98", hat: "toque", hair: "#3a2a20", jacket: "#ece4d2", buttons: "#b8a888", armInk: true, pants: "#6e5a48", boots: "#4a3426" };
const SOUP = "#f5861f", SOUP_D = "#c9560f", SOUP_L = "#ffc04d";
const glow = (x: number, y: number, r: number, c: string, a: number) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, W, H); };
const blocks = (x0: number, y0: number, x1: number, y1: number, bw: number, bh: number, col: (k: number, y: number) => string, line: string) => {
  let row = 0; for (let y = y0; y < y1; y += bh, row++) for (let x = x0 - (row % 2 ? bw / 2 : 0); x < x1; x += bw) {
    const k = hh(row * 31 + Math.round(x / 10), 5); g.fillStyle = line; g.fillRect(x, y, bw, bh); g.fillStyle = col(k, y); g.beginPath(); g.roundRect(x + 6, y + 6, bw - 12, bh - 12, 12); g.fill();
    g.fillStyle = "rgba(255,240,205,0.16)"; g.fillRect(x + 16, y + 8, bw - 32, 7); g.fillStyle = "rgba(40,18,8,0.16)"; g.fillRect(x + 16, y + bh - 17, bw - 32, 8); } };

// ---- the cell wall: lamplit stone, dark at the top (behind the words) and at the foot ----
blocks(-40, -20, W, H, 300, 168, (k) => ["#b98247", "#c48d50", "#ad7840", "#cb9558"][Math.floor(k * 4)], "#7c5128");
glow(330, 1000, 900, "255,205,120", 0.42);
{ const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "rgba(24,12,34,0.88)"); q.addColorStop(0.3, "rgba(30,14,34,0.5)"); q.addColorStop(0.46, "rgba(30,14,34,0)"); q.addColorStop(0.76, "rgba(30,14,34,0)"); q.addColorStop(1, "rgba(24,12,30,0.75)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }

// ---- the night window on the right: a stone reveal, a deep blue sky with the moon ----
const wx0 = 585, wx1 = 1150, wy0 = 640, wy1 = 1400;
p.poly([[wx0 - 52, wy0 - 60], [wx1, wy0 - 60], [wx1, wy1 + 74], [wx0 - 52, wy1 + 74]], "#8d6238", 14);
{ const q = g.createLinearGradient(0, wy0, 0, wy1); q.addColorStop(0, "#2f5fd0"); q.addColorStop(0.5, "#5a92f2"); q.addColorStop(1, "#b4d2ff"); g.fillStyle = q; g.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0); }
for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.arc(wx0 + 20 + hh(i, 1) * 500, wy0 + 20 + hh(i, 2) * 330, 2 + 3 * hh(i, 3), 0, 7); g.fill(); }
g.fillStyle = "#5b3a20"; g.fillRect(wx0, wy0, 34, wy1 - wy0); g.fillStyle = "#3e2616"; g.fillRect(wx0, wy0, wx1 - wx0, 26);
g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
p.poly([[wx0 - 78, wy1 - 4], [wx1, wy1 - 4], [wx1, wy1 + 62], [wx0 - 78, wy1 + 62]], "#d2a267", 12);
g.fillStyle = "rgba(255,240,205,0.35)"; g.fillRect(wx0 - 66, wy1 + 6, wx1 - wx0 + 60, 10);
// the bars: thick round iron, lit from the room
const BX = [672, 800, 928, 1056], BW = 50;
for (const x of BX) { const q = g.createLinearGradient(x - BW / 2, 0, x + BW / 2, 0); q.addColorStop(0, "#2c2935"); q.addColorStop(0.28, "#5c5966"); q.addColorStop(0.55, "#1f1c27"); q.addColorStop(1, "#15131c"); g.fillStyle = q; g.fillRect(x - BW / 2, wy0 + 6, BW, wy1 - wy0 - 4); g.lineWidth = 11; g.strokeStyle = INK; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(x + e * BW / 2, wy0 + 6); g.lineTo(x + e * BW / 2, wy1); } g.stroke(); }

// ---- the burst: soup hitting the bars ----
const IX = 872, IY = 985;
const burst = (r0: number, r1: number, n: number, s: number, col: string, ol: number, dx = 0, dy = 0) => {
  const tip: P2[] = [], val: P2[] = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.25 * (hh(i, s) - 0.5), b = ((i + 0.5) / n) * Math.PI * 2, R = r1 * (0.72 + 0.45 * hh(i, s + 1)); tip.push([IX + dx + Math.cos(a) * R, IY + dy + Math.sin(a) * R * 0.95]); val.push([IX + dx + Math.cos(b) * r0, IY + dy + Math.sin(b) * r0]); }
  g.beginPath(); const last = val[n - 1]; g.moveTo(last[0], last[1]);
  for (let i = 0; i < n; i++) { const a = Math.atan2(tip[i][1] - IY - dy, tip[i][0] - IX - dx), w = r1 * 0.085, nx = -Math.sin(a) * w, ny = Math.cos(a) * w, t = tip[i], k = 0.62, m: P2 = [IX + dx + (t[0] - IX - dx) * k, IY + dy + (t[1] - IY - dy) * k];
    g.quadraticCurveTo(m[0] - nx * 0.35, m[1] - ny * 0.35, t[0] - nx, t[1] - ny); g.bezierCurveTo(t[0] - nx + Math.cos(a) * w * 1.7, t[1] - ny + Math.sin(a) * w * 1.7, t[0] + nx + Math.cos(a) * w * 1.7, t[1] + ny + Math.sin(a) * w * 1.7, t[0] + nx, t[1] + ny); g.quadraticCurveTo(m[0] + nx * 0.35, m[1] + ny * 0.35, val[i][0], val[i][1]); }
  g.closePath(); g.fillStyle = col; g.fill(); if (ol) { g.lineWidth = ol; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); } };
// runs down the bars below the hit
for (const [x, y1, w] of [[800, 1330, 38], [928, 1270, 40], [1056, 1160, 28]] as const) { p.stroke([[x, IY + 40], [x, y1]], w + 20, INK); p.stroke([[x, IY + 40], [x, y1]], w, SOUP); p.stroke([[x - w * 0.22, IY + 60], [x - w * 0.22, y1 - 14]], 7, SOUP_L); }
p.ell(862, wy1 + 14, 150, 18, SOUP, 9); // the puddle on the sill
burst(140, 262, 12, 7, SOUP, 13);

// ---- the baker: big, on the left, a sly grin after the throw ----
const S = 1.95, OX = 330 - 300 * S, OY = 1060 - 300 * S;
g.save(); g.translate(OX, OY); g.scale(S, S);
const info: any = bodyFront(new Pen(g), BAKER, { mode: "stand", expr: "scheme", look: 1.6, turn: 0.4, headTurn: 0.12, headTilt: -9, tilt: 5, noArms: true, light: -2.2, seed: 5 } as any);
g.restore();
const C = (q: P2): P2 => [OX + q[0] * S, OY + q[1] * S];
console.log("rig", info && Object.fromEntries(["sh", "u", "HH", "chin", "hc"].map((k) => [k, info[k]])), "head", C([info?.hc ?? 300, 300]));

// ---- the arm that threw, following through, and the empty bowl tipped at the window ----
const sh = C([352, 462]), el: P2 = [sh[0] + 96, sh[1] + 150], hd: P2 = [628, 1420];
const limb = (a: P2, b: P2, w: number, c: string) => { p.stroke([a, b], w + 24, INK); p.stroke([a, b], w, c); };
// the stream: from the bowl's lip up into the burst
{ const A: P2 = [716, 1282], B: P2 = [838, 1050], ctl: P2 = [738, 1130], n = 18, up: P2[] = [], lo: P2[] = [], hi: P2[] = [], hj: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t, x = s * s * A[0] + 2 * s * t * ctl[0] + t * t * B[0], y = s * s * A[1] + 2 * s * t * ctl[1] + t * t * B[1], dx = 2 * s * (ctl[0] - A[0]) + 2 * t * (B[0] - ctl[0]), dy = 2 * s * (ctl[1] - A[1]) + 2 * t * (B[1] - ctl[1]), L = Math.hypot(dx, dy), w = 26 + 22 * t + 4 * Math.sin(i * 1.1), nx = -dy / L, ny = dx / L;
    up.push([x + nx * w, y + ny * w]); lo.push([x - nx * w, y - ny * w]); hi.push([x - nx * w * 0.1, y - ny * w * 0.1]); hj.push([x - nx * w * 0.55, y - ny * w * 0.55]); }
  p.stroke(up, 14, INK); p.stroke(lo, 14, INK); g.fillStyle = SOUP; g.beginPath(); [...up, ...lo.reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  g.fillStyle = SOUP_L; g.beginPath(); [...hi, ...hj.reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
p.ell(IX - 14, IY + 8, 128, 122, SOUP, 0); // the stream melts into the burst
burst(98, 172, 10, 21, SOUP_L, 0, -8, -10);
burst(56, 100, 9, 33, "#ffe39a", 0, -14, -16);
limb(sh, el, 50, BAKER.jacket!); limb(el, hd, 46, BAKER.jacket!); p.stroke([sh, el], 50, BAKER.jacket!);
{ g.save(); g.translate(676, 1352); g.rotate(-0.95); // the bowl, mouth toward the window
  g.beginPath(); g.moveTo(-122, 0); g.bezierCurveTo(-112, 118, 112, 118, 122, 0); g.closePath(); g.fillStyle = "#a5683a"; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "rgba(60,28,10,0.28)"; g.beginPath(); g.moveTo(-96, 44); g.bezierCurveTo(-70, 100, 70, 100, 96, 44); g.bezierCurveTo(50, 74, -50, 74, -96, 44); g.fill();
  const pp = new Pen(g); pp.ell(0, 0, 122, 36, "#6e3f1f", 13); pp.ell(8, 4, 92, 22, SOUP_D, 0); g.restore(); }
p.ell(hd[0] - 4, hd[1] + 2, 50, 47, BAKER.skin!, 12);

// ---- bits of soup in the air: drops, carrot coins, peas ----
const drop = (x: number, y: number, r: number, a: number, st = 1.5) => { g.save(); g.translate(x, y); g.rotate(a); const pp = new Pen(g); pp.ell(0, 0, r * st, r, SOUP, Math.max(7, r * 0.34)); pp.ell(-r * 0.4, -r * 0.3, r * 0.45, r * 0.2, "#ffe6a8", 0); g.restore(); };
for (const [x, y, r] of [[668, 800, 22], [742, 694, 26], [900, 662, 20], [1012, 716, 26], [640, 1010, 18], [1008, 1290, 20]] as const) drop(x, y, r, Math.atan2(y - IY, x - IX));
const carrot = (x: number, y: number, r: number) => { p.ell(x, y, r, r * 0.86, "#ff9d3c", 9); p.ell(x, y, r * 0.5, r * 0.42, "#ffc37a", 0); };
const pea = (x: number, y: number, r: number) => { p.ell(x, y, r, r, "#86c440", 8); p.dot(x - r * 0.3, y - r * 0.32, r * 0.28, "#e2f7b4"); };
carrot(806, 806, 30); carrot(990, 900, 33); pea(716, 930, 20); pea(934, 778, 20); pea(900, 1120, 21); pea(746, 1060, 17);

// ---- the words: two lines in the upper band, clear of the Shorts UI ----
let y = 246;
for (const [t, col, max] of [[L1, "#ffffff", 178], [L2, "#ffe14a", 178]] as [string, string, number][]) {
  let s = max; const f = () => { g.font = `900 ${s}px Mont`; return g.measureText(t).width + 34; }; while (f() > 980) s -= 4;
  g.textAlign = "center"; g.textBaseline = "alphabetic"; const m = g.measureText(t), asc = m.actualBoundingBoxAscent, b = y + asc;
  g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 26; g.shadowOffsetX = 8; g.shadowOffsetY = 12; g.lineWidth = 36; g.strokeStyle = INK; g.strokeText(t, W / 2, b); g.restore();
  g.lineWidth = 36; g.strokeStyle = INK; g.strokeText(t, W / 2, b); g.fillStyle = col; g.fillText(t, W / 2, b); console.log(t, s, "y", y, Math.round(b)); y = b + 42;
}
writeFileSync(OUT, cv.toBuffer("image/png"));
