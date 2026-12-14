// The cast of "Why He Runs the AC in Winter" as lit flat cards drawn with the shared rig (RETENTION.md 4d): the hero
// (driver, red puffer) and his friend (passenger, mustard hoodie, blue cap), both seated in the car (rise mode, pose 0),
// and once the mascot KC (under an umbrella across the drive). Every card gets a layered idle (breathing, weight shift,
// lagging head, blinks; never a whole-card sway); quoted lines move the friend's mouth (talkShape from the words) with
// a gesture eased onto the stressed word. Props and effects are unlit cards: the A/C panel, the dash clock, the sticky
// note, the pressing and twisting hands, the inside-of-the-glass macro, the A/C cutaway, the sweating glass, breath
// puffs, heat shimmer, drips, ripples and the puddle, the umbrella, the one word burst (DRIP!).
import * as THREE from "three";
import { Pen, bodyFront, fxShadow, fxContact, Outfit, Expr, FrontOpts, Gesture } from "./toon";
import { fxSweat, fxShock, fxSparkle, fxAnger, fxWord } from "./ftoon";
import { HERO, FRIEND, acPanel, dashClock, stickyNote, reachArm, glassMacro, acDiagram, sweatGlass, umbrella, fxBreath, drop, ripple, puddle, heatWaves } from "./stoon";
import { talkShape, gestureK, idle, Word } from "../../shared/actor/acting";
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
let COVER = false;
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
type Who = { seed: number; o: Outfit; okey: string; hy: number };
const HERO_W: Who = { seed: 17, o: HERO, okey: "hero", hy: S.HY };
const FRI_W: Who = { seed: 31, o: FRIEND, okey: "friend", hy: S.HY_F };

/** a front card with the layered idle (RETENTION.md 4d: breathing, weight shift, lagging head, blinks; no card sway) */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.0 * (extra.scale ?? 1), z));
  const [w, h, k] = tier(d / (extra.scale ?? 1));
  const id = idle(TNOW, who.seed);
  const f2: FrontOpts = { ...fo, breath: id.breath, tilt: (fo.tilt ?? 0) + id.tilt, headTilt: (fo.headTilt ?? 0) + id.headTilt,
    blink: Math.max(id.blink, Number(fo.blink) || 0), light: light2D(cam), seed: who.seed };
  return { key: `F|${who.okey}|${fkey(f2)}`, x, y, z, draw: (p: Pen) => bodyFront(p, who.o, f2), size: [w, h, k], ...extra };
};
/** seated in the car (rise mode, pose 0); no ground shadow (the seat and the car body are under them) */
const seated = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Partial<Place> = {}) =>
  out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "rise", pose: 0, ...fo }, { noShadow: true, ...extra }));
const stand = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Partial<Place> = {}) => {
  out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "stand", ...fo }, extra));
  if (!extra.noShadow) blob(out, p[0], p[1], p[2], extra.scale ?? 1);
};
const talkOf = (line: Word[]) => talkShape(line, TNOW);
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => {
  const k = gestureK(f, f0 - 6, f1);
  return k ? { name, k, side, t: TNOW } : undefined;
};
const held = (k: number, side: -1 | 1 = 1, name: Gesture = "palm") => ({ name, k, side, t: TNOW });

// ---------------- effects ----------------
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false, toward = 0.12) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * toward;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * toward;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * toward;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "shock" | "sparkle" | "anger";
const emo = (out: Stage, cam: CamInfo, hc: V3, kind: FxKind, t: number, s = 1) => {
  const tq = q(t % 1, 15);
  switch (kind) {
    case "sweat": { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.25 * s, 0.1 * s, `sweat${u}`, 200, 300, 0.11 * s, 0.16 * s, (p) => fxSweat(p, u)); break; }
    case "shock": near(out, cam, hc, 0, 0.02 * s, `shock${tq}`, 500, 500, 0.85 * s, 0.85 * s, (p) => fxShock(p, tq)); break;
    case "sparkle": near(out, cam, hc, 0.27 * s, 0.15 * s, `spark${tq}`, 300, 300, 0.24 * s, 0.24 * s, (p) => fxSparkle(p, tq)); break;
    case "anger": near(out, cam, hc, -0.2 * s, 0.22 * s, `anger${tq}`, 260, 260, 0.16 * s, 0.16 * s, (p) => fxAnger(p, tq)); break;
  }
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

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const cover = id === S.COVER_ID, f = cover ? S.COVER_STAGE : f0, t = f / FPS, place = S.placeOf(id);
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam; COVER = cover;
  if (place === "DUCT") stageDuct(out, cam, id, f, t);
  else if (place === "SUM") stageSummer(out, f, t);
  else stageCar(out, cam, cover ? 1 : id, f, t);
  return out;
};

