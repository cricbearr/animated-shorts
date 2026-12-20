// VisualBench materials: one spec, two looks. NEW = the shared stylized PBR factory (shared/render/material.ts `pbr`,
// with anti-repetition). OLD = the current shorts' two-tone Lambert / Phong with colour + normal map (as every short's
// build.ts makes them), from the SAME textures, so the old/new comparison changes the renderer only.
import * as THREE from "three";
import { pbr, Spec, stone, plaster, wood, planks, paintedMetal, copper, fabric, mud, cobble, roofTiles, bark, leaves, rug } from "../../shared/render/material";
import { twoTone } from "./old/shade";

export type Look = "old" | "new";
export type { Spec };
const oldCache = new Map<string, THREE.Material>();
const rep = (t: THREE.Texture, k: number) => { const c = t.clone(); c.repeat.set(k, k); c.needsUpdate = true; return c; };
const legacy = (s: Spec): THREE.Material => {
  const hit = oldCache.get(s.key);
  if (hit) return hit;
  const k = s.set ? 1 / (s.meters ?? s.set.meters) : 1, transparent = s.opacity !== undefined && s.opacity < 1;
  const base = { color: new THREE.Color(s.color ?? "#ffffff"), map: s.set ? rep(s.set.map, k) : null, normalMap: s.set ? rep(s.set.normal, k) : null,
    normalScale: new THREE.Vector2(s.normal ?? 1, s.normal ?? 1), vertexColors: !!s.vcol, side: s.side ?? THREE.FrontSide, transparent, opacity: s.opacity ?? 1, depthWrite: !transparent };
  const m = s.emissive ? new THREE.MeshBasicMaterial({ color: new THREE.Color(s.emissive).multiplyScalar(s.emissiveI ?? 1) })
    : (s.metal ?? 0) > 0.5 ? twoTone(new THREE.MeshPhongMaterial({ ...base, specular: "#6c727b", shininess: 30 })) : twoTone(new THREE.MeshLambertMaterial(base));
  oldCache.set(s.key, m);
  return m;
};
export const mat = (look: Look, s: Spec) => (look === "new" ? pbr(s) : legacy(s));

/** every texture set the bench uses, painted once before the first frame */
export const paintAll = () => ({
  flag: stone("flag"), sill: stone("sill", ["#a69c88", "#b9ae98", "#c8bda6", "#aea38e"], 0.9),
  quoin: stone("quoin", ["#9c9282", "#b0a591", "#c2b7a2", "#a3998a"], 1.0),
  plasterIn: plaster("plasterIn", "#f1e6cf"), plasterOut: plaster("plasterOut", "#e9d6b4", 3),
  oak: wood("oak"), benchTop: wood("benchTop", ["#7a5232", "#966640", "#b07c50", "#c79463"], 1.2, 0.6),
  beam: wood("beam", ["#4e3523", "#5f412b", "#755237", "#86603f"], 1.4),
  boards: planks("boards"), gate: planks("gate", ["#6f6a5e", "#857d6c", "#9a9078", "#7c7462"], 1.6, 6),
  vise: paintedMetal("vise", "#2f5a4a"), steel: paintedMetal("steel", "#8a8f96", 0.4), enamel: paintedMetal("enamel", "#2c6e5a", 0.5),
  iron: paintedMetal("iron", "#3b3a3c", 0.5), tin: paintedMetal("tin", "#b23b2f", 0.3),
  copper: copper(), linen: fabric("linen", "#e8dcc4"), curtain: fabric("curtain", "#d8a24a", 0.3, "#f2e2b8"),
  canvas: fabric("canvas", "#c8b48a", 0.3), mud: mud(), cobble: cobble(), tiles: roofTiles(), bark: bark(), leaves: leaves(), rug: rug(),
});
export type Tex = ReturnType<typeof paintAll>;
