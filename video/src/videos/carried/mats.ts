// Materials of "Why His Friends Carried Him to the Test": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, bark, calmStone, fabric, mud, paintedMetal, pbr, planks, plaster, roofTiles, wood } from "../../shared/render/material";
import { evenSides } from "../../shared/build/leafy";
import { Season, sway } from "../../shared/render/weather";

export const paintAll = () => ({
  wall: plaster("caWall", "#dcd3c2", 2.4, 0), slab: calmStone("caSlab", ["#a39a8c", "#b0a798", "#bdb4a5", "#aaa193"], 1.4), road: calmStone("caRoad", ["#77736f", "#827e79", "#8c8883", "#7c7874"], 1.7), tile: calmStone("caTile", ["#cfc8bb", "#d9d2c5", "#dfd9cd", "#d3ccbf"], 1.3),
  oak: wood("caOak", ["#7a4c2e", "#8d5c3a", "#a06d47", "#b07c53"]), pale: wood("caPale", ["#c9a673", "#d5b482", "#dfc092", "#e6ca9e"]), board: planks("caBoard", ["#8a6244", "#9a7050", "#a87d5b", "#b48965"], 1.6, 7), grain: wood("caGrain", ["#c9c4bd", "#d3cec7", "#dcd8d1", "#e4e0da"]),
  iron: paintedMetal("caIron", "#3c4048", 0.45), cloth: fabric("caCloth", "#e6e1d8", 0.24), tiles: roofTiles("caRoof", 1.9), grass: mud("caGrass", 3.0, ["#5a7a44", "#67874d", "#739256", "#5f8048"], 0), bark: bark("caBark"),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  wall: { key: "ca.wall", set: T.wall, vcol: true, normal: 0.55 }, slab: { key: "ca.slab", set: T.slab, vcol: true, normal: 0.8 }, road: { key: "ca.road", set: T.road, vcol: true, normal: 0.7 }, tile: { key: "ca.tile", set: T.tile, vcol: true, normal: 0.3, rough: 0.5 }, oak: { key: "ca.oak", set: T.oak, vcol: true }, pale: { key: "ca.pale", set: T.pale, vcol: true }, board: { key: "ca.board", set: T.board, vcol: true },
  /* painted wood: the door, shutters, panelling */ gloss: { key: "ca.gloss", set: T.grain, vcol: true, normal: 0.45, rough: 0.42, clear: 0.4 }, cloth: { key: "ca.cloth", set: T.cloth, vcol: true, normal: 0.6 }, iron: { key: "ca.iron", set: T.iron, vcol: true, metal: 0.7, envK: 1.1 }, steel: { key: "ca.steel", vcol: true, color: "#b7bec9", rough: 0.32, metal: 0.85 }, brass: { key: "ca.brass", vcol: true, color: "#e0ac42", rough: 0.3, metal: 0.85, envK: 1.25, emissive: "#8a5208", emissiveI: 0.14 },
  paint: { key: "ca.paint", vcol: true, rough: 0.5 }, china: { key: "ca.china", vcol: true, rough: 0.24, clear: 0.8 }, glass: { key: "ca.glass", vcol: true, color: "#6d8ca3", rough: 0.08, clear: 1, envK: 1.5 }, pane: { key: "ca.pane", color: "#e8f1f8", rough: 0.05, metal: 0, opacity: 0.05, envK: 0.8 }, dark: { key: "ca.dark", vcol: true, color: "#2a2430", rough: 0.9 }, lit: { key: "ca.lit", vcol: true, color: "#fff0cf", rough: 0.7, emissive: "#ffd890", emissiveI: 0.5 }, lamp: { key: "ca.lamp", vcol: true, color: "#4d8ff0", rough: 0.25, clear: 0.8, emissive: "#2f74e8", emissiveI: 0.7 },
  roof: { key: "ca.roof", set: T.tiles, vcol: true }, grass: { key: "ca.grass", set: T.grass, vcol: true, normal: 0.8, vary: "blend" }, leaves: { key: "ca.leaves", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, bark: { key: "ca.bark", set: T.bark, vcol: true, rough: 0.95 }, flower: { key: "ca.flower", vcol: true, rough: 0.8 }, pillow: { key: "ca.pillow", vcol: true, rough: 0.72, sheen: ["#ffb9c4", 0.5], emissive: "#7a2436", emissiveI: 0.25 },
});
export const materials = (T: Tex, S: Season) => { const X = specs(T); return (k: string) => { if (!X[k]) throw new Error(`no material spec for "${k}"`); const m = pbr(X[k]) as THREE.MeshPhysicalMaterial; if (k === "leaves") { evenSides(m); } if (k === "leaves" || k === "bark") sway(m, S, 0.02); return m; }; };
export type M = ReturnType<typeof materials>;
