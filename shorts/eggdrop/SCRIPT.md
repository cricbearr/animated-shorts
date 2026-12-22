# "Why He Cut a Hole in His Parachute": cinematic-direction pilot, script and storyboard approved 2026-12-22, draft 1 ready to render

- **Type:** story lane, FICTION around a real mechanism. **Pure story** (owner, 2026-12-22): nobody explains to the viewer, no "You see"
  scene. The reason for the hole is seen in the two falls. This applies to this pilot only; RETENTION.md is unchanged.
- **Scorecard (§1d):** 4.5/5 (Claude's score).
- **Title:** Why He Cut a Hole in His Parachute
- **Description:** One minute before the big drop, he cut a hole in his own parachute. #shorts #story #animation
- **Frame 1:** the clock winder on the tower balcony, smiling, scissors halfway through his little red parachute.
- **KC cameo:** the clock-tower doors behind the two men open while the champion shouts and KC stands there sipping chai, f460-495 (15.3-16.5 s, 1.2 s).
- **Loop:** the last shot has the frame of the first one, with the champion and his scissors in it.
- **Foreground pass:** none.

## Facts and sources
- FICTION: the town, the contest, the champion, the clock winder, the mayor, the chick.
- REAL: a round parachute without a vent spills air from under alternating sides of its rim, which makes it swing; a hole at the top lets
  the air out steadily and calms it. (Wikipedia, Parachute: Garnerin's 1797 jump swung violently, a vent was added after it; CCNY
  parachute pages; Scientific American, "Parachutes with Holes")
- SIMPLIFIED: the swing grows faster and wider than a real one, and the vent stops it completely.

## Safety (RETENTION.md §7)
- [x] Invented people and town. Nobody is hurt: an egg lands on a hat. Family-safe.
- [x] No stunt to copy: only eggs are dropped, everyone stays behind the rail.

## Lines (v1)
1. He cuts a hole in his own parachute, one minute before the big drop.
2. Every spring, this town throws eggs off the clock tower, and the last one whole wins free bread for a year.
3. The nine-time champion has a parachute the size of a bedsheet.
4. He looks at the hole and howls. [laughs] "You broke it before you even dropped it!"
5. The drums roll, and over they go.
6. The baker's egg rides a pillow. Splat.
7. The teacher's has paper wings. It flies beautifully, straight into the fountain.
8. Then the champion lets go, and his giant sheet swallows the wind.
9. But the wind can't stay in there. It spills out one side, and the egg swings. Then out the other, and it swings back.
10. Wider. And wider. And the champion stops smiling.
11. His egg lands on the mayor.
12. Now there's one left. The clock winder opens his hand.
13. His little parachute puffs up, the wind whistles out through the hole, and the egg comes down straight, like it's on a string.
14. It touches the stones without a sound.
15. Then, crack.
16. The whole square groans. [shouting] "Ha! Broken!"
17. Until a tiny beak pokes out.
18. "Does that count?" asks the mayor.
19. The clock winder gets his bread. The chick gets the first slice.
20. And next spring, the champion turns up with scissors.

218 words, 63.8 s in the take (limit 65 s).

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.15; one block)
```
He cuts a hole in his own parachute, one minute before the big drop. Every spring, this town throws eggs off the clock tower, and the last one whole wins free bread for a year. The nine-time champion has a parachute the size of a bedsheet. He looks at the hole and howls. [laughs] "You broke it before you even dropped it!" The drums roll, and over they go. The baker's egg rides a pillow. Splat. The teacher's has paper wings. It flies beautifully, straight into the fountain. Then the champion lets go, and his giant sheet swallows the wind. But the wind can't stay in there. It spills out one side, and the egg swings. Then out the other, and it swings back. Wider. And wider. And the champion stops smiling. His egg lands on the mayor. Now there's one left. The clock winder opens his hand. His little parachute puffs up, the wind whistles out through the hole, and the egg comes down straight, like it's on a string. It touches the stones without a sound. Then, crack. The whole square groans. [shouting] "Ha! Broken!" Until a tiny beak pokes out. "Does that count?" asks the mayor. The clock winder gets his bread. The chick gets the first slice. And next spring, the champion turns up with scissors.
```

## Voice (draft 1)
- The owner's take of v1 (Alex, sped to 1.2x by him), `voice/take.mp3`; speed untouched, nothing cut out. 0.3 s lead, 1.7 s tail.
- Whisper heard "hole" for "whole" (line 2) and skipped "Ha! Broken!" (line 16): fixed by hand from the waveform. The 0.8 s between "howls" and
  "You" is the recorded laugh, not a pause (`pace_check` reports it as a gap).
- `tighten_gaps.py eggdrop --max 0.2 --keep howls,sound`: 63.8 s of speech, 3.42 words/s. Length 1933 frames = 64.43 s.

## Build (composition `EggdropShort`, shared renderer, shared direction layer and acting rig)
`video/src/videos/eggdrop/`: `beats.ts` (words, from `beats.py`), `story.ts` (shots, positions, falls), `scene.ts` (tower, square, houses, cart, stall),
`mats.ts`, `props3d.ts` (canopies, two-shell egg, wind ribbons, feathers, water), `props2d.ts` (cut parachute, drum, hat splat, chick), `world.ts` (acting,
light, everything that moves). Headless check: `video/scripts/eggdrop_check.ts` (0 errors on all 1933 frames; 204 meshes, 0.43 M triangles).
- Light: `day`; low `golden` sun for the prize scene (line 19).
- In-world text: EGG DROP DAY (banner under the balcony), FREE BREAD FOR A YEAR (prize cart).
- Sound: `audio/` (`node cuts.mjs && python3 make_audio.py`), cues in `cues.md`. Real silence from the landing to the crack.

