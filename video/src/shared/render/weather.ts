// Weather and seasons (2026-12-28, first used in the penguins short, waiting for the owner's render). One Season object drives a whole place:
//   seasoned(material, S)   snow that settles on whatever faces up, and wet, darker surfaces in the rain (S.snow, S.wet 0..1)
//   sway(material, S, k)    leaves and grass move in the wind (S.t = seconds, S.wind)
//   Falling(root)           rain streaks or snowflakes round the lens, fixed in the world, so a travelling lens flies through them
// All of it is opt-in and deterministic (a function of the frame).
import * as THREE from "three";
import { OVERLAY } from "./layers";

export type Season = { snow: { value: number }; wet: { value: number }; t: { value: number }; wind: { value: number } };
export const season = (): Season => ({ snow: { value: 0 }, wet: { value: 0 }, t: { value: 0 }, wind: { value: 1 } });

const patch = (m: THREE.Material, tag: string, u: Record<string, { value: unknown }>, fn: (sh: { vertexShader: string; fragmentShader: string }) => void) => {
  if (m.userData[tag]) return m; m.userData[tag] = true; const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { prev?.call(m, sh, r); Object.assign(sh.uniforms, u); fn(sh); }; m.customProgramCacheKey = () => key() + "|" + tag; m.needsUpdate = true; return m;
};
/** snow on top, wet all over. k = how readily snow lies on it (leaves ~0.8, ground 1) */
export const seasoned = <T extends THREE.Material>(m: T, S: Season, k = 1): T => patch(m, "season", { uSnow: S.snow, uWet: S.wet, uSnK: { value: k } }, (sh) => {
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSeP; varying vec3 vSeN;").replace("#include <begin_vertex>", `#include <begin_vertex>
{ vec4 q = vec4(transformed, 1.0); vec3 nn = normal;
#ifdef USE_INSTANCING
q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
#endif
vSeP = (modelMatrix * q).xyz; vSeN = normalize(mat3(modelMatrix) * nn); }`);
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vSeP; varying vec3 vSeN; uniform float uSnow, uWet, uSnK;
float seH(vec2 p) { uvec2 q = uvec2(ivec2(floor(p))); uint h = q.x * 1597334677u ^ q.y * 3812015801u; h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16; return float(h >> 8) * (1.0 / 16777216.0); }
float seN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(seH(i), seH(i + vec2(1.0, 0.0)), f.x), mix(seH(i + vec2(0.0, 1.0)), seH(i + vec2(1.0, 1.0)), f.x), f.y); }`)
    .replace("#include <color_fragment>", `#include <color_fragment>
float seA = 0.6 * seN(vSeP.xz * 1.7 + vSeP.y * 0.7) + 0.4 * seN(vSeP.xz * 6.1 + 3.0), seS = uSnow * uSnK * smoothstep(0.62 - 0.55 * uSnow, 0.95 - 0.45 * uSnow, clamp(vSeN.y, 0.0, 1.0) + 0.5 * (seA - 0.5));
diffuseColor.rgb *= 1.0 - 0.34 * uWet; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.86, 0.95) * (0.9 + 0.14 * seA), clamp(seS, 0.0, 1.0));`);
  if (sh.fragmentShader.includes("#include <roughnessmap_fragment>")) sh.fragmentShader = sh.fragmentShader.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.32 + 0.3 * seA, uWet * clamp(vSeN.y + 0.35, 0.0, 1.0)), 0.9, clamp(seS, 0.0, 1.0));");
}) as T;
/** wind: the higher a point is on its plant, the further it moves. k in metres at 1 m of plant scale */
export const sway = <T extends THREE.Material>(m: T, S: Season, k = 0.03): T => patch(m, "sway", { uSwT: S.t, uSwW: S.wind, uSwK: { value: k } }, (sh) => {
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uSwT, uSwW, uSwK;").replace("#include <begin_vertex>", `#include <begin_vertex>
{ vec3 o = vec3(0.0);
#ifdef USE_INSTANCING
o = instanceMatrix[3].xyz;
#endif
float h = max(0.0, transformed.y), a = uSwT * 1.5 + o.x * 0.35 + o.z * 0.23, b = uSwT * 5.2 + (position.x + position.z) * 19.0 + position.y * 13.0 + o.x;
transformed.x += uSwW * uSwK * h * h * (sin(a) + 0.35 * sin(b)); transformed.z += uSwW * uSwK * h * h * (0.6 * cos(a * 0.83) + 0.3 * cos(b * 1.1)); }`);
}) as T;

const H = (i: number, k: number) => { let h = (Math.imul(i + 1, 374761393) + Math.imul(k + 7, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** rain or snow in a box round the lens. Every drop has its own place in the world and wraps round the box, so the lens moves through them. */
export class Falling { private rain: THREE.InstancedMesh; private snow: THREE.InstancedMesh; private o = new THREE.Object3D(); private v = new THREE.Vector3(); private d = new THREE.Vector3();
  constructor(root: THREE.Object3D, private nR = 700, private nS = 900) {
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, m, n); x.frustumCulled = false; x.layers.set(OVERLAY); x.renderOrder = 4; x.visible = false; root.add(x); return x; };
    const cv = document.createElement("canvas"); cv.width = cv.height = 64; const c = cv.getContext("2d")!, g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.45, "rgba(255,255,255,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    this.rain = mk(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#dfeaf5", transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, fog: false }), nR); this.snow = mk(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.95, depthWrite: false, fog: false }), nS);
  }
  off() { this.rain.visible = this.snow.visible = false; }
  /** t in seconds; k 0..1 = how much of it; wind = sideways speed (m/s, world x and z) */
  show(kind: "rain" | "snow", cam: THREE.PerspectiveCamera, t: number, k = 1, wind: [number, number] = [0.8, 0.2], /** opt-in (2026-12-29): no streak nearer than this to the lens, and how thick they are (1 = as before) */ near = 0.45, thick = 1) {
    const R = kind === "rain", m = R ? this.rain : this.snow, n = Math.round((R ? this.nR : this.nS) * k), B = R ? [9, 7, 11] : [10, 7, 12], fw = this.d.set(0, 0, -1).applyQuaternion(cam.quaternion), c = cam.position, C = [c.x + fw.x * B[2] * 0.42, Math.max(B[1] * 0.42, c.y), c.z + fw.z * B[2] * 0.42]; m.visible = n > 0; m.count = n;
    for (let i = 0; i < n; i++) { const vy = R ? -9 - 3 * H(i, 4) : -1.1 - 0.9 * H(i, 4), dr = R ? 0 : 0.35 * Math.sin(t * (1 + H(i, 6)) + i), q = [H(i, 1) * B[0] + wind[0] * t + dr, H(i, 2) * B[1] + vy * t, H(i, 3) * B[2] + wind[1] * t], p = q.map((x, a) => { const w = x - C[a] + B[a] / 2; return C[a] - B[a] / 2 + (w - Math.floor(w / B[a]) * B[a]); });
      if (p[1] < 0.02) p[1] = 0.02; const far = this.v.set(p[0] - c.x, p[1] - c.y, p[2] - c.z).length(); this.o.position.set(p[0], p[1], p[2]); if (R) { this.o.rotation.set(0, Math.atan2(c.x - p[0], c.z - p[2]), -wind[0] * 0.1); const s = Math.max(0.006, far * 0.0016) * thick; this.o.scale.set(s, 0.32 + 0.25 * H(i, 5), 1); } else { this.o.quaternion.copy(cam.quaternion); this.o.scale.setScalar((0.035 + 0.05 * H(i, 5)) * Math.min(1, far / 0.9)); } if (far < near) this.o.scale.setScalar(1e-4); this.o.updateMatrix(); m.setMatrixAt(i, this.o.matrix); }
    m.instanceMatrix.needsUpdate = true;
  }
}
