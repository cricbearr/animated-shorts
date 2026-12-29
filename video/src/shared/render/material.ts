// Shared PBR material kit for the stylized renderer (visual overhaul 2026-12-20, proven on the VisualBench).
//
// Each painter fills ONE height field plus albedo / roughness / metalness per texel and derives
//   map    sRGB albedo with NO baked light or shade lips (the renderer lights it; unlike shared/surface.ts's painters)
//   normal Sobel of the height
//   orm    R = cavity AO from the height, G = roughness, B = metalness (three reads aoMap.r, roughnessMap.g, metalnessMap.b)
// DataTextures, seamless, cached per key. `pbr(spec)` builds the material (Standard, or Physical for sheen/clearcoat).
// `fromSurface()` adapts any shared/surface.ts painter (marbleRelief, persianRug, ashlarRelief ...) to the same factory.
// Texel budget: 1024 sets cost ~17 MB of GPU memory with mips (map + normal + orm); use 512 for small props.
import * as THREE from "three";
import { Field, field, rng, fbm, vnoise, voronoi, blur, clamp01, smooth, hex, lerp3 } from "./noise";
import type { Surface } from "../surface";

export type TexSet = { map: THREE.DataTexture; normal: THREE.DataTexture; orm: THREE.DataTexture; meters: number; nScale: number };

const cache = new Map<string, TexSet>();
/** painted sets so far (for budget reports) */
export const paintedSets = () => [...cache.values()];
type Px = { h: number; c: [number, number, number]; r: number; m: number };

export const dataTex = (data: Uint8Array, w: number, h: number, srgb: boolean) => {
  const t = new THREE.DataTexture(data as unknown as BufferSource, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8; t.flipY = false; t.needsUpdate = true;
  return t;
};

/** build a set: paint(x, y, u, v) -> texel; heights are 0..1; strength = normal steepness; cav = cavity AO amount */
const build = (key: string, size: number, meters: number, strength: number, cav: number, paint: (x: number, y: number, u: number, v: number) => Px): TexSet => {
  const hit = cache.get(key);
  if (hit) return hit;
  const w = size, h = size, H = field(w, h), col = new Uint8Array(w * h * 4), orm = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = paint(x, y, x / w, y / h), i = y * w + x;
    H.d[i] = p.h;
    col[i * 4] = Math.round(clamp01(p.c[0]) * 255); col[i * 4 + 1] = Math.round(clamp01(p.c[1]) * 255); col[i * 4 + 2] = Math.round(clamp01(p.c[2]) * 255); col[i * 4 + 3] = 255;
    orm[i * 4 + 1] = Math.round(clamp01(p.r) * 255); orm[i * 4 + 2] = Math.round(clamp01(p.m) * 255); orm[i * 4 + 3] = 255;
  }
  // cavity AO: how far each texel sits below its blurred surroundings (joints, pits, grain valleys darken)
  const B: Field = { w, h, d: H.d.slice() };
  blur(B, Math.max(2, Math.round(size / 96)));
  for (let i = 0; i < w * h; i++) orm[i * 4] = Math.round(clamp01(1 - cav * Math.max(0, B.d[i] - H.d[i]) * 6) * 255);
  // normal map (Sobel, wrap-around)
  const nrm = new Uint8Array(w * h * 4), Hd = H.d, at = (x: number, y: number) => Hd[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
    const dy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
    let nx = -dx * strength, ny = -dy * strength, nz = 1;
    const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
    const i = (y * w + x) * 4;
    nrm[i] = Math.round((nx * 0.5 + 0.5) * 255); nrm[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); nrm[i + 2] = Math.round((nz * 0.5 + 0.5) * 255); nrm[i + 3] = 255;
  }
  const s: TexSet = { map: dataTex(col, w, h, true), normal: dataTex(nrm, w, h, false), orm: dataTex(orm, w, h, false), meters, nScale: 1 };
  cache.set(key, s);
  return s;
};

const tone = (pal: string[], t: number): [number, number, number] => {
  const k = clamp01(t) * (pal.length - 1), i = Math.min(pal.length - 2, Math.floor(k));
  return lerp3(hex(pal[i]), hex(pal[i + 1]), k - i);
};
const mul = (c: [number, number, number], k: number): [number, number, number] => [c[0] * k, c[1] * k, c[2] * k];

