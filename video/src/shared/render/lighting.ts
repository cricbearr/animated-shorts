// Shared lighting for the stylized renderer (visual overhaul 2026-12-20, proven on the VisualBench in `day`).
//
//   - ONE shadow-casting sun (PCF soft, 4096) at a real intensity. Walls, roofs and ceilings cast, so interiors are lit
//     by what really comes through the openings (no fake light pools).
//   - Image-based ambient light (scene.environment): a PMREM of a softened sky over sunlit ground outdoors, and a PMREM
//     of a simple light model of each interior (wall / floor / ceiling colours, bright openings, the sunlit patch).
//     This is what makes materials respond differently (metal reflects, oiled wood glints, plaster stays matte) and
//     fills shadows with coloured light instead of a flat shade colour.
//   - Optional warm bounce light at an interior's sunlit patch (cheap stand-in for light bounced off the floor).
//   - Haze: fog in the horizon colour from 30 m.
//   - Exposure through light intensities only (deterministic per shot, no auto exposure), so the look_check
//     brightness gate is met with light, not by lifting the shadows.
//   - A painted sky dome (gradient, sun-lit fbm cloud layer, sun disc) on the OVERLAY layer.
// Presets are STARTING POINTS: a short may override any value per shot (ShotLight.expo, apply(..., { expo, env })) or
// copy a preset and tune it. PRESET_STATUS says which are production-ready; skill/RENDERING.md has the table.
// Validate a preset on the bench: `node scripts/phase4_mac.mjs --presets` (stills + drafts for golden / overcast / night).
import * as THREE from "three";
import { OVERLAY } from "./layers";

export type V3 = [number, number, number];
export type Preset = {
  /** sun (or moon) colour, intensity, an elevation override in degrees (keeps the shot's azimuth), and inK: the sun's
   *  share indoors (sunlit floors through a window blow out long before the room is bright: keep the beam controlled) */
  sun: { col: string; I: number; el?: number; inK?: number };
  sky: { zen: string; mid: string; hor: string; gnd: string; sunCol: [number, number, number]; clouds: number; disc: number };
  /** softened sky used as the outdoor ambient light (a full-blue sky turns every stone top blue) */
  env: { zen: string; mid: string; ground: [number, number, number]; out: number; in: number; bounce: number };
  fog: { near: number; far: number };
  expo: { out: number; in: number };
  /** light on the character cards: ambient (inside / outside), sun share, floor bounce tint */
  card: { ambIn: V3; ambOut: V3; sunIn: V3; sunOut: V3; groundIn: V3; groundOut: V3 };
};
export type PresetName = "day" | "golden" | "overcast" | "night";
/** "verified" = shown on renders that pass look_check / motion_check and the owner's review; "pending" = first settings,
 *  waiting for the --presets validation run. Update with the date and evidence when a preset is validated. */
