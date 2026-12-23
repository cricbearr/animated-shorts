// RICHBENCH materials (bench only): the same bucket keys as the barbershop, painted and tuned so that each surface answers light in its own way.
// Nothing here is shared or used by a short. "now" = the production specs, untouched; "new" = these.
import * as THREE from "three";
import { TexSet, dataTex, pbr } from "../../shared/render/material";
import { clamp01, fbm, hex, lerp3, smooth, vnoise, voronoi } from "../../shared/render/noise";
import { matFor, paintAll, specs } from "../whisper/mats";

type C3 = [number, number, number]; type Px = { h: number; c: C3; r: number };
const mul = (c: C3, k: number): C3 => [c[0] * k, c[1] * k, c[2] * k];
/** height, colour and roughness per texel -> map, normal, orm (as shared/render/material.ts does it; its builder is private) */
const paint = (size: number, meters: number, strength: number, cav: number, fn: (u: number, v: number, x: number, y: number) => Px): TexSet => {
  const n = size, H = new Float32Array(n * n), col = new Uint8Array(n * n * 4), orm = new Uint8Array(n * n * 4), nrm = new Uint8Array(n * n * 4), at = (x: number, y: number) => H[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = fn(x / n, y / n, x, y), i = y * n + x; H[i] = p.h; for (let k = 0; k < 3; k++) col[i * 4 + k] = Math.round(clamp01(p.c[k]) * 255); col[i * 4 + 3] = orm[i * 4 + 3] = nrm[i * 4 + 3] = 255; orm[i * 4 + 1] = Math.round(clamp01(p.r) * 255); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, a = (at(x - 5, y) + at(x + 5, y) + at(x, y - 5) + at(x, y + 5)) / 4; orm[i] = Math.round(clamp01(1 - cav * 6 * Math.max(0, a - at(x, y))) * 255); const dx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1), dy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1), N = [-dx * strength, -dy * strength, 1], l = Math.hypot(...N); for (let k = 0; k < 3; k++) nrm[i + k] = Math.round((N[k] / l) * 127.5 + 127.5); }
  return { map: dataTex(col, n, n, true), normal: dataTex(nrm, n, n, false), orm: dataTex(orm, n, n, false), meters, nScale: 1 };
};
/** varnished wood: broad figure, clear dark growth lines, pores the varnish did not fill (rough), satin in between */
const varnished = (pal: string[], boards: number, meters: number, seed: number) => paint(1024, meters, 2.6, 1, (u, v) => {
  const b = Math.floor(v * boards), bv = v * boards - b, joint = boards > 1 ? smooth(0, 0.03, bv) * smooth(1, 0.97, bv) : 1, own = vnoise(0.31 * (b + 1), 0.5, 7, 3, seed), uo = (u + own * 3.7) % 1, warp = fbm(uo, v, 2, 5, seed + 1, 4), ph = v * (boards > 1 ? boards * 5 : 17) + warp * 3.4 + own * 9, fr = ph - Math.floor(ph), late = smooth(0.55, 0.92, fr) * smooth(1, 0.94, fr), fig = fbm(uo, v, 3, 9, seed + 2, 3), pore = smooth(0.7, 0.92, vnoise(uo, v, 46, 720, seed + 3)), fibre = vnoise(uo, v, 14, 300, seed + 4), wear = smooth(0.55, 0.8, fbm(u, v, 3, 3, seed + 5, 4));
  const k = clamp01(0.5 + 0.55 * (fig - 0.5) + 0.5 * (own - 0.5) - 0.34 * late + 0.16 * (fibre - 0.5)) * (pal.length - 1), i = Math.min(pal.length - 2, Math.floor(k)), c = mul(lerp3(hex(pal[i]), hex(pal[i + 1]), k - i), (0.42 + 0.58 * joint) * (1 - 0.25 * pore));
  return { h: 0.3 + 0.45 * joint + 0.05 * late + 0.04 * fibre - 0.05 * pore, c: lerp3(c, mul(c, 1.18), wear * 0.6), r: 0.34 + 0.1 * late + 0.24 * pore + 0.14 * wear + 0.3 * (1 - joint) };
});
const paintNew = () => {
  const cells = voronoi(512, 512, 2600, 5, 0.95), tcell = voronoi(512, 512, 60, 9, 0.9);
  return {
    // upholstery leather: pebbles, a few pressed creases; ridges polished by use, valleys dull
    leather: paint(512, 0.24, 0.7, 0.5, (u, v, x, y) => { const e = smooth(0.2, 3.2, cells.edge[y * 512 + x]), cr = smooth(0.012, 0, Math.abs(fbm(u, v, 3, 3, 11, 4) - 0.5)) * smooth(0.5, 0.62, fbm(u, v, 2, 2, 13, 2)), big = fbm(u, v, 2, 2, 12, 3); return { h: 0.4 + 0.3 * e - 0.2 * cr + 0.1 * big, c: mul(lerp3(hex("#8a1a1c"), hex("#a82826"), clamp01(0.5 + 1.1 * (big - 0.5) + 0.12 * (e - 0.5))), 1 - 0.18 * cr), r: 0.5 - 0.08 * e + 0.22 * (big - 0.5) + 0.1 * cr }; }),
    oak: varnished(["#3f2314", "#6a3c1f", "#93582c", "#b9783f"], 1, 1.1, 31), panel: varnished(["#35201a", "#543221", "#74462b", "#8c5a36"], 7, 1.5, 61),
    // old painted plaster: brush strokes, a cooler and a warmer patch, scuffs where the paint has gone chalky
    wall: paint(1024, 2.6, 1.5, 0.7, (u, v) => { const br = fbm(u, v, 5, 26, 21, 4), blot = fbm(u, v, 2, 2, 22, 4), warm = fbm(u, v, 3, 2, 27, 3), scuff = smooth(0.66, 0.8, fbm(u, v, 7, 5, 23, 5)), ck = smooth(0.011, 0, Math.abs(fbm(u, v, 6, 6, 24, 5) - 0.5)) * smooth(0.56, 0.7, fbm(u, v, 2, 2, 25, 2)); const c = lerp3(lerp3(hex("#5b8a88"), hex("#83a9a0"), clamp01(0.5 + 1.5 * (blot - 0.5))), hex("#8ca698"), 0.45 * smooth(0.52, 0.75, warm)); return { h: 0.5 + 0.16 * br - 0.3 * ck - 0.04 * scuff, c: mul(lerp3(c, hex("#a9b6a6"), scuff * 0.4), 0.93 + 0.12 * br - 0.35 * ck), r: 0.62 + 0.14 * br + 0.2 * scuff }; }),
    // glazed tile: nearly flat, a slow wave, worn matt islands and fine scratches
    tile: paint(512, 0.92, 0.5, 0.4, (u, v, x, y) => { const wave = fbm(u, v, 4, 4, 41, 3), worn = smooth(0.52, 0.74, fbm(u, v, 5, 5, 42, 5)), scr = smooth(0.985, 1, vnoise(u, v, 5, 260, 43)) + smooth(0.988, 1, vnoise(u, v, 240, 4, 44)), sp = smooth(1.6, 0, tcell.edge[y * 512 + x]) * 0.06; return { h: 0.5 + 0.16 * wave - 0.05 * scr, c: mul([1, 1, 1], 0.92 + 0.1 * wave - 0.09 * worn - sp), r: 0.2 + 0.3 * worn + 0.16 * scr }; }),
    // polished metal that has been handled: cloudy patches, hairlines
    metal: paint(512, 0.35, 0.35, 0.2, (u, v) => { const cl = fbm(u, v, 5, 5, 51, 4), hair = smooth(0.93, 1, vnoise(u, v, 6, 380, 52)), tar = smooth(0.62, 0.8, fbm(u, v, 4, 4, 53, 4)); return { h: 0.5 + 0.08 * cl, c: mul([1, 1, 1], 1 - 0.32 * tar - 0.05 * hair), r: 0.55 + 0.35 * (cl - 0.5) + 0.35 * tar + 0.12 * hair }; }),
    // baked enamel: even, a trace of orange peel, a few dull rubbed spots
    enamel: paint(256, 0.4, 0.3, 0.2, (u, v) => { const o = fbm(u, v, 24, 24, 81, 2), rub = smooth(0.6, 0.78, fbm(u, v, 3, 3, 82, 4)); return { h: 0.5 + 0.05 * o, c: mul([1, 1, 1], 0.97 + 0.03 * o - 0.05 * rub), r: 0.36 + 0.3 * rub + 0.06 * o }; }),
    velvet: paint(512, 0.42, 0.9, 0.5, (u, v) => { const nap = fbm(u, v, 5, 3, 71, 4), th = vnoise(u, v, 210, 26, 72); return { h: 0.5 + 0.2 * nap + 0.06 * th, c: mul(lerp3(hex("#5c1526"), hex("#8e2a3e"), clamp01(0.45 + 1.1 * (nap - 0.5))), 0.94 + 0.1 * th), r: 0.82 + 0.12 * nap }; }),
  };
};

