// The cast of "Why Hanoi Paid for Rat Tails" as lit flat cards: the proud official, his clerk, rat hunters and
// townsfolk, the lady in the bathroom, the farmers, the firefighter, and the rats (tailed, tailless, babies), all as
// camera-facing billboards. Each frame every card asks the pool for a drawing (key + draw), so identical drawings
// share one canvas. Effects (sweat, tears, shock lines, ?, sparkle, steam, anger, bulb, stink, SNIP!, +1c, fire) and
// the props/inserts (coins, tail bunches, buckets, the tail pile, scissors, hose, newspaper, badge, the two diagram
// boards) are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, fxBurst, fxShadow, fxContact, fxStars, Outfit, Expr, FrontOpts } from "./toon";
import {
  OFFICIAL, red, pale, CLERK, LADY, FIREMAN, folk,
  fxSweat, fxTears, fxShock, fxQuestion, fxSparkle, fxAnger, fxSteam, fxBulb, fxStink, fxSnip, fxCent, fxFlame, fxEyes,
  rat, RatOpts, coin, tailBunch, bucket, tailPile, scissors, hose, newspaper, badge, sewerDiagram, babyDiagram,
} from "./rtoon";
import * as S from "./story";
import { FPS, SHOTS, V3, F, clamp01, smooth } from "./story";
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
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; face?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; sun: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

let SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
let LNAME: "day" | "golden" = "day";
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
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- people ----------------
type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.4, z));
  const [w, h, k] = tier(d / (extra.scale ?? 1));
  const f2: FrontOpts = { ...fo, light: light2D(cam), seed: who.i };
  return { key: `F|${who.okey}|${fkey(f2)}`, x, y, z, draw: (p) => bodyFront(p, who.o, f2), size: [w, h, k], ...extra };
};
const W = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
const official = (v: "" | "red" | "pale" = "") => W(1, v === "red" ? red(OFFICIAL) : v === "pale" ? pale(OFFICIAL) : OFFICIAL, "off" + v);
const clerk = () => W(2, CLERK, "clerk");
const villager = (i: number) => W(40 + i, folk(i), "vf" + i);
/** a standing person with a contact shadow */
const stand = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Partial<Place> = {}) => {
  out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "stand", ...fo }, extra));
  blob(out, p[0], p[1], p[2], extra.scale ?? 1);
};

// ---------------- effects ----------------
/** a camera-facing effect card near a head: dx/dy along the screen (m), pushed toward the lens a little */
const near = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, key: string, cw: number, ch: number, w: number, h: number, draw: (p: Pen) => void, soft = false) => {
  const toCam = tmp.set(cam.pos.x - at[0], cam.pos.y - at[1], cam.pos.z - at[2]).normalize();
  const x = at[0] + cam.right.x * dx + cam.up.x * dy + toCam.x * 0.12;
  const y = at[1] + cam.right.y * dx + cam.up.y * dy + toCam.y * 0.12;
  const z = at[2] + cam.right.z * dx + cam.up.z * dy + toCam.z * 0.12;
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
};
type FxKind = "sweat" | "tears" | "shock" | "q" | "sparkle" | "anger" | "steam" | "stars" | "bulb" | "stink";
/** emotion effect on a head (head centre `hc`); t in seconds */
const emo = (out: Stage, cam: CamInfo, hc: V3, kind: FxKind, t: number, s = 1) => {
  const tq = q(t % 1, 15);
  switch (kind) {
    case "sweat": { const u = q((t * 0.9) % 1, 15); near(out, cam, hc, 0.27 * s, 0.1 * s, `sweat${u}`, 200, 300, 0.12 * s, 0.18 * s, (p) => fxSweat(p, u)); break; }
    case "tears": near(out, cam, hc, 0, -0.11 * s, `tears${tq}`, 400, 300, 0.27 * s, 0.2 * s, (p) => fxTears(p, tq)); break;
    case "shock": near(out, cam, hc, 0, 0.02 * s, `shock${tq}`, 500, 500, 0.95 * s, 0.95 * s, (p) => fxShock(p, tq)); break;
    case "q": near(out, cam, hc, 0.22 * s, 0.42 * s, `q${tq}`, 240, 300, 0.22 * s, 0.28 * s, (p) => fxQuestion(p, tq)); break;
    case "sparkle": near(out, cam, hc, 0.3 * s, 0.16 * s, `spark${tq}`, 300, 300, 0.26 * s, 0.26 * s, (p) => fxSparkle(p, tq)); break;
    case "anger": near(out, cam, hc, -0.22 * s, 0.24 * s, `anger${tq}`, 260, 260, 0.17 * s, 0.17 * s, (p) => fxAnger(p, tq)); break;
    case "steam": near(out, cam, hc, 0, 0.36 * s, `steam${q(t * 1.3 % 1, 15)}`, 300, 300, 0.5 * s, 0.5 * s, (p) => fxSteam(p, q(t * 1.3 % 1, 15)), true); break;
    case "stars": near(out, cam, hc, 0, 0.3 * s, `stars${tq}`, 420, 210, 0.5 * s, 0.25 * s, (p) => fxStars(p, tq)); break;
    case "bulb": near(out, cam, hc, 0.05 * s, 0.5 * s, `bulb${tq}`, 300, 400, 0.3 * s, 0.4 * s, (p) => fxBulb(p, tq)); break;
    case "stink": near(out, cam, hc, -0.3 * s, 0.05 * s, `stink${tq}`, 300, 300, 0.32 * s, 0.32 * s, (p) => fxStink(p, tq), true); break;
  }
};
const hcOf = (p: V3, dy = 0, sit = false): V3 => [p[0], p[1] + (sit ? 0.98 : S.HY) + dy, p[2]];
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, col = "#fff3b0", n = 8) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${col}${q(u, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
/** a flat paper insert lying on a surface */
const flat = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, flat: true, rot });
const wave = (t: number, rate = 2.2) => q(0.5 + 0.5 * Math.sin(t * rate * Math.PI * 2), 8);
const walkPh = (t: number, rate = 1.6, o = 0) => q((t * rate + o) % 1, 12);

