// Timeline of "The Man Who Sold the Eiffel Tower" (Paris, 1925): one shot per script line (beats.ts, from the voice's
// word times), several camera setups per shot (a new picture every ~1-1.5 s, RETENTION.md §4).
// Places: the foot of the tower (the SOLD / FOR SALE sign on the north-east leg), the Champ de Mars, the hotel suite
// (the secret meeting), Poisson's parlour at sunset, the bribe diagram board, the street cafe, the railway platform at
// sunset, the police-station street, and the news kiosk. The ending ("...to sell it again.") cuts on the decay of the
// last word, on the same framing as frame 1, so the short loops straight back into the hook.
// Framing (RETENTION.md §4a): every camera setup frames a SUBJECT box with fitShot() and a LENS chosen by subject width;
// SUBJECTS is generated from the same table, so framing_check.mjs checks exactly what the camera does.
import { TOTAL, SEG, F } from "./beats";
import { fitShot, LENS, Box } from "../../shared/framing";
export { TOTAL, SEG, F };
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

/** head-centre height of a standing adult card (toon.ts proportions); seated: 0.98 */
export const HY = 1.44;
export const HSIT = 0.98;

// ---------------- Paris (build.ts buildParis reads these) ----------------
// The street runs along z (x -6..6, z -80..78) and opens at z = -80 onto the Champ de Mars, which runs down to the
// tower: its centre at z = -560, legs' outer corners at +-62.5 m (the north face looks up the Champ, toward +z).
export const TOWER: V3 = [0, 0, -560];
export const TOWER_HW0 = 62.5;
/** half-width of the tower's outer faces at height y (m) */
export const towerHW = (y: number) => {
  const P: [number, number][] = [[0, 62.5], [57, 36], [115, 20], [180, 12], [276, 5.5], [300, 0.8]];
  for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const [y0, w0] = P[i - 1], [y1, w1] = P[i]; return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0); }
  return 0.8;
};
/** the handshake spot in front of the north-east leg (frame 1 and the last shot) */
export const HS: V3 = [44, 0, -470];
export const CON_HS: V3 = [43.5, 0, -470];
export const POI_HS: V3 = [44.55, 0, -470.35];
/** the sign hanging on the north-east leg's front lattice, faces +z (SOLD, later FOR SALE) */
export const LEG_SIGN: V3 = [44, 17.2, -504.6];
export const LEG_SIGN_W = 12, LEG_SIGN_H = 6;
/** the tour: the limo stops here, the dealers gawk up at the leg; KC sips chai beside them */
export const TOUR: V3 = [22, 0, -462];
export const LIMO_STOP: V3 = [16, 0, -458];
export const KC_P: V3 = [25.6, 0, -461.2];
export const TONS_SIGN: V3 = [30.5, 1.7, -476];            // 7,300 TONS OF IRON on two posts, faces +z
export const SIGN_1925: V3 = [-6.5, 2.3, -236];            // PARIS 1925 on a lamp post, faces +z
export const WALK_Z0 = -300;                               // the con man walks back down the Champ (shot 13)
// the street
export const POLICE_Z = 30;                                // police station: a house on the left row (front at x = -6, faces +x)
export const POLICE_DOOR: V3 = [-5.95, 0, POLICE_Z];
export const POI_POL: V3 = [-4.75, 0.12, POLICE_Z + 0.2];
export const CAFE_Z = 44;                                  // the cafe: a house on the right row (front at x = 6, faces -x)
export const CAFE_TABLE: V3 = [4.55, 0.12, CAFE_Z - 0.6];
export const WAITER_P: V3 = [3.7, 0.12, CAFE_Z - 1.6];
export const CUSTOMER_P: V3 = [4.7, 0.12, CAFE_Z - 0.2];   // seated at the table
export const CON_CAFE: V3 = [4.75, 0.12, CAFE_Z + 2.2];    // seated, reading the papers (shot 13)
export const CAFE_TABLE2: V3 = [4.5, 0.12, CAFE_Z + 1.5];
export const KIOSK: V3 = [4.9, 0.12, 8];
export const NEWSBOY: V3 = [3.4, 0.12, 7.2];

