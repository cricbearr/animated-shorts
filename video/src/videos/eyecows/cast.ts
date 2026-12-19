// The cast of "Why He Painted Eyes on His Cows' Butts" as lit flat cards: the farmer, the neighbour, the village kid, the
// kitchen kid's mum and a few villagers (shared rig, RETENTION.md 4d), the cows (from behind: the painted rumps; from the
// side) and the lion (animals.ts), and KC peeking from behind the MISSING board (his cameo). Every card gets a layered
// idle; quoted lines move the speaker's mouth with a gesture on the stressed word. Hands that hold or work something are
// drawn to the thing itself: `onCard` projects a world point onto the character's card and the arm reaches exactly there
// (the brush on the cow's rump, the cookie jar).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, FrontOpts, Gesture, OverInfo, Outfit } from "./toon";
import { fxShock, fxQuestion, fxSweat } from "./ftoon";
import * as D from "./stoon";
import * as An from "./animals";
import { talkShape, gestureK, idle, Word, gait } from "../../shared/actor/acting";
import * as S from "./story";
import { FPS, V3, F, clamp01, ramp } from "./story";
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
/** an animal card: W x H design units at AU metres, its ground line `sole` on y = 0 */
const animalGeo = (W: number, H: number, sole: number, k = 1) => { const u = An.AU * k, g = new THREE.PlaneGeometry(W * u, H * u); g.translate(0, (sole - H / 2) * u, 0); return g; };
export type Geo = "body" | "rear" | "side" | "lionS" | "lionF" | "lionL" | "thing";
const GEOS: Record<Geo, THREE.BufferGeometry> = {
  body: BODY,
  rear: animalGeo(An.REAR_W, An.REAR_H, An.REAR_SOLE),
  side: animalGeo(An.SIDE_W, An.SIDE_H, An.SIDE_SOLE),
  lionS: animalGeo(An.LS_W, An.LS_H, An.LS_SOLE),
  // the sitting lion's head is about 1.45 m up, the lying lion's about 1.05 m
  lionF: animalGeo(An.LF_W, An.LF_H, An.LF_SOLE, 0.68),
  lionL: animalGeo(An.LL_W, An.LL_H, An.LL_SOLE, 0.8),
  thing: animalGeo(An.TH_W, An.TH_H, An.TH_SOLE),
};
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  setGeo(g?: Geo) { this.mesh.geometry = GEOS[g ?? "body"]; }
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
      // glowing eyes keep their own light at night; everything else takes the night tint
      if (/\|(glow|thing|map)/.test(this.r!.key)) { this.mat.color.setRGB(1, 1, 1); this.soft.color.setRGB(1, 1, 1); }
      else { this.mat.color.copy(Fx.tint); this.soft.color.copy(Fx.tint); }
    }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number]; noShadow?: boolean; geo?: Geo;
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
/** canvas scale for an animal card by distance (design units -> canvas px) */
const atier = (d: number) => (d < 3.0 ? 2.0 : d < 6.5 ? 1.2 : d < 16 ? 0.55 : 0.28);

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
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1, wide = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
  const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
  const tc = hexOf(TAIL, k);
  out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc * wide, h, flat: true, rot });
  const cc = hexOf(CONTACT, k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc * wide, h: 0.4 * sc * wide, flat: true, rot });
};

// ---------------- people ----------------
type Who = { seed: number; o: Outfit; okey: string; hy: number };
const W = (seed: number, o: Outfit, okey: string, hy: number): Who => ({ seed, o, okey, hy });
const FARMER = W(23, D.FARMER, "farmer", S.HY.farmer), NEIGH = W(41, D.NEIGHBOR, "neigh", S.HY.neighbor), KID = W(57, D.KID, "kid", S.HY.kid), MUM = W(61, D.MUM, "mum", S.HY.mum);
const VILL = D.VILLAGERS.map((o, i) => W(70 + i, o, "vill" + i, S.HY.villager));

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
/** a world point as seen on the card of somebody standing at `base` (design units): follow the lens's ray to the card */
const onCard = (cam: CamInfo, base: V3, P: V3): [number, number] => {
  const yaw = Math.atan2(cam.pos.x - base[0], cam.pos.z - base[2]), nx = Math.sin(yaw), nz = Math.cos(yaw);
  const dx = P[0] - cam.pos.x, dy = P[1] - cam.pos.y, dz = P[2] - cam.pos.z;
  const t = ((base[0] - cam.pos.x) * nx + (base[2] - cam.pos.z) * nz) / (dx * nx + dz * nz || 1e-6);
  const X = cam.pos.x + dx * t - base[0], Y = cam.pos.y + dy * t - base[1], Z = cam.pos.z + dz * t - base[2];
  return [300 + (X * nz - Z * nx) / SU, 975 - Y / SU];
};
const r2 = (v: [number, number]) => v.map((x) => Math.round(x / 2) * 2) as [number, number];
/** a standing character with arms drawn by `over` (canvas units); tag keys the cache */
const withOver = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, tag: string, over: (pp: Pen, g: OverInfo) => void, extra: Extra = {}) =>
  stand(out, cam, who, p, { ...fo, noArms: true, over: (pp, g, layer) => { if (layer === "body") over(pp, g); } }, { ...extra, tag });
