// The cast of "How to Keep a Human Alive": the man and the second human as lit flat cards drawn with the shared rig
// (RETENTION.md 4d), standing on the planet's north pole; the mascot KC once, behind a tree; the keeper's arms (whole
// forearms that run off the frame) and the keeper's face behind the rack; and the unlit prop / effect cards (stoon.ts).
import * as THREE from "three";
import { Pen, bodyFront, fxShadow, fxContact, Outfit, FrontOpts, Gesture } from "./toon";
import { fxSparkle, fxAnger } from "./ftoon";
import { MAN, WOMAN, tinted, cheeks, arm, ArmKind, TIP, keeper, KExpr, crossSection, plate, ruleSign, helloBoard, hangTag, waterGlass, puffCard, snowStar, flame, dropCard, saltCard, spit, seedCard, apple, rayCard, fieldCard, spark, grumble } from "./stoon";
import { talkShape, gestureK, idle, Word } from "../../shared/actor/acting";
import { drawMascot, MascotOpts } from "../../shared/mascot";
import * as S from "./story";
import { FPS, V3, F, SEG, T, HS, U, clamp01, smooth, pop } from "./story";
import { onGround } from "./planet";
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
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = this.mesh.material === this.soft ? 3 : 0; }   // soft cards write no depth: after the sky bubble (2)
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number]; noShadow?: boolean;
};
/** cam: rides with the camera (never culled) */
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; face?: boolean; fixed?: number; rot?: number; soft?: boolean; cam?: boolean; k?: number };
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
/** open-space version: no stand or plate on the bench, a pale rim round the people so dark limbs read on the dark sky */
let SPACE = false;
const light2D = (cam: CamInfo) => {
  const sx = SUN.dot(cam.right), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
/** -1 / 1: which side of the screen `to` is from `from` (for the gesturing arm and the eyes) */
const sideOf = (from: V3, to: V3): -1 | 1 => (CAM && (to[0] - from[0]) * CAM.right.x + (to[2] - from[2]) * CAM.right.z < 0 ? -1 : 1);

// ---------------- contact shadows (the tiny figures in the cutaway) ----------------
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
type Who = { seed: number; o: Outfit; okey: string };
const MAN_W: Who = { seed: 17, o: MAN, okey: "man" };
const WOM_W: Who = { seed: 31, o: WOMAN, okey: "woman" };
let rimCv: HTMLCanvasElement | null = null;
/** a pale outline behind what is already drawn on the card (sticker rim, ~6 design units) */
const paleRim = (g: CanvasRenderingContext2D, k: number) => {
  const c = g.canvas as HTMLCanvasElement; if (!rimCv) rimCv = document.createElement("canvas");
  rimCv.width = c.width; rimCv.height = c.height; const h = rimCv.getContext("2d")!;
  h.globalCompositeOperation = "source-over"; h.drawImage(c, 0, 0); h.globalCompositeOperation = "source-in"; h.fillStyle = "#dfe6ff"; h.fillRect(0, 0, c.width, c.height);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-over";
  for (let i = 0; i < 12; i++) g.drawImage(rimCv, 6 * k * Math.cos(i * 0.5236), 6 * k * Math.sin(i * 0.5236));
  g.restore();
};
/** looks beyond the rig: skin tint, puffed cheeks, the roast / freeze split over the whole card */
type Look = { tint?: [string, number]; puff?: number; split?: number; still?: boolean; sit?: boolean };
/** how far the head drops on the card when he sits (the cheeks are drawn at the standing head) */
const SIT_DY = 256;
const person = (cam: CamInfo, who: Who, at: V3, fo: FrontOpts, lk: Look = {}, scale = HS, extra: Partial<Place> = {}): Place => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + scale, at[2]));
  const [w, h, k] = tier(d / scale), id = idle(TNOW, who.seed), m = lk.still || lk.puff ? 0 : 1;
  const f2: FrontOpts = { ...fo, breath: lk.puff ? 0 : id.breath, tilt: (fo.tilt ?? 0) + m * id.tilt, headTilt: (fo.headTilt ?? 0) + m * id.headTilt,
    blink: Math.max(id.blink, Number(fo.blink) || 0), light: light2D(cam), seed: who.seed };
  const tk = q(lk.tint?.[1] ?? 0, 24), pk = q(lk.puff ?? 0, 24), sk = q(lk.split ?? 0, 24), o = tk ? tinted(who.o, lk.tint![0], tk) : who.o;
  const bob = fo.mode === "march" ? (fo.amp ?? 1) * 19 * Math.cos(4 * Math.PI * (fo.phase ?? 0)) : 0;
  const rim = SPACE;
  return { key: `F|${rim ? "r" : ""}${who.okey}|${lk.tint?.[0] ?? ""}${tk}|${pk}|${sk}|${fkey(f2)}`, x: at[0], y: at[1], z: at[2], size: [w, h, k], scale,
    draw: (p: Pen) => {
      bodyFront(p, o, f2); p.rot = null;
      if (lk.puff) cheeks(p, 300, 332 + bob + (lk.sit ? SIT_DY : 0), pk, o.skin!);
      if (sk > 0) { const g = p.g; g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(255,70,20,${0.5 * sk})`; g.fillRect(0, 0, 300, 1000); g.fillStyle = `rgba(120,200,255,${0.62 * sk})`; g.fillRect(300, 0, 300, 1000); g.restore(); }
      if (rim) paleRim(p.g, k);
    }, ...extra };
};
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => { const k = gestureK(f, f0 - 6, f1); return k ? { name, k, side, t: TNOW } : undefined; };
const held = (name: Gesture, side: -1 | 1 = 1, k = 1) => ({ name, k, side, t: TNOW });
/** wordless bickering: made-up syllables between two frames, so the mouths move while they argue */
const bicker = (f0: number, f1: number, seed: number, on: (i: number) => boolean): Word[] => {
  const out: Word[] = []; let t = f0 / FPS, i = 0;
  while (t < f1 / FPS) { const l = 0.16 + 0.12 * hh(i, seed); if (on(i)) out.push({ w: ["bada", "mobe", "wano", "tipa", "loma"][Math.floor(hh(i, seed + 3) * 5)], s: t, e: t + l }); t += l + 0.03; i++; }
  return out;
};
const ARG_M = bicker(S.ARGUE0, F.know - 6, 1, (i) => i % 7 < 5), ARG_W = bicker(S.ARGUE0 + 5, F.know - 4, 2, (i) => i % 6 < 5);

// ---------------- prop and effect cards ----------------
/** a card in the camera plane, offset from a point by (dx, dy) in the screen's axes and `toward` the lens */
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false, toward = 0.12, rot = 0) => {
  const c = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + c.x * toward, y = at[1] + cam.right.y * dx + cam.up.y * dy + c.y * toward, z = at[2] + cam.right.z * dx + cam.up.z * dy + c.z * toward;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft, rot });
};
/** near(), laid out round a human: offsets and size scale with him */
const by = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false, toward = 0.12, rot = 0) =>
  near(out, cam, at, dx * U, dy * U, key, cw, ch, w * U, h * U, draw, soft, toward, rot);
const fixedCard = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0, soft = false, k = 1) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, fixed: 0, rot, soft, k });
/** one of the keeper's arms with its working point (TIP) at `tip`; th = degrees the arm is turned (0 = straight down out
 *  of the top of the frame, -45 = reaching in from the upper right, 180 = up from below); H = the card's height in m */
const ARM_H = 6.4;
const putArm = (out: Stage, cam: CamInfo, kind: ArmKind, tip: V3, th: number, H = ARM_H, a = 0, mirror = false) => {
  const r = (th * Math.PI) / 180, [tx, ty] = TIP[kind], ox = ((tx - 400) / 1200) * H * (mirror ? -1 : 1), oy = ((600 - ty) / 1200) * H;
  const dx = ox * Math.cos(r) - oy * Math.sin(r), dy = ox * Math.sin(r) + oy * Math.cos(r), aq = q(a, 20);
  out.fx.push({ key: `arm|${kind}|${aq}`, cw: 1280, ch: 1920, k: 1.6, draw: (p) => arm(p, kind, aq), w: ((H * 800) / 1200) * (mirror ? -1 : 1), h: H, rot: r, cam: true,
    x: tip[0] - cam.right.x * dx - cam.up.x * dy, y: tip[1] - cam.right.y * dx - cam.up.y * dy, z: tip[2] - cam.right.z * dx - cam.up.z * dy });
};
const kc = (out: Stage, cam: CamInfo, p: V3, o: MascotOpts, scale: number) => {
  const [w, h, k] = tier(cam.pos.distanceTo(tmp.set(p[0], p[1] + scale, p[2])) / scale);
  out.places.push({ key: `KC|${fkey(o)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => drawMascot(pp.g, o), size: [w, h, k], scale, noShadow: true });
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------- per frame ----------------
const P0 = S.P[1];
const POLE: V3 = [0, T - 0.012, 0];
export const stage = (id: number, f0: number, cam: CamInfo, space = false): Stage => {
  SPACE = space;
  const out: Stage = { places: [], fx: [] };
  const cover = id === S.COVER_ID, f = cover ? F.look : f0;
  // the last block runs on negative time so its idle motion flows into frame 0
  TNOW = id === 5 ? (f - S.TOTAL) / FPS : f / FPS; SUN = cam.sun.clone().normalize(); CAM = cam;
  if (id === 4) stageShelf(out, cam, f);
  else if (id === 5) stageNext(out, cam, f);
  else if (cover) stageCover(out, cam);
  else stageBench(out, cam, id, f);
  return out;
};
const shadowAt = (out: Stage, p: V3, sc = HS) => { const c = hexOf(CONTACT, 0.8); out.fx.push({ key: `blob|contact|${c}`, cw: 128, ch: 128, draw: (p2) => fxContact(p2, c), x: p[0], y: p[1] + 0.016, z: p[2] + 0.01, w: 0.62 * sc, h: 0.42 * sc, flat: true }); };
/** the hand that holds a human by the hair */
const byHair = (out: Stage, cam: CamInfo, feet: V3, up = 0) => putArm(out, cam, "pinch", [feet[0] + 0.01, feet[1] + S.CROWN + 0.05 + up, feet[2] + 0.06], -9 + 1.2 * Math.sin(TNOW * 2.2), 5.0);

/** the Shorts cover: cheeks full, blue, eyes wide; the keeper's fingertip by his cheek */
const stageCover = (out: Stage, cam: CamInfo) => {
  out.places.push(person(cam, MAN_W, [0, POLE[1] - 0.04, 0], { mode: "sit", expr: "shock", look: -0.9 }, { puff: 1, tint: ["#5a8fe8", 0.95], still: true, sit: true }));
  shadowAt(out, POLE);
  putArm(out, cam, "point", [-0.275, T + 0.57, 0.1], 72, 2.8);
  const a = out.fx[out.fx.length - 1]; a.key += "|cover"; a.cw = 2400; a.ch = 3600; a.k = 3;   // sharp at cover size
};

const stageBench = (out: Stage, cam: CamInfo, id: number, f: number) => {
  const t = TNOW, line = S.lineAt(f), cut = id === 1 && f >= S.CUT0 && f < S.CUT1;
  let at: V3 = POLE, fo: FrontOpts = { expr: "neutral", mode: "stand" }, lk: Look = {}, show = true, who2 = false;
  const cross = held("cross");
  if (line <= 3 && f < SEG[3] - 2) {
    // L1-L3: held breath: cheeks out, then blue, the look, the can
    const dr = S.dropAt(f), air = f >= S.AIR0;
    at = [0, POLE[1] + dr, 0];
    lk = { puff: S.puffK(f), tint: ["#5a8fe8", S.blueAt(f)], still: true };
    if (dr > 0) fo = { mode: "march", phase: (t * 1.7) % 1, amp: 0.55, expr: "shock" };
    else if (f < F.bare) fo = { mode: "stand", expr: "shock", look: f < F.galaxy ? -0.6 : 0.6 };
    else if (f < F.gives - 2) fo = { mode: "stand", expr: "shock", look: 0, gesture: gest(f, F.turns, F.gives - 8, "up") };
    else if (line === 1) fo = { mode: "stand", expr: "stern", look: 0, gesture: gest(f, F.look - 4, 9999, "hips") };
    else fo = { mode: "stand", expr: air ? "shock" : "stern", look: 0.8, gesture: air ? undefined : held("hips") };
  } else if (line === 3) {
    lk = { tint: ["#5a8fe8", S.blueAt(f)], split: S.planetAt(1, f).roast };
    if (f < F.one4 - 6) fo = { expr: "relief_open", gesture: gest(f, F.breathes, F.one4 - 12, "chest"), look: 0 };
    else if (f < F.freezes - 6) fo = { expr: f < F.roasts ? "neutral" : "shock", look: f < F.other ? -0.8 : 0.8, gesture: gest(f, F.roasts, 9999, "shrug") };
    else fo = { expr: "pained", gesture: held("cross"), tilt: 1.3 * Math.sin(t * 34) };
    // flames licking up on the hot side, ice stars on the cold side
    if (f >= F.roasts - 4) for (let i = 0; i < 4; i++) { const u = q((t * 1.4 + i * 0.27) % 1, 12), x = -0.6 - 0.28 * i, y = P0 + Math.sqrt(Math.max(0, S.R * S.R - x * x)); near(out, cam, [x, y + 0.2, 0.12], 0, 0, `flame${u}`, 200, 260, 0.34, 0.45 + 0.06 * Math.sin(6.28 * u), (p) => flame(p, u)); }
    if (f >= F.other - 2) for (let i = 0; i < 5; i++) { const u = (t * 0.5 + i * 0.21) % 1; near(out, cam, [0.5 + 0.26 * i, T + 1.25 - 1.35 * u - 0.08 * i, 0.12], 0.04 * Math.sin(t * 3 + i), 0, "snow", 200, 200, 0.22, 0.22, (p) => snowStar(p), false, 0.12, t + i); }
  } else if (line === 4) {
    // L5 the flick: he runs to stay on his feet while the rock spins under him, then dizzy
    const run = f >= S.FLICK, slow = smooth((f - F.night5) / 24);
    fo = run ? { mode: "march", phase: (t * lerp(3, 1.6, slow)) % 1, amp: lerp(1, 0.5, slow), expr: f < F.day + 4 ? "shock" : "dazed", gesture: f < F.night5 ? gest(f, S.FLICK + 4, F.night5 - 6, "up") : undefined } : { expr: "nervous", look: 0.8, gesture: cross };
  } else if (line === 5) {
    if (f < F.pour - 4) fo = { expr: "lick", gesture: gest(f, F.thirsty, F.pour - 8, "chest"), look: 0, headTilt: 5 };
    else if (f < F.most) fo = { expr: "shock", look: 0.8, gesture: gest(f, F.water6, F.most - 6, "point", 1) };
    else fo = { expr: f < F.gone ? "nervous" : "smile", look: f < F.gone ? 0.8 * Math.sin(t * 5) : 0.3, gesture: f >= F.ocean - 4 ? gest(f, F.ocean, 9999, "palm", 1) : undefined };
  } else if (line === 6) {
    // L7 at the shore: the glass, the gulp, the spit
    at = onGround(S.SHORE_PHI, 0); at[1] -= 0.012;
    const sip = f >= F.big - 4 && f < F.spits - 1, sk = smooth((f - F.big + 4) / 8);
    if (f < F.spits - 1) { fo = { expr: sip && f > F.sip - 2 ? "relief" : "smile", gesture: sip ? { name: "facepalm", k: 0.9 * sk, side: 1, t } : held("count"), look: sip ? 0 : 0.4, headTilt: sip ? -4 : 0 }; if (f >= F.sip + 4) lk = { puff: 0.75 * smooth((f - F.sip - 4) / 8) }; }
    else if (f < F.salty - 8) fo = { expr: "shock", tilt: 5 * Math.exp(-(f - F.spits) / 8), gesture: held("count", 1, 0.8), look: 0.6 };
    else fo = { expr: f < F.salty + 4 ? "pained" : "lick", gesture: gest(f, F.salty, 9999, "wag", -1), headTilt: 5 };
    // the glass rides in his hand, tips up at his mouth, then stays half empty in the hand
    const up = sip ? sk : 0, lvl = q(0.85 - 0.7 * smooth((f - F.sip) / 14), 10), hx = lerp(0.1, 0.03, up), hy = lerp(0.6, 0.7, up);
    by(out, cam, [at[0], at[1], at[2]], hx, hy, `glass${lvl}`, 200, 260, 0.17, 0.22, (p) => waterGlass(p, lvl), false, 0.08, 0.75 * up);
    const su = (f - F.spits + 1) / 24; if (su >= 0 && su < 1) { const uq = q(su, 24); by(out, cam, [at[0], at[1], at[2]], 0.5, 0.66, `spit${uq}`, 500, 300, 0.95, 0.57, (p) => spit(p, uq), false, 0.14); }
  } else if (line === 7) {
    const wet = f >= S.RAIN0 + 6;
    fo = wet ? { expr: "relief_open", gesture: gest(f, F.down, 9999, "up"), look: 0, headTilt: -5 } : { expr: f < F.leave ? "shock" : "smile", look: f < F.leave ? -0.8 : 0, gesture: gest(f, F.lift, F.leave, "point", -1) };
    // the water goes up in fat drops, the salt pops out on the shore
    for (let i = 0; i < 18; i++) {
      const a = S.RISE[0] + 2 + i * 3.1, u = (f - a) / 34; if (u < 0 || u > 1) continue;
      const az = (i % 2 ? 1 : -1) * (0.35 + 1.2 * hh(i, 4)), g = onGround(0.85 + 0.35 * hh(i, 5), az), e = u * u * (3 - 2 * u);
      near(out, cam, [lerp(g[0], 0.5 * (hh(i, 6) - 0.5), e), lerp(g[1], T + 1.85, e), lerp(g[2], 0.15, e)], 0.05 * Math.sin(t * 6 + i), 0, "drop", 120, 160, 0.2 * (1 - 0.4 * u), 0.267 * (1 - 0.4 * u), (p) => dropCard(p));
    }
    for (let i = 0; i < 9; i++) { const k = pop((f - F.leave - i * 2.5) / 12) * (1 - smooth((f - S.RAIN0 - 30) / 10)); if (k <= 0.02) continue; const g = onGround(0.5 + 0.12 * hh(i, 7), -0.44 + 0.11 * i); near(out, cam, g, 0, 0.06, "salt", 120, 126, 0.2 * k, 0.21 * k, saltCard, false, 0.06, 0.5 * (hh(i, 8) - 0.5)); }
  } else if (line === 8) {
    if (f < F.sprinkle - 6) { fo = { expr: "pained", gesture: held("chest"), tilt: 1.2 * Math.sin(t * 26), headTilt: 4 }; if (f >= F.stomach) { const s = Math.floor(t * 8) % 4; by(out, cam, at, 0.42, 0.5, `grr${s}`, 320, 260, 0.36, 0.29, (p) => grumble(p, s, "#8a5a2a"), false, 0.1, 0.06 * Math.sin(t * 40)); } }
    else if (f < F.snacks - 4) fo = { expr: f < F.seeds + 6 ? "shock" : "grin", look: f < F.seeds + 6 ? 0.7 : 0.5 * Math.sin(t * 4), gesture: gest(f, F.seeds + 12, F.snacks - 8, "up") };
    else {
      const bite = f < F.snacks + 6 ? 0 : f < F.snacks + 13 ? 1 : 2, ch = f < F.fresh;
      fo = ch ? { expr: "smile_closed", gesture: { name: "facepalm", k: 0.85, side: 1, t }, look: 0, headTilt: 3 * Math.sin(t * 16) } : { expr: f < F.forest - 6 ? "relief" : "grin", gesture: gest(f, F.fresh, F.forest - 10, "hips") ?? gest(f, F.forest, 9999, "up"), look: 0.5 };
      if (ch) by(out, cam, at, 0.085, 0.68, `apple${bite}`, 200, 220, 0.18, 0.198, (p) => apple(p, bite), false, 0.08);
    }
    if (f >= S.KC0 && f < S.KC1) kc(out, cam, onGround(S.KC_PHI, S.KC_AZ), { pose: "sip", expr: f < S.KC0 + 22 ? "smug" : "wink", wind: q((t * 0.6) % 1, 12) }, 0.7);
    // seeds raining out of the shaker
    for (let i = 0; i < 26; i++) { const a = S.SEED[0] + i * 1.35, u = (f - a) / 13; if (u < 0 || u > 1.25 || a > S.SEED[1]) continue; const g = onGround(0.15 + 0.75 * hh(i, 9), (hh(i, 10) - 0.5) * 3.6), y0 = T + 2.0; near(out, cam, [lerp(0.5, g[0], Math.min(1, u)), lerp(y0, g[1] + 0.04, Math.min(1, u * u)), lerp(0.35, g[2], Math.min(1, u))], 0, 0, "seed", 100, 100, 0.15, 0.15, seedCard, false, 0.05, i + t * 8); }
  } else if (line === 9) {
    if (cut) fo = { expr: f < S.BALLIN ? "shock" : "dazed", look: 0, gesture: f < S.BALLIN ? held("up") : cross, tilt: f >= S.BALLIN && f < S.BALLIN + 14 ? 5 * Math.sin((f - S.BALLIN) * 1.3) * (1 - (f - S.BALLIN) / 14) : 0 };
    else if (f < S.CUT0) { fo = f < F.blasting - 6 ? { expr: "grin", look: 0, gesture: held("hips") } : { expr: "pained", gesture: gest(f, F.blasting, 9999, "up"), tilt: 7 * smooth((f - F.blasting) / 6), headTilt: 8 }; lk = { tint: ["#ff6a4a", 0.7 * smooth((f - F.blasting) / 24)] }; }
    else fo = { expr: f < F.shield ? "shock" : "sly", look: f < F.shield ? -0.7 : 0, gesture: f < F.shield - 4 ? undefined : gest(f, F.shield + 4, 9999, "cross"), headTilt: f < F.shield ? 0 : 4 };
  } else if (line === 10) {
    fo = f < S.CLICK ? { expr: "nervous", gesture: cross, tilt: 1.4 * Math.sin(t * 36), look: f < F.hang ? 0.8 * Math.sin(t * 7) : 0.8 } : { expr: f < F.moon ? "shock" : "relief", gesture: gest(f, F.moon, 9999, "chest"), look: 0.6 };
  } else if (line === 11) {
    fo = { mode: "sit", expr: f < F.sits ? "neutral" : f < F.sighing + 6 ? "neutral" : "pained", look: f < F.sits ? 0.6 * Math.sin(t * 2) : 0, headTilt: 5 + 6 * smooth((f - F.sits) / 20), tilt: 4 * smooth((f - F.sighing) / 20) };
    const u = (f - F.sighing) / 26; if (u >= 0 && u < 1) { const uq = q(u, 20); by(out, cam, at, 0.2 + 0.2 * u, 0.42 + 0.08 * u, `sigh${uq}`, 300, 300, 0.2 + 0.22 * u, 0.2 + 0.22 * u, (p) => puffCard(p, uq, "255,255,255", 3), true, 0.1); }
  } else if (line === 12) {
    who2 = true; at = onGround(Math.asin(-S.PAIR[0] / S.R), -Math.PI / 2); at[1] -= 0.012;
    const ta = f >= S.ARGUE0 && f < F.know - 4, hap = f >= F.know - 4;
    fo = !ta && !hap ? { expr: f < F.second ? "shock" : "smile", look: 0.9, gesture: gest(f, S.SECOND1 + 6, S.ARGUE0 - 6, "wave", -1) }
      : ta ? { expr: "stern", look: 0.9, talk: talkShape(ARG_M, t), gesture: gest(f, F.five + 2, F.five + 24, "point", 1) ?? gest(f, F.arguing + 2, F.know - 10, "up"), tilt: 2 }
      : { expr: "grin", look: 0, gesture: gest(f, F.know + 4, 9999, "cross"), headTilt: 4 };
  } else {
    who2 = true; at = onGround(Math.asin(-S.PAIR[0] / S.R), -Math.PI / 2); at[1] -= 0.012;
    fo = { expr: "grin", look: 0, gesture: held("wave", -1) };
  }
  // ---- sun rays: at him, then bouncing off the field ----
  if (line === 9 && !cut && f >= S.RAYS0) {
    const shield = f >= S.CUT1;
    for (let i = 0; i < 6; i++) {
      const u = ((f - S.RAYS0) / 20 + i / 6) % 1; if ((f - S.RAYS0) / 20 + i / 6 < 1 && !shield) { if (u > (f - S.RAYS0) / 20) continue; }
      const off = (i % 3 - 1) * 0.55, uq = q(u, 12), A0: V3 = [S.LAMP[0] + 0.5, S.LAMP[1] - 0.45 + off * 0.5, 0.35], B0: V3 = [-0.35 + 0.25 * off, T + 0.95 + off * 0.5, 0.35];
      let x: number, y: number, ang: number;
      if (!shield) { x = lerp(A0[0], B0[0], u); y = lerp(A0[1], B0[1], u); ang = Math.atan2(B0[1] - A0[1], B0[0] - A0[0]); }
      else { // reaches the outer loop, then flies off up and away
        const M: V3 = [-1.3 + 0.5 * off, 6.0 + 0.25 * off, 0.35], E: V3 = [0.6 + 1.6 * off, 11, 0.35], v = u < 0.45 ? u / 0.45 : (u - 0.45) / 0.55, a = u < 0.45 ? A0 : M, b = u < 0.45 ? M : E;
        x = lerp(a[0], b[0], v); y = lerp(a[1], b[1], v); ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        if (u >= 0.42 && u < 0.62) { const su = q((u - 0.42) / 0.2, 8); near(out, cam, M, 0, 0, `spark${su}`, 200, 200, 0.8, 0.8, (p) => spark(p, su), true, 0.25); }
      }
      near(out, cam, [x, y, 0.35], 0, 0, `ray${uq}`, 500, 160, 1.0, 0.32, (p) => rayCard(p, uq), false, 0.1, ang);
    }
  }
  if (f >= S.FIELD0 && id === 1) { const k = q(smooth((f - S.FIELD0) / 18), 24), tq = q(t % 10, 15); fixedCard(out, `field${k}|${tq}`, 1200, 1200, [S.P[0], S.P[1], 0.02], 9, 9, (p) => fieldCard(p, k, tq), 0, true); }
  // ---- the cut-open planet ----
  if (cut) { const b = f >= S.BALLIN ? 1 : 0, m = q(smooth((f - F.iron + 2) / 22), 20), tq = q(t % 8, 15); fixedCard(out, `core${b}|${m}|${m > 0 ? tq : 0}`, 900, 900, [S.P[0], S.P[1], 0.03], 3.07, 3.07, (p) => crossSection(p, b, m, tq)); }
  // ---- the keeper's arms ----
  if (id === 1 && f < S.RELEASE + 14) { const up = smooth((f - S.RELEASE) / 14); byHair(out, cam, [0, POLE[1] + S.dropAt(f), 0], 5.2 * up * up); }
  if (line === 2 || (line === 3 && f < SEG[3] + 8)) {
    const k = smooth((f - SEG[2] + 8) / 12) * (1 - smooth((f - S.SPRAY[1]) / 14)), tip: V3 = [0.95 + 3.4 * (1 - k), T + 1.75 + 2.6 * (1 - k) + 0.04 * Math.sin(t * 40) * (f > S.SPRAY[0] ? 1 : 0), 0.5];
    putArm(out, cam, "air", tip, -38 + 5 * Math.sin(t * 5));
    if (f >= S.SPRAY[0] && f < S.SPRAY[1]) for (let i = 0; i < 9; i++) { const u = (t * 1.9 + i / 9) % 1, uq = q(u, 15), a = -2.35 + 0.5 * Math.sin(i * 2.4 + t), r = 0.1 + 1.7 * u; near(out, cam, [tip[0], tip[1], i % 3 ? -0.45 : 0.3], r * Math.cos(a), r * Math.sin(a), `air${uq}|${i % 3}`, 300, 300, 0.35 + 1.1 * u, 0.35 + 1.1 * u, (p) => puffCard(p, uq, "214,240,255", i % 3), true, 0.1); }
  }
  if (line === 4) { // the flicking finger at the rock's right side
    const k = smooth((f - SEG[4] + 4) / 10), hit = clamp01((f - S.FLICK) / 4), back = smooth((f - S.FLICK - 6) / 14), a = lerp(0.35, -0.55, hit);
    if (back < 1) putArm(out, cam, "point", [1.62 * Math.cos(a) + 2.6 * (1 - k) + 3.2 * back, S.P[1] + 1.62 * Math.sin(a) + 1.4 * (1 - k), 0.45], -62 + 26 * hit);
  }
  if (line === 5 && f >= F.pour - 14) {
    const k = smooth((f - F.pour + 14) / 12) * (1 - smooth((f - S.POUR[1]) / 14)), tl = smooth((f - F.pour + 4) / 8) * (1 - smooth((f - S.POUR[1] + 4) / 8)), tip: V3 = [0.98 + 2.8 * (1 - k), 6.3 + 3.2 * (1 - k), 0.85];
    putArm(out, cam, "jug", tip, 0, ARM_H, tl);
    if (tl > 0.85 && f < S.POUR[1] - 2) {
      const y1 = 3.62, tq = q(t % 2, 20), h = tip[1] - y1 + 0.1;
      out.fx.push({ key: `stream${tq}`, cw: 200, ch: 800, draw: (p) => { p.ol = 12; const L: [number, number][] = [], Rr: [number, number][] = []; for (let i = 0; i <= 20; i++) { const y = 10 + i * 39, w = 46 + 16 * (i / 20) + 7 * Math.sin(i * 1.1 - tq * 22); L.push([100 - w, y]); Rr.push([100 + w, y]); } p.poly([...L, ...Rr.reverse()], "#3aa8f0", 13); for (const s of [-18, 14]) p.stroke(L.map(([, y], i) => [100 + s + 6 * Math.sin(i - tq * 22), y] as [number, number]).slice(1, -1), 8, "rgba(255,255,255,0.75)"); }, x: tip[0], y: y1 + h / 2, z: tip[2], w: 0.46, h, face: true });
      for (let i = 0; i < 5; i++) { const u = (t * 2.4 + i / 5) % 1, uq = q(u, 12); near(out, cam, [tip[0], y1 + 0.1, tip[2]], (i - 2) * 0.22 * (0.4 + u), 0.3 * Math.sin(3.14 * u), `splash${uq}|${i % 2}`, 300, 300, 0.5 + 0.4 * u, 0.5 + 0.4 * u, (p) => puffCard(p, uq, "200,236,255", i % 2), true, 0.16); }
    }
  }
  if (line === 8 && f >= F.sprinkle - 12) {
    const k = smooth((f - F.sprinkle + 12) / 12) * (1 - smooth((f - S.SEED[1]) / 12)), shake = f >= S.SEED[0] && f < S.SEED[1] ? Math.sin(t * 46) : 0;
    if (k > 0) putArm(out, cam, "seeds", [0.55 + 2.4 * (1 - k), T + 2.1 + 0.1 * shake + 3.4 * (1 - k), 0.4], -14 + 5 * shake);
  }
  if (cut) {
    const inK = smooth((f - S.CUT0) / (S.BALLIN - S.CUT0)), outK = smooth((f - S.BALLIN) / 14), H = 5.4;
    if (outK < 1) putArm(out, cam, f < S.BALLIN ? "iron" : "dome", f < S.BALLIN ? [lerp(2.6, 0, inK), S.P[1] + lerp(2.4, 0, inK) - 0.08, 0.35] : [0.1 + 3 * outK, S.P[1] + 0.45 + 2.6 * outK, 0.35], -42, H);
  }
  if ((id === 2 || id === 3) && f >= S.HANG0 - 2 && line === 10) {
    const st = S.planetAt(id, f).moon, up = smooth((f - S.CLICK - 10) / 14), tug = f >= S.CLICK - 5 && f < S.CLICK + 4 ? -0.12 * Math.sin((Math.PI * (f - S.CLICK + 5)) / 9) : 0;
    if (up < 1) putArm(out, cam, "pinch", [S.MOON[0] - 0.02, S.MOON[1] + 4.2 * (1 - st) + 1.25 + tug + 4 * up, 0.1], -10);
    if (f >= S.CLICK && f < S.CLICK + 16) { const tq = q(t % 1, 15); near(out, cam, S.MOON, 0.36, 0.3, `spk${tq}`, 300, 300, 0.5, 0.5, (p) => fxSparkle(p, tq), false, 0.5); }
  }
  // ---- the second human ----
  if (who2) {
    const g = onGround(Math.asin(S.PAIR[1] / S.R), Math.PI / 2), dn = smooth((f - S.SECOND0) / (S.SECOND1 - S.SECOND0)), y = g[1] - 0.012 + 2.4 * (1 - dn), ta = f >= S.ARGUE0 + 5 && f < F.know - 4, hap = f >= F.know - 4 && line === 12;
    const w: FrontOpts = dn < 1 ? { mode: "march", phase: (t * 1.7) % 1, amp: 0.5, expr: "nervous" } : line >= 13 ? { expr: "grin", gesture: held("wave", 1) }
      : ta ? { expr: "stern", look: -0.9, talk: talkShape(ARG_W, t), gesture: gest(f, F.five + 14, F.arguing - 4, "hips") ?? gest(f, F.arguing + 4, F.know - 10, "wag", -1), tilt: -2 }
      : hap ? { expr: "grin", look: 0, gesture: gest(f, F.know + 8, 9999, "hips"), headTilt: -4 } : { expr: "neutral", look: -0.9 };
    out.places.push(person(cam, WOM_W, [g[0], y, g[2]], { mode: "stand", ...w }, { still: dn < 1 }));
    if (dn >= 1) shadowAt(out, [g[0], g[1], g[2]]);
    const up = smooth((f - S.SECOND1 - 3) / 12); if (line === 12 && up < 1) putArm(out, cam, "pinch", [g[0] + 0.01, y + S.CROWN + 0.2 + 4.6 * up * up, g[2] + 0.06], -9, 5.0);
    if (f >= F.arguing - 8 && f < F.know - 6) for (const [x, s, c] of [[-0.47, 1, "#c8323a"], [0.5, 2, "#2f6fd0"]] as [number, number, string][]) { const n = (Math.floor(t * 7) + s) % 4; near(out, cam, [x, T + 1.57, 0], 0.02 * Math.sin(t * 30 + s), 0, `arg${n}${s}`, 320, 260, 0.58, 0.47, (p) => grumble(p, n + s, c), false, 0.1); }
    if (f >= F.five + 6 && f < F.arguing - 10) { const tq = q(t % 1, 15); by(out, cam, at, -0.2, 1.08, `ang${tq}`, 260, 260, 0.2, 0.2, (p) => fxAnger(p, tq)); }
  }
  // ---- the name plate on the stand (blank until it's finished) ----
  const named = line >= 13 && f >= S.SLAP;
  if (SPACE) { if (named) { const k = pop((f - S.SLAP) / 8); fixedCard(out, "tagE", 600, 420, [0, 0.8, 1.6], 1.6 * k, 1.12 * k, (p) => hangTag(p, "EARTH"), 0.05 * Math.sin(t * 3)); } }
  else fixedCard(out, named ? "plateE" : "plate0", 600, 180, [0, 0.31, 1.36], named ? 1.7 * (0.8 + 0.2 * pop((f - S.SLAP) / 8)) : 1.5, named ? 0.51 * (0.8 + 0.2 * pop((f - S.SLAP) / 8)) : 0.45, (p) => plate(p, named ? "EARTH" : ""));
  if (line >= 13) { const k = smooth((f - SEG[13] + 2) / (S.SLAP - SEG[13] + 2)), b = smooth((f - S.SLAP - 3) / 10); if (b < 1) putArm(out, cam, "dome", [(SPACE ? 1.15 : 0.5) + 3.4 * (1 - k) + 3.6 * b, (SPACE ? 0.5 : 0.28) + 1.2 * (1 - k) + 1.2 * b, 1.6], -72, 5.4); }
  if (show) { out.places.push(person(cam, MAN_W, at, { mode: "stand", ...fo }, lk)); if (S.dropAt(f) < 0.05 || line > 0) shadowAt(out, at); }
};

// ---------------- L17b: another rock, the next human (runs into frame 0) ----------------
const stageNext = (out: Stage, cam: CamInfo, f: number) => {
  const s = S.planetAt(5, f), land = S.ROCK0 + 26, off = smooth((f - land - 2) / 12), y = POLE[1] + S.dropEnd(f);
  if (!SPACE) fixedCard(out, "plate0", 600, 180, [0, 0.31, 1.36], 1.5, 0.45, (p) => plate(p, ""));
  if (off < 1) putArm(out, cam, "rock", [0.05 + 4.4 * off, T + s.lift + 0.02 + 2.4 * off, 0.12], -6 - 30 * off, 7.2);
  if (f < land + 2) return;
  out.places.push(person(cam, MAN_W, [0, y, 0], { mode: "march", phase: (((TNOW * 1.7) % 1) + 1) % 1, amp: 0.55, expr: "shock" }, { puff: 0.35, still: true }));
  byHair(out, cam, [0, y, 0]);
};

// ---------------- SHELF: the collection ----------------
const stageShelf = (out: Stage, cam: CamInfo, f: number) => {
  const t = TNOW, sc = HS * S.SS, gm = onGround(Math.asin(-S.PAIR[0] / S.R), -Math.PI / 2), gw = onGround(Math.asin(S.PAIR[1] / S.R), Math.PI / 2);
  const pm = S.sh([gm[0], gm[1] - 0.012, gm[2]]), pw = S.sh([gw[0], gw[1] - 0.012, gw[2]]), ask = f >= SEG[16] - 4;
  const wv = f >= F.only - 6 && f < S.DOME0 + 10;
  const mo: FrontOpts = ask ? { expr: f < F.there ? "nervous" : "neutral", look: 0.3 * Math.sin(t * 3), gesture: { name: "wag", k: 1 - smooth((f - F.stay) / 10), side: -1, t: 0 }, headTilt: -4 }
    : wv ? { expr: "grin", gesture: held("wave", -1) } : f < S.DOME1 + 14 ? { expr: "shock", look: 0, gesture: held("chest", -1) } : f >= S.FINGER0 && f < S.FINGER1 + 20 ? { expr: "nervous", look: 0.9, gesture: held("cross") } : { expr: "smile", gesture: held("hips"), look: 0 };
  const wo: FrontOpts = ask ? { expr: f < F.there ? "relief_open" : "neutral", look: 0, gesture: gest(f, F.ask, F.stay, "up"), headTilt: 4 }
    : wv ? { expr: "grin", gesture: held("wave", 1) } : f < S.DOME1 + 14 ? { expr: "shock", look: 0, gesture: held("chest", 1) } : f >= S.FINGER0 && f < S.FINGER1 + 20 ? { expr: "nervous", look: 0.9, gesture: held("cross") } : { expr: "smile", gesture: held("cross"), look: 0 };
  out.places.push(person(cam, MAN_W, pm, { mode: "stand", ...mo }, {}, sc, { noShadow: true }), person(cam, WOM_W, pw, { mode: "stand", ...wo }, {}, sc, { noShadow: true }));
  if (ask && f < F.stay + 8) near(out, cam, pm, -0.085, 0.42 - 0.42 * smooth((f - F.stay + 6) / 12) + 0.006 * Math.sin(t * 5), "hello", 520, 560, 0.235, 0.253, helloBoard, false, 0.012, 0.05 * Math.sin(t * 4));
  fixedCard(out, "plateE", 600, 180, S.sh([0, 0.31, 1.36]), 1.7 * S.SS, 0.51 * S.SS, (p) => plate(p, "EARTH"));
  // a purple finger wave back from the front of the shelf
  if (f >= F.waves - 2 && f < SEG[15] - 2) { const k = smooth((f - F.waves + 2) / 8); putArm(out, cam, "wave", [S.SX + 0.25, S.ST - 0.02 - 0.5 * (1 - k), 0.5], 172 + 11 * Math.sin(t * 13), 0.8); }
  // the dome comes down under the keeper's hand
  const dy = S.domeY(f); if (f >= S.DOME0 - 4 && f < S.DOME1 + 18) { const up = smooth((f - S.DOME1 - 4) / 14); putArm(out, cam, "dome", [S.SX, S.BOARD + S.DOME.top + dy + 0.12 + 3.6 * up, 0.12], -5, 3.4); }
  // the keeper behind the rack: rises proud, then shh
  if (f >= S.PEEK0 && !(f > S.DUCK1 && f < S.UP0)) {
    const k = smooth((f - S.PEEK0) / 18) * (1 - smooth((f - S.DUCK0) / (S.DUCK1 - S.DUCK0))) + smooth((f - S.UP0) / 12), shh = f >= F.stay - 4, e: KExpr = shh ? "shh" : f < F.rule ? "love" : "smile", lk = q(shh ? (f < F.quiet + 4 ? 0 : 0.95 * Math.sin((f - F.quiet) * 0.5)) : 0.2 * Math.sin(t * 2), 8), b = q(Math.sin(t * 3), 8), bl = !shh && (f % 70) < 4 ? 1 : 0;
    fixedCard(out, `keep|${e}|${lk}|${bl}|${b}`, 1400, 3500, [S.KEEP.at[0] - 5.8 * (1 - k), S.KEEP.at[1] + (f > S.DUCK1 ? S.SHH_UP : 0) + 0.03 * Math.sin(t * 3), S.KEEP.at[2]], S.KEEP.w, S.KEEP.h, (p) => keeper(p, e, lk, bl, b), -0.16 * (1 - k));
  }
  // the rule, and the finger that nearly taps
  const sg = pop((f - F.rule + 2) / 10); if (sg > 0.02) fixedCard(out, "rule", 700, 460, S.SIGN, 1.16 * sg, 0.762 * sg, ruleSign, 0.03 * Math.sin(t * 3));
  if (f >= S.FINGER0 - 8 && f < SEG[16]) {
    const a = smooth((f - S.FINGER0 + 8) / (S.FINGER1 - S.FINGER0 + 4)), b = smooth((f - S.FINGER1 - 12) / 12), nope = f > S.FINGER1 && f < S.FINGER1 + 14 ? Math.sin((f - S.FINGER1) * 1.1) : 0;
    putArm(out, cam, "point", [S.SX + S.DOME.r + 0.1 + 1.9 * (1 - a) + 2.2 * b, 3.4 + 0.05 * nope, 0.82], -82 + 7 * nope, 2.8);
  }
};
