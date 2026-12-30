// This short's own painted surfaces (draft 2): rammed soil, ground trodden by hooves, field stone, worn drum steel, old iron, and the sprites of the storm and of the spray.
// All of it is painted once before the first frame, from numbers only.
import * as THREE from "three";
import { clamp01, fbm, hex, lerp3, rng, smooth, vnoise, voronoi } from "../../shared/render/noise";
import { dataTex, paintSet, paintTone } from "../../shared/render/material";

type C = [number, number, number];
const mul = (c: C, k: number): C => [c[0] * k, c[1] * k, c[2] * k];
export const SOIL = ["#775f48", "#8b7157", "#a18767", "#b59c7b"], N = 1024;
const lumps = (n: number, seed: number) => { const v = voronoi(N, N, n, seed, 0.95), r = rng(seed + 1), k = new Float32Array(v.pts.length).map(() => r()); return { v, k }; };

/** soil that was thrown, wetted and rammed: crumbs and clods of all sizes, small stones, dry cracks */
export const soil = (key: string, pal = SOIL, meters = 2.2) => { const A = lumps(700, 211), B = lumps(3600, 212); return paintSet(key, N, meters, 3.4, 1.3, (x, y, u, v) => {
  const i = y * N + x, big = fbm(u, v, 3, 3, 213, 4), mid = fbm(u, v, 13, 13, 214, 3), fine = vnoise(u, v, 300, 300, 215), a = A.k[A.v.id[i]], b = B.k[B.v.id[i]], ea = A.v.edge[i], eb = B.v.edge[i];
  const clod = a > 0.62 ? smooth(0, 15, ea) * (0.5 + 0.5 * a) : 0, crumb = b > 0.5 ? smooth(0, 7, eb) * b : 0, peb = b > 0.955 ? smooth(1, 6, eb) : 0, cr = Math.abs(fbm(u, v, 5, 5, 216, 5) - 0.5), crack = smooth(0.011, 0.002, cr) * smooth(0.46, 0.6, fbm(u, v, 3, 3, 217, 2));
  let c = mul(paintTone(pal, big * 1.25 - 0.14 + 0.5 * (mid - 0.5) + 0.2 * clod - 0.05), 0.86 + 0.16 * fine + 0.08 * crumb - 0.4 * crack); if (peb) c = lerp3(c, mul(paintTone(["#8d8578", "#a9a194", "#756f66"], (b * 37) % 1), 0.85 + 0.2 * fine), peb);
  return { h: 0.35 + 0.16 * big + 0.12 * mid + 0.17 * clod + 0.07 * crumb + 0.03 * fine + 0.12 * peb - 0.2 * crack, c, r: 0.95 - 0.12 * peb, m: 0 }; }); };

/** the top of the farmer's dam: soil under hundreds of cloven hooves. u = the way the sheep walk. Every print is pressed in, with the mud it pushed up round it */
export const hoofed = (key: string, pal = SOIL, meters = 2.4, n = 190) => { const D = new Float32Array(N * N), W = new Float32Array(N * N), r = rng(77), px = N / meters;
  for (let k = 0; k < n; k++) { const cx = r() * N, cy = r() * N, a = (r() < 0.75 ? 0 : Math.PI) + 0.8 * (r() - 0.5), s = px * (0.92 + 0.3 * r()), deep = 0.65 + 0.35 * r(), R = Math.ceil(0.15 * s), ca = Math.cos(a), sa = Math.sin(a);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const f = (x * ca + y * sa) / s, l = (-x * sa + y * ca) / s; let d = -9; for (const q of [-1, 1]) { const w = 0.031 * (1 - 0.42 * clamp01((f + 0.01) / 0.075)), m = q * (0.036 - 0.09 * Math.max(0, f)); d = Math.max(d, 1 - Math.hypot(f / 0.076, (l - m) / w)); }
      if (d < -1.3) continue; const i = ((Math.round(cy + y) + 4 * N) % N) * N + ((Math.round(cx + x) + 4 * N) % N), cover = smooth(-1.1, -0.3, d), pit = smooth(-0.06, 0.32, d), lip = Math.exp(-(((d + 0.34) / 0.24) ** 2)); D[i] = D[i] * (1 - cover) + cover * (0.3 * lip * deep - pit * deep); W[i] = W[i] * (1 - cover) + cover * pit; } }
  const B = lumps(3000, 221); return paintSet(key, N, meters, 3.6, 0.9, (x, y, u, v) => { const i = y * N + x, big = fbm(u, v, 3, 3, 222, 4), mid = fbm(u, v, 14, 14, 223, 3), fine = vnoise(u, v, 300, 300, 224), b = B.k[B.v.id[i]], crumb = b > 0.55 ? smooth(0, 8, B.v.edge[i]) * b : 0, w = W[i], d = D[i];
    return { h: 0.5 + 0.1 * big + 0.1 * mid * (1 - 0.6 * w) + 0.07 * crumb * (1 - w) + 0.02 * fine + 0.3 * d, c: mul(paintTone(pal, big * 1.1 - 0.05 + 0.4 * (mid - 0.5) + 0.35 * Math.max(0, d)), (0.9 + 0.12 * fine) * (1 - 0.36 * w)), r: 0.94 - 0.3 * w * smooth(0.45, 0.6, big), m: 0 }; }); };

