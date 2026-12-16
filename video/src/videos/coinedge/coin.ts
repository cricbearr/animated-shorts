// The hero prop of "Why He Wrote on the Edge of Every Coin": a chunky silver coin with a real 3D rim. Our own design
// (a sun face in a ring of beads, no real currency). Local space: the faces look along +-z, the rim runs round z, so a
// coin lying flat is pitched -90 degrees and its spin is a turn about its own z.
//   kind "plain"  a smooth rim: a cut leaves another smooth bit, nothing shows
//   kind "edge"   four arcs of raised ridges between four plaques of letters: DO NOT / SHAVE / THIS / COIN
//   cut           a chord shaved off the rim (angle range, progress 0..1): its flat, bald face is bright bare metal
//   stamped       the arc of the rim (degrees, local) that already went through the edging wheel (ridges + letters
//                 only exist inside it)
import * as THREE from "three";
import { ctex } from "./paint";
import { NOINK } from "./ink";
import { Pen } from "./toon";
import { txt } from "./ftoon";
import { drawMascot } from "../../shared/mascot";

export type CoinKind = "plain" | "edge";
export type CoinFace = "sun" | "kc" | "button";
export type CoinPlace = {
  at: [number, number, number]; r: number; t: number; kind: CoinKind; face?: CoinFace;
  /** world orientation: yaw (about y), pitch (about x), then the spin about the coin's own axis (radians) */
  yaw?: number; pitch?: number; roll?: number; spin?: number;
  cut?: { c: number; hw: number; k: number }; /** more finished cuts (a coin shaved all round) */ cuts?: { c: number; hw: number }[]; stamped?: [number, number]; noShadow?: boolean;
};
const D = Math.PI / 180;
export const WORDS4 = ["DO NOT", "SHAVE", "THIS", "COIN"];
/** the rim layout: four sectors of 90 degrees, each 54 degrees of ridges + 36 degrees of letters (centred on 45 + 90 k) */
const LET = 18;                                   // half width of a letter plaque
const PITCH = 3;                                  // one ridge every 3 degrees
const inLetters = (deg: number) => { const m = (((deg % 90) + 90) % 90) - 45; return Math.abs(m) < LET; };

