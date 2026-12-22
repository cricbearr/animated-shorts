# History: the studies behind the rules

Evidence, moved here word for word from RETENTION.md and RENDERING.md on 2026-12-22. Nothing in this file is an
instruction: the current rules are in RETENTION.md and RENDERING.md, and older statements below may have been replaced.
Read it only to check why a rule exists. The old renderer's look values, "Look v2" recipe and look-match loop
(published shorts only) are in git: `git show c97b1de:skill/SKILL.md`.

## Retention studies

### The study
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

### The 2026-12-08 check: our Eiffel short vs the reference's railroad short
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

### The 2026-12-13 check: the reference's burglar short vs our sticks, claps and socks uploads and bread draft 1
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

### The first second (2026-12-06)
Three shorts made under these rules: rat tails 52.5 % stayed / 47.5 % swiped, Lal Bihari 66 / 34, wombat 58 / 42.
All three got ~1.3–1.5K views in the first hours, then went flat: YouTube tested them on a small audience and stopped.
After the first ~12 s, the mystery-action shorts (rat tails, Lal Bihari) stay flat at about 58–60 % and end at about
46 %; wombat (an explainer) kept sliding to about 20 %. Every curve starts above 100 % (rewatches). So **the story holds;
the opening loses people.** Shorts that YouTube keeps pushing keep about 70–80 %. Our goal is
≤ 30 % swiped away. Per-short numbers live in `skill/ANALYTICS.md`.

### 1c. Small-channel study (2026-12-16): widen the world, keep the format
Five small channels the owner follows (Gus Tales 9.9K subs, Clip Chief 2K, I3eniii 2.4K, ShiftHappensStories 94K,
Afterhour Theory 34K): every Short's views read, and 8 hits and flops watched frame by frame with transcripts.
| Channel | Hits | Flops | What it is |
|---|---|---|---|
| Gus Tales | Mayor's curvy road 9.2M, samurai draw-cut 5.1M, two emperors 1.8M, train wheels are cones 458K | its first 5 (6–30K), the gunfight bluff 8K | our format almost exactly: backwards act, rival with stakes, "You see…" real mechanism, twist line; 47–55 s, 3.8–4.3 words/s |
| Clip Chief | house across a railway 3.8M, buying every pothole 568K | the giant 5.6K, the bakery apprentice 4.5K | a clever man beats a big system, then does it again bigger in the last line |
| I3eniii | the baker who burned his best bread 4.7M (74 s) | ~35 others at 1–39K, a fail-compilation start | flat 2D kindness-twist stories, "He X Every Day… On Purpose" titles |
| ShiftHappensStories | pizza paid in 4,000 pennies 46M, diesel in a sports car 24M, most others 0.1–5M | very few | first-person workplace karma, 2 min, dialogue-heavy, a callback line ending; the 46M hit turns on a real fact (1943 copper penny) |
| Afterhour Theory | Elon AI race in space 5.1M, CEO gossip 2.4M | plain explainers 3–5K | real people and news; breaks §7, not for us |

### Character motion: what was wrong in the socks short (2026-12-08)
**What was wrong:** characters either stood in one place or slid across the frame; the walk cycle was used once in the
whole short and its steps ran on time, not distance, so the feet skated; the two seated characters swayed like toys
(the whole card tilting); sitting became standing in one frame; and the mouth is fixed by the expression, so quoted
lines were "spoken" through a frozen grin.

### Surroundings: the reference's railroad short vs our sticks draft 1 (2026-12-12)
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

### Detail: the AC-in-winter car (2026-12-14)
Draft 1's car was a box with rod pillars, the fog showed the seat outlines through it, and the opening frame was a white
sheet; the owner asked for more detail and a car that looks real. What fixed it, and is the standard from now on:

## Shared renderer validation (2026-12-21)

Validation record (owner's M2 Mac, GPU, VisualBench unless noted; each run's `report.json` covers that run only):

| Preset / look | Run | Brightness (`look_check`) | Visual review |
|---|---|---|---|
| `day` + `sunlit` | Phase 4 runs 1–4 | 137–138, 0 % dark | Interiors and exteriors approved |
| `golden` | Phase 5 re-check (13:20) | 133, 0 % dark | Warm sky, long low shadows: approved |
| `overcast` | Phase 5 re-check (13:21) | 143, 0 % dark | Soft light, grey sky: approved |
| `night` | Phase 5 run 1 (13:12) | 101 overall; exteriors 71–88 (dark by design) | Exteriors readable: approved for exteriors only |
| StarterShort (`day`, `sunlit`) | Phase 5 (13:28) | 139, 0 % dark; motion PASS | Approved |

The bench's own cameras measure median change 13 under `golden` and `overcast` (14 needed). The motion gate judges a
short's cameras, not a preset: soft-light shorts need livelier moves (§3.4).

### Render timing

Measured on the owner's M2 Mac at 1080×1920 (Phase 4):

| | GPU (`--gl=angle`) | Software WebGL (`swangle`) |
|---|---|---|
| Shared renderer, bench scene | 0.10–0.11 s/frame | 2.3–2.9 s/frame (**~1.7× the old renderer's 1.4–1.7**) |
| Old renderer, bench scene | 0.10–0.11 s/frame | 1.4–1.7 s/frame |
| Start-up (texture painting + first frame) | ~6 s | ~23 s |
| Peak memory (Chrome process tree) | ~1.45 GB | ~1.7 GB |
