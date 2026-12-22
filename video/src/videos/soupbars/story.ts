// SOUPBARS: "Why He Threw His Soup at the Prison Bars" (script v1, the owner's take, shorts/soupbars/SCRIPT.md).
// Places: the tower cell (window with bars on the x0 wall, a barred grille door on the x1 wall onto the jailer's
// corridor), the tower seen from outside (the cell sits 14 m up), and a pier by the sea (the explainer and the analogy).
// Light: golden (supper at sunset) for the cell, night for the storm (exteriors only), day for the morning and the pier.
// framing_check.mjs reads SHOTS, camAt and SUBJECTS from this file.
import { LENS, Box } from "../../shared/framing";
import type { V3 } from "../../shared/actor/acting";
import type { PRESETS } from "../../shared/render/lighting";
import { F, TOTAL as T } from "./beats";
export type { V3 };

export const FPS = 30;
export const TOTAL = T;
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
/** place: 0 = the cell, 1 = the corridor (camera behind the grille), "out" = outside (tower, pier) */
/** nightIn = the cell at night, lamplit (a lantern and a candle, the moon through the bars): the owner wants the soup thrown
 *  at night, as the narration says */
/** sky: the sky dome's own exposure (StageLight.apply o.sky); interiors default to 0.78 in world.ts so window views keep
 *  their colour, the pier's bright day sky is set lower per shot */
export type ShotDef = { id: number; a: number; b: number; place: number | "out"; preset: keyof typeof PRESETS | "nightIn"; expo?: number; sky?: number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 108, place: 0, preset: "nightIn" },                 // frame 1: the soup flies at the bars (night)
  { id: 2, a: 108, b: 176, place: 0, preset: "nightIn" },               // "he's a baker, locked in a"
  { id: 3, a: 176, b: 206, place: "out", preset: "golden", expo: 1.05 }, // "stone tower": the keep against the sunset
  { id: 4, a: 206, b: 262, place: 0, preset: "golden", expo: 1.21 },    // the notice, "a loaf of bread he never stole"
  { id: 5, a: 262, b: 400, place: 0, preset: "golden", expo: 1.40, sky: 0.67 },    // the ladle on the grille, "you eat half!"
  { id: 6, a: 400, b: 524, place: 1, preset: "golden", expo: 1.36, sky: 0.69 },    // the baker behind the grille: "extra salt?"
  { id: 7, a: 524, b: 606, place: 0, preset: "golden", expo: 1.57, sky: 0.60 },    // "Salt? Take the whole jar."
  { id: 8, a: 606, b: 740, place: 0, preset: "nightIn" },               // salt into the soup, the soup at the bars (snow, night)
  { id: 9, a: 740, b: 842, place: 0, preset: "golden", expo: 1.65, sky: 0.57 },    // the jailer laughing, "Feeding the window again?"
  { id: 10, a: 842, b: 916, place: 0, preset: "golden", expo: 1.21 },   // macro: a drop runs down the bar
  { id: 11, a: 916, b: 995, place: 0, preset: "golden", expo: 1.21 },   // where the bars meet the stone; iron turns orange
  { id: 12, a: 995, b: 1125, place: "out", preset: "night" }, // the storm: the tower, in to the window
  { id: 13, a: 1125, b: 1252, place: "out", preset: "night" }, // grabs, twists, snaps
  { id: 14, a: 1252, b: 1331, place: "out", preset: "night" }, // squeezes through, down the rope
  { id: 15, a: 1331, b: 1440, place: 0, preset: "day", expo: 1.06 },                // morning: the jailer, the full bowl
  { id: 16, a: 1440, b: 1535, place: "out", preset: "day", sky: 0.82 },            // pier: two jars, salt water rusts the nail
  { id: 17, a: 1535, b: 1596, place: "out", preset: "day", sky: 0.82 },            // everything by the sea rusts first
  { id: 18, a: 1596, b: 1705, place: 0, preset: "day", expo: 1.06 },                // the ladle pokes the bars: flakes
  { id: 19, a: 1705, b: 1760, place: 0, preset: "golden", expo: 1.21 }, // a month later: new bars, old stains
  { id: 20, a: 1760, b: 1797, place: 0, preset: "golden", expo: 1.21 }, // the new prisoner walks in
  { id: 21, a: 1797, b: 1895, place: 0, preset: "golden", expo: 1.33, sky: 0.71 }, // spots the stains, looks at his soup, smiles
  { id: 22, a: 1895, b: T, place: 0, preset: "golden", expo: 1.40, sky: 0.67 },    // "could I get some extra salt?"
];
/** shot starts that are not cuts (the camera runs on continuously): the pier's crane from the jars to the rust */
export const NO_CUT = [1535];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- layout (metres, y up) ----------------
export const CELL = { x0: -2.0, x1: 1.6, z0: -3.2, z1: 0.4, h: 3.0, t: 0.55, eave: 3.6 };
export const WIN = { z0: -1.9, z1: -0.9, y0: 1.05, y1: 2.05 };         // in the x0 wall: the sun comes in here
export const DOOR = { z0: -1.9, z1: -0.9, h: 2.15 };                    // the grille door in the x1 wall
export const COR = { x0: 2.15, x1: 4.6, z0: -3.2, z1: 0.4, h: 3.0 };    // the jailer's corridor
export const BAR_X = -2.22, BAR_Y0 = 0.98, BAR_Y1 = 2.12;
export const BAR_Z = [-1.734, -1.567, -1.4, -1.233, -1.066];
export const GRILLE_X = 1.72;
export const DROP = 14;                                                 // the cell floor is 14 m above the ground
export const BEACH: V3 = [3000, 0, 0];                                  // the pier, far out of every other view
export const bch = (x: number, y: number, z: number): V3 => [BEACH[0] + x, BEACH[1] + y, BEACH[2] + z];
const nrm3 = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
/** toward the sun: golden is low through the window (el 12 from the preset), day is high, the moon lights from the side */
export const SUN_GOLD: V3 = nrm3([-1, 0.22, -0.3]);
export const SUN_DAY: V3 = nrm3([-0.62, 0.72, -0.3]);
export const SUN_NIGHT: V3 = nrm3([0.25, 0.64, 0.73]);

