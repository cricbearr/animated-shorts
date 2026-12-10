// The cast of "Why Phones Die in the Cold" as lit flat cards drawn with the shared rig (RETENTION.md 4d): the hero
// (orange puffer, hood up), his friend (teal parka, red cap) and once the mascot KC. Every standing card gets a layered
// idle (breathing, weight shift, lagging head, blinks; never a whole-card sway); quoted lines move the friend's mouth
// (talkShape from the words) with a gesture eased onto the stressed word; walks are locked to the distance (gait).
// The phones are the rig's "phone" prop (screen: percent / black / REC / map) and its "stash" (a lump under the
// jacket, or clamped in the armpit, with light leaking out and buzz marks). Props and effects are unlit cards:
// falling snow (three depth layers riding with the camera), cold breath, shivers, the ride thought bubble, snow caps
// piling on heads, the battery cutaway, the honey jar and stream, toast, the snow wave, word bursts.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxStars, Outfit, Expr, FrontOpts, SideOpts, Gesture, PhoneScreen, Stash } from "./toon";
import { fxSweat, fxShock, fxSparkle, fxAnger, fxSteam, fxQuestion, fxWord } from "./ftoon";
import { HERO, FRIEND, phoneCard, rideBubble, batteryCut, honeyJar, honeyStream, toast, snowfall, snowWave, snowCap, fxShiver, fxBreath, heatWaves } from "./stoon";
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
type Who = { seed: number; o: Outfit; okey: string; hy: number };
const HERO_W: Who = { seed: 13, o: HERO, okey: "hero", hy: S.HY };
const FRIEND_W: Who = { seed: 29, o: FRIEND, okey: "friend", hy: S.HY_T };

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
/** walk along a path with planted feet (gait); front view when the path runs toward / away from the lens */
const mover = (out: Stage, cam: CamInfo, who: Who, posAt: (f: number) => V3, f: number, f0: number, f1: number, expr: Expr, fo: FrontOpts = {}) => {
  const g = gait(posAt, f, f0, f1, { stride: 0.85 }), p = posAt(f);
  const v: V3 = [g.dir[0], 0, g.dir[1]];
  const toCam = tmp.set(cam.pos.x - p[0], 0, cam.pos.z - p[2]).normalize();
  const across = Math.abs(v[0] * cam.right.x + v[2] * cam.right.z), along = Math.abs(v[0] * toCam.x + v[2] * toCam.z);
  if (!g.moving || along > across * 1.4) stand(out, cam, who, p, { mode: g.moving ? "march" : "stand", phase: g.phase, amp: g.amp, expr, ...fo });
  else sideP(out, cam, who, p, v, { mode: g.mode, feet: g.feet, stride: 0.85, expr });
};
const Q_BRO: Word[] = S.BRO, Q_LUCKY: Word[] = S.LUCKY, Q_EGG: Word[] = S.EGG;
const talkOf = (line: Word[]) => talkShape(line, TNOW);
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => {
  const k = gestureK(f, f0 - 6, f1);
  return k ? { name, k, side, t: TNOW } : undefined;
};
const held = (k: number, side: -1 | 1 = 1, name: Gesture = "palm") => ({ name, k, side, t: TNOW });

