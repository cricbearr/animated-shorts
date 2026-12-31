// "Why She Boiled Her Money Every Night": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-31 (only its pauses shortened).
// Five places, far apart: her kitchen (K), the thief's den (D), a sink (J), the snowy village (V) and a cliff (C). The lens looks north (-z) unless a shot says otherwise.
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
export const mv = (a: V3, b: V3, f0: number, f1: number, e = 0.16) => (f: number): V3 => { const k = c01((f - f0) / (f1 - f0)), q = k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e); return mix3(a, b, q); };

// ---------------- the places (metres) ----------------
export const D: V3 = [40, 0, 0], J: V3 = [80, 0, 0], V: V3 = [200, 0, 0], C: V3 = [400, 0, 0];
/** her kitchen: the room, the window over the snowy sill, the door */
export const ROOM = { x0: -2.0, x1: 2.3, z0: -2.0, z1: 2.5, h: 2.7, t: 0.34 }, WIN = { a: 0.45, b: 1.5, y0: 0.82, y1: 1.98 }, DOOR = { a: -1.72, b: -0.78, h: 2.04 };
/** a stove with a cauldron on it: rim height, and the soup in it. Hers is as small as she is; his is grown-up size */
export const HER_RIM = 0.66, HIS_RIM = 0.86, KETTLE = 0.4, DS: V3 = [D[0] + 1.0, 0, -0.1];
export const POT = { r: 0.165, neck: 0.098, top: 0.32, ring: 0.285 };
/** the block in his den where he tries everything; the stump outside */
export const BLOCK: V3 = [D[0] - 0.45, 0.54, 0], STUMP: V3 = [V[0] + 21, 0.42, 1.0];
/** the cliff: how high, its edge, and the boulder at the foot of it */
export const TOP = 11, EDGE = -0.95, ROCK: V3 = [C[0], 0.62, 0.75];

// ---------------- the people ----------------
export const GRAN: V3 = [0, 0, -0.72], GRAN_WIN: V3 = [0.44, 0.17, -1.76], THIEF_WIN: V3 = [1.0, -0.06, -2.72], SACKS: V3 = [1.42, 0, -1.02], HIDE: V3 = [1.42, -0.7, -1.5];
export const SILL: V3 = [0.92, WIN.y0 + 0.03, -2.16], COOK: V3 = [DS[0], 0, DS[2] - 0.72], TUG: V3 = [BLOCK[0] - 0.46, 0, BLOCK[2]], BEHIND: V3 = [BLOCK[0], 0, BLOCK[2] - 0.5];
export const DOOR_IN: V3 = [-1.22, 0, -2.22], RAGE: V3 = [ROCK[0] - 0.74, 0, ROCK[2]], KC: V3 = [ROCK[0] + 0.6, 0, ROCK[2] - 0.42], FARM: V3 = [STUMP[0] + 0.5, 0, STUMP[2] - 0.82], HOT: V3 = [D[0] + 0.36, 0, 0.1], TOPMAN: V3 = [C[0] - 0.05, TOP - 0.02, EDGE - 0.5];

