// Light presets per place. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()): az = degrees from the
// shot camera's forward axis (0 = straight ahead = backlight, +90 = screen right, 180 = behind the camera), el =
// elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
//   sea:   shallow tropical reef ~3 m down. Light from the surface (high), slightly cool lit faces, blue-teal shade,
//          dense water fog in the horizon colour (things melt into blue by ~25 m), a water column instead of a sky.
//   lab:   bright interior, warm-neutral key from a high window, soft lilac shade, no fog.
//   space: the sun alone: warm key, near-black shade, star field.
type C3 = [number, number, number];
export type LightName = "sea" | "lab" | "space";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  fog: string; fogNear: number; fogFar: number;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};
export const LIGHTS: Record<LightName, LightPreset> = {
  sea: {
    az: 110, el: 66,
    lit: [1.3, 1.46, 1.5], shade: [0.2, 0.33, 0.46], lift: [0.03, 0.08, 0.13], lambert: 0.35, sideK: 0.84, term: 0.22,
    charTint: [0.9, 0.98, 1.0], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.86, 0.94, 1.0],
    blob: [0.55, 0.66, 0.72], actorShadow: false,
    fog: "#2f8fbd", fogNear: 3, fogFar: 32,
    sunCol: "#e8fbff", sunI: 2.6, sky: "#cfefff", ground: "#5a7f90", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.012,
  },
  lab: {
    az: 125, el: 55,
    lit: [1.52, 1.47, 1.36], shade: [0.42, 0.41, 0.5], lift: [0.05, 0.05, 0.09], lambert: 0.35, sideK: 0.86, term: 0.2,
    charTint: [1.0, 0.97, 0.95], charShade: 0.88, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.93, 0.92, 0.97],
    blob: [0.62, 0.6, 0.64], actorShadow: false,
    fog: "#e9e4dc", fogNear: 200, fogFar: 600,
    sunCol: "#fff3e0", sunI: 2.6, sky: "#f0ecff", ground: "#b8a890", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  space: {
    az: 0, el: 10,
    lit: [1.7, 1.35, 0.95], shade: [0.04, 0.04, 0.09], lift: [0.01, 0.01, 0.03], lambert: 0.5, sideK: 0.9, term: 0.15,
    charTint: [1.0, 0.85, 0.7], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.7, 0.7, 0.85],
    blob: [0.4, 0.4, 0.5], actorShadow: false,
    fog: "#05060f", fogNear: 900, fogFar: 1400,
    sunCol: "#ffcf9e", sunI: 4.0, sky: "#20202a", ground: "#101018", hemiI: 0.2,
    bias: -0.0004, normalBias: 0.02,
  },
};

/** world-only look per light: background stops by elevation in degrees (c[i] at e[i], smoothstep between) */
export type WorldLook = { sky: { c: string[]; e: number[] }; bounce: C3; sat: number };
export const LOOK: Record<LightName, WorldLook> = {
  // the water column: horizon = fog colour, brighter and greener toward the surface glow overhead
  sea: { sky: { c: ["#2f8fbd", "#38a0c8", "#4fb7d4", "#76d0de", "#a7e6ea"], e: [0, 8, 22, 45, 80] }, bounce: [0.0, 0.02, 0.03], sat: 1.06 },
  lab: { sky: { c: ["#e9e4dc", "#e9e4dc", "#e9e4dc", "#e9e4dc", "#e9e4dc"], e: [0, 10, 20, 40, 80] }, bounce: [0.02, 0.015, 0.0], sat: 1.04 },
  space: { sky: { c: ["#04050c", "#05060f", "#060818", "#070a1c", "#080b20"], e: [0, 10, 25, 50, 80] }, bounce: [0, 0, 0], sat: 1.05 },
};
