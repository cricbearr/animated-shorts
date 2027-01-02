// "Why His Friends Carried Him to the Test": the shot plan (skill/DIRECTING.md), timed to the owner's Alex take of 2027-01-02.
// The owner's order for this short: as few hard cuts as possible, the camera does the work. So the street, the steps and the police hall are ONE place along z, and the lens never cuts:
//   street (z 46 .. 3.6) -> six steps -> front door (z 0) -> hall -> the ruler on the back wall (z -10). Yesterday, today, the evening and the next morning are changes of light in the same rooms.
// az runs on through the numbers: 180 looks out at the street (from the front of somebody who walks to us), 360 looks at the ruler, 270 is from the side.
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

// ---------------- the place (metres) ----------------
/** the floor of the hall, its box, the front door, the steps */
export const FL = 1, H = { w: 3.5, z0: -10, z1: 0, h: 4.7 }, DOORWAY = { hw: 1.35, h: 3.3 }, STEP = { n: 6, z0: 1.6, run: 0.34, hw: 2.5 }, FOOT = STEP.z0 + STEP.n * STEP.run;
/** the ground under a point on the way in, step by step, and the same as a smooth slope (for what is carried) */
export const floorAt = (z: number) => (z <= STEP.z0 ? FL : z >= FOOT ? 0 : (Math.ceil((FOOT - z) / STEP.run) * FL) / STEP.n);
export const slopeAt = (z: number) => { const u = (FOOT + 0.15 - z) / (FOOT - STEP.z0); return FL * (u <= 0 ? 0 : u >= 1 ? 1 : u); };
/** half the width of the street between the houses; the ruler's board; where he stands; where the photo of the officer hangs */
export const STREET = 4.7, BOARD = { z: -9.95, w: 0.56 }, STAND: V3 = [0, FL, -9.57], PHOTO: V3 = [-1.06, 0, BOARD.z];
/** everybody who is measured has the same size: 1.695 m to the top of the hair. GROW = what a night lying down adds, drawn bigger than life so that it can be seen: nearly five centimetres in the picture, one on the ruler */
export const SC = 1.12, TOP = 1.513 * SC, GROW = 0.028, CM = TOP * GROW, LINE = FL + TOP + CM;
/** the door: length, width, thickness; how high it is carried above the ground */
export const DOOR = { l: 1.95, w: 0.84, t: 0.05, y: 0.93 };

// ---------------- what happens when ----------------
export const STOP = at(2) - 2, GO = at(3) - 4, SPEED = 0.047, GATEZ = 5.16;
/** line 4 -> 5 the lens turns round into yesterday; line 7 the light runs through a night; line 14 the hat flies into the evening; line 17 out into the next morning */
export const TURN = at(5) - 9, NIGHT = { a: at(7, 2) - 4, b: at(7, 6) + 12 }, HATFLY = { a: at(14, 3) - 3, b: at(14, 5) + 3 }, OUT = at(17) - 11;
export const SPIN1 = { a: at(6) + 2, b: at(6, 7) + 14 }, SPIN2 = { a: at(16) - 2, b: at(16, 7) + 12 };
/** line 8 he slides off the door; line 13 he jumps back on */
export const OFF = { a: at(8, 1) + 1, b: at(8, 4) + 5 }, JUMP = { a: at(13, 10) - 1, b: at(13, 10) + 11 };
export const CHECK = { feet: at(10, 1) - 4, hair: at(10, 2) - 3, ruler: at(10, 3) - 3, all: at(10, 4) - 1 }, POINT = at(11, 2) - 3;
export const BED = { a: at(12) - 12, b: at(13) - 2, puff: at(12, 5), squash: [at(13, 3) - 2, at(13, 9) + 6] as const };
export const MARCH = { a: at(15) - 3, b: at(15, 3) + 6 };
/** the lower side of the bar on the ruler, metres */
export const BARUP = FL + 2.3;
export const barY = (f: number) => { const yd = LINE - CM, d = (a: number, b: number, lo: number) => lp(BARUP, lo, sm((f - a) / (b - a)) ** 1.3);
  if (f < at(6)) return d(at(5, 2) - 2, at(5, 4) + 5, yd); if (f < at(8)) return lp(yd, BARUP, sm((f - at(7)) / 14));
  if (f < CHECK.all + 2) return d(at(8, 5), at(9, 2) + 2, LINE); if (f < CHECK.all + 14) return lp(LINE, BARUP - 0.25, sm((f - CHECK.all - 2) / 11));
  if (f < BED.a) return lp(BARUP - 0.25, LINE, sm((f - CHECK.all - 14) / 12) ** 1.3); if (f < at(15, 5) - 14) return BARUP; return d(at(15, 5) - 12, at(15, 8) - 2, yd); };

