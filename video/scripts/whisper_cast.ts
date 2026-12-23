// Sheet of the parrot and the dog (drawings only, no render): big, as a black shape, and at the size they have on a phone. -> out/whisper_cast.png
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { Pen } from "../src/shared/actor/rig/toon";
import { Bird, Dog, drawBird, drawDogCut, drawDogMop, drawEyes } from "../src/videos/whisper/animals";
type Fn = (g: Pen) => void; const B = (o: Bird): Fn => (g) => drawBird(g, o), C = (o: Dog = {}): Fn => (g) => drawDogCut(g, o);
const bored: Bird = { lid: 0.5, brow: [-0.1, 0.25], towel: true };
/** label, drawing, metres of card scale, metres of frame height in its shot */
const cells: [string, Fn, number, number][] = [["18 shape", B({ dark: 1, glow: true, head: 38, hunch: 1, crest: 0 }), 0.62, 4.7], ["20 back", B({ back: true, head: 180, towel: true }), 0.62, 1.35], ["20 turn", B({ ...bored, back: true, head: 85 }), 0.62, 1.35], ["20 look", B({ ...bored, back: true, head: 14, look: [0.3, -0.5] }), 0.62, 1.35], ["20 comb", B({ ...bored, comb: 1, head: 0 }), 0.62, 1.35], ["20 talk", B({ ...bored, comb: 1, beak: 0.9, brow: [0.2, 0.6] }), 0.62, 1.35], ["21 pedal", B({ ...bored, press: 1, look: [-0.5, -0.8] }), 0.62, 1.85], ["22 profile", B({ ...bored, head: 88, beak: 1 }), 0.62, 1.5], ["30 awake", B({ lid: 0, crest: 1, beak: 0.7, brow: [0.7, 0.7] }), 1.2, 2.3], ["19 dog", C({ look: [0.2, 0.3] }), 0.88, 1.4], ["19 dog blink", C({ lid: 0.6, shiver: 1, look: [0, 0.6] }), 0.88, 1.4], ["7 mop", (g) => drawDogMop(g, {}), 0.92, 2.5], ["8 rear", (g) => drawDogMop(g, { rear: true, wag: 1 }), 0.9, 1.55]];
const CW = 270, CH = 270, K = CW / 420, W = CW * cells.length, H = CH * 3 + 30, cv = createCanvas(W, H), c = cv.getContext("2d"); c.fillStyle = "#9fb2c6"; c.fillRect(0, 0, W, H);
cells.forEach(([n, fn, sc, fh], i) => { const t = createCanvas(1200, 2000), q = t.getContext("2d"); q.scale(2, 2); fn(new Pen(q as never)); c.drawImage(t, 180, 1140, 840, 860, i * CW, 22, CW, CW * (860 / 840)); c.fillStyle = "#111"; c.font = "16px sans-serif"; c.fillText(n, i * CW + 6, 16);
  const s = createCanvas(1200, 2000), z = s.getContext("2d"); z.drawImage(t, 0, 0); z.globalCompositeOperation = "source-in"; z.fillStyle = "#101014"; z.fillRect(0, 0, 1200, 2000); c.drawImage(s, 180, 1140, 840, 860, i * CW, 30 + CH, CW * 0.9, CH * 0.92);
  const px = (690 / fh) * sc * 0.00216, w = 600 * px, h = 1000 * px; c.save(); c.beginPath(); c.rect(i * CW, 30 + CH * 2, CW, CH); c.clip(); c.drawImage(s, i * CW + CW / 2 - w / 2, 30 + CH * 3 - 30 - h * 0.975, w, h); c.restore(); void K; });
writeFileSync("out/whisper_cast.png", cv.toBuffer("image/png")); void drawEyes;
