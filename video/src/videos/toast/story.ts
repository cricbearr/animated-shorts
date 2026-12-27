// "He Eats Breakfast on a 10-Foot Table": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-27 (only its pauses shortened).
// One place: his garden. The lens looks north (-z). His ten-foot table is the origin, the neighbour's house stands to the right (+x), his old table on the lawn to the left (-x).
import { Box, LENS } from "../../shared/framing";
import { Exposure, Hit, Scene, V3, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
export { TOTAL };
export type { V3 };

/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];

// ---- the place (metres) ----
/** a table top: half width, half depth, thickness; TOP = ten feet, LOW = a normal table */
export const TB = { w: 0.5, d: 0.33, t: 0.05 }, TOP = 3.05, LOW = 0.75;
export const HIS: V3 = [0, 0, 0], HERS: V3 = [1.52, 0, 0.42], LAWN: V3 = [-2.25, 0, 1.15], KITCHEN: V3 = [2.55, 0, -2.5];
/** the neighbour's front wall (its outer face), the glass doors to her kitchen and her window above them */
export const HOUSE = { x0: 0.95, x1: 5.0, z: -1.3, back: -4.6, t: 0.2, eave: 5.1, ridge: 6.7 }, DOOR = { a: 1.55, b: 3.45, h: 2.15 }, WIN = { a: 1.33, b: 2.47, y0: 3.02, y1: 4.34 };
export const FENCE_X = 0.95;
/** the ladder leans on the back edge of a tall table; where the feet stand on it */
export const FOOT_Y = 2.33, LAD = { z0: -1.32, z1: -TB.d - 0.04 }, standZ = LAD.z0 + (LAD.z1 - LAD.z0) * (FOOT_Y / TOP) + 0.05;
export const UP_AT: V3 = [(WIN.a + WIN.b) / 2, 2.32, HOUSE.z - 0.06], COOK: V3 = [KITCHEN[0] + 0.02, 0.02, KITCHEN[2] - 0.62];
/** nine slices round the old table: x, z from its middle, and their turn */
export const NINE: [number, number, number][] = [[0.82, 0.08, 0.2], [0.68, 0.6, 1.1], [0.22, 0.82, 2.0], [-0.3, 0.72, 0.5], [-0.76, 0.42, 1.7], [-0.92, -0.12, 2.6], [-0.52, -0.66, 0.9], [0.14, -0.74, 0.1], [0.62, -0.5, 2.2]];

// ---- toast: h = half its width, th = its thickness ----
export const SLICE = { h: 0.125, th: 0.036 };
/** where a slice lands that slid off the right edge of a table at c */
export const landX = TB.w + 0.2;

// ---- what happens when ----
export const WOBBLE = at(2, 1), OPEN = { a: at(3, 1) + 3, b: at(3, 4) + 5 };
/** line 8: she leaves the window, walks up to her kitchen table; her toast slides, goes, lands */
export const LEAVE = at(8) + 1, COMES = { a: at(8, 3) - 2, b: at(8, 7) + 2 }, SLIP = { slide: at(8, 13) - 2, tip: at(8, 19) - 1, gone: at(8, 19) + 13, cut: at(9) - 5, land: at(9) };
/** line 10-11: the dry slice with a face */
export const PEN = { eyes: at(10, 8) - 6, smile: at(10, 9), done: at(10, 11) + 2 }, DRY = { slide: at(10, 12) - 4, tip: at(10, 12) + 8, land: at(11, 1) + 1 };
/** the dry slice goes down a little nearer to the lens than the first one */
export const DRY_Z = 0.27;
export const BACK_UP = { a: at(12) - 1, b: at(12, 2) + 10 };
/** line 13-16: the last slice. t runs from 0 (it leaves the edge) to 1 (it lands); the film slows it down and holds it while we look at the other table */
export const LAST = { set: at(13, 6), hands: at(13, 13) - 2, nudge: at(13, 18) - 1, tip: at(14, 3) - 2, go: at(14, 4), hold: at(15) - 2, again: at(15, 12) - 2, land: at(16) };
const HELD = 0.45;
export const fallT = (f: number) => (f < LAST.go ? 0 : f < LAST.hold ? HELD * ((f - LAST.go) / (LAST.hold - LAST.go)) : f < LAST.again ? HELD : HELD + (1 - HELD) * c01((f - LAST.again) / (LAST.land - LAST.again)));
/** line 15: the same slide on a normal table */
export const DEMO = { slide: at(15) + 1, tip: at(15, 3) + 4, go: at(15, 4) + 1, land: at(15, 11) + 2 };

