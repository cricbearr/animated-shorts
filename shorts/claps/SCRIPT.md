# "Why Babies Get Claps, Grandpas Get Sighs": script v2 (approved), draft 1 build (2026-12-11)

- **Genre:** everyday-paradox story (socks genre), hero vs doubter.
- **Length:** 50.8 s (speech 50.5 s), 177 words (Whisper tokens), 3.51 words/s.
- **Voice take:** owner's Alex take at 1.2x (53.1 s raw; the 1.12x take ran 53.9 s / 3.29 w/s and failed pace_check). No speed
  change by us. Gaps tightened to 0.28 s (9 cuts). pace_check: PASS (50.5 s, 3.51 w/s, 0 gaps > 0.4 s).
  Whisper fixes by hand: "does his off" -> "dozes" (both lines, both takes), "in the whole table size" -> "and the whole table
  sighs", "comes" -> "come". Clarity note: Whisper base misheard "dozes off" in both takes; "nods off" would be safer next time.
- **Captions:** accents "three", "aww", "reward", "treat".
- **Composition:** ClapsShort (`video/src/videos/claps/`), cover still ClapsCover.
- **Voice:** ElevenLabs Alex (Upbeat, Energetic and Clear), Eleven v3, speed 1.1–1.15 on elevenlabs.io.
- **Title options:** "Why Babies Get Claps, Grandpas Get Sighs" / "He Claps Every Time Grandpa Walks"
- **Frame 1:** the kid mid-clap, cheering, Grandpa grinning on his walker taking a wobbly step, the baby sister wobbling
  beside him; holiday lights, the big brother in the doorway already cringing.
- **KC cameo:** peeks out from behind the dining-room curtain while Grandpa dozes (`peek`, grin then wink): 23.1-24.4 s (f692-731), on screen ~1.0 s (the camera glides off him).
- **Loop:** "…the brother cheers too" flows into line 1 ("He cheers Grandpa's three wobbly steps…").
- **Timing (§1):** December family gatherings; publish around Dec 18–20.
- **Fresh check (2026-12-11):** Shorts/viral clips of real babies and grandpas walking together exist (live-action), and
  "why babies are cute" explainers are common, but the claps-vs-sighs contrast with the mortality-salience reason didn't turn up.

## Facts and sources
- REAL: Lorenz's "baby schema" (Kindchenschema, 1943): big head, high forehead, large low-set eyes, round cheeks. (Psychology Today 2026; Kawaguchi & Waller, Proc. R. Soc. B 2024)
- REAL: Higher baby schema activates the nucleus accumbens, a key reward area, measured by fMRI. (Glocker et al., PNAS 2009, "Baby schema modulates the brain reward system in nulliparous women"). Note: that study tested women only; the voice says "your brain's reward centre" as a general line, which matches the wider literature (e.g. Kringelbach et al., PLoS ONE 2008, adults of both sexes).
- REAL: Reminders of death make people distance themselves from elderly people; older people are a reminder of our own mortality. (Martens, Greenberg, Schimel & Landau, Pers. Soc. Psychol. Bull. 2004, "Ageism and death")
- STORY LINE (not a science claim): the baby gets better every day; Grandpa shows us where we're all heading.
- INVENTED CHARACTER: the kid, his big brother, Grandpa, the baby sister, all lines, the dinner, the photo.
- Mechanism: baby features → reward centre lights up (we lean in); old age → quiet mortality reminder (we pull away). Analogy: a free treat for the brain.

## Safety (RETENTION.md §7)
- [x] Invented people only; no real people, brands or quotes.
- [x] Comedy is on the impatient brother; Grandpa is never the joke; no falls.
- [x] Family-safe; nothing off-putting in the first 3 s.

## Lines
1. He cheers Grandpa's three wobbly steps like a baby's first walk.
2. You see, it's the holidays, the whole family's home, and his big brother is mortified.
3. "Stop it, that's embarrassing!"
4. But the brother sighs every time Grandpa spills his tea.
5. Then at dinner, the baby drops her mashed peas, and everyone goes "aww."
6. Grandpa drops his peas, and the whole table sighs.
7. The baby dozes off in her high chair, and out come the phones.
8. Grandpa dozes off over his plate, and the brother rolls his eyes.
9. [sarcastic] "Somebody wake him up."
10. So the kid claps even louder, and Grandpa beams.
11. You see, a baby's big head, huge eyes and chubby cheeks light up your brain's reward centre, like a free treat.
12. Old age does the opposite: it whispers about our own future, so we pull away without noticing.
13. The baby gets better every day; Grandpa shows us where we're all heading.
14. Then the brother finds an old photo: young Grandpa on his knees, clapping at his first steps.
15. [excited] So now, when Grandpa stands, the brother cheers too.

