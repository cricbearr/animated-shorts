# The leaders: eight invented, recurring characters for the Roshan Tales channel

**Status:** designed 2026-12-30 from the owner's list, approved by him the same day. First used in the dinner bill short (`BillShort`). They come back in later shorts. They replaced an earlier set of eight, removed the same day.
Sheets: `skill/cast/cast_sheet.png` (all eight), `skill/cast/<name>.png` (five views, faces, gestures).
**Nobody here is a real person.** Keep it that way: no real leader's face, hair, clothes, flag or badge, and no names, only the titles.

| Character | Never changes | Running joke |
|---|---|---|
| King | tiny crooked crown, big curly chestnut beard, plain red robe with cream collar and hem | dramatic; the robe has no pockets |
| Chancellor | round gold glasses, white tufts, bare crown with two last hairs, teal coat with a collar to the ears | always looking somewhere else (`look` 0.9 at rest) |
| General | square jaw, level green cap with a plain star, spotless uniform, ten tiny medals | rigid, deadpan |
| Prime Minister | ginger curls, freckles, orange jacket, long turquoise scarf; a woman | always "busy"; takes calls on a banana |
| Queen | enormous violet hat with a pink feather, long dark hair, pearls, plum gown | sleeps standing up, eyes open |
| Emperor | silver hair with a peak, needle goatee, long midnight coat with gold edges and a red sash | pink bunny slippers nobody mentions |
| Duchess | stacked lilac-grey hair with a pin, huge arched brows, dusty pink dress, lace collar | stingy; purse full of ancient coupons |
| President | bald, black handlebar moustache, sky-blue suit far too big, spotted orange tie; a man | loud, shameless; giant calculator |

## How they are built
- Code: `video/src/shared/cast/`: one file per character, `kit.ts` (how they are drawn), `parts.ts` (curls, beards, hems, lashes) and `stage.ts` (standing and walking in a scene).
- Drawn by the shared rig with Roshan's proportions (`compact`), big eyes, black arms and hands and the rim highlight (`LOOK`). The rig is not changed: `kit.ts` listens on the pen
  and adds hair, hats, clothes, brows, slippers and held things at the right depth.

## Using one in a short
```ts
import { castFront, castSide } from "../../shared/cast/kit"; import { KING } from "../../shared/cast/king";
draw: (p) => castFront(p, KING, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })   // same options as bodyFront / bodySide
castStand(KING, { cam, sun, card, t, at, to, act })                                           // shared/cast/stage.ts: as stand
castWalk(KING, { cam, card, light, key, posAt, f0, f1, f, idle })                             // as drawWalk; the step length is set
```
- Always go through these calls: `bodyFront(p, KING.outfit)` alone draws him without hair or clothes.
- Prime Minister, Duchess and President carry their things in the left hand (screen-right from the front). `hold: false` = empty hands. `banana()` and `calculator()` are exported
  for close shots; `calculator(..., text)` sets its screen.
- Put the character's `name` (and `hold`) in the card's cache key.
- Drawings that face screen-left from the side are mirrored, so the numbers on the calculator are reversed there: use the front or 3/4 view when the screen must be read.
- Colours under the stylized renderer's light are not measured yet (Roshan needed `ROSHAN_LIT`): check them on the first draft.

## Checks
- Sheets: `video/scripts/cast_eight.ts`. Motion: `video/scripts/cast_eight_check.ts` (every expression, gesture, turn and walk; writes `out/cast_motion.png`).
