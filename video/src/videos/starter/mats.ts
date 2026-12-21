// STARTER materials: paint the texture sets once (shared/render/material.ts painters), then one Spec per bucket key.
// The keys the shared builders use by default: plasterIn, plasterOut, quoin (roomShell); oak, sill, glass (windowIn);
// oak, gate, iron (doorIn); ground (ground); hills, plasterOut, tiles, clump (farLayer).
import * as THREE from "three";
import { pbr, Spec, stone, plaster, wood, planks, paintedMetal, mud, roofTiles, leaves, fabric } from "../../shared/render/material";

export const paintAll = () => ({
  plasterIn: plaster("stPlasterIn", "#e8dcc6"), plasterOut: plaster("stPlasterOut", "#e9d6b4", 3),
  quoin: stone("stQuoin", ["#9c9282", "#b0a591", "#c2b7a2", "#a3998a"], 1.0), sill: stone("stSill", ["#a69c88", "#b9ae98", "#c8bda6", "#aea38e"], 0.9),
  oak: wood("stOak"), beam: wood("stBeam", ["#4e3523", "#5f412b", "#755237", "#86603f"], 1.4), table: wood("stTable", ["#7a5232", "#966640", "#b07c50", "#c79463"], 1.2, 0.5),
  floor: planks("stFloor"), gate: planks("stGate", ["#6f6a5e", "#857d6c", "#9a9078", "#7c7462"], 1.6, 6),
  iron: paintedMetal("stIron", "#3b3a3c", 0.5), mud: mud(), tiles: roofTiles(), leaves: leaves(), cloth: fabric("stCloth", "#c84f3c", 0.3),
});
export type Tex = ReturnType<typeof paintAll>;

export const specs = (T: Tex): Record<string, Spec> => ({
  plasterIn: { key: "plasterIn", set: T.plasterIn, normal: 0.9 },
  plasterOut: { key: "plasterOut", set: T.plasterOut, normal: 1.0 },
  quoin: { key: "quoin", set: T.quoin, vcol: true, normal: 1.3, vary: "blend" },
  sill: { key: "sill", set: T.sill, vcol: true, vary: "blend" },
  oak: { key: "oak", set: T.oak, vcol: true },
  beam: { key: "beam", set: T.beam, vcol: true, normal: 1.4 },
  table: { key: "table", set: T.table, clear: 0.1 },
  floor: { key: "floor", set: T.floor, vcol: true },
  gate: { key: "gate", set: T.gate, vcol: true, normal: 1.4 },
  iron: { key: "iron", set: T.iron, metal: 1 },
  glass: { key: "glass", color: "#dfeff2", rough: 0.04, metal: 0, opacity: 0.16, envK: 1.6 },
  ground: { key: "ground", set: T.mud, vcol: true, normal: 1.2, vary: "blend" },
  tiles: { key: "tiles", set: T.tiles, normal: 1.3, varyK: 1.3 },
  clump: { key: "clump", set: T.leaves, normal: 1.0, vary: "blend" },
  hills: { key: "hills", color: "#ffffff", vcol: true, rough: 1, metal: 0 },
  cloth: { key: "cloth", set: T.cloth, sheen: ["#ffd8c8", 0.6], side: THREE.DoubleSide },
  // the hero prop: strong silhouette and a colour that contrasts with the wall, real material (RETENTION.md 4f/4h)
  hero: { key: "hero", color: "#2f6fb0", rough: 0.35, metal: 0, clear: 0.6 },
});
const cache = new Map<string, THREE.Material>();
export const matFor = (S: Record<string, Spec>) => (k: string) => {
  let m = cache.get(k);
  if (!m) { if (!S[k]) throw new Error(`no material spec for bucket "${k}" (add it to specs() in mats.ts)`); m = pbr(S[k]); cache.set(k, m); }
  return m;
};
