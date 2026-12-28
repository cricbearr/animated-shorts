// Leafy plants (2026-12-28, first used in the penguins short, waiting for the owner's render). The older plants.ts trees are smooth lumps and read as clay
// (owner's comparison with other channels, 2026-12-28). Here a crown is a dark core under hundreds of separate leaves: a ragged edge, gaps, light tops and dark
// undersides. A wood is a few grown trees repeated as instances, each with its own size, turn and tone, so it can be dense and still cheap.
//   leafTree(seed, { kind, far })   one tree 1 m tall: { leaves, wood } geometries
//   wood(root, mats, list)          a forest of them: two draw calls per grown variant
//   meadow(root, mat, ...)          grass that covers the ground, in soft tufts; flowers()
// Materials: leaves = a plain spec with vcol + DoubleSide (no map needed), wood = bark or any brown with vcol. `sway` (weather.ts) moves both.
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../render/noise";
import { prep, V3 } from "./geo";

/** also for flat marks on the ground (footprints, litter). Foliage gets no edge light (aopass.ts): a pale line along every single leaf turned the crowns lime and frayed (owner, 2026-12-28). It keeps its soft shading (AO) */
export const noEdge = <T extends THREE.Object3D>(m: T): T => { const flag = (v: number) => ((_r: unknown, _s: unknown, _c: unknown, _g: unknown, mm: THREE.Material) => { const u = (mm as THREE.ShaderMaterial).uniforms?.uProxy; if (u) { u.value = v; (mm as THREE.ShaderMaterial).uniformsNeedUpdate = true; } }) as unknown as THREE.Object3D["onBeforeRender"]; m.onBeforeRender = flag(0.4); m.onAfterRender = flag(0) as unknown as THREE.Object3D["onAfterRender"]; return m; };

export type LeafKind = "broad" | "birch" | "fir";
type Leaf = { p: V3; n: V3; d: V3; l: number; w: number; c: V3; c2: V3 };
const nrm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** leaves as pointed, slightly folded blades: 2 triangles each, darker at the stalk. The normal is the crown's, not the blade's, so the light rolls softly over the whole tree */
const blades = (L: Leaf[]) => {
  const P = new Float32Array(L.length * 18), N = new Float32Array(L.length * 18), C = new Float32Array(L.length * 18);
  L.forEach((q, i) => {
    const s = nrm(cross(q.d, q.n)), a = q.p, m: V3 = [a[0] + q.d[0] * q.l * 0.45, a[1] + q.d[1] * q.l * 0.45, a[2] + q.d[2] * q.l * 0.45], tip: V3 = [a[0] + q.d[0] * q.l, a[1] + q.d[1] * q.l - 0.12 * q.l, a[2] + q.d[2] * q.l], lf: V3 = [m[0] + s[0] * q.w, m[1] + s[1] * q.w, m[2] + s[2] * q.w], rt: V3 = [m[0] - s[0] * q.w, m[1] - s[1] * q.w, m[2] - s[2] * q.w];
    [a, rt, tip, a, tip, lf].forEach((v, k) => { const o = i * 18 + k * 3, c = v === a ? q.c2 : q.c; P.set(v, o); N.set(q.n, o); C.set(c, o); });
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(L.length * 12), 2)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); return g;
};
const BARK: Record<LeafKind, V3> = { broad: [0.2, 0.125, 0.08], birch: [0.5, 0.48, 0.42], fir: [0.17, 0.1, 0.065] };
const limb = (a: V3, b: V3, r0: number, r1: number, col: V3, seg = 7) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), g = new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), seg, 1, true), d = B.clone().sub(A); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return prep(g, col); };

