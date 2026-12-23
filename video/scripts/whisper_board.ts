// Storyboard of "Why Nobody Entered This House" (no rendering): node -r ./scripts/canvas_shim.cjs out/whisper_board.cjs [frames]   (from video/)
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { SB, sheet, shoot } from "./storyboard";
import { SCENE } from "../src/videos/whisper/story";
import { arriveOf, startOf } from "../src/shared/render/direct";
import { Mood, blockWorld } from "../src/videos/whisper/block";
const w = blockWorld(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), S = SCENE.shots, end = (i: number) => (i + 1 < S.length ? startOf(S[i + 1]) : SCENE.b), WH = SB.W, HH = SB.H;
const T: Record<Mood, number[]> = { night: [0.4, 0.5, 0.82, 8], candle: [0.17, 0.2, 0.36, 5], black: [0.13, 0.16, 0.32, 5], moon: [0.6, 0.72, 0.98, 6], day: [1.03, 1.02, 1, 0], dusk: [0.92, 0.7, 0.66, 0] };
const finish = (px: Uint8ClampedArray, mood: Mood) => {
  const [r, g, b, a] = T[mood], P = (p: number[]) => { const v = new THREE.Vector3(...(p as [number, number, number])).project(cam); return [((v.x + 1) * WH) / 2, ((1 - v.y) * HH) / 2]; }, size = (p: number[], m: number) => (m / (new THREE.Vector3(...(p as [number, number, number])).applyMatrix4(cam.matrixWorldInverse).z * -Math.tan((cam.fov * Math.PI) / 360))) * (HH / 2), G = w.glow(), gp = G && P(G.p), gr = G ? Math.max(4, size(G.p, G.r)) : 1;
  for (let y = 0; y < HH; y++) for (let x = 0; x < WH; x++) { const i = (y * WH + x) * 4; let k = 0; if (gp) { const d = Math.hypot(x - gp[0], y - gp[1]) / gr; k = d < 1 ? (1 - d * d) ** 1.5 : 0; } px[i] = px[i] * (r + (1.05 - r) * k) + a; px[i + 1] = px[i + 1] * (g + (0.84 - g) * k) + a; px[i + 2] = px[i + 2] * (b + (0.56 - b) * k) + a; }
  for (const d of w.dots()) { const c = new THREE.Color(d.col), [X, Y] = P(d.p), R = Math.max(1, size(d.p, d.r)), s = c.getHex(THREE.SRGBColorSpace); for (let y = Math.floor(Y - R); y <= Y + R; y++) for (let x = Math.floor(X - R); x <= X + R; x++) if (x >= 0 && y >= 0 && x < WH && y < HH && (x - X) ** 2 + (y - Y) ** 2 <= R * R) { const i = (y * WH + x) * 4; px[i] = s >> 16; px[i + 1] = (s >> 8) & 255; px[i + 2] = s & 255; } }
  return px; };
const K: Record<string, number | number[]> = { window: 0.8, mayor: [0.08, 0.32, 0.55, 0.92], dark: 0.6, hole: 0.03, chair: 0.62, neck: 0.4, curtain: 0.75, parrot: [0.04, 0.3, 0.72], chair2: [0.1, 0.9], scissors: [0.05, 0.8], sign: [0.32, 0.7], again: 0.8, next: [0.2, 0.8], street: 0.35, queue: 0.7, eyes: 0.5, out: 0.3 };
const list = process.argv[2] ? process.argv[2].split(",").map(Number) : S.flatMap((s, i) => [K[s.id] ?? 0.5].flat().map((k) => Math.round(arriveOf(s) + (end(i) - arriveOf(s)) * k)));
const cells = list.map((f) => { w.frame(f, cam); const i = S.findIndex((s, k) => f >= startOf(s) && f < end(k)), m = w.mood(f); return { px: finish(shoot(w.root, cam, new THREE.Vector3(0.35, 0.8, 0.5).normalize()), m), label: `${i + 1} ${S[i].id}  ${(f / 30).toFixed(1)} s` }; });
writeFileSync("out/whisper_board.png", sheet(cells, 8)); console.log("drew", cells.length);
