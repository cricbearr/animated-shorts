// Set dressing for "The Stick That Caught a Thief" (RETENTION.md §4e, from the 2026-12-12 frame study of the
// reference's railroad short): the reference never leaves a near surface bare. Its ballast is hundreds of real stones,
// its sleepers have grain, every interior has a beamed ceiling, lamps with glow, props on every table, and light you can
// see (sun shafts, smoke, sparks). These builders give our palace the same density:
//   petals     rose petals scattered over a floor area (real curved geometry, two reds and a pink)
//   diya       a clay floor lamp with a live flame (glow + light pool)
//   standLamp  a brass standing lamp (base, turned stem, dish) with a live flame: reads as a lamp from a low lens, where
//              the floor diya's silhouette read as a dark fish (draft 3)
//   blindArch  a cusped marble arch frame on a wall with a carved relief panel recessed inside it
//   dadoPanels carved marble panels with frames along a wall's dado
//   coffer     a painted coffered ceiling texture
//   Motes      dust motes drifting inside the light shafts (additive points, animated per frame)
//   Smoke      incense smoke puffs rising from a burner (animated sprites)
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Batch, lam } from "./build";
import { ctex } from "./paint";
import { carvedPanel, surf } from "../../shared/surface";
import { NOINK } from "./ink";

type V3 = [number, number, number];
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const glowTex = () => ctex("softGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const poolTex = () => ctex("lampPool", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.6, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

/** n rose petals scattered in the rectangle (x0..x1, z0..z1) on a floor at height y; avoid() can veto a spot */
export const petals = (b: Batch, x0: number, x1: number, z0: number, z1: number, y: number, n: number, seed = 1, avoid?: (x: number, z: number) => boolean) => {
  const mats = [col("petalR", "#c8203a"), col("petalD", "#9a1830"), col("petalP", "#e86a8a")];
  const geo = new THREE.SphereGeometry(0.03, 7, 4, 0, Math.PI * 2, 0, Math.PI * 0.32).scale(1, 0.35, 0.7);
  for (let i = 0; i < n; i++) {
    // clumped: most petals near a few drift centres, the rest strays
    const c = Math.floor(hh(i, seed) * 6), cx = x0 + (x1 - x0) * hh(c, seed + 3), cz = z0 + (z1 - z0) * hh(c, seed + 5);
    const stray = hh(i, seed + 7) < 0.35, r = stray ? 1 : 0.18 + 0.25 * hh(i, seed + 9);
    const x = stray ? x0 + (x1 - x0) * hh(i, seed + 11) : cx + (hh(i, seed + 13) - 0.5) * 2 * r * (x1 - x0) * 0.3;
    const z = stray ? z0 + (z1 - z0) * hh(i, seed + 17) : cz + (hh(i, seed + 19) - 0.5) * 2 * r * (z1 - z0) * 0.3;
    if (x < x0 || x > x1 || z < z0 || z > z1 || (avoid && avoid(x, z))) continue;
    const m = new THREE.Matrix4().compose(V(x, y + 0.004, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((hh(i, seed + 23) - 0.5) * 0.6, hh(i, seed + 29) * 6.28, (hh(i, seed + 31) - 0.5) * 0.6)), V(0.7 + 0.6 * hh(i, seed + 37), 1, 0.7 + 0.6 * hh(i, seed + 41)));
    b.add(geo, mats[i % 3], m);
  }
};

/** a clay diya on the floor: a shallow bowl with a pinched spout, a flame, a glow and a warm pool on the floor */
export const diya = (R: THREE.Object3D, b: Batch, x: number, y: number, z: number, yaw = 0, pool = 0.7) => {
  const clay = col("diyaClay", "#b8643f"), m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(new THREE.SphereGeometry(0.05, 12, 6, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45).scale(1, 0.55, 0.85).translate(0, 0.028, 0), clay, m);
  b.add(new THREE.ConeGeometry(0.018, 0.05, 6).rotateZ(Math.PI / 2).translate(0.055, 0.03, 0), clay, m);
  b.add(new THREE.TorusGeometry(0.045, 0.006, 5, 14).rotateX(Math.PI / 2).translate(0, 0.03, 0), col("diyaRim", "#8a4a2a"), m);
  const p = V(0.06, 0.07, 0).applyMatrix4(m);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.034, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.6, 0.55) }));
  fl.position.copy(p); fl.layers.set(NOINK); R.add(fl);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.62, 0.25), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.copy(p).add(V(0, 0.01, 0)); s.scale.setScalar(0.32); s.layers.set(NOINK); R.add(s);
  if (pool > 0) {
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(2 * pool, 2 * pool).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: new THREE.Color(0.32, 0.18, 0.06), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pm.position.set(x, y + 0.006, z); pm.layers.set(NOINK); R.add(pm);
  }
  return [fl, s];
};

