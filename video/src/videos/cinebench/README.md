# Cinebench: the same scene, published and directed (2026-12-22)

11.5 s of the published soup short (frames 262-606: the ladle, "you eat half!", "extra salt?", "take the whole jar") shown twice
with the same words, sound, set, light and characters. Only the direction differs: cameras, blocking, focus and cuts.
**Bench only.** Nothing in production imports this folder, and its compositions are registered in its own `index.ts`.

| File | What it is |
|---|---|
| `takes.ts` | The four directed takes: who the shot is about, size, side, height, moves on word beats, focus |
| `direct.ts` | Prototype of the proposed shot layer (about 60 lines): turns a take into a camera |
| `world.ts` | The soup short's set and golden light under those takes; actors are posed from where they stand and whom they face |
| `CineBench.tsx`, `index.ts` | `BenchNow` (the published short's own code, unedited) and `BenchDirected` |

- Headless check and flat storyboard: `scripts/cinebench_check.ts` (command in its header).
- Render on the Mac, side by side with sound: `REMOTION_TMP=/tmp/remotion-tmp node scripts/cinebench_mac.mjs`.
