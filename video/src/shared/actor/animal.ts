// 3D ANIMALS THAT LOOK DRAWN (owner, 2026-12-27: the donkey read as a plastic toy next to the flat people). A modelled animal keeps its head turns and its
// jaw, but its skin is shaded the way the people are painted: the light of the character cards (cardlit.ts), flat colour, ONE soft shadow on the side away from the
// light, the rim highlight inside the outline on the light side, and an outline as thick as theirs that also runs along every form that turns away (a leg in front of
// the chest, the jaw against the neck). Eyes are drawn by the shader: white, black pupil with a glint that keeps toward the lens, a lid with its own line.
//   const skin = animalSkin(); new Tube(parent, skin, (u, ang) => COL, { rings, seg }).set(stations);   part(parent, geo, skin, pos, rot, scale, { tint });
//   const eye = new Eye(head, [x, y, z], [rx, ry, rz], LID);  eye.set(cameraPosition, { lid: 0.5, fwd: [1, 0, 0] });
// Colours: give the coat a clear colour (25 % saturation or more), keep white for small places, and one bright thing on the animal (a halter, a bow).
// scripts/animal_sheet.ts draws a sheet of it next to a person (no rendering).
import * as THREE from "three";
import { prep } from "../build/geo";
import { CARD_LIT } from "./cardlit";
import { LFB } from "../render/lfb";
import { INK } from "./rig/toon";

export type V3 = [number, number, number];
export type Col = [number, number, number];
export const lin = (h: string): Col => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mixCol = (a: Col, b: Col, k: number): Col => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** the outline in metres: `out` outside the shape (the ink skin), `inn` inside it (the shader). The people's line is 0.025 in all */
export const LINE = { out: 0.013, inn: 0.012 };
/** the picture's light side, for the soft shadow and the rim: direction in the screen plane. Falls back to the upper left when the light is behind the lens */
export const SKIN = { line: { value: LINE.inn }, rim: { value: 1 }, shadow: { value: new THREE.Color(0.56, 0.53, 0.68) }, ink: { value: new THREE.Color(INK) } };

/** the painted look. The same maths is in scripts/animal_sheet.ts: change both */
const PAINT = /* glsl */ `
vec3 alb = diffuseColor.rgb, N = normalize( normal );
vec3 outgoingLight = alb;
#if NUM_DIR_LIGHTS > 0
{
  vec3 S = directionalLights[ 0 ].direction;
  vec2 L2 = normalize( S.xy + vec2( -0.02, 0.12 ) );
  float wpp = 0.7071 * length( vec2( dFdx( vViewPosition.x ), dFdy( vViewPosition.y ) ) );           // metres per pixel here
  float dn = length( vec2( dFdx( N.z ), dFdy( N.z ) ) ), far = 0.5 * N.z / max( dn, 1e-5 ) * wpp;    // metres to where the form turns away
  float turn = step( N.z, 0.62 ), ink = ( 1.0 - smoothstep( uLine - 0.7 * wpp, uLine + 0.7 * wpp, far ) ) * turn;
  float shade = 1.0 - smoothstep( 0.02, 0.4, dot( N, normalize( vec3( L2 * 0.62, 0.78 ) ) ) );
  float eyeK = 0.0;
  #ifdef ANIMAL_EYE
  {
    vec3 q = normalize( vO ); float aa = max( 1e-3, 0.75 * length( fwidth( q ) ) );
    alb = vec3( 1.0 ); eyeK = 1.0; ink *= 0.5;
    alb = mix( uInk, alb, smoothstep( uPupR - aa, uPupR + aa, distance( q, uPup ) ) );
    alb = mix( vec3( 1.0 ), alb, smoothstep( 0.17 - aa, 0.17 + aa, distance( q, uGlint ) ) );
    float y = dot( q, uUp ) - uLid, on = smoothstep( -aa, aa, y );
    alb = mix( alb, diffuseColor.rgb, on ); alb = mix( uInk, alb, smoothstep( 0.085 - aa, 0.085 + aa, abs( y ) ) );
  }
  #endif
  float wrap = clamp( 0.62 + 0.5 * S.z, 0.3, 1.0 );
  vec3 L = uAmb * 1.04 + uSun * mix( 1.0, sunVis, 0.7 ) * wrap;
  float lum = dot( L, vec3( 0.2126, 0.7152, 0.0722 ) ); L *= max( 1.0, uFaceFloor / max( lum, 1e-3 ) );
  vec3 c = alb * mix( vec3( 1.0 ), uShadow, shade * ( 1.0 - 0.75 * eyeK ) );
  float side = smoothstep( 0.3, 0.85, dot( normalize( N.xy + vec2( 1e-5 ) ), L2 ) ), a0 = uLine + 0.006;
  float rim = smoothstep( a0, a0 + 0.004 + wpp, far ) * ( 1.0 - smoothstep( a0 + 0.012, a0 + 0.02 + wpp, far ) ) * turn * side * ( 1.0 - eyeK );
  c = mix( c, mix( c, vec3( 1.0, 0.95, 0.86 ), 0.5 ), 0.9 * uRim * rim * mix( 0.3, 1.0, smoothstep( 0.04, 0.12, dot( alb, vec3( 0.2126, 0.7152, 0.0722 ) ) ) ) );
  c = mix( c, uInk, ink );
  outgoingLight = c * L;
}
#endif
`;
const EYE_DECL = "varying vec3 vO; uniform vec3 uPup, uGlint, uUp; uniform float uLid, uPupR;";
const make = (extra?: Record<string, THREE.IUniform>) => {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (extra) m.defines = { ...(m.defines ?? {}), ANIMAL_EYE: "" };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CARD_LIT, { uLine: SKIN.line, uRim: SKIN.rim, uShadow: SKIN.shadow, uInk: SKIN.ink }, extra ?? {});
    const a = "vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;";
    if (!sh.fragmentShader.includes(a)) throw new Error("animal.ts: three's lambert shader changed");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uAmb, uSun, uShadow, uInk; uniform float uFaceFloor, uLine, uRim;\n" + (extra ? EYE_DECL : ""))
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB).replace(a, PAINT);
    if (extra) sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvO = position;");
  };
  m.customProgramCacheKey = () => "animal1" + (extra ? "e" : ""); m.userData.animal = extra ?? {};
  return m;
};
/** the skin for every part of an animal (colour per vertex); one is enough */
export const animalSkin = () => make();
const inkSkin = () => { const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide }); m.userData.hull = true; return m; };
let INKM: THREE.MeshBasicMaterial | null = null;
const inkMat = () => (INKM ??= inkSkin());

