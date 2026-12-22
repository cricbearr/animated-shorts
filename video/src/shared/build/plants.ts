// Four stylized plants in one foliage language (soupbars asset audit, package 3, 2026-12-22): broadleaf, poplar, conifer,
// bush. Opt-in: nothing uses them by default (farLayer({ plants }) and the shorts that call plant() do).
// - One material for everything: the short's `leaves` set with vertex colours on (`vcol: true, vary: "blend"`). Trunks are
//   vertex-coloured against the leaf map, so a wood is one merged mesh, one draw call and no extra texture.
// - Every plant is grown from its own seed (lump count, offsets, sway, tone), so no two silhouettes repeat.
// - `far: true` is the same plant with about a third of the triangles: near and distant trees share shape and colour.
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../render/noise";
import { prep, worldUV, V3 } from "./geo";

export type PlantKind = "broadleaf" | "poplar" | "conifer" | "bush";
export type PlantOpts = { h: number; seed: number; yaw?: number; wide?: number; far?: boolean; tint?: V3 };

/** tone per kind, multiplied on the leaf map: olive to sage, the conifer deeper and cooler but never teal */
const TONE: Record<PlantKind, V3> = { broadleaf: [1.12, 0.88, 1.15], poplar: [1.28, 0.95, 1.05], conifer: [0.66, 0.62, 1.05], bush: [0.98, 0.78, 1.05] };
/** brings the leaf map's green to a warm bark brown (linear) */
const BARK: V3 = [0.92, 0.27, 0.72];

type Lump = { c: V3; r: V3; k: number };
/** soft lumpy masses that share one crown: normals lean toward the crown's own roundness (soft light, no facets), triangles
 *  hidden inside a neighbour are dropped, colour runs from a dark underside and dark creases to a light top */
const crown = (lumps: Lump[], detail: number, tone: V3, r: () => number, y0: number, y1: number) => {
  const mid = new THREE.Vector3(0, y0 + (y1 - y0) * 0.35, 0), out: THREE.BufferGeometry[] = [];
  const inside = (x: number, y: number, z: number, not: number, k: number) => lumps.some((l, i) => i !== not && ((x - l.c[0]) / l.r[0]) ** 2 + ((y - l.c[1]) / l.r[1]) ** 2 + ((z - l.c[2]) / l.r[2]) ** 2 < k * k);
  lumps.forEach((l, li) => {
    const ico = new THREE.IcosahedronGeometry(1, detail); ico.deleteAttribute("uv"); ico.deleteAttribute("normal");
    const g = mergeVertices(ico, 1e-4), p = g.attributes.position, s = r() * 20, q = r() * 6.28, cq = Math.cos(q), sq = Math.sin(q);
    for (let i = 0; i < p.count; i++) {
      const x0 = p.getX(i), y = p.getY(i), z0 = p.getZ(i), x = x0 * cq - z0 * sq, z = x0 * sq + z0 * cq;
      const n = 1 + 0.13 * Math.sin(x * 2.9 + s) * Math.sin(y * 3.3 + s * 0.7) + 0.09 * Math.sin(z * 5.1 + s * 1.3) * Math.sin(x * 4.3 - y * 3.7 + s) + 0.05 * Math.sin(y * 8 + z * 7 + s * 2);
      p.setXYZ(i, l.c[0] + x * n * l.r[0], l.c[1] + (y < 0 ? y * 0.78 : y) * n * l.r[1], l.c[2] + z * n * l.r[2]);
    }
    g.computeVertexNormals();
    const N = g.attributes.normal, col = new Float32Array(p.count * 3), v = new THREE.Vector3(), w = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      v.set(N.getX(i), N.getY(i), N.getZ(i)); w.set(x, y, z).sub(mid).normalize(); v.lerp(w, 0.38).normalize(); N.setXYZ(i, v.x, v.y, v.z);
      const t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))), up = 0.5 + 0.5 * v.y, crease = inside(x, y, z, li, 1.16) ? 0.8 : 1;
      const k = l.k * crease * (0.56 + 0.3 * t + 0.3 * up);
      // the light tops are a touch warmer, the shaded undersides cooler
      col[i * 3] = tone[0] * k * (0.94 + 0.12 * up); col[i * 3 + 1] = tone[1] * k; col[i * 3 + 2] = tone[2] * k * (1.08 - 0.16 * up);
    }
    const ix = g.index!, keep: number[] = [];
    for (let i = 0; i < ix.count; i += 3) { const a = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!a.every((j) => inside(p.getX(j), p.getY(j), p.getZ(j), li, 0.84))) keep.push(...a); }
    g.setIndex(keep); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    out.push(g.toNonIndexed());
  });
  return out;
};

