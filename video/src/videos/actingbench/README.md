# CharacterActingBench (Phase 2 of the character-animation overhaul)

A 58.5 s composition (`CharacterActingBench`) in a plain sunlit room with a 0.5 m chalk grid on the floor, so any foot
slide shows. Each test runs twice, from the same lens: **CURRENT RIG** (how the shorts animate today, soupbars draft 7
included), then **PROPOSED**. Labels at the top say which is which.

| # | Frames | Test | What the proposed version changes |
|---|---|---|---|
| 1 | 0-240 | Walk across the room on a diagonal, turn, walk toward the lens | Side view while the walk crosses the frame (feet planted and foreshortened), a turn, front view with each foot projected from its spot on the floor. Current: the front card glides while the legs cycle in place |
| 2 | 240-735 | Start and stop; walk styles | A weight shift before the first step, a settle after the stop; normal, brisk, sneaking, hesitant (stops, looks back, goes on), tired, all from one parameter set (`WALKS`) |
| 3+4 | 735-1035 | "Could I get extra salt?" / "Salt? Take the whole jar." (soupbars voice) | Baker: rocks back, leans in, chin up on the question, palm up on "extra salt", pushed back by the laugh. Jailer: still while listening, eyes and head on the baker, a take (eyes, head, shoulders), the laugh in the shoulders, leans in with an open hand on "take the whole jar" |
| 5 | 1035-1365 | Grab, pull, snap | Notices the bar, checks over each shoulder (eyes lead the head), turns, crouches, reaches in an arc, hands pinned on the bar, sets his feet, leans back into it (the bar bends with his effort, he trembles at the peak), snap: hands fly back with the piece, he falls back two steps, catches himself, looks at it |
| 6 | 1365-1755 | Climb up a block, then down a knotted rope | Looks up, crouches, hops to the edge, foot on the wall, pulls up (slow start: his weight), mantles a foot onto the top, stands; reaches for the rope, swings on, goes down hand over hand (each hand grips below the other, then the body lowers), feet pinching the rope, drops and lands with bent knees |

## Where the code is

- `rig/toon.ts`: a fork of `shared/actor/toon.ts`; every addition is opt-in and marked `BENCH:` (front: `plant`,
  `shoulders`, `armSwing`, continuous `facing`; side: `lean`, `headTilt`, `crouch`, `stance`, `armSwing`, `legs`,
  `reachNear` / `reachFar` with two-bone arms, `grip`, `armsOver`, forward-knee IK for free legs). With none set the
  drawing is the shared rig's.
- `rig/acting2.ts`: `plantFront`, `autoView`, `sideFeet`, `WALKS`, `startStop`, `bodyK`, `lag`, `follow` (deterministic
  spring), `turn`, `take`, and `onCard` (copied into every short's world today).
- `world.ts` (the tests), `story.ts` (timeline, layout, cameras), `scene.ts` (the set), `public/actingbench/dialogue.wav`.
- Check: `scripts/actingbench_check.ts` (every frame headless, plus a pose sheet of the 2D drawings).

After approval (Phase 3) the `BENCH:` options move into `shared/actor/toon.ts` with the same defaults, the helpers into
`shared/actor/acting.ts` / `card.ts`, and this fork is deleted. Published shorts are unaffected (defaults unchanged).

## Render (owner's Mac)

```
cd ~/Desktop/animated-shorts && git pull && cd video
npx remotion render src/index.ts CharacterActingBench out/actingbench/bench.mp4 --scale 0.5 --props '{"post":{"dpr":0.5}}' --concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --codec h264 --crf 18
```

## Owner render 1 (2026-12-21) -> fixes
- Test 1: he walked behind the stone block and out of frame, and the foot nearest the lens was cut off by the bottom
  of the card (frames 200-220: a leg with no foot). The walk now runs on the left side of the room. In the front-view walk the drawing
  is raised on the card and the card lowered by the same amount (shared fix in Phase 3: a bottom margin on LitCard).
- Test 2: the lane ran through the block; it now stops short of it. Tired uses half-shut eyes, not the dazed spirals.
- Tests 3+4: both characters were cut at the frame edges; closer together, wider lens.
- Test 5: the bar piece was held vertically across his face; now held forward and up, away from it. The check over the
  shoulders is bigger (head, shoulders and lean go with the eyes). Turns take 4 frames.
- Test 6: the camera did not rise with him (head cut on the block and the rope); it now follows his height. On the
  rope he hangs further back, so his arms reach forward and up instead of across his face.
