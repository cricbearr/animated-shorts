// SOUPBARS cast: who is on screen and how they act, per shot (draft 8: the approved character acting, skill/
// CHARACTER_ACTING.md). Drawings come from the bench rig (actingbench/rig: the pose library, planted walks, pinned hands)
// until Phase 3 moves it into shared/actor. Narration, timing, cuts and story are unchanged from draft 7.
import * as THREE from "three";
import { LitCard, SU } from "../../shared/actor/card";
import type { Outfit, Pen, OverInfo } from "../../shared/actor/toon";
import { gestureK, talkShape, changeBlink, idle, Word } from "../../shared/actor/acting";
import { drawMascot } from "../../shared/mascot";
import * as RIG from "../actingbench/rig/toon";
import { onCard, bodyK, follow, sm, lerp, P2 } from "../actingbench/rig/acting2";
import { drawWalk } from "../actingbench/rig/orient";
import { F, THROW_Q, SALT_Q, JAR_Q, FEED_Q, EXCUSE_Q } from "./beats";
import type { Dyn } from "./scene";
import type { FxCard } from "./world";
import { reach, fist, bowl, ladle, saltJar, fxShock, fxSparkle } from "./props2d";
import {
  FPS, ShotDef, CELL, WIN, BAR_X, BAR_Z, BK1, BK2, BK3, BK7, JL, JL7, JL22, JW, KC_AT, JWALK, PWALK, JESCORT, NP, NP2, ROPE_BOT, SNAP, CRUMBLE, THROWS, jailerWalk, prisonerWalk, jailerEscort, barGrip, V3,
} from "./story";

export const BAKER: Outfit = { build: "lean", skin: "#e8bf98", hat: "toque", hair: "#3a2a20", jacket: "#ece4d2", buttons: "#b8a888", armInk: true, pants: "#6e5a48", boots: "#4a3426" };
export const JAILER: Outfit = { build: "stout", skin: "#d49a72", hat: "cap", cap: "#2e3f55", jacket: "#43607e", buttons: "#d8b455", belt: "#2a2220", armInk: true, pants: "#2e3240", boots: "#241c18", moustache: "#3a2618", bushy: true };
export const NEWBIE: Outfit = { build: "lean", skin: "#f0caa6", hat: "quiff", hair: "#cf6a28", jacket: "#b4573a", sleeve: "short", armInk: true, pants: "#56606e", boots: "#3b2f28", noButtons: true };
const SEED = { baker: 5, jailer: 43, newbie: 71 };
const UJ = 2.24 * 1.25; // the stout rig's unit, for props drawn on the side view (which has no OverInfo)

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pulse = (f: number, f0: number, n: number) => Math.sin(Math.PI * clamp((f - f0) / n));
const mix2 = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** eased keys [frame, value] */
const ky = (k: [number, number][], f: number) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (f <= k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], sm((f - k[i][0]) / (k[i + 1][0] - k[i][0])));
  return k[k.length - 1][1];
};
/** the expression held at f from [frame, expression] steps, with a blink across every change */
const face = (steps: [number, RIG.Expr][], f: number): { expr: RIG.Expr; blink: number } => {
  let e = steps[0][1]; for (const [x, v] of steps) if (f >= x) e = v;
  return { expr: e, blink: changeBlink(f, steps.slice(1).map(([x]) => x)) };
};
const talkOf = (line: Word[], f: number) => talkShape(line, f / FPS);

// ---------------- the throw (shots 1 and 8), k = frames since the soup left the bowl ----------------
const lastThrow = (f: number) => { let k = 999; for (const t of THROWS) if (f - t >= -16 && f - t < k) k = f - t; return k; };
/** the bowl hand's path (design points): rest, wind-up behind the hip, release high, follow-through, back */
const fling = (k: number): { H: P2; tilt: number; fill: number } => {
  const rest: P2 = [338, 640], wind: P2 = [272, 612], peak: P2 = [478, 452], fol: P2 = [492, 488];
  if (k < -16 || k > 40) return { H: rest, tilt: 0, fill: 1 };
  if (k < -5) { const u = sm((k + 16) / 11); return { H: mix2(rest, wind, u), tilt: -0.35 * u, fill: 1 }; }
  if (k < 1) { const u = sm((k + 5) / 6); return { H: mix2(wind, peak, u), tilt: lerp(-0.35, 1.9, u), fill: 1 - 0.8 * u }; }
  if (k < 14) { const u = sm((k - 1) / 13); return { H: mix2(peak, fol, u), tilt: lerp(1.9, 2.1, u), fill: 0.1 }; }
  const u = sm((k - 14) / 26); return { H: mix2(fol, rest, u), tilt: lerp(2.1, 0, u), fill: 0.1 + 0.4 * u };
};
/** the body behind the throw: it winds away from the bars, drives through the release and settles (weight on each foot) */
const throwBody = (k: number) => ({
  tilt: ky([[-16, 0], [-6, -4], [1, 11], [9, 8], [30, 0]], k), hip: ky([[-16, 0], [-6, -8], [1, 12], [14, 9], [34, 0]], k),
  drop: ky([[-16, 0], [-6, 13], [1, 0], [5, 5], [16, 0]], k), turn: ky([[-16, 0.55], [-6, 0.25], [1, 1], [16, 0.9], [36, 0.55]], k),
});

// ---------------- the escape: rope and window points ----------------
const SILL = WIN.y0 + 0.037, ROPE_Z = -1.45, OVER: V3 = [-2.61, WIN.y0 - 0.06, ROPE_Z];
/** a point on the rope at height y: over the sill it runs up to its knot on the bar, below it hangs down the wall */
const onRope = (y: number): V3 => y > OVER[1] ? mix3(OVER, [BAR_X, 1.3, -1.233], (y - OVER[1]) / (1.3 - OVER[1])) : [lerp(OVER[0], ROPE_BOT[0], (OVER[1] - y) / (OVER[1] - ROPE_BOT[1])), y, ROPE_Z];
const DESC0 = 1298, STEP = 5, DY = 0.3, HANG = OVER[1] - 1.42; // hand under hand: a hand every 5 frames, 0.3 m each

