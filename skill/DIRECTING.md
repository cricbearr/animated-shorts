# Directing a short (trial, 2026-12-22)

**Status: a trial for one pilot short, not the standard.** Other shorts keep writing `camAt` by hand or with `render/camera.ts`.
The starter template doesn't use this until the owner approves the pilot. The four transition moves below are approved (2026-12-23) and
belong to the toolkit wherever this layer is used. Worked example: `video/src/videos/cinebench/takes.ts`.

## The idea
A scene is a list of shots, each described the way a director would say it: who it is about, how big, from which side, how the
lens gets there, and why. `shared/render/direct.ts` solves the camera from that.

```ts
{ id: "ask", who: "the baker", why: "The quiet question: come down to his eyes and stay there.",
  join: { f: F.but + 8, n: 60 }, on: bakerHead, size: 1.27, az: 60, el: 0, at: [0, 0.24], lens: LENS.normal, blur: 5, creep: 0.28 }
```

## Show it, don't tell it (owner, 2027-01-01)
The narrator says what happens; the picture must **do** it. "We are saying instead of depicting the action" was the owner's note on a draft where the line
"Lock up the butter!" showed a closed locker. For every line of the script, write the action before the shot:

1. **Who does what to what?** One visible verb per line: throws, slams, bites, crosses, pours, tips over. A thing that only stands there is not a shot.
2. **Begin inside the action** and show its result: the block flies, lands, the door slams, the lock snaps.
3. **An order is answered by the people who carry it out**, not by a second picture of the man who shouts. Give him half a second, then cut.
4. **An idea needs a picture of its own.** "Her word against a king's" = two halberds cross in front of her raised finger. "The gold is missing" = they shake the chest and a button falls out.
5. **Mute test:** hide the captions and the sound in your head. Does the line still read? If not, stage it again.
6. **Numbers must be seen:** "guard that window" is three armed men, not one; "the whole village" is a crowd that runs in.
7. **Somebody reacts** in every shot: the listener, the crowd, the one in the corner.
8. **The place tells who owns it:** a king's hall is big and full of what a king would keep (`videos/butterwindows/treasure.ts`). Look at the back of every frame: is there something to find?

| Line | Draft 1 (telling) | Draft 2 (showing) |
|---|---|---|
| "Lock up the butter!" | a cupboard with a padlock | the guard hurls block after block into the locker, slams it, the lock snaps |
| "Guard that window!" | one guard eating at the window | three guards with halberds march in and plant them in front of the windows |
| The guard loves butter. | the same picture | all three at attention, one crunch together, and she butters on between them |
| No chance. | his grin | two halberds cross in front of her |
| Go on, search my palace! | his grin | he throws his keys at the lens |

The shot plan in `SCRIPT.md` gets a column "What happens" with that verb. A line without one is not ready to be built.

## Travel or cut (owner, 2026-12-22)
- **Travel** (`join: { f, n, ease }`) when the move itself links two moments: a threat and the man it lands on, a question and its answer.
- **Cut** (`join: { cut: f }`) for a reveal, a punchline, a new place or time, or when a new angle says it better than a move.
  Zero cuts is not a goal. The gate stays at most 1 hard cut per 3 s.
- **Hold** by leaving `creep` out. A still lens is valid when the acting carries the moment.
- **A foreground pass** (`pass: "what"`) counts as a move, see the guideline below. It must serve the story and never hide a face that matters, a prop or the subtitle.
- No shot without a reason: if `why` is hard to write, drop the shot.

## Transition moves (approved 2026-12-23)
A hard cut or a still lens is still the normal choice. A transition move is for the moment where the link between two pictures *is* the story.
Examples, one of each: `video/src/videos/transbench/takes.ts`.

| Move | Use it when | How |
|---|---|---|
| **Through an object** | The same thing is in both places and we follow it | `join: { cut: f, via: { kind: "through", out: 11, in: 14, from, to } }`. `from` and `to` are the same prop, a bit smaller than the frame, seen from the same side: it must fill the picture at the join |
| **Whip pan** | Somebody points, looks or shouts at the next picture | `via: { kind: "whip", out: 7, in: 10, yaw, pitch }`, turning the way they point |
| **Foreground reveal** | Somebody passing uncovers what the others miss | No join: people walk between the lens and the hidden thing, and the next shot has `pass: "who"` |
| **Shape match** | Rare. Two round things make one idea the script planned | `via: { kind: "match", out: 13, in: 26, from, to }` with centre and radius of both: they are lined up for you |

- **Rhythm:** hold still at least 8 frames before a move and 12 after it. The lens speeds up into the join and settles after it; the layer does both.
  Put no caption that matters on the fast frames.
- **`soft: true` on the scene** for every new short: shorter whip blur, so faces and outlines don't split into copies. Scenes without it keep the old blur.
- **Reveal check:** `uncover(SCENE, ...)` must say 0.5-0.7 s and `top` under 1 (hat inside the frame). Keep the lens back (about 4.2 m of frame height), let it
  follow at their speed and never overtake them, stop it at the hiding place, and move in only after they have gone. The hidden person gets up only while fully covered.
