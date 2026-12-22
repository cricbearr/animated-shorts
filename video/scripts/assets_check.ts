// Locks the approved village and plants (draft 11 of soupbars, approved by the owner 2026-12-22) and proves they work in a new
// scene. No WebGL, no rendering, a few seconds. Run it after any change to shared/build/village.ts, plants.ts or env.ts (from video/):
//   npx esbuild scripts/assets_check.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas --alias:remotion=./scripts/remotion_stub.ts \
//     --outfile=out/assets_check.cjs && node -r ./scripts/canvas_shim.cjs out/assets_check.cjs
// FAIL on a fingerprint = the approved look changed. Put the change behind an option instead; only the owner approves a new
// look, and then the new values (printed with --print) replace the ones below.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { HOUSE_KIT, house, loadKit } from "../src/shared/build/village";
import { plant, PlantKind } from "../src/shared/build/plants";
import { farLayer } from "../src/shared/build/env";
import { Buckets } from "../src/shared/build/geo";
import { paintAll, specs, matFor } from "../src/videos/starter/mats";
import { pbr } from "../src/shared/render/material";

const APPROVED: Record<string, string> = {
  "cottage 1": "782:cc7ad6d3a7e5", "cottage 2": "852:c7eb4c1934c6", "cottage 3": "1912:22d14a7bfc03",
  "house 1": "1680:ce26e63f227f", "house 2": "1734:1f576c08230c", "house 3": "2294:ec63b59c87e2",
  "broadleaf": "757:0d98fd6e4fab", "broadleaf far": "313:f67c7062dacc", "poplar": "479:1cb184b34837",
  "poplar far": "174:33093aa010b1", "conifer": "180:b1b98bb1b20b", "conifer far": "68:a0719e1cb1a1",
  "bush": "458:8770fd91f7cf", "bush far": "215:2bc2fb7754e3",
};
// positions, normals and colours rounded to 0.1 mm / 0.0001, so the check does not depend on the machine
const print = (g: THREE.BufferGeometry) => { const h = createHash("sha1"); for (const k of ["position", "normal", "color"]) { const a = g.attributes[k].array, o = new Int32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = Math.round(a[i] * 1e4); h.update(Buffer.from(o.buffer)); } return `${g.attributes.position.count / 3}:${h.digest("hex").slice(0, 12)}`; };
const main = async () => {
  let bad = 0; const say = (ok: boolean, t: string) => { if (!ok) bad++; console.log(ok ? "PASS " : "FAIL ", t); }, got: Record<string, string> = {};
  const dir = resolve(__dirname, "../../assets/kenney/fantasy-town-kit"), gl = new GLTFLoader();
  gl.register(() => ({ name: "stubTextures", loadTexture: () => Promise.resolve(new THREE.Texture()) }) as never);
  const kit = await loadKit(HOUSE_KIT, "", (n) => new Promise((ok, no) => { const b = readFileSync(`${dir}/${n}.glb`); gl.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (g) => ok(g.scene), no); }));
  say(kit.size === HOUSE_KIT.length, `every house piece is in assets/kenney (${kit.size} of ${HOUSE_KIT.length})`);
  for (const kind of ["cottage", "house"] as const) for (const seed of [1, 2, 3]) got[`${kind} ${seed}`] = print(house(kit, [0, 0, 0], 0, { kind, seed })!);
  for (const kind of ["broadleaf", "poplar", "conifer", "bush"] as PlantKind[]) for (const far of [false, true]) got[`${kind}${far ? " far" : ""}`] = print(plant(kind, [0, 0, 0], { h: 6, seed: 4, far }));
  if (process.argv.includes("--print")) console.log(JSON.stringify(got, null, 2));
  for (const [k, v] of Object.entries(got)) say(APPROVED[k] === v, `approved shape: ${k} (${v.split(":")[0]} triangles)`);
  // the far layer: off by default, on by option
  const M = matFor(specs(paintAll())), far = (o: Parameters<typeof farLayer>[3]) => { const b = new Buckets(), r = new THREE.Group(); farLayer(b, r, (k) => (k === "plants" ? plants : M(k)), o); b.meshes((k) => (k === "plants" ? plants : M(k)), r); return r; };
  // a new scene with the starter's own leaf set: the two materials a short adds
  const leaf = specs(paintAll()).clump.set, plants = pbr({ key: "plants", set: leaf, vcol: true, normal: 0.8, vary: "blend" }), village = pbr({ key: "village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 });
  const off = far({}), on = far({ plants: {} }), has = (r: THREE.Group) => r.children.some((c) => c.name === "plants");
  say(!has(off), "farLayer without the option: no new plants"); say(has(on), "farLayer({ plants: {} }): the four plants");
  const scene = new THREE.Group(); scene.add(on, new THREE.Mesh(house(kit, [0, 0, -12], 0.4, { kind: "cottage", seed: 8 })!, village), new THREE.Mesh(plant("broadleaf", [5, 0, -10], { h: 6, seed: 9 }), plants));
  let nan = 0; scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const v of m.geometry.attributes.position.array) if (!Number.isFinite(v)) nan++; });
  say(nan === 0, "a new scene builds from the shared assets and the starter's materials");
  console.log(bad ? `${bad} FAIL` : "0 FAIL"); process.exit(bad ? 1 : 0);
};
main().catch((e) => { console.error(e); process.exit(1); });
