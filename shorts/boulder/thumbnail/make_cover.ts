// Cover of "Why She Watered a Rock Every Night" (thumbnail skill, 2026-12-25; see BRIEF.md). A flat 2D picture from the short's own characters: the old lady
// calmly waters the boulder, the mayor smirks behind it. The ice is never hinted at. Run from video/:
//   npx esbuild ../shorts/boulder/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.bo_cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.bo_cover.cjs [LINE1 LINE2 out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { FrontOpts, Outfit, OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { LADY, MAYOR } from "../../../video/src/videos/boulder/people";

type P2 = [number, number];
/** the colours as the finished video shows them: its grade is richer than the outfit codes */
const GRANNY: Outfit = { ...LADY, skin: "#ffd0a6", hair: "#f1eeea", bun: "#f1eeea", jacket: "#f2b01c", vest: "#fff6e2", pants: "#17885a", skirt: { col: "#17885a", len: 0.74, stripe: "#f2e7b4" } }, BOSS: Outfit = { ...MAYOR, skin: "#ffc295", hatBand: "#ffd22e", hair: "#3a2015", moustache: "#5a3018", jacket: "#d81f33", buttons: "#ffd84a", sash: "#ffd22e" };
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "IS IT", L2 = process.argv[3] ?? "GROWING?", OUT = process.argv[4] ?? "../shorts/boulder/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#15101f";
const glow = (c: any, x: number, y: number, r: number, stops: [number, string][], op = "source-over") => { const q = c.createRadialGradient(x, y, 0, x, y, r); for (const [k, s] of stops) q.addColorStop(k, s); c.save(); c.globalCompositeOperation = op; c.fillStyle = q; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); };
const lin = (x0: number, y0: number, x1: number, y1: number, s: [number, string][]) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** a smooth closed outline through points */
const blob = (q: P2[]) => { g.beginPath(); const m = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = q.length, s = m(q[n - 1], q[0]); g.moveTo(...s); for (let i = 0; i < n; i++) g.quadraticCurveTo(...q[i], ...m(q[i], q[(i + 1) % n])); g.closePath(); };

