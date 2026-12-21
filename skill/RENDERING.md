# Rendering standards: the shared stylized renderer (2026-12-21)

Every new short is built on the shared renderer: stylized 3D environments with real materials, real light and real
shadows, and our 2D shared-rig characters integrated into them. This file is the production standard for the
picture. Code-level API: `video/src/shared/render/README.md`. Starting point for a new short: `video/src/videos/starter/`.

**Authority:** CLAUDE.md > RETENTION.md > this file > SKILL.md. RETENTION.md §4h lists the older look rules (§4c, §4e,
§4f, written for the old renderer) that this file replaces for shorts on the shared renderer. Everything else in
RETENTION.md applies unchanged: the first second, script, voice, acting, captions, the brightness and motion gates.

**Backward compatibility:** published shorts keep their own copied renderers (`videos/<short>/`) and are never
edited. They import only `shared/framing.ts` from the shared code. Nothing in this file applies to them.

## 1. Architecture

```
story.ts   SHOTS (place + preset per shot), cameras (camAt), SUBJECTS, dofAt, layout constants
scene.ts   world geometry from shared/build (geo.ts primitives, env.ts builders) + materials from mats.ts
mats.ts    texture sets painted once (shared/render/material.ts painters) + one Spec per bucket key -> pbr()
<Short>.tsx
  StageWorld { root, prepare(gl), frame(f, cam, scene) -> { dof } }
    StageLight(root, PRESETS[p], SUN, interiors)   one shadowed sun, sky dome, image-based ambient, bounce, fog
    LitCard (shared/actor/card.ts)                 the shared-rig drawing as a scene-lit card with real shadows
  <Stage world>                                    canvas + post chain:
    world-only AO (half res) -> lens blur (per-shot dofAt) -> bloom (real highlights only) -> Neutral tone map
    -> stylized grade (GRADE_STYLIZED)
  <Captions words>                                 burned-in captions over the picture
sound      muxed with ffmpeg after the render (unchanged)
```

| Piece | What it does | Where |
|---|---|---|
| Stage | One canvas, the post chain, `useOnce` (builds before frame 1), review overrides | `shared/render/Stage.tsx` |
| StageLight | Sun with a 4096 PCF-soft shadow map, fitted per shot; sky dome; PMREM ambient outdoors (softened sky) and per interior (a light model of the room); warm bounce at the sun patch; haze; exposure through light intensities | `shared/render/lighting.ts` |
| Presets | `day`, `golden`, `overcast`, `night` + indoor looks `sunlit`, `soft`, `lamplit` (`roomLight()`) | `shared/render/lighting.ts` |
| Materials | Height-field painters → colour + normal + AO/roughness maps; `pbr(spec)`; anti-repetition in the shader | `shared/render/material.ts` |
| Builders | Room shells, windows, doors, roofs, floors, stone walls, ground, cobbles, stones, puddles, trees, barrels, grass, far layer | `shared/build/env.ts`, `shared/build/geo.ts` |
| Characters | LitCard: scene-lit card, full-silhouette sun shadow, contact shadows read from the drawing, AO proxy, ambient + grounding | `shared/actor/card.ts`, `cardlit.ts` |
| Cameras | `LENS` (incl. `ultra` 68), `fitShot`, `glide`, `mix3`, `push`, `orbit`, `track` | `shared/framing.ts`, `shared/render/camera.ts` |
| Layers | 0 = world (AO); 3 `OVERLAY` = cards, sky, glass, water, beams (no AO); 4 `AO_PROXY` = seen only by AO | `shared/render/layers.ts` |
| Stats | `{"stats": true}` prints draw calls, triangles, texture/shadow memory, JS heap every 10th frame | `shared/render/stats.ts` |

Determinism: every random pattern is seeded (`rng`) or an integer hash in the shaders, so a frame renders the same on
the Mac GPU, a PC GPU and software WebGL (Phase 4: PSNR 43–45 dB GPU vs software). Never use `Math.random()`,
`Date.now()` or a `sin()`-based hash in a shader.

