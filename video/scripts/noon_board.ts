// Storyboard of "Why He Only Stole at Noon" (no rendering): node -r ./scripts/canvas_shim.cjs out/noon_board.cjs [frames]   (from video/)
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { SB, sheet, shoot } from "./storyboard";
import { SCENE, SUN, L } from "../src/videos/noon/story";
import { arriveOf, startOf } from "../src/shared/render/direct";
import { blockWorld } from "../src/videos/noon/block";
const w = blockWorld(), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), S = SCENE.shots, end = (i: number) => (i + 1 < S.length ? startOf(S[i + 1]) : SCENE.b);
const tint = (px: Uint8ClampedArray, mood: string) => { const [r, g, b, a] = mood === "night" ? [0.42, 0.52, 0.86, 8] : mood === "morning" ? [1.06, 0.9, 0.72, 0] : mood === "cellar" ? [0.95, 0.76, 0.56, 0] : [1.04, 1.03, 1, 0]; for (let i = 0; i < px.length; i += 4) { const y = Math.floor(i / 4 / SB.W) / SB.H; void y; px[i] = px[i] * r + a; px[i + 1] = px[i + 1] * g + a; px[i + 2] = px[i + 2] * b + a; } return px; };
const list = process.argv[2] ? process.argv[2].split(",").map(Number) : S.map((s, i) => { const k = ({ noon: 0.62, ground: 0.8, cell: 0.85, turns: 0.55, grows: 0.9, night: 0.6, lifts: 0.85 } as Record<string, number>)[s.id] ?? 0.5; return Math.round(arriveOf(s) + (end(i) - arriveOf(s)) * k); }), cells = list.map((f) => { w.frame(f, cam, null as never); const i = S.findIndex((s, k) => f >= startOf(s) && f < end(k)), m = w.light(f), sun = new THREE.Vector3(...(m === "morning" ? [-0.4, 0.5, 0.75] : [0.35, 0.85, 0.4])).normalize(); return { px: tint(shoot(w.root, cam, sun), m), label: `${i + 1} ${S[i].id}  ${(f / 30).toFixed(1)} s` }; });
void L; writeFileSync("out/noon_board.png", sheet(cells, 7)); console.log("drew", cells.length);
