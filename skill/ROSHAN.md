# Roshan: the lead of the Roshan Tales channel

**Status:** first design, 2026-12-27, waiting for the owner's approval. Roshan Tales is a second channel built on this
pipeline; its rules are in its Claude Project's instructions. This file is only about how the lead looks and how to draw him.

- **Concept sheet:** `skill/roshan_concept.png`.
- **Code:** `video/src/shared/roshan.ts` (`ROSHAN` outfit, `ROSHAN_SEED`, `roshanFront`, `roshanSide`, `RT` channel colours).
- **Channel art:** `channel/roshan-tales/` (logo and banner). Everything above is made by `video/scripts/roshan_brand.ts`
  (design sheets, not video renders).

## Who he is
An ordinary man in ordinary places: home, work, the street. He is the same man in every Roshan Tales short, and the
viewer never learns his name: it is the channel name only, never spoken, shown or captioned. He is never introduced.
Every short still stands alone.

## Look (fixed; change only with the owner)
| Part | Spec |
|---|---|
| Build | `adult` on the shared rig, head shape from seed 3 |
| Hair | Black (`#1d1614`), swept-up quiff: his silhouette |
| Face | Thin black moustache, skin `#d9a273` |
| Shirt | Mustard (`#f2b632`), long sleeves drawn in the shirt colour with an ink outline (`armInk`), cream buttons |
| Trousers and shoes | Navy (`#2f3b5c`), brown (`#3a2a22`) |
| Channel colours | Teal `#17838a` behind him, coral `#ef5b4c` as the accent (`RT`) |

He wears this in every short. A story may add something on top (an apron, a towel, a helmet) through the rig's `over`
option; it never replaces the shirt or the hair.

## Using him in a short
```ts
import { ROSHAN, ROSHAN_SEED, roshanFront, roshanSide } from "../../shared/roshan";
// drawings: the wrappers fix the outfit and the seed
draw: (p) => roshanFront(p, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })
draw: (p) => roshanSide(p, { feet, talk })
// anything that takes an outfit and a seed (drawWalk, stand):
drawWalk({ outfit: ROSHAN, seed: ROSHAN_SEED, ... })
```
- Put `ROSHAN` in the card's cache key like any other outfit.
- Poses, walks and limits: `skill/CHARACTER_ACTING.md`. Faces that read on a phone are the big-eyed ones
  (`worry`, `shock`, `wow`, `doubt`, `smug`, `joy`, `angry`); `neutral` is a flat, half-lidded look.
- Other people in a short never wear mustard, and nobody else has a quiff.
