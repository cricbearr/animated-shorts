# 3D characters (first used in butterwindows draft 2, 2027-01-01; the owner liked the render: "pretty well, better than I expected")

The owner's order: real 3D people with volume, movement and physics, thinner lines, and the design of Roshan in colour. **KC is the exception: he keeps
his approved drawing (`MASCOT.md`), never as a puppet.** Sheet: `skill/puppets.png`, made by `video/scripts/puppet_sheet.ts` (a sketch, no render).

## What is where (`video/src/shared/actor3d/`)
| File | Holds |
|---|---|
| `puppet.ts` | `Puppet` (body, limbs, head, hats, clothes), `Build3` = how somebody looks, `Pose3` = what he does on a frame, `headY()` for the lens |
| `face.ts` | `FACES` (22 looks as numbers), `faceAt()` melts from look to look with blinks, `talking()` opens the mouth with the voice |
| `mesh.ts` | moving surfaces, tubes, the thin ink line, springs |
| `crowd.ts` | `Crowd3`: puppets frozen into one mesh each and shown many times, for everybody who is far away |

## The design
Roshan's build: head about 40 % of the height, solid black eyes with a glint, white ringed eyes only when shocked, no nose, straight brows, a pear body, thin
black stick arms and legs, small round hands, short coloured shoes. Colour comes from skin, hair, hats and clothes. Never Roshan's dark hoodie.

## How to act with them
```ts
const act = (P, fn) => P.set((k) => fn(Math.max(shotStart, f - k)), f);          // fn(g) = the pose on frame g, a pure function
act(king, (g) => ({ p: KING, yaw: 0, sit: 1, seatY: 0.64, l: [..], r: [..], lean: 0.1, head: [0.3, 0, 0], face: faceAt(g, [[0, "angry"]], 5) }));
```
- Skirts, robes, caps, crowns, beards and idle arms follow by themselves: they are damped springs over the last 16 poses. Never animate them by hand.
- Clamp `g` to the start of the setup, so that nothing swings in from another place across a cut.
- Hands are points in the world; `rTip` / `lTip` adds a pointing finger. An arm reaches about 0.57 x scale: the board script lists hands that are sent too far.
- Weight: crouch before a heave, twist before a throw, a dip after a landing, feet planted in `gait`. Use `over()` (out past the goal and back) for quick moves.
- **Calm means still.** Somebody who sits and glares breathes and blinks, nothing else. The owner called a bouncing king "a doll".
- `yaw` 0 looks toward +z. Cheat 15-25 degrees toward the lens so the face stays readable.

## Lying, hopping, a lifted foot (carried, 2027-01-02, waiting for the owner's render)
- `Pose3.feet` / `knee` / `toe` place the feet in the person's own space; left out, nothing changes. Somebody who lies down is a normal puppet inside a holder group that is laid on the door or bed
  (`lay`, `aim` in `videos/carried/world.ts`): the pose stays simple, only the holder turns. `aim` turns a head toward the lens whatever the body does.
- The same man can lie in bed by rolling the lens 90 degrees while the wall becomes a mattress: no cut, no second set.

## Near and far
Puppets for everybody who is close; `Crowd3` for the rest. No flat cards next to puppets (KC apart). One puppet costs about 35 draw calls and 40 k triangles:
up to 8 in one picture.

## Light
They are lit by the real lights of the scene. A face behind glass at night needs its own warm lamp next to the lens (`pane` in the butterwindows world).

## Learned from the first render
- **The lens must never pass through somebody.** A travel from her to the man behind her went through her head: one black frame. Cut instead, or go round. Check every move with
  `<short>_board.cjs near 0 <total> 1` and look for single dark frames in the render.
- A whip needs something to see on the way in and on the way out: no empty sky beside a set.
- Sheen on cloth and hair is the cloth's own colour. White sheen made every robe pale.
- Skin, hair and beard must differ in brightness, not only in hue: warm light turns them all orange.
- Somebody who belongs to a shot stays until the lens has left him.

## An open mouth needs a cause (carried, draft 1)
The owner saw "a weird laughing face without any reason": `joy`, `laugh` and `grin` held for 1-2 s while nobody spoke.
- Open mouth only for the one who speaks, a laugh the voice names, a shock, or a leap (12 frames or so). Otherwise `smile`, `smug`, `calm`, `neutral`, `strain` (carrying something).
- A laugh moves: modulate `h`, or swap a frozen crowd between `laugh` and `chuckle`, each person in his own time. It stops when the line stops.
- Sleeping is `sleep`. `happy` and `laugh` shut the eyes upward and read as laughing.
- Drive `talking()` with the loudness of the real voice per frame (`VOICE` in `carried/beats.ts`), not with a sine.
