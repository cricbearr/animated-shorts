// Materials of "Why Nobody Entered This House": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, fabric, paintedMetal, pbr, planks, plaster, wood } from "../../shared/render/material";

export const paintAll = () => ({
  wallIn: plaster("whWallIn", "#7fa39b", 2.4), panel: planks("whPanel", ["#5d3f2e", "#6d4a35", "#7a553c", "#66452f"], 1.5, 8), oak: wood("whOak", ["#6b4429", "#85572f", "#a06c3c", "#b98348"]),
  iron: paintedMetal("whIron", "#3b3a3c", 0.5), leather: fabric("whLeather", "#a5282a", 0.5), velvet: fabric("whVelvet", "#8d2f45", 0.2), wax: plaster("whWax", "#f6ead0", 0.5),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  wallIn: { key: "wh.wallIn", set: T.wallIn, vcol: true, normal: 0.8 }, panel: { key: "wh.panel", set: T.panel, vcol: true }, oak: { key: "wh.oak", set: T.oak, vcol: true },
  tile: { key: "wh.tile", vcol: true, rough: 0.42, clear: 0.25, vary: "tone" }, iron: { key: "wh.iron", set: T.iron, metal: 1 }, dark: { key: "wh.dark", color: "#171420", rough: 0.9 },
  leather: { key: "wh.leather", set: T.leather, vcol: true, normal: 0.35, clear: 0.3 }, cream: { key: "wh.cream", color: "#efe5cd", rough: 0.36, clear: 0.6 }, chrome: { key: "wh.chrome", color: "#d9dfe4", rough: 0.2, metal: 0.95, envK: 1.3 },
  cap: { key: "wh.cap", color: "#d9dfe4", rough: 0.2, metal: 0.95, envK: 1.3 }, // the armrest caps (chrome before treatment C)
  brass: { key: "wh.brass", color: "#d0a040", rough: 0.32, metal: 0.92, envK: 1.2 }, rubber: { key: "wh.rubber", color: "#2c2830", rough: 0.85 }, red: { key: "wh.red", color: "#c9342e", rough: 0.4, clear: 0.5 },
  glassy: { key: "wh.glassy", vcol: true, rough: 0.14, clear: 0.9, envK: 1.3 }, velvet: { key: "wh.velvet", set: T.velvet, vcol: true, side: THREE.DoubleSide, sheen: ["#e08aa0", 0.5] },
  wax: { key: "wh.wax", set: T.wax, vcol: true, emissive: "#ff9a4a", emissiveI: 0.4 }, towel: { key: "wh.towel", set: T.wax, vcol: true, normal: 0.4 }, fur: { key: "wh.fur", vcol: true, rough: 1, sheen: ["#ffffff", 0.8] }, bristle: { key: "wh.bristle", vcol: true, rough: 0.95, emissive: "#aebcf0", emissiveI: 0.16 }, web: { key: "wh.web", color: "#cfd4dc", rough: 1 },
});
export const matFor = (S: Record<string, Spec>) => (k: string) => { if (!S[k]) throw new Error(`no material spec for "${k}"`); return pbr(S[k]); };
