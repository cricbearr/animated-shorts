// "Eight World Leaders, One Dinner Bill" (Roshan Tales): the shot plan (skill/DIRECTING.md), timed to the owner's voice take of 2026-12-30 (only its pauses shortened).
// One round table. The leaders sit on a ring round it with a gap at the front (+z), where the waiter stands. They sit in the order the voice names them, so the
// lens goes round the ring once, and the bill goes round with it, each one's left to the next.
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
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ---- the room (metres) ----
export const ROOM = { x0: -4.6, x1: 4.6, z0: -4.4, z1: 5.8, h: 3.7 }, DOOR = { z: 2.65, w: 0.98, h: 1.62 }, WINS = [[-3.35, -2.05], [-0.65, 0.65], [2.05, 3.35]] as const;
export const TOP = 0.62, RT = 1.16, RS = 1.44, D = Math.PI / 180;
/** King, Chancellor, General, Prime Minister, Queen, Emperor, Duchess, President: degrees round the table, 0 = the far side, + = toward the right of the picture */
export const TH = [-126, -90, -54, -18, 18, 54, 90, 126], KG = 0, CH = 1, GE = 2, PM = 3, QU = 4, EM = 5, DU = 6, PR = 7;
export const ring = (th: number, r: number, y = 0): V3 => [r * Math.sin(th * D), y, -r * Math.cos(th * D)];
export const seat = (i: number, y = 0): V3 => ring(TH[i], RS, y);
export const WAIT: V3 = [-0.24, 0, 1.62], BILL0: V3 = [0.2, TOP, 0.93], JAR: V3 = [0.2, TOP, 0.94];

// ---- the bill: [frame, degrees round the table]; between two entries it slides ----
export const SLIDE = at(8, 6) - 1, PASS = at(10) - 14, SPIN = at(14) - 1, OUT = at(14, 10) + 3, STOP = at(15) - 1;
/** a little beside each plate, so it never stands in front of a face */
const BT = TH.map((t, i) => t + [0, 0, 13, 13, 13, -14, 15, -19][i]), RB = 0.78, REST = -192.1;
export const billAt = (f: number): { th: number; r: number; spin: number } => {
  if (f < at(8) - 20) return { th: REST, r: 0.951, spin: 0 };
  if (f < PASS) { const k = sm((f - SLIDE) / 25); return { th: lp(BT[GE], BT[PM], k), r: RB, spin: 0.25 * Math.sin(k * 3.14) }; }
  if (f < at(12) - 3) return { th: lp(lp(BT[PM], BT[QU], sm((f - PASS) / 14)), BT[EM], sm((f - at(11) + 14) / 16)), r: RB, spin: 0 };
  if (f < SPIN) { const k = sm((f - at(13) + 14) / 18); return { th: lp(BT[DU], BT[PR], k), r: lp(RB, 0.66, k), spin: 0 }; }
  const u = c01((f - SPIN) / (STOP - SPIN)), k = u < 0.8 ? 0.5 * u * u + 0.42 * u : 0.5 * 0.64 + 0.42 * 0.8 + (u - 0.8) * 1.22 * (1 - (u - 0.8) / 0.4), K = 0.5 * 0.64 + 0.42 * 0.8 + 0.2 * 1.22 * 0.5;
  return { th: lp(BT[PR], REST + 360 * 4, k / K), r: lp(lp(0.66, 0.74, sm(u * 5)), 0.951, sm((u - 0.8) / 0.2)), spin: 0.5 * Math.sin(f * 0.9) * (1 - u) };
};
export const billPos = (f: number): V3 => { const b = billAt(f); return ring(b.th, b.r, TOP); };

// ---- the moments of the acting ----
/** the handshake lets go and a map unfolds between them */
export const MAP = at(4, 1) - 3;
export const SALUTE = at(8, 2) - 6, RINGS = at(9, 3) - 4, CALL = at(9, 6) - 4, DUCK = at(11, 2) - 2, COUPON = at(12, 2) - 4, DUST = at(12, 6), CALC = at(13, 3) - 4, DING = at(13, 15), GASP = at(15, 9) + 7, STUCK = at(17, 4), PICK = at(18, 3), FLIP = at(18, 8), HOUSE = at(18, 10) + 3, CHEER = at(19), HUG = at(19, 2) - 1, SIT = at(19, 4) - 2, LAND = at(20, 8) - 3, FREEZE = at(20, 9);
/** the chairs in their line to the door: feet of each one. They hop, a little at a time, all backwards */
export const CREEP = at(16) - 4, hopK = (f: number, i: number) => { const t = Math.max(0, f - CREEP - 3 - (i % 3) * 2) / 13; return Math.floor(t) + sm((t % 1) / 0.55); };
export const lane = (i: number, f: number): V3 => { const n = 7 - i, x = 3.8 - 0.45 * n - 1.15 + 0.155 * hopK(f, i), k = c01((x - 1.2) / 2.6); return [x, 0.05 * Math.sin(Math.PI * c01(((Math.max(0, f - CREEP - 3 - (i % 3) * 2) / 13) % 1) / 0.55)), lp(1.98, 2.45, k) + (n % 2 ? 0.34 : -0.24)]; };

