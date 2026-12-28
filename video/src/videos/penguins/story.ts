// "Why 200 Prisoners Walked Like Penguins": the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-28 (only its pauses shortened).
// One prison yard. The wall runs along the north side (-z), the cell block along the south (+z). The yard fills up with earth, so everything that is fixed to the
// original ground (wall, stairs, cell block, the world outside, which lies as high as the top of the wall) sinks by `rise` while the people stay at y = 0.
// Cell nine (x = 200), the tunnel cut open from the side (x = 400) and a village lane (x = 600) are far away from it.
import { Box, LENS } from "../../shared/framing";
import { Hit, Scene, V3, arriveOf, camera, shutter, startOf } from "../../shared/render/direct";
import { TOTAL, WORDS } from "./beats";
export { TOTAL };
export type { V3 };

const word = (line: number, n: number) => { const w = WORDS.filter((x) => x.line === line); return w[Math.min(n, w.length - 1)]; };
/** the frame word n (0 = the first) of a script line starts on, and the frame it ends */
export const at = (line: number, n = 0) => word(line, n).f, end = (line: number, n = 99) => word(line, n).e;
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];

// ---- the yard (metres above the first floor of the yard) ----
/** the wall: its inner face, thickness, height, and how far the yard has risen in the end: only knee-high is left */
export const WALL = { z: -7, t: 0.7, h: 9.0 }, FULL = 8.5;
/** the guards' door in the wall: middle, sill, height, width; the stairs run up to it from the west */
export const DOOR = { x: 5.1, y: 4.2, h: 2.2, w: 1.15 };
/** the cell block: its front, and the window on the third floor that he climbs out of */
export const BLOCK = { z: 14, h: 15.8 }, WIN = { x: 2.6, y: 8.98, w: 1.25, h: 1.85 };
export const CELL: V3 = [200, 0, 0], HOLE: V3 = [200.1, 0, 0.5], TUN: V3 = [400, 0, 0], TEND = 12.2, LANE: V3 = [600, 0, 0];

// ---- how the yard rises (it is never said, only seen) ----
export type Season = "day" | "rain" | "snow" | "summer" | "gold" | "cell" | "tunnel";
/** a season's end and the next one's start both have a post right in front of the lens: that hides the change */
export const SEAS = { rain: { a: at(4) - 2, b: at(4, 5) }, snow: { a: at(4, 5), b: at(4, 10) - 1 }, summer: { a: at(4, 10) - 1, b: at(5) - 3 } };
export const RISE: Record<string, number> = { hook: 0, boast: 0, rain: 2.1, snow: 4.02, summer: 5.02 }, riseAt = (id: string) => RISE[id.split("~")[0]] ?? FULL;