/** the four with the door: the middle of the door along z and across, which way its head end points (-1 = into the hall, 1 = out to us), how many metres they have walked */
export type March = { z: number; x: number; dir: 1 | -1; d: number; walk: number; on: boolean };
const START = GATEZ + SPEED * STOP;
export const march = (f: number): March => {
  if (f < GO) { const u = Math.min(f, STOP), z = START - SPEED * u - 0.0; return { z, x: 0, dir: -1, d: SPEED * u, walk: 1 - sm((f - STOP + 4) / 6), on: true }; }
  if (f < at(5)) { const u = f - GO, d = 0.054 * (u < 12 ? (u * u) / 24 : u - 6); return { z: GATEZ - d, x: 0, dir: -1, d: SPEED * STOP + d, walk: sm(u / 8), on: true }; }
  if (f >= OUT) return { z: START + SPEED * (TOTAL - f), x: 0, dir: -1, d: -SPEED * (TOTAL - f), walk: 1, on: true };
  const Z = -8.28; if (f < at(9, 2)) return { z: Z, x: 0, dir: 1, d: 0, walk: 0, on: f >= NIGHT.b - 14 };
  const a = JUMP.a - 16, k = sm((f - a) / 16), e = c01((f - JUMP.b - 7) / 24), g = e * e * (1.6 - 0.6 * e); return { z: lp(-7.2, Z, k) + 6.5 * g, x: lp(2.3, 0, k) + 2.1 * sm(e * 2), dir: 1, d: lp(0, 2.6, k) - 6.5 * g, walk: Math.max(1 - sm((f - a - 12) / 5), sm(e * 6)), on: f >= a && f < at(14, 6) };
};
/** the slope of the door on the steps (radians, + = the end that leads is higher) and the height of its middle */
export const tilt = (m: March) => { const q = DOOR.l / 2 - 0.3, a = slopeAt(m.z - q), b = slopeAt(m.z + q); return { y: (a + b) / 2 + DOOR.y, a: Math.atan2(a - b, 2 * q) }; };
/** the middle of the head of whoever lies on the door */
export const lyingHead = (f: number): V3 => { const m = march(f), t = tilt(m), s = m.dir, l = 0.83; return [m.x, t.y + 0.5 + (s < 0 ? 1 : -1) * Math.sin(t.a) * l, m.z + s * l * Math.cos(t.a)]; };
/** the officer at the foot of the steps */
export const GUARD: V3 = [0.02, (2 * FL) / 6, FOOT - 1.5 * STEP.run], CHIEF: V3 = [1.06, FL, -9.22], COPPOS: V3 = [-0.8, FL, -9.2];
/** the flying hat: where the lower rim is */
export const hatAt = (f: number): V3 => { const u = c01((f - HATFLY.a) / (HATFLY.b - HATFLY.a)), A: V3 = [0.72, FL + 1.45, -8.8], B: V3 = [COPPOS[0], FL + 1.62, COPPOS[2]], p = mix3(A, B, u); return [p[0], p[1] + 0.62 * 4 * u * (1 - u) * 0.8, p[2]]; };

