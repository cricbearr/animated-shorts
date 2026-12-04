// The cast of "Why This Farmer Threw His Own Funeral" as lit flat cards: the hero (young, then grey), mourners, the
// clerk and the officers, the faceless uncle, the wife, rally crowds, assembly members, two guards, the "dead" crowd
// with their signs, the librarian and the kid. Each frame every card asks the pool for a drawing (key + draw), so
// identical drawings share one canvas. Effects (sweat, tears, shock lines, ?, sparkle, steam, anger, stars) and the
// paper inserts (register, envelope, letter, pension form, nameplate, placards) are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, fxBurst, fxShadow, fxContact, fxStars, Outfit, Expr, FrontOpts } from "./toon";
import {
  HERO, HERO_OLD, red, CLERK, OFF2, OFF3, OFFICER, UNCLE, WIFE, GUARD, LIBRARIAN, KID, folk,
  fxSweat, fxTears, fxShock, fxQuestion, fxSparkle, fxAnger, fxSteam,
  registerPage, RegMode, envelope, letter, pensionForm, nameplate, placard, ALIVE_SIGNS, book,
} from "./mtoon";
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
const hero = (old = false, angry = false) => W(1, angry ? red(old ? HERO_OLD : HERO) : old ? HERO_OLD : HERO, `hero${old ? "o" : ""}${angry ? "r" : ""}`);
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
type FxKind = "sweat" | "tears" | "shock" | "q" | "sparkle" | "anger" | "steam" | "stars";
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
const reg = (out: Stage, mode: RegMode, k: number) => {
  const kq = q(clamp01(k), 24);
  flat(out, `reg${mode}${kq}`, 1000, 700, S.REG, 0.7, 0.49, (p) => registerPage(p, mode, kq), 0.04);
};
/** a sign on a stick held up beside a head */
const held = (out: Stage, cam: CamInfo, hc: V3, key: string, w1: string, w2: string, col: string, side = 1, wob = 0) => {
  near(out, cam, hc, side * 0.42, 0.5 + wob, `held${key}`, 520, 760, 0.58, 0.85, (p) => {
    p.g.fillStyle = "#8a5a34"; p.poly([[245, 380], [275, 380], [275, 750], [245, 750]], "#8a5a34", 8);
    placard(p, w1, w2, col);
  });
};
const wave = (t: number, rate = 2.2) => q(0.5 + 0.5 * Math.sin(t * rate * Math.PI * 2), 8);
const walkPh = (t: number, rate = 1.6, o = 0) => q((t * rate + o) % 1, 12);

