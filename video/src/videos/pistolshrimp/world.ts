// The whole short as one three.js scene: the water column (or lab / space background) as a sky shader, the reef,
// colony, lab and space from reef.ts, the cast and effect cards from cast.ts, additive HDR glow sprites, and the 3D
// cavitation bubble. update(id, f, camera) poses everything for shot `id` at frame f.
import * as THREE from "three";
import { V, Kit } from "./build";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, GEOS, GeoKey } from "./cast";
import { buildAll, Moving, glowTex } from "./reef";
import * as S from "./story";
import { FPS, SHOTS, camAt, ShotDef } from "./story";

/** no Kenney props in this short: everything is procedural */
export const loadKit = () => Promise.resolve({} as Kit);

// the cavitation bubble: clear water-glass with a bright fresnel rim and a highlight (outlined by the world ink)
const bubbleMat = () => new THREE.ShaderMaterial({
  uniforms: {},
  vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
  fragmentShader: `varying vec3 vN; varying vec3 vV;
    void main(){ float r = 1.0 - max(dot(normalize(vN), normalize(vV)), 0.0);
      float hl = smoothstep(0.92, 0.98, dot(normalize(vN), normalize(vec3(-0.45, 0.6, 0.65))));
      vec3 c = mix(vec3(0.75, 0.95, 1.0), vec3(1.0), hl);
      gl_FragColor = vec4(c * (1.0 + hl), clamp(0.12 + 0.75 * r * r + hl, 0.0, 1.0)); }`,
  transparent: true, depthWrite: true,
});

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors = new Map<GeoKey, Actor[]>();
  private fxs: Fx[] = [];
  private glows: THREE.Sprite[] = [];
  private bubble: THREE.Mesh;
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#2f8fbd", 3, 32);
  private sunCache = new Map<number, THREE.Vector3>();
  private rrCache = new Map<number, number>();
  private mv: Moving;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.mv = buildAll(R);
    this.bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), bubbleMat());
    this.bubble.renderOrder = 4; this.bubble.visible = false; this.bubble.castShadow = false;
    R.add(this.bubble);
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(geo: GeoKey, i: number) {
    let list = this.actors.get(geo);
    if (!list) { list = []; this.actors.set(geo, list); }
    while (list.length <= i) list.push(new Actor(this.root, GEOS[geo]));
    return list[i];
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  private glow(i: number) {
    while (this.glows.length <= i) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1, 1, 1), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      sp.layers.set(NOINK); sp.renderOrder = 6; sp.frustumCulled = false; sp.visible = false; this.root.add(sp); this.glows.push(sp);
    }
    return this.glows[i];
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.02; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look);
    cam.layers.enable(NOINK);
    const Kl = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // shadow map kept still per shot: one size per shot, centre snapped to the shadow-texel grid (no shimmer)
    let Rr = this.rrCache.get(id);
    if (Rr === undefined) {
      let sum = 0, n = 0;
      for (let ff = s.a; ff < s.b; ff += 3) { const cc = camAt(id, ff); sum += Math.hypot(cc.look[0] - cc.pos[0], cc.look[1] - cc.pos[1], cc.look[2] - cc.pos[2]); n++; }
      Rr = Math.ceil(THREE.MathUtils.clamp((sum / Math.max(1, n)) * 1.15 + 3, 4, 40));
      this.rrCache.set(id, Rr);
    }
    const lf = sunDir.clone().negate(), lr = lf.clone().cross(V(0, 1, 0)).normalize(), lu = lr.clone().cross(lf).normalize();
    const texel = (2 * Rr) / this.sun.shadow.mapSize.x, snap = (v: number) => Math.round(v / texel) * texel;
    const sfocus = lr.clone().multiplyScalar(snap(focus.dot(lr))).addScaledVector(lu, snap(focus.dot(lu))).addScaledVector(lf, focus.dot(lf));
    this.sun.position.copy(sfocus).addScaledVector(sunDir, 120); this.sun.target.position.copy(sfocus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 10; sc.far = 260; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 6);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...Kl.bounce); TONE.uSat.value = Kl.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    Kl.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = Kl.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;

    // ---- moving scenery ----
    const sea = s.light === "sea";
    if (sea) {
      const nearCol = cam.position.x > S.COL[0] / 2;
      for (const w of this.mv.weeds) { const show = (w.x > S.COL[0] / 2) === nearCol; w.mesh.visible = show; if (show) w.update(t); }
      this.mv.caustics.forEach((m, i) => { const mp = (m.material as THREE.MeshBasicMaterial).map!; mp.offset.set(0.02 * Math.sin(t * 0.35 + i), (t * 0.012) % 1); });
      for (const r of this.mv.rays) (r.material as THREE.MeshBasicMaterial).opacity = 0.11 + 0.05 * Math.sin(t * 0.8 + (r.userData as { ph: number }).ph);
      for (const p of this.mv.snow) {
        const g = p.geometry as THREE.BufferGeometry & { base?: Float32Array }, a = g.attributes.position.array as Float32Array, b = g.base!;
        for (let i = 0; i < a.length; i += 3) { const k = i * 0.37; a[i] = b[i] + 0.05 * Math.sin(t * 0.4 + k); a[i + 1] = b[i + 1] + 0.04 * Math.sin(t * 0.3 + k * 1.3) - 0.004 * t; a[i + 2] = b[i + 2] + 0.05 * Math.cos(t * 0.35 + k); }
        g.attributes.position.needsUpdate = true;
      }
    }
    for (const w of this.mv.weeds) if (!sea) w.mesh.visible = false;
    this.mv.surface.visible = sea;
    for (const r of this.mv.rays) r.visible = sea;
    for (const p of this.mv.snow) p.visible = sea;
    this.mv.stars.visible = this.mv.sun.visible = s.light === "space";

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right, sun: sunDir });
    (this.mv.recLight.material as THREE.MeshBasicMaterial).color.setRGB(0.3 + 5.5 * st.rec, 0.05 + 0.5 * st.rec, 0.05 + 0.4 * st.rec);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const count = new Map<GeoKey, number>();
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      const rad = p.geo === "sub" ? S.SUB_LEN : p.geo === "body" ? 2.0 * sc2 : 0.8 * sc2;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 0.3 * sc2, p.z), rad))) continue;
      const i = count.get(p.geo) ?? 0; count.set(p.geo, i + 1);
      const a = this.actor(p.geo, i);
      const [w, h, k] = p.size;
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      const fy = Math.cos(p.flip ?? 0), fyc = Math.abs(fy) < 0.06 ? Math.sign(fy || 1) * 0.06 : fy; // belly-up flip about the long axis
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2 * fyc, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (const [geo, list] of this.actors) for (let i = count.get(geo) ?? 0; i < list.length; i++) list[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft, p.alpha ?? 1);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.face) { e.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.rot ?? 0); }
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    let gi = 0;
    for (const g of st.glows) {
      const sp = this.glow(gi++);
      sp.visible = true; sp.position.set(g.x, g.y, g.z); sp.scale.setScalar(g.size);
      (sp.material as THREE.SpriteMaterial).color.setRGB(...g.col);
    }
    for (let i = gi; i < this.glows.length; i++) this.glows[i].visible = false;
    const b = st.bubble;
    this.bubble.visible = !!b && b.r > 0.0005;
    if (b) { this.bubble.position.set(b.x, b.y, b.z); this.bubble.scale.setScalar(Math.max(0.0005, b.r)); }
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}
