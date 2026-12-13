// The cast of "Why He Freezes His Bread" as lit flat cards drawn with the shared rig (RETENTION.md 4d): the hero
// (green tee, quiff), his roommate (tall, rust hoodie, ginger hair) and once the mascot KC (peeking out of the bread
// box). Every standing card gets a layered idle (breathing, weight shift, lagging head, blinks; never a whole-card
// sway); quoted lines move the roommate's mouth (talkShape from the words) with a gesture eased onto the stressed
// word; walks and runs are locked to the distance (gait). Held bread is the rig's ["bread", kind] prop; loaves that
// leave a hand (onto the fridge shelf, into the freezer, under the door) become cards. Props and effects are unlit
// cards: the DAY calendar, the bread board, the jelly, the toast, the cutaway, crumbs, frost puffs, word bursts.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxStars, Outfit, Expr, FrontOpts, SideOpts, Gesture, Prop } from "./toon";
import { fxSweat, fxShock, fxSparkle, fxAnger, fxSteam, fxQuestion, fxWord } from "./ftoon";
import { HERO, ROOMIE, calendar, breadBoard, jelly, roofTile, toastPop, breadCut, fxCrumbs, fxFrost, heatWaves, loafCard, slice } from "./stoon";
import { talkShape, gestureK, gait, idle, Word } from "../../shared/actor/acting";
import { drawMascot, MascotOpts } from "../../shared/mascot";
import * as S from "./story";
import { FPS, V3, F, clamp01, smooth } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // people: 1000 design units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number]; noShadow?: boolean;
};
/** cam: rides with the camera (never culled) */
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; face?: boolean; fixed?: number; rot?: number; soft?: boolean; cam?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; sun: THREE.Vector3; fwd: THREE.Vector3; fov: number };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

let SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
let TNOW = 0;
let CAM: CamInfo | null = null;
const light2D = (cam: CamInfo) => {
  const sx = SUN.dot(cam.right), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
/** -1 / 1: which side of the screen `to` is from `from` (for the gesturing arm and the eyes) */
const sideOf = (from: V3, to: V3): -1 | 1 => (CAM && (to[0] - from[0]) * CAM.right.x + (to[2] - from[2]) * CAM.right.z < 0 ? -1 : 1);

// ---------------- contact shadows ----------------
const CONTACT: [number, number, number] = [0.22, 0.22, 0.34];
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
  const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
  const tc = hexOf(TAIL, k);
  out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  const cc = hexOf(CONTACT, k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- people ----------------
type Who = { seed: number; o: Outfit; okey: string; hy: number };
const HERO_W: Who = { seed: 13, o: HERO, okey: "hero", hy: S.HY };
const ROOM_W: Who = { seed: 29, o: ROOMIE, okey: "roomie", hy: S.HY_T };

/** a front card with the layered idle (RETENTION.md 4d: breathing, weight shift, lagging head, blinks; no card sway) */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.0 * (extra.scale ?? 1), z));
  const [w, h, k] = tier(d / (extra.scale ?? 1));
  const id = idle(TNOW, who.seed);
  const f2: FrontOpts = { ...fo, breath: id.breath, tilt: (fo.tilt ?? 0) + id.tilt, headTilt: (fo.headTilt ?? 0) + id.headTilt,
    blink: Math.max(id.blink, Number(fo.blink) || 0), light: light2D(cam), seed: who.seed };
  return { key: `F|${who.okey}|${fkey(f2)}`, x, y, z, draw: (p: Pen) => bodyFront(p, who.o, f2), size: [w, h, k], ...extra };
};
const stand = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Partial<Place> = {}) => {
  out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "stand", ...fo }, extra));
  if (!extra.noShadow) blob(out, p[0], p[1], p[2], extra.scale ?? 1);
};
const sideP = (out: Stage, cam: CamInfo, who: Who, p: V3, vel: V3, so: SideOpts) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.4, p[2]));
  const [w, h, k] = tier(d);
  const s2: SideOpts = { ...so, light: light2D(cam), seed: who.seed };
  const right = vel[0] * cam.right.x + vel[2] * cam.right.z >= 0;
  out.places.push({ key: `S|${who.okey}|${fkey(s2)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => bodySide(pp, who.o, s2), size: [w, h, k], mirror: !right });
  blob(out, p[0], p[1], p[2]);
};
/** walk / run along a path with planted feet (gait); front view when the path runs toward / away from the lens */
const mover = (out: Stage, cam: CamInfo, who: Who, posAt: (f: number) => V3, f: number, f0: number, f1: number, expr: Expr, fo: FrontOpts = {}) => {
  const g = gait(posAt, f, f0, f1, { stride: 0.85 }), p = posAt(f);
  const v: V3 = [g.dir[0], 0, g.dir[1]];
  const toCam = tmp.set(cam.pos.x - p[0], 0, cam.pos.z - p[2]).normalize();
  const across = Math.abs(v[0] * cam.right.x + v[2] * cam.right.z), along = Math.abs(v[0] * toCam.x + v[2] * toCam.z);
  if (!g.moving || along > across * 1.4) stand(out, cam, who, p, { mode: g.moving ? "march" : "stand", phase: g.phase, amp: g.amp, expr, ...fo });
  else sideP(out, cam, who, p, v, { mode: g.mode, feet: g.feet, stride: 0.85, expr });
};
const talkOf = (line: Word[]) => talkShape(line, TNOW);
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => {
  const k = gestureK(f, f0 - 6, f1);
  return k ? { name, k, side, t: TNOW } : undefined;
};
const held = (k: number, side: -1 | 1 = 1, name: Gesture = "palm") => ({ name, k, side, t: TNOW });
const bread = (kind: number): Prop => ["bread", kind];

// ---------------- effects ----------------
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * 0.12;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * 0.12;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * 0.12;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "shock" | "sparkle" | "anger" | "steam" | "stars" | "q";
const emo = (out: Stage, cam: CamInfo, hc: V3, kind: FxKind, t: number, s = 1) => {
  const tq = q(t % 1, 15);
  switch (kind) {
    case "sweat": { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.27 * s, 0.1 * s, `sweat${u}`, 200, 300, 0.12 * s, 0.18 * s, (p) => fxSweat(p, u)); break; }
    case "shock": near(out, cam, hc, 0, 0.02 * s, `shock${tq}`, 500, 500, 0.95 * s, 0.95 * s, (p) => fxShock(p, tq)); break;
    case "sparkle": near(out, cam, hc, 0.3 * s, 0.16 * s, `spark${tq}`, 300, 300, 0.26 * s, 0.26 * s, (p) => fxSparkle(p, tq)); break;
    case "anger": near(out, cam, hc, -0.22 * s, 0.24 * s, `anger${tq}`, 260, 260, 0.17 * s, 0.17 * s, (p) => fxAnger(p, tq)); break;
    case "steam": { const u = q((t * 1.3) % 1, 15); near(out, cam, hc, 0, 0.36 * s, `steam${u}`, 300, 300, 0.5 * s, 0.5 * s, (p) => fxSteam(p, u), true); break; }
    case "stars": near(out, cam, hc, 0, 0.3 * s, `stars${tq}`, 420, 210, 0.5 * s, 0.25 * s, (p) => fxStars(p, tq)); break;
    case "q": near(out, cam, hc, 0.22 * s, 0.42 * s, `q${tq}`, 240, 300, 0.22 * s, 0.28 * s, (p) => fxQuestion(p, tq)); break;
  }
};
const hcOf = (p: V3, hy = S.HY): V3 => [p[0], p[1] + hy, p[2]];
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, col = "#fff3b0", n = 8) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${col}${q(u, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
/** a camera-facing prop card (rotates about y only) */
const card = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, face: true, rot, soft });
/** a card with a fixed yaw (faces +z for yaw 0), registered with the set */
const fixedCard = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, yaw = 0, rot = 0) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, fixed: yaw, rot });
const word = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, f: number, f0: number, text: string, w = 0.8, n = 22) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  const uq = q(Math.min(1, u * 3), 8);
  near(out, cam, at, dx, dy, `word${text}${uq}`, 500, 400, w, w * 0.8, (p) => fxWord(p, uq, text));
};
const kc = (out: Stage, cam: CamInfo, p: V3, o: MascotOpts, scale: number) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.0, p[2]));
  const [w, h, k] = tier(d / scale);
  out.places.push({ key: `KC|${fkey(o)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => drawMascot(pp.g, o), size: [w, h, k], scale, noShadow: true });
};
/** a loaf card (kind 5-8) */
const loafAt = (out: Stage, at: V3, kind: number, w = 0.32, yaw?: number, rot = 0) => {
  const h = w * 0.6;
  if (yaw === undefined) card(out, `loaf${kind}`, 400, 240, at, w, h, (p) => loafCard(p, kind), rot);
  else fixedCard(out, `loaf${kind}`, 400, 240, at, w, h, (p) => loafCard(p, kind), yaw, rot);
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** where a held-out (palm) prop sits relative to the holder, side = screen side */
const handAt = (p: V3, side: -1 | 1, y = 1.2): V3 => {
  const c = CAM!;
  return [p[0] + c.right.x * 0.38 * side, p[1] + y, p[2] + c.right.z * 0.38 * side];
};

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const cover = id === S.COVER_ID, f = cover ? S.COVER_STAGE : f0, t = f / FPS, line = S.lineAt(f), place = S.placeOf(id);
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam;
  if (place === "S") stageShop(out, cam, f, t);
  else if (place === "C") stageCut(out, cam, id, f, t, line);
  else if (cover) stageCover(out, cam, t);
  else stageKitchen(out, cam, id, f, t, line);
  return out;
};

