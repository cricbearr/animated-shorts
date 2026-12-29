# "Why He Let Sheep Ruin His Dam": script v1, approved by the owner (2026-12-29), draft 1 waiting for his render

- **Type:** story lane (§1c), FICTION around a real mechanism. First of the "two ways tested in front of you" shorts (ANALYTICS.md, 2026-12-29). Scorecard 4.5/5 (scored with the owner's pitch).
- **Title:** Why He Let Sheep Ruin His Dam
- **Description:** Two dams, one flood, and five hundred sheep. #shorts #story #animation
- **Frame 1:** the farmer's calm face in front, whistling, while a river of sheep pours over the fresh mud dam behind him; black clouds over the hills. Already moving.
- **KC cameo:** with his chai in front of the blackboard in the school of line 6 (about 20.8-21.5 s).
- **Length:** 185 words, 55.33 s (1660 frames). Composition `SheepdamShort`.
- **Loop:** line 16 is left open and line 1 finishes it. The last picture is the engineer's new dam with sheep pouring over it, framed like frame 1.

## Facts and sources (read 2026-12-29)
- FICTION: the town, the farmer, the engineer, the mayor, the two dams, the flood. "Not one drop" is a cartoon exaggeration.
- REAL (line 14): sheep and other stock were driven along earth fill; their hooves sank in and packed it, and the sheepsfoot roller is named after that.
  (constructionequipment.com/historical-equipment/media-gallery/55138741/what-is-a-sheepsfoot-roller)
- REAL (line 13): smooth drums don't get below the surface, so they pack fill only to a limited depth; hooves put the weight on a small point and go deeper.
  (oemoffhighway.com/trends/article/20997698)
- REAL (line 15): the first sheepsfoot roller, Los Angeles 1902, was a log about 3 ft thick with railroad spikes sticking out 7 inches.
  (web.mst.edu/rogersda/umrcourses/ge441/online_lectures/compaction/GE441-Lecture2-1.pdf)
- The engineer piles his dam up in one go and rolls only the top. That matters: a smooth roller on thin layers would do much better.
- Freshness: "Why He Marched Sheep Across His Dam" exists (2.4K views, from the owner). Keep title and story different. One web search found nothing else; YouTube itself is not checked.

## Safety (RETENTION.md §7)
- [x] Invented people and place.
- [x] Nobody is hurt: at the flood all people and sheep are up in the town or on the hill, nobody is on or below a dam.
- [x] The town stays dry: the shiny dam stands a little higher, and its water runs over the low ridge into the farmer's lake.

## Rules for this short
- Nobody says or shows why he uses sheep before line 13. The title, line 1 and the cover don't either.
- Both dams side by side in one frame at least twice: before the flood (line 4) and during it (lines 9-10).
- Hidden clue: the engineer builds in one heap, the farmer in thin layers.
- Reuse the crowd system, faster camera and leafy surroundings from `penguins`, but the place looks different: two green valleys with a ridge between them and a town below.

## Lines
1. Five hundred sheep are trampling his brand new dam, and he invited them.
2. The town has two streams, two builders, and one big flood on the way.
3. The famous engineer piles his dam up in a day, then rolls the top until it shines.
4. [laughs] "I built a dam," he says. "You built a sheep toilet!"
5. The farmer adds another layer of mud, and whistles for the sheep.
6. Soon there are sheep in the bakery, in the school, and in the mayor's bath.
7. [shouting] "Stop!" yells the mayor. "It's full of holes!"
8. "One more layer," says the farmer, and whistles.
9. That night, the flood hits both dams.
10. The shiny one drips. Then it sprays. Then it slides away like wet cake.
11. All that water crashes into the ugly one.
12. The whole town holds its breath. Not one drop gets through.
13. You see, the roller only pressed the top. Inside, the mud was still loose.
14. But little hooves push deep, and they packed every single layer.
15. Next spring, the engineer is back, with a roller covered in little wooden feet.
16. And right behind it, just to be safe,

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.15; one block)
```
Five hundred sheep are trampling his brand new dam, and he invited them. The town has two streams, two builders, and one big flood on the way. The famous engineer piles his dam up in a day, then rolls the top until it shines. [laughs] "I built a dam," he says. "You built a sheep toilet!" The farmer adds another layer of mud, and whistles for the sheep. Soon there are sheep in the bakery, in the school, and in the mayor's bath. [shouting] "Stop!" yells the mayor. "It's full of holes!" "One more layer," says the farmer, and whistles. That night, the flood hits both dams. The shiny one drips. Then it sprays. Then it slides away like wet cake. All that water crashes into the ugly one. The whole town holds its breath. Not one drop gets through. You see, the roller only pressed the top. Inside, the mud was still loose. But little hooves push deep, and they packed every single layer. Next spring, the engineer is back, with a roller covered in little wooden feet. And right behind it, just to be safe,
```

