# "He Eats Breakfast on a 10-Foot Table" (Roshan Tales, pilot 1): script v1 approved, draft 3 approved by the owner (2026-12-27), final render next

- **Channel:** Roshan Tales. Its Project instructions win over the story channel's rules (no KC, no target length).
- **Scorecard (RETENTION.md §1d):** 4.5/5.
- **Title:** He Eats Breakfast on a 10-Foot Table
- **Description:** She opens her upstairs window and finds the man next door at eye level, having breakfast. She has questions. #shorts #story #animation
- **Cover:** shows only the tall table. No falling toast, nothing about the reason.
- **Frame 1:** he is at the top of a wobbling ladder in his garden, calmly eating at a table on ten-foot legs.
- **Loop:** the last picture is both of them with the butter; frame 1 is him buttering his toast. The tune starts again there.
- **Composition:** `ToastShort` (`video/src/videos/toast/`), 1671 frames, 55.7 s.
- **Lead:** Roshan (`skill/ROSHAN.md`), never named.

## Facts and sources
- FICTION: the man, the neighbour, the garden, both tall tables, the nine slices.
- REAL: toast that slides off a normal table starts butter up and has time for only about half a turn, so it lands butter
  down; from about 10 ft (3 m) it has time for a full turn. The butter's weight is not the cause.
  Matthews, R. A. J. (1995), "Tumbling toast, Murphy's Law and the fundamental constants", European Journal of Physics 16,
  172-176 (only summaries read, not the paper); https://en.wikipedia.org/wiki/Buttered_toast_phenomenon ;
  https://www.ipm.org/show/amomentofscience/2019-09-18/murphys-toast

## Rules for the picture
- Toast always slides off an edge, butter (or face) up. It is never thrown, flipped or dropped from a hand.
- No drops from in-between heights: nothing falls from her upstairs window or its sill.
- Stay in the garden from frame 1, no flashback. Her kitchen is seen from the garden through her ground-floor window.
- Before line 14, nothing shows the turn: her two slices leave the table and the next picture is the landing.
- He is deadpan throughout: this is a normal breakfast.

## Safety (RETENTION.md §7)
- [x] Invented people, nobody falls or is hurt, family-safe. The ladder is there for the joke; the owner allows dangerous situations.

## Lines (v1)
1. He is having breakfast ten feet off the ground.
2. The ladder wobbles. He carries on buttering his toast.
3. His neighbour opens her window and looks him straight in the eye.
4. "Do I want to know?" "Probably not."
5. So she looks down instead.
6. There's a perfectly good table on the lawn, and nine slices of toast around it, every single one butter-side down.
7. "It's the butter," she says. "It's heavier."
8. She goes in to her own breakfast, very pleased with that, and her toast slides right off the kitchen table.
9. Splat. Butter-side down.
10. So she tries a dry slice, with a little face drawn on top.
11. It lands flat on its face.
12. She comes back to the window. "It isn't the butter." "No," he says.
13. He has one slice left. He sets it on the edge, butter up, and gives it a tiny nudge.
14. It slides, it tips, and they both watch it go.
15. From a normal table, toast only has time for half a turn. From ten feet, it finishes the whole one.
16. Butter-side up.
17. Next morning, there are two tables up there.
18. "Pass the butter," she says.

## ElevenLabs paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.1; one block)
```
He is having breakfast ten feet off the ground. The ladder wobbles. He carries on buttering his toast. His neighbour opens her window and looks him straight in the eye. [curious] "Do I want to know?" [serious] "Probably not." So she looks down instead. There's a perfectly good table on the lawn, and nine slices of toast around it, every single one butter-side DOWN. [smug] "It's the butter," she says. "It's heavier." She goes in to her own breakfast, very pleased with that, and her toast slides right off the kitchen table. Splat. Butter-side down. So she tries a dry slice, with a little face drawn on top. It lands flat on its face. She comes back to the window. "It isn't the butter." [serious] "No," he says. He has one slice left. He sets it on the edge, butter up, and gives it a tiny nudge. It slides, it tips, and they both watch it go. From a normal table, toast only has time for HALF a turn. From ten feet, it finishes the whole one. [excited] Butter-side UP. Next morning, there are two tables up there. "Pass the butter," she says.
```

