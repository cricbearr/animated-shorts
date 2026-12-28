// "Why He Cut a Hole in His Umbrella": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-28 (only its pauses shortened).
// One street corner. The street runs along x, the shops stand at the back (-z), the road is in front (+z). The wind blows from the corner on the left (-x) to the
// right (+x), so every gust meets the bus stop first, then him, then the seller.
// Nothing explains the hole or the flap before line 16: no air is ever drawn near them until then.
import { Box, LENS } from "../../shared/framing";
import { Hit, Scene, V3, arriveOf, camera, inFrame, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
export { TOTAL };
export type { V3 };

const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// ---- the street (metres) ----
export const SHOPS = -3, CURB = 1.35, FAR_CURB = 8.2, FAR = 11.6, CORNER = -8.6, WEST = -14.6, EAST = 21;
export const HIM: V3 = [0, 0, 0.2], BIN: V3 = [-1.95, 0, 0.35], SELLER: V3 = [2.55, 0, 0.1], POLE: V3 = [2.97, 0, 0.0], CART: V3 = [3.75, 0, -0.45], TIN: V3 = [3.26, 1.0, -0.18], SIGN: V3 = [3.3, 1.7, -0.5];
/** the bus stop: a granny, a girl, the man with the hat, a lady. The granny stands nearest the corner */
export const QUEUE: V3[] = [[-5.65, 0, 0.12], [-4.9, 0, 0.28], [-4.12, 0, 0.1], [-3.32, 0, 0.25]];

// ---- his umbrella: held in front of him to cut it, or over his head ----
/** the way the umbrella points while he cuts and ties: its top looks at us, below his chin */
export const CUT_AXIS: V3 = unit([0.08, 0.62, 0.78]), CUT_TOP: V3 = [0.02, 0.7, 0.76], LEN = 1.12;
export const UP_AXIS: V3 = unit([-0.1, 1, 0.02]), HOLD: V3 = [0.24, 1.12, 0.17];
/** how much of the hole is cut. It runs on through the loop: the last frame hands over to the first */
export const CUT0 = 0.78, POP = at(1, 10) + 3, LOOP = at(19) - 3;
export const cutAt = (f: number) => (f < POP + 200 ? lp(CUT0, 1, c01(f / (POP - 2)) ** 0.92) : lp(0.6, CUT0, c01((f - LOOP) / (TOTAL - LOOP))));
/** he turns the umbrella in front of him, so that the bow he ties is always the one at the top */
export const spinAt = (f: number) => { let s = 0.12; if (f >= LOOP) return s; const k = (a: number, n: number, v: number) => { s += v * sm((f - a) / n); }; k(CLOTH - 6, 15, 0.375 * 6.2832 - 0.12); const d = (TIED - CLOTH - 9) / 4; for (let i = 1; i < 4; i++) k(CLOTH + 9 + d * i - 2, d * 0.7, 0.25 * 6.2832); return s; };
/** the little hat is laid on, tied, and the umbrella goes up over his head */
export const CLOTH = at(7, 4) - 8, TIED = at(7, 9) + 2, UP = at(7, 10) - 6, upK = (f: number) => sm((f - UP) / 13);

// ---- what the wind does ----
export const HAT = at(9, 3) + 4, TIP = at(9, 9) - 5, CRASH = TIP + 12, SNAPS = [at(12, 0) - 1, at(12, 1) - 1, at(12, 2) - 1, at(12, 9) - 1], HITS_HIM = at(13) - 2, FLAP = at(14, 3), EYE = at(15, 2), OUT = at(16), STRAIN = at(17, 3), LIFT = at(17, 10) - 2;
export const hatPos = (f: number): V3 => { const t = Math.max(0, f - HAT) / 30; return [QUEUE[2][0] + 0.05 + 1.1 * t + 0.95 * t * t, 1.98 + 1.5 * t - 1.05 * t * t + 0.06 * Math.sin(t * 9), 0.15 + 0.35 * t]; };
/** where the seller hangs while we look down past his shoes: a fixed place in the air, off to the side of the lens, and still rising */
export const OVERHEAD = (f: number): V3 => { const p = inFrame(cam(at(18) + 8), 0.5, 0.62, 2.5), t = (f - at(18)) / 30; return [p[0] + 0.1 * t, p[1] + 0.12 * t, p[2]]; };
/** wind speed along the street, m/s */
export const windAt = (f: number) => { const g = (a: number, b: number, k: number) => k * sm((f - a) / 10) * (1 - sm((f - b) / 26)); return 4.2 + 0.7 * Math.sin(f * 0.05) + g(HAT - 14, HAT + 12, 4) + g(TIP - 10, CRASH + 60, 4.5) + g(at(11, 7), LIFT + 40, 8.5) * (f < at(12) ? sm((f - at(11, 5)) / 40) : 1); };
const CUM = (() => { const a = [0]; for (let f = 1; f <= TOTAL + 2; f++) a.push(a[f - 1] + windAt(f - 0.5) / 30); return a; })();
/** how far the air has travelled up to frame f, metres */
export const blown = (f: number) => { const i = Math.max(0, Math.min(TOTAL, Math.floor(f))); return lp(CUM[i], CUM[i + 1], c01(f - i)); };
/** the front of the biggest gust: along the side street, round the corner, down to the bus stop */
export const front = (f: number): V3 => { const a = at(11) - 3, b = at(11, 8), c = SNAPS[0]; return f < b ? [CORNER - 1.6 + 0.8 * sm((f - a) / (b - a)), 1.5, lp(-15, -1.2, sm((f - a) / (b - a)))] : [lp(CORNER - 0.8, QUEUE[0][0], c01((f - b) / (c - b))), 1.5, lp(-1.2, 0.2, sm((f - b) / 20))]; };
/** the five dead umbrellas roll off; the lens keeps up with the middle one */
export const rollX = (f: number, i = 2) => BIN[0] + 0.95 + (0.8 + 0.15 * i) * Math.max(0, f - CRASH - 1.4 * i) / 30 + 0.28 * (Math.max(0, f - CRASH - 1.4 * i) / 30) ** 2;
/** the seller in the air: feet */
export const flyAt = (f: number): V3 => { const t = Math.max(0, f - LIFT) / 30; return [SELLER[0] - 0.12 * t * t, 1.25 * t * t * (t < 1.2 ? 1 : 1) + 0.35 * t, SELLER[2]]; };

const N = LENS.normal, W = LENS.wide, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const HOOK = { on: [0.02, 1.05, 0.4] as V3, size: 2.08, az: 14, el: 3, at: [0, 0.08] as [number, number], lens: W };
export const TOPUP: V3 = add(HOLD, UP_AXIS, LEN - 0.12);
const HITS: Hit[] = [[CRASH, 0.7], [SNAPS[0] + 1, 0.8], [SNAPS[1] + 1, 0.8], [SNAPS[2] + 1, 0.9], [SNAPS[3] + 1, 0.9], [HITS_HIM + 3, 0.6], [LIFT, 0.6]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "him, soaked and grinning, cutting a hole in his umbrella", why: "The strangest picture first: a man destroys the only thing that keeps him dry, and loves it.", ...HOOK, creep: 0.35 },
  { id: "hook~top", who: "the hole", why: "Up and over it on the word hole: he really means it, and the round piece comes off.", join: { f: at(1, 4) - 6, n: 32 }, on: [0.04, 0.95, 0.62], size: 1.95, az: -8, el: 42, at: [0, 0.06], lens: N, creep: 0.3 },
  { id: "wreck", who: "five wrecked umbrellas in a bin", why: "The week so far, in one picture: a cut, because it is the answer to why he is so angry.", join: { cut: at(2) - 2 }, on: [BIN[0], 1.08, BIN[2]], size: 2.15, az: -20, el: 3, at: [0, 0.08], lens: W, creep: 0.3 },
  { id: "wreck~five", who: "the broken ribs, shivering", why: "Round them while they are counted.", join: { f: at(2, 3) - 6, n: 48 }, on: [BIN[0] + 0.05, 1.1, BIN[2]], size: 1.75, az: 26, el: 13, at: [0, 0.08], lens: W },
  { id: "laugh", who: "the seller, crying with laughter", why: "Down the street, past him, to the only one who enjoys all this.", join: { f: at(3) - 16, n: 46 }, on: up(SELLER, 1.42), size: 2.2, az: -16, el: 0, at: [0.08, 0.1], lens: W, creep: 0.3 },
  { id: "laugh~hold", who: "the seller and the pole he clings to", why: "Round him: he laughs so hard that he has to hold on.", join: { f: at(3, 7) - 8, n: 34 }, on: up(SELLER, 1.4), size: 1.95, az: 20, el: 3, at: [-0.08, 0.1], lens: W, creep: 0.3 },
  { id: "laugh~say", who: "the seller, pointing at the hole", why: "Closer for the insult.", join: { f: at(3, 14) - 8, n: 30 }, on: up(SELLER, 1.5), size: 1.62, az: 12, el: -2, at: [0, 0.08], lens: N, blur: 1, creep: 0.3 },
  { id: "laugh~both", who: "the two of them", why: "Back, so that we see what he is pointing at.", join: { f: at(3, 17) - 3, n: 34 }, on: [0.78, 1.38, 0.2], size: 3.6, az: -58, el: 5, at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "coins", who: "the coin tin", why: "Every single one of them paid for: a cut to the money.", join: { cut: at(4) - 2 }, on: [TIN[0] - 0.02, TIN[1] + 0.12, TIN[2]], size: 1.05, az: 12, el: 26, at: [0, 0.1], lens: N, creep: 0.4 },
  { id: "coins~seven", who: "umbrella number seven", why: "The next one is already on offer: a cut, as quick as he is.", join: { cut: at(4, 6) }, on: up(SELLER, 1.4), size: 2.15, az: -26, el: -1, at: [0.12, 0.1], lens: W, creep: 0.5 },
  { id: "coins~price", who: "the price, going up", why: "Over to the sign on the word double.", join: { f: at(4, 13) - 11, n: 28 }, on: [2.9, 1.55, -0.1], size: 2.4, az: -8, el: 0, at: [0, 0.08], lens: N, creep: 0.3 },
  { id: "buy", who: "the seller, right in our face", why: "A cut to what he sees: a big grin and another umbrella.", join: { cut: at(5) - 2 }, on: up(SELLER, 1.5), size: 1.8, az: -40, el: -4, at: [0.06, 0.08], lens: W, creep: 0.9 },
  { id: "grin", who: "him, with the scissors", why: "The answer to that, so a cut: he looks at the seller, and then he doesn't.", join: { cut: at(6) - 2 }, on: up(HIM, 1.24), size: 1.85, az: 26, el: 0, at: [0, 0.08], lens: W, creep: 0.2 },
  { id: "grin~close", who: "his grin", why: "Into the grin while it grows.", join: { f: at(6, 3), n: 34 }, on: up(HIM, 1.4), size: 1.28, az: 2, el: -2, at: [0, 0.08], lens: N, blur: 2, creep: 0.3 },
  { id: "tie", who: "his hands and a scrap of cloth", why: "Down to the hole again: the second odd thing.", join: { f: at(7) - 6, n: 26 }, on: [0.04, 0.98, 0.62], size: 1.68, az: -14, el: 36, at: [0, 0.08], lens: N, creep: 0.35 },
  { id: "tie~hat", who: "him under an umbrella that wears a hat", why: "Up with it, over his head: that is how silly it looks.", join: { f: UP - 2, n: 28 }, on: [0, 1.8, 0.2], size: 2.4, az: 10, el: 7, at: [0, 0.14], lens: W, creep: 0.3 },
  { id: "giggle", who: "the bus stop", why: "A cut to the people who watch: along the giggling line.", join: { cut: at(8) - 2 }, on: (f) => [lp(-3.6, -4.75, c01((f - at(8)) / 56)), 1.55, 0.15], size: 2.35, az: -16, el: 0, at: [0, 0.12], lens: W },
  { id: "giggle~man", who: "the man with the hat", why: "The line ends at the one who laughs loudest.", join: { f: at(9) - 10, n: 20 }, on: up(QUEUE[2], 1.62), size: 1.9, az: 8, el: 0, at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "giggle~fly", who: "his hat", why: "And off we go, after the hat.", join: { f: HAT + 1, n: 24 }, on: (f) => { const p = hatPos(f); return [p[0], lp(1.62, p[1] - 0.25, 0.7), p[2]]; }, size: 2.45, az: 6, el: 0, at: [0, 0.06], lens: W },
  { id: "tip", who: "the bin", why: "The hat leads us to the bin just in time.", join: { f: TIP - 8, n: 18 }, on: (f) => [BIN[0] + 0.15 + 0.75 * c01((f - TIP) / 13) ** 2, 0.8, BIN[2]], size: 2.45, az: 14, el: 5, at: [0, 0.06], lens: W },
  { id: "roll", who: "five dead umbrellas on the run", why: "The lens runs down the street with them.", join: { f: CRASH + 2, n: 24 }, on: (f) => [Math.min(rollX(f) - 0.2, 2.4), 0.75, 0.6], size: 2.8, az: 16, el: 3, at: [0, 0.02], lens: W },
  { id: "rub", who: "the seller, rubbing his hands", why: "They roll past the man who will sell the next five.", join: { f: at(9, 18) + 6, n: 38 }, on: up(SELLER, 1.4), size: 1.62, az: -10, el: 0, at: [0, 0.1], lens: N, creep: 0.4 },
  { id: "listen", who: "the granny and the girl, who hear something", why: "Faces first: they stop laughing before we know why. A cut, because the seller is still grinning.", join: { cut: at(11) - 3 }, on: [-5.2, 1.5, 0.2], size: 2.1, az: 26, el: 0, at: [0, 0.12], lens: N, creep: 0.4 },
  { id: "listen~corner", who: "the biggest gust, coming round the corner", why: "Along their look to the side street.", join: { f: at(11, 4) - 6, n: 30 }, on: [CORNER - 0.7, 1.75, -2.4], size: 4.4, az: 42, el: -1, at: [0, 0.02], lens: W, creep: 0.7 },
  { id: "listen~run", who: "the first umbrella in its way", why: "The gust turns the corner and the lens runs in front of it.", join: { f: at(11, 8) + 4, n: 28 }, on: [-5.45, 1.62, 0.15], size: 2.6, az: 40, el: 0, at: [0, 0.1], lens: W, creep: 0.2 },
  { id: "snap", who: "the granny and the girl", why: "Right in front of the first one when it hits.", join: { f: SNAPS[0] - 8, n: 12, ease: "lunge" }, on: [-5.22, 1.68, 0.2], size: 2.55, az: 24, el: -2, at: [0, 0.12], lens: W },
  { id: "snap~three", who: "the man", why: "On with the wind, one snap further.", join: { f: SNAPS[1] + 1, n: 12, ease: "lunge" }, on: [-4.2, 1.7, 0.15], size: 2.3, az: 8, el: -2, at: [0, 0.12], lens: W },
  { id: "snap~all", who: "the whole bus stop", why: "Back: all of them, inside out, and one is still laughing.", join: { f: at(12, 3) - 2, n: 26 }, on: [-3.98, 1.6, 0.15], size: 3.4, az: -10, el: 1, at: [0, 0.1], lens: W },
  { id: "snap~last", who: "the lady", why: "Until it is her turn.", join: { f: SNAPS[3] - 10, n: 16, ease: "lunge" }, on: (f) => [ladyX(f), 1.6, 0.25], size: 2.2, az: -14, el: -1, at: [0, 0.12], lens: W },
  { id: "brace", who: "him, and it is coming straight for him", why: "A cut to the last umbrella that still stands.", join: { cut: at(13) - 2 }, on: up(HIM, 1.62), size: 2.25, az: 18, el: -1, at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "brace~eyes", who: "his eyes, squeezed shut", why: "Into his face: he doesn't dare to look.", join: { f: at(13, 2) - 4, n: 36 }, on: up(HIM, 1.4), size: 1.5, az: -8, el: 0, at: [0, 0.08], lens: N, blur: 1, creep: 0.2 },
  { id: "flap", who: "the little hat on top", why: "Up to what he can't see: it pops up.", join: { f: at(14) - 8, n: 26 }, on: up(TOPUP, -0.05), size: 1.95, az: -20, el: 15, at: [0, 0.0], lens: N, creep: 0.2 },
  { id: "flap~still", who: "him, not moving an inch, while everybody else flies past", why: "Back, for the picture of the whole short.", join: { f: at(14, 5) - 6, n: 30 }, on: up(HIM, 1.6), size: 3.0, az: 10, el: 0, at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "eye", who: "one eye", why: "All the way in for it.", join: { f: at(15) - 10, n: 22 }, on: up(HIM, 1.42), size: 1.3, az: 0, el: -1, at: [0, 0.2], lens: N, blur: 2, creep: 0.3 },
  { id: "under", who: "the hole, from below", why: "What the eye sees, so a cut: the wind rushes up and out through the hole.", join: { cut: at(16) - 3 }, on: up(TOPUP, -0.12), size: 2.1, az: 16, el: -34, at: [0, 0.16], lens: W, creep: 0.4 },
  { id: "out", who: "the little hat, dancing on the wind", why: "And the other side of the same thing: out it comes, and nothing pushes any more.", join: { cut: at(16, 7) - 2 }, on: up(TOPUP, -0.2), size: 2.5, az: -26, el: 12, at: [0, 0.42], lens: W, creep: 0.3 },
  { id: "lift", who: "the seller, still counting", why: "A cut to the one we forgot.", join: { cut: at(17) - 3 }, on: up(SELLER, 1.55), size: 2.15, az: -14, el: -2, at: [0.05, 0.1], lens: W, creep: 0.2 },
  { id: "lift~under", who: "his giant umbrella", why: "Up into it as it fills with wind.", join: { f: at(17, 4) - 6, n: 30 }, on: [2.8, 2.1, 0.0], size: 2.9, az: -20, el: -10, at: [0, 0.3], lens: W },
  { id: "lift~up", who: "the seller, in the air", why: "And up with him.", join: { f: LIFT - 6, n: 26 }, on: (f) => add(flyAt(f), [0.15, 1.8, 0]), size: 3.1, az: -8, el: -5, at: [0, 0.2], lens: W },
  { id: "wave", who: "him, far below", why: "What the seller sees: a cut to the view between his shoes.", join: { cut: at(18) - 4 }, on: [0.25, 1.35, 0.3], size: 3.7, az: 34, el: 27, at: [-0.08, 0.04], lens: W, creep: 0.4 },
  { id: "wave~shout", who: "him, waving", why: "Down to him for his own advice.", join: { f: at(18, 8) - 8, n: 40 }, on: up(HIM, 1.6), size: 2.45, az: 10, el: 0, at: [0, 0.12], lens: W, creep: 0.4 },
  { id: "queue", who: "the whole bus stop, waiting for his scissors", why: "A moment later, so a cut: along the waiting line to the man with the scissors.", join: { cut: LOOP }, on: (f) => [lp(-2.3, -0.6, sm((f - LOOP) / 44)), 1.42, 0.15], size: 3.6, az: 30, el: 2, at: [0, 0.12], lens: W, creep: 0.1 },
  { id: "loop", who: "him, cutting again", why: "Into the frame of the first picture, with the next umbrella.", join: { f: at(19, 6) - 6, n: TOTAL - at(19, 6) + 6 }, ...HOOK },
] };
/** the lady is dragged off when her umbrella goes */
export function ladyX(f: number) { const t = Math.max(0, f - SNAPS[3] - 3) / 30; return QUEUE[3][0] + Math.min(1.7, 0.3 * t + 1.1 * t * t); }
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), bust = (p: V3, y = 1.4, w = 0.6, h = 0.8): Box => bx([p[0], p[1] + y, p[2]], w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bx([0.02, 1.08, 0.4], 0.8, 1.25), "hook~top": bx([0.02, 0.95, 0.65], 0.7, 0.5, 0.5), wreck: bx([BIN[0], 0.95, BIN[2]], 0.9, 1.4), laugh: bust(SELLER, 1.4, 0.7, 1.2), "laugh~say": bust(SELLER, 1.45, 0.7, 0.9), "laugh~both": bx([1.25, 1.3, 0.15], 2.3, 1.0, 0.2), coins: bx([TIN[0], TIN[1] + 0.05, TIN[2]], 0.34, 0.2), "coins~seven": bust(SELLER, 1.4, 0.8, 1.1), "coins~price": bx([2.92, 1.6, -0.05], 0.85, 0.7), buy: bust(SELLER, 1.5, 0.6, 0.8),
  grin: bust(HIM, 1.25, 0.7, 1.0), "grin~close": bust(HIM, 1.4, 0.55, 0.7), tie: bx([0.02, 0.98, 0.65], 0.6, 0.4, 0.4), "tie~hat": bx([0, 1.75, 0.2], 1.0, 1.4), giggle: (f) => bx([lp(-3.6, -4.7, c01((f - at(8)) / 56)), 1.5, 0.15], 1.0, 1.4), "giggle~man": bust(QUEUE[2], 1.55, 0.7, 1.1), "giggle~fly": (f) => bx(hatPos(f), 0.3, 0.2), tip: (f) => bx([BIN[0] + 0.2 + 0.75 * c01((f - TIP) / 13) ** 2, 0.7, BIN[2]], 1.0, 1.1), roll: (f) => bx([Math.min(rollX(f) - 0.2, 2.4), 0.5, 0.6], 0.9, 0.8), rub: bust(SELLER, 1.4, 0.7, 0.9),
  listen: bx([-5.27, 1.45, 0.2], 0.95, 0.9), "listen~corner": bx([CORNER - 0.7, 1.6, -2.4], 1.4, 1.8), "listen~run": bx([-5.5, 1.5, 0.15], 0.9, 1.3), snap: bx([-5.25, 1.55, 0.2], 1.15, 1.3), "snap~three": bust(QUEUE[2], 1.6, 0.9, 1.3), "snap~all": bx([-3.95, 1.45, 0.15], 1.45, 1.4), "snap~last": (f) => bx([ladyX(f), 1.6, 0.25], 0.9, 1.4), brace: bx([0, 1.6, 0.2], 1.1, 1.5), "brace~eyes": bust(HIM, 1.4, 0.6, 0.8), flap: bx(up(TOPUP, 0), 0.75, 0.5, 0.45), "flap~still": bx([0, 1.3, 0.2], 1.1, 2.2), eye: bust(HIM, 1.42, 0.55, 0.65),
  under: bx(up(TOPUP, -0.1), 0.6, 0.2, 0.5), out: bx(up(TOPUP, -0.1), 0.75, 0.6, 0.5), lift: bust(SELLER, 1.5, 0.7, 1.0), "lift~under": bx([2.7, 1.9, 0.05], 1.0, 1.3), "lift~up": (f) => bx(add(flyAt(f), [0.15, 1.3, 0]), 0.9, 1.9), wave: bx([0.1, 1.3, 0.25], 0.9, 1.9), "wave~shout": bx([0, 1.55, 0.2], 1.0, 1.5), queue: (f) => bx([lp(-2.3, -0.6, sm((f - LOOP) / 44)), 1.3, 0.2], 1.4, 1.3, 0.3), loop: bx([0.02, 1.08, 0.4], 0.8, 1.25),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
