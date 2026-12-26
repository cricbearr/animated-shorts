// "Why This Village Has 300 Graves": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-25 (1.22x, only its pauses shortened).
// One place: a graveyard at the foot of a hill. North (-z) is the hill with three hundred stones, east (+x) the gate and the road, west (-x) the village.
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

// ---- the place (metres). The grave is the origin, its long side runs north to south ----
export const HILL = { z0: -6.6, z1: -44, k: 0.47 }, GATE_X = 11, ROAD_Z = 1.9, HALL: V3 = [120, 0, 0];
export const hillY = (x: number, z: number) => { const t = Math.max(0, HILL.z0 - Math.max(z, HILL.z1)), side = 1 - 0.55 * sm((Math.abs(x) - 17) / 26); return HILL.k * t * sm(t / 7) * side; };
/** the pit he digs: he stands west of the coffin, facing east */
export const PIT = { d: 0.34 }, DIG: V3 = [-0.74, -PIT.d, 0.12], COFFIN_PIT: V3 = [0.03, -PIT.d - 0.02, 0];

// ---- the people ----
export const CRIER0: V3 = [-0.1, 0, -1.72], NEIGH0: V3 = [-0.76, 0, -1.66], GIRL0: V3 = [0.54, 0, -1.7], ELDER0: V3 = [1.42, 0, -1.92], BOY0: V3 = [-1.36, 0, -1.5], TOM0: V3 = [0.25, 0, -4.95];
/** the four who let the coffin down on two ropes */
export const BEARERS: V3[] = [[-1.36, 0, -0.5], [1.34, 0, -0.5], [-1.36, 0, 0.62], [1.34, 0, 0.62]];
/** the other thirty, four rows behind the first one */
export const CROWD: V3[] = [[-2.72, -2.5, 8], [-3.24, -2.24, 8], [-3.86, -2.62, 8], [-4.62, -2.1, 6]].flatMap(([z, x0, n], r) => Array.from({ length: n }, (_, i): V3 => { const q = Math.sin(i * 12.7 + r * 5.1) * 0.5, x = x0 + i * 0.66 + (r === 3 && i > 2 ? 0.95 : 0); return [x + 0.09 * q, 0, z + 0.14 * Math.sin(i * 7.3 + r * 2.9)]; }));

