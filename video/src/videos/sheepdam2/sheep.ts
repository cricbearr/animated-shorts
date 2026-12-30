// The sheep: one drawing function for every angle. The animal is thought of as a small solid (a woolly body, a head on a neck, four legs, a tail) whose parts are turned by
// `yaw` and laid down back to front, with the people's pen, outline, soft shadow and rim light. So a flock can come at the lens, cross the frame or walk away without a second drawing.
// Our own design: cream wool with a sprig of curls between the ears, a warm brown face, a coloured farmer's mark on the back.
import type { Pen } from "../../shared/actor/rig/toon";
import { INK, mix, shade } from "../../shared/actor/rig/toon";
import { rimLine } from "../../shared/actor/rig/rim";
import { hash } from "../../shared/props/hash";
import type { P2 } from "./land";

export type Look = "calm" | "happy" | "bliss" | "wide" | "sly" | "puff" | "shut";
export type SheepOpts = {
  /** degrees as poseOf takes them: 0 = toward the lens, + = toward screen-right, 180 = away */ yaw: number;
  /** phase of the walk in radians and how much of it (0 = stands) */ ph?: number; amp?: number;
  /** 1 = a run: longer legs, a hop */ run?: number;
  look?: Look; /** pupils: -1 left .. 1 right */ gaze?: number; blink?: number; /** head: + down (grazing), - up; turned further than the body, degrees */ nod?: number; turn?: number;
  mouth?: "shut" | "baa" | "chew"; light?: number; seed?: number; wool?: string; face?: string; mark?: string;
  /** sits on its hindquarters, front legs on something */ sit?: boolean; /** legs left out (in a tub, behind a desk) */ legless?: boolean; breath?: number;
  /** each hoof pushed down by this many units (0..1 of its lift), for the cut earth */ step?: [number, number, number, number];
  over?: (g: Pen, h: { x: number; y: number; r: number; side: number; bx: number; by: number }) => void;
};
const U = 462.5, D = Math.PI / 180;
export const WOOLS = ["#f6e8c8", "#f3e2bd", "#fbf0d8", "#ead5ae", "#d9bd94"], FACES = ["#a8693f", "#b97a4b", "#8e5534", "#c48a5a"], MARKS = ["#e2483d", "#3f78cf", "#f2a92b", "#e2483d"];
/** a closed outline of round curls */
const curls = (cx: number, cy: number, rx: number, ry: number, n: number, k: number, ph: number, sq = 1): P2[] => { const o: P2[] = [], m = n * 7; for (let i = 0; i < m; i++) { const a = (i / m) * 2 * Math.PI, b = Math.abs(Math.sin((a * n) / 2 + ph)), r = 1 - k + 1.55 * k * b ** 0.62, c = Math.cos(a), s = Math.sin(a), e = Math.abs(c) ** sq * Math.sign(c); o.push([cx + rx * r * e, cy + ry * r * s]); } return o; };

