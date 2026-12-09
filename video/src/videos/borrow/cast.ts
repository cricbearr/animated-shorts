// The cast of "Never Lend Anything in This Society" as lit flat cards drawn with the shared rig (RETENTION.md 4d): the
// schemer, the secretary, the shopkeeper (src/shared/society/cast.ts), the neighbours (the aunty, the uncle, the kid, the
// crowd), and once the mascot KC. Every standing card gets a layered idle (breathing, weight shift, lagging head,
// blinks; never a whole-card sway), quoted lines move the mouth (talkShape from the words) with a gesture eased onto
// the stressed word, walks and runs are locked to the distance (gait), and a sit <-> stand change goes through the
// rig's in-between poses. Props and effects are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxStars, fxPuff, Outfit, Expr, FrontOpts, SideOpts, Gesture } from "./toon";
import { fxSweat, fxShock, fxSparkle, fxAnger, fxSteam, fxBulb, fxWord } from "./ftoon";
import { sugarCup, sugarSack, sugarSpray, reachArm, rupee, cashBox, plasticChair, notice, scooter, balloon, balloonCloud, waterSpill, neighbour, AUNTY, UNCLE, KIDDO, purple } from "./stoon";
import { talkShape, gestureK, gait, idle, Word } from "../../shared/actor/acting";
import { SCHEMER, SECRETARY, SHOPKEEPER } from "../../shared/society/cast";
import { drawMascot, MascotOpts } from "../../shared/mascot";
import * as S from "./story";
import { FPS, V3, F, clamp01 } from "./story";
import * as L from "./layout";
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
let CAM: CamInfo | null = null;
const light2D = (cam: CamInfo) => {
  const sx = SUN.dot(cam.right), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
/** -1 / 1: which side of the screen `to` is from `from` (for facing, eyes and the gesturing arm) */
const sideOf = (from: V3, to: V3): -1 | 1 => (CAM && (to[0] - from[0]) * CAM.right.x + (to[2] - from[2]) * CAM.right.z < 0 ? -1 : 1);

// ---------------- contact shadows (day: a sun-direction tail + a tight contact blob) ----------------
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
const W = (seed: number, o: Outfit, okey: string): Who => ({ seed, o, okey });
const HERO = W(SCHEMER.seed, SCHEMER.outfit, "sch"), SEC = W(SECRETARY.seed, SECRETARY.outfit, "sec"), LALA = W(SHOPKEEPER.seed, SHOPKEEPER.outfit, "lala");
const SEC_PURPLE = W(SECRETARY.seed, purple(SECRETARY.outfit), "secP");
const AUNT = W(41, AUNTY, "aunty"), UNC = W(43, UNCLE, "uncle"), KIDW = W(47, KIDDO, "kid");
const NB = (v: number) => W(100 + v, neighbour(v), "nb" + v);

/** a front card with the layered idle (RETENTION.md 4d: breathing, weight shift, lagging head, blinks; no card sway) */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.0, z));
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
/** a side-view mover: `feet` from gait() (planted steps) or a crowd phase; faces the way it moves on screen */
const sideP = (out: Stage, cam: CamInfo, who: Who, p: V3, vel: V3, so: SideOpts, extra: Partial<Place> = {}) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.4, p[2]));
  const [w, h, k] = tier(d / (extra.scale ?? 1));
  const s2: SideOpts = { ...so, light: light2D(cam), seed: who.seed };
  const right = vel[0] * cam.right.x + vel[2] * cam.right.z >= 0;
  out.places.push({ key: `S|${who.okey}|${fkey(s2)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => bodySide(pp, who.o, s2), size: [w, h, k], mirror: !right, ...extra });
  blob(out, p[0], p[1], p[2], extra.scale ?? 1);
};
/** walk / run along a path with planted feet (gait); front view when the path runs toward / away from the lens */
const mover = (out: Stage, cam: CamInfo, who: Who, posAt: (f: number) => V3, f: number, f0: number, f1: number, expr: Expr, opts: { run?: boolean; stride?: number } = {}) => {
  const g = gait(posAt, f, f0, f1, { run: opts.run, stride: opts.stride ?? 0.85 }), p = posAt(f);
  const v: V3 = [g.dir[0], 0, g.dir[1]];
  const toCam = tmp.set(cam.pos.x - p[0], 0, cam.pos.z - p[2]).normalize();
  const across = Math.abs(v[0] * cam.right.x + v[2] * cam.right.z), along = Math.abs(v[0] * toCam.x + v[2] * toCam.z);
  if (!g.moving || along > across * 1.4) stand(out, cam, who, p, { mode: g.moving ? "march" : "stand", phase: g.phase, amp: g.amp, expr, tilt: g.mode === "run" && g.moving ? -5 : 0 });
  else sideP(out, cam, who, p, v, { mode: g.mode, feet: g.feet, stride: opts.stride ?? 0.85, expr });
};
const talkOf = (line: Word[]) => talkShape(line, TNOW);

// ---------------- effects ----------------
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * 0.12;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * 0.12;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * 0.12;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "shock" | "sparkle" | "anger" | "steam" | "stars" | "bulb";
const emo = (out: Stage, cam: CamInfo, hc: V3, kind: FxKind, t: number, s = 1) => {
  const tq = q(t % 1, 15);
  switch (kind) {
    case "sweat": { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.27 * s, 0.1 * s, `sweat${u}`, 200, 300, 0.12 * s, 0.18 * s, (p) => fxSweat(p, u)); break; }
    case "shock": near(out, cam, hc, 0, 0.02 * s, `shock${tq}`, 500, 500, 0.95 * s, 0.95 * s, (p) => fxShock(p, tq)); break;
    case "sparkle": near(out, cam, hc, 0.3 * s, 0.16 * s, `spark${tq}`, 300, 300, 0.26 * s, 0.26 * s, (p) => fxSparkle(p, tq)); break;
    case "anger": near(out, cam, hc, -0.22 * s, 0.24 * s, `anger${tq}`, 260, 260, 0.17 * s, 0.17 * s, (p) => fxAnger(p, tq)); break;
    case "steam": { const u = q((t * 1.3) % 1, 15); near(out, cam, hc, 0, 0.36 * s, `steam${u}`, 300, 300, 0.5 * s, 0.5 * s, (p) => fxSteam(p, u), true); break; }
    case "stars": near(out, cam, hc, 0, 0.3 * s, `stars${tq}`, 420, 210, 0.5 * s, 0.25 * s, (p) => fxStars(p, tq)); break;
    case "bulb": near(out, cam, hc, 0.05 * s, 0.5 * s, `bulb${tq}`, 300, 320, 0.36 * s, 0.38 * s, (p) => fxBulb(p, tq)); break;
  }
};
const hcOf = (p: V3, hy = S.HY): V3 => [p[0], p[1] + hy, p[2]];
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, col = "#fff3b0", n = 8) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${col}${q(u, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
/** a camera-facing prop card (rotates about y only); negative w mirrors it */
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
const puff = (out: Stage, at: V3, t: number, s = 1) => {
  const u = q(t % 1, 12);
  card(out, `puff${u}`, 300, 300, [at[0], at[1] + 0.25 * s, at[2]], 0.9 * s, 0.9 * s, (p) => fxPuff(p, u), 0, true);
};
const kc = (out: Stage, cam: CamInfo, p: V3, o: MascotOpts, scale: number) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.0, p[2]));
  const [w, h, k] = tier(d / scale);
  out.places.push({ key: `KC|${fkey(o)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => drawMascot(pp.g, o), size: [w, h, k], scale, noShadow: true });
};
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => {
  const k = gestureK(f, f0 - 6, f1);
  return k ? { name, k, side, t: TNOW } : undefined;
};