export const PRESET_STATUS: Record<PresetName, string> = {
  day: "verified 2026-12-21 (VisualBench, Phase 4: brightness 137-138, all gates pass; interiors and exteriors)",
  golden: "verified 2026-12-21 (bench, Phase 5 re-check: brightness 133, warm sky, long low shadows; interiors 128)",
  overcast: "verified 2026-12-21 (bench, Phase 5 re-check: brightness 143, interiors 129-131, exteriors 159-165)",
  night: "verified for EXTERIORS 2026-12-21 (bench: readable moonlit yard at brightness 71-88, dark by design: keep night <= 25 % of the runtime so the short passes look_check); interiors need roomLight('lamplit') + practical lamps, not yet validated",
};
export const PRESETS: Record<PresetName, Preset> = {
  day: {
    sun: { col: "#fff1dc", I: 3.2, inK: 0.55 },
    sky: { zen: "#3f7fd6", mid: "#7fb0ea", hor: "#dbe7f2", gnd: "#b9b3a6", sunCol: [1.0, 0.92, 0.8], clouds: 1, disc: 1 },
    env: { zen: "#9cb8dc", mid: "#c8d8ea", ground: [0.42, 0.36, 0.27], out: 1.05, in: 2.2, bounce: 2.6 },
    fog: { near: 30, far: 420 }, expo: { out: 1.06, in: 1.14 },
    card: { ambIn: [0.66, 0.62, 0.56], ambOut: [0.6, 0.62, 0.66], sunIn: [0.62, 0.56, 0.46], sunOut: [0.6, 0.56, 0.48], groundIn: [0.62, 0.58, 0.52], groundOut: [0.62, 0.52, 0.4] },
  },
  golden: {
    sun: { col: "#ffb877", I: 3.4, el: 12, inK: 0.6 },
    sky: { zen: "#5d78b8", mid: "#e8b08a", hor: "#ffd59a", gnd: "#b09070", sunCol: [1.0, 0.7, 0.42], clouds: 0.9, disc: 1 },
    env: { zen: "#9aa6c8", mid: "#e8c4a8", ground: [0.45, 0.33, 0.22], out: 1.1, in: 1.8, bounce: 2.8 },
    fog: { near: 25, far: 360 }, expo: { out: 1.17, in: 1.24 }, // Phase 5 run 1: 129 overall, interiors 124
    card: { ambIn: [0.66, 0.58, 0.52], ambOut: [0.6, 0.56, 0.6], sunIn: [0.7, 0.5, 0.32], sunOut: [0.7, 0.5, 0.32], groundIn: [0.66, 0.54, 0.44], groundOut: [0.66, 0.5, 0.36] },
  },
  overcast: { // soft light, weak shadows, bright grey sky
    sun: { col: "#f4f6fa", I: 1.0 },
    sky: { zen: "#a9b6c6", mid: "#cbd3dc", hor: "#e6eaee", gnd: "#a8a49c", sunCol: [0.3, 0.3, 0.3], clouds: 0.6, disc: 0 },
    env: { zen: "#d0d8e2", mid: "#e2e6ea", ground: [0.4, 0.38, 0.34], out: 1.6, in: 2.0, bounce: 0.6 },
    fog: { near: 20, far: 260 }, expo: { out: 1.02, in: 1.24 }, // Phase 5 run 1: interiors 125-127, exteriors 168-174
    card: { ambIn: [0.86, 0.84, 0.82], ambOut: [0.86, 0.86, 0.88], sunIn: [0.2, 0.2, 0.2], sunOut: [0.2, 0.2, 0.2], groundIn: [0.62, 0.6, 0.56], groundOut: [0.6, 0.58, 0.54] },
  },
  night: { // a clear, readable moonlit night (RETENTION.md 4f: night only where the script says, faces readable)
    sun: { col: "#b8c8ff", I: 1.6, el: 40 },
    sky: { zen: "#14214a", mid: "#2c3f78", hor: "#4f68a8", gnd: "#2a2c40", sunCol: [0.5, 0.56, 0.7], clouds: 0.5, disc: 0.4 },
    env: { zen: "#3a4f88", mid: "#5470b0", ground: [0.12, 0.12, 0.16], out: 1.4, in: 1.4, bounce: 0.4 },
    fog: { near: 30, far: 300 }, expo: { out: 1.35, in: 1.35 },
    card: { ambIn: [0.56, 0.6, 0.76], ambOut: [0.54, 0.6, 0.78], sunIn: [0.36, 0.4, 0.52], sunOut: [0.36, 0.4, 0.52], groundIn: [0.4, 0.42, 0.52], groundOut: [0.4, 0.42, 0.52] },
  },
};