**Status: the visual overhaul (Phases 1–5) is complete as of 2026-12-21; production uses this renderer.** Improvements
found while making a short go into the shared modules (and this file) when they are reusable, not into one-off fixes.

## 2. Lighting presets (starting points, not constraints)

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

Pick a preset per shot in `SHOTS` (`preset`), then tune per shot with `ShotLight.expo` or `apply(scene, cam, L,
{ expo, env })`, or copy the preset into the short and change it there. Never edit a shared preset for one short.

| Preset | Use for | Status (`PRESET_STATUS`) |
|---|---|---|
| `day` | Default for every scene (RETENTION.md 4f) | **Verified** 2026-12-21: bench interiors + exteriors, all gates pass |
| `golden` | Lines that say evening / sunset / dawn: low warm sun, long shadows | **Verified** 2026-12-21: bench brightness 133, interiors 128 |
| `overcast` | Rain, grey days, a soft calm beat: weak shadows, bright grey sky | **Verified** 2026-12-21: bench brightness 143, interiors 129–131 |
| `night` | Only where the script says night; ≤ 25 % of the runtime; faces readable | **Verified for exteriors** 2026-12-21: readable moonlit yard at brightness 71–88, dark by design (≤ 25 % of the runtime keeps the short above 130). Interiors need `roomLight("lamplit")` + practical lamps: not yet validated |

Presets pass the brightness gate on the bench; the motion gate depends on each short's cameras (soft light lowers it, §3.4). A preset or indoor look marked unverified may be previewed but not used in a short until it is validated (`phase4_mac.mjs --presets`).

**Indoor looks** (`roomLight(look, box, openings, { patches, bounceAt })` → `Interior`): the interior's ambient light
model. Give every room its real openings (`kind: "window" | "door"`).

| Look | Use with | What it models |
|---|---|---|
| `sunlit` | `day`, `golden` | Bright windows and door, the sun patch on the floor (`patches`) and its warm bounce (`bounceAt`). Verified (bench). |
| `soft` | `overcast`, north-facing rooms | Bright windows, no patch, no bounce |
| `lamplit` | `night`, evenings | Dim blue windows. The short adds its own warm lamps (a `PointLight` + an emissive bulb) |

The sun enters a room only through real openings (walls, roof and ceiling cast shadows), at `sun.inK` of its outdoor
strength (`day`: 0.55), so floor patches stay under control. Brightness comes from the ambient (`env.in`) and the
exposure, never from lifting the shadows.

## 3. Production standards

### 3.1 Environment construction
- Build with `shared/build` (`roomShell`, `windowIn`, `doorIn`, `gableRoof`, `stoneWall`, `ground`, `cobbles`,
  `scatterStones`, `puddle`, `tree`, `barrel`, `grassTufts`, `farLayer`) and `geo.ts` primitives (`bbox` bevelled boxes
  with metric UVs, `lathe`, `rod`, `curtain`, `rock`, `instanced`). Add geometry to `Buckets` by material key and call
  `Bk.meshes(M, root)` once: one draw call per material.
- Real scale (metres, y up), real parts near the lens: bevels, reveals, frames, sills, skirting, joists. Anything
  within 3 m of a lens has thickness and edges, never a painted plane.
- Rooms: 5–8 readable props (RETENTION.md 4f), a ceiling or roof, at least one real opening for light and view.
  Exteriors: ground with small real geometry near the lens (stones, tufts, cobbles), a far layer.
- Hero props (anything a character touches or a line names): strong, simple silhouette; a colour that contrasts with
  the wall behind in hue and brightness; real material (painted metal, glazed clay, oiled wood) lit by the scene; big in
  frame on its line (≥ 30 % of the height). No world ink: the silhouette and colour do the work.
- New sets start from the starter template's room or the bench's workshop and yard; do not perfect assets beyond what
  the shots see.

