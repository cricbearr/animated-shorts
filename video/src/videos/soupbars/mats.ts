// SOUPBARS materials: painted texture sets (shared/render/material.ts painters), one Spec per bucket key, plus the
// rusting iron (a shader patch on MeshStandardMaterial: rust creeps up from the stone, the ends thin to flakes).
import * as THREE from "three";
import { pbr, Spec, calmStone, wood, planks, paintedMetal, mud, roofTiles, leaves, fabric, bark, fromSurface } from "../../shared/render/material";
import { ashlarRelief } from "../../shared/surface";

export const paintAll = () => ({
  // draft 2: dressed stone blocks (ashlar) instead of the speckled stone painter, which read as terrazzo
  // visual review: more, smaller blocks per tile (fewer repeats), a less saturated limestone; the keep's tones closer
  // together (draft 6 read as a checkerboard from outside)
  wallIn: ashlarRelief("sbWallInB", ["#bcae96", "#c3b69f", "#b5a78f", "#c7baa3", "#b0a28b"], { cols: 4, rows: 8, mortar: "#9a8e7a" }),
  tower: ashlarRelief("sbTowerB", ["#8f8a80", "#959087", "#8b867c", "#98938a", "#88837a"], { cols: 4, rows: 8, mortar: "#6f6a62" }),
  quoin: calmStone("sbQuoin", ["#8f877a", "#a39a8a", "#b4ab99", "#998f80"], 1.0),
  flag: calmStone("sbFlag", ["#8e8676", "#9f9786", "#ada492", "#958d7c"], 0.9),
  sill: calmStone("sbSill", ["#a49a86", "#b5ab96", "#c4baa4", "#aca28e"], 0.8),
  oak: wood("sbOak"), beam: wood("sbBeam", ["#4e3523", "#5f412b", "#755237", "#86603f"], 1.4),
  plank: planks("sbPlank", ["#6a4a30", "#7d5838", "#916842", "#a37a4e"], 1.6, 6),
  pier: planks("sbPier", ["#7a6a58", "#8e7d68", "#a19078", "#857561"], 2.2, 7),
  iron: paintedMetal("sbIron", "#34332f", 0.5),
  straw: fabric("sbStraw", "#cfae62", 0.18), blanket: fabric("sbBlanket", "#9a4a36", 0.3, "#c9a46a"), sheet: fabric("sbSheet", "#e6dfcf", 0.3, "#cfc4ac"),
  mud: mud(), sand: mud("sbSand", 3.0, ["#cdb48a", "#d8c096", "#e2cba2", "#d2ba90"]),
  tiles: roofTiles(), leaves: leaves(), bark: bark(),
});
export type Tex = ReturnType<typeof paintAll>;

