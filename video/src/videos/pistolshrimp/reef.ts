// Scenery for the pistol-shrimp short, all procedural (no Kenney props): the reef (painted sand with animated
// caustics, the burrow, rounded rocks, branching / brain / tube corals, swaying seaweed ribbons, god rays, marine
// snow), the colony field and the sea surface seen from below, the lab (room, bench, table, fish tank, high-speed
// camera on a tripod), and space (star field, the sun). Static parts are merged per material (Batch); the few moving
// parts (seaweed, caustics, snow, rays, the camera's record light) are returned for world.ts to pose per frame.
import * as THREE from "three";
import { V, Batch, lam } from "./build";
import { ctex, rng } from "./paint";
import { NOINK } from "./ink";
import * as S from "./story";

// ---------------- painted textures ----------------
const sandTex = () => ctex("sandHD", 1024, 1024, (g, r) => {
  g.fillStyle = "#e8d6a8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(196,170,120,0.22)" : "rgba(255,246,220,0.25)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 4 + r() * 14, 2 + r() * 6, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(170,140,95,0.28)"; g.lineWidth = 5;
  for (let k = 0; k < 14; k++) { // soft ripples
    const y0 = k * 74 + r() * 20; g.beginPath();
    for (let x = 0; x <= 1024; x += 16) { const y = y0 + 10 * Math.sin(x / 70 + k) + 6 * Math.sin(x / 23 + k * 2); if (x) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? "#f6efe2" : "#c9b48a"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); g.fill(); } // shell bits
});
/** caustic web (white lines on black, used additively) */
const causticTex = () => ctex("caustic", 512, 512, (g, r) => {
  g.fillStyle = "#000000"; g.fillRect(0, 0, 512, 512);
  const pts: [number, number][] = [];
  for (let i = 0; i < 46; i++) pts.push([r() * 512, r() * 512]);
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineCap = "round";
  for (const [x, y] of pts) for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
    g.lineWidth = 3 + r() * 4; g.beginPath();
    const n = 7, R = 30 + r() * 26;
    for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI * 2, rr = R * (0.75 + 0.5 * Math.sin(a * 3 + x)); const px = x + dx + rr * Math.cos(a), py = y + dy + rr * Math.sin(a); if (k) g.lineTo(px, py); else g.moveTo(px, py); }
    g.stroke();
  }
});
const rockTex = (key: string, base: string) => ctex("rock" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "rgba(60,70,80,0.18)" : "rgba(255,255,255,0.14)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 26, 4 + r() * 16, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = ["#7fbf6a", "#c46aa8", "#e7a04a"][i % 3]; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 18, 6 + r() * 10, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
const brainTex = () => ctex("brainCoral", 512, 512, (g, r) => {
  g.fillStyle = "#e9c25a"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(150,100,30,0.6)"; g.lineWidth = 7; g.lineCap = "round";
  for (let k = 0; k < 26; k++) {
    let x = r() * 512, y = r() * 512, a = r() * 6.28; g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < 26; i++) { a += (r() - 0.5) * 1.6; x += 12 * Math.cos(a); y += 12 * Math.sin(a); g.lineTo(x, y); }
    g.stroke();
  }
});
const wallTex = () => ctex("labWall", 512, 512, (g) => {
  g.fillStyle = "#dfe8e6"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#c8d6d3"; g.fillRect(0, 400, 512, 112);
  g.fillStyle = "#9fb3b0"; g.fillRect(0, 396, 512, 8);
});
const tileTex = () => ctex("labTile", 512, 512, (g, r) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#d8d2c6" : "#cbc4b6"; g.fillRect(x * 128, y * 128, 128, 128); }
  g.strokeStyle = "rgba(90,80,70,0.35)"; g.lineWidth = 3;
  for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke(); }
  for (let i = 0; i < 80; i++) { g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(r() * 512, r() * 512, 3, 3); }
});
/** a text-free poster: a shrimp diagram with arrows and a bubble */
const posterTex = () => ctex("labPoster", 512, 700, (g) => {
  g.fillStyle = "#fbf6e9"; g.fillRect(0, 0, 512, 700);
  g.strokeStyle = "#2b3a55"; g.lineWidth = 10; g.strokeRect(14, 14, 484, 672);
  g.fillStyle = "#f2784a"; g.beginPath(); g.ellipse(230, 330, 150, 70, 0, 0, 7); g.fill();
  g.fillStyle = "#f06a3c"; g.beginPath(); g.ellipse(400, 270, 70, 44, -0.2, 0, 7); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.ellipse(230, 330, 150, 70, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(400, 270, 70, 44, -0.2, 0, 7); g.stroke();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(160, 300, 22, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#241726"; g.beginPath(); g.arc(165, 302, 9, 0, 7); g.fill();
  g.strokeStyle = "#5fb0e0"; g.lineWidth = 8; g.beginPath(); g.arc(480, 260, 26, 0, 7); g.stroke();
  for (let i = 0; i < 5; i++) { g.fillStyle = "#9aa3b5"; g.fillRect(60, 470 + i * 38, 260 + (i % 2) * 110, 14); }
  g.strokeStyle = "#c0353a"; g.lineWidth = 6; g.beginPath(); g.moveTo(420, 380); g.lineTo(470, 300); g.stroke();
});
const surfaceTex = () => ctex("seaSurface", 1024, 1024, (g, r) => {
  g.fillStyle = "#8fe0ea"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineCap = "round";
  for (let i = 0; i < 140; i++) { g.lineWidth = 3 + r() * 6; const x = r() * 1024, y = r() * 1024, w = 30 + r() * 90; g.beginPath(); g.ellipse(x, y, w, w * 0.45, r() * 3, 0, 4); g.stroke(); }
});
export const rayTex = () => ctex("godRay", 128, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "rgba(255,255,255,0.0)"); gr.addColorStop(0.15, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0.0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
  const gx = g.createLinearGradient(0, 0, 128, 0);
  gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.5, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = gx; g.fillRect(0, 0, 128, 512); g.globalCompositeOperation = "source-over";
});
export const softDot = () => ctex("softDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
export const glowTex = () => ctex("glowHD", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = Math.min(1, 1.0 * Math.exp(-((u / 0.12) ** 2)) + 0.5 * Math.exp(-((u / 0.35) ** 2)) + 0.18 * Math.exp(-((u / 0.7) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.85) / 0.15)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * a);
  }
  g.putImageData(im, 0, 0);
});

