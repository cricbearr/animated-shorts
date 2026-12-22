# "Why He Threw His Soup at the Prison Bars": final render checked (2026-12-22), ready to upload

- **Type (RETENTION.md §1c):** story lane, FICTION around a real mechanism: innocent baker vs jailer (stakes by ~8 s: half
  rations), the hero's act working over 3-4 beats, escape as the turn, salt + rust as the reveal, extra beat after the
  reveal (the new prisoner asks for salt), loops into frame 1.
- **Scorecard (§1d):** 4.5/5 (owner's score).
- **Title:** Why He Threw His Soup at the Prison Bars
- **Description:** Every night for six years, a jailed baker threw his soup at the window bars. #shorts #story #animation
- **Frame 1:** stone tower cell at night, the skinny baker mid-flick, soup arcing onto the iron bars, his face in frame.
- **KC cameo:** peeks over the outer window sill through the bars, in the snow, as the soup splats: f702-738 (23.4-24.6 s, 1.2 s).
- **Composition:** `SoupbarsShort` (`video/src/videos/soupbars/`, from `starter/`).

## Facts and sources
- FICTION: the baker, the jailer, the tower, the six years, the escape and the new prisoner.
- REAL: salt water speeds up rusting: rust is iron losing electrons to oxygen through water; dissolved salt makes the water
  a far better conductor and chloride breaks down the protective oxide film, so iron rusts much faster. (Wikipedia, Rust;
  Argonne "Ask a Scientist", Salt, Water, and Corrosion; Sciencing, How Does Salt Water Rust Metals?)
- REAL: steel loses about 1.3-25 µm a year in rural air vs over 200 µm a year in severe marine locations (galvanizeit.org,
  Corrosion rate; ISO 9223 categories): "many times faster" and "everything by the sea rusts first".
- SIMPLIFIED: six years of soup rotting a bar through. Shown where it's most plausible: the brine pools where the bars
  enter the stone sill, so the base rusts through.

## Safety (RETENTION.md §7)
- [x] Pure fiction with invented people; no real prison, place or person. The mechanism is real and sourced.
- [x] The hero is innocent; no violence (nobody is hurt, the escape is a climb). Family-safe; no copyable stunt.

## Lines (v1)
1. Every night for six years, he threw his soup at the bars.
2. You see, he's a baker, locked in a stone tower for a loaf of bread he never stole.
3. The jailer bangs his ladle on the bars.
4. [shouting] "Throw my soup one more time, and you eat half!"
5. But the baker only asks for one thing: "Could I get extra salt?"
6. [laughs] "Salt? Take the whole jar. It's cheaper than soup."
7. So every night, the soup gets saltier, and every night it splashes the bars.
8. Spring, summer, snow, the jailer keeps laughing.
9. [sarcastic] "Feeding the window again, baker?"
10. Drop by drop, the soup runs down to where the bars meet the stone, and the iron turns orange.
11. Then, on the stormiest night of the sixth year, thunder shakes the whole tower.
12. The baker grabs one bar, twists, and it snaps off in his hand like a breadstick.
13. He squeezes through and climbs down into the rain.
14. By morning, the jailer finds an empty cell and a full bowl of soup.
15. [excited] You see, salt water makes iron rust many times faster.
16. It's why everything by the sea rusts first.
17. Six years of salty soup, and those bars were nothing but flakes.
18. A month later, the cell gets new bars and a new prisoner.
19. He spots the orange stains, looks at his soup, and smiles.
20. "Excuse me, could I get some extra salt?"

~229 words, about 60-63 s at 3.6-3.8 words/s (story length, §0). Loop: line 20 cuts into the soup flick of line 1.

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75; one block)
```
Every night for six years, he threw his soup at the bars. You see, he's a baker, locked in a stone tower for a loaf of bread he never stole. The jailer bangs his ladle on the bars. [shouting] "Throw my soup one more time, and you eat half!" But the baker only asks for one thing: "Could I get extra salt?" [laughs] "Salt? Take the whole jar. It's cheaper than soup." So every night, the soup gets saltier, and every night it splashes the bars. Spring, summer, snow, the jailer keeps laughing. [sarcastic] "Feeding the window again, baker?" Drop by drop, the soup runs down to where the bars meet the stone, and the iron turns orange. Then, on the stormiest night of the sixth year, thunder shakes the whole tower. The baker grabs one bar, twists, and it snaps off in his hand like a breadstick. He squeezes through and climbs down into the rain. By morning, the jailer finds an empty cell and a full bowl of soup. [excited] You see, salt water makes iron rust many times faster. It's why everything by the sea rusts first. Six years of salty soup, and those bars were nothing but flakes. A month later, the cell gets new bars and a new prisoner. He spots the orange stains, looks at his soup, and smiles. "Excuse me, could I get some extra salt?"
```