/** a slice that slides off the right edge of a table: where it is and how far it has turned (radians, clockwise from the front). Before it goes it slides and tips over the edge; then it falls,
 *  turning at one steady speed. From a normal table (h = 0.75 m) that is half a turn; from ten feet it falls twice as long and does the whole turn. (Matthews 1995: a slice that slides off, not a thrown one) */
export const TIP = 0.3, SPIN_T = Math.sqrt(TOP / LOW), SPIN = (Math.PI - TIP) / 1; // radians per normal-table fall
export const slide = (c: V3, h: number, k: { slide: number; tip: number; x0?: number }, t: number): { p: V3; a: number } => {
  const y0 = h + SLICE.th / 2 + 0.002, x0 = k.x0 ?? 0.2, ex = TB.w, s = sm(k.slide), u = sm(k.tip);
  if (t <= 0) { const x = lp(x0, ex + 0.012, s), a = TIP * u, over = 0.1 * u; return { p: [c[0] + x + over, c[1] + y0 - over * Math.sin(a) - 0.02 * u, c[2] + 0.02], a }; }
  const q = t * Math.sqrt(h / LOW), a = TIP + SPIN * q, y = lp(y0 - 0.05, SLICE.th / 2, t * t); // q: how many normal-table falls have gone by
  return { p: [c[0] + lp(ex + 0.112, landX, 1 - (1 - t) ** 1.6), c[1] + y, c[2] + 0.02], a };
};

