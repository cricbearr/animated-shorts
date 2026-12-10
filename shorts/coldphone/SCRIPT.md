# "Why Phones Die in the Cold": script v2 (approved), draft 1 build (2026-12-10)

- **Genre:** everyday-paradox story (socks genre), hero vs doubter.
- **Length:** 51.8 s (speech 51.5 s), 182 words, 3.52 words/s.
- **Voice take:** owner's Alex take at 1.10x (54.9 s raw, no speed change by us). Whisper heard every word; "-15." split by hand
  into "minus" / "15.", "50" + "%" joined. Gaps tightened to 0.22 s (0.28 s left it at 52.6 s). pace_check: PASS (51.5 s,
  3.52 w/s, 0 gaps > 0.4 s).
- **Captions:** `--fix "Honey=honey"`; accents "minus", "dead", "38", "an egg".
- **Composition:** ColdphoneShort (`video/src/videos/coldphone/`), cover still ColdphoneCover.
- **KC cameo:** skates past far out on the frozen lake, waving then winking: 21.0-22.3 s (f629-668), 1.3 s.
- **Voice:** ElevenLabs Alex (Upbeat, Energetic and Clear), Eleven v3, speed 1.1-1.15 on elevenlabs.io.
- **Title options:** "Why Phones Die in the Cold" / "He Charges His Phone in His Armpit"
- **Frame 1:** the hero mid-stuffing his phone (screen just went black at 40%) down his shirt, snow falling, his friend behind him already laughing.
- **Loop:** the friend shoving his own phone down his shirt flows into line 1.
- **Timing (§1):** winter now in both the US and north India.