/** for a short's own painters (opt-in, 2026-12-29): the same set builder and tone ramp */
export { build as paintSet, tone as paintTone };

// ---------------------------------------------------------------- painters
/** worked stone (flagstones, sills, quoins): mineral grain, pits, faint chisel striations, soft stains */
export const stone = (key = "stone", pal = ["#8f8778", "#a49b8a", "#b8ae9b", "#9a9282"], meters = 1.2) => build(key, 1024, meters, 2.2, 1.0, (x, y, u, v) => {
  const big = fbm(u, v, 3, 3, 11, 4), mid = fbm(u, v, 12, 12, 12, 3), fine = vnoise(u, v, 256, 256, 13);
  const pit = smooth(0.78, 0.9, vnoise(u, v, 90, 90, 14)) * 0.5;
  const chisel = 0.03 * Math.sin((u * 0.6 + v) * 260 + 6 * mid);
  const h = 0.5 + 0.18 * big + 0.12 * mid + 0.05 * fine + chisel * 0.6 - pit * 0.18;
  const c = mul(tone(pal, big * 1.3 - 0.15 + 0.25 * (mid - 0.5)), 0.92 + 0.12 * fine - pit * 0.35);
  const stain = smooth(0.55, 0.8, fbm(u, v, 4, 4, 15, 3));
  return { h, c: lerp3(c, mul(c, 0.82), stain), r: 0.78 + 0.12 * fine - 0.1 * stain, m: 0 };
});

/** worked stone for close shots (opt-in; `stone` is unchanged): the same broad tones without the chisel ribs and the hundreds
 *  of sharp pits, which read as cork or wicker near the lens; a few soft worn chips instead (2026-12-22, soupbars audit) */
export const calmStone = (key: string, pal = ["#8f8778", "#a49b8a", "#b8ae9b", "#9a9282"], meters = 1.2) => build(key, 1024, meters, 2.2, 0.8, (x, y, u, v) => {
  const big = fbm(u, v, 3, 3, 11, 4), mid = fbm(u, v, 9, 9, 12, 3), fine = vnoise(u, v, 200, 200, 13), chip = smooth(0.7, 0.8, fbm(u, v, 14, 14, 77, 3));
  const c = mul(tone(pal, big * 1.3 - 0.15 + 0.25 * (mid - 0.5)), 0.95 + 0.06 * fine - 0.09 * chip);
  return { h: 0.5 + 0.2 * big + 0.12 * mid + 0.015 * fine - 0.05 * chip, c, r: 0.82 + 0.08 * fine, m: 0 };
});

/** lime plaster: broad trowel waves, soft blotches, a few hairline cracks; very matte */
/** cracks = 0: freshly painted, no cracks (opt-in, 2026-12-27) */
export const plaster = (key = "plaster", base = "#efe4cf", meters = 2.5, cracks = 1) => build(key, 1024, meters, 1.4, 0.6, (x, y, u, v) => {
  const trowel = fbm(u, v, 5, 5, 21, 4), blot = fbm(u, v, 3, 3, 22, 3), fine = vnoise(u, v, 300, 300, 23);
  const crackN = Math.abs(fbm(u, v, 6, 6, 24, 5) - 0.5), crack = cracks * smooth(0.012, 0.0, crackN) * smooth(0.55, 0.7, fbm(u, v, 2, 2, 25, 2));
  const h = 0.5 + 0.22 * trowel + 0.04 * fine - 0.25 * crack;
  const b = hex(base), c = mul(b, 0.93 + 0.1 * (blot - 0.5) * 2 + 0.03 * fine - 0.25 * crack);
  return { h, c: lerp3(c, [b[0] * 0.95, b[1] * 0.9, b[2] * 0.82], smooth(0.6, 0.8, blot) * 0.5), r: 0.9 + 0.08 * fine, m: 0 };
});

/** oak with flowing grain along u: soft early/late-wood growth lines (thin and irregular, not sine bands), long fibres
 *  and pores ALONG the grain, slow broad tone drift and the odd knot; `gloss` lowers roughness (oiled bench top).
 *  Phase 4: fibres and pores ran across the grain (curly "tiger" stripes on every leg and log) and the rings were a
 *  regular sine; both fixed, same texture size. */
