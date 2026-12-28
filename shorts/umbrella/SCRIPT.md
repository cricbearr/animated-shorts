# "Why He Cut a Hole in His Umbrella" (Roshan Tales, short 2): script v2 approved (he sent the take, 2026-12-28), draft 1 ready to render

- **Channel:** Roshan Tales. Its Project instructions win over the story channel's rules (no KC, no target length).
- **Scorecard (RETENTION.md §1d):** 4.5/5 (the owner's idea brief, 2026-12-28).
- **Title:** Why He Cut a Hole in His Umbrella
- **Description:** It's pouring, five umbrellas are already in the bin, and now he's cutting up number six. The man who sold him all of them can't stop laughing. #shorts #story #animation
- **Cover:** shows the hole, never the reason. `thumbnail/cover.png`, waiting for the owner.
- **Opening:** the odd act (option A, picked by the owner 2026-12-28; v1 opened on the fourth umbrella snapping, see git history).
- **Frame 1:** close on him, big in the frame, soaked and grinning, scissors ripping through the umbrella while the wind yanks at it. Rain, leaves and his hair are flying: never calm.
- **Loop:** the last picture is him grinning with the scissors going through the next umbrella, the same framing as frame 1.
- **Lead:** Roshan (`skill/ROSHAN.md`), never named. The seller is never named either.

## Facts and sources
- FICTION: the man, the seller, the bus stop, all the umbrellas, the seller being lifted off the ground.
- REAL: wind caught under an umbrella pushes it inside out; a hole in the top with a loose flap over it lets that wind out,
  so it resists flipping, and the flap keeps the rain off. Sources checked 2026-12-28 (search extracts, not the full texts):
  US patent 5,368,055 https://patentimages.storage.googleapis.com/57/7e/e9/8ab3936921db59/US5368055.pdf ;
  US patent 6,571,814 https://patents.justia.com/patent/6571814 ;
  https://gulfnews.com/amp/story/best-buys%2Fwhy-a-vented-umbrella-survives-wind-that-flips-others-1.500616383
- Limit: a vent lowers the push, it does not remove all of it. "Nothing to push" in line 16 is the owner's wording.

## Rules for the picture
- One street corner from the first second, no backstory. The broken umbrellas in the bin show what happened before.
- Before line 16 nothing explains the hole or the flap: no air arrows, no wind drawn going through it. In the two small gusts (line 9) his flap is not in the picture.
- Lively, never deadpan: panic, rage, the sly grin, pure joy. The seller goes from smug to terrified.
- Stormy but bright: bright umbrellas against blue-grey rain, his mustard shirt stands out. Rain, leaves, coats and hats always blow.
- From the toast short (57.1 % stayed, target 74 %+): he is big and moving in frame 1, the problem is in line 2 (about 3 s), the rival is laughing by about 6 s.

## Safety (RETENTION.md §7)
- [x] Invented people, nobody is hurt, family-safe. The scissors are used on the umbrella only.

## Lines (v2)
1. It's pouring, and he's cutting a hole in his brand-new umbrella.
2. The wind has already wrecked five this week.
3. The umbrella seller laughs so hard he has to hold on to his stall. "You broke it before the wind did!"
4. He sold him every single one, and he's already holding out number seven, for double the price.
5. "Buy a better one!"
6. But the man with the scissors just grins.
7. He ties a little flap of cloth over the hole, like a silly hat.
8. Now the whole bus stop is giggling.
9. The first gust steals a hat. The second one tips over the bin, and five dead umbrellas go rolling down the street.
10. The seller rubs his hands.
11. Then the biggest gust of the day comes howling around the corner.
12. Snap, snap, snap! Every umbrella at the bus stop flips inside out.
13. He squeezes his eyes shut and holds on tight.
14. The little flap pops up, and his umbrella doesn't even move.
15. He opens one eye.
16. The wind goes out through the hole, so it has nothing to push.
17. But that same gust gets under the seller's giant umbrella, and up he goes, screaming.
18. The man with a hole in his umbrella waves from below. "Buy a better one!"
19. And now the whole bus stop is lining up for his scissors.

## ElevenLabs paste (voice Alex; the owner made the take with Eleven v4, stability 45 / similarity 75; one block)
```
[excited] It's POURING, and he's cutting a hole in his brand-new umbrella! The wind has already wrecked FIVE this week. The umbrella seller laughs so hard he has to hold on to his stall. [laughs] "You broke it before the wind did!" He sold him every single one, and he's already holding out number seven, for DOUBLE the price. "Buy a better one!" [mischievously] But the man with the scissors just grins. He ties a little flap of cloth over the hole, like a silly hat. Now the whole bus stop is giggling. [excited] The first gust steals a hat. The second one tips over the bin, and five dead umbrellas go rolling down the street. The seller rubs his hands. Then the biggest gust of the day comes howling around the corner. Snap, snap, SNAP! Every umbrella at the bus stop flips inside out. He squeezes his eyes shut and holds on tight. The little flap pops up, and his umbrella doesn't even MOVE. He opens one eye. The wind goes out through the hole, so it has nothing to push. But that same gust gets under the seller's GIANT umbrella, and up he goes, screaming. The man with a hole in his umbrella waves from below. "Buy a better one!" And now the whole bus stop is lining up for his scissors.
```

## Voice (the owner's take of 2026-12-28, already sped up to 1.15x by him)
- `voice/take.mp3` -> `voice/voice.wav`: the speed is untouched, only pauses were shortened (`tighten_gaps.py umbrella --max 0.2 --keep "eye"`). `fix_words.py` joins "brand-new" and splits "on to".
- 58.0 s of speech, 3.79 words/s, `pace_check.py umbrella --story` passes. One pause is kept on purpose: after "He opens one eye."

## Picture
- `video/src/videos/umbrella/`: `story.ts` (42 camera setups, 12 cuts, no transition moves), `brolly.ts` (the umbrella, the cut piece, the little hat), `place.ts` (the corner), `people.ts`, `fx.ts` (rain, leaves, gusts, spray), `world.ts`. `UmbrellaShort`, 1755 frames, 58.5 s.
- One street corner. The wind always blows from the corner on the left to the right: bus stop first, then him, then the seller. Rain, leaves, scarves, shop signs and trees follow one wind curve (`windAt`).
- Hero props: the umbrella (eight bending ribs, stretched cloth; one build for open, inside out, wrecked, with a hole, and the seller's giant one), the scissors (`shared/props/scissors.ts`), the little dotted hat with bows.
- The cut runs on through the loop: at 58.5 s it is exactly as far as in frame 1.
- Air is drawn at his umbrella only in line 16: in under the cloth, up through the hole and out under the little hat. In line 17 the same strokes go in under the giant umbrella and find no way out.
- In-world text: BUS, CAKES, BOOKS, TEA, and the price sign that turns from 10 to 20 on "double". No KC.

## Sound
- `audio/make_audio.py`: a rainy-day tango in D minor on plucked strings; the seller has it on a tuba; one chord for every snap; only a drum roll when the wind hits him, one small bell for the hat; D major through the hole; a trombone slide for the scream; the whole band into frame 1. No synthesized voices.

## Draft 1 checks (2026-12-28, no rendering)
- `tsc` clean; `framing_check` 0 FAIL, 14 WARN; `check_transitions` ok; all 1755 frames build (at most 139 draw calls, 0.45 M triangles); 0 shader errors.
- Movement estimated from flat sketches: 6 % near-static, median change 24, no still stretch. Light in numbers before the post chain: 107-145, darkest while the big gust comes and on the close shot of his grin.
- Mix -14.0 LUFS, -1.3 dBTP. Whisper on the finished mix hears every line (three small connecting words differ).
- Needs the owner's render: rain and gust strokes in motion, wet surfaces, brightness (`look_check.py`), the inside of the umbrellas, his shirt colour, `motion_check.py`.
- Tools: `scripts/umbrella_board.ts` (flat sketches), `scripts/umbrella_compile.mjs` (shaders), `scripts/umbrella_light.mjs` (light in numbers). `scripts/storyboard.ts` now shows the right average colour for cloth with a drawn texture.

## Draft 1 review (his render, 2026-12-28) and draft 2
His note: "I think we have a little bit more wide angle shots" (read as: too many). Measured on draft 1: 39 % of the time framed wider than 2.8 m, 19 % wider than 3.8 m. Draft 2: 18 % and 1 %.
- Gates on draft 1: near-static 2 %, median change 27, no frozen run, brightness 151; **hard cuts failed, 27 in 58 s** (12 real cuts, the rest fast lens moves). Draft 2: the fast moves are longer; the flat sketches count 17 (gate 19).
- Fixed: he blinked in the first 0.3 s; the price sign's post stood in front of the coin tin; captions over his face at 46-47 s; the CAKES and BUS signs overlapped; dark worn patches on the painted shopfronts; pinkish umbrella red and haze; rain and one leaf too close to the lens; gust strokes too thick; the seller's scream hidden by his moustache, his floor shadow in the air, the pole through the tin.
- Shots `corner` and `corner~run` are now `listen`, `listen~corner`, `listen~run`: the granny and the girl hear the gust first, so that stretch no longer has two seconds without a character.
- The big gust now darkens the street a little. The sound was rebuilt for the new cut times (-14.0 LUFS, -1.3 dBTP).
- Checks without a render: `tsc` clean, `framing_check` 0 FAIL, 25 WARN, `check_transitions` ok, 0 shader errors, 8 % near-static.

## Draft 2 review (his render, 2026-12-28; he attached it without notes) and draft 3
- Gates on draft 2: near-static 4 %, median change 29, no frozen run, brightness 140, sound -14.1 LUFS. **Hard cuts failed: 25 in 58 s** (13 real cuts, 12 fast lens moves). The sketches had predicted 17, so they undercount by about 8.
- Fixed in draft 3: the seller's arm ran across his face while he screams (now one hand high beside his head, one low); the old man's arm across his mouth when his umbrella snaps; captions over his mouth on "a silly hat", "grins" and "is giggling"; tiny drops that read as black dots; he was small on "with a hole in his umbrella"; nine fast camera moves are longer.
- Checks without a render: `tsc` clean, `framing_check` 0 FAIL, 22 WARN, `check_transitions` ok, 0 shader errors, sketches count 18 cuts and 7 % near-static, mix -14.0 LUFS, -1.3 dBTP.

## Draft 4 (2026-12-28): wider, not closer
The owner corrected his draft 1 note: he meant the short **can have a little more** wide shots. Drafts 2 and 3 went the wrong way. Draft 3 was never rendered.
- Time framed wider than 2.8 m / 3.8 m: draft 1 39 % / 19 %, draft 2 18 % / 1 %, draft 4 49 % / 26 %.
- Widest: the two of them, the bus stop (giggling, snapping, queueing), the bin rolling, the gust round the corner, him standing still, the seller going up, the view from above. Kept close: frame 1, the grin, the one open eye, the seller's lines, tying the cloth.
- All fixes from drafts 2 and 3 stay. Checks without a render: `tsc` clean, `framing_check` 0 FAIL, 5 WARN, `check_transitions` ok, 0 shader errors, sketches count 18 cuts and 7 % near-static, mix -14.0 LUFS, -1.3 dBTP.

## Draft 4 review (his render, 2026-12-28)
All gates pass: near-static 4 %, median change 26, hard cuts 18 in 58 s, no frozen run, brightness 144, sound -14.1 LUFS, -1.1 dBTP. Looked at four frames a second: no fault that needs another draft. Left as is: one caption ("on tight", 40.5 s) crosses his mouth for a moment while the camera moves. Approved by the owner 2026-12-28; the final render command is with him.

## Final QA (his final render, 2026-12-28): ready to upload
`short_qa.py`: 1080x1920, 30 fps, 1755 frames, 58.5 s; no black, white or frozen frames; the 12 frame jumps it lists are all planned cuts; -14.1 LUFS, -1.1 dBTP. Every frame matches the approved draft 4 (PSNR at least 32 dB). `motion_check` and brightness pass.
