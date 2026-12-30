# Hand fixes on Whisper's words. The model skips 30-40 s when it hears the whole take, so 28.5-41 s was transcribed on its own (mid.json, times + 28.5) and put in between.
# Spelling and punctuation come from SCRIPT.md. Run once, before tighten_gaps.py:  python3 fix_words.py take.json mid.json
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); full, mid = (json.load(open(p)) for p in sys.argv[1:3])
a = next(i for i, x in enumerate(full) if x["w"] == "banana."); b = next(i for i, x in enumerate(full) if x["w"] == "I")
w = full[: a + 1] + [{"w": x["w"], "s": x["s"] + 28.5, "e": x["e"] + 28.5} for x in mid] + full[b:]
w[a + 1]["s"] = 29.02; LEAD = 0.3  # "The" (Queen); voice.wav starts 0.3 s before the take
t = open(os.path.join(H, "SCRIPT.md")).read().split("## Lines")[1].split("##")[0]
S = [x for l in t.strip().split("\n") if re.match(r"\d+\. ", l) for x in l.split(". ", 1)[1].split()]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower()); OK = {("wallets", "wannits"), ("sighs", "size"), ("waiter", "waiters"), ("the", "that"), ("then", "and")}
assert len(S) == len(w), (len(S), len(w))
for s, x in zip(S, w): assert n(s) == n(x["w"]) or (n(s), n(x["w"])) in OK, (s, x)
json.dump([{"w": s, "s": round(x["s"] + LEAD, 3), "e": round(x["e"] + LEAD, 3)} for s, x in zip(S, w)], open(os.path.join(H, "voice", "words.json"), "w"), indent=1)