export const wood = (key = "oak", pal = ["#6e4a2c", "#8a5f3a", "#a87a4d", "#c09060"], meters = 1.0, gloss = 0) => build(key, 1024, meters, 2.0, 0.9, (x, y, u, v) => {
  const warp = fbm(u, v, 2, 6, 31, 4), knotN = vnoise(u, v, 3, 5, 33);
  const kx = u * 3 - Math.floor(u * 3) - 0.5, ky = v * 5 - Math.floor(v * 5) - 0.5, kd = Math.hypot(kx * 1.2, ky * 2.4);
  const knot = knotN > 0.84 ? smooth(0.22, 0.0, kd) : 0;
  const drift = fbm(u, v, 1, 3, 32, 3), band = fbm(u, v, 1, 6, 36, 2);
  // growth lines: a phase across the grain whose spacing wanders; latewood = a thin darker line at the end of each ring
  const ph = v * (26 + 14 * drift) + warp * 3.2 + knot * 6 / (kd + 0.2), fr = ph - Math.floor(ph);
  const late = smooth(0.72, 0.93, fr) * smooth(1.0, 0.95, fr) * (0.55 + 0.45 * vnoise(u, v, 3, 40, 37));
  const fibre = vnoise(u, v, 24, 512, 34), fibre2 = vnoise(u, v, 8, 220, 38), pore = vnoise(u, v, 64, 1024, 35);
  const h = 0.5 + 0.05 * late + 0.05 * fibre + 0.03 * fibre2 - 0.04 * smooth(0.72, 0.92, pore) - 0.2 * knot;
  const c = mul(tone(pal, 0.42 + 0.4 * (band - 0.5) + 0.25 * (drift - 0.5) - 0.18 * late + 0.14 * (fibre2 - 0.5) + 0.1 * (fibre - 0.5)), 1 - 0.32 * knot);
  return { h, c, r: (0.62 - gloss * 0.25) + 0.06 * late + 0.08 * pore, m: 0 };
});

/** plank boards (ceiling, door, gate, fence): boards along u with dark joints, per-board tone and grain */
export const planks = (key = "planks", pal = ["#6a4630", "#7d5538", "#94673f", "#a87b4f"], meters = 2.0, boards = 7) => build(key, 1024, meters, 2.4, 1.2, (x, y, u, v) => {
  const b = Math.floor(v * boards), bv = v * boards - b, r = rng(b * 31 + 7), t0 = r(), off = r() * 13;
  const joint = smooth(0.0, 0.035, bv) * smooth(1.0, 0.965, bv);
  const warp = fbm((u + off) % 1, v, 2, 8, 41, 3);
  const ring = 0.5 + 0.5 * Math.sin((bv * 9 + warp * 7 + t0 * 5) * Math.PI * 2);
  const fibre = vnoise(u, v, 40, 400, 42), nail = Math.hypot((u * 4 % 1) - 0.06, bv - 0.5) < 0.02 ? 1 : 0;
  const h = 0.25 + 0.5 * joint + 0.06 * ring + 0.05 * fibre - 0.2 * nail;
  const c = mul(tone(pal, t0 * 0.7 + 0.25 * ring + 0.1 * fibre), 0.55 + 0.45 * joint - 0.5 * nail);
  return { h, c, r: 0.7 + 0.15 * fibre, m: nail };
});

/** painted cast iron / enamel: hammered undulation, worn edges show bare steel (metal 1, lower roughness) */
export const paintedMetal = (key: string, base: string, meters = 0.6) => build(key, 512, meters, 1.2, 0.5, (x, y, u, v) => {
  const ham = fbm(u, v, 10, 10, 51, 3), wear = smooth(0.74, 0.8, fbm(u, v, 5, 5, 52, 5)), scratch = smooth(0.985, 1, vnoise(u, v, 4, 300, 53));
  const bare = Math.max(wear, scratch);
  const c = lerp3(mul(hex(base), 0.9 + 0.15 * ham), [0.62, 0.62, 0.64], bare);
  return { h: 0.5 + 0.08 * ham - 0.1 * wear, c, r: 0.42 + 0.15 * ham - 0.2 * bare, m: bare };
});

