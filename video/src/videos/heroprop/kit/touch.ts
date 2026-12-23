// Contact: the front of a piece of cloth as a height map (nearest z over x, y), so that a blade, a hand or a second layer can lie on it
// instead of sinking into it.
import type { Pattern } from "./canopy";

export class Front {
  private z: Float32Array; private t: Float32Array;
  constructor(private x0: number, private y0: number, private w: number, private h: number, private cell = 0.008) { this.z = new Float32Array(w * h); this.t = new Float32Array(w * h); }
  clear() { this.z.fill(-1e3); return this; }
  /** adds rings j0..j1 of a sewn cloth; skip(c, j) leaves out panels that are not in front */
  add(x: ArrayLike<number>, p: Pattern, j0: number, j1: number, skip?: (c: number, j: number) => boolean) {
    const { z, w, h, x0, y0, cell } = this, S = 7; for (let j = j0; j < j1; j++) { if (p.cut === j) continue; for (let c = 0; c < p.C; c++) { if (skip?.(c, j)) continue; const a = p.id(c, j) * 3, b = p.id(c + 1, j) * 3, d = p.id(c, j + 1) * 3, e = p.id(c + 1, j + 1) * 3;
      for (let m = 0; m <= S; m++) for (let n = 0; n <= S; n++) { const u = m / S, v = n / S, A = (1 - u) * (1 - v), B = u * (1 - v), D = (1 - u) * v, E = u * v, q = (k: number) => x[a + k] * A + x[b + k] * B + x[d + k] * D + x[e + k] * E, X = Math.floor((q(0) - x0) / cell), Y = Math.floor((q(1) - y0) / cell); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X, Z = q(2); if (Z > z[i]) z[i] = Z; } } }
    return this;
  }
  /** one cell of margin all round, so a fine edge between two samples is not missed */
  widen() { const { z, t, w, h } = this; t.set(z); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { let m = -1e3; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) m = Math.max(m, t[(y + b) * w + x + a]); z[y * w + x] = m; } return this; }
  /** the cloth's nearest z at x, y; far behind where there is none */
  at(x: number, y: number) { const X = Math.floor((x - this.x0) / this.cell), Y = Math.floor((y - this.y0) / this.cell); return X < 0 || Y < 0 || X >= this.w || Y >= this.h ? -1e3 : this.z[Y * this.w + X]; }
}
