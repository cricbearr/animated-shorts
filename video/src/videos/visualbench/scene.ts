// VisualBench world, built from the shared builders (shared/build/env.ts): a stone-and-plaster workshop (room shell
// with a deep window and a door, gable roof, timber ceiling, a workbench in the window light) that opens onto a calm
// mud yard (a cobbled apron by the door, sparse stones, a puddle, dry-stone walls, a gate, barrels, a cart wheel, a
// tree, grass at the wall bases, tree lines and hills in the haze). One continuous space under one sun.
// Built once per look from the same geometry; only the materials differ (mats.ts).
import * as THREE from "three";
import { Buckets, bbox, place, lathe, rod, curtain, prep, V3 } from "../../shared/build/geo";
import { roomShell, windowIn, doorIn, gableRoof, stoneWall, ground, cobbles, scatterStones, puddle, tree, barrel, farLayer, grassTufts, RoomSpec, animatePuddle } from "../../shared/build/env";
import { rng } from "../../shared/render/noise";
import { OVERLAY } from "../../shared/render/layers";
import { mat, Look, Spec, Tex } from "./mats";
import { ROOM as R, WIN, DOOR, BENCH as B, PLANE_AT, YARD as Y, PUDDLE, TREE, SUN } from "./story";

const specs = (T: Tex): Record<string, Spec> => ({
  flag: { key: "flag", set: T.flag, vcol: true, normal: 1.2, vary: "blend" },
  plasterIn: { key: "plasterIn", set: T.plasterIn, normal: 0.9, vary: "blend" },
  plasterOut: { key: "plasterOut", set: T.plasterOut, normal: 1.0, vary: "blend" },
  sill: { key: "sill", set: T.sill, vcol: true, vary: "blend" },
  quoin: { key: "quoin", set: T.quoin, vcol: true, normal: 1.3, vary: "blend" },
  beam: { key: "beam", set: T.beam, vcol: true, normal: 1.4 },
  boards: { key: "boards", set: T.boards, vcol: true },
  benchTop: { key: "benchTop", set: T.benchTop, clear: 0.1 },
  oak: { key: "oak", set: T.oak, vcol: true },
  vise: { key: "vise", set: T.vise, metal: 1, rough: 1 },
  steel: { key: "steel", set: T.steel, metal: 1, rough: 0.85 },
  iron: { key: "iron", set: T.iron, metal: 1 },
  tin: { key: "tin", set: T.tin, metal: 1 },
  copper: { key: "copper", set: T.copper, metal: 1 },
  clay: { key: "clay", set: T.sill, color: "#d98358", vcol: true, rough: 0.9 },
  glass: { key: "glass", color: "#dfeff2", rough: 0.04, metal: 0, opacity: 0.16, envK: 1.6 },
  linen: { key: "linen", set: T.linen, sheen: ["#fff6e6", 0.6], vcol: true },
  curtain: { key: "curtain", set: T.curtain, sheen: ["#fff0d8", 0.5], side: THREE.DoubleSide },
  canvas: { key: "canvas", set: T.canvas, sheen: ["#fff0d0", 0.6], side: THREE.DoubleSide },
  rug: { key: "rug", set: T.rug, sheen: ["#ffd0c0", 0.7], meters: 1.3, vary: "off" },
  ground: { key: "ground", set: T.mud, vcol: true, normal: 1.2, vary: "blend" },
  wet: { key: "wet", set: T.mud, color: "#8a7b68", rough: 0.42, vary: "blend" },
  cobble: { key: "cobble", set: T.cobble, normal: 1.2, envK: 0.75, varyK: 1.4 },
  stones: { key: "stones", set: T.cobble, normal: 1.2, envK: 0.75, color: "#d8cfc0", varyK: 1.4 },
  wallStone: { key: "wallStone", set: T.quoin, normal: 1.4, varyK: 1.3 },
  mortar: { key: "mortar", set: T.flag, color: "#7d7466", vary: "blend" },
  tiles: { key: "tiles", set: T.tiles, normal: 1.3, varyK: 1.3 },
  gate: { key: "gate", set: T.gate, vcol: true, normal: 1.4 },
  shutter: { key: "shutter", set: T.boards, color: "#7fb49a", vcol: true },
  bark: { key: "bark", set: T.bark, normal: 1.6, vary: "blend" },
  leaves: { key: "leaves", set: T.leaves, vcol: true, normal: 1.2, vary: "blend" },
  clump: { key: "clump", set: T.leaves, normal: 1.0, vary: "blend" },
  grass: { key: "grass", set: T.leaves, vcol: true, normal: 0.6, side: THREE.DoubleSide, vary: "off" },
  stave: { key: "stave", set: T.boards, vcol: true, meters: 1.0 },
  hills: { key: "hills", color: "#ffffff", vcol: true, rough: 1, metal: 0 },
  bulb: { key: "bulb", color: "#fff2d8", emissive: "#ffd9a0", emissiveI: 2.4, rough: 0.5, metal: 0 },
  shade: { key: "shade", set: T.enamel, metal: 1, side: THREE.DoubleSide },
  puddleOld: { key: "puddleOld", color: "#6f86a0" },
});

