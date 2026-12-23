// Interaction 2 and 3: the same parachute leaves his hand, fills, carries the egg down on taut cords, and settles beside it with the cords slack.
import type { V3 } from "../../shared/render/direct";
import { HERO_AT, LITTLE, RAIL_Z, TOP, at, littleAt } from "../eggdrop/story";
import { Sim, bake, type Step } from "../../shared/props/sim";
import { pattern, sew } from "../../shared/props/canopy";
import { R, VENT } from "./cut";

export const flown = pattern(R, 12, 5, [VENT, 0.21, 0.29, 0.38, 0.47, 0.56, 0.65, 0.74, 0.83, 0.92, 1]);
export const LINE_N = 7, RISER_N = 8, EGG_R = 0.13, FLOOR = 0.008, RING_UP = 0.265, HEM_UP = 0.56;
const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k;
export const PALM: V3 = [HERO_AT[0] + 0.38, HERO_AT[1] + 1.05, HERO_AT[2] + 0.06];
/** the egg: on his palm, tossed over the rail, then the production path; after the landing it rocks on its coil and comes to rest */
export const eggAt = (f: number): { p: V3; tilt: number } => {
  const offer = sm(c01((f - at(12, "opens") + 6) / 9)), t = f - LITTLE.f0; if (t < 0) return { p: [PALM[0], PALM[1] - 0.42 * (1 - offer), PALM[2]], tilt: 0 };
  const e = littleAt(f).egg, n = f - LITTLE.f1, rock = n > 0 ? 0.13 * Math.exp(-n / 13) * Math.sin(n * 0.4) + 0.045 * sm(n / 10) : 0, y0 = EGG_R * 1.3 + FLOOR, k = c01(t / 6), lift = 0.78 * sm(t / 5) * (1 - sm((t - 7) / 26)); return { p: [e[0] + rock * 0.12, Math.max(y0, e[1] - 0.177 + y0 + lift), lp(PALM[2], e[2], k)], tilt: -rock };
};
export type Rig = { s: Sim; lines: number[][]; risers: number[][]; ring: number };
/** canopy, cords, ring and risers; belt(i) = where riser i is tied to the load */
export const rig = (place: (rest: V3, c: number, j: number) => V3, ringAt: V3, belt: (i: number) => V3): Rig => {
  const s = new Sim(), p = flown, J = p.rings.length - 1; sew(s, p, place, { fuller: 1.13 }); const ring = s.node(ringAt, 2.2), lines: number[][] = [], risers: number[][] = [], hem = p.rest(0, J), L = Math.hypot(R, HEM_UP);
  const chain = (a: number, A: V3, b: number, B: V3, n: number, len: number) => { const ids = [a]; for (let i = 1; i < n - 1; i++) { const u = i / (n - 1), q = s.node([lp(A[0], B[0], u), lp(A[1], B[1], u), lp(A[2], B[2], u)], 0.35); ids.push(q); } ids.push(b); for (let i = 1; i < ids.length; i++) s.link(ids[i - 1], ids[i], len / (n - 1), { pull: true }); for (let i = 2; i < ids.length; i++) s.link(ids[i - 2], ids[i], (2 * len) / (n - 1), { k: 0.02 }); s.link(a, b, len, { pull: true }); return ids; };
  for (let g = 0; g < p.N; g++) { const c = g * p.S; lines.push(chain(p.id(c, J), place(p.rest(c, J), c, J), ring, ringAt, LINE_N, L)); }
  for (let i = 0; i < 4; i++) { const B = belt(i), e = s.node(B, 0); risers.push(chain(ring, ringAt, e, B, RISER_N, Math.hypot(0.13, RING_UP + 0.05))); } void hem; s.ready(); return { s, lines, risers, ring };
};
/** keeps the canopy over its load, the way the vent does: a slow pull back to the middle, no swing */
const steer = (s: Sim, over: V3, k: number) => { const n = flown.C * flown.rings.length, [p, v] = s.centre(n); s.nudge(n, [((over[0] - p[0]) * 26 - v[0] * 5.5) * k / 30, 0, ((over[2] - p[2]) * 26 - v[2] * 5.5) * k / 30]); };
const NOISE = (t: number, f: number) => 1 + 0.2 * Math.sin(f * 0.33 + t * 0.021) + 0.14 * Math.sin(f * 0.57 - t * 0.013 + 1);
export const DROP = { f0: at(12, "opens") - 8, f1: at(15, "crack") + 40 };
/** the balcony as something to be dragged over: the rail with its posts, and the edge of the floor. Points stay on their side of it below the
 *  handrail, and lie on top of the handrail as they cross */