/** copper: warm metal, polishing swirls, patina blotches (green, rough, non-metal) */
export const copper = (key = "copper", meters = 0.5) => build(key, 512, meters, 0.8, 0.4, (x, y, u, v) => {
  const swirl = fbm(u, v, 6, 6, 61, 4), pat = smooth(0.7, 0.82, fbm(u, v, 4, 4, 62, 5));
  const c = lerp3(mul(hex("#d98a5a"), 0.85 + 0.25 * swirl), hex("#6fae94"), pat);
  return { h: 0.5 + 0.05 * swirl + 0.08 * pat, c, r: 0.22 + 0.12 * swirl + 0.5 * pat, m: 1 - pat };
});

/** woven linen / canvas: over-under weave relief, slub threads, soft colour variation (use with sheen) */
export const fabric = (key: string, base: string, meters = 0.25, stripe?: string) => build(key, 512, meters, 1.6, 0.7, (x, y, u, v) => {
  const n = 96, wu = Math.sin(u * n * Math.PI * 2), wv = Math.sin(v * n * Math.PI * 2);
  const over = (Math.floor(u * n) + Math.floor(v * n)) % 2 ? wu : wv;
  const slub = fbm(u, v, 2, 40, 71, 3), fuzz = vnoise(u, v, 512, 512, 72);
  let c = mul(hex(base), 0.88 + 0.16 * slub + 0.06 * fuzz + 0.05 * over);
  if (stripe) { const s = (u * 5) % 1; if (s < 0.06) c = mul(lerp3(hex(base), hex(stripe), 0.6), 0.92 + 0.08 * over); }
  return { h: 0.5 + 0.18 * Math.abs(over) + 0.06 * slub, c, r: 0.92, m: 0 };
});

/** yard dirt: packed earth, small pebbles, damp darker patches (smoother), wheel ruts are geometry */
export const dirt = (key = "dirt", meters = 3.0) => {
  const S = 1024, cells = voronoi(S, S, 900, 81, 0.95), pr = rng(82), pebble = new Float32Array(cells.pts.length).map(() => pr());
  return build(key, S, meters, 2.6, 1.1, (x, y, u, v) => {
    const i = y * S + x, id = cells.id[i], e = cells.edge[i], peb = pebble[id] > 0.8;
    const big = fbm(u, v, 3, 3, 83, 4), mid = fbm(u, v, 14, 14, 84, 3), damp = smooth(0.58, 0.7, fbm(u, v, 2, 2, 85, 4));
    const stoneH = peb ? smooth(0, 6, e) * 0.35 : 0;
    const h = 0.4 + 0.15 * big + 0.1 * mid + stoneH;
    let c = tone(["#6b5640", "#7f6a50", "#9a8466", "#ab9677"], big * 1.2 - 0.1 + 0.3 * (mid - 0.5));
    if (peb && e > 1.5) c = mul(tone(["#7a7268", "#8a8276", "#6a645c"], pebble[id] * 3 % 1), 0.9 + 0.1 * mid);
    c = lerp3(c, mul(c, 0.66), damp);
    return { h, c, r: 0.9 - 0.35 * damp - (peb ? 0.15 : 0), m: 0 };
  });
};

/** a single cobble's surface (mapped on instanced rounded stones) */
export const cobble = (key = "cobble") => build(key, 512, 0.4, 1.8, 0.8, (x, y, u, v) => {
  const big = fbm(u, v, 3, 3, 91, 4), fine = vnoise(u, v, 128, 128, 92), pit = smooth(0.8, 0.9, vnoise(u, v, 40, 40, 93));
  return { h: 0.5 + 0.15 * big + 0.05 * fine - 0.1 * pit, c: mul(tone(["#867a68", "#9c8f7a", "#b0a28a", "#8e826e"], big * 1.3 - 0.15), 0.92 + 0.12 * fine - 0.2 * pit), r: 0.82 + 0.12 * fine, m: 0 };
});