const N = LENS.normal, W = LENS.wide, P = LENS.portrait, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const faceY = 1.19 * SC;
const FIRST = { size: 2.95, az: 184, el: 17, at: [0, 0.04] as [number, number], lens: N };
const HITS: Hit[] = [[at(2), 0.45], [at(8), 0.3], [at(8, 4) + 6, 0.3], [at(9, 2) + 1, 0.25], [at(10), 0.5], [JUMP.b - 1, 0.7], [at(15, 8), 0.3]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "his happy face on a door, four friends marching it at us down a busy street", why: "The strangest picture of the story, already moving: nobody is hurt, and nobody is walking but the other four.", on: lyingHead, ...FIRST, creep: 0.12 },
  { id: "hook~door", who: "all of him, lying on the door, socks in the air", why: "The lens swings out to the side on the word 'lying': now we see what they are carrying.", join: { f: at(1, 5), n: 30 }, on: (f) => add(lyingHead(f), [0, -0.2, 0.72]), size: 4.1, az: 236, el: 25, at: [0, 0.04], lens: N },
  { id: "gate", who: "the big officer, his arm out, and him on his door", why: "On round to the side: the march runs into a hand and a very tall hat.", join: { f: STOP - 14, n: 28 }, on: [0, 1.52, 3.86], size: 3.95, az: 258, el: 3, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "gate~him", who: "his face, resting on his hands", why: "One slow arc carries the whole talk from the officer's face to his, so nobody is cut off: the calm one wins.", join: { f: at(2, 2) - 8, n: 46 }, on: [0, 1.5, 4.02], size: 3.05, az: 248, el: 6, at: [0, 0.06], lens: N, creep: 0.25 },
  { id: "stairs", who: "the door climbing the steps past the queue", why: "Beside them: only from the side do we see the steps, the slope of the door and the people it goes past.", join: { f: GO - 8, n: 44 }, on: (f) => add(lyingHead(f), [0, -0.25, 0.45]), size: 4.5, az: 276, el: 24, at: [0, 0.05], lens: N, creep: 0.2 },
  { id: "stairs~over", who: "the same march, from above", why: "Up and over the two nearest carriers, so that no head goes through the lens on the way round.", join: { f: at(3, 5) - 2, n: 34 }, on: lyingHead, size: 4.3, az: 236, el: 25, at: [0, 0.04], lens: N },
  { id: "king", who: "him, waving slowly to both sides", why: "Round to his face and in through the front door with him: a parade for one.", join: { f: at(4) - 12, n: 34 }, on: lyingHead, size: 2.35, az: 186, el: 6, at: [0, 0.08], lens: N, creep: 0.25 },
  { id: "yesterday", who: "him yesterday, standing at the ruler, the officer beside him", why: "The lens turns round in the hall and lands in yesterday: same room, grey rain, and he came on his own feet.", join: { f: TURN, n: 20, ease: "whip" }, on: [0.5, FL + 1.3, -9.4], size: 3.75, az: 354, el: 0, at: [0, 0.06], lens: N, creep: 0.2 },
  { id: "gap", who: "the bar on his hair, and the red line just above it", why: "All the way in: the whole problem is one finger wide.", join: { f: at(5, 5) - 14, n: 34 }, on: (f) => [lp(-0.05, 0.05, (f - 330) / 44), LINE, -9.7], size: 0.98, az: 352, el: 0, at: [0, 0], lens: P, creep: 0.45 },
  { id: "bet", who: "the officer, the hat spinning on his finger", why: "Back out and across to the man who finds it funny: he puts up the hat.", join: { f: at(6) - 13, n: 30 }, on: [1.3, FL + faceY + 0.2, CHIEF[2]], size: 3.0, az: 369, el: 0, at: [0, 0.05], lens: N, creep: 0.3 },
  { id: "laugh", who: "the whole hall laughing at him", why: "Round and back until the queue on the wall is in the picture: everybody is on the officer's side.", join: { f: at(7) - 11, n: 30 }, on: [2.72, FL + 0.95, -7.35], size: 3.3, az: 309, el: 4, at: [0, 0.04], lens: N, creep: 0.4 },
  { id: "line", who: "the red line on the wall while the light runs through a night", why: "We stay on the line and the night goes over it: nothing moves but the light, and one pencil mark sits exactly on it.", join: { f: at(7, 2) - 11, n: 32 }, mark: "time", on: [PHOTO[0] + 0.08, LINE + 0.17, BOARD.z], size: 1.62, az: 331, el: 0, at: [0, 0.04], lens: P, creep: 0.25 },
  { id: "line~next", who: "today: the ruler and two of the friends, round them from the left", why: "Out from the wall past his friends, not through them.", join: { f: at(8) - 14, n: 26 }, on: [0.0, FL + 1.25, -8.5], size: 3.6, az: 318, el: 10, at: [0, 0.04], lens: N },
  { id: "next", who: "today: the same wall, and he is back, on his door", why: "Back from the line into the morning: they have carried him all the way to the ruler.", join: { f: at(8), n: 34 }, on: [0.15, FL + 1.15, -8.3], size: 3.9, az: 351, el: 12, at: [0, 0.04], lens: N, creep: 0.3 },
  { id: "bar", who: "his feet on the floor, the bar coming down", why: "In over the empty door with the bar: the moment he was saved up for.", join: { f: at(8, 3), n: 33 }, on: [0.0, LINE - 0.12, -9.6], size: 1.5, az: 366, el: 2, at: [0, 0.08], lens: N },
  { id: "bar~line", who: "the bar, his hair and the red line, all three together", why: "The same picture as yesterday's gap, without the gap.", join: { f: at(9) - 4, n: 32 }, on: [0.0, LINE, -9.7], size: 0.98, az: 368, el: 0, at: [0, 0], lens: P, creep: 0.3 },
  { id: "impossible", who: "the officer's face", why: "Straight across to the man who bet his hat.", join: { f: at(10) - 14, n: 28 }, on: up(CHIEF, faceY + 0.14), size: 2.6, az: 354, el: -1, at: [0, 0.05], lens: N, creep: 0.4 },
  { id: "feet", who: "the officer on his knees, lifting his foot", why: "He looks for the trick: down to the floor with him.", join: { f: CHECK.feet - 9, n: 19 }, on: [0.3, FL + 0.6, -9.35], size: 2.75, az: 352, el: 8, at: [0, 0.04], lens: N },
  { id: "hair", who: "two hands in his hair, then on the ruler", why: "And up again along him: one crane move, every hiding place on the way.", join: { f: CHECK.hair - 9, n: 20 }, on: [0.3, LINE - 0.14, -9.45], size: 2.75, az: 356, el: 1, at: [0, 0.06], lens: N },
  { id: "still", who: "all of them, the bar down again on the same line; KC in the queue", why: "Out to the side so that the queue is witness: the officer measures again and it is still on the line.", join: { f: CHECK.all - 5, n: 32 }, on: [0.78, FL + 1.25, -9.2], size: 4.5, az: 340, el: 2, at: [0, 0.05], lens: N, creep: 0.35 },
  { id: "trick", who: "him, looking straight at us and pointing", why: "In front of him: now he talks to the viewer.", join: { f: at(11) - 14, n: 32 }, on: up(STAND, faceY - 0.08), size: 2.05, az: 360, el: 0, at: [0, 0.07], lens: N, creep: 0.35 },
  { id: "bed", who: "the same man, the same wall: the picture tips over and he is in bed; the cushions in his back swell", why: "The lens goes round to his side and lies down: the wall becomes a mattress, and we look into his back.", join: { f: BED.a - 5, n: 40 }, on: [0, FL + 1.1, -9.55], size: 2.8, az: 270, el: 0, roll: -90, at: [0, 0], lens: N, creep: 0.55 },
  { id: "stand", who: "he stands up again, the clock runs, the cushions flatten, his head sinks under the line", why: "The picture gets up with him: same cushions, now with the whole weight on them.", join: { f: at(13) - 12, n: 38 }, on: [0, FL + 1.06, -9.55], size: 2.95, az: 270, el: 0, roll: 0, at: [0, 0.06], lens: N, creep: 0.25 },
  { id: "stand~over", who: "him at the ruler, and the door that comes running", why: "Up and over the carriers on the way round, so that nobody hides him before he leaps.", join: { f: JUMP.a - 26, n: 26 }, on: [0.15, FL + 1.3, -9.2], size: 3.7, az: 306, el: 36, at: [0, 0.05], lens: N },
  { id: "jump", who: "he leaps onto the door his friends run in with", why: "Round to the front for the answer as an action: he didn't stand, he jumped back on.", join: { f: JUMP.a - 10, n: 24 }, on: (f) => mix3([0, FL + 1.45, -9.3], [0.1, FL + 1.3, -7.9], sm((f - JUMP.a + 4) / 15)), size: 4.0, az: 343, el: 15, at: [0, 0.05], lens: N },
  { id: "hat", who: "the officer taking off his hat", why: "Across to the man who has to pay.", join: { f: at(14) - 13, n: 24 }, on: [0.92, FL + faceY + 0.16, -9.1], size: 2.7, az: 356, el: 0, at: [0, 0.06], lens: N },
  { id: "hat~fly", who: "the hat in the air, and the head it lands on: by now it is evening", why: "We fly with the hat: it leaves one head in the morning and lands on another in the evening.", join: { f: HATFLY.a - 1, n: 14 }, mark: "time", on: (f) => add(hatAt(f), [0, -0.08, 0]), size: 2.5, az: 360, el: 2, at: [0, 0.1], lens: N },
  { id: "you", who: "him in uniform, showing the officer to the ruler", why: "Back until both are in the picture: the places have changed.", join: { f: at(14, 5) + 4, n: 40 }, on: [0.2, FL + 1.25, -9.3], size: 4.9, az: 356, el: 1, at: [0, 0.05], lens: N, creep: 0.25 },
  { id: "under", who: "the officer marching under the bar, chest out", why: "A little round with him: he is quite sure.", join: { f: MARCH.a - 4, n: 36 }, on: [-0.16, FL + 1.25, -9.4], size: 3.5, az: 368, el: -2, at: [0, 0.05], lens: N, creep: 0.2 },
  { id: "under~gap", who: "the bar on the officer's hair, and the red line above it", why: "Yesterday's close-up, with the other man in it.", join: { f: at(15, 5) - 9, n: 32 }, on: [0.0, LINE, -9.7], size: 0.98, az: 352, el: 0, at: [0, 0], lens: P, creep: 0.45 },
  { id: "back", who: "the new policeman, the hat spinning on his finger; the queue has come closer and roars", why: "The officer's own move and his own words come back to him.", join: { f: at(16) - 12, n: 38 }, on: [-0.84, FL + 1.3, -9.3], size: 4.6, az: 362, el: 1, at: [0, 0.05], lens: N, creep: 0.3 },
  { id: "morning", who: "the street of the first picture: the same four friends, the same door, and the officer on it", why: "The lens turns round, out of the evening hall, down the steps and into the next morning: the last picture is the first one with the other man on the door.", join: { f: OUT, n: 32, ease: "whip" }, on: lyingHead, ...FIRST },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= Math.max(0, startOf(x))) r = x; return r.id; };
