// Roshan: the recurring lead of the Roshan Tales channel (skill/ROSHAN.md). The same man in every short of that channel.
// He is drawn by the shared rig (shared/actor/rig/toon), so every pose, walk and gesture in skill/CHARACTER_ACTING.md
// works for him. Use these wrappers instead of bodyFront / bodySide so the outfit and the head shape never drift:
//   import { roshanFront, roshanSide, ROSHAN } from "../../shared/roshan";
//   draw: (p) => roshanFront(p, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })
// Anything that takes an Outfit and a seed (drawWalk, stand) gets ROSHAN and ROSHAN_SEED.
// Look (never change without the owner): mustard long-sleeved shirt with cream buttons, navy trousers, brown shoes,
// black swept-up quiff, thin black moustache. His name is never spoken, shown or captioned in a short.
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit, INK } from "./actor/rig/toon";

export const ROSHAN: Outfit = {
  build: "adult", skin: "#d9a273", hat: "quiff", hair: "#1d1614", moustache: "#1d1614",
  jacket: "#f2b632", buttons: "#fff6dc", pants: "#2f3b5c", boots: "#3a2a22", armInk: true,
};
/** the head shape comes from the seed: always this one */
export const ROSHAN_SEED = 3;

/** channel colours (logo, banner, covers) */
export const RT = { ink: INK, shirt: "#f2b632", teal: "#17838a", tealRay: "#1f979e", coral: "#ef5b4c", navy: "#2f3b5c", cream: "#fff6dc" } as const;

export const roshanFront = (p: Pen, o: FrontOpts = {}) => bodyFront(p, ROSHAN, { mode: "stand", ...o, seed: ROSHAN_SEED });
export const roshanSide = (p: Pen, o: SideOpts = {}) => bodySide(p, ROSHAN, { mode: "stand", ...o, seed: ROSHAN_SEED });