// ---------------- pieces ----------------
const rockGeo = (seed: number) => {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute, r = rng(seed);
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.16 * Math.sin(3 * x + ph[0]) * Math.cos(2.5 * z + ph[1]) + 0.1 * Math.sin(4 * y + ph[2]);
    p.setXYZ(i, x * k, Math.max(-0.25, y) * k, z * k);
  }
  g.computeVertexNormals();
  return g;
};
const rock = (b: Batch, mat: THREE.Material, x: number, z: number, s: number, h: number, seed: number) =>
  b.add(rockGeo(seed), mat, new THREE.Matrix4().compose(V(x, 0.05 * s, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), seed), V(s, s * h, s * 0.9)));
/** staghorn coral: recursive tapered branches */
const coral = (b: Batch, mat: THREE.Material, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed);
  const branch = (o: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    const end = o.clone().addScaledVector(dir, len);
    const geo = new THREE.CylinderGeometry(rad * 0.7, rad, len, 10, 1);
    geo.translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
    b.add(geo, mat, new THREE.Matrix4().compose(o, q, V(1, 1, 1)));
    const tip = new THREE.SphereGeometry(rad * 0.7, 10, 8);
    b.add(tip, mat, new THREE.Matrix4().makeTranslation(end.x, end.y, end.z));
    if (depth <= 0) return;
    const n = 2 + (r() > 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const d = dir.clone().add(V((r() - 0.5) * 1.3, 0.35 + r() * 0.3, (r() - 0.5) * 1.3)).normalize();
      branch(end, d, len * (0.6 + r() * 0.2), rad * 0.72, depth - 1);
    }
  };
  branch(V(x, 0, z), V(0, 1, 0), 0.28 * s, 0.06 * s, 3);
};
const brain = (b: Batch, mat: THREE.Material, x: number, z: number, s: number) => {
  const g = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  b.add(g, mat, new THREE.Matrix4().compose(V(x, -0.02, z), new THREE.Quaternion(), V(s, s * 0.72, s)));
};
const tubes = (b: Batch, outer: THREE.Material, inner: THREE.Material, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    const h = (0.35 + r() * 0.45) * s, rad = (0.07 + r() * 0.04) * s, a = (i / 4) * Math.PI * 2 + r(), d = i ? 0.11 * s : 0;
    const px = x + d * Math.cos(a), pz = z + d * Math.sin(a);
    const g = new THREE.CylinderGeometry(rad * 1.1, rad * 0.9, h, 16, 1, true); g.translate(0, h / 2, 0);
    b.add(g, outer, new THREE.Matrix4().makeTranslation(px, 0, pz));
    const top = new THREE.CircleGeometry(rad * 1.05, 16); top.rotateX(-Math.PI / 2); top.translate(0, h - 0.01, 0);
    b.add(top, inner, new THREE.Matrix4().makeTranslation(px, 0, pz));
  }
};

