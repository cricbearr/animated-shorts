// Golmaal Dham Society: the layout of the shared Lane B set (RETENTION.md 1a), in metres. Pure numbers, imported by
// society.ts (the geometry), story.ts (cameras) and cast.ts (where people stand). Next Lane B shorts copy this file
// and society.ts unchanged, so every short plays in the same place.
//
// One continuous space: a paved courtyard (x -11..11, z -9..9) closed on three sides by a G+2 housing block (back block
// facing +z, left and right wings facing the courtyard), with open galleries (common balconies) in front of the
// first- and second-floor doors, an outside staircase up the right wing, the kirana shop in the left wing, the
// secretary's office in the back block, a tea stall in the front-right corner, a water tank on the back roof, and the
// front compound wall with the gate under the curved GOLMAAL DHAM SOCIETY board. Outside the gate: the street.
export type V3 = [number, number, number];

/** floor-to-floor height, slab thickness, gallery depth */
export const FL = 3.2, SLAB = 0.22, GAL = 1.7;
/** courtyard bounds (facades of the back block at z0, of the wings at x0 / x1; compound wall at z1) */
export const YARD = { x0: -11, x1: 11, z0: -9, z1: 9 };
/** block depth behind each facade, roof height, parapet */
export const DEPTH = 5, ROOF = 3 * FL, PARAPET = 0.9;
/** gallery inner edges (railing line): back z, left x, right x */
export const GAL_Z = YARD.z0 + GAL, GAL_XL = YARD.x0 + GAL, GAL_XR = YARD.x1 - GAL;
/** gallery floor height of floor k (1, 2) */
export const galY = (k: number) => k * FL;

/** door centres along each facade (x for the back block, z for the wings) */
export const DOORS_BACK = [-8.4, -5.2, -1.8, 1.8, 5.2, 8.4];
export const DOORS_WING = [-5.6, -2.2, 1.2, 4.6];
export const DOOR_W = 1.0, DOOR_H = 2.15;
export type DoorId = { side: "back" | "left" | "right"; floor: number; at: number };
/** every door that can burst open (ground-floor shop / office openings are left out) */
export const ALL_DOORS: DoorId[] = [];
for (let fl = 0; fl < 3; fl++) {
  for (const x of DOORS_BACK) if (!(fl === 0 && x === 5.2)) ALL_DOORS.push({ side: "back", floor: fl, at: x });
  for (const z of DOORS_WING) {
    if (!(fl === 0 && (z === 1.2 || z === 4.6))) ALL_DOORS.push({ side: "left", floor: fl, at: z }); // the kirana shop takes z 1..5 on the ground
    ALL_DOORS.push({ side: "right", floor: fl, at: z });
  }
}
/** world position of a door's centre at the threshold (on the facade plane), and the outward normal */
export const doorAt = (d: DoorId): { c: V3; n: V3 } => {
  const y = d.floor * FL + DOOR_H / 2;
  if (d.side === "back") return { c: [d.at, y, YARD.z0], n: [0, 0, 1] };
  if (d.side === "left") return { c: [YARD.x0, y, d.at], n: [1, 0, 0] };
  return { c: [YARD.x1, y, d.at], n: [-1, 0, 0] };
};

// ---------------- the schemer's flat and his neighbour (first floor, back block) ----------------
export const HERO_DOOR: DoorId = { side: "back", floor: 1, at: -1.8 };
export const NEXT_DOOR: DoorId = { side: "back", floor: 1, at: 1.8 };
/** standing on the gallery just outside his door / the chair stack's spot beside it */
export const HERO_GAL: V3 = [-1.8, galY(1), YARD.z0 + 0.7];
export const STACK: V3 = [-3.55, galY(1), YARD.z0 + 0.75];

// ---------------- the kirana shop (left wing, ground floor) ----------------
/** opening in the left facade (z range), counter front edge x, the shopkeeper behind it, the customer spot */
export const SHOP = { z0: 1.0, z1: 5.0, h: 2.7, counterX: YARD.x0 + 0.55, depth: 3.4 };
export const SHOPKEEPER_AT: V3 = [YARD.x0 - 0.7, 0, 3.0];
export const CUSTOMER_AT: V3 = [YARD.x0 + 1.55, 0, 3.0];

// ---------------- the secretary's office (back block, ground floor) ----------------
export const OFFICE_DOOR: DoorId = { side: "back", floor: 0, at: 5.2 };
export const NOTICE_BOARD: V3 = [6.75, 1.55, YARD.z0 + 0.02];

// ---------------- the outside staircase (up the right wing, in the courtyard) ----------------
/** a straight flight against the right gallery: foot at z0 (y 0), top landing at z1 (y = FL) */
export const STAIR = { x0: GAL_XR - 1.35, x1: GAL_XR - 0.05, z0: 7.3, z1: 1.3, steps: 18 };
export const stairY = (z: number) => FL * Math.max(0, Math.min(1, (STAIR.z0 - z) / (STAIR.z0 - STAIR.z1)));

// ---------------- the tea stall, the gate, the water tank ----------------
export const TEA: V3 = [7.4, 0, 7.4];
export const GATE = { x0: -2.4, x1: 2.4, z: YARD.z1, boardY: 4.4 };
export const TANK = { x: 3.6, z: YARD.z0 - 2.6, r: 1.05, h: 1.75, base: ROOF + 0.5 };
/** the street outside the gate (runs along x), its far kerb, the houses beyond */
export const STREET = { z0: YARD.z1 + 2.5, z1: YARD.z1 + 10.5 };
