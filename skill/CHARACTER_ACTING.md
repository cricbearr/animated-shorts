# Character acting: supported poses, systems and known limitations

**Status: approved on the bench and closed by the owner on 2026-12-22; moved to `video/src/shared/actor/rig/` the same day at his request**
(`toon.ts`, a fork of `shared/actor/toon.ts` with opt-in `BENCH:` options, plus `locomotion.ts`, `orient.ts`, `acting2.ts` and `stand.ts`).
New shorts that need these poses import them from there, never by copying. `videos/actingbench/rig/` stays as the frozen copy that the
published soup short was made with: don't edit it. To place somebody and let the lens choose the drawing, use `stand` and `facing`.

> **2027-01-01:** new shorts use the 3D puppets, `CHARACTER_3D.md`. This file is for the drawn rig (KC and older shorts).

## The owner's closing decisions
1. The supported orientations and the limitations below are the documented scope; design shots within them.
2. Rear-facing prop interactions are a known future enhancement. Until then, nobody holds a prop with his back to the lens.
3. Overhead interactions are designed around reachable grips: put the grip where the arm gets to, never stretch the arm to the grip.
4. Continuous rotation is used only when a shot genuinely needs it. The default is a held pose, a turn, a held pose.
5. The mild leg crossover on long strides toward the lens is true perspective and stays. Never distort the anatomy to hide it.

## The look of every new character (owner, 2026-12-27)
Spread `LOOK` (from `rig/toon.ts`) into every `Outfit`: `{ ...LOOK, jacket: ... }`. Check drawing: `video/scripts/look_sheet.ts`. Roshan has it too. Older shorts don't, and draw as before.
- **Black arms and hands** (`inkArms`): plain ink, as thick as the legs. No sleeve over the arm, no skin-coloured hand. It wins over `sleeve` and `armInk`. The shared
  `drawArm` (`props/hold.ts`) follows it; a short that draws its own arms checks `OverInfo.ink`. Avoid near-black clothes and backdrops behind a gesture: the arm disappears.
  - **Exception:** when the story turns on what the hands look like (soot, paint, a glove), use `{ ...LOOK, inkArms: false, armInk: true }` for that short: skin hands.
- **Rim highlight** (`rim`): a thin light line just inside the outline on the light side, strong on hats and hair, medium on clothes, faint on skin. It follows the
  `light` angle. Shapes a short fills by hand (`longHair`, drawn props) need `rimLine` (`rig/rim.ts`) after the fill, before the outline.
  Pass `edge: 0` to `setCardLight`: it turns off the old rim that sat on the black outline.

Animals: RENDERING.md §3.12.

## Supported poses (pose library)

| Pose | Drawing | Options |
|---|---|---|
| Front | `bodyFront` | `turn: 0` |
| Three-quarter front | `bodyFront` | `turn: ±1` (±1.5 is the last in-between before the side drawing) |
| Side | `bodySide` | card `mirror` for screen-left |
| Three-quarter rear | `bodyFront` | `back: true, turn: ±1` (nose tip, cheek line, hair at the nape) |
| Rear | `bodyFront` | `back: true, turn: 0` (collar band, centre seam, yoke) |

- Pick the drawing from a yaw (degrees, 0 = facing the lens, ±90 side, 180 rear): `poseOf(yaw)` in `rig/orient.ts`
  (`yawOf` gives the yaw of somebody facing a world direction).
  Front drawing up to 67.5, side 67.5-112.5, rear beyond.
- Turns: ease the yaw between held poses (`yawAt` in `actingbench/story.ts`). The head leads the body by about 3 frames
  (`headTurn`); give it a small dip (`hipDrop`) and an arm follow-through (`swing`). Never flip the card to an edge.
- Gestures work in every front and rear pose. Facing away, every arm is drawn behind the torso (hands on hips show only
  the elbows). Props held facing away are not drawn yet (see limitations).

## Locomotion (`rig/locomotion.ts`)

- `planGait(key, posAt, f0, f1, profile)` plans every foothold along the path in the distance domain. It covers walk,
  brisk walk and run, and walk-to-run and back, from the speed alone. A planted foot cannot slide. The first step is short,
  the last lands where the body stops and the other foot closes up beside it. It returns hip drop, lean and arm angles.
- Any path, any direction: `drawWalk` (`rig/orient.ts`) draws a walk through the pose library from the
  direction of travel relative to the lens.
  - Each foothold is projected from the floor, and the card plane moves just in front of the nearest foot, so no foot is
    cut off at the bottom of the card.
  - Hips are projected with the feet. Each leg belongs to a hip by world side, so the legs never swap.
  - Each shoe is drawn from where it points as the lens sees it (`footOriented`): long side-on, a short wide toe cap
    end-on, the heel pointing away.
- Walk styles via `WALKS` (normal, brisk, sneak, hesitant, tired): one parameter set, not separate systems.

## Acting

- Dialogue: two people in 3/4 facing each other. Per line, author the pose values and time them with the shared curves:
  `gestureK` (arm, with anticipation and overshoot), `bodyK` (torso and head, softer, a few frames after the arm),
  `follow` (spring overlap), `changeBlink`. Coordinate head, shoulders (`shoulders`), torso (`tilt`), arm and face on the
  same beat. Keep the listener still. Reactions go eyes, then head, then shoulders, each a few frames apart.
- Physical interactions:
  - hands pinned to world points (`reachNear` / `reachFar`), with contact before force;
  - feet set (`legs`), lean, shoulders and effort pulses;
  - the object responds with a lag;
  - when resistance goes: the hands fly back, recovery steps come from the locomotion plan, and the free arm swings out
    for balance.
- Overhead reach (approved):
  - shoulders up, chest lifted (`extend`), a small lean back and up on the toes;
  - elbows forward (`elbowUp`), with the arm layered behind the head;
  - arms lengthen 25 % at most (`stretch: 1.25`);
  - put grips where these arms reach: the top hand level with the top of the hat, in front of it. Never a 2x stretch.
- Rope:
  - grips are authored per phase within reach;
  - climbing is a foot lock, standing up on the lock, then the lower hand over the top;
  - coming down is hand under hand with the feet sliding;
  - the release is toes first, the knees take the weight, then one hand at a time.

## Checks

- `scripts/actingbench_check.ts` runs every frame headless, writes a pose sheet and reports the longest arm and any hand
  short of its grip per test.
- `scripts/walkval_check.ts` measures, for every planted foot, the drawn ankle's offset from its planned foothold and its
  frame-to-frame slip on screen. On 2026-12-21: 745 samples, 0.00 px and 0.00 px.

## Known limitations

- No true 3/4 side drawing: between 3/4 (45) and side (90) the drawing changes at 67.5 on a near match.
- Turns are pose-to-pose with eased in-betweens (up to 1.5 quarter); there is no continuous 3D rotation.
- Rear poses have no props in hand yet. Gestures facing away work, but held props are not drawn from behind.
- With these proportions (a 0.43 m arm under a 0.45 m head) a hand cannot go above the hat; grips must be placed within
  reach.
- A planted foot is exact, but end-on to the lens a long stride can still cross the legs on screen (true perspective;
  the projected hips keep it mild).
- Feet are drawn on the card, so a foot far in front of the body shows perspective only through its position and size,
  not through real depth.
