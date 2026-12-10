# Animated shorts channel — working notes for Claude

Production system for a faceless, 2D-animated story-shorts YouTube channel (sister channel of `cricbearr/cricket-ai`).
Each video is ~45–50 s, vertical 1080x1920, 2D cartoon characters in a 3D world, rendered with three.js inside Remotion.
Everything is code: picture (three.js + Canvas2D), music and SFX (Python synthesis). Only the voice is external.

The full pipeline, look values and gotchas are in `skill/SKILL.md` (from github.com/mromidev/claude-animated-shorts, MIT).
Follow it, with the overrides below. Where SKILL.md and this file disagree, this file wins.

**`skill/RETENTION.md` is mandatory for every short** (study of 2026-12-01: the reference's 10 most-viewed shorts vs our
first 5, frame by frame + word-timed transcripts). It sets the topic test, the mystery-action script formula, voice
pace, shot cadence, acting/FX, in-world sign gags, captions, title style, channel safety and the pre-draft QA list.
Order of authority: this file > RETENTION.md > SKILL.md.

**2026-12-08 check (Eiffel vs the reference's railroad short):** our picture was static and flat (55 % near-static
steps vs 11 %, 38 hard cuts vs 12, flat-fill sets, sun behind the camera). New rules are marked (12-08) in RETENTION.md
(§0 line 1, §2, §3, §4, §4c, §8) and the surface recipe is "Look v2: textured surfaces" in SKILL.md. Every draft must
pass `python3 video/scripts/motion_check.py <draft.mp4>` (the owner runs it on his render, or attaches the draft).

