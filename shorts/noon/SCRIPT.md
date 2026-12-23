# "Why He Only Stole at Noon": script and shot plan, ON HOLD (owner, 2026-12-23), complete at plan stage, no voice yet

- **Type:** story lane, FICTION around a real mechanism. **Pure story:** nobody explains to the viewer. First short that uses all the improved systems together.
- **Scorecard (§1d):** 4.5/5 (Claude's score; the shadow is a familiar thing rather than a familiar object).
- **Title:** Why He Only Stole at Noon
- **Plan document for the owner** (storyboard, depth, props): https://claude.ai/artifact/ESy9Qt3KfoG6sLNUNmrpWs
- **Frame 1:** the thief on tiptoe with an armful of silver spoons, one step behind a guard who stares at the ground, in blazing sun.
- **KC cameo:** sips chai on the clock ledge while the girl pushes the hand, shot 18, 1.4 s.
- **Loop:** the last shot has the frame of the first one, with the girl and the guard's sandwich in it.
- **Transition moves:** 3 of 3 (through the sandwich, the thief uncovers the girl, whip to the thief), 1 reveal of 1. `node scripts/check_transitions.mjs noon` passes.

## Facts and sources
- REAL: shadows are shortest at solar noon; in the tropics the sun can stand straight overhead and an upright person has almost no shadow. (NASA Night Sky Network,
  "Tropical Solstice Shadows"; Smithsonian, "On the Solstice, People in the Tropics Cast No Shadow"; EarthSky, "Sun crosses meridian at noon")
- REAL: near the equator the sun is about 15 degrees up one hour after sunrise: a shadow is 3.7 times as long as the person. The plan uses that angle.
- FICTION: the town, the guard, the thief, the girl, the goose.
- SIMPLIFIED: a true no-shadow noon happens on a few days a year; here every noon is one.
- TO DO before the build: a freshness search on YouTube itself (one web search found nothing alike).

## Safety (RETENTION.md §7)
- [x] Invented people and town; the thief is comic and loses; nobody is hurt. Family-safe.
- [x] The girl on the clock ledge is an obvious cartoon place; no trick that a child could copy at home. The sandwich at the end is a joke on the guard.

## Lines (v2, 2026-12-23: the owner asked for tension and a backstory up front)
The anonymous night burglar of v1 is gone: the thief himself has been caught six times, and one more means the key is thrown away.

1. He only steals at noon, right behind the guard's back.
2. Because at night, this guard has caught him six times.
3. Same lamp, same long shadow, same two words.
4. [shouting] "Got you!"
5. "One more," says the guard, "and I throw away the key."
6. So he sits in his cell all day, staring at the floor. Then he smiles.
7. Next noon, he tiptoes right behind the guard, who doesn't even blink.
8. Monday, the silver spoons. Tuesday, the guard's own sandwich.
9. By one past twelve, he's eating it in his cellar, dreaming of the golden goose.
10. Wednesday, the statue's hat. And nobody notices, except the clockmaker's daughter.
11. "He comes at noon!" she tells the guard.
12. [laughs] "Nobody robs a town at lunchtime, kid. I'd see his shadow!"
13. She looks at her feet. Then up at the clock.
14. That night, she climbs the tower and pushes the big hand round, and round.
15. The thief never checks the sun. He just waits for twelve bells.
16. So at twelve, he tiptoes out and lifts the golden goose.
17. The guard is watching the ground.
18. And then his own shadow grows a top hat. And a goose.
19. Because it's not noon. It's seven in the morning.
20. [shouting] "Got you!"
21. The guard pins his own medal on the girl.
22. And the next day, at real noon, somebody takes his sandwich.

218 words, about 62 s of speech.

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.15; one block)
```
He only steals at noon, right behind the guard's back. Because at night, this guard has caught him six times. Same lamp, same long shadow, same two words. [shouting] "Got you!" "One more," says the guard, "and I throw away the key." So he sits in his cell all day, staring at the floor. Then he smiles. Next noon, he tiptoes right behind the guard, who doesn't even blink. Monday, the silver spoons. Tuesday, the guard's own sandwich. By one past twelve, he's eating it in his cellar, dreaming of the golden goose. Wednesday, the statue's hat. And nobody notices, except the clockmaker's daughter. "He comes at noon!" she tells the guard. [laughs] "Nobody robs a town at lunchtime, kid. I'd see his shadow!" She looks at her feet. Then up at the clock. That night, she climbs the tower and pushes the big hand round, and round. The thief never checks the sun. He just waits for twelve bells. So at twelve, he tiptoes out and lifts the golden goose. The guard is watching the ground. And then his own shadow grows a top hat. And a goose. Because it's not noon. It's seven in the morning. [shouting] "Got you!" The guard pins his own medal on the girl. And the next day, at real noon, somebody takes his sandwich.
```

## Shot plan
28 shots with their reasons in `video/src/videos/noon/story.ts` (estimated line times until the voice take). `block.ts` is the box set for the storyboard.
Print the plan with `scripts/noon_plan.ts`, draw the storyboard with `scripts/noon_board.ts` (built like the other checks).

## Staging rule
The top hat shows in his night shadow in shot 3, so the viewer knows it when it comes back in shot 23.
Everything the guard protects, the night lamp and the morning sun are behind his back, so every shadow falls in front of him. At 7 a.m. the thief stands in line with
him: his shadow falls inside the guard's and sticks out at the end. That is line 18, and it is true to the sun's angle.
