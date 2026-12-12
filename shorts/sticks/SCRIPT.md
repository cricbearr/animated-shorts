# "The Stick That Caught a Thief": script v2 (owner's hook), draft 1 build (2026-12-12)

- **Genre:** trickster loophole tale (Ricks-style): impossible action first, the system shown, one prop set up, the twist
  reverses it at the very end. Owner's call for this short (outside the RETENTION.md §1 everyday-paradox lane).
- **Length:** 49.3 s video (speech 48.3 s), 170 words, 3.52 words/s.
- **Voice take:** owner's Alex take at 1.2x (49.4 s raw; the 1.10x take ran 52.4 s / 3.24 w/s and failed pace_check). No speed
  change by us. Gaps tightened to 0.28 s (15 cuts). pace_check: PASS (48.3 s, 3.52 w/s, 0 gaps > 0.4 s).
  Whisper fixes by hand: "thieves" -> "thief's", "Beerbel" -> "Birbal" (heard the same both times, so the name reads clearly),
  "Emperor's" -> "emperor's", "the knife" -> "a knife".
- **Captions:** accents "one", "shorter", "guilty".
- **Composition:** SticksShort (`video/src/videos/sticks/`), cover still SticksCover.
- **Voice:** ElevenLabs Alex (Upbeat, Energetic and Clear), Eleven v3, speed 1.1–1.15 on elevenlabs.io; the owner generates the take.
- **Title options:** "The Stick That Caught a Thief" / "He Caught a Thief With Sticks"
- **Frame 1:** Birbal smirking, fanning out ten identical sticks toward camera, already moving; ten nervous servants in a row behind him.
- **KC cameo:** peeks out from behind a wooden post in the servants' quarters at night while the thief hides the shavings (`peek`, grin then wink): 35.1-36.4 s (f1053-1093), on screen ~1.3 s.
- **Loop:** "…a guilty man will always cut his." flows into line 1 ("He gave every servant the same stick, and told them the thief's would grow overnight.").
- **Clarity watch:** "Birbal" (the one foreign name). If Whisper mishears it, respell "Beer-bal" in the paste and re-take.

## Facts and sources
- FICTION (a traditional folk tale): the Birbal "growing stick" legend, retold in our own words. Not presented as a real
  event; no real dates, no named emperor.
- INVENTED CHARACTER: every design is our own (Birbal, the emperor, the ten servants, the guards); no film, TV or comic look.
- Mechanism (story logic, not a science claim): an innocent man has no reason to touch his stick; only the thief, afraid
  it will grow, cuts it, and so marks himself.

## Safety (RETENTION.md §7)
- [x] Folk tale, marked FICTION; no living people, brands or real quotes; the emperor is unnamed.
- [x] Family-safe: the knife only trims a stick, never pointed at anyone; nothing off-putting in the first 3 s.
- [x] No stereotype jokes about a nationality, religion or caste; comedy is on the thief and the situation.

## Lines
1. He gave every servant the same stick, and told them the thief's would grow overnight.
2. You see, the emperor's gold ring had vanished, and ten servants swore they never touched it.
3. The guards searched every room, every pocket, every shoe, and found nothing.
4. [shouting] "Find my ring, or all ten of you are fired!"
5. So Birbal walked in with a bundle of sticks.
6. Same wood, same length, not a hair of difference.
7. "By morning, the thief's stick will grow exactly one finger longer."
8. The servants laughed, but nobody laughed too loud.
9. That night, nine servants slept like babies.
10. One didn't.
11. He stared at his stick for hours, then grabbed a knife and cut off one finger's length, just to be safe.
12. He hid the shavings under his pillow and smiled in the dark.
13. At sunrise, Birbal lined up all ten sticks on the palace floor.
14. Nine were the same.
15. One was shorter.
16. And the servant holding it was already sweating.
17. "Sticks don't grow. But a guilty man will always cut his."