// ---------------- rats ----------------
const RS = 0.42; // rat card scale (the 600 x 1000 people canvas -> a ~0.45 m rat)
/** one rat card; `vx` = its velocity (or facing) along the screen's right vector: < 0 faces left */
const ratP = (out: Stage, cam: CamInfo, p: V3, o: RatOpts, face: number, sc = RS, extra: Partial<Place> = {}) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 0.2, p[2]));
  const [w, h, k] = tier(d / (sc * 1.6));
  const oq: RatOpts = { ...o, phase: q(o.phase, 12) };
  out.places.push({ key: `R|${fkey(oq)}`, draw: (pp) => rat(pp, oq), x: p[0], y: p[1], z: p[2], scale: sc, mirror: face < 0, size: [w, h, k], ...extra });
  if (!extra.roll) blob(out, p[0], p[1], p[2], sc * 0.9);
};
/** screen-facing of a world direction */
const sfac = (cam: CamInfo, dx: number, dz: number) => (dx * cam.right.x + dz * cam.right.z >= 0 ? 1 : -1);
/** a scurrying crowd of rats wrapping around inside a box */
const ratCrowd = (out: Stage, cam: CamInfo, t: number, n: number, x0: number, x1: number, z0: number, z1: number, tail: boolean, seed = 0, y = 0, sp = 1.4) => {
  for (let i = 0; i < n; i++) {
    const a = hh(i, seed + 1) * Math.PI * 2, v = sp * (0.7 + 0.6 * hh(i, seed + 2)), dx = Math.cos(a), dz = Math.sin(a);
    const wx = x1 - x0, wz = z1 - z0;
    const x = x0 + ((((hh(i, seed + 3) * wx + dx * v * t) % wx) + wx) % wx), z = z0 + ((((hh(i, seed + 4) * wz + dz * v * t) % wz) + wz) % wz);
    ratP(out, cam, [x, y, z], { tail, phase: (t * 3.4 + hh(i, seed + 5)) % 1, expr: i % 4 === 0 ? "sly" : "happy" }, sfac(cam, dx, dz));
  }
};
/** a camera-facing prop card standing at a point */
const card = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, face: true, soft });
const hand = (p: V3, side = 1, cam?: CamInfo): V3 => {
  const r = cam ? cam.right : new THREE.Vector3(1, 0, 0);
  return [p[0] + r.x * 0.36 * side, p[1] + 1.02, p[2] + r.z * 0.36 * side];
};