### 3.2 Material variation
- Every textured material comes from a painter (`stone`, `plaster`, `wood`, `planks`, `paintedMetal`, `copper`,
  `fabric`, `mud`, `cobble`, `roofTiles`, `bark`, `leaves`, `rug`, or `fromSurface()` for `shared/surface.ts`
  painters) through `pbr(spec)`. No flat fills near a lens.
- Anti-repetition is on by default (`vary: "tone"`: slow world-space tone, warmth and roughness drift). Use
  `vary: "blend"` only on featureless organic surfaces (mud, bark, leaves, flagstone grain); never on surfaces with
  distinct marks (plaster cracks, knots, boards, tiles, rugs), where the second sample doubles them.
- Vary per piece: `bbox(..., { tint, off })` gives each board, slab or block its own tone and texture offset;
  instanced stones take `stoneTint()` (greys, ochre, rust, a few dark ones).
- Albedo stays physical: walls and floors below ~0.75 (`#e8dcc6` is the brightest plaster used), so sunlit surfaces keep
  their texture instead of clipping.
- Wood grain runs along the piece (fibres and pores along u); check a new painter's swatch before using it.

### 3.3 Character integration
- Every character is drawn with the shared rig (`toon.ts` + `acting.ts`) and shown through `LitCard`:
  `card.draw((pen) => bodyFront(...))`, then `card.place(pos, cam, sunDir, { mirror, floorY, walk, scale })`, then
  `setCardLight(light.apply(...))`.
- What LitCard gives, with no change to the artwork or the outlines:
  - the scene's light on the card (hemisphere ambient, sun share, a slight pull toward the environment colour, a
    grounding gradient at the feet, a face brightness floor so faces always read);
  - a real cast shadow of the full silhouette (a separate sun-facing caster);
  - receiving shadows (walking from shade into sun);
  - contact shadows read from the drawing every frame: a core under each drawn shoe that fades as the foot lifts,
    and a soft pool under the body's mass;
  - an AO proxy (an ellipsoid fitted to the body) so nearby walls, floors and props darken around him.
- `floorY`: decal height above the floor (0.008 on flat floors; raise it over bumpy ground such as cobbles).
- Palms stay round (RETENTION.md 4g). Reaching hands are whole forearms.
- Characters stand on the floor plane of the place (no floating); when they touch a prop, the prop is at the hand.
- Debug: `{"stage": {"debug": "contact"}}` tints every contact decal magenta by strength.

### 3.4 Camera composition
- Lens by subject width (`LENS`, RETENTION.md 4a); `LENS.ultra` (68° vertical, ~42° across) for close interior wides.
  Every setup has a `SUBJECTS` box; `framing_check.mjs` 0 FAIL.
- Shot sizes:
  - **Environment-led** (the place carries the shot, the character ~20–40 % of the frame height): allowed, ≤ 3 s per
    setup, ≤ 30 % of the runtime in total, never the payoff, the character still whole and readable.
  - **Medium**: figure ≥ 60 % of the height (unchanged). **Close-up**: head ≥ 35 % (unchanged).
  - The payoff lands on a medium or close shot (RETENTION.md 4f).
- Low cameras (0.3–1.2 m) on mediums and wides, with foreground geometry in the lower third; no frame with more than
  ~25 % plain floor or sky.
- The camera keeps moving: pushes, arcs, cranes and tracks that end on the subject (`push`, `orbit`, `track`).
  Avoid moves that ease to a full stop for long: without world ink, frames change a little less between frames, and a
  slow-ending orbit is where `motion_check` fails (bench run 3: median 13.95). Softer light lowers it further: the
  same bench cameras measured 15 in `day` but 13 in `golden` and `overcast`, so soft-light shorts need livelier moves.
- Lens blur (`dofAt`): restrained on mediums (cInf ≤ 5), strong only on macro inserts; environment-led wides sharp.
- No prop hides the subject for more than 0.5 s (the bench's headless sight-line check, `visualbench_check.ts`, shows
  how to test this).

### 3.5 Lighting and shadows
- One sun per shot, from the side or behind the subject, never behind the camera (sun azimuth 30–80° off the
  view, elevation 25–45° by day). A cast shadow crosses the ground in every exterior shot; characters cast shadows.
