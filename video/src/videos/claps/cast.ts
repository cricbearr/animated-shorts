// The cast of "Why Babies Get Claps, Grandpas Get Sighs" as lit flat cards drawn with the shared rig (RETENTION.md
// 4d): the kid (red dotted sweater), his big brother (green hoodie), Grandpa (knit vest, glasses, walker), the baby
// sister (pink onesie, the "baby" build), Mom and Dad, and once the mascot KC. Every card gets a layered idle
// (breathing, weight shift, lagging head, blinks; never a whole-card sway); the brother's two quoted lines move his
// mouth (talkShape from the words) with a gesture eased onto the stressed word; walks are locked to the distance (gait);
// sitting down / standing up goes through the rig's "rise" in-betweens. Props and effects are unlit cards: peas, the
// tea splash, hearts, sigh puffs, Zzz, highlight circles, camera flashes, the brain cutaway, the cookie, the aging
// mirror, the old photo, confetti, word bursts.
import * as THREE from "three";
import { Pen, bodyFront, fxBurst, fxShadow, fxContact, Outfit, Expr, FrontOpts, Gesture } from "./toon";
import { fxSweat, fxShock, fxSparkle, fxAnger, fxQuestion, fxWord } from "./ftoon";
import { KID, BRO, GRANDPA, GRANDPA_RED, BABY, MOM, DAD, peas, teaSplash, fxHearts, fxSigh, fxZzz, fxCircle, fxFlash, confetti, cookie, brainCut, mirrorFace, photoFrame, oldPhoto } from "./stoon";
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
const KID_W: Who = { seed: 13, o: KID, okey: "kid", hy: S.HC.kid, hs: S.HCS.kid, sc: S.SC.kid };
const BRO_W: Who = { seed: 29, o: BRO, okey: "bro", hy: S.HC.bro, hs: S.HCS.bro, sc: S.SC.bro };
const GP_W: Who = { seed: 47, o: GRANDPA, okey: "gp", hy: S.HC.gp, hs: S.HCS.gp, sc: S.SC.gp };
/** Grandpa blushing: same card, pink cheeks (embarrassed). No smile on Grandpa until the kids cheer him at the end. */
const GP_RED: Who = { ...GP_W, o: GRANDPA_RED, okey: "gpRed" };
const BABY_W: Who = { seed: 61, o: BABY, okey: "baby", hy: S.HC.baby, hs: S.HC_BABY_SIT, sc: S.SC.baby };
const MOM_W: Who = { seed: 71, o: MOM, okey: "mom", hy: S.HC.mom, hs: S.HCS.mom, sc: S.SC.mom };
const DAD_W: Who = { seed: 83, o: DAD, okey: "dad", hy: S.HC.dad, hs: S.HCS.dad, sc: S.SC.dad };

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
const clap = (k = 1, rate = 1) => ({ name: "clap" as Gesture, k, t: TNOW * rate });