// ---------------- per shot ----------------
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  LNAME = s.light; SUN = cam.sun.clone().normalize();
  const O = S.OFFP, DH = S.DESK.h;
  const pile = (k: number) => { const sc = 0.55 + 0.45 * q(k, 20); card(out, `pile${q(k, 20)}`, 800, 500, add3(S.DESKTOP(-0.72, -1.95), [0, 0.25 * sc - 0.01, 0]), 0.8 * sc, 0.5 * sc, (p) => tailPile(p, q(k, 20))); };
  const officeBack = (exprO: Expr, extraO: Partial<FrontOpts> = {}, v: "" | "red" | "pale" = "") => {
    stand(out, cam, official(v), O, { expr: exprO, blink: lidAt(t, 1), ...extraO });
  };
  switch (id) {
    case 1: {
      // the office: the official slaps a coin down; the bucket fills
      const slapped = f >= S.SLAP;
      officeBack(slapped ? "laugh" : "grin", { wave: slapped ? undefined : 1, tilt: slapped ? 3 : -3 });
      if (!slapped) near(out, cam, hcOf(O), 0.42, 0.42, "coinUp", 300, 300, 0.16, 0.16, (p) => coin(p, 0));
      else { flat(out, "coinDesk", 300, 300, S.DESKTOP(0.32, -1.62), 0.13, 0.13, (p) => coin(p, 0)); emo(out, cam, hcOf(O), "sparkle", t); }
      burst(out, f, S.SLAP, add3(S.DESKTOP(0.32, -1.62), [0, 0.05, 0]), 0.45, "#fff3b0", 7);
      const fill = clamp01((f - F.every1 - 6) / 30);
      card(out, `bucket${q(0.3 + 0.7 * fill, 10)}`, 400, 400, add3(S.DESKTOP(0.75, -1.72), [0, 0.2, 0]), 0.4, 0.4, (p) => bucket(p, q(0.3 + 0.7 * fill, 10)));
      const dropU = (f - F.every1) / 10;
      if (dropU >= 0 && dropU < 1) card(out, "tailDrop", 300, 300, add3(S.DESKTOP(0.75, -1.72), [0, 0.75 - 0.45 * dropU, 0]), 0.3, 0.3, (p) => tailBunch(p, 1));
      // the street: tailless rats everywhere, people hopping out of the way
      ratCrowd(out, cam, t, 64, -4.6, 4.6, -6, 22, false, 3);
      [[-4.9, 4], [5.0, 10], [-5.1, 15], [4.8, 1]].forEach(([x, z], i) => { stand(out, cam, villager(i), [x, 0.12, z], { expr: i % 2 ? "shock" : "nervous", blink: lidAt(t, 40 + i) }); if (i < 2) emo(out, cam, hcOf([x, 0.12, z]), "shock", t + i * 0.3, 0.8); });
      // the close-up trio: one turns to look for its tail
      const lookBack = f >= F.no1 - 2;
      ratP(out, cam, [0.35, 0, 7.2], { tail: false, phase: 0, sit: true, look: lookBack, expr: lookBack ? "worried" : "happy" }, -1, 0.5);
      if (lookBack) emo(out, cam, [0.2, 0.42, 7.2], "q", t, 0.7);
      ratP(out, cam, [0.6 - 0.9 * ((t * 1.3) % 1), 0, 6.4], { tail: false, phase: (t * 3.4) % 1 }, -1, 0.45);
      ratP(out, cam, [-0.5 + 0.9 * ((t * 1.1) % 1), 0, 6.7], { tail: false, phase: (t * 3.1 + 0.4) % 1, expr: "sly" }, 1, 0.45);
      break;
    }
    case 2: {
      // the shiny new sewer: the official cuts the ribbon, the crowd claps; eyes under the grate
      for (let i = 0; i < 5; i++) {
        const x = [2.4, -3.0, -1.7, 3.3, -2.2][i], dir = i % 2 ? 1 : -1, z = 15 + i * 2.0 + dir * 0.9 * (t - S.A(2) / FPS);
        out.places.push(person(cam, villager(i + 4), x, 0, z, { mode: "stroll", phase: walkPh(t, 1.1, i * 0.3), expr: "smile" }));
        blob(out, x, 0, z);
      }
      const cutDone = f >= S.CUT_RIBBON;
      const P: V3 = [-0.25, 0, 12.0];
      stand(out, cam, official(), P, { expr: cutDone ? "laugh" : "grin", wave: cutDone ? 1 : 0.4, blink: lidAt(t, 1) });
      near(out, cam, hcOf(P), 0.4, cutDone ? 0.5 : -0.2, `scissors${cutDone}`, 400, 260, 0.32, 0.21, (p) => scissors(p, cutDone ? 0.9 : 0.15));
      if (cutDone) emo(out, cam, hcOf(P), "sparkle", t);
      burst(out, f, S.CUT_RIBBON, [0, 1.05, 12.9], 0.5, "#fff3b0", 7);
      [[-2.6, 9.6], [-1.3, 9.2], [0.4, 9.0], [1.7, 9.4], [3.0, 9.9], [-3.4, 10.6], [2.4, 10.9]].forEach(([x, z], i) =>
        stand(out, cam, villager(i + 10), [x, 0, z], { expr: cutDone ? (i % 2 ? "laugh" : "grin") : "smile", wave: cutDone && i % 2 ? wave(t + i * 0.2, 2.6) : undefined, blink: lidAt(t, 50 + i) }));
      flat(out, `eyes${q(t % 1, 15)}`, 300, 150, [S.GRATE[0], 0.039, S.GRATE[2]], 0.55, 0.28, (p) => fxEyes(p, q(t % 1, 15)));
      break;
    }
    case 3: {
      // the sewer highway board
      const tq = q(t - S.A(3) / FPS, 30);
      card(out, `sewer${tq}`, 1080, 1500, S.DIAG1, 1.08, 1.5, (p) => sewerDiagram(p, tq));
      // the bathroom: the rat pops out of the fanciest toilet in town, the lady shrieks
      const u = clamp01((f - S.POP + 3) / 5), [tx, , tz] = S.TOILET;
      if (f >= S.POP - 3) ratP(out, cam, [tx, 0.18 + 0.32 * easeBack(u), tz + 0.08], { tail: true, phase: 0, sit: true, expr: "happy" }, -1, 0.4);
      burst(out, f, S.POP, [tx, 0.62, tz + 0.1], 0.6, "#ffffff", 6);
      const shriek = f >= F.toilets - 3;
      stand(out, cam, W(3, LADY, "lady"), S.LADY_P, { expr: shriek ? "shock" : f >= S.POP ? "nervous" : "smile_closed", wave: shriek ? wave(t, 3) : undefined, tilt: shriek ? -6 : 0, blink: shriek ? 0 : lidAt(t, 3) });
      if (shriek) { emo(out, cam, hcOf(S.LADY_P), "shock", t); emo(out, cam, hcOf(S.LADY_P), "sweat", t); }
      break;
    }
    case 4: {
      // plague fear in the street (rats still have tails here); the proud official; the bulb
      [[-3.0, -6.5], [-1.6, -7.4], [2.0, -7.0], [3.2, -5.6], [-3.6, -3.4], [-2.0, -2.2], [2.6, -2.6], [-0.6, -8.4], [1.0, -9.0]].forEach(([x, z], i) => {
        stand(out, cam, villager(i), [x, 0, z], { expr: i % 3 === 0 ? "pained" : "nervous", blink: lidAt(t, 40 + i) });
        if (i % 2) emo(out, cam, hcOf([x, 0, z]), "sweat", t + i * 0.2, 0.9);
      });
      stand(out, cam, villager(5), S.NEWS_MAN, { expr: f >= F.plague - 2 ? "shock" : "nervous", blink: lidAt(t, 45) });
      near(out, cam, hcOf(S.NEWS_MAN), 0, -0.48, "newspaper", 520, 400, 0.56, 0.43, newspaper);
      if (f >= F.plague - 2) emo(out, cam, hcOf(S.NEWS_MAN), "shock", t);
      ratCrowd(out, cam, t, 12, -3.5, 3.5, -9, -1, true, 7, 0, 1.8);
      const bulb = f >= F.brilliant - 4;
      officeBack(bulb ? "grin" : "smile_closed", { wave: f >= F.plan - 2 ? 1 : undefined, tilt: bulb ? -3 : 2 });
      emo(out, cam, hcOf(O), bulb ? "bulb" : "sparkle", t);
      pile(0);
      break;
    }
    case 5: {
      // "Bring me a rat tail!" from the town-hall steps; the crowd lights up
      const P = S.STEPS;
      out.places.push(person(cam, official(), P[0], P[1], P[2], { mode: "stand", expr: "laugh", wave: wave(t, 1.6), tilt: -4, blink: lidAt(t, 1) }));
      blob(out, P[0], P[1], P[2]);
      emo(out, cam, hcOf(P), "sparkle", t);
      near(out, cam, hcOf(P), 0.48, 0.5, "tailUp", 300, 300, 0.26, 0.26, (p) => tailBunch(p, t * 6));
      const lit = f >= F.pay - 2;
      for (let i = 0; i < 14; i++) {
        const x = -3.6 + (i % 7) * 1.2 + (Math.floor(i / 7) % 2) * 0.5, z = -66.2 + Math.floor(i / 7) * 1.3 + (hh(i, 3) - 0.5) * 0.4;
        stand(out, cam, villager(i + 3), [x, 0, z], { expr: lit ? (i % 2 ? "laugh" : "grin") : "neutral", wave: lit && i % 3 === 0 ? wave(t + i * 0.13, 2.4) : undefined, blink: lidAt(t, 60 + i) });
        if (lit && i % 4 === 1) emo(out, cam, hcOf([x, 0, z]), "sparkle", t + i * 0.2, 0.8);
      }
      break;
    }
    case 6: {
      // TAILS ONLY; the clerk recoils from the dead-rat crate
      officeBack("stern", { wave: 1 });
      pile(0.05);
      const sniff = f >= F.nobody - 2;
      stand(out, cam, clerk(), S.CLERK_DESK, { expr: sniff ? (f >= F.dead - 2 ? "pained" : "dazed") : "neutral", hand: sniff ? "head" : undefined, tilt: sniff ? 5 : 0, blink: lidAt(t, 2) });
      if (sniff) { emo(out, cam, add3(hcOf(S.CLERK_DESK), [-0.5, -0.7, 0.5]), "stink", t, 1.1); emo(out, cam, hcOf(S.CLERK_DESK), "sweat", t); }
      card(out, "bucketCounter", 400, 400, add3(S.DESKTOP(0.75, -1.72), [0, 0.2, 0]), 0.4, 0.4, (p) => bucket(p, 1));
      break;
    }
    case 7: {
      // the queue of hunters with buckets; the pile grows; he's thrilled
      const pk = S.pileK(f);
      pile(pk);
      officeBack(f >= F.thrilled - 14 ? "laugh" : "grin", { prop: f >= F.thrilled - 14 ? "coins" : null });
      if (f >= F.thrilled - 14) { emo(out, cam, hcOf(O), "sparkle", t); emo(out, cam, add3(hcOf(O), [0, 0, 0]), "stars", t); }
      for (let i = 0; i < 6; i++) {
        const P = S.of(i % 2 ? 0.35 : -0.1, -0.85 + i * 0.62);
        stand(out, cam, villager(i + 20), P, { expr: i === 0 ? "grin" : i % 2 ? "smile" : "neutral", blink: lidAt(t, 70 + i) });
        card(out, `bucketQ${i}`, 400, 400, add3(hand(P, 1, cam), [0, -0.15, 0]), 0.36, 0.36, (p) => bucket(p, 1));
      }
      for (let k = 0; k < 5; k++) {
        const u = ((t * 2.2 + k / 5) % 1);
        if (f >= S.A(7) + 10) card(out, `tailFall${k}`, 300, 300, add3(S.DESKTOP(-0.72, -1.95), [(k - 2) * 0.08, 0.95 - 0.6 * u, 0.05]), 0.22, 0.22, (p) => tailBunch(p, k));
      }
      stand(out, cam, clerk(), S.CLERK_DESK, { expr: "stern", blink: lidAt(t, 2) });
      break;
    }
    case 8: {
      // the clerk frowns at the window; two-shot; the street from upstairs is still crawling
      const sir = f >= F.sir - 2;
      stand(out, cam, clerk(), S.CLERK_WIN, { expr: sir ? "stern" : "nervous", wave: sir ? 1 : undefined, tilt: sir ? -3 : 2, blink: lidAt(t, 2) });
      if (!sir) emo(out, cam, hcOf(S.CLERK_WIN), "q", t, 0.9);
      officeBack("smile", { prop: "coins" });
      pile(1);
      ratCrowd(out, cam, t, 56, -4.6, 4.6, -12, 10, false, 11);
      [[-4.9, -4], [5.0, 2], [4.8, -9], [-5.0, 6]].forEach(([x, z], i) => { stand(out, cam, villager(i + 30), [x, 0.12, z], { expr: i % 2 ? "shock" : "nervous", blink: lidAt(t, 80 + i) }); emo(out, cam, hcOf([x, 0.12, z]), i % 2 ? "shock" : "sweat", t + i * 0.3, 0.85); });
      break;
    }
    case 9: {
      // "Nonsense! Look at all these tails!"
      officeBack(f >= F.look - 3 ? "laugh" : "laugh", { wave: wave(t, 2.6), tilt: 4 });
      emo(out, cam, hcOf(O), "tears", t);
      near(out, cam, hcOf(O), 0.5, 0.45, `tailUp9${q(t % 1, 8)}`, 300, 300, 0.28, 0.28, (p) => tailBunch(p, q(t % 1, 8) * 6));
      pile(1);
      stand(out, cam, clerk(), S.CLERK_WIN, { expr: "stern", blink: lidAt(t, 2) });
      if (f >= F.look - 3) emo(out, cam, hcOf(S.CLERK_WIN), "anger", t, 0.8);
      break;
    }
    case 10: {
      // golden morning: he whistles over his coffee; a rat runs across the desk; no tail; his face drains
      const drained = f >= F.no10 - 2;
      officeBack(drained ? "shock" : "whistle", { tilt: drained ? -6 : 0, blink: drained ? 0 : lidAt(t, 1) }, drained ? "pale" : "");
      if (drained) { emo(out, cam, hcOf(O), "shock", t); emo(out, cam, hcOf(O), "sweat", t); }
      pile(1);
      if (f >= F.rat10 - 4) {
        const stop = f >= F.desk + 4, x = stop ? 1.15 : -1.15 + 2.3 * clamp01((f - F.rat10 + 2) / 40);
        ratP(out, cam, [S.OF[0] + x, DH, S.OF[2] - 1.85], { tail: false, phase: stop ? 0 : (t * 3.6) % 1, sit: stop, look: stop && f >= F.desk + 10, expr: stop ? "worried" : "happy" }, sfac(cam, 1, 0), 0.38);
        if (stop && f >= F.desk + 10) emo(out, cam, [S.OF[0] + 1.05, DH + 0.36, S.OF[2] - 1.85], "q", t, 0.6);
      }
      break;
    }
    case 11: {
      // another one... then hundreds: he climbs his chair
      const flood = f >= F.hundreds - 3;
      if (!flood) {
        officeBack("shock", { blink: 0 }, "pale");
        emo(out, cam, hcOf(O), "sweat", t);
        ratP(out, cam, [S.OF[0] + 0.6 - 0.9 * clamp01((f - S.A(11)) / 30), DH, S.OF[2] - 1.75], { tail: false, phase: (t * 3.6) % 1 }, sfac(cam, -1, 0), 0.38);
        if (f >= F.another - 2) ratP(out, cam, [S.OF[0] - 1.1 + 1.0 * clamp01((f - F.another) / 26), DH, S.OF[2] - 2.0], { tail: false, phase: (t * 3.4 + 0.5) % 1, expr: "sly" }, sfac(cam, 1, 0), 0.38);
      } else {
        const P = S.of(-0.9, -3.0, 0.5);
        out.places.push(person(cam, official("pale"), P[0], P[1], P[2], { mode: "stand", expr: "shock", wave: wave(t, 3.2), blink: 0 }));
        emo(out, cam, hcOf(P), "shock", t); emo(out, cam, hcOf(P), "sweat", t);
        ratCrowd(out, cam, t, 44, S.OF[0] - 5.6, S.OF[0] + 5.6, S.OF[2] - 1.2, S.OF[2] + 3.6, false, 21, 0, 2.0);
        ratCrowd(out, cam, t, 6, S.OF[0] - 1.2, S.OF[0] + 1.2, S.OF[2] - 2.2, S.OF[2] - 1.5, false, 29, DH, 0.8);
        stand(out, cam, clerk(), S.CLERK_WIN, { expr: "dazed", blink: lidAt(t, 2) });
        emo(out, cam, hcOf(S.CLERK_WIN), "q", t, 0.9);
      }
      pile(1);
      break;
    }
    case 12: {
      // the alley: catch, SNIP!, let it go
      const H = S.HUNTER_A, snipped = f >= F.snipping, gone = f >= F.letting - 3;
      stand(out, cam, villager(7), H, { expr: snipped ? "laugh" : "grin", wave: gone ? wave(t, 2.0) : 0.55, blink: lidAt(t, 47) });
      emo(out, cam, hcOf(H), "sparkle", t);
      const R = new THREE.Vector3(cam.right.x, 0, cam.right.z).normalize();
      if (!gone) {
        const hp: V3 = [H[0] + R.x * 0.46, 1.02 + 0.03 * Math.sin(t * 9), H[2] + R.z * 0.46];
        ratP(out, cam, hp, { tail: !snipped, phase: q((t * 2) % 1, 8), sit: true, expr: snipped ? "shock" : "worried" }, 1, 0.42, { roll: 0.35 });
        if (snipped) near(out, cam, hcOf(H), -0.45, -0.25, "tailHeld", 300, 300, 0.24, 0.24, (p) => tailBunch(p, 2));
      }
      if (f >= F.snipping - 2 && f < F.snipping + 14) near(out, cam, [H[0] + R.x * 0.46, 1.25, H[2] + R.z * 0.46], -0.15, 0.12, `snip${q(clamp01((f - F.snipping + 2) / 8), 8)}`, 500, 400, 0.5, 0.4, (p) => fxSnip(p, q(clamp01((f - F.snipping + 2) / 8), 8)));
      if (gone) {
        const u = (f - F.letting + 3) / FPS;
        ratP(out, cam, [0.25, 0, H[2] + 0.5 + 2.4 * u], { tail: false, phase: (t * 3.8) % 1, expr: "happy" }, sfac(cam, 0.15, 1), 0.46);
      }
      break;
    }
    case 13: {
      const tq = q(t - S.A(13) / FPS, 30), kb = q(clamp01((f - F.babies + 4) / 22), 16), kt = q(clamp01((f - F.grows + 4) / (F.cent13 + 10 - F.grows)), 24);
      card(out, `babies${tq}|${kb}|${kt}`, 1080, 1500, S.DIAG2, 1.08, 1.5, (p) => babyDiagram(p, tq, kb, kt));
      break;
    }
    case 14: case 17: {
      // the rat farm: rats in the cages, the farmers; then the doors fly open and the rats pour down the road
      const open = id === 17 && f >= S.DOORS;
      const mood = id === 14 ? (f >= F.just - 3 ? "laugh" : "grin") : f >= S.DOORS ? "relief_open" : "dazed";
      stand(out, cam, villager(9), S.FARMER1, { expr: mood, hand: id === 17 && !open ? "shrug" : undefined, wave: id === 14 && f >= F.just - 3 ? wave(t, 1.8) : undefined, blink: lidAt(t, 49) });
      stand(out, cam, villager(12), S.FARMER2, { expr: id === 14 ? "smile" : "nervous", hand: id === 17 && !open ? "shrug" : undefined, blink: lidAt(t, 52) });
      if (id === 14) { emo(out, cam, hcOf(S.FARMER1), "sparkle", t); if (f >= F.just - 3) near(out, cam, hcOf(S.FARMER1), 0.46, 0.42, "farmTails", 300, 300, 0.28, 0.28, (p) => tailBunch(p, t * 5)); }
      else if (!open) emo(out, cam, hcOf(S.FARMER1), "sweat", t);
      S.CAGES.forEach((c, ci) => {
        for (let j = 0; j < 3; j++) {
          const bx = c[0] - 0.42 + j * 0.42, bz = c[2] + 0.1 - (j % 2) * 0.12;
          if (!open) { ratP(out, cam, [bx, c[1], bz], { tail: true, phase: q((t * 1.5 + j * 0.3 + ci * 0.17) % 1, 8), sit: (ci + j) % 2 === 0, expr: id === 17 ? "worried" : "happy" }, j % 2 ? 1 : -1, 0.36); continue; }
          const u = (f - S.DOORS - j * 2 - (ci % 3)) / FPS;
          if (u < 0) { ratP(out, cam, [bx, c[1], bz], { tail: true, phase: 0, sit: true, expr: "shock" }, 1, 0.36); continue; }
          const z = bz - 2.6 * u, y = Math.max(0, c[1] - 4 * u * u + 1.2 * u * (c[1] > 0.5 ? 1 : 0)), x = bx + (2.8 - bx) * clamp01(u * 0.5) * 0.4;
          ratP(out, cam, [x, y, z], { tail: true, phase: (t * 3.8 + j * 0.3) % 1, expr: "happy" }, sfac(cam, 0.2, -1), 0.4);
        }
      });
      if (id === 17) {
        // the road into town: the official and the clerk, and the wave of rats coming at them
        const Z = S.ROAD_STAND_Z, late = f >= F.let - 3;
        stand(out, cam, official(late ? "pale" : ""), [-0.55, 0, Z], { expr: late ? "shock" : "neutral", wave: late ? wave(t, 3.4) : undefined, tilt: late ? -6 : 0, blink: late ? 0 : lidAt(t, 1) });
        stand(out, cam, clerk(), [0.65, 0, Z - 0.3], { expr: late ? "smile_closed" : "neutral", blink: lidAt(t, 2) });
        if (late) { emo(out, cam, hcOf([-0.55, 0, Z]), "shock", t); emo(out, cam, hcOf([-0.55, 0, Z]), "sweat", t); }
        const u = Math.max(0, (f - F.let + 3) / FPS);
        for (let i = 0; i < 46; i++) {
          const x = -2.3 + 4.6 * hh(i, 41), z0 = Z + 1.8 + 11 * hh(i, 42), v = 2.6 + 1.4 * hh(i, 43);
          const z = z0 - v * u;
          if (z < Z - 0.6) continue;
          ratP(out, cam, [x, 0, z], { tail: true, phase: (t * 3.8 + hh(i, 44)) % 1, expr: i % 3 ? "happy" : "sly" }, sfac(cam, 0.1 * (hh(i, 45) - 0.5), -1), 0.42);
        }
      }
      break;
    }
    case 15: {
      // the firefighter paid per fire: one fire, the badge, then fires everywhere
      const many = f >= F.pretty - 2;
      stand(out, cam, W(4, FIREMAN, "ff"), S.FF, { expr: many ? "grin" : f >= F.fire - 6 ? "smile_closed" : "stern", blink: lidAt(t, 4) });
      near(out, cam, hcOf(S.FF), 0.0, -0.42, "badge", 400, 260, 0.2, 0.13, badge);
      if (!many) near(out, cam, hcOf(S.FF), -0.62, -0.42, `hose${q(t % 1, 10)}`, 500, 200, 0.6, 0.24, (p) => hose(p, q(t % 1, 10)));
      if (many) emo(out, cam, hcOf(S.FF), "sparkle", t);
      const out0 = clamp01((f - S.A(15) - 20) / 30);
      S.FIRES.forEach((fp, i) => {
        if (i > 0 && !many) return;
        const sz = i === 0 && !many ? 1 - 0.6 * out0 : 0.9 + 0.2 * hh(i, 5);
        const fq = q((t + i * 0.37) % 1, 10);
        const fs = many ? 1.7 * sz : sz;
        card(out, `flame${fq}`, 300, 400, [fp[0], 0.38 * fs, fp[2]], 0.6 * fs, 0.8 * fs, (p) => fxFlame(p, fq));
      });
      if (!many) emo(out, cam, [S.FIRE0[0], 0.3, S.FIRE0[2]], "steam", t, 1.2);
      if (many) [[-4.9, 26], [5.0, 30], [-5.0, 34], [4.9, 22]].forEach(([x, z], i) => { stand(out, cam, villager(i + 33), [x, 0.12, z], { expr: "shock", blink: 0 }); emo(out, cam, hcOf([x, 0.12, z]), "shock", t + i * 0.3, 0.8); });
      break;
    }
    case 18: {
      // cover: the tailless rat on the counter looks back for its tail; the official beams over his fistful of tails behind it
      ratP(out, cam, S.COVER_RAT, { tail: false, phase: 0, sit: true, look: true, expr: "worried" }, -1, 0.36);
      emo(out, cam, [S.COVER_RAT[0] + 0.05, S.COVER_RAT[1] + 0.3, S.COVER_RAT[2]], "q", t, 0.55);
      officeBack("laugh", { wave: 1, tilt: -4, blink: 0 });
      near(out, cam, hcOf(O), 0.3, 0.25, "coverTails", 300, 300, 0.3, 0.3, (p) => tailBunch(p, 1.3));
      emo(out, cam, hcOf(O), "sparkle", t);
      pile(1);
      break;
    }
    case 16: {
      // BOUNTY CANCELLED; the official goes red
      burst(out, f, S.STAMP, add3(S.POSTER, [0, 0, 0.1]), 0.9, "#ffffff", 6);
      const redF = f >= F.bounty - 8;
      officeBack(redF ? "stern" : "shock", { tilt: redF ? 4 : -4 }, redF ? "red" : "");
      if (redF) { emo(out, cam, hcOf(O), "steam", t); emo(out, cam, hcOf(O), "anger", t); }
      pile(1);
      stand(out, cam, clerk(), S.CLERK_WIN, { expr: "smile_closed", blink: lidAt(t, 2) });
      break;
    }
  }
  void smooth; void fxCent;
  return out;
};
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** overshoot ease (pop-up) */
const easeBack = (u: number) => { const c = 1.9, x = clamp01(u) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
export { FPS };
