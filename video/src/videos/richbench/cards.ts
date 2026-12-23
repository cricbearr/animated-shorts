// RICHBENCH characters (bench only): the same drawings and the same card, with a little more of the room's light on them. The line work and the flat
// colours stay; what is added is a soft roll-off toward the outline, the lamp's own falloff, and a thin rim where a light stands behind.
import * as THREE from "three";
import { LitCard } from "../../shared/actor/card";
import { cardLit } from "../../shared/actor/cardlit";
export const RICH = { uLamp: { value: new THREE.Vector3(0, 1, 0) }, uLampCol: { value: new THREE.Color(0, 0, 0) }, uBack: { value: new THREE.Vector3(0, 1, -1) }, uBackCol: { value: new THREE.Color(0, 0, 0) }, uVol: { value: 1 } };
const BODY = /* glsl */ `
  { // a soft normal from the drawing's own outline: flat in the middle, turning away near the edge
    vec2 pq = vec2( 1.0 / 600.0, 1.0 / 1000.0 ), g = vec2( 0.0 ); float full = 0.0;
    for ( int i = 0; i < 12; i ++ ) { float a = float( i ) * 0.5235988 + 0.26; vec2 o = vec2( cos( a ), sin( a ) ); float s1 = step( 0.5, texture2D( map, vMapUv + o * pq * 22.0 ).a ), s2 = step( 0.5, texture2D( map, vMapUv + o * pq * 52.0 ).a ); g -= o * ( 0.55 * s1 + 0.45 * s2 ); full += s1; }
    g = g / 6.0; g.x *= sign( dFdx( vMapUv.x ) + 1e-7 ); vec3 nV = normalize( vec3( g * 0.95, 1.0 ) );
    vec3 toLamp = ( viewMatrix * vec4( uLamp, 1.0 ) ).xyz + vViewPosition; float d2 = dot( toLamp, toLamp ); vec3 lv = toLamp / sqrt( d2 + 1e-4 );
    float wrapL = clamp( 0.45 + 0.55 * dot( nV, lv ), 0.0, 1.0 ); L += uLampCol * wrapL / ( d2 + 0.55 );
    vec3 key = normalize( mix( sunV, lv, step( 0.001, dot( uLampCol, vec3( 1.0 ) ) ) ) ); float roll = dot( nV.xy, key.xy ); L *= 1.0 + uVol * ( 0.3 * roll - 0.16 * ( 1.0 - nV.z ) );
    vec3 bv = normalize( ( viewMatrix * vec4( uBack, 0.0 ) ).xyz ); float rim = smoothstep( 0.42, 0.95, length( g ) ) * clamp( dot( normalize( g + vec2( 1e-4 ) ), normalize( bv.xy + vec2( 1e-4 ) ) ), 0.0, 1.0 );
    outgoingLight = alb * L + uBackCol * rim * ( 0.25 + 0.75 * alb ) * step( 0.03, max( alb.r, max( alb.g, alb.b ) ) );
  }`;
/** gives a card the richer light; the drawing, the shadow caster and the contact decals stay as they are */
export const enrich = (c: LitCard) => {
  const was = c.card.material as THREE.MeshLambertMaterial, m = cardLit(new THREE.MeshLambertMaterial({ map: was.map, alphaTest: 0.5, side: THREE.DoubleSide }), (c as unknown as { sunW: { value: THREE.Vector3 } }).sunW), first = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (s, r) => { first(s, r); Object.assign(s.uniforms, RICH); const at = "outgoingLight = alb * L;"; if (!s.fragmentShader.includes(at)) throw new Error("cards.ts: cardlit.ts changed"); s.fragmentShader = s.fragmentShader.replace("uniform float uPx;", "uniform float uPx; uniform vec3 uLamp; uniform vec3 uLampCol; uniform vec3 uBack; uniform vec3 uBackCol; uniform float uVol;").replace(at, BODY); };
  m.customProgramCacheKey = () => key() + "rich"; c.card.material = m; return c;
};