## ElevenLabs v3 paste (model Eleven v3, voice Alex; one block)
```
He gave every servant the same stick, and told them the thief's would grow overnight. You see, the emperor's gold ring had vanished, and ten servants swore they never touched it. The guards searched every room, every pocket, every shoe, and found nothing. [shouting] "Find my ring, or all ten of you are fired!" So Birbal walked in with a bundle of sticks. Same wood, same length, not a hair of difference. "By morning, the thief's stick will grow exactly one finger longer." The servants laughed, but nobody laughed too loud. That night, nine servants slept like babies. One didn't. He stared at his stick for hours, then grabbed a knife and cut off one finger's length, just to be safe. He hid the shavings under his pillow and smiled in the dark. At sunrise, Birbal lined up all ten sticks on the palace floor. Nine were the same. One was shorter. And the servant holding it was already sweating. "Sticks don't grow. But a guilty man will always cut his."
```

## Visual plan (from the owner's notes, before the build)
- Frame 1: Birbal smirking, fanning out ten sticks; servants nervous behind him.
- Gags: a "SEARCHED ✓" stamp slapping onto everything (rooms, pockets, a shoe a guard peers into); one servant sweating
  in a row of nine sleeping (Zzz).
- Hero prop: the ten sticks side by side, big, at the setup (L5–L7, all equal) and again at the reveal (L13–L15, one short).
- KC: peeking from behind a palace pillar at night.
- Places: throne hall, servants' quarters, guard search montage (rooms/pockets/shoe), courtyard at night, servants'
  sleeping hall at night, palace floor at sunrise.

## Build (draft 1)
- **Rig additions (shared/actor/toon.ts, additive only):** hat `"turban"` (wrapped dome, folds, lower roll, optional brooch +
  plume; `Outfit.turban`), props `["stick", length]` (held upright; 0.83 = cut one finger short), `["fan", k]` (ten sticks:
  k 0 = a tied bundle leaning on the right shoulder, 1 = fanned out behind the head) and `["cut", k]` (stick across the chest,
  knife sawing, the end piece drops). The hammer prop's branch now checks its name (it used to draw for any array prop);
  nothing else changed, so `ActingTest` renders as before.
- **Places (2 sets, 4 places/times):** the throne hall by day (marble floor with inlay, red sandstone walls over a marble dado,
  glowing jali screens with sun shafts and light pools, two rows of octagonal pillars with cusped arches, the dais, the throne
  and canopy in front of a painted niche, the ring on its velvet cushion with the ROYAL RING plaque, the carpet runner to the
  entrance arch with a garden view, brass lanterns, palms, urns), its storeroom alcove (shelves of pots, rolled carpets, sacks,
  the chest whose lid is flung open), the servants' quarters at night (tiled floor, whitewash, the barred window with the moon,
  two rows of mats with pillows and quilts, posts, oil lamps, the thief's stool and candle), and the hall again at sunrise
  (golden light, long shafts). The numbered stick rack with its gold thread stands in the hall from L6 on.
- **Cast (new):** Birbal (green angarkha, saffron turban, teal brooch), the emperor (red robe, white turban with a plume, never
  named), ten servants in cotton kurtas (the thief: lean, mustard kurta, small maroon turban), two guards (navy coat, red vest,
  red turban). Quoted lines lip-synced from words.json with gestures on the stressed words (the emperor points; Birbal opens a
  palm, counts one finger, wags, points); layered idle on everyone; the emperor stands up through the rise in-betweens; Birbal
  walks in toward the lens (gait, front) and along the rack (side view, planted feet); the guards run in (side view run).
  Sleepers are cards rolled onto their mats under 3D quilts (the rig has no lying pose).
- **Camera:** 7 hard cuts (jumps in place) + 2 crossfades (10 f) at place changes; the rest are glides, follow moves along the
  row and the rack, push-ins, punch-ins and orbits. framing_check: 0 FAIL, 16 WARN (deliberate push-ins / wide frames).
  Headless check (`video/scripts/sticks_check.ts`: every frame posed through World.update, every card drawn, sight lines):
  0 errors; no camera inside geometry (one false positive: the rack in the chest shot, which is hidden in L3).

## Shot list (as built: story.ts SETUPS)
- L1: Birbal smirking, fanning out the ten sticks, the servants nervous in a row behind him -> Birbal waist-up -> the row gulps
  (the thief sweats) on "the thief's would grow overnight".
