// The cast of "Why Winter Mornings Feel So Cold" as lit flat cards: the sock guy, his roommate and (once) the mascot KC,
// all billboards (lying sleepers are cards rolled 90 deg with a fixed yaw). Each frame every card asks the pool for a
// drawing (key + draw), so identical drawings share one canvas. Effects (Zzz, sweat, steam, shock, ?, anger,
// sparkle, shiver, breath, word bursts) and props (the giant socks, hot water bottle, clocks, stopwatch, heater dial,
// thermometer, the inside-the-body cutaway, heat waves, flying socks) are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxStars, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { fxSweat, fxShock, fxQuestion, fxSparkle, fxAnger, fxSteam, fxWord } from "./ftoon";
import {
  HERO, MATE, MATE_HOOD, HERO_TEE, hot, frozen, sock, sockBall, hotWaterBottle, digitalClock, alarmClock, stopwatch,
  heaterDial, xrayBody, thermometer, veinFoot, heatWaves, trappedHeat, fxZzz, fxShiver, fxBreath,
} from "./stoon";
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
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; face?: boolean; fixed?: number; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; sun: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

let SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
let TNOW = 0;
let DAYLIKE = false;
const light2D = (cam: CamInfo) => {
  const sx = SUN.dot(cam.right), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

// ---------------- life: blinks ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

// ---------------- contact shadows ----------------
const CONTACT: [number, number, number] = [0.22, 0.22, 0.34];
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (DAYLIKE) {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT, k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- people ----------------
type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.0, z));
  const [w, h, k] = tier(d / (extra.scale ?? 1));
  // idle life: a slow breathing sway on every standing / seated card (lying cards pass their own)
  const sway = extra.roll ? 0 : 1.3 * Math.sin(TNOW * 2.3 + who.i * 1.7);
  const f2: FrontOpts = { ...fo, tilt: (fo.tilt ?? 0) + sway, light: light2D(cam), seed: who.i };
  return { key: `F|${who.okey}|${fkey(f2)}`, x, y, z, draw: (p: Pen) => bodyFront(p, who.o, f2), size: [w, h, k], ...extra };
};
const W = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
type HV = "pj" | "cold" | "tee" | "teehot";
const hero = (v: HV = "pj") => W(1, v === "cold" ? frozen(HERO) : v === "tee" ? HERO_TEE : v === "teehot" ? hot(HERO_TEE) : HERO, "hero" + v);
type MV = "" | "hood" | "hot" | "cold";
const mate = (v: MV = "") => W(2, v === "hood" ? MATE_HOOD : v === "hot" ? hot(MATE_HOOD) : v === "cold" ? frozen(MATE_HOOD) : MATE, "mate" + v);
const stand = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Partial<Place> = {}) => {
  out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "stand", ...fo }, extra));
  blob(out, p[0], p[1], p[2], extra.scale ?? 1);
};
const sit = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts) => out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "sit", ...fo }));
/** a sleeper lying head-left on the sock guy's bed: a front card rolled 90 deg, fixed yaw (faces +z) */
const lie = (out: Stage, cam: CamInfo, who: Who, fo: FrontOpts, shake = 0) =>
  out.places.push(person(cam, who, S.LIE.feetX, S.LIE.y + shake, S.LIE.z, { mode: "stand", ...fo }, { yaw: 0, roll: Math.PI / 2, scale: S.LIE.s, noShadow: true }));
