# "The War Australia Lost to Birds": brain-rot script (skill/RETENTION.md)

- **Length:** 58.9 s (speech 58.2 s), 201 words, 3.45 words/s.
- **Voice:** Mike take at speed 1.12 (65.5 s raw). Whisper skipped 11.4-22.8 s and one "Then": transcribed separately and hand-fixed.
  Gaps tightened to 0.28 s (61.9 s), then `atempo=1.03` (documented last resort, ≤1.08); words.json scaled by 1/1.03.
  pace_check: PASS (58.2 s, 3.45 w/s, 0 gaps > 0.4 s).
- **Composition:** EmuWarShort (`video/src/videos/emuwar/`), cover still EmuWarCover.
- **Title:** "The War Australia Lost to Birds"
- **Caption accent:** "1932", "jams", "sandwiches".

## Facts and sources
- REAL: Nov 1932, Campion district, Western Australia. Roughly 20,000 emus were raiding the wheat farms.
- REAL: The army sent three Royal Australian Artillery soldiers with two Lewis machine guns and 10,000 rounds.
- REAL: At an ambush by a dam, with about a thousand emus in range, a Lewis gun jammed after a few shots and the birds escaped.
- REAL: The emus broke into small groups and scattered, which made them hard to target.
- REAL: A gun was mounted on a truck, but the ground was too rough to aim and the truck couldn't keep up.
- REAL: The troops were withdrawn on 8 Nov 1932, about a week in. (They came back on 13 Nov and left for good on 10 Dec; the short only covers the first withdrawal.)
- NOTE: "declared war" is the press nickname ("Emu War"), not a formal declaration. No people died; emus were shot in the real event, so no bird is ever shown being hit.
- Sources:
  - Britannica, "Emu War"
  - Wikipedia, "Emu War"
  - National Geographic, "The bizarre story of when Australia went to war with emus"
  - Australian Geographic, "Looking back: Australia's Emu Wars"
  - History Hit, "The Great Emu War"
- INVENTED CHARACTER: the confident officer, the gunner, the farmer, and their lines. No real person is named or shown.
- FICTION (lines 11–18): the emus keep the gun, the sandwich trade, the missing sandwiches, the hats, the emu narrator.
- Analogy (line 6): swatting flies with a frying pan (scattered small groups vs one heavy weapon).

## Safety (RETENTION.md §7)
- [x] No real person named in the fiction; the officer, gunner and farmer are generic.
- [x] The fiction is too absurd to pass as fact, and the script never claims it really happened.
- [x] Family-safe: no bird or person is shown being hit. The gun only jams; shots go into the air or dirt off screen.
- [x] No nationality stereotype: the comedy is on the plan and the officer's overconfidence.

## Lines (owner's ElevenLabs take: Mike, speed 1.1–1.15)
REAL
1. Twenty thousand birds once beat an army with machine guns.
2. You see, it's 1932, and these emus have stormed the wheat farms of Western Australia, and the farmers are watching their crops vanish.
3. So the army sends in soldiers with two machine guns.
4. [laughs] "Birds? This'll take one afternoon!"
5. They wait at a water hole for a thousand emus, open fire, and the gun jams after a few shots.
6. Then the emus split into tiny groups and scatter everywhere, so it's like swatting flies with a frying pan.
7. So they bolt a gun onto a truck and give chase.
8. But the fields are so bumpy, the gunner can't aim a single shot, and the emus outrun the truck anyway.
9. After about a week, the army pulls out. [shouting] "Fall back! Fall back!"
10. Army zero. Emus one.

FICTION
11. But the emus don't go home. They keep the jammed machine gun.
12. Then they swap it with a farmer for twenty thousand sandwiches.
13. [excited] "A free machine gun? Deal!"
14. The next morning, every sandwich is gone, and nobody has seen them since.
15. Then one emu starts wearing a soldier's hat.
16. Then a second one. Then all twenty thousand, marching in step.
17. And how do I know all this?
18. Because I was there.

## ElevenLabs v3 paste (model Eleven v3, voice Mike, speed 1.12, stability Natural; one block, no line breaks)
```
Twenty thousand birds once beat an army with machine guns. You see, it's nineteen thirty-two, and these emus have stormed the wheat farms of Western Australia, and the farmers are watching their crops vanish. So the army sends in soldiers with two machine guns. [laughs] "Birds? This'll take one afternoon!" They wait at a water hole for a thousand emus, open fire, and the gun jams after a few shots. Then the emus split into tiny groups and scatter everywhere, so it's like swatting flies with a frying pan. So they bolt a gun onto a truck and give chase. But the fields are so bumpy, the gunner can't aim a single shot, and the emus outrun the truck anyway. After about a week, the army pulls out. [shouting] "Fall back! Fall back!" Army zero. Emus one. But the emus don't go home. They keep the jammed machine gun. Then they swap it with a farmer for twenty thousand sandwiches. [excited] "A free machine gun? Deal!" The next morning, every sandwich is gone, and nobody has seen them since. Then one emu starts wearing a soldier's hat. Then a second one. Then all twenty thousand, marching in step. And how do I know all this? Because I was there.
```