// ---- what happens when ----
const mv = (a: V3, b: V3, f0: number, f1: number, e = 0.16) => (f: number): V3 => { const k = c01((f - f0) / (f1 - f0)), q = k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e); return mix3(a, b, q); };
/** line 1-6: the coffin goes down, a hand's width at a time */
export const coffinY = (f: number) => { const n = Math.floor(f / 22), u = (f / 22) % 1; return Math.max(-0.72, 0.6 - 0.085 * (n + sm(u * 1.35))); };
/** line 2: he rides in standing on the first of ten carts (its middle; the horse is 2.15 m ahead) */
export const RIDE = { a: at(1, 8), b: at(3) - 2 }, CART_STOP = 5.7, rideX = (f: number) => { const u = c01((f - RIDE.a) / (RIDE.b - RIDE.a)), D = 9.4; return CART_STOP + D * (1 - (u < 0.62 ? u * 1.235 : 1 - 0.2343 * ((1 - u) / 0.38) ** 2)); };
export const TAX_CART = (f: number): V3 => [rideX(f) + 0.28, 0.82, ROAD_Z];
export const TAX1: V3 = [1.72, 0, -0.98], TAX2: V3 = [1.14, 0, -1.12];
/** line 7: he counts them, walking along the first row */
export const COUNT = { a: at(7) + 1, b: at(7, 5) }, countWalk = mv([1.0, 0, -1.02], [-1.5, 0, -0.98], COUNT.a, COUNT.b);
/** lines 8-9: behind the last row */
export const TAX_BACK: V3 = [1.04, 0, -5.62];
/** line 7: the lens comes from the far end of the graveyard, over all the stones, down to his face behind the last row */
export const DRONE = { f: at(7, 6) - 5, n: at(7, 12) - at(7, 6) + 1 }, TAX_HILL: V3 = [0.95, 0, -5.75];
/** line 10: he sneaks in; line 10-11: he digs. Each stroke lifts one shovelful */
export const SNEAK = { a: at(10) - 6, b: at(10, 13) + 4 }, sneakWalk = mv([-4.5, 0, 0.62], [-0.74, 0, 0.12], SNEAK.a, SNEAK.b, 0.1);
export const STROKES = [at(10, 16) - 4, at(10, 16) + 13, at(11) + 4], CLONK = at(11, 3), DIG_T = { a: STROKES[0] + 5, b: CLONK };
export const dugAt = (f: number) => STROKES.reduce((s, x) => s + sm((f - x - 5) / 6) / STROKES.length, 0);
/** the last soil comes off the lid when the shovel has hit it */
export const bareAt = (f: number) => sm((f - CLONK) / 9);
/** the lid: he lifts it (radians it has opened), the grain spills, and he hears something behind him */
export const LID = { grip: at(11, 5) - 4, up: at(11, 10) - 2, open: at(11, 12) + 8 }, lidAt = (f: number) => { const u = c01((f - LID.up) / (LID.open - LID.up)); return 1.86 * (0.12 * sm(u / 0.35) + 0.88 * sm((u - 0.3) / 0.7)); };
export const SPILL = at(12, 5) - 6, TURN = { a: at(14, 5) - 2, b: at(14, 8) + 10 };
/** line 13: what the funerals are for */
export const POUR = { a: at(13) - 30, b: at(13, 6) + 2, shut: at(13, 7) }, SAD = at(13, 8);
/** line 16: Old Tom comes forward; the coffin stands behind him */
export const TOM_N: V3 = [-1.62, 0, 0.34], BOX_N: V3 = [-2.12, 0, -1.62], BOX_FAR: V3 = [-3.15, 0, -1.55];
/** the crowd at night, holding lanterns: rows west of the pit */
export const NIGHT: V3[] = [[-3.15, 7, 0.86], [-3.9, 8, 0.82], [-4.65, 9, 0.8], [-5.45, 9, 0.84]].flatMap(([x, n, dz], r) => Array.from({ length: n }, (_, i): V3 => { const z = (i - (n - 1) / 2) * dz + 0.1 * Math.sin(i * 5.3 + r) + 0.1; return [x - 0.05 * z * z + 0.12 * Math.sin(i * 9.1 + r * 3), 0, z]; })).filter(([x, , z]) => !(x > -3.7 && Math.abs(z - BOX_N[2]) < 0.75));
/** line 17: next autumn, a bigger collector before the king */
export const FAT: V3 = [HALL[0] + 0.42, 0, HALL[2] + 0.3], KING_AT: V3 = [HALL[0] - 0.62, 0.8, HALL[2] - 1.75], BUTTON = at(17, 7) + 9;

