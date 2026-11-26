// Our cast as lit flat cards in the bush: the wombat (yaw-only billboard, side body, head turned to the lens or in
// profile; a rear view; x-ray cards), a scientist, and "you" with an ice cream. Each frame every card asks the pool for a drawing (key + draw),
// so identical drawings share one canvas. Effects (x-rays, pop bursts, contact shadows) are unlit cards; the cubes are real 3D solids (world.ts).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxBurst, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { wombat, wombatRear, wombatXray, WOpts, WEyes, W_W, W_H, W_SOLE } from "./wombattoon";
import * as S from "./story";
import { FPS, SHOTS, V3, F, clamp01, smooth, camAt } from "./story";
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
const SUW = S.SUW; // wombat: 1000 design units = 1.1 m
export const W_GEO = (() => { const g = new THREE.PlaneGeometry(W_W * SUW, W_H * SUW); g.translate(0, (W_SOLE - W_H / 2) * SUW, 0); return g; })();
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "wombat"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; face?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };
/** 3D solids posed per frame by world.ts: poop cubes and the round-poop ball */
export type Solid = { kind: "cube" | "ball"; x: number; y: number; z: number; s?: number; rx?: number; ry?: number; rz?: number };
export type Stage = { places: Place[]; fx: FxPlace[]; solids: Solid[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const tierW = (d: number): [number, number, number] =>
  d < 1.3 ? [2000, 1400, 2.0] : d < 2.6 ? [1400, 980, 1.4] : d < 6 ? [800, 560, 0.8] : [400, 280, 0.4];

let SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
let LNAME: "day" | "golden" = "day";
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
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
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1, wide = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc * wide, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc * wide, h: 0.4 * sc * wide, flat: true, rot });
};

// ---------------- people ----------------
export const NARRATOR: Outfit = { jacket: "#e0b64a", pants: "#3b4a6b", boots: "#5a3b2a", hat: "foil", skin: "#e0aa7a" };
export const MUM: Outfit = { jacket: "#c2456a", pants: "#3b3f52", boots: "#7a4f33", hat: "hair", hair: "#2a1d1a", bun: "#2a1d1a", dress: "#e07b2f", skin: "#c99067" };
type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, side: boolean, mirror: boolean, fo: FrontOpts, so: SideOpts, yaw?: number): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.5, z));
  const [w, h, k] = tier(d);
  const light = light2D(cam, side && mirror), seed = who.i;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return { key, x, y, z, mirror: side && mirror, yaw, draw: (p) => (side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)), size: [w, h, k] };
};

