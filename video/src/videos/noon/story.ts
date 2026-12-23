// "Why He Only Stole at Noon": the shot plan (skill/DIRECTING.md). Plan stage, 2026-12-23: line times are estimates from the word count; the voice take replaces LINES.
import { LENS } from "../../shared/framing";
import { Exposure, Scene, V3, camera, shutter } from "../../shared/render/direct";

/** the lines, by first words, and how many words each has */
const WORDS = [10, 10, 8, 2, 11, 15, 12, 9, 15, 11, 8, 11, 10, 14, 12, 11, 6, 12, 9, 2, 9, 11];
const PER_WORD = 8.5; // frames a word, Alex sped up as in the last takes
/** first frame of each line (1 = the first line) */
export const L = (() => { const o = [0, 0]; let f = 6; for (const w of WORDS) { o.push(Math.round((f += w * PER_WORD))); } return o; })();
/** the frame a line's n-th word starts on (0 = the first) */
export const word = (line: number, n: number) => Math.round(L[line] + n * PER_WORD);
export const TOTAL = L[23] + 40;

// ---- the square: a harbour town. The lens looks north; everything the guard guards is behind his back ----
export const GUARD: V3 = [0, 0, 1.0], GOOSE: V3 = [-1.15, 0, -1.7], CRATE: V3 = [0.78, 0, 0.72], LAMP: V3 = [0.9, 0, -4.7], STATUE: V3 = [4.6, 0, -1.3], SHOP: V3 = [6.75, 0, -1.8], TOWER: V3 = [-3.3, 0, -4.4], DIAL: V3 = [-3.3, 6.6, -3.36];
export const LANE = -0.45; // the thief's path: one step behind the guard's back
export const CELLAR: V3 = [40, 0, 0], CELL: V3 = [60, 0, 0], SANDWICH: V3 = [0.78, 0.64, 0.86], BITE: V3 = [40.0, 1.0, 0.34];
export const GIRL_TALK: V3 = [-0.95, 0, 1.75], LEDGE_Y = 5.42, GIRL_UP: V3 = [-3.95, LEDGE_Y, -3.05];
/** seven in the morning near the equator: the sun is 15 degrees up, behind them and a little to the left; a shadow is 3.7 times as long as the person */
export const SUN = { noon: [0.05, 1, 0.12] as V3, morning: [-0.16, 0.268, -0.987] as V3, night: [0.12, 0.6, -0.7] as V3 };

// ---- the foreground reveal: the thief himself strolls past and uncovers the one person who saw him ----
export const HAT_WALK = L[10] + 12, PACE = 0.058;
export const strollAt = (f: number): V3 => [5.2 + PACE * Math.max(0, f - HAT_WALK), 0, -0.45];
const FREE = HAT_WALK + 14, EASE = 20, slide = (f: number) => { const u = Math.max(0, Math.min(1, (f - FREE) / EASE)); return PACE * (Math.max(0, Math.min(f, FREE) - HAT_WALK) + EASE * (u - u * u * u + u ** 4 / 2)); };
const N = LENS.normal, W = LENS.wide;

