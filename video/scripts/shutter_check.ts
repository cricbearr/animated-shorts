// Test of the GPU shutter (shared/render/shutter.ts) with painted test patterns, no short and no renderer involved. Runs inside headless Chrome: node scripts/shutter_check.mjs
//   1. plain pictures: the GPU average must equal the old CPU average byte for byte (the look of everything already approved)
//   3. the same inside the real post chain (shadows, world AO, lens blur, bloom) on two frames in a row: nothing in it disturbs the shutter, or the other way round
//   2. a whip: the few smeared pictures, and the forty plain ones used before, against the true blur (200 pictures), on a drawn face and thin lines
import * as THREE from "three";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass } from "postprocessing";
import { AOPass } from "../src/shared/render/aopass";
import { LensBlur } from "../src/shared/render/lensblur";
import { Shutter } from "../src/shared/render/shutter";
import { Cam, camera, moments, shutter } from "../src/shared/render/direct";
import { CUT, SCENES } from "../src/videos/transbench/takes";
const W = 1080, H = 1920, out: string[] = [], shots: Record<string, string> = {}, say = (ok: boolean, t: string) => out.push(`${ok ? "ok  " : "FAIL"} ${t}`);
const gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.setSize(W, H, false); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
const VERT = "varying vec2 v; void main() { v = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }", cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const mat = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false }), scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
const noise = mat("varying vec2 v; uniform float s; float h(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); } void main() { vec3 p = vec3(floor(gl_FragCoord.xy), s); gl_FragColor = vec4(h(p), h(p + 7.0), h(p + 19.0), 1.0); }", { s: { value: 0 } });
// a drawn face with thick outlines, wall cracks and planks, painted on the inside of a sphere round the lens and antialiased, so that only the lens turning moves it
const wall = mat(`varying vec2 v; uniform mat3 q; uniform vec2 t, c; float ln(float d, float w) { float a = fwidth(d); return 1.0 - smoothstep(w - a, w + a, abs(d)); } float disc(float d) { float a = fwidth(d); return 1.0 - smoothstep(-a, a, d); }
void main() { vec3 d = normalize(q * vec3(v * t, -1.0)); vec2 p = vec2(atan(d.x, -d.z), asin(d.y)); vec3 k = mix(vec3(0.5, 0.7, 0.78), vec3(0.36, 0.55, 0.64), step(0.0, sin(p.x * 3.0 + p.y * 2.0))); vec3 ink = vec3(0.09, 0.03, 0.1);
  k = mix(k, ink, 0.8 * ln(p.x * 4.0 + 0.12 * sin(p.y * 40.0) - floor(p.x * 4.0 + 0.5), 0.012)); k = mix(k, vec3(0.6, 0.4, 0.2), step(p.y, -0.28)); k = mix(k, ink, step(p.y, -0.28) * ln(p.x * 14.0 - floor(p.x * 14.0 + 0.5), 0.05));
  for (int i = 0; i < 2; i++) { vec2 e = p - (i == 0 ? vec2(c.x, 0.05) : vec2(c.y, 0.05)); float r = length(e); k = mix(k, vec3(0.97, 0.87, 0.75), disc(r - 0.115)); k = mix(k, ink, ln(r - 0.115, 0.007));
    for (int s = -1; s <= 1; s += 2) { vec2 y = e - vec2(float(s) * 0.035, 0.01); k = mix(k, vec3(1.0), disc(length(y) - 0.027)); k = mix(k, ink, ln(length(y) - 0.027, 0.003)); k = mix(k, ink, disc(length(y) - 0.01)); } k = mix(k, ink, disc(length((e + vec2(0.0, 0.045)) * vec2(0.6, 1.0)) - 0.01)); }
  gl_FragColor = vec4(k, 1.0); }`, { q: { value: new THREE.Matrix3() }, t: { value: new THREE.Vector2() }, c: { value: new THREE.Vector2() } });