## Voice (draft 1)
- The owner's take of v1 (Alex, sped to 1.2x by him), `voice/take.mp3`; speed untouched. 0.3 s lead, 1.7 s tail.
- The take ran 69.5 s of speech (3.3 words/s): over the 65 s story limit even after tightening. Two phrases were cut out
  of the audio (clean breaths, 12 ms crossfades): "It's cheaper than soup." and "Spring, summer, snow," (the seasons are
  shown through the window instead). The originals are kept as `voice_full.wav` / `words_full.json`.
- Whisper fixes: "saltwater" -> "salt water", "can I" -> "could I"; the laugh before "Salt?" belongs to the jailer's quote.
  Word ends extended to where the sound stops, then `tighten_gaps.py` (17 gaps -> 0.28 s).
- `pace_check.py soupbars --story`: all PASS (64.6 s speech, 3.44 words/s, 0 gaps over 0.4 s). Length 1957 frames = 65.23 s.

## Build (composition `SoupbarsShort`, shared stylized renderer, from `starter/`)
`video/src/videos/soupbars/`: `story.ts` (shots, layout, cameras, subjects, rust/stain timelines), `scene.ts` (the cell,
the corridor, the keep from outside 14 m up with the town below, the pier), `mats.ts` (painted sets, the rusting-iron
shader, stain decals, sign faces), `world.ts` (lights, cast, per-frame props: soup drops, rust, flakes, rope, rain,
lightning, light shaft and dust motes), `props2d.ts` (arms, bowl, ladle, SALT jar, effect cards, signs), `Soupbars.tsx`.
Headless check: `video/scripts/soupbars_check.ts`.

| Shot | Frames | Place / light | What happens |
|---|---|---|---|
| 1 | 0-108 | cell, golden | frame 1: the baker mid-fling, soup flying into the glowing barred window; the lens rides in to the splats |
| 2 | 108-176 | cell, golden | arc round him: hand on chest ("he's a baker"), shrug ("locked in") |
| 3 | 176-206 | keep, golden | the stone keep against the sunset (environment-led, 1 s) |
| 4 | 206-262 | cell, golden | the notice CRIME: ONE LOAF, across to his face, finger wag on "never" |
| 5 | 262-400 | cell, golden | the ladle clangs the grille (4 hits), pull back to the two-shot: "you eat half!" |
| 6 | 400-524 | corridor, golden | the baker through the grille, backlit: one finger, "Could I get extra salt?" |
| 7 | 524-606 | cell, golden | the jailer laughs and holds up the SALT jar |
| 8 | 606-740 | cell, golden | salt pours into the soup, the fling, the lens follows the soup to the bars (snow outside, KC peeks) |
| 9 | 740-842 | cell, golden | the jailer laughing and pointing, "Feeding the window again, baker?" |
| 10 | 842-916 | macro | one drop runs down the bar |
| 11 | 916-995 | macro to medium | soup pools at the bar feet, the iron goes orange (time-lapse), pull back to the bars |
| 12 | 995-1125 | keep, night storm | the keep in rain and lightning, the lens flies in to the window (thunder shake) |
| 13 | 1125-1252 | window, night | his hands on the bar, the twist, the SNAP (lightning, flakes), the bar held up |
| 14 | 1252-1331 | keep, night | he squeezes out through the gap (squash), pull back: down the knotted blanket rope |
| 15 | 1331-1440 | cell, day | morning: the grille open, the jailer walks in, shock; the full bowl in front |
| 16 | 1440-1535 | pier, day | two jars, WATER and SALT WATER: the nail in salt water goes orange |
| 17 | 1535-1596 | pier, day | crane to the rusted bike, railing, anchor and lamp post by the sea |
| 18 | 1596-1705 | cell, day | the jailer pokes the bars with his ladle: they crumble to flakes |
| 19 | 1705-1760 | cell, golden | a month later: shiny new bars, the orange stains still on the stone |
| 20 | 1760-1797 | cell, golden | the new prisoner walks in, the grille swings shut |
| 21 | 1797-1895 | cell, golden | his eyes on the stains, the stains, his soup, the sly grin (sparkle) |
| 22 | 1895-1957 | cell, golden | "could I get some extra salt?": the jailer's shock, the ladle falls (loop into frame 1) |

