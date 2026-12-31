# "Why She Boiled Her Money Every Night": draft 1 built, waiting for the owner's draft render (2026-12-31)

- **Type:** story lane (§1c), FICTION around a real mechanism. Somebody weak fools a thief. First of the three planned in ANALYTICS.md (2026-12-31).
- **Scorecard (§1d):** 5/5. A web search on 2026-12-31 found no short like it; YouTube itself was searched earlier (ANALYTICS.md).
- **Title:** Why She Boiled Her Money Every Night
- **Description:** Her money pot has no lock, and the best thief in town can't open it. #shorts #story #animation
- **Frame 1:** the tiny old lady's calm face over a bubbling soup pot, stirring; her stone money pot bobs in the soup, its iron ring rattling loose.
- **Clues, never mentioned:** steam and the loose, rattling ring (line 1); the pot stands in the snow on the window sill, the steam dies and the ring sits tight (line 2). The sound tells it too: a loose rattle in the soup, one clean ting in the cold.
- **KC cameo:** sits in the snow under the cliff sipping chai; the pot thuds down next to him, he doesn't look up (line 9, 23.2-24.0 s, about 0.8 s).
- **Loop:** she is already stirring at the end; "Soup?" cuts into the stirring of frame 1.
- **Composition:** `MoneypotShort` (`video/src/videos/moneypot/`, from `starter/`).

## The pot (decides every shot)
- Stone pot with a short neck, a loose stone cap, and one thick iron ring that holds the cap on: built like a preserving jar (flat lid + band).
- Why a ring: a solid lid cannot end up round an arm. A ring can: it pops up, he shoves his arm in, and it drops over the arm like a ring toss.
- It ends round his thick padded sleeve at the neck of the pot and clamps the cloth. It never touches skin.
- She lifts the ring with her wooden spoon, not a bare finger. He wears her long quilted oven glove. Nobody touches anything hot with bare hands.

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
| 15 | So he steals it again and cooks the same soup, carrots and all. | His den, her oven glove on his arm, carrots counted in |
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

## Build notes (draft 1)
- Five places: her kitchen, his den, a sink, the snowy village, a cliff. 42 camera pictures, 18 hard cuts, one marked move (the night passing while he saws).
- `world.ts` holds the rule of the ring: loose and dancing in steam, still and frosted in the cold. In line 19 the gap opens and closes for real, far bigger than in life.
- Lines 5 and 18 use the same camera on purpose.
- Sound: her waltz (music box) against his tuba; he plays her waltz badly when he copies the soup. `audio/cues.md` lists every cue.
- Checks: pace PASS, framing 0 FAIL, transitions ok, types clean, shaders 0 errors, every frame builds, mix -14.1 LUFS / -1.2 dBTP. Not rendered here.

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.15; one block)
```
Every night, this old lady boils her money in the soup. It's all in one stone pot, shut with an iron ring. No lock, no keyhole. The best thief in town laughs at her window. [laughs] "Too easy." So he grabs the pot and runs. He pulls. He pulls with his feet. Nothing. He hits it, and the hammer breaks. He saws all night, and the saw loses its teeth. He ties it to two donkeys, and the rope snaps. So he throws it off a cliff. Not a scratch. [shouting] "How does she open this thing?" So he puts it back, hides in her kitchen, and watches. She drops it in the soup, stirs, and waits. Then the ring that beat two donkeys lifts off on her spoon. [excited] "It's the soup! The soup is the key!" So he steals it again and cooks the same soup, carrots and all. Pop! He shoves his whole arm in and grabs the gold. Then the ring drops down over his sleeve. Clink. He pulls. He pulls with his feet. Nothing. You see, it was never the soup. Hot iron grows, cold iron shrinks. It's why a stuck jar lid opens under hot water. Now he knows the trick, but he can't cook his own arm. So he walks back and knocks with the pot. She's already stirring. "Soup?"
```
