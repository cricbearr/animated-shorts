// What makes the water look like water (draft 2): ripples that move with the stream and bend the light, clear where it is shallow or seen from above, dark where it is deep, and lace of foam
// that drifts and tears. A surface brings: uv = metres (x across, y along the flow), color = the water's own colour there, wf = (how much foam, how much water: 0 at the shore).
import * as THREE from "three";
import type { Season } from "../../shared/render/weather";

type Kind = "water" | "flow" | "stream";
/** flow = metres a second along uv.y, chop = how rough, clear = how much of it you see from straight above */
const KIND: Record<Kind, { flow: number; chop: number; clear: number }> = { water: { flow: 0.2, chop: 0.8, clear: 0.86 }, flow: { flow: 8.5, chop: 2.4, clear: 0.94 }, stream: { flow: 1.5, chop: 1.0, clear: 0.72 } };
export const WAVE_U = Object.fromEntries((Object.keys(KIND) as Kind[]).map((k) => [k, { uWFlow: { value: KIND[k].flow }, uWChop: { value: KIND[k].chop }, uWClear: { value: KIND[k].clear } }])) as Record<Kind, { uWFlow: { value: number }; uWChop: { value: number }; uWClear: { value: number } }>;
const HEAD = /* glsl */ `
varying vec2 vWf; varying vec2 vWu; uniform float uWT, uWFlow, uWChop, uWClear;
float wvH(vec2 p) { uvec2 q = uvec2(ivec2(floor(p))); uint h = q.x * 1597334677u ^ q.y * 3812015801u; h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16; return float(h >> 8) * (1.0 / 16777216.0); }
float wvN(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return mix(mix(wvH(i), wvH(i + vec2(1.0, 0.0)), f.x), mix(wvH(i + vec2(0.0, 1.0)), wvH(i + vec2(1.0, 1.0)), f.x), f.y); }
float wvR(vec2 p) { float n = 1.0 - abs(2.0 * wvN(p) - 1.0); return n * n; }
const mat2 wvM = mat2(0.8, -0.6, 0.6, 0.8);
// the height of the ripples in metres; every octave drifts its own way, and fades out where it would be finer than a pixel
float wvY(vec2 p, float px) { vec2 q = vec2(p.x, (p.y - uWFlow * uWT)) * vec2(1.0, 1.0 / (1.0 + 0.09 * uWFlow)); float s = 0.0, a = 0.075, fr = 0.7; for (int i = 0; i < 5; i++) { float k = px * fr * 2.2; s += a * wvR(q * fr + vec2(uWT * 0.32, -uWT * 0.21) * (1.0 + float(i) * 0.6)) / (1.0 + k * k); q = wvM * q + 3.7; fr *= 1.93; a *= 0.47; } return s; }
float wvC(vec2 p) { vec2 i = floor(p), f = p - i; float d = 2.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(wvH(i + g), wvH(i + g + 71.0)); o = 0.5 + 0.42 * sin(uWT * 1.6 + 6.283 * o); vec2 r = g + o - f; d = min(d, dot(r, r)); } return sqrt(d); }
`;
const cache = new Map<string, THREE.MeshPhysicalMaterial>();
export const waterMat = (k: Kind, S: Season): THREE.MeshPhysicalMaterial => { const hit = cache.get(k); if (hit) return hit;
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.09, metalness: 0, ior: 1.36, specularIntensity: 1, envMapIntensity: 1.35, side: THREE.DoubleSide, transparent: true, depthWrite: true }); m.name = "water." + k;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, WAVE_U[k], { uWT: S.t });
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 wf; varying vec2 vWf; varying vec2 vWu;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWf = wf; vWu = uv;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + HEAD)
      .replace("#include <color_fragment>", `#include <color_fragment>
vec2 wvD = fwidth(vWu); float wvP = max(wvD.x, wvD.y), wvH0 = wvY(vWu, wvP), wvS = 1.0 / (1.0 + 0.09 * uWFlow);
vec2 wvQ = vec2(vWu.x, (vWu.y - uWFlow * uWT) * wvS); wvQ += 0.55 * vec2(wvN(wvQ * 0.9), wvN(wvQ * 0.9 + 17.0));
float wvL = 0.6 * wvC(wvQ * 1.15) + 0.4 * wvC(wvQ * 3.1 + 5.0), wvB = 0.72 * smoothstep(0.32, 0.78, wvL) + 0.28 * wvN(wvQ * 9.0), wvF = clamp(vWf.x, 0.0, 1.0);
float wvFm = smoothstep(1.0 - wvF, 1.22 - 0.72 * wvF, wvB) * smoothstep(0.0, 0.06, wvF);
diffuseColor.rgb *= 0.72 + 5.5 * wvH0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.87, 0.89) * (0.78 + 0.3 * wvN(wvQ * 14.0)), wvFm);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor + 0.12 * smoothstep(0.02, 0.3, wvP), 0.85, wvFm);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
vec3 wvX = dFdx(-vViewPosition), wvZ = dFdy(-vViewPosition), wvA = cross(wvZ, normal), wvE = cross(normal, wvX); float wvDet = dot(wvX, wvA);
float wvHx = wvY(vWu + dFdx(vWu), wvP) - wvH0, wvHz = wvY(vWu + dFdy(vWu), wvP) - wvH0; vec3 wvG = sign(wvDet) * (wvHx * wvA + wvHz * wvE);
normal = normalize(abs(wvDet) * normal - wvG * uWChop * (1.0 - 0.45 * wvFm));
float wvT = 1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0); diffuseColor.a = mix(mix(uWClear, 1.0, wvT * wvT), 1.0, wvFm) * smoothstep(0.0, 1.0, vWf.y);`); };
  m.customProgramCacheKey = () => "sdwater"; cache.set(k, m); return m; };