// ---------------- effects ----------------
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * 0.12;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * 0.12;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * 0.12;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "shock" | "sparkle" | "anger" | "steam" | "stars" | "q" | "shiver" | "breath";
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
    case "shiver": near(out, cam, hc, 0, 0.0, `shiver${tq}`, 400, 300, 0.62 * s, 0.46 * s, (p) => fxShiver(p, tq)); break;
    case "breath": { const u = q((t * 0.8) % 1, 15); near(out, cam, hc, 0.24 * s, -0.12 * s, `breath${u}`, 300, 240, 0.34 * s, 0.27 * s, (p) => fxBreath(p, u), true); break; }
  }
};
/** cold breath puffs every ~1.3 s (each person on their own rhythm) */
const breathe = (out: Stage, cam: CamInfo, hc: V3, t: number, seed: number, s = 1) => {
  const ph = (t * 0.75 + hh(seed, 1)) % 1;
  if (ph < 0.62) emo(out, cam, hc, "breath", ph / 0.62, s);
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
/** falling snow: three soft layers riding with the camera (near flakes big and fast, far ones small and slow) */
const snowfallFx = (out: Stage, cam: CamInfo, t: number, alpha = 1) => {
  const tanH = Math.tan(((cam.fov ?? 50) * Math.PI) / 360);
  [[1.4, 1.0, 10, 0.42, 22], [3.0, 0.6, 9, 0.38, 48], [7.0, 0.35, 5, 0.25, 70]].forEach(([d, sp, sz, a, n], i) => {
    const h = 2 * d * tanH * 1.08, w = h * (1080 / 1920) * 1.08, off = q((t * sp * 0.45 + i * 0.37) % 1, 90);
    const c = cam.pos.clone().addScaledVector(cam.fwd, d);
    out.fx.push({ key: `snowL${i}|${off}|${q(alpha, 10)}`, cw: 540, ch: 960, draw: (p) => snowfall(p, 31 + i * 7, off, sz, n, a * alpha), x: c.x, y: c.y, z: c.z, w, h, soft: true, cam: true });
  });
};
/** snow caps on a head, growing with k (0..1) */
const capOn = (out: Stage, cam: CamInfo, who: Who, p: V3, k: number) => {
  if (k <= 0.02) return;
  near(out, cam, [p[0], p[1] + who.hy + 0.27, p[2]], 0, 0, `cap${q(k, 12)}`, 300, 160, 0.38, 0.2, (pp) => snowCap(pp, q(k, 12)));
};
// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const cover = id === 6, f = cover ? S.COVER_STAGE : f0, t = f / FPS, line = S.lineAt(f), place = S.placeOf(id);
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam;
  if (place === "A" || place === "B") snowfallFx(out, cam, f0 / FPS);
  if (place === "A") stageStop(out, cam, id, f, t, line);
  else if (place === "B") stageLake(out, cam, f, t, line);
  else if (place === "C") stageCell(out, cam, f, t, line);
  else stageKitchen(out, cam, f, t, line);
  return out;
};

