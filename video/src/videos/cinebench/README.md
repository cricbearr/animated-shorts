# Cinebench: the same scene, published and as one continuous camera (2026-12-22)

**Approved by the owner on 2026-12-22 and closed.** Last refinements: bars frame the jailer's face, the baker's close-up is 13 % smaller, only whip turns are blurred.

11.5 s of the published soup short (frames 262-606) with the same words, sound, set, light and characters; only the direction differs.
**Bench only**, registered in its own `index.ts`. It runs on the shared direction layer, so it is also the worked example for `skill/DIRECTING.md`.

| File | What it is |
|---|---|
| `takes.ts` | The scene as shots: who, how big, from which side, how the lens gets there, why; and the salt jar's path |
| `world.ts` | The soup short's set and golden light under that camera; actors stand and face each other through `shared/actor/rig/stand.ts` |
| `CineBench.tsx`, `index.ts` | `BenchNow` (published code, unedited) and `BenchDirected` |

- Shot plan, storyboard, and what covers a face or subtitle: `scripts/cinebench_check.ts` (commands in its header).
- Mac render (~5 min): `REMOTION_TMP=/tmp/remotion-tmp node scripts/cinebench_mac.mjs`. It uses the normal render command.

v3 corrections (owner's notes on v2): the jar stays under the faces and through its own gap, close-ups end 15-20 % wider, the lens looks through
one gap so no bar crosses a face on a line, the focus follows the jar and then the grin, motion blur comes from `Stage`.