export const makeCast = (root: THREE.Object3D, dyn: Dyn, fx: FxCard) => {
  const baker = new LitCard(root), jailer = new LitCard(root), newbie = new LitCard(root), kc = new LitCard(root), hands = new LitCard(root);
  const q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

  return (f: number, s: ShotDef, cam: THREE.PerspectiveCamera, sun: V3, light: number) => {
    const id = s.id, t = f / FPS, inside = s.place !== "out";
    for (const c of [baker, jailer, newbie, kc, hands]) c.visible = false;
    fx.mesh.visible = false;
    for (const c of [baker, jailer, newbie]) { // darker contact shadows indoors, where the feet stand on flagstones
      (c.pool.material as THREE.ShaderMaterial).uniforms.uDark.value = inside ? 0.34 : 0.24;
      c.cores.forEach((m) => ((m.material as THREE.ShaderMaterial).uniforms.uDark.value = inside ? 0.78 : 0.66));
    }
    /** shift: the drawing moved this many design units left on its card and the card the same way right (the picture does
     *  not change): a body folded far forward stays inside the 600-unit card */
    type Ex = { mirror?: boolean; floorY?: number; air?: boolean; scale?: number; shift?: number };
    const place = (c: LitCard, pos: V3, o: Ex = {}) => {
      c.visible = true; c.place(pos, cam, sun, { floorY: o.floorY ?? 0.008, mirror: o.mirror, scale: o.scale });
      if (o.air) { c.pool.visible = false; c.cores.forEach((x) => (x.visible = false)); }
    };
    // idle is halved under acted tilts: the acting carries the body, the idle only keeps it alive
    const front = (c: LitCard, o: Outfit, seed: number, pos: V3, fo: RIG.FrontOpts, ex: Ex = {}) => {
      const i = idle(t, seed);
      c.draw((p) => RIG.bodyFront(p, o, { mode: "stand", light, seed, breath: i.breath, ...fo, blink: Math.max(Number(i.blink), Number(fo.blink ?? 0)), tilt: i.tilt * 0.5 + (fo.tilt ?? 0), headTilt: i.headTilt * 0.5 + (fo.headTilt ?? 0) }));
      place(c, pos, ex);
    };
    const side = (c: LitCard, o: Outfit, seed: number, pos: V3, so: RIG.SideOpts, ex: Ex = {}, after?: (p: Pen) => void) => {
      const i = idle(t, seed);
      const dx = ex.shift ?? 0, yaw = Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]), off = dx * SU * (ex.scale ?? 1) * (ex.mirror ? -1 : 1);
      c.draw((p) => { if (dx) p.g.translate(-dx, 0); RIG.bodySide(p, o, { mode: "stand", stance: 24, light, seed, breath: i.breath, ...so, blink: Math.max(Number(i.blink), Number(so.blink ?? 0)), headTilt: i.headTilt * 0.4 + (so.headTilt ?? 0) }); after?.(p); });
      place(c, [pos[0] + Math.cos(yaw) * off, pos[1], pos[2] - Math.sin(yaw) * off], ex);
    };
    const arms = (fn: (p: Pen, g: OverInfo) => void): Partial<RIG.FrontOpts> => ({ noArms: true, over: (p, g, layer) => { if (layer === "body") fn(p, g); } });
    /** round fists drawn in front of what they hold (the arm's own card stands behind the bar) */
    const fistsAt = (pts: V3[], u: number, skin: string) => {
      const at: V3 = [pts.reduce((m, p) => Math.min(m, p[0]), 9) - 0.045, 0, pts[0][2]];
      hands.draw((p) => pts.forEach((w) => fist(p, onCard(cam, at, w), u, skin)));
      place(hands, at, { air: true, floorY: -9 }); hands.caster.visible = false; hands.proxy.visible = false;
    };

    if (id === 1 || id === 8) throwing();
    else if (id === 2) {
      // "he's a baker": hand on his chest, a small proud lift; "locked in a stone tower": he glances back at the bars, then
      // the shoulders drop into a shrug
      const chest = gestureK(f, F.hes - 6, F.locked - 2), shrug = gestureK(f, F.in - 2, 190), glance = bodyK(f, F.locked - 4, F.a_2, 6, 7);
      front(baker, BAKER, SEED.baker, BK1, { ...face([[108, "worry"], [F.locked, "pained"], [F.stone, "worry"]], f), turn: 0.35 + 0.35 * glance, headTurn: 0.15 + 1.1 * glance, look: 1.1 * glance,
        tilt: -2.5 * chest + 3 * shrug, headTilt: -3 * chest + 6 * bodyK(f, F.in + 4, 190, 7, 8), shoulders: 0.25 * chest - 0.3 * bodyK(f, F.locked, F.in, 6, 5) + 0.7 * shrug, hipShift: -5 * chest + 6 * shrug,
        gesture: chest > 0 ? { name: "chest", k: chest, side: 1, t } : shrug > 0 ? { name: "shrug", k: shrug, t } : undefined });
    } else if (id === 4) {
      // he is reading the notice as the lens comes round; he turns from it and shakes his head on "never stole"
      const back = sm((f - 240) / 9), shake = bodyK(f, F.never + 22, 262, 4, 4) * Math.sin((f - 244) * 0.75);
      const wag = gestureK(f, 238, 262);
      front(baker, BAKER, SEED.baker, BK1, { ...face([[206, "worry"], [243, "pained"]], f), turn: lerp(-0.8, 0.1, sm((f - 243) / 10)), headTurn: lerp(-1.25, 0.1, back) + 0.4 * shake, look: lerp(-1.2, 0, back),
        tilt: -2 * back, headTilt: 3 * back, shoulders: 0.3 * wag, gesture: wag > 0 ? { name: "wag", k: wag, side: 1, t } : undefined });
    } else if (id === 5) grilleShouting();
    else if (id === 6) {
      // "one thing": a finger up, a small lean in; the ask: rocks back with a breath, leans in, the chin comes up on "salt?",
      // the palm opens on "extra" and holds. The jailer listens from behind the grille, suspicious, then a slow grin
      const one = gestureK(f, F.one_2 - 6, F.thing + 6), ask = gestureK(f, F.extra - 6, 524);
      const lean = 4 * bodyK(f, F.only, F.thing, 8, 6) - 3 * pulse(f, F.could - 13, 10) + 8 * bodyK(f, F.could - 3, 520, 9, 10);
      side(baker, BAKER, SEED.baker, BK3, { ...face([[400, "neutral"], [F.only, "smile"]], f), talk: f >= F.could - 1 ? talkOf(SALT_Q, f) : null, lean, shoulder: 0.25 * one + 0.3 * bodyK(f, F.extra, 520, 6, 8),
        headTilt: 3 * one - 7 * bodyK(f, F.extra, 520, 6, 10), gesture: one > 0 ? { name: "up", k: one, t } : ask > 0 ? { name: "palm", k: ask, t } : undefined });
      const cock = bodyK(f, F.one_2 + 6, 505, 10, 8);
      front(jailer, JAILER, SEED.jailer, JL, { ...face([[400, "stern"], [F.thing, "doubt"], [512, "grin"]], f), turn: -0.75, headTurn: -0.9, look: -1.1, headTilt: -5 * cock, tilt: -2 * cock, gesture: { name: "cross", k: 1, t } });
    } else if (id === 7) jarOffer();
    else if (id === 9) {
      // the laugh: leans back from the grille, the shoulders bounce, a hand on his belly; "Feeding the window": leans in,
      // points through the bars; "again, baker?": the palm turns up, the head cocks
      const laugh = bodyK(f, 738, F.feeding - 5, 5, 8), b = laugh * Math.abs(Math.sin((f - 740) * 0.52)), taunt = bodyK(f, F.feeding - 3, 842, 8, 8);
      const point = gestureK(f, F.window - 8, F.baker_3 - 5), palm = gestureK(f, F.baker_3 - 5, 842), hold = sm((f - 738) / 6) * (1 - sm((f - F.feeding + 6) / 8));
      side(jailer, JAILER, SEED.jailer, JL, { ...face([[740, "laugh"], [F.feeding - 2, "smug"]], f), talk: f >= F.feeding - 1 ? talkOf(FEED_Q, f) : null,
        lean: -9 * laugh - 2.5 * b + 5 * taunt, headTilt: -8 * laugh + 4 * b + 3 * point - 5 * palm, shoulder: 0.7 * b + 0.15 * laugh, crouch: 0.06 * b,
        reachNear: hold > 0.02 ? mix2([322, 660], [372, 630 - 9 * b], hold) : undefined,
        gesture: point > 0 ? { name: "point", k: point, t } : palm > 0 ? { name: "palm", k: palm, t } : undefined });
    } else if (id === 12 || id === 13) theBar();
    else if (id === 14) theClimb();
    else if (id === 15) emptyCell();
    else if (id === 18) thePoke();
    else if (id === 20) newPrisoner();
    else if (id === 21) {
      // his eyes find the stains, he follows them down, looks at his own soup, and the smile spreads as he looks back at the bars
      const down = bodyK(f, F.looks - 5, F.smiles + 2, 7, 8), up = sm((f - F.smiles - 2) / 9);
      const hT = f < F.looks - 5 ? 1.15 : lerp(lerp(1.15, 0.1, down), 0.85, up);
      front(newbie, NEWBIE, SEED.newbie, NP, { ...face([[1797, "doubt"], [F.looks - 3, "scheme"], [F.smiles - 3, "sly"]], f), turn: 0.45, headTurn: hT, look: f < F.looks - 5 ? 1.2 : 1.1 * up,
        headTilt: 11 * down - 4 * up, tilt: 2.5 * down - 2 * up, shoulders: 0.35 * bodyK(f, F.smiles, 1895, 8, 6),
        ...arms((p, g) => { const y = 646 - 22 * down; reach(p, g, 0, [262, y + 4], false); reach(p, g, 1, [338, y + 4], false); bowl(p, 300, y, g.u, 0.05 * Math.sin(f * 0.21) * down, 1); fist(p, [262, y + 4], g.u, g.skin); fist(p, [338, y + 4], g.u, g.skin); }) });
      if (f >= F.smiles && f < F.smiles + 20) fx.show(cam, cardWorld(cam, NP, [372, 330]), 0.35, (g2) => fxSparkle(g2, (f - F.smiles) / 20));
    } else if (id === 22) lastLine();
    kcCameo();

    // ================= 1 / 8: salt, and the soup at the bars =================
    function throwing() {
      const k = lastThrow(f), fg = fling(k), B = throwBody(k), pour = id === 8 && f < 676;
      if (id === 8 && f >= 706) return;
      if (pour) {
        const tip = -1.95 + 0.12 * Math.sin(f * 0.5), jig = Math.sin(f * 0.5), check = bodyK(f, 646, 660, 5, 6);
        front(baker, BAKER, SEED.baker, BK1, { ...face([[606, "scheme"], [646, "sly"], [664, "scheme"]], f), turn: 0.3, headTurn: 0.25 - 0.9 * check, look: 0.2 - 1.2 * check, headTilt: 7 * (1 - check), tilt: 2, shoulders: 0.2 + 0.1 * jig,
          ...arms((p, g) => { reach(p, g, 0, [262, 650]); bowl(p, 300, 640, g.u, 0, 1); reach(p, g, 1, [348, 560 + 3 * jig]); saltJar(p, 352, 548 + 3 * jig, g.u, tip, 1); fist(p, [262, 650], g.u, g.skin); }) });
        return;
      }
      front(baker, BAKER, SEED.baker, BK1, { ...face(id === 1 ? [[0, "scheme"], [60, "smug"]] : [[606, "sly"]], f), turn: B.turn, headTurn: 0.75 + 0.3 * sm((k + 6) / 6), look: 1, tilt: B.tilt, hipShift: B.hip, hipDrop: B.drop,
        headTilt: -0.45 * B.tilt, shoulders: 0.3 * pulse(k, -8, 14),
        ...arms((p, g) => {
          const swing: P2 = [lerp(262, 172, sm((k + 14) / 12) * (1 - sm((k - 26) / 12))), 645];
          reach(p, g, 0, swing); bowl(p, fg.H[0] + 6, fg.H[1] - 10, g.u, fg.tilt, fg.fill); reach(p, g, 1, fg.H);
        }) });
    }

    // ================= 5: the ladle on the grille, "you eat half!" =================
    function grilleShouting() {
      if (f < 318) {
        const strikes = [F.bangs, F.bangs + 11, F.on - 2, F.bars_2 + 1], ks = strikes.map((x) => f - x).filter((d) => d > -8).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 99;
        const sw = ks < 0 ? sm((ks + 8) / 8) : 1 - sm(ks / 6) * 0.9, hit = ks >= 0 && ks < 7 ? Math.exp(-ks / 2.2) : 0;
        const H: P2 = [lerp(410, 352, sw), lerp(410, 560, sw)], a = lerp(-2.3, 0.7, sw);
        // the whole body swings the ladle: up on the wind-up, down and through on the hit, the head shaken by it
        front(jailer, JAILER, SEED.jailer, JL, { ...face([[262, "stern"], [F.bangs - 6, "angry"]], f), look: -0.4, headTurn: -0.2, tilt: lerp(5, -5, sw), hipDrop: 9 * hit, hipShift: lerp(8, -6, sw), shoulders: lerp(0.6, 0, sw), headTilt: lerp(-4, 3, sw) + 4 * hit * Math.sin(ks * 2.4),
          ...arms((p, g) => { reach(p, g, 0, [226, 676 - 10 * hit]); ladle(p, H, a, g.u); reach(p, g, 1, H); }) });
        return;
      }
      const wag = gestureK(f, F.throw - 4, F.time + 2), point = gestureK(f, F.you_2 - 6, 400), half = bodyK(f, F.half - 3, 400, 4, 6);
      front(jailer, JAILER, SEED.jailer, JL, { expr: "angry", talk: talkOf(THROW_Q, f), turn: -0.55 - 0.2 * half, headTurn: -0.75 - 0.2 * half, look: -1, tilt: -4 * bodyK(f, F.throw - 2, F.time, 7, 6) - 7 * bodyK(f, F.you_2 - 3, 400, 6, 6), headTilt: 1.5 * Math.sin((f - F.throw) * 0.55) * wag - 3 * half,
        shoulders: 0.35 * wag + 0.45 * half, hipShift: -6 * wag, gesture: wag > 0 ? { name: "wag", k: wag, side: -1, t } : point > 0 ? { name: "point", k: point, side: -1, t } : undefined });
      // the baker takes it: flinches back from the shout, then the shoulders sink on "you eat half"
      const flinch = bodyK(f, F.throw + 3, F.one, 4, 16), sink = bodyK(f, F.half + 4, 400, 8, 8);
      side(baker, BAKER, SEED.baker, BK2, { ...face([[318, "nervous"], [F.half + 3, "worry"]], f), lean: -7 * flinch - 1 * sink, headTilt: -4 * flinch + 11 * sink, shoulder: 0.5 * flinch - 0.7 * sink });
    }

    // ================= 7: "Salt? Take the whole jar." =================
    function jarOffer() {
      const laugh = bodyK(f, F.salt_2 - 1, F.take - 5, 4, 9), b = laugh * Math.abs(Math.sin((f - F.salt_2) * 0.52)), offer = bodyK(f, F.take - 4, 606, 8, 8);
      // the hand goes to his belly for the laugh, dips, comes up with the jar and pushes it out on "whole jar"
      const belly: P2 = [372, 632 - 9 * b], low: P2 = [336, 700], out: P2 = [440, 560], push = 10 * bodyK(f, F.whole, F.jar + 8, 5, 12);
      const H: P2 = f < F.take - 8 ? mix2([322, 700], belly, sm((f - 522) / 6)) : f < F.take - 2 ? mix2(belly, low, sm((f - F.take + 8) / 6)) : mix2(low, [out[0] + push, out[1]], sm((f - F.take + 2) / 8));
      side(jailer, JAILER, SEED.jailer, JL7, { ...face([[524, "laugh"], [F.take - 4, "grin"]], f), talk: f >= F.salt_2 + 8 ? talkOf(JAR_Q, f) : null, lean: -8 * laugh - 2.5 * b + 4 * offer, headTilt: -8 * laugh + 4 * b - 4 * offer, shoulder: 0.7 * b, crouch: 0.06 * b, reachNear: H },
        { mirror: true }, (p) => {
          if (f < F.take - 2) return;
          // the card is mirrored: the jar is drawn mirrored back, so its word reads
          const jy = H[1] - 34; p.g.save(); p.g.translate(H[0], 0); p.g.scale(-1, 1); p.g.translate(-H[0], 0); saltJar(p, H[0], jy, UJ, -0.12 * pulse(f, F.whole, 20), 0); p.g.restore();
          fist(p, [H[0], H[1] + 6], UJ, JAILER.skin!);
        });
      // the baker, soft in the cell: startled by the laugh, then he gets exactly what he wanted
      const back = bodyK(f, F.salt_2 + 5, F.take, 5, 12), got = bodyK(f, F.jar + 4, 606, 7, 6);
      front(baker, BAKER, SEED.baker, BK7, { ...face([[524, "smile"], [F.salt_2 + 6, "worry"], [F.take + 6, "wow"], [F.jar + 5, "sly"]], f), turn: 0.7, headTurn: 0.8, look: 1, tilt: -4 * back + 2 * got, headTilt: 5 * got, shoulders: 0.35 * back });
    }

    // ================= 12-13: he grabs one bar, twists, and it snaps off =================
    function theBar() {
      if (f < 1094) return;
      const d = f - SNAP.snap, G = barGrip(f), bz = -1.4 - 0.17;
      const up = sm((f - 1096) / 11); // he comes up into the window
      // effort 0..1 per pull; the body leans away from the bar (screen-left and back into the cell), twists, trembles
      const e = G.effort, big = sm((f - SNAP.twist0) / 18);
      if (d < 0) {
        const look = ky([[1104, 0], [1110, -1], [1116, -1], [1122, 0.8]], f), reachK = sm((f - 1120) / 9), dipK = pulse(f, 1115, 9);
        const pos: V3 = [-1.8 + 0.12 * e, lerp(-0.75, 0.25, up) - 0.03 * dipK, bz];
        const gA: V3 = G.at(1.2), gB: V3 = G.at(1.4), A = onCard(cam, pos, gA), Bh = onCard(cam, pos, gB);
        const tr = big * e > 0.6 ? 1.1 * Math.sin(f * 2.3) : 0;
        front(baker, BAKER, SEED.baker, pos, { ...face([[1094, "scheme"], [1138, "angry"], [SNAP.twist0 + 2, "pained"]], f), turn: 0.45 + 0.5 * e * big, headTurn: look, look: 1.4 * look, tilt: -5 * dipK * 0.5 - (5 + 7 * big) * e + tr, headTilt: 4 * e + tr,
          shoulders: 0.3 * reachK + 0.6 * e, hipShift: -10 * e, breath: e > 0.3 ? 0 : undefined,
          ...arms((p, g) => { const lift = -40 * Math.sin(Math.PI * reachK); const a = mix2([330, 640], [A[0], A[1]], reachK), b = mix2([352, 640], [Bh[0], Bh[1]], sm((f - 1123) / 9)); reach(p, g, 0, [a[0], a[1] + lift]); reach(p, g, 1, [b[0], b[1] + lift]); }) }, { air: true, floorY: -9 });
        if (f >= 1131) fistsAt([gA, gB], 2.24, BAKER.skin!);
        return;
      }
      // the break: nothing holds him any more. He flies back and drops off his toes, arms and bar going up, the head
      // whipping after; he catches himself, overshoots, comes back up to the window with the bar in one hand
      const bx = ky([[0, -1.68], [6, -1.28], [13, -1.22], [25, -1.76]], d), by = ky([[0, 0.25], [7, -0.12], [12, -0.06], [23, 0.27], [27, 0.25]], d);
      const tilt = ky([[0, -12], [4, -20], [12, 8], [20, -4], [27, 0]], d), pos: V3 = [bx, by, bz - 0.03 * sm(d / 6) * (1 - sm((d - 12) / 12))];
      const show = sm((d - 17) / 9), bite = bodyK(f, F.breadstick - 2, 1246, 6, 6), wave = 0.1 * Math.sin((f - 1214) * 0.42) * show * (1 - bite);
      // the bar hand (screen-right): from the grip up over the shoulder, then held up like a breadstick, then to his mouth
      const g0 = G.at(1.3), fly: V3 = [bx - 0.12, by + 1.42, bz + 0.3], held: V3 = [bx - 0.12, by + 1.2, bz + 0.36], mouth: V3 = [bx - 0.14, by + 1.16, bz + 0.36];
      const H = mix3(mix3(mix3(g0, fly, sm(d / 5)), held, show), mouth, bite);
      const ang = ky([[0, 0], [5, 0.9], [14, 0.5], [26, -0.22]], d) + wave + 1.74 * bite; // from upright, + = the top toward screen-right
      const dir = new THREE.Vector3(0, Math.cos(ang), Math.sin(ang));
      dyn.bars[2].quaternion.copy(q.setFromUnitVectors(UP, dir)); dyn.bars[2].position.set(H[0], H[1], H[2]).addScaledVector(dir, lerp(0.16, 0.13, bite)); dyn.bars[2].scale.set(1.15, 0.72, 1.15); dyn.bars[2].updateMatrixWorld();
      const free: V3 = mix3([bx - 0.1, by + 1.36, bz - 0.42], [bx - 0.1, by + 0.98, bz - 0.34], show), A = onCard(cam, pos, free), Bh = onCard(cam, pos, H);
      const A0 = onCard(cam, pos, G.at(1.2)), off = sm(d / 4);
      front(baker, BAKER, SEED.baker, pos, { ...face([[SNAP.snap, "shock"], [SNAP.snap + 14, "wow"], [SNAP.hold, "joy"]], f), turn: lerp(0.9, 0.3, sm((d - 8) / 14)), headTurn: lerp(0.8, 0.7 * show, sm(d / 8)), look: 1.2 * show * (1 - bite),
        tilt, headTilt: ky([[0, 0], [5, 12], [13, -7], [22, 2], [28, 0]], d) + 5 * show * (1 - bite) + 6 * bite * Math.abs(Math.sin((f - F.breadstick) * 0.5)), shoulders: 0.8 * (1 - sm(d / 12)) + 0.3 * show, hipShift: -12 * (1 - sm(d / 14)),
        ...arms((p, g) => { reach(p, g, 0, mix2(A0, A, off)); reach(p, g, 1, Bh); }) }, { air: true, floorY: -9 });
      fistsAt([H], 2.24, BAKER.skin!);
    }

    // ================= 14: up onto the sill, through the gap, down the sheet rope =================
    function theClimb() {
      type Legs = { near: number[]; far: number[] };
      const SZ = ROPE_Z - 0.3; // he hangs side-on, facing the rope
      if (f < 1267) {
        // both hands on the neighbouring bars; a dip, then he hauls himself up and gets a foot onto the sill
        const haul = sm((f - 1257) / 10), dip = pulse(f, 1251, 8), pos: V3 = [-1.86, 0.25 - 0.1 * dip + 0.5 * haul, -1.42];
        const gA: V3 = [BAR_X + 0.02, 1.32 + 0.06 * haul, BAR_Z[1]], gB: V3 = [BAR_X + 0.02, 1.32 + 0.06 * haul, BAR_Z[3]], A = onCard(cam, pos, gA), Bh = onCard(cam, pos, gB), foot = onCard(cam, pos, [-2.05, SILL, -1.3]), fk = sm((f - 1259) / 7);
        front(baker, BAKER, SEED.baker, pos, { ...face([[1252, "scheme"], [1257, "pained"]], f), turn: 0.7 * sm((f - 1259) / 8), headTurn: 0.8 * sm((f - 1257) / 8), look: 0.8, tilt: 10 * haul, hipDrop: 70 * haul, shoulders: 0.7, headTilt: -4,
          plant: { l: [285, 965, 0], r: [lerp(318, foot[0], fk), lerp(965, foot[1] - 10, fk) - 40 * Math.sin(Math.PI * fk), 30 * (1 - fk)] },
          ...arms((p, g) => { reach(p, g, 0, A); reach(p, g, 1, Bh); }) }, { air: true, floorY: -9 });
        fistsAt([gA, gB], 2.24, BAKER.skin!);
        return;
      }
      let pos: V3, legs: Legs, lean = 0, headTilt = 0, hipDrop = 0, shoulder = 0, extend = 0, hN: V3, hF: V3, ex: RIG.Expr = "pained", scale = 1;
      const top = onRope(1.09), topF = onRope(1.02);
      if (f < 1286) {
        // folded small on the sill, head first under the lintel and out between the bars (the squeeze), hands on the rope
        const out = sm((f - 1268) / 14), sit = sm((f - 1267) / 5);
        pos = [lerp(-1.98, -2.74, out), lerp(0.95, SILL, sit), lerp(-1.8, SZ, out)]; scale = 1 - 0.13 * pulse(f, 1266, 18);
        const D = (w: V3) => onCard(cam, pos, w, false, scale), a = D([pos[0], SILL, pos[2] + 0.1]), b = D([pos[0], SILL, pos[2] - 0.05]);
        legs = { near: [a[0], a[1] - 10, 0], far: [b[0], b[1] - 10, 0] };
        lean = ky([[1267, 48], [1272, 66], [1280, 64], [1286, 54]], f); hipDrop = 205; headTilt = ky([[1267, 0], [1278, -4], [1286, -26]], f); shoulder = 0.4;
        const reachK = sm((f - 1267) / 7); hN = mix3([pos[0], SILL + 0.2, pos[2] + 0.42], top, reachK); hF = mix3([pos[0], SILL + 0.15, pos[2] + 0.4], topF, reachK);
        ex = f < 1282 ? "pained" : "scheme";
      } else if (f < DESC0) {
        // his weight goes onto the hands: the feet leave the sill and swing in to pinch the rope below him
        const k = sm((f - 1286) / 11), y = lerp(SILL, HANG, k);
        pos = [lerp(-2.74, onRope(HANG + 1)[0] - 0.05, k), y, SZ];
        const D = (w: V3) => onCard(cam, pos, w), sillA = D([-2.6, SILL, SZ + 0.1]), sillB = D([-2.6, SILL, SZ - 0.05]), lk = lock(D, y), fk = sm((f - 1288) / 8);
        legs = { near: lk.near.map((v, i) => lerp([sillA[0], sillA[1] - 10, 0][i], v, fk)), far: lk.far.map((v, i) => lerp([sillB[0], sillB[1] - 10, 0][i], v, fk)) };
        lean = 54 * (1 - k); hipDrop = lerp(205, 0, k); headTilt = lerp(-26, -4, k); shoulder = lerp(0.4, 1.1, k); extend = k;
        hN = mix3(top, onRope(HANG + 1.42), k); hF = mix3(topF, onRope(HANG + 1.17), k); ex = "pained";
      } else {
        // hand under hand: one hand holds while the other lets go, swings out and grips below it; the feet slide
        const n = (f - DESC0) / STEP, i = Math.floor(n), w = n - i, y = HANG - DY * (i + sm(w));
        let a = HANG + 1.42, b = HANG + 1.17; for (let j = 0; j < i; j++) { if (j % 2 === 0) a = b - DY; else b = a - DY; }
        const mv = sm(w / 0.8), tA = b - DY, tB = a - DY, A = i % 2 === 0, arc = Math.sin(Math.PI * mv);
        pos = [onRope(y + 1)[0] - 0.05, y, SZ];
        const D = (p: V3) => onCard(cam, pos, p); legs = lock(D, y);
        const at = (yy: number, moving: boolean): V3 => { const p = onRope(yy); return [p[0], p[1], p[2] - (moving ? 0.1 * arc : 0)]; };
        hN = at(A ? lerp(a, tA, mv) : a, A); hF = at(A ? b : lerp(b, tB, mv), !A);
        shoulder = 0.9; extend = 0.6; headTilt = 9 * Math.sin(Math.PI * w); lean = 2 + 3 * Math.sin(Math.PI * w); ex = f < 1312 ? "pained" : "joy";
      }
      const D = (w: V3) => onCard(cam, pos, w, false, scale);
      side(baker, BAKER, SEED.baker, pos, { expr: ex, legs, lean, headTilt, hipDrop, shoulder, extend, elbowUp: f >= 1290, stretch: 1.25, grip: true, reachNear: D(hN), reachFar: D(hF) }, { air: true, floorY: -9, scale, shift: ky([[1267, 235], [1286, 225], [1298, 0]], f) });
    }
    /** both feet pinching the rope, knees a little up */
    function lock(D: (w: V3) => P2, y: number) { const a = D(onRope(y + 0.2)), b = D(onRope(y + 0.25)); return { near: [a[0] - 6, a[1] - 8, 30], far: [b[0] - 14, b[1] - 8, 20] }; }

    // ================= 15: the empty cell =================
    function emptyCell() {
      // he strolls in, stops dead. A take on "empty": the eyes, a held beat, then the body goes back with the shoulders up;
      // on "full bowl" he bends towards it and points; then he looks up at us, lost
      const ev = F.empty - 4, eyes = sm((f - ev) / 3), hd = sm((f - ev - 3) / 5), rec = bodyK(f, ev + 7, F.cell + 9, 5, 9), bend = bodyK(f, F.full - 6, F.soup_5 + 2, 8, 9), lost = bodyK(f, F.soup_5 + 1, 1440, 7, 6);
      const upK = gestureK(f, ev + 3, F.cell + 9), pt = sm((f - F.full + 5) / 7) * (1 - sm((f - F.soup_5) / 8));
      const w = drawWalk({ cam, card: jailer, outfit: JAILER, seed: SEED.jailer, light, key: "sbJail15", posAt: jailerWalk, f0: JWALK.f0, f1: JWALK.f1, f, idle: idle(t, SEED.jailer), stride: 0.9,
        act: ({ proj }) => {
          const fc = face([[1331, "smug"], [ev, "wow"], [ev + 7, "shock"], [F.full - 6, "wow"], [F.soup_5 + 2, "worry"]], f), bw = proj([-0.9, 0.35, -1.2]);
          const bowlArm = pt > 0.02;
          return { front: { ...fc, look: 1.2 * eyes * (1 - bend), headTurn: 0.7 * hd * (1 - bend) - 0.05, tilt: -7 * rec, headTilt: -5 * rec + 13 * bend - 4 * lost, shoulders: 0.9 * rec + 0.6 * lost, hipDrop: 12 * bend + 6 * pulse(f, ev + 5, 6),
            gesture: bowlArm ? undefined : upK > 0 ? { name: "up", k: upK, t } : lost > 0 ? { name: "shrug", k: lost, t } : undefined,
            ...(bowlArm ? arms((p, g) => { const S = g.sh[1], H = mix2([388, 660], [S[0] + 34 * g.u, S[1] + 34 * g.u], pt), dx = bw[0] - H[0], dy = bw[1] - H[1], l = Math.hypot(dx, dy) || 1; // out in front of him, the finger down at the bowl
              reach(p, g, 0, mix2([212, 660], [206, 610], pt)); reach(p, g, 1, H, false); point(p, H, [dx / l, dy / l], g.u, g.skin); }) : {}) } };
        } });
      place(jailer, w.at, { scale: w.scale, mirror: w.mirror });
      const p = jailerWalk(f); if (f >= ev + 7 && f < ev + 31) fx.show(cam, [p[0], 1.62, p[2]], 0.95, (g2) => fxShock(g2, (f - ev - 7) / 24));
    }

    // ================= 18: the ladle pokes the bars and they crumble =================
    function thePoke() {
      const P = CRUMBLE.poke, wind = bodyK(f, P - 14, P - 7, 6, 4), poke = bodyK(f, P - 5, P + 5, 5, 6) + 0.8 * bodyK(f, P + 11, P + 14, 4, 6), rec = bodyK(f, CRUMBLE.f0 + 3, F.nothing + 2, 5, 12), turnK = sm((f - F.nothing + 2) / 9);
      if (turnK < 0.5) {
        // side-on to the window: the ladle's tip really touches the bar, twice; the second touch goes through it
        const T = onCard(cam, JW, [BAR_X, 1.13, BAR_Z[1]]), a = lerp(-0.62, -0.42, clamp(poke)), L = (92 - 26) * UJ;
        const touch: P2 = [T[0] - Math.cos(a) * L, T[1] - Math.sin(a) * L], idleH: P2 = [372, 640], H = mix2(mix2(idleH, [330, 610], wind), [Math.min(touch[0], 450), touch[1]], clamp(poke));
        side(jailer, JAILER, SEED.jailer, JW, { ...face([[1596, "smug"], [CRUMBLE.f0 + 2, "shock"]], f), lean: -4 * wind + 9 * clamp(poke) - 13 * rec, headTilt: 4 * clamp(poke) - 5 * rec, shoulder: 0.2 * wind + 0.8 * rec, crouch: 0.12 * rec, reachNear: mix2(H, [350, 600], rec), grip: true },
          {}, (p) => { const h = mix2(H, [350, 600], rec); chokedLadle(p, h, lerp(a, -1.1, rec)); fist(p, h, UJ, JAILER.skin!); });
        return;
      }
      // he turns to us, dazed, the ladle sinking
      const sink = sm((f - F.nothing - 2) / 16);
      front(jailer, JAILER, SEED.jailer, JW, { expr: "dazed", blink: changeBlink(f, [F.nothing + 2]), turn: lerp(1.4, 0.5, turnK), headTurn: lerp(1.4, 0.35, turnK), look: 0.3, tilt: -5 * (1 - sink), headTilt: -4 + 10 * sink, shoulders: lerp(0.7, -0.3, sink),
        ...arms((p, g) => { const a = lerp(-1.0, 1.15, sink), H: P2 = [lerp(404, 392, sink) - 92 * Math.cos(a) ** 2, lerp(560, 672, sink)]; reach(p, g, 0, [222, 680]); ladle(p, H, a, g.u); reach(p, g, 1, H); }) });
    }
    /** the ladle held a third of the way up its handle (a short, controlled poke) */
    function chokedLadle(p: Pen, H: P2, a: number) { const b: P2 = [H[0] - Math.cos(a) * 26 * UJ, H[1] - Math.sin(a) * 26 * UJ]; ladle(p, b, a, UJ); }

    // ================= 20: the new prisoner is walked in =================
    function newPrisoner() {
      // the jailer walks behind him and sends him in with a push of the open hand; the prisoner stumbles half a step,
      // then his head goes round the cell
      const shove = gestureK(f, 1774, 1788);
      const j = drawWalk({ cam, card: jailer, outfit: JAILER, seed: SEED.jailer, light, key: "sbJail20", posAt: jailerEscort, f0: JESCORT.f0, f1: JESCORT.f1, f, idle: idle(t, SEED.jailer), stride: 0.9,
        act: () => ({ front: { expr: "smug", look: -0.4, tilt: -5 * shove, shoulders: 0.4 * shove, gesture: shove > 0 ? { name: "palm", k: shove, side: -1, t } : undefined } }) });
      place(jailer, j.at, { scale: j.scale, mirror: j.mirror });
      const look = sm((f - 1786) / 7), w = drawWalk({ cam, card: newbie, outfit: NEWBIE, seed: SEED.newbie, light, key: "sbNew20", posAt: prisonerWalk, f0: PWALK.f0, f1: PWALK.f1, f, idle: idle(t, SEED.newbie), stride: 0.85,
        act: () => ({ front: { ...face([[1760, "worry"], [1778, "wow"], [1786, "doubt"]], f), tilt: 5 * pulse(f, 1778, 9), headTilt: -4 * pulse(f, 1779, 9), shoulders: 0.4 * pulse(f, 1777, 12), headTurn: -0.7 * look, look: -1 * look } }) });
      place(newbie, w.at, { scale: w.scale, mirror: w.mirror });
    }

    // ================= 22: "Excuse me, could I get some extra salt?" =================
    function lastLine() {
      const g = gestureK(f, F.could_2 - 7, 1990), lean = 3 * bodyK(f, F.excuse, F.me + 10, 6, 8) - 2 * pulse(f, F.could_2 - 10, 8) + 7 * bodyK(f, F.could_2 - 2, 1990, 8, 8);
      side(newbie, NEWBIE, SEED.newbie, NP2, { expr: "smile", talk: talkOf(EXCUSE_Q, f), lean, headTilt: -6 * bodyK(f, F.extra_2, 1990, 5, 8), shoulder: 0.25 * g, gesture: g > 0 ? { name: "palm", k: g, t } : undefined });
      // the jailer hears it: a brow at "could I", the eyes at "extra", a frozen beat, then the hands fly up and the ladle drops
      const ev = F.salt_4 - 1, rec = sm((f - ev) / 5), d = Math.max(0, f - ev), over = 1 + 0.35 * Math.exp(-d / 4) * Math.sin(d * 0.8);
      const fall = Math.min(1, d / 13), bnc = d > 13 ? 26 * Math.abs(Math.sin((d - 13) * 0.55)) * Math.exp(-(d - 13) / 5) : 0;
      front(jailer, JAILER, SEED.jailer, JL22, { ...face([[1895, "smug"], [F.could_2 + 3, "doubt"], [F.extra_2 + 2, "wow"], [ev, "shock"]], f), turn: -0.45, headTurn: -0.6, look: -1.1, headTilt: 5 * bodyK(f, F.could_2 + 3, F.extra_2 + 2, 5, 4) - 5 * rec, tilt: 6 * rec * over, shoulders: 0.9 * rec * over, hipDrop: 7 * pulse(f, ev, 6),
        ...arms((p, g2) => {
          const R = mix2([388, 676], [430, 520], rec * over), Lh = mix2([212, 676], [172, 520], rec * over); // the ladle on the side the door shows
          ladle(p, [212 + 94 * fall, lerp(676, 955, fall * fall) - bnc], Math.PI - lerp(1.15, 0.12, fall), g2.u);
          reach(p, g2, 0, Lh); reach(p, g2, 1, R);
        }) });
      if (f >= ev && f < ev + 24) fx.show(cam, [JL22[0], 1.62, JL22[2]], 0.95, (g2) => fxShock(g2, (f - ev) / 24));
    }

    // ================= KC peeks over the outer sill while the soup splats (shot 8, in the snow) =================
    function kcCameo() {
      if (id !== 8 || f < 702 || f >= 738) return;
      const wink = f > 716 && f < 727;
      kc.draw((pen) => drawMascot(pen.g as unknown as Parameters<typeof drawMascot>[0], { pose: "peek", expr: wink ? "wink" : "grin", look: 0.5 }));
      place(kc, [KC_AT[0], KC_AT[1] + 0.07 - 0.03 + 0.03 * sm((f - 702) / 6) - 0.03 * sm((f - 731) / 6), KC_AT[2]], { floorY: 0.17, scale: 0.5, air: true });
    }
  };
};

/** a design point on the card of somebody at `base` as a world point */
export const cardWorld = (cam: THREE.Camera, base: V3, d: P2): V3 => {
  const c = cam.position, yaw = Math.atan2(c.x - base[0], c.z - base[2]), X = (d[0] - 300) * SU, Y = (975 - d[1]) * SU;
  return [base[0] + Math.cos(yaw) * X, base[1] + Y, base[2] - Math.sin(yaw) * X];
};
/** a pointing hand: the round fist with one finger along d */
const point = (p: Pen, H: P2, d: P2, u: number, skin: string) => { p.band([H, [H[0] + d[0] * 21 * u, H[1] + d[1] * 21 * u]], skin, 6.4 * u, 2.2 * u, "round"); fist(p, H, u, skin); };
void CELL; void follow;
