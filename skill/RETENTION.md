# Retention rules: what the reference does that we didn't (study of 2026-12-01)

**Every short follows this file from now on.** It sits above the beat formula in SKILL.md. Where they disagree, this file wins (CLAUDE.md still wins over both).

## The study
- **Reference channel:** its 10 most-viewed shorts (11M–35M views). Each was cut into 2 fps frame sheets (every 0.5 s, all frames read) and transcribed with word times (Whisper small.en).
- **Ours:** all 5 published shorts (13–1,300 views), with the same method.
- The files are on the owner's Mac at `~/Desktop/animated-shorts/research/` and are not committed: frame sheets in `sheets/`, audio in `wav/`.

| Measure | Reference (10) | Ours (5) |
|---|---|---|
| Length | 39–65 s (median 60) | 67–85 s |
| Speech rate | 3.4–4.1 words/s | 2.6–3.0 words/s |
| Gaps > 0.4 s in the voice | 0–3 per short | 17–25 per short |
| First word | 0.0 s | 0.0 s |
| Captions | One word at a time, every short | None |
| New picture (cut, crossfade or big camera move) | Every ~1–1.5 s | Holds of 3–6 s; empty walls up to 6 s |
| Character on screen | Almost every frame, mostly close or medium | Often small or absent |
| Facial expression changes | On nearly every line | Few; characters stand still |
| In-world text jokes (signs, labels) | In most shorts | Almost none |
| Integrated loudness | −14.0 LUFS | −15.1 LUFS |
| Titles | Plain curiosity: "Why Perfect Railroads Don't Work" | Caps + emoji: "LONDON'S BEER TSUNAMI 💀" |

## The 2026-12-08 check: our Eiffel short vs the reference's railroad short
Both uploads were sampled every 0.25 s (all frames read as 0.5 s sheets) and their auto-captions read with word times.
The Eiffel short was built under the rules above and still came out static and flat, so the rules marked **(12-08)** below are new.

| Measure | Reference (railroad, 65 s) | Ours (Eiffel, 49 s) |
|---|---|---|
| Near-static 0.25 s steps (`motion_check.py`) | 11 % | 55 % |
| Median frame change | 21 | 7 |
| Hard cuts | 12 (one per 5.4 s); the other new pictures are camera travel and 6–8 f dissolves | 38 (one per 1.3 s) |
| Frozen runs ≥ 1 s | 0 | 5 |
| Camera | Low and close, flying along the rails, orbiting faces, whip moves with blur | Locked-off setups with a slow creep |
| Surfaces | Every surface carries painted detail with its own light and shade (faceted ballast stones, rock strata, wood grain, bolts), sun shadows across the frame, glare, smoke, sparks | Flat colour fields with thin lines; bare walls; plain floor filling the lower 40–50 % of many shots |
| Mechanism | Shown as things happening (rails changing colour, a May/July calendar, a coin, a sheet of paper) | Told on a text board held ~3 s, mid-story |
| Line 1 | The strange action only | The action **and** its outcome ("…and the buyer was too embarrassed to tell anyone") |
| Cast | One hero, one doubter | Con man, buyer, wife, dealers, waiter, newsboy |
| Auto-captions | Clean | "Poisson" heard three different ways; 7 [music] tags vs 3 |
| Speech rate | 3.3 words/s | 3.4 words/s (the pace was not the gap) |

## 0. The first second (our analytics, 2026-12-06)
Three shorts made under these rules: rat tails 52.5 % stayed / 47.5 % swiped, Lal Bihari 66 / 34, wombat 58 / 42.
All three got ~1.3–1.5K views in the first hours, then went flat: YouTube tested them on a small audience and stopped.
After the first ~12 s, the mystery-action shorts (rat tails, Lal Bihari) stay flat at about 58–60 % and end at about
46 %; wombat (an explainer) kept sliding to about 20 %. Every curve starts above 100 % (rewatches). So **the story holds;
the opening loses people.** Shorts that YouTube keeps pushing keep about 70–80 %. Our goal is
≤ 30 % swiped away. Per-short numbers live in `skill/ANALYTICS.md`.
- **Frame 1** (before any word lands): a face plus the strangest image of the whole story, **already moving**. No
  establishing shot, no slow push onto an empty set, no mascot. Pick it like a thumbnail.
- **Line 1:** open on the weirdest words ("His own funeral…", "A wave of beer…", "Seventy-four soldiers…"), never on
  a date, a place or "In 1902". Hook ≤ 2.5 s. **(12-08)** Line 1 gives the action only: no reason **and no outcome**
  (not "…and the buyer was too embarrassed to tell anyone"; that was the ending, spent in second 2).