const RAIL = { top: TOP + 0.773, in: RAIL_Z - 0.085, out: RAIL_Z + 0.085 };
export const overRail = (x: Float64Array | Float32Array, j: number, old: ArrayLike<number>) => { const y = x[j + 1], z = x[j + 2]; if (y > RAIL.top + 0.012 || y < TOP - 0.45 || z < RAIL.in || z > RAIL.out) return; const was = old[j + 2]; if (y > RAIL.top - 0.05 && old[j + 1] > RAIL.top - 0.02) x[j + 1] = RAIL.top + 0.012; else x[j + 2] = was < RAIL_Z ? RAIL.in : RAIL.out; };
/** belt(i, f) = the four knots on the sling, in the world, at frame f */
export const bakeDrop = (belt: (i: number, f: number) => V3) => {
  const e0 = eggAt(DROP.f0).p, hang: V3 = [0.065, 0.08, -0.08]; // the cloth hangs over his wrist, behind the egg
  const r = rig((q) => [e0[0] + hang[0] + q[0] * 0.22, e0[1] + hang[1] + q[1] * 1.5 - Math.hypot(q[0], q[2]) * 0.4, e0[2] + hang[2] + q[2] * 0.1], [e0[0] + 0.05, e0[1] + 0.17, e0[2] - 0.03], (i) => belt(i, DROP.f0)), { s } = r, top = [0, 1, 2, 6, 7, 12, 13, 18, 19, 24, 25, 30, 31, 36, 37, 42, 48, 54].map((c) => flown.id(c, 0)), off = top.map((i) => { const x = s.at(i); return [x[0] - e0[0], x[1] - e0[1], x[2] - e0[2]] as V3; });
  let toss: Float64Array | null = null; const THROW = 11;
  const frames = bake(s, DROP.f0, DROP.f1, (f, q): Step => {
    const E = eggAt(f), e = E.p; r.risers.forEach((ids, i) => q.pin(ids[ids.length - 1], belt(i, f)));
    if (f < LITTLE.f0 + 2) top.forEach((i, k) => q.pin(i, [e[0] + off[k][0], e[1] + off[k][1], e[2] + off[k][2]])); else if (f === LITTLE.f0 + 2) top.forEach((i) => q.pin(i, null));
    if (f === LITTLE.f0) { toss = Float64Array.from(q.x); for (let i = 0; i < toss.length; i++) toss[i] -= e[i % 3]; } // thrown together: the cloth and cords go up after the egg and over the rail, then the air has them
    if (toss && f >= LITTLE.f0 && f < LITTLE.f0 + THROW) { const n = eggAt(f + 1).p, k = sm((f + 1 - LITTLE.f0) / 6), hold = 1 - 0.75 * sm((f - LITTLE.f0 - 7) / 4); for (let i = 0; i < q.n; i++) { if (f < LITTLE.f0 + 2 && top.includes(i)) continue; const j = i * 3, T = [n[0] + toss[j] * lp(1, 0.7, k), n[1] + lp(toss[j + 1], toss[j + 1] * 0.45 + 0.62, k), n[2] + lp(toss[j + 2], toss[j + 2] * 0.8, k)]; for (let c = 0; c < 3; c++) q.v[j + c] += ((T[c] - q.x[j + c]) * 30 - q.v[j + c]) * hold; } }
    const down = f - LITTLE.f1; if (f > LITTLE.f0 + 6 && down < 4) steer(q, e, sm((f - LITTLE.f0 - 6) / 14)); const P = 120 * sm((f - LITTLE.f0 - 7) / 12) * (1 + 0.5 * Math.exp(-(((f - LITTLE.f0 - 20) / 6) ** 2))) * (down > -2 ? 1 - sm((down + 2) / 13) : 1), ground = down > -30;
    return { gravity: 9.8, press: P > 0.5 ? (tri, g) => P * NOISE(tri, g) : undefined, air: { v: down > 0 ? [0.55 * (1 - sm(down / 60)), -0.1, -1.25 * (1 - sm(down / 55))] : f < LITTLE.f0 ? [0.03, 0, 0] : [0, 0, 0], k: f < LITTLE.f0 ? 4 : down > 0 ? 3.2 : 4.2 },
      collide: (x, i, old) => { const j = i * 3; if (ground) { const lo = FLOOR + 0.007 + 0.0011 * (i % 9); if (x[j + 1] < lo) { x[j + 1] = lo; x[j] += (old[j] - x[j]) * 0.55; x[j + 2] += (old[j + 2] - x[j + 2]) * 0.55; } } if (f < LITTLE.f0 && x[j + 2] < HERO_AT[2] + 0.02) x[j + 2] = HERO_AT[2] + 0.02; if (f < LITTLE.f0 + 60) overRail(x, j, old);
        const dx = x[j] - e[0], dy = (x[j + 1] - e[1]) / 1.3, dz = x[j + 2] - e[2], d = Math.hypot(dx, dy, dz), m = EGG_R * 1.075; if (d < m && d > 1e-6) { const k = m / d; x[j] = e[0] + dx * k; x[j + 1] = e[1] + dy * 1.3 * k; x[j + 2] = e[2] + dz * k; } } };
  }, { sub: 14, warm: 60 }); return { ...r, frames };
};
/** the studio version: the load hangs still, air streams up into the canopy */
export const bakeHover = (E: V3, belt: (i: number) => V3, n: number) => { const r = rig((q) => [E[0] + q[0], E[1] + RING_UP + HEM_UP + 0.33 + q[1], E[2] + q[2]], [E[0], E[1] + RING_UP, E[2]], belt); r.risers.forEach((ids, i) => r.s.pin(ids[ids.length - 1], belt(i))); return { ...r, frames: bake(r.s, 0, n, (_f, s) => { steer(s, E, 1); return { gravity: 9.8, press: (tri, g) => 120 * NOISE(tri, g), air: { v: [0, 4.2, 0], k: 3.6 } }; }, { sub: 14, warm: 70 }) }; };
