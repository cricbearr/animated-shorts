// Treatment C (owner's approval, 2026-12-23; benches: ../richbench, ../lookbench): this short's surfaces and the light terms the shared renderer has none for. Calm grain and leather, satin metal,
// two related colour families (warm wood and brass, cool wall and tiles) so the chair's red and the cast lead, light that lives somewhere and falls off, soft shading toward every silhouette.
import * as THREE from "three";
import { Spec, TexSet, dataTex } from "../../shared/render/material";
import { clamp01, fbm, hex, lerp3, smooth, vnoise } from "../../shared/render/noise";
import { matFor, paintAll, specs } from "./mats";

type C3 = [number, number, number]; type Px = { h: number; c: C3; r: number };
export const mul = (c: C3, k: number): C3 => [c[0] * k, c[1] * k, c[2] * k];
export const paint = (size: number, meters: number, strength: number, fn: (u: number, v: number) => Px): TexSet => {
  const n = size, H = new Float32Array(n * n), col = new Uint8Array(n * n * 4), orm = new Uint8Array(n * n * 4), nrm = new Uint8Array(n * n * 4), at = (x: number, y: number) => H[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = fn(x / n, y / n), i = y * n + x; H[i] = p.h; for (let k = 0; k < 3; k++) col[i * 4 + k] = Math.round(clamp01(p.c[k]) * 255); col[i * 4 + 3] = orm[i * 4 + 3] = nrm[i * 4 + 3] = 255; orm[i * 4] = 255; orm[i * 4 + 1] = Math.round(clamp01(p.r) * 255); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, dx = (at(x + 1, y) - at(x - 1, y)) * 4, dy = (at(x, y + 1) - at(x, y - 1)) * 4, N = [-dx * strength, -dy * strength, 1], l = Math.hypot(...N); for (let k = 0; k < 3; k++) nrm[i + k] = Math.round((N[k] / l) * 127.5 + 127.5); }
  return { map: dataTex(col, n, n, true), normal: dataTex(nrm, n, n, false), orm: dataTex(orm, n, n, false), meters, nScale: 1 };
};
/** painted wood: every board its own tone, one broad figure per board, a few soft growth lines, a crisp dark seam with a light lip */
export const board = (pal: string[], boards: number, meters: number, seed: number, lines: number) => paint(1024, meters, 1.6, (u, v) => {
  const b = Math.floor(v * boards), bv = v * boards - b, seam = boards > 1 ? smooth(0.012, 0.04, bv) * smooth(0.988, 0.96, bv) : 1, lip = boards > 1 ? smooth(0.04, 0.06, bv) * smooth(0.13, 0.06, bv) : 0, own = vnoise(0.31 * (b + 1), 0.5, 7, 3, seed), uo = (u + own * 3.7) % 1;
  const warp = fbm(uo, v, 2, 3, seed + 1, 3), ph = v * (boards > 1 ? boards : 1) * lines + warp * 2.6 + own * 9, fr = ph - Math.floor(ph), line = smooth(0.35, 0.86, fr) * smooth(1, 0.9, fr) * (0.45 + 0.55 * smooth(0.3, 0.65, vnoise(uo, v, 4, boards * 2 + 2, seed + 4))), fig = fbm(uo, v, 2, 3, seed + 2, 2), wear = smooth(0.5, 0.75, fbm(u, v, 2, 2, seed + 5, 2));
  const k = clamp01(0.52 + 1.35 * (fig - 0.5) + 1.25 * (own - 0.5) - 0.46 * line) * (pal.length - 1), i = Math.min(pal.length - 2, Math.floor(k)), c = mul(lerp3(hex(pal[i]), hex(pal[i + 1]), k - i), (0.2 + 0.8 * seam) * (1 + 0.16 * lip));
  return { h: 0.3 + 0.4 * seam - 0.012 * line, c, r: 0.46 + 0.05 * line - 0.12 * wear + 0.3 * (1 - seam) };
});
const paintC = () => ({
  oak: board(["#57301b", "#8a512d", "#b37243", "#d09660"], 1, 1.3, 31, 15), panel: board(["#43271c", "#6b4129", "#8f5a38", "#ab7348"], 6, 1.5, 61, 3),
  // old paint: two large washes, a grubby tide toward the rail (done with light), hardly any brush mark
  wall: paint(1024, 3.4, 0.6, (u, v) => { const blot = fbm(u, v, 2, 2, 22, 3), warm = fbm(u, v, 2, 3, 27, 2), br = fbm(u, v, 3, 14, 21, 2), ck = smooth(0.006, 0, Math.abs(fbm(u, v, 5, 5, 24, 4) - 0.5)) * smooth(0.6, 0.72, fbm(u, v, 2, 2, 25, 2)); const c = lerp3(lerp3(hex("#6f9c9a"), hex("#a0c4be"), clamp01(0.5 + 1.9 * (blot - 0.5))), hex("#aeb9a2"), 0.34 * smooth(0.5, 0.75, warm)); return { h: 0.5 + 0.05 * br - 0.12 * ck, c: mul(c, 0.97 + 0.06 * (br - 0.5) - 0.3 * ck), r: 0.74 + 0.1 * (blot - 0.5) }; }),
  tile: paint(512, 1.38, 0.35, (u, v) => { const wave = fbm(u, v, 3, 3, 41, 2), worn = smooth(0.45, 0.75, fbm(u, v, 2, 2, 42, 3)); return { h: 0.5 + 0.1 * wave, c: mul([1, 1, 1], 0.9 + 0.14 * wave - 0.12 * worn), r: 0.3 + 0.28 * worn }; }),
  metal: paint(256, 0.6, 0.2, (u, v) => { const cl = fbm(u, v, 3, 3, 51, 3), tar = smooth(0.55, 0.8, fbm(u, v, 2, 2, 53, 3)); return { h: 0.5, c: mul([1, 1, 1], 1 - 0.24 * tar), r: 0.78 + 0.3 * (cl - 0.5) + 0.22 * tar }; }),
  enamel: paint(256, 0.9, 0.2, (u, v) => { const o = fbm(u, v, 2, 2, 81, 2); return { h: 0.5, c: mul([1, 1, 1], 0.94 + 0.09 * o), r: 0.44 + 0.16 * o }; }),
  velvet: paint(256, 0.9, 0.4, (u, v) => { const nap = fbm(u, v, 3, 2, 71, 2); return { h: 0.5 + 0.12 * nap, c: lerp3(hex("#611a2b"), hex("#8c2f43"), clamp01(0.5 + 1.1 * (nap - 0.5))), r: 0.9 }; }),
});