/** the Shorts cover (never in the video): the hero grinning, the frosted rock-solid loaf held up big at his right, knock
 *  ticks off its corner, frost rolling out of the open freezer behind him */
const stageCover = (out: Stage, cam: CamInfo, t: number) => {
  const H = S.HERO_K, hc = hcOf(H);
  fixedCard(out, "cal1|0", 300, 380, S.CAL, 0.42, 0.53, (p) => calendar(p, 1, 0), 0);
  card(out, "frostLoopCover", 600, 600, [S.FREEZER_IN[0] - 0.1, 1.35, S.FR.z1 + 0.05], 1.1, 1.1, (p) => fxFrost(p, 0.35, 0.8), 0, true);
  stand(out, cam, HERO_W, H, { expr: "grin", gesture: held(1, 1), headTilt: -4, look: 0 });
  // the loaf (cover-sized: the rig's held prop is ~3 px at 180 x 320), held up beside his face, tilted
  const at = handAt(H, 1, 1.38);
  near(out, cam, [at[0], at[1], at[2]], 0.08, 0.0, "coverLoaf", 400, 240, 0.52, 0.31, (p) => loafCard(p, 7));
  // knock ticks off the loaf's top-left corner (he's rapping it with his knuckles)
  near(out, cam, [at[0], at[1], at[2]], -0.2, 0.2, "coverTicks", 200, 200, 0.16, 0.16, (p) => {
    for (const [a, l] of [[200, 70], [235, 80], [270, 70]] as [number, number][]) { const r = (a * Math.PI) / 180; p.stroke([[100 + 30 * Math.cos(r), 100 + 30 * Math.sin(r)], [100 + l * Math.cos(r), 100 + l * Math.sin(r)]], 12, "#ffffff"); }
  });
  void hc; void t;
};

// ---------------- K: the kitchen ----------------
const stageKitchen = (out: Stage, cam: CamInfo, id: number, f: number, t: number, line: number) => {
  // the set props that change: the calendar, the hero's bread board, loaves on the fridge shelf
  const day = S.dayAt(id, f), flip = id === 4 ? (f >= S.FLIP2 && f < S.FLIP2 + 10 ? (f - S.FLIP2) / 10 : f >= S.FLIP3 && f < S.FLIP3 + 10 ? (f - S.FLIP3) / 10 : 0) : 0;
  const shownDay = flip > 0 ? day : day;
  fixedCard(out, `cal${shownDay}|${q(flip, 10)}`, 300, 380, S.CAL, 0.42, 0.53, (p) => calendar(p, shownDay, q(flip, 10)), 0);
  const towel = id === 4 ? smooth((f - S.TOWEL0) / 12) : 0, squish = id === 4 && f >= S.SQUISH0 ? Math.max(0, Math.sin(Math.PI * Math.min(1, (f - S.SQUISH0) / 12))) * Math.exp(-Math.max(0, f - S.SQUISH0 - 12) / 6) : 0;
  fixedCard(out, `board${q(towel, 12)}|${q(squish, 10)}`, 520, 300, [S.BOARD[0], S.BOARD[1] + 0.14, S.BOARD[2]], 0.5, 0.29, (p) => breadBoard(p, q(towel, 12), q(squish, 10)), 0);
  if (id === 9) { stageJelly(out, f, t); return; }
  if (id === 12) { stagePayoff(out, cam, f, t); return; }
  if (id === 6) { stageCooling(out, cam, f, t); return; }
  if (id === 8) { stageFridgeCold(out, cam, f, t); return; }
  if (id === 10) { stageFreezerIntro(out, cam, f, t); return; }
  if (id === 1) stageEvening(out, cam, f, t, line);
  else if (id === 2) stageMorning(out, cam, f, t);
  else stageDays(out, cam, f, t, line);
};