/** one tree, 1 m tall, standing on y = 0. far: about a third of the leaves, each bigger */
export const leafTree = (seed: number, o: { kind?: LeafKind; far?: boolean; leaves?: number } = {}) => {
  const kind = o.kind ?? "broad", far = !!o.far, r = rng(Math.floor(seed * 7919) + 41), J = (a: number, b: number) => a + (b - a) * r(), wood: THREE.BufferGeometry[] = [], L: Leaf[] = [], core: THREE.BufferGeometry[] = [], bk = BARK[kind];
  if (kind === "fir") {
    const lean: V3 = [J(-0.02, 0.02), 0, J(-0.02, 0.02)], tiers = far ? 7 : 12, n = o.leaves ?? (far ? 340 : 1300); wood.push(limb([0, 0, 0], [lean[0], 0.97, lean[2]], 0.017, 0.002, bk));
    for (let i = 0; i < n; i++) {
      const u = (i + r()) / n, t = Math.floor((1 - Math.sqrt(1 - u * 0.985)) * tiers) / tiers, y = 0.13 + 0.85 * t, R = 0.205 * (1 - t) ** 0.85 + 0.018, a = r() * 6.283, k = Math.sqrt(r()), x = Math.cos(a), z = Math.sin(a), rr = R * (0.25 + 0.75 * k) * (0.88 + 0.2 * Math.sin(a * 5 + t * 40));
      const top = 0.3 + 1.0 * k * k + 0.25 * t, c: V3 = [0.05 * top * (0.7 + 0.5 * k), 0.118 * top, 0.05 * top], jit = J(0.8, 1.2); c.forEach((_, q) => (c[q] *= jit));
      L.push({ p: [x * rr * 0.72 + lean[0] * y, y - 0.055 * k, z * rr * 0.72 + lean[2] * y], n: nrm([x * 0.85, 0.75, z * 0.85]), d: nrm([x + J(-0.4, 0.4), -0.42 + J(-0.12, 0.1), z + J(-0.4, 0.4)]), l: (far ? 0.105 : 0.075) * (0.65 + 0.6 * (1 - t)), w: far ? 0.017 : 0.0095, c, c2: [c[0] * 0.45, c[1] * 0.45, c[2] * 0.5] });
    }
    const g = new THREE.ConeGeometry(0.135, 0.84, 9, 1, true); g.translate(0, 0.55, 0); core.push(prep(g, [0.01, 0.024, 0.012]));
  } else {
    const birch = kind === "birch", nL = birch ? 7 : far ? 9 : 15, bend: V3 = [J(-0.05, 0.05), 0, J(-0.05, 0.05)], lumps: { c: V3; r: V3 }[] = [{ c: [bend[0], birch ? 0.8 : 0.76, bend[2]], r: birch ? [0.12, 0.17, 0.12] : [0.21, 0.18, 0.21] }], q0 = r() * 6.283;
    for (let i = 0; i < nL; i++) { const a = q0 + (i / nL) * 6.283 * (birch ? 2 : 1.62) + J(-0.3, 0.3), low = i % 2, R = birch ? J(0.075, 0.115) : far ? J(0.11, 0.16) : J(0.085, 0.145), d = birch ? J(0.06, 0.11) : low ? J(0.19, 0.29) : J(0.1, 0.22), y = birch ? 0.42 + 0.42 * (i / nL) + J(-0.03, 0.03) : low ? J(0.4, 0.58) : J(0.6, 0.8); lumps.push({ c: [Math.cos(a) * d + bend[0], y, Math.sin(a) * d + bend[2]], r: [R, R * J(0.72, 0.95), R] }); }
    const fork: V3 = [bend[0] * 0.5, birch ? 0.5 : 0.34, bend[2] * 0.5]; wood.push(limb([0, 0, 0], fork, birch ? 0.017 : 0.034, birch ? 0.012 : 0.023, bk, 9), limb([0, -0.01, 0], [0, 0.05, 0], birch ? 0.022 : 0.05, birch ? 0.016 : 0.031, bk, 9)); for (const l of lumps) wood.push(limb([fork[0], fork[1] - 0.03 + 0.05 * r(), fork[2]], [l.c[0], l.c[1] - l.r[1] * 0.3, l.c[2]], birch ? 0.008 : 0.014, 0.004, bk, 5));
    if (birch) for (let i = 0; i < 7; i++) wood.push(limb([-0.012, 0.05 + i * 0.062 + 0.02 * r(), 0.012], [0.013, 0.053 + i * 0.062 + 0.02 * r(), 0.0145], 0.004, 0.004, [0.08, 0.07, 0.07], 4));
    const y0 = Math.min(...lumps.map((l) => l.c[1] - l.r[1])), y1 = Math.max(...lumps.map((l) => l.c[1] + l.r[1])), A = lumps.map((l) => l.r[0] * l.r[1]), sum = A.reduce((a, b) => a + b, 0), total = o.leaves ?? (birch ? (far ? 420 : 1500) : far ? 820 : 4600);
    lumps.forEach((l, li) => {
      const n = Math.round((total * A[li]) / sum), tone = J(0.86, 1.14), warm = J(-0.12, 0.14);
      for (let i = 0; i < n; i++) {
        const cy = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r() * 0.7, s = Math.sqrt(1 - cy * cy), D: V3 = [Math.cos(a) * s, cy, Math.sin(a) * s], k = J(0.8, 1.09), p: V3 = [l.c[0] + D[0] * l.r[0] * k, l.c[1] + D[1] * l.r[1] * k, l.c[2] + D[2] * l.r[2] * k];
        if (lumps.some((m, mi) => mi !== li && ((p[0] - m.c[0]) / m.r[0]) ** 2 + ((p[1] - m.c[1]) / m.r[1]) ** 2 + ((p[2] - m.c[2]) / m.r[2]) ** 2 < 0.62)) continue;
        const out = nrm([p[0] - bend[0], (p[1] - 0.55) * 1.1, p[2] - bend[2]]), nn = nrm([D[0] * 0.6 + out[0] * 0.55 + J(-0.24, 0.24), D[1] * 0.6 + out[1] * 0.55 + 0.12 + J(-0.24, 0.24), D[2] * 0.6 + out[2] * 0.55 + J(-0.24, 0.24)]), t = (p[1] - y0) / (y1 - y0), up = 0.5 + 0.5 * D[1], br = tone * (0.13 + 0.2 * t + 0.92 * up ** 2.2 * (0.55 + 0.6 * t)) * J(0.7, 1.3), y = 0.6 * up * up + 0.3 * t + warm;
        const c: V3 = birch ? [0.3 * br * (0.5 + 0.55 * y), 0.4 * br, 0.125 * br] : [0.3 * br * (0.38 + 0.5 * y), 0.3 * br, 0.104 * br], tan = nrm([J(-1, 1), J(-0.75, 0.5), J(-1, 1)]);
        L.push({ p, n: nn, d: nrm([tan[0] * 0.8 + D[0] * 0.65, tan[1] * 0.8 + D[1] * 0.45 - 0.12, tan[2] * 0.8 + D[2] * 0.65]), l: (birch ? 0.046 : far ? 0.074 : 0.038) * J(0.7, 1.3), w: (birch ? 0.012 : far ? 0.024 : 0.0125) * J(0.85, 1.2), c, c2: [c[0] * 0.5, c[1] * 0.52, c[2] * 0.6] });
      }
      const ico = new THREE.IcosahedronGeometry(1, 1); ico.deleteAttribute("uv"); ico.deleteAttribute("normal"); const g = mergeVertices(ico, 1e-4); g.scale(l.r[0] * 0.78, l.r[1] * 0.78, l.r[2] * 0.78); g.translate(...l.c); g.computeVertexNormals(); core.push(prep(g, birch ? [0.03, 0.05, 0.016] : [0.012, 0.026, 0.01]));
    });
  }
  const leaves = mergeGeometries([blades(L), ...core], false)!, w = mergeGeometries(wood, false)!; if (!leaves || !w) throw new Error("leafTree merge"); return { leaves, wood: w };
};

