# "Why She Watered a Rock Every Night": script v1 approved, draft 2 approved by the owner (2026-12-25), final render next (2026-12-24)

- **Type:** story lane (§1c), FICTION around a real mechanism.
- **Scorecard (§1d):** 4.5/5.
- **Title:** Why She Watered a Rock Every Night
- **Description:** The mayor wants her house, and all she does is water a rock. The whole town laughs, until the last night. #shorts #story #animation
- **Frame 1:** a tiny old lady lovingly tips a watering can over a boulder as big as her house, already pouring, at night with a warm lantern.
- **KC cameo:** hops in behind the oxen to help pull and flies off when the rope breaks (16.3-17.8 s, 1.5 s).
- **Loop:** the last line is an open half-sentence that line 1 finishes: "And ever since that statue went up," / "every night, she waters a rock." The last picture is her at the statue with the can.

## Facts and sources
- FICTION: the lady, the mayor, the strongman, the town, the statue.
- REAL: water expands by about 9 % when it freezes, and in a crack that can split rock (frost weathering). (University of Sussex, "Freeze, thaw, fracture?", sro.sussex.ac.uk/id/eprint/1595)
- REAL: Collyweston slate makers laid their stone out in winter and kept it wet so the frost would split it. (Collyweston Stone Slaters' Trust, collywestonstoneslaterstrust.org.uk/history)
- EXAGGERATED: one boulder this size splitting cleanly in one winter.
- Freshness: one web search (2026-12-24) found no short like it; it does not cover most Shorts.

## Safety (RETENTION.md §7)
- [x] Invented people and town, nobody is hurt, the joke lands on the mayor. Nothing a child could copy and get hurt. Family-safe.

## Keep the answer hidden
- "Cold", "ice", "freeze" and "winter" are not said before line 17.
- Picture: starts in autumn, leaves fall, trees go bare. No snow, frost, icicles or steaming breath before the crack. The ice in the gap is first seen on line 17.
- Her "A little" (line 10) is the clue that only makes sense afterwards.

## Lines (v1)
1. Every night, she waters a rock.
2. Not a plant. A rock the size of her house.
3. It sits on her land, right in the way of the mayor's new road.
4. "Move it by spring," he says, "or your house is mine."
5. So the town strongman takes a swing, and his hammer snaps in half.
6. Then six oxen pull and pull, until the rope breaks.
7. The rock hasn't moved an inch. She just refills her can.
8. And every night, she climbs her little ladder and pours it all into one thin crack.
9. [laughs] "Is it growing yet, granny?" yells the mayor.
10. "A little," she says.
11. Now the whole town is laughing. Somebody even leaves the rock a bag of plant food.
12. The leaves fall, the days run out, and the rock is still there.
13. So on the very last night, the mayor marches up with the papers and a pen.
14. "Time's up, granny. Sign here."
15. She puts a finger to her lips. "Listen."
16. CRACK! The rock falls open in two halves, and the road runs straight between them.
17. You see, water grows when it freezes, and it had been pushing that crack open all winter.
18. She keeps her house. And the mayor takes all the credit, and puts up a giant stone statue of himself.
19. And ever since that statue went up,

## ElevenLabs paste (voice Alex, stability 50 / similarity 75; one block)
```
Every night, she waters a rock. Not a plant. A ROCK, the size of her house. It sits on her land, right in the way of the mayor's new road. [smug] "Move it by spring," he says, "or your house is MINE." So the town strongman takes a swing, and his hammer snaps in half. Then six oxen pull and pull, until the rope breaks. The rock hasn't moved an inch. She just refills her can. And every night, she climbs her little ladder and pours it all into one thin crack. [laughs] "Is it growing yet, granny?" yells the mayor. [sweetly] "A little," she says. Now the whole town is laughing. Somebody even leaves the rock a bag of plant food. The leaves fall, the days run out, and the rock is still there. So on the very last night, the mayor marches up with the papers and a pen. [smug] "Time's up, granny. Sign here." She puts a finger to her lips. "Listen." [excited] CRACK! The rock falls open in two halves, and the road runs straight between them. You see, water GROWS when it freezes, and it had been pushing that crack open all winter. She keeps her house. And the mayor takes all the credit, and puts up a giant stone statue of himself. [mischievous] And ever since that statue went up,
```

## Voice (owner's second take, 2026-12-24; replaces the first one)
- `voice/take.mp3` -> `voice/voice.wav`: only pauses were shortened (0.28 s at most), speed untouched. The gap between "Listen." and "CRACK!" is left at 0.54 s on purpose. First word at 0.10 s.
- 60.2 s of speech, 3.65 words/s, `pace_check.py boulder --story` passes. Short length 60.67 s (1820 frames).

## Picture
- One place through one year: autumn (lines 1-12), the bare tree (12-17), spring with blossom (18-19). Real night for lines 1-2, 8, 13-16, the cutaway and 19.
- 35 camera setups in `video/src/videos/boulder/story.ts`, each with its reason, joined into 8 unbroken stretches: 7 cuts (draft 1 had 17). Six times the light changes while the lens keeps moving (TIMES and DAWN): over the guideline of 3 on purpose, the owner asked for more continuous shots.
- Hero props: the rock (two real halves that share the crack), the watering can, the statue. The sheet over the statue is baked cloth physics.
- Loop: the last camera is the first one, same pose and light, with the plinth where the rock was.
- Accent caption: CRACK!

## Draft 2 (2026-12-24): what the owner asked for
- **Night feels like night.** Draft 1 measured as bright as day. Now: navy sky with stars and a moon, about a third of the light, dim blue people (`uFaceFloor` 0.42-0.5), warm light only from lanterns and windows.
- **More continuous shots:** see Picture.
- **The hammer head lands on the strongman's own head** (frame `HAMMER.bonk`): squash, stars, a hollow knock, then it rolls off. Comic, no injury.
- **New voice take.**

## Draft 2: found in Claude's review of draft 1
- 8 stretches of 1 s or more with a still picture (motion_check): the lens now keeps moving; the longest near-still camera is 0.8 s.
- The hammer handle crossed the strongman's face; the pen covered HOUSE PAPERS; the sheet filled the frame and hid the mayor's legs; the road shot ended on an empty road; the ice was white on white; the morning was flat beige; puzzle lines ran over the stone; NEW ROAD touched its border.

## Checks before draft 2
- `tsc` clean, `framing_check.mjs boulder` 0 FAIL, every one of the 1820 frames builds, `scripts/boulder_compile.mjs` 0 shader errors.
- Sound: `audio/make_audio.py`, -14.1 LUFS, -1.3 dBTP. Nothing plays between "Listen." and the crack.
- Tools: `scripts/boulder_board.ts` (flat storyboard, no rendering), `scripts/boulder_cast.ts` (cast sheet).
- Needs the owner's render: how dark the nights come out, motion_check. look_check will flag the dark share (about 39 % of the short is night): the owner asked for it.

## Review of the draft 2 render (2026-12-25)
- No black, white or frozen frames; sound -14.2 LUFS, -1.0 dBFS peak, in sync with mix.wav. motion_check: near-static 22 %, median change 16, cuts pass.
- Known and accepted: motion_check still flags three calm stretches (3.25-4.5, 26-27, 40.5-42 s); look_check flags the night windows, which the owner asked for.
- Fixed for the final: at 33.2 s the boy grew 16 % for the few frames in which he turns and runs off.
