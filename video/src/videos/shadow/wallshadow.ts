// The rule made visible (RETENTION.md 1a, 2026-12-10): a person's "lie shadow" as a dark silhouette card laid flat on
// a wall or floor, drawn from the SAME draw function as the person (so pose, gestures and mouth match), filled with
// one deep shadow colour. The story scales it with the lies told (`grow` 1 = a normal shadow, 10 = fills the stairwell).
// Geometry: the shadow of a point light at L on a wall plane through P with normal N: a card centred where the line from
// the light through the person's centre meets the wall, scaled by the distance ratio (wall-to-light / person-to-light).
import type { FxPlace } from "./cast";
import type { Pen } from "./toon";
import type { V3 } from "./layout";

export const SHADOW_COL = "rgba(28,16,40,0.82)";

/** a draw function that paints `draw` as one flat silhouette (feathered a little at the edge) */
export const silhouette = (draw: (p: Pen) => void, col = SHADOW_COL) => (p: Pen) => {
  const g = p.g;
  g.save(); draw(p); g.restore();
  g.save(); g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
};

export type WallShadow = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void;
  /** the person: feet position and card size (m) as staged */
  at: V3; w: number; h: number;
  /** light position (the lamp bulb, the stair bulb) */
  light: V3;
  /** wall plane: a point on it and its normal (axis-aligned: [0,0,1] back wall, [1,0,0] left wall, [-1,0,0] right wall); yaw of the card */
  wallP: V3; wallN: V3; yaw: number;
  /** extra growth from the rule (1 = physical shadow, >1 = lies) and an upward creep (0..1) as it climbs */
  grow: number; creep?: number;
};

/** project a person's shadow onto a wall: returns the fx card (fixed yaw, slightly off the wall to avoid z-fighting) */
export const wallShadow = (s: WallShadow): FxPlace => {
  const c: V3 = [s.at[0], s.at[1] + s.h / 2, s.at[2]];
  const d: V3 = [c[0] - s.light[0], c[1] - s.light[1], c[2] - s.light[2]];
  const n = s.wallN, dn = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
  const tw = dn === 0 ? 1 : ((s.wallP[0] - s.light[0]) * n[0] + (s.wallP[1] - s.light[1]) * n[1] + (s.wallP[2] - s.light[2]) * n[2]) / dn;
  const k = Math.max(1, Math.min(6, tw)) * s.grow;          // physical enlargement x the rule
  const hit: V3 = [s.light[0] + d[0] * tw, s.light[1] + d[1] * tw, s.light[2] + d[2] * tw];
  const lift = (s.creep ?? 0) * s.h * k * 0.35;              // a growing shadow climbs the wall
  return {
    key: `wsh|${s.key}`, cw: s.cw, ch: s.ch, draw: silhouette(s.draw),
    x: hit[0] + n[0] * 0.012, y: hit[1] + lift, z: hit[2] + n[2] * 0.012,
    w: s.w * k, h: s.h * k, fixed: s.yaw,
  };
};
