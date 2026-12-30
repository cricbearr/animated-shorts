# "Why He Let Sheep Ruin His Dam", second opening (a test, 2026-12-30). Draft waiting for the owner's render

- **Why:** the first version stopped at 1.6K with 53.1 % stayed (ANALYTICS.md, 2026-12-30). Its first 2.4 s show only sheep. This version changes nothing but the pictures of line 1 (frames 0-124, 4.2 s).
- **The same in both:** script, voice, music and sounds, every frame from 125 on, title, description, cover.
- **Reading the result:** stayed well above 53 % = the opening was the problem; near 53 % = the topic is, and we drop it. Not a perfect test: YouTube may treat a near copy differently.
- **New opening:** frame 1 is the farmer's happy face, waving the sheep in with a big arm; behind him the flock carries off the mayor in his bathrobe, who screams with both arms up. Then back and up: both men on a dam full of sheep. Then the old joke with the whistle and the sign.
- **The loop:** the last picture is still the stampede, which was the old first frame. Now it cuts to the two faces.
- **Safety:** the mayor is carried standing on the sheep's backs, he doesn't fall and nobody is trampled.
- **Build:** `video/src/videos/sheepdam2/` is a copy of `sheepdam`; changed are the three `hook` shots in `story.ts`, line 1 in `world.ts` and `scream` in `people.ts`. The published `sheepdam` is untouched. Composition `Sheepdam2Short`; only frames 0-124 are rendered and put in front of the finished final with `video/scripts/swap_opening.sh`.
- **Checked without a render:** 0 type errors, 0 shader errors, frames 0-125 build, framing 0 FAIL. **To check on the render:** how fast the pull-back feels, whether the scream reads, light on the two faces.

## Draft 1 review (2026-12-30, the owner's render, 140 frames)
- Good: both faces and the scream read at once, the layers of the dam are clear in the pull-back, mean light 132, no frozen frames, a clean cut to the town at frame 125.
- Fixed after it: the farmer's waving arm was so long and straight that it looked like a black stick along his face (now shorter, beside his hat); the front sheep's eyes were lost under its wool (now open). Seen in the flat sketch only, not in a render.
