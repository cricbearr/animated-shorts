// Character cards lit by the scene (stylized renderer, visual overhaul 2026-12-20). The drawing stays the rig's flat
// card with its own outlines; the shader only changes the light falling on it so it sits IN the world:
//   - real sun shadow per pixel (shadow map visibility): walk into a window beam and the beam is on him
//   - hemisphere ambient: sky light from above, floor bounce from below (top of the head brighter, legs warmer and
//     darker), matched to the place's environment light
//   - environment colour: a small pull of the whole card toward the ambient colour (colour consistency with the set),
//     never strong enough to change the costume colours
//   - soft side falloff toward the far side of the sun (~16 %) and the rounded edge shading approved on wetphone d2
//   - warm inner rim on the sun side when backlit (never an offset outline)
//   - grounding: the shins and feet darken into the floor and take its colour (an occlusion gradient, not a stripe)
//   - faces keep a brightness floor so the head reads first (RETENTION.md 4f)
import * as THREE from "three";
import { LFB } from "../render/lfb";

/** edge: strength of the old back-light rim ON the outline (0 = off). Always 0 for characters with LOOK: their highlight is drawn inside the outline (rig/rim.ts) */
export type CardLight = { amb: [number, number, number]; sun: [number, number, number]; ground: [number, number, number]; edge?: number };
export const CARD_LIT = {
  uAmb: { value: new THREE.Color(0.62, 0.6, 0.58) },
  uSun: { value: new THREE.Color(0.55, 0.52, 0.46) },
  uGround: { value: new THREE.Color(0.55, 0.45, 0.35) },
  uFaceFloor: { value: 0.78 },
  uRimCol: { value: new THREE.Color(1.0, 0.78, 0.5) },
  uEnvPull: { value: 0.12 },
  uPx: { value: 0.5 },
};
export const setCardLight = (l: CardLight) => { CARD_LIT.uAmb.value.setRGB(...l.amb); CARD_LIT.uSun.value.setRGB(...l.sun); CARD_LIT.uGround.value.setRGB(...l.ground); if (l.edge !== undefined) CARD_LIT.uRimCol.value.setRGB(l.edge, 0.78 * l.edge, 0.5 * l.edge); };

const DECL = "#include <common>\nuniform vec3 uAmb; uniform vec3 uSun; uniform vec3 uGround; uniform float uFaceFloor; uniform vec3 uRimCol; uniform float uEnvPull; uniform float uPx;";

const CARD = /* glsl */ `
vec3 alb = diffuseColor.rgb;
vec3 outgoingLight = alb;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  float front = clamp( sunV.z, -1.0, 1.0 );
  float side = clamp( sunV.x * 1.6, -1.0, 1.0 );
  float y = vMapUv.y;                                                  // 0 = card bottom (soles ~0.025), 1 = top
  float head = smoothstep( 0.565, 0.6, y );
  float hw = mix( 0.15, 0.2, head );
  float uu = clamp( ( vMapUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 );
  float t = uu * side;
  float wrap = clamp( 0.5 + 0.5 * front + 0.35 * max( t, 0.0 ) * abs( side ), 0.08, 1.0 );
  // hemisphere ambient: sky above (a touch brighter and cooler), floor bounce below (warmer, darker)
  float up = smoothstep( 0.05, 0.85, y );
  vec3 amb = mix( uAmb * mix( vec3( 1.0 ), uGround * 1.55, 0.35 ) * 0.9, uAmb * 1.06, up );
  vec3 L = amb + uSun * sunVis * wrap;
  float dark = smoothstep( -0.1, 0.9, -t ) * abs( side );
  L *= 1.0 - 0.16 * dark;
  float lum = dot( L, vec3( 0.2126, 0.7152, 0.0722 ) );
  L *= mix( 1.0, max( 1.0, uFaceFloor / max( lum, 1e-3 ) ), head );
  outgoingLight = alb * L;
  // colour consistency: a small pull toward the place's ambient colour (luminance kept)
  vec3 envC = uAmb / max( dot( uAmb, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-3 );
  outgoingLight = mix( outgoingLight, outgoingLight * envC, uEnvPull );
  // grounding: occlusion toward the floor over the lowest ~14 % of the card (feet + shins), tinted by the floor
  float g = 1.0 - smoothstep( 0.02, 0.15, y );
  outgoingLight *= mix( vec3( 1.0 ), uGround * 1.2, g * 0.55 );
  #ifdef USE_MAP
  {
    vec2 px = vec2( 1.0 / 600.0, 1.0 / 1000.0 );
    float occ = 0.0;
    for ( int i = 0; i < 8; i ++ ) {
      float a = float( i ) * 0.7853982; vec2 o = vec2( cos( a ), sin( a ) );
      occ += step( texture2D( map, vMapUv + o * px * 14.0 ).a, 0.5 ) + 0.6 * step( texture2D( map, vMapUv + o * px * 30.0 ).a, 0.5 );
    }
    occ /= 12.8;
    outgoingLight *= 1.0 - 0.2 * smoothstep( 0.05, 0.6, occ ) * ( 0.55 + 0.45 * dark );
    float hi = smoothstep( 0.25, 0.95, t ) * ( 1.0 - smoothstep( 0.15, 0.5, occ ) );
    outgoingLight *= 1.0 + 0.1 * hi * sunVis * abs( side );
    float back = 1.0 - smoothstep( -0.45, 0.05, front );
    vec2 d2 = normalize( sunV.xy + vec2( 1e-4 ) );
    vec2 duv = 2.5 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( duv + vec2( 1e-9 ) );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.027, 0.016 ) );
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.067, 0.04 ) );
    float thick = step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    outgoingLight += uRimCol * uSun * 1.2 * back * edge * thick * sunVis * step( 0.12, y );
  }
  #endif
}
#endif
`;

/** MeshLambertMaterial -> lit card. `selfBias` metres: the card's shadow lookup is pushed toward the sun by this much
 *  (uniform uSunW), so the card is never shadowed by its own sun-facing shadow caster (LitCard), only by the world */
export function cardLit(m: THREE.MeshLambertMaterial, sunW?: { value: THREE.Vector3 }, selfBias = 0.4) {
  m.emissive.set(0x000000);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CARD_LIT);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", CARD);
    if (sunW) {
      sh.uniforms.uSunW = sunW;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 uSunW;")
        .replace("#include <shadowmap_vertex>", `#ifdef USE_SHADOWMAP\nvec4 wpSaved = worldPosition; worldPosition.xyz += uSunW * ${selfBias.toFixed(3)};\n#endif\n#include <shadowmap_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition = wpSaved;\n#endif`);
    }
  };
  m.customProgramCacheKey = () => "cardLit2" + (sunW ? "s" : "");
  return m;
}
