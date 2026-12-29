// Headless check of the cast in motion (drawings only): every pose, expression, gesture and mouth draws without an error or a leftover on the pen,
// nobody leaves the 600x1000 card, and castStand / castWalk place them from any side. Writes out/cast_motion.png. Run like scripts/cast_eight.ts.
import * as THREE from "three";
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { Pen, Expr, Gesture } from "../src/shared/actor/rig/toon";
import { CAST, castFront, castSide } from "../src/shared/cast";
import { castStand, castWalk } from "../src/shared/cast/stage";
const EX: Expr[] = ["neutral", "stern", "grin", "laugh", "whistle", "nervous", "shock", "relief", "dazed", "pained", "smile", "smile_closed", "lick", "sly", "wink", "scheme", "grump", "doubt", "joy", "wow", "angry", "smug", "worry"];
const GE: Gesture[] = ["point", "palm", "up", "wag", "hips", "facepalm", "cross", "count", "chest", "shrug", "wave", "clap", "grip"];
let n = 0; const bad: string[] = [];
const run = (name: string, fn: (p: Pen) => void, pad = 0) => {
  const c = createCanvas(700, 1100), g = c.getContext("2d") as any; g.translate(50, 100); const p = new Pen(g); fn(p); n++;
  const left = Object.keys(p).filter((k) => !["g", "ol", "rot"].includes(k)); if (left.length || p.rot) bad.push(`${name}: pen not clean (${left})`);
  const d = g.getImageData(0, 0, 700, 1100).data; let x0 = 700, x1 = 0, y0 = 1100;
  for (let y = 0; y < 1100; y += 2) for (let x = 0; x < 700; x += 2) if (d[(y * 700 + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
  if (!pad && (x0 < 50 || x1 > 650 || y0 < 100)) bad.push(`${name}: outside the card (${x0 - 50}..${x1 - 50}, top ${y0 - 100})`);
};
for (const c of CAST) {
  for (const e of EX) { run(`${c.name} ${e}`, (p) => castFront(p, c, { expr: e })); run(`${c.name} ${e} side`, (p) => castSide(p, c, { expr: e })); run(`${c.name} ${e} blink`, (p) => castFront(p, c, { expr: e, turn: -1, blink: 1 })); }
  for (const t of ["shut", "small", "wide", "round", "teeth"] as const) run(`${c.name} talk ${t}`, (p) => castFront(p, c, { talk: t, turn: 1 }));
  for (const name of GE) run(`${c.name} ${name}`, (p) => castFront(p, c, { gesture: { name, k: 1 } }), name === "facepalm" ? 0 : 0);
  for (let y = 0; y <= 1.5; y += 0.25) for (const s of [-1, 1]) for (const back of [false, true]) run(`${c.name} turn ${y * s} ${back}`, (p) => castFront(p, c, { turn: y * s, back }));
}
// a turn in 12 steps and a walk round a circle, through castStand / castWalk
const W = 12, S = 200, sh = createCanvas(S * W, 330 * 16), g = sh.getContext("2d") as any; g.fillStyle = "#cfe0ea"; g.fillRect(0, 0, sh.width, sh.height);
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); cam.position.set(0, 1.2, 7); cam.lookAt(0, 0.9, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
CAST.forEach((c, r) => {
  for (let i = 0; i < W; i++) for (const walk of [0, 1]) {
    const cv = createCanvas(600, 1000), cg = cv.getContext("2d") as any; cg.translate(0, walk ? 70 : 0); const p = new Pen(cg); let mirror = false;
    const card = { visible: true, draw: (fn: any) => fn(p), place: (_a: any, _c: any, _s: any, o: any) => { mirror = !!o?.mirror; } } as any, a = (i / W) * 2 * Math.PI;
    if (walk) { const R = castWalk(c, { cam, card, light: -2.1, key: `w${r}`, posAt: (f) => { const b = (f / 240) * 2 * Math.PI; return [1.6 * Math.cos(b), 0, 1.6 * Math.sin(b)]; }, f0: 0, f1: 240, f: 6 + i * 19, idle: { blink: 0, breath: 0, tilt: 0, headTilt: 0 } }); mirror = R.mirror; }
    else castStand(c, { cam, sun: [0.4, -0.8, -0.4], card, t: 0.5, at: [0, 0, 0], to: [Math.sin(a), Math.cos(a)] });
    g.save(); g.translate(i * S + (mirror ? S : 0), (r * 2 + walk) * 330); if (mirror) g.scale(-1, 1); g.drawImage(cv, 0, 0, S, 330); g.restore(); n++;
  }
});
writeFileSync("out/cast_motion.png", sh.toBuffer("image/png"));
console.log(`${n} drawings, ${bad.length} problems`); for (const b of bad.slice(0, 40)) console.log("  " + b);
