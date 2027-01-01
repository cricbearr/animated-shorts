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

// ---------------- the hall (metres): 7.2 wide, 20 long, 8.6 high; the throne at the far end, its back wall has two tall windows and a round one ----------------
export const H = { w: 3.6, z0: -8.2, z1: 12, h: 8.6, t: 0.3 };
/** the double door at the other end: half width, height */
export const DOOR = { hw: 1.5, h: 4.6 };
/** where the glass is */
export const GX = H.w + 0.12, GZ = H.z0 - 0.12;
/** the side windows: middle along z; half width, sill, where the arch begins */
export const WZ = [-5.3, -3.4, -1.5, 0.4, 2.3], SW = { hw: 0.62, y0: 0.72, y1: 2.5 };
/** the back windows: middle along x; the round one over the throne */
export const BX = 1.62, BW = { hw: 0.64, y0: 0.95, y1: 2.75 }, RW = { y: 4.6, r: 0.74 };
/** dais: two steps; the throne; where the king's feet are; where he sits; the middle of his head on the chair */
export const DAIS = { z: -5.75, h: 0.36 }, CHAIR: V3 = [0, DAIS.h, -7.25], KING: V3 = [0, DAIS.h, -6.97], SEAT = 0.56, SIT = 0.64, KHEAD: V3 = [0, 1.84, -7.12];
/** how big everybody is (1 = 1.5 m without a hat) */
export const SC = { maid: 1.12, king: 1.15, guard: 1.2 };
/** the floor under a point of the hall, steps included */
export const floorAt = (x: number, z: number) => (z < DAIS.z - 0.34 ? DAIS.h : z < DAIS.z ? DAIS.h / 2 : 0);
/** the two long tables of the feast: middle x, width, height, from z to z; x of the benches by the wall */
export const TABLE = { x: 1.85, w: 0.66, h: 0.72, a: -4.5, b: 7.5 }, BENCH = { x: 2.45, y: 0.42 };
/** how high the arrows are */
export const AY = 1.17, BY = 2.05;
// ---------------- the other places ----------------
export const V: V3 = [200, 0, 0], K: V3 = [260, 0, 0], R: V3 = [300, 0, 0], B: V3 = [340, 0, 0];
/** the palace over the village: its foot, and the one lit window */
export const CASTLE: V3 = [V[0] + 0.5, 7.2, -46], LITWIN: V3 = [V[0] + 0.5, 15.4, -42.9];
/** three rooms side by side: the middle of each */
export const BAY = [0, 2.9, 5.8].map((x) => R[0] + x), MIRROR: V3 = [B[0], 1.55, -1.0];
/** the butter locker in the kitchen: its foot and which way it looks; the guard, the maid and the crate beside it */
export const LOCKER = { p: [K[0] + 0.66, 0, -0.52] as V3, yaw: -0.62, w: 0.98, h: 1.86, d: 0.5 }, KGUARD: V3 = [K[0] - 0.16, 0, 0.16], KMAID: V3 = [K[0] - 0.78, 0, -0.28], CRATE: V3 = [K[0] - 0.42, 0, 0.62];