- Fit the shadow frustum per shot (`ShotLight.shadow: { c, r }`) to what the camera sees: a tight `r` keeps shadows
  crisp (r ≈ 2.5–6 m interiors, 10–14 m exteriors).
- Interiors: light comes through real openings; describe each room with `roomLight()` (§2). Practical lamps are a
  `PointLight` plus an emissive bulb (`emissive`, `emissiveI` in the Spec).
- Highlights keep detail: bloom only above luminance 1.25 (sun disc, lamps, sun glints); the grade rolls off the top
  (`GRADE_STYLIZED` ends at 0.985). If a shot still clips (> ~10 % near-white), lower `ShotLight.expo` for that shot or
  darken the brightest surface's albedo, never by lowering the whole preset.
- Window views from interiors (2026-12-21, soupbars review): the sky dome runs the shot's exposure, so the interior
  exposure blew window skies out. Pass `light.apply(..., { sky: 0.7–0.85 })` on interior shots that look at a window
  (opt-in; default 1). The landscape outside still takes the interior light, so keep it calm and mid-toned.
- Brightness gate unchanged: `look_check.py` ≥ 130 mean, ≤ 30 % dark samples, dark windows only where the script says.

### 3.6 Environmental depth
- Three layers in every exterior and every view through a door or window: dressed foreground, the action, a far
  layer (`farLayer`: hills, tree lines, houses) under haze (preset `fog`).
- Atmosphere in at least 3 shots: a light shaft, dust motes, smoke, steam (keep beams faint: `uK` ≈ 0.03).
- Interiors show depth through openings: a doorway onto a sunlit yard, a window onto trees.
- Restrained DOF on mediums separates the subject from the background without blurring the floor in front of him.

### 3.7 Rendering performance
- Budget per frame (bench, the heaviest scene so far): ≤ ~180 draw calls and ≤ ~1.5 M triangles counting every pass
  (shadow map, AO, reflector, post), texture memory ≤ ~400 MB (painted sets 255 MB + lighting maps). Merge by material
  (`Buckets`), instance repeated pieces (`instanced`), keep painted sets at 1024².
- Use a `puddle` (half-res reflector) at most once per place. Shadow map: one 4096 map; do not add shadowed lights.
- Measure with `{"stats": true}` (or `scripts/phase4_mac.mjs`) when a scene grows.

## 4. Rendering: local GPU and cloud

Measured on the owner's M2 Mac at 1080×1920 (Phase 4):