// ---------------- A: the bus stop (L1-L7, L16) ----------------
const stageStop = (out: Stage, cam: CamInfo, id: number, f: number, t: number, line: number) => {
  const H = S.HERO_A, M = S.FRIEND_A, toM = sideOf(H, M), toH = sideOf(M, H);
  const hc = hcOf(H), mc = hcOf(M, S.HY_T);
  breathe(out, cam, hc, t, 1); breathe(out, cam, mc, t, 2);
  if (id === 5) { stagePayoff(out, cam, f, t); return; }
  // snow caps: grow during "two minutes later" (L5) and stay until we leave
  const capK = line < 4 ? 0 : clamp01((f - S.SNOW0) / (S.SNOW1 - S.SNOW0));
  capOn(out, cam, HERO_W, H, capK); capOn(out, cam, FRIEND_W, M, capK);
  // ---- the hero ----
  let hfo: FrontOpts = { expr: "neutral", facing: 0 };
  if (line === 0) {
    if (f < S.STUFF0) {
      const dead = f >= S.DEAD1;
      // pleased with his 40 % (shivering) -> the screen dies: a big jolt of shock (head snaps back) -> frustrated
      const jolt = dead && f < S.DEAD1 + 16, k = dead ? Math.exp(-(f - S.DEAD1) / 5) : 0;
      hfo = { expr: !dead ? "smile" : jolt ? "shock" : "pained", prop: "phone", screen: dead ? { mode: "dead" } : { mode: "on", pct: 40, glow: 0.4 }, gesture: held(1, toM),
        tilt: dead ? -5 * k : 1.6 * Math.sin(t * 40), headTilt: dead ? -9 * k + (jolt ? 0 : 3) : 0, look: dead ? 0.6 * toM : 0.5 * toM };
      if (!dead) emo(out, cam, hc, "shiver", t, 0.9);
      else if (jolt) emo(out, cam, hc, "shock", t, 0.85);
      else emo(out, cam, hc, "sweat", t);
    } else if (f < S.STUFF0 + 14) {
      // the hand brings the dead phone to his chest
      const k = clamp01((f - S.STUFF0) / 14);
      hfo = { expr: "stern", prop: "phone", screen: { mode: "dead" }, gesture: { name: k < 0.5 ? "palm" : "chest", k: k < 0.5 ? 1 - k : k, side: toM, t } };
    } else {
      const k = clamp01((f - S.STUFF0 - 14) / (S.STUFF1 - S.STUFF0 - 14));
      hfo = { expr: k < 1 ? "stern" : "sly", stash: { at: "chest", k }, gesture: f < S.STUFF1 + 8 ? { name: "chest", k: 1, side: toM, t } : { name: "cross", k: gestureK(f, S.STUFF1, 9999), t } };
      if (f >= S.STUFF1) emo(out, cam, hc, "sparkle", t);
    }
  } else if (line <= 4) {
    // L2-L5: arms hugging the phone under his jacket, calm, smug; the shirt buzzes in L5
    const buzz = line === 4 && f >= S.BUZZ0, pulse = buzz ? 0.5 + 0.5 * Math.sin(t * 20) : 0;
    const ex: Expr = line === 1 ? "sly" : line === 2 ? "smile_closed" : line === 3 ? "stern" : buzz ? (f >= F.buzzing ? "grin" : "shock") : "smile_closed";
    hfo = { expr: ex, stash: { at: "chest", k: 1, glow: buzz ? 0.4 + 0.5 * pulse : 0, buzz: buzz ? t : 0 }, gesture: { name: "cross", k: buzz ? 0.55 : 1, t }, look: line === 3 ? 0.8 * toM : 0, headTilt: line === 2 ? 4 : 0 };
    if (buzz) word(out, cam, [H[0], H[1] + 1.15, H[2]], 0.28, 0.1, f, F.buzzing - 2, "BZZZ!", 0.5, 26);
    if (line === 1 && f >= S.BUBBLE0 && f < S.BUBBLE1) {
      const u = (f - S.BUBBLE0) / 6, pop = u < 1 ? 0.6 + 0.4 * Math.sin(u * Math.PI / 2) + 0.12 * Math.sin(u * Math.PI) : 1;
      card(out, `bubble${q(t % 2, 30)}`, 420, 380, [H[0] + 0.42, H[1] + 2.06, H[2] + 0.1], 0.64 * pop, 0.58 * pop, (p) => rideBubble(p, q(t % 2, 30)));
    }
    if (line === 1 && f >= F.minus - 2 && f < F.minus + 24) emo(out, cam, hc, "shiver", t, 0.9);
  } else {
    // L6-L7: pulls it out, the screen flicks on at 39 %
    const k = clamp01((f - S.OUT6) / 8), on = f >= S.ON6;
    hfo = { expr: on ? "grin" : "smile", prop: "phone", screen: on ? { mode: "on", pct: 39, glow: Math.min(1, (f - S.ON6) / 6) } : { mode: "dead" }, gesture: held(k, toM), look: line === 6 ? 0.6 * toM : 0 };
    if (on && f < S.ON6 + 24) emo(out, cam, hc, "sparkle", t);
  }
  stand(out, cam, HERO_W, H, hfo);
  // ---- the friend ----
  let mfo: FrontOpts = { expr: "neutral", look: 0.6 * toH };
  if (line === 0) {
    mfo = { expr: f >= S.STUFF0 ? "nervous" : "neutral", look: 0.7 * toH, gesture: { name: "cross", k: 1, t }, tilt: 1.2 * Math.sin(t * 38 + 1) };
    if (f >= S.STUFF0 + 6) emo(out, cam, mc, "q", t);
  } else if (line === 1) {
    const laugh = f >= F.friend2 - 6;
    mfo = laugh ? { expr: "laugh", look: 0.6 * toH, tilt: 5 * Math.sin(t * 9), headTilt: 4 * Math.sin(t * 9 + 0.6), gesture: gest(f, F.losing, F.losing + 30, "point", toH) ?? { name: "hips", k: 0.8, t } }
      : { expr: "neutral", look: 0.6 * toH, gesture: { name: "cross", k: 1, t }, tilt: 1.2 * Math.sin(t * 38 + 1) };
  } else if (line === 2) {
    // "Bro, it's dead! Buy a new battery!"
    mfo = { expr: "grin", talk: talkOf(Q_BRO), look: f < F.buy - 4 ? 0.8 * toH : 0, gesture: gest(f, F.dead, F.buy - 4, "palm", toH) ?? gest(f, F.battery3, F.battery3 + 22, "point", toM) };
  } else if (line === 3) {
    // he hugs his own phone like a teddy bear, rocking, mocking him
    const mock = f >= F.mocking - 4;
    mfo = { expr: mock ? "sly" : "smile_closed", prop: "phone", screen: { mode: "on", pct: 82 }, gesture: { name: "cross", k: Math.min(1, gestureK(f, S.SEG[3] - 8, 9999)), t }, tilt: 5 * Math.sin(t * 4), headTilt: 7 * Math.sin(t * 4 + 0.5), look: mock ? 0.8 * toH : 0 };
    if (mock) emo(out, cam, mc, "sparkle", t + 0.3);
  } else if (line === 4) {
    const look = f >= F.buzzing + 4;
    mfo = { expr: look ? "shock" : "nervous", look: look ? 0.8 * toH : 0, gesture: { name: "cross", k: 1, t }, tilt: 2 * Math.sin(t * 40 + 1) };
    emo(out, cam, mc, look ? "q" : "shiver", t, 0.9);
  } else if (line === 5) {
    const roll = f >= F.rolls - 4;
    mfo = { expr: roll ? "stern" : "shock", look: roll ? 0 : 0.8 * toH, headTilt: roll ? -12 : 0, gesture: roll ? { name: "cross", k: gestureK(f, F.rolls - 6, 9999), t } : undefined };
    if (!roll && f >= S.ON6) emo(out, cam, mc, "shock", t, 0.7);
  } else {
    // "Lucky glitch."
    mfo = { expr: "sly", talk: talkOf(Q_LUCKY), look: 0.7 * toH, gesture: gest(f, F.lucky + 2, F.glitch + 18, "shrug") };
  }
  stand(out, cam, FRIEND_W, M, mfo);
};

