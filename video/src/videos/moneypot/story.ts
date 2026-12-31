// "Why She Boiled Her Money Every Night": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-31 (only its pauses shortened). Draft 2 (owner, 2026-12-31): fewer cuts, the lens follows the pot; five cuts, and every other join is a travel or a transition with a reason.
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
export const BLOCK: V3 = [D[0] - 0.45, 0.54, 0], STUMP: V3 = [C[0] - 0.75, 0.42, -2.05];
/** the cliff: how high, its edge, and the boulder at the foot of it */
export const TOP = 11, EDGE = -0.95, ROCK: V3 = [C[0], 0.62, 0.75];

// ---------------- the people ----------------
export const GRAN: V3 = [0, 0, -0.72], GRAN_WIN: V3 = [0.5, 0.13, -1.7], THIEF_WIN: V3 = [1.0, -0.06, -2.72], SACKS: V3 = [1.42, 0, -1.02], HIDE: V3 = [1.42, -0.7, -1.5];
export const SILL: V3 = [0.92, WIN.y0 + 0.03, -2.16], COOK: V3 = [DS[0], 0, DS[2] - 0.72], TUG: V3 = [BLOCK[0] - 0.46, 0, BLOCK[2]], BEHIND: V3 = [BLOCK[0], 0, BLOCK[2] - 0.5];
export const DOOR_IN: V3 = [-1.22, 0, -2.22], RAGE: V3 = [ROCK[0] - 0.06, 0, ROCK[2] - 0.5], KC: V3 = [ROCK[0] + 0.6, 0, ROCK[2] - 0.42], FARM: V3 = [STUMP[0] - 0.12, TOP - 0.02, STUMP[2] - 0.55], HOT: V3 = [D[0] + 0.36, 0, 0.1], TOPMAN: V3 = [C[0] - 0.05, TOP - 0.02, EDGE - 0.5];

