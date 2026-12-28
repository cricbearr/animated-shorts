# Hand fixes on Whisper's words: "brand new" -> "brand-new", "onto" -> "on" + "to"; spelling and punctuation from SCRIPT.md. Run once, before tighten_gaps.py.
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(H, "voice", "words.json"); w = json.load(open(p))
i = next(k for k, x in enumerate(w) if x["w"].strip() == "brand"); w[i:i + 2] = [{"w": "brand-new", "s": w[i]["s"], "e": w[i + 1]["e"]}]
i = next(k for k, x in enumerate(w) if x["w"].strip() == "onto"); a = w[i]; m = round((a["s"] + a["e"]) / 2, 2); w[i:i + 1] = [{"w": "on", "s": a["s"], "e": m}, {"w": "to", "s": m, "e": a["e"]}]
t = open(os.path.join(H, "SCRIPT.md")).read().split("## Lines")[1].split("## ElevenLabs")[0]
S = [x for l in t.strip().split("\n") if re.match(r"\d+\. ", l) for x in l.split(". ", 1)[1].split()]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower()); assert [n(x) for x in S] == [n(x["w"]) for x in w]
json.dump([{"w": s, "s": x["s"], "e": x["e"]} for s, x in zip(S, w)], open(p, "w"), indent=1)