/** what the shader hooks read: set once per frame by the bench world */
export const HOOK = { uAo: { value: 1 }, uTop: { value: 0 }, uBox: { value: new THREE.Vector4(37.4, 42.6, -2, 3.15) } };
const hook = (m: THREE.Material, tag: string, body: string, at: string) => { const was = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m); m.onBeforeCompile = (s, r) => { was(s, r); Object.assign(s.uniforms, HOOK); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRw;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRw = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRw; uniform float uAo; uniform float uTop; uniform vec4 uBox;").replace(at, `${at}\n${body}`); }; m.customProgramCacheKey = () => key() + tag; return m; };
/** corners, skirting and ceiling line get less ambient light: a room, not a box of evenly lit cards */
const ROOM_AO = "{ vec4 d = vec4( vRw.x - uBox.x, uBox.y - vRw.x, vRw.z - uBox.z, min( vRw.y, uBox.w - vRw.y ) ); vec4 k = 1.0 - 0.42 * exp( -max( d, 0.0 ) / vec4( 0.34, 0.34, 0.3, 0.3 ) ); float o = 0.0; o = min( k.x, k.y ) * k.z * k.w; o = mix( 1.0, min( 1.0, o * 1.35 ), uAo ); reflectedLight.indirectDiffuse *= o; reflectedLight.indirectSpecular *= o; }";
const FOLD = "{ float mid = vRw.x < 41.545 ? -1.64 : -1.84, o = smoothstep( -0.055, 0.04, vRw.z - mid ); o = mix( 0.4, 1.0, o ) ; if ( vRw.y < 0.36 ) o = 0.85; reflectedLight.indirectDiffuse *= o; reflectedLight.directDiffuse *= mix( 0.75, 1.0, o ); }";
const GLOWWAX = "{ float o = exp( -max( 0.0, uTop - vRw.y ) * 20.0 ); totalEmissiveRadiance *= 1.7 * o + 0.06; }";

export type Look = "now" | "dim" | "mat" | "new";
/** the materials of a look, by bucket key; `env` lists the ones that reflect the captured room, with their strength */
export const materials = (look: Look) => {
  const P = paintAll(), old = matFor(specs(P)); if (look === "now" || look === "dim") return { mt: old, env: [] as [THREE.MeshStandardMaterial, number][], mirror: null as THREE.MeshPhysicalMaterial | null };
  const T = paintNew(), S = { ...specs(P) } as ReturnType<typeof specs>, set = (k: string, s: Omit<(typeof S)[string], "key">) => { S[k] = { ...s, key: "rb." + k }; };
  set("wallIn", { set: T.wall, vcol: true, normal: 1, metal: 0, varyK: 1.7 }); set("panel", { set: T.panel, vcol: true, normal: 1.1, metal: 0, clear: 0.3, varyK: 1.5 }); set("oak", { set: T.oak, vcol: true, normal: 1, metal: 0, clear: 0.3, varyK: 1.5 });
  set("tile", { set: T.tile, vcol: true, normal: 1, metal: 0, clear: 0.35, varyK: 1.2 }); set("leather", { set: T.leather, vcol: true, normal: 0.3, metal: 0, clear: 0.6, varyK: 1.6 }); set("cream", { set: T.enamel, color: "#e8dcc0", normal: 0.6, rough: 0.9, metal: 0, clear: 0.55 });
  set("chrome", { set: T.metal, color: "#dfe3e6", rough: 0.3, metal: 0 }); set("brass", { set: T.metal, color: "#d9a549", rough: 0.46, metal: 0 }); set("iron", { set: T.metal, color: "#4a484c", rough: 0.7, metal: 0 }); set("velvet", { set: T.velvet, vcol: true, normal: 1, metal: 0, side: THREE.DoubleSide, sheen: ["#c9647c", 0.62] });
  set("glassy", { vcol: true, rough: 0.07, metal: 0, clear: 1 }); set("red", { color: "#b5302c", rough: 0.32, metal: 0, clear: 0.6 }); set("towel", { set: P.wax, vcol: true, normal: 0.6, metal: 0, sheen: ["#ffffff", 0.9] }); set("wax", { set: P.wax, vcol: true, metal: 0, rough: 0.6, clear: 0.2, emissive: "#ff8a34", emissiveI: 0.42 });
  const mt = matFor(S), g = (k: string) => mt(k) as THREE.MeshPhysicalMaterial; for (const k of ["chrome", "brass", "iron"]) { g(k).metalnessMap = null; g(k).metalness = 1; } g("oak").clearcoatRoughness = 0.3; g("panel").clearcoatRoughness = 0.38; g("tile").clearcoatRoughness = 0.16; g("leather").clearcoatRoughness = 0.27; g("glassy").clearcoatRoughness = 0.03;
  for (const k of ["wallIn", "panel", "tile", "oak"]) hook(g(k), "ao", ROOM_AO, "#include <aomap_fragment>"); hook(g("velvet"), "fold", FOLD, "#include <aomap_fragment>"); hook(g("wax"), "wax", GLOWWAX, "#include <emissivemap_fragment>");
  const env: [THREE.MeshStandardMaterial, number][] = [["wallIn", 1], ["panel", 1], ["oak", 0.9], ["tile", 1], ["leather", 1.15], ["cream", 1], ["chrome", 1.15], ["brass", 1.15], ["iron", 1], ["velvet", 1], ["glassy", 1.5], ["red", 1.1], ["towel", 1], ["wax", 1], ["fur", 1], ["bristle", 1], ["rubber", 1], ["dark", 0.8]].map(([k, v]) => [g(k as string), v as number]);
  // old mirror glass: our painted mirror (gradient, slanting light) that now also takes part in the room: about 40 % of it is a soft reflection; worn silver at the rim, wiped in arcs
  const mc = document.createElement("canvas"), rc = document.createElement("canvas"); mc.width = rc.width = 256; mc.height = rc.height = 352; const a = mc.getContext("2d")!, b = rc.getContext("2d")!, gr = a.createLinearGradient(0, 0, 90, 352); gr.addColorStop(0, "#c2d2da"); gr.addColorStop(0.5, "#93a9b6"); gr.addColorStop(1, "#64798a"); a.fillStyle = gr; a.fillRect(0, 0, 256, 352); a.fillStyle = "rgba(246,250,252,0.5)"; for (const [x, w] of [[118, 34], [168, 12]]) { a.beginPath(); a.moveTo(x + 86, 0); a.lineTo(x + 86 + w, 0); a.lineTo(x - 70 + w, 352); a.lineTo(x - 70, 352); a.fill(); }
  b.fillStyle = "rgb(0,46,0)"; b.fillRect(0, 0, 256, 352); b.lineWidth = 26; b.strokeStyle = "rgba(0,130,0,0.14)"; for (const r of [120, 178, 236]) { b.beginPath(); b.arc(40, 360, r, -1.5, -0.2); b.stroke(); }
  for (let i = 0; i < 420; i++) { const h = (k: number) => { const q = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); }, e = i % 4, d = 20 * h(1) ** 2.4, x = e === 0 ? d : e === 1 ? 256 - d : h(2) * 256, y = e === 2 ? d : e === 3 ? 352 - d : h(3) * 352, r = 1 + 4.5 * h(4) * (1 - d / 24); for (const [c, col] of [[a, "rgba(70,60,48,0.2)"], [b, "rgba(0,200,0,0.25)"]] as const) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  const mp = new THREE.CanvasTexture(mc), rp = new THREE.CanvasTexture(rc); mp.colorSpace = THREE.SRGBColorSpace; const mirror = new THREE.MeshPhysicalMaterial({ map: mp, emissiveMap: mp, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughnessMap: rp, roughness: 1, metalness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.14 }); env.push([mirror, 1.15]);
  return { mt, env, mirror };
};
void pbr;
