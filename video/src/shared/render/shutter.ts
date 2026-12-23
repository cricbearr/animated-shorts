// The open shutter of a motion-blurred frame, on the GPU (2026-12-23; before, every picture was read back to the CPU and summed in JavaScript).
// Stage draws the frame's pictures one after the other on the canvas; add() copies each one inside the GPU and adds it to an exact integer sum; show() puts
// the average back on the canvas. No readback, two sum targets that are made once and reused, and plain pictures give the same bytes as the CPU version did.
// A picture may stand for a whole stretch of a turn (`turn`, from direct.ts `shutter`): it is then smeared along that turn while it is added. When the lens
// only turns, every point moves the same way whatever its distance, so the smear is the true picture in between, not a guess. That is why a whip needs
// a handful of pictures instead of forty, and why its outlines have no steps.
import * as THREE from "three";
import type { Cam } from "./direct";

export type Turn = { at: Cam; from: Cam; to: Cam };
const VERT = "in vec3 position; void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }";
const ADD = /* glsl */ `precision highp float; precision highp int; precision highp usampler2D;
uniform sampler2D tPic; uniform usampler2D tSum; uniform mat3 m0, m1; uniform int taps, first; uniform float unit; uniform vec2 res; out uvec4 o;
vec2 from(mat3 m, vec2 n) { vec3 p = m * vec3(n, 1.0); return (p.xy / p.z) * 0.5 + 0.5; }
void main() {
  ivec2 i = ivec2(gl_FragCoord.xy); vec4 c = vec4(0.0);
  if (taps < 2) c = texelFetch(tPic, i, 0);
  else { vec2 n = gl_FragCoord.xy / res * 2.0 - 1.0, a = from(m0, n), b = from(m1, n); for (int k = 0; k < taps; k++) c += textureLod(tPic, mix(a, b, (float(k) + 0.5) / float(taps)), 0.0); c /= float(taps); }
  o = uvec4(c * 255.0 * unit + 0.5); if (first == 0) o += texelFetch(tSum, i, 0);
}`;
const SHOW = /* glsl */ `precision highp float; precision highp int; precision highp usampler2D;
uniform usampler2D tSum; uniform int total; out vec4 o;
void main() { uvec4 s = texelFetch(tSum, ivec2(gl_FragCoord.xy), 0); uint t = uint(total); o = vec4((2u * s + t) / (2u * t)) / 255.0; }`;

const q = new THREE.Matrix4(), rz = new THREE.Matrix4(), O = new THREE.Vector3(), L = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** frame position (x, y, 1) -> direction in the world, as a matrix */
const rays = (c: Cam, aspect: number) => { q.lookAt(O.set(...c.pos), L.set(...c.look), UP).multiply(rz.makeRotationZ(c.roll)); const t = Math.tan((c.fov * Math.PI) / 360); return new THREE.Matrix3().setFromMatrix4(q).multiply(new THREE.Matrix3().set(t * aspect, 0, 0, 0, t, 0, 0, 0, -1)); };
/** where a point of the picture seen by `to` lies in the picture seen by `at` */
export const reproject = (at: Cam, to: Cam, aspect: number) => rays(at, aspect).invert().multiply(rays(to, aspect));

export class Shutter {
  private pic: THREE.FramebufferTexture | null = null; private a: THREE.WebGLRenderTarget | null = null; private b: THREE.WebGLRenderTarget | null = null; private n = 0; private unit = 1;
  private scene = new THREE.Scene(); private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private quad: THREE.Mesh; private w = 0; private h = 0;
  private mat = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false });
  private plus = this.mat(ADD, { tPic: { value: null }, tSum: { value: null }, m0: { value: new THREE.Matrix3() }, m1: { value: new THREE.Matrix3() }, taps: { value: 1 }, first: { value: 1 }, unit: { value: 1 }, res: { value: new THREE.Vector2() } });
  private out = this.mat(SHOW, { tSum: { value: null }, total: { value: 1 } });
  constructor(private gl: THREE.WebGLRenderer) { this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.plus); this.quad.frustumCulled = false; this.scene.add(this.quad); }
  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { const auto = this.gl.autoClear; this.gl.autoClear = false; this.quad.material = m; this.gl.setRenderTarget(to); this.gl.render(this.scene, this.cam); this.gl.setRenderTarget(null); this.gl.autoClear = auto; }
  /** open the shutter for `count` pictures of w x h pixels */
  start(w: number, h: number, count: number) {
    if (w !== this.w || h !== this.h) { this.free(); this.w = w; this.h = h; this.pic = new THREE.FramebufferTexture(w, h); this.pic.minFilter = this.pic.magFilter = THREE.LinearFilter; this.pic.generateMipmaps = false;
      const sum = () => new THREE.WebGLRenderTarget(w, h, { format: THREE.RGBAIntegerFormat, type: THREE.UnsignedShortType, internalFormat: "RGBA16UI", minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, depthBuffer: false }); this.a = sum(); this.b = sum(); this.gl.initRenderTarget(this.a); this.gl.initRenderTarget(this.b); }
    this.n = 0; this.unit = Math.max(1, Math.floor(65535 / (255 * count))); // as fine as 16 bits allow for this many pictures; whole numbers stay whole
  }
  /** add the picture that is on the canvas now */
  add(turn?: Turn, taps = 1) {
    const u = this.plus.uniforms, asp = this.w / this.h; this.gl.setRenderTarget(null);
    const c = this.gl.getContext(); this.gl.state.activeTexture(c.TEXTURE0); // three r169 copies into whatever texture is active, and skips making ours active when it is still bound from last time
    this.gl.copyFramebufferToTexture(this.pic!);
    u.tPic.value = this.pic; u.tSum.value = this.b!.texture; u.first.value = this.n ? 0 : 1; u.unit.value = this.unit; u.taps.value = turn ? taps : 1; (u.res.value as THREE.Vector2).set(this.w, this.h);
    if (turn) { (u.m0.value as THREE.Matrix3).copy(reproject(turn.at, turn.from, asp)); (u.m1.value as THREE.Matrix3).copy(reproject(turn.at, turn.to, asp)); }
    this.pass(this.plus, this.a); [this.a, this.b] = [this.b, this.a]; this.n++;
  }
  /** close it: the average goes on the canvas */
  show() { this.out.uniforms.tSum.value = this.b!.texture; this.out.uniforms.total.value = this.n * this.unit; this.pass(this.out, null); }
  private free() { this.pic?.dispose(); this.a?.dispose(); this.b?.dispose(); }
  dispose() { this.free(); this.plus.dispose(); this.out.dispose(); this.quad.geometry.dispose(); }
}
