// HEROPROPBENCH in the production scene: the unedited eggdrop world (its set, light, cast, cameras) with the hero props swapped on top.
// Production code is only imported. The draft's objects are found among the world's children and hidden while the new ones play.
import * as THREE from "three";
import type { StageWorld } from "../../shared/render/Stage";
import type { V3 } from "../../shared/render/direct";
import { LitCard, SU } from "../../shared/actor/card";
import { ownArms, stand } from "../../shared/actor/rig/stand";
import type { OverInfo, Outfit } from "../../shared/actor/rig/toon";
import { changeBlink } from "../../shared/actor/acting";
import { eggWorld } from "../eggdrop/world";
import type { loadKit } from "../eggdrop/scene";
import { drawChick } from "../eggdrop/props2d";
import { HERO_AT, LITTLE, SUN, at, start } from "../eggdrop/story";
import { ClothMesh } from "../../shared/props/canopy";
import { CordSet } from "../../shared/props/cord";
import { Scissors } from "../../shared/props/scissors";
import { PIP, RealEgg } from "../../shared/props/egg";
import { HandCard, drawArm } from "../../shared/props/hold";
import { brass, contactPatch } from "../../shared/props/mats";
import { BAR, CUT, SHOULDER, bakeCut, behind, cloth, isCut, poseBake, poseScissors, shut } from "./cut";
import { withShots } from "./shots";
import { DROP, EGG_R, FLOOR, LINE_N, RISER_N, bakeDrop, eggAt, flown } from "./drop";

const HERO: Outfit = { build: "lean", skin: "#f0c8a2", hat: "hair", hair: "#b5532a", glasses: true, jacket: "#f3e6c8", vest: "#2f8f83", armInk: true, pants: "#5b4a3c", boots: "#3b2a22" }; // as in eggdrop/world.ts
export const RED = "#d42d25", PINK = "#f4866d", TWINE = "#efe3c6";
/** a parachute rig drawn from baked points: cloth, cords, knots, ring */
export class ChuteView {
  cloth: ClothMesh; cords: CordSet; knots: THREE.InstancedMesh; ring: THREE.Mesh; private o = new THREE.Object3D();
  constructor(root: THREE.Object3D, private r: { lines: number[][]; risers: number[][]; ring: number }, a = RED, b = PINK) {
    this.cloth = new ClothMesh(root, flown, a, b, { glow: 0.55, edge: a }); this.cords = new CordSet(root, [...r.lines.map(() => ({ n: LINE_N, r: 0.003, col: TWINE })), ...r.risers.map(() => ({ n: RISER_N, r: 0.0034, col: TWINE }))], { twist: true, div: 4 });
    this.knots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: TWINE, roughness: 0.9 }), r.lines.length + 1); this.knots.castShadow = true; this.knots.frustumCulled = false; this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0036, 10, 28), brass()); this.ring.castShadow = true; root.add(this.knots, this.ring);
  }
  set visible(v: boolean) { this.cloth.visible = v; for (const m of [this.cords.mesh, this.knots, this.ring]) m.visible = v; }
  update(x: Float32Array) {
    this.cloth.update(x); const P = (i: number): V3 => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]], put = (k: number, p: V3, s: number) => { this.o.position.set(...p); this.o.scale.set(s, s * 1.25, s); this.o.updateMatrix(); this.knots.setMatrixAt(k, this.o.matrix); };
    this.r.lines.forEach((l, i) => { this.cords.set(i, l.map(P)); put(i, P(l[0]), 0.0075); }); this.r.risers.forEach((l, i) => this.cords.set(this.r.lines.length + i, l.map(P))); this.cords.done(); const g = P(this.r.ring); put(this.r.lines.length, g, 0.0095); this.knots.instanceMatrix.needsUpdate = true; this.ring.position.set(...g); this.ring.rotation.set(0.25, 0.5, 0);
  }
}
/** a cap over a ring of the cloth: the dark inside seen through the cut, and the round patch where all panels meet */
class Inside {
  mesh: THREE.Mesh; private P: Float32Array;
  constructor(root: THREE.Object3D, private ring: number, col: string, private grow: number, private rim: number, private mid: number) { const C = cloth.C, g = new THREE.BufferGeometry(), ix: number[] = []; this.P = new Float32Array((C + 1) * 3); g.setAttribute("position", new THREE.BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array((C + 1) * 3).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); for (let c = 0; c < C; c++) ix.push(C, c, (c + 1) % C); g.setIndex(ix); this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.4 })); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; root.add(this.mesh); }
  /** open(c) = the ring is cut there: the lining only stands behind the part that is open, so it never shows at a closed seam */
  update(x: Float32Array, open: (c: number) => boolean = () => true) { const C = cloth.C, m = [0, 0, 0]; for (let c = 0; c < C; c++) for (let k = 0; k < 3; k++) m[k] += x[cloth.id(c, this.ring) * 3 + k] / C; for (let c = 0; c < C; c++) for (let k = 0; k < 3; k++) { const v = x[cloth.id(c, this.ring) * 3 + k]; const on = open(c); this.P[c * 3 + k] = m[k] + (v - m[k]) * (k < 2 ? (on ? this.grow : 0.5) : 1) - (k === 2 ? (on ? this.rim : this.mid) : 0); } for (let k = 0; k < 3; k++) this.P[C * 3 + k] = m[k] - (k === 2 ? this.mid : 0); this.mesh.geometry.attributes.position.needsUpdate = true; }
}
/** puts the egg at a place; `tilt` rolls it over its foot */
export const placeEgg = (e: RealEgg, p: V3, tilt: number) => { const h = EGG_R * 1.3; e.g.position.set(p[0] - Math.sin(tilt) * h * 0.15, p[1], p[2]); e.g.rotation.set(0, 0.35, tilt); e.g.updateMatrixWorld(true); };

