# KC: the Krrish Clips mascot

**Status:** approved as a cameo on 2026-12-06; colours chosen 2026-12-07 (purple / lime / orange). The first teal/orange concept is kept as `KC_V1` (`skill/mascot_concept_v1.png`). The name "KC" is a working name; the owner may rename him.
- **Concept sheet:** `skill/mascot_concept.png`. To regenerate it: `video/scripts/mascot_sheet.ts`, built with esbuild and `@napi-rs/canvas`. This is a design sheet, not a video render.
- **Code:** `video/src/shared/mascot.ts` (`drawMascot`, `KC` palette, `MASCOT_BOX`).

## Who he is
A cheerful, slightly clumsy masked hero who keeps turning up at the edges of history: watching, getting blamed, or sipping chai while chaos happens. He is our channel's fingerprint, not a main character. Every short is a standalone story (RETENTION.md §4b).

## Look (fixed; change only with the owner)
| Part | Spec |
|---|---|
| Build | Tall and narrow (about 1 : 2.6), big head, about 1.9 m tall in scene scale |
| Mask | **Orange** rounded visor across the eyes with two tied tails fluttering at the back. Big white eyes with black pupils. |
| Hair | Black, spiky tuft plus a fringe |
| Suit | Purple bodysuit (`#6a3fb5`) with a darker side shade |
| Cape | Lime green (`#8fd13f`), flared, scalloped hem, white lining at the edges, orange shoulder clasps |
| Hands and feet | White gloves and boots |
| Emblem | White chest disc with a stroked "KC" in dark purple (vector strokes, no font) |
| Belt | Orange, with a square buckle |
| Signature prop | Clay chai cup (kulhad) with steam: his running gag |
| Skin | `#f5c9a0`; ink outline `#241726` at 12 units, the same as every other card |

## Never
- **No features of Krrish or any other film or comic character:**
  - no black half-mask, black leather coat or all-black costume
  - no lookalike emblem or logo
  - no film poses, catchphrases or music
- Never used in the first 3 s or as frame 1 (RETENTION.md §0).
- Never the narrator or the explainer. He never speaks a line of voice-over (he can mouth or react).
- Never in a short's thumbnail cover unless the owner asks.

## Cameo forms (pick one per short, ≤1.5 s on screen, between about 15 and 35 s or in the last frame)
- **Hidden:** `pose: "peek"` over a crate, wall, window sill or barrel, often with `expr: "wink"`. The short supplies the ledge at design y = 900.
- **Witness:** `"point"` + `"shock"` at the disaster, or `"wave"` + `"laugh"` in a crowd.
- **Unbothered:** `"sip"` + `"smug"`, calmly drinking chai while everything falls apart.
- **Blamed:** a character points at him, he does the shock face (a 2-shot gag).
- **Poster:** his face on an in-world poster or sign ("WANTED: CHAI THIEF", "HERO OF THE MONTH").

## Using him in a short
```ts
import { drawMascot } from "../../shared/mascot";
// as a card in cast.ts (600 x 1000 design box, feet at y = 975, like bodyFront):
{ key: `KC|peek|wink|${q(wind)}`, x, y, z, draw: (p) => drawMascot(p.g, { pose: "peek", expr: "wink", wind }), size: [w, h, k] }
```
- `look` (-1 to 1) aims the pupils.
- `flip` faces him right.
- `wind` (0 to 1) animates the cape, mask tails and steam.
- `cup: true` puts the kulhad in his free hand for the hero, wave and point poses.
