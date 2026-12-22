// Cloth and string physics for hero props: points joined by links, solved in many small steps (position based dynamics) and BAKED for
// a range of frames before the first frame is drawn. A render can then ask for any frame in any order and always gets the same picture.
import type { V3 } from "../../../shared/render/direct";

export type Link = { k?: number; pull?: boolean; soft?: number; until?: number };   // k 0..1 stiffness; pull: a string, resists only stretching; soft: cloth, folds easily: how much of k is left when it is squeezed; until: cut at this frame
export type Step = { gravity?: number; /** outward air pressure per face, m/s2 on its points */ press?: (tri: number, f: number) => number; /** still or moving air: how fast points take its speed, 1/s */ air?: { v: V3; k: number }; collide?: (p: Float64Array, i: number, old: Float64Array) => void };
export class Sim {
  x = new Float64Array(0); v = new Float64Array(0); w = new Float64Array(0); n = 0; tris: number[] = []; triMask: number[] = [];
  private X: number[] = []; private W: number[] = []; private L: number[] = []; private R: number[] = []; private K: number[] = []; private P: number[] = []; private Q: number[] = []; private U: number[] = []; private pins = new Map<number, { to: V3; from: V3 }>();
  node(p: V3, mass = 1): number { this.X.push(...p); this.W.push(mass > 0 ? 1 / mass : 0); return this.n++; }
  link(a: number, b: number, rest: number, o: Link = {}): number { this.L.push(a, b); this.R.push(rest); this.K.push(o.k ?? 1); this.P.push(o.pull ? 1 : 0); this.Q.push(o.soft ?? 1); this.U.push(o.until ?? 1e9); return this.R.length - 1; }
  /** faces that feel air pressure, wound so that their normal points outward */
  face(a: number, b: number, c: number) { this.tris.push(a, b, c); }
  ready() { this.x = Float64Array.from(this.X); this.v = new Float64Array(this.X.length); this.w = Float64Array.from(this.W); return this; }
  at(i: number): V3 { return [this.x[i * 3], this.x[i * 3 + 1], this.x[i * 3 + 2]]; }
  /** hold a point: it moves evenly to `to` during the coming frame. null lets it go */
  pin(i: number, to: V3 | null) { if (to) this.pins.set(i, { to, from: this.at(i) }); else this.pins.delete(i); }
  /** a push on a group of points (0..n), added to their speed */
  nudge(n: number, d: V3) { for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) this.v[i * 3 + c] += d[c]; }
  /** the middle of a group of points and its mean speed */
  centre(n: number): [V3, V3] { const p: V3 = [0, 0, 0], v: V3 = [0, 0, 0]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { p[c] += this.x[i * 3 + c] / n; v[c] += this.v[i * 3 + c] / n; } return [p, v]; }
  frame(f: number, sub: number, s: Step) {
    const { x, v, w, n, L, R, K, P, Q, U, tris } = this, dt = 1 / 30 / sub, g = s.gravity ?? 9.8, old = new Float64Array(n * 3), m = R.length, air = s.air, ka = air ? 1 - Math.exp(-air.k * dt) : 0;
    for (const p of this.pins.values()) p.from = [...p.from];
    for (let q = 1; q <= sub; q++) {
      if (s.press) for (let t = 0; t < tris.length; t += 3) { const pr = s.press(t / 3, f + q / sub); if (!pr) continue; const a = tris[t] * 3, b = tris[t + 1] * 3, c = tris[t + 2] * 3, ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2], wx = x[c] - x[a], wy = x[c + 1] - x[a + 1], wz = x[c + 2] - x[a + 2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1, k = (pr * dt) / l / 3; nx *= k; ny *= k; nz *= k; for (const i of [a, b, c]) { v[i] += nx; v[i + 1] += ny; v[i + 2] += nz; } }
      for (let i = 0; i < n; i++) { const j = i * 3; old[j] = x[j]; old[j + 1] = x[j + 1]; old[j + 2] = x[j + 2]; if (!w[i] || this.pins.has(i)) continue; v[j + 1] -= g * dt; if (air) for (let c = 0; c < 3; c++) v[j + c] += (air.v[c] - v[j + c]) * ka; x[j] += v[j] * dt; x[j + 1] += v[j + 1] * dt; x[j + 2] += v[j + 2] * dt; }
      for (const [i, p] of this.pins) for (let c = 0; c < 3; c++) x[i * 3 + c] = p.from[c] + ((p.to[c] - p.from[c]) * q) / sub;
      for (let e = 0; e < m; e++) { if (f >= U[e]) continue; const a = L[e * 2], b = L[e * 2 + 1], wa = this.pins.has(a) ? 0 : w[a], wb = this.pins.has(b) ? 0 : w[b], ws = wa + wb; if (!ws) continue; const A = a * 3, B = b * 3, dx = x[B] - x[A], dy = x[B + 1] - x[A + 1], dz = x[B + 2] - x[A + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, c = d - R[e]; if (P[e] && c < 0) continue; const k = ((c < 0 ? K[e] * Q[e] : K[e]) * c) / (ws * d); x[A] += dx * k * wa; x[A + 1] += dy * k * wa; x[A + 2] += dz * k * wa; x[B] -= dx * k * wb; x[B + 1] -= dy * k * wb; x[B + 2] -= dz * k * wb; }
      if (s.collide) for (let i = 0; i < n; i++) if (w[i] && !this.pins.has(i)) s.collide(x, i, old);
      for (let j = 0; j < n * 3; j++) v[j] = (x[j] - old[j]) / dt;
    }
    for (const p of this.pins.values()) p.from = p.to;
  }
}
/** runs the sim over [f0, f1) and keeps every frame; `each` sets pins and forces for the frame about to run, `warm` frames settle it first */
export const bake = (s: Sim, f0: number, f1: number, each: (f: number, s: Sim) => Step, o: { sub?: number; warm?: number } = {}) => {
  const N = s.n * 3, buf = new Float32Array(N * (f1 - f0)); for (let i = o.warm ?? 0; i > 0; i--) s.frame(f0 - i, o.sub ?? 12, each(f0 - i, s));
  for (let f = f0; f < f1; f++) { if (f > f0) s.frame(f, o.sub ?? 12, each(f, s)); buf.set(s.x, (f - f0) * N); }
  return (f: number) => { const k = Math.max(0, Math.min(f1 - f0 - 1, Math.floor(f - f0))); return buf.subarray(k * N, (k + 1) * N); };
};