// ---------------- interiors and boards (open-top sets far off the map, +x) ----------------
export const HT: V3 = [1000, 0, 0];                        // hotel suite: x -6..6, z -4.5..4.5 (relative)
export const HT_HX = 6, HT_HZ = 4.5, HT_Z1 = 12.5, HT_H = 4.6;
export const ht = (x: number, z: number, y = 0): V3 => [HT[0] + x, y, HT[2] + z];
export const TABLE = { x0: -2.2, x1: 2.2, z0: -1.15, z1: 0.05, h: 0.78 };
export const CON_HT = ht(0.35, -1.75);                     // the con man stands behind the table
export const LAUGHER = ht(-2.75, -0.55);                   // seated at the left end
export const POI_HT = ht(2.75, -0.55);                     // seated at the right end
export const DEALERS: V3[] = [ht(-1.95, -1.6), ht(-0.95, -1.62), ht(1.55, -1.6), ht(-2.75, 0.45)];
export const EASEL = ht(1.75, -3.2);                       // TOWER FOR SALE poster on an easel (faces +z)
export const BIDBOX = ht(0.9, -0.45, TABLE.h);             // SEALED BIDS box on the table
export const DOOR_SIGN = ht(-3.6, -HT_HZ + 0.04, 1.75);    // SECRET MEETING on the back-wall door
export const PH: V3 = [1200, 0, 0];                        // Poisson's parlour: x -3.5..3.5, z -3..3
export const PH_HX = 3.5, PH_HZ = 3, PH_Z1 = 9.5, PH_H = 3.2;
export const POI_PH = [PH[0] + 0.9, 0, PH[2] - 0.6] as V3; // seated at the dinner table
export const WIFE_PH = [PH[0] - 0.75, 0, PH[2] - 1.1] as V3;
export const DIAG: V3 = [1400, 1.5, 0];                    // the bribe board (1.08 x 1.5 m, faces +z)
export const TR: V3 = [1600, 0, 0];                        // the railway platform; rails along x at z = -3
export const TRAIN_Z = -3.2;
export const TRAIN_SIGN: V3 = [1600 + 3.5, 2.6, 0.6];

// ---------------- shots: one per script line ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cut = (i: number) => (i >= SEG.length ? TOTAL : SEG[i] - 3);
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: cut(1), light: "day", sunAz: 125, sunEl: 52 },          // he sold the Eiffel Tower; the buyer too embarrassed
  { id: 2, a: cut(1), b: cut(2), light: "day", sunAz: 120, sunEl: 50 },     // 1925; the con man; six scrap dealers
  { id: 3, a: cut(2), b: cut(3), light: "day", sunAz: 130, sunEl: 58 },     // "Sell the Eiffel Tower? Who'd believe that?"
  { id: 4, a: cut(3), b: cut(4), light: "day", sunAz: 120, sunEl: 48 },     // the tour; 7,000 tons; bids
  { id: 5, a: cut(4), b: cut(5), light: "day", sunAz: 130, sunEl: 58 },     // Poisson wants it; the wife: fishy
  { id: 6, a: cut(5), b: cut(6), light: "day", sunAz: 140, sunEl: 58 },     // he leans in: a bribe
  { id: 7, a: cut(6), b: cut(7), light: "day", sunAz: 120, sunEl: 55 },     // the board: officials take bribes, con men never ask
  { id: 8, a: cut(7), b: cut(8), light: "day", sunAz: 125, sunEl: 52 },     // the waiter and the tip
  { id: 9, a: cut(8), b: cut(9), light: "day", sunAz: 130, sunEl: 58 },     // Poisson takes the bait, pays up
  { id: 10, a: cut(9), b: cut(10), light: "golden", sunAz: 150, sunEl: 12 }, // the train to Vienna
  { id: 11, a: cut(10), b: cut(11), light: "day", sunAz: 120, sunEl: 50 },  // the police door; all of Paris laughing
  { id: 12, a: cut(11), b: cut(12), light: "day", sunAz: 125, sunEl: 52 },  // "Extra! Extra! Nothing happened today!"
  { id: 13, a: cut(12), b: TOTAL, light: "day", sunAz: 125, sunEl: 52 },    // not a word; back to sell it again
  { id: 14, a: TOTAL + 50, b: TOTAL + 200, light: "day", sunAz: 125, sunEl: 52 }, // Shorts cover still (never in the video)
];
// shot 5's parlour is lit at sunset inside a day shot: its setups past the cut to the parlour use the golden grade
export const PARLOUR_F = F.wife - 2;
export const XFADE: Record<number, number> = { 10: 8 };
export const FLASH_AT = cut(1);

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
export const A = (i: number) => SHOTS[i - 1].a;
export const B = (i: number) => SHOTS[i - 1].b;
/** the light a shot is graded with at frame f (the parlour inside shot 5 is golden) */
export const lightAt = (id: number, f: number): Light => (id === 5 && f >= PARLOUR_F ? "golden" : SHOTS[id - 1].light);

