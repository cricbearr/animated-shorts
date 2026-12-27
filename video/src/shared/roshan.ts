// Roshan: the recurring lead of the Roshan Tales channel (skill/ROSHAN.md). The same man in every short of that channel.
// He is drawn by the shared rig (shared/actor/rig/toon), so every pose, walk and gesture in skill/CHARACTER_ACTING.md
// works for him. Use these wrappers instead of bodyFront / bodySide so the outfit and the head shape never drift:
//   import { roshanFront, roshanSide, ROSHAN } from "../../shared/roshan";
//   draw: (p) => roshanFront(p, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })
// Anything that takes an Outfit and a seed (drawWalk, stand) gets ROSHAN and ROSHAN_SEED.
// Look (never change without the owner): messy spiky dark hair with two stray hairs, a slightly oversized head on a
// compact body, big white eyes on every face, mustard T-shirt, blue jeans, red sneakers. His name is never spoken,
// shown or captioned in a short. He is shorter than the other adults and his legs are short: walk him with
// ROSHAN_STRIDE (the rig's default 0.8 m step over-stretches him).
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit, INK } from "./actor/rig/toon";

export const ROSHAN: Outfit = {
  build: "compact", skin: "#d9a273", hat: "messy", hair: "#2b1d19", bigEyes: true,
  jacket: "#f2b632", sleeve: "tee", noButtons: true, armInk: true, pants: "#3f5f9a", boots: "#e8483a",
};
/** for shorts on the stylized renderer (LitCard + Stage): its light and tone map turn the mustard shirt lemon and pale the skin
 *  (measured on the toast short, 2026-12-27). These inputs come out as the approved colours. Flat drawings keep ROSHAN */
export const ROSHAN_LIT: Outfit = { ...ROSHAN, jacket: "#ec9f48", skin: "#d8986c" };
/** the head shape comes from the seed: always this one */
export const ROSHAN_SEED = 3;
/** his step length as a multiple of the rig's 0.8 m (SideOpts.stride, drawWalk's stride) */
export const ROSHAN_STRIDE = 0.72;

/** channel colours (logo, banner, covers) */
export const RT = { ink: INK, shirt: "#f2b632", teal: "#17838a", tealRay: "#1f979e", coral: "#ef5b4c", jeans: "#3f5f9a", red: "#e8483a", cream: "#fff6dc" } as const;

export const roshanFront = (p: Pen, o: FrontOpts = {}) => bodyFront(p, ROSHAN, { mode: "stand", ...o, seed: ROSHAN_SEED });
export const roshanSide = (p: Pen, o: SideOpts = {}) => bodySide(p, ROSHAN, { mode: "stand", ...o, seed: ROSHAN_SEED });