export const specs = (T: Tex): Record<string, Spec> => ({
  // draft 9: never vary "blend" on masonry (its second sample is rotated 37 degrees: slanted blocks across the walls)
  wallIn: { ...fromSurface("wallIn", T.wallIn, { rough: 0.85, meters: 2.6 }), vcol: true, varyK: 1.2 },
  tower: { ...fromSurface("tower", T.tower, { rough: 0.9, meters: 3.2 }), vcol: true, varyK: 1.2 },
  quoin: { key: "quoin", set: T.quoin, vcol: true, normal: 1.3 },
  flag: { key: "flag", set: T.flag, vcol: true, normal: 1.2, vary: "blend" },
  sill: { key: "sill", set: T.sill, vcol: true },
  oak: { key: "oak", set: T.oak, vcol: true },
  beam: { key: "beam", set: T.beam, vcol: true, normal: 1.4 },
  plank: { key: "plank", set: T.plank, vcol: true },
  pier: { key: "pier", set: T.pier, vcol: true, normal: 1.3 },
  iron: { key: "iron", set: T.iron, metal: 1 },
  straw: { key: "straw", set: T.straw, sheen: ["#fff0c0", 0.7] },
  blanket: { key: "blanket", set: T.blanket, sheen: ["#ffd8c8", 0.6], side: THREE.DoubleSide },
  sheet: { key: "sheet", set: T.sheet, sheen: ["#ffffff", 0.5] },
  poolSoup: { key: "poolSoup", color: "#9a4c18", rough: 0.78, metal: 0, envK: 0.22 },
  ground: { key: "ground", set: T.mud, vcol: true, normal: 1.1, vary: "blend" },
  sand: { key: "sand", set: T.sand, vcol: true, normal: 0.9, vary: "blend" },
  tiles: { key: "tiles", set: T.tiles, normal: 1.3, varyK: 1.3 },
  clump: { key: "clump", set: T.leaves, normal: 1.0, vary: "blend" },
  leaves: { key: "leaves", set: T.leaves, normal: 1.0, vary: "blend" },
  // package 3: every tree and bush, near and far, trunks included (vertex colours on the leaf set), and the village
  plants: { key: "plants", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" },
  village: { key: "village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 },
  bark: { key: "bark", set: T.bark, vary: "blend" },
  hills: { key: "hills", color: "#ffffff", vcol: true, rough: 1, metal: 0 },
  plasterOut: { key: "plasterOut", color: "#e2d2b4", rough: 0.9, metal: 0 },
  // hero props: strong silhouettes, colours that stand off the stone (RETENTION.md 4f / 4h)
  jug: { key: "jug", color: "#b4552f", rough: 0.45, metal: 0, clear: 0.5 },
  bucket: { key: "bucket", color: "#6f8a9a", rough: 0.5, metal: 0.2 },
  jar: { key: "jar", color: "#f1ede2", rough: 0.3, metal: 0, clear: 0.7 },
  jarBand: { key: "jarBand", color: "#2f63a8", rough: 0.35, metal: 0, clear: 0.6 },
  bowl: { key: "bowl", color: "#9b6236", rough: 0.55, metal: 0, clear: 0.2 },
  bowlIn: { key: "bowlIn", color: "#9b6236", rough: 0.55, metal: 0, clear: 0.2, side: THREE.DoubleSide },
  bowlRim: { key: "bowlRim", color: "#7a4a26", rough: 0.5, metal: 0 },
  soup: { key: "soup", color: "#c46f24", rough: 0.18, metal: 0, clear: 1.0 },
  broth: { key: "broth", color: "#7e3a10", rough: 0.32, metal: 0, clear: 0.5 },
  carrot: { key: "carrot", color: "#e0742a", rough: 0.5, metal: 0 },
  herb: { key: "herb", color: "#4f7f2e", rough: 0.6, metal: 0 },
  pot: { key: "pot", color: "#2c2c2e", rough: 0.4, metal: 0.8 },
  sea: { key: "sea", color: "#2b6c8c", rough: 0.22, metal: 0, envK: 0.8, clear: 0.25 },
  boat: { key: "boat", color: "#2f5d8a", rough: 0.55, metal: 0, clear: 0.3 },
  boatRim: { key: "boatRim", color: "#e8e2d2", rough: 0.6, metal: 0 },
  buoy: { key: "buoy", color: "#c8372a", rough: 0.45, metal: 0, clear: 0.4 },
  rope: { key: "rope", color: "#b89a68", rough: 0.9, metal: 0 },
  lighthouse: { key: "lighthouse", color: "#efece4", rough: 0.7, metal: 0 },
  saltPile: { key: "saltPile", color: "#f6f4ee", rough: 0.85, metal: 0 },
  foam: { key: "foam", color: "#eef3f4", rough: 0.6, metal: 0 },
  snow: { key: "snow", color: "#eef2f8", rough: 0.75, metal: 0 },
  water: { key: "water", color: "#6fb4cc", rough: 0.08, metal: 0, opacity: 0.2, envK: 0.6 },
  waterLine: { key: "waterLine", color: "#4f8fa8", rough: 0.2, metal: 0, opacity: 0.75 },
  slit: { key: "slit", color: "#5a2a0c", emissive: "#ff8f2e", emissiveI: 0.85, rough: 0.8, metal: 0 },
  brass: { key: "brass", color: "#c9a046", rough: 0.35, metal: 0.9 },
  lampGlow: { key: "lampGlow", color: "#ffd9a0", emissive: "#ffb85a", emissiveI: 2.2, rough: 0.5, metal: 0 },
  crate: { key: "crate", set: T.plank, vcol: true },
});
const cache = new Map<string, THREE.Material>();
export const matFor = (S: Record<string, Spec>) => (k: string) => {
  let m = cache.get(k);
  if (!m) { if (!S[k]) throw new Error(`no material spec for bucket "${k}" (add it to specs() in mats.ts)`); m = pbr(S[k]); cache.set(k, m); }
  return m;
};

// ---------------------------------------------------------------- rusting iron
const RUST_NOISE = /* glsl */ `
float rsH(vec3 p) { uvec3 q = uvec3(ivec3(floor(p))); uint h = q.x * 1597334677u ^ q.y * 3812015801u ^ q.z * 2654435761u; h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; h ^= h >> 16; return float(h >> 8) * (1.0 / 16777216.0); }
float rsN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rsH(i), rsH(i + vec3(1,0,0)), f.x), mix(rsH(i + vec3(0,1,0)), rsH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(rsH(i + vec3(0,0,1)), rsH(i + vec3(1,0,1)), f.x), mix(rsH(i + vec3(0,1,1)), rsH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float rsF(vec3 p) { return 0.55 * rsN(p) + 0.3 * rsN(p * 2.3 + 7.1) + 0.15 * rsN(p * 5.1 + 3.3); }
`;
export type Rust = { mat: THREE.MeshStandardMaterial; u: { uRust: { value: number }; uThin: { value: number }; uY0: { value: number }; uY1: { value: number }; uLen: { value: number }; uKeep: { value: number }; uPatch: { value: number }; uTone: { value: number } } };
/** iron that rusts: uRust 0 (clean dark iron) .. 1 (orange to the top); rust starts where the soup pools (world y near
 *  uY0, the stone sill) and at the top end (uY1), patchy; uThin 0..1 eats the ends of the rod (local y, length uLen).
 *  Draft 9: keep = how much old dark iron shows through as soft brown mottling at full rust (hard black patches read as tiger stripes), patch = how ragged the rust front is (old
 *  paint breaks up in patches), tone = brightness of the rust. y0 / y1 are WORLD heights of the piece: a wide range such as
 *  -100..100 rusts everything evenly and hides the paint */
export const rustMat = (y0: number, y1: number, len: number, rust = 0, paint?: string, o: { keep?: number; patch?: number; tone?: number } = {}): Rust => {
  const u = { uRust: { value: rust }, uThin: { value: 0 }, uY0: { value: y0 }, uY1: { value: y1 }, uLen: { value: len }, uKeep: { value: o.keep ?? 1 }, uPatch: { value: o.patch ?? 0.35 }, uTone: { value: o.tone ?? 1 } };
  // paint: old painted iron (the rust breaks through the paint) instead of bare dark iron
  const mat = new THREE.MeshStandardMaterial({ color: paint ?? "#3a3936", roughness: paint ? 0.55 : 0.42, metalness: paint ? 0.25 : 0.85 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRw; uniform float uThin, uLen;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
float yl = transformed.y / max(uLen, 0.01) + 0.5;
float endK = max(1.0 - smoothstep(0.0, 0.16, yl), smoothstep(0.88, 1.0, yl) * 0.7);
transformed.xz *= 1.0 - uThin * endK * 0.62;
vec4 rw = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
rw = instanceMatrix * rw;
#endif
vRw = (modelMatrix * rw).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRw; uniform float uRust, uY0, uY1, uKeep, uPatch, uTone;\n" + RUST_NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
float hh = clamp((vRw.y - uY0) / max(uY1 - uY0, 0.01), 0.0, 1.0);
float nz = rsF(vRw * 38.0), nz2 = rsF(vRw * 9.0 + 4.0);
float reach = uRust * 1.35 - min(hh, (1.0 - hh) * 1.8) * 0.85 + (nz2 - 0.5) * uPatch;
float rK = smoothstep(0.0, 0.18, reach + (nz - 0.5) * 0.25) * step(0.004, uRust);
vec3 rc = mix(vec3(0.2, 0.07, 0.03), vec3(0.56, 0.21, 0.055), smoothstep(0.3, 0.68, nz));
rc = mix(rc, vec3(0.16, 0.06, 0.03), smoothstep(0.55, 0.8, rsF(vRw * 90.0)) * 0.8);
rc = mix(rc, vec3(0.7, 0.31, 0.08), smoothstep(0.56, 0.76, nz2) * 0.55) * uTone;
float kM = uKeep * smoothstep(0.46, 0.74, rsF(vRw * 17.0 + 21.0));
rc = mix(rc, vec3(0.085, 0.045, 0.03), kM * 0.8);
diffuseColor.rgb = mix(diffuseColor.rgb, rc, rK);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.93, rK);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.08, rK);")
      // flaky relief near the lens only (it would shimmer on a thin bar far away)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nfloat rNear = rK * 0.55 * (1.0 - smoothstep(0.7, 2.2, length(vViewPosition)));\nnormal = normalize(normal + rNear * (vec3(rsF(vRw * 150.0), rsF(vRw * 150.0 + 31.0), rsF(vRw * 150.0 + 67.0)) - 0.5) * 2.0);");
  };
  mat.customProgramCacheKey = () => "sbRust9b";
  return { mat, u };
};

/** an orange stain decal (soup-and-rust streaks running down stone): lit, transparent, polygon offset over the wall */
export const stainMat = (seed: number, drips = true) => {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
  const g = cv.getContext("2d")!;
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  if (!drips) for (let i = 0; i < 30; i++) { // dried pools on the ledge: soft, overlapping, uneven
    const x = 30 + r() * 196, y = 60 + r() * 136, w = 14 + r() * 34, gr = g.createRadialGradient(x, y, 0, x, y, w), a = 0.1 + 0.16 * r();
    gr.addColorStop(0, `rgba(196,116,46,${a})`); gr.addColorStop(0.7, `rgba(190,108,40,${a * 0.75})`); gr.addColorStop(1, "rgba(190,108,40,0)"); g.fillStyle = gr; g.fillRect(x - w, y - w, w * 2, w * 2);
  }
  else for (let i = 0; i < 26; i++) {
    const x = 20 + r() * 216, y = drips ? 6 + r() * 40 : 40 + r() * 176, w = 10 + r() * 20, len = drips ? 40 + r() * 110 : 10 + r() * 30;
    const gr = g.createLinearGradient(0, y, 0, y + len);
    gr.addColorStop(0, `rgba(${178 + r() * 30},${112 + r() * 26},${52 + r() * 18},0.7)`); gr.addColorStop(1, "rgba(170,112,60,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y + len / 2, w / 2, len / 2, (r() - 0.5) * 0.1, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
};

/** soup that ran down the wall for years (draft 9): a wet band under the sill and uneven orange runs from it, each its own
 *  length and width with a slightly deeper middle; the top edge is the sill, so no run starts on bare stone */
export const runsMat = (seed: number) => {
  const S = 512, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
  const g = cv.getContext("2d")!;
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const fade = (len: number, c: string, a: number) => { const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(0.45, `rgba(${c},${a * 0.62})`); gr.addColorStop(1, `rgba(${c},0)`); return gr; };
  // one run: a wandering, tapering ribbon from the sill down
  const run = (x0: number, w0: number, len: number, wob: number, ph: number, c: string, a: number) => {
    const L: [number, number][] = [], R: [number, number][] = [];
    for (let y = -4; y <= len; y += 6) { const t = Math.max(0, y / len), x = x0 + wob * Math.sin(ph + y * 0.016), w = w0 * (1 + 0.5 * Math.exp(-y / 16)) * (1 - 0.72 * t ** 1.4) * (1 + 0.16 * Math.sin(ph * 2 + y * 0.05)); L.push([x - w, y]); R.push([x + w, y]); }
    g.fillStyle = fade(len, c, a); g.beginPath(); [...L, ...R.reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  };
  // broad faint washes first, then the runs, each with a slightly deeper middle. Orange, never red-brown: thin dark drips
  // with beads read as blood (checked on the texture)
  for (let i = 0; i < 16; i++) run(r() * S, 26 + r() * 40, 40 + r() * 150, 4, r() * 6.3, "222,146,66", 0.16 + 0.12 * r());
  for (let i = 0; i < 26; i++) {
    const x0 = 8 + r() * (S - 16), len = 60 + 380 * r() ** 1.9, w0 = 6 + r() * 13, wob = 2 + r() * 5, ph = r() * 6.3, k = 0.3 + 0.3 * r();
    run(x0, w0, len, wob, ph, "214,128,48", k); run(x0 + 1, w0 * 0.42, len * 0.82, wob, ph, "190,98,32", k * 0.8);
  }
  // soft sides, so the decal never ends in a straight vertical cut
  { const e = g.createLinearGradient(0, 0, S, 0); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(0.05, "rgba(0,0,0,1)"); e.addColorStop(0.95, "rgba(0,0,0,1)"); e.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "destination-in"; g.fillStyle = e; g.fillRect(0, 0, S, S); g.globalCompositeOperation = "source-over"; }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
};

/** jar glass (draft 9): clear where you look straight through it, a darker blue-green edge where the wall turns away. It
 *  writes depth, so the lens blur keeps the jar's outline sharp instead of smearing it with the sea behind */
export const jarGlass = () => {
  const m = new THREE.MeshStandardMaterial({ color: "#3f7f8c", roughness: 0.06, metalness: 0, transparent: true, opacity: 1, envMapIntensity: 0.7 });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", "float jE = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.2);\ndiffuseColor.a = mix(0.05, 0.72, jE);\n#include <opaque_fragment>"); };
  m.customProgramCacheKey = () => "sbJar";
  return m;
};

/** the valley floor (draft 9): the field colours stay in the vertex colours; near the tower the packed-earth set adds a real
 *  surface, faded out by 15 m, which the cell window cannot see (at 34 m its 3 m tile showed as a dotted grid on the fields) (draft 6 showed a repeating dotted ground there) */
export const valleyMat = (T: Tex) => {
  const d = (T.mud.map.image as { data: Uint8Array }).data, sum = [0, 0, 0], n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) { const c = d[i + k] / 255; sum[k] += c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
  const mean = `vec3(${sum.map((v) => (v / n).toFixed(5)).join(", ")})`;
  const m = pbr({ key: "sbValley", set: T.mud, vcol: true, normal: 1.1, vary: "blend", varyK: 0.8 }) as THREE.MeshStandardMaterial, prev = m.onBeforeCompile, pk = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    const a = sh.fragmentShader; sh.fragmentShader = a.replace("diffuseColor *= atT;", `float vNear = 1.0 - smoothstep(8.0, 15.0, length(vAtW.xz - vec2(1.2, -1.4)));\ndiffuseColor.rgb *= mix(vec3(1.0), atT.rgb / ${mean}, vNear * 0.7);`)
      .replace("mapN.xy *= normalScale;", "mapN.xy *= normalScale * vNear;")
      // fully matt: the set's damp patches are shinier, and the low sun glinted off every repeat of them (the dotted grid)
      .replace("#include <metalnessmap_fragment>", "roughnessFactor = 1.0;\n#include <metalnessmap_fragment>")
      .replace("#include <aomap_fragment>", ""); };
  m.customProgramCacheKey = () => pk() + "|valley2";
  return m;
};

/** a flat sign / label face: unlit-looking (emissive from its own texture) so the words read (SKILL.md sign rule) */
export const signMat = (draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 512, h = 256, lit = 0.85) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!, w, h);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(1, 1, 1).multiplyScalar(lit), roughness: 0.9, metalness: 0, transparent: true, alphaTest: 0.05 });
};