// ---------------- effects ----------------
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * 0.12;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * 0.12;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * 0.12;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "shock" | "sparkle" | "anger" | "q" | "zzz" | "hearts" | "sigh";
const emo = (out: Stage, cam: CamInfo, hc: V3, kind: FxKind, t: number, s = 1) => {
  const tq = q(t % 1, 15);
  switch (kind) {
    case "sweat": { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.27 * s, 0.1 * s, `sweat${u}`, 200, 300, 0.12 * s, 0.18 * s, (p) => fxSweat(p, u)); break; }
    case "shock": near(out, cam, hc, 0, 0.02 * s, `shock${tq}`, 500, 500, 0.95 * s, 0.95 * s, (p) => fxShock(p, tq)); break;
    case "sparkle": near(out, cam, hc, 0.3 * s, 0.16 * s, `spark${tq}`, 300, 300, 0.26 * s, 0.26 * s, (p) => fxSparkle(p, tq)); break;
    case "anger": near(out, cam, hc, -0.22 * s, 0.24 * s, `anger${tq}`, 260, 260, 0.17 * s, 0.17 * s, (p) => fxAnger(p, tq)); break;
    case "q": near(out, cam, hc, 0.22 * s, 0.42 * s, `q${tq}`, 240, 300, 0.22 * s, 0.28 * s, (p) => fxQuestion(p, tq)); break;
    case "zzz": { const u = q((t * 0.5) % 1, 20); near(out, cam, hc, 0.25 * s, 0.32 * s, `zzz${u}`, 300, 300, 0.45 * s, 0.45 * s, (p) => fxZzz(p, u)); break; }
    case "hearts": { const u = q((t * 0.7) % 1, 20); near(out, cam, hc, 0.05 * s, 0.4 * s, `hearts${u}`, 300, 300, 0.42 * s, 0.42 * s, (p) => fxHearts(p, u)); break; }
    case "sigh": { const u = q(clamp01(t), 15); near(out, cam, hc, 0.22 * s, -0.1 * s, `sigh${u}`, 300, 240, 0.36 * s, 0.29 * s, (p) => fxSigh(p, u), true); break; }
  }
};
/** a sigh puff that plays once from f0 over 24 frames */
const sighAt = (out: Stage, cam: CamInfo, hc: V3, f: number, f0: number, s = 1) => { if (f >= f0 && f < f0 + 24) emo(out, cam, hc, "sigh", (f - f0) / 24, s); };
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
  const cover = id === 6, f = cover ? S.COVER_STAGE : f0, t = f / FPS, line = S.lineAt(f), place = S.placeOf(id);
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam;
  if (place === "A") { if (id === 5) stagePayoff(out, cam, f, t); else stageLiving(out, cam, f, t, line); }
  else if (cover) stageCover(out, cam, t);
  else if (place === "B") stageDinner(out, cam, f, t, line);
  else if (place === "C") stageBrain(out, cam, f, t);
  else stageHall(out, cam, f, t, line);
  return out;
};