// ---- people who walk ----
/** a waddle: metres per frame */
export const V = 0.0165;
export const mv = (a: V3, b: V3, f0: number, f1: number, e = 0.16) => (f: number): V3 => { const k = c01((f - f0) / (f1 - f0)), q = k < e ? (k * k) / (2 * e * (1 - e)) : k > 1 - e ? 1 - ((1 - k) * (1 - k)) / (2 * e * (1 - e)) : (k - e / 2) / (1 - e); return mix3(a, b, q); };
/** the oldest prisoner leads the line east in the first picture; at the end the warden walks into the same spot */
export const oldPos = (f: number): V3 => [0.6 + V * f, 0, 2.0], LOOP = at(16, 4), jailPos = (f: number): V3 => oldPos(Math.max(f, LOOP) - TOTAL);
/** the race along the line: the same eight metres in every season, so that the same door goes by behind it */
const RUN = 0.2, X0 = -3; export const race = (f: number) => { const s = f < SEAS.snow.a ? SEAS.rain : f < SEAS.summer.a ? SEAS.snow : SEAS.summer; return X0 + RUN * (f - s.a); };
export const FROM = SEAS.rain.b - SEAS.rain.a, POSTS: V3[] = [[X0 - 1.5 + 0.46 - 0.1, 0, 1.66], [X0 + RUN * FROM - 1.5 + 0.46 - 0.1, 0, 1.66]];
/** line walkers in the race: walker i at frame f, heading west, toward the lens */
export const lineX = (i: number, f: number) => -4.6 + 0.98 * i - V * (f - SEAS.rain.a); export const GUARD_I = 9;
export const LEG: V3 = [0.75, 0, 5.7], legPos = (f: number): V3 => [LEG[0] - V * 0.8 * (f - at(5, 9)), 0, LEG[2]], SPOT: V3 = [2.25, 0, 4.0];
/** the crawl */
export const crawlX = (f: number) => mv([2.6, 0, 0], [TEND - 0.98, 0, 0], at(8) - 14, at(8, 8) + 4, 0.1)(f)[0], BONK = at(8, 8) + 4;
export const BURST = at(11, 4) - 1, outPos = (f: number): V3 => { const j = c01((f - BURST) / 10); return f < BURST + 10 ? [WIN.x, 0.62 * (1 - j) ** 1.2 + 0.55 * Math.sin(Math.PI * j), lp(14.2, 12.4, j)] : mv([WIN.x, 0, 12.4], [2.0, 0, 10.2], BURST + 10, BURST + 34, 0.3)(f); };
/** the walk home: over the wall one rank after the other */
export const STEP = at(14, 7) - 10, homeZ = (z0: number, f: number, late = 0) => { const t = Math.max(0, f - STEP - late); return z0 - 0.085 * t * Math.min(1, t / 14); };
export const overWall = (z: number) => { const d = Math.abs(z - (WALL.z - WALL.t / 2)); return 0.5 * sm((0.95 - d) / 0.5); };
/** the new wall grows: height of its top */
export const NEWH = 13.02, GROW = { a: at(15) - 2, b: at(15, 7) + 6 }, newTop = (f: number) => NEWH * lp(0, 1, sm((f - GROW.a) / (GROW.b - GROW.a)) * 0.85 + 0.15 * c01((f - GROW.a) / (GROW.b - GROW.a)));
export const RIP = { a: at(7, 2) - 4, n: 3, every: 13 }, /** the frame board i (of five) comes up: three heaves, two boards, two boards, one */ ripAt = (i: number) => RIP.a + RIP.every * Math.floor(i / 2) + (i % 2) * 2, SLAM = at(2, 3) + 3;

