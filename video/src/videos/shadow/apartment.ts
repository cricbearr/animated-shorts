// The family's flat: the one interior of the building (RETENTION.md 1a, 2026-12-10), for the dinner scene of `shadow`
// (lines 9-16). Built off to the side of the courtyard set (APT.ox, APT.oz), so it shares the world, the lights and the
// post chain. One small room: plank floor, a plain warm back wall (where the dad's shadow grows), a kitchen doorway on
// the left wall, a night window on the right wall, a small table with four chairs, and one hanging lamp whose group can
// swing (the shadow sways with it). Every part a camera sees is inside the room box; the open side faces +z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, lam, Batch, boxGeo, quad } from "./build";
import { plasterWall, planksRelief, woodPanel, rugRelief, surf, surfRep, Surface } from "../../shared/surface";
import { NOINK } from "./ink";
import { V3 } from "./layout";

/** room origin (floor centre of the back wall's foot), size (x width, z depth, y height) */
export const APT = { ox: 60, oz: 0, w: 6.4, d: 5.2, h: 2.8 };
/** the table: centre, top height, size; the chairs around it (the kid hides under it in L9) */
export const TABLE = { c: [APT.ox, 0, APT.oz + 2.2] as V3, top: 0.76, w: 1.6, d: 0.95 };
export const SEATS = {
  dad: [APT.ox, 0, APT.oz + 1.45] as V3,     // back side, facing the camera, his shadow on the back wall behind him
  mom: [APT.ox - 1.15, 0, APT.oz + 2.2] as V3,
  kid: [APT.ox + 0.55, 0, APT.oz + 2.95] as V3,
  sister: [APT.ox - 0.55, 0, APT.oz + 2.95] as V3,
};
/** the hanging lamp's pivot (ceiling hook) and cord length: the light that throws the shadows */
export const LAMP = { pivot: [APT.ox, APT.h, APT.oz + 2.2] as V3, cord: 0.9 };
/** the back-wall plane (z) where shadows land, and the kitchen doorway on the left wall */
export const BACK_Z = APT.oz + 0.01;
export const KITCHEN = { x: APT.ox - APT.w / 2, z0: APT.oz + 0.8, z1: APT.oz + 1.8, h: 2.1 };

const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru = 1, rv = 1) => lam(key, () => surf(surfRep(s, ru, rv)));
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  b.add(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.2, h / 2.2, d / 2.2))), m,
    new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);

export type AptSet = { lamp: THREE.Group; bulb: THREE.Mesh; plates: THREE.Group[] };

