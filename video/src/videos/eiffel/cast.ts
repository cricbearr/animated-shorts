// The cast of "The Man Who Sold the Eiffel Tower" as lit flat cards: the con man, Poisson, the laughing dealer and four
// more dealers, Poisson's wife, the waiter and his customer, the newsboy, Parisians, and the mascot KC (one cameo), all
// camera-facing billboards. Each frame every card asks the pool for a drawing (key + draw), so identical drawings share
// one canvas. Effects (sparkle, sweat, shock, ?, tears, anger, steam, stink, light bulb, word bursts) and the props
// (handshake, deed, fish hook, fish, money bags, suitcase, envelopes, papers, the bribe board) are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, fxStars, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import {
  CONMAN, POISSON, LAUGHER, DEALER, WIFE, WAITER, CUSTOMER, NEWSBOY, red, folk,
  fxSweat, fxTears, fxShock, fxQuestion, fxSparkle, fxAnger, fxSteam, fxBulb, fxStink, fxWord,
  handshake, deed, moneyBag, idCard, envelope, bidBox, fingersRub, bribeBoard, tipsJar, coffee, staffBadge, fishFace, fishHook,
  suitcase, frontPage, paperPlain, legSign, fishPlate,
} from "./ftoon";
import { drawMascot, MascotOpts } from "../../shared/mascot";
import * as S from "./story";
import { FPS, V3, clamp01 } from "./story";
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
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}, clipY = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.4, z));
  const [w, h, k] = tier(d / (extra.scale ?? 1));
  const f2: FrontOpts = { ...fo, light: light2D(cam), seed: who.i };
  const draw = clipY ? (p: Pen) => { const g = p.g; g.save(); g.beginPath(); g.rect(0, 0, 600, clipY); g.clip(); bodyFront(p, who.o, f2); g.restore(); } : (p: Pen) => bodyFront(p, who.o, f2);
  return { key: `F|${who.okey}|${clipY}|${fkey(f2)}`, x, y, z, draw, size: [w, h, k], ...extra };
};
const W = (i: number, o: Outfit, okey: string): Who => ({ i, o, okey });
type Mood = "" | "red";
const con = () => W(1, CONMAN, "con");
const poisson = (v: Mood = "") => W(2, v === "red" ? red(POISSON) : POISSON, "poi" + v);
const laugher = () => W(3, LAUGHER, "lau");
const dealer = (i: number) => W(10 + i, DEALER[i % DEALER.length], "dl" + (i % DEALER.length));
const wife = () => W(4, WIFE, "wife");
const waiter = () => W(5, WAITER, "wai");
const customer = () => W(6, CUSTOMER, "cus");
const newsboy = () => W(7, NEWSBOY, "boy");
const folkW = (i: number) => W(40 + i, folk(i), "vf" + i);
/** a standing (or seated: fo.mode "sit") person with a contact shadow */
const stand = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts, extra: Partial<Place> = {}) => {
  out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "stand", ...fo }, extra));
  blob(out, p[0], p[1], p[2], extra.scale ?? 1);
};
const sit = (out: Stage, cam: CamInfo, who: Who, p: V3, fo: FrontOpts) => out.places.push(person(cam, who, p[0], p[1], p[2], { mode: "sit", ...fo }));
/** a person walking sideways (side view), dir +1 = toward screen-right */
const walker = (out: Stage, cam: CamInfo, who: Who, p: V3, t: number, dir: number, expr: Expr = "smile") => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.4, p[2]));
  const [w, h, k] = tier(d);
  const so: SideOpts = { phase: q((t * 1.9) % 1, 12), expr, mode: "march", stride: 0.8, light: light2D(cam), seed: who.i };
  out.places.push({ key: `S|${who.okey}|${fkey(so)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => bodySide(pp, who.o, so), size: [w, h, k], mirror: dir < 0 });
  blob(out, p[0], p[1], p[2]);
};
/** strolling townsfolk crossing a strip along x (z fixed per walker), wrapping */
const strollers = (out: Stage, cam: CamInfo, t: number, n: number, x0: number, x1: number, zs: number[], seed = 0, y = 0) => {
  for (let i = 0; i < n; i++) {
    const dir = hh(i, seed + 1) < 0.5 ? -1 : 1, sp = 1.0 + 0.4 * hh(i, seed + 2), w = x1 - x0;
    const x = x0 + ((((hh(i, seed + 3) * w + dir * sp * t) % w) + w) % w);
    walker(out, cam, folkW(i + seed), [x, y, zs[i % zs.length]], t + i * 0.37, dir * sfac(cam, 1, 0), i % 3 ? "smile" : "neutral");
  }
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
const hcOf = (p: V3, dy = 0, seated = false): V3 => [p[0], p[1] + (seated ? S.HSIT : S.HY) + dy, p[2]];
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, col = "#fff3b0", n = 8) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${col}${q(u, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
/** a flat paper insert lying on a surface */
const flat = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, flat: true, rot });
/** a camera-facing prop card standing at a point */
const card = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, face: true, rot, soft });
const wave = (t: number, rate = 2.2) => q(0.5 + 0.5 * Math.sin(t * rate * Math.PI * 2), 8);
/** screen-facing of a world direction */
const sfac = (cam: CamInfo, dx: number, dz: number) => (dx * cam.right.x + dz * cam.right.z >= 0 ? 1 : -1);
const word = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, f: number, f0: number, text: string, w = 0.8, n = 22, col?: string) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  const uq = q(Math.min(1, u * 3), 8);
  near(out, cam, at, dx, dy, `word${text}${uq}`, 500, 400, w, w * 0.8, (p) => fxWord(p, uq, text, col));
};
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** the mascot KC (skill/MASCOT.md): a 600 x 1000 card like the people */
const kc = (out: Stage, cam: CamInfo, p: V3, o: MascotOpts) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.4, p[2]));
  const [w, h, k] = tier(d);
  const oq: MascotOpts = { ...o, wind: o.wind === undefined ? undefined : q(o.wind, 12) };
  out.places.push({ key: `KC|${fkey(oq)}`, x: p[0], y: p[1], z: p[2], draw: (pp) => drawMascot(pp.g, oq), size: [w, h, k] });
  blob(out, p[0], p[1], p[2]);
};

// ---------------- recurring set-ups ----------------
/** the six dealers round the hotel table (seated) with the con man standing behind it */
const suite = (out: Stage, cam: CamInfo, t: number, o: { con?: FrontOpts | null; laugher?: FrontOpts; poi?: FrontOpts; dealers?: Expr; poiMood?: Mood } = {}) => {
  if (o.con !== null) stand(out, cam, con(), S.CON_HT, { expr: "smile", blink: lidAt(t, 1), ...(o.con ?? {}) });
  sit(out, cam, laugher(), S.LAUGHER, { expr: "neutral", blink: lidAt(t, 3), ...(o.laugher ?? {}) });
  sit(out, cam, poisson(o.poiMood), S.POI_HT, { expr: "smile", blink: lidAt(t, 2), ...(o.poi ?? {}) });
  S.DEALERS.forEach((p, i) => sit(out, cam, dealer(i), p, { expr: o.dealers ?? (i % 2 ? "neutral" : "smile"), blink: lidAt(t, 20 + i) }));
};
const papers = (out: Stage) => {
  for (let i = 0; i < 3; i++) flat(out, "tablePaper" + i, 300, 200, S.ht(-1.4 + i * 1.2, -0.6 + 0.2 * (i % 2), S.TABLE.h + 0.005), 0.3, 0.2, envelope, 0.3 * i);
};

// ---------------- per shot ----------------
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS;
  LNAME = S.lightAt(id, f); SUN = cam.sun.clone().normalize();
  const si = S.setupIdx(id, f);
  switch (id) {
    case 1: case 14: {
      // the handshake under the SOLD sign; then Poisson goes red; the con man strolls off with the money
      const shake = q((t * 2.6) % 1, 12);
      if (si === 0 || id === 14) {
        stand(out, cam, con(), S.CON_HS, { expr: "grin", tilt: -3, blink: lidAt(t, 1) });
        stand(out, cam, poisson(), S.POI_HS, { expr: "grin", tilt: 3, blink: lidAt(t, 2) });
        near(out, cam, [44.02, 1.0, -470.1], 0, 0, `shake${shake}`, 420, 300, 0.62, 0.44, (p) => handshake(p, shake));
        emo(out, cam, hcOf(S.CON_HS), "sparkle", t);
        word(out, cam, hcOf(S.POI_HS), 0.1, 0.62, f, S.F.sold - 2, "SOLD!", 0.7, 34);
      } else {
        const red1 = f >= S.F.embarrassed - 2;
        stand(out, cam, poisson(red1 ? "red" : ""), S.POI_HS, { expr: red1 ? "nervous" : "grin", look: si === 2 ? (Math.sin(t * 5) > 0 ? -0.8 : 0.8) : 0, blink: lidAt(t, 2) });
        if (!red1) { near(out, cam, hcOf(S.POI_HS), -0.32, -0.42, "deedHeld", 400, 520, 0.3, 0.39, deed); emo(out, cam, hcOf(S.POI_HS), "sparkle", t); }
        else { emo(out, cam, hcOf(S.POI_HS), "sweat", t); if (si === 2) emo(out, cam, hcOf(S.POI_HS), "q", t); }
        const u = Math.max(0, (f - (S.F.buyer - 3)) / FPS);
        walker(out, cam, con(), [S.CON_HS[0] - 1.6 - 1.4 * u, 0, S.CON_HS[2] - 1.5], t, sfac(cam, -1, 0), "laugh");
        if (si === 2) card(out, "bagWalk", 400, 420, [S.CON_HS[0] - 1.6 - 1.4 * u - 0.35, 0.95, S.CON_HS[2] - 1.4], 0.4, 0.42, moneyBag);
      }
      // tourists under the tower
      strollers(out, cam, t, 6, 30, 60, [-478, -482, -486], 3);
      break;
    }
    case 2: {
      if (si <= 1) {
        // the Champ de Mars: strollers, the PARIS 1925 sign
        strollers(out, cam, t, 10, -14, 8, [-246, -250, -255, -262], 5);
        strollers(out, cam, t, 8, -12, 12, [-150, -158, -166], 9);
      } else {
        suite(out, cam, t, { con: { expr: si === 2 ? (f >= S.F.official2 - 2 ? "grin" : "smile") : "grin", wave: si === 3 ? 1 : undefined, tilt: si === 3 ? -4 : 0 } });
        if (si === 2) {
          near(out, cam, hcOf(S.CON_HT), 0.34, -0.42, "idCard", 420, 270, 0.36, 0.23, idCard);
          if (f >= S.F.official2 - 2) emo(out, cam, hcOf(S.CON_HT), "sparkle", t);
        }
        papers(out);
      }
      break;
    }
    case 3: {
      const laughing = f >= S.LAUGH0;
      suite(out, cam, t, {
        con: { expr: si === 2 && f >= S.F.believe - 2 ? "grin" : "smile" },
        laugher: { expr: laughing ? "laugh" : "smile", tilt: laughing ? 6 * Math.sin(t * 9) : 0, wave: si >= 1 ? 1 : undefined },
        dealers: si >= 1 ? "grin" : "smile",
      });
      if (laughing) emo(out, cam, hcOf(S.LAUGHER, 0, true), "tears", t);
      if (si === 2 && f >= S.F.believe - 2) emo(out, cam, hcOf(S.CON_HT), "sparkle", t);
      if (si === 1) word(out, cam, hcOf(S.LAUGHER, 0, true), 0.2, 0.55, f, S.F.sell3, "HA HA!", 0.65, 30);
      papers(out);
      break;
    }
    case 4: {
      if (si <= 2) {
        const lp = S.limoAt(4, f), out1 = f >= S.A(4) + 24;
        const ROW: V3[] = [[-0.9, 0, 0.5], [-0.15, 0, 0.1], [0.6, 0, -0.3], [1.35, 0, -0.7], [2.1, 0, -1.1]].map((d) => add3(S.TOUR, d as V3));
        if (si === 0) {
          if (out1) [0, 1, 2].forEach((i) => stand(out, cam, i === 0 ? poisson() : dealer(i), add3(lp.p, [-0.6 + i * 1.0, 0, 1.5 + 0.2 * i]), { expr: "shock", blink: lidAt(t, 30 + i) }));
          if (out1) stand(out, cam, con(), add3(lp.p, [2.8, 0, 1.4]), { expr: "grin", wave: 1, blink: lidAt(t, 1) });
        } else {
          stand(out, cam, con(), add3(S.TOUR, [-1.7, 0, 1.0]), { expr: "grin", wave: wave(t, 1.2), blink: lidAt(t, 1) });
          ROW.forEach((p, i) => stand(out, cam, i === 2 ? poisson() : i === 0 ? laugher() : dealer(i), p, { expr: i === 2 ? "grin" : "shock", blink: lidAt(t, 30 + i) }));
          if (si === 1) { emo(out, cam, hcOf(ROW[2]), "sparkle", t); emo(out, cam, hcOf(ROW[0]), "shock", t, 0.8); }
          // KC cameo: a tourist sipping chai beside them, smug (setup 1 only, ~1.2 s)
          if (si === 1) kc(out, cam, S.KC_P, { pose: "sip", expr: "smug", wind: (t * 0.8) % 1 });
          if (si === 2) { stand(out, cam, poisson(), [S.TONS_SIGN[0] + 1.35, 0, S.TONS_SIGN[2] + 0.6], { expr: "grin", blink: lidAt(t, 2) }); emo(out, cam, hcOf([S.TONS_SIGN[0] + 1.35, 0, S.TONS_SIGN[2] + 0.6]), "sparkle", t); }
        }
        strollers(out, cam, t, 5, 8, 40, [-452, -449], 13);
      } else {
        // SEALED BIDS: envelopes drop into the box one after another
        suite(out, cam, t, { con: { expr: "grin" } });
        card(out, "bidBox", 500, 420, add3(S.BIDBOX, [0, 0.2, 0]), 0.48, 0.4, bidBox);
        for (const [k, f0] of [[0, S.DROP - 10], [1, S.DROP], [2, S.DROP + 9]] as const) {
          const u = (f - f0) / 9;
          if (u >= -0.5 && u < 1) card(out, "env" + k, 300, 200, add3(S.BIDBOX, [0.02 * k, 0.95 - 0.55 * clamp01(u), 0]), 0.2, 0.13, envelope, 0.2 * (k - 1));
        }
        burst(out, f, S.DROP + 2, add3(S.BIDBOX, [0, 0.45, 0]), 0.5, "#fff3b0", 7);
      }
      break;
    }
    case 5: {
      if (si === 0) {
        suite(out, cam, t, { poi: { expr: f >= S.F.badly - 2 ? "relief" : "grin", tilt: f >= S.F.badly - 2 ? -6 : 0 } });
        near(out, cam, hcOf(S.POI_HT, 0, true), 0.28, -0.36, "envHeld", 300, 200, 0.24, 0.16, envelope);
        emo(out, cam, hcOf(S.POI_HT, 0, true), "sparkle", t);
        papers(out);
      } else {
        // the parlour at sunset: the wife isn't buying it
        sit(out, cam, poisson(), S.POI_PH, { expr: "nervous", blink: lidAt(t, 2) });
        emo(out, cam, hcOf(S.POI_PH, 0, true), "sweat", t);
        stand(out, cam, wife(), S.WIFE_PH, { expr: si === 2 && f >= S.F.fishy - 2 ? "stern" : "stern", hand: si === 2 ? "head" : undefined, tilt: si === 2 ? -5 : 0, blink: lidAt(t, 4) });
        flat(out, "fishPlate", 400, 260, [S.PH[0] + 0.35, 0.785, S.PH[2] - 0.15], 0.4, 0.26, fishPlate, 0.2);
        near(out, cam, hcOf(S.POI_PH, 0, true), 0.3, -0.38, "deedParlour", 400, 520, 0.26, 0.34, deed);
        if (si === 1) emo(out, cam, hcOf(S.WIFE_PH), "anger", t);
        if (si === 2) { emo(out, cam, hcOf(S.WIFE_PH), "stink", t); if (f >= S.F.fishy - 2) emo(out, cam, hcOf(S.WIFE_PH), "q", t); }
      }
      break;
    }
    case 6: {
      const LEAN: V3 = S.ht(2.2, -1.3);
      suite(out, cam, t, { con: null, poi: { expr: si === 2 ? "shock" : "smile", blink: si === 2 ? 0 : lidAt(t, 2) } });
      stand(out, cam, con(), LEAN, { expr: si === 1 ? "smile" : "grin", tilt: f >= S.F.leans - 2 ? -11 : -3, blink: lidAt(t, 1) });
      if (si === 1) near(out, cam, hcOf(LEAN), 0.32, -0.36, `rub${q(t % 1, 15)}`, 300, 300, 0.28, 0.28, (p) => fingersRub(p, q(t % 1, 15)));
      if (si === 2) { emo(out, cam, hcOf(S.POI_HT, 0, true), "shock", t); emo(out, cam, hcOf(S.POI_HT, 0, true), "sweat", t); }
      papers(out);
      break;
    }
    case 7: {
      if (si <= 1) {
        const tq = q(t - S.A(7) / FPS, 30), tr = q((S.F.no7 - S.A(7)) / FPS, 30);
        card(out, `bribe${tq}`, 1080, 1500, S.DIAG, 1.08, 1.5, (p) => bribeBoard(p, tq, tr));
      } else {
        suite(out, cam, t, { poi: { expr: "relief_open" } });
        emo(out, cam, hcOf(S.POI_HT, 0, true), "bulb", t);
        papers(out);
      }
      break;
    }
    case 8: {
      // the cafe: the waiter holds out his hand; the customer is annoyed; STAFF badge
      const annoyed = f >= S.F.tip - 2;
      stand(out, cam, waiter(), S.WAITER_P, { expr: si === 2 ? "grin" : "smile", wave: si === 2 ? undefined : 0.35, blink: lidAt(t, 5) });
      sit(out, cam, customer(), S.CUSTOMER_P, { expr: annoyed ? "stern" : "smile", blink: lidAt(t, 6) });
      card(out, "tips", 300, 400, add3(S.CAFE_TABLE, [-0.18, 0.92, 0.12]), 0.18, 0.24, tipsJar);
      flat(out, "coffee", 400, 300, add3(S.CAFE_TABLE, [0.08, 0.765, 0]), 0.4, 0.3, coffee);
      if (si === 1) { emo(out, cam, hcOf(S.CUSTOMER_P, 0.12, true), "anger", t); emo(out, cam, hcOf(S.CUSTOMER_P, 0.12, true), "steam", t); }
      near(out, cam, hcOf(S.WAITER_P), -0.12, -0.42, "staff", 300, 160, 0.17, 0.09, staffBadge);
      if (si === 2) emo(out, cam, hcOf(S.WAITER_P), "sparkle", t);
      strollers(out, cam, t, 6, -3.5, 3.5, [S.CAFE_Z - 4, S.CAFE_Z + 3, S.CAFE_Z - 8], 21, 0);
      break;
    }
    case 9: {
      const bit = f >= S.BITE, paid = f >= S.PAY;
      suite(out, cam, t, { con: { expr: paid ? "laugh" : "grin" }, poi: { expr: si === 1 && bit ? "laugh" : "grin", tilt: si === 1 && bit ? 6 : 0 } });
      if (si === 0 && f >= S.F.fish - 3) {
        card(out, `fishFace${q(t % 1, 15)}`, 420, 300, add3(hcOf(S.POI_HT, 0.08, true), [-0.42, 0, 0.1]), 0.32, 0.23, (p) => fishFace(p, q(t % 1, 15)));
        burst(out, f, S.F.fish - 3, add3(hcOf(S.POI_HT, 0.08, true), [-0.42, 0, 0.12]), 0.45);
      }
      if (si === 1) {
        const drop = clamp01((f - S.HOOK0) / 10), up = bit ? clamp01((f - S.BITE) / 8) : 0;
        card(out, `hook${q(t % 1, 10)}`, 400, 900, add3(hcOf(S.POI_HT, 0, true), [0.05, 0.75 + 0.9 * (1 - drop) + 0.25 * up, 0.25]), 0.36, 0.81, (p) => fishHook(p, q(t % 1, 10)));
        burst(out, f, S.BITE, add3(hcOf(S.POI_HT, 0, true), [0.05, 0.1, 0.3]), 0.55);
      }
      if (si === 2) {
        for (let k = 0; k < 2; k++) {
          const u = clamp01((f - S.PAY - 4 * k) / 14), a = S.ht(2.1, -0.55 + 0.25 * k, S.TABLE.h), b = S.ht(0.6 + 0.3 * k, -0.95, S.TABLE.h);
          card(out, "bag" + k, 400, 420, [a[0] + (b[0] - a[0]) * u, a[1] + 0.2, a[2] + (b[2] - a[2]) * u], 0.38, 0.4, moneyBag);
        }
        if (paid) emo(out, cam, hcOf(S.CON_HT), "sparkle", t);
      }
      papers(out);
      break;
    }
    case 10: {
      // the platform at sunset: the train pulls out; he waves from the window with a suitcase of cash
      const w = S.winAt(f);
      out.places.push(person(cam, con(), w[0], w[1], w[2], { mode: "stand", expr: "laugh", wave: wave(t, 1.8), blink: lidAt(t, 1) }, {}, 600));
      emo(out, cam, hcOf(w), "sparkle", t);
      if (si === 2) card(out, `case${q(t % 1, 15)}`, 640, 420, [w[0] + 0.15, w[1] + 0.95, w[2] + 0.12], 0.64, 0.42, (p) => suitcase(p, q(t % 1, 15)));
      [[S.TR[0] - 3, 1.8], [S.TR[0] + 1, 2.6], [S.TR[0] + 6, 1.4]].forEach(([x, z], i) => stand(out, cam, folkW(30 + i), [x, 0.02, S.TR[2] + z], { expr: i === 1 ? "shock" : "smile", wave: i % 2 ? undefined : wave(t + i * 0.3, 1.6), blink: lidAt(t, 60 + i) }));
      break;
    }
    case 11: {
      // the police door; all of Paris laughing; Poisson red, crying
      const PB = add3(S.POI_POL, [0.9, 0, 0]);
      if (si === 0) {
        const fist = f >= S.KNOCK;
        stand(out, cam, poisson(), S.POI_POL, { expr: "nervous", wave: fist ? 1 : undefined, blink: lidAt(t, 2) });
        emo(out, cam, hcOf(S.POI_POL), "sweat", t);
        if (f >= S.F.police) emo(out, cam, hcOf(S.POI_POL), "q", t);
      } else {
        stand(out, cam, poisson("red"), PB, { expr: si === 2 ? "pained" : "nervous", blink: si === 2 ? 0 : lidAt(t, 2) });
        if (si === 2) { emo(out, cam, hcOf(PB), "tears", t); emo(out, cam, hcOf(PB), "sweat", t + 0.4); }
        const ring: V3[] = [[-1.6, 0, 27.6], [-0.2, 0, 27.2], [1.3, 0, 27.8], [2.6, 0, 29.2], [2.9, 0, 31.0], [2.3, 0, 32.8], [0.8, 0, 33.6], [-0.8, 0, 33.4], [-2.2, 0, 32.6], [-2.7, 0, 28.6], [1.4, 0, 30.4], [0.2, 0, 30.9]];
        ring.forEach((d, i) => { const p = add3([0, 0.0, 0], d); stand(out, cam, folkW(i), p, { expr: "laugh", wave: i % 3 === 0 ? 1 : i % 3 === 1 ? wave(t + i * 0.2, 2.4) : undefined, tilt: 5 * Math.sin(t * 8 + i), blink: lidAt(t, 70 + i) }); });
        if (si === 1) word(out, cam, [0.4, 2.2, 30.6], 0, 0.3, f, S.F.laughing - 4, "HA HA HA!", 1.2, 40);
      }
      break;
    }
    case 12: {
      // the newsboy: EXTRA! EXTRA! NOTHING HAPPENED TODAY
      const NB = S.NEWSBOY;
      stand(out, cam, newsboy(), NB, { expr: "laugh", wave: si === 0 ? wave(t, 2.6) : undefined, blink: lidAt(t, 7) });
      if (si === 0) {
        near(out, cam, hcOf(NB, -0.28), 0.33, 0.3, "boyPaper", 560, 420, 0.36, 0.27, frontPage);
        word(out, cam, hcOf(NB, -0.28), -0.25, 0.55, f, S.F.extra1 - 1, "EXTRA!", 0.6, 16);
        word(out, cam, hcOf(NB, -0.28), 0.3, 0.75, f, S.F.extra2 - 1, "EXTRA!", 0.7, 18);
        strollers(out, cam, t, 6, -3.5, 3.5, [3.5, 1.0, -2.5], 31);
      } else card(out, "frontPage", 560, 420, [NB[0], 1.28, NB[2] + 0.42], 0.56, 0.42, frontPage);
      break;
    }
    case 13: {
      if (si <= 1) {
        // the cafe: he reads every paper, tossing each one
        sit(out, cam, con(), S.CON_CAFE, { expr: si === 1 ? "grin" : "smile", blink: lidAt(t, 1) });
        const seed = Math.floor(f / 7) % 4;
        if (si === 0) near(out, cam, hcOf(S.CON_CAFE, 0, true), 0.05, -0.36, "read" + seed, 520, 400, 0.42, 0.32, (p) => paperPlain(p, seed));
        for (let i = 0; i < 6; i++) flat(out, "toss" + (i % 4), 520, 400, add3(S.CON_CAFE, [-0.9 + 0.35 * (i % 3), 0.01, -0.6 + 0.4 * Math.floor(i / 3)]), 0.4, 0.3, (p) => paperPlain(p, i % 4), i * 0.9);
        for (let k = 0; k < 4; k++) flat(out, "stack" + k, 520, 400, add3(S.CAFE_TABLE2, [0, 0.765 + 0.012 * k, 0]), 0.36, 0.28, (p) => paperPlain(p, k), 0.15 * k);
        if (si === 1) emo(out, cam, hcOf(S.CON_CAFE, 0, true), "sparkle", t);
        strollers(out, cam, t, 5, -3.5, 3.5, [S.CAFE_Z - 3, S.CAFE_Z + 5], 41, 0);
      } else if (si === 2) {
        // back down the Champ de Mars to the tower with a new sign under his arm
        const p = S.walkAt(f);
        walker(out, cam, con(), p, t, sfac(cam, 1, 0), "grin");
        card(out, "saleCarry", 1000, 520, [p[0] + 0.3 * cam.right.x, 1.12, p[2] + 0.3 * cam.right.z + 0.15], 0.7, 0.36, (pp) => legSign(pp, false));
        strollers(out, cam, t, 5, 20, 56, [-480, -486], 17);
      } else {
        // the last frame: hand out toward the lens, the FOR SALE sign swinging behind him -> loops into the handshake
        stand(out, cam, con(), S.CON_HS, { expr: "grin", wave: 0.25, tilt: -3, blink: lidAt(t, 1) });
        emo(out, cam, hcOf(S.CON_HS), "sparkle", t);
        strollers(out, cam, t, 6, 30, 60, [-478, -482, -486], 3);
      }
      break;
    }
  }
  return out;
};