// ---------------- recurring background life ----------------
/** the gossip aunty on the second-floor gallery and the tea stall man: always somewhere in frame, never acting for the camera */
const backgroundLife = (out: Stage, cam: CamInfo, line: number, f: number) => {
  const t = TNOW;
  if (line !== 2 && line !== 3) stand(out, cam, NB(2), [4.6, L.galY(2), L.YARD.z0 + 0.8], { expr: line >= 4 ? "smile" : "neutral", look: -0.6, gesture: line === 6 ? gest(f, F.le1, F.lo2 + 10, "chest", 1) : undefined });
  if (line < 13) {
    stand(out, cam, NB(10), [L.TEA[0] + 0.1, 0, L.TEA[2] - 0.75], { expr: "neutral", look: -0.5 });
    card(out, `chai${q(t % 1, 12)}`, 300, 300, [L.TEA[0] - 0.35, 1.55, L.TEA[2]], 0.5, 0.5, (p) => fxSteam(p, q(t % 1, 12)), 0, true);
  }
  // the shopkeeper behind his counter whenever we are not at the shop
  if (line >= 4 && line < 12) stand(out, cam, LALA, S.SHOP_LALA, { expr: line >= 4 && line < 6 ? "pained" : "neutral", look: 0.8 }, { noShadow: true });
};

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const cover = id === 7, f = cover ? S.SEG[6] + 2 : f0, t = f / FPS, line = S.lineAt(f);
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam;
  backgroundLife(out, cam, line, f);
  // the NO LENDING notices stay on the ground-floor doors from L6 until the doors burst open (L12)
  if (line >= 5 && line < 11) S.NAIL_DOORS.forEach((x, i) => {
    const at = S.NAIL0 + i * 7;
    if (f < at) return;
    const pop = f < at + 6 ? 1 + 0.25 * Math.sin(((f - at) / 6) * Math.PI) : 1;
    fixedCard(out, "notice", 400, 520, [x, 1.5, L.YARD.z0 + 0.09], 0.42 * pop, 0.55 * pop, notice, 0);
    burst(out, f, at, [x, 1.5, L.YARD.z0 + 0.15], 0.6);
  });
  // the chair tower on his gallery from L5 on
  if (line >= 4) {
    const n = line === 4 ? S.stackN(f) : S.STACK_N;
    for (let i = 0; i < n; i++) fixedCard(out, "chair" + (i % 3), 300, 400, [L.STACK[0] + 0.03 * Math.sin(i * 1.7), L.STACK[1] + 0.33 + i * 0.06, L.STACK[2]], 0.5, 0.67, (p) => plasticChair(p, i), 0, 0.03 * Math.sin(i * 2.3));
  }
  switch (line) {
    case 0: {
      // L1 the cup of sugar slides out of his door (already moving on frame 1); a hand from next door takes it; the next
      // door bursts and the giant sugar sack slams into him; he goes over (fall in-between) and lands sitting on it
      const P = S.HERO_GAL, hc = hcOf(P);
      if (f < S.SACK_HIT) {
        const out1 = clamp01((f - S.CUP0 + 8) / 22), gone = clamp01((f - S.TAKE) / 10);
        stand(out, cam, HERO, P, { expr: f < S.SACK0 ? "smile" : "shock", facing: 1, look: 0.9, gesture: { name: "palm", k: f < S.TAKE + 4 ? 1 : 1 - clamp01((f - S.TAKE - 4) / 8), side: 1 } });
        const cx = P[0] + 0.42 + 0.5 * out1 + 1.6 * gone;
        card(out, "cup", 300, 220, [cx, P[1] + 1.22, P[2] + 0.18], 0.32, 0.24, sugarCup);
        if (f >= S.TAKE - 8) {
          const reach = clamp01((f - S.TAKE + 8) / 8) - gone;
          fixedCard(out, "arm", 400, 160, [cx + 0.26 + 0.4 * (1 - reach), P[1] + 1.22, P[2] + 0.2], 0.72, 0.29, (p) => reachArm(p), 0);
        }
        if (f >= S.SACK0) {
          const u = clamp01((f - S.SACK0) / (S.SACK_HIT - S.SACK0)), from: V3 = [S.NEXT_GAL[0], P[1] + 1.1, P[2] + 0.1], to: V3 = [P[0] + 0.35, P[1] + 0.85, P[2] + 0.25];
          const sx = from[0] + (to[0] - from[0]) * u, sy = from[1] + (to[1] - from[1]) * u + 0.6 * Math.sin(u * Math.PI);
          card(out, "sack0", 500, 600, [sx, sy, from[2] + (to[2] - from[2]) * u], 0.95, 1.14, (p) => sugarSack(p, 0), q(-0.6 * u, 20));
          burst(out, f, S.SACK0, [S.NEXT_GAL[0], P[1] + 1.1, P[2] + 0.1], 1.1);
        }
      } else {
        // knocked over: 5 frames of the fall drawing travelling down onto the sack, then sitting on it
        const u = f - S.SACK_HIT, seat: V3 = [P[0] - 0.05, P[1] + 0.32, P[2] + 0.12];
        card(out, "sack1", 500, 600, [P[0] - 0.05, P[1] + 0.48, P[2] + 0.02], 0.85, 1.02, (p) => sugarSack(p, 1), 0);
        if (u < 5) stand(out, cam, HERO, [P[0] - 0.05 * u, P[1] + 0.12 * (1 - u / 5) + 0.2 * (u / 5), P[2] + 0.12], { mode: "fall", expr: "shock" }, { noShadow: true });
        else stand(out, cam, HERO, seat, { mode: "sit", expr: u < 18 ? "dazed" : "grin", look: 0.3 }, { noShadow: true });
        emo(out, cam, [seat[0], seat[1] + S.HY * 0.68, seat[2]], u < 26 ? "stars" : "sparkle", t);
        burst(out, f, S.SACK_HIT, [P[0] + 0.2, P[1] + 1.0, P[2] + 0.3], 1.8, "#fffaf0", 10);
        if (u < 18) card(out, `spray${q(u / 18, 18)}`, 500, 500, [P[0] + 0.1, P[1] + 0.95, P[2] + 0.35], 1.8, 1.8, (p) => sugarSpray(p, q(u / 18, 18)), 0, true);
      }
      break;
    }
    case 1: {
      // L2 sitting on the sack: the light bulb on "loophole"; below, the secretary glares up and points
      const P = S.HERO_GAL, seat: V3 = [P[0] - 0.05, P[1] + 0.32, P[2] + 0.12];
      card(out, "sack1", 500, 600, [P[0] - 0.05, P[1] + 0.48, P[2] + 0.02], 0.85, 1.02, (p) => sugarSack(p, 1), 0);
      stand(out, cam, HERO, seat, { mode: "sit", expr: f >= S.BULB ? "grin" : "smile", look: 0.4, gesture: gest(f, S.BULB + 4, S.BULB + 40, "count", 1) }, { noShadow: true });
      const shc: V3 = [seat[0], seat[1] + S.HY * 0.68, seat[2]];
      if (f >= S.BULB) { emo(out, cam, shc, "bulb", t); emo(out, cam, shc, "sparkle", t + 0.3); }
      const lookUp = f >= F.secretary2 - 6;
      stand(out, cam, SEC, S.SEC_YARD, { expr: lookUp ? "stern" : "neutral", headTilt: lookUp ? -6 : 0, prop: "book", look: -0.4,
        gesture: gest(f, F.found2, F.him2 + 30, "point", -1) });
      if (f >= F.found2 - 2) emo(out, cam, hcOf(S.SEC_YARD), "anger", t);
      break;
    }
    case 2: case 3: {
      // L3 at the counter: one rupee flicked over, the cash box spits a hundred coins that rain on his head
      // L4 the shopkeeper clutches the empty box: "Mera galla khaali!" (facepalm on the stressed word)
      const H = S.SHOP_HERO, K = S.SHOP_LALA, toK = sideOf(H, K), toH = sideOf(K, H);
      const raining = f >= S.SPIT && line === 2;
      stand(out, cam, HERO, H, { expr: f < S.SPIT ? "smile" : line === 3 ? "grin" : "laugh", facing: toK, look: 0.8 * toK,
        gesture: line === 2 ? (f < S.SPIT ? gest(f, S.FLICK + 4, S.COIN_LAND, "point", toK) : gest(f, S.SPIT + 8, F.head + 30, "up")) : undefined });
      const kExpr: Expr = line === 3 ? "pained" : f < S.SPIT ? "smile" : "shock";
      const kGest = line === 3 ? gest(f, F.galla, F.khaali + 22, "facepalm", toH === 1 ? -1 : 1) ?? (f < F.galla - 6 ? { name: "cross" as const, k: 1 } : undefined) : undefined;
      stand(out, cam, LALA, K, { expr: kExpr, facing: toH, look: 0.8 * toH, talk: line === 3 ? talkOf(S.MERA) : null, gesture: kGest, tilt: line === 3 && f < F.galla ? 2.5 * Math.sin(t * 38) : 0 }, { noShadow: true });
      const khc = hcOf(K, S.HY_LEAN);
      // the cash box on the counter (L3), clutched at his chest (L4)
      if (line === 3) near(out, cam, [K[0], 0.98 + 0.012 * Math.sin(t * 40), K[2]], 0.02, 0, "cashboxHeld2", 400, 300, 0.34, 0.26, (p) => cashBox(p, 1, 1));
      else card(out, `cashbox${f >= S.SPIT + 10 ? 1 : 0}`, 400, 300, [L.SHOP.counterX - 0.35, 0.99, K[2] - 0.35], 0.42, 0.32, (p) => cashBox(p, 1, f >= S.SPIT + 10 ? 1 : 0));
      if (line === 2 && f >= S.FLICK && f < S.COIN_LAND + 30) {
        const u = clamp01((f - S.FLICK) / (S.COIN_LAND - S.FLICK)), a: V3 = [H[0] - 0.3, 1.35, H[2]], b: V3 = [L.SHOP.counterX - 0.35, 1.0, K[2] - 0.35];
        card(out, `rupee${q((t * 12) % 6.28, 8)}`, 300, 300, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.45 * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u], 0.2, 0.2, (p) => rupee(p, q((t * 12) % 6.28, 8)));
      }
      if (raining || (line === 3 && f < S.SEG[3] + 20)) {
        // a hundred coins: up out of the box, then raining down round his head, bouncing on the floor
        burst(out, f, S.SPIT, [L.SHOP.counterX - 0.35, 1.1, K[2] - 0.35], 0.9);
        for (let i = 0; i < 100; i++) {
          const ti = (f - S.SPIT) / FPS - 0.012 * i;
          if (ti < 0) continue;
          const ang = hh(i, 1) * Math.PI * 2, r = 0.15 + 0.55 * hh(i, 2), fall = 2.6 + 1.2 * hh(i, 3);
          let y = 3.3 - 0.5 * 9.8 * Math.max(0, ti - 0.25) ** 2 + (ti < 0.25 ? -2.2 + 8.8 * ti : 0);
          if (ti < 0.25) y = 1.1 + 8.0 * ti;
          const x = (ti < 0.25 ? L.SHOP.counterX - 0.35 + (H[0] - L.SHOP.counterX + 0.35) * ti * 4 : H[0] + r * Math.cos(ang)), z = ti < 0.25 ? K[2] - 0.35 : H[2] + r * Math.sin(ang);
          const yy = Math.max(0.03 + 0.06 * Math.abs(Math.sin(ti * 9 + i)) * Math.max(0, 1 - (ti - fall * 0.4)), y);
          const spin = q((ti * 14 + i) % 6.28, 8);
          card(out, `rupee${spin}`, 300, 300, [x, yy, z], 0.09, 0.09, (p) => rupee(p, spin));
        }
        if (line === 2 && f >= F.head - 2) emo(out, cam, hcOf(H), "sparkle", t);
      }
      if (line === 2 && f >= S.SPIT) emo(out, cam, khc, "shock", t, 0.8);
      if (line === 3) { emo(out, cam, khc, "sweat", t); if (f >= F.khaali - 2) emo(out, cam, khc, "shock", t, 0.7); }
      break;
    }
    case 4: {
      // L5 one red chair for the aunty; forty fly back up and stack on his balcony
      const H = S.CHAIR_HERO, A = S.CHAIR_AUNTY, toA = sideOf(H, A);
      const given = f >= S.CHAIR_GIVE + 10;
      stand(out, cam, HERO, H, { expr: f >= S.CHAIR_FLY ? "grin" : "smile", facing: toA, look: f >= S.CHAIR_FLY ? 0 : 0.6 * toA, gesture: f < S.CHAIR_GIVE + 14 ? { name: "palm", k: 1, side: toA } : gest(f, S.CHAIR_FLY + 10, F.balcony + 20, "up") });
      stand(out, cam, AUNT, A, { expr: f >= S.CHAIR_FLY - 2 ? "shock" : "smile", look: -0.4, gesture: given ? { name: "palm", k: f < S.CHAIR_FLY ? 1 : Math.max(0, 1 - (f - S.CHAIR_FLY) / 8), side: toA === 1 ? -1 : 1 } : undefined });
      const handAt = (who: V3, s: number): V3 => [who[0] + 0.42 * s * (CAM?.right.x ?? 1), 1.0, who[2] + 0.42 * s * (CAM?.right.z ?? 0) + 0.15];
      if (f < S.CHAIR_FLY) card(out, "chairOne", 300, 400, given ? handAt(A, toA === 1 ? -1 : 1) : handAt(H, toA), 0.5, 0.67, (p) => plasticChair(p, 0));
      // chairs in flight from her doorway up to the top of the stack
      for (let i = 0; i < S.STACK_N; i++) {
        const fi = S.CHAIR_FLY + (i * (F.balcony - S.CHAIR_FLY + 4)) / S.STACK_N, u = (f - fi + 10) / 10;
        if (u < 0 || u >= 1) continue;
        const a: V3 = [A[0], 1.4, A[2] + 0.4], b: V3 = [L.STACK[0], L.STACK[1] + 0.33 + i * 0.06, L.STACK[2]];
        card(out, "chair" + (i % 3), 300, 400, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 1.2 * Math.sin(u * Math.PI), a[2] + (b[2] - a[2]) * u], 0.5, 0.67, (p) => plasticChair(p, i), q(3 * u, 10));
      }
      if (f >= F.balcony - 2) burst(out, f, F.balcony - 2, [L.STACK[0], L.STACK[1] + 0.33 + S.STACK_N * 0.06, L.STACK[2] + 0.2], 0.9);
      if (f >= S.CHAIR_FLY) emo(out, cam, hcOf(A), "shock", t, 0.7);
      break;
    }
    case 5: {
      // L6 hammering the notice on, notices pop door after door; he strides to the middle and bans lending:
      // "Lending band! Bilkul band!" (finger wag, book in the other hand)
      const walk0 = F.notice + 6, walk1 = F.lending - 12;
      const walkAt = (ff: number): V3 => { const u = S.smooth((ff - walk0) / (walk1 - walk0)); return [S.SEC_NAIL[0] + (S.SEC_SHOUT[0] - S.SEC_NAIL[0]) * u, 0, S.SEC_NAIL[2] + (S.SEC_SHOUT[2] - S.SEC_NAIL[2]) * u]; };
      if (f < walk0) {
        const k = ((f - S.NAIL0) % 9) / 9, strike = f >= S.NAIL0 - 6 ? (k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65) : 0;
        stand(out, cam, SEC, S.SEC_NAIL, { expr: "stern", prop: ["hammer", strike] });
        if (f >= S.NAIL0) for (const hit of [0, 9, 18]) word(out, cam, [S.SEC_NAIL[0] + 0.3, 1.5, S.SEC_NAIL[2] - 0.2], 0.1, 0.25, f, S.NAIL0 + hit, "THOK!", 0.42, 8);
      } else if (f < walk1) mover(out, cam, SEC, walkAt, f, walk0, walk1, "stern");
      else {
        const hc = hcOf(S.SEC_SHOUT);
        stand(out, cam, SEC, S.SEC_SHOUT, { expr: "stern", prop: "book", talk: talkOf(S.LENDING), look: 0.2,
          gesture: gest(f, F.band1, F.band1 + 12, "point", -1) ?? gest(f, F.bilkul, F.band2 + 16, "wag", -1) });
        emo(out, cam, hc, "anger", t);
        if (f >= F.band2 - 2) emo(out, cam, hc, "steam", t);
      }
      break;
    }
    case 6: {
      if (cover) {
        // the cover: a sly grin, one red chair held up on his palm (screen-right), the 40-chair tower on his other side
        const H = S.HERO_GAL, side = sideOf(H, L.STACK) === 1 ? -1 : 1;
        stand(out, cam, HERO, H, { expr: "sly", facing: side, look: 0.5 * side, gesture: { name: "palm", k: 1, side } });
        const r = cam.right, hx = H[0] + 0.5 * side * r.x, hz = H[2] + 0.5 * side * r.z + 0.12;
        card(out, "chairHeld", 300, 400, [hx, H[1] + 1.55, hz], 0.5, 0.67, (p) => plasticChair(p, 0), -0.1 * side);
        emo(out, cam, hcOf(H), "sparkle", 0.3);
        break;
      }
      // L7 on his gallery, the chair tower behind him, he just lends louder: "Le lo, sab le lo!" (both arms wide)
      const H = S.HERO_GAL, hc = hcOf(H);
      stand(out, cam, HERO, H, { expr: f >= F.le1 - 4 ? "grin" : "smile", talk: talkOf(S.LELO), look: 0,
        gesture: gest(f, F.le1, F.sab - 2, "shrug") ?? gest(f, F.sab, F.lo2 + 20, "up") });
      if (f >= F.lo2 - 2) emo(out, cam, hc, "sparkle", t);
      // neighbours peek over the railings across the courtyard
      if (f >= F.lo2 - 10) for (let i = 0; i < 6; i++) {
        const side = i % 2 ? L.GAL_XR - 0.5 : L.GAL_XL + 0.5, z = -4 + (i >> 1) * 3.2, fl = 1 + (i % 3 === 0 ? 1 : 0);
        stand(out, cam, NB(20 + i), [side, L.galY(fl), z], { expr: i % 2 ? "shock" : "nervous", look: 0 });
      }
      break;
    }
    case 7: {
      // L8 he hands his rusty scooter to the uncle at the stair foot; twelve scooters honk up the stairs (KC pillion)
      const H = S.STAIR_HERO, U = S.STAIR_TAKER, toU = sideOf(H, U);
      stand(out, cam, HERO, H, { expr: f >= S.SCOOT0 ? "grin" : "smile", facing: toU, look: 0.6 * toU, gesture: f < S.SCOOT0 ? gest(f, S.SCOOT_GIVE, S.SCOOT0 - 2, "palm", toU) : gest(f, F.honking, F.stairs + 20, "up") });
      stand(out, cam, UNC, U, { expr: f >= S.SCOOT0 - 2 ? "shock" : "smile", look: -0.5 * toU });
      if (f < S.SCOOT0 + 4) {
        const w = 1.55 * (toU === 1 ? 1 : -1);
        card(out, "scooterRusty", 600, 420, [(H[0] + U[0]) / 2, 0.55, (H[2] + U[2]) / 2 + 0.35], w, 1.09, (p) => scooter(p, 0, true, 0));
      }
      // twelve scooters: up the stair flight, then along the right gallery toward the back
      for (let i = 0; i < 12; i++) {
        const s = (f - S.SCOOT0 - i * 5) / 34;
        if (s < 0) continue;
        const St = L.STAIR, xs = (St.x0 + St.x1) / 2;
        let pos: V3, slope = 0;
        if (s <= 1) { const z = St.z0 + 0.6 - s * (St.z0 - St.z1 + 0.6); pos = [xs, L.stairY(z) + 0.52, z]; slope = Math.atan2(L.FL, St.z0 - St.z1); }
        else pos = [Math.min(L.GAL_XR + 0.75, xs + (s - 1) * 6), L.FL + 0.52, St.z1 - Math.max(0, (s - 1) * 12 - 1.2)];
        const vz = -1, movingRight = vz * cam.right.z >= 0;
        const ph = q((s * 6) % 1, 6);
        card(out, `scooter${i}${ph}`, 600, 420, pos, (movingRight ? 1 : -1) * 1.5, 1.05, (p) => scooter(p, i + 1, false, ph), q(slope * (movingRight ? 1 : -1), 30));
        if (i % 3 === 0) word(out, cam, pos, 0.2, 0.75, f, S.SCOOT0 + i * 5 + 6, i % 2 ? "POM POM!" : "PEEP!", 0.55, 18);
        if (i === 4 && f >= S.KC0 && f < S.KC1) kc(out, cam, [pos[0] + 0.15, pos[1] - 0.12, pos[2] - 0.15], { pose: "wave", expr: "grin" }, 0.42);
      }
      break;
    }
    case 8: {
      // L9 one balloon for the kid; a thousand burst out of it, stream up and lift the water tank off the roof
      const H = S.BALLOON_HERO, K2 = S.KID, toK = sideOf(H, K2);
      stand(out, cam, HERO, H, { expr: f >= S.BURST ? "grin" : "smile", facing: toK, look: 0.6 * toK, gesture: f < S.BURST ? gest(f, S.BALLOON_GIVE, S.BURST - 2, "palm", toK) : gest(f, S.BURST + 6, F.roof + 20, "up") });
      stand(out, cam, KIDW, K2, { expr: f >= S.BURST ? "shock" : "grin", look: 0.5, gesture: f >= S.BALLOON_GIVE + 8 ? { name: "up", k: f < S.BURST ? 0.6 : 1 } : undefined });
      const holder = f < S.BALLOON_GIVE + 8 ? H : K2;
      if (f < S.BURST + 6) card(out, `balloon${q(t % 1, 10)}`, 200, 420, [holder[0] + 0.25, 1.75, holder[2] + 0.1], 0.32, 0.67, (p) => balloon(p, 0, q(t % 1, 10)));
      if (f >= S.BURST) {
        burst(out, f, S.BURST, [K2[0] + 0.25, 2.0, K2[2] + 0.1], 1.6, "#ffe0f0", 10);
        emo(out, cam, hcOf(K2, 1.05), "shock", t, 0.6);
        // the stream: balloons rising from the courtyard to the roof
        for (let i = 0; i < 40; i++) {
          const u = ((f - S.BURST) / FPS) * 0.9 - 0.025 * i;
          if (u < 0 || u > 1.2) continue;
          const x = K2[0] + (L.TANK.x - K2[0]) * Math.min(1, u) + 0.8 * Math.sin(i * 2.1 + u * 3), y = 1.9 + (L.TANK.base + 2.4 - 1.9) * Math.min(1, u), z = K2[2] + (L.TANK.z + 0.4 - K2[2]) * Math.min(1, u) + 0.6 * Math.cos(i * 1.3);
          card(out, `bal${i % 6}`, 200, 420, [x, y, z], 0.3, 0.63, (p) => balloon(p, i, 0));
        }
        // the cloud tied to the tank, growing as they arrive; the tank lifts with it; water spills from the pipe
        const k = clamp01((f - S.BURST - 10) / 20), ly = S.liftY(f);
        if (k > 0) card(out, `cloud${q(k, 10)}${q(t % 1, 8)}`, 1000, 800, [L.TANK.x, L.TANK.base + L.TANK.h + 2.4 + ly, L.TANK.z], 5.0 * (0.4 + 0.6 * k), 4.0 * (0.4 + 0.6 * k), (p) => balloonCloud(p, k, q(t % 1, 8)));
        if (ly > 0.05) card(out, `spill${q(t % 1, 10)}`, 300, 500, [L.TANK.x + L.TANK.r + 0.75, L.TANK.base + ly - 0.6, L.TANK.z], 0.6, 1.0, (p) => waterSpill(p, q(t % 1, 10)), 0, true);
        if (f >= S.LIFT0) burst(out, f, S.LIFT0, [L.TANK.x, L.TANK.base + 0.2, L.TANK.z + 1.0], 2.2, "#fff3b0", 10);
      }
      break;
    }
    case 9: case 10: case 11: case 12: {
      // L10 purple, grabs the collar: "Ek aur udhaar, aur tum bahar!" (points out at the gate on "bahar")
      // L11 a slow smile, he leans in, one slap (a cartoon tap, stars); L12 every door bursts, heads in every doorway;
      // L13 two hundred neighbours come running at him
      const H = S.DUEL_HERO, Sx = S.DUEL_SEC, toS = sideOf(H, Sx), toH = sideOf(Sx, H);
      const purp = line === 9 && f >= S.PURPLE, grab = line === 9 && f >= S.GRAB, slapped = f >= S.SLAP;
      // L11 is a cheeky joke, not anger: a sly smirk on "smiles", a wink as he leans in, a light tap that lands on the
      // cheek, then a grin. The secretary is stunned, and as the doors start to burst (L12) a slow evil grin spreads:
      // he has just borrowed a slap, and in this society it goes back multiplied.
      const hExpr: Expr = line === 9 ? (grab ? "nervous" : "neutral") : line === 10 ? (f < F.smiles - 2 ? "neutral" : f < S.LEAN ? "sly" : f < S.SLAP + 2 ? "wink" : "grin") : line === 11 ? (f < F.bursts ? "smile" : "nervous") : "shock";
      const lean = line === 10 && f >= S.LEAN ? Math.min(1, (f - S.LEAN) / 8) * 11 * toS - (f >= S.SLAP + 4 ? Math.min(1, (f - S.SLAP - 4) / 8) * 6 * toS : 0) : 0;
      stand(out, cam, HERO, [H[0], grab ? 0.05 : 0, H[2]], { expr: hExpr, facing: toS, look: line >= 12 ? 0 : 0.8 * toS, tilt: lean, headTilt: line === 10 && f >= S.LEAN && f < S.SLAP ? 5 * toS : 0,
        gesture: line === 10 ? (f >= S.SLAP - 6 ? { name: "palm", k: gestureK(f, S.SLAP - 6, S.SLAP + 8, 6), side: toS } : undefined) : line === 12 ? gest(f, F.running, F.return + 30, "up") : undefined });
      const sWho = line === 9 && f >= S.PURPLE ? SEC_PURPLE : SEC;
      const evil: Expr = line === 11 ? (f < F.door12 ? "shock" : f < F.bursts ? "smile" : "grin") : "grin";
      const sExpr: Expr = line === 9 ? "stern" : line === 10 ? (f < S.SLAP ? "stern" : "shock") : evil;
      const hit = line === 10 && f >= S.SLAP ? Math.exp(-(f - S.SLAP) / 6) : 0;
      stand(out, cam, sWho, Sx, { expr: sExpr, facing: toH, look: 0.8 * toH, talk: line === 9 ? talkOf(S.EKAUR) : null, headTilt: 14 * hit * toH, tilt: 4 * hit * toH,
        gesture: line === 9 ? (gest(f, F.bahar, F.bahar + 30, "point", toH === 1 ? -1 : 1) ?? (grab ? { name: "palm", k: Math.min(1.1, (f - S.GRAB) / 5), side: toH } : undefined))
          : line === 10 && f >= S.SLAP + 6 ? gest(f, S.SLAP + 12, S.SLAP + 40, "chest", toH) : line === 12 ? gest(f, F.running, F.return + 30, "point", toH) : undefined });
      const shc = hcOf(Sx), hhc = hcOf(H);
      if (purp) { emo(out, cam, shc, "steam", t); emo(out, cam, shc, "anger", t + 0.2); }
      if (grab) emo(out, cam, hhc, "sweat", t);
      if (line === 10 && f >= S.SLAP) {
        burst(out, f, S.SLAP, [(H[0] + Sx[0]) / 2 + 0.1 * toS, 1.45, H[2] + 0.2], 0.8, "#fff3b0", 8);
        word(out, cam, shc, 0.15 * toH, 0.55, f, S.SLAP, "SLAP!", 0.62, 24);
        if (f < S.SLAP + 22) emo(out, cam, shc, "shock", t, 0.7);
      }
      if (line >= 10 && line <= 12 && f >= S.SLAP) near(out, cam, shc, -0.13 * toH, -0.04, "cheek", 200, 200, 0.12, 0.1, (p) => { p.ell(100, 100, 80, 60, "rgba(230,80,80,0.75)", 0); });
      if (line === 10 && f >= F.smiles && f < S.SLAP + 20) emo(out, cam, hhc, "sparkle", t);
      if (line === 11 && f >= F.bursts) emo(out, cam, shc, "sparkle", t + 0.4);
      if (line >= 11) {
        // heads in every open doorway (shock), then (L13) the ground floor, the stairs and the gallery-folk run at him
        L.ALL_DOORS.forEach((d, i) => {
          if (f < S.doorBurstAt(d) + 2) return;
          const { c, n } = L.doorAt(d), y0 = d.floor * L.FL;
          if (line === 12 && d.floor === 0) return; // the ground floor joins the run
          stand(out, cam, NB(i), [c[0] + n[0] * 0.45, y0, c[2] + n[2] * 0.45], { expr: line === 11 ? "shock" : "stern", gesture: line === 12 ? { name: "point", k: 1, side: sideOf([c[0], 0, c[2]], H) } : undefined, look: 0 }, { noShadow: d.floor > 0 });
        });
        if (f >= F.once - 2) word(out, cam, [0, 4.2, L.YARD.z0 + 1], 0, 0, f, F.once - 2, "BANG!", 1.4, 22);
      }
      if (line === 12) {
        emo(out, cam, hhc, "sweat", t); if (f >= F.return - 4) emo(out, cam, hhc, "shock", t, 0.8);
        // runners: from the ground-floor doors and down the stairs, converging on a ring round him
        const grounds = L.ALL_DOORS.filter((d) => d.floor === 0);
        grounds.forEach((d, i) => {
          const { c, n } = L.doorAt(d), a: V3 = [c[0] + n[0] * 0.5, 0, c[2] + n[2] * 0.5];
          const ang = (i / grounds.length) * Math.PI * 2, b: V3 = [H[0] + 1.6 * Math.cos(ang), 0, H[2] + 1.3 * Math.sin(ang) - 0.6];
          const f0r = S.CROWD0 + (i % 4) * 3, f1r = f0r + 52;
          const at = (ff: number): V3 => { const u = S.smooth((ff - f0r) / (f1r - f0r)); return [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u]; };
          mover(out, cam, NB(i), at, f, f0r, f1r, "stern", { run: true });
        });
        for (let i = 0; i < 6; i++) {
          const f0r = S.CROWD0 + i * 5, St = L.STAIR, xs = (St.x0 + St.x1) / 2;
          const at = (ff: number): V3 => { const u = clamp01((ff - f0r) / 40); const z = St.z1 + (St.z0 + 0.8 - St.z1) * u; return [xs, z <= St.z0 ? L.stairY(z) : 0, z]; };
          if (f >= f0r) mover(out, cam, NB(60 + i), at, f, f0r, f0r + 40, "stern", { run: true });
        }
        stand(out, cam, LALA, [S.SHOP_HERO[0] + 0.6, 0, S.SHOP_HERO[2]], { expr: "stern", gesture: { name: "wag", k: 1, t, side: 1 } });
      }
      break;
    }
    case 13: case 14: {
      // L14-L15 he sprints for the gate and out into the street; the whole society right behind him, dust
      mover(out, cam, HERO, S.runAt, f, S.RUN0, S.TOTAL + 30, "nervous", { run: true, stride: 0.95 });
      const P = S.runAt(f);
      emo(out, cam, hcOf(P), "sweat", t);
      puff(out, [P[0], 0, P[2] - 0.5], t * 2.3);
      for (let i = 0; i < 36; i++) {
        const lag = 14 + (i % 9) * 4 + (i >> 3) * 3, side = ((i % 5) - 2) * 0.5 + 0.25 * Math.sin(i);
        const at = (ff: number): V3 => { const p = S.runAt(ff - lag); return [p[0] + side, 0, p[2] - 0.2 * (i % 3)]; };
        const who = i === 0 ? SEC : i === 1 ? LALA : i === 2 ? AUNT : i === 3 ? UNC : NB(i + 5);
        mover(out, cam, who, at, f, S.RUN0 + lag, S.TOTAL + 30 + lag, i === 0 ? "grin" : i % 2 ? "stern" : "shock", { run: true, stride: 0.9 });
        if (i % 4 === 0) puff(out, [at(f)[0], 0, at(f)[2] - 0.4], t * 2 + i * 0.37, 0.8);
      }
      break;
    }
  }
  return out;
};
