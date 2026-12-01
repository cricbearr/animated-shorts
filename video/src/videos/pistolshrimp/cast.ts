// Our cast as lit flat cards: the pistol shrimp (yaw-only billboard, frozen per shot), the reef fish, the colony,
// the giant thumb, the scientists and "you" (people cards from toon.ts), the submarine. Each frame every card asks
// the pool for a drawing (key + draw), so identical drawings share one canvas. Effects (jet, shockwave rings, sonar
// pings, crackle sparks, the gap arrow, the snapping hand) are unlit cards; glows are additive HDR sprites and the
// cavitation bubble is a real 3D sphere (world.ts).
import * as THREE from "three";
import { Pen, bodyFront, fxBurst, fxContact, Outfit, FrontOpts } from "./toon";
import { shrimp, fish, thumbHand, snapHand, sub, hullBelow, fxJet, fxShock, fxPing, fxGap, SOpts, FOpts, tipAt, S_DW, S_DH, S_DSOLE, F_DW, F_DH, SUB_DW, SUB_DH } from "./shrimptoon";
import * as S from "./story";
import { FPS, SHOTS, V3, F, K, clamp01, smooth, easeOut, camAt } from "./story";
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

// ---------------- card geometries (origin = soles / centre, see story.ts) ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // people: 1000 design units = 2.16 m
export const SUT = 0.001; // thumb: 1000 units = 1 m (a giant cartoon thumb)
export const SUB_S = S.SUB_LEN / SUB_DW;
const plane = (w: number, h: number, dy: number) => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, dy, 0); return g; };
export type GeoKey = "body" | "shrimp" | "fish" | "thumb" | "sub";
export const GEOS: Record<GeoKey, THREE.BufferGeometry> = {
  body: plane(600 * SU, 1000 * SU, (975 - 500) * SU),
  shrimp: (() => { const g = plane(S_DW * S.SUS, S_DH * S.SUS, (S_DSOLE - S_DH / 2) * S.SUS); g.translate((S_DW / 2 - 500) * S.SUS, 0, 0); return g; })(),
  fish: plane(F_DW * S.SUF, F_DH * S.SUF, 0),
  thumb: plane(600 * SUT, 1000 * SUT, (980 - 500) * SUT),
  sub: plane(SUB_DW * SUB_S, SUB_DH * SUB_S, (300 - SUB_DH / 2) * SUB_S),
};
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry) {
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
  use(soft: boolean, alpha = 1) { this.mesh.material = soft ? this.soft : this.mat; this.soft.opacity = alpha; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 2; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number; geo: GeoKey;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; flip?: number; size: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; face?: boolean; rot?: number; soft?: boolean; alpha?: number };
export type Glow = { x: number; y: number; z: number; size: number; col: [number, number, number] };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[]; glows: Glow[]; bubble: { x: number; y: number; z: number; r: number } | null; rec: number };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const tierP = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const tierS = (d: number): [number, number, number] => d < 0.55 ? [3840, 1920, 3.2] : d < 0.9 ? [2400, 1200, 2.0] : d < 1.8 ? [1680, 840, 1.4] : d < 4 ? [960, 480, 0.8] : [480, 240, 0.4];
const tierF = (d: number): [number, number, number] => d < 1.0 ? [1400, 880, 2.0] : d < 2.2 ? [980, 616, 1.4] : d < 5 ? [560, 352, 0.8] : [280, 176, 0.4];

let SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

// ---------------- blinks ----------------
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};

// ---------------- contact shadows ----------------
const CONTACT: Record<S.Light, [number, number, number]> = { sea: [0.3, 0.42, 0.52], lab: [0.3, 0.29, 0.36], space: [0.2, 0.2, 0.3] };
let LNAME: S.Light = "sea";
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, w: number, d: number, k = 1) => {
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.006, z, w, h: d, flat: true });
};

