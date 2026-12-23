# HeroPropBench (direction approved 2026-12-23; the refinement round is being checked)

Better scissors, parachute and egg, shown against the ones in the `eggdrop` draft. Nothing in production imports this folder, and it changes
nothing in the shared code or the starter (one repair in `eggdrop`: the broken egg's white faced inward). It only reads `eggdrop` to play the new props in the real scene.

- `kit/`: the parts to reuse if approved. `sim.ts` cloth and string physics, worked out once before frame 0; `canopy.ts` sewn panels, seams and
  hem; `cord.ts` cords that only pull; `scissors.ts`; `egg.ts`; `mats.ts` cloth, steel, enamel, brass and shell; `hold.ts` a hand in front of a prop, on an arm of
  fixed length; `touch.ts` the front of a cloth as a surface, so blades and loose pieces lie on it.
- `studio.ts`: each prop alone, draft against new, then a close-up of both (`PropStudio`, 450 frames).
- `cut.ts`, `drop.ts`, `scene.ts`: the hole, the flight and landing, and the hatching, in the short's own world (`PropScene`).
- Render on the Mac: `REMOTION_TMP=/tmp/remotion-tmp node scripts/heroprop_mac.mjs` from `video/`.
- `shots.ts`: the long take stands further back, so the whole canopy stays in the frame until the egg is down.
- Check without rendering: `scripts/heroprop_check.ts` (`validate` measures framing, contact and arm length; `run` counts errors, meshes and CPU time; `studio` and `scene` draw plain previews).
