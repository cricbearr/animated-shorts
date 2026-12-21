---
name: cartoon-3d-short
description: Make a ~45-50 s vertical cartoon story short in the "2D characters in a colourful 3D world" style (flat bean-head cartoon cards with ink outlines, painted 3D town/world with black ink lines, saturated sky, depth-of-field backgrounds, gliding cameras, voice narration, synthesized SFX + march-style music), rendered with three.js inside Remotion. Proven on "The Bridge That Fell for a Song" (2026-10-31). Use when the user asks for another video "like the bridge video", "like the soldiers/bridge short", "in that cartoon 3D style", a history/science story short with cartoon characters in 3D, or says "use the cartoon short skill".
---

# Cartoon 3D story short (three.js + Remotion)

> **New shorts use the shared stylized renderer** (`skill/RENDERING.md`, template `video/src/videos/starter/`). The look
> values in this file (Look v2, `lights.ts`, `ink.ts`, `cardShade`) describe the OLD renderer that published shorts keep;
> the pipeline, script, sound and render parts still apply.
>
> **Read `skill/RETENTION.md` first.** It holds the story, voice, shot-cadence, caption and safety rules from the
> 2026-12-01 study of the reference's top-10 shorts vs ours, and it overrides the script and pacing parts of this file.

Proven example: **The Bridge That Fell for a Song**. It is an original 67 s short about the 1831 Broughton bridge and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of your Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Script, voice and sound: `~/bridge-short/`.
- Style research: `references/`.