export const propScene = async (load?: Parameters<typeof loadKit>[0]): Promise<StageWorld & { bakeMs: number; parts: Record<string, any> }> => {
  const prod = await eggWorld(load), { root } = prod, kids = [...root.children] as THREE.Mesh[], t0 = Date.now();
  // the draft's own objects, by what they are made of (production code is not touched)
  const verts = (o: THREE.Object3D) => (o as THREE.Mesh).geometry?.attributes.position?.count ?? 0, canopies = kids.filter((o) => verts(o) === 800), cord = (r: number) => kids.filter((o) => (o.geometry as THREE.CylinderGeometry)?.type === "CylinderGeometry" && (o.geometry as THREE.CylinderGeometry).parameters.radiusTop === r), eggs = kids.filter((o) => o.type === "Group" && verts(o.children[0]) === 741);
  if (canopies.length !== 2 || eggs.length !== 4 || cord(0.006).length !== 6) throw new Error(`bench: draft props not found (${canopies.length} canopies, ${eggs.length} eggs, ${cord(0.006).length} cords)`);
  const old = [canopies[1], eggs[3], ...cord(0.006)], chick = prod.cast.chick, hero = prod.cast.hero;

  const cut = bakeCut(), hide = behind(cut), held = new ClothMesh(root, cloth, RED, PINK, { glow: 0.45, edge: RED, hide }), sc = new Scissors(root), inside = new Inside(root, CUT + 1, "#3a0f12", 1.03, 0.012, 0.045), crown = new Inside(root, 0, RED, 1.35, -0.0015, -0.003), hands = new HandCard(root), poses = poseBake(sc, cut, hide), stats = { reach: 0, at: [0, 0] };
  const egg = new RealEgg(root, EGG_R, true), v = new THREE.Vector3(), belt = (i: number, f: number): V3 => { const e = eggAt(f); placeEgg(egg, e.p, e.tilt); v.set(...egg.belt(i)).applyMatrix4(egg.g.matrixWorld); return [v.x, v.y, v.z]; };
  const drop = bakeDrop(belt), chute = new ChuteView(root, drop), patch = contactPatch(); root.add(patch); const bakeMs = Date.now() - t0, sun = new THREE.Vector3(...SUN).normalize().toArray() as V3;

  const frame = (f0: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
    const f = Math.floor(f0 + 1e-6), r = withShots(() => prod.frame(f0, cam, scene)), t = f / 30; held.visible = inside.mesh.visible = crown.mesh.visible = sc.g.visible = hands.card.visible = chute.visible = egg.g.visible = patch.visible = false;
    if (f < 122) { // ---- he cuts the hole ----
      held.visible = inside.mesh.visible = crown.mesh.visible = sc.g.visible = true; crown.update(cut.cloth(f)); held.update(shut(cut.cloth(f), f)); inside.update(cut.cloth(f), (c) => [-3, 0, 3].some((d) => isCut(c + d, f))); const g = poseScissors(sc, poses[Math.min(f, poses.length - 1)]); let info: OverInfo | null = null;
      stand({ cam, sun, card: hero, outfit: HERO, seed: 5, t, at: HERO_AT, to: [0, 1], act: { front: { expr: "smile", look: 0.15, headTilt: -5 + 1.5 * Math.sin(f * 0.11), ...ownArms((pen, i) => { info = i; const a = i.sh[0], e: [number, number] = [a[0] - 34, a[1] + 40]; pen.stroke([a, e, [a[0] + 60, a[1] + 44]], 21); pen.stroke([a, e, [a[0] + 60, a[1] + 44]], 13.5, i.armCol); }) } } });
      hands.ahead = Math.max(0.16, g.z - HERO_AT[2] + 0.014); hands.begin(cam, HERO_AT); const i = info as OverInfo | null;
      if (i) hands.draw((pen) => { const L = hands.see([HERO_AT[0] + BAR.x1 + 0.012, HERO_AT[1] + BAR.y - 0.002, HERO_AT[2] + BAR.z + 0.03]); pen.ell(L[0], L[1], 14, 13, i.skin, 5); pen.arc(L[0] - 1, L[1] + 2, 7, 5, 200, 330, 2.4); // the hand that carries the cloth
        const s = i.sh[1]; stats.at = [(s[0] - 300) * SU, (975 - s[1]) * SU]; stats.reach = drawArm(pen, i, hands.from(s), hands.see([g.x, g.y, g.z])); }, sun);
    } else if (f >= DROP.f0 && f < start(19)) { // ---- the drop ----
      const e = eggAt(f), x = drop.frames(f); for (const o of old) o.visible = false; chute.visible = egg.g.visible = true; chute.update(x); placeEgg(egg, e.p, e.tilt);
      const cr = at(15, "crack"), more = at(17, "until"), pop = at(17, "beak") - 1, u = c01((f - cr) / 9) * 0.42 + 0.58 * c01((f - more) / (pop - more)), jolt = (q: number) => (f >= q && f < q + 10 ? 0.075 * Math.sin((f - q) * 1.4) * (1 - (f - q) / 10) : 0); egg.crack(u);
      if (f >= cr) egg.g.rotation.z += jolt(cr) + jolt(cr + 14) + jolt(more + 1) + jolt(at(17, "tiny")); if (f >= LITTLE.f1 - 2) { patch.visible = true; patch.position.set(e.p[0], FLOOR + 0.0022, e.p[2]); patch.scale.set(0.27, 1, 0.25); }
      const up = f - pop; // the lid lifts and rides on the chick's head
      if (up >= 0) { const s = 1 - Math.exp(-up / 3.2) * Math.cos(up * 0.75), y = e.p[1] - 0.33 + 0.2 * s, tilt = 7 * Math.sin(f * 0.18) * Math.exp(-up / 40); chick.visible = true; chick.draw((pen) => drawChick(pen, { cap: false, tilt, beak: up > 6 && Math.sin(f * 0.75) > 0.2 && f % 40 < 22 ? 1 : 0, blink: changeBlink(f, [pop + 22, pop + 64, pop + 98]), look: f >= start(18) ? 0.8 : 0.15 })); chick.place([e.p[0], y, e.p[2]], cam, sun, { scale: 0.245 }); chick.pool.visible = chick.proxy.visible = false; chick.cores.forEach((q) => (q.visible = false));
        egg.g.rotation.set(0, 0.35, 0); egg.top.position.set(0, y + 0.236 - e.p[1], 0.012); egg.top.rotation.set(0.05, 0, -tilt * 0.017 + 0.06); egg.top.scale.setScalar(0.84); } else egg.top.scale.setScalar(1);
    }
    return r;
  };
  void SHOULDER; return { root, prepare: prod.prepare, frame, moments: prod.moments && ((f) => withShots(() => prod.moments!(f))), bakeMs, parts: { cut, hide, held, sc, poses, hands, stats, drop, chute, egg } };
};
const c01 = (x: number) => Math.max(0, Math.min(1, x)); void PIP; void LitCard;
