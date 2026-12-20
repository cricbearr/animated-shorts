// The cast of "Why He Never Puts a Wet Phone in Rice" as lit flat cards (shared rig, RETENTION.md 4d): the hero, his
// buddy, party guests; and the effect cards: the falling phones and the splash, drips, flying rice grains, the rice
// stream, the sand, the breeze, the vapour, the starch dust, KC peeking over the sill (his cameo) and the explainer card.
// Every card gets a layered idle; the quoted line moves the buddy's mouth with a gesture on the stressed words. Hands that
// hold or work something are drawn to the thing itself: `onCard` projects a world point onto the character's card and the
// arm reaches exactly there (the sill, the sack's mouth, the table).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxSplash, fxRing, FrontOpts, Gesture, OverInfo, Outfit, SideOpts } from "./toon";
import { fxSweat, fxAnger } from "./ftoon";
import * as D from "./stoon";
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
export type Geo = "body";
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
  setGeo(_g?: Geo) { this.mesh.geometry = BODY; }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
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
      this.mat.color.copy(Fx.tint); this.soft.color.copy(Fx.tint);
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
const HERO = W(23, D.HERO, "hero", S.HY.hero), BUD = W(41, D.BUDDY, "buddy", S.HY.buddy), BUDS = W(41, D.BUDDY_SHIRT, "buddyS", S.HY.buddy), BUDP = W(41, D.BUDDY_PJ, "buddyPJ", S.HY.buddy);
const GUEST = D.GUESTS.map((o, i) => W(70 + i, o, "guest" + i, S.HY.guest));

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
/** a side-view mover: `feet` from gait() (planted steps); faces the way it moves on screen */
const sideP = (out: Stage, cam: CamInfo, who: Who, p: V3, vel: V3, so: SideOpts) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.4, p[2]));
  const [w, h, k] = tier(d);
  const s2: SideOpts = { ...so, light: light2D(cam), seed: who.seed };
  const right = vel[0] * cam.right.x + vel[2] * cam.right.z >= 0;
  out.places.push({ key: `S|${who.okey}|${fkey(s2)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => bodySide(pp, who.o, s2), size: [w, h, k], mirror: !right });
  blob(out, p[0], p[1], p[2]);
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
/** murmured talk for the interview (no quoted words: small mouth shapes at a natural rate) */
const murmur = (t: number) => { const ph = Math.floor(t * 9); return (["small", "wide", "shut", "round", "small", "teeth"] as const)[ph % 6]; };

// ---------------- effects ----------------
/** a camera-facing card beside / in front of a point: dx, dy on screen (m), toward = metres closer to the lens */
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, o: { soft?: boolean; toward?: number; rot?: number } = {}) => {
  const tw = o.toward ?? 0.12, c = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  out.fx.push({ key, cw, ch, draw, w, h, soft: o.soft, rot: o.rot,
    x: at[0] + cam.right.x * dx + cam.up.x * dy + c.x * tw, y: at[1] + cam.right.y * dx + cam.up.y * dy + c.y * tw, z: at[2] + cam.right.z * dx + cam.up.z * dy + c.z * tw });
};
const sweat = (out: Stage, cam: CamInfo, p: V3, hy: number) => { const u = q((TNOW * 0.9) % 1, 15); near(out, cam, [p[0], p[1] + hy, p[2]], 0.28, 0.1, `sweat${u}`, 200, 300, 0.11, 0.17, (pp) => fxSweat(pp, u)); };
/** water dripping off a wet character (hair, sleeves, hem): three drip cards */
const wetDrips = (out: Stage, cam: CamInfo, p: V3, hy: number) => {
  for (const [dx, dy, s] of [[-0.18, hy - 0.05, 3], [0.22, hy - 0.55, 5], [-0.2, 0.75, 7]] as const) { const u = q((TNOW * 0.8 + s * 0.13) % 1, 15); near(out, cam, [p[0], p[1] + dy, p[2]], dx, -0.15, `drip${s}|${u}`, 200, 400, 0.12, 0.24, (pp) => D.dripsFx(pp, u, s), { toward: 0.06 }); }
};
/** the phones falling into the pool (L1 and the loop) and their splashes and rings */
const phonesFalling = (out: Stage, cam: CamInfo, rel: number, f: number) => {
  for (let i = 0; i < 2; i++) {
    const dt = f - rel, fa = S.fallAt(i, dt);
    if (dt >= 0 && !fa.under) { const rq = q(fa.rot, 12); near(out, cam, fa.p, 0, 0, `fall${i}|${rq}`, 240, 400, 0.12, 0.2, (p) => D.phone2D(p, [120, 200], 340, rq, "dead", 1, 0, i), { toward: 0 }); }
    const sp = S.splashT(dt);
    if (sp > 0 && sp < 1) {
      const d = S.DROP[i], wz = d[2] + 0.3, sq = q(sp, 20);
      out.fx.push({ key: `splash|${sq}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, sq), x: d[0] + (i ? -0.04 : 0.04), y: S.POOL.water + 0.45, z: wz, w: 1.0, h: 1.0, face: true });
      out.fx.push({ key: `ring|${sq}`, cw: 600, ch: 600, draw: (p) => fxRing(p, sq), x: d[0], y: S.POOL.water + 0.01, z: wz, w: 1.4, h: 1.4, flat: true });
    }
  }
};

