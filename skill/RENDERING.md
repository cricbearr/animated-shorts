# Rendering standards: the shared stylized renderer

Every new short is built on the shared renderer: stylized 3D environments with real materials, real light and real
shadows, and our 2D shared-rig characters integrated into them. This file is the production standard for the
picture. Code-level API: `video/src/shared/render/README.md`. Starting point for a new short: `video/src/videos/starter/`.

What the picture must achieve (light, shot sizes, props, rooms, gates) is in RETENTION.md §4–4d, which wins over this file.
This file says how to build it.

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
| Village and plants (opt-in) | Cottage and two-storey house from Kenney pieces; broadleaf, poplar, conifer, bush in one style, near and far (`farLayer({ plants })`) | `shared/build/village.ts`, `shared/build/plants.ts`; how to use: §3.8 |
| Characters | LitCard: scene-lit card, full-silhouette sun shadow, contact shadows read from the drawing, AO proxy, ambient + grounding | `shared/actor/card.ts`, `cardlit.ts` |
| Cameras | `LENS` (incl. `ultra` 68), `fitShot`, `glide`, `mix3`, `push`, `orbit`, `track` | `shared/framing.ts`, `shared/render/camera.ts` |
| Layers | 0 = world (AO); 3 `OVERLAY` = cards, sky, glass, water, beams (no AO); 4 `AO_PROXY` = seen only by AO | `shared/render/layers.ts` |
| Stats | `{"stats": true}` prints draw calls, triangles, texture/shadow memory, JS heap every 10th frame | `shared/render/stats.ts` |

Determinism: every random pattern is seeded (`rng`) or an integer hash in the shaders, so a frame renders the same on
the Mac GPU, a PC GPU and software WebGL. Never use `Math.random()`,
`Date.now()` or a `sin()`-based hash in a shader.

Improvements that are reusable go into the shared modules and this file, not into one-off fixes.

## 2. Lighting presets (starting points, not constraints)

Pick a preset per shot in `SHOTS` (`preset`), then tune per shot with `ShotLight.expo` or `apply(scene, cam, L,
{ expo, env })`, or copy the preset into the short and change it there. Never edit a shared preset for one short.

| Preset | Use for | Status (`PRESET_STATUS`) |
|---|---|---|
| `day` | Default for every scene | Verified |
| `golden` | Evening, sunset, dawn: low warm sun, long shadows | Verified |
| `overcast` | Rain, grey days, a soft calm beat | Verified |
| `night` | Only where the script says night | Verified for exteriors only (brightness 71–88, dark by design). Interiors need `roomLight("lamplit")` plus practical lamps |

A preset or indoor look marked unverified may be previewed, but not used in a short until it is validated on the owner's Mac
(`phase4_mac.mjs --presets`, §4).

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
- Every room needs at least one real opening for light and view; every exterior needs a far layer.
- There is no world ink: a hero prop reads through its silhouette, colour and material.
- New sets start from the starter template's room or the bench's workshop and yard; do not perfect assets beyond what
  the shots see.

### 3.2 Material variation
- Every textured material comes from a painter (`stone`, `plaster`, `wood`, `planks`, `paintedMetal`, `copper`,
  `fabric`, `mud`, `cobble`, `roofTiles`, `bark`, `leaves`, `rug`, or `fromSurface()` for `shared/surface.ts`
  painters) through `pbr(spec)`. No flat fills near a lens.
- Anti-repetition is on by default (`vary: "tone"`: slow world-space tone, warmth and roughness drift). Use
  `vary: "blend"` only on featureless organic surfaces (mud, bark, leaves, flagstone grain); never on surfaces with
  distinct marks (masonry, plaster cracks, knots, boards, tiles, rugs), where the second sample doubles them (on masonry it
  lays slanted blocks across the wall).