- **Signs:** CRIME: ONE LOAF, SALT (jar, in hand and on the floor), WATER / SALT WATER; tally marks grow on the wall.
- **FX:** shock lines (the jailer finds the empty cell; the last line), sparkle (the grin). Caption accent: "flakes".
- **Cuts:** 21 hard cuts (one per shot change); every shot keeps the camera moving.
- **Lighting:** golden (supper at sunset) in the cell, night only for the storm exteriors (17 % of the runtime),
  day for the morning and the pier. Golden interiors run at expo 1.12 to keep the brightness gate.

## Sound
`audio/make_audio.py` (shots from `node audio/cuts.mjs`) -> mix.wav (65.23 s, -14.2 LUFS, -1.2 dBTP), stems, cues.md. The
coin-edge style score (sneaky caper for the baker, march for the jailer, a timpani pulse for the storm, the music-box idea
for the reveal). SFX: splats, the fling, ladle clangs, salt pouring, drips, rust crackle, rain, wind, thunder, the twist
and snap, flakes, the squeeze squeak, the rope, boots, the grille, waves and gulls, the ladle clatter. No synthesized
voices, laughs or crowd chatter.

## QA (RETENTION.md §8) for draft 1
- [x] pace_check PASS. Frame 1: the baker's face mid-fling and the soup flying at the bars, already moving; line 1 is the
  strange act with no reason and no outcome; the jailer (stakes: half rations) by ~10 s; the ending loops.
- [x] framing_check: 0 FAIL, 12 WARN. tsc clean. `soupbars_check.ts`: every frame runs, 0 errors, 104 meshes.
- [x] KC once, 1.2 s, at 23.4 s. ≤ 2 people in every shot. 3 FX moments, no word burst. 21 cuts (≤ 1 per 3 s).
- [x] Explainer 3.2 s (the jars) + analogy 2 s. -14 LUFS. Safety ticked above.
- [ ] motion_check.py, look_check.py and the RENDERING.md §5 visual review on the owner's draft render. Nothing was rendered here.

## Draft 1 review -> draft 2
Owner: camera moves felt like 0.5x; the night a little bright. Gates on his draft render: motion FAIL (30 "cuts": 21 real +
8 lightning flashes + 3 whip pans in shot 21; frozen runs at 28.8, 37.5, 56.8 and 63.3 s), look PASS (dark 15 %).
Frame review: the storm read as daytime (night expo x 1.15, open blue sky); stains and the red blanket rope read as
blood under the blue light; the walls read as speckled terrazzo; soup drops were big orange balls; the soup pool glowed
white; rust looked like clean gold; KC filled the window; the morning bowl had a lid; the jar was hidden behind the
grille's yellow lock; the camera passed through the baker's head (shot 5), the jailer's (shot 18) and the new prisoner's
(shot 21); trees crossed the storm and sunset wides.
Fixes: faster moves (`amp()` spreads the slow paths 1.5-3x, the macro orbits the bar), a STORM preset (night under heavy
cloud, no moon disc, expo 1.22 instead of 1.55), softer lightning, ashlar block walls, amber stains, an off-white sheet
rope, smaller stretched drops, a matte soup pool, browner pitted rust, KC at half size, a hollow bowl, a small iron lock,
the jar held higher, rerouted cameras (shot 21 now opens on the stains), trees moved, the pier crane made one move
(20 cuts). framing_check 0 FAIL, tsc clean, soupbars_check 0 errors, sound re-made (-14.2 LUFS).