// ---------------- what happens when ----------------
/** who stands at which window, seen from outside: her feet (on a footstool nobody sees, so that the line stays under her chin) */
export const HER = (i: number): V3 => [GX - 0.55, 0.27, WZ[i] - 0.1];
export const WIPE1 = { a: at(3) - 2, b: at(3, 4) }, CLINK = [at(2, 1), at(2, 4) + 2, at(11, 0) + 4, at(13, 3)], POUND = at(2, 1);
/** line 4: they shake the empty chest, a button falls out; he tosses a coin */
export const SHAKE = { a: at(4) - 4, b: at(4, 6) }, BUTTON = at(4, 3) + 4, COIN = { up: at(4, 8) + 6, n: 15 };
/** line 5: two halberds cross in front of her */
export const CROSS = at(5, 5) + 2;
/** line 7: one block of butter after another flies into the locker, the door slams, the lock snaps, her cap goes up */
export const THROWS = [0, 1, 2, 3, 4].map((i) => at(7, 3) + 1 + 5 * i), SLAM = at(7, 5) + 4, SNAP = SLAM + 4, CAPUP = at(7, 6) + 3;
/** line 8: the guards march in front of the windows and plant their halberds; they take the toast; they bite */
export const MARCH = at(8, 1) + 4, PLANT = at(8, 2) + 9, GRAB = at(8, 4) + 2, BITE = at(8, 6) - 1;
export const SNOWS = at(9, 2) - 4, WALK = { a: at(9) + 8, b: at(9, 9) + 4 };
/** from night 3 on, one long pass along the wall: where the lens is, along z */
export const passZ = (f: number) => lp(WZ[3], WZ[0] + 0.6, sm((f - WALK.a) / (WALK.b - WALK.a)));
/** line 10: the doors fly open. Line 11: he throws them his keys */
export const DOORS = at(10) + 2, ENTER = at(10) - 4, KEYS = at(11, 5) + 2;
export const FLIP = at(12, 1) + 4, LID = at(12, 4), POPKC = at(12, 5), UPCH = at(12, 7) - 4, DROPCH = at(12, 10) - 7;
/** when each window goes white: back left, back right, round; side windows follow */
export const FOG = { left: at(15) - 2, right: at(15, 2) - 4, round: at(15, 4) - 2, side: (i: number) => at(15, 1) + 6 * (4 - i) };
/** the strokes of the three arrows round the throne: start and end of the drawing */
export const DRAW = { left: [at(16, 4) - 4, at(17, 1) + 2], right: [at(17, 2) - 2, at(17, 3) + 12], round: [at(17, 4), at(17, 7)], side: [at(17, 3), at(17, 6)] } as const;
export const WIPE2 = { a: at(18, 3) + 1, b: at(18, 5) + 6, back: at(18, 6) + 2 }, MACRO = { rag: at(19, 2) - 2, off: at(19, 6), drops: at(19, 9) - 4 };
export const TURN = at(20, 2) - 1, GLINT = at(20, 8), OFFER = at(22) - 6, RISE = { a: at(23) - 1, b: at(23, 2) + 5 }, BURST = at(23, 3), BREATH = at(25, 1) + 2, SMILE = at(25, 4) - 2, MIST = at(26) - 4, GRIN = at(26, 3) - 2;

