// Materials of "He Eats Breakfast on a 10-Foot Table": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, bark, calmStone, fabric, leaves, mud, paintedMetal, pbr, planks, plaster, roofTiles, wood } from "../../shared/render/material";

export const paintAll = () => ({
  wall: plaster("toWall", "#d9ebe6", 2.6), inner: plaster("toInner", "#f0dfae", 2.4), oak: wood("toOak", ["#a8753f", "#bd8a50", "#cf9f64", "#dbb078"], 1.0), pale: wood("toPale", ["#c9a878", "#d6b98c", "#e2caa0", "#ead6b2"], 1.0), white: planks("toWhite", ["#dcd8cc", "#e6e2d7", "#eeebe2", "#d3cfc2"], 1.2, 7), paint: paintedMetal("toPaint", "#e9e9e9", 0.5), tiles: roofTiles("toTiles", 1.7), pave: calmStone("toPave", ["#b9ae9a", "#c7bca7", "#d5cab5", "#bfb49f"], 1.1),
  turf: mud("toTurf", 3.0, ["#948b78", "#a39a86", "#b1a893", "#beb5a1"]), bark: bark("toBark"), leaves: leaves("toLeaves"), crumb: plaster("toCrumb", "#f2f2f2", 0.34), cloth: fabric("toCloth", "#d9574b", 0.3),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  wall: { key: "to.wall", set: T.wall, vcol: true, normal: 0.7 }, inner: { key: "to.inner", set: T.inner, vcol: true, normal: 0.5 }, oak: { key: "to.oak", set: T.oak, vcol: true }, pale: { key: "to.pale", set: T.pale, vcol: true }, white: { key: "to.white", set: T.white, vcol: true }, paint: { key: "to.paint", set: T.paint, vcol: true, metal: 0.05, clear: 0.5 }, tiles: { key: "to.tiles", set: T.tiles, vcol: true }, pave: { key: "to.pave", set: T.pave, vcol: true, normal: 0.7 },
  turf: { key: "to.turf", set: T.turf, vcol: true, normal: 0.6, vary: "blend" }, blade: { key: "to.blade", vcol: true, rough: 0.9, side: THREE.DoubleSide, color: "#8fc24a" }, bark: { key: "to.bark", set: T.bark, vcol: true }, plants: { key: "to.plants", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" }, village: { key: "to.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 }, hills: { key: "to.hills", set: T.turf, vcol: true, meters: 14, normal: 0.3, vary: "blend" },
  steel: { key: "to.steel", color: "#c9ced6", rough: 0.26, metal: 0.95, envK: 1.2 }, dark: { key: "to.dark", color: "#2a2226", rough: 0.9 }, china: { key: "to.china", vcol: true, rough: 0.22, clear: 0.8 }, flat: { key: "to.flat", vcol: true, rough: 0.75 }, cloth: { key: "to.cloth", set: T.cloth, vcol: true, sheen: ["#ffd9cf", 0.4] },
  crust: { key: "to.crust", set: T.crumb, vcol: true, normal: 0.8, rough: 0.85 }, butter: { key: "to.butter", vcol: true, rough: 0.2, clear: 0.9, emissive: "#ffbf1f", emissiveI: 0.12 }, jam: { key: "to.jam", vcol: true, rough: 0.14, clear: 1 }, tea: { key: "to.tea", color: "#8a4a1c", rough: 0.15, clear: 0.8 }, star: { key: "to.star", color: "#fff3b0", rough: 0.4, emissive: "#ffe066", emissiveI: 1.4 },
  glass: { key: "to.glass", color: "#d8ecf5", rough: 0.06, metal: 0, opacity: 0.22, envK: 1.6 }, lamp: { key: "to.lamp", color: "#fff0c4", rough: 0.5, emissive: "#ffd98a", emissiveI: 1.5 },
});
/** materials by bucket key */
export const materials = (T: Tex) => { const S = specs(T); return (k: string) => { if (!S[k]) throw new Error(`no material spec for "${k}"`); return pbr(S[k]) as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
