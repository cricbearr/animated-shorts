// Screen-space ambient occlusion for the WORLD only (new look). Replaces the world ink pass in cost:
//   1. world-only normals + depth (camera layer 0: no cards, sky, smoke, beam, puddle; plus AO_PROXY stand-ins that
//      occlude their surroundings but get no AO themselves) at HALF resolution
//   2. AO at half resolution: 16 spiral samples within a world radius around each pixel, horizon-style term
//      (a neighbour above the pixel's tangent plane occludes it), deterministic per-pixel rotation (no shimmer)
//   3. 2 depth-aware blur passes (separable, half res)
//   4. composite at full resolution: colour *= mix(1, ao, strength) only where the world is what we see (cards
//      in front stay untouched, so a character never carries a dark halo) and not on the sky
// Same Pass pattern as the shorts' ink.ts (writes back into the input buffer, keeps the composer's depth texture).
import * as THREE from "three";
import { Pass } from "postprocessing";
import { OVERLAY as NOINK, AO_PROXY } from "./layers";

const FS_VERT = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const NORMAL_VERT = /* glsl */ `
#include <common>
varying vec3 vN;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  vN = transformedNormal;
  #include <begin_vertex>
  #include <project_vertex>
}`;
// alpha 0 marks "no AO here" (sky / cleared, and AO proxies: they occlude their neighbours but get none themselves)
const NORMAL_FRAG = "uniform float uProxy; varying vec3 vN; void main() { gl_FragColor = vec4(normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), 1.0 - uProxy); }";

const AO_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tNormal; uniform sampler2D tDepth;
uniform vec2 res; uniform float cNear; uniform float cFar; uniform float p00; uniform float p11;
uniform float radius; uniform float bias; uniform float power;
varying vec2 vUv;
float vz(vec2 uv) { return -perspectiveDepthToViewZ(textureLod(tDepth, uv, 0.0).x, cNear, cFar); }
vec3 vpos(vec2 uv, float d) { vec2 n = uv * 2.0 - 1.0; return vec3(n.x * d / p00, n.y * d / p11, -d); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec4 nc = textureLod(tNormal, vUv, 0.0);
  if (nc.a < 0.5) { gl_FragColor = vec4(1.0); return; }
  float z = vz(vUv);
  if (z > 120.0) { gl_FragColor = vec4(1.0); return; }
  vec3 P = vpos(vUv, z), N = normalize(nc.xyz);
  float rpx = clamp(radius * p11 * 0.5 * res.y / z, 3.0, 90.0);       // world radius -> half-res pixels
  float a0 = ign(gl_FragCoord.xy) * 6.2831853, occ = 0.0;
  for (int i = 0; i < 16; i++) {
    float t = (float(i) + 0.5) / 16.0, a = a0 + float(i) * 2.399963;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * t * rpx / res;
    float zs = vz(uv);
    vec3 v = vpos(uv, zs) - P;
    float d2 = dot(v, v), d = sqrt(d2);
    float fall = 1.0 - smoothstep(radius * 0.6, radius * 1.6, d);
    occ += max(0.0, dot(N, v / max(d, 1e-4)) - bias) * fall;
  }
  float ao = clamp(1.0 - occ / 16.0 * 2.2, 0.0, 1.0);
  gl_FragColor = vec4(vec3(pow(ao, power)), 1.0);
}`;

const BLUR_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tAO; uniform sampler2D tDepth; uniform vec2 dir; uniform float cNear; uniform float cFar;
varying vec2 vUv;
float vz(vec2 uv) { return -perspectiveDepthToViewZ(textureLod(tDepth, uv, 0.0).x, cNear, cFar); }
void main() {
  float z0 = vz(vUv), s = 0.0, w = 0.0;
  for (int i = -4; i <= 4; i++) {
    vec2 uv = vUv + dir * float(i);
    float wi = exp(-float(i * i) / 10.0) * (1.0 - smoothstep(0.0, 0.06, abs(vz(uv) - z0) / z0));
    s += textureLod(tAO, uv, 0.0).r * wi; w += wi;
  }
  gl_FragColor = vec4(vec3(s / max(w, 1e-4)), 1.0);
}`;