// ---------------- CAR ----------------
const H = S.HERO_P, Fr = S.FRI_P;
/** who presses the A/C button when, and with which hand */
const PRESSES: { f: number; who: "hero" | "friend" }[] = [
  { f: S.PRESS1, who: "hero" }, { f: S.KILL, who: "friend" }, { f: S.TAP7, who: "hero" }, { f: S.OFF16, who: "hero" }, { f: S.PRESS17, who: "friend" },
];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const stageCar = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const line = S.lineAt(f);
  // ---- the dash props: the A/C panel, the clock, the sticky note ----
  const on = S.acOn(f), glow = PRESSES.reduce((g, p) => (f >= p.f && f < p.f + 4 ? (f - p.f) / 4 : g), on ? 1 : 0);
  const acK = on ? Math.max(0.25, glow) : Math.min(1, glow);
  const press = PRESSES.reduce((m, p) => Math.max(m, f >= p.f - 3 && f < p.f + 10 ? Math.exp(-Math.abs(f - p.f) / 3) : 0), 0);
  const temp = S.tempDial(f), fan = f >= S.CRANK0 && f < S.TAP7 ? 1 : 0.6;
  fixedCard(out, `panel|${q(acK, 10)}|${q(press, 8)}|${q(temp, 30)}|${fan}`, 680, 380, S.PANEL, S.PANEL_W, S.PANEL_H, (p) => acPanel(p, q(acK, 10), q(press, 8), q(temp, 30), fan), Math.PI);
  const time = S.clockAt(f), blink = Math.floor(t * 2) % 2;
  fixedCard(out, `clock|${time}|${blink}`, 420, 180, S.CLOCK, 0.16, 0.069, (p) => dashClock(p, time, blink), Math.PI);
  fixedCard(out, "sticky", 260, 260, S.NOTE, 0.075, 0.075, stickyNote, Math.PI, 0.1);
  // the arms reaching in to the panel (only seen in the inserts; the panel faces the seats): a whole forearm card whose
  // sleeve runs off the bottom of the frame, slid in along its own axis so the fingertip lands on the button / knob
  const reach = (key: string, tip: V3, rot: number, k: number, draw: (p: Pen) => void, h = 0.55, tipY = 0.024) => {
    if (!CAM) return;
    const c = CAM, ax = Math.sin(-rot), ay = Math.cos(-rot);          // the card's "up" on screen
    const d = (0.5 - tipY) * h + (1 - k) * 0.22;                       // tip offset from the centre, plus the approach
    const x = tip[0] - (c.right.x * ax + c.up.x * ay) * d, y = tip[1] - (c.right.y * ax + c.up.y * ay) * d, z = tip[2] - (c.right.z * ax + c.up.z * ay) * d;
    out.fx.push({ key, cw: 360, ch: 1000, draw, x, y, z, w: h * 0.36, h, rot });
  };
  const btn: V3 = [S.PANEL[0], S.PANEL[1] - 0.004, S.PANEL[2] - 0.03];
  for (const p of PRESSES) {
    const u = (f - p.f) / 10;
    if (u < -1.2 || u > 1) continue;
    const k = u < 0 ? smooth(1 + u) : 1 - smooth(u), hero = p.who === "hero";
    // the hero's arm comes from the lower left of the insert (his side), the friend's from the lower right
    const sd = hero ? 1 : -1, rot = sd * -0.5 * (CAM && CAM.right.x < 0 ? 1 : -1);
    reach(`arm|${p.who}|point`, btn, rot, k * (p.who === "friend" && p.f === S.KILL ? 1.15 : 1), (pp) => (hero
      ? reachArm(pp, "point", HERO.jacket, "#b8322a", HERO.skin!, "#b0784c", "#f6f2ea", true)
      : reachArm(pp, "point", FRIEND.jacket, "#d0962a", FRIEND.skin!, "#dcb494", "#2f6fd0", false)));
  }
  // the friend's hand on the temperature dial, cranking it to the red (L4)
  if (f >= S.CRANK0 - 10 && f < S.CRANK1 + 12) {
    const k = f < S.CRANK0 ? smooth((f - S.CRANK0 + 10) / 10) : f < S.CRANK1 ? 1 : 1 - smooth((f - S.CRANK1) / 12);
    const knob: V3 = [S.PANEL[0] - S.TEMP_DX, S.PANEL[1] + 0.03, S.PANEL[2] - 0.035];
    const tw = (S.tempDial(f) - 0.55) * 1.4, base = 0.45 * (CAM && CAM.right.x < 0 ? 1 : -1);
    reach("arm|friend|grip", knob, base - tw, k, (pp) => reachArm(pp, "grip", FRIEND.jacket, "#d0962a", FRIEND.skin!, "#dcb494", "#2f6fd0", false), 0.5, 0.11);
  }
  // heat shimmer out of the defrost vent while the heater blasts (L4-L5), seen through the glass
  if (f >= S.CRANK1 - 4 && f < S.TAP7) { const u = q((t * 1.1) % 1, 15); card(out, `heatV${u}`, 300, 420, [S.VENT[0] - 0.2, S.DASH.top + 0.2, S.VENT[2] - 0.08], 0.5, 0.42, (pp) => heatWaves(pp, u, 0.75), 0, true); }
  // ---- the drips under the car and the puddle ----
  stageDrips(out, cam, id, f, t);
  // ---- KC across the drive (block 2) ----
  if (id === 2 && f >= S.KC0 && f < S.KC1) {
    const u = (f - S.KC0) / (S.KC1 - S.KC0);
    kc(out, cam, S.KC_AT, { pose: "wave", expr: u < 0.55 ? "grin" : "wink" }, 0.95);
    card(out, "umbrella", 500, 340, [S.KC_AT[0], S.KC_AT[1] + 1.95, S.KC_AT[2]], 1.15, 0.78, umbrella, 0.06 * Math.sin(t * 3));
  }
  // ---- L12 the inside of the glass (block 2 macro) ----
  if (id === 2 && f >= S.SEG[11] - 8) {
    const puff = smooth((f - S.SEG[11] + 8) / (F.hits + 4 - S.SEG[11] + 8)), hit = smooth((f - F.hits) / 16), bead = smooth((f - F.turns12) / 30);
    fixedCard(out, `glassM|${q(t % 6, 10)}|${q(puff, 20)}|${q(hit, 20)}|${q(bead, 20)}`, 600, 600, S.GLASSM, 0.4, 0.4, (p) => glassMacro(p, q(t % 6, 10), q(puff, 20), q(hit, 20), q(bead, 20)), Math.PI);
  }
  // ---- L14 the defrost vent: warm, dry air up the glass (block 4) ----
  if (id === 4) { const u = q((t * 1.0) % 1, 15); card(out, `heatW${u}`, 300, 420, [0.28, S.DASH.top + 0.17, S.VENT[2] - 0.03], 0.5, 0.36, (pp) => heatWaves(pp, u, 0.85), 0, true); }
  // ---- breath puffs (the cold morning; the big exhale in L11) ----
  breath(out, cam, id, f, t);
  // ---- the two of them ----
  stageHero(out, cam, id, f, t, line);
  stageFriend(out, cam, id, f, t, line);
};