// ---------------- A: the living room (L1-L4) ----------------
const stageLiving = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  // Mom and Dad on the sofa (background): smiling at the show; they wave at "the whole family's home"
  const wave = line === 1 && f >= S.F.familys - 6 && f < S.F.mortified;
  seated(out, cam, MOM_W, S.MOM_A, { expr: line === 3 ? "neutral" : "smile", gesture: wave ? { name: "wave", k: gestureK(f, S.F.familys - 6, S.F.mortified - 4), t } : line <= 2 ? clap(0.8, 0.8) : undefined, look: 0.4 });
  seated(out, cam, DAD_W, S.DAD_A, { expr: line === 3 ? "smile_closed" : "grin", gesture: wave ? { name: "wave", k: gestureK(f, S.F.familys - 2, S.F.mortified - 4), side: -1, t: t + 0.3 } : line <= 2 ? clap(0.8, 0.9) : undefined, look: -0.3 });
  if (line <= 2) {
    // ---- Grandpa: three wobbly steps on the walker, grinning; the baby wobbling beside him ----
    const gp = S.gpWalk(f), wob = 2.4 * Math.sin(t * 9);
    // embarrassed: being cheered like a baby (blushing, eyes away from the kid, head down a little, a sweat drop)
    mover(out, cam, GP_RED, S.gpWalk, f, S.WALK0, S.WALK1, { expr: line === 2 ? "pained" : "nervous", prop: "walker", tilt: f < S.WALK1 ? wob : 0, headTilt: -5, look: -0.6 }, 0.5);
    const gh = hcOf(gp, GP_W);
    S.STEP_POPS.forEach((p0, i) => word(out, cam, gh, 0.32, 0.32, f, p0, `${i + 1}!`, 0.4, 16));
    if (f >= S.F.wobbly) emo(out, cam, gh, "sweat", t);
    const bp = mover(out, cam, BABY_W, S.bbWalk, f, S.WALK0 + 4, S.WALK1 + 8, { expr: "laugh", gesture: { name: "up", k: 0.55, t }, tilt: 5 * Math.sin(t * 8 + 1) }, 0.45);
    if (f >= S.F.babys1 - 4 && f < S.F.walk + 20) emo(out, cam, hcOf(bp, BABY_W), "hearts", t, 0.8);
    // ---- the kid: cheering, clapping, little hops ----
    const cheer = line === 0 || f < S.F.see2 + 40;
    stand(out, cam, KID_W, [S.KID_A[0], S.KID_A[1] + (cheer ? hop(t) : 0), S.KID_A[2]], { expr: cheer ? "laugh" : "grin", gesture: cheer ? clap(1, 1.15) : { name: "up", k: 0.9, t }, look: -0.8 });
    if (line === 2) emo(out, cam, hcOf(S.KID_A, KID_W), "sparkle", t + 0.4);
    // ---- the brother ----
    const B0 = S.BRO_A, bh = hcOf(B0, BRO_W), toKid = sideOf(B0, S.KID_A);
    let bfo: FrontOpts;
    if (line === 0) bfo = { expr: "stern", gesture: { name: "cross", k: 1, t }, look: 0.7 * toKid };
    else if (line === 1) {
      const mort = f >= S.F.mortified - 6;
      bfo = mort ? { expr: "pained", gesture: { name: "facepalm", k: gestureK(f, S.F.mortified - 8, 9999), side: 1, t } } : { expr: "nervous", gesture: { name: "cross", k: 1, t }, look: 0.7 * toKid };
      if (mort) emo(out, cam, bh, "sweat", t);
    } else {
      // "Stop it! That's embarrassing!"
      bfo = { expr: "stern", talk: talkOf(S.STOP), look: 0.8 * toKid, gesture: gest(f, S.F.stop, S.F.thats - 2, "palm", toKid) ?? gest(f, S.F.embarrassing, S.F.embarrassing + 24, "wag", toKid) };
      if (f >= S.F.embarrassing) emo(out, cam, bh, "anger", t);
    }
    stand(out, cam, BRO_W, B0, bfo);
    return;
  }
  // ---- L4 (later): Grandpa in the armchair with his tea, it spills; the brother sighs (twice) ----
  const spill = f >= S.SPILL, shake = f >= S.SPILL - 14 && f < S.SPILL + 6 ? 3 * Math.sin(t * 50) : 0;
  // the cup trembles, the tea spills: shock, then embarrassed (blushing, eyes down at the mess)
  seated(out, cam, spill && f >= S.SPILL + 8 ? GP_RED : GP_W, S.GP_SEAT, { expr: !spill ? (f >= S.SPILL - 14 ? "nervous" : "neutral") : f < S.SPILL + 8 ? "shock" : "pained", prop: "teacup", tilt: shake * 0.4, headTilt: spill && f >= S.SPILL + 8 ? -6 : 0, look: spill ? -0.5 : 0.3 });
  const gsh = hcOf(S.GP_SEAT, GP_W, true);
  if (spill && f < S.SPILL + 26) card(out, `tea${q((f - S.SPILL) / 26, 26)}`, 400, 400, [S.GP_SEAT[0] + 0.14, gsh[1] - 0.42, S.GP_SEAT[2] + 0.18], 0.46, 0.46, (p) => teaSplash(p, q((f - S.SPILL) / 26, 26)), 0, true);
  if (spill && f >= S.SPILL + 10) emo(out, cam, gsh, "sweat", t);
  const B4 = S.BRO_A4, bh4 = hcOf(B4, BRO_W, true), toGp = sideOf(B4, S.GP_SEAT);
  const sigh1 = f >= S.F.sighs4 - 4 && f < S.F.sighs4 + 24, sigh2 = f >= S.F.tea + 2;
  seated(out, cam, BRO_W, B4, { expr: sigh1 || sigh2 ? "dazed" : "stern", headTilt: sigh1 || sigh2 ? -8 : 0, gesture: { name: "cross", k: 1, t }, look: 0.7 * toGp });
  sighAt(out, cam, bh4, f, S.F.sighs4 - 2); sighAt(out, cam, bh4, f, S.F.tea + 4);
};

