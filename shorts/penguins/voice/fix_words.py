# Hand fixes on Whisper's words for this take: script spelling ("two hundred"), the laugh before "Three", word edges snapped to the real silences.
import json, os, re, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(D, "words_raw.json")))
text = open(os.path.join(D, "..", "SCRIPT.md")).read().split("## Lines")[1].split("## ElevenLabs")[0]
S = [w for l in re.findall(r"^\d+\. (.*)$", text, re.M) for w in re.sub(r"\[.*?\]", "", l).split()]
out = []
for w in W:
    if re.sub(r"\D", "", w["w"]) == "200":
        m = w["s"] + 0.38 * (w["e"] - w["s"]); out += [dict(w, w="two", e=round(m, 3)), dict(w, w="hundred", s=round(m, 3))]
    else: out.append(dict(w))
assert len(out) == len(S), (len(out), len(S))
n = lambda x: re.sub(r"[^a-z']", "", x.lower())
for a, b in zip(out, S):
    if n(a["w"]) != n(b): print("check", a["w"], b)
    a["w"] = b
for w in out:
    if w["w"] == '"Three': w["s"] = 31.2   # 30.30-30.95 is the warden's laugh
w = wave.open(os.path.join(D, "voice_raw.wav")); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
h = 0.01; k = int(h * sr); q = 20 * np.log10(np.sqrt(np.mean(a[: len(a) // k * k].reshape(-1, k) ** 2, axis=1)) + 1e-6) < -42
sil = []; i = 0
while i < len(q):
    j = i
    while j < len(q) and q[j]: j += 1
    if j - i >= 10: sil.append((i * h, j * h))
    i = max(j, i + 1)
for x, y in zip(out, out[1:]):
    for s0, s1 in sil:
        if x["s"] + 0.1 < s0 and s0 < y["s"] + 0.12 and s1 > x["e"] - 0.05 and s1 < y["e"]:
            x["e"] = round(max(s0, x["s"] + 0.08), 3)
            if y["w"] != '"Three': y["s"] = round(s1, 3)
            break
json.dump(out, open(os.path.join(D, "words.json"), "w"), indent=0)
