// "Why He Let Sheep Ruin His Dam": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-29 (only its pauses shortened).
// Nothing before line 13 says or shows why he uses sheep. Both dams are in one picture in lines 2, 4, 9 and 10. Nobody stands on or below a dam once the flood comes.
import { Box, LENS } from "../../shared/framing";
import { Hit, Scene, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
import { CUT, E, F, JUMP, STREET, V3, YE, add, c01, hw, loc, lp, mix3, onDam, onLand, sm } from "./land";
export { TOTAL };

const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;

// ---- how high the farmer's dam is (in layers) ----
export const layersAt = (f: number) => (f < at(4) - 6 ? 4 : f < at(5) - 3 ? 5 : f < at(8) - 3 ? 6 : f < at(9) - 3 ? 7 : 8), HF = (f: number) => layersAt(f) * F.lay;
/** the engineer's second dam, in spring */
export const E2 = 4 * E.lay;

// ---- people and things that move ----
export const mv = (a: number, b: number, f0: number, f1: number, e = 0.16) => (f: number) => { const k = c01((f - f0) / (f1 - f0)), q = k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e); return lp(a, b, q); };
/** the farmer and his sign in line 1 */
export const HOOKW = hw(F, 4 * F.lay) - 0.7, FARM1: V3 = loc(F, -0.15, 4 * F.lay, HOOKW), SIGN: V3 = loc(F, 1.12, 4 * F.lay, HOOKW - 0.1);
export const TWO: [V3, V3] = [onLand(8.65, 7.1), onLand(9.8, 7.0)];
/** line 3: his heap grows behind him in one day; then he pushes the roller along the top */
export const PILE = { a: at(3) - 2, b: at(3, 9) }, PROUD: V3 = onDam(E, -0.75, 8.8, 0), ROLL = { a: at(3, 10) - 8, b: at(3, 13) + 2 }, rollU = mv(-4.6, 0.7, ROLL.a, ROLL.b), GAP = 1.62;
export const LAUGH: V3 = loc(E, -0.2, E.h, -0.4);
export const DIG: V3 = loc(F, -0.7, 6 * F.lay, 2.0), STOPP: V3 = loc(F, 0.1, 6 * F.lay, 2.0), MORE: V3 = loc(F, -0.2, 7 * F.lay, 2.4);
/** the run along the street: bakery, school, the mayor's bath, 4.6 m apart */
export const BAY = 4.6, streetX = (f: number) => { const a = at(6) - 3, k1 = at(6, 6), k2 = at(6, 9), k3 = at(6, 13); return STREET[0] + (f < k1 ? lp(-1.3, 0.55, c01((f - a) / (k1 - a))) : f < k2 ? lp(0.55, BAY + 0.1, sm((f - k1) / (k2 - k1 + 2))) : f < k3 ? lp(BAY + 0.1, 2 * BAY - 0.1, sm((f - k2 - 6) / (k3 - k2 - 6))) : 2 * BAY - 0.1 + 0.012 * (f - k3)); };
// ---- the flood ----
/** the front of the wave in each valley: metres upstream of the dam; it arrives on "hits" */
export const WAVE = { a: at(9) - 4, hit: at(9, 4) + 2 }, front = (f: number) => lp(-46, -3.4, c01((f - WAVE.a) / (WAVE.hit - WAVE.a)) ** 1.15);
export const DRIP = at(10, 3) - 3, SPRAY = at(10, 6) - 3, SLIDE = at(10, 8) - 3, SHELTER: V3 = onDam(E, 7.7, 1.6, 0), SURGE = { a: SLIDE + 10, b: at(11, 3) + 4 };
const seg = JUMP.slice(1).map((p, i) => Math.hypot(p[0] - JUMP[i][0], p[2] - JUMP[i][2])); export const JUMPL = seg.reduce((a, b) => a + b, 0);
export const jumpAt = (s: number): V3 => { let r = Math.max(0, Math.min(JUMPL - 1e-3, s)); for (let i = 0; i < seg.length; i++) { if (r <= seg[i]) return mix3(JUMP[i], JUMP[i + 1], r / seg[i]); r -= seg[i]; } return JUMP[JUMP.length - 1]; };
/** how far the water has come on its way over the ridge */
export const surgeS = (f: number) => JUMPL * c01((f - SURGE.a) / (SURGE.b - SURGE.a)) ** 1.25, CRASH = SURGE.b - 2;
/** the town on the west bank, holding its breath */
export const BANK = (i: number): V3 => onLand(-11.3 - 0.8 * (i % 2), 1.0 + (i - 2) * 0.78), CALM: V3 = onDam(F, -7.9, 1.2, 0);
export const RUIN: V3 = loc(E, 4.5, E.h, 0.4);
// ---- the ground cut open ----
/** four loose layers; each one is trodden down to `tight` of its height */
export const LOOSE = 0.66, TIGHT = 0.58, cutRoll = mv(-2.5, 1.9, at(13) - 6, at(13, 7) + 4, 0.08);
/** the moment layer i is trodden in, and the moment the next heap of loose earth lands on it */
export const TREAD = [at(14, 3), at(14, 6), at(14, 8), at(14, 9) + 6], packed = (i: number, f: number) => sm((f - TREAD[i]) / 9), LAND = [0, at(14, 4) + 2, at(14, 7) + 2, at(14, 9) - 4], landed = (i: number, f: number) => (i === 0 ? 1 : c01((f - LAND[i] + 7) / 7) ** 2);
export const cutTop = (f: number) => [0, 1, 2, 3].reduce((y, i) => y + landed(i, f) * LOOSE * lp(1, TIGHT, packed(i, f)), 0);
// ---- spring ----
export const W2 = hw(E, E2) - 1.7, SPRING = { a: at(15) - 4, b: at(16, 2) }, springU = mv(4.6, -0.15, SPRING.a, SPRING.b, 0.1), ENG2 = (f: number): V3 => loc(E, springU(f), E2, W2);

