// The cast of "Why He Dug Into the Snow to Stay Warm" as lit flat cards drawn with the shared rig (RETENTION.md 4d): the
// mountain guide and the rich climber, both new for this short, and KC in the helicopter's cockpit (his cameo). Every card
// gets a layered idle; quoted lines move the speaker's mouth with a gesture on the stressed word. Hands that hold or work
// something are drawn to the thing itself: `hold` projects a world point onto the character's card and the arm reaches
// exactly there (the shovel's grip and shaft, the ski pole, the heater's button, the lip of the tunnel).
import * as THREE from "three";
import { Pen, bodyFront, fxShadow, fxContact, FrontOpts, Gesture, OverInfo, Outfit, fxPuff } from "./toon";
import { fxSweat } from "./ftoon";
import * as D from "./stoon";
import { talkShape, gestureK, idle, Word } from "../../shared/actor/acting";
import * as S from "./story";
import { FPS, V3, F, clamp01, ramp, TX, CVX, CUX } from "./story";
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
  /** night: unlit cards take the scene's light */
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
      // the lit things keep their own light at night (the door's glow, the heater's cough); weather is tinted
      if (/\|(door|heli|watch|thermo)/.test(this.r!.key)) { this.mat.color.setRGB(Math.max(0.8, Fx.tint.r), Math.max(0.8, Fx.tint.g), Math.max(0.85, Fx.tint.b)); this.soft.color.copy(this.mat.color); }
      else { this.mat.color.copy(Fx.tint); this.soft.color.copy(Fx.tint); }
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
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

let SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
let TNOW = 0;
const light2D = (cam: CamInfo) => {
  const sx = SUN.dot(cam.right), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : typeof v === "function" ? undefined : v));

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
const GUIDE = W(23, D.GUIDE, "guide", S.HY.guide), RICH = W(41, D.RICH, "rich", S.HY.rich), RICH_COLD = W(41, D.RICH_COLD, "richCold", S.HY.rich), RICH_HOT = W(41, D.RICH_HOT, "richHot", S.HY.rich);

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
  if (!extra.noShadow) blob(out, p[0], Math.max(0, p[1]), p[2], extra.scale ?? 1);
};