// ---------------- A again: the payoff (L16) ----------------
const stagePayoff = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const H = S.HERO_A, M = S.FRIEND_A, toM = sideOf(H, M), toH = sideOf(M, H), hc = hcOf(H), mc = hcOf(M, S.HY_T);
  const wave = f >= S.WAVE0, wk = clamp01((f - S.WAVE0) / 10);
  // the friend: his phone at 50 %, dies; he looks round; quietly shoves it down his own shirt; the wave hits
  let mfo: FrontOpts;
  if (f < S.HIDE0) {
    const dead = f >= S.DEAD16, look = f >= S.LOOK16 ? Math.sin(((f - S.LOOK16) / 7) * Math.PI) : 0.6 * toH;
    mfo = { expr: dead ? (f < S.LOOK16 ? "shock" : "nervous") : "smile", prop: "phone", screen: dead ? { mode: "dead" } : { mode: "on", pct: 50, glow: 0.3 }, gesture: held(1, toM), look };
    if (dead && f < S.LOOK16 + 4) emo(out, cam, mc, "shock", t, 0.8);
    if (f >= S.LOOK16) emo(out, cam, mc, "sweat", t);
  } else if (f < S.HIDE0 + 10) {
    const k = clamp01((f - S.HIDE0) / 10);
    mfo = { expr: "whistle", prop: "phone", screen: { mode: "dead" }, gesture: { name: k < 0.5 ? "palm" : "chest", k: k < 0.5 ? 1 - k : k, side: toM, t } };
  } else {
    const k = clamp01((f - S.HIDE0 - 10) / (S.HIDE1 - S.HIDE0 - 10));
    mfo = { expr: wave ? "shock" : "whistle", stash: { at: "chest", k }, gesture: f < S.HIDE1 + 4 ? { name: "chest", k: 1, side: toM, t } : { name: "cross", k: gestureK(f, S.HIDE1, 9999), t }, look: wave ? 0 : -0.4 * toH };
  }
  stand(out, cam, FRIEND_W, M, mfo);
  // the hero: phone safe under his jacket, watching; a slow sly grin as the friend hides his
  const hfo: FrontOpts = { expr: wave ? "shock" : f >= S.HIDE1 - 6 ? "sly" : "smile", stash: { at: "chest", k: 1 }, gesture: { name: "cross", k: 1, t }, look: wave ? 0 : 0.8 * toM };
  stand(out, cam, HERO_W, H, hfo);
  if (f >= S.HIDE1 - 4 && !wave) emo(out, cam, hc, "sparkle", t);
  // the ride's snow wave buries them; caps pile on their heads
  if (wave) {
    const u = (f - S.WAVE0) / 26;
    card(out, `wave${q(Math.min(u, 1.2), 26)}`, 900, 520, [1.0, 1.0, -1.2], 3.8, 2.2, (p) => snowWave(p, q(Math.min(u, 1.2), 26)), 0, true);
    
    capOn(out, cam, HERO_W, H, wk); capOn(out, cam, FRIEND_W, M, wk);
    emo(out, cam, hc, "shock", t, 0.7); emo(out, cam, mc, "shock", t + 0.4, 0.7);
  }
};