const faceTex = () => ctex("ceFace", 1024, 1024, (g) => {
  const p = new Pen(g); p.ol = 14;
  g.fillStyle = "#e2eaf3"; g.fillRect(0, 0, 1024, 1024);
  p.ell(512, 512, 500, 500, "#eef3f9", 0); p.ell(512, 512, 470, 470, null, 20); p.ell(512, 512, 400, 400, "#ccd8e6", 10);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; p.ell(512 + 435 * Math.cos(a), 512 + 435 * Math.sin(a), 15, 15, "#ffffff", 5); }
  // a smiling sun: wavy rays and a round face
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = 0.16;
    p.poly([[512 + 205 * Math.cos(a - n), 512 + 205 * Math.sin(a - n)], [512 + (i % 2 ? 300 : 360) * c, 512 + (i % 2 ? 300 : 360) * s], [512 + 205 * Math.cos(a + n), 512 + 205 * Math.sin(a + n)]], "#ffffff", 12); }
  p.ell(512, 512, 205, 205, "#ffffff", 16);
  for (const s of [-1, 1]) { p.ell(512 + s * 72, 480, 17, 26, "#2a2438", 0); p.stroke([[512 + s * 108, 424], [512 + s * 46, 414]], 13); }
  p.arc(512, 520, 92, 76, 20, 160, 15);
  // a soft diagonal shine
  g.save(); g.beginPath(); g.arc(512, 512, 500, 0, 7); g.clip(); g.translate(512, 512); g.rotate(-0.6); g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(-620, -190, 1240, 90); g.fillRect(-620, -70, 1240, 34); g.restore();
});
const kcTex = () => ctex("ceFaceKC", 1024, 1024, (g) => {
  const p = new Pen(g); p.ol = 14;
  g.fillStyle = "#e2eaf3"; g.fillRect(0, 0, 1024, 1024);
  p.ell(512, 512, 470, 470, null, 20); p.ell(512, 512, 400, 400, "#ccd8e6", 10);
  for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; p.ell(512 + 435 * Math.cos(a), 512 + 435 * Math.sin(a), 15, 15, "#ffffff", 5); }
  // KC's head and shoulders struck into the coin: the mascot drawing, washed with silver so it reads as metal
  g.save(); g.beginPath(); g.arc(512, 512, 392, 0, 7); g.clip(); g.translate(512 - 300 * 1.9, 512 - 262 * 1.9); g.scale(1.9, 1.9); drawMascot(g, { pose: "hero", expr: "wink" }); g.restore();
  g.save(); g.beginPath(); g.arc(512, 512, 396, 0, 7); g.clip(); g.fillStyle = "rgba(186,198,214,0.38)"; g.fillRect(0, 0, 1024, 1024); g.restore();
});
/** a domed coat button: a raised rim, a shiny dome and four thread holes */
const btnTex = () => ctex("ceBtnT", 256, 256, (g) => {
  const p = new Pen(g); g.fillStyle = "#dfe8f2"; g.fillRect(0, 0, 256, 256);
  p.ell(128, 128, 88, 88, "#f6faff", 11); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.ell(128 + 26 * x, 128 + 26 * y, 15, 15, "#2a2438", 0);
  p.stroke([[102, 102], [154, 154]], 9, "#e03a3a"); p.stroke([[154, 102], [102, 154]], 9, "#e03a3a");
});
/** the patterned rim, 8192 x 256: u = angle / 360, v = along the thickness */
const rimTex = () => ctex("ceRim", 8192, 256, (g) => {
  const p = new Pen(g), px = 8192 / 360;
  g.fillStyle = "#e2eaf3"; g.fillRect(0, 0, 8192, 256);
  for (let d = 0; d < 360; d += PITCH) {
    if (inLetters(d + PITCH / 2)) continue;
    g.fillStyle = "#ffffff"; g.fillRect(d * px, 0, PITCH * px * 0.5, 256);
    g.fillStyle = "#66738f"; g.fillRect((d + PITCH * 0.5) * px, 0, PITCH * px * 0.5, 256);
  }
  for (let k = 0; k < 4; k++) {
    const c = (45 + 90 * k) * px, hw = (LET - 1.2) * px;
    g.fillStyle = "#f4f8fc"; g.fillRect(c - hw, 14, 2 * hw, 228); g.strokeStyle = "#3a4258"; g.lineWidth = 10; g.strokeRect(c - hw, 18, 2 * hw, 220);
    txt(p, WORDS4[k], c, 134, 186, "#2a2f44", { maxW: 2 * hw - 50 });
  }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 0, 8192, 16); g.fillStyle = "rgba(60,66,90,0.4)"; g.fillRect(0, 240, 8192, 16);
});
const plainRim = () => ctex("ceRimPlain", 1024, 128, (g) => {
  g.fillStyle = "#e6edf5"; g.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(255,255,255,${0.1 + 0.16 * ((i * 0.37) % 1)})`; g.fillRect((i * 331) % 1024, 0, 24 + ((i * 53) % 60), 128); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 0, 1024, 10); g.fillStyle = "rgba(60,66,90,0.35)"; g.fillRect(0, 118, 1024, 10);
});
const cutTex = () => ctex("ceCut", 256, 128, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(120,132,156,${0.25 + 0.3 * ((i * 0.61) % 1)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 8 + i * 9); g.lineTo(256, 2 + i * 9); g.stroke(); }
});
const mats = new Map<string, THREE.MeshMatcapMaterial>();
/** polished metal: a painted reflection ball (bright sky above, a dark horizon band, a light floor), so a turning coin
 *  flashes and its rim shines whatever the scene light does (draft 1's lit coin went flat grey in shade) */
const ballTex = () => ctex("ceBall", 512, 512, (g) => {
  const gr = g.createLinearGradient(90, 0, 420, 512);
  for (const [o, c] of [[0, "#ffffff"], [0.3, "#f2f7fd"], [0.46, "#dbe6f2"], [0.56, "#fbfdff"], [0.66, "#a9bbd2"], [0.78, "#8296b6"], [0.9, "#c3d2e4"], [1, "#e4edf7"]] as [number, string][]) gr.addColorStop(o, c);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});
const TINT = new THREE.Color(1, 1, 1);
export const metal = (key: string, map: (() => THREE.Texture) | null, c = "#ffffff") => {
  let m = mats.get(key);
  if (!m) { m = new THREE.MeshMatcapMaterial({ matcap: ballTex(), map: map ? map() : null, side: THREE.DoubleSide }); m.userData.base = new THREE.Color(c).multiplyScalar(1.06); m.name = key; mats.set(key, m); m.color.copy(m.userData.base).multiply(TINT); }
  return m;
};
/** moonlight / daylight on every metal (world.ts, once per frame) */
export const tintMetal = (r: number, g: number, b: number) => { if (TINT.r === r && TINT.g === g && TINT.b === b) return; TINT.setRGB(r, g, b); for (const m of mats.values()) m.color.copy(m.userData.base).multiply(TINT); };
const HULL = new THREE.MeshBasicMaterial({ color: "#2a1e2e", side: THREE.BackSide });

type GeoKey = { r: number; t: number; kind: CoinKind; cut?: CoinPlace["cut"]; cuts?: CoinPlace["cuts"]; stamped?: [number, number] };
const geos = new Map<string, { body: THREE.BufferGeometry; hull: THREE.BufferGeometry }>();
const q = (v: number, n = 60) => Math.round(v * n) / n;

/** the radius at local angle `deg` (unit coin): the chord of the cut, then the ridges */
const radiusAt = (deg: number, k: GeoKey, ridges: boolean): { r: number; cut: boolean; by?: { c: number; hw: number } } => {
  let r = 1, cut = false, by: { c: number; hw: number } | undefined = k.cut;
  if (k.cut && k.cut.k > 0) {
    let d = ((deg - k.cut.c + 540) % 360) - 180;
    if (d > -k.cut.hw && d < -k.cut.hw + 2 * k.cut.hw * k.cut.k) { const rc = Math.cos(k.cut.hw * D) / Math.cos(d * D); if (rc < r) { r = rc; cut = true; } }
  }
  for (const c of k.cuts ?? []) { const d = ((deg - c.c + 540) % 360) - 180; if (Math.abs(d) < c.hw) { const rc = Math.cos(c.hw * D) / Math.cos(d * D); if (rc < r) { r = rc; cut = true; by = c; } } }
  if (!cut && ridges) {
    const m = ((deg % 360) + 360) % 360;
    if (!inLetters(Math.floor(m / PITCH) * PITCH + PITCH / 2) && (m % PITCH) >= PITCH * 0.5) r = 0.962;
  }
  return { r, cut, by };
};
const inArc = (deg: number, a?: [number, number]) => { if (!a) return true; const w = a[1] - a[0]; return w >= 360 || (((deg - a[0]) % 360) + 360) % 360 < w; };

const build = (k: GeoKey) => {
  const key = `${k.r}|${k.t}|${k.kind}|${k.cut ? `${k.cut.c},${k.cut.hw},${q(k.cut.k)}` : ""}|${k.stamped ? k.stamped.map((v) => Math.round(v)).join(",") : ""}${k.cuts ? "|" + k.cuts.map((c) => `${c.c},${c.hw}`).join(";") : ""}`;
  let e = geos.get(key);
  if (e) return e;
  const step = k.kind === "edge" || k.cut || k.cuts ? PITCH / 2 : 5, N = Math.round(360 / step), h = k.t / 2;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const groups: { mat: number; idx: number[] }[] = [{ mat: 0, idx: [] }, { mat: 1, idx: [] }, { mat: 2, idx: [] }, { mat: 3, idx: [] }];
  const vert = (x: number, y: number, z: number, n: [number, number, number], u: number, v: number) => { pos.push(x, y, z); nor.push(...n); uv.push(u, v); return pos.length / 3 - 1; };
  const quadI = (g: number, a: number, b: number, c: number, d: number) => groups[g].idx.push(a, b, c, a, c, d);
  const at = (deg: number, r: number): [number, number] => [Math.cos(deg * D) * r * k.r, Math.sin(deg * D) * r * k.r];
  for (let i = 0; i < N; i++) {
    const d0 = i * step, d1 = d0 + step, mid = d0 + step / 2;
    const pat = k.kind === "edge" && inArc(mid, k.stamped);
    const s = radiusAt(mid, k, pat);
    // the two ends of this slice: a flat chord keeps its own radius at each end, a ridge is one flat step
    const r0 = s.cut ? Math.min(1, Math.cos(s.by!.hw * D) / Math.cos((((d0 - s.by!.c + 540) % 360) - 180) * D)) : s.r;
    const r1 = s.cut ? Math.min(1, Math.cos(s.by!.hw * D) / Math.cos((((d1 - s.by!.c + 540) % 360) - 180) * D)) : s.r;
    const [x0, y0] = at(d0, r0), [x1, y1] = at(d1, r1);
    const na = s.cut ? s.by!.c : mid, nn: [number, number, number] = [Math.cos(na * D), Math.sin(na * D), 0];
    const g = s.cut ? 3 : pat ? 2 : 1;
    const u0 = s.cut ? 0.1 : d0 / 360, u1 = s.cut ? 0.9 : d1 / 360;
    quadI(g, vert(x0, y0, -h, nn, u0, 0), vert(x1, y1, -h, nn, u1, 0), vert(x1, y1, h, nn, u1, 1), vert(x0, y0, h, nn, u0, 1));
    // the little side walls between a ridge and its groove
    const nx = radiusAt(mid + step, k, k.kind === "edge" && inArc(mid + step, k.stamped));
    if (!s.cut && !nx.cut && Math.abs(nx.r - s.r) > 1e-4) {
      const [a0, b0] = at(d1, s.r), [a1, b1] = at(d1, nx.r), t: [number, number, number] = nx.r < s.r ? [-Math.sin(d1 * D), Math.cos(d1 * D), 0] : [Math.sin(d1 * D), -Math.cos(d1 * D), 0];
      quadI(g, vert(a0, b0, -h, t, u1, 0), vert(a1, b1, -h, t, u1, 0), vert(a1, b1, h, t, u1, 1), vert(a0, b0, h, t, u1, 1));
    }
    // both faces: fans from the centre
    for (const z of [h, -h]) {
      const n: [number, number, number] = [0, 0, Math.sign(z)], U = (x: number) => 0.5 + (0.5 * x * Math.sign(z)) / k.r, V = (y: number) => 0.5 + (0.5 * y) / k.r;
      const c = vert(0, 0, z, n, 0.5, 0.5), p0 = vert(x0, y0, z, n, U(x0), V(y0)), p1 = vert(x1, y1, z, n, U(x1), V(y1));
      groups[0].idx.push(c, ...(z > 0 ? [p0, p1] : [p1, p0])); // counter-clockwise seen from its own side
    }
  }
  const body = new THREE.BufferGeometry();
  body.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); body.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); body.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  const idx: number[] = [];
  for (const g of groups) { if (g.idx.length) body.addGroup(idx.length, g.idx.length, g.mat); for (const i of g.idx) idx.push(i); }
  body.setIndex(idx);
  // the card-weight outline: the same silhouette (no ridges) a little bigger, back faces only
  const o = 0.028 * k.r + 0.0015, shp = new THREE.Shape();
  for (let i = 0; i < 120; i++) { const d = i * 3, r = radiusAt(d, k, false).r * k.r + o; if (i) shp.lineTo(Math.cos(d * D) * r, Math.sin(d * D) * r); else shp.moveTo(Math.cos(d * D) * r, Math.sin(d * D) * r); }
  shp.closePath();
  const hull = new THREE.ExtrudeGeometry(shp, { depth: k.t + 2 * o, bevelEnabled: false }).translate(0, 0, -h - o);
  e = { body, hull }; geos.set(key, e);
  return e;
};

export class CoinMesh {
  g = new THREE.Group(); private body: THREE.Mesh; private hull: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.body = new THREE.Mesh(new THREE.BufferGeometry(), []); this.hull = new THREE.Mesh(new THREE.BufferGeometry(), HULL);
    this.body.receiveShadow = true;
    for (const m of [this.body, this.hull]) { m.layers.set(NOINK); m.frustumCulled = false; this.g.add(m); }
    this.g.rotation.order = "YXZ"; this.g.visible = false; parent.add(this.g);
  }
  set(c: CoinPlace) {
    const e = build({ r: c.r, t: c.t, kind: c.kind, cut: c.cut && c.cut.k > 0 ? c.cut : undefined, cuts: c.cuts, stamped: c.stamped });
    this.body.geometry = e.body; this.hull.geometry = e.hull;
    this.body.material = [c.face === "kc" ? metal("ceKC", kcTex) : c.face === "button" ? metal("ceBtn", btnTex) : metal("ceFaceM", faceTex), metal("cePlainM", plainRim), metal("ceRimM", rimTex), metal("ceCutM", cutTex)];
    this.body.castShadow = !c.noShadow;
    this.g.position.set(...c.at); this.g.rotation.set(c.pitch ?? 0, c.yaw ?? 0, c.roll ?? 0);
    this.g.rotateZ(c.spin ?? 0);
    this.g.visible = true;
  }
}