// ---------------- arms that reach a world point, and the extras drawn on the card ----------------
/** a world point as seen on the card of somebody standing at `base` (design units): follow the lens's ray to the card */
const onCard = (cam: CamInfo, base: V3, P: V3): [number, number] => {
  const yaw = Math.atan2(cam.pos.x - base[0], cam.pos.z - base[2]), nx = Math.sin(yaw), nz = Math.cos(yaw);
  const dx = P[0] - cam.pos.x, dy = P[1] - cam.pos.y, dz = P[2] - cam.pos.z;
  const t = ((base[0] - cam.pos.x) * nx + (base[2] - cam.pos.z) * nz) / (dx * nx + dz * nz || 1e-6);
  const X = cam.pos.x + dx * t - base[0], Y = cam.pos.y + dy * t - base[1], Z = cam.pos.z + dz * t - base[2];
  return [300 + (X * nz - Z * nx) / SU, 975 - Y / SU];
};
type Hold = {
  /** the hand on the left / right of the screen reaches this world point (a side with no target hangs) */
  L?: V3; R?: V3;
  /** a snow shovel: the T-grip and the middle of the blade's edge (world), snow on the blade 0..1 */
  shovel?: { grip: V3; blade: V3; load: number; seed: number };
  frost?: number; goggles?: boolean; mitt?: string;
  /** keep the rig's own arms (gestures, a held prop) and only add the head extras */
  arms?: boolean;
};
const r2 = (v: [number, number]) => v.map((x) => Math.round(x / 2) * 2) as [number, number];
/** front options + cache tag for hands on world points, a shovel, frost and goggles */
const hold = (cam: CamInfo, base: V3, h: Hold): { fo: Partial<FrontOpts>; tag: string } => {
  const L = h.L ? r2(onCard(cam, base, h.L)) : undefined, R = h.R ? r2(onCard(cam, base, h.R)) : undefined;
  const sh = h.shovel ? { g: r2(onCard(cam, base, h.shovel.grip)), b: r2(onCard(cam, base, h.shovel.blade)), load: q(h.shovel.load, 6), seed: h.shovel.seed } : undefined;
  const fr = q(h.frost ?? 0, 12);
  return {
    tag: `h${L ?? ""}|${R ?? ""}|${sh ? `${sh.g}|${sh.b}|${sh.load}|${sh.seed}` : ""}|${fr}|${h.goggles ? 1 : 0}|${h.arms ? 1 : 0}`,
    fo: { ...(h.arms ? {} : { noArms: true }), over: (p: Pen, g: OverInfo, layer) => {
      if (layer === "head") { if (h.goggles) D.goggles(p, g); D.frostFace(p, g, fr); return; }
      if (h.arms) return;
      if (sh) { D.shovelHeld(p, g, sh.g, sh.b, sh.load, sh.seed, h.mitt); return; }
      const side = (s: 0 | 1, t?: [number, number]) => {
        if (t) D.reach(p, g, s, t, true, h.mitt);
        else { const S0 = g.sh[s], o = s ? 1 : -1; D.reach(p, g, s, [S0[0] + o * 11 * g.u, g.chin + 1.02 * g.HH], false); D.fist(p, [S0[0] + o * 11 * g.u, g.chin + 1.02 * g.HH], g.u, h.mitt ?? g.skin); }
      };
      side(0, L); side(1, R);
    } },
  };
};
/** a standing character whose hands are on something (or with frost / goggles drawn on) */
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
const shiver = (out: Stage, cam: CamInfo, p: V3, hy: number, t: number) => { const tq = q(t % 1, 15); near(out, cam, [p[0], p[1] + hy - 0.02, p[2]], 0, 0.02, `shiver${tq}`, 400, 300, 0.62, 0.46, (pp) => D.fxShiver(pp, tq)); };
const sweat = (out: Stage, cam: CamInfo, p: V3, hy: number, t: number) => { const u = q((t * 0.9) % 1, 15); near(out, cam, [p[0], p[1] + hy, p[2]], 0.27, 0.1, `sweat${u}`, 200, 300, 0.12, 0.18, (pp) => fxSweat(pp, u)); };
/** a cold breath puff from a mouth every ~1.3 s; side = which way it drifts on screen */
const breath = (out: Stage, cam: CamInfo, p: V3, hy: number, t: number, seed: number, side: -1 | 1 = 1) => {
  const u = ((t + 0.37 * seed) % 1.3) / 1.3; if (u > 0.75) return; const uq = q(u / 0.75, 12);
  near(out, cam, [p[0], p[1] + hy - 0.16, p[2]], side * (0.3 + 0.14 * uq), -0.02, `breath${uq}`, 300, 240, side * 0.3, 0.24, (pp) => D.fxBreath(pp, uq), { soft: true, toward: 0.05 });
};
/** the storm: wind streaks and flakes in three depth layers riding with the camera */
const blizzard = (out: Stage, cam: CamInfo, t: number, k: number) => {
  const tanH = Math.tan(((cam.fov ?? 50) * Math.PI) / 360);
  [[1.3, 1.25, 9, 0.5, 26, 34], [2.8, 0.8, 7, 0.42, 50, 40], [6.0, 0.5, 4, 0.3, 80, 50]].forEach(([d, sp, sz, a, n, ns], i) => {
    const h = 2 * d * tanH * 1.08, w = h * (1080 / 1920) * 1.08, off = q((t * sp * 0.55 + i * 0.37) % 1, 90), c = cam.pos.clone().addScaledVector(cam.fwd, d);
    out.fx.push({ key: `flakes${i}|${off}|${q(k, 10)}`, cw: 540, ch: 960, draw: (p) => D.snowfall(p, 31 + i * 7, off, sz, Math.round(n * k), a, 300), x: c.x, y: c.y, z: c.z, w, h, soft: true, cam: true });
    const off2 = q((t * sp * 0.8 + i * 0.21) % 1, 90);
    out.fx.push({ key: `streak${i}|${off2}|${q(k, 10)}`, cw: 540, ch: 960, draw: (p) => D.streaks(p, 51 + i * 5, off2, Math.round(ns * k), 160 - 30 * i, 5 - i, 0.55 - 0.1 * i), x: c.x + cam.fwd.x * 0.01, y: c.y, z: c.z, w, h, soft: true, cam: true });
  });
};
/** gently drifting flakes (next winter, the cutaway) */
const flurry = (out: Stage, cam: CamInfo, t: number, k = 0.5) => {
  const tanH = Math.tan(((cam.fov ?? 50) * Math.PI) / 360);
  [[2.0, 0.35, 6, 0.6, 18], [5.0, 0.22, 4, 0.45, 30]].forEach(([d, sp, sz, a, n], i) => {
    const h = 2 * d * tanH * 1.08, w = h * (1080 / 1920) * 1.08, off = q((t * sp * 0.45 + i * 0.37) % 1, 90), c = cam.pos.clone().addScaledVector(cam.fwd, d);
    out.fx.push({ key: `flurry${i}|${off}|${q(k, 10)}`, cw: 540, ch: 960, draw: (p) => D.snowfall(p, 61 + i * 7, off, sz, Math.round(n * k), a, 40), x: c.x, y: c.y, z: c.z, w, h, soft: true, cam: true });
  });
};
/** a whole forearm (360 x 1000) whose fingertips land on `tip`; rot = the card's turn on screen (0 = reaching up from below) */
const forearm = (out: Stage, cam: CamInfo, key: string, tip: V3, rot: number, h: number, draw: (p: Pen) => void, toward = 0.05) => {
  const ax = Math.sin(-rot), ay = Math.cos(-rot), d = 0.42 * h;
  near(out, cam, tip, -ax * d, -ay * d, key, 360, 1000, h * 0.36, h, draw, { rot, toward });
};

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const f = id === S.COVER_ID ? S.COVER_STAGE : f0, t = f / FPS;
  SUN = cam.sun.clone().normalize(); TNOW = t;
  switch (S.placeOf(id)) {
    case "RIDGE": stageRidge(out, cam, id, f, t); break;
    case "TENT": stageTent(out, cam, id, f, t); break;
    case "CAVE": stageCave(out, cam, id, f, t); break;
    case "CUT": stageCut(out, cam, id, f, t); break;
    default: break;
  }
  return out;
};