const N = LENS.normal, W = LENS.wide, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const HOOK = { on: [-0.1, 1.27, 1.62] as V3, size: 2.12, az: 5, el: 10, at: [0, 0.1] as [number, number], lens: W };
/** somebody at the table, seen across it. off = degrees to the side */
const see = (i: number, y: number, size: number, off = 0, el = 2) => ({ on: up(seat(i), y), size, az: -TH[i] + off, el });
export const FLOOR: V3 = ring(54, 2.1), COUP: V3 = ring(88, 1.06, 0.9), SHELLS: V3 = ring(126, 0.9, TOP + 0.06);
const HITS: Hit[] = [[at(8, 4) - 2, 0.35], [STUCK + 1, 1.0], [at(13, 6) - 1, 0.6], [GASP, 0.6], [CHEER + 5, 0.5]];
export const SCENE: Scene = { a: 0, b: TOTAL, soft: true, hits: HITS, shots: [
  { id: "hook", who: "the waiter, sweating, with eight leaders frozen behind him", why: "The whole joke in one picture: somebody has to pay, and nobody moves.", ...HOOK, creep: 0.22 },
  { id: "hands", who: "four hands on their way to four wallets", why: "A cut to what the voice says: the hands.", join: { cut: at(1, 7) - 2 }, on: [0, 1.12, -1.36], size: 2.75, az: 12, el: 3, at: [0, 0.1], lens: W, creep: 0.2 },
  { id: "hands~close", who: "two of them, shaking and not moving", why: "In on the hands that are not getting there.", join: { f: at(1, 9) - 4, n: 40 }, ...see(PM, 1.14, 1.65, -14), at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "bill", who: "the bill and the waiter's hand on it", why: "The enemy: a cut to it.", join: { cut: at(2) - 2 }, on: [-0.06, 1.08, 1.25], size: 2.35, az: 16, el: 10, at: [0, 0.08], lens: W, creep: 0.2 },
  { id: "bill~in", who: "the bill", why: "Down to it as he lets go.", join: { f: at(2, 3) - 4, n: 30 }, on: [0.2, 0.84, 0.94], size: 1.2, az: 10, el: 9, at: [0, 0.06], lens: N, creep: 0.3 },
  { id: "grand", who: "the summit dinner", why: "A cut back to all of it: how grand this evening is.", join: { cut: at(3) - 3 }, on: [0, 1.02, -0.2], size: 4.7, az: 6, el: 17, at: [0, 0.06], lens: W, creep: 0.25 },
  { id: "grand~toast", who: "the far side, toasting", why: "Down to the table for the toast they all agree on.", join: { f: at(3, 7) - 4, n: 44 }, on: [0, 1.15, -1.3], size: 3.0, az: -8, el: 6, at: [0, 0.1], lens: W, creep: 0.2 },
  { id: "trade", who: "the Prime Minister and the Queen: a handshake, then a map", why: "Closer on two of them for the first two deals.", join: { f: at(4) - 12, n: 24 }, on: ring(0, 1.36, 1.12), size: 2.5, az: 7, el: 4, at: [0, 0.1], lens: W, creep: 0.3 },
  { id: "trade~soup", who: "the Queen and her soup", why: "Over to the spoon for the third.", join: { f: at(4, 2) - 2, n: 24 }, on: ring(18, 1.3, 1.06), size: 2.15, az: -8, el: 13, at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "this", who: "the bill in front, four worried faces behind it", why: "Back over the table until the bill is between us and them.", join: { f: at(5) - 4, n: 42 }, on: [0.12, 1.0, 0.9], size: 2.2, az: 6, el: 6, at: [0, 0.0], lens: W, creep: 0.35 },
  { id: "this~in", who: "the bill", why: "On to it for the word this.", join: { f: at(5, 3) + 4, n: 24 }, on: [0.18, 0.94, 0.92], size: 1.5, az: -4, el: 5, at: [0, 0.02], lens: W, creep: 0.5 },
  { id: "king", who: "the King, patting his robe", why: "The first excuse, so a cut.", join: { cut: at(6) - 3 }, ...see(KG, 1.18, 2.1, -14), at: [0, 0.12], lens: W, creep: 0.25 },
  { id: "king~none", who: "the King, with empty hands", why: "Round him and closer as he finds out.", join: { f: at(6, 5) - 6, n: 40 }, ...see(KG, 1.18, 1.75, 14), at: [0, 0.1], lens: W, creep: 0.25 },
  { id: "chan", who: "the Chancellor", why: "One seat on: the next excuse.", join: { f: at(7) - 20, n: 42 }, ...see(CH, 1.2, 2.0, 10), at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "chan~up", who: "the Chancellor, seen from the ceiling", why: "Up to where he looks: we are the ceiling now.", join: { f: at(7, 2) - 2, n: 34 }, ...see(CH, 1.18, 2.2, -8, 33), at: [0, 0.1], lens: W, creep: 0.2 },
  { id: "chan~awe", who: "his face", why: "Closer for how fascinating it is.", join: { f: at(7, 6) - 4, n: 28 }, ...see(CH, 1.24, 1.5, 6, 20), at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "gen", who: "the General", why: "One seat on.", join: { f: at(8) - 17, n: 38 }, ...see(GE, 1.2, 2.2, -10), at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "gen~slide", who: "the bill, on its way to the left", why: "The lens slides along with the bill.", join: { f: SLIDE - 12, n: 38 }, on: (f) => add(billPos(f), [0, 0.42, 0]), size: 2.1, az: 32, el: 10, at: [0, 0.06], lens: W },
  { id: "pm", who: "the Prime Minister, with the bill in front of her", why: "It has arrived: up to her face.", join: { f: at(9) - 11, n: 36 }, ...see(PM, 1.2, 2.1, -8), at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "pm~call", who: "the Prime Minister and her banana", why: "In on the urgent call.", join: { f: CALL + 2, n: 34 }, ...see(PM, 1.26, 1.6, 12), at: [0, 0.12], lens: N, creep: 0.25 },
  { id: "queen", who: "the Queen", why: "One seat on: somebody who does not move at all.", join: { f: at(10) - 16, n: 34 }, ...see(QU, 1.3, 2.5, -12), at: [0, 0.12], lens: W, creep: 0.25 },
  { id: "queen~eyes", who: "her open eyes", why: "Slowly in, to be sure.", join: { f: at(10, 3) + 4, n: 44 }, ...see(QU, 1.33, 1.6, 8, 0), at: [0, 0.12], lens: N, creep: 0.3 },
  { id: "emp", who: "the Emperor", why: "One seat on: the next one, on his way down.", join: { f: at(11) - 16, n: 32 }, ...see(EM, 1.12, 2.2, 10), at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "floor", who: "the Emperor, bent over his shoes", why: "A cut under the table's edge: what he is doing down there.", join: { cut: at(11, 4) - 2 }, on: add(FLOOR, [0, 0.72, 0]), size: 2.0, az: 118, el: 4, at: [0, 0.04], lens: W, creep: 0.2 },
  { id: "floor~bunny", who: "two pink bunny slippers", why: "Down to what there is to tie: nothing.", join: { f: at(11, 6), n: 46 }, on: add(FLOOR, [0, 0.13, 0]), size: 1.14, az: 128, el: 5, at: [0, 0.06], lens: N, creep: 0.3 },
  { id: "duch", who: "the Duchess, reaching into her purse", why: "Back up, so a cut: the next one has an offer.", join: { cut: at(12) - 2 }, ...see(DU, 1.24, 2.2, -10), at: [0, 0.12], lens: W, creep: 0.25 },
  { id: "duch~coupon", who: "a very old coupon", why: "In on the date.", join: { f: at(12, 4) - 4, n: 30 }, on: add(COUP, [0, 0.1, 0]), size: 1.35, az: -92, el: 3, at: [0, 0.1], lens: N, creep: 0.3 },
  { id: "pres", who: "the President and his calculator", why: "One seat on: the loudest one.", join: { f: at(13) - 16, n: 34 }, ...see(PR, 1.2, 2.2, 10), at: [0, 0.12], lens: W, creep: 0.25 },
  { id: "pres~say", who: "the President, explaining", why: "Closer for what he says.", join: { f: at(13, 7) - 10, n: 28 }, ...see(PR, 1.22, 1.75, -8), at: [0, 0.12], lens: W, creep: 0.2 },
  { id: "pres~shells", who: "four empty lobsters", why: "Down to the truth.", join: { f: at(13, 12) - 2, n: 24 }, on: SHELLS, size: 1.35, az: -126, el: 34, at: [0, 0.08], lens: N, creep: 0.3 },
  { id: "spin", who: "the whole table from above", why: "A cut to the view where we can see it fly.", join: { cut: SPIN - 1 }, on: [0, 0.8, 0], size: 4.5, az: -70, el: 40, at: [0, 0.04], lens: W },
  { id: "spin~round", who: "the bill, going round", why: "The lens turns against it.", join: { f: SPIN, n: 74 }, on: [0, 0.85, 0], size: 3.9, az: 40, el: 32, at: [0, 0.04], lens: W },
  { id: "spin~candles", who: "the candles", why: "Down to them just before they go.", join: { f: at(14, 8) - 10, n: 30 }, on: [0, 0.98, 0], size: 1.9, az: 78, el: 12, at: [0, 0.06], lens: W, creep: 0.2 },
  { id: "split", who: "the Emperor, with an idea", why: "A cut to the voice in the dark.", join: { cut: at(15) - 2 }, ...see(EM, 1.24, 2.0, 12), at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "split~pop", who: "the Duchess, leaning in", why: "One seat on: a worse idea.", join: { f: at(15, 5) - 3, n: 26 }, ...see(DU, 1.24, 1.85, 6), at: [0, 0.12], lens: W, creep: 0.3 },
  { id: "split~gasp", who: "everybody, horrified", why: "Back in one jump: it hits all of them.", join: { f: GASP - 7, n: 22 }, on: ring(72, 1.4, 1.15), size: 3.2, az: -70, el: 7, at: [0, 0.1], lens: W, creep: 0.1 },
  { id: "creep", who: "eight chairs, sneaking off backwards", why: "What the waiter sees when he turns round, so a cut.", join: { cut: CREEP }, on: [2.0, 0.95, 2.4], size: 4.4, az: -66, el: 14, at: [0, 0.06], lens: W, creep: 0.12 },
  { id: "creep~door", who: "one very small door", why: "Past them to the door they all want.", join: { f: at(16, 4) - 4, n: 44 }, on: [4.36, 0.95, 2.58], size: 3.1, az: -44, el: 9, at: [0, 0.06], lens: 40, creep: 0.2 },
  { id: "jam", who: "eight leaders in one door", why: "A cut to the other side of it.", join: { cut: at(17) - 2 }, on: [4.7, 0.98, DOOR.z], size: 2.6, az: 84, el: 1, at: [0, 0.08], lens: W, creep: 0.2 },
  { id: "jam~stuck", who: "all their faces", why: "Closer: nobody gets through.", join: { f: STUCK - 6, n: 26 }, on: [4.7, 0.98, DOOR.z], size: 2.15, az: 96, el: 0, at: [0, 0.08], lens: W, creep: 0.35 },
  { id: "sigh", who: "the waiter", why: "A cut to the only one who is still at the table.", join: { cut: at(18) - 2 }, on: [-0.2, 1.24, 1.62], size: 2.0, az: 8, el: 3, at: [0, 0.12], lens: W, creep: 0.25 },
  { id: "sigh~turn", who: "the back of the bill", why: "In on the paper as it turns.", join: { f: at(18, 6) - 4, n: 28 }, on: [-0.24, 1.12, 1.85], size: 1.6, az: -2, el: 1, at: [0, 0.06], lens: N, creep: 0.25 },
  { id: "cheer", who: "all of them, cheering", why: "A cut, as sudden as the good news.", join: { cut: CHEER - 2 }, on: [0, 1.28, 2.35], size: 3.5, az: 6, el: 2, at: [0, 0.06], lens: W, creep: 0.2 },
  { id: "cheer~hug", who: "a hug with a waiter in it", why: "In with the squeeze.", join: { f: HUG - 6, n: 18 }, on: [0, 1.2, 2.45], size: 2.45, az: -4, el: 2, at: [0, 0.08], lens: W, creep: 0.3 },
  { id: "sit", who: "all eight, back in their chairs", why: "A cut: as if nothing had happened.", join: { cut: SIT }, on: [0, 1.08, -0.5], size: 3.9, az: -12, el: 11, at: [0, 0.08], lens: W, creep: 0.3 },
  { id: "jar", who: "the waiter's hand and a tip jar", why: "A cut to one more thing, coming down very gently.", join: { cut: at(20) - 3 }, on: [-0.06, 1.12, 1.25], size: 2.2, az: 16, el: 10, at: [0, 0.06], lens: W, creep: 0.2 },
  { id: "jar~down", who: "the tip jar", why: "Down with it until it stands.", join: { f: at(20, 2), n: 40 }, on: [0.24, 0.86, 0.96], size: 1.3, az: 21, el: 9, at: [0, 0.06], lens: N, creep: 0.1 },
  { id: "loop", who: "the waiter, sweating, with eight leaders frozen behind him", why: "Back into the first picture.", join: { f: LAND - 3, n: TOTAL - LAND + 3 }, ...HOOK },
] };
/** the picture a frame belongs to */
export const pictureAt = (f: number) => { let r = SCENE.shots[0]; for (const x of SCENE.shots) if (f >= startOf(x)) r = x; return r.id; };
export const cam = (f: number) => camera(SCENE, f), shutterAt = (f: number) => shutter(SCENE, f);