/** L1-L4: the evening (hero at the freezer, the roommate at the fridge) */
const stageEvening = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const H = S.HERO_K, R = S.ROOM_K, toR = sideOf(H, R), toH = sideOf(R, H), hc = hcOf(H), rc = hcOf(R, S.HY_T);
  const toFz = sideOf(H, S.FREEZER_IN);
  // frost breathing out of the open freezer
  const fo = S.freezerOpen(1, f);
  if (fo > 0.1) { const u = q((t * 0.7) % 1, 15); card(out, `frostLoop${u}`, 600, 600, [S.FREEZER_IN[0], 1.25, S.FR.z1 + 0.15], 0.75, 0.75, (p) => fxFrost(p, u, 0.6 * fo), 0, true); }
  // ---- the hero ----
  let hfo: FrontOpts;
  if (f < S.IN0) {
    // holding the rock-solid frozen loaf up, knocking on it (the loaf jolts on each knock), pleased
    const kn = Math.max(f >= S.KNOCK1 ? Math.exp(-(f - S.KNOCK1) / 3) : 0, f >= S.KNOCK2 ? Math.exp(-(f - S.KNOCK2) / 3) : 0);
    hfo = { expr: f < S.KNOCK1 ? "smile" : "grin", prop: bread(7), gesture: { name: "wag", k: 0.9, side: -1, t }, tilt: 2 * kn, headTilt: -4 * kn + 2 * Math.sin(t * 3), look: 0.4 * toFz };
    if (f < S.KNOCK1 - 4) { const u = q((t * 0.9) % 1, 12); near(out, cam, hc, 0.36 * toFz, -0.28, `breathF${u}`, 600, 600, 0.45, 0.45, (p) => fxFrost(p, u, 0.7), true); }
  } else if (f < S.IN1) {
    // slides it into the freezer: the loaf leaves his hand and glides onto the freezer shelf
    const k = smooth((f - S.IN0) / (S.IN1 - S.IN0));
    hfo = { expr: "smile_closed", gesture: held(1 - 0.3 * k, toFz), look: 0.6 * toFz };
    loafAt(out, lerp3(handAt(H, toFz, 1.22), [S.FREEZER_IN[0], 0.84, -2.25], k), 7, 0.3 - 0.06 * k);
  } else {
    hfo = { expr: line === 0 ? "grin" : line === 2 ? "smile_closed" : line === 3 ? "neutral" : "sly", gesture: { name: "cross", k: gestureK(f, S.IN1, 9999), t }, look: line >= 1 ? 0.6 * toR : 0, headTilt: line === 2 && f >= F.genius ? 5 : 0 };
  }
  if (f >= S.IN1 && line === 0) loafAt(out, [S.FREEZER_IN[0], 0.84, -2.25], 7, 0.24, 0);
  stand(out, cam, HERO_W, H, hfo);
  // ---- the roommate ----
  let rfo: FrontOpts;
  const toFr = sideOf(R, S.FRIDGE_IN);
  if (line === 0) {
    rfo = { expr: f < S.KNOCK1 ? "neutral" : "stern", gesture: { name: "cross", k: 1, t }, look: 0.7 * toH };
  } else if (line === 1) {
    // presents his fridge (crammed with everything), then laughs at the hero, pointing
    const laugh = f >= F.laughs - 4;
    rfo = laugh ? { expr: "laugh", look: 0.6 * toH, tilt: 4 * Math.sin(t * 9), headTilt: 4 * Math.sin(t * 9 + 0.6), gesture: gest(f, F.laughs, F.him2 + 14, "point", toH) }
      : { expr: "smile", look: 0.6 * toFr, gesture: gest(f, F.fridge2, F.everything + 16, "palm", toFr) };
  } else if (line === 2) {
    // "Frozen bread? The fridge keeps food fresh, genius!"
    const g1 = gest(f, F.frozen3, F.bread3 + 10, "shrug"), g2 = gest(f, F.fridge3, F.fresh + 6, "palm", toFr), g3 = gest(f, F.genius, F.genius + 20, "wag", toH);
    rfo = { expr: f < F.fridge3 ? "grin" : "sly", talk: talkOf(S.FROZEN), look: f >= F.fridge3 && f < F.genius ? 0.5 * toFr : 0.7 * toH, gesture: g3 ?? g2 ?? g1 };
  } else {
    // L4 his new loaf, proudly onto the shelf next to the milk
    if (f < S.SLIDE0) rfo = { expr: "grin", prop: bread(5), gesture: held(gestureK(f, S.SEG[3] - 6, 9999), 1), look: 0.6 * toH };
    else {
      const k = smooth((f - S.SLIDE0) / (S.SLIDE1 - S.SLIDE0));
      rfo = { expr: "smile_closed", gesture: held(1 - k, toFr), look: 0.7 * toFr };
      if (k < 1) loafAt(out, lerp3(handAt(R, toFr, 1.2), S.LOAF_SPOT, k), 5, 0.3 - 0.1 * k);
    }
  }
  if (line === 3 && f >= S.SLIDE1) loafAt(out, S.LOAF_SPOT, 5, 0.2, 0);
  stand(out, cam, ROOM_W, R, rfo);
};

