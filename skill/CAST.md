# The recurring cast: eight characters for the Roshan Tales channel

**Status:** approved by the owner on 2026-12-29 with changes to Modi, Kim, Xi and Meloni, made the same day. Not used in any short yet.
Renamed by the owner the same day to who they look like, one well-known name each (before: Arven, Draxen, Varek, Korven, Shenro, Belvar, Maelor,
Elvara). Meloni's hair went from brown to blonde with the new name.
Sheets: `skill/cast/cast_sheet.png` (all eight), `skill/cast/<name>.png` (five views, faces, gestures).

| Character | Never changes |
|---|---|
| Modi | fair skin, oversized neat white beard, white hair, rimless glasses; light kurta, sleeveless orange jacket, lotus on the left pocket |
| Trump | swept-back golden-blond hair jutting over the forehead, orange tan, pursed lips; navy suit, red tie hanging far past the hem |
| Putin | tall forehead with a far-back thin light-brown hairline, narrow lips, pale; dark suit, quiet tie |
| Kim | high flat-top standing in one straight line with a square face, sides faded to the skin, thick brows, broad body; black stand-collar suit with buttons and two pockets |
| Xi | full round cheeks, slightly smaller eyes, half-lidded at rest, side-parted black hair, gentle smile; dark suit, red tie |
| Netanyahu | big square forehead, thick sharp brows, grey hair; dark suit, blue tie |
| Macron | angular jaw, lifted dark-brown hair, bright eyes; dark fitted suit, dark tie |
| Meloni | very fair skin, long full blonde hair, big eyes with lashes, broad smile; dark blazer, plain top |

## How they are built
- Code: `video/src/shared/cast/`, one file per character plus `kit.ts` (how they are drawn) and `stage.ts` (standing and walking in a scene).
- They are drawn by the shared rig with Roshan's proportions (`compact`), big eyes, black arms and hands and the rim highlight (`LOOK`). The rig is not
  changed: `kit.ts` listens on the pen and adds hair, beard, suit, brows and resting mouth at the right depth, so hands stay in front of the suit.
- Hair and clothes are authored once round the head and chest and turned to the view, so all five views agree.

## Using one in a short
```ts
import { castFront, castSide } from "../../shared/cast/kit"; import { MODI } from "../../shared/cast/modi";
draw: (p) => castFront(p, MODI, { expr: "worry", turn: 1, gesture: { name: "shrug", k } })   // same options as bodyFront / bodySide
castStand(MODI, { cam, sun, card, t, at, to, act })                                           // shared/cast/stage.ts: as stand
castWalk(MODI, { cam, card, light, key, posAt, f0, f1, f, idle })                             // as drawWalk; the step length is set
```
- Always go through these calls: `bodyFront(p, MODI.outfit)` alone draws him without hair or suit.
- Put the character's `name` in the card's cache key.
- `side` drawings are mirrored for screen-left, so Xi's parting changes side there, like every mirrored drawing of the rig.
- Colours under the stylized renderer's light are not measured yet (Roshan needed `ROSHAN_LIT`): check them on the first draft.

## Checks
- Sheets: `video/scripts/cast_eight.ts`. Motion: `video/scripts/cast_eight_check.ts` (every expression, gesture, turn and walk; writes `out/cast_motion.png`).

## In stories
Several of them read as caricatures of living political leaders. The owner allows real people in stories since 2026-12-29, within RETENTION.md §7.
