# Cinebench: the same scene, published and as one continuous camera (2026-12-22)

11.5 s of the published soup short (frames 262-606: the ladle, "you eat half!", "extra salt?", "take the whole jar") shown twice
with the same words, sound, set, light and characters. Only the direction differs.
**Bench only.** Nothing in production imports this folder, and its compositions are registered in its own `index.ts`.

- **No cuts.** The published passage needs three shots; this is one lens that turns to whoever holds the power: jailer, baker, jailer, baker.
- **One pass** (owner's rule, 2026-12-22: at most one intentional pass per short; it must tell the story and may not hide faces,
  props or captions). Here the salt jar comes between the bars, close to the lens, and the lens turns with it to the baker.
- **No extra pictures.** Every picture in `takes.ts` states why it exists.

| File | What it is |
|---|---|
| `takes.ts` | The scene as a chain of pictures: who, how big, from which side, and how the lens gets there on a word beat |
| `direct.ts` | Prototype of the proposed shot layer: turns that chain into one camera, and says which frames need motion blur |
| `world.ts` | The soup short's set and golden light under that camera; actors are posed from where they stand and whom they face |
| `CineBench.tsx`, `index.ts` | `BenchNow` (published code, unedited), `BenchDirected` (preview without blur), `BenchSamples` (what the Mac script renders) |

- Headless check and flat storyboard: `scripts/cinebench_check.ts` (command in its header).
- Render on the Mac, side by side with sound (~7 min): `REMOTION_TMP=/tmp/remotion-tmp node scripts/cinebench_mac.mjs`.
- Motion blur: fast frames are drawn at 2-32 moments and averaged by `scripts/cinebench_blur.mjs`; the renderer is not changed.