const talkOf = (line: Word[]) => talkShape(line, TNOW);
/** a gesture eased onto its word (RETENTION.md 4d): anticipation 6 f before f0's word, hold until f1 */
const gest = (f: number, f0: number, f1: number, name: Gesture, side?: -1 | 1) => { const k = gestureK(f, f0 - 6, f1); return k ? { name, k, side, t: TNOW } : undefined; };
const pose = (name: Gesture, side: -1 | 1 = 1, k = 1) => ({ name, k, side, t: TNOW });

// ---------------- animals ----------------
const animal = (out: Stage, cam: CamInfo, geo: Geo, W0: number, H0: number, key: string, p: V3, draw: (pp: Pen) => void, o: { mirror?: boolean; shadow?: number; noShadow?: boolean } = {}) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 0.7, p[2])), k = atier(d);
  out.places.push({ key: `A|${key}`, x: p[0], y: p[1], z: p[2], draw, size: [Math.round(W0 * k), Math.round(H0 * k), k], geo, mirror: o.mirror });
  if (!o.noShadow) blob(out, p[0], 0, p[2], 1.25, 1, o.shadow ?? 1.6);
};
type RearX = Partial<An.RearOpts>;
const cowRear = (out: Stage, cam: CamInfo, p: V3, coat: number, eyes: An.PaintEyes, seed: number, x: RearX = {}) => {
  const t = TNOW, o: An.RearOpts = { coat, eyes, tail: 0.35 * Math.sin(t * 2.2 + seed) + 0.2 * Math.sin(t * 5.1 + seed * 2), breath: 0.5 + 0.5 * Math.sin(t * 1.4 + seed), light: light2D(cam), seed, ...x };
  animal(out, cam, "rear", An.REAR_W, An.REAR_H, `rear|${fkey(o)}`, p, (pp) => An.cowRear(pp, o));
};
const cowSide = (out: Stage, cam: CamInfo, p: V3, coat: number, seed: number, x: Partial<An.SideCowOpts> = {}, mirror = false) => {
  const t = TNOW, o: An.SideCowOpts = { coat, eyes: "none", tail: 0.3 * Math.sin(t * 2 + seed), chew: (t * 1.3 + seed) % 1, breath: 0.5 + 0.5 * Math.sin(t * 1.3 + seed), light: light2D(cam), seed, ...x };
  animal(out, cam, "side", An.SIDE_W, An.SIDE_H, `side|${mirror ? 1 : 0}|${fkey(o)}`, p, (pp) => An.cowSide(pp, o), { mirror });
};
/** the farmer's herd from behind; `c1` overrides frame 1's cow */
const herd = (out: Stage, cam: CamInfo, eyes: [An.PaintEyes, An.PaintEyes, An.PaintEyes], c1: RearX = {}) =>
  S.HERD.forEach((h, i) => cowRear(out, cam, h.p, h.coat, eyes[i], 11 + i * 7, i === 1 ? c1 : { head: i === 0 && Math.sin(TNOW * 0.4) > 0.6 ? "turn" : "away", face: "chew", chew: (TNOW * 1.2 + i) % 1 }));

