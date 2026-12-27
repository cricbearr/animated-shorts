// Cover of "Why Ten Suspects Pulled a Donkey's Tail" (thumbnail skill, 2026-12-27; see BRIEF.md). In the tent: the donkey's bored face up close, and behind it the cook
// with its tail in both fists, bracing for the scream. No soot anywhere: that is the twist. The donkey is the short's own model, the rest is drawn flat. Run from video/:
//   npx esbuild ../shorts/donkey/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:three=$PWD/node_modules/three \
//     --alias:remotion=$PWD/scripts/remotion_stub.ts --outfile=node_modules/.dk_cover.cjs && node -r ./scripts/canvas_shim.cjs node_modules/.dk_cover.cjs [LINE1 LINE2 out.png]
import * as THREE from "three";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen, bodyFront } from "../../../video/src/shared/actor/rig/toon";
import type { FrontOpts, Outfit, OverInfo } from "../../../video/src/shared/actor/rig/toon";
import { TEN, sweat } from "../../../video/src/videos/donkey/people";
import { Donkey } from "../../../video/src/videos/donkey/beast";
import { lookShot } from "../../../video/scripts/look_board";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "PLEASE DON'T", L2 = process.argv[3] ?? "SCREAM", OUT = process.argv[4] ?? "../shorts/donkey/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, INK = "#15101f";
const glow = (x: number, y: number, r: number, stops: [number, string][]) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (const [k, s] of stops) q.addColorStop(k, s); g.fillStyle = q; g.fillRect(0, 0, W, H); };

// ---- inside the tent: red and cream stripes that run up to the ridge, dark at the edges, warm light behind the cook ----
const N = 11, cx = 470; for (let i = 0; i < N; i++) { const a = (i - N / 2) / N, b = (i + 1 - N / 2) / N; g.fillStyle = i % 2 ? "#e9c79b" : "#b3202c"; g.beginPath(); g.moveTo(cx + a * 700, -60); g.lineTo(cx + b * 700, -60); g.lineTo(cx + b * 2300, 1500); g.lineTo(cx + a * 2300, 1500); g.closePath(); g.fill(); }
g.fillStyle = "#8a5a34"; g.fillRect(0, 1470, W, 450); for (let i = 0; i < 90; i++) { const r = (k: number) => { const v = Math.sin(i * 91.7 + k * 13.1) * 43758.5; return v - Math.floor(v); }, x = r(1) * W, y = 1490 + r(2) * 420, t = r(3) * 3.1, l = 26 + 30 * r(4); g.strokeStyle = r(5) > 0.5 ? "#e3b95a" : "#c4913f"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l * 0.4); g.stroke(); }
g.fillStyle = "rgba(52,8,30,0.42)"; g.fillRect(0, 0, W, H); glow(300, 900, 760, [[0, "rgba(255,214,140,0.85)"], [0.45, "rgba(255,170,90,0.36)"], [1, "rgba(255,150,80,0)"]]);

// ---- the cook, behind the donkey ----
const S = 1.44, HEAD: P2 = [214, 858], c = createCanvas(700 * S, 1000 * S), x = c.getContext("2d") as any; x.scale(S, S); x.translate(50, 0); let I: OverInfo | null = null; const q = TEN[0];
const O: Outfit = { ...q.o, skin: "#ffd0a6", hair: "#7a3f1e", moustache: "#7a3f1e", jacket: "#ffffff" };
bodyFront(new Pen(x), O, { mode: "stand", noArms: true, seed: 3, light: -2.3, expr: (process.env.EXPR ?? "pained"), turn: 0.2, headTurn: 0.2, headTilt: -8, tilt: -4, shoulders: 1, over: (p: any, i: OverInfo, l: any) => { if (l === "head") I = i; q.over!(p, i, l); sweat(0.12)(p, i, l); } } as FrontOpts);
const i = I! as OverInfo, OX = HEAD[0] - 350 * S, OY = HEAD[1] - i.hc * S, C = (a: number, b: number): P2 => [OX + (a + 50) * S, OY + b * S]; g.save(); g.shadowColor = "rgba(40,5,20,0.6)"; g.shadowBlur = 30; g.drawImage(c, OX, OY); g.restore();

