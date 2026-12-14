// The hero's car for "Why He Runs the AC in Winter": a detailed, original compact hatchback in glossy mint green with a
// white roof (our own design). Built in metres, centred on x, nose toward +z, ground at y 0.
//   body       one side-profile extrusion with rounded edges (hood, fenders, doors, hatch) and real wheel-arch cut-outs;
//              a shoulder crease, door shut lines, chrome beltline, black lower cladding and arch flares, door handles,
//              side repeaters, a fuel flap
//   greenhouse curved A-pillars, black B-pillars, body-colour C-pillars, a white crowned roof with black rails and a
//              shark-fin aerial, a roof spoiler; live glass panes (windshield with a black frit border, two side windows
//              a side, the hatch glass) supplied by the caller
//   front      honeycomb grille in a chrome surround with a badge, swept headlights (housing, lens, projector, LED
//              brow), lower intake with fog lamps and a skid plate, number plate, hood creases, black cowl, washer jets,
//              two wipers on pivots, mirrors with indicator strips
//   rear       wrap-round tail lights with light bars, rear plate, reflectors, a diffuser, an exhaust tip, a rear wiper
//   wheels     tyres with rounded sidewalls, five-spoke alloys over a brake disc and a red caliper, centre caps, nuts
//   inside     a two-tone dash (dark top, cream face) with an instrument hood, a centre screen, round vents, the steering
//              wheel (rim, three spokes, red horn pad, column), bolstered seats with inserts and headrests on posts, a
//              rear bench, door trims with armrests and speakers, the headliner, sun visors, the rear-view mirror and a
//              pine air freshener (cast.ts swings it)
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, lam, Batch, quad } from "./build";
import { ctex } from "./paint";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import * as S from "./story";

type P2 = [number, number];
type V3 = [number, number, number];
const col = (key: string, c: string) => lam(key, () => ({ color: c }));
const mats = new Map<string, THREE.Material>();
/** glossy paint: Phong with a soft white highlight, through the same two-tone shading as the world */
const gloss = (key: string, c: string, shine = 70, spec = "#d8e8e0") => {
  let m = mats.get(key);
  if (!m) { m = twoTone(new THREE.MeshPhongMaterial({ color: c, specular: spec, shininess: shine })); mats.set(key, m); }
  return m;
};
const M4 = () => new THREE.Matrix4();
const tr = (x: number, y: number, z: number) => M4().makeTranslation(x, y, z);

/** a side profile (z, y) extruded across the car's width (x), centred on xc; bevel rounds every edge */
const sideExtrude = (pts: P2[], width: number, bevel: number, xc = 0, seg = 4, curve = 16) => {
  const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
  const depth = Math.max(0.001, width - 2 * bevel);
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: curve, steps: 1 });
  g.rotateY(-Math.PI / 2); g.translate(xc + depth / 2, 0, 0);
  return g;
};
/** a front-facing (XY) shape extruded toward +z by d, placed at (x, y, z), leaned back by `lean` radians */
const faceExtrude = (pts: P2[], d: number, at: V3, lean = 0, bevel = 0.006) => {
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 12 });
  g.rotateX(-lean); g.translate(...at);
  return g;
};
const rrect = (w: number, h: number, r: number): P2[] => {
  const pts: P2[] = [], c: [number, number, number][] = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= 6; i++) { const a = ((a0 + i * 15) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
};
const bevel = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, r = 0.02) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  b.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), m, tr((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
};
const tube = (b: Batch, pts: V3[], r: number, m: THREE.Material, seg = 16) =>
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 8, false), m);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------- textures ----------------
const honeycomb = () => ctex("carHoneycomb", 512, 256, (g) => {
  g.fillStyle = "#15171c"; g.fillRect(0, 0, 512, 256);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 26; i++) {
    const x = i * 20 + (j % 2) * 10, y = j * 30 + 10;
    g.fillStyle = "#3a3e48"; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; g.lineTo(x + 9 * Math.cos(a), y + 9 * Math.sin(a)); }
    g.closePath(); g.fill();
  }
});
const plateTex = () => ctex("carPlate", 520, 130, (g) => {
  g.fillStyle = "#f6f4ea"; g.fillRect(0, 0, 520, 130);
  g.strokeStyle = "#2a2d38"; g.lineWidth = 8; g.strokeRect(10, 10, 500, 110);
  g.fillStyle = "#26408a"; g.font = `900 78px "Arial Black", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FOGGY", 260, 70);
});
const screenTex = () => ctex("carScreen", 320, 200, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "#1a2a4a"); gr.addColorStop(1, "#0e1628"); g.fillStyle = gr; g.fillRect(0, 0, 320, 200);
  g.strokeStyle = "#6ad0ff"; g.lineWidth = 7; g.lineCap = "round";
  for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; g.beginPath(); g.moveTo(110 - 40 * Math.cos(a), 100 - 40 * Math.sin(a)); g.lineTo(110 + 40 * Math.cos(a), 100 + 40 * Math.sin(a)); g.stroke(); }
  g.fillStyle = "#e8f4ff"; g.font = `700 54px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("21°", 232, 100);
});
const pic = (R: THREE.Object3D, t: THREE.Texture, w: number, h: number, at: V3, yaw = 0, pitch = 0, tint = 0xe8e8e8) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: tint }));
  m.position.set(...at); m.rotation.set(pitch, yaw, 0, "YXZ"); m.layers.set(NOINK); R.add(m); return m;
};