// ---------------- characters ----------------
export const BK1: V3 = [-1.05, 0, -0.68];   // the baker beside the window (throws to screen-right, at the bars)
export const BK2: V3 = [0.23, 0, -1.25];   // in the two-shot, facing the grille
export const BK3: V3 = [0.6, 0, -1.4];      // asking for salt, seen from the corridor through the grille
export const BKW: V3 = [-1.78, 0, -1.4];    // right behind the bars (the storm)
export const BK7: V3 = [0.75, 0, -1.95];     // seen from the corridor past the door jamb, left of the jar (shot 7)
export const JL: V3 = [2.45, 0, -1.4];      // the jailer behind the grille
export const JL7: V3 = [2.45, 0, -1.57];   // with the jar: clear of the baker behind him
export const JL22: V3 = [2.45, 0, -1.56];   // the last two-shot: to the right of the new prisoner, not behind him
export const JW: V3 = [-1.28, 0, -0.87];    // the jailer at the window (the morning, the flakes)
export const KC_AT: V3 = [-2.72, 0.89, -1.33]; // KC peeks over the outer window sill (through the bars)
/** the morning walk: the jailer comes in through the open grille toward the lens */
export const JWALK = { f0: 1329, f1: 1366, a: [2.45, 0, -1.4] as V3, b: [0.6, 0, -1.25] as V3 }; // stops just before "empty" (draft 8)
/** the new prisoner walks in through the grille */
export const PWALK = { f0: 1762, f1: 1794, a: [2.0, 0, -1.4] as V3, b: [0.7, 0, -1.25] as V3 };
/** the jailer walks behind the new prisoner to the grille */
export const JESCORT = { f0: 1752, f1: 1774, a: [3.2, 0, -1.42] as V3, b: [2.42, 0, -1.4] as V3 };
export const NP: V3 = [-1.0, 0, -0.66];     // the new prisoner by the window
export const NP2: V3 = [0.09, 0, -1.41];   // the new prisoner in the last two-shot
/** the storm escape: through the gap (squash), then down the blanket rope */
export const ESC = { grab: 1252, pull0: 1262, pull1: 1278, out1: 1298, down1: 1331 };
export const ROPE_TOP: V3 = [-2.4, 1.28, -1.45], ROPE_BOT: V3 = [-2.95, -DROP, -1.45];