const N = LENS.normal, W = LENS.wide, P = LENS.portrait;
const HITS: Hit[] = [[POUND, 0.6], [at(2, 4), 0.35], [CROSS + 3, 0.5], [at(7), 0.3], ...THROWS.map((f): Hit => [f + 6, 0.18]), [SLAM, 0.7], [PLANT, 0.6], [DOORS, 0.5], [FLIP + 9, 0.3], [DROPCH + 7, 0.6], [at(18), 0.3], [at(18, 2), 0.5]], JOLTS: Jolt[] = [[BURST, 1.9, 1], [BURST + 15, 1.2, -1]];
/** the first picture; the last one comes back to it */
const FIRST = { on: [GX - 0.5, 1.55, WZ[1] - 0.1] as V3, size: 2.4, az: 57.5, el: 2, at: [-0.34, 0.2] as [number, number], lens: N };
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, jolts: JOLTS, shots: [
  { id: "hook", who: "her calm face, a buttered finger on the glass, the king glaring from his throne behind her", why: "Somebody butters a window while a king watches, furious: the whole conflict through one pane of glass.", ...FIRST, creep: 0.06 },
  { id: "hook~king", who: "the king on his chair", why: "Past her shoulder and into his face: his fist comes down and the crown jumps.", join: { f: at(2) - 10, n: 17, ease: "lunge" }, on: KHEAD, size: 2.5, az: 14, el: -2, at: [0, 0.1], lens: N, creep: 0.15 },
  { id: "wipe", who: "her, wiping the glass towards us", why: "Back outside: a cut to the answer, she simply does it, and the pane shines.", join: { cut: at(3) - 2 }, on: [GX - 0.2, 1.46, WZ[1] - 0.06], size: 2.15, az: 74, el: 1, at: [0, 0.14], lens: N, creep: 0.18 },
  { id: "village", who: "villagers shake a chest: one button falls out. Above them the palace with one lit window", why: "What is missing is shown by what falls out, and where it went by the only light.", join: { cut: at(4) - 2 }, on: [V[0], 1.35, 0], size: 4.95, az: 3, el: -6, at: [0, -0.24], lens: W, creep: 0.12 },
  { id: "knows", who: "her eyes go to the king, who tosses a gold coin", why: "The lens flies into the one lit window and comes out of hers: she sees who has it, and so do we.", join: { cut: at(4, 7) + 2, via: { kind: "through", out: 12, in: 15, from: { on: LITWIN, size: 2.2, az: 0, el: 0 }, to: { on: [GX, 1.5, WZ[1]], size: 0.9, az: 72, el: 0 } } }, on: [GX - 0.5, 1.55, WZ[1] - 0.12], size: 2.4, az: 57.5, el: 2, at: [-0.34, 0.16], lens: N, creep: 0.1 },
  { id: "word", who: "her back, small, in front of the king; two halberds cross between them", why: "Her word against his is a picture: she lifts a finger, and iron closes in front of her.", join: { cut: at(5) - 2 }, on: [-0.14, 1.45, -5.6], size: 5.0, az: 12, el: -2, at: [0, 0.02], lens: W, creep: 0.2 },
  { id: "next", who: "her at the next window", why: "The next night is only one window further: the lens slides along the wall with her habit.", join: { cut: at(6) - 2 }, mark: "slide", on: (f) => [GX - 0.25, 1.42, lp(WZ[1] + 0.1, WZ[2] - 0.08, sm((f - at(6) + 2) / 26))], size: 2.1, az: 72, el: 1, at: [0, 0.16], lens: N },
  { id: "lock", who: "the king giving an order", why: "He has the line, so we are on his face, for one breath.", join: { cut: at(7) - 2 }, on: KHEAD, size: 2.3, az: -14, el: -4, at: [0, 0.1], lens: N, creep: 0.3 },
  { id: "butter", who: "the guard hurls block after block into the locker, slams it and locks it", why: "The order is obeyed in front of our eyes.", join: { cut: at(7, 3) - 2 }, on: [K[0] + 0.1, 1.12, -0.1], size: 3.6, az: 2, el: 5, at: [0, 0.02], lens: N, creep: 0.2 },
  { id: "butter~cap", who: "her, beside him, lifting her cap: a block of butter", why: "And it was useless from the first second.", join: { f: SNAP - 3, n: 13 }, on: [KMAID[0] + 0.1, 1.52, KMAID[2]], size: 2.1, az: -6, el: 2, at: [0, 0.06], lens: N },
  { id: "order", who: "the king, angrier and closer", why: "The same man, one step further.", join: { cut: at(8) - 2 }, on: KHEAD, size: 2.15, az: 15, el: -6, at: [0, 0.1], lens: N, creep: 0.4 },
  { id: "guard", who: "three guards with halberds march in and stand before the windows", why: "The order as an action: the wall of armour that nobody gets past.", join: { cut: MARCH }, on: [GX - 1.05, 1.2, -1.12], size: 5.3, az: -74, el: 3, at: [0, 0.02], lens: W },
  { id: "guard~toast", who: "the guards at attention, all chewing her toast, while she butters the window between them", why: "Nobody moved from his post, and it is happening anyway.", join: { f: at(8, 3) - 2, n: 15 }, on: [GX - 0.9, 1.36, -1.54], size: 3.6, az: -82, el: 2, at: [0, 0.03], lens: N, creep: 0.1 },
  { id: "snow", who: "window after window, she is at each of them", why: "A whole autumn in one pass along the wall: the snow starts while we move.", join: { cut: at(9) - 2 }, mark: "time", on: (f) => [GX - 0.12, 1.72, passZ(f)], size: 3.0, az: 80, el: 2, at: [0, 0.02], lens: N },
  { id: "snow~palace", who: "the silent palace, every pane clean", why: "Back until all the windows are in the picture: nobody would see a thing.", join: { f: at(9, 9) + 2, n: 34 }, on: [GX - 0.12, 4.4, -3.6], size: 14.6, az: 55, el: -3, at: [0, -0.06], lens: W },
  { id: "feast", who: "the doors fly open and the whole village pours in", why: "From where the king sits: cold blue turns to gold and the place fills.", join: { cut: at(10) - 2 }, on: [0, 2.15, 2.2], size: 7.8, az: 180, el: 4, at: [0, 0.0], lens: W, creep: 0.28 },
  { id: "dare", who: "the king's grin; he throws them his keys", why: "He is so sure of himself that he hands over every key he has.", join: { cut: at(11) - 2 }, on: [0, 1.62, -6.95], size: 2.75, az: -8, el: -2, at: [0, 0.06], lens: N, creep: 0.12 },
  { id: "beds", who: "two villagers heave a mattress over", why: "The keys fly off to the side and the lens is thrown after them.", join: { cut: at(12) - 1, via: { kind: "whip", out: 7, in: 8, yaw: 62 } }, on: [BAY[0], 1.05, -0.5], size: 3.45, az: 0, el: 6, at: [0, 0.04], lens: N },
  { id: "beds~barrels", who: "barrels, and KC in one of them", why: "Through the wall into the next room, as fast as they search.", join: { f: at(12, 4) - 6, n: 15 }, on: [BAY[1], 1.05, -0.5], size: 3.35, az: 0, el: 7, at: [0, 0.04], lens: N },
  { id: "beds~chimney", who: "a man drops out of the chimney", why: "And the next: the last place anybody would think of.", join: { f: at(12, 7) - 6, n: 15 }, on: [BAY[2], 1.1, -0.5], size: 2.9, az: 0, el: 4, at: [0, 0.04], lens: N },
  { id: "tea", who: "her with the teapot, the king small behind her", why: "Everybody has given up and she is calm: the question of the second half is her smile.", join: { cut: at(13) - 2 }, on: [0.06, 1.46, -2.9], size: 2.35, az: 15, el: 1, at: [-0.24, 0.1], lens: N, creep: 0.12 },
  { id: "cups", who: "she pours cup after cup, steam over all of them", why: "From her pot down to the table: two hundred of them.", join: { f: at(14) - 3, n: 24 }, on: (f) => [1.66, 1.08, lp(-2.3, -2.75, c01((f - at(14)) / 60))], size: 2.35, az: -20, el: 13, at: [0, 0.0], lens: N },
  { id: "cups~cold", who: "ice flowers crackle over the window, a boy beside it shivers", why: "A cut from hot to cold: the other half of the trick.", join: { cut: at(14, 4) - 3 }, on: [GX - 0.1, 1.6, WZ[0]], size: 2.3, az: -62, el: 3, at: [0, 0.02], lens: N },
  { id: "white", who: "the windows round the throne", why: "Out to the whole end of the hall, because it happens one by one, all over.", join: { f: at(15) - 4, n: 28 }, on: [0, 2.5, GZ], size: 8.2, az: 0, el: 0, at: [0, 0], lens: W },
  { id: "line", who: "a dark line growing in the white", why: "In on the one thing that moves: nobody is there.", join: { f: at(16) + 2, n: 30 }, on: [-BX, BY, GZ], size: 2.1, az: -6, el: 1, at: [0, 0.08], lens: P },
  { id: "another", who: "the king between two arrows", why: "Past his face to the other side: he sees it at the same moment as we do.", join: { f: at(17, 2) - 3, n: 22 }, on: [0.84, 1.95, -7.4], size: 4.5, az: -4, el: 0, at: [0, 0.06], lens: N },
  { id: "all", who: "every arrow in the hall and the chair in the middle", why: "The big picture of the story: from the left, from the right, from above.", join: { f: at(17, 4) + 1, n: 28 }, on: [0, 2.5, GZ], size: 8.1, az: 0, el: 0, at: [0, 0], lens: W, creep: 0.1 },
  { id: "again", who: "the king, the same order as in line 2", why: "Same words, same angle: this time he is afraid.", join: { cut: at(18) - 2 }, on: KHEAD, size: 2.3, az: 14, el: -2, at: [0, 0.1], lens: N, creep: 0.3 },
  { id: "patch", who: "a white window; her cloth opens a hole and her face looks out", why: "From the cold side: the only way to see the white open and close again.", join: { cut: at(18, 3) - 2 }, on: [GX - 0.2, 1.46, WZ[0]], size: 2.05, az: 84, el: 1, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "patch~grease", who: "the cloth goes over the grease and a shine is left behind", why: "All the way in: the reason is as thin as a fingerprint.", join: { f: at(19) - 4, n: 24 }, on: [GX + 0.02, AY, WZ[0]], size: 0.62, az: 88, el: 0, at: [0, 0.1], lens: P, creep: 0.08 },
  { id: "heads", who: "the crowd turning round to us", why: "Seen from the chair: now everybody looks at the one thing nobody looked at.", join: { cut: at(20) - 2 }, on: [0, 1.35, -2.4], size: 3.3, az: 180, el: 7, at: [0, 0.1], lens: W, creep: 0.25 },
  { id: "chair", who: "the chair under the king, a coin in the seam", why: "What they see: him, and what he sits on.", join: { cut: at(20, 5) - 1 }, on: [0, 1.3, KING[2]], size: 2.95, az: -18, el: 1, at: [0, 0.0], lens: N, creep: 0.14 },
  { id: "chair~sweat", who: "his face", why: "Up to the man who has understood it too.", join: { f: at(21) - 2, n: 30 }, on: KHEAD, size: 2.1, az: -7, el: 1, at: [0, 0.08], lens: N, creep: 0.1 },
  { id: "please", who: "her, on the step in front of him, holding out her hand", why: "The one who had no word against his now says two, and he has nothing to answer.", join: { cut: at(22) - 2 }, on: [0, 1.5, -6.4], size: 3.15, az: 72, el: 1, at: [0, 0.02], lens: N, creep: 0.15 },
  { id: "gold", who: "the king on his feet, the seat bursting behind him", why: "The payoff, whole and from the front.", join: { cut: at(23) - 2 }, on: [0, 1.55, -6.6], size: 3.4, az: 7, el: -2, at: [0, 0.02], lens: N },
  { id: "gold~flood", who: "gold running down the steps to the lens", why: "We have to step back from it: the biggest movement of the film.", join: { f: BURST + 4, n: 30 }, on: [0, 1.4, -5.5], size: 4.6, az: 0, el: 5, at: [0, 0.0], lens: N },
  { id: "cleaner", who: "the king on a stool in a maid's cap, wiping the glass towards us", why: "The same place outside the window, by daylight, with somebody else behind the glass.", join: { cut: at(24) - 2 }, on: [GX - 0.25, 1.5, WZ[2] - 0.06], size: 2.2, az: 80, el: 1, at: [0, 0.05], lens: N },
  { id: "cleaner~breath", who: "her breath on the pane, a smiley, his face behind it", why: "Closer, for the last word of the story.", join: { f: at(25) - 4, n: 24 }, on: [GX - 0.2, 1.46, WZ[2] + 0.06], size: 2.1, az: 82, el: 1, at: [0, 0.07], lens: N, creep: 0.1 },
  { id: "mirror", who: "a bathroom mirror going white, a smiley in it", why: "Out of the tale and into the viewer's own bathroom.", join: { cut: at(26) - 2 }, on: [MIRROR[0], MIRROR[1], MIRROR[2]], size: 1.75, az: 0, el: 0, at: [0, 0.08], lens: N, creep: 0.25 },
  { id: "loop", who: "the first picture again", why: "Into the white of his mirror and out of the white of her window: the next one is drawing already.", join: { cut: at(27, 1) - 1, via: { kind: "through", out: 11, in: 15, from: { on: [MIRROR[0], MIRROR[1] + 0.05, MIRROR[2]], size: 0.2, az: 0, el: 0 }, to: { on: [GX, 1.55, -3.3], size: 0.24, az: 60, el: 0 } } }, ...FIRST },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);