// ---------------- RIDGE ----------------
/** the dig: the blade's and the grip's world points over one scoop (u 0..1), for a digger at base, the mouth at m */
const digPose = (base: V3, m: V3, u: number, fast = 1): { grip: V3; blade: V3; load: number; tilt: number; look: number } => {
  const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const scoopB: V3 = [m[0] + 0.12, 0.3, m[2] + 0.12], scoopG: V3 = [base[0] + 0.22, 0.92, base[2] + 0.06];
  const loadB: V3 = [base[0] - 0.22, 0.78, base[2] + 0.12], loadG: V3 = [base[0] + 0.24, 1.05, base[2] + 0.06];
  const flingB: V3 = [base[0] + 0.55, 1.62, base[2] - 0.1], flingG: V3 = [base[0] + 0.02, 1.14, base[2] + 0.06];
  const e = (x: number) => x * x * (3 - 2 * x);
  void fast;
  if (u < 0.28) { const k = u / 0.28, j = 0.06 * Math.sin(Math.PI * k); return { grip: [scoopG[0] - j, scoopG[1], scoopG[2]], blade: [scoopB[0] - j * 1.2, scoopB[1], scoopB[2]], load: 0.5 * k, tilt: -7, look: -0.8 }; }
  if (u < 0.52) { const k = e((u - 0.28) / 0.24); return { grip: mix(scoopG, loadG, k), blade: mix(scoopB, loadB, k), load: 0.5 + 0.5 * k, tilt: -7 + 5 * k, look: -0.6 }; }
  if (u < 0.7) { const k = e((u - 0.52) / 0.18); return { grip: mix(loadG, flingG, k), blade: mix(loadB, flingB, k), load: 1, tilt: -2 + 7 * k, look: 0.2 }; }
  const k = e((u - 0.7) / 0.3); return { grip: mix(flingG, scoopG, k), blade: mix(flingB, scoopB, k), load: 0, tilt: 5 - 12 * k, look: -0.8 * k };
};
/** clumps of snow flung off the blade: each scoop throws one at u = 0.7, it arcs onto the pile */
const clumps = (out: Stage, cam: CamInfo, base: V3, f: number, f0: number, period: number, until: number) => {
  for (let k = -2; k < 3; k++) {
    const n = Math.floor((f - f0) / period) + k, fl = f0 + n * period + 0.7 * period, u = (f - fl) / 17;
    if (fl > until || u < 0 || u > 1) continue;
    const a: V3 = [base[0] + 0.58, 1.64, base[2] - 0.1], b: V3 = [S.PILE[0] + 0.15 * (hh(n, 1) - 0.5), 0.3, S.PILE[2] + 0.1 * hh(n, 2)];
    const at: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.9 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
    for (let j = 0; j < 3; j++) { const s = (0.17 - 0.04 * j) * (1 - 0.2 * u); near(out, cam, at, (j - 1) * 0.07 * u, -0.04 * j * u, `clump${(n * 3 + j) % 5}`, 300, 300, s, s, (p) => D.snowClump(p, (n * 3 + j) % 5), { toward: 0.05, rot: u * 3 + j }); }
  }
};
const stageRidge = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const night = id === 4 || id === 10 || id === 12, next = id === 14;
  if (!next) blizzard(out, cam, t, night ? 1 : id === 1 && f < 140 ? 0.9 : 0.7);
  else flurry(out, cam, t, 0.35);
  const therm = (temp: number, fr: number) => out.fx.push({ key: `thermo${q(temp, 2)}|${q(fr, 10)}`, cw: 300, ch: 760, draw: (p) => D.thermoFace(p, temp, fr), x: S.THERMO_F[0], y: S.THERMO_F[1], z: S.THERMO_F[2] + 0.002, w: 0.24, h: 0.608, fixed: 0 });
  // the tent door: zipped shut until L2, open from then on (a warm glow while the heater is on)
  const zip = id === 1 ? ramp(f, S.ZIP0, S.ZIP1) : 1, open = id === 1 ? ramp(f, S.ZIP1 - 2, S.ZIP1 + 10) : id === 2 ? 1 : id === 4 ? 0.06 : id === 14 ? 0 : 0.35;
  const glow = id === 4 ? 1 : id === 1 || id === 2 ? 0.25 : 0;
  out.fx.push({ key: `door${q(zip, 30)}|${q(open, 20)}|${q(glow, 10)}`, cw: 600, ch: 720, draw: (p) => D.tentDoor(p, zip, open, glow), x: S.DOOR[0], y: S.DOOR[1], z: S.DOOR[2] + 0.004, w: 1.096, h: 1.315, fixed: 0 });
  // the price tag swinging on its string
  if (id <= 2 || id === 14) { const tg = S.tagAt(f); out.fx.push({ key: "tag", cw: 300, ch: 420, draw: D.priceTag, x: tg.c[0], y: tg.c[1], z: tg.c[2], w: 0.2, h: 0.28, fixed: 0, rot: tg.rot }); }
  if (id === 1) return ridgeL1(out, cam, f, t, therm);
  if (id === 2) {
    therm(S.tempAt(2, f), ramp(f, F.drops, F.thirty + 10));
    if (f >= S.HELI_IN - 2 && f < S.HELI_OUT + 4) {
      const h = S.heliAt(f), turned = f >= S.HELI_TURN, spin = q((f * 0.9) % (Math.PI * 2), 12);
      out.fx.push({ key: `heli${spin}|${turned ? 1 : 0}`, cw: 1000, ch: 600, draw: (p) => D.helicopter(p, spin, turned ? "grin" : "shock", turned ? 1 : 0), x: h.at[0], y: h.at[1], z: h.at[2], w: h.mirror ? -4.8 : 4.8, h: 2.88, face: true, rot: h.tilt });
    }
    if (f >= F.my - 8) {
      const Rp = S.RICH_E, brag = f >= F.climber_2 - 4;
      holder(out, cam, RICH, Rp, { arms: true, goggles: true }, { expr: brag ? "smug" : "joy", talk: talkOf(S.EVEREST_Q), gesture: gest(f, F.everest, F.climber_2 + 6, "point", -1) ?? (brag ? pose("chest", 1, gestureK(f, F.brags - 6, 9999)) : pose("hips")), look: f < F.everest + 4 ? -0.5 : 0.2, headTilt: brag ? -5 : 3 });
      breath(out, cam, Rp, S.HY.rich, t, 2, -1);
    }
    return;
  }
  if (id === 4) {
    // the warm air leaving the guide's vent: a thin wisp of steam over the drift
    const u = q(t % 1, 15); near(out, cam, [S.HOLE[0], S.HOLE[1] + 0.25, S.HOLE[2]], 0, 0, `vent${u}`, 200, 320, 0.22, 0.36, (p) => D.steam(p, u), { soft: true });
    return;
  }
  if (id === 10) {
    therm(S.tempAt(10, f), 1);
    if (f >= F.outside - 8) { const Rp = S.RICH_D; holder(out, cam, RICH_COLD, Rp, { arms: true, frost: 1, goggles: true }, { expr: "worry", gesture: pose("cross"), look: 0, tilt: 2 * Math.sin(t * 40), headTilt: 3 * Math.sin(t * 37) }); shiver(out, cam, Rp, S.HY.rich, t); breath(out, cam, Rp, S.HY.rich, t, 5, -1); }
    return;
  }
  if (id === 12) {
    const sh = Math.sin(t * 40);
    forearm(out, cam, `watch${q(sh, 4)}`, [S.WATCH[0] + 0.01 * sh, S.WATCH[1] + 0.12, S.WATCH[2]], -0.25, 0.62, (p) => D.watchArm(p, 1, sh), 0.04);
    return;
  }
  // id 14: next winter: the rich man digs first, the guide sips tea in his camp chair, the tent is FOR SALE
  out.fx.push({ key: "forsale", cw: 420, ch: 520, draw: D.forSale, x: 2.95, y: 0.36, z: -0.3, w: 0.58, h: 0.72, fixed: -0.25 });
  const P = 15, u = S.digU(f, S.DIG16 - 4), dp = digPose(S.GUIDE_D, S.MOUTH, u);
  holder(out, cam, RICH_HOT, S.GUIDE_D, { shovel: { ...dp, seed: Math.floor((f - S.DIG16) / P) % 4 }, goggles: true, mitt: D.GLOVE }, { expr: "worry", look: dp.look, tilt: dp.tilt, headTilt: -3 });
  clumps(out, cam, S.GUIDE_D, f, S.DIG16 - 4, P, 99999);
  sweat(out, cam, S.GUIDE_D, S.HY.rich, t);
  stand(out, cam, GUIDE, S.CHAIR, { mode: "rise", pose: 0, prop: "teacup", expr: "smile_closed", look: -0.6, headTilt: 4 });
};
/** L1-L4: digging, the tent, the laugh and the mockery, the smile, the vent */
const ridgeL1 = (out: Stage, cam: CamInfo, f: number, t: number, therm: (temp: number, fr: number) => void) => {
  therm(-8, 0);
  const Gd = S.GUIDE_D, P = S.DIG, digging = f < F.the - 6;
  if (digging) {
    const u = S.digU(f, -15), dp = digPose(Gd, S.MOUTH, u);
    holder(out, cam, GUIDE, Gd, { shovel: { ...dp, seed: Math.floor((f + 15) / P) % 4 } }, { expr: f < 120 ? "stern" : "neutral", look: dp.look, tilt: dp.tilt, headTilt: -4 + 6 * dp.load });
    clumps(out, cam, Gd, f, -15, P, F.the - 10);
    breath(out, cam, Gd, S.HY.guide, t, 1, -1);
  } else if (f < F.pokes - 10) {
    // he stops, leans on the planted shovel and smiles
    const sm = f >= F.smiles - 3;
    holder(out, cam, GUIDE, Gd, { shovel: { grip: [Gd[0] + 0.24, 1.1, Gd[2] + 0.06], blade: [Gd[0] + 0.3, 0.02, Gd[2] + 0.1], load: 0, seed: 0 } }, { expr: sm ? "smile" : "neutral", look: 0.5, headTilt: sm ? 4 : 0, blink: f > F.smiles - 4 && f < F.smiles ? 1 : 0 });
    breath(out, cam, Gd, S.HY.guide, t, 1, -1);
  } else {
    // beside the drift, both hands on the ski pole; it goes through the roof on "small"
    const Gp = S.GUIDE_P, pk = ramp(f, S.POKE0, S.POKE), held = f < S.POKE + 10;
    const top: V3 = [Gp[0] - 0.22, 1.62 - 0.1 * pk, Gp[2] + 0.12], low: V3 = [top[0] - 0.16, top[1] - 0.12, top[2]];
    holder(out, cam, GUIDE, Gp, held ? { R: top, L: low } : {}, { expr: f < S.POKE ? "neutral" : "smile", look: -0.7, tilt: -4 * pk, headTilt: -3 });
    const u = (f - S.POKE + 2) / 14; if (u > 0 && u < 1) { const uq = q(u, 14); near(out, cam, S.HOLE, 0, 0.06, `puff${uq}`, 300, 300, 0.5, 0.5, (p) => D.snowPuff(p, uq), { soft: true, toward: 0.08 }); }
  }
  // the rich man: out of the door after the price-tag insert; laughing, pointing, mocking
  if (f >= F.tent - 4 && f < F.the - 6) {
    const Rp = S.RICH_D, laugh = f < F.sleeping - 4, j = Math.abs(Math.sin(t * 12));
    const g = laugh ? pose("point", -1, gestureK(f, F.tent - 2, 9999)) : f < F.enjoy - 4 ? gest(f, F.freezer, F.buddy + 10, "point", -1) ?? pose("hips") : gest(f, F.enjoy, 9999, "wave", -1);
    holder(out, cam, RICH, Rp, { arms: true, goggles: true }, { expr: laugh ? "laugh" : f < F.enjoy - 4 ? "smug" : "joy", talk: laugh ? null : talkOf(S.FREEZER_Q), gesture: g, look: -0.6, tilt: laugh ? 4 * Math.sin(t * 9) : 0, headTilt: laugh ? 7 * j : -3 });
    breath(out, cam, Rp, S.HY.rich, t, 2, -1);
  }
};