// ---------------- the bars over time ----------------
/** rust on the bars: a hint at the start, saltier soup every night, orange by the storm; new bars at 1705 */
export const rustAt = (f: number) => {
  if (f >= 1705) return 0;
  if (f < 606) return 0.12;
  if (f < 842) return 0.12 + 0.3 * ((f - 606) / 236);
  if (f < 995) return 0.42 + 0.56 * Math.min(1, (f - 842) / 140);
  return 1;
};
/** orange stains on the sill and the wall under the window (they stay after the bars are replaced) */
export const stainAt = (f: number) => (f < 606 ? 0.1 : f < 995 ? 0.1 + 0.8 * ((f - 606) / 389) : 0.95);
/** the ends of the bars thinning to flakes */
export const thinAt = (f: number) => (f >= 1705 ? 0 : f < 842 ? 0 : f < 995 ? 0.7 * ((f - 842) / 153) : 0.75);
/** the snap: the grip, the twist, the break */
export const SNAP = { grip: F.grabs - 2, twist0: F.twists - 4, twist1: F.it_2, snap: F.snaps, hold: F.hand };
/** the middle bar under his hands (draft 8): three pulls, each bending it further, springing back a little between them;
 *  effort = how hard he is pulling now, at(y) = the bar's point at height y (hands and mesh share it) */
const s01 = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
export const barBend = (y: number, k: number): [number, number] => {
  const yg = 1.3, t = y < yg ? (y - BAR_Y0) / (yg - BAR_Y0) : (BAR_Y1 - y) / (BAR_Y1 - yg), sh = Math.sin((Math.PI / 2) * Math.max(0, Math.min(1, t)));
  return [0.05 * k * sh, -0.1 * k * sh]; // into the cell, and toward him (screen-left from outside)
};
export const barGrip = (f: number) => {
  const pulls = [[1139, 1146, 0.22, 0.1], [SNAP.twist0 - 5, SNAP.twist0 + 6, 0.55, 0.42], [SNAP.twist0 + 11, SNAP.snap, 1, 1]] as const;
  let k = 0, effort = 0;
  for (const [a, b, to, back] of pulls) {
    const from = k; if (f < a) break;
    if (f <= b) { k = from + (to - from) * s01((f - a) / (b - a)); effort = s01((f - a) / 5); }
    else { k = back + (to - back) * Math.exp(-(f - b) / 2.5) * Math.cos((f - b) * 0.9); effort = 1 - s01((f - b) / 4); }
  }
  k = Math.max(0, k);
  return { k, effort, at: (y: number): V3 => { const [dx, dz] = barBend(y, k); return [BAR_X + dx, y, -1.4 + dz]; } };
};
/** the bars that crumble at the ladle's touch (shot 18) */
export const CRUMBLE = { poke: F.those - 6, f0: F.bars_5, f1: F.flakes + 6 };
/** throws: the frame the soup leaves the bowl (frame 1 is already mid-air) */
export const THROWS = [-7, 44, F.splashes - 4];