const N = LENS.normal, T = LENS.portrait, W = LENS.wide, HEAD = (p: V3): V3 => [p[0], p[1] + 1.3, p[2]], ME: V3 = [0, FOOT_Y, standZ], her = HEAD(UP_AT), S9 = (i: number): V3 => [LAWN[0] + NINE[i][0], 0.03, LAWN[2] + NINE[i][1]], KT: V3 = [KITCHEN[0] + TB.w - 0.12, LOW + 0.05, KITCHEN[2]], KF: V3 = [KITCHEN[0] + landX, 0.05, KITCHEN[2] + 0.02];
const HITS: Hit[] = [[SLIP.land, 0.5], [DRY.land, 0.45], [DEMO.land, 0.3], [LAST.land, 0.4]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "a man having breakfast at a table on ten-foot legs", why: "The strangest picture first, whole and already moving: a normal breakfast, three metres up.", on: [0.04, 2.12, -0.2], size: 4.75, az: -20, el: 13, at: [0, 0.02], lens: N },
  { id: "hook~round", who: "a man having breakfast at a table on ten-foot legs", why: "Slowly round and in, so that the height is felt and his calm face gets bigger.", join: { f: -24, n: 116 }, on: [0.04, 2.3, -0.2], size: 4.1, az: 6, el: 10, at: [0, 0.02], lens: N },
  { id: "ladder", who: "the ladder and his red sneakers", why: "The joke behind him: the thing he stands on is not safe at all. Down and round to it on the word.", join: { f: at(2) - 14, n: 38 }, on: [0, 2.62, -0.7], size: 3.35, az: -46, el: 3, at: [0, 0.02], lens: N, creep: 0.2 },
  { id: "butter", who: "his hands and his face", why: "Up to the man who has not noticed: he goes on buttering.", join: { f: at(2, 3) - 5, n: 30 }, on: [0, 3.42, -0.3], size: 1.75, az: -8, el: 9, at: [0, 0.12], lens: N, blur: 2, creep: 0.32 },
  { id: "window", who: "his neighbour's window, level with his face", why: "A cut: the only person in the world who sees him from here. Both faces at one height.", join: { cut: at(3) - 2 }, on: [0.9, 3.6, -0.95], size: 3.15, az: -46, el: 1, at: [0, 0.14], lens: T, blur: 1, creep: 0.3 },
  { id: "window~in", who: "the neighbour", why: "In on her face while she looks him in the eye and asks.", join: { f: at(3, 5) - 4, n: 40 }, on: her, size: 1.6, az: -30, el: 0, at: [0, 0.16], lens: N, blur: 2, creep: 0.16 },
  { id: "no", who: "the man", why: "His answer, as calm as the rest of his breakfast: a cut to the other side of the conversation.", join: { cut: at(4, 5) - 3 }, on: [0.02, 3.6, -0.5], size: 1.75, az: 26, el: 2, at: [0, 0.16], lens: N, blur: 2, creep: 0.35 },
  { id: "down", who: "the neighbour, looking down", why: "She gives up on him and looks for herself.", join: { cut: at(5) - 2 }, on: [her[0], her[1] - 0.05, her[2]], size: 1.9, az: 8, el: 3, at: [0, 0.16], lens: N, blur: 1 },
  { id: "lawn", who: "a perfectly good table on the lawn", why: "The lens follows her eyes: out of the window and down to the lawn, in one move.", join: { f: at(5, 3), n: 64 }, on: [LAWN[0], 0.4, LAWN[2]], size: 4.3, az: 26, el: 40, at: [0, 0.08], lens: N, creep: 0.35 },
  { id: "lawn~round", who: "nine slices of toast round the table", why: "Down and round the ring of toast while it is counted.", join: { f: at(6, 7) - 2, n: 66 }, on: [LAWN[0] + 0.05, 0.25, LAWN[2] + 0.1], size: 3.55, az: -12, el: 27, at: [0, 0.06], lens: N, creep: 0.4 },
  { id: "pair", who: "two slices, butter squeezed out at the edges", why: "Close enough to see it: every single one lies on its butter.", join: { f: at(6, 15) - 4, n: 40 }, on: [LAWN[0] + 0.42, 0.05, LAWN[2] + 0.72], size: 1.6, az: 4, el: 21, at: [0.12, 0.02], lens: N, blur: 2, creep: 0.25 },
  { id: "theory", who: "the neighbour, very sure", why: "Her theory, straight to his face: a cut back up to the window.", join: { cut: at(7) - 3 }, on: [her[0] + 0.03, her[1], her[2]], size: 2.0, az: -34, el: 1, at: [0, 0.16], lens: N, blur: 2, creep: 0.32 },
  { id: "goesin", who: "the neighbour, going in to her own breakfast", why: "She leaves the window and the lens goes down the wall with her, to the open kitchen doors.", join: { f: LEAVE + 2, n: 34 }, on: [KITCHEN[0] + 0.05, 1.12, KITCHEN[2] - 0.2], size: 2.75, az: -4, el: 4, at: [0, 0.1], lens: N },
  { id: "pleased", who: "the neighbour at her table", why: "In on the pleased face, and the toast at the edge comes into the picture.", join: { f: at(8, 7) - 6, n: 34 }, on: [KITCHEN[0] + 0.12, 1.14, KITCHEN[2] - 0.3], size: 1.95, az: 5, el: 4, at: [0, 0.14], lens: N, blur: 1 },
  { id: "slides", who: "her toast at the edge of her table", why: "Down to the toast as it starts to go.", join: { f: SLIP.slide - 14, n: 38 }, on: [KT[0] - 0.05, 1.0, KT[2]], size: 1.75, az: -6, el: 9, at: [0, 0.12], lens: N, blur: 2, creep: 0.26 },
  { id: "splat", who: "her toast on the kitchen floor", why: "The punchline, so a cut: we see it land and nothing of the way down.", join: { cut: SLIP.cut }, on: [KF[0], KF[1], KF[2]], size: 0.98, az: -8, el: 25, at: [0, 0.1], lens: N, blur: 2, creep: 0.25 },
  { id: "splat~up", who: "the neighbour, less pleased", why: "Up from the toast to the face it belongs to.", join: { f: at(9, 1) - 6, n: 36 }, on: [KITCHEN[0] + 0.14, 1.26, KITCHEN[2] - 0.3], size: 1.75, az: 4, el: 0, at: [0, 0.16], lens: N, blur: 2, creep: 0.2 },
  { id: "draw", who: "a dry slice that is getting a face", why: "Her experiment, seen from above, as it is drawn.", join: { cut: at(10) - 2 }, on: [KITCHEN[0] + 0.2, LOW + 0.04, KITCHEN[2] + 0.06], size: 1.3, az: -10, el: 40, at: [0, 0.08], lens: N, blur: 1 },
  { id: "draw~in", who: "a dry slice that is getting a face", why: "In on the little face.", join: { f: at(10, 2), n: 48 }, on: [KITCHEN[0] + 0.2, LOW + 0.04, KITCHEN[2] + 0.04], size: 0.86, az: 6, el: 36, at: [0, 0.1], lens: N, blur: 2, creep: 0.26 },
  { id: "flat", who: "the slice, flat on its face", why: "The same cut as the splat, because it is the same joke.", join: { cut: DRY.land - 3 }, on: [KF[0] - 0.02, KF[1], KF[2] + DRY_Z - 0.06], size: 0.98, az: 8, el: 25, at: [0, 0.1], lens: N, blur: 2, creep: 0.25 },
  { id: "flat~up", who: "the neighbour, speechless", why: "And up to her again: this time there is no theory left.", join: { f: at(11, 2) - 1, n: 38 }, on: [KITCHEN[0] + 0.14, 1.3, KITCHEN[2] - 0.3], size: 1.5, az: -4, el: -1, at: [0, 0.16], lens: N, blur: 2 },
  { id: "back", who: "the neighbour at the window again, with the evidence", why: "She was so quick that it needs a cut: up at the window, out of breath, the slice in her hand.", join: { cut: at(12) - 3 }, on: [0.9, 3.58, -0.95], size: 3.1, az: -46, el: 1, at: [0, 0.14], lens: T, blur: 1, creep: 0.3 },
  { id: "back~in", who: "the neighbour and the little face", why: "In on her and the slice as she has to say it.", join: { f: at(12, 2) - 2, n: 46 }, on: [her[0], her[1] - 0.06, her[2]], size: 1.65, az: -24, el: 0, at: [0, 0.14], lens: N, blur: 2, creep: 0.2 },
  { id: "noNo", who: "the man with his tea", why: "One word, over the rim of a mug: a cut to the man who knew it all along.", join: { cut: at(12, 10) - 3 }, on: [0.02, 3.6, -0.5], size: 1.7, az: 22, el: 2, at: [0, 0.16], lens: N, blur: 2, creep: 0.3 },
  { id: "last", who: "the last slice on his plate", why: "Down from his face to the one slice that is left.", join: { f: at(13) - 12, n: 46 }, on: [0.06, TOP + 0.16, -0.05], size: 1.35, az: 4, el: 20, at: [0, 0.1], lens: N, blur: 2, creep: 0.3 },
  { id: "edge", who: "the slice at the edge, and the neighbour behind it", why: "Round and along with his hands to the edge; she is leaning out of her window to see it.", join: { f: LAST.set - 4, n: 44 }, on: [0.5, TOP + 0.2, -0.05], size: 1.65, az: -36, el: 8, at: [-0.1, 0.02], lens: N, blur: 1, creep: 0.3 },
  { id: "edge~in", who: "the slice at the edge", why: "Closer for the nudge.", join: { f: LAST.hands + 2, n: LAST.go - LAST.hands + 6 }, on: [0.55, TOP + 0.17, 0], size: 1.2, az: -47, el: 5, at: [0, 0.06], lens: N, blur: 2, creep: 0.24 },
  { id: "watch", who: "both of them, watching it go", why: "A cut to where the toast is going: from down here we see it turn, and two faces above it that do not blink.", join: { cut: at(14, 4) - 1 }, on: [0.78, 3.12, -0.5], size: 3.5, az: -38, el: 3, at: [0, 0.16], lens: T },
  { id: "watch~in", who: "both of them, watching it go", why: "Closer, slower.", join: { f: at(14, 4) + 1, n: 54 }, on: [0.74, 2.98, -0.45], size: 3.0, az: -50, el: 1, at: [0, 0.16], lens: T },
  { id: "half", who: "the same slide at the normal table", why: "The first half of the answer, from the side, with every stage left hanging in the air: half a turn, and the floor is there.", join: { cut: at(15) - 3 }, on: [LAWN[0] + 0.42, 0.52, LAWN[2]], size: 1.85, az: -12, el: 7, at: [0, 0.06], lens: N, blur: 1, creep: 0.3 },
  { id: "half~round", who: "the same slide at the normal table", why: "Round to the side of it while it turns.", join: { f: at(15) + 2, n: 94 }, on: [LAWN[0] + 0.5, 0.44, LAWN[2]], size: 1.5, az: 6, el: 5, at: [0, 0.06], lens: N, blur: 1 },
  { id: "whole", who: "the last slice, all the way down from ten feet", why: "The second half: the same turn, with room to finish. The whole drop is in one picture.", join: { cut: LAST.again - 1 }, on: [0.5, 2.0, 0], size: 4.0, az: 12, el: 6, at: [0, 0.06], lens: N },
  { id: "whole~down", who: "the last slice", why: "Down with it to the grass, and there exactly when it lands.", join: { f: LAST.again + 10, n: 36 }, on: (f) => [landX, Math.max(0.12, slide(HIS, TOP, { slide: 1, tip: 1 }, fallT(f)).p[1]), 0.02], size: 1.45, az: 20, el: 14, at: [0, 0.08], lens: N, blur: 1 },
  { id: "whole~up", who: "the slice, butter-side up", why: "In on the butter.", join: { f: LAST.land + 3, n: 40 }, on: [landX, 0.05, 0.02], size: 0.82, az: 26, el: 25, at: [0, 0.1], lens: N, blur: 2 },
  { id: "two", who: "two tables on ten-foot legs", why: "Another morning, so a cut: the first picture again, with a second one next to it.", join: { cut: at(17) - 3 }, on: [0.8, 2.05, 0.1], size: 5.8, az: 14, el: 9, at: [0, 0.0], lens: N },
  { id: "two~in", who: "the two of them at breakfast", why: "Up and in to the two calm faces.", join: { f: at(17) + 2, n: 62 }, on: [0.86, 3.4, -0.1], size: 3.5, az: 28, el: 5, at: [0, 0.12], lens: N },
  { id: "pass", who: "the butter, on its way across", why: "The last line is about the butter, so in on the dish that changes hands.", join: { f: at(18) - 6, n: 46 }, on: [1.0, 3.4, -0.05], size: 3.1, az: 38, el: 6, at: [0, 0.12], lens: N, creep: 0.3 },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number): Exposure[] => shutter(SCENE, f);
