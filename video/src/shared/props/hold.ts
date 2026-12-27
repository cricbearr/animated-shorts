// Holding 3D props with 2D hands. The body stays the approved drawing; the working arms are drawn on a second card a little closer to the
// lens, from the body's own shoulders to where the prop's grip really is, so a hand can sit between the parts of a prop.
import * as THREE from "three";
import { LitCard, SU } from "../actor/card";
import { onCard, type P2 } from "../actor/rig/acting2";
import type { OverInfo, Pen } from "../actor/rig/toon";
import type { V3 } from "../render/direct";

export class HandCard {
  card: LitCard; private base: V3 = [0, 0, 0]; private body: V3 = [0, 0, 0]; private cam!: THREE.Camera; private pen: Pen | null = null;
  constructor(root: THREE.Object3D, public ahead = 0.16) { this.card = new LitCard(root); }
  /** the feet of the body card; the hand card stands `ahead` metres in front of it, turned the same way */
  begin(cam: THREE.Camera, body: V3) { const d = Math.hypot(cam.position.x - body[0], cam.position.z - body[2]) || 1; this.cam = cam; this.body = body; this.base = [body[0] + ((cam.position.x - body[0]) / d) * this.ahead, body[1], body[2] + ((cam.position.z - body[2]) / d) * this.ahead]; }
  /** a world point as seen by this lens, in the drawing's units */
  see(p: V3): P2 { return onCard(this.cam, this.base, p); }
  /** a point of the body drawing (its shoulder, say) in this card's units */
  from(q: P2): P2 { const c = this.cam.position, yaw = Math.atan2(c.x - this.body[0], c.z - this.body[2]), x = (q[0] - 300) * SU, y = (975 - q[1]) * SU; return this.see([this.body[0] + Math.cos(yaw) * x, this.body[1] + y, this.body[2] - Math.sin(yaw) * x]); }
  draw(fn: (g: Pen) => void, sun: V3) { this.card.visible = true; this.card.draw(fn); this.card.place(this.base, this.cam, sun, { floorY: -9 }); const c = this.card; c.pool.visible = c.proxy.visible = false; c.cores.forEach((x) => (x.visible = false)); }
}
/** length of a grown character's arm, shoulder to palm, in the drawing's units (0.43 m, as in the rig) */
export const ARM = 199;
/** an arm of fixed length from the body's shoulder to a hand: what it does not need to reach goes into the bend of the elbow (and a
 *  little into depth), so it never stretches. The hand stays our round palm. Returns how far it had to reach, x its length (keep it under 1) */
export const drawArm = (g: Pen, i: OverInfo, sh: P2, h: P2, o: { len?: number; side?: 1 | -1; k?: number; palm?: boolean } = {}): number => {
  const k = o.k ?? 0.82, full = o.len ?? ARM, dx = h[0] - sh[0], dy = h[1] - sh[1], d = Math.hypot(dx, dy) || 1, L = Math.min(full, Math.max(0.72 * full, d * 1.1)), out = 0.5 * Math.sqrt(Math.max(0, L * L - d * d)), s = o.side ?? 1, e: P2 = [(sh[0] + h[0]) / 2 + (s * out * dy) / d, (sh[1] + h[1]) / 2 - (s * out * dx) / d], m = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // two straight bones with a rounded elbow
  const q = 0.62, A = m(sh, e, q), B = m(e, h, 1 - q), pts: P2[] = [sh, ...Array.from({ length: 11 }, (_, n) => m(m(A, e, n / 10), m(e, B, n / 10), n / 10)), h];
  if (i.ink) { g.stroke(pts, 5.8 * i.u); if (o.palm !== false) g.ell(h[0], h[1], 7 * i.u, 6.6 * i.u, i.armCol, 0); return d / full; } // black arms and hands (Outfit.inkArms)
  g.stroke(pts, 25 * k); g.stroke(pts, 16.5 * k, i.armCol); if (o.palm !== false) g.ell(h[0], h[1], 15 * k, 14 * k, i.skin, 5); return d / full;
};
