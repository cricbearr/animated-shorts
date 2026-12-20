# Stylized renderer (shared, visual overhaul 2026-12-20)

What every new short uses for its world. Published shorts keep their own copied renderers (`videos/<short>/`), so
nothing here changes them. The full rules come in Phase 5 docs; this is the map.

| Module | Use |
|---|---|
| `render/Stage.tsx` | `<Stage world={...} />`: canvas + post chain (world-only AO → lens blur → bloom on real highlights → Neutral tone map → stylized grade). No world ink. `useOnce()` builds the world before frame 1. |
| `render/lighting.ts` | `StageLight(root, PRESETS.day, sunDir, interiors)`: one shadowed sun, image-based ambient (sky outdoors, a light model per interior), bounce, haze, exposure by light. `apply()` per shot returns the card light. Presets: `day` verified; `golden`, `overcast`, `night` unverified (preview with the bench, below). |
| `render/material.ts` | PBR painters (stone, plaster, wood, planks, painted metal, copper, fabric, mud, cobble, tiles, bark, leaves, rug) and `pbr(spec)`. Every textured material gets anti-repetition (`vary: "tone"` default, `"blend"` for organic surfaces). `fromSurface()` adapts `shared/surface.ts` painters. |
| `build/geo.ts` | Bevelled boxes, metric UVs, merge buckets (one draw call per material), rocks, cloth, instancing. |
| `build/env.ts` | `roomShell`, `windowIn`, `doorIn`, `gableRoof`, `stoneWall`, `ground`, `cobbles`, `scatterStones`, `puddle`, `tree`, `barrel`, `grassTufts`, `farLayer`. |
| `actor/card.ts` + `actor/cardlit.ts` | `LitCard`: a shared-rig character in the world (scene-lit card, full-silhouette sun shadow, a contact core under each drawn foot that fades as the foot lifts, a soft pool under the body, an AO proxy so nearby walls and props darken, hemisphere ambient, grounding). Contact is read from the drawing each frame; outlines, drawing and rig untouched. |
| `render/camera.ts` | `push`, `orbit`, `track` moves; `LENS.ultra` (68) in `shared/framing.ts`. |
| `render/layers.ts` | `OVERLAY` (3: cards, sky, glass, water; no AO), `AO_PROXY` (4: seen only by the AO pass). |
| `render/stats.ts` | `{"stats": true}` in inputProps prints draw calls, triangles, texture/shadow memory and JS heap every 10th frame (`scripts/phase4_mac.mjs` collects them). |
| `render/relight.ts` | Shows a legacy short's world through this renderer (regression only: `WetphoneRelit`). |

**Template:** `videos/visualbench/` is the working example. It covers story.ts cameras + SUBJECTS, scene built from
`build/env.ts`, the actor on `LitCard`, and `VisualBenchNew` = Stage + StageLight.

**Checks:** `framing_check.mjs`, `motion_check.py`, `look_check.py` unchanged; `scripts/visualbench_check.ts`
(headless build, subject sight lines, scene budget); `scripts/relit_check.ts`; `scripts/phase4_mac.mjs` (regression run on the Mac: comparison stills, GPU and software timing, memory, drafts).

**Preview a preset:** `--props '{"bench":{"preset":"golden"}}'` on `VisualBenchNew`.
