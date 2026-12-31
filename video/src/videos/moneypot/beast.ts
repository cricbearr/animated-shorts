// The donkey: a modelled body that is painted like the drawn characters (shared/actor/animal.ts: flat colour, one soft shadow, their outline, a drawn eye).
// (From the donkey short, this short's own copy: brown coats, legs that pull and walk.) It is bored: heavy lids, one ear that gives up, a slow jaw. It chews, blinks, flicks an ear and yawns, and that is all it ever does.
// Its own space: hooves on y = 0, forward = +x, the middle of the barrel over the origin.
import * as THREE from "three";
import { Col, Eye, Tube, animalSkin, lin, mixCol as mixC, part, station as s, type Sta } from "../../shared/actor/animal";
import { V3, c01, lp, sm } from "./story";

const COATS = [["#a9744a", "#7f5232", "#e0b98a"], ["#8b8791", "#686470", "#cfcad2"]].map((c) => c.map(lin)) as [Col, Col, Col][], CREAM = lin("#f7dfb4"), HOOF = lin("#33283a"), MANE = lin("#40272a"), SOOT = lin("#1d1a20"), PINK = lin("#f08c93"), RED = lin("#dd2b2b"), GOLD = lin("#ffc93a"), STRAW = lin("#f0c64a");

export type Mood = { f: number; /** the ground it stands on */ y?: number; /** 0 shut .. 1 wide open */ jaw?: number; /** chewing from side to side */ chew?: number; /** lids: 0 open, 1 shut. Bored = 0.5 */ lid?: number; /** head turned to its left (+) or right, radians */ look?: number; /** head up (+) or hanging, radians */ up?: number; /** the ear that flicks: 0..1 */ flick?: number; /** pupils sideways */ eye?: number; straw?: boolean; /** legs: the phase of the walk (radians) and how big the steps are (0..1); pull = leaning into the rope, 0..1 */ walk?: number; amp?: number; pull?: number };
export class Donkey { g = new THREE.Group(); private neck: Tube; private legs: { up: Tube; fea: Tube; hoof: Tube }[] = []; private tail: Tube; private tuft: Tube; private mane: Tube; private head = new THREE.Group(); private jaw = new THREE.Group(); private ears: THREE.Group[] = []; private eyes: Eye[] = []; private ey = { lid: 0.5, ey: 0 }; private body = new THREE.Group(); private fore: Tube; private stalk: THREE.Group; static S = 0.86;
  constructor(root: THREE.Object3D, coatNo = 0) {
    const [COAT, DARK, PALE] = COATS[coatNo];
    const coat = animalSkin(), both = (parent: THREE.Object3D, geo: THREE.BufferGeometry, p: V3, r: V3, k: V3, line: number, tint: Col) => part(parent, geo, coat, p, r, k, { line, tint });
    this.g.add(this.body); this.g.scale.setScalar(Donkey.S);
    // the barrel: round, a paler belly with a clear edge
    new Tube(this.body, coat, (_u, t) => mixC(COAT, PALE, 0.6 * sm((-Math.sin(t) - 0.42) / 0.12)), { rings: 44, seg: 72 }).set([s(-0.853, 1.155, 0.012, 0.012), s(-0.846, 1.155, 0.085, 0.088), s(-0.824, 1.153, 0.165, 0.172), s(-0.775, 1.148, 0.24, 0.25), s(-0.68, 1.14, 0.31, 0.32), s(-0.36, 1.1, 0.36, 0.36), s(0.0, 1.06, 0.38, 0.38), s(0.32, 1.09, 0.34, 0.37), s(0.56, 1.14, 0.27, 0.35), s(0.69, 1.16, 0.2, 0.28), s(0.755, 1.165, 0.12, 0.17), s(0.782, 1.165, 0.055, 0.08), s(0.79, 1.165, 0.008, 0.01)]);
    this.neck = new Tube(this.body, coat, () => COAT, { rings: 26, seg: 60 }); this.mane = new Tube(this.body, coat, () => MANE, { rings: 40, seg: 18, line: 0.012 });
    this.tail = new Tube(this.body, coat, () => COAT, { rings: 16, seg: 18, line: 0.012 }); this.tuft = new Tube(this.body, coat, () => SOOT, { rings: 16, seg: 20, line: 0.012 });
    for (let i = 0; i < 4; i++) this.legs.push({ up: new Tube(this.g, coat, () => COAT, { rings: 26, seg: 40 }), fea: new Tube(this.g, coat, () => CREAM, { rings: 12, seg: 36 }), hoof: new Tube(this.g, coat, () => HOOF, { rings: 8, seg: 36 }) });
    // the head, rigid but for the jaw: its origin is the poll, the nose points along +x (turned down when it is set)
    this.body.add(this.head); const H = this.head; new Tube(H, coat, (u) => mixC(COAT, CREAM, sm((u - 0.54) / 0.03)), { rings: 72, seg: 72 }).set([s(-0.14, 0.0, 0.01, 0.01), s(-0.12, 0.0, 0.11, 0.12), s(0.02, 0.0, 0.165, 0.175), s(0.18, -0.01, 0.17, 0.175), s(0.36, 0.005, 0.13, 0.128), s(0.52, 0.0, 0.125, 0.108), s(0.66, -0.005, 0.15, 0.115), s(0.76, -0.015, 0.125, 0.092), s(0.8, -0.02, 0.01, 0.01)]);
    // the jaw: lower lip, tongue and two big teeth; behind it the dark of the mouth
    const J = this.jaw; J.position.set(0.2, -0.075, 0); H.add(J); new Tube(J, coat, (u) => mixC(COAT, CREAM, sm((u - 0.3) / 0.06)), { rings: 40, seg: 44 }).set([s(-0.06, -0.02, 0.01, 0.01), s(-0.03, -0.02, 0.1, 0.055), s(0.14, -0.035, 0.1, 0.055), s(0.32, -0.04, 0.1, 0.048), s(0.46, -0.04, 0.118, 0.056), s(0.535, -0.035, 0.09, 0.045), s(0.56, -0.035, 0.01, 0.01)]);
    const S = new THREE.SphereGeometry(1, 28, 20), RND: V3 = [0, 0, 0], ONE: V3 = [1, 1, 1], INKY = lin("#241726"), GUM = lin("#5a1e28"), TEETH = lin("#fff4d8");
    both(H, S, [0.52, -0.085, 0], RND, [0.2, 0.03, 0.105], 0, GUM); both(J, S, [0.3, 0.002, 0], RND, [0.2, 0.022, 0.092], 0, GUM); both(J, S, [0.36, 0.02, 0], [0, 0, 0.06], [0.16, 0.022, 0.062], 0.007, lin("#f0707e"));
    for (const z of [-0.036, 0.036]) { both(H, new THREE.BoxGeometry(0.03, 0.062, 0.062), [0.715, -0.107, z], RND, ONE, 0.008, TEETH); both(J, new THREE.BoxGeometry(0.026, 0.05, 0.056), [0.505, 0.022, z * 0.9], RND, ONE, 0.008, TEETH); }
    // big drawn eyes, high on the head and close together, so both read from the front and one from the side
    for (const z of [-1, 1]) { this.eyes.push(new Eye(H, [0.165, 0.135, z * 0.1], [0.1, 0.106, 0.078], DARK, { pupil: 0.52 }));
      both(H, S, [0.752, 0.03, z * 0.066], RND, [0.022, 0.03, 0.024], 0, INKY);
      // ears: long, soft, pink inside, dark at the tip
      const ear = new THREE.Group(); const sh = (k: number, col: (u: number) => Col, x: number, w: number) => { const t = new Tube(ear, coat, (u) => col(u), { rings: 26, seg: 24, line: w }); t.set([s(x, 0, 0.01, 0.01), s(x, 0.02, 0.05 * k, 0.03 * k), s(x, 0.17, 0.086 * k, 0.036 * k), s(x, 0.33, 0.074 * k, 0.03 * k), s(x, 0.46, 0.036 * k, 0.018 * k), s(x, 0.51, 0.006, 0.006)]); }; sh(1, (u) => mixC(COAT, MANE, sm((u - 0.72) / 0.16)), 0, 0.013); sh(0.62, () => PINK, 0.024, 0); ear.position.set(-0.05, 0.12, z * 0.1); H.add(ear); this.ears.push(ear); }
    // a bright red halter with a brass ring at each cheek: the one loud colour on it
    const strap = (x: number, a: number, b: number) => both(H, new THREE.TorusGeometry(1, 0.17, 12, 48), [x, 0.0, 0], [0, Math.PI / 2, 0], [a, b, 0.17], 0.009, RED); strap(0.44, 0.142, 0.134); for (const z of [-1, 1]) { both(H, new THREE.CylinderGeometry(0.021, 0.021, 0.44, 14), [0.235, -0.07, z * 0.174], [0, z * 0.07, Math.PI / 2 + 0.05], ONE, 0.009, RED); both(H, S, [0.44, -0.078, z * 0.146], RND, [0.034, 0.034, 0.022], 0.009, GOLD); }
    this.fore = new Tube(H, coat, () => MANE, { rings: 16, seg: 18, line: 0.012 });
    // a stalk of straw in the corner of its mouth
    this.stalk = new THREE.Group(); both(this.stalk, new THREE.CylinderGeometry(0.009, 0.011, 0.34, 10), [0, 0.15, 0], RND, ONE, 0.007, STRAW); both(this.stalk, S, [0, 0.35, 0], RND, [0.022, 0.058, 0.022], 0.007, STRAW); J.add(this.stalk); this.stalk.position.set(0.47, 0.0, 0.1);
    root.add(this.g); }
  /** x, z = where it stands; yaw = the ground direction it faces (0 = +x, 90 = +z), degrees; lens = where the camera is (the pupils keep toward it) */
  set(x: number, z: number, yaw: number, o: Mood, lens?: THREE.Vector3) { const { g } = this, f = o.f, breath = 0.007 * Math.sin(f * 0.11), chew = o.chew ?? 0, jaw = o.jaw ?? 0, look = (o.look ?? 0) + 0.05 * Math.sin(f * 0.037 + 1), up = (o.up ?? 0) + 0.02 * Math.sin(f * 0.06); g.visible = true; g.position.set(x, o.y ?? 0, z); g.rotation.set(0, (-yaw * Math.PI) / 180, 0); this.body.scale.set(1, 1 + breath, 1 + breath * 2);
    const na = 0.78 + 0.35 * up, B: V3 = [0.4, 1.2, 0], L = 0.82, at = (u: number): V3 => { const a = na - 0.3 + 0.55 * u; return [B[0] + Math.cos(a) * L * u, B[1] + Math.sin(a) * L * u, look * u * u * 0.35]; }, P1 = at(0.36), P2 = at(0.7), P3 = at(1);
    this.neck.set([s(B[0] - 0.12, B[1] - 0.1, 0.17, 0.25), s(B[0], B[1], 0.2, 0.3), { p: P1, a: 0.17, b: 0.24 }, { p: P2, a: 0.14, b: 0.185 }, { p: P3, a: 0.115, b: 0.14 }, { p: [P3[0] + 0.02, P3[1] + 0.06, P3[2]], a: 0.01, b: 0.01 }]);
    const hd = this.head; hd.position.set(P3[0] + 0.03, P3[1] + 0.03, P3[2]); hd.rotation.set(0, -look * 1.4, -0.72 + 0.75 * up + 0.012 * Math.sin(f * 0.5) * chew, "YZX"); this.jaw.rotation.set(0.05 * chew * Math.sin(f * 0.42), 0.07 * chew * Math.sin(f * 0.42), -0.72 * jaw - 0.07 * chew * (0.5 + 0.5 * Math.cos(f * 0.84))); this.stalk.visible = !!o.straw; this.stalk.rotation.set(1.15, 0.1 * Math.sin(f * 0.42), -0.75 + 0.12 * Math.sin(f * 0.42));
    // one ear up, the other one has given up. When the head goes up for the yawn they keep to the front, clear of the sign over the tent
    this.ears.forEach((e, i) => { const fl = i ? 0 : (o.flick ?? 0), lazy = i ? 1 : 0; e.rotation.set((i ? 1 : -1) * (0.3 + 0.75 * lazy + 0.6 * Math.sin(fl * 9.4) * fl * 0.5 + 0.03 * Math.sin(f * 0.07 + i)), (i ? -1 : 1) * 0.25, 0.36 + 0.3 * fl - 0.95 * up - 0.85 * Math.abs(look)); });
    const lid = c01((o.lid ?? 0.5) + 0.5 * jaw), ey = o.eye ?? 0; this.ey = { lid, ey };
    // an upright brush of a mane
    const crest = (u: number, k: number): Sta => { const p = at(u), a = na - 0.3 + 0.55 * u; return { p: [p[0] - Math.sin(a) * (0.27 - 0.1 * u), p[1] + Math.cos(a) * (0.27 - 0.1 * u), p[2]], a: 0.036, b: k % 2 ? 0.1 : 0.072 }; };
    this.mane.set([{ ...crest(0.02, 0), a: 0.01, b: 0.01 }, ...[0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92].map((u, k) => crest(u, k)), { ...crest(1.02, 0), a: 0.01, b: 0.01 }]);
    this.fore.set([s(-0.13, 0.15, 0.01, 0.01), s(-0.09, 0.2, 0.05, 0.05), s(0.0, 0.215, 0.06, 0.045), s(0.08, 0.235, 0.034, 0.036, 0.008), s(0.15, 0.22, 0.02, 0.024, 0.012), s(0.2, 0.19, 0.006, 0.006, 0.012)]);
    const sw = 0.16 * Math.sin(f * 0.1), sw2 = 0.22 * Math.sin(f * 0.1 - 0.7); this.tail.set([s(-0.76, 1.24, 0.02, 0.02), s(-0.85, 1.25, 0.038, 0.038), s(-0.93, 1.1, 0.036, 0.036, sw * 0.3), s(-0.96, 0.92, 0.032, 0.032, sw * 0.7), s(-0.96, 0.76, 0.03, 0.03, sw2 * 0.9)]); this.tuft.set([s(-0.96, 0.86, 0.012, 0.012, sw2 * 0.8), s(-0.965, 0.78, 0.05, 0.05, sw2 * 0.88), s(-0.965, 0.62, 0.085, 0.085, sw2), s(-0.955, 0.46, 0.062, 0.062, sw2 * 1.1), s(-0.945, 0.36, 0.008, 0.008, sw2 * 1.2)]);
    // four legs, planted
    [[0.44, 0.17, 1], [0.44, -0.17, 1], [-0.52, 0.18, -1], [-0.52, -0.18, -1]].forEach(([hx, z0, front], i) => { const wp = (o.walk ?? 0) + [0, Math.PI, Math.PI * 0.75, Math.PI * 1.75][i], am = o.amp ?? 0, pl = o.pull ?? 0, fx = hx + 0.03 * front + am * 0.17 * Math.sin(wp) - pl * 0.13, fy = 0.155 + am * 0.13 * Math.max(0, Math.cos(wp)), hipY = 0.98, kx = hx + (front > 0 ? 0.03 : -0.07), ky = 0.55, L2 = this.legs[i];
      L2.up.set([s(hx, hipY + 0.14, 0.05, 0.08, z0), s(hx, hipY + 0.02, 0.12, 0.16, z0), s((hx + kx) / 2, (hipY + ky) / 2, 0.09, 0.11, z0), s(kx, ky, 0.073, 0.082, z0), s((kx + fx) / 2, (ky + fy) / 2, 0.052, 0.055, z0), s(fx, fy, 0.056, 0.06, z0), s(fx, fy - 0.03, 0.01, 0.01, z0)]);
      const at2 = (k: number, a2: number, b2: number, fw = 0): Sta => s(fx + fw, fy - k, a2, b2, z0); L2.fea.set([at2(-0.1, 0.02, 0.02), at2(-0.08, 0.062, 0.066), at2(0.0, 0.08, 0.09), at2(0.07, 0.1, 0.11, 0.01), at2(0.085, 0.02, 0.02, 0.01)]); L2.hoof.set([at2(0.05, 0.05, 0.06, 0.02), at2(0.06, 0.086, 0.098, 0.025), at2(0.15, 0.1, 0.115, 0.035), at2(0.155, 0.01, 0.01, 0.035)]); });
    g.updateMatrixWorld(true); if (lens) this.eyes.forEach((e, i) => e.set(lens, { lid: this.ey.lid, fwd: [1, -0.1, (i ? 1 : -1) * 0.5 - this.ey.ey], tilt: 0 })); }
  /** the middle of its face, in the world */
  face(): V3 { return this.head.localToWorld(new THREE.Vector3(0.3, 0.02, 0)).toArray() as V3; }
  /** points along both ears up to the tips, in the world (to check that they stay clear of the sign) */
  earLine(): V3[] { return this.ears.flatMap((e) => [0.2, 0.32, 0.42, 0.52].map((y) => e.localToWorld(new THREE.Vector3(-0.02, y, 0)).toArray() as V3)); }
  /** the tuft of its tail */
  tip(): V3 { return this.body.localToWorld(new THREE.Vector3(-0.96, 0.62, 0)).toArray() as V3; }
}
