# "Never Lend Anything in This Society": script v1 (for approval), 2026-12-09

- **Lane (RETENTION.md §1a):** B, the strange-rule society. First Lane B short; builds the shared Golmaal Dham set and
  the first three cast members on `video/src/shared/actor`.
- **Rule:** In this society, anything you borrow comes back multiplied.
- **Language:** Hinglish test 1: English narration, Hindi only in the four quoted taunts (2–5 words, Roman script).
- **Voice:** owner's take in ElevenLabs Alex (v4, speed 1.12, stability 50 / similarity 75), 59.0 s raw. Whisper
  skipped all four Hindi taunts and heard "schemer" as "skimmer" twice: the Hindi words were placed by hand from the
  waveform energy, "skimmer" fixed to "schemer", "200" split into "Two hundred". The take was too slow (56.0 s,
  3.30 w/s after tightening), so `atempo=1.06` (word times scaled exactly, not re-transcribed: Whisper drops long
  stretches of the tightened file) + gaps to 0.20 s (`tighten_gaps.py borrow --max 0.2`). The [laughs] before
  "Two hundred" is cut by the gap tightening. pace_check: 51.6 s, 3.59 w/s, 0 gaps > 0.4 s: PASS.
  Files: `voice/take.mp3` (owner), `voice_orig.wav` (lead/tail, before atempo), `voice.wav` + `words.json` (final).
- **Length:** 185 words, 53.5 s file (51.6 s speech).
- **Title options:** "Never Lend Anything in This Society" / "The Society Where Loans Come Back Double"
- **Frame 1:** the schemer hands a cup of sugar out of his door; a giant sugar sack bursts back through it and knocks him
  onto his back, grinning, sugar spraying, already moving. The rule is on screen before line 1 lands.
- **KC cameo:** rides pillion on one of the twelve returning scooters (L8, ~25 s), `wave` pose, grin, ≤ 1.2 s.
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
