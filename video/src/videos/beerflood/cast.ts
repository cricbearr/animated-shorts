// Our 1814 cast as lit flat cards: townsfolk running from the wave, two would-be pub brawlers, the storehouse clerk
// and a drayman, people swept along in the flood, the taxman and the brewer in the excise office, and the man with
// the worst hangover in London. Each frame every card asks the pool for a drawing (key + draw), so identical drawings
// share one canvas. Effects (foam lips, beer splashes, the gush, bursts, flames, the thought bubble) are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, fxBurst, fxShadow, fxContact, fxCreak, fxStars, fxPuff, Outfit, FrontOpts, townsfolk, INK } from "./toon";
import { fxFoam, fxBeerSplash, fxGush, fxThought, fxFlame, FOAM } from "./beertoon";
import * as S from "./story";
import { FPS, SHOTS, V3, F, clamp01, smooth } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { CANDLE_X, CANDLE_H } from "./build";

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
const SK = ["#ffe2c2", "#f5c9a0", "#ecd0b6", "#c99067"];
export const CLERK: Outfit = { jacket: "#3b3f52", pants: "#c9b896", boots: INK, hat: "tophat", skin: SK[1], buttons: "#d9c27a" };
export const WORKER: Outfit = { jacket: "#8c6a4a", pants: "#4a4a52", boots: "#4a3426", hat: "cap", cap: "#5a4a3a", build: "stout", skin: SK[2], moustache: "#4a3426" };
export const BRAWL1: Outfit = { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3a3d47", build: "stout", skin: SK[0], moustache: "#5a3b2a" };
export const BRAWL2: Outfit = { jacket: "#2f5f6a", pants: "#5a4a3a", boots: INK, hat: "hair", hair: "#6a4a3a", skin: SK[3] };
export const TAXMAN: Outfit = { jacket: "#2a2f3f", pants: "#2a2f3f", boots: INK, hat: "hair", hair: "#d9d4cc", moustache: "#bdb6ab", build: "stout", buttons: "#e8c45a", skin: SK[0] };
export const BREWER: Outfit = { jacket: "#6b2f3a", pants: "#c9b896", boots: INK, hat: "tophat", build: "stout", moustache: "#4a3020", buttons: "#e8c45a", skin: SK[1] };
export const HANGOVER: Outfit = { jacket: "#5d7a3a", pants: "#4a4a52", boots: "#4a3426", hat: "cap", cap: "#8c3b4a", skin: SK[2] };
type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, extra: Partial<Place> = {}): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.5, z));
  const [w, h, k] = tier(d / (extra.scale ?? 1));
  const f2: FrontOpts = { ...fo, light: light2D(cam), seed: who.i };
  return { key: `F|${who.okey}|${fkey(f2)}`, x, y, z, draw: (p) => bodyFront(p, who.o, f2), size: [w, h, k], ...extra };
};
const folk = (i: number): Who => ({ i: 20 + i, o: townsfolk(i), okey: "tf" + i });

