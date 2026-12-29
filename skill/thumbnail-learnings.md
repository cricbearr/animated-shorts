# Thumbnail learnings (Krrish Clips), read before every cover. Real CTR beats everything here.

## Composition
- 2026-12-11 (claps): frame tight; faces away from the right-side Shorts buttons; FX between the characters, not at the edges.
- 2026-12-12 (sticks): a 3D-world plate needs the subject at ~40 %+ of the frame width; at full-body size the rig's held
  props (the knife) are ~3 px at 180 x 320. Frame props close, and back them with FX (chips, a glint) so the action reads.

- 2026-12-15 (alienzoo): the seated pose lets the head fill ~42 % of the width with the ground still in frame; a standing
  figure at that size loses the ground.

- 2026-12-16 (coinedge): giving the hero prop a face (a scared coin) makes object + villain read as a story without text. A smooth
  white heap reads as powder at phone size: draw shavings.
- 2026-12-16 (coinedge): the cover can be drawn flat in Canvas2D from the short's own rig and props (shorts/coinedge/thumbnail/
  make_cover.ts), so it doesn't wait for a plate from the owner's Mac.

- 2026-12-19 (eyecows): the rig's reach arm is a thin hose at cover scale; draw the held prop and a whole forearm by hand.
  A cow's tail across a painted eye kills the read: keep it in the cleft.

## Light
- 2026-12-13 (bread): wavy vapour lines read as steam (hot) whatever colour they are; for cold, use frost glints,
  icicles and rime, never squiggles.
- 2026-12-12 (sticks): a light source drawn with a lit material (candle wax) turns the colour of the scene light (blue at
  night). Make light sources self-lit (MeshBasic) with a hot core glow + a wide warm glow.

## Type
- 2026-12-13 (bread): a label on the hero prop ("SOFTY" on the bag) fights the cover text and reads as a product ad;
  cover props carry no lettering. A frosted bag reads as a white box: show the object's own silhouette (bread end-on).
- 2026-12-12 (sticks): two stacked words at 176-190 px in the upper band (y 236-600 of 1920) leave a clear gap above a
  face at ~45 % height; check the gap on the plate, not the plan.

- 2026-12-15 (alienzoo): the owner chose the plain premise (HUMANS AS PETS?) over a joke line (DID I BREAK IT?).

## Eval
- 2026-12-12 (sticks): the rig's `look` moves pupils only 3 u per unit, so a side-glance doesn't read on a cover even at
  look 2.8. A cover that depends on where the eyes point needs a dedicated glance pose in the rig.
- 2026-12-12 (sticks): the cover workflow needs Pillow on the owner's Mac (Homebrew Python: `brew install pillow`), or
  Claude composites the text on the plate the owner sends.
- 2026-12-14 (acwinter): clear-patch cover (hero smug in a wiped peephole, friend fogged) chosen over a button close-up; the first plate failed because the A-pillar crossed his face and a clear band showed both faces: check pillars and fog coverage before handing over a car-interior cover.
- 2026-12-20 (wetphone): a held phone in front of a waist-up face hides the face; put the face on one side and the hero prop on the other, and bury the prop's lower half in the heap so it reads as "going in".
- 2026-12-20 (wetphone): a plain sack with grains didn't say "rice bag" and a half-buried phone didn't say "wet": the owner needed the label (RICE) and the action caught just before it (the phone held over the open sack, a blue water stream running off it). When the object's identity is the story, label it.
- 2026-12-28 (penguins): owner used the shadow-metaphor cover as drawn (a man waddling, his shadow a penguin, ACT NATURAL). One figure and one flat dark shape on a pale sunny wall stays clear at 94x168.

# Roshan Tales

## Composition
- 2026-12-27 (toast): owner approved "seen from just above him, the table's posts running down to a small empty table", no text. A real projection
  (`shorts/toast/thumbnail/make_cover.ts`) gives the height; a lens too close makes a tall table read as a high chair, so pull it back until the posts are longer
  than the table is wide, keep his head at about 40 % of the width, and draw the ordinary table smaller than true.
