// The cast of "The Stick That Caught a Thief" as lit flat cards drawn with the shared rig (RETENTION.md 4d): Birbal
// (green angarkha, saffron turban), the emperor (red robe, white turban with a plume), ten servants (the thief in the
// mustard kurta among them), two guards, and once the mascot KC. Every card gets a layered idle (breathing, weight shift,
// lagging head, blinks; never a whole-card sway); the three quoted lines move the speaker's mouth (talkShape from the
// words) with a gesture eased onto the stressed word; walks and runs are locked to the distance (gait): front view
// toward the lens, side view (bodySide with planted feet) along the rack; the emperor stands up through the rig's rise
// in-betweens. Sleepers are cards rolled onto their mats (the rig has no lying pose: a card roll, under a quilt).
// Effects are unlit cards: the SEARCHED stamps, the pocket, the shoe, the ring's poof, the growing ghost, the shavings,
// the flying turban, sweat, shock, anger, steam, question marks, Zzz, the highlight circle, word bursts.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxPuff, Outfit, Expr, FrontOpts, Gesture, Prop } from "./toon";
void ({} as Prop | undefined);
import { fxSweat, fxShock, fxSparkle, fxAnger, fxQuestion, fxWord, fxSteam } from "./ftoon";
import { BIRBAL, EMPEROR, EMPEROR_RED, SERVANTS, THIEF_BARE, GUARD, fxZzz, fxCircle, fxStamp, shoe, pocketOut, growGhost, shavings, turbanFly, fxChips } from "./stoon";
import { talkShape, gestureK, gait, idle, Word } from "../../shared/actor/acting";
import { drawMascot, MascotOpts } from "../../shared/mascot";
import * as S from "./story";
import { FPS, V3, F, clamp01 } from "./story";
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
type Who = { seed: number; o: Outfit; okey: string; hy: number; hs: number; sc: number };
const BIR_W: Who = { seed: 13, o: BIRBAL, okey: "bir", hy: S.HC.bir, hs: 1.05, sc: S.SC.bir };
const EMP_W: Who = { seed: 29, o: EMPEROR, okey: "emp", hy: S.HC.emp, hs: S.HCS_EMP, sc: S.SC.emp };
const EMP_RED_W: Who = { ...EMP_W, o: EMPEROR_RED, okey: "empRed" };
const SERV_W: Who[] = SERVANTS.map((o, i) => ({ seed: 41 + 7 * i, o, okey: "serv" + i, hy: i === S.THIEF_I ? S.HC.thief : S.HC.serv, hs: S.HC_THIEF_SIT, sc: i === S.THIEF_I ? S.SC.thief : S.SC.serv }));
const THIEF_W = SERV_W[S.THIEF_I];
const THIEF_BARE_W: Who = { ...THIEF_W, o: THIEF_BARE, okey: "thiefBare" };
const G1_W: Who = { seed: 97, o: GUARD, okey: "g1", hy: S.HC.guard, hs: 1.1, sc: S.SC.guard };
const G2_W: Who = { seed: 103, o: { ...GUARD, moustache: "#3a2418", skin: "#d9a077" }, okey: "g2", hy: S.HC.guard, hs: 1.1, sc: S.SC.guard * 0.98 };

