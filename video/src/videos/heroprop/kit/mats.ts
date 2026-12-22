// Materials for hero props: each one says what the thing is made of. Stylized: clean colours, few marks, no photo textures.
import * as THREE from "three";
import { hash } from "../../eggdrop/props3d";
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };
const tex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; };
const memo = new Map<string, unknown>(), once = <T,>(k: string, f: () => T): T => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k) as T; };

/** one gore, u across, v from hem (0) to vent (1): a felled seam with two rows of stitches on each side, a turned hem, patches where the cords pull. Grey: the cloth colour multiplies it */
export const panelTexture = () => once("panel", () => {
  const W = 512, H = 1024, [c, g] = canvas(W, H), [b, h] = canvas(W, H); g.fillStyle = "#f4f4f4"; g.fillRect(0, 0, W, H); h.fillStyle = "#808080"; h.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H, l = 10 + 40 * hash(i, 3), a = 0.025 + 0.03 * hash(i, 4); g.fillStyle = hash(i, 5) > 0.5 ? `rgba(255,255,255,${a * 1.6})` : `rgba(60,60,70,${a})`; if (i % 2) g.fillRect(x, y, l, 1.6); else g.fillRect(x, y, 1.6, l); }
  const stitch = (x0: number, y0: number, x1: number, y1: number) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 22); for (let i = 0; i < n; i++) { const a = (i + 0.2) / n, e = (i + 0.72) / n; for (const [q, col, w] of [[g, "rgba(40,30,40,0.34)", 6], [g, "rgba(255,255,255,0.85)", 3.4], [h, "#c8c8c8", 5]] as const) { q.strokeStyle = col; q.lineWidth = w; q.lineCap = "round"; q.beginPath(); q.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); q.lineTo(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e); q.stroke(); } } };
  for (const s of [0, 1]) { const e = s ? W : 0, d = s ? -1 : 1, gr = g.createLinearGradient(e, 0, e + d * 74, 0); gr.addColorStop(0, "rgba(40,30,45,0.30)"); gr.addColorStop(0.5, "rgba(40,30,45,0.10)"); gr.addColorStop(0.52, "rgba(40,30,45,0.24)"); gr.addColorStop(1, "rgba(40,30,45,0)"); g.fillStyle = gr; g.fillRect(s ? W - 74 : 0, 0, 74, H); h.fillStyle = "#9c9c9c"; h.fillRect(s ? W - 37 : 0, 0, 37, H); stitch(e + d * 27, 0, e + d * 27, H); }
  g.fillStyle = "rgba(40,30,45,0.13)"; g.fillRect(0, H - 60, W, 60); g.fillStyle = "rgba(40,30,45,0.26)"; g.fillRect(0, H - 64, W, 6); h.fillStyle = "#a4a4a4"; h.fillRect(0, H - 60, W, 60); stitch(0, H - 48, W, H - 48);
  for (const s of [0, 1]) { const e = s ? W : 0, d = s ? -1 : 1; g.beginPath(); g.moveTo(e, H - 210); g.lineTo(e + d * 120, H); g.lineTo(e, H); g.closePath(); g.fillStyle = "rgba(255,255,255,0.42)"; g.fill(); g.strokeStyle = "rgba(40,30,45,0.3)"; g.lineWidth = 5; g.stroke(); stitch(e + d * 8, H - 170, e + d * 98, H - 12); }
  return { map: tex(c), bump: tex(b, false) };
});
/** thin woven cloth: no white sheen (it washed the draft's red to pink); sun behind it shines through instead */
export const clothMat = (t: { map: THREE.Texture; bump: THREE.Texture }, glow: number) => {
  const m = new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 1.4, vertexColors: true, roughness: 0.88, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.75 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uGlow = { value: glow }; sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uGlow;").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
  { float thru = max(dot(-normal, directionalLights[0].direction), 0.0); reflectedLight.directDiffuse += diffuseColor.rgb * diffuseColor.rgb * directionalLights[0].color * thru * uGlow * RECIPROCAL_PI * 1.6; }
#endif`); }; m.customProgramCacheKey = () => "heroCloth"; return m;
};
/** forged steel: brushed across the blade, the ground bevel brighter (vertex colour) */
export const steel = () => once("steel", () => { const [c, g] = canvas(256, 256); g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 128 + 70 * (hash(i, 21) - 0.5); g.fillStyle = `rgba(${v},${v},${v},0.5)`; g.fillRect(hash(i, 22) * 256, 0, 0.6 + 1.6 * hash(i, 23), 256); } const t = tex(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ color: "#dfe5ea", vertexColors: true, metalness: 0.92, roughness: 0.3, roughnessMap: null, bumpMap: t, bumpScale: 0.35, envMapIntensity: 1.35 }); });
export const enamel = (col: string) => once("enamel" + col, () => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.38, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.18 }));
export const brass = () => once("brass", () => new THREE.MeshStandardMaterial({ color: "#d9a93f", metalness: 0.95, roughness: 0.28, envMapIntensity: 1.2 }));
export const inkMat = () => once("ink", () => new THREE.MeshStandardMaterial({ color: "#2a2420", roughness: 0.9 }));

