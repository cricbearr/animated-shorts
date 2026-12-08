# "Why Winter Mornings Feel So Cold": script v1 (approved), final build (2026-12-08)

- **Type (RETENTION.md §1):** 2, why does an everyday thing work the way it does (told as hero vs doubter).
- **Length:** 52.4 s (speech 52.1 s), 179 words, 3.44 words/s.
- **Voice:** owner's take in the ElevenLabs voice **Alex (Upbeat, Energetic and Clear)**, chosen on purpose for this short (55.4 s raw,
  no speed change by us). Whisper heard every word correctly; "2am"/"5am" split into "2"/"a.m." by hand. Gaps tightened to
  0.28 s (17 cuts). pace_check: 52.1 s (0.1 s over the 52 s limit, accepted by the owner), 3.44 w/s, 0 gaps > 0.4 s.
  The [laughs] tag before line 3 gave no separate laugh in the take (checked the gap: silence).
- **Captions:** `--fix "3.=three."`.
- **Title options:** "Why Winter Mornings Feel So Cold" / "He Wears Socks to Get Colder"
- **Frame 1:** the hero mid-yank on huge wool socks, grinning, while his roommate stares from a mountain of blankets, frost on the window.
- **KC cameo:** peeks out of the laundry basket by the sock guy's bed while he snores (`peek` pose, grin then wink): 14.9-16.1 s (f448-484), 1.2 s.
- **Composition:** SocksShort (`video/src/videos/socks/`), cover still SocksCover.
- **Caption accent:** "colder", "to max", "coldest".
- **Loop:** last line (the roommate steals socks) flows into line 1 ("He pulls on thick wool socks…").

## Facts and sources
- REAL: Warming the feet widens blood vessels in the hands and feet (distal vasodilation), which lets heat escape and lowers core body temperature. (Cleveland Clinic, "Can Wearing Socks to Bed Help You Sleep Better?", 2026; CNN/WRAL, "Socks could really improve your sleep")
- REAL: A falling core temperature helps bring on sleep; people in a 2018 study (Journal of Physiological Anthropology) who wore socks fell asleep about 7.5 minutes faster and slept 32 minutes longer. (Cleveland Clinic; CTV News)
- REAL: Core temperature drops by about 1–2 °F through the night. (HowStuffWorks; CTV News)
- REAL: Core temperature hits its lowest point of the 24-hour cycle in the early morning, about two hours before the usual wake time. (circadian physiology, standard)
- REAL: Being too hot also keeps people awake. (Cleveland Clinic)
- INVENTED CHARACTER: the sock guy and his roommate, all their lines, the three nights, "asleep in four minutes" (comic exaggeration).
- Mechanism: warm feet dump core heat, so you fall asleep; by morning the core is at its coldest. Analogy: rolling down a car window.

## Safety (RETENTION.md §7)
- [x] Invented people only; no real people, brands or quotes.
- [x] The only "tip" (socks at bedtime) is harmless and backed by the sources above.
- [x] Family-safe; nothing off-putting in the first 3 s.

## Lines
1. He pulls on thick wool socks to make his body colder.
2. You see, it's freezing, and his roommate thinks he's lost it.
3. [laughs] "Socks to cool down? That's not how heat works!"
4. So the roommate piles on three blankets and a hoodie, and lies there sweating, wide awake.
5. [excited] Meanwhile, the sock guy is asleep in four minutes, snoring like a tractor.
6. Night two, the roommate adds a hot water bottle, and he's still awake at two a.m.
7. Night three, he cranks the heater to max, and the sock guy is out cold first.
8. Then at five a.m., the alarm rings, and the room bites like ice.
9. [shouting] "Why is it colder in the morning?"
10. You see, to fall asleep your core must cool, so your body dumps heat through your feet.
11. Warm socks open those blood vessels wide, like rolling down a car window.
12. [sarcastic] Three blankets just trap it in.
13. And by morning, your core hits its coldest point of the day, right as the blanket comes off.
14. [laughs] So tonight, the roommate swallows his pride and steals a pair of socks.

## ElevenLabs v3 paste (model Eleven v3, voice Mike; one block)
```
He pulls on thick wool socks to make his body colder. You see, it's freezing, and his roommate thinks he's lost it. [laughs] "Socks to cool down? That's not how heat works!" So the roommate piles on three blankets and a hoodie, and lies there sweating, wide awake. [excited] Meanwhile, the sock guy is asleep in four minutes, snoring like a tractor. Night two, the roommate adds a hot water bottle, and he's still awake at two A M. Night three, he cranks the heater to max, and the sock guy is out cold first. Then at five A M, the alarm rings, and the room bites like ice. [shouting] "Why is it colder in the morning?" You see, to fall asleep your core must cool, so your body dumps heat through your feet. Warm socks open those blood vessels wide, like rolling down a car window. [sarcastic] Three blankets just trap it in. And by morning, your core hits its coldest point of the day, right as the blanket comes off. [laughs] So tonight, the roommate swallows his pride and steals a pair of socks.
```