export const buildApartment = (R: THREE.Object3D): AptSet => {
  const { ox, oz, w, d, h } = APT, x0 = ox - w / 2, x1 = ox + w / 2, z1 = oz + d;
  const b = new Batch(), fine = new Batch(), shell = new Batch(); // the shell casts no shadows (the key comes in through the open side)
  const wallBack = sm("aptWallBack", plasterWall("aptWallBack", "#e9cf9e", { stripe: "#e2c48f", stripeW: 0.04 }), w / 2, h / 2);
  const wallSide = sm("aptWallSide", plasterWall("aptWallSide", "#dcc08f"), d / 2, h / 2);
  const floor = sm("aptFloor", planksRelief("aptFloor", ["#9a6a44", "#8e603c", "#a5734b", "#875a38"], { rows: 8 }), w / 2, d / 2);
  const trim = col("aptTrim", "#f4ead6"), wood = sm("aptWood", woodPanel("aptWood", "#8a5a36", { panels: 1 })), dark = col("aptDoorway", "#2a1e26");
  // floor, back wall, side walls (the kitchen doorway cut into the left wall), ceiling
  shell.add(quad(V(x0, 0, z1), V(x1, 0, z1), V(x1, 0, oz), V(x0, 0, oz), w / 2, d / 2), floor);
  shell.add(quad(V(x0, 0, oz), V(x1, 0, oz), V(x1, h, oz), V(x0, h, oz), w / 2, h / 2), wallBack);
  const sideL = (za: number, zb: number, ya: number, yb: number) => shell.add(quad(V(x0, ya, zb), V(x0, ya, za), V(x0, yb, za), V(x0, yb, zb), (zb - za) / 2, (yb - ya) / 2), wallSide);
  sideL(oz, KITCHEN.z0, 0, h); sideL(KITCHEN.z1, z1, 0, h); sideL(KITCHEN.z0, KITCHEN.z1, KITCHEN.h, h);
  shell.add(quad(V(x1, 0, oz), V(x1, 0, z1), V(x1, h, z1), V(x1, h, oz), d / 2, h / 2), wallSide);
  shell.add(quad(V(x0, h, oz), V(x1, h, oz), V(x1, h, z1), V(x0, h, z1), w / 2, d / 2), col("aptCeiling", "#efe4cf"));
  // the kitchen beyond the doorway: a dark-ish room with a fridge and a pot on a stove, lit warm
  const kd = new THREE.Mesh(new THREE.PlaneGeometry(KITCHEN.z1 - KITCHEN.z0, KITCHEN.h), dark);
  kd.position.set(x0 - 0.9, KITCHEN.h / 2, (KITCHEN.z0 + KITCHEN.z1) / 2); kd.rotation.y = Math.PI / 2; R.add(kd);
  bevel(b, x0 - 0.8, 0, KITCHEN.z0 + 0.05, x0 - 0.2, 1.75, KITCHEN.z0 + 0.6, col("aptFridge", "#e8eef2"), 0.05);
  bevel(b, x0 - 0.05, 0, KITCHEN.z0 - 0.06, x0 + 0.06, KITCHEN.h + 0.08, KITCHEN.z0 + 0.02, trim);
  bevel(b, x0 - 0.05, 0, KITCHEN.z1 - 0.02, x0 + 0.06, KITCHEN.h + 0.08, KITCHEN.z1 + 0.06, trim);
  bevel(b, x0 - 0.05, KITCHEN.h, KITCHEN.z0 - 0.06, x0 + 0.06, KITCHEN.h + 0.1, KITCHEN.z1 + 0.06, trim);
  // skirting, a night window on the right wall (blue glass, cross bars), a small framed picture and a wall clock on the back wall
  box(b, x0, 0, oz, x1, 0.1, oz + 0.03, trim); box(b, x1 - 0.03, 0, oz, x1, 0.1, z1, trim);
  const glass = new THREE.MeshBasicMaterial({ color: "#2b3f6e" });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), glass); win.position.set(x1 - 0.01, 1.55, oz + 2.4); win.rotation.y = -Math.PI / 2; win.layers.set(NOINK); R.add(win);
  bevel(fine, x1 - 0.06, 0.96, oz + 1.7, x1, 1.02, oz + 3.1, trim); bevel(fine, x1 - 0.06, 2.08, oz + 1.7, x1, 2.14, oz + 3.1, trim);
  bevel(fine, x1 - 0.05, 0.98, oz + 2.37, x1, 2.12, oz + 2.43, trim); bevel(fine, x1 - 0.05, 1.52, oz + 1.75, x1, 1.58, oz + 3.05, trim);
  bevel(fine, ox + 1.6, 1.35, oz, ox + 2.3, 1.9, oz + 0.04, wood); box(fine, ox + 1.66, 1.41, oz + 0.041, ox + 2.24, 1.84, oz + 0.042, col("aptPic", "#7aa7c9"));
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 28), col("aptClock", "#f6efdc")); clock.rotation.x = Math.PI / 2; clock.position.set(ox - 1.9, 1.95, oz + 0.03); R.add(clock);
  // rug under the table
  b.add(quad(V(ox - 1.5, 0.004, oz + 3.4), V(ox + 1.5, 0.004, oz + 3.4), V(ox + 1.5, 0.004, oz + 1.0), V(ox - 1.5, 0.004, oz + 1.0)),
    sm("aptRug", rugRelief("aptRug", "#b84a3a", "#e8c46a", "#2f5a7a")));
  // the table and four chairs (the kid fits under it)
  const T = TABLE, [tx, , tz] = T.c;
  bevel(b, tx - T.w / 2, T.top - 0.05, tz - T.d / 2, tx + T.w / 2, T.top, tz + T.d / 2, wood, 0.02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bevel(b, tx + sx * (T.w / 2 - 0.08) - 0.03, 0, tz + sz * (T.d / 2 - 0.08) - 0.03, tx + sx * (T.w / 2 - 0.08) + 0.03, T.top - 0.05, tz + sz * (T.d / 2 - 0.08) + 0.03, wood, 0.01);
  const chair = (x: number, z: number, back: [number, number]) => {
    bevel(b, x - 0.22, 0.44, z - 0.22, x + 0.22, 0.48, z + 0.22, wood, 0.015);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bevel(b, x + sx * 0.18 - 0.02, 0, z + sz * 0.18 - 0.02, x + sx * 0.18 + 0.02, 0.44, z + sz * 0.18 + 0.02, wood, 0.008);
    bevel(b, x + back[0] * 0.2 - (back[1] ? 0.22 : 0.02), 0.48, z + back[1] * 0.2 - (back[0] ? 0.22 : 0.02), x + back[0] * 0.2 + (back[1] ? 0.22 : 0.02), 0.95, z + back[1] * 0.2 + (back[0] ? 0.22 : 0.02), wood, 0.015);
  };
  chair(SEATS.dad[0], SEATS.dad[2] + 0.1, [0, -1]); chair(SEATS.mom[0] + 0.1, SEATS.mom[2], [-1, 0]);
  chair(SEATS.kid[0], SEATS.kid[2] - 0.1, [0, 1]); chair(SEATS.sister[0], SEATS.sister[2] - 0.1, [0, 1]);
  b.build(R); fine.build(R); shell.build(R, false);
  // three plates (the third one stays empty), as groups so the story can slide them
  const plates: THREE.Group[] = [];
  const plateM = col("aptPlate", "#f6f2ea"), riceM = col("aptRice", "#fffaf0");
  const spots: V3[] = [[tx + 0.4, T.top, tz + 0.25], [tx - 0.4, T.top, tz + 0.25], [tx, T.top, tz - 0.25]];
  spots.forEach((s, i) => {
    const g = new THREE.Group();
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.02, 24), plateM); pl.position.y = 0.01; g.add(pl);
    if (i < 2) { const rice = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10).scale(1, 0.45, 1), riceM); rice.position.y = 0.03; g.add(rice); }
    g.position.set(...s); g.userData.home = s; R.add(g); plates.push(g);
  });
  // the hanging lamp: a group pivoting at the ceiling hook (cord, cone shade, emissive bulb); world.ts swings it
  const lamp = new THREE.Group(); lamp.position.set(...LAMP.pivot);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, LAMP.cord, 6), col("aptCord", "#2a2630")); cord.position.y = -LAMP.cord / 2; lamp.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 24, 1, true), lam("aptShade", () => ({ color: "#2f6a4a", side: THREE.DoubleSide })));
  shade.position.y = -LAMP.cord - 0.1; lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10), new THREE.MeshBasicMaterial({ color: "#fff1c8" }));
  bulb.position.y = -LAMP.cord - 0.2; bulb.layers.set(NOINK); lamp.add(bulb);
  R.add(lamp);
  return { lamp, bulb, plates };
};
/** world position of the bulb for a lamp swing angle (rad, about the z axis): the shadow light source */
export const bulbAt = (swing: number): V3 => {
  const r = LAMP.cord + 0.2;
  return [LAMP.pivot[0] + Math.sin(swing) * r, LAMP.pivot[1] - Math.cos(swing) * r, LAMP.pivot[2]];
};
