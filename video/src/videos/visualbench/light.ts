// VisualBench lighting for both looks.
//
// Shared by both looks (so the comparison isolates the renderer): the sky dome (gradient + layered fbm clouds that are
// lit from the sun side + a sun disc), the absolute sun direction (story.ts SUN), the shadow camera fit per shot.
//
// NEW look
//   - one shadow-casting sun (PCF soft, 4096), real intensity; walls, roof and ceiling cast, so indoors the only direct
//     light is the beam through the window (no fake light pools)
//   - image-based ambient light: scene.environment = a PMREM of the sky + warm ground (outdoors) or of a lit room
//     model (indoors: cream walls, sunlit floor patch, bright window and door). This is what gives materials their
//     different response (metal reflects, oiled wood glints, plaster stays matte) and fills shadows with colour.
//   - a weak warm bounce light at the sunlit floor patch indoors (cheap stand-in for light bounced off the floor)
//   - atmospheric haze outdoors (fog 30 -> 420 m in the horizon colour)
//   - exposure via light intensities (deterministic per shot; no auto-exposure)
// OLD look: the current pipeline's `day` preset (two-tone uniforms, card uniforms, fog 60 -> 1500 m), same sun.
import * as THREE from "three";
import { SUN, ROOM, WIN, DOOR } from "./story";
import { TONE, CHAR, untone } from "./old/shade";
import { LIGHTS, LOOK } from "./old/lights";
import { NOINK } from "./old/ink";

// ---------------------------------------------------------------- sky dome (both looks)
export const SKY = { zenith: "#3f7fd6", mid: "#7fb0ea", horizon: "#dbe7f2", ground: "#b9b3a6" };
const SKY_FRAG = /* glsl */ `
uniform vec3 uZen, uMid, uHor, uGnd, uSun, uSunCol; uniform float uSunK, uCloudK, uExpo;
varying vec3 vD;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vD);
  float el = d.y;
  vec3 c = el > 0.0 ? mix(mix(uHor, uMid, smoothstep(0.0, 0.18, el)), uZen, smoothstep(0.12, 0.75, el)) : mix(uHor, uGnd, smoothstep(0.0, 0.08, -el));
  float mu = max(dot(d, uSun), 0.0);
  c += uSunCol * (0.18 * pow(mu, 6.0) + 0.5 * pow(mu, 60.0));                   // glow round the sun
  if (el > 0.0 && uCloudK > 0.0) {
    // a cloud layer seen in perspective: big billowy masses, lit on the sun side, cool grey underneath
    vec2 q = d.xz / (el + 0.12) * 1.6;
    vec3 p = vec3(q, 0.0);
    float b = fbm(p * 0.9), dens = smoothstep(0.48, 0.7, b) * smoothstep(0.0, 0.1, el);
    float lit = clamp((b - fbm(p * 0.9 + vec3(uSun.x, 0.0, uSun.z) * 0.18)) * 5.0 + 0.55, 0.0, 1.0);
    vec3 cl = mix(vec3(0.62, 0.68, 0.8), vec3(1.0, 0.97, 0.92) * 1.25, lit) * (0.9 + 0.2 * fbm(p * 3.0));
    cl = mix(cl, uHor, (1.0 - smoothstep(0.0, 0.25, el)) * 0.6);                        // far clouds melt into the haze
    c = mix(c, cl, dens * uCloudK);
  }
  c += uSunCol * uSunK * smoothstep(0.99955, 0.99975, mu) * 30.0;               // the disc (HDR: it blooms)
  gl_FragColor = vec4(c * uExpo, 1.0);
}`;
export const skyMaterial = (sunK = 1) => new THREE.ShaderMaterial({
  uniforms: {
    uZen: { value: new THREE.Color(SKY.zenith) }, uMid: { value: new THREE.Color(SKY.mid) }, uHor: { value: new THREE.Color(SKY.horizon) },
    uGnd: { value: new THREE.Color(SKY.ground) }, uSun: { value: new THREE.Vector3(...SUN) }, uSunCol: { value: new THREE.Color(1.0, 0.92, 0.8) },
    uSunK: { value: sunK }, uCloudK: { value: 1 }, uExpo: { value: 1 },
  },
  vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
});

