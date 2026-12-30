// World logic of "Eight World Leaders, One Dinner Bill" (no React: the headless checks run it too): light, props and acting for every frame.
import * as THREE from "three";
import type { StageFrame, StageWorld } from "../../shared/render/Stage";
import { PRESETS, StageLight } from "../../shared/render/lighting";
import { CARD_LIT, setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import type { Expr, FrontOpts, OverInfo, Pen } from "../../shared/actor/rig/toon";
import { drawnLight, facing } from "../../shared/actor/rig/stand";
import { yawOf } from "../../shared/actor/rig/orient";
import { onCard } from "../../shared/actor/rig/acting2";
import { Word, changeBlink, gestureK, idle, talkShape } from "../../shared/actor/acting";
import { HandCard, drawArm } from "../../shared/props/hold";
import { CAST, castFront } from "../../shared/cast";
import { banana } from "../../shared/cast/primeminister";
import { purse } from "../../shared/cast/duchess";
import { calculator } from "../../shared/cast/president";
import { ROSHAN_LIT, ROSHAN_SEED } from "../../shared/roshan";
import { bodyFront } from "../../shared/actor/rig/toon";
import { WORDS } from "./beats";
import { Confetti, Over, P2, Puffs, apron, both, goblet, snooze, spoon, sparkles, sweat, towel } from "./fx";
import { materials, paintAll } from "./mats";
import { LIGHT, buildPlace } from "./place";
import { Candles, buildBill, buildChair, buildCoupon, buildJar, buildMap, buildPaper } from "./props";
import { BILL0, CALC, CALL, CH, CHEER, COUP, COUPON, CREEP, D, DING, DOOR, DU, DUCK, DUST, EM, FLIP, FLOOR, FREEZE, GASP, GE, HOUSE, HUG, JAR, KG, LAND, MAP, OUT, PASS, PICK, PM, PR, QU, RINGS, SALUTE, SIT, SLIDE, SPIN, STUCK, TH, TOP, TOTAL, V3, WAIT, add, at, billAt, billPos, c01, cam as camOf, lane, lp, mix3, pictureAt, ring, seat, shutterAt, sm } from "./story";

export const BILL_FRAMES = TOTAL;
const WS: (Word & { line: number })[] = WORDS.map((w) => ({ w: w.w, s: (w.f + 1) / 30, e: w.e / 30, line: w.line })), quote = (line: number, a: number, b: number) => WS.filter((w) => w.line === line).slice(a, b + 1);
const Q = { salad: quote(13, 7, 11), split: quote(15, 2, 4), pop: quote(15, 8, 9), house: quote(18, 11, 13) };
const face = (f: number, steps: [number, Expr][]) => { let e = steps[0][1]; for (const [x, v] of steps) if (f >= x) e = v; return { expr: e, blink: changeBlink(f, steps.slice(1).map(([x]) => x)) }; };
/** turned toward `to`, but cheated k of the way toward the lens, so that the face stays readable */
const cheat = (cam: THREE.Camera, p: V3, to: [number, number], k: number): [number, number] => { const c = facing(p, cam.position.toArray() as V3), x = to[0] + c[0] * k, z = to[1] + c[1] * k, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
/** a point beside somebody: x = to his left, y = up, z = in front of him */
const loc = (p: V3, to: [number, number], x: number, y: number, z: number): V3 => [p[0] + to[1] * x + to[0] * z, p[1] + y, p[2] - to[0] * x + to[1] * z];
/** l / r = the hand on the left / right of the picture: a place in the world, null = hanging, left out = the drawing's own arms. ahead: the hands are drawn this much closer to the lens (over the table) */
type Act = { l?: V3 | null; r?: V3 | null; front?: FrontOpts & { hold?: boolean }; over?: Over; item?: (g: Pen, u: number, l: P2, r: P2) => void; ahead?: number; len?: number; /** elbows the other way */ flip?: boolean };
const NERVES: Expr[] = ["worry", "nervous", "stern", "nervous", "neutral", "doubt", "doubt", "nervous"];
/** eight people in one door: [toward -z on the picture's right, height, how far out, lean] */
const PILE: [number, number, number, number][] = []; PILE[QU] = [0.03, 0.2, -0.26, 5]; PILE[CH] = [-0.22, -0.1, -0.17, -9]; PILE[KG] = [0.24, -0.12, -0.15, 10]; PILE[GE] = [-0.25, -0.44, -0.06, -7]; PILE[EM] = [0.22, -0.42, -0.04, 8]; PILE[PM] = [-0.3, -0.78, 0.09, -10]; PILE[DU] = [0.02, -0.8, 0.05, 2]; PILE[PR] = [0.32, -0.76, 0.1, 9];
/** the crowd round the waiter: [x, z] */
const CROWD: [number, number][] = [[-0.56, 2.42], [-0.98, 2.12], [0.32, 1.72], [0.6, 2.44], [-0.36, 1.78], [1.02, 2.1], [0.74, 1.74], [-0.78, 1.72]];

export const billWorld = async (): Promise<StageWorld> => {
  const root = new THREE.Group(), SB = 0.74, mt = materials(paintAll()); buildPlace(mt, root);
  const SUN: V3 = [-0.42, 0.66, -0.62], light0 = new StageLight(root, { ...PRESETS.day, sky: { ...PRESETS.day.sky, clouds: 0.7 } }, SUN, [LIGHT]);
  const cards = CAST.map(() => new LitCard(root, 2.3)), he = new LitCard(root, 2.6), hands = new HandCard(root, 0.5), bill = buildBill(mt), paper = buildPaper(), coupon = buildCoupon(), map = buildMap(), jar = buildJar(mt), chairs = CAST.map(() => buildChair(mt)), candles = new Candles(mt), puffs = new Puffs(root), confetti = new Confetti(root);
  bill.scale.setScalar(SB); candles.g.position.set(0, TOP, 0); root.add(bill, paper, coupon, map, jar, candles.g, ...chairs);
  const hall = new THREE.PointLight("#ffd9a4", 3.4, 5.5, 1.6); hall.position.set(6.6, 2.2, DOOR.z); root.add(hall);

  const frame = (moment: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): StageFrame => {
    const f = Math.floor(moment + 1e-6), t = f / 30, c = camOf(moment), id = pictureAt(f), base = id.split("~")[0], is = (...k: string[]) => k.includes(base), S = at;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.03; cam.far = 300; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    // ---------------- light: the room by day, darker once the candles are out ----------------
    const F = c.focus, dist = Math.hypot(c.pos[0] - F[0], c.pos[1] - F[1], c.pos[2] - F[2]), seen = 2 * dist * Math.tan((c.fov * Math.PI) / 360), sun = light0.sunDir, dim = f >= OUT && f < CREEP ? 0.6 * sm((f - OUT) / 7) : 0;
    const cl = light0.apply(scene, cam, { place: 0, shadow: { c: [F[0], 0.9, F[2]], r: Math.max(3.2, Math.min(7, 1.8 + 0.9 * seen)) } }, { expo: (is("creep", "jam") ? 1.27 : 1.12) * (1 - 0.42 * dim), sky: 0.78 });
    setCardLight({ ...cl, edge: 0 }); CARD_LIT.uFaceFloor.value = 0.86 - 0.16 * dim; hall.visible = is("jam", "creep");
    const FR = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), shown = (p: V3, r = 1.2) => FR.intersectsSphere(new THREE.Sphere(new THREE.Vector3(...p), r));
    [...cards, he].forEach((k) => (k.visible = false)); hands.card.visible = false; paper.visible = coupon.visible = map.visible = jar.visible = false; bill.visible = !is("cheer", "sit", "jar", "loop", "jam"); puffs.begin();
    const light = drawnLight(cam, sun);

    // ---------------- somebody, sitting or standing, seen from anywhere ----------------
    const person = (who: number, p: V3, to: [number, number], a: Act = {}, o: { sit?: boolean; scale?: number; ghost?: boolean } = {}) => {
      if (!shown(add(p, [0, 1.15, 0]))) return; const k = who < 0 ? he : cards[who], sc = o.scale ?? 1, seed = who < 0 ? ROSHAN_SEED : CAST[who].seed, yaw = yawOf(cam, p, to), ay = Math.abs(yaw), rear = ay > 112, turn = rear ? (Math.sign(yaw) * (180 - ay)) / 45 : Math.max(-1.5, Math.min(1.5, yaw / 45)), I = idle(t + who * 1.7, seed), x = a.front ?? {}, reach = !rear && (a.l !== undefined || a.r !== undefined), len = a.len ?? 199;
      let last: OverInfo | null = null; const spots: P2[] = [[0, 0], [0, 0]], see = (v: V3) => onCard(cam, p, v, false, sc) as P2;
      const over: Over = (g, i, y) => { last = i; a.over?.(g, i, y); if (!reach || a.ahead) return; for (const n of [0, 1] as const) { const h = n ? a.r : a.l, s = i.sh[n], sg = n ? 1 : -1, e: P2 = h ? see(h) : [s[0] + sg * 24, s[1] + len * 0.86]; spots[n] = e; if ((h && e[1] < i.chin + 22 * i.u ? "head" : "body") === y) drawArm(g, i, s, e, { side: (sg < 0 ? 1 : -1) as 1 | -1, len: len * 1.1 }); } if (y === "head" && a.item) { a.item(g, i.u, spots[0], spots[1]); for (const n of [0, 1]) if (n ? a.r : a.l) g.ell(spots[n][0], spots[n][1], 6 * i.u, 5.6 * i.u, "#241726", 0); } };
      const opt = { mode: (o.sit ? "rise" : "stand") as FrontOpts["mode"], pose: 0, seat: 0.85, light, turn, headTurn: turn, back: rear, hold: false, ...x, breath: I.breath + (x.breath ?? 0), tilt: I.tilt * 0.5 + (x.tilt ?? 0), headTilt: I.headTilt * 0.5 + (x.headTilt ?? 0), blink: x.blink === -1 ? 0 : Math.max(I.blink, Number(x.blink ?? 0)), noArms: reach, over };
      k.visible = true; k.draw((g) => (who < 0 ? bodyFront(g, ROSHAN_LIT, { ...opt, seed }) : castFront(g, CAST[who], opt))); k.place(p, cam, sun, { scale: sc }); if (o.ghost) { k.pool.visible = k.proxy.visible = false; k.cores.forEach((q) => (q.visible = false)); }
      if (reach && a.ahead && last) { const i = last as OverInfo, d = Math.hypot(cam.position.x - p[0], cam.position.z - p[2]); hands.ahead = Math.min(a.ahead, 0.6 * d); hands.begin(cam, p); const kk = (d - hands.ahead) / d, i2 = { ...i, u: i.u * kk }; hands.draw((g) => { for (const n of [0, 1] as const) { const h = n ? a.r : a.l; if (h) drawArm(g, i2, hands.from(i.sh[n]), hands.see(h), { side: ((n ? -1 : 1) * (a.flip ? -1 : 1)) as 1 | -1, len: len * 1.3 * kk }); } }, sun); }
    };

    // ---------------- the bill, the candles ----------------
    const B = billAt(f), bp = billPos(f); bill.position.set(...bp); bill.rotation.set(0, Math.PI - B.th * D + B.spin, 0); if (f >= SPIN && f < S(15)) { bill.position.y += 0.02 * Math.abs(Math.sin(f * 1.3)); bill.rotation.z = 0.12 * Math.sin(f * 0.8); } if (is("trade", "grand")) bill.visible = f < S(3) || false;
    const spinV = f >= SPIN && f < S(15) ? c01((f - SPIN) / 40) : 0; candles.set(t, (i) => (f < OUT + i * 1.5 - 3 || f >= CREEP ? 1 : 0), 0.7 * spinV * c01((f - S(14, 6)) / 10), f * 0.28);
    if (f >= OUT && f < OUT + 46) candles.spots.forEach((s, i) => { for (let j = 0; j < 4; j++) { const u = (f - OUT - i * 1.5 - j * 5) / 30; if (u > 0 && u < 1.1) puffs.put(cam, [s[0] + 0.035 * Math.sin(u * 7 + i + j), TOP + s[1] + 0.42 * u, s[2]], 0.11 * (0.4 + u) * (1 - u / 1.1), "#c9ccd6"); } });

    // ================= the eight =================
    const seatedShots = !is("creep", "jam", "sigh", "cheer"), frozenK = f < S(3) - 3 ? 1 : f >= FREEZE - 8 ? sm((f - FREEZE + 8) / 11) : 0;
    chairs.forEach((g) => (g.visible = false));
    if (seatedShots) for (let i = 0; i < 8; i++) {
      const th = TH[i]; let p = seat(i); const inn: [number, number] = facing(p, [0, 0, 0]), ph = i * 1.9, ha = Math.sin(f * 0.5 + ph); let to = cheat(cam, p, inn, 0.55); const gone = i === EM && is("floor");
      const ch = ring(th, 1.47); chairs[i].visible = !gone; chairs[i].position.set(...ch); chairs[i].rotation.set(0, Math.atan2(inn[0], inn[1]), 0); if (gone) continue;
      const rest = (n: -1 | 1): V3 => loc(p, inn, 0.17 * n, 0.68, 0.3), a: Act = { l: rest(-1), r: rest(1), front: face(f, [[-9, "neutral"]]) };
      const pocket: V3 = loc(p, inn, -0.02 + 0.008 * Math.sin(f * 1.9 + ph), 0.93 + 0.01 * Math.sin(f * 2.3 + ph), 0.27), fr = (): Act => ({ l: pocket, r: rest(1), front: { ...face(f, [[-9, NERVES[i]]]), look: (i % 2 ? 0.85 : -0.85) * (Math.sin(f * 0.045 + i) > -0.55 ? 1 : -1), headTilt: 1.6 * Math.sin(f * 0.9 + ph), shoulders: 0.35 }, over: i !== QU ? sweat((t * 0.6 + i * 0.3) % 1, 2) : undefined });
      if (frozenK === 1) Object.assign(a, fr());
      else if (frozenK > 0) { const z = fr(); a.l = mix3(rest(-1), z.l as V3, frozenK); a.front = { ...z.front, ...face(f, [[-9, "smile"], [FREEZE - 4 + (i % 3), NERVES[i]]]), look: frozenK * Number(z.front!.look) }; if (f > FREEZE + 4) a.over = z.over; }
      else if (is("grand")) { const k = c01(gestureK(f, S(3, 7) + 2 + (i % 4) * 2, S(4) + 40)); a.r = mix3(rest(1), loc(p, inn, 0.24, 1.13 + 0.02 * ha, 0.3), k); a.front = { ...face(f, [[-9, (["joy", "smile", "stern", "joy", "neutral", "smug", "smile", "joy"] as Expr[])[i]]]), headTilt: 3.5 * Math.sin(f * 0.34 + ph), tilt: 1.5 * ha }; a.item = (g, u, _l, r) => { if (k > 0.15) goblet(g, r[0], r[1], u, 0.12 * ha); }; if (i === CH) a.front.look = 0.9; }
      else if (is("trade")) {
        const nod = Math.sin(f * 0.75), left = i === PM; a.front = { ...face(f, [[-9, i === GE ? "stern" : i === QU ? "neutral" : "smile"]]), headTilt: 2 * ha };
        if (left || i === QU) { const k = sm((f - MAP + 2) / 7), m = ring(0, 1.22), shake: V3 = [m[0], 0.94 + 0.05 * Math.sin(f * 1.15), m[2]], edge: V3 = add(ring(left ? -13.5 : 13.5, 1.24), [0, 0.8, 0]), h = mix3(shake, edge, k); to = cheat(cam, p, facing(p, m), 1.1); a.front = { ...face(f, [[-9, left ? "joy" : "neutral"]]), look: left ? 0.7 : -0.7, headTilt: 5 * nod, hipDrop: 5 * nod }; if (left) a.r = h; else { a.l = h; const sp = sm((f - S(4, 2)) / 10), dip = 0.5 - 0.5 * Math.cos(Math.max(0, f - S(4, 2) - 8) * 0.3); if (sp > 0) { a.l = mix3(h, rest(-1), sp); a.r = mix3(rest(1), loc(p, inn, lp(0.16, 0.12, dip), lp(0.8, 1.02, dip), 0.3), sp); a.item = (g, u, _l, r) => spoon(g, r[0], r[1], u); a.front = { ...face(f, [[-9, "smile"]]), headTilt: 3 * dip, look: 0 }; } } }
      } else if (is("this")) { a.front = { ...face(f, [[-9, "smile"], [S(5, 1) + 2 * (i % 3), i === QU ? "neutral" : i === GE ? "stern" : (["worry", "wow", "", "worry", "", "doubt", "nervous", "worry"] as Expr[])[i] || "worry"], [S(5, 4) + (i % 3), NERVES[i]]]), headTilt: 2 * ha, shoulders: 0.4 * sm((f - S(5, 1)) / 12), look: th > 0 ? -0.5 : 0.5 }; if (i !== QU) p = add(p, [-inn[0], 0, -inn[1]], 0.07 * sm((f - S(5, 1)) / 14)); }
      else if (i === KG && is("king")) {
        const none = f >= S(6, 5) - 4, sh = c01(gestureK(f, S(6, 7) - 4, S(7) + 20)), sp = 0.55 + 0.35 * c01((f - S(6)) / 60), b = Math.sin(f * sp), pat = (n: -1 | 1): V3 => loc(p, inn, n * (0.13 + 0.05 * Math.sin(f * 0.23 + n)), (none ? 0.72 : 0.84) + 0.07 * b * n + (none ? 0 : 0.08 * Math.sin(f * 0.19)), 0.27);
        a.l = mix3(pat(-1), loc(p, inn, -0.42, 0.98, 0.18), sh); a.r = mix3(pat(1), loc(p, inn, 0.42, 0.98, 0.18), sh); a.front = { ...face(f, [[-9, "smug"], [S(6, 2) + 6, "wow"], [S(6, 5) - 2, "worry"], [S(6, 7), "nervous"]]), look: 0.7 * Math.sin(f * 0.16) * (1 - sh), headTilt: 4 * b * (1 - sh) + 7 * sh, tilt: 2.5 * b * (1 - sh), shoulders: 0.8 * sh }; }
      else if (i === CH && is("chan")) {
        const u = sm((f - S(7, 2) + 2) / 26), k = c01(gestureK(f, S(7, 4) - 4, S(8) + 30)); p = add(p, [-inn[0], 0, -inn[1]], 0.1 * u); a.r = mix3(rest(1), loc(p, inn, 0.36, 1.26 + 0.015 * ha, 0.14), k); a.l = mix3(rest(-1), loc(p, inn, -0.05, 0.97, 0.26), u);
        a.front = { ...face(f, [[-9, "nervous"], [S(7, 2), "wow"]]), look: lp(-0.8, 0.55 * Math.sin(f * 0.07), u), headTilt: lp(0, -7 + 5 * Math.sin(f * 0.08), u), tilt: -3 * u }; a.over = sparkles(t, c01((f - S(7, 6)) / 8)); }
      else if (i === GE && is("gen")) {
        const s = c01(gestureK(f, SALUTE, S(8, 5) + 2)), push = f >= SLIDE - 12, back = sm((f - SLIDE - 27) / 10); to = cheat(cam, p, inn, 1.1); a.front = { ...face(f, [[-9, "stern"]]), headTilt: 0, tilt: 0, breath: 0, shoulders: 0.25, look: push ? 0.8 : 0 }; a.len = 262;
        if (!push) { a.l = mix3(rest(-1), loc(p, inn, -0.33, 1.4, 0.12), s); a.r = null; } else { const ap = sm((f - SLIDE + 12) / 10), bp2 = add(ring(B.th - 11.5, 0.8, TOP + 0.12), [0, 0, 0]); a.l = null; a.r = mix3(mix3(loc(p, inn, 0.2, 0.8, 0.3), bp2, ap), loc(p, inn, 0.24, 0.72, 0.34), back); a.ahead = 0.8; a.len = 330; p = add(p, [inn[0], 0, inn[1]], 0.12 * ap * (1 - back)); } }
      else if (i === PM && is("pm", "gen", "queen")) {
        const up = c01(gestureK(f, CALL, S(11))), wait = c01(gestureK(f, S(9, 7) - 6, S(11))), rings = f >= RINGS && f < CALL ? 0.012 * Math.sin(f * 2.6) : 0, low2 = loc(p, inn, 0.24 + rings, 0.86, 0.3); a.r = f < RINGS - 6 ? rest(1) : mix3(mix3(rest(1), low2, sm((f - RINGS + 6) / 7)), loc(p, inn, 0.31, 1.24, 0.1), up); a.l = mix3(rest(-1), loc(p, inn, -0.36, 1.2 + 0.012 * ha, 0.2), wait);
        a.item = (g, u, _l, r) => { if (f >= RINGS - 5) banana(g, r[0] - 2 * u * up, r[1] + (up > 0.5 ? -3 : 4) * u, u, up > 0.5 ? 172 : 160 - 20 * up, 60, 1); }; a.front = { ...face(f, [[-9, "smile"], [SLIDE + 14, "wow"], [S(9) + 4, "worry"], [RINGS, "wow"], [CALL + 3, "doubt"], [S(9, 7), "stern"]]), look: up > 0.5 ? 0.35 * Math.sin(f * 0.09) : 0, headTilt: up * (6 + 4 * Math.sin(f * 0.42)), tilt: 1.4 * ha }; }
      else if (i === QU && is("queen", "pm", "emp", "floor")) { const n = sm((f - S(10) + 8) / 46) * (1 - sm((f - S(10, 6) + 2) / 5)); a.front = { ...face(f, [[-9, "wow"]]), talk: "shut", look: 0, headTilt: 11 * n, tilt: 3 * n, breath: 1.1 * Math.sin(f * 0.16), blink: f >= S(10, 8) + 3 && f < S(10, 8) + 7 ? 1 : -1 }; a.l = rest(-1); a.r = rest(1); a.over = snooze(t); }
      else if (i === EM && is("emp")) { const k = sm((f - DUCK) / 20); p = add(p, [0, -0.86 * k, 0]); a.front = { ...face(f, [[-9, "smug"], [S(11, 1) - 2, "nervous"], [DUCK - 2, "smile"]]), look: f < DUCK ? 0.9 * Math.sin(f * 0.3) : 0, tilt: 16 * k, headTilt: 8 * k }; if (k > 0.02) { a.l = undefined; a.r = undefined; } }
      else if (i === DU && is("duch", "pres")) {
        const dig = f < COUPON + 2, k = sm((f - COUPON) / 10), bag = loc(p, inn, 0.2, 0.98 + (dig ? 0.012 * Math.sin(f * 1.4) : 0), 0.24); a.r = bag; a.item = (g, u, _l, r) => purse(g, r[0], r[1], u); const cp: V3 = add(COUP, [0, 0.012 * Math.sin(f * 0.3), 0]); const from = loc(p, inn, 0.16, 0.86, 0.27); const cc = mix3(from, cp, k); a.l = dig ? loc(p, inn, 0.13 + 0.03 * Math.sin(f * 0.9), 0.93 + 0.02 * Math.sin(f * 1.2), 0.27) : add(cc, loc([0, 0, 0], inn, -0.18, -0.05, -0.01));
        if (!dig) { coupon.visible = f < S(13) + 24; coupon.position.set(...cc); coupon.rotation.set(0, Math.atan2(inn[0], inn[1]) + 0.06 * Math.sin(f * 0.2), 0.05 * Math.sin(f * 0.27)); } a.front = { ...face(f, [[-9, "scheme"], [COUPON + 4, "smug"], [DUST + 6, "doubt"], [S(12, 7), "smug"]]), headTilt: 4 * ha, tilt: 2 * Math.sin(f * 0.2), look: dig ? 0.8 : 0 };
        puffs.burst(cam, f, DUST, add(COUP, [inn[0] * 0.06, 0.02, inn[1] * 0.06]), { n: 16, r: 0.34, size: 0.3, life: 24, up: 0.22, seed: 5, col: "#e3c893" }); puffs.burst(cam, f, COUPON + 9, COUP, { n: 6, r: 0.16, size: 0.16, life: 16, up: 0.1, seed: 9, col: "#e3c893" }); }
      else if (i === PR && is("pres", "duch")) {
        const k = gestureK(f, CALC, S(14) + 40), tap = f >= CALC + 9 && f < S(13, 7) - 3, say = c01(gestureK(f, S(13, 7) - 6, S(13, 12) - 4)), jab = tap ? Math.sin(f * 1.15) : 0; a.r = mix3(loc(p, inn, 0.1, 0.5, 0.26), loc(p, inn, 0.24, 0.8 + 0.02 * jab, 0.24), k); a.l = tap ? loc(p, inn, 0.3 + 0.04 * Math.sin(f * 0.7), 0.94 + 0.05 * jab, 0.28) : mix3(rest(-1), loc(p, inn, -0.42, 1.12 + 0.02 * Math.sin(f * 0.7), 0.2), say);
        a.item = (g, u, _l, r) => calculator(g, r[0], r[1], u * 1.12, 5 + 2 * jab, ["0", "7", "74", "740", "740.2", "9.50"][f < CALC + 9 ? 0 : f >= S(13, 7) - 6 ? 5 : 1 + Math.min(3, Math.floor((f - CALC - 9) / 5))]); a.front = { ...face(f, [[-9, "smug"], [CALC, "joy"], [S(13, 7) - 5, "joy"], [S(13, 11) + 8, "smug"], [DING, "nervous"]]), talk: talkShape(Q.salad, t), headTilt: 5 * Math.sin(f * 0.33) * (say || tap ? 1 : 0.4), tilt: 3 * Math.sin(f * 0.26) * say, look: f > S(13, 12) ? 0.8 : 0, shoulders: 0.4 * say }; }
      else if (is("spin")) { const d = facing(p, bp); to = [d[0] * 0.8 + inn[0] * 0.5, d[1] * 0.8 + inn[1] * 0.5]; const nb = Math.cos((B.th - th) * D), near = c01((nb - 0.4) / 0.6); p = add(p, [-inn[0], 0, -inn[1]], 0.13 * near); a.l = loc(p, inn, -0.3, lp(0.72, 1.12, near), 0.26); a.r = loc(p, inn, 0.3, lp(0.72, 1.12, near), 0.26); a.front = { ...face(f, [[-9, (["wow", "wow", "stern", "shock", "neutral", "shock", "wow", "joy"] as Expr[])[i]], [OUT + 2, i === GE ? "stern" : "wow"]]), shoulders: 0.7 * near, headTilt: 6 * near * (i % 2 ? 1 : -1) }; }
      else if (is("split")) {
        const g0 = f >= GASP, j = g0 ? Math.exp(-(f - GASP) / 9) : 0, em = i === EM, du = i === DU; a.front = { ...face(f, [[-9, i === GE ? "stern" : i === QU ? "neutral" : em ? "smug" : "neutral"], [GASP - 1, i === QU ? "wow" : du ? "smug" : "shock"]]), look: g0 ? 0 : th < 60 ? 0.6 : -0.4, headTilt: 1.5 * ha, shoulders: g0 && !du ? 0.9 : 0 };
        if (em && !g0) { const k = c01(gestureK(f, S(15, 2) - 7, S(15, 7))); a.r = mix3(rest(1), loc(p, inn, 0.36, 1.22 + 0.02 * ha, 0.2), k); a.front = { ...face(f, [[-9, "smug"], [S(15, 2) - 4, "joy"], [S(15, 5), "smug"]]), talk: talkShape(Q.split, t), headTilt: 5 * Math.sin(f * 0.25), look: 0 }; }
        if (du && !g0) { const k = c01(gestureK(f, S(15, 8) - 8, GASP + 60)); p = add(p, [inn[0], 0, inn[1]], 0.12 * k); a.l = mix3(rest(-1), loc(p, inn, -0.36, 1.14 + 0.02 * ha, 0.22), k); a.front = { ...face(f, [[-9, "doubt"], [S(15, 8) - 6, "scheme"]]), talk: talkShape(Q.pop, t), headTilt: 7 * k + 2 * ha, tilt: 3 * k }; }
        if (g0 && !du) { p = add(p, [-inn[0] * 0.1, 0.07 * Math.max(0, Math.sin((f - GASP) * 0.45)) * j, -inn[1] * 0.1]); a.l = loc(p, inn, -0.3, 1.1, 0.2); a.r = loc(p, inn, 0.3, 1.1, 0.2); } }
      else if (is("sit", "jar", "loop")) { a.front = { ...face(f, [[-9, (["joy", "wow", "stern", "smile", "neutral", "smug", "smile", "joy"] as Expr[])[i]]]), look: i === CH ? 0.9 : 0.4 * Math.sin(f * 0.1 + ph), headTilt: 3 * Math.sin(f * 0.22 + ph), tilt: 1.6 * ha }; p = add(p, [0, 0.16 * Math.max(0, 1 - (f - SIT) / 6) ** 2, 0]); }
      person(i, p, to, a, { sit: true });
    }
    // on the floor: down on his heels over two shoes that have no laces
    if (is("floor")) { const out: [number, number] = facing([0, 0, 0], FLOOR), w = Math.sin(f * 0.62), v = Math.cos(f * 0.62), puz = sm((f - S(11, 8) + 4) / 7), P = cheat(cam, FLOOR, out, 1.5), hand = (n: -1 | 1): V3 => mix3(loc(FLOOR, P, 0.18 + n * (0.07 + 0.03 * w), 0.17 + 0.025 * v * n, 0.16), loc(FLOOR, P, n * 0.34, 0.27 + 0.01 * w, 0.14), puz);
      person(EM, FLOOR, P, { l: hand(-1), r: hand(1), len: 250, front: { mode: "rise", pose: 0, seat: 0.52, ...face(f, [[-9, "doubt"], [S(11, 8) - 4, "wow"], [S(11, 11) + 4, "nervous"]]), headTilt: (1 - puz) * (4 + 4 * w) + puz * 3 * Math.sin(f * 0.2), tilt: 1.6 * w * (1 - puz), shoulders: 0.5 * puz, look: 0.3 * w * (1 - puz) } }); }

    // ================= sneaking off =================
    if (is("creep")) for (let i = 0; i < 8; i++) { const p = lane(i, f), fw: [number, number] = [-0.97, 0.24], to = cheat(cam, p, fw, 0.8), hop = p[1] / 0.05; chairs[i].visible = true; chairs[i].position.set(...p); chairs[i].rotation.set(0, Math.atan2(fw[0], fw[1]), 0.05 * hop * (i % 2 ? 1 : -1)); const phone = i === PM; person(i, add(p, [0, 0.015 * hop, 0]), to, { l: loc(p, fw, -0.27, 0.62, 0.06), r: phone ? loc(p, fw, 0.31, 1.24, 0.1) : loc(p, fw, 0.27, 0.62, 0.06), item: phone ? (g, u, _l, r) => banana(g, r[0] - 2 * u, r[1] - 3 * u, u, 172, 60, 1) : undefined, front: { ...face(f, [[-9, (["smile", "whistle", "stern", "doubt", "wow", "whistle", "smug", "joy"] as Expr[])[i]]]), ...(i === QU ? { talk: "shut" as const, blink: -1, headTilt: 9 } : { headTilt: 3 * Math.sin(f * 0.24 + i) }), look: i === QU ? 0 : Math.sin(f * 0.13 + i * 1.7) > 0 ? 0.85 : -0.85, shoulders: 0.45 * hop } }, { sit: true }); if (hop > 0.1 && hop < 0.5) puffs.put(cam, add(p, [0.24, 0.04, 0.1]), 0.16 * hop, "#e8d8c0"); }

    // ================= one door =================
    if (is("jam")) for (let i = 0; i < 8; i++) {
      const [z, y, x, lean] = PILE[i], u = c01((f - STUCK + 7 - (i % 3)) / 7), pop = u < 1 ? u * u : 1 + 0.35 * Math.exp(-(f - STUCK) / 5) * Math.cos((f - STUCK) * 0.9), w = f > STUCK ? 1 : 0.4, a = Math.sin(f * 0.55 + i * 1.8), p: V3 = [4.84 + x - 0.42 * (1 - pop), y + 0.014 * a * w, DOOR.z - z * lp(1.25, 1, pop) + 0.012 * w * Math.sin(f * 0.8 + i * 2.6)], to: [number, number] = cheat(cam, p, [1, 0], 1), v = Math.sin(f * 0.7 + i);
      const arm: Record<number, Act> = { [KG]: { r: loc(p, [1, 0], 0.42, 1.12 + 0.1 * v, 0.2), l: undefined }, [PR]: { r: loc(p, [1, 0], 0.38, 1.12 + 0.12 * v, 0.24) }, [PM]: { l: loc(p, [1, 0], -0.4, 1.18 + 0.1 * v, 0.24) }, [GE]: { l: loc(p, [1, 0], -0.4, 1.05 + 0.08 * v, 0.2) } };
      person(i, p, to, { ...(f > STUCK ? arm[i] ?? {} : {}), front: { ...face(f, [[-9, (["joy", "wow", "stern", "smile", "neutral", "smug", "scheme", "joy"] as Expr[])[i]], [STUCK, "shock"], [STUCK + 9 + (i % 4), (["pained", "wow", "stern", "worry", "neutral", "angry", "grump", "pained"] as Expr[])[i]]]), tilt: lean * 0.4 + 2 * a * w, headTilt: lean + 3 * v * w, look: 0.8 * Math.sin(f * 0.17 + i * 2) } }, { scale: 0.8, ghost: true }); }

    // ================= the waiter =================
    const wf: [number, number] = [0, 1], WL = (x: number, y: number, z: number) => loc(WAIT, wf, x, y, z);
    if (f < S(3) - 3 || is("jar", "loop")) {
      const jarT = is("jar", "loop"), d = sm((f - S(20, 1)) / (LAND - S(20, 1))), jp = mix3([0.16, 1.2, 1.3], JAR, d), let2 = f >= S(2, 5) && !jarT ? sm((f - S(2, 5)) / 14) : 0, dab = 0.5 + 0.5 * Math.sin(f * 0.33), k = jarT ? sm((f - LAND - 2) / 12) : 1; if (jarT) { jar.visible = true; jar.position.set(...jp); jar.rotation.y = 0.12; }
      const grab: V3 = jarT ? add(jp, [-0.05, 0.27, 0.02]) : mix3([BILL0[0], TOP + 0.27, BILL0[2]], WL(0.3, 0.98, 0.2), let2), brow: V3 = WL(-0.33, 1.34 + 0.07 * dab, 0.1);
      person(-1, WAIT, cheat(cam, WAIT, [0.25, 1], 1.2), { l: mix3(WL(-0.3, 0.8, 0.12), brow, k), r: grab, len: 215, item: (g, u, l) => towel(g, l[0], l[1], u, t), over: both(apron, sweat((t * 0.8) % 1, jarT && f < LAND ? 0 : 4)), front: { ...face(f, [[-9, "nervous"], [S(2, 5), "worry"], ...(jarT ? ([[S(20) - 3, "smug"], [S(20, 4), "smile"], [LAND + 6, "nervous"]] as [number, Expr][]) : [])]), look: jarT && f < LAND ? 0.8 : 0.75 * Math.sin(f * 0.11 + 1.4), headTilt: 3 * Math.sin(f * 0.3) + 2, tilt: 1.2 * Math.sin(f * 0.21), shoulders: 0.5 * k } }); }
    if (is("sigh")) {
      const s = f < S(18, 2) + 14 ? Math.sin(Math.PI * c01((f - S(18, 1)) / 22)) : 0, drop = sm((f - S(18, 2)) / 10), reachB = sm((f - S(18, 2) - 4) / 9), got = f >= PICK + 3, up = sm((f - PICK - 3) / 20), turnP = Math.PI * sm((f - FLIP) / 13), pc: V3 = mix3([BILL0[0], TOP + 0.27, BILL0[2] + 0.02], [-0.24, 0.84, 1.95], up); if (got) { paper.visible = true; paper.position.set(pc[0], pc[1] + 0.08 * Math.sin(Math.PI * up), pc[2]); paper.rotation.set(-0.06 * up, turnP, 0.03 * Math.sin(f * 0.3)); }
      const wide = 0.185 * Math.max(0.25, Math.abs(Math.cos(turnP))), hl = got ? mix3(WL(-0.28, 0.75, 0.15), add(pc, [-wide, -0.02, 0]), sm((f - PICK - 12) / 10)) : WL(-0.28, 0.72, 0.1), hr = got ? add(pc, [lp(0, wide, up), lp(0.1, -0.02, up), 0]) : mix3(WL(0.28, 0.72, 0.1), [BILL0[0], TOP + 0.28, BILL0[2]], reachB);
      person(-1, WAIT, cheat(cam, WAIT, [0.1, 1], 1.3), { l: hl, r: hr, len: 215, over: apron, ahead: got && up > 0.4 ? 0.36 : undefined, flip: true, front: { ...face(f, [[-9, "neutral"], [S(18, 2) - 4, "grump"], [S(18, 4), "neutral"], [FLIP + 8, "doubt"], [HOUSE + 14, "smug"]]), talk: talkShape(Q.house, t), breath: 2.4 * s, shoulders: 0.8 * s - 0.5 * drop, headTilt: 5 * drop - 5 * up + 2 * Math.sin(f * 0.2), look: got && up < 0.9 ? 0.6 : 0, tilt: 1.5 * Math.sin(f * 0.17) } }); }

    // ================= free food =================
    if (is("cheer")) {
      const h = sm((f - HUG + 2) / 9), C: V3 = [0, 0, 2.5], sq = 0.03 * Math.sin(f * 0.5) * h; confetti.show(f, CHEER - 1, [0, 1.3, 2.2]);
      CROWD.forEach(([x, z], i) => { const u = (f - CHEER) * 0.42 + i * 0.9, hop = Math.max(0, Math.sin(u)) * (1 - 0.8 * h), k = lp(1, i < 1 || i === 3 ? 0.8 : 0.66, h), p: V3 = [C[0] + (x - C[0]) * k + sq * Math.sign(-x), 0.17 * hop * hop + (i === GE || i === EM || i === DU || i === QU || i === PM ? 0.1 : 0) * h, C[2] + (z - C[2]) * lp(1, 0.75, h) - 0.02], fw: [number, number] = [0, 1], s = x < 0 ? 1 : -1; const cheerL = loc(p, fw, -0.32, 1.32 + 0.06 * Math.sin(f * 0.9 + i), 0.1), cheerR = loc(p, fw, 0.32, 1.32 + 0.06 * Math.cos(f * 0.9 + i), 0.1), hugL: V3 = [C[0] + (s > 0 ? 0.08 : -0.02) + 0.05 * x, 0.92 + 0.04 * (i % 3), C[2] + 0.28];
        person(i, p, cheat(cam, p, fw, 1), { l: h < 0.5 ? cheerL : s > 0 ? loc(p, fw, -0.24, 0.86, 0.12) : hugL, r: h < 0.5 ? cheerR : s > 0 ? hugL : loc(p, fw, 0.24, 0.86, 0.12), len: 225, front: { ...face(f, [[-9, (["laugh", "joy", "grin", "laugh", "wow", "joy", "joy", "laugh"] as Expr[])[i]], [HUG + 2, (["smile", "joy", "smile", "joy", "neutral", "smile", "smile", "joy"] as Expr[])[i]]]), headTilt: 6 * Math.sin(f * 0.6 + i) * (1 - h) + 9 * h * s, tilt: 5 * h * s, shoulders: 0.5 } }); });
      if (h > 0.02) person(-1, [0, 0.05 * h, C[2] - 0.02 + 0.03], cheat(cam, C, [0, 1], 1), { over: both(apron, sweat((t * 0.8) % 1, 2)), front: { ...face(f, [[-9, "shock"], [HUG + 11, "pained"]]), headTilt: 5 * Math.sin(f * 0.5), shoulders: 1, look: 0.7 * Math.sin(f * 0.25) } }); }

    // ---------------- the map, the soup ----------------
    if (is("trade") && f >= MAP) { const k = sm((f - MAP) / 7); map.visible = true; map.position.set(...ring(0, 1.17, 0.86 + 0.012 * Math.sin(f * 0.75))); map.rotation.set(-0.35, 0, 0.02 * Math.sin(f * 0.4)); map.scale.set(Math.max(0.02, k), 1, 1); map.position.y -= 0.9 * sm((f - S(4, 2)) / 12); }
    if (is("trade", "grand", "sit")) for (let i = 0; i < 7; i++) { if (Math.abs(TH[i]) > 70 && !is("grand")) continue; for (let j = 0; j < 3; j++) { const u = ((f * 0.022 + j / 3 + i * 0.21) % 1 + 1) % 1, q = ring(TH[i] + 1.5 * Math.sin(u * 6 + i), 0.95, TOP + 0.09 + 0.3 * u); puffs.put(cam, q, 0.14 * (0.35 + u) * Math.sin(Math.PI * u), "#fff4e4"); } }
    puffs.end(); if (!is("cheer")) confetti.show(-1, 0, [0, 0, 0]);
    void CREEP; void PASS;
    return { dof: { cInf: c.blur, focus: c.focus }, edge: { k: 0.4, sun: [-0.4, 0.7, 0.55] } };
  };
  return { root, prepare: (gl) => light0.prepare(gl), frame, shutter: shutterAt };
};