// ---- for the framing check: what every picture is about ----
const S = SCENE.shots;
export const SHOTS = S.map((s, i) => ({ id: s.id, a: Math.max(0, startOf(s)), b: i + 1 < S.length ? startOf(S[i + 1]) : TOTAL }));
export const camAt = (_id: string, f: number) => camera(SCENE, f);
const bx = (c: V3, w: number, h: number, d = 0.3): Box => ({ c, w, h, d }), bust = (i: number, w = 0.62, h = 0.85, y = 1.2): Box => bx(seat(i, y), w, h);
const BOXES: Record<string, Box | ((f: number) => Box)> = {
  hook: bx([-0.24, 1.25, 1.62], 0.6, 0.85), loop: bx([-0.24, 1.25, 1.62], 0.6, 0.85), hands: bx([0, 1.15, -1.62], 1.3, 0.9), "hands~close": bust(PM, 0.6, 0.75), bill: bx([0.2, 0.75, 0.94], 0.26, 0.3), grand: bx([0, 1.0, -0.6], 1.9, 1.2, 1.2), "grand~toast": bx([0, 1.2, -1.6], 1.4, 0.9), trade: bx(ring(0, 1.4, 1.15), 0.9, 0.8), "trade~soup": bust(QU, 0.7, 0.9, 1.15),
  this: bx([0.2, 0.75, 0.94], 0.26, 0.3), king: bust(KG), chan: bust(CH), gen: bust(GE), "gen~slide": (f) => bx(add(billPos(f), [0, 0.2, 0]), 0.36, 0.4), pm: bust(PM), "pm~call": bust(PM, 0.62, 0.7, 1.28), queen: bust(QU, 0.9, 1.1, 1.3), "queen~eyes": bust(QU, 0.62, 0.7, 1.28), emp: bust(EM), floor: bx(add(FLOOR, [0, 0.62, 0]), 0.7, 1.2), "floor~bunny": bx(add(FLOOR, [0, 0.12, 0]), 0.45, 0.24), duch: bust(DU, 0.62, 1.0, 1.28), "duch~coupon": bx(COUP, 0.4, 0.26), pres: bust(PR), "pres~shells": bx(SHELLS, 0.45, 0.2),
  spin: bx([0, 0.7, 0], 2.0, 0.6), "spin~candles": bx([0, 0.9, 0], 0.5, 0.45), split: bust(EM), "split~pop": bust(DU, 0.62, 1.0, 1.28), "split~gasp": bx(ring(72, 1.5, 1.2), 0.9, 0.9, 1.2), creep: bx([2.0, 0.95, 2.35], 1.0, 1.3, 0.8), "creep~door": bx([4.55, 0.82, DOOR.z], 0.2, 1.6, 0.98), jam: bx([4.7, 0.9, DOOR.z], 0.3, 1.5, 1.0), sigh: bx([-0.24, 1.25, 1.62], 0.6, 0.85), "sigh~turn": bx([-0.24, 1.0, 1.9], 0.4, 0.5), cheer: bx([0, 1.25, 2.3], 1.2, 1.4, 0.5), "cheer~hug": bx([0, 1.2, 2.3], 0.9, 1.1, 0.4), sit: bx([0, 1.05, -1.0], 1.7, 1.1, 0.8), jar: bx([0.17, 0.85, 1.0], 0.32, 0.45),
};
export type Subject = { shot: string; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
/** a travelling lens is judged from the moment it has arrived */
export const SUBJECTS: Subject[] = S.map((s) => ({ shot: s.id, a: Math.min(arriveOf(s), TOTAL - 2), box: BOXES[s.id] ?? BOXES[s.id.split("~")[0]] }));
