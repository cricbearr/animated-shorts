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

## Travel or cut (owner, 2026-12-22)
- **Travel** (`join: { f, n, ease }`) when the move itself links two moments: a threat and the man it lands on, a question and its answer.
- **Cut** (`join: { cut: f }`) for a reveal, a punchline, a new place or time, or when a new angle says it better than a move.
  Zero cuts is not a goal. The gate stays at most 1 hard cut per 3 s.
- **Hold** by leaving `creep` out. A still lens is valid when the acting carries the moment.
- **One foreground pass per short at most** (`pass: "what"`). It must serve the story and never hide a face that matters, a prop or the subtitle.
- No shot without a reason: if `why` is hard to write, drop the shot.

## Transition moves (approved 2026-12-23)
A hard cut or a still lens is still the normal choice. A transition move is for the moment where the link between two pictures *is* the story.
Examples, one of each: `video/src/videos/transbench/takes.ts`.

| Move | Use it when | How | Counts as |
|---|---|---|---|
| **Through an object** | The same thing is in both places and we follow it | `join: { cut: f, via: { kind: "through", out: 11, in: 14, from, to } }`. `from` and `to` are the same prop, a bit smaller than the frame, seen from the same side: it must fill the picture at the join | 1 of 3 |
| **Whip pan** | Somebody points, looks or shouts at the next picture | `via: { kind: "whip", out: 7, in: 10, yaw, pitch }`, turning the way they point | 1 of 3 |
| **Foreground reveal** | Somebody passing uncovers what the others miss | No join: people walk between the lens and the hidden thing, and the next shot has `pass: "who"` | 1 of 3, and the only one in the short |
| **Shape match** | Rare. Two round things make one idea the script planned | `via: { kind: "match", out: 13, in: 26, from, to }` with centre and radius of both: they are lined up for you | 1 of 3 |

- **Limits per short:** three moves in total, one foreground reveal. Going through an object doesn't use up the reveal. Fast turns inside one place count
  as moves too. `plan(SCENE)` notes a break of either limit and lists every shape match, so it has to be defended. For a short with several scenes, add them up.
- **Rhythm:** hold still at least 8 frames before a move and 12 after it. The lens speeds up into the join and settles after it; the layer does both.
  Put no caption that matters on the fast frames.
- **`soft: true` on the scene** for every new short: shorter whip blur, so faces and outlines don't split into copies. Scenes without it keep the old blur.
- **Reveal check:** `uncover(SCENE, ...)` must say 0.5-0.7 s and `top` under 1 (hat inside the frame). Keep the lens back (about 4.2 m of frame height), let it
  follow at their speed and never overtake them, stop it at the hiding place, and move in only after they have gone. The hidden person gets up only while fully covered.
- **Match check:** the surroundings should share colours on both sides (we put a cream cart in front of the same blue wall), and spokes or hands should line up
  at the join. The mix lasts two frames, no longer.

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
Return `moments: (f) => moments(SCENE, f)` from the world. It is selective (owner, 2026-12-22): only the fast middle of a `whip` is blurred, along
its direction. Pushes, follows, lunges, orbits and holds stay sharp; going through an object stays sharp too, and a shape match mixes two frames. `Stage` averages the moments in any normal render, draft or final; worlds
without `moments` are drawn exactly as before (checked frame by frame against the published soup short). For a quick draft: `--props '{"post":{"dpr":0.5},"stage":{"blur":false}}'`.

## Steps for the pilot
1. **Plan:** write the shots, then print `plan(SCENE)` and put the table in `SCRIPT.md`. Clear its notes or say why one stands.
2. **Storyboard:** copy `scripts/cinebench_check.ts` for the short. Its default run draws the storyboard; `faces` measures what covers a face or a subtitle.
3. **Staging:** check in the storyboard that nobody walks through the lens path, faces are toward the lens on their lines, and hands meet props.
4. **The owner approves the plan and storyboard before the draft render.**
5. **After the draft:** the usual QA, plus obstruction, awkward travel, size of close-ups, focus and subtitle collisions, watched at full speed.
   Note render minutes and work time next to the last short's, for the decision on making this the standard.
   `motion_check.py` can count a fast turn as a hard cut: compare its list with the plan.
