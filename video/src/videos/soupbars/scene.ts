// SOUPBARS world from the shared builders: the tower cell (stone walls, flagstone floor, a timber ceiling, the barred
// window in the x0 wall, the grille door in the x1 wall), the jailer's corridor, the keep seen from outside (the cell 14 m
// up, the town and hills below), and a pier by the sea for the explainer. Returns the root and the moving parts.
import * as THREE from "three";
import { Buckets, bbox, lathe, place, rod, worldUV } from "../../shared/build/geo";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { roomShell, farLayer, RoomSpec, stoneTint } from "../../shared/build/env";
import { rng } from "../../shared/render/noise";
import { OVERLAY } from "../../shared/render/layers";
import { Tex, specs, matFor, rustMat, stainMat, runsMat, jarGlass, valleyMat, signMat, Rust } from "./mats";
import { Kit, valley, valleyY, town } from "./town";
import { paintNotice, paintTally, paintLabel, paintBolt } from "./props2d";
import { CELL as C, WIN, DOOR, COR, BAR_X, BAR_Y0, BAR_Y1, BAR_Z, GRILLE_X, DROP, bch, ROPE_TOP, ROPE_BOT, V3 } from "./story";

export const CELL_SPEC: RoomSpec = {
  x0: C.x0, x1: C.x1, z0: C.z0, z1: C.z1, h: C.h, t: C.t, ti: 0.14, eave: C.eave, plinth: 0, quoins: false, continuous: true,
  keys: { inner: "wallIn", outer: "tower", quoin: "quoin" },
  openings: [{ wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1 }, { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h }],
};
export const BOWL_AT: V3 = [-0.9, 0, -1.22];

export type Dyn = {
  bars: THREE.Mesh[]; rustA: Rust; rustB: Rust; newBars: THREE.Mesh[];
  stains: THREE.MeshStandardMaterial[]; pool: THREE.Mesh;
  grille: THREE.Group; drops: THREE.InstancedMesh; flakes: THREE.InstancedMesh; rope: THREE.Group; rain: THREE.InstancedMesh; bolt: THREE.Mesh;
  snow: THREE.Group; bowlFloor: THREE.Group; saltJar: THREE.Group; nailWater: Rust; nailSalt: Rust; waterSalt: THREE.MeshBasicMaterial;
  tally: { draw: (n: number) => void }; mats: { village: THREE.MeshStandardMaterial; clump: THREE.MeshStandardMaterial; hills: THREE.MeshStandardMaterial; ground: THREE.MeshStandardMaterial; grassy: THREE.MeshStandardMaterial };
  lamp: THREE.PointLight; outside: THREE.Group; lantern: THREE.PointLight; candle: THREE.PointLight; glows: THREE.Group; shelfJars: THREE.Group;
};

/** spilt soup: an irregular unit blob (world.ts scales it) lying flush on the stone, 2.5 mm deep with a rounded edge */
const puddleGeo = () => {
  const N = 56, rings: [number, number][] = [[0.55, 0.0025], [0.86, 0.0023], [0.96, 0.0014], [1, 0]], pos = [0, 0.0025, 0], idx: number[] = [];
  const edge = (a: number) => 1 + 0.13 * Math.sin(a * 3 + 0.7) + 0.09 * Math.sin(a * 5 + 2.1) + 0.05 * Math.sin(a * 9 + 0.4);
  for (const [k, y] of rings) for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, e = k * (1 + (edge(a) - 1) * k); const q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72; pos.push(q(Math.cos(a)) * e, y, q(Math.sin(a)) * e); } // blunt ends: scaled long, a round blob tapers to spikes
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(0, 1 + j, 1 + i); for (let q = 0; q < rings.length - 1; q++) { const a = 1 + q * N; idx.push(a + i, a + j, a + N + i, a + j, a + N + j, a + N + i); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};

