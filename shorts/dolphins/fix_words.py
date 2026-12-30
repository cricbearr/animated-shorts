# Hand fixes on Whisper's words: the "goes" it skipped, "clips" -> "cliffs", numbers back to words; spelling and punctuation from SCRIPT.md. Run once, before tighten_gaps.py.
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(H, "voice", "words.json"); w = json.load(open(p))
i = next(k for k, x in enumerate(w) if x["w"].strip() == "flying"); w.insert(i, {"w": "goes", "s": 45.89, "e": 46.13})
t = open(os.path.join(H, "SCRIPT.md")).read().split("## Lines")[1].split("## ElevenLabs")[0]
S = [x for l in t.strip().split("\n") if re.match(r"\d+\. ", l) for x in l.split(". ", 1)[1].split()]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower()); OK = {"a": "to", "clips": "cliffs", "clip": "cliff", "12": "twelve", "3": "three", "1": "one", "2": "two", "and": "hand", "harbor": "harbour"}
assert len(S) == len(w), (len(S), len(w))
for x, y in zip(S, w): assert n(x) == n(y["w"]) or OK.get(n(y["w"])) == n(x), (x, y)
json.dump([{"w": s, "s": x["s"], "e": x["e"]} for s, x in zip(S, w)], open(p, "w"), indent=1)
