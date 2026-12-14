# "Why He Runs the AC in Winter": script v1, draft 1 build (2026-12-14)

- **Genre:** everyday-paradox story (socks format), hero vs doubter.
- **Length:** 52.3 s (speech 51.9 s), 180 words, 3.47 words/s.
- **Voice take:** owner's Alex take (sped up by him, 55.1 s raw, no speed change by us). Whisper heard every word ("fog's" fixed
  to "fogs"). Gaps tightened to 0.20 s (0.28 s left it at 53.2 s). pace_check: PASS (51.9 s, 3.47 w/s, 0 gaps > 0.4 s).
- **Captions:** accent "breath" (the reveal word; "snowflake" appears twice).
- **Composition:** AcwinterShort (`video/src/videos/acwinter/`), cover still AcwinterCover.
- **Voice:** ElevenLabs Alex (Upbeat, Energetic and Clear), Eleven v3, speed 1.1-1.15 on elevenlabs.io.
- **Title options:** "Why He Runs the AC in Winter" / "The Winter Button Nobody Presses"
- **Setting:** a chilly, rainy December morning (about 8°, drizzle, no frost), so the AC compressor is allowed to run.
- **Frame 1:** inside the car from the dash: the hero's finger pressing the glowing snowflake button, the windshield
  fogged white, his friend mid-wipe with his sleeve, rain beading outside, breath puffs. Already moving.
- **KC cameo:** under a red umbrella on the sidewalk across the drive, waving then winking, seen out through the
  clearing windshield (POV from between the seats): 20.97-22.27 s (f629-668), 1.3 s.
- **Loop:** the friend pressing the AC himself flows into line 1 ("He turns on the AC in the middle of winter…").
- **Timing (§1):** cold, damp mornings now in the US, UK and north India.

## Facts and sources
- REAL: Winter fog forms on the inside of the glass: warm, humid cabin air (breath) condenses on glass chilled from
  outside. (AAA Club Alliance; Consumer Reports)
- REAL: The AC dehumidifies: water condenses on its cold evaporator and leaves the air, so less moisture is left to fog.
  (Autotrader.ca; Straight Dope / Car Talk explanations)
- REAL: Heater and AC run together in a car: the dried air is then warmed by the heater; defrost mode in most cars
  switches the AC on automatically. (Consumer Reports; NAPA Know How)