export const cam = (f: number) => camera(SCENE, f);
void W; void end; void S9;

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), bust = (p: V3, w = 0.66, h = 0.9): Box => bx([p[0], p[1] + 1.28, p[2]], w, h, 0.1), slice = (p: V3): Box => bx(p, 0.27, 0.08, 0.27), TF = (f: number) => slide(HIS, TOP, { slide: 1, tip: 1 }, fallT(f)).p;
const cook = bust([COOK[0], COOK[1], COOK[2]]);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bx([0, 2.05, -0.3], 1.0, 4.0, 0.7), ladder: bx([0, 1.95, -0.7], 0.45, 1.1), butter: bx([0, 3.55, standZ], 0.7, 1.0), "window~in": bust(UP_AT), no: bust(ME), down: bust(UP_AT), lawn: bx([LAWN[0], 0.3, LAWN[2]], 1.45, 0.6, 1.3), pair: bx([LAWN[0] + 0.25, 0.03, LAWN[2] + 0.75], 0.3, 0.08, 0.3), theory: bust(UP_AT, 0.8),
  goesin: bx([KITCHEN[0], 1.0, KITCHEN[2]], 1.0, 1.4), pleased: cook, slides: slice(KT), splat: slice(KF), "splat~up": cook, draw: slice([KITCHEN[0] + 0.2, LOW + 0.02, KITCHEN[2] + 0.02]), flat: slice([KF[0], KF[1], KF[2] + DRY_Z]), "flat~up": cook, "back~in": bust(UP_AT, 0.8), noNo: bust(ME), last: slice([0, TOP + 0.05, 0]), edge: slice([0.42, TOP + 0.05, 0]),
  half: bx([LAWN[0] + 0.55, 0.45, LAWN[2]], 0.6, 0.9), whole: (f) => slice(TF(f)), "whole~down": (f) => slice(TF(f)), "whole~up": slice([landX, 0.03, 0.02]), two: bx([0.76, 2.1, 0.0], 2.5, 4.0, 0.7), "two~in": bx([0.76, 3.6, -0.3], 1.7, 0.9, 0.3),
};
/** two people in one picture: both heads have to be in it */
const head = (p: V3): Box => bx([p[0], p[1] + 1.33, p[2]], 0.5, 0.62, 0.05), HEADS: Record<string, Box[]> = { window: [head(ME), head(UP_AT)], back: [head(ME), head(UP_AT)], watch: [head([ME[0] + 0.1, ME[1], ME[2]]), head(UP_AT)], pass: [head(ME), head([HERS[0], FOOT_Y - 0.04, HERS[2] + standZ])] };
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.flatMap((s) => { const b = BOXES[s.id] ?? BOXES[s.id.split("~")[0]]; return b ? [{ shot: s.id, a: arriveOf(s), box: b }] : HEADS[s.id.split("~")[0]].map((box, i) => ({ shot: s.id, a: arriveOf(s), box, note: i ? "her head" : "his head" })); });