/** frosty breath: every ~1.3 s on the rainy morning; one big exhale from both in L11 */
const breath = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const heads: [V3, number][] = [[S.HEAD_H, 0], [S.HEAD_F, 0.45]];
  for (const [hd, ph] of heads) {
    let u = -1, big = 1;
    if (id === 1) u = ((t + ph) % 1.3) / 1.3;
    else if (id === 2 && f >= S.PUFF0 && f < S.PUFF_HIT + 16) { u = (f - S.PUFF0) / (S.PUFF_HIT + 16 - S.PUFF0); big = 1.7; }
    if (u < 0 || u >= 1) continue;
    const at: V3 = [hd[0] * (1 - 0.25 * u * (big - 1)), hd[1] - 0.06 + 0.05 * u, hd[2] + 0.12 + (0.22 + 0.25 * (big - 1)) * u];
    card(out, `breath${q(u, 20)}`, 300, 300, at, 0.26 * big * (0.6 + 0.6 * u), 0.26 * big * (0.6 + 0.6 * u), (p) => fxBreath(p, q(u, 20)), 0, true);
  }
};

/** the A/C drain: a drop every DRIP_T frames while the A/C runs, a ripple where it lands, the puddle growing */
const stageDrips = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const D = S.DRAIN, k = id === 7 ? 0.75 : id === 2 ? 0.4 : 0.2;
  out.fx.push({ key: `puddle${q(k, 10)}`, cw: 400, ch: 400, draw: (p) => puddle(p, q(k, 10)), x: D[0], y: 0.016, z: D[2] - 0.02, w: 0.5 + 0.35 * k, h: 0.42 + 0.3 * k, flat: true });
  if (id !== 2 && id !== 7) return;
  const ph = (f - S.DRIP_HIT + 600) % S.DRIP_T, fall = 7;
  if (ph < fall) {
    const u = ph / fall, y = D[1] - 0.03 - (D[1] - 0.06) * u * u;
    card(out, "drop", 120, 160, [D[0], y, D[2]], 0.028, 0.037, drop);
  } else {
    const u = (ph - fall) / (S.DRIP_T - fall);
    out.fx.push({ key: `ripple${q(u, 12)}`, cw: 400, ch: 400, draw: (p) => ripple(p, q(u, 12)), x: D[0], y: 0.02, z: D[2], w: 0.3, h: 0.3, flat: true });
  }
  // the one word burst: DRIP! as the first drop he sees lands
  if (id === 2) word(out, cam, [D[0], 0.16, D[2]], 0.14, 0.06, f, S.DRIP_HIT, "DRIP!", 0.22, 22);
  void t;
};

