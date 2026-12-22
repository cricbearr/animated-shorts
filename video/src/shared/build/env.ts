// Shared environment builders for the stylized renderer (visual overhaul 2026-12-20, from the VisualBench).
// Constructed spaces, not coloured boxes: walls with real thickness and reveals, two plaster skins, stone plinth and
// quoins, framed windows with glass and sills, door frames, gable roofs with tiles / fascia / rafter tails, dry-stone
// boundary walls, calm mud ground that turns into fields, sparse sunk stones, set-stone aprons, reflecting puddles,
// trees with displaced bark and soft foliage, and a hazy far layer (hills, a hamlet, tree clumps).
//
// All static pieces go into merge Buckets by MATERIAL KEY (one draw call per key); the caller maps keys to materials
// (shared/render/material.ts `pbr`). Keys are options with sensible defaults, so a short can restyle any part.
// Instanced and special meshes need the material directly: pass `M(key)`.
// Units are metres, y up. Rules of use (RETENTION.md 4f/4h): calm floors, 5-8 hero props per room, detail where the
// camera is close, never more objects for their own sake.
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Buckets, bbox, place, lathe, rod, prep, worldUV, rock, instanced, V3 } from "./geo";
import { rng } from "../render/noise";
import { plantLines } from "./plants";
import { OVERLAY } from "../render/layers";

export type Mat = (key: string) => THREE.Material;
export type Wall = "x0" | "x1" | "z0" | "z1";
export type Opening = { wall: Wall; a: number; b: number; y0: number; y1: number };
/** a rectangular building: interior box x0..x1 / z0..z1, ceiling h, wall thickness t (inner skin ti), walls up to eave,
 *  optional gable ridge along x (gables on the x0 / x1 walls) */
export type RoomSpec = {
  x0: number; x1: number; z0: number; z1: number; h: number; t: number; ti?: number; eave: number; ridge?: number;
  openings: Opening[]; keys?: { inner?: string; outer?: string; quoin?: string }; plinth?: number; quoins?: boolean; seed?: number;
  /** masonry walls: every wall piece keeps the same texture origin, so the stone courses run on past the openings and round
   *  the corners (default false: each piece starts at a random point, which suits plaster) */
  continuous?: boolean;
};

// ---------------------------------------------------------------- walls
/** map wall-local (t along the wall, y, d into the wall from the interior face) to world, and a local size to a world size */
export const onWall = (w: Wall, s: RoomSpec) => {
  const along = w === "x0" || w === "x1" ? "z" : "x";
  const pos = (t: number, y: number, d: number): V3 =>
    w === "x0" ? [s.x0 - d, y, t] : w === "x1" ? [s.x1 + d, y, t] : w === "z0" ? [t, y, s.z0 - d] : [t, y, s.z1 + d];
  const size = (lt: number, ly: number, ld: number): V3 => (along === "z" ? [ld, ly, lt] : [lt, ly, ld]);
  return { along, pos, size };
};

/** walls with real thickness: inner skin (interior face, up to the ceiling) and outer skin (to the eave), openings
 *  leave true reveals; gable triangles; a stone plinth band and alternating corner quoins outside */
