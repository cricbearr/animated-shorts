// Sun shadow visibility captured inside three's own light loop: `sunVis` (0 = in shadow, 1 = lit) for directional
// light 0, so a custom shader can use the real shadow map without computing it twice. Prepend "float sunVis = 1.0;"
// and replace #include <lights_fragment_begin> with LFB. (Same transform as the shorts' shade.ts.)
import * as THREE from "three";
export const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace("directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
    "sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]")
  .replace("vDirectionalShadowCoord[ i ] ) : 1.0;", "vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;");
if (!LFB.includes("directLight.color *= sunVis")) throw new Error("lfb.ts: three lights_fragment_begin changed");