// ---------------- A again: the payoff (L15) ----------------
const stagePayoff = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const pop = f >= S.POP15, cheer = f >= S.F.brother15 - 4;
  seated(out, cam, MOM_W, S.MOM_A, { expr: f >= S.RISE1 ? "laugh" : "smile", gesture: f >= S.RISE1 ? clap(1, 0.9) : undefined, look: 0.4 });
  seated(out, cam, DAD_W, S.DAD_A, { expr: f >= S.RISE1 ? "laugh" : "smile", gesture: f >= S.RISE1 ? clap(1, 1.0) : undefined, look: -0.3 });
  // Grandpa: up out of the armchair onto his walker (rise in-betweens), then a proud grin
  const rk = clamp01((f - S.RISE0) / (S.RISE1 - S.RISE0));
  // the first smile on Grandpa: only once both kids are cheering him (the brother joins in)
  const happy = f >= S.F.brother15 - 4;
  const gfo: FrontOpts = { expr: rk <= 0 ? "neutral" : rk < 1 ? "stern" : happy ? "grin" : "nervous", prop: "walker", look: happy ? 0.5 : -0.3 };
  const gw = rk >= 1 && !happy ? GP_RED : GP_W;
  if (rk < 1) seated(out, cam, gw, S.GP_SEAT, gfo, rk);
  else stand(out, cam, gw, S.GP_SEAT, gfo);
  const gh = hcOf(S.GP_SEAT, GP_W, rk < 0.5);
  if (happy) emo(out, cam, gh, "sparkle", t);
  // the brother beside him: watching, then he cheers too (claps, hops)
  const B = S.BRO_A15, toGp = sideOf(B, S.GP_SEAT);
  stand(out, cam, BRO_W, [B[0], B[1] + (cheer ? hop(t, 1.2) : 0), B[2]], { expr: cheer ? "laugh" : f >= S.RISE1 ? "smile" : "neutral", gesture: cheer ? clap(1, 1.2) : { name: "cross", k: 1, t }, look: 0.7 * toGp });
  if (cheer) emo(out, cam, hcOf(B, BRO_W), "sparkle", t + 0.3);
  // the kid and the baby clapping
  stand(out, cam, KID_W, [S.KID_A15[0], hop(t + 0.2), S.KID_A15[2]], { expr: "laugh", gesture: clap(1, 1.1), look: -0.7 });
  stand(out, cam, BABY_W, S.BABY_A15, { expr: "laugh", gesture: clap(f >= S.RISE1 ? 1 : 0.6, 0.9), tilt: 4 * Math.sin(t * 7) });
  // confetti: a burst from the brother's popper, streamers, falling
  if (pop) {
    const u = (f - S.POP15) / 30;
    burst(out, f, S.POP15, [B[0] + 0.2, 1.4, B[2] + 0.2], 0.9, "#ffd84a", 10);
    card(out, `confetti${q(Math.min(u, 1.4), 40)}`, 900, 1200, [-1.75, 1.35, -0.5], 2.6, 3.5, (p) => confetti(p, q(Math.min(u, 1.4), 40)), 0, true);
    word(out, cam, [B[0], 2.0, B[2]], 0.35, 0.1, f, S.POP15 + 2, "YAY!", 0.6, 26);
  }
};

