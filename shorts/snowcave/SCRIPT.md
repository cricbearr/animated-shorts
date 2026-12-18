# "Why He Dug Into the Snow to Stay Warm": draft 2 built (2026-12-18), waiting for the owner's draft render

- **Type (RETENTION.md §1c):** story lane in a wider world (a mountain in a blizzard): clever underdog (the guide),
  rival with stakes (the rich climber, -30 night, no rescue till morning), real mechanism, extra beat after the
  reveal ("Rent's due"), which loops into line 1. v2 (owner): comment-hook line dropped as extra.
- **Title:** Why He Dug Into the Snow to Stay Warm
- **Voice:** the owner's ElevenLabs take (Alex, 1.15x by him), with the alt last line "Next winter, the rich man is the
  first one digging." (that line is in the take, so it is the ending); pauses cut to 0.18 s, speed untouched.
- **Length:** 1720 frames = 57.33 s; speech 56.7 s, 198 words at 3.49 words/s. `pace_check.py snowcave --story`: all PASS
  (0 gaps over 0.4 s). Whisper skipped 20-41 s in one pass (re-run on that stretch) and heard "guide" as "guy" once (L9):
  captions use the script's words.
- **Frame 1:** the guide mid-dig, snow flying off his shovel into the drift, blizzard streaks; the rich man's glowing
  tent behind him, laughing.
- **Planted clue:** the guide pokes a small hole in the cave roof (line 4), explained only in line 12.
- **KC cameo:** KC flies the rescue helicopter (in the cockpit bubble: shocked fighting the gusts, then grinning and
  waving as he turns back), f575-616 (19.2-20.5 s, 1.4 s).
- **Loop:** next winter the rich man digs at the drift, and the last 30 frames glide to frame 0's exact framing (the guide
  digging) -> line 1.

## Facts and sources
- REAL: snow is mostly trapped air (fresh snow ~90-95 % air), which makes it a good insulator.
  Post-Journal, "Climb under a blanket of snow to keep warm" (2015); Wikipedia "Igloo effect".
- REAL: a properly made snow cave can be 0 °C (32 °F) or warmer inside even at -40 outside.
  Wikipedia "Snow cave"; Mother Earth News (snow caves); Gizmodo "How to build a snow shelter".
- REAL: snow caves need a small vent hole in the roof for fresh air. Popular Science / Outdoor Life (winter shelters);
  Gizmodo; Wikipedia "Snow cave" (air hole through the roof).
- INVENTED CHARACTERS: the guide, the rich climber, the tent, the price, the heater, the mountain.

## Safety (RETENTION.md §7)
- [x] Invented people and place; nothing presented as a real event. "Everest" is only the tent's brag, no brand.
- [x] Family-safe: the rich man is comic, cold and humbled, not hurt; the guide lets him in.
- [x] Not a kids' stunt: an adult mountain guide with a shovel in a mountain storm (snow forts can collapse on
      children; keep him clearly a pro, with gear, on a mountain, never a backyard).
- [x] No heater-in-tent advice: the heater only fails; nothing shows a flame inside the tent.
- [x] Nothing off-putting in the first 3 s.

## Lines (as voiced)
1. In a howling blizzard, a mountain guide digs straight into a snowdrift to stay warm.
2. Ten feet away, a rich climber unzips his shiny ten-thousand-dollar tent and laughs.
3. [laughs] "You're sleeping in a freezer, buddy! Enjoy your ice box!"
4. The guide just smiles and pokes one small hole through the roof of his cave.
5. You see, tonight it drops to minus thirty, and no helicopter can fly until morning.
6. "My tent is rated for Everest!" the climber brags, switching on his fancy heater.
7. By midnight, the wind is pounding his tent like a drum.
8. Frost creeps over his eyebrows, his teeth start chattering, and then the heater coughs and dies.
9. Inside the snow, the guide is sipping hot tea, calm as a Sunday morning.
10. You see, snow is mostly trapped air, so it wraps you like a thick blanket.
11. A snow cave stays around freezing, even when it's minus forty outside.
12. And that little hole in the roof? That was for fresh air.
13. At two a.m., the rich man crawls into the tunnel, shaking. [shouting] "Please! Let me in! I'll pay anything!"
14. The guide holds out one hand. "Rent's due."
15. Next winter, the rich man is the first one digging.

