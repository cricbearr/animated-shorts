// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  charGain?: number; charTintK?: number;                                             // card brightness / tint share (default 1.03 / .55)
  flat?: C3;                                                                         // unlit cards and signs are multiplied by this
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export type LightName = "day" | "golden" | "night" | "cold" | "lamp" | "evening";
export const LIGHTS: Record<LightName, LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.3, 1.25, 1.14], shade: [0.72, 0.7, 0.72], lift: [0.03, 0.03, 0.035], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 60, fogFar: 1500, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7,
    lit: [1.5, 0.68, 0.24], shade: [0.15, 0.15, 0.3], lift: [0.04, 0.06, 0.17], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 700, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  // coinedge draft 2: a real night (the owner: draft 1 "doesn't feel like night"): deep blue, moonlit, lit windows and
  // lanterns as the only warm colour; the faces stay readable
  // eyecows draft 2: a bright, clear moonlit night (draft 1's night measured 65-87 brightness and failed look_check):
  // silver-blue key, lifted shade, faces and the painted eyes readable
  // wetphone draft 3: a kitchen at midnight: darker blue room (the owner: draft 1 "doesn't seem like midnight"), the warm
  // pendant lamp the only warm light; faces stay readable
  night: {
    az: 55, el: 40,
    lit: [0.46, 0.56, 0.98], shade: [0.2, 0.26, 0.52], lift: [0.02, 0.03, 0.08], lambert: 0.35, sideK: 0.86, term: 0.18,
    charTint: [0.74, 0.84, 1.14], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.84, 0.9, 1.05],
    charGain: 0.78, charTintK: 1, flat: [0.5, 0.58, 0.86],
    blob: [0.62, 0.64, 0.78], actorShadow: true,
    top: "#1f3470", hor: "#5577bc", skyCurve: [0.0, 0.5, 0.7], fog: "#4a68aa", fogNear: 60, fogFar: 1200, sunDisc: "#000000",
    sunCol: "#dfe8ff", sunI: 1.6, sky: "#8aa4e0", ground: "#4a4a7a", hemiI: 0.45,
    bias: -0.0004, normalBias: 0.02,
  },
  // acwinter: a cold, rainy (bright overcast) morning: soft cool key, light grey shade, pale sky (RETENTION.md 4f: bright,
  // no blue wash; the grade adds no tint)
  cold: {
    az: 55, el: 34,
    lit: [1.46, 1.48, 1.52], shade: [0.4, 0.42, 0.46], lift: [0.11, 0.115, 0.125], lambert: 0.32, sideK: 0.86, term: 0.22,
    charTint: [1.0, 0.98, 0.98], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.94, 0.94, 0.98],
    blob: [0.66, 0.66, 0.7], actorShadow: true,
    top: "#9fb2c8", hor: "#e6ebf0", skyCurve: [0.0, 0.5, 0.6], fog: "#d8e0e8", fogNear: 30, fogFar: 260, sunDisc: "#000000",
    sunCol: "#f4f6fa", sunI: 2.1, sky: "#e8eef6", ground: "#9a9a98", hemiI: 0.75,
    bias: -0.0003, normalBias: 0.015,
  },
  // snowcave draft 2 (the owner: start in the evening): a stormy dusk: a low warm sun from the side through the snow,
  // lilac-blue shade, a peach-to-violet sky; still bright enough for look_check
  evening: {
    az: 62, el: 14,
    lit: [1.46, 1.12, 0.86], shade: [0.5, 0.5, 0.76], lift: [0.05, 0.05, 0.09], lambert: 0.32, sideK: 0.86, term: 0.16,
    charTint: [1.0, 0.9, 0.84], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.86, 0.84, 0.98],
    charGain: 1.0, charTintK: 0.6,
    blob: [0.6, 0.58, 0.74], actorShadow: true,
    top: "#5a5aa0", hor: "#f2b896", skyCurve: [0.0, 0.5, 0.7], fog: "#d8b8c4", fogNear: 20, fogFar: 300, sunDisc: "#000000",
    sunCol: "#ffc89a", sunI: 3.0, sky: "#d8c4dc", ground: "#9a88a8", hemiI: 0.6,
    bias: -0.0004, normalBias: 0.02,
  },
  // snowcave: a lamp-lit interior (the tent, the snow cave): bright warm key from the lamp, soft cool shade from the snow
  lamp: {
    az: 60, el: 38,
    lit: [1.42, 1.3, 1.12], shade: [0.62, 0.62, 0.7], lift: [0.06, 0.06, 0.075], lambert: 0.32, sideK: 0.86, term: 0.22,
    charTint: [1.0, 0.95, 0.9], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.94, 0.92, 0.96],
    blob: [0.66, 0.64, 0.68], actorShadow: true,
    top: "#9fb2c8", hor: "#e6ebf0", skyCurve: [0.0, 0.5, 0.6], fog: "#e8e4dc", fogNear: 40, fogFar: 300, sunDisc: "#000000",
    sunCol: "#ffe6c0", sunI: 2.2, sky: "#f4ecdf", ground: "#a89a88", hemiI: 0.7,
    bias: -0.0003, normalBias: 0.012,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<LightName, WorldLook> = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    sky: { c: ["#6a8ed0", "#5577bc", "#3f60a4", "#2c4888", "#1f3470"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#1a2550", crest: "#8aa0d0", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#8a96c8", mid: "#5a6698", shade: "#3a4478" },
    bounce: [0, 0, 0],
    sat: 0.8,
  },
  cold: {
    // overcast: pale grey-blue all the way up (bright, so the rainy scenes pass look_check)
    sky: { c: ["#e8ecf0", "#dde3ea", "#cfd8e2", "#c2cdda", "#b4c2d2"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#f4f6f8", mid: "#dfe4ea", shade: "#c4ccd8" },
    bounce: [0.02, 0.02, 0.02],
    sat: 0.98,
  },
  evening: {
    sky: { c: ["#f6c0a0", "#e8a8a6", "#c896b0", "#9a86b8", "#6a6aa8"], e: [0, 4, 10, 20, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#ffd6c0", mid: "#d8b0c4", shade: "#a894bc" },
    bounce: [0.03, 0.015, 0.0],
    sat: 1.06,
  },
  lamp: {
    sky: { c: ["#e8ecf0", "#dde3ea", "#cfd8e2", "#c2cdda", "#b4c2d2"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#f4f6f8", mid: "#dfe4ea", shade: "#c4ccd8" },
    bounce: [0.03, 0.025, 0.02],
    sat: 1.02,
  },

};