// ---------------- B: the dining room (L5-L11a) ----------------
const stageDinner = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const mh = hcOf(S.MOM_B, MOM_W, true), dh = hcOf(S.DAD_B, DAD_W, true), gh = hcOf(S.GP_B, GP_W, true), bh = hcOf(S.BRO_B, BRO_W, true);
  const babyHead: V3 = [S.BABY_B[0], S.BABY_B[1] + S.HC_BABY_SIT, S.BABY_B[2]];
  const toBaby = (p: V3) => 0.8 * sideOf(p, S.BABY_B), toGp = (p: V3) => 0.8 * sideOf(p, S.GP_B);
  // ---- the baby in her high chair ----
  const babyAsleep = line === 6 || (line >= 7 && line <= 9 && f < S.F.so10 + 40);
  const bfo: FrontOpts = { mode: "sit", expr: line === 4 ? (f >= S.PEAS5 ? "laugh" : "grin") : babyAsleep ? "relief" : "laugh",
    blink: babyAsleep && f >= S.F.dozes7 ? 1 : 0, headTilt: babyAsleep && f >= S.F.dozes7 ? 14 : 0,
    gesture: line === 4 && f < S.PEAS5 + 6 ? { name: "up", k: 0.8, t } : line === 10 ? { name: "up", k: 0.55 + 0.35 * Math.abs(Math.sin(t * 5)), t } : undefined, look: line === 10 ? 0 : -0.3,
    tilt: line === 10 ? 4 * Math.sin(t * 6) : 0 };
  stand(out, cam, BABY_W, S.BABY_B, bfo, { noShadow: true });
  if (line === 4 && f >= S.PEAS5 && f < S.PEAS5 + 24) card(out, `peas5${q((f - S.PEAS5) / 24, 24)}`, 400, 400, [babyHead[0] + 0.04, babyHead[1] - 0.12, babyHead[2] + 0.22], 0.36, 0.36, (p) => peas(p, q((f - S.PEAS5) / 24, 24), 10));
  if (babyAsleep && f >= S.F.dozes7) emo(out, cam, babyHead, "zzz", t, 0.7);
  if (line === 10) {
    circleAt(out, cam, babyHead, 0, 0.02, f, S.F.big11 - 2, 0.46, S.F.huge - S.F.big11);
    circleAt(out, cam, babyHead, 0, 0.0, f, S.F.huge - 2, 0.26, S.F.chubby - S.F.huge);
    circleAt(out, cam, babyHead, -0.075, -0.06, f, S.F.chubby - 2, 0.13, 40);
    circleAt(out, cam, babyHead, 0.075, -0.06, f, S.F.chubby, 0.13, 40);
  }
  // ---- Mom and Dad ----
  const aww = line === 4 && f >= S.F.everyone - 6, sighs = line === 5 && f >= S.F.sighs6 - 6, phones = line === 6 && f >= S.PHONES0;
  const parent = (who: Who, p: V3, h: V3, side: -1 | 1, seed: number) => {
    let fo: FrontOpts = { expr: "smile", look: toBaby(p) };
    if (aww) fo = { expr: "smile_closed", headTilt: 8 * side, look: toBaby(p), gesture: { name: "chest", k: gestureK(f, S.F.everyone - 6, 9999), side: side, t } };
    else if (sighs) fo = { expr: "dazed", headTilt: -6, look: toGp(p) };
    else if (phones) fo = { expr: "grin", prop: "phone", screen: { mode: "rec" }, gesture: held(clamp01((f - S.PHONES0) / 8), sideOf(p, S.BABY_B)), look: toBaby(p) };
    else if (line === 7 && f >= S.F.dozes8) fo = { expr: "neutral", look: toGp(p) };
    else if (line === 9 && f >= S.F.beams - 2) fo = { expr: "laugh", look: toGp(p), gesture: clap(1, 1) };
    else if (line === 10) fo = { expr: "smile_closed", look: toBaby(p) };
    seated(out, cam, who, p, fo);
    if (aww && f >= S.F.aww - 4) emo(out, cam, h, "hearts", t + seed, 0.9);
    if (sighs) sighAt(out, cam, h, f, S.F.sighs6 - 2 + seed * 3);
    if (phones && f >= S.F.phones) { const u = ((f - S.F.phones + seed * 4) % 10) / 10; near(out, cam, h, 0.32 * sideOf(p, S.BABY_B), -0.2, `flash${q(u, 10)}`, 300, 300, 0.3, 0.3, (pp) => fxFlash(pp, q(u, 10)), true); }
  };
  parent(MOM_W, S.MOM_B, mh, 1, 0); parent(DAD_W, S.DAD_B, dh, -1, 1);
  if (aww) word(out, cam, mh, 0.45, 0.35, f, S.F.aww - 2, "AWW!", 0.5, 26);
  // ---- Grandpa ----
  let gfo: FrontOpts = { expr: "neutral", look: 0.3 };
  let gw = GP_W;
  const asleep = (line === 7 && f >= S.F.dozes8) || line === 8 || (line === 9 && f < S.F.grandpa10 + 4);
  if (line === 4) gfo = { expr: "neutral", look: toBaby(S.GP_B) };
  else if (line === 5) {
    // the peas slip off his spoon: shock, then embarrassed under the table's sighs (blushing, eyes down)
    gfo = f < S.PEAS6 ? { expr: "neutral", gesture: { name: "palm", k: 0.9, side: 1, t } } : { expr: f < S.PEAS6 + 12 ? "shock" : "pained", headTilt: f >= S.PEAS6 + 12 ? -7 : 0, look: -0.4, gesture: { name: "palm", k: Math.max(0, 0.9 - (f - S.PEAS6) / 12), side: 1, t } };
    if (f >= S.PEAS6 + 12) gw = GP_RED;
  }
  else if (asleep) gfo = { expr: "neutral", blink: 1, headTilt: 16 + 2 * Math.sin(t * 2) };
  else if (line === 9) {
    // woken by the clapping: a start, then embarrassed to be cheered at the table (no smile yet)
    gfo = { expr: f < S.F.beams ? "shock" : "nervous", headTilt: f >= S.F.beams ? -5 : 0, look: f < S.F.beams ? 0.6 * sideOf(S.GP_B, S.KID_B) : -0.4 };
    if (f >= S.F.beams) gw = GP_RED;
  }
  else if (line === 6) gfo = { expr: "neutral", look: toBaby(S.GP_B) };
  seated(out, cam, gw, S.GP_B, gfo);
  if (line === 5 && f >= S.PEAS6 && f < S.PEAS6 + 24) card(out, `peas6${q((f - S.PEAS6) / 24, 24)}`, 400, 400, [S.GP_B[0] + 0.12, 0.88, S.GP_B[2] + 0.62], 0.3, 0.3, (p) => peas(p, q((f - S.PEAS6) / 24, 24), 9));
  if (line === 5 && f >= S.PEAS6 + 10) emo(out, cam, gh, "sweat", t);
  if (asleep) emo(out, cam, gh, "zzz", t + 0.3, 0.9);
  if (line === 9 && f >= S.F.beams) emo(out, cam, gh, "sweat", t);
  // ---- KC peeks out from behind the curtain while Grandpa dozes (one cameo, 1.3 s) ----
  if (f >= S.KC0 && f < S.KC1) { const u = (f - S.KC0) / (S.KC1 - S.KC0); kc(out, cam, S.KC_B, { pose: "peek", expr: u < 0.55 ? "grin" : "wink" }, 0.5); }
  // ---- the brother (front right) ----
  let rfo: FrontOpts = { expr: "neutral", look: toGp(S.BRO_B) };
  if (line === 4) rfo = aww ? { expr: "smile_closed", look: toBaby(S.BRO_B) } : { expr: "neutral", look: toBaby(S.BRO_B) };
  else if (line === 5) rfo = sighs ? { expr: "dazed", headTilt: -8, look: toGp(S.BRO_B) } : { expr: "stern", look: toGp(S.BRO_B) };
  else if (line === 6) rfo = phones ? { expr: "grin", prop: "phone", screen: { mode: "rec" }, gesture: held(clamp01((f - S.PHONES0 - 4) / 8), sideOf(S.BRO_B, S.BABY_B)), look: toBaby(S.BRO_B) } : { expr: "smile", look: toBaby(S.BRO_B) };
  else if (line === 7) {
    const roll = f >= S.F.rolls - 4;
    rfo = roll ? { expr: "stern", headTilt: -12, look: 0, gesture: { name: "cross", k: gestureK(f, S.F.rolls - 6, 9999), t } } : { expr: "neutral", look: toGp(S.BRO_B) };
  } else if (line === 8) {
    // "Somebody wake him up." (thumb at Grandpa)
    rfo = { expr: "stern", talk: talkOf(S.WAKE), look: 0.6, gesture: gest(f, S.F.wake, S.F.up9 + 14, "point", sideOf(S.BRO_B, S.GP_B)) };
  } else if (line === 9) rfo = { expr: f >= S.F.beams ? "shock" : "stern", look: toGp(S.BRO_B) };
  else rfo = { expr: "smile", look: toBaby(S.BRO_B) };
  seated(out, cam, BRO_W, S.BRO_B, rfo);
  if (sighs) sighAt(out, cam, bh, f, S.F.sighs6 + 2);
  if (sighs) word(out, cam, gh, -0.5, 0.45, f, S.F.sighs6, "SIGH...", 0.5, 26);
  if (line === 7 && f >= S.F.rolls) emo(out, cam, bh, "anger", t);
  // ---- the kid at the left end: jumps up and claps louder (L10) ----
  if (line === 9) {
    const rk = clamp01((f - S.KIDUP0) / 12);
    const kfo: FrontOpts = { expr: rk < 1 ? "grin" : "laugh", gesture: rk < 1 ? undefined : clap(1, f >= S.F.louder ? 1.5 : 1.15), look: 0.6 * sideOf(S.KID_B, S.GP_B) };
    if (rk < 1) seated(out, cam, KID_W, S.KID_B, kfo, rk);
    else stand(out, cam, KID_W, [S.KID_B[0], hop(t, f >= S.F.louder ? 1.4 : 0.8), S.KID_B[2]], kfo);
    const kh = hcOf(S.KID_B, KID_W);
    word(out, cam, kh, 0.35, 0.3, f, S.F.claps, "CLAP!", 0.42, 18);
    word(out, cam, kh, -0.35, 0.4, f, S.F.louder, "CLAP!!", 0.5, 22);
  } else seated(out, cam, KID_W, S.KID_B, { expr: line === 4 && aww ? "laugh" : line === 5 && sighs ? "neutral" : "smile", look: line === 5 ? 0.5 : 0.7 });
};

