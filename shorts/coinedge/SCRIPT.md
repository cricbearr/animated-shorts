# "Why He Wrote on the Edge of Every Coin": draft 4 passes every gate (2026-12-16), waiting for the owner's approval to render the final

- **Type (RETENTION.md §1c):** socks format in a wider world: clever underdog, rival with stakes, real mechanism as the
  twist, one extra beat after the reveal.
- **Title:** Why He Wrote on the Edge of Every Coin (backup: The Boy Who Saved a Town's Money)
- **Description:** Every night, someone shaves a little silver off this town's money. The kid who sweeps the mint has a fix, and everyone laughs at it. #shorts #story #animation
- **Cover:** `thumbnail/cover.png` (SHAVING MONEY?).
- **Voice:** the owner's ElevenLabs take of script v2 (Alex, 1.15x by him); pauses cut to 0.18 s, speed untouched.
- **Length:** 1793 frames = 59.77 s; speech 59.4 s at 3.74 words/s. `pace_check.py coinedge --story`: all PASS (0 gaps over
  0.4 s). Still above the 53 s target: the script has 222 words.
- **Frame 1:** a sneaky thief in a moonlit alley, face in frame, tiny shears already shaving a shiny silver coin; the
  heap of silver dust grows.
- **KC cameo:** KC's face struck on one coin in the shaved pile, f831-876 (27.7-29.2 s, 1.5 s); then the coin topples face down.
- **Loop:** a modern hand flips a ridged coin -> it lands in the thief's fingers -> line 1.

## Facts and sources
- REAL: shaving metal off coin edges ("clipping") was a crime, and reeded edges were introduced to prevent it and
  counterfeiting. (Wikipedia, "Coin edge"; Reader's Digest, "Why coins have ridged edges": a
  clipped edge was smooth rather than milled, so anyone could identify it)
- REAL: "Decus et Tutamen" ("an ornament and a safeguard") was put on the edge of some 17th-century British gold and
  silver coins in response to clipping. (The Royal Mint, "Behind the Design: The Milled Edge Motif")
- REAL: first such coins 1662. (Museums Victoria, item 60600: 1662 crown, edge DECVS ET TVTAMEN; the royal warrant,
  Newton Project MINT00736, asks for "Letters or Graynings" on the edges to prevent clipping)
- REAL: many coins today, like US quarters and dimes, still have reeded edges; pennies and nickels are smooth. The
  last shot must show a ridged coin (our own design, no real currency).
- INVENTED CHARACTERS: the apprentice, the master minter, the mayor, the thief, the baker, the town, the one-week
  deadline. No real people are named or quoted.
- COMIC EXAGGERATION: real silver dust kept its metal value (clippers melted it down); the baker refusing it is a joke.

## Safety (RETENTION.md §7)
- [x] Invented people and town; nothing presented as a real event.
- [x] Family-safe: the thief is comic, no violence, and he loses. Shaving coins is shown as useless.
- [x] No real brands, currency or portraits; nothing off-putting in the first 3 s.

## Lines (v2, 2026-12-16)
1. Every night, someone in this town was making the money smaller.
2. [shouting] "This coin's lighter than yesterday!" the baker yells, and nobody trusts the money.
3. The mayor storms into the mint. [shouting] "Fix it in a week, or I shut you down!"
4. The proud master minter puffs up. "Easy. Thicker coins and more guards!"
5. But the kid who sweeps the floor says, "Let's put letters on the edge."
6. The whole mint cracks up. "Nobody looks at the edge!"
7. That night, the guards march out, and the thief tiptoes right behind them, snipping off their silver buttons.
8. By morning, even the thick coins are shaved.
9. One day left. The kid stamps tiny lines and letters all around every rim.
10. Next day, the thief shaves one and tries to buy bread.
11. The baker just looks at the edge and slides it right back.
12. [excited] You see, a plain edge hides the cut, but a pattern shows it.
13. Shave off one sliver and the lines are gone, like a cookie with a bite missing.
14. Now the thief has a whole sack of coins that can't buy one bun, so he pays with silver dust, and the baker sweeps him out the door.
15. The mayor hands the master minter the broom, and the kid gets the top hat.
16. And that's why the coin in your pocket still has ridges.

## ElevenLabs v3 paste (model Eleven v3, voice Alex, speed 1.15; one block)
```
Every night, someone in this town was making the money smaller. [shouting] "This coin's lighter than yesterday!" the baker yells, and nobody trusts the money. The mayor storms into the mint. [shouting] "Fix it in a week, or I shut you down!" The proud master minter puffs up. "Easy. Thicker coins and more guards!" But the kid who sweeps the floor says, "Let's put letters on the edge." The whole mint cracks up. "Nobody looks at the edge!" That night, the guards march out, and the thief tiptoes right behind them, snipping off their silver buttons. By morning, even the thick coins are shaved. One day left. The kid stamps tiny lines and letters all around every rim. Next day, the thief shaves one and tries to buy bread. The baker just looks at the edge and slides it right back. [excited] You see, a plain edge hides the cut, but a pattern shows it. Shave off one sliver and the lines are gone, like a cookie with a bite missing. Now the thief has a whole sack of coins that can't buy one bun, so he pays with silver dust, and the baker sweeps him out the door. The mayor hands the master minter the broom, and the kid gets the top hat. And that's why the coin in your pocket still has ridges.
```

## Build (composition `CoinedgeShort`, cover still `CoinedgeCover`)
`video/src/videos/coinedge/`: `story.ts` (shots, cameras, timing), `stoon.ts` (own cast, arms and hand props), `coin.ts`
(the 3D hero coin: plain or edged rim with ridges and the letters DO NOT SHAVE THIS COIN, and a real cut-off slice),
`cast.ts` (staging), `world.ts` (sets), `lights.ts` / `grade.ts` (`night` is new here: a clear bright moonlit blue).
Shared rig additions (`video/src/shared/actor/toon.ts`, nothing existing changed): hat `toque`, `noArms`, `over`.

| Shot | Frames | Place | What happens |
|---|---|---|---|
| 1 | 0-102 | alley, night | the thief shaves the coin; the dust heap grows, coins in a row get smaller |
| 2 | 102-226 | bakery | the coin drops on the scale -> close-up of the baker shouting (lip-sync, fist up) -> he waves her coin away |
| 3 | 226-271 | street | the mayor storms into the TOWN MINT |
| 4 | 271-669 | mint | "Fix it in a week" -> the minter puffs up -> THUD, the fat coin -> two guards -> the kid -> "letters on the edge" -> the laugh |
| 5 | 669-831 | street, night | the guards march; the thief creeps up and snips four silver buttons off the back of the rear guard's coat (f773, 786, 800, 815); they ping onto the cobbles, the guards march on |
| 6 | 831-960 | mint | the shaved pile (KC), two ragged coins upright in front, silver dust -> jaw drop -> 1 DAY LEFT -> the kid cranks the machine |
| 7 | 960-991 | die close-up | ridges and letters rolled into the rim |
| 8 | 991-1029 | mint | the kid holds up the finished coin |
| 9 | 1029-1073 | alley, day | the thief shaves one |
| 10 | 1073-1195 | bakery | he strolls in, pays; the baker looks at the edge and slides it back |
| 11 | 1195-1229 | mint | the kid shows both coins; the minter still doubts it, arms crossed |
| 12 | 1229-1295 | macro | the plain rim hides the cut, the patterned rim shows it |
| 13 | 1295-1325 | alley, day | one sliver off |
| 14 | 1325-1409 | macro | the lines are gone -> a cookie, CRUNCH, a bite missing |
| 15 | 1409-1568 | bakery | the sack -> the glass cover over the bun -> he pours out dust -> the broom |
| 16 | 1568-1608 | street | swept out of the door |
| 17 | 1608-1715 | mint | the mayor hands the minter the broom -> the top hat tumbles in (f1668-1688) and lands on the kid, who throws his arms up, the minter sweeps and sulks behind |
| 18 | 1715-1793 | a town today | shops across the road, a bus goes by, a kid flips a ridged coin, which lands where the thief's coin sits in frame 0 |

- **Signs:** TOWN MINT; 100% SILVER; the DAYS LEFT calendar; HONEST WEIGHT / OUR DAILY BREAD; WANTED: COIN THIEF.
- **FX:** sweat, shock lines, anger mark, stars (one each); no word bursts. Caption accent: "pattern".

## Sound
`shorts/coinedge/audio/make_audio.py` (cuts from `node shorts/coinedge/audio/cuts.mjs`) -> mix.wav (59.767 s, -14.1 LUFS,
-1.1 dBTP), stems, cues.md. Tiptoe caper for the thief, a march for the mayor and the minter, a music box for the kid,
a hit on "pattern"; the last bar's pickup lands on the frame-0 hit. No synthesized laughs or voices.

## QA (RETENTION.md §8) for draft 1
- [x] Frame 1: the thief's face and the coin, shears already moving; line 1 is the strange action, no reason given.
- [x] framing_check: 0 FAIL, 43 WARN (tight framing on purpose). Every frame posed in memory without errors; tsc clean.
- [x] 5 hard cuts + 17 crossfades of 6-8 f; night 221 of 1870 f (12 %); <= 2 people large per shot; diagram 2.4 s + 2.4 s.
- [x] 4 FX, 0 word bursts; KC once, 1.4 s; -14 LUFS; loop coin lines up with frame 0.
- [x] Safety ticked above.
- [ ] pace_check: all PASS except the 0.72 s laugh (see Length).
- [ ] motion_check.py and look_check.py on the owner's draft render. Nothing was rendered here: colour, light and motion
      are unjudged until then.

## Draft 2 (owner review of draft 1 + own frame-by-frame review, 2026-12-16)
Draft 1 measured: brightness 143 (pass), dark samples 0 %, motion 2 % static (pass), hard cuts 25 = 0.40 /s (FAIL, limit
0.33). Owner: night doesn't feel like night; the baker's hand looks cut when he slides the coin; low appeal overall.
- **Night:** draft 1's "bright night" (nearly the day curve, to please look_check) is gone: deep-blue light, navy sky with
  stars and a moon, lit windows, lantern halos; signs, cards and coins now darken with the scene too. The alley wall ends
  right of the thief and the march starts left of the mint, so the sky is in both night shots.
- **Cut hands:** loose forearm cards are gone. `limb` (cast.ts) draws a whole arm from the figure's own shoulder to the
  point it works on, in front of everything: the thief's shears, the coin slide, the reach for the bun, the glass cover.
- **Why it looked dull (measured on the render):** every indoor wall is in shade, and the `day` shade factor of 0.33 turned
  the mint's #a9d6de paint into #8ba8b2. Day shade is now 0.72 indoors (0.55 outdoors) and the sun key 1.3 (was 1.58), so
  no more grey walls and no orange burn on lit edges.
- **Faces:** big white eyes with pupils and eight new expressions (scheme, grump, doubt, joy, wow, angry, smug, worry);
  draft 1's thief looked asleep in frame 1. Arms are outlined in the sleeve colour with skin hands (`Outfit.armInk`), the
  baker, mayor and minter have real moustaches (`bushy`), the kid wears a red cap. All opt-in: older outfits draw
  pixel-identical (56 poses compared).
- **Props:** coins are polished metal (matcap) instead of flat grey; the silver dust was black wireframe (ink lines on
  every facet) and is now a shiny mound; the macro has blue rays and gold stacks instead of mustard and brown; the
  edging machine has a bright backdrop and a detailed front; specks, pebbles and dust motes are gone.
- **Staging:** the thief's face stays in frame when the coins shrink; the guards walk in instead of dropping from the air;
  coin, sack and pouch no longer cover faces; the calendar (7 days, then 1) hangs in every mint shot and clears the
  captions; the stray finger on the rim is gone (the kid turns the coin); the ending is a kid of today flipping the coin.
- **Cuts:** the fastest camera glides are longer (18-26 f) and one setup is gone. Whether hard cuts now pass 0.33 /s is only
  measurable on the next render.

## Draft 3 plan (owner review of draft 2 against the §1c hits, 2026-12-16)
Draft 2 measured: brightness 144 and 12 % dark samples (both pass), 5 % near-static (pass), 21 hard cuts = 0.34 /s
(limit 0.33). Keep everything from draft 2 except:
1. **Pace:** 62 s at 3.45 words/s is too slow; new script and take, target about 53 s at 3.8-4.3. Re-time every shot to it.
   The [laughs] tag is dropped (it made the one gap that failed pace_check).
2. **Clear words:** "write on the edge" (heard as "ride") -> "put letters on the edge"; "torn ticket" (heard as "thorn")
   -> "a cookie with a bite missing". The ticket insert is redrawn as a cookie with a bite out of it.
3. **Line 2:** close-up of the baker shouting (lip-sync) at his tipping scale. "You see" is kept for the reveal only.
4. **Line 7, the big failure:** the thief tiptoes behind the marching guards and snips the silver buttons off their coats;
   buttons drop one by one, the guards march on, oblivious.
5. **Line 15, the rival's payoff:** two shots, so there are never more than two people: the mayor hands the minter the
   broom (sulky face), then the top hat lands on the kid (grin), the minter sweeping behind him.
Own review of draft 2, fixed already: the silver dust heap rendered black (its outline shell was inside out); the lantern
halos washed over the guards' faces; a nail head showed above the calendar. To fix in the re-time: the mint stands empty
for about 10 frames before the guards walk in (f455-465).

## Draft 3 (2026-12-16)
All five points above are built, re-timed to the new take. Also changed: the "any shopkeeper" street shot went with its
line; in L12 the kid no longer wears the master's apron and the minter no longer sweeps, so L15 is the first time the
viewer sees the swap; the mint's calendar shows a green tick (FIXED!) in L15; the guards are in frame as soon as their
shot starts; KC is back under 1.5 s (draft 2 held him about 2.4 s). One more cut became a camera move (the kid -> the laugh).
- [x] tsc clean, framing_check 0 FAIL, all 1793 frames posed without errors, rig regression 56 poses unchanged.
- [x] Owner's render measured: brightness 142, dark 14 %, near-static 6 %, median change 20 (all pass); 21 hard cuts = 0.35 /s (FAIL).

## Draft 4 (2026-12-16, from the frame-by-frame review of draft 3 against the recorded channel metrics)
- **L2:** the scale is lower and beside him, so the beam no longer crosses his mouth; a real close-up on the quote; the
  counter sign is smaller and moved left (it was cut off in most bakery shots).
- **L7:** real domed buttons sewn onto the coat (they read as coins floating behind him), four snips over 1.4 s instead of
  three in 0.8 s, both figures whole in frame.
- **L8:** coins with three chunks missing (`cuts` in coin.ts), two of them upright to the lens, a dust heap; the pile sits
  above the captions.
- **L14:** the thief's arm is gone from the bun close-up (its owner was out of frame).
- **L15:** the hat is in the air for 20 f and the grin holds about 0.9 s (was 0.5 s); arms up.
- **L16:** a 3D street (paving, road, HONEST WEIGHT and COIN LAUNDRY shops, tree, lamp post, a passing bus); the coin comes
  toward the lens and the kid cheers.
- **Cuts:** five glides that the gate counted as cuts are 24-30 f long now; the calendar -> crank glide flew through the
  kid's head and is a plain cut.
- **Sound:** re-timed; a deeper music dip under shaved / rim / sweeps / minter / thicker. "rim" is now heard right. Whisper
  still hears "shaped", "sleeps" and "mentor" even with the music 11 dB lower there, so that is the take, not the mix.
- [x] tsc clean, framing_check 0 FAIL, all 1793 frames posed without errors, pace_check all PASS.
- [x] Owner's render measured, all PASS: 16 hard cuts = 0.27 /s, near-static 4 %, median change 21, no frozen runs;
  brightness 141, dark 14 % (night scenes only); -14.1 LUFS.
- Own frame review: no blocking faults. Three small ones fixed after it, for the final: the empty bun stand in the corner of
  the baker's close-up, a lamp post cutting the right edge of the last frames, the sack held in front of the baker's face.