export const roomShell = (Bk: Buckets, s: RoomSpec) => {
  const r = rng(s.seed ?? 7), ti = s.ti ?? 0.12, kIn = s.keys?.inner ?? "plasterIn", kOut = s.keys?.outer ?? "plasterOut", kQ = s.keys?.quoin ?? "quoin";
  const box = (k: string, c: V3, sz: V3) => Bk.add(k, bbox(c, sz, s.continuous ? 0 : 0.006, { off: s.continuous ? [0, 0] : [r() * 5, r() * 5] }));
  for (const w of ["x0", "x1", "z0", "z1"] as Wall[]) {
    const W = onWall(w, s), xw = W.along === "z";
    const inLo = xw ? s.z0 : s.x0, inHi = xw ? s.z1 : s.x1, outLo = inLo - s.t, outHi = inHi + s.t;
    const ops = s.openings.filter((o) => o.wall === w).sort((p, q) => p.a - q.a);
    // pieces along the wall: [t0, t1, y0, y1]
    const pieces: [number, number, number, number][] = [];
    let t = outLo;
    for (const o of ops) { pieces.push([t, o.a, 0, s.eave]); if (o.y0 > 0) pieces.push([o.a, o.b, 0, o.y0]); pieces.push([o.a, o.b, o.y1, s.eave]); t = o.b; }
    pieces.push([t, outHi, 0, s.eave]);
    for (const [t0, t1, y0, y1] of pieces) {
      // inner skin only inside the room and up to the ceiling
      const a = Math.max(t0, inLo), b = Math.min(t1, inHi), yt = Math.min(y1, s.h);
      if (b - a > 0.001 && yt - y0 > 0.001) box(kIn, W.pos((a + b) / 2, (y0 + yt) / 2, ti / 2), W.size(b - a, yt - y0, ti));
      // outer skin: the x walls run the full length (corner columns); the z walls fit between them
      const oa = xw ? t0 : Math.max(t0, inLo - s.t), ob = xw ? t1 : Math.min(t1, inHi + s.t);
      if (ob - oa > 0.001) box(kOut, W.pos((oa + ob) / 2, (y0 + y1) / 2, ti + (s.t - ti) / 2), W.size(ob - oa, y1 - y0, s.t - ti));
    }
  }
  if (s.ridge) {
    const zc = (s.z0 + s.z1) / 2;
    for (const side of [-1, 1]) {
      const sh = new THREE.Shape([new THREE.Vector2(s.z0 - s.t, s.eave), new THREE.Vector2(s.z1 + s.t, s.eave), new THREE.Vector2(zc, s.ridge)]);
      const g = new THREE.ExtrudeGeometry(sh, { depth: s.t, bevelEnabled: false });
      g.rotateY(-Math.PI / 2); g.translate(side > 0 ? s.x1 + s.t : s.x0, 0, 0);
      Bk.add(kOut, worldUV(prep(g)));
    }
  }
  const P = 0.035, X0 = s.x0 - s.t, X1 = s.x1 + s.t, Z0 = s.z0 - s.t, Z1 = s.z1 + s.t, ph = s.plinth ?? 0.56;
  if (ph > 0) {
    // plinth band, interrupted by door openings that reach the ground
    for (const w of ["x0", "x1", "z0", "z1"] as Wall[]) {
      const xw = w === "x0" || w === "x1", lo = (xw ? Z0 : X0) - P, hi = (xw ? Z1 : X1) + P;
      const doors = s.openings.filter((o) => o.wall === w && o.y0 <= 0.01).sort((p, q) => p.a - q.a);
      let t = lo;
      const seg = (a: number, b: number) => {
        if (b - a < 0.01) return;
        const c: V3 = w === "x0" ? [X0 - P / 2, ph / 2, (a + b) / 2] : w === "x1" ? [X1 + P / 2, ph / 2, (a + b) / 2] : w === "z0" ? [(a + b) / 2, ph / 2, Z0 - P / 2] : [(a + b) / 2, ph / 2, Z1 + P / 2];
        Bk.add(kQ, bbox(c, xw ? [P, ph, b - a] : [b - a, ph, P], 0.01, { tint: 0.92 }));
      };
      for (const d of doors) { seg(t, d.a); t = d.b; }
      seg(t, hi);
    }
  }
  if (s.quoins !== false) for (const cx of [X0, X1]) for (const cz of [Z0, Z1]) {
    const sx = cx > (s.x0 + s.x1) / 2 ? 1 : -1, sz = cz > (s.z0 + s.z1) / 2 ? 1 : -1;
    for (let i = 0, y = ph; y < s.eave - 0.1; i++) {
      const h = 0.26 + 0.06 * r(), lx = i % 2 ? 0.46 : 0.28, lz = i % 2 ? 0.28 : 0.46, t = 0.86 + 0.22 * r();
      Bk.add(kQ, bbox([cx - sx * (lx / 2 - P), y + h / 2, cz - sz * (lz / 2 - P)], [lx, h - 0.012, lz], 0.018, { tint: t, off: [r() * 5, r() * 5] }));
      y += h;
    }
  }
};

/** a framed window in an opening: timber frame at mid-depth, mullion + transom, glass (an OVERLAY mesh: no AO, no
 *  shadow, the sun passes), a stone sill inside, an oak lintel over it */
export const windowIn = (Bk: Buckets, root: THREE.Object3D, M: Mat, s: RoomSpec, o: Opening, k: { frame?: string; sill?: string; glass?: string } = {}) => {
  const W = onWall(o.wall, s), d = 0.2, tc = (o.a + o.b) / 2, yc = (o.y0 + o.y1) / 2, w = o.b - o.a, h = o.y1 - o.y0, kf = k.frame ?? "oak";
  const add = (key: string, t: number, y: number, dd: number, st: number, sy: number, sd: number, r = 0.008, rot = false) => Bk.add(key, bbox(W.pos(t, y, dd), W.size(st, sy, sd), r, { rot }));
  add(kf, o.a + 0.035, yc, d, 0.07, h, 0.09); add(kf, o.b - 0.035, yc, d, 0.07, h, 0.09);
  add(kf, tc, o.y0 + 0.035, d, w, 0.07, 0.09); add(kf, tc, o.y1 - 0.035, d, w, 0.07, 0.09);
  add(kf, tc, yc, d, 0.05, h, 0.07, 0.006); add(kf, tc, o.y0 + h * 0.68, d, w, 0.05, 0.07, 0.006);
  add(kf, tc, o.y1 + 0.11, -0.04, w + 0.5, 0.2, 0.13, 0.015, W.along === "z");
  add(k.sill ?? "sill", tc, o.y0 - 0.03, -0.06, w + 0.16, 0.06, 0.26, 0.012);
  const glass = new THREE.Mesh(bbox(W.pos(tc, yc, d), W.size(w - 0.1, h - 0.1, 0.006), 0), M(k.glass ?? "glass"));
  glass.castShadow = false; glass.receiveShadow = false; glass.layers.set(OVERLAY); root.add(glass);
};

