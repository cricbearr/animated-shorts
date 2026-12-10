// The borrow short's own cast (kept here so the published short still builds; the recurring-cast plan was dropped 2026-12-10).
// Originally the recurring Lane B cast of the Golmaal Dham Society, drawn with the shared rig.
// Original designs from stock types of colony life. Names are for the code only and are never spoken.
// Each member keeps one strong colour, one silhouette and one catchphrase, so a cold viewer reads them at a glance:
//   schemer   = tall + quiff, loud teal half-shirt with yellow flowers, pen behind the ear   ("Le lo, sab le lo!")
//   secretary = round + bald with a comb-over, maroon vest over a cream kurta, whistle, rule book ("Lending band! Bilkul band!")
//   shopkeeper = lean + droopy moustache, round specs, banian, checked gamchha, blue check lungi ("Mera galla khaali!")
import { Outfit } from "../../shared/actor/toon";

export type CastMember = { outfit: Outfit; seed: number; catchphrase: string };

/** Jugnu, the jugaadu schemer (the usual hero) */
export const SCHEMER: CastMember = {
  seed: 11,
  catchphrase: "Le lo, sab le lo!",
  outfit: {
    build: "tall", skin: "#d9a273", hat: "quiff", hair: "#1e1714",
    jacket: "#17a398", print: { col: "#f6d24a", kind: "flowers" }, sleeve: "short", buttons: "#f4f1ea",
    pants: "#2f3550", boots: "#f4f1ea", pen: "#2f6fd6",
  },
};

/** Saxena-ji, the rule-loving society secretary (the usual doubter) */
export const SECRETARY: CastMember = {
  seed: 23,
  catchphrase: "Lending band! Bilkul band!",
  outfit: {
    build: "stout", skin: "#e2ad80", hat: "bald", hair: "#4a4040",
    jacket: "#f0e6cc", vest: "#8a2b3a", skirt: { col: "#f0e6cc", len: 0.42 }, buttons: "#c9b48a",
    pants: "#ece4d0", boots: "#6a4128", whistle: "#d23a3a",
  },
};

/** Lala, the kanjoos shopkeeper (one line per short at most) */
export const SHOPKEEPER: CastMember = {
  seed: 37,
  catchphrase: "Mera galla khaali!",
  outfit: {
    build: "lean", skin: "#c99067", hat: "hair", hair: "#8d8a86", moustache: "#5e5a56", glasses: true,
    jacket: "#f6f2e8", sleeve: "none", noButtons: true, gamchha: { col: "#d8443a", check: "#f6f2e8" },
    skirt: { col: "#3d6aa8", len: 0.86, stripe: "#9fc0e8" }, pants: "#3d6aa8", boots: "#5a3b2a",
  },
};

export const SOCIETY_CAST = { SCHEMER, SECRETARY, SHOPKEEPER };
