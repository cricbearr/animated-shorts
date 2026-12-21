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

## The 2026-12-13 check: the reference's burglar short vs our sticks, claps and socks uploads and bread draft 1
The four uploads were sampled every 0.5 s (all frames read as sheets, plus 0.1 s bursts on three moments); bread
draft 1 the same way. The burglar short is the closer match to our format than the railroad short of §4e: rooms in a
house, two or three people. **One reference short only, and socks is our best short (78 % stayed) with the look
measured here, so these are look-matching rules, not proven causes.** The rules are in §4f and marked **(12-13)**.

| Measure | Reference (burglar, 58 s) | sticks (49 s) | claps (51 s) | socks (52 s) | bread draft 1 (52 s) |
|---|---|---|---|---|---|
| Mean brightness (0–255, `look_check.py`) | 144 | 108 | 92 | 94 | 124 (first 17 s: 102, the rest: 135) |
| Dark samples (brightness < 110) | 20 %, only the scenes the story sets at night | not measured | not measured | not measured | 31 %; 88 % of the first 17 s (`night` preset on an evening kitchen) |
| Mean saturation (0–1) | 0.45 | 0.53 | 0.60 | 0.64 | not measured |
| Places and lighting states | about 10 (18–20 setups) | 4; the hall line-up returns 6 times, about half the runtime | one house at night, about 8 setups | one bedroom for 50 of 52 s | kitchen in 2 lights, shop, counter, cutaway, hallway |
| People per shot | 1–2, centred and large | up to 10 in a row | 4–5 | 1–2 | 1–2 |
| Longest single setup | about 5 s | – | – | – | 14 s (the slice cutaway, 33–47 s) |
| Overlay symbols and comic word bursts | almost none: the emotion is pose and face | shock lines, sweat, yellow circles | hearts, "CLAP!", zzz | about 10 kinds | about 10 bursts (KNOCK!, SNAP!, CLONK!, BOING!, POP!, SLAM!, BONK!…) |
| Captions | 70 % down, heavy black stroke, never coloured | 64 %, thinner stroke, across torsos and faces | same | same | same |
| Finish | mostly sharp, glow only on lamps and windows | purple wash, vignette, bloom, blurred foreground floor | same | same | same in the first 17 s |
| Last shot | medium, character large | wide | wide | wide | wide, people about 20 % of the height |

**What the reference's rooms look like:**
- Bright by default. Night is a clear blue and only where the story is at night; day ↔ night changes mark the beats
  (one happens inside a shot, 24–25.5 s).
- Simple rooms: big calm colour areas with soft texture (carpet pile, floorboards) and 5–8 props. Each prop is a chunky
  rounded shape in one flat colour that contrasts with the wall behind it (a teal fridge on a yellow wall), with an
  outline as heavy as the characters'.
- The head is the lightest shape in the frame with the heaviest outline, so it reads at thumbnail size. (Their white
  heads are their design: never copy them. We get the contrast with our own skin tones and wall colours.)
- The picture is the thing the line names: a ruler on the floor, the fridge against the door, a peephole view, the bed
  from above, dents in the carpet, the key.
- Slow pushes and arcs that end on the subject; a few special lenses (fisheye peephole, top-down, floor-level macro).

**Bread draft 1's fridge against the reference's:** ours was a tall flat blue-grey slab on a blue wall with thin lines,
rivets and handle hairlines; theirs is rounded, teal on yellow, thick-outlined and big in frame. The gap was outline,
colour contrast and shape, not the amount of detail (our frames are busier than theirs).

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
- **Length 45–55 s** (about 170–210 words); up to 65 s only when the story has the §1c escalation beat (a rival or
  villain, and a bigger repeat or callback after the reveal). The ending must loop back into line 1.

## 1. Topic: one direction (2026-12-10)
**The channel makes one kind of short: the everyday-paradox story (the socks format).** Socks got 78 % stayed and 29K
views in 48 h, against about 1.2–1.5K for every other style (`skill/ANALYTICS.md`). The two-lane plan (real-person
loopholes plus a strange-rule society with a recurring cast) was dropped on 2026-12-10: the society test stalled at
1.2K, and the rule-world draft (`shadow`) was parked.

**The promise:** why an everyday thing works the way it does, told as a 45–50 s story. A hero does something that
sounds backwards, a doubter mocks him, and the real reason lands at the end.

