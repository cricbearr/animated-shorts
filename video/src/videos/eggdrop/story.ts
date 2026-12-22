// EGGDROP, the direction pilot (skill/DIRECTING.md): shots, positions, and the paths of the falling eggs.
// Everything is keyed to spoken words (beats.ts, from the voice take), never to typed frames.
import { LENS } from "../../shared/framing";
import { Scene, V3, camera, moments } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";

const clean = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");
export { TOTAL, WORDS };
/** the frame a word of a line starts on (n = which one, if it is said twice) */
export const at = (line: number, word: string, n = 1): number => { const m = WORDS.filter((x) => x.line === line && clean(x.w) === word)[n - 1]; if (!m) throw new Error(`no "${word}" in line ${line}`); return m.f; };
export const start = (line: number) => WORDS.find((x) => x.line === line)!.f, end = (line: number) => WORDS.filter((x) => x.line === line).pop()!.e;
/** the words of a line from one word to another, in seconds, for lip-sync */
export const said = (line: number, from: string, to?: string) => { const a = at(line, from), b = to ? at(line, to) : end(line); return WORDS.filter((x) => x.line === line && x.f >= a && x.f <= b).map((x) => ({ w: x.w, s: (x.f + 1) / 30, e: x.e / 30 })); };

// ---- the place: +z is out over the square, the tower front is at z 2.5, its balcony at y 24 ----
export const TOP = 24, RAIL_Z = 4.13;
/** two sides of the same sky: day for the contest, a low golden sun for the prize */
export const SUN: V3 = [0.663, 0.565, 0.49], SUN_GOLD: V3 = [0.8, 0.2, 0.56];
export const HERO_AT: V3 = [-0.62, TOP, 3.35], CHAMP_AT: V3 = [0.55, TOP, 3.35], MAYOR_AT: V3 = [2.2, 0, 6.4], FOUNTAIN: V3 = [-6.5, 0, 9], MARK: V3 = [-0.62, 0, 6.6];
export const BAKER_AT: V3 = [-2.12, TOP, 3.4], TEACHER_AT: V3 = [-1.5, TOP, 3.3], CART: V3 = [-4.5, 0, 4.5], DRUM_AT: V3 = [4.5, 0, 6.3], STALL: V3 = [-9.6, 0, 8.2], CLOCK_Y = TOP + 5;
export const head = (p: V3, h = 1.5): V3 => [p[0], p[1] + h, p[2]];
const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- the falls: where each egg is, and how its parachute hangs (canopy top, tilt) ----
export const PILLOW = { f0: at(5, "over") + 7, f1: at(6, "splat") + 2 };
export const pillowAt = (f: number): V3 => { const u = c01((f - PILLOW.f0) / (PILLOW.f1 - PILLOW.f0)); return [lp(BAKER_AT[0] + 0.1, -2.45, u), lp(TOP + 1.75, 0.16, u ** 1.7), lp(4.5, 6.1, Math.sqrt(u))]; };
export const WINGS = { f0: at(7, "paper") - 14, f1: at(7, "fountain") + 4 };
export const wingsAt = (f: number): V3 => { const u = c01((f - WINGS.f0) / (WINGS.f1 - WINGS.f0)); return [lp(TEACHER_AT[0] + 0.1, FOUNTAIN[0] + 0.5, sm(u) * 0.3 + u * 0.7), lp(TOP + 1.3, 0.75, u ** 1.3) + 1.1 * Math.sin(u * 9) * (1 - u), lp(4.6, FOUNTAIN[2] + 0.55, u)]; };
export const SHEET = { f0: at(8, "lets"), f1: at(11, "lands") + 3, len: 2.7, r: 1.65 };
/** the swing's phase, pinned to the voice: one side on "swings", the other on the next "swings", then faster; it is back in the middle when the egg meets the hat */
const PH: [number, number][] = [[SHEET.f0, -1.2], [at(9, "spills"), 0], [at(9, "swings"), 0.5], [at(9, "swings", 2) + 3, 1.5], [at(10, "wider") + 5, 2.5], [at(10, "wider", 2) + 5, 3.5], [SHEET.f1, 5]];
const phase = (f: number) => { // a smooth curve through the pins that never runs backwards
  const n = PH.length, d = PH.slice(1).map((p, i) => (p[1] - PH[i][1]) / (p[0] - PH[i][0])), m = PH.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  let i = 0; while (i < n - 2 && f > PH[i + 1][0]) i++; const h = PH[i + 1][0] - PH[i][0], t = Math.max(0, Math.min(1, (f - PH[i][0]) / h)), t2 = t * t, t3 = t2 * t;
  return PH[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + PH[i + 1][1] * (3 * t2 - 2 * t3) + h * m[i + 1] * (t3 - t2); };
/** the champion's canopy drifts down; the egg under it swings wider with every spill of wind */
export const sheetAt = (f: number): { top: V3; swing: number; egg: V3; open: number } => {
  const u = c01((f - SHEET.f0) / (SHEET.f1 - SHEET.f0)), g = c01((f - at(9, "spills")) / (at(10, "champion") - at(9, "spills"))), amp = 0.05 + 0.8 * sm(0.25 + 0.75 * g) * c01((f - at(9, "spills") + 10) / 34), swing = amp * Math.sin(Math.PI * phase(f)), open = sm((f - SHEET.f0 - 3) / 20), past = sm((f - SHEET.f1) / 40);
  const top: V3 = [lp(CHAMP_AT[0], MAYOR_AT[0], sm(u)) - 0.75 * Math.sin(swing) + 1.5 * past, lp(TOP + 2.2, MAYOR_AT[1] + 2.16 + SHEET.len, u) - 3.4 * past, lp(5.4, MAYOR_AT[2], u) - 1.4 * past];
  return { top, swing, open, egg: [top[0] + Math.sin(swing) * SHEET.len, top[1] - Math.cos(swing) * SHEET.len, top[2]] };
};
export const LITTLE = { f0: at(13, "little") - 4, f1: at(14, "touches") + 6, len: 1.0, r: 0.5 };
export const littleAt = (f: number): { top: V3; egg: V3; open: number } => {
  const u = c01((f - LITTLE.f0) / (LITTLE.f1 - LITTLE.f0)), y = lp(TOP + 1.07, 0.177, 0.12 * u * u + 0.88 * u), x = lp(HERO_AT[0] + 0.36 * (1 - sm(u * 8)), MARK[0], u), z = lp(3.38, 4.9, sm(u * 14)) + (MARK[2] - 4.9) * sm(u), open = sm((f - LITTLE.f0 - 2) / 10);
  return { egg: [x, y, z], top: [x, y + LITTLE.len * (f > LITTLE.f1 ? 1 - 0.75 * sm((f - LITTLE.f1 - 6) / 26) : 1), z - 0.62 * sm((f - LITTLE.f1 - 6) / 26)], open };
};
const littleEgg = (f: number): V3 => littleAt(f).egg;

const HOLE: Pick<Scene["shots"][number], "size" | "az" | "el" | "at" | "lens"> = { size: 1.75, az: 0, el: -3, at: [0, 0.38], lens: LENS.normal };
export const SCENE: Scene = {
  a: 0, b: TOTAL,
  shots: [
    { id: "hole", who: "the clock winder", why: "Frame 1 is the odd act: scissors going through his own red parachute, his face above it.",
      on: head(HERO_AT), ...HOLE, blur: 3, creep: 0.15 },
    { id: "height", who: "the tower and the town", why: "\"The big drop\": pull back until we see how high he is and who is watching. One move answers where and why.",
      join: { f: at(2, "spring") - 6, n: 46 }, on: [0, 16, 3], size: 36.5, az: 0, el: 1, at: [0, 0], lens: LENS.normal, creep: 0.1 },
    { id: "prize", who: "the prize bread", why: "Drop to the foot of the tower: what they are all doing this for, on the words that name it.",
      join: { f: at(2, "last") - 6, n: 34 }, on: [CART[0], 1.5, CART[2]], size: 4.6, az: 8, el: 2, at: [0, 0.1], lens: LENS.normal, creep: 0.2 },
    { id: "champion", who: "the champion and his sheet", why: "Back up the tower, but to the other man: he has won that bread nine times, and his parachute is huge.",
      join: { f: start(3) - 10, n: 40 }, on: [CHAMP_AT[0] + 0.52, TOP + 1.25, CHAMP_AT[2]], size: 3.3, az: 6, el: -4, at: [0, 0.16], lens: LENS.wide, blur: 3 },
    { id: "howl", who: "both men", why: "Slide sideways to hold them together: his laugh, the winder's face. Then keep still and let them act.",
      join: { f: start(4) - 8, n: 22 }, on: [-0.02, TOP + 1.4, 3.35], size: 3.7, az: -4, el: -2, at: [0, 0.2], lens: LENS.ultra, blur: 3 },
    { id: "drums", who: "the drummer", why: "\"The drums roll\": a drum, the tower behind it, one second.",
      join: { cut: start(5) - 1 }, on: [DRUM_AT[0], 1.25, DRUM_AT[2]], size: 2.3, az: 34, el: -13, at: [0, 0.02], lens: LENS.wide, creep: 0.3 },
    { id: "over", who: "the balcony from the square", why: "Cut down to the crowd's place: the eggs come over the edge above us.",
      join: { cut: at(5, "over") - 6 }, on: [-0.7, TOP + 0.9, 4.4], size: 8.8, az: 8, el: -36, at: [0, 0.22], lens: LENS.ultra },
    { id: "splat", who: "the baker's egg", why: "Fall with it. The follow is the joke's run-up, the ground is the punchline.",
      join: { f: at(5, "go"), n: 16 }, on: pillowAt, size: 3.0, az: 6, el: 17, at: [0, 0.0], lens: LENS.wide },
    { id: "wings", who: "the teacher's egg", why: "Cut wide and sideways: a graceful glide needs room, so the fountain can surprise us.",
      join: { cut: start(7) }, on: wingsAt, size: 5.2, az: -12, el: 14, at: [0.05, 0.12], lens: LENS.wide },
    { id: "bloom", who: "the giant sheet", why: "Cut back up for scale: from under the balcony the canopy opens and fills the sky.",
      join: { cut: start(8) }, on: (f) => { const s = sheetAt(f); return [s.top[0], lp(TOP + 1.3, s.top[1], sm((f - SHEET.f0) / 20)), s.top[2]]; }, size: 7.2, az: -10, el: -14, at: [0, 0.34], lens: LENS.wide },
    { id: "swing", who: "the champion's egg on its strings", why: "Come level and sink with it. The lens stays calm so the swing does the work, wider every time: this is the explanation, and nobody lectures.",
      join: { f: start(9) - 10, n: 34 }, on: (f) => { const s = sheetAt(f); return [lp(CHAMP_AT[0], MAYOR_AT[0], c01((f - SHEET.f0) / (SHEET.f1 - SHEET.f0))), s.top[1] - 1.1, s.top[2]]; }, size: 8.2, az: -4, el: 0, at: [0, 0.22], lens: LENS.wide },
    { id: "smile", who: "the champion", why: "Cut to the face the line is about, held still.",
      join: { cut: at(10, "champion") - 5 }, on: head(CHAMP_AT, 1.5), size: 1.6, az: 4, el: 6, at: [0, 0.26], lens: LENS.normal, blur: 4 },
    { id: "mayor", who: "the mayor", why: "Punchline cut: he is already looking up when it arrives.",
      join: { cut: start(11) }, on: head(MAYOR_AT, 1.55), size: 2.3, az: -6, el: -2, at: [0, 0.12], lens: LENS.normal, blur: 3 },
    { id: "hand", who: "the clock winder", why: "Everything stops: one man, one egg, one breath. A true hold.",
      join: { cut: start(12) }, on: head(HERO_AT, 1.4), size: 1.75, az: -14, el: 2, at: [0, 0.3], lens: LENS.normal, blur: 4 },
    { id: "down", who: "the little parachute", why: "The one long take: leave the balcony with it and go all the way down beside it. No swing, no cut, no hurry; the calm is the proof.",
      join: { f: LITTLE.f0 - 2, n: 26 }, on: (f) => { const e = littleEgg(f); return [e[0], e[1] + 0.55, e[2]]; }, size: 2.5, az: -26, el: 17, at: [0, 0.34], lens: LENS.normal, blur: 2 },
    { id: "land", who: "the egg on the stones", why: "Drift round and settle low as it touches, then hold dead still through the silence and the crack.",
      join: { f: at(13, "straight") - 10, n: 62 }, on: (f) => { const e = littleEgg(f); return [e[0], e[1] + 0.3, e[2]]; }, size: 1.5, az: 16, el: 6, at: [0, 0.3], lens: LENS.normal, blur: 3 },
    { id: "groan", who: "the clock winder", why: "Cut to what it means to him.",
      join: { cut: start(16) }, on: head(HERO_AT, 1.4), size: 1.7, az: 10, el: 4, at: [-0.05, 0.28], lens: LENS.normal, blur: 3 },
    { id: "ha", who: "the champion", why: "The only whip in the short: \"Ha!\" snaps us to him.",
      join: { f: at(16, "ha") - 7, n: 12, ease: "whip" }, on: head(CHAMP_AT, 1.45), size: 1.75, az: -8, el: -2, at: [0.02, 0.28], lens: LENS.normal, blur: 3 },
    { id: "beak", who: "the egg", why: "Cut back to the stones: the shell moves. Creep in, because now we want to be close.",
      join: { cut: start(17) }, on: [MARK[0], 0.26, MARK[2]], size: 1.0, az: 10, el: 10, at: [0, 0.16], lens: LENS.normal, blur: 4, creep: 0.4 },
    { id: "count", who: "the mayor and the chick", why: "Rise from the beak to the man who has to decide, egg still on his hat. Hold for the question: the viewer answers it.",
      join: { f: start(18) - 10, n: 26 }, on: [MARK[0] + 0.5, 1.0, MARK[2]], size: 3.05, az: 4, el: 3, at: [0.02, 0.19], lens: LENS.normal, blur: 3 },
    { id: "bread", who: "the clock winder, the bread, the chick", why: "Cut to another day: the prize, and the smallest winner first.",
      join: { cut: start(19) }, on: [-9.44, 1.32, 7.6], size: 2.1, az: 6, el: 8, at: [0, 0.16], lens: LENS.normal, blur: 3, creep: 0.12 },
    { id: "scissors", who: "the champion", why: "Match cut to frame 1: same place in the frame, same act, the other man. It loops into \"He cuts a hole in his own parachute\".",
      join: { cut: start(20) }, on: head(CHAMP_AT), ...HOLE, blur: 3, creep: 0.15 },
  ],
};
export const camAt = (f: number) => camera(SCENE, f);
export const momentsAt = (f: number) => moments(SCENE, f);
