// VisualBench world: a stone-and-plaster workshop (thick walls, a deep window, timber ceiling, a workbench under the
// window light) that opens through its door onto a cobbled yard (stone boundary walls, a gate, barrels, a cart wheel,
// a tree, a puddle, hills in the haze). One continuous space, so interior and exterior shots share one sun.
// Built once per look from the same geometry; only the materials differ (materials.ts `mat`).
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { Buckets, bbox, place, lathe, rod, curtain, rock, instanced, prep, worldUV, V3 } from "./geo";
import { mat, Look, Spec, Tex, paintedMetal } from "./materials";
import { ROOM as R, WIN, DOOR, BENCH as B, PLANE_AT, YARD as Y, PUDDLE, TREE, SUN } from "./story";
import { rng } from "./noise";
import { NOINK } from "./old/ink";
import { twoTone } from "./old/shade";

const specs = (T: Tex): Record<string, Spec> => {
  const tin = paintedMetal("tin", "#b23b2f", 0.3), iron = paintedMetal("iron", "#3b3a3c", 0.5);
  return {
    flag: { key: "flag", set: T.flag, vcol: true, normal: 1.2 },
    plasterIn: { key: "plasterIn", set: T.plasterIn, normal: 0.9 },
    plasterOut: { key: "plasterOut", set: T.plasterOut, normal: 1.0 },
    sill: { key: "sill", set: T.sill, vcol: true },
    quoin: { key: "quoin", set: T.quoin, vcol: true, normal: 1.3 },
    beam: { key: "beam", set: T.beam, vcol: true, normal: 1.4 },
    boards: { key: "boards", set: T.boards, vcol: true },
    benchTop: { key: "benchTop", set: T.benchTop, clear: 0.25 },
    oak: { key: "oak", set: T.oak, vcol: true },
    vise: { key: "vise", set: T.vise, metal: 1, rough: 1 },
    steel: { key: "steel", set: T.steel, metal: 1, rough: 0.8 },
    iron: { key: "iron", set: iron, metal: 1 },
    tin: { key: "tin", set: tin, metal: 1 },
    copper: { key: "copper", set: T.copper, metal: 1 },
    clay: { key: "clay", set: T.sill, color: "#d98358", vcol: true, rough: 0.9 },
    glass: { key: "glass", color: "#dfeff2", rough: 0.04, metal: 0, opacity: 0.16, envK: 1.6 },
    linen: { key: "linen", set: T.linen, sheen: ["#fff6e6", 0.6], vcol: true },
    curtain: { key: "curtain", set: T.curtain, sheen: ["#fff0d8", 0.5], side: THREE.DoubleSide },
    canvas: { key: "canvas", set: T.canvas, sheen: ["#fff0d0", 0.6], side: THREE.DoubleSide },
    rug: { key: "rug", set: T.rug, sheen: ["#ffd0c0", 0.7], meters: 1.3 },
    dirt: { key: "dirt", set: T.dirt, normal: 1.3, vcol: true },
    wet: { key: "wet", set: T.dirt, color: "#8a7b68", rough: 0.42 },
    cobble: { key: "cobble", set: T.cobble, normal: 1.2, envK: 0.75 },
    wallStone: { key: "wallStone", set: T.quoin, normal: 1.4 },
    mortar: { key: "mortar", set: T.flag, color: "#7d7466" },
    tiles: { key: "tiles", set: T.tiles, normal: 1.3 },
    gate: { key: "gate", set: T.gate, vcol: true, normal: 1.4 },
    shutter: { key: "shutter", set: T.boards, color: "#7fb49a", vcol: true },
    bark: { key: "bark", set: T.bark, normal: 1.6 },
    leaves: { key: "leaves", set: T.leaves, vcol: true, normal: 1.2 },
    clump: { key: "clump", set: T.leaves, normal: 1.2 },
    stave: { key: "stave", set: T.boards, vcol: true, meters: 1.0 },
    hills: { key: "hills", color: "#ffffff", vcol: true, rough: 1, metal: 0 },
    bulb: { key: "bulb", color: "#fff2d8", emissive: "#ffd9a0", emissiveI: 3.2, rough: 0.5, metal: 0 },
    shade: { key: "shade", set: T.enamel, metal: 1, side: THREE.DoubleSide },
  };
};

export type SceneRefs = {
  root: THREE.Group;
  puddle: THREE.Object3D | null;
  shaft: THREE.Mesh | null;
  motes: THREE.Points | null;
  /** place: interior or exterior props only shown where they matter (keeps draw calls down) */
};

const r = rng(7);
const J = (a: number, b: number) => a + (b - a) * r();