// ---------------- what happens when ----------------
/** the pot floating in the soup (its foot) */
export const HER_POT: V3 = [0, HER_RIM - 0.065 - 0.165, 0];
/** line 1: money rains into the open pot, she dips it in the soup. line 2: the cap, the ring, and out into the snow */
export const DIP = at(1, 10), SHUT = { cap: at(2, 4) + 3, ring: at(2, 6) + 3, snap: at(2, 10) }, CARRY = { a: at(2, 10) + 7, b: at(2, 13) + 1 }, COLD = CARRY.b + 2, PEEK = at(3) - 7;
/** a pot carried from one place to the other: first straight up, then across, then down */
export const carried = (A: V3, B: V3, a: number, b: number, hi: number) => (f: number): V3 => { const k = sm((f - a - 6) / (b - a - 9)), y = lp(lp(A[1], hi, sm((f - a) / 9)), B[1], sm((f - b + 9) / 9)); return [lp(A[0], B[0], k), y, lp(A[2], B[2], k)]; };
export const toSill = carried(HER_POT, SILL, CARRY.a, CARRY.b, 0.85);
/** line 4: he takes it off the sill and is gone to the right */
export const GRAB = { a: at(4, 2) - 5, go: at(4, 4) - 8 }, dash = (f: number) => 2.6 * Math.max(0, (f - GRAB.go) / 14) ** 2;
/** line 4: he runs with it */
export const RUN = { a: at(4) - 10, b: at(5) + 6, pos: mv([V[0] + 1.6, 0, 0.35], [V[0] + 9.4, 0, 1.0], at(4) - 10, at(5) + 6, 0.05) };
/** line 5: two pulls, and the ring wins. line 6: two blows. line 7: the night runs out. line 8: the rope */
export const PULL = { a: at(5, 1), b: at(5, 3) + 4, let: at(5, 7) + 4 }, BLOW = [at(6, 2), at(6, 6)], SAW = { a: at(7) + 2, b: at(7, 8) + 2, last: at(7, 9) + 3 }, SNAP = at(8, 9), dawnK = (f: number) => sm((f - at(7, 3) - 4) / 26);
/** tooth i of the saw is gone from this frame on */
export const TOOTH = (i: number) => lp(at(7, 3), at(7, 7), i / 11) + 2;
/** line 9: he snatches it off the stump and runs to the edge; over it goes, down, and there it lies */
export const GO = { a: SNAP + 11, b: at(9, 2) - 4 };
export const THROW = at(9, 2) + 2, LAND = at(9, 6) + 11, fallK = (f: number) => c01((f - THROW) / (LAND - THROW));
export const potFall = (f: number): V3 => { const k = fallK(f), a: V3 = [C[0] - 0.05, TOP + 1.12, EDGE + 0.1]; return [lp(a[0], ROCK[0], k), lp(a[1], ROCK[1], 0.16 * k + 0.84 * k * k) + 0.5 * Math.sin(Math.PI * Math.min(1, k * 2.4)) * (k < 0.42 ? 1 : 0), lp(a[2], ROCK[2], 1 - (1 - k) ** 1.7)]; };
/** line 11: back on the sill; line 12: into the soup; line 13: up on the spoon */
export const BACK = { put: at(11, 2) + 4, duck: at(11, 4) + 5 }, DROP = at(12, 1) + 6, FETCH = { a: at(12) - 18, b: at(12, 1) - 1 }, toSoup = carried(SILL, [0, 0.86, -0.12], FETCH.a, FETCH.b, 0.9), RATTLE = at(12, 8) - 2, LIFT = { a: at(13, 3), b: at(13, 7) + 3 };
/** line 14: he jumps out of the sacks. line 15: three carrots. line 16-17: pop, through the ring, and it slides down his sleeve */
export const JUMP = at(14) - 1, CARROT = [at(15, 10), at(15, 10) + 7, at(15, 12) - 2], POP = at(16), SHOVE = { a: at(16, 2), b: at(16, 6) + 2 }, SLIDE = { a: at(17, 3), b: at(17, 8) };
export const YANK = { a: at(17, 8) + 3, b: at(18, 1) + 1 }, TUG2 = { a: at(18, 1) + 3, b: at(18, 3) + 4 }, UP = at(18, 7) + 9, HOTK = (f: number) => sm((f - at(19, 7) + 3) / 14) * (1 - sm((f - at(19, 10) + 2) / 16)), LID = at(20, 8) - 6;
/** line 22: the walk back; three knocks with the pot */
export const HOME = { a: at(22) - 8, b: at(22, 4) + 3, pos: mv([V[0] - 5.2, 0, 0.5], [V[0] - 1.72, 0, -0.42], at(22) - 8, at(22, 4) + 3, 0.12) }, KNOCK = [at(22, 5), at(22, 6) + 3, at(22, 8) - 1], ASK = at(23, 3), PLUNGE = at(23, 3) + 8;
/** line 23: from the door to her stove */
export const COME = { a: at(23) + 6, b: at(23, 3) + 1 };

