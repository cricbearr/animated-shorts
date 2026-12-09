// Acting test for the shared character rig (src/shared/actor): a flat 2D clip, no three.js, so it renders in seconds.
// It shows every rule of RETENTION.md 4d once: a distance-locked walk that settles into a stand, layered idle, a spoken
// line with lip-sync and a pointing gesture, a seated -> standing in-between, a reply with two gestures while the
// listener reacts, and a run. The two characters are placeholders, not the Golmaal Dham cast.
// drawActingTest() is a pure function of the frame, so scripts/actor_sheet.ts can draw the same frames.
import { Pen, bodyFront, bodySide, Outfit, Expr, FrontOpts, UNITS_PER_M } from "../../shared/actor/toon";
import { Word, V3, talkShape, gestureK, gait, moveAt, idle, riseK, changeBlink } from "../../shared/actor/acting";

export const ACTINGTEST_FRAMES = 300;
const FPS = 30;
export const TEST_A: Outfit = { jacket: "#e0803a", pants: "#3b4a6b", boots: "#3a2a22", hat: "hair", hair: "#2a1d18", skin: "#e9b98a" };
export const TEST_B: Outfit = { jacket: "#4f7f5a", pants: "#4a4038", boots: "#2b2320", hat: "hair", hair: "#3a3a3a", skin: "#d9a273", moustache: "#2a201a", build: "stout" };

const K = 0.95, PPM = UNITS_PER_M * K; // design units -> px, px per metre
const GROUND = 1400;
// A walks in (f 0-70), talks (84-148), listens, then runs off past B (242-288). B sits, stands up (150-162), replies (168-235).
const A_STOP: V3 = [0.8, 0, 0], B_AT: V3 = [1.98, 0, 0];
const walkIn = moveAt([-0.75, 0, 0], A_STOP, 0, 70, 0.28), runOff = moveAt(A_STOP, [3.5, 0, 0], 242, 288, 0.2);
const LINE_A: Word[] = [
  { w: "Arre", s: 2.8, e: 3.05 }, { w: "o", s: 3.05, e: 3.18 }, { w: "jhoothe!", s: 3.18, e: 3.7 },
  { w: "Yeh", s: 3.85, e: 4.02 }, { w: "kiski", s: 4.02, e: 4.36 }, { w: "chai", s: 4.36, e: 4.68 }, { w: "hai?", s: 4.68, e: 4.95 },
];
const LINE_B: Word[] = [
  { w: "Meri", s: 5.6, e: 5.9 }, { w: "nahin", s: 5.9, e: 6.22 }, { w: "hai!", s: 6.22, e: 6.5 },
  { w: "I", s: 6.75, e: 6.85 }, { w: "was", s: 6.85, e: 7.02 }, { w: "only", s: 7.02, e: 7.3 }, { w: "holding", s: 7.3, e: 7.65 }, { w: "it.", s: 7.65, e: 7.85 },
];
const LABELS: [number, string][] = [
  [0, "1  WALK: steps locked to the distance, settles into a stand"], [72, "2  IDLE: breathing, weight shift, blinks (not in sync)"],
  [84, "3  SPEAKING: lip movement + pointing gesture"], [150, "4  SEATED -> STANDING: in-between poses"],
  [168, "5  REPLY: finger wag, hand on chest; the listener reacts"], [242, "6  RUN: lean, pumping arms, both feet off the ground"],
];

