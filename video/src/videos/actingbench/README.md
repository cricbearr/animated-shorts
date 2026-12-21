# CharacterActingBench v2 (Phase 2 of the character-animation overhaul)

A 69.7 s composition (`CharacterActingBench`) in a plain sunlit room with a 0.5 m chalk grid on the floor. Each test
runs twice from the same lens: **CURRENT** (the shared rig as the shorts use it; for test 7, bench v1), then **PROPOSED**.

| # | Frames | Test | Proposed |
|---|---|---|---|
| 1 | 0-240 | Turn in place: front, 3/4, side, 3/4 rear, rear, and back round | Authored poses with eased turns between them; the eyes lead, the head leads the body by 3 frames, a small dip while turning, arms swing out and settle. Current: the card flips to an edge |
| 2 | 240-480 | Walk, three-quarter view | The 3/4 pose walking, feet from the locomotion plan planted on the floor, two-bone legs with knees forward, hips shift over the standing foot, the bob, a lean into the walk, arms against the legs. Current: the front card glides |
| 3 | 480-800 | Walk, speed up into a run, slow down, stop | One locomotion plan: step length, ground time, swing height, hip, lean and arms all follow the speed; short first step, the last step lands where he stops and the other foot closes up. Current: one mode (run) for the whole move |
| 4+5 | 800-1100 | "Could I get extra salt?" / "Salt? Take the whole jar." | Both in 3/4 facing each other; anticipation, holds, follow-through and recovery on head, shoulders, torso, arm and face together; the jailer's take (eyes, head, shoulders), laugh with a hand on his belly, open-hand offer |
| 6 | 1100-1460 | Grab, pull, break | Notices, checks over each shoulder (head leads, body follows), turns through 3/4 to side; anticipation; reach; contact (hands settle and close) before any force; feet set; three pulls, the bar gives and springs back each time; the break: hands fly back, two steps back, free arm swings out for balance, head whips, overshoot, settle, looks at the piece |
| 7 | 1460-1670 | Reaching overhead for the rope | Eyes and chin up first, elbows forward and up, the arm drawn behind the head so the face stays clear, hands close above the hat, up on his toes, shoulders up |
| 8 | 1670-2090 | Rope: climb up, come down | Reach, jump to hang, foot lock (knees up, feet pinch the rope), stand up on the lock while the hands hold, the lower hand goes over the top, lock again higher (twice); at the top a look down; down hand under hand, feet sliding with the body; controlled release: legs reach down, toes, knees take the weight, then the hands let go one at a time |

## Authored poses vs procedural animation

| Limitation | Solved by |
|---|---|
| Paper-thin turns | **Authored poses**: front, 3/4 front, side, 3/4 rear, rear (`turn`, `back` in `rig/toon.ts`); the front drawing also covers in-betweens up to 1.5 quarter (67.5 deg), so the switch to the side drawing happens on a near match. **Procedural**: the yaw curve between them, head-leads-body, dip, arm follow-through |
| Walking legs like sticks, sliding | **Procedural**: `rig/locomotion.ts` plans the feet along the path; two-bone legs; hip drop, hip shift, lean and arm swing from the plan. **Authored**: the 3/4 leg layout (knees forward, far leg higher, feet pointing the way he faces) |
| No walk-to-run | **Procedural**: the same plan, its parameters a function of speed |
| One-arm dialogue | **Procedural** timing (`gestureK`, `bodyK`, lags) over **authored** pose values per line (how far he leans, which hand, where the eyes go): the 3/4 pose makes two people face each other |
| Grab/pull/break continuity | **Procedural**: hands pinned to the bar, effort pulses, the bar's lagging response, the backward steps from the locomotion plan. **Authored**: the beats (contact, set, three pulls, release, balance) |
| Overhead reach covers the face | **Authored** overhead-arm pose: elbows forward and up, the arm layered behind the head, and both arm bones lengthen up to 2x (these proportions, a 0.43 m arm under a 0.45 m head, cannot reach above the hat otherwise) |
| Rope climbing | **Authored** grip and foot-lock positions per phase, **procedural** interpolation and timing between them |

