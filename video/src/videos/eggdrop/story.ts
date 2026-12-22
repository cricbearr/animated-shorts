// EGGDROP, the direction pilot (skill/DIRECTING.md): script lines, provisional timing, shots, and the paths of the falling eggs.
// Timing is estimated from the words until the voice take exists; then `beats.ts` replaces `at()` and every shot follows, because
// shots, falls and acting are keyed to words, never to typed frames.
import { LENS } from "../../shared/framing";
import { Scene, V3, camera, moments } from "../../shared/render/direct";

export const LINES = [
  "He cuts a hole in his own parachute, one minute before the big drop.",
  "Every spring, this town throws eggs off the clock tower, and the last one whole wins free bread for a year.",
  "The nine-time champion has a parachute the size of a bedsheet.",
  "He looks at the hole and howls. \"You broke it before you even dropped it!\"",
  "The drums roll, and over they go.",
  "The baker's egg rides a pillow. Splat.",
  "The teacher's has paper wings. It flies beautifully, straight into the fountain.",
  "Then the champion lets go, and his giant sheet swallows the wind.",
  "But the wind can't stay in there. It spills out one side, and the egg swings. Then out the other, and it swings back.",
  "Wider. And wider. And the champion stops smiling.",
  "His egg lands on the mayor.",
  "Now there's one left. The clock winder opens his hand.",
  "His little parachute puffs up, the wind whistles out through the hole, and the egg comes down straight, like it's on a string.",
  "It touches the stones without a sound.",
  "Then, crack.",
  "The whole square groans. \"Ha! Broken!\"",
  "Until a tiny beak pokes out.",
  "\"Does that count?\" asks the mayor.",
  "The clock winder gets his bread. The chick gets the first slice.",
  "And next spring, the champion turns up with scissors.",
];
const FPS = 30, clean = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");
type W = { w: string; f: number; e: number; line: number };
/** ~3.75 words a second, long words longer, 0.28 s between lines, 0.4 s after a full stop inside a line */
export const WORDS_EST: W[] = (() => { const out: W[] = []; let t = 0.3; LINES.forEach((l, i) => { for (const w of l.split(" ")) { const d = 0.105 + 0.031 * clean(w).length; out.push({ w, f: Math.round(t * FPS), e: Math.round((t + d) * FPS), line: i + 1 }); t += d + (/[.!?]"?$/.test(w) ? 0.18 : /,$/.test(w) ? 0.08 : 0); } t += 0.1; }); return out; })();
/** the frame a word of a line starts on (n = which one, if it is said twice) */
export const at = (line: number, word: string, n = 1): number => { const m = WORDS_EST.filter((x) => x.line === line && clean(x.w) === word)[n - 1]; if (!m) throw new Error(`no "${word}" in line ${line}`); return m.f; };
export const start = (line: number) => WORDS_EST.find((x) => x.line === line)!.f, end = (line: number) => WORDS_EST.filter((x) => x.line === line).pop()!.e;
export const TOTAL = end(20) + 24;

// ---- the place: +z is out over the square, the tower front is at z 2.5, its balcony at y 24 ----
export const TOP = 24, RAIL_Z = 4.05;
export const HERO_AT: V3 = [-0.62, TOP, 3.35], CHAMP_AT: V3 = [0.55, TOP, 3.35], MAYOR_AT: V3 = [2.2, 0, 6.4], FOUNTAIN: V3 = [-6.5, 0, 9], MARK: V3 = [-0.62, 0, 6.6];
export const head = (p: V3, h = 1.5): V3 => [p[0], p[1] + h, p[2]];
const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- the falls: where each egg is, and how its parachute hangs (canopy top, tilt) ----
export const PILLOW = { f0: at(6, "rides") - 6, f1: at(6, "splat") };
export const pillowAt = (f: number): V3 => { const u = c01((f - PILLOW.f0) / (PILLOW.f1 - PILLOW.f0)); return [0.1, lp(TOP + 0.9, 0.14, u ** 1.7), lp(4.6, 6.2, Math.sqrt(u))]; };
export const WINGS = { f0: at(7, "paper") - 14, f1: at(7, "fountain") + 4 };
export const wingsAt = (f: number): V3 => { const u = c01((f - WINGS.f0) / (WINGS.f1 - WINGS.f0)); return [lp(0.4, FOUNTAIN[0] + 0.7, sm(u) * 0.3 + u * 0.7), lp(TOP + 0.6, 0.9, u ** 1.3) + 1.1 * Math.sin(u * 9) * (1 - u), lp(4.8, FOUNTAIN[2] + 0.7, u)]; };
export const SHEET = { f0: at(8, "lets"), f1: at(11, "lands") + 3, len: 2.7, r: 1.65 };
/** the champion's canopy drifts down; the egg under it swings wider with every spill of wind */
export const sheetAt = (f: number): { top: V3; swing: number; egg: V3; open: number } => {
  const u = c01((f - SHEET.f0) / (SHEET.f1 - SHEET.f0)), g = c01((f - at(9, "spills")) / (at(10, "champion") - at(9, "spills"))), amp = 0.05 + 0.78 * sm(g) ** 1.1, w = (2 * Math.PI) / 62, swing = amp * Math.sin((f - at(9, "swings")) * w + Math.PI / 2), open = sm((f - SHEET.f0 - 4) / 22);
  const top: V3 = [lp(CHAMP_AT[0], MAYOR_AT[0], sm(u)) - 0.75 * Math.sin(swing), lp(TOP + 2.2, 3.9 + SHEET.len * 0.06, u), lp(5.6, MAYOR_AT[2], u)];
  return { top, swing, open, egg: [top[0] + Math.sin(swing) * SHEET.len, top[1] - Math.cos(swing) * SHEET.len, top[2]] };
};
export const LITTLE = { f0: at(13, "little") - 4, f1: at(14, "touches") + 6, len: 1.0, r: 0.5 };
export const littleAt = (f: number): { top: V3; egg: V3; open: number } => {
  const u = c01((f - LITTLE.f0) / (LITTLE.f1 - LITTLE.f0)), y = lp(TOP + 0.75, 0.13, 0.12 * u * u + 0.88 * u), x = lp(HERO_AT[0], MARK[0], u), z = lp(4.75, MARK[2], sm(u)), open = sm((f - LITTLE.f0 - 2) / 10);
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
      join: { f: at(2, "spring") - 6, n: 46 }, on: [0, 15.4, 3], size: 35, az: 0, el: 1, at: [0, 0], lens: LENS.normal },
    { id: "champion", who: "the champion and his sheet", why: "Travel back up, but to the other man: same balcony, much bigger parachute.",
      join: { f: start(3) - 14, n: 42 }, on: [CHAMP_AT[0] + 0.42, TOP + 1.3, CHAMP_AT[2]], size: 2.9, az: 6, el: -4, at: [0, 0.16], lens: LENS.wide, blur: 3 },
    { id: "howl", who: "both men", why: "Slide sideways to hold them together: his laugh, the winder's face. Then keep still and let them act.",
      join: { f: start(4) - 8, n: 22 }, on: [-0.02, TOP + 1.4, 3.35], size: 3.7, az: -4, el: -2, at: [0, 0.2], lens: LENS.ultra, blur: 3 },
    { id: "over", who: "the balcony from the square", why: "Cut down to the crowd's place: the eggs come over the edge above us.",
      join: { cut: start(5) }, on: [0.1, TOP + 0.9, 4.4], size: 7.6, az: 8, el: -36, at: [0, 0.22], lens: LENS.ultra },
    { id: "splat", who: "the baker's egg", why: "Fall with it. The follow is the joke's run-up, the ground is the punchline.",
      join: { f: PILLOW.f0 - 2, n: 9 }, on: pillowAt, size: 3.0, az: 6, el: 17, at: [0, 0.0], lens: LENS.wide },
    { id: "wings", who: "the teacher's egg", why: "Cut wide and sideways: a graceful glide needs room, so the fountain can surprise us.",
      join: { cut: start(7) }, on: wingsAt, size: 5.2, az: -12, el: 8, at: [0.05, 0.12], lens: LENS.wide },
    { id: "bloom", who: "the giant sheet", why: "Cut back up for scale: from under the balcony the canopy opens and fills the sky.",
      join: { cut: start(8) }, on: (f) => { const s = sheetAt(f); return [s.top[0], lp(TOP + 1.3, s.top[1], sm((f - SHEET.f0) / 20)), s.top[2]]; }, size: 7.2, az: -10, el: -14, at: [0, 0.34], lens: LENS.wide },
    { id: "swing", who: "the champion's egg on its strings", why: "Come level and sink with it. The lens stays calm so the swing does the work, wider every time: this is the explanation, and nobody lectures.",
      join: { f: start(9) - 10, n: 34 }, on: (f) => { const s = sheetAt(f); return [lp(CHAMP_AT[0], MAYOR_AT[0], c01((f - SHEET.f0) / (SHEET.f1 - SHEET.f0))), s.top[1] - 1.1, s.top[2]]; }, size: 8.4, az: -4, el: 0, at: [0, 0.12], lens: LENS.wide },
    { id: "smile", who: "the champion", why: "Cut to the face the line is about, held still.",
      join: { cut: at(10, "champion") - 5 }, on: head(CHAMP_AT, 1.5), size: 1.55, az: 4, el: 6, at: [0, 0.26], lens: LENS.normal, blur: 4 },
    { id: "mayor", who: "the mayor", why: "Punchline cut: he is already looking up when it arrives.",
      join: { cut: start(11) }, on: head(MAYOR_AT, 1.55), size: 2.3, az: -6, el: -2, at: [0, 0.12], lens: LENS.normal, blur: 3 },
    { id: "hand", who: "the clock winder", why: "Everything stops: one man, one egg, one breath. A true hold.",
      join: { cut: start(12) }, on: head(HERO_AT, 1.4), size: 1.75, az: -14, el: 2, at: [0, 0.3], lens: LENS.normal, blur: 4 },
    { id: "down", who: "the little parachute", why: "The one long take: leave the balcony with it and go all the way down beside it. No swing, no cut, no hurry; the calm is the proof.",
      join: { f: LITTLE.f0 - 2, n: 26 }, on: (f) => { const e = littleEgg(f); return [e[0], e[1] + 0.55, e[2]]; }, size: 2.5, az: -26, el: 17, at: [0, 0.16], lens: LENS.normal, blur: 2 },
    { id: "land", who: "the egg on the stones", why: "Drift round and settle low as it touches, then hold dead still through the silence and the crack.",
      join: { f: at(13, "straight") - 10, n: 62 }, on: (f) => { const e = littleEgg(f); return [e[0], e[1] + 0.3, e[2]]; }, size: 1.5, az: 16, el: 6, at: [0, 0.05], lens: LENS.normal, blur: 3 },
    { id: "groan", who: "the clock winder", why: "Cut to what it means to him.",
      join: { cut: start(16) }, on: head(HERO_AT, 1.4), size: 1.7, az: 10, el: 4, at: [-0.05, 0.28], lens: LENS.normal, blur: 3 },
    { id: "ha", who: "the champion", why: "The only whip in the short: \"Ha!\" snaps us to him.",
      join: { f: at(16, "ha") - 7, n: 12, ease: "whip" }, on: head(CHAMP_AT, 1.45), size: 1.75, az: -8, el: -2, at: [0.02, 0.28], lens: LENS.normal, blur: 3 },
    { id: "beak", who: "the egg", why: "Cut back to the stones: the shell moves. Creep in, because now we want to be close.",
      join: { cut: start(17) }, on: [MARK[0], 0.2, MARK[2]], size: 0.95, az: 10, el: 10, at: [0, 0.02], lens: LENS.normal, blur: 4, creep: 0.4 },
    { id: "count", who: "the mayor and the chick", why: "Rise from the beak to the man who has to decide, egg still on his hat. Hold for the question: the viewer answers it.",
      join: { f: start(18) - 10, n: 26 }, on: [MARK[0] + 0.5, 1.0, MARK[2]], size: 2.95, az: 4, el: 3, at: [0, 0.08], lens: LENS.normal, blur: 3 },
    { id: "bread", who: "the clock winder, the bread, the chick", why: "Cut to another day: the prize, and the smallest winner first.",
      join: { cut: start(19) }, on: [-9.3, 1.3, 7.6], size: 2.0, az: 6, el: 6, at: [0, -0.06], lens: LENS.normal, blur: 3, creep: 0.12 },
    { id: "scissors", who: "the champion", why: "Match cut to frame 1: same place in the frame, same act, the other man. It loops into \"He cuts a hole in his own parachute\".",
      join: { cut: start(20) }, on: head(CHAMP_AT), ...HOLE, blur: 3, creep: 0.15 },
  ],
};
export const camAt = (f: number) => camera(SCENE, f);
export const momentsAt = (f: number) => moments(SCENE, f);
