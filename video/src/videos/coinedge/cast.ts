// The cast of "Why He Wrote on the Edge of Every Coin" as lit flat cards drawn with the shared rig (RETENTION.md 4d): the
// thief, the apprentice, the master minter, the mayor, the baker, two guards and the flower seller, all new for this short,
// and KC struck on one coin of the pile (his cameo). Every card gets a layered idle; quoted lines move the mouth of whoever
// speaks with a gesture on the stressed word; walkers have planted steps (gait). Hands that hold or work something are drawn
// to the thing itself: `hold` projects a world point onto the character's card and the arm reaches exactly there.
// The coins are real 3D models (coin.ts): this file only says where each one is.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, Outfit, FrontOpts, SideOpts, Gesture, OverInfo } from "./toon";
import { fxSweat, fxShock, fxAnger, fxStars } from "./fx";
import * as D from "./stoon";
import { CoinPlace } from "./coin";
import { talkShape, gestureK, idle, gait, Word } from "../../shared/actor/acting";
import * as S from "./story";
import { FPS, V3, F, clamp01, smooth, ramp, AX, BX, MX, CX } from "./story";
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
  /** night: unlit cards take the scene's light (lanterns and halos keep their own) */
  static tint = new THREE.Color(1, 1, 1);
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
    } else {
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0;
      if (/\|(staff1|halo)/.test(this.r!.key)) { this.mat.color.setRGB(0.9, 0.85, 0.8); this.soft.color.setRGB(1, 1, 1); } else { this.mat.color.copy(Fx.tint); this.soft.color.copy(Fx.tint); }
    }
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
export type Stage = { places: Place[]; fx: FxPlace[]; coins: CoinPlace[] };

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
const W = (seed: number, o: Outfit, okey: string, hy: number): Who => ({ seed, o, okey, hy });
const THIEF = W(17, D.THIEF, "thief", S.HY.thief), KID = W(31, D.KID, "kid", S.HY.kid), KID_WON = W(31, D.KID_WON, "kidWon", S.HY.kid), KID_TOP = W(31, D.KID_TOP, "kidTop", S.HY.kid);
const MINTER = W(43, D.MINTER, "minter", S.HY.minter), MINTER_RED = W(43, D.MINTER_RED, "minterRed", S.HY.minter);
const MAYOR = W(59, D.MAYOR, "mayor", S.HY.mayor), BAKER = W(5, D.BAKER, "baker", S.HY.baker);
const G1 = W(67, D.GUARD(0), "g1", S.HY.guard), G2 = W(73, D.GUARD(1), "g2", S.HY.guard), LADY = W(83, D.LADY, "lady", S.HY.lady), TODAY = W(31, D.TODAY, "today", S.HY.kid);