const hcOf = (p: V3, hy: number): V3 => [p[0], p[1] + hy, p[2]];

const stageHero = (out: Stage, cam: CamInfo, id: number, f: number, t: number, line: number) => {
  const toF = sideOf(H, Fr), toP = sideOf(H, S.PANEL), hc = hcOf(H, S.HY);
  const cross = { name: "cross" as Gesture, k: 1, t };
  let fo: FrontOpts;
  if (COVER) fo = { expr: "grin", gesture: { name: "cross", k: 1, t }, headTilt: 5, look: 0 };
  else if (id === 1) {
    if (f < S.PRESS1 + 6) fo = { expr: "sly", gesture: { name: "point", k: 0.6 + 0.4 * smooth(f / S.PRESS1), side: toP, t }, look: 0.5 * toP };
    else if (line <= 1) fo = { expr: f < S.SEG[1] ? "smile_closed" : "neutral", gesture: { name: "cross", k: gestureK(f, S.PRESS1 + 6, 9999), t }, look: line === 1 ? 0.3 * toF : 0 };
    else if (line === 2) fo = { expr: f < F.ice ? "neutral" : "sly", gesture: cross, look: 0.6 * toF };
    else if (line === 3) fo = f < F.full - 4 ? { expr: "neutral", gesture: cross, look: 0.4 * toF } : { expr: "pained", gesture: gest(f, F.full, S.SEG[4] + 40, "facepalm") ?? cross, headTilt: -4 };
    else if (line === 4) fo = { expr: f < F.thicker ? "stern" : "pained", gesture: cross, look: 0, headTilt: 3 };
    else if (line === 5) fo = { expr: "neutral", gesture: cross, look: 0.5 * toF };
    else fo = { expr: "sly", gesture: gest(f, S.TAP7 - 4, S.TAP7 + 10, "point", toP) ?? cross, look: 0.5 * toP };
  } else if (id === 2) {
    if (line <= 6) { fo = { expr: f < F.seconds - 6 ? "smile" : "grin", gesture: cross, look: 0 }; if (f >= F.seconds - 6 && f < F.seconds + 26) emo(out, cam, hc, "sparkle", t, 0.85); }
    else if (line === 7) fo = { expr: "sly", gesture: cross, look: 0.6 * toF, headTilt: f >= F.magic ? 4 : 0 };
    else if (line <= 9) fo = { expr: f < F.leaking ? "smile_closed" : "sly", gesture: f >= F.leaking - 6 ? gest(f, F.leaking, F.winter10 + 20, "shrug") ?? cross : cross, look: 0.5 * toF };
    else if (f < S.PUFF_HIT + 12) fo = { expr: f >= S.PUFF0 ? "whistle" : "smile_closed", gesture: cross, look: 0 };
    else fo = { expr: "smile_closed", gesture: cross, look: 0.3 * toF };
  } else if (id === 4) {
    fo = { expr: f < F.nothing ? "smile" : "grin", gesture: { name: "hips", k: 1, t }, look: 0.4 * toF };
  } else {
    // L16 the hero taps it off, smug; L17 he grins as the friend turns it on himself
    if (f < S.OFF16 - 10) fo = { expr: "sly", gesture: cross, look: 0.5 * toF };
    else if (f < S.OFF16 + 12) fo = { expr: "sly", gesture: { name: "point", k: gestureK(f, S.OFF16 - 10, S.OFF16 + 6), side: toP, t }, look: 0.5 * toP };
    else fo = { expr: f >= S.PRESS17 ? "grin" : "sly", gesture: { name: "cross", k: gestureK(f, S.OFF16 + 8, 9999), t }, look: 0.6 * toF, headTilt: f >= S.PRESS17 ? 4 : 0 };
  }
  seated(out, cam, HERO_W, H, fo);
};

