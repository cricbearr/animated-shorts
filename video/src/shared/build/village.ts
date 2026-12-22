// Two village houses assembled from Kenney Fantasy Town pieces (CC0): a low cottage and a two-storey house, both with a real
// ridge roof (soupbars asset audit, package 3, 2026-12-22). Opt-in: a short loads the pieces and calls house().
// - The kit's palette cells are read as roles (wall, timber, boards, roof, stone) and repainted into vertex colours, so the
//   kit's texture is not needed: a whole village is one merged mesh on one untextured, vertex-coloured material.
// - Everything that repeats in a kit varies here: length (2 or 3 cells), wall and roof colour, half-timber or boarded upper
//   floor, which bays have windows, chimney, a side wing, roof pitch and scale.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { staticFile } from "remotion";
import { rng } from "../render/noise";
import { V3 } from "./geo";

export type Kit = Map<string, THREE.Object3D>;
/** the pieces house() needs: copy these .glb files to public/<short>/kenney */
export const HOUSE_KIT = ["wall", "wall-door", "wall-window-shutters", "wall-window-small", "wall-window-glass", "wall-detail-cross", "wall-wood", "wall-wood-window-shutters",
  "wall-wood-window-glass", "roof-gable", "roof-high-gable", "chimney"] as const;

/** loads the pieces from public/<dir>/<name>.glb before frame 1 (a piece that fails to load is left out). `load`: a headless check
 *  passes its own loader (files from disk) */
export const loadKit = async (names: readonly string[], dir: string, load?: (name: string) => Promise<THREE.Object3D>): Promise<Kit> => {
  const kit: Kit = new Map(), loader = new GLTFLoader();
  const one = load ?? ((n: string) => loader.loadAsync(staticFile(`${dir}/${n}.glb`)).then((g) => g.scene as THREE.Object3D));
  await Promise.all(names.map((n) => one(n).then((o) => kit.set(n, o)).catch(() => undefined)));
  return kit;
};

export type Paint = { wall: string; timber: string; board: string; roof: string; stone: string; cloth?: string };
export const WALLS = ["#d9c9a6", "#cfbb95", "#ddd0b4", "#c9b596", "#d3bf9f"], ROOFS = ["#94543a", "#a3643f", "#86503f", "#6c706c", "#5f665f", "#7d6a52"], TIMBER = ["#5b412d", "#4d3828", "#6a4d35"];
const lin = (h: string): V3 => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

/** one kit piece with its palette cells repainted (the cell's own light-to-dark ramp is kept, softened) */
export const kitPiece = (kit: Kit, name: string, P: Paint, m: THREE.Matrix4): THREE.BufferGeometry[] => {
  const src = kit.get(name); if (!src) return [];
  const role: Record<string, V3> = { "3,2": lin(P.wall), "2,2": lin(P.wall), "9,3": lin(P.timber), "8,3": lin(P.timber), "11,3": lin(P.board), "10,3": lin(P.board), "15,3": lin(P.stone), "14,3": lin(P.stone), "1,3": lin(P.cloth ?? P.roof), "0,3": lin(P.cloth ?? P.roof), "3,3": lin(P.cloth ?? P.roof), "2,3": lin(P.cloth ?? P.roof) };
  const out: THREE.BufferGeometry[] = [], fallback = lin(P.stone);
  src.updateMatrixWorld(true);
  src.traverse((o) => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone(), uv = g.attributes.uv, n = uv.count, col = new Float32Array(n * 3), fr = (x: number) => x - Math.floor(x);
    for (let i = 0; i < n; i += 3) {
      const u = fr((uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3), v0 = fr((uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2)) / 3), row = Math.floor(v0 * 4), c = role[`${Math.floor(u * 16)},${row}`] ?? fallback;
      for (let j = i; j < i + 3; j++) { const t = Math.max(0, Math.min(1, fr(uv.getY(j)) * 4 - row)), k = 1.1 - 0.3 * t; col[j * 3] = c[0] * k; col[j * 3 + 1] = c[1] * k; col[j * 3 + 2] = c[2] * k; }
    }
    for (const a of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(a)) g.deleteAttribute(a);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(m, mesh.matrixWorld)); out.push(g);
  });
  return out;
};

const M = (p: V3, yaw: number, s: V3) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(...s));

