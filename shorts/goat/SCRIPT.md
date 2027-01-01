# "How to Win an Argument You Already Lost" (Roshan Tales): draft 1 built, 2027-01-01

- **Channel:** Roshan Tales. Its Project instructions win over the story channel's rules (no KC, no target length).
- **Idea:** the owner's: why the good comeback only comes hours later. He saw a story version (the insulting man turns into a tiger) and an explainer, and picked this one.
- **Form:** the narrator speaks everything and talks to "you"; the characters only act and never speak. No speech tags.
- **Scorecard (RETENTION.md §1d):** not scored in this version. The first version got about 3.5/5: it is a psychology topic and a well-known joke. The owner knows.
- **Like the dolphins short:** "But don't worry. Here are three ... steps" is in both. He was told they may feel alike back to back.
- **Lead:** Roshan, current look (`ROSHAN_3D`, `skill/ROSHAN.md`), never named. Nobody else is named either.

## Facts
- FICTION: everything that happens.
- The only true-to-life claim is line 13, told as a joke: good answers come once you are calm. Acute stress impairs working memory and flexible thinking
  (meta-analysis, Shields et al. 2016, https://pmc.ncbi.nlm.nih.gov/articles/PMC5003767). No study found that tested comebacks, so claim nothing more.

## Lines and pictures
| # | Line | Picture |
|---|---|---|
| 1 | You've just been insulted at dinner, in front of everyone. | The man holds his thumb up next to the lead's head to compare; the table is howling |
| 2 | A man with gravy on his tie said you look like a thumb in a hoodie. | Close on the gravy, then the thumb |
| 3 | And the worst part is, he's right. | The round white head and the thumb, side by side |
| 4 | The whole table is laughing, so you do what anyone would do. You laugh too, slightly too loud, and take a long sip from an empty glass. | Fake laugh, then sipping nothing |
| 5 | But don't worry. Here are three steps to the perfect comeback. | His eyes slide to us over the glass |
| 6 | Step one: leave without anyone noticing. Keep eye contact, and slowly slide under the table. | He sinks like a ship, staring at the man |
| 7 | Everyone noticed. That's fine. | Every face is looking under the tablecloth |
| 8 | Step two: find a goat. Any goat. Put it in your chair, in your spare hoodie, and nobody will suspect a thing. | The goat sits in his chair with its hood up |
| 9 | The man tries the thumb joke again. The goat just looks at him, and chews. | Slow push in on the goat |
| 10 | He laughs. It chews. He stops laughing. | Quick cuts, face to face |
| 11 | Honestly, the goat is doing better than you were. | The man starts to sweat |
| 12 | Step three: go to bed. | Tucked in bed, hood up |
| 13 | Because a good comeback never arrives when you need it. It arrives at three in the morning, when you're finally calm, and it's no use to anyone. | The clock spins and the room goes still |
| 14 | And there it is. The greatest comeback in human history. | His eyes snap open, golden light |
| 15 | So you run nine streets through the rain, in one shoe, and kick the door open. | Full action-movie run, one yellow shoe |
| 16 | Nobody has gone home. The man is on his knees, in tears, apologising to the goat. | The goat is still chewing |
| 17 | You say it anyway. "No, YOU look like a thumb." | Big heroic pose, lightning behind him |
| 18 | It's very quiet. | One fork drops |
| 19 | Then the goat turns around, looks at your head, and starts laughing. | The man stops crying, his thumb comes up again, the table howls: the same picture as frame 1 |

## Rules for the picture
- Frame 1: he is big in the frame, the thumb beside his head, everybody already moving. The likeness between the thumb and his hooded head must read at once.
- The goat never reacts: it only looks and chews, until the last line.
- **Loop:** line 19 ends on frame 1, so "You've just been insulted" follows straight on.
- Night scenes (12-15): his hoodie is dark, give him a light from behind.

## Narrator
A little deadpan, not completely (the owner's words): calm and helpful, as if this is normal advice. Lines 7, 11 and 18 almost flat; real excitement in 14 and 15.

## ElevenLabs paste (written for Alex; for the take used, see Voice take)
```
[calm] You've just been insulted at dinner, in front of everyone. A man with gravy on his tie said you look like a thumb in a hoodie. And the worst part is, he's right. The whole table is laughing, so you do what anyone would do. You laugh too, slightly too loud, and take a long sip from an empty glass. But don't worry. Here are three steps to the perfect comeback. Step one: leave without anyone noticing. Keep eye contact, and slowly slide under the table. Everyone noticed. That's fine. Step two: find a goat. Any goat. Put it in your chair, in your spare hoodie, and nobody will suspect a thing. The man tries the thumb joke again. The goat just looks at him, and chews. He laughs. It chews. He stops laughing. Honestly, the goat is doing better than you were. Step three: go to bed. Because a good comeback never arrives when you need it. It arrives at three in the morning, when you're finally calm, and it's no use to anyone. [excited] And there it is! The GREATEST comeback in human history! So you run nine streets through the rain, in one shoe, and kick the door open. [calm] Nobody has gone home. The man is on his knees, in tears, apologising to the goat. You say it anyway. "No, YOU look like a thumb." It's very quiet. Then the goat turns around, looks at your head, and starts laughing.
```
242 words, about 64 s at 3.8 words/s.

## Voice take
The owner's take (2027-01-01) is in `voice/take.mp3`. Its file name says the voice is "David - Audiobook Documentary", not Alex. Used as it is; only the pauses were shortened (0.28 s).
`pace_check.py --story`: 3.48 words/s, gaps and first word pass; 69.5 s of speech is over its 65 s cap, which this channel doesn't use. Whisper skipped 45-58.8 s, so `fix_words.py` puts those words back.

## Draft 1 (2027-01-01)
Composition `GoatShort`, 2110 frames, 70.33 s. Code in `video/src/videos/goat/` (the plan is at the top of `story.ts`), sound in `audio/`.
- **The owner's notes before the build:** the eye contact should be the strangest moment, with big eyes; the goat should look real and sit in the scene's light; everybody has the lead's design
  and movement, no pants, each with their own top, hair or beard; only the lead's face is slightly peach.
- **Eye contact (line 6):** his eyes swell like balloons and grow out on stalks over the table. He sinks, the eyes stay up and stare, blink one at a time, then get slurped under the cloth.
- **The goat** (`animal.ts`): modelled, with separate hair strands that shine in the scene's lamps, ribbed horns, amber eyes with a bar pupil. It is the one lifelike thing; people stay drawn.
- **People** (`people.ts`, through `folk()` in `shared/roshan3d.ts`): the insulting man (burgundy suit, gravy on the tie, moustache), a lady (purple knit, bun, pearls), a lad (orange shirt, quiff),
  a gran (green cardigan, grey curls, glasses), an uncle (blue stripes, beard).
- **Sound:** a tango that belongs to him, then to the goat; a lullaby at 3 a.m.; A major for the comeback; silence and one fork on line 18. No made-up voices: the laughing table is hands and glasses.
- **Checks, no rendering:** `tsc` clean; `framing_check` 0 FAIL, 29 WARN; every frame builds; 0 shader errors; 0 transition moves; 20 hard cuts planned. Flat sketches: 10 % near-static, median 18.7,
  23 cuts counted (gate about 23). Mix -14.0 LUFS, -1.2 dBTP, no step at the loop. Light before the post chain: dinner 115-149, farm 125, idea 126-135, bedroom 88 or less, street 93.
- **The dark is planned:** `look_check.py <draft> --night 40.7-49.9,53-56.2` (bedroom, street).
- **Look first at:** the goat's hair and the eye stalks under the real light, the lead's peach face next to the white ones, captions over the faces.
