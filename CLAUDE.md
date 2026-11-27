# Animated shorts channel — working notes for Claude

Production system for a faceless, 2D-animated story-shorts YouTube channel (sister channel of `cricbearr/cricket-ai`).
Each video is ~55–70 s, vertical 1080x1920, 2D cartoon characters in a 3D world, rendered with three.js inside Remotion.
Everything is code: picture (three.js + Canvas2D), music and SFX (Python synthesis). Only the voice is external.

The full pipeline, look values and gotchas are in `skill/SKILL.md` (from github.com/mromidev/claude-animated-shorts, MIT).
Follow it, with the overrides below. Where SKILL.md and this file disagree, this file wins.

## The owner's ground rules
- Faceless. Narration is **ElevenLabs** (Sarvam is retired), voice **Mike** (library voice `zfc8CJQpe8Kqyl0vvCzo`):
  dramatic, emotional storytelling, directed with v3 audio tags ([dramatic], [whispers], [shouting], [sad] ...) per line.
  The account is on the free plan, which blocks library voices over the API: Claude writes the tagged lines, the owner
  generates the take on elevenlabs.io and attaches it; Claude builds voice.wav and runs `tts/words.mjs` (Whisper) for
  word times, then hand-checks (Whisper can skip stretches and whispered lines). English only.
- Claude never renders (not even test stills): it hands the owner the draft and final render commands for his Mac.
- Claude writes the script, code and sound. The owner renders on his Mac, reviews and approves.
- Stories, characters and voice are always our own. `skill/references/` is style study only: never upload, copy or name that channel.
- Facts must be real and sourced (sources at the top of each `SCRIPT.md`). Jokes are researched real facts.
- Always send a low-res DRAFT first. Render the final only after the owner approves.
- Keep replies short; no unrequested extras.

## Overrides to SKILL.md
- Paths: the Remotion project is `video/` (shorts in `video/src/videos/<name>/`, registered in `video/src/Root.tsx`).
  Per-short script, voice and sound live in `shorts/<name>/` (`SCRIPT.md`, `voice/voice.wav`, `voice/words.json`, `audio/`).
- Final export: 1080x1920 by default (`--scale 1`). 2K (`--scale 1.3333`) only if the owner asks.
- Voice: owner's take → `voice/voice.wav` (0.3 s lead, 1.7 s tail) → `node tts/words.mjs` → `words.json` (hand-fix) →
  `seg_starts.json` (first word of each line) → `python3 beats.py` (word beats → `video/src/videos/<name>/beats.ts` +
  `audio/beats.json`). With a paid plan, `tts/elevenlabs.py episode` + `voice/assemble.py` do it via the API instead.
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
  src/videos/bridge/   reference short "The Bridge That Fell for a Song": copy it for each new short
  scripts/             bridge-stills.mjs, sbs_sheet.py, bridge_merge.py, bridge_shots.py, short_qa.py
audio/                 sound templates: timeline.py, sfx*.py, music.py, instruments.py, dsp.py, mix.py
tts/                   sarvam.py (voice), words.mjs (word timings), transcribe.mjs (pronunciation check)
shorts/<name>/         per-short SCRIPT.md, voice/, audio/
skill/                 SKILL.md, SCRIPT_example.md, references/ (style study only)
```

## Published so far
- none yet