// ---------------- cameras ----------------
type Key = [number, V3, V3, number, number?]; // frame, pos, look, fov, roll
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** a camera path through keys; each leg eases but never stops (motion gate: a 40 % linear share keeps it moving) */
const path = (keys: Key[]) => (f: number): Cam => {
  if (f <= keys[0][0]) return { pos: keys[0][1], look: keys[0][2], fov: keys[0][3], roll: keys[0][4] ?? 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b[0]) {
      const u = (f - a[0]) / Math.max(1, b[0] - a[0]), s = u * u * (3 - 2 * u), e = 0.6 * s + 0.4 * u;
      return { pos: mixV(a[1], b[1], e), look: mixV(a[2], b[2], e), fov: lerp(a[3], b[3], e), roll: lerp(a[4] ?? 0, b[4] ?? 0, e) };
    }
  }
  const z = keys[keys.length - 1], y = keys[keys.length - 2], v = (f - z[0]) / Math.max(1, z[0] - y[0]);
  // past the last key: keep drifting the same way a little (never frozen at a cut)
  return { pos: mixV(z[1], [z[1][0] + (z[1][0] - y[1][0]) * 0.4, z[1][1] + (z[1][1] - y[1][1]) * 0.4, z[1][2] + (z[1][2] - y[1][2]) * 0.4], Math.min(v, 1) * 0.25), look: z[2], fov: z[3], roll: z[4] ?? 0 };
};
/** the owner found draft 1's camera moves slow: spread a path's positions round their middle by k (looks untouched) */
const amp = (keys: Key[], k: number): Key[] => {
  const m = [0, 1, 2].map((i) => keys.reduce((a, x) => a + x[1][i], 0) / keys.length) as V3;
  return keys.map(([f, p, l, fov, r]) => [f, [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * Math.min(k, 1.4), m[2] + (p[2] - m[2]) * k], l, fov, r] as Key);
};
const shake = (c: Cam, f: number, f0: number, amp: number, n = 14): Cam => {
  const u = (f - f0) / n; if (u < 0 || u > 1) return c;
  const k = amp * (1 - u) * (1 - u), j = (s: number) => Math.sin(f * s) * k;
  return { ...c, look: [c.look[0] + j(2.1), c.look[1] + j(2.9), c.look[2] + j(1.7)], roll: (c.roll ?? 0) + j(1.3) * 0.5 };
};
export const flash = (f: number) => {
  // lightning: [frame, strength] (a double flicker each), on the storm shots only
  let v = 0;
  for (const [f0, k] of [[1003, 0.7], [F.thunder, 0.75], [F.snaps, 0.6], [1300, 0.55]] as [number, number][]) {
    const d = f - f0; if (d >= -4 && d < 20) v = Math.max(v, k * (d < 0 ? (d + 4) / 4 : d < 3 ? 1 : 1 - (d - 3) / 17));
  }
  return v;
};

const B = (x: number, y: number, z: number) => bch(x, y, z);
const PIER = path([[1440, B(1.7, 1.32, 0.45), B(0, 1.04, 0), LENS.wide], [1525, B(1.3, 1.22, -0.08), B(0, 1.05, 0), LENS.wide],
  [1596, B(1.0, 1.75, 1.45), B(-1.7, 0.6, 0.15), LENS.wide]]);