const COMP_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D inputBuffer; uniform sampler2D tAO; uniform sampler2D tDepth; uniform sampler2D tMainDepth;
uniform float useMain; uniform float cNear; uniform float cFar; uniform float strength; uniform int debug;
varying vec2 vUv;
float vz(sampler2D t, vec2 uv) { return -perspectiveDepthToViewZ(texture2D(t, uv).x, cNear, cFar); }
void main() {
  vec4 c = texture2D(inputBuffer, vUv);
  float ao = texture2D(tAO, vUv).r;
  float k = 1.0;
  if (useMain > 0.5) { float zw = vz(tDepth, vUv), zm = vz(tMainDepth, vUv); k = 1.0 - smoothstep(0.02, 0.06, (zw - zm) / max(zw, 1e-3)); }
  float a = mix(1.0, ao, strength * k);
  if (debug == 1) { gl_FragColor = vec4(vec3(a), 1.0); return; }
  gl_FragColor = vec4(c.rgb * a, c.a);
}`;
const COPY_FRAG = "uniform sampler2D tSrc; varying vec2 vUv; void main() { gl_FragColor = texture2D(tSrc, vUv); }";

export class AOPass extends Pass {
  debug = 0;
  strength = 0.85;
  private rt: THREE.WebGLRenderTarget; private aoA: THREE.WebGLRenderTarget; private aoB: THREE.WebGLRenderTarget; private tmp: THREE.WebGLRenderTarget;
  private normalMat: THREE.ShaderMaterial; private aoMat: THREE.ShaderMaterial; private blurMat: THREE.ShaderMaterial; private compMat: THREE.ShaderMaterial; private copyMat: THREE.ShaderMaterial;
  private fsScene = new THREE.Scene(); private fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private quad: THREE.Mesh;
  private clearCol = new THREE.Color();
  constructor(private world: THREE.Scene, private cam: THREE.PerspectiveCamera, o: { radius?: number } = {}) {
    super("AOPass");
    this.needsSwap = false; this.needsDepthTexture = true;
    const tgt = (depth: boolean) => new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType, minFilter: depth ? THREE.NearestFilter : THREE.LinearFilter, magFilter: depth ? THREE.NearestFilter : THREE.LinearFilter,
      generateMipmaps: false, depthBuffer: depth, depthTexture: depth ? new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) : undefined,
    });
    this.rt = tgt(true); this.aoA = tgt(false); this.aoB = tgt(false); this.tmp = tgt(false);
    this.normalMat = new THREE.ShaderMaterial({ vertexShader: NORMAL_VERT, fragmentShader: NORMAL_FRAG, side: THREE.DoubleSide, uniforms: { uProxy: { value: 0 } } });
    const fs = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.aoMat = fs(AO_FRAG, { tNormal: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture }, res: { value: new THREE.Vector2(1, 1) }, cNear: { value: 0.02 }, cFar: { value: 1500 }, p00: { value: 1 }, p11: { value: 1 }, radius: { value: o.radius ?? 0.55 }, bias: { value: 0.12 }, power: { value: 1.25 } });
    this.blurMat = fs(BLUR_FRAG, { tAO: { value: null }, tDepth: { value: this.rt.depthTexture }, dir: { value: new THREE.Vector2() }, cNear: { value: 0.02 }, cFar: { value: 1500 } });
    this.compMat = fs(COMP_FRAG, { inputBuffer: { value: null }, tAO: { value: this.aoA.texture }, tDepth: { value: this.rt.depthTexture }, tMainDepth: { value: null }, useMain: { value: 0 }, cNear: { value: 0.02 }, cFar: { value: 1500 }, strength: { value: this.strength }, debug: { value: 0 } });
    this.copyMat = fs(COPY_FRAG, { tSrc: { value: this.tmp.texture } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.aoMat); this.quad.frustumCulled = false; this.fsScene.add(this.quad);
  }
  override setDepthTexture(t: THREE.Texture) { this.compMat.uniforms.tMainDepth.value = t ?? null; this.compMat.uniforms.useMain.value = t ? 1 : 0; }
  override setSize(w: number, h: number) {
    const hw = Math.max(1, Math.round(w / 2)), hh = Math.max(1, Math.round(h / 2));
    this.rt.setSize(hw, hh); this.aoA.setSize(hw, hh); this.aoB.setSize(hw, hh); this.tmp.setSize(w, h);
    (this.aoMat.uniforms.res.value as THREE.Vector2).set(hw, hh);
  }
  private fs(m: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null, r: THREE.WebGLRenderer) { this.quad.material = m; r.setRenderTarget(target); r.render(this.fsScene, this.fsCam); }
  override render(r: THREE.WebGLRenderer, input: THREE.WebGLRenderTarget) {
    const scene = this.world, cam = this.cam, autoClear = r.autoClear, shadowAuto = r.shadowMap.autoUpdate;
    const mask = cam.layers.mask, ov = scene.overrideMaterial, bg = scene.background, fog = scene.fog;
    r.getClearColor(this.clearCol); const ca = r.getClearAlpha();
    r.autoClear = false;
    cam.layers.disable(NOINK); cam.layers.enable(AO_PROXY); scene.overrideMaterial = this.normalMat; scene.background = null; scene.fog = null; r.shadowMap.autoUpdate = false;
    r.setClearColor(0x000000, 0); r.setRenderTarget(this.rt); r.clear(true, true, false); r.render(scene, cam);
    cam.layers.mask = mask; scene.overrideMaterial = ov; scene.background = bg; scene.fog = fog; r.shadowMap.autoUpdate = shadowAuto; r.setClearColor(this.clearCol, ca);
    const e = cam.projectionMatrix.elements, u = this.aoMat.uniforms;
    for (const m of [this.aoMat, this.blurMat, this.compMat]) { m.uniforms.cNear.value = cam.near; m.uniforms.cFar.value = cam.far; }
    u.p00.value = e[0]; u.p11.value = e[5];
    this.fs(this.aoMat, this.aoA, r);
    const res = this.aoMat.uniforms.res.value as THREE.Vector2, b = this.blurMat.uniforms;
    for (let i = 0; i < 2; i++) {
      b.tAO.value = this.aoA.texture; (b.dir.value as THREE.Vector2).set(1 / res.x, 0); this.fs(this.blurMat, this.aoB, r);
      b.tAO.value = this.aoB.texture; (b.dir.value as THREE.Vector2).set(0, 1 / res.y); this.fs(this.blurMat, this.aoA, r);
    }
    const c = this.compMat.uniforms; c.inputBuffer.value = input.texture; c.strength.value = this.strength; c.debug.value = this.debug;
    this.fs(this.compMat, this.tmp, r);
    this.fs(this.copyMat, this.renderToScreen ? null : input, r);
    r.autoClear = autoClear;
  }
  override dispose() { this.rt.depthTexture?.dispose(); for (const t of [this.rt, this.aoA, this.aoB, this.tmp]) t.dispose(); for (const m of [this.normalMat, this.aoMat, this.blurMat, this.compMat, this.copyMat]) m.dispose(); }
}