## Build (draft 1)
- **Look v2:** first short on the new surface kit `video/src/shared/surface.ts` (height field -> colour + normal map): floor
  boards, plaster wallpaper, wainscot, furniture wood, patchwork quilts, rug, heater metal, asphalt, paving, brick. Furniture
  is bevelled (RoundedBoxGeometry); walls have skirting, dado rail, cornice, window reveal, curtains. Day presets now
  cast character shadows (`actorShadow: true`). New light presets `night` (warm key, deep blue shade) and `cold` (pale
  blue dawn) + matching grades. Sun per shot az 45-55 / el 28-36 (side-back), never behind the camera.
- **Camera:** 6 hard cuts (f99 after the flash, f288, f433, f819, f935, f1248) + 6 crossfades (8 f) at time/place changes;
  everything else is glides (8-24 f), push-ins, punch-ins and slow orbits. framing_check: 0 FAIL, 12 WARN (all deliberate
  push-ins/punches).
- **Places:** the night bedroom (sock guy's bed, the roommate's bed + pile), the heater, the frosted window, 5 a.m. dawn
  room, the inside view (cutaway over the sleeper), the sunny street + car, the sock drawer.

## Shot list (as built: story.ts SETUPS)
- L1 (f0): sitting on the foot of his bed yanking on a giant striped wool sock (already moving), frost on the window ->
  glide to the sock -> glide to his grin CU with cold breath + sparkle.
- L2: flash, hard cut to the frosted window (snow, roofs, moon; frost grows on "freezing") -> 24 f glide across the room to
  the roommate on his bed staring -> CU, finger at the temple, "?".
- L3: he laughs and points ("HA HA!", tears) -> whip glide to the two-shot: roommate laughing, sock guy unbothered.
- L4 (cut): three quilts drop onto the roommate one by one (thumps, stars) -> CU, the hood pops up -> orbit to a CU: red,
  sweating, steam, wide awake; NIGHTS AWAKE 1 behind him.
- L5 (cut): the sock guy asleep, socks poking out of the quilt (Zzz), KC peeks from the laundry basket -> stopwatch 4:00 ->
  head CU snoring, "BRRRM!", the bed rattles.
- L6 (crossfade): NIGHTS AWAKE flips to 2 -> hugging the hot water bottle -> CU glaring (anger, steam) -> 2:00 on the clock.
- L7 (crossfade): flips to 3 -> roommate at the heater -> dial insert hits MAX, TOO HOT, the grille glows, heat waves ->
  glide to the sock guy, out cold (stars, Zzz).
- L8 (cut, dawn): the alarm clock rings at 5 ("RING!") -> he leaps out, shivering, breath -> frost + icicles grow over the
  window and the heater -> CU frozen, teeth chattering.
- L9 (cut): the roommate shouts at the ceiling, arms up ("WHY?!", shiver, breath) -> CU.
- L10 (crossfade, night): the inside view fades in over the sleeper: the core glow shrinks and the CORE thermometer drops,
  heat travels down the legs and out of the feet -> follow it to the socks.
- L11: inside the sock, the vessels open wide; heat waves pour off the socks -> (crossfade) the car: hot driver, the window
  rolls down, the heat whooshes out, relief -> the car on the sunny street.
- L12 (cut, night): heat arrows bounce back down under the pile; the roommate boiling.
- L13 (crossfade, dawn): the thermometer sinks to the bottom ("ting") right as the quilt flies off the bed; he's frozen.
- L14 (crossfade, night): the roommate tiptoes past the sleeper, "GULP!" at SOCKS – DO NOT TOUCH, yanks the drawer: a
  sock explosion (26 socks), he grabs a pair laughing -> loops into the sock guy yanking on his socks.

## Emotion FX (≥4)
Zzz, sweat, steam, stars, shock lines, ?, tears, sparkle, anger mark, shiver, cold breath.

## In-world text gags (≥2; 5 sign setups)
"NIGHTS AWAKE 1 / 2 / 3", "SOCKS – DO NOT TOUCH", "TOO HOT", the dial "LOW / MAX", "SLEEP CHAMP"; props with the spoken
numbers: stopwatch "4:00", clock "2:00", the alarm at 5. Word bursts: "HA HA!", "BRRRM!", "RING!", "WHY?!", "GULP!".

