// Shorts cover for "Why Were This Village's Cows Vanishing?" (thumbnail skill, 2026-12-19; see BRIEF.md).
// A flat 2D picture in the video's own drawing style: frame 1's cow from behind (animals.ts), the farmer's hand finishing
// the painted eyes on its rump, and the glowing eyes watching from the dark grass at sunset. Run from video/:
//   npx esbuild ../shorts/eyecows/thumbnail/make_cover.ts --bundle --platform=node --format=cjs --external:@napi-rs/canvas \
//     --alias:three=$PWD/node_modules/three --outfile=node_modules/.ec_cover.cjs && node node_modules/.ec_cover.cjs [LINE1 LINE2] [out.png]
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { Pen } from "../../../video/src/videos/eyecows/toon";
import * as A from "../../../video/src/videos/eyecows/animals";
import * as D from "../../../video/src/videos/eyecows/stoon";

type P2 = [number, number];
GlobalFonts.registerFromPath("public/fonts/Montserrat-VF.ttf", "Mont");
const L1 = process.argv[2] ?? "WHO'S", L2 = process.argv[3] ?? "WATCHING?", OUT = process.argv[4] ?? "../shorts/eyecows/thumbnail/cover.png";
const W = 1080, H = 1920, cv = createCanvas(W, H), g = cv.getContext("2d") as any, p = new Pen(g);
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const HOR = 930; // the horizon line

// ---- sunset sky: deep plum at the top (behind the words), orange, a pale gold band at the horizon, a big low sun ----
{ const q = g.createLinearGradient(0, 0, 0, HOR); q.addColorStop(0, "#3a1f5c"); q.addColorStop(0.38, "#a03e62"); q.addColorStop(0.7, "#f2783a"); q.addColorStop(1, "#ffc964");
  g.fillStyle = q; g.fillRect(0, 0, W, HOR); }
{ const q = g.createRadialGradient(520, 880, 60, 520, 880, 620); q.addColorStop(0, "rgba(255,240,170,0.75)"); q.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = q; g.fillRect(0, 0, W, HOR); }
p.ell(520, 860, 200, 200, "#ffe9a0", 0); p.ell(520, 860, 170, 170, "#fff6cf", 0);

// ---- the ground: dry golden savanna, darker toward the lens ----
{ const q = g.createLinearGradient(0, HOR, 0, H); q.addColorStop(0, "#c98a3e"); q.addColorStop(0.35, "#a8682e"); q.addColorStop(1, "#6a3a22"); g.fillStyle = q; g.fillRect(0, HOR, W, H - HOR); }
for (let i = 0; i < 40; i++) { const x = W * hh(i, 1), y = HOR + 40 + (H - HOR) * hh(i, 2) ** 1.4, s = 10 + 26 * hh(i, 3) * (y - HOR) / 600;
  p.stroke([[x - s, y], [x - s * 0.3, y - s * 1.2]], 4, "rgba(70,36,20,0.35)"); p.stroke([[x + s * 0.2, y], [x + s * 0.6, y - s]], 4, "rgba(70,36,20,0.35)"); }

// ---- tall grass at the horizon, dark against the sun (left and right of the cow), the eyes hide in the right clump ----
const blades = (x0: number, x1: number, h0: number, h1: number, n: number, seed: number, col: string[]) => {
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * hh(i, seed), h = h0 + (h1 - h0) * hh(i, seed + 1), lean = (hh(i, seed + 2) - 0.5) * 70, w = 7 + 7 * hh(i, seed + 3);
    g.fillStyle = col[i % col.length]; g.beginPath(); g.moveTo(x - w, HOR + 30); g.quadraticCurveTo(x + lean * 0.3, HOR - h * 0.5, x + lean, HOR - h); g.quadraticCurveTo(x + lean * 0.3 + w * 0.4, HOR - h * 0.5, x + w, HOR + 30); g.fill(); }
};
const DARK = ["#3a2440", "#2f1e3a", "#46294a"];
g.fillStyle = "#3a2440"; g.beginPath(); g.ellipse(930, HOR + 10, 260, 110, 0, Math.PI, 0); g.fill();
g.beginPath(); g.ellipse(60, HOR + 10, 200, 80, 0, Math.PI, 0); g.fill();
blades(640, 1090, 120, 300, 70, 11, DARK);
blades(-20, 260, 80, 200, 40, 21, DARK);
// the eyes in the right clump: almond yellow eyes with slit pupils and a soft glow, plum blades drawn across them
{ const ex = 890, ey = 800, gap = 176;
  for (const sd of [-1, 1]) {
    const x = ex + sd * gap / 2, q = g.createRadialGradient(x, ey, 0, x, ey, 140); q.addColorStop(0, "rgba(255,226,110,0.55)"); q.addColorStop(1, "rgba(255,220,90,0)");
    g.fillStyle = q; g.beginPath(); g.ellipse(x, ey, 140, 90, 0, 0, 7); g.fill();
    const w = 58, h = 32; g.fillStyle = "#fff07a"; g.beginPath(); g.moveTo(x - w, ey + sd * 3); g.quadraticCurveTo(x, ey - 2 * h, x + w, ey - sd * 5); g.quadraticCurveTo(x, ey + 2 * h, x - w, ey + sd * 3); g.fill();
    g.fillStyle = "#2a1408"; g.beginPath(); g.ellipse(x + 3 * sd, ey, 8, h * 0.92, 0, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - 16, ey - 9, 6, 5, 0, 0, 7); g.fill();
  }
  const fb = (x0: number, h: number, lean: number, w: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0 - w, HOR + 30); g.quadraticCurveTo(x0 + lean * 0.3, HOR - h * 0.5, x0 + lean, HOR - h); g.quadraticCurveTo(x0 + lean * 0.3 + w * 0.4, HOR - h * 0.5, x0 + w, HOR + 30); g.fill(); };
  for (const [x0, h, l] of [[792, 210, 30], [868, 190, -26], [918, 230, 22], [1002, 200, -18], [1040, 170, 30]]) fb(x0, h, l, 10, "#2a1a34");
}
blades(700, 1080, 40, 150, 26, 31, ["#2a1a34", "#352040"]);