export const shutterAt = (f: number) => shutter(SCENE, f), cam = (f: number) => camera(SCENE, f);
/** the light of a frame: today (sun), yday (rain), night, bed (a night that is only in his story), eve */
export type Mood = "today" | "yday" | "night" | "eve";
export const NIGHTFALL = NIGHT.a + 12, DAWN = NIGHT.b - 12, BEDDARK = BED.a + 13, BEDDAY = BED.b + 7, DUSK = Math.round((HATFLY.a + HATFLY.b) / 2), MORNING = OUT + 15;
export const moodAt = (f: number): Mood => (f < TURN + 8 ? "today" : f < NIGHTFALL ? "yday" : f < DAWN ? "night" : f < BEDDARK ? "today" : f < BEDDAY ? "night" : f < DUSK ? "today" : f < MORNING ? "eve" : "today");
/** the light goes down and up again round every change that is not hidden by a turn, so that nothing jumps */
export const dimAt = (f: number) => { const dip = (c: number, n: number, lo: number) => { const u = Math.abs(f - c + 0.5) / n; return u >= 1 ? 1 : lp(lo, 1, sm(u)); }; return Math.min(dip(NIGHTFALL, 12, 0.34), dip(DAWN, 12, 0.34), dip(BEDDARK, 13, 0.4), dip(BEDDAY, 10, 0.4), dip(DUSK, 7, 0.72)); };

