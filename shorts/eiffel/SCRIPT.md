# "The Man Who Sold the Eiffel Tower": script v1 (approved), draft build (2026-12-07)

- **Type (RETENTION.md §1):** 1, someone beats the system.
- **Length:** 49.3 s (speech 49.0 s), 170 words, 3.47 words/s.
- **Voice:** owner's Mike take at 1.12x (50.9 s raw, no speed change by us). Whisper skipped 16.8-42.7 s: transcribed in two
  pieces and hand-merged. Gaps tightened to 0.28 s (18 cuts), the gap after "One dealer laughs" kept (`--keep laughs`, 0.48 s).
  pace_check: PASS (49.0 s, 3.47 w/s, 1 gap > 0.4 s, longest 0.48 s).
- **Loop:** the video and mix end 0.07 s after "again." (no tail, no fade); the only pause at the wrap is the 0.3 s lead
  before "He". The last setup repeats frame 1's framing (FOR SALE on the leg, hand out), and the music's last bar is a
  G-A-B pickup that lands on the frame-0 downbeat hit; the ambience at both ends is the same park bed.
- **Composition:** EiffelShort (`video/src/videos/eiffel/`), cover still EiffelCover.
- **Title:** "The Man Who Sold the Eiffel Tower"
- **Frame 1:** smug con man in a top hat, mid-handshake in front of the Eiffel Tower, a "SOLD" sign swinging on it.
- **KC cameo:** a tourist beside the gawking dealers under the tower, sipping chai (`sip` pose, smug): 15.7-16.9 s (f470-506), 1.2 s.
- **Caption accent:** "1925", "bribe", "it again."