/** door frame (jambs + head) in an opening; optional planked leaf standing open (angle in rad, hinged at o.a) */
export const doorIn = (Bk: Buckets, s: RoomSpec, o: Opening, k: { frame?: string; leaf?: string; iron?: string } = {}, open = 1.68) => {
  const W = onWall(o.wall, s), kf = k.frame ?? "oak", tc = (o.a + o.b) / 2, h = o.y1;
  Bk.add(kf, bbox(W.pos(o.a + 0.04, h / 2, 0.17), W.size(0.08, h, 0.12), 0.01), bbox(W.pos(o.b - 0.04, h / 2, 0.17), W.size(0.08, h, 0.12), 0.01),
    bbox(W.pos(tc, h + 0.09, 0.12), W.size(o.b - o.a + 0.3, 0.18, 0.22), 0.012, { rot: W.along === "z" }));
  if (open === 0 || !k.leaf) return;
  const lw = o.b - o.a - 0.08, base = W.pos(o.a + 0.06, 0, 0.03), m = new THREE.Matrix4();
  // leaf built along +z from the hinge, rotated into the room
  const yawWall = o.wall === "x1" ? 0 : o.wall === "x0" ? Math.PI : o.wall === "z1" ? -Math.PI / 2 : Math.PI / 2;
  m.makeRotationY(yawWall - open).setPosition(base[0], 0, base[2]);
  const leaf = bbox([0, h / 2 - 0.02, lw / 2], [0.05, h - 0.05, lw], 0.008, { rot: true }); leaf.applyMatrix4(m); Bk.add(k.leaf, leaf);
  for (const y of [0.35, h / 2, h - 0.4]) { const g = bbox([0.03, y, lw * 0.45], [0.012, 0.05, lw * 0.85], 0.004); g.applyMatrix4(m); Bk.add(k.iron ?? "iron", g); }
};

/** gable roof along x over a RoomSpec with a ridge: tiled slabs with overhangs, fascia and barge boards, rafter tails,
 *  a half-round ridge */
export const gableRoof = (Bk: Buckets, s: RoomSpec, k: { tiles?: string; trim?: string; rafter?: string } = {}, over = 0.45) => {
  if (!s.ridge) return;
  const zc = (s.z0 + s.z1) / 2, dz = s.z1 + s.t - zc, dy = s.ridge - s.eave, ang = Math.atan2(dy, dz), L = Math.hypot(dz, dy) + over;
  const wx = s.x1 - s.x0 + 2 * s.t + 0.7, xc = (s.x0 + s.x1) / 2, kt = k.tiles ?? "tiles", kr = k.trim ?? "oak", kf = k.rafter ?? "beam";
  for (const sg of [1, -1]) {
    const cz = zc + sg * (L / 2) * Math.cos(ang), cy = s.ridge - (L / 2) * Math.sin(ang) + 0.07 * Math.cos(ang);
    Bk.add(kt, bbox([xc, cy, cz], [wx, 0.12, L], 0.02, { pitch: sg * ang }));
    const ez = zc + sg * L * Math.cos(ang), ey = s.ridge - L * Math.sin(ang);
    Bk.add(kr, bbox([xc, ey - 0.02, ez], [wx, 0.2, 0.05], 0.008, { tint: 0.8, pitch: sg * ang }));
    for (let x = s.x0 - 0.1; x <= s.x1 + 0.1; x += 0.6) Bk.add(kf, bbox([x, ey + 0.02, zc + sg * (L - 0.25) * Math.cos(ang)], [0.08, 0.1, 0.55], 0.01, { pitch: sg * ang }));
    for (const sx of [-1, 1]) Bk.add(kr, bbox([xc + sx * (wx / 2 - 0.02), cy - 0.08, cz], [0.05, 0.22, L], 0.008, { tint: 0.8, pitch: sg * ang }));
  }
  Bk.add(kt, place(new THREE.CylinderGeometry(0.13, 0.13, wx + 0.05, 16, 1, false, 0, Math.PI), [xc, s.ridge + 0.1, zc], { roll: Math.PI / 2, metric: true }));
};

// ---------------------------------------------------------------- stone tints
/** a natural per-stone tint (instance colour on a neutral stone texture): mostly warm and cool greys, some ochre and
 *  rust-stained stones, a few dark ones, each with its own brightness. Phase 4: one grey ramp made every cobble and
 *  wall stone the same pale pebble. */