// ---------------- TENT (inside) ----------------
const stageTent = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const Rt = S.RICH_T;
  if (id === 3) {
    // he leans over and presses the heater's big button; it glows on "heater"
    const k = ramp(f, F.switching - 6, F.switching + 6) * (1 - ramp(f, S.HEAT_ON + 10, S.HEAT_ON + 20)), btn: V3 = [S.BUTTON[0] - 0.06 * (1 - k), S.BUTTON[1] + 0.04, S.BUTTON[2] + 0.02];
    const on = f >= S.HEAT_ON;
    if (k > 0.02) holder(out, cam, RICH, Rt, { R: btn, L: [Rt[0] - 0.25, 0.32, Rt[2] + 0.2] }, { mode: "sit", expr: on ? "joy" : "smug", look: 0.7, tilt: 5 * k });
    else holder(out, cam, RICH, Rt, { arms: true }, { mode: "sit", expr: on ? "joy" : "smug", gesture: on ? pose("hips") : undefined, look: on ? 0 : 0.6 });
    return;
  }
  // id 5: frost creeps over his brows, his teeth chatter, the heater coughs and dies
  const fr = S.frostK(f), cold = f >= F.teeth - 6, chat = f >= F.teeth - 2 && f < F.and_4 + 4;
  const talk = chat ? (Math.floor(f / 2) % 2 ? "teeth" : "shut") : null, dead = f >= S.DIES;
  holder(out, cam, cold ? RICH_COLD : RICH, Rt, { arms: true, frost: fr }, { mode: "sit", expr: dead ? "shock" : cold ? "worry" : "doubt", talk, gesture: pose("cross"), look: f >= F.coughs - 8 ? 0.7 : 0, tilt: cold ? 1.5 * Math.sin(t * 45) : 0, headTilt: cold ? 2 * Math.sin(t * 41) : 0 });
  if (cold && !dead) shiver(out, cam, Rt, S.SIT_HY, t);
  breath(out, cam, Rt, S.SIT_HY, t, 3, 1);
  const u = (f - S.COUGH + 2) / 18; if (u > 0 && u < 1) { const uq = q(u, 18); near(out, cam, [S.HEATER[0], 0.66, S.HEATER[2]], 0, 0.08, `cough${uq}`, 400, 400, 0.42, 0.42, (p) => D.coughPuff(p, uq), { soft: true, toward: 0.1 }); }
  const u2 = (f - S.DIES + 1) / 22; if (u2 > 0 && u2 < 1) { const uq = q(u2, 22); near(out, cam, [S.HEATER[0], 0.7, S.HEATER[2]], 0.02, 0.1, `puff${uq}`, 400, 400, 0.3, 0.3, (p) => fxPuff(p, uq), { soft: true, toward: 0.1 }); }
  void TX;
};

