// Materials of "Why 200 Prisoners Walked Like Penguins": painted sets from the shared renderer, one Spec per bucket key; the outdoor ones take snow and rain.
import * as THREE from "three";
import { Spec, bark, calmStone, fabric, mud, paintedMetal, pbr, planks, plaster, roofTiles, wood } from "../../shared/render/material";
import { glowThrough } from "../../shared/render/sunbeam";
import { evenSides } from "../../shared/build/leafy";
import { Season, seasoned, sway } from "../../shared/render/weather";

export const paintAll = () => ({
  stone: calmStone("pgStone", ["#9c9ca4", "#aeacb0", "#c0bcba", "#a6a5ad"], 1.3), cell: calmStone("pgCell", ["#a39a86", "#b4a992", "#c4b9a0", "#aba08a"], 1.2), earth: mud("pgEarth", 3.0, ["#8a6846", "#997551", "#a9845d", "#b6926a"], 0), soil: mud("pgSoil", 1.6, ["#6a4c36", "#7d5b41", "#8f6b4e", "#a07a5a"], 0), turf: mud("pgTurf", 3.0, ["#948b78", "#a39a86", "#b1a893", "#beb5a1"]),
  oak: wood("pgOak", ["#6a4329", "#815434", "#9a6842", "#ad7a50"]), planks: planks("pgPlanks", ["#7d5438", "#8f6343", "#a1724f", "#b0815d"], 1.4, 7), iron: paintedMetal("pgIron", "#4a4d57", 0.5), wall: plaster("pgWall", "#dcb27c", 2.4, 0), tiles: roofTiles("pgTiles", 2.2), cloth: fabric("pgCloth", "#f4f0e6", 0.3), bark: bark("pgBark"),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  stone: { key: "pg.stone", set: T.stone, vcol: true, normal: 0.8 }, block: { key: "pg.block", set: T.stone, vcol: true, normal: 0.7 }, mortar: { key: "pg.mortar", color: "#6f6a68", rough: 0.95, vcol: true }, cell: { key: "pg.cell", set: T.cell, vcol: true, normal: 0.7 }, earth: { key: "pg.earth", set: T.earth, vcol: true, normal: 0.55, vary: "blend" }, soil: { key: "pg.soil", set: T.soil, vcol: true, normal: 0.9, vary: "blend" }, crumb: { key: "pg.crumb", color: "#6b4629", rough: 1, vcol: true },
  oak: { key: "pg.oak", set: T.oak, vcol: true }, planks: { key: "pg.planks", set: T.planks, vcol: true }, iron: { key: "pg.iron", set: T.iron, vcol: true, metal: 0.8 }, steel: { key: "pg.steel", vcol: true, color: "#cfd6dc", rough: 0.3, metal: 0.9, envK: 1.3 }, brass: { key: "pg.brass", vcol: true, color: "#e2ad3f", rough: 0.35, metal: 0.9, envK: 1.2 },
  plasterOut: { key: "pg.wall", set: T.wall, vcol: true, normal: 0.7 }, dark: { key: "pg.dark", color: "#17141a", rough: 0.95, vcol: true }, tiles: { key: "pg.tiles", set: T.tiles, vcol: true }, glass: { key: "pg.glass", color: "#33475c", rough: 0.12, metal: 0.1, vcol: true, clear: 0.8 }, cloth: { key: "pg.cloth", set: T.cloth, vcol: true, side: THREE.DoubleSide, normal: 0.6 }, goods: { key: "pg.goods", vcol: true, rough: 0.55, clear: 0.25 }, flame: { key: "pg.flame", color: "#ffe2a0", rough: 0.5, emissive: "#ffb040", emissiveI: 3.0 },
  leaves: { key: "pg.leaves", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, ivy: { key: "pg.ivy", vcol: true, rough: 0.95, envK: 0.8, side: THREE.DoubleSide }, bark: { key: "pg.bark", vcol: true, rough: 0.95 }, grass: { key: "pg.grass", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, petal: { key: "pg.petal", vcol: true, rough: 0.7, side: THREE.DoubleSide }, field: { key: "pg.field", set: T.turf, vcol: true, meters: 9, normal: 0.3, vary: "blend" }, road: { key: "pg.road", set: T.earth, vcol: true, meters: 4, normal: 0.4, vary: "blend" }, village: { key: "pg.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 },
});
/** how readily snow lies on things outside */
const OUT: Record<string, number> = { stone: 1, block: 1, mortar: 0.6, earth: 1, oak: 1, planks: 1, iron: 0.7, plasterOut: 1, leaves: 0.85, ivy: 0.7, bark: 0.5, field: 1, road: 0.8, village: 1 };
/** materials by bucket key */
export const materials = (T: Tex, S: Season) => { const X = specs(T); return (k: string) => { if (!X[k]) throw new Error(`no material spec for "${k}"`); const m = pbr(X[k]); if (k === "leaves" || k === "ivy") { glowThrough(m, 0.45, "#c4e06e"); evenSides(m); } if (k === "grass") { glowThrough(m, 0.5, "#cbe878"); evenSides(m); } if (k === "petal") evenSides(m); if (OUT[k]) seasoned(m, S, OUT[k]); if (k === "leaves" || k === "bark") sway(m, S, 0.028); if (k === "grass" || k === "petal") sway(m, S, k === "grass" ? 0.2 : 0.05); return m as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
