// EGGDROP set: a dusty blue clock tower (balcony at y 24) on a paved town square, houses from the shared village kit, a fountain, the
// prize cart at the tower's foot and the baker's stall. Real geometry at real scale; everything that moves is returned in `dyn`.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Buckets, V3, bbox, curtain, lathe, place, prep, rod, worldUV } from "../../shared/build/geo";
import { farLayer, ground } from "../../shared/build/env";
import { HOUSE_KIT, house, loadKit as loadPieces, type Kit } from "../../shared/build/village";
import { plant, type PlantKind } from "../../shared/build/plants";
import { rng } from "../../shared/render/noise";
import { Tex, matFor, signMat, specs } from "./mats";
import { CART, CHAMP_AT, CLOCK_Y, FOUNTAIN, MARK, RAIL_Z, STALL, TOP } from "./story";

export const loadKit = (load?: (name: string) => Promise<THREE.Object3D>): Promise<Kit> => loadPieces(HOUSE_KIT, "eggdrop/kenney", load);
const rgb = (hex: string): V3 => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const PURPLE = rgb("#6f3fae"), YELLOW = rgb("#f1c840"), RED = rgb("#d23a32"), CREAM = rgb("#f6ead2");

/** a loaf: crust darker underneath and at the ends, slashes that show the crumb */
export const loaf = (c: V3, len: number, thick: number, yaw = 0, tone = 1): THREE.BufferGeometry[] => {
  const g = prep(new THREE.SphereGeometry(0.5, 22, 14)), p = g.attributes.position, col = g.attributes.color as THREE.BufferAttribute, A = rgb("#e0a052"), B = rgb("#8f5426");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) * 2, k = Math.max(0, Math.min(1, 0.35 + 0.65 * y - 0.35 * Math.abs(x) ** 3)); col.setXYZ(i, ...([0, 1, 2].map((j) => (B[j] + (A[j] - B[j]) * k) * tone) as V3)); p.setXYZ(i, p.getX(i) * (1 + 0.1 * (1 - y * y)), y > 0 ? p.getY(i) : p.getY(i) * 0.72, p.getZ(i)); }
  const out = [place(g, c, { yaw, scale: [len, thick, thick * 1.12] }).setAttribute("color", col.clone())], n = len > 0.42 ? 3 : 2;
  for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 0.26 * len, y = 0.5 * thick * Math.sqrt(1 - (2 * u / (len * 1.1)) ** 2) - 0.012; out.push(place(new THREE.SphereGeometry(0.5, 10, 6), [c[0] + Math.cos(yaw) * u, c[1] + y, c[2] - Math.sin(yaw) * u], { yaw: yaw + 0.5, scale: [thick * 0.62, 0.03, thick * 0.13], tint: rgb("#f3d9a4") })); }
  return out;
};

