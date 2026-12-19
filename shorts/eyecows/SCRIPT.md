# "Why He Painted Eyes on His Cows' Butts": draft 4 approved by the owner (2026-12-19), final render on his Mac

- **Type (RETENTION.md §1c):** story lane: underdog farmer vs a laughing neighbour (rival with stakes), real mechanism
  as the twist, an extra beat after the reveal (the neighbour's bad copy), plus a comment hook before the loop.
- **Title:** Why Were This Village's Cows Vanishing? (owner's ask: the title asks how/why the cows disappeared; backups: How Did This Village Keep Losing Cows? / Where Did This Village's Cows Go?)
- **Description:** Cows keep vanishing from the village, and one farmer grabs a paintbrush instead of building a fence. #shorts #story #animation
- **Pinned comment (share/comment trigger, ANALYTICS coin note):** Would you paint eyes on the back of your head walking home at night?
- **Frame 1:** the farmer's face beside a cow's rear, brush mid-stroke on a giant cartoon eye; the cow turns its head,
  unimpressed; two glowing eyes (no body) blink in the tall grass behind.
- **KC cameo:** peeks up from behind the MISSING board, f247-281 (8.2-9.4 s, 1.1 s).
- **Voice:** the owner's ElevenLabs take of script v2 (Alex, 1.2x by him); pauses cut to 0.16 s, speed untouched. Whisper skipped
  29-40 s in one pass (re-run on that stretch and merged). It hears "moos" as "moves" (the take); captions say "moos".
- **Length:** 1911 frames = 63.70 s; speech 63.1 s, 226 words at 3.58 words/s. `pace_check.py eyecows --story`: all PASS (0 gaps over 0.4 s).
- **Loop:** last shot is the farmer painting the next cow, which cuts into frame 1.
- **Places / light:** pasture (day), neighbour's thorn-fence kraal (day), village at sunset, pasture at night (only eyes and a shadow until the reveal,
  <= 25 % of runtime), a kitchen for the cookie analogy (day), the neighbour's kraal next morning.

## Facts and sources
- REAL: painting eyespots on cattle rumps was associated with fewer attacks by ambush predators (lions, leopards) in
  northern Botswana; eyespot-painted cattle survived more often than cross-marked and unmarked ones. (Radford et al. 2020,
  Communications Biology, "Artificial eyespots on cattle reduce predation by large carnivores", PMC7414152)
- REAL: 14 herds, 2,061 cattle, four years; lions did most of the killing. (The Conversation / phys.org, Jordan, Radford,
  Rogers, Aug 2020)
- REAL: the idea is that ambush predators rely on surprise and abandon the hunt once they think they've been spotted
  (the "detection hypothesis"). (same paper; UNSW, "The eyes have it", 2016)
- INVENTED CHARACTERS: the farmer, the neighbour, the kid, the village, the three lost cows, the thorn fence. No real people.
- COMIC EXAGGERATION: the neighbour's cross-eyed and winking eyes confusing the lion; the study found crosses were
  moderately effective too, so "confused" (not "fooled into attacking") keeps it honest.

## Safety (RETENTION.md §7)
- [x] Invented people and village; the mechanism is real and sourced.
- [x] Family-safe: the lion takes a cow off screen (a shadow and a gap in the fence, no attack shown); nothing
  off-putting in the first 3 s.
- [x] No real brands; the comment question is a joke, not advice anyone could get hurt by.

## Lines (v2, 2026-12-19: the owner wants the culprit hidden until "You see")
The word "lion" and the lion's body stay out until line 14. Before that the viewer only sees glowing eyes in the grass,
a dark shape under the fence, a gap and an empty spot in the pen. The neighbour thinks it's a thief (misdirection).

1. He paints two giant eyes on his cow's butt.
2. The cow turns around, totally unimpressed, and behind them, something blinks in the tall grass.
3. Three cows have vanished from this village this month, without a sound.
4. So his neighbour piles up a giant thorn fence, taller than his hut.
5. [sarcastic] "Paint won't stop a thief, buddy!"
6. By sunset, the whole village gathers to laugh at the painted herd.
7. The neighbour cracks up. [shouting] "Your cows have more eyes than brains!"
8. A little kid even moos right at one.
9. Then that night, something slips under the thorn fence, and one of the neighbour's cows is gone.
10. Then it creeps up behind the painted herd, belly low, and freezes, eye to eye with a cow's butt.
11. It stares, and slowly backs away into the dark.
12. By morning, his whole herd is still there.
13. [excited] You see, the thief was a lion, and lions hunt by surprise.
14. The moment they think they've been spotted, they give up.
15. It's like sneaking a cookie and freezing the second Mom turns around.
16. And these eyes never blink.
17. So the next night, the neighbour sneaks over with a paintbrush.
18. By morning, his cows have the worst eyes ever: one cross-eyed, one winking.
19. And the lion just sits there, staring, totally confused.
20. So would you paint eyes on the back of your head walking home at night?

