// Soft cloth for quilts, blankets and sheets (no more rigid boxes): a subdivided sheet whose shape is solved every frame
// from a few physical cues, cheap enough to rebuild per frame:
//   - it rests on a support rectangle (a mattress top) at height `top`; the parts beyond the support's edges fold over
//     and hang down (`hang` 0 = a flat sheet in the air, 1 = fully draped), pooling on the floor if they reach it;
//   - what is underneath pushes it up as soft mounds (`bumps`: a sleeper's torso, hips and legs, a seated lap);
//   - permanent wrinkles (seeded folds at three sizes) and a wavy hem;
//   - `squash` scales the mounds (a landing quilt flattens, then springs back); `flutter` adds travelling waves while it
//     flies or falls. dropAt() gives the fall / land / settle curve for a quilt dropped onto a bed.
// Use: const q = new Quilt(group, material, spec); per frame q.update({...}); place the group at the support centre.
import * as THREE from "three";

export type Bump = { x: number; z: number; h: number; rx: number; rz: number };
export type QuiltSpec = {
  /** cloth extents (local, m) */ x0: number; x1: number; z0: number; z1: number;
  /** support rectangle under it (local, m) */ sx0: number; sx1: number; sz0: number; sz1: number;
  nx?: number; nz?: number; seed?: number; wrinkle?: number;
  /** extra outward offset of the hanging parts (stacked quilts: each layer hangs outside the one below) */
  pad?: number;
};
export type QuiltState = { top: number; hang: number; squash?: number; flutter?: number; t?: number; bumps?: Bump[]; floor?: number };

export class Quilt {
  mesh: THREE.Mesh; private geo: THREE.BufferGeometry; private rest: Float32Array; private s: Required<QuiltSpec>;
  constructor(parent: THREE.Object3D, mat: THREE.Material, spec: QuiltSpec) {
    this.s = { nx: 44, nz: 30, seed: 1, wrinkle: 0.012, pad: 0, ...spec };
    const { x0, x1, z0, z1, nx, nz } = this.s;
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
    g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    this.geo = g; this.rest = Float32Array.from(g.attributes.position.array as Float32Array);
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    parent.add(this.mesh);
  }
  update(st: QuiltState) {
    const { sx0, sx1, sz0, sz1, seed, wrinkle, pad } = this.s, sq = st.squash ?? 1, fl = st.flutter ?? 0, t = st.t ?? 0, hang = st.hang;
    const floor = st.floor ?? 0.015, bumps = st.bumps ?? [];
    const pos = this.geo.attributes.position as THREE.BufferAttribute, R = this.rest;
    const surf = (x: number, z: number) => {
      let h = 0;
      for (const b of bumps) h += b.h * sq * Math.exp(-(((x - b.x) / b.rx) ** 2) - (((z - b.z) / b.rz) ** 2));
      h += wrinkle * (0.55 * Math.sin(9.1 * x + 1.3 * z + seed) + 0.3 * Math.sin(4.3 * z - 6.2 * x + 2 * seed) + 0.15 * Math.sin(17 * x + 11 * z + 3 * seed));
      return h + 0.02; // a little loft
    };
    for (let i = 0; i < pos.count; i++) {
      const x = R[i * 3], z = R[i * 3 + 2];
      const cx = Math.min(sx1, Math.max(sx0, x)), cz = Math.min(sz1, Math.max(sz0, z));
      const ox = x - cx, oz = z - cz, e = Math.hypot(ox, oz);
      let px = x, pz = z, py = st.top + surf(cx, cz);
      if (e > 1e-6) {
        // fold over the edge: hang straight down (with a soft round-over and a wavy hem) instead of sticking out
        const dx = ox / e, dz = oz / e, round = Math.min(e, 0.05);
        const hem = 0.012 * Math.sin(23 * (x + z) + seed) * Math.min(1, e / 0.2);
        const out = e * (1 - hang) + hang * (round * 0.8 + hem + pad * Math.min(1, e / 0.05));
        let down = hang * Math.max(0, e - round) * 0.98 + hang * round * 0.5;
        py -= down;
        if (py < floor) { const extra = floor - py; py = floor; down -= extra; px += dx * extra * 0.9; pz += dz * extra * 0.9; }
        px = cx + dx * out + (px - x); pz = cz + dz * out + (pz - z);
        void down;
      }
      if (fl) {
        const w = Math.sin(6.5 * x - 9 * t + seed) * Math.sin(4.2 * z + 6 * t) + 0.5 * Math.sin(11 * z - 13 * t);
        py += fl * w * (0.5 + 0.6 * Math.hypot(x, z));
        px += fl * 0.25 * Math.sin(5 * z - 7 * t); pz += fl * 0.25 * Math.sin(5 * x + 8 * t);
      }
      pos.setXYZ(i, px, py, pz);
    }
    pos.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
  }
}

/** a quilt dropped onto a bed at frame f0: falls (accelerating, fluttering), lands, flattens and springs back.
 *  Returns the group y offset, hang, squash, flutter for frame f (30 fps). */
export const dropAt = (f: number, f0: number, height = 1.5, fall = 9) => {
  const u = (f - f0) / fall;
  if (u < 1) {
    const k = Math.max(0, u);
    return { dy: height * (1 - k * k), hang: 0.12 + 0.1 * k, squash: 1, flutter: 0.05 * (1 - 0.5 * k) };
  }
  const s = (f - f0 - fall) / 30; // seconds since landing
  return { dy: 0, hang: Math.min(1, 0.22 + s * 5), squash: 1 - 0.32 * Math.exp(-s * 7) * Math.cos(s * 22), flutter: 0.02 * Math.exp(-s * 9) };
};