| | GPU (`--gl=angle`) | Software WebGL (`swangle`) |
|---|---|---|
| Shared renderer, bench scene | 0.10–0.11 s/frame | 2.3–2.9 s/frame (**~1.7× the old renderer's 1.4–1.7**) |
| Old renderer, bench scene | 0.10–0.11 s/frame | 1.4–1.7 s/frame |
| Start-up (texture painting + first frame) | ~6 s | ~23 s |
| Peak memory (Chrome process tree) | ~1.45 GB | ~1.7 GB |

- **Render on a GPU.** On the Mac a 50 s short (1,500 frames) is ~3 min at 1080p, a half-res draft under 1 min. The
  shared renderer costs nothing extra on a GPU.
- **Software WebGL (the cloud workspace, CI, a machine without a GPU) is ~1.7× slower** with the shared renderer: on
  the 2-core cloud workspace a 50 s short at 1080p is several hours. Use it only for checks on a few stills, split any
  render into ~140-frame ranges (`--frames=a-b`, 10-min command cap) and concatenate with ffmpeg.
- Pictures match between GPU and software (integer hashes), so a draft from one machine and a final from another look
  the same.
- Mac flags, always: `--concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.
- Draft: `--scale 0.5 --props '{"post":{"dpr":0.5}}'`. Final: `--scale 1` (2K `--scale 1.3333` only if asked).
- 8 GB machines: keep `--concurrency=1`; peak use is ~1.5 GB per render.

## 5. QA for every short on the shared renderer

### 5.1 Automated gates (numbers quoted in the hand-off; none may be weakened)
- [ ] `node video/scripts/framing_check.mjs <name>`: 0 FAIL.
- [ ] `python3 video/scripts/motion_check.py <draft.mp4>`: PASS (near-static ≤ 25 %, median change ≥ 14, hard cuts ≤ 1
      per 3 s, no frozen run).
- [ ] `python3 video/scripts/look_check.py <draft.mp4>`: PASS (brightness ≥ 130, dark ≤ 30 %, dark windows are night
      scenes in the script).
- [ ] `python3 video/scripts/pace_check.py <name>`: PASS.
- [ ] Acting (RETENTION.md 4d): nobody glides, no pose pops, mouths on quoted lines, a gesture on every quoted line;
      `ActingTest` rendered after any rig change.
- [ ] Type check clean (`npx tsc --noEmit`) and the headless world check (`scripts/starter_check.ts`, copied and
      pointed at the short: builds the world, runs every frame's character logic, prints the draw-call budget).

### 5.2 Visual review checklist (on the draft's 0.5 s frame sheet and a few full-res stills; Claude does it on every
owner render before the next draft, RETENTION.md 4g)
- [ ] **Character integration:** every character stands on the floor (contact shadows under planted feet, a soft pool
      under the body), casts a shadow in sunlit shots, picks up the place's light (no pasted-on look), face readable.
- [ ] **Silhouettes:** heads and hero props read at thumbnail size against their background (hue and brightness).
- [ ] **Materials:** no visible tiling or repeated pattern on floors, walls and ground; wood grain runs along pieces;
      stones vary; nothing near the lens is a flat fill.
- [ ] **Light:** one clear sun direction per place; shadows readable (not black, not washed out); no clipped areas over
      ~10 % of a frame except the sky and light sources; no light leaks through walls or ceilings.
- [ ] **Depth:** foreground, action and far layer in every exterior and every view out of a room; haze on the far layer.
- [ ] **Composition:** subject whole and never hidden by props > 0.5 s; environment-led shots ≤ 3 s and ≤ 30 % of the
      runtime; payoff on a medium or close shot; ≤ 25 % plain floor or sky.
- [ ] **Continuity:** the same place keeps the same light and dressing across angles; crossfades without flashes.
- [ ] **Artefacts:** no shadow acne or peter-panning, no z-fighting, no shimmering on fine textures, no black frames.

## 6. Known limitations (2026-12-21)
- `night` is verified for exteriors only; the `soft` and `lamplit` indoor looks are unverified.
- Contact shadows under planted feet are subtle from low cameras (the pool under the body reads clearly).
- Characters are flat cards: integration comes from light, shadows and occlusion, not volume. Strong side light can't
  shade the drawing's form beyond the card's soft side falloff.
- Software WebGL is ~1.7× slower than the old renderer (§4).
- Without world ink, frame-to-frame change is a little lower: keep cameras moving (§3.4).
- Published shorts run through the new renderer (`WetphoneRelit`) keep their flat props; that path is a regression
  test only, not a way to remaster old shorts.

## 7. Making the next short (summary; the full steps are in `video/src/videos/starter/README.md`)
1. Script and voice as before (RETENTION.md §1–3, CLAUDE.md voice steps).
2. `cp -r video/src/videos/starter video/src/videos/<name>`; rename `StarterShort` / `STARTER_FRAMES`; register the
   composition in `video/src/Root.tsx`.
3. `story.ts`: shots with place + preset, layout, character paths, cameras, `SUBJECTS`, `dofAt`.
4. `scene.ts` + `mats.ts`: the places from `shared/build` builders and painters; `roomLight()` per interior.
5. `<Name>.tsx`: outfits, acting per shot, LitCard placement, `SHOT_LIGHT` shadow frusta.
6. Captions, beats and sound as before.
7. Gates and the visual review (§5); low-res draft to the owner; final after approval.
