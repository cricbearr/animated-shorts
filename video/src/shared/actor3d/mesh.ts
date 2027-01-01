// Moving surfaces for the 3D puppets: every vertex is a pure function of the frame, so a frame looks the same whichever way the render gets to it.
import * as THREE from "three";
import { OVERLAY } from "../render/layers";

export type V3 = [number, number, number];
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]), unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** the thin ink line: the back of the same surface, pushed out by a fixed number of pixels at 1080 x 1920, never more than `max` metres (so far people don't turn black) */
const inkCache = new Map<string, THREE.ShaderMaterial>();
export const inkLine = (px = 2.3, max = 0.0045, col = "#1b1222") => { const k = `${px}|${max}|${col}`; let m = inkCache.get(k); if (!m) { m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { px: { value: px }, mx: { value: max }, col: { value: new THREE.Color(col) } },
  vertexShader: "uniform float px; uniform float mx; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vec4 c = projectionMatrix * mv; vec2 hs = vec2(540.0, 960.0); vec2 d = (projectionMatrix * vec4(n, 0.0)).xy * hs; d *= min(1.0, length(n.xy) * 2.5) / max(length(d), 1e-5); float w = min(px, mx * projectionMatrix[1][1] / max(c.w, 1e-3) * 960.0); c.xy += d * w / hs * c.w; c.z += 0.0004 * c.w; gl_Position = c; }",
  fragmentShader: "uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }" }); inkCache.set(k, m); } return m; };
/** a mesh and its ink line; both share the geometry, so a moving surface keeps its line */
export const inked = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, o: { line?: boolean | number; cast?: boolean; name?: string } = {}) => { const x = new THREE.Mesh(g, m); x.castShadow = o.cast !== false; x.receiveShadow = true; x.name = o.name ?? "a3"; x.frustumCulled = false; parent.add(x); if (o.line !== false) { const l = new THREE.Mesh(g, inkLine(typeof o.line === "number" ? o.line : undefined)); l.layers.set(OVERLAY); l.frustumCulled = false; l.name = "a3line"; l.castShadow = false; x.add(l); } return x; };

/** a grid of nu x nv points; wrap = the u direction closes. fn(u, v) with u, v in 0..1 writes into out */
export class Grid { g = new THREE.BufferGeometry(); pos: Float32Array; private nor: Float32Array; col: Float32Array; private o: V3 = [0, 0, 0];
  constructor(private nu: number, private nv: number, private wrap: boolean, private flip = false) { const U = nu + 1, n = U * (nv + 1), uv = new Float32Array(n * 2), ix: number[] = []; this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.col = new Float32Array(n * 3).fill(1);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * U + i; uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; if (i < nu && j < nv) { const a = k, b = k + 1, c = k + U, d = k + U + 1; if (flip) ix.push(a, b, c, b, d, c); else ix.push(a, c, b, b, c, d); } }
    this.g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); this.g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3)); this.g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); this.g.setAttribute("color", new THREE.BufferAttribute(this.col, 3)); this.g.setIndex(ix); }
  /** colours once (or whenever they change) */
  paint(fn: (u: number, v: number) => V3) { const U = this.nu + 1; for (let j = 0; j <= this.nv; j++) for (let i = 0; i <= this.nu; i++) { const c = fn(i / this.nu, j / this.nv), k = (j * U + i) * 3; this.col[k] = c[0]; this.col[k + 1] = c[1]; this.col[k + 2] = c[2]; } (this.g.attributes.color as THREE.BufferAttribute).needsUpdate = true; return this; }
  uvMetres(w: number, h: number) { const a = this.g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * w, a.getY(i) * h); return this; }
  set(fn: (u: number, v: number, out: V3) => void) { const { nu, nv, pos: P, nor: N, o } = this, U = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { fn(i / nu, j / nv, o); const k = (j * U + i) * 3; P[k] = o[0]; P[k + 1] = o[1]; P[k + 2] = o[2]; }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const i0 = i > 0 ? i - 1 : this.wrap ? nu - 1 : 0, i1 = i < nu ? i + 1 : this.wrap ? 1 : nu, j0 = Math.max(0, j - 1), j1 = Math.min(nv, j + 1), a = (j * U + i0) * 3, b = (j * U + i1) * 3, c = (j0 * U + i) * 3, d = (j1 * U + i) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[c], vy = P[d + 1] - P[c + 1], vz = P[d + 2] - P[c + 2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const l = Math.hypot(x, y, z), s = (this.flip ? -1 : 1) / (l || 1); const k = (j * U + i) * 3; if (l < 1e-9) { N[k] = 0; N[k + 1] = j < nv / 2 ? 1 : -1; N[k + 2] = 0; } else { N[k] = x * s; N[k + 1] = y * s; N[k + 2] = z * s; } }
    (this.g.attributes.position as THREE.BufferAttribute).needsUpdate = true; (this.g.attributes.normal as THREE.BufferAttribute).needsUpdate = true; return this; }
}
/** a grid that never moves */
export const surf = (nu: number, nv: number, wrap: boolean, fn: (u: number, v: number, out: V3) => void, flip = false) => new Grid(nu, nv, wrap, flip).set(fn).g;

/** a round tube through points that move: limbs, lips, brows. r(t) = radius along it; the ends are rounded */
export class Tube { grid: Grid; constructor(private n: number, private sides = 10, private closed = false) { this.grid = new Grid(sides, n, true); }
  get g() { return this.grid.g; }
  set(at: (t: number) => V3, r: (t: number) => number, hint: V3 = [0, 0, 1]) { const { n } = this, P = Array.from({ length: n + 1 }, (_, i) => at(i / n)), F: [V3, V3][] = []; let side = hint;
    for (let i = 0; i <= n; i++) { const a = P[i > 0 ? i - 1 : this.closed ? n - 1 : 0], b = P[i < n ? i + 1 : this.closed ? 1 : n]; let T = sub(b, a); T = len(T) < 1e-7 ? [0, -1, 0] : unit(T); let s = add(side, T, -dot(side, T)); if (len(s) < 1e-4) s = cross(T, [0.3, 0.9, 0.1]); s = unit(s); side = s; F.push([s, cross(T, s)]); }
    this.grid.set((u, v, o) => { const i = Math.round(v * n), [a, b] = F[i], R = r(v) * (this.closed ? 1 : Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(v - 0.5) * 2 * n - (n - 2)) ** 2 / 4.03))), w = -u * Math.PI * 2, c = Math.cos(w) * R, q = Math.sin(w) * R, p = P[i]; o[0] = p[0] + a[0] * c + b[0] * q; o[1] = p[1] + a[1] * c + b[1] * q; o[2] = p[2] + a[2] * c + b[2] * q; }); }
}

/** a damped spring as the sum over the last frames: what hangs or sits loose follows late and swings past. w = how fast it swings (radians a frame), d = frames until it calms down */
export const spring = (w: number, d: number, n = 16) => { const h = Array.from({ length: n }, (_, k) => Math.exp(-k / d) * Math.sin(w * (k + 1))), s = h.reduce((a, b) => a + b, 0); return h.map((x) => x / s); };
/** how far the loose thing is behind now: x(k) = the value k frames ago */
export const lag = (h: number[], x: (k: number) => number) => { let s = 0; const x0 = x(0); for (let k = 0; k < h.length; k++) s += h[k] * (x(k) - x0); return s; };