/** a front card with the layered idle (RETENTION.md 4d: breathing, weight shift, lagging head, blinks; no card sway) */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}): Place => {
  const scale = extra.scale ?? who.sc;
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.0 * scale, z));
  const [w, h, k] = tier(d / scale);
  const id = idle(TNOW, who.seed);
  const f2: FrontOpts = { ...fo, breath: id.breath, tilt: (fo.tilt ?? 0) + id.tilt, headTilt: (fo.headTilt ?? 0) + id.headTilt,
    blink: Math.max(id.blink, Number(fo.blink) || 0), light: light2D(cam), seed: who.seed };
  return { key: `F|${who.okey}|${fkey(f2)}`, x, y, z, draw: (p: Pen) => bodyFront(p, who.o, f2), size: [w, h, k], ...extra, scale };
};
const stand = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Partial<Place> = {}) => {
  out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "stand", ...fo }, extra));
  if (!extra.noShadow) blob(out, p[0], p[1], p[2], extra.scale ?? who.sc);
};
/** seated on a chair / sofa with the feet on the floor (the rig's rise pose 0) */
const seated = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, pose = 0) => stand(out, cam, who, p, { mode: "rise", pose, ...fo });
/** walk along a path with planted feet (gait); front view (march) when the path runs toward / away from the lens */
const mover = (out: Stage, cam: CamInfo, who: Who, posAt: (f: number) => V3, f: number, f0: number, f1: number, fo: FrontOpts, stride = 0.6) => {
  const g = gait(posAt, f, f0, f1, { stride, scale: who.sc }), p = posAt(f);
  stand(out, cam, who, p, { mode: g.moving ? "march" : "stand", phase: g.phase, amp: g.amp, ...fo });
  return p;
};
const talkOf = (line: Word[]) => talkShape(line, TNOW);
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => {
  const k = gestureK(f, f0 - 6, f1);
  return k ? { name, k, side, t: TNOW } : undefined;
};
const held = (k: number, side: -1 | 1 = 1, name: Gesture = "palm") => ({ name, k, side, t: TNOW });
/** walk along a path seen from the side (bodySide with planted feet from gait); mirrored when moving screen-left */
const sideMover = (out: Stage, cam: CamInfo, who: Who, posAt: (f: number) => V3, f: number, f0: number, f1: number, o: { expr?: Expr; gesture?: { name: "point" | "palm" | "up" | "wag"; k: number } } = {}, stride = 1) => {
  const g = gait(posAt, f, f0, f1, { stride, scale: who.sc }), p = posAt(f);
  const dx = g.dir[0] * cam.right.x + g.dir[1] * cam.right.z, id = idle(TNOW, who.seed), light = light2D(cam);
  const so = { mode: g.moving ? g.mode : ("stand" as const), feet: g.feet, expr: o.expr ?? "neutral", breath: id.breath, blink: id.blink, light, seed: who.seed, stride,
    gesture: o.gesture && o.gesture.k > 0 ? { ...o.gesture, t: TNOW } : undefined };
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.0 * who.sc, p[2])), [w, h, k] = tier(d / who.sc);
  out.places.push({ key: `S|${who.okey}|${fkey(so)}`, x: p[0], y: p[1], z: p[2], draw: (pp: Pen) => bodySide(pp, who.o, so), size: [w, h, k], scale: who.sc, mirror: dx < 0 });
  blob(out, p[0], p[1], p[2], who.sc);
  return p;
};
/** asleep on a mat: the card rolled onto its side (feet at fx, head toward -x), eyes shut; the quilt is 3D in front */
const lying = (out: Stage, cam: CamInfo, who: Who, feet: V3, flip: boolean, fo: FrontOpts = {}) => {
  const pl = person(cam, who, feet[0], feet[1] + 0.2 * who.sc, feet[2], { mode: "stand", expr: "relief", blink: 1, ...fo });
  pl.roll = flip ? -Math.PI / 2 : Math.PI / 2; pl.noShadow = true;
  out.places.push(pl);
};

