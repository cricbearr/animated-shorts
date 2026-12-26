// Materials of "Why This Village Has 300 Graves": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, bark, calmStone, fabric, leaves, mud, paintedMetal, pbr, planks, plaster, wood } from "../../shared/render/material";

export const paintAll = () => ({
  turf: mud("grTurf", 3.0, ["#948b78", "#a39a86", "#b1a893", "#beb5a1"]), earth: mud("grEarth", 1.5, ["#7a5638", "#8b6442", "#9b724d", "#aa8059"]), slab: calmStone("grSlab", ["#a7a49c", "#b7b4ab", "#c7c4ba", "#b0ada4"], 1.5), pave: calmStone("grPave", ["#b3a386", "#c3b494", "#d2c4a5", "#b9aa8b"], 1.1),
  oak: wood("grOak", ["#6a4329", "#815434", "#9a6842", "#ad7a50"]), coffin: planks("grCoffin", ["#7c3f27", "#8f4b2f", "#a25a39", "#b26845"], 0.7, 5), iron: paintedMetal("grIron", "#43434a", 0.5), clay: mud("grClay", 0.5, ["#b98a62", "#c79a70", "#d4aa80", "#c0936a"]),
  bark: bark("grBark"), leaves: leaves("grLeaves"), sack: fabric("grSack", "#cdae7c", 0.2), red: fabric("grRed", "#b3303a", 0.4), wall: plaster("grWall", "#ddcfae", 2.4), grain: mud("grGrain", 0.22, ["#d99a2b", "#e8b03c", "#f3c455", "#fbd673"]),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  turf: { key: "gr.turf", set: T.turf, vcol: true, normal: 0.7, vary: "blend" }, earth: { key: "gr.earth", set: T.earth, vcol: true, normal: 0.9, vary: "blend" }, slab: { key: "gr.slab", set: T.slab, vcol: true, normal: 0.7 }, pave: { key: "gr.pave", set: T.pave, vcol: true, normal: 0.7 }, pebble: { key: "gr.pebble", set: T.pave, normal: 0.8 },
  wallStone: { key: "gr.wallStone", set: T.pave, normal: 0.8 }, mortar: { key: "gr.mortar", set: T.pave, vcol: true }, sill: { key: "gr.sill", set: T.slab, vcol: true }, plasterOut: { key: "gr.wall", set: T.wall, vcol: true, normal: 0.7 },
  oak: { key: "gr.oak", set: T.oak, vcol: true }, coffin: { key: "gr.coffin", set: T.coffin, vcol: true, clear: 0.25 }, inside: { key: "gr.inside", set: T.oak, vcol: true }, iron: { key: "gr.iron", set: T.iron, vcol: true, metal: 0.85 }, brass: { key: "gr.brass", vcol: true, color: "#d8a740", rough: 0.32, metal: 0.92, envK: 1.2 }, dark: { key: "gr.dark", color: "#1d1917", rough: 0.95 },
  clay: { key: "gr.clay", set: T.clay, vcol: true, normal: 0.8 }, bark: { key: "gr.bark", set: T.bark, vcol: true }, leaves: { key: "gr.leaves", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" }, blade: { key: "gr.blade", vcol: true, color: "#8fb552", rough: 0.9, side: THREE.DoubleSide }, plants: { key: "gr.plants", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" }, village: { key: "gr.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 }, hills: { key: "gr.hills", set: T.turf, vcol: true, meters: 14, normal: 0.3, vary: "blend" },
  flower: { key: "gr.flower", vcol: true, rough: 0.8 }, petal: { key: "gr.petal", rough: 0.8 }, sack: { key: "gr.sack", set: T.sack, vcol: true, side: THREE.DoubleSide }, red: { key: "gr.red", set: T.red, vcol: true, side: THREE.DoubleSide, sheen: ["#ff9f96", 0.4] }, rope: { key: "gr.rope", color: "#d2b077", rough: 0.95, vcol: true },
  grain: { key: "gr.grain", set: T.grain, vcol: true, normal: 0.9, emissive: "#c47a10", emissiveI: 0.12 }, kernel: { key: "gr.kernel", color: "#f6c24a", rough: 0.42, clear: 0.35, emissive: "#d98d1c", emissiveI: 0.16 },
  coat: { key: "gr.coat", vcol: true, rough: 0.62, sheen: ["#ffd9a8", 0.35] }, leather: { key: "gr.leather", vcol: true, color: "#4a3028", rough: 0.55, clear: 0.2 },
  flame: { key: "gr.flame", color: "#ffe2a0", rough: 0.5, emissive: "#ffb040", emissiveI: 3.2 }, glow: { key: "gr.glow", color: "#ffd98a", rough: 0.4, emissive: "#ffb347", emissiveI: 1.7 }, sky: { key: "gr.sky", color: "#cfe6ff", rough: 0.6, emissive: "#a9d2ff", emissiveI: 0.75 }, marble: { key: "gr.marble", set: T.slab, vcol: true, clear: 0.5, normal: 0.3 },
});
/** materials by bucket key */
export const materials = (T: Tex) => { const S = specs(T); return (k: string) => { if (!S[k]) throw new Error(`no material spec for "${k}"`); return pbr(S[k]) as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