// ---------------- story timing ----------------
export const SHAKE = 2;                         // handshake pumping from frame 2 (already moving on frame 1)
export const LAUGH0 = F.laughs - 2;             // the dealer bursts out laughing
export const DROP = F.bids;                     // the first envelope drops into the bid box
export const HOOK0 = F.takes - 4;               // the fish hook drops in front of Poisson
export const BITE = F.bait;                     // he grabs the deed
export const PAY = F.pays - 2;                  // the money bags slide across the table
export const TRAIN0 = F.by10 + 6;               // the train starts to roll
export const KNOCK = F.police - 4;              // Poisson raises his fist at the police door
export const HANG = F.sell13 - 2;               // the FOR SALE sign swings on the leg (last shot)

/** the limo for shot id at frame f: position, heading yaw (0 = +x) */
export type CarPose = { p: V3; yaw: number; on: boolean };
export const limoAt = (id: number, f: number): CarPose => {
  if (id === 4) {
    const u = easeOut((f - A(4) + 2) / 30);
    return { p: [LIMO_STOP[0] - 22 * (1 - u), 0, LIMO_STOP[2]], yaw: 0, on: true };
  }
  return { p: [0, -50, 0], yaw: 0, on: false };
};
/** the train carriage's x offset along the rails (it rolls toward -x after TRAIN0) */
export const trainX = (f: number) => { const u = Math.max(0, (f - TRAIN0) / FPS); return TR[0] + 1.2 - 0.9 * u * u - 0.6 * u; };
/** the con man in the carriage window (local window at x = +1.2 along the carriage) */
export const winAt = (f: number): V3 => [trainX(f) + 1.2, 0.78, TRAIN_Z + 1.42];
/** the con man walking back down the Champ de Mars toward the leg (shot 13) */
export const walkAt = (f: number): V3 => {
  const u = Math.max(0, (f - (F.goes - 2)) / FPS);
  return [36.2 + 2.3 * u, 0, -466];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** one camera setup: frame `box` seen from azimuth az (deg; 0 = from +z, 90 = from +x) with `lens`;
 *  rise = lens height above the box centre (m); creep rate per frame, optional punch-in at p0 */
export type Setup = {
  f: number; box: Box | ((f: number) => Box); az: number; lens: number;
  rise?: number; fill?: number; lift?: number; rate?: number; p0?: number; punch?: number; roll?: number;
  /** glide into this setup over `dur` frames instead of cutting */
  dur?: number;
  /** blur at infinity (px at 1080 wide) */
  blur?: number;
  note?: string;
};
const bx = (c: V3, w: number, h: number, d?: number): Box => ({ c, w, h, d });
/** person box: whole body (feet at p) */
const body = (p: V3, w = 0.9, h = 2.15): Box => bx([p[0], p[1] + h / 2, p[2]], w, h, 0.4);
/** head + shoulders of a person (CU); sit = seated card */
const headB = (p: V3, dy = 0, sit = false): Box => bx([p[0], p[1] + (sit ? HSIT : HY) - 0.1 + dy, p[2]], 0.62, 0.78, 0.3);
/** waist-up (MS) of one person */
const waist = (p: V3, sit = false): Box => bx([p[0], p[1] + (sit ? 0.82 : 1.25), p[2]], 0.95, sit ? 1.0 : 1.35, 0.4);
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

export const SETUPS: Record<number, Setup[]> = {
  1: [
    { f: 0, box: bx([44.02, 1.3, -470.15], 1.95, 1.45, 0.6), az: 0, lens: LENS.normal, rise: -0.75, lift: 0.1, rate: 0.004, blur: 5, note: "handshake under the SOLD sign" },
    { f: F.buyer - 3, box: headB(POI_HS), az: 12, lens: LENS.portrait, rise: -0.15, rate: 0.003, p0: F.embarrassed, punch: 0.009, blur: 12, note: "Poisson CU: proud, then red" },
    { f: F.tell1 - 3, box: waist(POI_HS), az: -14, lens: LENS.normal, rise: -0.3, rate: 0.003, roll: 0.05, blur: 10, note: "Poisson MS, red, looking round" },
  ],
  2: [
    { f: A(2), box: bx([TOWER[0], 150, TOWER[2]], 128, 300, 128), az: 0, lens: LENS.wide, rise: -146, lift: 0.06, fill: 0.62, rate: 0.0012, blur: 0, note: "the tower from the Champ de Mars" },
    { f: F.y1925 - 2, box: bx([SIGN_1925[0], SIGN_1925[1] - 0.25, SIGN_1925[2]], 1.5, 1.6, 0.4), az: 6, lens: LENS.normal, rise: -0.6, rate: 0.003, blur: 0, note: "PARIS 1925 sign, the tower behind" },
    { f: F.con2 - 2, box: headB(CON_HT), az: 8, lens: LENS.portrait, rate: 0.003, p0: F.official2, punch: 0.008, roll: 0.04, blur: 13, note: "con man CU + OFFICIAL card" },
    { f: F.offers - 2, box: bx([ht(1.15, 0)[0], 1.35, ht(0, -2.5)[2]], 2.2, 2.3, 1.6), az: 14, lens: LENS.normal, rate: 0.003, p0: F.rusting, punch: 0.006, blur: 9, note: "con man points at TOWER FOR SALE" },
    { f: F.six - 2, box: bx([ht(0, 0)[0], 1.1, ht(0, -0.9)[2]], 6.0, 2.0, 2.4), az: 0, lens: LENS.wide, fill: 0.8, rise: 1.4, rate: 0.0025, blur: 4, note: "six dealers round the table" },
  ],
  3: [
    { f: A(3), box: headB(LAUGHER, 0, true), az: 22, lens: LENS.portrait, rate: 0.003, p0: LAUGH0, punch: 0.01, roll: 0.05, blur: 13, note: "laughing dealer CU" },
    { f: F.sell3 - 2, box: bx(mid(add(LAUGHER, [0, 0.95, 0]), add(CON_HT, [0, 1.45, 0])), 3.5, 1.5, 1.6), az: 22, lens: LENS.normal, rate: 0.003, roll: -0.04, blur: 9, note: "dealer points + laughs at the con man" },
    { f: F.who - 3, box: headB(CON_HT), az: -8, lens: LENS.portrait, rate: 0.003, p0: F.believe, punch: 0.007, blur: 13, note: "con man CU, unbothered" },
  ],
  4: [
    { f: A(4), box: (f) => { const c = limoAt(4, f); return bx([c.p[0], 1.15, c.p[2]], 5.4, 2.3, 2.2); }, az: 22, lens: LENS.wide, rise: -0.4, rate: 0.002, blur: 2, note: "the limo pulls up at the leg" },
    { f: F.all4 - 2, box: bx([TOUR[0] + 0.9, 1.1, TOUR[2]], 5.6, 2.2, 1.4), az: 4, lens: LENS.wide, rise: -0.7, lift: 0.12, rate: 0.003, blur: 4, note: "dealers gawk up; KC sips chai" },
    { f: F.tons - 2, box: bx([TONS_SIGN[0], TONS_SIGN[1], TONS_SIGN[2]], 2.1, 1.3, 0.3), az: -6, lens: LENS.normal, rise: -0.8, lift: 0.0, rate: 0.003, p0: F.iron, punch: 0.006, blur: 0, note: "7,300 TONS OF IRON, the leg above" },
    { f: F.asks4 - 2, box: bx([BIDBOX[0], BIDBOX[1] + 0.3, BIDBOX[2]], 0.75, 0.8, 0.5), az: 10, lens: LENS.portrait, rise: 0.45, lift: 0.1, rate: 0.003, p0: DROP, punch: 0.007, blur: 10, note: "SEALED BIDS box, envelopes drop" },
  ],
  5: [
    { f: A(5), box: headB(POI_HT, 0, true), az: -16, lens: LENS.portrait, rate: 0.003, p0: F.badly, punch: 0.01, roll: -0.05, blur: 13, note: "Poisson CU, starry-eyed" },
    { f: PARLOUR_F, box: bx(mid(add(POI_PH, [0, 0.9, 0]), add(WIFE_PH, [0, 1.3, 0])), 2.6, 1.9, 1.2), az: 6, lens: LENS.normal, rate: 0.003, blur: 9, note: "parlour: the wife, arms folded; Poisson sweats" },
    { f: F.smells - 2, box: headB(WIFE_PH), az: 10, lens: LENS.portrait, rate: 0.003, p0: F.fishy, punch: 0.008, roll: 0.04, blur: 13, note: "wife CU sniffing; the deal stinks" },
  ],
  6: [
    { f: A(6), box: bx(mid(add(POI_HT, [0, 0.9, 0]), add(ht(2.2, -1.3), [0, 1.35, 0])), 1.8, 1.7, 1.2), az: -24, lens: LENS.normal, rate: 0.003, p0: F.leans, punch: 0.006, blur: 10, note: "con man leans in over Poisson" },
    { f: F.asks6 - 2, box: headB(ht(2.2, -1.3)), az: -20, lens: LENS.portrait, rate: 0.003, roll: 0.05, blur: 13, note: "con man CU, sly, rubbing fingers" },
    { f: F.bribe - 2, box: headB(POI_HT, 0, true), az: -10, lens: LENS.portrait, rate: 0.003, p0: F.bribe, punch: 0.011, roll: -0.05, blur: 13, note: "Poisson CU: shock" },
  ],
  7: [
    { f: A(7), box: bx([DIAG[0], DIAG[1], DIAG[2]], 1.08, 1.5, 0.1), az: 0, lens: LENS.normal, rise: 0, lift: 0.04, rate: 0.0018, blur: 0, note: "bribe board" },
    { f: F.no7 - 2, box: bx([DIAG[0], DIAG[1] - 0.33, DIAG[2]], 0.95, 0.78, 0.1), az: 0, lens: LENS.normal, rise: 0, lift: 0.06, rate: 0.003, p0: F.dare, punch: 0.007, blur: 0, note: "board closer: the con man NEVER asks" },
    { f: F.dare + 4, box: headB(POI_HT, 0, true), az: 14, lens: LENS.portrait, rate: 0.003, roll: 0.04, blur: 13, note: "Poisson CU: light bulb" },
  ],
  8: [
    { f: A(8), box: bx(mid(add(WAITER_P, [0, 1.3, 0]), add(CUSTOMER_P, [0, 0.95, 0])), 2.3, 1.9, 1.6), az: -62, lens: LENS.normal, rate: 0.003, p0: F.tip, punch: 0.006, blur: 9, note: "the waiter holds out his hand for a tip" },
    { f: F.annoying - 2, box: headB(CUSTOMER_P, 0.12, true), az: -70, lens: LENS.portrait, rate: 0.003, roll: -0.05, blur: 13, note: "the customer CU, annoyed" },
    { f: F.proves - 2, box: waist(WAITER_P), az: -58, lens: LENS.normal, rate: 0.002, p0: F.works, punch: 0.004, blur: 10, note: "waiter MS: STAFF badge, CAFE sign" },
  ],
  9: [
    { f: A(9), box: bx([POI_HT[0] - 0.12, POI_HT[1] + HSIT - 0.05, POI_HT[2]], 0.95, 0.85, 0.3), az: -12, lens: LENS.portrait, rate: 0.003, p0: F.fish, punch: 0.009, blur: 13, note: "Poisson CU + the fish" },
    { f: HOOK0 - 1, box: waist(POI_HT, true), az: -20, lens: LENS.normal, rise: 0.1, rate: 0.003, p0: BITE, punch: 0.008, blur: 10, note: "the hook: he bites" },
    { f: PAY - 1, box: bx([ht(1.4, -0.9)[0], 0.95, ht(1.4, -0.9)[2]], 3.2, 1.7, 1.6), az: -8, lens: LENS.normal, rise: 0.6, rate: 0.003, blur: 8, note: "money bags slide to the con man" },
  ],
  10: [
    { f: A(10), box: (f) => bx([trainX(f), 1.7, TRAIN_Z], 6.4, 3.3, 2.6), az: 22, lens: LENS.wide, rise: -0.3, rate: 0.002, blur: 3, note: "the train to Vienna pulls out" },
    { f: F.train - 2, box: (f) => { const w = winAt(f); return bx([w[0], w[1] + 1.4, w[2]], 1.2, 1.0, 0.4); }, az: 16, lens: LENS.portrait, rate: 0.002, blur: 12, note: "con man waves from the window" },
    { f: F.cash - 2, box: (f) => { const w = winAt(f); return bx([w[0] + 0.15, w[1] + 0.95, w[2] + 0.12], 0.8, 0.62, 0.3); }, az: 10, lens: LENS.portrait, rate: 0.003, p0: F.cash, punch: 0.008, blur: 12, note: "the suitcase of cash" },
  ],
  11: [
    { f: A(11), box: bx([POI_POL[0] - 0.45, 1.4, POI_POL[2]], 2.0, 2.8, 1.2), az: 90, lens: LENS.normal, rate: 0.003, p0: KNOCK, punch: 0.006, blur: 8, note: "Poisson at the POLICE door" },
    { f: F.without - 2, box: bx([0, 1.05, POLICE_Z + 0.5], 6.4, 2.1, 5), az: 0, lens: LENS.wide, rise: 1.2, rate: 0.0025, blur: 4, note: "all of Paris laughing at him" },
    { f: F.laughing - 2, box: headB(add(POI_POL, [0.9, 0, 0])), az: 80, lens: LENS.portrait, rate: 0.003, roll: -0.05, blur: 13, note: "Poisson CU: red, crying" },
  ],
  12: [
    { f: A(12), box: bx([NEWSBOY[0] + 0.55, 1.15, NEWSBOY[2] + 0.2], 1.9, 2.1, 1.2), az: 8, lens: LENS.normal, rate: 0.003, p0: F.extra2, punch: 0.007, blur: 7, note: "newsboy shouts EXTRA! by the kiosk" },
    { f: F.nothing - 2, box: bx([NEWSBOY[0], 1.28, NEWSBOY[2] + 0.4], 0.62, 0.55, 0.2), az: 4, lens: LENS.portrait, rise: 0, rate: 0.003, p0: F.today, punch: 0.007, blur: 13, note: "front page: NOTHING HAPPENED TODAY" },
  ],
  13: [
    { f: A(13), box: waist(CON_CAFE, true), az: -60, lens: LENS.normal, rate: 0.003, blur: 9, note: "con man reads every paper" },
    { f: F.word - 2, box: headB(CON_CAFE, 0, true), az: -66, lens: LENS.portrait, rate: 0.003, roll: 0.04, blur: 13, note: "con man CU, grin" },
    { f: F.goes - 2, box: (f) => body(walkAt(f), 1.6, 2.3), az: 4, lens: LENS.wide, rise: -0.2, rate: 0.0015, blur: 2, note: "he walks back to the tower with the FOR SALE sign" },
    { f: F.sell13 - 2, box: bx([44.02, 1.3, -470.15], 1.95, 1.45, 0.6), az: 0, lens: LENS.normal, rise: -0.75, lift: 0.1, rate: 0.004, blur: 5, note: "the same framing as frame 1: FOR SALE, hand out" },
  ],
  14: [
    { f: TOTAL + 50, box: bx([44.02, 1.3, -470.15], 1.95, 1.45, 0.6), az: 0, lens: LENS.normal, rise: -0.75, lift: 0.1, rate: 0, blur: 5, note: "cover: the handshake under SOLD" },
  ],
};

// ---------------- setups -> camera ----------------
const dirOf = (az: number): V3 => [Math.sin((az * Math.PI) / 180), 0, Math.cos((az * Math.PI) / 180)];
const boxAt = (s: Setup, f: number) => (typeof s.box === "function" ? s.box(f) : s.box);
const fitCache = new Map<Setup, { pos: V3; look: V3; c0: V3 }>();
const setupCam = (s: Setup, f: number): Cam => {
  let fc = fitCache.get(s);
  if (!fc) {
    const b0 = boxAt(s, s.f);
    const r = fitShot(b0, dirOf(s.az), s.lens, { fillW: s.fill ?? 0.6, fillH: 0.58, lift: s.lift ?? 0.18, rise: s.rise ?? 0.25 * b0.h });
    fc = { pos: r.pos, look: r.look, c0: b0.c };
    fitCache.set(s, fc);
  }
  const b = boxAt(s, f), off: V3 = [b.c[0] - fc.c0[0], b.c[1] - fc.c0[1], b.c[2] - fc.c0[2]];
  const k = pushK(f, s.f, s.rate ?? 0.0025) * (s.p0 !== undefined && s.punch ? pushK(f, s.p0, 0, s.punch, 30) : 1);
  const look = add(fc.look, off), pos0 = add(fc.pos, off);
  const pos: V3 = [look[0] + (pos0[0] - look[0]) * k, look[1] + (pos0[1] - look[1]) * k, look[2] + (pos0[2] - look[2]) * k];
  return { pos, look, fov: s.lens, roll: s.roll ?? 0 };
};
const run = (keys: Setup[], f: number) => {
  let cur = setupCam(keys[0], f);
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.dur ? mixCam(cur, setupCam(k, f), glide((f - k.f) / k.dur)) : setupCam(k, f);
  }
  return cur;
};