const stageFriend = (out: Stage, cam: CamInfo, id: number, f: number, t: number, line: number) => {
  const toH = sideOf(Fr, H), toP = sideOf(Fr, S.PANEL);
  let p: V3 = Fr, roll = 0, hc = hcOf(Fr, S.HY_F);
  let fo: FrontOpts;
  if (COVER) fo = { expr: "nervous", gesture: { name: "cross", k: 1, t }, tilt: 1.5, headTilt: -4, look: 0.6 * toH };
  else if (id === 1) {
    if (f < 40) fo = { expr: "stern", gesture: { name: "wave", k: 1, side: 1, t }, look: 0.2 };
    else if (line <= 0) fo = { expr: "nervous", gesture: { name: "cross", k: gestureK(f, 40, 9999), t }, tilt: 1.2 * Math.sin(t * 34), look: 0.5 * toH };
    else if (line === 1) fo = { expr: f < F.thinks ? "nervous" : "stern", gesture: { name: "cross", k: 1, t }, tilt: 1.2 * Math.sin(t * 34), look: 0.7 * toH, headTilt: f >= F.thinks ? -6 : 0 };
    else if (line === 2) {
      // "It's freezing! We need heat, not ice!"
      const g1 = gest(f, F.its, F.freezing + 14, "up"), g2 = gest(f, F.heat3, F.not3 + 2, "point", toH), g3 = gest(f, F.ice, F.ice + 22, "wag", toH);
      fo = { expr: "stern", talk: talkOf(S.FREEZE), gesture: g3 ?? g2 ?? g1, tilt: 1.5 * Math.sin(t * 30), look: 0.7 * toH };
      if (f >= F.need - 4 && f < F.ice + 16) emo(out, cam, hc, "anger", t, 0.85);
    } else if (line === 3) fo = f < F.full - 4 ? { expr: "stern", gesture: gest(f, S.KILL - 6, S.KILL + 10, "point", toP) ?? { name: "cross", k: 1, t }, look: 0.6 * toP }
      : { expr: "relief", gesture: { name: "chest", k: gestureK(f, F.full - 4, 9999), t }, look: 0, headTilt: 5 };
    else if (line === 4) fo = { expr: f < F.thicker ? "nervous" : "shock", gesture: { name: "chest", k: 1 - smooth((f - S.SEG[4]) / 12), t }, look: 0, headTilt: -3 };
    else if (line === 5) {
      const wiping = f >= S.WIPE2[0] - 4 && f < S.WIPE2[1] + 6;
      fo = wiping ? { expr: "pained", gesture: { name: "wave", k: 1, side: 1, t: t * 1.4 }, look: 0.3 } : { expr: "nervous", gesture: { name: "cross", k: 1, t }, look: 0.5 * toH };
      if (f >= F.getting - 4) emo(out, cam, hc, "sweat", t, 0.9);
    } else fo = { expr: "nervous", gesture: { name: "cross", k: 1, t }, look: 0.6 * toP };
  } else if (id === 2) {
    if (line <= 6) fo = { expr: f < S.CLEAR0 + 10 ? "nervous" : "shock", gesture: { name: "cross", k: 1, t }, look: 0.2 };
    else if (line === 7) {
      // "Oh sure, the magic snowflake." (sarcastic)
      const g1 = gest(f, F.oh, F.sure + 12, "shrug"), g2 = gest(f, F.magic, F.snowflake8 + 20, "palm", toH);
      fo = { expr: "sly", talk: talkOf(S.MAGIC), gesture: g2 ?? g1, look: 0.7 * toH, headTilt: -5 };
    } else if (line <= 9) {
      // L9-L10: the window rolls down, he leans out and looks down; "Your car is leaking! In winter!"
      const lk = S.leanK(2, f);
      const outward = -1 * (CAM ? CAM.right.x : 1);
      // only his head and shoulders come out of the window: the card leans 21 degrees from a base just inside the door,
      // so everything below the beltline stays behind the door panel
      p = [Fr[0] - 0.1 * lk, Fr[1], Fr[2]];
      roll = lk * 0.37 * (outward < 0 ? 1 : -1);
      hc = [p[0] - S.HY_F * Math.sin(0.37 * lk), p[1] + S.HY_F * Math.cos(0.37 * lk), p[2]];
      if (line === 8) {
        fo = { expr: f < F.water9 ? "nervous" : "shock", gesture: { name: "cross", k: 1 - lk, t }, look: 0.2, headTilt: 8 * lk };
        if (f >= F.water9 - 2 && f < F.water9 + 26) emo(out, cam, hc, "shock", t, 0.8);
      } else {
        const g1 = gest(f, F.your, F.leaking + 16, "point", toH), g2 = gest(f, F.winter10, F.winter10 + 20, "up");
        fo = { expr: f < F.leaking ? "shock" : "stern", talk: talkOf(S.LEAK), gesture: g2 ?? g1, look: 0.6 * toH, headTilt: 4 };
      }
    } else if (f < S.PUFF_HIT + 12) fo = { expr: f >= S.PUFF0 ? "whistle" : "neutral", gesture: { name: "cross", k: 1, t }, look: 0 };
    else fo = { expr: "dazed", gesture: { name: "cross", k: 1, t }, look: 0.2 };
  } else if (id === 4) {
    fo = { expr: f < F.nothing ? "dazed" : "relief", gesture: { name: "cross", k: 1, t }, look: 0.2, headTilt: 4 };
  } else {
    // L16 sheepish as the fog creeps back; L17 he reaches over and presses it himself
    if (f < S.OFF16 + 4) fo = { expr: "nervous", gesture: { name: "cross", k: 1, t }, look: 0.6 * toH };
    else if (f < F.reaches - 8) fo = { expr: "pained", gesture: { name: "cross", k: 1, t }, look: 0.4 * toP, headTilt: -4 };
    else if (f < S.PRESS17 + 10) fo = { expr: "smile_closed", gesture: { name: "point", k: gestureK(f, F.reaches - 8, S.PRESS17 + 4), side: toP, t }, look: 0.6 * toP, headTilt: -6 };
    else fo = { expr: "smile_closed", gesture: { name: "cross", k: gestureK(f, S.PRESS17 + 8, 9999), t }, look: 0.5 * toH, headTilt: -6 };
  }
  seated(out, cam, FRI_W, p, fo, roll ? { roll } : {});
};

