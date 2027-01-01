// "How to Win an Argument You Already Lost": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2027-01-01 (only its pauses shortened).
// The narrator gives calm, terrible advice; the pictures carry it out to the letter. Nobody speaks. The goat only looks and chews, until the last line.
// The dining room: the table stands at the origin, his chair behind it (-z), the door in the back wall on the right. Later the goat's chair stands in front of the table, like a throne.
import { Box, LENS } from "../../shared/framing";
import { Hit, Scene, V3, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
export { TOTAL };
export type { V3 };
const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** 0 before a, up over `up` frames, down again over `down` frames before b */
export const span = (f: number, a: number, b: number, up = 8, down = 8) => sm((f - a) / up) * (1 - sm((f - b + down) / down));

// ---- places (metres) ----
export const ROOM = { x0: -3.2, x1: 3.2, z0: -3.2, z1: 5.6, h: 3.0 }, DOOR = { a: 1.7, b: 2.65, h: 2.2 };
/** seats: him, the man, the lady, the lad, the old lady, the uncle */
export const TABLE = { top: 0.76, r: 0.95, seats: [[-0.16, -1.3], [0.9, -1.02], [-1.08, -0.82], [1.34, -0.3], [-1.34, 0.02], [1.24, 0.62]] as [number, number][] };
export const HIM: V3 = [-0.16, -0.1, -1.3], MANS: V3 = [0.9, -0.1, -1.02], /** the man on his feet, leaning in over his shoulder */ LOOM: V3 = [0.2, 0.44, -1.68], THUMB: V3 = [0.4, 1.17, -1.02];
/** later: the goat's chair in front of the table, the man on his knees beside it, him in the door */
export const THRONE: V3 = [0.1, 0, 2.05], KNEEL: V3 = [0.86, 0.02, 2.2], ENTRY: V3 = [2.17, 0, -2.86];
export const BED = { w: 1.25, z0: -1.55, z1: 0.75, nx: 1.02, nz: -1.3 }, LAMPS = [-3, 1, 5, 9, 13, 17], STREET = { len: 15, first: 1.7, step: 1.45 }, GOATF: V3 = [0.8, 0, -0.15], GS = 1.45;

// ---- the beats of the acting ----
export const LOUD = at(4, 15) - 2, SIP = at(4, 19) + 2, SLIDE5 = at(5) + 2, EYES = at(6, 6) - 3, SINK = at(6, 10) - 2, GONE = at(6, 14) + 1, PEEK = at(7) - 1, CAUGHT = at(7, 3) - 2, FOUND = at(8, 4), SEATED = at(8, 7) - 3, HOODUP = at(8, 14), DUCK = at(8, 16) - 2, JOKE2 = at(9) - 2, HA = at(10) - 1, STOPS = at(10, 5) - 1, TUCK = at(12) - 2, SPIN = at(13, 9), THREE = at(13, 13) + 4, SNAP = at(14) - 2, UP = at(14, 5) - 4, RUN0 = at(15) - 2, KICK = at(15, 14) + 1, RUN1 = KICK - 11, HERO = at(17) - 2, YOU = at(17, 5) - 1, FORK = at(18, 2) + 2, CLANG = FORK + 11, TURN = at(19, 3) - 6, LOOKS = at(19, 5) - 1, LAUGH = at(19, 10) - 2, AGAIN = TOTAL - 26;
/** how far he has run down the street, x */
export const runX = (f: number) => lp(0.4, 14.2, (f - RUN0) / (RUN1 - RUN0));
/** his eyes stay at this height when he sinks under the table */
export const EYE_Y = 1.215;
export const sunk = (f: number) => 0.9 * sm((f - SINK) / (GONE - SINK - 4));

const N = LENS.normal, W = LENS.wide, P = LENS.portrait;
const HOOK = { on: [0.085, 1.31, -1.15] as V3, az: 3, el: -2, at: [0, 0.14] as [number, number], lens: W }, HOOK_SIZE = 2.2;
const HITS: Hit[] = [[LOUD + 2, 0.4], [EYES + 4, 0.7], [PEEK + 3, 0.5], [SNAP, 0.7], [KICK, 1.1], [YOU, 0.7], [CLANG, 0.25], [LAUGH, 0.5]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "his head, and next to it a thumb that looks exactly like it", why: "The strangest picture first: a man laughs over his shoulder and holds up a thumb in a little hoodie, with his face on it.", ...HOOK, size: HOOK_SIZE, creep: 0.3 },
  { id: "hook~all", who: "the whole table, howling", why: "Back, because it says in front of everyone.", join: { f: at(1, 4) - 12, n: 62 }, on: [0.05, 1.05, -0.62], size: 4.95, az: -9, el: 9, at: [0, 0.14], lens: W, creep: 0.25 },
  { id: "gravy", who: "gravy on a tie", why: "A cut to the man who said it, dinner first.", join: { cut: at(2) - 2 }, on: [0.62, 1.3, -1.6], size: 1.08, az: 10, el: 0, at: [0, 0.16], lens: N, creep: 0.5 },
  { id: "gravy~thumb", who: "the thumb", why: "Up from the gravy and along his arm, to what the gravy was used for.", join: { f: at(2, 6) - 4, n: 40 }, on: [0.38, 1.24, -1.06], size: 1.42, az: 6, el: 0, at: [0, 0.16], lens: N, creep: 0.3 },
  { id: "right", who: "him and the thumb, side by side", why: "Across to him, and there is nothing left to say: same hood, same face, same blink.", join: { f: at(3) - 10, n: 32 }, on: [0.1, 1.23, -1.14], size: 2.02, az: 0, el: 0, at: [0, 0.14], lens: N, creep: 0.25 },
  { id: "laugh", who: "everybody but him", why: "A cut to the other side of the table, where it is not getting any better.", join: { cut: at(4) - 2 }, on: [0.0, 1.05, -0.62], size: 4.7, az: 13, el: 14, at: [0, 0.14], lens: W, creep: 0.35 },
  { id: "laugh~him", who: "him, looking for somebody who isn't laughing", why: "In to the only quiet face.", join: { f: at(4, 5) - 6, n: 28 }, on: [-0.08, 1.24, -1.2], size: 2.1, az: 10, el: 1, at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "laugh~loud", who: "him, laughing much too hard", why: "Closer, for a laugh that is bigger than his face.", join: { f: at(4, 11) - 2, n: 30 }, on: [-0.14, 1.22, -1.2], size: 1.62, az: -8, el: -1, at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "sip", who: "him and an empty glass", why: "Back just enough for the elbow: he drinks nothing, for a long time.", join: { f: at(4, 17) - 2, n: 32 }, on: [-0.1, 1.24, -1.18], size: 1.95, az: -16, el: 1, at: [0, 0.12], lens: N, creep: 0.35 },
  { id: "aside", who: "his eyes, sliding to us over the glass", why: "Round to the front: he has noticed that we are here.", join: { f: at(5) - 8, n: 20 }, on: [-0.16, 1.2, -1.15], size: 1.45, az: 0, el: 0, at: [0, 0.14], lens: P, creep: 0.3 },
  { id: "aside~plan", who: "him, explaining it behind his hand, with the man still laughing above him", why: "Back a little, so that it stays a secret from somebody.", join: { f: at(5, 4) - 4, n: 30 }, on: [-0.02, 1.32, -1.25], size: 2.2, az: 12, el: -1, at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "step1", who: "him and the man, side by side", why: "A cut to step one: he checks left, he checks right.", join: { cut: at(6) - 2 }, on: [0.35, 1.12, -1.1], size: 3.35, az: -4, el: 2, at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "stare", who: "his eyes", why: "The strangest picture of the film (owner): they grow until there is no face left, and the room starts to lean.", join: { f: EYES - 14, n: 30 }, on: [-0.14, EYE_Y + 0.02, -1.2], size: 1.5, az: -7, el: 0, at: [0, 0.12], lens: W, roll: 5, creep: 0.7 },
  { id: "sink", who: "a man going down like a ship, and two eyes that are not coming with him", why: "Back to both of them: the body leaves, the eye contact does not.", join: { f: at(6, 9), n: 38 }, on: [0.36, 1.1, -1.1], size: 3.35, az: 3, el: 1, at: [0, 0.14], lens: W, roll: -3, creep: 0.35 },
  { id: "under", who: "four faces that have lifted the tablecloth", why: "A cut to where he thinks he is safe.", join: { cut: PEEK }, on: [0.0, 0.42, 0.1], size: 2.25, az: 0, el: 2, at: [0, -0.1], lens: LENS.ultra, creep: 0.6 },
  { id: "farm", who: "him at a farm gate at sunset, with a spare hoodie", why: "A cut to step two, and to fresh air.", join: { cut: at(8) - 2 }, on: [0.0, 0.95, 0.1], size: 3.5, az: 14, el: 3, at: [0, 0.1], lens: W, creep: 0.6 },
  { id: "farm~goat", who: "a goat", why: "Along his arm to the first one he finds.", join: { f: at(8, 2) - 2, n: 26 }, on: [0.36, 1.12, 0.34], size: 1.75, az: 8, el: 1, at: [0, 0.12], lens: N, creep: 0.8 },
  { id: "chair", who: "the goat, in his chair, in his hoodie", why: "A cut to the finished plan.", join: { cut: SEATED }, on: [-0.12, 1.12, -1.15], size: 2.2, az: 6, el: 0, at: [0, 0.12], lens: N, creep: 0.35 },
  { id: "chair~all", who: "the whole table, suspecting nothing", why: "Back, to see it work.", join: { f: at(8, 15) - 2, n: 44 }, on: [0.02, 1.02, -0.66], size: 4.95, az: -8, el: 8, at: [0, 0.14], lens: W, creep: 0.25 },
  { id: "joke", who: "the thumb again, next to the goat", why: "In to the first picture of the film, with one thing changed.", join: { f: JOKE2 - 10, n: 30 }, on: [0.1, 1.29, -1.15], size: 2.35, az: 3, el: -1, at: [0, 0.14], lens: W, creep: 0.3 },
  { id: "joke~goat", who: "the goat, looking at him", why: "A slow push in, for as long as it takes.", join: { f: at(9, 7) - 10, n: 34 }, on: [-0.13, 1.1, -0.98], size: 1.45, az: 14, el: 0, at: [0, 0.14], lens: N, creep: 0.55 },
  { id: "ha", who: "the man, laughing", why: "A cut, face against face.", join: { cut: HA }, on: [0.22, 1.74, -1.6], size: 1.45, az: 10, el: -3, at: [0, 0.14], lens: N, creep: 0.5 },
  { id: "chews", who: "the goat, chewing", why: "And back: nothing has changed here.", join: { cut: at(10, 2) - 2 }, on: [-0.13, 1.1, -0.96], size: 1.25, az: 22, el: -1, at: [0, 0.14], lens: N, creep: 0.6 },
  { id: "stops", who: "the man, no longer laughing", why: "And back again: something has changed here.", join: { cut: STOPS }, on: [0.22, 1.74, -1.6], size: 1.45, az: 8, el: -3, at: [0, 0.14], lens: N, creep: 0.7 },
  { id: "star", who: "the goat and its new friends", why: "Back, to see who the table belongs to now.", join: { f: at(11) - 6, n: 36 }, on: [-0.1, 1.08, -0.9], size: 3.2, az: -14, el: 5, at: [0, 0.14], lens: W, creep: 0.35 },
  { id: "star~sweat", who: "the man, alone at the end of it", why: "Past the goat to the one who is sweating.", join: { f: at(11, 5) - 2, n: 26 }, on: [0.86, 1.16, -1.0], size: 1.7, az: 4, el: 1, at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "bed", who: "him, tucked in, hood up", why: "A cut to step three, from above: it is a very tidy bed.", join: { cut: TUCK }, on: [0.0, 0.62, -0.62], size: 4.1, az: 0, el: 74, at: [0, 0.06], lens: W, creep: 0.9 },
  { id: "bed~awake", who: "him, not asleep at all", why: "Down to his face: that is what not having the answer looks like.", join: { f: at(13) - 8, n: 34 }, on: [0.0, 0.68, -1.08], size: 1.85, az: 6, el: 72, at: [0, 0.1], lens: N, creep: 0.7 },
  { id: "clock", who: "a clock in a hurry", why: "A cut to the night going by.", join: { cut: at(13, 9) - 1 }, on: [BED.nx, 0.68, BED.nz + 0.06], size: 0.9, az: -10, el: 7, at: [0, 0.14], lens: N, creep: 1.0 },
  { id: "calm", who: "him, asleep, in the moonlight", why: "A cut to peace and quiet.", join: { cut: at(13, 16) - 1 }, on: (f) => [0.05 - 0.004 * (f - at(13, 16)), 0.66, -0.7], size: 3.25, az: 18, el: 54, at: [0, 0.08], lens: W, creep: 0.9 },
  { id: "calm~face", who: "his sleeping face", why: "Closer and closer, because something is about to happen in there.", join: { f: at(13, 17) + 2, n: 72 }, on: [0.0, 0.68, -1.1], size: 2.2, az: 2, el: 73, at: [0, 0.1], lens: N, creep: 0.9 },
  { id: "idea", who: "him, sitting straight up in golden light", why: "A cut to the greatest moment of his life.", join: { cut: UP }, on: [0.0, 1.3, -0.95], size: 2.55, az: 0, el: -3, at: [0, 0.1], lens: W, creep: 0.45 },
  { id: "run", who: "him, running through the rain", why: "A cut to an action film.", join: { cut: RUN0 }, on: (f) => [runX(f) + 0.25, 0.98, 0], size: 2.9, az: 16, el: 2, at: [0, 0.1], lens: W, creep: 0.2 },
  { id: "run~shoe", who: "one yellow shoe, one sock", why: "Down to the detail he did not wait for.", join: { f: at(15, 8) - 9, n: 16 }, on: (f) => [runX(f) + 0.06, 0.2, 0], size: 1.5, az: 8, el: 5, at: [0, 0.06], lens: W },
  { id: "run~front", who: "him, coming straight at the door", why: "Up and round to the front: nothing is going to stop him.", join: { f: at(15, 10) + 2, n: 18 }, on: (f) => [runX(f) + 0.1, 1.05, 0], size: 2.3, az: 56, el: 0, at: [0, 0.1], lens: W },
  { id: "kick", who: "the door", why: "A cut to the inside of it.", join: { cut: RUN1 }, on: [2.12, 1.12, -3.0], size: 3.0, az: -10, el: 1, at: [0, 0.06], lens: W, creep: 0.3 },
  { id: "kick~all", who: "the dining room, hours later", why: "Back past everybody: they are all still here, and there is a new order.", join: { f: at(16) - 8, n: 44 }, on: [0.5, 1.0, 1.3], size: 4.5, az: 12, el: 7, at: [0, 0.12], lens: W, creep: 0.25 },
  { id: "kick~knees", who: "the man on his knees", why: "Down to the one who has changed most.", join: { f: at(16, 5) - 2, n: 30 }, on: [0.8, 0.78, 2.15], size: 1.95, az: -12, el: 3, at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "kick~goat", who: "the goat, still chewing", why: "Across to the one who has not.", join: { f: at(16, 12) - 6, n: 28 }, on: [0.18, 1.06, 2.15], size: 1.75, az: 10, el: 0, at: [0, 0.14], lens: N, creep: 0.4 },
  { id: "hero", who: "him, in the door, against the storm", why: "A cut to the moment he has run nine streets for, from below.", join: { cut: HERO }, on: [2.17, 1.06, -2.8], size: 2.55, az: -12, el: -7, at: [0, 0.1], lens: W, creep: 0.3 },
  { id: "hero~you", who: "him, pointing", why: "A jump closer on the word.", join: { f: YOU - 7, n: 12, ease: "lunge" }, on: [2.14, 1.2, -2.7], size: 1.95, az: -6, el: -6, at: [0, 0.1], lens: W, creep: 0.45 },
  { id: "quiet", who: "everybody, looking at him", why: "A cut to what he sees: nobody even blinks. A fork falls.", join: { cut: at(18) - 2 }, on: (f) => [0.5 + 0.002 * (f - at(18)), 0.95, 1.95 - 0.003 * (f - at(18))], size: 4.0, az: 150, el: 4, at: [0, 0.12], lens: W, creep: 0.7 },
  { id: "quiet~turn", who: "the goat, turning round", why: "In to the one that moves.", join: { f: TURN - 6, n: 30 }, on: [0.12, 1.1, 1.9], size: 1.62, az: 156, el: 1, at: [0, 0.14], lens: N, creep: 0.5 },
  { id: "head", who: "his head", why: "A cut to what it is looking at.", join: { cut: LOOKS + 1 }, on: [2.17, 1.3, -2.8], size: 1.42, az: -8, el: 0, at: [0, 0.12], lens: N, creep: 0.5 },
  { id: "bleat", who: "the goat, laughing", why: "A cut to the first and last thing it has to say.", join: { cut: LAUGH - 2 }, on: [0.12, 1.12, 1.88], size: 1.6, az: 158, el: -2, at: [0, 0.12], lens: W, creep: 0.5 },
  { id: "again", who: "his head, and next to it a thumb that looks exactly like it", why: "A cut to where it all began: the same chair, the same thumb, the same table. This runs straight into frame 0.", join: { cut: AGAIN }, ...HOOK, size: HOOK_SIZE / (1 - 0.006) ** 26, creep: 0.6 },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.2): Box => ({ c, w, h, d }), run = (f: number, y: number, w: number, h: number) => bx([runX(f), y, 0], w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bx([0.1, 1.22, -1.15], 0.98, 0.66), "hook~all": bx([0.02, 1.1, -0.9], 1.9, 1.1), gravy: bx([0.62, 1.28, -1.6], 0.4, 0.42), "gravy~thumb": bx([0.4, 1.2, -1.02], 0.4, 0.5), right: bx([0.1, 1.21, -1.15], 0.96, 0.6), laugh: bx([0, 1.1, -0.9], 1.7, 1.0), "laugh~him": bx([-0.16, 1.15, -1.25], 0.66, 0.8), "laugh~loud": bx([-0.16, 1.2, -1.25], 0.64, 0.62), sip: bx([-0.14, 1.18, -1.2], 0.7, 0.7), aside: bx([-0.16, 1.2, -1.25], 0.6, 0.6), "aside~plan": bx([-0.06, 1.2, -1.25], 0.75, 0.75),
  step1: bx([0.36, 1.12, -1.15], 1.45, 0.8), stare: bx([-0.16, EYE_Y, -1.25], 0.58, 0.5), sink: bx([0.36, 1.1, -1.15], 1.45, 0.8), under: bx([0, 0.3, 0.15], 0.8, 0.5), farm: bx([0.0, 0.8, 0.1], 1.6, 1.5), "farm~goat": bx([0.36, 1.1, 0.34], 0.6, 0.75), chair: bx([-0.16, 1.12, -1.1], 0.75, 0.9), "chair~all": bx([0, 1.05, -0.9], 1.9, 1.1), joke: bx([0.05, 1.22, -1.12], 0.95, 0.75), "joke~goat": bx([-0.13, 1.08, -0.95], 0.45, 0.6), ha: bx([0.22, 1.74, -1.6], 0.56, 0.5), chews: bx([-0.13, 1.08, -0.95], 0.4, 0.5), stops: bx([0.22, 1.74, -1.6], 0.54, 0.5), star: bx([-0.14, 1.05, -1.0], 1.3, 0.9), "star~sweat": bx([0.88, 1.12, -1.0], 0.7, 0.75),
  bed: bx([0, 0.6, -0.7], 1.2, 0.3, 1.9), "bed~awake": bx([0, 0.66, -1.12], 0.66, 0.1, 0.62), clock: bx([BED.nx, 0.68, BED.nz], 0.26, 0.32, 0.08), calm: bx([0, 0.62, -0.85], 0.9, 0.2, 1.2), "calm~face": bx([0, 0.66, -1.12], 0.62, 0.1, 0.56), idea: bx([0, 1.2, -1.0], 0.95, 1.0), run: (f) => run(f, 0.85, 0.9, 1.5), "run~shoe": (f) => run(f, 0.22, 0.6, 0.4), "run~front": (f) => run(f, 1.1, 0.75, 0.9), kick: bx([2.17, 1.0, -3.0], 1.0, 1.8), "kick~all": bx([0.5, 0.9, 1.9], 1.5, 1.4), "kick~knees": bx([0.86, 0.75, 2.2], 0.72, 0.85), "kick~goat": bx([0.12, 1.0, 2.15], 0.6, 0.9), hero: bx([2.17, 0.95, -2.86], 0.9, 1.5), "hero~you": bx([2.17, 1.15, -2.8], 0.8, 0.85), quiet: bx([0.45, 0.95, 2.0], 1.4, 1.2), "quiet~turn": bx([0.1, 1.1, 1.9], 0.6, 0.75), head: bx([2.17, 1.31, -2.86], 0.62, 0.56), bleat: bx([0.1, 1.12, 1.88], 0.55, 0.7), again: bx([0.1, 1.22, -1.15], 0.98, 0.66),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), box: BOXES[s.id] }));