Not solved yet: a true 3/4 *side* walk (the side drawing walking at 3/4 uses foreshortened side feet), back views of
props and gestures, and arm stretch is a style decision that needs your approval.

## Where the code is

- `rig/toon.ts`: a fork of `shared/actor/toon.ts`; every addition is opt-in and marked `BENCH:`. With none set the
  drawing is the shared rig's.
- `rig/locomotion.ts`: the locomotion plan. `rig/acting2.ts`: acting curves, lags, spring, projection helpers.
- `world.ts` (the tests), `story.ts` (timeline, layout, cameras, the turn curve, the run speed profile), `scene.ts`.
- Check: `scripts/actingbench_check.ts` (every frame headless, plus a pose sheet of the 2D drawings).

## Render (owner's Mac)

```
cd ~/Desktop/animated-shorts && git pull && cd video
npx remotion render src/index.ts CharacterActingBench out/actingbench/bench.mp4 --scale 0.5 --props '{"post":{"dpr":0.5}}' --concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --codec h264 --crf 18
```

## Focus follow-up (owner's review of v2): `CharacterActingFocus`, 34.7 s

| Part | Frames | What it shows |
|---|---|---|
| A | 0-220 | Overhead reach. Bench v2 (arms stretched to 2x) against the new reach: eyes and chin up, shoulders up (to 1.3), chest lifted (`extend`), a small lean back, up on the toes, elbows out in front with the arm layered behind the head, arms lengthened 13 % at most here (cap 25 %). The grips moved to where these arms reach: the top hand level with the top of the hat, in front of it. He tests the hold with his weight, then lets go |
| B | 220-520 | The rope with the new reach (grips re-authored per phase: 1.50 / 1.28 m from the floor, then 0.30 m per climb cycle): max arm length 1.21x, no hand ever falls short of its grip |
| C | 520-800 | One curving walk: across the frame (side), round toward the lens (3/4), at it (front). Bench v2 (side feet squashed by the angle, one foot shape) against orientation-aware feet: every foothold is projected from the floor, and each shoe is drawn from where it points as the lens sees it (long profile side-on, short wide toe cap end-on, heel when pointing away); the pose follows the direction of travel |
| D | 800-1040 | Rear and 3/4 rear artwork (collar band, centre-back seam, yoke line, hair at the nape, the nose tip and cheek line past the edge in 3/4 rear) and gestures facing away: an open hand, pointing up at the wall, hands on hips (from behind only the elbows show: every arm is layered behind the torso when he faces away) |

The headless check now reports the longest arm and any hand that falls short of its grip per test
(`node -r ./scripts/canvas_shim.cjs out/actingbench_check.cjs "" focus`).

Render: `npx remotion render src/index.ts CharacterActingFocus out/actingbench/focus.mp4 --scale 0.5 --props '{"post":{"dpr":0.5}}' --concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --codec h264 --crf 18`

## Curved-walk validation (owner's review of the focus render): `CharacterWalkValidation`, 20 s

The focus render's part C walked out of frame before it reached the 3/4 and front poses. The validation walks one full loop
(side, 3/4, front, 3/4, side, 3/4 rear, rear, 3/4 rear, side) at walking pace, then the other way round slowly, with a
camera that follows. Footprints appear on the floor at every planned foothold as the foot lands on it. Fix found on the way: front and
rear walks now project the hips with the feet, and each leg belongs to a hip by world side (the legs crossed into an X in
3/4 front and rear). `scripts/walkval_check.ts`: 745 planted-foot samples, drawn-vs-planned offset 0.00 px, slip 0.00 px.

Render: `npx remotion render src/index.ts CharacterWalkValidation out/actingbench/walkval.mp4 --scale 0.5 --props '{"post":{"dpr":0.5}}' --concurrency=1 --browser-executable "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --codec h264 --crf 18`

Production guide: `skill/CHARACTER_ACTING.md`.