- **Setup ≤ 5 s:** the first ~12 s lose about a third of the viewers who stayed, so cut stakes to one line and get to
  the first doubter by about 6 s.
- **Off-putting openings are banned:** rats, guts, insects, gross close-ups, gore, nothing that makes a thumb flinch.
  They can appear later in the story, never in the first 3 s or as the topic's face.
- **Length 45–50 s** (about 170–190 words). The ending must loop back into line 1.

## 1. Topic
- **Best topics:** a clever or strange action whose reason is a real mechanism (physics, psychology, law, money, a loophole), shown as a story. Examples from the top 10:
  - an earthquake detector jar
  - expansion gaps in rails
  - storm oil on waves
  - a non-circular roller-coaster loop
  - target fixation
  - Japan's "do nothing" rooms
  - the pachinko prize-window loophole
- **Weaker topics:** "weird animal fact" and "disaster happened" make poor stories unless they are reframed around a person with a goal.
- **(12-08b) Two lanes only.** This replaces the five-type rotation of 2026-12-06 (owner's decision after a creator's
  study of ~800 Shorts on 17 channels). Rotating types gives YouTube no clear signal of who the channel is for, so the
  channel keeps one promise, *a strange 50-second story with a twist*, in two lanes:
  - **Lane A: a real person beats the system** with a trick or a loophole (Lal Bihari, our best opening).
  - **Lane B: the strange-rule society** (§1a): invented stories in one Indian housing society with a recurring cast.
  - **The next three shorts are Lane B.** Then compare stayed %, average % viewed and end-of-curve retention (not
    views) against Lane A in ANALYTICS.md, and commit to the winner. The old types 2–5 are parked.
- **(12-08b) Freshness check, before any script:** search YouTube Shorts for the topic. If other channels have already
  made it, or it is a fact most people have heard, drop it: viewers swipe what they already know. Our Eiffel Tower,
  emu war, wombat cubes and rat tails topics were all well-worn (the study names the Eiffel story itself: two channels,
  4K and 24K views). Lane B stories are invented, so check only that the rule isn't another channel's.
- **(12-08b) Seen it, used it, lived it:** the topic or the rule must touch something the viewer has personally seen,
  used or lived (queues, bargaining, landlords, exams, phones, water, society meetings). In the study, the hidden reason
  behind everyday things, loophole stories, ordinary life in the past and one-strange-rule worlds kept winning.
- **(12-08b) Timing:** when pitching, check the calendar. If a festival, season, exam period, big match or launch is
  1–2 weeks away, prefer a topic tied to it and publish about 5 days before (the study's 6.8M-view short was a Black
  Friday topic posted five days ahead; the same topic later got ~20K).
- **Avoid:** topics whose face is off-putting (§0), and topics that are mostly a science explanation.
- **Allowed:** real facts, invented characters around a real mechanism, and pure "brain rot" fiction (absurd made-up stories). Stay inside the channel-safety rules in section 7.
- **Test before writing:** can the hook be one sentence where someone does something that sounds stupid or impossible? If not, pick another topic.

## 1a. Lane B: the strange-rule society (added 2026-12-08)
**Update 2026-12-10 (overrides the lines below where they differ):** the borrow test got 62.7 % stayed and went flat at 1.2K. Our audience is US 36 % > India 28 % (socks). The rule-world study (`skill/RULE_WORLD.md`) found what five 4–12M hits share. Lane B now follows that recipe:
- **English only, universal setting.**
  - The voice says "this building" or "this town", never "this society". The Hinglish test ends after one short.
  - The set is reused without the gate board in frame, with English signs only and no ₹ or local words.
  - Characters wear neutral, everyday clothes.
- **The rule is a visible mark or presence** (a shadow, a number, a colour, a creature), shown in frame 1. **Real stakes come in the next 3 s,** with one vivid example (fear, loss or shame). Never a rule that sounds like good news.
- **The world lives around the rule:** 3–4 quick examples of daily life bending to it, one shot each.
- **A first-person underdog narrator** ("me", the exception or the one mocked), instead of the third-person schemer.
- **The heart is family or love; the ending is an emotional or eerie twist** that turns the rule around (no slapstick chase). It still loops into line 1.
- **Title = the rule** (for example "Lies Make Your Shadow Grow").
- **Length:** test A about 50 s. If it passes 70 % stayed, test B runs the same recipe at about 90 s (the hits run 41–159 s).
- **The recurring cast becomes optional:** the narrator's family and neighbours come first. The secretary and the schemer can stay in the background.