- REAL: The water the AC pulls out drains under the car (normal condensate drip). (Jerry)
- REAL: Many systems block the compressor below about 40°F / 4-6°C, so the story is set on a chilly, rainy morning,
  not deep frost. (4 Seasons tech bulletin; owner's manuals quoted on forums; eng-tips)
- INVENTED CHARACTER: the hero, his friend, all lines, the timings.
- Mechanism: breath -> warm wet air -> cold glass -> droplets; AC evaporator pulls the water out, heater warms the dry
  air, the glass clears; the pulled-out water drips under the car. Analogy: a cold glass sweating in summer.

## Safety (RETENTION.md §7)
- [x] Invented people only; no real people, brands or quotes; no car brand shown.
- [x] The only tip (heater + AC for fog) is standard safety advice; nobody drives with a fogged windshield (they're
      parked until it clears).
- [x] Family-safe; nothing off-putting in the first 3 s.

## Lines
1. He turns on the AC in the middle of winter, to clear his foggy windshield.
2. You see, they're late, and his friend thinks he's lost it.
3. [shouting] "It's freezing! We need heat, not ice!"
4. So the friend kills the AC and blasts the heater on full.
5. But the glass fogs right back up, thicker than before.
6. His sleeve just smears it into streaks, and they're getting later.
7. So the hero taps the snowflake again, and the fog shrinks away in seconds.
8. [sarcastic] "Oh sure, the magic snowflake."
9. Then the friend spots water dripping under the car.
10. [shouting] "Your car is leaking! In winter!"
11. You see, that fog is their own breath.
12. Warm, wet air hits the cold glass and turns back into droplets.
13. But the AC doesn't just cool, it pulls the water out of the air.
14. So heater and AC together blow warm, dry air, with nothing left to fog.
15. Like a cold glass sweating in summer, the AC sweats it out.
16. That puddle is the water it squeezed out.
17. So the friend sheepishly reaches over and turns on the AC himself.

## ElevenLabs v3 paste (model Eleven v3, voice Alex; one block)
```
He turns on the AC in the middle of winter, to clear his foggy windshield. You see, they're late, and his friend thinks he's lost it. [shouting] "It's freezing! We need heat, not ice!" So the friend kills the AC and blasts the heater on full. But the glass fogs right back up, thicker than before. His sleeve just smears it into streaks, and they're getting later. So the hero taps the snowflake again, and the fog shrinks away in seconds. [sarcastic] "Oh sure, the magic snowflake." Then the friend spots water dripping under the car. [shouting] "Your car is leaking! In winter!" You see, that fog is their own breath. Warm, wet air hits the cold glass and turns back into droplets. But the AC doesn't just cool, it pulls the water out of the air. So heater and AC together blow warm, dry air, with nothing left to fog. Like a cold glass sweating in summer, the AC sweats it out. That puddle is the water it squeezed out. So the friend sheepishly reaches over and turns on the AC himself.
```

## Build (draft 1)
- **Places:** the car in the driveway on a rainy morning (house with garage behind, street with houses and pines in front;
  `cold` light retuned to a bright overcast), the same car after the rain eases (`day`, L7b on), the A/C box cutaway
  (diagram card on a stage, the two of them tiny at its foot), the defrost vent insert, a sunny summer patio (the
  sweating lemonade glass, 1.9 s). Lighting states: rainy morning, clearing, cutaway, summer.
- **Faces are filmed from outside through the windshield** (the fog is on it); the inserts (A/C panel, dash clock, the
  inside of the glass, the defrost vent, KC's POV) from between the seats; the drips from low under the front bumper.
- **The windshield is a live fog sheet** (`stoon.fogSheet`): the clear band rising from the defroster (L1, L7), the
  fog rolling back thicker with drips (L5), the sleeve arc smeared into streaks (L6), breath blooms (L11), fog creeping
  in from the edges (L16), the whoosh off at the payoff (L17); rain beads on the outside throughout.
- **Story beats added in the picture:** the hero smugly taps the A/C off in L16 (so the friend can turn it on himself
  in L17); the friend rolls his window down to lean out in L9-L10.
- **Cast:** hero (driver, red puffer, dark hair), friend (passenger, tall, mustard hoodie, blue cap), both seated
  (rise mode, pose 0); the friend speaks the three quoted lines (lip-sync, gestures on the stressed words).
- **Camera:** 17 hard cuts (inside <-> outside the car can't glide), 6 crossfades at place / light changes, the rest
  glides and slow pushes. framing_check: 0 FAIL, 18 WARN (deliberate push-ins; tele lens on the face close-ups).

## Shot list (story.ts SETUPS)
- L1: two-shot through the fogged glass (friend wiping with his sleeve, hero reaching for the dash, breath) -> A/C
  panel insert, his finger on the snowflake (it lights up) -> the car in the rainy driveway -> two-shot, the clear band
  rising.
- L2: dash clock 8:58 -> 8:59 (sticky note WORK 9:00!) -> friend CU (tele through the glass), shivering, staring.
- L3: friend CU "It's freezing!" (both arms up) -> two-shot "We need heat, not ice!" (points, wags; anger mark).
- L4: panel insert, his slap kills the A/C -> his hand cranks the temperature dial to the red -> two-shot: heat
  shimmer from the vent, the friend basks, the hero facepalms.
- L5: push-in, the fog rolls back over the clear band, thicker, drips running.
- L6: friend medium, the sleeve arc smearing into streaks (sweat) -> dash clock 9:00 -> 9:01.
- L7: panel insert, the hero's finger taps the snowflake -> (crossfade, the light lifts) two-shot as the fog shrinks
  away from the bottom up (hero grin + sparkle, friend's jaw drop) -> POV out of the clearing glass: KC.
- L8: friend CU "Oh sure, the magic snowflake." (shrug, palm) -> two-shot, the hero smirks.
- L9: front-left low: the window rolls down, he leans out (shock) -> under the car: the drip into the puddle (DRIP!).
- L10: friend CU leaning out "Your car is leaking! In winter!" -> through the window: the hero shrugs.
- L11: two-shot, both exhale; the puffs hit the glass and bloom into fog patches that fade.
- L12: the inside of the glass: a warm puff carrying water dots flattens on the cold glass, droplets bead, one runs down.
- L13: the A/C box cutaway: wet air (blue dots) through the cold coil, water beads and drips out of the DRAIN, then
  the heater core, the vent up to the glass -> push onto the coil dripping.
- L14: the defrost vent blowing warm shimmer up the clear glass -> two-shot, nothing left to fog.
- L15: the sweating lemonade glass in summer -> the coil sweating, drips (cutaway visit 2).
- L16: the puddle under the car -> two-shot: the hero smugly taps the A/C off, the fog creeps in from the edges.
- L17: panel insert, the friend's finger presses the snowflake -> payoff two-shot: the fog whooshes off, the wipers
  sweep, the friend's sheepish smile, the hero's grin -> loops into L1.

## Emotion FX (<= 4) and text
- FX: anger mark (friend, L3), sweat (friend, L6), sparkle (hero, L7), shock lines (friend, L9). One word burst: DRIP!
- In-world text: the A/C button label, the dash clock (8:58 / 8:59 / 9:00 / 9:01), the sticky note WORK 9:00!, the
  FOGGY number plate, the COLD / HEAT / DRAIN labels on the cutaway.

## Sound
`shorts/acwinter/audio/make_audio.py` (cuts from `node shorts/acwinter/audio/cuts.mjs`) -> mix.wav (52.267 s, -14.0 LUFS,
-1.2 dBTP), stems, cues.md. Cosy F-major music box for the hero, a sneaky A-minor caper for the friend, cold glassy
tones as the fog rolls back and for the breath on the glass, a bright C-major bounce when it clears; the last bar's
pickup lands on the frame-0 hit. SFX: rain on the roof (a drizzle later), sleeve squeaks on glass, teeth chattering,
button clicks, the A/C hum, the slap, the dial ratchet, the heater roar, fog crackle, clock beeps, the window motor,
drips plinking into the puddle, breath puffs, the cutaway's fan, ice in the lemonade, birds, wipers, the fog whoosh.

## QA (RETENTION.md §8) for draft 1
- [x] pace_check PASS: 51.9 s, 3.47 w/s, 0 gaps > 0.4 s.
- [x] Frame 1: both faces through the fogged glass, the friend already wiping; line 1 is the action (no outcome);
      first doubter line by ~4 s; nothing off-putting; the payoff (the friend turning it on) loops into "He turns on the AC".
- [x] KC once, 20.97-22.27 s, 1.3 s.
- [x] One hero + one doubter; 3 quoted lines; mechanism only in L11-L15 (glass macro, cutaway, vent, analogy).
- [x] Hard cuts 17 (= 1 per 3.1 s), 6 crossfades; framing_check 0 FAIL.
- [ ] motion_check.py and look_check.py on the owner's draft render.
- [x] <= 4 FX, 1 word burst, >= 2 text gags, 5 places / 4 lighting states; captions at 70 %, 1 accent; -14 LUFS.
- [x] Safety (§7) ticked above.

## Draft 2 (owner review of draft 1, 2026-12-14)
Owner: the animation looked plain; make the car look more real and more detailed; frame 1 not acceptable; the car mint
green (our own design, not a copy of any film car).
- **New detailed car** (`video/src/videos/acwinter/car.ts`): a side-profile body with rounded edges and real wheel arches,
  glossy mint-green paint with a white roof; shoulder crease, door shut lines, chrome beltline, black cladding and arch
  flares, handles, repeaters, fuel flap; curved A-pillars, black B-pillars, roof rails, fin, spoiler; honeycomb grille
  with a badge, swept headlights with LED brows, fog lamps, intake, skid plate, plates; five-spoke alloys over discs and
  red calipers; inside a two-tone dash with an instrument hood, centre screen, round vents, the defrost vent, bolstered
  seats with inserts and headrests on posts, door trims, headliner, visors, the mirror and a swinging pine freshener.
- **Frame 1:** the hero close (head ~18 % of the height) through his hand-wiped peephole in the fog, reaching for the
  dash; breath puffs.
- **Fog:** smooth condensation (no more blocks), fine beads, drips, rain drops, a black frit border; the wiped patches
  line up with where each face shows from that camera; a mostly fogged windshield now hides the seat outlines behind it.
- **Two-shots from 3/4 angles** (az ±30) with less hood in frame; hedges in front of the car removed (one covered the
  L9 shot); the house got garage-door windows, twin wall lamps, bins, a bicycle, potted plants, a number plaque, a mat;
  winter-dull lawn; the steering wheel lowered clear of the hero's chin.

## Draft 3 (own review of draft 2, 2026-12-14)
- Face close-ups through the glass cut the friend's cap (the CU box assumed a 0.26 m head; the rig's heads are ~0.48 m
  with hair or cap): box resized, the heads now sit whole in frame.
- Frame 1 is now the 3/4 two-shot from the hero's side (the draft-2 "foggy" composition, closer): the hero near in his
  peephole, the friend behind wiping, rain on the glass. Draft 2's single CU was blurry and lost the friend.
- Wipers shorter (they hung past the glass edge) and the payoff sweep smaller (blades crossed both faces).
- Side and rear glass get a light tint and a stronger glare, so the car no longer reads as doorless from the side.
- The inside-of-the-glass macro now shows the rainy street out of focus behind real-looking condensation droplets.

## Draft 4 (owner review of draft 3 + own review, 2026-12-14)
- The clock inserts showed the centre screen over a green slab: the lower body was one solid extrusion whose top (at
  bonnet height) ran through the cabin and buried the clock. The body is now a front block, a rear block, two door
  slabs and a floor (hollow cabin); door trims moved onto the slabs' inner faces.
- The friend leaning out of the window came out through the closed door: the card now leans only 21 degrees from a base
  just inside the door, so his head and shoulders come out of the window and the rest stays behind the door panel.
- Own review: the summer parasol pole went through the lemonade glass (glass moved off-centre); the vent insert's centre
  screen hid the defrost vent (camera moved to the driver's side of the vent); the cutaway wide left the diagram small
  (tighter); the "Oh sure" close-up no longer drifts the friend's face out of frame.

## Draft 5 / final (owner review of draft 4, 2026-12-14)
- Owner: looks good; the hands reaching for the A/C and the heater looked like separate floating sticks. They are now
  whole forearms (`stoon.reachArm`): the sleeve runs off the frame edge (the hero's quilted red puffer from the lower
  left, the friend's mustard hoodie from the lower right), a cuff, the wrist, a hand with curled fingers, knuckle
  creases, a tucked thumb and the index finger out (or a fist round the dial knob), sized to the panel.
- Own review of draft 4: the clock inserts, the window lean, the summer glass and the vent insert all read correctly.
- The detail rules learned on this short are in RETENTION.md §4g (and CLAUDE.md).
