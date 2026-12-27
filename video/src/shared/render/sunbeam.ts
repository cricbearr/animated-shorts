// Sunlight you can see in the air (owner, 2026-12-27): golden haze where low sun comes through an opening (gate, door, window), dust drifting in it, optional
// split beams (bars, leaves), and grass / leaves that glow when the sun is behind them. The sun patch on the ground needs nothing from here: the wall's real
// shadow makes it. Use it on one or two shots that matter (skill/RENDERING.md 3.10), not everywhere.
//   const air = sunbeam({ c: [0, 1.4, -4], w: 2, h: 2.8, sun: light.sunDir, len: 5 }); root.add(air.root);   // c = middle of the opening
//   air.show(on, f / FPS); air.clearTo(cam, HIM, HER);                                                     // every frame; the people stay out of the haze
// The haze fills the slanted box the light makes behind the opening. It is drawn as thin layers facing the lens, each hidden by whatever stands in front of it,
// so people have the glow behind them. In front of them it is almost gone (clearTo): haze over a drawing turned the
// black outlines and arms brown (owner's look test, 2026-12-27). Nothing here casts or receives shadows; OVERLAY layer, so no AO on it.
import * as THREE from "three";
import { OVERLAY } from "./layers";
import { LFB } from "./lfb";

export type V3 = [number, number, number];
export type SunbeamOpts = {
  /** middle, width and height of the opening (metres); across = the direction of its width (default x) */
  c: V3; w: number; h: number; across?: V3;
  /** world direction TOWARD the sun (StageLight.sunDir); how far the light reaches past the opening */
  sun: V3; len?: number;
  col?: string;
  /** haze strength (0.2 a hint, 0.5 golden, 0.8 thick); rays 0..1 = how clearly it splits into beams, slats = how many beams */
  haze?: number; rays?: number; slats?: number;
  /** a round top on the opening, as a share of its height (gate arch) */
  arch?: number;
  dust?: number; layers?: number; seed?: number;
  /** height of the ground (default 0): the haze fades into it, else every layer leaves a faint line where it meets it */
  floor?: number;
};

const COMMON = /* glsl */ `
uniform mat3 uInv; uniform vec3 uO; uniform float uT, uArch, uRays, uSlats;
float h3(vec3 p) { uvec3 q = uvec3(ivec3(floor(p))); uint h = q.x * 1597334677u ^ q.y * 3812015801u ^ q.z * 2654435761u; h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16; return float(h >> 8) * (1.0 / 16777216.0); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
// how much sun the air at a point gets: q.x across the opening, q.y up it (0..1), q.z along the light (0 at the opening, 1 at the end)
float lit(vec3 q) {
  if (q.z < 0.0 || q.z > 1.0) return 0.0;
  float e = 0.05 + 0.16 * q.z, ax = smoothstep(0.0, e, q.x) * smoothstep(0.0, e, 1.0 - q.x);
  float dx = 2.0 * q.x - 1.0, top = 1.0 - uArch * (1.0 - sqrt(max(0.0, 1.0 - dx * dx)));
  float ay = smoothstep(0.0, 0.03, q.y) * smoothstep(0.0, e, top - q.y);
  float s = q.x * uSlats + 0.35 * n3(vec3(q.x * 9.0, 3.0, 1.0)), beam = smoothstep(0.12, 0.42, abs(fract(s) - 0.5) * 2.0 + 0.25 * n3(vec3(floor(s) * 7.0, 1.0, 5.0)));
  float fall = smoothstep(0.0, 0.03, q.z) * pow(1.0 - q.z, 1.6);
  return ax * ay * fall * mix(1.0, 1.25 * beam, uRays * (1.0 - 0.4 * q.z));
}`;

