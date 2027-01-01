# Animated shorts channel: working notes for Claude

Production system for a faceless, 2D-animated story-shorts YouTube channel (sister channel of `cricbearr/cricket-ai`).
Each video is 45–55 s (up to 65 s for an escalating story), vertical 1080x1920: 2D cartoon characters in a 3D world,
rendered with three.js inside Remotion. Picture, music and SFX are all code; only the voice is external.

## Which file to read, and when

| Before you | Read |
|---|---|
| start a new short | `skill/SKILL.md` (the steps), `skill/RETENTION.md` (story, voice, picture and QA rules) |
| pitch topics | `skill/ANALYTICS.md` (results), then RETENTION.md §1–1d |
| build or change the picture | `skill/RENDERING.md`, `video/src/videos/starter/README.md` |
| plan the shots: **show the action, don't tell it**; camera; transition moves | `skill/DIRECTING.md` |
| build or animate characters in 3D (the newest look) | `skill/CHARACTER_3D.md` |
| animate drawn characters | `skill/CHARACTER_ACTING.md`, RETENTION.md §4d |
| build a prop the story turns on | `skill/RENDERING.md` §3.9 (hero prop standard, `video/src/shared/props/`) |
| draw KC | `skill/MASCOT.md` |
| draw Roshan (the Roshan Tales channel) | `skill/ROSHAN.md` |
| make a thumbnail | `skill/thumbnail-learnings.md` |

**Roshan Tales** is a second channel built here. Its format (one recurring lead, no KC cameo) comes from its own Claude
Project's instructions, which win over the channel rules below on what that channel makes.

If they disagree: this file > RETENTION.md > RENDERING.md > SKILL.md. `skill/HISTORY.md` holds the studies behind the
rules; it is evidence, not instructions.

## How the owner and Claude work
- Claude writes the script, code and sound. **Claude never renders, not even test stills:** the owner renders on his Mac
  (the cloud has no GPU, so it takes hours), reviews and approves. Claude hands him the commands in SKILL.md step 9.
- A low-res draft always comes first. The final render happens only after he approves the draft.
- Claude reviews every render he attaches, frame by frame, before starting the next draft.
- Commit and push straight to `main`. Each short lives in its own folders.
- Published shorts are never edited: they keep their own copied renderers and import only `shared/framing.ts`.
- Keep replies short, in plain words, with no unrequested extras.

## Channel rules
- **Our own work only.** Stories, characters, voice and assets are ours. `skill/references/` is private style study: never
  upload it, copy from it or name that channel. Never draw or borrow from Krrish or any film character.
- **Every short stands alone:** new characters and places, no recurring cast, no continuing plot. The mascot KC makes one
  cameo per short, never in the first 3 s, at most 1.5 s on screen.
- **Content:** real facts, invented characters around a real mechanism, or pure fiction, within the safety rules in
  RETENTION.md §7. Real facts are sourced at the top of each `SCRIPT.md`, and every fact line is marked REAL /
  INVENTED CHARACTER / FICTION.
- **Ideas** are scored before scripting (RETENTION.md §1d) and made only at 4 or 5 out of 5.
- **Titles:** plain curiosity, 3–7 words, Title Case, no emoji, no all-caps, no spoiler.
- **Captions** are always on, one word at a time. English only.
- **After each upload,** log the owner's Studio numbers in `skill/ANALYTICS.md`.

## Voice
- ElevenLabs v3, voice **Alex** ("Alex - Upbeat, Energetic and Clear"), stability 50, similarity 75, speed 1.1–1.15.
- The free plan blocks library voices over the API, so Claude writes the tagged lines as one paste block, the owner
  generates the take on elevenlabs.io and attaches it, and Claude builds everything from that file.
- Tags only where a line needs colour: [excited], [shouting] on quoted lines, [laughs], [sarcastic]. No [pause], no
  whole-line [whispers], no "..." between sentences: they put 17–25 gaps into our early shorts.
- The API key is in the Claude Project's instructions (ask the owner if it's missing). If a job needs it, pass it as `ELEVENLABS_API_KEY` on the command
  line only. Never commit it, write it to a file or repeat it in a reply.

## Session setup (fresh cloud workspace each chat)
1. `cd video && npm ci`
2. `cd tts && npm ci --ignore-scripts` (onnxruntime's postinstall download is blocked; the bundled Linux binary works).
3. numpy, scipy, ffmpeg and Chrome are preinstalled.
4. The Whisper model downloads into `models/` (not committed) on the first run of `tts/words.mjs`; run it with
   `NODE_USE_ENV_PROXY=1`.
5. Kenney CC0 props are in `assets/kenney/` (Nature Kit, Fantasy Town Kit; the town kit needs its `Textures/colormap.png`).
   Copy the models a short uses into `video/public/<name>/kenney/`. kenney.nl is not reachable from here.
   For houses and trees use the approved shared set first (RENDERING.md §3.8).

## Where things go
- Per short: `shorts/<name>/` (`SCRIPT.md`, `voice/`, `audio/`, `beats.py`) and `video/src/videos/<name>/`, registered in
  `video/src/Root.tsx`.
- New shorts start from `video/src/videos/starter/`, not from an older short.
- A reusable fix goes into `video/src/shared/`; a fix for one short stays in that short.
- The pipeline began as github.com/mromidev/claude-animated-shorts (MIT, `skill/LICENSE`).
