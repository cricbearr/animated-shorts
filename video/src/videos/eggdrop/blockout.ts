// EGGDROP blockout: plain shapes for the town, the real characters, cameras and falls. It exists to judge staging and camera travel in a
// storyboard before any set is built; the production set (shared builders, painted materials, light) replaces it after approval.
import * as THREE from "three";
import { bbox, lathe, place, rod } from "../../shared/build/geo";
import { LitCard } from "../../shared/actor/card";
import type { Pen, Outfit, Expr, FrontOpts, OverInfo } from "../../shared/actor/rig/toon";
import { stand, ownArms } from "../../shared/actor/rig/stand";
import { gestureK, talkShape } from "../../shared/actor/acting";
import type { V3 } from "../../shared/render/direct";
import { CHAMP_AT, FOUNTAIN, HERO_AT, LITTLE, MARK, MAYOR_AT, PILLOW, RAIL_Z, SCENE, SHEET, TOP, WINGS, WORDS_EST, at, camAt, end, littleAt, momentsAt, pillowAt, sheetAt, start, wingsAt } from "./story";

export const HERO: Outfit = { build: "lean", skin: "#f0c8a2", hat: "hair", hair: "#b5532a", glasses: true, jacket: "#f3e6c8", vest: "#2f8f83", armInk: true, pants: "#5b4a3c", boots: "#3b2a22" };
export const CHAMP: Outfit = { build: "stout", skin: "#e9b48c", hat: "quiff", hair: "#e6c04a", jacket: "#6b3fa0", buttons: "#f0cf5a", sash: "#f0cf5a", armInk: true, pants: "#3a2c4e", boots: "#241c2a" };
export const MAYOR: Outfit = { build: "stout", skin: "#d9a077", hat: "tophat", hatBand: "#c33b3b", jacket: "#2f4668", buttons: "#e8c45a", sash: "#c33b3b", armInk: true, pants: "#2a3040", boots: "#1f1a1c", moustache: "#d8d4cc", bushy: true };
const CROWD: Outfit[] = [
  { build: "lean", skin: "#e8bf98", hat: "bald", hair: "#7a5a3a", jacket: "#e08a3c", armInk: true, pants: "#4a4038", boots: "#33261e" }, { build: "adult", skin: "#c98d62", hat: "hair", hair: "#2a1d1a", bun: "#2a1d1a", dress: "#d2527a", jacket: "#d2527a", armInk: true, pants: "#3b3f52", boots: "#5a3b2a" },
  { build: "tall", skin: "#f0caa6", hat: "cap", cap: "#4d7a3c", jacket: "#86a85a", armInk: true, pants: "#51483e", boots: "#33261e" }, { build: "stout", skin: "#e0aa7a", hat: "bonnet", hair: "#8a5a3a", dress: "#4a86b8", jacket: "#4a86b8", armInk: true, pants: "#3b3f52", boots: "#5a3b2a" }];
const RED = "#d8413a", c01 = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
const mat = (c: string, side: THREE.Side = THREE.FrontSide) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), side });

/** a round canopy of radius r, gores in two colours, an optional hole at the top; origin at its top */
const canopy = (r: number, a: string, b: string, hole: number) => {
  const N = 16, M = 6, pos: number[] = [], col: number[] = [], A = new THREE.Color(a), B = new THREE.Color(b), P = (i: number, j: number) => { const t = ((hole + (1 - hole) * (j / M)) * Math.PI) / 2, w = (i / N) * Math.PI * 2; return [r * Math.sin(t) * Math.cos(w), -r * 0.72 * (1 - Math.cos(t)), r * Math.sin(t) * Math.sin(w)]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], c = i % 2 ? A : B; for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }));
};
const egg = (r = 0.13) => { const g = new THREE.SphereGeometry(r, 16, 12); g.scale(1, 1.3, 1); return new THREE.Mesh(g, mat("#fbf1dc")); };