// ---------------- effects ----------------
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, col = "#fff3b0", n = 8) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${col}${q(u, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), col, 10, 40, 230), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
const splash = (out: Stage, f: number, f0: number, at: V3, size: number, n = 18, seed = 1) => {
  const u = (f - f0) / n;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 18);
  out.fx.push({ key: `bsplash${seed % 3}|${uq}`, cw: 800, ch: 800, draw: (p) => fxBeerSplash(p, uq, seed % 3), x: at[0], y: at[1] + size * 0.38, z: at[2], w: size, h: size });
};
/** foam lips along the crest and spray at the toe of the wave */
const waveFx = (out: Stage, fl: S.Flood, f: number) => {
  if (!fl.on || fl.hc < 0.8) return;
  const tq = q((f / FPS) % 2, 8);
  for (const [i, x] of [-2.65, 0, 2.65].entries()) {
    const zfx = fl.zf + 0.7 * Math.cos((Math.PI * x) / (2 * S.SW + 0.2));
    const y = S.beerY(x, zfx - 0.1, fl);
    out.fx.push({ key: `foam${i}|${tq}`, cw: 800, ch: 300, draw: (p) => fxFoam(p, i * 3 + 1, tq), x, y: y + 0.32, z: zfx - 0.25, w: 3.4, h: 1.3 });
  }
  for (let k = 0; k < 2; k++) {
    const f0 = Math.floor((f + k * 9) / 18) * 18 - k * 9, x = (hh(f0, 3) - 0.5) * 5;
    splash(out, f, f0, [x, 0.0, fl.zf + 0.3], 2.6, 18, f0);
  }
};

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  LNAME = s.light; SUN = cam.sun.clone().normalize();
  const fl = S.floodFor(id, f);
  switch (id) {
    case 1: {
      // townsfolk running toward the lens; caught by the wave they tumble along on top of it
      [[-2.3, 50.5], [-0.3, 49.0], [1.5, 51.2], [2.9, 48.6]].forEach(([x, z0], i) => {
        const z = z0 + 1.3 * t, caught = S.beerY(x, z, fl) > 0.4;
        if (!caught) {
          out.places.push(person(cam, folk(i), x, 0, z, { mode: "march", phase: q((t * 1.7 + i * 0.3) % 1, 12), lift: 80, expr: "shock", tilt: -5, blink: lidAt(t, i) }));
          blob(out, x, 0, z);
        } else {
          const zz = fl.zf - 1.2 - i * 0.4;
          out.places.push(person(cam, folk(i), x, S.beerY(x, zz, fl) - 1.15, zz, { mode: "fall", expr: "shock" }, { roll: 0.5 * Math.sin(t * 3 + i) }));
        }
      });
      waveFx(out, fl, f);
      break;
    }
    case 2:
      if (f < F.actual) {
        const turned = f >= F.fight + 8;
        out.places.push(person(cam, { i: 2, o: BRAWL1, okey: "b1" }, -2.25, 0, S.TAVERN.z - 0.9, { mode: "stand", prop: "tankard", expr: turned ? "neutral" : "stern", look: turned ? 0 : 1, tilt: turned ? 0 : 6, blink: lidAt(t, 2) }));
        out.places.push(person(cam, { i: 3, o: BRAWL2, okey: "b2" }, -0.7, 0, S.TAVERN.z + 0.35, { mode: "stand", prop: "tankard", expr: turned ? "neutral" : "stern", look: turned ? 0 : -1, tilt: turned ? 0 : -6, blink: lidAt(t, 3) }));
        blob(out, -2.25, 0, S.TAVERN.z - 0.9); blob(out, -0.7, 0, S.TAVERN.z + 0.35);
      } else for (let i = 0; i < 7; i++) {
        const x = (hh(i, 1) - 0.5) * 5.5, dir = i % 2 ? 1 : -1, z = 8 + i * 9 + dir * 1.1 * t;
        out.places.push(person(cam, folk(i), x, 0, z, { mode: "stroll", phase: q((t * 1.1 + hh(i, 2)) % 1, 12) }));
        blob(out, x, 0, z);
      }
      break;
    case 3:
      for (const [i, x, z] of [[1, -1.6, 2.5], [4, 1.4, 5.5]] as const) {
        out.places.push(person(cam, folk(i), x, 0, z + 0.6 * t * (i % 2 ? 1 : -1), { mode: "stroll", phase: q((t * 1.1 + i * 0.4) % 1, 12) }));
        blob(out, x, 0, z);
      }
      break;
    case 4: case 9: {
      const after = id === 9 && f >= S.BURST;
      for (const [i, o, p] of [[5, CLERK, S.CREW.clerk], [6, WORKER, S.CREW.worker]] as const) {
        if (!after) {
          const look = id === 9 && f > S.BURST - 30;
          out.places.push(person(cam, { i, o, okey: o === CLERK ? "clerk" : "wk" }, p[0], 0, p[2], { mode: "stand", prop: o === CLERK ? "ledger" : null, expr: look ? "nervous" : "neutral", blink: lidAt(t, i) }));
          blob(out, p[0], 0, p[2]);
        } else { // knocked off their feet by the blast, carried toward the lens
          const u = (f - S.BURST) / FPS, x = p[0] + 3.2 * (1 - Math.exp(-u * 2)), z = p[2] + 4.5 * (1 - Math.exp(-u * 2));
          out.places.push(person(cam, { i, o, okey: o === CLERK ? "clerk" : "wk" }, x, Math.max(S.poolY(f) - 1.0, 1.4 * Math.sin(Math.min(1, u * 1.6) * Math.PI) - 0.2), z, { mode: "fall", expr: "shock" }, { roll: 0.6 + 0.3 * Math.sin(u * 5 + i) }));
        }
      }
      if (id === 9) {
        const V = S.VAT_A;
        burst(out, f, S.BURST, [V[0], 3.6, V[2] + S.VAT_R], 11, "#ffe9a8", 8);
        for (let k = 0; k < 5; k++) splash(out, f, S.BURST + k * 4, [V[0] + (k - 2) * 2.6, 0, V[2] + S.VAT_R + 0.8 + (k % 2)], 6 + k % 3, 22, k + 2);
        if (f >= S.BURST - 50 && f < S.BURST) fxCreakAt(out, t, [[V[0] + 2.6, 4.6, V[2] + S.VAT_R], [V[0] - 1.5, 2.2, V[2] + S.VAT_R + 0.3]], 0.9);
      }
      break;
    }
    case 6: case 7: {
      const shrug = id === 7 && f >= F.eh - 2, happy = id === 7 && f >= F.fine - 2;
      out.places.push(person(cam, { i: 5, o: CLERK, okey: "clerk" }, S.CREW.clerk[0], 0, S.CREW.clerk[2],
        { mode: "stand", prop: shrug ? null : "ledger", hand: shrug ? "shrug" : undefined, expr: happy ? "smile_closed" : shrug ? "smile" : "neutral", tilt: shrug ? -4 : 0, headTilt: shrug ? 0.08 : 0, blink: lidAt(t, 5) }));
      out.places.push(person(cam, { i: 6, o: WORKER, okey: "wk" }, S.CREW.worker[0], 0, S.CREW.worker[2],
        { mode: "stand", hand: shrug ? "shrug" : undefined, expr: happy ? "relief" : shrug ? "smile" : "neutral", tilt: shrug ? 5 : 0, blink: lidAt(t, 6) }));
      blob(out, S.CREW.clerk[0], 0, S.CREW.clerk[2]); blob(out, S.CREW.worker[0], 0, S.CREW.worker[2]);
      if (id === 6 && f >= F.first - 4) {
        const k = clamp01((f - F.first + 4) / 24), kq = q(k, 3), pop = Math.min(1, (f - F.first + 4) / 5);
        const c = S.CREW.clerk;
        out.fx.push({ key: `thought${kq}`, cw: 600, ch: 500, draw: (p) => fxThought(p, kq), x: c[0] + 0.62, y: 2.55, z: c[2] + 0.1, w: 1.05 * pop, h: 0.875 * pop });
      }
      break;
    }
    case 8: {
      const V = S.VAT_A;
      fxCreakAt(out, t, [[V[0] + 0.6, 2.6, V[2] + S.VAT_R + 0.2], [V[0] - 0.9, 4.4, V[2] + S.VAT_R + 0.1]], 0.7);
      break;
    }
    case 10:
      if (f < F.smashed) {
        if (f >= F.neighbouring - 2) {
          // the jet leaves the tap toward screen left: a mirrored card whose left edge sits on the tap
          const W = 2.4, H = 1.5, tq = q(t % 1, 15), k = Math.min(1, (f - F.neighbouring + 2) / 6);
          const c = new THREE.Vector3(...S.TAP).addScaledVector(cam.right, -W * 0.48 * k).addScaledVector(cam.up, -H * 0.18);
          out.fx.push({ key: `gush${tq}`, cw: 800, ch: 500, draw: (p) => fxGush(p, tq), x: c.x, y: c.y, z: c.z, w: -W * k, h: H * k });
          burst(out, f, F.neighbouring - 2, S.TAP, 1.2, "#fff3b0", 6);
        }
        for (let k = 0; k < 3; k++) splash(out, f, S.BURST + 18 + k * 14, [S.TAP[0] - 3 + k, 0, S.TAP[2] + 3], 3.5, 24, k + 7);
      } else S.BARRELS.forEach((b, i) => {
        const f0 = S.barrelBurst(i);
        burst(out, f, f0, [b[0], b[1] + 0.55, b[2] + 0.5], 1.6, "#ffe9a8", 6);
        if (i < 35) splash(out, f, f0, [b[0], 0, b[2] + 0.7], 2.0, 16, i);
      });
      break;
    case 11:
      if (f < F.rushing) for (let k = 0; k < 4; k++) splash(out, f, S.WALL_GO + k * 3, [(k - 1.5) * 3, 0, S.WALL_Z + 1.5 + k], 7, 24, k);
      waveFx(out, fl, f);
      break;
    case 12:
      waveFx(out, fl, f);
      if (f < F.people) {
        for (const h of S.FALLERS) {
          const f0 = (F[h.beat] as number) + 14;
          if (f >= f0 && f < f0 + 20) for (let k = 0; k < 3; k++)
            out.fx.push({ key: `puff${q((f - f0) / 20, 10)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q((f - f0) / 20, 10)), x: S.SW - 3.5 - k * 1.5, y: 1.5, z: h.z + (k - 1) * 3, w: 4, h: 4, soft: true });
        }
      } else [[-1.4, 0], [1.1, 1.7], [0.1, -1.6], [-0.6, 3.1]].forEach(([x, dz], i) => {
        const z = S.sweptZ(f) - dz, y = S.beerY(x, z, fl) - 1.2 + 0.12 * Math.sin(t * 4 + i * 2);
        out.places.push(person(cam, folk(i + 2), x, y, z, { mode: "fall", expr: i % 2 ? "shock" : "dazed", blink: lidAt(t, i + 20) }, { roll: 0.55 * Math.sin(t * 2.4 + i * 1.7) }));
      });
      break;
    case 13:
      for (const [i, x, z] of [[3, -1.7, 43], [6, 0.9, 41]] as const)
        out.places.push(person(cam, folk(i), x, 0, z, { mode: "stand", expr: "neutral", headTilt: -0.12, look: x < 0 ? 0.6 : -0.6, blink: lidAt(t, i) }));
      break;
    case 14:
      CANDLE_X.forEach((x, i) => {
        const tq = q((t + i * 0.37) % 2, 10), c = S.CANDLES;
        out.fx.push({ key: `flame${i % 4}|${tq}`, cw: 160, ch: 320, draw: (p) => fxFlame(p, tq, i), x: c[0] + x, y: S.SILL_Y + CANDLE_H[i] + 0.018, z: c[2] + 0.03, w: 0.06, h: 0.12, soft: true });
      });
      break;
    case 15: case 16: case 17: {
      const D = S.DESK;
      const strike = (b0: number) => (f >= b0 - 4 && f < b0 ? (f - b0 + 4) / 4 : f >= b0 && f < b0 + 6 ? 1 : 0);
      const k = id === 16 ? strike(F.refund) : id === 17 ? strike(F.money) : 0;
      const smile = id === 17 && f >= F.well2 - 2;
      if (!(id === 17 && f < F.saying - 6))
        out.places.push(person(cam, { i: 8, o: TAXMAN, okey: "tax" }, D.x, 0, D.z - 0.6,
          { mode: "stand", prop: id === 15 ? "ledger" : ["stamp", k], expr: smile ? "smile_closed" : "neutral", look: id === 15 ? 0.4 : 0, blink: lidAt(t, 8) }));
      if (id === 16) {
        out.places.push(person(cam, { i: 9, o: BREWER, okey: "brew" }, D.x + 1.35, 0, D.z + 0.3,
          { mode: "stand", prop: f >= F.lost - 2 ? "coins" : null, expr: f >= F.lost - 2 ? "grin" : "nervous", look: -1, blink: lidAt(t, 9) }));
        blob(out, D.x + 1.35, 0, D.z + 0.3);
        burst(out, f, F.refund, [D.x + 0.25, D.h + 0.1, D.z + 0.1], 0.5, "#ffffff", 6);
        burst(out, f, F.lost - 2, [D.x + 1.55, 1.2, D.z + 0.45], 0.6, "#ffd84a", 8);
      }
      if (id === 17) burst(out, f, F.money, [D.x + 0.3, D.h + 0.12, D.z + 0.05], 0.55, "#ffd84a", 8);
      break;
    }
    case 18: {
      const at = S.SEAT, dazed = { mode: "sit" as const, expr: "dazed" as const, hand: "head" as const, headTilt: 0.12, blink: lidAt(t, 11) };
      out.places.push(person(cam, { i: 11, o: HANGOVER, okey: "hang" }, at[0], S.BARREL_H - 0.12, at[2] + S.BARREL_R + 0.05, dazed));
      if (f >= F.worst - 4) {
        const tq = q(t % 1, 15);
        out.fx.push({ key: `stars${tq}`, cw: 420, ch: 210, draw: (p) => fxStars(p, tq), x: at[0], y: S.BARREL_H - 0.12 + 1.95, z: at[2] + S.BARREL_R + 0.1, w: 0.62, h: 0.31 });
      } else for (let i = 0; i < 4; i++) {
        const x = (hh(i, 7) - 0.5) * 6, z = 10 + i * 7 + 0.7 * t * (i % 2 ? 1 : -1);
        out.places.push(person(cam, folk(i + 4), x, 0, z, { mode: "stroll", phase: q((t * 1.0 + hh(i, 2)) % 1, 12) }));
      }
      break;
    }
  }
  void FOAM; void smooth;
  return out;
};
const fxCreakAt = (out: Stage, t: number, pts: V3[], size: number) => {
  const tq = q(t % 1, 20);
  pts.forEach((p, i) => out.fx.push({ key: `creak${i}|${tq}`, cw: 300, ch: 300, draw: (pn) => fxCreak(pn, tq + i * 0.3), x: p[0], y: p[1], z: p[2], w: size, h: size }));
};
export { FPS };
