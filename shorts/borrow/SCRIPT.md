# "Never Lend Anything in This Society": script v1 (approved), draft 1 build, 2026-12-09

- **Lane (RETENTION.md §1a):** B, the strange-rule society. First Lane B short; builds the shared Golmaal Dham set and
  the first three cast members on `video/src/shared/actor`.
- **Rule:** In this society, anything you borrow comes back multiplied.
- **Language:** Hinglish test 1: English narration, Hindi only in the four quoted taunts (2–5 words, Roman script).
- **Voice:** owner's take in ElevenLabs Alex (v4, speed 1.12 set by the owner, stability 50 / similarity 75), 59.0 s raw.
  No speed change by us (owner's rule): only the pauses were cut (`tighten_gaps.py borrow --max 0.2`). Whisper skipped
  all four Hindi taunts and heard "schemer" as "skimmer" twice: the Hindi words were placed by hand from the waveform
  energy, "skimmer" fixed to "schemer", "200" split into "Two hundred". The [laughs] before "Two hundred" is cut by the
  gap tightening. pace_check: 54.4 s, 3.40 w/s, 0 gaps > 0.4 s (length over the 52 s gate; accepted, no speed-up).
  Files: `voice/take.mp3` (owner), `voice_orig.wav` (lead/tail added), `voice.wav` + `words.json` (final).
- **Length:** 185 words, 56.4 s file (54.4 s speech).
- **Title options:** "Never Lend Anything in This Society" / "The Society Where Loans Come Back Double"
- **Frame 1:** the schemer hands a cup of sugar out of his door; a giant sugar sack bursts back through it and knocks him
  onto his back, grinning, sugar spraying, already moving. The rule is on screen before line 1 lands.
- **KC cameo:** rides pillion on scooter 5 of the twelve going up the stairs (L8), `wave` pose, grin: f895-929 (29.8-31.0 s), 1.13 s.
- **Ending:** at the gate (the story calls for it): the schemer bolts out under the GOLMAAL DHAM SOCIETY board with
  200 neighbours behind him; the last line flows into line 1.

## Cast (original designs, names never spoken)
- **Hero, the jugaadu schemer** ("Jugnu"): skinny, tall quiff, loud printed half-shirt, a pen behind the ear. Taunt: "Le lo, sab le lo!"
- **Doubter, the society secretary** ("Saxena-ji"): round, rule-book under one arm, whistle on a cord, vest over kurta.
  Taunts: "Lending band! Bilkul band!" / "Ek aur udhaar, aur tum bahar!"
- **The kanjoos shopkeeper** ("Lala"): one line only: "Mera galla khaali!"
- Design guard: stock colony types only; no face, costume, name or catchphrase from any TV show.

## Facts
- FICTION: the whole short (rule, people, events). No claim that it really happened.

## Safety (RETENTION.md §7)
- [x] Invented people and place only; no real people, brands or quotes.
- [x] Family-safe: the slap is a cartoon tap with a star burst; the payoff is a comic chase, nobody gets hit on screen.
- [x] Taunts are teasing, no abuse; no stereotype jokes.
- [x] Nothing off-putting in the first 3 s.

## Lines
1. In this society, anything you borrow comes back multiplied.
2. You see, the schemer upstairs just found the loophole, and the secretary has found him.
3. He lends the stingy shopkeeper one rupee, and a hundred rupees rain back on his head.
4. The shopkeeper clutches his cash box, [shouting] "Mera galla khaali!"
5. Then he lends one plastic chair, and forty chairs come stacking up his balcony.
6. So the secretary nails a notice to every door, [shouting] "Lending band! Bilkul band!"
7. But the schemer just lends louder, [excited] "Le lo, sab le lo!"
8. He lends his rusty scooter, and twelve scooters come honking up the stairs.
9. He lends one balloon, and a thousand balloons lift the water tank off the roof.
10. The secretary goes purple and grabs him by the collar, [shouting] "Ek aur udhaar, aur tum bahar!"
11. So the schemer smiles, leans in, and lends the secretary one slap.
12. Then every door in the society bursts open at once.
13. [laughs] Two hundred neighbours come running, every one of them here to return it.
14. He sprints out through the gate with the whole society right behind him,
15. all of them shouting the rule.

(15 → 1 loop: "…shouting the rule." / "In this society, anything you borrow comes back multiplied.")

## Beat map (RETENTION.md §2 / §1a)
- Hook (0–2.5 s): L1, rule shown in frame 1.
- Stakes + doubter by ~6 s: L2.
- Escalation (6–34 s): L3–L9, rupee → chair → ban → scooter → balloons/water tank; quoted lines L4, L6, L7, L10.
- Turn (34–38 s): L10–L11, the threat, then the slap.
- Rule bites back (38–47 s): L12–L15, the society returns it; chase out of the gate (biggest motion, last 3 s).

## ElevenLabs v3 paste (model Eleven v3, voice Alex; one block)
```
In this society, anything you borrow comes back multiplied. You see, the schemer upstairs just found the loophole, and the secretary has found him. He lends the stingy shopkeeper one rupee, and a hundred rupees rain back on his head. The shopkeeper clutches his cash box, [shouting] "Mera galla khaali!" Then he lends one plastic chair, and forty chairs come stacking up his balcony. So the secretary nails a notice to every door, [shouting] "Lending band! Bilkul band!" But the schemer just lends louder, [excited] "Le lo, sab le lo!" He lends his rusty scooter, and twelve scooters come honking up the stairs. He lends one balloon, and a thousand balloons lift the water tank off the roof. The secretary goes purple and grabs him by the collar, [shouting] "Ek aur udhaar, aur tum bahar!" So the schemer smiles, leans in, and lends the secretary one slap. Then every door in the society bursts open at once. [laughs] Two hundred neighbours come running, every one of them here to return it. He sprints out through the gate with the whole society right behind him, all of them shouting the rule.
```

## Cast build (2026-12-09)
- `video/src/shared/society/cast.ts`: SCHEMER, SECRETARY, SHOPKEEPER (outfit + seed + catchphrase), shared by every Lane B short.
- New rig options in `video/src/shared/actor/toon.ts` (all optional, older shorts unchanged): builds `tall` / `lean`;
  hats `quiff` / `bald`; outfit `print`, `vest`, `skirt` (kurta hem / lungi), `sleeve` (short / none), `noButtons`,
  `whistle`, `glasses`, `pen`, `gamchha`; prop `book`. Fix: a held prop is drawn only by the hand that holds it (a
  gesturing front arm used to draw a second copy).
- `ActingTest` now plays the three of them (walk, idle, rise, the secretary's line + wag, the schemer's reply, the
  shopkeeper's line + facepalm, run). Design sheet: `video/scripts/cast_sheet.ts`.
- Limit: rise mode has no prop, so the secretary's rule book appears only in standing shots.

## Build (draft 1)
- **Composition:** BorrowShort (`video/src/videos/borrow/`, copied from socks), cover still BorrowCover. 1643 f (54.77 s).
- **The shared set:** `layout.ts` (numbers) + `society.ts` (geometry), Golmaal Dham Society, built to be copied unchanged by
  the next Lane B shorts: paved courtyard, G+2 block on three sides (peach back, mint left, butter right, maroon dado),
  open galleries with green railings, 40 hinged doors (every one can burst open), windows with grills, clothes lines,
  AC boxes, potted plants, the kirana shop (counter, jars, shelves, sacks, rolled shutter), the secretary's office
  (plate + notice board + bench), the outside staircase, the tea stall, a neem tree, cycles, the roof water tank (its
  own group), the compound wall with the gate and the curved board, the street, houses across it and a skyline of
  flats beyond the roofs. Look v2 painters on every near surface (plasterWall, pavingRelief, woodPanel, metalPlate,
  brickRelief, asphaltRelief); bevelled frames, sills, steps, counter, railings.
- **Cast:** the shared rig (`video/src/shared/actor/`) through `toon.ts` (re-export); `cast.ts` gives every card the
  layered idle, lip-sync on the four quoted lines (`beats.ts` MERA / LENDING / LELO / EKAUR from words.json), a gesture on
  every quoted line (gestureK onto the stressed word), gait() for walks and runs (planted feet), the fall in-between when
  the sack knocks him onto it. Neighbours: `stoon.ts` neighbour(v), the aunty, the uncle, the kid.
- **Camera:** 6 places in one continuous set; 8 hard cuts (f471, 593, 722, 822, 1044, 1188, 1308, 1395) + 3 crossfades
  (8 f at f235, 929, 1499); everything else is glides (14-26 f), cranes, push-ins, orbits and a follow of the sprint.
- **Day sun** per shot az 40-62 / el 32-40 (side-back), cast shadows on.

## Shot list (story.ts SETUPS)
- L1 (f0): at his door on the gallery, the steel cup already sliding out; a hand from next door takes it; the next door
  bursts, the sack flies along the gallery and slams into him (sugar spray, burst, stars); fall in-between onto the sack.
- L2: CU grin; the light bulb on "loophole"; crane down past the railing to the secretary in the courtyard, glaring up,
  pointing (anger mark) on "found him".
- L3 (crossfade): the kirana counter; the rupee spins onto the counter; the cash box springs open; a hundred coins rain on him.
- L4: shopkeeper MS, arms crossed over the empty box; CU "Mera galla khaali!" with a facepalm (sweat, shock lines); NO CREDIT sign.
- L5 (cut): one red chair to the aunty at her door; forty fly up and stack on his gallery (crane up the tower).
- L6 (cut): THOK THOK THOK, notices pop onto five doors (wide); he strides out; CU "Lending band!" (point) / MS "Bilkul band!" (wag), steam.
- L7 (cut): on his gallery, the chair tower behind; CU "Le lo, sab le lo!" (shrug then arms up); neighbours peek over the railings.
- L8 (cut): the rusty scooter to the uncle at the stair foot; twelve scooters honk up the stairs (PEEP / POM POM), KC pillion on
  scooter 5, LIFT OUT OF ORDER sign; they spill onto the gallery.
- L9 (crossfade): one balloon for the kid; POP, a thousand stream up to the roof; crane up: the cloud lifts the water tank, water spills.
- L10 (cut): secretary CU turns purple (steam, anger); grabs his collar (he goes up on his toes, sweat); "Ek aur udhaar,
  aur tum bahar!" pointing out.
- L11 (cut): a slow smile, he leans in, SLAP (a cartoon tap, burst, stars, the secretary dazed).
- L12 (cut): wide, low: every door bursts open in a ripple, heads in every doorway (BANG!); the left wing.
- L13 (cut): the crowd pours out of the ground-floor doors and down the stairs; his CU, shock + sweat.
- L14-L15 (crossfade): he sprints at the lens through the gate (the board in frame ~0.5 s), then right along the street
  with the whole society behind him, dust (the biggest motion in the last 3 s); loops into the rule.

## Emotion FX (>= 4)
stars, sparkle, light bulb, anger mark, steam, sweat, shock lines; bursts and word bursts (THOK!, PEEP!, POM POM!, SLAP!, BANG!).

## In-world text gags (>= 2; 4 sign setups)
NOTICE: NO LENDING – SECRETARY (on five doors), NO CREDIT TODAY / CREDIT TOMORROW (kirana), LIFT OUT OF ORDER (the stair
the scooters climb), the GOLMAAL DHAM SOCIETY board over the gate (L14 only). Set dressing: KIRANA STORE, SECRETARY, SUGAR on the sack.

## Sound
`shorts/borrow/audio/make_audio.py` (cuts from `node shorts/borrow/audio/cuts.mjs`) -> mix.wav (54.767 s, -14.0 LUFS,
-1.18 dBTP), stems, cues.md. Score at 112 bpm: a bouncy D-major colony tune for the scheme, a creeping B-minor theme
whenever the secretary steps in, a chase over the last lines whose pickup lands on the frame-0 hit. SFX on every gag; no
synthesized laughing.

## QA (RETENTION.md §8) for draft 1
- [ ] pace_check: 54.4 s, 3.40 w/s, 0 gaps > 0.4 s: length over the 52 s gate (owner's rule: no speed change by us).
- [x] Frame 1: his face + the cup going out, already moving; the sack lands by 2.6 s; line 1 is the rule; the secretary
      by 6.4 s; nothing off-putting; the chase loops into the rule.
- [x] KC once, 29.8-31.0 s, 1.13 s.
- [x] One hero + one doubter (the shopkeeper has one line); four quoted lines; ends on the payoff (the chase).
- [x] Hard cuts 8 (<= 1 per 3 s); framing_check 0 FAIL, 12 WARN (push-ins and wide crowd frames).
- [x] Sight-line check (`video/scripts/sightline_check.ts`, no rendering): no camera inside a block or under the floor; the
      only hits are the gallery railing in front of the chair tower, the counter top in front of the shopkeeper's waist
      and a street lamp for one frame.
- [ ] motion_check.py on the owner's draft render (near-static <= 25 %, median change >= 14, no frozen run).
- [x] >= 4 FX, >= 2 text gags, 6 places; captions generated (40 -> forty, 12 -> twelve; accent: multiplied, a thousand, slap); -14 LUFS.
- [x] §4d: walks and runs on gait() (planted feet); the sit/fall changes go through the rig's fall drawing; lip-sync on
      every quoted line; neutral default face; a gesture on every quoted line; layered idle, no card sway.
- [x] Safety (§7) ticked above.

## Draft 2 (owner review of draft 1, 2026-12-09)
Draft 1 motion_check: near-static 12 %, median change 17, 16 cuts (PASS); one frozen run 12.75-14.0 s (FAIL).
- **Sound:** no crowd voices at the end (the L13 shout and the chase voices are gone, the ending street bed has no
  chatter, the L10-L13 bed's chatter is down); running feet, the gate clang and the music stay. A ting on the wink.
- **The slap is a cheeky joke:** new rig expressions `sly` (half-lidded, one brow up, smirk) and `wink`. He smirks on
  "smiles", winks and leans in on "leans", the tap lands on the cheek (they stand 0.68 m apart now, palm to cheek), then he
  grins. The secretary is stunned (eyes pop, head knocked aside, a red cheek mark), then on "Then every door..." a slow
  evil grin spreads (sparkle): he has borrowed a slap, and it goes back multiplied. He leads the chase grinning.
- **Fewer moving black lines:** railing bars and top rails, window grills, the stair handrail, posts and nosing, clothes
  lines and clothes, pipes and the gate bars are on the NOINK layer (no world ink); big shapes keep their outlines.
- **Reframes:** frame 1 close (his face and the cup big); sitting on the sack and the bulb seen along the gallery (no
  railing across him, head not cut); the crane ends on the gallery looking down at the secretary (his CU from above, no
  gate behind him); a bigger coin; the counter lowered to 0.88 m and the shopkeeper's MS from above it, the cash box held
  in front of him, trembling, with a slow orbit (the frozen run); the aunty's bush moved; the notice CU (readable), then a
  glide along the doors; the scooter handover moved clear of the tea stall; the tree moved out of the stair camera's path
  (the orange blur at 29 s); a tight collar two-shot; every door bursting from inside the courtyard with the pair in
  front (no empty road); the crowd shot from inside the gate (no flying through the pillar); the ending: the chase
  coming at a low lens along the street, 36 runners, the lime lawn replaced with paving.
- **Gate board on screen:** 0.93 s (was ~4 s). Checks: tsc clean, framing_check 0 FAIL / 12 WARN, sight-line check (now
  also near-lens geometry and the board time): the only hit left is the kirana counter in front of the shopkeeper shots.

## Draft 3 (owner check of draft 2, 2026-12-09)
Draft 2 motion_check: near-static 15 %, median change 15, 15 cuts, no frozen run: PASS.
- The scooter handover: the uncle stands beside him (not in front); the stairs shot's lens raised (no bright empty floor).
- The crowd shot from the front-left corner (the tea stall awning was a blob at the lens; the gate pillar was in the way).
- The ending: a lower, closer lens straight down the street ahead of the runners (no white pavement in the lower half,
  the board out of frame).
- The cash box redrawn as a red tin galla with a yellow rim and a hasp (the grey box read as a laptop).
- Checks: framing_check 0 FAIL / 12 WARN; sight-line check: only the kirana counter in front of the shopkeeper; gate board 0.97 s.