- Stone near the lens uses `calmStone`; `stone` has fine ribs and pits that read as cork up close. Masonry rooms set
  `continuous: true` in their `RoomSpec` so the courses run on past the openings.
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
    (until 2026-12-23 the whole card threw the shadow, from the sun and from lamps: three.js takes `map` and `alphaTest`
    from the caster's own material, whatever custom shadow material it has. Run `node scripts/shadow_check.mjs` after any
    change to `card.ts` or a three.js update);
  - receiving shadows (walking from shade into sun);
  - contact shadows read from the drawing every frame: a core under each drawn shoe that fades as the foot lifts,
    and a soft pool under the body's mass;
  - an AO proxy (an ellipsoid fitted to the body) so nearby walls, floors and props darken around him.
- `floorY`: decal height above the floor (0.008 on flat floors; raise it over bumpy ground such as cobbles).
- Characters stand on the floor plane of the place (no floating); when they touch a prop, the prop is at the hand.
- Debug: `{"stage": {"debug": "contact"}}` tints every contact decal magenta by strength.

### 3.4 Camera composition
- Lenses, `SUBJECTS` boxes and shot sizes: RETENTION.md §4–4a.
- Moves come from `push`, `orbit` and `track`. Without world ink frames change a little less, and soft light (`golden`,
  `overcast`) lowers it further, so those shots need livelier moves.
- Lens blur (`dofAt`): cInf ≤ 5 on mediums, strong only on single-face close-ups and macro inserts, 0 on wides.
- No prop hides the subject for more than 0.5 s (the bench's headless sight-line check, `visualbench_check.ts`, shows
  how to test this).

### 3.5 Lighting and shadows
- One sun per shot: azimuth 30–80° off the view, elevation 25–45° by day, lower for golden.
- Fit the shadow frustum per shot (`ShotLight.shadow: { c, r }`) to what the camera sees: a tight `r` keeps shadows
  crisp (r ≈ 2.5–6 m interiors, 10–14 m exteriors).
- Interiors: light comes through real openings; describe each room with `roomLight()` (§2). Practical lamps are a
  `PointLight` plus an emissive bulb (`emissive`, `emissiveI` in the Spec).
- Highlights keep detail: bloom only above luminance 1.25 (sun disc, lamps, sun glints); the grade rolls off the top
  (`GRADE_STYLIZED` ends at 0.985). If a shot still clips (> ~10 % near-white), lower `ShotLight.expo` for that shot or
  darken the brightest surface's albedo, never by lowering the whole preset.
- Window views from interiors: the sky dome runs the shot's exposure, so the interior
  exposure blew window skies out. Pass `light.apply(..., { sky: 0.7–0.85 })` on interior shots that look at a window
  (opt-in; default 1). The landscape outside still takes the interior light, so keep it calm and mid-toned.
- Reach the brightness gate with presets and exposure, never by lifting the shadows.

### 3.6 Environmental depth
- The far layer comes from `farLayer` (hills, tree lines, houses) under the preset's `fog`, also behind doors and windows.
- Everyday light beams stay faint. Strong visible sunlight is a deliberate choice for one or two shots (§3.10).
- Interiors show depth through openings: a doorway onto a sunlit yard, a window onto trees.

### 3.7 Rendering performance
- Budget per frame (bench, the heaviest scene so far): ≤ ~180 draw calls and ≤ ~1.5 M triangles counting every pass
  (shadow map, AO, reflector, post), texture memory ≤ ~400 MB (painted sets 255 MB + lighting maps). Merge by material
  (`Buckets`), instance repeated pieces (`instanced`), keep painted sets at 1024².