/** a field stone: broken faces, a few cracks, mineral grain, lichen */
export const fieldStone = (key: string, meters = 0.62) => { const A = lumps(60, 231), r = rng(232), tilt = A.v.pts.map(() => [r() - 0.5, r() - 0.5, r()]); return paintSet(key, N, meters, 2.6, 1.2, (x, y, u, v) => {
  const i = y * N + x, id = A.v.id[i], p = A.v.pts[id], t = tilt[id], wrap = (q: number) => q - N * Math.round(q / N), dx = wrap(x - p[0]) / N, dy = wrap(y - p[1]) / N, e = smooth(0, 9, A.v.edge[i]), big = fbm(u, v, 3, 3, 233, 4), mid = fbm(u, v, 11, 11, 234, 4), fine = vnoise(u, v, 340, 340, 235), pit = smooth(0.74, 0.86, vnoise(u, v, 70, 70, 236)), cr = Math.abs(fbm(u, v, 3, 3, 237, 5) - 0.5), crack = smooth(0.007, 0.001, cr), li = smooth(0.6, 0.68, fbm(u, v, 5, 5, 238, 5)), mi = vnoise(u, v, 160, 160, 239);
  let c = mul(paintTone(["#6f6c68", "#8b8780", "#a39e94", "#b9b4a8"], 0.32 + 0.2 * t[2] + 0.7 * (big - 0.4)), 0.84 + 0.12 * fine + 0.1 * (mid - 0.5) + 0.12 * (mi > 0.8 ? 1 : 0) - 0.16 * (mi < 0.16 ? 1 : 0) - 0.34 * crack - 0.12 * pit - 0.04 * (1 - e)); c = lerp3(c, mul(big > 0.5 ? hex("#a9ae7c") : hex("#c0a468"), 0.85 + 0.25 * mid), 0.55 * li);
  return { h: 0.45 + 1.5 * (t[0] * dx + t[1] * dy) + 0.12 * mid + 0.05 * fine - 0.07 * pit - 0.16 * crack - 0.05 * (1 - e) + 0.03 * li, c, r: 0.86 + 0.1 * fine, m: 0 }; }); };

/** the rolled steel of a drum. u = round it, v = along the axle: long scratches round it, soft dents, a little earth that stuck to it */
export const drumSteel = (key: string, meters = 1.4) => paintSet(key, N, meters, 0.9, 0.5, (x, y, u, v) => {
  const big = fbm(u, v, 3, 4, 241, 4), brush = vnoise(u, v, 5, 420, 242), br2 = vnoise(u, v, 2, 150, 243), scr = smooth(0.93, 0.99, vnoise(u, v, 4, 260, 244)) * smooth(0.4, 0.6, vnoise(u, v, 6, 9, 245)), dirt = smooth(0.57, 0.7, fbm(u, v, 3, 5, 246, 5)) * (0.4 + 0.6 * vnoise(u, v, 60, 60, 247)), tar = smooth(0.62, 0.78, fbm(u, v, 5, 5, 248, 4));
  const c = lerp3(lerp3(mul(hex("#a4adb8"), 0.8 + 0.2 * big + 0.14 * brush + 0.08 * br2 + 0.25 * scr), hex("#8a7f78"), 0.45 * tar), hex("#8f6a4b"), 0.62 * dirt); return { h: 0.5 + 0.22 * big + 0.02 * brush - 0.05 * scr + 0.06 * dirt, c, r: 0.3 + 0.13 * brush + 0.12 * tar + 0.5 * dirt, m: 1 - 0.95 * dirt }; });