## ElevenLabs v3 paste (model Eleven v3, voice Alex, speed 1.12-1.15; one block)
```
In a howling blizzard, a mountain guide digs straight into a snowdrift to stay warm. Ten feet away, a rich climber unzips his shiny ten-thousand-dollar tent and laughs. [laughs] "You're sleeping in a freezer, buddy! Enjoy your ice box!" The guide just smiles and pokes one small hole through the roof of his cave. You see, tonight it drops to minus thirty, and no helicopter can fly until morning. "My tent is rated for Everest!" the climber brags, switching on his fancy heater. By midnight, the wind is pounding his tent like a drum. Frost creeps over his eyebrows, his teeth start chattering, and then the heater coughs and dies. Inside the snow, the guide is sipping hot tea, calm as a Sunday morning. You see, snow is mostly trapped air, so it wraps you like a thick blanket. A snow cave stays around freezing, even when it's minus forty outside. And that little hole in the roof? That was for fresh air. At two a.m., the rich man crawls into the tunnel, shaking. [shouting] "Please! Let me in! I'll pay anything!" The guide holds out one hand. "Rent's due."
```

## Draft 1 build (2026-12-18)
- Places: the ledge in the blizzard (L1-L6a), at midnight (L7, L11b, L13a) and on a sunny day next winter (L16); inside the
  gold tent (L6b, L8, the light drops when the heater dies); inside the snow cave (L9, L11a, L13-L15); snow crystals (L10a);
  the drift cut in half (L10b blanket, L12 air in/out). Lights: cold (blizzard day), lamp (interiors), night, day.
- Hero props: the drift (outlined, cave mouth grows as he digs, the vent hole + pole), the gold dome tent (glossy, poles,
  porch with a live zip door, shakes at midnight, glows while the heater is on), the thermometer (-30, -40, 0 in the cave),
  the gold heater (glows, coughs, dies), the helicopter.
- Signs: $10,000 price tag, the thermometer readings, RATED FOR EVEREST patch, 2:00 AM on his watch, FOR SALE (next winter).
- FX moments: shiver (L8, L11b, L13), sweat (L16). No word bursts.
- Gates: `framing_check.mjs` 0 FAIL (33 WARN, push-ins); headless `video/scripts/snowcave_check.ts` runs every frame's
  update() with 0 errors (no rendering); mix -14.06 LUFS, -1.18 dBTP. motion_check / look_check wait for the owner's render.

## Draft 2 (2026-12-18): the owner's notes on draft 1 + own frame review
- Owner: start in the evening -> new `evening` light (stormy dusk, low warm side sun, lilac shade, peach-violet sky) on
  L1-L6; then night, the lamp-lit interiors, day next winter.
- Owner: "ten feet" didn't read -> the tent moved to the guide's depth, its door 2.85 m (about 9.4 ft) to his right; "Ten feet
  away" is now a sideways truck from the guide to the door (the distance is travelled on screen); the far over-shoulder
  two-shot on "Enjoy your ice box!" is gone.
- Owner: rough holes -> the cave mouth, the vent and the cave's tunnel pit have ragged edges with lumps of snow round the
  lip and dug-out chunks at the mouth's foot.
- Owner: more detail -> cave: icicles, a carved ledge (tin mug, book, rope), a plaid blanket, outlined bench, footprints;
  tent: plain purple carpet with a gold ring (the striped rug was noise), a real quilted sleeping bag (was a purple
  capsule), chrome bars and glowing coils in the heater, fairy lights; ledge: a camp lantern by the porch; door: nylon flaps
  with soft folds and webbing trim (read as wooden planks); bigger RATED FOR EVEREST patch.
- Own review: helicopter was tiny (KC unreadable) -> closer and bigger; snow crystals read as grey metal -> unlit white on a
  deeper blue; cutaways framed tighter; breath puffs moved off the faces.
- motion_check on draft 1 failed (27 "hard cuts": 6-8 f crossfades and 12-18 f glides read as cuts; 4 frozen runs at the
  hole insert, the frost close-up and both cutaways) -> 18 f crossfades, glides >= 24 f, push + orbit on those holds.
  look_check passed (brightness 172, dark 2 %).

## Draft 2 review (2026-12-18, owner: "looks fine, do a review")
- Gates on the owner's draft-2 render: motion_check near-static 11 %, median change 19, 11 hard cuts (PASS), 1 frozen run
  (31.5-32.5 s, the heater shot); look_check brightness 161, dark 3 % (PASS).
- Fixed after the review: the snow lumps round the holes read as a flower ring and hid the tiny vent (now small, flat,
  irregular crumbs sized to each hole, mostly on the top lip); the heater shot was frozen with purple floor filling the
  bottom 40 % (tighter, lower lens, push + orbit; same for the switch-on shot); shadow-map stair steps on the distant peaks
  (peaks no longer receive shadows); empty snow in the bottom of the ledge mediums (low drifts near the lens); the door's
  fold lines softened.