## Facts and sources
- REAL: Phone lithium-ion batteries make power by moving lithium ions through an electrolyte; cold thickens it and slows the ions, raising internal resistance. (WhistleOut, "Why your phone battery dies faster in winter"; CBS Minnesota/WCCO)
- REAL: That pulls the voltage down; phones judge charge by voltage, so a cold battery can look empty and shut down with charge still stored. (WhistleOut; Mic)
- REAL: The effect is temporary; once the phone warms back into its normal range, performance returns. (Apple via Fortune and Farmers' Almanac)
- REAL: Keeping the phone warm close to the body (a pocket) is the standard advice. (CBS Minnesota)
- INVENTED CHARACTER: the hero and his friend, all lines, the 40% / 38% / 50% readings, "two minutes later".
- Mechanism: cold electrolyte -> voltage sag -> phone reads empty -> shutdown; warmth brings the charge back. Analogy: cold honey.

## Safety (RETENTION.md §7)
- [x] Invented people only; no real people, brands or quotes; no phone brand shown.
- [x] Only "tip" is body warmth (harmless, matches the sources); no heater, oven or microwave shown.
- [x] Family-safe; nothing off-putting in the first 3 s.

## Lines
1. His phone dies at forty percent, so he shoves it down his shirt.
2. You see, it's minus fifteen, their ride is on that phone, and his friend is losing it.
3. [laughs] "Bro, it's dead! Buy a new battery!"
4. So the friend hugs his own phone like a teddy bear, mocking him.
5. But two minutes later, his shirt starts buzzing.
6. The screen flicks back on, and the friend rolls his eyes.
7. [sarcastic] "Lucky glitch."
8. Then, halfway across the frozen lake, the phone dies again.
9. So the hero jams it into his armpit, and the friend starts filming.
10. [shouting] "He's hatching his phone like an egg!"
11. [excited] But the armpit buzzes, and the phone lights up at thirty-eight percent!
12. You see, a battery makes power by pushing tiny charged bits through a gel.
13. Cold turns that gel thick and slow, so the voltage drops, and the phone thinks it's empty.
14. But the charge never left, like honey too cold to pour: the jar is still full.
15. A little body heat, and it flows again.
16. Then the friend's phone dies at fifty percent, and he quietly shoves it down his own shirt.

## ElevenLabs v3 paste (model Eleven v3, voice Alex; one block)
```
His phone dies at forty percent, so he shoves it down his shirt. You see, it's minus fifteen, their ride is on that phone, and his friend is losing it. [laughs] "Bro, it's dead! Buy a new battery!" So the friend hugs his own phone like a teddy bear, mocking him. But two minutes later, his shirt starts buzzing. The screen flicks back on, and the friend rolls his eyes. [sarcastic] "Lucky glitch." Then, halfway across the frozen lake, the phone dies again. So the hero jams it into his armpit, and the friend starts filming. [shouting] "He's hatching his phone like an egg!" [excited] But the armpit buzzes, and the phone lights up at thirty-eight percent! You see, a battery makes power by pushing tiny charged bits through a gel. Cold turns that gel thick and slow, so the voltage drops, and the phone thinks it's empty. But the charge never left, like honey too cold to pour: the jar is still full. A little body heat, and it flows again. Then the friend's phone dies at fifty percent, and he quietly shoves it down his own shirt.
```

## Build (draft 1)
- **Places (5):** the snowy bus stop (shelter with the BATTERY SALE poster, BUS STOP sign, the -15° street thermometer, snow
  banks, picket fence, snowy pines, two rows of houses; falling snow in three depth layers), the frozen lake in the park
  (cracked ice, drift lumps, pines, far hills, WARMING HUT 2 MI sign), inside the phone (the battery standing on the
  circuit board with a portrait cutaway on its face), the kitchen (open freezer, counter, window onto the snow), and the
  bus stop again for the payoff. New shared surface painters: `snowRelief`, `iceRelief` (shared/surface.ts).
- **Rig addition (shared/actor/toon.ts, additive only):** prop `"phone"` with `screen` (percent / black / REC / map, glow)
  drawn in the hand that holds it, and `stash` (a phone-shaped lump under the jacket at the chest, or clamped in the
  armpit, with leaking light and buzz marks). Nothing existing changed, so `ActingTest` renders as before.
- **Camera:** 4 crossfades (8 f) at place changes, no other hard cuts; everything else is glides, push-ins, punch-ins and
  slow orbits. framing_check: 0 FAIL, 13 WARN (deliberate push-ins / the walk across the lake / the car slide).
- **Cast:** hero (orange puffer, hood up) and his friend (tall, teal parka, red cap), both new. The friend speaks the three
  quoted lines (lip-sync from words.json, gestures on the stressed words); layered idle on both; the lake walk uses gait.

## Shot list (as built: story.ts SETUPS)
- L1: his face + the phone held up at 40 %, shivering -> push onto the screen as it goes black -> pull back as he shoves it
  down his shirt (the lump appears).
- L2: glide to the -15° board (crackle burst) -> back to him with the ride thought bubble (a car on a map) -> the friend
  doubled over laughing, pointing.
- L3: friend CU, "Bro, it's dead!" (palm) -> two-shot, "Buy a new battery!" (points at the BATTERY SALE poster).
- L4: the friend rocks his own phone like a teddy bear -> CU -> the hero CU, unimpressed.
- L5: two-shot, snow piles on their heads (two minutes) -> CU of the chest lump buzzing (BZZZ!).
- L6: the phone CU flicks on at 39 % -> the friend's eye roll.
- L7: two-shot, "Lucky glitch." (shrug) -> crossfade.
- L8: wide, both walk across the frozen lake (KC skates past) -> he checks the map -> it dies again.
- L9: into the armpit -> two-shot, the friend starts filming (REC).
- L10: friend CU filming, "He's hatching his phone like an egg!" -> hero CU rocking.
- L11: the armpit buzzes -> 38 % (DING!) -> two-shot, the friend's jaw drops -> crossfade.
- L12-L14a: inside the battery, the two of them tiny at its foot: beads stream through the gel -> cold creeps in, the gel
  turns icy and thick, the beads crawl -> the VOLTS needle drops -> the phone icon shows 0 % -> every bead lights up.
- L14b-L15: the kitchen: the friend shakes the frozen jar upside down over toast (SHAKE!), nothing -> "still full" CU ->
  the hero hugs the jar (heat waves) -> tips it and a golden ribbon pours onto the toast.
- L16: back at the stop: the friend's phone at 50 % goes black -> he looks round and quietly shoves it down his own shirt
  -> their ride slides in and throws a snow wave over both (the biggest motion) -> loops into L1.

## Emotion FX (>=4)
cold breath, shiver, shock, sparkle, ?, sweat, heat waves, snow caps.

## In-world text gags (>=2; 4 sign setups)
"-15°" thermometer, "BATTERY SALE / NEW!" poster, "WARMING HUT 2 MI" sign, "BUS STOP"; phone screens "40%", "39%",
"38%", "50%", "REC", the VOLTS gauge and the 0 % phone icon, "HONEY". Word bursts: "BZZZ!", "DING!", "SHAKE!".

## Sound
`shorts/coldphone/audio/make_audio.py` (cut list from `node shorts/coldphone/audio/cuts.mjs`) -> mix.wav (51.800 s,
-14.0 LUFS, -1.2 dBTP), stems, cues.md. Wintry F-major music box for the hero, a sneaky A-minor caper for the friend,
glassy cold tones as the gel freezes and for the frozen honey, a bright C-major bounce when the charge comes back; the
last bar's C-D-E pickup lands on the frame-0 hit. SFX: winter street and lake beds, phone power-down / power-up chimes,
vibration buzz, jacket rustles, toy squeak, eye-roll slide whistle, record beep, skate scrape, snow crunch steps, battery
hum and fizz, ice crackle, error beep, sparkle chord, freezer hiss, jar rattle, honey glugs, engine, skid, snow wave.
No synthesized laughs or crowd voices.

## QA (RETENTION.md §8) for draft 1
- [x] pace_check PASS: 51.5 s, 3.52 w/s, 0 gaps > 0.4 s.
- [x] Frame 1: his face + the phone at 40 %, already shivering; line 1 is the strange action; first doubter by ~6.5 s;
      nothing off-putting; the snow-wave ending loops into the hook at the same bus stop.
- [x] KC once, 21.0-22.3 s, 1.3 s.
- [x] One hero + one doubter; 3 quoted lines; mechanism only in L12-L14 (cutaway + honey analogy).
- [x] Hard cuts 0 (4 crossfades); framing_check 0 FAIL.
- [ ] motion_check.py on the owner's draft render.
- [x] >=4 FX, >=2 text gags, 5 places; captions generated; -14 LUFS.
- [x] Safety (§7) ticked above.

## Draft 2 (owner review of draft 1, 2026-12-10)
- **Phone dies (L1, L8):** pleased smile at 40 % (shivering) -> a jolt of shock as it goes black (eyes wide, mouth open,
  head snaps back, shock lines) -> frustrated, sweat. The death shots now frame his face + the phone together (draft 1
  pushed onto the phone and cut his face off); same for 39 %, 38 % and the friend's 50 %.
- **Armpit (L9-L11):** a real clamp pose in the rig: the right elbow presses in, the forearm folds across the belly, the
  left hand squeezes the right elbow, and the phone is wedged between arm and body (the arm drawn over it, a corner
  sticking out at the shoulder); it glows and buzzes there in L11.
- Own checks: the white burst rays read as a cracked screen on every phone / board / battery moment, removed (glows and
  shock lines carry them); 38 % no longer jumps the arm up out of frame; the lake walk is a tracking medium shot (draft 1
  was a tiny wide over empty snow), KC bigger and nearer; the kitchen jar sits in the hands (the friend's over the toast,
  the hero's tipped toward it, the honey falls onto the toast); L16 stays on the friend while he shoves the phone down his
  shirt, the ride and the snow wave come in the last ~0.8 s (draft 1 cut wide before the payoff); smaller near snowflakes.

## Draft 3 (own review of draft 2, 2026-12-10)
- motion_check on draft 2: near-static 11 %, median 16, no frozen runs, but 19 "hard cuts" (12-18 f glides and 8 f
  crossfades read as cuts): glides lengthened 1.5x (18-26 f), crossfades 10 f.
- Ending: draft 2's last shot was a wide with the car filling the foreground and the two of them tiny. Now it stays a
  two-shot; the car's nose skids in at the right edge and the snow wave (bigger, in front of them) buries both.