// ---------------- effects ----------------
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * 0.12;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * 0.12;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * 0.12;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "shock" | "sparkle" | "anger" | "q" | "zzz" | "steam";
const emo = (out: Stage, cam: CamInfo, hc: V3, kind: FxKind, t: number, s = 1) => {
  const tq = q(t % 1, 15);
  switch (kind) {
    case "sweat": { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.27 * s, 0.1 * s, `sweat${u}`, 200, 300, 0.12 * s, 0.18 * s, (p) => fxSweat(p, u)); break; }
    case "shock": near(out, cam, hc, 0, 0.02 * s, `shock${tq}`, 500, 500, 0.95 * s, 0.95 * s, (p) => fxShock(p, tq)); break;
    case "sparkle": near(out, cam, hc, 0.3 * s, 0.16 * s, `spark${tq}`, 300, 300, 0.26 * s, 0.26 * s, (p) => fxSparkle(p, tq)); break;
    case "anger": near(out, cam, hc, -0.22 * s, 0.24 * s, `anger${tq}`, 260, 260, 0.17 * s, 0.17 * s, (p) => fxAnger(p, tq)); break;
    case "q": near(out, cam, hc, 0.22 * s, 0.42 * s, `q${tq}`, 240, 300, 0.22 * s, 0.28 * s, (p) => fxQuestion(p, tq)); break;
    case "zzz": { const u = q((t * 0.5) % 1, 20); near(out, cam, hc, 0.25 * s, 0.32 * s, `zzz${u}`, 300, 300, 0.45 * s, 0.45 * s, (p) => fxZzz(p, u)); break; }
    case "steam": { const u = q((t * 1.4) % 1, 20); near(out, cam, hc, 0.0, 0.36 * s, `steam${u}`, 300, 300, 0.55 * s, 0.55 * s, (p) => fxSteam(p, u), true); break; }
  }
};
const hcOf = (p: V3, who: Who, sit = false): V3 => [p[0], p[1] + (sit ? who.hs : who.hy), p[2]];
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
const circleAt = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, f: number, f0: number, size: number, n = 40) => {
  if (f < f0 || f >= f0 + n) return;
  const k = q(clamp01((f - f0) / 8), 12);
  near(out, cam, at, dx, dy, `circ${k}${q(TNOW % 1, 10)}`, 400, 400, size, size, (p) => fxCircle(p, k, q(TNOW % 1, 10)));
};
const kc = (out: Stage, cam: CamInfo, p: V3, o: MascotOpts, scale: number) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.0, p[2]));
  const [w, h, k] = tier(d / scale);
  out.places.push({ key: `KC|${fkey(o)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => drawMascot(pp.g, o), size: [w, h, k], scale, noShadow: true });
};
const hop = (t: number, k = 1) => k * 0.05 * Math.abs(Math.sin(t * Math.PI * 3));

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const cover = id === 4, f = cover ? S.COVER_STAGE : f0, t = f / FPS, line = S.lineAt(f), place = S.placeOf(id);
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam;
  if (cover) stageCover(out, cam, f, t);
  else if (place === "B") stageNight(out, cam, f, t, line);
  else if (id === 1) stageDay(out, cam, f, t, line);
  else stageDawn(out, cam, f, t, line, cover);
  return out;
};
const sv = (i: number) => SERV_W[i];
const headOf = (p: V3, who: Who): V3 => [p[0], p[1] + who.hy, p[2]];
const jit = (t: number, i: number, a: number) => a * Math.sin(t * 23 + i * 1.7) * Math.sin(t * 7 + i);
/** a stamp slapped on at f0 (pops in over 6 f, holds) */
const stampAt = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, f: number, f0: number, w = 0.46) => {
  if (f < f0) return;
  const k = q(clamp01((f - f0) / 8), 16);
  near(out, cam, at, dx, dy, `stamp${k}`, 500, 260, w, w * 0.52, (p) => fxStamp(p, k));
};

// ---------------- A by day (L1-L8) ----------------
const stageDay = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  // ---- the emperor on his throne; he rises to shout (L4) ----
  const E = S.EMP, toRow = 0.5;
  if (line <= 2) {
    const vanished = f >= S.POOF;
    const eExpr: Expr = line === 0 ? "stern" : !vanished ? (f >= S.F.gold - 4 ? "smile" : "neutral") : f < S.POOF + 26 ? "shock" : "stern";
    seated(out, cam, vanished && f >= S.POOF + 26 ? EMP_RED_W : EMP_W, E, { expr: eExpr, look: line === 1 && !vanished ? 0.8 * sideOf(E, S.RING) : toRow, headTilt: line === 1 && f >= S.POOF + 26 ? -4 : 0,
      gesture: line === 1 && vanished && f < S.POOF + 30 ? { name: "up", k: gestureK(f, S.POOF, S.POOF + 26), t } : undefined });
    if (line === 1 && vanished && f < S.POOF + 30) emo(out, cam, headOf(E, { ...EMP_W, hy: EMP_W.hs }), "shock", t, 1.1);
    if (line === 1 && f >= S.POOF + 26) emo(out, cam, headOf(E, { ...EMP_W, hy: EMP_W.hs }), "anger", t, 1.1);
  } else {
    const rk = clamp01((f - S.EMP_RISE0) / (S.EMP_RISE1 - S.EMP_RISE0));
    const yelling = line === 3;
    const fo: FrontOpts = yelling
      ? { expr: "stern", talk: talkOf(S.FIRED), look: 0, gesture: gest(f, S.F.ring4, S.F.ten4 + 4, "point") ?? gest(f, S.F.fired, S.F.fired + 30, "up") }
      : { expr: line === 7 ? "grin" : line === 6 ? "sly" : "neutral", look: line >= 4 ? -0.7 : 0 };
    const who = yelling || line === 4 ? EMP_RED_W : EMP_W;
    if (rk < 1) seated(out, cam, who, E, fo, rk); else stand(out, cam, who, E, fo);
    const eh = headOf(E, rk < 0.5 ? { ...EMP_W, hy: EMP_W.hs } : EMP_W);
    if (yelling && f >= S.F.find) emo(out, cam, eh, "anger", t, 1.1);
    if (yelling && f >= S.F.fired - 3) emo(out, cam, eh, "steam", t, 1.2);
  }
  // ---- the ring's poof (L2) ----
  if (f >= S.POOF && f < S.POOF + 14) { const u = q((f - S.POOF) / 14, 14); card(out, `poof${u}`, 300, 300, [S.RING[0], S.RING[1] + 0.05, S.RING[2] + 0.1], 0.6, 0.6, (p) => fxPuff(p, u), 0, true); }
  if (line === 1 && f >= S.POOF + 2 && f < S.F.ten2) emo(out, cam, [S.RING[0], S.RING[1] - 0.05, S.RING[2]], "q", t, 0.5);
  // ---- the ten servants in their row ----
  for (let i = 0; i < 10; i++) {
    const thief = i === S.THIEF_I, who = sv(i);
    if (line === 2 && i === 1) continue; // he is in the storeroom having his pocket searched
    if (line === 2) { stand(out, cam, who, S.SERV(i), { expr: "nervous", look: -0.8 }); continue; }
    const p = S.SERV(i), seedT = t + i * 0.37;
    let fo: FrontOpts = { expr: "neutral", look: 0 };
    let shake = 0;
    if (line === 0) {
      fo = { expr: thief ? "nervous" : (["nervous", "neutral", "q" as Expr, "nervous", "stern"][i % 5] as Expr), look: 0.6 * sideOf(p, S.BIR_HOOK) };
      if ((fo.expr as string) === "q") fo.expr = "neutral";
      if (f >= S.F.thiefs1) fo.expr = i % 3 === 0 || thief ? "shock" : "nervous";
    } else if (line === 1) {
      if (f < S.POOF) fo = { expr: "neutral", look: 0.8 * sideOf(p, S.EMP) };
      else if (f < S.F.ten2 - 4) fo = { expr: "shock", look: 0.8 * sideOf(p, S.EMP) };
      else { // "we never touched it": hands up, heads shaking
        fo = { expr: thief ? "nervous" : "stern", look: 0, gesture: thief && f >= S.F.never - 6 ? { name: "cross", k: gestureK(f, S.F.never - 8, 9999), t } : { name: "up", k: gestureK(f, S.F.swore - 8 + (i % 4) * 2, 9999), t } };
        shake = 6 * Math.sin(seedT * 11);
      }
    } else if (line === 3) { fo = { expr: f >= S.F.fired - 2 ? "shock" : "nervous", look: 0.8 * sideOf(p, S.EMP) }; shake = f >= S.F.all4 ? 2.2 * Math.sin(seedT * 40) : 0; }
    else if (line === 4) fo = { expr: i % 2 ? "neutral" : "nervous", look: 0.8 * sideOf(p, S.birWalk(f)) };
    else if (line === 5) fo = { expr: thief ? "nervous" : "neutral", look: 0.6 * sideOf(p, S.BIR_A) };
    else if (line === 6) fo = { expr: thief ? (f >= S.F.thiefs7 ? "shock" : "nervous") : f >= S.F.grow7 ? "q" as Expr : "neutral", prop: ["stick", 1], look: 0.7 * sideOf(p, S.BIR_A) };
    else { // L8: they laugh, then nobody laughs too loud (the thief stops first)
      const stop = thief ? S.F.but8 - 2 : S.F.nobody + 2 + (i % 3) * 3;
      fo = { expr: f < stop ? "laugh" : thief ? "shock" : "nervous", prop: ["stick", 1], look: f < stop ? 0 : 0.6 * sideOf(p, S.SERV(S.THIEF_I)) };
      if (f < stop) shake = 3 * Math.sin(seedT * 18);
    }
    if ((fo.expr as string) === "q") fo.expr = "neutral";
    stand(out, cam, who, p, { ...fo, headTilt: (fo.headTilt ?? 0) + shake, tilt: line === 3 ? jit(t, i, 1.2) : 0 });
    const hp = headOf(p, who);
    if (thief && ((line === 0 && f >= S.F.thiefs1) || (line === 1 && f >= S.F.never) || line === 6 || (line === 7 && f >= S.F.but8))) emo(out, cam, hp, "sweat", t);
    if (line === 3 && f >= S.F.fired && i % 3 === 1) emo(out, cam, hp, "shock", t, 0.7);
    if (line === 6 && f >= S.F.grow7 && i % 4 === 2) emo(out, cam, hp, "q", t + i, 0.6);
  }
  // ---- L3 the search: the storeroom alcove ----
  if (line === 2) {
    const g1Look = -0.8;
    const lidUp = f >= S.LID0;
    stand(out, cam, G1_W, S.G1_A, { expr: f >= S.F.found - 4 ? "dazed" : "stern", look: g1Look, tilt: lidUp && f < S.F.pocket ? -6 : 0, headTilt: lidUp && f < S.F.pocket ? -8 : 0,
      gesture: f >= S.F.found - 6 ? { name: "shrug", k: gestureK(f, S.F.found - 6, 9999), t } : f >= S.LID0 - 6 && f < S.LID0 + 10 ? { name: "up", k: gestureK(f, S.LID0 - 6, S.LID0 + 4), t } : undefined });
    stampAt(out, cam, [S.CHEST[0] + 0.32, 0.3, S.CHEST[2]], 0, 0, f, S.STAMP_CHEST, 0.5);
    if (f >= S.F.found) emo(out, cam, headOf(S.G1_A, G1_W), "q", t, 0.9);
    // the servant whose pocket is turned out, and the second guard (who then peers into a shoe)
    const P = S.POCK_S, ph = headOf(P, sv(1));
    stand(out, cam, sv(1), P, { expr: f >= S.POCKET0 ? "nervous" : "neutral", look: 0.7 * sideOf(P, S.G2_A), gesture: f >= S.POCKET0 ? { name: "up", k: gestureK(f, S.POCKET0, 9999), t } : undefined });
    if (f >= S.POCKET0) { const pk = clamp01((f - S.POCKET0) / 5); card(out, `pocket${q(t % 1, 8)}`, 200, 220, [P[0] + 0.22, 0.78 - 0.08 * (1 - pk), P[2] + 0.12], 0.16 * pk + 0.01, 0.18 * pk + 0.01, (p) => pocketOut(p, q(t % 1, 8))); }
    stampAt(out, cam, ph, 0.02, -0.55, f, S.STAMP_POCKET, 0.42);
    if (f >= S.POCKET0) emo(out, cam, ph, "sweat", t);
    const G2 = S.G2_A, gh = headOf(G2, G2_W), peer = f >= S.SHOE0 && f < S.F.found - 4;
    stand(out, cam, G2_W, G2, { expr: f >= S.F.found - 4 ? "dazed" : peer ? "stern" : "stern", look: peer ? -0.4 : -0.8 * sideOf(G2, P),
      gesture: f >= S.F.found - 6 ? { name: "shrug", k: gestureK(f, S.F.found - 6, 9999), t } : peer ? { name: "count", k: gestureK(f, S.SHOE0, 9999), side: -1, t } : f >= S.POCKET0 - 6 ? { name: "palm", k: gestureK(f, S.POCKET0 - 6, S.SHOE0 - 4), side: -1, t } : undefined });
    if (peer) {
      const sk = clamp01((f - S.SHOE0) / 6), shoeAt: V3 = [gh[0], gh[1] - 0.06, gh[2]];
      near(out, cam, shoeAt, -0.2, -0.02 - 0.2 * (1 - sk), `shoe${q(sk, 6)}`, 300, 240, 0.3, 0.24, (p) => shoe(p));
      stampAt(out, cam, shoeAt, -0.2, -0.03, f, S.STAMP_SHOE, 0.3);
    }
  } else {
    // the guards wait by the pillars
    stand(out, cam, G1_W, [-3.35, 0, -3.3], { expr: line === 3 ? "nervous" : "stern", look: 0.5 });
    stand(out, cam, G2_W, [3.35, 0, -3.3], { expr: line === 3 ? "nervous" : "stern", look: -0.5 });
  }
  // ---- Birbal ----
  if (line === 0) {
    const k = 0.55 + 0.45 * S.smooth((f - S.FAN0) / (S.FAN1 - S.FAN0));
    stand(out, cam, BIR_W, S.BIR_HOOK, { expr: f >= S.F.told ? "sly" : "grin", prop: ["fan", k], look: f >= S.F.told ? -0.5 : 0, headTilt: f >= S.F.thiefs1 ? 4 : 0 });
    if (f >= S.F.told - 4 && f < S.F.told + 40) emo(out, cam, headOf(S.BIR_HOOK, BIR_W), "sparkle", t);
  } else if (line === 4) {
    const p = mover(out, cam, BIR_W, S.birWalk, f, S.WALK5_0, S.WALK5_1, { expr: "sly", prop: ["fan", 0], look: 0 }, 0.9);
    void p;
  } else if (line >= 5) {
    const B0 = S.BIR_A, toRack = sideOf(B0, S.SLOT(4)), toRow = sideOf(B0, S.SERV(5));
    let fo: FrontOpts;
    if (line === 5) fo = { expr: "sly", look: 0.7 * toRack, gesture: gest(f, S.F.same6, S.F.difference + 14, "palm", toRack) };
    else if (line === 6) fo = { expr: f >= S.F.one7 ? "grin" : "sly", talk: talkOf(S.CLAIM), prop: ["stick", 1], look: 0.2,
      gesture: gest(f, S.F.morning, S.F.thiefs7, "palm", -1) ?? gest(f, S.F.one7, S.F.longer + 14, "count", -1) };
    else fo = { expr: "sly", look: 0.7 * toRow, gesture: { name: "cross", k: gestureK(f, S.SEG[7] - 6, 9999), t } };
    stand(out, cam, BIR_W, B0, fo);
    if (line === 6 && f >= S.GHOST0) {
      const k = q(clamp01((f - S.GHOST0) / 18), 18), tq = q(t % 1, 10);
      near(out, cam, [B0[0], 1.52, B0[2]], 0.1, 0.06, `ghost${k}${tq}`, 300, 500, 0.32, 0.53, (p) => growGhost(p, k, tq));
    }
    if (line === 7) emo(out, cam, headOf(B0, BIR_W), "sparkle", t);
  }
};

// ---------------- the cover still (thumbnail v2): the thief sawing his stick, glancing at the sleepers ----------------
const stageCover = (out: Stage, cam: CamInfo, f: number, t: number) => {
  for (let i = 0; i < 10; i++) {
    if (i === S.THIEF_MAT) continue;
    const j = i === 6 ? 7 : i, m = S.MAT(i), feet: V3 = [m[0] + S.MAT_LEN / 2 - 0.12, 0.015, m[2] - 0.02];
    lying(out, cam, sv(j), feet, false, { mode: "stand" });
    if (i === 8 || i === 6 || i === 2) emo(out, cam, [m[0] - 0.62, 0.42, m[2]], "zzz", 0.35 + i * 0.13, 0.75);
  }
  const T0 = S.THIEF_B, th: V3 = [T0[0], T0[1] + S.HC_THIEF_SIT, T0[2]];
  // guilty side-glance at the sleeper on screen-right, the knife deep in the cut
  // v3: a hard side-glance (pupils pushed well over; the rig moves them 3 u per unit of look), one sweat drop beside the
  // face (not on the turban), bigger chips spraying off the blade itself, a glint on the blade
  stand(out, cam, THIEF_W, T0, { mode: "sit", expr: "nervous", prop: ["cut", 0.6], look: 2.8, headTilt: -7 });
  emo(out, cam, th, "sweat", 0.35, 1.1);
  near(out, cam, [T0[0], 0.5, T0[2]], 0.2, -0.03, "coverChips", 300, 300, 0.42, 0.42, (p) => fxChips(p));
  emo(out, cam, [T0[0] + 0.13, 0.36, T0[2]], "sparkle", 0.2, 0.55);
  void f; void t;
};

// ---------------- B: the servants' quarters at night (L9-L12) ----------------
const stageNight = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  // nine sleepers on their mats (servant j on mat i; the thief, servant 6, has mat 7)
  for (let i = 0; i < 10; i++) {
    if (i === S.THIEF_MAT) continue;
    const j = i === 6 ? 7 : i, m = S.MAT(i), feet: V3 = [m[0] + S.MAT_LEN / 2 - 0.12, 0.015, m[2] - 0.02];
    lying(out, cam, sv(j), feet, false, { headTilt: 4 * Math.sin(t * 0.8 + i), mode: "stand" });
    if (i % 3 !== 1) emo(out, cam, [m[0] - 0.62, 0.42, m[2]], "zzz", t + i * 0.31, 0.6);
  }
  // the thief on mat 7
  const T0 = S.THIEF_B, th: V3 = [T0[0], T0[1] + S.HC_THIEF_SIT, T0[2]];
  if (f < S.LIE0 + 4) {
    let fo: FrontOpts = { mode: "sit", expr: "nervous", prop: ["stick", 1], look: 0 };
    if (line === 9) fo = { mode: "sit", expr: "shock", prop: ["stick", 1], look: 0 };
    else if (line === 10) {
      if (f < S.F.grabbed) fo = { mode: "sit", expr: f < S.F.hours ? "neutral" : "nervous", prop: ["stick", 1], look: 0.15, headTilt: -6 + 2 * Math.sin(t * 2) };
      else if (f < S.CUT1 + 6) fo = { mode: "sit", expr: "nervous", prop: ["cut", clamp01((f - S.CUT0) / (S.CUT1 - S.CUT0))], look: 0.2, headTilt: -6 };
      else fo = { mode: "sit", expr: f >= S.F.safe - 6 ? "sly" : "relief", look: 0.4 };
    } else if (line === 11) fo = { mode: "sit", expr: "sly", look: -0.6, gesture: f >= S.HIDE0 - 4 ? { name: "palm", k: gestureK(f, S.HIDE0 - 6, S.HIDE1), side: -1, t } : undefined };
    stand(out, cam, THIEF_W, T0, fo, { noShadow: false });
    if (line === 8 || line === 9 || (line === 10 && f >= S.F.hours && f < S.CUT1)) emo(out, cam, th, "sweat", t);
    if (line === 9 && f >= S.F.didnt - 2) emo(out, cam, th, "shock", t, 0.8);
  } else {
    // he lies down on his pillow and smiles in the dark (eyes open)
    const m = S.MAT(S.THIEF_MAT), feet: V3 = [m[0] + S.MAT_LEN / 2 - 0.12, 0.015, m[2] - 0.02];
    lying(out, cam, THIEF_W, feet, false, { expr: "sly", blink: 0, look: 0.4 });
  }
  // the cut-off end and the shavings on the mat, then under the pillow
  if (f >= S.CUT1 && f < S.HIDE0 + 14) {
    const u = S.smooth((f - S.HIDE0) / 12), a: V3 = [T0[0] + 0.3, 0.07, T0[2] + 0.2], b: V3 = [S.PILLOW[0], 0.1, S.PILLOW[2] + 0.05];
    const at: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.15 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u];
    card(out, "shavings", 300, 200, at, 0.3 * (1 - 0.6 * u), 0.2 * (1 - 0.6 * u), (p) => shavings(p));
  }
  // KC peeks out from behind a post (one cameo, ~1.3 s)
  if (f >= S.KC0 && f < S.KC1) { const u = (f - S.KC0) / (S.KC1 - S.KC0); kc(out, cam, S.KC_P, { pose: "peek", expr: u < 0.55 ? "grin" : "wink" }, 0.5); }
};

// ---------------- A at sunrise (L13-L17) and the cover still ----------------
const stageDawn = (out: Stage, cam: CamInfo, f: number, t: number, line: number, cover: boolean) => {
  const T6 = S.SERV(S.THIEF_I);
  // the emperor: seated, rises at the reveal, cheers when the ring drops out
  const E = S.EMP, rk = cover ? 0 : clamp01((f - S.EMP_RISE_S0) / (S.EMP_RISE_S1 - S.EMP_RISE_S0));
  const efo: FrontOpts = { expr: f >= S.POP_T ? "laugh" : f >= S.EMP_RISE_S0 ? "shock" : "neutral", look: 0.6, gesture: f >= S.POP_T + 2 ? { name: "up", k: gestureK(f, S.POP_T, 9999), t } : undefined };
  if (rk < 1) seated(out, cam, EMP_W, E, efo, rk); else stand(out, cam, EMP_W, E, efo);
  // the servants behind the rack; the thief grips his short stick and sweats
  const popped = !cover && f >= S.POP_T;
  for (let i = 0; i < 10; i++) {
    const thief = i === S.THIEF_I, p = S.SERV(i), who = thief && popped ? THIEF_BARE_W : sv(i);
    let fo: FrontOpts = { expr: line <= 12 ? "neutral" : "nervous", look: 0.5 * sideOf(p, line === 12 ? S.birRack(f) : S.SLOT(S.THIEF_I)) };
    if (thief) {
      fo = { expr: line <= 13 ? "nervous" : f >= S.F.sweating - 2 ? "shock" : "nervous", look: line >= 16 ? 0.7 * sideOf(p, S.BIR_C) : -0.2,
        gesture: line >= 15 || cover ? { name: "grip", k: cover ? 1 : gestureK(f, S.SEG[15] - 8, 9999), t } : undefined };
      if (f >= S.RUSH1) fo = { expr: "shock", look: 0, gesture: { name: "up", k: gestureK(f, S.RUSH1 - 2, 9999), t } };
    } else if ((i === S.THIEF_I - 1 || i === S.THIEF_I + 1) && (line >= 15 || cover)) {
      fo = { expr: "shock", look: 0.9 * sideOf(p, T6), tilt: (i < S.THIEF_I ? -1 : 1) * 7 * clamp01((f - S.SEG[15]) / 8) };
      if (cover) fo.tilt = (i < S.THIEF_I ? -1 : 1) * 7;
    } else if (line >= 14) fo = { expr: "shock", look: 0.8 * sideOf(p, T6) };
    if (popped && !thief) fo = { ...fo, expr: i % 2 ? "laugh" : "shock" };
    stand(out, cam, who, p, fo);
    const hp = headOf(p, sv(i));
    if (thief && (line >= 15 || cover)) { emo(out, cam, hp, "sweat", t); emo(out, cam, [hp[0] - 0.05, hp[1] + 0.05, hp[2]], "sweat", t + 0.45); if (f >= S.F.sweating || cover) emo(out, cam, [hp[0] + 0.02, hp[1] - 0.06, hp[2]], "sweat", t + 0.7, 1.1); }
    if (thief && popped) {
      const u = (f - S.POP_T) / FPS, at: V3 = [hp[0] - 0.4 * u, hp[1] + 0.25 + 2.2 * u - 4.9 * u * u, hp[2] + 0.2];
      if (at[1] > 0.1) card(out, "turbanFly", 300, 240, at, 0.36, 0.29, (pp) => turbanFly(pp), u * 5);
      word(out, cam, hp, 0.45, 0.35, f, S.POP_T + 3, "AHA!", 0.55, 30);
      emo(out, cam, hp, "shock", t, 0.9);
    }
  }
  // the short stick: a highlight circle and a "!" (L15)
  const top: V3 = [S.SLOT(S.THIEF_I)[0], S.stickTop(S.THIEF_I, true) + 0.06, S.RACK.z];
  if (cover) near(out, cam, top, 0, 0.02, "circCover", 400, 400, 0.36, 0.36, (p) => fxCircle(p, 1, 0.3));
  else { circleAt(out, cam, top, 0, 0.02, f, S.SHORT_HIT - 2, 0.34, 70); word(out, cam, top, 0.22, 0.2, f, S.SHORT_HIT, "!", 0.32, 26); }
  if (cover) return;
  // Birbal: walks the rack (side view), dropping each stick into its slot; then stands at its right end
  if (line === 12 && f < S.WALK13_1) {
    let pk = 0;
    for (let i = 0; i < 10; i++) { const d = f - S.dropF(i); if (d > -6 && d < 6) pk = Math.max(pk, 1 - Math.abs(d) / 6); }
    sideMover(out, cam, BIR_W, S.birRack, f, S.WALK13_0, S.WALK13_1, { expr: "sly", gesture: { name: "palm", k: pk } }, 1);
  } else {
    const B0 = S.BIR_C, toThief = sideOf(B0, T6);
    let fo: FrontOpts = { expr: line >= 14 ? "grin" : "sly", look: 0.6 * toThief };
    if (line === 16) fo = { expr: f >= S.F.but17 ? "stern" : "sly", talk: talkOf(S.GUILTY), look: 0.5 * toThief,
      gesture: gest(f, S.F.dont, S.F.grow17 + 10, "wag", toThief) ?? gest(f, S.F.guilty, S.F.his + 20, "point", toThief) };
    stand(out, cam, BIR_W, B0, fo);
    if (line === 14 && f >= S.SHORT_HIT) emo(out, cam, headOf(B0, BIR_W), "sparkle", t);
  }
  // the guards: wait at the ends of the row, then rush in and grab the thief (the biggest motion of the short)
  const rushing = f >= S.RUSH0 && f < S.RUSH1;
  if (rushing) {
    sideMover(out, cam, G1_W, S.g1Rush, f, S.RUSH0, S.RUSH1, { expr: "stern" }, 1);
    sideMover(out, cam, G2_W, S.g2Rush, f, S.RUSH0, S.RUSH1, { expr: "stern" }, 1);
  } else {
    const done = f >= S.RUSH1, p1 = done ? S.G1_T : S.G1_E, p2 = done ? S.G2_T : S.G2_E;
    stand(out, cam, G1_W, p1, { expr: "stern", look: 0.8 * sideOf(p1, T6), gesture: done ? { name: "palm", k: gestureK(f, S.RUSH1 - 4, 9999), side: sideOf(p1, T6), t } : undefined });
    stand(out, cam, G2_W, p2, { expr: "stern", look: 0.8 * sideOf(p2, T6), gesture: done ? { name: "palm", k: gestureK(f, S.RUSH1 - 2, 9999), side: sideOf(p2, T6), t } : undefined });
    if (done) emo(out, cam, headOf(p1, G1_W), "anger", t);
  }
  if (f >= S.POP_T + 4) emo(out, cam, [T6[0] + 0.4, 0.25, S.SERV_Z + 0.5], "sparkle", t, 0.8);
};

export type { FrontOpts };