type Extra = Partial<Place> & { tag?: string };
/** a front card with the layered idle (RETENTION.md 4d: breathing, weight shift, lagging head, blinks; no card sway) */
const person = (cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Extra = {}): Place => {
  const sc = extra.scale ?? 1, d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.0 * sc, p[2]));
  const [w, h, k] = tier(d / sc), id = idle(TNOW, who.seed), { tag = "", ...ex } = extra;
  const f2: FrontOpts = { ...fo, breath: id.breath, tilt: (fo.tilt ?? 0) + id.tilt, headTilt: (fo.headTilt ?? 0) + id.headTilt,
    blink: Math.max(id.blink, Number(fo.blink) || 0), light: light2D(cam), seed: who.seed };
  return { key: `F|${who.okey}|${tag}|${fkey(f2)}`, x: p[0], y: p[1], z: p[2], draw: (pp: Pen) => bodyFront(pp, who.o, f2), size: [w, h, k], ...ex };
};
const stand = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Extra = {}) => {
  out.places.push(person(cam, who, p, { mode: "stand", ...fo }, extra));
  if (!extra.noShadow) blob(out, p[0], 0, p[2], extra.scale ?? 1);
};
/** a side-view walker: planted steps from gait(), facing the way it moves on screen */
const walk = (out: Stage, cam: CamInfo, who: Who, posAt: (f: number) => V3, f: number, f0: number, f1: number, so: SideOpts, stride = 0.85, extra: Extra = {}) => {
  const g = gait(posAt, f, f0, f1, { stride, run: false }), p = posAt(f), right = g.dir[0] * cam.right.x + g.dir[1] * cam.right.z >= 0;
  const [w, h, k] = tier(cam.pos.distanceTo(tmp.set(p[0], 1, p[2]))), id = idle(TNOW, who.seed);
  const s2: SideOpts = { mode: g.mode, feet: g.feet, breath: id.breath, blink: id.blink, light: light2D(cam), seed: who.seed, ...so };
  out.places.push({ key: `S|${who.okey}|${fkey(s2)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => bodySide(pp, who.o, s2), size: [w, h, k], mirror: !right, ...extra });
  blob(out, p[0], 0, p[2]);
  return p;
};

// ---------------- arms that reach a world point ----------------
/** a world point as seen on the card of somebody standing at `base` (design units): follow the lens's ray to the card */
const onCard = (cam: CamInfo, base: V3, P: V3): [number, number] => {
  const yaw = Math.atan2(cam.pos.x - base[0], cam.pos.z - base[2]), nx = Math.sin(yaw), nz = Math.cos(yaw);
  const dx = P[0] - cam.pos.x, dy = P[1] - cam.pos.y, dz = P[2] - cam.pos.z;
  const t = ((base[0] - cam.pos.x) * nx + (base[2] - cam.pos.z) * nz) / (dx * nx + dz * nz || 1e-6);
  const X = cam.pos.x + dx * t - base[0], Y = cam.pos.y + dy * t - base[1], Z = cam.pos.z + dz * t - base[2];
  return [300 + (X * nz - Z * nx) / SU, 975 - Y / SU];
};
type Hold = { L?: V3; R?: V3; /** draw the arms over the head (a coin held up to the eye) */ over?: boolean; broom?: number; broomSide?: boolean; /** this side's arm is drawn by `limb` (in front of everything) */ hide?: 0 | 1 };
/** front options + cache tag for arms that reach world points: L / R = the hand on the left / right of the screen; a side
 *  that has no target hangs; broom = the sweep (-1 .. 1) with both hands on the stick */
const hold = (cam: CamInfo, base: V3, h: Hold): { fo: Partial<FrontOpts>; tag: string } => {
  const r2 = (p?: V3) => (p ? (onCard(cam, base, p).map((v) => Math.round(v / 2) * 2) as [number, number]) : undefined);
  const L = r2(h.L), R = r2(h.R), bk = h.broom === undefined ? undefined : q(h.broom, 24);
  return {
    tag: `h${L ?? ""}|${R ?? ""}|${h.over ? 1 : 0}|${bk ?? ""}|${h.broomSide ? 1 : 0}|${h.hide ?? ""}`,
    fo: { noArms: true, over: (p: Pen, g: OverInfo, layer) => {
      if (bk !== undefined) { if (layer === "body") D.broomHeld(p, g, bk); return; }
      if (h.broomSide && layer === "body") {
        const x = 300 - 66 * g.u, top: [number, number] = [x + 6 * g.u, g.chin - 0.1 * g.HH];
        p.band([top, [x - 4 * g.u, 940]], "#c98a4a", 4.6 * g.u, 1.8 * g.u, "round");
        p.poly([[x - 12 * g.u, 928], [x + 4 * g.u, 928], [x + 17 * g.u, 962], [x - 25 * g.u, 962]], "#e8b84a", 2.4 * g.u);
        D.reach(p, g, 0, [x + 3 * g.u, g.chin + 0.42 * g.HH]);
      }
      const side = (s: 0 | 1, t?: [number, number]) => {
        if (h.hide === s) return;
        if (t) { if ((layer === "head") === !!h.over) D.reach(p, g, s, t); }
        else if (layer === "body" && !(s === 0 && h.broomSide)) { const S0 = g.sh[s], o = s ? 1 : -1; D.reach(p, g, s, [S0[0] + o * 11 * g.u, g.chin + 1.02 * g.HH], false); p.ell(S0[0] + o * 11 * g.u, g.chin + 1.02 * g.HH, 7.6 * g.u, 7.2 * g.u, g.skin, 2.4 * g.u); }
      };
      side(0, L); side(1, R);
    } },
  };
};
/** a standing character whose hands are on something */
const holder = (out: Stage, cam: CamInfo, who: Who, p: V3, h: Hold, fo: FrontOpts, extra: Extra = {}) => { const a = hold(cam, p, h); stand(out, cam, who, p, { ...fo, ...a.fo }, { ...extra, tag: a.tag }); };
const talkOf = (line: Word[]) => talkShape(line, TNOW);
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => { const k = gestureK(f, f0 - 6, f1); return k ? { name, k, side, t: TNOW } : undefined; };
const pose = (name: Gesture, side: -1 | 1 = 1, k = 1) => ({ name, k, side, t: TNOW });

// ---------------- effects ----------------
/** a camera-facing card beside / in front of a point: dx, dy on screen (m), toward = metres closer to the lens */
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, o: { soft?: boolean; toward?: number; rot?: number } = {}) => {
  const tw = o.toward ?? 0.12, c = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  out.fx.push({ key, cw, ch, draw, w, h, soft: o.soft, rot: o.rot,
    x: at[0] + cam.right.x * dx + cam.up.x * dy + c.x * tw, y: at[1] + cam.right.y * dx + cam.up.y * dy + c.y * tw, z: at[2] + cam.right.z * dx + cam.up.z * dy + c.z * tw });
};
/** the world point `near` would use (for a hand on that card) */
const nearAt = (cam: CamInfo, at: V3, dx: number, dy: number, tw = 0.12): V3 => {
  const c = new THREE.Vector3(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  return [at[0] + cam.right.x * dx + cam.up.x * dy + c.x * tw, at[1] + cam.right.y * dx + cam.up.y * dy + c.y * tw, at[2] + cam.right.z * dx + cam.up.z * dy + c.z * tw];
};
const emo = (out: Stage, cam: CamInfo, p: V3, hy: number, kind: "sweat" | "shock" | "anger" | "stars", t: number) => {
  const tq = q(t % 1, 15), hc: V3 = [p[0], p[1] + hy, p[2]];
  if (kind === "sweat") { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.27, 0.1, `sweat${u}`, 200, 300, 0.12, 0.18, (pp) => fxSweat(pp, u)); }
  else if (kind === "shock") near(out, cam, hc, 0, 0.02, `shock${tq}`, 500, 500, 0.95, 0.95, (pp) => fxShock(pp, tq));
  else if (kind === "stars") near(out, cam, hc, 0, 0.3, `stars${tq}`, 400, 200, 0.6, 0.3, (pp) => fxStars(pp, tq));
  else near(out, cam, hc, 0.31, 0.08, `anger${tq}`, 260, 260, 0.2, 0.2, (pp) => fxAnger(pp, tq));
};
const sparkle = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, f: number, f0: number, size = 0.2, n = 16) => {
  const u = (f - f0) / n; if (u <= 0 || u >= 1) return; const uq = q(u, 16);
  near(out, cam, at, dx, dy, `glint${uq}`, 300, 300, size, size, (p) => D.glint(p, uq), { soft: true, toward: 0.2 });
};
/** a forearm (360 x 1000) whose fingertip lands on `tip`; rot = the card's turn on screen (0 = reaching up from below) */
const forearm = (out: Stage, cam: CamInfo, key: string, tip: V3, rot: number, h: number, draw: (p: Pen) => void, toward = 0.05) => {
  const ax = Math.sin(-rot), ay = Math.cos(-rot), d = 0.476 * h;
  near(out, cam, tip, -ax * d, -ay * d, key, 360, 1000, h * 0.36, h, draw, { rot, toward });
};
/** shoulders of each figure on its card (design units, from the rig): [left x, right x, y] */
const SHO: Record<string, [number, number, number]> = { thief: [243, 357, 509], baker: [213, 387, 473] };
/** a whole arm in FRONT of the scene, from a figure's shoulder to a world point H: one outlined curve with a cuff and a
 *  hand, so a hand that works over the counter is always joined to its owner (draft 1 used loose forearms: the owner saw a
 *  cut-off hand). out = which way the elbow bows on screen (m), w = the arm's width at the body (m) */
const limb = (out: Stage, cam: CamInfo, key: string, who: Who, base: V3, side: 0 | 1, H: V3, hand: "flat" | "point" | "none", elbow: [number, number], toward = 0.06, w = 0.036) => {
  const [l, r, sy] = SHO[who.okey], yaw = Math.atan2(cam.pos.x - base[0], cam.pos.z - base[2]), dx = ((side ? r : l) - 300) * SU;
  const Sh = new THREE.Vector3(base[0] + dx * Math.cos(yaw), base[1] + (975 - sy) * SU, base[2] - dx * Math.sin(yaw)), Hv = new THREE.Vector3(...H);
  const dep = (v: THREE.Vector3) => v.clone().sub(cam.pos).dot(cam.fwd), d0 = dep(Hv) - toward;
  const on = (v: THREE.Vector3): [number, number] => { const q2 = v.clone().sub(cam.pos).multiplyScalar(d0 / dep(v)); return [q2.dot(cam.right), q2.dot(cam.up)]; };
  const a = on(Sh), b = on(Hv), k = d0 / dep(Sh), e: [number, number] = [(a[0] + b[0]) / 2 + elbow[0] * k, (a[1] + b[1]) / 2 + elbow[1] * k];
  const xs = [a[0], b[0], e[0]], ys = [a[1], b[1], e[1]], cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const sz = Math.ceil((Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 0.26) * 10) / 10, n = 1000, px = (v: [number, number]): [number, number] => [Math.round(((v[0] - cx) / sz + 0.5) * n), Math.round((0.5 - (v[1] - cy) / sz) * n)];
  const pa = px(a), pb = px(b), pe = px(e), pw = ((w * k) / sz) * n, o2 = who.o;
  const c = cam.pos.clone().addScaledVector(cam.fwd, d0).addScaledVector(cam.right, cx).addScaledVector(cam.up, cy);
  out.fx.push({ key: `limb${key}${hand}${pa}|${pb}|${pe}|${Math.round(pw)}`, cw: n, ch: n, draw: (p) => D.limb(p, pa, pb, pe, pw, o2.jacket, o2.skin!, hand), x: c.x, y: c.y, z: c.z, w: sz, h: sz });
};
/** the same outlined arm from any world point (side-view walkers, whose card has no fixed front shoulder) */
const limbFrom = (out: Stage, cam: CamInfo, key: string, A: V3, H: V3, who: Who, elbow: [number, number], w = 0.036) => {
  const c = new THREE.Vector3((A[0] + H[0]) / 2, (A[1] + H[1]) / 2, (A[2] + H[2]) / 2), P = (v: V3): [number, number] => { const d = new THREE.Vector3(...v).sub(c); return [d.dot(cam.right), d.dot(cam.up)]; };
  const a = P(A), b = P(H), sz = 0.9, n = 800, px = (v: [number, number]): [number, number] => [Math.round((v[0] / sz + 0.5) * n), Math.round((0.5 - v[1] / sz) * n)], pa = px(a), pb = px(b), pe = px([(a[0] + b[0]) / 2 + elbow[0], (a[1] + b[1]) / 2 + elbow[1]]), pw = (w / sz) * n;
  out.fx.push({ key: `limb${key}${pa}|${pb}|${pe}`, cw: n, ch: n, draw: (p) => D.limb(p, pa, pb, pe, pw, who.o.jacket, who.o.skin!, "none"), x: c.x - cam.fwd.x * 0.03, y: c.y - cam.fwd.y * 0.03, z: c.z - cam.fwd.z * 0.03, w: sz, h: sz });
};
const FLAT = -Math.PI / 2;

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], coins: [] };
  const f = id === S.COVER_ID ? S.COVER_STAGE : f0, t = f / FPS;
  SUN = cam.sun.clone().normalize(); TNOW = t; CAM = cam;
  switch (S.placeOf(id)) {
    case "ALLEY": stageAlley(out, cam, id, f, t); break;
    case "BAKERY": stageBakery(out, cam, id, f, t); break;
    case "STREET": stageStreet(out, cam, id, f, t); break;
    case "MINT": stageMint(out, cam, id, f, t); break;
    case "MACRO": stageMacro(out, cam, id, f); break;
    case "DIE": stageDie(out, cam, f, t); break;
    default: stageModern(out, cam, f);
  }
  return out;
};

// ---------------- ALLEY: the thief at work ----------------
const stageAlley = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const day = id === 9 || id === 13, sn = S.snipAt(f), k = q(sn, 12);
  const spin = 0.1 * Math.sin(t * 1.7);
  // the coin: plain at night; with its new rim by day, a bald patch growing where the shears bite
  const cutK = day ? (id === 9 ? ramp(f, S.A(9) + 14, S.B(9)) * 0.8 : 0.35 + 0.65 * ramp(f, S.A(13), F.sliver + 4)) : 0.9;
  out.coins.push({ at: S.WORK, r: S.WORK_R, t: S.WORK_T, kind: day ? "edge" : "plain", yaw: S.WORK_YAW, pitch: -0.12, spin, cut: { c: 30 - (spin * 180) / Math.PI, hw: 20, k: q(cutK, 30) } });
  // the shears: the blades close on the rim, the fist is on the grips
  const w = 0.46, h = 0.368, dx = 0.3 * w, dy = 0.015 - 0.02 * sn, rot = 0.3;
  near(out, cam, S.BITE, dx, dy + 0.04, `shears${k}`, 500, 400, w, h, (p) => D.shears(p, 1 - k), { toward: 0.05, rot });
  const fist = nearAt(cam, S.BITE, dx + 0.085, dy + 0.066, 0.03);
  // the left hand under the coin, its thumb over the near face
  const under: V3 = [S.WORK[0] - 0.1, S.WORK[1] - 0.13, S.WORK[2]];
  near(out, cam, under, 0.01, 0.035, "pinch", 200, 200, 0.12, 0.12, (p) => D.pinch(p), { toward: 0.09 });
  // flecks of silver falling onto the barrel
  const u = q((t * 1.5) % 1, 15);
  near(out, cam, S.BITE, 0.04, -0.12, `flecks${u}`, 400, 500, 0.2, 0.25, (p) => D.flecks(p, u), { toward: 0.02 });
  if (id === 1 && f >= F.making - 12) S.ROW.forEach((c, i) => {
    const d = clamp01((f - (F.making - 8) - i * 8) / 7), y = c.at[1] + 0.012 + 0.5 * (1 - d * d);
    if (d > 0) out.coins.push({ at: [c.at[0], y, c.at[2]], r: c.r, t: 0.022, kind: "plain", pitch: FLAT + 0.5 * (1 - d), yaw: 0.3 * i, cut: { c: 250 + 40 * i, hw: 24, k: i ? 1 : 0 } });
  });
  if (id === 13 && f >= F.sliver - 2) { const v = clamp01((f - F.sliver + 2) / 16); near(out, cam, S.BITE, 0.02 + 0.16 * v, 0.1 + 0.3 * v - 0.5 * v * v, "sliver", 300, 200, 0.16, 0.107, D.sliver, { rot: 5 * v, toward: 0.12 }); }
  // his eyes: on the coin, then a sneaky look to each side
  const look = id === 1 ? (f < 16 ? 0.9 : f < 34 ? -0.9 : 0.2) : 0.35;
  limb(out, cam, "shear", THIEF, S.THIEF_A, 1, fist, "none", [0.13, -0.1], 0);
  holder(out, cam, THIEF, S.THIEF_A, { L: under, hide: 1 }, { expr: "scheme", look, headTilt: 5 + 3 * Math.sin(t * 2.1), tilt: 2 });
};

// ---------------- BAKERY ----------------
/** where a pan of the scale hangs: side -1 the weight's pan, 1 the coin's */
export const panAt = (side: -1 | 1, f: number): V3 => { const b = S.beamAt(f); return [S.SCALE[0] + side * 0.27 * Math.cos(b), S.SCALE[1] + 0.07 - side * 0.27 * Math.sin(b), S.SCALE[2]]; };
const stageBakery = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const cut = { c: 300, hw: 20, k: 1 };
  if (id === 2) {
    const pan = panAt(1, f), d = clamp01((f - (S.DROP2 - 9)) / 9);
    out.coins.push({ at: [pan[0], pan[1] + 0.052 + 0.17 * (1 - d * d), pan[2]], r: 0.1, t: 0.03, kind: "plain", pitch: FLAT + 0.42 + 0.5 * (1 - d), cut: { c: 200, hw: 24, k: 1 } });
    if (f < F.and - 4) {
      const B = S.BAKER_S, k = ramp(f, S.DROP2 - 3, S.DROP2 + 9), up = ramp(f, F.coins + 6, F.lighter), shake = f > F.lighter && f < F.yells + 10 ? 0.035 * Math.sin(f * 1.3) : 0;
      // his near hand drops the coin on the pan and comes to rest on the counter; then the other fist goes up beside his face
      const mixV = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      const L = mixV([pan[0] - 0.02, pan[1] + 0.23, pan[2]], [B[0] - 0.32, 0.97, 0.2], k), R = mixV([B[0] + 0.28, 0.97, 0.1], [B[0] + 0.33, 1.28 + shake, -0.1], up);
      holder(out, cam, BAKER, B, { R, L }, { expr: f < S.DROP2 ? "doubt" : "angry", talk: talkOf(S.BAKER_Q), look: 0.6, tilt: 3 * ramp(f, F.lighter - 6, F.lighter) + 1.2 * Math.sin(f * 1.1) * ramp(f, F.lighter - 4, F.lighter) * (1 - ramp(f, F.yells, F.yells + 8)), headTilt: f < S.DROP2 ? 4 : 5 });
    } else {
      // he waves her coin away; she looks at it again
      const C = S.BAKER_C, L = S.CUST, c: V3 = [BX + 0.6, 1.14, 0.42], s = 0.02 * Math.sin(t * 7);
      stand(out, cam, BAKER, C, { expr: "grump", gesture: gest(f, F.nobody, F.money_2 + 12, "wag", 1) ?? pose("cross"), look: 0.6, headTilt: f > F.nobody ? 5 * Math.sin((f - F.nobody) * 0.42) : 0 });
      out.coins.push({ at: [c[0], c[1] + s, c[2]], r: 0.1, t: 0.03, kind: "plain", yaw: -0.4, cut: { c: 160, hw: 26, k: 1 } });
      holder(out, cam, LADY, L, { L: [c[0] + 0.1, c[1] - 0.03 + s, c[2] - 0.05] }, { expr: f < F.trusts ? "joy" : "worry", look: -0.7, headTilt: f < F.trusts ? 0 : -5 });
    }
    return;
  }
  if (id === 10) {
    const C = S.BAKER_C, p = S.strollIn(f), moving = f < F.buy + 4;
    if (f < S.PICK11 + 2) {
      // he strolls in with his best smile and puts the coin on the counter
      if (moving) walk(out, cam, THIEF, S.strollIn, f, S.A(10) - 10, F.buy + 4, { expr: "joy", gesture: { name: "palm", k: ramp(f, F.tries, F.tries + 8), t } });
      else stand(out, cam, THIEF, p, { expr: "joy", gesture: pose("palm", -1), look: -0.6 });
      const on = f >= S.PUT10 - 8, d = clamp01((f - S.PUT10 + 8) / 8);
      if (on) out.coins.push({ at: [S.SPOT[0] + 0.3 * (1 - d), S.SPOT[1] + 0.02 + 0.18 * (1 - d) * d * 4 + 0.16 * (1 - d), S.SPOT[2] - 0.1 * (1 - d)], r: 0.1, t: 0.034, kind: "edge", pitch: FLAT, spin: 2 * (1 - d), cut });
      stand(out, cam, BAKER, C, { expr: "smug", gesture: pose("hips"), look: 0.6 });
    } else if (f < F.slides - 7) {
      // he holds it up to his eye and turns the rim
      const up = ramp(f, S.PICK11, S.PICK11 + 14), c: V3 = [C[0] + 0.4, 1.04 + 0.3 * up, C[2] + 0.2], turn = ramp(f, F.looks_2 - 4, F.edge_3 + 8);
      out.coins.push({ at: c, r: 0.15, t: 0.05, kind: "edge", yaw: -1.0 + 0.2 * Math.sin(t * 2), pitch: 0.08, spin: -1.7 + 1.75 * turn, cut: { c: 0, hw: 20, k: 1 } });
      holder(out, cam, BAKER, C, { R: [c[0] + 0.02, c[1] - 0.15, c[2]], L: [C[0] - 0.4, 0.97, 0.36], over: false }, { expr: f < F.edge_3 ? "doubt" : "grump", look: 0.9, headTilt: 6 * up, blink: f > F.edge_3 - 2 && f < F.edge_3 + 2 ? 1 : 0 });
      stand(out, cam, THIEF, S.CUST, { expr: "joy", gesture: pose("palm", -1), look: -0.6 });
    } else {
      // the coin goes back across the counter under two flat fingers
      const k = ramp(f, S.SLIDE11 - 3, F.right_2 + 2), c: V3 = [BX + 0.02 + 0.4 * k, S.SPOT[1] + 0.02, 0.56 + 0.1 * k];
      out.coins.push({ at: c, r: 0.1, t: 0.034, kind: "edge", pitch: FLAT, spin: 0.3 + 0.4 * k, cut: { c: 262, hw: 20, k: 1 } });
      const back = ramp(f, F.back - 4, F.back + 8), rest: V3 = [C[0] + 0.3, S.SPOT[1] + 0.03, 0.42], h0: V3 = [c[0] - 0.03, c[1] + 0.035, c[2] + 0.02];
      limb(out, cam, "slide", BAKER, C, 1, [h0[0] + (rest[0] - h0[0]) * back, h0[1] + 0.05 * Math.sin(Math.PI * back), h0[2] + (rest[2] - h0[2]) * back], "flat", [0.1, 0.02], 0.05, 0.042);
      holder(out, cam, BAKER, C, { hide: 1, L: [C[0] - 0.4, 0.97, 0.36] }, { expr: "grump", look: 0.7, headTilt: -3 });
      stand(out, cam, THIEF, S.CUST, { expr: f < F.right_2 + 3 ? "joy" : "shock", gesture: f < F.right_2 + 3 ? pose("palm", -1) : pose("up", 1, gestureK(f, F.right_2 + 3, 9999)), look: -0.4, headTilt: f < F.right_2 + 3 ? 0 : -5 });
    }
    return;
  }
  // id 15: the sack, the bun, the dust
  const C = S.BAKER_16, T = S.CUST, sx = BX + 0.38, sz = 0.6;
  const land = f >= S.SACK, dy = land ? 0 : 0.02 + 0.2 * Math.sin(Math.PI * clamp01((f - S.SACK + 12) / 12)), sq = land ? q(Math.exp(-(f - S.SACK) / 4) * Math.cos((f - S.SACK) * 0.9), 12) : 0, sw = 0.44;
  if (f < F.so + 2) {
    out.fx.push({ key: `sack${sq}`, cw: 560, ch: 560, draw: (p) => D.sack(p, sq), x: sx, y: S.COUNTER.top + sw / 2 - 0.018 + dy, z: sz, w: sw, h: sw, face: true });
    // coins spilling out when it lands
    if (land) for (let i = 0; i < 3; i++) { const u = clamp01((f - S.SACK - i * 2) / 13), a = [-0.5, 0.15, 0.6][i]; out.coins.push({ at: [sx - 0.05 + 0.2 * a + 0.22 * a * u, S.COUNTER.top + 0.014 + 0.3 * u * (1 - u), sz + 0.1 + 0.1 * u], r: 0.055, t: 0.018, kind: "edge", pitch: FLAT + 5 * (1 - u), spin: i, cut }); }
    const gk = f < S.SACK + 4;
    if (gk) holder(out, cam, THIEF, T, { L: [sx + 0.03, S.COUNTER.top + 0.33 + dy, sz - 0.05], R: [sx + 0.11, S.COUNTER.top + 0.28 + dy, sz - 0.05] }, { expr: "joy", look: -0.5 });
    else if (f < S.WANT) stand(out, cam, THIEF, T, { expr: "joy", gesture: pose("hips"), look: -0.5, headTilt: 4 });
    else stand(out, cam, THIEF, T, { expr: f < S.PULL ? "joy" : "worry", gesture: pose("palm", -1), look: -0.7, headTilt: 4 });
    if (f < S.PULL - 14) stand(out, cam, BAKER, C, { expr: "doubt", gesture: pose("cross"), look: 0.7 });
    else holder(out, cam, BAKER, C, { hide: 0 }, { expr: f < S.PULL ? "doubt" : "smug", look: f < S.PULL ? 0.5 : 0.8, headTilt: 3 });
  }
  // the bun: the glass cover comes down on "one"
  const bt = q(t % 1, 12);
  out.fx.push({ key: `bun${bt}`, cw: 400, ch: 300, draw: (p) => D.bun(p, bt), x: S.BUN[0], y: S.BUN[1] + 0.195, z: S.BUN[2], w: 0.26, h: 0.195, face: true });
  if (f >= S.WANT && f < F.so + 4) {
    // the baker alone with the bun (a reaching arm whose owner is out of frame looked like a third arm on him): his arm
    // brings the glass cover down by its knob
    const dn = S.coverY(f), on = ramp(f, S.PULL - 24, S.PULL - 12), K: V3 = [S.BUN[0], S.BUN[1] + 0.375 + dn, S.BUN[2] + 0.02], r0: V3 = [C[0] - 0.36, 0.97, 0.36];
    if (f >= S.PULL - 14 && f < F.so + 2) limb(out, cam, "cover", BAKER, C, 0, [r0[0] + (K[0] - r0[0]) * on, r0[1] + (K[1] - r0[1]) * on, r0[2] + (K[2] - r0[2]) * on], "flat", [-0.02, 0.1], 0.03, 0.042);
  }
  if (f >= F.so + 2) {
    // one more try: the silver dust
    const k = q(Math.min(ramp(f, S.POUR0, S.POUR0 + 6), 1 - ramp(f, S.POUR1, S.POUR1 + 6)), 10), px = BX + 0.5, hx: V3 = [px + 0.06, 1.22, 0.5], tq = q(t % 5, 30);
    out.fx.push({ key: `pouch${k ? tq : 0}|${k}`, cw: 400, ch: 600, draw: (p) => D.pouch(p, tq, k), x: px, y: S.COUNTER.top + 0.22, z: 0.58, w: 0.32, h: 0.48, face: true });
    holder(out, cam, THIEF, T, { L: hx }, { expr: f < F.dust ? "joy" : "worry", look: -0.7, headTilt: -6 });
    const mad = f >= F.dust - 2;
    if (mad) { holder(out, cam, BAKER, C, { broom: -0.3 + 0.25 * Math.sin(t * 8) }, { expr: "angry", look: 0.8, headTilt: -4, tilt: -3 * ramp(f, F.and_8, F.and_8 + 8) }); if (f >= F.and_8) emo(out, cam, C, BAKER.hy, "anger", t); }
    else stand(out, cam, BAKER, C, { expr: "doubt", gesture: pose("hips"), look: 0.6 });
  }
};

// ---------------- STREET ----------------
/** a guard's staff: carried upright a hand ahead of the body */
const staffAt = (out: Stage, p: V3, ahead: number, glow: number, lift = 0) => out.fx.push({ key: `staff${glow}`, cw: 200, ch: 1100, draw: (pp) => D.staff(pp, glow), x: p[0] + ahead, y: 0.98 + lift, z: p[2] + 0.06, w: 0.356, h: 1.96, face: true });
const stageStreet = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  if (id === 3) { walk(out, cam, MAYOR, S.mayorWalk, f, S.SEG[2] - 9, F.fix - 4, { expr: "angry" }, 0.8); return; }
  if (id === 5) {
    for (const [who, at] of [[G1, S.g1At], [G2, S.g2At]] as const) { const p = walk(out, cam, who, at, f, S.NIGHT0, S.NIGHT1, { expr: who === G2 && f > F.them ? "smug" : "grump", gesture: { name: "palm", k: 1, t } }, 0.72), lf = 0.02 * Math.abs(Math.sin(t * 5)); staffAt(out, p, 0.3, 1, lf); near(out, cam, [p[0] + 0.3, 1.71 + lf, p[2] + 0.06], 0, 0, "halo", 200, 200, 0.95, 0.95, (pp) => D.halo(pp), { soft: true, toward: -0.3 }); }
    // four big silver buttons sewn down the back of the rear guard's red coat: each one is snipped, hops off, bounces on
    // the cobbles and stays there while the guards march on
    const G = S.g2At(f), R = 0.046;
    S.BTN.forEach((o, i) => {
      const f0 = S.SNIPS[i] + 1;
      if (f < f0) { out.coins.push({ at: [G[0] + o[0], o[1], G[2] + o[2]], r: R, t: 0.02, kind: "plain", face: "button", yaw: 0.1 }); return; }
      const g0 = S.g2At(f0), u = (f - f0) / FPS, v0 = 1.1, fall = (v0 + Math.sqrt(v0 * v0 + 2 * 7.5 * o[1])) / 7.5, y = u < fall ? o[1] + v0 * u - 3.75 * u * u : Math.abs(Math.sin((u - fall) * 11)) * 0.16 * Math.exp(-(u - fall) * 5);
      out.coins.push({ at: [g0[0] + o[0] - 0.3 * Math.min(u, fall + 0.3), Math.max(0.02, y), g0[2] + o[2] + 0.28 * Math.min(1, u / fall)], r: R * 1.15, t: 0.02, kind: "plain", face: "button", yaw: 0.4 * i, pitch: u < fall + 0.35 ? 14 * u : FLAT });
      sparkle(out, cam, [G[0] + o[0], o[1], G[2] + 0.1], 0, 0, f, f0 - 1, 0.2, 9);
    });
    // he walks in their footsteps, knees high, bent forward, the shears out in front of him at the next button
    const reachK = ramp(f, S.CREEP0 + 4, S.CREEP1 + 2), tp = S.tipAt(f), n = S.SNIPS.findIndex((x) => f < x + 4), b = S.BTN[n < 0 ? 3 : n], nx = S.SNIPS[n < 0 ? 3 : n];
    walk(out, cam, THIEF, S.tipAt, f, S.NIGHT0, S.NIGHT1, { expr: "scheme", gesture: reachK > 0.02 ? undefined : { name: "up", k: 0.35 + 0.12 * Math.sin(t * 6), t }, noNearArm: reachK > 0.02, stomp: 1.6 }, 0.55, { roll: -0.1 });
    if (reachK > 0.02) {
      const o = q(f < nx - 6 ? 1 : f < nx ? 1 - smooth((f - nx + 6) / 6) : 0.1, 10), tipX = G[0] + b[0] - 0.02, y = 0.9 + (b[1] - 0.9) * reachK, w = 0.36, x = tp[0] + 0.1 + (tipX - 0.5 * w * 0.84 - tp[0] - 0.1) * reachK;
      near(out, cam, [x, y, tp[2] + 0.1], 0, 0, `shears${o}`, 500, 400, -w, w * 0.8, (p) => D.shears(p, o), { toward: 0.06, rot: 0.0 });
      limbFrom(out, cam, "snip", [tp[0] + 0.02, 1.0, tp[2] + 0.06], [x - 0.3 * w * 0.9, y + 0.0, tp[2] + 0.1], THIEF, [0.0, -0.09]);
    }
    return;
  }
  // id 16: out of the door in a cloud of silver and flour; he lands sitting, the sack lands beside him
  const D0 = S.DOORB, u = clamp01((f - S.OUT) / 19), land = u >= 1, b = land ? Math.abs(Math.sin((f - S.OUT - 19) * 0.5)) * Math.exp(-(f - S.OUT - 19) / 6) * 0.12 : 0;
  const p: V3 = [D0[0] + 0.1 + 0.62 * u, 1.5 * u * (1 - u) + 0.25 * (1 - u) + b, D0[2] + 0.1 + 1.75 * u];
  if (f >= S.OUT - 4) {
    stand(out, cam, THIEF, p, land ? { mode: "sit", expr: "dazed", headTilt: 8 * Math.sin(t * 7) } : { mode: "fall", expr: "shock" }, { roll: land ? 0 : 0.5 - 0.9 * u });
    if (land) emo(out, cam, [p[0], 0, p[2]], 0.62, "stars", t);
    const v = clamp01((f - S.OUT - 2) / 21), sxw: V3 = [D0[0] - 0.05 - 0.45 * v, 0.2 + 1.5 * v * (1 - v), D0[2] + 0.2 + 1.5 * v];
    out.fx.push({ key: "sack0", cw: 560, ch: 560, draw: (pp) => D.sack(pp, 0), x: sxw[0], y: sxw[1], z: sxw[2], w: 0.44, h: 0.44, face: true, rot: 2.4 * (1 - v) });
    for (let i = 0; i < 6; i++) { const w = clamp01((f - S.OUT - 1 - i) / (16 + 2 * i)), a = -0.9 + i * 0.36; out.coins.push({ at: [D0[0] + 0.15 + a * 1.1 * w, 0.02 + (1.3 + 0.5 * hh(i, 2)) * 2.4 * w * (1 - w), D0[2] + 0.3 + (1.3 + 0.7 * hh(i, 3)) * w], r: 0.075, t: 0.024, kind: "edge", pitch: FLAT + 9 * (1 - w), yaw: i, cut: { c: 60 * i, hw: 20, k: 1 } }); }
  }
  const c = (f - S.OUT + 3) / 34;
  if (c > 0 && c < 1) { const cq = q(c, 34), s = 1.5 + 1.1 * cq; near(out, cam, [D0[0] + 0.1, 0.85 + 0.2 * cq, D0[2] + 0.45 + 0.5 * cq], 0, 0, `cloud${cq}`, 900, 900, s, s, (pp) => { pp.g.globalAlpha = 1 - smooth((cq - 0.4) / 0.5); D.dustCloud(pp, cq); pp.g.globalAlpha = 1; }, { soft: true, toward: 0 }); }
  if (f >= S.OUT + 8) holder(out, cam, BAKER, [D0[0] - 0.24, 0, D0[2] + 0.35], { broom: Math.sin((f - S.OUT) * 0.42) }, { expr: "angry", look: 0.5, tilt: 4 * Math.sin((f - S.OUT) * 0.42) });
};

// ---------------- MINT ----------------
const stageMint = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const calendar = (fl: number, n = 1) => out.fx.push({ key: `cal${fl}|${n}`, cw: 420, ch: 520, draw: (p) => D.calendar(p, fl, n), x: S.CAL[0], y: S.CAL[1], z: S.CAL[2], w: 0.6, h: 0.743, fixed: 0 });
  if (id !== 6) calendar(1, id === 4 ? 7 : id === 17 ? 0 : 1);
  if (id === 4) return stageMeeting(out, cam, f, t);
  if (id === 6) {
    // the morning pile: every thick coin has a bite out of it; one of them is struck with KC's face
    const bites = (a: number) => [{ c: a, hw: 40 }, { c: a + 92, hw: 34 }, { c: a + 205, hw: 43 }];
    // two of them stand in front, face to the lens: the missing metal reads at once
    for (const [dx, yaw, a] of [[-0.25, 0.3, 30], [0.28, -0.34, 150]]) out.coins.push({ at: [S.PILE[0] + dx, S.PILE[1] + 0.115, S.PILE[2] + 0.2], r: 0.135, t: 0.07, kind: "plain", yaw, pitch: -0.3, cuts: bites(a) });
    for (let i = 0; i < 12; i++) {
      const a = hh(i, 1) * 6.28, ring = i < 7 ? 0.2 : 0.08, lv = i < 7 ? 0 : 1, x = S.PILE[0] + ring * Math.cos(i * 0.9 + 0.3), z = S.PILE[2] + 0.6 * ring * Math.sin(i * 0.9 + 0.3);
      out.coins.push({ at: [x, S.PILE[1] + 0.03 + 0.056 * lv + 0.002 * i, z], r: 0.094, t: 0.05, kind: "plain", pitch: FLAT + (lv ? 0.12 * (hh(i, 2) - 0.5) : 0), yaw: a, cuts: bites(60 * i) });
    }
    out.coins.push({ at: [S.PILE[0] + 0.02, S.PILE[1] + 0.185 - 0.05 * smooth((f - S.KC1) / 7), S.PILE[2] + 0.1 + 0.06 * smooth((f - S.KC1) / 7)], r: 0.105, t: 0.05, kind: "plain", face: "kc", pitch: -0.5 + 1.95 * smooth((f - S.KC1) / 7), yaw: -0.05, roll: 0.05 * Math.sin(t * 3), cuts: [{ c: 20, hw: 30 }, { c: 215, hw: 28 }] });
    const M = S.MINTER_B, sh = f >= F.shaved - 2, up = gestureK(f, F.shaved - 6, 9999);
    if (f < S.FLIP_CAL) { stand(out, cam, MINTER, M, { expr: sh ? "shock" : "smug", gesture: pose(sh ? "up" : "hips", 1, sh ? up : 1), look: 0, headTilt: sh ? -4 : 0 }); if (sh) emo(out, cam, M, MINTER.hy, "shock", t); }
    const fl = q(ramp(f, S.FLIP_CAL, S.FLIP_CAL + 13), 20);
    calendar(fl);
    const a = S.crankAt(f), hd: V3 = [S.WHEEL[0] + 0.2 * Math.cos(a), S.WHEEL[1] - 0.2 * Math.sin(a), S.WHEEL[2] + 0.1];
    holder(out, cam, KID, S.KID_W, { L: hd, R: [S.KID_W[0] + 0.2, 0.72, S.KID_W[2] + 0.1] }, { expr: f < F.stamps ? "angry" : "joy", look: -0.8, tilt: 4 * Math.sin(a), headTilt: -4 });
    out.coins.push({ at: S.ONMACH, r: 0.15, t: 0.05, kind: "edge", pitch: FLAT, spin: a, stamped: [180 - Math.min(360, (a * 180) / Math.PI), 180] });
    return;
  }
  if (id === 8) {
    const K = S.KID_W, c: V3 = [K[0] + 0.3, 0.98 + 0.03 * Math.sin(t * 3), K[2] + 0.24], sp = (f - S.A(8)) * 0.07;
    out.coins.push({ at: c, r: 0.19, t: 0.075, kind: "edge", yaw: -0.95, pitch: 0.12, spin: sp });
    sparkle(out, cam, c, 0.1, 0.13, f, F.every_2, 0.3); sparkle(out, cam, c, 0.02, -0.1, f, F.rim - 2, 0.22, 12);
    holder(out, cam, KID, K, { R: [c[0], c[1] - 0.19, c[2]], L: [c[0] - 0.17, c[1] - 0.12, c[2]] }, { expr: "joy", look: 0.7, headTilt: 5 });
    return;
  }
  if (id === 17) return stagePayoff(out, cam, f, t);
  // id 11: one coin in each hand; behind him the master minter still doubts it
  const K: V3 = [MX + 0.3, 0, 0.45], bob = 0.02 * Math.sin(t * 4), a: V3 = [K[0] - 0.33, 0.86 + bob, K[2] + 0.2], b: V3 = [K[0] + 0.33, 0.86 - bob, K[2] + 0.2];
  const lift = ramp(f, F.plain - 6, F.plain + 4) * 0.1;
  out.coins.push({ at: [a[0], a[1] + lift, a[2]], r: 0.145, t: 0.055, kind: "plain", yaw: 0.95, pitch: 0.1, spin: t }, { at: b, r: 0.145, t: 0.055, kind: "edge", yaw: -0.95, pitch: 0.1, spin: t });
  holder(out, cam, KID, K, { L: [a[0], a[1] + lift - 0.15, a[2]], R: [b[0], b[1] - 0.15, b[2]] }, { expr: f < F.plain - 4 ? "joy" : "smug", look: f < F.plain - 4 ? 0 : -0.6, headTilt: -4 });
  stand(out, cam, MINTER, [MX + 0.98, 0, -0.95], { expr: "doubt", gesture: pose("cross"), look: -0.6 });
};

/** L15: the mayor hands the master minter the broom; the top hat lands on the kid, the minter sweeps and sulks behind him */
const stagePayoff = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < S.KID_IN) {
    const M = S.MAYOR_P, N = S.MINTER_P, k = ramp(f, S.GIVE0, S.GIVE1), got = f >= S.GIVE1 - 4, x = M[0] + 0.36 + (N[0] - 0.34 - M[0] - 0.36) * k, z = 0.04, sag = got ? ramp(f, S.GIVE1, S.GIVE1 + 14) : 0;
    out.fx.push({ key: "broom", cw: 200, ch: 900, draw: (p) => D.broomProp(p), x, y: 0.72 + 0.05 * Math.sin(Math.PI * k), z, w: 0.3, h: 1.35, face: true, rot: -0.1 * Math.sin(Math.PI * k) });
    holder(out, cam, MAYOR, M, f < S.GIVE1 + 5 ? { R: [x - 0.01, 1.06, z] } : {}, { expr: f < S.GIVE0 ? "angry" : "smug", look: 0.7, headTilt: 3 });
    holder(out, cam, MINTER, N, got ? { L: [x + 0.01, 1.0, z] } : {}, { expr: f < S.GIVE0 + 10 ? "smug" : got ? "grump" : "wow", look: got ? -0.5 : -0.8, headTilt: got ? -7 * sag : 0, tilt: -2 * sag });
    return;
  }
  const K = S.KID_P, d = clamp01((f - S.HAT + 20) / 20), land = d >= 1, sq = land ? 0.06 * Math.exp(-(f - S.HAT) / 4) * Math.cos((f - S.HAT) * 0.9) : 0;
  // the mayor's hat spins in from his side and lands on the kid's head
  if (!land && d > 0) out.fx.push({ key: "tophat", cw: 400, ch: 400, draw: (p) => D.topHat(p), x: K[0] - 0.42 * (1 - d), y: S.HY.kid + 0.36 + 0.34 * (1 - d) + 0.22 * Math.sin(Math.PI * d), z: K[2] + 0.05, w: 0.58, h: 0.58, face: true, rot: 6.28 * (1 - smooth(d)) });
  stand(out, cam, land ? KID_TOP : KID_WON, K, { expr: land ? "joy" : "wow", gesture: land ? pose("up", 1, gestureK(f, S.HAT + 1, 9999)) : undefined, look: land ? 0 : -0.5, headTilt: land ? -4 : -6 }, { scale: 1 - sq * 0.5 });
  if (land) sparkle(out, cam, [K[0], S.HY.kid + 0.45, K[2]], 0.2, 0.06, f, S.HAT + 3, 0.28, 14);
  holder(out, cam, MINTER, S.MINTER_S, { broom: 0.7 * Math.sin(t * 5) }, { expr: "grump", look: -0.8, tilt: 3 * Math.sin(t * 5), headTilt: -6 });
};

/** L3b-L6: the mayor's week, thicker coins, more guards, the kid's idea, the laugh */
const stageMeeting = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const sMay = S.SEG[3] + 14, sFat = F.thicker - 4, sKid = S.SEG[4] - 7, sLaugh = S.SEG[5] - 4;
  if (f < sMay) {
    const g = gest(f, F.fix, F.week + 14, "point", 1) ?? (f < S.SEG[3] - 9 ? gest(f, F.shut, 9999, "point", 1) : pose("hips"));
    stand(out, cam, MAYOR, S.MAYOR_M, { expr: "angry", talk: talkOf(S.MAYOR_Q), gesture: g, look: 0.6, tilt: f >= F.down ? 3 : 0 });
  }
  if (f < sFat) {
    // the minter sweats, then puffs himself up
    const puff = ramp(f, F.puffs - 4, F.puffs + 8), easy = f >= F.easy - 7, pk = puff + 0.35 * Math.sin(Math.PI * clamp01((f - F.puffs) / 14));
    stand(out, cam, MINTER, S.MINTER_M, {
      expr: f < S.SEG[3] - 2 ? "worry" : easy ? "joy" : "smug", talk: easy ? talkOf(S.EASY_Q) : null, look: f < S.SEG[3] ? -0.6 : 0,
      gesture: easy ? gest(f, F.easy + 4, 9999, "palm", 1) ?? pose("hips") : f < S.SEG[3] - 4 ? pose("chest", -1) : pose("hips", 1, gestureK(f, S.SEG[3], 9999)), tilt: -3 * puff, headTilt: -3 * puff,
    }, { scale: 1 + 0.045 * pk });
    if (f >= F.or - 2 && f < S.SEG[3] - 4) emo(out, cam, S.MINTER_M, MINTER.hy, "sweat", t);
  }
  if (f >= sFat && f < S.GUARD_IN) {
    const d = clamp01((f - S.THUD + 9) / 9), hop = f >= S.THUD ? Math.abs(Math.sin((f - S.THUD) * 0.6)) * Math.exp(-(f - S.THUD) / 5) : 0, P = S.PILE;
    out.coins.push({ at: [P[0] - 0.17, P[1] + 0.014 + 0.05 * hop, P[2] + 0.1], r: 0.12, t: 0.024, kind: "plain", pitch: FLAT, yaw: 0.4 });
    out.coins.push({ at: [P[0] + 0.15, P[1] + 0.062 + 0.75 * (1 - d * d) + 0.03 * hop, P[2] + 0.06], r: 0.14, t: 0.115, kind: "plain", pitch: FLAT + 0.25 * (1 - d), yaw: 0.2 });
  }
  if (f >= S.GUARD_IN && f < sKid + 14) for (const [who, sd] of [[G1, -1], [G2, 1]] as const) {
    // they stomp in from both sides on planted steps, then face front
    const at = S.guardIn(sd), p = at(f), st: V3 = [p[0] + sd * 0.3, 0, p[2]];
    if (f < S.GUARD_IN + 15) { walk(out, cam, who, at, f, S.GUARD_IN - 5, S.GUARD_IN + 17, { expr: "grump", gesture: { name: "palm", k: 1, t } }, 0.8); staffAt(out, p, -sd * 0.28, 0, 0); continue; }
    staffAt(out, st, 0, 0, 0);
    holder(out, cam, who, p, sd < 0 ? { L: [st[0], 1.1, st[2]] } : { R: [st[0], 1.1, st[2]] }, { expr: "grump", look: 0 });
  }
  if (f >= sKid - 6 && f < sLaugh + 24) {
    const K = S.KID_M, talk = f >= F.says - 6, up = ramp(f, F.says - 4, F.lets - 2), c: V3 = [K[0] + 0.3, 0.72 + 0.25 * up, K[2] + 0.16];
    if (!talk) holder(out, cam, KID, K, { broom: Math.sin(t * 5.5) }, { expr: f < F.kid ? "smug" : "doubt", look: f < F.kid ? -0.6 : 0.2, tilt: 3 * Math.sin(t * 5.5) });
    else {
      out.coins.push({ at: c, r: 0.15, t: 0.055, kind: "plain", yaw: -0.75 - 0.55 * ramp(f, F.edge - 8, F.edge + 8), pitch: 0.1, spin: 0.3 * t });
      holder(out, cam, KID, K, { broomSide: true, R: [c[0] + 0.02, c[1] - 0.15, c[2]] }, { expr: "joy", talk: talkOf(S.KID_Q), look: 0.7, headTilt: 4 });
      sparkle(out, cam, c, 0.07, 0.1, f, F.edge + 2, 0.26); sparkle(out, cam, c, 0.09, -0.06, f, F.edge + 14, 0.2, 14);
    }
  }
  if (f >= sLaugh - 2) {
    const nob = f >= F.nobody_2 - 6, j = Math.abs(Math.sin(t * 13)), g = gest(f, F.nobody_2 + 4, 9999, "wag", 1);
    stand(out, cam, nob ? MINTER : MINTER_RED, S.MINTER_M, { expr: nob ? "angry" : "laugh", talk: talkOf(S.NOBODY_Q), gesture: nob ? g ?? pose("chest", 1) : pose("chest", 1), tilt: nob ? 0 : 5 * Math.sin(t * 6.5), headTilt: nob ? 0 : 6 * j, look: nob ? 0.2 : -0.4 });
    stand(out, cam, G1, S.LAUGH_G, { expr: "laugh", gesture: pose("chest", -1), tilt: -5 * Math.sin(t * 7.3), headTilt: -6 * Math.abs(Math.sin(t * 12)) });
  }
};

// ---------------- MACRO: the cut on a plain rim and on a patterned one; the bitten cookie ----------------
/** the middle of the rim that faces the lens on a giant coin */
export const rimFront = (c: V3): V3 => [c[0], c[1] - S.GR * Math.cos(S.GTILT), c[2] - S.GR * Math.sin(S.GTILT)];
const stageMacro = (out: Stage, cam: CamInfo, id: number, f: number) => {
  const giant = (c: V3, kind: "plain" | "edge", cutF: number, spin: number, hw: number) =>
    out.coins.push({ at: c, r: S.GR, t: S.GT, kind, pitch: S.GTILT, spin, cut: { c: 270, hw, k: q(ramp(f, cutF, cutF + 5), 10) } });
  const snip = (c: V3, cutF: number) => {
    const inn = ramp(f, cutF - 13, cutF - 4), away = ramp(f, cutF + 6, cutF + 14), o = q(f < cutF ? 1 - 0.25 * Math.abs(Math.sin(f * 0.5)) : 1 - ramp(f, cutF, cutF + 3), 10);
    if (inn <= 0 || away >= 1) return;
    near(out, cam, rimFront(c), 0.42 + 1.18 + 0.9 * (1 - inn) + 0.9 * away, 0.12 + 0.24 + 0.2 * away, `shearsB${o}`, 1500, 400, 3.6, 0.96, (p) => D.shears(p, o, true), { toward: 0.14, rot: 0.2 });
    const u = (f - cutF - 1) / 16;
    if (u > 0 && u < 1) near(out, cam, rimFront(c), -0.1 - 0.7 * u, 0.05 + 0.9 * u - 1.3 * u * u, "sliver", 300, 200, 0.44, 0.293, D.sliver, { toward: 0.25, rot: 6 * u });
  };
  if (id === 12) {
    giant(S.GPLAIN, "plain", S.CUT_P, -0.02 * 0 + 0.006 * (f - S.CUT_P), 15); snip(S.GPLAIN, S.CUT_P);
    giant(S.GEDGE, "edge", S.CUT_E, 0.004 * (f - S.CUT_E), 16); snip(S.GEDGE, S.CUT_E);
    sparkle(out, cam, rimFront(S.GPLAIN), 0.3, 0.1, f, S.CUT_P + 9, 0.34, 12);
  } else {
    giant(S.GPLAIN, "plain", 0, 0, 15); giant(S.GEDGE, "edge", 0, -0.12 + 0.005 * (f - S.A(14)), 16);
    const k = q(ramp(f, F.lines_2 - 4, F.gone + 2), 20), r = rimFront(S.GEDGE);
    if (k > 0 && f < F.like + 8) near(out, cam, r, 0.62 * Math.sin(-0.12 + 0.005 * (f - S.A(14))), 0, `ring${k}`, 500, 400, 0.6, 0.48, (p) => D.ring(p, k), { toward: 0.1 });
    const bt = f < S.BITE_AT ? 0 : 1 + Math.min(9, Math.floor((f - S.BITE_AT) / 2));
    out.fx.push({ key: `cookie${bt}`, cw: 900, ch: 900, draw: (p) => D.cookie(p, bt), x: S.TICKET[0], y: S.TICKET[1], z: S.TICKET[2] + 0.1, w: 1.2, h: 1.2, face: true, rot: f < S.BITE_AT ? 0 : 0.07 * Math.exp(-(f - S.BITE_AT) / 6) * Math.cos((f - S.BITE_AT) * 0.8) });
  }
};

// ---------------- DIE: lines and letters rolled into the rim ----------------
const stageDie = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const a = S.dieTurn(f), deg = (a * 180) / Math.PI;
  out.coins.push({ at: S.DCOIN, r: S.DR, t: S.DT, kind: "edge", pitch: FLAT, spin: a, stamped: [180 - Math.min(360, deg), 180] });
  const u = q((t * 2) % 1, 15), c: V3 = [S.DCOIN[0] - S.DR, S.DCOIN[1], 0.12];
  near(out, cam, c, 0, -0.1, `flecksD${u}`, 400, 500, 0.5, 0.62, (p) => D.flecks(p, u), { toward: 0.2 });
  sparkle(out, cam, [S.DCOIN[0] - 0.35, S.DCOIN[1] + 0.1, 0.72], 0, 0, f, F.lines, 0.4, 14); sparkle(out, cam, [S.DCOIN[0] + 0.2, S.DCOIN[1] + 0.06, 0.78], 0, 0, f, F.letters, 0.4, 14);
};

// ---------------- MODERN: a hand flips a ridged coin ----------------
const stageModern = (out: Stage, cam: CamInfo, f: number) => {
  const c = S.flipCoin(f), dip = 0.05 * Math.sin(Math.PI * clamp01((f - S.FLIP + 8) / 10)), up = 0.1 * ramp(f, S.FLIP - 1, S.FLIP + 4) * (1 - ramp(f, S.FLIP + 10, S.FLIP + 26));
  const joy = f >= F.still - 10, hop = joy ? 0.05 * Math.abs(Math.sin((f - F.still + 10) * 0.3)) : 0, K: V3 = [CX - 0.5, hop, -0.28];
  // a bus goes by behind him
  const bu = (f - S.FLIP + 8) / 52; if (bu > 0 && bu < 1) out.fx.push({ key: "bus", cw: 1400, ch: 640, draw: (p) => D.bus(p), x: CX + 5.4 - 10.8 * bu, y: 1.16 + 0.015 * Math.sin(f * 0.9), z: -3.1, w: 5.2, h: 2.377, fixed: 0 });
  holder(out, cam, TODAY, K, { R: [CX - 0.03, 1.02 - dip + up + hop, 0.0], ...(joy ? { L: [K[0] - 0.25, 0.8 + 0.42 * ramp(f, F.still - 10, F.still) + hop, K[2] + 0.05] as V3 } : {}) }, { expr: f < S.FLIP ? "smug" : joy ? "joy" : "wow", look: 0.9, headTilt: f < S.FLIP ? 4 : 4 - 12 * ramp(f, S.FLIP, S.FLIP + 14) });
  out.coins.push({ at: [c.at[0], c.at[1] - (f < S.FLIP ? dip : 0), c.at[2]], r: S.WORK_R, t: S.WORK_T, kind: "edge", yaw: c.yaw, pitch: c.pitch, spin: c.spin });
  sparkle(out, cam, c.at, -0.1, 0.1, f, F.still + 4, 0.26, 14); sparkle(out, cam, c.at, 0.12, -0.08, f, F.ridges, 0.26, 14);
};
void S.AX; void AX;