## Draft 2 review -> draft 3
Owner: the soup-throwing scenes should be at night (the narration says "every night"); the soup looked like grains of
rice; the escape looked like flying (climb with hands and legs); walks looked like skipping. Gates on his render:
motion 23 "cuts" (20 real + the shot-5 swing + thunder and snap flashes), no frozen runs, near-static 8 %; look PASS
(brightness 137, dark 18 %). Frame review: the baker's head filled the frame as the lens followed the soup (shot 8), the
sill puddle still showed as a flat patch, the last two-shot was too wide for the punchline.
Fixes: shots 1, 2 and 8 are the cell at night (`nightIn`: the moon through the bars, a lantern on the back wall and a
candle on the stool as lit practicals, warm card light, interior expo 1.7 so it stays a lamplit room, not a dark one);
the soup is a tapered liquid stream along the arc whose head breaks into a few drops, with flattened splats that run
down the bars; the escape is climbed (grab the sill, pull up with a knee lifted, crawl out through the gap, down the
rope hand over hand with the feet stepping); walks use `stroll` (rule added to RETENTION.md §4d with the climb rule);
storm sky without the white clouds; softer, slower lightning; a slower swing into the shot-5 two-shot; shot 8 rerouted;
a smaller puddle; a closer final two-shot. framing_check 0 FAIL, tsc clean, soupbars_check 0 errors.
Night now covers shots 1-2, 8 and the storm (about 33 % of the runtime): look_check on the draft 3 render decides.

## Draft 3 review -> draft 4
Gates on the owner's render: motion all PASS (20 cuts, 0 frozen runs, near-static 8 %), look PASS (brightness 133,
dark 20 %). The climb, the soup stream and the storm read right. Frame review: the night cell still read as day (the
window showed a bright blue sky with clouds at interior exposure 1.7, the room evenly bright); the morning bowl still
looked empty (the soup disc faced down); the new prisoner covered the jailer in the last shot; the outer stains glowed
like flames under the storm light.
Fixes: nightIn sky deep navy with the moon and no clouds, interior expo 1.42, a stronger lantern and candle (the room's
light comes from them), warmer room colours; golden interiors at expo 1.17 and the morning cell at 1.06 for brightness
headroom; the soup in the bowl as a thin disc facing up; the jailer stands to the prisoner's right in the last shot
(JL22); the outer stains at 45 % under the storm. framing_check 0 FAIL, soupbars_check 0 errors.

## Draft 4 review -> draft 5
Gates on the owner's render: motion all PASS (20 cuts, 0 frozen), look PASS (brightness 131, dark 21 %). The night cell
now reads as night through the window. Left over: the morning bowl's soup washed out to a plain peach disc in the sun
patch; in the last shot the jailer was still half hidden behind the new prisoner and the door jamb.
Fixes: the bowl holds a darker broth with carrot and herb bits; the last two-shot re-laid out (searched with
framing_check): the new prisoner left of frame, the jailer centred in the grille on the right, a wide lens.