/** no occlusion shading and no edge light of the surroundings on this mesh (it still darkens what stands next to it) */
export const ownLight = (m: THREE.Mesh) => {
  const flag = (v: number) => (_r: unknown, _s: unknown, _c: unknown, _g: unknown, mt: THREE.Material) => { const u = (mt as THREE.ShaderMaterial).uniforms?.uProxy; if (u) { u.value = v; (mt as THREE.ShaderMaterial).uniformsNeedUpdate = true; } };
  m.onBeforeRender = flag(1) as THREE.Object3D["onBeforeRender"]; m.onAfterRender = flag(0) as THREE.Object3D["onAfterRender"]; return m;
};

/** one station of a tube: middle p, half width sideways (a), half height in the plane of the tube (b) */
export type Sta = { p: V3; a: number; b: number };
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
/** a smooth tube through its stations, rebuilt whenever they move, with its ink skin (line: metres outside the shape, 0 = none; k = the scale the animal stands in) */
export class Tube { m: THREE.Mesh; private ink: THREE.Mesh; private pos: THREE.BufferAttribute; private g = new THREE.BufferGeometry(); private ip: THREE.BufferAttribute; private n: number; private S: number; private w: number;
  constructor(parent: THREE.Object3D, mat: THREE.Material, col: (u: number, ang: number) => Col, o: { rings?: number; seg?: number; line?: number } = {}) {
    const n = (this.n = o.rings ?? 20), S = (this.S = o.seg ?? 40), N = (n + 1) * S, c = new Float32Array(N * 3), id: number[] = []; this.w = o.line ?? LINE.out;
    for (let j = 0; j <= n; j++) for (let i = 0; i < S; i++) c.set(col(j / n, (i / S) * 6.28318), (j * S + i) * 3);
    for (let j = 0; j < n; j++) for (let i = 0; i < S; i++) { const a = j * S + i, b = j * S + ((i + 1) % S); id.push(a, a + S, b, b, a + S, b + S); }
    this.pos = new THREE.BufferAttribute(new Float32Array(N * 3), 3); this.ip = new THREE.BufferAttribute(new Float32Array(N * 3), 3);
    this.g.setAttribute("position", this.pos); this.g.setAttribute("color", new THREE.BufferAttribute(c, 3)); this.g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(N * 2), 2)); this.g.setIndex(id);
    const ig = new THREE.BufferGeometry(); ig.setAttribute("position", this.ip); ig.setIndex(id);
    this.m = ownLight(new THREE.Mesh(this.g, mat)); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; parent.add(this.m);
    this.ink = ownLight(new THREE.Mesh(ig, inkMat())); this.ink.frustumCulled = false; if (this.w > 0) parent.add(this.ink); }
  set(st: Sta[]) { const { n, S, pos, ip } = this, K = st.length - 1, g = (i: number) => st[Math.max(0, Math.min(K, i))], C: { p: V3; a: number; b: number }[] = [];
    for (let j = 0; j <= n; j++) { const x = (j / n) * K, i = Math.min(K - 1, Math.floor(x)), t = x - i, [A, B, D, E] = [g(i - 1), g(i), g(i + 1), g(i + 2)], q = (f: (s: Sta) => number) => cr(f(A), f(B), f(D), f(E), t);
      C.push({ p: [q((s) => s.p[0]), q((s) => s.p[1]), q((s) => s.p[2])], a: Math.max(0.002, q((s) => s.a)), b: Math.max(0.002, q((s) => s.b)) }); }
    for (let j = 0; j <= n; j++) { const a = C[Math.max(0, j - 1)].p, b = C[Math.min(n, j + 1)].p, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, c = C[j];
      for (let i = 0; i < S; i++) { const t = (i / S) * 6.28318, u = Math.cos(t), v = Math.sin(t); pos.setXYZ(j * S + i, c.p[0] + nx * v * c.b, c.p[1] + ny * v * c.b, c.p[2] + u * c.a); } }
    pos.needsUpdate = true; this.g.computeVertexNormals(); const no = this.g.attributes.normal, w = this.w;
    for (let i = 0; i < pos.count; i++) ip.setXYZ(i, pos.getX(i) + no.getX(i) * w, pos.getY(i) + no.getY(i) * w, pos.getZ(i) + no.getZ(i) * w); ip.needsUpdate = true; }
}
export const station = (x: number, y: number, a: number, b: number, z = 0): Sta => ({ p: [x, y, z], a, b });