export const stoneTint = (r: () => number): [number, number, number] => {
  const k = r(), b = 0.62 + 0.4 * r();
  const hue: [number, number, number] = k < 0.38 ? [1, 0.97, 0.91] : k < 0.66 ? [0.93, 0.95, 0.97] : k < 0.82 ? [1.04, 0.93, 0.78] : k < 0.92 ? [1.02, 0.88, 0.8] : [0.72, 0.72, 0.74];
  return [hue[0] * b, hue[1] * b, hue[2] * b];
};

// ---------------------------------------------------------------- boundary walls
export type WallSeg = { a: [number, number]; b: [number, number]; gap?: [number, number] }; // gap: metres along a -> b
/** dry-stone wall: irregular stones in courses on both faces of a mortar core, flat coping slabs, gaps for gates */
export const stoneWall = (Bk: Buckets, root: THREE.Object3D, M: Mat, segs: WallSeg[], o: { h?: number; t?: number; stone?: string; mortar?: string; coping?: string; seed?: number } = {}) => {
  const r = rng(o.seed ?? 31), J = (a: number, b: number) => a + (b - a) * r(), h = o.h ?? 1.12, th = o.t ?? 0.52;
  const geos = [rock(1, 1, 0.14), rock(2, 1, 0.16), rock(3, 1, 0.12)], pieces: { p: V3; yaw: number; s: V3; t: V3 }[] = [];
  for (const sg of segs) {
    const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, yaw = Math.atan2(-uz, ux);
    const along = (s: number) => [sg.a[0] + ux * s, sg.a[1] + uz * s];
    const inGap = (s: number, w: number) => !!sg.gap && s + w / 2 > sg.gap[0] - 0.25 && s - w / 2 < sg.gap[1] + 0.25;
    const parts: [number, number][] = sg.gap ? [[0, sg.gap[0] - 0.25], [sg.gap[1] + 0.25, L]] : [[0, L]];
    for (const [s0, s1] of parts) { const [cx, cz] = along((s0 + s1) / 2); Bk.add(o.mortar ?? "mortar", bbox([cx, h / 2 - 0.02, cz], [s1 - s0, h - 0.04, th - 0.14], 0, { yaw })); }
    for (let c = 0, y = 0; c < 6; c++) {
      const ch = J(0.16, 0.2);
      for (const side of [-1, 1]) for (let s = c % 2 ? 0.15 : 0; s < L;) {
        const w = J(0.26, 0.44);
        if (!inGap(s + w / 2, w)) { const [cx, cz] = along(s + w / 2); pieces.push({ p: [cx + nx * side * (th / 2 - 0.07), y + ch / 2, cz + nz * side * (th / 2 - 0.07)], yaw: yaw + J(-0.06, 0.06), s: [w * 1.02, ch * 1.08, 0.2], t: stoneTint(r).map((v) => v * 1.12) as V3 }); }
        s += w;
      }
      y += ch;
    }
    for (let s = 0; s < L;) {
      const w = J(0.45, 0.7);
      if (!inGap(s + w / 2, w)) { const [cx, cz] = along(s + w / 2); Bk.add(o.coping ?? "sill", bbox([cx, h + 0.04, cz], [w - 0.02, 0.08, th + 0.08], 0.02, { yaw: yaw + J(-0.02, 0.02), tint: J(0.85, 1.05) })); }
      s += w;
    }
  }
  geos.forEach((g, gi) => {
    const list = pieces.filter((_, i) => i % 3 === gi);
    root.add(instanced(g, M(o.stone ?? "wallStone"), list.length, (i, ob, c) => { const q = list[i]; ob.position.set(...q.p); ob.rotation.set(J(-0.05, 0.05), q.yaw, J(-0.05, 0.05)); ob.scale.set(...q.s); c.setRGB(...q.t); return true; }));
  });
};

// ---------------------------------------------------------------- ground
/** one displaced ground plane: flat around `center` (radius flatR), rolling hills beyond; vertex tint turns the yard
 *  material into green field from fieldR outward (same texture, so there is no seam) */
export const ground = (Bk: Buckets, o: { center?: [number, number]; flatR?: number; fieldR?: number; size?: number; key?: string } = {}) => {
  const [cx, cz] = o.center ?? [0, 0], flatR = o.flatR ?? 26, fieldR = o.fieldR ?? 22, S = o.size ?? 320;
  const g = new THREE.PlaneGeometry(S, S, 160, 160); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - cx, z - cz), k = Math.max(0, Math.min(1, (d - flatR) / 60)), far = Math.max(0, Math.min(1, (d - flatR + 12) / 6));
    p.setY(i, -0.004 + k * k * (6 * Math.sin(x * 0.035) * Math.cos(z * 0.03) + 4) + 0.08 * far * Math.sin(x * 0.9) * Math.sin(z * 1.1));
  }
  g.computeVertexNormals();
  const gp = prep(g), pc = gp.attributes.color as THREE.BufferAttribute, pp = gp.attributes.position;
  for (let i = 0; i < pc.count; i++) { const k = Math.max(0, Math.min(1, (Math.hypot(pp.getX(i) - cx, pp.getZ(i) - cz) - fieldR) / 14)); pc.setXYZ(i, 1 - 0.42 * k, 1 + 0.08 * k, 1 - 0.55 * k); }
  Bk.add(o.key ?? "ground", worldUV(gp));
};

