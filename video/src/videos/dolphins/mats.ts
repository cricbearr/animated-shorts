// Materials of "How to Find Your Way Home in Fog": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, calmStone, pbr, planks, wood } from "../../shared/render/material";

export const paintAll = () => ({ rock: calmStone("doRock", ["#6f7f8c", "#83929d", "#98a5ae", "#7a8894"], 2.6), oak: wood("doOak", ["#8a5a34", "#a67042", "#bf8854", "#cf9c68"]), deck: planks("doDeck", ["#9a6c44", "#b07f54", "#c39266", "#a77648"], 2.0, 7) });
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  rock: { key: "do.rock", set: T.rock, vcol: true, normal: 0.9 }, oak: { key: "do.oak", set: T.oak, vcol: true }, deck: { key: "do.deck", set: T.deck, vcol: true },
  paint: { key: "do.paint", vcol: true, rough: 0.42, clear: 0.5 }, matte: { key: "do.matte", vcol: true, rough: 0.9 }, cloth: { key: "do.cloth", vcol: true, rough: 0.9, side: THREE.DoubleSide },
  brass: { key: "do.brass", vcol: true, color: "#f0b93c", rough: 0.28, metal: 0.85, envK: 1.3 }, steel: { key: "do.steel", vcol: true, color: "#d5dce2", rough: 0.3, metal: 0.85, envK: 1.3 },
  glow: { key: "do.glow", vcol: true, color: "#ffd9a0", rough: 0.6, emissive: "#ffb648", emissiveI: 0.9 }, pinkglow: { key: "do.pinkglow", vcol: true, color: "#ffb3cf", rough: 0.5, emissive: "#ff6fa8", emissiveI: 0.75 }, mirror: { key: "do.mirror", vcol: true, color: "#e6f2ff", rough: 0.12, metal: 0.7, envK: 1.8, emissive: "#9fd4ff", emissiveI: 0.25 },
  sea: { key: "do.sea", vcol: true, rough: 0.2, metal: 0, envK: 0.9, clear: 0.7 }, cloud: { key: "do.cloud", vcol: true, rough: 1, emissive: "#dfeaf0", emissiveI: 0.35 }, sand: { key: "do.sand", vcol: true, rough: 1 },
});
/** materials by bucket key */
export const materials = (T: Tex) => { const X = specs(T); return (k: string) => { if (!X[k]) throw new Error(`no material spec for "${k}"`); return pbr(X[k]) as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
