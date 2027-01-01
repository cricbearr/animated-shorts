// The people of "Why She Buttered the King's Windows" in 3D: a calm maid in teal, a round king with a ginger beard, three guards, the villagers. KC is not here: he stays the approved drawing (shared/mascot).
import type { Build3 } from "../../shared/actor3d/puppet";
import { SC } from "./story";
const GINGER = "#b9501b";
export const MAID: Build3 = { skin: "#f4c5a0", hair: "#6b3d22", top: "#1f8a8c", skirt: "#1f8a8c", apron: true, collar: "#ffffff", hat: "cap", hairLong: true, lash: true, shoes: "#c8394a", butter: true, sc: SC.maid, seed: 3 };
export const KINGMAN: Build3 = { skin: "#f8cdb4", hair: "#9c3f14", top: "#6d2fa3", skirt: "#6d2fa3", robe: true, girth: 1.3, belly: 1, hat: "crown", beard: GINGER, moustache: "#963c12", shoes: "#f0b429", sc: SC.king, seed: 5 };
/** his new job: a maid's cap and apron over his purple shirt */
export const CLEANER: Build3 = { ...KINGMAN, robe: false, apron: true, hat: "cap", hem: 0.1 };
const guard = (o: Partial<Build3>): Build3 => ({ skin: "#dba27a", hair: "#3a2a22", top: "#27457f", belt: "#4a3328", collar: "#b9c0cc", shoes: "#33272c", hat: "helmet", girth: 1.1, sc: SC.guard, ...o });
export const GUARDS: Build3[] = [guard({ moustache: "#3a2a22", seed: 7 }), guard({ skin: "#f0bd98", hair: "#a8642c", moustache: "#a8642c", girth: 1.28, belly: 0.5, sc: 1.12, seed: 11 }), guard({ skin: "#8d5a3c", hair: "#1d1618", girth: 0.98, sc: 1.27, seed: 13 })];
/** farmer, woman with a headscarf, big man, boy, old woman, young man, woman, old man */
export const FOLK: Build3[] = [
  { skin: "#d99f74", hair: "#4a2f22", top: "#8a9a4a", hat: "straw", belt: "#4a3328", shoes: "#7a4a2c", sc: 1.14, seed: 21 },
  { skin: "#f0c6a6", hair: "#7a4526", top: "#c65b3e", skirt: "#7c3f5f", hat: "scarf", hatCol: "#e0a23c", lash: true, shoes: "#4a3328", sc: 1.06, seed: 23 },
  { skin: "#e2a883", hair: "#2f2320", top: "#a8482f", moustache: "#2f2320", girth: 1.35, belly: 0.9, belt: "#3a2a22", hat: "none", shoes: "#4a3328", sc: 1.16, seed: 27 },
  { skin: "#eebd94", hair: "#8a5a2c", top: "#d9a441", hat: "woolly", hatCol: "#3f8a6a", shoes: "#c8394a", sc: 0.8, seed: 29 },
  { skin: "#eec3a4", hair: "#cfcac4", top: "#5f6aa0", skirt: "#4a5488", hat: "scarf", hatCol: "#b3343c", glasses: true, shoes: "#3a2a22", sc: 0.98, seed: 31 },
  { skin: "#9a6544", hair: "#1d1618", top: "#3f8fb0", belt: "#4a3328", hat: "woolly", hatCol: "#c8492f", shoes: "#7a4a2c", sc: 1.15, seed: 33 },
  { skin: "#f4cba8", hair: "#c98a3c", top: "#5f8f4a", skirt: "#3f6a4a", hat: "none", hairLong: true, lash: true, collar: "#fff3dc", shoes: "#7a4a2c", sc: 1.05, seed: 37 },
  { skin: "#dca27c", hair: "#d8d4ce", top: "#7a5a8a", beard: "#d8d4ce", hat: "none", glasses: true, belt: "#4a3328", shoes: "#3a2a22", sc: 1.04, seed: 41 },
];
