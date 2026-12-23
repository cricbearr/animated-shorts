# "Why Nobody Entered This House": script v1 approved 2026-12-23, voice in, revised shot plan waiting for the owner's approval (do not build yet)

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
- 63.9 s of speech, 3.44 words/s, first word at 0.10 s, `pace_check.py whisper --story` passes. Short length 64.4 s (1931 frames).

## Shot plan (31 shots, revision 2, owner's six notes of 2026-12-23)
- Approved: concept, structure, timing, the three transition moves. Voice unchanged. The full shot list, assets, build steps and risks are in the plan document.
- 4: one locked frame; he poses, goes in, door shuts, bursts out, runs up to the lens without his hat; half-beard reaction 11.2-12.5 s.
- 18: no dog, only cut fur leading behind the chair and a hunched black shape on it. 19: the lens looks round the chair, first sight of the dog (same red collar). 20: his back to us, only the head turns.
- 21-23, one new fact each: the pedal turned the chair; the blade shadow was his beak; the mayor's hat and half beard hang on the hook (hidden until then behind the last curtain strip).
- 24: the girl shoves the nailed door, the vine across it drags off the sign, then unwinds from the pole, which spins. BARBER clean and still 50.8-51.9 s.
- 31: plain cut on the last "next" to the exact frame of shot 1 in morning light. No extra transition move.
- Code: `video/src/videos/whisper/story.ts` (cameras, timing), `block.ts` (blocked-out set for the storyboard only). `video/scripts/whisper_plan.ts` prints the plan, `whisper_board.ts` draws the storyboard.
- Transition moves, 3 of 3: through the candle flame (22.6 s), whip to the curtain (38.4 s), reveal by the walking man (57.0 s). `scripts/check_transitions.mjs whisper` passes.
- Plan document for the owner: https://claude.ai/artifact/2bccGtFtEgoKBwnzv98f1n
- Hero props: barber chair, scissors, candle, barber pole and sign. KC cameo in shot 6 (under 1.5 s).
- Freshness: a web search (2026-12-23) found no story like this one; it does not cover most Shorts, so the owner was asked to check on YouTube.

## ElevenLabs v4 paste (model Eleven v4, voice Alex, stability 50 / similarity 75)
Opening as used, up to "after dark" (it replaced the hushed opening in the block below):
```
[gripping, intense storyteller, full voice] Every night, the empty house on the hill whispers the same two words. [deep, menacing voice, loud and clear] "You're NEXT." [gripping, intense storyteller, full voice] Nobody has stepped inside for twenty years. The last one who tried was the mayor. He ran out screaming, and half his beard was GONE. So the town nailed the door shut, and nobody goes near it after dark.
```
Full first take:
```
[hushed, suspenseful storyteller] Every night, the empty house on the hill whispers the same two words. [low, creepy voice] "You're next." [hushed, suspenseful storyteller] Nobody has stepped inside for twenty years. The last one who tried was the mayor. He ran out screaming, and half his beard was GONE. So the town nailed the door shut, and nobody goes near it after dark. [tense] Then one night, a little girl's dog squeezes in through a broken board, and doesn't come back. She takes a candle and climbs in after him. Somewhere in the dark, something goes snip. Snip. Snip. In the middle of the room, an empty chair slowly turns around. [low, creepy voice] "Sit down," [nervous] says a voice. Her candle goes out. [low, creepy voice] "Hold still. This won't hurt a bit." [panicked, fast] Something brushes the back of her neck. She screams, grabs the curtain, and rips it down! [relieved, surprised] Moonlight fills the room. And there's her dog, with a TERRIBLE haircut. Next to him sits a fat green parrot. [squawky, cheerful parrot voice] "Just a little off the top?" [amused storyteller] The chair. The mirrors. The scissors. The haunted house is the old barbershop, and nobody told the parrot it closed. And that's why everyone in this town has hair down to their knees. By morning, the whole town is lined up on the hill. The mayor goes first, with his half a beard. And everyone behind him hears it. [squawky, cheerful parrot voice] "You're next!"
```