// ---------------- what happens when ----------------
/** line 2: the coin goes in, the cap, the ring; then the steam dies in the snow */
export const SHUT = { coin: at(2) + 4, cap: at(2, 4) + 2, ring: at(2, 6), snap: at(2, 6) + 9, cold: at(2, 10) }, PEEK = at(2, 13) - 4;
/** line 4: he runs with it */
export const RUN = { a: at(4) - 10, b: at(5) + 6, pos: mv([V[0] + 1.6, 0, 0.35], [V[0] + 9.4, 0, 1.0], at(4) - 10, at(5) + 6, 0.05) };
/** line 5: two pulls, and the ring wins. line 6: two blows. line 7: the night runs out. line 8: the rope */
export const PULL = { a: at(5, 1), b: at(5, 3) + 4, let: at(5, 7) + 4 }, BLOW = [at(6, 2), at(6, 6)], SAW = { a: at(7) - 2, b: at(7, 8) + 2, last: at(7, 9) + 3 }, SNAP = at(8, 9), dawnK = (f: number) => sm((f - at(7, 3) - 4) / 26);
/** tooth i of the saw is gone from this frame on */
export const TOOTH = (i: number) => lp(at(7, 3), at(7, 7), i / 11) + 2;
/** line 9: over the edge, down, and there it lies */
export const THROW = at(9, 2) + 2, LAND = at(9, 6) + 11, fallK = (f: number) => c01((f - THROW) / (LAND - THROW));
export const potFall = (f: number): V3 => { const k = fallK(f), a: V3 = [C[0] - 0.05, TOP + 1.12, EDGE + 0.1]; return [lp(a[0], ROCK[0], k), lp(a[1], ROCK[1], 0.16 * k + 0.84 * k * k) + 0.5 * Math.sin(Math.PI * Math.min(1, k * 2.4)) * (k < 0.42 ? 1 : 0), lp(a[2], ROCK[2], 1 - (1 - k) ** 1.7)]; };
/** line 11: back on the sill; line 12: into the soup; line 13: up on the spoon */
export const BACK = { put: at(11, 2) + 4, duck: at(11, 4) + 5 }, DROP = at(12, 1) + 5, RATTLE = at(12, 8) - 2, LIFT = { a: at(13, 3), b: at(13, 7) + 3 };
/** line 14: he jumps out of the sacks. line 15: three carrots. line 16-17: pop, through the ring, and it slides down his sleeve */
export const JUMP = at(14) - 1, CARROT = [at(15, 10), at(15, 10) + 7, at(15, 12) - 2], POP = at(16), SHOVE = { a: at(16, 2), b: at(16, 6) + 2 }, SLIDE = { a: at(17, 3), b: at(17, 8) };
export const TUG2 = { a: at(18, 1), b: at(18, 3) + 4 }, HOTK = (f: number) => sm((f - at(19, 7) + 3) / 14) * (1 - sm((f - at(19, 10) + 2) / 16)), LID = at(20, 8) - 6;
/** line 22: the walk back; three knocks with the pot */
export const HOME = { a: at(22) - 8, b: at(22, 4) + 3, pos: mv([V[0] - 5.2, 0, 0.5], [V[0] - 1.72, 0, -0.42], at(22) - 8, at(22, 4) + 3, 0.12) }, KNOCK = [at(22, 5), at(22, 6) + 3, at(22, 8) - 1], ASK = at(23, 3);

