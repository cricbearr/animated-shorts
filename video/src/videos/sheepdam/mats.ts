// Materials of "Why He Let Sheep Ruin His Dam": painted sets from the shared renderer, one Spec per bucket key; the outdoor ones get wet in the rain.
import * as THREE from "three";
import { Spec, bark, calmStone, mud, paintedMetal, pbr, planks, plaster, roofTiles, wood } from "../../shared/render/material";
import { glowThrough } from "../../shared/render/sunbeam";
import { evenSides } from "../../shared/build/leafy";
import { Season, seasoned, sway } from "../../shared/render/weather";

export const paintAll = () => ({
  stone: calmStone("sdStone", ["#9c988e", "#aeaa9e", "#c0bbae", "#a6a296"], 1.3), earth: mud("sdEarth", 2.4, ["#8f6a48", "#9d7654", "#ab845f", "#b8926c"], 0), skin: mud("sdSkin", 5.0, ["#c6a274", "#cba87a", "#d0ae80", "#d5b486"], 0), turf: mud("sdTurf", 3.0, ["#948b78", "#a39a86", "#b1a893", "#beb5a1"]),
  oak: wood("sdOak", ["#7a4c2c", "#91603b", "#aa754a", "#bd8757"]), planks: planks("sdPlanks", ["#8a5d3c", "#9c6c48", "#ae7b54", "#bd8a62"], 1.4, 7), iron: paintedMetal("sdIron", "#565a66", 0.5), wall: plaster("sdWall", "#e4d2b0", 2.4, 0), tiles: roofTiles("sdTiles", 2.2),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  stone: { key: "sd.stone", set: T.stone, vcol: true, normal: 0.8 }, earth: { key: "sd.earth", set: T.earth, vcol: true, normal: 0.8, vary: "blend" }, /* the engineer's rolled skin: smooth, with a gloss on it */ skin: { key: "sd.skin", set: T.skin, vcol: true, normal: 0.12, rough: 0.45, clear: 0.9, envK: 1.25, vary: "off" }, crumb: { key: "sd.crumb", color: "#86624a", rough: 1, vcol: true }, clod: { key: "sd.clod", color: "#946f55", rough: 1, vcol: true }, pit: { key: "sd.pit", rough: 1, vcol: true },
  oak: { key: "sd.oak", set: T.oak, vcol: true }, planks: { key: "sd.planks", set: T.planks, vcol: true }, iron: { key: "sd.iron", set: T.iron, vcol: true, metal: 0.8 }, steel: { key: "sd.steel", vcol: true, color: "#c3ccd6", rough: 0.28, metal: 0.85, envK: 1.3 }, brass: { key: "sd.brass", vcol: true, color: "#e2ad3f", rough: 0.35, metal: 0.85, envK: 1.2 }, hoof: { key: "sd.hoof", vcol: true, color: "#5a3626", rough: 0.6, clear: 0.2 },
  wall: { key: "sd.wall", set: T.wall, vcol: true, normal: 0.7 }, dark: { key: "sd.dark", color: "#241a17", rough: 1, vcol: true }, tiles: { key: "sd.tiles", set: T.tiles, vcol: true }, goods: { key: "sd.goods", vcol: true, rough: 0.6 }, enamel: { key: "sd.enamel", vcol: true, color: "#f3ede0", rough: 0.25, clear: 0.8 }, foam: { key: "sd.foam", vcol: true, color: "#fbfbf6", rough: 0.8 },
  water: { key: "sd.water", vcol: true, rough: 0.2, metal: 0, clear: 0.9, envK: 1.15, side: THREE.DoubleSide }, drop: { key: "sd.drop", color: "#bfe4f5", rough: 0.15, clear: 1, vcol: true, envK: 1.3 }, cloud: { key: "sd.cloud", vcol: true, rough: 1, envK: 0.8 },
  leaves: { key: "sd.leaves", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, bark: { key: "sd.bark", vcol: true, rough: 0.95 }, grass: { key: "sd.grass", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, petal: { key: "sd.petal", vcol: true, rough: 0.7, side: THREE.DoubleSide }, field: { key: "sd.field", set: T.turf, vcol: true, meters: 9, normal: 0.3, vary: "blend" }, village: { key: "sd.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 },
});
const OUT = ["stone", "earth", "oak", "planks", "leaves", "bark", "field", "village", "pit", "crumb"];
/** materials by bucket key */
export const materials = (T: Tex, S: Season) => { const X = specs(T); return (k: string) => { if (!X[k]) throw new Error(`no material spec for "${k}"`); const m = pbr(X[k]); if (k === "leaves") { glowThrough(m, 0.45, "#c4e06e"); evenSides(m); } if (k === "grass") { glowThrough(m, 0.5, "#cbe878"); evenSides(m); } if (k === "petal") evenSides(m); if (OUT.includes(k)) seasoned(m, S, 0); if (k === "leaves" || k === "bark") sway(m, S, 0.028); if (k === "grass" || k === "petal") sway(m, S, k === "grass" ? 0.2 : 0.05); return m as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
