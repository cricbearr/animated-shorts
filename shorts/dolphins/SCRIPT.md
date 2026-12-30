# "How to Find Your Way Home in Fog" (Roshan Tales, short 3): script approved (he sent the take, 2026-12-30), draft 1 ready to render

- **Channel:** Roshan Tales. Its Project instructions win over the story channel's rules (no KC, no target length).
- **Story:** the owner's own idea (2026-12-30), written out by Claude. The narrator says "you"; the picture shows the lead, never named.
- **Title:** How to Find Your Way Home in Fog
- **Owner's direction:** the actions speak more than the narrator; everything is shown, not told.
- **Frame 1:** his arms end in white nothing, and he is horrified. **Loop:** the last picture is him puffing up his cheeks for the same shout.

## Facts and sources (checked 2026-12-30, search extracts only)
- FICTION: the man, the party, the wedding, the harbour, the three steps.
- REAL: dolphins find their way by sending out clicks and listening for the echoes. https://www.amnh.org/explore/ology/ology-cards/206-common-dolphin/(view)/modal ;
  https://www.whoi.edu/science/B/people/kamaral/echolocation.html

## Rules for the picture
- The order comes from the narrator, the joke comes from the picture. What the words don't say: he shouts anyway; the flag becomes the tie; the compass says HOME before it is eaten,
  and the groom then points home himself; two judges give him 1 and 0, then 10 and 10; the watch says WEDDING AT 3; he hangs on the pole like the flag he tore down.
- **Sound you can see:** his shout is amber rings that run to the cliff and come back. The dolphins' clicks are blue rings that do the same. In line 22 his rings are back, very small.
- In-world text: LOST II, BACHELOR PARTY, the book (cover, 1, 2, 3), HOME, 1 / 0 / 10 / 10, WEDDING AT 3!, BEST MAN. That is more than the 2-5 of RETENTION.md 4.

## Safety (RETENTION.md 7)
- [x] Invented people, nobody hurt, family-safe. A bachelor party with cake and glasses, nobody is drunk. The advice is plainly absurd.

## Lines
1. If you're ever lost at sea, and the fog is so thick you can't even see your own hands, do NOT shout.
2. I know.
3. You want to shout, hear your echo bounce back, and work out where the cliffs are.
4. Very clever.
5. But right underneath your boat, twelve dolphins are throwing a bachelor party, and you just ruined the big toast.
6. "DO YOU MIND?!"
7. But don't worry! Here are three easy steps to find your way home.
8. Step one: put on a tie.
9. You're at a party now, and you look terrible.
10. Step two: give the groom a present.
11. All you've got is your compass.
12. Perfect! Hand it over.
13. And he ate it.
14. Step three: dance.
15. No, not like that. Worse. WORSE.
16. There you go! Now they love you.
17. The groom is crying, the best man is hugging your boat, and nobody has checked the time.
18. "THE WEDDING!"
19. Twelve dolphins grab your rope, and your little boat goes FLYING through the fog.
20. Cliff on the left! Cliff on the right!
21. They don't even slow down, because dolphins find their way by making a noise and listening for the echo.
22. Yes. The EXACT thing they yelled at you for.
23. And you burst out of the fog, into the sunshine, right back at the harbour.
24. You did it! You're home!
25. Now fix your tie, and hurry up.
26. The groom just made you his best man, and the whole ocean is waiting for your speech.

## ElevenLabs paste (Eleven v4, voice Alex, stability 45 / similarity 75; one block)
```
[excited] If you're ever lost at sea, and the fog is so thick you can't even see your own hands, do NOT shout. I know. You want to shout, hear your echo bounce back, and work out where the cliffs are. Very clever. But right underneath your boat, twelve dolphins are throwing a bachelor party, and you just ruined the big toast. [shouting] "DO YOU MIND?!" [excited] But don't worry! Here are three easy steps to find your way home. Step one: put on a tie. You're at a party now, and you look terrible. Step two: give the groom a present. All you've got is your compass. Perfect! Hand it over. [laughs] And he ate it. Step three: dance. No, not like that. Worse. WORSE. There you go! Now they love you. The groom is crying, the best man is hugging your boat, and nobody has checked the time. [shouting] "THE WEDDING!" [excited] Twelve dolphins grab your rope, and your little boat goes FLYING through the fog. Cliff on the left! Cliff on the right! They don't even slow down, because dolphins find their way by making a noise and listening for the echo. [sarcastic] Yes. The EXACT thing they yelled at you for. [excited] And you burst out of the fog, into the sunshine, right back at the harbour. You did it! You're home! [mischievously] Now fix your tie, and hurry up. The groom just made you his best man, and the whole ocean is waiting for your speech.
```

## Voice (the owner's take of 2026-12-30, already sped up to 1.15x by him)
- `voice/take.mp3` -> `voice/voice.wav`: the speed is untouched, only pauses were shortened (0.26 s at most). Two pauses are kept on purpose: after "MIND?!" and before "And he ate it."
- 63.2 s of speech, 3.83 words/s; `pace_check.py dolphins --story` passes.

## Picture
- `video/src/videos/dolphins/`: `story.ts` (49 camera setups, 15 cuts, no transition moves), `dolphin.ts` (the dolphins, drawn on cards), `people.ts` (his extras), `crowd.ts` (whale, octopus, crab, gulls), `place.ts` (boat, party, cliffs, harbour, props), `fx.ts` (sea, fog, drops, rings), `world.ts` (light and acting). `DolphinsShort`, 1911 frames, 63.7 s.
- Four looks: fog, under water, the race, sunshine.

## Sound
- `audio/make_audio.py`: one tune in G major. A broken piece of it on a music box in the fog, the whole of it at the party, wrong while he dances, in the minor and twice as fast in the race, complete in the harbour. His shout is a horn call of two notes and every echo repeats it. No synthesized voices.

## Draft 1 checks (2026-12-30, no rendering)
- `tsc` clean; `framing_check` 0 FAIL, 30 WARN; `check_transitions` ok; every frame builds; 0 shader errors.
- Movement estimated from flat sketches: 7 % near-static, median change 23, no still stretch, 16 hard cuts in 64 s (gate 21; on the umbrella the sketches undercounted by up to 8).
- Light in numbers before the post chain: 136-205 (`dolphins_light.mjs`).
- Mix -14.1 LUFS, -1.3 dBTP.
- Needs the owner's render: how thick the fog looks, the hands vanishing in it, the water (from above, and the dive through it), brightness, `motion_check.py`, `look_check.py`.
- Tools: `scripts/dolphins_board.ts` (flat sketches), `dolphins_cast.ts` (the dolphins), `dolphins_compile.mjs`, `dolphins_light.mjs`.