## Voice (the owner's take of 2026-12-27, already sped up to 1.12x by him)
- `voice/take.mp3` -> `voice/voice.wav`: the speed is untouched, only pauses were shortened (0.22 s at most; at the usual 0.28 s it ran 56.7 s and 3.32 words/s, just outside the gate).
- 55.0 s of speech, 3.42 words/s, `pace_check.py toast` passes. Whisper missed "gives" and "own breakfast" and heard "latter" for "ladder"; the words were put back by hand and are in the take.

## Picture
- One place, his garden, seen from inside it all the time: his ten-foot table, his old table on the lawn, the neighbour's window level with his face, her kitchen through open glass doors. Day, then an early golden morning for lines 17-18.
- 37 camera setups in `story.ts`, each with its reason, joined into 14 unbroken stretches (13 cuts). No transition moves.
- Hero props: the slice (`Slice`: crust, crumb, grill marks underneath, melted butter or a jam face), the tall table (a normal table strapped to four posts), the ladder.
- **The fall** (`slide()` in `story.ts`): the slice always slides off the right edge and turns at one steady speed. From 0.75 m that gives half a turn, from 3.05 m it falls twice as long and gives the whole one. The film slows it down.
- Line 15 leaves see-through copies of the slice in the air at every eighth of a turn. Before line 14 the two slices in the kitchen are cut away as they leave the table.
- Her pictures of the kitchen and the slices on the lawn are the same objects in every shot; three front slices are taken away only in the line 15 picture, to keep its foreground free.
- A robin has breakfast with him, leaves when the ladder shakes and comes back for the toast. No KC.

## Sound
- `audio/make_audio.py`: his breakfast tune (F major, plucked strings, vibes, small tuba); her version is faster; the band stops dead at each splat; a held chord and a slow scale for the fall; the first full chord on the landing. No synthesized voices.

## Checks before draft 1
- `tsc` clean; `framing_check` 0 FAIL, 13 WARN (two people or a moving hand near the edge); transitions 0 of 3; all 1671 frames build headless; 0 shader errors; mix -14.1 LUFS, -1.3 dBTP.
- Flat storyboard: `scripts/toast_board.ts`. Shaders: `scripts/toast_compile.mjs`. Not rendered: light, blur and the see-through copies have only been checked by numbers and in the flat storyboard.

## Draft 2 (2026-12-27): what Claude's review of draft 1 found, and what changed
- Draft 1 measured: brightness 162, 20 % near-static, median change 16, -14.1 LUFS; FAIL on one still stretch (12.5-13.75 s) and on 21 counted hard cuts (13 are real, the rest were fast lens moves).
- His arms were drawn as long yellow sleeves: now a T-shirt sleeve and a bare forearm (`teeArm` in `people.ts`; the shared `drawArm` has no short sleeve). The light on the people is lower, because it clipped the shirt from mustard to lemon.
- The house and kitchen walls had big cracks, the painted wood had nail dots and worn spots, the lawn had dark specks and grey patches: clean paint and a clean lawn (opt-in `cracks = 0` and `wet = 0` in `shared/render/material.ts`; defaults are byte-identical).
- The blank side wall has a window with shutters, a downpipe and a climbing rose, and a deeper colour.
- The falling slice was hidden behind the table's edge while both watch: it falls further there, and the lens stands lower. In the full-height picture the lens stands on the other side of the post.
- The mug jumped from his hand to the table in one frame: he puts it down. The steam puffs looked like loose white balls: gone.
- Her hand no longer crosses her body at the table; the pen is held in front. Her slice shows less of its fall before the cut.
- The lens keeps moving over the lawn, and the fastest lens moves take longer.

## Draft 3 (2026-12-27): after Claude's review of draft 2
- Draft 2 measured: brightness 154, 17 % near-static, median change 17, 14 cuts counted (0.25 /s), -14.1 LUFS, all PASS; one FAIL: a still stretch at 41.25-42.5 s.
- That stretch (the hand and the last slice) now turns slowly all the way to the fall.
- His shirt measured (220, 181, 12), lemon, against the approved mustard (242, 182, 50), and his skin was paler. `ROSHAN_LIT` in `shared/roshan.ts` corrects for the renderer's light and tone map; the inputs come from a model of the tone map and still have to be seen in a render.
- The lens reaches the lawn table a little sooner.
