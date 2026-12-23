// Interaction 1, the opening shot: he hangs the parachute over his forearm and snips a hole next to its top. The cloth is the same sewn
// canopy that flies later. The cut ring is a real cut: its two edges stay joined until the blades reach them, then the round piece drops.
import * as THREE from "three";
import type { V3 } from "../../shared/render/direct";
import { HERO_AT, at } from "../eggdrop/story";
import { Sim, bake } from "../../shared/props/sim";
import { Pattern, pattern, sew } from "../../shared/props/canopy";
import { LEN, Scissors, snip } from "../../shared/props/scissors";
import { Front } from "../../shared/props/touch";

export const VENT = 0.15, R = 0.44, RINGS = [0.018, 0.07, 0.115, VENT, VENT, 0.21, 0.29, 0.37, 0.46, 0.55, 0.64, 0.73, 0.82, 0.91, 1], CUT = 3;
export const cloth: Pattern = pattern(R, 12, 5, RINGS, CUT);
const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k, PERIOD = 15, FREE = at(1, "drop") - 6;
/** the arm that carries the cloth, relative to his feet: from the elbow to the hand */
export const BAR = { x0: -0.215, x1: -0.005, y: 1.0, z: 0.085 }, HOLE: V3 = [0.01, 0.85, 0.128];
/** how far round the hole the blades have come: the lower half right to left, back, then the upper half. Returns [half, 0..1] */
export const progress = (f: number): [0 | 1, number] => { const n = 3, bite = (g: number) => { const [, b, i] = snip(g, PERIOD); return (i + b) / n; }, back = 3 * PERIOD + 10, last = (FREE - back) / 3; if (f < 3 * PERIOD) return [0, lp(0.16, 1, c01(bite(f)))]; if (f < back) return [1, 0]; const [, b, i] = snip(((f - back) * PERIOD) / last, PERIOD); return [1, c01((i + b) / n)]; };
const angleOf = (f: number) => { const [h, p] = progress(f); return (h ? 1 : -1) * Math.PI * p; };
const until = (c: number) => { let a = (c / cloth.C) * Math.PI * 2; if (a > Math.PI) a -= Math.PI * 2; for (let f = 0; f < FREE + 1; f++) { const [h, p] = progress(f); if (a <= 0 ? h === 1 || -a / Math.PI <= p : h === 1 && a / Math.PI <= p) return f; } return FREE; };
const BIG = 1.22; // the scissors are the joke of the shot: a size up
/** the part that hangs down behind his arm. It is simulated (its weight counts) but not drawn, so nothing pokes through the front */
const below = (c: number, j: number) => HOLE[1] + R * 1.37 * RINGS[j] * Math.sin((c / cloth.C) * Math.PI * 2) - BAR.y > 0.075;
/** ... and folds that wander right behind the cut (a point far from its own place in the spread-out cloth is a fold, not the front) */
export const behind = (b: CutBake) => {
  const gone = new Set<number>(), O = HERO_AT, flat = (c: number, j: number): [number, number] => { const a = (c / cloth.C) * Math.PI * 2, d = R * 1.33 * RINGS[j]; return [O[0] + HOLE[0] + d * Math.cos(a), O[1] + HOLE[1] + d * Math.sin(a)]; }, D = R * 1.37 * VENT;
  for (let f = 0; f < b.frames; f += 6) { const x = b.cloth(f); for (let j = CUT + 3; j < RINGS.length; j++) for (let c = 0; c < cloth.C; c++) { const i = cloth.id(c, j) * 3, [fx, fy] = flat(c, j), dx = x[i] - O[0] - HOLE[0], dy = x[i + 1] - O[1] - HOLE[1]; if (Math.hypot(dx, dy > 0 ? dy : Math.max(0, -dy - 0.07)) < D * 1.35 && Math.hypot(x[i] - fx, x[i + 1] - fy) > 0.075) for (const [dc, dj] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) gone.add(cloth.id(c + dc, Math.max(CUT + 2, j + dj))); } }
  const from = Array.from({ length: cloth.C }, () => 99); for (let n = 0; n < cloth.N; n++) { const cs = Array.from({ length: cloth.S }, (_, s) => n * cloth.S + s), first = Math.min(...cs.flatMap((c) => RINGS.map((_, j) => (gone.has(cloth.id(c, j)) ? j : 99)))); for (const c of cs) from[c] = first; } // a panel that wanders to the front is left out from there to its hem, so no torn edge shows
  return (c: number, j: number) => below(c, j) || j >= from[((c % cloth.C) + cloth.C) % cloth.C];
};
export type CutBake = { cloth: (f: number) => Float32Array; frames: number };
export const bakeCut = (frames = 128): CutBake => {
  const s = new Sim(), O = HERO_AT, p = cloth, far = (v: number) => R * 1.37 * v, held: number[] = [], back: boolean[] = [];
  sew(s, p, (_, c, j) => { const a = (c / p.C) * Math.PI * 2, q = far(p.rings[j]), x = HOLE[0] + q * Math.cos(a), y = HOLE[1] + q * Math.sin(a), over = y - BAR.y; back.push(over > 0.03); const w: V3 = over > 0 ? [O[0] + x * 0.8, O[1] + BAR.y - over, O[2] + 0.045] : [O[0] + x * 0.8, O[1] + y, O[2] + HOLE[2]]; if (Math.abs(over) < 0.026 && x > BAR.x0 - 0.02 && x < BAR.x1 + 0.03 && j > CUT) held.push(p.id(c, j)); return w; }, { until, fuller: 1.06 });
  s.ready(); held.forEach((i) => { const q = s.at(i); s.pin(i, [q[0], O[1] + BAR.y + 0.014 + 0.012 * Math.sin(q[0] * 90), O[2] + BAR.z]); });
  const zb = O[2] + 0.022, front = new Front(O[0] - 0.45, O[1] + 0.2, 113, 125), inner = (CUT + 1) * p.C, cutBy = Array.from({ length: p.C }, (_, c) => until(c)), hid = (c: number, j: number) => back[p.id(c, j)] || below(c, j);
  return { frames, cloth: bake(s, 0, frames, (f, q) => {
    front.clear(); if (f > 0) front.add(q.x, p, CUT + 1, 11, hid).widen(); // what the piece being cut out has to stay in front of
    if (f >= FREE - 3) for (let i = 0; i < inner; i++) q.v[i * 3 + 2] += f < FREE + 8 ? 0.09 : 0; // cut free: it comes forward off the cloth and falls
    const edge = Math.round((angleOf(Math.max(0, f)) / (Math.PI * 2)) * p.C), [, b] = snip(Math.max(0, f), PERIOD), dir = f < 3 * PERIOD + 5 ? -1 : 1;
    if (f >= 0 && f < FREE) for (let k = 1; k < 6; k++) for (const j of [CUT, CUT + 1, CUT + 2]) { const i = p.id(edge + dir * k, j) * 3, w = (1 - k / 6) * Math.sin(Math.PI * b); q.v[i] += 0.32 * w; q.v[i + 2] += 0.1 * w; } // the closing blades drag the cloth toward the hand
    for (let c = 0; c < p.C; c++) for (let j = 0; j < 7; j++) { if (j <= CUT && f >= until(c) - 1) continue; const a = (c / p.C) * Math.PI * 2, d = far(p.rings[j]) * 0.97, i = p.id(c, j) * 3, k = (j < 6 ? 0.3 : 0.16) * (Math.sin(a) > 0.75 ? 0.4 : 1); q.v[i] += (O[0] + HOLE[0] + d * Math.cos(a) - q.x[i]) * 30 * k; q.v[i + 1] += (O[1] + HOLE[1] + d * Math.sin(a) - q.x[i + 1]) * 30 * k; q.v[i + 2] += (O[2] + HOLE[2] - 0.35 * d * d - q.x[i + 2]) * 30 * k; } // he keeps the part he is cutting stretched between hand and forearm
    return { gravity: 6.5, air: { v: [0.12 * Math.sin(f * 0.05), 0, 0.02], k: f < 0 ? 5 : 2.4 }, collide: (x, i) => { if (i < inner && f > 0 && (i < CUT * p.C || f >= cutBy[i % p.C])) { const z = front.at(x[i * 3], x[i * 3 + 1]) + 0.007; if (x[i * 3 + 2] < z) x[i * 3 + 2] = z; return; } const y = x[i * 3 + 1] - O[1], dx = Math.abs(x[i * 3] - O[0]); if (dx < 0.24 && y > 0.5 && x[i * 3 + 2] < zb) x[i * 3 + 2] = zb; if (back[i]) { if (x[i * 3 + 2] > O[2] + 0.06 && y < BAR.y) x[i * 3 + 2] = O[2] + 0.06; } else if (dx < 0.26 && y < BAR.y && y > 0.4 && x[i * 3 + 2] < O[2] + 0.085) x[i * 3 + 2] = O[2] + 0.085; const by = y - BAR.y, bz = x[i * 3 + 2] - (O[2] + BAR.z - 0.012), rr = Math.hypot(by, bz), on = x[i * 3] - O[0]; if (on > BAR.x0 && on < BAR.x1 && rr < 0.026) { x[i * 3 + 1] = O[1] + BAR.y + (by / (rr || 1)) * 0.026; x[i * 3 + 2] = O[2] + BAR.z - 0.012 + (bz / (rr || 1)) * 0.026; } } };
  }, { sub: 12, warm: 75 }) };
};
/** his right shoulder, relative to his feet (the hand card shows it a little closer to the lens) */
export const SHOULDER: V3 = [0.125, 1.058, 0.1], REACH = [0.27, 0.4];
export type Pose = { p: V3; th: number; a: number; dive: number };
/** where the scissors are on every frame. The edges always meet at the cut; the handles swing up as far as his arm needs; and the whole tool lies
 *  on the cloth, its rear blade going under it exactly where the edges meet */
