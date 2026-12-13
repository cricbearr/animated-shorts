# Cover brief: "Why He Freezes His Bread" (Krrish Clips, 9:16, thumbnail skill 2026-12-13)

- **Hook map:** 1. he freezes his bread rock solid to keep it soft (L1, reversal) S/V/P/B 5/5/5/5 · 2. the fridge
  slice snaps like a cracker (L5, expectation violation) 4/5/5/5 · 3. the fridge loaf ends up as a doorstop (L15,
  consequence) 4/5/4/4 · 4. golden toast straight from frozen while the roommate's jaw drops (L10) 3/4/5/4 ·
  5. "stale bread isn't dry bread" (L11, myth-bust) 4/2/5/4. **Primary: 1. Backup: 2.** Promise: why freezing keeps
  bread soft while the fridge ruins it. The first seconds pay off the frozen loaf (frame 1 is the same knock).
- **Click trigger:** intrigue + delight. Question: "how does a rock-solid frozen loaf stay soft?" Conflict: the freezer
  vs the fridge everyone trusts. Surprise: viewers assume cold keeps bread fresh; the video shows the fridge stales it
  and only freezing stops it. Split: THUMBNAIL SHOWS a grinning guy knocking on a frozen brick of bread / TITLE TELLS
  he freezes it on purpose.
- **Research (web search, 2026-12-13; YouTube thumbnails not downloadable from the workspace):** the topic's feed is
  real-food tips and hacks: celebrity-baker "never put bread in the fridge" clips, "simple trick keeps bread fresh"
  hacks (celery in the bag, holes in the bag), "how to freeze bread the right way" tutorials. Norm: a photo of a loaf
  or a fridge, a creator's face, DON'T / STOP / NEVER text. **Gap: nobody shows a character story, nobody shows the
  paradox itself (a rock-solid frozen loaf that's the *soft* option), nobody uses animation.**

| Concept | Idea | Impact 1.25 | Clarity 1.5 | Curiosity 1.5 | Mobile 1.5 | Original 1.0 | Title 0.75 | Weighted |
|---|---|---|---|---|---|---|---|---|
| **A Keeps it soft?** | the hero grinning, knocking on a frosted rock-solid loaf held up by his face, freezer frost behind; "KEEPS IT / SOFT?" | 5 | 5 | 5 | 4 | 4 | 5 | **35.0** |
| B It snapped | the roommate's fridge slice snapping like a cracker, crumbs flying, his shock; "IT SNAPPED?" | 4 | 4 | 4 | 4 | 3 | 3 | 28.25 (a stale-bread joke, misses the freezing paradox) |
| C Side by side | frosted loaf (hero, smug) vs brick slice (roommate, shocked), split; "WHICH STAYS SOFT?" | 4 | 3 | 4 | 3 | 4 | 4 | 27.0 (two faces + two props: 4 elements, small at 180 x 320) |
| D Doorstop | the fridge loaf wedged under a door as a doorstop, roommate proud; "IT'S BREAD." | 4 | 3 | 4 | 4 | 5 | 3 | 28.75 (funny, but the link to freezing is lost) |

- **Psychology (A):** expectation violation (a frozen brick of bread, held up as the *good* way), information gap (why
  would that be soft?), isolation (one big frosted loaf, the only cold-white shape against the warm face and mint wall),
  unresolved moment (mid-knock, ticks off the corner).
- **Chosen: A.** B is the backup / a Test & Compare bet with the same title.
- **Elements (3):** the hero's grinning face (the brightest skin area, ~45-58 % of the height), the frosted loaf beside it
  (cover-sized card, ~48 % of the width; the rig's held prop would be ~3 px), the text "KEEPS IT / SOFT?" (composited,
  Montserrat Black, "SOFT?" in the caption yellow, upper band 12-31 %). Frost from the open freezer and the knock ticks
  are background / support; nothing critical in the bottom 20 %.
- **Accuracy:** he knocks on his rock-solid frozen loaf and says he freezes it to keep it soft (L1); the text asks the
  question the video answers; no shared words with the title.
- **Triangle:** thumbnail shows a grinning guy knocking on a rock-solid frozen loaf / title tells he freezes his bread /
  the video delivers why the freezer keeps it soft and the fridge makes it stale.
- **Plate:** `BreadCover` still (story.ts SETUPS[13], cast.ts `stageCover`). Text: `python3 make_cover.py <plate.png>`.
- **To check on the real plate:** the loaf reads as bread (not a pillow) at 180 x 320; the face is the brightest area;
  the frost behind doesn't wash out his hair; the text clears the head.

## v1 review (owner's plate, 2026-12-13)
COLD READ: a smiling guy holding up a white box or sign that says "SOFTY" + "KEEPS IT SOFT?" / tension: none (it reads
as a product ad) / stakes: none. GATES: Accuracy ✗ (looks like an ad for a "SOFTY" product; the label fights "SOFT?") ·
Technical ✓ · Readability ✗ (the loaf doesn't read as bread or as frozen at 180 x 320) · Style ✓ · Zones ✓.
WEAKEST: the prop (a frosted bag with a label is a white rectangle), the freezer shut (the cover posed doors at the
real frame, not its story frame), the loaf floating above the hand, the knock ticks reading as a hair glint.
v2: a cover-only prop: the loaf end-on (the bread-slice silhouette), icy crumb, frost rime, icicles and cold vapour, no
lettering, resting on his raised hand at face level; the freezer open behind him (story frame); no ticks.

## v2 review (owner's plate, 2026-12-13): FINAL (v2b)
COLD READ: a grinning guy holding up a frosted loaf with icicles, the freezer open behind him + "KEEPS IT SOFT?" /
tension: a frozen brick sold as the *soft* option / stakes: light (his roommate's way vs his). The wavy vapour lines
over the loaf read as steam (hot bread), the opposite of the message: inpainted out and replaced by three frost glints
(`retouch_v2.py` -> v2b_plate.png). GATES: all pass. DIAGNOSTIC: M1 3 M2 3 M3 3 M4 2 | E1 2 E2 3 E3 2 E4 3 | D1 3 D2 2
D3 3 D4 2 = 31/36 -> presented. Still weak: flat light; the loaf's right edge is close to the Shorts buttons; a small
inpaint smudge on the loaf's top outline (not visible at phone size). Files: v2_plate.png (owner's render),
v2b_plate.png (retouched), cover.png / cover.jpg (text composited, make_cover.py).
