// Our own 2D drawings for "Lies Make Your Shadow Grow" (Canvas2D through the Pen API): the family and the building's
// people (stock types, our own designs), the props (dad's grocery bags, the potted plant, the measuring tape, mom's
// steel dish, the rice pot, a spoonful of rice) and the in-world signs (4B plate, SHADOW LIMIT, SCHOOL BUS).
import { Pen, Outfit } from "./toon";
import { txt } from "./ftoon";

type P2 = [number, number];
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rect = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string, ol = 8) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, ol);

// ---------------- people ----------------
/** the dad: tired, kind; faded blue work shirt, grey trousers, a moustache, a little grey at the temples */
export const DAD: Outfit = { jacket: "#5f86b0", pants: "#4a4d5a", boots: "#4a3428", hat: "hair", hair: "#2a2220", moustache: "#2a2220", skin: "#c99067", buttons: "#e8e2d4", sleeve: "short" };
/** mom: green saree, mustard blouse, a bun */
export const MOM: Outfit = { jacket: "#e2a83a", dress: "#2f8a6a", pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#1e1714", bun: "#1e1714", skin: "#d9a273" };
/** the narrator (red half-sleeve shirt: the same kid in every place) and his little sister */
export const NARR: Outfit = { jacket: "#e2453c", pants: "#2f3550", boots: "#f4f1ea", hat: "hair", hair: "#1e1714", skin: "#c99067", build: "kid", sleeve: "short" };
export const SISTER: Outfit = { jacket: "#f4b6c8", dress: "#d8508a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#1e1714", bun: "#1e1714", skin: "#c99067", build: "kid" };
/** the 4B lady (yellow and magenta saree), the gossip uncle (cream kurta, specs), the landlord (maroon vest) */
export const LADY4B: Outfit = { jacket: "#f6d24a", dress: "#c25a9a", pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#3a2a22", bun: "#3a2a22", skin: "#e2ad80" };
export const GOSSIP_O: Outfit = { jacket: "#f0e6cc", pants: "#ece4d0", boots: "#6a4128", hat: "bald", hair: "#8d8a86", moustache: "#8d8a86", skin: "#c99067", skirt: { col: "#f0e6cc", len: 0.4 }, glasses: true, build: "stout" };
/** school kids in uniform (white shirt, navy shorts) */
export const uniform = (v: number): Outfit => ({
  jacket: "#f4f1ea", pants: "#2f3550", boots: "#2a2a30", build: "kid", sleeve: "short", hat: "hair",
  hair: ["#1e1714", "#3a2a22", "#1e1714"][v % 3], skin: ["#d9a273", "#e2ad80", "#b97c56"][v % 3], buttons: "#c9c2b0",
});

// ---------------- props ----------------
/** a brown paper grocery bag with greens and a loaf poking out, 300 x 360 */
export const groceryBag = (p: Pen, v = 0) => {
  p.ol = 9;
  p.poly([[110, 40], [140, 10], [150, 70]], "#4f9a3a", 8);                              // leaves
  p.poly([[160, 60], [190, 4], [214, 22], [196, 80]], "#62b04a", 8);
  if (v) p.ell(200, 70, 46, 30, "#e2a85a", 8, 0, 360, -0.4); else p.ell(110, 76, 34, 34, "#e2453c", 8);
  p.poly([[50, 90], [250, 90], [266, 350], [34, 350]], "#c9935a", 9);                  // the bag
  p.poly([[50, 90], [250, 90], [244, 124], [56, 124]], "#b47e48", 0);                  // folded rim
  for (let i = 0; i < 4; i++) p.stroke([[80 + i * 46, 140], [74 + i * 50, 340]], 3, "rgba(90,60,30,0.25)");
};
/** a terracotta pot with a leafy plant, 300 x 400; tilt is drawn by the card's roll */
export const plantPot = (p: Pen) => {
  p.ol = 9;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42, r = 120 + 30 * rnd(i, 1), x = 150 + Math.cos(a) * r, y = 230 + Math.sin(a) * r;
    p.poly([[150, 230], [x - 26, y + 10], [x, y - 8], [x + 24, y + 12]], i % 2 ? "#4f9a3a" : "#62b04a", 8);
  }
  p.poly([[70, 230], [230, 230], [210, 390], [90, 390]], "#c8643a", 9);
  p.poly([[60, 220], [240, 220], [240, 256], [60, 256]], "#d8743f", 9);
};
/** pot shards and soil after the crash, 400 x 200 */
export const plantCrash = (p: Pen) => {
  p.ol = 8;
  p.ell(200, 150, 170, 40, "#5a3b2a", 0);
  p.poly([[60, 150], [120, 120], [140, 170]], "#c8643a", 8); p.poly([[250, 110], [320, 130], [290, 170]], "#d8743f", 8);
  p.poly([[160, 170], [210, 140], [230, 180]], "#c8643a", 8);
  for (let i = 0; i < 4; i++) p.poly([[180 + i * 20, 130], [150 + i * 30, 60 + i * 8], [200 + i * 18, 90]], i % 2 ? "#4f9a3a" : "#62b04a", 7);
};
/** a yellow measuring tape lying flat, 1000 x 80 (ticks every 10 units, a number every 100) */
export const tapeStrip = (p: Pen) => {
  p.ol = 6;
  rect(p, 6, 10, 994, 70, "#f6d24a", 6);
  for (let x = 20; x < 990; x += 20) p.stroke([[x, 12], [x, x % 100 === 0 ? 46 : 30]], 3, "#2a2220");
  for (let k = 1; k < 10; k++) txt(p, String(k), k * 100 + 14, 56, 22, "#c8323a");
};
/** the tape-measure case held in a hand, 200 x 200 */
export const tapeCase = (p: Pen) => { p.ol = 8; p.ell(100, 100, 80, 80, "#e2453c", 9); p.ell(100, 100, 30, 30, "#f6efdc", 7); p.poly([[170, 120], [200, 120], [200, 150], [170, 150]], "#f6d24a", 6); };
/** mom's steel dish with a lid of steam, 300 x 200 */
export const steelDish = (p: Pen) => {
  p.ol = 8;
  p.ell(150, 80, 120, 34, "#e8a23a", 8);
  p.poly([[30, 84], [270, 84], [240, 170], [60, 170]], "#c9ced6", 8);
  p.stroke([[64, 104], [94, 162]], 8, "#eef1f5");
};
/** the rice pot on the table, 300 x 240 */
export const ricePot = (p: Pen) => {
  p.ol = 9;
  p.ell(150, 70, 110, 30, "#fffaf0", 9);
  for (let i = 0; i < 14; i++) p.dot(70 + rnd(i, 2) * 160, 60 + rnd(i, 3) * 22, 4, "#e8e0cc");
  p.poly([[40, 74], [260, 74], [244, 220], [56, 220]], "#b8bec8", 9);
  p.stroke([[70, 96], [86, 206]], 9, "#dfe3ea");
  p.poly([[16, 96], [40, 90], [40, 120], [16, 116]], "#8a8f96", 7); p.poly([[284, 96], [260, 90], [260, 120], [284, 116]], "#8a8f96", 7);
};
/** a spoonful of rice travelling between plates, 240 x 160 */
export const riceSpoon = (p: Pen) => {
  p.ol = 8;
  p.stroke([[20, 120], [130, 84]], 12, "#b8bec8");
  p.ell(170, 76, 56, 34, "#c9ced6", 8);
  p.ell(170, 62, 48, 26, "#fffaf0", 7);
};

// ---------------- signs ----------------
const panel = (p: Pen, w: number, h: number, bg: string, edge: string) => { rect(p, 6, 6, w - 6, h - 6, edge, 8); rect(p, 6 + h * 0.06, 6 + h * 0.06, w - 6 - h * 0.06, h - 6 - h * 0.06, bg, 0); };
/** brass door plate: 4B, 240 x 160 */
export const plate4B = (p: Pen) => { panel(p, 240, 160, "#e8c45a", "#5a3b2a"); txt(p, "4B", 120, 86, 96, "#3a2318"); };
/** SHADOW LIMIT 2 METRES, 520 x 420 */
export const limitSign = (p: Pen) => {
  panel(p, 520, 420, "#fff3c4", "#c8323a");
  txt(p, "SHADOW", 260, 100, 84, "#c8323a"); txt(p, "LIMIT", 260, 188, 84, "#c8323a"); txt(p, "2 METRES", 260, 306, 74, "#26408a");
};
/** SCHOOL BUS stop sign on its pole, 300 x 1000 */
export const busSign = (p: Pen) => {
  p.ol = 8;
  rect(p, 138, 300, 162, 990, "#8a8f96", 7);
  rect(p, 20, 30, 280, 330, "#2f6fd6", 9); rect(p, 36, 46, 264, 314, "#f6d24a", 0);
  txt(p, "SCHOOL", 150, 130, 62, "#1f2a44"); txt(p, "BUS", 150, 232, 92, "#1f2a44");
};
export type { P2 };