// ---------------- per frame ----------------
export const stage = (id: number, f0: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const f = id === S.COVER_ID ? S.COVER_STAGE : f0, t = f / FPS;
  SUN = cam.sun.clone().normalize(); TNOW = t;
  switch (S.placeOf(id)) {
    case "POOL": stagePool(out, cam, id, f, t); break;
    case "KITCHEN": stageKitchen(out, cam, id, f, t); break;
    case "MACRO": stageMacro(out, cam, id, f, t); break;
    case "CUT": stageCut(out, f); break;
    default: break;
  }
  return out;
};

// ---------------- POOL ----------------
/** both arms reaching forward, hands open (they just let go of the phones) */
const lettingGo = (pp: Pen, g: OverInfo, k: number) => {
  for (const sd of [0, 1] as const) { const H: [number, number] = [300 + (sd ? 1 : -1) * (40 + 10 * k) * g.u, g.chin + (0.95 + 0.25 * k) * g.HH]; D.reach(pp, g, sd, H, false); D.palm(pp, H, g.u, g.skin, sd ? 1 : -1); }
};
/** the two at the pool edge: frame 0 (holding / letting go) and the loop's selfie */
const edgePair = (out: Stage, cam: CamInfo, f: number, loop: boolean) => {
  const relF = loop ? S.REL1 : S.REL0, dt = f - relF, gone = dt >= 0;
  const k = gone ? clamp01(dt / 8) : 0;
  if (!gone) {
    // the selfie: both phones held out at chest height, the buddy chattering, the hero glancing at the lens on "which one"
    const glance = f >= F.which - 4 && f < F.done + 2;
    for (const [who, p, i] of [[HERO, S.HERO_P, 0], [BUD, S.BUD_P, 1]] as const) {
      const H = r2(onCard(cam, p, [S.DROP[i][0], S.DROP[i][1] - 0.04, S.DROP[i][2]]));
      withOver(out, cam, who, p, { expr: i ? "joy" : glance ? "sly" : "smile_closed", look: i ? -0.3 : glance ? 0.05 : 0.3, headTilt: i ? 4 : 0, talk: i ? murmur(TNOW) : null }, `selfie|${H}|${glance ? 1 : 0}`, (pp, g) => {
        D.phoneHeld(pp, g, i ? 0 : 1, H, "off", { rot: i ? 0.2 : -0.15, size: 0.9 });
        D.reach(pp, g, i ? 1 : 0, [300 + (i ? 1 : -1) * 34 * g.u, g.hip + 0.05 * g.HH]);
      });
    }
    return;
  }
  const kq = q(k, 8);
  withOver(out, cam, HERO, S.HERO_P, { expr: dt < 18 ? "shock" : "neutral", look: -0.1, headTilt: -6 * k }, `drop|${kq}`, (pp, g) => lettingGo(pp, g, kq));
  if (dt < 24) withOver(out, cam, BUD, S.BUD_P, { expr: "shock", look: 0.1, headTilt: -8 * k }, `drop|${kq}`, (pp, g) => lettingGo(pp, g, kq));
  else stand(out, cam, BUD, S.BUD_P, { expr: "worry", gesture: pose("facepalm", -1, gestureK(f, relF + 22, 9999)), look: 0.2 });
  phonesFalling(out, cam, relF, f);
};
/** the party on the back deck: dancing guests with cups (background, never the subject) */
const poolParty = (out: Stage, cam: CamInfo, t: number) => {
  S.PARTY_P.forEach((p, i) => {
    const who = GUEST[(i + 1) % GUEST.length], b = Math.sin(t * 7.4 + i * 1.3), dance = i % 3;
    const fo: FrontOpts = dance === 0 ? { mode: "march", phase: (t * 1.9 + i * 0.37) % 1, amp: 0.45, expr: "joy", gesture: pose("up", 1, 0.8 + 0.2 * b) }
      : dance === 1 ? { expr: "laugh", gesture: pose("wave", i % 2 ? 1 : -1, 1), tilt: 6 * b, headTilt: 8 * b }
      : { expr: "grin", gesture: pose("clap", 1, 1), tilt: 4 * b, headTilt: -6 * b };
    stand(out, cam, who, p, { look: (i % 2 ? 0.4 : -0.4), ...fo }, { tag: "party" });
  });
};
const stagePool = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  if (id !== 11) poolParty(out, cam, t);
  if (id === 14) { edgePair(out, cam, f, true); return; }
  if (id === S.COVER_ID) { edgePair(out, cam, f, false); return; }
  if (id === 11) { stageShoe(out, cam, f, t); return; }
  // shot 1
  if (f < F.and - 4) { edgePair(out, cam, f, false); return; }
  // L1b: he holds his dripping phone up and looks at it, calm; the buddy sprints for the house
  const offer = f >= F.near - 10;
  const H: [number, number] = [0, 0];
  withOver(out, cam, HERO, S.HERO_P, { expr: offer ? "doubt" : "neutral", look: offer ? -0.7 : 0.2, headTilt: offer ? -3 : 5 }, `hold|${offer ? 1 : 0}|${q(Math.sin(t * 3), 4)}`, (pp, g) => {
    H[0] = 300 + 30 * g.u; H[1] = g.chin + 0.55 * g.HH + 2 * g.u * Math.sin(t * 3);
    D.phoneHeld(pp, g, 1, [H[0], H[1]], "dead", { wet: 1, size: 0.95, rot: 0.1 });
    if (offer) { const k = gestureK(f, F.near - 6, 9999); const P: [number, number] = [300 - (40 + 55 * k) * g.u, g.chin + (1.0 - 0.45 * k) * g.HH]; D.reach(pp, g, 0, P, false); D.palm(pp, P, g.u, g.skin, -1); }
    else D.reach(pp, g, 0, [300 - 34 * g.u, g.hip + 0.05 * g.HH]);
  });
  near(out, cam, [S.HERO_P[0] + 0.07, 1.12, S.HERO_P[2]], 0, -0.1, `drips|${q((t * 0.8) % 1, 15)}`, 200, 400, 0.1, 0.2, (p) => D.dripsFx(p, q((t * 0.8) % 1, 15), 2));
  if (!offer) {
    const p = S.runAt(f), g = gait(S.runAt, f, F.and - 2, F.the + 6, { run: true });
    if (f < F.the + 6) sideP(out, cam, BUD, p, [1, 0, -1], { mode: g.mode, feet: g.feet, amp: g.amp, expr: "worry" });
  } else {
    // a guest holds out the rice bowl; he raises a palm: no thanks
    const k = gestureK(f, F.near - 12, 9999);
    withOver(out, cam, GUEST[0], S.GUEST_P, { expr: "grin", look: 0.6, headTilt: 3 }, `bowl|${q(k, 8)}`, (pp, g) => {
      const B: [number, number] = [300 + (30 + 60 * k) * g.u, g.chin + 0.85 * g.HH];
      D.reach(pp, g, 1, B, false);
      pp.ell(B[0], B[1] - 4 * g.u, 34 * g.u, 10 * g.u, D.RICE, 2.4 * g.u);
      pp.poly([[B[0] - 34 * g.u, B[1]], [B[0] + 34 * g.u, B[1]], [B[0] + 22 * g.u, B[1] + 24 * g.u], [B[0] - 22 * g.u, B[1] + 24 * g.u]], "#f2c94a", 2.6 * g.u);
      D.fist(pp, [B[0] - 4 * g.u, B[1] + 20 * g.u], g.u, g.skin);
      D.reach(pp, g, 0, [300 - 34 * g.u, g.hip + 0.05 * g.HH]);
    });
  }
};
/** L14b: the sneaker on the deck, sand pouring in from a tipped toy bucket, still dripping */
const stageShoe = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const pour = q(ramp(f, S.SAND0 - 10, S.SAND0 + 2), 10), sand = q(ramp(f, S.SAND0 + 2, S.SAND0 + 22), 10), flip = q(ramp(f, S.SAND0 + 26, S.SAND0 + 34), 10), tq = q(t % 1, 15);
  withOver(out, cam, BUD, S.SHOE, { expr: flip > 0.5 ? "doubt" : sand > 0.3 ? "smug" : "scheme", look: flip > 0.5 ? 0.0 : -0.5, headTilt: flip > 0.5 ? 8 : -4 }, `shoe|${pour}|${sand}|${flip}|${tq}`, (pp, g) => D.shoeDemo(pp, g, pour, sand, flip, tq));
  if (flip > 0.5) near(out, cam, [S.SHOE[0] - 0.2, 0.75, S.SHOE[2]], 0, 0, `drips|${tq}`, 200, 400, 0.12, 0.24, (p) => D.dripsFx(p, tq, 4), { toward: 0.1 });
};

