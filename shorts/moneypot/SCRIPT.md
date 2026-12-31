# "Why She Boiled Her Money Every Night": draft 3 rendered and reviewed clean, two small touches after it; waiting for the owner's OK for the final (2026-12-31)

- **Type:** story lane (§1c), FICTION around a real mechanism. Somebody weak fools a thief. First of the three planned in ANALYTICS.md (2026-12-31).
- **Scorecard (§1d):** 5/5. A web search on 2026-12-31 found no short like it; YouTube itself was searched earlier (ANALYTICS.md).
- **Title:** Why She Boiled Her Money Every Night
- **Description:** Her money pot has no lock, and the best thief in town can't open it. #shorts #story #animation
- **Frame 1:** gold coins raining into an open pot that floats in boiling soup, her calm face behind it, and the thief's eyes in the window behind her.
- **Clues, never mentioned:** steam and the loose, rattling ring (line 1); the pot stands in the snow on the window sill, the steam dies and the ring sits tight (line 2). The sound tells it too: a loose rattle in the soup, one clean ting in the cold.
- **KC cameo:** sits in the snow under the cliff sipping chai; the pot thuds down next to him, he doesn't look up (line 9, 23.2-24.0 s, about 0.8 s).
- **Loop:** on "Soup?" he sticks his pot-arm into her soup; the pot stands where it stands in frame 1.
- **Composition:** `MoneypotShort` (`video/src/videos/moneypot/`, from `starter/`).

## The pot (decides every shot)
- Stone pot with a short neck, a loose stone cap, and one thick iron ring that holds the cap on: built like a preserving jar (flat lid + band).
- Why a ring: a solid lid cannot end up round an arm. A ring can: it pops up, he shoves his arm in, and it drops over the arm like a ring toss.
- It ends round his thick padded sleeve at the neck of the pot and clamps the cloth. It never touches skin.
- She lifts the ring with her wooden spoon, not a bare finger. His arm is his ordinary black arm in every shot (owner, draft 2: no glove); the ring closes on the dark cloth of his sleeve.

## Facts and sources
- FICTION: the old lady, the thief, the pot, the town.
- REAL (lines 19-20): metal grows when heated, holes included, so a metal lid gets wider and loosens; it grows more than the glass under it.
  (HyperPhysics, "Thermal Expansion: How to Loosen a Jar Lid", hyperphysics.gsu.edu/hbase/thermo/jarlid.html)
- REAL: the pot is stone because iron on iron would grow together and the ring would barely loosen.
- EXAGGERATED: the size of the effect. A real ring moves by a fraction of a millimetre.

## Safety (RETENTION.md §7)
- [x] Invented people, no real place. The thief is comic and loses; nobody is burned or hurt. The donkeys only walk off.
- [x] Never "a true story". The mechanism is real and sourced.

## Lines (v1) and what we see
| # | Line | What we see |
|---|---|---|
| 1 | Every night, this old lady boils her money in the soup. | Her face, the spoon, the stone pot bobbing in the soup, its ring rattling loose, steam |
| 2 | It's all in one stone pot, shut with an iron ring. No lock, no keyhole. | On the snowy window sill: a coin goes in, cap on, ring on; close-up round the ring: smooth. The thief comes up outside |
| 3 | The best thief in town laughs at her window. [laughs] "Too easy." | His grin outside the open window |
| 4 | So he grabs the pot and runs. | Snowy street at night, the pot hugged to his chest |
| 5 | He pulls. He pulls with his feet. Nothing. | Hands on the ring; then both feet on the pot, body straight out |
| 6 | He hits it, and the hammer breaks. | The hammer head flies off; close-up of the ring, no mark |
| 7 | He saws all night, and the saw loses its teeth. | The window goes from dark to morning; the last tooth drops off |
| 8 | He ties it to two donkeys, and the rope snaps. | Rope tight, snap, he sits in the snow, two tails walking away |
| 9 | So he throws it off a cliff. Not a scratch. | The long fall, thud next to KC, close-up: clean |
| 10 | [shouting] "How does she open this thing?" | He screams at the pot, nose to stone |
| 11 | So he puts it back, hides in her kitchen, and watches. | The pot back on her sill; two eyes between the flour sacks |
| 12 | She drops it in the soup, stirs, and waits. | Close-up: bubbles, steam, the ring starts to rattle |
| 13 | Then the ring that beat two donkeys lifts off on her spoon. | The ring spins on the spoon handle, his jaw drops behind the sacks |
| 14 | [excited] "It's the soup! The soup is the key!" | He jumps out of the sacks, white with flour |
| 15 | So he steals it again and cooks the same soup, carrots and all. | His den, carrots counted in |
| 16 | Pop! He shoves his whole arm in and grabs the gold. | Ring and cap fly up, arm in to the shoulder, fist closing on coins |
| 17 | Then the ring drops down over his sleeve. Clink. | Ring toss: it slides down his arm on to the neck of the pot |
| 18 | He pulls. He pulls with his feet. Nothing. | The same picture as line 5, now with his arm inside; frost creeps over the ring |
| 19 | You see, it was never the soup. Hot iron grows, cold iron shrinks. | His face; then macro: the gap round the ring opens, and closes on the cloth |
| 20 | It's why a stuck jar lid opens under hot water. | A girl, a jam jar, the tap, the lid comes off |
| 21 | Now he knows the trick, but he can't cook his own arm. | He looks at the fire, at his arm, at the fire |
| 22 | So he walks back and knocks with the pot. | Dusk, snow, the arm dragged down by the pot; knock, knock |
| 23 | She's already stirring. "Soup?" | Warm light, her calm smile, the spoon held out over his ring |

