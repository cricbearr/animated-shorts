// The goat on its own, as a flat sketch (a drawing for checking, not a render: no shadows, textures, glow or blur), from several sides. From video/:
//   npx esbuild scripts/goat_look.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts --outfile=out/goat_look.cjs && node -r ./scripts/canvas_shim.cjs out/goat_look.cjs [views] [out.png]
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { createCanvas } from "@napi-rs/canvas";
import { Goat, type GoatPose } from "../src/videos/goat/animal";
import { materials, paintAll } from "../src/videos/goat/mats";
import { sketch } from "./goat_sketch";
const V: Record<string, { p: GoatPose; c: [number, number, number]; l: [number, number, number]; fov?: number }> = {
  front: { p: { mode: "sit", bite: 1, chew: 0.25, leaf: 1, t: 0 }, c: [0.0, 0.86, 1.25], l: [0, 0.7, 0], fov: 38 }, three: { p: { mode: "paws", bite: 1, chew: 0.1, leaf: 0.6 }, c: [0.75, 0.86, 0.95], l: [0, 0.68, 0.03], fov: 38 }, side: { p: { mode: "sit", bite: 0 }, c: [1.3, 0.8, 0.05], l: [0, 0.66, 0.03], fov: 42 },
  face: { p: { mode: "sit", bite: 1, chew: 0.2, leaf: 0.9 }, c: [0.16, 0.8, 0.85], l: [0, 0.755, 0.08], fov: 27 }, laugh: { p: { mode: "sit", laugh: 1, jaw: 1, lid: 0.5 }, c: [0.25, 0.76, 1.1], l: [0, 0.74, 0.06], fov: 34 }, farm: { p: { mode: "stand", look: 0.5, bite: 1, chew: 0.2 }, c: [1.55, 0.85, 1.4], l: [0, 0.55, 0.05], fov: 42 }, back: { p: { mode: "sit", look: 0 }, c: [0.3, 0.9, -1.3], l: [0, 0.66, 0], fov: 40 }, sitfull: { p: { mode: "sit", look: 0.5 }, c: [0.9, 0.8, 1.2], l: [0, 0.6, 0], fov: 50 },
};
const list = (process.argv[2] ?? "front,three,side,face").split(","), W = 620, H = 820, s = createCanvas(W * Math.min(4, list.length), H * Math.ceil(list.length / 4)), g = s.getContext("2d"), t0 = Date.now(), root = new THREE.Group(), goat = new Goat(root, materials(paintAll()), { hairs: Number(process.env.HAIRS ?? 1) }); console.log("built in", (Date.now() - t0) / 1000);
let tr = 0; root.traverse((o: any) => { if (o.isMesh) tr += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); console.log("triangles", Math.round(tr));
list.forEach((k, i) => { const v = V[k], cam = new THREE.PerspectiveCamera(v.fov ?? 40, W / H, 0.05, 50); cam.position.set(...v.c); cam.lookAt(...v.l); cam.updateMatrixWorld(); goat.set(v.p); g.drawImage(sketch(root, cam, new THREE.Vector3(-0.55, 0.65, 0.5).normalize(), W, H, { ss: 2 }), (i % 4) * W, Math.floor(i / 4) * H); });
writeFileSync(process.argv[3] ?? "out/goat_look.png", s.toBuffer("image/png"));