/** clay roof tiles: overlapping courses (each tile's lower edge raised and shadowing the next), terracotta tones */
export const roofTiles = (key = "tiles", meters = 1.8) => build(key, 1024, meters, 3.0, 1.2, (x, y, u, v) => {
  const rows = 9, cols = 7, rr = Math.floor(v * rows), rv = v * rows - rr, off = rr % 2 ? 0.5 : 0, cc = Math.floor(u * cols + off), cu = u * cols + off - cc;
  const r = rng(rr * 97 + cc * 13), t0 = r();
  const lap = rv, edge = smooth(0, 0.04, cu) * smooth(1, 0.96, cu), curve = Math.sin(cu * Math.PI) * 0.15;
  const fine = vnoise(u, v, 256, 256, 101), moss = smooth(0.72, 0.85, fbm(u, v, 5, 5, 102, 4)) * smooth(0.6, 1, rv);
  const h = 0.2 + 0.6 * lap * edge + curve * edge + 0.04 * fine;
  const c = lerp3(mul(tone(["#9a4a30", "#b25a38", "#c06a44", "#a85a3a"], t0), (0.6 + 0.4 * lap) * (0.75 + 0.25 * edge) * (0.93 + 0.1 * fine)), hex("#6b7a3c"), moss * 0.7);
  return { h, c, r: 0.72 + 0.12 * fine, m: 0 };
});

/** bark: deep vertical fissures (u around, v up), lichen flecks */
export const bark = (key = "bark") => build(key, 512, 1.2, 3.0, 1.2, (x, y, u, v) => {
  const ridge = Math.abs(fbm(u, v, 10, 2, 111, 5) - 0.5) * 2, fine = vnoise(u, v, 64, 256, 112), lich = smooth(0.78, 0.86, fbm(u, v, 6, 6, 113, 4));
  const h = 0.3 + 0.55 * smooth(0.05, 0.6, ridge) + 0.08 * fine;
  return { h, c: lerp3(mul(tone(["#3e3027", "#57453a", "#6e5a4a"], ridge), 0.85 + 0.2 * fine), hex("#a7ad86"), lich * 0.6), r: 0.92, m: 0 };
});

/** leaves: dense clumped tone noise for the foliage masses */
export const leaves = (key = "leaves") => build(key, 512, 1.5, 1.6, 0.9, (x, y, u, v) => {
  const big = fbm(u, v, 6, 6, 121, 4), fine = vnoise(u, v, 128, 128, 122), sp = smooth(0.62, 0.75, vnoise(u, v, 60, 60, 123));
  return { h: 0.5 + 0.25 * big + 0.1 * sp, c: mul(tone(["#3f6a2e", "#527f36", "#6e9a40", "#8cad4e"], big * 1.2 - 0.1 + 0.25 * sp), 0.9 + 0.15 * fine), r: 0.75, m: 0 };
});

/** a woven rug (not tiled: mapped once): field, border bands, a simple lozenge motif, fringe handled by geometry */
export const rug = (key = "rug") => build(key, 1024, 1, 1.4, 0.6, (x, y, u, v) => {
  const bx = Math.min(u, 1 - u), by = Math.min(v, 1 - v), b = Math.min(bx * 1.6, by);
  const n = 160, over = (Math.floor(u * n) + Math.floor(v * n * 1.6)) % 2 ? Math.sin(u * n * Math.PI * 2) : Math.sin(v * n * 1.6 * Math.PI * 2);
  const lz = Math.abs(u - 0.5) * 1.6 + Math.abs(v - 0.5);
  let c: [number, number, number] = hex("#b5453a");
  if (b < 0.05) c = hex("#2f3a5c"); else if (b < 0.07) c = hex("#e8d9b0"); else if (b < 0.12) c = hex("#c98a3a");
  else if (lz < 0.18) c = hex("#2f3a5c"); else if (lz < 0.22) c = hex("#e8d9b0");
  const slub = fbm(u, v, 3, 40, 131, 3);
  return { h: 0.5 + 0.15 * Math.abs(over) + 0.05 * slub, c: mul(c, 0.88 + 0.14 * slub + 0.05 * over), r: 0.95, m: 0 };
});

// ---------------------------------------------------------------- materials
export type Spec = {
  key: string; set?: TexSet; color?: string; rough?: number; metal?: number; normal?: number; ao?: number;
  sheen?: [string, number]; clear?: number; vcol?: boolean; side?: THREE.Side;
  emissive?: string; emissiveI?: number; opacity?: number; envK?: number;
  /** override the tile size (metres per texture repeat) */
  meters?: number;
  /** anti-repetition: "tone" (default for textured materials) = slow world-space variation of tone, warmth and roughness;
   *  "blend" = tone + a second, rotated and rescaled texture sample mixed in by a world-space mask (organic surfaces:
   *  mud, bark, leaves, flagstone grain); "off" = none. Never "blend" where a texture has distinct marks (plaster
   *  cracks, knots, boards, tiles, rugs): the second sample doubles them (VisualBench v3: busy walls). */
  vary?: "tone" | "blend" | "off";
  /** strength of the tone variation (default 1 = about +-8 % brightness) */
  varyK?: number;
};
export const rep = (t: THREE.Texture, k: number) => { const c = t.clone(); c.repeat.set(k, k); c.needsUpdate = true; return c; };
const matCache = new Map<string, THREE.Material>();