const CAMS: Record<number, (f: number) => Cam> = {
  // 1. frame 1: the baker mid-fling on the left, the soup arcing into the glowing barred window on the right; the lens
  //    rides the soup in to the bars (splats, drips)
  1: path([[0, [0.75, 1.3, -0.92], [-2.0, 1.48, -0.97], LENS.ultra], [48, [0.62, 1.33, -0.95], [-2.0, 1.49, -1.0], LENS.ultra],
    [100, [-0.74, 1.55, -1.32], [-2.22, 1.5, -1.4], LENS.normal], [108, [-0.82, 1.55, -1.33], [-2.22, 1.5, -1.4], LENS.normal]]),
  // 2. low three-quarter on the baker, the barred window behind him: "he's a baker" (hand on chest), "locked in a"
  //    (visual review: was a level frontal arc)
  2: path([[108, [0.8, 1.0, 0.05], [-1.05, 1.18, -0.68], LENS.portrait], [176, [0.82, 1.05, -0.32], [-1.05, 1.2, -0.68], LENS.portrait]]),
  // 3. the keep against the sunset from the far side (backlit, the sun in front of the lens)
  //    (visual review: from among the town's rooftops, looking up at it)
  3: path(amp([[176, [19.5, -8.3, 16.5], [0.8, -3.4, -1.4], LENS.wide], [206, [17.8, -7.9, 14.6], [0.8, -3.0, -1.4], LENS.wide]], 1.6)),
  // 4. the notice on the wall ("CRIME: ONE LOAF"), then across to his face: "he never stole"
  4: path([[206, [-1.12, 1.58, 0.12], [-2.0, 1.6, -0.18], LENS.normal], [226, [-1.05, 1.57, 0.1], [-1.95, 1.58, -0.24], LENS.normal],
    [250, [0.2, 1.52, -0.02], [-1.05, 1.5, -0.66], LENS.portrait], [262, [0.25, 1.52, -0.1], [-1.05, 1.5, -0.66], LENS.portrait]]),
  // 5. the ladle bangs the grille (close on the jailer), then the lens pulls back to the two-shot: the baker in front
  5: path([[262, [0.95, 1.5, -1.08], [2.45, 1.45, -1.4], LENS.portrait], [312, [0.75, 1.52, -1.02], [2.45, 1.45, -1.4], LENS.portrait], [345, [0.25, 1.66, -0.72], [2.3, 1.4, -1.38], LENS.normal],
    [385, [-1.85, 1.85, -0.05], [1.6, 1.3, -1.2], LENS.wide], [400, [-1.8, 1.86, -0.02], [1.6, 1.3, -1.2], LENS.wide]]),
  // 6. three-quarter from inside the cell: the baker in profile in front asks for one thing, the jailer soft behind the
  //    grille (visual review: was frontal through the grille)
  //    (draft 10: the lens swings across the two of them; it stood still for 1.75 s)
  6: path([[400, [-1.42, 1.27, -0.07], [1.16, 1.2, -1.21], LENS.wide], [524, [-1.5, 1.44, 0.03], [0.8, 1.42, -1.44], LENS.wide]]),
  // 7. the jailer laughs and holds up the SALT jar
  //    (visual review: from the corridor at his shoulder, his profile and the jar, the cell soft behind)
  //    (draft 10: a real push-in; it stood still twice for 1 s)
  7: path([[524, [4.38, 1.44, 0], [2.15, 1.22, -1.32], LENS.wide], [606, [3.73, 1.42, -0.08], [2.17, 1.1, -1.66], LENS.wide]]),
  // 8. salt pours into the soup (close), then the lens follows the flung soup to the bars: snow outside, orange creeping,
  //    KC peeks over the outer sill through the bars (702-738)
  8: path([[606, [0.22, 1.62, -0.2], [-1.05, 1.18, -0.72], LENS.normal], [680, [0.1, 1.6, -0.36], [-1.08, 1.2, -0.74], LENS.normal],
    [708, [-0.5, 1.5, -1.38], [-2.0, 1.48, -1.38], LENS.normal], [740, [-0.88, 1.52, -1.3], [-2.22, 1.5, -1.4], LENS.normal]]),
  // 9. the jailer at the grille, laughing, "Feeding the window again, baker?"
  //    (visual review: low, from down the corridor, his profile against the grille)
  9: path([[740, [3.95, 0.95, -3.0], [2.45, 1.17, -1.4], LENS.portrait], [842, [4.05, 0.98, -2.6], [2.45, 1.18, -1.4], LENS.portrait]]),
  // 10. macro: one drop runs down the bar (the lens rides down with it)
  10: (f) => { const y = dropY(f); const a = 0.5 - ((f - 842) / 74) * 1.0; return { pos: [BAR_X + Math.cos(a) * 0.5, y + 0.04, -1.233 + Math.sin(a) * 0.5], look: [BAR_X, y - 0.02, -1.233], fov: LENS.portrait }; },
  // 11. where the bars meet the stone: the soup pools, the iron goes orange; pull back to all the bars and the baker's grin
  11: path([[916, [-1.62, 1.3, -1.06], [BAR_X, 1.04, -1.32], LENS.portrait], [952, [-1.45, 1.35, -1.05], [BAR_X, 1.12, -1.36], LENS.normal],
    [995, [-0.2, 1.56, -1.02], [-2.0, 1.56, -1.32], LENS.normal]]),
  // 12. the storm: the whole keep in the rain, lightning; the lens flies in to the barred window (thunder shake)
  12: (f) => shake(path([[995, [-27, -3.5, 9], [0.4, -4.5, -1.4], LENS.wide], [1062, [-9, 0.2, 1.4], [-2.3, -0.4, -1.4], LENS.wide],
    [1125, [-4.45, 1.62, -1.28], [-2.25, 1.55, -1.4], LENS.normal]])(f), f, F.thunder, 0.045, 18),
  // 13. close on the window from outside: the hands, the twist, the snap (lightning), then the bar held up
  //     (draft 8: aimed a little to his side of the bar, so his whole head stays in frame while he pulls)
  13: (f) => shake(path(amp([[1125, [-4.15, 1.55, -1.38], [-2.2, 1.5, -1.47], LENS.normal], [1186, [-3.98, 1.53, -1.42], [-2.2, 1.48, -1.5], LENS.normal],
    [1252, [-4.5, 1.6, -1.27], [-2.15, 1.55, -1.45], LENS.normal]], 2.0))(f), f, F.snaps, 0.03, 12),
  // 14. he squeezes out through the gap, then the lens pulls far back: a tiny figure sliding down the blanket rope
  14: path([[1252, [-4.4, 1.45, -1.05], [-2.4, 1.45, -1.4], LENS.normal], [1290, [-5.9, 1.4, -0.7], [-2.6, 1.17, -1.45], LENS.normal],
    [1331, [-17, -3.5, 5.5], [-2.7, -5.5, -1.4], LENS.wide]]),
  // 15. morning: low by the full bowl, the jailer comes in through the open grille (shock), the lens sinks to the bowl
  15: path([[1331, [-1.72, 0.62, -1.2], [1.2, 1.0, -1.32], LENS.wide], [1380, [-1.55, 0.6, -1.15], [1.0, 0.98, -1.3], LENS.wide],
    [1440, [-1.6, 0.58, -1.2], [-0.9, 0.1, -1.22], LENS.wide]]),
  // 16. on the pier: two jars on a workbench, the sea behind, WATER and SALT WATER; the nail in salt water goes orange first
  16: (f) => PIER(f),
  // 17. crane up off the bench to the rusted bike, railing and anchor, the sea behind
  17: (f) => PIER(f),
  // 18. the jailer pokes the bars with his ladle: they crumble to flakes
  18: path([[1596, [0.6, 1.45, -0.55], [-2.1, 1.42, -1.15], LENS.wide], [1650, [0.3, 1.45, -0.75], [-2.15, 1.45, -1.25], LENS.wide], [1678, [0.22, 1.45, -0.78], [-2.15, 1.44, -1.2], LENS.wide],
    [1705, [-0.6, 1.45, -1.62], [-2.22, 1.42, -1.4], LENS.normal]]),
  // 19. a month later: shiny new bars, the old orange stains still on the stone
  //    (visual review: a lateral slide along the wall instead of a push-in)
  19: path([[1705, [-0.72, 1.38, -0.55], [-2.22, 1.32, -1.25], LENS.wide], [1760, [-0.72, 1.42, -2.2], [-2.22, 1.36, -1.55], LENS.wide]]),
  // 20. the grille swings, the new prisoner walks in (the jailer behind him)
  //    (visual review: three-quarter from the cell's corner)
  20: path(amp([[1760, [-1.7, 1.5, 0.12], [1.35, 1.3, -1.4], LENS.normal], [1797, [-1.45, 1.48, -0.05], [1.2, 1.3, -1.35], LENS.normal]], 1.8)),
  // 21. by the window: his eyes on the stains, the stains, his soup, the smile
  21: path([[1797, [-1.2, 1.35, -0.95], [-2.05, 1.06, -1.38], LENS.wide], [1838, [-1.1, 1.4, -1.25], [-2.05, 1.08, -1.38], LENS.wide],
    [1858, [-0.3, 1.5, -1.75], [-1.0, 1.44, -0.66], LENS.portrait], [1895, [0.35, 1.5, -0.5], [-1.0, 1.54, -0.66], LENS.portrait]]),
  // 22. "could I get some extra salt?": the new prisoner in front, the jailer behind the grille; the ladle falls
  22: path([[1895, [-1.88, 1.8, 0.3], [1.03, 1.38, -1.65], LENS.wide], [TOTAL, [-1.35, 1.7, -0.22], [1.03, 1.38, -1.65], LENS.wide]]),
};
export const camAt = (id: number, f: number): Cam => CAMS[id](f);
/** the drop running down the middle-right bar (shot 10) */
export const dropY = (f: number) => { const u = Math.max(0, Math.min(1, (f - 842) / 74)); return 1.96 - 0.86 * (u * 0.35 + u * u * 0.65); };

