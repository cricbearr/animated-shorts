# Hand fixes on Whisper's words for the take of 2027-01-01: the 13 s it skipped ("three: go to bed ... through", read again on their own) are put back,
# numbers go back to words; spelling and punctuation come from SCRIPT.md. Run once, before tighten_gaps.py.
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(H, "voice", "words.json"); w = json.load(open(p))
GAP = """Step@44.96-45.42 3@45.42-45.76 Go@46.20-46.32 to@46.32-46.46 bed@46.46-46.76 Because@47.08-47.34 a@47.34-47.48 good@47.48-47.66 comeback@47.66-48.04 never@48.04-48.44 arrives@48.44-48.84 when@48.84-49.04
you@49.04-49.14 need@49.14-49.30 it@49.30-49.50 It@49.76-49.84 arrives@49.84-50.14 at@50.14-50.30 3@50.30-50.56 in@50.56-50.68 the@50.68-50.76 morning@50.76-51.06 when@51.06-51.42 you're@51.42-51.56 finally@51.56-51.94
calm@51.94-52.30 and@52.30-52.70 it's@52.70-52.88 no@52.88-53.04 use@53.04-53.32 to@53.32-53.48 anyone@53.48-54.00 And@54.38-54.50 there@54.50-54.70 it@54.70-54.84 is@54.84-55.08 the@55.34-55.42 greatest@55.42-55.82
comeback@55.82-56.26 in@56.26-56.48 human@56.48-56.76 history@56.76-57.24 So@57.58-57.78 you@57.78-57.88 run@57.88-58.06 nine@58.06-58.42 streets@58.42-58.78"""
mid = [{"w": a, "s": float(t.split("-")[0]), "e": float(t.split("-")[1])} for a, t in (x.split("@") for x in GAP.split())]
w = [x for x in w if x["e"] < 44.9] + mid + [x for x in w if x["s"] > 58.7]
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
S = [x for l in open(os.path.join(H, "SCRIPT.md")).read().split("## Lines")[1].split("## Rules")[0].split("\n") if re.match(r"\| \d+ \|", l) for x in l.split("|")[2].split()]
OK = {"2": "two", "3": "three", "apologizing": "apologising"}
assert len(S) == len(w), (len(S), len(w), [(a, b["w"]) for a, b in zip(S, w) if n(a) != n(b["w"])][:6])
for x, y in zip(S, w): assert n(x) == n(y["w"]) or OK.get(n(y["w"])) == n(x), (x, y)
json.dump([{"w": s, "s": x["s"], "e": x["e"]} for s, x in zip(S, w)], open(p, "w"), indent=1)
