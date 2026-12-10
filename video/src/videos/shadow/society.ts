// The shared Lane B set, in BUILDING mode for `shadow` (RETENTION.md 1a, 2026-12-10: English signs only, no society
// name, no ₹; the gate stays out of frame). Originally the Golmaal Dham Society set (RETENTION.md 1a), built once with the first society short. The layout
// numbers are in layout.ts; next Lane B shorts copy this file and layout.ts unchanged and only add their own props.
// Look v2 (RETENTION.md 4c): every surface near a lens is a painter with relief (shared/surface.ts), anything near the
// lens is bevelled geometry (door frames, sills, railings, steps, counter), three depth layers (the courtyard, the
// block, the skyline of other buildings beyond the roofs).
// The doors are hinged groups (every door can burst open), the water tank is its own group (it can fly off the roof),
// and the gate board is an unlit curved sign face.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, lam, Batch, boxGeo, quad, prop, flatHouse } from "./build";
import { ctex } from "./paint";
import { plasterWall, pavingRelief, brickRelief, metalPlate, woodPanel, asphaltRelief, surf, surfRep, Surface } from "../../shared/surface";
import { NOINK } from "./ink";
import { Pen, INK } from "./toon";
import * as L from "./layout";
import { V3 } from "./layout";

// ---------------- materials ----------------
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const sm = (key: string, s: Surface, ru = 1, rv = 1, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => surf(surfRep(s, ru, rv), extra));
/** one colour per block (the society was painted wing by wing): peach back, mint left, butter right; maroon dado */
const WALLS = {
  back: () => plasterWall("socWallBack", "#f1bf94"),
  left: () => plasterWall("socWallLeft", "#b9dcc0"),
  right: () => plasterWall("socWallRight", "#f2d68c"),
  dado: () => plasterWall("socDado", "#8e3b3a"),
  slab: () => plasterWall("socSlab", "#d9d2c4"),
  comp: () => plasterWall("socCompound", "#ece2cc"),
};
const PAVING = () => pavingRelief("socPaving", ["#cbbfa8", "#bfb29a", "#d6cbb5", "#b5a88f", "#c7b9a0"], { cols: 6, rows: 6 });
const DOOR_COLS = ["#2f6aa8", "#8a3b2a", "#2f7a5a", "#c86a2a", "#5a4a8a", "#a8323a", "#3a6a7a", "#b08a2a"];

// ---------------- helpers ----------------
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.2, h / 2.2, d / 2.2)));
  b.add(g, m, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile), m);
const floorQ = (x0: number, x1: number, z0: number, z1: number, y: number, u: number, v: number) => quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v);
const tex = (key: string, cw: number, ch: number, draw: (p: Pen) => void) => ctex(key, cw, ch, (g) => draw(new Pen(g)));
/** an unlit sign face (reads in any light, RETENTION.md readability) on the NOINK layer */
export const signFace = (root: THREE.Object3D, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, yaw: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(key, cw, ch, draw), color: 0xe8e8e8, side: THREE.DoubleSide, alphaTest: 0.4 }));
  m.position.set(...at); m.rotation.y = yaw; m.layers.set(NOINK); root.add(m);
  return m;
};
/** a wall strip on a facade: `along` from a to b (horizontal), y from ya to yb, outward normal n; uv tiled every 2 m */
const facadeQ = (b: Batch, a: [number, number], c: [number, number], ya: number, yb: number, m: THREE.Material) => {
  const L2 = Math.hypot(c[0] - a[0], c[1] - a[1]);
  b.add(quad(V(a[0], ya, a[1]), V(c[0], ya, c[1]), V(c[0], yb, c[1]), V(a[0], yb, a[1]), L2 / 2, (yb - ya) / 2), m);
};

