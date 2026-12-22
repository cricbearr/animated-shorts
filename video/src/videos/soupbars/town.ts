// SOUPBARS valley under the keep (visual review 2026-12-21): the view out of the cell window is on screen in nine shots,
// and draft 6 showed a repeating dotted mud texture and plain box houses there. Here: a calm patchwork of fields in
// vertex colour (no tiling texture to repeat from 14 m up), and a small town assembled from the Kenney Fantasy Town kit
// (CC0, assets/kenney/fantasy-town-kit, copied to public/soupbars/kenney): one-cell houses of one or two storeys with
// stone or timber walls, shutters, doors, pointed roofs and chimneys, a market square with stalls, a fountain and a cart,
// trees. Every piece shares the kit's colormap, so the whole town is merged into one mesh (one draw call).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { staticFile } from "remotion";
import { rng } from "../../shared/render/noise";
import { worldUV } from "../../shared/build/geo";

export const KIT = ["wall", "wall-window-shutters", "wall-window-small", "wall-wood", "wall-wood-window-shutters", "wall-wood-window-small", "wall-door",
  "wall-wood-door", "roof-point", "roof-high-point", "chimney", "stall-red", "stall-green", "tree-high-round", "tree", "tree-crooked", "fountain-round", "cart", "fence", "lantern"] as const;
export type Kit = Map<string, THREE.Object3D>;

/** loads the pieces (an empty kit where loading fails, e.g. the headless check: the valley is then built without a town) */
/** load: the headless check passes its own loader (files from disk); the render uses staticFile */
export const loadKit = async (load?: (name: string) => Promise<THREE.Object3D>): Promise<Kit> => {
  const kit: Kit = new Map(), loader = new GLTFLoader();
  const one = load ?? ((n: string) => loader.loadAsync(staticFile(`soupbars/kenney/${n}.glb`)).then((g) => g.scene as THREE.Object3D));
  await Promise.all(KIT.map((n) => one(n).then((o) => kit.set(n, o as THREE.Group)).catch(() => undefined)));
  return kit;
};

/** the fields: rolling ground (flat round the keep's rock), patchwork colours in big soft-edged plots */
export const valley = (mat: THREE.Material): THREE.Mesh => {
  const S = 420, g = new THREE.PlaneGeometry(S, S, 180, 180); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col: number[] = [];
  const pal: [number, number, number][] = [[0.42, 0.55, 0.26], [0.36, 0.48, 0.22], [0.62, 0.58, 0.3], [0.5, 0.56, 0.28], [0.47, 0.4, 0.26], [0.4, 0.52, 0.3]];
  const h = (a: number, b: number) => { let x = (a * 374761393 + b * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), k = Math.max(0, Math.min(1, (d - 26) / 70));
    p.setY(i, k * k * (7 * Math.sin(x * 0.03) * Math.cos(z * 0.027) + 5) + 0.25 * Math.sin(x * 0.21) * Math.sin(z * 0.17));
    // plots: a rotated grid of fields, edges softened by sampling a few neighbours' colours
    const u = x * 0.86 + z * 0.5, v = -x * 0.5 + z * 0.86, cu = Math.floor(u / 22), cv = Math.floor(v / 15);
    const c = pal[Math.floor(h(cu, cv) * pal.length)], fu = u / 22 - cu, fv = v / 15 - cv, edge = Math.min(fu, 1 - fu, fv, 1 - fv);
    const hedge = edge < 0.035 ? 0.72 : 1, n = 0.97 + 0.06 * h(Math.floor(x * 1.3), Math.floor(z * 1.3)), near = d < 24 ? 0.85 : 1;
    col.push(c[0] * hedge * n * near, c[1] * hedge * n * near, c[2] * hedge * n * near);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  worldUV(g); const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true; return m;
};

/** the town: houses round a market square on the window side (-x) and a few on the far side for the sunset wide */
export const town = (kit: Kit): THREE.Mesh | null => {
  if (!kit.size) return null;
  const r = rng(97), J = (a: number, b: number) => a + (b - a) * r(), parts: THREE.BufferGeometry[] = [];
  let mat: THREE.Material | null = null;
  const put = (name: string, pos: [number, number, number], yaw: number, s: number) => {
    const src = kit.get(name); if (!src) return;
    const root = new THREE.Object3D(); root.position.set(...pos); root.rotation.y = yaw; root.scale.setScalar(s); root.add(src.clone(true)); root.updateMatrixWorld(true);
    root.traverse((o) => {
      const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
      mat = mat ?? (mesh.material as THREE.Material);
      let g = mesh.geometry.clone(); g.applyMatrix4(mesh.matrixWorld); if (g.index) g = g.toNonIndexed();
      for (const a of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(a)) g.deleteAttribute(a);
      parts.push(g);
    });
  };
  const S = 2.6, stone = ["wall", "wall-window-shutters", "wall-window-small"], wood = ["wall-wood", "wall-wood-window-shutters", "wall-wood-window-small"];
  const house = (x: number, z: number, face: number) => {
    const storeys = r() < 0.55 ? 2 : 1, timber = r() < 0.5, set = timber ? wood : stone;
    for (let st = 0; st < storeys; st++) for (let side = 0; side < 4; side++) {
      const front = side === 0 && st === 0, name = front ? (timber ? "wall-wood-door" : "wall-door") : set[Math.floor(r() * set.length)];
      put(st === 0 && !timber && storeys === 2 ? (front ? "wall-door" : "wall") : name, [x, st * S, z], face + side * Math.PI / 2, S);
    }
    put(r() < 0.5 ? "roof-high-point" : "roof-point", [x, storeys * S, z], face, S);
    if (r() < 0.5) put("chimney", [x, storeys * S + 0.2, z], face + Math.PI / 2, S);
  };
  // the market square west of the keep (seen through the window, the -x side) and its streets
  const sq: [number, number] = [-34, -4];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2, d = J(11, 15); house(sq[0] + Math.cos(a) * d, sq[1] + Math.sin(a) * d, -a + Math.PI); }
  for (let i = 0; i < 8; i++) house(J(-62, -44), J(-36, 30), r() * 6.28);
  put("fountain-round", [sq[0], 0, sq[1]], 0, 2.2);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.6; put(i % 2 ? "stall-red" : "stall-green", [sq[0] + Math.cos(a) * 6.5, 0, sq[1] + Math.sin(a) * 6.5], -a, 2.4); }
  put("cart", [sq[0] + 4, 0, sq[1] - 7], 0.7, 2.2);
  // a few houses east and south of the keep: rooftops in front of the lens in the sunset wide (shot 3)
  for (const [x, z] of [[17, 9], [21, 14], [14, 17], [24, 6], [12, 24]] as [number, number][]) house(x, z, r() * 6.28);
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = J(24, 70); put(["tree-high-round", "tree", "tree-crooked"][i % 3], [Math.cos(a) * d, 0, Math.sin(a) * d], r() * 6, J(2.6, 3.6)); }
  for (let i = 0; i < 6; i++) put("fence", [sq[0] - 22 + i * 2.1, 0, sq[1] + 20], 0, 2.1);
  if (!parts.length || !mat) return null;
  const merged = mergeGeometries(parts, false); if (!merged) return null;
  const m0 = mat as THREE.MeshStandardMaterial, tm = new THREE.MeshStandardMaterial({ map: m0.map, color: "#ffffff", roughness: 0.85, metalness: 0 });
  const mesh = new THREE.Mesh(merged, tm); mesh.castShadow = mesh.receiveShadow = true; return mesh;
};