/** impact kicks: offset flips sign every frame, decays over 7 f */
const KICKS: [number, number][] = [[T(F.sold), 0.5], [T(F.embarrassed), 0.5], [T(F.y1925), 0.4], [T(F.official2), 0.4], [T(F.six), 0.3],
  [T(LAUGH0), 0.7], [T(F.sell3), 0.4], [T(F.believe), 0.4], [T(F.tons), 0.5], [T(DROP), 0.6], [T(F.badly), 0.5], [T(F.fishy), 0.5],
  [T(F.bribe), 0.9], [T(F.no7), 0.4], [T(F.dare), 0.5], [T(F.tip), 0.4], [T(F.annoying), 0.5], [T(F.fish), 0.6], [T(BITE), 0.8],
  [T(PAY), 0.5], [T(F.cash), 0.6], [T(KNOCK), 0.4], [T(F.laughing), 0.5], [T(F.extra1), 0.5], [T(F.extra2), 0.6], [T(F.today), 0.6],
  [T(F.word), 0.4], [T(HANG), 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(SETUPS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- framing gate: one subject per camera setup (framing_check.mjs) ----------------
export type Subject = { shot: number; a?: number; b?: number; box: Box | ((f: number) => Box); note?: string };
export const SUBJECTS: Subject[] = SHOTS.flatMap((s) => SETUPS[s.id].map((k, i, arr) => ({
  shot: s.id, a: i === 0 ? s.a : s.a + Math.ceil((Math.max(s.a, k.f + (k.dur ?? 0)) - s.a) / 3) * 3, b: i + 1 < arr.length ? Math.min(s.b, arr[i + 1].f) : s.b, box: k.box, note: k.note,
})).filter((x) => x.b > x.a));

// ---------------- lens ----------------
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const s = shotAt(f), keys = SETUPS[s.id];
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
  return { cInf: keys[i].blur ?? 8 };
};
/** which setup of shot id is live at frame f */
export const setupIdx = (id: number, f: number) => { const keys = SETUPS[id]; let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++; return i; };

/** near framing objects (Kenney props), visible a <= f < b inside their own shot */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
export const COVER_F = TOTAL + 100;