/** a seaweed ribbon: a vertical strip rebuilt every frame (sway) */
export class Weed {
  mesh: THREE.Mesh; private pos: Float32Array; private n = 14;
  constructor(parent: THREE.Object3D, public x: number, public z: number, public h: number, public w: number, public seed: number, mat: THREE.Material) {
    const n = this.n, g = new THREE.BufferGeometry();
    this.pos = new Float32Array((n + 1) * 2 * 3);
    const uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) { uv.push(0, i / n, 1, i / n); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    parent.add(this.mesh);
    this.update(0);
  }
  update(t: number) {
    const n = this.n, p = this.pos;
    for (let i = 0; i <= n; i++) {
      const u = i / n, y = u * this.h, sw = 0.22 * this.h * u * u * Math.sin(t * 0.9 + this.seed + u * 2.2), sz = 0.08 * this.h * u * Math.cos(t * 0.7 + this.seed * 1.7);
      const w = this.w * (1 - 0.65 * u) * (0.85 + 0.15 * Math.sin(u * 9 + this.seed));
      const k = i * 6;
      p[k] = this.x + sw - w / 2; p[k + 1] = y; p[k + 2] = this.z + sz;
      p[k + 3] = this.x + sw + w / 2; p[k + 4] = y; p[k + 5] = this.z + sz;
    }
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  }
}

export type Moving = {
  weeds: Weed[]; caustics: THREE.Mesh[]; rays: THREE.Mesh[]; snow: THREE.Points[]; recLight: THREE.Mesh; tankShrimpAt: THREE.Vector3;
  surface: THREE.Mesh; sun: THREE.Mesh; stars: THREE.Points;
};

const snowCloud = (parent: THREE.Object3D, cx: number, cz: number, sx: number, sy: number, sz: number, n: number, seed: number) => {
  const r = rng(seed), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = cx + (r() - 0.5) * sx; pos[i * 3 + 1] = r() * sy; pos[i * 3 + 2] = cz + (r() - 0.5) * sz; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  (g as THREE.BufferGeometry & { base?: Float32Array }).base = pos.slice();
  const m = new THREE.PointsMaterial({ map: softDot(), size: 0.012, sizeAttenuation: true, transparent: true, opacity: 0.55, depthWrite: false, color: new THREE.Color(0.9, 1.0, 1.0) });
  const pts = new THREE.Points(g, m); pts.layers.set(NOINK); pts.frustumCulled = false; parent.add(pts);
  return pts;
};
const godRays = (parent: THREE.Object3D, cx: number, cz: number, n: number, spread: number, h: number, seed: number) => {
  const r = rng(seed), out: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) {
    const w = 0.6 + r() * 1.4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: rayTex(), color: new THREE.Color(0.55, 0.85, 0.9), transparent: true, opacity: 0.16,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.position.set(cx + (r() - 0.5) * spread, h / 2 - 0.3, cz - 1.5 - r() * spread * 0.6);
    m.rotation.set(0, (r() - 0.5) * 0.6, 0.25 + (r() - 0.5) * 0.12);
    m.layers.set(NOINK); m.renderOrder = 3;
    (m.userData as { ph: number }).ph = r() * 6;
    parent.add(m); out.push(m);
  }
  return out;
};