// ---------------- frozen card yaw ----------------
const yawCache = new Map<string, number>();
const shotYaw = (id: number, x: number, z: number) => {
  const k = `${id}|${x.toFixed(2)}|${z.toFixed(2)}`;
  let v = yawCache.get(k);
  if (v === undefined) {
    const s = SHOTS[id - 1];
    let sx = 0, sz = 0;
    for (let f = Math.max(0, s.a - 4); f < s.b + 4; f += 3) { const c = camAt(id, f); const dx = c.pos[0] - x, dz = c.pos[2] - z, n = Math.hypot(dx, dz) || 1; sx += dx / n; sz += dz / n; }
    v = Math.atan2(sx, sz);
    yawCache.set(k, v);
  }
  return v;
};
/** a side-view animal card at `at`, facing world direction `face` (x, z); returns the mirror sign */
const animal = (id: number, cam: CamInfo, out: Stage, geo: GeoKey, at: V3, face: [number, number], key: string, draw: (p: Pen, light: number) => void,
  tier: (d: number) => [number, number, number], scale = 1, flip = 0) => {
  const yaw = shotYaw(id, at[0], at[2]), lx = Math.cos(yaw), lz = -Math.sin(yaw), mirror = face[0] * lx + face[1] * lz < 0;
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 0.1 * scale, at[2])) / scale;
  const [w, h, k] = tier(d), light = light2D(cam, mirror);
  out.places.push({ key: `${key}|L${q(light, 4)}`, geo, x: at[0], y: at[1], z: at[2], yaw, mirror, flip, scale, draw: (p) => draw(p, light), size: [w, h, k] });
  return { sx: mirror ? -1 : 1, lx, lz };
};
const shrimpCard = (id: number, cam: CamInfo, out: Stage, at: V3, o: SOpts, scale = 1, face: [number, number] = [1, 0], shadow = true) => {
  const r = animal(id, cam, out, "shrimp", at, face, `SH|${fkey(o)}`, (p, light) => shrimp(p, { ...o, light }), tierS, scale);
  if (shadow) blob(out, at[0] + 0.02 * scale, at[1], at[2], 0.5 * scale, 0.16 * scale);
  return r;
};
const fishCard = (id: number, cam: CamInfo, out: Stage, at: V3, o: FOpts, face: [number, number], flip = 0, scale = 1) =>
  animal(id, cam, out, "fish", at, face, `FI|${fkey(o)}`, (p, light) => fish(p, { ...o, light }), tierF, scale, flip);

/** world position of the big-claw tip for a shrimp card placed at `at` with mirror sign sx (card axis lx, lz) */
const clawTip = (at: V3, flex: number, sx: number, lx: number, lz: number, scale = 1): V3 => {
  const [tx, ty] = tipAt(flex), dx = (tx - 500) * S.SUS * scale * sx;
  return [at[0] + dx * lx, at[1] + (S_DSOLE - ty) * S.SUS * scale, at[2] + dx * lz];
};

// ---------------- people ----------------
export const SCI_A: Outfit = { jacket: "#f3f1ea", pants: "#3b4a6b", boots: "#4a3a3a", hat: "hair", hair: "#6a4a3a", skin: "#e0aa7a" };
export const SCI_B: Outfit = { jacket: "#f3f1ea", pants: "#4a3b3b", boots: "#2a2a30", hat: "hair", hair: "#1e1a1a", bun: "#1e1a1a", skin: "#c99067" };
export const YOU: Outfit = { jacket: "#4f8fd0", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#2a1d1a", skin: "#c99067" };
const person = (cam: CamInfo, i: number, o: Outfit, okey: string, at: V3, fo: FrontOpts, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(at[0], at[1] + 1.5, at[2])) / scale;
  const [w, h, k] = tierP(d);
  const f2: FrontOpts = { ...fo, light: light2D(cam, false), seed: i };
  return { key: `P|${okey}|${fkey(f2)}`, geo: "body", x: at[0], y: at[1], z: at[2], scale, draw: (p) => bodyFront(p, o, f2), size: [w, h, k] };
};

