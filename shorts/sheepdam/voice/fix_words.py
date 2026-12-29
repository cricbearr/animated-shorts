# Hand fixes on Whisper's words for this take: the stretch it skipped (28-41 s, transcribed on its own into words_mid.json), script spelling, word edges snapped to the real silences.
import json, os, re, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(D, "words_raw.json"))); M = json.load(open(os.path.join(D, "words_mid.json")))
A = [w for w in R if w["e"] <= 28.0 and w["s"] < 27.9]; C = [w for w in R if w["s"] >= 41.6 and w["w"].strip() and w["s"] < 49.95 or w["s"] > 50.2]
W = A + [w for w in M if 28.0 < w["s"] < 41.3] + sorted(C, key=lambda w: w["s"])
text = open(os.path.join(D, "..", "SCRIPT.md")).read().split("## Lines")[1].split("## ElevenLabs")[0]
S = [w for l in re.findall(r"^\d+\. (.*)$", text, re.M) for w in re.sub(r"\[.*?\]", "", l).split()]
out = []
for w in W:
    if w["w"] == "500": m = w["s"] + 0.4 * (w["e"] - w["s"]); out += [dict(w, e=round(m, 3)), dict(w, s=round(m, 3))]
    else: out.append(dict(w))
n = lambda x: re.sub(r"[^a-z']", "", x.lower())
print(len(out), len(S))
for a, b in zip(out, S):
    if n(a["w"]) != n(b): print("check", a["w"], b, a["s"])
assert len(out) == len(S)
for a, b in zip(out, S): a["w"] = b
for x, y in zip(out, out[1:]):   # 13.85-14.1 is the engineer's laugh, not the word "I"
    if x["w"] == '"I' and y["w"] == "built": x["s"], x["e"], y["s"] = 14.43, 14.6, 14.61
w = wave.open(os.path.join(D, "voice_raw.wav")); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
h = 0.01; k = int(h * sr); q = 20 * np.log10(np.sqrt(np.mean(a[: len(a) // k * k].reshape(-1, k) ** 2, axis=1)) + 1e-6) < -40
sil = []; i = 0
while i < len(q):
    j = i
    while j < len(q) and q[j]: j += 1
    if j - i >= 9: sil.append((i * h, j * h))
    i = max(j, i + 1)
for x, y in zip(out, out[1:]):
    for s0, s1 in sil:
        if x["s"] + 0.1 < s0 and s0 < y["s"] + 0.14 and s1 > x["e"] - 0.07 and s1 < y["e"]:
            x["e"] = round(max(s0, x["s"] + 0.08), 3)
            if y["w"] != '"I': y["s"] = round(s1, 3)
            break
json.dump(out, open(os.path.join(D, "words.json"), "w"), indent=0)
