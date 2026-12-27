# Roshan: the lead of the Roshan Tales channel

**Status:** approved by the owner on 2026-12-27: the second design (messy spiky hair, a bigger head on a compact body,
expressive features, casual clothes). The first design (quiff, moustache, long-sleeved shirt) is in
git history at ee65ccb. Roshan Tales is a second channel built on this pipeline; its rules are in its Claude Project's
instructions. This file is only about how the lead looks and how to draw him.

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
| Build | `compact`: a slightly oversized head on a short body, so he stands a little shorter than the other adults. Head shape from seed 3 |
| Hair | Dark brown-black (`#2b1d19`), `messy`: a mop of uneven spikes with two stray hairs off the crown. His silhouette |
| Face | Clean-shaven, skin `#d9a273`. `bigEyes`: every face has big white eyes and visible eyebrows, even `neutral` (half-lidded, deadpan) |
| Top | Mustard T-shirt (`#f2b632`), no sleeves drawn |
| Arms and hands | Plain black, as thick as the legs |
| Jeans and sneakers | Blue (`#3f5f9a`), red (`#e8483a`) |
| Channel colours | Teal `#17838a` behind him, coral `#ef5b4c` as the accent (`RT`) |

The black arms and hands and the rim highlight (`LOOK`, `skill/CHARACTER_ACTING.md`) were added on the owner's word on 2026-12-27. The toast short keeps his first look (`ROSHAN_TOAST`).

He wears this in every short. A story may add something on top (an apron, a towel, a helmet) through the rig's `over`
option; it never replaces the T-shirt or the hair.

`messy`, `compact`, `tee` and `bigEyes` are opt-in options added to `shared/actor/rig/toon.ts` for him; other outfits
draw exactly as before (the graves cast sheet is byte-identical).

## Using him in a short
```ts
import { ROSHAN, ROSHAN_SEED, ROSHAN_STRIDE, roshanFront, roshanSide } from "../../shared/roshan";
// drawings: the wrappers fix the outfit and the seed
draw: (p) => roshanFront(p, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })
draw: (p) => roshanSide(p, { feet, talk })
// anything that takes an outfit and a seed (drawWalk, stand):
drawWalk({ outfit: ROSHAN, seed: ROSHAN_SEED, stride: ROSHAN_STRIDE, ... })
```
- Put `ROSHAN` in the card's cache key like any other outfit.
- His legs are short: always walk him with `ROSHAN_STRIDE` (0.72). The rig's default 0.8 m step over-stretches them.
- Poses, walks and limits: `skill/CHARACTER_ACTING.md`. Every expression reads on a phone because of `bigEyes`.
- Other people in a short never wear a mustard top, and nobody else has messy hair.
- **In a short on the stylized renderer use `ROSHAN_LIT`,** not `ROSHAN`: its light turns the mustard shirt lemon (measured 2026-12-27).
- When the short draws his arms itself, use the shared `drawArm` (`props/hold.ts`): it gives him black arms.