// ---------------- KITCHEN ----------------
const stageKitchen = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  if (id === 2) return kitchenTap(out, cam, f, t);
  if (id === 3) return kitchenParty(out, cam, f, t);
  if (id === 5) return kitchenNight(out, cam, f, t);
  if (id === 6) return kitchenMorning(out, cam, f, t);
  if (id === 8) return;
  if (id === 12) return kitchenCall(out, cam, f, t);
  if (id === 13) return kitchenDinner(out, cam, f, t);
};
/** L2: the tap on the palm, then onto the sill */
const kitchenTap = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const Hp = S.HERO_W;
  if (f < S.TAP1 + 2) {
    const tk = S.tapK(f), tq = q(tk, 6);
    withOver(out, cam, HERO, Hp, { expr: "neutral", look: -0.2, headTilt: -8 }, `tap|${tq}`, (pp, g) => {
      const L: [number, number] = [300 - 4 * g.u, g.chin + 0.86 * g.HH], R: [number, number] = [300 + 6 * g.u, g.chin + (0.5 + 0.1 * tk) * g.HH];
      D.reach(pp, g, 0, [L[0] - 10 * g.u, L[1] + 6 * g.u], false); D.palm(pp, L, g.u, g.skin, 1);
      D.phoneHeld(pp, g, 1, R, "dead", { wet: 1, size: 0.9 });
    });
    // droplets flicked out of the port on each tap
    const ph = ((f - S.TAP0) % 10) / 10;
    if (f >= S.TAP0 + 3) near(out, cam, [Hp[0] + 0.02, Hp[1] + S.HY.hero - 0.75, Hp[2]], 0, 0, `flick|${q(ph, 10)}`, 300, 300, 0.28, 0.28, (p) => D.flickFx(p, q(ph, 10), Math.floor((f - S.TAP0) / 10)), { toward: 0.1 });
    return;
  }
  // onto the sill: the phone travels in his hand to the sill, he lets go, the arm comes back
  const placed = f >= S.ON_SILL, back = ramp(f, S.ON_SILL, S.ON_SILL + 10);
  const sillP: V3 = [S.PH_SILL[0] + 0.02, S.PH_SILL[1] + 0.06, S.PH_SILL[2] + 0.06];
  const startP: V3 = [Hp[0] - 0.1, 1.05, Hp[2] + 0.1], k = ramp(f, F.stands - 6, S.ON_SILL);
  const tgt = placed ? S.lerp3(sillP, [Hp[0] - 0.25, 0.95, Hp[2]], back) : S.lerp3(startP, sillP, k);
  const T = r2(onCard(cam, Hp, tgt));
  withOver(out, cam, HERO, Hp, { expr: placed ? "smile_closed" : "neutral", look: -0.7, headTilt: -4 }, `sill|${T}|${placed ? 1 : 0}`, (pp, g) => {
    if (placed) D.reach(pp, g, 0, T); else D.phoneHeld(pp, g, 0, T, "dead", { wet: 0.6, size: 0.85, rot: -0.1 });
    D.reach(pp, g, 1, [300 + 34 * g.u, g.hip + 0.05 * g.HH]);
  });
  near(out, cam, [S.PH_SILL[0] - 0.25, S.PH_SILL[1] + 0.25, S.PH_SILL[2] + 0.15], 0, 0, `breeze|${q((t * 0.5) % 1, 20)}`, 600, 300, 0.5, 0.25, (p) => D.breezeFx(p, q((t * 0.5) % 1, 20)), { soft: true, toward: 0.05 });
};
/** L3-L6: the buddy dripping, the sack, the shake, the quote, the party */
const kitchenParty = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < F.and_3 - 4) {
    // L3: walks in dripping from the hallway, stops by the fridge, his phone dripping too
    const p = S.walkF(f), gt = gait(S.walkF, f, S.SEG[2] - 8, S.SEG[2] + 26);
    withOver(out, cam, BUD, p, { mode: "march", phase: gt.phase, amp: gt.amp, expr: f > F.interview - 10 ? "shock" : "worry", look: 0.4, headTilt: 3 }, `wet|${f > F.interview - 10 ? 1 : 0}|${q(Math.sin(t * 2.4), 4)}`, (pp, g) => {
      D.phoneHeld(pp, g, 1, [300 + 26 * g.u, g.chin + (0.6 + 0.02 * Math.sin(t * 2.4)) * g.HH], "dead", { wet: 1, size: 0.95, rot: 0.15 });
      D.reach(pp, g, 0, [300 - 36 * g.u, g.hip + 0.0 * g.HH]);
    });
    wetDrips(out, cam, p, S.HY.buddy);
    return;
  }
  if (f >= F.so - 6 && f < F.enjoy - 2) {
    // L4: into the sack, then shaking it like popcorn
    const Bp = S.BUD_C, dropped = f >= S.DUMP, shaking = f >= S.SHAKE0;
    if (f >= F.bag - 8 && f < F.and_4 - 4) return; // the sack's CU: he has stepped aside (his near arm crossed the lens)
    if (!shaking) {
      const k = ramp(f, F.dumps - 6, S.DUMP), tgt: V3 = dropped ? [S.BAG_MOUTH[0] + 0.12, S.BAG_MOUTH[1] + 0.1, S.BAG_MOUTH[2] + 0.1] : S.lerp3([Bp[0] - 0.05, 1.15, Bp[2] + 0.1], [S.BAG_MOUTH[0] + 0.04, S.BAG_MOUTH[1] + 0.14, S.BAG_MOUTH[2] + 0.06], k);
      const T = r2(onCard(cam, Bp, tgt));
      withOver(out, cam, BUD, Bp, { expr: dropped ? "smug" : "scheme", look: -0.7, headTilt: -5 }, `dump|${T}|${dropped ? 1 : 0}`, (pp, g) => {
        if (dropped) D.reach(pp, g, 0, T); else D.phoneHeld(pp, g, 0, T, "dead", { wet: 1, size: 0.9, rot: Math.PI * 0.85 * k });
        D.reach(pp, g, 1, [300 + 36 * g.u, g.hip]);
      });
      return;
    }
    const sk = S.shakeK(f), bx = S.BAG[0] + 0.035 * sk;
    const Lp = r2(onCard(cam, Bp, [bx - 0.22, S.BAG[1] + 0.32, S.BAG[2] + 0.06])), Rp = r2(onCard(cam, Bp, [bx + 0.22, S.BAG[1] + 0.36, S.BAG[2] + 0.06]));
    withOver(out, cam, BUD, Bp, { expr: "joy", look: -0.6, headTilt: 4 * sk, tilt: 3 * sk }, `shake|${Lp}|${Rp}`, (pp, g) => { D.reach(pp, g, 0, Lp); D.reach(pp, g, 1, Rp); });
    const ph = q(((f - S.SHAKE0) % 9) / 9, 9);
    near(out, cam, [S.BAG_MOUTH[0], S.BAG_MOUTH[1] + 0.12, S.BAG_MOUTH[2]], 0, 0, `grains|${ph}|${Math.floor((f - S.SHAKE0) / 9) % 3}`, 400, 400, 0.4, 0.4, (p) => D.grainsFx(p, ph, Math.floor((f - S.SHAKE0) / 9) % 3), { toward: 0.12 });
    return;
  }
  if (f >= F.enjoy - 2 && f < F.the_4 - 4) {
    // L5: he laughs at the hero (in the back by the window), then the quote
    const quote = f >= F.your - 4;
    stand(out, cam, BUD, S.BUD_Q, { expr: quote ? "smug" : "laugh", talk: quote ? talkOf(S.ENJOY_Q) : null,
      gesture: quote ? gest(f, F.genius, F.out + 10, "point", -1) ?? gest(f, F.your, F.phone_4 + 8, "wag", -1) ?? pose("hips") : pose("hips"),
      look: -0.7, tilt: quote ? 0 : 4 * Math.sin(t * 9), headTilt: quote ? -3 : 7 * Math.abs(Math.sin(t * 12)) });
    if (f < F.genius - 8) stand(out, cam, HERO, S.HERO_Q, { expr: "smile_closed", gesture: pose("cross"), look: 0.6, headTilt: 3 });
    return;
  }
  if (f >= F.the_4 - 4 && f < F.and_5 - 4) {
    // L6: the whole party cheers (a short wide)
    S.GUESTS_K.forEach((p, i) => stand(out, cam, GUEST[i % GUEST.length], p, i % 3 === 2 ? { mode: "march", phase: (t * 2 + i * 0.3) % 1, amp: 0.5, expr: "joy", gesture: pose("up", 1, 1), look: p[0] < S.BAG[0] ? 0.5 : -0.5 }
      : { expr: i % 2 ? "laugh" : "joy", gesture: pose(i % 2 ? "up" : "clap", 1, 1), look: p[0] < S.BAG[0] ? 0.5 : -0.5, tilt: 4 * Math.sin(t * 8 + i), headTilt: 7 * Math.abs(Math.sin(t * 10 + i)) }));
    stand(out, cam, BUD, S.BUD_C, { expr: "joy", gesture: pose("up", 1, 1), look: -0.3, headTilt: 5 * Math.sin(t * 9) });
    return;
  }
  if (f >= F.and_5 - 4) {
    // someone tips in another bag
    const k = ramp(f, S.POUR0, S.POUR0 + 10), kq = q(k, 10), gp = S.GUESTS_K[S.POURER];
    let spout: [number, number] = [0, 0];
    withOver(out, cam, GUEST[S.POURER], gp, { expr: "grin", look: 0.7, headTilt: -4 }, `pour|${kq}`, (pp, g) => { spout = D.bagPour(pp, g, kq); });
    void spout;
    if (f >= S.POUR0 + 8) { const tq = q(t % 1, 15); near(out, cam, [S.BAG_MOUTH[0] - 0.08, S.BAG_MOUTH[1] + 0.22, S.BAG_MOUTH[2]], 0, 0, `stream|${tq}`, 200, 600, 0.1, 0.3, (p) => D.riceStream(p, tq), { toward: 0.1 }); }
    stand(out, cam, BUD, S.BUD_C, { expr: "joy", gesture: pose("clap", 1, 1), look: -0.5, headTilt: 3 });
    for (const i of [2, 6]) stand(out, cam, GUEST[i % GUEST.length], S.GUESTS_K[i], { expr: "laugh", gesture: pose("up", 1, 1), tilt: 4 * Math.sin(t * 8 + i), headTilt: 6 * Math.sin(t * 9 + i) });
  }
};
/** L8-L9: midnight, two, four; the window phone in the night breeze; KC */
const kitchenNight = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < F.the_5 - 4) {
    const v = f < F.at_3 ? 0 : f < F.at_4 ? 1 : 2, d0 = S.DIG[v], u = f - d0;
    if (u < -12) return;
    const Bp = S.BUD_C, reachIn = u < 12, k = ramp(u, 0, 10);
    const tgt: V3 = reachIn ? S.lerp3([Bp[0] - 0.05, 1.1, Bp[2] + 0.1], [S.BAG_MOUTH[0] + 0.03, S.BAG_MOUTH[1] - 0.02, S.BAG_MOUTH[2]], k) : [Bp[0] - 0.04, 1.32 + 0.02 * Math.sin(t * 2), Bp[2] + 0.18];
    const T = r2(onCard(cam, Bp, tgt));
    const expr = (["worry", "pained", "dazed"] as const)[v];
    withOver(out, cam, BUDP, Bp, { expr, look: reachIn ? -0.7 : -0.1, headTilt: v === 2 ? 9 : reachIn ? -5 : -2, blink: v === 2 && !reachIn ? 0.5 : 0, tilt: v === 2 ? -3 : 0 }, `dig|${v}|${T}`, (pp, g) => {
      if (reachIn) D.reach(pp, g, 0, T); else D.phoneHeld(pp, g, 0, T, "rice", { size: 0.95, grains: 2 });
      D.reach(pp, g, 1, [300 + 34 * g.u, g.hip]);
    });
    if (!reachIn) sweat(out, cam, Bp, S.HY.buddy);
    return;
  }
  // the window phone: breeze through the open window, KC peeks over the sill from outside
  near(out, cam, [S.PH_SILL[0] - 0.25, S.PH_SILL[1] + 0.22, S.PH_SILL[2] + 0.15], 0, 0, `breeze|${q((t * 0.5) % 1, 20)}`, 600, 300, 0.5, 0.25, (p) => D.breezeFx(p, q((t * 0.5) % 1, 20)), { soft: true, toward: 0.05 });
  if (f >= S.KC0 && f < S.KC1) { const up = q(Math.min(1, (f - S.KC0) / 6, (S.KC1 - f) / 6), 6); out.fx.push({ key: `kc|${up}`, cw: 500, ch: 400, draw: (p) => D.kcPeek(p, up), x: S.PH_SILL[0] - 0.36, y: S.SILL.y + 0.15, z: S.KIT.zb + 0.04, w: 0.4, h: 0.32, fixed: 0 }); }
};
/** L10-L11a: 8:55, plugs it in, nothing; bangs it on the table */
const kitchenMorning = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < F.the_7 - 6) return;
  const Bp = S.SEAT_B;
  if (f < F.he_6 - 4) {
    const plugged = f >= S.PLUG, nothing = f >= F.nothing - 4;
    withOver(out, cam, BUD, Bp, { mode: "rise", pose: 0, seat: 0.75, expr: nothing ? "pained" : plugged ? "worry" : "nervous", look: -0.2, headTilt: nothing ? 6 : -4 }, `plug|${plugged ? 1 : 0}|${nothing ? 1 : 0}|${q(Math.sin(t * 5), 4)}`, (pp, g) => {
      const H: [number, number] = [300 - 6 * g.u, g.chin + 0.28 * g.HH + (nothing ? 2 * g.u * Math.sin(t * 9) : 0)];
      D.phoneHeld(pp, g, 1, H, "dead", { size: 1.0, rot: 0.05 });
      // the cable from the phone's port down to the wall (off the card)
      const C: [number, number] = [H[0] + 2 * g.u, H[1] + 6 * g.u + (plugged ? 0 : 26 * g.u)];
      pp.stroke([[C[0], C[1]], [C[0] + 10 * g.u, C[1] + 60 * g.u], [C[0] + 60 * g.u, C[1] + 120 * g.u], [C[0] + 140 * g.u, C[1] + 140 * g.u]], 5 * g.u, "#2a2430");
      pp.stroke([[C[0], C[1]], [C[0] + 10 * g.u, C[1] + 60 * g.u], [C[0] + 60 * g.u, C[1] + 120 * g.u], [C[0] + 140 * g.u, C[1] + 140 * g.u]], 2.4 * g.u, "#fbf8f0");
      pp.poly([[C[0] - 5 * g.u, C[1] - 2 * g.u], [C[0] + 5 * g.u, C[1] - 2 * g.u], [C[0] + 5 * g.u, C[1] + 12 * g.u], [C[0] - 5 * g.u, C[1] + 12 * g.u]], "#fbf8f0", 2 * g.u);
      D.reach(pp, g, 0, [C[0] - 4 * g.u, C[1] + 8 * g.u]);
    }, { noShadow: true });
    return;
  }
  // the bang: the arm comes up, slams the phone down on the table
  const up = ramp(f, F.he_6 - 4, S.BANG - 6), down = ramp(f, S.BANG - 6, S.BANG);
  const tgt: V3 = [Bp[0] + 0.1, S.TABLE.top + 0.05 + 0.55 * up * (1 - down), Bp[2] + 0.45];
  const T = r2(onCard(cam, Bp, tgt));
  withOver(out, cam, BUD, Bp, { mode: "rise", pose: 0, seat: 0.75, expr: "angry", look: -0.1, headTilt: down > 0.5 ? -6 : 3 }, `bang|${T}`, (pp, g) => {
    D.phoneHeld(pp, g, 1, T, "dead", { size: 1.0, rot: down > 0.5 ? Math.PI / 2 : 0.3 });
    D.reach(pp, g, 0, [300 - 40 * g.u, g.chin + 0.5 * g.HH]);
  }, { noShadow: true });
  if (f >= S.BANG && f < S.BANG + 10) { const u = q((f - S.BANG) / 10, 10); near(out, cam, [tgt[0], S.TABLE.top + 0.05, tgt[2]], 0, 0.05, `bangG|${u}`, 400, 400, 0.3, 0.3, (p) => D.grainsFx(p, u, 7, 5), { toward: 0.1 }); }
};
/** L15-L16: breeze and vapour on the sill phone; the interview on the hero's phone */
const kitchenCall = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f < F.at_5 - 8) {
    near(out, cam, [S.PH_SILL[0] - 0.25, S.PH_SILL[1] + 0.22, S.PH_SILL[2] + 0.15], 0, 0, `breeze|${q((t * 0.5) % 1, 20)}`, 600, 300, 0.5, 0.25, (p) => D.breezeFx(p, q((t * 0.5) % 1, 20)), { soft: true, toward: 0.05 });
    near(out, cam, [S.PH_SILL[0], S.PH_SILL[1] + 0.22, S.PH_SILL[2] + 0.06], 0, 0, `vapour|${q((t * 0.6) % 1, 20)}`, 200, 300, 0.12, 0.18, (p) => D.vapourFx(p, q((t * 0.6) % 1, 20)), { soft: true, toward: 0.08 });
    return;
  }
  if (f < S.CALL0) return;
  const Bp = S.SEAT_B;
  withOver(out, cam, BUDS, Bp, { mode: "rise", pose: 0, seat: 0.75, expr: "nervous", talk: murmur(t), look: -0.1, headTilt: 3 * Math.sin(t * 2) }, `call|${q(Math.sin(t * 1.5), 4)}`, (pp, g) => {
    D.tie(pp, g);
    D.phoneHeld(pp, g, 1, [300 + 30 * g.u, g.chin + 0.22 * g.HH + 1.5 * g.u * Math.sin(t * 1.5)], "call", { size: 1.05, rot: -0.08 });
    D.reach(pp, g, 0, [300 - 40 * g.u, g.chin + 0.55 * g.HH]);
  }, { noShadow: true });
  if (f >= F.his_8 - 12) stand(out, cam, HERO, S.HERO_T, { expr: "smug", gesture: pose("cross", 1, gestureK(f, F.his_8 - 10, 9999)), look: -0.6, headTilt: 3 });
};
/** L17: that night, rice for dinner */
const kitchenDinner = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const sk = S.scoopK(f), sq = q(sk, 8), chew = f >= F.eats && sk < 0.3;
  withOver(out, cam, BUDP, S.SEAT_B, { mode: "rise", pose: 0, seat: 0.75, expr: chew ? "grump" : "angry", talk: chew ? (Math.floor(t * 7) % 2 ? "shut" : "small") : null, look: 0.1, headTilt: -3 + 4 * sk }, `eat|${sq}|${chew ? Math.floor(t * 7) % 2 : 9}`, (pp, g) => D.bowlEat(pp, g, sq), { noShadow: true });
  if (f >= F.evidence - 6) { const u = q(t % 1, 15); near(out, cam, [S.SEAT_B[0], S.HY.buddy - 0.28, S.SEAT_B[2]], 0.24, 0.24, `anger${u}`, 260, 260, 0.2, 0.2, (p) => fxAnger(p, u * 6)); }
};

