# "Why Ten Suspects Pulled a Donkey's Tail": draft 1 ready for the owner's Mac (2026-12-27)

- **Type:** story lane (§1c), FICTION around an old story.
- **Scorecard (§1d):** 4.5/5 (owner's score).
- **Title:** Why Ten Suspects Pulled a Donkey's Tail
- **Description:** One thief, ten suspects, and a donkey that really doesn't care. An old story, retold. #shorts #story #animation
- **Frame 1:** a bright, noisy market. A donkey's bored face pokes out of one end of a dark tent; a line of sweating suspects waits at the other. Already moving.
- **KC cameo:** stands in the crowd sipping chai while everybody else covers their ears (21.0-22.5 s, 1.5 s).
- **Composition:** `DonkeyShort` (`video/src/videos/donkey/`)
- **Loop:** in the last shot the donkey's bored face pokes in through the judge's kitchen window; the lens goes to it and lands on frame 1.

## Facts and sources
- FICTION: the town, the judge, his wife, the merchant, the girl, the other suspects.
- OLD STORY: priests in India around 500 BC are said to have tested suspected thieves with a donkey in a dark tent, its tail coated in soot; clean hands meant guilty. (Wikipedia, "Forensics in antiquity"; EBSCO Research Starters, "Ancient forensics"). Called "an old story", never "true story".
- Freshness: one web search (2026-12-27) found no short like it; it does not cover most Shorts.
- Closest past short: `sticks` (ten servants, a thief who gives himself away), 2.5K views, 68.1 % stayed.

## Safety (RETENTION.md §7)
- [x] Invented people in a made-up storybook town, no real country shown or named. Nobody is hurt, and the joke lands on the merchant and the judge.
- [x] The donkey is bored all the way through and never hurt. Family-safe.

## Keep the answer hidden
- "Soot", "black", "dirty" and "clean" are not said before line 10.
- All suspects stand with their hands behind their backs from frame 1, so nothing changes after the tent. Coming out: hands behind backs, in sleeves or framed out.
- The tail is never shown up close, and the tent's inside stays dark. No soot marks on clothes, faces or the tent flap.
- Only the market crowd covers its ears on line 6, never a suspect who has been in the tent.

## Lines (v2)
1. Pull this donkey's tail. If it screams, you're the thief.
2. A rich merchant's gold is gone, and he points straight at his servant girl. [shouting] "Lock her up!"
3. "All ten people in the house get tested," says the judge. "You too."
4. The cook goes into the dark tent first. The whole market leans in. Silence.
5. The gardener. Silence. The guard. Silence. The donkey yawns.
6. Then the girl goes in, shaking, and everybody covers their ears. Nothing.
7. Last, the merchant strolls in, strolls out, and smiles. Not a sound.
8. [laughs] "Your magic donkey is broken!" he yells, and the whole market laughs with him.
9. The judge doesn't. "Show me your hands."
10. Nine pairs of hands come up, and every single one is black. One pair is perfectly clean. And it's the merchant's.
11. The tail was covered in black soot, and only the thief was too scared to touch it.
12. He turns to run, and his own gold falls out of his coat.
13. "Good," says the judge. "Now you can pay her."
14. That night, the judge's wife opens the cake tin, and it's empty. "Who ate my cake?"
15. The judge proudly holds up two black hands. "See? Innocent."
16. She smiles. "Today, I put the soot on the cake tin."

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.1-1.15; one block)
```
Pull this donkey's tail. If it SCREAMS, you're the thief. A rich merchant's gold is gone, and he points straight at his servant girl. [shouting] "Lock her up!" "All ten people in the house get tested," says the judge. "You too." The cook goes into the dark tent first. The whole market leans in. Silence. The gardener. Silence. The guard. Silence. The donkey yawns. Then the girl goes in, shaking, and everybody covers their ears. Nothing. Last, the merchant strolls in, strolls out, and smiles. Not a sound. [laughs] "Your magic donkey is BROKEN!" he yells, and the whole market laughs with him. The judge doesn't. "Show me your hands." Nine pairs of hands come up, and every single one is black. One pair is perfectly clean. And it's the MERCHANT'S. The tail was covered in black soot, and only the thief was too scared to touch it. He turns to run, and his own gold falls out of his coat. "Good," says the judge. "Now you can pay her." That night, the judge's wife opens the cake tin, and it's empty. "Who ate my cake?" The judge proudly holds up two black hands. [sarcastic] "See? Innocent." She smiles. "Today, I put the soot on the cake tin."
```