// ---------------------------------------------------------------- sky dome
const SKY_FRAG = /* glsl */ `
uniform vec3 uZen, uMid, uHor, uGnd, uSun, uSunCol; uniform float uSunK, uCloudK, uExpo;
varying vec3 vD;
// integer lattice hash (Phase 4): exact on every GPU and in software WebGL, so clouds match across machines
float h3(vec3 p) { uvec3 q = uvec3(ivec3(floor(p))); uint h = q.x * 1597334677u ^ q.y * 3812015801u ^ q.z * 2654435761u; h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16; return float(h >> 8) * (1.0 / 16777216.0); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vD);
  float el = d.y;
  vec3 c = el > 0.0 ? mix(mix(uHor, uMid, smoothstep(0.0, 0.18, el)), uZen, smoothstep(0.12, 0.75, el)) : mix(uHor, uGnd, smoothstep(0.0, 0.08, -el));
  float mu = max(dot(d, uSun), 0.0);
  c += uSunCol * (0.18 * pow(mu, 6.0) + 0.5 * pow(mu, 60.0));
  if (el > 0.0 && uCloudK > 0.0) {
    vec2 q = d.xz / (el + 0.12) * 1.6;
    vec3 p = vec3(q, 0.0);
    float b = fbm(p * 0.9), dens = smoothstep(0.48, 0.7, b) * smoothstep(0.0, 0.1, el);
    float lit = clamp((b - fbm(p * 0.9 + vec3(uSun.x, 0.0, uSun.z) * 0.18)) * 5.0 + 0.55, 0.0, 1.0);
    vec3 cl = mix(mix(uHor, uZen, 0.35) * 0.85, mix(vec3(1.0), uSunCol, 0.3) * 1.25, lit) * (0.9 + 0.2 * fbm(p * 3.0));
    cl = mix(cl, uHor, (1.0 - smoothstep(0.0, 0.25, el)) * 0.6);
    c = mix(c, cl, dens * uCloudK);
  }
  c += uSunCol * uSunK * smoothstep(0.99955, 0.99975, mu) * 30.0;
  gl_FragColor = vec4(c * uExpo, 1.0);
}`;
export const skyMaterial = (p: Preset, sun: V3, disc = true) => new THREE.ShaderMaterial({
  uniforms: {
    uZen: { value: new THREE.Color(p.sky.zen) }, uMid: { value: new THREE.Color(p.sky.mid) }, uHor: { value: new THREE.Color(p.sky.hor) },
    uGnd: { value: new THREE.Color(p.sky.gnd) }, uSun: { value: new THREE.Vector3(...sun) }, uSunCol: { value: new THREE.Color(...p.sky.sunCol) },
    uSunK: { value: disc ? p.sky.disc : 0 }, uCloudK: { value: p.sky.clouds }, uExpo: { value: 1 },
  },
  vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
});

// ---------------------------------------------------------------- environment maps
/** the light model of one interior: box, surface colours, bright openings (wall, a..b along it, y0..y1, radiance k),
 *  and sunlit floor patches */
export type Interior = {
  box: { x0: number; x1: number; z0: number; z1: number; h: number };
  walls?: string; floor?: string; ceiling?: string;
  openings: { wall: "x0" | "x1" | "z0" | "z1"; a: number; b: number; y0: number; y1: number; k: number; col?: string }[];
  patches?: { c: V3; w: number; d: number; yaw?: number; k: number }[];
  /** where the warm bounce light goes (the middle of the main sunlit patch, ~0.35 m up) */
  bounceAt?: V3;
};
/** indoor starting points (Phase 5). Pick the one that matches where the light comes from, then tune k per opening:
 *  sunlit   sun through windows and an open door, a sun patch on the floor and its warm bounce (verified: VisualBench)
 *  soft     overcast / north light: bright windows, no sun patch, no bounce (pairs with the `overcast` preset)
 *  lamplit  evening or night: dim blue windows; the short adds its own warm lamps (PointLight) and their bulbs */
export const INDOOR = {
  sunlit: { window: { k: 3.0, col: "#eef3fb" }, door: { k: 2.0, col: "#f2ead8" }, patchK: 2.0, bounce: true },
  soft: { window: { k: 2.2, col: "#eef1f5" }, door: { k: 1.6, col: "#eceff2" }, patchK: 0, bounce: false },
  lamplit: { window: { k: 0.5, col: "#9fb3d8" }, door: { k: 0.4, col: "#9fb3d8" }, patchK: 0, bounce: false },
} as const;
export type IndoorLook = keyof typeof INDOOR;
/** build an Interior from an indoor starting point: the room box, its openings (kind: window / door) and, for `sunlit`,
 *  where the sun lands on the floor (patches) and where its bounce goes (bounceAt) */