// ---------------- the cover still: same mess, opposite reactions ----------------
const stageCover = (out: Stage, cam: CamInfo, t: number) => {
  const babyHead: V3 = [S.BABY_B[0], S.BABY_B[1] + S.HC_BABY_SIT, S.BABY_B[2]], gh = hcOf(S.GP_B, GP_W, true);
  // the baby: laughing, arms up, peas flying off her tray, hearts
  stand(out, cam, BABY_W, S.BABY_B, { mode: "sit", expr: "laugh", gesture: { name: "up", k: 0.85, t }, look: 0.2 }, { noShadow: true });
  card(out, "coverPeasBaby", 400, 400, [babyHead[0] + 0.05, babyHead[1] - 0.3, babyHead[2] + 0.26], 0.42, 0.42, (p) => peas(p, 0.62, 12));
  near(out, cam, babyHead, -0.2, 0.14, "coverHearts", 300, 300, 0.34, 0.34, (p) => fxHearts(p, 0.3));
  // Grandpa: the same peas on the table, blushing, eyes down, a sigh drifting over him
  seated(out, cam, GP_RED, S.GP_B, { expr: "pained", headTilt: -7, look: -0.5, gesture: { name: "palm", k: 0.5, side: 1, t } });
  card(out, "coverPeasGp", 400, 400, [S.GP_B[0] + 0.12, 0.88, S.GP_B[2] + 0.62], 0.32, 0.32, (p) => peas(p, 0.7, 9));
  near(out, cam, gh, 0.34, -0.08, "coverSigh", 300, 240, 0.5, 0.4, (p) => fxSigh(p, 0.22), true);
  emo(out, cam, gh, "sweat", 0.4, 1.1);
};