const N = LENS.normal, W = LENS.wide;
const HITS: Hit[] = [[CLONK, 0.4], [POUR.shut + 6, 0.35], [at(15), 0.35]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "a whole village crying over a coffin", why: "The strangest picture first, already moving: forty people sob, the coffin goes down, three hundred stones behind them, and one of them is nearly laughing.", on: [-0.08, 1.24, -1.72], size: 4.5, az: 5, el: 13, at: [0, 0.2], lens: W },
  { id: "hook~in", who: "the big man who cries loudest", why: "In on the joke while the line lands: he peeks at his neighbour, who does not know either.", join: { f: 34, n: 54 }, on: [-0.34, 1.42, -1.72], size: 3.2, az: -4, el: 6, at: [0, 0.18], lens: N, creep: 0.12 },
  { id: "ride", who: "the tax collector on the first of ten carts", why: "The trouble comes through the gate: the lens leaves the grave and swings to the road, in one move.", join: { f: at(2) - 5, n: 32 }, on: (f) => { const p = TAX_CART(f); return [p[0] - 2.3, 1.6, p[2]]; }, size: 6.7, az: -64, el: 7, at: [0, 0.04], lens: N },
  { id: "share", who: "the tax collector", why: "In and under him as he shouts: from down here he is as big as he thinks he is.", join: { f: at(2, 9) - 2, n: 30 }, on: [TAX_CART(9999)[0], 2.3, ROAD_Z], size: 2.7, az: -40, el: -7, at: [0, 0.12], lens: N, creep: 0.2 },
  { id: "sniff", who: "the whole village", why: "The answer to his shout is forty noses at once: a hard cut to what he sees.", join: { cut: at(4) - 3 }, on: [0.1, 1.3, -2.3], size: 4.7, az: 7, el: 9, at: [0, 0.14], lens: N, creep: 0.25 },
  { id: "elder", who: "the village elder", why: "Along the row to the one who does the talking, with the saddest face he owns.", join: { f: at(4, 3) + 8, n: 26 }, on: [ELDER0[0], 1.52, ELDER0[2]], size: 2.0, az: 14, el: 1, at: [0, 0.14], lens: N, blur: 2, creep: 0.22 },
  { id: "doubt", who: "the collector and the elder", why: "He does not buy it: a cut, and he stands right in front of the old man.", join: { cut: at(5) - 3 }, on: [1.56, 1.42, -1.42], size: 3.1, az: -66, el: 1, at: [0, 0.12], lens: N },
  { id: "doubt~in", who: "the collector and the elder", why: "In on the two of them as his question gets sharper.", join: { f: at(5) + 2, n: at(5, 8) - at(5) + 6 }, on: [1.56, 1.42, -1.42], size: 2.55, az: -52, el: 1, at: [0, 0.12], lens: N },
  { id: "looks", who: "everybody, looking at everybody", why: "His simple question goes round the whole village: back out to see all the heads turn.", join: { f: at(5, 8) + 4, n: 26 }, on: [-0.35, 1.3, -2.1], size: 4.2, az: -8, el: 5, at: [0, 0.14], lens: N },
  { id: "somebody", who: "the boy", why: "Down to the smallest one there, who is only guessing.", join: { f: at(5, 13) - 10, n: 24 }, on: [BOY0[0], 0.98, BOY0[2]], size: 2.0, az: -6, el: 2, at: [0, 0.12], lens: N, blur: 2, creep: 0.2 },
  { id: "shaking", who: "the mourner, and the collector bending down to her", why: "He sees grief; the lens stands where he stands, close to both.", join: { cut: at(6) - 3 }, on: [0.8, 1.42, -1.45], size: 2.35, az: -34, el: 0, at: [0, 0.12], lens: N, blur: 1, creep: 0.14 },
  { id: "giggle", who: "her face behind the handkerchief", why: "And round to the side he can't see.", join: { f: at(6, 7) - 2, n: 30 }, on: [GIRL0[0] - 0.02, 1.5, GIRL0[2]], size: 1.35, az: -4, el: -1, at: [0, 0.1], lens: N, blur: 3, creep: 0.18 },
  { id: "count", who: "the collector, counting the first row", why: "So he does the sum himself: walk along with him, finger out, past every sad face.", join: { f: at(7) - 3, n: 22 }, on: (f) => { const p = countWalk(f); return [p[0] - 0.12, 1.42, p[2]]; }, size: 2.75, az: 3, el: 2, at: [0, 0.12], lens: N },
  { id: "stones", who: "three hundred gravestones, the whole graveyard, the whole village", why: "The other half of the sum in one flight: from the far end of the graveyard, over every row, down to the man who is counting them.", join: { cut: DRONE.f - 2 }, on: [0.4, 1.5, -15.5], size: 38, az: 183, el: 36, at: [0, 0.02], lens: W },
  { id: "stones~face", who: "his face", why: "The flight ends on him: he has counted every one, and it can't be true.", join: { f: DRONE.f, n: DRONE.n }, on: [TAX_HILL[0], 1.62, TAX_HILL[2]], size: 1.72, az: 172, el: 4, at: [0, 0.1], lens: N, blur: 2, creep: 0.2 },
  { id: "name", who: "the collector and a man in the back row", why: "The sum does not work, so he asks the first man he sees, behind the last row.", join: { cut: at(8, 2) - 4 }, on: [0.5, 1.3, -5.42], size: 2.85, az: 82, el: 2, at: [0, 0.12], lens: N },
  { id: "name~in", who: "the collector and a man in the back row", why: "Closer to both, so that the stone between them can be read.", join: { f: at(8, 2), n: at(8, 11) - at(8, 2) - 6 }, on: [0.5, 1.3, -5.42], size: 2.45, az: 70, el: 2, at: [0, 0.12], lens: N },
  { id: "tom", who: "Old Tom", why: "In on the dead man, who could not be happier.", join: { f: at(8, 11) - 4, n: 26 }, on: [TOM0[0] + 0.02, 1.26, TOM0[2]], size: 1.55, az: 66, el: 0, at: [0, 0.12], lens: N, blur: 3, creep: 0.2 },
  { id: "sneak", who: "the collector with a lantern and a shovel", why: "Evening. One long shot from the gate to the grave and through the whole dig: the lens goes along with him.", join: { cut: at(10) - 4 }, on: (f) => { const p = sneakWalk(f); return [p[0] + 0.12, 1.05, p[2]]; }, size: 3.5, az: 6, el: 5, at: [0, 0.1], lens: N },
  { id: "dig", who: "the collector, digging", why: "The light runs out while he digs and the lens keeps coming closer: dusk, then night.", join: { f: at(10, 14), n: 46 }, mark: "time", on: [-0.4, 0.78, 0.05], size: 3.05, az: -6, el: 10, at: [0, 0.08], lens: N, creep: 0.12 },
  { id: "hands", who: "his shaking hands on the lid", why: "Closer, to the hands: the one moment that is really spooky.", join: { f: at(11, 4) + 4, n: 30 }, on: [-0.36, 0.62, 0.05], size: 2.15, az: -16, el: 13, at: [0, 0.06], lens: N, blur: 1 },
  { id: "open", who: "his face as the lid goes up", why: "In on him, not on the coffin: gold light falls on his face, and he has seen it before we have.", join: { f: LID.up - 8, n: 24 }, on: [-0.54, 1.32, 0.12], size: 1.75, az: 17, el: -3, at: [0, 0.24], lens: N, blur: 1 },
  { id: "open~in", who: "his eyes", why: "Closer, while the voice says there is nobody in there.", join: { f: LID.up + 14, n: 46 }, on: [-0.68, 1.22, 0.12], size: 1.42, az: 13, el: -5, at: [0, 0.2], lens: N, blur: 2 },
  { id: "open~see", who: "what is in it", why: "Up over the edge exactly on the word.", join: { f: at(12, 4) - 10, n: 22, ease: "lunge" }, on: [-0.26, 0.6, 0.0], size: 2.75, az: -20, el: 19, at: [0, 0.02], lens: N, creep: 0.12 },
  { id: "grain", who: "golden grain, pouring over his boots", why: "Down with the grain: over the side, onto his boots.", join: { f: at(12, 7) - 2, n: 46 }, on: [-0.42, -0.04, 0.1], size: 1.45, az: -8, el: 17, at: [0, 0.04], lens: N, blur: 1, creep: 0.2 },
  { id: "secret", who: "the same funeral, a little earlier", why: "The one line of explanation as one picture: grain goes in, the lid goes on. A cut, because it is another day.", join: { cut: at(13) - 3 }, on: [0, 0.92, 0.0], size: 3.25, az: 7, el: 17, at: [0, 0.02], lens: N },
  { id: "secret~round", who: "the same funeral, a little earlier", why: "Round the coffin while it fills.", join: { f: at(13) + 2, n: 36 }, on: [0, 0.92, 0.0], size: 2.9, az: -9, el: 17, at: [0, 0.02], lens: N },
  { id: "secret~out", who: "the whole village putting on its sad face", why: "Back and up from the lid to forty sudden mourners.", join: { f: at(13, 5) - 4, n: 46 }, on: [0, 1.15, -1.3], size: 4.4, az: 3, el: 11, at: [0, 0.14], lens: W },
  { id: "secret~faces", who: "the whole village putting on its sad face", why: "Slowly in on all those sad faces.", join: { f: at(13, 5) + 34, n: 54 }, on: [0, 1.15, -1.3], size: 3.75, az: -2, el: 7, at: [0, 0.14], lens: W },
  { id: "knew", who: "the collector, sure that he has won", why: "Back in the dark, his best moment, in one face.", join: { cut: at(14) - 3 }, on: [-0.66, 1.02, 0.12], size: 1.95, az: 10, el: 0, at: [0, 0.12], lens: N, blur: 2 },
  { id: "knew~in", who: "the collector, sure that he has won", why: "In on the grin.", join: { f: at(14) - 2, n: 40 }, on: [-0.66, 1.02, 0.12], size: 1.8, az: -6, el: 0, at: [0, 0.12], lens: N, blur: 2 },
  { id: "around", who: "what stands behind him", why: "He turns, and the lens goes round him the same way until the whole village stands there with its lanterns.", join: { f: TURN.a - 4, n: 40 }, on: [-3.1, 1.3, 0.95], size: 4.8, az: 76, el: 8, at: [0, -0.1], lens: N },
  { id: "around~in", who: "what stands behind him", why: "Slowly in on all those faces: nobody blinks, nobody smiles.", join: { f: TURN.a + 37, n: 44 }, on: [-3.1, 1.3, 0.95], size: 3.7, az: 82, el: 4, at: [0, -0.1], lens: N },
  { id: "box", who: "one empty coffin", why: "The punchline of the line, so a cut: the thing they brought for him.", join: { cut: at(15, 8) - 2 }, on: [BOX_N[0], 1.12, BOX_N[2] + 0.1], size: 2.9, az: 76, el: 2, at: [0, 0.08], lens: N },
  { id: "box~in", who: "one empty coffin", why: "Into it.", join: { f: at(15, 9), n: at(16) - at(15, 9) }, on: [BOX_N[0], 1.12, BOX_N[2] + 0.1], size: 2.3, az: 62, el: 2, at: [0, 0.08], lens: N },
  { id: "offer", who: "Old Tom and the collector", why: "The deal, both faces in one picture: a very friendly smile and a very dry throat.", join: { cut: at(16) - 3 }, on: [-1.18, 1.1, 0.25], size: 2.95, az: 4, el: 1, at: [0, 0.12], lens: N, blur: 1 },
  { id: "offer~in", who: "Old Tom and the collector", why: "Slowly in on the handshake that is not one.", join: { f: at(16, 4), n: at(17) - at(16, 4) - 8 }, on: [-1.26, 1.1, 0.25], size: 2.6, az: -12, el: 1, at: [0, 0.12], lens: N, blur: 1 },
  { id: "bow", who: "a much fatter collector before the king", why: "Next autumn, another place: a cut, and the joke is his belly.", join: { cut: at(17) - 3 }, on: [HALL[0] - 0.06, 1.55, HALL[2] - 0.4], size: 3.7, az: 14, el: 2, at: [0, 0.1], lens: N },
  { id: "bow~round", who: "a much fatter collector before the king", why: "Round to the side where his belly shows.", join: { f: at(17) + 2, n: 52 }, on: [HALL[0] - 0.06, 1.55, HALL[2] - 0.4], size: 3.2, az: 2, el: 2, at: [0, 0.1], lens: N },
  { id: "again", who: "the collector with a handkerchief", why: "In on the oldest excuse in the village, now in his mouth; the cut after it is the first picture again.", join: { f: at(18) - 16, n: 32 }, on: [FAT[0] - 0.12, 1.5, FAT[2]], size: 2.35, az: 4, el: 0, at: [0, 0.12], lens: N, blur: 2, creep: 0.2 },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
