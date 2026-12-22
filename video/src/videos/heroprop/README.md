# HeroPropBench (benchmark only, not approved)

Better scissors, parachute and egg, shown against the ones in the `eggdrop` draft. Nothing in production imports this folder, and it changes
nothing in `eggdrop`, the shared code or the starter. It only reads `eggdrop` to play the new props in the real scene.

- `kit/`: the parts to reuse if approved. `sim.ts` cloth and string physics, worked out once before frame 0; `canopy.ts` sewn panels, seams and
  hem; `cord.ts` cords that only pull; `scissors.ts`; `egg.ts`; `mats.ts` cloth, steel, enamel, brass and shell; `hold.ts` a hand in front of a prop.
- `studio.ts`: each prop alone, draft against new, then a close-up of both (`PropStudio`, 450 frames).
- `cut.ts`, `drop.ts`, `scene.ts`: the hole, the flight and landing, and the hatching, in the short's own world (`PropScene`).
- Render on the Mac: `REMOTION_TMP=/tmp/remotion-tmp node scripts/heroprop_mac.mjs` from `video/`.
- Check without rendering: `scripts/heroprop_check.ts` (`run` counts errors, meshes and CPU time; `studio` and `scene` draw plain previews).