const N = LENS.normal, W = LENS.wide, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const HITS: Hit[] = [[SHUT.snap, 0.25], [BLOW[0], 0.7], [BLOW[1], 0.8], [LAND, 0.9], [POP, 0.6], [SLIDE.b, 0.5], ...KNOCK.map((k): Hit => [k, 0.45])], JOLTS: Jolt[] = [[SNAP, 1.6, 1]];
/** the first picture; the last one comes back to it */
const FIRST = { on: [0.02, 0.86, -0.36] as V3, size: 1.56, az: -7, el: 17, at: [0, 0.03] as [number, number], lens: N };
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, jolts: JOLTS, shots: [
  { id: "hook", who: "a tiny old lady stirring a soup with a stone money pot in it", why: "The strangest picture first, already moving: her calm face, and a pot of gold bobbing between the carrots.", ...FIRST },
  { id: "hook~pot", who: "the pot in the soup", why: "Down to it as the voice says money: the iron ring rattles loose in the steam. That is the clue.", join: { f: at(1, 4), n: 40 }, on: [0.02, 0.74, 0.0], size: 1.16, az: 9, el: 30, at: [0, 0.08], lens: N, creep: 0.2 },
  { id: "sill", who: "the pot on the snowy window sill, her hands closing it", why: "A cut to where it spends the night: gold inside, cap on, ring on, out in the snow.", join: { cut: at(2) - 3 }, on: [0.64, 1.04, -1.98], size: 1.95, az: 12, el: 12, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "sill~round", who: "the ring, all the way round", why: "No lock, no keyhole: the lens looks for one itself.", join: { f: at(2, 8), n: 48 }, on: up(SILL, 0.27), size: 0.96, az: 30, el: 8, at: [0, 0.1], lens: N },
  { id: "laugh", who: "the thief outside the window", why: "Up from the pot to the face that has come up behind it.", join: { f: at(2, 14) + 2, n: 28 }, on: [1.0, 1.36, -2.6], size: 1.5, az: 6, el: 3, at: [0, 0.12], lens: N, creep: 0.18 },
  { id: "run", who: "the thief running through the snow with the pot", why: "Gone already: a cut, and we run along with him.", join: { cut: at(4) - 2 }, on: (f) => up(RUN.pos(f), 1.02), size: 2.9, az: 16, el: 5, at: [0, 0.06], lens: N },
  { id: "pull", who: "the thief pulling at the ring", why: "His den. The obvious way first: two hands.", join: { cut: at(5) - 2 }, on: [BLOCK[0] - 0.36, 0.98, 0], size: 2.4, az: -10, el: 7, at: [0, 0.06], lens: N },
  { id: "pull~feet", who: "the thief hanging on the ring with both feet on the pot", why: "Round to the side, where the joke shows: all of him against one ring.", join: { f: at(5, 2), n: 26 }, on: [BLOCK[0] - 0.44, 0.9, 0], size: 2.35, az: 11, el: 4, at: [0, 0.06], lens: N, creep: 0.22 },
  { id: "hammer", who: "the thief with a big hammer", why: "Bigger: a cut on the wind-up, from below, so the blow comes at us.", join: { cut: at(6) - 2 }, on: [BLOCK[0], 1.24, -0.25], size: 2.35, az: 5, el: 1, at: [0, 0.08], lens: N },
  { id: "hammer~ring", who: "the ring without a mark on it", why: "In on what broke, and on what did not.", join: { f: at(6, 3) - 2, n: 24 }, on: [BLOCK[0], 1.12, -0.1], size: 1.8, az: -9, el: 9, at: [0, 0.04], lens: N, creep: 0.35 },
  { id: "saw", who: "the thief with a saw", why: "Bigger again, and all night long.", join: { cut: at(7) - 2 }, on: [BLOCK[0] + 0.06, 1.12, -0.2], size: 2.05, az: 17, el: 7, at: [0, 0.06], lens: N },
  { id: "saw~dawn", who: "the window behind him", why: "The night passes in one slow turn round him: the window goes from black to morning while the teeth fly.", join: { f: at(7, 2), n: 40 }, mark: "time", on: [BLOCK[0] + 0.1, 1.16, -0.2], size: 1.95, az: -19, el: 5, at: [0, 0.06], lens: N },
  { id: "saw~teeth", who: "a saw without teeth", why: "Up to his face and the bald blade.", join: { f: at(7, 7), n: 22 }, on: [BLOCK[0] + 0.02, 1.3, -0.4], size: 1.55, az: -6, el: 1, at: [0, 0.08], lens: N, creep: 0.2 },
  { id: "donkeys", who: "two donkeys pulling at the pot", why: "The biggest pull he can think of, outdoors, in one picture: pot, rope, donkeys.", join: { cut: at(8) - 2 }, on: [STUMP[0] + 1.15, 0.95, STUMP[2] - 0.2], size: 4.7, az: -46, el: 14, at: [0, 0.0], lens: W },
  { id: "donkeys~rope", who: "the rope", why: "Lower and closer while the rope gives.", join: { f: at(8, 4), n: 34 }, on: [STUMP[0] + 0.85, 0.98, STUMP[2] - 0.15], size: 3.85, az: -36, el: 8, at: [0, 0.0], lens: W, creep: 0.12 },
  { id: "cliff", who: "the thief at the edge, the pot over his head", why: "The last idea: a cut to a very high place, from below the edge.", join: { cut: at(9) - 2 }, on: [C[0] - 0.05, TOP + 0.98, EDGE], size: 2.9, az: -14, el: -13, at: [0, 0.02], lens: N },
  { id: "cliff~fall", who: "the falling pot", why: "Down with it, all the way, without a cut: the height is the joke.", join: { f: THROW + 1, n: 15, ease: "lunge" }, on: (f) => up(potFall(f), 0.2), size: 3.3, az: 6, el: 6, at: [0, 0.06], lens: N },
  { id: "cliff~clean", who: "the pot without a scratch", why: "It stops, the lens doesn't: right in to the ring.", join: { f: LAND + 4, n: 24 }, on: [ROCK[0] - 0.045, ROCK[1] + 0.2, ROCK[2]], size: 1.12, az: 26, el: 9, at: [0, 0.06], lens: N, creep: 0.2 },
  { id: "rage", who: "the thief shouting at the pot", why: "The bigger question, nose to stone: a cut from the calm pot to the man who has had enough.", join: { cut: at(10) - 3 }, on: [ROCK[0] - 0.2, 1.06, ROCK[2]], size: 2.05, az: -9, el: 4, at: [0, 0.08], lens: N, creep: 0.35 },
  { id: "back", who: "his hands putting the pot back on her sill", why: "From inside her kitchen: it comes back all by itself, the light has changed to evening.", join: { cut: at(11) - 2 }, on: [0.98, 1.24, -2.35], size: 1.75, az: -8, el: 5, at: [0, 0.08], lens: N },
  { id: "hide", who: "two eyes between the flour sacks", why: "Down along the wall to the sacks that were never that wide.", join: { f: at(11, 4) + 6, n: 24 }, on: [1.42, 0.72, -1.3], size: 1.7, az: -22, el: 7, at: [0, 0.08], lens: N, creep: 0.35 },
  { id: "soup", who: "the old lady dropping the pot in the soup, the sacks behind her", why: "What he sees, with him in it: a cut to her side of the stove.", join: { cut: at(12) - 2 }, on: [0.42, 0.9, -0.5], size: 2.5, az: -21, el: 12, at: [0, 0.04], lens: N },
  { id: "soup~ring", who: "the ring starting to rattle", why: "In on the pot while she waits: the only thing that moves now is the ring.", join: { f: at(12, 6) - 4, n: 34 }, on: [0.02, 0.8, 0.0], size: 1.18, az: -10, el: 21, at: [0, 0.08], lens: N },
  { id: "lift", who: "the ring on her spoon", why: "It comes up in front of our eyes, so light that it spins: the lens goes up with it, to her face.", join: { f: LIFT.a - 4, n: 40 }, on: [0.1, 0.98, -0.2], size: 1.42, az: -4, el: 8, at: [0, 0.06], lens: N },
  { id: "lift~jaw", who: "the thief behind the sacks, mouth open", why: "Past the spinning ring to the man who used two donkeys.", join: { f: at(13, 7) + 5, n: 20 }, on: [1.36, 0.8, -1.35], size: 1.5, az: -15, el: 4, at: [0, 0.08], lens: N },
  { id: "key", who: "the thief bursting out of the sacks behind her back", why: "Wide enough for both: he explodes, she stirs. A cut on the jump.", join: { cut: at(14) - 2 }, on: [0.6, 0.98, -0.85], size: 3.3, az: -23, el: 9, at: [0, 0.06], lens: N, creep: 0.3 },
  { id: "copy", who: "the thief cooking the same soup in his den", why: "The first picture of the short again, with the wrong cook in it.", join: { cut: at(15) - 2 }, on: [DS[0], 1.14, -0.42], size: 2.3, az: -8, el: 13, at: [0, 0.05], lens: N },
  { id: "copy~carrots", who: "the pot, and three carrots going in", why: "Down to the recipe: he counts them.", join: { f: at(15, 6), n: 34 }, on: [DS[0], 1.06, -0.3], size: 1.9, az: 8, el: 19, at: [0, 0.06], lens: N, creep: 0.2 },
  { id: "copy~arm", who: "his arm going through the ring into the pot", why: "With the pop we jump back a little to see it fly, then go in with his arm.", join: { f: POP - 4, n: 18, ease: "lunge" }, on: [DS[0] + 0.04, 1.2, -0.36], size: 2.05, az: -4, el: 9, at: [0, 0.06], lens: N, creep: 0.3 },
  { id: "copy~ring", who: "the ring sliding down his sleeve", why: "One glide from his happy face down his arm, as slowly as the ring.", join: { f: at(17) - 8, n: 48 }, on: [DS[0] + 0.1, 1.06, -0.12], size: 1.3, az: 5, el: 13, at: [0, 0.06], lens: N, creep: 0.2 },
  { id: "stuck", who: "the thief pulling, his arm in the pot", why: "The picture of the first try once more, now with his arm inside it.", join: { cut: at(18) - 2 }, on: [BLOCK[0] - 0.36, 0.98, 0], size: 2.4, az: -8, el: 6, at: [0, 0.06], lens: N },
  { id: "stuck~feet", who: "the thief with both feet on the pot", why: "Round to the same side as before, so that everybody remembers it.", join: { f: at(18, 2), n: 26 }, on: [BLOCK[0] - 0.44, 0.9, 0], size: 2.35, az: 11, el: 4, at: [0, 0.06], lens: N, creep: 0.22 },
  { id: "never", who: "the thief looking at the pot on his arm", why: "Quiet now: a cut to his face, and he understands before we are told.", join: { cut: at(19) - 2 }, on: [BLOCK[0], 1.28, -0.4], size: 1.75, az: 7, el: 3, at: [0, 0.1], lens: N, creep: 0.2 },
  { id: "never~ring", who: "the ring, growing and shrinking", why: "Down his arm to the ring itself: the gap opens, and closes on the cloth.", join: { f: at(19, 4), n: 34 }, on: [BLOCK[0], 0.82, 0.0], size: 0.86, az: -4, el: 27, at: [0, 0.1], lens: N, creep: 0.12 },
  { id: "jar", who: "a girl with a jam jar under the tap", why: "The same thing in every kitchen: a cut to daylight, one jar, one tap.", join: { cut: at(20) - 2 }, on: [J[0] + 0.04, 1.2, -0.1], size: 1.75, az: -11, el: 9, at: [0, 0.06], lens: N },
  { id: "jar~lid", who: "the lid coming off", why: "In as it turns.", join: { f: at(20, 4), n: 34 }, on: [J[0] + 0.07, 1.18, -0.1], size: 1.5, az: -2, el: 10, at: [0, 0.06], lens: N, creep: 0.2 },
  { id: "own", who: "the thief between his fire and his arm", why: "He knows the trick now, and it is no use to him: both things in one picture.", join: { cut: at(21) - 2 }, on: [D[0] + 0.54, 0.98, 0.0], size: 2.65, az: -8, el: 6, at: [0, 0.06], lens: N },
  { id: "own~face", who: "his face", why: "In on the moment he gives up.", join: { f: at(21, 5) - 4, n: 34 }, on: [HOT[0] + 0.02, 1.32, HOT[2]], size: 1.55, az: 6, el: 2, at: [0, 0.1], lens: N, creep: 0.25 },
  { id: "home", who: "the thief trudging back through the snow, the pot on his arm", why: "Outside again, the way back is a lot slower: a cut to dusk.", join: { cut: at(22) - 2 }, on: (f) => up(HOME.pos(f), 0.98), size: 2.8, az: 12, el: 6, at: [0, 0.05], lens: N },
  { id: "home~knock", who: "the pot knocking on her door", why: "In on the only thing he can knock with.", join: { f: at(22, 4) - 2, n: 20 }, on: [V[0] - 1.45, 1.08, -0.62], size: 2.05, az: 20, el: 4, at: [0, 0.06], lens: N, creep: 0.2 },
  { id: "loop", who: "the old lady stirring, the thief in her door", why: "Both in one picture: she has known all along when he would come.", join: { cut: at(23) - 2 }, on: [-0.46, 1.0, -0.9], size: 2.7, az: 14, el: 9, at: [0, 0.05], lens: N },
  { id: "loop~first", who: "the first picture again", why: "In past the spoon she holds out, to where frame 1 begins.", join: { f: at(23, 2) + 8, n: 40 }, ...FIRST, on: [-0.06, 0.88, -0.4], size: 1.72, az: 2 },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);