/** L5-L6: next morning (the roommate alone at the fridge): the slice snaps, "Who sold me this brick?" */
const stageMorning = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const R = S.ROOM_K, rc = hcOf(R, S.HY_T), toFr = sideOf(R, S.FRIDGE_IN);
  loafAt(out, S.LOAF_SPOT, 5, 0.2, 0);
  let rfo: FrontOpts;
  if (f < F.grabs) rfo = { expr: "dazed", gesture: held(gestureK(f, S.A(2), F.grabs - 4), toFr), headTilt: 6, look: 0.6 * toFr };
  else if (f < S.SNAP) {
    // a slice from the bag: he bends it to fold it ... it resists
    rfo = { expr: f < F.slice5 + 4 ? "smile" : "nervous", prop: bread(1), gesture: held(1, 1), tilt: f >= S.SNAP - 8 ? 2 * Math.sin(t * 30) : 0 };
  } else if (f < S.SEG[5] - 2) {
    rfo = { expr: f < S.SNAP + 18 ? "shock" : "pained", prop: bread(2), gesture: held(1, 1), headTilt: -8 * Math.exp(-(f - S.SNAP) / 6) };
    if (f < S.SNAP + 20) emo(out, cam, rc, "shock", t, 0.85);
    const u = (f - S.SNAP) / 18;
    if (u < 1) near(out, cam, handAt(R, 1, 1.22), 0, 0.05, `crumbs${q(u, 18)}`, 400, 400, 0.55, 0.55, (p) => fxCrumbs(p, q(u, 18)));
    word(out, cam, rc, 0.42, -0.05, f, S.SNAP, "SNAP!", 0.44, 22);
  } else {
    // "Who sold me this brick?" (both arms up, the broken slice in his fist)
    rfo = { expr: "stern", talk: talkOf(S.WHO), prop: bread(2), gesture: gest(f, F.who, F.brick + 20, "up"), tilt: 2 * Math.sin(t * 22) };
    emo(out, cam, rc, "anger", t); emo(out, cam, rc, "steam", t);
  }
  stand(out, cam, ROOM_W, R, rfo);
};