## ElevenLabs v3 paste (model Eleven v3, voice Alex, stability 50 / similarity 75; one block)
```
He paints two giant eyes on his cow's butt. The cow turns around, totally unimpressed, and behind them, something blinks in the tall grass. Three cows have vanished from this village this month, without a sound. So his neighbour piles up a giant thorn fence, taller than his hut. [sarcastic] "Paint won't stop a thief, buddy!" By sunset, the whole village gathers to laugh at the painted herd. The neighbour cracks up. [shouting] "Your cows have more eyes than brains!" A little kid even moos right at one. Then that night, something slips under the thorn fence, and one of the neighbour's cows is gone. Then it creeps up behind the painted herd, belly low, and freezes, eye to eye with a cow's butt. It stares, and slowly backs away into the dark. By morning, his whole herd is still there. [excited] You see, the thief was a lion, and lions hunt by surprise. The moment they think they've been spotted, they give up. It's like sneaking a cookie and freezing the second Mom turns around. And these eyes never blink. So the next night, the neighbour sneaks over with a paintbrush. By morning, his cows have the worst eyes ever: one cross-eyed, one winking. And the lion just sits there, staring, totally confused. So would you paint eyes on the back of your head walking home at night?
```

## Build (composition `EyecowsShort`, cover still `EyecowsCover`)
`video/src/videos/eyecows/`: `story.ts` (shots, cameras, timing), `animals.ts` (our own cows from behind / from the side with
painted, cross-eyed and winking eyes; the lion stalking, sitting, lying; the night "something" with glowing eyes), `stoon.ts`
(cast outfits, brush, branch, bucket, MISSING board, KEEP OUT sign, KC peek, the explainer card), `cast.ts` (staging),
`world.ts` (savanna village edge with a thorn-fence ring, two round huts, acacias, swaying grass; the kitchen; the map).
No change to shared files. Design sheets (2D, not renders): `video/scripts/eyecows_sheet.ts`, `eyecows_cast.ts`.

| Shot | Frames | Light | What happens |
|---|---|---|---|
| 1 | 0-475 | day | the farmer paints the second eye; the cow turns, unimpressed; glowing eyes blink in the grass; MISSING: 3 COWS (KC peeks); the snapped rope and a bell; the neighbour heaves thorn branches, the lens cranes up past his hut; "Paint won't stop a thief, buddy!" |
| 2 | 475-739 | evening | the village laughs (wide, 2 s); the painted herd from behind; the neighbour cracks up, "more eyes than brains"; the kid moos at a rump |
| 3 | 739-1142 | night | a dark hump with glowing eyes slips under the fence; inside the ring a cow is gone (a bell on the ground); it creeps up on the herd; reverse shots: the painted eyes / the glowing eyes; they back away and go out |
| 4 | 1142-1301 | day | morning: the farmer counts three; the reveal: a lion lying at the grass edge, licking a paw; stalking low through the grass |
| 5 | 1301-1365 | - | the explainer (top view): the painted eyes "watch" the blind spot, the lion is spotted and turns away |
| 6 | 1365-1457 | lamp | a kid's hand in the cookie jar; Mom turns round; he freezes |
| 7 | 1457-1510 | day | the cow's real eyes blink twice, the painted ones never |
| 8 | 1510-1588 | night | the neighbour tiptoes over with a brush and a bucket |
| 9 | 1588-1911 | day | he's proud; one cross-eyed rump, one winking; the lion sits there, confused (?); the farmer at his cow again, a sly glance on "would you", painting into the loop |