/** side-view walker, dir +1 = toward screen-right */
const walker = (out: Stage, cam: CamInfo, who: Who, p: V3, phase: number, dir: number, expr: Expr, stride = 0.8) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.4, p[2]));
  const [w, h, k] = tier(d);
  const so: SideOpts = { phase: q(phase % 1, 12), expr, mode: "march", stride, light: light2D(cam), seed: who.i };
  out.places.push({ key: `S|${who.okey}|${fkey(so)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => bodySide(pp, who.o, so), size: [w, h, k], mirror: dir < 0 });
  blob(out, p[0], p[1], p[2]);
};

// ---------------- effects ----------------
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * 0.12;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * 0.12;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * 0.12;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "shock" | "q" | "sparkle" | "anger" | "steam" | "stars" | "zzz" | "shiver" | "breath";
const emo = (out: Stage, cam: CamInfo, hc: V3, kind: FxKind, t: number, s = 1) => {
  const tq = q(t % 1, 15);
  switch (kind) {
    case "sweat": { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.27 * s, 0.1 * s, `sweat${u}`, 200, 300, 0.12 * s, 0.18 * s, (p) => fxSweat(p, u)); break; }
    case "shock": near(out, cam, hc, 0, 0.02 * s, `shock${tq}`, 500, 500, 0.95 * s, 0.95 * s, (p) => fxShock(p, tq)); break;
    case "q": near(out, cam, hc, 0.22 * s, 0.42 * s, `q${tq}`, 240, 300, 0.22 * s, 0.28 * s, (p) => fxQuestion(p, tq)); break;
    case "sparkle": near(out, cam, hc, 0.3 * s, 0.16 * s, `spark${tq}`, 300, 300, 0.26 * s, 0.26 * s, (p) => fxSparkle(p, tq)); break;
    case "anger": near(out, cam, hc, -0.22 * s, 0.24 * s, `anger${tq}`, 260, 260, 0.17 * s, 0.17 * s, (p) => fxAnger(p, tq)); break;
    case "steam": { const u = q((t * 1.3) % 1, 15); near(out, cam, hc, 0, 0.36 * s, `steam${u}`, 300, 300, 0.5 * s, 0.5 * s, (p) => fxSteam(p, u), true); break; }
    case "stars": near(out, cam, hc, 0, 0.3 * s, `stars${tq}`, 420, 210, 0.5 * s, 0.25 * s, (p) => fxStars(p, tq)); break;
    case "zzz": { const u = q((t * 0.5) % 1, 20); near(out, cam, hc, 0.25 * s, 0.32 * s, `zzz${u}`, 300, 300, 0.45 * s, 0.45 * s, (p) => fxZzz(p, u)); break; }
    case "shiver": near(out, cam, hc, 0, 0.0, `shiver${tq}`, 400, 300, 0.62 * s, 0.46 * s, (p) => fxShiver(p, tq)); break;
    case "breath": { const u = q((t * 0.8) % 1, 15); near(out, cam, hc, 0.24 * s, -0.12 * s, `breath${u}`, 300, 240, 0.34 * s, 0.27 * s, (p) => fxBreath(p, u), true); break; }
  }
};
/** head centre of a standing / seated-on-bed card */
const hcOf = (p: V3, seated = false, dy = 0): V3 => [p[0], p[1] + (seated ? S.HSIT : S.HY) + dy, p[2]];
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, col = "#fff3b0", n = 8) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${col}${q(u, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
/** a camera-facing prop card standing at a point */
const card = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, face: true, rot, soft });
/** a card with a fixed yaw (faces +z for yaw 0): overlays that must stay registered with the set */
const fixedCard = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, fixed: 0, rot, soft });
const word = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, f: number, f0: number, text: string, w = 0.8, n = 22, col?: string) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  const uq = q(Math.min(1, u * 3), 8);
  near(out, cam, at, dx, dy, `word${text}${uq}`, 500, 400, w, w * 0.8, (p) => fxWord(p, uq, text, col));
};
const kc = (out: Stage, cam: CamInfo, p: V3, o: MascotOpts, scale: number) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.0, p[2]));
  const [w, h, k] = tier(d / scale);
  out.places.push({ key: `KC|${fkey(o)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => drawMascot(pp.g, o), size: [w, h, k], scale, noShadow: true });
};

// ---------------- recurring set pieces ----------------
/** the sock guy asleep, his socks poking out of the quilt; shake = tractor-snore bed rattle */
const sleeper = (out: Stage, cam: CamInfo, t: number, v: HV = "pj", zzz = true, shake = 0) => {
  lie(out, cam, hero(v), { expr: "smile_closed", blink: 1, tilt: 1.2 * Math.sin(t * 1.6) }, shake);
  if (zzz) emo(out, cam, S.HEAD_LIE, "zzz", t, 1.2);
};
/** the roommate sitting up in bed under the pile */
const inBed = (out: Stage, cam: CamInfo, t: number, v: MV, fo: FrontOpts) => sit(out, cam, mate(v), S.MB, { expr: "stern", blink: lidAt(t, 2), ...fo });
const clocks = (out: Stage, f: number, line: number, t: number) => {
  const ring = line === 7 && f >= S.RING && f < S.JUMP + 30 ? q(t, 30) : 0;
  card(out, `alarm${ring}${line >= 7 ? 5 : 0}`, 420, 460, [S.ALARM[0], S.ALARM[1] + 0.115, S.ALARM[2]], 0.21, 0.23, (p) => alarmClock(p, ring, line === 7 || line === 12 ? 5 : 11));
  if (line === 4) card(out, `stopwatch${q(clamp01((f - F.four + 20) / 20), 10)}`, 400, 470, [S.STOPWATCH[0] + 0.12, S.STOPWATCH[1] + 0.12, S.STOPWATCH[2] + 0.06], 0.18, 0.21, (p) => stopwatch(p, clamp01((f - F.four + 20) / 20)));
  const two = line === 5 && f >= F.two - 3;
  card(out, `clock2${two}`, 520, 280, [S.CLOCK2[0], S.CLOCK2[1] + 0.07, S.CLOCK2[2]], 0.24, 0.13, (p) => digitalClock(p, two ? "2:00" : "", two ? 1 : 0.2));
};

