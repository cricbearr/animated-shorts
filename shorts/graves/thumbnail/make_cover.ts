// Cover of "Why This Village Has 300 Graves" (thumbnail skill, 2026-12-26; see BRIEF.md). A flat 2D picture from the short's own character: Old Tom, alive and
// cheerful, leans on his own gravestone and waves. The grain is never hinted at. Run from video/:
//   npx esbuild ../shorts/graves/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.gr_cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.gr_cover.cjs [LINE1 LINE2 out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { FrontOpts, Outfit, OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { TOM, kerchief } from "../../../video/src/videos/graves/people";

type P2 = [number, number];
/** the colours as the finished video shows them: its grade is richer than the outfit codes */
const TOMMY: Outfit = { ...TOM, skin: "#ffcb9e", hair: "#f6f4f2", moustache: "#f6f4f2", jacket: "#efe6da", vest: "#1fa045", pants: "#3a2f33" };
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "HI, I'M", L2 = process.argv[3] ?? "OLD TOM", OUT = process.argv[4] ?? "../shorts/graves/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#15101f";
const lin = (x0: number, y0: number, x1: number, y1: number, s: [number, string][]) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [k, c] of s) q.addColorStop(k, c); return q; };
const glow = (x: number, y: number, r: number, stops: [number, string][]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (const [k, s] of stops) q.addColorStop(k, s); g.fillStyle = q; g.fillRect(0, 0, W, H); };
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const blob = (q: P2[]) => { g.beginPath(); const m = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = q.length, s = m(q[n - 1], q[0]); g.moveTo(...s); for (let i = 0; i < n; i++) g.quadraticCurveTo(...q[i], ...m(q[i], q[(i + 1) % n])); g.closePath(); };

// ---- a bright, friendly day: the opposite of every other graveyard in the feed ----
g.fillStyle = lin(0, 0, 0, 900, [[0, "#1f86e0"], [0.6, "#62bdf5"], [1, "#c5ecff"]]); g.fillRect(0, 0, W, H);
const cloud = (x: number, y: number, k: number) => { g.fillStyle = "#ffffff"; for (const [a, b, r] of [[-150, 20, 60], [-70, -16, 86], [30, -36, 104], [120, 0, 78], [190, 26, 50]]) { g.beginPath(); g.ellipse(x + a * k, y + b * k, r * k, r * k * 0.72, 0, 0, 7); g.fill(); } };
cloud(150, 650, 0.8); cloud(900, 600, 0.95); cloud(560, 130, 0.7);
// ---- the hill, and row after row of stones ----
g.fillStyle = lin(0, 720, 0, H, [[0, "#a8d65c"], [0.45, "#7dba45"], [1, "#3f8436"]]); blob([[-300, 800], [200, 742], [620, 716], [1100, 740], [1400, 820], [1400, 2100], [-300, 2100]]); g.fill();
const stone = (x: number, y: number, w: number, h: number, lean: number, lw: number, a: string, b: string) => { g.save(); g.translate(x, y); g.rotate(lean); g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -h + w / 2); g.arc(0, -h + w / 2, w / 2, Math.PI, 0); g.lineTo(w / 2, 0); g.closePath(); g.fillStyle = lin(-w / 2, 0, w / 2, 0, [[0, a], [1, b]]); g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.restore(); };
for (let r = 0; r < 9; r++) { const k = r / 8, y = 792 + 520 * k ** 1.55, w = 34 + 74 * k ** 1.2, n = Math.ceil(W / (w * 1.62)) + 2; for (let i = 0; i < n; i++) { const x = (i - 0.5 + (r % 2) * 0.5 + 0.16 * (rnd(r * 40 + i) - 0.5)) * w * 1.62; g.fillStyle = "rgba(30,80,40,0.35)"; g.beginPath(); g.ellipse(x + w * 0.24, y + 1, w * 0.72, w * 0.16, 0, 0, 7); g.fill(); stone(x, y, w, w * (1.28 + 0.25 * rnd(r * 90 + i)), 0.09 * (rnd(r * 17 + i * 3) - 0.5), 3 + 4 * k, "#f4f3ee", "#c3c8cf"); } }
g.fillStyle = lin(0, 1300, 0, H, [[0, "rgba(125,186,69,0)"], [0.16, "#79b843"], [1, "#2f7030"]]); g.fillRect(0, 1300, W, H - 1300);
for (let i = 0; i < 70; i++) { const x = rnd(i + 500) * W, y = 1420 + rnd(i + 600) * 480, h = 24 + 26 * rnd(i + 700); g.strokeStyle = i % 2 ? "rgba(30,90,40,0.65)" : "rgba(190,230,100,0.7)"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); for (const d of [-0.4, 0, 0.4]) { g.moveTo(x, y); g.lineTo(x + d * h, y - h); } g.stroke(); }