// ---------------- effects ----------------
const burst = (out: Stage, f: number, f0: number, at: V3, size: number, col = "#fff3b0", len = 8) => {
  const u = (f - f0) / len;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${q(u, 16)}|${col}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), col, 8, 30, 200), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
const ring = (out: Stage, at: V3, r: number, t: number) => {
  if (r <= 0 || t >= 1) return;
  const tq = q(clamp01(t), 20);
  out.fx.push({ key: `shock|${tq}`, cw: 600, ch: 600, draw: (p) => fxShock(p, tq), x: at[0], y: at[1], z: at[2], w: 2 * r / 0.933, h: 2 * r / 0.933, soft: true });
};
const glow = (out: Stage, at: V3, size: number, col: [number, number, number]) => { if (size > 0.001) out.glows.push({ x: at[0], y: at[1], z: at[2], size, col }); };
/** heat colour of the collapsing bubble: orange -> white-hot (HDR) */
const heat = (k: number, gain = 1): [number, number, number] => {
  const a: [number, number, number] = [3.2, 1.2, 0.3], b: [number, number, number] = [6.5, 5.8, 4.8];
  return a.map((v, i) => (v + (b[i] - v) * clamp01(k)) * gain) as [number, number, number];
};

// ---------------- the ambient reef fish and the colony ----------------
const ambient = (id: number, cam: CamInfo, out: Stage, t: number) => {
  for (let i = 0; i < 3; i++) {
    const dir = i % 2 ? -1 : 1, span = 9, x = -4.5 + ((t * (0.35 + 0.1 * i) + i * 3.1) % span);
    const at: V3 = [dir > 0 ? x : 4.5 - (x + 4.5), 0.6 + 0.35 * i + 0.05 * Math.sin(t * 1.3 + i), -2.2 - 0.8 * i];
    fishCard(id, cam, out, at, { v: i + 1, swim: 1, phase: (t * 2.4 + i * 0.3) % 1 }, [dir, 0], 0, 0.8);
  }
};
type Mem = { x: number; z: number; mirror: boolean; per: number; off: number };
const COLONY: Mem[] = (() => {
  const out: Mem[] = [];
  for (let i = 0; out.length < 44 && i < 400; i++) {
    const x = S.COL[0] + (hh(i, 1) - 0.5) * 11, z = S.COL[2] - 5.5 + hh(i, 2) * 7.1;
    if (out.some((m) => Math.hypot(m.x - x, m.z - z) < 0.75)) continue;
    const per = 22 + Math.floor(44 * hh(i, 3));
    out.push({ x, z, mirror: hh(i, 4) < 0.5, per, off: Math.floor(per * hh(i, 5)) });
  }
  return out;
})();
const colony = (id: number, cam: CamInfo, out: Stage, f: number, rate: number) => {
  COLONY.forEach((m, i) => {
    const per = Math.max(8, Math.round(m.per / rate)), ph = (f + m.off) % per;
    const open = ph > per - 5 ? 1 : 0;
    const r = shrimpCard(id, cam, out, [m.x, 0, m.z], { open, eyes: "lid" }, 2.0, [m.mirror ? -1 : 1, 0], false);
    if (ph < 6) burst(out, ph, 0, clawTip([m.x, 0, m.z], 0, r.sx, r.lx, r.lz, 2.0), 0.75, "#fffbe0", 6);
  });
};