/** L7b-L10: day two and day three */
const stageDays = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const R = S.ROOM_K, rc = hcOf(R, S.HY_T), toFr = sideOf(R, S.FRIDGE_IN);
  // ---- the roommate ----
  let rfo: FrontOpts;
  if (line === 6) {
    // the CLOUD loaf into the fridge, door slammed
    if (f < F.fridges + 4) rfo = { expr: "stern", prop: bread(8), gesture: held(1, toFr), look: 0.7 * toFr };
    else {
      const k = smooth((f - F.fridges - 4) / 8);
      rfo = { expr: f >= S.SLAM ? "sly" : "stern", gesture: held(1 - k, toFr), look: 0.6 * toFr };
      if (k < 1) loafAt(out, lerp3(handAt(R, toFr, 1.2), S.LOAF_SPOT, k), 8, 0.3 - 0.1 * k);
    }
  } else if (line === 7) {
    // DAY 2: hard as a roof tile (the tile pops up beside the slice, CLONK); he blames the baker on the bag
    if (f < F.blames - 4) {
      const kn = f >= S.CLONK ? Math.exp(-(f - S.CLONK) / 3) : 0;
      rfo = { expr: f < S.CLONK ? "nervous" : f < S.CLONK + 14 ? "shock" : "pained", prop: bread(1), gesture: { name: "wag", k: f >= S.TILE0 ? 0.9 : 0, side: -1, t }, tilt: 2 * kn };
      if (f >= S.TILE0) {
        const u = Math.min(1, (f - S.TILE0) / 5), pop = 0.6 + 0.4 * Math.sin((u * Math.PI) / 2);
        near(out, cam, handAt(R, 1, 1.18), 0.32, 0.02, "roofTile", 300, 200, 0.3 * pop, 0.2 * pop, roofTile);
      }

    } else {
      rfo = { expr: "stern", prop: bread(8), gesture: held(gestureK(f, F.blames - 6, 9999), 1), tilt: 2 * Math.sin(t * 24), headTilt: 6 };
    }
  } else if (line === 8) {
    rfo = { expr: "pained", prop: bread(1), gesture: held(0.8, 1), look: -0.5 };
  } else if (line === 9) {
    // L10 he watches the toast pop: jaw drops (face only)
    const jaw = f >= F.toast - 4;
    rfo = { expr: jaw ? "shock" : "stern", prop: bread(1), gesture: held(jaw ? 0.6 : 0.8, 1), look: -0.6 };
  } else {
    // L11 he squeezes his stale slice: a water bead swells on it and drips (stale, not dry)
    const sq = f >= F.stale - 4;
    rfo = { expr: f < F.dry ? "nervous" : "shock", prop: bread(1), gesture: held(1, 1), tilt: sq && f < F.dry ? 1.5 * Math.sin(t * 30) : 0, look: 0.3 };
    if (f >= F.dry - 8) {
      const k = clamp01((f - F.dry + 8) / 16), y = 1.24 - 0.25 * clamp01((f - F.dry - 10) / 14);
      card(out, `drop${q(k, 10)}`, 120, 160, [handAt(R, 1, y)[0], R[1] + y, handAt(R, 1, y)[2] + 0.05], 0.05 * (0.4 + 0.6 * k), 0.065 * (0.4 + 0.6 * k), (p) => {
        p.poly([[60, 10], [100, 95], [92, 130], [60, 150], [28, 130], [20, 95]], "#4aa8ec", 6); p.dot(48, 100, 9, "#d8f0ff");
      });
    }
  }
  if (line >= 7) loafAt(out, S.LOAF_SPOT, 8, 0.2, 0);
  stand(out, cam, ROOM_W, R, rfo);

  // ---- the hero (L9-L10) ----
  if (line < 8 || line > 9) return;
  const BBx = S.BREADBOX;
  // KC peeks out of the bread box (one cameo, 1.3 s)
  if (f >= S.KC0 && f < S.KC1) {
    const u = (f - S.KC0) / (S.KC1 - S.KC0), up = Math.sin(Math.PI * Math.min(1, u * 1.0));
    kc(out, cam, [BBx[0], BBx[1] - 0.42 + 0.4 * up, BBx[2] - 0.02], { pose: "peek", expr: u < 0.55 ? "grin" : "wink" }, 0.28);
  }
  const toBoard = sideOf(S.HERO_C, S.BOARD);
  if (line === 8) {
    const H = S.HERO_C, hc = hcOf(H);
    const sq = f >= S.SQUISH0 - 6;
    stand(out, cam, HERO_W, H, { expr: sq ? "grin" : "smile", gesture: sq ? gest(f, S.SQUISH0, S.SQUISH0 + 26, "point", toBoard) ?? { name: "cross", k: 1, t } : gest(f, S.TOWEL0, S.TOWEL0 + 18, "palm", toBoard) ?? { name: "hips", k: 0.6, t }, look: 0.6 * toBoard });
    void hc;
    return;
  }
  // L10: steps to the toaster with a frozen slice, drops it in, lever down; golden toast pops up into his hand
  const H = S.heroStep(f), hc = hcOf(H), toT = sideOf(S.HERO_T, S.TOASTER), T0 = S.TOASTER;
  const caught = f >= S.POP + 14;
  let hfo: FrontOpts;
  if (f < S.STEP1) { mover(out, cam, HERO_W, S.heroStep, f, S.STEP0, S.STEP1, "smile", { prop: bread(4), gesture: held(0.7, toT) }); }
  else {
    if (f < S.DROP0) hfo = { expr: "smile", prop: bread(4), gesture: held(1, toT), look: 0.6 * toT };
    else if (!caught) hfo = { expr: f >= S.POP ? "grin" : "smile_closed", gesture: f < S.LEVER + 8 ? held(1, toT, "point") : { name: "hips", k: gestureK(f, S.LEVER + 8, 9999), t }, look: 0.6 * toT };
    else hfo = { expr: "grin", prop: bread(3), gesture: held(1, toT), look: 0 };
    stand(out, cam, HERO_W, H, hfo);
    if (caught) emo(out, cam, hc, "sparkle", t);
  }
  // the slice going down into the slot, the toaster glowing, the toast flying up and into his hand
  if (f >= S.DROP0 && f < S.DROP0 + 8) { const k = (f - S.DROP0) / 8; card(out, `slice4|${q(k, 8)}`, 300, 320, [T0[0], T0[1] + 0.38 - 0.2 * k, T0[2]], 0.16, 0.17, (p) => slice(p, 150, 160, 280, 300, 4, 0, 8)); }
  if (f >= S.LEVER && f < S.POP) { const u = q((t * 1.2) % 1, 15); card(out, `heat${u}`, 300, 420, [T0[0], T0[1] + 0.42, T0[2]], 0.3, 0.42, (p) => heatWaves(p, u, 0.8), 0, true); }
  if (f >= S.POP && !caught) {
    const k = (f - S.POP) / 14, y = T0[1] + 0.25 + 0.75 * Math.sin(Math.PI * k * 0.85), x = T0[0] + (S.HERO_T[0] + 0.3 - T0[0]) * k;
    card(out, `toastPop${q(k, 14)}`, 300, 340, [x, y, T0[2] + 0.2 * k], 0.2, 0.23, (p) => toastPop(p, q(k, 14) * 6.28, 1 - k, t));
  }
};