export const buildScene = (look: Look, T: Tex): SceneRefs => {
  const S = specs(T), M = (k: string) => mat(look, S[k]), root = new THREE.Group(), Bk = new Buckets();
  const add = (k: string, ...g: THREE.BufferGeometry[]) => Bk.add(k, ...g);

  // ================================================================ interior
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
  // door threshold
  add("sill", bbox([3.17, 0.012, (DOOR.z0 + DOOR.z1) / 2], [0.4, 0.05, DOOR.z1 - DOOR.z0 + 0.1], 0.012, { tint: 0.95 }));

  // walls: inner plaster skin + outer lime-plaster skin, both with real thickness; openings leave real reveals
  const H = R.eave, ti = 0.12;
  const wallX = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, k: string) =>
    add(k, bbox([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], 0.006, { off: [r() * 5, r() * 5] }));
  // left wall (window)
  for (const [z0, z1, y0, y1] of [[R.z0 - R.t, WIN.z0, 0, H], [WIN.z1, R.z1 + R.t, 0, H], [WIN.z0, WIN.z1, 0, WIN.y0], [WIN.z0, WIN.z1, WIN.y1, H]] as number[][]) {
    wallX(R.x0 - ti, R.x0, Math.max(z0, R.z0), Math.min(z1, R.z1), y0, Math.min(y1, R.h), "plasterIn");
    wallX(R.x0 - R.t, R.x0 - ti, z0, z1, y0, y1, "plasterOut");
  }
  // right wall (door)
  for (const [z0, z1, y0, y1] of [[R.z0 - R.t, DOOR.z0, 0, H], [DOOR.z1, R.z1 + R.t, 0, H], [DOOR.z0, DOOR.z1, DOOR.h, H]] as number[][]) {
    wallX(R.x1, R.x1 + ti, Math.max(z0, R.z0), Math.min(z1, R.z1), y0, Math.min(y1, R.h), "plasterIn");
    wallX(R.x1 + ti, R.x1 + R.t, z0, z1, y0, y1, "plasterOut");
  }
  // back and front walls
  wallX(R.x0, R.x1, R.z0 - ti, R.z0, 0, R.h, "plasterIn"); wallX(R.x0 - R.t, R.x1 + R.t, R.z0 - R.t, R.z0 - ti, 0, H, "plasterOut");
  wallX(R.x0, R.x1, R.z1, R.z1 + ti, 0, R.h, "plasterIn"); wallX(R.x0 - R.t, R.x1 + R.t, R.z1 + ti, R.z1 + R.t, 0, H, "plasterOut");
  // gables
  const zc = (R.z0 + R.z1) / 2;
  for (const side of [-1, 1]) {
    const sh = new THREE.Shape([new THREE.Vector2(R.z0 - R.t, H), new THREE.Vector2(R.z1 + R.t, H), new THREE.Vector2(zc, R.ridge)]);
    const g = new THREE.ExtrudeGeometry(sh, { depth: R.t, bevelEnabled: false });
    g.rotateY(-Math.PI / 2); g.translate(side > 0 ? R.x1 + R.t : R.x0, 0, 0);
    add("plasterOut", worldUV(prep(g)));
  }
  // stone plinth and corner quoins outside
  const P = 0.035;
  add("quoin", bbox([0, 0.28, R.z1 + R.t + P / 2], [2 * (R.x1 + R.t) + 2 * P, 0.56, P], 0.01, { tint: 0.92 }), bbox([0, 0.28, R.z0 - R.t - P / 2], [2 * (R.x1 + R.t) + 2 * P, 0.56, P], 0.01, { tint: 0.92 }));
  for (const [z0, z1] of [[R.z0 - R.t - P, DOOR.z0], [DOOR.z1, R.z1 + R.t + P]]) add("quoin", bbox([R.x1 + R.t + P / 2, 0.28, (z0 + z1) / 2], [P, 0.56, z1 - z0], 0.01, { tint: 0.92 }));
  add("quoin", bbox([R.x0 - R.t - P / 2, 0.28, zc], [P, 0.56, R.z1 - R.z0 + 2 * R.t + 2 * P], 0.01, { tint: 0.92 }));
  for (const cx of [R.x0 - R.t, R.x1 + R.t]) for (const cz of [R.z0 - R.t, R.z1 + R.t]) {
    const sx = Math.sign(cx), sz = Math.sign(cz - zc);
    for (let i = 0, y = 0.56; y < H - 0.1; i++) {
      const h = J(0.26, 0.32), lx = i % 2 ? 0.46 : 0.28, lz = i % 2 ? 0.28 : 0.46, t = J(0.86, 1.08);
      add("quoin", bbox([cx - sx * (lx / 2 - P), y + h / 2, cz - sz * (lz / 2 - P)], [lx, h - 0.012, lz], 0.018, { tint: t, off: [r() * 5, r() * 5] }));
      y += h;
    }
  }
  // window: deep reveal, timber frame with mullion and transom, glass, a stone sill inside, an oak lintel
  const wx = R.x0 - 0.2, wzc = (WIN.z0 + WIN.z1) / 2, wyc = (WIN.y0 + WIN.y1) / 2, ww = WIN.z1 - WIN.z0, wh = WIN.y1 - WIN.y0;
  add("oak",
    bbox([wx, wyc, WIN.z0 + 0.035], [0.09, wh, 0.07], 0.008), bbox([wx, wyc, WIN.z1 - 0.035], [0.09, wh, 0.07], 0.008),
    bbox([wx, WIN.y0 + 0.035, wzc], [0.09, 0.07, ww], 0.008), bbox([wx, WIN.y1 - 0.035, wzc], [0.09, 0.07, ww], 0.008),
    bbox([wx, wyc, wzc], [0.07, wh, 0.05], 0.006), bbox([wx, WIN.y0 + wh * 0.68, wzc], [0.07, 0.05, ww], 0.006),
    bbox([R.x0 + 0.04, WIN.y1 + 0.11, wzc], [0.13, 0.2, ww + 0.5], 0.015, { rot: true, tint: 0.9 }));
  add("sill", bbox([R.x0 + 0.06, WIN.y0 - 0.03, wzc], [0.26, 0.06, ww + 0.16], 0.012));
  const glass = new THREE.Mesh(bbox([wx, wyc, wzc], [0.006, wh - 0.1, ww - 0.1], 0), M("glass"));
  glass.castShadow = false; glass.receiveShadow = false; glass.layers.set(NOINK); root.add(glass);
  // curtain rod + two tied-back curtains (real folds; they cast shadows into the beam)
  add("iron", rod([R.x0 + 0.1, WIN.y1 + 0.28, WIN.z0 - 0.35], [R.x0 + 0.1, WIN.y1 + 0.28, WIN.z1 + 0.35], 0.012));
  add("curtain", prep(curtain([R.x0 + 0.13, WIN.y1 + 0.26, WIN.z0 - 0.2], 0.42, 2.1, 6, "z", 0.6, 1)), prep(curtain([R.x0 + 0.13, WIN.y1 + 0.26, WIN.z1 + 0.2], 0.42, 2.1, 6, "z", 0.6, 2.3)));
  // door: oak frame, a planked leaf standing open into the room, iron straps
  const dzc = (DOOR.z0 + DOOR.z1) / 2;
  add("oak", bbox([R.x1 + 0.17, DOOR.h / 2, DOOR.z0 + 0.04], [0.12, DOOR.h, 0.08], 0.01), bbox([R.x1 + 0.17, DOOR.h / 2, DOOR.z1 - 0.04], [0.12, DOOR.h, 0.08], 0.01),
    bbox([R.x1 + 0.12, DOOR.h + 0.09, dzc], [0.22, 0.18, DOOR.z1 - DOOR.z0 + 0.3], 0.012, { rot: true }));
  {
    const lw = DOOR.z1 - DOOR.z0 - 0.08, hingeZ = DOOR.z0 + 0.06;
    const gL = [bbox([0, DOOR.h / 2 - 0.02, lw / 2], [0.05, DOOR.h - 0.05, lw], 0.008, { rot: true })], gI = [0.35, 1.05, 1.75].map((y) => bbox([0.03, y, lw * 0.45], [0.012, 0.05, lw * 0.85], 0.004));
    const m = new THREE.Matrix4().makeRotationY(-1.68).setPosition(R.x1 + 0.03, 0, hingeZ);
    for (const g of gL) { g.applyMatrix4(m); add("gate", g); }
    for (const g of gI) { g.applyMatrix4(m); add("iron", g); }
  }
  // ceiling: boards on joists, a heavy tie beam across the room
  add("boards", bbox([0, R.h + 0.02, zc], [R.x1 - R.x0, 0.04, R.z1 - R.z0], 0, { rot: true }));
  for (const x of [-2.15, -0.85, 0.45, 1.75]) add("beam", bbox([x, R.h - 0.11, zc], [0.18, 0.22, R.z1 - R.z0], 0.02, { tint: J(0.85, 1.05), rot: true }));
  add("beam", bbox([0, R.h - 0.34, -2.75], [R.x1 - R.x0, 0.24, 0.24], 0.025, { tint: 0.92 }));

  // ---- the workbench (hero prop): thick oiled top, legs, stretchers, shelf, a cast-iron vise
  const bx = (B.x0 + B.x1) / 2, bz = (B.z0 + B.z1) / 2, bw = B.x1 - B.x0, bd = B.z1 - B.z0;
  add("benchTop", bbox([bx, B.top - 0.045, bz], [bw, 0.09, bd], 0.014));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add("oak", bbox([bx + sx * (bw / 2 - 0.1), (B.top - 0.09) / 2, bz + sz * (bd / 2 - 0.08)], [0.1, B.top - 0.09, 0.1], 0.012, { tint: J(0.9, 1.05) }));
  add("oak", bbox([bx, 0.2, B.z0 + 0.08], [bw - 0.2, 0.08, 0.06], 0.01), bbox([bx, 0.2, B.z1 - 0.08], [bw - 0.2, 0.08, 0.06], 0.01));
  add("boards", bbox([bx, 0.27, bz], [bw - 0.24, 0.03, bd - 0.2], 0.006, { tint: 0.9 }));
  const vx = B.x1 - 0.22;
  add("vise", bbox([vx, B.top - 0.08, B.z1 + 0.025], [0.32, 0.15, 0.05], 0.012), bbox([vx, B.top - 0.07, B.z1 + 0.14], [0.32, 0.17, 0.07], 0.014));
  add("steel", rod([vx, B.top - 0.09, B.z1 + 0.05], [vx, B.top - 0.09, B.z1 + 0.27], 0.016), rod([vx - 0.18, B.top - 0.09, B.z1 + 0.25], [vx + 0.18, B.top - 0.09, B.z1 + 0.25], 0.011),
    rod([vx - 0.11, B.top - 0.12, B.z1 - 0.1], [vx - 0.11, B.top - 0.12, B.z1 + 0.14], 0.01), rod([vx + 0.11, B.top - 0.12, B.z1 - 0.1], [vx + 0.11, B.top - 0.12, B.z1 + 0.14], 0.01));
  for (const sx of [-0.18, 0.18]) add("steel", bbox([vx + sx, B.top - 0.09, B.z1 + 0.25], [0.03, 0.03, 0.03], 0.012));
  // hand plane (iron body, steel lever cap and blade, oak tote and knob) at an angle on the bench, inside the beam
  {
    const m = new THREE.Matrix4().makeRotationY(0.42).setPosition(PLANE_AT[0], PLANE_AT[1], PLANE_AT[2]);
    const put = (k: string, g: THREE.BufferGeometry) => { g.applyMatrix4(m); add(k, g); };
    put("iron", bbox([0, 0.028, 0], [0.26, 0.05, 0.07], 0.01)); put("iron", bbox([0, 0.058, 0], [0.2, 0.018, 0.055], 0.006));
    put("steel", bbox([0.0, 0.085, 0], [0.09, 0.05, 0.05], 0.012, { roll: -0.75 }));
    put("oak", bbox([-0.085, 0.1, 0], [0.05, 0.09, 0.022], 0.012, { roll: 0.3 }));
    put("oak", place(lathe([[0, 0], [0.018, 0.005], [0.022, 0.03], [0.012, 0.05], [0, 0.052]], 14), [0.09, 0.055, 0]));
    // shavings: thin curls of wood around the plane and on the floor below, in the light
    for (let i = 0; i < 7; i++) {
      const tor = new THREE.TorusGeometry(J(0.018, 0.03), 0.006, 6, 16, J(3.5, 5.2));
      tor.scale(1, 1, 0.28);
      const g = place(tor, [J(-0.25, 0.2), 0.012, J(-0.12, 0.14)], { tint: 1.35, yaw: r() * 6, pitch: J(1.2, 1.9) });
      put("oak", g);
    }
  }
  for (let i = 0; i < 6; i++) {
    const tor = new THREE.TorusGeometry(J(0.02, 0.032), 0.006, 6, 16, J(3.5, 5.2)); tor.scale(1, 1, 0.28);
    add("oak", place(tor, [J(-2.3, -1.3), 0.01, J(-1.05, -0.6)], { tint: 1.35, yaw: r() * 6, pitch: J(1.2, 1.9) }));
  }
  // a try square and two offcuts
  add("steel", bbox([B.x0 + 0.42, B.top + 0.003, B.z1 - 0.18], [0.26, 0.004, 0.035], 0.0015, { yaw: -0.3 }));
  add("oak", bbox([B.x0 + 0.33, B.top + 0.01, B.z1 - 0.12], [0.1, 0.02, 0.028], 0.004, { yaw: -0.3, tint: 0.75 }));
  add("oak", bbox([B.x0 + 0.25, B.top + 0.03, B.z0 + 0.2], [0.3, 0.06, 0.09], 0.008, { yaw: 0.2, tint: 1.15 }), bbox([B.x0 + 0.27, B.top + 0.09, B.z0 + 0.22], [0.22, 0.06, 0.09], 0.008, { yaw: 0.5, tint: 1.05 }));

  // ---- back wall: shelves with a copper kettle, clay jars, glass jars, folded linen; a saw and an apron on pegs
  const wz = R.z0 + 0.15;
  for (const y of [1.42, 1.92]) {
    add("oak", bbox([-1.2, y, wz], [2.2, 0.04, 0.3], 0.008, { tint: 0.95 }));
    for (const x of [-2.1, -0.3]) add("iron", bbox([x, y - 0.1, R.z0 + 0.13], [0.03, 0.18, 0.22], 0.006));
  }
  add("copper", place(lathe([[0, 0], [0.1, 0.005], [0.13, 0.05], [0.125, 0.12], [0.08, 0.17], [0.03, 0.19], [0.035, 0.205], [0, 0.21]], 28, 2), [-1.95, 1.44, wz]));
  add("copper", rod([-1.84, 1.5, wz], [-1.74, 1.6, wz + 0.02], 0.013, 10), place(new THREE.TorusGeometry(0.075, 0.009, 8, 20, Math.PI), [-1.95, 1.62, wz], { yaw: 0.5 }));
  for (const [x, s] of [[-1.35, 1], [-1.05, 0.8]] as [number, number][]) add("clay", place(lathe([[0, 0], [0.08, 0.004], [0.11, 0.08], [0.1, 0.17], [0.06, 0.22], [0.065, 0.25], [0, 0.25]], 24, 2), [x, 1.44, wz], { scale: [s, s, s], tint: J(0.85, 1.05) }));
  const jars = [-1.75, -1.45, -1.15].map((x) => place(lathe([[0, 0], [0.065, 0.002], [0.07, 0.03], [0.07, 0.17], [0.05, 0.2], [0.05, 0.22], [0, 0.22]], 20), [x, 1.94, wz]));
  for (const j of jars) { const m2 = new THREE.Mesh(j, M("glass")); m2.castShadow = false; m2.layers.set(NOINK); root.add(m2); }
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
    for (let i = 0; i < 24; i++) for (const s of [-1, 1]) add("linen", rod([rx - rs / 2 + 0.03 + i * (rs - 0.06) / 23, 0.003, rz + s * rs / 2], [rx - rs / 2 + 0.03 + i * (rs - 0.06) / 23 + J(-0.01, 0.01), 0.003, rz + s * (rs / 2 + 0.05)], 0.004, 4));
  }
  const lampP: V3 = [-1.75, 2.2, -1.6];
  add("iron", rod([lampP[0], R.h, lampP[2]], [lampP[0], lampP[1] + 0.02, lampP[2]], 0.006, 6));
  add("shade", place(lathe([[0.025, 0.02], [0.06, 0.0], [0.2, -0.14], [0.22, -0.17], [0.215, -0.175]], 32), lampP));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10), M("bulb")); bulb.position.set(lampP[0], lampP[1] - 0.09, lampP[2]); bulb.castShadow = false; root.add(bulb);

  // ================================================================ exterior
  // ground: one displaced plane, flat in the yard, rolling away into fields
  {
    const g = new THREE.PlaneGeometry(320, 320, 160, 160); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - 4, z), k = Math.max(0, Math.min(1, (d - 26) / 60));
      const far = Math.max(0, Math.min(1, (d - 14) / 6)); // gentle humps only well outside the yard and the building
      p.setY(i, -0.004 + k * k * (6 * Math.sin(x * 0.035) * Math.cos(z * 0.03) + 4) + 0.08 * far * Math.sin(x * 0.9) * Math.sin(z * 1.1));
    }
    g.computeVertexNormals();
    // yard dirt near the buildings, turning into green field beyond ~24 m (vertex tint over the same texture)
    const gp = prep(g), pc = gp.attributes.color as THREE.BufferAttribute, pp = gp.attributes.position;
    for (let i = 0; i < pc.count; i++) { const k = Math.max(0, Math.min(1, (Math.hypot(pp.getX(i) - 4, pp.getZ(i)) - 22) / 14)); pc.setXYZ(i, 1 - 0.42 * k, 1 + 0.08 * k, 1 - 0.55 * k); }
    add("dirt", worldUV(gp));
  }
  // roof: two tiled slabs with overhangs, fascia and barge boards, a ridge, rafter tails under the eaves
  {
    const dz = R.z1 + R.t - zc, dy = R.ridge - H, ang = Math.atan2(dy, dz), over = 0.45, L = Math.hypot(dz, dy) + over, wx2 = 2 * (R.x1 + R.t) + 0.7;
    for (const s of [1, -1]) {
      const cz = zc + s * (L / 2) * Math.cos(ang), cy = R.ridge - (L / 2) * Math.sin(ang) + 0.07 * Math.cos(ang);
      add("tiles", bbox([0, cy, cz], [wx2, 0.12, L], 0.02, { pitch: s * ang }));
      const ez = zc + s * L * Math.cos(ang), ey = R.ridge - L * Math.sin(ang);
      add("oak", bbox([0, ey - 0.02, ez], [wx2, 0.2, 0.05], 0.008, { tint: 0.8, pitch: s * ang }));
      for (let x = -R.x1 - 0.1; x <= R.x1 + 0.1; x += 0.6) add("beam", bbox([x, ey + 0.02, zc + s * (L - 0.25) * Math.cos(ang)], [0.08, 0.1, 0.55], 0.01, { pitch: s * ang }));
      for (const sx of [-1, 1]) add("oak", bbox([sx * (wx2 / 2 - 0.02), cy - 0.08, cz], [0.05, 0.22, L], 0.008, { tint: 0.8, pitch: s * ang }));
    }
    add("tiles", place(new THREE.CylinderGeometry(0.13, 0.13, wx2 + 0.05, 16, 1, false, 0, Math.PI), [0, R.ridge + 0.1, zc], { roll: Math.PI / 2, metric: true }));
  }
  // front-wall window seen from outside: stone surround, closed painted shutters
  {
    const fz = R.z1 + R.t, cx = 0.6, y0 = 1.05, y1 = 2.3;
    add("quoin", bbox([cx - 0.62, (y0 + y1) / 2, fz + 0.02], [0.16, y1 - y0 + 0.2, 0.06], 0.012), bbox([cx + 0.62, (y0 + y1) / 2, fz + 0.02], [0.16, y1 - y0 + 0.2, 0.06], 0.012),
      bbox([cx, y1 + 0.1, fz + 0.025], [1.42, 0.2, 0.07], 0.012));
    add("sill", bbox([cx, y0 - 0.05, fz + 0.06], [1.45, 0.08, 0.16], 0.012));
    add("shutter", bbox([cx - 0.27, (y0 + y1) / 2, fz + 0.03], [0.52, y1 - y0, 0.04], 0.006, { rot: true }), bbox([cx + 0.27, (y0 + y1) / 2, fz + 0.03], [0.52, y1 - y0, 0.04], 0.006, { rot: true, tint: 0.95 }));
    for (const y of [y0 + 0.2, y1 - 0.2]) add("iron", bbox([cx - 0.3, y, fz + 0.055], [0.4, 0.03, 0.008], 0.003), bbox([cx + 0.3, y, fz + 0.055], [0.4, 0.03, 0.008], 0.003));
  }
  // a log pile against the gable, beside the door
  for (let i = 0; i < 14; i++) {
    const row = i < 6 ? 0 : i < 11 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 6 : i - 11, y = 0.11 + row * 0.19, z = 0.0 + k * 0.21 + row * 0.1;
    const g = new THREE.CylinderGeometry(0.1, 0.1, 0.62, 12); g.rotateZ(Math.PI / 2);
    add(i % 3 ? "bark" : "beam", place(g, [R.x1 + R.t + 0.38 + J(-0.03, 0.03), y, z - 0.9], { yaw: J(-0.08, 0.08) }));
  }
  // barrels: staves (vertical boards), iron hoops, a lid
  for (const [x, z, s] of [[4.1, 1.05, 1], [4.72, 1.45, 0.92]] as [number, number, number][]) {
    const prof: [number, number][] = [[0, 0], [0.27, 0], [0.3, 0.12], [0.325, 0.42], [0.3, 0.72], [0.27, 0.84], [0, 0.84]];
    const g = lathe(prof, 28, 1.7); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, u); }
    add("stave", place(g, [x, 0, z], { scale: [s, s, s], tint: J(0.85, 1.0), yaw: r() * 3 }));
    for (const [y, rr] of [[0.1, 0.285], [0.42, 0.327], [0.74, 0.29]]) add("iron", place(new THREE.TorusGeometry(rr, 0.012, 6, 32), [x, y * s, z], { pitch: Math.PI / 2, scale: [s, s, s] }));
  }
  // stone boundary walls: two faces of irregular stones in courses around a mortar core, flat coping slabs on top
  {
    const geos = [rock(1, 1, 0.14), rock(2, 1, 0.16), rock(3, 1, 0.12)];
    type Seg = { a: [number, number]; b: [number, number]; gap?: [number, number] };
    const segs: Seg[] = [{ a: [-6, Y.z1], b: [Y.x1, Y.z1] }, { a: [Y.x1, Y.z0], b: [Y.x1, Y.z1], gap: Y.gate }, { a: [Y.x0 - 0.2, Y.z0], b: [Y.x1, Y.z0] }];
    const pieces: { p: V3; yaw: number; s: V3; t: number }[] = [];
    const h = 1.12, th = 0.52;
    for (const sg of segs) {
      const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, yaw = Math.atan2(-uz, ux);
      const along = (s: number) => [sg.a[0] + ux * s, sg.a[1] + uz * s];
      const inGap = (s: number, w: number) => { if (!sg.gap) return false; const c = sg.a[1] + uz * s; return c + w / 2 > sg.gap[0] - 0.25 && c - w / 2 < sg.gap[1] + 0.25; };
      // core, split around a gap
      const parts: [number, number][] = sg.gap ? [[0, sg.gap[0] - 0.25 - sg.a[1]], [sg.gap[1] + 0.25 - sg.a[1], L]] : [[0, L]];
      for (const [s0, s1] of parts) { const [cx, cz] = along((s0 + s1) / 2); add("mortar", bbox([cx, h / 2 - 0.02, cz], [s1 - s0, h - 0.04, th - 0.14], 0, { yaw })); }
      for (let c = 0, y = 0.0; c < 6; c++) {
        const ch = J(0.16, 0.2);
        for (const side of [-1, 1]) for (let s = c % 2 ? 0.15 : 0; s < L;) {
          const w = J(0.26, 0.44);
          if (!inGap(s + w / 2, w)) { const [cx, cz] = along(s + w / 2); pieces.push({ p: [cx + nx * side * (th / 2 - 0.07), y + ch / 2, cz + nz * side * (th / 2 - 0.07)], yaw: yaw + J(-0.06, 0.06), s: [w * 1.02, ch * 1.08, 0.2], t: J(0.8, 1.12) }); }
          s += w;
        }
        y += ch;
      }
      for (let s = 0; s < L;) {
        const w = J(0.45, 0.7);
        if (!inGap(s + w / 2, w)) { const [cx, cz] = along(s + w / 2); add("sill", bbox([cx, h + 0.04, cz], [w - 0.02, 0.08, th + 0.08], 0.02, { yaw: yaw + J(-0.02, 0.02), tint: J(0.85, 1.05) })); }
        s += w;
      }
    }
    geos.forEach((g, gi) => {
      const list = pieces.filter((_, i) => i % 3 === gi);
      root.add(instanced(g, M("wallStone"), list.length, (i, o, c) => { const q = list[i]; o.position.set(...q.p); o.rotation.set(J(-0.05, 0.05), q.yaw, J(-0.05, 0.05)); o.scale.set(...q.s); c.setRGB(q.t, q.t * 0.98, q.t * 0.94); return true; }));
    });
    // gate posts, caps and a weathered planked gate standing ajar, Z-braced with iron straps
    for (const gz of [Y.gate[0] - 0.25, Y.gate[1] + 0.25]) { add("quoin", bbox([Y.x1, 0.75, gz], [0.56, 1.5, 0.5], 0.03, { tint: J(0.9, 1.0) })); add("sill", bbox([Y.x1, 1.55, gz], [0.66, 0.1, 0.6], 0.025)); }
    const gw = Y.gate[1] - Y.gate[0], m = new THREE.Matrix4().makeRotationY(0.55).setPosition(Y.x1, 0, Y.gate[0]);
    const gate = [bbox([0, 0.7, gw / 2], [0.05, 1.2, gw - 0.04], 0.008, { rot: true })], brace = [bbox([0.04, 0.7, gw / 2], [0.03, 0.09, Math.hypot(gw, 0.9)], 0.006, { pitch: Math.atan2(0.9, gw) })];
    for (const g of gate) { g.applyMatrix4(m); add("gate", g); }
    for (const g of brace) { g.applyMatrix4(m); add("gate", g); }
    for (const y of [0.25, 1.15]) { const g = bbox([0.035, y, gw * 0.42], [0.012, 0.05, gw * 0.8], 0.004); g.applyMatrix4(m); add("iron", g); }
  }
  // cart wheel leaning on the east wall: felloes, spokes, hub, iron tyre
  {
    const m = new THREE.Matrix4().makeRotationY(Math.PI / 2).premultiply(new THREE.Matrix4().makeRotationZ(0.18)).setPosition(Y.x1 - 0.42, 0.62, -0.7);
    const put = (k: string, g: THREE.BufferGeometry) => { g.applyMatrix4(m); add(k, g); };
    put("oak", prep(new THREE.TorusGeometry(0.58, 0.05, 10, 48))); put("iron", prep(new THREE.TorusGeometry(0.625, 0.016, 6, 64)));
    put("oak", place(new THREE.CylinderGeometry(0.09, 0.1, 0.22, 16), [0, 0, 0], { pitch: Math.PI / 2 }));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; put("oak", rod([Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0], [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0], 0.018, 8)); }
  }
  // the tree: a lathe trunk with displaced bark ridges and a flared base, three limbs, clumped foliage masses
  {
    const prof: [number, number][] = []; for (let i = 0; i <= 24; i++) { const y = (i / 24) * 3.6; prof.push([0.3 - 0.1 * (y / 3.6) + 0.22 * Math.exp(-y * 3.5), y]); }
    const g = lathe(prof, 40, 1.6), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
      const ridge = 0.035 * Math.abs(Math.sin(a * 9 + Math.sin(y * 1.3) * 1.5)) + 0.02 * Math.sin(a * 23 + y * 3) + 0.05 * Math.exp(-y * 3) * Math.abs(Math.sin(a * 4));
      const k = (rr + ridge) / Math.max(rr, 1e-4); p.setXYZ(i, x * k, y, z * k);
    }
    g.computeVertexNormals();
    add("bark", place(g, TREE));
    const limb = (a: V3, b: V3, rr: number) => add("bark", rod([TREE[0] + a[0], a[1], TREE[2] + a[2]], [TREE[0] + b[0], b[1], TREE[2] + b[2]], rr, 10));
    limb([0, 3.2, 0], [-1.2, 4.6, 0.4], 0.11); limb([0, 3.0, 0], [1.0, 4.4, -0.6], 0.1); limb([0, 3.4, 0], [0.2, 5.0, 0.9], 0.09);
    for (const [x, y, z, s] of [[-1.3, 4.9, 0.4, 1.5], [1.1, 4.7, -0.7, 1.4], [0.2, 5.5, 0.9, 1.6], [0, 5.9, -0.2, 1.4], [-0.6, 4.4, -0.9, 1.0], [0.9, 4.3, 1.0, 1.0]]) {
      const fg = new THREE.IcosahedronGeometry(1, 4), fp = fg.attributes.position;
      for (let i = 0; i < fp.count; i++) { const vx = fp.getX(i), vy = fp.getY(i), vz = fp.getZ(i); const k = 1 + 0.16 * Math.sin(vx * 5 + s) * Math.sin(vy * 6) * Math.sin(vz * 5.5) + 0.1 * Math.sin(vx * 13 + vz * 11); fp.setXYZ(i, vx * k, vy * k * 0.78, vz * k); }
      fg.computeVertexNormals();
      add("leaves", place(fg, [TREE[0] + x, y, TREE[2] + z], { scale: [s, s, s], tint: [J(0.85, 1.05), J(0.9, 1.05), J(0.8, 0.95)], metric: true }));
    }
  }
  // cobbled yard: thousands of instanced, individually rotated stones; worn gaps show the dirt; none in the puddle
  {
    const geos = [rock(11, 2, 0.24), rock(12, 2, 0.2), rock(13, 2, 0.28), rock(14, 2, 0.22)], pts: { p: V3; yaw: number; s: V3; t: number }[] = [];
    const sp = 0.175;
    for (let z = Y.z0 + 0.4; z < Y.z1 - 0.35; z += sp) for (let x = Y.x0 + 0.15; x < Y.x1 - 0.35; x += sp) {
      const px = x + J(-0.045, 0.045) + ((Math.round(z / sp) % 2) * sp) / 2, pz = z + J(-0.04, 0.04);
      const pd = Math.hypot((px - PUDDLE[0]) / 1.2, (pz - PUDDLE[2]) / 0.85);
      if (pd < 1.0) continue;
      const worn = Math.sin(px * 0.9) * Math.cos(pz * 1.3) + Math.sin(px * 2.7 + pz * 1.9) * 0.6;
      if (worn > 1.05 && r() < 0.7) continue;
      const big = J(0.11, 0.2); pts.push({ p: [px, 0.006 + J(-0.008, 0.004), pz], yaw: r() * Math.PI, s: [big, J(0.045, 0.06), big * J(0.7, 0.95)], t: J(0.7, 1.08) });
    }
    geos.forEach((g, gi) => {
      const list = pts.filter((_, i) => i % 4 === gi);
      root.add(instanced(g, M("cobble"), list.length, (i, o, c) => { const q = list[i]; o.position.set(...q.p); o.rotation.set(J(-0.08, 0.08), q.yaw, J(-0.08, 0.08)); o.scale.set(...q.s); c.setRGB(q.t, q.t * J(0.95, 0.99), q.t * J(0.86, 0.94)); return true; }));
    });
  }
  // puddle: damp ring of darker smoother earth, and a real reflecting water surface (new look) / flat paint (old look)
  let puddle: THREE.Object3D | null = null;
  {
    const blob = (rx: number, rz: number, seed: number, n = 48) => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + 0.12 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 7 + seed * 2); pts.push(new THREE.Vector2(Math.cos(a) * rx * k, Math.sin(a) * rz * k)); }
      return new THREE.ShapeGeometry(new THREE.Shape(pts), 2); // in XY; flat versions are rotated below
    };
    const flat = (g: THREE.BufferGeometry) => { g.rotateX(-Math.PI / 2); return g; };
    add("wet", worldUV(place(flat(blob(1.32, 0.98, 1)), [PUDDLE[0], 0.002, PUDDLE[2]])));
    const wg = blob(1.06, 0.74, 1.3);
    if (look === "new") {
      const refl = new Reflector(wg, { textureWidth: 540, textureHeight: 960, clipBias: 0.003, shader: PUDDLE_SHADER });
      refl.rotation.x = -Math.PI / 2; refl.position.set(PUDDLE[0], 0.01, PUDDLE[2]);
      // the reflection render must not re-render the shadow maps; it sees cards (layer NOINK) too
      refl.camera.layers.enable(NOINK);
      const before = refl.onBeforeRender.bind(refl);
      refl.onBeforeRender = (rd: THREE.WebGLRenderer, sc: THREE.Scene, cm: THREE.Camera, ...rest: unknown[]) => {
        const a = rd.shadowMap.autoUpdate; rd.shadowMap.autoUpdate = false;
        (before as (...x: unknown[]) => void)(rd, sc, cm, ...rest);
        rd.shadowMap.autoUpdate = a;
      };
      (refl.material as THREE.ShaderMaterial).uniforms.uC.value.set(PUDDLE[0], PUDDLE[2]);
      refl.layers.set(NOINK); refl.renderOrder = 0.4;
      root.add(refl); puddle = refl;
    } else {
      const m2 = new THREE.Mesh(flat(wg), twoToneFlat("#6f86a0")); m2.position.set(PUDDLE[0], 0.008, PUDDLE[2]); m2.receiveShadow = true; root.add(m2); puddle = m2;
    }
  }
  // far layer: a ring of hills, a hamlet, tree clumps (haze carries them)
  {
    const hills: [number, number, number, number, number][] = [[-150, -120, 120, 26, 70], [-40, -190, 150, 34, 80], [110, -170, 130, 28, 70], [190, -20, 110, 22, 90], [140, 140, 140, 30, 80], [-60, 170, 160, 26, 70], [-190, 40, 120, 24, 90]];
    for (const [x, z, sx, sy, sz] of hills) {
      const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = 1 + 0.05 * Math.sin(p.getX(i) * 7 + x) * Math.sin(p.getZ(i) * 6); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
      g.computeVertexNormals();
      add("hills", place(g, [x, -sy * 0.45, z], { scale: [sx, sy, sz], tint: [J(0.42, 0.5), J(0.52, 0.6), J(0.3, 0.36)] }));
    }
    for (const [x, z, yaw] of [[-48, -62, 0.3], [-36, -70, 1.2], [-58, -50, 0.8], [52, -74, 0.2], [64, -66, 1.0], [40, -86, 0.5]]) {
      add("plasterOut", bbox([x, 2.2, z], [7, 4.4, 5], 0.02, { yaw }));
      const roof = new THREE.CylinderGeometry(0.01, 4.3, 2.6, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.15, 1, 0.85);
      add("tiles", place(roof, [x, 5.7, z], { yaw, metric: true }));
    }
    const clump = rock(21, 2, 0.3);
    const cl: [number, number, number][] = [];
    for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = J(38, 75); cl.push([4 + Math.cos(a) * d, J(4, 7), Math.sin(a) * d]); }
    root.add(instanced(clump, M("clump"), cl.length, (i, o, c) => { o.position.set(cl[i][0], cl[i][1] * 0.6, cl[i][2]); o.scale.set(cl[i][1] * 1.3, cl[i][1], cl[i][1] * 1.3); c.setRGB(J(0.7, 0.9), J(0.8, 0.95), J(0.65, 0.8)); return true; }));
  }

  Bk.meshes(M, root, { cast: (k) => k !== "dirt" && k !== "hills" && k !== "wet" });
  // the ground only receives; big hills don't need to cast
  const { shaft, motes } = look === "new" ? beam() : { shaft: null, motes: null };
  if (shaft) root.add(shaft);
  if (motes) root.add(motes);
  return { root, puddle, shaft, motes };
};