/** lens blur per shot (cInf px at 1080 wide): macros strong, mediums restrained, wides sharp */
export const dofAt = (f: number): { cInf: number; focus: V3 } => {
  const s = shotAt(f).id;
  if (s === 10) return { cInf: 14, focus: [BAR_X, dropY(f), -1.233] };
  if (s === 11 && f < 952) return { cInf: 12, focus: [BAR_X, 1.06, -1.36] };
  if (s === 16) return { cInf: 4, focus: bch(0, 1.05, 0) };
  if (s === 21 && f >= 1810 && f < 1846) return { cInf: 8, focus: [-2.05, 1.06, -1.35] };
  // shot 4: rack focus from the notice to his face as the lens turns (visual review)
  if (s === 4) { const k = Math.max(0, Math.min(1, (f - 226) / 20)), e = k * k * (3 - 2 * k); return { cInf: 5, focus: mixV([CELL.x0, 1.6, -0.18], [BK1[0], 1.55, BK1[2]], e) }; }
  if (s === 9) return { cInf: 4, focus: [JL[0], 1.5, JL[2]] };
  if ([2, 6, 7, 21].includes(s)) return { cInf: 4, focus: s === 6 ? [BK3[0], 1.5, BK3[2]] : s === 7 ? [JL[0], 1.5, JL[2]] : s === 2 ? [BK1[0], 1.5, BK1[2]] : [NP[0], 1.5, NP[2]] };
  return { cInf: 0, focus: [0, 1.4, -1] };
};