/** L13b: the jelly in the fridge sloshes, then sets */
const stageJelly = (out: Stage, f: number, t: number) => {
  const set = smooth((f - F.setting) / 18), wob = (1 - set) * (0.6 + 0.4 * Math.sin(t * 3)) + (f >= F.fridge13b ? 0.15 * Math.exp(-(f - F.fridge13b) / 6) : 0);
  fixedCard(out, `jelly${q(t % 1, 15)}|${q(wob, 10)}|${q(set, 12)}`, 400, 340, [S.JELLY[0], S.JELLY[1] + 0.03, S.JELLY[2] + 0.06], 0.34, 0.29, (p) => jelly(p, q(t % 1, 15), q(wob, 10), q(set, 12)), 0);
  loafAt(out, S.LOAF_SPOT, 8, 0.2, 0);
};

/** L15: the brick under the door (BONK), he runs to the freezer with a new loaf, flings it open (frost blast) */
const stagePayoff = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const H = S.HERO_P, hc = hcOf(H);
  const toFz = (p: V3) => sideOf(p, S.FREEZER_IN);
  // the brick loaf: in his hand, then dropped and kicked under the door's free edge
  if (f >= S.WEDGE) {
    const k = smooth((f - S.WEDGE) / 10), from = handAt(S.ROOM_D, 1, 1.0), at = lerp3(from, [S.STOP_AT[0], 0.1, S.STOP_AT[2]], k);
    loafAt(out, at, 6, 0.32);
  }
  // the roommate
  if (f < S.RUN0) {
    const R = S.ROOM_D, rc = hcOf(R, S.HY_T);
    stand(out, cam, ROOM_W, R, f < S.WEDGE ? { expr: "sly", prop: bread(6), gesture: held(1, 1) } : { expr: f >= S.BONK ? "grin" : "smile", gesture: f >= S.BONK ? { name: "hips", k: gestureK(f, S.BONK, 9999), t } : held(1 - smooth((f - S.WEDGE) / 8), 1), look: 0.5 });
    void rc;
  } else if (f < S.RUN1 + 2) {
    mover(out, cam, ROOM_W, S.roomRun, f, S.RUN0, S.RUN1, "grin", { prop: bread(5) });
  } else {
    const R = S.ROOM_F, rc = hcOf(R, S.HY_T), side = toFz(R);
    const k = smooth((f - S.SHOVE) / 8);
    stand(out, cam, ROOM_W, R, { expr: "grin", prop: k < 0.5 ? bread(5) : null, gesture: held(1, side), look: 0.6 * side });
    if (k > 0) loafAt(out, lerp3(handAt(R, side, 1.2), [S.FREEZER_IN[0], 0.84, -2.25], k), 5, 0.3 - 0.06 * k);
    void rc;
  }
  // the freezer flung open: a frost blast rolls out over both of them (the biggest motion, then loop)
  if (f >= S.ROOM0) {
    const u = (f - S.ROOM0) / 30;
    if (u < 1) { card(out, `frostBlast${q(u, 30)}`, 600, 600, [S.FREEZER_IN[0], 1.15, S.FR.z1 + 0.45], 3.0, 3.0, (p) => fxFrost(p, q(u, 30), 1), 0, true); card(out, `frostBlast2${q(u, 30)}`, 600, 600, [S.FREEZER_IN[0] + 0.3, 1.0, S.FR.z1 + 0.9], 2.2, 2.2, (p) => fxFrost(p, q(Math.min(1, u * 1.3), 30), 1), 0, true); }
    else { const v = q((t * 0.7) % 1, 15); card(out, `frostLoop${v}`, 600, 600, [S.FREEZER_IN[0], 1.25, S.FR.z1 + 0.15], 0.75, 0.75, (p) => fxFrost(p, v, 0.6), 0, true); }
    burst(out, f, S.ROOM0, [S.FREEZER_IN[0], 1.2, S.FR.z1 + 0.3], 1.6, "#e8f6ff", 10);
  }
  // the hero, watching from beside the freezer: a slow sly grin
  stand(out, cam, HERO_W, H, { expr: f >= S.ROOM0 ? "grin" : "sly", gesture: { name: "cross", k: 1, t }, look: 0.7 * sideOf(H, S.ROOM_D) });
  void hc;
};

// ---------------- S: the shop (L7a) ----------------
const stageShop = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < S.WALK_S1) { mover(out, cam, ROOM_W, S.roomShop, f, S.WALK_S0, S.WALK_S1, "stern"); return; }
  const R = S.ROOM_S, rc = hcOf(R, S.HY_T);
  if (f < S.TAKE) stand(out, cam, ROOM_W, R, { expr: "stern", gesture: held(gestureK(f, S.WALK_S1, 9999), sideOf(R, S.GRAB), "point"), look: 0.7 * sideOf(R, S.GRAB) });
  else stand(out, cam, ROOM_W, R, { expr: f >= F.brand ? "sly" : "stern", prop: bread(8), gesture: held(gestureK(f, S.TAKE, 9999), 1) });
  void rc; void t;
};