// ---------------- painted signs ----------------
const signPanel = (p: Pen, w: number, h: number, bg: string, edge: string) => {
  const g = p.g; g.fillStyle = edge; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(h * 0.06, h * 0.06, w - h * 0.12, h * 0.88);
};
const label = (p: Pen, s: string, x: number, y: number, size: number, col: string, font = "900") => {
  const g = p.g; g.font = `${font} ${size}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y);
};
/** the curved board over the gate: an arch band with the society's name (never spoken, RETENTION.md 1a) */
export const gateBoard = (p: Pen) => {
  const g = p.g, W = 1600, H = 560, cx = W / 2, R0 = 1180, R1 = 1420, cy = R1 + 40;
  const a0 = Math.PI * 1.5 - 0.6, a1 = Math.PI * 1.5 + 0.6;
  g.beginPath(); g.arc(cx, cy, R1, a0, a1); g.arc(cx, cy, R0, a1, a0, true); g.closePath();
  g.fillStyle = "#3a2318"; g.fill();
  g.beginPath(); g.arc(cx, cy, R1 - 22, a0 + 0.012, a1 - 0.012); g.arc(cx, cy, R0 + 22, a1 - 0.012, a0 + 0.012, true); g.closePath();
  g.fillStyle = "#f6d24a"; g.fill();
  const text = "MAPLE COURT", n = text.length, rText = (R0 + R1) / 2 - 6;
  g.font = "900 128px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  const span = 0.62, step = span / (n - 1);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 1.5 - span / 2 + i * step;
    g.save(); g.translate(cx + Math.cos(a) * rText, cy + Math.sin(a) * rText); g.rotate(a + Math.PI / 2);
    g.lineWidth = 14; g.strokeStyle = "#3a2318"; g.strokeText(text[i], 0, 0); g.fillStyle = "#c8323a"; g.fillText(text[i], 0, 0);
    g.restore();
  }
  void H; void INK;
};
const kiranaBoard = (p: Pen) => { signPanel(p, 1000, 220, "#2f7a5a", "#f6d24a"); label(p, "CORNER STORE", 500, 114, 120, "#fff3c4"); };
const creditSign = (p: Pen) => {
  signPanel(p, 520, 420, "#fff3c4", "#c8323a");
  label(p, "SHADOW", 260, 92, 76, "#c8323a"); label(p, "LIMIT", 260, 172, 76, "#c8323a");
  label(p, "2 METRES", 260, 290, 72, "#26408a");
};
const secretaryPlate = (p: Pen) => { signPanel(p, 720, 200, "#f6efdc", "#3a2318"); label(p, "LANDLORD", 360, 104, 104, "#26408a"); };
const liftSign = (p: Pen) => {
  signPanel(p, 560, 360, "#f6efdc", "#3a2318");
  label(p, "NO FIBBING", 280, 110, 80, "#c8323a"); label(p, "ON THE", 280, 196, 64, "#3a2318"); label(p, "STAIRS", 280, 276, 84, "#3a2318");
};
const noticeBoardTex = (p: Pen) => {
  const g = p.g; g.fillStyle = "#6a4228"; g.fillRect(0, 0, 640, 440); g.fillStyle = "#c9a26a"; g.fillRect(22, 22, 596, 396);
  const papers: [number, number, number, number, string][] = [[50, 50, 170, 210, "#f6efdc"], [240, 70, 160, 140, "#fff3c4"], [420, 46, 170, 190, "#f2e2c4"], [70, 280, 230, 120, "#e8f0f6"], [330, 250, 250, 150, "#f6efdc"]];
  for (const [x, y, w, h, c] of papers) {
    g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = "rgba(60,40,40,.55)";
    for (let k = 0; k < 5; k++) g.fillRect(x + 14, y + 24 + k * (h / 6), w * (0.5 + 0.4 * ((k * 7 + x) % 5) / 5), 6);
    g.fillStyle = "#c8323a"; g.beginPath(); g.arc(x + w / 2, y + 8, 7, 0, 7); g.fill();
  }
};

// ---------------- the set ----------------
export type Door = { g: THREE.Group; id: L.DoorId; hinge: number };
export type SocietySet = { doors: Door[]; tank: THREE.Group; gateL: THREE.Group; gateR: THREE.Group; board: THREE.Mesh };

/** one hinged door: a group at the hinge, the panel swings outward (+ local z) by rotating about y */
const makeDoor = (R: THREE.Object3D, id: L.DoorId, i: number): Door => {
  const { c, n } = L.doorAt(id), w = L.DOOR_W, h = L.DOOR_H;
  const g = new THREE.Group(), db = new Batch();
  const yaw = Math.atan2(n[0], n[2]);
  // hinge on the door's left edge seen from the courtyard
  const right: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
  g.position.set(c[0] - right[0] * w / 2 + n[0] * 0.05, id.floor * L.FL, c[2] - right[2] * w / 2 + n[2] * 0.05);
  g.rotation.y = yaw;
  const pc = DOOR_COLS[i % DOOR_COLS.length], panel = lam("doorPanel" + pc, () => surf(woodPanel("socDoor" + pc, pc, { panels: 2 })));
  bevel(db, 0.02, 0.02, -0.025, w - 0.02, h - 0.02, 0.025, panel, 0.015);
  db.add(new THREE.SphereGeometry(0.035, 8, 6), col("doorKnob", "#d8b24a"), new THREE.Matrix4().makeTranslation(w - 0.12, 1.0, 0.05));
  // a nameplate and, on some doors, a painted swastika-free auspicious toran strip (simple coloured triangles)
  bevel(db, w / 2 - 0.14, 1.62, 0.025, w / 2 + 0.14, 1.72, 0.035, col("namePlate", "#e8d8a8"), 0.008);
  db.build(g, true);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
  R.add(g);
  return { g, id, hinge: yaw };
};

export const buildSociety = (R: THREE.Object3D): SocietySet => {
  const walls = new Batch(), b = new Batch(), fine = new Batch();
  const { x0, x1, z0, z1 } = L.YARD, D = L.DEPTH, top = L.ROOF;
  const wallM = { back: sm("socWallBackM", WALLS.back()), left: sm("socWallLeftM", WALLS.left()), right: sm("socWallRightM", WALLS.right()) };
  const dadoM = sm("socDadoM", WALLS.dado()), slabM = sm("socSlabM", WALLS.slab()), compM = sm("socCompM", WALLS.comp());
  const trim = col("socTrim", "#f4efe2"), rail = col("socRail", "#2f6a4a"), dark = col("socDoorway", "#2a1e26");
  const glass = new THREE.MeshBasicMaterial({ color: "#3a5a7a" });

  // ---- courtyard floor, a drain line, the road outside ----
  b.add(floorQ(x0 - D, x1 + D, z0 - D, z1, 0.0, (x1 - x0 + 2 * D) / 2, (z1 - z0 + D) / 2), sm("socPavingM", PAVING()));
  box(b, x0 + 0.2, -0.02, z1 - 0.65, x1 - 0.2, 0.03, z1 - 0.4, col("socDrain", "#8a8070"));

  // ---- the three blocks: facade, side caps, roof slab + parapet ----
  type Face = { key: "back" | "left" | "right"; a: [number, number]; c: [number, number]; n: [number, number] };
  const faces: Face[] = [
    { key: "back", a: [x0, z0], c: [x1, z0], n: [0, 1] },
    { key: "left", a: [x0, z1], c: [x0, z0], n: [1, 0] },
    { key: "right", a: [x1, z0], c: [x1, z1], n: [-1, 0] },
  ];
  for (const F of faces) {
    // the facade from the ground to the roof, a maroon dado on the ground floor (the kirana opening is cut in the left one)
    if (F.key === "left") {
      for (const [ya, yb, m] of [[0, 0.9, dadoM], [0.9, top, wallM.left]] as const) {
        facadeQ(walls, [x0, z1], [x0, L.SHOP.z1], ya, yb, m); facadeQ(walls, [x0, L.SHOP.z0], [x0, z0], ya, yb, m);
        if (yb > L.SHOP.h) facadeQ(walls, [x0, L.SHOP.z1], [x0, L.SHOP.z0], Math.max(ya, L.SHOP.h), yb, m);
      }
    } else {
      facadeQ(walls, F.a, F.c, 0, 0.9, dadoM); facadeQ(walls, F.a, F.c, 0.9, top, wallM[F.key]);
    }
    // floor bands (slab edges) along the facade between floors
    for (let fl = 1; fl <= 3; fl++) {
      const y = fl * L.FL;
      if (F.key === "back") bevel(b, x0, y - 0.18, z0 - 0.02, x1, y + 0.06, z0 + 0.12, trim, 0.02);
      if (F.key === "left") bevel(b, x0 - 0.02, y - 0.18, z0, x0 + 0.12, y + 0.06, z1, trim, 0.02);
      if (F.key === "right") bevel(b, x1 - 0.12, y - 0.18, z0, x1 + 0.02, y + 0.06, z1, trim, 0.02);
    }
  }
  // block volumes behind the facades (seen from the roof crane and the far shots)
  // (outer walls only: a solid volume would close the kirana opening and the doorways)
  facadeQ(walls, [x1 + D, z0 - D], [x0 - D, z0 - D], 0, top, wallM.back);          // back of the back block
  facadeQ(walls, [x0 - D, z0 - D], [x0 - D, z1], 0, top, wallM.left);              // outer side of the left wing
  facadeQ(walls, [x1 + D, z1], [x1 + D, z0 - D], 0, top, wallM.right);             // outer side of the right wing
  facadeQ(walls, [x0 - D, z1], [x0, z1], 0, top, wallM.left);                      // the wings' front ends (seen from the street)
  facadeQ(walls, [x1, z1], [x1 + D, z1], 0, top, wallM.right);
  facadeQ(walls, [x0, z0], [x0 - D, z0], 0, top, wallM.left);                      // inner corners above the back block line
  facadeQ(walls, [x1 + D, z0], [x1, z0], 0, top, wallM.right);
  // roof slabs + parapets (the back roof carries the water tank)
  b.add(floorQ(x0 - D, x1 + D, z0 - D, z0, top + 0.01, (x1 - x0 + 2 * D) / 2, D / 2), slabM);
  b.add(floorQ(x0 - D, x0, z0, z1, top + 0.01, D / 2, (z1 - z0) / 2), slabM);
  b.add(floorQ(x1, x1 + D, z0, z1, top + 0.01, D / 2, (z1 - z0) / 2), slabM);
  bevel(b, x0 - D, top, z0 - 0.15, x1 + D, top + L.PARAPET, z0 + 0.1, slabM, 0.03);
  bevel(b, x0 - 0.1, top, z0, x0 + 0.15, top + L.PARAPET, z1, slabM, 0.03);
  bevel(b, x1 - 0.15, top, z0, x1 + 0.1, top + L.PARAPET, z1, slabM, 0.03);

  // ---- galleries on floors 1 and 2: slab, soffit, columns, parapet + railing bars, clothes lines, plants ----
  const barGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.62, 6);
  for (const k of [1, 2]) {
    const y = L.galY(k);
    // back gallery
    bevel(b, x0, y - L.SLAB, z0, x1, y, L.GAL_Z, slabM, 0.03);
    bevel(b, x0, y, L.GAL_Z - 0.12, x1, y + 0.32, L.GAL_Z, slabM, 0.02);                 // low parapet
    bevel(fine, x0, y + 0.92, L.GAL_Z - 0.1, x1, y + 0.98, L.GAL_Z + 0.01, rail, 0.015);   // top rail
    for (let x = x0 + 0.2; x < x1; x += 0.22) fine.add(barGeo, rail, new THREE.Matrix4().makeTranslation(x, y + 0.62, L.GAL_Z - 0.05));
    // left + right galleries
    for (const s of [-1, 1]) {
      const xin = s < 0 ? L.GAL_XL : L.GAL_XR, xout = s < 0 ? x0 : x1;
      bevel(b, Math.min(xin, xout), y - L.SLAB, L.GAL_Z, Math.max(xin, xout), y, z1 - 0.4, slabM, 0.03);
      const xr0 = s < 0 ? xin - 0.12 : xin, xr1 = s < 0 ? xin : xin + 0.12;
      // the right gallery opens where the stair lands (floor 1)
      const segs: [number, number][] = s > 0 && k === 1 ? [[L.GAL_Z, L.STAIR.z1 - 0.1], [L.STAIR.z1 + 1.3, z1 - 0.4]] : [[L.GAL_Z, z1 - 0.4]];
      for (const [za, zb] of segs) {
        bevel(b, xr0, y, za, xr1, y + 0.32, zb, slabM, 0.02);
        bevel(fine, xr0 + (s < 0 ? -0.01 : 0.02), y + 0.92, za, xr1 + (s < 0 ? 0.01 : 0), y + 0.98, zb, rail, 0.015);
        for (let z = za + 0.15; z < zb; z += 0.22) fine.add(barGeo, rail, new THREE.Matrix4().makeTranslation(xin + s * -0.05, y + 0.62, z));
      }
      // end wall of the wing gallery at the front
      bevel(b, Math.min(xin, xout), y - L.SLAB, z1 - 0.55, Math.max(xin, xout), y + 1.2, z1 - 0.4, wallM[s < 0 ? "left" : "right"], 0.02);
    }
  }
  // columns under the galleries (ground floor arcade), every 3.6 m
  const colM = slabM;
  for (let x = x0 + 0.6; x <= x1 - 0.6; x += 3.4) bevel(b, x - 0.15, 0, L.GAL_Z - 0.3, x + 0.15, L.FL - L.SLAB, L.GAL_Z, colM, 0.03);
  for (const s of [-1, 1]) for (let z = z0 + 2.4; z <= z1 - 0.8; z += 3.4) {
    if (s < 0 && z > L.SHOP.z0 - 0.6 && z < L.SHOP.z1 + 0.6) continue; // keep the kirana counter clear (the shop shots look past here)
    const xin = s < 0 ? L.GAL_XL : L.GAL_XR;
    bevel(b, xin - (s < 0 ? 0.3 : 0), 0, z - 0.15, xin + (s < 0 ? 0 : 0.3), L.FL - L.SLAB, z + 0.15, colM, 0.03);
  }

  // ---- doors (hinged groups), doorways behind them, frames; windows with grills between doors ----
  const doors: Door[] = [];
  L.ALL_DOORS.forEach((id, i) => {
    const { c, n } = L.doorAt(id), yaw = Math.atan2(n[0], n[2]), r: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)], y0 = id.floor * L.FL;
    // the dark doorway (seen when the door swings open)
    const dw = new THREE.Mesh(new THREE.PlaneGeometry(L.DOOR_W, L.DOOR_H), dark);
    dw.position.set(c[0] + n[0] * 0.012, y0 + L.DOOR_H / 2, c[2] + n[2] * 0.012); dw.rotation.y = yaw; R.add(dw);
    // frame: two jambs + head, bevelled, standing proud of the wall
    const fx = (u: number, v: number, w: number): V3 => [c[0] + r[0] * u + n[0] * w, y0 + v, c[2] + r[2] * u + n[2] * w];
    const jamb = (u: number) => { const p = fx(u, 0, 0); const q = fx(u + 0.12, L.DOOR_H + 0.12, 0.12); bevel(b, Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2]), Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2]), trim, 0.015); };
    jamb(-L.DOOR_W / 2 - 0.12); jamb(L.DOOR_W / 2);
    { const p = fx(-L.DOOR_W / 2 - 0.12, L.DOOR_H, 0), q = fx(L.DOOR_W / 2 + 0.12, L.DOOR_H + 0.14, 0.14); bevel(b, Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2]), Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2]), trim, 0.015); }
    doors.push(makeDoor(R, id, i));
    // a window with a green grill to the right of every door (where there is room)
    const wu = 1.5, wy = y0 + 1.0, ww = 0.9, wh = 1.1;
    const room = id.side === "back" ? Math.abs(id.at + wu) < x1 - 0.8 : Math.abs(id.at + wu * (id.side === "left" ? -1 : 1)) < z1 - 1.2;
    if (!room) return;
    const wc = fx(wu, wy - y0 + wh / 2, 0.01);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glass); pane.position.set(...wc); pane.rotation.y = yaw; R.add(pane);
    for (const [u0, v0, u1, v1] of [[-ww / 2 - 0.08, -0.08, ww / 2 + 0.08, 0], [-ww / 2 - 0.08, wh, ww / 2 + 0.08, wh + 0.08], [-ww / 2 - 0.08, 0, -ww / 2, wh], [ww / 2, 0, ww / 2 + 0.08, wh]]) {
      const p = fx(wu + u0, wy - y0 + v0, 0), q = fx(wu + u1, wy - y0 + v1, 0.1);
      bevel(b, Math.min(p[0], q[0]), p[1], Math.min(p[2], q[2]), Math.max(p[0], q[0]), q[1], Math.max(p[2], q[2]), trim, 0.01);
    }
    for (let k = 1; k < 5; k++) { const p = fx(wu - ww / 2 + (k * ww) / 5, wy - y0, 0.06); fine.add(new THREE.CylinderGeometry(0.012, 0.012, wh, 5), rail, new THREE.Matrix4().makeTranslation(p[0], p[1] + wh / 2, p[2])); }
    const sill = fx(wu, wy - y0 - 0.08, 0.08);
    // a potted tulsi / plant on some sills, an AC box on others
    if (i % 3 === 0) b.add(new THREE.CylinderGeometry(0.11, 0.08, 0.18, 10), col("socPot", "#c8643f"), new THREE.Matrix4().makeTranslation(sill[0] + n[0] * 0.05, sill[1] + 0.09, sill[2] + n[2] * 0.05));
    if (i % 5 === 2) bevel(b, sill[0] - 0.35, y0 + 2.35, sill[2] - 0.05, sill[0] + 0.35, y0 + 2.75, sill[2] + 0.05 + Math.abs(n[2]) * 0.25 + Math.abs(n[0]) * 0, col("socAC", "#ecebe6"), 0.03);
  });

  // ---- clothes lines on the galleries (saris and shirts on a string between columns) ----
  const cloths = ["#e2453c", "#f6d24a", "#3f8ad0", "#f2e2c4", "#c25a7a", "#6ab04c", "#7a5aa8", "#f08a2c"];
  let ci = 0;
  for (const k of [1, 2]) {
    const y = L.galY(k) + 2.1;
    for (const [xa, xb] of [[-10.2, -6.2], [3.4, 7.4]] as const) {
      fine.add(new THREE.CylinderGeometry(0.006, 0.006, xb - xa, 4).rotateZ(Math.PI / 2), col("socString", "#e8e2d4"), new THREE.Matrix4().makeTranslation((xa + xb) / 2, y, L.GAL_Z - 0.2));
      for (let x = xa + 0.25; x < xb - 0.3; x += 0.55 + 0.1 * (ci % 3)) {
        const h = 0.45 + 0.35 * ((ci * 7) % 5) / 5, w = 0.32 + 0.12 * (ci % 2);
        const cm = new THREE.MeshLambertMaterial({ color: cloths[ci++ % cloths.length], side: THREE.DoubleSide });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cm); m.position.set(x, y - h / 2 - 0.01, L.GAL_Z - 0.2); m.castShadow = true; m.layers.set(NOINK); R.add(m);
      }
    }
  }

  // ---- the kirana shop (left wing, ground floor): opening, inside walls, counter, shelves with jars, shutter, signs ----
  {
    const { z0: sz0, z1: sz1, h: sh, depth: sd } = L.SHOP, xi = x0 - sd;
    const inner = sm("socShopWallM", plasterWall("socShopWall", "#e9dcc0"));
    walls.add(quad(V(xi, 0, sz1), V(xi, 0, sz0), V(xi, sh, sz0), V(xi, sh, sz1), (sz1 - sz0) / 2, sh / 2), inner);           // back wall
    walls.add(quad(V(xi, 0, sz0), V(x0, 0, sz0), V(x0, sh, sz0), V(xi, sh, sz0), sd / 2, sh / 2), inner);                      // side walls
    walls.add(quad(V(x0, 0, sz1), V(xi, 0, sz1), V(xi, sh, sz1), V(x0, sh, sz1), sd / 2, sh / 2), inner);
    walls.add(quad(V(xi, sh, sz1), V(x0, sh, sz1), V(x0, sh, sz0), V(xi, sh, sz0)), col("socShopCeil", "#d8ccb0"));
    const wood = sm("socCounterM", woodPanel("socCounter", "#9a6a42", { panels: 3 }));
    bevel(b, x0 - 0.15, 0, sz0 + 0.25, L.SHOP.counterX, 0.82, sz1 - 0.25, wood, 0.03);                                       // counter
    bevel(b, x0 - 0.2, 0.82, sz0 + 0.2, L.SHOP.counterX + 0.05, 0.88, sz1 - 0.2, col("socCounterTop", "#e8dcc0"), 0.015);
    // glass jars on the counter (sweets, biscuits), a weighing scale
    const jarCols = ["#e2453c", "#f6d24a", "#f08a2c", "#6ab04c", "#c25a7a"];
    for (let k = 0; k < 5; k++) {
      const z = sz0 + 0.55 + k * 0.32;
      b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 12), col("socJar" + k, jarCols[k]), new THREE.Matrix4().makeTranslation(x0 + 0.2, 1.0, z));
      b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 12), col("socJarLid", "#e8e2d4"), new THREE.Matrix4().makeTranslation(x0 + 0.2, 1.15, z));
    }
    // shelves on the back wall with boxes and packets
    for (let k = 0; k < 4; k++) {
      const y = 0.55 + k * 0.5;
      bevel(b, xi + 0.02, y, sz0 + 0.2, xi + 0.45, y + 0.04, sz1 - 0.2, wood, 0.01);
      for (let j = 0; j < 9; j++) {
        const z = sz0 + 0.35 + j * 0.38, hh = 0.2 + 0.18 * (((j + k) * 5) % 4) / 4;
        bevel(b, xi + 0.06, y + 0.04, z, xi + 0.36, y + 0.04 + hh, z + 0.26, col("socBox" + ((j + k) % 6), ["#e2453c", "#f6d24a", "#3f8ad0", "#6ab04c", "#f08a2c", "#c25a7a"][(j + k) % 6]), 0.01);
      }
    }
    // sacks of rice / sugar in front of the counter
    for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.28, 12, 10).scale(1, 1.25, 0.9), col("socSack", "#e8dcc0"), new THREE.Matrix4().makeTranslation(x0 + 0.5 + 0.1 * k, 0.32, sz1 + 0.55 + 0.5 * k));
    // rolled-up shutter at the top of the opening
    box(b, x0 - 0.05, sh - 0.02, sz0, x0 + 0.25, sh + 0.32, sz1, sm("socShutterM", metalPlate("socShutter", "#8a8f96")));
    signFace(R, "kiranaBoard", 1000, 220, kiranaBoard, [x0 + 0.27, sh + 0.55, (sz0 + sz1) / 2], 2.8, 0.62, Math.PI / 2);
    signFace(R, "creditSign", 520, 420, creditSign, [x0 + 0.02, 1.85, sz1 + 0.6], 0.62, 0.5, Math.PI / 2);
  }

  // ---- the secretary's office: nameplate over the door, the notice board ----
  {
    const od = L.doorAt(L.OFFICE_DOOR);
    const dw = new THREE.Mesh(new THREE.PlaneGeometry(L.DOOR_W + 0.3, L.DOOR_H), dark); dw.position.set(od.c[0], L.DOOR_H / 2, z0 + 0.012); R.add(dw);
    const office = new Batch();
    bevel(office, od.c[0] - 0.65, 0, z0, od.c[0] + 0.65, L.DOOR_H + 0.2, z0 + 0.1, trim, 0.02);
    office.build(R);
    const glassDoor = new THREE.Mesh(new THREE.PlaneGeometry(L.DOOR_W + 0.2, L.DOOR_H - 0.1), new THREE.MeshBasicMaterial({ color: "#6a8aa0" }));
    glassDoor.position.set(od.c[0], L.DOOR_H / 2, z0 + 0.105); R.add(glassDoor);
    signFace(R, "secretaryPlate", 720, 200, secretaryPlate, [od.c[0], L.DOOR_H + 0.42, z0 + 0.06], 1.2, 0.33, 0);
    signFace(R, "noticeBoard", 640, 440, noticeBoardTex, L.NOTICE_BOARD, 1.1, 0.76, 0);
    // a bench outside the office
    const bw = sm("socBenchM", woodPanel("socBench", "#8a5a34", { panels: 4 }));
    bevel(b, 6.3, 0.42, z0 + 0.35, 7.9, 0.48, z0 + 0.8, bw, 0.02);
    for (const x of [6.4, 7.7]) bevel(b, x, 0, z0 + 0.4, x + 0.08, 0.42, z0 + 0.75, col("socBenchLeg", "#3a2a22"), 0.01);
  }

  // ---- the outside staircase (right side): steps, stringers, a handrail, the LIFT OUT OF ORDER sign ----
  {
    const S = L.STAIR, n = S.steps, run = (S.z0 - S.z1) / n, rise = L.FL / n;
    const stepM = sm("socStepM", plasterWall("socStep", "#cfc6b4"));
    for (let i = 0; i < n; i++) {
      const za = S.z0 - i * run, y = (i + 1) * rise;
      bevel(b, S.x0, 0, za - run, S.x1, y, za, stepM, 0.015);
      bevel(fine, S.x0 - 0.02, y - 0.03, za - run - 0.02, S.x1 + 0.02, y + 0.01, za - run + 0.06, col("socNosing", "#8e3b3a"), 0.008);
    }
    const hr0 = V(S.x0 + 0.05, 0.95, S.z0), hr1 = V(S.x0 + 0.05, L.FL + 0.95, S.z1);
    const len = hr0.distanceTo(hr1), mid = hr0.clone().add(hr1).multiplyScalar(0.5);
    const hrGeo = new THREE.CylinderGeometry(0.03, 0.03, len, 8);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), hr1.clone().sub(hr0).normalize());
    fine.add(hrGeo, rail, new THREE.Matrix4().compose(mid, q, V(1, 1, 1)));
    for (let i = 0; i <= n; i += 3) { const z = S.z0 - i * run, y = i * rise; fine.add(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 6), rail, new THREE.Matrix4().makeTranslation(S.x0 + 0.05, y + 0.48, z)); }
    signFace(R, "liftSign", 560, 360, liftSign, [L.GAL_XR + 0.02, 1.6, S.z0 + 0.7], 0.62, 0.4, -Math.PI / 2);
  }

  // ---- tea stall in the front-right corner: cart, kettle, glasses, a little roof ----
  {
    const [tx, , tz] = L.TEA, cart = sm("socCartM", woodPanel("socCart", "#b5653f", { panels: 3 }));
    bevel(b, tx - 0.8, 0.25, tz - 0.4, tx + 0.8, 0.95, tz + 0.4, cart, 0.03);
    for (const dx of [-0.6, 0.6]) b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14).rotateX(Math.PI / 2), col("socWheel", "#2a2a2e"), new THREE.Matrix4().makeTranslation(tx + dx, 0.22, tz + 0.43));
    b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 14), sm("socKettleM", metalPlate("socKettle", "#c9ced6")), new THREE.Matrix4().makeTranslation(tx - 0.35, 1.1, tz));
    for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 8), col("socChaiGlass", "#e8c9a0"), new THREE.Matrix4().makeTranslation(tx + 0.1 + 0.09 * k, 1.0, tz + 0.15));
    for (const [dx, dz] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) bevel(b, tx + dx - 0.02, 0.95, tz + dz - 0.02, tx + dx + 0.02, 2.0, tz + dz + 0.02, col("socPole", "#3a2a22"), 0.005);
    bevel(b, tx - 1.0, 2.0, tz - 0.6, tx + 1.0, 2.06, tz + 0.6, col("socAwning", "#d8423a"), 0.02);
    for (let k = 0; k < 3; k++) bevel(b, tx - 1.6 + k * 0.5, 0, tz - 1.2, tx - 1.25 + k * 0.5, 0.42, tz - 0.9, col("socStool", "#3f6aa8"), 0.02);
  }

  // ---- courtyard dressing: a neem tree in a round planter, parked bicycles, a water pipe, potted plants ----
  b.add(new THREE.CylinderGeometry(1.15, 1.25, 0.5, 20).translate(-5.6, 0.25, 2.2), sm("socPlanterM", brickRelief("socPlanter", ["#b8644f", "#a8583f", "#c87a5a"])));
  prop(b, {}, "tree_oak", -5.6, 0.5, 2.2, 6.2);
  for (const [x, z] of [[-9.6, -6.6], [9.5, -6.4], [-7.3, -7.9], [6.2, -7.9]] as const) {
    b.add(new THREE.CylinderGeometry(0.28, 0.2, 0.42, 14).translate(x, 0.21, z), col("socBigPot", "#c8643f"));
    prop(b, {}, "plant_bushDetailed", x, 0.42, z, 0.85);
  }
  for (const k of [0, 1]) {
    const bx = -2.2 + k * 0.7, bz = 7.8;
    for (const dz of [-0.45, 0.45]) b.add(new THREE.TorusGeometry(0.3, 0.025, 6, 20).rotateY(Math.PI / 2), col("socTyre", "#2a2a2e"), new THREE.Matrix4().makeTranslation(bx, 0.32, bz + dz));
    bevel(b, bx - 0.02, 0.3, bz - 0.45, bx + 0.02, 0.72, bz + 0.45, col("socCycle" + k, k ? "#c8323a" : "#2f6aa8"), 0.01);
  }
  // a down pipe on each facade
  for (const x of [-10.6, 10.6]) fine.add(new THREE.CylinderGeometry(0.05, 0.05, top, 8), col("socPipe", "#8a8f96"), new THREE.Matrix4().makeTranslation(x, top / 2, z0 + 0.1));

  // ---- the front compound wall with the gate, the curved board ----
  const cwH = 1.9;
  bevel(b, x0 - D, 0, z1, GATE_L(), cwH, z1 + 0.3, compM, 0.03);
  bevel(b, GATE_R(), 0, z1, x1 + D, cwH, z1 + 0.3, compM, 0.03);
  bevel(b, x0 - D, cwH, z1 - 0.03, GATE_L(), cwH + 0.1, z1 + 0.33, trim, 0.02);
  bevel(b, GATE_R(), cwH, z1 - 0.03, x1 + D, cwH + 0.1, z1 + 0.33, trim, 0.02);
  for (const gx of [L.GATE.x0 - 0.45, L.GATE.x1]) {
    bevel(b, gx, 0, z1 - 0.1, gx + 0.45, L.GATE.boardY + 0.3, z1 + 0.4, compM, 0.03);
    bevel(b, gx - 0.05, L.GATE.boardY + 0.3, z1 - 0.15, gx + 0.5, L.GATE.boardY + 0.45, z1 + 0.45, trim, 0.02);
  }
  const board = signFace(R, "gateBoard", 1600, 560, gateBoard, [0, L.GATE.boardY + 0.55, z1 + 0.15], 6.6, 2.3, 0);
  // two iron gate leaves, swung open inward (groups so a chase can bang them)
  const gateLeaf = (sx: number) => {
    const g = new THREE.Group(), gb = new Batch(), w = (L.GATE.x1 - L.GATE.x0) / 2, iron = sm("socGateM", metalPlate("socGate", "#2f4a5a"));
    bevel(gb, 0, 0.1, -0.03, w * sx, 0.18, 0.03, iron, 0.01); bevel(gb, 0, 1.75, -0.03, w * sx, 1.83, 0.03, iron, 0.01);
    for (let k = 0; k <= 8; k++) gb.add(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 6), iron, new THREE.Matrix4().makeTranslation((k / 8) * w * sx, 0.95, 0));
    gb.build(g); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.matrixAutoUpdate = true; m.layers.set(NOINK); } });
    g.position.set(sx < 0 ? L.GATE.x0 : L.GATE.x1, 0, z1 + 0.05); g.rotation.y = sx * -1.25;
    R.add(g); return g;
  };
  const gateL = gateLeaf(1), gateR = gateLeaf(-1);

  // ---- the water tank on the back roof: a black ribbed drum on a brick platform (its own group, it flies off) ----
  const tank = new THREE.Group();
  {
    const tb = new Batch(), T = L.TANK, black = col("socTank", "#2a2a30");
    tb.add(new THREE.CylinderGeometry(T.r, T.r, T.h, 28), black, new THREE.Matrix4().makeTranslation(0, T.h / 2, 0));
    for (let k = 1; k < 5; k++) tb.add(new THREE.TorusGeometry(T.r + 0.012, 0.03, 6, 28).rotateX(Math.PI / 2), col("socTankRib", "#3a3a42"), new THREE.Matrix4().makeTranslation(0, (k * T.h) / 5, 0));
    tb.add(new THREE.SphereGeometry(T.r, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.25, 1), black, new THREE.Matrix4().makeTranslation(0, T.h, 0));
    tb.add(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 16), col("socTankLid", "#3a3a42"), new THREE.Matrix4().makeTranslation(0, T.h + 0.27, 0));
    tb.add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8).rotateZ(Math.PI / 2), col("socPipe", "#8a8f96"), new THREE.Matrix4().makeTranslation(T.r + 0.35, 0.25, 0));
    tb.build(tank); tank.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.matrixAutoUpdate = true; });
    tank.position.set(T.x, T.base, T.z); R.add(tank);
    bevel(b, T.x - 1.3, top, T.z - 1.3, T.x + 1.3, T.base, T.z + 1.3, sm("socPlatformM", brickRelief("socPlatform", ["#b8644f", "#a8583f", "#c87a5a", "#9a5040"])), 0.03);
  }
  // roof clutter: a stair head-room, old chairs, a dish of drying red chillies
  bevel(b, -7.5, top, z0 - 4.2, -4.8, top + 2.4, z0 - 1.6, wallM.back, 0.03);
  b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 20), col("socChilli", "#c8323a"), new THREE.Matrix4().makeTranslation(-1.5, top + 0.05, z0 - 2.0));

  // ---- the street outside the gate + houses across it + the skyline layer beyond the roofs ----
  {
    const road = sm("socRoadM", asphaltRelief("socAsphalt"));
    b.add(floorQ(-60, 60, L.STREET.z0, L.STREET.z1, 0.0, 30, 2), road);
    b.add(floorQ(-60, 60, z1 + 0.3, L.STREET.z0, 0.01, 30, 1), sm("socFootM", PAVING(), 1, 1));
    b.add(floorQ(-60, 60, L.STREET.z1, L.STREET.z1 + 40, 0.01, 30, 10), sm("socPlazaM", pavingRelief("socPlaza", ["#c9b9a0", "#bba98e", "#d3c4ab", "#b09c80"], { cols: 5, rows: 5 })));
    for (let x = -36; x <= 36; x += 9) flatHouse(b, x, L.STREET.z1 + 12, Math.PI, 8.2, 6, 7 + ((x + 36) % 3) * 2.2, Math.abs(x / 9) | 0, 1, false);
    // skyline: taller flats beyond the society on three sides
    for (let i = 0; i < 9; i++) flatHouse(b, -32 + i * 8, z0 - D - 14, 0, 7.4, 6, 12 + (i % 3) * 4, i + 3, 1, false);
    for (let i = 0; i < 4; i++) { flatHouse(b, x0 - D - 12, -8 + i * 7, Math.PI / 2, 6.4, 6, 11 + (i % 2) * 5, i + 1, 1, false); flatHouse(b, x1 + D + 12, -8 + i * 7, -Math.PI / 2, 6.4, 6, 10 + (i % 3) * 4, i + 5, 1, false); }
    for (let x = -40; x <= 40; x += 10) prop(b, {}, "tree_fat", x + 3, 0, L.STREET.z1 + 9, 5 + (Math.abs(x) % 3));
    const post = col("socLampPost", "#2f3446");
    for (let x = -20; x <= 20; x += 10) fine.add(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 10), post, new THREE.Matrix4().makeTranslation(x + 4, 2.2, L.STREET.z1 + 0.6));
  }

  walls.build(R, true); b.build(R, true);
  const fineG = new THREE.Group(); fine.build(fineG, true); fineG.traverse((o) => o.layers.set(NOINK)); R.add(fineG);
  return { doors, tank, gateL, gateR, board };
};
const GATE_L = () => L.GATE.x0 - 0.45, GATE_R = () => L.GATE.x1 + 0.45;

/** swing every door open by k (0 = shut, 1 = wide open, may overshoot) */
export const setDoors = (S: SocietySet, k: (d: Door, i: number) => number) => {
  S.doors.forEach((d, i) => { d.g.rotation.y = d.hinge - Math.max(0, k(d, i)) * 1.75; });
};
void ctex;