/** the stylized PBR material for a spec (cached by key). Roughness / metal default to the texture set's orm channels. */
export const pbr = (s: Spec): THREE.Material => {
  const hit = matCache.get(s.key);
  if (hit) return hit;
  const k = s.set ? 1 / (s.meters ?? s.set.meters) : 1;
  const map = s.set ? rep(s.set.map, k) : null, nrm = s.set ? rep(s.set.normal, k) : null, orm = s.set ? rep(s.set.orm, k) : null;
  const transparent = s.opacity !== undefined && s.opacity < 1;
  const p: THREE.MeshPhysicalMaterialParameters = {
    color: new THREE.Color(s.color ?? "#ffffff"), map, normalMap: nrm, normalScale: new THREE.Vector2(s.normal ?? 1, s.normal ?? 1),
    roughnessMap: orm, aoMap: orm, aoMapIntensity: s.ao ?? 1, metalnessMap: orm,
    roughness: s.rough ?? 1, metalness: s.metal ?? 1, vertexColors: !!s.vcol, side: s.side ?? THREE.FrontSide,
    envMapIntensity: s.envK ?? 1, transparent, opacity: s.opacity ?? 1, depthWrite: !transparent,
  };
  if (!s.set) { p.metalness = s.metal ?? 0; p.roughness = s.rough ?? 0.6; }
  if (s.emissive) { p.emissive = new THREE.Color(s.emissive); p.emissiveIntensity = s.emissiveI ?? 1; }
  let m: THREE.Material;
  if (s.sheen || s.clear) {
    if (s.sheen) { p.sheen = 1; p.sheenColor = new THREE.Color(s.sheen[0]); p.sheenRoughness = s.sheen[1]; }
    if (s.clear) { p.clearcoat = s.clear; p.clearcoatRoughness = 0.25; }
    m = new THREE.MeshPhysicalMaterial(p);
  } else m = new THREE.MeshStandardMaterial(p as THREE.MeshStandardMaterialParameters);
  const vary = s.vary ?? (s.set ? "tone" : "off");
  if (vary !== "off") antiTile(m as THREE.MeshStandardMaterial, vary === "blend", s.varyK ?? 1);
  matCache.set(s.key, m);
  return m;
};

