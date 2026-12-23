// "Why Nobody Entered This House": who does what on which word, and the light. Cameras and timing: story.ts. Room: room.ts. Drawings: people.ts, animals.ts.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import { PRESETS, Preset, StageLight, roomLight } from "../../shared/render/lighting";
import { CARD_LIT, CardLight, setCardLight } from "../../shared/actor/cardlit";
import { LitCard } from "../../shared/actor/card";
import type { Expr, FrontOpts, OverInfo, Outfit, Pen } from "../../shared/actor/rig/toon";
import { stand } from "../../shared/actor/rig/stand";
import { bodyK, type P2 } from "../../shared/actor/rig/acting2";
import { changeBlink, talkShape, type Word } from "../../shared/actor/acting";
import { HandCard, drawArm } from "../../shared/props/hold";
import { V3, shotAt } from "../../shared/render/direct";
import { matFor, paintAll, specs } from "./mats";
import { BACK, HX, H, MIRROR, PERCH, TEAR, WIN, buildRoom, chairTurn, tearHands } from "./room";
import { Bird, drawBird, drawDogCut, drawEyes, snipBeak } from "./animals";
import { GIRL, GS, Hair, drawTrophy, longHair } from "./people";
import { CHAIR, CURTAIN, DOG_IN, EYES_IN, FLAME_IN, GIRL_IN, ROOM, SCENE, SCISSORS, TOTAL, BIRD_T, at, camAt, shutterAt } from "./story";
import { WORDS } from "./beats";
export { TOTAL as WHISPER_FRAMES };

const c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); }, lp = (a: number, b: number, k: number) => a + (b - a) * k, mix = (a: V3, b: V3, k: number): V3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)], unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const face = (f: number, steps: [number, Expr][]) => { let e = steps[0][1]; for (const [x, v] of steps) if (f >= x) e = v; return { expr: e, blink: changeBlink(f, steps.slice(1).map(([x]) => x)) }; };
/** the words of a quoted line, in seconds (for the beak) */
const spoken = (line: number, a: number, b: number): Word[] => WORDS.filter((w) => w.line === line).slice(a, b + 1).map((w) => ({ w: w.w, s: w.f / 30, e: w.e / 30 }));
const OPEN = { shut: 0, small: 0.35, teeth: 0.3, round: 0.62, wide: 1 } as const, Q15 = spoken(15, 8, 12), beakOf = (q: Word[], f: number) => { const s = talkShape(q, f / 30); return s ? OPEN[s] : 0; };
const BIRD = 0.74;

// ---------------- the light: one candle, then nothing, then the moon ----------------
const DARK: Preset = { ...PRESETS.night, sun: { col: "#ffb066", I: 1.15, inK: 1 }, env: { ...PRESETS.night.env, in: 1, bounce: 0 }, expo: { out: 1.35, in: 1 } };
const MOON: Preset = { ...PRESETS.night, sun: { col: "#d6e0ff", I: 5.6, inK: 1 }, env: { ...PRESETS.night.env, in: 1, bounce: 0 }, expo: { out: 1.35, in: 1 } };
/** to the moon: through the window in the back wall, over the chair, onto the floor in front of us */
export const MOON_DIR = unit([0.34, 0.47, -0.81]);
type Look = { env: number; key: number; dir: V3; card: CardLight; floor: number };
const CL = (amb: V3, sun: V3, ground: V3): CardLight => ({ amb, sun, ground });
const LOOK = {
  candle: { env: 0.3, key: 1, card: CL([0.66, 0.5, 0.36], [0.78, 0.5, 0.24], [0.4, 0.26, 0.17]), floor: 0.62 },
  black: { env: 0.19, key: 0.02, card: CL([0.34, 0.4, 0.6], [0.05, 0.06, 0.1], [0.12, 0.13, 0.2]), floor: 0.4 },
  moon: { env: 1.75, key: 1, card: CL([0.72, 0.77, 0.9], [0.4, 0.45, 0.56], [0.5, 0.54, 0.66]), floor: 0.82 },
};

