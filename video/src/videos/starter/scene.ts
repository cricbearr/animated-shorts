// STARTER world from the shared builders (shared/build): a plaster room with a deep sunlit window and an open door, a
// timber ceiling, a plank floor, a table with a hero prop and a cloth, a chair, and the outside seen through the door
// (ground plane, tree lines and hills in the haze). Every set: real geometry at real scale, 5-8 props per room.
import * as THREE from "three";
import { Buckets, bbox, lathe, place } from "../../shared/build/geo";
import { roomShell, windowIn, doorIn, gableRoof, ground, farLayer, RoomSpec } from "../../shared/build/env";
import { rng } from "../../shared/render/noise";
import { Tex, specs, matFor } from "./mats";
import { ROOM as R, WIN, DOOR, TABLE as T } from "./story";

export const ROOM_SPEC: RoomSpec = {
  x0: R.x0, x1: R.x1, z0: R.z0, z1: R.z1, h: R.h, t: R.t, eave: R.eave, ridge: R.ridge,
  openings: [{ wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1 }, { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h }],
};

export const buildScene = (tex: Tex) => {
  const M = matFor(specs(tex)), root = new THREE.Group(), Bk = new Buckets(), r = rng(11), J = (a: number, b: number) => a + (b - a) * r();
  roomShell(Bk, ROOM_SPEC);
  windowIn(Bk, root, M, ROOM_SPEC, ROOM_SPEC.openings[0]);
  doorIn(Bk, ROOM_SPEC, ROOM_SPEC.openings[1], { leaf: "gate" });
  gableRoof(Bk, ROOM_SPEC);
  // plank floor (boards run along x, each its own tone) and a boarded ceiling on joists
  for (let z = R.z0; z < R.z1 - 0.01; z += 0.2) Bk.add("floor", bbox([0, -0.02, z + 0.1], [R.x1 - R.x0, 0.04, 0.195], 0.004, { tint: J(0.86, 1.08), off: [r() * 9, r() * 9] }));
  const zc = (R.z0 + R.z1) / 2;
  Bk.add("floor", bbox([0, R.h + 0.02, zc], [R.x1 - R.x0, 0.04, R.z1 - R.z0], 0, { rot: true, tint: 0.8 }));
  for (const x of [-2.1, -0.7, 0.7, 2.1]) Bk.add("oak", bbox([x, R.h - 0.1, zc], [0.16, 0.2, R.z1 - R.z0], 0.02, { tint: J(0.7, 0.85), rot: true }));
  // the table (top, legs, apron) with a cloth runner and the hero prop (a bold blue jug: lathe profile)
  const tx = (T.x0 + T.x1) / 2, tz = (T.z0 + T.z1) / 2, tw = T.x1 - T.x0, td = T.z1 - T.z0;
  Bk.add("table", bbox([tx, T.top - 0.03, tz], [tw, 0.06, td], 0.012));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bk.add("oak", bbox([tx + sx * (tw / 2 - 0.07), (T.top - 0.06) / 2, tz + sz * (td / 2 - 0.06)], [0.07, T.top - 0.06, 0.07], 0.01, { tint: J(0.9, 1.05) }));
  Bk.add("oak", bbox([tx, T.top - 0.11, T.z1 - 0.05], [tw - 0.16, 0.08, 0.03], 0.008), bbox([tx, T.top - 0.11, T.z0 + 0.05], [tw - 0.16, 0.08, 0.03], 0.008));
  Bk.add("cloth", bbox([tx, T.top + 0.004, tz], [0.42, 0.006, td - 0.08], 0.002));
  // the hero prop sits at the table's end, clear of his body from both camera setups
  Bk.add("hero", place(lathe([[0, 0], [0.07, 0], [0.095, 0.06], [0.1, 0.13], [0.07, 0.2], [0.045, 0.24], [0.055, 0.27], [0, 0.27]], 32), [T.x0 + 0.2, T.top, tz + 0.05]));
  // the back wall behind him: a shelf with jars and a framed picture, so the medium shot has a dressed background
  const wz = R.z0 + 0.13; // inner face of the back wall + half the shelf depth
  Bk.add("oak", bbox([-1.2, 1.72, wz], [1.1, 0.04, 0.22], 0.006), bbox([-1.68, 1.62, wz + 0.02], [0.04, 0.16, 0.16], 0.004), bbox([-0.72, 1.62, wz + 0.02], [0.04, 0.16, 0.16], 0.004));
  for (const [x, h, c] of [[-1.55, 0.22, "cloth"], [-1.32, 0.16, "hero"], [-1.05, 0.26, "iron"], [-0.85, 0.14, "cloth"]] as [number, number, string][])
    Bk.add(c, place(lathe([[0, 0], [0.05, 0], [0.06, h * 0.5], [0.04, h * 0.9], [0.045, h], [0, h]], 20), [x, 1.74, wz]));
  Bk.add("beam", bbox([-0.15, 1.55, R.z0 + 0.03], [0.56, 0.44, 0.04], 0.008));
  Bk.add("cloth", bbox([-0.15, 1.55, R.z0 + 0.055], [0.46, 0.34, 0.01], 0.002));
  // a chair beside the table
  const cx = T.x1 + 0.45, cz = tz + 0.05;
  Bk.add("oak", bbox([cx, 0.44, cz], [0.42, 0.04, 0.42], 0.008));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) Bk.add("oak", bbox([cx + sx * 0.18, 0.21, cz + sz * 0.18], [0.04, 0.42, 0.04], 0.006));
  Bk.add("oak", bbox([cx + 0.19, 0.72, cz], [0.04, 0.56, 0.4], 0.008));
  // outside: ground and the far layer, seen through the door and window
  ground(Bk, { center: [6, 0] });
  farLayer(Bk, root, M, { center: [6, 0] });
  Bk.meshes(M, root, { cast: (k) => k !== "ground" && k !== "hills" });
  return root;
};