export const blockout = () => {
  const root = new THREE.Group(), add = (g: THREE.BufferGeometry, c: string) => { const m = new THREE.Mesh(g, mat(c, THREE.DoubleSide)); root.add(m); return m; };
  // the tower, its clock and balcony
  add(bbox([0, 13, 0], [5, 26, 5], 0.1), "#d9b98c"); for (let y = 3; y < 24; y += 3.5) add(bbox([0, y, 2.52], [5.15, 0.22, 0.2], 0.02), "#b98f63"); for (const y of [6, 13]) add(bbox([0, y + 1, 2.54], [1.1, 2, 0.1], 0.05), "#5d7f99");
  add(bbox([0, TOP + 5.2, 0], [5.6, 6.4, 5.6], 0.1), "#c89f70"); add(place(new THREE.CylinderGeometry(1.9, 1.9, 0.16, 40), [0, TOP + 5, 2.85], { pitch: Math.PI / 2 }), "#fff4d8"); add(place(new THREE.TorusGeometry(1.9, 0.12, 8, 40), [0, TOP + 5, 2.92]), "#8a5a34");
  add(rod([0, TOP + 5, 2.98], [0, TOP + 6.4, 2.98], 0.06), "#2b2433"); add(rod([0, TOP + 5, 2.98], [0.8, TOP + 5.5, 2.98], 0.07), "#2b2433"); add(place(new THREE.ConeGeometry(4.3, 5, 4), [0, TOP + 10.8, 0], { yaw: Math.PI / 4 }), "#a8443a");
  add(bbox([0, TOP - 0.12, 3.3], [5.2, 0.24, 1.8], 0.03), "#9a7a56"); add(bbox([0, TOP + 1, 2.56], [1.2, 2, 0.08], 0.03), "#6b4630");
  add(bbox([0, TOP + 0.86, RAIL_Z + 0.08], [5.2, 0.12, 0.16], 0.02), "#7d5637"); for (let x = -2.5; x <= 2.51; x += 0.5) add(bbox([x, TOP + 0.42, RAIL_Z + 0.08], [0.09, 0.8, 0.09], 0.02), "#8f6644");
  // the square, the houses round it, the fountain, the baker's stall
  add(place(new THREE.CylinderGeometry(24, 24, 0.1, 48), [0, -0.05, 6]), "#cdb594"); for (let i = 1; i < 6; i++) add(place(new THREE.TorusGeometry(i * 3.2, 0.05, 6, 60), [0, 0.01, 6], { pitch: Math.PI / 2 }), "#b39a7a");
  const HC = ["#e8c36a", "#d98a6a", "#8fb8b0", "#e7dcc3", "#c9a0b8", "#a9c08a"]; for (let i = 0; i < 13; i++) { const x = -27 + i * 4.5, h = 6 + ((i * 7) % 5), z = -5 - ((i * 5) % 4); if (Math.abs(x) < 3.2) continue; add(bbox([x, h / 2, z], [4.2, h, 5], 0.05), HC[i % 6]); add(place(new THREE.ConeGeometry(3.4, 3.2, 4), [x, h + 1.6, z], { yaw: Math.PI / 4 }), i % 2 ? "#a8443a" : "#8a4f3c"); for (const dx of [-1, 1]) for (let y = 1.6; y < h - 1; y += 2.4) add(bbox([x + dx, y, z + 2.52], [0.8, 1.1, 0.08], 0.02), "#4f6f86"); }
  add(lathe([[1.7, 0], [1.75, 0.6], [1.5, 0.62], [1.45, 0.25], [0, 0.25]], 28).translate(...FOUNTAIN), "#b8b2a6"); add(place(new THREE.CylinderGeometry(1.45, 1.45, 0.05, 28), [FOUNTAIN[0], 0.48, FOUNTAIN[2]]), "#5fb4d6"); add(rod([FOUNTAIN[0], 0, FOUNTAIN[2]], [FOUNTAIN[0], 2, FOUNTAIN[2]], 0.16), "#b8b2a6"); add(place(new THREE.SphereGeometry(0.42, 14, 10), [FOUNTAIN[0], 2.1, FOUNTAIN[2]]), "#b8b2a6");
  add(bbox([-9.6, 0.5, 8.2], [2.6, 1, 0.8], 0.03), "#9a6b42"); add(bbox([-9.6, 2.7, 7.6], [3, 0.12, 2], 0.03), "#d8413a"); for (const x of [-10.95, -8.25]) add(rod([x, 0, 8.4], [x, 2.7, 8.4], 0.06), "#6b4630");
  const loaves = new THREE.Group(); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8).scale(1.5, 0.8, 0.9), mat(i % 2 ? "#c9853f" : "#d99a52")); const sd = i % 2 ? 1 : -1, k = i >> 1; m.position.set(-9.3 + sd * (0.72 + (k % 2) * 0.5 - (k > 1 ? 0.12 : 0)), 1.16 + (k > 1 ? 0.33 : 0), 8.1); if (i === 8) { m.scale.setScalar(0.55); m.position.set(-9.05, 1.1, 8.35); } loaves.add(m); } root.add(loaves);
  add(bbox([MARK[0], 0.015, MARK[2]], [1.3, 0.02, 0.16], 0.005, { yaw: 0.78 }), "#f6efe0"); add(bbox([MARK[0], 0.016, MARK[2]], [1.3, 0.02, 0.16], 0.005, { yaw: -0.78 }), "#f6efe0");
  // the flying things
  const sheet = canopy(SHEET.r, "#7a4bb3", "#f0cf5a", 0), little = canopy(LITTLE.r, RED, "#f08a72", 0.22), e1 = egg(0.17), e2 = egg(0.13), e3 = egg(0.13), e4 = egg(0.13), pillow = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10).scale(1, 0.45, 0.8), mat("#8fb8e8")), wing = new THREE.Group();
  for (const s of [-1, 1]) { const w = new THREE.Mesh(bbox([s * 0.52, 0.06, 0], [0.95, 0.02, 0.5], 0.005, { roll: s * 0.18 }), mat("#f7f3e6", THREE.DoubleSide)); wing.add(w); }
  const splat = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 20), mat("#f4c430")), white = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.015, 20), mat("#fbf6ea")), chick = new THREE.Group();
  { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), mat("#ffd84a")), k = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8).rotateX(Math.PI / 2), mat("#f08a2c")); k.position.set(0, 0.01, 0.14); chick.add(b, k); for (const s of [-1, 1]) { const y = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), mat("#241726")); y.position.set(s * 0.05, 0.04, 0.105); chick.add(y); } }
  // the wind, drawn: it slips out from under the lifted rim, or straight up through the hole; and the fountain's splash
  const puffs = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat("#ffffff")); root.add(m); return m; }), drops = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat("#5fb4d6")); root.add(m); return m; });
  root.add(sheet, little, e1, e2, e3, e4, pillow, wing, splat, white, chick);
  const strings = (n: number) => Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), mat("#3a2c33")); root.add(m); return m; }), sS = strings(6), sL = strings(4), up = new THREE.Vector3(0, 1, 0);
  const tie = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.scale.set(1, l, 1); m.visible = true; };
  const hero = new LitCard(root), champ = new LitCard(root), mayor = new LitCard(root), folk = CROWD.map(() => new LitCard(root)), SPOT: V3[] = [[-3.0, 0, 5.2], [3.6, 0, 4.9], [-1.9, 0, 4.1], [0.75, 0, 4.0]];
  const say = (line: number) => WORDS_EST.filter((w) => w.line === line).map((w) => ({ w: w.w, s: w.f / 30, e: w.e / 30 })), quoted = (line: number, from: string) => say(line).filter((w) => w.s >= at(line, from) / 30 - 0.01);
  const Q4 = quoted(4, "you"), Q16 = quoted(16, "ha"), Q18 = say(18).slice(0, 3), sun: V3 = [0.5, 0.75, 0.45];

  /** a parachute held at the chest, a hole in it, scissors working through the cloth */
  const cutting = (col: string, rib: string, u: number, f: number, hole: number) => (g: Pen, i: OverInfo) => {
    const x = 300, y = i.chin + 122 * u, w = 172 * u, snip = Math.abs(Math.sin(f * 0.45)); const dome: [number, number][] = []; for (let k = 0; k <= 20; k++) { const a = Math.PI + (Math.PI * k) / 20; dome.push([x + w * Math.cos(a), y + 118 * u * Math.sin(a)]); } for (let k = 0; k <= 8; k++) dome.push([x + w - (2 * w * k) / 8, y + (k % 2 ? 16 : 4) * u]);
    g.poly(dome, col, 6); for (const d of [-0.55, 0, 0.55]) g.stroke([[x + d * 30 * u, y - 112 * u], [x + d * 1.5 * w, y + 4 * u]], 5, rib);
    g.ell(x - 8 * u, y - 76 * u, 44 * u * hole, 24 * u * hole, "#3a2030", 5); const H: [number, number] = [x + 82 * u, y - 82 * u]; for (const s of [-1, 1]) { const a = Math.PI - 0.1 + s * (0.08 + 0.26 * snip); g.band([[H[0], H[1]], [H[0] + 84 * u * Math.cos(a), H[1] + 84 * u * Math.sin(a)]], "#c9d1da", 12 * u, 4 * u, "round"); }
    const arm = (sh: [number, number], h: [number, number]) => { const e: [number, number] = [(sh[0] + h[0]) / 2 + (sh[0] < 300 ? -26 : 26) * u, Math.max(sh[1], h[1]) + 14 * u]; g.stroke([sh, e, h], 24 * u); g.stroke([sh, e, h], 16 * u, i.armCol); g.ell(h[0], h[1], 14 * u, 13 * u, i.skin, 5); };
    arm(i.sh[0], [x - 140 * u, y - 22 * u]); arm(i.sh[1], [H[0] + 14 * u, H[1] + 4 * u]);
  };
  const expr = (f: number, steps: [number, Expr][]) => { let e = steps[0][1]; for (const [x, v] of steps) if (f >= x) e = v; return e; };

  const frame = (f0: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) => {
    const f = Math.floor(f0 + 1e-6), t = f / 30, c = camAt(f0), out: [number, number] = [0, 1];
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.near = 0.05; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    for (const x of [sheet, little, e1, e2, e3, e4, pillow, wing, splat, white, chick, ...sS, ...sL, ...puffs, ...drops]) x.visible = false; loaves.visible = f >= start(19) && f < start(20);
    const who = (card: LitCard, o: Outfit, seed: number, p: V3, to: [number, number], front: FrontOpts, side = {}) => stand({ cam, sun, card, outfit: o, seed, t, at: p, to, act: { front, side } });
    for (const x of [hero, champ, mayor, ...folk]) x.visible = false;
    const day2 = f >= start(19) && f < start(20), spring = f >= start(20), HC2 = (p: V3): V3 => p;

    // ---- the balcony ----
    if (day2) who(hero, HERO, 5, [-9.3, 0, 7.3], [0.15, 1], { expr: f < at(19, "chick") ? "grin" : "smile", gesture: { name: "palm", k: gestureK(f, at(19, "chick") - 4, end(19)), side: 1, t } });
    else {
      const cut = f < at(2, "this"), done = f >= LITTLE.f0, hold = gestureK(f, at(12, "opens") - 8, LITTLE.f0 + 24);
      who(hero, HERO, 5, HERO_AT, f >= at(4, "you") - 6 && f < start(5) ? [0.5, 0.87] : out, cut || (f >= start(3) - 14 && f < start(5)) ? { expr: expr(f, [[0, "smile"], [at(4, "howls"), "doubt"]]), headTilt: cut ? -5 : 3, ...ownArms(cutting(RED, "#f08a72", 0.82, cut ? f : 0, cut ? 0.35 + 0.65 * c01(f / 80) : 1)) }
        : spring ? { expr: "smile_closed", gesture: { name: "cross", k: 1, t } } : { expr: expr(f, [[0, "neutral"], [start(12), "worry"], [at(12, "hand"), "neutral"], [start(13), "wow"], [start(16), "worry"]]), hipDrop: f >= start(16) ? 10 : 0, headTilt: f >= start(16) ? 8 : 0, shoulders: f >= start(16) ? -0.7 : 0, gesture: hold > 0 && !done ? { name: "palm", k: hold, side: 1, t } : undefined });
      const howl = f >= at(4, "howls") - 3 && f < at(4, "you") - 2, b = howl ? Math.abs(Math.sin(f * 0.5)) : 0, pt = gestureK(f, at(4, "you") - 5, end(4) + 4), ha = gestureK(f, at(16, "ha") - 3, end(16) + 6);
      who(champ, CHAMP, 43, CHAMP_AT, f >= at(4, "he") && f < start(5) ? [-0.5, 0.87] : out, spring ? { expr: "scheme", headTilt: -5, ...ownArms(cutting("#f0cf5a", "#7a4bb3", 0.74, f, 0.3 + 0.7 * c01((f - start(20)) / 80))) }
        : { expr: expr(f, [[0, "smug"], [at(4, "howls") - 3, "laugh"], [end(4) + 6, "smug"], [at(10, "stops"), "shock"], [start(12), "worry"], [at(16, "ha") - 4, "laugh"]]), talk: talkShape(Q4, t) ?? talkShape(Q16, t), tilt: 6 * b, headTilt: howl ? -8 + 6 * b : 0, shoulders: b, hipDrop: 7 * b, gesture: pt > 0 ? { name: "point", k: pt, side: -1, t } : ha > 0 ? { name: "up", k: ha, side: 1, t } : f >= start(3) - 14 && f < start(4) ? { name: "hips", k: 1, t } : undefined });
      if (f < SHEET.f0) { e2.visible = f > 100; e2.position.set(CHAMP_AT[0] + 0.55, TOP + 1.05, RAIL_Z + 0.08); sheet.visible = !spring; sheet.scale.set(0.42, 0.8, 0.42); sheet.position.set(CHAMP_AT[0] + 0.95, TOP + 1.75, CHAMP_AT[2] - 0.35); } else sheet.scale.setScalar(1);
    }
    // ---- the falls ----
    if (f >= start(5) - 1 && f < PILLOW.f1 + 45) { const p = pillowAt(f); if (f < PILLOW.f1) { e1.visible = pillow.visible = true; const y = f < PILLOW.f0 ? TOP + 0.95 + 0.5 * sm((f - start(5)) / 20) : p[1]; pillow.position.set(p[0], y, p[2]); pillow.rotation.z = (f - PILLOW.f0) * 0.09 * (f > PILLOW.f0 ? 1 : 0); e1.position.set(p[0], y + 0.27, p[2]); } else { splat.visible = white.visible = pillow.visible = true; splat.position.set(p[0], 0.05, p[2]); white.position.set(p[0], 0.03, p[2]); pillow.position.set(p[0] + 0.7, 0.2, p[2] + 0.1); } }
    if (f >= start(5) - 1 && f < WINGS.f1) { const p = f < WINGS.f0 ? [0.55, TOP + 1.2, 4.7] : wingsAt(f), q = wingsAt(f + 2); e3.visible = wing.visible = true; e3.position.set(p[0], p[1], p[2]); wing.position.set(p[0], p[1], p[2]); wing.rotation.set(0.55, -0.35, Math.atan2(q[1] - p[1], 1) * 0.4); }
    if (f >= SHEET.f0 && f < start(12)) { const s = sheetAt(f), k = 0.25 + 0.75 * s.open; sheet.visible = true; sheet.position.set(...s.top); sheet.scale.set(k, 0.6 + 0.4 * s.open, k); sheet.rotation.set(0, 0, s.swing * 0.55); sheet.updateMatrixWorld(); if (f < SHEET.f1) { e2.visible = true; e2.position.set(...s.egg); sS.forEach((m, i) => { const w = (i / 6) * Math.PI * 2 + 0.3; tie(m, new THREE.Vector3(SHEET.r * Math.cos(w), -SHEET.r * 0.72, SHEET.r * Math.sin(w)).applyMatrix4(sheet.matrixWorld), new THREE.Vector3(...s.egg)); }); } }
    if (f >= SHEET.f1 && !day2 && !spring) { splat.visible = white.visible = true; const y = MAYOR_AT[1] + (f >= start(17) ? 1.96 : 1.98); const m = f >= start(17) ? [MARK[0] + 1.0, MARK[2] - 0.1] : [MAYOR_AT[0], MAYOR_AT[2]]; white.position.set(m[0], y, m[1] + 0.02); splat.position.set(m[0], y + 0.03, m[1] + 0.03); white.scale.set(0.42, 3, 0.42); splat.scale.set(0.34, 4, 0.34); } else { white.scale.setScalar(1); splat.scale.setScalar(1); }
    if (f >= start(5) && f < start(19)) { const s = littleAt(f), fly = f >= LITTLE.f0; if (fly || f >= start(12)) { e4.visible = true; if (fly) { e4.position.set(...s.egg); little.visible = true; little.position.set(...s.top); little.scale.set(0.3 + 0.7 * s.open, f > LITTLE.f1 + 6 ? 0.35 : 0.5 + 0.5 * s.open, 0.3 + 0.7 * s.open); little.updateMatrixWorld(); sL.forEach((m, i) => { const w = (i / 4) * Math.PI * 2 + 0.5; tie(m, new THREE.Vector3(LITTLE.r * Math.cos(w), -LITTLE.r * 0.72, LITTLE.r * Math.sin(w)).applyMatrix4(little.matrixWorld), new THREE.Vector3(...s.egg)); }); } else { e4.visible = f >= at(12, "opens") - 2; e4.position.set(HERO_AT[0] + 0.36, TOP + 1.07, HERO_AT[2] + 0.03); } } }
    if (f >= at(17, "beak") - 3 && !spring) { chick.visible = true; const u = sm((f - at(17, "beak") + 3) / 10); if (day2) chick.position.set(-9.36, 1.13, 8.35); else chick.position.set(MARK[0], 0.2 + 0.17 * u, MARK[2]); chick.rotation.y = 0.15; }
    if (f >= at(9, "spills") - 4 && f < SHEET.f1) { const s = sheetAt(f), sd = Math.sign(s.swing) || 1, k = Math.min(1, Math.abs(s.swing) * 1.6); if (k > 0.12) puffs.forEach((m, i) => { const u = ((f * 0.045 + i / 14) % 1), rim = new THREE.Vector3(sd * SHEET.r, -SHEET.r * 0.72, (((i * 5) % 7) / 6 - 0.5) * 1.2).applyMatrix4(sheet.matrixWorld); m.visible = true; m.position.set(rim.x + sd * u * 1.1, rim.y + 0.25 + 1.1 * u, rim.z + 0.2); m.scale.set(0.24 * k * (1 - u * 0.7), 0.07 * k, 0.07 * k); m.rotation.z = sd * 0.8; }); }
    if (f >= LITTLE.f0 + 12 && f < LITTLE.f1) { const s = littleAt(f); puffs.slice(0, 7).forEach((m, i) => { const u = (f * 0.06 + i / 7) % 1; m.visible = true; m.position.set(s.top[0] + 0.05 * Math.sin(i * 2), s.top[1] + 0.02 + 0.75 * u, s.top[2]); m.scale.set(0.028, 0.1 * (1 - 0.6 * u), 0.028); m.rotation.z = 0; }); }
    if (f >= WINGS.f1 - 3 && f < start(8)) { const u = (f - WINGS.f1 + 3) / 14; drops.forEach((m, i) => { const a = i * 0.52; m.visible = u < 1.4; m.position.set(FOUNTAIN[0] + 0.7 + Math.cos(a) * u * 0.9, 0.5 + 2.4 * u * (1.25 - u) * (0.6 + (i % 3) * 0.3), FOUNTAIN[2] + 0.6 + Math.sin(a) * u * 0.6); }); wing.visible = true; wing.position.set(FOUNTAIN[0] + 0.7, 0.62, FOUNTAIN[2] + 0.7); wing.rotation.set(0.5, -0.4, 0.35); e3.visible = true; e3.position.set(FOUNTAIN[0] + 0.7, 0.58, FOUNTAIN[2] + 0.75); }
    // ---- the square ----
    if (!day2 && !spring) {
      const gasp = f >= start(16) && f < start(17), q = gestureK(f, at(18, "count") - 6, end(18) + 6);
      who(mayor, MAYOR, 71, f >= start(17) ? [MARK[0] + 1.0, 0, MARK[2] - 0.1] : MAYOR_AT, f >= start(17) ? [-0.75, 0.66] : out, { expr: expr(f, [[0, "neutral"], [start(11) - 20, "wow"], [SHEET.f1, "pained"], [start(17), "doubt"]]), talk: talkShape(Q18, t), headTilt: f < SHEET.f1 && f > start(9) ? -8 : f >= start(17) ? 5 : 0, gesture: q > 0 ? { name: "shrug", k: q, t } : undefined });
      folk.forEach((x, i) => who(x, CROWD[i], 90 + i, HC2(SPOT[i]), [(MARK[0] - SPOT[i][0]) * 0.2, 1], { expr: gasp ? "shock" : f > start(17) ? "wow" : (["neutral", "smile", "wow", "neutral"] as Expr[])[i], headTilt: -4 }));
    } else if (day2) folk.slice(1, 3).forEach((x, i) => who(x, CROWD[i + 1], 91 + i, [-10.9 + i * 3.1, 0, 6.2], out, { expr: "smile" }));
    return { dof: { cInf: c.blur, focus: c.focus } };
  };
  return { root, frame, moments: momentsAt, cast: { hero, champ, mayor }, scene: SCENE };
};