// ---------------- B: the frozen lake (L8-L11) ----------------
const stageLake = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const H = S.HERO_L, M = S.FRIEND_L, toM = sideOf(H, M), toH = sideOf(M, H), hc = hcOf(H), mc = hcOf(M, S.HY_T);
  // KC skates by far out on the ice (one cameo, waving)
  if (f >= S.KC0 && f < S.KC1) {
    const u = (f - S.KC0) / (S.KC1 - S.KC0);
    kc(out, cam, [312 - 24 * u, 0.03, -15], { pose: "wave", expr: u < 0.6 ? "grin" : "wink" }, 0.9);
  }
  if (line === 7 && f < S.WALK1) {
    mover(out, cam, HERO_W, S.heroWalk, f, S.WALK0, S.WALK1, "smile");
    mover(out, cam, FRIEND_W, S.friendWalk, f, S.WALK0, S.WALK1 + 4, "neutral");
    const hp = S.heroWalk(f), mp = S.friendWalk(f);
    breathe(out, cam, hcOf(hp), t, 1); breathe(out, cam, hcOf(mp, S.HY_T), t, 2);
    return;
  }
  breathe(out, cam, hc, t, 1); breathe(out, cam, mc, t, 2);
  // ---- the hero ----
  let hfo: FrontOpts;
  if (line === 7) {
    const k = clamp01((f - S.LIFT8) / 8), dead = f >= S.DEAD8;
    const kk = dead ? Math.exp(-(f - S.DEAD8) / 5) : 0;
    hfo = { expr: !dead ? "smile" : f < S.DEAD8 + 16 ? "shock" : "pained", prop: "phone", screen: dead ? { mode: "dead" } : { mode: "map", glow: 0.3 }, gesture: held(k, toM), tilt: -5 * kk, headTilt: -9 * kk, look: 0.5 * toM };
    if (dead && f < S.DEAD8 + 16) emo(out, cam, hc, "shock", t, 0.85);
    else if (dead) emo(out, cam, hc, "sweat", t);
  } else if (line === 8 && f < S.PIT0 + 4) {
    hfo = { expr: "stern", prop: "phone", screen: { mode: "dead" }, gesture: held(1 - clamp01((f - S.PIT0) / 4), toM) };
  } else if (line <= 9 || f < S.BUZZ11) {
    // clamped in the armpit; L10 he rocks it like a hen on an egg
    hfo = { expr: line === 9 ? "pained" : "stern", stash: { at: "pit" }, tilt: line === 9 ? 3 * Math.sin(t * 7) : 0, headTilt: line === 9 ? 5 * Math.sin(t * 7 + 0.4) : 0, look: line === 8 ? 0 : -0.3 * toM };
  } else if (f < S.OUT11) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 20);
    hfo = { expr: "shock", stash: { at: "pit", glow: 0.5 + 0.5 * pulse, buzz: t } };
    word(out, cam, [H[0], 1.2, H[2]], 0.32, 0.2, f, F.buzzes - 2, "BZZZ!", 0.5, 24);
  } else {
    const k = clamp01((f - S.OUT11) / 8), on = f >= S.ON11;
    hfo = { expr: on ? "grin" : "shock", prop: "phone", screen: on ? { mode: "on", pct: 38, glow: Math.min(1, (f - S.ON11) / 5) } : { mode: "dead" }, gesture: held(k, toM) };
    if (on) { emo(out, cam, hc, "sparkle", t); word(out, cam, hc, 0.3, 0.45, f, F.pct38 - 2, "DING!", 0.5, 24); }
  }
  stand(out, cam, HERO_W, H, hfo);
  // ---- the friend ----
  let mfo: FrontOpts;
  if (line === 7) mfo = { expr: f >= S.DEAD8 ? "sly" : "neutral", look: 0.6 * toH };
  else if (line === 8) {
    const film = f >= S.FILM0, k = clamp01((f - S.FILM0) / 8);
    mfo = film ? { expr: "laugh", prop: "phone", screen: { mode: "rec" }, gesture: held(k, toH), tilt: 3 * Math.sin(t * 9), look: 0.7 * toH } : { expr: "laugh", look: 0.7 * toH, tilt: 4 * Math.sin(t * 9) };
  } else if (line === 9) {
    // "He's hatching his phone like an egg!"
    mfo = { expr: "laugh", talk: talkOf(Q_EGG), prop: "phone", screen: { mode: "rec" }, gesture: held(1, toH), tilt: 3 * Math.sin(t * 9), look: 0.7 * toH };
  } else {
    const shocked = f >= S.ON11 + 2;
    mfo = { expr: shocked ? "shock" : "laugh", prop: "phone", screen: { mode: "rec" }, gesture: held(shocked ? Math.max(0.3, 1 - (f - S.ON11 - 2) / 10) : 1, toH), look: 0.8 * toH };
    if (shocked) emo(out, cam, mc, "shock", t, 0.75);
  }
  stand(out, cam, FRIEND_W, M, mfo);
};