// ---------------- C: the giant slice (L11-L13a, L14) ----------------
const stageCut = (out: Stage, cam: CamInfo, id: number, f: number, t: number, line: number) => {
  const st = S.cutState(id, f);
  const key = Object.values(st).map((v) => q(v, 30)).join("|");
  const tq = q(st.ice > 0.5 ? 0 : t, 30);
  fixedCard(out, `cut${tq}|${key}`, 700, 1000, S.CUT.c, S.CUT.w, S.CUT.h, (p) => breadCut(p, tq, { ...st }), 0);
  // the two of them, tiny, at the foot of the slice like visitors at an exhibit
  const sc = 0.42, Hs = S.HERO_X, Rs = S.ROOM_X;
  if (id === 11) {
    // frozen solid: they try to move and can't (a shiver, then nothing)
    const shiv = f < F.move + 10 ? 2.5 * Math.sin(t * 40) : 0;
    stand(out, cam, HERO_W, Hs, { expr: "nervous", gesture: { name: "cross", k: 1, t }, tilt: shiv }, { scale: sc });
    stand(out, cam, ROOM_W, Rs, { expr: f >= F.cant ? "shock" : "nervous", prop: bread(6), gesture: held(1, -1), tilt: shiv }, { scale: sc });
    return;
  }
  const hot = st.heat > 0.4, cold = st.cold > 0.4;
  stand(out, cam, HERO_W, Hs, { expr: hot ? "smile" : cold ? "sly" : "smile_closed", gesture: { name: "cross", k: 1, t } }, { scale: sc });
  stand(out, cam, ROOM_W, Rs, { expr: hot ? "pained" : "neutral", prop: bread(1), gesture: held(1, -1), look: -0.6 }, { scale: sc });
  void line;
};

/** L12b "but cooling slowly": the roommate's warm slice stops steaming (its steam fades out) */
const stageCooling = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const R = S.ROOM_K, k = clamp01((f - S.COOL0) / (S.LOCK0 - S.COOL0));
  stand(out, cam, ROOM_W, R, { expr: "neutral", prop: bread(0), gesture: held(1, 1), look: 0.4, headTilt: 4 });
  const u = q((t * 1.1) % 1, 15), at = handAt(R, 1, 1.2);
  card(out, `cool${u}|${q(1 - k, 10)}`, 300, 340, [at[0], R[1] + 1.42, at[2] + 0.05], 0.2, 0.23, (p) => toastPop(p, 0, q(1 - k, 10), u * 6.28), 0, true);
};
/** L13a fridge cold: he opens the fridge on a fresh loaf; a cold puff rolls over it and it turns to brick (his shock) */
const stageFridgeCold = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const R = S.ROOM_K, rc = hcOf(R, S.HY_T), toFr = sideOf(R, S.FRIDGE_IN), hit = F.lock13;
  loafAt(out, [S.LOAF_SPOT[0] - 0.02, S.LOAF_SPOT[1] + 0.03, S.LOAF_SPOT[2] + 0.06], f < hit ? 5 : 6, 0.3, 0);
  if (f >= hit - 10 && f < hit + 18) { const u = clamp01((f - hit + 10) / 28); card(out, `coldPuff${q(u, 14)}`, 600, 600, [S.LOAF_SPOT[0], S.LOAF_SPOT[1] + 0.1, S.LOAF_SPOT[2] + 0.15], 0.6, 0.6, (p) => fxFrost(p, q(u, 14), 0.9), 0, true); }
  stand(out, cam, ROOM_W, R, { expr: f < hit ? "smile" : "shock", gesture: f < hit ? held(gestureK(f, S.A(8), 9999), toFr) : { name: "up", k: gestureK(f, hit, 9999), t }, look: 0.7 * toFr });
  if (f >= hit && f < hit + 24) emo(out, cam, rc, "shock", t, 0.85);
};
/** L14a "In the freezer": the hero opens his freezer, frost rolls out round him */
const stageFreezerIntro = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const H = S.HERO_K, toFz = sideOf(H, S.FREEZER_IN);
  stand(out, cam, HERO_W, H, { expr: "smile", prop: bread(7), gesture: held(1, 1), look: 0.5 * toFz });
  const u = q((t * 0.7) % 1, 15);
  card(out, `frostLoop${u}`, 600, 600, [S.FREEZER_IN[0], 1.2, S.FR.z1 + 0.2], 0.9, 0.9, (p) => fxFrost(p, u, 0.7), 0, true);
};
