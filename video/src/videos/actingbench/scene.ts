// CHARACTER ACTING BENCH set: the starter's sunlit plaster room (shared builders and the starter's materials), a chalk
// grid on the floor (0.5 m) so any foot slide shows, a free-standing iron grille whose middle bar bends and snaps, and
// a stone block with a knotted rope from a ceiling beam.
import * as THREE from "three";
import { Buckets, bbox, rod, place } from "../../shared/build/geo";
import { roomShell, windowIn, doorIn, gableRoof, ground, farLayer, RoomSpec } from "../../shared/build/env";
import { pbr, Spec } from "../../shared/render/material";
import { paintAll, specs as starterSpecs } from "../starter/mats";
import { ROOM as R, WIN, DOOR, GRILLE as G, BLOCK as B, ROPE } from "./story";

const SPEC: RoomSpec = {
  x0: R.x0, x1: R.x1, z0: R.z0, z1: R.z1, h: R.h, t: R.t, eave: R.eave, ridge: R.ridge,
  openings: [{ wall: "x0", a: WIN.z0, b: WIN.z1, y0: WIN.y0, y1: WIN.y1 }, { wall: "x1", a: DOOR.z0, b: DOOR.z1, y0: 0, y1: DOOR.h }],
};
const EXTRA: Record<string, Spec> = {
  chalk: { key: "chalk", color: "#f4efe2", rough: 0.95, metal: 0 },
  bar: { key: "bar", color: "#33302e", rough: 0.45, metal: 0.8 },
  rope: { key: "rope", color: "#c8b48a", rough: 0.95, metal: 0 },
};

export type BenchDyn = { barLow: THREE.Group; barUp: THREE.Group; barPiece: THREE.Group };

export const buildBench = () => {
  const T = paintAll(), S = { ...starterSpecs(T), ...EXTRA }, cache = new Map<string, THREE.Material>();
  const M = (k: string) => { let m = cache.get(k); if (!m) { m = pbr(S[k]); cache.set(k, m); } return m; };
  const root = new THREE.Group(), Bk = new Buckets();
  roomShell(Bk, SPEC);
  windowIn(Bk, root, M, SPEC, SPEC.openings[0]);
  doorIn(Bk, SPEC, SPEC.openings[1], { leaf: "gate" });
  gableRoof(Bk, SPEC);
  for (let z = R.z0; z < R.z1 - 0.01; z += 0.2) Bk.add("floor", bbox([0, -0.02, z + 0.1], [R.x1 - R.x0, 0.04, 0.195], 0.004, { tint: 0.86 + 0.2 * ((Math.sin(z * 37) + 1) / 2) }));
  Bk.add("floor", bbox([0, R.h + 0.02, (R.z0 + R.z1) / 2], [R.x1 - R.x0, 0.04, R.z1 - R.z0], 0, { rot: true, tint: 0.8 }));
  // chalk crosses every 0.5 m: a planted foot must stay on its spot relative to them
  for (let x = -2.5; x <= 2.51; x += 0.5) for (let z = -3.5; z <= -0.99; z += 0.5) {
    Bk.add("chalk", bbox([x, 0.002, z], [0.12, 0.004, 0.012], 0), bbox([x, 0.002, z], [0.012, 0.004, 0.12], 0));
  }
  // the grille: frame posts and rails, four fixed bars; the middle bar is two hinged halves (dyn)
  const gx0 = G.bars[0] - 0.14, gx1 = G.bars[G.bars.length - 1] + 0.14;
  for (const x of [gx0, gx1]) Bk.add("iron", bbox([x, (G.y0 + G.y1) / 2 + 0.05, G.z], [0.07, G.y1 - G.y0 + 0.5, 0.07], 0.01));
  for (const y of [G.y0, G.y1]) Bk.add("iron", bbox([(gx0 + gx1) / 2, y, G.z], [gx1 - gx0, 0.06, 0.07], 0.01));
  for (const x of G.bars) if (x !== G.x) Bk.add("bar", rod([x, G.y0, G.z], [x, G.y1, G.z], 0.017, 12));
  for (const x of [gx0, gx1]) Bk.add("iron", bbox([x, 0.02, G.z], [0.22, 0.04, 0.4], 0.01));
  // the block and the rope beam
  Bk.add("quoin", bbox([(B.x0 + B.x1) / 2, B.top / 2, (B.z0 + B.z1) / 2], [B.x1 - B.x0, B.top, B.z1 - B.z0], 0.02));
  Bk.add("oak", bbox([ROPE.x, ROPE.top + 0.02, ROPE.z], [0.16, 0.16, 1.6], 0.02));
  Bk.add("rope", rod([ROPE.x, ROPE.top, ROPE.z], [ROPE.x, 0.05, ROPE.z], 0.018, 10));
  for (const y of ROPE.knots) Bk.add("rope", place(new THREE.SphereGeometry(0.038, 12, 8), [ROPE.x, y, ROPE.z], { scale: [1, 1.3, 1] }));
  ground(Bk, { center: [6, 0] });
  farLayer(Bk, root, M, { center: [6, 0] });
  Bk.meshes(M, root, { cast: (k) => k !== "ground" && k !== "hills" && k !== "chalk" });
  // the middle bar: lower half hinged at the bottom rail, upper half at the top rail; a loose piece for after the snap
  const half = (y0: number, y1: number) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, Math.abs(y1 - y0), 12), M("bar")); m.position.y = (y1 - y0) / 2; m.castShadow = true; return m; };
  const barLow = new THREE.Group(); barLow.position.set(G.x, G.y0, G.z); barLow.add(half(0, G.mid - G.y0)); root.add(barLow);
  const barUp = new THREE.Group(); barUp.position.set(G.x, G.y1, G.z); barUp.add(half(0, G.mid - G.y1)); root.add(barUp);
  const barPiece = new THREE.Group(); { const m = half(0, G.y1 - G.mid); m.position.y = 0; barPiece.add(m); } barPiece.visible = false; root.add(barPiece);
  return { root, dyn: { barLow, barUp, barPiece } as BenchDyn };
};
