// LitCard: how a shared-rig character sits in the stylized 3D world (visual overhaul 2026-12-20, Phase 4 refinement).
//   card     the drawing on a camera-facing plane (soles at y = 0), lit by cardlit.ts, receives real shadows
//   caster   the same drawing on a plane turned to face the sun, invisible to the camera, castShadow: the cast shadow is
//            the full silhouette at any camera angle (a camera-facing card casts a sliver when the sun is side-on).
//            Double-sided on purpose: three draws one-sided materials' BACK faces into the shadow map.
//   contact  read from the drawing itself every frame (a 120 x 200 alpha mask, no rig changes):
//            - one tight core decal under EACH foot, where the drawn sole is, fading as that foot lifts (walk cycles
//              plant and lift their own shadows; a wide stance no longer floats over one centred blob)
//            - a soft occlusion pool under the body's mass (sitting, leaning and crouching move it)
//   ao proxy an invisible ellipsoid fitted to the drawn body mass, seen ONLY by the world AO pass (layer AO_PROXY): walls,
//            the floor, a bench next to him darken softly where he stands close, as a solid body would make them. The
//            proxy itself gets no AO (aopass.ts), so the drawing never carries a dark halo.
// Usage per frame: card.draw((pen) => bodyFront(pen, outfit, {...})); card.place(pos, cam, sun, { mirror, floorY }).
import * as THREE from "three";
import { Pen } from "./toon";
import { cardLit, CARD_LIT } from "./cardlit";
import { OVERLAY, AO_PROXY } from "../render/layers";

export const SU = 0.00216; // 1000 design units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const MW = 120, MH = 200, MU = 600 / MW; // mask size, design units per mask cell

/** { "stage": { "debug": "contact" } } (Stage sets this): every decal's whole quad shows magenta by its strength, to check
 *  where the contact shadows land and how strong they are */
export const DECAL_DEBUG = { value: 0 };
/** multiply decal: dst *= 1 - uK * dark * falloff, the radial blob computed in the shader (Phase 4 run 3: the canvas
 *  blob textures sampled as plain white in the Mac render, so the shadows were invisible; no texture now) */