// ---- the donkey, up close ----
const root = new THREE.Group(), d = new Donkey(root) as any, DW = 2200, DH = 2600, cam = new THREE.PerspectiveCamera(64, DW / DH, 0.05, 100); cam.position.set(2.1, 1.95, 0.82); cam.lookAt(0.55, 1.22, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
d.set(0, 0, 0, { f: 0, lid: 0.52, straw: true, look: 0, chew: 0.2 }, cam.position); d.ears[1].rotation.set(0.62, 0.2, 0.55); d.ears[0].rotation.set(-0.5, -0.2, 0.5); for (const t of [d.tail, d.tuft]) { t.m.visible = false; if (t.ink) t.ink.visible = false; } root.updateMatrixWorld(true);
const dk = lookShot(root, cam, new THREE.Vector3(-0.3, 0.7, 0.5).normalize(), DW, DH) as any, dx = dk.getContext("2d"), im = dx.getImageData(0, 0, DW, DH); for (let y = 0; y < DH; y++) { const e = [0.45 + 0.25 * (y / DH), 0.66 + 0.12 * (y / DH), 0.95].map((v) => 255 * v ** (1 / 2.2)); for (let k = y * DW * 4, n = 0; n < DW; n++, k += 4) if (Math.abs(im.data[k] - e[0]) < 2.5 && Math.abs(im.data[k + 1] - e[1]) < 2.5 && Math.abs(im.data[k + 2] - e[2]) < 2.5) im.data[k + 3] = 0; else { im.data[k] = Math.min(255, im.data[k] * 1.12); im.data[k + 1] = Math.min(255, im.data[k + 1] * 1.12); im.data[k + 2] = Math.min(255, im.data[k + 2] * 1.16); } } dx.putImageData(im, 0, 0);
const DS = Number(process.env.DS ?? 0.7), DX = Number(process.env.DX ?? -112), DY = Number(process.env.DY ?? 500), see = (p: [number, number, number]): P2 => { const v = d.body.localToWorld(new THREE.Vector3(...p)).project(cam); return [DX + ((v.x + 1) / 2) * DW * DS, DY + ((1 - v.y) / 2) * DH * DS]; };
// its tail, pulled tight across his white apron: from the rump into his two fists, the tuft hanging out of them (standing up it reads as a paintbrush)
const T0 = see([-0.8, 1.3, 0]), F1: P2 = [186, 1142], F2: P2 = [112, 1160];
const line = (p: P2[], w: number, col: string) => { g.lineCap = "round"; g.lineJoin = "round"; for (const [lw, s] of [[w + 24, INK], [w, col]] as [number, string][]) { g.strokeStyle = s; g.lineWidth = lw; g.beginPath(); g.moveTo(...p[0]); if (p.length === 3) g.quadraticCurveTo(...p[1], ...p[2]); else p.slice(1).forEach((z) => g.lineTo(...z)); g.stroke(); } };
g.save(); g.translate(92, 1186); g.rotate(0.04); g.beginPath(); g.moveTo(-16, -6); g.bezierCurveTo(-78, 60, -86, 150, -62, 214); g.lineTo(-40, 184); g.lineTo(-22, 252); g.lineTo(2, 196); g.lineTo(26, 238); g.lineTo(38, 176); g.lineTo(62, 200); g.bezierCurveTo(74, 130, 60, 50, 18, -8); g.closePath(); g.fillStyle = "#3a3266"; g.fill(); g.lineWidth = 13; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = "#7268b0"; for (const [a, b] of [[-34, -44], [-2, -6], [28, 34]]) { g.beginPath(); g.moveTo(a * 0.6, 50); g.quadraticCurveTo(a, 100, b, 160); g.stroke(); } g.restore();
line([[T0[0] + 30, T0[1] + 40], [T0[0] - 30, T0[1] - 156], F1], 40, "#7c90cc");
const sL = C(i.sh[0][0], i.sh[0][1] + 14), sR = C(i.sh[1][0], i.sh[1][1] + 14), fist = (p: P2, a: number) => { g.save(); g.translate(p[0], p[1]); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 54, 42, 0, 0, 7); g.fillStyle = "#ffd0a6"; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; for (const k of [-18, 6, 30]) { g.beginPath(); g.moveTo(k, -22); g.quadraticCurveTo(k + 7, 0, k, 22); g.stroke(); } g.restore(); };
line([sR, [sR[0] + 6, sR[1] + 104], [F1[0] + 6, F1[1] + 2]], 42, "#f4efe6"); line([sL, [sL[0] - 40, sL[1] + 80], F2], 42, "#ffffff"); fist(F2, -0.2); fist(F1, -0.15);
g.save(); g.shadowColor = "rgba(30,4,20,0.65)"; g.shadowBlur = 34; g.imageSmoothingQuality = "high"; g.drawImage(dk, DX, DY, DW * DS, DH * DS); g.restore();

// a hairline where the model's neck meets its barrel: painted over in the coat colour
g.lineCap = "round"; g.lineWidth = 12; g.strokeStyle = "#8596d3"; g.beginPath(); g.moveTo(516, 1372); g.quadraticCurveTo(532, 1460, 606, 1546); g.stroke(); g.fillStyle = "#8b9bd6"; g.beginPath(); g.arc(705, 1600, 11, 0, 7); g.fill();

// ---- edges, then the words ----
{ const z = g.createRadialGradient(540, 1000, 700, 540, 1000, 1260); z.addColorStop(0, "rgba(30,2,20,0)"); z.addColorStop(1, "rgba(30,2,20,0.6)"); g.fillStyle = z; g.fillRect(0, 0, W, H); }
const word = (t: string, y: number, size: number, col: string) => { g.font = `900 ${size}px Mont`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 22; g.shadowOffsetY = 10; g.lineWidth = 40; g.strokeStyle = INK; g.strokeText(t, 540, y); g.restore(); g.fillStyle = col; g.fillText(t, 540, y); };
word(L1, 340, 120, "#ffffff"); word(L2, 502, 182, "#ffd93b");
writeFileSync(OUT, cv.toBuffer("image/png")); console.log("tail root", T0);