export const buildScene = (tex: Tex, kit: Kit = new Map()) => {
  const M = matFor(specs(tex)), root = new THREE.Group(), Bk = new Buckets(), r = rng(23), J = (a: number, b: number) => a + (b - a) * r();
  const r9 = rng(905), J9 = (a: number, b: number) => a + (b - a) * r9(); // draft 9's additions: their own sequence, so nothing else in the world moves
  // ================= the cell =================
  roomShell(Bk, CELL_SPEC);
  // flagstone floor (each slab its own tone and offset), joint shadow from the gaps
  // flagstones laid in courses of two depths, each stone its own length, tone, offset and a hair of tilt (draft 6 was a
  // regular 0.6 m grid that read as tiles)
  for (let z = C.z0, row = 0; z < C.z1 - 0.01; row++) {
    const d = Math.min(row % 2 ? 0.42 : 0.6, C.z1 - z);
    for (let x = C.x0; x < C.x1 - 0.01;) {
      const w = Math.min([0.36, 0.48, 0.6, 0.72][Math.floor(r() * 4)], C.x1 - x);
      Bk.add("flag", bbox([x + w / 2, -0.03 + J(0, 0.008), z + d / 2], [w - 0.016, 0.06, d - 0.016], 0.014, { tint: J(0.76, 1.1), off: [r() * 9, r() * 9], pitch: J(-0.006, 0.006), roll: J(-0.006, 0.006) }));
      x += w;
    }
    z += d;
  }
  Bk.add("flag", bbox([(C.x0 + C.x1) / 2, -0.07, (C.z0 + C.z1) / 2], [C.x1 - C.x0, 0.04, C.z1 - C.z0], 0, { tint: 0.4 }));
  // timber ceiling on joists
  const zc = (C.z0 + C.z1) / 2;
  Bk.add("plank", bbox([(C.x0 + C.x1) / 2, C.h + 0.02, zc], [C.x1 - C.x0, 0.04, C.z1 - C.z0], 0, { rot: true, tint: 0.75 }));
  for (const x of [-1.4, -0.3, 0.8]) Bk.add("beam", bbox([x, C.h - 0.11, zc], [0.18, 0.22, C.z1 - C.z0], 0.02, { tint: J(0.7, 0.85), rot: true }));
  // the window: a deep stone sill through the wall, a lintel, the bars set into both
  Bk.add("sill", bbox([C.x0 - C.t / 2 + 0.02, WIN.y0 + 0.012, (WIN.z0 + WIN.z1) / 2], [C.t + 0.12, 0.05, WIN.z1 - WIN.z0 + 0.06], 0.01));
  Bk.add("sill", bbox([C.x0 - C.t - 0.06, WIN.y0 - 0.04, (WIN.z0 + WIN.z1) / 2], [0.16, 0.08, WIN.z1 - WIN.z0 + 0.2], 0.012));
  // (1 cm below the wall over it: at the same height the two showed through each other)
  Bk.add("quoin", bbox([C.x0 - C.t / 2, WIN.y1 + 0.05, (WIN.z0 + WIN.z1) / 2], [C.t + 0.02, 0.12, WIN.z1 - WIN.z0 + 0.12], 0.012));
  const len = BAR_Y1 - BAR_Y0, rustA = rustMat(WIN.y0, WIN.y1, len, 0.12), rustB = rustMat(WIN.y0, WIN.y1, len, 0.12), rustNew = rustMat(WIN.y0, WIN.y1, len, 0);
  const barGeo = new THREE.CylinderGeometry(0.017, 0.017, len, 14, 24);
  const bars = BAR_Z.map((z, i) => { const m = new THREE.Mesh(barGeo, i === 1 || i === 3 ? rustB.mat : rustA.mat); m.position.set(BAR_X, (BAR_Y0 + BAR_Y1) / 2, z); m.castShadow = m.receiveShadow = true; root.add(m); return m; });
  const newBars = BAR_Z.map((z) => { const m = new THREE.Mesh(barGeo, rustNew.mat); m.position.set(BAR_X, (BAR_Y0 + BAR_Y1) / 2, z); m.castShadow = m.receiveShadow = true; m.visible = false; root.add(m); return m; });
  // stains: on the sill, down the inner wall under the window, down the outer face
  const stains = [stainMat(3, false), runsMat(5), runsMat(9)];
  const decal = (m: THREE.Material, w: number, h: number, pos: V3, rotX: number, rotY: number) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(...pos); q.rotation.set(rotX, rotY, 0, "YXZ"); q.receiveShadow = true; root.add(q); };
  decal(stains[0], WIN.z1 - WIN.z0, C.t + 0.05, [C.x0 - C.t / 2 + 0.02, WIN.y0 + 0.039, (WIN.z0 + WIN.z1) / 2], -Math.PI / 2, Math.PI / 2);
  decal(stains[1], WIN.z1 - WIN.z0 - 0.1, 0.75, [C.x0 + 0.004, WIN.y0 - 0.38, (WIN.z0 + WIN.z1) / 2], 0, Math.PI / 2);
  decal(stains[2], WIN.z1 - WIN.z0 - 0.05, 1.4, [C.x0 - C.t - 0.004, WIN.y0 - 0.75, (WIN.z0 + WIN.z1) / 2], 0, -Math.PI / 2);
  // the soup pooled round the bar feet
  const pool = new THREE.Mesh(puddleGeo(), M("poolSoup")); pool.scale.set(0.08, 1, 0.42); pool.position.set(BAR_X, WIN.y0 + 0.0395, -1.4); pool.receiveShadow = true; root.add(pool);
  // the notice and the tally marks on the x0 wall
  const notice = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.44), signMat(paintNotice, 512, 640, 0.55)); notice.position.set(C.x0 + 0.012, 1.6, -0.18); notice.rotation.y = Math.PI / 2; root.add(notice);
  const tcv = document.createElement("canvas"); tcv.width = 512; tcv.height = 512;
  const ttex = new THREE.CanvasTexture(tcv); ttex.colorSpace = THREE.SRGBColorSpace;
  const tally = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: ttex, transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  tally.position.set(C.x0 + 0.006, 1.5, -2.5); tally.rotation.y = Math.PI / 2; root.add(tally);
  let tallyN = -1;
  // the cot against the back wall: oak frame, straw mattress, a folded blanket
  const cz = C.z0 + 0.42;
  Bk.add("oak", bbox([-1.05, 0.36, cz], [1.75, 0.08, 0.7], 0.012));
  for (const x of [-1.88, -0.22]) for (const z of [cz - 0.31, cz + 0.31]) Bk.add("oak", bbox([x, 0.2, z], [0.07, 0.4, 0.07], 0.01, { tint: J(0.9, 1.05) }));
  Bk.add("straw", bbox([-1.05, 0.46, cz], [1.68, 0.13, 0.62], 0.05));
  Bk.add("blanket", bbox([-0.55, 0.545, cz], [0.5, 0.05, 0.58], 0.02));
  // the stool and its jug, the bucket in the corner, an iron ring in the back wall
  const sx = -0.25, sz = 0.05;
  Bk.add("oak", bbox([sx, 0.44, sz], [0.36, 0.04, 0.36], 0.008));
  for (const dx of [-0.14, 0.14]) for (const dz of [-0.14, 0.14]) Bk.add("oak", place(new THREE.CylinderGeometry(0.02, 0.025, 0.42, 8), [sx + dx, 0.21, sz + dz], { pitch: dz * 0.4, roll: -dx * 0.4 }));
  Bk.add("jug", place(lathe([[0, 0], [0.06, 0], [0.085, 0.07], [0.08, 0.15], [0.045, 0.2], [0.05, 0.24], [0, 0.24]], 24), [sx, 0.46, sz]));
  Bk.add("bucket", place(lathe([[0, 0], [0.13, 0], [0.155, 0.3], [0.16, 0.3], [0, 0.3]], 24), [1.25, 0, 0.12]));
  Bk.add("iron", place(new THREE.TorusGeometry(0.07, 0.012, 8, 20), [0.85, 1.25, C.z0 + 0.03]), bbox([0.85, 1.33, C.z0 + 0.02], [0.05, 0.05, 0.04], 0.006));
  // the SALT jar on the floor by the cot (once the jailer has handed it over)
  const saltJar = new THREE.Group(); root.add(saltJar);
  { const b = new Buckets(); b.add("jar", place(lathe([[0, 0], [0.11, 0], [0.12, 0.05], [0.12, 0.2], [0.08, 0.25], [0.08, 0.27], [0, 0.27]], 28), [0, 0, 0]));
    b.add("jarBand", place(new THREE.CylinderGeometry(0.122, 0.122, 0.07, 28, 1, true), [0, 0.13, 0]));
    b.add("brass", place(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 20), [0, 0.28, 0]));
    b.meshes(M, saltJar);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.1235, 0.1235, 0.06, 20, 1, true, -0.9, 1.8), signMat(paintLabel("SALT", "#2f63a8"), 256, 128, 0.5)); lab.position.y = 0.13; lab.rotation.y = Math.PI / 2; saltJar.add(lab);
    saltJar.position.set(0.15, 0, C.z0 + 0.5); saltJar.rotation.y = 0.4; }
  // the morning: the full bowl left on the floor under the window
  const bowlFloor = new THREE.Group(); root.add(bowlFloor);
  { const b = new Buckets(); b.add("bowlIn", place(lathe([[0, 0], [0.06, 0], [0.11, 0.03], [0.14, 0.08], [0.146, 0.09]], 28), [0, 0, 0]));
    b.add("broth", place(new THREE.CylinderGeometry(0.136, 0.12, 0.012, 28), [0, 0.07, 0]));
    // bits in the broth so it reads as soup, not an empty bowl (draft 4: the plain surface washed out to peach)
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.03 + (i % 3) * 0.03; b.add(i % 3 ? "carrot" : "herb", place(new THREE.SphereGeometry(0.012, 8, 6), [Math.cos(a) * d, 0.077, Math.sin(a) * d], { scale: [1.3, 0.45, 1] })); }
    b.add("bowlRim", place(new THREE.TorusGeometry(0.143, 0.006, 6, 32), [0, 0.089, 0], { pitch: Math.PI / 2 })); b.meshes(M, bowlFloor); bowlFloor.position.set(...BOWL_AT); }
  // six years told on the wall: a shelf by the window where the emptied SALT jars pile up (world.ts shows one more as
  // the years pass), soot above the lantern, the floor worn darker on the baker's path to the window
  Bk.add("oak", bbox([C.x0 + 0.13, 1.06, -2.55], [0.24, 0.035, 0.7], 0.006));
  for (const z of [-2.82, -2.28]) Bk.add("iron", bbox([C.x0 + 0.03, 1.0, z], [0.05, 0.1, 0.02], 0.004));
  const shelfJars = new THREE.Group(); root.add(shelfJars);
  for (let i = 0; i < 5; i++) { const b = new Buckets(); b.add("jar", place(lathe([[0, 0], [0.06, 0], [0.065, 0.03], [0.065, 0.11], [0.045, 0.14], [0, 0.14]], 18), [0, 0, 0]));
    b.add("jarBand", place(new THREE.CylinderGeometry(0.067, 0.067, 0.035, 18, 1, true), [0, 0.065, 0])); const g = new THREE.Group(); b.meshes(M, g);
    g.position.set(C.x0 + 0.12, 1.078, -2.82 + i * 0.13); g.rotation.y = i * 0.7; g.visible = false; shelfJars.add(g); }
  const soot = stainMat(29); soot.color.set("#2a2420"); soot.opacity = 0.5;
  { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.75), soot); q.position.set(0.55, 2.42, C.z0 + 0.012); q.rotation.z = Math.PI; root.add(q); }
  const worn = new THREE.MeshStandardMaterial({ color: "#3a2e22", transparent: true, opacity: 0.16, roughness: 0.55, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  { const q = new THREE.Mesh(new THREE.CircleGeometry(1, 32), worn); q.rotation.x = -Math.PI / 2; q.rotation.z = 0.5; q.scale.set(0.75, 0.38, 1); q.position.set(-1.35, 0.004, -0.95); root.add(q); }
  // the night cell's practicals: a lantern on the back wall over the cot, a candle on the stool (lit in nightIn shots)
  Bk.add("iron", bbox([0.55, 2.02, C.z0 + 0.1], [0.05, 0.05, 0.18], 0.005), bbox([0.55, 1.86, C.z0 + 0.2], [0.16, 0.24, 0.16], 0.012));
  Bk.add("jarBand", place(new THREE.CylinderGeometry(0.012, 0.014, 0.08, 10), [sx + 0.08, 0.5, sz - 0.06]));
  const glows = new THREE.Group(); root.add(glows);
  { const b = new Buckets(); b.add("lampGlow", place(new THREE.SphereGeometry(0.055, 12, 8), [0.55, 1.86, C.z0 + 0.2]), place(new THREE.SphereGeometry(0.014, 8, 6), [sx + 0.08, 0.56, sz - 0.06], { scale: [1, 1.8, 1] })); b.meshes(M, glows); }
  const lantern = new THREE.PointLight("#ffb05a", 0, 8, 1.6); lantern.position.set(0.55, 1.8, C.z0 + 0.45); root.add(lantern);
  const candle = new THREE.PointLight("#ffa24a", 0, 4, 1.8); candle.position.set(sx + 0.08, 0.68, sz - 0.06); root.add(candle);
  // ================= the grille door (hinged at z0 of the opening, swings into the corridor) =================
  const grille = new THREE.Group(); grille.position.set(GRILLE_X, 0, DOOR.z0 + 0.03); root.add(grille);
  { const b = new Buckets(), W = DOOR.z1 - DOOR.z0 - 0.06, H = DOOR.h - 0.04;
    for (let z = 0.06; z < W - 0.02; z += 0.12) b.add("iron", rod([0, 0.03, z], [0, H, z], 0.014, 10));
    for (const y of [0.1, 1.05, H - 0.05]) b.add("iron", bbox([0, y, W / 2], [0.03, 0.05, W], 0.006));
    b.add("iron", bbox([0, H / 2, 0.02], [0.04, H, 0.04], 0.006), bbox([0, H / 2, W - 0.02], [0.04, H, 0.04], 0.006));
    b.add("iron", bbox([0.035, 1.05, W - 0.06], [0.05, 0.09, 0.07], 0.008));
    b.meshes(M, grille); }
  Bk.add("iron", bbox([GRILLE_X, DOOR.h + 0.02, (DOOR.z0 + DOOR.z1) / 2], [0.08, 0.06, DOOR.z1 - DOOR.z0 + 0.1], 0.008));
  // ================= the corridor (behind the grille) =================
  const cx0 = COR.x0, cx1 = COR.x1, cxm = (cx0 + cx1) / 2;
  for (let x = cx0; x < cx1 - 0.01; x += 0.6) for (let z = COR.z0; z < COR.z1 - 0.01; z += 0.6) {
    const w = Math.min(0.6, cx1 - x) - 0.014, d = Math.min(0.6, COR.z1 - z) - 0.014;
    Bk.add("flag", bbox([x + w / 2 + 0.007, -0.03, z + d / 2 + 0.007], [w, 0.06, d], 0.012, { tint: J(0.78, 1.0), off: [r() * 9, r() * 9] }));
  }
  Bk.add("flag", bbox([cxm, -0.07, zc], [cx1 - cx0, 0.04, COR.z1 - COR.z0], 0, { tint: 0.4 }));
  Bk.add("plank", bbox([cxm, COR.h + 0.02, zc], [cx1 - cx0 + 0.1, 0.04, COR.z1 - COR.z0], 0, { rot: true, tint: 0.7 }));
  for (const z of [-2.3, -0.6]) Bk.add("beam", bbox([cxm, COR.h - 0.1, z], [cx1 - cx0, 0.2, 0.16], 0.02, { tint: 0.75 }));
  // far wall (x1) with a small window, side walls; all stone 0.55 thick, outer faces are the keep
  const WT = 0.4, cw = { z0: -1.9, z1: -1.1, y0: 1.35, y1: 2.15 };
  const wall = (k: string, c: V3, s: V3) => { r(); r(); Bk.add(k, bbox(c, s, 0)); }; // one texture origin for every wall: the courses run on past the openings (the two r() keep the later random sequence)
  wall("tower", [cx1 + WT / 2, C.eave / 2, (COR.z0 - C.t + cw.z0) / 2], [WT, C.eave, cw.z0 - COR.z0 + C.t]);
  wall("tower", [cx1 + WT / 2, C.eave / 2, (cw.z1 + COR.z1 + C.t) / 2], [WT, C.eave, COR.z1 + C.t - cw.z1]);
  wall("tower", [cx1 + WT / 2, cw.y0 / 2, (cw.z0 + cw.z1) / 2], [WT, cw.y0, cw.z1 - cw.z0]);
  wall("tower", [cx1 + WT / 2, (cw.y1 + C.eave) / 2, (cw.z0 + cw.z1) / 2], [WT, C.eave - cw.y1, cw.z1 - cw.z0]);
  wall("tower", [cxm, C.eave / 2, COR.z0 - C.t / 2], [cx1 - cx0, C.eave, C.t]);
  wall("tower", [cxm, C.eave / 2, COR.z1 + C.t / 2], [cx1 - cx0, C.eave, C.t]);
  Bk.add("sill", bbox([cx1 + WT / 2, cw.y0 + 0.02, (cw.z0 + cw.z1) / 2], [WT + 0.1, 0.04, cw.z1 - cw.z0 + 0.06], 0.01));
  for (const z of [-1.7, -1.5, -1.3]) Bk.add("iron", rod([cx1 + 0.2, cw.y0, z], [cx1 + 0.2, cw.y1, z], 0.014, 8));
  // a lantern on the far wall, a crate (KC peeks over it), a table with the jailer's soup pot, keys on a hook
  Bk.add("iron", bbox([cx1 - 0.08, 1.85, -0.35], [0.12, 0.04, 0.04], 0.005), bbox([cx1 - 0.16, 1.7, -0.35], [0.14, 0.24, 0.14], 0.01));
  Bk.add("lampGlow", place(new THREE.SphereGeometry(0.05, 12, 8), [cx1 - 0.16, 1.69, -0.35]));
  const lamp = new THREE.PointLight("#ffb866", 0.0, 4.5, 2); lamp.position.set(cx1 - 0.3, 1.7, -0.35); root.add(lamp);
  Bk.add("crate", bbox([3.75, 0.3, -2.75], [0.62, 0.6, 0.62], 0.02));
  for (const dz of [-0.31, 0.31]) Bk.add("oak", bbox([3.75, 0.3, -2.75 + dz], [0.64, 0.08, 0.02], 0.004));
  Bk.add("oak", bbox([3.95, 0.72, -0.15], [0.7, 0.05, 0.5], 0.01));
  for (const dx of [-0.3, 0.3]) for (const dz of [-0.2, 0.2]) Bk.add("oak", bbox([3.95 + dx, 0.35, -0.15 + dz], [0.05, 0.7, 0.05], 0.006));
  Bk.add("pot", place(lathe([[0, 0], [0.16, 0], [0.19, 0.1], [0.19, 0.24], [0.2, 0.26], [0, 0.26]], 24), [3.95, 0.745, -0.15]));
  Bk.add("iron", place(new THREE.TorusGeometry(0.08, 0.01, 8, 18), [cx0 + 0.04, 1.55, -2.4], { yaw: Math.PI / 2 }));
  for (let i = 0; i < 4; i++) Bk.add("brass", bbox([cx0 + 0.05, 1.45 - i * 0.02, -2.43 + i * 0.03], [0.012, 0.12, 0.025], 0.003));
  // ================= the keep from outside =================
  const KX0 = C.x0 - C.t, KX1 = cx1 + WT, KZ0 = C.z0 - C.t, KZ1 = C.z1 + C.t, kxm = (KX0 + KX1) / 2, kzm = (KZ0 + KZ1) / 2;
  Bk.add("tower", bbox([kxm, -DROP / 2 - 0.02, kzm], [KX1 - KX0, DROP, KZ1 - KZ0], 0.02));
  Bk.add("quoin", bbox([kxm, C.eave + 0.08, kzm], [KX1 - KX0 + 0.12, 0.16, KZ1 - KZ0 + 0.12], 0.02));
  for (let x = KX0 + 0.15; x < KX1; x += 0.7) for (const z of [KZ0 + 0.15, KZ1 - 0.15]) Bk.add("tower", bbox([x + 0.2, C.eave + 0.45, z], [0.42, 0.6, 0.3], 0.02, { off: [r() * 4, r() * 4] }));
  for (let z = KZ0 + 0.6; z < KZ1 - 0.4; z += 0.7) for (const x of [KX0 + 0.15, KX1 - 0.15]) Bk.add("tower", bbox([x, C.eave + 0.45, z + 0.2], [0.3, 0.6, 0.42], 0.02, { off: [r() * 4, r() * 4] }));
  // string courses and arrow slits on the faces (detail at the scale of the wides)
  for (const y of [-4.5, -9.5]) Bk.add("quoin", bbox([kxm, y, kzm], [KX1 - KX0 + 0.1, 0.18, KZ1 - KZ0 + 0.1], 0.02));
  // arrow slits (two lit from inside: people live in the keep), each with a stone surround
  // (draft 9: four stones round each opening; one solid slab used to cover the slit)
  const slitFrame = (ax: "x" | "z", d: number, y: number, t: number) => { const b = (dt: number, dy: number, w: number, h: number) => Bk.add("quoin", bbox(ax === "x" ? [d, y + dy, t + dt] : [t + dt, y + dy, d], ax === "x" ? [0.05, h, w] : [w, h, 0.05], 0));
    b(-0.12, 0, 0.1, 0.9); b(0.12, 0, 0.1, 0.9); b(0, 0.51, 0.4, 0.12); b(0, -0.51, 0.4, 0.12); };
  for (const [y, z, lit] of [[-3, -2.6, 1], [-7.5, -0.4, 0], [-11.5, -2.2, 0]] as [number, number, number][]) { Bk.add(lit ? "slit" : "iron", bbox([KX0 - 0.01, y, z], [0.02, 0.9, 0.14], 0.004)); slitFrame("x", KX0 - 0.03, y, z); }
  for (const [y, x, lit] of [[-2.5, 0.6, 0], [-7, 3.4, 1], [1.5, 3.2, 0]] as [number, number, number][]) { Bk.add(lit ? "slit" : "iron", bbox([x, y, KZ1 + 0.01], [0.14, 0.9, 0.02], 0.004)); slitFrame("z", KZ1 + 0.03, y, x); }
  // corner stones (draft 9): two courses high, long and short sides in turn, a hand's breadth proud of the wall; bevelled
  // only near the window, where the lens comes close
  for (const cx of [KX0, KX1]) for (const cz of [KZ0, KZ1]) { const ex = cx === KX0 ? 1 : -1, ez = cz === KZ0 ? 1 : -1;
    for (let i = 0; i < Math.round((DROP + C.eave) / 0.8); i++) { const y = -DROP + 0.4 + i * 0.8, lx = i % 2 ? 0.95 : 0.55, lz = i % 2 ? 0.55 : 0.95, k = J9(0.9, 1.08), near = cx === KX0 && y > -4;
      Bk.add("quoin", bbox([cx + ex * (lx / 2 - 0.035), y, cz + ez * (lz / 2 - 0.035)], [lx, 0.775, lz], near ? 0.02 : 0, { seg: 1, tint: k, off: [i * 1.7, ex + ez * 2] })); } }
  // the gate at the foot (+z face): an arched oak door in a deep stone surround, iron studs
  const gx = 1.2, gy = -DROP;
  // draft 9: jambs and arch stones round an open doorway (a solid block used to cover the door), vertical boards
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) Bk.add("quoin", bbox([gx + sd * (i % 2 ? 0.89 : 0.93), gy + 0.2875 + i * 0.575, KZ1 + 0.12], [i % 2 ? 0.34 : 0.42, 0.56, 0.25], 0.02, { seg: 1, tint: J9(0.88, 1.06), off: [i * 1.3, sd] }));
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * Math.PI; Bk.add("quoin", bbox([gx + Math.cos(a) * 0.89, gy + 2.3 + Math.sin(a) * 0.89, KZ1 + 0.12], [0.34, i === 4 ? 0.34 : 0.29, 0.25], 0.02, { seg: 1, roll: a, tint: J9(0.88, 1.06), off: [i * 0.7, 2] })); }
  Bk.add("plank", bbox([gx, gy + 1.15, KZ1 + 0.06], [1.45, 2.3, 0.08], 0.01, { rot: true, seg: 1 }), worldUV(place(new THREE.CircleGeometry(0.73, 18, 0, Math.PI), [gx, gy + 2.3, KZ1 + 0.1]), [0, 0], true));
  for (let i = 0; i < 12; i++) Bk.add("iron", place(new THREE.SphereGeometry(0.03, 6, 4), [gx - 0.55 + (i % 4) * 0.37, gy + 0.5 + Math.floor(i / 4) * 0.7, KZ1 + 0.11]));
  // the rock the keep stands on: a broad mound at its foot
  Bk.add("quoin", place(new THREE.IcosahedronGeometry(1, 3), [kxm, gy - 2.3, kzm], { scale: [11, 2.6, 10], tint: [0.8, 0.78, 0.72], metric: true }));
  const moss = stainMat(17); moss.color.set("#46603a"); moss.opacity = 0.55;
  for (const [x, z, ry, h] of [[KX0 - 0.006, 0.2, -Math.PI / 2, 5], [KX0 - 0.006, -3.1, -Math.PI / 2, 7], [3.6, KZ1 + 0.006, 0, 6], [-1.2, KZ1 + 0.006, 0, 4]] as [number, number, number, number][]) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.4, h), moss); q.position.set(x, -DROP + h / 2 + 0.2, z); q.rotation.y = ry; root.add(q); }
  // the knotted blanket rope from the bars down the wall (after the escape)
  const rope = new THREE.Group(); root.add(rope); rope.visible = false;
  { const b = new Buckets(), mid: V3 = [KX0 - 0.06, WIN.y0 - 0.06, ROPE_TOP[2]];
    b.add("sheet", rod([BAR_X, 1.3, -1.233], mid, 0.03, 8), rod(mid, ROPE_BOT, 0.028, 8));
    for (let t = 0.04; t < 1; t += 0.065) { const p: V3 = [mid[0] + (ROPE_BOT[0] - mid[0]) * t, mid[1] + (ROPE_BOT[1] - mid[1]) * t, mid[2]]; b.add("sheet", place(new THREE.SphereGeometry(0.06, 10, 8), p, { scale: [1, 1.3, 1] })); }
    b.add("sheet", place(new THREE.TorusGeometry(0.035, 0.02, 8, 14), [BAR_X, 1.3, -1.233], { pitch: Math.PI / 2 }));
    b.meshes(M, rope); }
  // ================= outside, 14 m below the cell =================
  const outside = new THREE.Group(); outside.position.y = -DROP; root.add(outside);
  { const Bo = new Buckets();
    farLayer(Bo, outside, M, { center: [0, 0], seed: 41, houses: [], plants: { seed: 58, y: valleyY } });
    // rocks round the foot of the keep
    for (let i = 0; i < 24; i++) { const a = r() * Math.PI * 2, d = J(5, 8); Bo.add("quoin", place(new THREE.DodecahedronGeometry(J(0.4, 1.1), 0), [1 + Math.cos(a) * d, 0.1, -1.4 + Math.sin(a) * d], { scale: [1, J(0.5, 0.8), 1], yaw: r() * 6, tint: stoneTint(r) })); }
    // the far tree lines stand well outside every shadow frustum: no shadow pass for them
    Bo.meshes(M, outside, { cast: (k) => k !== "ground" && k !== "hills" && k !== "plants" }); }
  const fields = valley(valleyMat(tex)); outside.add(fields);
  const tw = town(kit); if (tw) for (const [g, k] of [[tw.houses, "village"], [tw.plants, "plants"]] as const) { const m = new THREE.Mesh(g, M(k)); m.castShadow = m.receiveShadow = true; outside.add(m); }
  // snow on the outer sill and the window view (winter)
  const snow = new THREE.Group(); snow.visible = false; root.add(snow);
  { const b = new Buckets(); b.add("snow", bbox([C.x0 - C.t - 0.04, WIN.y0 + 0.02, (WIN.z0 + WIN.z1) / 2], [0.2, 0.06, WIN.z1 - WIN.z0 + 0.16], 0.025)); b.meshes(M, snow); }
  // ================= the pier by the sea (visual review: rebuilt as a set, not a crate on boards) =================
  // a weathered workbench with the two jars large in frame, salt spilt beside the salt-water jar; the sea in view behind
  // the railing with a moored rowing boat, bollards and a coil of rope; every iron thing rusts, each its own way (old
  // paint breaking up, bare iron, half-rusted), so "everything by the sea rusts first" reads as a place, not one colour
  const P = (x: number, y: number, z: number) => bch(x, y, z);
  { const Bp = new Buckets();
    for (let x = -2.3; x < 2.6; x += 0.2) Bp.add("pier", bbox(P(x + 0.095, -0.03, 0), [0.18, 0.06, 5], 0.008, { tint: J(0.8, 1.1), off: [r() * 9, r() * 9], rot: true }));
    for (const z of [-2.3, 2.3]) Bp.add("oak", bbox(P(0.15, -0.1, z), [4.9, 0.14, 0.16], 0.01, { tint: 0.8 }));
    for (const x of [-2.2, -0.6, 1.0, 2.4]) for (const z of [-2.3, 2.3]) Bp.add("oak", place(new THREE.CylinderGeometry(0.11, 0.12, 3.2, 12), P(x, -1.6, z), { tint: J(0.6, 0.8) }));
    for (const z of [-2.3, 2.3]) Bp.add("foam", place(new THREE.TorusGeometry(0.2, 0.025, 6, 20), P(-2.2, -1.14, z), { pitch: Math.PI / 2 }));
    const sea = new THREE.Mesh(new THREE.CircleGeometry(900, 64), M("sea")); sea.rotation.x = -Math.PI / 2; sea.position.set(...P(0, -1.15, 0)); sea.receiveShadow = true; root.add(sea);
    for (const [x, z, sx, sy, sz] of [[-260, -90, 140, 32, 60], [-300, 70, 170, 40, 80], [-230, 210, 130, 26, 60], [-180, -230, 120, 22, 70]] as [number, number, number, number, number][])
      { // each headland fades into the haze at its foot (a hard edge there made it float over the misty water)
        const g = place(new THREE.IcosahedronGeometry(1, 4), P(x, -sy * 0.4, z), { scale: [sx, sy, sz], tint: [0.5, 0.58, 0.4] }), gp = g.attributes.position, gc = g.attributes.color as THREE.BufferAttribute;
        for (let i = 0; i < gp.count; i++) { const u = Math.max(0, Math.min(1, (gp.getY(i) + 1.2) / (sy * 0.34))), h = 1 - u * u * (3 - 2 * u); gc.setXYZ(i, 0.5 + 0.55 * h, 0.58 + 0.52 * h, 0.4 + 0.78 * h); }
        Bp.add("hills", g); }
    // a lighthouse on the far headland
    Bp.add("lighthouse", place(new THREE.CylinderGeometry(2.2, 3.2, 18, 16), P(-300, 30, 70)));
    for (const y of [24, 31]) Bp.add("buoy", place(new THREE.CylinderGeometry(2.55, 2.8, 2.2, 16), P(-300, y, 70)));
    Bp.add("lampGlow", place(new THREE.CylinderGeometry(1.8, 1.8, 2.2, 12), P(-300, 40.2, 70)));
    // the workbench (trestles, a two-board top) and the salt spilt by its jar
    Bp.add("plank", bbox(P(0, 0.86, 0), [0.6, 0.06, 1.38], 0.004, { rot: true }));
    // plain oak edging (the boards' joints used to run down the edge as black ticks)
    for (const sd of [-1, 1]) Bp.add("oak", bbox(P(sd * 0.309, 0.86, 0), [0.022, 0.064, 1.424], 0.004), bbox(P(0, 0.86, sd * 0.701), [0.6, 0.064, 0.022], 0.004));
    for (const z of [-0.55, 0.55]) for (const dx of [-0.22, 0.22]) Bp.add("oak", place(new THREE.CylinderGeometry(0.03, 0.035, 0.86, 8), P(dx, 0.42, z), { roll: dx * 0.35 }));
    for (const z of [-0.55, 0.55]) Bp.add("oak", bbox(P(0, 0.6, z), [0.5, 0.05, 0.05], 0.006));
    // spilt salt: a low uneven heap and loose grains round it
    { const heap = new THREE.SphereGeometry(0.062, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), hp = heap.attributes.position;
      for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), a = Math.atan2(z, x), d = Math.hypot(x, z) / 0.062, k = 1 + 0.16 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 7); hp.setXYZ(i, x * k, 0.028 * Math.max(0, 1 - d) ** 0.8 * (1 + 0.25 * Math.sin(x * 160) * Math.sin(z * 190)) + y * 0.05, z * k); }
      heap.computeVertexNormals(); Bp.add("saltPile", place(heap, P(0.12, 0.8895, -0.36)));
      const sr = rng(77); for (let i = 0; i < 46; i++) { const a = sr() * 6.283, d = 0.05 + 0.1 * sr() ** 1.6, k = 0.0022 + 0.003 * sr(); Bp.add("saltPile", bbox(P(0.12 + Math.cos(a) * d, 0.89 + k / 2, -0.36 + Math.sin(a) * d * 1.2), [k, k, k], 0, { yaw: sr() * 3 })); } }
    // the boat moored below the edge, its line to a bollard; a buoy further out
    const hull = new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    Bp.add("boat", place(hull, P(-3.7, -1.02, 0.7), { scale: [0.72, 0.36, 2.0], yaw: 0.12 }));
    Bp.add("boatRim", place(new THREE.TorusGeometry(1, 0.035, 6, 32), P(-3.7, -1.02, 0.7), { pitch: Math.PI / 2, scale: [0.72, 2.0, 1], yaw: 0.12 }));
    for (const dz of [-0.6, 0.5]) Bp.add("oak", bbox(P(-3.7, -1.04, 0.7 + dz), [1.3, 0.04, 0.22], 0.006, { yaw: 0.12 }));
    Bp.add("rope", rod(P(-2.15, 0.25, 1.25), P(-3.55, -0.95, 1.9), 0.012, 6));
    Bp.add("buoy", place(new THREE.SphereGeometry(0.35, 14, 10), P(-7.5, -1.05, -2.8)));
    Bp.add("boatRim", place(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 14), P(-7.5, -0.98, -2.8)));
    // a coil of rope by the bollard
    for (let k = 0; k < 3; k++) Bp.add("rope", place(new THREE.TorusGeometry(0.2 - k * 0.03, 0.022, 6, 22), P(-1.65, 0.025 + k * 0.04, 1.55), { pitch: Math.PI / 2 }));
    Bp.meshes(M, root, { cast: (k) => k !== "hills" });
  }
  // the rusted ironwork, each in its own state: the railing's white paint breaking up, the bike's green paint, the
  // anchor bare iron, the lamp post and bollards black paint
  { const iron = (paint: string | undefined, rust: number, gs: THREE.BufferGeometry[], top = 1.1) => {
      // rust from the deck up and from the top edge down, ragged, with the old paint left between (draft 9)
      const rm = rustMat(0, top, 1, rust, paint, paint ? { keep: 0.5, patch: 1.5 } : { keep: 1 }), m = new THREE.Mesh(mergeGeometries(gs.map((g) => g.index ? g.toNonIndexed() : g).map((g) => { if (g.getAttribute("color")) g.deleteAttribute("color"); return g; }), false)!, rm.mat);
      m.castShadow = m.receiveShadow = true; root.add(m); };
    const rail: THREE.BufferGeometry[] = [];
    for (let z = -2.2; z <= 2.21; z += 0.55) rail.push(rod(P(-2.2, 0, z), P(-2.2, 1.0, z), 0.026, 10));
    rail.push(rod(P(-2.2, 1.0, -2.25), P(-2.2, 1.0, 2.25), 0.028, 10), rod(P(-2.2, 0.55, -2.25), P(-2.2, 0.55, 2.25), 0.02, 10));
    iron("#e4dfd2", 0.36, rail);
    const wheel = (c: V3) => { const g = new THREE.TorusGeometry(0.31, 0.022, 8, 40); g.rotateY(Math.PI / 2); g.translate(...c); return g; };
    const w1 = P(-1.98, 0.33, 0.35), w2 = P(-1.98, 0.33, 1.4), crank = P(-1.98, 0.36, 0.86), seat = P(-1.98, 0.92, 0.72), head = P(-1.98, 0.95, 1.25), bike: THREE.BufferGeometry[] = [];
    bike.push(wheel(w1), wheel(w2), rod(w1, crank, 0.022), rod(crank, seat, 0.024), rod(seat, head, 0.024), rod(crank, head, 0.026), rod(head, w2, 0.02), rod(w1, seat, 0.018),
      rod(head, P(-1.98, 1.05, 1.15), 0.02), rod(P(-1.98, 1.05, 1.15), P(-2.1, 1.05, 1.15), 0.02), rod(P(-1.98, 1.05, 1.15), P(-1.86, 1.05, 1.15), 0.02));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const w of [w1, w2]) bike.push(rod(w, [w[0], w[1] + Math.sin(a) * 0.3, w[2] + Math.cos(a) * 0.3], 0.005, 4)); }
    iron("#2f7a57", 0.36, bike);
    const an = P(-1.75, 0, -0.8), anchor: THREE.BufferGeometry[] = [];
    anchor.push(rod([an[0], 0.05, an[2]], [an[0] + 0.05, 1.05, an[2] - 0.05], 0.035, 12));
    { const g = new THREE.TorusGeometry(0.34, 0.035, 10, 24, Math.PI); g.rotateZ(Math.PI); g.rotateY(Math.PI / 2 + 0.3); g.translate(an[0], 0.38, an[2]); anchor.push(g); }
    anchor.push(rod([an[0] - 0.03, 0.92, an[2] - 0.32], [an[0] + 0.08, 0.95, an[2] + 0.2], 0.03, 10), place(new THREE.TorusGeometry(0.08, 0.02, 8, 16), [an[0] + 0.05, 1.12, an[2] - 0.05], { yaw: Math.PI / 2 }));
    iron(undefined, 1, anchor);
    const lp = P(-2.1, 0, -1.8), post: THREE.BufferGeometry[] = [rod(lp, [lp[0], 2.4, lp[2]], 0.045, 12), bbox([lp[0], 2.55, lp[2]], [0.22, 0.3, 0.22], 0.02)];
    for (const z of [-1.2, 1.25]) post.push(place(new THREE.CylinderGeometry(0.11, 0.13, 0.38, 14), P(-2.05, 0.19, z)), place(new THREE.SphereGeometry(0.14, 12, 8), P(-2.05, 0.4, z), { scale: [1, 0.5, 1] }));
    iron("#23282c", 0.24, post, 2.7);
  }
  // the two jars on the bench, large: glass, water, a nail in each, labels facing the lens (+x); the salt-water jar's
  // water clouds orange as its nail rusts (world.ts)
  const nailWater = rustMat(0.9, 1.2, 0.24, 0, undefined, { keep: 0 }), nailSalt = rustMat(0.9, 1.2, 0.24, 0, undefined, { keep: 0, tone: 1.6 }), jar = jarGlass(), rings: THREE.BufferGeometry[] = [];
  // tinted water filters what is behind it (multiply): orange laid over the blue sea as a half-clear layer mixes to lilac
  const waterSalt = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  for (const [dz, rm, text] of [[0.17, nailWater, "WATER"], [-0.17, nailSalt, "SALT WATER"]] as [number, Rust, string][]) {
    const c = bch(0, 0.89, dz), k = 1.6;
    const g = new THREE.Mesh(lathe([[0, 0], [0.07, 0], [0.075, 0.01], [0.075, 0.2], [0.068, 0.215], [0.068, 0.23], [0, 0.23]].map(([a, b]) => [a * k, b * k] as [number, number]), 28), jar); g.position.set(...c); g.layers.set(OVERLAY); g.renderOrder = 2; root.add(g);
    // the water's surface line and the thick lip and foot of the glass
    for (const [y, rad, th] of [[0.17 * k, 0.0685 * k, 0.0022], [0.226 * k, 0.0675 * k, 0.004], [0.006 * k, 0.073 * k, 0.004]]) rings.push(place(new THREE.TorusGeometry(rad, th, 5, 32), [c[0], c[1] + y, c[2]], { pitch: Math.PI / 2 }));
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * k, 0.068 * k, 0.16 * k, 28), text === "WATER" ? M("water") : waterSalt); w.position.set(c[0], c[1] + 0.09 * k, c[2]); w.layers.set(OVERLAY); w.renderOrder = 1; root.add(w);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.24, 12, 12), rm.mat); n.position.set(c[0], c[1] + 0.145, c[2]); n.rotation.z = 0.12; root.add(n);
    const nh = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.009, 16), rm.mat); nh.position.set(c[0] - 0.014, c[1] + 0.264, c[2]); root.add(nh);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0765 * k, 0.0765 * k, 0.052 * k, 24, 1, true, Math.PI / 2 - 0.75, 1.5), signMat(paintLabel(text, text === "WATER" ? "#2f63a8" : "#b4462a"), 384, 150, 0.5));
    lab.position.set(c[0], c[1] + 0.036 * k, c[2]); lab.renderOrder = 3; root.add(lab);
  }
  { const t = new THREE.Mesh(mergeGeometries(rings, false)!, M("waterLine")); t.layers.set(OVERLAY); t.renderOrder = 1.5; root.add(t); }
  // ================= moving bits =================
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), M("soup"), 60); drops.castShadow = false; drops.frustumCulled = false; drops.count = 0; root.add(drops);
  const flakeMat = new THREE.MeshStandardMaterial({ color: "#a84f1c", roughness: 0.95, metalness: 0.05 });
  const flakes = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), flakeMat, 120); flakes.frustumCulled = false; flakes.count = 0; root.add(flakes);
  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.5, 0.006), new THREE.MeshBasicMaterial({ color: "#c8d6ee", transparent: true, opacity: 0.38, depthWrite: false, fog: false }), 700);
  rain.layers.set(OVERLAY); rain.frustumCulled = false; rain.count = 0; root.add(rain);
  const bcv = document.createElement("canvas"); bcv.width = 256; bcv.height = 1024; paintBolt(bcv.getContext("2d")!, 256, 1024);
  const bt = new THREE.CanvasTexture(bcv); bt.colorSpace = THREE.SRGBColorSpace;
  const bolt = new THREE.Mesh(new THREE.PlaneGeometry(9, 36), new THREE.MeshBasicMaterial({ map: bt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 }));
  bolt.layers.set(OVERLAY); bolt.position.set(42, 6, -30); bolt.visible = false; root.add(bolt);
  Bk.meshes(M, root, { cast: () => true });
  const dyn: Dyn = {
    bars, rustA, rustB, newBars, stains, pool, grille, drops, flakes, rope, rain, bolt, snow, bowlFloor, saltJar, nailWater, nailSalt, waterSalt,
    tally: { draw: (n) => { if (n === tallyN) return; tallyN = n; paintTally(tcv.getContext("2d")!, 512, 512, n); ttex.needsUpdate = true; } },
    mats: { village: M("village") as THREE.MeshStandardMaterial, clump: M("plants") as THREE.MeshStandardMaterial, hills: M("hills") as THREE.MeshStandardMaterial, ground: fields.material as THREE.MeshStandardMaterial, grassy: M("leaves") as THREE.MeshStandardMaterial },
    lamp, outside, lantern, candle, glows, shelfJars,
  };
  return { root, dyn };
};