export type HouseOpts = { kind: "cottage" | "house"; seed: number; scale?: number; cells?: 2 | 3; wing?: boolean };
/** a house standing at pos with its front door toward yaw (0 = +z); returns merged geometry (position / normal / uv / color) */
export const house = (kit: Kit, pos: V3, yaw: number, o: HouseOpts): THREE.BufferGeometry | null => {
  const r = rng(Math.floor(o.seed * 104729) + 5), J = (a: number, b: number) => a + (b - a) * r(), pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)];
  const two = o.kind === "house", cells = o.cells ?? (r() < (two ? 0.3 : 0.5) ? 3 : 2), s = o.scale ?? 1, boards = two && r() < 0.4, timber = pick(TIMBER);
  const P: Paint = { wall: pick(WALLS), timber, board: pick(["#6b4c33", "#77573b", "#5e4430"]), roof: pick(ROOFS), stone: "#8b857a" };
  // metres per kit cell: along the ridge, up, across
  const cx = J(2.5, 2.8), cy = J(2.35, 2.55), cz = J(3.5, 4.0), parts: THREE.BufferGeometry[] = [], base = M(pos, yaw, [s, s, s]);
  const put = (name: string, p: V3, y: number, sc: V3) => { // the wall's own turn first, then the house's cell size
    const local = new THREE.Matrix4().makeRotationY(y), size = new THREE.Matrix4().makeScale(...sc), at = new THREE.Matrix4().makeTranslation(...p);
    parts.push(...kitPiece(kit, name, P, base.clone().multiply(at).multiply(size).multiply(local)));
  };
  const block = (n: number, floors: number, at: V3, turn: number, sc: V3, roofK: number, door: number, wing = false) => {
    const cs = Math.cos(turn), sn = Math.sin(turn), W = (x: number, y: number, z: number): V3 => [at[0] + x * cs + z * sn, at[1] + y, at[2] - x * sn + z * cs];
    const pt = (name: string, x: number, y: number, z: number, yw: number, q: V3) => { const local = new THREE.Matrix4().makeRotationY(yw), size = new THREE.Matrix4().makeScale(...q), tn = new THREE.Matrix4().makeRotationY(turn), w = W(x, y, z); parts.push(...kitPiece(kit, name, P, base.clone().multiply(new THREE.Matrix4().makeTranslation(...w)).multiply(tn).multiply(size).multiply(local))); };
    for (let f = 0; f < floors; f++) {
      const up = f > 0, wd = up && boards, plain = wd ? "wall-wood" : up ? "wall-detail-cross" : "wall", win = wd ? ["wall-wood-window-glass", "wall-wood-window-shutters"] : ["wall-window-small", "wall-window-glass", "wall-window-shutters"];
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * sc[0];
        pt(!up && i === door ? "wall-door" : r() < 0.72 ? pick(win) : plain, x, f * sc[1], 0, -Math.PI / 2, sc);
        if (!wing) pt(r() < 0.35 ? win[0] : plain, x, f * sc[1], 0, Math.PI / 2, sc);
      }
      const e = ((n - 1) / 2) * sc[0];
      pt(r() < 0.55 ? win[0] : plain, e, f * sc[1], 0, 0, sc); pt(r() < 0.4 ? win[0] : plain, -e, f * sc[1], 0, Math.PI, sc);
    }
    for (let i = 0; i < n; i++) pt(two && !wing ? "roof-high-gable" : "roof-gable", (i - (n - 1) / 2) * sc[0], floors * sc[1], 0, 0, [sc[0], sc[1] * roofK, sc[2]]);
  };
  const H = (two ? 2 : 1) * cy, pitch = two ? J(0.82, 0.98) : J(1.3, 1.6);
  block(cells, two ? 2 : 1, [0, 0, 0], 0, [cx, cy, cz], pitch, Math.floor(r() * cells));
  // a lower wing off the front or back: breaks the plain box silhouette
  if (o.wing ?? r() < 0.35) { const side = r() < 0.5 ? 1 : -1, ex = (r() < 0.5 ? 1 : -1) * ((cells - 1) / 2) * cx, k = 0.8; block(1, 1, [ex, 0, side * (cz * 0.5 + cx * 0.3)], -Math.PI / 2 * side, [cx * k, cy * 0.92, cz * 0.62], 1.15, -1, true); }
  if (r() < 0.8) { const e = (r() < 0.5 ? 1 : -1) * ((cells - 1) / 2) * cx * J(0.6, 1); put("chimney", [e - 0.32 * 2.4, H + (two ? 1.1 : 0.55), J(-0.2, 0.2) * cz], 0, [2.4, two ? 2.0 : 1.7, 2.2]); }
  if (!parts.length) return null;
  const g = mergeGeometries(parts, false); if (!g) throw new Error("house merge");
  // soft contact: darker where the walls meet the ground
  const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = 0.78 + 0.22 * Math.max(0, Math.min(1, (p.getY(i) - pos[1]) / 1.2)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
  return g;
};
