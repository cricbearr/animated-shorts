// Our own 2D drawings for "Never Lend Anything in This Society" (Canvas2D through the Pen API): the props that go out
// one at a time and come back multiplied (the steel cup of sugar and the giant sugar sack, the one-rupee coin, the cash
// box, the red plastic chair, the rusty scooter, the balloon and the balloon cloud), the NO LENDING notice, a neighbour's
// arm, sugar spray, water spill, and the neighbours' outfits (stock colony types, our own designs).
import { Pen, INK, Outfit, mix } from "./toon";
import { txt } from "./ftoon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rect = (p: Pen, x0: number, y0: number, x1: number, y1: number, fill: string, ol = 8) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, ol);

// ---------------- the neighbours (crowd, doorways, the aunty, the uncle, the kid) ----------------
const SKINS_IN = ["#d9a273", "#c99067", "#e2ad80", "#b97c56", "#e8b98e"];
const KURTA = ["#f0e6cc", "#7fb2d8", "#e2b04a", "#9fcf8a", "#d88a6a", "#c8c2e8"];
const SAREE = ["#d8423a", "#e2a83a", "#2f8a6a", "#c25a9a", "#3f6aa8", "#e86a2a"];
/** neighbour v: men in kurta-pyjama (some bald, some moustached), women in sarees with a bun, a few kids */
export const neighbour = (v: number): Outfit => {
  const skin = SKINS_IN[v % SKINS_IN.length], k = v % 7;
  if (k === 2 || k === 5) return { jacket: SAREE[(v * 3) % SAREE.length], dress: SAREE[(v * 5 + 1) % SAREE.length], pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#1e1714", bun: "#1e1714", skin };
  if (k === 6) return { jacket: ["#f08a2c", "#3f8ad0", "#e2453c"][v % 3], pants: "#2f3550", boots: "#f4f1ea", hat: "hair", hair: "#1e1714", skin, build: "kid", sleeve: "short" };
  const o: Outfit = { jacket: KURTA[v % KURTA.length], pants: "#ece4d0", boots: "#6a4128", skin, skirt: { col: KURTA[v % KURTA.length], len: 0.4 },
    hat: v % 4 === 1 ? "bald" : "hair", hair: v % 3 ? "#1e1714" : "#8d8a86" };
  if (v % 3 === 1) o.moustache = "#2a201a";
  if (v % 5 === 3) o.build = "stout";
  return o;
};
/** the aunty who takes the chair (L5) and the uncle who takes the scooter (L8): fixed neighbours */
export const AUNTY: Outfit = { jacket: "#f6d24a", dress: "#c25a9a", pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#3a2a22", bun: "#3a2a22", skin: "#d9a273" };
export const UNCLE: Outfit = { jacket: "#f0e6cc", pants: "#ece4d0", boots: "#6a4128", hat: "bald", hair: "#8d8a86", moustache: "#8d8a86", skin: "#c99067", skirt: { col: "#f0e6cc", len: 0.4 }, glasses: true, build: "stout" };
export const KIDDO: Outfit = { jacket: "#e2453c", pants: "#2f3550", boots: "#f4f1ea", hat: "hair", hair: "#1e1714", skin: "#d9a273", build: "kid", sleeve: "short" };
/** the secretary turning purple with rage (L10) */
export const purple = (o: Outfit): Outfit => ({ ...o, skin: "#a86ac0" });

// ---------------- props ----------------
/** a steel katori brimming with sugar, 300 x 220 */
export const sugarCup = (p: Pen) => {
  p.ol = 9;
  p.ell(150, 100, 118, 34, "#f8f6f0", 9);                                  // the sugar heap
  for (let i = 0; i < 18; i++) p.dot(60 + rnd(i, 1) * 180, 80 + rnd(i, 2) * 30, 3, "#e2ddd0");
  p.poly([[34, 104], [266, 104], [236, 188], [64, 188]], "#c9ced6", 9);   // the steel bowl
  p.stroke([[60, 128], [100, 182]], 8, "#eef1f5");
};
/** the giant sugar sack (jute, tied at the top, "SUGAR" stencil), 500 x 600; burst 0..1 spills sugar from a split */
export const sugarSack = (p: Pen, burst = 0) => {
  p.ol = 11;
  const body: P2[] = [[120, 150], [380, 150], [430, 260], [450, 470], [400, 570], [100, 570], [50, 470], [70, 260]];
  p.poly(body, "#d9b77a", 11);
  p.clip(body, () => {
    for (let y = 160; y < 580; y += 22) p.stroke([[40, y], [460, y + 6]], 3, "rgba(120,80,40,0.35)");
    for (let x = 60; x < 450; x += 22) p.stroke([[x, 150], [x + 8, 580]], 3, "rgba(120,80,40,0.25)");
  });
  p.poly([[160, 150], [340, 150], [310, 90], [250, 120], [190, 90]], "#d9b77a", 10);   // the gathered neck
  p.band([[170, 152], [330, 152]], "#8a5a34", 16, 4);                                  // the rope tie
  txt(p, "SUGAR", 250, 380, 92, "#c8323a", { stroke: "#f6efdc", sw: 6, maxW: 300 });
  if (burst > 0) for (let i = 0; i < 26; i++) {
    const a = rad(-160 + 140 * rnd(i, 3)), d = 40 + 220 * burst * (0.5 + rnd(i, 4));
    p.dot(250 + d * Math.cos(a), 160 + d * Math.sin(a) * 0.8, 6 + 6 * rnd(i, 5), "#fbfaf6");
  }
};
/** sugar spraying out on the impact, 500 x 500 */
export const sugarSpray = (p: Pen, t: number) => {
  for (let i = 0; i < 60; i++) {
    const a = rnd(i, 1) * Math.PI * 2, d = (60 + 200 * rnd(i, 2)) * (0.25 + t), y = 250 + d * Math.sin(a) + 120 * t * t;
    p.g.globalAlpha = Math.max(0, 1 - t * 0.9);
    p.dot(250 + d * Math.cos(a), y, 4 + 5 * rnd(i, 3), i % 3 ? "#ffffff" : "#ece6d6");
  }
  p.g.globalAlpha = 1;
};
/** a neighbour's arm reaching out of a door toward screen-left, 400 x 160 (the hand at the left end) */
export const reachArm = (p: Pen, skin = "#d9a273", sleeve = "#7fb2d8") => {
  p.stroke([[400, 90], [150, 82]], 40, INK); p.stroke([[400, 90], [150, 82]], 30, sleeve);
  p.stroke([[160, 82], [70, 78]], 30, INK); p.stroke([[160, 82], [70, 78]], 22, mix(skin, INK, 0.2));
  p.ell(58, 76, 26, 22, INK, 0);
};
/** the one-rupee coin, 300 x 300; spin turns it edge-on */
export const rupee = (p: Pen, spin = 0) => {
  const k = Math.max(0.15, Math.abs(Math.cos(spin)));
  p.ol = 10;
  p.ell(150, 150, 120 * k, 120, "#b8bcc4", 10);
  p.ell(150, 150, 96 * k, 96, "#d8dce2", 5);
  if (k > 0.6) txt(p, "1", 150, 158, 130, "#5a5f68", { maxW: 170 * k });
};
/** the shop's cash box (galla): a small red tin box with a yellow rim and a hasp, lid flipped open toward the back so
 *  the inside shows (coins, or the bare bottom when empty = 1), seen from the front and a little above; 400 x 300 */
export const cashBox = (p: Pen, open = 1, empty = 0) => {
  p.ol = 10;
  const lidH = 70 * open;
  p.poly([[90, 110], [310, 110], [330, 110 - lidH], [70, 110 - lidH]], "#a8232c", 9);           // the open lid behind
  p.poly([[96, 108], [304, 108], [318, 116 - lidH * 0.85], [82, 116 - lidH * 0.85]], "#7a1a22", 0);
  p.poly([[70, 110], [330, 110], [345, 150], [55, 150]], empty > 0.5 ? "#3a2a2a" : "#5a4630", 9); // the inside (top face)
  if (empty < 0.5) for (let i = 0; i < 14; i++) p.ell(95 + (i % 7) * 34, 124 + Math.floor(i / 7) * 14, 15, 7, i % 3 ? "#d8dce2" : "#e8c45a", 3);
  p.poly([[55, 150], [345, 150], [335, 275], [65, 275]], "#d23a3a", 10);                         // the front
  p.band([[58, 160], [342, 160]], "#f2c84a", 10, 3);                                             // the rim
  p.poly([[180, 165], [220, 165], [220, 215], [180, 215]], "#f2c84a", 6);                         // the hasp
  p.ell(200, 228, 16, 16, "#c9ced6", 5);                                                         // a little padlock ring
};
/** a red plastic chair (the kind every colony has), 3/4 view, 300 x 400; v tints it */
export const plasticChair = (p: Pen, v = 0) => {
  p.ol = 9;
  const c = ["#d8323a", "#c82a32", "#e0403a"][v % 3], dk = mix(c, INK, 0.3);
  p.poly([[70, 40], [230, 40], [250, 200], [50, 200]], c, 9);                // back
  for (let k = 0; k < 3; k++) p.poly([[100 + k * 36, 70], [118 + k * 36, 70], [120 + k * 36, 170], [98 + k * 36, 170]], dk, 0);
  p.poly([[40, 200], [260, 200], [285, 250], [20, 250]], c, 9);              // seat
  for (const [a, b] of [[[40, 250], [30, 385]], [[260, 250], [272, 385]], [[90, 250], [96, 360]], [[210, 250], [206, 360]]] as [P2, P2][]) { p.stroke([a, b], 22, INK); p.stroke([a, b], 14, c); }
};
/** the secretary's notice, 400 x 520 */
export const notice = (p: Pen) => {
  p.ol = 8;
  rect(p, 20, 20, 380, 500, "#fbf6e6", 8);
  txt(p, "NOTICE", 200, 92, 72, "#c8323a");
  p.stroke([[60, 140], [340, 140]], 5, "#c8323a");
  txt(p, "NO", 200, 212, 92, "#26408a");
  txt(p, "LENDING", 200, 300, 84, "#26408a", { maxW: 320 });
  for (let k = 0; k < 3; k++) p.stroke([[70, 370 + k * 28], [330 - k * 40, 370 + k * 28]], 6, "rgba(60,40,40,0.45)");
  txt(p, "SECRETARY", 255, 470, 34, "#3a2a22");
  p.ell(200, 34, 12, 12, "#8a8f96", 4);                                      // the nail
};
/** a scooter, side view facing screen-RIGHT, 600 x 420; rusty = patches and a dented mudguard; ph spins the wheels */
export const scooter = (p: Pen, v = 0, rusty = false, ph = 0) => {
  p.ol = 10;
  const body = rusty ? "#7a9a8a" : ["#3f8ad0", "#e2453c", "#f2c84a", "#2f8a6a", "#f08a2c", "#c25a9a"][v % 6];
  const dk = mix(body, INK, 0.3);
  for (const wx of [130, 470]) {
    p.ell(wx, 350, 62, 62, "#2a2a2e", 10); p.ell(wx, 350, 30, 30, "#c9ced6", 6);
    for (let k = 0; k < 3; k++) { const a = ph * Math.PI * 2 + (k * Math.PI * 2) / 3; p.stroke([[wx, 350], [wx + 26 * Math.cos(a), 350 + 26 * Math.sin(a)]], 5); }
  }
  // the rear body (the curved cowl over the engine), the floorboard, the front shield + handlebar
  p.poly([[60, 300], [70, 220], [140, 180], [300, 200], [330, 300]], body, 10);
  p.poly([[300, 290], [430, 290], [440, 320], [300, 320]], dk, 8);
  p.poly([[410, 300], [450, 110], [500, 110], [490, 300]], body, 10);
  p.stroke([[470, 110], [460, 60]], 12); p.stroke([[420, 60], [520, 60]], 14);
  p.ell(530, 120, 22, 18, "#fff6c8", 6);                                    // headlamp
  p.poly([[110, 180], [290, 180], [280, 150], [120, 150]], "#3a2a22", 8);   // the seat
  p.poly([[420, 300], [520, 300], [540, 340], [400, 340]], body, 8);        // front mudguard
  if (rusty) {
    for (let i = 0; i < 7; i++) p.ell(100 + rnd(i, 1) * 220, 220 + rnd(i, 2) * 70, 14 + 10 * rnd(i, 3), 9 + 6 * rnd(i, 4), "#a8582a", 0);
    p.stroke([[440, 140], [470, 190]], 5, "#5a3a26");
  }
};
/** one balloon on its string, 200 x 420 (the string's end at the bottom centre) */
export const balloon = (p: Pen, v = 0, t = 0) => {
  p.ol = 8;
  const c = ["#e2453c", "#f6d24a", "#3f8ad0", "#6ab04c", "#c25a9a", "#f08a2c"][v % 6];
  const pts: P2[] = [];
  for (let i = 0; i <= 12; i++) pts.push([100 + 8 * Math.sin(i * 0.9 + t * 6), 170 + i * 20]);
  p.stroke(pts, 4);
  p.ell(100, 95, 80, 92, c, 8);
  p.poly([[90, 186], [110, 186], [100, 172]], c, 6);
  p.ell(72, 64, 16, 24, "rgba(255,255,255,0.6)", 0);
};
/** a cloud of a thousand balloons, 1000 x 800, with strings converging to the bottom centre (the tank's lid) */
export const balloonCloud = (p: Pen, k = 1, t = 0) => {
  const cols = ["#e2453c", "#f6d24a", "#3f8ad0", "#6ab04c", "#c25a9a", "#f08a2c", "#f4f1ea"];
  const n = Math.round(160 * k);
  for (let i = 0; i < Math.min(40, n); i++) { const x = 500 + (rnd(i, 1) - 0.5) * 760, y = 120 + rnd(i, 2) * 380; p.stroke([[x, y + 40], [500, 790]], 2, "rgba(36,23,38,0.55)"); }
  for (let i = 0; i < n; i++) {
    const a = rnd(i, 3) * Math.PI * 2, r = Math.sqrt(rnd(i, 4)) * 420, x = 500 + r * Math.cos(a) * 1.05 + 6 * Math.sin(t * 3 + i), y = 330 + r * Math.sin(a) * 0.62;
    const s = 26 + 12 * rnd(i, 5);
    p.ell(x, y, s, s * 1.15, cols[i % cols.length], 5);
    p.ell(x - s * 0.3, y - s * 0.35, s * 0.2, s * 0.28, "rgba(255,255,255,0.55)", 0);
  }
};
/** water spilling from the lifted tank's pipe, 300 x 500 */
export const waterSpill = (p: Pen, t: number) => {
  for (let k = 0; k < 3; k++) {
    const pts: P2[] = [];
    for (let i = 0; i <= 10; i++) pts.push([150 + (k - 1) * 18 + 10 * Math.sin(i * 0.8 + t * 9 + k), 20 + i * 46]);
    p.line(pts, "rgba(140,200,240,0.9)", 18 - k * 4, false);
  }
  for (let i = 0; i < 10; i++) p.dot(150 + (rnd(i, 1) - 0.5) * 120, 470 - ((t * 300 + i * 47) % 200), 6, "rgba(170,220,250,0.9)");
};
