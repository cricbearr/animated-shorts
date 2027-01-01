# Whisper in four pieces (it skipped the first 30 s of the whole take) -> the script's words on the raw take's clock -> words.json.
# usage: python3 fix_words.py raw.json p0.json p11.json p24.json
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); raw, p0, p1, p2 = [json.load(open(a)) for a in sys.argv[1:5]]
def part(p, o, a, b): return [dict(w=x["w"], s=x["s"] + o, e=x["e"] + o) for x in p if a <= x["s"] + o < b]
w = part(p0, 0, 0, 11.6) + part(p1, 11.7, 11.6, 24.5) + part(p2, 24.35, 24.3, 40.9) + part(raw, 0, 41, 99)
out = []
for x in w:  # "200" is two words
    if x["w"] == "200": m = (x["s"] + x["e"]) / 2; out += [dict(w="Two", s=x["s"], e=m), dict(w="hundred", s=m, e=x["e"])]
    elif x["w"] == "everyone": m = x["s"] + .3; out += [dict(w="every", s=x["s"], e=m), dict(w="one", s=m, e=x["e"])]
    else: out.append(x)
w = out
p = re.findall(r"```\n(.*?)\n```", open(os.path.join(H, "..", "SCRIPT.md")).read(), re.S)[-1]; s = re.sub(r"\[.*?\]\s*", "", p).split()
for i, (a, b) in enumerate(zip(w, s)):
    n = lambda t: re.sub(r"\W", "", t.lower())
    if n(a["w"]) != n(b): print("heard", i, a["w"], "->", b)
assert len(w) == len(s), (len(w), len(s))
for x, t in zip(w, s): x["w"] = t
# word edges at a pause sit where the sound really starts and stops (silencedetect, -38 dB, 0.08 s)
k = next(i for i, x in enumerate(w) if "Want" in x["w"])
w[k]["s"] = 25.09
for a, b in json.load(open(os.path.join(H, "silences.json"))):
    if 24.2 < a < 25: continue
    n = min(range(1, len(w)), key=lambda i: abs(w[i]["s"] - b))
    if abs(w[n]["s"] - b) < .3: w[n]["s"] = b; w[n - 1]["e"] = a
w[k - 1]["e"] = 24.297; w.insert(k, dict(w="Ha!", s=24.54, e=25.04))  # the laugh is a word, so its pause is not cut away and it gets a caption
for a, b in zip(w, w[1:]): a["e"] = min(max(a["e"], a["s"] + .06), b["s"])
for x in w: x["s"] = round(x["s"], 3); x["e"] = round(x["e"], 3)
json.dump(w, open(os.path.join(H, "words.json"), "w"), indent=0)
print(len(w), "words", round(w[-1]["e"], 2), "s")
