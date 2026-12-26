# "Why This Village Has 300 Graves": draft approved, final render (2026-12-26)

- **Type:** story lane (§1c), FICTION around a real mechanism. Scorecard 4.5/5 (scored with the owner's pitch).
- **Voice:** `voice/take.mp3` (the owner's take, 1.22x by him). Only its pauses were shortened, to 0.18 s: 60.9 s of speech, 3.42 words/s, `pace_check.py graves --story` passes. Short length 61.6 s (1848 frames).
- **Title:** Why This Village Has 300 Graves
- **Description:** Forty villagers, three hundred graves, and a tax collector who can count. #shorts #story #animation
- **Frame 1:** a crowd in black sobbing over a coffin; the sobbing man in front peeks sideways and shrugs at his neighbour, who shrugs back; beside them a mourner bites her lip, trying not to laugh. Already moving.
- **Openings tried:** v1 numbers (40 people, 300 graves): didn't hook. v2 Old Tom at his own funeral: owner asked for something else, and it was close to `mritak` (66.2 % stayed). v3 nobody knows who died; Old Tom turns up alive in the back row.
- **KC cameo:** pops up behind a gravestone while the stones are counted, waves and winks (22.4-23.4 s).
- **Loop:** the collector's "Another funeral." cuts straight into the funeral of frame 1.
- **Composition:** GravesShort (`video/src/videos/graves/`)

## Facts and sources
- FICTION: the village, the king, the collector, Old Tom, the fake funerals. No source was found, or is claimed, for grain hidden in graves.
- REAL (line 13): grain sealed airtight underground keeps for months. The grain and microbes use up the oxygen, carbon dioxide builds up, and decay stops.
  Used across Europe until the 18th century (University College Dublin, "Experimental pit storage",
  ucd.ie/archaeology/research/foodsec/experimentalpitstorage). Tested full scale: P. J. Reynolds, Butser Ancient Farm, "A General Report of
  Underground Grain Storage Experiments", 1979 (tDAR 414463).
- The airtight seal is what makes it work, so the picture shows a clay crust over the lid that he has to crack.

- Freshness (2026-12-25): one web search found no story like it. YouTube itself is not checked yet.

## Safety (RETENTION.md §7)
- [x] Invented people and place. Never "true story" in the voice, title or description.
- [x] No bodies, nobody dies, nobody is hurt. The empty coffin at the end is offered with a grin, and he is fine (and fatter) in the next line.
- [x] Family-safe.

## Rules for this short
- No grain, bread, flour, sacks, mill or full fields on screen before the lid opens (line 12). The collector only asks for "the king's share".
- No cutaway to the past before the reveal: `whisper` lost its viewers there at 5-8 s.

## Lines
1. Forty people are crying at this funeral, and nobody knows who died.
2. Then the king's tax collector rides in with ten empty carts.
3. [shouting] "I'm here for the king's share!"
4. The whole village sniffs. "Terrible year, sir. Another funeral."
5. "You said that last year," he says. "Who died?" Everybody looks at everybody. "Old Tom," says somebody.
6. One mourner is shaking. He thinks she's crying. She's trying not to laugh.
7. So he counts the villagers. Forty. Then he counts the graves. Three hundred.
8. Then he asks the man in the back row for his name.
9. "Old Tom," says Old Tom. [sarcastic] "Lovely funeral."
10. That evening, the collector sneaks back with a lantern and a shovel, picks the freshest grave, and digs.
11. Then his shovel hits wood. His hands are shaking. The lid creaks open.
12. And there's nobody inside. Just grain, golden grain, pouring out all over his boots.
13. Sealed underground, grain stays good for months, and nobody ever searches a grave.
14. [excited] "I knew it!" he yells. Then he turns around.
15. All forty villagers are standing there with lanterns, and one empty coffin.
16. "You can lie in it," says Old Tom, "or you can lie for us."
17. Next autumn, a much fatter tax collector bows to the king.
18. "Terrible year. Another funeral."

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75, speed 1.15; one block)
```
Forty people are crying at this funeral, and nobody knows who died. Then the king's tax collector rides in with ten empty carts. [shouting] "I'm here for the king's share!" The whole village sniffs. "Terrible year, sir. Another funeral." "You said that last year," he says. "Who died?" Everybody looks at everybody. "Old Tom," says somebody. One mourner is shaking. He thinks she's crying. She's trying not to laugh. So he counts the villagers. Forty. Then he counts the graves. Three hundred. Then he asks the man in the back row for his name. "Old Tom," says Old Tom. [sarcastic] "Lovely funeral." That evening, the collector sneaks back with a lantern and a shovel, picks the freshest grave, and digs. Then his shovel hits wood. His hands are shaking. The lid creaks open. And there's nobody inside. Just grain, golden grain, pouring out all over his boots. Sealed underground, grain stays good for months, and nobody ever searches a grave. [excited] "I knew it!" he yells. Then he turns around. All forty villagers are standing there with lanterns, and one empty coffin. "You can lie in it," says Old Tom, "or you can lie for us." Next autumn, a much fatter tax collector bows to the king. "Terrible year. Another funeral."
```

## Picture
- One graveyard at the foot of a hill with exactly 300 stones; the village to the west, the gate and road to the east; the king's hall for line 17. 40 camera setups in `story.ts`, each with its reason (11 cuts).
- Longest continuous stretch: line 10 to the end of line 12, from tiptoeing in at dusk to grain over his boots at night (one lens move, the light goes once: LIGHTS).
- Hero props: the coffin (six boards, hinged lid, clay seal, handles), the grain (loose kernels that slide, fall and pile up). Supporting: ten linked carts, shovel, lanterns, sacks.
- The grain stays hidden: while the lid opens the lens is on his face; the coffin comes into the picture on "Just grain".
- Signs: KING'S SHARE on the cart, OLD TOM R.I.P. (AGAIN) on the stone, the notepad (PEOPLE 40, GRAVES 300, ???).
- Old Tom wears green and red among the black coats, so he is recognised at night.
- Changed from the sketch: no cross on the coffin (plain battens), and the collector sneaks in from the village side.

## Checks before draft 1 (2026-12-26)
- `tsc` clean, `framing_check.mjs graves` 0 FAIL, `check_transitions.mjs graves` 1 move of 3, every one of the 1848 frames builds, `scripts/graves_compile.mjs` 0 shader errors, at most 207 draw calls.
- Sound: `audio/make_audio.py`, -14.2 LUFS, -1.3 dBTP. No synthesized voices, laughs or sobs: the village's sniff is a breath of air.
- Tools: `scripts/graves_board.ts` (flat storyboard, no rendering), `scripts/graves_cast.ts` (cast sheet).
- Needs the owner's render: how dark the night comes out, how strongly the lanterns glow, motion_check, look_check. Real night is about 15.6 s (25 %, right at the limit), with a few seconds of dusk before it.

## Draft 1 review (owner, 2026-12-26) and draft 2
His notes and the fix:
- Horse looked like a cutout: now a modelled 2.5D horse (`horse.ts`) with four walking legs, planted hooves, nodding neck, mane, tail, ears, a head toss when it stops. The ride shot shows all of it.
- Counting the graves: a drone flight from the far end of the graveyard, over all the stones, down to the collector's stunned face on "Three hundred".
- Evening darker: starts in dusk (the golden sunset is gone), then night, both darker than in draft 1.
- "I knew it!": scheming glare, then a gloating laugh, then smug.
- Turn-around: nobody smiles; blank, stern faces, all blinking together once.

From my own review of the render (motion_check: 38 % near-static, 8 frozen runs; look_check: brightness 109, dark 42 %):
- Slow lens moves added to the shots that froze; a cut instead of two travels through the back of his head; face above the caption when the lid opens; shovel in his hands on the lift; soil heap off his legs; softer edge round the dug patch; green grass blades; lantern light on the crowd turned down; hat no longer cut off in the bow; king fully in the last shot; eyes open on the last frame.
- Checks: `tsc` clean, framing 0 FAIL, transitions ok, 0 shader errors, every frame builds, at most 277 draw calls (ride: the horse). Sound -14.3 LUFS, -1.3 dBTP; hooves follow the drawn steps.

## Draft 2 review (2026-12-26)
- Owner: dark is right where the scene needs it, so planned evening and night are never flagged (now a rule: `look_check.py --night 28.75-42.65,46.95-56.2`).
- My review: horse, flight, darkness, stern crowd and faces look right. Outside the night: dark 7 % (PASS), brightness 126 (gate 130; forty black coats). motion_check: 29 % near-static, median 13, one frozen run at 45.75-46.75 s.
- Fixed after it: a cut to the offer (the lens went through his face at 53 s), a slow push on the sad faces (the frozen second at 46 s), the shovel handle held at the chest instead of across his face.