/** set once per frame. uPool = where the light lives (xyz, radius); uFar = ambient left outside it, with its colour; uRoll = highlight roll-off; uHaze + uDepth = air over what is far;
 *  uWin = the open part of the window (x0, x1, y0, y1): moonlight is weighed by where its ray passes the window, so it falls in soft-edged patches and never as a bright sliver beside the curtain */
export const SET = { uPool: { value: new THREE.Vector4(40, 1.2, 0, 2) }, uFar: { value: new THREE.Color(1, 1, 1) }, uRoll: { value: 0 }, uHaze: { value: new THREE.Vector4(0, 0, 0, 0) }, uDepth: { value: new THREE.Vector2(2, 6) }, uTop: { value: 0 }, uWin: { value: new THREE.Vector4(0, 0, 0, 0) }, uMoon: { value: new THREE.Vector3(0, 1, 0) } };
export const BOX = [37.4, 42.6, -2, 3.15] as const;
/** per bucket: room = corners and skirting get less ambient light; edge = soft shading toward the silhouette, as on the characters; sat = colour strength; leather / fold / wax = their own shading */
export type Shade = { room?: boolean; edge?: number; sat?: number; own?: "leather" | "fold" | "wax" | "mirror" | "floor" };
const NOISE = "float lbH( vec3 p ) { uvec3 q = uvec3( ivec3( floor( p ) ) ); uint h = q.x * 1597334677u ^ q.y * 3812015801u ^ q.z * 2654435761u; h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; return float( h >> 8 ) * ( 1.0 / 16777216.0 ); }\nfloat lbN( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( lbH( i ), lbH( i + vec3( 1, 0, 0 ) ), f.x ), mix( lbH( i + vec3( 0, 1, 0 ) ), lbH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( lbH( i + vec3( 0, 0, 1 ) ), lbH( i + vec3( 1, 0, 1 ) ), f.x ), mix( lbH( i + vec3( 0, 1, 1 ) ), lbH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }\n";
// leather is painted from its position on the chair, not from texture coordinates: those are stretched on the rolls, which is what made it look like wood
const LEATHER = "{ float a = lbN( vOb * 4.1 + 3.0 ), b = lbN( vOb * 9.0 + 11.0 ), t = 0.65 * a + 0.35 * b; diffuseColor.rgb *= mix( vec3( 0.78, 0.7, 0.74 ), vec3( 1.14, 1.12, 1.04 ), smoothstep( 0.2, 0.8, t ) ); vec2 q = vec2( ( fract( ( vOb.x + 0.08 ) / 0.16 ) - 0.5 ) * 0.16, vOb.z < 0.025 ? vOb.z + 0.08 : vOb.z - 0.13 ); if ( abs( vOb.x ) < 0.24 && vOb.y > 0.63 && vOb.y < 0.69 && abs( vOb.z ) < 0.22 ) { float r = length( q ); lbDip = exp( -r * r / 0.0011 ); float st = abs( sin( atan( q.y, q.x ) * 2.0 + 0.78 ) ); lbDip = max( lbDip, 0.5 * smoothstep( 0.2, 0.0, st ) * smoothstep( 0.075, 0.02, r ) ); } diffuseColor.rgb *= 1.0 - 0.5 * lbDip; }";
// where the ray to the moon crosses the window wall: full inside the opening, fading over about 20 cm at its sides (z = -2.06 is the frame)
const WINDOW = "float lbWin() { if ( uWin.y <= uWin.x ) return 1.0; float k = ( -2.06 - vRw.z ) / min( uMoon.z, -0.01 ); vec2 q = vRw.xy + uMoon.xy * k; vec4 e = vec4( smoothstep( uWin.x - 0.02, uWin.x + 0.2, q.x ), smoothstep( uWin.y + 0.02, uWin.y - 0.2, q.x ), smoothstep( uWin.z - 0.02, uWin.z + 0.2, q.y ), smoothstep( uWin.w + 0.02, uWin.w - 0.2, q.y ) ); return k < 0.0 ? 1.0 : e.x * e.y * e.z * e.w; }\n";
// 32 single looks into the moon's shadow map over a disc 18 cm wide: window bars and curtain edges melt into a soft patch. The comparison depth follows the floor's plane, so the floor can't shade itself. The disc is turned differently for every pixel: without that the 32 looks are 32 sharp copies of the window, seen as shredded edges (render of milestone 1b)
const SOFT = "float lbSoft( sampler2D m, vec4 q ) { vec3 c = q.xyz / q.w; vec3 dx = dFdx( c ), dy = dFdy( c ); float det = dx.x * dy.y - dx.y * dy.x; vec2 g = abs( det ) > 1e-14 ? vec2( dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z ) / det : vec2( 0.0 ); g = clamp( g, -3.0, 3.0 ); float s = 0.0, turn = 6.2831853 * fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ); for ( int i = 0; i < 32; i ++ ) { float r = sqrt( ( float( i ) + 0.5 ) / 32.0 ) * 0.0125, a = float( i ) * 2.39996 + turn; vec2 o = r * vec2( cos( a ), sin( a ) ); vec2 u = c.xy + o; s += u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ? 1.0 : texture2DCompare( m, u, c.z + dot( g, o ) - 0.0009 ); } return s / 32.0; }\n";
const glf = (n: number) => n.toFixed(3);
const SUN_SHADOW = "getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )", moonOn = (k: number) => THREE.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );", `getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= lbWin() * ${glf(k)};`); if (!THREE.ShaderChunk.lights_fragment_begin.includes(SUN_SHADOW)) throw new Error("whisper/look.ts: three's light chunk changed");
export const hook = (m: THREE.Material, s: Shade) => {
  const was = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m), tag = JSON.stringify(s);
  m.onBeforeCompile = (sh, r) => {
    was(sh, r); Object.assign(sh.uniforms, SET);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRw; varying vec3 vOb;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvec4 lbW = vec4( transformed, 1.0 ); vOb = position;\n#ifdef USE_INSTANCING\nlbW = instanceMatrix * lbW;\n#endif\nvRw = ( modelMatrix * lbW ).xyz;");
    let light = `{ vec3 d = ( vRw - uPool.xyz ) / uPool.w; float k = 1.0 / ( 1.0 + dot( d, d ) * dot( d, d ) ); vec3 o = mix( uFar, vec3( 1.0 ), k );`;
    if (s.room) light += ` vec4 c = vec4( vRw.x - ${glf(BOX[0])}, ${glf(BOX[1])} - vRw.x, vRw.z - ( ${glf(BOX[2])} ), min( vRw.y, ${glf(BOX[3])} - vRw.y ) ), e = 1.0 - 0.5 * exp( -max( c, 0.0 ) / vec4( 0.5, 0.5, 0.22, 0.34 ) ); float w = min( e.x, e.y ) * e.z * e.w; o *= min( 1.0, w * 1.3 ); reflectedLight.directSpecular *= smoothstep( 0.0, 0.07, c.z );`;
    if (s.own === "fold") light += " float mid = vRw.x < 41.545 ? -1.64 : -1.84, q = vRw.y < 0.36 ? 0.85 : mix( 0.34, 1.0, smoothstep( -0.055, 0.045, vRw.z - mid ) ); o *= q; reflectedLight.directDiffuse *= mix( 0.7, 1.0, q );";
    if (s.own === "leather") light += " o *= 1.0 - 0.6 * lbDip; reflectedLight.directSpecular *= 1.0 - 0.8 * lbDip;";
    light += " reflectedLight.indirectDiffuse *= o; reflectedLight.indirectSpecular *= o; reflectedLight.directSpecular /= 1.0 + uRoll * max( reflectedLight.directSpecular.r, max( reflectedLight.directSpecular.g, reflectedLight.directSpecular.b ) );\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect *= o; clearcoatSpecularDirect /= 1.0 + uRoll * max( clearcoatSpecularDirect.r, max( clearcoatSpecularDirect.g, clearcoatSpecularDirect.b ) );\n#endif\n}";
    let last = "{"; if (s.edge) last += ` float nv = clamp( dot( normalize( vNormal ) * faceDirection, normalize( vViewPosition ) ), 0.0, 1.0 ); outgoingLight *= mix( ${glf(1 - s.edge)}, 1.0, smoothstep( 0.05, 0.8, nv ) );`;
    last += " float z = length( vViewPosition ); outgoingLight = mix( outgoingLight, uHaze.rgb, uHaze.w * smoothstep( uDepth.x, uDepth.y, z ) ); }\n#include <opaque_fragment>";
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRw; varying vec3 vOb; uniform vec4 uPool; uniform vec3 uFar; uniform float uRoll; uniform vec4 uHaze; uniform vec2 uDepth; uniform float uTop; uniform vec4 uWin; uniform vec3 uMoon; float lbDip = 0.0;\n" + WINDOW + (s.own === "leather" ? NOISE : ""))
      .replace("#include <shadowmap_pars_fragment>", `#include <shadowmap_pars_fragment>\n${s.own === "floor" ? "#if NUM_DIR_LIGHT_SHADOWS > 0\n" + SOFT + "#endif\n" : ""}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${s.own === "leather" ? LEATHER : ""}${s.sat !== undefined ? `diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, ${glf(s.sat)} );` : ""}`)
      .replace("#include <lights_fragment_begin>", s.own === "floor" ? moonOn(0.62).replace(SUN_SHADOW, "lbSoft( directionalShadowMap[ i ], vDirectionalShadowCoord[ i ] )") : moonOn(1))
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>\n${light}`).replace("#include <opaque_fragment>", last);
    if (s.own === "wax") sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.7 * exp( -max( 0.0, uTop - vRw.y ) * 20.0 ) + 0.06;");
  };
  m.customProgramCacheKey = () => key() + tag; m.userData.shade = s; return m;
};

/** colour relations of C: one warm family (wood, brass, cream) and one cool (wall, tiles, glass), both held back, so the chair's red and the cast carry the colour. [multiply, saturation] */
const TONE: Record<string, [string, number]> = { wallIn: ["#dfe6e8", 0.76], panel: ["#e2cfba", 0.88], oak: ["#eedcc8", 0.9], tile: ["#e2e4e2", 0.82], brass: ["#f0dfca", 0.84], velvet: ["#d8aab4", 0.9], glassy: ["#e2ded6", 0.7], leather: ["#ffe9e0", 1.04], cream: ["#f4eee2", 0.9] };
export const materials = () => {
  const P = paintAll(), T = paintC(), S = { ...specs(P) } as Record<string, Spec>, set = (k: string, s: Omit<Spec, "key">) => { S[k] = { ...s, key: `wh.c.${k}` }; };
  set("wallIn", { set: T.wall, vcol: true, normal: 1, metal: 0, varyK: 2.2 }); set("panel", { set: T.panel, vcol: true, normal: 0.8, metal: 0, clear: 0.22, varyK: 2 }); set("oak", { set: T.oak, vcol: true, normal: 0.8, metal: 0, clear: 0.22, varyK: 2 });
  set("tile", { set: T.tile, vcol: true, normal: 1, metal: 0, clear: 0.22, varyK: 2 }); set("leather", { vcol: true, color: "#a92a29", rough: 0.44, metal: 0, clear: 0.34 }); set("cream", { set: T.enamel, color: "#e6d8ba", metal: 0, clear: 0.35 });
  set("chrome", { set: T.metal, color: "#cfcdc8", rough: 0.56, metal: 0 }); set("cap", { set: T.enamel, color: "#b7ab95", rough: 1.35, metal: 0, clear: 0.12 }); set("brass", { set: T.metal, color: "#c8963f", rough: 0.6, metal: 0 }); set("iron", { set: T.metal, color: "#4a484c", rough: 0.75, metal: 0 }); set("velvet", { set: T.velvet, vcol: true, normal: 1, metal: 0, side: THREE.DoubleSide, sheen: ["#b8566c", 0.5] });
  set("glassy", { vcol: true, rough: 0.16, metal: 0, clear: 0.8 }); set("red", { color: "#b3312c", rough: 0.42, metal: 0, clear: 0.35 }); set("towel", { set: P.wax, vcol: true, normal: 0.3, metal: 0, sheen: ["#ffffff", 0.7] }); set("wax", { set: P.wax, vcol: true, metal: 0, rough: 0.6, clear: 0.15, emissive: "#ff8a34", emissiveI: 0.42 });
  for (const k of ["fur", "bristle", "rubber", "dark", "web"]) S[k] = { ...S[k], key: `wh.c.${k}` };
  const mt = matFor(S), g = (k: string) => mt(k) as THREE.MeshPhysicalMaterial; for (const k of ["chrome", "brass", "iron"]) { g(k).metalnessMap = null; g(k).metalness = 1; }
  for (const [k, v] of [["oak", 0.42], ["panel", 0.48], ["tile", 0.3], ["leather", 0.4], ["cream", 0.34], ["cap", 0.5], ["glassy", 0.1], ["red", 0.36], ["wax", 0.4]] as const) g(k).clearcoatRoughness = v;
  for (const [k, [c]] of Object.entries(TONE)) g(k).color.multiply(new THREE.Color(c));
  const SH: Record<string, Shade> = { wallIn: { room: true }, panel: { room: true }, oak: { room: true }, tile: { room: true, own: "floor" }, leather: { own: "leather", edge: 0.42 }, cream: { edge: 0.34 }, chrome: { edge: 0.25 }, cap: { edge: 0.4 }, brass: { edge: 0.28 }, iron: {}, velvet: { own: "fold" }, glassy: { edge: 0.3 }, red: { edge: 0.34 }, towel: { edge: 0.25 }, wax: { own: "wax" }, fur: { edge: 0.3 }, bristle: {}, rubber: {}, dark: {} };
  for (const [k, s] of Object.entries(SH)) hook(g(k), TONE[k] ? { ...s, sat: TONE[k][1] } : s);
  const env: [THREE.MeshStandardMaterial, number][] = Object.keys(SH).map((k) => [g(k), k === "chrome" || k === "brass" ? 1.15 : k === "dark" || k === "leather" ? 0.75 : 1]);
  // old mirror: a hand-painted sheen at a proper size (the production one is 256 px and shows steps), with soft-edged slants, and about a third of real room reflection
  const mc = document.createElement("canvas"); mc.width = 768; mc.height = 1056; const a = mc.getContext("2d")!, gr = a.createLinearGradient(0, 0, 270, 1056); gr.addColorStop(0, "#c6d8de"); gr.addColorStop(0.5, "#9db6c0"); gr.addColorStop(1, "#6d8794"); a.fillStyle = gr; a.fillRect(0, 0, 768, 1056);
  for (const [x, w, k] of [[354, 104, 0.3], [506, 38, 0.24]]) for (let i = 0; i < 14; i++) { const e = i * 2.2; a.fillStyle = `rgba(240,246,244,${(k / 14) * 1.25})`; a.beginPath(); a.moveTo(x + 258 + e, 0); a.lineTo(x + 258 + w - e, 0); a.lineTo(x - 210 + w - e, 1056); a.lineTo(x - 210 + e, 1056); a.fill(); }
  { const v = a.createRadialGradient(384, 500, 300, 384, 528, 760); v.addColorStop(0, "rgba(40,44,46,0)"); v.addColorStop(1, "rgba(36,46,56,0.5)"); a.fillStyle = v; a.fillRect(0, 0, 768, 1056); }
  const mp = new THREE.CanvasTexture(mc); mp.colorSpace = THREE.SRGBColorSpace; mp.anisotropy = 8; const mirror = new THREE.MeshPhysicalMaterial({ map: mp, emissiveMap: mp, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.32, metalness: 0.26, clearcoat: 0.3, clearcoatRoughness: 0.2 }); mirror.color.set("#dfe2de"); hook(mirror, { own: "mirror" }); env.push([mirror, 1.1]);
  return { mt, env, mirror };
};