// ---------------------------------------------------------------- environment maps (new look)
/** PMREM of the open sky (no sun disc: the directional light is the sun) over warm sunlit ground */
const outdoorEnv = (pm: THREE.PMREMGenerator) => {
  const s = new THREE.Scene();
  const sm = skyMaterial(0); sm.uniforms.uZen.value.set("#9cb8dc"); sm.uniforms.uMid.value.set("#c8d8ea");
  const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), sm); s.add(sky);
  const g = new THREE.Mesh(new THREE.CircleGeometry(49, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.42, 0.36, 0.27) }));
  g.rotation.x = -Math.PI / 2; g.position.y = -1.6; s.add(g);
  return pm.fromScene(s, 0.02, 0.1, 100).texture;
};
/** PMREM of the workshop as light sees it: cream walls, timber ceiling, stone floor with the sunlit patch, the bright
 *  window and doorway. Captured from the middle of the room. */
const indoorEnv = (pm: THREE.PMREMGenerator) => {
  const s = new THREE.Scene(), W = ROOM.x1 - ROOM.x0, D = ROOM.z1 - ROOM.z0, Hh = ROOM.h, cz = (ROOM.z0 + ROOM.z1) / 2;
  const panel = (w: number, h: number, c: THREE.ColorRepresentation, k: number, pos: [number, number, number], rot: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.rotation.set(...rot); s.add(m);
  };
  panel(W, D, "#a59c8c", 0.36, [0, 0, cz], [-Math.PI / 2, 0, 0]);                       // floor
  panel(W, D, "#8a6a4c", 0.3, [0, Hh, cz], [Math.PI / 2, 0, 0]);                        // ceiling boards
  panel(W, Hh, "#efe4cf", 0.42, [0, Hh / 2, ROOM.z0], [0, 0, 0]);                       // back
  panel(W, Hh, "#efe4cf", 0.42, [0, Hh / 2, ROOM.z1], [0, Math.PI, 0]);                 // front
  panel(D, Hh, "#efe4cf", 0.42, [ROOM.x0, Hh / 2, cz], [0, Math.PI / 2, 0]);             // left (window wall)
  panel(D, Hh, "#efe4cf", 0.42, [ROOM.x1, Hh / 2, cz], [0, -Math.PI / 2, 0]);            // right (door wall)
  panel(WIN.z1 - WIN.z0, WIN.y1 - WIN.y0, "#e8f1ff", 3.2, [ROOM.x0 + 0.01, (WIN.y0 + WIN.y1) / 2, (WIN.z0 + WIN.z1) / 2], [0, Math.PI / 2, 0]);
  panel(DOOR.z1 - DOOR.z0, DOOR.h, "#f2ead8", 2.0, [ROOM.x1 - 0.01, DOOR.h / 2, (DOOR.z0 + DOOR.z1) / 2], [0, -Math.PI / 2, 0]);
  panel(1.7, 1.3, "#ffe8c4", 2.4, [-1.0, 0.01, -1.05], [-Math.PI / 2, 0, 0.35]);           // the sunlit floor patch
  s.position.set(0, -1.4, -cz); // PMREM captures from the origin: move the room so its middle sits there
  return pm.fromScene(s, 0.04, 0.05, 30).texture;
};

// ---------------------------------------------------------------- per-shot light parameters (new look)
export type ShotLight = { place: "in" | "out"; sun: number; env: number; bounce: number; expo: number; shadow: { c: [number, number, number]; r: number } };
export const SHOT_LIGHT: Record<number, ShotLight> = {
  1: { place: "in", sun: 3.4, env: 1.75, bounce: 2.4, expo: 1.1, shadow: { c: [0, 1.6, -2], r: 5.6 } },
  2: { place: "in", sun: 3.4, env: 1.75, bounce: 2.4, expo: 1.1, shadow: { c: [-1.5, 1.4, -2], r: 3.8 } },
  3: { place: "in", sun: 3.4, env: 1.75, bounce: 2.4, expo: 1.1, shadow: { c: [-1.8, 1.0, -1.6], r: 2.4 } },
  4: { place: "out", sun: 3.2, env: 1.05, bounce: 0, expo: 1.06, shadow: { c: [6.2, 0, -0.8], r: 11 } },
  5: { place: "out", sun: 3.2, env: 1.05, bounce: 0, expo: 1.06, shadow: { c: [8.0, 0, 0.6], r: 13 } },
};

