# Roshan: the lead of the Roshan Tales channel

**Status:** current look approved by the owner on 2026-12-31 (the third design: hoodie, white face). Every new short uses it. Roshan Tales is a second
channel built on this pipeline; its rules are in its Claude Project's instructions. This file is only about how the lead looks and how to draw him.

- **Sheet:** `skill/roshan_3d.png` (views, faces, walks, gestures), made by `video/scripts/roshan3d_sheet.ts` (a flat drawing, not a render).
- **Code:** `video/src/shared/roshan3d.ts` (`ROSHAN_3D`, `roshan3dFront`, `roshan3dSide`); the way of drawing is `video/src/shared/actor/rig/ink.ts`.

## Who he is
An ordinary man in ordinary places. He is the same man in every Roshan Tales short, and the viewer never learns his name: it is the channel name only,
never spoken, shown or captioned. He is never introduced. Every short still stands alone.

## Look (fixed; change only with the owner)
| Part | Spec |
|---|---|
| Hoodie | Charcoal (`#454752`), front pocket, two light cords. **The hood is always up,** in every scene |
| Face | White (`#f7f5fa`) with soft lavender shading. Solid black eyes with a glint; white ringed eyes only when shocked. No nose, clean-shaven |
| Hair | Only a small brown fringe under the hood |
| Arms, legs, hands | Thin black sticks, small round hands. No pants |
| Shoes | Yellow (`#f0b429`), his one bright colour |
| Line | Even black ink line, thinner than the old one; the volume comes from the shading |
| Build | `compact`, head shape from seed 3, as before |

A story may add something on top through the rig's `over` option; it never replaces the hoodie or takes the hood down.
The style came from a video the owner brought (https://www.youtube.com/shorts/Oroxza0fHuI). Only the way of drawing is borrowed: never copy its characters.

## Using him in a short
```ts
import { ROSHAN_3D, ROSHAN_SEED, ROSHAN_STRIDE, roshan3dFront, roshan3dSide } from "../../shared/roshan3d";
draw: (p) => roshan3dFront(p, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })
drawWalk({ outfit: ROSHAN_3D, seed: ROSHAN_SEED, stride: ROSHAN_STRIDE, ... })   // stand, bodyFront and bodySide take the outfit too
```
- Always walk him with `ROSHAN_STRIDE` (0.72): his legs are short.
- **Not checked in a render yet:** his colours under the stylized light (the old look needed other input colours, `ROSHAN_LIT`), and the shading next to
  `cardlit.ts`, which adds its own. Look at both first on the first draft.
- **He is dark:** in a night scene the hoodie and limbs sink into the background. Put a light behind him or a lighter patch of set.
- Anything a short draws on his face or hair by hand must stay inside the hood's opening.
- Other people never wear a dark hoodie. They can take this way of drawing too: `inkLook({ ... })` in `rig/ink.ts` (it always draws a hood).

## Earlier looks (only for the shorts made with them)
`video/src/shared/roshan.ts`, sheet `skill/roshan_concept.png`: messy spiky hair, mustard T-shirt, blue jeans, red sneakers (approved 2026-12-27). Toast uses
`ROSHAN_TOAST`, umbrella and dolphins `ROSHAN_LIT`. The logo and banner in `channel/roshan-tales/` still show this look. The first design (quiff,
moustache) is in git history at ee65ccb.