const multiply = (dark: number, p: number) => new THREE.ShaderMaterial({
  uniforms: { uDark: { value: dark }, uP: { value: p }, uK: { value: 1 }, uDbg: DECAL_DEBUG },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform float uDark, uP, uK, uDbg; varying vec2 vUv;
void main() {
  float d = min(1.0, length(vUv - 0.5) * 2.0), a = pow(1.0 - d * d * (3.0 - 2.0 * d), uP);
  float v = 1.0 - uDark * a, lin = pow(v, 2.2); // the old blob was an sRGB texture: keep its linear strength
  vec3 c = mix(vec3(1.0), vec3(lin, lin, lin * 0.99 + 0.01), uK);
  gl_FragColor = vec4(c * mix(vec3(1.0), vec3(1.0, 0.15 + 0.85 * (1.0 - uK), 1.0), uDbg), 1.0);
}`,
  transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
});
/** what the drawing says about contact: feet (x in design units, lift in design units) and the body's mass box */
type Contact = { feet: { x: number; w: number; lift: number }[]; mass: { x0: number; x1: number; y0: number; y1: number } | null };
const readContact = (a: Uint8ClampedArray): Contact => {
  const op = (x: number, y: number) => a[(y * MW + x) * 4 + 3] > 20;
  // feet: shoes are wide horizontal blobs, legs are thin lines. In the band above the soles (design y 760..985) keep
  // every row run at least ~30 design units wide, then merge runs that overlap in x into one foot (its lowest row is
  // the sole). Phase 4 run 3: grouping by "column has paint somewhere in the band" merged a wide stance into one foot,
  // because the diagonal legs fill every column between the shoes.
  const y0 = Math.floor(760 / MU), y1 = Math.min(MH - 1, Math.ceil(985 / MU));
  const blobs: { x0: number; x1: number; w: number; low: number }[] = [];
  for (let y = y0; y <= y1; y++) for (let x = 0; x < MW;) {
    if (!op(x, y)) { x++; continue; }
    let e = x; while (e + 1 < MW && op(e + 1, y)) e++;
    if ((e - x + 1) * MU >= 30) {
      const hit = blobs.find((q) => x <= q.x1 + 1 && e >= q.x0 - 1);
      if (hit) { hit.x0 = Math.min(hit.x0, x); hit.x1 = Math.max(hit.x1, e); hit.w = Math.max(hit.w, e - x + 1); hit.low = Math.max(hit.low, y); }
      else blobs.push({ x0: x, x1: e, w: e - x + 1, low: y });
    }
    x = e + 1;
  }
  const feet: Contact["feet"] = blobs.map((q) => ({ x: ((q.x0 + q.x1 + 1) / 2) * MU, w: q.w * MU, lift: Math.max(0, 975 - (q.low + 1) * MU) }));
  feet.sort((p, q) => p.lift - q.lift);
  // body mass: rows whose longest opaque run is >= ~65 design units (torso, head; not a pair of spread legs or a thin
  // arm); its width is the median run, so a reaching arm or a held tool does not inflate it
  const rows: { y: number; c: number; w: number }[] = [];
  for (let y = 0; y < MH; y++) {
    let best = 0, bc = 0;
    for (let x = 0; x < MW;) { if (!op(x, y)) { x++; continue; } let e = x; while (e + 1 < MW && op(e + 1, y)) e++; if (e - x + 1 > best) { best = e - x + 1; bc = (x + e + 1) / 2; } x = e + 1; }
    if (best * MU >= 65) rows.push({ y, c: bc * MU, w: best * MU });
  }
  // the biggest block of consecutive such rows (shoes standing together form a small block of their own)
  let blk: typeof rows = [], cur: typeof rows = [];
  for (const r of rows) { if (cur.length && r.y - cur[cur.length - 1].y > 2) cur = []; cur.push(r); if (cur.length > blk.length) blk = cur; }
  let m: Contact["mass"] = null;
  if (blk.length >= 4) {
    const med = (v: number[]) => v.sort((p, q) => p - q)[v.length >> 1], cx = med(blk.map((r) => r.c)), hw = med(blk.map((r) => r.w)) / 2;
    m = { x0: cx - hw, x1: cx + hw, y0: blk[0].y * MU, y1: (blk[blk.length - 1].y + 1) * MU };
  }
  return { feet: feet.slice(0, 2), mass: m };
};

export class LitCard {
  card: THREE.Mesh; caster: THREE.Mesh; cores: THREE.Mesh[]; pool: THREE.Mesh; proxy: THREE.Mesh;
  private cv = document.createElement("canvas");
  private mask = document.createElement("canvas");
  private tex: THREE.CanvasTexture;
  private sunW = { value: new THREE.Vector3(0, 1, 0) };
  private contact: Contact = { feet: [], mass: null };
  /** k = canvas px per design unit (2 = crisp in medium shots at 1080 x 1920) */
  constructor(parent: THREE.Object3D, private k = 2) {
    this.cv.width = 600 * k; this.cv.height = 1000 * k; this.mask.width = MW; this.mask.height = MH;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    this.card = new THREE.Mesh(BODY, cardLit(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide }), this.sunW));
    this.card.castShadow = false; this.card.receiveShadow = true; this.card.renderOrder = 1; this.card.layers.set(OVERLAY);
    this.card.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_LIT.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    // the caster itself carries the drawing and its cut-out: three.js copies map, alphaTest and side from the caster's OWN material onto whichever shadow material it uses, custom or not
    // (WebGLShadowMap getDepthMaterial), so without them the whole 1.3 x 2.2 m card threw the shadow, from the sun and from lamps (found 2026-12-23; scripts/shadow_check.mjs guards it)
    this.caster = new THREE.Mesh(BODY, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, colorWrite: false, depthWrite: false, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    this.caster.customDepthMaterial = depth; this.caster.castShadow = true; this.caster.layers.set(OVERLAY);
    const flat = (m: THREE.Material) => { const x = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); x.rotation.x = -Math.PI / 2; x.layers.set(OVERLAY); x.renderOrder = 0.5; return x; };
    this.pool = flat(multiply(0.24, 1));
    this.cores = [0, 1].map(() => flat(multiply(0.66, 2.0)));
    this.proxy = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial());
    this.proxy.layers.set(AO_PROXY); this.proxy.castShadow = this.proxy.receiveShadow = false;
    // the AO pass renders with one override material: flag the proxy so its own pixels get no occlusion
    const flag = (v: number) => (_r: unknown, _s: unknown, _c: unknown, _g: unknown, m: THREE.Material) => {
      const u = (m as THREE.ShaderMaterial).uniforms?.uProxy; if (u) { u.value = v; (m as THREE.ShaderMaterial).uniformsNeedUpdate = true; }
    };
    this.proxy.onBeforeRender = flag(1) as THREE.Object3D["onBeforeRender"]; this.proxy.onAfterRender = flag(0) as THREE.Object3D["onAfterRender"];
    parent.add(this.card, this.caster, this.pool, ...this.cores, this.proxy);
  }
  /** clear the canvas and draw this frame's pose (design units, 600 x 1000, soles at y = 975) */
  draw(fn: (p: Pen) => void) {
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.k, 0, 0, this.k, 0, 0);
    fn(new Pen(g));
    this.tex.needsUpdate = true;
    const mg = this.mask.getContext("2d", { willReadFrequently: true })!;
    mg.clearRect(0, 0, MW, MH); mg.drawImage(this.cv, 0, 0, MW, MH);
    this.contact = readContact(mg.getImageData(0, 0, MW, MH).data);
  }
  /** place at the feet, facing the camera. sun: world direction toward the sun. floorY: height of the decals (above
   *  bumpy ground such as cobbles). walk: 0..1 stretches the contact along the card while walking (side view) */
  place(pos: [number, number, number], cam: THREE.Camera, sun: [number, number, number], o: { mirror?: boolean; floorY?: number; walk?: number; scale?: number } = {}) {
    const sc = o.scale ?? 1, m = o.mirror ? -1 : 1, yaw = Math.atan2(cam.position.x - pos[0], cam.position.z - pos[2]);
    this.sunW.value.set(...sun);
    this.card.position.set(...pos); this.card.rotation.set(0, yaw, 0); this.card.scale.set(m * sc, sc, sc);
    this.caster.position.set(...pos); this.caster.rotation.set(0, Math.atan2(sun[0], sun[2]), 0); this.caster.scale.set(m * sc, sc, sc);
    const fy = pos[1] + (o.floorY ?? 0.008), w = o.walk ?? 0, rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const at = (dx: number): [number, number] => { const s = (dx - 300) * SU * m * sc; return [pos[0] + rx * s, pos[2] + rz * s]; };
    // a core under each drawn foot, fading out as the foot lifts (gone by ~25 cm); no feet found (cropped / seated
    // on a box): one centred core, as before
    const tc = Math.hypot(cam.position.x - pos[0], cam.position.z - pos[2]) || 1, toCam = [(cam.position.x - pos[0]) / tc, (cam.position.z - pos[2]) / tc];
    const feet = this.contact.feet.length ? this.contact.feet : [{ x: 300, w: 120, lift: 0 }];
    this.cores.forEach((c, i) => {
      const ft = feet[i];
      if (!ft) { c.visible = false; return; }
      // wider than the shoe and nudged 3 cm toward the camera: from a low camera the drawn shoe hides a core that sits
      // exactly under it (Phase 4 run, frame 525), so the darkness must spread beside and just below the sole line
      const k = Math.max(0, 1 - (ft.lift * SU) / 0.25), [x, z] = at(ft.x), fw = Math.max(0.16, ft.w * SU * 1.8);
      c.visible = k > 0.02; c.position.set(x + toCam[0] * 0.03 * sc, fy + 0.001 + i * 0.0005, z + toCam[1] * 0.03 * sc); c.rotation.set(-Math.PI / 2, 0, yaw);
      c.scale.set(fw * sc * (0.6 + 0.4 * k), 0.2 * sc * (0.6 + 0.4 * k), 1);
      (c.material as THREE.ShaderMaterial).uniforms.uK.value = k;
    });
    // pool under the body mass (falls back to the feet), slightly toward the shadow side
    const ms = this.contact.mass, cx = ms ? (ms.x0 + ms.x1) / 2 : 300, mw = ms ? (ms.x1 - ms.x0) * SU : 0.4;
    const [px, pz] = at(cx);
    this.pool.position.set(px - sun[0] * 0.06, fy, pz - sun[2] * 0.06); this.pool.rotation.set(-Math.PI / 2, 0, yaw);
    this.pool.scale.set(Math.max(0.7, mw * 1.7 + 0.25 * w) * sc, 0.6 * sc, 1);
    // AO proxy: an ellipsoid over the drawn mass, a little thinner front-to-back than wide
    if (ms) {
      const hw = (ms.x1 - ms.x0) * SU * sc, hh = (ms.y1 - ms.y0) * SU * sc, [ex, ez] = at(cx);
      this.proxy.visible = this.card.visible;
      this.proxy.position.set(ex, pos[1] + (975 - (ms.y0 + ms.y1) / 2) * SU * sc, ez);
      this.proxy.rotation.set(0, yaw, 0); this.proxy.scale.set(hw * 0.95, hh, Math.min(0.42, hw * 0.65));
    } else this.proxy.visible = false;
  }
  set visible(v: boolean) { this.card.visible = this.caster.visible = this.pool.visible = this.proxy.visible = v; this.cores.forEach((c) => (c.visible = v)); }
}