// ---- the cow from behind, big: rump eyes at about y 1190, the head turned back over its shoulder at us ----
const CS = 1.25, CX = 0, CY = 1190 - 492 * CS;
g.save(); g.shadowColor = "rgba(40,16,24,0.45)"; g.shadowBlur = 0; g.restore();
p.ell(CX + 500 * CS, CY + 880 * CS, 400, 46, "rgba(60,26,20,0.45)", 0);
g.save(); g.translate(CX, CY); g.scale(CS, CS);
A.cowRear(new Pen(g), { coat: 0, eyes: "good", head: "turn", turn: 1, face: "shock", tail: 0.08, look: [-0.15, 0.05], light: Math.PI * -0.35 });
g.restore();
// warm rim light on the top of the back from the sun behind
{ g.save(); g.globalCompositeOperation = "source-atop"; g.restore(); }

// ---- the farmer's hand comes in from the right, finishing the last stroke of the brow over the second eye ----
const RE: P2 = [CX + (562 + A.REAR_DX) * CS, 1190], RR = 74 * CS;
const tip: P2 = [RE[0] + RR * 1.0, RE[1] - RR * 1.1];
// (the brush drawn here like stoon.brushHeld, without the rig's thin reach arm; the forearm leaves the frame at the right)
{ const u = 3.6, ux = 0.8, uy = -0.6, nx = -uy, ny = ux, L = 74 * u * 0.72, P = new Pen(g);
  const grip: P2 = [tip[0] + ux * L, tip[1] + uy * L], neck: P2 = [tip[0] + ux * 26 * u, tip[1] + uy * 26 * u];
  P.band([neck, [grip[0] + ux * 30 * u, grip[1] + uy * 30 * u]], "#c8823a", 7 * u, 2 * u, "round");
  const fw = 16 * u, f0: P2 = [neck[0] + ux * 2 * u, neck[1] + uy * 2 * u], f1: P2 = [tip[0] + ux * 16 * u, tip[1] + uy * 16 * u];
  P.poly([[f0[0] + nx * fw * 0.7, f0[1] + ny * fw * 0.7], [f1[0] + nx * fw, f1[1] + ny * fw], [f1[0] - nx * fw, f1[1] - ny * fw], [f0[0] - nx * fw * 0.7, f0[1] - ny * fw * 0.7]], "#c8ccd8", 2.4 * u);
  P.poly([[f1[0] + nx * fw, f1[1] + ny * fw], [tip[0] + nx * fw * 1.05, tip[1] + ny * fw * 1.05], [tip[0] - ux * 3 * u, tip[1] - uy * 3 * u], [tip[0] - nx * fw * 1.05, tip[1] - ny * fw * 1.05], [f1[0] - nx * fw, f1[1] - ny * fw]], D.PAINT, 2.6 * u);
  // the whole forearm: skin from the fist to the edge, the blue short sleeve just outside the frame
  const elb: P2 = [grip[0] + 190, grip[1] - 40];
  p.stroke([grip, elb], 74, "#1a102c"); p.stroke([grip, elb], 56, D.FARMER.skin!);
  p.stroke([[elb[0] - 20, elb[1]], [elb[0] + 120, elb[1] - 30]], 110, "#1a102c"); p.stroke([[elb[0] - 10, elb[1]], [elb[0] + 120, elb[1] - 30]], 90, D.FARMER.jacket);
  p.ell(grip[0] + 4, grip[1] + 2, 44, 40, D.FARMER.skin!, 10);
  for (const k of [-1, 0, 1]) p.stroke([[grip[0] - 6 + k * 15, grip[1] + 34], [grip[0] - 14 + k * 15, grip[1] + 8]], 6);
  p.ell(grip[0] - 26, grip[1] - 22, 17, 14, D.FARMER.skin!, 8); }

// ---- the words: two lines in the upper band, clear of the Shorts UI ----
let y = 240;
for (const [t, col, max] of [[L1, "#ffffff", 172], [L2, "#ffe14a", 210]] as [string, string, number][]) {
  let s = max; const f = () => { g.font = `900 ${s}px Mont`; return g.measureText(t).width + 34; }; while (f() > 960) s -= 4;
  g.textAlign = "center"; g.textBaseline = "alphabetic"; const m = g.measureText(t), asc = m.actualBoundingBoxAscent, b = y + asc;
  g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 26; g.shadowOffsetX = 8; g.shadowOffsetY = 12; g.lineWidth = 36; g.strokeStyle = "#1a102c"; g.strokeText(t, W / 2, b); g.restore();
  g.lineWidth = 36; g.strokeStyle = "#1a102c"; g.strokeText(t, W / 2, b); g.fillStyle = col; g.fillText(t, W / 2, b); console.log(t, s, "y", y, b); y = b + 48;
}
writeFileSync(OUT, cv.toBuffer("image/png"));