export const ROOM_SPEC: RoomSpec = {
  x0: R.x0, x1: R.x1, z0: R.z0, z1: R.z1, h: R.h, t: R.t, eave: R.eave, ridge: R.ridge,
  openings: [{ wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1 }, { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h }],
};
export type SceneRefs = { root: THREE.Group; puddle: THREE.Object3D | null; shaft: THREE.Mesh | null; motes: THREE.Points | null };

export const buildScene = (look: Look, T: Tex): SceneRefs => {
  const S = specs(T), M = (k: string) => mat(look, S[k]), root = new THREE.Group(), Bk = new Buckets(), r = rng(7), J = (a: number, b: number) => a + (b - a) * r();
  const add = (k: string, ...g: THREE.BufferGeometry[]) => Bk.add(k, ...g);

  // ================================================================ the building
  roomShell(Bk, ROOM_SPEC);
  windowIn(Bk, root, M, ROOM_SPEC, ROOM_SPEC.openings[0]);
  doorIn(Bk, ROOM_SPEC, ROOM_SPEC.openings[1], { leaf: "gate" });
  gableRoof(Bk, ROOM_SPEC);
  // flagstone floor: rows of slabs of different sizes, real gaps and bevels, each slab its own tone and texture offset
  for (let z = R.z0; z < R.z1 - 0.05;) {
    const d = Math.min(J(0.42, 0.66), R.z1 - z);
    for (let x = R.x0; x < R.x1 - 0.05;) {
      const w = Math.min(J(0.48, 0.86), R.x1 - x), t = J(0.86, 1.1);
      add("flag", bbox([x + w / 2, -0.03 + J(-0.003, 0.004), z + d / 2], [w - 0.014, 0.06, d - 0.014], 0.012, { tint: [t, t * J(0.98, 1.01), t * J(0.95, 1.0)], off: [r() * 9, r() * 9] }));
      x += w;
    }
    z += d;
  }
  add("sill", bbox([3.17, 0.012, (DOOR.z0 + DOOR.z1) / 2], [0.4, 0.05, DOOR.z1 - DOOR.z0 + 0.1], 0.012, { tint: 0.95 }));
  // curtains: calm fabric, real folds, tied back at the sides of the window
  add("iron", rod([R.x0 + 0.1, WIN.y1 + 0.28, WIN.z0 - 0.35], [R.x0 + 0.1, WIN.y1 + 0.28, WIN.z1 + 0.35], 0.012));
  add("curtain", prep(curtain([R.x0 + 0.13, WIN.y1 + 0.26, WIN.z0 - 0.2], 0.42, 2.1, 6, "z", 0.6, 1)), prep(curtain([R.x0 + 0.13, WIN.y1 + 0.26, WIN.z1 + 0.2], 0.42, 2.1, 6, "z", 0.6, 2.3)));
  // ceiling boards on joists, a tie beam
  const zc = (R.z0 + R.z1) / 2;
  add("boards", bbox([0, R.h + 0.02, zc], [R.x1 - R.x0, 0.04, R.z1 - R.z0], 0, { rot: true }));
  for (const x of [-2.15, -0.85, 0.45, 1.75]) add("beam", bbox([x, R.h - 0.11, zc], [0.18, 0.22, R.z1 - R.z0], 0.02, { tint: J(0.85, 1.05), rot: true }));
  add("beam", bbox([0, R.h - 0.34, -2.75], [R.x1 - R.x0, 0.24, 0.24], 0.025, { tint: 0.92 }));

  // ---- the workbench (hero prop): oiled top, legs, a drawer cabinet on the left (it hides his legs in the medium shot)
  const bx = (B.x0 + B.x1) / 2, bz = (B.z0 + B.z1) / 2, bw = B.x1 - B.x0, bd = B.z1 - B.z0;
  add("benchTop", bbox([bx, B.top - 0.045, bz], [bw, 0.09, bd], 0.014));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add("oak", bbox([bx + sx * (bw / 2 - 0.1), (B.top - 0.09) / 2, bz + sz * (bd / 2 - 0.08)], [0.1, B.top - 0.09, 0.1], 0.012, { tint: J(0.9, 1.05) }));
  add("oak", bbox([bx, 0.2, B.z0 + 0.08], [bw - 0.2, 0.08, 0.06], 0.01), bbox([bx, 0.2, B.z1 - 0.08], [bw - 0.2, 0.08, 0.06], 0.01));
  add("boards", bbox([bx, 0.27, bz], [bw - 0.24, 0.03, bd - 0.2], 0.006, { tint: 0.9 }));
  {
    const cw = bx - B.x0 - 0.1, cx = B.x0 + 0.05 + cw / 2, ch = B.top - 0.09 - 0.25, cy = 0.25 + ch / 2;
    add("oak", bbox([cx, cy, bz], [cw, ch, bd - 0.1], 0.01, { tint: 0.85 }));
    for (let i = 0; i < 3; i++) {
      const y = 0.25 + (ch * (i + 0.5)) / 3;
      add("boards", bbox([cx, y, B.z1 - 0.045], [cw - 0.05, ch / 3 - 0.03, 0.025], 0.006, { tint: J(0.88, 1.06), off: [r() * 5, r() * 5] }));
      add("iron", place(new THREE.SphereGeometry(0.018, 10, 8), [cx, y, B.z1 - 0.025]));
    }
  }
  const vx = B.x1 - 0.22;
  add("vise", bbox([vx, B.top - 0.08, B.z1 + 0.025], [0.32, 0.15, 0.05], 0.012), bbox([vx, B.top - 0.07, B.z1 + 0.14], [0.32, 0.17, 0.07], 0.014));
  add("steel", rod([vx, B.top - 0.09, B.z1 + 0.05], [vx, B.top - 0.09, B.z1 + 0.27], 0.016), rod([vx - 0.18, B.top - 0.09, B.z1 + 0.25], [vx + 0.18, B.top - 0.09, B.z1 + 0.25], 0.011),
    rod([vx - 0.11, B.top - 0.12, B.z1 - 0.1], [vx - 0.11, B.top - 0.12, B.z1 + 0.14], 0.01), rod([vx + 0.11, B.top - 0.12, B.z1 - 0.1], [vx + 0.11, B.top - 0.12, B.z1 + 0.14], 0.01));
  for (const sx of [-0.18, 0.18]) add("steel", bbox([vx + sx, B.top - 0.09, B.z1 + 0.25], [0.03, 0.03, 0.03], 0.012));
  {
    // hand plane in the beam, shavings around it
    const m = new THREE.Matrix4().makeRotationY(0.42).setPosition(PLANE_AT[0], PLANE_AT[1], PLANE_AT[2]);
    const put = (k: string, g: THREE.BufferGeometry) => { g.applyMatrix4(m); add(k, g); };
    put("iron", bbox([0, 0.028, 0], [0.26, 0.05, 0.07], 0.01)); put("iron", bbox([0, 0.058, 0], [0.2, 0.018, 0.055], 0.006));
    put("steel", bbox([0.0, 0.085, 0], [0.09, 0.05, 0.05], 0.012, { roll: -0.75 }));
    put("oak", bbox([-0.085, 0.1, 0], [0.05, 0.09, 0.022], 0.012, { roll: 0.3 }));
    put("oak", place(lathe([[0, 0], [0.018, 0.005], [0.022, 0.03], [0.012, 0.05], [0, 0.052]], 14), [0.09, 0.055, 0]));
    for (let i = 0; i < 7; i++) { const tor = new THREE.TorusGeometry(J(0.018, 0.03), 0.006, 6, 16, J(3.5, 5.2)); tor.scale(1, 1, 0.28); put("oak", place(tor, [J(-0.25, 0.2), 0.012, J(-0.12, 0.14)], { tint: 1.35, yaw: r() * 6, pitch: J(1.2, 1.9) })); }
  }
  for (let i = 0; i < 6; i++) { const tor = new THREE.TorusGeometry(J(0.02, 0.032), 0.006, 6, 16, J(3.5, 5.2)); tor.scale(1, 1, 0.28); add("oak", place(tor, [J(-2.3, -1.3), 0.01, J(-1.05, -0.6)], { tint: 1.35, yaw: r() * 6, pitch: J(1.2, 1.9) })); }
  add("steel", bbox([B.x0 + 0.42, B.top + 0.003, B.z1 - 0.18], [0.26, 0.004, 0.035], 0.0015, { yaw: -0.3 }));
  add("oak", bbox([B.x0 + 0.33, B.top + 0.01, B.z1 - 0.12], [0.1, 0.02, 0.028], 0.004, { yaw: -0.3, tint: 0.75 }));
  add("oak", bbox([B.x0 + 0.25, B.top + 0.03, B.z0 + 0.2], [0.3, 0.06, 0.09], 0.008, { yaw: 0.2, tint: 1.15 }), bbox([B.x0 + 0.27, B.top + 0.09, B.z0 + 0.22], [0.22, 0.06, 0.09], 0.008, { yaw: 0.5, tint: 1.05 }));

  // ---- back wall: shelves (copper kettle, clay jars, glass jars, folded linen, a tin), a saw and an apron on pegs
  const wz = R.z0 + 0.15;
  for (const y of [1.42, 1.92]) {
    add("oak", bbox([-1.2, y, wz], [2.2, 0.04, 0.3], 0.008, { tint: 0.95 }));
    for (const x of [-2.1, -0.3]) add("iron", bbox([x, y - 0.1, R.z0 + 0.13], [0.03, 0.18, 0.22], 0.006));
  }
  add("copper", place(lathe([[0, 0], [0.1, 0.005], [0.13, 0.05], [0.125, 0.12], [0.08, 0.17], [0.03, 0.19], [0.035, 0.205], [0, 0.21]], 28, 2), [-1.95, 1.44, wz]));
  add("copper", rod([-1.84, 1.5, wz], [-1.74, 1.6, wz + 0.02], 0.013, 10), place(new THREE.TorusGeometry(0.075, 0.009, 8, 20, Math.PI), [-1.95, 1.62, wz], { yaw: 0.5 }));
  for (const [x, s] of [[-1.35, 1], [-1.05, 0.8]] as [number, number][]) add("clay", place(lathe([[0, 0], [0.08, 0.004], [0.11, 0.08], [0.1, 0.17], [0.06, 0.22], [0.065, 0.25], [0, 0.25]], 24, 2), [x, 1.44, wz], { scale: [s, s, s], tint: J(0.85, 1.05) }));
  for (const x of [-1.75, -1.45, -1.15]) { const m2 = new THREE.Mesh(place(lathe([[0, 0], [0.065, 0.002], [0.07, 0.03], [0.07, 0.17], [0.05, 0.2], [0.05, 0.22], [0, 0.22]], 20), [x, 1.94, wz]), M("glass")); m2.castShadow = false; m2.layers.set(OVERLAY); root.add(m2); }
  for (const [x, h] of [[-1.75, 0.12], [-1.45, 0.07], [-1.15, 0.15]] as [number, number][]) add("linen", place(new THREE.CylinderGeometry(0.06, 0.06, h, 18), [x, 1.95 + h / 2, wz], { tint: [0.85, 0.7, 0.45] }));
  for (let i = 0; i < 4; i++) add("linen", bbox([-0.6, 1.965 + i * 0.045, wz], [0.32, 0.04, 0.22], 0.018, { tint: i % 2 ? [0.75, 0.82, 0.95] : 1 }));
  add("tin", bbox([-0.2, 1.495, wz], [0.18, 0.11, 0.12], 0.012));
  add("steel", bbox([0.7, 1.6, R.z0 + 0.015], [0.5, 0.16, 0.003], 0.001, { roll: 0.1 }));
  add("oak", bbox([0.43, 1.58, R.z0 + 0.025], [0.1, 0.13, 0.025], 0.01, { roll: 0.1 }), rod([1.35, 1.95, R.z0], [1.35, 1.95, R.z0 + 0.1], 0.014));
  add("canvas", prep(curtain([1.35, 1.98, R.z0 + 0.07], 0.42, 0.75, 3, "x", 0.9, 4)));
  // ---- stool, rug, hanging lamp
  add("oak", place(lathe([[0, 0], [0.17, 0], [0.18, 0.02], [0.17, 0.045], [0, 0.045]], 28), [-0.25, 0.6, -0.85]));
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; add("oak", rod([-0.25 + Math.cos(a) * 0.12, 0.6, -0.85 + Math.sin(a) * 0.12], [-0.25 + Math.cos(a) * 0.19, 0, -0.85 + Math.sin(a) * 0.19], 0.018)); }
  {
    const rx = 1.0, rz = -1.4, rs = 1.3;
    add("rug", bbox([rx, 0.004, rz], [rs, 0.008, rs], 0.003, { off: [-(rx - rs / 2), -(rz - rs / 2)] }));
    for (let i = 0; i < 24; i++) for (const s of [-1, 1]) add("linen", rod([rx - rs / 2 + 0.03 + (i * (rs - 0.06)) / 23, 0.003, rz + (s * rs) / 2], [rx - rs / 2 + 0.03 + (i * (rs - 0.06)) / 23 + J(-0.01, 0.01), 0.003, rz + s * (rs / 2 + 0.05)], 0.004, 4));
  }
  const lampP: V3 = [-1.75, 2.2, -1.6];
  add("iron", rod([lampP[0], R.h, lampP[2]], [lampP[0], lampP[1] + 0.02, lampP[2]], 0.006, 6));
  add("shade", place(lathe([[0.025, 0.02], [0.06, 0.0], [0.2, -0.14], [0.22, -0.17], [0.215, -0.175]], 32), lampP));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10), M("bulb")); bulb.position.set(lampP[0], lampP[1] - 0.09, lampP[2]); bulb.castShadow = false; root.add(bulb);

  // ================================================================ the yard
  ground(Bk, { center: [4, 0], key: "ground" });
  // a cobbled apron in front of the door, fading into the mud; elsewhere calm mud with sparse stones
  const doorZ = (DOOR.z0 + DOOR.z1) / 2;
  const apron = (x: number, z: number) => 1 - Math.max(0, Math.min(1, (Math.hypot((x - R.x1) * 0.7, z - doorZ) - 1.4) / 1.4));
  const inPuddle = (x: number, z: number) => Math.hypot((x - PUDDLE[0]) / 1.45, (z - PUDDLE[2]) / 1.1) < 1;
  cobbles(root, M("cobble"), { x0: Y.x0 + 0.05, x1: Y.x0 + 3.6, z0: doorZ - 3.0, z1: doorZ + 3.0 }, { keep: (x, z) => (inPuddle(x, z) ? 0 : apron(x, z)) });
  scatterStones(root, M("stones"), { x0: Y.x0, x1: Y.x1 - 0.4, z0: Y.z0 + 0.4, z1: Y.z1 - 0.4 }, { n: 230, avoid: (x, z) => inPuddle(x, z) || apron(x, z) > 0.3 });
  puddle(Bk, root, PUDDLE, 1.06, 0.74, { mirror: look === "new" });
  if (look === "old") {
    const pts = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, k = 1 + 0.12 * Math.sin(a * 3 + 1.3) + 0.07 * Math.sin(a * 7 + 2.6); return new THREE.Vector2(Math.cos(a) * 1.06 * k, Math.sin(a) * 0.74 * k); });
    const pg = new THREE.ShapeGeometry(new THREE.Shape(pts)); pg.rotateX(-Math.PI / 2); pg.translate(PUDDLE[0], 0.01, PUDDLE[2]);
    const pm = new THREE.Mesh(pg, M("puddleOld")); pm.receiveShadow = true; root.add(pm);
  }
  stoneWall(Bk, root, M, [{ a: [-6, Y.z1], b: [Y.x1, Y.z1] }, { a: [Y.x1, Y.z0], b: [Y.x1, Y.z1], gap: [Y.gate[0] - Y.z0, Y.gate[1] - Y.z0] }, { a: [Y.x0 - 0.2, Y.z0], b: [Y.x1, Y.z0] }]);
  for (const gz of [Y.gate[0] - 0.25, Y.gate[1] + 0.25]) { add("quoin", bbox([Y.x1, 0.75, gz], [0.56, 1.5, 0.5], 0.03, { tint: J(0.9, 1.0) })); add("sill", bbox([Y.x1, 1.55, gz], [0.66, 0.1, 0.6], 0.025)); }
  {
    const gw = Y.gate[1] - Y.gate[0], m = new THREE.Matrix4().makeRotationY(0.55).setPosition(Y.x1, 0, Y.gate[0]);
    const put = (k: string, g: THREE.BufferGeometry) => { g.applyMatrix4(m); add(k, g); };
    put("gate", bbox([0, 0.7, gw / 2], [0.05, 1.2, gw - 0.04], 0.008, { rot: true })); put("gate", bbox([0.04, 0.7, gw / 2], [0.03, 0.09, Math.hypot(gw, 0.9)], 0.006, { pitch: Math.atan2(0.9, gw) }));
    for (const y of [0.25, 1.15]) put("iron", bbox([0.035, y, gw * 0.42], [0.012, 0.05, gw * 0.8], 0.004));
  }
  {
    // cart wheel leaning on the east wall
    const m = new THREE.Matrix4().makeRotationY(Math.PI / 2).premultiply(new THREE.Matrix4().makeRotationZ(0.18)).setPosition(Y.x1 - 0.42, 0.62, -0.7);
    const put = (k: string, g: THREE.BufferGeometry) => { g.applyMatrix4(m); add(k, g); };
    put("oak", prep(new THREE.TorusGeometry(0.58, 0.05, 10, 48))); put("iron", prep(new THREE.TorusGeometry(0.625, 0.016, 6, 64)));
    put("oak", place(new THREE.CylinderGeometry(0.09, 0.1, 0.22, 16), [0, 0, 0], { pitch: Math.PI / 2 }));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; put("oak", rod([Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0], [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0], 0.018, 8)); }
  }
  {
    // front-wall window seen from outside: stone surround, closed painted shutters
    const fz = R.z1 + R.t, cx = 0.6, y0 = 1.05, y1 = 2.3;
    add("quoin", bbox([cx - 0.62, (y0 + y1) / 2, fz + 0.02], [0.16, y1 - y0 + 0.2, 0.06], 0.012), bbox([cx + 0.62, (y0 + y1) / 2, fz + 0.02], [0.16, y1 - y0 + 0.2, 0.06], 0.012), bbox([cx, y1 + 0.1, fz + 0.025], [1.42, 0.2, 0.07], 0.012));
    add("sill", bbox([cx, y0 - 0.05, fz + 0.06], [1.45, 0.08, 0.16], 0.012));
    add("shutter", bbox([cx - 0.27, (y0 + y1) / 2, fz + 0.03], [0.52, y1 - y0, 0.04], 0.006, { rot: true }), bbox([cx + 0.27, (y0 + y1) / 2, fz + 0.03], [0.52, y1 - y0, 0.04], 0.006, { rot: true, tint: 0.95 }));
    for (const y of [y0 + 0.2, y1 - 0.2]) add("iron", bbox([cx - 0.3, y, fz + 0.055], [0.4, 0.03, 0.008], 0.003), bbox([cx + 0.3, y, fz + 0.055], [0.4, 0.03, 0.008], 0.003));
  }
  // log pile beside the door, barrels by the corner, the tree
  for (let i = 0; i < 14; i++) {
    const row = i < 6 ? 0 : i < 11 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 6 : i - 11, y = 0.11 + row * 0.19, z = k * 0.21 + row * 0.1;
    const g = new THREE.CylinderGeometry(0.1, 0.1, 0.62, 12); g.rotateZ(Math.PI / 2);
    add(i % 3 ? "bark" : "beam", place(g, [R.x1 + R.t + 0.38 + J(-0.03, 0.03), y, z - 0.9], { yaw: J(-0.08, 0.08) }));
  }
  barrel(Bk, [4.1, 0, 1.05], 1, r() * 3); barrel(Bk, [4.72, 0, 1.45], 0.92, r() * 3);
  tree(Bk, TREE);
  // grass where the ground meets the building, the walls and the tree (a soft edge, not a hard line)
  const nearEdge = (x: number, z: number) => {
    const onBld = z > R.z0 - R.t - 0.6 && z < R.z1 + R.t + 0.6 && x < R.x1 + R.t + 0.6;
    const dB = onBld ? Math.min(Math.abs(x - (R.x1 + R.t)), Math.abs(z - (R.z1 + R.t))) : 9;
    const dW = Math.min(Math.abs(z - Y.z1), Math.abs(x - Y.x1), Math.abs(z - Y.z0)) - 0.26, dT = Math.hypot(x - TREE[0], z - TREE[2]) - 0.45;
    if (apron(x, z) > 0.2 || inPuddle(x, z)) return 0;
    return Math.max(0, 1 - Math.min(dB, dW, dT) / 0.5) * 0.85;
  };
  grassTufts(root, M("grass"), { x0: Y.x0, x1: Y.x1, z0: Y.z0, z1: Y.z1 }, nearEdge, { n: 520 });
  farLayer(Bk, root, M, { center: [4, 0] });

  Bk.meshes(M, root, { cast: (k) => k !== "ground" && k !== "hills" && k !== "wet" });
  const pud = root.children.find((c) => c.renderOrder === 0.4) ?? null;
  const fx = look === "new" ? beam() : null;
  if (fx) root.add(fx.shaft, fx.motes);
  return { root, puddle: pud, shaft: fx?.shaft ?? null, motes: fx?.motes ?? null };
};

