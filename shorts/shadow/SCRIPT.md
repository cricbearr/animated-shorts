# "Lies Make Your Shadow Grow": rule-world script v1 (2026-12-10)

- **Lane:** B, the rule-world recipe (skill/RULE_WORLD.md, RETENTION.md §1a as of 2026-12-10). Test A: English only,
  "this building", a visible-mark rule, a first-person underdog narrator, a family heart, an emotional twist.
- **Rule:** In this building, every lie you tell makes your shadow grow.
- **Length target:** about 50 s, about 190 words at 3.8 words/s (v1 has 194).
- **Voice:** the owner's take, ElevenLabs "KC Narrator" (stability 45 / similarity 75, v4, 2026-12-10), `voice/take.mp3`.
  Gaps tightened to 0.28 s: 50.3 s of speech, 3.86 words/s, 0 gaps > 0.4 s (pace_check PASS).
- **Title (= the rule):** "Lies Make Your Shadow Grow" (alt: "In This Building, Lies Grow Your Shadow")
- **Frame 1 (§0):** night stairwell, one bulb. Dad climbs the stairs with grocery bags while his shadow, ten times too
  big, spills up the whole wall and over the ceiling; two neighbours freeze in their doorways, staring. Already moving.
- **KC cameo (§4b):** peeks out from behind the NO FIBBING ON THE STAIRS sign as dad walks in (L6), grins then winks: 16.2-17.4 s (1.13 s).
- **Set:** the shared society set renamed "this building": no gate board in frame, English signs only, no ₹, no Hindi.
  New: one small apartment interior (dinner table, kitchen door, one hanging lamp) for lines 9–16.
- **Loop:** the last line ("…my shadow grew too.") flows into line 1 ("In this building, every lie you tell…").

## Facts and sources
- FICTION: the whole story, the rule, the building, every character and line. No real people, places or brands.
- No real-world claim is made, so no sources are needed.

## Safety (RETENTION.md §7)
- [x] Invented people only; no names of real people, brands or quotes.
- [x] Family-safe. The family going without is shown gently (an empty plate, a smile); nobody is mocked for being poor.
  The comedy is on the gossiping neighbours.
- [x] Nothing off-putting in the first 3 s; shadows are eerie-fun, never scary.

## Lines (for the owner's ElevenLabs take)
1. In this building, every lie you tell makes your shadow grow.
2. A tiny fib, and it stretches past your shoes.
3. A big one, and it swallows the whole staircase.
4. The lady in 4B told my mom she loved her cooking, and her shadow knocked over a plant.
5. The landlord checks shadows at the door, and kids get grounded with a measuring tape.
6. And then there's my dad. His shadow is the biggest in the building.
7. Every night it climbs the stairs before he does. [sarcastic] "Here comes the biggest liar in the building!"
8. At school, it's worse. [shouting] "Hey, shadow boy! What did your dad lie about today?"
9. So one night, I hid under the kitchen table to catch him.
10. Mom set down three plates, rice for me, rice for my sister, and one empty plate.
11. Dad smiled at us and said the same thing he said every night. "I already ate."
12. And his shadow grew over the whole wall.
13. He never ate. Not once.
14. Every bite he skipped went onto our plates.
15. So tonight, I pushed my plate across the table and said, "I'm full, Dad."
16. And for the first time, my shadow grew too.

## Shot sketch (a new picture every ~1 s; faces above the caption band; framing_check 0 FAIL)
- **L1–3:**
  - Frame 1 as above → shoes CU with a small shadow stretching past them on "fib"
  - the staircase swallowed in black on "big one", a resident tiptoeing around it
- **L4:** 4B doorway: lady beaming at mom with a casserole; her shadow lunges and knocks a potted plant off the rail (crash SFX, shock lines).
- **L5:**
  - the landlord at the entrance with a clipboard and tape measure on a shadow
  - a kid sulking on a step, a parent measuring his shadow
  - Sign gag: "SHADOW LIMIT 2 M", "NO FIBBING IN THE LOBBY".
- **L6–7:**
  - the dad's giant shadow sliding up the stairwell wall ahead of him
  - two neighbours whispering behind a door chain (two-shot)
  - the dad's tired smile with grocery bags
- **L8:** (built at a SCHOOL BUS stop in the courtyard: the set has no school)
  - kids in uniform pointing and laughing
  - the narrator's small face, sweat drop
  - his own tiny normal shadow
- **L9–10:** apartment interior: the kid sliding under the table, eye-level CU between chair legs; mom setting three plates, the third empty.
- **L11–12:** Dad CU, gentle smile on "I already ate"; the hanging lamp swings and his shadow rises over the whole wall and ceiling (slow, warm, the biggest motion so far).
- **L13–14:** insert of Dad's hand sliding his portion onto the kids' plates when they look away; the kid's eyes welling (tears FX).
- **L15–16:**
  - the kid pushes his plate across
  - Dad looks up
  - the kid's shadow stretches up the wall next to Dad's, both shadows side by side, still growing as the video ends (no fade, loop)

## Build notes (2026-12-10)
- Places: night stairwell (L1-L3, L6-L7), back gallery 4B (L4, day), landlord's office door (L5, day), school-bus stop
  (L8, day), the family flat at night (L9-L16). Signs (5): 4B door plate, SHADOW LIMIT 2 METRES, NO FIBBING ON THE STAIRS,
  LANDLORD, SCHOOL BUS.
- L4: the plant sits on a wall bracket (not the railing) so the wall shadow can knock it; it falls over the railing.
- L14: dad spoons rice from the pot onto the sister's and the kid's plates while the sister looks away.
- Emotion FX: shock, sweat, sparkle, anger, question, tears (x2), whistle face. Captions accent: grow, biggest, liar,
  empty, ate, too.
- QA (no render): pace_check PASS; framing_check 0 FAIL (11 WARN, wide shadow boxes); stage() run over every frame and
  every card drawn headless without errors; hard cuts 12 in 50.6 s; mix -14.2 LUFS, -1.2 dBTP.
  motion_check.py: pending on the owner's draft render.