// ---------------- C: the brain cutaway (L11b-L12a) ----------------
const stageBrain = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const glow = S.glowK(f), dim = S.dimK(f), tq = q(t, 30);
  fixedCard(out, `brain${tq}|${q(glow, 30)}|${q(dim, 30)}`, 800, 1000, S.BRAIN.c, S.BRAIN.w, S.BRAIN.h, (p) => brainCut(p, tq, glow, dim), 0);
  // what the eye sees: the baby's portrait, then Grandpa's
  const old = f >= S.F.old12 - 2, popK = old ? clamp01((f - S.F.old12 + 2) / 6) : 1, sz = 0.6 + 0.4 * Math.sin(popK * Math.PI / 2);
  fixedCard(out, old ? "seenGp" : "seenBaby", 300, 380, S.SEEN, 0.62 * sz, 0.79 * sz, (p) => photoFrame(p, old ? "grandpa" : "baby", -2.1), 0);
  // the free treat: a cookie pops out of the reward centre and bobs
  if (f >= S.COOKIE0 && f < S.F.old12 + 4) {
    const u = clamp01((f - S.COOKIE0) / 10), c0 = S.brainAt(420, 470, 0.06), c1 = S.brainAt(420, 290, 0.06);
    const at: V3 = [c0[0], c0[1] + (c1[1] - c0[1]) * (1 - (1 - u) ** 3) + 0.03 * Math.sin(t * 6), c0[2]];
    card(out, `cookie${f >= S.F.treat + 6 ? 1 : 0}`, 300, 300, at, 0.6 * (0.5 + 0.5 * u), 0.6 * (0.5 + 0.5 * u), (p) => cookie(p, f >= S.F.treat + 6 ? 1 : 0));
    if (u >= 1) emo(out, cam, at, "sparkle", t, 1.4);
    word(out, cam, at, 0.4, 0.3, f, S.F.treat, "YUM!", 0.5, 22);
  }
};