/** where the light runs on while the lens goes on: for n frames from f every picture is partly the old light and partly the new one */
export const LIGHTS = [{ f: at(11, 5) + 2, n: 34, from: "dusk", to: "night" }] as const;
export const shutterAt = (f: number): Exposure[] => (LIGHTS.some((x) => f > x.f && f < x.f + x.n) ? Array.from({ length: 8 }, (_, i) => ({ t: f + i / 8 })) : shutter(SCENE, f));
export const cam = (f: number) => camera(SCENE, f);

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), man = (p: V3, w = 0.7, h = 2.2): Box => bx([p[0], p[1] + h / 2, p[2]], w, h), bust = (p: V3, y = 1.5, w = 0.62, h = 0.8): Box => bx([p[0], p[1] + y, p[2]], w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bx([-0.1, 1.1, -1.7], 1.9, 1.7), "hook~in": bx([-0.4, 1.25, -1.7], 1.1, 1.3), ride: (f) => bx([TAX_CART(f)[0], 1.9, ROAD_Z], 0.7, 2.0), share: bx([TAX_CART(9999)[0], 2.3, ROAD_Z], 0.8, 1.5), sniff: bx([0.1, 1.1, -1.9], 1.9, 1.8), elder: bust(ELDER0, 1.45), doubt: bx([1.55, 1.4, -1.3], 0.5, 1.4, 1.3), looks: bx([-0.3, 1.1, -1.8], 1.7, 1.8), somebody: man(BOY0, 0.55, 1.4),
  shaking: bx([0.84, 1.45, -1.4], 0.8, 1.2), giggle: bust(GIRL0, 1.5, 0.5, 0.55), count: (f) => man(countWalk(f), 0.75, 2.15), stones: bx([0, 2, -16], 12, 6), name: bx([0.64, 1.25, -5.28], 0.5, 1.7, 0.9), tom: bust(TOM0, 1.3, 0.52, 0.6), sneak: (f) => man(sneakWalk(f), 0.9, 2.1), dig: bx([-0.45, 0.8, 0.05], 1.2, 1.7), hands: bx([-0.45, 0.85, 0.05], 0.8, 1.1), open: bx([-0.52, 1.38, 0.12], 0.65, 0.95), "open~see": bx([-0.3, 0.75, 0], 1.1, 1.5), "open~in": bx([-0.72, 1.24, 0.12], 0.3, 0.4), "stones~face": bx([TAX_HILL[0], 1.6, TAX_HILL[2]], 0.62, 0.95), "secret~round": bx([0, 0.65, 0], 0.7, 0.6, 1.4), grain: bx([-0.42, 0.0, 0.1], 0.6, 0.6),
  secret: bx([0, 0.65, 0], 0.7, 0.6, 1.4), "secret~faces": bx([-0.05, 1.2, -1.5], 1.3, 1.2), "secret~out": bx([-0.05, 1.0, -1.5], 1.9, 1.8), knew: bust(DIG, 1.5, 0.75, 0.9), around: bx([-3.3, 1.15, 1.0], 0.4, 2.0, 1.7), box: bx([BOX_N[0], 1.05, BOX_N[2]], 0.8, 1.9), offer: bx([-1.2, 1.05, 0.25], 1.15, 1.3), bow: bx([HALL[0] - 0.05, 1.35, HALL[2] - 0.5], 1.3, 2.3), again: bust(FAT, 1.45, 0.8, 1.0),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: arriveOf(s), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