const N = LENS.normal, W = LENS.wide, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]], HOOK = { size: 2.5, el: 1, at: [0.02, 0.12] as [number, number], lens: W };
const HITS: Hit[] = [[WAVE.hit, 1.0], [SLIDE + 4, 0.7], [CRASH, 1.3], ...TREAD.map((t) => [t + 5, 0.35] as Hit)];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "a farmer, whistling, a river of sheep behind him", why: "The strangest picture first: his own new dam under two thousand hooves, and he is the one who whistles.", on: up(FARM1, 1.3), az: 6, ...HOOK },
  { id: "hook~air", who: "five hundred sheep on a dam", why: "Up out of the first picture: it is not a few of them, it is all of them.", join: { f: 16, n: 40 }, on: (f) => [-2.2 - 0.03 * f, 2.5, 0], size: 27, az: 26, el: 39, at: [0, 0], lens: W, creep: 0.35 },
  { id: "hook~sign", who: "the farmer and his sign", why: "Down again to the joke: he put up a sign for them.", join: { f: at(1, 9) - 12, n: 26 }, on: up(mix3(FARM1, SIGN, 0.5), 1.2), size: 3.95, az: -8, el: 1, at: [0, 0.06], lens: W, creep: 0.3 },
  { id: "town", who: "one town, two streams", why: "A cut to the whole country: the town below, a stream left and a stream right, a dam in each.", join: { cut: at(2) - 3 }, on: (f) => [3 + 0.02 * (f - at(2)), -1, 40 - 0.14 * (f - at(2))], size: 62, az: 3, el: 26, at: [0, 0], lens: W },
  { id: "town~two", who: "the farmer and the engineer", why: "Up the valley to the two men, each in front of his own dam.", join: { f: at(2, 4) + 4, n: 30 }, on: up(mix3(TWO[0], TWO[1], 0.5), 1.3), size: 3.3, az: -6, el: 3, at: [0, 0.06], lens: W, creep: 0.2 },
  { id: "town~flood", who: "a wall of black cloud", why: "Over their heads and up, to what is coming for both of them.", join: { f: at(2, 8) - 5, n: 36 }, on: [12, 57, -118], size: 70, az: 0, el: -13, at: [0, 0], lens: W, creep: 0.4 },
  { id: "pile", who: "the engineer, and his dam growing behind him", why: "A cut to the other site. The sun runs across the sky: one day, one heap.", join: { cut: at(3) - 3 }, on: up(PROUD, 1.95), size: 5.6, az: YE + 40, el: -1, at: [0, -0.12], lens: W, creep: 0.3 },
  { id: "pile~watch", who: "the engineer with his watch, the heap behind him", why: "Round him as fast as the day goes, until he looks at his watch.", join: { f: at(3, 1), n: 58 }, on: up(PROUD, 1.7), size: 3.9, az: YE - 14, el: -4, at: [0, -0.05], lens: W, creep: 0.3 },
  { id: "pile~roll", who: "the engineer behind his giant roller", why: "Evening of the same day, so a cut: up on the top of the heap, where he presses it smooth.", join: { cut: at(3, 10) - 4 }, on: (f) => loc(E, rollU(f) + 0.7, E.h + 1.15, 0), size: 4.1, az: YE + 60, el: 12, at: [0, 0.02], lens: W },
  { id: "pile~shine", who: "the shining top", why: "Round to the track he leaves: it shines, and he admires himself in it.", join: { f: at(3, 13) - 2, n: 22 }, on: loc(E, 0.55, E.h + 1.0, 0.1), size: 3.0, az: YE + 12, el: 13, at: [0, 0.02], lens: W, creep: 0.4 },
  { id: "laugh", who: "the engineer, laughing at the other dam", why: "A cut to the other side: his shining dam in front, the ugly one far below, both in one picture.", join: { cut: end(3) + 3 }, on: up(LAUGH, 1.5), size: 3.0, az: 129, el: 15, at: [0.4, -0.04], lens: W, creep: 0.45 },
  { id: "laugh~proud", who: "the engineer, a hand on his heart", why: "Slowly round and closer while he praises himself; the other dam stays beside his face.", join: { f: at(4) - 4, n: 46 }, on: up(LAUGH, 1.55), size: 2.35, az: 121, el: 11, at: [0.36, -0.04], lens: W, creep: 0.4 },
  { id: "laugh~dam", who: "the farmer's dam, full of sheep", why: "Past his pointing arm and down to what he is laughing at.", join: { f: at(4, 6) - 2, n: 26 }, on: loc(F, 0, 5 * F.lay + 0.4, 0), size: 11, az: 142, el: 30, at: [0, 0], lens: W },
  { id: "laugh~toilet", who: "one sheep with a newspaper", why: "And on into the one sheep who agrees with him.", join: { f: at(4, 9) - 2, n: 20 }, on: up(loc(F, 0.2, 5 * F.lay, 0.2), 0.72), size: 1.6, az: 164, el: 3, at: [0, 0.08], lens: N, blur: 2 },
  { id: "mud", who: "the farmer with his shovel", why: "A cut back to him: he doesn't answer, he works.", join: { cut: at(5) - 3 }, on: up(DIG, 1.0), size: 3.1, az: -16, el: 3, at: [0.08, 0.06], lens: W, creep: 0.3 },
  { id: "mud~whistle", who: "the farmer, two fingers in his mouth", why: "Into his face for the whistle.", join: { f: at(5, 7) - 5, n: 18 }, on: up(DIG, 1.36), size: 1.6, az: 10, el: -2, at: [0, 0.08], lens: N, blur: 2, creep: 0.4 },
  { id: "come", who: "sheep pouring over the ridge", why: "The answer to the whistle, so a cut: straight at the lens.", join: { cut: at(5, 9) - 1 }, on: (f) => add(onLand(8.4, -0.6), [-0.045 * (f - at(5, 9)), 0.85, 0]), size: 4.0, az: -84, el: 3, at: [0, 0.02], lens: W },
  { id: "street", who: "sheep in the bakery", why: "Another place, a cut, and then one run along the street: every open door has sheep in it.", join: { cut: at(6) - 3 }, on: (f) => [streetX(f), 1.3, -0.9], size: 3.6, az: 12, el: 3, at: [0, 0.04], lens: W },
  { id: "street~bath", who: "the mayor, his bath, and who is in it", why: "The run slows down at the one door that matters.", join: { f: at(6, 12) - 6, n: 20 }, on: (f) => [streetX(f) + 0.28, 1.15, -1.2], size: 3.4, az: -4, el: 4, at: [0, 0.06], lens: W, creep: 0.4 },
  { id: "stop", who: "the mayor in his bathrobe, on the dam", why: "A cut, straight into the shout.", join: { cut: at(7) - 4 }, on: up(STOPP, 1.35), size: 2.5, az: 8, el: 0, at: [0, 0.1], lens: W, creep: 0.4 },
  { id: "stop~holes", who: "the holes", why: "Down along his arm: the whole dam is hoof prints.", join: { f: at(7, 3) + 4, n: 20 }, on: up(loc(F, 0.2, 6 * F.lay, 2.35), 0.62), size: 3.5, az: 16, el: 33, at: [0, 0], lens: W, creep: 0.3 },
  { id: "more", who: "the farmer under a black sky", why: "A cut to the man who doesn't stop: the sky behind him says how late it is.", join: { cut: at(8) - 3 }, on: up(MORE, 1.28), size: 2.35, az: -14, el: -7, at: [0, 0.1], lens: W, creep: 0.4 },
  { id: "more~whistle", who: "his whistle", why: "In, for the second whistle: the sheep know it by now.", join: { f: at(8, 5) - 4, n: 20 }, on: up(MORE, 1.36), size: 1.6, az: 8, el: -5, at: [0, 0.08], lens: N, blur: 2, creep: 0.3 },
  { id: "night", who: "both dams, and a wave in each valley", why: "The test, so a cut to night and to the widest picture: two dams, two waves, the same second.", join: { cut: at(9) - 4 }, on: [9, 4, -10], size: 64, az: -20, el: 28, at: [0, 0], lens: W, creep: 0.8 },
  { id: "night~hit", who: "the waves hitting both dams", why: "Closer as they hit, both still in the picture.", join: { f: at(9, 2) - 8, n: 34 }, on: [9.4, 4.4, -9.5], size: 52, az: -28, el: 23, at: [0, 0], lens: W, creep: 0.55 },
  { id: "drip", who: "the engineer beside his dam, dry under his umbrella", why: "A cut to the winner, as he thinks.", join: { cut: at(10) - 3 }, on: up(SHELTER, 1.5), size: 3.3, az: YE - 16, el: 2, at: [0.1, 0.08], lens: W, creep: 0.4 },
  { id: "drip~drop", who: "one drop on the shining dam", why: "Along his dam to the smallest thing in the short: one drop.", join: { f: at(10) + 7, n: 25 }, on: loc(E, -0.55, 2.24, hw(E, 2.24)), size: 1.35, az: YE + 9, el: 5, at: [0, 0.12], lens: N, blur: 1, creep: 0.9 },
  { id: "drip~spray", who: "the shining dam, spraying from every seam", why: "Back, because it is not one hole any more.", join: { f: at(10, 4) - 1, n: 18 }, on: loc(E, 0.6, 2.2, 3.2), size: 8.4, az: YE + 16, el: 6, at: [0, 0.02], lens: W, creep: 0.2 },
  { id: "drip~slide", who: "the dam sliding away", why: "Further back and up as the middle goes: like a piece of wet cake.", join: { f: SLIDE - 8, n: 26 }, on: (f) => loc(E, 0.4, 1.6, 2.4 + 0.045 * Math.max(0, f - SLIDE)), size: 16.5, az: YE + 24, el: 17, at: [0, 0], lens: W },
  { id: "drip~surge", who: "the front of the water", why: "With the water down the valley, over the ridge, without a cut: it is the same water.", join: { f: at(11) - 10, n: 30 }, on: (f) => add(jumpAt(surgeS(f) - 0.5), [0, 1.0, 0]), size: 16, az: -30, el: 28, at: [0, 0], lens: W },
  { id: "drip~crash", who: "the ugly dam, hit by everything", why: "It ends at the one dam that is left.", join: { f: CRASH - 12, n: 18 }, on: [-0.4, 4.9, -0.6], size: 14, az: -24, el: 13, at: [0, 0], lens: W, creep: 0.6 },
  { id: "breath", who: "the town, cheeks full of air", why: "A cut to the people it is all about.", join: { cut: at(12) - 3 }, on: up(BANK(2), 1.35), size: 2.8, az: 82, el: 1, at: [0, 0.08], lens: W, creep: 0.4 },
  { id: "breath~crest", who: "the farmer beside his dam, the water at the brim", why: "Along their look: the water stands at the very top, and he leans on his shovel.", join: { f: at(12, 4) - 6, n: 24 }, on: up(add(CALM, [0.35, 0, 0]), 1.1), size: 4.4, az: -34, el: 6, at: [0, 0.02], lens: W, creep: 0.6 },
  { id: "breath~dry", who: "a flower at the foot of the dam", why: "All the way down the outside: dry, down to the last flower.", join: { f: at(12, 7) + 1, n: 38 }, on: loc(F, -1.0, 0.95, hw(F, 0.5) + 0.5), size: 3.0, az: 10, el: 5, at: [0, 0.02], lens: W, creep: 0.8 },
  { id: "why", who: "the roller on ground cut open", why: "The reason, once: a cut to earth we can look into.", join: { cut: at(13) - 3 }, on: (f) => [CUT[0] + 0.85 * cutRoll(f) + 0.75, 2.35, -0.5], size: 4.9, az: 28, el: 5, at: [0, 0], lens: W },
  { id: "why~inside", who: "the loose earth under the hard skin", why: "Down through the skin: everything below it is still loose.", join: { f: at(13, 7) - 2, n: 26 }, on: [CUT[0] + 1.2, 1.05, 0.05], size: 2.3, az: -6, el: 2, at: [0, 0], lens: N, creep: 0.4 },
  { id: "loose", who: "the engineer, with a hand full of crumbs", why: "A cut to the man who finds out: what is left of his dam runs through his fingers.", join: { cut: at(13, 10) - 1 }, on: up(RUIN, 1.55), size: 2.5, az: YE - 24, el: 0, at: [0, 0.08], lens: N, blur: 1, creep: 0.5 },
  { id: "loose~hand", who: "the crumbs in his hands", why: "Down from his face to what is left of it, on the word loose.", join: { f: at(13, 11) - 3, n: 26 }, on: up(RUIN, 1.28), size: 1.75, az: YE - 4, el: 7, at: [0, 0.05], lens: N, blur: 1, creep: 0.4 },
  { id: "hooves", who: "small hooves going in deep", why: "The same cut earth, now with hooves: they go down to the bottom of the layer.", join: { cut: at(14) - 3 }, on: [CUT[0] + 0.3, 0.84, 0.05], size: 2.35, az: 6, el: 2, at: [0, 0.02], lens: N, creep: 0.3 },
  { id: "hooves~layers", who: "layer on layer, each one trodden in", why: "Up and back with every new layer, until the whole dam is hard.", join: { f: at(14, 4) + 2, n: 34 }, on: (f) => [CUT[0] + 0.1, lp(1.2, 1.95, sm((f - at(14, 5)) / 40)), 0.05], size: 4.6, az: -8, el: 5, at: [0, 0], lens: W, creep: 0.2 },
  { id: "spring", who: "the engineer with a new roller", why: "Another year, a cut: the same man, the same place, another roller.", join: { cut: at(15) - 3 }, on: (f) => loc(E, springU(f) - 0.75, E2 + 1.05, W2), size: 3.9, az: YE - 60, el: 6, at: [0, 0.02], lens: W },
  { id: "spring~feet", who: "the little wooden feet", why: "Down to what is new about it.", join: { f: at(15, 7) - 2, n: 26 }, on: (f) => loc(E, springU(f) - GAP - 0.3, E2 + 0.72, W2 + 0.2), size: 2.6, az: YE - 40, el: 5, at: [0, 0.02], lens: N },
  { id: "loop", who: "the engineer, whistling, a river of sheep behind him", why: "Back past him to who follows the roller, into the frame of the first picture: his dam, his whistle, their hooves.", join: { f: at(16) - 3, n: TOTAL - at(16) }, on: (f) => up(ENG2(f), 1.62), az: YE + 6, ...HOOK },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);