export const sunbeam = (o: SunbeamOpts) => {
  const len = o.len ?? 5, N = o.layers ?? 26, D = new THREE.Vector3(...o.sun).normalize().negate(), across = new THREE.Vector3(...(o.across ?? [1, 0, 0])).normalize();
  const U = across.multiplyScalar(o.w), V = new THREE.Vector3(0, o.h, 0), S = D.clone().multiplyScalar(len), O = new THREE.Vector3(...o.c).addScaledVector(U, -0.5).addScaledVector(V, -0.5);
  const inv = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeBasis(U, V, S)).invert();
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => O.clone().addScaledVector(U, i & 1).addScaledVector(V, (i >> 1) & 1).addScaledVector(S, i >> 2));
  const shared = { uInv: { value: inv }, uO: { value: O }, uT: { value: 0 }, uArch: { value: o.arch ?? 0 }, uRays: { value: o.rays ?? 0 }, uSlats: { value: o.slats ?? 5 },
    uCol: { value: new THREE.Color(o.col ?? "#ffc27a") }, uK: { value: 1 } };
  const root = new THREE.Group(), base = { transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending } as const;

  // ---- the haze: N layers across the lens at increasing depth; each pixel asks how lit the air is there
  const g = new THREE.BufferGeometry(), pos: number[] = [];
  for (let i = N - 1; i >= 0; i--) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) pos.push(x, y, (i + 0.5) / N);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const haze = new THREE.ShaderMaterial({ ...base, side: THREE.DoubleSide,
    uniforms: { ...shared, uD: { value: new THREE.Vector2(0, 0) }, uBox: { value: new THREE.Vector4(-1, -1, 1, 1) }, uHaze: { value: (o.haze ?? 0.45) }, uStep: { value: 0 }, uSun: { value: D.clone().negate() }, uClear: { value: 0.25 }, uFloor: { value: o.floor ?? 0 } },
    vertexShader: /* glsl */ `uniform vec2 uD; uniform vec4 uBox; uniform float uStep; varying vec3 vW; varying float vD;
void main() {
  float d = mix(uD.x, uD.y, position.z); vec2 s = mix(uBox.xy, uBox.zw, position.xy * 0.5 + 0.5);
  vec3 v = vec3((s.x + projectionMatrix[2][0]) * d / projectionMatrix[0][0], (s.y + projectionMatrix[2][1]) * d / projectionMatrix[1][1], -d);
  vW = cameraPosition + transpose(mat3(viewMatrix)) * v; vD = d; gl_Position = projectionMatrix * vec4(v * (d - 0.5 * uStep) / d, 1.0); // drawn at the front of its slab, asked in the middle
}`,
    fragmentShader: COMMON + /* glsl */ `uniform vec3 uCol, uSun; uniform float uK, uHaze, uStep, uClear, uFloor; varying vec3 vW; varying float vD;
void main() {
  float a = lit(uInv * (vW - uO)); if (a <= 0.0005) discard;
  vec3 p = vW * 1.1 + vec3(0.05, -0.02, 0.03) * uT; float cloud = 0.55 + 0.9 * (0.65 * n3(p) + 0.35 * n3(p * 2.7 + 4.0));
  vec3 ray = vW - cameraPosition; float toSun = max(0.0, dot(normalize(ray), uSun)), near = smoothstep(uClear, uClear + 0.85, length(ray)); // brighter looking into the light; clear up to the people
  float down = cameraPosition.y - vW.y, hit = down > 1e-4 ? vD * (cameraPosition.y - uFloor) / down : 1e6; near *= clamp((hit - vD) / uStep + 0.5, 0.0, 1.0); // only the part of the slab above the ground
  gl_FragColor = vec4(uCol * uK * uHaze * 0.45 * uStep * a * cloud * near * (0.45 + 0.75 * toSun * toSun), 1.0);
}` });
  const hz = new THREE.Mesh(g, haze), p4 = new THREE.Vector4(), v3 = new THREE.Vector3();
  hz.onBeforeRender = (_r, _s, cam) => {
    const c = cam as THREE.PerspectiveCamera; let d0 = Infinity, d1 = -Infinity, x0 = 1, y0 = 1, x1 = -1, y1 = -1, behind = false;
    for (const q of corners) { const d = -v3.copy(q).applyMatrix4(c.matrixWorldInverse).z; d0 = Math.min(d0, d); d1 = Math.max(d1, d);
      if (d < 0.05) { behind = true; continue; } p4.set(v3.x, v3.y, v3.z, 1).applyMatrix4(c.projectionMatrix); const X = p4.x / p4.w, Y = p4.y / p4.w; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
    d0 = Math.max(d0, c.near * 1.5, 0.05, haze.uniforms.uClear.value * 0.8); d1 = Math.max(d1, d0);
    if (behind) { x0 = y0 = -1; x1 = y1 = 1; }
    const cl = (v: number) => Math.max(-1, Math.min(1, v)), un = haze.uniforms;
    un.uD.value.set(d0, d1); un.uBox.value.set(cl(x0), cl(y0), cl(x1), cl(y1)); un.uStep.value = (d1 - d0) / N; haze.uniformsNeedUpdate = true;
  };

  // ---- dust: soft specks drifting through the lit air
  const n = o.dust ?? 90, seeds: number[] = [], sd = o.seed ?? 1; const rnd = (i: number, k: number) => { const x = Math.sin((i + sd * 131) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const at: number[] = []; for (let i = 0; i < n; i++) { at.push(rnd(i, 1), rnd(i, 2), rnd(i, 3) ** 1.4 * 0.85); seeds.push(rnd(i, 4), rnd(i, 5)); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); dg.setAttribute("aS", new THREE.Float32BufferAttribute(seeds, 2));
  const dust = new THREE.ShaderMaterial({ ...base, uniforms: { ...shared, uM: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeBasis(U, V, S)) }, uPx: { value: 1920 } },
    vertexShader: COMMON + /* glsl */ `uniform mat3 uM; uniform float uPx; attribute vec2 aS; varying float vA;
void main() {
  vec3 q = position; q.xy = fract(q.xy + vec2(0.012, -0.01) * uT * (0.4 + aS.x) + 0.012 * vec2(sin(uT * 0.7 + aS.x * 40.0), cos(uT * 0.6 + aS.y * 40.0)));
  vec4 m = viewMatrix * vec4(uO + uM * q, 1.0); float d = max(0.05, -m.z);
  gl_Position = projectionMatrix * m; gl_PointSize = clamp((0.005 + 0.006 * aS.y) * projectionMatrix[1][1] * 0.5 * uPx / d, uPx / 1920.0, 9.0 * uPx / 1920.0);
  vA = lit(q) * (0.45 + 0.55 * sin(uT * (1.0 + 2.0 * aS.x) + aS.y * 30.0)) * smoothstep(0.5, 1.4, d);
}`,
    fragmentShader: /* glsl */ `uniform vec3 uCol; uniform float uK; varying float vA;
void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(mix(uCol, vec3(1.0), 0.5) * uK * max(0.0, vA) * smoothstep(1.0, 0.2, r) * 0.8, 1.0); }` });
  const pts = new THREE.Points(dg, dust), sz = new THREE.Vector2();
  pts.onBeforeRender = (r) => { const rt = r.getRenderTarget(); dust.uniforms.uPx.value = rt ? rt.height : r.getDrawingBufferSize(sz).y; dust.uniformsNeedUpdate = true; };

  for (const m of [hz, pts]) { m.layers.set(OVERLAY); m.renderOrder = 6; m.frustumCulled = false; root.add(m); }
  return {
    root, haze, dust,
    /** on this shot or not; t in seconds; k = extra strength (fade it in, or up when a door opens); warm by day, set col for night */
    show(on: boolean, t = 0, k = 1) { root.visible = on && k > 0.002; shared.uT.value = t; shared.uK.value = k; },
    /** keep the haze behind these people (their feet): call it every frame, with everybody whose drawing must stay clean */
    clearTo(cam: THREE.Camera, ...who: V3[]) { haze.uniforms.uClear.value = who.length ? Math.max(...who.map((p) => Math.hypot(cam.position.x - p[0], cam.position.z - p[2]))) + 0.1 : 0.25; },
    /** where the middle of the light lands on the ground: put the thing that matters there */
    lands: (y = 0): V3 => { const s = (o.c[1] - y) / Math.max(1e-3, -D.y); return [o.c[0] + D.x * s, y, o.c[2] + D.z * s]; },
  };
};