export type Mood = "kitchen" | "den" | "jar" | "night" | "day" | "gold" | "dusk";
export const moodAt = (id: string): Mood => { const b = id.split("~")[0]; return b === "run" ? "night" : b === "donkeys" ? "day" : b === "cliff" || b === "rage" ? "gold" : b === "home" ? "dusk" : b === "jar" ? "jar" : ["pull", "hammer", "saw", "copy", "stuck", "never", "own"].includes(b) ? "den" : "kitchen"; };

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), bust = (p: V3, y = 1.4, w = 0.6, h = 0.85): Box => bx(up(p, y), w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bx([0, 0.86, -0.4], 0.62, 1.0), "hook~pot": bx([0, 0.74, 0], 0.42, 0.42), sill: bx([0.72, 1.06, -1.95], 0.72, 0.85), "sill~round": bx(up(SILL, 0.24), 0.32, 0.36, 0.3), laugh: bust(THIEF_WIN, 1.5, 0.6, 0.6), run: (f) => bx(up(RUN.pos(f), 0.9), 0.95, 1.8), pull: bx([BLOCK[0] - 0.32, 1.0, 0], 0.9, 1.4), "pull~feet": bx([BLOCK[0] - 0.36, 0.95, 0], 0.9, 1.1),
  hammer: bust(BEHIND, 1.25, 0.8, 1.4), "hammer~ring": bx([BLOCK[0], 1.0, -0.1], 0.6, 0.8), saw: bx([BLOCK[0], 1.05, -0.2], 0.8, 1.3), "saw~dawn": bx([BLOCK[0], 1.05, -0.2], 0.8, 1.3), "saw~teeth": bust(BEHIND, 1.4, 0.6, 0.75), donkeys: bx([STUMP[0] + 1.1, 0.85, STUMP[2] - 0.2], 2.0, 1.7, 0.8), "donkeys~rope": bx([STUMP[0] + 0.7, 0.9, STUMP[2] - 0.2], 1.3, 1.6, 0.6),
  cliff: bx([C[0] - 0.05, TOP + 1.05, EDGE - 0.3], 0.8, 2.0), "cliff~fall": (f) => bx(up(potFall(f), 0.18), 0.5, 0.5), "cliff~clean": bx(up(ROCK, 0.18), 0.42, 0.46), rage: bx([ROCK[0] - 0.22, 1.08, ROCK[2]], 0.85, 0.95), back: bust(THIEF_WIN, 1.35, 0.6, 0.85), hide: bx([1.42, 0.78, -1.3], 0.5, 0.6), soup: bx([0.42, 0.9, -0.6], 1.1, 1.0, 0.7), "soup~ring": bx([0, 0.78, 0], 0.42, 0.44),
  lift: bx([0.06, 0.94, -0.3], 0.6, 0.8), "lift~jaw": bx([1.42, 0.82, -1.45], 0.55, 0.6), key: bx([0.66, 1.05, -1.0], 1.3, 1.5, 0.5), copy: bx([DS[0], 1.12, -0.5], 0.75, 1.35), "copy~carrots": bx([DS[0], 1.1, -0.3], 0.7, 1.1), "copy~arm": bx([DS[0], 1.2, -0.4], 0.75, 1.15), "copy~ring": bx([DS[0] + 0.08, 1.04, -0.12], 0.44, 0.5), stuck: bx([BLOCK[0] - 0.32, 1.0, 0], 0.9, 1.4), "stuck~feet": bx([BLOCK[0] - 0.36, 0.95, 0], 0.9, 1.1),
  never: bust(BEHIND, 1.4, 0.6, 0.8), "never~ring": bx([BLOCK[0], 0.8, 0], 0.32, 0.3), jar: bx([J[0], 1.2, -0.2], 0.7, 0.95), "jar~lid": bx([J[0] + 0.07, 1.2, -0.2], 0.6, 0.7), own: bx([D[0] + 0.55, 0.95, 0.05], 1.15, 1.5), "own~face": bust(HOT, 1.4, 0.6, 0.75), home: (f) => bx(up(HOME.pos(f), 0.9), 0.95, 1.75), "home~knock": bx([V[0] - 1.45, 1.1, -0.55], 0.9, 1.2), loop: bx([-0.55, 1.0, -1.4], 1.15, 1.45, 0.8), "loop~first": bx([0, 0.88, -0.5], 0.6, 0.9),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