## ElevenLabs v3 paste (model Eleven v3, voice Alex; one block)
```
He cheers Grandpa's three wobbly steps like a baby's first walk. You see, it's the holidays, the whole family's home, and his big brother is mortified. "Stop it, that's embarrassing!" But the brother sighs every time Grandpa spills his tea. Then at dinner, the baby drops her mashed peas, and everyone goes "aww." Grandpa drops his peas, and the whole table sighs. The baby dozes off in her high chair, and out come the phones. Grandpa dozes off over his plate, and the brother rolls his eyes. [sarcastic] "Somebody wake him up." So the kid claps even louder, and Grandpa beams. You see, a baby's big head, huge eyes and chubby cheeks light up your brain's reward centre, like a free treat. Old age does the opposite: it whispers about our own future, so we pull away without noticing. The baby gets better every day; Grandpa shows us where we're all heading. Then the brother finds an old photo: young Grandpa on his knees, clapping at his first steps. [excited] So now, when Grandpa stands, the brother cheers too.
```

## Build (draft 1)
- **Rig additions (shared/actor/toon.ts, additive only):** build `"baby"` (big head on a short round body, stubby legs),
  gestures `"clap"` (palms meet ~3 times a second) and `"grip"`, props `"walker"` (a walking frame drawn in front of the legs,
  hands on the grips; also during the rise) and `"teacup"`. Nothing existing changed, so `ActingTest` renders as before.
- **Places (4 sets, 6 places/times):** the living room on a holiday evening (window onto a snowy street, GO GRANDPA! banner,
  the tree with twinkling lights and presents, fireplace with stockings, sofa, Grandpa's armchair + lamp, rug, toy blocks,
  string lights), the dining room (table with cloth, roast, peas, candles, high chair, pendant lamp, sideboard, wreath), the
  brain cutaway stage, the hallway (mirror, console with a sliding drawer, the family photo wall, coats, lamp); the living room
  again for the payoff. Interiors in the `night` preset with lamp/fire/window light pools.
- **Cast (new):** the kid (red dotted sweater), the big brother (green hoodie, quiff), Grandpa (knit vest, glasses, white
  moustache, walker), the baby (pink onesie, baby build), Mom, Dad. The brother speaks both quoted lines (lip-sync from
  words.json, gestures on the stressed words); layered idle on everyone; walks use gait; sit -> stand uses the rise in-betweens.
- **Camera:** 1 hard cut (L4, a jump in time) + 4 crossfades (10 f) at place changes; everything else is glides, push-ins,
  punch-ins and slow orbits. framing_check: 0 FAIL, 19 WARN (deliberate push-ins / foreground). Headless logic test (every
  frame posed, every card drawn, no images): 0 errors.

## Shot list (as built: story.ts SETUPS)
- L1: the kid in the foreground clapping and hopping, Grandpa mid-step on his walker grinning, the baby wobbling beside him
  (1! 2! 3! pops on the steps) -> glide in on Grandpa + the baby (hearts, sparkle) on "first walk".
- L2: glide to the tree (lights twinkle) -> the whole family in depth (Mom + Dad waving from the sofa) -> the brother: facepalm.
- L3: brother CU: "Stop it! That's embarrassing!" (palm, then finger wag, anger mark).
- L4 (hard cut, later): the brother on the sofa arm sighs (sigh puff) -> Grandpa's teacup trembles and spills (splash); sigh again.
- L5 (crossfade, dinner): the table -> baby CU drops her peas -> Mom + Dad: "aww" (hearts, AWW!).
- L6: Grandpa CU drops his peas (sweat) -> the whole table sighs (puffs, SIGH...).
- L7: the baby dozes off (Zzz) -> phones out, camera flashes, the brother in the foreground.
- L8: Grandpa dozes beside the baby (Zzz), KC peeks from the curtain -> brother CU eye roll.
- L9: "Somebody wake him up." (points at Grandpa).
- L10: the kid jumps up (rise) and claps louder (CLAP! CLAP!!) -> Grandpa wakes up beaming (sparkle).
- L11: baby CU, yellow circles on the big head, huge eyes, chubby cheeks -> (crossfade) the brain cutaway: the reward centre
  glows gold, REWARD CENTER label, the baby's portrait in view -> the cookie pops out (YUM!).
- L12: Grandpa's portrait replaces the baby's, the glow dims grey-blue -> (crossfade) the hallway mirror: his reflection ages
  into an old man (shock) -> he steps back, shrugs it off.
