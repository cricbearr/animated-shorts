// ACTING BENCH: one locomotion system for walking, brisk walking, running and the transitions between them
// (procedural, deterministic). The feet are planned in the DISTANCE domain along the body's path, so a planted foot can
// never slide, however the path speeds up or slows down; the step length, the share of the cycle a foot is on the ground
// (duty), the swing height, the hip, the lean and the arms all follow the speed at that point, so a walk turns into a run
// (and back) without switching systems. Starts and stops come out of the plan: a short first step, the last step lands
// where the body stops and the other foot closes up beside it.
import { V3 } from "../acting";
import { WALK_STEP, UNITS_PER_M } from "./toon";
import type { WalkProfile } from "./acting2";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type FootState = { s: number; h: number; stance: boolean; pitch: number; tau: number };
export type GaitFrame = {
  /** body distance along the path (m), speed (m/s), acceleration (m/s2), 0 = walking .. 1 = running */
  s: number; v: number; acc: number; runK: number;
  /** feet: A = near (side view), B = far; s along the path (m), h above the floor (m) */
  A: FootState; B: FootState;
  /** side-view drawing values: hip drop (design units), lean (deg), arms [shoulder, elbow] (deg) */
  hipDrop: number; lean: number; armNear: [number, number]; armFar: [number, number];
  moving: boolean;
};

type Land = { p: number; land: number; lift: number; L: number; runK: number };
const runOf = (v: number) => sm((v - 1.85) / 0.75);
/** step length (m) at a speed: a walker lengthens his step with speed, a runner much more */
const stepOf = (v: number, stride: number) => stride * lerp(clamp(0.3 + 0.2 * v, 0.32, 0.72), 0.45 + 0.24 * v, runOf(v));
/** share of the stride the foot stays down for: 0.6 walking (double support) .. 0.34 running (a flight phase) */
const dutyOf = (v: number) => lerp(0.6, 0.34, runOf(v));