A world with one strange rule, set in everyday Indian colony life. Structure: rule, what it does to people, twist.
- **The world:** one Indian housing society, **Golmaal Dham Society** (owner's pick), built once as one
  continuous space (§4) and reused in every Lane B short: courtyard, ring of balconies, gate, tea stall, kirana shop,
  secretary's office. Build it as a shared set with the first Lane B short, at Look v2 quality (§4c).
- **The name is never spoken.** It lives on a curved board over the gate ("GOLMAAL DHAM SOCIETY", unlit sign
  material); the voice only says "this society".
- **Line 1 is the rule:** "In this society, every…". The rule is **visible in frame 1**, before the words land (§0).
  One rule per short. **Never open on the gate:** §0 stands (a face plus the strangest image, already moving).
- **Ending at the gate, board in frame, only when the story calls for it** (owner's decision, 2026-12-08): not
  every short. When used, it is where the payoff lands, not an end card: the last beat spills out through the gate or
  the camera pulls back through it while the payoff is still happening, so §4's last-frame rules hold (biggest motion
  in the last 3 s, still moving, no fade, loop into line 1). The gate view takes ≤ 1 s. In the other shorts the board
  shows up in the background at some point.
- **Recurring cast, original designs and names** (stock types of colony life; two carry each short, §2):
  - the rule-loving society secretary (the usual doubter)
  - the jugaadu schemer who hunts loopholes (the usual hero)
  - the kanjoos shopkeeper
  - the balcony gossip aunty
  - the retired know-it-all uncle
  - the kids' gang, smarter than the adults
- **Our own, always:** never a recognisable version of any TV show's character (face, costume, name, catchphrase),
  and never a re-told episode. Everyday colony situations belong to nobody and are free to use: festival fund
  collection, water shortage, the guest who won't leave, missing society money, a cricket ball through a window, a new
  neighbour.
- **Every short still stands alone:** a cold viewer from the feed needs no earlier short. No "part 2", no callbacks
  the story depends on.
- **Recipe (mapped onto §2):** rule shown (hook) → the schemer finds a loophole (stakes) → the secretary tries to stop
  him, or abuses the rule too (doubter + escalation, each beat bigger and crazier) → the turn → **the rule bites back**
  (the twist replaces the mechanism reveal; no analogy scene) → loop into line 1.
- **Rule bank (starting ideas):**
  - Every lie makes your moustache grow.
  - Gossip appears as text floating over your head.
  - Anything borrowed comes back multiplied (one cup of sugar returns as a sack).
  - "Just five minutes" always takes exactly five hours.
  - Water only flows when nobody is looking at the tap.
  - Every time you bargain, the price drops, and so does the product.
  - Whoever arrives last to the meeting becomes secretary.
  - Wedding guests multiply every time you count them.
- **Language test:** the first two Lane B shorts are in **Hinglish** (the owner's Studio shows more than 50 % of
  viewers in India). Our Hinglish means: **the narration stays English; Hindi appears only in the characters' quoted
  taunts** (§2's two quoted lines), 2–5 words each, in Roman script in the captions. Each cast member gets their own
  original taunt that can recur as a catchphrase; never a TV show's catchphrase, never abuse. Pattern:
  `…and screams, [shouting] "Arre o jhoothe! Teri mooch toh gate tak pahunch gayi!"`
  The owner tested this line on 2026-12-08 with the Alex voice and found the read good for Hinglish. Still to settle on the first short:
  whether `tts/words.mjs` times the Hindi words correctly (hand-fix). Log the language in ANALYTICS.md and compare with
  the English shorts.
- **KC stays a cameo** (§4b), not a resident.
- SCRIPT.md marks every line FICTION (§7).

## 2. Script formula: the mystery action (45–50 s, about 3.8 words/s, 170–190 words)
| Time | Beat | What it does |
|---|---|---|
| 0–3 s | **Hook** | One sentence: a person doing a strange action, or a claim that sounds impossible. Give **no reason**. "He sawed gaps into a railroad every 39 feet." "They buried a man alive with a bell tied to his finger." "If you plant a tree beside an empty road, cars will steer right into it." |
| 2.5–6 s | **Stakes** | Start with "You see, …". One line: what's at risk and who is against the hero. |
| 6–32 s | **Doubters + escalation** | Someone laughs at, mocks or overrules the hero: a boss goes purple, the court laughs, the police laugh, the captain yells. Three or four beats, each bigger. Include **at least two short quoted lines** in character voice ("You're wrecking my railroad!"). |
| 32–38 s | **Turn** | "Then one night…" / "On the hottest day…". The thing the hero predicted starts happening. |
| 38–48 s | **Reveal + mechanism** | "You see, …" again. The real cause in plain words through **one everyday analogy** (blowing on soup, a car on a hairpin bend, a kid on a swing). This is the first time the mechanism is explained. |
| last line | **Payoff and stop** | The doubter gets what they deserve, or the twist lands. End on that line: no outro, no "and that's why…", no extra fact, no moral. Ideally the last line flows back into the hook so the short loops. |

### Line rules
- Tell it as a story in present tense ("he grabs a hammer"), or in second person ("you walk in, and he's gone").
- Sentences of 6–20 words, joined with "so", "but", "then", "and". No "Here's what happened", "Meet the…", "Imagine…" openers, and no "Fun fact".
- Every line must move the story forward. Cut any line that only restates or comments (our "it was not fine", "and this wasn't some drunken comedy scene").
- Jokes come from the situation (the tow-truck driver with a lawn chair), not from narrator asides at the end.
- Numbers make it concrete: 39 feet, 3 a.m., one inch to the left.
- Write the script as 14–18 short lines, one per shot group.
- **(12-08) One hero and one doubter carry the story.** Any other character gets one line at most; no third named person.
- **(12-08) The mechanism stays out of the middle.** It is explained once, in the reveal (last 10–15 s), and the
  analogy takes ≤ 3 s. Until then the viewer only sees the strange action working or failing.
- **(12-08) Write for the eye:** each line names something that can be seen moving or changing ("his face goes purple",
  "the rails start groaning"). A line that can only be shown as a sign or a board gets rewritten.
- **(12-08) Names the voice can't say cleanly are cut or respelled** (§3). At most one foreign name per short.

## 3. Voice
- Alex voice ("Alex - Upbeat, Energetic and Clear", from 2026-12-08; Mike before that), read as **fast, continuous storytelling**: 3.6–4.1 words/s with the drama in the wording, not in pauses.
- ElevenLabs settings:
  - Speed 1.1–1.15.
  - Use tags only where a line needs a colour: [excited], [shouting] on quoted lines, [laughs], [sarcastic].
  - No [pause], no [whispers] on whole lines, no "…" between sentences: these created our 17–25 gaps.
- Pipeline after the owner's take:
  1. Build voice.wav and words.json (Whisper, then hand-fix).
  2. `python3 tts/tighten_gaps.py <name>` cuts every gap to 0.28 s. `--keep word` leaves one deliberate beat, at most one or two per short.
  3. `python3 video/scripts/pace_check.py <name>` must PASS before any shot work.
  4. If the take is slow, ask for a re-take at a higher speed, or trim the script. `ffmpeg -af atempo=1.06` is a last resort (≤1.08); re-run Whisper after it.
- **(12-08) Clarity check:** Whisper's raw output is the listener test. Any name, number or key word it hears wrongly
  (or differently each time) is respelled phonetically in the ElevenLabs paste ("Pwah-sohn") and re-taken, or replaced
  by a plain word. Captions keep the correct spelling.
- **(12-08) After upload,** read YouTube's auto-captions once: garbled words and more than ~3 `[music]` tags go into
  ANALYTICS.md notes (fix the word next time; take the music down 2 dB if the tags keep appearing).

## 4. Picture: shot and acting rules (story.ts, cast.ts, toon.ts)
- **First frame:** the hook's character mid-action, filling the frame. No establishing shot, title card or fade-in.
- **Cadence:** a new picture every **1–1.5 s**. One script line usually has 2–4 shots.
- **(12-08) New pictures come from camera travel, not from cuts.** Budget: **at most one hard cut per 3 s** (≤ 16 in a
  48 s short), kept for jumps in place or time. Everything else is one of:
  - a follow move (the camera rides an object or a pointing hand from one subject to the next),
  - a push-in, pull-out, crane or orbit that ends on a new subject,
  - a whip pan or fly-through (door, window, tunnel) with motion blur,
  - a 6–8 f crossfade at a change of place.
  Build each place as one continuous space so the camera can travel between its setups.
- **(12-08) The picture never stops:** no frozen run of 1 s, near-static steps ≤ 25 %. A hold always has a push-in
  **plus** something moving in frame (a gesture, smoke, a swinging sign, a passer-by; a blink alone doesn't count).
  Gate: `python3 video/scripts/motion_check.py <draft.mp4>` must PASS on the draft.
- **No hold of the same framing longer than 2.5 s**, and no frame without a character or a story-relevant object for longer than 1 s. No empty walls, no plain liquid, no sky-only frames.
- **Show what the words say:** when the voice names a thing, that thing is on screen on that word ("a frog's open mouth" gets the frog CU; "a ticking clock" gets the clock insert). Plan shots from words.json word beats, not from beats per line.
- **Characters:**
  - Big and expressive: close-ups and medium shots for most of the runtime, wides only to show scale or set-up (≤20 % of time).
  - The face changes on every line: smug, shocked, sweating, furious, crying-laughing, sly grin.
  - Pose changes with gestures: pointing, arms up, leaning in, grabbing a collar.
  - Two characters in one frame for confrontations, the doubter facing the hero.
- **Emotion FX** (effect cards in cast.ts): sweat drop, steam puffs from the head, face turning purple or red with anger, tear streams, shock lines, question marks, sparkle on a grin, "Z z z" sleep, dizzy stars. At least 4 different FX per short.
- **In-world text gags:** painted signs, labels and posters that tell the story or add a joke: "DAYS SINCE LAST CRASH 7" flipping to 0, "FIRST LINE IN GETS IT ALL!", a button labelled "FIRE EMPLOYEE", "TREE TOWING – CASH ONLY". At least 2 per short. Sign faces get an unlit material (SKILL.md readability traps). Text is short, in caps and English.
- **Dense worlds:** crowds, market stalls, props and set dressing in every place. A place is never just a wall and a floor.
- **(12-08) No empty lower half.** Plain floor, road or sky may fill at most ~25 % of a frame. `fitShot`'s lift pushes
  the subject up and leaves floor under it, so for every medium and wide shot: drop the camera to 0.3–1.2 m and tilt
  up, or put a recognisable foreground prop in the bottom third, or cover the ground with detail and a cast shadow (§4c).
- **(12-08) Characters fill the frame:** in close-ups the head is ≥ 35 % of the frame height, in medium shots the
  figure is ≥ 60 %. A character smaller than 25 % of the height is a wide and counts against the 20 % wide budget.
- **(12-08) Signs support the acting; they never replace it.** At most 5 sign setups per short, none the only subject
  for longer than 1.2 s, and no explainer board: a rule like "officials take bribes" is acted out (a hand under a desk,
  coins sliding). Numbers and words on a sign match the voice exactly ("7,000 tons" spoken means "7,000 TONS" painted).
- **Many places:** 5–9 distinct places or times of day per short (palace, courtyard, hill at sunset, night walls, rubble at dawn…).
- **Explanation shots:**
  - Cutaway or cross-section diagrams in the same toon style: inside the jar with pendulum and rods, the ground cut open with a glowing fault, rails expanding.
  - The analogy gets its own mini-scene (blowing on soup, a car on a bend), ≤ 3 s.
  - **(12-08) Show the mechanism as a physical change over time:** a colour that shifts, a gap that closes, a gauge,
    a calendar page, an object that fits in May and not in July. If the cause can't be seen, pick another topic.
- **Last frame:** the payoff image, still moving. No fade to black, no end card; the video ends 0.5–1 s after the last word. This replaces BLACK_A/BLACK_B fades.
- **(12-08) The last 3 s hold the biggest motion of the short** (a crash, a chase, a crowd, a collapse) and then loop.
  A character holding a sign is not a payoff image.

## 4a. Framing for a vertical frame (added 2026-12-04)
**Problem:** our shots look cut off at the sides; the reference keeps every subject whole with background on both sides.

**Causes in our setup:**
- three.js `fov` is the **vertical** angle. On 9:16 the horizontal angle is only `2·atan(tan(fov/2)·9/16)`: fov 40 → **23° across**, which acts like a long lens.
- We placed cameras 3–7 m away and shot wide subjects: a wombat side-on, two characters side by side, a bridge. They spilled past both edges (wombat short 22–24 s; gut close-ups).

**Rules:**
- **The main subject is always whole:** its full silhouette fits inside the middle **80 % of the width** (10 % margin each side), with headroom. A close-up's subject is the head and shoulders, not the whole animal. Never crop a body at both sides at once.
- **Lens by subject width** (`LENS` in `video/src/shared/framing.ts`):
  - `wide` 62° (37° across): establishing shots, crowds, wide animals, two people at full body
  - `normal` 52° (30° across): default medium shots and waist-up two-shots
  - `portrait` 44°: one tall character
  - `tele` 36°: single-face close-ups only
  - Fov 40 is no longer the default.
- **Place cameras with `fitShot(box, from, LENS.x)`:** it computes the distance so the box fills ≤80 % of the width and ≤70 % of the height. It also lifts the subject above the caption band (`lift` 0.18 by default).
- **Compose for vertical:** one subject centred, or two subjects stacked in depth (one nearer and lower, one farther and higher) rather than side by side. Two characters side by side only waist-up on `normal`, standing close together.
- **Design characters tall and narrow:** hat or hair, head and body stacked, about 1 : 2.5 or taller. Wide animals face the camera or sit at ¾ view, not side-on, in medium shots.
- **Declare one subject box per camera setup** in `SUBJECTS` (story.ts; see the bridge template), then run `node video/scripts/framing_check.mjs <name>`. It reads the camera math only, so no rendering is needed. It must have **0 FAIL** (subject cut by an edge) before the draft. Fix any WARN (subject in the outer 10 %) unless the shot is a deliberate push-in.

## 4b. Mascot cameo (KC, `skill/MASCOT.md`)
- Every short stands alone (Lane B shorts share a society and cast, §1a, but no plot carries over). The mascot KC appears **once per short as a cameo**: a hidden
  Easter egg (peeking from a crate or window, in a crowd, on a poster), a witness who reacts, or the guy who gets
  blamed. He never narrates or explains, and nobody needs to know him to follow the story.
- **Never in the first 3 s, and never the subject of frame 1** (§0). The best spots are mid-story (15–35 s) or in the
  final frame as a loop-teaser.
- Keep him small to medium in frame and stay on him ≤ 1.5 s, so he rewards rewatches and comments ("found him at 0:23")
  without eating story time.
- Draw him with `drawMascot()` from `video/src/shared/mascot.ts` (poses hero / wave / point / sip / peek, expressions
  grin / smug / shock / laugh / wink). Never redraw or restyle him per short, and never give him features of a film or
  comic character.
- Note the cameo's time and form at the top of SCRIPT.md, and log it in ANALYTICS.md.

## 4c. Textured 3D look (Look v2, added 2026-12-08)
The full recipe is in SKILL.md ("Look v2: textured surfaces"). The rules every set must meet:
- **No flat-fill surface within 15 m of a lens.** Floors, walls, ground, rock, wood and metal each use a surface
  painter that gives colour **and** relief (map + normal map from one height field); a two-colour `wallTex` or a
  flat-plank `woodFloor` written inside a short is not allowed any more.
- **Detail at three sizes on every big surface:** large shapes (boards, blocks, strata), medium (per-piece tone
  change, chips, stains) and small (grain, speckle, pebbles). Lines alone are not detail.
- **Real geometry near the lens:** anything closer than 3 m has bevelled edges and real parts (stones, bolts,
  skirting, mouldings, window reveals), not a painted plane.
- **The sun is from the side or behind the subject, never behind the camera:** `sunAz` 30–80° and `sunEl` 25–45°
  (lights.ts: 0 = straight ahead, 180 = behind the camera; the Eiffel day shots sat at 120–140° / 48–58°, which is flat
  front light with no visible shadows). A cast shadow crosses the ground in every exterior shot, and characters cast
  shadows by day too. Interiors get a window light pool on the floor and wall.
- **Three depth layers** in every exterior: dressed foreground, the action, and a far layer (skyline, hills, canyon
  wall) with haze, under a sky with 3-tone clouds.
- **Atmosphere in at least 3 shots:** sun glare or a light shaft, dust, smoke, steam or sparks.
- **One strong colour pair per place** (orange rock against blue sky, red seats against dark wood), saturated.

## 4d. Character motion and acting (added 2026-12-08, the owner's review of the socks short)
**What was wrong:** characters either stood in one place or slid across the frame; the walk cycle was used once in the
whole short and its steps ran on time, not distance, so the feet skated; the two seated characters swayed like toys
(the whole card tilting); sitting became standing in one frame; and the mouth is fixed by the expression, so quoted
lines were "spoken" through a frozen grin.
- **Nobody glides.** A character whose position changes on screen uses a walk, run, tiptoe or climb cycle, and the
  cycle's phase comes from the **distance travelled** (one stride = 0.8 m × `stride`), never from time, so the feet
  stay planted. Starts and stops get 2–4 frames of lean-in and settle. A run has a forward lean, both feet off the
  ground mid-stride and pumping arms.
- **No pose pops.** A change between lying, sitting, standing and falling happens on screen through at least 2
  in-between drawings over 6–10 frames (push up on the hands, swing the legs down, stand), or off screen behind a cut.
  Never sitting in one frame and standing in the next within a shot.
- **Mouths speak.** The mouth is separate from the expression. On a character's quoted line the mouth runs through
  talk shapes (closed, small, wide, O, teeth) timed to that line's words in words.json, changing on twos (12 per
  second). Outside quoted lines the mouth is the expression's. The narrator's words never move a character's mouth.
- **Faces act; the default face is neutral.** No held grin or laugh: a smile needs a reason in the line. The
  expression changes on every line (§4) and passes through a blink or a 2–3 frame in-between. Eyes look at whoever is
  talking or at the thing being named, and the brows move with the feeling.
- **Hands talk.** Every quoted line gets a gesture: point, open palm, both hands up, finger wag, hands on hips,
  facepalm, arms crossed, counting on fingers, hand on chest. A gesture eases in with a small anticipation and
  overshoot, lands on the stressed word and holds ≤ 1 s. No arms hanging straight down while speaking.
- **Idle is alive, not a pendulum.** No whole-card sway. Idle is layered: breathing in the torso, the head following a
  beat later, a weight shift, a small hand fidget. Two characters in a shot never share a frequency or phase.
- **Soft things stay soft:** cloth and props bend with the body (`video/src/shared/cloth.ts`), never flat "cardboard".

**How: the shared character rig (`video/src/shared/actor/`, built 2026-12-09).** New shorts import their cast drawing
from here; they do not copy `toon.ts` from an older short.
- `toon.ts` draws the characters (`bodyFront`, `bodySide`). New options: `talk` (mouth shape, the expression keeps its
  eyes and brows), `gesture` (front: point, palm, up, wag, hips, facepalm, cross, count, chest, shrug, wave; side: point,
  palm, up, wag; blended by `k`), `mode: "rise"` with `pose` 0–1 (seated → standing, feet stay on the floor; run it
  backwards to sit down), `mode: "run"`, `feet` (planted footsteps), `breath`.
- `acting.ts` does the timing, as pure functions of the frame:
  - `gait(posAt, f, f0, f1)`: footsteps planted on fixed spots along the path, so a foot on the ground never slides,
    whatever the speed curve; the move starts and ends with the feet together; walk or run is chosen by peak speed.
    Side view: `bodySide(p, o, { mode: g.mode, feet: g.feet })`. Toward or away from the camera:
    `bodyFront(p, o, { mode: "march", phase: g.phase, amp: g.amp })`. Use the same `posAt` to place the card.
  - `talkShape(words, t)`: lip-sync for one quoted line from its words.json entries (Roman-script Hindi works).
  - `gestureK(f, f0, f1)`: anticipation, overshoot, settle, hold, ease out. Start it 6 frames before the stressed word.
  - `idle(t, seed)`: breathing, weight shift, lagging head and blinks, different for every seed.
  - `riseK(f, f0)`, `changeBlink(f, [frames])`: pose in-between progress; a blink across each expression change.
- **Check before any shot work:** `ActingTest` (`video/src/videos/actingtest/`, a flat 2D clip that renders in seconds)
  shows every rule once, and `video/scripts/actor_sheet.ts` draws a pose sheet. After changing the rig or designing a
  new cast member, the owner renders `ActingTest` and approves it.
  **Approved by the owner on 2026-12-09** (first render, placeholder characters): the rig is the standard from the
  next short on.
- **Limits:** front and side views only (a turn is a flip, so hide it in a cut or a fast move); lying → sitting is
  still a card roll in the cast code; a dress has no rise pose yet.

## 5. Captions (always on)
- One word at a time, white Montserrat 800 with a black outline, centred at 64 % of the height, hard swaps on each word (`video/src/shared/Captions.tsx`).
- `python3 video/scripts/make_captions.py <name>` writes `video/src/videos/<name>/captions.ts` from the final words.json. Check the spelling of names and numbers.
- Keep characters' faces above the caption band (about 58–70 % of the height). Frame faces in the upper half of the screen.
- Accent colour (yellow) only for 0–3 key numbers or punch words: `<Captions words={WORDS} style={{ accent: ["39", "eight"] }} />`.

## 6. Sound, title, packaging
- **Mix:** −14 LUFS integrated, true peak ≤ −1 dBTP (`audio/mix.py` template). Music stays under the voice. Add a SFX on every impact, reveal and sign flip.
- **Title:**
  - The mystery or question in plain words, 3–7 words, Title Case, no emoji, no all-caps. Examples: "Why Sailors Carried Storm Oil", "The Burglar Who Only Moved Furniture", "The Job Nobody Wants in Japan".
  - The title must not give away the reveal.
- **Description:** one line plus 3 hashtags. Never name the reference channel.

## 7. Channel safety (real, invented and brain-rot content)
- **Fiction must never pass as news about real people or real events:**
  - Invented stories use invented people and places, or a clearly absurd premise.
  - Don't put living real people, real companies or real brands into made-up events. No fake quotes from real people.
- **Real facts stay sourced** at the top of SCRIPT.md, and marked there: REAL / INVENTED CHARACTER / FICTION.
  - When an invented character is wrapped around a real mechanism, the mechanism must be true.
  - A pure fiction short must not claim "this really happened".
- **No misinformation that could hurt someone:** health or medical claims, dangerous "life hacks", elections, current disasters, finance tips. Brain rot is fine when nobody could act on it and get hurt.
- **Respect real tragedies:** no jokes about victims. Comedy goes on the doubters and the situation.
- **Family-safe** (cartoon style draws young viewers): no gore, no sexual content, no slurs, no stereotype jokes about a nationality, religion or caste, and no stunts kids could copy.
- **Original assets only:**
  - No copyrighted characters, logos, songs, game textures or meme clips. A game may be named in the voice but never shown.
  - Music and SFX are synthesized by us (audio/).
- **Never copy the reference's scripts, characters or shots:** same structure, our own stories.

## 8. QA before sending the draft
Quote the results in the hand-off message:
- [ ] `pace_check.py` PASS: 42–52 s, 3.4–4.2 words/s, ≤3 gaps > 0.4 s.
- [ ] §0: frame 1 shows a face plus the strangest image, already moving; line 1 opens on the weirdest words; first doubter by ~6 s; nothing off-putting in the first 3 s; the ending loops into line 1.
- [ ] §4b: one KC cameo, not in the first 3 s, ≤ 1.5 s on screen, noted in SCRIPT.md.
- [ ] Hook is a strange action or impossible claim with no reason given, and the first frame shows it.
- [ ] Doubter plus at least two quoted character lines; mechanism only in the last 10–15 s; ends on the payoff line.
- [ ] Shot list: ≥1 new picture per 1.5 s, no framing held > 2.5 s, nothing empty > 1 s.
- [ ] (12-08) Hard cuts ≤ 1 per 3 s; the rest is camera travel or 6–8 f crossfades. `motion_check.py` PASS on the
      draft render (near-static ≤ 25 %, median change ≥ 14, no frozen run), numbers quoted.
- [ ] (12-08) Line 1 has no outcome; one hero + one doubter; mechanism only in the reveal; no explainer board; ≤ 5 sign
      setups; every sign number and word matches the voice.
- [ ] (12-08) No frame with more than ~25 % plain floor or sky; CU heads ≥ 35 %, MS figures ≥ 60 % of the height.
- [ ] (12-08) §4c: no flat-fill surface near a lens, side or back sun with a cast shadow in every exterior, three depth
      layers, atmosphere in ≥ 3 shots; the last 3 s are the biggest motion.
- [ ] (12-08) Whisper heard every name and number correctly (or the take was respelled and redone).
- [ ] (12-08c) §4d: nobody glides (every move has a distance-locked cycle), no pose pops, lip movement on every quoted
      line, neutral default face, a gesture on every quoted line, no whole-card sway.
- [ ] `framing_check.mjs` 0 FAIL: every setup has a SUBJECTS box, the subject is whole inside 80 % of the width, the lens is chosen by subject width (§4a).
- [ ] ≥4 emotion FX, ≥2 in-world text gags, 5+ places.
- [ ] Captions generated and spell-checked; faces clear of the caption band.
- [ ] −14 LUFS mix; title follows section 6; safety checklist in section 7 ticked in SCRIPT.md.

## 9. Results log (after every upload)
48 h after publishing, the owner sends Studio screenshots (views, stayed vs swiped, **average % viewed**, retention curve, likes, subs,
traffic source). Add a row to `skill/ANALYTICS.md` with the story type, hook line, frame-1 description, length and
cameo, and re-read the table before pitching the next topic: pick more of what keeps people, drop what loses them.