- Use a `puddle` (half-res reflector) at most once per place. Shadow map: one 4096 map; do not add shadowed lights. A lamp that
  replaces the sun as the only shadowed light is fine (whisper's candle); give it a reach (`distance`): its shadow bias
  counts in shares of the reach, and without one a bias of 0.003 swallows 1.5 m of shadow.
- Measure with `{"stats": true}` (or `scripts/phase4_mac.mjs`) when a scene grows.

### 3.8 Village and plants (approved 2026-12-22, opt-in)
Seen in soupbars draft 11; working example: `videos/soupbars/town.ts`. Nothing uses them unless a short asks.
- **Houses** (`shared/build/village.ts`): copy the `HOUSE_KIT` pieces and `Textures/colormap.png` from `assets/kenney/fantasy-town-kit/`
  to `public/<name>/kenney/`, then `kit = await loadKit(HOUSE_KIT, "<name>/kenney")` and `house(kit, [x, y, z], yaw, { kind: "cottage" |
  "house", seed })` (the door faces yaw; 0 = +z). Options: `scale`, `cells` 2-3, `wing`. `kitPiece` repaints any other town-kit
  piece (stall, cart, fence).
- **Plants** (`shared/build/plants.ts`): `plant("broadleaf" | "poplar" | "conifer" | "bush", [x, y, z], { h, seed, wide?, far? })`, h in metres.
  Use `far: true` from about 55 m, and for every bush. Far tree lines: `farLayer(..., { plants: { y: (x, z) => groundHeight } })`.
- **Materials:** add two Specs to `mats.ts`: `plants: { key: "plants", set: T.leaves, vcol: true, normal: 0.8, vary: "blend" }` and
  `village: { key: "village", vcol: true, rough: 0.9, metal: 0, vary: "tone", varyK: 1.4 }`.
- **Merge:** all houses into one mesh and all near plants into another (`mergeGeometries`). The far layer casts no shadow
  (`cast: (k) => k !== "plants"`).
- **Variety:** give every piece its own seed, turn doors toward something (a square, a lane), leave uneven gaps, keep houses ≥ 8 m
  apart. In a night storm, dim both materials with the ground.
- **Cost:** cottage 800-1,900 triangles, house 1,300-2,600, near tree 150-850, far tree 70-330. No new texture.
- **Locked look:** `scripts/assets_check.ts` fails if an approved shape changes. A new look goes behind an option.

### 3.9 Hero props (approved 2026-12-23, the default for new shorts)
A prop's level comes from its job in the story, decided in the shot plan before anything is built. Most shorts have one to three hero props.
Older shorts and props that only fill the place are not upgraded.

| | Hero | Supporting | Background |
|---|---|---|---|
| Which | The story turns on it, or it gets a close-up | Touched or clearly seen | Fills the place |
| Silhouette | Named correctly as a black shape at phone size | Named correctly in its scene | Reads as a type of thing |
| Construction | Real parts, real thickness, visible joins | Main parts; edges have thickness | One simple shape or a shared model |
| Material | Behaves like its material when light or lens moves | Right colour, shine and one cue | Flat colour or shared texture |
| Interaction | Reacts to whatever touches it; cloth and cord have slack and weight | Held or resting correctly | None |
| Budget | ~5-20 meshes, 30k triangles | ~1-5 meshes, 5k triangles | Instanced |

**Five checks for a hero prop:** (1) a stranger names its black shape; (2) you can point to where it joins, bends or opens; (3) it still reads as metal, cloth or
shell without its colour; (4) something changes where a hand, blade or the ground meets it; (5) it is one build in every shot, never swapped for a drawing.
More polygons or texture never make up for failing one. No photo textures, rust or grime; few marks, all visible on a phone; no ink outline.

**Builders** (`shared/props/`, worked example `videos/heroprop/`): `sim.ts` cloth and string physics baked before frame 0 · `canopy.ts` sewn cloth ·
`cord.ts` twine and rope · `scissors.ts` a working pivot tool · `egg.ts` a shell with thickness that cracks · `mats.ts` cloth, steel, enamel, brass, shell ·
`hold.ts` a hand in front of a prop, on an arm of fixed length · `touch.ts` the front of a cloth as a surface, so blades and loose pieces lie on it.
**Check contact in numbers** (copy `validate` in `scripts/heroprop_check.ts`): nothing passes through anything, the whole prop is in frame, no arm longer than itself.

### 3.10 Sunlight you can see (accepted by the owner on the look test, 2026-12-27; the fade into the ground came after it, measured but not re-rendered: check it on the first draft that uses it)
Low sun through a gate, door or window into a darker place. `shared/render/sunbeam.ts`; worked example `videos/looktest/world.ts`.
- **When:** one or two shots that matter (a reveal, somebody arriving, hope). Never a default.
- **The light first:** the sun behind the opening and 15-25° to the side, preset `golden`, and a real wall that casts the shadow. That alone gives the bright patch, the
  dark wall and the hot edges.
- **The air:** `sunbeam({ c, w, h, sun: light.sunDir, len, arch })`, then `show(on, t)` every frame. `haze` 0.2 a hint, 0.4 golden, 0.6 thick. `rays` 0.7-0.9 with `slats` splits it into
  beams, only when something splits the light (bars, leaves, planks).
- **Grass and leaves:** `glowThrough(material)` lights them when the sun is behind them; shade stays shade.
- **Staging:** `lands()` gives the spot on the ground where the light ends up: put the thing that matters there. Call `clearTo(cam, ...feet)` every frame so the haze stays behind the people: in
  front of them it turns black outlines and arms brown.

### 3.11 Edge light on the surroundings (owner, 2026-12-27; first used in the donkey short, waiting for his render)
The people's rim highlight for everything around them: a thin light line on the side of each object that faces the light. It comes from the world's depth and normals
(`shared/render/aopass.ts`), so nothing has to be built for it. Return `edge: { k, sun, col? }` from `frame()`: `k` 0.8 with the sun's direction by day, 0.55-0.6 toward the lamp
indoors and at night, with `col` = the lamp's colour. Black things stay black, floors get less, and it fades out between 14 and 48 m. Left out = the old picture.
Try another strength without changing code: `--props '{"stage":{"edge":0.5}}'`. Checks: `scripts/edge_check.mjs`, and `lookShot` in `scripts/look_board.ts` draws it.

### 3.12 Animals (owner, 2026-12-27: a smooth 3D donkey looked like a plastic toy beside the drawn people)
- Small or simple animals: draw them with the people's pen on a card (whisper's parrot and dog). They match by themselves.
- Animals that need head turns or many angles: model them on `shared/actor/animal.ts` (`animalSkin`, `Tube`, `part`, `Eye`): flat colour, one soft shadow, rim, an outline as thick as the
  people's that also runs inside the shape, drawn eyes with a level lid. Example: `videos/donkey/beast.ts`. Never a normal material on an animal.