export type Mood = "day" | "pile" | "gold" | "gloom" | "night" | "dawn" | "street" | "cut" | "spring";
export const moodAt = (id: string): Mood => { const b = id.split("~")[0]; return b === "pile" ? "pile" : b === "street" ? "street" : b === "why" || b === "hooves" ? "cut" : b === "more" ? "gloom" : b === "night" || b === "drip" || b === "breath" ? "night" : b === "loose" ? "dawn" : b === "spring" || b === "loop" ? "spring" : "day"; };

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), bust = (p: V3, y = 1.5, w = 0.6, h = 0.9): Box => bx([p[0], p[1] + y, p[2]], w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bust(FARM1, 1.3, 0.8, 1.1), "hook~air": bx([-3.5, 2.6, 0], 9, 1, 7), "hook~sign": bx(up(mix3(FARM1, SIGN, 0.5), 0.95), 1.9, 1.8), town: bx([2, 2, 0], 22, 4), "town~two": bx(up(mix3(TWO[0], TWO[1], 0.5), 1.15), 1.6, 2.3), "town~flood": bx([12, 57, -118], 24, 30),
  pile: bust(PROUD, 1.45, 0.8, 1.6), "pile~roll": (f) => bx(loc(E, rollU(f) + 0.8, E.h + 1.0, 0), 1.8, 2.1), "pile~shine": bx(loc(E, 0.7, E.h + 1.0, 0), 0.9, 2.0), laugh: bust(LAUGH, 1.65, 0.7, 1.1), "laugh~dam": bx(loc(F, 0, 5 * F.lay + 0.4, 0), 4, 1.2, 3), "laugh~toilet": bx(up(loc(F, 0.2, 5 * F.lay, 0.2), 0.6), 0.7, 0.9),
  mud: bust(DIG, 0.9, 1.0, 1.7), "mud~whistle": bust(DIG, 1.3, 0.6, 0.9), come: (f) => bx(add(onLand(8.4, -0.6), [-0.045 * (f - at(5, 9)), 0.7, 0]), 2.0, 1.2), street: (f) => bx([streetX(f), 1.2, -0.9], 1.6, 1.8), "street~bath": bx([STREET[0] + 2 * BAY + 0.2, 1.1, -1.4], 1.4, 1.8),
  stop: bust(STOPP, 1.4, 0.8, 1.3), "stop~holes": bx(up(loc(F, 0.2, 6 * F.lay, 2.35), 0.1), 1.2, 0.5, 1.0), more: bust(MORE, 1.25, 0.7, 1.1), "more~whistle": bust(MORE, 1.3, 0.6, 0.9), night: bx([9.5, 5, -10], 19, 6, 12), "night~hit": bx([9.5, 5, -10], 18, 5, 10),
  drip: bust(SHELTER, 1.5, 0.8, 1.3), "drip~drop": bx(loc(E, -0.55, 2.2, hw(E, 2.2)), 0.4, 0.5), "drip~spray": bx(loc(E, 0.4, 2.2, 3.0), 3.6, 3), "drip~slide": bx(loc(E, 0.4, 1.8, 2.4), 6.5, 4), "drip~surge": (f) => bx(add(jumpAt(surgeS(f) - 0.5), [0, 1.0, 0]), 4, 2), "drip~crash": bx([-0.4, 4.9, -0.6], 5, 3),
  breath: bust(BANK(2), 1.4, 0.9, 1.3), "breath~crest": bust(CALM, 1.1, 0.8, 2.0), "breath~dry": bx(loc(F, -1.0, 0.7, hw(F, 0.5) + 0.5), 1.0, 1.2), why: (f) => bx([CUT[0] + cutRoll(f) + 0.8, 3.3, -0.95], 1.8, 1.9), "why~inside": bx([CUT[0] + 1.2, 1.05, 0.05], 1, 1.2),
  loose: bust(RUIN, 1.55, 0.8, 1.2), "loose~hand": bust(RUIN, 1.2, 0.7, 0.8), "laugh~proud": bust(LAUGH, 1.6, 0.7, 1.1), hooves: bx([CUT[0] + 0.25, 0.75, 0.05], 0.95, 1.2), "hooves~layers": bx([CUT[0], 1.8, 0.05], 1.9, 2.4), spring: (f) => bx(loc(E, springU(f) - 0.8, E2 + 1.0, W2), 1.8, 2.1), "spring~feet": (f) => bx(loc(E, springU(f) - GAP - 0.2, E2 + 0.8, W2 + 0.4), 1.0, 1.4), loop: (f) => bust(ENG2(f), 1.6, 0.7, 1.2),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived; the roller of line 13 only while it is in the picture */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: s.id === "why" ? at(13, 1) : Math.min(arriveOf(s), TOTAL - 2), ...(s.id === "why" ? { b: at(13, 5) } : {}), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
