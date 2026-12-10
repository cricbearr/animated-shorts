// The cast of "Lies Make Your Shadow Grow" as lit flat cards drawn with the shared rig (RETENTION.md 4d): the dad, mom,
// the narrator and his sister, the 4B lady, the gossip uncle, the landlord (the society's rule-book man), school kids,
// neighbours, and once the mascot KC. The rule made visible: a person's lie shadow is a silhouette card of the SAME
// drawing (pose, gesture and mouth match), laid on a wall or the floor and scaled by the lies told (wallshadow.ts).
// Every standing card gets a layered idle (breathing, weight shift, lagging head, blinks; never a whole-card sway),
// quoted lines move the mouth (talkShape from the words) with a gesture eased onto the stressed word, walks are locked
// to the distance (gait), and stand <-> sit goes through the rig's in-between poses. Props and effects are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxStars, fxPuff, Outfit, Expr, FrontOpts, SideOpts, Gesture } from "./toon";
import { fxSweat, fxShock, fxSparkle, fxAnger, fxSteam, fxBulb, fxWord, fxTears, fxQuestion } from "./ftoon";
import { DAD, MOM, NARR, SISTER, LADY4B, GOSSIP_O, uniform, groceryBag, plantPot, plantCrash, tapeStrip, tapeCase, steelDish, ricePot, riceSpoon, plate4B, limitSign, busSign } from "./props";
import { neighbour } from "./stoon";
import { silhouette } from "./wallshadow";
import { talkShape, gestureK, gait, idle, Word } from "../../shared/actor/acting";
import { SECRETARY } from "../../shared/society/cast";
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
const DADW = W(51, DAD, "dad"), MOMW = W(53, MOM, "mom"), KIDW = W(57, NARR, "narr"), SISW = W(59, SISTER, "sis");
const LADYW = W(61, LADY4B, "lady"), UNC = W(63, GOSSIP_O, "gossip"), LORD = W(SECRETARY.seed, SECRETARY.outfit, "lord");
const NB = (v: number) => W(100 + v, neighbour(v), "nb" + v);
const BUL = (v: number) => W(80 + v, uniform(v), "bully" + v);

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
type FxKind = "sweat" | "shock" | "sparkle" | "anger" | "steam" | "stars" | "bulb" | "tears" | "question";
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
    case "tears": near(out, cam, hc, 0, -0.05 * s, `tears${tq}`, 400, 300, 0.36 * s, 0.27 * s, (p) => fxTears(p, tq)); break;
    case "question": near(out, cam, hc, 0.24 * s, 0.26 * s, `q${tq}`, 260, 300, 0.2 * s, 0.24 * s, (p) => fxQuestion(p, tq)); break;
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

// ---------------- the rule: lie shadows ----------------
const SH_NIGHT = "rgba(20,10,34,0.86)", SH_DAY = "rgba(38,26,64,0.62)";
let SHCOL = SH_NIGHT;
const silKey = (who: Who, fo: FrontOpts) => `${who.okey}|${fkey(fo)}`;
/** a person's shadow on a wall: the silhouette of the same front drawing, feet at `feet` on the wall plane, height H (m;
 *  the 600 x 1000 body canvas), yaw of the wall card (0 faces +z), rot leans it in the wall plane (+ = toward local -x) */