// ---------------- effects ----------------
/** a camera-facing card beside / in front of a point: dx, dy on screen (m), toward = metres closer to the lens */
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, o: { soft?: boolean; toward?: number; rot?: number } = {}) => {
  const tw = o.toward ?? 0.12, c = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  out.fx.push({ key, cw, ch, draw, w, h, soft: o.soft, rot: o.rot,
    x: at[0] + cam.right.x * dx + cam.up.x * dy + c.x * tw, y: at[1] + cam.right.y * dx + cam.up.y * dy + c.y * tw, z: at[2] + cam.right.z * dx + cam.up.z * dy + c.z * tw });
};
/** two glowing eyes with a dark hollow round them (the grass at night or in deep shade); blink 0..1, k brightness */
const eyesIn = (out: Stage, cam: CamInfo, at: V3, size: number, blink: number, k: number, night = true) => {
  const bq = q(blink, 4), kq = q(k, 10), sw = q(Math.sin(TNOW * 1.6), 6);
  near(out, cam, at, 0, 0, `glow|${bq}|${kq}|${night ? 1 : 0}|${sw}`, 400, 200, size * 2, size, (p) => An.glowEyes(p, bq, kq, 100, night, sw), { soft: true, toward: -0.05 });
};

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const f = id === S.COVER_ID ? S.COVER_STAGE : f0, t = f / FPS;
  SUN = cam.sun.clone().normalize(); TNOW = t;
  switch (S.placeOf(id)) {
    case "FARM": stageFarm(out, cam, id, f, t); break;
    case "KITCHEN": stageKitchen(out, cam, f, t); break;
    case "MAP": stageMap(out, f); break;
    default: break;
  }
  return out;
};

