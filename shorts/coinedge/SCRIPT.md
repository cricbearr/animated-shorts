# "Why He Wrote on the Edge of Every Coin": script v1 (2026-12-16), waiting for the voice take

- **Type (RETENTION.md §1c):** socks format in a wider world: clever underdog, rival with stakes, real mechanism as the
  twist, one extra beat after the reveal.
- **Title:** Why He Wrote on the Edge of Every Coin (backup: The Boy Who Saved a Town's Money)
- **Voice:** ElevenLabs Alex, Eleven v3, speed 1.1-1.15, fast and playful.
- **Length:** 214 words, about 52-59 s at Alex's pace. Gate: `pace_check.py coinedge --story`.
- **Frame 1:** a sneaky thief in a moonlit alley, face in frame, tiny shears already shaving a shiny silver coin; the
  heap of silver dust grows.
- **KC cameo (plan):** KC's face stamped on one coin in the shaved pile, line 8, <= 1.5 s.
- **Loop:** a modern hand flips a ridged coin -> it lands in the thief's fingers -> line 1.

## Facts and sources
- REAL: shaving metal off coin edges ("clipping") was a crime, and reeded edges were introduced to prevent it and
  counterfeiting. (Wikipedia, "Coin edge"; Reader's Digest, "Why coins have ridged edges": a
  clipped edge was smooth rather than milled, so anyone could identify it)
- REAL: "Decus et Tutamen" ("an ornament and a safeguard") was put on the edge of some 17th-century British gold and
  silver coins in response to clipping. (The Royal Mint, "Behind the Design: The Milled Edge Motif")
- REAL: first such coins 1662. (Museums Victoria, item 60600: 1662 crown, edge DECVS ET TVTAMEN; the royal warrant,
  Newton Project MINT00736, asks for "Letters or Graynings" on the edges to prevent clipping)
- REAL: many coins today, like US quarters and dimes, still have reeded edges; pennies and nickels are smooth. The
  last shot must show a ridged coin (our own design, no real currency).
- INVENTED CHARACTERS: the apprentice, the master minter, the mayor, the thief, the baker, the town, the one-week
  deadline. No real people are named or quoted.
- COMIC EXAGGERATION: real silver dust kept its metal value (clippers melted it down); the baker refusing it is a joke.

## Safety (RETENTION.md §7)
- [x] Invented people and town; nothing presented as a real event.
- [x] Family-safe: the thief is comic, no violence, and he loses. Shaving coins is shown as useless.
- [x] No real brands, currency or portraits; nothing off-putting in the first 3 s.

## Lines
1. Every night, someone in this town was making the money smaller.
2. You see, every coin weighs less than yesterday, so nobody trusts the money.
3. The mayor marches into the mint. [shouting] "Fix it in a week, or I shut you down!"
4. The proud master minter puffs up. "Easy! Thicker coins, and more guards!"
5. But his apprentice, the kid who sweeps the floor, says, "Let's write on the edge."
6. [laughs] The whole mint cracks up. "Nobody looks at the edge!"
7. So that night, the guards march out, and the thief tiptoes right behind them.
8. By morning, the thick coins are shaved too.
9. With one day left, the apprentice stamps tiny lines and letters all around every rim.
10. Next day, the thief shaves one, and tries to buy bread.
11. But the baker just looks at the edge, and slides it right back.
12. [excited] You see, a plain edge hides the cut, but a pattern shows it!
13. Shave off one sliver, and the lines are gone, like a torn ticket, so any shopkeeper spots it in one second.
14. Now the thief has a whole sack of coins, and it can't buy one bun.
15. So he tries paying with the silver dust, and the baker sweeps it out the door.
16. And that's why the coin in your pocket still has ridges.

## ElevenLabs v3 paste (model Eleven v3, voice Alex; one block)
```
Every night, someone in this town was making the money smaller. You see, every coin weighs less than yesterday, so nobody trusts the money. The mayor marches into the mint. [shouting] "Fix it in a week, or I shut you down!" The proud master minter puffs up. "Easy! Thicker coins, and more guards!" But his apprentice, the kid who sweeps the floor, says, "Let's write on the edge." [laughs] The whole mint cracks up. "Nobody looks at the edge!" So that night, the guards march out, and the thief tiptoes right behind them. By morning, the thick coins are shaved too. With one day left, the apprentice stamps tiny lines and letters all around every rim. Next day, the thief shaves one, and tries to buy bread. But the baker just looks at the edge, and slides it right back. [excited] You see, a plain edge hides the cut, but a pattern shows it! Shave off one sliver, and the lines are gone, like a torn ticket, so any shopkeeper spots it in one second. Now the thief has a whole sack of coins, and it can't buy one bun. So he tries paying with the silver dust, and the baker sweeps it out the door. And that's why the coin in your pocket still has ridges.
```

## Shot plan (timed to the take later)
- **Light:** `day` everywhere except L1 and L7 (moonlit, lantern-lit, readable; about 6 s, under the 25 % night limit).
- **Places:** alley, bakery, mint hall, street at night, mint press, coin-edge macro / ticket cutaway, a modern hand.
- L1: thief CU, shears snipping -> push in on the coin and the dust heap.
- L2: the baker drops a coin on his scale, the pan barely moves -> his frown; a customer bites a coin.
- L3: the mayor marches through the mint door (walk cycle) -> quote CU, finger wag, the minter sweating.
- L4: the master minter, chest out (lip-sync) -> a fat thick coin thuds down.
- L5: the apprentice with his broom -> he holds up the big hero coin and taps its edge (lip-sync, point).
- L6: the minter laughing, hand on belly -> the apprentice looks at the plain rim.
- L7: two guards march past, lantern swinging -> the thief tiptoes in step behind them.
- L8: the pile of shaved thick coins (KC coin) -> the minter's jaw drops.
- L9: calendar, one day left -> the press rolls a coin's rim -> macro: lines and letters biting into the edge.
- L10: the thief snips the rim -> strolls to the bakery counter, smug.
- L11: the baker tilts the coin to the light -> slides it back across the counter.
- L12: macro: a plain rim being cut looks the same -> the ridged rim being cut shows a bald patch.
- L13: the bald patch beside a torn ticket (<= 3 s) -> shopkeepers spot it one after another.
- L14: the thief's bulging sack on the counter, one bun out of reach. Behind him the master minter now holds the
  broom and the apprentice wears the minter's apron (the rival's payoff, shown and not told).
- L15: he pours out the dust -> the baker's broom: WHOOSH, dust and thief out the door (biggest motion).
- L16: a modern hand flips a ridged coin, spinning rim to the lens -> match cut to the coin in frame 1.
- **Signs (<= 5 setups):** "TOWN MINT" board, "DAYS LEFT" calendar, bakery "HONEST WEIGHT".
