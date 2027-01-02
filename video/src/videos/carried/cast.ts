// The people of "Why His Friends Carried Him to the Test", all 3D puppets: a cheerful young man in yellow, a broad officer in blue whose tall hat makes him look tall, four friends, and the people of the queue. KC stays the approved drawing (shared/mascot).
import type { Build3 } from "../../shared/actor3d/puppet";
import { SC } from "./story";
const BLUE = "#2b52a8", HAIR = "#3a2418";
export const HERO: Build3 = { skin: "#eeb68c", hair: HAIR, top: "#f2b632", collar: "#fff3d6", trousers: "#4a5568", shoes: "#f4efe6", buttons: true, hat: "none", sc: SC, seed: 3 };
/** the same man in his new uniform */
export const COP: Build3 = { ...HERO, top: BLUE, collar: "#ffffff", belt: "#3a2a22", trousers: "#22356b", shoes: "#2c2430" };
/** without his hat he is exactly as tall as everybody who passes */
export const OFFICER: Build3 = { skin: "#f0b595", hair: "#8a8580", top: BLUE, collar: "#ffffff", belt: "#3a2a22", trousers: "#22356b", shoes: "#2c2430", buttons: true, moustache: "#6e6660", girth: 1.34, belly: 0.75, hat: "none", sc: SC, seed: 5 };
/** front left, front right, back left, back right, as they walk */
export const FRIENDS: Build3[] = [
  { skin: "#c98a5e", hair: "#1f1512", top: "#3f9a6c", trousers: "#5a4a3c", shoes: "#c8492f", hat: "none", sc: 1.08, seed: 11 },
  { skin: "#f3c7a4", hair: "#b5592a", top: "#e8e2d4", skirt: undefined, trousers: "#3f6fa0", shoes: "#3a2a22", hat: "none", hairLong: true, lash: true, sc: 1.04, seed: 13 },
  { skin: "#8d5a3c", hair: "#1d1618", top: "#8a5bb5", trousers: "#3a3f4c", shoes: "#e0a23c", hat: "woolly", hatCol: "#e0783c", girth: 1.2, belly: 0.5, sc: 1.1, seed: 17 },
  { skin: "#e6b088", hair: "#5a3a24", top: "#3aa0a8", trousers: "#6b5240", shoes: "#3a2a22", glasses: true, hat: "none", sc: 1.05, seed: 19 },
];
/** the queue and the street */
export const FOLK: Build3[] = [
  { skin: "#d99f74", hair: "#4a2f22", top: "#5f8fc0", trousers: "#4a4038", shoes: "#3a2a22", hat: "none", sc: 1.1, seed: 21 },
  { skin: "#f0c6a6", hair: "#7a4526", top: "#d9654a", skirt: "#a34a5f", hat: "none", hairLong: true, lash: true, shoes: "#4a3328", sc: 1.03, seed: 23 },
  { skin: "#a06a48", hair: "#1d1618", top: "#e0c060", trousers: "#3f4a5c", moustache: "#1d1618", girth: 1.3, belly: 0.8, hat: "none", shoes: "#4a3328", sc: 1.1, seed: 27 },
  { skin: "#eec3a4", hair: "#d5d0ca", top: "#6f7fb0", skirt: "#4a5488", glasses: true, hat: "none", shoes: "#3a2a22", sc: 0.97, seed: 31 },
  { skin: "#9a6544", hair: "#1d1618", top: "#4fae8a", trousers: "#5a4a3c", hat: "woolly", hatCol: "#c8492f", shoes: "#7a4a2c", sc: 1.08, seed: 33 },
  { skin: "#f4cba8", hair: "#c98a3c", top: "#f0e9dc", trousers: "#7a5a8a", hat: "none", lash: true, hairLong: true, collar: "#c65b6e", shoes: "#7a4a2c", sc: 1.05, seed: 37 },
];