/** shell skin, u round, v from the top (1) to the bottom (0): warm tan, darker at the blunt end, freckles in three sizes, fine pores */
export const shellTexture = () => once("shell", () => {
  const W = 1024, H = 512, [c, g] = canvas(W, H), [b, h] = canvas(W, H), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#f0cda9"); gr.addColorStop(0.55, "#e6b98f"); gr.addColorStop(1, "#d9a376"); g.fillStyle = gr; g.fillRect(0, 0, W, H); h.fillStyle = "#909090"; h.fillRect(0, 0, W, H);
  const dot = (q: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) => { const k = 1 / Math.max(0.16, Math.sin((y / H) * Math.PI)); for (const o of [-W, 0, W]) { q.fillStyle = col; q.beginPath(); q.ellipse(x + o, y, r * k, r, 0, 0, 7); q.fill(); } };
  for (let i = 0; i < 90; i++) dot(g, hash(i, 31) * W, hash(i, 32) * H, 20 + 50 * hash(i, 33), hash(i, 34) > 0.5 ? "rgba(255,236,212,0.07)" : "rgba(176,112,70,0.06)");
  for (let i = 0; i < 520; i++) { const y = H * hash(i, 36) ** 0.75, big = hash(i, 37); dot(g, hash(i, 35) * W, y, big > 0.93 ? 4.2 + 2.6 * hash(i, 38) : big > 0.6 ? 2.0 + hash(i, 38) : 1.0 + 0.6 * hash(i, 38), `rgba(${128 + 20 * hash(i, 39)},${74 + 14 * hash(i, 40)},44,${0.34 + 0.34 * hash(i, 41)})`); }
  for (let i = 0; i < 5200; i++) dot(h, hash(i, 42) * W, hash(i, 43) * H, 0.9 + 0.8 * hash(i, 44), hash(i, 45) > 0.4 ? "rgba(40,40,40,0.5)" : "rgba(220,220,220,0.4)");
  return { map: tex(c), bump: tex(b, false) };
});
/** the shell with a fracture painted into it that opens over time: cracks.r = when each spot breaks, cracks.g = where the line is */
export const shellMat = (cracks: THREE.Texture) => {
  const t = shellTexture(), u = { uK: { value: 0 }, uCr: { value: cracks } }, m = new THREE.MeshPhysicalMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.5, roughness: 0.52, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.45 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uK; uniform sampler2D uCr;").replace("#include <map_fragment>", `#include <map_fragment>
  vec4 crT = texture2D(uCr, vMapUv); float crOn = crT.g * step(crT.r, uK) * step(0.001, uK), crLip = texture2D(uCr, vMapUv + vec2(0.0, 0.006)).g * step(crT.r, uK) * step(0.001, uK);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.93, 0.84), crLip * 0.75 * (1.0 - crOn)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09, 0.045, 0.03), crOn);`); }; m.customProgramCacheKey = () => "heroShell"; return { m, u };
};
export const crumbly = () => once("inner", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: THREE.DoubleSide }));
/** the soft dark patch right where a thing touches the ground (the same idea as the characters' contact shadow) */
export const contactPatch = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uK; varying vec2 vUv; void main() { float d = min(1.0, length(vUv - 0.5) * 2.0), a = pow(1.0 - d * d * (3.0 - 2.0 * d), 1.7); gl_FragColor = vec4(vec3(mix(1.0, pow(1.0 - 0.72 * a, 2.0), uK)), 1.0); }", transparent: false, depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.layers.set(3); m.renderOrder = 0.5; return m; };
