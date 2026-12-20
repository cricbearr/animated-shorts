// Fast, tileable, deterministic noise for the bench's texture painters (Float32 fields, no canvas round trips).
// Everything wraps at the field size, so every painted texture tiles without seams.

export type Field = { w: number; h: number; d: Float32Array };
export const field = (w: number, h: number, v = 0): Field => ({ w, h, d: new Float32Array(w * h).fill(v) });

export const rng = (seed: number) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
};
const hash2 = (x: number, y: number, s: number) => {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const fade = (t: number) => t * t * (3 - 2 * t);

/** tileable value noise: `cells` lattice cells across the period (cx, cy), sampled at u, v in 0..1 */
export const vnoise = (u: number, v: number, cx: number, cy: number, seed: number) => {
  const x = u * cx, y = v * cy, xi = Math.floor(x), yi = Math.floor(y), fx = fade(x - xi), fy = fade(y - yi);
  const x0 = ((xi % cx) + cx) % cx, y0 = ((yi % cy) + cy) % cy, x1 = (x0 + 1) % cx, y1 = (y0 + 1) % cy;
  const a = hash2(x0, y0, seed), b = hash2(x1, y0, seed), c = hash2(x0, y1, seed), d = hash2(x1, y1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
/** tileable fbm 0..1 (octaves double the lattice, so the period is kept) */
export const fbm = (u: number, v: number, cx: number, cy: number, seed: number, oct = 4, gain = 0.5) => {
  let s = 0, a = 1, n = 0;
  for (let o = 0; o < oct; o++) { s += a * vnoise(u, v, cx << o, cy << o, seed + o * 17); n += a; a *= gain; }
  return s / n;
};

/** add fbm into a field: f += amp * (fbm - 0.5) */
export const addFbm = (f: Field, cx: number, cy: number, amp: number, seed: number, oct = 4, gain = 0.5) => {
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) f.d[y * f.w + x] += amp * (fbm(x / f.w, y / f.h, cx, cy, seed, oct, gain) - 0.5);
};

/** tileable Voronoi cells (F1 distance + cell id + F2-F1 edge distance), n seed points */
export type Cells = { id: Int32Array; edge: Float32Array; pts: [number, number][] };
export const voronoi = (w: number, h: number, n: number, seed: number, jitter = 0.9): Cells => {
  const r = rng(seed), g = Math.max(1, Math.round(Math.sqrt(n))), gw = w / g, gh = h / g, pts: [number, number][] = [];
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++)
    pts.push([(i + 0.5 + (r() - 0.5) * jitter) * gw, (j + 0.5 + (r() - 0.5) * jitter) * gh]);
  const id = new Int32Array(w * h), edge = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ci = Math.floor(x / gw), cj = Math.floor(y / gh);
    let d1 = 1e9, d2 = 1e9, best = 0;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const ii = (((ci + di) % g) + g) % g, jj = (((cj + dj) % g) + g) % g, p = pts[jj * g + ii];
      const px = p[0] + Math.floor((ci + di) / g) * w, py = p[1] + Math.floor((cj + dj) / g) * h;
      const d = Math.hypot(px - x, py - y);
      if (d < d1) { d2 = d1; d1 = d; best = jj * g + ii; } else if (d < d2) d2 = d;
    }
    id[y * w + x] = best; edge[y * w + x] = d2 - d1;
  }
  return { id, edge, pts };
};

/** separable box blur with wrap (radius px), in place */
export const blur = (f: Field, r: number) => {
  if (r < 1) return;
  const { w, h, d } = f, t = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += d[y * w + ((k + w) % w)];
    for (let x = 0; x < w; x++) { t[y * w + x] = s / n; s += d[y * w + ((x + r + 1) % w)] - d[y * w + ((x - r + w) % w)]; }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += t[((k + h) % h) * w + x];
    for (let y = 0; y < h; y++) { d[y * w + x] = s / n; s += t[((y + r + 1) % h) * w + x] - t[((y - r + h) % h) * w + x]; }
  }
};

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hex = (h: string): [number, number, number] => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export const lerp3 = (a: number[], b: number[], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
