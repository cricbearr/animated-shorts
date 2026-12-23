// Render statistics for regression runs (Phase 4, 2026-12-20). Off unless inputProps has { "stats": true }.
// Call statsFrame(gl, scene, label, f) at the top of a canvas component's render, before the frame is drawn: it
// prints the PREVIOUS frame's totals (every pass: shadow maps, AO, reflector, post) as one console line
//   STATS {"label":..,"f":..,"calls":..,"tris":..,"geoms":..,"texs":..,"progs":..,"texMB":..,"shadowMB":..,"heapMB":..}
// every 10th frame, one TIME {"label":..,"f":..,"ms":..,"calls":..} line for every frame, and the GPU / WebGL info once (GLINFO {...}). scripts/phase4_mac.mjs collects these lines.
import * as THREE from "three";
import { getInputProps } from "remotion";

const on = () => !!(getInputProps() as { stats?: boolean }).stats;
const seen = new WeakSet<THREE.WebGLRenderer>(), lastF = new WeakMap<THREE.WebGLRenderer, number>(), lastT = new WeakMap<THREE.WebGLRenderer, number>();
const SLOTS = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "envMap", "bumpMap"] as const;

const texBytes = (t: THREE.Texture) => {
  const im = t.image as { width?: number; height?: number } | undefined;
  const w = im?.width ?? 0, h = im?.height ?? 0, bpp = t.type === THREE.HalfFloatType ? 8 : t.type === THREE.FloatType ? 16 : 4;
  return w * h * bpp * (t.generateMipmaps || t.mipmaps?.length ? 4 / 3 : 1) * ((t as THREE.CubeTexture).isCubeTexture ? 6 : 1);
};

/** asset texture memory (materials + environment) and shadow-map memory, in MB (estimates: GPU drivers pad) */
const memory = (scene: THREE.Scene) => {
  const texs = new Set<THREE.Texture>();
  let shadow = 0;
  if (scene.environment) texs.add(scene.environment);
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    for (const mm of Array.isArray(m) ? m : m ? [m] : []) for (const k of SLOTS) { const t = (mm as unknown as Record<string, THREE.Texture | null>)[k]; if (t?.isTexture) texs.add(t); }
    const L = o as THREE.DirectionalLight;
    if (L.isLight && L.castShadow && L.shadow) shadow += L.shadow.mapSize.x * L.shadow.mapSize.y * 4 * ((L as unknown as THREE.PointLight).isPointLight ? 6 : 1);
  });
  let bytes = 0; texs.forEach((t) => { bytes += texBytes(t); });
  return { texMB: +(bytes / 2 ** 20).toFixed(1), shadowMB: +(shadow / 2 ** 20).toFixed(1) };
};

export const statsFrame = (gl: THREE.WebGLRenderer, scene: THREE.Scene, label: string, f: number) => {
  if (!on()) return;
  if (!seen.has(gl)) {
    seen.add(gl);
    gl.info.autoReset = false; gl.info.reset();
    const c = gl.getContext(), dbg = c.getExtension("WEBGL_debug_renderer_info");
    console.log("GLINFO " + JSON.stringify({ label, renderer: dbg ? c.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER), vendor: dbg ? c.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : "", maxTex: c.getParameter(c.MAX_TEXTURE_SIZE), webgl2: gl.capabilities.isWebGL2 }));
    lastF.set(gl, f);
    return;
  }
  if (lastF.get(gl) === f) return; // React may render a frame twice: count each frame once
  lastF.set(gl, f);
  const now = performance.now(), was = lastT.get(gl); lastT.set(gl, now);
  if (was !== undefined) console.log("TIME " + JSON.stringify({ label, f: f - 1, ms: +(now - was).toFixed(1), calls: gl.info.render.calls })); // the previous frame from start to start: drawing, screenshot and hand-over
  if (f % 10 === 0) {
    const i = gl.info, heap = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    console.log("STATS " + JSON.stringify({ label, f, calls: i.render.calls, tris: i.render.triangles, geoms: i.memory.geometries, texs: i.memory.textures, progs: i.programs?.length ?? 0, ...memory(scene), heapMB: heap ? +(heap.usedJSHeapSize / 2 ** 20).toFixed(0) : null }));
  }
  gl.info.reset();
};