const trunk = (h: number, r0: number, seg: number, bend: V3, k = 1) => {
  const g = new THREE.CylinderGeometry(r0 * 0.72, r0 * 1.5, h, seg, 2, true); g.translate(0, h / 2, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h, pinch = Math.abs(t - 0.5) < 0.1 ? 0.78 : 1; p.setXYZ(i, p.getX(i) * pinch + bend[0] * t * t, p.getY(i), p.getZ(i) * pinch + bend[2] * t * t); }
  return prep(g, [BARK[0] * k, BARK[1] * k, BARK[2] * k]);
};

/** boughs as overlapping skirts: an uneven hem, a closed underside (seen from a low lens), light tips */
const skirts = (r: () => number, far: boolean, tone: V3, wide: number) => {
  const tiers = far ? 4 : 5 + Math.floor(r() * 2), seg = far ? 8 : 13, out: THREE.BufferGeometry[] = [], lean = [(r() - 0.5) * 0.05, (r() - 0.5) * 0.05];
  for (let t = 0; t < tiers; t++) {
    const u = t / (tiers - 1), y = 0.15 + 0.62 * Math.pow(u, 0.92), R = (0.245 * (1 - u) ** 0.9 + 0.075) * wide * (0.92 + 0.16 * r()), top = Math.min(1, y + 0.3 - 0.07 * u), q = r() * 6.28;
    const pos: number[] = [], nor: number[] = [], col: number[] = [], ox = lean[0] * y, oz = lean[1] * y, rim: V3[] = [];
    for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2 + q, k = (i % 2 ? 0.86 : 1.06) * (0.93 + 0.14 * r()); rim.push([ox + Math.cos(a) * R * k, y - (i % 2 ? -0.018 : 0.02) - 0.02 * r(), oz + Math.sin(a) * R * k]); }
    const tri = (a: V3, b: V3, c: V3, ka: number, kb: number, kc: number, down: boolean) => { for (const [v, k] of [[a, ka], [b, kb], [c, kc]] as [V3, number][]) {
      pos.push(...v); const dx = v[0] - ox, dz = v[2] - oz, L = Math.hypot(dx, dz) || 1, n = new THREE.Vector3(L < 1e-3 || dx === 0 ? 0 : dx / L, down ? -0.9 : 0.75, dz / L).normalize(); nor.push(n.x, n.y, n.z); col.push(tone[0] * k, tone[1] * k, tone[2] * k); } };
    const apex: V3 = [ox, top, oz], under: V3 = [ox, y + 0.075, oz], lit = 0.8 + 0.28 * u;
    for (let i = 0; i < seg; i++) { const a = rim[i], b = rim[(i + 1) % seg]; tri(b, a, apex, lit * (i % 2 ? 1.22 : 0.96), lit * (i % 2 ? 0.96 : 1.22), lit * 0.66, false); if (!far || t < 2) tri(a, b, under, 0.46, 0.46, 0.32, true); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); out.push(g);
  }
  return out;
};