// ---------------- CAVE (inside) ----------------
const stageCave = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const G = S.GUIDE_C, st = q(t % 1, 15);
  // steam off his tea, the wall thermometer
  out.fx.push({ key: "thermoC", cw: 300, ch: 760, draw: (p) => D.thermoFace(p, 0, 0), x: S.CTHERMO[0], y: S.CTHERMO[1], z: S.CTHERMO[2] - 0.01, w: 0.18, h: 0.456, fixed: 0 });
  const tea = (): V3 => [G[0] + 0.2, S.SEAT_HY - 0.36, G[2] + 0.05];
  const steamAt = (at: V3) => near(out, cam, at, 0, 0.16, `steam${st}`, 200, 320, 0.16, 0.26, (p) => D.steam(p, st), { soft: true, toward: 0.1 });
  if (id === 6) {
    const calm = f >= F.calm - 4, sip = f >= F.sipping - 4 && f < F.calm - 8;
    stand(out, cam, GUIDE, G, { mode: "rise", pose: 0, prop: "teacup", expr: sip ? "relief" : calm ? "smile_closed" : "smile", look: 0.2, headTilt: sip ? -6 : calm ? 5 : 0, tilt: calm ? -3 * ramp(f, F.calm - 4, F.calm + 10) : 0 });
    steamAt(tea());
    return;
  }
  if (id === 9) {
    stand(out, cam, GUIDE, G, { mode: "rise", pose: 0, prop: "teacup", expr: f < F.freezing - 4 ? "smile_closed" : "smile", gesture: gest(f, F.freezing, 9999, "palm", -1), look: f < F.freezing - 4 ? 0 : 0.7, headTilt: 3 });
    steamAt(tea());
    return;
  }
  // id 13: his mitten slaps the lip of the tunnel, he climbs up out of it shaking, begs; "Rent's due."
  const Pc = S.PIT.c, y = S.pitY(f), R: V3 = [Pc[0], y, Pc[2] - 0.05], up = f >= S.UP0 - 2;
  const asked = f >= F.the_11 - 6, rent = f >= F.rents - 6;
  const palm = asked ? gest(f, S.PALM + 4, 9999, "palm", -1) : undefined;
  stand(out, cam, GUIDE, G, { mode: "rise", pose: 0, prop: "teacup", expr: rent ? "smug" : asked ? "neutral" : f < S.SLAP ? "smile_closed" : "doubt", talk: rent ? talkOf(S.RENT_Q) : null, gesture: palm, look: f < S.SLAP ? 0.1 : -0.7, headTilt: rent ? 4 : 0 });
  if (!asked) steamAt(tea());
  if (f >= S.SLAP - 3 && !up) {
    const d = clamp01((f - S.SLAP + 3) / 3);
    forearm(out, cam, `mitt${q(d, 3)}`, [Pc[0] + 0.24, 0.06 + 0.15 * (1 - d), Pc[2] - 0.1], 0.35, 0.5, (p) => D.mittArm(p, 1), 0.02);
  }
  if (up) {
    const beg = f >= F.please - 4, lip: V3 = [Pc[0] + 0.3, 0.04, Pc[2] - 0.12], lip2: V3 = [Pc[0] - 0.3, 0.04, Pc[2] - 0.12];
    const sh = f < F.the_11 ? 1 : 0.4, j = Math.sin(t * 42) * sh;
    if (!beg) holder(out, cam, RICH_COLD, R, { L: lip2, R: lip, frost: 1, goggles: true, mitt: D.GLOVE }, { expr: "worry", look: 0.6, tilt: 2 * j, headTilt: 3 * j }, { noShadow: true });
    else holder(out, cam, RICH_COLD, R, { arms: true, frost: 1, goggles: true }, { expr: rent ? "wow" : "worry", talk: rent ? null : talkOf(S.PLEASE_Q), gesture: rent ? pose("up", 1, gestureK(f, F.due, 9999)) : gest(f, F.please, F.let + 2, "chest", 1) ?? gest(f, F.anything - 2, 9999, "palm", 1) ?? pose("chest", 1), look: 0.7, tilt: 2 * j, headTilt: 3 * j }, { noShadow: true });
    if (!rent) shiver(out, cam, R, S.HY.rich, t);
  }
  void CVX;
};