**Topic test (all must pass before a script):**
- **Lived it:** everyone has seen, used or felt it (cold feet, a hot car, ice in drinks, phone batteries, queues,
  traffic, sleep, food, money). No obscure history or niche science.
- **A real mechanism with a surprising answer:** physics, the body, chemistry, psychology or money. It must be true and
  sourced (§7), and the answer must flip what people assume.
- **A backwards hook:** one sentence where a person does the thing that seems wrong ("He pulls on thick wool socks to
  make his body colder.").
- **Fresh:** search YouTube Shorts first. If it's a fact most people already know, or other channels have it, drop it.
- **Timely:** check the calendar. Prefer the season or an event 1–2 weeks away (socks went out in December), and
  publish a few days ahead.
- **Universal:** English, no country-only references. Our audience is US 36 % > India 28 % (socks).
- **Avoid:** topics whose face is off-putting (§0), and topics that are only a science lecture with no person in them.

**Story shape:** follow §2. In short:
- the hero doing the backwards thing in frame 1
- a doubter (roommate, sibling, parent, friend) who laughs or argues, with two quoted lines
- the hero's result getting stronger in 3–4 beats
- the reason in the last 10–15 s, through one everyday analogy
- the doubter's comeuppance, looping back to line 1

**Characters and sets are new for every short.**
- Draw each short's people with the shared rig (`video/src/shared/actor/`: `toon.ts` drawing, `acting.ts` timing), sized to that script: outfits, hair, builds.
- There's no recurring cast and no shared set. The only recurring character is the KC cameo (§4b).
- Build each short's places (a bedroom, a kitchen, a street) at Look v2 quality (§4c).

## 1b. Occasional formats (added 2026-12-14, the owner's call)
The socks format stays the main format (about 2 of every 3 shorts). For a change, other shorts can use one of these.
Log the format in the `Type` column of ANALYTICS.md so each one is judged on its own numbers.

**A. What-if (pure imagination, FICTION).** Show the viewer what would happen if something impossible came true:
"What if an AI had an IQ of one million?", "What if everyone could hear each other's thoughts?". There is **no hero vs
doubter**; the story is the chain of consequences.
| Time | Beat |
|---|---|
| 0–3 s | **The premise as a strange image, already happening:** "Tomorrow morning, every phone on Earth can read your mind." Line 1 says the premise; no "Imagine…" or "What if…" opener (§2 line rules). |
| 3–10 s | **Day one, the fun side:** what's great about it, shown on one everyday person or "you" (second person). |
| 10–35 s | **4–5 consequences, each bigger and each a new picture:** your home, your job or school, the city, the world. One funny or dark-funny turn in the middle. |
| 35–45 s | **The catch nobody expected:** the twist that flips the premise. Anchor it in a real fact where you can (marked REAL and sourced in SCRIPT.md). |
| last line | **Punchline that loops** back to line 1. No moral, no "and that's why…". |
- One guide character (or "you") carries it; other people are crowds and one-liners.
- Keep the consequences in the everyday world viewers know (phones, school, traffic, food, money), so the universal
  "I've lived this" pull stays.
- Family-safe and light: no doom, no real people, no real brands, no fiction passed off as news (§7). Every fact line is
  marked FICTION in SCRIPT.md, and real anchors are marked REAL.
- §0 (frame 1), §3 (voice), §4–§5 (picture, captions) and §6 (titles) still apply. Title is the question in plain
  words: "What If AI Got Too Smart?", "The AI That Played Dumb".

**B. Real mystery (space, WW2, history).** A true, little-known story with a strange image: "Four soldiers lift a
40-ton tank." Use the §2 mystery-action formula; the doubter can be anyone who witnesses it (a farmer, an enemy
spotter), or there can be none when the mystery itself is the question. It must pass the freshness check (§1).

**C. Trickster folk tale.** A loophole tale in our own words (`sticks`). Rare: sticks got 2.5K with low likes.