// ---------------- the body profile (before the 0.07 m bevel grows it) ----------------
const BV = 0.07;
const arch = (cz: number, cy: number, r: number, yCut: number, n = 18): P2[] => {
  const dz = Math.sqrt(r * r - (yCut - cy) ** 2), a0 = Math.atan2(yCut - cy, -dz), a1 = Math.atan2(yCut - cy, dz);
  const from = a0 < 0 ? a0 + 2 * Math.PI : a0, pts: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = from - (i / n) * (from - a1); pts.push([cz + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
};
const BODY: P2[] = [
  [2.06, 0.37], [2.15, 0.42], [2.19, 0.52], [2.2, 0.62], [2.18, 0.72], [2.12, 0.8], [1.98, 0.86], [1.6, 0.9], [1.2, 0.92], [0.86, 0.93],
  [0.3, 0.935], [-0.5, 0.945], [-1.3, 0.96], [-1.75, 0.975], [-1.95, 0.965], [-2.0, 0.88], [-2.03, 0.72], [-2.03, 0.52], [-1.99, 0.42], [-1.92, 0.37],
  ...arch(-1.35, 0.36, 0.51, 0.37), ...arch(1.35, 0.36, 0.51, 0.37),
];
/** hood / beltline top height (after the bevel) at z */
const topY = (z: number) => {
  const t: P2[] = [[2.12, 0.87], [1.98, 0.93], [1.6, 0.97], [1.2, 0.99], [0.86, 1.0], [0.3, 1.005], [-0.5, 1.015], [-1.3, 1.03], [-1.75, 1.045]];
  if (z >= t[0][0]) return t[0][1];
  for (let i = 0; i + 1 < t.length; i++) if (z <= t[i][0] && z >= t[i + 1][0]) return lerp(t[i][1], t[i + 1][1], (t[i][0] - z) / (t[i][0] - t[i + 1][0]));
  return t[t.length - 1][1];
};
export const BODY_X = 0.92;
/** Sutherland-Hodgman: the part of a closed (z, y) polygon on one side of the line z = c */
const clipZ = (poly: P2[], c: number, keepGreater: boolean): P2[] => {
  const inside = (p: P2) => (keepGreater ? p[0] >= c : p[0] <= c), out: P2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) { const t = (c - a[0]) / (b[0] - a[0]); out.push([c, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
};

export type CarParts = { pdoorWin: THREE.Object3D; wipers: THREE.Group[]; heads: THREE.Sprite[]; freshener: THREE.Group; acGlow: THREE.Sprite };
export type GlassFactory = (parent: THREE.Object3D, geo: THREE.BufferGeometry, w: number, h: number) => { mesh: THREE.Mesh };

export const buildCarModel = <G extends { mesh: THREE.Mesh }>(R: THREE.Object3D, glow: THREE.Texture, glass: (parent: THREE.Object3D, geo: THREE.BufferGeometry, w: number, h: number) => G) => {
  const b = new Batch(), soft = new Batch(), W = S.WS;
  const paint = gloss("carPaint", "#8fd06e"), paintD = gloss("carPaintD", "#6cae50", 50), roofP = gloss("carRoof", "#f6f4ee", 60);
  const black = col("carBlack", "#23252c"), trim = col("carTrim", "#2e3038"), chrome = gloss("carChrome", "#dfe4ea", 90, "#ffffff");
  const rubber = col("carRubber", "#1c1c22"), silver = gloss("carAlloy", "#c9ced6", 80, "#ffffff"), red = col("carRed", "#d8322e");

  // ---------------- body ----------------
  // hollow cabin: the front block (hood, fenders) and the rear block are full width; between them only the two door
  // slabs (0.2 m thick) and the floor, so the dash, the clock and the people are never buried in a solid body
  const CAB0 = -1.45, CAB1 = 0.86;
  b.add(sideExtrude(clipZ(BODY, CAB1, true), 2 * BODY_X, BV, 0, 5, 24), paint);
  b.add(sideExtrude(clipZ(BODY, CAB0, false), 2 * BODY_X, BV, 0, 5, 24), paint);
  const mid = clipZ(clipZ(BODY, CAB0, true), CAB1, false);
  for (const s of [-1, 1]) b.add(sideExtrude(mid, 0.2, BV, s * (BODY_X - 0.1), 5, 24), paint);
  bevel(b, -0.78, 0.3, CAB0 + 0.02, 0.78, 0.42, CAB1, col("carFloor", "#3a3540"), 0.02);
  // the underside (dark) and the A/C drain tube
  const under = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.9).rotateX(Math.PI / 2), col("carUnder", "#26262c"));
  under.position.set(0, 0.296, 0.05); R.add(under);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 8), black, tr(S.DRAIN[0], S.DRAIN[1] + 0.005, S.DRAIN[2]));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8).rotateX(Math.PI / 2), black, tr(S.DRAIN[0], 0.285, S.DRAIN[2] - 0.15));
  // arch liners (dark half-tunnels) and black flares on the arch edges
  for (const cz of [-1.35, 1.35]) {
    b.add(new THREE.CylinderGeometry(0.43, 0.43, 1.7, 24, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), lam("carLiner", () => ({ color: "#1e1e24", side: THREE.DoubleSide })), tr(0, 0.36, cz));
    for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.465, 0.035, 8, 24, Math.PI).rotateY(Math.PI / 2), trim, tr(s * (BODY_X - 0.005), 0.36, cz));
  }
  for (const s of [-1, 1]) {
    const x = s * (BODY_X + 0.004);
    // black lower cladding between the arches and at the corners
    bevel(b, x - 0.02, 0.3, -0.84, x + 0.02, 0.43, 0.84, trim, 0.012);
    bevel(b, x - 0.02, 0.3, 1.86, x + 0.02, 0.43, 2.06, trim, 0.012);
    bevel(b, x - 0.02, 0.3, -2.0, x + 0.02, 0.43, -1.86, trim, 0.012);
    // the shoulder crease (a lighter strip catching the light) and door shut lines
    bevel(b, x - 0.008, 0.845, -1.95, x + 0.008, 0.865, 2.0, gloss("carCrease", "#b4e69a", 60), 0.006);
    for (const z of [0.84, -0.58, -1.47]) bevel(b, x - 0.006, 0.44, z - 0.006, x + 0.006, 0.99, z + 0.006, black, 0.003);
    bevel(b, x - 0.006, 0.44, -1.47, x + 0.006, 0.45, 0.84, black, 0.003);
    // door handles, the side repeater, the fuel flap (right side)
    for (const z of [0.32, -0.88]) bevel(b, x - 0.012, 0.88, z - 0.07, x + 0.012 * s, 0.915, z + 0.07, chrome, 0.008);
    bevel(b, x - 0.01, 0.74, 1.56, x + 0.01 * s, 0.77, 1.66, col("carAmber", "#f2a43a"), 0.008);
    if (s > 0) b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 20).rotateZ(Math.PI / 2), paintD, tr(x, 0.82, -1.68));
    // chrome beltline strip under the side windows
    bevel(b, s * 0.86 - 0.012, 0.995, -1.46, s * 0.86 + 0.012, 1.015, 0.82, chrome, 0.006);
  }
  // hood creases, black cowl with washer jets
  for (const s of [-1, 1]) {
    const pts: V3[] = []; for (let z = 0.95; z <= 1.98; z += 0.1) pts.push([s * (0.42 - 0.04 * (z - 0.95)), topY(z) + 0.006, z]);
    tube(b, pts, 0.016, paintD, 20);
    b.add(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 0.6, 1), black, tr(s * 0.25, topY(1.05) + 0.01, 1.05));
  }
  bevel(b, -0.83, W.y0 - 0.015, W.z0 - 0.02, 0.83, W.y0 + 0.012, W.z0 + 0.1, black, 0.01);

  // ---------------- greenhouse ----------------
  // A-pillars (curved), black B-pillars, body-colour C-pillar panels, the white roof, rails, fin, spoiler
  for (const s of [-1, 1]) {
    tube(b, [[s * 0.835, W.y0 + 0.01, W.z0 + 0.02], [s * 0.82, (W.y0 + W.y1) / 2, (W.z0 + W.z1) / 2 + 0.015], [s * 0.79, W.y1 + 0.01, W.z1 - 0.01]], 0.048, paint);
    bevel(b, s * 0.84 - 0.03, 1.0, -0.63, s * 0.84 + 0.03, 1.88, -0.53, black, 0.02);
    soft.add(sideExtrude([[-1.41, 1.0], [-1.41, 1.55], [-1.24, 1.87], [-1.6, 1.87], [-1.95, 1.04]], 0.05, 0.012, s * 0.845), paint);
    // side window frames (black) along the roof edge
    tube(b, [[s * 0.84, 1.865, 0.2], [s * 0.842, 1.875, -0.2], [s * 0.842, 1.87, -0.9], [s * 0.84, 1.86, -1.25]], 0.022, black);
  }
  soft.add(sideExtrude([[0.21, 1.87], [0.0, 1.925], [-0.6, 1.94], [-1.3, 1.93], [-1.64, 1.885], [-1.62, 1.85], [-1.3, 1.885], [-0.6, 1.895], [0.0, 1.885], [0.19, 1.84]], 1.66, 0.04, 0, 4, 12), roofP);
  for (const s of [-1, 1]) {
    tube(b, [[s * 0.6, 1.975, 0.05], [s * 0.6, 1.99, -0.6], [s * 0.6, 1.98, -1.4]], 0.018, black);
    for (const z of [0.05, -1.4]) bevel(b, s * 0.6 - 0.02, 1.925, z - 0.05, s * 0.6 + 0.02, 1.98, z + 0.05, black, 0.01);
  }
  b.add(sideExtrude([[-1.2, 1.94], [-1.3, 2.0], [-1.45, 1.94]], 0.06, 0.01, 0), black);
  b.add(sideExtrude([[-1.55, 1.9], [-1.88, 1.875], [-1.9, 1.84], [-1.6, 1.86]], 1.4, 0.02, 0), paint);
  // (the roof, headliner, visors and C-pillars cast no shadow, so the cabin stays lit) the inner headliner, sun visors, the rear-view mirror on its stem, the air freshener (its own group)
  bevel(soft, -0.8, 1.83, -1.55, 0.8, 1.845, 0.2, col("carLiner2", "#e6dfcf"), 0.01);
  for (const s of [-1, 1]) bevel(soft, s * 0.42 - 0.2, 1.77, 0.2, s * 0.42 + 0.2, 1.81, 0.34, col("carVisor", "#d9d0bc"), 0.02);
  bevel(b, -0.012, 1.74, 0.29, 0.012, 1.84, 0.31, black, 0.005);
  bevel(b, -0.13, 1.66, 0.3, 0.13, 1.75, 0.35, black, 0.03);
  b.add(new THREE.PlaneGeometry(0.22, 0.07).rotateY(Math.PI), col("carMirrorGl", "#bcd4e8"), tr(0, 1.705, 0.298));
  const freshener = new THREE.Group(); freshener.position.set(0.05, 1.67, 0.31); R.add(freshener);
  const fb = new Batch();
  fb.add(new THREE.CylinderGeometry(0.002, 0.002, 0.08, 4).translate(0, -0.04, 0), col("carString", "#f2f0ea"));
  const tree = new THREE.Shape([[0, 0], [0.035, -0.04], [0.018, -0.04], [0.045, -0.08], [0.022, -0.08], [0.05, -0.12], [-0.05, -0.12], [-0.022, -0.08], [-0.045, -0.08], [-0.018, -0.04], [-0.035, -0.04]].map(([x, y]) => new THREE.Vector2(x, y)));
  fb.add(new THREE.ExtrudeGeometry(tree, { depth: 0.004, bevelEnabled: false }).translate(0, -0.08, -0.002), col("carPine", "#2e9a4a"));
  fb.build(freshener, false); freshener.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });

  // ---------------- front ----------------
  const fz = (y: number) => (y < 0.52 ? lerp(2.13, 2.26, (y - 0.37) / 0.15) : y < 0.72 ? 2.27 - 0.02 * Math.max(0, y - 0.62) / 0.1 : lerp(2.25, 2.05, (y - 0.72) / 0.14)); // front surface z at height y (with bevel)
  // grille: honeycomb in a chrome surround, a round badge
  const grilleM = lam("carGrille", () => ({ map: honeycomb() }));
  b.add(faceExtrude(rrect(1.0, 0.2, 0.06), 0.02, [0, 0.625, fz(0.625) - 0.015], 0.15), chrome);
  b.add(faceExtrude(rrect(0.94, 0.16, 0.05), 0.02, [0, 0.625, fz(0.625) - 0.003], 0.15), grilleM);
  b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 24).rotateX(Math.PI / 2), chrome, tr(0, 0.63, fz(0.63) + 0.03));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.022, 24).rotateX(Math.PI / 2), col("carBadge", "#2f6fd0"), tr(0, 0.63, fz(0.63) + 0.033));
  // headlights: housing, lens, projector, LED brow (emissive), leaning back on the corner
  const heads: THREE.Sprite[] = [];
  for (const s of [-1, 1]) {
    const hx = s * 0.62, hy = 0.77, hz = fz(0.77) - 0.03;
    const shape: P2[] = [[-0.2 * s, 0.05], [0.17 * s, 0.06], [0.21 * s, 0.0], [0.15 * s, -0.05], [-0.18 * s, -0.045], [-0.22 * s, 0.0]];
    const ord = s > 0 ? shape : shape.slice().reverse();
    b.add(faceExtrude(ord, 0.04, [hx, hy, hz], 0.55, 0.008), black);
    const lens = new THREE.Mesh(faceExtrude(ord.map(([x, y]) => [x * 0.86, y * 0.78] as P2), 0.012, [hx, hy, hz + 0.035], 0.55, 0.004), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.45, 1.3) }));
    lens.layers.set(NOINK); R.add(lens);
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16).rotateX(Math.PI / 2 - 0.55), chrome, tr(hx + 0.07 * s, hy - 0.005, hz + 0.05));
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.01).rotateX(-0.55), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.0) }));
    brow.position.set(hx - 0.01 * s, hy + 0.035, hz + 0.045); brow.layers.set(NOINK); R.add(brow);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(1.0, 0.95, 0.8), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
    gl.position.set(hx, hy, hz + 0.12); gl.scale.setScalar(0.55); gl.layers.set(NOINK); R.add(gl); heads.push(gl);
    // fog lamp in the bumper
    b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20).rotateX(Math.PI / 2), chrome, tr(s * 0.7, 0.43, fz(0.43) - 0.005));
    const fl = new THREE.Mesh(new THREE.CircleGeometry(0.042, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.3, 1.0) }));
    fl.position.set(s * 0.7, 0.43, fz(0.43) + 0.012); fl.layers.set(NOINK); R.add(fl);
    // mirrors: black base, body-colour cap, an indicator strip
    bevel(b, s * 0.86, 1.03, 0.66, s * 0.98, 1.07, 0.78, black, 0.015);
    bevel(b, s * 0.96 - 0.07, 1.04, 0.64, s * 0.96 + 0.07 + s * 0.04, 1.17, 0.76, paint, 0.04);
    bevel(b, s * 1.02, 1.05, 0.745, s * 1.06, 1.07, 0.765, col("carAmber", "#f2a43a"), 0.005);
  }
  // lower intake, skid plate, plate
  b.add(faceExtrude(rrect(1.1, 0.12, 0.05), 0.02, [0, 0.43, fz(0.43) - 0.012], 0.3), black);
  bevel(b, -0.5, 0.305, 2.02, 0.5, 0.33, 2.12, silver, 0.008);
  pic(R, plateTex(), 0.44, 0.11, [0, 0.43, fz(0.43) + 0.014], 0, -0.3);
  // wipers lying on the cowl (pivot groups; world.ts sweeps them)
  const tilt = Math.atan2(W.z0 - W.z1, W.y1 - W.y0);
  const wipers: THREE.Group[] = [];
  for (const px of [-0.42, 0.22]) {
    const piv = new THREE.Group(); piv.position.set(px, W.y0 + 0.035, W.z0 + 0.03); piv.rotation.x = -tilt;
    const arm = new THREE.Group(), ab = new Batch();
    bevel(ab, 0, -0.01, 0.012, 0.46, 0.01, 0.028, black, 0.008);
    bevel(ab, 0.04, -0.016, 0.026, 0.5, 0.016, 0.04, rubber, 0.008);
    ab.add(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12).rotateX(Math.PI / 2), black, tr(0, 0, 0.015));
    ab.build(arm, false); arm.children.forEach((c) => { (c as THREE.Mesh).matrixAutoUpdate = true; });
    arm.rotation.z = 0.06; piv.add(arm); R.add(piv); wipers.push(arm);
  }

  // ---------------- rear ----------------
  for (const s of [-1, 1]) {
    const shape: P2[] = [[-0.16, 0.045], [0.2, 0.05], [0.22, -0.01], [0.18, -0.05], [-0.16, -0.04]];
    const ord = s > 0 ? shape : shape.map(([x, y]) => [-x, y] as P2).reverse();
    const g = faceExtrude(ord, 0.03, [s * 0.66, 0.86, 0], 0, 0.006); g.rotateY(Math.PI); g.translate(0, 0, -2.08);
    b.add(g, col("carTail", "#c8282a"));
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.014, 0.01), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.35, 0.3) }));
    bar.position.set(s * 0.66, 0.865, -2.12); bar.layers.set(NOINK); R.add(bar);
    bevel(b, s * 0.72 - 0.06, 0.45, -2.11, s * 0.72 + 0.06, 0.48, -2.08, col("carRefl", "#b02a2a"), 0.005);
  }
  bevel(b, -0.7, 0.3, -2.12, 0.7, 0.42, -1.98, trim, 0.02);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 14).rotateX(Math.PI / 2), chrome, tr(-0.5, 0.33, -2.1));
  pic(R, plateTex(), 0.44, 0.11, [0, 0.64, -2.105], Math.PI);
  { // rear wiper on the hatch glass
    const g = new THREE.BoxGeometry(0.5, 0.012, 0.012); g.rotateZ(0.5); g.rotateX(0.75);
    b.add(g, black, tr(-0.12, 1.2, -1.86));
  }

  // ---------------- wheels ----------------
  const tyre = new THREE.LatheGeometry([[0.24, -0.12], [0.31, -0.125], [0.345, -0.11], [0.362, -0.06], [0.365, 0], [0.362, 0.06], [0.345, 0.11], [0.31, 0.125], [0.24, 0.12]].map(([r, y]) => new THREE.Vector2(r, y)), 32);
  for (const sx of [-1, 1]) for (const z of [-1.35, 1.35]) {
    const ax = sx * 0.8, out = sx; // axle point, outward sign
    const rot = M4().makeRotationZ(Math.PI / 2);
    b.add(tyre.clone().applyMatrix4(rot), rubber, tr(ax, 0.36, z));
    b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.2, 28).applyMatrix4(rot), col("carRimDeep", "#3a3d47"), tr(ax, 0.36, z));
    b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.012, 28).applyMatrix4(rot), col("carDisc", "#8a8e96"), tr(ax + out * 0.04, 0.36, z));
    bevel(b, ax + out * 0.03 - 0.025, 0.47, z - 0.13 * Math.sign(z) - 0.06, ax + out * 0.03 + 0.025, 0.56, z - 0.13 * Math.sign(z) + 0.06, red, 0.015);
    // the alloy: an outer lip ring and five spokes, the centre cap and nuts
    b.add(new THREE.TorusGeometry(0.228, 0.016, 8, 32).rotateY(Math.PI / 2), silver, tr(ax + out * 0.1, 0.36, z));
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + 0.3, g = new RoundedBoxGeometry(0.03, 0.21, 0.05, 2, 0.012);
      g.translate(0, 0.115, 0); g.rotateX(a);
      b.add(g, silver, tr(ax + out * 0.1, 0.36, z));
    }
    b.add(new THREE.CylinderGeometry(0.055, 0.06, 0.03, 20).applyMatrix4(rot), silver, tr(ax + out * 0.105, 0.36, z));
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 16).applyMatrix4(rot), col("carCap", "#2f6fd0"), tr(ax + out * 0.11, 0.36, z));
  }

  // ---------------- inside ----------------
  const D = S.DASH;
  // the dash: an extruded profile across the cabin, dark top, cream face insert, instrument hood, centre screen, vents
  b.add(sideExtrude([[W.z0 + 0.01, 0.97], [0.72, 1.0], [0.6, 1.02], [D.face + 0.04, 0.99], [D.face + 0.02, 0.93], [D.face + 0.02, 0.6], [0.6, 0.53], [W.z0 + 0.01, 0.53]], 1.66, 0.02, 0, 3, 8), col("carDashTop", "#3a3540"));
  // the defrost vent along the dash top under the glass (dark slot, chrome slats)
  bevel(b, -0.56, 1.0, S.VENT[2] - 0.035, 0.56, 1.03, S.VENT[2] + 0.035, black, 0.01);
  for (let k = 0; k < 12; k++) bevel(b, -0.53 + k * 0.096, 1.026, S.VENT[2] - 0.03, -0.51 + k * 0.096, 1.034, S.VENT[2] + 0.03, chrome, 0.003);
  bevel(b, -0.8, 0.6, D.face - 0.01, 0.8, 0.92, D.face + 0.02, col("carDashFace", "#efe4cc"), 0.02);
  bevel(b, -0.2, 0.66, D.face - 0.03, 0.2, 0.92, D.face + 0.01, col("acStack", "#3a3e4c"), 0.03);
  bevel(b, 0.3, 0.98, 0.52, 0.6, 1.09, 0.64, col("carDashTop", "#3a3540"), 0.05);   // instrument hood
  bevel(b, -0.17, 1.02, 0.55, 0.17, 1.15, 0.58, black, 0.015);
  pic(R, screenTex(), 0.3, 0.11, [0, 1.085, 0.548], Math.PI, 0.1);
  for (const s of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20).rotateX(Math.PI / 2), black, tr(s * 0.64, 0.86, D.face - 0.02));
    b.add(new THREE.TorusGeometry(0.06, 0.008, 6, 20), chrome, tr(s * 0.64, 0.86, D.face - 0.035));
  }
  // steering wheel: rim, three spokes, red horn pad, column (low enough to clear his chin)
  const wm = tr(...S.WHEEL).multiply(M4().makeRotationX(0.55));
  b.add(new THREE.TorusGeometry(0.18, 0.026, 10, 36), black, wm);
  for (const a of [0, 2.1, 4.2]) b.add(new THREE.BoxGeometry(0.16, 0.035, 0.02).translate(0.08, 0, 0).rotateZ(a - 1.57), black, wm);
  b.add(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 20).rotateX(Math.PI / 2), col("acHorn", "#e0483e"), wm);
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 8).rotateX(Math.PI / 2).translate(0, 0, 0.16), black, wm);
  // centre console
  bevel(b, -0.17, 0.42, -0.5, 0.17, 0.62, D.face, col("acConsole", "#3a3540"), 0.04);
  // seats: bolstered backs with a striped insert, cushions, headrests on chrome posts; the rear bench
  const seat = col("acSeat", "#3e4a6a"), seatIn = col("acSeatIn", "#56658a"), seatD = col("acSeatD", "#334060");
  for (const x of [S.HERO_P[0], S.FRI_P[0]]) {
    bevel(soft, x - 0.27, 0.42, -0.48, x + 0.27, 0.62, 0.16, seat, 0.07);
    bevel(soft, x - 0.26, 0.6, -0.62, x + 0.26, 1.48, -0.42, seat, 0.09);
    for (const s of [-1, 1]) bevel(soft, x + s * 0.26 - 0.06, 0.65, -0.6, x + s * 0.26 + 0.06, 1.38, -0.36, seatD, 0.05);
    for (let k = 0; k < 4; k++) bevel(soft, x - 0.15, 0.72 + k * 0.17, -0.43, x + 0.15, 0.84 + k * 0.17, -0.41, seatIn, 0.02);
    bevel(soft, x - 0.16, 1.52, -0.6, x + 0.16, 1.72, -0.45, seatD, 0.07);
    for (const d of [-0.07, 0.07]) b.add(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 8), chrome, tr(x + d, 1.49, -0.52));
  }
  bevel(soft, -0.85, 0.42, -1.55, 0.85, 0.66, -0.9, seat, 0.07); bevel(soft, -0.85, 0.62, -1.78, 0.85, 1.35, -1.56, seat, 0.09);
  // door trims inside (seen through the windows): dark panel, armrest, speaker, chrome handle
  for (const s of [-1, 1]) for (const [z0, z1] of [[-0.56, 0.8], [-1.42, -0.6]]) {
    const x = s * 0.7;
    bevel(b, x - 0.02, 0.45, z0, x + 0.02, 0.99, z1, col("carTrimIn", "#454a58"), 0.015);
    bevel(b, x - s * 0.08 - 0.03, 0.74, z0 + 0.15, x - s * 0.02 + 0.03, 0.79, z1 - 0.2, col("carArm", "#5a6072"), 0.02);
    b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 20).rotateZ(Math.PI / 2), black, tr(x - s * 0.025, 0.56, (z0 + z1) / 2));
    bevel(b, x - s * 0.03 - 0.01, 0.86, z1 - 0.16, x - s * 0.02 + 0.01, 0.88, z1 - 0.06, chrome, 0.006);
  }
  // the A/C glow over the dash centre (on while the A/C runs; world.ts sets it)
  const acGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(0.45, 0.85, 1.0), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  acGlow.position.set(0, 1.08, 0.5); acGlow.scale.setScalar(0.5); acGlow.layers.set(NOINK); R.add(acGlow);

  // ---------------- glass ----------------
  // windshield (trapezoid: narrower at the top), the side windows (front + rear door), the hatch glass
  const wsGeo = quad(V(-W.hw, W.y0, W.z0), V(W.hw, W.y0, W.z0), V(W.hw - 0.05, W.y1, W.z1), V(-W.hw + 0.05, W.y1, W.z1), 1, 1);
  const ws = glass(R, wsGeo, 768, 480);
  const winShape = (pts: P2[], x: number) => {
    const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
    const g = new THREE.ShapeGeometry(sh);
    const zs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), z0 = Math.min(...zs), z1 = Math.max(...zs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const z = p.getX(i), y = p.getY(i); uv.setXY(i, (z - z0) / (z1 - z0), (y - y0) / (y1 - y0)); }
    g.rotateY(-Math.PI / 2); g.translate(x, 0, 0);
    return g;
  };
  const FRONT_WIN: P2[] = [[0.79, 1.01], [0.21, 1.85], [-0.52, 1.865], [-0.52, 1.01]];
  const REAR_WIN: P2[] = [[-0.64, 1.01], [-0.64, 1.865], [-1.23, 1.86], [-1.4, 1.56], [-1.4, 1.01]];
  const sideParts: THREE.BufferGeometry[] = [winShape(FRONT_WIN, 0.845), winShape(REAR_WIN, 0.845), winShape(REAR_WIN, -0.845),
    quad(V(0.76, 1.05, -1.96), V(-0.76, 1.05, -1.96), V(-0.7, 1.84, -1.62), V(0.7, 1.84, -1.62), 1, 1)];
  const merged = new THREE.BufferGeometry();
  const pos: number[] = [], uvs: number[] = [];
  for (const g0 of sideParts) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...(g.attributes.position.array as Float32Array)); uvs.push(...(g.attributes.uv.array as Float32Array)); }
  merged.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); merged.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); merged.computeVertexNormals();
  const sides = glass(R, merged, 384, 256);
  // the passenger front window (rolls down in L9-L10): its own pane
  const pdoorWin = new THREE.Group(); R.add(pdoorWin);
  const dwin = glass(pdoorWin, winShape(FRONT_WIN, -0.845), 384, 256);

  b.build(R);
  soft.build(R, false);
  return { ws, sides, dwin, pdoorWin, wipers, heads, freshener, acGlow };
};