// ---------------------------------------------------------------- anti-repetition
const AT_NOISE = /* glsl */ `
varying vec3 vAtW;
uniform float uAtK;
// integer hash (Phase 4): the old sin() hash gave different patterns on the Mac GPU and in software WebGL (large sin
// arguments are imprecise on GPUs), so a short could look different on another machine. Integer maths is exact everywhere.
float atH(vec2 p) { uvec2 q = uvec2(ivec2(floor(p))); uint h = q.x * 1597334677u ^ q.y * 3812015801u; h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16; return float(h >> 8) * (1.0 / 16777216.0); }
float atN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(atH(i), atH(i + vec2(1.0, 0.0)), f.x), mix(atH(i + vec2(0.0, 1.0)), atH(i + vec2(1.0, 1.0)), f.x), f.y); }
float atF(vec2 p) { return 0.55 * atN(p) + 0.3 * atN(p * 2.13 + 7.1) + 0.15 * atN(p * 4.7 + 3.3); }
vec2 atUv(vec2 uv) { const float c = 0.7986, s = 0.6018; return mat2(c, -s, s, c) * (uv * 0.613) + vec2(0.371, 0.193); }
`;
/** world-space variation so a tiled texture never repeats visibly (tone / warmth / roughness; optional second sample) */
export const antiTile = (m: THREE.MeshStandardMaterial, blend: boolean, k = 1) => {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r);
    sh.uniforms.uAtK = { value: k };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAtW;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvec4 atW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\natW = instanceMatrix * atW;\n#endif\nvAtW = (modelMatrix * atW).xyz;");
    const mask = "float atM = smoothstep(0.38, 0.66, atF(vAtW.xz * 0.21 + vAtW.y * 0.13 + 11.0));";
    let mapF = "#ifdef USE_MAP\n" + mask + (blend
      ? "vec4 atT = mix(texture2D(map, vMapUv), texture2D(map, atUv(vMapUv)), atM);\n"
      : "vec4 atT = texture2D(map, vMapUv);\n") + "diffuseColor *= atT;\n#endif\n";
    mapF += "float atV = atF(vAtW.xz * 0.37 + vAtW.y * 0.29);\n" +
      "diffuseColor.rgb *= (1.0 + uAtK * 0.16 * (atV - 0.5) * 2.0 * 0.5) * mix(vec3(1.025, 1.0, 0.965), vec3(0.975, 1.0, 1.03), atF(vAtW.zx * 0.11 + 5.0));\n";
    let nrm = THREE.ShaderChunk.normal_fragment_maps;
    if (blend) nrm = nrm.replace("vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;",
      "float atMn = smoothstep(0.38, 0.66, atF(vAtW.xz * 0.21 + vAtW.y * 0.13 + 11.0));\n\tvec3 mapN = mix(texture2D( normalMap, vNormalMapUv ).xyz, texture2D( normalMap, atUv(vNormalMapUv) ).xyz, atMn) * 2.0 - 1.0;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + AT_NOISE)
      .replace("#include <map_fragment>", mapF)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (1.0 + 0.22 * uAtK * (atF(vAtW.xz * 0.53 + 2.0) - 0.5)), 0.04, 1.0);")
      .replace("#include <normal_fragment_maps>", nrm);
  };
  const key = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => key() + "|at" + (blend ? "b" : "t");
  return m;
};

/** use a shared/surface.ts painter (colour + normal, Canvas2D) in the PBR factory: uniform roughness / metal, no AO
 *  map. Its baked light lips stay in the colour, so prefer the painters above for new surfaces. */
export const fromSurface = (key: string, s: Surface, o: { rough?: number; metal?: number; meters?: number } = {}): Spec => ({
  key, rough: o.rough ?? 0.8, metal: o.metal ?? 0,
  set: { map: s.map as unknown as THREE.DataTexture, normal: s.normalMap as unknown as THREE.DataTexture,
    orm: WHITE_ORM(), meters: o.meters ?? 1 / Math.max(1e-3, s.map.repeat.x || 1), nScale: s.normalScale.x },
});
let whiteOrm: THREE.DataTexture | null = null;
const WHITE_ORM = () => whiteOrm ?? (whiteOrm = dataTex(new Uint8Array([255, 255, 255, 255]), 1, 1, false));

/** calm packed mud for yards and paths (2026-12-20 bench review: busy stone fields read as noise; the reference keeps
 *  its ground calm): broad tone drifts, fine grain, a few small dark pebbles, damp smoother patches, faint wheel-worn streaks */
export const mud = (key = "mud", meters = 3.0, base = ["#6e5c46", "#7c6850", "#8b775c", "#9a8669"], wet = 1) => /* wet = 0: no damp patches and pebbles, for a mown lawn (opt-in, 2026-12-27) */ build(key, 1024, meters, 1.8, 0.9, (x, y, u, v) => {
  const big = fbm(u, v, 3, 3, 141, 4), mid = fbm(u, v, 10, 10, 142, 3), fine = vnoise(u, v, 400, 400, 143);
  const damp = wet * smooth(0.56, 0.72, fbm(u, v, 2, 2, 144, 4)), streak = 0.5 + 0.5 * Math.sin(v * 2 * Math.PI * 6 + 3 * fbm(u, v, 2, 6, 145, 3));
  const peb = wet * smooth(0.86, 0.92, vnoise(u, v, 70, 70, 146));
  const h = 0.45 + 0.12 * big + 0.06 * mid + 0.03 * fine + 0.12 * peb - 0.04 * streak * damp;
  let c = mul(tone(base, big * 1.2 - 0.1 + 0.25 * (mid - 0.5)), 0.94 + 0.08 * fine);
  c = lerp3(c, mul(c, 0.62), peb * 0.8);
  c = lerp3(c, mul(c, 0.72), damp);
  return { h, c, r: 0.92 - 0.38 * damp - 0.1 * peb, m: 0 };
});