## 1c. Small-channel study (2026-12-16): widen the world, keep the format
Five small channels the owner follows (Gus Tales 9.9K subs, Clip Chief 2K, I3eniii 2.4K, ShiftHappensStories 94K,
Afterhour Theory 34K): every Short's views read, and 8 hits and flops watched frame by frame with transcripts.
| Channel | Hits | Flops | What it is |
|---|---|---|---|
| Gus Tales | Mayor's curvy road 9.2M, samurai draw-cut 5.1M, two emperors 1.8M, train wheels are cones 458K | its first 5 (6–30K), the gunfight bluff 8K | our format almost exactly: backwards act, rival with stakes, "You see…" real mechanism, twist line; 47–55 s, 3.8–4.3 words/s |
| Clip Chief | house across a railway 3.8M, buying every pothole 568K | the giant 5.6K, the bakery apprentice 4.5K | a clever man beats a big system, then does it again bigger in the last line |
| I3eniii | the baker who burned his best bread 4.7M (74 s) | ~35 others at 1–39K, a fail-compilation start | flat 2D kindness-twist stories, "He X Every Day… On Purpose" titles |
| ShiftHappensStories | pizza paid in 4,000 pennies 46M, diesel in a sports car 24M, most others 0.1–5M | very few | first-person workplace karma, 2 min, dialogue-heavy, a callback line ending; the 46M hit turns on a real fact (1943 copper penny) |
| Afterhour Theory | Elon AI race in space 5.1M, CEO gossip 2.4M | plain explainers 3–5K | real people and news; breaks §7, not for us |

