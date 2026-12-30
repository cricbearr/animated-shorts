# "Eight World Leaders, One Dinner Bill" (Roshan Tales): take received 2026-12-30, characters approved by the owner the same day

- **Type:** pure FICTION. Invented leaders by title only, no real person, country, flag or badge.
- **Lead:** Roshan (`skill/ROSHAN.md`) is the waiter. The eight leaders: `skill/CAST.md`.
- **Frame 1 / loop:** the waiter big in front, sweating, eight hands frozen halfway to their wallets behind him. The tip jar brings back the same picture.
- **Setting:** the dining room in `video/src/videos/claps/world.ts` is the nearest set to start from.
- **Captions:** one word at a time, centred; each leader's title in yellow.
- **Sounds that stand out (at most three):** cash-register ding (lobsters), a gasp ("By population?").

## Lines
1. Eight world leaders are reaching for their wallets, and not one hand is getting there.
2. The waiter has just put down the bill.
3. It's the biggest summit dinner of the year, and they've agreed on everything.
4. Trade, borders, even the soup.
5. But nobody has agreed on this.
6. The King pats his robe. Robes, sadly, have no pockets.
7. The Chancellor discovers the ceiling, and finds it fascinating.
8. The General salutes the bill, then slides it to the left.
9. The Prime Minister takes an urgent call, on a banana.
10. The Queen has fallen asleep with her eyes open.
11. The Emperor bends down to tie his shoes. He is wearing slippers.
12. The Duchess offers a coupon. It expired before she was born.
13. And the President gets out a calculator. "I only had the salad." He had four lobsters.
14. Now the bill is going round so fast, the candles blow out!
15. Somebody says, "Let's split it." Somebody else says, "By population?"
16. Eight chairs begin creeping toward one very small door.
17. All eight leaders get stuck in it.
18. The waiter sighs, picks up the bill, and turns it around. "On the house."
19. They cheer. They hug. They sit back down.
20. And then, very gently, he puts down the tip jar.

## Pictures (first plan)
- 1: the waiter in front, eight frozen hands
- 2: push in on the bill
- 3: whip round the table
- 4: three quick nods
- 5: all eyes on the bill
- 6: pats faster and faster
- 7: slow lean back
- 8: stiff salute, one finger pushes
- 9: nods gravely
- 10: freeze, one blink
- 11: the camera drops under the table
- 12: dust puffs off it
- 13: pan to the shells, ding
- 14: spinning top shot
- 15: everyone freezes, gasp
- 16: wide
- 17: a jam of faces
- 18: the bill flips
- 19: group hug
- 20: eight hands freeze, as in frame 1

## Voice
- `voice/take.mp3`: the owner's take of 2026-12-30, already sped up to 1.15x, 67.6 s. The file name says the voice is "Daniel - Radio news host" (Eleven v4), not Alex.
- Every line is in it. Whisper skips 30-40 s when it hears the whole file: transcribe 28.5-41 s on its own and merge.
- Next: `voice.wav`, `words.json`, `tighten_gaps.py`, `pace_check.py bill --story`.

## Sound
- `audio/make_audio.py`: one state minuet in C, on tiptoe in minor at the start and end. Each leader has it on an instrument: King tuba, Chancellor vibes, General a march, Prime Minister fife, Queen a slow music box, Emperor low pluck, Duchess music box in minor, President horn. The spinning bill winds it up until the candles go out; one wrong brass chord in the door; the first full major chord is "On the house".
- Standout sounds: the cash-register ding and the breath in after "By population?". No synthesized voices.

## Draft 1 checks (2026-12-30, no rendering)
- `BillShort`, 1785 frames, 59.5 s. `tsc` clean; `framing_check` 0 FAIL, 10 WARN; `check_transitions` ok; every frame builds (at most 107 draw calls, 0.24 M triangles); 0 shader errors.
- Movement estimated from flat sketches: 13 % near-static, median change 23, 18 hard cuts, no frozen run. The sketches undercounted the umbrella draft by about 8 cuts, so this gate (19) may fail on the real draft.
- Light in numbers before the post chain: 91-173; darkest are the Emperor bending down (93) and the hug (91), both full of dark clothes.
- Mix -14.1 LUFS, -1.3 dBTP. Whisper on the finished mix hears every line. It hears "and slides" and "that candles" where the captions follow the script ("then slides", "the candles"): listen for these two.
- Needs the owner's render: every text on a prop (bill, coupon, map, calculator, the other side of the bill, tip jar), brightness (`look_check.py`), `motion_check.py`, the leaders' colours under the scene's light.
