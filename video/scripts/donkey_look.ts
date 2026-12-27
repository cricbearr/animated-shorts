// The look board of "Why Ten Suspects Pulled a Donkey's Tail": the painted donkey and the edge light on the real cameras (a drawing, no rendering). From video/:
//   npx esbuild scripts/donkey_look.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/donkey_look.cjs && node -r ./scripts/canvas_shim.cjs out/donkey_look.cjs [frames] [width]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { createCanvas } from "@napi-rs/canvas";
import { kitLoader } from "./storyboard";
import { lookShot } from "./look_board";
import { donkeyWorld } from "../src/videos/donkey/world";
import { pictureAt } from "../src/videos/donkey/story";
(async () => { const w = await donkeyWorld(kitLoader("public/donkey/kenney")), cam = new THREE.PerspectiveCamera(52, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root); const list = (process.argv[2] ?? "10,435,560,680,850,1240").split(",").map(Number), W = Number(process.argv[3] ?? 540), H = Math.round((W * 16) / 9), n = Math.min(4, list.length), s = createCanvas(W * n, H * Math.ceil(list.length / n)), g = s.getContext("2d");
  list.forEach((f, i) => { const r = w.frame(f, cam, scene) as any, c = lookShot(w.root, cam, new THREE.Vector3(-0.62, 0.68, 0.16).normalize(), W, H, process.env.NOEDGE ? undefined : r.edge); g.drawImage(c, (i % n) * W, Math.floor(i / n) * H); g.fillStyle = "#fff"; g.font = "18px sans-serif"; g.fillText(pictureAt(f) + " f" + f, (i % n) * W + 8, Math.floor(i / n) * H + 22); });
  writeFileSync("out/donkey_look.png", s.toBuffer("image/png")); console.log("drew", list.length); })();