// ---------------- D: the hallway (L12b-L14) ----------------
const stageHall = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const light = light2D(cam);
  // the mirror glass: his reflection ages, then fades as he steps away
  const ageK = q(S.smooth((f - S.AGE0) / (S.AGE1 - S.AGE0)), 24), presence = q(1 - S.smooth((f - S.PULL0) / 14), 12);
  if (line <= 11 || f < S.PULL1) fixedCard(out, `mirror${ageK}|${presence}|${q(t % 4, 6)}|${q(light, 4)}`, 500, 700, [S.MIRROR.c[0], S.MIRROR.c[1], S.MIRROR.c[2] + 0.04], S.MIRROR.w, S.MIRROR.h,
    (p) => mirrorFace(p, ageK, q(t % 4, 6), light, presence), 0);
  else fixedCard(out, "mirrorEmpty", 500, 700, [S.MIRROR.c[0], S.MIRROR.c[1], S.MIRROR.c[2] + 0.04], S.MIRROR.w, S.MIRROR.h, (p) => mirrorFace(p, 0, 0, light, 0), 0);
  const toMirror = (p: V3) => sideOf(p, [S.MIRROR.c[0], 0, S.MIRROR.c[2]]);
  if (line === 11) {
    if (f < S.PULL0) {
      const aged = f >= S.F.future - 4;
      stand(out, cam, BRO_W, S.BRO_D, { expr: aged ? "shock" : f >= S.AGE0 + 10 ? "nervous" : "neutral", look: 0.9 * toMirror(S.BRO_D), headTilt: aged ? -6 : 0 });
      if (aged) emo(out, cam, hcOf(S.BRO_D, BRO_W), "shock", t, 0.8);
    } else {
      const p = mover(out, cam, BRO_W, S.broBack, f, S.PULL0, S.PULL1, f < S.PULL1 ? { expr: "nervous", look: 0.8 * toMirror(S.BRO_D) } : { expr: "neutral", look: -0.6 * toMirror(S.BRO_D), gesture: gest(f, S.F.noticing, S.F.noticing + 20, "shrug") }, 0.55);
      if (f < S.PULL1) emo(out, cam, hcOf(p, BRO_W), "sweat", t);
    }
    return;
  }
  if (line === 12) {
    // he stands back and looks along the photo wall (baby -> Grandpa), thoughtful by "heading"
    stand(out, cam, BRO_W, S.BRO_D13, { expr: f >= S.F.heading - 4 ? "smile_closed" : "neutral", look: 0.8 * sideOf(S.BRO_D13, S.FRAMES[2].at), headTilt: f >= S.F.heading ? 4 : 0 });
    return;
  }
  // L14: back to the console, the drawer, the old photo
  const lifted = f >= S.LIFT0;
  const fo: FrontOpts = { expr: f >= S.F.first14 ? "smile_closed" : lifted ? "neutral" : f >= S.DRAWER0 ? "q" as Expr : "neutral", look: lifted ? 0 : -0.6,
    gesture: lifted ? { name: "cross", k: gestureK(f, S.LIFT0, 9999), t } : f >= S.DRAWER0 - 6 ? { name: "palm", k: gestureK(f, S.DRAWER0 - 6, S.LIFT0), side: -1, t } : undefined };
  if ((fo.expr as string) === "q") fo.expr = "nervous";
  const p = mover(out, cam, BRO_W, S.broTo14, f, S.SEG[13] - 8, S.F.finds + 4, fo, 0.6);
  const bh = hcOf(p, BRO_W);
  if (f >= S.DRAWER0 && !lifted) emo(out, cam, bh, "q", t);
  if (f >= S.F.first14) emo(out, cam, bh, "sparkle", t);
  if (f >= S.DRAWER0) {
    const u = S.smooth((f - S.LIFT0) / (S.LIFT1 - S.LIFT0));
    const a: V3 = [(S.CONSOLE.x0 + S.CONSOLE.x1) / 2, S.CONSOLE.h - 0.05, S.CONSOLE.z1 + 0.15], b: V3 = [p[0], 1.04, p[2] + 0.2];
    const at: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    const sz = 0.3 + 0.24 * u;
    if (u > 0.02) card(out, "oldPhoto", 700, 600, at, sz, sz * 0.857, (pp) => oldPhoto(pp, -2.1), -0.15 * (1 - u));
  }
};

export type { FrontOpts };