// ---- his own stone, big ----
const SX = 776, SY = 1690, SW = 510, SH = 760, LEAN = 0.035;
g.save(); g.fillStyle = "rgba(20,60,30,0.45)"; g.beginPath(); g.ellipse(SX + 40, SY + 6, 340, 44, 0, 0, 7); g.fill(); g.restore();
const big = () => { g.beginPath(); g.moveTo(-SW / 2, 0); g.lineTo(-SW / 2, -SH + 170); g.bezierCurveTo(-SW / 2, -SH - 50, SW / 2, -SH - 50, SW / 2, -SH + 170); g.lineTo(SW / 2, 0); g.closePath(); };
g.save(); g.translate(SX, SY); g.rotate(LEAN);
g.save(); g.translate(30, 8); big(); g.fillStyle = "#7f8796"; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.restore();
big(); g.fillStyle = lin(-SW / 2, -SH, SW / 2, 0, [[0, "#ffffff"], [0.5, "#e6e6e4"], [1, "#b9bec8"]]); g.fill(); g.save(); big(); g.clip(); for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? "rgba(110,118,135,0.25)" : "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse((rnd(i + 20) - 0.5) * SW, -rnd(i + 60) * SH, 6 + 12 * rnd(i), 4 + 6 * rnd(i + 5), rnd(i) * 3, 0, 7); g.fill(); } g.restore(); big(); g.lineWidth = 17; g.strokeStyle = INK; g.stroke();
g.textAlign = "center"; g.textBaseline = "alphabetic";
const cut = (t: string, y: number, s: number) => { g.font = `900 ${s}px Mont`; g.fillStyle = "rgba(255,255,255,0.95)"; g.fillText(t, 30, y + 5); g.fillStyle = "#2b2733"; g.fillText(t, 26, y); };
cut("OLD", -474, 132); cut("TOM", -350, 132); cut("R.I.P.", -182, 146);
g.restore();
// flowers at its foot
for (const [x, y, c] of [[560, 1690, "#ff6fa3"], [622, 1712, "#ffd93b"], [930, 1712, "#ff6fa3"], [988, 1694, "#ffffff"]] as [number, number, string][]) { for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(x + 17 * Math.cos(a), y + 17 * Math.sin(a), 15, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = "#f0a020"; g.fill(); }

// ---- Old Tom ----
const S = 2.12, AT: P2 = [372, 910], c = createCanvas(600 * S, 1000 * S), x = c.getContext("2d") as any; x.scale(S, S); let I: OverInfo | null = null;
const F: FrontOpts = { expr: "smile_closed", talk: "wide", mode: "stand", noArms: true, headTilt: -7, tilt: 3, seed: 4, light: -2.3, over: (p: Pen, i: OverInfo, l: "body" | "head") => { if (l === "head") I = i; kerchief(p, i, l); } } as unknown as FrontOpts;
bodyFront(new Pen(x), TOMMY, F); const i = I! as OverInfo, OX = AT[0] - 300 * S, OY = AT[1] - i.hc * S, C = (q: number, y: number): P2 => [OX + q * S, OY + y * S];
const arm = (q: [P2, P2, P2], w: number, a: string, b: string) => { const go = (lw: number, s: any) => { g.strokeStyle = s; g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(...q[0]); g.quadraticCurveTo(...q[1], ...q[2]); g.stroke(); }; go(w + 26, INK); go(w, lin(q[0][0], q[0][1], q[2][0], q[2][1], [[0, a], [1, b]])); };
const palm = (px: number, py: number, r: number, rot: number, open: boolean) => { g.save(); g.translate(px, py); g.rotate(rot); const f: [number, number, number][] = open ? [[-0.78, -1.05, -0.5], [-0.28, -1.42, -0.16], [0.26, -1.42, 0.16], [0.76, -1.08, 0.48], [1.2, -0.1, 1.25]] : [[-0.62, 0.62, 0], [-0.2, 0.74, 0], [0.24, 0.72, 0], [0.64, 0.58, 0]]; for (const pass of [0, 1]) { for (const [a, b] of f) { g.strokeStyle = pass ? "#ffcb9e" : INK; g.lineWidth = r * (pass ? 0.5 : 0.5) + (pass ? 0 : 22); g.lineCap = "round"; g.beginPath(); g.moveTo(a * r * 0.4, b * r * 0.3); g.lineTo(a * r, b * r); g.stroke(); } g.beginPath(); g.arc(0, 0, r * 0.78 + (pass ? 0 : 11), 0, 7); g.fillStyle = pass ? "#ffcb9e" : INK; g.fill(); } g.restore(); };
const sL = C(i.sh[0][0], i.sh[0][1] + 14), sR = C(i.sh[1][0], i.sh[1][1] + 14);
// one arm along the top of the stone, as if it were a garden fence
arm([sR, [sR[0] + 92, sR[1] + 20], [690, 986]], 48, "#efe6da", "#fffaf2");
g.save(); g.shadowColor = "rgba(10,40,30,0.55)"; g.shadowBlur = 28; g.shadowOffsetX = 8; g.drawImage(c, OX, OY); g.restore();
palm(702, 976, 46, 0.25, false);
// the other one waves
const wv: P2 = [96, 1050]; arm([sL, [sL[0] - 170, sL[1] + 120], wv], 48, "#efe6da", "#fffaf2"); palm(wv[0] + 2, wv[1] - 34, 50, -0.2, true);

// ---- edges, then the words ----
{ const q = g.createRadialGradient(540, 1000, 760, 540, 1000, 1300); q.addColorStop(0, "rgba(10,40,60,0)"); q.addColorStop(1, "rgba(10,40,60,0.4)"); g.fillStyle = q; g.fillRect(0, 0, W, H); } void glow;
const word = (t: string, y: number, size: number, col: string) => { g.font = `900 ${size}px Mont`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 22; g.shadowOffsetY = 10; g.lineWidth = 42; g.strokeStyle = INK; g.strokeText(t, 540, y); g.restore(); g.fillStyle = col; g.fillText(t, 540, y); };
word(L1, 372, 160, "#ffffff"); word(L2, 530, 160, "#ffd93b");
writeFileSync(OUT, cv.toBuffer("image/png"));