## Shot list (as built: video/src/videos/emuwar/story.ts, 18 shots, 45 camera setups, longest hold 2.3 s; framing_check 0 FAIL / 0 WARN)
Places: wheat field + fences + WHEAT sign, the road + WESTERN AUSTRALIA sign + army camp (tent, truck), the waterhole, the bumpy paddock,
the scoreboard, the farmhouse porch + picnic table + poster, the analogy board, the parade ground at sunset (golden), the narrator at dusk.
- L1: wall of emus charging through the wheat (low, wide) → the gunner behind the gun, sweating (shock) → an emu stands smug over the jammed gun (sparkle). White flash.
- L2: emus stroll past the "WESTERN AUSTRALIA 1932" road sign → emus leap the far fence toward the lens → emu pecks beside "WHEAT – DO NOT EAT" → farmer CU at the gate (sweat, shock, hand to head) → high wide: the field full of grazing emus.
- L3: the army truck drives in and stops → three soldiers salute → the two Lewis guns in the truck bed (sparkle).
- L4: officer CU laughing (sparkle) → officer with the nervous farmer behind him (sweat).
- L5: soldiers crouched in the tussocks → a thousand emus around the waterhole → open fire into the air (muzzle flashes, "RAT-TAT-TAT!") → "CLICK!", smoke, gunner shocked. Nobody is hit.
- L6: high wide: the flock splits into six groups → groups zip past a spinning, dizzy soldier (stars) → analogy board: a man swings a frying pan labelled MACHINE GUN at a fly cloud labelled EMUS, "WHIFF!" → closer on the board.
- L7: the gun bolted onto the truck ("CLANK!") → the truck roars off after the emus.
- L8: the truck bouncing over the mounds → the gunner flopping, gun pointing at the sky (dizzy stars) → an emu jogs past the truck, smug (sparkle).
- L9: officer red-faced (steam, anger) → the truck pulls out, emus watch from the roadside → officer in the truck bed: "FALL BACK!".
- L10: "ARMY 0 – EMUS 0" flips to "EMUS 1"; emus cheer and flap under it.
- L11: emus gather round the abandoned gun → one pats it proudly (sparkle).
- L12: on the porch: the emu slides the gun to the farmer → the 20,000-sandwich mountain appears (burst).
- L13: farmer CU hugging the gun, crying-laughing.
- L14 (golden morning): crumbs on the empty plate, the farmer shocked (?, shock) → "SANDWICHES WANTED: NO QUESTIONS ASKED" poster.
- L15: the hat lands on an emu (burst); a second emu stares (?) → CU emu in the hat (sparkle).
- L16 (sunset): the second emu gets a hat → 80 emus in hats marching in step across the parade ground → low: feet in step.
- L17-18 (dusk): narrator CU, then a glide back: army hat, medals, "BIRD WAR VETERAN" banner, sandwich in his beak. Hard cut 0.5 s after "there".

## Emotion FX used (≥4)
sweat, shock lines, sparkle, steam, anger mark, dizzy stars, question marks, tears.

## In-world text gags (≥2)
"WHEAT – DO NOT EAT", "WESTERN AUSTRALIA 1932", "ARMY 0 – EMUS 1", "SANDWICHES WANTED: NO QUESTIONS ASKED", "BIRD WAR VETERAN", "20,000", "MACHINE GUN" / "EMUS" / "WHIFF!", "RAT-TAT-TAT!", "CLICK!", "CLANK!", "FALL BACK!".

## Sound
`shorts/emuwar/audio/make_audio.py` → mix.wav (58.933 s, -14.1 LUFS, -1.16 dBTP), stems, cues.md. Comic band in D, sneaky ambush, sting on
the jam, faster band for the chase, deflated pad + sad tuba for the retreat, victory sting on the flip, snare-and-tuba march for the parade
with footfalls on the beat, a suspended pad to the hard cut.

## QA (RETENTION.md §8)
- [x] pace_check PASS (58.2 s, 3.45 w/s, 0 gaps > 0.4 s).
- [x] Hook = impossible claim, no reason; first frame = the charging emus.
- [x] Doubter (the officer) + 4 quoted lines; payoff is the last line.
- [x] 45 setups, longest hold 2.3 s.
- [x] framing_check 0 FAIL, 0 WARN.
- [x] 8 emotion FX, 11 text gags, 9 places.
- [x] Captions generated (accent: 1932, jams, sandwiches).
- [x] -14 LUFS mix; title rule; safety ticked above.
- [ ] Look check: needs the owner's draft render (Claude does not render).