**What the hits share, and the rules it sets for us:**
1. **Story first, real mechanism as the twist that wins.** Plain explainers flop everywhere (Afterhour's, our alien zoo);
   a story with no real mechanism flops too (Gus's gunfight, 8K).
2. **Widen the world.** Besides the viewer's own home (socks, bread), the hero can be in a storybook world: a town and
   its mayor, a railway, a mint, a rink, a mountain, a samurai village. The mechanism must still be something the
   viewer can picture or try (curves keep you awake, a sliding blade cuts, ridges show a shaved coin).
3. **A rival or villain with stakes by 10 s:** "whoever builds the worst road gets fired", the rich man who laughs,
   the company that won't reroute. A clever underdog beating someone bigger is the engine.
4. **One beat after the reveal:** the hero repeats the trick bigger ("this time he wanted the speed bumps", "he'd
   already bought the next piece of land"), karma lands, or a callback line returns ("Paid in full"). Then loop.
5. **Length follows the story:** hits ran 47–74 s (Shift's 2 min). Ours: 45–55 s, up to 65 s with beat 4 (§0).
6. **Hits come after misses:** Gus's first 5 flopped, I3eniii's one hit gave most of its subs, Clip Chief went 2 of 4.
   Keep volume up in the format; don't switch formats after one miss.
- Titles that worked: "Why the Mayor Hated This Road", "The Samurai Who Can Cut Everything", "Why This Man Built His
  House on Railway Tracks", "The Man Who Bought Every Pothole in Town": a person plus the backwards act, no answer.
- Not for us: real-people gossip and news (Afterhour), fail compilations (reused content).
- Possible later test: first-person karma that turns on a real fact (Shift's pennies), only after the §1c story lane
  has 5+ uploads.

## 1d. Idea scorecard: run it before scripting (2026-12-20, from 20+ uploads)
Every short is decided by "stayed to watch". The pattern is sharp: ≥74 % stayed went to 10–29K
(socks 78 %, coldphone 78 %, bread 74 %, coin 86 %, cow eyes 84 %), and ≤70 % stayed stalled at 1–3K, every time.
Score the idea on five yes/no questions. **Make it only at 4 or 5.**
1. **Familiar object:** is it something nearly every viewer has touched or seen (a coin, bread, a phone, socks, a cow)? Not a
   car-only, mountain, history or one-country topic.
2. **Wrong-looking act in frame 1:** does the hero do something that looks wrong or absurd to that object (freezing
   bread, a phone down the shirt, eyes painted on a cow's backside, shaving a coin)?
3. **Hidden answer:** can a viewer NOT guess the reason from the title plus line 1? A title that already gives the verdict
   ("Never Puts a Wet Phone in **Rice**") or a line that says the answer ("digs in **to stay warm**") fails.
4. **Physical mechanism you can show:** cold, air, starch, light, metal, eyes, not psychology, history or
   social behaviour (claps failed here).
5. **Not already viral:** it hasn't been a big news or trend story ("rice doesn't dry phones" was 2024 news; "AC
   clears fog" is a known driving tip; "snow caves are warm" is igloo knowledge).
Back-test: socks, coldphone, bread and coin score 5, cow eyes 4.5. Rice scores 2, snow cave 1, AC in winter 3, claps 2.5,
sticks 1, the alien zoo 1, and the history and animal-fact shorts 1–2.
- Write the title as "Why He [the wrong-looking act]", with no answer and no verdict word.

## 2. Script formula: the mystery action (45–55 s, about 3.8 words/s, 170–210 words)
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
- **Emotion FX** (effect cards in cast.ts): sweat drop, steam puffs from the head, face turning purple or red with anger, tear streams, shock lines, question marks, sparkle on a grin, "Z z z" sleep, dizzy stars. **(12-13) At most 4 FX moments per short** (was "at least 4"), drawn on the character, and **at most 1 comic word burst** ("KNOCK!", "SLAM!"); see §4f. Pose, face and gesture carry the emotion (§4d).
- **In-world text gags:** painted signs, labels and posters that tell the story or add a joke: "DAYS SINCE LAST CRASH 7" flipping to 0, "FIRST LINE IN GETS IT ALL!", a button labelled "FIRE EMPLOYEE", "TREE TOWING – CASH ONLY". At least 2 per short. Sign faces get an unlit material (SKILL.md readability traps). Text is short, in caps and English.
- **Dressed worlds:** a place is never just a wall and a floor. **(12-13) For rooms this means 5–8 bold, readable props, not more objects** (§4f); crowds and market stalls are for exteriors, shown once as a short wide.
- **(12-08) No empty lower half.** Plain floor, road or sky may fill at most ~25 % of a frame. `fitShot`'s lift pushes
  the subject up and leaves floor under it, so for every medium and wide shot: drop the camera to 0.3–1.2 m and tilt
  up, or put a recognisable foreground prop in the bottom third, or cover the ground with detail and a cast shadow (§4c).
- **(12-08) Characters fill the frame:** in close-ups the head is ≥ 35 % of the frame height, in medium shots the
  figure is ≥ 60 %. A character smaller than 25 % of the height is a wide and counts against the 20 % wide budget.
- **(12-08) Signs support the acting; they never replace it.** At most 5 sign setups per short, none the only subject
  for longer than 1.2 s, and no explainer board: a rule like "officials take bribes" is acted out (a hand under a desk,
  coins sliding). Numbers and words on a sign match the voice exactly ("7,000 tons" spoken means "7,000 TONS" painted).
- **Many places:** 5–9 distinct places or times of day per short (palace, courtyard, hill at sunset, night walls, rubble at dawn…). **(12-13) Angles of one room count as one place.** A one-room story gets its variety from at least 3 lighting states and at least 2 cutaways outside the room.
- **Explanation shots:**
  - Cutaway or cross-section diagrams in the same toon style: inside the jar with pendulum and rods, the ground cut open with a glowing fault, rails expanding.
  - The analogy gets its own mini-scene (blowing on soup, a car on a bend), ≤ 3 s.
  - **(12-08) Show the mechanism as a physical change over time:** a colour that shifts, a gap that closes, a gauge,
    a calendar page, an object that fits in May and not in July. If the cause can't be seen, pick another topic.
- **Last frame:** the payoff image, still moving. No fade to black, no end card; the video ends 0.5–1 s after the last word. This replaces BLACK_A/BLACK_B fades.
- **(12-08) The last 3 s hold the biggest motion of the short** (a crash, a chase, a crowd, a collapse) and then loop.
  A character holding a sign is not a payoff image. **(12-13) The payoff lands on a medium or close shot** (figure ≥ 60 %
  of the height); all three uploads and bread draft 1 ended on a wide with small people.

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
- Every short stands alone, with its own characters and places. The mascot KC appears **once per short as a cameo**: a hidden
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
  **(12-13) And bright:** the pair comes from the paint, not from a coloured light or grade over the whole frame (§4f).

## 4d. Character motion and acting (added 2026-12-08, the owner's review of the socks short)
**What was wrong:** characters either stood in one place or slid across the frame; the walk cycle was used once in the
whole short and its steps ran on time, not distance, so the feet skated; the two seated characters swayed like toys
(the whole card tilting); sitting became standing in one frame; and the mouth is fixed by the expression, so quoted
lines were "spoken" through a frozen grin.
- **Nobody glides.** A character whose position changes on screen uses a walk, run, tiptoe or climb cycle, and the
  cycle's phase comes from the **distance travelled** (one stride = 0.8 m × `stride`), never from time, so the feet
  stay planted. Starts and stops get 2–4 frames of lean-in and settle. A run has a forward lean, both feet off the
  ground mid-stride and pumping arms.
- **(12-21, soupbars review) An ordinary walk is `stroll`, not `march`.** In the front view `march` lifts the knees
  75 units and bobs 2.5 %: the owner read it as skipping. People walking in a story use `mode: "stroll"` with `lift`
  ~40 (and `gait()` phase/amp); `march` is for soldiers and comic stomps only.
- **(12-21) Climbing is done with the hands and feet.** Hands grip real points in the world (a sill, a bar, a rope knot:
  draw the arms with `noArms` + `over`, the hands at `onCard()` of those points so they stay planted), the body pulls up
  to the hands with a knee lifted, and a rope is climbed hand over hand (alternate grips, feet stepping). A card that
  just rises or slides with its arms up reads as flying.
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

## 4e. Surroundings detail (added 2026-12-12, frame study of the reference's railroad short vs our sticks draft 1)
The reference's railroad short (65 s) was stepped through one frame per second. Its characters are simpler than ours
(round white heads); the WORLD carries the detail. What it does in almost every frame:
- **Low cameras, ground in focus range:** most shots sit 0.3-1.0 m high, often just above the rails, tilted up. The
  ground is only the bottom 15-30 % of the frame, and it is the most detailed thing in it: hundreds of separate ballast
  stones in 5-6 colours, sleepers with grain, a rail with a specular line.
- **Three layers behind the subject:** a textured near wall (canyon strata, carriage planks), mid structures (telegraph
  poles, cranes, a bridge, a station front with dozens of windows and a clock tower), a far layer in haze (mesas, cloudy
  sky). Never a bare wall.
- **Interiors dressed up to the ceiling:** the railway car has a planked ceiling with beams, two hanging lamps with bloom,
  red velvet booths, a table, windows with a view; the station has an iron-and-glass roof, bunting, brick arcades.
- **Light you can see:** a sun disc with glare, rim light, lamp bloom, smoke plumes, sparks, long shadows, warm against cool.
- **Hero props get macro inserts** at prop scale (the calipers on the rail gap) with the foreground stones thrown out of focus.
- **Props are physical and readable:** a newspaper with an engraving, labelled crates, flags, umbrellas, deck chairs, each
  shaded and casting a shadow. In-world text is big and part of the set (banners, carriage names), never floating.
- **Speed:** fast fly-throughs and whip moves carry directional motion blur and streaked textures.

**Our sticks draft 1 against it:** cameras at 1.2-1.6 m looking down left 30-40 % of many frames as flat floor and a big,
low-detail rug tile; brick-sized courses made the palace read as a modern brick wall; ceilings were bare; the night wide
(27 s) was an almost empty blue frame; the fanned sticks crossed Birbal's neck in frame 1.

**Rules from now on:**
- **Ground first.** Every floor within ~4 m of a lens carries small real geometry (stones, petals, leaves, straw, lamps,
  debris, sandals) on top of a relief painter (`marbleRelief`, `ashlarRelief`, `pavingRelief`...). Carpets are single
  designed carpets (`persianRug`, mapped once, with borders and fringe), never a repeated rug tile.
  **(12-13) Outdoor ground only.** Indoor floors follow §4f: soft texture, a calm pattern and a light pool, with no
  scattered crumbs, petals or specks (in sticks and bread draft 1 they read as noise).
- **Low cameras.** Medium and wide shots of standing people are taken from <= 0.62 m and tilt up; the sticks `story.ts`
  `setupCam` enforces it (`keepHeight` opts a deliberate high angle out). Floor <= 25 % of the frame (§4).
- **Architecture at its real scale:** big blocks, panels, frames, arches, niches, at least two relief elements on every
  wall the camera sees (`detail.ts`: `blindArch`, `dadoPanels`). Every set gets a ceiling or sky treatment (beams,
  coffers, rafters, clouds), because low cameras see it.
- **Visible light and atmosphere in every place:** light shafts with dust motes (`Motes`), smoke or steam (`Smoke`), lamps
  with a glow AND a light pool on the floor.
- **Hero props get one macro insert** with shallow focus.
- **Held props never cross a face or a neck:** check new props on a 2D cast sheet before shot work (the fan now opens at
  the right shoulder).
- Next to build: directional motion blur on whip moves and fly-throughs (not in the pipeline yet).

## 4f. Clean, bright look (added 2026-12-13, the burglar-short check)
Where this section disagrees with §4c, §4e or SKILL.md's look values, this section wins.
- **Day is the default light.** Every scene uses the `day` preset (`lights.ts`) unless a line says night, evening or
  dawn. Night scenes take ≤ 25 % of the runtime, and a night room is lamp-lit to a warm, readable level. No blue or
  violet wash over day scenes: check the preset's `shade`/`lift` and the grade's `tintS`/`tintM` (`grade.ts`).
  If the premise is a night story, light the room bright enough to pass the gate and move the doubt, the analogy or
  the payoff to day where the script allows.
  Gate: `python3 video/scripts/look_check.py <draft.mp4>` must PASS (mean brightness ≥ 130, dark samples ≤ 30 %).
- **Light changes mark the beats:** at least 2 lighting states per short, each tied to a line ("that night", "by morning").
- **Sharp, clean finish:** vignette strength ≤ 0.1 (`grade.ts` `vig`); bloom only on lamps and the sun; lens blur
  (`dofAt`) only on single-face close-ups and macro inserts. Medium and wide shots are sharp edge to edge, and the
  floor in front of a standing figure is never blurred.
- **Hero props are bold.** A hero prop is anything a character touches or a line names (the fridge, the loaf, the heater).
  - Chunky rounded silhouette; one flat body colour, one shade tone and one highlight. No rivets, panel lines or
    hairline handles.
  - Outline in the cards' ink colour (`INK`) and at the cards' weight. The world ink pass is about 5 px at 1080
    (`ink.ts` `widthNear`), thinner than the characters' outline, so raise it for the prop or draw the prop with the card pen.
  - Its colour differs from the wall behind it in hue and in brightness (teal on yellow, red on cream). Never
    blue-grey on a blue wall. Judge it on a still in the scene's own light.
  - It fills ≥ 30 % of the frame height on the line that names it.
- **Rooms are simple.** 5–8 props per room, each readable on a 180 px-wide thumbnail of the frame. Walls and floors
  carry soft texture in two close tones (§4c still applies: no flat fill). A floor pattern is large, regular and
  two-colour (a checker is fine): no multi-colour patchwork, no specks, no hard shadow bands striping the floor.
- **The head reads first.** Whatever the skin tone, the wall behind a head differs from the skin and the hair clearly
  in brightness and hue (no tan head on an orange or brown wall, no dark hair on a dark wall). The card tint of the
  scene's light (`charTint`) must not pull the face toward the wall colour.
- **One or two people per shot.** A shot longer than 1.5 s holds at most 2 people. A crowd, a line-up or a family
  table is shown once as a wide of ≤ 2 s; after that the story is told on one or two faces.
- **Floor and figure size are checked on the draft sheets.** §4's "plain floor ≤ 25 %" and "figure ≥ 60 %" were broken
  by many shots in all three uploads and in bread draft 1. `framing_check.mjs` only tests that the subject is inside the frame, so
  read the 0.5 s sheets of the draft for wides with the people in the top third.
- **No setup longer than 5 s.** A setup is one place with one subject, whatever the camera does. A cutaway diagram
  gets ≤ 4 s per visit and ≤ 8 s in total, and the reveal uses at least 3 different pictures, with the hero or the
  doubter back on screen between diagram visits (bread draft 1 held the slice cutaway for 14 s).
- **Calm camera:** pushes and arcs that end on the subject. No foreground legs, table edges or furniture wiping
  across the lens. Camera roll is an accent, not on every shot (the reference rolls in about half its shots).
- **FX budget:** ≤ 4 FX moments, ≤ 1 comic word burst, none in the first 3 s unless it is the hook image (§4).

## 4g. Detail level (added 2026-12-14, the owner's review of the AC-in-winter short, drafts 1-4)
Draft 1's car was a box with rod pillars, the fog showed the seat outlines through it, and the opening frame was a white
sheet; the owner asked for more detail and a car that looks real. What fixed it, and is the standard from now on:
- **Hero vehicles and machines are modelled, not boxed.** Build them from a side-profile extrusion with rounded edges
  (real silhouettes, wheel-arch cut-outs) plus the parts people know them by: lights with lenses and glowing strips, a
  grille, trim and shut lines, mirrors, handles, proper wheels (tyre sidewall, spoked rim, disc, caliper), glossy paint
  (Phong through `twoTone`). Template: `video/src/videos/acwinter/car.ts` (copy it and recolour/reshape per short).
- **Anything people sit inside is hollow.** A solid body hides whatever sits below its top surface (the dash clock
  vanished under the "bonnet" in draft 3): split it into blocks around the cabin (front, rear, side slabs, floor).
- **Interiors are dressed:** dash with instruments and vents, seats with bolsters, inserts and headrests on posts, door
  trims, headliner, a small personal prop (the pine air freshener).
- **Glass is visible as glass:** a light tint, a glare streak, rain drops on the outside, a frit border on a windshield.
  A fogged pane joins the ink pass (so the outlines behind it vanish) and its wiped patches are placed where each face
  shows from the current camera.
- **Hands that reach in are whole forearms,** with the sleeve running off the frame edge, sized to the prop they touch;
  never a small floating hand card ("poking sticks"). **Palms stay round (2026-12-20, the owner):** the rig's round
  hand shape everywhere, reaching hands included; no knuckles, fingers or nails, no extra effort on realistic palms.
- **Size face close-ups by the real head:** the rig's heads are about 0.48 m tall with hair or a cap (not 0.26 m), so a
  CU box is about 0.6 x 0.7 m or the crown gets cut.
- **Two people side by side in a vertical frame** are filmed from a 3/4 angle (about 30 degrees) so their heads stack in
  depth and the lens can come closer.
- **Review every draft yourself first:** pull 0.5-1 s frame sheets from the owner's render (`ffmpeg -ss T -i draft.mp4
  -frames:v 1`) and look for buried props, things passing through solids (a card leaning through a closed door, a pole
  through a glass), cut heads, and set dressing that blocks a shot (a hedge filling the frame).

## 4h. The shared stylized renderer (added 2026-12-21, visual overhaul Phases 1-5)
Every new short is built on the shared renderer (`video/src/shared/render`, `shared/build`, `shared/actor/card.ts`;
template `video/src/videos/starter/`). Its picture standards are in `skill/RENDERING.md`; published shorts are not
touched. For shorts on the shared renderer these earlier rules change (everything else in this file still applies):
- **§4c surfaces:** made with the shared painters through `pbr()` (anti-repetition on by default); "no flat fill near a
  lens", the side/back sun, cast shadows, three depth layers and atmosphere in ≥ 3 shots all stay. SKILL.md's "Look v2"
  values and `lights.ts` presets are the old renderer's: use `PRESETS` in `shared/render/lighting.ts`.
- **§4f hero props:** strong silhouette, a colour that contrasts with the wall in hue and brightness, ≥ 30 % of the
  frame height on its line, a real material lit by the scene. No card-weight outline: the world has no ink pass any
  more (character outlines stay).
- **§4f lens blur:** restrained depth of field is allowed on medium shots (`dofAt` cInf ≤ 5); environment-led wides
  stay sharp; the floor in front of a standing figure is never blurred.
- **§4 / §4f figure size:** mediums ≥ 60 % of the height and CU heads ≥ 35 % stay. New shot size: **environment-led**
  (the place carries the shot, the character ~20–40 % of the height, whole and readable), ≤ 3 s per setup, ≤ 30 % of the
  runtime, never the payoff. It replaces the "wide" budget for these shots.
- **§4f floors:** real materials with variation (boards, flagstones, mud, cobbles) instead of two-colour patterns; still
  no specks, patchwork or hard shadow bands striping a floor.
- **Brightness and the gates are unchanged:** `day` by default, `look_check.py` ≥ 130, reached with light and exposure
  (presets), never by lifting shadows. A lighting preset is used only once `PRESET_STATUS` marks it verified.
- **Keep the camera moving:** without world ink, frames change a little less; long ease-outs are where `motion_check`
  fails. End moves on the subject, but don't let a shot settle to a stop for more than ~1 s.

## 5. Captions (always on)
- One word at a time, white Montserrat 800 with a heavy black outline, hard swaps on each word (`video/src/shared/Captions.tsx`). **(12-13) Centred at 70 % of the height with a 16 px stroke** (was 64 % and 12 px: the word sat across torsos and faces, and the outline was thinner than the reference's).
- `python3 video/scripts/make_captions.py <name>` writes `video/src/videos/<name>/captions.ts` from the final words.json. Check the spelling of names and numbers.
- Keep characters' faces above the caption band (about 64–76 % of the height). Frame faces in the upper half of the screen.
- **(12-13) Accent colour (yellow) on at most 1 punch word per short** (was 0–3; the reference never colours a word): `<Captions words={WORDS} style={{ accent: ["39"] }} />`.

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
- [ ] `pace_check.py` PASS: 42–55 s (≤65 s with `--story` when the §1c escalation beat is in), 3.4–4.2 words/s, ≤3 gaps > 0.4 s.
- [ ] §0: frame 1 shows a face plus the strangest image, already moving; line 1 opens on the weirdest words; first doubter by ~6 s; nothing off-putting in the first 3 s; the ending loops into line 1.
- [ ] §4b: one KC cameo, not in the first 3 s, ≤ 1.5 s on screen, noted in SCRIPT.md.
- [ ] Hook is a strange action or impossible claim with no reason given, and the first frame shows it.
- [ ] Doubter plus at least two quoted character lines; mechanism only in the last 10–15 s; ends on the payoff line.
- [ ] Shot list: ≥1 new picture per 1.5 s, no framing held > 2.5 s, nothing empty > 1 s.
- [ ] (12-08) Hard cuts ≤ 1 per 3 s; the rest is camera travel or 6–8 f crossfades. `motion_check.py` PASS on the
      draft render (near-static ≤ 25 %, median change ≥ 14, no frozen run), numbers quoted.
- [ ] (12-08) Line 1 has no outcome; one hero + one doubter; mechanism only in the reveal; no explainer board; ≤ 5 sign
      setups; every sign number and word matches the voice.
- [ ] (12-08) No frame with more than ~25 % plain floor or sky; CU heads ≥ 35 %, MS figures ≥ 60 % of the height
      (12-21, shared renderer: environment-led shots 20–40 %, ≤ 3 s each, ≤ 30 % of the runtime, never the payoff, §4h).
- [ ] (12-12) §4e: low cameras on medium/wide shots, real small geometry on every near floor, relief on every wall in
      frame, a ceiling or sky treatment, visible light + atmosphere in every place, no held prop across a face or neck.
- [ ] (12-08) §4c: no flat-fill surface near a lens, side or back sun with a cast shadow in every exterior, three depth
      layers, atmosphere in ≥ 3 shots; the last 3 s are the biggest motion.
- [ ] (12-13) §4f: `look_check.py` PASS on the draft render (brightness ≥ 130, dark ≤ 30 %, numbers quoted; every
      dark window is a night scene in the script); `day` preset by default; vignette ≤ 0.1, no blur on mediums and wides.
- [ ] (12-21) Shared renderer: the `skill/RENDERING.md` §5 visual review is done on the draft (character integration,
      silhouettes, materials, light, depth, composition, continuity, artefacts) and the headless world check passes.
- [ ] (12-13) §4f: every hero prop has a card-weight outline (shared renderer: a strong silhouette and real material, §4h), a colour that contrasts with its wall and ≥ 30 % of the
      frame height on its line; 5–8 props per room; no specks or patchwork on indoor floors; heads clear of their wall.
- [ ] (12-13) §4f: ≤ 2 people in any shot over 1.5 s; no setup > 5 s; a diagram ≤ 4 s per visit and ≤ 8 s in total;
      the payoff on a medium or close shot; draft sheets read for floor-heavy wides.
- [ ] (12-08) Whisper heard every name and number correctly (or the take was respelled and redone).
- [ ] (12-08c) §4d: nobody glides (every move has a distance-locked cycle), no pose pops, lip movement on every quoted
      line, neutral default face, a gesture on every quoted line, no whole-card sway.
- [ ] `framing_check.mjs` 0 FAIL: every setup has a SUBJECTS box, the subject is whole inside 80 % of the width, the lens is chosen by subject width (§4a).
- [ ] (12-13) ≤ 4 emotion FX moments and ≤ 1 comic word burst; ≥2 in-world text gags; 5+ places (angles of one room
      count once; a one-room story has ≥ 3 lighting states and ≥ 2 cutaways).
- [ ] (12-14) §4g: hero vehicles/machines modelled (not boxed), hollow where people sit, glass reads as glass, reaching
      hands are whole forearms with round palms, CU boxes sized to the real head; own frame-sheet review of the previous draft done.
- [ ] Captions generated and spell-checked, at 70 % with ≤ 1 accent word (12-13); faces clear of the caption band.
- [ ] −14 LUFS mix; title follows section 6; safety checklist in section 7 ticked in SCRIPT.md.

## 9. Results log (after every upload)
48 h after publishing, the owner sends Studio screenshots (views, stayed vs swiped, **average % viewed**, retention curve, likes, subs,
traffic source). Add a row to `skill/ANALYTICS.md` with the story type, hook line, frame-1 description, length and
cameo, and re-read the table before pitching the next topic: pick more of what keeps people, drop what loses them.