export const whisperWorld = async (): Promise<StageWorld & { room: ReturnType<typeof buildRoom>; look: () => Look; lamp: () => THREE.PointLight; cards: LitCard[] }> => {
  const root = new THREE.Group(), mt = matFor(specs(paintAll())), room = buildRoom(mt); root.add(room.g);
  const box = { x0: ROOM - HX, x1: ROOM + HX, z0: BACK, z1: 2.6, h: H }, win = [{ wall: "z0" as const, kind: "window" as const, a: WIN.x0, b: WIN.x1, y0: WIN.y0, y1: WIN.y1 }];
  const dark = new StageLight(root, DARK, unit([0.4, 0.3, 0.86]), [roomLight("lamplit", box, [{ ...win[0], k: 0.1 }], { walls: "#5f7aa6", floor: "#51648c", ceiling: "#3d4a6e" })]), moon = new StageLight(root, MOON, MOON_DIR, [roomLight("lamplit", box, [{ ...win[0], k: 4.5 }, { wall: "z1", kind: "door", a: ROOM - 1.6, b: ROOM + 1.6, y0: 0.3, y1: 2.8, k: 0.75 }], { walls: "#a9bfd8", floor: "#b4c0d2", ceiling: "#7f8fae", patches: [] })]);
  moon.sunDir = MOON_DIR; const eyeglow = new THREE.PointLight("#8ea4ff", 0, 5, 2); root.add(eyeglow);
  const card = () => new LitCard(root), girl = card(), dog = card(), bird = card(), trophy = card(), eyesA = card(), eyesB = card(), hand = new HandCard(root, 0.24), cards = [girl, dog, bird, trophy, eyesA, eyesB, hand.card], air = (c: LitCard) => { c.pool.visible = c.proxy.visible = false; c.cores.forEach((x) => (x.visible = false)); };
  let now: Look = { ...LOOK.candle, dir: [0, 1, 0] };
  const T10 = at(8) - 3, T11 = at(8, 4), T12 = at(9), T13 = at(10), T14 = at(11) - 8, T15 = at(12), T16 = at(13), T17 = at(13, 9) + 2, T18 = at(14), T19 = at(14, 4), T20 = at(15) - 2, T21 = at(16), T22 = at(16, 2), T23 = at(16, 4);
  const OUT = at(11, 2), SNIPS = [at(8, 6), at(8, 7), at(8, 8)], CLACK = [T22 + 3, T22 + 10, T22 + 17], SCREAM = at(13, 7);

  const frame = (moment: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const f = Math.floor(moment + 1e-6), t = f / 30, id = shotAt(SCENE, f).id, c = camAt(moment); cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.012; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    for (const x of cards) x.visible = false; const lit = f < OUT ? 1 : c01(1 - (f - OUT) / 9) * (0.75 + 0.25 * Math.sin(f * 2.1)), moonK = sm((f - TEAR.rip - 3) / 16), isMoon = f >= T17;
    // ---- light ----
    const L = isMoon ? moon : dark; for (const l of [dark, moon]) l.sun.visible = l.sky.visible = l.bounce.visible = l === L;
    const candleDir: V3 = id === "shears" ? unit([-0.3, -0.06, 0.95]) : id === "chair" ? unit([-0.62, -0.04, 0.78]) : unit([0.42, -0.05, 0.9]), A = id === "eyes" || id === "neck" ? LOOK.black : LOOK.candle, k = isMoon ? moonK : f >= OUT ? 1 - lit : 0, P = isMoon ? LOOK.black : A, Q = isMoon ? LOOK.moon : LOOK.black;
    now = { env: lp(P.env, Q.env, k), key: isMoon ? 1 : lp(P.key, Q.key, k), dir: isMoon ? MOON_DIR : candleDir, card: { amb: mix(P.card.amb, Q.card.amb, k), sun: mix(P.card.sun, Q.card.sun, k), ground: mix(P.card.ground, Q.card.ground, k) }, floor: lp(P.floor, Q.floor, k) };
    if (isMoon && moonK < 0.02) now.card = { amb: [0.46, 0.53, 0.76], sun: [0.1, 0.12, 0.18], ground: [0.2, 0.22, 0.32] }; if (id === "neck") now.card = { amb: [0.46, 0.53, 0.76], sun: [0.1, 0.12, 0.18], ground: [0.2, 0.22, 0.32] };
    if (!isMoon) dark.sunDir = candleDir; const flick = 1 + 0.05 * Math.sin(f * 0.61) + 0.03 * Math.sin(f * 1.13 + 1); L.apply(scene, cam, { place: 0, shadow: { c: [ROOM, 1.2, 0], r: 3.6 } }, { env: now.env }); L.sun.intensity *= now.key * (isMoon ? 1 : flick); scene.fog = null; setCardLight(now.card); CARD_LIT.uFaceFloor.value = now.floor; const sun = now.dir;
    room.glass.emissiveIntensity = isMoon ? 0.34 * moonK : 0; eyeglow.intensity = id === "neck" || (id === "curtain" && f < TEAR.rip + 6) ? 0.55 : id === "eyes" ? 0.05 : 0; eyeglow.position.set(GIRL_IN[0] - 0.5, 1.35, GIRL_IN[2] + 0.7); if (id === "curtain") eyeglow.position.set(CURTAIN[0] - 0.5, 1.5, 0.3);

    // ---- set ----
    const hasCandle = f < T15 && id !== "shears" && id !== "chair", lampAt: V3 = id === "shears" ? [ROOM - 0.7, 1.15, 1.7] : id === "chair" ? [ROOM - 1.0, 1.1, 1.15] : FLAME_IN, breathe = 0.006 * Math.sin(f * 0.09) * sm((f - T10 - 14) / 12), cp: V3 = [lampAt[0], lampAt[1] + breathe, lampAt[2]];
    room.candle.g.visible = hasCandle; room.candle.set(cp, f, f < T15 ? lit : 0, f >= OUT + 7 ? f - OUT - 7 : -1, f >= OUT - 3 ? sm((f - OUT + 3) / 5) : 0.12 * Math.sin(f * 0.05) * sm((f - T10 - 14) / 12), cam); room.candle.lamp.intensity *= f < T15 ? (id === "shears" ? 3.2 : id === "chair" ? 2 : 1.15) : 0;
    const [ta, pr] = f < T18 ? chairTurn(f, at(9, 6) + 6, 56, Math.PI, 0) : chairTurn(f, T21 + 8, 18, 0, -0.95); room.chair.set(f < T18 && f >= T13 ? 0 : ta, id === "chair2" ? sm((f - T21 - 3) / 3) * (1 - sm((f - T21 - 18) / 5)) : id === "chair" ? pr : 0);
    room.right.show(Math.max(at(13, 7), f)); room.strip.show(f); room.sc.rotation.z = f >= T23 - 6 ? 0.05 * Math.sin((f - T23) * 0.5) * Math.exp(-Math.max(0, f - T23) / 16) : 0; room.brush.visible = id === "neck" && f < SCREAM + 3; room.fur.visible = room.old.visible = f >= T17;
    room.big.visible = id === "shears"; room.small.visible = id === "mirrors"; (room.night.material as THREE.MeshBasicMaterial).color.setRGB(0.24, 0.36, 0.78); room.night.visible = isMoon;
    if (id === "shears") room.drawShears(snipBeak(f, SNIPS)); else if (id === "mirrors") room.drawShears(snipBeak(f, CLACK));

    // ---- the girl ----
    const who = (to: [number, number], front: FrontOpts, h: Partial<Hair>, p: V3 = GIRL_IN, arms?: { l?: V3; r?: V3 }) => {
      let info: OverInfo | null = null; const hair = longHair({ col: GIRL.hair!, ...h }), over: FrontOpts["over"] = (g, i, l) => { if (l === "body") info = i; hair.over!(g, i, l); }; stand({ cam, sun, card: girl, outfit: GIRL as Outfit, seed: 7, t, at: p, to, act: { front: { ...front, noArms: !!arms, over }, side: { expr: front.expr } } }); girl.place(p, cam, sun, { scale: GS });
      if (!arms || !info) return; const i = info as OverInfo; hand.begin(cam, p); const sh = (q: P2): P2 => hand.from([300 + (q[0] - 300) * GS, 975 - (975 - q[1]) * GS]) as P2; hand.draw((g: Pen) => { for (const [n, w] of [[0, arms.l], [1, arms.r]] as const) if (w) drawArm(g, i, sh(i.sh[n]), hand.see(w), { side: n ? 1 : -1, len: 176, k: 0.74 }); }, sun); };
    const S: [number, number] = [0, 1], under: V3 = [cp[0], cp[1] - 0.2, cp[2] - 0.03], sway = 3 * Math.sin(f * 0.07);
    if (id === "inside") { const look = lp(-0.75, 0.6, sm((f - T10 - 16) / 12)); who(S, { ...face(f, [[0, "nervous"]]), look, headTilt: 3 * look, shoulders: 0.35 }, { sway }, GIRL_IN, { r: under }); }
    if (id === "sit" || id === "out") { const hear = sm((f - T13 - 3) / 5), cold = bodyK(f, OUT + 2, T15 + 40, 4, 6); who(S, { ...face(f, [[0, "nervous"], [T13 + 4, "wow"]]), look: 0.25 * hear, headTilt: -4 * hear, shoulders: 0.35 + 0.5 * hear + 0.15 * cold * Math.sin(f * 1.5), hipDrop: 5 * hear }, { sway: sway + 3 * cold * Math.sin(f * 1.3) }, GIRL_IN, { r: under }); }
    if (id === "sit" || (id === "out" && f < OUT + 4)) { const o = sm((f - at(10, 1) + 4) / 9); if (o > 0.02) { eyesB.visible = true; eyesB.draw((g) => drawEyes(g, { col: "#ffdf5e", y: 500, r: 27, gap: 38, lid: Math.max(1 - o, changeBlink(f, [T13 + 34]) * 0.98), look: [-0.55, -0.7], slit: true })); eyesB.place([EYES_IN[0], EYES_IN[1] - (975 - 500) * 0.00216 * 0.8, EYES_IN[2]], cam, sun, { scale: 0.8 }); air(eyesB); } }
    if (id === "eyes") { const y = 470, jump = sm((f - T15 - 2) / 3), lookX = f < at(12, 2) ? -0.7 : f < at(12, 4) ? 0.75 : 0.15, tremble = 1.4 * Math.sin(f * 1.7); setCardLight({ amb: [1, 1, 1], sun: [0, 0, 0], ground: [1, 1, 1] }); CARD_LIT.uFaceFloor.value = 1;
      eyesA.visible = true; eyesA.draw((g) => drawEyes(g, { col: "#ffffff", y: y + tremble, r: 31, gap: 37, lid: Math.max(1 - jump, changeBlink(f, [at(12, 2) - 2, at(12, 4)])), look: [lookX, f > at(12, 5) ? 0.8 : 0.1] })); eyesA.place([GIRL_IN[0], 0.96 - (975 - y) * 0.00216, GIRL_IN[2] + 0.05], cam, sun, {}); air(eyesA);
      eyesB.visible = true; eyesB.draw((g) => drawEyes(g, { col: "#ffd84a", y: 500, r: 31, gap: 42, lid: Math.max(0.12 + 0.34 * sm((f - at(12, 2)) / 6), changeBlink(f, [at(12, 1) + 8])), look: [-0.2, -0.85], slit: true })); eyesB.place([GIRL_IN[0] + lp(0.34, 0.16, sm((f - T15) / 60)), 1.5 - (975 - 500) * 0.00216 - 0.05 * sm((f - T15) / 60), GIRL_IN[2] - 0.45], cam, sun, {}); air(eyesB); }
    if (id === "neck") { const u = sm((f - T16) / 17), touch = sm((f - at(13, 3)) / 6), away = sm((f - SCREAM + 3) / 5), yell = f >= SCREAM - 1, n: V3 = [GIRL_IN[0] - 0.13, 0.72, GIRL_IN[2] + 0.05], tip = mix(mix([n[0] - 0.42, n[1] + 0.28, n[2]], n, u), [n[0] + 0.02, n[1] - 0.09 * Math.sin(Math.max(0, f - at(13, 3)) * 0.33), n[2]], touch), an = -1.05 + 0.18 * Math.sin(f * 0.33) * touch; const back: V3 = [tip[0] - away * 0.4, tip[1] + away * 0.25, tip[2]];
      room.brush.rotation.set(0, 0, an - Math.PI / 2 + 0.5); room.brush.updateMatrixWorld(); const d = new THREE.Vector3(0, 0.335, 0).applyEuler(room.brush.rotation); room.brush.position.set(back[0] - d.x, back[1] - d.y, back[2] - d.z);
      const shiver = touch * (yell ? 0 : 1) * Math.sin(f * 2.2); who(yell ? S : [0.75, 0.66], { ...face(f, [[0, "nervous"], [at(13, 3) + 1, "worry"], [SCREAM - 1, "wow"]]), talk: yell ? "wide" : null, look: yell ? 0 : -0.5 * touch, shoulders: 0.4 + 0.6 * touch, headTilt: yell ? 5 * Math.sin(f * 1.4) : 2.5 * shiver, gesture: yell ? { name: "up", k: sm((f - SCREAM + 1) / 4), t } : undefined, hipDrop: yell ? -6 : 4 * touch }, { sway: sway + 2 * shiver, fly: yell ? 0.55 * sm((f - SCREAM + 1) / 4) + 0.06 * Math.sin(f * 1.4) : 0 }); }
    if (id === "curtain") { const h = tearHands(f), fall = c01((f - TEAR.rip) / 12), after = f > TEAR.let + 2, lean = f < TEAR.rip ? -9 * sm((f - TEAR.grab) / 10) : lp(-9, 13, sm(fall)) * (after ? 1 - 0.8 * sm((f - TEAR.let) / 10) : 1), p: V3 = [CURTAIN[0] - 0.52, 0, lp(-1.42, -1.1, sm(fall))]; who(f < TEAR.rip ? [0.45, 0.9] : S, { ...face(f, [[0, "wow"], [TEAR.let + 2, "wow"]]), talk: f < TEAR.let + 4 ? "wide" : null, tilt: lean, headTilt: -lean * 0.4, hipDrop: 14 * fall * (1 - sm((f - TEAR.let) / 10)), shoulders: 0.6, look: 0.3 }, { sway: -lean * 1.6, fly: 0.35 * bodyK(f, TEAR.rip, TEAR.rip + 8, 4, 12) }, p, h ? { l: h[0], r: h[1] } : undefined); }
    if (id === "room" || id === "haircut") who([-0.62, 0.78], { ...face(f, [[0, "nervous"]]), look: -0.7, shoulders: 0.5, headTilt: -3 }, { sway }, [ROOM + 0.98, 0, -0.4]);

    // ---- the dog: nobody shows him before the lens looks round the chair ----
    if (id === "haircut" || (id === "parrot" && f < T20 + 24)) { const seen = f - at(14, 5), sh = Math.sin(f * 2.4) * (0.5 + 0.5 * Math.sin(f * 0.21)); dog.visible = true; dog.draw((g) => drawDogCut(g, { shiver: sh, look: seen < 0 ? [-0.5, -0.2] : seen < 22 ? [0.15, 0.15] : [0.45, -0.5], lid: Math.max(0.12 + 0.3 * sm((seen - 14) / 8), changeBlink(f, [at(14, 5) + 1, at(14, 8)])), droop: sm((seen - 12) / 9), tail: f > at(14, 8) + 6 ? 0.5 * Math.sin(f * 0.9) : 0 })); dog.place([DOG_IN[0], 0.456, DOG_IN[2]], cam, sun, { scale: 0.88, floorY: 0.006 }); dog.pool.visible = dog.proxy.visible = false; }

    // ---- the parrot ----
    const perch: V3 = [CHAIR[0], PERCH, CHAIR[2] - 0.36], put = (o: Bird, p: V3 = perch, sc = BIRD) => { bird.visible = true; bird.draw((g) => drawBird(g, o)); bird.place(p, cam, sun, { scale: sc }); air(bird); };
    const br = Math.sin(f * 0.16);
    if (id === "room" || id === "haircut") put({ dark: 1, glow: id === "room", head: 46 + 5 * Math.sin(f * 0.06), hunch: 1, crest: 0, lid: Math.max(0.22, changeBlink(f, [T18 + 21])), breath: br });
    if (id === "parrot") { const T = BIRD_T, turn = c01((f - T.turn) / 11), over = 9 * Math.exp(-Math.max(0, f - T.turn - 11) / 4) * Math.sin(Math.max(0, f - T.turn - 11) * 0.7), head = lp(180, 12, turn * turn * (3 - 2 * turn)) - over, look: P2 = f < T.front + 6 ? [0, 0] : f < T.front + 13 ? [0.15, 0.7] : f < T.comb + 2 ? [0.1, -0.9] : [0, 0.05], ask = sm((f - at(15, 12) + 3) / 5), comb = sm((f - T.comb) / 8), beat = 0.05 * Math.sin(f * 0.8) * beakOf(Q15, f);
      put({ back: true, towel: true, head, dark: 0.9 * (1 - sm((f - T20 - 2) / 20)), hunch: 0.5 * (1 - sm((f - T20 - 6) / 20)), lid: Math.max(lp(0.52, 0.34, ask), changeBlink(f, [T.front + 2, T.front + 6, T.comb + 2])), brow: [lp(-0.15, 0.1, ask), lp(0.25, 1, ask)], look, comb: c01(comb + beat), beak: beakOf(Q15, f), crest: lp(0.2, 0.5, ask), tilt: -7 * ask + 2 * Math.sin(f * 0.8) * beakOf(Q15, f), breath: br }); }
    if (id === "chair2") { const d = sm((f - T21 - 3) / 3) * (1 - sm((f - T21 - 18) / 5)); put({ towel: true, press: Math.max(0.01, d), lid: 0.5, brow: [-0.1, 0.25], head: -14, look: [-0.8, -0.6], tilt: 3 * d, breath: br }, [CHAIR[0] + 0.65, 0.03, CHAIR[2] + 0.36]); }
    if (id === "mirrors") put({ towel: true, lid: 0.5, brow: [0, 0.3], head: 90, beak: snipBeak(f, CLACK), breath: br, crest: 0.3 }, [MIRROR[0][0] - 0.12, MIRROR[0][1] - 0.46, BACK + 0.09], 0.86);
    if (id === "scissors" || id === "chair2") { trophy.visible = true; trophy.draw((g) => drawTrophy(g, 8 * Math.sin((f - T23) * 0.35) * Math.exp(-Math.max(0, f - T23) / 18))); trophy.place([SCISSORS[0] + 0.36, 0, BACK + 0.16], cam, sun, {}); air(trophy); }
    void T11; void T12; void T14; void T19; void WIN;
    return { dof: { cInf: c.blur, focus: c.focus } };
  };
  return { root, prepare: (gl) => { dark.prepare(gl); moon.prepare(gl); }, frame, shutter: shutterAt, room, look: () => now, lamp: () => room.candle.lamp, cards };
};
