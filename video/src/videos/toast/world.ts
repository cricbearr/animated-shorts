// World logic of "He Eats Breakfast on a 10-Foot Table" (no React: the headless checks run it too): light, props and acting for every frame.
import * as THREE from "three";
import type { StageFrame, StageWorld } from "../../shared/render/Stage";
import { PRESETS, Preset, StageLight } from "../../shared/render/lighting";
import { CARD_LIT, setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import type { Expr, FrontOpts, OverInfo, Outfit, Pen, SideOpts } from "../../shared/actor/rig/toon";
import { drawnLight, facing, stand } from "../../shared/actor/rig/stand";
import { drawWalk, poseOf, yawOf } from "../../shared/actor/rig/orient";
import type { P2 } from "../../shared/actor/rig/acting2";
import { Word, changeBlink, idle, moveAt, talkShape } from "../../shared/actor/acting";
import { HandCard, drawArm } from "../../shared/props/hold";
import { ROSHAN_TOAST as ROSHAN, ROSHAN_SEED } from "../../shared/roshan";
import { WORDS } from "./beats";
import { materials, paintAll } from "./mats";
import { NEXT, NEXT_SEED, curlers, teeArm } from "./people";
import { buildPlace, loadTown } from "./place";
import { BLUE, Bits, Dust, Ghosts, RED, Slice, bird, butterDish, chair, glint, jam, jamPen, knife, ladder, lowTable, mug, plate, squash, tallTable } from "./props";
import { BACK_UP, COMES, COOK, DEMO, DRY, DRY_Z, FOOT_Y, HERS, HIS, HOUSE, KITCHEN, LAST, LAWN, LEAVE, LOW, NINE, OPEN, PEN, SLICE, SLIP, SPIN, SPIN_T, TIP, TOP, TOTAL, UP_AT, V3, WIN, WOBBLE, at, c01, cam as camOf, fallT, landX, lp, mix3, pictureAt, shutterAt, slide, sm, standZ } from "./story";

export const TOAST_FRAMES = TOTAL;
const unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; }, add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
type Mood = "day" | "morning"; const MOODS: Mood[] = ["day", "morning"], P = PRESETS, NEW_DAY = at(17) - 3;
const SUN: Record<Mood, V3> = { day: unit([-0.6, 0.62, 0.45]), morning: unit([-0.82, 0.3, 0.42]) };
const SKY: Record<Mood, Preset> = {
  day: { ...P.day, sun: { ...P.day.sun, col: "#fff0d6" } },
  morning: { ...P.golden, sun: { col: "#ffc48a", I: 3.5, el: 17 }, sky: { ...P.golden.sky, zen: "#6f97d8", mid: "#f6bd9c", hor: "#ffe2ae", clouds: 0.7 }, env: { ...P.golden.env, out: 1.12 } },
};
const WS: (Word & { line: number })[] = WORDS.map((w) => ({ w: w.w, s: (w.f + 1) / 30, e: w.e / 30, line: w.line })), quote = (line: number, a: number, b: number) => WS.filter((w) => w.line === line).slice(a, b + 1);
const Q = { ask: quote(4, 0, 4), not: quote(4, 5, 6), butter: quote(7, 0, 2), heavy: quote(7, 5, 6), isnt: quote(12, 6, 9), no: quote(12, 10, 10), pass: quote(18, 0, 2) };
/** the expression on each beat, with a blink across every change */
const face = (f: number, steps: [number, Expr][]) => { let e = steps[0][1]; for (const [x, v] of steps) if (f >= x) e = v; return { expr: e, blink: changeBlink(f, steps.slice(1).map(([x]) => x)) }; };
/** turned toward `to`, but cheated k of the way toward the lens, so that the face stays readable */
const cheat = (cam: THREE.Camera, p: V3, to: [number, number], k: number): [number, number] => { const c = facing(p, cam.position.toArray() as V3), x = to[0] + c[0] * k, z = to[1] + c[1] * k, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
/** the pen's way over the slice: two dots, then the smile (x, z from the middle) */
const penAt = (f: number): { x: number; z: number; up: number; k: number } => { const e = c01((f - PEN.eyes) / 14), s = c01((f - PEN.smile) / (PEN.done - PEN.smile)), a = lp(0.35, Math.PI - 0.35, sm(s)); if (f < PEN.smile - 5) { const r = sm((e - 0.35) / 0.4); return { x: lp(-0.038, 0.038, r), z: -0.03, up: 0.03 * Math.abs(Math.cos(e * Math.PI * 1.5)), k: e < 0.2 ? 0 : e < 0.75 ? 0.05 : 0.15 }; } return { x: -0.062 * Math.cos(a), z: 0.012 + 0.05 * Math.sin(a), up: 0.02 * (1 - sm((f - PEN.smile + 5) / 5)) + 0.09 * sm((f - PEN.done) / 6), k: 0.2 + 0.8 * sm(s) }; };
/** the stages of a fall that stay hanging in the air: every eighth of a turn */
const STAGES = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4 + 0.02);