// ---------------- framing gate (RETENTION.md 4a): one subject box per camera setup ----------------
const head = (p: V3, w = 0.42): Box => ({ c: [p[0], 1.58, p[2]], w, h: 0.5, d: 0.25 });
const waist = (p: V3): Box => ({ c: [p[0], 1.3, p[2]], w: 0.62, h: 0.95, d: 0.3 });
const BARS: Box = { c: [BAR_X, 1.55, -1.4], w: 0.12, h: 1.1, d: 0.75 };
export const SUBJECTS: { shot: number; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string }[] = [
  { shot: 1, a: 0, b: 40, box: { c: [BK1[0], 1.42, BK1[2] - 0.08], w: 0.2, h: 0.8, d: 0.62 }, note: "frame 1: the baker mid-fling" },
  { shot: 1, a: 0, b: 50, box: BARS, note: "frame 1: the bars" },
  { shot: 1, a: 80, b: 108, box: { c: [BAR_X, 1.5, -1.4], w: 0.12, h: 0.7, d: 0.6 }, note: "the splats" },
  { shot: 2, box: waist(BK1), note: "the baker" },
  { shot: 3, box: { c: [1.2, -4.5, -1.4], w: 7.4, h: 19, d: 4.6 }, note: "the keep (environment-led)" },
  { shot: 4, a: 206, b: 220, box: { c: [CELL.x0, 1.6, -0.18], w: 0.04, h: 0.42, d: 0.34 }, note: "the notice" },
  { shot: 4, a: 250, b: 262, box: head(BK1), note: "his face" },
  { shot: 5, a: 262, b: 318, box: head(JL, 0.6), note: "the jailer banging" },
  { shot: 5, a: 382, b: 400, box: waist(JL), note: "two-shot: the jailer" },
  { shot: 5, a: 382, b: 400, box: head(BK2, 0.45), note: "two-shot: the baker" },
  { shot: 6, box: waist(BK3), note: "the baker in profile" },
  { shot: 6, box: waist(JL), note: "the jailer soft behind the grille" },
  { shot: 7, box: waist(JL7), note: "the jailer in profile with the jar" },
  { shot: 7, box: waist(BK7), note: "the baker soft in the cell" },
  { shot: 8, a: 606, b: 680, box: { c: [BK1[0], 1.25, BK1[2]], w: 0.55, h: 0.6, d: 0.3 }, note: "salt into the soup" },
  { shot: 8, a: 725, b: 740, box: { c: [BAR_X, 1.5, -1.4], w: 0.12, h: 0.7, d: 0.6 }, note: "the splash" },
  { shot: 9, box: waist(JL), note: "the jailer laughing" },
  { shot: 10, box: (f) => ({ c: [BAR_X, dropY(f), -1.233], w: 0.05, h: 0.08, d: 0.05 }), note: "the drop" },
  { shot: 11, a: 916, b: 945, box: { c: [BAR_X, 1.06, -1.32], w: 0.1, h: 0.1, d: 0.14 }, note: "bar bases" },
  { shot: 11, a: 980, b: 995, box: BARS, note: "all the bars orange" },
  { shot: 12, a: 995, b: 1022, box: { c: [1.2, -5, -1.4], w: 7.4, h: 19, d: 4.6 }, note: "the keep in the storm (environment-led)" },
  { shot: 12, a: 1110, b: 1125, box: { c: [-2.4, 1.55, -1.4], w: 0.5, h: 1.0, d: 1.0 }, note: "the window" },
  { shot: 13, box: { c: [-2.1, 1.5, -1.52], w: 0.5, h: 0.95, d: 0.55 }, note: "hands and face at the bars" },
  { shot: 14, a: 1252, b: 1280, box: { c: [-2.3, 1.45, -1.4], w: 0.6, h: 0.9, d: 0.6 }, note: "squeezing out" },
  { shot: 14, a: 1320, b: 1331, box: { c: [-2.75, -5, -1.4], w: 1.5, h: 13, d: 1.0 }, note: "down the rope (environment-led)" },
  { shot: 15, a: 1360, b: 1392, box: (f) => waist(jailerWalk(f)), note: "the jailer walks in" },
  { shot: 15, a: 1434, b: 1440, box: { c: [-0.9, 0.1, -1.22], w: 0.3, h: 0.16, d: 0.3 }, note: "the full bowl" },
  { shot: 16, a: 1440, b: 1520, box: { c: [BEACH[0], 1.07, 0], w: 0.26, h: 0.42, d: 0.6 }, note: "the two jars on the bench" },
  { shot: 17, a: 1586, b: 1596, box: { c: [BEACH[0] - 1.6, 0.6, 0.15], w: 0.9, h: 1.1, d: 1.2 }, note: "rusted bike, railing, anchor (environment-led)" },
  { shot: 18, a: 1596, b: 1640, box: waist(JW), note: "the jailer pokes" },
  { shot: 18, a: 1596, b: 1640, box: BARS, note: "the bars" },
  { shot: 18, a: 1690, b: 1705, box: { c: [BAR_X, 1.45, -1.4], w: 0.12, h: 0.8, d: 0.7 }, note: "flakes" },
  { shot: 19, box: { c: [BAR_X, 1.35, -1.4], w: 0.14, h: 0.9, d: 0.8 }, note: "new bars, old stains" },
  { shot: 20, a: 1780, b: 1797, box: (f) => waist(prisonerWalk(f)), note: "the new prisoner walks in" },
  { shot: 21, a: 1797, b: 1838, box: { c: [-2.05, 1.05, -1.38], w: 0.2, h: 0.12, d: 0.5 }, note: "the stains" },
  { shot: 21, a: 1886, b: 1895, box: head(NP), note: "the smile" },
  { shot: 22, box: head(NP2, 0.45), note: "two-shot: the new prisoner" },
  { shot: 22, box: waist(JL22), note: "two-shot: the jailer" },
];
const walkAt = (W: { f0: number; f1: number; a: V3; b: V3 }) => (f: number): V3 => {
  const u = Math.max(0, Math.min(1, (f - W.f0) / (W.f1 - W.f0))), e = u * u * (3 - 2 * u) * 0.7 + u * 0.3;
  return mixV(W.a, W.b, e);
};
export const jailerWalk = walkAt(JWALK);
export const prisonerWalk = walkAt(PWALK);
export const jailerEscort = walkAt(JESCORT);