// ---------------- per frame ----------------
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, line = id === 10 ? 0 : S.lineAt(f), light = S.SHOTS[id - 1].light;
  DAYLIKE = light === "day"; SUN = cam.sun.clone().normalize(); TNOW = t;
  clocks(out, f, line, t);
  card(out, `dial${q(line === 6 ? S.dialK(f) : 0, 20)}`, 320, 320, S.DIAL, 0.13, 0.13, (p) => heaterDial(p, line === 6 ? S.dialK(f) : 0));
  switch (line) {
    case 0: case 1: case 2: {
      // L1-L3: the sock guy on the foot of his bed pulling the giant wool socks on, both hands on the cuff, tug by tug;
      // the roommate on his own bed
      const tug = (f0: number, f1: number) => { const u = clamp01((f - f0) / (f1 - f0)); return clamp01(0.1 + 0.9 * (u + 0.07 * Math.sin(u * Math.PI * 7))); };
      const k1 = line === 0 ? tug(-6, S.SOCK_ON) : 1, k2 = line === 2 ? tug(S.SEG[2] - 6, F.works - 6) : -1;
      const pulling = (line === 0 && k1 < 1) || (line === 2 && k2 < 1 && k2 >= 0);
      const yank = pulling ? Math.sin(t * 15) : 0;
      sit(out, cam, hero(), S.HS, {
        expr: line === 2 ? (f >= F.works - 2 ? "grin" : "smile") : "grin", tilt: pulling ? -9 - 3 * yank : 2 * Math.sin(t * 2.2),
        socks: [k1, k2], grab: line === 0 && k1 < 1 ? -1 : line === 2 && k2 >= 0 && k2 < 1 ? 1 : undefined, blink: lidAt(t, 1),
      });
      const hc = hcOf(S.HS, true);
      emo(out, cam, hc, "breath", t);
      if (line === 0 && f >= F.colder - 4) emo(out, cam, hc, "sparkle", t);
      if (line === 2 && f >= F.works - 4) emo(out, cam, hc, "sparkle", t);
      // the roommate: blanket-wrapped on the foot of his bed; finger at the temple on "lost it"; laughs in L3
      const mc = hcOf(S.ME, true);
      if (line === 1) {
        const lost = f >= F.lost - 2;
        sit(out, cam, mate(), S.ME, { expr: lost ? "smile" : "stern", hand: lost ? "head" : undefined, look: -0.8, blink: lidAt(t, 2) });
        if (lost) emo(out, cam, mc, "q", t);
        emo(out, cam, mc, "breath", t + 0.4);
      } else if (line === 2) {
        sit(out, cam, mate(), S.ME, { expr: "laugh", wave: 1, tilt: 6 * Math.sin(t * 9), look: -0.8, blink: 0 });
        word(out, cam, mc, 0.2, 0.55, f, F.socks3 - 2, "HA HA!", 0.6, 30);
        word(out, cam, mc, -0.1, 0.6, f, F.heat3 - 2, "HA HA!", 0.75, 28);
      } else sit(out, cam, mate(), S.ME, { expr: "stern", look: -0.8, blink: lidAt(t, 2) });
      break;
    }
    case 3: {
      // L4: three quilts drop on him one by one, the hood pops up, he goes red and sweats, wide awake
      const hood = f >= S.HOOD, red = f >= F.sweating - 3, awake = f >= F.awake4 - 2;
      const drop = S.QUILT_F.findIndex((q0) => f >= q0 && f < q0 + 8);
      inBed(out, cam, t, red ? "hot" : hood ? "hood" : "", { expr: awake ? "shock" : red ? "pained" : drop >= 0 ? "shock" : "nervous", blink: awake ? 0 : lidAt(t, 2) });
      const mc = hcOf(S.MB, true);
      S.QUILT_F.forEach((q0) => burst(out, f, q0 + 7, [S.MB[0], S.PILE.base + 0.4, S.PILE.z1 + 0.05], 0.55));
      burst(out, f, S.HOOD, add(mc, [0, 0.1, 0.1]), 0.7);
      if (drop >= 0) emo(out, cam, mc, "stars", t);
      if (red) { emo(out, cam, mc, "sweat", t); emo(out, cam, mc, "steam", t); }
      if (awake) emo(out, cam, mc, "shock", t, 0.8);
      break;
    }
    case 4: {
      // L5: meanwhile the sock guy is asleep in four minutes, snoring like a tractor; KC peeks out of the laundry basket
      const snore = f >= F.tractor - 2, shake = snore ? 0.012 * Math.sin(t * 70) : 0;
      sleeper(out, cam, t, "pj", true, shake);
      if (snore) word(out, cam, S.HEAD_LIE, 0.25, 0.42, f, F.tractor - 2, "BRRRM!", 0.6, 26);
      inBed(out, cam, t, "hot", { expr: "pained" });
      const kc0 = S.SEG[4] + 12, kc1 = kc0 + 36;
      if (f >= kc0 && f < kc1) {
        const u = (f - kc0) / (kc1 - kc0), rise = Math.min(1, u * 5, (1 - u) * 5);
        kc(out, cam, [S.BASKET[0], -0.62 + 0.42 * rise, S.BASKET[2] + 0.02], { pose: "peek", expr: u < 0.5 ? "grin" : "wink" }, 0.5);
      }
      break;
    }
    case 5: {
      // L6 night two: hugging the hot water bottle, still awake at 2:00
      inBed(out, cam, t, "hot", { expr: f >= F.awake6 - 2 ? "stern" : "pained", blink: lidAt(t, 2) });
      const mc = hcOf(S.MB, true);
      if (f >= S.BOTTLE) { card(out, `bottle${q(t % 1, 10)}`, 300, 400, [S.MB[0] + 0.32, 0.92, S.PILE.z1 + 0.05], 0.24, 0.32, (p) => hotWaterBottle(p, q(t % 1, 10)), -0.25); burst(out, f, S.BOTTLE, [S.MB[0] + 0.32, 0.95, S.PILE.z1 + 0.1], 0.5); }
      emo(out, cam, mc, "sweat", t);
      if (f >= F.awake6 - 2) { emo(out, cam, mc, "anger", t); emo(out, cam, mc, "steam", t + 0.3); }
      sleeper(out, cam, t);
      break;
    }
    case 6: {
      // L7 night three: he cranks the heater to MAX; the sock guy is out cold first
      const k = S.dialK(f);
      stand(out, cam, mate("hot"), S.MH, { expr: k > 0.9 ? "grin" : "stern", wave: 0.45, tilt: -8, blink: lidAt(t, 2) });
      const mc = hcOf(S.MH);
      emo(out, cam, mc, "sweat", t);
      if (k > 0.9) { emo(out, cam, mc, "steam", t); card(out, `heatH${q(t % 1, 15)}`, 300, 420, [-0.07, 1.05, S.HEATER.z1 + 0.15], 0.6, 0.84, (p) => heatWaves(p, q(t % 1, 15), Math.min(1, k)), 0, true); }
      burst(out, f, F.max, [S.DIAL[0], S.DIAL[1], S.DIAL[2] + 0.05], 0.3, "#ffb070", 8);
      sleeper(out, cam, t);
      if (f >= F.out - 4) emo(out, cam, S.HEAD_LIE, "stars", t, 0.9);
      break;
    }
    case 7: {
      // L8 5:00: the alarm rings, he leaps out, the room bites like ice
      if (f < S.JUMP) { sleeper(out, cam, t, "cold", false); word(out, cam, [S.ALARM[0], S.ALARM[1] + 0.12, S.ALARM[2]], 0.12, 0.18, f, S.RING, "RING!", 0.3, 30); }
      else {
        const hc = hcOf(S.HERO_UP);
        stand(out, cam, hero("cold"), S.HERO_UP, { expr: f >= F.bites - 2 ? "nervous" : "shock", hand: "shrug", tilt: 3 * Math.sin(t * 40), blink: lidAt(t, 1) });
        emo(out, cam, hc, "shiver", t); emo(out, cam, hc, "breath", t);
        if (f < S.JUMP + 10) emo(out, cam, hc, "shock", t);
        stand(out, cam, mate("cold"), S.MS, { expr: "nervous", hand: "shrug", tilt: 3 * Math.sin(t * 38 + 1), blink: lidAt(t, 2) });
        emo(out, cam, hcOf(S.MS), "shiver", t + 0.2);
      }
      break;
    }
    case 8: {
      // L9 "Why is it colder in the morning?"
      const mc = hcOf(S.MS);
      stand(out, cam, mate("cold"), S.MS, { expr: "shock", wave: 1, tilt: 3 * Math.sin(t * 38), blink: 0 });
      emo(out, cam, mc, "shiver", t); emo(out, cam, mc, "breath", t);
      emo(out, cam, mc, "q", t);
      word(out, cam, mc, -0.15, 0.55, f, F.why - 2, "WHY?!", 0.6, 30);
      stand(out, cam, hero("cold"), S.HERO_UP, { expr: "nervous", hand: "shrug", tilt: 3 * Math.sin(t * 40), blink: lidAt(t, 1) });
      break;
    }
    case 9: case 10: {
      if (id === 6) {
        // L11b the car: hot driver, the window rolls down, the heat pours out, relief
        const rolled = f >= S.ROLL0 + 8;
        sit(out, cam, hero(rolled ? "tee" : "teehot"), S.DRIVER, { expr: rolled ? "relief" : "pained", blink: lidAt(t, 1) });
        const hc = hcOf(S.DRIVER, true);
        if (!rolled) emo(out, cam, hc, "sweat", t);
        else emo(out, cam, hc, "sparkle", t);
        const k = clamp01((f - S.ROLL0) / 10) * (1 - clamp01((f - S.ROLL0 - 40) / 20));
        if (k > 0) card(out, `carHeat${q(t % 1, 15)}${q(k, 6)}`, 300, 420, [S.CAR[0] + 0.25, 1.75, 1.0], 0.9, 1.26, (p) => heatWaves(p, q(t % 1, 15), k), 0, true);
        break;
      }
      // L10-L11a: the inside view of the sleeper (core cools, heat leaves through the feet), the vessels in the sock open wide
      sleeper(out, cam, t, "pj", line === 9 && f < S.XRAY0);
      const xa = clamp01((f - S.XRAY0) / 10);
      const cool = clamp01((f - S.COOL0) / (S.COOL1 - S.COOL0)) * 0.6, flow = clamp01((f - S.FLOW0) / 12);
      if (xa > 0) {
        const tq = q(t % 1, 20);
        fixedCard(out, `xray${q(cool, 20)}${q(flow, 6)}${tq}${q(xa, 5)}`, 1000, 420, [(S.LIE.feetX + S.HEAD_LIE[0] - 0.2) / 2, S.LIE.y + 0.02, -2.42], 1.95, 0.82, (p) => { p.g.globalAlpha = xa; xrayBody(p, cool, flow, tq); p.g.globalAlpha = 1; });
        card(out, `thermo${q(1 - cool * 0.75, 30)}`, 220, 640, S.THERMO, 0.2, 0.58, (p) => thermometer(p, 1 - cool * 0.75, cool * 0.6));
      }
      if (line === 10) {
        const wide = clamp01((f - S.WIDE0) / (S.WIDE1 - S.WIDE0));
        fixedCard(out, `vein${q(wide, 12)}${q(t % 1, 15)}`, 420, 420, [S.LIE.feetX + 0.02, S.LIE.y + 0.1, -2.41], 0.42, 0.42, (p) => veinFoot(p, wide, q(t % 1, 15)), Math.PI / 2);
        card(out, `sockHeat${q(t % 1, 15)}`, 300, 420, [S.LIE.feetX + 0.05, S.LIE.y + 0.5, -2.5], 0.5, 0.7, (p) => heatWaves(p, q(t % 1, 15), wide), 0, true);
      }
      break;
    }
    case 11: {
      // L12 three blankets just trap it in: heat bounces back under the pile
      inBed(out, cam, t, "hot", { expr: "pained", blink: lidAt(t, 2) });
      const mc = hcOf(S.MB, true);
      emo(out, cam, mc, "sweat", t); emo(out, cam, mc, "steam", t + 0.2);
      if (f >= F.trap - 2) emo(out, cam, mc, "anger", t);
      fixedCard(out, `trapped${q(t % 1, 20)}`, 700, 360, [(S.PILE.x0 + S.PILE.x1) / 2, S.PILE.base + 0.12, S.PILE.z1 + 0.04], 1.2, 0.6, (p) => trappedHeat(p, q(t % 1, 20)));
      sleeper(out, cam, t);
      break;
    }
    case 12: {
      // L13 dawn: the core at its coldest (thermometer bottoms out) right as the blanket comes off
      const lvl = 0.55 - 0.55 * clamp01((f - S.DROP2) / (S.BOTTOM - S.DROP2)), flash = f >= S.BOTTOM && f < S.BOTTOM + 12 ? q((f - S.BOTTOM) / 12, 12) : 0;
      const shiver = f >= S.BOTTOM ? 0.07 * Math.sin(t * 34) * Math.max(0.25, Math.exp(-(f - S.BOTTOM) / 25)) : 0;
      card(out, `thermoD${q(lvl, 30)}${flash}`, 220, 640, S.THERMO, 0.2, 0.58, (p) => thermometer(p, lvl, 1, flash), q(shiver, 60));
      if (f >= S.BOTTOM) near(out, cam, [S.THERMO[0], S.THERMO[1] + 0.05, S.THERMO[2]], 0, 0, `thermoShiv${q(t % 1, 15)}`, 400, 300, 0.36, 0.27, (p) => fxShiver(p, q(t % 1, 15)));
      burst(out, f, S.BOTTOM, [S.THERMO[0], S.THERMO[1] - 0.25, S.THERMO[2] + 0.05], 0.4, "#cfe6ff");
      if (f < S.YANKOFF - 2) sleeper(out, cam, t, "cold", false);
      else {
        const hc = hcOf(S.HERO_UP);
        stand(out, cam, hero("cold"), S.HERO_UP, { expr: f >= F.off - 2 ? "nervous" : "shock", hand: "shrug", tilt: 3 * Math.sin(t * 40), blink: lidAt(t, 1) });
        emo(out, cam, hc, "shiver", t); emo(out, cam, hc, "breath", t);
        if (f < S.YANKOFF + 12) emo(out, cam, hc, "shock", t);
        const u = (f - S.YANKOFF) / FPS;
        void u;
      }
      inBed(out, cam, t, "cold", { expr: "dazed" });
      break;
    }
    case 13: {
      // L14 he tiptoes past the sleeping sock guy, gulps at SOCKS – DO NOT TOUCH, yanks the drawer: a sock explosion
      sleeper(out, cam, t);
      const DR: V3 = [-4.05, 0, -2.42];
      if (f < F.swallows - 4) walker(out, cam, mate("hood"), S.sneakAt(f), t * 1.1, -1, "whistle", 0.45);
      else {
        const opened = f >= S.OPEN;
        stand(out, cam, mate("hood"), DR, { expr: opened ? "laugh" : f >= F.pride - 2 ? "nervous" : "whistle", wave: opened ? 1 : undefined, tilt: opened ? 6 * Math.sin(t * 10) : 0, blink: lidAt(t, 2) });
        const mc = hcOf(DR);
        if (!opened) { emo(out, cam, mc, "sweat", t); word(out, cam, mc, 0.25, 0.5, f, F.pride - 3, "GULP!", 0.45, 22); }
        else {
          emo(out, cam, mc, "sparkle", t);
          near(out, cam, mc, 0.42, 0.32, "heldPair", 260, 200, 0.24, 0.18, (p) => sockBall(p, 0));
          burst(out, f, S.OPEN, [-4.4, 1.05, -2.5], 1.3, "#fff3b0", 10);
          // the sock explosion: 26 socks and rolled pairs fly out of the drawer, tumble and fall
          for (let i = 0; i < 26; i++) {
            const u = (f - S.OPEN) / FPS - 0.02 * (i % 5);
            if (u < 0) continue;
            const ang = -0.9 + 1.8 * hh(i, 3), sp = 1.6 + 2.2 * hh(i, 5), vy = 2.6 + 2.2 * hh(i, 7);
            const x = Math.max(-4.85, -4.4 + (0.15 + Math.sin(ang)) * sp * u * 0.8), z = -2.75 + Math.cos(ang) * sp * u * 0.55 + 0.25, y = Math.max(0.05, 0.95 + vy * u - 4.9 * u * u);
            const ball = i % 3 === 0, spin = q((hh(i, 9) - 0.5) * 14 * u, 8);
            if (ball) card(out, "pair" + (i % 2), 260, 200, [x, y, z], 0.18, 0.14, (p) => sockBall(p, i), spin);
            else card(out, `fly${i % 4}`, 300, 520, [x, y, z], 0.16, 0.28, (p) => sock(p, 0, i % 4), spin);
          }
        }
      }
      break;
    }
  }
  return out;
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
void fxShock;