## Voice (owner's take of 2026-12-27)
- `voice/take.mp3` -> `voice/voice.wav`: only pauses were shortened (0.16 s at most), speed untouched. 60.2 s of speech, 3.40 words/s, `pace_check.py donkey --story` passes (just: 0.18 s would be 3.36). Short length 61.0 s (1829 frames).
- Whisper hears the first "soot" right, but the last one ("the soot on the cake tin") as "sit". The caption and the black marks on the tin carry it; re-take that line if it also sounds like that to the owner.

## Picture
- Places: the market square with the tent (day), the inside of the tent (dim red), the judge's kitchen (night, lamplight). 36 camera setups in `story.ts`, each with its reason, 17 cuts, no transition moves.
- Longest unbroken stretch: lines 8-9, from the merchant and the donkey past the laughing crowd onto the judge.
- Hero props: the donkey (modelled, always bored: chews, blinks, flicks an ear, yawns once), the gold (coins that fall, hop and lie flat), the cake tin (she turns it round on "soot": two black hands on the far side).
- Supporting: the tent, the empty chest, the bag, the soot bucket and brush.
- Signs: THE DONKEY KNOWS, THIEF TEST, MY GOLD, SOOT, CAKE.
- Look: the new character look (rim highlight) with skin-coloured hands on everybody, the exception in CHARACTER_ACTING.md: here black hands mean soot.
- The tail is seen once, in line 11, at medium size and only after the hands.

## Checks before draft 1 (2026-12-27)
- `tsc` clean, `framing_check.mjs donkey` 0 FAIL, `check_transitions.mjs donkey` 0 moves, all 1829 frames build, `scripts/donkey_compile.mjs` 0 shader errors.
- Sound: `audio/make_audio.py`, -14.1 LUFS, -1.3 dBTP. The music stops dead at every "Silence". No synthesized voices, laughs or donkey noises.
- Tools: `scripts/donkey_board.ts` (flat storyboard, no rendering).
- Needs the owner's render: how the kitchen and the tent light come out, motion_check, look_check (`--night` for 49.6-61.0 s and the tent, 40.7-44.5 s).

## Draft 2 (2026-12-27, after the owner's note on draft 1: the donkey sets itself apart and looks dull)
- **Donkey rebuilt in the drawn look** (`shared/actor/animal.ts`): flat blue-grey coat, one soft shadow, the people's outline and rim, level half-shut drawn eyes high on the head, a red halter with brass rings, cream only on the muzzle and feet. Same shots, chewing, yawn and head turns.
- **Ears** stay in front of the sign on all frames (they cut into it in the yawn and in "Your magic donkey").
- **Edge light** on the surroundings: sun by day, the lamp in the kitchen, the glowing cloth inside the tent.
- Unchanged: voice, sound, timing, cameras, people.
- Checked: `tsc`, all frames build, 0 shader errors, `edge_check.mjs`, `framing_check.mjs` 0 FAIL, look board (`scripts/donkey_look.ts`). To judge on the render: strength of the edge light, the donkey's lines in motion.

## Draft 3 (2026-12-27, after the owner's notes on the draft 2 render)
- **Into the tent:** a real cloth flap at the way in. Each one stands at it, looks back, pulls it aside and goes in through the middle; it falls shut and swings. The next in line stand whole in the picture. The guard marches up and salutes first, the judge listens at the cloth (this replaces the wide side view), the merchant is smug behind the girl, and she watches him stroll in and out.
- **The run:** wide, with the row, the girl and the judge in the picture. The merchant ducks, spins and runs in side view past his own empty chest, leaking coins; the gold bursts out as he skids. The judge walks after him, the girl hurries behind, and the money bag flies out of the coat into the judge's hand, so line 13 needs no jump.
- **More movement:** the draft 2 render failed motion_check (35 % near-static, median 13, three frozen stretches at 0-1.5, 7.75-8.75 and 15.25-17.25 s). Held shots now push in slowly.
- Kitchen walls without cracks and less orange; the sign over the donkey hangs higher, so its ears no longer cover KNOWS.
- Shared, opt-in: `over` on the side drawing (hats, wigs), `Outfit.hands` (sooty hands while walking), `plaster(..., cracks)`.

## Draft 4 (2026-12-27, after the draft 3 render: 5 % near-static, median 16, no frozen stretch, look_check fine)
- The lens scraped along the tent cloth at 17.7 s: the travel to the yawn is now a cut, and "Silence" holds on the shut flap and the listening judge (18 real cuts; motion_check counts fast travels too, 32 in draft 3).
- Nobody is cut in half at the edge of the entry shots; the run has less empty floor.