- L13: follow move along the photo wall: baby -> kid -> teen -> Grandpa -> the brother looking at them.
- L14: he walks to the console, the drawer slides out, he lifts the old photo -> photo CU (young Grandpa on the rug clapping
  at a toddler's first steps, FIRST STEPS!) -> his face softens (sparkle).
- L15 (crossfade, living room): Grandpa stands up onto his walker (rise) -> the brother claps and hops, confetti popper,
  streamers, the kid, the baby, Mom and Dad all clapping (YAY!) -> loops into the kid clapping for Grandpa's steps.

## Emotion FX (≥4)
hearts, sigh puffs, Zzz, sparkle, sweat, anger, shock, ?, highlight circles, camera flashes.

## In-world text gags (3 sign setups)
"GO GRANDPA!" banner, "REWARD CENTER" label, "FIRST STEPS!" on the old photo. Word bursts: 1! 2! 3!, AWW!, SIGH..., CLAP!, YUM!, YAY!.

## Sound
`shorts/claps/audio/make_audio.py` (cut list from `node shorts/claps/audio/cuts.mjs`) -> mix.wav (50.800 s, -14.0 LUFS,
-1.18 dBTP), stems, cues.md. Score at 100 bpm: bright music box for the cheering, a sardonic pluck for the brother, warm glock
at dinner, a lullaby while they doze, the bright bounce for the claps, a wonder pad in the brain, glassy tones as it dims and
the mirror ages him, a tender music box for the photos, the bright bounce to the loop (pickup lands on the frame-0 hit). SFX:
synthesized hand claps, walker taps, step dings, tea slosh, peas patter, the "aww" harp, deflating slide-whistle sighs (no
voice sighs or laughs), shutters, eye-roll whistle, cookie pop + crunch, time-warp swell, drawer, paper, chair creaks,
confetti popper + flutter.

## Draft 2 (owner review of draft 1, 2026-12-11)
Draft 1 motion_check: near-static 14 %, median change 16, 6 cuts (PASS); 1 frozen run 30.0-31.5 s (the circled baby CU).
- Grandpa (owner): no smile until both kids cheer him at the end. Now embarrassed whenever he is cheered or sighed at: L1-L2
  blushing (`GRANDPA_RED`), eyes away, head down, sweat; L4 tea: nervous -> shock -> blushing; L6 peas: shock -> blushing,
  eyes down; dozing with a flat mouth; L10 woken by the claps: a start, then blushing (no beam; the line's "beams" is not
  acted out on the owner's call); L15 neutral -> effort standing -> blushing -> his first grin when the brother joins in.
  Sound follows: the "beams" sparkle chord became a startled boing; the sparkle chord moved to his first smile.
- Review fixes: the teacup is now visible while seated (rig: a held prop stays in the right hand in rise mode, additive);
  tea splash and Grandpa's peas moved into frame; the hallway mirror and the photo-wall portraits frame head and shoulders
  (heads were cut off); Grandpa's portraits are neutral; the blurry ball in the foreground of frame 1 is gone; the payoff
  baby moved so Grandpa is clear; the glide past the brother's blurred face before Grandpa wakes is now a hard cut; the
  circled baby CU orbits and the baby bounces (the frozen run); the dinner wides look along the table from the right
  (room widened so the camera stays inside).

## Draft 2 review (2026-12-11)
Draft 2 motion_check: PASS (near-static 13 %, median change 15, 6 cuts, no frozen run). Grandpa blushes / stays unsmiling
until the brother joins in; teacup, mirror, portraits and payoff blocking read correctly. One tweak after it: the two dinner
wides drop the camera to table height (less empty floor in the lower half).

## QA (RETENTION.md §8) for draft 1
- [x] pace_check PASS: 50.5 s, 3.51 w/s, 0 gaps > 0.4 s.
- [x] Frame 1: the kid's face + Grandpa mid-step on the walker + the baby, already moving; line 1 is the strange action only;
      first doubter by ~6.5 s (the brother, L2); nothing off-putting; the ending (the brother cheering too) loops into the hook.
- [x] KC once, 23.1-24.4 s, ≤1.3 s.
- [x] One hero + one doubter; 2 quoted lines; mechanism only in L11-L12 (cookie analogy ≤1.5 s); ends on the payoff.
- [x] Hard cuts 1; framing_check 0 FAIL.
- [ ] motion_check.py on the owner's draft render (near-static ≤ 25 %, median change ≥ 14, no frozen run).
- [x] ≥4 FX, 3 sign setups, 6 places/times; captions generated; -14 LUFS.
- [x] Safety (§7) ticked above.
