---
name: cartoon-3d-short
description: The steps for making a new short for the animated story-shorts channel (45-55 s, up to 65 s for an escalating story; 2D cartoon characters in a 3D world, three.js inside Remotion), from idea to final render. Use when starting a new short or moving one to its next stage (script, voice, picture, sound, draft, final).
---

# Making a short, step by step

Rules live in `RETENTION.md` (story, voice, picture, QA), `RENDERING.md` (renderer) and `CHARACTER_ACTING.md` (acting).
This file is the order of work, the commands and the traps.

## Steps
1. **Topic.** Read ANALYTICS.md, pitch 3–6 hooks that score 4 or 5 on the idea scorecard (RETENTION.md §1d), and let the
   owner pick. Facts and sources go at the top of `shorts/<name>/SCRIPT.md`, each marked REAL / INVENTED CHARACTER /
   FICTION, with the §7 safety line.
2. **Script** (RETENTION.md §2; example: `SCRIPT_example.md`). 14–18 lines, plus the ElevenLabs paste block. Once he
   approves the script, carry on to the draft without further check-ins.
3. **Voice.** From the owner's take, for `<name>`:
   1. Build `voice/voice.wav` (0.3 s lead, 1.7 s tail).
   2. `NODE_USE_ENV_PROXY=1 node tts/words.mjs shorts/<name>/voice/voice.wav shorts/<name>/voice/words.json`, then fix it
      by hand: Whisper can skip stretches and whispered lines.
   3. `python3 tts/tighten_gaps.py <name>` (every gap down to 0.28 s).
   4. `python3 video/scripts/pace_check.py <name>` must PASS (`--story` allows up to 65 s) before any picture work.
      Otherwise ask for a faster take or trim the script.
   5. Write `voice/seg_starts.json` (first word of each line), then run the short's `beats.py` → `beats.ts` and
      `audio/beats.json`.
   6. `python3 video/scripts/make_captions.py <name>` → `captions.ts`.
4. **Shot plan** (`story.ts`, from the starter template). Plan from word beats: each named thing is on screen on its word,
   and a visual reaction lands 0–3 frames before it. Every camera setup gets a `SUBJECTS` box.
5. **World and characters.** Follow the starter README, RENDERING.md and CHARACTER_ACTING.md.
6. **Sound.** Lock the picture's timing first; a later change to a cut means re-running the sound.
   - `shorts/<name>/audio/`: `node cuts.mjs && python3 make_audio.py` → `mix.wav`, stems and `cues.md`. Start from the
     latest short's pair; the shared instruments and SFX are in `audio/`.
   - Original score ducked under the voice, a synthesized SFX on every impact, reveal and sign flip. No synthesized
     voices, laughs or crowd chatter.
   - The owner's standard mix: music +3 dB, SFX −6 dB, voice unchanged; master −14 LUFS, true peak ≤ −1 dBTP.
7. **Checks in the workspace:** `npx tsc --noEmit`, `node scripts/check_transitions.mjs <name>` (counts the transition moves, each needs a reason, more than three is a warning; also runs by itself before every render), `framing_check.mjs` with 0 FAIL, and the headless world check with 0
   errors (commands in the starter README). `scripts/soupbars_check.ts` can also draw the characters and props as a line
   sheet for chosen frames: copy that to catch hidden faces and missed grips without rendering.
8. **Hand over the draft.** Update SCRIPT.md, commit, push, and give the owner the draft command with the check results.
   When he attaches the render, run `motion_check.py` and `look_check.py` (with `--night` for the scenes that are meant to be dark) on it, do the visual review (RENDERING.md §5),
   and tick RETENTION.md §8.
9. **Render commands (the owner's Mac).** The browser and concurrency flags are always needed; without them renders fail
   with "Target closed".
   ```
   cd ~/Desktop/animated-shorts && git pull && cd video
   npx remotion render src/index.ts <Name>Short out/<name>/draft.mp4 --scale 0.5 --props '{"post":{"dpr":0.5}}' --concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --codec h264 --crf 18
   ffmpeg -y -i out/<name>/draft.mp4 -i ../shorts/<name>/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest out/<name>/draft_sound.mp4
   ```
   Final, after approval: the same with `--scale 1`, no `--props`, `--crf 16` and `final` in the file names. 2K
   (`--scale 1.3333`) only if he asks. The `-map` flags matter: Remotion writes a silent audio track of its own.
   **Fixing one scene of a finished final** (tested 2026-12-28): render only its frames (`--frames=A-B`, same flags) and swap them in without re-encoding, if A and B+1 are key frames
   (hard cuts usually are; check with `ffprobe -skip_frame nokey`): `ffmpeg -i final.mp4 -map 0:v:0 -c copy -f segment -segment_frames A,B+1 -reset_timestamps 1 part%d.mp4`, then join
   part0, the new scene and part2 with `-f concat` and `-c:v copy`, and add `mix.wav`.
10. **Final QA:** `python3 video/scripts/short_qa.py <final.mp4> <outdir> [shots.json]` finds black, white, frozen and pop
    frames and checks loudness. After the upload, log the numbers in ANALYTICS.md.

## Readability traps (check every new prop and shot)
- A swing drawn as one rope that disappears behind the kid reads as a hanging: always two ropes to a wide plank.
- Red-brown puddles or streaks in blue night light read as blood: fade them or change the hue.
- Text on a mirrored card is reversed: draw the label mirrored back.
- Props closer than about 2 m to a lens become cut-off blobs at the frame edge. When a camera moves, re-check every prop
  near its new position. A foreground prop is recognisable or gone.
- A wall, door jamb, window edge or hat can hide a face even when `framing_check` passes: it only tests the frame edges.
- Flags: red with a yellow star reads as Vietnam's. Use a period-correct flag.
- Painted signs under a side sun go grey and unreadable: give the sign face an unlit material.
- Rails at chest height cut through characters: raise the lens so they cross the legs.
- Held props never cross a face or a neck.

## Gotchas
- Kenney nature-kit materials are teal: recolour them by material name.
- Pixel-sized post parameters must scale with resolution, or the draft and the final look different.
- Film grain stays off: it multiplies the file size and turns to mush on YouTube.
- Scratch `.ts` files inside `video/out/` break `tsc`: name them `.txt`.
- Remotion copies `public/` into a temp bundle for every render and never deletes it: if the Mac's disk fills up, delete
  the `remotion-webpack-bundle-*` folders in the temp folder.