/** the light: hall = the lens is inside by candlelight, out = outside at night, frost = outside on a winter night, day = a winter morning outside, and the other places */
export type Mood = "hall" | "out" | "frost" | "day" | "village" | "kitchen" | "rooms" | "bath";
export const moodAt = (id: string, f: number): Mood => { const b = id.split("~")[0]; if (id === "hook~king") return f < at(2) - 4 ? "out" : "hall"; return ["hook", "wipe", "knows", "next", "loop"].includes(b) ? "out" : ["snow", "patch"].includes(b) ? "frost" : b === "cleaner" ? "day" : b === "village" ? "village" : b === "butter" ? "kitchen" : b === "beds" ? "rooms" : b === "mirror" ? "bath" : "hall"; };

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), her = (i: number, h = 0.95): Box => bx(up(HER(i), 1.22), 0.6, h, 0.6), kingB = (h = 1.2): Box => bx([0, 1.72, KHEAD[2]], 0.95, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: her(1, 0.9), "hook~king": kingB(), wipe: her(1), village: bx([V[0], 1.05, 0], 1.9, 1.3), knows: her(1, 0.9), word: bx([0, 1.4, -5.6], 1.5, 1.6), next: her(2), lock: kingB(), butter: bx([K[0] + 0.05, 1.05, -0.1], 1.5, 1.7), "butter~cap": bx([KMAID[0], 1.5, KMAID[2]], 0.7, 1.0), order: kingB(1.0), guard: bx([GX - 1.0, 1.15, -1.1], 0.6, 1.9, 1.9), "guard~toast": bx([GX - 0.95, 1.35, -1.5], 0.6, 1.3, 1.2), snow: (f) => bx([GX - 0.12, 1.6, passZ(f)], 0.3, 1.8, 1.1), "snow~palace": bx([GX - 0.12, 2.2, -3.4], 0.3, 3.2, 3.0),
  feast: bx([0, 1.9, 3], 2.6, 3.4), dare: bx([0, 1.6, KHEAD[2]], 1.2, 1.5), beds: bx([BAY[0], 1.0, -0.6], 1.35, 1.7), "beds~barrels": bx([BAY[1], 1.0, -0.6], 1.3, 1.6), "beds~chimney": bx([BAY[2], 1.05, -0.6], 1.2, 1.7), tea: bx([0.05, 1.4, -2.9], 0.8, 1.0), cups: bx([1.5, 1.05, -2.95], 0.7, 0.5), "cups~cold": bx([GX, 1.6, WZ[0]], 0.1, 1.5, 1.0), white: bx([0, 2.9, GZ], 3.9, 4.6), line: bx([-BX, BY, GZ], 1.0, 0.5), another: bx([0.6, 1.8, -7.4], 1.5, 1.2), all: bx([0, 2.9, GZ], 3.9, 4.6),
  again: kingB(), patch: her(0), "patch~grease": bx([GX, AY, WZ[0]], 0.05, 0.2, 0.2), heads: bx([0, 1.1, -2.4], 1.4, 1.2), chair: bx([0, 1.3, KING[2]], 1.1, 1.7), "chair~sweat": bx([0, 1.75, KHEAD[2]], 0.8, 1.0), please: bx([0, 1.45, -6.35], 0.6, 1.5, 1.3), gold: bx([0, 1.6, -6.6], 1.3, 2.4), "gold~flood": bx([0, 1.5, -6.2], 1.5, 2.4), cleaner: bx([GX - 0.5, 1.5, WZ[2] - 0.1], 0.6, 1.1, 0.7), "cleaner~breath": bx([GX - 0.4, 1.45, WZ[2] + 0.05], 0.5, 0.8, 0.9), mirror: bx(MIRROR, 0.75, 1.0), loop: her(1, 0.9),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s, i) => ({ shot: s.id, a: s.id === "next" ? at(6) + 26 : Math.min(arriveOf(s), TOTAL - 2), b: (() => { const j = S[i + 1]?.join; return j ? ("cut" in j ? j.cut - (j.via?.out ?? 0) : j.f) : TOTAL; })(), box: BOXES[s.id] }));