- L2: glide to the emperor on his throne with the ring on its cushion -> ring CU, poof on "vanished" (ROYAL RING plaque on the
  empty cushion) -> (cut) emperor CU shock, anger -> follow along the row: hands up, heads shaking -> the thief CU, arms crossed.
- L3 (cut, the storeroom alcove): a guard flings the chest open, SEARCHED stamp -> a pocket turned out, SEARCHED -> a guard
  peers into a shoe, SEARCHED -> both guards shrug, "?".
- L4 (cut): the emperor rises shouting (low angle, red face) -> the row trembles -> emperor CU, steam on "fired".
- L5 (cut): Birbal walks in under the entrance arch with the bundle -> push-in on the bundle.
- L6 (cut): follow move along the ten sticks in the numbered rack -> the gold thread touches every top ("not a hair").
- L7 (cut): Birbal CU, the claim (holding a stick) -> the ghost of one finger growing on his stick, he counts one finger ->
  Birbal and the servants, each holding his stick.
- L8: follow along the row laughing -> the thief stops first, gulp; the music stops dead on "nobody".
- L9 (crossfade, night): the quarters, two rows asleep (Zzz) -> follow along the front row -> one sits up.
- L10: the thief CU, wide awake.
- L11: staring at his stick by the candle (orbit) -> the candle burns down fast ("for hours") -> he grabs a knife -> the cut,
  the end drops -> "just to be safe" (sly).
- L12: the shavings go under the pillow (it lifts) -> KC peeks from behind a post -> he lies down smiling, the candle snuffed.
- L13 (crossfade, sunrise): the hall in golden light -> Birbal walks the rack, each stick dropping into its slot -> low on the
  palace floor.
- L14-L15: follow along the tops (nine level) -> stop on number 7: a gap under the thread, circle, "!" sting.
- L16: tilt up to the thief gripping his stick, his neighbours leaning away -> thief CU, sweating buckets.
- L17 (cut): Birbal CU, "Sticks don't grow." (wag) -> "a guilty man..." he points at the thief (two in depth) -> the guards run
  in, the thief's turban flies off and the ring drops out, bouncing on the marble; the emperor cheers (biggest motion) -> loops.

## Emotion FX (≥4)
sweat, shock lines, anger mark, steam, question marks, Zzz, sparkle, highlight circle, poof.

## In-world text gags (3 sign setups)
"SEARCHED ✓" stamps (chest, servant, shoe), the "ROYAL RING" plaque, the rack numbers 1-10. Word bursts: "!", "AHA!".

## Sound
`shorts/sticks/audio/make_audio.py` (cut list from `node shorts/sticks/audio/cuts.mjs`) -> mix.wav (49.300 s, -14.0 LUFS,
-1.2 dBTP), stems, cues.md. Score at 108 bpm in a raga-flavoured scale: a sly plucked motif over a drone and a tabla-like
groove, a bouncy search, brass stabs and timpani for the emperor, a hushed night with a heartbeat and a low tension pad for
the knife, a sunrise glock, a sting on the short stick, the groove again for the punchline, and a pickup into the frame-0
hit. SFX: stick clacks, the ring's glint, poof and falling sparkle, the chest creak and lid bang, three stamp thumps, the
pocket flap, a falling tuba on "nothing", marble footsteps, tocks along the rack, a magic rise on "grow", crickets,
time-lapse ticks, the knife's shing, sawing, the snap and the piece dropping, the pillow rustle, KC's tiny pop, the candle
snuffed, birds at dawn, each stick dropping into its slot, sweat drips, the guards' running feet, the turban whoosh, the ring
bouncing on marble. No synthesized laughs, snores or crowd voices.

## QA (RETENTION.md §8) for draft 1
- [x] pace_check PASS: 48.3 s, 3.52 w/s, 0 gaps > 0.4 s.
- [x] Frame 1: Birbal's face + the fan of ten sticks + the nervous row, already moving (the fan opening, a slow orbit);
      line 1 is the strange action and claim with no outcome; nothing off-putting; the ending loops into the hook.
      (Owner's format: no doubter; the emperor's outburst is the pressure, at 13 s.)