// ---------------- C: inside the battery (L12-L14a) ----------------
const stageCell = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const cold = S.coldK(f), needle = S.needleK(f), spark = S.sparkK(f);
  const pct = f >= F.phone13 - 4 ? 0 : null;
  const tq = q(t, 30);
  fixedCard(out, `cell${tq}|${q(cold, 30)}|${q(needle, 40)}|${pct}|${q(spark, 12)}`, 700, 1000, S.CUT.c, S.CUT.w, S.CUT.h, (p) => batteryCut(p, tq, cold, needle, pct, spark), 0);
  // the cold getting in: flakes drifting across the board
  if (cold > 0.05) snowfallFx(out, cam, t, cold * 0.8);
  // the two of them, tiny, at the foot of the cell like visitors at an exhibit
  const sc = 0.42, Hs: V3 = [S.CELL.x - 0.95, 0, 0.85], Ms: V3 = [S.CELL.x + 0.95, 0, 0.9];
  const shock = f >= F.drops - 2 && f < F.drops + 30, glowing = spark > 0.3;
  stand(out, cam, HERO_W, Hs, { expr: glowing ? "grin" : shock ? "shock" : cold > 0.5 ? "nervous" : "smile", stash: { at: "chest", k: 1 }, gesture: { name: glowing ? "up" : "cross", k: 1, t }, tilt: cold > 0.5 && !glowing ? 2 * Math.sin(t * 40) : 0 }, { scale: sc });
  stand(out, cam, FRIEND_W, Ms, { expr: glowing ? "shock" : shock ? "shock" : cold > 0.5 ? "nervous" : "neutral", gesture: gest(f, F.pushing, F.bits + 10, "point", -1) ?? { name: "cross", k: 1, t }, tilt: cold > 0.5 ? 2 * Math.sin(t * 38 + 1) : 0 }, { scale: sc });
  void line;
};