- **Exception, Roshan Tales (owner, 2027-01-01):** the goat in `videos/goat/animal.ts` is lifelike on purpose: real hair strands lit by the scene's lamps. Waiting for his render.
- **Colour:** a clear coat (25 % saturation or more), white only in small places, one loud accent (a halter, a bow) that isn't the colour of the set behind it.
- **Check:** copy `scripts/donkey_look.ts`; look at front, side and rear, eyes half shut and shut, and that ears and tail touch nothing.

### 3.13 Leafy trees, weather and crowds (first used in the penguins short, 2026-12-28, waiting for the owner's render)
The owner's comparison with other channels: our trees looked like clay and our places empty.
- **Trees and grass:** `shared/build/leafy.ts` (`leafTree`, `woods`, `meadow`, `flowers`): crowns of separate leaves over a dark core, a few grown trees repeated as instances.
- **Walls and ground:** `ivy()` in `leafy.ts` for plants that hang down a wall. Bare ground reads as empty: give it footprints, fallen leaves and flat stones (`videos/penguins/place.ts`).
- **Dug earth:** layers, scoops and stones built as geometry with colours per point (the tunnel in `videos/penguins/place.ts`); a flat soil texture looked like caramel in the render.
- **Greens:** dark side about #1a2c14, middle #45582e, sunlit #8fa45a. Lime or pale yellow leaves look cheap. Leaves and grass get no edge light. `scripts/penguins_light.mjs` prints the greens of a frame.
- **Wind:** `sway` is only for plants built 1 m tall and scaled up. On anything placed high up (ivy) it throws the points off the wall, and the storyboard doesn't show it, because it draws no shaders.
- **Candlelight:** switch the ambient light nearly off (`env.out` about 0.36) and let one golden point light with fast falloff do the work, plus a weak bounce and an additive glow (`Candle` in `videos/penguins/props.ts`). Bright ambient light under ground looks like sunshine.
- **Seasons:** `shared/render/weather.ts` (`season`, `seasoned`, `sway`, `Falling`): snow that settles, wet ground, wind, rain and flakes the lens flies through.
- **Crowds:** `videos/penguins/crowd.ts` repeats a few drawn people as instances. Keep the nearest ranks as real cards, because the instances do not act.
- **Striped or loose suits:** `print: { kind: "stripes" }` and `trousers` in the outfit (`actor/rig/toon.ts`).
- **Light without a render:** `scripts/penguins_light.mjs` prints average colours and brightness for chosen frames. It finds black or burnt-out shots, not taste.
- **`sway()` materials only near y = 0 or on instanced trees:** the push grows with height, so a merged stump on an 11 m cliff is torn apart. The flat sketches do not show it. Cut wood gets a copy of the material without sway.