// ---------------- FARM ----------------
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const brushTip = (f: number): V3 => {
  // the bristles sit exactly on the end of the wet stroke as it goes round the eye (animals.paintedEye: the outline is
  // painted over k 0..0.7 from the right-hand side, clockwise on screen), then dab the pupil in the middle
  const k = S.paintK(f), R = 74 * An.AU, E = S.EYE_R;
  if (k < 0.7) { const a = (k / 0.7) * Math.PI * 2; return [E[0] + R * 1.08 * Math.cos(a), E[1] - R * 0.9 * Math.sin(a), E[2] + 0.02]; }
  const d = 0.035 * Math.sin(f * 0.9);
  return [E[0] + d, E[1] + 0.02 * Math.cos(f * 0.9), E[2] + 0.02];
};
/** the farmer painting C1 (frame 1, the loop) */
const farmerPainting = (out: Stage, cam: CamInfo, f: number, t: number, look = -0.6, expr: FrontOpts["expr"] = "neutral", talkLine?: boolean) => {
  const Fp = S.FARMER_P, loop = f >= S.F.so_3 - 4, painting = loop ? f >= S.GLANCE1 : S.paintK(f) < 0.995 && f < S.F.butt;
  const rest: V3 = [S.EYE_R[0] + 0.32, 0.6 + 0.02 * Math.sin(t * 3), S.EYE_R[2] + 0.12];
  // L20: down into the bucket (a stir), up past the cow while he glances at us, then onto the eye
  const dipTip: V3 = [S.BUCKET[0] - 0.02 + 0.04 * Math.sin(f * 0.7), 0.3 + 0.02 * Math.cos(f * 0.7), S.BUCKET[2]];
  const upTip: V3 = [S.EYE_R[0] + 0.28, S.EYE_R[1] + 0.22, S.EYE_R[2] + 0.1];
  const tip: V3 = painting ? brushTip(f) : loop ? (f < S.DIP1 ? lerpV(rest, dipTip, ramp(f, S.F.so_3 - 4, S.F.so_3 + 6)) : lerpV(dipTip, upTip, ramp(f, S.DIP1, S.DIP1 + 12))) : rest;
  const T = r2(onCard(cam, Fp, tip));
  withOver(out, cam, FARMER, Fp, { expr, look, headTilt: painting ? -4 : 2, tilt: painting ? -3 : 0, talk: talkLine ? null : null }, `brush|${T}`, (pp, g) => {
    D.brushHeld(pp, g, 0, T, 1);
    D.fist(pp, [g.sh[1][0] + 12 * g.u, g.chin + 1.0 * g.HH], g.u, g.skin);
    D.reach(pp, g, 1, [g.sh[1][0] + 12 * g.u, g.chin + 1.0 * g.HH], false);
  });
};
const stageFarm = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const night = id === 3 || id === 8;
  // the snapped rope and the bell on the path (day, first act)
  if (id === 1) {
    const sw = q(Math.sin(t * 2.6) * (0.6 + 0.4 * Math.sin(t * 0.7)), 12);
    near(out, cam, [S.STAKE[0], 0.58, S.STAKE[2] + 0.06], 0, 0, `rope|${sw}`, 200, 400, 0.2, 0.4, (p) => D.brokenRope(p, sw), { toward: 0.02 });
    out.fx.push({ key: "bell", cw: 300, ch: 260, draw: D.cowbell, x: S.BELL[0], y: 0.11, z: S.BELL[2], w: 0.3, h: 0.26, fixed: 0.25 });
  }
  if (id === 1) return farmL1(out, cam, f, t);
  if (id === 2) return farmL6(out, cam, f, t);
  if (id === 3) return farmNight(out, cam, f, t);
  if (id === 4) return farmMorning(out, cam, f, t);
  if (id === 7) {
    // L16: the real eyes blink, the painted ones never do
    herd(out, cam, ["good", "good", "good"], { head: "turn", turn: 1, face: "chew", chew: (t * 1.3) % 1, blink: S.blinkReal(f) });
    return;
  }
  if (id === 8) return farmSneak(out, cam, f, t);
  if (id === 9 || id === S.COVER_ID) return farmEnd(out, cam, id, f, t);
  void night;
};
/** L1-L5 */
const farmL1 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  // the herd: the first cow is done, frame 1's cow is half done, the third is still plain
  const turn = ramp(f, S.TURN0, S.TURN1), head = f >= S.TURN0 ? "turn" : "away";
  herd(out, cam, ["good", "half", "none"], { paintK: S.paintK(f), head, turn, face: "bored", chew: (t * 1.4) % 1, look: [0, 0.05] });
  if (f < S.F.three) farmerPainting(out, cam, f, t, f >= S.TURN0 && f < S.F.and ? -0.4 : -0.6, f >= S.F.butt ? "smile" : "neutral");
  // L2: something blinks in the tall grass
  if (f >= S.F.and - 10 && f < S.F.three + 4) eyesIn(out, cam, S.GRASS_EYES, 0.3, f >= S.BLINK2 && f < S.BLINK2 + 4 ? 1 : 0, 0.9 * ramp(f, S.F.and - 10, S.F.something), false);
  // L3: KC peeks out from behind the MISSING board (his cameo, about 1.4 s)
  const k0 = S.F.vanished - 4, k1 = S.F.village + 8;
  if (f >= k0 && f < k1) { const up = q(Math.min(1, (f - k0) / 6, (k1 - f) / 6), 6); out.fx.push({ key: `kc|${up}`, cw: 500, ch: 400, draw: (p) => D.kcPeek(p, up), x: S.BOARD[0] + 0.28, y: 1.96, z: S.BOARD[2] - 0.07, w: 0.8, h: 0.64, fixed: -0.12 }); }
  // L4-L5: the neighbour heaves thorn branches onto his fence, then mocks
  if (f >= S.F.so - 8) {
    const Np = S.NEIGH_F, heave = f < S.HEAVE1 + 4;
    if (heave) {
      const k = ramp(f, S.HEAVE0, S.HEAVE1);
      withOver(out, cam, NEIGH, Np, { expr: k > 0.6 ? "grump" : "stern", look: -0.2, tilt: -4 * k, headTilt: -6 * k }, `heave|${q(k, 20)}`, (pp, g) => D.branchHeld(pp, g, k));
    } else {
      const q5 = f >= S.F.paint - 4;
      stand(out, cam, NEIGH, Np, { expr: q5 ? "smug" : "joy", talk: q5 ? talkOf(S.THIEF_Q) : null, gesture: q5 ? gest(f, S.F.stop, S.F.buddy + 10, "point", -1) ?? pose("hips") : pose("hips", 1, gestureK(f, S.HEAVE1 + 4, 9999)), look: q5 ? -0.7 : 0.4, headTilt: q5 ? -4 : 3 });
    }
    // the branch he throws lands on top of the fence
    const u = (f - S.HEAVE1 + 4) / 12;
    if (u > 0 && u < 1) { const a: V3 = [Np[0], 2.6, Np[2]], b: V3 = [Np[0] + 0.5, 2.85, -0.75], at: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.5 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
      near(out, cam, at, 0, 0, "flyBranch", 600, 300, 1.2, 0.6, (p) => D.thornBranch(p, [40, 200], [560, 100], 1.6, 9), { rot: -0.3 + 0.6 * u, toward: 0.05 }); }
  }
};
/** L6-L8 (sunset): the crowd laughs, the neighbour mocks, the kid moos */
const farmL6 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const kidOn = f >= S.F.a_4 - 8;
  herd(out, cam, ["good", "good", "good"], kidOn ? { tail: 0.6 * Math.sin(t * 7), face: "bored", head: f >= S.F.moos + 6 ? "turn" : "away", turn: ramp(f, S.F.moos + 6, S.F.right + 6), chew: (t * 1.4) % 1 } : {});
  if (f < S.F.laugh + 30) {
    S.CROWD.forEach((p, i) => { const j = Math.abs(Math.sin(t * 10 + i)); stand(out, cam, VILL[i], p, { expr: i % 2 ? "laugh" : "grin", gesture: i % 2 ? pose("point", p[0] < -1 ? 1 : -1, 1) : pose("hips"), look: p[0] < -1 ? 0.6 : -0.6, tilt: 3 * Math.sin(t * 8 + i), headTilt: 6 * j }); });
    stand(out, cam, FARMER, [-4.3, 0, 0.35], { expr: "smile_closed", gesture: pose("cross"), look: 0.6 });
  }
  if (f >= S.F.the_5 - 8 && f < S.F.a_4 - 6) {
    const Np = S.NEIGH_E, mock = f >= S.F.your - 6, j = Math.abs(Math.sin(t * 12));
    stand(out, cam, NEIGH, Np, { expr: mock ? "smug" : "laugh", talk: mock ? talkOf(S.BRAINS_Q) : null, gesture: mock ? gest(f, S.F.your, S.F.brains + 10, "point", -1) ?? pose("hips") : pose("hips"), look: -0.7, tilt: mock ? 0 : 4 * Math.sin(t * 9), headTilt: mock ? -3 : 7 * j });
  }
  if (kidOn) {
    const moo = f >= S.F.moos - 2 && f < S.F.one + 6;
    withOver(out, cam, KID, S.KID_P, { expr: moo ? "joy" : "scheme", talk: moo ? "round" : null, look: -0.8, headTilt: moo ? -6 : 0 }, `moo|${moo ? 1 : 0}`, (pp, g) => (moo ? D.cupped(pp, g) : D.reach(pp, g, 1, [g.sh[1][0] + 30 * g.u, g.sh[1][1] - 20 * g.u])));
  }
};
/** L9-L11 (night): under the fence, a cow gone, the creep, the freeze, backing away */
const farmNight = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const gone = f >= S.F.and_2 - 6;
  // the neighbour's cows asleep inside the ring
  S.NCOWS.forEach((c, i) => { if (i === 0 && gone) return; cowSide(out, cam, c.p, c.coat, 31 + i * 5, { face: "sleepy", graze: 0.2 }, !!c.mirror); });
  if (gone) out.fx.push({ key: "bell2", cw: 300, ch: 260, draw: D.cowbell, x: S.NCOWS[0].p[0] + 0.2, y: 0.11, z: S.NCOWS[0].p[2] + 0.3, w: 0.32, h: 0.28, fixed: Math.PI - 0.4 });
  // the farmer's herd standing in the moonlight, painted eyes wide open
  herd(out, cam, ["good", "good", "good"], { face: "sleepy", head: "away" });
  // L9: the dark shape crossing to the gap and slipping under (it disappears into the ring)
  if (f < S.F.and_2 - 4) {
    const s = S.shapeAt(f), ph = q(((s[0] - 3.4) / 0.7) % 1, 16);
    animal(out, cam, "thing", An.TH_W, An.TH_H, `thing|${ph}`, s, (p) => An.shadowThing(p, { phase: ph }), { noShadow: true });
  }
  // L10: it creeps toward the herd; freezes at the rump; L11: only the eyes, backing off into the dark
  if (f >= S.F.then_2 - 6 && f < S.F.eye - 8) {
    const c = S.creepAt(f), ph = q(((c[0] + 3.9) / 0.6) % 1, 16), frz = f >= S.FREEZE;
    animal(out, cam, "thing", An.TH_W, An.TH_H, `thing|${frz ? 0 : ph}`, c, (p) => An.shadowThing(p, { phase: frz ? 0 : ph }), { noShadow: true });
  }
  if (f >= S.F.it_2 - 4) {
    const c = S.creepAt(f), k = 1 - ramp(f, S.F.dark - 6, S.F.dark + 8), bl = (f >= S.F.stares + 8 && f < S.F.stares + 12) ? 1 : 0;
    eyesIn(out, cam, [c[0] + 0.3, 0.55, c[2]], 0.34, bl, k, true);
  }
  void t;
};
/** L12-L13 (morning): all three there; the reveal: a lion */
const farmMorning = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < S.F.you - 2) {
    herd(out, cam, ["good", "good", "good"]);
    stand(out, cam, FARMER, S.FARMER_M, { expr: f > S.F.herd_3 ? "joy" : "smile", gesture: pose("count", 1, gestureK(f, S.F.whole_2 - 6, 9999)), look: -0.5, headTilt: 3 });
    return;
  }
  // the lion lying in the grass under the acacia; it licks a paw on "lion"
  if (f < S.F.and_5 - 4) {
    const lk = q(ramp(f, S.F.lion - 6, S.F.lion + 4) * (1 - ramp(f, S.F.and_5 - 14, S.F.and_5 - 6)), 10), ex: An.LionExpr = lk > 0.5 ? "lick" : f < S.F.lion - 6 ? "lazy" : "smug";
    const o = { expr: ex, lick: lk, tail: Math.sin(t * 2.4), blink: idle(t, 9).blink, breath: 0.5 + 0.5 * Math.sin(t * 1.2), look: 0.3, light: light2D(cam) };
    animal(out, cam, "lionL", An.LL_W, An.LL_H, `lionL|${fkey(o)}`, S.LION_LIE, (p) => An.lionLie(p, o), { shadow: 2.2 });
    return;
  }
  // stalking low through the grass toward a plain cow
  const s = S.stalkDay(f), ph = q(((s[0] + 4.6) / 0.9) % 1, 20);
  const o = { phase: ph, light: light2D(cam), eyes: "open" as const };
  animal(out, cam, "lionS", An.LS_W, An.LS_H, `lionS|${fkey(o)}`, s, (p) => An.lionStalk(p, o), { shadow: 2.4 });
  cowSide(out, cam, [0.35, 0, -3.35], 5, 77, { graze: 1 });
};
/** L17 (night): the neighbour tiptoes toward the lens with the brush up and the bucket */
const farmSneak = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const p = S.sneakAt(f), g = gait(S.sneakAt, f, S.F.the_14 - 6, S.F.paintbrush + 14, { stride: 0.7 });
  const sw = q(Math.sin(t * 6), 8);
  stand(out, cam, NEIGH, p, { mode: "march", phase: g.phase, amp: g.amp * 0.6, expr: "scheme", look: 0.5, headTilt: 4 * Math.sin(t * 3), noArms: true,
    over: (pp, gg, layer) => { if (layer !== "body") return; D.brushHeld(pp, gg, 1, [gg.sh[1][0] + 40 * gg.u, gg.chin - 0.55 * gg.HH], 1); D.bucketHeld(pp, gg, 0, sw); } }, { tag: `sneak|${sw}` });
  near(out, cam, [p[0], p[1] + S.HY.neighbor, p[2]], 0.3, 0.12, `sweat${q((t * 0.9) % 1, 15)}`, 200, 300, 0.11, 0.17, (pp) => fxSweat(pp, q((t * 0.9) % 1, 15)));
  // his cows waiting outside the gate (still plain)
  S.NPAINT.forEach((c, i) => cowRear(out, cam, c.p, c.coat, "none", 51 + i * 5, { face: "sleepy" }));
};
/** L18-L20: the bad eyes, the confused lion, the farmer again (the loop) */
const farmEnd = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  const cover = id === S.COVER_ID;
  if (cover || f >= S.F.so_3 - 4) {
    herd(out, cam, ["good", "half", "none"], { paintK: S.paintK(cover ? S.COVER_STAGE : f), head: "away", chew: (t * 1.4) % 1 });
    const glance = f >= S.DIP1 && f < S.GLANCE1 + 4;
    farmerPainting(out, cam, cover ? S.COVER_STAGE : f, t, glance ? 0.05 : -0.6, glance ? "sly" : f < S.DIP1 ? "smile" : "neutral");
    return;
  }
  S.NPAINT.forEach((c, i) => cowRear(out, cam, c.p, c.coat, c.eyes, 51 + i * 5, { head: f >= S.F.and_8 - 6 ? "turn" : "away", face: "bored", turn: 1 }));
  if (f < S.F.one_3 - 6) {
    stand(out, cam, NEIGH, S.NEIGH_M, { expr: "joy", gesture: pose("hips", 1, gestureK(f, S.A(9) + 4, 9999)), look: 0, headTilt: 4, tilt: 3 });
    return;
  }
  if (f >= S.F.and_8 - 8) {
    const o = { expr: (f > S.F.totally_2 - 4 ? "confused" : f > S.F.staring - 4 ? "shock" : "confused") as An.LionExpr, tilt: S.lionTilt(f), blink: idle(t, 13).blink, tail: Math.sin(t * 2), look: 0.6, breath: 0.5 + 0.5 * Math.sin(t * 1.3), light: light2D(cam) };
    animal(out, cam, "lionF", An.LF_W, An.LF_H, `lionF|${fkey(o)}`, S.LION_SIT, (p) => An.lionSit(p, o), { shadow: 1.8 });
    const qq = q(t % 1, 15);
    if (f >= S.F.totally_2 - 6) near(out, cam, [S.LION_SIT[0] + 0.35, 1.75, S.LION_SIT[2]], 0, 0, `q${qq}`, 240, 300, 0.36, 0.45, (p) => fxQuestion(p, qq * 6.28));
  }
};