224 words. The bigger question lands at 24.6 s.
Words that are not used before line 19: hot, heat, warm, cold, cool, grow, shrink.

## Voice
- The owner's take of 2026-12-31, narrator **Mike** ("2D 3D POV Storytime YT Voice") instead of Alex; his file name says stability 45, similarity 75. One take, words unchanged.
- Only the pauses are shortened (`tighten_gaps.py --max 0.2`): 61.1 s, 1834 frames, 3.72 words/s, no gap over 0.2 s.
- Whisper skipped line 14 and misheard three words; `voice/fix_words.py` puts them back. The laugh before "Too easy" is captioned "Ha!".

## Draft 2 (owner's notes on draft 1: fewer cuts, a lens that follows, a few transitions, his own arm, a stronger opening)
- **5 hard cuts instead of 18.** Long takes: soup to window (0-11.7 s), the run, the den all night (12.8-19.6 s), donkeys to the foot of the cliff (19.6-25.9 s), sill to spoon (25.9-36.9 s), copied soup to trap (36.9-52.3 s), jar, "own arm", home to loop.
- **Transitions:** whip after him as he runs (11.7 s), through her soup into his (36.9 s), his ring becomes her jam lid (52.3 s), through the door with the knock (59.2 s). Plus the night passing (17.8 s). Reasons are in `story.ts`.
- **Arm:** the pink glove is gone; the same black arm goes into the pot. A dark frill of cloth shows where the ring grips.
- **Found in the self-review of draft 1:** gold light turned the ring yellow and the soup pink; the hot ring bleached the pot; the sink and cliff were washed out; flour and steam hid faces; his moustache looked like spectacles; his hat was cut off in the shouting shot; the hammer head was pure white. All changed.
- Lines 5 and 18 use the same camera on purpose. In line 19 the gap opens far wider than in life.
- Checks: pace PASS, framing 0 FAIL, every move has a reason (5 moves, guideline 3), types clean, shaders 0 errors, every frame builds, mix -14.1 LUFS / -1.3 dBTP. Not rendered here.

## Draft 3 (from the review of the draft 2 render)
- The stump on the cliff was torn into dark shards: its bark material sways in the wind, and `sway()` grows with height. Cut wood now has its own still material (`log`).
- The old lady's arm was cut off square at the window; she stands nearer the pot and leaves sooner, so the ring is clear on "No lock, no keyhole".
- Less gold light (stone stays stone), no white cloud over the last frames or over KC, darker jam, no gaps between the door planks.

- **After the draft 3 render:** jam in its own red material (it was bleached), cupboard doors under the sink closed behind.

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.15; one block)
```
Every night, this old lady boils her money in the soup. It's all in one stone pot, shut with an iron ring. No lock, no keyhole. The best thief in town laughs at her window. [laughs] "Too easy." So he grabs the pot and runs. He pulls. He pulls with his feet. Nothing. He hits it, and the hammer breaks. He saws all night, and the saw loses its teeth. He ties it to two donkeys, and the rope snaps. So he throws it off a cliff. Not a scratch. [shouting] "How does she open this thing?" So he puts it back, hides in her kitchen, and watches. She drops it in the soup, stirs, and waits. Then the ring that beat two donkeys lifts off on her spoon. [excited] "It's the soup! The soup is the key!" So he steals it again and cooks the same soup, carrots and all. Pop! He shoves his whole arm in and grabs the gold. Then the ring drops down over his sleeve. Clink. He pulls. He pulls with his feet. Nothing. You see, it was never the soup. Hot iron grows, cold iron shrinks. It's why a stuck jar lid opens under hot water. Now he knows the trick, but he can't cook his own arm. So he walks back and knocks with the pot. She's already stirring. "Soup?"
```