const wallSil = (out: Stage, who: Who, fo: FrontOpts, feet: V3, H: number, yaw: number, rot = 0, col = SHCOL) => {
  const d = 0.475 * H, lx = Math.cos(yaw), lz = -Math.sin(yaw);
  const ox = -Math.sin(rot) * d, oy = Math.cos(rot) * d;
  const draw = (p: Pen) => bodyFront(p, who.o, fo);
  out.fx.push({ key: `sil|${col}|${silKey(who, fo)}`, cw: 600, ch: 1000, draw: silhouette(draw, col), x: feet[0] + lx * ox, y: feet[1] + oy, z: feet[2] + lz * ox, w: 0.6 * H, h: H, fixed: yaw, rot, soft: true });
};
/** a person's shadow lying on the floor from the feet toward direction (dx, dz), length Lm */
const floorSil = (out: Stage, who: Who, fo: FrontOpts, feet: V3, Lm: number, dx: number, dz: number, col = SHCOL) => {
  const n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n, rot = Math.atan2(-ux, -uz);
  const draw = (p: Pen) => bodyFront(p, who.o, fo);
  out.fx.push({ key: `fsil|${col}|${silKey(who, fo)}`, cw: 600, ch: 1000, draw: silhouette(draw, col), x: feet[0] + ux * 0.475 * Lm, y: feet[1] + 0.02, z: feet[2] + uz * 0.475 * Lm, w: 0.6 * Lm, h: Lm, flat: true, rot, soft: true });
};
/** a flat strip on the floor along (dx, dz): the measuring tape */
const floorStrip = (out: Stage, key: string, cw: number, ch: number, from: V3, len: number, wid: number, dx: number, dz: number, draw: (p: Pen) => void) => {
  const n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
  out.fx.push({ key, cw, ch, draw, x: from[0] + ux * len / 2, y: from[1] + 0.025, z: from[2] + uz * len / 2, w: len, h: wid, flat: true, rot: Math.atan2(-uz, ux) });
};
/** simplified, stable pose for a silhouette (no idle jitter, so the canvas is redrawn only when the pose changes) */
const silPose = (fo: FrontOpts): FrontOpts => ({ mode: fo.mode, pose: fo.pose, seat: fo.seat, phase: fo.phase !== undefined ? q(fo.phase, 8) : undefined, amp: fo.amp, gesture: fo.gesture ? { ...fo.gesture, k: q(fo.gesture.k ?? 1, 6), t: 0 } : undefined, talk: null, facing: fo.facing, expr: "neutral" });

