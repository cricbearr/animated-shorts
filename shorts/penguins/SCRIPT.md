# "Why 200 Prisoners Walked Like Penguins": script v1 (2026-12-28, approved by the owner), approved by the owner (2026-12-28), second final render on his Mac

- **Type:** story lane (§1c), FICTION around a real trick. Scorecard 4/5 (familiar object ½, physical reason ½, the rest 1).
- **Title:** Why 200 Prisoners Walked Like Penguins
- **Description:** Two hundred prisoners, one giant wall, and a very silly walk. #shorts #story #animation
- **Frame 1:** sunny prison yard, a line of prisoners already waddling past the lens, the oldest one's calm face in front, guards bent over laughing, the wall towering behind.
- **KC cameo:** waddles in the line with his chai in the snow part of line 4 (12.2-13.5 s, 1.3 s at most).
- **Loop:** the last picture is frame 1 with the warden in the oldest prisoner's place and the wall towering again.
- **Length:** 193 words, 58.27 s (1748 frames).

## Facts and sources
- FICTION: the prison, the warden, the prisoners, the tunnel to nowhere, the rising yard. The amount of dirt is a cartoon exaggeration.
- REAL: prisoners nicknamed "penguins" spread tunnel sand from bags hidden inside their trousers, opened with drawstrings.
  (canada.ca, "Commemorating the Great Escape", 24 March 2021; Veterans Affairs Canada, "A Tunnel - Twelve Feet From My Bunk!")
- The real escape ended in murder: never mention the war, the camp or "Great Escape", and never say "true story".
- Freshness (2026-12-28): one web search found no story like it. YouTube itself is not checked yet.

## Safety (RETENTION.md §7)
- [x] Invented people and place, no uniforms, flags or signs from a real country or war.
- [x] The prisoners are innocent (jailed for whistling), nobody is hurt. Family-safe.

## Rules for this short
- No dirt, digging or bulging trousers on screen before line 5.
- **The wall is the hidden clue.** It gets lower in every yard shot and nobody says so. It is 9 m high; the yard has
  risen 2.1 m in the rain, 4.0 in the snow, 5.0 in summer and 8.5 in the end, which leaves 0.5 m: knee-high. Low lens in the early shots so it never looks odd too soon.
- **The tall guard is the running joke and the second clue.** Same door every season: lots of room, then his cap brushes the top, then he ducks.
- Line 4 is one long shot: the camera races along the waddling line while the seasons change around it.
- Must look nothing like `soupbars`: daylight, open yard, a crowd. No tower, lone prisoner or ladle.

## Lines
1. Every morning, two hundred prisoners walk like penguins, and the guards can't stop laughing.
2. The warden once jailed a man for whistling.
3. [sarcastic] "Waddle all you like," he says. "Nobody has ever got over my wall."
4. They waddle in the rain. They waddle in the snow. By summer, one of the guards is waddling too.
5. Then, in the third year, a guard spots dirt trickling out of a trouser leg.
6. [shouting] "They're digging a tunnel!"
7. The warden rips up the floor of cell nine, and there it is.
8. He crawls for an hour, and finds a dead end, and a spoon.
9. [laughs] "Three years of digging," he says, "and you got nowhere!"
10. The oldest prisoner smiles. "Oh, that was never the way out, sir. That's just where we got the dirt."
11. The warden stops laughing. He runs outside.
12. Three years. Two hundred men. Two trouser legs each.
13. And his giant wall only comes up to their knees.
14. Two hundred hats go up. Two hundred men step over, and waddle home.
15. So the wall is rebuilt, twice as high, and the first man locked up behind it is the warden.
16. The next morning, he starts to waddle.

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.15; one block)
```
Every morning, two hundred prisoners walk like penguins, and the guards can't stop laughing. The warden once jailed a man for whistling. [sarcastic] "Waddle all you like," he says. "Nobody has ever got over my wall." They waddle in the rain. They waddle in the snow. By summer, one of the guards is waddling too. Then, in the third year, a guard spots dirt trickling out of a trouser leg. [shouting] "They're digging a tunnel!" The warden rips up the floor of cell nine, and there it is. He crawls for an hour, and finds a dead end, and a spoon. [laughs] "Three years of digging," he says, "and you got nowhere!" The oldest prisoner smiles. "Oh, that was never the way out, sir. That's just where we got the dirt." The warden stops laughing. He runs outside. Three years. Two hundred men. Two trouser legs each. And his giant wall only comes up to their knees. Two hundred hats go up. Two hundred men step over, and waddle home. So the wall is rebuilt, twice as high, and the first man locked up behind it is the warden. The next morning, he starts to waddle.
```

