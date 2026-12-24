// "Why She Watered a Rock Every Night": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-24.
// One place, one year: a cottage, a rock as big as the cottage, and a new road that ends at the rock. North (-z) is the town.
import { Box, LENS } from "../../shared/framing";
import { Exposure, Hit, Scene, V3, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { LAUGH, TOTAL, WORDS } from "./beats";
export { TOTAL, LAUGH };
export type { V3 };

/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---- the place (metres) ----
/** the rock: half width, height, half depth. The crack is the plane x = crackX(y, z), so the two halves fall open to the left and right of the road */
export const ROCK = { a: 1.95, h: 3.75, c: 1.85 }, HOUSE: V3 = [5.0, 0, -5.2], TREE: V3 = [-3.5, 0, -5.4], LAMP: V3 = [1.62, 0, 1.95], BARREL: V3 = [2.95, 0, 1.5], STATUE: V3 = [-3.7, 0, 5.2], CUT_X = 80, CUT_Y = 40;
export const ROAD = { w: 2.5, front: 2.35, back: -2.35 };
export const crackX = (y: number, z: number) => 0.075 * Math.sin(2.1 * y + 0.6) + 0.04 * Math.sin(4.7 * y + 1.3 * z) + 0.05 * Math.sin(1.7 * z + 1) + 0.016 * Math.sin(11 * y + 3 * z);
// ---- the people ----
export const LADY0: V3 = [0.84, 0, 2.52], MAYOR1: V3 = [-0.4, 0, 3.3], STRONG0: V3 = [-0.3, 0, 3.0], LADY_BARREL: V3 = [2.1, 0, 1.88];
/** the ladder against the front of the rock: foot, top; she stands u of the way up */
export const LADDER: [V3, V3] = [[0.44, 0, 3.05], [0.28, 3.7, 1.24]], rungAt = (u: number): V3 => [lp(LADDER[0][0], LADDER[1][0], u), lp(0, LADDER[1][1], u), lp(LADDER[0][2], LADDER[1][2], u)];
export const CLIMB = { a: at(8, 4) - 12, b: at(8, 8) + 2, u0: 0.4, u1: 0.74 }, STAND_U = CLIMB.u1;
export const MAYOR_YELL: V3 = [-2.0, 0, 3.7], BAG: V3 = [-0.62, 0, 2.3], MAYOR2: V3 = [-0.25, 0, 3.05], LADY2: V3 = [0.42, 0, 2.35], MAYOR3: V3 = [-0.98, 0, 3.0], LADY3: V3 = [0.95, 0, 3.0], LADY_ICE: V3 = [0.98, 0, 2.35], LADY_HOME: V3 = [5.05, 0, -2.75];
/** the last picture is the first one again, with the statue's plinth where the rock was */
export const LADY_END: V3 = [STATUE[0] + 0.84, 0, STATUE[2] + 1.5];
/** the six oxen, front pair first; yoked two and two on one rope that runs from the rock toward the lens */
export const OXEN: V3[] = [[-0.62, 0, 8.7], [0.62, 0, 8.7], [-0.6, 0, 6.6], [0.62, 0, 6.6], [-0.62, 0, 4.5], [0.6, 0, 4.5]];

// ---- what happens when ----
const mv = (a: V3, b: V3, f0: number, f1: number) => (f: number): V3 => { const k = c01((f - f0) / (f1 - f0)), e = 0.16, q = k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e); return [lp(a[0], b[0], q), lp(a[1], b[1], q), lp(a[2], b[2], q)]; };
/** line 3: the mayor marches up his own road. line 13: he comes again at night. line 19: she walks up to the statue. line 11: the boy with the bag */
export const M_WALK = { a: at(3) - 8, b: at(4) - 14 }, mayorWalk = mv([-0.7, 0, 9.6], MAYOR1, M_WALK.a, M_WALK.b);
export const N_WALK = { a: at(13) - 8, b: at(13, 12) + 2 }, nightWalk = mv([-4.7, 0, 5.6], MAYOR2, N_WALK.a, N_WALK.b);
export const E_WALK = { a: at(19) - 6, b: at(19, 5) }, endWalk = mv([LADY_END[0] + 1.75, 0, LADY_END[2] + 0.1], LADY_END, E_WALK.a, E_WALK.b);
export const B_WALK = { a: at(11, 6) - 16, b: at(11, 10) }, boyWalk = mv([-2.15, 0, 3.0], [BAG[0] - 0.42, 0, BAG[2] + 0.3], B_WALK.a, B_WALK.b);
/** the hammer: two blows. The first one only rings; on "snaps" the head flies off */
export const HAMMER = { hit1: at(5, 5) + 6, hit2: at(5, 9), land: at(5, 11) + 8 };
export const ROPE = { pull: at(6), snap: at(6, 8) };
/** the crack: the bang, the tremble, the fall, the landing */
export const CRACK = { bang: at(16), fall: at(16, 3) - 2, land: at(16, 6) + 3 };
export const DAWN = { f: CRACK.land + 3, n: 22 };
export const TEAR = at(18, 1) + 3, UNVEIL = at(18, 13) - 2;
/** the day-by-day of line 12: three suns go over */
export const DAYS = { a: at(12, 3) - 3, b: at(12, 6) + 6 };
/** how far each half has tipped, radians, and slid outward, metres. s = which half (a hair apart, so they don't move like one thing) */
export const openAt = (f: number, s: number): { th: number; dx: number; shake: number } => {
  const { bang, fall, land } = CRACK; if (f >= at(17) - 2 && f < at(17, 13)) { /* the cutaway: not in the picture */ }
  if (f < bang) return { th: lp(0.0022, 0.009, sm(f / (bang - 60)) ** 2.2), dx: 0, shake: 0 };
  const L = land + (s > 0 ? 2 : 0), th0 = 0.036, TH = s > 0 ? 0.6 : 0.65, DX = s > 0 ? 0.95 : 0.98;
  if (f < fall) return { th: lp(0.009, th0, 1 - Math.exp(-(f - bang) / 1.6)), dx: 0, shake: 0.02 * Math.exp(-(f - bang) / 7) + 0.004 };
  const u = c01((f - fall) / (L - fall)), k = u ** 2.4; if (u < 1) return { th: lp(th0, TH, k), dx: DX * u ** 1.6, shake: 0.004 * (1 - u) };
  const d = f - L; return { th: TH - 0.05 * Math.exp(-d / 5) * Math.abs(Math.sin(d * 0.55)), dx: DX, shake: 0 };
};