export type Tree = { p: V3; h: number; kind?: LeafKind; far?: boolean; yaw?: number; wide?: number; tint?: V3; seed?: number };
/** a wood: every tree in the list, repeated from a few grown ones per kind (variants, default 4). near trees cast shadows, far ones do not */
export const woods = (root: THREE.Object3D, mat: { leaves: THREE.Material; wood: THREE.Material }, list: Tree[], o: { variants?: number; seed?: number } = {}) => {
  const V = o.variants ?? 4, by = new Map<string, Tree[]>(); list.forEach((t, i) => { const k = `${t.kind ?? "broad"}|${t.far ? 1 : 0}|${(t.seed ?? i) % V}`; by.set(k, [...(by.get(k) ?? []), t]); });
  const ob = new THREE.Object3D(), c = new THREE.Color(), r = rng((o.seed ?? 5) + 3), out: THREE.InstancedMesh[] = [];
  for (const [k, ts] of by) { const [kind, far, v] = k.split("|"), g = leafTree(1.7 + Number(v) * 3.1 + (o.seed ?? 5), { kind: kind as LeafKind, far: far === "1" });
    for (const part of ["leaves", "wood"] as const) { const m = new THREE.InstancedMesh(g[part], mat[part], ts.length); m.name = "woods-" + part; m.castShadow = far !== "1"; m.receiveShadow = true;
      ts.forEach((t, i) => { const w = (t.wide ?? 1) * t.h; ob.position.set(...t.p); ob.rotation.set(0, t.yaw ?? i * 2.4, 0); ob.scale.set(w, t.h, w); ob.updateMatrix(); m.setMatrixAt(i, ob.matrix); const q = part === "leaves" ? 0.86 + 0.3 * r() : 1, u = t.tint ?? [1, 1, 1]; c.setRGB(q * u[0], q * u[1], q * u[2]); m.setColorAt(i, c); });
      noEdge(m); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); root.add(m); out.push(m); } }
  return out;
};