## Sound
`shorts/socks/audio/make_audio.py` (cut list from `node shorts/socks/audio/cuts.mjs`) -> mix.wav (52.400 s, -14.0 LUFS,
-1.17 dBTP), stems, cues.md. Score at 100 bpm: a cosy F-major music-box lullaby for the sleeper, a sneaky A-minor caper
for the roommate's schemes, glassy cold tones at 5 a.m. and dawn, a bright C-major bounce for the car; the last bar's
C-D-E pickup lands on the frame-0 hit. SFX on every cut and gag (winter wind, sock stretch, frost crackle, laughs, quilt
thumps, snore + tractor, dial clicks, heater roar, alarm bell, teeth chatter, window motor, blanket whoosh, drawer bang,
sock poofs).

## QA (RETENTION.md §8) for draft 1
- [x] pace_check 52.1 s (0.1 s over, accepted by the owner), 3.44 w/s, 0 gaps > 0.4 s.
- [x] Frame 1: face + the giant sock, already moving; line 1 opens on the strange action; first doubter by ~5 s; nothing
      off-putting; the ending (socks exploding out of the drawer) loops into the hook.
- [x] KC once, 14.9-16.1 s, 1.2 s.
- [x] One hero + one doubter; ≥2 quoted lines; mechanism only in L10-L13 (cutaway + car analogy ≤ 1.5 s); ends on the payoff.
- [x] Hard cuts 6 (≤ 1 per 3 s); framing_check 0 FAIL.
- [ ] motion_check.py on the owner's draft render (near-static ≤ 25 %, median change ≥ 14, no frozen run).
- [x] ≥4 FX, ≥2 text gags, 5+ places; captions generated ("3." -> "three."); -14 LUFS.
- [x] Safety (§7) ticked above.

## Draft 2 (owner review of draft 1, 2026-12-08)
Draft 1 motion_check: FAIL (near-static 29 %, median change 13, 22 "cuts" = 8-10 f glides read as cuts, 4 frozen runs at
9.5, 18.8, 27.3, 38.0 s).
- Socks are drawn ON the legs now (toon.ts `sockOn`, outfit `sock`, FrontOpts `socks` / `grab`): a striped knit tube
  follows the leg curve, bunches in rings over the foot while it is pulled and stretches at the cuff; both hands grip the
  cuff and he tugs it up (L1 first sock, L3 second). The flat sock cards are gone (the sleeper's socks are his own legs).
- Soft quilts (`video/src/shared/cloth.ts`): every quilt is a draped cloth solved per frame: it rests on the mattress,
  folds over the edges and hangs, is shaped by what is under it (the sleeper's torso / hips / legs, the roommate's lap),
  has wrinkles and a wavy hem, breathes with the sleeper, shakes with the tractor snore. The three pile quilts fall,
  flutter, land, squash and spring back; the sock guy's quilt is thrown back at 5:00 and flies off fluttering at dawn.
- Tears removed completely.
- Camera: every glide ≥ 18 f, more orbit / creep on holds, low lenses on medium shots (less plain floor), floor clutter as
  foreground; 5 a.m. opens with a crane from the frosted window down to the alarm clock; idle breathing sway on every card.
- The inside view is a cartoon body (head, torso, arm, two legs) instead of a capsule; the CORE thermometer hangs on the wall.

## Draft 3 (owner review of draft 2, 2026-12-08)
Draft 2 motion_check: near-static 8 %, median change 17, 15 cuts (PASS); 1 frozen run 45.25-46.25 s (the thermometer insert).
- Opening (owner's call, overrides RETENTION §0 "face in frame 1"): the sock is the subject. He is framed from the shoulders
  down, the lens at his shoulder height, on the leg he is pulling the sock onto; his face comes in at "colder". The cover
  still keeps the face.
- No laugh sounds anywhere (the "HA HA!" bursts stay as pictures).
- Stacked quilts: each layer hangs outside the one below (`pad`), more space between layers, finer wrinkles (draft 2 had
  their hems crossing in a zig-zag).
- Thermometer moved off the lamp (above the headboard); the insert orbits and the thermometer shivers after it bottoms out.
- Floor clutter moved out of the opening's sight line (the book stack hid his feet in draft 2).

## Final pass (draft 3 approved by the owner, 2026-12-08)
Draft 3 motion_check: near-static and median PASS, 16 cuts PASS; 1 frozen run 45.0-46.25 s (the flat wall behind the
thermometer). Fix: after "coldest" the camera now pulls back slowly (38 f) from the thermometer to the bed, so the hold
becomes travel and arrives before the blanket flies. No other changes; sound unchanged. Final export 1080x1920 (--scale 1).