export const roomLight = (look: IndoorLook, box: Interior["box"], openings: (Omit<Interior["openings"][number], "k" | "col"> & { kind: "window" | "door"; k?: number })[],
  o: { walls?: string; floor?: string; ceiling?: string; patches?: Omit<NonNullable<Interior["patches"]>[number], "k">[]; bounceAt?: V3 } = {}): Interior => {
  const L = INDOOR[look];
  return {
    box: { x0: box.x0, x1: box.x1, z0: box.z0, z1: box.z1, h: box.h }, walls: o.walls, floor: o.floor, ceiling: o.ceiling,
    openings: openings.map(({ kind, k, ...q }) => ({ ...q, k: k ?? L[kind].k, col: L[kind].col })),
    patches: L.patchK ? (o.patches ?? []).map((q) => ({ ...q, k: L.patchK })) : [],
    bounceAt: L.bounce ? o.bounceAt : undefined,
  };
};

const outdoorEnv = (pm: THREE.PMREMGenerator, p: Preset, sun: V3) => {
  const s = new THREE.Scene(), sm = skyMaterial(p, sun, false);
  sm.uniforms.uZen.value.set(p.env.zen); sm.uniforms.uMid.value.set(p.env.mid);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), sm));
  const g = new THREE.Mesh(new THREE.CircleGeometry(49, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(...p.env.ground) }));
  g.rotation.x = -Math.PI / 2; g.position.y = -1.6; s.add(g);
  return pm.fromScene(s, 0.02, 0.1, 100).texture;
};
const indoorEnv = (pm: THREE.PMREMGenerator, I: Interior) => {
  const s = new THREE.Scene(), b = I.box, W = b.x1 - b.x0, D = b.z1 - b.z0, H = b.h, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
  const panel = (w: number, h: number, c: THREE.ColorRepresentation, k: number, pos: V3, rot: V3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.rotation.set(...rot); s.add(m);
  };
  const wc = I.walls ?? "#efe4cf";
  panel(W, D, I.floor ?? "#a59c8c", 0.36, [cx, 0, cz], [-Math.PI / 2, 0, 0]);
  panel(W, D, I.ceiling ?? "#8a6a4c", 0.3, [cx, H, cz], [Math.PI / 2, 0, 0]);
  panel(W, H, wc, 0.42, [cx, H / 2, b.z0], [0, 0, 0]); panel(W, H, wc, 0.42, [cx, H / 2, b.z1], [0, Math.PI, 0]);
  panel(D, H, wc, 0.42, [b.x0, H / 2, cz], [0, Math.PI / 2, 0]); panel(D, H, wc, 0.42, [b.x1, H / 2, cz], [0, -Math.PI / 2, 0]);
  for (const o of I.openings) {
    const w = o.b - o.a, h = o.y1 - o.y0, t = (o.a + o.b) / 2, y = (o.y0 + o.y1) / 2, col = o.col ?? "#eef3fb";
    if (o.wall === "x0") panel(w, h, col, o.k, [b.x0 + 0.01, y, t], [0, Math.PI / 2, 0]);
    else if (o.wall === "x1") panel(w, h, col, o.k, [b.x1 - 0.01, y, t], [0, -Math.PI / 2, 0]);
    else if (o.wall === "z0") panel(w, h, col, o.k, [t, y, b.z0 + 0.01], [0, 0, 0]);
    else panel(w, h, col, o.k, [t, y, b.z1 - 0.01], [0, Math.PI, 0]);
  }
  for (const q of I.patches ?? []) panel(q.w, q.d, "#ffe8c4", q.k, [q.c[0], 0.01, q.c[2]], [-Math.PI / 2, 0, q.yaw ?? 0]);
  s.position.set(-cx, -1.4, -cz); // PMREM captures from the origin: put the room's middle there
  return pm.fromScene(s, 0.04, 0.05, 30).texture;
};

/** a PMREM of the preset's softened sky over ground, for renderers that keep their own sun (shared/render/relight.ts) */
export const makeSkyEnv = (gl: THREE.WebGLRenderer, p: Preset, sun: V3) => { const pm = new THREE.PMREMGenerator(gl); const t = outdoorEnv(pm, p, sun); pm.dispose(); return t; };