## Draft 5 review -> draft 6
The broth reads as soup; the last two-shot shows both faces and the jailer's shock. Gates: cuts PASS (20), near-static
10 %, but a frozen run 63.25-65.0 s (the last shot's 0.25 m move) and brightness exactly 130 (reported FAIL).
Fixes: the last shot is a real push-in (0.75 m, toward the pair); golden interiors at expo 1.21 (was 1.17).

## Draft 6 visual review -> draft 7 (owner's brief: environment, cinematography, lighting, character integration)
Narration, timing, cuts, acting and story unchanged (audio not re-rendered: SHOTS are the same).
- Environment: mixed-size flagstone courses; desaturated ashlar walls and tower; a shelf where the emptied SALT jars
  pile up over the six years; soot over the lantern; a worn floor path. Outside: rolling patchwork fields and a Kenney
  CC0 town (market square, houses, trees; `town.ts`, `public/soupbars/kenney/`) instead of dotted mud and box houses;
  the keep got arrow slits, a gate, moss and a rock mound. The pier is a set: a workbench with large jars, spilt salt,
  the sea, a moored boat, bollards, a rope coil, a buoy and a lighthouse; each iron thing rusts from its own paint;
  the salt-water jar clouds orange as its nail rusts.
- Cameras: 2 low three-quarter with the window behind; 3 from among the rooftops, looking up; 4 rack focus notice ->
  face; 6 three-quarter from inside the cell (baker in profile, jailer soft behind the grille); 7 from the corridor at
  the jailer's shoulder (profile, jar raised, baker soft); 8 slightly high on the bowl; 9 low down the corridor
  (jailer's profile against the grille); 19 a lateral slide along the wall; 20 three-quarter from the cell's corner.
- Lighting: the sky dome gets its own exposure (shared `StageLight.apply` option `sky`, RENDERING.md §3.5): 0.78 for
  window views, 0.82 on the pier, so the sky keeps its colour. The night cell is cooler, its warmth in the lamp pools.
- Characters: profiles in 6, 7, 9; darker contact shadows indoors.
- Gates here: tsc clean, framing_check 0 FAIL (19 WARN), soupbars_check every frame runs, 0 errors, 136 meshes,
  town kit 20 pieces. Brightness to be checked on the owner's draft (the night change and the darker sky can lower it).

## Draft 7 -> draft 8: the approved character acting (`skill/CHARACTER_ACTING.md`)
Narration, timing, cuts, sound and story unchanged. The cast moved to `soupbars/cast.ts` and draws with the bench rig
(`actingbench/rig`, walks through `rig/orient.ts`) until Phase 3 moves it into `shared/actor`.
- Throw (1, 8): wind-up, drive through the release, follow-through, recovery; head and shoulders turned to the bars.
- Dialogue (5, 6, 7, 9, 22): 3/4 and side poses towards the other person, leans and head accents on the stressed words, the
  listener reacts. Shot 7: the jar's label reads the right way round and the baker is visible past the door jamb.
- The bar (13): two fists on the bar at reachable heights (1.2 and 1.4 m), three pulls that bend it under the hands, the
  snap throws him back, he comes up holding the piece and bites it on "breadstick".
- The escape (14): hauls up on the bars, folds through the gap over the sill, hangs side-on, goes down hand under hand with
  the feet on the rope. Arms at most 1.23x (limit 1.25), no grip missed.
- Walks (15, 20): planted, oriented feet. 15: the take is eyes, head, held beat, recoil, then he points at the bowl. 20: the
  jailer walks the new prisoner in and pushes him through.
- Ladle (18, 22): side-on, the tip meets the bar twice; in 22 he holds it from the start and drops it on "salt".
- Storm shots: puddle and wall streaks faded (they read as blood in blue light). Fists have no knuckle lines.
- Cameras eased in 5, 13, 14 and 18 so faces stay in frame.
- Checks: tsc, framing 0 FAIL, `soupbars_check` 0 errors in 1957 frames (it now also draws a layout sheet for given frames).
  Motion and look checks wait for the render.

## Draft 8 -> draft 9: the asset audit's packages 1 and 2 (package 3 came in draft 11)
Story, timing, cuts, cameras, sound, acting and lighting presets unchanged.
- B1 walls: masonry no longer mixes in a rotated second sample; block tones a little closer.
- B2: one texture origin for all walls (`roomShell` option `continuous`), window head 1 cm below the wall over it.
- B3: the gate has jambs, arch stones and a visible boarded door; six arrow slits open (two lit); corner stones on the keep.
- B4: `calmStone` (new opt-in painter) on sills, lintels, flagstones and the keep's base; the base is at real scale.
- B5: rust keeps patches of bare iron, deeper browns, flaky relief near the lens; pier paint shows (white railing, green
  bike, black lamp post): the pieces had a -100..100 height range, which rusted them evenly.
- B6: clear jar glass with a dark edge, lip and water line; thicker nails above lower labels; the salt nail brighter orange.
- B7: irregular flush puddle; stains redrawn as soft orange runs (thin dark drips read as blood).
- B8: storm ground and hills darkened in shots 12-14; packed-earth surface near the keep, faded out by 34 m.
- B9: oak bench edging, smaller dust, shoreline under the pier's headlands, uneven salt heap with grains.
- Checks: tsc, framing 0 FAIL, 1957 frames 0 errors, all shaders compile. Shared defaults byte-identical (room shell, `stone`,
  `mud`, `plaster`). Rendered comparison: `node scripts/soupbars9_mac.mjs` (now `soupbars11_mac.mjs`) on the owner's Mac.
- Known and not touched (outside the approved scope): draft 8 failed `look_check` (128, needs 130) and `motion_check` (3 near-still
  runs: 13.25-15, 17.5-18.5, 19-20 s).

## Draft 9 render review -> 9b (15 matched frames, full draft, Mac timings)
- Worked: straight masonry, window head, gate, slits, corner stones, calm stone, storm ground, jars, pier paint, wall stains, bench
  edge, salt.
- Bugs of draft 9, fixed: a comment swallowed the dust placement (90 specks as a 2 m white ball in the cell, 12-17, 24-28, 44-48,
  58-65 s; `soupbars_check` now fails on unplaced instances); the field surface tiled as a dotted grid (fade 34 m -> 15 m).
- Fell short, reworked: hard black patches on the bars (tiger stripes -> soft brown mottling), white glare and spiked ends on the
  puddle, the dark shore made the headlands float more (-> their foot fades into the haze), salt nail lost against the rusty
  railing (brighter, its water clouds orange), seam lines beside openings (no bevel between wall pieces), lit slits pale (-> warm),
  flat orange ovals on the ledge, WATER label over its border.
- Mac (M2), draft 8 -> 9: cell 0.099 -> 0.103 s/frame, storm 0.110 -> 0.120, pier 0.102 -> 0.105; peak memory 1240 -> 1065, 1250 ->
  1102, 1186 -> 1046 MB; material textures 246 -> 264 MB; draw calls 110 -> 110, 174 -> 174, 82 -> 86. Draft 2.1 min.
- Gates on draft 9: brightness just under 130 (FAIL, and the white ball lifted it), dark 24 % PASS, 3 near-still runs FAIL (as draft 8).

## 9b render review -> 9c
- Confirmed on the render: dust, bars, puddle, ledge, seams, lit slits, headlands, jar labels.
- Still there: the dotted grid on the fields. Real cause: the mud set's damp patches are shinier (roughness map), and the low sun
  glinted off every repeat; 9b had faded only colour and relief. The valley is now fully matt.
- The salt jar's water read mauve (orange over blue sea): deeper orange, more opaque.
- Mac: cell 0.101 s/frame, storm 0.122, pier 0.148 (one run; 0.105 in draft 9 with more triangles, so probably the machine);
  peak 1039 / 1120 / 871 MB, textures 264 MB, draw calls 111 / 177 / 83. Brightness 128 (FAIL), dark 24 %, 3 near-still runs (FAIL).
- 9c check (6 frames): the grid is gone, fields clean; nail orange. The salt water was still lilac -> it now multiplies what is behind
  it (amber filter) instead of laying half-clear orange over blue (9d).
- **Draft 10 (2026-12-22):** the two failed gates of the 9b render. Story, sound and acting unchanged.
  - Still moments (13.25-15.0, 17.5-18.5, 19.0-20.0 s): shot 6 now swings across the baker and the jailer, shot 7 pushes in
    on the jar. Set movement about 6x more; both faces stay clear on the line sheets.
  - Brightness 128 (gate 130): `expo` up in shots 5, 6, 7, 9, 21, 22 (most in the corridor shots 7 and 9), with `sky` down by
    the same ratio so the window view does not change. Estimated 130.4-131.7 from the 9b pixels; the render decides.
    The night cell and the storm are untouched.
- **Draft 10 render review:** all gates pass: near-static 7 %, median change 18, 19 cuts, 0 still runs, brightness 131, dark 18 %.
  Salt water is amber. Left as is: a warm patch on the wall at the right edge of shot 6 for its first second.
  Mac: cell 0.102 s/frame, storm 0.140, pier 0.119; peak 1080 / 883 / 887 MB; textures and draw calls unchanged.

## Draft 10 (approved) -> draft 11: the asset audit's package 3
Story, timing, cameras, sound, acting, lighting presets and renderer unchanged.
- C1 houses: `shared/build/village.ts` (new, opt-in): a cottage and a two-storey house from Kenney pieces with ridge roofs, 2-3
  cells long, optional side wing, half-timber or boarded upper floor, own wall / roof / timber colours, pitch and scale. The kit's
  palette is repainted into vertex colours (cream, brown timber, terracotta, slate), so its texture is no longer used. 19 houses:
  7 round the square, 9 in a loose second row, 3 round the keep. Stalls, fountain, cart and fence got the same colours.
- C2 plants: `shared/build/plants.ts` (new, opt-in): broadleaf, poplar, conifer, bush on the leaf set already loaded; every plant
  grown from its own seed; a light version for distance. The far tree lines use the same four (`farLayer` option `plants`, off by
  default) and now stand on the rolling ground instead of sinking into it.
- Plants and houses darken with the ground in the storm; a light frost tint on the houses in winter.
- Count from the code (per colour pass): valley assets 50,300 -> 81,100 triangles, 4 -> 3 meshes; in the shadow pass 50,300 ->
  54,000 and 4 -> 2; no new texture, the kit colormap gone. The Mac run measures the totals.
- Checks: tsc, framing 0 FAIL, 1957 frames 0 errors, shaders compile, `farLayer` / `tree` / `barrel` defaults and the starter scene
  byte-identical to 783edd4. Placement checked on flat colour sketches through the real cameras, not on a render.

## Draft 11 approved: environment asset overhaul complete (2026-12-22)
All three packages of the audit are approved and in. How to reuse the houses and plants: RENDERING.md §3.8.

Final measurements (owner's M2, 8 GB, 1080 x 1920, same run, draft 10 -> draft 11, all passes counted):

| Place | s per frame | Draw calls | Triangles | Peak memory (MB) |
|---|---|---|---|---|
| Cell (400-419) | 0.101 -> 0.101 | 111 -> 107 | 473,153 -> 538,346 | 1,190 -> 1,346 |
| Sunset wide (180-199) | 0.103 -> 0.101 | 139 -> 135 | 480,463 -> 545,656 | 1,301 -> 1,332 |
| Valley macro (850-869) | 0.093 -> 0.092 | 95 -> 91 | 468,019 -> 533,212 | 1,379 -> 1,259 |
| Storm (1040-1059) | 0.109 -> 0.109 | 177 -> 173 | 493,591 -> 558,784 | 1,269 -> 1,215 |

Texture memory 263.7 -> 262.4 MB, shadow map 256 MB, half-res draft 2.1 min, 0 errors. Budget: 180 draw calls, 1.5 M triangles, 400 MB.
Triangles rose by 65,193 in every place: twice the 30,800 counted per colour pass, because the count is over all passes.
Peak memory moves by +156 to -120 MB between places, so it is run-to-run noise rather than a trend.
Gates: near-static 7 %, median change 19, 19 cuts, 0 still runs, brightness 130.2 (needs 130), dark 18 %: all PASS.

Regression against 5cbc4bc (before the overhaul), by comparing code and data, not pixels:
- All 20 published shorts compile to byte-identical code, with identical own assets.
- Starter: geometry, textures, material settings, patched shader source, cameras and character path identical; its own files
  unchanged. The new-renderer bench and the acting bench are identical too.
- After approval the kit loader moved from `town.ts` to `village.ts`: 12 sampled frames of this short have an identical scene.

Known limits: brightness passes by 0.2 only, so any darker change to this short fails the gate; the storm is 7 draw calls under the
limit; the warm patch at the right edge of shot 6; the asset limits in RENDERING.md §6.

## Final render QA (2026-12-22): PASS
1080 x 1920, 30 fps, 1957 frames, 65.2 s, 17 Mbit/s, AAC 48 kHz stereo. Sound identical to the approved draft; every frame matches it
(lowest PSNR 32.6 dB against the half-res draft). No black, white or frozen frames, no silences. -14.2 LUFS, true peak -0.9 dBTP (target
-1). Near-static 6 %, median change 19, 19 cuts, 0 still runs, brightness 130, dark 18 %. The flagged in-shot jumps (649-676, 1671) are
blinks, the salt jar leaving the hand and the jailer's dizzy turn.