## Voice (the owner's take of 2026-12-28, model and settings as above)
- `voice/take.mp3` untouched in speed; only its pauses are shortened (`tighten_gaps.py penguins --max 0.2 --keep "spoon,dirt"`). `fix_words.py` puts back "two hundred" and the laugh, which Whisper missed.
- 3.35 words/s including about 1 s of laughter before line 9 (that gap is the laugh, not silence).

## Build
- `video/src/videos/penguins/`: `story.ts` (40 shots, 15 cuts, two of them hidden behind a post in the seasons race), `people.ts`, `crowd.ts`, `place.ts`, `props.ts`, `world.ts`.
- The people always stand at y = 0; the wall, the stairs, the cell block and the world outside sink by `riseAt(shot)`. Outside, a bank of grass starts at the top of the wall and runs 8 m down into the valley (draft 2).
- New shared tools, first used here: leafy trees and meadows (`build/leafy.ts`), rain, snow, wind (`render/weather.ts`), striped suits (`toon.ts`).
- Sound: one tune, the waddle, one beat a step (`audio/make_audio.py`, `audio/cues.md`). The band laughs, no made voices.

## Draft 1 checks (2026-12-28, no rendering)
- `tsc` clean; every frame builds (at most 169 draw calls, 1.37 M triangles); 0 shader errors; `framing_check.mjs` 0 FAIL, 13 WARN; `check_transitions.mjs` ok; the donkey short draws exactly as before.
- Light measured in numbers (`scripts/penguins_light.mjs`): no black areas, nothing burnt out.
- Mix -14.2 LUFS, -1.3 dBTP.
- Needs the owner's render: the new trees and grass in motion, rain and snow, cell and tunnel brightness, motion_check, look_check, render time. The jump into frame 0 (warden to old man) is on purpose.

