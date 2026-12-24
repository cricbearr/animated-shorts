# "Why Nobody Entered This House": script v1 approved 2026-12-23, voice in, revised shot plan approved 2026-12-23, draft of the whole short ready for the owner's Mac

- **Type:** story lane test: horror start, silly ending. Pure FICTION and comedy, no explaining scene.
- **Scorecard (§1d):** about 3.5/5 (Claude's score): no physical trick behind it. Made as a test at the owner's request.
- **Twist:** the haunted house is the old barbershop, and the voice is the barber's parrot. Everyone in town has knee-length hair from the first shot; nobody mentions it until line 18.
- **Loop:** the last "You're next." runs into line 1.

## Safety (RETENTION.md §7)
- [x] Invented people and town. Spooky, never gory: no blood, no injury, the only victim is half a beard. Family-safe.

## Lines (v1)
1. Every night, the empty house on the hill whispers the same two words.
2. "You're next."
3. Nobody has stepped inside for twenty years.
4. The last one who tried was the mayor. He ran out screaming, and half his beard was gone.
5. So the town nailed the door shut, and nobody goes near it after dark.
6. Then one night, a little girl's dog squeezes in through a broken board, and doesn't come back.
7. She takes a candle and climbs in after him.
8. Somewhere in the dark, something goes snip. Snip. Snip.
9. In the middle of the room, an empty chair slowly turns around.
10. "Sit down," says a voice.
11. Her candle goes out.
12. "Hold still. This won't hurt a bit."
13. Something brushes the back of her neck. She screams, grabs the curtain, and rips it down.
14. Moonlight fills the room. And there's her dog, with a terrible haircut.
15. Next to him sits a fat green parrot. "Just a little off the top?"
16. The chair. The mirrors. The scissors.
17. The haunted house is the old barbershop, and nobody told the parrot it closed.
18. And that's why everyone in this town has hair down to their knees.
19. By morning, the whole town is lined up on the hill.
20. The mayor goes first, with his half a beard.
21. And everyone behind him hears it. "You're next."

## Voice (owner's two takes, both sped up 1.15x by him)
- `voice/open.mp3` (lines 1-5, the louder opening below) + `voice/body.mp3` (lines 6-21), joined into `voice/voice.wav`. The first take's opening was too quiet: never open a short on a hushed or whispering tag.
- 63.9 s of speech, 3.44 words/s, first word at 0.10 s, `pace_check.py whisper --story` passes. Short length 65.0 s (1949 frames; 64.4 s until milestone 5).

## Shot plan (31 shots, revision 2, owner's six notes of 2026-12-23)
- Approved: concept, structure, timing, the three transition moves. Voice unchanged. The full shot list, assets, build steps and risks are in the plan document.
- 4: one locked frame; he poses, goes in, door shuts, bursts out, runs up to the lens without his hat; half-beard reaction 11.2-12.5 s.
- 18: no dog, only cut fur leading behind the chair and a hunched black shape on it. 19: the lens looks round the chair, first sight of the dog (same red collar). 20: his back to us, only the head turns.
- 21-23, one new fact each: the pedal turned the chair; the blade shadow was his beak; the mayor's hat and half beard hang on the hook (hidden until then behind the last curtain strip).
- 24: the girl shoves the nailed door, the vine across it drags off the sign, then unwinds from the pole, which spins. BARBER clean and still 50.8-51.9 s.
- **24, the physical chain (settle it this way in the build):** the door opens outwards, hinges on the right. The three boards are nailed across it into the frame on the left. She shoves from inside with her shoulder: the old nails pull out of the left frame, the boards stay on the door leaf and swing out with it. The vine's thick stem grew across the boards, up over the sign and down round the pole. As the leaf swings, the stem goes tight, peels off the sign from the door side to the far end, then unwinds from the pole, and that is what spins the pole. It drops in one heap beside the door. Girl and dog stand in the open doorway.
- **31, the loop:** same `on/size/az/el` as shot 1 and the same drawings, seeds and idle phase as frame 0. The morning light holds for about 9 frames and then falls to night over the last 10, so the last frame meets frame 0 in place and in light.
- 23: hat and half beard are cut out of the mayor's own drawing (`people.ts` `drawTrophy`), not a second design.
- 18: the shape keeps the parrot's own body, head and beak, veiled almost black, hunched, crest down, only the eyes lit.
- 31: plain cut on the last "next" to the exact frame of shot 1 in morning light. No extra transition move.
- Code: `video/src/videos/whisper/story.ts` (cameras, timing), `block.ts` (blocked-out set for the storyboard only). `video/scripts/whisper_plan.ts` prints the plan, `whisper_board.ts` draws the storyboard.
- Transition moves in the first plan, 3 of 3 (now 8, see milestone 3): through the candle flame (22.6 s), whip to the curtain (38.4 s), reveal by the walking man (57.0 s). `scripts/check_transitions.mjs whisper` passes.
- Plan document for the owner: https://claude.ai/artifact/2bccGtFtEgoKBwnzv98f1n
- Hero props: barber chair, scissors, candle, barber pole and sign. KC cameo in shot 6 (under 1.5 s).
- Freshness: a web search (2026-12-23) found no story like this one; it does not cover most Shorts, so the owner was asked to check on YouTube.

## Production log
- **Milestone 1 (2026-12-23), shots 10-20 for the owner's render:** `animals.ts` (parrot, dog), `people.ts` (hair, beards), `room.ts` (room, chair, candle, curtain physics, hair on the floor), `world.ts` (acting, light). Checked before the render: every frame 678-1493 builds, the lens never enters the chair or a wall, the cloth never goes through floor or wall, limits pass, both animals read as black shapes at phone size (`scripts/whisper_cast.ts`). Shots 21-23 are drafted in the same room. Outside shots are not built yet: frames before 678 and after 1493 are empty.
- Differences from the plan: the parrot keeps his back to us through the whole of shot 20 (head and one wing move); the pedal dips visibly before the chair turns in shot 12.
- **Milestone 1b (2026-12-23), treatment C on shots 10-20** (owner approved C and the shared shadow fix): `look.ts` (surfaces, light terms, soft moonlight), `figure.ts` (light on the cast), `flame.ts`, `view.ts` (window), `world.ts` (light only: story, timing, acting, cameras and transitions unchanged; background blur +0.6). The candle is the only shadowed light of its scenes, 30 % weaker, 18 % shorter reach; the off-screen candles of shots 11-12 were raised to light the wall we look at, since the old stand-in light is gone. When the flame dies the room is black for a moment and comes back over 12 frames. Small fixes: armrest caps are cast metal, ceiling beams have their grain along the beam, the window shows a painted night, moonlight falls in soft patches. Owner's render: `node scripts/whisper_mac.mjs`. C goes on the rest of the short only after his review.
- **The vertical edge on wall and mirror:** the rectangular card of an invisible or off-screen character throwing its whole 1.3 x 2.2 m outline (in shot 13 the card of the two yellow eyes). Predicted and measured edges agree (wall 499/494 px, mirror 479/480 px). Fixed in `shared/actor/card.ts`.
- **Owner's review of 1b (2026-12-23): treatment C and the shadow fix approved, three checks first.** (1) Opening of shot 10: not intended. The lens starts inside the flame, and the new glow round it covered the picture for about 8 frames. The glow now fades out near the lens and the solid flame takes over there (`flame.ts`). (2) Vertical edge: gone in the real pixels. Shot 13 at the old border: 69-71 levels of step before, about 1 after; the faint dark step left on the second mirror is the chair back's own shadow. (3) 4,377 ms: frame 1152, the first moonlit frame (shader compile, photo of the room); the same frame drawn again takes 44 ms, no other frame is over 400 ms.
- Also fixed in shots 10-20: ragged edges of the moonlight on the floor (32 looks per pixel, now turned per pixel) and three small turned parts that were inside out (armrest caps, bottle caps, dog's stool). Everything else in those shots is pixel for pixel the approved version.
- **Milestone 2 (2026-12-23), the whole short:** shots 1-9 and 24-31 built and lit in C. `outside.ts` (hill, house, door, boards, vine physics, window, sign, pole), `outlook.ts` (surfaces), `outact.ts` (acting, light: night, one old evening, one morning), `light.ts` (shared numbers), `people.ts` (town, hair from the side and behind), `world.ts` (room by day, mayor in the chair). Sound: `audio/make_audio.py`. Render: `node scripts/whisper_mac.mjs`, then `--final`.
- Differences from the plan: the boards are already on the door in shots 1-3 (the vine grew over them); the mayor poses 28 cm further forward, out of the swing of the door; the two neighbours flinch apart on "whispers", because the lens goes between them; three more people in the queue; the mayor wears a barber's sheet; KC steps in from the right. Story, voice, cameras, timing and the three transition moves are unchanged.
- Checks before the render: every frame builds, lens never closer than 0.5 m to anything outside, vine 0.000 m through ground or wall, all shaders compile (29 frames of all shots), transitions 3 of 3 and 1 of 1, sudden-jump test clean apart from the door, the turn and the comb, loop step 0.2 levels, sound -14.1 LUFS / -1.2 dBTP.
- Cut-frequency and motion checks only point at possible problems on this short; they don't change timings (owner, 2026-12-23).
- **Milestone 3 (2026-12-23), corrections after the owner's audit request of the first full draft** (approved with the haircut gag; narration, story, look and characters unchanged). This list goes before older lines above where they differ:
  - Ending: shot 28 the parrot cuts the mayor's hair with his beak in three snips; shot 29 the mayor walks out with the dog's cut (`people.ts` `mayorCut`, half beard kept) and strikes his pose of shot 4 next to the dog; he stands in view about 0.8 s before the two behind him stop smiling; the lens turns to the window with them; the beak opens once per word. Shot 29 starts 6 frames earlier for this.
  - Time runs (`story.ts` `RUNS`, `outact.ts`): on "twenty years" backwards to the mayor's evening, after the hammering forwards to tonight, and in the last shot into frame 0. A frame is the average of eight pictures in the old or the new light; sun and moon swing on, the vine grows or shrinks (`Vine.show(f, grown)`).
  - Opening is one camera path from frame 0 to 374; from the nails the lens pulls back and then sinks to the girl and dog, who walk in.
  - Shot 11: upright shears on the bare wall, closing fully, a tuft of fur per snip, the girl in front. Shot 22 has the same shadow and the parrot with his beak up. Shot 21: he looks at us, lifts a claw, stomps.
  - Dark shots: thin cold outlines, a dark shape leaning over her, brush at the nape, no light between the curtains before the tear; her face stays above the captions in shots 13-17.
  - Shot 20 now ends on a pull back (`offer`): the girl covers her hair on "off the top?". So 32 shots.
  - Shot 24: the three boards break off and fall, the pole is clear; denser ivy hides sign and stripes before. In every picture of "tonight" three planks of the door are already broken.
  - Transitions: 8 (guideline 3, owner allows more with a reason): slide, three time changes, flame, two fast turns, the reveal. `node scripts/check_transitions.mjs whisper` lists them; they are also in the render report.
  - Checks: every frame builds, lens at least 0.53 m from anything outside, shaders compile, last frame meets frame 0, sound mixed again for the new cues.
- **Milestone 4 (2026-12-24), four targeted changes after the owner's review of draft 2** (everything else unchanged; 31 sampled frames of the other shots are pixel for pixel the same):
  - Shot 28: comb through the hair, snip, one side falls; comb pulls a lock up, snip, everything falls and the dog's haircut is there; about 0.8 s to look at it in the chair. The hat on the hook is not shown in this shot any more (it read as the parrot's tail).
  - Shot 29: mayor and dog walk out side by side, he poses, they look at each other; at 62.4 s the two behind them grab their own hair.
  - Shot 31: no cut. The lens leaves the parrot's window at 63.4 s and goes back the way it came in the opening, while day turns to night and the reveal runs backwards (`back` in `outact.ts`: ivy, boards, door, window). Shot 30 is about 0.3 s shorter for it.
  - Shot 5 is filmed from low down: the old cut went from the door to the same view of the door. No new camera move in the opening.
  - Shot 21: parrot whole in the picture and above the captions; claw up, look, stomp, pedal down, then the chair turns.
  - Checks: every frame builds, shaders compile, last frame meets frame 0 (0.18 levels), transitions still 8, sound mixed again.
- **Milestone 5 (2026-12-24), three checks of draft 3 by the owner; everything else unchanged:**
  - Shot 2, the window: it stood completely still from 3.3 to 4.1 s. It now has a slow push of 0.14 % a frame until the slide to the door.
  - Shot 21, the pedal: cut 4 frames earlier (47.2 s; shot 20 is that much shorter), closer, claw first on the floor, then up over the pedal, then down with the pedal, which travels about three times as far; the chair starts 2 frames after the hit.
  - Shot 30, the last line: the parrot now stays for about 0.8 s from the first word, the last 0.25 s with his beak shut and a slow blink, before the time runs back. The short is 18 frames longer for it: 1949 frames, 64.97 s (`beats.py`). The voice did not move.
- **Draft 4 approved by the owner (2026-12-24).** Final review of that draft: 1949 frames, no black, frozen or flashing frames, every hard jump is a planned cut, -14.1 LUFS / -1.1 dBTP, median 66 ms a frame, no errors. Final render: `node scripts/whisper_mac.mjs --final`.

## ElevenLabs v4 paste (model Eleven v4, voice Alex, stability 50 / similarity 75)
Opening as used, up to "after dark" (it replaced the hushed opening in the block below):
```
[gripping, intense storyteller, full voice] Every night, the empty house on the hill whispers the same two words. [deep, menacing voice, loud and clear] "You're NEXT." [gripping, intense storyteller, full voice] Nobody has stepped inside for twenty years. The last one who tried was the mayor. He ran out screaming, and half his beard was GONE. So the town nailed the door shut, and nobody goes near it after dark.
```
Full first take:
```
[hushed, suspenseful storyteller] Every night, the empty house on the hill whispers the same two words. [low, creepy voice] "You're next." [hushed, suspenseful storyteller] Nobody has stepped inside for twenty years. The last one who tried was the mayor. He ran out screaming, and half his beard was GONE. So the town nailed the door shut, and nobody goes near it after dark. [tense] Then one night, a little girl's dog squeezes in through a broken board, and doesn't come back. She takes a candle and climbs in after him. Somewhere in the dark, something goes snip. Snip. Snip. In the middle of the room, an empty chair slowly turns around. [low, creepy voice] "Sit down," [nervous] says a voice. Her candle goes out. [low, creepy voice] "Hold still. This won't hurt a bit." [panicked, fast] Something brushes the back of her neck. She screams, grabs the curtain, and rips it down! [relieved, surprised] Moonlight fills the room. And there's her dog, with a TERRIBLE haircut. Next to him sits a fat green parrot. [squawky, cheerful parrot voice] "Just a little off the top?" [amused storyteller] The chair. The mirrors. The scissors. The haunted house is the old barbershop, and nobody told the parrot it closed. And that's why everyone in this town has hair down to their knees. By morning, the whole town is lined up on the hill. The mayor goes first, with his half a beard. And everyone behind him hears it. [squawky, cheerful parrot voice] "You're next!"
```
