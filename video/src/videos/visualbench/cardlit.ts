// Character cards lit by the scene (new look). The drawing stays a flat 2D card with its own ink, but:
//   - it receives the REAL sun shadow (shadow map visibility per pixel): walk into the window beam and the beam is on him,
//     step into a building's shadow and he darkens with the ground
//   - its ambient level and colour come from where it stands (per-shot uniforms that match the environment light),
//     so indoors he picks up warm room light and outdoors cool sky fill
//   - the side toward the sun is brighter, the far side falls off (soft, ~12 %), with the rounded edge shading the owner
//     approved on wetphone draft 2 ("a little bit more 3D")
//   - a warm inner rim on the sun-facing silhouette when the sun is behind him (backlight), never an offset outline
//   - grounding: the lowest part of the legs and the feet darken toward the floor and take its bounce colour
//   - faces keep a brightness floor so the head always reads first (RETENTION.md 4f)
import * as THREE from "three";
import { LFB } from "./old/shade";

export const CARD_LIT = {
  uAmb: { value: new THREE.Color(0.62, 0.6, 0.58) },   // ambient (linear multiplier) where he stands
  uSun: { value: new THREE.Color(0.55, 0.52, 0.46) },   // direct sun share at full visibility, facing it
  uGround: { value: new THREE.Color(0.55, 0.45, 0.35) },// floor bounce tint on the feet
  uFaceFloor: { value: 0.78 },
  uRimCol: { value: new THREE.Color(1.0, 0.78, 0.5) },
  uPx: { value: 0.5 },
};

const DECL = "#include <common>\nuniform vec3 uAmb; uniform vec3 uSun; uniform vec3 uGround; uniform float uFaceFloor; uniform vec3 uRimCol; uniform float uPx;";

const CARD = /* glsl */ `
vec3 outgoingLight = diffuseColor.rgb;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                       // view space, toward the sun
  float front = clamp( sunV.z, -1.0, 1.0 );                            // +1 sun behind the camera, -1 behind him
  float side = clamp( sunV.x * 1.6, -1.0, 1.0 );                       // + = sun on screen right
  float head = smoothstep( 0.565, 0.6, vMapUv.y );
  float hw = mix( 0.15, 0.2, head );
  float uu = clamp( ( vMapUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 );
  float t = uu * side;                                                 // +1 = the edge toward the sun
  // how much of the sun reaches the side we see: full when frontal, about half from the side, a sliver when behind
  float wrap = clamp( 0.5 + 0.5 * front + 0.35 * max( t, 0.0 ) * abs( side ), 0.08, 1.0 );
  vec3 L = uAmb + uSun * sunVis * wrap;
  float dark = smoothstep( -0.1, 0.9, -t ) * abs( side );
  L *= 1.0 - 0.12 * dark;
  float lum = dot( L, vec3( 0.2126, 0.7152, 0.0722 ) );
  L *= mix( 1.0, max( 1.0, uFaceFloor / max( lum, 1e-3 ) ), head );   // the head never drops below the floor
  outgoingLight *= L;
  // grounding: feet and shins darken toward the floor and take its colour
  float g = 1.0 - smoothstep( 0.02, 0.16, vMapUv.y );
  outgoingLight *= mix( vec3( 1.0 ), uGround * 1.25, g * 0.45 );
  #ifdef USE_MAP
  {
    // rounded volume: inner edge shade (more on the far side) and a soft highlight toward the sun (wetphone draft 2)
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
    // warm inner rim when backlit: the outermost ~2.5 px of the silhouette on the sun side, skin / torso only
    float back = 1.0 - smoothstep( -0.45, 0.05, front );
    vec2 d2 = normalize( sunV.xy + vec2( 1e-4 ) );
    vec2 duv = 2.5 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( duv + vec2( 1e-9 ) );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.027, 0.016 ) );
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.067, 0.04 ) );
    float thick = step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    outgoingLight += uRimCol * uSun * 1.4 * back * edge * thick * sunVis * step( 0.12, vMapUv.y );
  }
  #endif
}
#endif
`;

/** MeshLambertMaterial -> lit card (new look). The map is the card drawing (sRGB canvas). */
export function cardLit(m: THREE.MeshLambertMaterial) {
  m.emissive.set(0x000000);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CARD_LIT);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", CARD);
  };
  m.customProgramCacheKey = () => "cardLit1";
  return m;
}