/** one tuft of soft grass, 1 m tall: broad blades that bend over, dark at the root */
const tuft = (seed: number, n: number) => { const r = rng(seed), P: number[] = [], N: number[] = [], C: number[] = [], id: number[] = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, x = (r() - 0.5) * 0.9, z = (r() - 0.5) * 0.9, h = 0.55 + 0.45 * r(), b = 0.15 + 0.5 * r(), w = 0.055 + 0.03 * r(), dx = Math.cos(a), dz = Math.sin(a), t = 0.85 + 0.3 * r(), o = P.length / 3; for (const [u, ww] of [[0, 1], [0.55, 0.8], [1, 0]] as const) for (const s of ww ? [-1, 1] : [0]) { P.push(x + dx * b * u * u - dz * w * ww * s, h * u * (1 - 0.18 * b * u), z + dz * b * u * u + dx * w * ww * s); N.push(dx * 0.25, 0.95, dz * 0.25); const k = t * (0.4 + 0.75 * u); C.push(k * (0.85 + 0.35 * u), k, k * 0.7); } id.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(id); return g; };
/** a meadow: n tufts over an area, y(x, z) = the ground, keep(x, z) 0..1 = how likely one grows there. h = its height range. Give the ground under it the same green */
export const meadow = (root: THREE.Object3D, mat: THREE.Material, a: { x0: number; x1: number; z0: number; z1: number }, o: { n: number; seed?: number; h?: [number, number]; y?: (x: number, z: number) => number; keep?: (x: number, z: number) => number; col?: V3; blades?: number; /** light on the ground there, 0 (deep shade) .. 1 (full sun) */ sun?: (x: number, z: number) => number }) => {
  const r = rng(o.seed ?? 71), [h0, h1] = o.h ?? [0.14, 0.32], col = o.col ?? [0.125, 0.25, 0.074], ob = new THREE.Object3D(), c = new THREE.Color(), out: THREE.InstancedMesh[] = [];
  for (let v = 0; v < 2; v++) { const m = new THREE.InstancedMesh(tuft(91 + v * 7, o.blades ?? 7), mat, Math.ceil(o.n / 2)); let k = 0; for (let i = 0; i < o.n / 2; i++) { const x = a.x0 + r() * (a.x1 - a.x0), z = a.z0 + r() * (a.z1 - a.z0); if (r() > (o.keep?.(x, z) ?? 1)) continue; const h = h0 + (h1 - h0) * r(), w = 0.34 + 0.22 * r(), t = 0.8 + 0.4 * r(), y = r(); ob.position.set(x, o.y?.(x, z) ?? 0, z); ob.rotation.set(0, r() * 6.28, 0); ob.scale.set(w, h, w); ob.updateMatrix(); m.setMatrixAt(k, ob.matrix); const q = o.sun ? 0.42 + 0.75 * o.sun(x, z) : 1; c.setRGB(col[0] * t * q * (0.75 + 0.45 * y + (o.sun ? 0.35 * o.sun(x, z) : 0)), col[1] * t * q, col[2] * t * (0.5 + 0.5 * q)); m.setColorAt(k++, c); } noEdge(m); m.count = k; m.name = "meadow"; m.receiveShadow = true; m.castShadow = false; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); root.add(m); out.push(m); } return out;
};
/** flowers on thin stalks: five petals round a yellow middle */
export const flowers = (root: THREE.Object3D, mat: THREE.Material, a: { x0: number; x1: number; z0: number; z1: number }, o: { n: number; seed?: number; h?: [number, number]; size?: number; y?: (x: number, z: number) => number; keep?: (x: number, z: number) => number; cols?: V3[] }) => {
  const r = rng(o.seed ?? 77), [h0, h1] = o.h ?? [0.2, 0.4], cols = o.cols ?? [[1, 0.95, 0.88], [1, 0.74, 0.12], [0.9, 0.2, 0.24], [0.55, 0.35, 0.85]], P: number[] = [], C: number[] = [], N: number[] = [], S = o.size ?? 0.055, v = (x: number, y: number, z: number, c: V3) => { P.push(x, y, z); C.push(...c); N.push(0, 1, 0); };
  for (let k = 0; k < 5; k++) { const a0 = (k / 5) * 6.283, d = 0.5, G: V3 = [1, 1, 1]; v(0, 0, 0, G); v(Math.cos(a0 - d) * S, 0.2 * S, Math.sin(a0 - d) * S, G); v(Math.cos(a0 + d) * S, 0.2 * S, Math.sin(a0 + d) * S, G); v(Math.cos(a0 - d) * S, 0.2 * S, Math.sin(a0 - d) * S, G); v(Math.cos(a0) * S * 1.35, 0.1 * S, Math.sin(a0) * S * 1.35, G); v(Math.cos(a0 + d) * S, 0.2 * S, Math.sin(a0 + d) * S, G); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  const eye = prep(new THREE.OctahedronGeometry(S * 0.36, 0)), m = new THREE.InstancedMesh(g, mat, o.n), e = new THREE.InstancedMesh(eye, mat, o.n), ob = new THREE.Object3D(), c = new THREE.Color(); let k = 0;
  for (let i = 0; i < o.n; i++) { const x = a.x0 + r() * (a.x1 - a.x0), z = a.z0 + r() * (a.z1 - a.z0); if (r() > (o.keep?.(x, z) ?? 1)) continue; const s = 0.8 + 0.6 * r(), q = cols[Math.floor(r() * cols.length)]; ob.position.set(x, (o.y?.(x, z) ?? 0) + h0 + (h1 - h0) * r(), z); ob.rotation.set(0.5 * (r() - 0.2), r() * 6.28, 0.4 * (r() - 0.5)); ob.scale.setScalar(s); ob.updateMatrix(); m.setMatrixAt(k, ob.matrix); e.setMatrixAt(k, ob.matrix); m.setColorAt(k, c.setRGB(...q)); e.setColorAt(k++, c.setRGB(1, 0.72, 0.1)); }
  for (const x of [m, e]) { noEdge(x); x.count = k; x.name = "flowers"; x.receiveShadow = true; x.castShadow = false; x.instanceMatrix.needsUpdate = true; x.computeBoundingSphere(); root.add(x); } return [m, e];
};
/** ivy that hangs down a wall (give it a leaf material WITHOUT sway: sway is made for plants 1 m tall and throws points 9 m up off the wall): one strand per entry, from p downward for `len` metres, `out` = the way the wall faces. Dense at the top, single leaves at the tip */
export const ivy = (root: THREE.Object3D, mat: THREE.Material, list: { p: V3; len: number }[], o: { seed?: number; out?: V3; perM?: number; size?: number } = {}) => {
  const r = rng(o.seed ?? 51), J = (a: number, b: number) => a + (b - a) * r(), out = o.out ?? [0, 0, 1], side: V3 = [out[2], 0, -out[0]], L: Leaf[] = [], S = o.size ?? 0.13;
  for (const s of list) { const n = Math.round(s.len * (o.perM ?? 34)), w0 = J(0.1, 0.2), ph = J(0, 6), tone = J(0.8, 1.2); for (let i = 0; i < n; i++) { const u = (i + r()) / n, k = 1 - u, sw = 0.09 * Math.sin(u * s.len * 2.6 + ph), x = sw + J(-1, 1) * w0 * (0.35 + 0.9 * k), z = 0.03 + 0.12 * k * r(), l = S * J(0.65, 1.25) * (0.6 + 0.5 * k), b = tone * J(0.7, 1.3) * (0.7 + 0.5 * (z / 0.15)), y = J(0.8, 1.35), c: V3 = [0.085 * b * y, 0.2 * b, 0.055 * b], d = nrm([side[0] * J(-0.9, 0.9) + out[0] * 0.3, -0.75 + J(-0.2, 0.3), side[2] * J(-0.9, 0.9) + out[2] * 0.3]);
    L.push({ p: [s.p[0] + side[0] * x + out[0] * z, s.p[1] - u * s.len, s.p[2] + side[2] * x + out[2] * z], n: nrm([out[0] + side[0] * J(-0.35, 0.35), 0.45 + J(-0.2, 0.2), out[2] + side[2] * J(-0.35, 0.35)]), d, l, w: l * J(0.36, 0.5), c, c2: [c[0] * 0.45, c[1] * 0.48, c[2] * 0.6] }); } }
  const m = new THREE.Mesh(blades(L), mat); m.name = "ivy"; noEdge(m); m.receiveShadow = true; m.castShadow = true; root.add(m); return m;
};
/** the material side of leafy plants: leaves and blades are lit from both sides alike (three.js turns the normal of a back face round, which would blacken half the leaves) */
export const evenSides = <T extends THREE.Material>(m: T): T => { if (m.userData.evenSides) return m; m.userData.evenSides = true; const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (sh, r) => { prev?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0")); }; m.customProgramCacheKey = () => key() + "|even"; return m; };
