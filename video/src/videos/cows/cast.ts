// Our cast as lit flat cards in the colony: street cows (yaw-only billboards, side body, head turned to the lens or
// in profile), the narrator in his tinfoil cap, and Mum. Each frame every card asks the pool for a drawing (key + draw),
// so identical drawings share one canvas. Effects (eye close-up, steam, top-view cows, contact shadows) are unlit cards.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxPuff, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { cow, cowTop, cowEyeECU, CowOpts, CowEyes, COW_W, COW_H, COW_SOLE } from "./cowtoon";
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
export const SUC = 0.0022; // cows: 1200 design units = 2.64 m nose to tail
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
export const COW_GEO = (() => { const g = new THREE.PlaneGeometry(COW_W * SUC, COW_H * SUC); g.translate(0, (COW_SOLE - COW_H / 2) * SUC, 0); return g; })();
/** where the drawn front head sits on the cow card, relative to the card origin (metres; +x = card right) */
export const COW_HEAD_DX = (985 - COW_W / 2) * SUC, COW_HEAD_DY = (COW_SOLE - 370) * SUC;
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "cow"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; face?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tmp = new THREE.Vector3();
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const tierCow = (d: number): [number, number, number] =>
  d < 2.4 ? [2400, 1800, 2.0] : d < 5 ? [1560, 1170, 1.3] : d < 12 ? [840, 630, 0.7] : [420, 315, 0.35];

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

// ---------------- cows ----------------
/** card yaw frozen per shot (faces the shot's mean lens position) so a cow never slides during a camera glide */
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
type CowSpec = { i: number; coat: number; face: [number, number]; o: CowOpts; head?: V3; at?: V3; y?: number; noBlob?: boolean };
/** place a cow card: `face` = world direction the body faces; `head` pins the drawn front head to a world point */
const cowCard = (id: number, cam: CamInfo, t: number, c: CowSpec, out: Stage) => {
  // card local +x for yaw a is (cos a, 0, -sin a); mirror when the facing points the other way
  const guess = c.at ?? c.head!;
  const yaw = shotYaw(id, guess[0], guess[2]);
  const lx = Math.cos(yaw), lz = -Math.sin(yaw), mirror = c.face[0] * lx + c.face[1] * lz < 0, sx = mirror ? -1 : 1;
  let x: number, z: number, y = c.y ?? 0;
  if (c.head) { x = c.head[0] - sx * lx * COW_HEAD_DX; z = c.head[2] - sx * lz * COW_HEAD_DX; y = c.head[1] - COW_HEAD_DY; }
  else { x = c.at![0]; z = c.at![2]; }
  const d = cam.pos.distanceTo(tmp.set(x + sx * lx * COW_HEAD_DX, y + COW_HEAD_DY, z + sx * lz * COW_HEAD_DX));
  const [w, h, k] = tierCow(d);
  const light = light2D(cam, mirror);
  const lid = lidAt(t, c.i + 300);
  const eyes: CowEyes = lid >= 0.5 && (c.o.eyes ?? "lid") !== "wink" ? "shut" : (c.o.eyes ?? "lid");
  const o: CowOpts = { tail: q(0.6 * Math.sin(t * 1.4 + c.i * 2.1), 6), seed: c.i, coat: c.coat, ...c.o, eyes, light };
  out.places.push({ key: `C|${fkey(o)}`, geo: "cow", x, y, z, yaw, mirror, draw: (p) => cow(p, o), size: [w, h, k] });
  if (!c.noBlob) blob(out, x, y, z, 1.9, 1, 1.5);
  return { x, y, z, sx, lx, lz };
};
const chewJaw = (t: number, rate = 1.6) => q(Math.sin(t * rate * Math.PI * 2), 8);
const mooOpen = (f: number, f0: number, len = 22) => f >= f0 - 2 && f < f0 + len;

