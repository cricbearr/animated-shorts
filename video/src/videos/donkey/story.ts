// "Why Ten Suspects Pulled a Donkey's Tail": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-27 (only its pauses shortened).
// One place: a market square with a striped tent. The tent runs from west (-x, the way in) to east (+x, where the donkey looks out). South (+z) is the crowd.
// And the judge's kitchen at night, 300 m away, for the last three lines.
import { Box, LENS } from "../../shared/framing";
import { Hit, Scene, V3, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
export { TOTAL };
export type { V3 };

/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];

// ---- the place (metres) ----
/** the tent: west end (the way in), east end (the donkey), half width, height of the walls and of the ridge */
export const TENT = { x0: -2.45, x1: 0.42, w: 0.95, wall: 1.62, ridge: 2.75 }, K: V3 = [300, 0, 0];
/** the donkey's origin in the tent, and the middle of its face (measured by scripts/donkey_board.ts) */
export const DONK: V3 = [0, 0, 0], FACE: V3 = [0.95, 1.5, 0], DONK_K: V3 = [K[0] + 1.0, 0, K[2] - 2.42], FACE_K: V3 = [DONK_K[0], 1.5, DONK_K[2] + 0.95];
/** the ten in a row along the south side of the tent: 0 the cook, at the way in, .. 8 the girl, 9 the merchant */
export const ROW = (i: number): V3 => [-2.6 + 0.62 * i, 0, 1.62 + 0.06 * Math.sin(i * 2.6)];
export const GIRL_AT = ROW(8), RICH_AT: V3 = [3.08, 0, 1.86], CHEST: V3 = [3.82, 0, 1.86];
export const JUDGE1: V3 = [1.42, 0, 2.9], JUDGE2: V3 = [1.5, 0, 4.05];
/** the crowd: three rows south of the tent, facing it */
export const CROWD: V3[] = [[5.95, -4.3, 13], [6.6, -4.0, 13], [7.3, -4.4, 13]].flatMap(([z, x0, n], r) => Array.from({ length: n }, (_, i): V3 => [x0 + i * 0.72 + 0.14 * Math.sin(i * 7.7 + r * 2.1), 0, z + 0.13 * Math.sin(i * 5.3 + r)]));

// ---- what happens when ----
const mv = (a: V3, b: V3, f0: number, f1: number, e = 0.16) => (f: number): V3 => { const k = c01((f - f0) / (f1 - f0)), q = k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e); return mix3(a, b, q); };
/** into the tent: somebody walks from a to the way in and on into the dark */
const IN: V3 = [-1.55, 0, 0];
export const WALK = {
  cook: { a: at(4) + 2, b: at(4, 7) + 10, pos: mv([-3.5, 0, 0.95], IN, at(4) + 2, at(4, 7) + 10) },
  gardener: { a: at(5) - 6, b: at(5, 2) + 8, pos: mv([-4.0, 0, 0.5], IN, at(5) - 6, at(5, 2) + 8) },
  guard: { a: at(5, 3) - 8, b: at(5, 5) + 8, pos: mv([-4.0, 0, 0.5], IN, at(5, 3) - 8, at(5, 5) + 8) },
  girl: { a: at(6) + 2, b: at(6, 6) + 24, pos: mv([-3.55, 0, 0.75], IN, at(6) + 2, at(6, 6) + 24) },
  richIn: { a: at(7) - 4, b: at(7, 4) + 5, pos: mv([-4.05, 0, 0.85], IN, at(7) - 4, at(7, 4) + 5) },
  richOut: { a: at(7, 5) - 3, b: at(7, 8) + 1, pos: mv(IN, [-3.5, 0, 0.42], at(7, 5) - 3, at(7, 8) + 1) },
};
export const RICH_OUT: V3 = [-3.5, 0, 0.42], RICH_BY: V3 = [1.42, 0, 0.98];
export const YAWN = { a: at(5, 7) - 2, b: at(5, 8) + 32 };
/** line 10: hand by hand along the row */
export const UP = (i: number) => (i === 9 ? at(10, 12) - 14 : at(10, 3) - 9 + i * 7.5), rowX = (f: number) => lp(-2.35, 1.45, sm((f - at(10) + 2) / (at(10, 12) - at(10) - 4)));
/** line 12: he runs, and stops when it starts to rain gold */
export const RUN = { a: at(12, 1) - 2, b: at(12, 8) + 6, to: [6.3, 0, 4.2] as V3 }, runPos = mv([3.0, 0, 1.9], RUN.to, RUN.a, RUN.b, 0.2), SPILL = at(12, 7);
export const JUDGE3: V3 = [5.56, 0, 4.36], GIRL3: V3 = [4.9, 0, 4.24], GIVE = at(13, 7) - 6;
// the kitchen
export const WIFE_AT: V3 = [K[0] - 1.32, 0, K[2] - 0.42], JUDGE_K: V3 = [K[0] - 0.52, 0, K[2] - 0.46], TIN: V3 = [K[0] - 1.02, 0.86, K[2] + 0.12], LIDS = { a: at(14, 5) - 6, b: at(14, 7) + 4 }, HANDS_K = at(15, 3) - 4;

