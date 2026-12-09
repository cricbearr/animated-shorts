// Acting test for the shared character rig (src/shared/actor) with the Golmaal Dham cast (src/shared/society/cast.ts):
// a flat 2D clip, no three.js, so it renders in seconds. It shows every rule of RETENTION.md 4d once, played by the
// real cast: the schemer's distance-locked walk that settles into a stand, layered idle on all three, the secretary's
// seated -> standing in-between, his quoted line with lip-sync and a finger wag, the schemer's reply with open palms
// while the secretary reacts, the shopkeeper's one line with a facepalm, and the schemer's run.
// drawActingTest() is a pure function of the frame, so a sheet script can draw the same frames.
import { Pen, bodyFront, bodySide, Expr, UNITS_PER_M } from "../../shared/actor/toon";
import { Word, V3, talkShape, gestureK, gait, moveAt, idle, riseK, changeBlink } from "../../shared/actor/acting";
import { SCHEMER, SECRETARY, SHOPKEEPER } from "../../shared/society/cast";

export const ACTINGTEST_FRAMES = 310;
const FPS = 30;

const K = 0.9, PPM = UNITS_PER_M * K; // design units -> px, px per metre
const GROUND = 1400;
// schemer walks in (f 0-60), listens, replies (148-196), runs off to the left (250-296)
// secretary sits on the bench, stands up (66-78), bans lending (84-140), reacts, then points after the runner
// shopkeeper stands on the right, his one line (200-242)
const SCH_STOP: V3 = [0.56, 0, 0], SEC_AT = 1.31, SHOP_AT = 2.05;
const walkIn = moveAt([-0.7, 0, 0], SCH_STOP, 0, 60, 0.28), runOff = moveAt(SCH_STOP, [-1.5, 0, 0], 250, 296, 0.2);
const LINE_SEC: Word[] = [
  { w: "Lending", s: 3.0, e: 3.28 }, { w: "band!", s: 3.28, e: 3.66 }, { w: "Bilkul", s: 3.84, e: 4.2 }, { w: "band!", s: 4.2, e: 4.56 },
];
const LINE_SCH: Word[] = [
  { w: "Le", s: 5.1, e: 5.26 }, { w: "lo,", s: 5.26, e: 5.5 }, { w: "sab", s: 5.58, e: 5.82 }, { w: "le", s: 5.84, e: 6.04 }, { w: "lo!", s: 6.04, e: 6.38 },
];
const LINE_SHOP: Word[] = [
  { w: "Mera", s: 6.9, e: 7.22 }, { w: "galla", s: 7.25, e: 7.56 }, { w: "khaali!", s: 7.58, e: 7.95 },
];
const LABELS: [number, string][] = [
  [0, "1  WALK: steps locked to the distance (schemer)"], [60, "2  IDLE: breathing, weight shift, blinks (all three)"],
  [66, "3  SEATED -> STANDING: in-between poses (secretary)"], [84, "4  SPEAKING: lip-sync + finger wag (secretary)"],
  [146, "5  REPLY: open palms; the secretary reacts (schemer)"], [200, "6  ONE LINE: facepalm (shopkeeper)"],
  [248, "7  RUN: lean, pumping arms, both feet off the ground"],
];

type G2 = CanvasRenderingContext2D;
const place = (g: G2, xm: number, mirror: boolean, draw: (p: Pen) => void) => {
  const x = xm * PPM;
  g.save();
  g.fillStyle = "rgba(60,40,50,0.18)"; g.beginPath(); g.ellipse(x, GROUND + 5, 150 * K, 24 * K, 0, 0, Math.PI * 2); g.fill();
  if (mirror) { g.translate(x + 300 * K, GROUND - 975 * K); g.scale(-K, K); } else { g.translate(x - 300 * K, GROUND - 975 * K); g.scale(K, K); }
  draw(new Pen(g));
  g.restore();
};

