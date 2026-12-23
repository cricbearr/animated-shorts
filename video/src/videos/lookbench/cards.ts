// LOOKBENCH characters (bench only): the same drawings, outlines and flat colours; only the light on the card changes. Measured fault: a face was up to 22 times brighter than a dark room, and the
// card looked the same in every light. So: the light comes from where the scene's light is, wraps softly around each drawn shape, colours cool off in the dark, and a thin rim appears on the far side.
import * as THREE from "three";
import { LitCard } from "../../shared/actor/card";
import { cardLit } from "../../shared/actor/cardlit";
/** uLamp + uLampCol: a light with a place and a falloff; uKeyK: how strongly shapes turn into shade; uBack: rim direction and colour; uMood: colour strength, tint of the unlit side; uAir: haze over the figure */
export const FIG = { uLamp: { value: new THREE.Vector3(0, 1, 0) }, uLampCol: { value: new THREE.Color(0, 0, 0) }, uFall: { value: 0.55 }, uKeyK: { value: 0.4 }, uBack: { value: new THREE.Vector3(0, 1, -1) }, uBackCol: { value: new THREE.Color(0, 0, 0) }, uSat: { value: 1 }, uShade: { value: new THREE.Color(1, 1, 1) }, uAir: { value: new THREE.Vector4(0, 0, 0, 0) } };
const BODY = /* glsl */ `
  { // a rounded normal from the drawing's own outline at three widths (read from its small, already blurred copies, so there are no facets): flat in the middle of a big shape, turning away toward its edge
    vec2 pq = vec2( 1.0 / 600.0, 1.0 / 1000.0 ), g = vec2( 0.0 ), w = vec2( 0.0 );
    for ( int i = 0; i < 16; i ++ ) { float a = float( i ) * 0.3926991 + 0.2; vec2 o = vec2( cos( a ), sin( a ) ); float s1 = textureLod( map, vMapUv + o * pq * 20.0, 3.6 ).a, s2 = textureLod( map, vMapUv + o * pq * 48.0, 4.8 ).a, s3 = textureLod( map, vMapUv + o * pq * 95.0, 5.8 ).a; g -= o * ( 0.5 * s1 + 0.5 * s2 ); w -= o * ( 0.45 * s2 + 0.55 * s3 ); }
    float sx = sign( dFdx( vMapUv.x ) + 1e-7 ); g /= 8.0; w /= 6.1; g.x *= sx; w.x *= sx; vec3 nV = normalize( vec3( w, 0.8 ) );
    vec3 toLamp = ( viewMatrix * vec4( uLamp, 1.0 ) ).xyz + vViewPosition; float d2 = dot( toLamp, toLamp ); vec3 lv = toLamp / sqrt( d2 + 1e-4 );
    float turn = dot( nV, normalize( vec3( lv.xy, max( lv.z, 0.25 ) ) ) ); // light from behind the card still reads as light from its side
    float k = smoothstep( -0.35, 0.95, turn ); L += uLampCol * mix( 0.45, 1.0, k ) / ( d2 + uFall );
    vec3 tone = mix( uShade, vec3( 1.0 ), k ); L *= mix( vec3( 1.0 ), tone, uKeyK );
    float line = 1.0 - smoothstep( 0.02, 0.09, max( alb.r, max( alb.g, alb.b ) ) );
    vec3 c = alb * L; c = mix( vec3( dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ) ), c, uSat );
    vec3 bv = normalize( ( viewMatrix * vec4( uBack, 0.0 ) ).xyz ); float rim = smoothstep( 0.4, 0.95, length( g ) ) * clamp( dot( normalize( g + vec2( 1e-4 ) ), normalize( bv.xy + vec2( 1e-4 ) ) ), 0.0, 1.0 );
    outgoingLight = c + uBackCol * rim * ( 0.3 + 0.7 * alb ) * ( 1.0 - line ); outgoingLight = mix( outgoingLight, uAir.rgb, uAir.w );
  }`;
export const relight = (c: LitCard) => {
  const was = c.card.material as THREE.MeshLambertMaterial, m = cardLit(new THREE.MeshLambertMaterial({ map: was.map, alphaTest: 0.5, side: THREE.DoubleSide }), (c as unknown as { sunW: { value: THREE.Vector3 } }).sunW), first = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (s, r) => { first(s, r); Object.assign(s.uniforms, FIG); const at = "outgoingLight = alb * L;"; if (!s.fragmentShader.includes(at)) throw new Error("lookbench/cards.ts: cardlit.ts changed"); s.fragmentShader = s.fragmentShader.replace("uniform float uPx;", "uniform float uPx; uniform vec3 uLamp; uniform vec3 uLampCol; uniform float uFall; uniform float uKeyK; uniform vec3 uBack; uniform vec3 uBackCol; uniform float uSat; uniform vec3 uShade; uniform vec4 uAir;").replace(at, BODY); };
  m.customProgramCacheKey = () => key() + "lookbench"; c.card.material = m; return c;
};