/** the gate cow (shots 1-6, 8-9): head pinned at GATE_HEAD, body along the street facing +z */
const gateCow = (id: number, f: number, cam: CamInfo, out: Stage, o: CowOpts, face: [number, number] = [0, 1]) =>
  cowCard(id, cam, f / FPS, { i: 1, coat: 0, face, head: S.GATE_HEAD, o }, out);

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS, s = SHOTS[id - 1];
  LNAME = s.light; SUN = cam.sun.clone().normalize();
  switch (id) {
    case 1: gateCow(id, f, cam, out, { head: "front", eyes: "lid", jaw: chewJaw(t) }); break;
    case 2:
      cowCard(id, cam, t, { i: 2, coat: 1, face: [1, 0.2], at: S.SIGNAL_COW, o: { head: "front", eyes: "lid" } }, out);
      cowCard(id, cam, t, { i: 5, coat: 2, face: [0, 1], at: [-2.5, 0, 10], o: { head: "front" } }, out);
      cowCard(id, cam, t, { i: 6, coat: 3, face: [0, -1], at: [2.0, 0, -20], o: { head: "side" } }, out);
      break;
    case 3:
      if (f < 293) cowCard(id, cam, t, { i: 3, coat: 2, face: [1, 0], at: S.GULLY_COW, o: { head: "front", eyes: "lid" } }, out);
      else gateCow(id, f, cam, out, { head: "front", eyes: f >= F.staring - 2 ? "squint" : "lid", jaw: f < F.staring ? chewJaw(t) : 0 });
      break;
    case 4:
      gateCow(id, f, cam, out, { head: "front", eyes: "lid", jaw: chewJaw(t) });
      if (f >= F.eyeCut) {
        // the eye ECU card, between the lens and the head
        const d = tmp.set(cam.pos.x - S.EYE_AT[0], cam.pos.y - S.EYE_AT[1], cam.pos.z - S.EYE_AT[2]).normalize();
        out.fx.push({ key: "cowEye", cw: 1000, ch: 1000, draw: (p) => cowEyeECU(p, 0), x: S.EYE_AT[0] + d.x * 0.35, y: S.EYE_AT[1] + d.y * 0.35, z: S.EYE_AT[2] + d.z * 0.35, w: 0.72, h: 0.72 });
      }
      break;
    case 5: {
      const on = f >= F.moo1 - 2 && Math.floor((f - F.moo1) / 5) % 2 === 0 ? 1 : 0;
      gateCow(id, f, cam, out, { head: "front", eyes: f >= 734 ? "lid" : "open", mouth: mooOpen(f, F.moo1) ? "moo" : "shut", tag: on, look: f >= 734 && f < F.moo1 ? -1 : 0 });
      break;
    }
    case 6: {
      const c = gateCow(id, f, cam, out, { head: "front", eyes: f >= F.processing - 2 ? "squint" : "lid", mouth: "chew", jaw: chewJaw(t, f >= F.processing ? 3.2 : 1.6) });
      if (f >= F.processing - 6) for (let k = 0; k < 3; k++) {
        const u = ((t - F.processing / FPS + k * 0.35) % 1.05) / 1.05;
        if (u < 0) continue;
        const hx = S.GATE_HEAD[0] + (k - 1) * 0.16, hy = S.GATE_HEAD[1] + 0.42 + 0.5 * u;
        out.fx.push({ key: `puff${q(u, 20)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, q(u, 20)), x: hx, y: hy, z: S.GATE_HEAD[2] - 0.1, w: 0.55 + 0.4 * u, h: 0.55 + 0.4 * u, soft: true });
      }
      void c;
      break;
    }
    case 7: {
      if (f < F.sat) {
        // satellite view: 11 cows, most lined up north-south, two off the axis
        const spots: [number, number, number][] = [[-4.2, -7.5, 0], [-1.4, -6.2, Math.PI], [1.6, -8.4, 0.08], [4.4, -6.6, 0], [-3.0, -1.2, Math.PI + 0.05], [0.2, 0.4, 0],
          [3.2, -0.6, 0.06], [-4.4, 5.6, Math.PI], [-1.2, 6.8, 1.25], [1.9, 5.0, Math.PI], [4.6, 7.4, 2.3], [5.2, 2.2, Math.PI + 0.04]];
        spots.forEach(([dx, dz, r], i) => out.fx.push({ key: `cowTop${i % 5}`, cw: 400, ch: 800, draw: (p) => cowTop(p, i % 5, i), x: S.FIELD[0] + dx, y: 0.03 + i * 0.001, z: S.FIELD[2] + dz, w: 1.3, h: 2.6, flat: true, rot: r }));
      } else {
        for (const [i, dx, dz, coat] of [[11, -0.6, 4.6, 0], [12, -2.2, 3.0, 2], [13, 1.6, 3.4, 1]] as const)
          cowCard(id, cam, t, { i, coat, face: [0, -1], at: [S.FIELD[0] + dx, 0, S.FIELD[2] + dz], o: { head: "front", eyes: "open" } }, out);
      }
      break;
    }
    case 8: {
      gateCow(id, f, cam, out, { head: "side", eyes: f >= F.whisper ? "squint" : "lid" }, [1, 0]);
      const lean = smooth((f - 1360) / 20) * 0.35;
      out.places.push(person(cam, { i: 11, o: NARRATOR, okey: "narr" }, S.NARR_GATE[0], 0, S.NARR_GATE[2], true, false, {},
        { mode: "push", pose: q(lean, 20), expr: f >= F.whisper - 2 ? "whistle" : "nervous", blink: lidAt(t, 11) }));
      blob(out, S.NARR_GATE[0], 0, S.NARR_GATE[2]);
      break;
    }
    case 9: gateCow(id, f, cam, out, { head: "front", eyes: mooOpen(f, F.moo2, 26) ? "open" : "lid", mouth: mooOpen(f, F.moo2, 26) ? "moo" : "shut" }); break;
    case 10: {
      const n = f < F.unlucky ? 1 : 5;
      for (let i = 0; i < n; i++) {
        const [x, , z] = S.FIVE[i], face: [number, number] = [hh(i, 3) < 0.5 ? -1 : 1, 0.4 * (hh(i, 4) - 0.5)];
        cowCard(id, cam, t, { i: 20 + i, coat: [0, 2, 1, 4, 3][i], face, at: [x, 0, z], o: { head: "front", eyes: "lid", jaw: i % 2 ? chewJaw(t + i) : 0 } }, out);
      }
      break;
    }
    case 11:
      out.places.push(person(cam, { i: 12, o: MUM, okey: "mum" }, S.DOOR[0] - 0.35, 0.32, S.DOOR[2], false, false,
        { mode: "stand", expr: "smile_closed", prop: "plate", blink: lidAt(t, 12) }, {}));
      blob(out, S.DOOR[0] - 0.35, 0.32, S.DOOR[2]);
      break;
    case 12: {
      const turned = f >= F.turn + 12;
      const swap = [(F.turn + 12) / FPS];
      out.places.push(person(cam, { i: 11, o: NARRATOR, okey: "narr" }, S.NARR_PORCH[0], 0, S.NARR_PORCH[2], !turned, true,
        { mode: "stand", expr: f >= 1905 ? "stern" : "neutral", look: 0, blink: lidAt(t, 11, swap) }, { mode: "stand", expr: "neutral", blink: lidAt(t, 11, swap) }));
      blob(out, S.NARR_PORCH[0], 0, S.NARR_PORCH[2]);
      break;
    }
    case 13: case 14: {
      out.places.push(person(cam, { i: 11, o: NARRATOR, okey: "narr" }, S.NARR_ROOM[0], 0, S.NARR_ROOM[2], true, true, {},
        { mode: "push", pose: 0.12, expr: "whistle", blink: lidAt(t, 11) }));
      blob(out, S.NARR_ROOM[0], 0, S.NARR_ROOM[2]);
      if (id === 14 && f >= F.window) {
        const rise = smooth((f - F.window) / 16), eyes: CowEyes = f >= F.wink && f < F.wink + 16 ? "wink" : "lid";
        const head: V3 = [S.WIN_HEAD[0], S.WIN_HEAD[1] - 0.75 * (1 - rise), S.WIN_HEAD[2]];
        cowCard(id, cam, t, { i: 30, coat: 0, face: [1, 0], head, noBlob: true, o: { head: "front", eyes, mouth: mooOpen(f, F.moo3, 20) ? "moo" : "chew", jaw: f < F.moo3 - 2 ? chewJaw(t) : 0 } }, out);
      }
      break;
    }
  }
  return out;
};
export { FPS };
