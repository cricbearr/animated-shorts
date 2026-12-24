// Materials of "Why She Watered a Rock Every Night": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, bark, calmStone, fabric, leaves, mud, paintedMetal, pbr, planks, plaster, roofTiles, wood } from "../../shared/render/material";

export const paintAll = () => ({
  rock: calmStone("boRock", ["#837c72", "#989084", "#aea594", "#8d8578"], 1.7), fresh: calmStone("boFresh", ["#a8a196", "#b9b3a8", "#cbc6bb", "#b0aa9e"], 1.3), pave: calmStone("boPave", ["#b3a386", "#c3b494", "#d2c4a5", "#b9aa8b"], 1.1), carved: calmStone("boCarved", ["#b9b5ab", "#c6c2b8", "#d3d0c6", "#bebaaf"], 1.6),
  wall: plaster("boWall", "#e8cf9e", 2.4), oak: wood("boOak", ["#5a3a24", "#71492d", "#8a5c39", "#9d6d45"]), door: planks("boDoor", ["#2f6f74", "#38808a", "#2a6469", "#438f96"], 1.1, 6), tiles: roofTiles("boTiles", 1.7), turf: mud("boTurf", 3.0, ["#948b78", "#a39a86", "#b1a893", "#beb5a1"]),
  bark: bark("boBark"), leaves: leaves("boLeaves"), can: paintedMetal("boCan", "#1fa39c", 0.5), iron: paintedMetal("boIron", "#4a4a50", 0.5), cloth: fabric("boCloth", "#3b57b8", 0.3), sack: fabric("boSack", "#c9a672", 0.2),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  rock: { key: "bo.rock", set: T.rock, vcol: true, normal: 0.9 }, pebble: { key: "bo.pebble", set: T.rock, normal: 0.8 }, fresh: { key: "bo.fresh", set: T.fresh, vcol: true, normal: 0.8 }, pave: { key: "bo.pave", set: T.pave, vcol: true, normal: 0.7 }, carved: { key: "bo.carved", set: T.carved, vcol: true, normal: 0.6 },
  plasterOut: { key: "bo.wall", set: T.wall, vcol: true, normal: 0.8 }, oak: { key: "bo.oak", set: T.oak, vcol: true }, door: { key: "bo.door", set: T.door, vcol: true }, tiles: { key: "bo.tiles", set: T.tiles, vcol: true }, turf: { key: "bo.turf", set: T.turf, vcol: true, normal: 0.7, vary: "blend" },
  bark: { key: "bo.bark", set: T.bark, vcol: true }, leaf: { key: "bo.leaf", vcol: true, rough: 0.8, side: THREE.DoubleSide }, bloom: { key: "bo.bloom", vcol: true, rough: 0.8, side: THREE.DoubleSide }, blade: { key: "bo.blade", vcol: true, rough: 0.9, side: THREE.DoubleSide },
  plants: { key: "bo.plants", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" }, village: { key: "bo.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 }, hills: { key: "bo.hills", set: T.turf, vcol: true, meters: 14, normal: 0.3, vary: "blend" },
  can: { key: "bo.can", set: T.can, vcol: true, metal: 0.25, clear: 0.6 }, brass: { key: "bo.brass", color: "#d0a040", rough: 0.32, metal: 0.92, envK: 1.2 }, iron: { key: "bo.iron", set: T.iron, vcol: true, metal: 0.9 }, dark: { key: "bo.dark", color: "#1d1917", rough: 0.95 },
  water: { key: "bo.water", color: "#7fc4ea", rough: 0.12, clear: 1, envK: 1.4, emissive: "#3f8fc0", emissiveI: 0.25 }, star: { key: "bo.star", color: "#ffd84a", rough: 0.5, emissive: "#ffb520", emissiveI: 0.7 }, ice: { key: "bo.ice", side: THREE.DoubleSide, color: "#a6dcf6", rough: 0.16, clear: 1, envK: 1.5, emissive: "#5fb4e6", emissiveI: 0.22 }, snow: { key: "bo.snow", color: "#ffffff", rough: 0.9, emissive: "#dfe9ff", emissiveI: 0.5 },
  lit: { key: "bo.lit", color: "#ffd98a", rough: 0.4, emissive: "#ffb347", emissiveI: 1 }, flame: { key: "bo.flame", color: "#ffe2a0", rough: 0.5, emissive: "#ffb040", emissiveI: 3.2 }, paper: { key: "bo.paper", color: "#f6efdc", rough: 0.9, side: THREE.DoubleSide }, rope: { key: "bo.rope", color: "#c9a468", rough: 0.95 },
  cloth: { key: "bo.cloth", set: T.cloth, side: THREE.DoubleSide, sheen: ["#9fb4ff", 0.5] }, sack: { key: "bo.sack", set: T.sack, vcol: true }, flower: { key: "bo.flower", vcol: true, rough: 0.8 },
});
/** materials by bucket key. The short's own copy of a Spec, so that the season can tint leaves, turf and window light */
export const materials = (T: Tex) => { const S = specs(T); return (k: string) => { if (!S[k]) throw new Error(`no material spec for "${k}"`); return pbr(S[k]) as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