**2026-12-08 topic plan (marked (12-08b) in RETENTION.md §1, new §1a):** two lanes only, replacing the five-type
rotation. Lane A: a real person beats the system. Lane B: the strange-rule society ("In this society, every…"), one
reusable Indian housing-society set (Golmaal Dham Society: name only on the gate board, never spoken) and a recurring
original cast. Never open on the gate; a short may end at it when the story calls for it. The next three shorts are Lane B, the first two in
Hinglish as a test (English narration, Hindi only in the characters' quoted taunts). Every topic passes the freshness check, the "seen it, used it, lived it" test and the calendar check.
**2026-12-10 update to Lane B (RETENTION.md §1a top, `skill/RULE_WORLD.md`):** borrow (Hinglish test 1) stalled at 1.2K
(62.7 % stayed), so Lane B is now English only, "this building" (no gate board, no Hindi, no ₹), a visible-mark rule
with real stakes, a first-person underdog narrator, a family heart and an emotional twist; title = the rule. Next: `shadow`.

**2026-12-08 acting rules (RETENTION.md §4d, from the owner's review of the socks short):** nobody glides (walk and run
cycles locked to distance), no pose pops (sit → stand gets in-betweens), mouths move on quoted lines, neutral default
face with real expressions, hand gestures on every quoted line, layered idle instead of the toy-like sway.
The rig that does this is `video/src/shared/actor/` (`toon.ts` drawing, `acting.ts` timing): every new short imports its
cast from there. `ActingTest` is its test clip; the owner renders it after any rig or cast change.

## The owner's ground rules
- Faceless. Narration is **ElevenLabs** (Sarvam is retired), voice **Alex** ("Alex - Upbeat, Energetic and Clear",
  ElevenLabs library voice, stability 50 / similarity 75; from 2026-12-08, replacing Mike `zfc8CJQpe8Kqyl0vvCzo`):
  fast, continuous, expressive storytelling (3.6–4.1 words/s, speed 1.1–1.15 on elevenlabs.io); the drama comes from the
  words, not pauses. v3 tags only where a line needs colour ([excited], [shouting] on quoted lines, [laughs],
  [sarcastic]); no [pause], no whole-line [whispers], no "..." between sentences (they caused our 17–25 gaps per short).
  The account is on the free plan, which blocks library voices over the API: Claude writes the tagged lines, the owner
  generates the take on elevenlabs.io and attaches it; Claude builds voice.wav and runs `tts/words.mjs` (Whisper) for
  word times, then hand-checks (Whisper can skip stretches and whispered lines). English by default; Hinglish for the Lane B
  language test (RETENTION.md §1a).
- Claude never renders (not even test stills): it hands the owner the draft and final render commands for his Mac.
- Claude writes the script, code and sound. The owner renders on his Mac, reviews and approves.
- Stories, characters and voice are always our own. `skill/references/` is style study only: never upload, copy or name that channel.
  The Lane B cast comes from stock types of colony life: never a recognisable version of a TV show's character, never a re-told episode.
- Content: real facts, invented characters around a real mechanism, or pure brain-rot fiction are all allowed, as long as
  they cannot cause trouble for the channel (RETENTION.md §7: no fiction passed off as news about real people/events,
  no fake quotes from real people, no harmful misinformation, family-safe, original assets only). Real facts stay
  sourced at the top of each `SCRIPT.md`; every fact line is marked REAL / INVENTED CHARACTER / FICTION.
- Captions are always on (one word at a time, `video/src/shared/Captions.tsx`).
- Every short stands alone: no continuing plot. Lane B shorts share one society and a recurring cast (RETENTION.md §1a).
  The mascot **KC** (`skill/MASCOT.md`, original design, `video/src/shared/mascot.ts`)
  makes one cameo per short: never in the first 3 s, ≤1.5 s on screen. Never draw or borrow from Krrish or any film character.
- The first second decides everything (RETENTION.md §0, from our analytics): frame 1 shows a face plus the strangest
  image, already moving; line 1 opens on the weirdest words; setup ≤5 s; nothing off-putting in the first 3 s.
- After each upload, log the owner's Studio numbers in `skill/ANALYTICS.md` and re-read it before pitching topics.
- Titles: plain curiosity titles, 3–7 words, Title Case, no emoji, no all-caps, no spoiler (RETENTION.md §6).
- Always send a low-res DRAFT first. Render the final only after the owner approves.
- Keep replies short; no unrequested extras.

## Overrides to SKILL.md
- Paths: the Remotion project is `video/` (shorts in `video/src/videos/<name>/`, registered in `video/src/Root.tsx`).
  Per-short script, voice and sound live in `shorts/<name>/` (`SCRIPT.md`, `voice/voice.wav`, `voice/words.json`, `audio/`).
- Final export: 1080x1920 by default (`--scale 1`). 2K (`--scale 1.3333`) only if the owner asks.
- Voice: owner's take → `voice/voice.wav` (0.3 s lead, 1.7 s tail) → `node tts/words.mjs` → `words.json` (hand-fix) →
  `python3 tts/tighten_gaps.py <name>` (every gap → 0.28 s) → `python3 video/scripts/pace_check.py <name>` (must PASS:
  42–52 s, 3.4–4.2 words/s, ≤3 gaps > 0.4 s; else ask for a faster take or trim the script) →
  `seg_starts.json` (first word of each line) → `python3 beats.py` (word beats → `video/src/videos/<name>/beats.ts` +
  `audio/beats.json`) → `python3 video/scripts/make_captions.py <name>` (→ `captions.ts`). With a paid plan, `tts/elevenlabs.py episode` + `voice/assemble.py` do it via the API instead.
- Framing: three.js fov is vertical (fov 40 = 23° across on 9:16), which is why our shots were cut at the sides. Lens by
  subject width (`LENS`), cameras via `fitShot()`, a `SUBJECTS` box per camera setup, and
  `node video/scripts/framing_check.mjs <name>` must show 0 FAIL before every draft (RETENTION.md §4a).
- Verification: verifier rounds use whatever model the session runs on; keep rounds to what the look actually needs (usage limits).

## Session setup (fresh cloud workspace each chat)
1. `cd video && npm ci`
2. `cd tts && npm ci --ignore-scripts` (onnxruntime's postinstall download is blocked; the bundled Linux binary works).
3. Python: numpy + scipy (preinstalled). ffmpeg: preinstalled. Chrome: `/usr/bin/google-chrome`.
4. Whisper model downloads on first run of `tts/words.mjs` into `models/` (not committed). Run it with `NODE_USE_ENV_PROXY=1`.
5. The ElevenLabs key is in the Claude Project's instructions: take it from there (ask the owner only if it's missing) and pass it as
   `ELEVENLABS_API_KEY` on the command line only. Never commit it, write it to a file, or repeat it in replies.
   api.elevenlabs.io must be on the workspace network allowlist (claude.ai Settings > Capabilities). Free tier: 10k chars/month.
6. Kenney CC0 props: both full kits are stored in `assets/kenney/` (Nature Kit 2.1: 329 models; Fantasy Town Kit 2.0: 167 models
   + `Textures/colormap.png`, which its models need). Copy the models a short uses into `video/public/<short>/kenney/`
   (the bridge list is `KENNEY` in `video/src/videos/bridge/world.ts`). Never download them again: kenney.nl is not reachable here.

## Rendering (on the owner's Mac; these commands are for him)
- Mac: always `--concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
  (without them renders fail with "Target closed"). Draft: `--scale 0.5 --props '{"post":{"dpr":0.5}}'`.
- Stills: `cd video && REMOTION_TMP=/tmp/remotion-tmp COMP=<CompId> node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5`
  (software WebGL `swangle` by default; `GL=angle` on a machine with a GPU).
- Cloud speed (2 cores, no GPU): ~14 s per half-scale still, ~4 s per frame at 1080p → a 67 s short is ~2+ hours at 1080p.
  A foreground command is capped at 10 min, so render in frame ranges (`--frames=a-b`, ~140 frames each) and concat with ffmpeg,
  or do the final render on the owner's PC (GPU: ~10 min per short).
- Video: `npx remotion render src/index.ts <CompId> out/<name>/video.mp4 --gl=swangle --browser-executable=/usr/bin/google-chrome --codec h264 --crf 16`
- Mux the sound: `ffmpeg -i video.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k final.mp4`

## Folder map
```
video/                 Remotion project (three.js)
  src/videos/bridge/   template short "The Bridge That Fell for a Song": copy it for each new short (has <Captions>)
  src/shared/          Captions.tsx (burned-in word captions, Montserrat from public/fonts/, OFL),
                       framing.ts (LENS presets, fitShot, judge: vertical-frame framing math),
                       mascot.ts (KC mascot: drawMascot poses/expressions, palette)
                       actor/ (shared character rig, RETENTION.md 4d: toon.ts = drawing with talk mouths, gestures,
                       sit-to-stand, run; acting.ts = planted footsteps, lip-sync, gesture easing, idle)
  src/videos/actingtest/  flat 2D test clip of the rig (composition `ActingTest`, placeholder characters)
  scripts/             bridge-stills.mjs, sbs_sheet.py, bridge_merge.py, bridge_shots.py, short_qa.py,
                       pace_check.py (voice pace gate), make_captions.py (words.json -> captions.ts),
                       framing_check.mjs (subject-inside-frame gate, no rendering), mascot_sheet.ts (KC concept sheet),
                       motion_check.py (draft mp4: near-static share, hard cuts, frozen runs),
                       actor_sheet.ts (pose sheet of the shared rig, a design sheet like mascot_sheet.ts)
audio/                 sound templates: timeline.py, sfx*.py, music.py, instruments.py, dsp.py, mix.py (-14 LUFS)
tts/                   elevenlabs.py, words.mjs (word timings), tighten_gaps.py (cut pauses), transcribe.mjs, sarvam.py (retired)
shorts/<name>/         per-short SCRIPT.md, voice/, audio/
skill/                 RETENTION.md (mandatory rules), ANALYTICS.md (results log), MASCOT.md + mascot_concept.png,
                       SKILL.md, SCRIPT_example.md, references/ (style study only)
```

## Published so far
Numbers and lessons for every short are in `skill/ANALYTICS.md`: aliens, cows, wombat, beer flood, pistol shrimp
(before RETENTION.md), then Lal Bihari (`mritak`), rat tails (`rattails`), the emu war (`emuwar`) and the Eiffel Tower
(`eiffel`, 2026-12-07) and socks (`socks`, 2026-12-08: the first breakout, 29K views in 48 h, 78 % stayed, US > India).
