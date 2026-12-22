// EGGDROP materials: painted texture sets (shared/render/material.ts) and one Spec per bucket key. The tower is dusty blue so that
// skin, ginger and blond hair, the red and the purple parachutes and white eggs all stand out against it.
import * as THREE from "three";
import { pbr, Spec, calmStone, plaster, wood, planks, paintedMetal, mud, roofTiles, leaves, fabric } from "../../shared/render/material";

export const paintAll = () => ({
  wall: plaster("egWall", "#86a9b6", 2.6), stone: calmStone("egStone", ["#b9ab8e", "#c8bb9e", "#d6cab0", "#bfb296"], 1.3), pave: calmStone("egPave", ["#a39a88", "#b3a994", "#bfb5a0", "#a79d8a"], 1.1),
  oak: wood("egOak"), beam: wood("egBeam", ["#4e3523", "#5f412b", "#755237", "#86603f"], 1.4), floor: planks("egFloor", ["#7d5a3c", "#94703f", "#a88450", "#8a6440"], 1.6, 6),
  iron: paintedMetal("egIron", "#3b3a3c", 0.5), earth: mud("egEarth", 3.4, ["#9a8a6c", "#a79677", "#b3a283", "#bdad8e"]), tiles: roofTiles("egTiles"), leaves: leaves("egLeaves"), cloth: fabric("egCloth", "#f4f1ea", 0.22),
});
export type Tex = ReturnType<typeof paintAll>;

export const specs = (T: Tex): Record<string, Spec> => ({
  wall: { key: "egg.wall", set: T.wall, normal: 0.9, vcol: true }, stone: { key: "egg.stone", set: T.stone, vcol: true, normal: 1.1, vary: "blend" }, pave: { key: "egg.pave", set: T.pave, vcol: true, normal: 0.9, vary: "blend" },
  oak: { key: "egg.oak", set: T.oak, vcol: true }, beam: { key: "egg.beam", set: T.beam, vcol: true, normal: 1.3 }, floor: { key: "egg.floor", set: T.floor, vcol: true }, iron: { key: "egg.iron", set: T.iron, metal: 1 },
  ground: { key: "egg.ground", set: T.earth, vcol: true, normal: 0.8, vary: "blend" }, tiles: { key: "egg.tiles", set: T.tiles, vcol: true, normal: 1.3, varyK: 1.3 }, hills: { key: "egg.hills", color: "#ffffff", vcol: true, rough: 1, metal: 0 },
  plants: { key: "egg.plants", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" }, village: { key: "egg.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 },
  cloth: { key: "egg.cloth", set: T.cloth, vcol: true, side: THREE.DoubleSide, sheen: ["#ffffff", 0.7] },
  dark: { key: "egg.dark", color: "#3a2a22", rough: 0.9 }, glass: { key: "egg.glass", color: "#31465a", rough: 0.12, metal: 0, envK: 1.3 }, enamel: { key: "egg.enamel", color: "#f3ead2", rough: 0.42, clear: 0.3 },
  brass: { key: "egg.brass", color: "#c9a046", rough: 0.35, metal: 0.9 }, ink: { key: "egg.ink", color: "#2b2433", rough: 0.6 }, water: { key: "egg.water", color: "#4d9fc4", rough: 0.08, metal: 0, envK: 1.1, clear: 0.5 }, drop: { key: "egg.drop", color: "#bfe4f2", rough: 0.1, metal: 0, envK: 1.2 },
  bread: { key: "egg.bread", color: "#ffffff", vcol: true, rough: 0.72, metal: 0, vary: "tone", varyK: 1.6 }, shell: { key: "egg.shell", color: "#f7ecd6", rough: 0.45, clear: 0.2, side: THREE.DoubleSide, vcol: true }, crack: { key: "egg.crack", color: "#5a4030", rough: 0.9 },
  yolk: { key: "egg.yolk", color: "#f6b21c", rough: 0.18, clear: 0.9 }, white: { key: "egg.white", color: "#fbf5e6", rough: 0.16, clear: 0.9 }, paper: { key: "egg.paper", color: "#f8f4e8", rough: 0.85, side: THREE.DoubleSide }, feather: { key: "egg.feather", color: "#ffffff", rough: 0.9, side: THREE.DoubleSide },
  string: { key: "egg.string", color: "#4a3a34", rough: 0.9 }, paint: { key: "egg.paint", color: "#f4eee0", rough: 0.8 }, flowers: { key: "egg.flowers", color: "#ffffff", vcol: true, rough: 0.8 },
});
export const matFor = (S: Record<string, Spec>) => (k: string) => { if (!S[k]) throw new Error(`no material spec for bucket "${k}" (add it to specs() in mats.ts)`); return pbr(S[k]); };

/** a painted sign face: lit from its own texture, so the words read in any light */
export const signMat = (lines: string[], w: number, h: number, bg: string, fg: string) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = h * 0.03; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  const row = (h * 0.84) / lines.length; lines.forEach((t, i) => { let px = row * 0.92; const font = () => { g.font = `900 ${Math.round(px)}px Montserrat, Arial Black, sans-serif`; }; font(); const m = g.measureText(t).width; if (m > w * 0.86) { px *= (w * 0.86) / m; font(); } g.fillText(t, w / 2, h * 0.08 + row * (i + 0.53)); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(0.42, 0.42, 0.42), roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
};
