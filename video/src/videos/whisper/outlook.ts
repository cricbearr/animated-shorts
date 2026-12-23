// The outside in treatment C: the same painted surfaces and light terms as the room (look.ts). Cool weathered boards and slate, warm raw wood and brass, grass that stays calm.
import * as THREE from "three";
import type { Spec } from "../../shared/render/material";
import { clamp01, fbm, hex, lerp3, smooth, vnoise } from "../../shared/render/noise";
import { Shade, board, hook, mul, paint } from "./look";
import { matFor } from "./mats";

export const outMaterials = () => {
  const T = {
    siding: board(["#5d686b", "#76858a", "#8f9c9d", "#a5ada6"], 1, 1.7, 131, 5), trim: board(["#8d8068", "#b3a487", "#cdbf9f", "#ddd1b4"], 1, 1.4, 137, 6), door: board(["#4a2a1c", "#6d4029", "#8d5636", "#a56a45"], 1, 1.3, 141, 7), raw: board(["#8a6338", "#ab8049", "#c59a60", "#d8b27a"], 1, 1.2, 149, 9),
    // short grass: broad patches of two greens and a little straw; small upright marks that are gone from two metres away
    turf: paint(1024, 2.6, 0.7, (u, v) => { const big = fbm(u, v, 2, 2, 161, 3), dry = smooth(0.52, 0.74, fbm(u, v, 2, 3, 163, 3)), bl = vnoise(u, v, 90, 34, 165), c = lerp3(lerp3(hex("#4c6f3c"), hex("#78964e"), clamp01(0.5 + 1.7 * (big - 0.5))), hex("#a89f60"), 0.36 * dry); return { h: 0.5 + 0.16 * bl, c: mul(c, 0.86 + 0.22 * bl), r: 0.92 }; }),
    stone: paint(512, 1.1, 0.9, (u, v) => { const a = fbm(u, v, 3, 3, 171, 4), chip = smooth(0.58, 0.74, fbm(u, v, 7, 7, 173, 2)); return { h: 0.5 + 0.22 * a - 0.12 * chip, c: mul(lerp3(hex("#8f8b86"), hex("#b9b2a5"), clamp01(0.5 + 1.1 * (a - 0.5))), 1 - 0.07 * chip), r: 0.84 }; }),
    bark: paint(512, 0.7, 1.4, (u, v) => { const r = Math.abs(Math.sin((u * 9 + 0.7 * fbm(u, v, 3, 2, 181, 3)) * Math.PI)); return { h: 0.35 + 0.4 * r, c: mul(hex("#6d5a50"), 0.7 + 0.42 * r), r: 0.95 }; }),
    enamel: paint(256, 0.9, 0.2, (u, v) => { const o = fbm(u, v, 2, 2, 81, 2); return { h: 0.5, c: mul([1, 1, 1], 0.94 + 0.09 * o), r: 0.44 + 0.16 * o }; }),
  };
  const S: Record<string, Spec> = {}, SH: Record<string, Shade> = {}, add = (k: string, s: Omit<Spec, "key">, sh: Shade = {}) => { S[k] = { ...s, key: `wh.o.${k}` }; SH[k] = sh; };
  add("siding", { set: T.siding, vcol: true, normal: 0.8, metal: 0, varyK: 2.2 }, { sat: 0.9 }); add("trim", { set: T.trim, vcol: true, normal: 0.7, metal: 0, varyK: 2 }, { sat: 0.88 }); add("door", { set: T.door, vcol: true, normal: 0.8, metal: 0, clear: 0.12, varyK: 2 }); add("raw", { set: T.raw, vcol: true, normal: 0.8, metal: 0, varyK: 2 });
  add("slate", { vcol: true, color: "#6a6478", rough: 0.7, metal: 0 }, { edge: 0.2 }); add("turf", { set: T.turf, vcol: true, normal: 0.7, metal: 0, vary: "blend" }, { sat: 0.86 }); add("stone", { set: T.stone, vcol: true, normal: 0.9, metal: 0 }, { edge: 0.2 }); add("bark", { set: T.bark, vcol: true, normal: 1, metal: 0 }, { edge: 0.35 });
  add("blade", { vcol: true, rough: 1, metal: 0, side: THREE.DoubleSide }); add("leaf", { vcol: true, rough: 0.62, metal: 0, side: THREE.DoubleSide }); add("stem", { vcol: true, color: "#8a7350", rough: 0.9, metal: 0 }, { edge: 0.35 });
  add("ironO", { color: "#4a4950", rough: 0.55, metal: 0.6 }, { edge: 0.25 }); add("brassO", { color: "#c8963f", rough: 0.38, metal: 0.85 }, { edge: 0.28 }); add("creamO", { set: T.enamel, color: "#efe3c6", metal: 0, clear: 0.35 }, { edge: 0.34 }); add("redO", { color: "#b3312c", rough: 0.42, metal: 0, clear: 0.35 }, { edge: 0.3 });
  add("darkO", { color: "#0d0c13", rough: 1 }); add("inner", { vcol: true, color: "#2a2834", rough: 1, metal: 0 });
  const mt = matFor(S); for (const [k, s] of Object.entries(SH)) if (k !== "darkO" && k !== "inner") hook(mt(k), s); // (no haze inside the house: the dark behind the hole stays dark)
  return mt;
};
/** old window glass from outside: nearly black, a pale slanted sheen of sky, dust in the corners */
export const paneOut = (w: number, h: number) => { const cv = document.createElement("canvas"); cv.width = 310; cv.height = 250; const c = cv.getContext("2d")!; c.fillStyle = "rgba(14,18,34,0.34)"; c.fillRect(0, 0, 310, 250); for (const [x, b, a] of [[70, 74, 0.05], [176, 26, 0.04]] as const) for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(216,230,255,${a})`; c.beginPath(); c.moveTo(x + 84 + i * 6, 0); c.lineTo(x + 84 + b - i * 3, 0); c.lineTo(x - 50 + b - i * 3, 250); c.lineTo(x - 50 + i * 6, 250); c.fill(); } const g = c.createRadialGradient(155, 120, 80, 155, 125, 210); g.addColorStop(0, "rgba(150,160,180,0)"); g.addColorStop(1, "rgba(150,160,176,0.26)"); c.fillStyle = g; c.fillRect(0, 0, 310, 250);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.renderOrder = 4; return m; };