export const poseBake = (sc: Scissors, b: CutBake, hide: (c: number, j: number) => boolean, n = 122): Pose[] => {
  const O = HERO_AT, mean = (g: number): V3 => { const a = angleOf(g), c = (a / (Math.PI * 2)) * cloth.C, x = b.cloth(Math.min(g, FREE - 1)), o: V3 = [0, 0, 0]; let w = 0; for (let k = -2; k <= 2; k++) { const i = cloth.id(Math.round(c) + k, CUT + 1) * 3, q = 1 - Math.abs(Math.round(c) + k - c) / 3.2; o[0] += x[i] * q; o[1] += x[i + 1] * q; o[2] += x[i + 2] * q; w += q; } return [o[0] / w, o[1] / w, o[2] / w]; };
  const back = 3 * PERIOD + 10, last = (FREE - back) / 3, turn = (g: number) => { const [h, p] = progress(g); return (h ? -1 : 1) * lp(0.4, -0.28, p); }, at = (v: number[], f: number) => v[Math.max(0, Math.min(n - 1, f))], blur = (v: number[], r: number) => v.map((_, f) => { let s = 0; for (let d = -r; d <= r; d++) s += at(v, f + d); return s / (2 * r + 1); });
  const raw = Array.from({ length: n }, (_, f) => { const g = f < 3 * PERIOD ? f : f < back ? 3 * PERIOD : ((f - back) * PERIOD) / last, a = f >= FREE ? 0.045 : Math.max(0.045, snip(g, PERIOD)[0]), out = f >= FREE ? sm((f - FREE) / 14) : f >= 3 * PERIOD && f < back ? Math.sin(Math.PI * ((f - 3 * PERIOD) / 10)) * 0.3 : 0, C: V3 = [0, 0, 0]; for (const [d, w] of [[-2, 1], [-1, 2], [0, 3], [1, 2], [2, 1]]) { const q = mean(Math.max(0, f + d)); for (let k = 0; k < 3; k++) C[k] += (q[k] * w) / 9; } let th = 0; for (let d = -4; d <= 4; d++) th += turn(Math.max(0, f + d)) / 9; return { a, out, C, th }; });
  const place = (f: number, th: number, z: number) => { const r = raw[f]; sc.set(r.a); const cut = sc.cutAt(), dive = f >= FREE ? 1 : lp(cut + 0.004, LEN.blade + 0.01, sm(r.out * 5)), dir = new THREE.Vector3(-Math.cos(th), -Math.sin(th), 0), up = new THREE.Vector3(-Math.sin(th), Math.cos(th), 0), tilt = 0.16, y = up.multiplyScalar(Math.cos(tilt)).addScaledVector(new THREE.Vector3(0, 0, 1), Math.sin(tilt)), m = new THREE.Matrix4().makeBasis(dir, y, new THREE.Vector3().crossVectors(dir, y)); sc.dive(dive); sc.g.quaternion.setFromRotationMatrix(m); sc.g.scale.setScalar(BIG); sc.g.position.set(r.C[0], r.C[1], z).addScaledVector(dir, (-cut - 0.1 * r.out) * BIG); sc.g.updateMatrixWorld(true); return dive; };
  const grip = () => sc.loop(0).add(sc.loop(1)).multiplyScalar(0.5).applyMatrix4(sc.g.matrixWorld), S = [O[0] + SHOULDER[0], O[1] + SHOULDER[1]];
  const ths = blur(raw.map((r, f) => { let th = r.th; for (let k = 0; k < 60; k++) { place(f, th, r.C[2]); const g = grip(); const d = Math.hypot(g.x - S[0], g.y - S[1]); if (d > REACH[1]) th += 0.02; else if (d < REACH[0] && th > -0.42) th -= 0.02; else break; } return th; }), 4); // turns the handles up until the grip is within his arm, or down when it is so close that the elbow would fold
  const front = new Front(O[0] - 0.45, O[1] + 0.2, 188, 188, 0.006), pts: THREE.Vector3[] = [], lift = raw.map((r, f) => { const x = b.cloth(f); front.clear().add(x, cloth, 0, RINGS.length - 1, hide).widen(); place(f, ths[f], 0); let z = r.C[2] - 0.05; for (const q of sc.points(pts)) z = Math.max(z, front.at(q.x, q.y) + 0.003 - q.z); return z; }), zs = blur(lift.map((_, f) => Math.max(...[-3, -2, -1, 0, 1, 2, 3].map((d) => at(lift, f + d)))), 3);
  return raw.map((r, f) => { const dive = place(f, ths[f], zs[f]), p = sc.g.position; return { p: [p.x, p.y, p.z], th: ths[f], a: r.a, dive }; });
};
export const poseScissors = (sc: Scissors, q: Pose) => {
  const dir = new THREE.Vector3(-Math.cos(q.th), -Math.sin(q.th), 0), y = new THREE.Vector3(-Math.sin(q.th), Math.cos(q.th), 0).multiplyScalar(Math.cos(0.16)).addScaledVector(new THREE.Vector3(0, 0, 1), Math.sin(0.16)); sc.set(q.a); sc.dive(q.dive); sc.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir, y, new THREE.Vector3().crossVectors(dir, y))); sc.g.scale.setScalar(BIG); sc.g.position.set(...q.p); sc.g.updateMatrixWorld(true);
  return sc.loop(0).add(sc.loop(1)).multiplyScalar(0.5).applyMatrix4(sc.g.matrixWorld);
};
/** the cloth as it is drawn: the two edges of the ring are one line until the blades have passed */
export const shut = (x: Float32Array, f: number): Float32Array => { const y = Float32Array.from(x); for (let c = 0; c < cloth.C; c++) if (!isCut(c, f)) { const a = cloth.id(c, CUT) * 3, b = cloth.id(c, CUT + 1) * 3; for (let k = 0; k < 3; k++) y[a + k] = y[b + k]; } return y; };
/** how much of the ring is cut by frame f, per column */
export const isCut = (c: number, f: number) => f >= until(((c % cloth.C) + cloth.C) % cloth.C);