// ---------------- D: the kitchen (L14b-L15) ----------------
const stageKitchen = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const H = S.HERO_K, M = S.FRIEND_K, toM = sideOf(H, M), toH = sideOf(M, H), hc = hcOf(H), mc = hcOf(M, S.HY_T);
  const T = S.TOAST, hug = f >= S.HUG0, pour = f >= S.POUR0;
  const flow = pour ? clamp01((f - S.POUR0 - 4) / 10) : 0, puddle = pour ? clamp01((f - S.POUR0 - 10) / 14) : 0;
  card(out, `toast${q(puddle, 14)}`, 420, 260, [T[0], T[1] + 0.06, T[2] + 0.02], 0.36, 0.22, (p) => toast(p, q(puddle, 14)));
  if (!hug) {
    // the friend holds the frozen jar upside down over the toast and shakes it: nothing comes out
    const shake = f >= F.pour - 4 && f < F.jar + 4 ? 0.16 * Math.sin(t * 32) : 0;
    card(out, `jarUp${q(shake, 20)}`, 400, 520, [M[0] - 0.3, 1.62, M[2] - 0.2], 0.3, 0.39, (p) => honeyJar(p, 1, 0.12), Math.PI + shake);
    stand(out, cam, FRIEND_W, M, { expr: f >= F.jar - 2 ? "nervous" : "stern", gesture: held(1, toH, "up"), tilt: shake * 12, look: 0.5 * toH });
    if (f >= F.jar - 2) emo(out, cam, mc, "sweat", t);
    if (f >= F.pour - 4) word(out, cam, [M[0] - 0.3, 1.62, M[2] - 0.2], -0.3, 0.2, f, F.pour - 4, "SHAKE!", 0.42, 20);
    stand(out, cam, HERO_W, H, { expr: "smile", gesture: { name: "cross", k: 1, t }, look: 0.7 * toM });
  } else if (!pour) {
    // a little body heat: he hugs the jar to his chest
    card(out, `jarHug${q(t % 1, 10)}`, 400, 520, [H[0] + 0.02, 1.08, H[2] + 0.2], 0.26, 0.34, (p) => honeyJar(p, Math.max(0, 1 - (f - S.HUG0) / 18), 0));
    card(out, `heatHug${q(t % 1, 15)}`, 300, 420, [H[0], 1.35, H[2] + 0.25], 0.5, 0.7, (p) => heatWaves(p, q(t % 1, 15), 0.8), 0, true);
    stand(out, cam, HERO_W, H, { expr: "smile_closed", gesture: { name: "cross", k: 1, t }, headTilt: 4 * Math.sin(t * 3) });
    stand(out, cam, FRIEND_W, M, { expr: "nervous", look: 0.7 * toH, gesture: { name: "cross", k: 1, t } });
    emo(out, cam, mc, "q", t);
  } else {
    // ...and it flows again: tipped over the toast, a golden ribbon pours out
    const tip = -2.2 * clamp01((f - S.POUR0) / 6), J: V3 = [T[0] - 0.15, 1.27, H[2] - 0.06];
    card(out, "jarTip" + q(tip, 20), 400, 520, J, 0.28, 0.36, (p) => honeyJar(p, 0, 0), tip);
    if (flow > 0) card(out, `stream${q(t % 1, 12)}${q(flow, 10)}`, 160, 600, [T[0], (1.16 + T[1] + 0.05) / 2, H[2] - 0.1], 0.06, 1.16 - T[1] - 0.05, (p) => honeyStream(p, q(t % 1, 12), flow));
    stand(out, cam, HERO_W, H, { expr: "grin", gesture: held(1, toM), look: 0.6 * toM });
    stand(out, cam, FRIEND_W, M, { expr: f >= F.flows ? "relief_open" : "shock", look: 0.7 * toH, gesture: { name: "up", k: gestureK(f, F.flows - 4, 9999), t } });
    emo(out, cam, hc, "sparkle", t);
    if (f >= F.flows) emo(out, cam, mc, "shock", t, 0.7);
  }
  void line;
};

export type { PhoneScreen, Stash };
