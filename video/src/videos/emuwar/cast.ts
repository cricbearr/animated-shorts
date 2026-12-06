// The cast of "The War Australia Lost to Birds" as lit flat cards: the confident officer, the gunner, a soldier, the
// farmer, and the emus (charging, pecking, scattering, cheering, in army hats, marching, the medalled narrator), all as
// camera-facing billboards. Each frame every card asks the pool for a drawing (key + draw), so identical drawings
// share one canvas. Effects (sweat, tears, shock lines, ?, sparkle, steam, anger, dizzy stars, comic word bursts,
// muzzle flash) and the props (the Lewis gun, the sandwich mountain, crumbs, the analogy board) are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, fxBurst, fxShadow, fxContact, fxStars, Outfit, Expr, FrontOpts } from "./toon";
import {
  OFFICER, GUNNER, SOLDIER, FARMER, red,
  fxSweat, fxTears, fxShock, fxQuestion, fxSparkle, fxAnger, fxSteam, fxWord, fxMuzzle,
  emu, EmuOpts, EmuExpr, lewisGun, sandwichPile, crumbs, panBoard,
} from "./etoon";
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
const officer = (v: "" | "red" = "") => W(1, v === "red" ? red(OFFICER) : OFFICER, "off" + v);
const gunner = () => W(2, GUNNER, "gun");
const soldier = () => W(3, SOLDIER, "sol");
const farmer = () => W(4, FARMER, "farm");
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
const wave = (t: number, rate = 2.2) => q(0.5 + 0.5 * Math.sin(t * rate * Math.PI * 2), 8);
const walkPh = (t: number, rate = 1.6, o = 0) => q((t * rate + o) % 1, 12);

// ---------------- emus ----------------
/** one emu card; face < 0 = facing screen-left */
const emuP = (out: Stage, cam: CamInfo, p: V3, o: EmuOpts, face: number, sc = S.ES, extra: Partial<Place> = {}) => {
  const d = cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.0 * sc, p[2]));
  const [w, h, k] = tier(d / sc);
  const oq: EmuOpts = { ...o, phase: q(o.phase, 12), peck: o.peck === undefined ? undefined : q(o.peck, 10), flap: o.flap === undefined ? undefined : q(o.flap, 8) };
  out.places.push({ key: `E|${fkey(oq)}`, draw: (pp) => emu(pp, oq), x: p[0], y: p[1], z: p[2], scale: sc, mirror: face < 0, size: [w, h, k], ...extra });
  blob(out, p[0], p[1], p[2], sc * 1.15);
};
/** screen-facing of a world direction */
const sfac = (cam: CamInfo, dx: number, dz: number) => (dx * cam.right.x + dz * cam.right.z >= 0 ? 1 : -1);
const EX: EmuExpr[] = ["happy", "smug", "sly", "happy", "proud"];
/** a crowd of emus moving along (dx, dz) at speed sp, wrapping inside a box; gait run/march/stand; peck = grazing */
const emuCrowd = (out: Stage, cam: CamInfo, t: number, n: number, x0: number, x1: number, z0: number, z1: number,
  o: { seed?: number; dx?: number; dz?: number; sp?: number; gait?: "run" | "stand" | "march"; graze?: boolean; random?: boolean; expr?: EmuExpr; hat?: boolean; flap?: boolean } = {}) => {
  const seed = o.seed ?? 0, wx = x1 - x0, wz = z1 - z0;
  for (let i = 0; i < n; i++) {
    let dx = o.dx ?? 0, dz = o.dz ?? 1;
    if (o.random) { const a = hh(i, seed + 1) * Math.PI * 2; dx = Math.cos(a); dz = Math.sin(a); }
    const v = (o.sp ?? 0) * (0.8 + 0.4 * hh(i, seed + 2));
    const x = x0 + ((((hh(i, seed + 3) * wx + dx * v * t) % wx) + wx) % wx), z = z0 + ((((hh(i, seed + 4) * wz + dz * v * t) % wz) + wz) % wz);
    const gait = o.gait ?? (v > 0 ? "run" : "stand");
    const peck = o.graze ? clamp01(0.5 + 0.7 * Math.sin(t * (2 + hh(i, seed + 6)) + i)) : 0;
    const face = v > 0 ? sfac(cam, dx, dz) : hh(i, seed + 7) < 0.5 ? -1 : 1;
    emuP(out, cam, [x, 0, z], { phase: (t * (gait === "run" ? 2.6 : 1.4) + hh(i, seed + 5)) % 1, gait, peck, expr: o.expr ?? EX[i % EX.length], hat: o.hat, flap: o.flap ? wave(t + i * 0.17, 2.4) : undefined, blink: lidAt(t, 200 + i) }, face);
  }
};
/** a camera-facing prop card standing at a point */
const card = (out: Stage, key: string, cw: number, ch: number, at: V3, w: number, h: number, draw: (p: Pen) => void, rot = 0, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, face: true, rot, soft });
/** the Lewis gun card (1.1 m long); jam = smoke phase (0 = none) */
const gun = (out: Stage, at: V3, rot = 0, jam = 0, sc = 1) => {
  const jq = q(jam, 10);
  card(out, `lewis${jq}`, 700, 260, at, 1.1 * sc, 0.41 * sc, (p) => lewisGun(p, jq), rot);
};
const word = (out: Stage, cam: CamInfo, at: V3, dx: number, dy: number, f: number, f0: number, text: string, w = 0.8, n = 22, col?: string) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  const uq = q(Math.min(1, u * 3), 8);
  near(out, cam, at, dx, dy, `word${text}${uq}`, 500, 400, w, w * 0.8, (p) => fxWord(p, uq, text, col));
};
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ehc = (p: V3, sc = S.ES): V3 => [p[0] + 0.5 * sc, p[1] + S.EHY * (sc / S.ES), p[2]];

