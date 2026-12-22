# Directing a short (trial, 2026-12-22)

**Status: a trial for one pilot short, not the standard.** Other shorts keep writing `camAt` by hand or with `render/camera.ts`.
The starter template doesn't use this until the owner approves the pilot. Worked example: `video/src/videos/cinebench/takes.ts`.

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
its direction. Pushes, follows, lunges, orbits and holds stay sharp. `Stage` averages the moments in any normal render, draft or final; worlds
without `moments` are drawn exactly as before (checked frame by frame against the published soup short). For a quick draft: `--props '{"post":{"dpr":0.5},"stage":{"blur":false}}'`.

## Steps for the pilot
1. **Plan:** write the shots, then print `plan(SCENE)` and put the table in `SCRIPT.md`. Clear its notes or say why one stands.
2. **Storyboard:** copy `scripts/cinebench_check.ts` for the short. Its default run draws the storyboard; `faces` measures what covers a face or a subtitle.
3. **Staging:** check in the storyboard that nobody walks through the lens path, faces are toward the lens on their lines, and hands meet props.
4. **The owner approves the plan and storyboard before the draft render.**
5. **After the draft:** the usual QA, plus obstruction, awkward travel, size of close-ups, focus and subtitle collisions, watched at full speed.
   Note render minutes and work time next to the last short's, for the decision on making this the standard.
   `motion_check.py` can count a fast turn as a hard cut: compare its list with the plan.
