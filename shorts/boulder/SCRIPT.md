# "Why She Watered a Rock Every Night": script v1 approved, voice in, draft 1 ready for the owner's Mac (2026-12-24)

- **Type:** story lane (§1c), FICTION around a real mechanism.
- **Scorecard (§1d):** 4.5/5.
- **Frame 1:** a tiny old lady lovingly tips a watering can over a boulder as big as her house, already pouring, at dusk with a warm lantern.
- **KC cameo:** hops in behind the oxen to help pull and flies off when the rope breaks (17.1-18.5 s, 1.4 s).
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

## Voice (owner's take, Eleven v4, sped up by him to 1.2x)
- `voice/take.mp3` -> `voice/voice.wav`: only pauses were shortened (0.28 s at most), speed untouched. The gap between "Listen." and "CRACK!" is left at 0.68 s on purpose. First word at 0.10 s.
- 62.4 s of speech, 3.52 words/s, `pace_check.py boulder --story` passes. Short length 62.83 s (1885 frames).

## Picture
- One place through one year: autumn (lines 1-12), the bare tree (12-17), spring with blossom (18-19). Evening light for the watering (1-2, 8, 19), night only for lines 13-16 and the cutaway.
- 30 shots in `video/src/videos/boulder/story.ts`, each with its reason. 17 cuts, the rest is camera travel; one marked transition (night turns into morning as the lens drives through the gap).
- Hero props: the rock (two real halves that share the crack), the watering can, the statue. The sheet over the statue is baked cloth physics.
- Loop: the last camera is the first one, same pose and light, with the plinth where the rock was.
- Accent caption: CRACK!

## Checks before draft 1 (2026-12-24)
- `tsc` clean, `framing_check.mjs boulder` 0 FAIL, transitions 1 (guideline 3), every one of the 1885 frames builds, `scripts/boulder_compile.mjs` 0 shader errors.
- Sound: `audio/make_audio.py`, -14.1 LUFS, -1.3 dBTP. Nothing plays between "Listen." and the crack.
- Tools: `scripts/boulder_board.ts` (flat storyboard, no rendering), `scripts/boulder_cast.ts` (cast sheet).
- Not checked yet, needs the owner's render: brightness of the night shots, motion_check, look_check.
