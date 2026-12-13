# "Why He Freezes His Bread": script v1, draft 1 build (2026-12-12)

- **Type (RETENTION.md §1):** socks format (everyday paradox, hero vs doubter).
- **Length:** 52.07 s (speech 51.8 s), 188 words, 3.63 words/s.
- **Voice take:** owner's Alex take at 1.10x (54.4 s raw, no speed change by us). Whisper heard every word; "goes" fixed
  to "go" by hand. Gaps tightened to 0.16 s (0.28 s left it at 53.4 s), the beat after the hook ("soft.") kept at 0.3 s.
  pace_check: PASS (51.8 s, 3.63 w/s, 0 gaps > 0.4 s).
- **Captions:** `--fix "2,=two," --fix "3.=three."`; accents "solid", "brick", "golden", "to ice".
- **Composition:** BreadShort (`video/src/videos/bread/`), cover still BreadCover.
- **Title options:** "Why He Freezes His Bread" / "Why Bread Goes Stale Overnight"
- **Frame 1:** the hero, grinning, slamming a loaf into a frosty freezer drawer; the loaf clunks like a rock; frost puffs out.
- **KC cameo (plan):** peeks out of the bread bin on the counter while the roommate storms past, ~20-22 s, ≤1.5 s.
- **Loop:** the roommate finally makes room in the freezer -> "He freezes his bread rock solid…".
- **Change from the pitch:** line 1 is the freezer paradox (action only, no outcome, §0); the counter slices and
  the doorstop payoff stay.

## Facts and sources
- REAL: Staling is mainly starch retrogradation (starch recrystallising and locking water away), not just drying out.
  (America's Test Kitchen, "Don't refrigerate baked goods"; BBC Science Focus, "Why does bread go stale?";
  D. Mercer, Univ. of Guelph, "The Complexities of Bread Staling")
- REAL: At 4 °C the rate of starch retrogradation was the highest of the storage conditions studied.
  (Aguirre et al. 2011, "Effect of storage temperature on starch retrogradation of bread staling", AGRIS/FAO)
