# Whisper's words.json -> the script's words. Whisper skipped line 14 ("It's the soup! The soup is the key!") and misheard three words.
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(H, "words.json"); w = json.load(open(f))
p = re.search(r"```\n(.*?)\n```", open(os.path.join(H, "..", "SCRIPT.md")).read(), re.S).group(1); s = re.sub(r"\[.*?\]\s*", "", p).split()
i = next(k for k, x in enumerate(w) if x["w"] == "So" and 37 < x["s"] < 37.5); w[i]["s"] = 39.38
key = [("It's", 37.18, 37.36), ("the", 37.36, 37.48), ("soup!", 37.48, 37.8), ("The", 38.08, 38.16), ("soup", 38.16, 38.44), ("is", 38.44, 38.6), ("the", 38.6, 38.7), ("key!", 38.7, 39.0)]
w[i:i] = [{"w": a, "s": b, "e": c} for a, b, c in key]; k = next(k for k, x in enumerate(w) if x["w"].startswith("Too")); w[k]["s"] = 10.813; w[k]["e"] = 10.95; w[k + 1]["s"] = 10.95; w[0]["s"] = 0.367
assert len(w) == len(s), (len(w), len(s))
for x, t in zip(w, s): x["w"] = t
# word edges at a pause sit where the sound really starts and stops (ffmpeg silencedetect, -38 dB)
sil = json.load(open(os.path.join(H, "silences.json")))
w[k]["s"] = 10.813
for a, b in sil:
    if 9.9 < a < 10.7: continue  # round the laugh
    n = min(range(len(w)), key=lambda k: abs(w[k]["s"] - b))
    if n and abs(w[n]["s"] - b) < .3: w[n]["s"] = round(b, 3); w[n - 1]["e"] = round(a, 3)
w[k - 1]["e"] = 9.96; w.insert(k, {"w": "Ha!", "s": 10.155, "e": 10.553})  # the laugh before "Too easy": a word, so its pause is not cut away and it gets a caption
for a, b in zip(w, w[1:]): a["e"] = min(max(a["e"], a["s"] + .06), b["s"])
json.dump(w, open(f, "w"), indent=0)
