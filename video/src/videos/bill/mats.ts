// Materials of "Eight World Leaders, One Dinner Bill": painted sets from the shared renderer, one Spec per bucket key.
import * as THREE from "three";
import { Spec, calmStone, fabric, pbr, planks, plaster, wood } from "../../shared/render/material";

export const paintAll = () => ({
  wall: plaster("blWall", "#a9c6be", 2.6, 0), white: plaster("blWhite", "#efe6d4", 1.4, 0), floor: planks("blFloor", ["#8a5a38", "#9c6a44", "#ae7a50", "#b9875a"], 2.0, 7), oak: wood("blOak", ["#6a3f26", "#83512f", "#9b653d", "#ae784b"]),
  cloth: fabric("blCloth", "#f6efe2", 0.3), velvet: fabric("blVelvet", "#ffffff", 0.2), stone: calmStone("blStone", ["#b8b2a8", "#c6c0b6", "#d2ccc2", "#beb8ae"], 1.2),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  plasterIn: { key: "bl.wall", set: T.wall, vcol: true, normal: 0.5 }, plasterOut: { key: "bl.out", set: T.white, vcol: true, color: "#e8b98c", normal: 0.5 }, quoin: { key: "bl.quoin", set: T.stone, vcol: true }, sill: { key: "bl.sill", set: T.stone, vcol: true, normal: 0.5 },
  white: { key: "bl.white", set: T.white, vcol: true, normal: 0.35 }, floor: { key: "bl.floor", set: T.floor, vcol: true, normal: 0.6 }, oak: { key: "bl.oak", set: T.oak, vcol: true, normal: 0.7 }, cloth: { key: "bl.cloth", set: T.cloth, vcol: true, side: THREE.DoubleSide, normal: 0.5 },
  velvet: { key: "bl.velvet", set: T.velvet, vcol: true, side: THREE.DoubleSide, normal: 0.6, sheen: ["#ffd9c8", 0.6] }, rug: { key: "bl.rug", set: T.velvet, vcol: true, normal: 0.8 },
  gold: { key: "bl.gold", vcol: true, color: "#e9b23e", rough: 0.32, metal: 0.85, envK: 1.3 }, plate: { key: "bl.plate", vcol: true, color: "#ffffff", rough: 0.22, clear: 0.6 }, paint: { key: "bl.paint", vcol: true, rough: 0.55 }, shell: { key: "bl.shell", vcol: true, rough: 0.34, clear: 0.7 },
  soup: { key: "bl.soup", color: "#e27a34", rough: 0.18, clear: 0.8 }, glass: { key: "bl.pane", color: "#cfe2ee", rough: 0.06, metal: 0, opacity: 0.16, envK: 1.5 }, crystal: { key: "bl.crystal", color: "#e6f2f6", rough: 0.05, metal: 0, opacity: 0.34, envK: 1.7 },
  wax: { key: "bl.wax", color: "#fff4dc", rough: 0.6 }, bulb: { key: "bl.bulb", color: "#fff0c8", rough: 0.5, emissive: "#ffd892", emissiveI: 1.5 }, green: { key: "bl.green", vcol: true, rough: 0.95 },
});
export const materials = (T: Tex) => { const X = specs(T); return (k: string) => { if (!X[k]) throw new Error(`no material spec for "${k}"`); return pbr(X[k]); }; };
export type M = ReturnType<typeof materials>;