/** a wall unit: `at` is the centre of the wall face at floor level, `n` the wall's inward normal (x or z axis) */
type WallAt = { at: V3; n: V3 };
const wallM = (w: WallAt) => {
  const n = V(...w.n), up = V(0, 1, 0), right = new THREE.Vector3().crossVectors(up, n);
  return new THREE.Matrix4().makeBasis(right, up, n).setPosition(...w.at);
};
const archShape = (half: number, y0: number, rise: number, cusps = 5) => {
  const pts: THREE.Vector2[] = [new THREE.Vector2(-half, 0), new THREE.Vector2(-half, y0)];
  for (let k = 0; k <= 30; k++) {
    const a = Math.PI * (k / 30), cusp = 0.06 * half * Math.abs(Math.sin(a * cusps));
    pts.push(new THREE.Vector2(-Math.cos(a) * (half - cusp), y0 + Math.sin(a) * (rise - cusp) + (k === 15 ? rise * 0.18 : 0)));
  }
  pts.push(new THREE.Vector2(half, y0), new THREE.Vector2(half, 0));
  return pts;
};
/** a blind arch: a marble frame (extruded ring) with a carved sandstone relief panel recessed inside */
export const blindArch = (b: Batch, w: WallAt, width: number, base: number, springY: number, rise: number, frameCol = "#f2ead8", panelKey = "carvedRed") => {
  const M = wallM(w), half = width / 2;
  const outer = archShape(half + 0.09, springY, rise + 0.09), inner = archShape(half, springY, rise);
  const ring = new THREE.Shape(outer); ring.holes.push(new THREE.Path(inner.slice().reverse()));
  const frame = new THREE.ExtrudeGeometry(ring, { depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  b.add(frame.translate(0, base, 0.002), col("archFrame" + frameCol, frameCol), M);
  // the recessed panel: the arch opening filled with a carved relief, a little behind the frame
  const panel = new THREE.ShapeGeometry(new THREE.Shape(inner), 12);
  const pos = panel.attributes.position, uv = panel.attributes.uv, hTot = springY + rise * 1.18;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + half) / width, pos.getY(i) / hTot);
  const pm = lam(panelKey, () => surf(carvedPanel(panelKey + "S", panelKey === "carvedRed" ? "#b85e3c" : "#e8dcc4", panelKey === "carvedRed" ? "#d88a62" : "#f8f2e6")));
  b.add(panel.translate(0, base, 0.004), pm, M);
  // a sill under it
  b.add(new RoundedBoxGeometry(width + 0.3, 0.06, 0.1, 2, 0.02).translate(0, base - 0.03, 0.04), col("archFrame" + frameCol, frameCol), M);
};
/** carved marble panels with raised frames along a wall's dado (count panels across `len`) */
export const dadoPanels = (b: Batch, w: WallAt, len: number, h: number, count: number) => {
  const M = wallM(w), pw = len / count;
  const pm = lam("carvedWhite", () => surf(carvedPanel("carvedWhiteS", "#e8dcc4", "#fbf6ec")));
  const frame = col("dadoFrame", "#f8f2e6");
  for (let i = 0; i < count; i++) {
    const cx = -len / 2 + pw * (i + 0.5), w2 = pw - 0.18, h2 = h - 0.3;
    const g = new THREE.PlaneGeometry(w2, h2); g.translate(cx, h / 2 + 0.04, 0.012);
    b.add(g, pm, M);
    for (const [x0, y0, x1, y1] of [[cx - w2 / 2 - 0.04, 0.15, cx + w2 / 2 + 0.04, 0.19], [cx - w2 / 2 - 0.04, h - 0.15, cx + w2 / 2 + 0.04, h - 0.11], [cx - w2 / 2 - 0.04, 0.15, cx - w2 / 2, h - 0.11], [cx + w2 / 2, 0.15, cx + w2 / 2 + 0.04, h - 0.11]] as const)
      b.add(new RoundedBoxGeometry(x1 - x0, y1 - y0, 0.04, 1, 0.008).translate((x0 + x1) / 2, (y0 + y1) / 2, 0.02), frame, M);
  }
};