The style reference is a channel studied privately (`references/`: STYLE_BIBLE.md, reports/*.md, frames/).
- Those videos are private study material. Never upload, publish or send them.
- Never copy their scripts, characters or shots. Story, characters and voice are always OUR OWN.
- Never say the channel's name in a voice-over or description.

User rules that apply (CLAUDE.md wins where they differ):
- Captions ON: one word at a time (`video/src/shared/Captions.tsx`, RETENTION.md §5). In-world signs/labels are wanted.
- English only.
- Voice: fast, continuous storytelling (3.6-4.1 words/s, ≤3 gaps > 0.4 s), drama in the words, not in pauses.
- Content: real facts, invented characters around real mechanisms, or pure brain-rot fiction, within RETENTION.md §7.
- Standard mix: music +3 dB, SFX -6 dB, voice unchanged; master -14 LUFS.
- Final export 1080x1920 (`--scale 1`); 2K only on request.
- "Just do it" once the script is approved.

## Pipeline
1. **Topic and facts** (RETENTION.md §1). A strange-sounding action whose reason is a real mechanism, told as a story with a
   hero and a doubter, plus one everyday analogy for the reveal. Facts with sources at the top of `SCRIPT.md`, each marked
   REAL / INVENTED CHARACTER / FICTION, plus the §7 safety line. Pitch 3-6 hooks to the owner and let him pick.
2. **Script** (RETENTION.md §2: the mystery-action formula, 45-50 s, ~3.8 words/s, 170-190 words, 14-18 lines; first-second rules in §0):
   - **Hook (0-3 s):** someone doing something that sounds stupid or impossible, NO reason ("He sawed gaps into a railroad every 39 feet.").
   - **Stakes (3-10 s):** "You see, ..." what is at risk, who is against him.
   - **Doubters + escalation (10-40 s):** mocking, 3-4 growing beats, ≥2 short quoted character lines.
   - **Turn (40-50 s):** what he predicted starts happening.
   - **Reveal (50-60 s):** "You see, ..." the real mechanism through one everyday analogy, first time it is explained.
   - **Payoff, then stop:** the doubter pays or the twist lands; no outro/moral/extra fact; ideally loops into the hook.
   - Example: `skill/SCRIPT_example.md`. Never describe on screen what the viewer already sees.
3. **Voice.** Owner's ElevenLabs take (speed 1.1-1.15, sparse tags) → `voice.wav` → `words.json` (Whisper, hand-fixed) →
   `python3 tts/tighten_gaps.py <name>` → `python3 video/scripts/pace_check.py <name>` must PASS → `seg_starts.json`,
   `beats.py`, and `python3 video/scripts/make_captions.py <name>`. Everything is timed to the tightened words.json.
4. **Shot plan** in `story.ts`: copy `templates/bridge/` (the final bridge source, same as `src/videos/bridge/` of your Remotion project) to `src/videos/<name>/`, register a new composition next to `BridgeShort` in `src/Root.tsx`, and rename it.
   - `SHOTS`: id, a/b frames, light day/golden, crowd mode, `tau` story time.
   - `XFADE`: crossfades at place/time changes.
   - `FLASH_AT`: a white flash after the hook.
   - `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`.
   - `KICKS`: impact flip-shakes.
   - `DOF`/`dofAt`: lens blur per beat.
   - `FOREGROUND`: near framing props.
   - Every visual reaction lands 0-3 frames before its word.
   - **Camera travel, not cuts (RETENTION.md §4, 2026-12-08):** at most one hard cut per 3 s; the other new pictures
     are follow moves, push-ins/orbits that end on a new subject, whip pans or fly-throughs with motion blur, and 6-8 f
     crossfades. Build each place as one continuous space. Nothing frozen for 1 s: every hold has a push-in plus
     motion in frame. No frame with more than ~25 % plain floor or sky: low lens (0.3-1.2 m) tilted up, or a foreground prop.
   - **Cadence (RETENTION.md §4):** a new picture every 1-1.5 s (2-4 shots per line), no framing held > 2.5 s, nothing
     empty > 1 s; plan from word beats so every named thing is on screen on its word; first frame = hook character
     mid-action (no establishing shot, no fade-in); 5-9 places/times; cutaway diagrams + an analogy mini-scene for the
     reveal; last frame = payoff image, video ends 0.5-1 s after the last word (no black fade).
   - **Framing (RETENTION.md §4a):** fov is VERTICAL, so fov 40 is only 23 deg across on 9:16. Pick the lens from
     `LENS` (shared/framing.ts) by subject width, place cameras with `fitShot()`, declare a `SUBJECTS` box per setup,
     and run `node video/scripts/framing_check.mjs <name>` (0 FAIL) before handing over the draft.
5. **World.** Surfaces, sun, shadows and atmosphere follow "Look v2: textured surfaces" below (RETENTION.md §4c).
   - `lights.ts`: LIGHTS plus the LOOK sky/river/cloud palette per light.
   - `shade.ts`: two-tone shading and `untone()`.
   - `build.ts`: town, houses and Kenney CC0 kit props, recoloured, with sight-line culling of anything blocking a camera.
   - `paint.ts`: HD Canvas2D painted textures with seams painted in as dark tints.
   - `world.ts`: sky shader, fog = horizon colour, river, per-frame posing, sun frozen per shot and camera-relative.
6. **Characters.**
   - `toon.ts`: the Canvas2D `Pen` drawing API, 600x1000 design canvas, soles at y = 975, bean heads, stick limbs, plum variable-width outline, face library.
   - `cast.ts`: camera-facing billboards, crowds, effect cards, blinks, walk cycles. All billboards go on the `NOINK` layer.
   - `cardshade.ts`: cards lit by the scene light, no emissive.
   - **Acting (RETENTION.md §4):** characters big (CU/MS most of the time, faces above the caption band at 64-76 %
     height), a new expression and pose on every line, two-shots for confrontations, at most 4 emotion FX moments and 1 comic word burst (RETENTION.md §4f; was ≥4 FX cards)
     (sweat drop, steam puffs, purple/red angry face, tears, shock lines, ?, sparkle, Zzz, dizzy stars).
   - **World gags:** ≥2 in-world text signs/labels that tell the story or add a joke (unlit sign material). Rooms get 5-8 bold,
     readable props and clean floors (RETENTION.md §4f); dense dressing and crowds are for exteriors.
7. **Post** (`Bridge.tsx` + `ink.ts` + `lensblur.ts` + `grade.ts`).
   - Composer order: ink → lens pre → lens main → bloom → NEUTRAL tone map → grade (MSAA 4).
   - Every pixel parameter scales with output height / 1920.
8. **Sound** (`~/bridge-short/audio/`: timeline.py, sfx_gen.py, sfx.py, music.py, instruments.py, dsp.py, mix.py).
   - Event table → synthesized SFX plus an original score ducked under the voice.
   - Output: mix.wav (48 kHz, exact length), stems and cues.md.
   - Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.
9. **Look checks.** Run `node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5`.
   - Motion gate on the draft render: `python3 video/scripts/motion_check.py <draft.mp4>` must PASS (near-static
     ≤ 25 %, median change ≥ 14, hard cuts ≤ 1 per 3 s, no frozen run ≥ 1 s). It lists every frozen run and cut time.
   - Set `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx` to render a sandbox copy.
   - Make side-by-sides against reference frames with `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
   - Send them to an Opus max verifier: 1-3 images, a ≤200-word verdict.
10. **Final render.**
    - `npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1.3333`
    - Mux with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent audio track).
    - QA: `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json` checks every frame for black, white, frozen and pop frames, plus loudness and sheets.
    - Retention QA: tick RETENTION.md §8 and quote the results in the draft hand-off.
    - Fix anything it finds, then run a deep Opus audit.
11. **Deliver.** SendUserFile the final mp4, update memory, write notes.

## Final look values (bridge after 4 verifier rounds; all in `templates/bridge/`)
Start every new short from `templates/bridge/` (copy to `src/videos/<name>/`): the look lives in these values, the
story lives in story.ts / build.ts layout / cast.ts roles. Opus max scores at the end: colour day 7, golden 5-6,
lighting 5-6, ink 6, textures 5-6, characters 7, depth 6-7, composition 6-7 (from 5/3/4/5/4/7/4/6 at the start).
- **Light presets** (`lights.ts`, sun camera-relative and frozen per shot):
  - day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11] (cool tint ONLY in shade), sky
    top #3e7fd2 → horizon #b8d0ec, fog = horizon, 25→300 m, uSat 1.08, ~15 % blue haze past 60 m.
  - golden: az 6 / el 7 (backlit low sun), key toward #FFB36B ×1.5, violet-blue shade (facade ≈ #444380), sky
    #ffc47c → #8a6f8a, peach fog only past 50 m, sun disc #ffcf9e + bloom, contact blobs + real card shadows.
- **Albedos** (`paint.ts`/`build.ts`): muted brick / cream / ochre / terracotta houses with plinth, cornice, sills,
  hoods, door step, chimney + pot, heights 7 / 8.4 / 9.8 m; warm grey/beige stone (saturation −35 % from "storybook");
  ochre wood deck C* ~51-58 with near-black seams; iron dark and desaturated. Never lemon, never lavender lit faces.
- **Ink** (`ink.ts`): #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080x1920, creases ×0.8 from 35°, depth
  jumps from 1 %, fog tint 0.3 only far; character cards on layer `NOINK` (they carry their own plum ink).
- **Lens** (`lensblur.ts` + `dofAt` in story.ts): cInf px at 1080: hook/river CU 15-16, close-ups 12-14, MS 10-12,
  park 7, golden sway 5, wides/aerials 0. Focus on the eyes of the front row.
- **Post** (`Bridge.tsx`): ink → lens pre → lens main → bloom (thr 1.0, int .5, 6 levels, radius .6) → NEUTRAL tone
  map → grade; MSAA 4. Film grain exists but is OFF (reference measures no grain; it quadruples the file size).
- **Characters** (`toon.ts`/`cast.ts`/`cardshade.ts`): bean heads h/w .94, plum ink #241726, eyes .26 W apart, no blush,
  14 expressions; adults 3.5 head-heights; walk bob 5 %, lean 1-7°, planted 0.8 m stride; blinks 0.5-2.3 s; tight
  contact shadow ~.5 under the feet + sun-direction tail by day; golden rim inner only (never an offset outer copy).
- **Camera** (`story.ts`): cuts on big jumps, smootherstep glides 18-40 f, every hold creeps (no static hold ≥4 f),
  flip kicks decaying over 7 f on impacts, 4-4.6° rolls, foreground props (`FOREGROUND`) in ~1/3 of shots.

## Look v2: textured surfaces (2026-12-08; old renderer only, see skill/RENDERING.md for new shorts)
**Why the Eiffel short looked flat** next to the reference's railroad short, although it used this pipeline:
- its sets were written per short with flat fills (`wallTex` = two colours, `woodFloor` = flat boards at 512 px), not the HD painters;
- no surface had relief, so nothing caught the light inside a board, a stone or a wall;
- the sun stood behind the camera (`sunAz` 120-140°, `sunEl` 48-58°): no form shadow, no cast shadow in frame;
- Kenney props and day-time characters cast no shadows (`castShadow = false`, `actorShadow: false`);
- rooms were a floor and four walls, and the camera stood high, so plain floor filled the bottom of the frame.

The reference's surfaces are stylised hand-painted game textures: every piece (stone, board, rock band) has its own
tone, a light top edge, a dark bottom edge and a dark joint, on real bevelled geometry, under one hard sun.
Build this once with the next short as `video/src/shared/surface.ts` (+ the helpers below), then reuse it everywhere.

1. **Surface painters with relief** (`shared/surface.ts`, same `ctex`/`rng` style as paint.ts, no image files):
   - Each painter first paints a **height field** (grey canvas: pieces high, joints low, small noise), then derives
     - the **colour map**: 4-6 palette tones picked per piece (±7 % jitter), a lit lip on the sun side (α .20-.35), a
       shade lip on the other (α .15-.25), soft dark joints 4-8 px, speckle and stains (values: textures.md §5.1);
     - the **normal map**: Sobel of the height field, strength 1.5-3, `colorSpace = NoColorSpace`, same repeat.
   - Use both: `lam(key, () => ({ map, normalMap, normalScale }))`. `twoTone` lights with three's perturbed `normal`,
     so the relief reacts to the sun with no shader change (confirm on the first still; the ink pass keeps using
     geometry normals, so relief adds no ink noise).
   - First set to write: `stonesGround` (Voronoi ballast / pebbles / cobbles), `planksRelief`, `strataRock`,
     `plasterWall` (trowel blotches, cracks, panel relief), `brickRelief`, `dirtPebbles`, `metalPlate` (rivets + a
     painted highlight band; Phong specular like the existing iron material).
   - Texel density from textures.md §4 (≤ 6 screen px per texel at the closest lens): ground under a low lens
     2048 px per 2 m, other surfaces 1024 px per 2-4 m, `anisotropy = 16`.
   - Three sizes of detail on each: big shapes, per-piece tone and chips, fine grain. No surface is one flat fill.
2. **Real geometry near the lens** (build.ts helpers):
   - `bevelBox` (chamfered or `RoundedBoxGeometry`) for anything within 3 m: table edges, steps, kerbs, rails, crates.
   - `scatter(area, n, geos)` as `InstancedMesh`: loose stones, tufts, papers, crumbs on every ground, denser near cameras.
   - Rock, cliffs and rough ground as low-poly meshes with jittered vertices and `flatShading`, so facets take the two tones.
   - Walls get trims: skirting, dado rail, cornice, door and window reveals, frames, curtains, lamps. A room has ≥ 12 props.
3. **Sun and shadows** (lights.ts, world.ts):
   - Per shot `sunAz` 30-80°, `sunEl` 25-45° (golden lower). Never above 100° (front light).
   - Shadow map 4096, PCFSoft, shadow camera fitted to the shot's `SUBJECTS` box + 6 m. Props and Kenney models
     `castShadow = true`; `actorShadow: true` in the day preset too. Re-check `bias` / `normalBias` on a still.
   - Interiors: a window light pool (additive decal on floor and wall, the shape of the window) and one shaft card.
4. **Atmosphere** (effect cards in cast.ts, `NOINK`, additive): sun glare when the sun is in frame (plus the existing
   bloom), light shafts, dust motes, smoke / steam puffs, sparks. Fog starts at 25 m so the far layer goes hazy.
   Every exterior has a far layer (skyline, hills, cliff) and 3-tone clouds (`cloudHD`).
5. **Camera that shows the surface** (story.ts): lens 0.3-1.2 m above the ground on `wide` / `normal`, tilted up, the
   textured ground running to the bottom edge; a foreground prop 1-2 m from the lens in ~1/3 of shots; glides along
   rails, tables and walls.
6. **Motion blur on fast moves** (post, after the lens blur): a directional blur along the screen-space camera
   velocity, starting above ~25 px/f at 1080p. No sub-frame rendering (it multiplies the render time).
7. **Ink stays thin:** silhouettes and creases only; no painted black joint wider than 3-5 px at 1080p. Relief and
   baked shade carry the joints now.
8. **Check before building shots:** the owner renders one still per new surface at its closest lens (CLAUDE.md:
   Claude never renders); compare with `sbs_sheet.py` against the reference frames and the on-screen targets in
   textures.md §5.5. Fix the surface kit first, then lay out shots.
- Option: the owner may drop CC0 stylised texture sets into `assets/` (the cloud workspace cannot download them);
  painters remain the default so everything stays our own code.

## Look targets (measured from the reference; see references/reports/)
- **Ink:**
  - World lines: about 3 px at 1080 wide, near-black #0b0a0c, nearly constant with distance. Silhouettes, depth jumps and normal creases only. No line on wall/floor joins or the horizon. Character cards are never outlined by the world ink.
  - Character ink: dark plum #201628-#2f1d28, thicker on the bottom/shadow side.
- **Colour:**
  - Day median luma ~.57. Non-ink p5 ~.23 (no crushed blacks). Lit chroma C* p90 ~55. Day sky top ~#5e93d9, horizon 1.28x brighter.
  - Golden: peach horizon #ffd08a, violet-blue shadows (never brown), backlit sun.
- **Depth:**
  - DOF on single-face close-ups and macro inserts only, cInf 10-16 px at 1080, focus on the eyes. Medium, establishing and wide shots stay sharp, with no blurred foreground floor (RETENTION.md §4f, 2026-12-13; was "about 1/3 of screen time (CU, MS, inserts)").
  - Fog = horizon colour, 25→420 m day, 20→360 m golden.
  - Bloom only on HDR emissives: threshold 1.0.
- **Camera:**
  - Hard cuts on big jumps. Everything else is a smootherstep glide of 18-40 f, peak ≤ 25 px/f at 720p.
  - Every hold pushes in 0.15-0.35 %/f, with 0.6 %/f on punch words.
  - Rolls of 4-5°.
  - No hand-held float. Impact shakes flip sign every frame and decay over 7 f.
- **Characters:**
  - About 3.5 head-heights tall, legs 1.4 HH.
  - Stick limbs about 0.055 of head width, ink-dot hands.
  - Bean head (h/w ~0.93, narrower chin, pointier crown).
  - No blush or eye highlights. Faces at brightness ~.93.
  - Walk bob 3-7 %, lean 1-7°, planted feet.
  - Blinks every 0.5-2.3 s, lasting 4 f.

## Look-match loop (how the bridge look was reached; reuse for any "make it look like X" pass)
1. **Measure the reference first.** One analysis agent per topic (motion, depth, textures, characters, lighting, outlines, grade), each writing numbers, not adjectives, to `references/reports/<topic>.md`. Shared brief: `compare/CONTEXT.md`. Reports are the source of truth for every agent after.
2. **Sandboxes, one owner per file.** Copy the project folder to `src/videos/<name>_{cam,world,mat,char,post}` with entries `src/sandboxes/<n>/index.tsx` (same `index.tsx` as main, only the import path changed). Ownership used for the bridge:
   - cam: story.ts (camera keys, cuts, kicks, DOF table, foreground props)
   - world: world.ts, lights.ts, shade.ts, grade.ts (sun, sky, fog, river, colour, grade)
   - mat: paint.ts, build.ts (painted textures, buildings, props)
   - char: toon.ts, cast.ts, cardshade.ts (character drawing, posing, card lighting, fx cards)
   - post: ink.ts, Bridge.tsx, lensblur.ts (outline pass, composer, lens blur, bloom)
   Agents only edit their own files in their own sandbox and render stills with `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx node scripts/bridge-stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. **Merge** with `python scripts/bridge_merge.py [cam,world,mat,char,post]` (backs main up to `backup/bridge_<time>/`, copies owned files only). Then `npx tsc --noEmit` (filter to the project folder), then **re-sync every sandbox from main** (`cp -f src/videos/<name>/* src/videos/<name>_<n>/`) before the next round.
4. **Verify** with a fresh Opus max agent: side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`), score each area out of 10 (colour day / golden, lighting, ink, textures, characters, depth, composition) plus a numbered fix list with frame numbers. Map each fix to the file owner and resume that owner's agent with SendMessage (keeps its context). Bridge scores: round 1 5/3/4/5/4/7/4/6 → round 2 5/4/5/6/4/7/6/6 → round 3 see notes.
5. Contracts between owners live in exported constants (e.g. `NOINK` layer from ink.ts, `dofAt`/`FOREGROUND` from story.ts, `LIGHTS`/`LOOK` from lights.ts). Changing a contract means telling every owner that reads it.

## Gotchas
- Kenney nature-kit materials are teal: recolour them by material name in build.ts.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking any camera ray.
- Ink in the same merged effect pass as DOF gets overwritten. Ink must be its own pass before the blur.
- Pixel-sized post parameters must scale with resolution: stills are at 0.5, the final at 1.333. R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- **Disk:** every Remotion bundle copies `public/` (~1.3 GB) into `the temp folder\remotion-webpack-bundle-*` and never deletes it. 60+ GB filled the system drive during the bridge passes and a render died with ENOSPC. Always render with `export TEMP='<big drive>/remotion-tmp' TMP='<big drive>/remotion-tmp'` (bridge-stills.mjs sets it itself) and ask the user before deleting old bundle folders in the shared the temp folder (auto mode blocks the sweep). <big drive>/remotion-tmp fills too (~500 folders / 110 GB after the 4 bridge rounds): when a project is finished and nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders there.
- In JS strings write `"<big drive>/remotion-tmp"`, never `"<big drive>\remotion-tmp"` (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map 1:a:0`.
- Sub-agents can't write report files in this harness: ask them for a ≤150-word final message and save it yourself to `out/<name>/<n>/REPORT.md`.
- Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- 2K renders run ~4 fps (≈10 min for 67 s). Stills at 0.5 take 3-8 s each after a ~40 s bundle.
- Film grain at 2.5 % made the 2K file 910 MB instead of ~250 MB and will turn to mush on YouTube; the reference has none. Keep it off.

## Readability traps the verifier caught (check every new prop/shot for these)
- **A swing drawn as one rope that disappears behind the kid reads as a HANGING.** Always two ropes to a wide plank
  with the kid between them (`swingKid` in toon.ts), and a frame whose legs clear the arc (A-frame at each end).
- Props or flotsam closer than ~2 m to a lens become huge cut-off blobs at the frame edge. When a camera moves, re-check
  every prop near its new position (the river cameras moved into the floating hats).
- A foreground bush cut by the frame edge reads as a "green ball"; a foreground prop must be recognisable or gone.
- Flags: red + yellow star/diamond reads as Vietnam's. Use a period-correct flag (St George's cross for England 1831).
- Painted signs lit by a side sun go grey-blue and unreadable: give the sign face an unlit material.
- Golden rim light done as an offset outer copy turns every hat into a picture frame: inner rim only, head/torso only.
- Balcony/railing rails at chest height through characters: put the lens ~2.5 m up so rails cross legs, not torsos.
- Flat holds read as freezes in QA (frozen span ≥12 f): every hold needs a creeping push-in.
