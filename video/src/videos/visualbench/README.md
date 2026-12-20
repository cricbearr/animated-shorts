# VisualBench (visual-quality overhaul, phase 2)

Isolated look benchmark. It doesn't touch any short or shared file except one registration line in `Root.tsx`.
Two compositions render the **same** 5 shots, cameras, sun and character timing:

| Composition | Renderer |
|---|---|
| `VisualBenchNew` | stylized PBR world: environment light, roughness/metal/sheen/clearcoat, AO pass (world only), real window light through thick walls, haze, a reflecting puddle, no world ink; lit 2D cards with real cast shadows; restrained lens blur on mediums; calm grade |
| `VisualBenchOld` | today's pipeline on the same scene: two-tone Lambert, world ink, `day` preset, blob shadows, wetphone grade (`old/` = verbatim copies of wetphone's shade, cardshade, ink, lensblur, grade, lights) |

Both looks use the same geometry and texture sets (`materials.ts` `mat()`), so the comparison changes the renderer, not the assets.
The sky dome is shared too.

Shots (`story.ts`): S1 interior follow and crane (door → bench), S2 low medium over the bench (hammering),
S3 macro of the plane in the window beam, S4 exterior low tracking shot past a puddle, S5 orbit that rises over the yard wall to a wide.

Files: `noise.ts` (tileable noise), `materials.ts` (PBR painters: map + normal + AO/roughness/metal; old/new material
factory), `geo.ts` (bevelled boxes, metric UVs, merge buckets, rocks, cloth, instancing), `scene.ts` (the world),
`light.ts` (sky, environment maps, sun, both looks' presets), `cardlit.ts` + `actor.ts` (character integration),
`aopass.ts` (world-only AO), `VisualBench.tsx`.

Checks: `node video/scripts/framing_check.mjs visualbench` (0 FAIL, 0 WARN) and the headless build and sight-line check
`video/scripts/visualbench_check.ts` (run command in its header).

Review overrides (`--props`): `{"bench":{"expo":1.1,"env":1.2,"ao":0.85,"debug":"ao"}}`.