### 3.14 Rich interiors (butterwindows, 2027-01-01)
- A room shows who lives in it. `videos/butterwindows/treasure.ts` has columns, suits of armour, portraits, busts, vases, a globe, a clock, a cabinet, shields, chandeliers, banners and
  rugs; copy what fits into the new short. Repeat a joke in the props (all portraits and busts are of the king himself).
- Big halls: about 7 x 20 x 8.6 m reads as a palace in a vertical frame; 5 m wide read as a room. Columns in rows give the depth.
- What is drawn on a window needs a plain dark backdrop behind it: trees hid the arrows in draft 1. Glass itself: opacity under 0.05, more looks like milk.
- Look at set and puppets together before a render with `scripts/soft.ts` (smooth shading, ink lines, no WebGL).

## 4. Render cost
Renders run on the owner's Mac (commands: SKILL.md step 9). On its GPU a frame takes about 0.1 s at 1080p, so a half-res draft
is under a minute and a 50 s final about 3 minutes, with a peak of about 1.5 GB. Pictures match between GPUs, so the draft and
the final look the same. After a change to the shared renderer, the owner runs the regression from `video/`:
`REMOTION_TMP=/tmp/remotion-tmp node scripts/phase4_mac.mjs [--skip-timing | --presets]`.

## 5. Visual review
The gates are in RETENTION.md §8. Claude does this review on every owner render, from a 0.5 s frame sheet and a few full-size
frames, before starting the next draft.
- [ ] **Character integration:** every character stands on the floor (contact shadows under planted feet, a soft pool
      under the body), casts a shadow in sunlit shots, picks up the place's light (no pasted-on look), face readable.
- [ ] **Silhouettes:** heads and hero props read at thumbnail size against their background (hue and brightness).
- [ ] **Materials:** no visible tiling or repeated pattern on floors, walls and ground; wood grain runs along pieces;
      stones vary; nothing near the lens is a flat fill.
- [ ] **Light:** one clear sun direction per place; shadows readable (not black, not washed out); no clipped areas over
      ~10 % of a frame except the sky and light sources; no light leaks through walls or ceilings.
- [ ] **Depth:** foreground, action and far layer in every exterior and every view out of a room; haze on the far layer.
- [ ] **Composition:** subject whole and never hidden by a prop, wall or window edge for > 0.5 s; no buried props, nothing passing
      through solids, no cut heads.
- [ ] **Continuity:** the same place keeps the same light and dressing across angles; crossfades without flashes.
- [ ] **Artefacts:** no shadow acne or peter-panning, no z-fighting, no shimmering on fine textures, no black frames.

## 6. Known limitations
- `night` is verified for exteriors only; the `soft` and `lamplit` indoor looks are unverified.
- Contact shadows under planted feet are subtle from low cameras; the pool under the body reads clearly.
- Characters are flat cards: integration comes from light, shadows and occlusion, not volume.
- Village houses have painted colours but no surface texture, and trunks borrow the leaf texture: keep them at least ~10 m from the lens
  (nearest seen in an approved render: about 25 m). Up close use `tree()` and real builders. Plants do not sway, and a season
  tint colours their trunks too.
- `WetphoneRelit` (a published short through the new renderer) is a regression test, not a way to remaster old shorts.