- **Culprit hidden** until "the thief was a lion" (owner's note): before that only eyes, a shapeless dark hump and a gap.
- **Signs:** MISSING: 3 COWS; KEEP OUT, THIEVES!; PAINT on the bucket; COOKIES. **FX:** sweat, shock lines, ? (3); no word bursts. Caption accent: "spotted,".
- **Cuts:** 14 hard cuts (0.22 /s) + 8 crossfades of 12-16 f.

## Sound
`shorts/eyecows/audio/make_audio.py` (cuts from `node shorts/eyecows/audio/cuts.mjs`) -> mix.wav (63.70 s, -14.1 LUFS, -1.2 dBTP),
stems, cues.md. Suspense score in D minor (the owner asked for intense, suspenseful music): pizzicato ostinato + tremolo strings,
a heartbeat that speeds up as it creeps and stops dead on the freeze, a big hit on "lion" and a drum pulse, sneaky pizzicato
for the cookie and the night visit, comic stings for the bad eyes and the confused lion; a pickup and snare roll into the
frame-0 hit. No synthesized laughs, voices, moos or growls. Whisper on the mix hears every line (still "moves" for "moos").

## QA (RETENTION.md §8) for draft 1
- [x] pace_check PASS (63.1 s with --story, 3.58 w/s, 0 gaps > 0.4 s).
- [x] Frame 1: the farmer's face and the half-painted eye on the rump, the brush already moving; line 1 is the strange action.
- [x] framing_check: 0 FAIL, 28 WARN (tight framing). tsc clean. `scripts/eyecows_check.ts`: every frame posed, 0 errors; no
      camera inside geometry; one setup flagged on purpose (the shape slipping under the fence is covered by it).
- [x] KC once, 1.1 s, not in the first 3 s. Night 487 of 1911 f (25 %). <= 2 people in every shot over 1.5 s except the 2 s crowd wide.
- [x] -14 LUFS; safety ticked above.
- [ ] motion_check.py and look_check.py on the owner's draft render. Nothing was rendered here.

## Draft 2 (owner review of draft 1 + own frame-by-frame review, 2026-12-19)
Draft 1 measured: motion FAIL (41 % near-static, median change 10, 5 frozen runs), 21 cuts = 0.33 /s (pass), look FAIL
(brightness 119, dark 31 %; night 65-87). Owner: animation too lazy; the brush goes inside the cow; a cow's ear is cut; a weird
sound before the neighbour's joke; a whitish screen when the thing gets under the fence; the eyes look like a phone screen;
change the music.
- **Brush:** the bristles now sit exactly on the end of the wet stroke as it runs round the eye, then dab the pupil.
- **Ear:** the rear cow card is 100 units wider; the turned head's far ear was off the card edge.
- **Sound:** the brass "wah-wah" under "cracks up" is gone. New score: sneaky detective jazz (walking bass, swung brushes and
  ride, muted vibes, a muted horn theme), sparse at night, stopping dead on the freeze, a band hit on "lion".
- **Whitish screen:** that was the camera inside the fence ring looking at its inner wall. The shot is now from above the
  front wall, looking down at the two sleeping cows and the empty spot.
- **Eyes:** no dark box round them; small almond eyes with slit pupils, a soft glow, grass blades drawn across them, in the
  depth buffer so real clumps in front hide parts of them; a few clumps planted in front of them in L2.
- **Lazy:** every fitted camera setup pushes in at least 0.35 %/frame and swings 9 degrees unless set; the wides are closer
  and lower (the sunset crowd now stands right behind the painted rumps); the loop shot dips the brush, glances at us and
  starts the eye while the lens swings into frame 0's framing.
- **Own review:** the lion reveal and stalk were hidden behind the herd (herd removed there); the "eye to eye" lens sat in
  the tall grass (now from the open side); the jar was hidden behind the kid (kid moved left); the kitchen walls rendered dark
  (now painted pictures); the bench sat in the sneak shot's foreground (moved); the night is a brighter moonlit blue.
- [x] tsc clean, framing_check 0 FAIL, every frame posed without errors, mix -14.1 LUFS.

## Draft 3 (own frame-by-frame review of draft 2, 2026-12-19)
Draft 2 measured: near-static 20 % (pass), median change 12 (FAIL, 14), no frozen runs, 14 hard cuts; brightness 133, dark 13 % (pass).
- **"is gone":** the overhead look into the ring read as a dark blob with flattened cows. Now a close, low shot of the gap
  from outside with the fallen cowbell lying in it.
- **"It stares":** the lens was behind frame 1's cow (a huge rump filled the frame); the herd is hidden after the freeze and
  the eyes are shot from the side.
- **Sunset crowd and the neighbour's proud morning:** still small over a lot of floor; both framed tighter and lower.
- **L2 eyes:** almost invisible by day; bigger, with a soft ragged shadow between the stems (no box).
- **Motion:** default creep 0.5 %/frame and a 12-degree swing (median change was 12); the loop's opening is less wide.
- [x] tsc clean, framing_check 0 FAIL, every frame posed without errors.

## Draft 4 (owner review of draft 3 + own review, 2026-12-19)
Draft 3 measured: near-static 15 %, median change 13 (FAIL, 14), one frozen run (26.75-29.0 s, the gap shot), 9 hard cuts;
brightness 133, dark 13 % (pass).
- **"brains" clipped:** Whisper ended the word before its "-ns", so the pause cut took the tail. Every word end before a pause
  is now extended to where the sound actually stops ("them", "buddy", "sunset", "brains", "morning"), the take re-tightened
  (63.6 s, 3.56 words/s, pace_check PASS) and everything re-timed from the new words (1924 frames).
- **Music:** the coin-edge style the owner asked for: tiptoe caper (painting, mystery, night, sneaking), pompous march (the
  neighbour), bright music-box idea (morning, the reveal, the confused lion), hits on the big moments, pickup into frame 0.
- **The gap read as a doorway** (straight cut edges) and the shot was frozen: the gap's top is ragged, broken thorn branches
  hang over it and poke in from the sides, a few lie flattened in front; they keep trembling through the shot; the lens
  creeps in and swings; the bell is bigger.
- [x] tsc clean, framing_check 0 FAIL, every frame posed without errors, mix -14.1 LUFS.

- Owner's draft 4 render measured: near-static 13 %, median change 13 (1 short of 14), no frozen runs, 10 hard cuts;
  brightness 132, dark 15 %. **Approved by the owner on 2026-12-19.**
