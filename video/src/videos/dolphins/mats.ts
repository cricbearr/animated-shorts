// Materials of "How to Find Your Way Home in Fog": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, calmStone, pbr, planks, wood } from "../../shared/render/material";

export const paintAll = () => ({ rock: calmStone("doRock", ["#6f7f8c", "#83929d", "#98a5ae", "#7a8894"], 2.6), oak: wood("doOak", ["#8a5a34", "#a67042", "#bf8854", "#cf9c68"]), deck: planks("doDeck", ["#9a6c44", "#b07f54", "#c39266", "#a77648"], 2.0, 7) });
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  rock: { key: "do.rock", set: T.rock, vcol: true, normal: 0.9 }, oak: { key: "do.oak", set: T.oak, vcol: true }, deck: { key: "do.deck", set: T.deck, vcol: true },
  paint: { key: "do.paint", vcol: true, rough: 0.42, clear: 0.5 }, matte: { key: "do.matte", vcol: true, rough: 0.9 }, cloth: { key: "do.cloth", vcol: true, rough: 0.9, side: THREE.DoubleSide },
  brass: { key: "do.brass", vcol: true, color: "#f0b93c", rough: 0.28, metal: 0.85, envK: 1.3 }, steel: { key: "do.steel", vcol: true, color: "#d5dce2", rough: 0.3, metal: 0.85, envK: 1.3 },
  glow: { key: "do.glow", vcol: true, color: "#ffd9a0", rough: 0.6, emissive: "#ffb648", emissiveI: 2.0 }, pinkglow: { key: "do.pinkglow", vcol: true, color: "#ffb3cf", rough: 0.5, emissive: "#ff6fa8", emissiveI: 1.7 }, mirror: { key: "do.mirror", vcol: true, color: "#e6f2ff", rough: 0.12, metal: 0.7, envK: 1.8, emissive: "#9fd4ff", emissiveI: 0.25 },
  lamp: { key: "do.lamp", vcol: true, color: "#ffd08a", rough: 0.5, emissive: "#ff9d3a", emissiveI: 3.2 }, skin: { key: "do.skin", vcol: true, rough: 0.38, clear: 0.6, envK: 1.1 }, wet: { key: "do.wet", vcol: true, rough: 0.1, clear: 1, envK: 1.2, emissive: "#8a6a2a", emissiveI: 0.35 }, cloud: { key: "do.cloud", vcol: true, rough: 1, emissive: "#ffe2c8", emissiveI: 0.08 }, sand: { key: "do.sand", vcol: true, rough: 1 },
});
/** materials by bucket key */
export const materials = (T: Tex) => { const X = specs(T); return (k: string) => { if (!X[k]) throw new Error(`no material spec for "${k}"`); return pbr(X[k]) as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