const N = LENS.normal, W = LENS.wide, up = (p: V3, y: number): V3 => [p[0], y, p[2]];
const HITS: Hit[] = [[at(2, 16), 0.35], [SPILL + 5, 0.3]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "the donkey's bored face, sweating suspects behind it", why: "The strangest picture first: a donkey that couldn't care less, looking out of a tent, and a line of people who care very much.", on: FACE, size: 3.2, az: 84, el: 4, at: [0.52, 0.12], lens: W, creep: 0.12 },
  { id: "hook~line", who: "the suspects at the front of the line", why: "From the donkey along the tent to the faces, on the word thief: any of them could be it.", join: { f: at(1, 7) - 12, n: 34 }, on: [-0.95, 1.5, 1.62], size: 2.75, az: 50, el: 2, at: [0, 0.14], lens: N, creep: 0.2 },
  { id: "gold", who: "the merchant and his empty chest", why: "A cut to the trouble: whose gold, and that it is gone, in one look.", join: { cut: at(2) - 3 }, on: [3.42, 1.22, 1.86], size: 3.0, az: 14, el: 5, at: [0, 0.06], lens: N, creep: 0.12 },
  { id: "point", who: "the merchant and the servant girl", why: "Along his arm to the one he blames.", join: { f: at(2, 7) - 8, n: 30 }, on: [2.72, 1.42, 1.84], size: 2.65, az: 4, el: 2, at: [0, 0.12], lens: N, creep: 0.1 },
  { id: "lock", who: "the merchant, shouting", why: "Into his face on the shout.", join: { f: at(2, 14) - 7, n: 14, ease: "lunge" }, on: up(RICH_AT, 1.62), size: 1.85, az: 16, el: -3, at: [0, 0.1], lens: N, blur: 2 },
  { id: "judge", who: "the judge", why: "Somebody bigger answers: a cut to the calmest man in town, the whole line behind him.", join: { cut: at(3) - 3 }, on: up(JUDGE1, 1.5), size: 2.6, az: -14, el: 0, at: [0, 0.12], lens: N, creep: 0.2 },
  { id: "you", who: "the judge and the merchant", why: "Round to the man he means by you.", join: { f: at(3, 8) + 2, n: 24 }, on: [2.16, 1.5, 2.4], size: 3.05, az: -27, el: 0, at: [0, 0.12], lens: N, creep: 0.1 },
  { id: "cook", who: "the cook, going into the dark tent", why: "The test begins, seen from where the line stands: the black way in.", join: { cut: at(4) - 3 }, on: [-2.55, 1.25, 0.5], size: 3.5, az: -74, el: 6, at: [0, 0.02], lens: W, creep: 0.25 },
  { id: "lean", who: "the market crowd", why: "What the tent sees: everybody leaning in at once.", join: { cut: at(4, 8) - 3 }, on: [-0.6, 1.35, 6.0], size: 3.9, az: 180, el: 4, at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "still", who: "the donkey", why: "The punchline of the silence is a face, so a cut.", join: { cut: at(4, 13) - 4 }, on: FACE, size: 1.9, az: 70, el: 1, at: [0, 0.06], lens: N, blur: 2, creep: 0.2 },
  { id: "side", who: "the whole tent from the side", why: "The machine in one picture: people go in on the left, nothing comes out on the right.", join: { cut: at(5) - 3 }, on: [-1.08, 1.75, 0], size: 8.5, az: -10, el: 4, at: [0, 0.0], lens: W, creep: 0.1 },
  { id: "side~yawn", who: "the donkey", why: "In on the only one who is not worried, in time for the yawn.", join: { f: at(5, 5) + 2, n: 28 }, on: FACE, size: 1.95, az: 52, el: 2, at: [0, 0.04], lens: N, blur: 1, creep: 0.12 },
  { id: "girl", who: "the servant girl", why: "Close behind her as she goes: now somebody we like is at stake.", join: { cut: at(6) - 3 }, on: (f) => { const p = WALK.girl.pos(Math.min(f, WALK.girl.b)); return [lp(p[0], -2.3, 0.2), 1.15, p[2] + 0.05]; }, size: 3.0, az: -66, el: 3, at: [0, 0.1], lens: N },
  { id: "ears", who: "the market crowd, ears covered", why: "Everybody is braced for the scream.", join: { cut: at(6, 6) - 2 }, on: [0.45, 1.35, 5.95], size: 3.9, az: 177, el: 3, at: [0, 0.12], lens: W, creep: 0.4 },
  { id: "nothing", who: "the donkey, chewing", why: "And the answer, closer than before.", join: { cut: at(6, 11) - 7 }, on: FACE, size: 1.5, az: 88, el: 0, at: [0, 0.04], lens: N, blur: 3, creep: 0.3 },
  { id: "stroll", who: "the merchant", why: "In and out in one unbroken shot, because he makes it look so easy.", join: { cut: at(7) - 3 }, on: (f) => { const p = f < WALK.richOut.a ? WALK.richIn.pos(f) : WALK.richOut.pos(f); return [lp(p[0], -2.6, 0.25), 1.2, p[2] + 0.05]; }, size: 3.3, az: -66, el: 3, at: [0, 0.1], lens: N },
  { id: "stroll~smile", who: "his smile", why: "In on the face of a man who thinks he has won.", join: { f: at(7, 7) - 4, n: 26 }, on: up(RICH_OUT, 1.6), size: 1.75, az: -58, el: 0, at: [0, 0.1], lens: N, blur: 2, creep: 0.25 },
  { id: "broken", who: "the merchant and the donkey", why: "The two who are never worried, side by side, with the whole market behind them.", join: { cut: at(8) - 3 }, on: [1.1, 1.5, 0.4], size: 3.0, az: 152, el: 1, at: [0, 0.1], lens: N, blur: 1, creep: 0.16 },
  { id: "laugh", who: "the whole market, laughing", why: "Past him to everybody he has on his side.", join: { f: at(8, 7) - 4, n: 34 }, on: [2.35, 1.35, 5.95], size: 4.0, az: 172, el: 4, at: [0, 0.12], lens: W },
  { id: "deadpan", who: "the judge, the only one who is not laughing", why: "Back from the laughing crowd onto the one still face in it.", join: { f: at(9) - 8, n: 28 }, on: up(JUDGE2, 1.52), size: 2.15, az: 184, el: 0, at: [0, 0.12], lens: N, blur: 2, creep: 0.22 },
  { id: "row", who: "nine pairs of hands", why: "Along the line at the speed of the counting: one black pair after another.", join: { cut: at(10) - 3 }, on: (f) => [rowX(f), 1.28, 1.8], size: 2.9, az: 4, el: 2, at: [0, 0.08], lens: N },
  { id: "row~clean", who: "one clean pair", why: "The same move goes on and stops on the pair that is wrong. Only the hands: whose they are is the next line.", join: { f: at(10, 12) - 12, n: 26 }, on: [RICH_AT[0], 0.75, 2.0], size: 1.18, az: 0, el: 2, at: [0, 0], lens: N, creep: 0.3 },
  { id: "row~who", who: "the merchant", why: "Up from the hands to the face.", join: { f: at(10, 17) - 8, n: 22 }, on: up(RICH_AT, 1.5), size: 1.9, az: 6, el: 0, at: [0, 0.08], lens: N, blur: 2, creep: 0.2 },
  { id: "soot", who: "the judge in the tent, before it all began", why: "The one line of explanation as one picture, and it is another time: a cut.", join: { cut: at(11) - 3 }, on: [-1.2, 1.12, 0], size: 3.1, az: -10, el: 4, at: [0, 0.04], lens: W, creep: 0.16 },
  { id: "scared", who: "the merchant, alone in the tent with the tail", why: "The same place, the same tail, and what he really did in there.", join: { cut: at(11, 7) - 2 }, on: [-1.16, 1.15, 0], size: 3.05, az: 6, el: 3, at: [0, 0.04], lens: W, creep: 0.2 },
  { id: "run", who: "the merchant, running", why: "He goes, and the lens goes with him.", join: { cut: at(12) - 3 }, on: (f) => { const p = runPos(f); return [p[0] + 0.12, 1.2, p[2]]; }, size: 3.15, az: 16, el: 4, at: [0, 0.04], lens: N },
  { id: "run~gold", who: "his own gold on the stones", why: "Down with the coins to his boots.", join: { f: SPILL + 2, n: 24 }, on: [RUN.to[0], 1.0, RUN.to[2]], size: 2.75, az: 10, el: 9, at: [0, 0.02], lens: N, creep: 0.15 },
  { id: "pay", who: "the judge, the girl and the merchant", why: "They have caught up with him: the lens finds them beside him.", join: { f: at(13) - 10, n: 28 }, on: [5.6, 1.35, 4.3], size: 3.35, az: 6, el: 2, at: [0, 0.1], lens: N },
  { id: "pay~girl", who: "the girl and the bag of gold", why: "In on the one who gets it.", join: { f: at(13, 4) - 4, n: 34 }, on: [5.2, 1.35, 4.33], size: 2.45, az: -2, el: 1, at: [0, 0.1], lens: N, blur: 1 },
  { id: "tin", who: "the judge's wife and the cake tin", why: "That night, another place: a cut. She opens it.", join: { cut: at(14) - 3 }, on: [WIFE_AT[0] + 0.12, 1.32, WIFE_AT[2]], size: 2.7, az: 10, el: 5, at: [0, 0.08], lens: N, creep: 0.14 },
  { id: "tin~empty", who: "the empty tin", why: "Over the edge: crumbs.", join: { f: at(14, 8) - 6, n: 24 }, on: [TIN[0], 1.06, TIN[2] - 0.1], size: 1.75, az: 4, el: 27, at: [0, 0.0], lens: N },
  { id: "tin~who", who: "the wife and the judge", why: "Up to her face, and to the only other person in the house.", join: { f: at(14, 12) - 10, n: 24 }, on: [K[0] - 0.92, 1.5, WIFE_AT[2]], size: 2.35, az: 0, el: 1, at: [0, 0.12], lens: N, creep: 0.12 },
  { id: "innocent", who: "the judge, very proud", why: "He uses his own trick, so he gets his own picture: a cut.", join: { cut: at(15) - 3 }, on: up(JUDGE_K, 1.46), size: 2.45, az: -14, el: 0, at: [0, 0.1], lens: N, blur: 1, creep: 0.2 },
  { id: "innocent~in", who: "the judge, very proud", why: "Closer for the proudest word of his life.", join: { f: at(15, 5) - 4, n: 34 }, on: up(JUDGE_K, 1.5), size: 2.15, az: 8, el: -2, at: [0, 0.1], lens: N, blur: 2, creep: 0.2 },
  { id: "she", who: "the wife and the judge", why: "Back to her: she knows the trick better than he does.", join: { f: at(16) - 8, n: 26 }, on: [K[0] - 0.98, 1.48, WIFE_AT[2]], size: 2.2, az: 14, el: 1, at: [0, 0.12], lens: N, creep: 0.12 },
  { id: "loop", who: "the donkey at the kitchen window", why: "He freezes, and the lens goes past him to the window: the same bored face in the same place as in the first picture.", join: { f: at(16, 9), n: TOTAL - at(16, 9) - 1 }, on: FACE_K, size: 3.2, az: -6, el: 4, at: [0.52, 0.12], lens: W },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), man = (p: V3, w = 0.7, h = 2.1): Box => bx([p[0], p[1] + h / 2, p[2]], w, h), bust = (p: V3, y = 1.5, w = 0.6, h = 0.8): Box => bx([p[0], p[1] + y, p[2]], w, h), muzzle = bx([FACE[0], FACE[1] + 0.05, 0], 0.5, 0.75, 0.5);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: muzzle, "hook~line": bx([-0.95, 1.5, 1.62], 0.9, 0.9), gold: bx([3.42, 1.05, 1.86], 1.05, 2.0), point: bx([2.72, 1.35, 1.84], 1.0, 1.4), lock: bust(RICH_AT, 1.6, 0.7, 0.9), judge: bust(JUDGE1, 1.45, 0.7, 1.3), you: bx([2.25, 1.5, 2.35], 0.9, 1.1), cook: bx([-2.5, 1.0, 0.2], 0.9, 1.9), lean: bx([-0.6, 1.2, 6.0], 1.6, 1.7), still: muzzle, side: bx([-1.08, 1.3, 0], 3.7, 2.6), "side~yawn": muzzle,
  girl: (f) => { const p = WALK.girl.pos(Math.min(f, WALK.girl.b)); return man(p, 0.6, 1.9); }, ears: bx([0.5, 1.2, 5.95], 1.5, 1.6), nothing: muzzle, stroll: (f) => man(f < WALK.richOut.a ? WALK.richIn.pos(f) : WALK.richOut.pos(f), 0.7, 2.1), "stroll~smile": bust(RICH_OUT, 1.6, 0.6, 0.8), broken: bx([1.15, 1.5, 0.45], 0.9, 1.0), laugh: bx([2.35, 1.2, 5.95], 1.6, 1.7), deadpan: bust(JUDGE2, 1.5, 0.65, 1.0),
  row: (f) => bx([rowX(f), 1.25, 1.8], 0.9, 1.4), "row~clean": bx([RICH_AT[0], 0.94, 2.0], 0.5, 0.3), "row~who": bust(RICH_AT, 1.5, 0.75, 1.1), soot: bx([-1.2, 1.1, 0], 1.15, 1.8), scared: bx([-1.2, 1.1, 0], 1.15, 1.9), run: (f) => man(runPos(f), 0.9, 2.1), "run~gold": man(RUN.to, 0.8, 2.0), pay: bx([5.6, 1.3, 4.3], 1.5, 1.7), "pay~girl": bx([5.2, 1.35, 4.33], 0.95, 1.4),
  tin: bx([WIFE_AT[0] + 0.12, 1.25, WIFE_AT[2]], 0.9, 1.4), "tin~empty": bx([TIN[0], 0.98, TIN[2]], 0.5, 0.3), "tin~who": bx([K[0] - 0.92, 1.5, WIFE_AT[2]], 1.1, 0.95), innocent: bust(JUDGE_K, 1.45, 0.8, 1.0), she: bx([K[0] - 0.98, 1.48, WIFE_AT[2]], 1.05, 0.9), loop: bx([FACE_K[0], 1.55, FACE_K[2]], 0.5, 0.75),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
