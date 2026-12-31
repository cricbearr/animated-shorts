# "How to Find Your Way Home in Fog" (Roshan Tales, short 3): script approved (he sent the take, 2026-12-30), final approved with six small fixes, ready to render

- **Channel:** Roshan Tales. Its Project instructions win over the story channel's rules (no KC, no target length).
- **Story:** the owner's own idea (2026-12-30), written out by Claude. The narrator says "you"; the picture shows the lead, never named.
- **Title:** How to Find Your Way Home in Fog
- **Description:** He's lost at sea, he can't see his own hands, and he just shouted at the worst possible moment. Somebody down there heard him. #shorts #story #animation
- **Owner's direction:** the actions speak more than the narrator; everything is shown, not told.
- **Frame 1 (draft 2):** only his head is left on a sea of fog, lit from below, and two arms come out of the fog from the wrong sides and grab his face. **Loop:** he breathes in for his speech and sucks the fog back in, until only his head is left.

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
- `video/src/videos/dolphins/`: `story.ts` (50 camera setups, 15 cuts, no transition moves), `dolphin.ts` (the dolphins, drawn on cards), `people.ts` (his extras), `crowd.ts` (whale, octopus, crab, gulls), `place.ts` (boat, party, cliffs, harbour, props), `fx.ts` (sea, fog, drops, rings), `portrait.ts` (the light on him), `world.ts` (light and acting). `DolphinsShort`, 1911 frames, 63.7 s.
- Four looks: fog, under water, the race, a low sun.

## Sound
- `audio/make_audio.py`: one tune in G major. A broken piece of it on a music box in the fog, the whole of it at the party, wrong while he dances, in the minor and twice as fast in the race, complete in the harbour. His shout is a horn call of two notes and every echo repeats it. No synthesized voices.

## Draft 1 checks (2026-12-30, no rendering)
- `tsc` clean; `framing_check` 0 FAIL, 30 WARN; `check_transitions` ok; every frame builds; 0 shader errors.
- Movement estimated from flat sketches: 7 % near-static, median change 23, no still stretch, 16 hard cuts in 64 s (gate 21; on the umbrella the sketches undercounted by up to 8).
- Light in numbers before the post chain: 136-205 (`dolphins_light.mjs`).
- Mix -14.1 LUFS, -1.3 dBTP.
- Needs the owner's render: how thick the fog looks, the hands vanishing in it, the water (from above, and the dive through it), brightness, `motion_check.py`, `look_check.py`.
- Tools: `scripts/dolphins_board.ts` (flat sketches), `dolphins_cast.ts` (the dolphins), `dolphins_compile.mjs`, `dolphins_light.mjs`.

## Draft 2 (2026-12-31): the owner's four notes on his render of draft 1, and Claude's own review
- **Darker scenery, portrait light on him, blended:** a ship's lantern hangs in the boat and is the only warm light in dark teal fog. He gets a warm key from the lantern's side, a cool fill
  and a thin rim; the same lantern lights the wood, the water and the fog behind him. At the party the lamps do it, at home a low evening sun.
- **He dives to the party:** line 9. He jumps off holding his nose, lands on the squashed cake, gets a bubble of air and a hat. Present, compass, dance and scores all happen down there;
  the party swims rings round him; the best man hugs the boat from below. At "THE WEDDING!" they throw him back into his boat.
- **The sea:** pointed waves, ripples, dark troughs and light crests, foam on the crests, a foam line round the hull and rings round everything that stands in it.
- **Opening:** see frame 1.
- **Own review of draft 1:** white petals round the hull and white ovals on the water (gone), step cards cut off his hair and sat under the captions (wider and higher), he was missing from the
  rope shot (now he lands in it), the racing dolphins lay on top of each other (spread out), one jumping dolphin fewer in the harbour.
- Checks, no rendering: `tsc` clean; `framing_check` 0 FAIL, 31 WARN; `check_transitions` ok; every frame builds; 0 shader errors; movement from sketches 7 % near-static, median 22, 19 hard cuts
  (gate 21); mix -14.1 LUFS, -1.3 dBTP. Light before the post chain: fog 58-89 (draft 1: 168-205 in the render), party 85-109, harbour 103-136.
- The dark is planned: `look_check.py <draft> --night 0-53.6`.
- Needs the owner's render: the portrait light, the water, the closing fog, the surface as he goes through it.

## Draft 3 (2026-12-31): the faults Claude found in the owner's render of draft 2 (he said yes to fixing all of them)
Render of draft 2: `motion_check` passes (3 % near-static, 11 cuts); `look_check --night 0-53.6` passes (133). Seen on stills, the sound was only measured.
- His colours: the blue of the place is taken out of his card before the lantern lights it, and thin things (legs, shoes) get no rim.
- Ending: no light line on the set while the fog closes; dark fog behind and beside him, the two dolphins slide out, the last word leaves early. Frame 1910 now matches frame 0 in light.
- The boat sits in the water without a gap; the foam line follows the real water line. The white ovals are gone (draft 2 said so and it was not true).
- The fog bank at the harbour is soft puffs, not solid lumps. The harbour water reflects less of the warm sky (it looked muddy).
- Race: one column along the surface, one leaping in a wave, so nobody lies on top of anybody; the front dolphin is at x 8 (`LEAD_X`).
- The best man's flippers spread over the hull. Cheeks pop up at a good size. The air bubble starts round his whole head. He comes out of the water nearer the middle. Smaller, lighter drops.
  The glow stays behind him on the pole. The two dolphins behind him read the book along with him.
- Checks, no rendering: `tsc` clean; `framing_check` 0 FAIL, 31 WARN; every frame builds; 0 shader errors; sketches 6 % near-static, median 21, 19 hard cuts (the render of draft 2 had 11).
  The sound did not change.

## Draft 3 review and the final (2026-12-31)
Render of draft 3: `motion_check` passes (3 % near-static, 11 cuts); `look_check --night 0-53.6` gives 128 (gate 130) because of the evening harbour, left as it is. The owner approved the
final render with these six fixes, which are not in any draft he has seen:
- Foam at the bow and in the wake: more and rounder puffs that lie the same way, so it is one band and not loose petals.
- The near column of the race rides on the water as it is drawn (its waves are 1.5 times higher while they race) and on the highest wave between it and the lens.
- Far fog uses a texture without an edge (`haze`) and follows the lens; before, it ended at x 7 in the race.
- In the last shot the captions stand at 84 % of the height, so BEST MAN can be read.
- Last frames: the fog near the lens was dropped because the `veil` pool was full (420, now 640). It covers the flag, the planks and the dolphins, and stays off his hair.
- A board under the floor of the boat closes the gap where the sea showed.
- Checks, no rendering: `tsc` clean; `framing_check` 0 FAIL, 31 WARN; every frame builds; 0 shader errors; the sound did not change.
- If one scene of the final is wrong, only that scene is rendered again (SKILL.md step 9).