export const toastWorld = async (load?: Parameters<typeof loadTown>[0]): Promise<StageWorld> => {
  const kit = await loadTown(load), root = new THREE.Group(), mt = materials(paintAll()), place = buildPlace(mt, root, kit), L = Object.fromEntries(MOODS.map((k) => [k, new StageLight(root, SKY[k], SUN[k])])) as Record<Mood, StageLight>;
  // furniture
  const tall = tallTable(root, mt, RED, HIS), tall2 = tallTable(root, mt, BLUE, HERS), lad = ladder(root, mt, HIS), lad2 = ladder(root, mt, HERS), low = lowTable(root, mt, RED, LAWN), kit0 = lowTable(root, mt, BLUE, [KITCHEN[0], 0.018, KITCHEN[2]]); void low; chair(root, mt, "#fff3dc", [LAWN[0] - 0.35, 0, LAWN[2] - 0.95], 0.35); chair(root, mt, "#3f74c9", [KITCHEN[0] - 0.95, 0.018, KITCHEN[2] - 0.15], 1.3);
  // breakfast
  const top: V3 = [0, TOP, 0], kt: V3 = [KITCHEN[0], LOW + 0.018, KITCHEN[2]], put = (g: THREE.Group, p: V3, yaw = 0) => { g.position.set(...p); g.rotation.y = yaw; return g; };
  put(plate(root, mt), add(top, [0, 0, -0.02])); const tea = mug(root, mt, "#17838a"), dish = butterDish(root, mt); put(jam(root, mt), add(top, [-0.2, 0, 0.21]), 0.3);
  put(plate(root, mt), [LAWN[0], LOW, LAWN[2]]); put(jam(root, mt), [LAWN[0] - 0.3, LOW, LAWN[2] + 0.12], 0.2);
  const pl2 = plate(root, mt, "#ef5b4c"), tea2 = mug(root, mt, "#ff8fc0"), jam2 = jam(root, mt), blade = knife(root, mt), pen = jamPen(root, mt);
  // toast
  const nine = NINE.map((_, i) => new Slice(root, mt, "butter", i)), sq9 = NINE.map((_, i) => squash(root, mt, i + 3)), last = new Slice(root, mt, "butter", 1), hers = new Slice(root, mt, "butter", 4), dry = new Slice(root, mt, "face"), demo = new Slice(root, mt, "butter", 1), sqHers = squash(root, mt, 21), sqDemo = squash(root, mt, 27), ghosts = new Ghosts(root, mt, 8), fresh = new Slice(root, mt, "butter", 6);
  const dust = new Dust(root), drops = new Bits(root, mt, "butter", 60, [1, 0.62, 0.05], new THREE.SphereGeometry(0.5, 8, 6)), crumbs = new Bits(root, mt, "crust", 80, [0.42, 0.2, 0.06]), star = glint(root, mt), robin = bird(root, mt);
  // people
  const him = new LitCard(root, 2.4), her = new LitCard(root, 2.4), himH = new HandCard(root, 0.36), herH = new HandCard(root, 0.16), cards = [him, her, himH.card, herH.card], WHITE = new THREE.Color("#ffffff"), PALE = new THREE.Color("#fff3d8"), GRASSY = new THREE.Color("#e9efcf");
  const nineAt = (i: number): V3 => [LAWN[0] + NINE[i][0], SLICE.th / 2 + 0.008, LAWN[2] + NINE[i][1]];

  const frame = (moment: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): StageFrame => {
    const f = Math.floor(moment + 1e-6), t = f / 30, c = camOf(moment), id = pictureAt(f), S = (line: number, n = 0) => at(line, n), day2 = f >= NEW_DAY, mood: Mood = day2 ? "morning" : "day";
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // ---------------- the light ----------------
    for (const k of MOODS) L[k].sun.visible = L[k].sky.visible = L[k].bounce.visible = k === mood;
    const l = L[mood], F = c.focus, seen = 2 * Math.hypot(c.pos[0] - F[0], c.pos[1] - F[1], c.pos[2] - F[2]) * Math.tan((c.fov * Math.PI) / 360), sun = l.sunDir, cl = l.apply(scene, cam, { place: "out", shadow: { c: [F[0], Math.max(0.8, F[1] * 0.85), F[2]], r: Math.max(3.6, Math.min(9.5, 2.6 + 0.7 * seen)) } }, { expo: 1.06 });
    { const q = day2 ? 0.92 : 0.86, dim = (v: V3): V3 => [v[0] * q, v[1] * q, v[2] * q]; setCardLight({ amb: dim(cl.amb), sun: dim(cl.sun), ground: dim(cl.ground) }); } /* full light clipped the red out of the mustard shirt and the skin */ CARD_LIT.uFaceFloor.value = day2 ? 0.74 : 0.78;

    // ---------------- the furniture and what stands on it ----------------
    const rock = (g: number, s: number) => 0.0055 * Math.sin(g * 0.21 + s) + 0.032 * sm((g - WOBBLE + 5) / 5) * Math.exp(-Math.max(0, g - WOBBLE - 6) / 15) * Math.sin((g - WOBBLE) * 0.62), w1 = rock(f, 0), w2 = 0.006 * Math.sin(f * 0.19 + 2);
    lad.rotation.z = w1; tall.rotation.z = -0.12 * w1; lad2.rotation.z = w2; lad2.visible = tall2.visible = day2; kit0.visible = !day2;
    const ME: V3 = [HIS[0] - FOOT_Y * Math.sin(w1), FOOT_Y, standZ], SHE2: V3 = [HERS[0] - FOOT_Y * Math.sin(w2), FOOT_Y - 0.04, HERS[2] + standZ]; // HERS z is the middle of her table
    place.openWindow(day2 ? 0 : sm((f - OPEN.a) / (OPEN.b - OPEN.a)));
    cards.forEach((k) => (k.visible = false)); for (const s of [...nine, last, hers, dry, demo, fresh]) s.g.visible = false; sq9.forEach((g) => (g.visible = false)); sqHers.visible = sqDemo.visible = blade.visible = pen.visible = star.visible = robin.g.visible = false; ghosts.hide(); dust.begin(); drops.begin(); crumbs.begin();
    put(tea, add(top, [0.34, 0, -0.21]), 0.5); put(dish, add(top, [-0.34, 0, -0.1]), 0.25); put(pl2, day2 ? [HERS[0], TOP, HERS[2] - 0.02] : add(kt, [-0.26, 0, 0.02])); put(tea2, day2 ? [HERS[0] + 0.32, TOP, HERS[2] - 0.16] : add(kt, [0.0, 0, -0.2]), 0.4); put(jam2, day2 ? [HERS[0] + 0.22, TOP, HERS[2] + 0.2] : add(kt, [-0.02, 0, 0.2]), -0.2);

    const light = drawnLight(cam, sun);
    /** a person seen from the front, the back or the side. l, r = world points for the screen-left and the screen-right hand. cut = nothing of the drawing below this height (a window sill) */
    type Who = { front?: FrontOpts; side?: SideOpts; l?: V3; r?: V3; bendL?: 1 | -1; bendR?: 1 | -1; ahead?: number; cut?: number; floor?: boolean };
    const who = (k: LitCard, hc: HandCard, o: Outfit, seed: number, p: V3, to: [number, number], a: Who = {}) => {
      const kind = poseOf(yawOf(cam, p, to)), hands = !!(a.l || a.r); let inf: OverInfo | null = null; const over: FrontOpts["over"] = (g, i, y) => { if (y === "body") inf = i; if (o === NEXT && kind.kind !== "back") curlers(g, i, y); a.front?.over?.(g, i, y); };
      const wrap = a.cut === undefined ? k : ({ draw: (fn: (g: Pen) => void) => k.draw((g) => { fn(g); g.g.clearRect(-50, 975 - (a.cut! - p[1]) / 0.00216, 800, 1400); }), place: k.place.bind(k), set visible(v: boolean) { k.visible = v; } } as unknown as LitCard);
      stand({ cam, sun, card: wrap, outfit: o, seed, t, at: p, to, act: { front: { ...a.front, noArms: hands || a.front?.noArms, over }, side: a.side } });
      if (!a.floor) { k.pool.visible = false; k.cores.forEach((x) => (x.visible = false)); }
      if (!hands || !inf || kind.kind === "side") return kind; const i = inf as OverInfo; hc.ahead = a.ahead ?? 0.16; hc.begin(cam, p); const len = 199 * 1.12;
      hc.draw((g) => { for (const n of [0, 1] as const) { const h = n ? a.r : a.l, s0 = hc.from(i.sh[n]) as P2, sg = n ? 1 : -1; if (o === ROSHAN) teeArm(g, i, s0, h ? hc.see(h) : [s0[0] + sg * 26, s0[1] + 176], { len: h ? len : 199, side: ((n ? a.bendR : a.bendL) ?? (h ? sg : -sg)) as 1 | -1 }); else if (h) drawArm(g, i, s0, hc.see(h), { side: (n ? a.bendR : a.bendL) ?? (sg as 1 | -1), len }); else if (a.cut === undefined) drawArm(g, i, s0, [s0[0] + sg * 26, s0[1] + 176], { side: -sg as 1 | -1, len: 199 }); } if (a.cut !== undefined) g.g.clearRect(-50, hc.see([p[0], WIN.y0 - 0.01, HOUSE.z + 0.18])[1], 800, 1600); }, sun); return kind; };

    // ================= the man at his table =================
    const EDGE0 = 0.36, on: V3 = add(top, [0, 0.03, -0.02]), lastP = (): { p: V3; a: number } => { // the last slice: on the plate, carried to the edge, nudged, gone
      if (f < LAST.set) return { p: on, a: 0 }; const u = c01((f - LAST.set - 4) / 24), e = sm(u), y = SLICE.th / 2 + 0.002; if (f < LAST.nudge) return { p: [lp(on[0], EDGE0, e), lp(on[1], TOP + y, e) + 0.07 * Math.sin(Math.PI * e), lp(on[2], 0.02, e)], a: 0 };
      return slide(HIS, TOP, { slide: (f - LAST.nudge) / (LAST.go - LAST.nudge), tip: (f - LAST.tip) / (LAST.go - LAST.tip), x0: EDGE0 }, fallT(f)); };
    const upstairs = f >= S(3) - 2 && f < LEAVE + 12, again = f >= BACK_UP.a - 2 && !day2;
    { // his slice
      const settle = f >= LAST.land && !day2; let q = lastP(); if (settle) { const u = f - LAST.land, a0 = TIP + SPIN * SPIN_T, k = sm(u / 7); q = { p: [landX, SLICE.th / 2 + 0.006 + 0.07 * Math.abs(Math.sin((Math.PI * u) / 8)) * Math.exp(-u / 6) * (u < 16 ? 1 : 0), 0.02], a: lp(a0, 2 * Math.PI, k) }; } if (day2) q = { p: on, a: 0 };
      last.set(q.p, q.a); last.drawn(f < S(3) ? lp(0.1, 1, sm(f / 160)) : 1);
      if (id.startsWith("whole") && f < LAST.land + 5) STAGES.forEach((a, i) => { const T = (a - TIP) / (SPIN * SPIN_T); if (i === 0 || T < 0 || T > fallT(f) - 0.035) return; const g = slide(HIS, TOP, { slide: 1, tip: 1 }, T); ghosts.put(i, g.p, g.a); });
      if (settle) { dust.burst(cam, f, LAST.land, [landX, 0, 0.05], { n: 8, r: 0.3, size: 0.2, life: 16, up: 0.1, col: GRASSY, seed: 5 }); crumbs.spray(f, LAST.land, [landX, 0, 0.02], { n: 16, v: 0.5, up: 1.3, size: 0.014, seed: 9, until: NEW_DAY }); const g = f - LAST.land - 9; if (g >= 0 && g < 18) { star.visible = true; star.position.set(landX + 0.04, 0.1, 0.05); star.quaternion.copy(cam.quaternion); star.rotateZ(g * 0.05); star.scale.setScalar(0.085 * Math.sin((Math.PI * (g + 1)) / 19)); } }
    }
    { const toHer: [number, number] = facing(ME, day2 ? SHE2 : UP_AT), look = f >= S(3, 6) - 2 && !day2, turn = sm((f - S(3, 6) + 2) / 8); let to: [number, number], a: Who; const mirrorLean = 60 * w1;
      const spread = Math.sin(f * 0.34), chew = (["small", "shut", "small", "shut"] as const)[Math.floor(f / 5) % 4], hold: V3 = [on[0] - 0.125, TOP + 0.075, 0.02], kn: V3 = [0.13 + 0.05 * spread, TOP + 0.105 + 0.008 * Math.cos(f * 0.68), 0.0];
      if (day2) { // next morning: he butters, she asks, and the dish goes across
        const k = sm((f - S(18, 2)) / 22), g: V3 = mix3([-0.2, TOP + 0.1, 0.0], [0.66, TOP + 0.26, 0.05], k), d: V3 = k > 0 ? add(g, [0.1, -0.035, 0]) : add(top, [0.14, 0, 0.19]), reach = sm((f - S(18) + 2) / 14); void g; const dishP: V3 = mix3(add(top, [0.33, 0, 0.1]), [0.76, TOP + 0.2, 0.12], k); put(dish, dishP, 0.1); void d;
        const hR: V3 = mix3([0.12 + 0.05 * spread, TOP + 0.105, 0.0], add(dishP, [-0.115, 0.012, 0.03]), reach); to = cheat(cam, ME, [lp(0, 0.9, sm((f - S(18)) / 8)), 1], 0.7); a = { ahead: 0.4, l: hold, r: hR, front: { ...face(f, [[-9, "neutral"], [S(18, 2), "smile_closed"], [S(18, 4), "smile"]]), look: f > S(18) + 2 ? 0.8 : 0, tilt: 3 * reach, headTilt: -3 * reach, talk: f < S(18) - 6 ? chew : null } }; if (reach < 0.1) { blade.visible = true; blade.position.set(...add(hR, [0, -0.01, 0.02])); blade.rotation.set(0, 0.15, 0.25); }
      } else if (id === "noNo" || (id === "back" || id === "back~in") || (id === "last" && f < LAST.set - 4)) { // tea
        const no = S(12, 10), sip = sm((f - no - 13) / 8) * (1 - sm((f - S(13, 1)) / 10)), down = sm((f - LAST.set + 26) / 14), free = sm((f - LAST.set + 13) / 9), m: V3 = mix3(mix3([0.08, TOP + 0.25, -0.2], [0.16, TOP + 0.47, -0.2], sip), [0.34, TOP + 0.055, -0.21], down); put(tea, add(m, [0, -0.055, 0]), lp(0.2, 0.5, down)); tea.rotation.z = 0.35 * sip; to = cheat(cam, ME, toHer, 1.1); a = { ahead: 0.36, r: mix3(add(m, [0.05, 0.0, 0.03]), add(on, [0.12, 0.03, 0.05]), free), l: mix3([on[0] - 0.2, TOP + 0.05, 0.02], add(on, [-0.12, 0.03, 0.05]), free), front: { ...face(f, [[-9, "neutral"], [no + 14, "smile_closed"], [S(13) + 4, "neutral"]]), talk: talkShape(Q.no, t), look: 0.6, headTilt: -3 * sip } };
      } else if (f >= LAST.set - 4 || id === "last") { // both hands on the last slice, the nudge, and then he only looks
        const q = lastP().p, push = f >= LAST.hands, off = sm((f - LAST.go) / 9), gone = f >= LAST.go, down = sm((f - LAST.tip) / 12); const near: V3 = gone ? mix3([0.36, TOP + 0.06, 0.06], [0.2, TOP + 0.045, 0.1], off) : push ? add(q, [-0.15 - 0.03 * (1 - sm((f - LAST.hands) / 6)) + 0.03 * sm((f - LAST.nudge + 3) / 4), 0.03, 0.04]) : add(q, [0.12, 0.03, 0.05]), hl: V3 = push ? mix3(add(q, [-0.13, 0.03, 0]), [-0.2, TOP + 0.05, 0.05], sm((f - LAST.hands) / 10)) : add(q, [-0.12, 0.03, 0.05]);
        to = cheat(cam, ME, [0.9, 0.55], 1.0); a = { ahead: 0.4, r: near, l: hl, front: { ...face(f, [[-9, "neutral"], [LAST.nudge - 3, "stern"], [LAST.go + 3, "neutral"], [LAST.go + 22, "doubt"]]), look: 0.9, tilt: 9 * down, headTilt: 5 * sm((f - LAST.set) / 10) + 9 * down } };
      } else { // he butters. The ladder wobbles and he does not mind
        const ask = id === "no", talk = talkShape(Q.not, t) ?? (f < S(3) && Math.floor(f / 40) % 2 === 0 ? chew : null), stop = look ? turn : 0; to = f < S(3) - 2 ? cheat(cam, ME, [0.05, 1], 0.5) : cheat(cam, ME, toHer, lp(2.6, ask ? 1.0 : 0.75, turn)); const kk: V3 = mix3(kn, [0.17, TOP + 0.12, 0.02], stop);
        a = { ahead: 0.4, l: hold, r: kk, front: { ...face(f, [[-9, "neutral"]]), talk, look: f < S(3) ? 0.1 * Math.sin(f * 0.05) : 0.7 * turn, tilt: -mirrorLean * 1.6, headTilt: mirrorLean * 1.3 + (ask ? 4 * Math.sin((f - S(4, 5)) * 0.35) * sm((f - S(4, 5) + 3) / 5) * (1 - sm((f - S(4, 6) - 8) / 6)) : 0) } }; blade.visible = true; blade.position.set(...add(kk, [0, -0.012, 0.015])); blade.rotation.set(0, 0.12, 0.3 * (1 - stop)); }
      who(him, himH, ROSHAN, ROSHAN_SEED, ME, to, a); }

    // ================= the neighbour =================
    const sillY = WIN.y0 - 0.02, rest = (s: number): V3 => [UP_AT[0] + s * 0.26, WIN.y0 + 0.075, HOUSE.z + 0.1];
    if (upstairs) {
      const k = sm((f - OPEN.a) / (OPEN.b - OPEN.a)), up = sm((f - S(3) + 6) / 9), drop = sm((f - LEAVE) / 10), p: V3 = [UP_AT[0] + 0.15 * drop, UP_AT[1] - 0.5 * (1 - up) - 1.1 * drop, UP_AT[2] - 0.1 * drop], ww = (WIN.b - WIN.a) / 2, th = 2.72 * k, ed = (s: number): V3 => [s < 0 ? WIN.a + ww * Math.cos(th) - 0.05 : WIN.b - ww * Math.cos(th) + 0.05, 3.42, HOUSE.z + 0.02 + ww * Math.sin(th)], free = sm((k - 0.3) / 0.35), ask = sm((f - S(4, 1)) / 6) * (1 - sm((f - S(5) + 6) / 8)), dn = sm((f - S(5, 1)) / 10) * (1 - sm((f - S(7) + 12) / 4)), th1 = sm((f - S(7) + 3) / 6), hv = sm((f - S(7, 5) + 5) / 6), wg = Math.sin((f - S(7, 5)) * 0.42) * hv;
      const hl: V3 = mix3(mix3(ed(-1), rest(-1), free), [UP_AT[0] - 0.33, 3.3 + 0.045 * wg, HOUSE.z + 0.16], hv), hr: V3 = mix3(mix3(mix3(ed(1), rest(1), free), [UP_AT[0] + 0.34, 3.3, HOUSE.z + 0.16], ask), [UP_AT[0] + 0.32, 3.34 - 0.045 * wg, HOUSE.z + 0.16], th1);
      const to = cheat(cam, p, dn > 0.5 ? [-0.75, 0.65] : facing(p, ME), dn > 0.5 ? 0.9 : 0.8); if (drop < 0.98) who(her, herH, NEXT, NEXT_SEED, p, to, { ahead: 0.2, cut: sillY, l: drop > 0.05 ? undefined : hl, r: drop > 0.05 ? undefined : hr, front: { ...face(f, [[-9, "neutral"], [S(3, 6), "wow"], [S(4) - 2, "doubt"], [S(4, 6), "neutral"], [S(5, 1), "stern"], [S(5, 3) + 6, "wow"], [S(7) - 3, "smug"], [S(7, 3), "smile_closed"], [S(7, 5) - 2, "smug"]]), noArms: drop > 0.05, talk: talkShape(Q.ask, t) ?? talkShape(Q.butter, t) ?? talkShape(Q.heavy, t), look: dn > 0.3 ? -0.6 : -0.8, headTilt: 14 * dn - 4 * ask - 4 * th1 * Math.sin((f - S(7)) * 0.2) + 3 * wg, tilt: 6 * dn, shoulders: 0.3 * ask } }); }
    if (again) { // back at the window with the evidence; later she leans out to watch
      const up = sm((f - BACK_UP.a) / 9), pant = Math.exp(-Math.max(0, f - BACK_UP.b) / 26), hp = Math.sin(f * 0.75) * pant, p: V3 = [UP_AT[0], UP_AT[1] - 0.95 * (1 - up) + 0.012 * hp, UP_AT[2]], hold = sm((f - BACK_UP.a - 5) / 9) * (1 - sm((f - S(13, 3)) / 8)), out = sm((f - LAST.set) / 14), down = sm((f - LAST.tip) / 12), hr: V3 = mix3(rest(1), [UP_AT[0] + 0.12, 3.17 + 0.01 * hp, HOUSE.z + 0.17], hold);
      const q: V3 = [p[0] - 0.12 * out, p[1] + 0.02 * out, p[2] + 0.1 * out], to = cheat(cam, q, facing(q, f >= LAST.set ? [0.6, 0, 0.2] : ME), f >= LAST.set ? 0.8 : 0.9); if (hold > 0.02) dry.show(add(hr, [0.0, 0.115, 0.03]), cam, -0.12);
      who(her, herH, NEXT, NEXT_SEED, q, to, { ahead: 0.2, cut: sillY, l: rest(-1), r: hr, front: { ...face(f, [[-9, "wow"], [S(12, 5), "nervous"], [S(12, 6) - 3, "grump"], [S(13), "stern"], [LAST.set, "doubt"], [LAST.nudge, "wow"], [LAST.land + 4, "shock"]]), talk: talkShape(Q.isnt, t) ?? (f < S(12, 6) - 6 && Math.floor(f / 5) % 2 ? "wide" : null), breath: 1.8 * hp, shoulders: 0.35 * Math.abs(hp), look: -0.8, headTilt: 3 * hp + 6 * out + 8 * down, tilt: 3 * out + 6 * down } }); }
    const cooking = !upstairs && !again && !day2 && f > S(5) ? true : f >= LEAVE + 10 && f < BACK_UP.a - 2;
    if (cooking || (f >= COMES.a && f < BACK_UP.a - 2)) {
      const walk = moveAt([COOK[0] + 1.35, COOK[1], COOK[2] - 0.12], COOK, COMES.a - 8, COMES.b, 0.2);
      if (f < COMES.b) { const w = drawWalk({ cam, card: her, outfit: NEXT, seed: NEXT_SEED, light, key: "toCook", posAt: walk, f0: COMES.a - 8, f1: COMES.b, f, stride: 0.72, idle: idle(t, NEXT_SEED), act: (o) => ({ front: { expr: "smug", over: o.kind === "back" ? undefined : curlers }, side: { expr: "smug" } }) }); her.visible = true; her.place(w.at, cam, sun, { scale: w.scale, mirror: w.mirror }); }
      else { const tb = kt[1], s1 = f < S(10) - 2, push = s1 ? sm((f - SLIP.slide + 6) / 16) : sm((f - DRY.slide + 4) / 10), sx = KITCHEN[0] + 0.2, seenIt = s1 ? sm((f - SLIP.tip) / 7) : sm((f - DRY.tip) / 6), sipU = s1 ? sm((f - COMES.b - 4) / 10) * (1 - sm((f - SLIP.tip) / 8)) : 0, m: V3 = mix3(add(kt, [-0.12, 0.05, -0.12]), [KITCHEN[0] - 0.1, 1.2, KITCHEN[2] - 0.28], sipU); if (s1) put(tea2, add(m, [0, -0.05, 0]), 0.2);
        const pn = penAt(f), penP: V3 = [sx + pn.x, tb + SLICE.th + 0.006 + pn.up, KITCHEN[2] + 0.02 + pn.z], drawing = !s1 && f < DRY.slide - 2, hr: V3 = s1 ? [sx + 0.02 + 0.15 * push - 0.1 * seenIt, tb + 0.06, KITCHEN[2] - 0.13] : drawing ? add(penP, [0.03, 0.095, 0.0]) : [sx + 0.02 + 0.2 * push - 0.1 * seenIt, tb + 0.06, KITCHEN[2] - 0.13], hl: V3 = s1 ? add(m, [-0.04, 0.01, 0.02]) : [COOK[0] - 0.33, tb + 0.05, KITCHEN[2] - 0.12];
        if (drawing) { pen.visible = true; pen.position.set(...penP); pen.rotation.set(0.35, 0, -0.35); }
        const look = s1 ? sm((f - SLIP.tip) / 6) : f >= DRY.tip ? 1 : 0.4, sad = f > SLIP.land && s1 ? sm((f - S(9, 1)) / 8) : 0; who(her, herH, NEXT, NEXT_SEED, COOK, cheat(cam, COOK, [0.25, 1], 0.6), { floor: true, ahead: drawing ? 0.82 : 0.5, l: hl, r: hr, front: { ...face(f, s1 ? [[-9, "smug"], [S(8, 8), "smile_closed"], [SLIP.tip, "wow"], [SLIP.land + 4, "shock"], [S(9, 1) + 6, "grump"], [S(9, 2) + 8, "stern"]] : [[-9, "scheme"], [DRY.tip, "smug"], [DRY.land, "shock"], [S(11, 4), "wow"], [S(11, 5) + 6, "grump"]]), look: 0.9 * look, headTilt: 7 * look + 5 * sad + (drawing ? 9 : 0) - 4 * sipU, tilt: 4 * look + (drawing ? 6 : 0) } }); } }

    // ================= toast everywhere =================
    if (!id.startsWith("hook") || true) for (let i = 0; i < 9; i++) { if ((i === 0 && id.startsWith("whole")) || (i < 4 && id.startsWith("half"))) continue; /* the picture of the slide keeps its foreground free */ const p = nineAt(i); nine[i].set(p, Math.PI, NINE[i][2]); sq9[i].visible = true; sq9[i].position.set(p[0], 0.004, p[2]); sq9[i].rotation.y = NINE[i][2] * 2; }
    { // her two slices
      const c0: V3 = [KITCHEN[0], 0.018, KITCHEN[2]], floorP = (dz: number, s: number): V3 => [KITCHEN[0] + landX, 0.018 + SLICE.th / 2 + 0.008, KITCHEN[2] + 0.02 + dz + 0 * s]; const fall = (land: number, dz: number, sl: Slice, flat: number) => { const u = f - land; if (u < 0) { const h = Math.min(0.9, (0.5 * 9.8 * ((-u) / 30) ** 2 + (2.9 * -u) / 30)); sl.set(add(floorP(dz, 0), [-0.02 * -u, h, 0]), Math.PI - 0.16 * -u); } else { const hop = u < 9 ? 0.05 * Math.sin((Math.PI * u) / 9) : u < 14 ? 0.014 * Math.sin((Math.PI * (u - 9)) / 5) : 0; sl.set(add(floorP(dz, 0), [0, hop, 0]), Math.PI + (hop ? 0.35 * Math.sin((Math.PI * u) / 9) * (u < 9 ? 1 : 0) : 0), flat); } };
      if (!day2) { if (f < SLIP.gone) { const q = slide(c0, LOW, { slide: (f - SLIP.slide) / (SLIP.gone - SLIP.slide), tip: (f - SLIP.tip) / (SLIP.gone - SLIP.tip) }, 0); hers.set(q.p, q.a); } else if (f < SLIP.cut) { const u = (f - SLIP.gone) / 30; const q = slide(c0, LOW, { slide: 1, tip: 1 }, Math.min(1, u / 0.39)); hers.set(q.p, q.a); } else { fall(SLIP.land, 0, hers, 0); if (f >= SLIP.land) { const k = sm((f - SLIP.land + 1) / 4); sqHers.visible = true; sqHers.position.set(KITCHEN[0] + landX, 0.02, KITCHEN[2] + 0.02); sqHers.scale.set(lp(0.6, 1.12, k), 1, lp(0.6, 1.12, k)); } }
        drops.spray(f, SLIP.land, [KITCHEN[0] + landX, 0.022, KITCHEN[2] + 0.02], { n: 26, v: 1.0, up: 2.0, size: 0.026, seed: 3, until: BACK_UP.a }); crumbs.spray(f, SLIP.land, [KITCHEN[0] + landX, 0.02, KITCHEN[2] + 0.02], { n: 16, v: 0.8, up: 1.4, size: 0.015, seed: 13, until: BACK_UP.a }); dust.burst(cam, f, SLIP.land, [KITCHEN[0] + landX, 0.02, KITCHEN[2] + 0.05], { n: 7, r: 0.3, size: 0.16, life: 13, up: 0.08, col: PALE, seed: 31 });
        if (f >= S(10) - 2 && f < BACK_UP.a - 2) { const k = penAt(f).k, c1: V3 = [KITCHEN[0], 0.018, KITCHEN[2]]; dry.drawn(f >= PEN.done ? 1 : k); if (f < DRY.land - 3) { const q = slide(c1, LOW, { slide: (f - DRY.slide) / (DRY.land - DRY.slide), tip: (f - DRY.tip) / (DRY.land - DRY.tip) }, 0); dry.set(q.p, q.a); } else fall(DRY.land, DRY_Z, dry, 0.5); } else dry.drawn(1);
        crumbs.spray(f, DRY.land, [KITCHEN[0] + landX, 0.02, KITCHEN[2] + 0.02 + DRY_Z], { n: 24, v: 0.9, up: 1.6, size: 0.016, seed: 17, until: BACK_UP.a }); dust.burst(cam, f, DRY.land, [KITCHEN[0] + landX, 0.02, KITCHEN[2] + 0.05 + DRY_Z], { n: 7, r: 0.3, size: 0.16, life: 13, up: 0.08, col: PALE, seed: 33 }); }
      else fresh.set([HERS[0], TOP + 0.03, HERS[2] - 0.02], 0); }
    if (id.startsWith("half")) { // the same slide at the normal table: half a turn, and there is the ground
      const T = (f - DEMO.go) / (DEMO.land - DEMO.go), u = f - DEMO.land; if (u < 0) { const q = slide(LAWN, LOW, { slide: (f - DEMO.slide) / (DEMO.go - DEMO.slide), tip: (f - DEMO.tip) / (DEMO.go - DEMO.tip) }, Math.max(0, T)); demo.set(q.p, q.a); } else { const hop = u < 8 ? 0.045 * Math.sin((Math.PI * u) / 8) : 0; demo.set([LAWN[0] + landX, SLICE.th / 2 + 0.008 + hop, LAWN[2] + 0.02], Math.PI); sqDemo.visible = true; sqDemo.position.set(LAWN[0] + landX, 0.004, LAWN[2] + 0.02); sqDemo.scale.setScalar(lp(0.6, 1.1, sm((u + 1) / 4))); }
      STAGES.forEach((a, i) => { const q = (a - TIP) / SPIN; if (i === 0 || q < 0 || q > 0.95 || q > T - 0.06) return; const g = slide(LAWN, LOW, { slide: 1, tip: 1 }, q); ghosts.put(i, g.p, g.a); }); drops.spray(f, DEMO.land, [LAWN[0] + landX, 0.01, LAWN[2] + 0.02], { n: 18, v: 0.8, up: 1.7, size: 0.024, seed: 23, until: NEW_DAY }); dust.burst(cam, f, DEMO.land, [LAWN[0] + landX, 0, LAWN[2] + 0.05], { n: 7, r: 0.3, size: 0.18, life: 14, up: 0.1, col: GRASSY, seed: 35 }); }

    // ================= next morning: she is up here too =================
    if (day2) { const ask = sm((f - S(18) + 5) / 7), k = sm((f - S(18, 2)) / 22), dishP: V3 = mix3(add(top, [0.33, 0, 0.1]), [0.76, TOP + 0.2, 0.12], k), sp = Math.sin(f * 0.31 + 1), hl: V3 = mix3([HERS[0] - 0.13, TOP + 0.075, HERS[2] + 0.02], mix3([HERS[0] - 0.46, TOP + 0.24, HERS[2] - 0.1], add(dishP, [0.13, 0.01, 0.04]), 0.5 * k), ask), hr: V3 = [HERS[0] + 0.27, TOP + 0.09, HERS[2] + 0.03 * sp];
      who(her, herH, NEXT, NEXT_SEED, SHE2, cheat(cam, SHE2, [lp(0, -0.9, ask), 1], 0.7), { ahead: 0.4, l: hl, r: hr, front: { ...face(f, [[-9, "neutral"], [S(17, 5), "smile_closed"], [S(18) - 6, "neutral"], [S(18, 3) + 4, "smile_closed"]]), talk: talkShape(Q.pass, t), look: -0.8 * ask, headTilt: -3 * ask, tilt: -3 * ask } }); }

    // ================= the robin: at breakfast, off when the ladder shakes, back for the toast =================
    const seat: V3 = [-0.43, TOP, 0.22], off = f - WOBBLE; if (f < WOBBLE + 34) { const u = c01(off / 34); robin.set(off < 0 ? add(seat, [0, 0.03 * Math.max(0, Math.sin(f * 0.45)) * (f % 46 > 30 ? 1 : 0), 0]) : [seat[0] - 2.2 * u, seat[1] + 1.7 * sm(u) + 0.1, seat[2] - 3.2 * u], off < 0 ? 0.7 + 0.5 * Math.sign(Math.sin(f * 0.13)) : -2.5, off < 0 ? null : f * 1.7); }
    else if (id === "whole~up") { const u = c01((f - LAST.land - 6) / 14), p = mix3([landX - 1.3, 1.1, -0.9], [landX - 0.24, 0, -0.12], 1 - (1 - u) ** 2), peck = u >= 1 ? Math.max(0, Math.sin((f - LAST.land - 20) * 0.55)) : 0; robin.set(p, 1.45, u < 1 ? f * 1.7 : null); robin.g.rotation.x = 0; robin.g.rotation.order = "YXZ"; robin.g.rotation.x = 0.55 * peck; }
    else if (day2) robin.set(add(seat, [0, 0.03 * Math.max(0, Math.sin(f * 0.45)) * (f % 40 > 26 ? 1 : 0), 0]), 0.7 + 0.5 * Math.sign(Math.sin(f * 0.13)), null);
    if (robin.g.visible && id !== "whole~up") robin.g.rotation.x = 0;
    dust.end(); drops.end(); crumbs.end();
    return { dof: { cInf: c.blur, focus: c.focus } };
  };
  return { root, prepare: (gl) => Object.values(L).forEach((x) => x.prepare(gl)), frame, shutter: shutterAt };
};