// ---- the night: deep blue, stars, the moon behind the mayor, a dark hill and the grass ----
g.fillStyle = lin(0, 0, 0, 1500, [[0, "#0a1446"], [0.5, "#1d3a94"], [1, "#4b74cf"]]); g.fillRect(0, 0, W, H);
for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(235,242,255,${0.35 + 0.6 * rnd(i + 300)})`; g.beginPath(); g.arc(rnd(i) * W, rnd(i + 100) * 1050, 2 + 3.4 * rnd(i + 200) ** 2, 0, 7); g.fill(); }
g.fillStyle = "#16306b"; blob([[-200, 1340], [120, 1210], [420, 1250], [760, 1190], [1240, 1260], [1300, 2100], [-200, 2100]]); g.fill();
g.fillStyle = lin(0, 1480, 0, H, [[0, "#6d8a3a"], [0.5, "#3f6233"], [1, "#1f3a2c"]]); blob([[-200, 1560], [260, 1500], [700, 1510], [1300, 1540], [1300, 2100], [-200, 2100]]); g.fill();
glow(g, 250, 1450, 760, [[0, "rgba(255,190,84,0.62)"], [0.45, "rgba(255,160,60,0.24)"], [1, "rgba(0,0,0,0)"]]);

// ---- people ----
const person = (o: Outfit, S: number, at: P2, f: FrontOpts, shade: (c: any, i: OverInfo, w: number, h: number) => void) => { const c = createCanvas(600 * S, 1000 * S), x = c.getContext("2d") as any; x.scale(S, S); let I: OverInfo | null = null; bodyFront(new Pen(x), o, { mode: "stand", noArms: true, seed: 7, light: -2.3, ...f, over: (_p, i, l) => { if (l === "head") I = i; } }); const i = I! as OverInfo; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop"; shade(x, i, 600 * S, 1000 * S); const OX = at[0] - 300 * S, OY = at[1] - i.hc * S; return { c, i, OX, OY, C: (q: number, y: number): P2 => [OX + q * S, OY + y * S] }; };
const paint = (p: ReturnType<typeof person>, blur = 26, col = "rgba(6,8,30,0.7)") => { g.save(); g.shadowColor = col; g.shadowBlur = blur; g.drawImage(p.c, p.OX, p.OY); g.restore(); };
const arm = (q: [P2, P2, P2], w: number, a: string, b: string) => { const go = (lw: number, s: any) => { g.strokeStyle = s; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(...q[0]); g.quadraticCurveTo(...q[1], ...q[2]); g.stroke(); }; go(w + 24, INK); go(w, lin(q[0][0], q[0][1], q[2][0], q[2][1], [[0, a], [1, b]])); };
const hand = (x: number, y: number, r: number, col: string) => { g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); };

glow(g, 842, 850, 470, [[0, "rgba(190,215,255,0.75)"], [0.5, "rgba(120,165,255,0.35)"], [1, "rgba(0,0,0,0)"]]);
{ const m = person(BOSS, 1.46, [842, 940], { expr: "smug", look: -2.2, headTilt: -7, tilt: -3 }, (x, _i, w, h) => { const q = x.createLinearGradient(0, 0, w, 0); q.addColorStop(0.3, "rgba(255,190,90,0)"); q.addColorStop(0.85, "rgba(20,30,130,0.26)"); x.fillStyle = q; x.fillRect(0, 0, w, h); }); g.save(); g.beginPath(); g.rect(0, 0, W, 1480); g.clip(); paint(m); g.restore(); }

// ---- the boulder ----
const R: P2[] = [[452, 1590], [492, 1468], [574, 1400], [628, 1336], [752, 1304], [836, 1318], [964, 1296], [1076, 1338], [1130, 1400], [1240, 1460], [1260, 1740], [1140, 1850], [900, 1868], [800, 1846], [610, 1850], [520, 1780], [440, 1716]];
const stone = () => { const n = R.length, cut = (a: P2, b: P2): P2 => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(0.5, 26 / d); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }; g.beginPath(); for (let i = 0; i < n; i++) { const q = R[i], a = cut(q, R[(i + n - 1) % n]), b = cut(q, R[(i + 1) % n]); i ? g.lineTo(...a) : g.moveTo(...a); g.quadraticCurveTo(...q, ...b); } g.closePath(); };
g.save(); g.shadowColor = "rgba(5,8,30,0.75)"; g.shadowBlur = 40; stone(); g.fillStyle = lin(480, 1310, 1100, 1840, [[0, "#d9d2c4"], [0.45, "#a9a7ab"], [1, "#5d6484"]]); g.fill(); g.restore();
g.save(); stone(); g.clip();
for (const [q, c] of [[[[930, 1260], [1260, 1300], [1280, 1620], [1060, 1560]], "rgba(60,72,130,0.20)"], [[[440, 1680], [760, 1640], [1010, 1710], [1300, 1640], [1300, 1900], [440, 1900]], "rgba(46,54,104,0.34)"], [[[520, 1390], [680, 1310], [760, 1430], [620, 1580], [450, 1610]], "rgba(255,240,205,0.36)"]] as [P2[], string][]) { g.fillStyle = c; g.beginPath(); q.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); }
for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? "rgba(50,52,80,0.22)" : "rgba(255,255,255,0.22)"; g.beginPath(); g.ellipse(480 + rnd(i + 40) * 640, 1350 + rnd(i + 80) * 470, 8 + 15 * rnd(i + 9), 5 + 9 * rnd(i + 19), rnd(i) * 3, 0, 7); g.fill(); }
glow(g, 480, 1520, 420, [[0, "rgba(255,190,90,0.42)"], [1, "rgba(255,170,70,0)"]]);
// the thin crack the water runs into
const K: P2[] = [[902, 1270], [886, 1370], [924, 1440], [880, 1530], [926, 1620], [894, 1700], [916, 1790]].slice(0, 5) as P2[]; g.lineJoin = "miter"; g.lineCap = "round";
for (const [w, c, d] of [[13, "rgba(255,248,226,0.6)", 6], [11, INK, 0]] as [number, string, number][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); K.forEach((p, k) => (k ? g.lineTo(p[0] + d, p[1]) : g.moveTo(p[0] + d, p[1]))); g.stroke(); }
g.restore(); stone(); g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke();

// ---- the old lady ----
const l = person(GRANNY, 2.2, [292, 890], { expr: "smile", look: 1.6, headTilt: 5, tilt: 2, shoulders: 0.6 } as FrontOpts, (x, i, w, h) => { const q = x.createLinearGradient(0, 0, w, 0); q.addColorStop(0.25, "rgba(255,180,70,0.08)"); q.addColorStop(0.9, "rgba(20,30,130,0.14)"); x.fillStyle = q; x.fillRect(0, 0, w, h); void i; }); paint(l);
const sL = l.C(l.i.sh[0][0], l.i.sh[0][1] + 18), sR = l.C(l.i.sh[1][0], l.i.sh[1][1] + 18);

// ---- her can: tipped, the rose over the crack ----
const cx = 462, cy = 1300, k0 = 0.9, tip = 0.34, ca = Math.cos(tip), sa = Math.sin(tip), at = (x: number, y: number): P2 => [cx + k0 * (x * ca - y * sa), cy + k0 * (x * sa + y * ca)];
const grip = at(0, -262), back = at(-196, -20);
arm([sR, [sR[0] + 110, sR[1] - 10], grip], 50, "#e9ab30", "#f5c04a");
g.save(); g.translate(cx, cy); g.rotate(tip); g.scale(k0, k0); g.lineJoin = "round";
const tube = (w: number, path: () => void, col: string) => { for (const [lw, c] of [[w + 24, INK], [w, col]] as [number, string][]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); path(); g.stroke(); } };
tube(22, () => { g.moveTo(-104, -110); g.bezierCurveTo(-120, -300, 120, -300, 104, -110); }, "#1f9fb2");
tube(20, () => { g.moveTo(-120, -90); g.bezierCurveTo(-236, -80, -226, 60, -124, 70); }, "#1f9fb2");
{ const sp: P2[] = [[96, 40], [180, 0], [250, -150], [292, -224], [326, -204], [292, -110], [230, 80], [104, 118]]; g.beginPath(); sp.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = lin(100, -200, 260, 100, [[0, "#35c3d3"], [1, "#157c92"]]); g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); }
g.beginPath(); g.moveTo(-116, -120); g.lineTo(116, -120); g.lineTo(134, 128); g.quadraticCurveTo(0, 164, -134, 128); g.closePath(); g.fillStyle = lin(-130, 0, 134, 0, [[0, "#6fe3ea"], [0.3, "#2fb9cb"], [1, "#147a91"]]); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
for (const y of [-58, 74]) { g.beginPath(); g.moveTo(-122 - y * 0.05, y); g.quadraticCurveTo(0, y + 30, 122 + y * 0.05, y); g.lineWidth = 9; g.strokeStyle = "rgba(10,60,80,0.75)"; g.stroke(); }
g.beginPath(); g.ellipse(0, -120, 116, 24, 0, 0, 7); g.fillStyle = "#0f5f76"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
g.save(); g.translate(312, -222); g.rotate(0.62); g.beginPath(); g.moveTo(-24, 12); g.lineTo(-58, -58); g.quadraticCurveTo(0, -82, 58, -58); g.lineTo(24, 12); g.closePath(); g.fillStyle = lin(-58, 0, 58, 0, [[0, "#ffe27a"], [1, "#d08a1e"]]); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.restore();
g.restore();
hand(grip[0], grip[1], 38, "#f0c3a0"); arm([sL, [sL[0] - 96, sL[1] + 210], back], 50, "#f5c04a", "#e9ab30"); hand(back[0], back[1], 38, "#f0c3a0");

// ---- the water: from the rose into the crack ----
const rose = at(352, -278), into: P2 = [898, 1322];
for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5, a: P2 = [rose[0] + 22 * u, rose[1] + 20 * u], b: P2 = [into[0] + 26 * u, into[1] + 6 * Math.abs(u)]; const pth = () => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(b[0] + 4, a[1] - 6, ...b); }; g.lineCap = "round"; pth(); g.lineWidth = 19; g.strokeStyle = "#0f58b8"; g.stroke(); pth(); g.lineWidth = 9; g.strokeStyle = i % 2 ? "#bfeaff" : "#6cc8ff"; g.stroke(); }
for (const [x, y, r] of [[-88, -30, 13], [-66, -78, 9], [-118, 6, 8], [84, -34, 13], [66, -86, 9], [122, -2, 8], [-44, -112, 7], [104, -70, 7]]) { g.beginPath(); g.moveTo(into[0] + x, into[1] + y - r * 1.7); g.quadraticCurveTo(into[0] + x + r * 1.5, into[1] + y + r, into[0] + x, into[1] + y + r); g.quadraticCurveTo(into[0] + x - r * 1.5, into[1] + y + r, into[0] + x, into[1] + y - r * 1.7); g.fillStyle = "#a9e2ff"; g.fill(); g.lineWidth = 5; g.strokeStyle = "#0f58b8"; g.stroke(); }

// ---- edges, then the words ----
{ const q = g.createRadialGradient(540, 1000, 640, 540, 1000, 1240); q.addColorStop(0, "rgba(6,8,34,0)"); q.addColorStop(1, "rgba(6,8,34,0.62)"); g.fillStyle = q; g.fillRect(0, 0, W, H); }
const word = (t: string, y: number, size: number, col: string) => { g.font = `900 ${size}px Mont`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 22; g.shadowOffsetY = 10; g.lineWidth = 40; g.strokeStyle = INK; g.strokeText(t, 540, y); g.restore(); g.fillStyle = col; g.fillText(t, 540, y); };
word(L1, 372, 160, "#ffffff"); word(L2, 520, 150, "#ffd93b");
writeFileSync(OUT, cv.toBuffer("image/png"));
