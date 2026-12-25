# "Why This Village Has 300 Graves": script v3, approved; voice take in, video ON HOLD until the owner says go (2026-12-25)

- **Type:** story lane (§1c), FICTION around a real mechanism. Scorecard 4.5/5 (scored with the owner's pitch).
- **Voice:** `voice/take.mp3`, 67.6 s, already sped up to 1.22x by the owner: do not change its speed. Not processed yet.
- **Title:** Why This Village Has 300 Graves
- **Frame 1:** a crowd in black sobbing over a coffin; the sobbing man in front peeks sideways and shrugs at his neighbour, who shrugs back; beside them a mourner bites her lip, trying not to laugh. Already moving.
- **Openings tried:** v1 numbers (40 people, 300 graves): didn't hook. v2 Old Tom at his own funeral: owner asked for something else, and it was close to `mritak` (66.2 % stayed). v3 nobody knows who died; Old Tom turns up alive in the back row.
- **KC cameo:** about 19 s, line 7: the collector counts gravestones, KC peeks out from behind one and gets counted. 1.2 s.
- **Loop:** the collector's "Another funeral." cuts straight into the funeral of frame 1.
- **Composition (planned):** GravesShort (`video/src/videos/graves/`)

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

## Shot sketch (full plan in story.ts after the voice)
- L1-6, day, one continuous move: the shrugging mourners, the coffin going down, the collector and his carts coming through the gate, face to face with the elder, heads turning down the row on "Everybody looks at everybody", the shaking mourner.
- L7-9, day: he points and counts along the villagers, then along the stones (KC), and stops on Old Tom in the back row, who waves.
- L10-11, one shot, time passing over the dig: orange sunset sinking to dusk. Full night only starts at the lid, about 13 of 56 s (limit 25 %, §4c).
- L12, night: clay crust cracks, lid opens, grain over the boots (hero prop: the coffin; macro on the grain).
- L13, bright day, ≤ 3.5 s: the same funeral seen from the other side: grain poured into a coffin, lid sealed with clay, everyone puts on a sad face.
- L14-16, night lit warm by forty lanterns: turn, ring of villagers, empty coffin, Old Tom's grin.
- L17-18, throne room, day: the collector's belt button pops off as he bows; cut to frame 1.