// ---------------- the set dressing ----------------
const signs = (out: Stage) => {
  fixedCard(out, "plate4B", 240, 160, S.PLATE_4B, 0.3, 0.2, plate4B, 0);
  fixedCard(out, "limitSign", 520, 420, S.LIMIT_SIGN, 0.78, 0.63, limitSign, 0);
  fixedCard(out, "busSign", 300, 1000, [S.BUS_SIGN[0], 1.1, S.BUS_SIGN[2]], 0.66, 2.2, busSign, 0.5);
};
/** the grocery bags at dad's side (front: one in each hand; side: the near hand, swinging with the step) */
const bags = (out: Stage, cam: CamInfo, p: V3, side: boolean, ph = 0) => {
  if (side) near(out, cam, [p[0], p[1] + 0.62 + 0.02 * Math.sin(ph * Math.PI * 2), p[2]], 0.05 * Math.sin(ph * Math.PI * 2), 0, "bagS", 300, 360, 0.36, 0.43, (pp) => groceryBag(pp, 0));
  else for (const s of [-1, 1]) near(out, cam, [p[0], p[1] + 0.6, p[2]], 0.33 * s, 0, `bag${s}`, 300, 360, 0.34, 0.41, (pp) => groceryBag(pp, s > 0 ? 1 : 0));
};
/** dad on the move (gait), his bags, and his giant lie shadow on the right-wing wall (x = gallery railing line) */
const dadClimb = (out: Stage, cam: CamInfo, posAt: (f: number) => V3, f: number, f0: number, f1: number, grow: number, creep: number, expr: Expr) => {
  const g = gait(posAt, f, f0, f1, { stride: 0.7 }), p = posAt(f);
  const v: V3 = [g.dir[0], 0, g.dir[1]];
  const across = Math.abs(v[0] * cam.right.x + v[2] * cam.right.z);
  const sideView = g.moving && across > 0.35;
  if (sideView) sideP(out, cam, DADW, p, v, { mode: "walk", feet: g.feet, stride: 0.7, expr });
  else stand(out, cam, DADW, p, { mode: g.moving ? "march" : "stand", phase: g.phase, amp: g.amp, expr, tilt: 2 });
  bags(out, cam, p, sideView, g.phase);
  // the shadow: on the wall plane just behind the flight, feet at his step height, leaning up the stairs as it climbs
  const H = 2.16 * grow, lean = 0.12 + 0.3 * creep;
  const feet: V3 = [L.GAL_XR + 0.06, p[1] - 0.25, p[2] + 0.35 - 1.6 * creep];
  wallSil(out, DADW, silPose({ mode: "march", phase: g.phase, amp: g.moving ? g.amp : 0 }), feet, H, -Math.PI / 2, lean);
};

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const cover = id === 7, f = cover ? 40 : f0, t = f / FPS, line = S.lineAt(f);
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam;
  const night = S.lightAt(id, f) === "night";
  SHCOL = night ? SH_NIGHT : SH_DAY;
  signs(out);
  switch (line) {
    case 0: case 1: case 2: {
      // L1 frame 1: dad trudging up the stairs, his shadow ten times too big up the wall; two neighbours frozen in doorways
      const dp = S.dadA(f);
      dadClimb(out, cam, S.dadA, f, S.DAD_A0 - 30, S.DAD_A1, S.dadShadowA(f), 0, "smile_closed");
      stand(out, cam, NB(4), S.NB_UP, { expr: f > 30 ? "shock" : "nervous", look: -0.8, gesture: gest(f, 40, 200, "facepalm", 1) }, { noShadow: true });
      stand(out, cam, NB(5), S.NB_UP2, { expr: "shock", look: -0.8, gesture: gest(f, 22, 200, "cross") }, { noShadow: true });
      if (f > 26 && line === 0) { emo(out, cam, hcOf(S.NB_UP), "shock", t); emo(out, cam, hcOf(S.NB_UP2), "sweat", t); }
      if (line === 0) emo(out, cam, hcOf(dp), "sweat", t + 0.4, 0.9);
      // L2 the tiny fib: the kid at the stair foot (a sly grin, fingers crossed); his floor shadow stretches past his shoes
      if (line >= 1) {
        const fo: FrontOpts = { expr: line === 1 ? "sly" : "nervous", look: 0.4, gesture: line === 1 ? gest(f, F.tiny, 400, "cross") : undefined };
        stand(out, cam, NB(13), S.FIB_KID, fo);
        floorSil(out, NB(13), silPose({ mode: "stand", gesture: fo.gesture }), S.FIB_KID, 1.3 * (line === 1 ? S.fibGrow(f) : S.fibGrow(S.SEG[2])), 0.45, -1);
        if (line === 1 && f >= F.fib) emo(out, cam, hcOf(S.FIB_KID, S.HY_KID), "sparkle", t, 0.8);
      }
      // L3 the big one: the uncle at the top of the flight whistles innocently; his shadow pours down the whole staircase;
      // a resident tiptoes round the stair foot
      if (line === 2) {
        stand(out, cam, UNC, S.UNCLE_TOP, { expr: f < F.big3 + 4 ? "smile" : "whistle", look: -0.5, gesture: gest(f, F.big3, 400, "hips") });
        const g = S.bigGrow(f), H = 2.16 * g;
        wallSil(out, UNC, silPose({ mode: "stand", gesture: { name: "hips", k: 1 } }), [L.STAIR.x0 - 0.06, -0.3, 4.6], H, -Math.PI / 2, 0);
        const tip = (ff: number): V3 => { const u = S.smooth((ff - S.SEG[2] + 4) / 70); return [S.TIPTOE0[0] + (S.TIPTOE1[0] - S.TIPTOE0[0]) * u, 0, S.TIPTOE0[2] + (S.TIPTOE1[2] - S.TIPTOE0[2]) * u]; };
        mover(out, cam, NB(12), tip, f, S.SEG[2] - 4, S.SEG[2] + 66, "nervous", { stride: 0.5 });
        emo(out, cam, hcOf(tip(f)), "sweat", t);
        if (f >= F.swallows) emo(out, cam, hcOf(S.UNCLE_TOP), "sparkle", t + 0.5);
      }
      break;
    }
    case 3: {
      // L4 mom's dish, the 4B lady "loves" her cooking (palm, beaming); her shadow on the wall lunges and knocks the plant off
      const M = S.MOM_GAL, Ld = S.LADY_GAL, toL = sideOf(M, Ld), toM = sideOf(Ld, M);
      stand(out, cam, MOMW, M, { expr: f >= S.PLANT_LAND - 2 ? "shock" : "smile", facing: toL, look: 0.8 * toL, gesture: f < S.PLANT_LAND ? { name: "palm", k: 0.8, side: toL } : gest(f, S.PLANT_LAND, 600, "facepalm", toL) });
      if (f < S.PLANT_LAND) near(out, cam, [M[0], M[1] + 1.02, M[2]], 0.32 * toL, 0, "dish", 300, 200, 0.36, 0.24, steelDish);
      const lFo: FrontOpts = { expr: f < F.loved ? "smile" : f < S.PLANT_HIT ? "grin" : "shock", facing: toM, look: 0.8 * toM,
        gesture: f < S.PLANT_HIT ? gest(f, F.loved, F.plant, "chest", toM === 1 ? -1 : 1) : gest(f, S.PLANT_HIT + 2, 600, "facepalm", 1) };
      stand(out, cam, LADYW, Ld, lFo);
      if (f >= F.loved && f < S.PLANT_HIT) emo(out, cam, hcOf(Ld), "sparkle", t);
      // her shadow on the back wall: grows on "shadow", then lunges right along the wall at the plant on its bracket
      const g = S.ladyGrow(f), lu = S.ladyLunge(f), H = 2.16 * g;
      wallSil(out, LADYW, silPose({ mode: "stand", gesture: { name: lu > 0.3 ? "point" : "chest", k: 1, side: 1 } }), [Ld[0] + 0.25 + 0.95 * lu, Ld[1] - 0.05, L.YARD.z0 + 0.014], H, 0, -0.32 * lu);
      // the plant: on the wall bracket, knocked off, over the railing and down to the courtyard
      const P0: V3 = [-1.0, L.galY(1) + 1.55, L.YARD.z0 + 0.22];
      if (f < S.PLANT_HIT) card(out, "plant", 300, 400, P0, 0.42, 0.56, plantPot);
      else if (f < S.PLANT_LAND) {
        const u = (f - S.PLANT_HIT) / (S.PLANT_LAND - S.PLANT_HIT);
        card(out, "plant", 300, 400, [P0[0] + 0.5 * u, P0[1] + 0.6 * u - (P0[1] + 0.4) * u * u, P0[2] + 2.6 * u], 0.42, 0.56, plantPot, -2.6 * u);
        burst(out, f, S.PLANT_HIT, [P0[0], P0[1], P0[2] + 0.1], 0.8);
      } else {
        card(out, "plantCrash", 400, 200, [P0[0] + 0.5, 0.15, P0[2] + 2.7], 0.9, 0.45, plantCrash);
        burst(out, f, S.PLANT_LAND, [P0[0] + 0.5, 0.4, P0[2] + 2.7], 1.4, "#fff3b0", 10);
        if (f < S.PLANT_LAND + 20) puff(out, [P0[0] + 0.5, 0, P0[2] + 2.7], (f - S.PLANT_LAND) / 20, 1.1);
        emo(out, cam, hcOf(M), "shock", t);
      }
      // a neighbour on the second-floor gallery, leaning on the rail
      stand(out, cam, NB(9), [-6.8, L.galY(2), L.YARD.z0 + 0.9], { expr: f >= S.PLANT_LAND ? "shock" : "neutral", look: 0.6 });
      break;
    }
    case 4: {
      // L5 the landlord at his office door measures a resident's shadow with a tape; a kid grounded by his mom with a tape
      const R = S.RESIDENT, dir: [number, number] = [1, 0.25];
      stand(out, cam, LORD, S.LANDLORD, { expr: "stern", look: -0.7, prop: "book", gesture: gest(f, F.checks, 470, "point", -1) });
      stand(out, cam, NB(3), R, { expr: f > F.door5 ? "nervous" : "smile", look: 0.6 });
      floorSil(out, NB(3), silPose({ mode: "stand" }), R, 1.95, dir[0], dir[1]);
      floorStrip(out, "tape", 1000, 80, [R[0] + 0.05, 0, R[2] - 0.08], 2.0, 0.09, dir[0], dir[1], tapeStrip);
      near(out, cam, [S.LANDLORD[0], 0.95, S.LANDLORD[2]], -0.3, 0, "tapecase", 200, 200, 0.16, 0.16, tapeCase);
      if (f >= F.door5) emo(out, cam, hcOf(R), "sweat", t);
      // the grounded kid: arms crossed, sulking; his mom measures his shadow and wags a finger
      const K: V3 = [6.95, 0, L.YARD.z0 + 0.75];
      stand(out, cam, NB(20), K, { expr: f > F.grounded ? "pained" : "nervous", look: -0.6, gesture: { name: "cross", k: 1 } });
      floorSil(out, NB(20), silPose({ mode: "stand", gesture: { name: "cross", k: 1 } }), K, 1.7, -0.7, 1);
      floorStrip(out, "tape2", 1000, 80, [K[0] - 0.1, 0, K[2] + 0.1], 1.8, 0.09, -0.7, 1, tapeStrip);
      stand(out, cam, NB(2), S.BENCH_MOM, { expr: "stern", look: 0.7, gesture: gest(f, F.grounded, 600, "wag", 1) });
      if (f >= F.grounded) emo(out, cam, hcOf(S.BENCH_MOM), "anger", t);
      break;
    }
    case 5: case 6: {
      // L6 dad walks in across the courtyard (KC peeks from behind the NO FIBBING sign); L7 his shadow climbs the stairs
      // before he does; the gossips behind the door chain: "Here comes the biggest liar in the building!"
      const g = line === 5 ? S.dadShadowB(f) : S.dadShadowB(f) + 0.35 * S.dadCreep(f);
      dadClimb(out, cam, S.dadB, f, S.DAD_B0, S.DAD_C1, g, line === 6 ? S.dadCreep(f) : 0, f >= F.building7 ? "smile_closed" : "neutral");
      if (f >= S.KC0 && f < S.KC1) {
        const u = (f - S.KC0) / (S.KC1 - S.KC0), out1 = Math.min(1, u * 5, (1 - u) * 5);
        kc(out, cam, [S.KC_AT[0], S.KC_AT[1], S.KC_AT[2] - 0.16 * out1 + 0.06], { pose: "peek", expr: u > 0.5 ? "wink" : "grin", look: -1 }, 0.4);
      }
      const talking = line === 6;
      stand(out, cam, UNC, S.GOSSIP, { expr: talking && f >= F.here - 2 ? "sly" : "neutral", look: -0.9, talk: talking ? talkOf(S.HERE) : null,
        gesture: talking ? gest(f, F.biggest7, F.building7 + 20, "point", -1) : undefined }, { noShadow: true });
      stand(out, cam, NB(5), S.GOSSIP2, { expr: talking && f >= F.liar ? "laugh" : "sly", look: -0.9, gesture: talking ? gest(f, F.liar, 700, "facepalm", 1) : undefined }, { noShadow: true });
      if (talking && f >= F.here) emo(out, cam, hcOf(S.GOSSIP), "sparkle", t);
      if (f >= F.building7) emo(out, cam, hcOf(S.dadB(f)), "sweat", t);
      break;
    }
    case 7: {
      // L8 the school-bus stop: kids point and laugh; "Hey, shadow boy! What did your dad lie about today?"; the narrator
      // small, a sweat drop; his own tiny ordinary shadow
      const N = S.NARR_BUS;
      const nFo: FrontOpts = { expr: f < F.hey ? "nervous" : "pained", look: 0.5, headTilt: 6 };
      stand(out, cam, KIDW, N, nFo);
      floorSil(out, KIDW, silPose({ mode: "stand" }), N, 1.05, 0.5, -1);
      if (f >= F.boy) emo(out, cam, hcOf(N, S.HY_KID), "sweat", t, 0.8);
      S.BULLIES.forEach((p, i) => {
        const toN = sideOf(p, N);
        const lead = i === 0;
        stand(out, cam, BUL(i), p, { expr: lead ? (f >= F.hey - 2 ? "laugh" : "grin") : "laugh", facing: toN, look: 0.8 * toN,
          talk: lead ? talkOf(S.HEY) : null, gesture: lead ? gest(f, F.hey, F.today + 20, "point", toN) : gest(f, S.SEG[7] + 6 + 8 * i, 900, i === 1 ? "point" : "facepalm", toN) });
        floorSil(out, BUL(i), silPose({ mode: "stand" }), p, 1.05, 0.5, -1);
      });
      break;
    }
    default: {
      // ---------------- the flat (L9-L16) ----------------
      aptScene(out, cam, f, t, line);
    }
  }
  return out;
};

