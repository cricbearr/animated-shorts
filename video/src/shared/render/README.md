# Shared stylized renderer: code map (2026-12-21)

The picture of every new short. Production standards, presets, QA and render guidance: `skill/RENDERING.md`.
Template short: `video/src/videos/starter/`. Published shorts keep their own copied renderers and never import these
modules (only `shared/framing.ts`), so nothing here changes them.

## Modules

| Module | Exports | Notes |
|---|---|---|
| `render/Stage.tsx` | `Stage`, `StageWorld`, `useOnce`, `GRADE_STYLIZED` | `<Stage world at? alpha? />`. Post: world-only AO (half res, layer 0) → lens blur (pre + main, from `frame()`'s `dof`) → bloom (threshold 1.25, 0.25) → Neutral tone map → grade. `useOnce(make, label)` builds before frame 1 (170 s timeout). Overrides: `{"stage": {"ao": 0.85, "bloom": 0.25, "debug": "ao" \| "contact"}}`. |
| `render/lighting.ts` | `StageLight`, `PRESETS`, `PRESET_STATUS`, `PresetName`, `INDOOR`, `roomLight`, `Interior`, `ShotLight`, `makeSkyEnv`, `skyMaterial` | `new StageLight(root, PRESETS.day, SUN, interiors)`; `prepare(gl)` builds the PMREMs (again for a new GL context); `apply(scene, cam, { place, shadow: { c, r }, expo? }, { expo?, env? })` per frame returns the card light. |
| `render/material.ts` | painters `stone`, `plaster`, `wood`, `planks`, `paintedMetal`, `copper`, `fabric`, `mud`, `cobble`, `roofTiles`, `bark`, `leaves`, `rug`; `pbr(spec)`, `Spec`, `TexSet`, `fromSurface`, `paintedSets`, `antiTile` | A painter returns `{ map, normal, orm, meters }` from one height field (seamless, 1024²). `pbr` is cached by `spec.key`. `vary`: `"tone"` (default) / `"blend"` / `"off"`. |
| `render/noise.ts` | `rng`, `vnoise`, `fbm`, `voronoi`, `smooth`, ... | Seeded, tileable; the painters' maths. |
| `render/camera.ts` | `glide`, `mix3`, `add3`, `push`, `orbit`, `track` | Camera moves returning `(f) => { pos, look, fov, roll }`. `LENS` and `fitShot` are in `shared/framing.ts` (`LENS.ultra` = 68). |
| `render/direct.ts` | `Scene`, `Shot`, `Via` (transition moves), `camera`, `shutter`, `moments`, `moves`, `plan`, `uncover`, `inFrame`, `project`, `SIZE` | Trial (`skill/DIRECTING.md`): shots described as pictures, joined by travel or cuts, solved into one camera. `moments` on a `StageWorld` turns on motion blur; without it `Stage` draws as before. |
| `render/limits.ts` | `readRules`, `validate` | Counts the transition moves of a whole short and compares them with the guideline in `skill/DIRECTING.md` (over it: a warning; no reason: an error). Runs before every render (`remotion.config.ts`, `scripts/check_transitions.mjs`). |
| `render/shutter.ts` | `Shutter` | Motion blur on the GPU: `Stage` adds up a frame's pictures there. Plain pictures give the same bytes as the older CPU version. |
| `render/aopass.ts` | `AOPass` | Horizon AO from world normals + depth; skips `OVERLAY`, sees `AO_PROXY`. |
| `render/lensblur.ts`, `render/grade.ts`, `render/lfb.ts` | `LensBlur`, `GradeEffect`, light-loop chunk | Used by `Stage` and `cardlit`. |
| `render/aopass.ts` `EdgeLight` | `edge` in `StageFrame` | A thin light line on every object of the surroundings, on the light side. `skill/RENDERING.md` §3.11. |
| `actor/animal.ts` | `animalSkin`, `Tube`, `part`, `Eye`, `ownLight` | Modelled animals painted like the drawn people. §3.12. |
| `render/sunbeam.ts` | `sunbeam`, `glowThrough` | Visible sunlight through an opening (haze, dust, beams) and grass that glows against the sun. `skill/RENDERING.md` §3.10. |
| `render/layers.ts` | `OVERLAY` (3), `AO_PROXY` (4) | Cards, sky, glass, water, beams on `OVERLAY`; AO stand-ins on `AO_PROXY`. |
| `render/stats.ts` | `statsFrame` | `{"stats": true}`: draw calls, triangles, textures, programs, texture and shadow MB, JS heap. |
| `render/relight.ts` | `relight`, `relitCardErrors` | Shows a legacy short's world through this renderer (regression only: `WetphoneRelit`). |
| `build/geo.ts` | `bbox`, `place`, `lathe`, `rod`, `curtain`, `rock`, `instanced`, `Buckets`, `prep`, `worldUV` | `bbox(c, size, bevel, { tint, off, rot, roll })`; `Buckets.add(key, ...geos)` then `meshes(matFor, root, { cast })`. |
| `build/env.ts` | `roomShell`, `windowIn`, `doorIn`, `gableRoof`, `onWall`, `stoneWall`, `ground`, `cobbles`, `scatterStones`, `stoneTint`, `puddle`, `animatePuddle`, `tree`, `foliageGeo`, `barrel`, `farLayer`, `grassTufts`, `RoomSpec` | Default material keys: `plasterIn`, `plasterOut`, `quoin`, `oak`, `sill`, `glass`, `iron`, `gate`, `beam`, `tiles`, `ground`, `wet`, `mortar`, `stave`, `bark`, `leaves`, `clump`, `hills`. |
| `actor/card.ts` | `LitCard`, `SU`, `DECAL_DEBUG` | `draw(fn)` then `place(pos, cam, sunDir, { mirror, floorY, walk, scale })`; `visible`. Contact shadows and the AO proxy are read from the drawing each frame. |
| `actor/rig/` | `stand`, `facing`, `ownArms` (`stand.ts`), `poseOf`, `yawOf`, `drawWalk` (`orient.ts`), `bodyFront`, `bodySide` (`toon.ts`) | The pose-library rig (`skill/CHARACTER_ACTING.md`): the drawing follows from where a person stands, whom they face and the lens. |
| `actor/cardlit.ts` | `cardLit`, `setCardLight`, `CARD_LIT`, `CardLight` | Scene lighting for card materials (also used by `relight.ts`). |

## Minimal world

```ts
const world = (): StageWorld => {
  const root = new THREE.Group(); root.add(buildScene(paintAll()));
  const light = new StageLight(root, PRESETS.day, SUN, INTERIORS), card = new LitCard(root);
  return {
    root,
    prepare: (gl) => light.prepare(gl),
    frame: (f, cam, scene) => {
      const s = shotAt(f), c = camAt(s.id, f);
      cam.position.set(...c.pos); cam.lookAt(...c.look); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const cl = light.apply(scene, cam, SHOT_LIGHT[s.id]);
      card.draw((pen) => bodyFront(pen, OUTFIT, { mode: "stand" }));
      card.place(charPos(f), cam, light.sunDir); setCardLight(cl);
      return { dof: dofAt(f) };
    },
  };
};
export const MyShort = () => { const w = useOnce(world, "my short"); return <AbsoluteFill>{w ? <Stage world={w} /> : null}<Captions words={WORDS} /></AbsoluteFill>; };
```

## Checks
`direct_check.ts` (the direction layer), `limits_check.mjs` (transition guideline), `shutter_check.mjs` (motion blur), `storyboard.ts` (flat storyboards for any world), `framing_check.mjs` (cameras), `motion_check.py` and `look_check.py` (drafts), `starter_check.ts` (headless world
build, copy per short), `visualbench_check.ts` (bench build, sight lines, budget), `relit_check.ts` (legacy path),
`phase4_mac.mjs` (regression run on the Mac: comparison stills, GPU and software timing, memory, drafts;
`--presets` validates golden / overcast / night).