/** old wrought iron: dark, hammered, brown in the hollows, bright where hands and earth rub it */
export const oldIron = (key: string, meters = 0.7) => paintSet(key, 512, meters, 1.8, 0.8, (x, y, u, v) => { const ham = fbm(u, v, 9, 9, 251, 3), fine = vnoise(u, v, 160, 160, 252), ru = smooth(0.52, 0.66, fbm(u, v, 4, 4, 253, 5)), wear = smooth(0.7, 0.8, ham); return { h: 0.5 + 0.2 * ham + 0.05 * fine, c: lerp3(lerp3(mul(hex("#50545d"), 0.75 + 0.4 * ham + 0.1 * fine), hex("#83553a"), 0.6 * ru), hex("#a9adb4"), 0.55 * wear * (1 - ru)), r: 0.5 + 0.35 * ru - 0.12 * wear, m: 0.9 - 0.75 * ru }; });

// ---- sprites ----
const S = 320;
/** one heap of storm cloud, lit from above: a cluster of round billows with smaller ones on their rims, a flat dark base, ragged soft edges */
const billow = (seed: number) => { const r = rng(seed), B: [number, number, number][] = []; for (let i = 0; i < 9; i++) B.push([lerp(-0.52, 0.52, (i + r()) / 9), -0.12 + 0.34 * r() * (1 - Math.abs(i - 4) / 6), 0.2 + 0.13 * r()]); for (let g = 0, a = 0; g < 2; g++) { const b = B.length; for (let i = a; i < b; i++) for (let k = 0; k < (g ? 3 : 6); k++) { const [x, y, q] = B[i], t = (-0.15 + 1.3 * r()) * Math.PI, s = q * (0.34 + 0.22 * r()); B.push([x + Math.cos(t) * q * 0.86, y + Math.sin(t) * q * 0.86, s]); } a = b; }
  const px = new Uint8Array(S * S * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, w = 0.09 * (fbm(u, v, 6, 6, seed + 5, 4) - 0.5), w2 = 0.09 * (fbm(u, v, 6, 6, seed + 9, 4) - 0.5), X = (u - 0.5) * 2.05 + w, Y = (v - 0.42) * 2.05 + w2; let z = -1, nx = 0, ny = 0, wt = 0; for (const [a, b, q] of B) { const dx = X - a, dy = Y - b, d = (dx * dx + dy * dy) / (q * q); if (d >= 1) continue; const zz = q * Math.sqrt(1 - d) + 0.35 * q; z = Math.max(z, zz); const k = Math.exp((zz - 0.4) * 22); nx += (k * dx) / q; ny += (k * dy) / q; wt += k; }
    const i = (y * S + x) * 4, f = fbm(u, v, 14, 14, seed + 3, 3); if (z < 0) { px[i] = px[i + 1] = px[i + 2] = 120; continue; } nx /= wt; ny /= wt; const lit = clamp01(0.4 + 0.5 * ny + 0.16 * nx + 0.42 * Y + 0.2 * (f - 0.5)), a = smooth(0.03, 0.17, z) * smooth(-0.6, -0.12, Y + 0.16 * (f - 0.5)), c = paintTone(["#4b5366", "#69738a", "#959eb0", "#cfd4db", "#f3f1ec"], lit); px[i] = 255 * c[0]; px[i + 1] = 255 * c[1]; px[i + 2] = 255 * c[2]; px[i + 3] = 255 * a; }
  const t = dataTex(px, S, S, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const billows = () => [301, 317, 333, 349].map(billow);
/** a puff of spray: hundreds of droplets in a thin haze */
export const sprayPuff = () => { const M = 256, a = new Float32Array(M * M), r = rng(402); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const d = Math.hypot(x / M - 0.5, y / M - 0.5) * 2, f = fbm(x / M, y / M, 7, 7, 403, 4); a[y * M + x] = 0.5 * smooth(1, 0.1, d + 0.7 * (f - 0.5)) * (0.45 + 0.9 * f); } for (let i = 0; i < 620; i++) { const q = 0.47 * Math.sqrt(r()), t = r() * 6.283, cx = (0.5 + q * Math.cos(t)) * M, cy = (0.5 + q * Math.sin(t)) * M, s = 0.7 + 2.3 * r() ** 3, k = (0.95 - 1.1 * q) * (0.6 + 0.4 * r()); for (let y = Math.floor(cy - s - 1); y <= cy + s + 1; y++) for (let x = Math.floor(cx - s - 1); x <= cx + s + 1; x++) if (x >= 0 && y >= 0 && x < M && y < M) a[y * M + x] = Math.max(a[y * M + x], k * smooth(s + 0.8, s - 0.5, Math.hypot(x - cx, y - cy))); }
  const px = new Uint8Array(M * M * 4).fill(255); for (let i = 0; i < M * M; i++) px[i * 4 + 3] = 255 * clamp01(a[i]); const t = dataTex(px, M, M, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
