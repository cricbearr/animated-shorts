// The light of treatment C as numbers: one set per kind of light, for the room (world.ts) and the hill (outact.ts), and the small helpers both use.
import * as THREE from "three";
import type { CardLight } from "../../shared/actor/cardlit";
import type { Expr } from "../../shared/actor/rig/toon";
import { changeBlink } from "../../shared/actor/acting";
import type { V3 } from "../../shared/render/direct";
import type { GradeParams } from "../../shared/render/grade";
export const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k, mix = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)], unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
export const face = (f: number, steps: [number, Expr][]) => { let e = steps[0][1]; for (const [x, v] of steps) if (f >= x) e = v; return { expr: e, blink: changeBlink(f, steps.slice(1).map(([x]) => x)) }; };
export const CL = (amb: V3, sun: V3, ground: V3): CardLight => ({ amb, sun, ground });
/** refl: how strongly the room's own reflected light comes back; far: what is left of it away from the light (x, y, z = colour); pool: how far the light lives; haze: air (colour, strength); edge: one thin light from behind
 *  (place, colour, strength); fig: the light on the cast; card, floor: its ambient part; grade: the final curve */
export type LightC = { env: number; key: number; refl: number; far: V3; pool: number; haze: [V3, number]; edge: [V3, V3, number]; card: CardLight; floor: number; fig: { col: V3; turn: number; shade: V3; back: V3; sat: number }; grade: GradeParams };
export const lin = (h: string): V3 => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, G = (o: Partial<GradeParams>): GradeParams => ({ ky: [0.02, 0.126, 0.342, 0.668, 0.892, 0.968, 1], sat: [0.72, 1, 1], tintS: [0.012, -0.006], tintM: [0, 0], tintH: [-0.01, 0.006], vig: [0.14, 0.46], ...o });
export const blend = <T,>(a: T, b: T, k: number): T => (typeof a === "number" ? lp(a, b as number, k) : Array.isArray(a) ? a.map((v, i) => blend(v, (b as unknown[])[i], k)) : Object.fromEntries(Object.entries(a as object).map(([n, v]) => [n, blend(v, (b as Record<string, unknown>)[n], k)]))) as T;