const N = LENS.normal, W = LENS.wide, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const HITS: Hit[] = [[DIP + 3, 0.3], [SHUT.snap, 0.25], [BLOW[0], 0.7], [BLOW[1], 0.8], [LAND, 0.9], [POP, 0.6], [SLIDE.b, 0.5], ...KNOCK.map((k): Hit => [k, 0.45]), [PLUNGE, 0.5]], JOLTS: Jolt[] = [[SNAP, 1.6, 1]];
/** the first picture; the last one comes back to it */
const FIRST = { on: [0.05, 0.98, -0.24] as V3, size: 1.5, az: -9, el: 19, at: [0, 0.0] as [number, number], lens: N }, ringAt = (y = POT.ring): V3 => [BLOCK[0], BLOCK[1] + y, 0];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, jolts: JOLTS, shots: [
  // ---- one take: her kitchen, from the soup to the window ----
  { id: "hook", who: "gold raining into a pot that floats in soup, her calm face, two eyes in the window behind her", why: "Money going into soup, and somebody watching her do it: the question and the danger in the first frame.", ...FIRST },
  { id: "hook~pot", who: "the pot of gold in the soup", why: "Down into the steam with the last coins.", join: { f: at(1, 7) - 2, n: 32 }, on: [0.0, 0.76, 0.0], size: 1.18, az: 6, el: 29, at: [0, 0.08], lens: N },
  { id: "shut", who: "her hands closing the pot", why: "Up a little so that both hands fit: cap, then ring.", join: { f: at(2, 3), n: 26 }, on: [0.02, 0.87, -0.05], size: 1.34, az: 3, el: 17, at: [0, 0.06], lens: N },
  { id: "carry", who: "the pot in her hands", why: "The lens goes where the money goes: out of the soup, across the kitchen, into the snow on the sill.", join: { f: CARRY.a - 2, n: 30 }, on: (f) => add(toSill(f), [-0.1, 0.24, 0]), size: 1.5, az: 7, el: 9, at: [0, 0.06], lens: N },
  { id: "carry~round", who: "the ring, all the way round", why: "No lock, no keyhole: the pot has turned once in front of us, now closer.", join: { f: at(2, 13) - 2, n: 24 }, on: up(SILL, 0.24), size: 1.02, az: 15, el: 9, at: [0, 0.1], lens: N },
  { id: "laugh", who: "the thief outside the window", why: "Up from the pot to the face that comes up behind it.", join: { f: PEEK - 2, n: 28 }, on: [1.0, 1.36, -2.6], size: 1.52, az: 5, el: 3, at: [0, 0.12], lens: N, creep: 0.12 },
  { id: "laugh~grab", who: "the thief lifting the pot off the sill", why: "A little back, so that we see it go.", join: { f: GRAB.a - 4, n: 14 }, on: (f) => [1.02 + 0.5 * dash(f), 1.3, -2.5], size: 1.72, az: 0, el: 3, at: [0, 0.08], lens: N },
  // ---- one take: he runs ----
  { id: "run", who: "the thief running through the snow with the pot", why: "He is off to the right, and the lens is thrown after him.", join: { cut: at(4, 5) - 4, via: { kind: "whip", out: 7, in: 10, yaw: 64 } }, on: (f) => up(RUN.pos(f), 1.02), size: 2.75, az: 14, el: 5, at: [0, 0.06], lens: N },
  // ---- one take: his den, all night, round the block ----
  { id: "pull", who: "the thief pulling at the ring", why: "His den. The obvious way first: two hands.", join: { cut: at(5) - 2 }, on: [BLOCK[0] - 0.36, 0.98, 0], size: 2.4, az: -10, el: 7, at: [0, 0.06], lens: N },
  { id: "pull~feet", who: "the thief hanging on the ring with both feet on the pot", why: "Round to the side, where the joke shows: all of him against one ring.", join: { f: at(5, 2), n: 26 }, on: [BLOCK[0] - 0.44, 0.9, 0], size: 2.35, az: 11, el: 4, at: [0, 0.06], lens: N, creep: 0.15 },
  { id: "pull~ring", who: "the ring, which has not moved", why: "In on it while he falls out of the picture.", join: { f: PULL.let - 2, n: 13 }, on: ringAt(), size: 0.98, az: 4, el: 10, at: [0, 0.02], lens: N },
  { id: "hammer", who: "the thief with a big hammer", why: "And back out, and he is there with something bigger.", join: { f: at(6) - 4, n: 15 }, on: [BLOCK[0], 1.24, -0.25], size: 2.35, az: 5, el: 2, at: [0, 0.08], lens: N },
  { id: "hammer~ring", who: "the ring without a mark on it", why: "In again on what did not break.", join: { f: BLOW[1] + 8, n: 13 }, on: ringAt(), size: 1.05, az: -4, el: 10, at: [0, 0.02], lens: N },
  { id: "saw", who: "the thief with a saw", why: "Out once more: bigger again.", join: { f: at(7) + 2, n: 18 }, on: [BLOCK[0] + 0.06, 1.12, -0.2], size: 2.05, az: 12, el: 7, at: [0, 0.06], lens: N },
  { id: "saw~dawn", who: "the window behind him", why: "The night passes in one slow turn round him: the window goes from black to morning while the teeth fly.", join: { f: at(7, 3), n: 32 }, mark: "time", on: [BLOCK[0] + 0.1, 1.16, -0.2], size: 1.95, az: -17, el: 5, at: [0, 0.06], lens: N },
  { id: "saw~teeth", who: "a saw without teeth", why: "Up to his face and the bald blade.", join: { f: at(7, 7), n: 22 }, on: [BLOCK[0] + 0.02, 1.3, -0.4], size: 1.6, az: -6, el: 1, at: [0, 0.08], lens: N, creep: 0.2 },
  // ---- one take: on the cliff, from the donkeys to the bottom ----
  { id: "donkeys", who: "the pot tied down, the thief waving", why: "Outdoors, high up, broad daylight: a cut to where the rope begins.", join: { cut: at(8) - 2 }, on: [STUMP[0] + 0.12, TOP + 0.98, STUMP[2]], size: 2.6, az: -16, el: 6, at: [0, 0.02], lens: N },
  { id: "donkeys~pull", who: "two donkeys pulling", why: "Along the rope to what is at the other end of it.", join: { f: at(8, 3), n: 32 }, on: [STUMP[0] + 0.72, TOP + 0.95, STUMP[2]], size: 4.35, az: -50, el: 9, at: [0, 0.0], lens: W },
  { id: "donkeys~snap", who: "the rope end flying back at him", why: "The lens flies back with the rope.", join: { f: SNAP + 2, n: 15, ease: "lunge" }, on: [STUMP[0] + 0.1, TOP + 1.02, STUMP[2]], size: 2.7, az: -8, el: 4, at: [0, 0.02], lens: N },
  { id: "cliff", who: "the thief running to the edge with the pot", why: "We go with him, and only now see how high this is.", join: { f: GO.a, n: 15 }, on: [C[0] - 0.05, TOP + 0.98, EDGE], size: 2.9, az: -10, el: -12, at: [0, 0.02], lens: N },
  { id: "cliff~fall", who: "the falling pot", why: "Down with it, all the way: the height is the joke.", join: { f: THROW + 1, n: 15, ease: "lunge" }, on: (f) => up(potFall(f), 0.2), size: 3.3, az: 6, el: 6, at: [0, 0.06], lens: N },
  { id: "cliff~clean", who: "the pot without a scratch", why: "It stops, the lens doesn't: right in to the ring.", join: { f: LAND + 4, n: 20 }, on: [ROCK[0] - 0.045, ROCK[1] + 0.2, ROCK[2]], size: 1.12, az: 24, el: 9, at: [0, 0.06], lens: N },
  { id: "rage", who: "the thief shaking the pot", why: "Back out as he comes running, nose to stone.", join: { f: at(9, 9) + 12, n: 18 }, on: [ROCK[0] - 0.02, 1.17, ROCK[2] - 0.2], size: 1.66, az: -7, el: 5, at: [0, 0.08], lens: N, creep: 0.2 },
  // ---- one take: her kitchen, from the sill to the spoon ----
  { id: "back", who: "his hands putting the pot back on her sill", why: "Night again, from inside her kitchen: it comes back all by itself.", join: { cut: at(11) - 2 }, on: [0.98, 1.24, -2.35], size: 1.75, az: -8, el: 5, at: [0, 0.08], lens: N },
  { id: "hide", who: "two eyes between the flour sacks", why: "Down along the wall to the sacks that were never that wide.", join: { f: at(11, 4) + 6, n: 24 }, on: [1.2, 0.98, -1.5], size: 2.2, az: -12, el: 8, at: [0, 0.06], lens: N },
  { id: "soup", who: "the old lady carrying the pot past him to the soup", why: "She takes the pot from the sill right beside him, and the lens goes along with her.", join: { f: FETCH.a - 4, n: 27 }, on: [0.42, 0.92, -0.5], size: 2.45, az: -19, el: 12, at: [0, 0.04], lens: N },
  { id: "soup~ring", who: "the ring starting to rattle", why: "In on the pot while she waits: the only thing that moves now is the ring.", join: { f: at(12, 6) - 4, n: 34 }, on: [0.02, 0.8, 0.0], size: 1.22, az: -8, el: 20, at: [0, 0.08], lens: N },
  { id: "lift", who: "the ring on her spoon", why: "It comes up in front of our eyes, so light that it spins: the lens goes up with it, to her face.", join: { f: LIFT.a - 4, n: 40 }, on: [0.17, 0.99, -0.2], size: 1.62, az: -4, el: 8, at: [0, 0.06], lens: N },
  { id: "lift~jaw", who: "the thief behind the sacks, mouth open", why: "Past the spinning ring to the man who used two donkeys.", join: { f: at(13, 7) + 3, n: 22 }, on: [1.36, 0.86, -1.4], size: 1.55, az: -13, el: 5, at: [0, 0.08], lens: N },
  { id: "key", who: "the thief bursting out of the sacks behind her back", why: "He explodes and the lens is thrown back by it; she stirs.", join: { f: JUMP - 3, n: 15, ease: "lunge" }, on: [0.62, 0.98, -0.85], size: 3.25, az: -22, el: 9, at: [0, 0.06], lens: N },
  // ---- one take: his den, from the same soup to the same trap ----
  { id: "copy", who: "the thief cooking the same soup in his den", why: "The same soup: into hers, out of his. That is his whole plan.", join: { cut: at(15) - 2, via: { kind: "through", out: 12, in: 15, from: { on: [-0.03, HER_RIM - 0.06, 0.27], size: 0.18, az: -14, el: 76 }, to: { on: [DS[0] - 0.03, HIS_RIM - 0.06, DS[2] + 0.27], size: 0.18, az: -8, el: 76 } } }, on: [DS[0], 1.14, -0.42], size: 2.3, az: -8, el: 13, at: [0, 0.05], lens: N },
  { id: "copy~carrots", who: "the pot, and three carrots going in", why: "Down to the recipe: he counts them.", join: { f: at(15, 6), n: 34 }, on: [DS[0], 1.08, -0.3], size: 1.95, az: 8, el: 17, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "copy~arm", who: "his arm going through the ring into the pot", why: "With the pop we jump back a little to see it fly, then go in with his arm.", join: { f: POP - 4, n: 18, ease: "lunge" }, on: [DS[0] + 0.04, 1.2, -0.36], size: 2.05, az: -4, el: 9, at: [0, 0.06], lens: N, creep: 0.3 },
  { id: "copy~ring", who: "the ring sliding down his sleeve", why: "One glide from his happy face down his arm, as slowly as the ring.", join: { f: at(17) - 8, n: 48 }, on: [DS[0] + 0.02, 1.08, -0.12], size: 1.4, az: 5, el: 13, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "stuck", who: "the thief dragging the pot to the block", why: "He runs to the place of the first try with his arm in it, and we run along.", join: { f: YANK.a - 2, n: 17 }, on: [BLOCK[0] - 0.36, 0.98, 0], size: 2.4, az: -8, el: 6, at: [0, 0.06], lens: N },
  { id: "stuck~feet", who: "the thief with both feet on the pot", why: "Round to the same side as before, so that everybody remembers it.", join: { f: at(18, 2), n: 26 }, on: [BLOCK[0] - 0.44, 0.9, 0], size: 2.35, az: 11, el: 4, at: [0, 0.06], lens: N, creep: 0.15 },
  { id: "never", who: "the thief looking down his own arm", why: "He gives up and stands there: closer, and he understands before we are told.", join: { f: UP - 2, n: 28 }, on: [BLOCK[0] - 0.24, 1.14, 0], size: 1.85, az: 2, el: 5, at: [0, 0.08], lens: N },
  { id: "never~ring", who: "the ring, growing and shrinking", why: "Down his arm to the ring itself: the gap opens, and closes on the cloth.", join: { f: at(19, 5) - 2, n: 28 }, on: ringAt(0.26), size: 0.9, az: -3, el: 26, at: [0, 0.1], lens: N },
  { id: "jar", who: "a girl with a jam jar under the tap", why: "His iron ring and her jam lid are the same thing: the one round becomes the other.", join: { cut: at(20) - 2, via: { kind: "match", out: 14, in: 24, from: { on: ringAt(POT.ring + 0.034), r: 0.15, az: -3, el: 42 }, to: { on: [J[0] - 0.08, 1.185, -0.16], r: 0.077, az: -2, el: 42 } } }, on: [J[0] + 0.02, 1.18, -0.1], size: 1.68, az: -4, el: 10, at: [0, 0.06], lens: N, creep: 0.15 },
  // ---- he can't cook his arm ----
  { id: "own", who: "the thief between his fire and his arm", why: "He knows the trick now, and it is no use to him: both things in one picture.", join: { cut: at(21) - 2 }, on: [D[0] + 0.54, 0.98, 0.0], size: 2.65, az: -8, el: 6, at: [0, 0.06], lens: N },
  { id: "own~face", who: "his face", why: "In on the moment he gives up.", join: { f: at(21, 5) - 4, n: 36 }, on: [HOT[0] - 0.04, 1.2, HOT[2]], size: 1.85, az: 5, el: 3, at: [0, 0.1], lens: N, creep: 0.2 },
  // ---- one take: home, through the door, back to the first picture ----
  { id: "home", who: "the thief trudging back through the snow, the pot on his arm", why: "Outside again, the way back is a lot slower: a cut to dusk.", join: { cut: at(22) - 2 }, on: (f) => up(HOME.pos(f), 0.98), size: 2.8, az: 12, el: 6, at: [0, 0.05], lens: N },
  { id: "home~knock", who: "the pot knocking on her door", why: "In on the only thing he can knock with.", join: { f: at(22, 4) - 2, n: 20 }, on: [V[0] - 1.45, 1.08, -0.62], size: 2.05, az: 14, el: 4, at: [0, 0.06], lens: N },
  { id: "loop", who: "the old lady stirring, the door behind her", why: "His knock goes through the door and so do we: she has known all along when he would come.", join: { cut: at(23) - 2, via: { kind: "through", out: 10, in: 15, from: { on: [V[0] - 1.02, 1.32, -1.06], size: 0.24, az: 0, el: 0 }, to: { on: [-0.98, 1.32, ROOM.z0 - 0.03], size: 0.24, az: 0, el: 0 } } }, on: [-0.44, 1.0, -0.9], size: 2.7, az: 12, el: 9, at: [0, 0.05], lens: N },
  { id: "loop~first", who: "the first picture again", why: "In past the spoon to the pot going back into the soup, where frame 1 begins.", join: { f: at(23, 2) + 4, n: 34 }, ...FIRST, on: [-0.07, 1.0, -0.26], size: 1.6 },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);