// ---------------- CUT: the drift in half ----------------
const stageCut = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const G = S.GUIDE_X, st = q(t % 1, 15), fresh = id === 11 && f >= F.fresh - 6;
  stand(out, cam, GUIDE, G, { mode: "rise", pose: 0, prop: "teacup", expr: fresh ? "relief" : "smile_closed", look: id === 11 ? -0.4 : 0.2, headTilt: fresh ? -6 : 4 }, { noShadow: true });
  near(out, cam, [G[0] + 0.2, S.SEAT_HY - 0.36, G[2] + 0.05], 0, 0.16, `steam${st}`, 200, 320, 0.16, 0.26, (p) => D.steam(p, st), { soft: true, toward: 0.1 });
  flurry(out, cam, t, 0.4);
  if (id === 11) {
    // fresh cold air in through the tunnel, stale warm air out through the vent; drawn in the plane of the cut
    const Sh = S.SHELL, size = 4.8, x0 = CUX - size / 2, y0 = 1.25 + size / 2, P = (x: number, y: number): [number, number] => [((x - x0) / size) * 800, ((y0 - y) / size) * 800];
    const inPath: [number, number][] = [], outPath: [number, number][] = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30; inPath.push(P(CUX + Sh.rx + 0.4 - (Sh.rx - 0.1) * Math.min(1, u * 1.6), 0.18 + (u > 0.62 ? 0.9 * ((u - 0.62) / 0.38) ** 1.4 : 0))); }
    for (let i = 0; i <= 30; i++) { const u = i / 30; outPath.push(P(CUX + 0.18 + 0.08 * Math.sin(u * 6), 0.95 + 1.35 * u)); }
    const ki = q(ramp(f, F.fresh - 10, F.air_2 + 4), 30), ko = q(ramp(f, F.hole_2 - 8, F.roof_2 + 8), 30);
    out.fx.push({ key: `air${ki}|${ko}`, cw: 800, ch: 800, draw: (p) => { D.airArrow(p, outPath, ko, true); D.airArrow(p, inPath, ki, false); }, x: CUX, y: 1.25, z: Sh.c[2] + 0.06, w: size, h: size, fixed: 0 });
  }
};
void CVX; void hh;