- **Match check:** the surroundings should share colours on both sides (we put a cream cart in front of the same blue wall), and spokes or hands should line up
  at the join. The mix lasts two frames, no longer.

### More continuous shots (owner, 2026-12-24)
For the next shorts, plan more continuous shots where the storyline allows it: while the story stays in one place or follows one person, let the lens
carry on instead of cutting, and decide it in the shot plan, not afterwards. Cut when the story jumps, or when a cut lands harder (a scare, a punchline).
Good examples in `whisper`: frames 0-373 (hill, window, door, twenty years back) and 1886-1948 (mayor, parrot, back to the first frame).

### Transition guideline per short
Three moves is the guideline for the whole short, all scenes together. More are fine when the story needs them (owner, 2026-12-23), but **every one
needs a stated storytelling reason** (`why` on its shot). Not every shot needs a move: a plain cut stays the default. This block is the only place the numbers
are written: the check reads it.

```limits
most moves: 3
most reveals: 1
through: move
whip: move
reveal: move, reveal
match: move, review
slide: move
time: move
```

- So going through an object uses up a move but not the reveal. A fast turn inside one place (`ease: "whip"`) is a whip. Plain cuts, glides, pushes and holds are free.
- A glide that is there to join two subjects, or a change of light that carries us to another time, is a deliberate transition too: put `mark: "slide"` or
  `mark: "time"` on its shot, so that it is counted.
- **The check runs by itself before every render** (`video/remotion.config.ts`), and by hand with `node scripts/check_transitions.mjs <short>` from `video/`.
  It counts and lists every move with its reason; the count and reasons also go into the report handed over before a render. Over the guideline is a **warning**,
  and so is every shape match: the render goes on, and the owner is told. A move without a reason is an **error**: the render doesn't start.
- **Export every scene** (`export const SCENE: Scene`, or a record of them) from the short's folder. A shot list the check can't see is an error too.
- Benches have their own entry file, so they are only listed. Shorts that write `camAt` by hand can't be counted; the check says so.

## Rules learned on the bench
- **Close-ups:** end a push at about 1.3 m of frame height (head ~45 % of the frame). Tighter than that and the drawing looks blown up.
- **Bars, fences, posts:** keep the sight line to the face in the same gap at both ends of a move, or a bar sweeps across the face. A wider
  lens (69-74) closer to the gap opens it without enlarging the face.
- **After changing a size or lens, redraw the storyboard:** a wider frame moves the lens back, and it can end up inside a wall.
- **A prop that travels with the lens** (`inFrame`) stays below the chin and clear of the subtitle, and gets the focus while it matters (`pulls`).
- **Fast turns** (`ease: "whip"`): land on the word, then rest at least 8 frames. Don't turn twice within 0.8 s.
- **Characters** are placed with `shared/actor/rig/stand.ts`: say where they stand and whom they face (`facing(from, to)`), and the right
  drawing follows from the lens. Walks: `drawWalk`. Held props can't be seen from behind yet.

## Motion blur
New shorts return `shutter: (f) => shutter(SCENE, f)` from the world. (`moments` is the older, slower version; the bench and the pilot keep it.) It is selective (owner, 2026-12-22): only the fast middle of a `whip` is blurred, along
its direction. Pushes, follows, lunges, orbits and holds stay sharp; going through an object stays sharp too, and a shape match mixes two frames. `Stage` averages the pictures in any normal render, draft or final; worlds
without either are drawn exactly as before (checked frame by frame against the published soup short). For a quick draft: `--props '{"post":{"dpr":0.5},"stage":{"blur":false}}'`.

## Steps for the pilot
1. **Plan:** write the shots, then print `plan(SCENE)` and put the table in `SCRIPT.md`. Clear its notes or say why one stands, and run `check_transitions.mjs`.
2. **Storyboard:** copy `scripts/cinebench_check.ts` for the short. Its default run draws the storyboard; `faces` measures what covers a face or a subtitle.
3. **Staging:** check in the storyboard that nobody walks through the lens path, faces are toward the lens on their lines, and hands meet props.
4. **The owner approves the plan and storyboard before the draft render.**
5. **After the draft:** the usual QA, plus obstruction, awkward travel, size of close-ups, focus and subtitle collisions, watched at full speed.
   Note render minutes and work time next to the last short's, for the decision on making this the standard.
   `motion_check.py` can count a fast turn as a hard cut: compare its list with the plan.

## Jerk on a heave (2026-12-28, waiting for the owner's look)
`Scene.jolts: [[frame, degrees, side]]`: one sharp jump of the lens on the frame a heavy thing gives way, settled within about 0.4 s. 1.5-2.4 degrees, growing over a series,
tilting left and right in turn. One jerk for each action the viewer can count. `hits` stays the small rattle of an impact.