// ---------------- per shot ----------------
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  LNAME = s.light; SUN = cam.sun.clone().normalize();
  const tp = S.truckAt(id, f);
  switch (id) {
    case 1: {
      // a wall of emus charging through the wheat
      emuCrowd(out, cam, t, 30, S.CHARGE[0] - 8, S.CHARGE[0] + 8, S.CHARGE[2] - 10, S.CHARGE[2] + 2, { seed: 1, dx: 0.15, dz: 1, sp: 3.2, expr: "smug" });
      // the gunner behind the gun, sweating
      stand(out, cam, gunner(), S.HIDE, { mode: "sit", expr: "shock", blink: 0 });
      emo(out, cam, hcOf(S.HIDE, 0, true), "sweat", t); emo(out, cam, hcOf(S.HIDE, 0, true), "shock", t, 0.8);
      gun(out, add3(S.HIDE, [0.35, 0.5, -0.35]), 0.06);
      // the emu with a foot on the jammed gun
      emuP(out, cam, S.GUN_LEFT, { phase: 0, expr: "smug", blink: lidAt(t, 5) }, 1);
      gun(out, add3(S.GUN_LEFT, [0.45, 0.21, 0.25]), -0.04, 0.4);
      emo(out, cam, ehc(S.GUN_LEFT), "sparkle", t, 0.9);
      break;
    }
    case 2: {
      // emus strolling down the road past the WESTERN AUSTRALIA sign
      for (let i = 0; i < 4; i++) emuP(out, cam, [-11 + ((t * 1.4 + i * 2.3) % 10), 0, S.ROAD_Z + 1.4 - i * 0.8], { phase: (t * 1.5 + i * 0.3) % 1, gait: "run", expr: EX[i] }, sfac(cam, 1, 0));
      // emus leaping the far fence toward the lens
      for (let i = 0; i < 16; i++) {
        const z = -76 + ((hh(i, 21) * 16 + 4.6 * t) % 16), x = -4.5 + 9 * hh(i, 22), jump = 1.0 * Math.max(0, 1 - ((z - S.FAR_FENCE_Z) / 1.3) ** 2);
        emuP(out, cam, [x, jump, z], { phase: (t * 2.6 + hh(i, 23)) % 1, gait: "run", expr: i % 3 ? "happy" : "smug" }, hh(i, 24) < 0.5 ? -1 : 1);
      }
      // pecking next to the WHEAT – DO NOT EAT sign
      emuP(out, cam, [3.6, 0, S.FENCE_Z - 1.2], { phase: 0, peck: clamp01(0.55 + 0.6 * Math.sin(t * 7)), expr: "sly" }, 1);
      emuP(out, cam, [4.8, 0, S.FENCE_Z - 2.6], { phase: 0, peck: clamp01(0.4 + 0.7 * Math.sin(t * 6 + 1)), expr: "happy" }, -1);
      // the farmer at the gate
      const fr = f >= F.farmers2 - 4;
      stand(out, cam, farmer(), S.FARMER_GATE, { expr: fr ? (f >= F.vanish - 4 ? "shock" : "nervous") : "neutral", hand: f >= F.vanish - 4 ? "head" : undefined, blink: lidAt(t, 4) });
      if (fr) emo(out, cam, hcOf(S.FARMER_GATE), "sweat", t);
      if (f >= F.vanish - 4) emo(out, cam, hcOf(S.FARMER_GATE), "shock", t);
      // the whole field grazing
      emuCrowd(out, cam, t, 46, -24, 24, -52, -14, { seed: 3, graze: true });
      break;
    }
    case 3: case 7: {
      const bolted = id === 7 && f >= S.CLANK;
      if (id === 3 && f < F.soldiers3 - 3) {
        stand(out, cam, soldier(), S.onTruck(tp, -1.4, 0.95, -0.45), { expr: "grin", blink: lidAt(t, 3) });
        stand(out, cam, gunner(), S.onTruck(tp, -0.6, 0.95, 0.4), { expr: "smile", blink: lidAt(t, 2) });
      } else if (id === 3) {
        stand(out, cam, officer(), S.OFFICER_P, { expr: "grin", wave: 1, blink: lidAt(t, 1) });
        stand(out, cam, gunner(), S.GUNNER_P, { expr: "stern", wave: 1, blink: lidAt(t, 2) });
        stand(out, cam, soldier(), S.SOLDIER_P, { expr: "stern", wave: 1, blink: lidAt(t, 3) });
        gun(out, S.onTruck(tp, -1.3, 1.12, 0.1), 0);
        gun(out, S.onTruck(tp, -1.3, 1.45, -0.1), 0.05);
        if (f >= F.machine3 - 2) emo(out, cam, S.onTruck(tp, -1.3, 1.6, 0), "sparkle", t, 1.2);
      } else {
        // shot 7: bolting the gun onto the truck, then off after the emus
        stand(out, cam, gunner(), S.onTruck(tp, -1.6, 0.95, 0.35), { expr: bolted ? "grin" : "stern", wave: bolted ? 1 : undefined, blink: lidAt(t, 2) });
        gun(out, S.onTruck(tp, -0.9, 1.55, -0.1), bolted ? 0.12 : 0.03);
        word(out, cam, S.onTruck(tp, -0.9, 1.6, 0), 0.3, 0.45, f, S.CLANK, "CLANK!", 0.7);
        if (f < F.give - 4) stand(out, cam, officer(), [S.TRUCK_STOP[0] - 3.0, 0, S.TRUCK_STOP[2] + 1.5], { expr: "grin", wave: wave(t, 1.5), blink: lidAt(t, 1) });
        emuCrowd(out, cam, t, 8, 4, 22, -6.5, -1.5, { seed: 7, dx: 1, dz: 0, sp: 4.5 });
      }
      break;
    }
    case 4: {
      const P = S.OFFICER_P;
      stand(out, cam, officer(), P, { expr: f >= F.afternoon - 2 ? "laugh" : "grin", wave: f >= F.take - 4 ? wave(t, 1.6) : 1, tilt: -4, blink: lidAt(t, 1) });
      emo(out, cam, hcOf(P), "sparkle", t);
      stand(out, cam, farmer(), [-3.2, 0, -1.7], { expr: "nervous", blink: lidAt(t, 4) });
      emo(out, cam, hcOf([-3.2, 0, -1.7]), "sweat", t);
      break;
    }
    case 5: {
      const H = S.HIDE, firing = f >= S.FIRE0 && f < S.JAM, jammed = f >= S.JAM;
      stand(out, cam, gunner(), H, { mode: "sit", expr: jammed ? "shock" : firing ? "grin" : "stern", blink: jammed ? 0 : lidAt(t, 2) });
      stand(out, cam, soldier(), add3(H, [-1.05, 0, 0.35]), { mode: "sit", expr: jammed ? "nervous" : "neutral", blink: lidAt(t, 3) });
      stand(out, cam, officer(), add3(H, [1.15, 0, 0.45]), { mode: "sit", expr: jammed ? "shock" : "smile", blink: lidAt(t, 1) });
      const shake = firing ? 0.02 * Math.sin(t * 90) : 0;
      gun(out, add3(H, [0.4, 0.55 + shake, -0.35]), firing ? 0.3 : 0.08, jammed ? ((t * 0.9) % 1) || 0.01 : 0);
      if (firing && Math.floor(f / 2) % 2 === 0) card(out, `muz${f % 3}`, 300, 200, add3(H, [0.95, 0.75, -0.35]), 0.45, 0.3, (p) => fxMuzzle(p, (f % 3) / 3), 0.3);
      word(out, cam, hcOf(H, 0, true), -0.1, 0.6, f, S.FIRE0, "RAT-TAT-TAT!", 0.9, 26);
      word(out, cam, add3(H, [0.4, 0.8, -0.35]), 0.15, 0.25, f, S.JAM, "CLICK!", 0.65, 30, "#2a2a2a");
      if (jammed) { emo(out, cam, hcOf(H, 0, true), "sweat", t); emo(out, cam, hcOf(H, 0, true), "shock", t, 0.8); }
      // the waterhole crowd
      const [wx, , wz] = S.WATER;
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2 + hh(i, 31) * 0.3, rr = 1.05 + 0.5 * hh(i, 32);
        const p: V3 = [wx + (S.WATER_R.x * rr) * Math.cos(a), 0, wz + (S.WATER_R.z * rr) * Math.sin(a)];
        if (p[2] > wz + 2.5) continue; // keep the near shore clear: nobody stands between the lens and the soldiers
        emuP(out, cam, p, { phase: 0, peck: rr < 1.2 ? clamp01(0.6 + 0.4 * Math.sin(t * 3 + i)) : 0, expr: EX[i % 5], blink: lidAt(t, 300 + i) }, Math.cos(a) > 0 ? -1 : 1);
      }
      break;
    }
    case 6: {
      // the flock splits into little groups that scatter in every direction
      const u = Math.max(0, (f - F.split) / FPS), C: V3 = [-40, 0, 14];
      for (let i = 0; i < 48; i++) {
        const g = i % 6, ga = (g / 6) * Math.PI * 2 + 0.3, r0 = 0.6 + 2.6 * hh(i, 41), a0 = hh(i, 42) * Math.PI * 2;
        const x = C[0] + r0 * Math.cos(a0) + Math.cos(ga) * 4.2 * u, z = C[2] + r0 * Math.sin(a0) + Math.sin(ga) * 4.2 * u;
        emuP(out, cam, [x, 0, z], { phase: (t * 2.6 + hh(i, 43)) % 1, gait: u > 0 ? "run" : "stand", expr: u > 0 ? "happy" : "smug" }, sfac(cam, Math.cos(ga), Math.sin(ga)));
      }
      // a dizzy soldier spinning while groups zip past
      const SP: V3 = [-38, 0, 36];
      stand(out, cam, soldier(), SP, { expr: "dazed", blink: 0 }, { mirror: Math.floor(t * 4) % 2 === 0 });
      emo(out, cam, hcOf(SP), "stars", t);
      for (let k = 0; k < 9; k++) {
        const g = Math.floor(k / 3), dir = g % 2 ? -1 : 1, x = SP[0] + dir * (-6 + ((t * 7 + g * 3.1) % 12)) + (k % 3) * 0.7, z = SP[2] - 2.5 + g * 2.4 + (k % 3) * 0.3;
        emuP(out, cam, [x, 0, z], { phase: (t * 3 + k * 0.3) % 1, gait: "run", expr: "happy" }, sfac(cam, dir, 0));
      }
      // the analogy board
      const tq = q(Math.max(0, t - (F.like - 4) / FPS), 30);
      card(out, `pan${tq}`, 1080, 1500, S.DIAG, 1.08, 1.5, (p) => panBoard(p, tq));
      break;
    }
    case 8: {
      // the gunner flopping in the bouncing truck, the gun pointing at the sky; emus streak ahead
      const G = S.onTruck(tp, -1.2, 0.95, 0.2), dz = f >= F.gunner - 3;
      stand(out, cam, gunner(), G, { expr: dz ? "dazed" : "nervous", wave: wave(t, 3.5), tilt: 8 * Math.sin(t * 7), blink: 0 });
      if (dz) emo(out, cam, hcOf(G), "stars", t); else emo(out, cam, hcOf(G), "sweat", t);
      gun(out, S.onTruck(tp, -0.5, 1.6, -0.15), 0.5 + 0.35 * Math.sin(t * 8.5));
      for (let i = 0; i < 10; i++) {
        const x = tp.p[0] + 4 + ((hh(i, 51) * 22 + 2.2 * t) % 22), z = S.CHASE_Z + (i % 2 ? -1 : 1) * (2.5 + 3 * hh(i, 52));
        emuP(out, cam, [x, 0, z], { phase: (t * 3 + hh(i, 53)) % 1, gait: "run", expr: i % 3 ? "happy" : "smug" }, sfac(cam, 1, 0));
      }
      emuP(out, cam, S.jogEmu(f), { phase: (t * 2.4) % 1, gait: "run", expr: f >= F.anyway - 4 ? "smug" : "sly", blink: lidAt(t, 9) }, sfac(cam, 1, 0));
      if (f >= F.anyway - 4) emo(out, cam, ehc(S.jogEmu(f)), "sparkle", t);
      break;
    }
    case 9: {
      // the officer goes red; the truck pulls out; "FALL BACK!"
      if (f < F.pulls - 3) {
        stand(out, cam, officer("red"), S.OFFICER_P, { expr: "stern", wave: f >= F.week ? 1 : undefined, blink: lidAt(t, 1) });
        emo(out, cam, hcOf(S.OFFICER_P), "steam", t); emo(out, cam, hcOf(S.OFFICER_P), "anger", t);
      } else {
        const O = S.onTruck(tp, -1.3, 0.95, 0), shout = f >= F.fall1 - 3;
        stand(out, cam, officer("red"), O, { expr: shout ? "shock" : "stern", wave: shout ? wave(t, 3) : undefined, blink: 0 });
        stand(out, cam, gunner(), S.onTruck(tp, -2.0, 0.95, 0.45), { expr: "nervous", blink: lidAt(t, 2) });
        emo(out, cam, hcOf(O), "steam", t);
        word(out, cam, hcOf(O), 0.35, 0.55, f, F.fall1 - 2, "FALL BACK!", 0.85, 52);
        // emus watching from the roadside, smug
        for (let i = 0; i < 4; i++) emuP(out, cam, [S.TRUCK_STOP[0] + 3.5 + i * 1.3, 0, -1.2 + (i % 2) * 1.1], { phase: 0, expr: i % 2 ? "smug" : "happy", flap: wave(t + i * 0.2, 2), blink: lidAt(t, 20 + i) }, -1);
      }
      break;
    }
    case 10: {
      // the scoreboard flips; the emus cheer under it
      const won = f >= S.FLIP;
      for (let i = 0; i < 7; i++) {
        const p: V3 = [S.SCORE[0] - 2.4 + i * 0.8, 0, S.SCORE[2] + 1.0 + (i % 2) * 0.9];
        emuP(out, cam, p, { phase: (t * 2 + i * 0.2) % 1, gait: won ? "march" : "stand", expr: won ? "happy" : "sly", flap: won ? wave(t + i * 0.15, 3) : 0, blink: lidAt(t, 40 + i) }, i % 2 ? -1 : 1);
      }
      if (won) emo(out, cam, add3(S.SCORE, [1.1, 0.2, 0.3]), "sparkle", t, 2);
      break;
    }
    case 11: {
      // the emus keep the jammed gun
      gun(out, add3(S.GUN_LEFT, [0.45, 0.21, 0.25]), -0.04);
      const pat = f >= F.keep - 3;
      emuP(out, cam, S.GUN_LEFT, { phase: 0, peck: pat ? clamp01(0.35 + 0.25 * Math.sin(t * 9)) : 0, expr: pat ? "proud" : "smug", blink: lidAt(t, 5) }, 1);
      if (f >= F.jammed - 2) emo(out, cam, ehc(S.GUN_LEFT), "sparkle", t);
      [[-1.6, -1.2], [1.8, -1.6], [-0.6, -2.6], [2.4, 0.4]].forEach(([dx, dz], i) =>
        emuP(out, cam, add3(S.GUN_LEFT, [dx, 0, dz]), { phase: 0, peck: i === 3 ? 0.3 : 0, expr: EX[i], blink: lidAt(t, 60 + i) }, dx > 0 ? -1 : 1));
      break;
    }
    case 12: case 13: {
      // the swap on the porch: the gun slides across, the sandwich mountain
      const FP = S.FARMER_PORCH, k = clamp01((f - S.SWAP) / 14);
      if (id === 12) {
        stand(out, cam, farmer(), FP, { expr: k > 0.5 ? "grin" : "smile", wave: f >= F.sandwiches - 4 ? 1 : undefined, blink: lidAt(t, 4) });
        emuP(out, cam, S.EMU_PORCH, { phase: 0, expr: f >= F.sandwiches - 4 ? "happy" : "sly", blink: lidAt(t, 6) }, -1);
        const g0: V3 = add3(S.EMU_PORCH, [-0.5, 0.45, 0]), g1: V3 = add3(FP, [0.55, 0.85, 0.2]);
        gun(out, [g0[0] + (g1[0] - g0[0]) * k, g0[1] + (g1[1] - g0[1]) * k, g0[2] + (g1[2] - g0[2]) * k], 0, 0, 0.8);
        if (f >= F.sandwiches - 6) card(out, "pile", 900, 700, add3(S.PILE, [0, 1.3, 0]), 3.4, 2.65, sandwichPile);
        burst(out, f, F.sandwiches - 4, add3(S.PILE, [0, 1.5, 0.3]), 3.4, "#fff3b0", 8);
        if (f >= F.sandwiches) { emuP(out, cam, add3(S.PILE, [1.9, 0, 1.0]), { phase: 0, expr: "shock", blink: 0 }, -1); emo(out, cam, ehc(add3(S.PILE, [1.9, 0, 1.0])), "sparkle", t); }
      } else {
        const deal = f >= F.deal - 2;
        stand(out, cam, farmer(), FP, { expr: deal ? "laugh" : "grin", tilt: deal ? 5 : -3, blink: lidAt(t, 4) });
        near(out, cam, hcOf(FP), 0.05, -0.62, "hugGun", 700, 260, 0.95, 0.35, (p) => lewisGun(p, 0));
        emo(out, cam, hcOf(FP), "sparkle", t);
        if (deal) emo(out, cam, hcOf(FP), "tears", t);
        burst(out, f, F.deal - 1, hcOf(FP, 0.2), 1.0, "#fff3b0", 7);
      }
      break;
    }
    case 14: {
      // next morning: the plate is empty, the mountain is gone
      flat(out, "crumbs", 500, 340, add3(S.TABLE, [0.1, 0.795, 0]), 0.62, 0.42, crumbs);
      for (let i = 0; i < 6; i++) flat(out, "crumbsG" + i, 500, 340, add3(S.PILE, [(hh(i, 61) - 0.5) * 2.2, 0.02, (hh(i, 62) - 0.5) * 1.6]), 0.5, 0.34, crumbs, hh(i, 63) * 6);
      const P: V3 = [S.TABLE[0] + 1.1, 0, S.TABLE[2] - 0.7], gone = f >= F.gone - 3;
      stand(out, cam, farmer(), P, { expr: gone ? "shock" : "nervous", hand: gone ? "head" : undefined, blink: gone ? 0 : lidAt(t, 4) });
      emo(out, cam, hcOf(P), gone ? "shock" : "q", t);
      if (gone) emo(out, cam, hcOf(P), "q", t + 0.4, 1.2);
      break;
    }
    case 15: case 16: {
      // one emu in a soldier's hat; then a second; then all 20,000 marching in step at sunset
      const on1 = id === 16 || f >= S.HAT_ON, on2 = id === 16 && f >= F.second + 2;
      emuP(out, cam, S.HAT_EMU, { phase: 0, hat: on1, expr: on1 ? "proud" : "sly", blink: lidAt(t, 7) }, 1);
      if (id === 15) burst(out, f, S.HAT_ON, add3(ehc(S.HAT_EMU), [0, 0.25, 0]), 0.9, "#fff3b0", 7);
      if (on1) emo(out, cam, ehc(S.HAT_EMU), "sparkle", t);
      emuP(out, cam, S.HAT_EMU2, { phase: 0, hat: on2, expr: on2 ? "proud" : id === 15 ? "shock" : "sly", blink: lidAt(t, 8) }, -1);
      if (id === 16) burst(out, f, F.second + 2, add3(ehc(S.HAT_EMU2), [0, 0.25, 0]), 0.9, "#fff3b0", 7);
      if (id === 15 && f >= S.HAT_ON) emo(out, cam, ehc(S.HAT_EMU2), "q", t, 0.9);
      if (id === 16) {
        const ph = (t * 1.6) % 1; // everybody on the same foot
        for (let r = 0; r < 8; r++) for (let c = 0; c < 10; c++) {
          const x = S.marchX(c + (r % 2) * 0.5, f), z = S.PARADE.z0 + r * 2.5;
          emuP(out, cam, [x, 0, z], { phase: ph, gait: "march", hat: true, expr: r === 0 && c % 3 === 0 ? "smug" : "proud", blink: lidAt(t, 400 + r * 10 + c) }, 1);
        }
      }
      break;
    }
    case 19: {
      // the cover: the veteran towers over the lens; the army truck flees on the horizon in a dust cloud
      emuP(out, cam, S.COVER_EMU, { phase: 0, hat: true, medals: true, sandwich: true, banner: "VETERAN", expr: "smug", blink: 0 }, 1);
      for (let k = 0; k < 4; k++) card(out, `dust${k}`, 300, 300, add3(S.COVER_TRUCK, [2.6 + k * 1.3, 0.8 + 0.2 * k, 0]), 1.8 + k * 0.5, 1.8 + k * 0.5,
        (p) => p.ell(150, 150, 130, 110, `rgba(222,190,150,${(0.85 - k * 0.15).toFixed(2)})`, 0), 0, true);
      break;
    }
    case 17: case 18: {
      // the narrator: an emu in an army hat, chest full of medals, eating a sandwich
      emuP(out, cam, S.NARR, { phase: 0, hat: true, medals: true, sandwich: true, expr: id === 18 ? "chew" : "smug", blink: lidAt(t, 11) }, 1);
      for (let c = 0; c < 6; c++) emuP(out, cam, [S.NARR[0] - 14 + ((c * 4.6 + 1.3 * t) % 28), 0, S.NARR[2] - 22], { phase: (t * 1.6) % 1, gait: "march", hat: true, expr: "proud" }, 1);
      break;
    }
  }
  return out;
};