export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, shots: [
  { id: "hook", who: "the thief behind the guard", why: "The odd act and both men in one picture: a thief on tiptoe in blazing sun, a guard a step in front of him.", on: [0.3, 1.24, 0], size: 3.0, az: -6, el: 7, at: [0, 0.12], lens: N, blur: 2, creep: 0.12 },
  { id: "night", who: "the thief at night, and his shadow", why: "His old life: same square, same guard, but the lamp is behind him, and his shadow arrives first.", join: { cut: L[2] }, on: [0.3, 0.95, 0.3], size: 5.2, az: 4, el: 15, at: [0, 0.12], lens: W, creep: 0.06 },
  { id: "ground", who: "the guard and the ground he watches", why: "Down to the stones the guard watches. A long shadow with a top hat slides in: remember that hat.", join: { f: L[3] + 2, n: 38 }, on: [0.1, 0.72, 1.75], size: 2.9, az: 0, el: 24, at: [0, 0.1], lens: N, blur: 1 },
  { id: "got1", who: "the guard and the thief", why: "Catch number six in half a second. The same words come back at the end.", join: { cut: L[4] - 2 }, on: [0.32, 1.32, 0.5], size: 2.45, az: -16, el: 2, at: [0, 0.18], lens: N, blur: 2 },
  { id: "key", who: "the guard at the cell door, the thief on the bench", why: "The stakes: one more and he never gets out. Six chalk marks on the wall, and for once the guard is the one behind.", join: { cut: L[5] }, on: [CELL[0] - 0.04, 1.2, -0.4], size: 2.95, az: 5, el: 3, at: [0, 0.14], lens: N, blur: 2 },
  { id: "cell", who: "the thief and the floor", why: "He stares at the floor and so do we. The shadows of the window bars shrink as the day goes by, and he smiles. The clue is there; nobody names it.", join: { f: L[6] - 4, n: 30 }, on: [CELL[0] + 0.12, 0.72, 0.4], size: 2.5, az: 0, el: 20, at: [0, 0.1], lens: N },
  { id: "noon", who: "the guard, with the thief crossing behind him", why: "A true hold, and the first real test of his idea: if the guard moves, he is locked up for good. Nothing happens.", join: { cut: L[7] }, on: [0.05, 1.1, 0.3], size: 3.5, az: 0, el: 10, at: [0, 0.16], lens: N },
  { id: "spoons", who: "a gloved hand and the silver spoons", why: "Theft one, as an insert: one clean picture for one name.", join: { cut: L[8] }, on: [2.05, 0.98, -0.2], size: 1.25, az: 14, el: 14, at: [0, 0.1], lens: N, blur: 3 },
  { id: "lunch", who: "the guard's sandwich", why: "Theft two goes for him personally: his own lunch, from his own elbow. The lens leaves with the sandwich.", join: { cut: L[8] + 34 }, on: [0.62, 1.12, 0.6], size: 2.75, az: 6, el: 6, at: [0, 0.12], lens: N, blur: 3 },
  { id: "cellar", who: "the thief at his table", why: "Out of the same sandwich, one minute later: we find out where everything goes.", on: [CELLAR[0], 1.28, 0.1], size: 2.0, az: 6, el: 3, at: [0, 0.2], lens: N, blur: 3,
    join: { cut: L[9] - 4, via: { kind: "through", out: 11, in: 14, from: { on: SANDWICH, size: 0.17, az: 8, el: 0 }, to: { on: BITE, size: 0.17, az: 6, el: 0 } } } },
  { id: "dream", who: "his drawing of the golden goose", why: "Follow his eyes to the wall: the next target has a red ring round it.", join: { f: L[9] + 66, n: 26 }, on: [CELLAR[0] + 0.98, 1.72, -1.1], size: 1.35, az: -4, el: 0, at: [0, 0.12], lens: N, blur: 2 },
  { id: "hat", who: "the thief and the statue", why: "Theft three, in the open street. The lens strolls along with him, as calm as he is.", join: { cut: L[10] }, on: (f) => [5.0 + slide(f), 1.32, -1.65], size: 4.3, az: 0, el: 1, at: [0, 0.12], lens: N },
  { id: "witness", who: "the clockmaker's daughter", why: "He walks past the lens and uncovers her in her doorway, staring straight at him. We know, he doesn't.", pass: "the thief himself", join: { f: word(10, 7) - 6, n: 22 }, on: [SHOP[0], 0.98, SHOP[2]], size: 1.7, az: 0, el: 1, at: [0, 0.2], lens: N, blur: 3 },
  { id: "tells", who: "the girl and the guard", why: "The one person who knows meets the one who won't listen: his height, her height, one frame.", join: { cut: L[11] }, on: [-0.46, 1.1, 1.35], size: 2.35, az: -24, el: 2, at: [0, 0.16], lens: N, blur: 2 },
  { id: "laughs", who: "the guard", why: "Lean in for the laugh and the line he will regret.", join: { f: L[12] - 6, n: 24 }, on: [0.02, 1.4, 1.0], size: 1.6, az: -14, el: -1, at: [0, 0.2], lens: N, blur: 3 },
  { id: "feet", who: "her shoes, and the shadow under them", why: "The clue, shown and not said: at noon her shadow fits under her own feet.", join: { cut: L[13] }, on: [GIRL_TALK[0], 0.16, GIRL_TALK[2]], size: 1.15, az: 0, el: 30, at: [0, 0.02], lens: N, blur: 1 },
  { id: "clock", who: "the town clock", why: "Her eyes go up and the lens goes with them: shoes, face, clock. We see the idea arrive before anybody says it.", join: { f: L[13] + 46, n: 28, ease: "lunge" }, on: [DIAL[0], DIAL[1] - 0.35, DIAL[2]], size: 5.2, az: 12, el: -16, at: [0, 0.06], lens: N },
  { id: "turns", who: "the girl on the ledge and the big hand", why: "The second odd act. Hold still and let her push: the hand is as tall as she is.", join: { cut: L[14] }, on: [-3.2, 6.35, -3.2], size: 4.0, az: 6, el: -3, at: [0, 0.12], lens: N },
  { id: "bells", who: "the thief waiting for the bells", why: "No window, no sun, one ear up. Hold: he is as sure of himself as the guard was.", join: { cut: L[15] }, on: [CELLAR[0], 1.25, 0.05], size: 1.75, az: -10, el: 2, at: [0, 0.2], lens: N, blur: 3 },
  { id: "twelve", who: "the clock at a false twelve", why: "Twelve on the dial and a low orange sun beside it. The whole trick is in one picture for anybody who looks.", join: { cut: L[16] }, on: [DIAL[0] + 0.5, DIAL[1] - 0.3, DIAL[2]], size: 6.4, az: 16, el: -6, at: [0, 0.1], lens: N },
  { id: "lifts", who: "the thief and the golden goose", why: "Down the tower with the last bell, to the hands on the goose. One move ties the clock to the theft.", join: { f: L[16] + 36, n: 32 }, on: [-0.7, 1.32, -1.3], size: 2.6, az: 12, el: 3, at: [0, 0.16], lens: N, blur: 2 },
  { id: "still", who: "the guard", why: "Dead still. He does what he always does, and this time it is right.", join: { cut: L[17] }, on: [-0.12, 1.2, 0.8], size: 2.7, az: 0, el: 5, at: [0, 0.18], lens: N, blur: 4 },
  { id: "grows", who: "the guard's own shadow", why: "Cut to what he sees, over his cap: his own shadow, sprouting a top hat and then a goose. The joke is the proof.", join: { cut: L[18] }, on: [0.98, 0, 5.45], size: 5.9, az: 188, el: 23, at: [0, 0.12], lens: N },
  { id: "seven", who: "the thief, caught in the sunrise", why: "The guard's head snaps round and we go with it. The low sun behind the thief answers everything.", on: [-0.02, 1.3, -0.5], size: 2.7, az: 7, el: -2, at: [0, 0.14], lens: N, blur: 3, join: { cut: L[19] + 2, via: { kind: "whip", out: 7, in: 10, yaw: -58, pitch: -6 } } },
  { id: "longest", who: "the longest shadow in town", why: "Cut high, because only from here does it fit: seven metres of thief, and the goose with him.", join: { cut: word(19, 4) }, on: [0.75, 0, 3.1], size: 10.6, az: 30, el: 42, at: [0, 0.04], lens: W, creep: 0.1 },
  { id: "got2", who: "the guard and the thief", why: "The same words and the same frame as the first catch, in daylight.", join: { cut: L[20] - 2 }, on: [0.42, 1.34, 0.4], size: 2.6, az: -16, el: 2, at: [0, 0.18], lens: N, blur: 2 },
  { id: "medal", who: "the guard and the girl", why: "He takes it off his own chest. Hold and let him do it.", join: { cut: L[21] + 6 }, on: [-0.4, 1.08, 1.35], size: 2.1, az: -20, el: 2, at: [0, 0.16], lens: N, blur: 2 },
  { id: "loop", who: "the girl behind the guard", why: "The frame of the first shot with the girl in it. It runs straight into \"He only steals at noon\".", join: { cut: L[22] }, on: [0.3, 1.24, 0], size: 3.0, az: -6, el: 7, at: [0, 0.12], lens: N, blur: 2, creep: 0.12 },
] };
export const camAt = (f: number) => camera(SCENE, f);
export const shutterAt = (f: number): Exposure[] => shutter(SCENE, f);
