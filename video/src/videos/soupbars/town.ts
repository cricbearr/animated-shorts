// SOUPBARS valley under the keep (visual review 2026-12-21): the view out of the cell window is on screen in nine shots.
// A calm patchwork of fields in vertex colour, and a village (asset audit package 3, 2026-12-22): cottages and two-storey
// houses (shared/build/village.ts, assembled from Kenney Fantasy Town pieces, CC0, copied to public/soupbars/kenney) round a
// market square, with stalls, a fountain and a cart from the same kit, and the four shared plants (shared/build/plants.ts).
// All of it is repainted into vertex colours: the village is one mesh, the near plants one mesh, and the kit's texture is gone.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { rng } from "../../shared/render/noise";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { worldUV, V3 } from "../../shared/build/geo";
export type { Kit };
import { HOUSE_KIT, house, kitPiece, type Kit } from "../../shared/build/village";
import { plant, PlantKind } from "../../shared/build/plants";

export const KIT = [...HOUSE_KIT, "stall-red", "stall-green", "fountain-round", "cart", "fence"] as const;

/** loads the pieces (an empty kit where loading fails, e.g. the headless check: the valley is then built without a town) */
/** load: the headless check passes its own loader (files from disk); the render uses staticFile */
export const loadKit = async (load?: (name: string) => Promise<THREE.Object3D>): Promise<Kit> => {
  const kit: Kit = new Map(), loader = new GLTFLoader();
  const one = load ?? ((n: string) => loader.loadAsync(staticFile(`soupbars/kenney/${n}.glb`)).then((g) => g.scene as THREE.Object3D));
  await Promise.all(KIT.map((n) => one(n).then((o) => kit.set(n, o as THREE.Group)).catch(() => undefined)));
  return kit;
};

/** the valley floor's height (metres above the foot of the keep) */
export const valleyY = (x: number, z: number) => { const d = Math.hypot(x, z), k = Math.max(0, Math.min(1, (d - 26) / 70)); return k * k * (7 * Math.sin(x * 0.03) * Math.cos(z * 0.027) + 5) + 0.25 * Math.sin(x * 0.21) * Math.sin(z * 0.17); };