// ---------------- the story ----------------
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], glows: [], bubble: null, rec: 0 }, t = f / FPS, s = SHOTS[id - 1];
  LNAME = s.light; SUN = cam.sun.clone().normalize();
  const claw = S.clawAt(id, f);
  const blinkE = (base: SOpts["eyes"]) => (lidAt(t, 7) >= 0.5 && base !== "shut" && base !== "wide" ? "shut" : base);
  switch (id) {
    case 1: case 2: {
      const fc = S.fishCold(f);
      if (id === 1) shrimpCard(id, cam, out, S.SH, { open: claw.open, eyes: blinkE(f < K.cock ? "open" : "lid"), look: 1, brow: f >= K.cock && f < K.cut1c ? 0.6 : 0 });
      else shrimpCard(id, cam, out, S.SH, { open: 0, eyes: blinkE(f < F.nothing ? "side" : "lid"), mouth: f >= F.nothing ? "smirk" : "flat" }); // innocent: nothing to see here
      fishCard(id, cam, out, [fc.x, fc.y, fc.z], { dead: fc.dead, swim: fc.swim, phase: fc.phase }, [-1, 0], fc.roll);
      blob(out, fc.x, 0, fc.z, 0.32, 0.12, 0.6);
      ambient(id, cam, out, t);
      break;
    }
    case 3: {
      const shot3b = f >= K.cut3b;
      shrimpCard(id, cam, out, S.SH, { open: 0, eyes: blinkE(shot3b ? "lid" : f < F.killed ? "squint" : "side"), brow: shot3b ? 0 : 1, mouth: shot3b ? "none" : "flat" });
      if (!shot3b) { const fc = S.fishCold(f); fishCard(id, cam, out, [fc.x, fc.y, fc.z], { dead: true }, [-1, 0], fc.roll); }
      else {
        const g = smooth((f - K.cut3b) / 10), hot = smooth((f - F.hot0) / 10), sun = smooth((f - F.sun0) / 8);
        out.bubble = { x: S.BUB[0], y: S.BUB[1], z: S.BUB[2], r: 0.022 };
        glow(out, S.BUB, (0.05 + 0.07 * hot + 0.06 * sun) * g, heat(0.3 + 0.4 * hot + 0.3 * sun, 0.8 + 0.6 * sun));
      }
      break;
    }
    case 4: {
      const wig = f >= K.cut4c && f < F.ridiculous ? Math.sin((f - K.cut4c) * 0.55) : 0;
      const eyes: SOpts["eyes"] = f >= K.cut4b && f < K.cut4c ? "up" : f >= K.cut4d && f < F.half ? "lid" : "open";
      shrimpCard(id, cam, out, S.SH, { open: 0, flex: claw.flex, wig, eyes: blinkE(eyes), mouth: f >= K.cut4d && f < F.half ? "smirk" : "none", brow: f >= K.cut4d && f < F.half ? -0.5 : 0 });
      if (f >= K.cut4b && f < K.cut4c + 4) {
        const u = easeOut((f - K.thumbIn) / 12) * (1 - smooth((f - K.thumbOut) / 8));
        const at: V3 = [0.62 + 1.2 * (1 - u), 0, 0.06];
        out.places.push({ key: `TH|${q(light2D(cam, false), 4)}`, geo: "thumb", x: at[0], y: 0, z: at[2], yaw: shotYaw(id, 0.62, 0.06), draw: (p) => thumbHand(p, light2D(cam, false)), size: [1020, 1700, 1.7] });
        blob(out, at[0], 0, at[2], 0.45, 0.18);
      }
      ambient(id, cam, out, t);
      break;
    }
    case 5: case 6: case 11: {
      const L = S.LAB;
      const tank: V3 = [L[0] + 0.06, S.TABLE_Y + 0.04, L[2] + 0.02];
      shrimpCard(id, cam, out, tank, { open: 0, eyes: "open" }, 0.3, [1, 0], false);
      if (id === 5) {
        const a: V3 = [L[0] - 0.45, 0, L[2] + 0.55], b: V3 = [L[0] + 0.47, 0, L[2] + 0.58];
        const slam = f >= F.slammed && f < F.noise;
        out.places.push(person(cam, 11, SCI_A, "sciA", a, { mode: "stand", expr: slam ? "grin" : "neutral", look: 1, blink: lidAt(t, 11), wave: slam ? 0.5 * Math.sin((f - F.slammed) * 0.5) : undefined, tilt: 0.04 }));
        out.places.push(person(cam, 12, SCI_B, "sciB", b, { mode: "stand", expr: f >= F.noise ? "smile" : "neutral", look: -1, blink: lidAt(t, 12), prop: "clipboard", headTilt: f >= F.scientists ? 3 * Math.sin((f - F.scientists) * 0.35) : 0 }));
        blob(out, a[0], 0, a[2], 0.55, 0.3); blob(out, b[0], 0, b[2], 0.55, 0.3);
      } else if (id === 6) {
        const near = f >= K.cut6b, shock = f >= F.wasnt;
        const a: V3 = near ? [L[0] - 0.24, 0, L[2] + 0.55] : [L[0] - 0.45, 0, L[2] + 0.55], b: V3 = near ? [L[0] + 0.27, 0, L[2] + 0.6] : [L[0] + 0.52, 0, L[2] + 1.0];
        out.places.push(person(cam, 11, SCI_A, "sciA", a, { mode: "stand", expr: shock ? "shock" : "neutral", look: near ? 0 : 1, blink: shock ? 0 : lidAt(t, 11) }));
        out.places.push(person(cam, 12, SCI_B, "sciB", b, { mode: "stand", expr: shock ? "shock" : "smile", look: near ? 0 : -1, blink: shock ? 0 : lidAt(t, 12), prop: shock ? null : "clipboard" }));
        blob(out, a[0], 0, a[2], 0.55, 0.3); blob(out, b[0], 0, b[2], 0.55, 0.3);
        // record light: on at "filmed", blinking faster on "forty thousand frames"
        if (f >= F.filmed) out.rec = f < F.forty ? 1 : Math.floor((f - F.forty) / (f < F.second ? 3 : 2)) % 2 ? 0.25 : 1;
      } else {
        // flashes in the tank, far too faint
        const tip: V3 = [tank[0] + S.CLAW_DX * 0.3 + 0.02, tank[1] + S.CLAW_DY * 0.3, tank[2] + 0.02];
        for (const f0 of [F.flash, F.light + 10, F.faint + 8]) if (f >= f0 && f < f0 + 3) glow(out, tip, 0.05, [1.6, 2.0, 2.4]);
        if (f < K.cut11b) {
          const at: V3 = [L[0] + 0.32, 0, L[2] - 0.5];
          out.places.push(person(cam, 11, SCI_A, "sciA", at, { mode: "stand", expr: f >= F.faint ? "stern" : "neutral", look: -1, blink: f >= F.faint ? 0.5 : lidAt(t, 11), tilt: 3, headTilt: 6 }, 0.97));
        } else {
          const proud = f >= K.cut11c;
          out.places.push(person(cam, 12, SCI_B, "sciB", S.SCI2, { mode: "stand", expr: proud ? "grin" : "stern", look: 0, blink: lidAt(t, 12), prop: proud ? null : "clipboard", wave: proud ? 0 : undefined }));
          blob(out, S.SCI2[0], 0, S.SCI2[2], 0.55, 0.3);
          if (proud) for (let i = 0; i < 3; i++) burst(out, f, K.cut11c + 2 + i * 5, [S.SCI2[0] + 0.35 - 0.2 * i, 1.85 + 0.12 * (i % 2), S.SCI2[2] + 0.1], 0.3, "#ffe27a", 10);
        }
      }
      break;
    }
    case 7: {
      shrimpCard(id, cam, out, S.SH, { open: claw.open, eyes: "lid" });
      if (f >= K.jet0 && f < K.bub1 + 30) {
        const len = 0.3 + 0.7 * smooth((f - K.jet0) / (K.jet1 - K.jet0)), a = 1 - smooth((f - K.bub1) / 30), w = 0.2;
        const lq = q(len, 20);
        out.fx.push({ key: `jet|${lq}`, cw: 800, ch: 200, draw: (p) => fxJet(p, lq), x: S.CT[0] + w / 2 - 0.005, y: S.CT[1], z: S.CT[2] + 0.012, w, h: w / 4, face: true, soft: true, alpha: a });
      }
      const r = S.bubbleR(f);
      if (r > 0) out.bubble = { x: S.BUB[0], y: S.BUB[1], z: S.BUB[2], r };
      break;
    }
    case 8: {
      const u = (f - 1235) / 14;
      if (f < K.cut8b) {
        shrimpCard(id, cam, out, S.SH, { open: 0, eyes: "wide" });
        glow(out, S.BUB, 0.35 * (1 - clamp01(u)) + 0.02, [7 * (1 - clamp01(u)) + 0.5, 7 * (1 - clamp01(u)) + 0.5, 6.5 * (1 - clamp01(u)) + 0.5]);
        ring(out, S.BUB, 0.02 + 0.5 * easeOut((f - 1235) / 22), (f - 1235) / 26);
        for (let i = 0; i < 6; i++) burst(out, f, 1236 + i, [S.BUB[0] + 0.05 * Math.cos(i), S.BUB[1] + 0.04 * Math.sin(i * 2), S.BUB[2] + 0.03], 0.06, "#ffffff", 7);
      } else {
        shrimpCard(id, cam, out, S.SH, { open: 0, eyes: "lid" }, 1.0);
        ring(out, S.BUB, 0.2 + 4.5 * easeOut((f - K.cut8b) / 40), (f - K.cut8b) / 44);
        ring(out, S.BUB, 0.2 + 6 * easeOut((f - F.loudest) / 45), (f - F.loudest) / 48);
        for (let i = 0; i < 3; i++) { // startled fish dart away from the blast
          const k = easeOut((f - K.cut8b - 2 * i) / 40), dir = i === 1 ? -1 : 1;
          const at: V3 = [0.6 + dir * (0.8 + 0.5 * i + 3.5 * k), 0.5 + 0.3 * i + 0.4 * k, -1.2 - 0.6 * i];
          fishCard(id, cam, out, at, { v: i + 1, swim: 1, phase: (t * 4 + i * 0.3) % 1, eyes: "wide" }, [dir, 0], 0, 0.9);
        }
      }
      break;
    }
    case 9: {
      shrimpCard(id, cam, out, S.SH, { open: 0, eyes: "lid" });
      const k = smooth((f - F.inside) / 30) * 0.5 + smooth((f - F.thousands) / 20) * 0.5;
      out.bubble = { x: S.BUB[0], y: S.BUB[1], z: S.BUB[2], r: 0.012 };
      glow(out, S.BUB, 0.035 + 0.05 * k + 0.004 * Math.sin(f * 1.7), heat(k, 0.7 + 0.5 * k));
      break;
    }
    case 10: {
      glow(out, S.SUN_C, S.SUN_R * 3.2, [1.8, 1.1, 0.5]);
      const m = smooth((f - (F.surface1 - 8)) / 12);
      glow(out, S.MINI, 0.08 * m + 0.004 * Math.sin(f * 1.9), heat(1, 1.1));
      if (m > 0) out.bubble = { x: S.MINI[0], y: S.MINI[1], z: S.MINI[2], r: 0.012 * m };
      break;
    }
    case 12: {
      const fr = S.fishReplay(f);
      shrimpCard(id, cam, out, S.SH, { open: claw.open, eyes: "lid" });
      fishCard(id, cam, out, [fr.x, fr.y, fr.z], { dead: fr.dead, swim: fr.swim, phase: fr.phase }, [-1, 0], fr.roll);
      blob(out, fr.x, 0, fr.z, 0.32, 0.12, 0.6);
      const r = S.replayRing(f);
      if (r > 0) ring(out, S.BUB, r, (f - F.hit) / 18 > 0 ? (f - F.hit) / 18 : 0);
      if (f >= K.replaySnap + 1 && f < K.replaySnap + 9) glow(out, S.BUB, 0.08 * (1 - (f - K.replaySnap - 1) / 8), heat(1, 0.8));
      if (f >= F.claw3) {
        const x0 = S.CT[0] + 0.03, x1 = fr.x - 0.13, w = Math.max(0.05, x1 - x0), u = easeOut((f - F.claw3) / 6);
        out.fx.push({ key: "gap", cw: 600, ch: 160, draw: (p) => fxGap(p), x: (x0 + x1) / 2, y: 0.16, z: 0.05, w: w * u, h: w * u * 0.27, face: true });
      }
      break;
    }
    case 13: case 14: {
      const rate = id === 13 ? 0.7 + 0.8 * smooth((f - F.crackling) / 20) + 0.3 * smooth((f - F.loud) / 10) : 1.8;
      colony(id, cam, out, f, rate);
      if (id === 14 || f >= K.cut13b) {
        const hull: V3 = [S.COL[0] + 1.5, S.SURF_Y - 0.05, S.COL[2] - 4];
        out.fx.push({ key: "hull", cw: 1000, ch: 260, draw: (p) => hullBelow(p), x: hull[0], y: hull[1], z: hull[2], w: 7, h: 1.8, flat: true, rot: 0.2 });
        const broken = id === 14 ? 1 : smooth((f - (F.sonar - 12)) / 12);
        for (const p0 of S.PINGS) {
          const u = (f - p0) / 70;
          if (u < 0 || u >= 1) continue;
          const r = 0.5 + 13 * u, bq = q(broken, 4), uq = q(u, 20);
          out.fx.push({ key: `ping|${uq}|${bq}`, cw: 800, ch: 400, draw: (p) => fxPing(p, uq, bq), x: hull[0], y: hull[1] - r * 0.47, z: hull[2], w: 2.1 * r, h: 1.05 * r, soft: true, face: true });
        }
      }
      if (id === 14) {
        const p = S.subAt(f);
        animal(id, cam, out, "sub", p, [1, 0], "SUB", (pn, light) => sub(pn, light), () => [1600, 500, 1], 1);
      }
      break;
    }
    case 15: {
      const r = shrimpCard(id, cam, out, S.HERO, { open: 0, flex: claw.flex, eyes: blinkE("smug"), mouth: "smirk", brow: -0.4 });
      const tip = clawTip(S.HERO, claw.flex, r.sx, r.lx, r.lz);
      glow(out, [tip[0], tip[1], tip[2] + 0.02], 0.12 * claw.glow + 0.006 * Math.sin(f * 1.6) * claw.glow, heat(0.85, 1.0));
      burst(out, f, F.sunGun, [tip[0], tip[1], tip[2] + 0.03], 0.3, "#fff3b0", 9);
      const sp: V3 = [S.COL[0] - 1.0 + 0.012 * (f - 2209), 1.2, S.COL[2] - 2.0];
      animal(id, cam, out, "sub", sp, [1, 0], "SUB", (pn, light) => sub(pn, light), () => [1600, 500, 1], 1);
      for (let i = 0; i < 10; i++) { const m = COLONY[i * 4]; shrimpCard(id, cam, out, [m.x, 0, m.z], { open: 0, eyes: "lid" }, 1.4, [m.mirror ? -1 : 1, 0], false); }
      break;
    }
    case 16: {
      const Y = S.YOU_AT;
      if (f < K.cut16b) {
        out.places.push(person(cam, 13, YOU, "you", Y, { mode: "stand", expr: "smile", look: 0, blink: lidAt(t, 13), wave: 0 }));
      } else if (f < K.cut16c) {
        out.places.push(person(cam, 13, YOU, "you", Y, { mode: "stand", expr: "nervous", look: 0, blink: 0, wave: 0 }));
        const k = smooth((f - K.cut16b - 3) / 10), kq = q(k, 12);
        out.fx.push({ key: `snapHand|${kq}`, cw: 800, ch: 800, draw: (p) => snapHand(p, kq, -2.1), x: Y[0] + 0.3, y: 1.55, z: Y[2] + 0.5, w: 0.22, h: 0.22, face: true });
      } else {
        out.places.push(person(cam, 13, YOU, "you", Y, { mode: "stand", expr: "nervous", look: -1, blink: lidAt(t, 13), headTilt: -4 }));
      }
      blob(out, Y[0], 0, Y[2], 0.55, 0.3);
      break;
    }
  }
  return out;
};
export { FPS };