// ---- for scripts/framing_check.mjs: shots as ranges, and what each camera setup is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), lying = (f: number): Box => bx(lyingHead(f), 0.72, 0.72, 0.5), face = (p: V3, h = 1.0): Box => bx(up(p, faceY), 0.72, h, 0.5), lineB = bx([0, LINE - 0.02, -9.7], 0.36, 0.16, 0.1);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: lying, "hook~door": (f) => bx(add(lyingHead(f), [0, -0.15, 0.6]), 0.8, 0.9, 1.7), gate: bx([0, 1.55, 3.8], 0.6, 1.2, 1.7), "gate~him": bx([0, 1.48, 4.0], 0.6, 1.0, 1.0), stairs: (f) => bx(add(lyingHead(f), [0, -0.2, 0.4]), 0.8, 1.1, 1.5), "stairs~over": lying, king: lying,
  yesterday: bx([0.5, FL + 1.2, -9.4], 1.6, 1.3, 0.3), gap: lineB, bet: bx([1.3, FL + 1.5, CHIEF[2]], 1.2, 1.0, 0.4), laugh: bx([2.9, FL + 0.95, -7.35], 0.4, 1.0, 1.1), line: bx([PHOTO[0], LINE + 0.25, BOARD.z], 0.5, 0.8, 0.1), "line~next": bx([0, FL + 1.85, -9.9], 0.45, 0.6, 0.1), next: bx([0, FL + 1.3, -7.6], 1.2, 0.9, 0.9), bar: bx([0, LINE - 0.1, -9.55], 0.5, 0.45, 0.3), "bar~line": lineB, impossible: face(CHIEF, 1.0), feet: bx([0.3, FL + 0.6, -9.35], 1.0, 1.0, 0.4), hair: bx([0.3, FL + 1.35, -9.45], 1.1, 0.9, 0.3), still: bx([0.58, FL + 1.2, -9.3], 1.6, 1.3, 0.5), trick: face(STAND, 0.9),
  bed: bx([0, FL + 1.1, -9.58], 0.4, 0.85, 0.5), stand: bx([0, FL + 1.06, -9.58], 0.5, 1.2, 0.7), "stand~over": bx([0, FL + 1.3, -9.5], 0.7, 1.1, 0.5), jump: bx([0, FL + 1.3, -7.9], 1.0, 1.0, 1.0), hat: face([CHIEF[0] - 0.1, FL, CHIEF[2]], 1.1), "hat~fly": (f) => bx(add(hatAt(f), [0, 0.05, 0]), 0.75, 0.5, 0.6), you: bx([0.1, FL + 1.2, -9.2], 1.7, 1.2, 0.3), under: face([0, FL, -9.4], 1.1), "under~gap": lineB, back: bx([-0.55, FL + 1.35, -9.2], 1.3, 1.1, 0.4), morning: lying,
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s, i) => { const b = i + 1 < S.length ? startOf(S[i + 1]) : TOTAL; return { shot: s.id, a: Math.min(arriveOf(s), b - 1), b, box: BOXES[s.id] }; });