const N = LENS.normal, W = LENS.wide, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]], HOOK = { size: 2.35, az: 50, el: -3, at: [0.05, 0.1] as [number, number], lens: W };
const HITS: Hit[] = [[SLAM + 1, 0.6], [at(6, 3), 0.35], [BONK, 0.7], [BURST + 10, 0.4], [GROW.b, 0.5]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, jolts: [[RIP.a, 1.5, -1], [RIP.a + RIP.every, 1.9, 1], [RIP.a + 2 * RIP.every, 2.4, -1]], shots: [
  { id: "hook", who: "the oldest prisoner, waddling, the line behind him", why: "The strangest picture first: a dignified old man who walks like a penguin, and a wall that nobody could climb.", on: (f) => up(oldPos(f), 1.42), ...HOOK },
  { id: "hook~wide", who: "the whole yard", why: "Up and back on 'two hundred': it is not one madman, it is all of them.", join: { f: 20, n: 30 }, on: [0.6, 0.6, -0.6], size: 17.5, az: 16, el: 25, at: [0, 0.02], lens: W, creep: 0.3 },
  { id: "hook~row", who: "the line, rocking from foot to foot", why: "Straight down again into the walk on the word walk.", join: { f: 55, n: 27 }, on: (f) => [oldPos(f)[0] - 0.5, 1.02, 2.0], size: 3.4, az: 42, el: -1, at: [0, 0.02], lens: W },
  { id: "hook~guards", who: "two guards, helpless with laughter", why: "Along the old man's way to the ones who watch him.", join: { f: at(1, 9) - 2, n: 15, ease: "lunge" }, on: [5.22, 1.25, 3.0], size: 3.0, az: 8, el: 0, at: [0, 0.1], lens: N, blur: 1, creep: 0.34 },
  { id: "whistle", who: "a man who whistles on his way through the village", why: "A cut to another place: the smallest crime there is.", join: { cut: at(2) - 3 }, on: (f) => [LANE[0] - 0.5 + 0.034 * (f - at(2)), 1.28, 0], size: 2.95, az: 34, el: 0, at: [0, 0.08], lens: W },
  { id: "jailed", who: "the same man behind bars, still whistling", why: "The bars fall in the middle of the tune: the joke is that nothing else has changed.", join: { cut: SLAM - 1 }, on: [CELL[0], 1.32, 0.3], size: 2.55, az: 12, el: 0, at: [0, 0.08], lens: N, creep: 0.55 },
  { id: "boast", who: "the warden", why: "The man who does such things, in front of his wall.", join: { cut: at(3) - 3 }, on: [0.3, 1.5, 3.6], size: 2.5, az: 20, el: -4, at: [0, 0.08], lens: W, creep: 0.4 },
  { id: "boast~round", who: "the warden, from his other side", why: "Round him while he brags: he likes to be looked at.", join: { f: at(3, 2) - 6, n: 32 }, on: [0.3, 1.5, 3.6], size: 2.25, az: -8, el: -6, at: [0, 0.08], lens: W, creep: 0.2 },
  { id: "boast~wall", who: "his wall, and he is tiny in front of it", why: "Back and up while he talks about it, until the wall fills the picture.", join: { f: at(3, 6) - 8, n: 50 }, on: [-0.75, 3.3, -2.5], size: 13, az: 8, el: -14, at: [0, 0], lens: W, creep: 0.3 },
  { id: "rain", who: "the line in the rain", why: "One race along the whole line that runs through a year. The rain is a new time, so a cut.", join: { cut: SEAS.rain.a }, on: (f) => [race(f), 1.12, 0], size: 3.4, az: -32, el: 0, at: [0, 0.04], lens: W },
  { id: "snow", who: "the line in the snow", why: "The same race goes on: a post passes the lens and it is winter. The wall is lower, and nobody says so.", mark: "time", join: { cut: SEAS.snow.a }, on: (f) => [race(f), 1.12, 0], size: 3.4, az: -32, el: 0, at: [0, 0.04], lens: W },
  { id: "summer", who: "the line in summer", why: "And another post, and it is summer: the third time is the joke.", mark: "time", join: { cut: SEAS.summer.a }, on: (f) => [race(f), 1.12, 0], size: 3.4, az: -32, el: 0, at: [0, 0.04], lens: W },
  { id: "summer~guard", who: "a guard, waddling in the line", why: "The race stops at the one who should not be in it.", join: { f: at(4, 13) - 12, n: 26 }, on: (f) => [lineX(GUARD_I, f), 1.36, 0], size: 2.5, az: -24, el: -2, at: [0, 0.1], lens: W },
  { id: "spot", who: "a bored guard with his tea", why: "Two years later, a cut. The most boring job in the prison.", join: { cut: at(5) - 3 }, on: up(SPOT, 1.42), size: 2.5, az: 166, el: 0, at: [0, 0.1], lens: N, creep: 0.4 },
  { id: "spot~leg", who: "a trouser leg, and what runs out of it", why: "Along his look, down to the ground, on the word dirt.", join: { f: at(5, 7) - 3, n: 18 }, on: (f) => up(legPos(f), 0.2), size: 1.12, az: 171, el: 5, at: [0, 0.12], lens: N, blur: 2, creep: 0.4 },
  { id: "spot~shout", who: "the guard, shouting", why: "Back up into his face on the shout.", join: { f: at(6) - 7, n: 12, ease: "lunge" }, on: up(SPOT, 1.5), size: 1.7, az: 152, el: -3, at: [0, 0.08], lens: N, blur: 2, creep: 0.4 },
  { id: "rip", who: "the warden tearing up the floor", why: "A new place, so a cut: boards fly past the lens.", join: { cut: at(7) - 2 }, on: [CELL[0] - 0.26, 1.0, 0.4], size: 3.35, az: 14, el: 7, at: [0, 0.02], lens: W, creep: 0.2 },
  { id: "rip~hole", who: "the hole", why: "Over his shoulder and down into it: there it is.", join: { f: at(7, 9) - 8, n: 22 }, on: [HOLE[0], -0.1, HOLE[2]], size: 2.0, az: 8, el: 60, at: [0, 0], lens: N, creep: 1.7 },
  { id: "crawl", who: "the warden on hands and knees", why: "The tunnel cut open from the side, and the lens races along with him: an hour in two seconds.", join: { cut: at(8) - 3 }, on: (f) => [TUN[0] + crawlX(f) + 0.12, 0.72, 0], size: 2.3, az: 0, el: 1, at: [0, 0.04], lens: N },
  { id: "crawl~end", who: "the warden and the end of the tunnel", why: "The lens gets to the wall before he does.", join: { f: at(8, 6) - 6, n: 20 }, on: [TUN[0] + TEND - 0.6, 0.72, 0], size: 2.1, az: -6, el: 1, at: [0, 0.04], lens: N, creep: 0.2 },
  { id: "crawl~spoon", who: "a spoon", why: "Closer, to the smallest digging tool in the world, stuck in the earth right in front of his nose.", join: { f: at(8, 10) - 6, n: 16 }, on: [TUN[0] + TEND - 0.22, 0.8, 0.05], size: 1.4, az: -10, el: 2, at: [0.1, 0.05], lens: N, creep: 0.3 },
  { id: "nowhere", who: "the warden in the hole, crying with laughter", why: "Back in the cell, a cut, right into the laugh: he thinks he has won.", join: { cut: end(8) + 7 }, on: [HOLE[0] + 0.05, 0.8, HOLE[2]], size: 1.8, az: 16, el: 6, at: [0, 0.08], lens: N, creep: 0.35 },
  { id: "nowhere~two", who: "the warden and the man he is laughing at", why: "Round and back with the wagging spoon, to the old man who doesn't mind at all.", join: { f: at(9) - 4, n: 46 }, on: [CELL[0] + 0.5, 0.98, 0.4], size: 3.3, az: -10, el: 5, at: [0, 0.04], lens: W, creep: 0.2 },
  { id: "nowhere~old", who: "the oldest prisoner", why: "From the loudest man in the room to the quietest.", join: { f: at(9, 8) + 9, n: 24 }, on: [CELL[0] + 1.05, 1.42, 0.3], size: 2.15, az: 22, el: -3, at: [0, 0.1], lens: N, blur: 1, creep: 0.3 },
  { id: "nowhere~lean", who: "the oldest prisoner, closer", why: "Round to his front as he starts to explain it.", join: { f: at(10, 4) - 8, n: 54 }, on: [CELL[0] + 1.05, 1.5, 0.3], size: 1.6, az: -8, el: 1, at: [0, 0.1], lens: N, blur: 2, creep: 0.2 },
  { id: "nowhere~dirt", who: "his smile", why: "Into the smile of a man who has waited three years to say this.", join: { f: at(10, 12) - 4, n: 34 }, on: [CELL[0] + 1.05, 1.52, 0.3], size: 1.26, az: 7, el: -1, at: [0, 0.08], lens: N, blur: 3, creep: 0.2 },
  { id: "fade", who: "the warden", why: "The laugh leaves his face: a cut, because it is the answer to the line before it.", join: { cut: at(11) - 3 }, on: [HOLE[0], 0.72, HOLE[2] - 0.05], size: 1.95, az: 14, el: 7, at: [0, 0.1], lens: N, blur: 1, creep: 0.4 },
  { id: "fade~sink", who: "his face when it dawns on him", why: "Slowly in, and the room starts to tilt.", join: { f: at(11, 1) - 6, n: 40 }, on: [HOLE[0], 0.76, HOLE[2] - 0.05], size: 1.55, az: -10, el: 2, at: [-0.08, 0.1], lens: N, blur: 2, roll: 5, creep: 0.2 },
  { id: "out", who: "the warden, coming out of a window on the third floor", why: "He runs outside, and the third floor is where the ground is now.", join: { cut: at(11, 4) - 5 }, on: (f) => { const p = outPos(f); return [p[0] - 0.1, 1.1 + p[1] * 0.4, p[2]]; }, size: 3.5, az: 166, el: 2, at: [0, 0.0], lens: W },
  { id: "out~face", who: "the warden, and something is wrong", why: "Into his face while the number sinks in.", join: { f: at(12) - 6, n: 18 }, on: (f) => up(outPos(f), 1.55), size: 1.95, az: 172, el: 0, at: [0, 0.1], lens: N, blur: 2, creep: 0.4 },
  { id: "men", who: "two hundred men, waiting for him", why: "What he sees: a cut on the number, from behind his back.", join: { cut: at(12, 2) - 2 }, on: [1.2, 1.3, 7.2], size: 6.2, az: 9, el: 5, at: [0, 0.04], lens: W, creep: 0.12 },
  { id: "legs", who: "two trouser legs each", why: "Down and straight through the ranks: the answer runs out of every single trouser leg.", join: { f: at(12, 5) - 14, n: 22 }, on: (f) => [0, 0.3, lp(4.9, -4.2, c01((f - at(12, 5)) / (at(13, 2) - at(12, 5))))], size: 1.75, az: 2, el: 15, at: [0, 0.05], lens: W },
  { id: "legs~knees", who: "the wall and the old man's knees", why: "The flight ends at the wall, and the wall ends at his knees.", join: { f: at(13, 2) - 5, n: 24 }, on: [0.75, 0.95, -6.6], size: 3.1, az: -20, el: 3, at: [0, 0.0], lens: W, creep: 0.2 },
  { id: "legs~over", who: "the top of the wall", why: "Up past the hats, over a wall that nobody could ever get over.", join: { f: at(13, 6) - 18, n: 18 }, on: [0.75, 2.75, -7.3], size: 3.6, az: -14, el: 9, at: [0, 0.0], lens: W },
  { id: "legs~free", who: "the world outside", why: "One more metre up, and the whole world was there all the time.", join: { f: at(13, 6) - 6, n: 34 }, on: [0.8, -3.4, -25], size: 19, az: -6, el: 21, at: [0, 0], lens: W, creep: 0.25 },
  { id: "hats", who: "the men, seen from outside, lifting their caps", why: "From the other side for the first time: a cut, because this is where they are going.", join: { cut: at(14) - 2 }, on: [0.78, 1.25, -6.1], size: 3.4, az: 186, el: 0, at: [0, 0.02], lens: W, creep: 0.3 },
  { id: "hats~up", who: "two hundred caps in the air", why: "Up and round with the caps.", join: { f: at(14, 2) - 6, n: 32 }, on: [0.5, 1.7, -6.1], size: 4.5, az: 166, el: 6, at: [0, 0.02], lens: W, creep: 0.2 },
  { id: "hats~home", who: "two hundred men stepping over the wall", why: "Back in front of them as they come, over the grass, until the prison is small.", join: { f: at(14, 7) - 12, n: 54 }, on: (f) => [0.5, 0.5 - 0.016 * (f - STEP), -8.0 - 0.045 * (f - STEP)], size: 9.6, az: 133, el: 0, at: [0, 0.02], lens: W },
  { id: "rebuilt", who: "the new wall, going up course by course", why: "Another time, so a cut: and the lens can hardly keep up with it.", join: { cut: at(15) - 3 }, on: (f) => [0.3, Math.max(0.9, newTop(f) - 0.7), -6.6], size: 6.4, az: 20, el: -6, at: [0, 0.0], lens: W },
  { id: "rebuilt~down", who: "the first man behind it", why: "All the way down the wall again to the man it was built for: himself.", join: { f: GROW.b + 1, n: 74 }, on: (f) => up(jailPos(f), 1.45), size: 2.5, az: 34, el: -4, at: [0, 0.1], lens: W },
  { id: "loop", who: "the warden, starting to waddle", why: "Into the frame of the first picture, with him in it.", join: { f: at(16), n: TOTAL - at(16) }, on: (f) => up(jailPos(f), 1.42), ...HOOK },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);
export const seasonAt = (id: string): Season => { const b = id.split("~")[0]; return b === "rain" || b === "snow" || b === "summer" ? b : ["jailed", "rip", "nowhere", "fade"].includes(b) ? "cell" : b === "crawl" ? "tunnel" : ["out", "men", "legs", "hats"].includes(b) ? "gold" : "day"; };

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), man = (p: V3, w = 0.7, h = 2.1): Box => bx([p[0], p[1] + h / 2, p[2]], w, h), bust = (p: V3, y = 1.5, w = 0.6, h = 0.8): Box => bx([p[0], p[1] + y, p[2]], w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: (f) => bust(oldPos(f), 1.35, 0.7, 1.3), "hook~wide": bx([0.6, 1, -0.6], 7, 3, 3), "hook~row": (f) => man([oldPos(f)[0] - 0.4, 0, 2], 1.0, 2.0), "hook~guards": bx([5.22, 1.2, 3.0], 1.3, 1.6), whistle: (f) => man([LANE[0] - 0.5 + 0.034 * (f - at(2)), 0, 0], 0.7, 2.1), jailed: bust([CELL[0], 0, 0.3], 1.35, 0.7, 1.4), boast: bust([0.3, 0, 3.6], 1.5, 0.8, 1.4), "boast~wall": bx([0.3, 1.2, 3.6], 0.8, 2.0),
  rain: (f) => man([race(f), 0, 0], 0.7, 1.9), snow: (f) => man([race(f), 0, 0], 0.7, 1.9), summer: (f) => man([race(f), 0, 0], 0.7, 1.9), "summer~guard": (f) => bust([lineX(GUARD_I, f), 0, 0], 1.4, 0.7, 1.3), spot: bust(SPOT, 1.4, 0.7, 1.3), "spot~leg": (f) => bx([legPos(f)[0], 0.2, legPos(f)[2]], 0.36, 0.4), "spot~shout": bust(SPOT, 1.5, 0.6, 0.9),
  rip: bx([CELL[0] - 0.35, 1.05, 0.4], 1.2, 2.0), "rip~hole": bx([HOLE[0], 0, HOLE[2]], 0.5, 0.1, 0.5), crawl: (f) => bx([TUN[0] + crawlX(f) + 0.12, 0.55, 0], 1.0, 1.05), "crawl~end": bx([TUN[0] + TEND - 0.6, 0.6, 0], 0.9, 1.05), "crawl~spoon": bx([TUN[0] + TEND - 0.17, 0.8, 0.12], 0.26, 0.2), nowhere: bust([HOLE[0], -0.84, HOLE[2]], 1.6, 0.6, 0.9), "nowhere~two": bx([CELL[0] + 0.52, 0.98, 0.4], 1.35, 1.9), "nowhere~lean": bust([CELL[0] + 1.05, 0, 0.3], 1.5, 0.6, 0.9), "legs~over": bx([0.75, 2.6, -7.3], 1, 0.5), "nowhere~old": bust([CELL[0] + 1.05, 0, 0.3], 1.5, 0.6, 0.9), "nowhere~dirt": bust([CELL[0] + 1.05, 0, 0.3], 1.55, 0.55, 0.7), fade: bx([HOLE[0], 0.78, HOLE[2]], 0.6, 0.8),
  out: (f) => man(outPos(f), 0.8, 2.1), "out~face": (f) => bust(outPos(f), 1.55, 0.6, 0.85), men: bx([0.6, 1.0, 5.5], 2.6, 2.0), legs: (f) => bx([0, 0.3, lp(4.9, -4.2, c01((f - at(12, 5)) / (at(13, 2) - at(12, 5))))], 0.6, 0.4), "legs~knees": bx([0.75, 1.0, -6.4], 0.9, 1.9), "legs~free": bx([0.8, -3.4, -25], 7, 4), hats: bx([0.75, 1.2, -6.1], 0.8, 2.0), "hats~up": bx([0.5, 1.2, -6.1], 1.5, 2.0), "hats~home": (f) => bx([0.6, 0.6 - 0.016 * (f - STEP), homeZ(-6.12, f) + 0.6], 2.2, 2.2), rebuilt: (f) => bx([0.3, Math.max(0.8, newTop(f) - 0.6), -6.6], 2.5, 1.2), "rebuilt~down": (f) => bust(jailPos(f), 1.45, 0.8, 1.2), loop: (f) => bust(jailPos(f), 1.35, 0.8, 1.3),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