type Area = { x0: number; x1: number; z0: number; z1: number };
/** sparse stones sunk into mud (the calm-ground rule: a few readable pieces, not a carpet). n stones, flattened,
 *  mostly buried; `avoid` keeps paths / puddles clear */
export const scatterStones = (root: THREE.Object3D, mat: THREE.Material, a: Area, o: { n?: number; seed?: number; size?: [number, number]; avoid?: (x: number, z: number) => boolean } = {}) => {
  const r = rng(o.seed ?? 51), geos = [rock(41, 2, 0.24), rock(42, 2, 0.2)], [s0, s1] = o.size ?? [0.06, 0.22];
  const pts: { p: V3; s: V3; yaw: number; t: V3 }[] = [];
  for (let i = 0, tries = 0; i < (o.n ?? 160) && tries < 20000; tries++) {
    const x = a.x0 + r() * (a.x1 - a.x0), z = a.z0 + r() * (a.z1 - a.z0);
    if (o.avoid?.(x, z)) continue;
    const s = s0 + (s1 - s0) * r() ** 2.2; // mostly small, a few larger
    pts.push({ p: [x, -s * 0.12, z], s: [s, s * (0.35 + 0.2 * r()), s * (0.7 + 0.3 * r())], yaw: r() * Math.PI, t: stoneTint(r) }); i++;
  }
  geos.forEach((g, gi) => {
    const list = pts.filter((_, i) => i % 2 === gi);
    root.add(instanced(g, mat, list.length, (i, ob, c) => { const q = list[i]; ob.position.set(...q.p); ob.rotation.set(0, q.yaw, 0); ob.scale.set(...q.s); c.setRGB(...q.t); return true; }));
  });
};

/** a set-stone apron / path (worn cobbles bedded flat in mud, gaps filled): dense, low, irregular; `keep(x, z)` 0..1 is
 *  the chance a stone survives (fade the edges into the mud) */
export const cobbles = (root: THREE.Object3D, mat: THREE.Material, a: Area, o: { spacing?: number; seed?: number; keep?: (x: number, z: number) => number } = {}) => {
  const r = rng(o.seed ?? 61), sp = o.spacing ?? 0.19, geos = [rock(11, 2, 0.2), rock(12, 2, 0.16), rock(13, 2, 0.24), rock(14, 2, 0.3), rock(15, 1, 0.22)], pts: { p: V3; s: V3; yaw: number; t: V3 }[] = [];
  // Phase 4: stones of really different sizes and wear (some proud and round, some sunk and flat), looser rows, and
  // the natural tint mix, so the apron stops reading as one repeated pebble
  for (let z = a.z0; z < a.z1; z += sp) for (let x = a.x0; x < a.x1; x += sp) {
    const px = x + (Math.round(z / sp) % 2) * sp * 0.5 + (r() - 0.5) * 0.09, pz = z + (r() - 0.5) * 0.08;
    if (r() > (o.keep ? o.keep(px, pz) : 1)) continue;
    const big = sp * (0.58 + 0.42 * r()), worn = r();
    pts.push({ p: [px, -0.012 - 0.022 * worn, pz], s: [big, 0.035 + 0.035 * (1 - worn) + 0.01 * r(), big * (0.62 + 0.36 * r())], yaw: r() * Math.PI, t: stoneTint(r).map((v) => v * 0.95) as V3 });
  }
  geos.forEach((g, gi) => {
    const list = pts.filter((_, i) => i % geos.length === gi);
    root.add(instanced(g, mat, list.length, (i, ob, c) => { const q = list[i]; ob.position.set(...q.p); ob.rotation.set((r() - 0.5) * 0.14, q.yaw, (r() - 0.5) * 0.14); ob.scale.set(...q.s); c.setRGB(...q.t); return true; }));
  });
};

// ---------------------------------------------------------------- water
const blobShape = (rx: number, rz: number, seed: number, n = 48) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + 0.12 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 7 + seed * 2); pts.push(new THREE.Vector2(Math.cos(a) * rx * k, Math.sin(a) * rz * k)); }
  return new THREE.ShapeGeometry(new THREE.Shape(pts), 2);
};
/** a puddle: a damp ring of darker, smoother earth (bucket key `wet`) and a reflecting water surface (Reflector at half
 *  resolution; its render skips the shadow maps). The water is tinted mud-brown and Fresnel-mixed, so from above it
 *  reads as water in mud, not a mirror hole. Costs one extra scene render while on screen: use sparingly. */