## Changes from the approved storyboard
- Two short shots added so the picture shows what the words name: the prize bread ("wins free bread", 3) and a drummer ("the drums roll", 6).
- The baker and the teacher stand on the balcony too, so somebody lets each egg go.

## Shot plan (`story.ts`; timings from the voice take)
| # | At (s) | Length (s) | Who | Size | How it gets there | While it holds | Why |
|---|---|---|---|---|---|---|---|
| 1 | 0 | 3.9 | the clock winder | medium, 1.75 to 1.47 m | opens on it | push 0.15 %/frame | Frame 1 is the odd act: scissors going through his own red parachute, his face above it. |
| 2 | 3.9 | 2.6 | the tower and the town | wide, 36.50 to 35.35 m | glide over 46 frames | push 0.1 %/frame | "The big drop": pull back until we see how high he is and who is watching. One move answers where and why. |
| 3 | 6.5 | 2.5 | the prize bread | wide, 4.60 to 4.25 m | glide over 34 frames | push 0.2 %/frame | Drop to the foot of the tower: what they are all doing this for, on the words that name it. |
| 4 | 9 | 3.1 | the champion and his sheet | full, 3.30 to 3.30 m | glide over 40 frames | static | Back up the tower, but to the other man: he has won that bread nine times, and his parachute is huge. |
| 5 | 12.1 | 4.7 | both men | wide, 3.70 to 3.70 m | glide over 22 frames | static | Slide sideways to hold them together: his laugh, the winder's face. Then keep still and let them act. |
| 6 | 16.8 | 0.7 | the drummer | full, 2.30 to 2.15 m | cut | push 0.3 %/frame | "The drums roll": a drum, the tower behind it, one second. |
| 7 | 17.5 | 0.7 | the balcony from the square | wide, 8.80 to 8.80 m | cut | static | Cut down to the crowd's place: the eggs come over the edge above us. |
| 8 | 18.2 | 3 | the baker's egg | full, 3.00 to 3.00 m | glide over 16 frames | static | Fall with it. The follow is the joke's run-up, the ground is the punchline. |
| 9 | 21.2 | 4.3 | the teacher's egg | wide, 5.20 to 5.20 m | cut | static | Cut wide and sideways: a graceful glide needs room, so the fountain can surprise us. |
| 10 | 25.5 | 3.4 | the giant sheet | wide, 7.20 to 7.20 m | cut | static | Cut back up for scale: from under the balcony the canopy opens and fills the sky. |
| 11 | 28.8 | 7.6 | the champion's egg on its strings | wide, 8.20 to 8.20 m | glide over 34 frames | static | Come level and sink with it. The lens stays calm so the swing does the work, wider every time: this is the explanation, and nobody lectures. |
| 12 | 36.4 | 1.8 | the champion | medium close-up, 1.60 to 1.60 m | cut | static | Cut to the face the line is about, held still. |
| 13 | 38.2 | 1.6 | the mayor | full, 2.30 to 2.30 m | cut | static | Punchline cut: he is already looking up when it arrives. |
| 14 | 39.8 | 2.8 | the clock winder | medium, 1.75 to 1.75 m | cut | static | Everything stops: one man, one egg, one breath. A true hold. |
| 15 | 42.6 | 3.6 | the little parachute | full, 2.50 to 2.50 m | glide over 26 frames | static | The one long take: leave the balcony with it and go all the way down beside it. No swing, no cut, no hurry; the calm is the proof. |
| 16 | 46.2 | 5.4 | the egg on the stones | medium close-up, 1.50 to 1.50 m | glide over 62 frames | static | Drift round and settle low as it touches, then hold dead still through the silence and the crack. |
| 17 | 51.6 | 1.6 | the clock winder | medium, 1.70 to 1.70 m | cut | static | Cut to what it means to him. |
| 18 | 53.2 | 1.4 | the champion | medium, 1.75 to 1.75 m | whip over 12 frames | static | The only whip in the short: "Ha!" snaps us to him. |
| 19 | 54.6 | 1.7 | the egg | close-up, 1.00 to 0.82 m | cut | push 0.4 %/frame | Cut back to the stones: the shell moves. Creep in, because now we want to be close. |
| 20 | 56.3 | 2 | the mayor and the chick | full, 3.05 to 3.05 m | glide over 26 frames | static | Rise from the beak to the man who has to decide, egg still on his hat. Hold for the question: the viewer answers it. |
| 21 | 58.3 | 3.2 | the clock winder, the bread, the chick | medium, 2.10 to 1.87 m | cut | push 0.12 %/frame | Cut to another day: the prize, and the smallest winner first. |
| 22 | 61.5 | 2.9 | the champion | medium, 1.75 to 1.54 m | cut | push 0.15 %/frame | Match cut to frame 1: same place in the frame, same act, the other man. It loops into "He cuts a hole in his own parachute". |

Notes:
- Shot 11 (the swing, 7.6 s) runs over the 5 s setup limit on purpose: the growing swing is the whole explanation, and it needs one unbroken look.
- Shot 19 ends tight on a prop, not a face.

## Render
```
cd ~/Desktop/animated-shorts && git pull && cd video
npx remotion render src/index.ts EggdropShort out/eggdrop/draft.mp4 --scale 0.5 --props '{"post":{"dpr":0.5}}' --concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --codec h264 --crf 18
ffmpeg -y -i out/eggdrop/draft.mp4 -i ../shorts/eggdrop/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest out/eggdrop/draft_sound.mp4
```