export class Lighting {
  sun = new THREE.DirectionalLight("#fff1dc", 3);
  bounce = new THREE.PointLight("#ffdcb0", 0, 7, 2);
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0);
  sky: THREE.Mesh;
  skyMat = skyMaterial(1);
  fog = new THREE.Fog("#ffffff", 30, 420);
  envIn: THREE.Texture | null = null;
  envOut: THREE.Texture | null = null;
  constructor(public look: "old" | "new", root: THREE.Object3D) {
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    // card shadow casters live on NOINK (out of the AO / ink world passes); three gates casting on the main camera's layers
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 64, 32), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.bounce.position.set(-1.0, 0.35, -1.1);
    root.add(this.sun, this.sun.target, this.bounce, this.hemi, this.sky);
  }
  /** build the two PMREMs once (needs the renderer) */
  prepare(gl: THREE.WebGLRenderer) {
    if (this.look !== "new" || this.envIn) return;
    const pm = new THREE.PMREMGenerator(gl);
    this.envOut = outdoorEnv(pm); this.envIn = indoorEnv(pm);
    pm.dispose();
  }
  /** set everything for shot `id` (camera position for the sky centre); expoK / envK are the review overrides */
  apply(scene: THREE.Scene, id: number, cam: THREE.Camera, o: { expo?: number; env?: number } = {}) {
    const L = SHOT_LIGHT[id], s = L.shadow, sunV = new THREE.Vector3(...SUN);
    this.sky.position.copy(cam.position);
    this.sun.position.set(s.c[0] + sunV.x * 40, s.c[1] + sunV.y * 40, s.c[2] + sunV.z * 40); this.sun.target.position.set(...s.c);
    this.sun.target.updateMatrixWorld();
    const sc = this.sun.shadow.camera;
    sc.left = -s.r; sc.right = s.r; sc.top = s.r; sc.bottom = -s.r; sc.near = 5; sc.far = 90; sc.updateProjectionMatrix();
    if (this.look === "new") {
      const ex = L.expo * (o.expo ?? 1);
      this.sun.intensity = L.sun * ex; this.sun.color.set("#fff1dc");
      this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.012 * (s.r / 6);
      scene.environment = L.place === "in" ? this.envIn : this.envOut;
      scene.environmentIntensity = L.env * ex * (o.env ?? 1);
      this.bounce.intensity = L.bounce * ex; this.hemi.intensity = 0;
      this.fog.color.set(SKY.horizon); this.fog.near = 30; this.fog.far = 420;
      this.skyMat.uniforms.uExpo.value = ex;
    } else {
      // the current pipeline's day preset (world.ts of every short): two-tone and card uniforms, fog, sun for shadows
      const Lp = LIGHTS.day, K = LOOK.day;
      TONE.uLitCol.value.set(...Lp.lit); TONE.uShadeCol.value.set(...Lp.shade); TONE.uShadeLift.value.set(...Lp.lift);
      TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
      CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad;
      CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
      this.sun.intensity = Lp.sunI; this.sun.color.set(Lp.sunCol);
      this.sun.shadow.bias = Lp.bias; this.sun.shadow.normalBias = Lp.normalBias * (s.r / 12);
      this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
      this.bounce.intensity = 0; scene.environment = null;
      untone(Lp.fog, this.fog.color); this.fog.near = Lp.fogNear; this.fog.far = Lp.fogFar;
      this.skyMat.uniforms.uExpo.value = 1;
    }
    scene.fog = this.fog; scene.background = null;
  }
}