/** builds every place; returns the moving parts */
export const buildAll = (root: THREE.Object3D): Moving => {
  const b = new Batch();
  const sandM = lam("sand", () => { const t = sandTex().clone(); t.repeat.set(36, 36); t.needsUpdate = true; return { map: t }; });
  const rockM = [lam("rockA", () => ({ map: rockTex("A", "#9aa6ad") })), lam("rockB", () => ({ map: rockTex("B", "#a89f94") }))];
  const coralM = [lam("coralPink", () => ({ color: "#ff7aa8" })), lam("coralOrange", () => ({ color: "#ff9a4a" })), lam("coralPurple", () => ({ color: "#a774e0" }))];
  const brainM = lam("brain", () => ({ map: brainTex() }));
  const tubeM = lam("tube", () => ({ color: "#8a5ad0", side: THREE.DoubleSide })), tubeIn = lam("tubeIn", () => ({ color: "#3a2050" }));
  const weedM = [lam("weedA", () => ({ color: "#4fa64a", side: THREE.DoubleSide })), lam("weedB", () => ({ color: "#6dbb4f", side: THREE.DoubleSide })), lam("weedC", () => ({ color: "#3d8f5c", side: THREE.DoubleSide }))];
  const weeds: Weed[] = [], caustics: THREE.Mesh[] = [], snow: THREE.Points[] = [], rays: THREE.Mesh[] = [];

  // ---- sea floors (reef + colony share one big floor) ----
  const floor = new THREE.Mesh(new THREE.CircleGeometry(130, 64).rotateX(-Math.PI / 2), sandM);
  floor.position.set(20, 0, 0); floor.receiveShadow = true; root.add(floor);
  const cMat = new THREE.MeshBasicMaterial({ map: (() => { const t = causticTex().clone(); t.repeat.set(26, 26); t.needsUpdate = true; return t; })(), color: new THREE.Color(0.22, 0.3, 0.3),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
  for (const [cx, k] of [[0, 1], [S.COL[0], 1]] as const) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), cMat);
    c.position.set(cx, 0.004 * k, 0); c.layers.set(NOINK); c.renderOrder = 1; root.add(c); caustics.push(c);
  }
  // ---- the reef around the shrimp ----
  // burrow: a dark hole with a low sand rim
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2a2730" }));
  hole.position.set(S.BURROW[0], 0.006, S.BURROW[2]); hole.layers.set(NOINK); root.add(hole);
  const rim = new THREE.TorusGeometry(0.14, 0.045, 10, 32); rim.rotateX(Math.PI / 2);
  b.add(rim, sandM, new THREE.Matrix4().compose(V(S.BURROW[0], 0.012, S.BURROW[2]), new THREE.Quaternion(), V(1, 0.6, 1)));
  rock(b, rockM[0], S.ROCK[0], S.ROCK[2], 0.55, 0.8, 3);
  rock(b, rockM[1], -1.6, -1.4, 0.8, 0.9, 7);
  rock(b, rockM[0], 1.9, -1.8, 0.9, 0.75, 11);
  rock(b, rockM[1], 3.4, -0.6, 0.6, 0.8, 13);
  rock(b, rockM[0], -2.6, 0.6, 0.7, 0.7, 17);
  rock(b, rockM[1], 0.6, -3.4, 1.2, 0.8, 19);
  rock(b, rockM[0], 1.25, -0.75, 0.28, 0.7, 23);
  coral(b, coralM[0], 1.15, -1.25, 1.1, 5); coral(b, coralM[1], -1.1, -0.9, 0.9, 9); coral(b, coralM[2], 2.6, -2.4, 1.3, 15);
  coral(b, coralM[0], -2.2, -2.6, 1.4, 21); coral(b, coralM[1], 3.8, 0.8, 1.0, 25); coral(b, coralM[2], -0.2, -2.0, 1.0, 27);
  brain(b, brainM, 0.55, -1.0, 0.32); brain(b, brainM, -1.9, -0.3, 0.42); brain(b, brainM, 2.2, -0.9, 0.36);
  tubes(b, tubeM, tubeIn, -0.55, -1.35, 1.0, 31); tubes(b, tubeM, tubeIn, 1.7, -2.9, 1.3, 33); tubes(b, tubeM, tubeIn, -3.2, -1.2, 1.2, 35);
  const wr = rng(41);
  for (let i = 0; i < 16; i++) {
    const a = wr() * Math.PI * 2, d = 1.2 + wr() * 3.2, x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 0.6;
    weeds.push(new Weed(root, x, z, 0.6 + wr() * 0.9, 0.08 + wr() * 0.05, i * 1.3, weedM[i % 3]));
  }
  rays.push(...godRays(root, 0.5, 0, 7, 5, 9, 51));
  snow.push(snowCloud(root, 0.4, 0.4, 7, 3, 7, 700, 61));
  // ---- the colony field ----
  const cr = rng(71);
  for (let i = 0; i < 14; i++) {
    const x = S.COL[0] + (cr() - 0.5) * 18, z = -3 - cr() * 9;
    if (i % 3 === 0) coral(b, coralM[i % 3], x, z, 1.2 + cr(), 80 + i); else rock(b, rockM[i % 2], x, z, 0.6 + cr() * 0.9, 0.8, 90 + i);
  }
  for (const [dx, dz] of [[-6.5, 1.5], [6.8, 0.8], [-5.5, 4.5], [6.2, 4.8]] as const) rock(b, rockM[0], S.COL[0] + dx, S.COL[2] + dz, 0.9, 0.8, 101 + dx);
  for (let i = 0; i < 14; i++) weeds.push(new Weed(root, S.COL[0] + (cr() - 0.5) * 16, -2.5 - cr() * 8, 1.2 + cr() * 1.4, 0.12, 50 + i, weedM[i % 3]));
  rays.push(...godRays(root, S.COL[0], 0, 9, 10, 14, 53));
  snow.push(snowCloud(root, S.COL[0], 1.5, 18, 9, 16, 900, 63));
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: (() => { const t = surfaceTex().clone(); t.repeat.set(12, 12); t.needsUpdate = true; return t; })(),
    color: new THREE.Color(1.15, 1.2, 1.2), fog: true, side: THREE.DoubleSide }));
  surface.position.set(S.COL[0], S.SURF_Y, 0); surface.layers.set(NOINK); root.add(surface);

  // ---- the lab ----
  const L = S.LAB;
  const wallM = lam("labWall", () => ({ map: wallTex() })), tileM = lam("labTile", () => { const t = tileTex().clone(); t.repeat.set(5, 4); t.needsUpdate = true; return { map: t }; });
  const woodM = lam("labWood", () => ({ color: "#b98a5a" })), metalM = lam("labMetal", () => ({ color: "#9aa3ad" })), darkM = lam("labDark", () => ({ color: "#2e3138" }));
  const benchM = lam("labBench", () => ({ color: "#5b6b7a" })), topM = lam("labTop", () => ({ color: "#2f3a44" }));
  const box = (mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.add(g, mat, new THREE.Matrix4().makeTranslation(L[0] + (x0 + x1) / 2, L[1] + (y0 + y1) / 2, L[2] + (z0 + z1) / 2));
  };
  box(tileM, -4.5, 6, -0.1, 0, -2.6, 5);
  box(wallM, -4.5, 6, 0, 3.2, -2.75, -2.6);
  box(wallM, -4.6, -4.5, 0, 3.2, -2.6, 5);
  box(wallM, 6, 6.1, 0, 3.2, -2.6, 5);
  // back bench with cupboards, a sink, flasks
  box(benchM, -3.8, 5.2, 0, 0.88, -2.6, -1.95); box(topM, -3.9, 5.3, 0.88, 0.94, -2.65, -1.9);
  for (let i = 0; i < 9; i++) box(darkM, -3.6 + i * 0.98, -3.58 + i * 0.98, 0.15, 0.75, -1.949, -1.94);
  const flaskM = [lam("flaskA", () => ({ color: "#7fd3e8" })), lam("flaskB", () => ({ color: "#b8e07a" })), lam("flaskC", () => ({ color: "#f2a0c0" }))];
  for (let i = 0; i < 7; i++) {
    const x = -3.2 + i * 1.15, h = 0.18 + (i % 3) * 0.08;
    const g = new THREE.CylinderGeometry(0.05, 0.09, h, 16); g.translate(0, h / 2, 0);
    b.add(g, flaskM[i % 3], new THREE.Matrix4().makeTranslation(L[0] + x, 0.94, L[2] - 2.25));
    const n = new THREE.CylinderGeometry(0.025, 0.03, 0.12, 12); n.translate(0, h + 0.06, 0);
    b.add(n, flaskM[i % 3], new THREE.Matrix4().makeTranslation(L[0] + x, 0.94, L[2] - 2.25));
  }
  // wall shelves
  for (const y of [1.6, 2.1]) box(woodM, -3.5, 1.0, y, y + 0.04, -2.6, -2.35);
  // window (bright) + poster
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.75, 1.85), fog: false }));
  win.position.set(L[0] + 3.0, 1.85, L[2] - 2.59); win.layers.set(NOINK); root.add(win);
  box(lam("winFrame", () => ({ color: "#f4f1ea" })), 2.15, 3.85, 1.25, 1.3, -2.6, -2.5);
  for (const x of [2.18, 3.0, 3.82]) box(lam("winFrame", () => ({ color: "#f4f1ea" })), x - 0.03, x + 0.03, 1.3, 2.4, -2.6, -2.55);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.85), lam("poster", () => ({ map: posterTex() })));
  poster.position.set(L[0] + 1.6, 1.85, L[2] - 2.59); root.add(poster);
  // the table + the tank
  box(woodM, -0.85, 0.85, S.TABLE_Y - 0.05, S.TABLE_Y, -0.42, 0.42);
  for (const [x, z] of [[-0.78, -0.36], [0.78, -0.36], [-0.78, 0.36], [0.78, 0.36]]) box(metalM, x - 0.03, x + 0.03, 0, S.TABLE_Y - 0.05, z - 0.03, z + 0.03);
  const T = S.TANK, ty = S.TABLE_Y;
  box(lam("tankSand", () => ({ color: "#e8d6a8" })), -T.w / 2 + 0.01, T.w / 2 - 0.01, ty, ty + 0.04, -T.d / 2 + 0.01, T.d / 2 - 0.01);
  rock(b, rockM[0], L[0] - 0.18, L[2] - 0.08, 0.07, 0.8, 201);
  // tank frame: top + bottom rims and four corner posts (the glass itself is too faint to carry an outline)
  for (const [y0, y1] of [[ty + T.h - 0.01, ty + T.h + 0.015], [ty, ty + 0.02]]) {
    box(darkM, -T.w / 2 - 0.012, T.w / 2 + 0.012, y0, y1, -T.d / 2 - 0.012, -T.d / 2 + 0.008);
    box(darkM, -T.w / 2 - 0.012, T.w / 2 + 0.012, y0, y1, T.d / 2 - 0.008, T.d / 2 + 0.012);
    box(darkM, -T.w / 2 - 0.012, -T.w / 2 + 0.008, y0, y1, -T.d / 2, T.d / 2);
    box(darkM, T.w / 2 - 0.008, T.w / 2 + 0.012, y0, y1, -T.d / 2, T.d / 2);
  }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(darkM, sx * T.w / 2 - 0.01, sx * T.w / 2 + 0.01, ty, ty + T.h, sz * T.d / 2 - 0.01, sz * T.d / 2 + 0.01);
  const water = new THREE.Mesh(new THREE.BoxGeometry(T.w - 0.02, T.h - 0.06, T.d - 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color("#5fc4e0"), transparent: true, opacity: 0.22, depthWrite: false }));
  water.position.set(L[0], ty + (T.h - 0.06) / 2 + 0.005, L[2]); water.renderOrder = 2; water.layers.set(NOINK); root.add(water);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(T.w, T.h, T.d), new THREE.MeshBasicMaterial({ color: new THREE.Color("#d9f4ff"), transparent: true, opacity: 0.12, depthWrite: false }));
  glass.position.set(L[0], ty + T.h / 2, L[2]); glass.renderOrder = 3; root.add(glass);
  // the high-speed camera on its tripod (lens toward the tank, -z)
  const H = S.HSC, hy = 1.12;
  const cam = new THREE.BoxGeometry(0.22, 0.2, 0.42); b.add(cam, darkM, new THREE.Matrix4().makeTranslation(H[0], hy, H[2]));
  const lens = new THREE.CylinderGeometry(0.075, 0.085, 0.2, 24); lens.rotateX(Math.PI / 2); b.add(lens, lam("lensBody", () => ({ color: "#1e2026" })), new THREE.Matrix4().makeTranslation(H[0], hy, H[2] - 0.3));
  const glassL = new THREE.CircleGeometry(0.062, 24); b.add(glassL, lam("lensGlass", () => ({ color: "#3d6a8a" })), new THREE.Matrix4().compose(V(H[0], hy, H[2] - 0.401), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI), V(1, 1, 1)));
  const head = new THREE.CylinderGeometry(0.05, 0.06, 0.08, 16); b.add(head, metalM, new THREE.Matrix4().makeTranslation(H[0], hy - 0.14, H[2]));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5, foot = V(H[0] + 0.38 * Math.cos(a), 0, H[2] + 0.38 * Math.sin(a)), top = V(H[0], hy - 0.17, H[2]);
    const len = foot.distanceTo(top), g = new THREE.CylinderGeometry(0.014, 0.018, len, 8); g.translate(0, len / 2, 0);
    b.add(g, metalM, new THREE.Matrix4().compose(foot, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), top.clone().sub(foot).normalize()), V(1, 1, 1)));
  }
  const recLight = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.05, 0.05) }));
  recLight.position.set(H[0] + 0.06, hy + 0.115, H[2] + 0.12); root.add(recLight);

  // ---- space ----
  const sp = rng(301), np = 1400, spos = new Float32Array(np * 3);
  for (let i = 0; i < np; i++) {
    const u = sp() * 2 - 1, a = sp() * Math.PI * 2, r = 400, s = Math.sqrt(1 - u * u);
    spos[i * 3] = S.SPACE[0] + r * s * Math.cos(a); spos[i * 3 + 1] = S.SPACE[1] + r * u; spos[i * 3 + 2] = S.SPACE[2] + r * s * Math.sin(a);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(spos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: softDot(), size: 3.2, sizeAttenuation: false, color: new THREE.Color(1.2, 1.2, 1.3), transparent: true, depthWrite: false, fog: false }));
  stars.layers.set(NOINK); stars.frustumCulled = false; root.add(stars);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(S.SUN_R, 48, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(7.0, 4.6, 2.2), fog: false }));
  sun.position.set(...S.SUN_C); sun.layers.set(NOINK); root.add(sun);

  b.build(root);
  return { weeds, caustics, rays, snow, recLight, tankShrimpAt: V(L[0] + 0.06, S.TABLE_Y + 0.04, L[2] + 0.02), surface, sun, stars };
};