/** a painted coffered ceiling: deep blue coffers with gold rosettes, red and gold ribs; tiles 2 coffers per side */
export const coffer = () => ctex("cofferCeil", 512, 512, (g) => {
  g.fillStyle = "#b8323a"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const x = i * 256, y = j * 256;
    g.fillStyle = "#e8c45a"; g.fillRect(x + 18, y + 18, 220, 220);
    g.fillStyle = "#1d2c58"; g.fillRect(x + 30, y + 30, 196, 196);
    g.fillStyle = "#2a3f7a"; g.fillRect(x + 52, y + 52, 152, 152);
    const cx = x + 128, cy = y + 128;
    for (let k = 0; k < 8; k++) { g.fillStyle = "#e8c45a"; g.beginPath(); g.ellipse(cx + Math.cos(k * 0.785) * 30, cy + Math.sin(k * 0.785) * 30, 18, 9, k * 0.785, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#c8323a"; g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 4; k++) { g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(x + [44, 212][k % 2], y + [44, 212][k >> 1], 6, 0, Math.PI * 2); g.fill(); }
  }
});

/** dust motes drifting in shafts of light: boxes [x0, x1, y0, y1, z0, z1]; update(f) moves them */
export class Motes {
  pts: THREE.Points; private base: Float32Array; private n: number; private box: number[][];
  constructor(R: THREE.Object3D, boxes: number[][], perBox: number, color: THREE.Color, size = 0.025) {
    this.box = boxes; this.n = boxes.length * perBox;
    this.base = new Float32Array(this.n * 3);
    for (let i = 0; i < this.n; i++) {
      const bb = boxes[Math.floor(i / perBox)];
      this.base[i * 3] = bb[0] + (bb[1] - bb[0]) * hh(i, 1); this.base[i * 3 + 1] = bb[2] + (bb[3] - bb[2]) * hh(i, 2); this.base[i * 3 + 2] = bb[4] + (bb[5] - bb[4]) * hh(i, 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.base.slice(), 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex(), color, size, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    this.pts.frustumCulled = false; this.pts.layers.set(NOINK); R.add(this.pts);
  }
  update(f: number) {
    const t = f / 30, p = this.pts.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < this.n; i++) {
      const s = hh(i, 4) * 6.28;
      p.setXYZ(i, this.base[i * 3] + 0.06 * Math.sin(t * 0.4 + s), this.base[i * 3 + 1] + 0.05 * Math.sin(t * 0.3 + s * 1.7) - 0.02 * ((t * 0.05 + hh(i, 5)) % 1), this.base[i * 3 + 2] + 0.06 * Math.cos(t * 0.35 + s));
    }
    p.needsUpdate = true;
  }
}

/** incense smoke: soft grey puffs rising and swelling from `at`, curling in a slow S; update(f) */
export class Smoke {
  private s: THREE.Sprite[] = []; private at: V3;
  constructor(R: THREE.Object3D, at: V3, n = 10, color = new THREE.Color(0.92, 0.9, 0.95)) {
    this.at = at;
    const tex = ctex("smokePuff", 128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.5, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, opacity: 0.5 }));
      sp.layers.set(NOINK); R.add(sp); this.s.push(sp);
    }
  }
  update(f: number) {
    const t = f / 30;
    this.s.forEach((sp, i) => {
      const u = (t * 0.22 + i / this.s.length) % 1;
      sp.position.set(this.at[0] + 0.12 * Math.sin(u * 7 + i) * u, this.at[1] + 1.4 * u, this.at[2] + 0.08 * Math.cos(u * 5 + i) * u);
      sp.scale.setScalar(0.06 + 0.5 * u);
      (sp.material as THREE.SpriteMaterial).opacity = 0.55 * Math.sin(Math.PI * u) * (1 - 0.4 * u);
    });
  }
}

/** a brass standing lamp: a domed base, a turned stem, a wide dish with five wick flames, glow and a floor pool */
export const standLamp = (R: THREE.Object3D, b: Batch, x: number, y: number, z: number, h = 0.62) => {
  const brass = col("brassLamp", "#d8b04a");
  const prof: [number, number][] = [[0, 0], [0.13, 0], [0.13, 0.02], [0.08, 0.06], [0.03, 0.1], [0.022, 0.25], [0.04, 0.3], [0.02, 0.36], [0.022, h - 0.06], [0.05, h - 0.04], [0.12, h - 0.02], [0.13, h], [0, h]];
  b.add(new THREE.LatheGeometry(prof.map(([px, py]) => new THREE.Vector2(px, py)), 16).translate(x, y, z), brass);
  const out: THREE.Object3D[] = [];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2, p = V(x + 0.1 * Math.cos(a), y + h + 0.02, z + 0.1 * Math.sin(a));
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.04, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.6, 0.55) }));
    fl.position.copy(p); fl.layers.set(NOINK); R.add(fl); out.push(fl);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.0, 0.64, 0.28), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(x, y + h + 0.04, z); s.scale.setScalar(0.6); s.layers.set(NOINK); R.add(s); out.push(s);
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex(), color: new THREE.Color(0.34, 0.2, 0.07), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pm.position.set(x, y + 0.007, z); pm.layers.set(NOINK); R.add(pm);
  return out;
};
