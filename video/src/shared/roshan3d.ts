// Roshan, the lead of the Roshan Tales channel, in his current look (approved by the owner 2026-12-31, spec in skill/ROSHAN.md): slightly peach face (owner, 2027-01-01: everybody else is white, so he stands out) with soft
// shading, solid black eyes, a charcoal hoodie with the hood ALWAYS up, a small brown fringe, thin black stick arms and legs, yellow shoes.
// Every new short uses this one. shared/roshan.ts is his earlier look and stays for the shorts made with it (toast, umbrella, dolphins).
//   draw: (p) => roshan3dFront(p, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })
//   drawWalk({ outfit: ROSHAN_3D, seed: ROSHAN_SEED, stride: ROSHAN_STRIDE, ... })      // stand, bodyFront and bodySide take it too
import { Pen, FrontOpts, SideOpts, bodyFront, bodySide, mix } from "./actor/rig/toon";
import { ramp, inkLook } from "./actor/rig/ink";
import { ROSHAN_SEED } from "./roshan";
export { ROSHAN_SEED, ROSHAN_STRIDE } from "./roshan";

const SKIN = "#fde5d6", HOODIE = "#454752";
export const ROSHAN_3D = inkLook({
  build: "compact", bigEyes: true, noButtons: true, inkArms: true, skin: SKIN, jacket: HOODIE, pants: "#17111c", boots: "#f0b429",
  ink: { skin: ramp(SKIN, { hi: "#fffaf5", lo: "#d9aeb0", deep: "#a88296" }), hair: ramp("#4a342c", { hi: "#a07c68", lo: "#2e1f1c", deep: "#1a1011" }), cord: "#f1ede4", halo: mix(HOODIE, "#ffffff", 0.34) },
});
export const roshan3dFront = (p: Pen, o: FrontOpts = {}) => bodyFront(p, ROSHAN_3D, { mode: "stand", ...o, seed: ROSHAN_SEED });
export const roshan3dSide = (p: Pen, o: SideOpts = {}) => bodySide(p, ROSHAN_3D, { mode: "stand", ...o, seed: ROSHAN_SEED });

import type { Folk, InkOutfit } from "./actor/rig/ink";
/** everybody else in a Roshan Tales short (owner, 2027-01-01): his body, his face, his limbs, his movement; a white face, and their own hair and top. No pants, never a charcoal hoodie.
 *  Draw them with the same rig calls and with ROSHAN_SEED, so that the head has his shape too */
export const folk = (o: { top: string; shoes: string; hair: string } & { look: Folk }): InkOutfit => inkLook({
  build: "compact", bigEyes: true, noButtons: true, inkArms: true, skin: "#f8f6fb", jacket: o.top, pants: "#17111c", boots: o.shoes,
  ink: { skin: ramp("#f8f6fb", { hi: "#ffffff", lo: "#b9b2d2", deep: "#8a80ae" }), hair: ramp(o.hair, { hi: mix(o.hair, "#fff1dc", 0.5), lo: mix(o.hair, "#1c1020", 0.45), deep: mix(o.hair, "#150c18", 0.72) }), halo: mix(o.top, "#ffffff", 0.3), folk: o.look },
});
