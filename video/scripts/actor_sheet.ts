// Pose sheet of the shared character rig -> out/actor_sheet.png (a design sheet like mascot_sheet.ts, not a video render).
//   npm i --no-save @napi-rs/canvas && npx esbuild scripts/actor_sheet.ts --bundle --platform=node --format=cjs \
//     --external:@napi-rs/canvas --outfile=out/actor_sheet.cjs && node out/actor_sheet.cjs   (run from video/)
// Rows: talk mouths, front gestures, seated -> standing, walk cycle, run cycle, a walk settling into a stand, side gestures.
import { createCanvas } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "fs";
import { Pen, bodyFront, bodySide, Outfit, FrontOpts, SideOpts, Gesture, TalkShape, SideGesture } from "../src/shared/actor/toon";

export const TEST_A: Outfit = { jacket: "#e0803a", pants: "#3b4a6b", boots: "#3a2a22", hat: "hair", hair: "#2a1d18", skin: "#e9b98a" };
export const TEST_B: Outfit = { jacket: "#4f7f5a", pants: "#4a4038", boots: "#2b2320", hat: "hair", hair: "#3a3a3a", skin: "#d9a273", moustache: "#2a201a", build: "stout" };

const CW = 190, CH = 330, K = CW / 600, COLS = 11;
const rows: { title: string; cells: [string, (p: Pen) => void][] }[] = [];
const F = (o: Outfit, fo: FrontOpts) => (p: Pen) => bodyFront(p, o, { mode: "stand", seed: 3, ...fo });
const S = (o: Outfit, so: SideOpts) => (p: Pen) => bodySide(p, o, { seed: 3, ...so });
const talks: TalkShape[] = ["shut", "small", "wide", "round", "teeth"];
rows.push({ title: "TALK MOUTHS (expression stays: neutral, stern, shock)", cells: [
  ...talks.map((t) => [t, F(TEST_A, { talk: t })] as [string, (p: Pen) => void]),
  ...talks.slice(1).map((t) => ["stern + " + t, F(TEST_B, { talk: t, expr: "stern", seed: 5 })] as [string, (p: Pen) => void]),
  ["side wide", S(TEST_A, { mode: "stand", talk: "wide" })], ["side teeth", S(TEST_B, { mode: "stand", talk: "teeth", expr: "stern", seed: 5 })],
] });
const gs: Gesture[] = ["point", "palm", "up", "wag", "hips", "facepalm", "cross", "count", "chest", "shrug", "wave"];
rows.push({ title: "GESTURES, front (k = 1)", cells: gs.map((g) => [g, F(TEST_A, { gesture: { name: g, k: 1, t: 0.08 }, talk: g === "facepalm" ? null : "small" })]) });
rows.push({ title: "GESTURE EASING: point at k = -0.12, 0.3, 0.7, 1.12, 1  |  left arm: point, count, chest", cells: [
  ...[-0.12, 0.3, 0.7, 1.12, 1].map((k) => ["k " + k, F(TEST_B, { gesture: { name: "point", k }, seed: 5, expr: "stern" })] as [string, (p: Pen) => void]),
  ...(["point", "count", "chest"] as Gesture[]).map((g) => ["left " + g, F(TEST_B, { gesture: { name: g, k: 1, side: -1 }, seed: 5 })] as [string, (p: Pen) => void]),
] });
rows.push({ title: "SEATED -> STANDING (mode rise, pose 0 .. 1; feet stay on the floor)", cells: [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((k) => ["pose " + k, F(TEST_A, { mode: "rise", pose: k })]) });
rows.push({ title: "WALK, side (phase 0 .. 1)", cells: Array.from({ length: COLS }, (_, i) => ["ph " + (i / COLS).toFixed(2), S(TEST_A, { mode: "walk", phase: i / COLS })]) });
rows.push({ title: "RUN, side (phase 0 .. 1)", cells: Array.from({ length: COLS }, (_, i) => ["ph " + (i / COLS).toFixed(2), S(TEST_B, { mode: "run", phase: i / COLS, seed: 5 })]) });
rows.push({ title: "WALK SETTLING (amp 1 -> 0)  |  side gestures", cells: [
  ...[1, 0.75, 0.5, 0.25, 0].map((a, i) => ["amp " + a, S(TEST_A, { mode: "walk", phase: 0.1 + i * 0.13, amp: a })] as [string, (p: Pen) => void]),
  ...(["point", "palm", "up", "wag"] as SideGesture[]).map((g) => [g, S(TEST_B, { mode: "stand", gesture: { name: g, k: 1 }, talk: "wide", seed: 5 })] as [string, (p: Pen) => void]),
  ["front walk", F(TEST_A, { mode: "march", phase: 0.25 })], ["front amp .3", F(TEST_A, { mode: "march", phase: 0.25, amp: 0.3 })],
] });

const W = COLS * CW + 40, H = rows.length * (CH + 46) + 20;
const c = createCanvas(W, H), g = c.getContext("2d") as any;
g.fillStyle = "#f6efe0"; g.fillRect(0, 0, W, H);
rows.forEach((r, ri) => {
  const y0 = 14 + ri * (CH + 46);
  g.fillStyle = "#241726"; g.font = "bold 18px sans-serif"; g.fillText(r.title, 20, y0 + 16);
  g.fillStyle = "#d8cdb8"; g.fillRect(20, y0 + 24 + CH - 8, W - 40, 3); // floor
  r.cells.forEach(([name, draw], ci) => {
    const x = 20 + ci * CW;
    g.save(); g.translate(x, y0 + 24); g.scale(K, K); draw(new Pen(g)); g.restore();
    g.fillStyle = "#5a4a55"; g.font = "13px sans-serif"; g.fillText(name, x + 8, y0 + 24 + CH + 12);
  });
});
mkdirSync(process.cwd() + "/out", { recursive: true });
writeFileSync(process.cwd() + "/out/actor_sheet.png", c.toBuffer("image/png"));
console.log("wrote out/actor_sheet.png", W, H);
