// Materials of "Why Ten Suspects Pulled a Donkey's Tail": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, calmStone, fabric, leaves, mud, paintedMetal, pbr, planks, plaster, wood } from "../../shared/render/material";

export const paintAll = () => ({
  pave: calmStone("dkPave", ["#b8a686", "#c8b695", "#d6c6a6", "#bdad8d"], 1.1), earth: mud("dkEarth", 3.0, ["#b09a76", "#bda784", "#c9b491", "#d3c09e"], 0), turf: mud("dkTurf", 3.0, ["#948b78", "#a39a86", "#b1a893", "#beb5a1"]),
  oak: wood("dkOak", ["#6a4329", "#815434", "#9a6842", "#ad7a50"]), planks: planks("dkPlanks", ["#8a5836", "#9c6841", "#ae784d", "#bd885b"], 1.4, 7), iron: paintedMetal("dkIron", "#55555c", 0.5), tin: paintedMetal("dkTin", "#dfe6ea", 0.7),
  cloth: fabric("dkCloth", "#f4f0e6", 0.3), leaves: leaves("dkLeaves"), wall: plaster("dkWall", "#e3d3b2", 2.4, 0), tile: calmStone("dkTile", ["#b9785a", "#c78666", "#d29474", "#bd7d5f"], 1.2),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  pave: { key: "dk.pave", set: T.pave, vcol: true, normal: 0.7 }, earth: { key: "dk.earth", set: T.earth, vcol: true, normal: 0.5, vary: "blend" }, slab: { key: "dk.slab", set: T.pave, vcol: true, normal: 0.7 }, tile: { key: "dk.tile", set: T.tile, vcol: true, normal: 0.6 },
  oak: { key: "dk.oak", set: T.oak, vcol: true }, planks: { key: "dk.planks", set: T.planks, vcol: true }, stave: { key: "dk.stave", set: T.oak, vcol: true }, iron: { key: "dk.iron", set: T.iron, vcol: true, metal: 0.8 }, tin: { key: "dk.tin", set: T.tin, vcol: true, metal: 0.25, clear: 0.6 }, brass: { key: "dk.brass", vcol: true, color: "#d8a740", rough: 0.32, metal: 0.92, envK: 1.2 },
  gold: { key: "dk.gold", vcol: true, color: "#ffcb3d", rough: 0.28, metal: 0.85, envK: 1.3, emissive: "#a86a08", emissiveI: 0.25 }, coin: { key: "dk.coin", color: "#ffcb3d", rough: 0.28, metal: 0.85, envK: 1.3, emissive: "#a86a08", emissiveI: 0.25 },
  cloth: { key: "dk.cloth", set: T.cloth, vcol: true, side: THREE.DoubleSide, normal: 0.6, sheen: ["#fff0d8", 0.25] }, rope: { key: "dk.rope", color: "#d2b077", rough: 0.95, vcol: true }, dark: { key: "dk.dark", color: "#1d1917", rough: 0.95, vcol: true }, soot: { key: "dk.soot", color: "#1c1a1e", rough: 1, vcol: true },
  goods: { key: "dk.goods", vcol: true, rough: 0.55, clear: 0.25 }, bread: { key: "dk.bread", vcol: true, rough: 0.85 }, plasterOut: { key: "dk.wall", set: T.wall, vcol: true, normal: 0.7 }, plants: { key: "dk.plants", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" }, village: { key: "dk.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 }, hills: { key: "dk.hills", set: T.turf, vcol: true, meters: 14, normal: 0.3, vary: "blend" },
  coat: { key: "dk.coat", vcol: true, rough: 0.72, sheen: ["#e8e4ff", 0.3] }, flame: { key: "dk.flame", color: "#ffe2a0", rough: 0.5, emissive: "#ffb040", emissiveI: 3.0 },
});
/** materials by bucket key */
export const materials = (T: Tex) => { const S = specs(T); return (k: string) => { if (!S[k]) throw new Error(`no material spec for "${k}"`); return pbr(S[k]) as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