## Facts and sources
- REAL: In 1925 Victor Lustig rented a suite at the Hôtel de Crillon, posed as Deputy Director-General of the Ministry of Posts and Telegraphs, and invited six scrap-metal dealers to a confidential meeting. (Smithsonian; Wikipedia, Victor Lustig; Fortune 2020)
- REAL: He said the tower was too expensive to repair and would be sold for scrap to the highest bidder; papers of the time ran stories on its upkeep costs. (historyfacts.com; ISRI)
- REAL: He took the dealers by limo on an inspection tour of the tower, then asked for sealed bids. (Nashua Telegraph, 2022)
- REAL: The tower's iron structure weighs about 7,300 tons ("seven thousand tons" in the voice, "7,300 TONS" on the sign).
- REAL: André Poisson wanted the deal to make his name; his wife had doubts; Lustig then asked for a bribe, which convinced Poisson, since officials were seen as corrupt and a con man would not ask for one. (bonjourparis.com; The Vintage News; Wikipedia)
- REAL: Poisson paid the bribe plus the price (~70,000 francs); Lustig left for Vienna with the cash. (Wikipedia; The Vintage News)
- REAL: Poisson was too embarrassed to go to the police; the papers never reported it, so Lustig came back about six months later to sell it again. (Ripley's; The Hustle; Mental Floss; historyfacts.com)
- REAL: "poisson" means fish in French.
- INVENTED CHARACTER: the laughing dealer and his line; the newspaper boy and his line. Real people (Lustig, Poisson, his wife) get no invented quotes; the wife's doubt is told in narration.
- Mechanism: a bribe request proves the "official" is real (analogy: a waiter asking for a tip proves he works there).
- Not covered: the second buyer went to the police and Lustig fled to the US.

## Safety (RETENTION.md §7)
- [x] All real people long dead; no invented quotes from them.
- [x] Story is real; no fiction section.
- [x] The scam is a 1925 one-off that nobody can copy today; the comedy is on the con and the embarrassed buyer.
- [x] Family-safe; no nationality stereotype.
- [x] Nothing off-putting in the first 3 s.

## Lines (owner's ElevenLabs take: Mike, speed 1.0)
1. He sold the Eiffel Tower, and the buyer was too embarrassed to tell anyone.
2. You see, it's 1925, and a con man posing as a government official offers the rusting tower to six scrap dealers.
3. One dealer laughs. [laughs] "Sell the Eiffel Tower? Who'd believe that?"
4. So he tours them round all seven thousand tons of iron and asks for bids.
5. André Poisson wants it badly, but his wife says it smells fishy.
6. So the con man leans in and asks for a bribe.
7. You see, everyone knew officials took bribes, and no con man would dare ask for one.
8. Like a waiter asking for a tip: annoying, but it proves he really works there.
9. So Poisson, French for fish, takes the bait and pays up.
10. By then, the con man is on a train to Vienna with the cash.
11. And Poisson can't tell the police without all of Paris laughing at him.
12. [shouting] "Extra! Extra! Nothing happened today!"
13. The papers never print a word, so he goes back to sell it again.

## ElevenLabs v3 paste (model Eleven v3, voice Mike, stability Natural; one block; the owner sped the take to 1.12x)
```
He sold the Eiffel Tower, and the buyer was too embarrassed to tell anyone. You see, it's nineteen twenty-five, and a con man posing as a government official offers the rusting tower to six scrap dealers. One dealer laughs. [laughs] "Sell the Eiffel Tower? Who'd believe that?" So he tours them round all seven thousand tons of iron and asks for bids. André Poisson wants it badly, but his wife says it smells fishy. So the con man leans in and asks for a bribe. You see, everyone knew officials took bribes, and no con man would dare ask for one. Like a waiter asking for a tip: annoying, but it proves he really works there. So Poisson, French for fish, takes the bait and pays up. By then, the con man is on a train to Vienna with the cash. And Poisson can't tell the police without all of Paris laughing at him. [shouting] "Extra! Extra! Nothing happened today!" The papers never print a word, so he goes back to sell it again.
```

## Shot list (as built: video/src/videos/eiffel/story.ts, 13 shots, 41 camera setups, a new picture every ~1.2 s; framing_check 0 FAIL)
Places: the foot of the tower (north-east leg + its sign), the Champ de Mars, the hotel suite, Poisson's parlour at sunset,
the bribe board, the street cafe, the railway platform at sunset, the police-station street, the news kiosk.
- L1: handshake MS under the swinging SOLD! sign on the leg (handshake card pumping, "SOLD!" burst, sparkle) → Poisson CU
  proud with the deed, goes red on "embarrassed" (sweat) → Poisson MS red, looking round (?), the con man strolls off
  laughing with a money bag. White flash.
- L2: the whole tower from the Champ de Mars → PARIS 1925 lamp-post sign → hotel: con man CU flashing the OFFICIAL
  (TOTALLY REAL) card, sparkle → he points at the TOWER FOR SALE / SCRAP ONLY poster (rust spots) → down the table from its end:
  Poisson near, the dealers stacked behind, SECRET MEETING on the door.
- L3: laughing dealer CU (tears) → he points and laughs at the con man, "HA HA!", the others grin → con man CU, unbothered.
- L4: the limo pulls up at the leg → the dealers gawk up, KC sips chai beside them (cameo) → 7,300 TONS OF IRON sign,
  Poisson starry-eyed → hotel: three envelopes drop into the SEALED BIDS box.
- L5: Poisson CU starry-eyed, clutching his envelope → parlour at sunset: the wife stern (anger mark), Poisson sweating
  with the deed, fish on the plate → wife CU sniffing, stink lines, ?.
- L6: the con man leans in over Poisson → con man CU, sly, rubbing his fingers → Poisson CU, shock.
- L7: the board: OFFICIALS (hands out under the desks) TAKE BRIBES → CON MEN (halo) NEVER ASK drops in → Poisson CU, bulb.
- L8: the cafe: the waiter holds out his hand, TIPS jar → the customer CU, annoyed (anger, steam) → waiter MS, STAFF badge.
- L9: Poisson CU, a fish with his moustache and cap pops up → the fish hook dangles the DEED, he bites → money bags slide
  across the table to the laughing con man.
- L10 (sunset): the train TO VIENNA pulls out → he leans out of the window waving his top hat → the suitcase of cash.
- L11: Poisson at the POLICE door, fist raised, sweating → a ring of Parisians laughing and pointing ("HA HA HA!"), the
  tower far down the street → Poisson CU, red, crying.
- L12: the newsboy shouts EXTRA! EXTRA! by the NEWS kiosk → front page: NOTHING HAPPENED TODAY.
- L13: the con man at the cafe flipping through every paper (CAT RESCUED, RAIN TOMORROW...) → CU grin → he walks back to
  the tower with a FOR SALE sign under his arm → frame-1 framing: FOR SALE swinging on the leg, hand out, sparkle. Loop.

## Emotion FX used (≥4)
sparkle, sweat, shock lines, ?, tears, anger mark, steam, stink lines, light bulb.

## In-world text gags (≥2)
"SOLD!", "FOR SALE / ASK FOR THE OFFICIAL", "TOWER FOR SALE / SCRAP ONLY", "7,300 TONS OF IRON", "SECRET MEETING",
"SEALED BIDS", "OFFICIAL (TOTALLY REAL)", "PARIS 1925", "GRAND HOTEL", "DEED: EIFFEL TOWER", "FRANCS", "TIPS", "STAFF",
"CAFE", "TO VIENNA", "POLICE", "NEWS", "NOTHING HAPPENED TODAY", "OFFICIALS TAKE BRIBES / CON MEN NEVER ASK", "HA HA!", "EXTRA!".
(The hotel is a generic "GRAND HOTEL": no real brand on screen.)

## Sound
`shorts/eiffel/audio/make_audio.py` (cut list from `node shorts/eiffel/audio/cuts.mjs`) → mix.wav (49.300 s, -14.1 LUFS,
-1.18 dBTP), stems, cues.md. Comic caper at 126 bpm: bright C major for the hook, the tour and the getaway; sneaky
A minor for the con and the bait; a doubtful pad in the parlour; a sting on "bribe"; a deflated pad at the police door;
the last bar's pickup lands on the frame-0 hit. SFX on every cut, impact, reveal and sign.

## QA (RETENTION.md §8)
- [x] pace_check PASS (49.0 s, 3.47 w/s, 1 gap > 0.4 s).
- [x] §0: frame 1 = the con man and Poisson mid-handshake under SOLD! on the tower, already moving; line 1 opens on "He
  sold the Eiffel Tower"; first doubter (the laughing dealer) at 10.6 s (the hook + setup take 10 s; tighter would need a
  re-write); nothing off-putting; the ending loops into line 1 with no pause.
- [x] §4b: one KC cameo at 15.7-16.9 s (1.2 s), small, not in the first 3 s.
- [x] Hook = impossible claim, no reason; first frame shows it.
- [x] Doubter + 2 quoted invented-character lines; payoff is the last line.
- [x] 41 setups (~1.2 s each), longest hold 2.5 s (shot 7 board, 74 f).
- [x] framing_check 0 FAIL (3 WARN: deliberate punch-ins on CUs and the six-dealer wide).
- [x] 9 emotion FX, 20+ text gags, 9 places.
- [x] Captions generated (accent: 1925, bribe, it again.).
- [x] -14 LUFS mix; title rule; safety ticked above.
- [x] Draft 1 reviewed (2026-12-07): grass foregrounds → gravel plaza to z -415; hotel/parlour wides tightened (side view
  down the table); chairs moved behind sitters; cafe table moved off the customer's face; waiter in a white jacket;
  tour shot on a diagonal with KC closer; tighter frame-1 two-shot.
- [ ] Look check of draft 2 (owner's render).