// ---------------- per shot ----------------
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  LNAME = s.light; SUN = cam.sun.clone().normalize();
  const desk = S.desk, B = S.BEHIND_Z, FR = S.FRONT_Z;
  switch (id) {
    case 1: {
      // his own funeral: mourners around the bier, the hero beside it yelling with one arm up
      const yell = f >= S.F.stood - 4;
      stand(out, cam, hero(), S.HERO_FUN, { expr: f < S.F.alive1 ? "shock" : "laugh", wave: yell ? wave(t) : undefined, tilt: yell ? -4 : 0, blink: lidAt(t, 1) });
      emo(out, cam, hcOf(S.HERO_FUN), "shock", t);
      const mourn: [number, number][] = [[-1.4, 15.2], [-0.4, 14.9], [0.8, 15.0], [-1.9, 16.6], [2.7, 15.4], [-2.2, 17.2]];
      mourn.forEach(([x, z], i) => {
        const turned = f >= S.F.yelling + i * 2;
        stand(out, cam, villager(i), [x, 0, z], { expr: turned ? (i % 2 ? "shock" : "nervous") : "pained", look: turned ? (x < S.HERO_FUN[0] ? 1 : -1) : 0, headTilt: turned ? 0 : 0.1, blink: lidAt(t, 40 + i) });
        if (turned && i < 3) emo(out, cam, hcOf([x, 0, z]), "q", t + i * 0.3, 0.9);
      });
      break;
    }
    case 19: {
      // the cover: same funeral, the hero closer to the lens, mid-yell with an arm up
      const H = S.COVER_HERO;
      stand(out, cam, hero(), H, { expr: "shock", wave: 0.2, tilt: -5, blink: 0 });
      emo(out, cam, hcOf(H), "shock", 0.35, 0.85);
      const mourn: [number, number][] = [[-1.5, 15.1], [-0.3, 14.85], [1.9, 15.0], [-2.1, 16.4], [2.8, 15.6]];
      mourn.forEach(([x, z], i) => {
        stand(out, cam, villager(i), [x, 0, z], { expr: i % 2 ? "shock" : "nervous", look: x < H[0] ? 1 : -1, blink: 0 });
        if (i === 0 || i === 2) emo(out, cam, hcOf([x, 0, z]), "q", 0.2 + i * 0.3, 0.9);
      });
      break;
    }
    case 2: {
      if (f < S.F.office1 - 2) {
        const z = S.walkZ(f);
        out.places.push(person(cam, hero(), -1.05, 0, z, { mode: "stroll", phase: walkPh(t), expr: "smile", blink: lidAt(t, 1) }));
        blob(out, -1.05, 0, z);
        if (f >= S.F.farmer - 2) emo(out, cam, hcOf([-1.05, 0, z]), "sparkle", t, 0.9);
        for (let i = 0; i < 5; i++) {
          const x = [2.3, -3.2, 1.2, 3.1, -2.4][i], dir = i % 2 ? 1 : -1, zz = 24 + i * 5 + dir * 1.0 * t;
          out.places.push(person(cam, villager(i + 6), x, 0, zz, { mode: "stroll", phase: walkPh(t, 1.1, i * 0.3) }));
          blob(out, x, 0, zz);
        }
      } else {
        stand(out, cam, W(2, CLERK, "clerk"), desk(0, B), { expr: "neutral", prop: "ledger", blink: lidAt(t, 2) });
        stand(out, cam, W(3, OFF2, "off2"), desk(1, B), { expr: "neutral", blink: lidAt(t, 3) });
        stand(out, cam, W(4, OFF3, "off3"), desk(2, B), { expr: "stern", blink: lidAt(t, 4) });
        stand(out, cam, hero(), desk(0, FR), { expr: f >= S.F.loan - 4 ? "grin" : "smile", look: 0, blink: lidAt(t, 1) });
        if (f >= S.F.loan - 4) emo(out, cam, hcOf(desk(0, FR)), "sparkle", t);
        for (let i = 0; i < 3; i++) stand(out, cam, villager(12 + i), [S.OF[0] - 7.5 + (i % 2) * 0.3, 0, S.OF[2] + 0.3 + i * 0.9], { expr: i === 1 ? "dazed" : "neutral", blink: lidAt(t, 52 + i) });
      }
      break;
    }
    case 3: {
      if (f >= S.F.register1 - 2 && f < S.F.sorry - 2) {
        const k = f < S.STAMP_DEAD ? 0 : (f - S.STAMP_DEAD + 1) / 4;
        reg(out, "dead", k);
        burst(out, f, S.STAMP_DEAD, [S.REG[0], S.REG[1] + 0.02, S.REG[2]], 0.45, "#ffffff", 6);
      } else reg(out, f >= S.STAMP_DEAD ? "dead" : "plain", 1);
      const sorry = f >= S.F.sorry - 2;
      stand(out, cam, W(2, CLERK, "clerk"), desk(0, B), { expr: sorry ? "smile_closed" : "neutral", prop: "ledger", headTilt: sorry ? 0.1 : 0, blink: lidAt(t, 2) });
      const dead = f >= S.F.dead1 - 4;
      stand(out, cam, hero(), desk(0, FR), { expr: dead ? "shock" : "smile", blink: dead ? 0 : lidAt(t, 1), tilt: dead ? -6 : 0 });
      if (dead) { emo(out, cam, hcOf(desk(0, FR)), "shock", t); emo(out, cam, hcOf(desk(0, FR)), "sweat", t); }
      break;
    }
    case 4: {
      // golden: the faceless uncle at the far desk, the envelope, the pen, the grabbed farm
      if (f < S.F.grab - 2) {
        stand(out, cam, W(5, UNCLE, "uncle"), desk(2, FR - 0.1), { expr: "grin", blink: lidAt(t, 5) });
        stand(out, cam, W(4, OFF3, "off3"), desk(2, B), { expr: f >= S.F.paid ? "grin" : "nervous", look: 1, blink: lidAt(t, 4) });
        const u = clamp01((f - S.F.paid + 6) / 18), x0 = S.OF[0] + S.DESK_X[2] + 0.15;
        flat(out, "envelope", 420, 280, [x0 - 0.05 + 0.1 * u, S.DESK.h + 0.012, S.OF[2] - 0.8 - 0.35 * u], 0.24, 0.16, envelope, 0.3 - 0.25 * u);
        if (f >= S.F.write - 2) reg(out, "write", (f - S.F.write) / 22);
        else reg(out, "plain", 1);
        if (f >= S.F.paid) emo(out, cam, hcOf(desk(2, B)), "sparkle", t);
      } else {
        stand(out, cam, W(5, UNCLE, "uncle"), S.UNCLE_FARM, { expr: "grin", wave: wave(t, 1.2), blink: lidAt(t, 5) });
        emo(out, cam, hcOf(S.UNCLE_FARM), "sparkle", t);
      }
      break;
    }
    case 5: {
      reg(out, "dead", 1);
      const sh = (i: number, f0: number) => f >= f0;
      stand(out, cam, W(2, CLERK, "clerk"), desk(0, B), { expr: sh(0, S.F.every) ? "smile_closed" : "neutral", hand: sh(0, S.F.every) ? "shrug" : undefined, tilt: sh(0, S.F.every) ? 4 : 0, blink: lidAt(t, 2) });
      stand(out, cam, W(3, OFF2, "off2"), desk(1, B), { expr: sh(1, S.F.shrugs - 4) ? "smile" : "neutral", hand: sh(1, S.F.shrugs - 4) ? "shrug" : undefined, tilt: sh(1, S.F.shrugs - 4) ? -4 : 0, blink: lidAt(t, 3) });
      const next = f >= S.F.next - 2;
      stand(out, cam, W(4, OFF3, "off3"), desk(2, B), { expr: next ? "stern" : "neutral", prop: next ? null : "ledger", hand: f >= S.F.paper1 - 2 && !next ? "shrug" : undefined, wave: next ? 1 : undefined, blink: lidAt(t, 4) });
      if (f >= S.F.next - 6) {
        stand(out, cam, hero(), desk(2, FR), { expr: "nervous", blink: lidAt(t, 1), tilt: -3 });
        emo(out, cam, hcOf(desk(2, FR)), "sweat", t);
        if (next) emo(out, cam, hcOf(desk(2, B)), "anger", t, 0.9);
      }
      break;
    }
    case 6: {
      // home: he sits at his table and writes MRITAK on his own nameplate
      const sly = f >= S.F.means - 4;
      out.places.push(person(cam, hero(), S.HERO_HOME[0], 0.36, S.HERO_HOME[2], { mode: "sit", expr: sly ? "grin" : "smile_closed", headTilt: sly ? 0.08 : 0, blink: lidAt(t, 1) }));
      const k = clamp01((f - S.F.mritak1 + 2) / 22);
      out.fx.push({ key: `plate${q(k, 24)}`, cw: 900, ch: 300, draw: (p) => nameplate(p, q(k, 24)), x: S.PLATE[0], y: S.PLATE[1], z: S.PLATE[2], w: 0.48, h: 0.16, face: true });
      if (sly) emo(out, cam, hcOf(S.HERO_HOME, 0, true), "sparkle", t);
      flat(out, "letterBlank", 700, 900, S.LETTER, 0.3, 0.38, (p) => letter(p, 0), -0.2);
      break;
    }
    case 7: {
      if (f < S.F.applies - 4) {
        const k = clamp01((f - S.F.late + 8) / 26);
        flat(out, `letter${q(k, 24)}`, 700, 900, S.LETTER, 0.3, 0.38, (p) => letter(p, q(k, 24)), -0.2);
      } else {
        flat(out, "form0", 800, 1000, [S.OF[0] + S.DESK_X[2] + 0.1, S.DESK.h + 0.012, S.OF[2] - 1.05], 0.34, 0.42, (p) => pensionForm(p, 0), 0.05);
        stand(out, cam, W(4, OFF3, "off3"), desk(2, B), { expr: f >= S.F.widow - 4 ? "shock" : "neutral", prop: "ledger", blink: lidAt(t, 4) });
        stand(out, cam, hero(), desk(2, FR, 0), { expr: "smile", blink: lidAt(t, 1) });
        stand(out, cam, W(6, WIFE, "wife"), [desk(2)[0] + 0.85, 0, S.OF[2] + FR + 0.2], { expr: "nervous", look: -1, blink: lidAt(t, 6) });
        if (f >= S.F.widow - 4) emo(out, cam, hcOf(desk(2, B)), "q", t);
      }
      break;
    }
    case 8: {
      const k = f < S.STAMP_REJ - 3 ? 0 : clamp01((f - S.STAMP_REJ + 3) / 4);
      flat(out, `form${q(k, 8)}`, 800, 1000, [S.OF[0] + S.DESK_X[2] + 0.1, S.DESK.h + 0.012, S.OF[2] - 1.05], 0.34, 0.42, (p) => pensionForm(p, q(k, 8)), 0.05);
      burst(out, f, S.STAMP_REJ, [S.OF[0] + S.DESK_X[2] + 0.1, S.DESK.h + 0.05, S.OF[2] - 1.05], 0.5, "#ffffff", 6);
      stand(out, cam, hero(false, f >= S.STAMP_REJ + 12), desk(2, FR), { expr: "stern", tilt: 3, blink: lidAt(t, 1) });
      stand(out, cam, W(6, WIFE, "wife"), [desk(2)[0] + 0.85, 0, S.OF[2] + FR + 0.2], { expr: "dazed", blink: lidAt(t, 6) });
      if (f >= S.STAMP_REJ + 12) { emo(out, cam, hcOf(desk(2, FR)), "steam", t); emo(out, cam, hcOf(desk(2, FR)), "anger", t); }
      break;
    }
    case 9: {
      if (f < S.F.prime - 4 || f >= S.F.because - 4) {
        const P: V3 = [S.STAGE_P[0], S.STAGE_H, S.STAGE_P[2]];
        out.places.push(person(cam, hero(), P[0], P[1], P[2], { mode: "stand", expr: f >= S.F.because - 4 ? "grin" : "laugh", wave: wave(t, 1.6), blink: lidAt(t, 1) }));
        blob(out, P[0], P[1], P[2]);
        if (f >= S.F.because - 4) emo(out, cam, hcOf(P), "sparkle", t);
        stand(out, cam, villager(3), [S.STAGE_P[0] + 1.9, 0, S.STAGE_P[2] + 2.6], { expr: "neutral", look: -1, blink: lidAt(t, 43) });
        stand(out, cam, villager(7), [S.STAGE_P[0] - 1.2, 0, S.STAGE_P[2] + 3.1], { expr: "dazed", blink: lidAt(t, 47) });
      } else {
        // the giant rally far down the cross road: a sea of people facing the big stage
        for (let i = 0; i < 64; i++) {
          const x = S.BIG_RALLY[0] - 8 - (i % 8) * 1.3 - (Math.floor(i / 8) % 2) * 0.6, z = S.BIG_RALLY[2] - 3.2 + Math.floor(i / 8) * 0.9 + (hh(i, 3) - 0.5) * 0.4;
          out.places.push(person(cam, villager(i % 18), x, 0, z, { mode: "stand", wave: i % 3 === 0 ? wave(t + i * 0.13, 1.4) : undefined }));
        }
      }
      break;
    }
    case 10: {
      const H: V3 = [S.COUNT[0] + 1.25, 0, S.COUNT[2] + 0.4];
      stand(out, cam, hero(), H, { expr: f >= S.F.still1 - 4 ? "pained" : "nervous", look: -1, headTilt: 0.1, blink: lidAt(t, 1) });
      stand(out, cam, W(3, OFF2, "off2"), [S.COUNT[0] - 1.3, 0, S.COUNT[2] - 0.9], { expr: "smile_closed", prop: "ledger", blink: lidAt(t, 3) });
      if (f >= S.F.still1 - 4) emo(out, cam, hcOf(H), "tears", t);
      break;
    }
    case 11: case 12: {
      // members on the benches (seated), the hero runs in with his sign; then two guards carry him out
      for (let r = 0; r < 4; r++) for (let j = 0; j < 4; j++) for (const side of [-1, 1]) {
        const i = r * 8 + j * 2 + (side > 0 ? 1 : 0), x = side * (2.2 + j * 1.6), z = S.AS[2] - 3.2 + r * 1.8, y = 0.45 + r * 0.25;
        const shock = id === 11 ? f >= S.F.storms + 4 + (i % 5) : true, laugh = id === 12;
        out.places.push(person(cam, villager(i % 20), x, y - 0.1, z, { mode: "sit", expr: laugh ? (i % 3 ? "laugh" : "grin") : shock ? (i % 2 ? "shock" : "stern") : "neutral", look: shock ? (x > 0 ? -1 : 1) : 0, blink: lidAt(t, 60 + i) }));
      }
      if (id === 11) {
        const u = clamp01((f - S.A(11)) / Math.max(1, S.F.sign - 6 - S.A(11)));
        const z = S.AS[2] + 7.6 - 6.4 * smooth(u), run = u < 1;
        const P: V3 = [S.AS[0], 0, z], angry = f >= S.F.make - 4;
        out.places.push(person(cam, hero(false, angry), P[0], 0, P[2], { mode: run ? "march" : "stand", phase: walkPh(t, 2.4), expr: angry ? "shock" : run ? "stern" : "stern", wave: run ? undefined : wave(t, 2.6), blink: lidAt(t, 1) }));
        blob(out, P[0], 0, P[2]);
        held(out, cam, hcOf(P), "alive", "MAKE ME", "ALIVE", "#fff3c4", 1, run ? 0 : 0.04 * Math.sin(t * 16));
        if (angry) { emo(out, cam, hcOf(P), "steam", t); emo(out, cam, hcOf(P), "anger", t); }
        if (f >= S.F.storms + 4 && f < S.F.sign - 6) emo(out, cam, hcOf([2.2, 0.35, S.AS[2] + 2.2], 0, true), "q", t);
      } else {
        const u = clamp01((f - S.A(12)) / Math.max(1, S.F.still2 - 10 - S.A(12)));
        const cz = S.AS[2] + 1.6 + 5.8 * smooth(u), C: V3 = [S.AS[0], 0, cz];
        const R = new THREE.Vector3(cam.right.x, 0, cam.right.z).normalize();
        for (const side of [-1, 1]) {
          const g: V3 = [C[0] + R.x * side * 0.75, 0, C[2] + R.z * side * 0.75];
          out.places.push(person(cam, W(7 + (side > 0 ? 1 : 0), GUARD, "guard"), g[0], 0, g[2], { mode: u < 1 ? "march" : "stand", phase: walkPh(t, 1.8, side > 0 ? 0.5 : 0), expr: "stern", blink: lidAt(t, 7 + side) }));
          blob(out, g[0], 0, g[2]);
        }
        // the hero, horizontal between them, legs still running
        const feet: V3 = [C[0] + R.x * 0.9, 1.0 + 0.04 * Math.sin(t * 9), C[2] + R.z * 0.9];
        out.places.push(person(cam, hero(), feet[0], feet[1], feet[2], { mode: "march", phase: walkPh(t, 3.2), expr: f >= S.F.still2 - 4 ? "dazed" : "shock", blink: 0 }, { roll: Math.PI / 2 }));
        const hc: V3 = [C[0] - R.x * 0.55, 1.12, C[2] - R.z * 0.55];
        emo(out, cam, hc, f >= S.F.still2 - 4 ? "stars" : "sweat", t);
      }
      break;
    }
    case 13: {
      // golden street: he finds the others, all holding signs; the Association banner goes up
      const crowd: [number, number][] = [[-1.6, 2.2], [0.4, 1.4], [2.1, 2.0], [-2.8, 0.6], [-0.8, 0.0], [1.3, -0.3], [3.0, 0.4], [-2.0, -1.4], [0.0, -1.6],
        [2.2, -1.5], [-3.2, -2.6], [-1.1, -2.9], [1.0, -3.0], [3.1, -2.8], [-2.4, -4.2], [0.2, -4.4], [2.5, -4.3]];
      crowd.forEach(([dx, dz], i) => {
        const P: V3 = [dx, 0, S.CROWD_Z + dz];
        stand(out, cam, villager(i + 2), P, { expr: f >= S.F.association - 6 ? (i % 2 ? "laugh" : "grin") : i % 3 ? "smile" : "neutral", blink: lidAt(t, 70 + i) });
        const sg = ALIVE_SIGNS[i % ALIVE_SIGNS.length];
        held(out, cam, hcOf(P), sg.join(""), sg[0], sg[1], sg[2], i % 2 ? -1 : 1, 0.03 * Math.sin(t * 5 + i));
      });
      const H: V3 = f < S.F.hundred - 4 ? [1.2, 0, S.CROWD_Z + 7.6 - 0.6 * (t - S.A(13) / FPS)] : [1.6, 0, S.CROWD_Z + 3.2];
      const walking = f < S.F.hundred - 4;
      out.places.push(person(cam, hero(), H[0], 0, H[2], { mode: walking ? "stroll" : "stand", phase: walkPh(t), expr: walking ? "shock" : "grin", wave: f >= S.F.association - 6 ? wave(t, 1.8) : undefined, blink: lidAt(t, 1) }));
      blob(out, H[0], 0, H[2]);
      if (walking) emo(out, cam, hcOf(H), "q", t);
      if (f >= S.F.association - 6) emo(out, cam, hcOf(H), "sparkle", t);
      break;
    }
    case 14: {
      // dawn: the old hero waits; the officer crosses DECEASED out and writes ALIVE
      const fixed = f >= S.FIX_AT + 14;
      reg(out, "fix", (f - S.FIX_AT) / 20);
      stand(out, cam, W(9, OFFICER, "officer"), desk(0, B), { expr: f >= S.F.officer - 4 ? "smile_closed" : "neutral", prop: ["stamp", f >= S.FIX_AT && f < S.FIX_AT + 10 ? 1 : 0], blink: lidAt(t, 9) });
      stand(out, cam, hero(true), desk(0, FR), { expr: fixed ? "relief_open" : "nervous", look: 0, blink: lidAt(t, 1) });
      if (!fixed) emo(out, cam, hcOf(desk(0, FR)), "sweat", t);
      else emo(out, cam, hcOf(desk(0, FR)), "sparkle", t);
      burst(out, f, S.FIX_AT + 12, [S.REG[0], S.REG[1] + 0.03, S.REG[2] + 0.1], 0.4, "#c6ffb0", 8);
      break;
    }
    case 15: reg(out, "doodle", (f - S.F.person) / Math.max(1, S.F.book1 - S.F.person)); break;
    case 16: case 17: {
      const found = id === 17 && f >= S.F.back - 2;
      stand(out, cam, W(10, LIBRARIAN, "lib"), [S.LDESK[0] + 0.25, 0, S.LDESK[2] - 0.75], { expr: found ? "smile" : "neutral", look: -1, blink: lidAt(t, 10) });
      const K: V3 = [S.LDESK[0] - 0.55, 0, S.LDESK[2] + 1.05];
      stand(out, cam, W(11, KID, "kid"), K, { expr: found ? "relief_open" : f >= S.F.holding - 6 ? "shock" : "nervous", look: 1, blink: lidAt(t, 11) });
      const kh: V3 = [K[0], 0.78, K[2]];
      near(out, cam, kh, 0.06, f >= S.F.holding - 6 ? 0.08 : 0, "book", 300, 380, 0.22, 0.28, book);
      const khc: V3 = [K[0], 1.06, K[2]];
      if (found) emo(out, cam, khc, "sparkle", t, 0.8);
      else if (f >= S.F.librarian - 4) emo(out, cam, khc, "q", t, 0.8);
      if (id === 16 && f >= S.F.believes - 4) emo(out, cam, hcOf([S.LDESK[0] + 0.25, 0, S.LDESK[2] - 0.75]), "q", t + 0.4, 0.8);
      burst(out, f, S.F.back, [S.SCREEN[0], S.SCREEN[1], S.SCREEN[2] + 0.1], 0.6, "#b0ffc8", 8);
      break;
    }
    case 18: {
      const grin = f >= S.F.name2 - 2;
      stand(out, cam, hero(true), S.HERO_GATE, { expr: grin ? "grin" : "smile_closed", headTilt: grin ? 0.08 : 0, blink: lidAt(t, 1) });
      if (grin || f >= S.F.never) emo(out, cam, hcOf(S.HERO_GATE), "sparkle", t);
      break;
    }
  }
  void smooth; void ({} as Expr);
  return out;
};
export { FPS };