export const drawSheep = (g: Pen, o: SheepOpts) => {
  const s0 = o.seed ?? 1, yaw = o.yaw * D, sy = Math.sin(yaw), cy = Math.cos(yaw), L = o.light ?? (-130 * Math.PI) / 180, amp = o.amp ?? 0, run = o.run ?? 0, ph = o.ph ?? 0;
  const wool = o.wool ?? WOOLS[s0 % 5], face = o.face ?? FACES[(s0 * 3) % 4], mark = o.mark ?? MARKS[(s0 * 7) % 4], WS = mix(shade(wool, 0.72), "#8a78a8", 0.12);
  /** a point of the animal: f forward, y up, l to its left (metres) -> the drawing; and how near it is */
  const X = (f: number, l: number) => 300 + (f * sy + l * cy) * U, Y = (y: number) => 975 - y * U, Z = (f: number, l: number) => f * cy - l * sy;
  const hop = run * amp * 0.09 * Math.abs(Math.sin(ph)), bob = amp * 0.02 * Math.cos(2 * ph) + hop + 0.006 * (o.breath ?? 0), sit = o.sit ? 1 : 0, by = 0.6 + bob - 0.08 * sit, tip = amp * (run ? 0.07 * Math.cos(ph) : 0.015 * Math.sin(ph));
  // legs, back to front
  if (!o.legless) { const legs = [[0.23, 0.12, 0], [0.23, -0.12, Math.PI], [-0.23, 0.12, run ? 0.6 + Math.PI : Math.PI], [-0.23, -0.12, run ? 0.6 : 0]] as const; [...legs].map((q, i) => ({ q, i, z: Z(q[0], q[1]) })).sort((a, b) => a.z - b.z).forEach(({ q: [f, l, p], i, z }) => {
    const a = ph + p, sw = amp * (0.1 + 0.08 * run) * Math.sin(a), lift = amp * (0.07 + 0.05 * run) * Math.max(0, Math.cos(a)) + hop, st = o.step ? o.step[i] : 0, hx = X(f, l), hy = Y(by - 0.12), kx = X(f + 0.45 * sw + 0.02, l), ky = Y(0.24 + 0.6 * lift + 0.09 * st), fx = X(f + sw, l), fy = Y(0.03 + lift + 0.17 * st), w = 25; void z;
    g.stroke([[hx, hy], [kx, ky], [fx, fy]], w, INK); g.poly([[fx - 17 + 5 * sy, fy - 13], [fx + 17 + 5 * sy, fy - 13], [fx + 20 + 9 * sy, fy + 13], [fx - 20 + 9 * sy, fy + 13]], INK, 4); g.stroke([[fx + 7 * sy, fy - 2], [fx + 8 * sy, fy + 11]], 4, "#6a5570"); }); }
  const hy0 = by + 0.17 - 0.5 * Math.max(0, o.nod ?? 0) + 0.12 * Math.max(0, -(o.nod ?? 0)) + 0.4 * tip, hf = 0.44 - 0.04 * Math.max(0, -(o.nod ?? 0)) + 0.05 * Math.max(0, o.nod ?? 0), hyaw = (o.yaw + (o.turn ?? 0)) * D, hs = Math.sin(hyaw), hc = Math.cos(hyaw);
  const body = () => {
    const rx = Math.hypot(0.4 * sy, 0.285 * cy) * U, ry = (0.265 + 0.004 * (o.breath ?? 0)) * U, cx = X(0, 0), c = Y(by), q = curls(cx, c, rx, ry, rx > 150 ? 13 : 11, 0.085, s0 * 0.7, 0.9), T = -tip * Math.sign(sy || 1);
    g.rot = [T, cx, c]; g.gradFill(q, wool, WS, L, 0.42);
    // the farmer's mark on the back, cut to the wool
    if (cy > -0.95 || true) g.clip(q, () => { const mx = X(-0.13, 0), my = Y(by + 0.19); g.poly(curls(mx, my, (0.07 + 0.05 * Math.abs(sy)) * U, 0.075 * U, 7, 0.1, 1), mark, 0); });
    g.clip(q, () => { for (let i = 0; i < 9; i++) { const a = hash(i, s0 + 3) * 6.28, r = 0.25 + 0.6 * hash(i, s0 + 4), x = cx + Math.cos(a) * rx * r, y = c + Math.sin(a) * ry * r, w = 13 + 8 * hash(i, s0 + 5); g.arc(x, y, w, w * 0.8, 200, 380, 5, shade(wool, 0.8)); } });
    rimLine(g as never, q, wool, L, { u: 2.1, k: 1 } as never); g.poly(q, null, 12); g.rot = null;
  };
  const tail = () => { const x = X(-0.42, 0), y = Y(by + 0.05 + 0.4 * -tip); g.poly(curls(x, y + 10, 21, 32, 6, 0.1, 0.4), wool, 10); };
  const head = () => {
    const x = X(hf, 0), y = Y(hy0), r = 62, nx = 30 * hs, back = hc < -0.35, ear = (l: number) => { const ex = x + l * 0.115 * U * hc - 22 * hs, ey = y - 16, dr = o.look === "wide" ? -14 : 12 + 5 * Math.sin(ph * 2 + l), q: P2[] = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * 2 * Math.PI, u = 30 + 27 * Math.cos(a), v = 13.5 * Math.sin(a), t = Math.atan2(dr, 34), dx = l * (hc >= 0 ? 1 : -1) * (Math.abs(hc) < 0.3 ? (hs > 0 ? -1 : 1) * l : 1); q.push([ex + dx * (u * Math.cos(t)) - dx * v * Math.sin(t), ey + u * Math.sin(t) + v * Math.cos(t)]); } g.poly(q, shade(face, 0.86), 10); };
    const earZ = (l: number) => -l * hs; [-1, 1].filter((l) => earZ(l) < -0.2).forEach(ear);
    // skull and muzzle as one shape
    const q: P2[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), down = Math.max(0, s), w = 0.72 * r * (1 - 0.16 * down * down), h = s > 0 ? 1.22 * r : 0.86 * r; q.push([x + w * c + nx * (0.35 + 1.35 * down ** 1.3), y + h * s]); }
    g.gradFill(q, face, shade(face, 0.68), L, 0.4); rimLine(g as never, q, face, L, { u: 1.7, k: 0.9 } as never);
    const mx = x + nx * 1.62, my = y + 0.86 * r; g.clip(q, () => g.ell(mx, my + 8, 40, 30, mix(face, "#ffe2c2", 0.42), 0)); g.poly(q, null, 11);
    if (!back) {
      const k = Math.max(0, hc) * 0.8 + 0.2, E: Look = o.look ?? "calm", bl = o.blink ?? 0;
      [-1, 1].forEach((l) => { const d = -l * hs; if (d < -0.55) return; const ex = x + l * 27 * Math.max(0.3, hc) + 21 * hs, ey = y - 14, rx = 17.5 * (0.55 + 0.45 * k), ry = E === "wide" ? 23 : 19.5;
        if (E === "bliss" || E === "shut" || bl > 0.6) { g.arc(ex, ey + 2, rx, 9, E === "bliss" ? 190 : 10, E === "bliss" ? 350 : 170, 7.5); return; }
        if (E === "happy") { g.arc(ex, ey + 6, rx, 14, 195, 345, 8); return; }
        g.ell(ex, ey, rx, ry, "#fffdf6", 7); const gx = (o.gaze ?? 0.5 * hs) * rx * 0.42; g.ell(ex + gx, ey + 2, E === "wide" ? 5.5 : 7.5, E === "wide" ? 6.5 : 9, INK, 0); g.dot(ex + gx - 2.4, ey - 1.6, 2.4, "#ffffff");
        if (E === "sly") { g.clip(Array.from({ length: 20 }, (_, i) => [ex + (rx + 2) * Math.cos(i / 3.183), ey + (ry + 2) * Math.sin(i / 3.183)] as P2), () => g.poly([[ex - 30, ey - 30], [ex + 30, ey - 30], [ex + 30, ey - 3], [ex - 30, ey - 3]], face, 0)); g.stroke([[ex - rx, ey - 3], [ex + rx, ey - 3]], 6); } });
      for (const l of [-1, 1]) g.ell(mx + l * 9 * Math.max(0.35, hc), my - 4, 3.6, 3, INK, 0);
      if (E === "puff") { for (const l of [-1, 1]) { const c: P2 = [mx + l * 30, my + 6]; g.ell(c[0], c[1], 21, 20, mix(face, "#ff8f7a", 0.45), 8); } g.stroke([[mx - 6, my + 13], [mx + 6, my + 13]], 6); }
      else if (o.mouth === "baa") { g.ell(mx + 2 * hs, my + 18, 14, 13, "#6d2338", 7); g.clip(Array.from({ length: 20 }, (_, i) => [mx + 2 * hs + 13 * Math.cos(i / 3.183), my + 18 + 12 * Math.sin(i / 3.183)] as P2), () => g.ell(mx, my + 29, 11, 8, "#f08a8a", 0)); }
      else { const c = o.mouth === "chew" ? 5 * Math.sin(ph * 3 + s0) : 0; g.arc(mx - 6 + c, my + 10, 8, 8, 15, 165, 5.5); g.arc(mx + 8 + c, my + 10, 8, 8, 15, 165, 5.5); }
    }
    [-1, 1].filter((l) => earZ(l) >= -0.2).forEach(ear);
    const tq = curls(x - 7 * hs, y - 55, 41, 27, 7, 0.12, s0); g.gradFill(tq, wool, WS, L, 0.45); rimLine(g as never, tq, wool, L, { u: 1.7, k: 0.9 } as never); g.poly(tq, null, 10);
    o.over?.(g, { x, y, r, side: Math.sign(hs) || 1, bx: X(0, 0), by: Y(by) });
  };
  if (cy >= 0) { tail(); body(); head(); } else { head(); body(); tail(); }
};
/** the bell-wether: the same animal in every place, so the viewer knows it again: a red scarf and a brass bell */
export const BOSS = { seed: 2, wool: "#fbf0d8", face: "#a8693f", mark: "#3f78cf" };
export const scarf = (g: Pen, h: { x: number; y: number; side: number }) => { const y = h.y + 74, q: P2[] = []; for (let i = 0; i <= 10; i++) { const a = i / 10; q.push([h.x - 44 + 88 * a, y + 13 * Math.sin(Math.PI * a)]); } for (let i = 10; i >= 0; i--) { const a = i / 10; q.push([h.x - 48 + 96 * a, y + 24 + 15 * Math.sin(Math.PI * a)]); } g.poly(q, "#e2483d", 8); g.ell(h.x, y + 50, 15, 16, "#f2b632", 7); g.stroke([[h.x - 9, y + 54], [h.x + 9, y + 54]], 5); };