## Voice (the owner's take of 2026-12-29)
- `voice/take.mp3` untouched in speed; only its pauses are shortened (`tighten_gaps.py sheepdam --max 0.18`). 55.0 s of speech, no pause over 0.18 s, 3.36 words/s (the gate says 3.4; penguins was approved at 3.35).
- Whisper skipped 28-41 s: that stretch is in `voice/words_mid.json`, `voice/fix_words.py` puts it all together. It heard "pushed deep"; the caption says "push".

## Build
- `video/src/videos/sheepdam/`: `land.ts` (the two valleys as plain functions), `story.ts` (43 camera setups, 16 cuts), `sheep.ts` (one drawing function for every angle), `people.ts`, `place.ts`, `water.ts` (lakes, flood wave, torrent, jets), `props.ts` (both rollers, the dam that slides), `world.ts`.
- The rival's dam stands higher up in its own valley; its water jumps the low place in the ridge into the farmer's lake. The town and all sheep are on the west bank, the engineer on the east bank: nobody is on or below a dam.
- The farmer's dam grows layer by layer (4, 5, 6, 7, 8 layers), every layer keeps its colour. The engineer's is one heap in one day.
- Sound: the herd's jig, called up by every whistle, against the engineer's march; the march falls down the stairs with his dam, and in spring his brass plays the jig. Hooves and bells, no made voices or bleats. `audio/make_audio.py`, `audio/cues.md`.

## Draft 1 checks (2026-12-29, no rendering)
- `tsc` clean; every frame builds (at most 161 draw calls, 2.07 M triangles); 0 shader errors; `framing_check.mjs` 0 FAIL, 20 WARN; `check_transitions.mjs` ok; mix -14.1 LUFS, -1.3 dBTP.
- Movement, estimated from flat sketches before the last camera changes: 22 % near-static, median change 17.
- Night on purpose: 28.4-42.0 s (`look_check.py --night 28.4-42.0`). The light in numbers: `scripts/sheepdam_light.mjs`.
- Needs the owner's render: the water, spray and foam (sketches don't show them), the storm clouds, how dark the night is, the gloss on the engineer's dam, render time.

## Draft 1 review (2026-12-29) and draft 2
Owner: boulders more textured; open on the sheep trampling, with the camera shaking; roller and dam more realistic; water like real water.
- **Opening:** frame 0 is the stampede at the lens (bell-wether, seven more on cards, mud, dust), `rumble()` in story.ts shakes the lens on every hoofbeat; then up over the herd, then down to the farmer, who whistles beside his sign. The last shot runs into the same frame on the engineer's new dam, so the loop still closes. Sound: a ground tremble and thumps on the same beat; his whistle moved to "he invited".
- **Boulders:** cut stones with a painted field-stone surface (faces, cracks, lichen); the lumps in the cut ground carry real soil.
- **Dams:** `paint.ts` soil and hoof-trodden ground; the farmer's layers bulge, crumble, have damp seams, stones and rubble at the foot; the engineer's is raw soil, polished only where he rolled it, with a real crack and a wet patch that spreads.
- **Rollers:** riveted steel drum, cast wheels, bearing blocks, timber frame with straps, scraper; the second one has staves, nailed hoops and cloven iron shoes.
- **Water:** `waves.ts` (moving ripples, clear when shallow, dark when deep, drifting foam), jets as bent tubes instead of beads, spray with droplets instead of smoke.
- **Own findings, fixed:** storm clouds looked like boulders; stretched texture on steep hills; engineer gone for 6 frames at 10.5 s; thick rain bars at the lens; rolled skin in the cut looked like bricks and the packed layers like wicker; hooves stood in front of the soil, not in it; too dark (mean 123, gate 130); 21 hard cuts counted, 18 planned now, fast travels slowed or made cuts.
- **Checked without a render:** 0 type errors, 0 shader errors, every frame builds (before the last small fixes), framing 0 FAIL, mix -14.1 LUFS / -1.3 dBTP. **To check on the render:** movement and hard-cut gates, brightness, how the water, spray and clouds look.

**Draft 2 approved by the owner (2026-12-29).** On his render: near-static 3 %, median change 28, 18 hard cuts (0.33/s), no frozen run, brightness 131, dark samples 10 %: all PASS. Seen and left as approved: the drops at 32-33 s are large and white. Next: final render.