export const drawActingTest = (g: G2, f: number, W: number, H: number) => {
  const t = f / FPS;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const sky = g.createLinearGradient(0, 0, 0, GROUND); sky.addColorStop(0, "#f9e7c4"); sky.addColorStop(1, "#f3d3a4");
  g.fillStyle = sky; g.fillRect(0, 0, W, GROUND);
  g.fillStyle = "#c9a27a"; g.fillRect(0, GROUND, W, H - GROUND);
  g.fillStyle = "#b58c64"; for (let i = 0; i < 9; i++) g.fillRect(i * 140 - 20, GROUND + 40 + (i % 3) * 190, 90, 8); // floor marks: watch the feet against them
  g.fillStyle = "#241726"; g.fillRect(0, GROUND - 3, W, 6);
  // bench behind the secretary
  const bx = SEC_AT * PPM, sh = 160 * K, seatY = GROUND - sh;
  g.fillStyle = "#7a5838"; g.strokeStyle = "#241726"; g.lineWidth = 6;
  for (const dx of [-150 * K, 128 * K]) { g.fillRect(bx + dx, seatY, 22 * K, sh); g.strokeRect(bx + dx, seatY, 22 * K, sh); }
  g.fillRect(bx - 185 * K, seatY - 16 * K, 370 * K, 38 * K); g.strokeRect(bx - 185 * K, seatY - 16 * K, 370 * K, 38 * K);

  // ---------------- shopkeeper: stands on the right, one line ----------------
  const ik = idle(t, SHOPKEEPER.seed), talkK = talkShape(LINE_SHOP, t);
  const exprK: Expr = f < 150 ? "neutral" : f < 202 ? "nervous" : f < 246 ? "pained" : "neutral";
  const palm = gestureK(f, 206, 238);
  place(g, SHOP_AT, false, (p) => bodyFront(p, SHOPKEEPER.outfit, {
    mode: "stand", seed: SHOPKEEPER.seed, facing: -1, expr: exprK, talk: talkK, look: -0.8,
    breath: ik.breath, tilt: ik.tilt, headTilt: ik.headTilt, blink: Math.max(ik.blink, changeBlink(f, [150, 202, 246])),
    gesture: palm ? { name: "facepalm", k: palm } : undefined,
  }));

  // ---------------- secretary: seated, stands up, bans lending, reacts ----------------
  const is = idle(t, SECRETARY.seed), talkS = talkShape(LINE_SEC, t);
  const exprS: Expr = f < 62 ? "neutral" : f < 158 ? "stern" : f < 204 ? "shock" : f < 248 ? "nervous" : "stern";
  const wag = gestureK(f, 92, 136), chest = gestureK(f, 160, 194), point = gestureK(f, 254, 304); // one-handed (in the shots his right hand holds the rule book; rise mode has no prop, so it is left out here)
  place(g, SEC_AT, false, (p) => bodyFront(p, SECRETARY.outfit, {
    mode: "rise", pose: riseK(f, 66, 12), seed: SECRETARY.seed, facing: f >= 204 && f < 248 ? 1 : -1, expr: exprS, talk: talkS,
    look: f >= 204 && f < 248 ? 0.9 : -0.8,
    breath: is.breath, tilt: is.tilt, headTilt: is.headTilt + (f >= 158 && f < 204 ? -4 : 0), blink: Math.max(is.blink, changeBlink(f, [62, 158, 204, 248])),
    gesture: wag ? { name: "wag", k: wag, t, side: -1 } : chest ? { name: "chest", k: chest, side: -1 } : point ? { name: "point", k: point, side: -1 } : undefined,
  }));

  // ---------------- schemer: walks in, listens, replies, runs off ----------------
  const ia = idle(t, SCHEMER.seed), talkA = talkShape(LINE_SCH, t);
  if (f < 62) {
    const gt = gait(walkIn, f, 0, 60, { stride: 0.8 });
    place(g, walkIn(f)[0], gt.dir[0] < 0, (p) => bodySide(p, SCHEMER.outfit, { mode: gt.mode, feet: gt.feet, stride: 0.8, seed: SCHEMER.seed, expr: "neutral", blink: ia.blink }));
  } else if (f < 250) {
    const exprA: Expr = f < 96 ? "neutral" : f < 146 ? "smile" : f < 198 ? "smile" : "grin";
    const offer = gestureK(f, 150, 194);
    place(g, SCH_STOP[0], false, (p) => bodyFront(p, SCHEMER.outfit, {
      mode: "stand", seed: SCHEMER.seed, facing: 1, expr: exprA, talk: talkA, look: f >= 200 && f < 246 ? 1 : 0.8,
      breath: ia.breath, tilt: ia.tilt, headTilt: ia.headTilt, blink: Math.max(ia.blink, changeBlink(f, [96, 198])),
      gesture: offer ? { name: "shrug", k: offer } : undefined,
    }));
  } else {
    const gt = gait(runOff, f, 250, 296, { run: true, stride: 0.85 });
    place(g, runOff(f)[0], gt.dir[0] < 0, (p) => bodySide(p, SCHEMER.outfit, { mode: gt.mode, feet: gt.feet, stride: 0.85, seed: SCHEMER.seed, expr: "grin" }));
  }

  // ---------------- the spoken word (so the lip movement can be judged without sound) + the section label ----------------
  const word = [...LINE_SEC, ...LINE_SCH, ...LINE_SHOP].find((w) => t >= w.s && t < w.e);
  if (word) {
    g.font = "900 92px sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
    g.lineWidth = 16; g.strokeStyle = "#000"; g.strokeText(word.w, W / 2, 1690);
    g.fillStyle = "#fff"; g.fillText(word.w, W / 2, 1690);
  }
  const label = [...LABELS].reverse().find(([f0]) => f >= f0);
  g.textAlign = "left"; g.font = "700 34px sans-serif"; g.fillStyle = "#241726";
  g.fillText("ACTING TEST: Golmaal Dham cast", 40, 90);
  g.font = "500 28px sans-serif"; g.fillText("schemer  /  secretary  /  shopkeeper", 40, 132);
  if (label) { g.font = "500 30px sans-serif"; g.fillText(label[1], 40, 180); }
};