// ---------------- the wombat ----------------
/** card yaw frozen per shot (faces the shot's mean lens position) so the wombat never slides during a camera glide */
const yawCache = new Map<string, number>();
const shotYaw = (id: number, x: number, z: number) => {
  const k = `${id}|${x.toFixed(2)}|${z.toFixed(2)}`;
  let v = yawCache.get(k);
  if (v === undefined) {
    const s = SHOTS[id - 1];
    let sx = 0, sz = 0;
    for (let f = s.a; f < s.b; f += 4) { const c = camAt(id, f); const dx = c.pos[0] - x, dz = c.pos[2] - z, n = Math.hypot(dx, dz) || 1; sx += dx / n; sz += dz / n; }
    v = Math.atan2(sx, sz);
    yawCache.set(k, v);
  }
  return v;
};
type WSpec = { at: V3; face?: [number, number]; o: WOpts; view?: "side" | "rear"; noBlob?: boolean; yawKey?: V3 };
type WPose = { x: number; y: number; z: number; sx: number; lx: number; lz: number; rump: V3; head: V3 };
/** place the wombat card at `at` (soles), body facing world direction `face` */
const wombatCard = (id: number, cam: CamInfo, t: number, c: WSpec, out: Stage): WPose => {
  const g = c.yawKey ?? c.at, yaw = shotYaw(id, g[0], g[2]);
  const face = c.face ?? [1, 0];
  const lx = Math.cos(yaw), lz = -Math.sin(yaw), mirror = c.view !== "rear" && face[0] * lx + face[1] * lz < 0, sx = mirror ? -1 : 1;
  const [x, y, z] = c.at;
  const head: V3 = [x + sx * lx * S.W_HEAD_DX, y + S.W_HEAD_DY, z + sx * lz * S.W_HEAD_DX];
  const rump: V3 = [x + sx * lx * S.W_RUMP_DX, y + S.W_RUMP_DY, z + sx * lz * S.W_RUMP_DX];
  const d = cam.pos.distanceTo(tmp.set(...head));
  const [w, h, k] = tierW(d);
  const light = light2D(cam, mirror);
  const lid = lidAt(t, 301);
  const base = c.o.eyes ?? "lid";
  const eyes: WEyes = lid >= 0.5 && base !== "strain" && base !== "shut" ? "shut" : base;
  const o: WOpts = { seed: 1, ...c.o, eyes, light };
  const rear = c.view === "rear";
  out.places.push({ key: `${rear ? "WR" : "W"}|${fkey(o)}`, geo: "wombat", x, y, z, yaw, mirror, draw: (p) => (rear ? wombatRear(p, o) : wombat(p, o)), size: [w, h, k] });
  if (!c.noBlob) blob(out, x, y, z, 0.62, 1, 1.7);
  return { x, y, z, sx, lx, lz, rump, head };
};
/** the wombat as an x-ray card (unlit, yaw-faces the lens) */
const xray = (out: Stage, at: V3, mode: "factory" | "geometry", t: number) => {
  const tq = q(t % 4, 15);
  out.fx.push({ key: `xray|${mode}|${tq}`, cw: 1400, ch: 980, draw: (p) => { p.g.setTransform(1.4, 0, 0, 1.4, 0, 0); wombatXray(p, mode, tq); },
    x: at[0], y: at[1] + (W_SOLE - W_H / 2) * SUW, z: at[2], w: W_W * SUW, h: W_H * SUW, face: true });
  blob(out, at[0], at[1], at[2], 0.62, 1, 1.7);
};
/** a little pop burst where a cube appears */
const pop = (out: Stage, f: number, f0: number, at: V3, size = 0.22) => {
  const u = (f - f0) / 8;
  if (u < 0 || u >= 1) return;
  out.fx.push({ key: `burst${q(u, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 16), "#fff3b0", 8, 30, 200), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
const C2 = S.CUBE / 2;
const cube = (out: Stage, x: number, y: number, z: number, ry = 0, s = 1, rx = 0, rz = 0) => out.solids.push({ kind: "cube", x, y, z, ry, s, rx, rz });
/** a cube that pops into existence at f0 (scale 0.4 -> 1.08 -> 1 over 5 f) */
const popIn = (f: number, f0: number) => (f < f0 ? 0 : f - f0 >= 5 ? 1 : [0.4, 0.8, 1.08, 1.04, 1.0][f - f0]);
const hrand = (i: number, k: number) => hh(i, k);
/** cubes resting on the main rock (n = how many) */
const rockCubes = (out: Stage, n: number) => {
  const spots: [number, number, number, number][] = [[0, 0, 0, 0.4], [0.13, 0, 0.03, -0.3], [0.06, 1, 0.0, 0.9], [-0.12, 0, -0.06, 0.15]];
  for (let i = 0; i < n; i++) { const [dx, lv, dz, ry] = spots[i]; cube(out, S.ROCK[0] + dx, S.ROCK_TOP + C2 + lv * S.CUBE, S.ROCK[2] + dz, ry); }
};
/** the four cubes dropped behind the wombat in shot 2 (land positions) */
// flicker fix: these cubes used to sit right in the wombat card's plane (z +-2.5 cm), so the flat card sliced through
// them and the cut flickered as they fell and turned. They now land 14 cm behind the card (it hides them where the
// body overlaps), and the pop bursts sit 18 cm in front of it instead of z-fighting with it.
const BEHIND = -0.14, AHEAD = 0.18;
const dropAt = (i: number): V3 => [S.W_HOME[0] + S.W_RUMP_DX - 0.06 - i * 0.095, C2, S.W_HOME[2] + BEHIND + 0.04 * (hrand(i, 2) - 0.5)];
const dropped = (out: Stage, f: number, live: boolean) => {
  for (let i = 0; i < 4; i++) {
    const f0 = S.F.pops[i];
    if (live && f < f0) continue;
    const [x, , z] = dropAt(i), ry = 0.6 * (hrand(i, 5) - 0.5);
    if (live && f < f0 + 7) {
      const u = (f - f0) / 7, y0 = S.W_RUMP_DY - 0.02;
      cube(out, x + 0.04 * (1 - u), C2 + (y0 - C2) * (1 - u * u), z, ry + 0.8 * (1 - u), popIn(f, f0), 0.5 * (1 - u));
    } else cube(out, x, C2, z, ry);
  }
};
const squatPulse = (f: number, beats: number[], len = 7) => { let s = 0; for (const b of beats) { const u = (f - b + 3) / len; if (u >= 0 && u < 1) s = Math.max(s, Math.sin(u * Math.PI)); } return q(s * 0.6, 10); };
const terrCubes = (out: Stage, f: number, live: boolean) => {
  let n = 0;
  S.TERR.forEach(([x, z, top, k], i) => {
    for (let j = 0; j < k; j++, n++) {
      const f0 = S.F.terr + 4 + n * 3;
      if (live && f < f0) continue;
      const at: V3 = [x + (j - (k - 1) / 2) * 0.1, top + C2, z + 0.02 * j];
      cube(out, at[0], at[1], at[2], hrand(i * 7 + j, 3) * 2, live ? popIn(f, f0) : 1);
      if (live) pop(out, f, f0, [at[0], at[1] + 0.06, at[2]], 0.5);
    }
  });
};
const logCube = (out: Stage, f: number, live: boolean) => {
  const at: V3 = [S.LOG_W[0] + S.W_RUMP_DX + 0.02, S.LOG_TOP + C2, S.LOG[2] + 0.02];
  if (live && f < S.F.mark) return;
  cube(out, at[0], at[1], at[2], 0.35, live ? popIn(f, S.F.mark) : 1);
  if (live) pop(out, f, S.F.mark, [at[0], at[1] + 0.05, at[2]]);
};
/** the slope test: height of the wedge's top surface at world x */
const slopeY = (x: number) => S.SLOPE_HI + (S.SLOPE_LO - S.SLOPE_HI) * clamp01((x - (S.SLOPE[0] - S.SLOPE_HX)) / (2 * S.SLOPE_HX));
const SLOPE_A = Math.atan((S.SLOPE_HI - S.SLOPE_LO) / (2 * S.SLOPE_HX));
/** the ball's x along the slope over time (rolls down, then across the ground, slowing) */
const ballX = (f: number) => {
  const x0 = S.SLOPE[0] - S.SLOPE_HX + 0.12, x1 = S.SLOPE[0] + S.SLOPE_HX, x2 = x1 + 2.2;
  if (f < S.F.ball + 8) return x0;
  if (f < S.F.rollOff) { const u = (f - S.F.ball - 8) / (S.F.rollOff - S.F.ball - 8); return x0 + (x1 - x0) * u * u; }
  const u = clamp01((f - S.F.rollOff) / 45); return x1 + (x2 - x1) * (1 - (1 - u) ** 2);
};
const BALL_R = 0.05;

// ---------------- people ----------------
export const SCIENTIST: Outfit = { jacket: "#f3f1ea", pants: "#3b4a6b", boots: "#4a3a3a", hat: "hair", hair: "#6a4a3a", skin: "#e0aa7a" };
export const YOU: Outfit = { jacket: "#4f8fd0", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#2a1d1a", skin: "#c99067" };

const H = S.headOf(S.W_HOME);
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], solids: [] }, t = f / FPS, s = SHOTS[id - 1];
  LNAME = s.light; SUN = cam.sun.clone().normalize();
  const home = (o: WOpts, view?: "side" | "rear") => wombatCard(id, cam, t, { at: S.W_HOME, o, view }, out);
  switch (id) {
    case 1:
      if (f < F.rockCut) home({ eyes: "strain", mouth: "grit", squat: q(0.5 + 0.2 * Math.sin(t * 9), 10), sweat: q((t * 1.5) % 1, 6) });
      rockCubes(out, 1);
      break;
    case 2: {
      rockCubes(out, 2);
      if (f < F.sideCut) {
        const u = smooth((f - 140) / (F.walkEnd - 140));
        const a: V3 = [S.HOLE[0] - 0.05, 0, S.HOLE[2] - 0.2], at: V3 = [a[0] + (S.W_HOME[0] - a[0]) * u, 0, a[2] + (S.W_HOME[2] - a[2]) * u];
        const walking = u > 0 && u < 1;
        wombatCard(id, cam, t, { at, face: [S.W_HOME[0] - a[0], S.W_HOME[2] - a[2]], yawKey: S.W_HOME, o: { eyes: f > F.walkEnd ? "lid" : "open", walk: walking ? 1 : 0, phase: q((t * 2.2) % 1, 12) } }, out);
      } else {
        home({ head: "side", eyes: "lid", squat: squatPulse(f, F.pops) });
        dropped(out, f, true);
        F.pops.forEach((p0, i) => { const [x] = dropAt(i); pop(out, f, p0, [x + 0.04, S.W_RUMP_DY, S.W_HOME[2] + AHEAD], 0.2); });
      }
      break;
    }
    case 3: {
      home({ eyes: f >= F.drop + 4 ? "squint" : "lid", look: 1, lookY: f < F.drop ? -0.6 : 0.8, mouth: "flat" });
      const [fx0, fy0, fz0] = S.FLOAT_AT;
      if (f < F.drop) cube(out, fx0, fy0 + 0.02 * Math.sin(t * 3.2), fz0, t * 1.6, popIn(f, F.float0), 0.35, 0.25);
      else { const u = clamp01((f - F.drop) / 7); cube(out, fx0, fy0 + (C2 - fy0) * u * u, fz0, F.drop / FPS * 1.6 + 0.3 * u, 1, 0.35 * (1 - u), 0.25 * (1 - u)); }
      if (f < F.drop) pop(out, f, F.float0, [fx0, fy0, fz0], 0.18);
      dropped(out, f, false);
      break;
    }
    case 4:
      rockCubes(out, 3);
      if (f < F.xray) { home({ eyes: "lid", look: -1, mouth: "flat" }, f >= F.rearCut ? "rear" : undefined); dropped(out, f, false); }
      else { xray(out, S.W_HOME, "factory", t); dropped(out, f, false); }
      break;
    case 5:
      rockCubes(out, 3); dropped(out, f, false);
      home({ head: f < F.sci ? "side" : "front", eyes: f >= F.weird ? "squint" : "lid", look: f >= F.sci ? 1 : 0 });
      if (f >= F.sci) {
        const shock = f >= F.sciShock;
        out.places.push({ ...person(cam, { i: 12, o: SCIENTIST, okey: "sci" }, S.SCI[0], 0, S.SCI[2], false, false,
          { mode: "stand", expr: shock ? "shock" : "neutral", look: -1, blink: lidAt(t, 12), tilt: shock ? 0 : 0.06, headTilt: -0.08 }, {}), scale: 0.82 });
        blob(out, S.SCI[0], 0, S.SCI[2], 0.82);
      }
      break;
    case 6: break; // the gut is posed in world.ts
    case 7:
      if (f < F.dept0) {
        const licks = Math.floor((f - F.you) / 14) % 2 === 0;
        out.places.push(person(cam, { i: 13, o: YOU, okey: "you" }, S.ROOM[0], 0, S.ROOM[2], false, false,
          { mode: "stand", expr: licks ? "lick" : "smile_closed", prop: "icecream", blink: lidAt(t, 13) }, {}));
        blob(out, S.ROOM[0], 0, S.ROOM[2]);
      } else { xray(out, S.W_HOME, "geometry", t); rockCubes(out, 3); dropped(out, f, false); }
      break;
    case 8:
      rockCubes(out, 3); dropped(out, f, false);
      if (f < F.logCut) home({ eyes: "lid", look: 1, lookY: 0.9, mouth: "shut" });
      else if (f < F.terr) {
        wombatCard(id, cam, t, { at: S.LOG_W, o: { head: "front", eyes: f >= F.mark ? "smug" : "lid", mouth: f >= F.mark ? "smirk" : "shut", squat: squatPulse(f, [F.mark]) } }, out);
        logCube(out, f, true);
      } else {
        home({ head: "side", eyes: "lid" });
        logCube(out, f, false);
        terrCubes(out, f, true);
      }
      break;
    case 9: {
      if (f >= F.ball - 1 && ballX(f) < S.SLOPE[0] + S.SLOPE_HX + 2.1) {
        const x = ballX(f), onSlope = x <= S.SLOPE[0] + S.SLOPE_HX;
        const y = onSlope ? slopeY(x) + BALL_R / Math.cos(SLOPE_A) : BALL_R;
        out.solids.push({ kind: "ball", x, y, z: S.SLOPE[2] + 0.02, s: popIn(f, F.ball), rz: -(x - S.SLOPE[0]) / BALL_R });
        if (f < F.ball + 8) pop(out, f, F.ball, [x, y + 0.04, S.SLOPE[2]], 0.18);
      }
      if (f >= F.cubeOn) {
        const x = S.SLOPE[0] - S.SLOPE_HX + 0.2, y = slopeY(x) + C2 / Math.cos(SLOPE_A);
        cube(out, x, y, S.SLOPE[2], 0, popIn(f, F.cubeOn), 0, -SLOPE_A);
        pop(out, f, F.cubeOn, [x, y + 0.04, S.SLOPE[2]], 0.18);
        if (f >= F.easily - 2 && f < F.easily + 20) out.fx.push({ key: `burst${q((f - F.easily + 2) / 22, 16)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q((f - F.easily + 2) / 22, 16), "#ffe27a", 10, 40, 230), x, y: y + 0.05, z: S.SLOPE[2] + 0.05, w: 0.32, h: 0.32, soft: true });
      }
      break;
    }
    case 10: {
      const look = f < F.pause ? 0 : f < F.pause + 16 ? -1 : f < F.pause + 32 ? 1 : 0;
      home({ eyes: f < F.pause ? "smug" : "lid", look, mouth: f < F.pause ? "smirk" : "flat" });
      rockCubes(out, 3); dropped(out, f, false);
      break;
    }
    case 11:
      for (let i = 0; i < 7; i++) cube(out, S.STACK[0] + 0.008 * (hrand(i, 1) - 0.5), C2 + i * S.CUBE, S.STACK[2] + 0.008 * (hrand(i, 2) - 0.5), 0.12 * (hrand(i, 3) - 0.5) + 0.3);
      wombatCard(id, cam, t, { at: S.STACK_W, face: [1, 0], o: { head: "front", eyes: "smug", mouth: "smirk", look: -1 } }, out);
      break;
    case 12: case 13: {
      const w = wombatCard(id, cam, t, { at: S.TOP_W, face: [1, 0], noBlob: false,
        o: id === 12 ? { head: "side", eyes: "lid" } : { head: "front", eyes: "lid", mouth: "flat", squat: squatPulse(f, [F.lastPop]) } }, out);
      // the "factory": a row of cube stacks in front of the mound, a new column every few frames on "factory"
      const cols = 9;
      for (let c = 0; c < cols; c++) {
        const x = -1.3 + c * 0.32, z = 1.75 + 0.06 * Math.sin(c * 1.7), hgt = 1 + ((c * 5) % 4);
        const f0 = c < 5 ? -1 : F.factory + (c - 5) * 7;
        for (let k = 0; k < hgt; k++) {
          const fk = f0 < 0 ? -1 : f0 + k * 2;
          if (fk >= 0 && f < fk) continue;
          cube(out, x, C2 + k * S.CUBE, z, 0.2 * (hrand(c * 9 + k, 4) - 0.5) + 0.2, fk >= 0 ? popIn(f, fk) : 1);
          if (fk >= 0 && k === hgt - 1) pop(out, f, fk, [x, C2 + k * S.CUBE + 0.06, z], 0.4);
        }
      }
      if (id === 13 && f >= F.lastPop) {
        const [rx, , rz] = w.rump, gy = S.TOP_W[1] - 0.02;
        const u = clamp01((f - F.lastPop) / 6);
        cube(out, rx - 0.08, gy + C2 + (S.W_RUMP_DY - C2) * (1 - u * u), rz + BEHIND, 0.3, popIn(f, F.lastPop));
        pop(out, f, F.lastPop, [rx - 0.06, S.TOP_W[1] + S.W_RUMP_DY, rz + AHEAD], 0.2);
      }
      break;
    }
  }
  void H;
  return out;
};
export { FPS };