/** one plant standing at pos (its foot), h metres tall; position / normal / uv / color, non-indexed, ready for Buckets */
export const plant = (kind: PlantKind, pos: V3, o: PlantOpts): THREE.BufferGeometry => {
  const r = rng(Math.floor(o.seed * 7919) + 17), J = (a: number, b: number) => a + (b - a) * r(), far = !!o.far, wide = o.wide ?? 1, d = far ? 1 : 2, parts: THREE.BufferGeometry[] = [];
  const val = J(0.9, 1.1), warm = J(-0.07, 0.07), T = TONE[kind], e = o.tint ?? [1, 1, 1], tone: V3 = [T[0] * val * (1 + warm) * e[0], T[1] * val * e[1], T[2] * val * (1 - warm) * e[2]];
  // everything is grown 1 m tall, then scaled
  if (kind === "broadleaf") {
    const n = far ? 3 : 4 + Math.floor(r() * 2), q = r() * 6.28, sp = J(0.15, 0.21) * wide, bend: V3 = [J(-0.04, 0.04), 0, J(-0.04, 0.04)], L: Lump[] = [{ c: [bend[0], J(0.72, 0.76), bend[2]], r: [J(0.21, 0.25) * wide, J(0.2, 0.24), J(0.21, 0.25) * wide], k: 1.06 }];
    for (let i = 0; i < n; i++) { const a = q + (i / n) * Math.PI * 2 + J(-0.35, 0.35), R = J(0.15, 0.21) * wide; L.push({ c: [Math.cos(a) * sp + bend[0], J(0.48, 0.62), Math.sin(a) * sp + bend[2]], r: [R, R * J(0.82, 1), R], k: J(0.9, 1.02) }); }
    parts.push(trunk(0.56, 0.026, far ? 5 : 7, bend), ...crown(L, d, tone, r, 0.34, 0.96));
  } else if (kind === "poplar") {
    const w = J(0.085, 0.11) * wide, sway = J(-0.03, 0.03), L: Lump[] = [];
    const n = far ? 2 : 3; for (let i = 0; i < n; i++) { const u = i / (n - 1), ry = far ? 0.3 : 0.23; L.push({ c: [sway * Math.sin(u * 3) + J(-0.012, 0.012), 0.36 + 0.4 * u, J(-0.012, 0.012)], r: [w * (1.08 - 0.42 * u), ry * (1.05 - 0.05 * u), w * (1.08 - 0.42 * u)], k: 0.95 + 0.1 * u }); }
    parts.push(trunk(0.2, 0.017, far ? 5 : 6, [0, 0, 0]), ...crown(L, d, tone, r, 0.12, 0.98));
  } else if (kind === "conifer") {
    parts.push(trunk(0.2, 0.022, far ? 5 : 6, [0, 0, 0], 0.85), ...skirts(r, far, tone, wide));
  } else {
    const n = 2 + Math.floor(r() * 2), q = r() * 3.14, L: Lump[] = [];
    for (let i = 0; i < n; i++) { const a = i / (n - 1) - 0.5, R = J(0.44, 0.6); L.push({ c: [Math.cos(q) * a * 1.1 * wide + J(-0.1, 0.1), J(0.36, 0.44), Math.sin(q) * a * 1.1 * wide + J(-0.1, 0.1)], r: [R, J(0.42, 0.54), R], k: J(0.92, 1.05) }); }
    parts.push(...crown(L, far ? 1 : d, tone, r, 0, 0.98));
  }
  for (const g of parts) { for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color", "uv"].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
  const g = mergeGeometries(parts, false); if (!g) throw new Error("plant merge: " + kind);
  g.scale(o.h, o.h, o.h); g.rotateY(o.yaw ?? r() * 6.28); worldUV(g, [r() * 5, r() * 5]); g.translate(...pos);
  return g;
};

/** the far tree lines grown from the same four plants: loose clusters with one leading kind each, bushes at their feet.
 *  y(x, z) = the ground's height, so nothing sinks into rolling fields */
export const plantLines = (o: { center: [number, number]; seed: number; y?: (x: number, z: number) => number; rings?: [number, number, number][] }) => {
  const r = rng(o.seed), J = (a: number, b: number) => a + (b - a) * r(), Y = o.y ?? (() => 0), out: THREE.BufferGeometry[] = [];
  const tall: Record<PlantKind, [number, number]> = { broadleaf: [5.5, 9], poplar: [8.5, 13], conifer: [6.5, 11.5], bush: [1.4, 2.6] };
  for (const [a0, a1, n] of o.rings ?? [[58, 78, 10], [84, 115, 11]]) for (let g = 0; g < n; g++) {
    const a = ((g + r() * 0.9) / n) * Math.PI * 2, d = J(a0, a1), gx = o.center[0] + Math.cos(a) * d, gz = o.center[1] + Math.sin(a) * d, u = r();
    const lead: PlantKind = u < 0.5 ? "broadleaf" : u < 0.72 ? "poplar" : "conifer", m = 2 + Math.floor(r() * 5);
    for (let i = 0; i < m + 2; i++) {
      const kind: PlantKind = i >= m ? "bush" : r() < 0.78 ? lead : r() < 0.6 ? "broadleaf" : "conifer", x = gx + J(-7, 7), z = gz + J(-5, 5);
      out.push(plant(kind, [x, Y(x, z) - 0.15, z], { h: J(...tall[kind]), seed: r() * 1000, wide: J(0.85, 1.2), far: true }));
    }
  }
  return out;
};