- REAL: In the fridge a rustic loaf stales within a day, about twice as fast as at room temperature; the freezer slows
  staling a lot because the frozen water immobilises the starch. (America's Test Kitchen)
- REAL: Toasting frozen slices straight from the freezer is a normal way to use frozen bread.
- INVENTED CHARACTER: the hero, his roommate, their lines, the shop trips, the doorstop (comic exaggeration).
- Mechanism: baking softens the starch with water; cooling lets it lock back into crystals; fridge cold speeds that up;
  freezing stops it. Analogy: jelly setting in the fridge.

## Safety (RETENTION.md §7)
- [x] Invented people only; no real people, brands or quotes ("a different brand" is never named or shown).
- [x] The only tip (freeze bread, don't fridge it) is harmless and sourced; the counter slices are eaten by day three.
- [x] Family-safe; nothing off-putting in the first 3 s (no mould shown anywhere).

## Lines
1. He freezes his bread rock solid to keep it soft.
2. You see, his roommate trusts the fridge with everything, and laughs at him.
3. [laughs] "Frozen bread? The fridge keeps food fresh, genius!"
4. So the roommate puts his new loaf in the fridge, next to the milk.
5. Next morning, he grabs a slice, and it snaps like a cracker.
6. [shouting] "Who sold me this brick?"
7. So he storms back, buys a different brand, and fridges it again.
8. Day two, it's hard as a roof tile, and he blames the baker.
9. Meanwhile, the hero's few slices on the counter are still squishy on day three.
10. Then the hero drops a frozen slice in the toaster, and out pops perfect golden toast.
11. You see, stale bread isn't dry bread.
12. Baking makes the starch soak up water and go soft, but cooling slowly locks it back into hard crystals.
13. Fridge cold makes it lock up even faster, like jelly setting in the fridge.
14. In the freezer, the water turns to ice, so the starch can't move at all.
15. [laughs] So the roommate wedges his loaf under the door, and finally makes room in the freezer.

## ElevenLabs v3 paste (model Eleven v3, voice Alex; one block)
```
He freezes his bread rock solid to keep it soft. You see, his roommate trusts the fridge with everything, and laughs at him. [laughs] "Frozen bread? The fridge keeps food fresh, genius!" So the roommate puts his new loaf in the fridge, next to the milk. Next morning, he grabs a slice, and it snaps like a cracker. [shouting] "Who sold me this brick?" So he storms back, buys a different brand, and fridges it again. Day two, it's hard as a roof tile, and he blames the baker. Meanwhile, the hero's few slices on the counter are still squishy on day three. Then the hero drops a frozen slice in the toaster, and out pops perfect golden toast. You see, stale bread isn't dry bread. Baking makes the starch soak up water and go soft, but cooling slowly locks it back into hard crystals. Fridge cold makes it lock up even faster, like jelly setting in the fridge. In the freezer, the water turns to ice, so the starch can't move at all. [laughs] So the roommate wedges his loaf under the door, and finally makes room in the freezer.
```

## Build (draft 1)
- **Places (5+):** the kitchen at three times (evening lamp light / next-morning sun shaft with dust motes / day two-three),
  the inside of the fridge (jelly insert), the corner shop's bread aisle, the giant-slice cutaway (oven warmth, then the
  freezer with frost over the board).
- **Kitchen set (Look v2 + §4e):** tiled floor with a rug, crumbs, sneakers, a tote, a bin and a cat bowl; wainscot +
  plaster walls with trim; a planked, beamed ceiling with a pendant lamp (glow + floor pool); counter with panelled
  cabinets, a marble top, a blue tile backsplash, toaster, bread box (hinged lid), kettle, fruit bowl, knife block, plant,
  mugs, crumbs; upper cabinets, spice shelf with jars, wall clock; the window (dusk / dawn / day views) with curtains;
  the side-by-side fridge-freezer (both doors swing, painted insides, glass shelves, door bins, inside glow); the hallway
  door (swings); coat hooks, a picture.
- **Rig:** new held prop `["bread", kind]` in `shared/actor/toon.ts` (slices soft / stale / snapped / toast / frozen,
  loaves SOFTY / brick / frozen / CLOUD). New cast on the shared rig: the hero (green tee, quiff), the roommate (tall,
  rust hoodie, ginger hair).
- **Camera:** 7 crossfades at place / time changes, no other hard cuts; everything else is glides, push-ins, punch-ins and
  slow orbits; low cameras on medium shots (§4e). framing_check: 0 FAIL, 8 WARN (all slow push-ins at the end of holds).
- **Sound:** `audio/make_audio.py` (cut list from `node audio/cuts.mjs`) -> mix.wav (52.067 s, -14.0 LUFS, -1.1 dBTP),
  stems, cues.md.

## Shot list (story.ts SETUPS)
- L1 (evening): hero CU holding the frosty loaf up (frame 1, already moving), KNOCK! KNOCK! on "rock solid" -> pull
  back as it slides into the freezer (sparkle on "soft").
- L2: glide onto the fridge, crammed with everything (sneakers, a phone, a book, a sock...) -> the roommate laughs (HA!).
- L3: roommate CU "Frozen bread?" (shrug) -> two-shot in depth "keeps food fresh" (palm at the fridge), "genius" (wag)
  -> hero CU, unbothered.
- L4: roommate shows off his SOFTY loaf -> tele insert: it slides onto the shelf next to the milk; door shuts.
- L5 (morning, crossfade): yawning at the fridge -> CU: the slice won't bend, SNAP! crumbs fly.
- L6: "Who sold me this brick?" (arms up, anger, steam).
- L7 (shop, crossfade): storms down the bread aisle (walk cycle) -> grabs a CLOUD loaf -> (kitchen, day) into the
  fridge, SLAM!
- L8: calendar CU, the page tears to DAY 2 -> a roof tile pops up beside his slice, CLONK! (stars) -> he yells at the
  CLOUD bag (anger, steam).
- L9: the hero at his bread board (KC peeks from the bread box) -> towel off -> insert: he squishes a slice, BOING ->
  calendar DAY 3.
- L10: steps to the toaster, frozen slice in, lever down (heat waves) -> POP! golden toast flies up, caught -> hero CU
  -> roommate's jaw drops.
- L11 (cutaway, crossfade): the giant slice, the two tiny at its foot -> push into the lens: water drops locked in the
  crystals.
- L12: oven glow; granules soak up the drops and swell into soft strands -> cooling: thermometer drops, strands lock
  into crystal bundles.
- L13a: two lenses (bread board icon / fridge icon): the fridge one locks fast.
- L13b (fridge insert): jelly sloshes, then sets.
- L14 (cutaway, freezer): frost over everything; drops turn to ice cubes; strands frozen mid-wiggle; the tiny pair
  shiver and stop.
- L15 (kitchen): the brick loaf kicked under the door; the door swings onto it, BONK! (stars) -> he runs to the freezer
  with a new loaf, flings it open: WHOOSH frost blast over both (biggest motion) -> loops to the hook.

## Emotion FX (≥4)
sparkle, q, shock, sweat, anger, steam, stars.

## In-world text gags (≥2; 4 sign setups)
"DAY 1 / 2 / 3" calendar, "FRESH BREAD" shop sign, SOFTY / CLOUD bag labels; word bursts KNOCK!, HA!, SNAP!, SLAM!,
CLONK!, BOING!, POP!, BONK!, WHOOSH!. The thermometer has no numbers (none are spoken).

## QA (RETENTION.md §8) for draft 1
- [x] pace_check PASS: 51.8 s, 3.63 w/s, 0 gaps > 0.4 s.
- [x] Frame 1: hero's face + the rock-solid frozen loaf, already moving; line 1 = the strange action only; first doubter
      by ~4 s; nothing off-putting; the ending (his loaf into the freezer) loops into the hook.
- [x] KC once, 24.5-25.9 s, 1.3 s.
- [x] One hero + one doubter; 2 quoted lines with lip-sync and gestures; mechanism only in L11-L14; no explainer board.
- [x] Hard cuts 0 (7 crossfades); framing_check 0 FAIL.
- [ ] motion_check.py on the owner's draft render.
- [x] ≥4 FX, ≥2 text gags, 5+ places; captions generated; -14 LUFS.
- [x] Safety (§7) ticked above.

## Draft 2 (owner review of draft 1, 2026-12-12)
Draft 1 motion_check: PASS (near-static 6 %, median change 19, 13 cuts, no frozen run).
- "genius" was clipped to "geniu": Whisper ended the word 0.3 s early, so the gap cut took the "-us". Word end fixed by
  the signal (10.28 -> 10.58 s raw; also "bread?"), gaps re-tightened to 0.14 s (hook beat kept). pace_check PASS 51.8 s,
  3.63 w/s. Beats, captions and the mix regenerated.
- Frame 1: the open freezer door crossed the hero's face. The fridge-freezer doors now swing open wider (2.3 rad) and
  the hero stands in front of the freezer's opening; the roommate stands clear of the fridge door; payoff hero moved left.
- The two-shot "keeps food fresh" hid the roommate behind the fridge door: now shot from the right, roommate near.
- L2 opened on a closed, empty fridge door for ~1 s: the fridge now opens on "You see" with the roommate in frame.
- Cutaway: the oven / cold glow painted a rectangle outside the slice (now clipped to the slice).
- KC was hidden inside the bread box: he now rises higher and bigger (scale 0.28).
- Jelly too small to read: bigger card, tighter insert. Toast pop: the hero is now whole in the toaster shot (no body
  cut at the frame edge). Frost blast at the end: bigger, two layers. Calendar -> CLONK glide shortened.

## Draft 3 (owner review of draft 2 + the 2026-12-13 rules, RETENTION.md §4f)
Draft 2 look_check: FAIL (brightness 126 overall; 0-18 s 95-106 and 83-92 % dark from the evening light).
- **Floor flicker (0:33-0:43 and elsewhere):** the sun's shadow frustum was re-centred and re-sized on the camera every
  frame, so every shadow edge on the floor crawled (worst under the giant slice). Now one fixed shadow frustum per shot.
  The busy floors went too: the kitchen and shop floors are a large two-colour checker with a soft texture, and the
  scattered crumbs (floor, counter, the cutting board's giant crumbs) are gone.
- **Light (§4f):** every scene on `day`; "Next morning" is the same preset with a low sun shaft and the dawn window; the
  freezer diagram keeps the cold light. Day grade: brighter curve, no tint, vignette 0.08 (cold 0.08). Day shade/lift
  neutral (no blue lift).
- **Bold hero props:** the fridge-freezer is cherry red, flat colour (no rivets), chunky handles, card-weight outline
  (an ink shell), on mint walls; outlined blue toaster, yellow bread box, outlined hallway door.
- **Simple rooms:** kitchen props cut to the fridge, the counter (toaster, bread box, bread board, one plant), the window
  with curtains, the calendar, the clock, the pendant lamp and the hallway door. Gone: upper cabinets, spice jars,
  kettle, fruit bowl, knife block, mugs, rug, shoes, bin, cat bowl, tote, coat hooks, picture. Shop: no cross aisle,
  wet-floor sign or receipts. Heads (tan / pale, dark / ginger hair) read against the mint wall.
- **Explanation re-cut:** diagram visits 2.7 s (baking soaks the starch soft) + 1.9 s (locks into crystals) + 2.4 s
  (freezer ice) = 7.0 s, with faces between: L11 the roommate's stale slice beads water (not dry); "but cooling
  slowly" his warm slice stops steaming; L13a he opens the fridge on a fresh loaf and the cold turns it to brick;
  the jelly insert; "In the freezer" the hero opens his freezer. No setup over 5 s.
- **FX budget:** 4 moments (shock at SNAP, anger + steam at "Who sold me this brick?", sparkle on the golden toast,
  shock when the fridge turns his loaf to brick) and 1 word burst (SNAP!). Camera kicks only on the big hits.
- **Lens blur** only on single-face close-ups and macro inserts; mediums and wides sharp.
- **Payoff** on a medium: he runs into frame and flings the freezer open (frost blast), figure ≥ 60 % of the height.
- **Captions** at 70 % with the heavier stroke (shared default); one accent word, "brick".
- framing_check 0 FAIL; mix -14.0 LUFS. look_check / motion_check run on the owner's render.

## Draft 4 (floor flicker)
- Draft 3's flicker was z-fighting on the giant cutting board (0:33-0:43, 0:46): the floor plane and the top of the
  board's edge box both sat at y = 0, so the two surfaces swapped in blocks every frame. The board is now one plane
  with a calm, large-scale wood texture (4 broad planks, soft grain, no relief) and nothing else at that height.
  The kitchen floor was already steady in draft 3's frames.

## Upload
- Title: Why He Freezes His Bread
- Description: His roommate keeps everything in the fridge to keep it fresh. His bread goes hard overnight. So why
  does the guy who freezes his bread get soft toast every time? Stale bread isn't dried-out bread: the starch
  re-crystallises, and fridge cold speeds that up. The freezer stops it. #shorts #bread #kitchenhacks #science #animation