type G2 = CanvasRenderingContext2D;
const place = (g: G2, xm: number, mirror: boolean, draw: (p: Pen) => void) => {
  const x = xm * PPM;
  g.save();
  g.fillStyle = "rgba(60,40,50,0.18)"; g.beginPath(); g.ellipse(x, GROUND + 5, 170 * K, 27 * K, 0, 0, Math.PI * 2); g.fill();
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
  // bench behind B
  const bx = B_AT[0] * PPM, sh = 160 * K, seatY = GROUND - sh;
  g.fillStyle = "#7a5838"; g.strokeStyle = "#241726"; g.lineWidth = 7;
  for (const dx of [-190 * K, 170 * K]) { g.fillRect(bx + dx, seatY, 22 * K, sh); g.strokeRect(bx + dx, seatY, 22 * K, sh); }
  g.fillRect(bx - 235 * K, seatY - 16 * K, 470 * K, 38 * K); g.strokeRect(bx - 235 * K, seatY - 16 * K, 470 * K, 38 * K);

  // ---------------- B: seated, stands up, replies ----------------
  const ib = idle(t, 5), talkB = talkShape(LINE_B, t);
  const exprB: Expr = f < 96 ? "neutral" : f < 150 ? "shock" : f < 240 ? "stern" : f < 262 ? "shock" : "pained";
  const wag = gestureK(f, 164, 196), chest = gestureK(f, 206, 236), palmF = gestureK(f, 258, 296);
  const fb: FrontOpts = {
    mode: "rise", pose: riseK(f, 150, 12), seed: 5, expr: exprB, talk: talkB, look: f > 250 ? 0.9 : -0.8,
    breath: ib.breath, tilt: ib.tilt, headTilt: ib.headTilt + (f >= 96 && f < 150 ? -4 : 0), blink: Math.max(ib.blink, changeBlink(f, [96, 150, 240, 262])),
    gesture: wag ? { name: "wag", k: wag, t, side: -1 } : chest ? { name: "chest", k: chest } : palmF ? { name: "facepalm", k: palmF } : undefined,
  };
  place(g, B_AT[0], false, (p) => bodyFront(p, TEST_B, fb));

  // ---------------- A: walks in, talks, listens, runs off ----------------
  const ia = idle(t, 3), talkA = talkShape(LINE_A, t);
  if (f < 72) {
    const gt = gait(walkIn, f, 0, 70, { stride: 0.75 });
    place(g, walkIn(f)[0], gt.dir[0] < 0, (p) => bodySide(p, TEST_A, { mode: gt.mode, feet: gt.feet, stride: 0.75, seed: 3, expr: "neutral", blink: ia.blink }));
  } else if (f < 242) {
    const exprA: Expr = f < 84 ? "neutral" : f < 150 ? "stern" : f < 200 ? "neutral" : "nervous";
    const point = gestureK(f, 89, 146), shrug = gestureK(f, 212, 238);
    place(g, A_STOP[0], false, (p) => bodyFront(p, TEST_A, {
      mode: "stand", seed: 3, expr: exprA, talk: talkA, look: 0.8, breath: ia.breath, tilt: ia.tilt + (f >= 200 ? -3 : 0), headTilt: ia.headTilt,
      blink: Math.max(ia.blink, changeBlink(f, [84, 150, 200])),
      gesture: point ? { name: "point", k: point } : shrug ? { name: "shrug", k: shrug } : undefined,
    }));
  } else {
    const gt = gait(runOff, f, 242, 288, { run: true, stride: 0.8 });
    place(g, runOff(f)[0], gt.dir[0] < 0, (p) => bodySide(p, TEST_A, { mode: gt.mode, feet: gt.feet, stride: 0.8, seed: 3, expr: "nervous" }));
  }

  // ---------------- the spoken word (so the lip movement can be judged without sound) + the section label ----------------
  const word = [...LINE_A, ...LINE_B].find((w) => t >= w.s && t < w.e);
  if (word) {
    g.font = "900 92px sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
    g.lineWidth = 16; g.strokeStyle = "#000"; g.strokeText(word.w, W / 2, 1690);
    g.fillStyle = "#fff"; g.fillText(word.w, W / 2, 1690);
  }
  const label = [...LABELS].reverse().find(([f0]) => f >= f0);
  g.textAlign = "left"; g.font = "700 34px sans-serif"; g.fillStyle = "#241726";
  g.fillText("ACTING TEST (placeholder characters)", 40, 90);
  if (label) { g.font = "500 32px sans-serif"; g.fillText(label[1], 40, 140); }
};