// the window beam: a faint volume along the sun through the opening (a hint of air, not a searchlight), a few motes
const beam = () => {
  const d = new THREE.Vector3(...SUN).multiplyScalar(-1), len = 3.6;
  const c0 = [[WIN.z0 + 0.06, WIN.y0 + 0.06], [WIN.z1 - 0.06, WIN.y0 + 0.06], [WIN.z1 - 0.06, WIN.y1 - 0.06], [WIN.z0 + 0.06, WIN.y1 - 0.06]].map(([z, y]) => new THREE.Vector3(R.x0 - 0.2, y, z));
  const far = c0.map((p) => p.clone().addScaledVector(d, len)), pos: number[] = [], tt: number[] = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; pos.push(...c0[i].toArray(), ...c0[j].toArray(), ...far[j].toArray(), ...c0[i].toArray(), ...far[j].toArray(), ...far[i].toArray()); tt.push(0, 0, 1, 0, 1, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("t", new THREE.Float32BufferAttribute(tt, 1));
  const shaft = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0.032 }, uCol: { value: new THREE.Color("#fff1d6") } },
    vertexShader: "attribute float t; varying float vT; void main(){ vT = t; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform float uK; uniform vec3 uCol; varying float vT; void main(){ float k = uK * (1.0 - vT) * smoothstep(0.0, 0.08, vT); gl_FragColor = vec4(uCol * k, 1.0); }",
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  }));
  shaft.layers.set(OVERLAY); shaft.renderOrder = 5; shaft.frustumCulled = false;
  const n = 70, mp = new Float32Array(n * 3), rr = rng(99);
  for (let i = 0, tries = 0; i < n && tries < 5000; tries++) {
    const p = new THREE.Vector3(R.x0 - 0.2, WIN.y0 + rr() * (WIN.y1 - WIN.y0), WIN.z0 + rr() * (WIN.z1 - WIN.z0)).addScaledVector(d, rr() * len * 0.8 + 0.2);
    if (p.y < 0.15) continue;
    mp[i * 3] = p.x; mp[i * 3 + 1] = p.y; mp[i * 3 + 2] = p.z; i++;
  }
  const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.Float32BufferAttribute(mp, 3)); mg.setAttribute("base", new THREE.Float32BufferAttribute(mp.slice(), 3));
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d")!; const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ size: 0.006, map: dot, color: new THREE.Color(0.9, 0.85, 0.75), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
  motes.layers.set(OVERLAY); motes.frustumCulled = false;
  return { shaft, motes };
};

/** per frame: drift the motes, ripple the puddle */
export const animateScene = (s: SceneRefs, t: number) => {
  if (s.motes) {
    const p = s.motes.geometry.attributes.position as THREE.BufferAttribute, b = s.motes.geometry.attributes.base as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, b.getX(i) + 0.05 * Math.sin(t * 0.31 + i * 1.7), b.getY(i) + 0.06 * Math.sin(t * 0.23 + i * 2.3), b.getZ(i) + 0.05 * Math.cos(t * 0.27 + i * 0.9));
    p.needsUpdate = true;
  }
  animatePuddle(s.puddle, t);
};