export const buildScene = (tex: Tex, kit: Kit) => {
  const M = matFor(specs(tex)), root = new THREE.Group(), Bk = new Buckets(), r = rng(29), J = (a: number, b: number) => a + (b - a) * r(), T = TOP;
  const st = (c: V3, s: V3, b = 0.03, tone = 1) => Bk.add("stone", bbox(c, s, b, { tint: J(0.9, 1.06) * tone, off: [r() * 7, r() * 7], seg: 1 }));

  // ---------------- the tower: plaster body, stone corners and bands, windows with shutters and flowers ----------------
  Bk.add("wall", bbox([0, T / 2, 0], [5, T, 5], 0.02));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i * 0.52 < T - 0.4; i++) { const long = i % 2, a = long ? 0.78 : 0.46, b = long ? 0.46 : 0.78; st([sx * (2.54 - a / 2 + 0.02), 0.95 + i * 0.52 + 0.25, sz * (2.54 - b / 2 + 0.02)], [a, 0.5, b], 0.03); }
  for (let i = 0; i < 11; i++) { const x = -2.6 + i * 0.52; st([x, 0.24, 2.62], [0.5, 0.5, 0.42], 0.05); if (i < 10) st([x + 0.26, 0.72, 2.58], [0.5, 0.44, 0.3], 0.05); } for (const sx of [-1, 1]) for (let i = 0; i < 10; i++) { st([sx * 2.62, 0.24, -2.4 + i * 0.52], [0.42, 0.5, 0.5], 0.05); st([sx * 2.58, 0.72, -2.4 + i * 0.52], [0.3, 0.44, 0.5], 0.05); }
  for (const y of [7.4, 14.4, 20.6]) { for (const [c, s] of [[[0, y, 2.56], [5.36, 0.26, 0.34]], [[2.56, y, 0], [0.34, 0.26, 5.36]], [[-2.56, y, 0], [0.34, 0.26, 5.36]]] as [V3, V3][]) { st(c, s, 0.04); st([c[0], c[1] - 0.2, c[2]], [s[0] - 0.12, 0.14, s[2] - 0.12], 0.03, 0.92); } }
  const win = (y: number, side: 0 | 1 | -1) => { // built facing +z at x 0, then turned to its wall
    const g: [string, THREE.BufferGeometry][] = [["glass", bbox([0, y, 2.5], [0.86, 1.5, 0.06], 0.01)], ["stone", bbox([0, y - 0.86, 2.6], [1.3, 0.16, 0.34], 0.03)], ["stone", bbox([0, y + 0.86, 2.56], [1.22, 0.2, 0.2], 0.03)]];
    for (const s of [-1, 1]) { g.push(["stone", bbox([s * 0.52, y, 2.55], [0.16, 1.56, 0.16], 0.02, { tint: 0.96 })], ["oak", bbox([s * 0.21, y, 2.55], [0.04, 1.5, 0.05], 0.008)]); for (let k = 0; k < 4; k++) g.push(["cloth", bbox([s * (0.7 + k * 0.11), y, 2.57], [0.1, 1.5, 0.05], 0.012, { tint: rgb(k % 2 ? "#c2573e" : "#b94e37") })]); g.push(["iron", bbox([s * 0.86, y + 0.5, 2.605], [0.44, 0.05, 0.02], 0.005)], ["iron", bbox([s * 0.86, y - 0.5, 2.605], [0.44, 0.05, 0.02], 0.005)]); }
    g.push(["oak", bbox([0, y + 0.1, 2.55], [0.86, 0.045, 0.05], 0.008)], ["oak", bbox([0, y, 2.55], [0.05, 1.5, 0.06], 0.008)], ["beam", bbox([0, y - 0.68, 2.76], [1.16, 0.2, 0.24], 0.02)]);
    for (let i = 0; i < 16; i++) { const x = -0.52 + i * 0.07 + J(-0.02, 0.02), z = 2.76 + J(-0.08, 0.1); g.push(["plants", place(new THREE.IcosahedronGeometry(0.075, 1), [x, y - 0.53 + J(-0.02, 0.04), z], { tint: [0.45, 0.75, 0.3] })]); if (i % 2) g.push(["flowers", place(new THREE.IcosahedronGeometry(0.045, 1), [x, y - 0.44 + J(0, 0.05), z + 0.05], { tint: rgb(["#e8503c", "#f6c63c", "#f08ab0"][i % 3]) })]); }
    for (const [k, q] of g) Bk.add(k, side ? q.rotateY(side * Math.PI / 2) : q); };
  for (const y of [4.9, 10.9, 17.5]) win(y, 0); for (const y of [4.9, 17.5]) win(y, 1); win(10.9, -1); win(17.5, -1);
  // the door at the foot
  for (let i = 0; i < 6; i++) Bk.add("beam", bbox([-0.55 + i * 0.22, 1.35, 2.62], [0.21, 2.5, 0.08], 0.012, { tint: J(0.9, 1.15) })); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) st([s * 0.82, 0.3 + k * 0.45, 2.68], [k % 2 ? 0.42 : 0.3, 0.43, 0.34], 0.04, 1.05);
  for (let k = -3; k <= 3; k++) st([Math.sin(k * 0.33) * 0.95, 2.72 + Math.cos(k * 0.33) * 0.34 - 0.2, 2.68], [0.33, 0.42, 0.36], 0.04, 1.05); st([0, 0.09, 3.15], [2.1, 0.18, 0.8], 0.04); for (const y of [0.7, 1.9]) Bk.add("iron", bbox([0, y, 2.68], [1.2, 0.07, 0.03], 0.01));

  // ---------------- the balcony storey: an open doorway into a dark clock room, plank floor on brackets, a turned rail ----------------
  const H = 2.02, y1 = T + 2.36; for (const s of [-1, 1]) Bk.add("wall", bbox([s * 1.56, T + 1.18, 2.36], [1.88, 2.36, 0.28], 0.01)); Bk.add("wall", bbox([0, (T + H + y1) / 2, 2.36], [1.26, y1 - T - H, 0.28], 0.01));
  for (const s of [-1, 1]) Bk.add("wall", bbox([s * 2.36, T + 1.18, 0], [0.28, 2.36, 4.7], 0.01)); Bk.add("wall", bbox([0, T + 1.18, -2.36], [5, 2.36, 0.28], 0.01)); Bk.add("dark", bbox([0, T + 1.1, 1.0], [2.2, 2.2, 0.06], 0), bbox([-1.05, T + 1.1, 1.6], [0.06, 2.2, 1.3], 0), bbox([1.05, T + 1.1, 1.6], [0.06, 2.2, 1.3], 0)); Bk.add("floor", bbox([0, T + 0.01, 1.7], [2.2, 0.04, 1.6], 0));
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) st([s * 0.76, T + 0.2 + k * 0.42, 2.46], [k % 2 ? 0.36 : 0.26, 0.4, 0.24], 0.03, 1.04); for (let k = -2; k <= 2; k++) st([k * 0.35, T + H + 0.16, 2.47], [0.33, 0.32, 0.26], 0.03, 1.04);
  for (let x = -2.6; x < 2.6; x += 0.2) Bk.add("floor", bbox([x + 0.1, T - 0.03, 3.36], [0.194, 0.06, 1.72], 0.008, { rot: true, tint: J(0.86, 1.1), off: [r() * 9, r() * 9] })); Bk.add("beam", bbox([0, T - 0.15, 4.18], [5.3, 0.2, 0.12], 0.02), bbox([0, T - 0.14, 2.62], [5.3, 0.16, 0.14], 0.02)); for (const s of [-1, 1]) Bk.add("beam", bbox([s * 2.6, T - 0.15, 3.36], [0.12, 0.2, 1.7], 0.02));
  for (const x of [-2.3, -0.8, 0.8, 2.3]) { Bk.add("beam", bbox([x, T - 0.2, 3.35], [0.16, 0.18, 1.6], 0.02)); for (let k = 0; k < 7; k++) { const a = (k / 6) * Math.PI / 2; Bk.add("beam", bbox([x, T - 1.5 + 1.2 * Math.sin(a), 2.62 + 1.3 * (1 - Math.cos(a))], [0.14, 0.34, 0.2], 0.03, { pitch: a })); } }
  const post = (x: number, z: number) => Bk.add("oak", place(lathe([[0, 0], [0.045, 0], [0.045, 0.1], [0.026, 0.14], [0.024, 0.24], [0.046, 0.38], [0.03, 0.52], [0.024, 0.58], [0.042, 0.62], [0.042, 0.7], [0, 0.7]], 12), [x, T, z], { tint: J(1.0, 1.15) }));
  for (let x = -2.4; x <= 2.41; x += 0.3) post(x, RAIL_Z); for (const s of [-1, 1]) { for (let z = 2.85; z < 4; z += 0.3) post(s * 2.56, z); Bk.add("oak", bbox([s * 2.56, T + 0.38, RAIL_Z], [0.13, 0.8, 0.13], 0.02), bbox([s * 2.56, T + 0.73, 3.33], [0.1, 0.07, 1.6], 0.02)); Bk.add("brass", place(new THREE.SphereGeometry(0.09, 16, 12), [s * 2.56, T + 0.86, RAIL_Z])); }
  Bk.add("oak", bbox([0, T + 0.735, RAIL_Z], [5.1, 0.075, 0.13], 0.025, { tint: 1.08 }));

  // ---------------- the clock head: cornice, enamel face, brass ring, slate-red roof with a flag ----------------
  const hb = y1, hh = 5.7; Bk.add("wall", bbox([0, hb + hh / 2, 0], [5.5, hh, 5.5], 0.02, { tint: 1.05 })); for (const [y, w, h] of [[hb + 0.1, 5.9, 0.28], [hb + 0.34, 5.7, 0.2], [hb + hh - 0.12, 5.9, 0.26], [hb + hh + 0.12, 6.2, 0.24]]) st([0, y, 0], [w, h, w], 0.05);
  for (const sx of [-1, 1]) for (let i = 0; i * 0.5 < hh - 0.9; i++) st([sx * (2.79 - (i % 2 ? 0.38 : 0.25)), hb + 0.7 + i * 0.5, 2.72], [i % 2 ? 0.76 : 0.5, 0.48, 0.2], 0.03);
  const disc = (y: number, R: number, z: number, d: number) => place(new THREE.CylinderGeometry(R, R, d, 64), [0, y, z], { pitch: Math.PI / 2 }), Zf = 2.75;
  Bk.add("stone", disc(CLOCK_Y, 2.12, Zf, 0.16)); Bk.add("enamel", disc(CLOCK_Y, 1.8, Zf + 0.06, 0.12)); Bk.add("brass", place(new THREE.TorusGeometry(1.86, 0.09, 12, 72), [0, CLOCK_Y, Zf + 0.12])); Bk.add("ink", place(new THREE.TorusGeometry(1.62, 0.018, 6, 72), [0, CLOCK_Y, Zf + 0.125]), place(new THREE.TorusGeometry(1.2, 0.012, 6, 72), [0, CLOCK_Y, Zf + 0.125]));
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0, q = i % 15 === 0, R = big ? 1.41 : 1.62; for (const o of q ? [-0.07, 0.07] : [0]) Bk.add("ink", bbox([0, 0, 0], big ? [q ? 0.09 : 0.1, 0.34, 0.03] : [0.022, 0.07, 0.02], 0.005).translate(o, R, 0).rotateZ(-a).translate(0, CLOCK_Y, Zf + 0.13)); }
  const roofH = 5.4, cone = new THREE.CylinderGeometry(0.05, 4.55, roofH, 4, 10); cone.rotateY(Math.PI / 4); { const p = cone.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.5 - p.getY(i) / roofH; p.setX(i, p.getX(i) * (1 + 0.1 * k ** 4)); p.setZ(i, p.getZ(i) * (1 + 0.1 * k ** 4)); } cone.computeVertexNormals(); } const roofG = prep(cone); { const p = roofG.attributes.position, uv = roofG.attributes.uv; for (let i = 0; i < p.count; i++) { const n = roofG.attributes.normal; uv.setXY(i, Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? p.getZ(i) : p.getX(i), p.getY(i) * 1.3); } } Bk.add("tiles", roofG.translate(0, hb + hh + 0.24 + roofH / 2, 0));
  const tip = hb + hh + 0.24 + roofH; Bk.add("brass", rod([0, tip - 0.2, 0], [0, tip + 2.0, 0], 0.05), place(new THREE.SphereGeometry(0.16, 16, 12), [0, tip + 0.1, 0]));

  // ---------------- the square: paving slabs round the drop, packed earth, houses, trees, hills ----------------
  for (let z = 2.3, row = 0; z < 13; z += 0.46, row++) for (let x = -13 - J(0, 0.5); x < 8.5;) { const w = J(0.52, 0.9), cx = x + w / 2; x += w; if (Math.abs(cx) < 2.7 && z < 2.7) continue; if (Math.hypot(cx - FOUNTAIN[0], z - FOUNTAIN[2]) < 1.6) continue; const t = J(0.84, 1.08), warm = J(0.97, 1.04); Bk.add("pave", bbox([cx, -0.036 + J(-0.004, 0.004), z + 0.23], [w - 0.024, 0.08, 0.436], 0.016, { tint: [t * warm, t, t / warm], off: [r() * 9, r() * 9], seg: 1 })); }
  Bk.add("dark", bbox([-2.25, -0.03, 7.6], [22, 0.01, 11], 0, { tint: 1.6 }));
  for (const yaw of [0.785, -0.785]) Bk.add("paint", bbox([MARK[0], 0.0075, MARK[2]], [1.25, 0.004, 0.15], 0, { yaw }));
  ground(Bk, { center: [0, 4], flatR: 34, fieldR: 25 }); farLayer(Bk, root, M, { center: [0, 0], houses: [], plants: {} });
  if (kit.size) {
    const hs: THREE.BufferGeometry[] = [], put = (x: number, z: number, yaw: number, kind: "cottage" | "house", seed: number, cells: 2 | 3 = 2, scale = 1, wing = false) => { const g = house(kit, [x, -0.05, z], yaw, { kind, seed, cells, scale, wing }); if (g) hs.push(g); };
    ([[-6.9, -5.6, 0.1, "house", 2.3, 2, 1.0], [-13.2, -4.2, 0.28, "cottage", 5.1, 2, 1.12, true], [-19.5, -1.2, 0.62, "house", 7.7, 2, 1.04], [-23.5, 5.6, 1.25, "cottage", 9.2, 3, 1.05], [7.0, -5.8, -0.12, "house", 4.4, 2, 1.06], [13.4, -4.0, -0.3, "house", 11.9, 2, 0.98], [19.6, -0.6, -0.7, "cottage", 13.3, 3, 1.1], [23.6, 6.4, -1.3, "house", 15.8, 2, 1.0],
      [-10.4, -13.5, 0.2, "house", 17.1, 3, 1.05], [-1.5, -14.5, 0, "house", 19.4, 3, 1.1], [9.8, -14, -0.2, "cottage", 21.6, 3, 1.15], [18.5, -12, -0.5, "house", 23.2, 2, 1.1], [-20.5, -12, 0.5, "house", 25.7, 2, 1.1]] as [number, number, number, "cottage" | "house", number, 2 | 3, number, boolean?][]).forEach((a) => put(...a));
    const g = mergeGeometries(hs, false)!, m = new THREE.Mesh(g, M("village")); m.castShadow = m.receiveShadow = true; m.name = "village"; root.add(m);
  }
  ([["broadleaf", -10.2, -7.6, 6.4], ["broadleaf", 10.4, -8.4, 7.2], ["poplar", -16.4, -8, 10.5], ["poplar", 16.6, -8.2, 11.2], ["conifer", 4.4, -12, 8.4], ["conifer", -5.2, -12.4, 9.2], ["broadleaf", -26, -4, 7.4], ["broadleaf", 26, -2, 6.8], ["bush", -9.9, -2.6, 1.3], ["bush", -10.9, -2.1, 1.0], ["bush", 10.0, -2.7, 1.4], ["bush", 4.3, -2.9, 1.1], ["bush", -4.2, -2.9, 1.2], ["bush", 16.3, -1.7, 1.2], ["bush", -16.4, -1.6, 1.3]] as [PlantKind, number, number, number][]).forEach(([k, x, z, h], i) => Bk.add("plants", plant(k, [x, -0.05, z], { h, seed: 40 + i * 13, wide: J(0.9, 1.15), far: k === "bush" })));
  // bunting from the tower to two poles
  const flags = ["#d2443a", "#f1c840", "#3f8f86", "#6f3fae", "#f6ead2"].map(rgb), poles: V3[] = [[-13.6, 6.6, 1.2], [13.4, 6.6, 1.0]]; for (const [x, h, z] of poles) { Bk.add("beam", rod([x, 0, z], [x, h, z], 0.07, 10)); Bk.add("brass", place(new THREE.SphereGeometry(0.13, 12, 10), [x, h + 0.08, z])); }
  const string = (a: V3, b: V3, sag: number, k0: number) => { const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.46), P = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), w = 0.3, c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; Bk.add("string", rod(p, q, 0.012, 5)); const g = new THREE.BufferGeometry(), tw = 0.05 * Math.sin(i * 1.7); g.setAttribute("position", new THREE.Float32BufferAttribute([c[0] - w / 2, c[1], c[2], c[0], c[1] - 0.4, c[2] + tw, c[0] + w / 2, c[1], c[2]], 3)); g.computeVertexNormals(); Bk.add("cloth", worldUV(prep(g, flags[(i + k0) % flags.length]))); } };
  for (const [i, p] of poles.entries()) { const s = Math.sign(p[0]); string([s * 2.62, 13.2, 2.66], [p[0], p[1], p[2]], 1.3, i); string([s * 2.62, 8.9, 2.66], [p[0], p[1] - 0.6, p[2]], 1.0, i + 2); }

  // ---------------- the fountain ----------------
  const [fx, , fz] = FOUNTAIN; Bk.add("stone", place(lathe([[1.95, 0], [1.95, 0.14], [1.78, 0.2], [1.72, 0.62], [1.86, 0.68], [1.86, 0.8], [1.5, 0.8], [1.45, 0.2], [0, 0.2]], 40, 9), [fx, 0, fz]), place(lathe([[0.42, 0.2], [0.3, 0.32], [0.17, 0.6], [0.2, 1.1], [0.15, 1.5], [0.3, 1.62], [0.78, 1.82], [0.8, 1.9], [0.7, 1.9], [0.1, 1.78], [0.1, 2.05], [0.2, 2.2], [0.12, 2.38], [0, 2.4]], 32, 3), [fx, 0, fz]));
  Bk.add("water", place(new THREE.CylinderGeometry(1.5, 1.5, 0.03, 40), [fx, 0.6, fz]), place(new THREE.CylinderGeometry(0.72, 0.72, 0.03, 28), [fx, 1.86, fz]));

  // ---------------- the prize cart at the tower's foot: a pyramid of bread under a sign ----------------
  const [cx, , cz] = CART, wheel = (x: number, y: number, z: number, R: number) => { Bk.add("beam", place(new THREE.TorusGeometry(R, 0.05, 8, 28), [x, y, z])); Bk.add("oak", place(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 14), [x, y, z], { pitch: Math.PI / 2 })); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; Bk.add("oak", rod([x, y, z], [x + Math.cos(a) * R, y + Math.sin(a) * R, z], 0.022, 6)); } };
  for (let i = 0; i < 4; i++) Bk.add("floor", bbox([cx, 0.74, cz - 0.42 + i * 0.28], [2.3, 0.06, 0.27], 0.012, { tint: J(0.92, 1.15) })); for (const s of [-1, 1]) { Bk.add("oak", bbox([cx, 0.88, cz + s * 0.56], [2.36, 0.24, 0.05], 0.012, { tint: 1.1 }), bbox([cx + s * 1.16, 0.88, cz], [0.05, 0.24, 1.14], 0.012)); wheel(cx - 0.6 * s, 0.46, cz + 0.66, 0.44); Bk.add("beam", rod([cx + s * 1.1, 0.8, cz - 0.5], [cx + s * 1.1, 2.75, cz - 0.5], 0.035)); }
  for (let row = 0; row < 4; row++) for (let i = 0; i < 5 - row; i++) for (const z of row < 3 ? [-0.24, 0.2] : [0]) Bk.add("bread", ...loaf([cx + (i - (4 - row) / 2) * 0.42 + J(-0.02, 0.02), 0.9 + row * 0.2, cz + z + J(-0.03, 0.03)], 0.46, 0.25, 1.2 + J(-0.2, 0.2), J(0.9, 1.1)));
  const sign = (lines: string[], c: V3, w: number, h: number, bg: string, fg: string, yaw = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat(lines, Math.round(w * 420), Math.round(h * 420), bg, fg)); m.position.set(...c); m.rotation.y = yaw; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  sign(["FREE BREAD", "FOR A YEAR"], [cx, 2.32, cz - 0.44], 2.1, 0.86, "#f3e6c6", "#a5342a"); Bk.add("oak", bbox([cx, 2.32, cz - 0.47], [2.2, 0.96, 0.04], 0.015));
  // the banner under the balcony
  sign(["EGG DROP DAY"], [0, T - 2.35, 2.62], 3.5, 0.78, "#c23a31", "#fbf1d8"); Bk.add("beam", rod([-1.85, T - 1.93, 2.62], [1.85, T - 1.93, 2.62], 0.035));

  // ---------------- the baker's stall ----------------
  const [sx, , sz] = STALL; for (let i = 0; i < 13; i++) Bk.add("floor", bbox([sx - 1.26 + i * 0.21, 0.5, sz + 0.36], [0.2, 0.96, 0.05], 0.01, { tint: J(0.85, 1.12), rot: false, off: [r() * 5, r() * 5] })); Bk.add("oak", bbox([sx, 1.0, sz], [2.8, 0.07, 0.86], 0.02, { tint: 1.1 })); for (const s of [-1, 1]) Bk.add("floor", bbox([sx + s * 1.33, 0.5, sz], [0.05, 0.96, 0.72], 0.01));
  for (const x of [-1.4, 1.4]) for (const z of [0.42, -1.5]) Bk.add("beam", rod([sx + x, 0, sz + z], [sx + x, 2.62 + (z < 0 ? 0.4 : 0), sz + z], 0.045));
  for (let i = 0; i < 12; i++) { const x = sx - 1.65 + i * 0.3, col = i % 2 ? RED : CREAM; Bk.add("cloth", bbox([x, 2.86, sz - 0.5], [0.3, 0.02, 2.3], 0, { pitch: 0.19, tint: col })); const sc = new THREE.CircleGeometry(0.15, 14, Math.PI, Math.PI); Bk.add("cloth", place(sc, [x, 2.62, sz + 0.63], { tint: col })); }
  const spots: [number, number, number, number, number][] = [[-1.05, 0, 0.5, 0.27, 0.2], [-0.72, 0, 0.44, 0.25, -0.3], [-0.9, 0.2, 0.46, 0.24, 0.1], [0.72, 0, 0.5, 0.27, 0.15], [1.08, 0, 0.46, 0.25, -0.2], [0.92, 0.2, 0.48, 0.25, 0.4]]; for (const [x, y, l, t, yaw] of spots) Bk.add("bread", ...loaf([sx + x, 1.14 + y, sz + 0.08], l, t, yaw, J(0.92, 1.08)));
  for (let i = 0; i < 4; i++) Bk.add("bread", ...loaf([sx - 1.2 + i * 0.09, 0.55 + 0.05 * i, sz + 0.72], 0.75, 0.12, 1.35, J(0.9, 1.1)));
  Bk.meshes(M, root, { cast: (k) => !["ground", "hills", "paint", "water", "glass"].includes(k) });

  // ---------------- what moves ----------------
  const hand = (w: number, l: number, tail: number) => { const g = new THREE.Group(), m = new THREE.Mesh(bbox([0, (l - tail) / 2, 0], [w, l + tail, 0.04], 0.012), M("ink")); m.castShadow = true; g.add(m); g.position.set(0, CLOCK_Y, 2.96); root.add(g); return g; };
  const minute = hand(0.09, 1.45, 0.3), hour = hand(0.13, 0.95, 0.22); minute.position.z = 3.0; { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M("brass")); b.position.set(0, CLOCK_Y, 3.02); root.add(b); }
  const leaves = [-1, 1].map((s) => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(bbox([-s * (0.1 + i * 0.2), H / 2, 0], [0.195, H - 0.03, 0.05], 0.01, { tint: 0.95 + 0.08 * i }), M("oak")); m.castShadow = m.receiveShadow = true; g.add(m); } for (const y of [0.4, 1.6]) g.add(new THREE.Mesh(bbox([-s * 0.3, y, 0.03], [0.54, 0.05, 0.02], 0.005), M("iron"))); g.position.set(s * 0.62, T + 0.02, 2.42); root.add(g); return g; });
  // the champion's sheet before the drop: hung over the rail in its two colours
  const drape = new THREE.Group(); { const g = curtain([0, 0, 0], 2.0, 1.25, 5, "x", 5, 0.6).toNonIndexed(), p = g.attributes.position, col = new Float32Array(p.count * 3); for (let t = 0; t < p.count; t += 3) { const c = Math.floor((Math.floor(t / 6) % 48) / 6) % 2 ? PURPLE : YELLOW; for (let k = 0; k < 3; k++) col.set(c, (t + k) * 3); } g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M("cloth")); m.castShadow = m.receiveShadow = true; drape.add(m); drape.position.set(CHAMP_AT[0] + 0.95, T + 0.79, RAIL_Z + 0.13); root.add(drape); }
  const pennant = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85, 14, 4), M("cloth")); { const n = pennant.geometry.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set(RED, i * 3); pennant.geometry.setAttribute("color", new THREE.BufferAttribute(col, 3)); } pennant.position.set(0, tip + 1.5, 0); root.add(pennant); const P0 = pennant.geometry.attributes.position.clone();
  const wave = (f: number) => { const p = pennant.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = P0.getX(i) + 0.85, k = x / 1.7; p.setXYZ(i, x, P0.getY(i) * (1 - 0.55 * k) - 0.14 * k * k + 0.07 * k * Math.sin(f * 0.28 - k * 6), 0.2 * k * Math.sin(f * 0.3 - k * 7)); } p.needsUpdate = true; pennant.geometry.computeVertexNormals(); };
  return { root, M, minute, hour, leaves, drape, wave };
};