export const puddle = (Bk: Buckets, root: THREE.Object3D, pos: V3, rx = 1.06, rz = 0.74, o: { wet?: string; seed?: number; mirror?: boolean } = {}) => {
  const seed = o.seed ?? 1.3;
  const ring = blobShape(rx * 1.25, rz * 1.32, seed - 0.3); ring.rotateX(-Math.PI / 2);
  Bk.add(o.wet ?? "wet", worldUV(place(ring, [pos[0], 0.002, pos[2]])));
  if (o.mirror === false) return null;
  const refl = new Reflector(blobShape(rx, rz, seed), { textureWidth: 540, textureHeight: 960, clipBias: 0.003, shader: PUDDLE_SHADER });
  refl.rotation.x = -Math.PI / 2; refl.position.set(pos[0], 0.01, pos[2]);
  refl.camera.layers.enable(OVERLAY);
  const before = refl.onBeforeRender.bind(refl);
  refl.onBeforeRender = (rd: THREE.WebGLRenderer, sc: THREE.Scene, cm: THREE.Camera, ...rest: unknown[]) => {
    const a = rd.shadowMap.autoUpdate; rd.shadowMap.autoUpdate = false;
    (before as (...x: unknown[]) => void)(rd, sc, cm, ...rest);
    rd.shadowMap.autoUpdate = a;
  };
  const u = (refl.material as THREE.ShaderMaterial).uniforms; u.uC.value.set(pos[0], pos[2]); u.uR.value.set(rx, rz);
  refl.layers.set(OVERLAY); refl.renderOrder = 0.4;
  root.add(refl);
  return refl;
};
/** ripple the puddle (call per frame with the time in seconds) */
export const animatePuddle = (p: THREE.Object3D | null, t: number) => { const m = (p as THREE.Mesh | null)?.material as THREE.ShaderMaterial | undefined; if (m?.uniforms?.uT) m.uniforms.uT.value = t; };
const PUDDLE_SHADER = {
  name: "PuddleShader",
  uniforms: { color: { value: new THREE.Color(1, 1, 1) }, tDiffuse: { value: null }, textureMatrix: { value: new THREE.Matrix4() }, uT: { value: 0 }, uC: { value: new THREE.Vector2() }, uR: { value: new THREE.Vector2(1, 1) }, uMud: { value: new THREE.Color("#4a3c2c") } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() { vUv = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uT; uniform vec2 uC; uniform vec2 uR; uniform vec3 uMud; varying vec4 vUv; varying vec3 vW;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec2 q = vW.xz * 9.0;
      vec2 rip = vec2(sin(q.x + uT * 1.7) * cos(q.y * 0.8 - uT), cos(q.x * 0.7 - uT * 1.3) * sin(q.y + uT * 1.1)) * 0.0035;
      vec4 c = texture2DProj(tDiffuse, vec4(vUv.xy + rip * vUv.w, vUv.zw));
      vec3 v = normalize(cameraPosition - vW);
      float fr = mix(0.18, 0.78, pow(1.0 - clamp(v.y, 0.0, 1.0), 3.0));
      float d = length((vW.xz - uC) / uR);
      float edge = 1.0 - smoothstep(0.75, 1.02, d);
      vec3 water = mix(uMud * 0.42, c.rgb * mix(vec3(1.0), uMud * 2.2, 0.35), fr * edge);
      gl_FragColor = vec4(mix(uMud * 0.6, water, edge), 1.0);
    }`,
};

// ---------------------------------------------------------------- plants
/** a soft foliage mass: smooth low-frequency lumps (no faceted low-poly look), vertex shading from dark underside to
 *  light crown so it reads as a volume even in shadow */
export const foliageGeo = (seed: number, detail = 4, lump = 1) => {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + lump * (0.13 * Math.sin(x * 2.6 + seed) * Math.sin(y * 3.1 + seed * 0.7) * Math.sin(z * 2.4) + 0.05 * Math.sin(x * 6 + z * 5 + seed));
    p.setXYZ(i, x * k, y * k * 0.8, z * k);
  }
  g.computeVertexNormals();
  const out = prep(g), c = out.attributes.color as THREE.BufferAttribute, pp = out.attributes.position;
  for (let i = 0; i < c.count; i++) { const t = Math.max(0, Math.min(1, (pp.getY(i) + 0.8) / 1.6)); const v = 0.62 + 0.5 * t; c.setXYZ(i, v * 0.95, v, v * 0.88); }
  return out;
};
/** a tree: lathe trunk with displaced bark ridges and a flared base, limbs, soft foliage masses (bucket keys bark / leaves) */
export const tree = (Bk: Buckets, pos: V3, o: { h?: number; seed?: number; bark?: string; leaves?: string } = {}) => {
  const H = o.h ?? 3.6, s = H / 3.6, prof: [number, number][] = [];
  for (let i = 0; i <= 24; i++) { const y = (i / 24) * H; prof.push([(0.3 - 0.1 * (y / H) + 0.22 * Math.exp(-y * 3.5)) * s, y]); }
  const g = lathe(prof, 40, 1.6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
    const ridge = 0.035 * Math.abs(Math.sin(a * 9 + Math.sin(y * 1.3) * 1.5)) + 0.02 * Math.sin(a * 23 + y * 3) + 0.05 * Math.exp(-y * 3) * Math.abs(Math.sin(a * 4));
    const k = (rr + ridge * s) / Math.max(rr, 1e-4); p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  const kb = o.bark ?? "bark", kl = o.leaves ?? "leaves";
  Bk.add(kb, place(g, pos));
  const limb = (a: V3, b: V3, rr: number) => Bk.add(kb, rod([pos[0] + a[0] * s, a[1] * s, pos[2] + a[2] * s], [pos[0] + b[0] * s, b[1] * s, pos[2] + b[2] * s], rr * s, 10));
  limb([0, 3.2, 0], [-1.2, 4.6, 0.4], 0.11); limb([0, 3.0, 0], [1.0, 4.4, -0.6], 0.1); limb([0, 3.4, 0], [0.2, 5.0, 0.9], 0.09);
  const r = rng(o.seed ?? 3);
  for (const [x, y, z, sz] of [[-1.3, 4.9, 0.4, 1.5], [1.1, 4.7, -0.7, 1.4], [0.2, 5.5, 0.9, 1.6], [0, 5.9, -0.2, 1.4], [-0.6, 4.4, -0.9, 1.0], [0.9, 4.3, 1.0, 1.0]]) {
    const fg = foliageGeo(r() * 10), c = fg.attributes.color as THREE.BufferAttribute, tint = [0.88 + 0.15 * r(), 0.92 + 0.1 * r(), 0.82 + 0.1 * r()];
    for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * tint[0], c.getY(i) * tint[1], c.getZ(i) * tint[2]);
    fg.scale(sz * s, sz * s, sz * s); fg.translate(pos[0] + x * s, y * s, pos[2] + z * s);
    Bk.add(kl, worldUV(fg));
  }
};

/** a staved barrel with iron hoops */
export const barrel = (Bk: Buckets, pos: V3, sc = 1, yaw = 0, k: { stave?: string; iron?: string } = {}) => {
  const prof: [number, number][] = [[0, 0], [0.27, 0], [0.3, 0.12], [0.325, 0.42], [0.3, 0.72], [0.27, 0.84], [0, 0.84]];
  const g = lathe(prof, 28, 1.7), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, u); }
  Bk.add(k.stave ?? "stave", place(g, pos, { scale: [sc, sc, sc], yaw }));
  for (const [y, rr] of [[0.1, 0.285], [0.42, 0.327], [0.74, 0.29]]) Bk.add(k.iron ?? "iron", place(new THREE.TorusGeometry(rr, 0.012, 6, 32), [pos[0], y * sc, pos[2]], { pitch: Math.PI / 2, scale: [sc, sc, sc] }));
};

// ---------------------------------------------------------------- far layer
/** the hazy distance: a ring of hills, a small hamlet, soft tree clumps (fog carries them into the sky) */
export const farLayer = (Bk: Buckets, root: THREE.Object3D, M: Mat, o: { center?: [number, number]; seed?: number; houses?: [number, number, number][]; k?: { hills?: string; house?: string; roof?: string; clump?: string };
  /** opt-in (2026-12-22): grow the tree lines from the four shared plants (plants.ts) into bucket `key`, standing on y(x, z) */
  plants?: { key?: string; seed?: number; y?: (x: number, z: number) => number } } = {}) => {
  const r = rng(o.seed ?? 71), J = (a: number, b: number) => a + (b - a) * r(), [cx, cz] = o.center ?? [0, 0], k = o.k ?? {};
  const hills: [number, number, number, number, number][] = [[-150, -120, 120, 26, 70], [-40, -190, 150, 34, 80], [110, -170, 130, 28, 70], [190, -20, 110, 22, 90], [140, 140, 140, 30, 80], [-60, 170, 160, 26, 70], [-190, 40, 120, 24, 90]];
  for (const [x, z, sx, sy, sz] of hills) {
    const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const f = 1 + 0.05 * Math.sin(p.getX(i) * 7 + x) * Math.sin(p.getZ(i) * 6); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
    g.computeVertexNormals();
    Bk.add(k.hills ?? "hills", place(g, [cx + x, -sy * 0.45, cz + z], { scale: [sx, sy, sz], tint: [J(0.42, 0.5), J(0.52, 0.6), J(0.3, 0.36)] }));
  }
  for (const [x, z, yaw] of o.houses ?? [[-52, -62, 0.3], [-40, -70, 1.2], [-62, -50, 0.8], [48, -74, 0.2], [60, -66, 1.0], [36, -86, 0.5]]) {
    Bk.add(k.house ?? "plasterOut", bbox([cx + x, 2.2, cz + z], [7, 4.4, 5], 0.02, { yaw }));
    const roof = new THREE.CylinderGeometry(0.01, 4.3, 2.6, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.15, 1, 0.85);
    Bk.add(k.roof ?? "tiles", place(roof, [cx + x, 5.7, cz + z], { yaw, metric: true }));
  }
  if (o.plants) { Bk.add(o.plants.key ?? "plants", ...plantLines({ center: [cx, cz], seed: o.plants.seed ?? o.seed ?? 71, y: o.plants.y })); return; }
  // tree lines in two haze depths, grown in clusters (not a uniform ring): round crowns, tall poplars, dark conifers
  const shapes = [foliageGeo(5, 3, 0.45), foliageGeo(9, 3, 0.45), coneGeo()];
  const kinds: { p: V3; s: V3; c: V3 }[][] = [[], [], []];
  for (const [rMin, rMax, n] of [[58, 78, 10], [84, 115, 12]] as [number, number, number][]) for (let g = 0; g < n; g++) {
    const a = r() * Math.PI * 2, d = J(rMin, rMax), gx = cx + Math.cos(a) * d, gz = cz + Math.sin(a) * d, m = 2 + Math.floor(r() * 5);
    for (let i = 0; i < m; i++) {
      const kind = r() < 0.6 ? 0 : r() < 0.6 ? 1 : 2, h = J(4, 7.5) * (kind === 1 ? 1.5 : 1), x = gx + J(-5, 5), z = gz + J(-3, 3), dark = kind === 2 ? 0.7 : 1;
      const s3: V3 = kind === 1 ? [h * 0.3, h, h * 0.3] : kind === 2 ? [h * 0.36, h, h * 0.36] : [h * 0.85, h * 0.7, h * 0.85];
      kinds[kind].push({ p: [x, kind === 2 ? 0 : h * 0.5, z], s: s3, c: [J(0.68, 0.88) * dark, J(0.8, 0.95) * dark, J(0.62, 0.8) * dark] });
    }
  }
  shapes.forEach((g, ki) => { const l = kinds[ki]; if (l.length) root.add(instanced(g, M(k.clump ?? "clump"), l.length, (i, ob, c) => { ob.position.set(...l[i].p); ob.scale.set(...l[i].s); ob.rotation.y = r() * 6; c.setRGB(...l[i].c); return true; })); });
};
/** a dark conifer: a soft cone (instanced in the far layer) */
const coneGeo = () => { const g = new THREE.ConeGeometry(1, 1, 14, 4); g.translate(0, 0.5, 0); return g; };

/** grass tufts where the ground meets walls, posts and trees (a soft edge instead of a hard line); `near(x, z)` 0..1
 *  is the chance a tuft grows at a candidate point. Blades darken toward the root (vertex colour). */
export const grassTufts = (root: THREE.Object3D, mat: THREE.Material, a: Area, near: (x: number, z: number) => number, o: { n?: number; seed?: number; h?: [number, number] } = {}) => {
  const r = rng(o.seed ?? 81), blades: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 11; i++) {
    const g = new THREE.ConeGeometry(0.012, 1, 3, 1, true); g.translate(0, 0.5, 0);
    const lean = (r() - 0.5) * 0.9, yaw = r() * Math.PI * 2, h = 0.6 + 0.4 * r();
    g.scale(1, h, 1); g.rotateZ(lean); g.rotateY(yaw); g.translate((r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12);
    blades.push(prep(g));
  }
  const tuft = mergeAll(blades), pc = tuft.attributes.color as THREE.BufferAttribute, pp = tuft.attributes.position;
  for (let i = 0; i < pc.count; i++) { const t = Math.max(0, Math.min(1, pp.getY(i))); const v = 0.55 + 0.6 * t; pc.setXYZ(i, v * 0.92, v, v * 0.7); }
  const pts: { p: V3; s: number; t: number }[] = [], [h0, h1] = o.h ?? [0.12, 0.3];
  for (let i = 0, tries = 0; i < (o.n ?? 300) && tries < 40000; tries++) {
    const x = a.x0 + r() * (a.x1 - a.x0), z = a.z0 + r() * (a.z1 - a.z0);
    if (r() > near(x, z)) continue;
    pts.push({ p: [x, 0, z], s: h0 + (h1 - h0) * r(), t: 0.8 + 0.3 * r() }); i++;
  }
  const im = instanced(tuft, mat, pts.length, (i, ob, c) => { const q = pts[i]; ob.position.set(...q.p); ob.scale.set(q.s * 1.2, q.s, q.s * 1.2); ob.rotation.y = r() * 6; c.setRGB(q.t, q.t, q.t * 0.95); return true; });
  im.castShadow = false; root.add(im);
};
const mergeAll = (gs: THREE.BufferGeometry[]) => { const m = mergeGeometries(gs, false); if (!m) throw new Error("grass merge"); return m; };

