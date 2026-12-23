# Transition bench (benchmark only, not approved)

Four ways to join two story moments, each beside our usual hard cut: same town, light, people and captions, 4 s per pair. Nothing in production imports
this folder. The set comes from `eggdrop` and is not changed; the camera is the shared direction layer (`shared/render/direct.ts`), also not changed.

| Clip (frames) | Join | Why the lens moves |
|---|---|---|
| through (0-119) | Into the loaf and out of the same loaf | We follow the thing everybody wants, and find whose arms it is in |
| whip (120-239) | A fast blurred turn | It goes where the mayor points |
| reveal (240-359) | The mayor passes near the lens and uncovers the thief | We know, they don't. One shot, no join at all |
| match (360-479) | The clock's dial becomes the cart's wheel | Time ran out for the town, not for him |

- `takes.ts`: the shots, with a reason each. `join.ts`: the prototype of the joins. `world.ts`: the acting. `TransBench.tsx`: `TransCuts`, `TransJoins`.
- Render on the Mac: `REMOTION_TMP=/tmp/remotion-tmp node scripts/transbench_mac.mjs` from `video/`.
- Check without rendering: `scripts/transbench_check.ts` (`run` measures speed and cost; `joins` / `cuts` draw flat storyboards).