/** the fields: rolling ground (flat round the keep's rock), patchwork colours in big soft-edged plots */
export const valley = (mat: THREE.Material): THREE.Mesh => {
  const S = 420, g = new THREE.PlaneGeometry(S, S, 180, 180); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col: number[] = [];
  const pal: [number, number, number][] = [[0.42, 0.55, 0.26], [0.36, 0.48, 0.22], [0.62, 0.58, 0.3], [0.5, 0.56, 0.28], [0.47, 0.4, 0.26], [0.4, 0.52, 0.3]];
  const h = (a: number, b: number) => { let x = (a * 374761393 + b * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    p.setY(i, valleyY(x, z));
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

/** the village: houses round a market square on the window side (-x), a looser second row behind it, and a few on the far
 *  side for the sunset wide (shot 3). Houses keep their distance from each other; plants keep clear of houses, the keep and
 *  the lens. Returns two merged geometries: the houses and stalls, and the near plants. */
export const town = (kit: Kit): { houses: THREE.BufferGeometry; plants: THREE.BufferGeometry } | null => {
  if (!kit.size) return null;
  const r = rng(97), J = (a: number, b: number) => a + (b - a) * r(), hs: THREE.BufferGeometry[] = [], ps: THREE.BufferGeometry[] = [], used: [number, number, number][] = [[1, -1.4, 9]];
  const free = (x: number, z: number, d: number) => used.every(([a, b, e]) => Math.hypot(x - a, z - b) > d + e);
  let n = 0;
  const home = (x: number, z: number, face: number, kind: "cottage" | "house", o: { scale?: number; cells?: 2 | 3; wing?: boolean } = {}) => {
    const g = house(kit, [x, valleyY(x, z) - 0.08, z], face, { kind, seed: 3.1 + n++ * 1.37, scale: o.scale ?? J(0.9, 1.14), cells: o.cells, wing: o.wing }); if (g) hs.push(g); used.push([x, z, 4.2]); };
  const grow = (kind: PlantKind, x: number, z: number, h: number, wide = J(0.85, 1.2)) => ps.push(plant(kind, [x, valleyY(x, z) - 0.1, z], { h, seed: r() * 1000, wide, far: kind === "bush" })); // a bush is small on screen: the light version is enough
  const piece = (name: string, p: V3, yaw: number, s: number, cloth: string) => hs.push(...kitPiece(kit, name, { wall: "#a8a091", timber: "#6a4d35", board: "#5b412d", roof: cloth, stone: "#8b857a", cloth },
    new THREE.Matrix4().compose(new THREE.Vector3(p[0], valleyY(p[0], p[2]) + p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(s, s, s))));
  // the market square west of the keep: doors to the square, uneven spacing, one gap where the lane comes in
  const sq: [number, number] = [-36, -4];
  for (let i = 0; i < 8; i++) { if (i === 7) continue; const a = (i / 8) * Math.PI * 2 + 0.55 + J(-0.12, 0.12), d = J(13, 17), x = sq[0] + Math.cos(a) * d, z = sq[1] + Math.sin(a) * d; home(x, z, Math.atan2(sq[0] - x, sq[1] - z) + J(-0.3, 0.3), i % 3 === 1 ? "cottage" : r() < 0.6 ? "house" : "cottage"); }
  // the second row: loose, mostly cottages, each turned its own way
  for (let i = 0, t = 0; i < 9 && t < 400; t++) { const x = J(-74, -46), z = J(-42, 36); if (!free(x, z, 5.4)) continue; home(x, z, Math.atan2(sq[0] - x, sq[1] - z) + J(-1.1, 1.1), r() < 0.68 ? "cottage" : "house"); i++; }
  piece("fountain-round", [sq[0], 0, sq[1]], 0, 2.2, "#94543a"); used.push([sq[0], sq[1], 7]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.6 + J(-0.2, 0.2), x = sq[0] + Math.cos(a) * 6.5, z = sq[1] + Math.sin(a) * 6.5; piece(i % 2 ? "stall-red" : "stall-green", [x, 0, z], -a + J(-0.3, 0.3), J(2.2, 2.5), i % 2 ? "#a5553f" : "#c9b27e"); }
  piece("cart", [sq[0] + 4, 0, sq[1] - 7], 0.7, 2.2, "#94543a");
  for (let i = 0; i < 6; i++) piece("fence", [sq[0] - 22 + i * 2.1, 0, sq[1] + 20], 0, 2.1, "#94543a");
  // behind the keep in the sunset wide, and one on the south side
  EAST.forEach(([x, z, face, kind, cells, wing]) => home(x, z, face, kind, { scale: 1, cells, wing }));
  // ---- plants: a hedge or two at most houses, garden trees between them, a poplar row along the lane, a small wood
  const homes = used.slice(1).filter((u) => u[2] === 4.2);
  for (const [x, z] of homes) { const m = Math.floor(J(1, 3.4)); for (let i = 0; i < m; i++) { const a = r() * 6.28, d = J(4.3, 5.4); grow("bush", x + Math.cos(a) * d, z + Math.sin(a) * d, J(0.9, 1.7)); } }
  const eye: [number, number][] = [[20.8, 18], [17.5, 13.5]]; // the sunset wide's lens: nothing grows into it
  const clear = (x: number, z: number, d: number) => free(x, z, d) && eye.every(([a, b]) => Math.hypot(x - a, z - b) > 15);
  for (let i = 0, t = 0; i < 17 && t < 600; t++) { const a = r() * 6.28, d = J(17, 60), x = Math.cos(a) * d * (r() < 0.6 ? -1 : 1) - 8, z = Math.sin(a) * d; if (!clear(x, z, 2.2)) continue; const kind: PlantKind = r() < 0.7 ? "broadleaf" : "conifer"; grow(kind, x, z, kind === "conifer" ? J(5.5, 9.5) : J(4.8, 8)); used.push([x, z, 2]); if (r() < 0.5) grow("bush", x + J(-2.6, 2.6), z + J(-2.6, 2.6), J(0.8, 1.5)); i++; }
  for (let i = 0; i < 9; i++) { const x = -24 - i * 5.6 + J(-0.8, 0.8), z = 21 + i * 2.3 + J(-0.7, 0.7); if (free(x, z, 1)) grow("poplar", x, z, J(7.5, 11.5)); }
  PLANTS.forEach(([kind, x, z, h, w]) => grow(kind, x, z, h, w));
  const houses = mergeGeometries(hs, false), plants = mergeGeometries(ps, false);
  return houses && plants ? { houses, plants } : null;
};
/** the houses of the sunset wide: x, z, door toward, kind, cells, wing */
const EAST: [number, number, number, "cottage" | "house", 2 | 3, boolean][] = [
  [-6, -27, 0.75, "cottage", 3, true], [3.5, -33, 1.0, "house", 2, false], [12, 27, 2.6, "cottage", 2, false]];
/** plants set by hand for the sunset wide: kind, x, z, height, width */
const PLANTS: [PlantKind, number, number, number, number][] = [["conifer", 9, -29, 9.2, 1], ["conifer", 12.5, -27, 6.8, 1.1], ["broadleaf", -13, -24, 6.6, 1.1], ["bush", -1.5, -23, 1.4, 1.2], ["bush", 6, -25, 1.1, 1]];