// ---------------- DUCT: the A/C cutaway ----------------
const stageDuct = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const st = S.diagState(id, f);
  const tq = q(st.t, 30);
  fixedCard(out, `diag|${tq}|${q(st.coil, 20)}|${q(st.drip, 20)}|${q(st.heat, 20)}|${q(st.sweat, 20)}`, 700, 520, S.DIAG.c, S.DIAG.w, S.DIAG.h,
    (p) => acDiagram(p, { t: tq, coil: q(st.coil, 20), drip: q(st.drip, 20), heat: q(st.heat, 20), sweat: q(st.sweat, 20) }), 0);
  // the two of them, tiny, at the foot of the cutaway like visitors at an exhibit
  const sc = 0.42;
  stand(out, cam, HERO_W, S.HERO_D, { expr: st.drip > 0.4 ? "grin" : "smile_closed", gesture: { name: "point", k: gestureK(f, S.A(id) + 4, 9999), side: -1, t }, look: -0.5 }, { scale: sc });
  stand(out, cam, FRI_W, S.FRI_D, { expr: st.drip > 0.4 || st.sweat > 0.3 ? "shock" : "dazed", gesture: { name: "cross", k: 1, t }, look: 0.5, headTilt: 6 }, { scale: sc });
};

// ---------------- SUM: the sweating glass ----------------
const stageSummer = (out: Stage, f: number, t: number) => {
  const sw = smooth((f - S.A(5) + 6) / 30), tq = q(t % 4, 15);
  fixedCard(out, `sweatG|${tq}|${q(sw, 20)}`, 400, 600, S.LEMON, 0.34, 0.51, (p) => sweatGlass(p, tq, q(sw, 20)), 0.14);
};
void hh;