// ---------------- MACRO ----------------
/** starch dust drifting into the port, 500 x 300 card */
const dustFx = (p: Pen, t: number) => {
  for (let i = 0; i < 40; i++) { const ph = (t * 0.7 + hh(i, 1)) % 1, x = 250 + (hh(i, 2) - 0.5) * 460 * (1 - ph), y = 150 + (hh(i, 3) - 0.5) * 200 * (1 - ph) + 20 * Math.sin(ph * 6 + i), r = 4 + 5 * hh(i, 4);
    p.g.globalAlpha = Math.min(1, ph * 4) * (1 - ph * 0.6); p.g.fillStyle = "#ffffff"; p.g.beginPath(); p.g.arc(x, y, r, 0, 7); p.g.fill(); }
  p.g.globalAlpha = 1;
};
const stageMacro = (out: Stage, cam: CamInfo, id: number, f: number, t: number) => {
  if (id === 10 && f >= S.DUST0) { const tq = q(t % 1, 20); near(out, cam, [S.PORT[0], S.PORT[1] + 0.02, S.PORT[2] + 0.12], 0, 0, `dust|${tq}`, 500, 300, 0.8, 0.48, (p) => dustFx(p, tq), { soft: true, toward: 0.02 }); }
};

// ---------------- CUT ----------------
const stageCut = (out: Stage, f: number) => {
  const k = f < F.drops ? 0.5 * ramp(f, S.A(9) + 2, F.reach + 10) : 0.5 + 0.5 * ramp(f, F.drops - 4, S.B(9) - 2);
  const kq = q(k, 60), tq = q(f / FPS, 15);
  out.fx.push({ key: `cut|${kq}|${tq}`, cw: 1000, ch: 1000, draw: (p) => D.explainer(p, kq, tq), x: S.CX, y: 1.0, z: 0, w: 3.6, h: 3.6, fixed: 0 });
};
void hh;
