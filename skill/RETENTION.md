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
  a date, a place or "In 1902". Hook ≤ 2.5 s.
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
- **Pick from these five types (2026-12-06).** Run 2–3 of each type and compare stayed-to-watch % in ANALYTICS.md before settling on one:
  1. **Someone beats the system with a clever trick:** loopholes, scams, workarounds, proving you're alive (Lal Bihari, our best opening).
  2. **Why does an everyday thing work the way it does?** Traffic, trains, food, phones, money. A bigger test audience, because everyone already cares.
  3. **A real story with a ridiculous rule or official:** bans, laws and schemes that backfired, told around a person.
  4. **A real start with a fake brain-rot ending:** a real event that escalates into absurd fiction (the emu war). Keep or drop by its numbers.
  5. **Indian stories, told in English,** if Studio → Audience → Geography shows mostly Indian viewers.
- **Avoid:** topics whose face is off-putting (§0), and topics that are mostly a science explanation.
- **Allowed:** real facts, invented characters around a real mechanism, and pure "brain rot" fiction (absurd made-up stories). Stay inside the channel-safety rules in section 7.
- **Test before writing:** can the hook be one sentence where someone does something that sounds stupid or impossible? If not, pick another topic.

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

## 3. Voice
- Mike voice, read as **fast, continuous storytelling**: 3.6–4.1 words/s with the drama in the wording, not in pauses.
- ElevenLabs settings:
  - Speed 1.1–1.15.
  - Use tags only where a line needs a colour: [excited], [shouting] on quoted lines, [laughs], [sarcastic].
  - No [pause], no [whispers] on whole lines, no "…" between sentences: these created our 17–25 gaps.
- Pipeline after the owner's take:
  1. Build voice.wav and words.json (Whisper, then hand-fix).
  2. `python3 tts/tighten_gaps.py <name>` cuts every gap to 0.28 s. `--keep word` leaves one deliberate beat, at most one or two per short.
  3. `python3 video/scripts/pace_check.py <name>` must PASS before any shot work.
  4. If the take is slow, ask for a re-take at a higher speed, or trim the script. `ffmpeg -af atempo=1.06` is a last resort (≤1.08); re-run Whisper after it.

## 4. Picture: shot and acting rules (story.ts, cast.ts, toon.ts)
- **First frame:** the hook's character mid-action, filling the frame. No establishing shot, title card or fade-in.
- **Cadence:** a new picture (cut, crossfade or strong camera move to a new subject) every **1–1.5 s**. One script line usually has 2–4 shots.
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
- **Many places:** 5–9 distinct places or times of day per short (palace, courtyard, hill at sunset, night walls, rubble at dawn…).
- **Explanation shots:**
  - Cutaway or cross-section diagrams in the same toon style: inside the jar with pendulum and rods, the ground cut open with a glowing fault, rails expanding.
  - The analogy gets its own mini-scene (blowing on soup, a car on a bend).
- **Last frame:** the payoff image, still moving. No fade to black, no end card; the video ends 0.5–1 s after the last word. This replaces BLACK_A/BLACK_B fades.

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
- Every short is a standalone story; there's no series. The mascot KC appears **once per short as a cameo**: a hidden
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
- [ ] `framing_check.mjs` 0 FAIL: every setup has a SUBJECTS box, the subject is whole inside 80 % of the width, the lens is chosen by subject width (§4a).
- [ ] ≥4 emotion FX, ≥2 in-world text gags, 5+ places.
- [ ] Captions generated and spell-checked; faces clear of the caption band.
- [ ] −14 LUFS mix; title follows section 6; safety checklist in section 7 ticked in SCRIPT.md.

## 9. Results log (after every upload)
48 h after publishing, the owner sends Studio screenshots (views, stayed vs swiped, retention curve, likes, subs,
traffic source). Add a row to `skill/ANALYTICS.md` with the story type, hook line, frame-1 description, length and
cameo, and re-read the table before pitching the next topic: pick more of what keeps people, drop what loses them.