const N = LENS.normal, T = LENS.tele, HOOK_AZ = -25;
const hook = (p: V3): V3 => [p[0] - 0.19, 0.86, p[2] - 0.1];
const HITS: Hit[] = [[HAMMER.hit1, 0.35], [HAMMER.hit2, 0.55], [ROPE.snap, 0.5], [CRACK.bang, 1.1], [CRACK.land, 0.9], [CRACK.land + 2, 0.6]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "the old lady with her watering can", why: "The strangest picture of the story, already moving: she waters stone as lovingly as a flower.", on: hook(LADY0), size: 2.35, az: HOOK_AZ, el: 1, at: [0, 0.04], lens: N, blur: 1, creep: 0.16 },
  { id: "size", who: "the rock next to her cottage", why: "The joke in one move: the lens backs off and the grey wall behind her turns out to be a rock as big as her house.", join: { f: at(2) - 6, n: 54 }, on: [1.2, 1.2, -0.6], size: 12.2, az: -23, el: 5, at: [0, 0.0], lens: N },
  { id: "road", who: "the mayor on his new road", why: "What is at stake: a brand new road that runs straight into her rock, and the man who wants it out of the way. We walk up it behind him.", join: { cut: at(3) - 2 }, on: (f) => { const p = mayorWalk(f); return [p[0] * 0.6 + 0.12, 1.35, p[2] - 0.6]; }, size: 5.6, az: 5, el: 11, at: [0, -0.06], lens: N },
  { id: "deal", who: "the mayor and the old lady", why: "The threat. Both in one frame, the small one and the big one, and the rock between them.", join: { f: at(4) - 26, n: 26 }, on: [0.2, 1.12, 2.95], size: 3.6, az: -12, el: 0, at: [0, 0.12], lens: N, blur: 1 },
  { id: "mine", who: "the mayor", why: "\"Or your house is mine\": come in on the face that wants it.", join: { f: at(4, 6) - 6, n: 26 }, on: [MAYOR1[0] + 0.12, 1.5, MAYOR1[2]], size: 2.0, az: -6, el: -2, at: [0, 0.1], lens: N, blur: 2 },
  { id: "hammer", who: "the strongman", why: "First failure, from the side, so both blows can be read: one rings, the second breaks the hammer and not the rock.", join: { cut: at(5) - 3 }, on: [-0.2, 1.36, 2.56], size: 3.75, az: -76, el: 2, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "oxen", who: "six oxen on one rope", why: "Second failure, bigger: they pull straight at us, stacked up in depth, with the rock behind them that does not care.", join: { cut: at(6) - 3 }, on: [-0.12, 0.95, 6.2], size: 6.4, az: 6, el: 10, at: [0, 0.02], lens: T, creep: 0.12 },
  { id: "still", who: "the rock, and a small bird on top of it", why: "Over the fallen oxen to the thing they were pulling: nothing has moved, and a bird has sat down on it.", join: { f: end(6) - 2, n: 26 }, on: [0.1, 2.75, 0.8], size: 4.4, az: 10, el: 4, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "refill", who: "the old lady at the rain barrel", why: "Her whole answer to all of it: the lens finds her round the side, filling her can.", join: { f: at(7, 6) - 10, n: 24 }, on: [2.42, 0.84, 1.8], size: 2.6, az: 4, el: 3, at: [0, 0.06], lens: N, blur: 2 },
  { id: "climb", who: "the old lady on her ladder", why: "Every night, the same climb: hand, foot, hand, foot, with a full can.", join: { cut: at(8) - 3 }, on: (f) => { const u = lp(CLIMB.u0, CLIMB.u1, sm((f - CLIMB.a) / (CLIMB.b - CLIMB.a))), p = rungAt(u); return [0.15, p[1] + 0.78, p[2] - 0.36]; }, size: 3.0, az: -72, el: 5, at: [0, 0.04], lens: N, blur: 1 },
  { id: "crack", who: "the thin crack", why: "The one clue, close: all of the water goes into one thin line in the stone.", join: { f: at(8, 12) - 6, n: 26 }, on: [0.06, 3.05, 1.22], size: 1.12, az: -30, el: 34, at: [0, 0.02], lens: N, blur: 2 },
  { id: "yell", who: "the mayor, laughing", why: "The town's opinion in one face. He yells up to her on the ladder, past the lens.", join: { cut: LAUGH - 5 }, on: [MAYOR_YELL[0] + 0.05, 1.38, MAYOR_YELL[2]], size: 2.35, az: 24, el: -3, at: [0, 0.06], lens: N, blur: 2, creep: 0.07 },
  { id: "little", who: "the old lady, up on the ladder", why: "Two words, close, and a smile that knows more than we do.", join: { cut: at(10) - 3 }, on: [rungAt(STAND_U)[0] - 0.02, rungAt(STAND_U)[1] + 0.98, rungAt(STAND_U)[2]], size: 1.34, az: -16, el: -4, at: [0, 0.1], lens: N, blur: 3, creep: 0.2 },
  { id: "town", who: "the whole town, laughing", why: "Bigger: now it is everybody, and she stands above them on her ladder and pours.", join: { cut: at(11) - 3 }, on: [0, 1.55, 4.9], size: 5.7, az: 2, el: 2, at: [0, -0.02], lens: T, creep: 0.2 },
  { id: "food", who: "a boy with a bag of plant food", why: "The joke lands on the rock itself: plant food, put down like flowers.", join: { cut: at(11, 6) - 4 }, on: [BAG[0] - 0.2, 0.74, BAG[2] + 0.1], size: 2.3, az: -4, el: 5, at: [0, 0.08], lens: N, blur: 2, creep: 0.12 },
  { id: "days", who: "the rock, while the year runs out", why: "Time against her: the tree empties, three suns go over, and the rock and the small figure stay where they are.", join: { cut: at(12) - 3 }, on: [-0.45, 1.6, -0.4], size: 11, az: 4, el: 5, at: [0, 0.0], lens: N },
  { id: "still2", who: "the rock, still there", why: "And in again, slowly, on the thing that has not moved.", join: { f: at(12, 7) - 4, n: 44 }, on: [0.36, 1.35, 0.6], size: 7.4, az: -20, el: 3, at: [0, 0.0], lens: N },
  { id: "march", who: "the mayor with the papers", why: "The last night: we go with him, out of the dark, to her door.", join: { cut: at(13) - 3 }, on: (f) => { const p = nightWalk(f); return [p[0] + 0.1, 1.2, p[2]]; }, size: 3.0, az: 70, el: 1, at: [0, 0.08], lens: N, blur: 1 },
  { id: "sign", who: "the mayor and the old lady at the rock", why: "Both in one frame again, as at the start, only closer: his pen, her calm.", join: { f: at(13, 12) - 8, n: 26 }, on: [-0.12, 1.08, 2.84], size: 3.4, az: 34, el: 0, at: [0, 0.1], lens: N, blur: 1 },
  { id: "listen", who: "the old lady", why: "The quiet before it: her face, one finger, and nothing else.", join: { f: at(15) - 8, n: 22 }, on: [LADY2[0] - 0.02, 1.0, LADY2[2]], size: 1.28, az: 22, el: 0, at: [0, 0.1], lens: N, blur: 3, creep: 0.1 },
  { id: "bang", who: "the rock, square on", why: "The payoff needs a still, square picture: the line down the middle, then two halves.", join: { cut: CRACK.bang - 1 }, on: [0, 1.5, 0.4], size: 7.6, az: 0, el: 4, at: [0, 0.0], lens: N, creep: 0.06 },
  { id: "halves", who: "the two halves", why: "Give it room as it goes: back off so that both halves land inside the picture, with the road between them.", join: { f: CRACK.fall - 8, n: 26 }, on: [0, 1.4, 0.4], size: 10.4, az: 0, el: 4, at: [0, 0.0], lens: N },
  { id: "through", who: "the road between the halves", why: "Night turns into morning while the dust comes down, and the lens drives through: the road runs straight to the town.", join: { f: at(16, 10) - 9, n: 48 }, mark: "time", on: [0, 1.5, -4.2], size: 5.4, az: 0, el: 1.5, at: [0, 0.02], lens: N },
  { id: "inside", who: "the inside of the crack", why: "The one line of explanation as one picture that changes: water runs in, turns white, and shoves the stone apart, night after night.", join: { cut: at(17) - 3 }, on: [CUT_X, CUT_Y + 1.36, 0], size: 1.95, az: 0, el: 2, at: [0, 0.02], lens: N, creep: 0.12 },
  { id: "ice", who: "the old lady at the icy face of the rock", why: "Back to her: she pats the ice that did the work.", join: { cut: at(17, 12) - 2 }, on: [1.5, 1.05, 1.7], size: 4.1, az: -36, el: 9, at: [0, 0.02], lens: N, creep: 0.12 },
  { id: "keeps", who: "the old lady and her house", why: "In front of her own door, the papers go in two.", join: { cut: at(18) - 3 }, on: [LADY_HOME[0], 1.12, LADY_HOME[2]], size: 3.0, az: 32, el: 1, at: [0, 0.04], lens: N, creep: 0.25 },
  { id: "credit", who: "the mayor, taking a bow", why: "Spring, and of course it was all his idea.", join: { cut: at(18, 4) - 3 }, on: [0, 1.3, 3.2], size: 3.9, az: 0, el: -1, at: [0, 0.06], lens: N, creep: 0.2 },
  { id: "statue", who: "a giant stone mayor, and the small real one", why: "Vanity to scale: the sheet comes off a stone mayor twice his size, in the same pose.", join: { cut: at(18, 10) - 4 }, on: [STATUE[0] + 0.5, 2.35, STATUE[2] + 0.4], size: 7.0, az: 9, el: -3, at: [0, 0.0], lens: N, creep: 0.14 },
  { id: "again", who: "the old lady, on her way to the statue", why: "Evening: a small figure with a watering can walks up to all that stone.", join: { cut: at(19) - 4 }, on: [STATUE[0] + 0.5, 2.05, STATUE[2] + 0.6], size: 6.0, az: -21, el: -1, at: [0, 0.0], lens: N },
  { id: "loop", who: "the old lady with her watering can", why: "The first picture again, with the mayor's plinth where the rock was: line 1 finishes the sentence.", join: { f: at(19, 2) - 2, n: TOTAL - 3 - at(19, 2) }, on: hook(LADY_END), size: 2.35, az: HOOK_AZ, el: 1, at: [0, 0.04], lens: N, blur: 1 },
] };
/** which picture of a frame stands in the old light and which in the new one, while night turns into morning */
export const dawnAt = (f: number) => c01((f - DAWN.f) / DAWN.n);
export const shutterAt = (f: number): Exposure[] => (f > DAWN.f && f < DAWN.f + DAWN.n ? Array.from({ length: 8 }, (_, i) => ({ t: f + i / 8 })) : shutter(SCENE, f));
export const cam = (f: number) => camera(SCENE, f);

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: startOf(s), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), lady = (p: V3): Box => bx([p[0], p[1] + 0.76, p[2]], 0.6, 1.5), head = (p: V3, y: number): Box => bx([p[0], p[1] + y, p[2]], 0.55, 0.6), man = (p: V3, w = 0.8): Box => bx([p[0], 1.12, p[2]], w, 2.24);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: lady(LADY0), size: bx([0, 1.85, 0], 3.7, 3.7, 3), road: (f) => man(mayorWalk(f)), deal: bx([0.2, 1.1, 2.95], 1.6, 2.1), mine: bx([MAYOR1[0], 1.62, MAYOR1[2]], 0.8, 1.1), hammer: man(STRONG0), oxen: bx([0, 0.85, 7.6], 1.95, 1.5, 2.4), still: bx([0, 2.9, 0.6], 1.9, 1.9), refill: lady(LADY_BARREL),
  climb: (f) => { const p = rungAt(lp(CLIMB.u0, CLIMB.u1, sm((f - CLIMB.a) / (CLIMB.b - CLIMB.a)))); return lady(p); }, crack: bx([0.04, 3.05, 1.3], 0.2, 0.5), yell: bx([MAYOR_YELL[0], 1.55, MAYOR_YELL[2]], 0.95, 1.3), little: head(rungAt(STAND_U), 1.0), town: bx([0, 1.0, 5.2], 2.3, 2.0), food: bx([BAG[0] - 0.15, 0.62, BAG[2]], 1.05, 1.2),
  days: bx([0, 1.85, 0], 3.7, 3.7, 3), still2: bx([0, 1.9, 0.6], 2.6, 3.4), march: (f) => man(nightWalk(f)), sign: bx([0.06, 1.1, 2.7], 1.0, 2.2, 1.0), listen: head(LADY2, 1.0), bang: bx([0, 1.85, 0], 3.4, 3.7), halves: bx([0, 1.9, 0.4], 4.6, 3.6), through: bx([0, 1.4, -8], 1.6, 2.2), inside: bx([CUT_X, CUT_Y + 1.35, 0.2], 0.7, 1.2, 0.1), ice: lady(LADY_ICE), keeps: lady(LADY_HOME), credit: man([0, 0, 3.4], 1.0), statue: bx([STATUE[0], 2.2, STATUE[2]], 2.0, 4.3), again: bx([STATUE[0], 2.2, STATUE[2]], 1.5, 4.0), loop: lady(LADY_END),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: arriveOf(s), box: BOXES[s.id] }));