// ---------------------------------------------------------------- the light rig
export type ShotLight = { place: "out" | number; shadow: { c: V3; r: number }; expo?: number };
export class StageLight {
  sun = new THREE.DirectionalLight("#fff1dc", 3);
  bounce = new THREE.PointLight("#ffdcb0", 0, 7, 2);
  sky: THREE.Mesh; skyMat: THREE.ShaderMaterial;
  fog = new THREE.Fog("#ffffff", 30, 420);
  envOut: THREE.Texture | null = null; envIn: THREE.Texture[] = []; private gl: THREE.WebGLRenderer | null = null;
  sunDir: V3;
  constructor(root: THREE.Object3D, public preset: Preset, sun: V3, public interiors: Interior[] = []) {
    // an elevation override keeps the given azimuth
    const az = Math.atan2(sun[2], sun[0]);
    this.sunDir = preset.sun.el === undefined ? sun : (() => { const e = (preset.sun.el * Math.PI) / 180; return [Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e)] as V3; })();
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.skyMat = skyMaterial(preset, this.sunDir);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(OVERLAY);
    root.add(this.sun, this.sun.target, this.bounce, this.sky);
  }
  /** build the PMREMs (needs the renderer). Again for a new renderer: a crossfade's second canvas is a new GL context,
   *  and maps from another context render black there (WetphoneRelit, 2026-12-20) */
  prepare(gl: THREE.WebGLRenderer) {
    if (this.envOut && this.gl === gl) return;
    this.gl = gl;
    const pm = new THREE.PMREMGenerator(gl);
    this.envOut = outdoorEnv(pm, this.preset, this.sunDir);
    this.envIn = this.interiors.map((I) => indoorEnv(pm, I));
    pm.dispose();
  }
  /** set the sun, shadow frustum, ambient light, fog and exposure for one shot; returns the card light for the place.
   *  o.sky (2026-12-21, soupbars visual review): multiplies the sky dome's exposure only. Interior shots run the higher
   *  interior exposure, which also lifted the sky seen through windows and blew it out; ~0.7-0.85 keeps a window view
   *  readable without darkening the room. Default 1 = the old behaviour (opt-in, nothing else changes). */
  apply(scene: THREE.Scene, cam: THREE.Camera, L: ShotLight, o: { expo?: number; env?: number; sky?: number } = {}) {
    const P = this.preset, inside = L.place !== "out", s = L.shadow, v = this.sunDir;
    const ex = (L.expo ?? 1) * (inside ? P.expo.in : P.expo.out) * (o.expo ?? 1);
    this.sky.position.copy(cam.position);
    this.sun.position.set(s.c[0] + v[0] * 40, s.c[1] + v[1] * 40, s.c[2] + v[2] * 40); this.sun.target.position.set(...s.c); this.sun.target.updateMatrixWorld();
    const sc = this.sun.shadow.camera;
    sc.left = -s.r; sc.right = s.r; sc.top = s.r; sc.bottom = -s.r; sc.near = 5; sc.far = 90; sc.updateProjectionMatrix();
    this.sun.intensity = P.sun.I * ex * (inside ? P.sun.inK ?? 1 : 1); this.sun.color.set(P.sun.col);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012 * (s.r / 6);
    const I = inside ? this.interiors[L.place as number] : null;
    scene.environment = inside ? this.envIn[L.place as number] ?? this.envOut : this.envOut;
    scene.environmentIntensity = (inside ? P.env.in : P.env.out) * ex * (o.env ?? 1);
    this.bounce.intensity = I?.bounceAt ? P.env.bounce * ex : 0;
    if (I?.bounceAt) this.bounce.position.set(...I.bounceAt);
    this.fog.color.set(P.sky.hor); this.fog.near = P.fog.near; this.fog.far = P.fog.far;
    this.skyMat.uniforms.uExpo.value = ex * (o.sky ?? 1);
    scene.fog = this.fog; scene.background = null;
    const c = P.card;
    return { amb: inside ? c.ambIn : c.ambOut, sun: inside ? c.sunIn : c.sunOut, ground: inside ? c.groundIn : c.groundOut };
  }
}