// ---------------- KITCHEN ----------------
const stageKitchen = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const turned = f >= S.MUM_TURN, frozen = f >= S.F.freezing - 2;
  // the kid: tiptoes up to the jar, one arm in it; freezes when Mom turns
  const mouth: V3 = [S.JAR[0], S.JAR[1] + 0.33, S.JAR[2] + 0.02], dip = frozen ? 0 : 0.05 * Math.sin(t * 9);
  const H = r2(onCard(cam, S.KID_K, [mouth[0] + 0.02, mouth[1] - 0.06 + dip, mouth[2]]));
  withOver(out, cam, KID, S.KID_K, { expr: turned ? "shock" : frozen ? "worry" : "scheme", look: turned ? 0.9 : 0.6, headTilt: turned ? 0 : -5, tilt: frozen ? 0 : 3 * Math.sin(t * 5) }, `jar|${H}|${turned ? 1 : 0}`, (pp, g) => {
    D.reach(pp, g, 0, H, true);
    D.reach(pp, g, 1, [g.sh[1][0] + 14 * g.u, g.chin + (turned ? 0.4 : 0.95) * g.HH], true);
  });
  if (turned) { const u = q(Math.min(1, (f - S.MUM_TURN) / 8), 8); near(out, cam, [S.KID_K[0], S.KID_K[1] + S.HY.kid + 0.05, S.KID_K[2]], 0, 0.02, `shock${u}`, 500, 500, 0.9 * u + 0.2, 0.9 * u + 0.2, (p) => fxShock(p, t)); }
  // Mom at the stove: back to us (side view, stirring) until she turns round
  if (!turned) {
    const o = { mode: "stand" as const, expr: "neutral" as const, gesture: { name: "palm" as const, k: 0.6 + 0.2 * Math.sin(t * 6), t }, light: light2D(cam), seed: 61, breath: Math.sin(t * 1.5) };
    out.places.push({ key: `S|mum|${fkey(o)}`, x: S.MUM_K[0], y: 0, z: S.MUM_K[2], draw: (pp) => bodySide(pp, D.MUM, o), size: tier(cam.pos.distanceTo(tmp.set(S.MUM_K[0], 1, S.MUM_K[2]))) });
    blob(out, S.MUM_K[0], 0, S.MUM_K[2]);
  } else stand(out, cam, MUM, S.MUM_K, { expr: "stern", gesture: pose("hips", 1, gestureK(f, S.MUM_TURN + 2, 9999)), look: -0.8, headTilt: -3 });
};

// ---------------- MAP ----------------
const stageMap = (out: Stage, f: number) => {
  const k = f < S.F.spotted ? 0.45 * ramp(f, S.A(5) + 2, S.F.spotted) : 0.45 + 0.55 * ramp(f, S.F.spotted, S.B(5) - 4);
  const kq = q(k, 60);
  out.fx.push({ key: `map|${kq}`, cw: 1000, ch: 1000, draw: (p) => D.explainer(p, kq, true), x: S.MX, y: 1.0, z: 0, w: 3.6, h: 3.6, fixed: 0 });
};
void hh; void Fx;