- [x] KC once, 35.1-36.4 s, ~1.3 s.
- [x] Three quoted lines (the emperor, Birbal twice), lip-synced with gestures; the reason lands in the last line.
- [x] Hard cuts 7; framing_check 0 FAIL.
- [ ] motion_check.py on the owner's draft render (near-static ≤ 25 %, median change ≥ 14, no frozen run).
- [x] ≥4 FX, 3 sign setups; 4 places/times (2 sets): below the 5+ target, the story is one palace over one night.
- [x] Captions generated; -14 LUFS.
- [x] Safety (§7) ticked above.

## Draft 2 (owner review of draft 1, 2026-12-12)
Owner: the fanned sticks went through Birbal's neck at the start; wants better animation detailing, starting with this
video, using the reference's railroad short for comparison: the characters are improved, the surroundings need detail.
Frame study (one frame per second, the reference's 65 s): findings and rules are RETENTION.md §4e.
- **The fan:** opening, both hands rise to the right shoulder and the ten sticks spread up and out beside the head
  (shared rig `["fan", k]`); the closed bundle is unchanged.
- **Low cameras:** every medium and wide shot of standing people now shoots from <= 0.62 m and tilts up (setupCam).
- **The hall:** veined marble floor with inlaid stars (`marbleRelief`), big ashlar sandstone blocks instead of brick-sized
  courses (`ashlarRelief`), ONE hand-knotted runner carpet with medallion, borders and fringe (`persianRug`) and a matching
  dais carpet, carved marble dado panels along the walls, 16 blind arches (marble frames, carved sandstone reliefs) on
  every wall, a painted coffered ceiling with beams, 19 clay floor lamps lining the runner and the dais (flame, glow,
  light pool), ~1,000 rose petals over the floor and the dais, brass urns at the pillars, an incense burner whose smoke
  curls up through the light, a brass tray of fruit, dust motes in the sun shafts.
- **The quarters:** rafters, a shelf of brass pots and folded cloth, a hanging lantern, a charpai leaning on the wall,
  sandals by every mat, a brass lota by every pillow, a moonlight shaft through the window bars with dust motes; the
  night wide (27 s) is now a low glide past the sleepers instead of an empty high frame.
- framing_check 0 FAIL; headless check 0 errors.

## Draft 3 (review of draft 2, 2026-12-12)
Draft 2 motion_check: near-static 6 %, median change 29, no frozen run (PASS); hard cuts 25 in 49 s (FAIL: only 7 are
real cuts, the rest were 6-12 frame glides read as cuts). Frames: walls, arches and ceiling now show; but the low lenses
on the servants' row looked over a metre of blurred carpet with a pattern that read as polka dots (40 % of many frames),
the night wide (27 s) was still mostly empty wall, and the low floor shot (40 s) was half blur.
- Glides take at least 20 frames (setupCam run); SUBJECTS windows follow.
- The runner now starts at z 2.4 (the row's lenses look over marble, petals and lamps); a finer, deeper-toned carpet
  field (`persianRug`); the floor lamps moved in along it.
- Near-field focus blur eased (LensBlur nearScale 1.2 -> 0.45, maxCoC 24 -> 18), so the dressed floor reads.
- The night opener is a closer low glide over the thief and his neighbours; the palace-floor shot tilts up (lift -0.16).
- framing_check 0 FAIL; headless check 0 errors.

## Draft 4 (review of draft 3, 2026-12-12)
Draft 3 motion_check: PASS (near-static 2 %, median change 30, 12 cuts, no frozen run). Two fixes:
- ~6.5 s: the glide from the emperor CU to the row passed through the row (one face filled the frame): now a cut.
- The low clay diyas near the lens read as dark fish silhouettes: replaced by brass standing lamps (`detail.ts`
  `standLamp`: domed base, turned stem, a dish of five flames, glow, floor pool), along the carpet and either side of the
  dais steps, placed out of the camera paths. The night opener is pulled off the front wall; the floor shot swings past
  a lamp. framing_check 0 FAIL; headless check 0 errors.

## Final (owner approved draft 4, 2026-12-12)
- **Title:** The Stick That Caught a Thief
- **Description:** A gold ring vanishes, ten servants swear they're innocent, and one bundle of sticks finds the thief. A traditional folk tale, retold. #shorts #folktale #animation