/** any other solid part (teeth, straps, nostrils) with its ink skin */
export const part = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, p: V3, r: V3 = [0, 0, 0], k: V3 = [1, 1, 1], o: { line?: number; tint?: Col } = {}) => {
  const g = new THREE.Group(), w = o.line ?? LINE.out, m = ownLight(new THREE.Mesh(prep(geo.clone(), o.tint ?? 1), mat)), i = geo.clone(); if (!i.attributes.normal) i.computeVertexNormals();
  const ps = i.attributes.position, no = i.attributes.normal; for (let q = 0; q < ps.count; q++) ps.setXYZ(q, ps.getX(q) + (no.getX(q) * w) / k[0], ps.getY(q) + (no.getY(q) * w) / k[1], ps.getZ(q) + (no.getZ(q) * w) / k[2]);
  m.castShadow = m.receiveShadow = true; g.add(m); if (w > 0) g.add(ownLight(new THREE.Mesh(i, inkMat()))); g.position.set(...p); g.rotation.set(...r); g.scale.set(...k); parent.add(g); return g;
};

/** a drawn eye on a ball: it bulges like the head does, but white, pupil, glint and lid are painted, so it reads from every side */
export class Eye { g: THREE.Group; private u = { uPup: { value: new THREE.Vector3(1, 0, 0) }, uGlint: { value: new THREE.Vector3(1, 0, 0) }, uLid: { value: 0.1 }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uPupR: { value: 0.5 } }; private c = new THREE.Vector3(); private f = new THREE.Vector3(); private up = new THREE.Vector3(); private sd = new THREE.Vector3(); private q = new THREE.Quaternion();
  constructor(parent: THREE.Object3D, p: V3, r: V3, lid: Col, o: { line?: number; pupil?: number } = {}) { this.u.uPupR.value = o.pupil ?? 0.5; this.g = part(parent, new THREE.SphereGeometry(1, 40, 28), make(this.u), p, [0, 0, 0], r, { line: o.line ?? 0.017, tint: lid }); }
  /** lid 0 wide open .. 1 shut; fwd = where the animal looks, in the head's own directions; keep 0..1 = how much the pupil stays turned to the lens; tilt: the lid's slant, radians, + = the outer corner on screen-right goes down. The lid is level on SCREEN, however the head hangs */
  set(eye: THREE.Vector3, o: { lid: number; fwd?: V3; keep?: number; tilt?: number }) { const m = this.g.children[0]; m.updateWorldMatrix(true, false); const c = m.worldToLocal(this.c.copy(eye)).normalize(), k = o.keep ?? 0.7;
    const p = this.f.set(...(o.fwd ?? [1, 0, 0])).normalize().multiplyScalar(1 - k).addScaledVector(c, k); 
    const up = this.up.set(0, 1, 0).applyQuaternion(m.getWorldQuaternion(this.q).invert()); up.addScaledVector(c, -up.dot(c)).normalize(); const sd = this.sd.crossVectors(up, c), t = o.tilt ?? 0; this.u.uUp.value.copy(up).multiplyScalar(Math.cos(t)).addScaledVector(sd, Math.sin(t)).normalize();
    p.addScaledVector(up, -0.2).normalize(); this.u.uPup.value.copy(p);
    this.u.uGlint.value.copy(p).addScaledVector(up, 0.2).addScaledVector(sd, -0.2).normalize(); this.u.uLid.value = lerp(1.12, -0.9, Math.max(0, Math.min(1, o.lid))); }
}
