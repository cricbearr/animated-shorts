# Transition examples (regression, 2026-12-23)

One small example of each approved transition move, 4 s each, on the shared direction layer (`shared/render/direct.ts`). Rules: `skill/DIRECTING.md`.
Nothing in production imports this folder. The set comes from `eggdrop` and is not changed.

| Frames | Move | Why the lens moves |
|---|---|---|
| 0-119 | Through an object: into the loaf and out of the same loaf | We follow the thing everybody wants, and find whose arms it is in |
| 120-239 | Whip pan | It goes where the mayor points |
| 240-359 | Foreground reveal: the mayor passes and uncovers the thief | We know, they don't |
| 360-479 | Shape match: the clock's dial becomes the cart's wheel | His time ran out, and he is on the road |

- `takes.ts`: the shots, with a reason each. `world.ts`: the acting. `TransBench.tsx`: the composition `Transitions`.
- After any change to `direct.ts`: run `scripts/direct_check.ts`, `scripts/transbench_check.ts`, `scripts/limits_check.mjs` and `scripts/shutter_check.mjs` (how: first lines of each file).
- Render on the Mac: `REMOTION_TMP=/tmp/remotion-tmp node scripts/transbench_mac.mjs` from `video/`.
