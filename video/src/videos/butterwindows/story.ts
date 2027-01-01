// "Why She Buttered the King's Windows": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2027-01-01 (only its pauses shortened).
// Places, far apart: the palace hall with its outer wall (H, at 0), the village (V), a kitchen nook (K), three rooms in a row (R), a bathroom of today (B).
// The maid works at the windows on the right wall (x = +2.52) and we watch her from OUTSIDE, through the glass. The arrows that matter are in the back wall, round the throne.
import { Box, LENS } from "../../shared/framing";
import { Hit, Jolt, Scene, V3, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
export { TOTAL };
export type { V3 };

/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ---------------- the hall (metres): long in z, the throne at the far end, its back wall has two tall windows and a round one ----------------
export const H = { w: 2.4, z0: -8.2, z1: 7, h: 6.5, t: 0.3 };
/** where the glass is */
export const GX = H.w + 0.12, GZ = H.z0 - 0.12;
/** the side windows: middle along z; half width, sill, where the arch begins */
export const WZ = [-5.3, -3.4, -1.5, 0.4, 2.3], SW = { hw: 0.62, y0: 0.72, y1: 2.5 };
/** the back windows: middle along x; the round one over the throne */
export const BX = 1.62, BW = { hw: 0.64, y0: 0.95, y1: 2.75 }, RW = { y: 4.6, r: 0.74 };
/** dais: two steps; the throne; where the king's feet are */
export const DAIS = { z: -5.75, h: 0.36 }, CHAIR: V3 = [0, DAIS.h, -7.25], KING: V3 = [0, DAIS.h, -6.88], SEAT = 0.56;
/** the floor under a point of the hall, steps included */
export const floorAt = (x: number, z: number) => (z < DAIS.z - 0.34 ? DAIS.h : z < DAIS.z ? DAIS.h / 2 : 0);
/** the two long tables of the feast: middle x, width, height, from z to z */
export const TABLE = { x: 1.5, w: 0.62, h: 0.68, a: -4.6, b: 4.4 };
/** how high the arrows are */
export const AY = 1.17, BY = 2.05;
// ---------------- the other places ----------------
export const V: V3 = [200, 0, 0], K: V3 = [260, 0, 0], R: V3 = [300, 0, 0], B: V3 = [340, 0, 0];
/** the palace over the village: its foot, and the one lit window */
export const CASTLE: V3 = [V[0] + 0.5, 7.2, -46], LITWIN: V3 = [V[0] + 0.5, 15.4, -42.9];
/** three rooms side by side: the middle of each */
export const BAY = [0, 2.9, 5.8].map((x) => R[0] + x), MIRROR: V3 = [B[0], 1.55, -1.0];

// ---------------- what happens when ----------------
/** who stands at which window, seen from outside: her feet (on a footstool nobody sees, so that the line stays under her chin) */
export const HER = (i: number): V3 => [1.94, 0.17, WZ[i] - 0.16];
export const WIPE1 = { a: at(3) - 2, b: at(3, 4) }, CLINK = [at(2, 2), at(2, 4) + 2, at(11, 0) + 4, at(11, 5), at(13, 3)], POUND = at(2, 1);
export const CAPUP = at(7, 4) + 2, SNOWS = at(9, 2) - 4, WALK = { a: at(9) + 8, b: at(9, 9) + 4 };
/** from night 3 on, one long pass along the wall: where the lens is, along z */
export const passZ = (f: number) => lp(WZ[3], WZ[0] + 0.6, sm((f - WALK.a) / (WALK.b - WALK.a)));
export const ENTER = at(10) - 4, FLIP = at(12, 1) + 4, LID = at(12, 4), POPKC = at(12, 5), UPCH = at(12, 7) - 4, DROPCH = at(12, 10) - 7;
/** when each window goes white: back left, back right, round; side windows follow */
export const FOG = { left: at(15) - 2, right: at(15, 2) - 4, round: at(15, 4) - 2, side: (i: number) => at(15, 1) + 6 * (4 - i) };
/** the strokes of the three arrows round the throne: start and end of the drawing */
export const DRAW = { left: [at(16, 4) - 4, at(17, 1) + 2], right: [at(17, 2) - 2, at(17, 3) + 12], round: [at(17, 4), at(17, 7)], side: [at(17, 3), at(17, 6)] } as const;
export const WIPE2 = { a: at(18, 3) + 1, b: at(18, 5) + 6, back: at(18, 6) + 2 }, MACRO = { rag: at(19, 2) - 2, off: at(19, 6), drops: at(19, 9) - 4 };
export const TURN = at(20, 2) - 1, GLINT = at(20, 8), RISE = { a: at(23) - 1, b: at(23, 2) + 5 }, BURST = at(23, 3), BREATH = at(25, 1) + 2, SMILE = at(25, 4) - 2, MIST = at(26) - 4, GRIN = at(26, 3) - 2;

const N = LENS.normal, W = LENS.wide, P = LENS.portrait;
const HITS: Hit[] = [[POUND, 0.35], [at(2, 2), 0.3], [at(2, 4), 0.45], [at(7), 0.3], [at(8, 2), 0.5], [FLIP + 9, 0.3], [DROPCH + 7, 0.6], [at(18), 0.3], [at(18, 2), 0.5]], JOLTS: Jolt[] = [[BURST, 1.9, 1], [BURST + 15, 1.2, -1]];
/** the first picture; the last one comes back to it */
const FIRST = { on: [2.1, 1.42, -3.66] as V3, size: 1.88, az: 46, el: 1, at: [-0.1, 0.13] as [number, number], lens: W };
const headK: V3 = [0, 1.72, KING[2]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, jolts: JOLTS, shots: [
  { id: "hook", who: "her calm face, a buttered finger on the glass, the king furious behind her", why: "Somebody butters a window while a king rages: the whole conflict through one pane of glass.", ...FIRST, creep: 0.06 },
  { id: "hook~king", who: "the king on his chair", why: "Past her shoulder and into his face as he explodes; he has the first line.", join: { f: at(2) - 10, n: 17, ease: "lunge" }, on: headK, size: 2.3, az: 12, el: 0, at: [0, 0.12], lens: N, creep: 0.15 },
  { id: "wipe", who: "her, wiping the glass towards us", why: "Back outside: a cut to the answer, she simply does it, and the pane shines.", join: { cut: at(3) - 2 }, on: [2.3, 1.36, -3.44], size: 1.85, az: 76, el: 1, at: [0, 0.06], lens: N, creep: 0.18 },
  { id: "village", who: "an empty chest, sad villagers, the palace with one lit window", why: "What is at stake, and where the gold went, in one tall picture.", join: { cut: at(4) - 2 }, on: [V[0], 1.35, 0], size: 4.5, az: 3, el: -6, at: [0, -0.28], lens: W, creep: 0.12 },
  { id: "knows", who: "her face at that window, her eyes on the king", why: "The lens flies into the one lit window and comes out of hers: she is the one who knows.", join: { cut: at(4, 7) + 2, via: { kind: "through", out: 12, in: 15, from: { on: LITWIN, size: 2.2, az: 0, el: 0 }, to: { on: [GX, 1.5, WZ[1]], size: 0.9, az: 72, el: 0 } } }, on: [2.0, 1.48, -3.6], size: 1.78, az: 46, el: 1, at: [-0.16, 0.12], lens: W, creep: 0.1 },
  { id: "knows~word", who: "small her, big him", why: "Round her until he sits right beside her head: her word against his.", join: { f: at(5) - 2, n: 30 }, on: [1.98, 1.5, -3.6], size: 1.9, az: 46, el: -4, at: [-0.2, 0.06], lens: W, creep: 0.12 },
  { id: "next", who: "her at the next window", why: "The next night is only one window further: the lens slides along the wall with her habit.", join: { f: at(6) - 3, n: 30 }, mark: "slide", on: [2.25, 1.4, WZ[2] - 0.08], size: 1.85, az: 70, el: 1, at: [0, 0.06], lens: N },
  { id: "lock", who: "the king giving an order", why: "He has the line, so we are on his face.", join: { cut: at(7) - 2 }, on: headK, size: 2.15, az: -14, el: -3, at: [0, 0.12], lens: N, creep: 0.2 },
  { id: "cap", who: "her, lifting her cap beside the locked cupboard", why: "The order is carried out and is already useless: lock and butter in one picture.", join: { cut: at(7, 4) - 3 }, on: [K[0], 1.5, 0], size: 1.8, az: -4, el: 2, at: [0, 0.05], lens: N, creep: 0.25 },
  { id: "order", who: "the king, angrier and closer", why: "The same man, one step further.", join: { cut: at(8) - 2 }, on: headK, size: 2.05, az: 15, el: -5, at: [0, 0.12], lens: N, creep: 0.25 },
  { id: "guard", who: "the guard eating the butter while she draws", why: "The guard is at the window, as ordered, and that is the joke: two people in one pane.", join: { cut: at(8, 3) - 2 }, on: [2.2, 1.45, WZ[3]], size: 1.95, az: 82, el: 1, at: [0, 0.06], lens: N },
  { id: "snow", who: "window after window, she is at each of them", why: "A whole autumn in one pass along the wall: the snow starts while we move.", join: { f: at(9) - 1, n: 24 }, mark: "time", on: (f) => [2.4, 1.72, passZ(f)], size: 3.0, az: 80, el: 2, at: [0, 0.02], lens: N },
  { id: "snow~palace", who: "the silent palace, every pane clean", why: "Back until all the windows are in the picture: nobody would see a thing.", join: { f: at(9, 9) + 2, n: 34 }, on: [2.4, 3.9, -4.4], size: 12.8, az: 55, el: -3, at: [0, -0.04], lens: W },
  { id: "feast", who: "the crowd streaming in, the king with open arms on his chair", why: "The place turns from cold blue to gold: the bigger question starts here.", join: { cut: at(10) - 2 }, on: [0, 1.75, -5.0], size: 7.2, az: 0, el: 9, at: [0, 0.06], lens: W, creep: 0.25 },
  { id: "feast~dare", who: "the king's grin", why: "Over the heads to the man who is so sure of himself.", join: { f: at(10, 6) - 2, n: 24 }, on: headK, size: 2.35, az: -6, el: -2, at: [0, 0.1], lens: N, creep: 0.16 },
  { id: "beds", who: "a mattress going up", why: "He waves them off to the side and the lens is thrown after them.", join: { cut: at(12) - 1, via: { kind: "whip", out: 7, in: 8, yaw: 62 } }, on: [BAY[0], 1.1, -0.5], size: 2.95, az: 0, el: 5, at: [0, 0.04], lens: N },
  { id: "beds~barrels", who: "barrels, and KC in one of them", why: "Through the wall into the next room, as fast as they search.", join: { f: at(12, 4) - 6, n: 15 }, on: [BAY[1], 1.1, -0.5], size: 2.95, az: 0, el: 6, at: [0, 0.04], lens: N },
  { id: "beds~chimney", who: "a man in the chimney", why: "And the next: the last place anybody would think of.", join: { f: at(12, 7) - 6, n: 15 }, on: [BAY[2], 1.12, -0.5], size: 2.8, az: 0, el: 4, at: [0, 0.04], lens: N },
  { id: "tea", who: "her with the teapot, the king small behind her", why: "Everybody has given up and she is calm: the question of the second half is her smile.", join: { cut: at(13) - 2 }, on: [0.1, 1.38, -2.6], size: 1.8, az: 5, el: 1, at: [0, 0.07], lens: N, creep: 0.12 },
  { id: "cups", who: "cup after cup, steam over all of them", why: "From her pot down to the table: two hundred of them.", join: { f: at(14) - 3, n: 26 }, on: (f) => [1.5, 0.95, lp(-1.2, -2.3, c01((f - at(14)) / 60))], size: 1.5, az: -24, el: 15, at: [0, 0.0], lens: N },
  { id: "cups~cold", who: "the frosty window", why: "The steam goes up and so do we: to the cold glass.", join: { f: at(14, 4) - 4, n: 26 }, on: [GX - 0.1, 1.75, WZ[1]], size: 2.3, az: -58, el: 4, at: [0, 0.02], lens: N },
  { id: "white", who: "the windows round the throne", why: "Out to the whole end of the hall, because it happens one by one, all over.", join: { f: at(15) - 4, n: 28 }, on: [0, 2.4, GZ], size: 8.0, az: 0, el: 0, at: [0, 0], lens: W },
  { id: "line", who: "a dark line growing in the white", why: "In on the one thing that moves: nobody is there.", join: { f: at(16) + 2, n: 30 }, on: [-BX, BY, GZ], size: 2.1, az: -6, el: 1, at: [0, 0.08], lens: P },
  { id: "another", who: "the king between two arrows", why: "Past his face to the other side: he sees it at the same moment as we do.", join: { f: at(17, 2) - 3, n: 22 }, on: [0.84, 1.85, -7.4], size: 4.5, az: -4, el: 0, at: [0, 0.06], lens: N },
  { id: "all", who: "every arrow in the hall and the chair in the middle", why: "The big picture of the story: from the left, from the right, from above.", join: { f: at(17, 4) + 1, n: 28 }, on: [0, 2.4, GZ], size: 7.9, az: 0, el: 0, at: [0, 0], lens: W, creep: 0.1 },
  { id: "again", who: "the king, the same order as in line 2", why: "Same words, same angle: this time he is afraid.", join: { cut: at(18) - 2 }, on: headK, size: 2.1, az: 12, el: 0, at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "patch", who: "a white window; her cloth opens a hole and her face looks out", why: "From the cold side: the only way to see the white open and close again.", join: { cut: at(18, 3) - 2 }, on: [GX - 0.2, 1.42, WZ[0]], size: 1.95, az: 84, el: 1, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "patch~grease", who: "the shine that the cloth leaves behind", why: "All the way in: the reason is as thin as a fingerprint.", join: { f: at(19) - 4, n: 24 }, on: [GX + 0.02, AY, WZ[0]], size: 0.62, az: 88, el: 0, at: [0, 0.1], lens: P, creep: 0.08 },
  { id: "heads", who: "the crowd turning its heads to us", why: "Seen from the chair: now everybody looks at the one thing nobody looked at.", join: { cut: at(20) - 2 }, on: [0, 1.25, -2.2], size: 2.9, az: 180, el: 7, at: [0, 0.1], lens: W, creep: 0.25 },
  { id: "chair", who: "the chair under the king, a coin in the seam", why: "What they see: him, and what he sits on.", join: { cut: at(20, 5) - 1 }, on: [0, 1.2, KING[2]], size: 2.75, az: -18, el: 1, at: [0, 0.0], lens: N, creep: 0.14 },
  { id: "chair~sweat", who: "his face", why: "Up to the man who has understood it too.", join: { f: at(21) - 2, n: 30 }, on: headK, size: 1.95, az: -7, el: 1, at: [0, 0.1], lens: N, creep: 0.1 },
  { id: "please", who: "her, calm, in front of him", why: "The one who could not say it says it, in two words.", join: { cut: at(22) - 2 }, on: [0.02, 1.42, -4.3], size: 1.5, az: 176, el: 0, at: [0, 0.08], lens: N },
  { id: "gold", who: "the king on his feet, the seat bursting behind him", why: "The payoff, whole and from the front.", join: { cut: at(23) - 2 }, on: [0, 1.5, -6.6], size: 3.3, az: 7, el: -2, at: [0, 0.02], lens: N },
  { id: "gold~flood", who: "gold running down the steps to the lens", why: "We have to step back from it: the biggest movement of the film.", join: { f: BURST + 4, n: 30 }, on: [0, 1.25, -5.5], size: 4.1, az: 0, el: 5, at: [0, 0.0], lens: N },
  { id: "cleaner", who: "the king in an apron, wiping the glass towards us", why: "The same place outside the window, by daylight, with somebody else behind the glass.", join: { cut: at(24) - 2 }, on: [2.3, 1.42, WZ[2] - 0.1], size: 2.0, az: 82, el: 1, at: [0, 0.06], lens: N },
  { id: "cleaner~breath", who: "her breath on the pane, a smiley, his face behind it", why: "Closer, for the last word of the story.", join: { f: at(25) - 4, n: 24 }, on: [2.35, 1.45, WZ[2] + 0.0], size: 1.95, az: 84, el: 1, at: [0, 0.08], lens: N, creep: 0.1 },
  { id: "mirror", who: "a bathroom mirror going white, a smiley in it", why: "Out of the tale and into the viewer's own bathroom.", join: { cut: at(26) - 2 }, on: [MIRROR[0], MIRROR[1], MIRROR[2]], size: 1.75, az: 0, el: 0, at: [0, 0.08], lens: N, creep: 0.25 },
  { id: "loop", who: "the first picture again", why: "Into the white of his mirror and out of the white of her window: the next one is drawing already.", join: { cut: at(27, 1) - 1, via: { kind: "through", out: 11, in: 15, from: { on: [MIRROR[0], MIRROR[1] + 0.05, MIRROR[2]], size: 0.2, az: 0, el: 0 }, to: { on: [GX, 1.5, -3.3], size: 0.24, az: 58, el: 0 } } }, ...FIRST },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);
/** the light: hall = the lens is inside by candlelight, out = outside at night, frost = outside on a winter night, day = a winter morning outside, and the other places */
export type Mood = "hall" | "out" | "frost" | "day" | "village" | "kitchen" | "rooms" | "bath";
export const moodAt = (id: string, f: number): Mood => { const b = id.split("~")[0]; if (id === "hook~king" && f < at(2) - 4) return "out"; return ["hook", "wipe", "knows", "next", "guard", "loop"].includes(id.split("~").length > 1 && b === "hook" ? "-" : b) ? "out" : ["snow", "patch"].includes(b) ? "frost" : b === "cleaner" ? "day" : b === "village" ? "village" : b === "cap" ? "kitchen" : b === "beds" ? "rooms" : b === "mirror" ? "bath" : "hall"; };

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), her = (i: number, h = 0.8): Box => bx(up(HER(i), 1.22), 0.34, h, 0.34), kingB = (h = 1.3): Box => bx([0, 1.55, KING[2]], 0.95, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: her(1, 0.7), "hook~king": kingB(), wipe: her(1), village: bx([V[0], 1.05, 0], 1.9, 1.2), knows: her(1, 0.7), "knows~word": her(1, 0.7), next: her(2), lock: kingB(1.2), cap: bx([K[0], 1.45, 0], 0.7, 1.1), order: bx([0, 1.55, KING[2]], 0.9, 1.0), guard: bx([2.0, 1.4, WZ[3]], 0.5, 1.0, 0.9), snow: (f) => bx([2.4, 1.6, passZ(f)], 0.3, 1.8, 1.1), "snow~palace": bx([2.4, 2.2, -3.4], 0.3, 3.2, 3.0),
  feast: bx([0, 1.5, -6.6], 1.5, 2.2), "feast~dare": kingB(), beds: bx([BAY[0], 1.05, -0.6], 1.3, 1.7), "beds~barrels": bx([BAY[1], 1.05, -0.6], 1.25, 1.6), "beds~chimney": bx([BAY[2], 1.1, -0.6], 1.2, 1.7), tea: bx([0.05, 1.35, -2.6], 0.75, 0.8), cups: bx([1.5, 0.78, -2.0], 0.5, 0.3), "cups~cold": bx([GX, 1.7, WZ[1]], 0.1, 1.5, 1.0), white: bx([0, 2.9, GZ], 3.9, 4.6), line: bx([-BX, BY, GZ], 1.0, 0.5), another: bx([0.6, 1.7, -7.4], 1.5, 1.2), all: bx([0, 2.9, GZ], 3.9, 4.6),
  again: kingB(1.2), patch: her(0), "patch~grease": bx([GX, AY, WZ[0]], 0.05, 0.2, 0.2), heads: bx([0, 1.0, -2.2], 1.3, 1.0), chair: bx([0, 1.2, KING[2]], 1.1, 1.6), "chair~sweat": bx([0, 1.55, KING[2]], 0.8, 0.9), please: bx([0, 1.38, -4.3], 0.6, 0.8), gold: bx([0, 1.5, -6.6], 1.3, 2.4), "gold~flood": bx([0, 1.4, -6.2], 1.5, 2.3), cleaner: bx([2.0, 1.45, WZ[2] - 0.1], 0.5, 1.0, 0.7), "cleaner~breath": bx([2.1, 1.45, WZ[2]], 0.5, 0.75, 0.8), mirror: bx(MIRROR, 0.75, 1.0), loop: her(1, 0.7),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s, i) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), b: (() => { const j = S[i + 1]?.join; return j ? ("cut" in j ? j.cut - (j.via?.out ?? 0) : j.f) : TOTAL; })(), box: BOXES[s.id] }));