export type Mood = "kitchen" | "den" | "jar" | "night" | "day" | "gold" | "dusk";
export const moodAt = (id: string): Mood => { const b = id.split("~")[0]; return b === "run" ? "night" : ["donkeys", "cliff", "rage"].includes(b) ? "gold" : b === "home" ? "dusk" : b === "jar" ? "jar" : ["pull", "hammer", "saw", "copy", "stuck", "never", "own"].includes(b) ? "den" : "kitchen"; };

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), bust = (p: V3, y = 1.4, w = 0.6, h = 0.85): Box => bx(up(p, y), w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bx([0, 0.9, -0.4], 0.6, 1.0), "hook~pot": bx([0, 0.74, 0], 0.42, 0.42), shut: bx([0, 0.84, -0.1], 0.5, 0.6), carry: (f) => bx(up(toSill(f), 0.18), 0.36, 0.4), "carry~round": bx(up(SILL, 0.2), 0.34, 0.36), "laugh~grab": bx([1.02, 1.3, -2.6], 0.6, 0.9), "pull~ring": bx(ringAt(0.2), 0.34, 0.4), laugh: bust(THIEF_WIN, 1.5, 0.6, 0.6), run: (f) => bx(up(RUN.pos(f), 0.9), 0.95, 1.8), pull: bx([BLOCK[0] - 0.32, 1.0, 0], 0.9, 1.4), "pull~feet": bx([BLOCK[0] - 0.36, 0.95, 0], 0.9, 1.1),
  hammer: bust(BEHIND, 1.25, 0.8, 1.4), "hammer~ring": bx(ringAt(0.2), 0.34, 0.4), saw: bx([BLOCK[0], 1.05, -0.2], 0.8, 1.3), "saw~dawn": bx([BLOCK[0], 1.05, -0.2], 0.8, 1.3), "saw~teeth": bust(BEHIND, 1.4, 0.6, 0.75), donkeys: bx([STUMP[0], TOP + 0.98, STUMP[2] - 0.3], 0.8, 1.7), "donkeys~pull": bx([STUMP[0] + 1.1, TOP + 0.9, STUMP[2]], 1.9, 1.5, 0.8), "donkeys~snap": bx([STUMP[0], TOP + 0.98, STUMP[2] - 0.3], 0.8, 1.7),
  cliff: bx([C[0] - 0.05, TOP + 1.05, EDGE - 0.3], 0.8, 2.0), "cliff~fall": (f) => bx(up(potFall(f), 0.18), 0.5, 0.5), "cliff~clean": bx(up(ROCK, 0.18), 0.42, 0.46), rage: bx([ROCK[0] - 0.04, 1.22, ROCK[2] - 0.3], 0.7, 1.1), back: bust(THIEF_WIN, 1.35, 0.6, 0.85), hide: bx([1.4, 0.9, -1.45], 0.5, 0.6), soup: bx([0.42, 0.9, -0.6], 1.1, 1.0, 0.7), "soup~ring": bx([0, 0.78, 0], 0.42, 0.44),
  lift: bx([0.06, 0.94, -0.3], 0.6, 0.8), "lift~jaw": bx([1.42, 0.82, -1.45], 0.55, 0.6), key: bx([0.66, 1.05, -1.0], 1.3, 1.5, 0.5), copy: bx([DS[0], 1.12, -0.5], 0.75, 1.35), "copy~carrots": bx([DS[0], 1.1, -0.3], 0.7, 1.1), "copy~arm": bx([DS[0], 1.2, -0.4], 0.75, 1.15), "copy~ring": bx([DS[0] + 0.08, 1.04, -0.12], 0.44, 0.5), stuck: bx([BLOCK[0] - 0.32, 1.0, 0], 0.9, 1.4), "stuck~feet": bx([BLOCK[0] - 0.36, 0.95, 0], 0.9, 1.1),
  never: bx([BLOCK[0] - 0.24, 1.2, 0], 0.8, 1.1), "never~ring": bx([BLOCK[0], 0.8, 0], 0.32, 0.3), jar: bx([J[0], 1.2, -0.2], 0.7, 0.95), "jar~lid": bx([J[0] + 0.07, 1.2, -0.2], 0.6, 0.7), own: bx([D[0] + 0.55, 0.95, 0.05], 1.15, 1.5), "own~face": bust(HOT, 1.35, 0.6, 0.8), home: (f) => bx(up(HOME.pos(f), 0.9), 0.95, 1.75), "home~knock": bx([V[0] - 1.45, 1.1, -0.55], 0.9, 1.2), loop: bx([-0.55, 1.0, -1.4], 1.15, 1.45, 0.8), "loop~first": bx([0, 0.88, -0.5], 0.6, 0.9),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s, i) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), b: (() => { const j = S[i + 1]?.join; return j ? ("cut" in j ? j.cut - (j.via?.out ?? 0) : j.f) : TOTAL; })(), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