const cache = new Map<string, (f: number) => GaitFrame>();
/** the path of a planned move by distance: point and direction at s (m), for putting the planned feet on the floor */
export type PathTable = { at: (s: number) => V3; dir: (s: number) => [number, number]; D: number };
const paths = new Map<string, PathTable>();
export const pathOf = (key: string) => paths.get(key)!;
/** every planned foothold of a move: which foot, where along the path (m) and the body distance at which it lands */
export type Landing = { foot: "A" | "B"; s: number; landS: number };
const landings = new Map<string, Landing[]>();
export const landingsOf = (key: string) => landings.get(key) ?? [];
/** plan a move: posAt(f) is the body's base point per frame (the same function that places the card), [f0, f1] the move */
export const planGait = (key: string, posAt: (f: number) => V3, f0: number, f1: number, prof?: Partial<WalkProfile>, legM = 0.67) => {
  const hit = cache.get(key); if (hit) return hit;
  const stride = prof?.stride ?? 1, SUB = 4, n = (f1 - f0) * SUB;
  // distance and speed along the path, sampled 4x per frame
  const S: number[] = [0], P: V3[] = [posAt(f0)];
  for (let i = 1; i <= n; i++) { const q = posAt(f0 + i / SUB), r = P[i - 1]; P.push(q); S.push(S[i - 1] + Math.hypot(q[0] - r[0], q[2] - r[2])); }
  const D = S[n], vAt = (f: number) => { const i = clamp(Math.round((f - f0) * SUB), 1, n - 1); return ((S[i + 1] - S[i - 1]) / 2) * SUB * 30; };
  const fAtS = (s: number) => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < s) lo = m; else hi = m; } return f0 + hi / SUB; };
  const vAtS = (s: number) => vAt(fAtS(s));
  {
    const idx = (s: number) => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < s) lo = m; else hi = m; } return [lo, hi] as const; };
    const at = (s: number): V3 => { const [a, b] = idx(Math.min(Math.max(s, 0), D)), k = (s - S[a]) / Math.max(1e-9, S[b] - S[a]), c = Math.min(1, Math.max(0, k)); return [P[a][0] + (P[b][0] - P[a][0]) * c, 0, P[a][2] + (P[b][2] - P[a][2]) * c]; };
    const dir = (s: number): [number, number] => { const q = at(Math.max(0, s - 0.05)), r = at(Math.min(D, s + 0.05)), l = Math.hypot(r[0] - q[0], r[2] - q[2]) || 1; return l < 1e-6 ? [1, 0] : [(r[0] - q[0]) / l, (r[2] - q[2]) / l]; };
    paths.set(key, { at, dir, D });
  }
  // landings in the distance domain, alternating A, B, A...; the last lands at D, the other foot closes up to D
  const lands: Land[] = [];
  let p = 0;
  while (D > 0.02) {
    const v = vAtS(Math.min(D, p + 0.5 * stepOf(vAtS(p + 0.2), stride))), L = Math.max(stride < 0.45 ? 0.12 : 0.25, stepOf(v, stride)); /* under 0.45: a shuffle (2026-12-28, the penguin walk) */
    if (p + L >= D - 0.25 * L) { lands.push({ p: D, land: 0, lift: 0, L: D - p, runK: runOf(v) }); break; }
    p += L; lands.push({ p, land: 0, lift: 0, L, runK: runOf(v) });
  }
  for (const l of lands) { const d = lerp(0.6, 0.34, l.runK); l.land = l.p - d * l.L; l.lift = l.p + d * l.L; }
  if (lands.length) { const last = lands[lands.length - 1]; last.lift = 1e9; lands.push({ p: D, land: D, lift: 1e9, L: 0, runK: 0 }); }
  const first = lands[0]?.L ?? 0.3;
  const seqA: Land[] = [{ p: 0, land: -1e9, lift: 0, L: 0, runK: 0 }], seqB: Land[] = [{ p: 0, land: -1e9, lift: dutyOf(0.6) * first, L: 0, runK: 0 }];
  lands.forEach((l, i) => (i % 2 === 0 ? seqA : seqB).push(l));
  landings.set(key, [...seqA.slice(1).map((l) => ({ foot: "A" as const, s: l.p, landS: l.land })), ...seqB.slice(1).map((l) => ({ foot: "B" as const, s: l.p, landS: l.land }))]);
  const foot = (seq: Land[], s: number): FootState => {
    for (let j = 0; j < seq.length; j++) {
      const a = seq[j], b = seq[j + 1];
      if (s < a.lift || !b) return { s: a.p, h: 0, stance: true, pitch: 0, tau: 0 };
      if (s < b.land) { // swinging from a to b: leaves and lands at zero speed (cycloid), toe down early, toe up late
        const tau = clamp((s - a.lift) / Math.max(1e-6, b.land - a.lift)), len = b.p - a.p, rk = b.runK;
        const H = lerp(0.085, 0.2, rk) * clamp(len / 0.6, 0.35, 1.3);
        return { s: a.p + len * (tau - Math.sin(2 * Math.PI * tau) / (2 * Math.PI)), h: H * Math.sin(Math.PI * (rk > 0.5 ? tau ** 0.75 : tau)), stance: false,
          pitch: lerp(30, 50, rk) * Math.sin(Math.PI * tau) * (1 - 1.7 * tau), tau };
      }
    }
    const z = seq[seq.length - 1]; return { s: z.p, h: 0, stance: true, pitch: 0, tau: 0 };
  };
  const U = UNITS_PER_M, legU = legM * U;
  const raw = (f: number) => {
    const i = clamp(Math.round((f - f0) * SUB), 0, n), s = S[i], v = f <= f0 || f >= f1 ? 0 : vAt(f), runK = runOf(v);
    const A = foot(seqA, s), B = foot(seqB, s);
    // the hip: walking, it vaults over the standing leg (lowest with the feet apart); running, it sinks on the standing
    // leg (knee bends) and rises in the flight
    const st = [A, B].filter((x) => x.stance).map((x) => Math.abs(x.s - s) * U);
    const walkDrop = st.length ? legU - Math.sqrt(Math.max(1, legU * legU - Math.min(...st) ** 2)) : 0;
    const flight = !A.stance && !B.stance, onLeg = A.stance ? A : B;
    const runDrop = flight ? -0.035 * U * Math.sin(Math.PI * clamp(Math.max(A.tau, B.tau))) : 0.05 * U * Math.cos(Math.PI * clamp((onLeg.s - s) / 0.5, -0.5, 0.5));
    return { s, v, runK, A, B, hipDrop: lerp(walkDrop * (v > 0.05 || st.length < 2 ? 1 : 0), runDrop, runK) };
  };
  const at = (f: number): GaitFrame => {
    const r = raw(f), acc = (raw(f + 2).v - raw(f - 2).v) * 7.5;
    // arms swing against the legs, a frame or two behind them (follow-through); a runner bends the elbows and pumps
    const lagged = raw(f - 2), L = Math.max(0.3, stepOf(lagged.v, stride));
    const fwd = clamp((lagged.A.s - lagged.s) / (0.5 * L), -1.2, 1.2) * sm(lagged.v / 0.5);
    const amp = lerp(26, 50, r.runK) * (prof?.arm ?? 1), bend = lerp(14, 84, r.runK);
    const lean = lerp(2, 13, r.runK) * sm(r.v / 0.6) + clamp(acc, -4, 4) * 2.2 + (prof?.lean ?? 0) * sm(r.v / 0.3);
    return { ...r, acc, lean, armNear: [-amp * fwd, bend + 10 * Math.max(0, -fwd)], armFar: [amp * fwd, bend + 10 * Math.max(0, fwd)], moving: r.v > 0.03 };
  };
  cache.set(key, at);
  return at;
};

/** side-view legs from a gait frame: ankles as design points around the hip (x along the way he faces) */
export const sideLegs = (g: GaitFrame, fs = 1): { near: [number, number, number]; far: [number, number, number] } => {
  const U = UNITS_PER_M, ankY = 965;
  const leg = (x: FootState): [number, number, number] => [300 + (x.s - g.s) * U * fs, ankY - x.h * U, x.pitch];
  return { near: leg(g.A), far: leg(g.B) };
};
export { WALK_STEP };
