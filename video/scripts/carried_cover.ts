// Sketch of the cover (layout check, no WebGL): out/carried_cover.png and its small sizes. Build and run it like carried_board.ts.
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { SB, shoot, size } from "./soft";
import { carriedWorld } from "../src/videos/carried/world";
(async () => { const w = await carriedWorld(undefined, true), cam = new THREE.PerspectiveCamera(30, 9 / 16, 0.05, 1500), scene = new THREE.Scene(); scene.add(w.root); size(1080, 1920); w.frame(0, cam, scene); const px = shoot(w.root, cam, new THREE.Vector3(0.66, 0.6, -0.46).normalize(), { sky: [0.84, 0.84, 0.86], ground: [0.5, 0.48, 0.46], sun: [0.62, 0.58, 0.5] });
  const { W, H } = SB, c = createCanvas(W, H), g = c.getContext("2d"), im = g.createImageData(W, H); im.data.set(px); g.putImageData(im as any, 0, 0);
  GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "CoverM"); g.textAlign = "center"; g.lineJoin = "round"; (g as any).letterSpacing = "-3px"; for (const [t, y, s, col] of [["HE CAN", 380, 190, "#ffffff"], ["WALK", 562, 214, "#ffd63d"]] as const) { g.font = `900 ${s}px CoverM`; g.lineWidth = 30; g.strokeStyle = "#1a102c"; g.strokeText(t, 540, y); g.fillStyle = col; g.fillText(t, 540, y); }
  writeFileSync("out/carried_cover.png", c.toBuffer("image/png")); for (const [a, b, n] of [[180, 320, "mobile"], [94, 168, "small"]] as const) { const q = createCanvas(a, b), k = q.getContext("2d"); k.imageSmoothingQuality = "high"; k.drawImage(c, 0, 0, a, b); writeFileSync(`out/carried_cover_${n}.png`, q.toBuffer("image/png")); } console.log("cover sketch"); })();
