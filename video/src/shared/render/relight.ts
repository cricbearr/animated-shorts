// Relight adapter: shows a LEGACY short's world (two-tone Lambert / Phong materials, cardShade cards) through the
// stylized renderer without touching the short's code (visual overhaul 2026-12-20; regression test of the shared
// system against published shorts, never a replacement for them).
//   - two-tone Lambert  -> MeshStandardMaterial (same colour map, normal map, colour, vertex colours; roughness 0.82)
//                          with the shared anti-repetition tone variation
//   - two-tone Phong    -> MeshStandardMaterial, metal (the shorts use Phong for iron, steel, glossy paint)
//   - cardShade cards   -> lit cards (shared/actor/cardlit.ts); the short keeps updating its own card material's
//                          map every frame, so the lit card copies it across (`relight` must run after world.update)
//   - MeshBasic (signs, effects), ShaderMaterial (sky, water) and everything else are left alone
// Limits: the short's own sun, fog and blob shadows stay; its cards still cast their camera-facing sliver shadows
// (no sun-facing caster); materials get uniform roughness (no AO / roughness maps); no ink pass (Stage).
import * as THREE from "three";
import { antiTile } from "./material";
import { cardLit } from "../actor/cardlit";

const converted = new WeakMap<THREE.Material, THREE.Material>();
const cardSource = new WeakMap<THREE.Material, THREE.MeshLambertMaterial>();
const keyOf = (m: THREE.Material) => { try { return m.customProgramCacheKey?.() ?? ""; } catch { return ""; } };

const convert = (m: THREE.Material): THREE.Material => {
  const hit = converted.get(m);
  if (hit) return hit;
  const k = keyOf(m);
  let out: THREE.Material = m;
  if (k.startsWith("cardLit")) { converted.set(m, m); return m; } // already ours: never convert our own output
  if (k.startsWith("twoTone")) {
    const s = m as THREE.MeshLambertMaterial & THREE.MeshPhongMaterial, phong = (m as THREE.MeshPhongMaterial).isMeshPhongMaterial;
    const n = new THREE.MeshStandardMaterial({
      color: s.color.clone(), map: s.map, normalMap: s.normalMap, normalScale: s.normalScale?.clone(), vertexColors: s.vertexColors,
      side: s.side, transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest, depthWrite: s.depthWrite,
      roughness: phong ? 0.38 : 0.82, metalness: phong ? 0.7 : 0, emissive: s.emissive?.clone(), emissiveMap: s.emissiveMap, emissiveIntensity: s.emissiveIntensity,
    });
    if (s.map) antiTile(n, false, 0.8);
    out = n;
  } else if (k.startsWith("card9")) { // the shorts' cardShade
    const s = m as THREE.MeshLambertMaterial;
    const n = cardLit(new THREE.MeshLambertMaterial({ map: s.map, alphaTest: s.alphaTest, side: s.side, transparent: s.transparent }));
    cardSource.set(n, s);
    out = n;
  }
  converted.set(m, out); converted.set(out, out);
  return out;
};

/** convert (once) and sync every frame, after the legacy world has posed itself; also mutes hemisphere lights (the
 *  environment map is the ambient light now) and scales the short's sun for physically based materials */
export const relight = (root: THREE.Object3D, o: { sunK?: number } = {}) => {
  root.traverse((ob) => {
    const mesh = ob as THREE.Mesh;
    if ((ob as THREE.HemisphereLight).isHemisphereLight) { (ob as THREE.HemisphereLight).intensity = 0; return; }
    if ((ob as THREE.DirectionalLight).isDirectionalLight) { const l = ob as THREE.DirectionalLight; const base = (l.userData.relitBase as number | undefined); if (base === undefined || Math.abs(l.intensity - base * (o.sunK ?? 1.15)) > 1e-6) { l.userData.relitBase = l.intensity; l.intensity *= o.sunK ?? 1.15; } return; }
    if (!mesh.isMesh || !mesh.material) return;
    if (Array.isArray(mesh.material)) mesh.material = mesh.material.map(convert);
    else mesh.material = convert(mesh.material);
    const src = !Array.isArray(mesh.material) ? cardSource.get(mesh.material) : undefined;
    if (src && (mesh.material as THREE.MeshLambertMaterial).map !== src.map) { (mesh.material as THREE.MeshLambertMaterial).map = src.map; }
  });
};

/** test hook (scripts/relit_check.ts): lit cards whose picture source is not the short's own live card material, or
 *  whose picture differs from it this frame. Must be 0 on every frame. */
export const relitCardErrors = (root: THREE.Object3D) => {
  let bad = 0;
  root.traverse((ob) => {
    const m = (ob as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined;
    const src = m && !Array.isArray(m) ? cardSource.get(m) : undefined;
    if (!src) return;
    if (!keyOf(src).startsWith("card9") || m!.map !== src.map) bad++;
  });
  return bad;
};