## Draft 2 (2026-12-28, after the owner's notes on the draft 1 render)
- **Cave:** dug out with spoons (thousands of small scoops), layers of dark, red, pale and ochre earth, coloured stones, roots, crumbs, a worm, proper wooden props; less orange light.
- **Outside is a hillside now**, not level with the yard: they step over and walk down to the village. The last walk home is seen from the side so the slope reads.
- **Yard:** ivy on the old wall, footprints along the paths, fallen leaves, flat stones.
- **Movement:** draft 1 measured 48 % of the time with fast movement (the owner's three examples: 45, 77 and 89 %; the donkey short 20-26 %), but almost none from 28 to 38 s. New moves in the brag, cell nine, the caps and the way down the new wall. Estimate from flat sketches: about 60 %, no still stretch. Check with motion_check on the render.
- **Bugs fixed:** pale hairlines round the people (edge light traced the invisible shading body, `aopass.ts`), stripes sticking out of the trousers (`toon.ts`).
- Checked: `tsc`, every frame builds, 0 shader errors, `framing_check` 0 FAIL, `check_transitions` ok, mix -14.2 LUFS.

## Draft 3 (2026-12-28, after the owner's notes on the draft 2 render)
- Draft 2 measured: 60 % of the time with fast movement, 10 % near-static, no frozen stretch, motion_check passes.
- **Floating green leaves:** the ivy had the tree wind (`sway`), which grows with the square of the height, so it flew off the 9 m wall. It has its own still material now.
- **Trees, grass, hill:** our greens were about 1.5 times as bright as the owner's examples and yellow. Now: no edge light on leaves, less and greener light through them, crowns of many small lumps with small dense leaves (light on top, dark below), denser and darker woods with more firs that turn blue with distance, tree and cloud shade on the meadow, and a clearer evening (blue sky, less orange sun).
- Softer, smaller footprints; no bush in front of the lens on the way home.
- Measured without a render (`penguins_light.mjs`, "greens"): village view, dark / middle / light = #142409 / #49582e / #828b51 (before: #253608 / #6d7b33 / #a6ac46).
- Checked: `tsc`, every frame builds (1.91 M triangles), 0 shader errors, `framing_check` 0 FAIL. Sound unchanged.

## Draft 4 (2026-12-28; the owner on draft 3: "looks good", one wish)
- Draft 3 measured: 59 % of the time with fast movement, 10 % near-static, no frozen stretch, motion_check and look_check gates pass, the greens are in the range of the examples.
- **Three camera jerks** when the warden opens the floor (21.7, 22.2 and 22.6 s, each stronger). The five boards now come up in three heaves (two, two, one) with a thud each.
- From the self review: last faint hairlines beside people, blue sky through the corner of the cell, rings round the footprints, far trees that looked brown (evening haze is neutral now).
- Checked: `tsc`, every frame builds, 0 shader errors, `edge_check`, `framing_check` 0 FAIL, mix -14.2 LUFS, -1.3 dBTP.

## Draft 5 (2026-12-28; the owner on draft 4: "looks fine", one thing to try)
- Self review of draft 4: the three jerks sit exactly on the three heaves; hairlines, blue strip, footprint rings and brown trees are gone; motion_check passes (9 % near-static).
- **Opening:** the first picture is unchanged, then the lens goes straight up (0.4-1.9 s) to a drone shot of the whole jail, drifts forward (1.9-2.8 s) and dives to the laughing guards (3.7 s). It replaces the low wide shot and the low run along the line.
- For it the jail got a cell block with roof and chimneys, closed walls, forest and fields to the west, a ring of men who waddle in a circle, a washing line, benches, and a big chalk penguin on the ground that is seen only from the air. All of this is visible in line 1 only (`aerial`, `country` in `place.ts`).
- Footprints a little darker (they were paler than the ground in the shade).
- Checked: `tsc`, every frame builds (2.21 M triangles in the opening), 0 shader errors, `framing_check` 0 FAIL, `check_transitions` ok, mix -14.2 LUFS, -1.3 dBTP.

## Draft 6 (2026-12-28; the owner on draft 5: "everything looks good", the cave should be darker and candle-lit)
- **Cave:** the background light is nearly off; the candle on his cap is the only lamp: golden, falling off quickly, with a soft glow round the flame and a weak warm bounce. About a third darker on average (60 instead of 90 of 255), bright near the candle, dark at the ends. Dimmer near the end wall so that the spoon does not burn out.
- Self review of draft 5: the caption covered the chalk penguin (moved up the yard); a black gap in the corner beside the spoon (closed).
- Checked: `tsc`, the changed frames build, 0 shader errors, `framing_check` 0 FAIL. look_check will call 24-28 s dark: planned. Sound unchanged.

## Approved (2026-12-28)
- The owner approved draft 6. Next: final render on his Mac, final QA (SKILL.md step 10), then upload.
- First final render checked (1748 frames, no black, white or frozen frames, -14.2 LUFS, -1.1 dBTP, motion_check passes). Three flaws fixed before the upload: the lone shadow of a window
  shutter in the drone shot (2.0-3.0 s), the candle glow drawn over his cap (now behind him), and a beam burnt out by the candle at 26.9 s. Sound unchanged. Second final render needed.
- Second final checked: the stray shadow, the cap colours and the beam are fine, but the glow cut through his drawing (a hard edge down the cap, 26-28 s). The glow now lies parallel to
  the drawing, 8 cm behind it (measured on all 110 frames). Only frames 737-846 are rendered again and swapped in without re-encoding the rest.