/** grass and leaves that light up when the sun shines through them toward the lens. Wraps an existing standard material (once); shade stays shade, because it
 *  uses the sun's real shadow. The mesh needs receiveShadow. k ~1 for grass, ~0.7 for leaves */
export const glowThrough = <T extends THREE.Material>(m: T, k = 1, col = "#e6ff8a"): T => {
  if (m.userData.glowThrough) return m; m.userData.glowThrough = true;
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m), u = { uThruK: { value: k }, uThruCol: { value: new THREE.Color(col) } };
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r); Object.assign(sh.uniforms, u);
    if (!sh.fragmentShader.includes("#include <lights_fragment_begin>")) throw new Error("glowThrough: this material has no standard light loop");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uThruK; uniform vec3 uThruCol;")
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{ vec3 toSun = directionalLights[ 0 ].direction; float into = pow( clamp( dot( - normalize( vViewPosition ), toSun ), 0.0, 1.0 ), 2.0 ), off = 0.4 + 0.6 * clamp( - dot( normal, toSun ) * 0.5 + 0.5, 0.0, 1.0 );
  reflectedLight.directDiffuse += diffuseColor.rgb * uThruCol * directionalLights[ 0 ].color * sunVis * uThruK * 0.55 * off * ( 0.15 + 0.85 * into ); }
#endif`);
  };
  m.customProgramCacheKey = () => key() + "|thru"; m.needsUpdate = true;
  return m;
};