// old look: the puddle as a flat painted two-tone surface (what a short would build today)
const twoToneFlat = (c: string) => twoTone(new THREE.MeshLambertMaterial({ color: c }));

// puddle water: the mirrored scene (Reflector), rippled, Fresnel-mixed over muddy water, fading out at the edge
const PUDDLE_SHADER = {
  name: "PuddleShader",
  uniforms: { color: { value: new THREE.Color(1, 1, 1) }, tDiffuse: { value: null }, textureMatrix: { value: new THREE.Matrix4() }, uT: { value: 0 }, uC: { value: new THREE.Vector2() }, uMud: { value: new THREE.Color("#3b3328") } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() { vUv = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color; uniform sampler2D tDiffuse; uniform float uT; uniform vec2 uC; uniform vec3 uMud; varying vec4 vUv; varying vec3 vW;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec2 q = vW.xz * 9.0;
      vec2 rip = vec2(sin(q.x + uT * 1.7) * cos(q.y * 0.8 - uT), cos(q.x * 0.7 - uT * 1.3) * sin(q.y + uT * 1.1)) * 0.0035;
      vec4 c = texture2DProj(tDiffuse, vec4(vUv.xy + rip * vUv.w, vUv.zw));
      vec3 v = normalize(cameraPosition - vW);
      float fr = mix(0.28, 0.92, pow(1.0 - clamp(v.y, 0.0, 1.0), 3.0));
      float d = length((vW.xz - uC) / vec2(1.06, 0.74));
      float edge = 1.0 - smoothstep(0.8, 1.02, d);
      vec3 col = mix(uMud * 0.35, c.rgb, fr * edge) + uMud * 0.12 * (1.0 - edge);
      gl_FragColor = vec4(col, 1.0);
    }`,
};

// the window beam: a soft volume along the sun through the window opening, and dust motes drifting inside it
const beam = () => {
  const L = new THREE.Vector3(...SUN), d = L.clone().multiplyScalar(-1), len = 3.6;
  const c0 = [[WIN.z0 + 0.06, WIN.y0 + 0.06], [WIN.z1 - 0.06, WIN.y0 + 0.06], [WIN.z1 - 0.06, WIN.y1 - 0.06], [WIN.z0 + 0.06, WIN.y1 - 0.06]].map(([z, y]) => new THREE.Vector3(R.x0 - 0.2, y, z));
  const pos: number[] = [], tt: number[] = [];
  const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, e: THREE.Vector3, ta: number, tb: number) => {
    pos.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...e.toArray()); tt.push(ta, ta, tb, ta, tb, tb);
  };
  const far = c0.map((p) => p.clone().addScaledVector(d, len));
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(c0[i], c0[j], far[j], far[i], 0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("t", new THREE.Float32BufferAttribute(tt, 1));
  const shaft = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0.07 }, uCol: { value: new THREE.Color("#fff1d6") } },
    vertexShader: "attribute float t; varying float vT; varying vec3 vN; varying vec3 vV; void main(){ vT = t; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }",
    fragmentShader: "uniform float uK; uniform vec3 uCol; varying float vT; void main(){ float k = uK * (1.0 - vT) * smoothstep(0.0, 0.08, vT); gl_FragColor = vec4(uCol * k, 1.0); }",
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  }));
  g.computeVertexNormals();
  shaft.layers.set(NOINK); shaft.renderOrder = 5; shaft.frustumCulled = false;
  // motes: deterministic positions inside the beam; update(t) drifts them slowly (no randomness per frame)
  const n = 90, mp = new Float32Array(n * 3), rr = rng(99);
  for (let i = 0, tries = 0; i < n && tries < 5000; tries++) {
    const s = rr() * len * 0.8 + 0.2, z = WIN.z0 + rr() * (WIN.z1 - WIN.z0), y = WIN.y0 + rr() * (WIN.y1 - WIN.y0);
    const p = new THREE.Vector3(R.x0 - 0.2, y, z).addScaledVector(d, s);
    if (p.y < 0.15) continue; // only inside the beam, above the floor
    mp[i * 3] = p.x; mp[i * 3 + 1] = p.y; mp[i * 3 + 2] = p.z; i++;
  }
  const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.Float32BufferAttribute(mp, 3)); mg.setAttribute("base", new THREE.Float32BufferAttribute(mp.slice(), 3));
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d")!; const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); return t; })();
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ size: 0.007, map: dot, color: new THREE.Color(1.3, 1.2, 1.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
  motes.layers.set(NOINK); motes.frustumCulled = false;
  return { shaft, motes };
};

/** per frame: drift the motes, ripple the puddle */
export const animateScene = (s: SceneRefs, t: number) => {
  if (s.motes) {
    const p = s.motes.geometry.attributes.position as THREE.BufferAttribute, b = s.motes.geometry.attributes.base as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, b.getX(i) + 0.05 * Math.sin(t * 0.31 + i * 1.7), b.getY(i) + 0.06 * Math.sin(t * 0.23 + i * 2.3), b.getZ(i) + 0.05 * Math.cos(t * 0.27 + i * 0.9));
    p.needsUpdate = true;
  }
  if (s.puddle && (s.puddle as THREE.Mesh).material && ((s.puddle as THREE.Mesh).material as THREE.ShaderMaterial).uniforms?.uT) ((s.puddle as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uT.value = t;
};