/** the dad's (and at the end the kid's) lie shadow on the flat's back wall: anchored so the head climbs toward the
 *  ceiling as it grows (the part below the floor is hidden by the floor), swaying against the lamp */
const aptWallSil = (out: Stage, who: Who, fo: FrontOpts, x: number, g: number, sway: number, dz = 0) => {
  const H = 2.16 * g, top = Math.min(2.78, 1.42 + 0.62 * (g - 1));
  wallSil(out, who, fo, [x - sway, top - 0.66 * H, S.APT.oz + 0.014 + dz], H, 0, 0);
};

const aptScene = (out: Stage, cam: CamInfo, f: number, t: number, line: number) => {
  const ST = S.SEATS, sway = 1.3 * Math.sin(S.lampSwing(f));
  const seated = (extra: FrontOpts = {}): FrontOpts => ({ mode: "rise", pose: 0, ...extra });
  const under = (extra: FrontOpts = {}): FrontOpts => ({ mode: "rise", pose: 0, seat: 0.12, ...extra });
  // ---- the narrator: walks in and slides under the table (L9), watches from there (L9-L14), sits at his place (L15-L16)
  if (line <= 13) {
    const walk = (ff: number): V3 => { const u = S.smooth((ff - S.A(6)) / (S.SLIDE0 - S.A(6))); return [S.KID_WALK0[0] + (S.KID_WALK1[0] - S.KID_WALK0[0]) * u, 0, S.KID_WALK0[2] + (S.KID_WALK1[2] - S.KID_WALK0[2]) * u]; };
    if (f < S.SLIDE0) { mover(out, cam, KIDW, walk, f, S.A(6) - 2, S.SLIDE0, "sly", { stride: 0.6 }); emo(out, cam, hcOf(walk(f), S.HY_KID), "sparkle", t, 0.7); }
    else {
      // sink from standing to a low sit (in-betweens), then slide on his bottom under the table
      const u = S.smooth((f - S.SLIDE0) / (S.SLIDE1 - S.SLIDE0)), sink = clamp01((f - S.SLIDE0) / 7);
      const p: V3 = [S.KID_WALK1[0] + (S.KID_UNDER[0] - S.KID_WALK1[0]) * u, S.KID_UNDER[1] * u, S.KID_WALK1[2] + (S.KID_UNDER[2] - S.KID_WALK1[2]) * u];
      const expr: Expr = line <= 9 ? "sly" : line === 10 || line === 11 ? "neutral" : line === 12 ? (f >= F.once - 4 ? "shock" : "neutral") : "pained";
      stand(out, cam, KIDW, p, { mode: "rise", pose: 1 - sink, seat: 0.12, expr, look: -0.5 }, { noShadow: true });
      const hc: V3 = [p[0], p[1] + S.HY_KID_FLOOR, p[2]];
      if (line === 12 && f >= F.once - 4) emo(out, cam, hc, "shock", t, 0.7);
      if (line === 13) emo(out, cam, hc, "tears", t, 0.8);
      if (line === 9 && f >= F.empty) emo(out, cam, hc, "question", t, 0.7);
    }
  } else {
    const fo = seated({ expr: line === 14 ? (f >= F.im - 2 ? "smile" : "neutral") : "smile_closed", look: -0.6, talk: line === 14 ? talkOf(S.FULL) : null,
      gesture: line === 14 ? (f < S.PUSH1 ? gest(f, S.PUSH0, S.PUSH1, "point", -1) : gest(f, F.full, F.dad15 + 30, "palm", -1)) : undefined });
    stand(out, cam, KIDW, ST.kid, fo, { noShadow: true });
    if (line === 15) {
      aptWallSil(out, KIDW, silPose(seated()), ST.kid[0] + 1.05, S.aptKid(f), sway * 0.8, 0.004);
      if (f >= F.grew16) emo(out, cam, hcOf(ST.kid, S.HY_KID_SIT), "sparkle", t, 0.8);
    }
  }
  // ---- mom: at the kitchen doorway (L9), setting the plates (L10), seated at the side (L11+)
  if (line === 8) stand(out, cam, MOMW, S.MOM_KITCHEN, { expr: "neutral", look: 0.6 });
  else if (line === 9) stand(out, cam, MOMW, S.MOM_SET, { expr: "smile", look: 0.7, gesture: gest(f, S.PLATE_LAND[0] - 8, S.PLATE_LAND[2] + 4, "palm", 1) });
  else stand(out, cam, MOMW, ST.mom, seated({ expr: line === 15 ? "relief_open" : "smile_closed", look: 0.7 }), { noShadow: true });
  // ---- the sister, eating (L10+)
  if (line >= 9) stand(out, cam, SISW, ST.sister, seated({ expr: line === 13 ? "grin" : "smile", look: line === 13 ? -1 : 0.4 }), { noShadow: true });
  // ---- dad (L10+): smiles, "I already ate.", his shadow over the whole wall; scoops his rice onto their plates (L14);
  // looks up at the kid (L15)
  if (line >= 9) {
    const eating = line === 13;
    const dFo = seated({
      expr: line === 10 ? (f >= F.i11 - 2 ? "smile" : "smile_closed") : line === 14 ? (f >= F.dad15 - 2 ? "relief_open" : "neutral") : line === 15 ? "relief" : "smile_closed",
      look: line === 14 ? 0.5 : 0, talk: line === 10 ? talkOf(S.IATE) : null,
      gesture: line === 10 ? gest(f, F.already, F.ate11 + 24, "chest", 1) : eating ? gest(f, S.RICE_A - 4, S.RICE_B + 16, "palm", -1) : undefined,
    });
    stand(out, cam, DADW, ST.dad, dFo, { noShadow: true });
    aptWallSil(out, DADW, silPose(dFo), ST.dad[0], line >= 11 ? S.aptDad(f) : 1.25, sway);
    if (line === 14 && f >= F.dad15) emo(out, cam, hcOf(ST.dad, S.HY_SIT), "tears", t, 0.8);
    if (line === 10 && f >= S.F.ate11) emo(out, cam, hcOf(ST.dad, S.HY_SIT), "sweat", t, 0.8);
  }
  // ---- the rice pot; dad's spoonfuls going onto their plates (L14)
  if (line >= 9 && line <= 14) card(out, "ricePot", 300, 240, [S.POT_AT[0], S.POT_AT[1] + 0.12, S.POT_AT[2]], 0.34, 0.27, ricePot);
  if (line === 13) {
    for (const [f0, to] of [[S.RICE_A, S.PLATE_SPOT[1]], [S.RICE_B, S.PLATE_SPOT[0]]] as [number, V3][]) {
      const u = (f - f0) / 12;
      if (u < 0 || u > 1) continue;
      const from: V3 = [S.SEATS.dad[0] + 0.1, S.TABLE.top + 0.1, S.PLATE_SPOT[2][2] + 0.1];
      card(out, "spoon", 240, 160, [from[0] + (to[0] - from[0]) * u, from[1] + 0.25 * Math.sin(u * Math.PI) + 0.06, from[2] + (to[2] - from[2]) * u], 0.22, 0.15, riceSpoon);
    }
  }
};
