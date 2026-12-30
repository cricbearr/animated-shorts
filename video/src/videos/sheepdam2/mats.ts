// Materials of "Why He Let Sheep Ruin His Dam": painted sets from the shared renderer, one Spec per bucket key; the outdoor ones get wet in the rain.
import * as THREE from "three";
import { Spec, bark, mud, paintedMetal, pbr, planks, plaster, roofTiles, wood } from "../../shared/render/material";
import { glowThrough } from "../../shared/render/sunbeam";
import { evenSides } from "../../shared/build/leafy";
import { Season, seasoned, sway } from "../../shared/render/weather";
import { drumSteel, fieldStone, hoofed, oldIron, soil } from "./paint";
import { waterMat } from "./waves";

export const paintAll = () => ({
  stone: fieldStone("sdStone"), soil: soil("sdSoil"), hoofed: hoofed("sdHoofed"), drum: drumSteel("sdDrum"), old: oldIron("sdOld"), earth: mud("sdEarth", 2.4, ["#8f6a48", "#9d7654", "#ab845f", "#b8926c"], 0), turf: mud("sdTurf", 3.0, ["#948b78", "#a39a86", "#b1a893", "#beb5a1"]),
  oak: wood("sdOak", ["#7a4c2c", "#91603b", "#aa754a", "#bd8757"]), planks: planks("sdPlanks", ["#8a5d3c", "#9c6c48", "#ae7b54", "#bd8a62"], 1.4, 7), iron: paintedMetal("sdIron", "#565a66", 0.5), wall: plaster("sdWall", "#e4d2b0", 2.4, 0), tiles: roofTiles("sdTiles", 2.2),
});
export type Tex = ReturnType<typeof paintAll>;
export const specs = (T: Tex): Record<string, Spec> => ({
  /* boulders */ stone: { key: "sd.stone", set: T.stone, vcol: true, normal: 1.35, vary: "tone" }, earth: { key: "sd.earth", set: T.earth, vcol: true, normal: 0.8, vary: "blend" },
  /* the farmer's dam: its rammed face and its trodden top */ soil: { key: "sd.soil", set: T.soil, vcol: true, normal: 1.25, vary: "blend", varyK: 1.6 }, tread: { key: "sd.tread", set: T.hoofed, vcol: true, normal: 1.4, vary: "tone", varyK: 1.8 },
  /* the engineer's dam: raw soil where it was thrown, a polished skin where he rolled it (heapSkin below) */ skin: { key: "sd.skin", set: T.soil, vcol: true, normal: 1, clear: 0.75, envK: 1.1, vary: "off" },
  /* lumps in the cut ground */ clod: { key: "sd.clod", set: T.soil, meters: 0.75, vcol: true, normal: 1.5, vary: "off" }, crumb: { key: "sd.crumb", set: T.soil, meters: 0.6, vcol: true, normal: 1.2, vary: "off" },
  oak: { key: "sd.oak", set: T.oak, vcol: true }, planks: { key: "sd.planks", set: T.planks, vcol: true }, iron: { key: "sd.iron", set: T.iron, vcol: true, metal: 0.8 }, old: { key: "sd.old", set: T.old, vcol: true, normal: 1.1, envK: 1.25, vary: "off" }, drum: { key: "sd.drum", set: T.drum, vcol: true, normal: 0.7, envK: 1.25, vary: "off" }, steel: { key: "sd.steel", vcol: true, color: "#c3ccd6", rough: 0.28, metal: 0.85, envK: 1.3 }, brass: { key: "sd.brass", vcol: true, color: "#e2ad3f", rough: 0.35, metal: 0.85, envK: 1.2 }, hoof: { key: "sd.hoof", vcol: true, color: "#5a3626", rough: 0.6, clear: 0.2 },
  wall: { key: "sd.wall", set: T.wall, vcol: true, normal: 0.7 }, dark: { key: "sd.dark", color: "#241a17", rough: 1, vcol: true }, tiles: { key: "sd.tiles", set: T.tiles, vcol: true }, goods: { key: "sd.goods", vcol: true, rough: 0.6 }, enamel: { key: "sd.enamel", vcol: true, color: "#f3ede0", rough: 0.25, clear: 0.8 }, foam: { key: "sd.foam", vcol: true, color: "#fbfbf6", rough: 0.8 },
  drop: { key: "sd.drop", color: "#d9edf5", rough: 0.08, clear: 1, vcol: true, envK: 1.5 },
  leaves: { key: "sd.leaves", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, bark: { key: "sd.bark", vcol: true, rough: 0.95 }, grass: { key: "sd.grass", vcol: true, rough: 1, envK: 0.8, side: THREE.DoubleSide }, petal: { key: "sd.petal", vcol: true, rough: 0.7, side: THREE.DoubleSide }, field: { key: "sd.field", set: T.turf, vcol: true, meters: 9, normal: 0.3, vary: "blend" }, village: { key: "sd.village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 },
});
const OUT = ["stone", "earth", "soil", "tread", "clod", "oak", "planks", "leaves", "bark", "field", "village", "crumb", "old"];
const patch = <T extends THREE.Material>(m: T, tag: string, fn: (sh: { vertexShader: string; fragmentShader: string }) => void): T => { if (m.userData[tag]) return m; m.userData[tag] = true; const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (sh, r) => { prev?.call(m, sh, r); fn(sh); }; m.customProgramCacheKey = () => key() + "|" + tag; return m; };
const swap = (s: string, a: string, b: string) => { if (!s.includes(a)) throw new Error("sheepdam material: nothing to replace: " + a.slice(0, 60)); return s.replace(a, b); };
/** `raw` (0..1 per point): 1 = thrown soil, rough and matt; 0 = rolled: the same soil pressed smooth, with a gloss on it */
const heapSkin = (m: THREE.Material) => patch(m, "heap", (sh) => {
  sh.vertexShader = swap(swap(sh.vertexShader, "#include <common>", "#include <common>\nattribute float raw; varying float vRaw;"), "#include <begin_vertex>", "#include <begin_vertex>\nvRaw = raw;");
  sh.fragmentShader = swap(sh.fragmentShader, "#include <common>", "#include <common>\nvarying float vRaw;");
  sh.fragmentShader = swap(sh.fragmentShader, "#include <map_fragment>", "vec3 hsM = texture2D(map, vMapUv).rgb; diffuseColor.rgb *= mix(vec3(0.42, 0.292, 0.178), hsM, mix(0.42, 1.0, vRaw));");
  sh.fragmentShader = swap(sh.fragmentShader, "#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(0.46, roughnessFactor, smoothstep(0.0, 0.5, vRaw));");
  sh.fragmentShader = swap(sh.fragmentShader, "#include <normal_fragment_maps>", swap(THREE.ShaderChunk.normal_fragment_maps, "mapN.xy *= normalScale;", "mapN.xy *= normalScale * mix(0.16, 1.35, vRaw);"));
  sh.fragmentShader = swap(sh.fragmentShader, "#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat *= 1.0 - smoothstep(0.0, 0.45, vRaw);"); });
/** steep ground: the flat texture would be drawn out into long streaks there, so it is laid on from the side, with bands of rock and tufts in it */
const cliffs = (m: THREE.Material) => patch(m, "cliffs", (sh) => {
  sh.vertexShader = swap(swap(sh.vertexShader, "#include <common>", "#include <common>\nvarying vec3 vClN;"), "#include <begin_vertex>", "#include <begin_vertex>\nvClN = normalize(mat3(modelMatrix) * normal);");
  sh.fragmentShader = swap(sh.fragmentShader, "varying vec3 vAtW;", "varying vec3 vAtW; varying vec3 vClN;");
  sh.fragmentShader = swap(sh.fragmentShader, "diffuseColor *= atT;", `vec3 clA = abs(normalize(vClN)); float clK = smoothstep(0.86, 0.6, clA.y), clX = clA.x / (clA.x + clA.z + 1e-4);
vec4 clT = mix(texture2D(map, vec2(vAtW.x, vAtW.y) * 0.16), texture2D(map, vec2(vAtW.z, vAtW.y) * 0.16), smoothstep(0.35, 0.65, clX)); diffuseColor *= mix(atT, clT, clK);
float clN = atF(vec2(vAtW.x + vAtW.z, vAtW.y * 1.3) * 0.9), clM = atF(vec2(vAtW.x - vAtW.z, vAtW.y * 2.6) * 0.55 + 9.0), clG = dot(diffuseColor.rgb, vec3(0.33)), clS = atF(vAtW.xz * 2.3 + vAtW.y * 1.7);
diffuseColor.rgb *= mix(1.0, 0.72 + 0.56 * clN, clK); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.12, 1.0, 0.86) * clG * (0.85 + 0.6 * clN), clK * smoothstep(0.52, 0.66, clM)); diffuseColor.rgb *= 0.9 + 0.2 * clS;`); });
/** materials by bucket key */
export const materials = (T: Tex, S: Season) => { const X = specs(T); return (k: string) => { if (k === "water" || k === "flow" || k === "stream") return waterMat(k, S); if (!X[k]) throw new Error(`no material spec for "${k}"`); const m = pbr(X[k]); if (k === "leaves") { glowThrough(m, 0.45, "#c4e06e"); evenSides(m); } if (k === "grass") { glowThrough(m, 0.5, "#cbe878"); evenSides(m); } if (k === "petal") evenSides(m); if (k === "skin") heapSkin(m); if (k === "field") cliffs(m); if (OUT.includes(k)) seasoned(m, S, 0); if (k === "leaves" || k === "bark") sway(m, S, 0.028); if (k === "grass" || k === "petal") sway(m, S, k === "grass" ? 0.2 : 0.05); return m as THREE.MeshPhysicalMaterial; }; };
export type M = ReturnType<typeof materials>;