const draw = (m: THREE.ShaderMaterial) => { quad.material = m; gl.setRenderTarget(null); gl.render(scene, cam); };
const yaw = (c: Cam) => Math.atan2(c.look[0] - c.pos[0], -(c.look[2] - c.pos[2]));
const face = (c: Cam) => { const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...c.pos), new THREE.Vector3(...c.look), new THREE.Vector3(0, 1, 0)).multiply(new THREE.Matrix4().makeRotationZ(c.roll)), t = Math.tan((c.fov * Math.PI) / 360); wall.uniforms.q.value.setFromMatrix4(m); wall.uniforms.t.value.set((t * W) / H, t); draw(wall); };
const read = () => { const b = new Uint8Array(W * H * 4), c = gl.getContext(); c.bindFramebuffer(c.FRAMEBUFFER, null); c.readPixels(0, 0, W, H, c.RGBA, c.UNSIGNED_BYTE, b); return b; };
const cpu = (n: number, one: (i: number) => void) => { const s = new Float64Array(W * H * 4); for (let i = 0; i < n; i++) { one(i); const b = read(); for (let k = 0; k < b.length; k++) s[k] += b[k]; } const o = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) o[k] = Math.round(s[k] / n); return o; };
const png = (b: Uint8Array) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!, im = g.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(b.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); g.putImageData(im, 0, 0); return c.toDataURL("image/png"); };
/** mean error, and "steps": the error's own edges along the way the picture moves, which is what the eye sees as repeated outlines */
const gap = (a: Uint8Array, t: Uint8Array) => { let e = 0, s = 0, top = 0; const E = (k: number) => a[k + 1] - t[k + 1]; for (let y = 0; y < H; y++) for (let x = 20; x < W - 20; x++) { const k = (y * W + x) * 4, d = Math.abs(E(k)); e += d; top = Math.max(top, d); s += Math.abs(E(k) - E(k - 8)); } const n = H * (W - 40); return { mean: e / n, steps: s / n, top }; };
const main = () => {
  const sh = new Shutter(gl);
  for (const n of location.hash === "#quick" ? [3] : [2, 3, 7, 40]) { const one = (i: number) => { noise.uniforms.s.value = i * 3.7 + n; draw(noise); }, want = cpu(n, one); sh.start(W, H, n); for (let i = 0; i < n; i++) { one(i); sh.add(); } sh.show(); const got = read(); let bad = 0; for (let k = 0; k < got.length; k++) if (got[k] !== want[k]) bad++; say(bad === 0, `${n} plain pictures: ${bad} of ${got.length} bytes differ from the CPU average`); }
  const S = SCENES.whip; wall.uniforms.c.value.set(yaw(camera(S, CUT - 8)), yaw(camera(S, 110))); let pics = 0, was = 0, worst = 0;
  for (let f = 0; f < 120; f++) { const e = shutter(S, f), m = moments(S, f); pics += e.length; was += m.length; worst = Math.max(worst, e.length); } say(pics < was / 2, `the whip clip: ${pics} pictures for 120 frames (it was ${was}), at most ${worst} for one frame (it was 40)`);
  for (const f of (location.hash === "#quick" ? [] : [54, 55, 57, 58, 60, 62])) {
    const e = shutter(S, f), m = moments(S, f); if (!e[0].turn) { say(m.length === 1, `frame ${f}: one plain picture`); continue; }
    const z0 = f, z1 = e[e.length - 1].t + (e[0].t - f); // the stretch of time the shutter is open
    const truth = cpu(200, (i) => face(camera(S, z0 + ((z1 - z0) * (i + 0.5)) / 200))), old = cpu(m.length, (i) => face(camera(S, m[i])));
    sh.start(W, H, e.length); for (const x of e) { face(camera(S, x.t)); sh.add(x.turn, x.taps); } sh.show(); const now = read(), A = gap(old, truth), B = gap(now, truth), r = (x: number) => x.toFixed(2);
    say(B.mean <= A.mean && B.steps <= A.steps, `frame ${f}: ${m.length} -> ${e.length} pictures x ${e[0].taps} taps; error ${r(A.mean)} -> ${r(B.mean)}, steps ${r(A.steps)} -> ${r(B.steps)}, worst pixel ${A.top} -> ${B.top} (of 255)`);
    if (f === 54 || f === 55 || f === 62) { shots[`${f}_true`] = png(truth); shots[`${f}_old`] = png(old); shots[`${f}_new`] = png(now); }
  }
  { const w = 270, h = 480, g = new THREE.WebGLRenderer({ antialias: false }); g.setPixelRatio(1); g.setSize(w, h, false); g.shadowMap.enabled = true; g.autoClear = false; const sc = new THREE.Scene(), pc = new THREE.PerspectiveCamera(52, w / h, 0.03, 100), sun = new THREE.DirectionalLight(0xffffff, 3); sc.background = new THREE.Color(0x88bbee); sun.position.set(2, 4, 3); sun.castShadow = true; sc.add(sun, new THREE.AmbientLight(0xffffff, 1));
    const floor = new THREE.Mesh(new THREE.BoxGeometry(9, 0.1, 9), new THREE.MeshStandardMaterial({ color: 0xddccaa })), box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xaa4422 })); floor.receiveShadow = box.castShadow = true; floor.position.y = -0.6; sc.add(floor, box); const co = new EffectComposer(g, { multisampling: 4, frameBufferType: THREE.HalfFloatType }), lens = new LensBlur({ maxCoC: 24 }); lens.focus = 3; lens.cInf = 6;
    co.addPass(new RenderPass(sc, pc)); co.addPass(new AOPass(sc, pc)); co.addPass(new EffectPass(pc, lens.pre)); co.addPass(new EffectPass(pc, lens.main)); co.addPass(new EffectPass(pc, new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.3, mipmapBlur: true })));
    const c = g.getContext(), shot = (t: number) => { pc.position.set(Math.sin(t) * 4, 1, Math.cos(t) * 4); pc.lookAt(0, 0, 0); g.autoClear = true; co.render(0.033); g.autoClear = false; }, grab = () => { const b = new Uint8Array(w * h * 4); g.setRenderTarget(null); c.readPixels(0, 0, w, h, c.RGBA, c.UNSIGNED_BYTE, b); return b; }, s2 = new Shutter(g); let bad = 0, flat = 0;
    for (const f of [0.2, 0.9]) { const ts = [f, f + 0.05, f + 0.1], sum = new Float64Array(w * h * 4); for (const t of ts) { shot(t); grab().forEach((v, k) => { sum[k] += v; }); } s2.start(w, h, 3); for (const t of ts) { shot(t); s2.add(); } s2.show(); const got = grab(); got.forEach((v, k) => { if (v !== Math.round(sum[k] / 3)) bad++; }); flat = new Set(got).size; shot(f); const one = grab(); shot(f); const two = grab(); if (one.some((v, k) => v !== two[k])) bad += 1e6; }
    say(bad === 0 && flat > 50 && c.getError() === 0, `in the real post chain, two frames in a row: ${bad} bytes differ, ${flat} different values in the picture`); s2.dispose(); }
  say(gl.getContext().getError() === 0, "no WebGL errors"); sh.dispose();
};
try { main(); } catch (e) { say(false, String((e as Error).stack)); }
document.body.innerHTML = `<pre id="r">${JSON.stringify({ out, shots })}</pre>`;
