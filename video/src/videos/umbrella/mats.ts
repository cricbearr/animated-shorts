// Materials of "Why He Cut a Hole in His Umbrella": painted sets from the shared renderer, one Spec per bucket key; everything outdoors is wet.
import * as THREE from "three";
import { Spec, calmStone, fabric, mud, paintedMetal, pbr, plaster, wood } from "../../shared/render/material";
import { glowThrough } from "../../shared/render/sunbeam";
import { evenSides } from "../../shared/build/leafy";
import { Season, seasoned, sway } from "../../shared/render/weather";

export const paintAll = () => ({
  wall: plaster("umWall", "#e4e2dc", 2.6, 0), paint: paintedMetal("umPaint", "#e6e6e6", 0.7), pave: calmStone("umPave", ["#9fa3ab", "#aeb1b8", "#bdbfc4", "#a7aab2"], 1.2), road: mud("umRoad", 3.2, ["#5c616c", "#666b76", "#707580", "#7a7f8a"], 0),
  oak: wood("umOak", ["#7a4a2c", "#935d38", "#ab7147", "#bf8757"]), cloth: fabric("umCloth", "#f2f0ea", 0.3),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  wall: { key: "um.wall", set: T.wall, vcol: true, normal: 0.6 }, paint: { key: "um.paint", set: T.paint, vcol: true, metal: 0.05, clear: 0.6 }, pave: { key: "um.pave", set: T.pave, vcol: true, normal: 0.7 }, road: { key: "um.road", set: T.road, vcol: true, normal: 0.5, vary: "blend" }, oak: { key: "um.oak", set: T.oak, vcol: true }, cloth: { key: "um.cloth", set: T.cloth, vcol: true, side: THREE.DoubleSide, normal: 0.6 },
  steel: { key: "um.steel", vcol: true, color: "#cfd6dc", rough: 0.28, metal: 0.9, envK: 1.3 }, brass: { key: "um.brass", vcol: true, color: "#f0b93c", rough: 0.3, metal: 0.9, envK: 1.3 }, dark: { key: "um.dark", vcol: true, color: "#2a2c36", rough: 0.7 }, goods: { key: "um.goods", vcol: true, rough: 0.5, clear: 0.3 },
  glass: { key: "um.glass", vcol: true, color: "#53708c", rough: 0.1, metal: 0.1, clear: 0.9 }, pane: { key: "um.pane", color: "#cfe2ee", rough: 0.06, metal: 0, opacity: 0.16, envK: 1.5 }, glow: { key: "um.glow", vcol: true, color: "#ffd9a0", rough: 0.8, emissive: "#ffb866", emissiveI: 0.55 }, lamp: { key: "um.lamp", color: "#fff0c8", rough: 0.5, emissive: "#ffd892", emissiveI: 1.6 },
  puddle: { key: "um.puddle", color: "#6d7c90", rough: 0.05, metal: 0.25, envK: 1.6, clear: 1 }, leaves: { key: "um.leaves", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, bark: { key: "um.bark", vcol: true, rough: 0.95 }, petal: { key: "um.petal", vcol: true, rough: 0.7, side: THREE.DoubleSide },
});
const WET: Record<string, number> = { wall: 1, paint: 1, pave: 1, road: 1, oak: 1, leaves: 1, bark: 1 };
/** materials by bucket key */
export const materials = (T: Tex, S: Season) => { const X = specs(T); return (k: string) => { if (!X[k]) throw new Error(`no material spec for "${k}"`); const m = pbr(X[k]); if (k === "leaves") { glowThrough(m, 0.35, "#c4e06e"); evenSides(m); } if (WET[k]) seasoned(m, S, 0); if (k === "leaves" || k === "bark") sway(m, S, 0.034); return m as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
