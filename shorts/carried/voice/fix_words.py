# Whisper skipped 22-40 s of the whole take, so it heard the take in four pieces (voice/whisper/p<start>.json): put them on one clock, take the spelling of the script, and move word edges
# beside a pause to where the sound really starts and stops (ffmpeg silencedetect, -38 dB, 0.08 s). Writes voice.wav (0.3 s lead, 1.7 s tail) and words.json.
import json, os, re, subprocess, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); LEAD, TAIL = 0.3, 1.7
w = []
for o in ("0", "21", "30.9", "40.4"): w += [dict(w=x["w"], s=x["s"] + float(o), e=x["e"] + float(o)) for x in json.load(open(f"{H}/whisper/p{o}.json"))]
t = open(f"{H}/../SCRIPT.md").read(); s = re.sub(r"\[.*?\]\s*", "", re.findall(r"```\n(.*?)\n```", t, re.S)[0]).split()
n = lambda q: re.sub(r"\W", "", q.lower())
for i, (a, b) in enumerate(zip(w, s)):
    if n(a["w"]) != n(b): print("heard", i, a["w"], "->", b)
assert len(w) == len(s), (len(w), len(s))
for x, q in zip(w, s): x["w"] = q
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{H}/take.mp3", "-af", "silencedetect=-38dB:d=0.08", "-f", "null", "-"], capture_output=True, text=True).stderr
v = [float(q) for q in re.findall(r"silence_(?:start|end): (-?[0-9.]+)", log)]; end = None
for a, b in zip(v[::2], v[1::2]):
    if a > w[-1]["s"] + .1: end = a; continue
    k = min(range(1, len(w)), key=lambda i: abs(w[i]["s"] - b))
    if abs(w[k]["s"] - b) < (.3 if b - a > .15 else .12):  # a short silence is a stop inside a word unless it sits right on an edge
        w[k]["s"] = b; w[k - 1]["e"] = a
w[-1]["e"] = end or w[-1]["e"]
for a, b in zip(w, w[1:]): a["e"] = min(max(a["e"], a["s"] + .06), b["s"])
pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{H}/take.mp3", "-ac", "1", "-ar", "44100", "-f", "s16le", "-"], capture_output=True).stdout, np.int16)
z = lambda q: np.zeros(int(q * 44100), np.int16); first = max(0, w[0]["s"])
out = np.concatenate([z(LEAD), pcm[int(first * 44100):int((w[-1]["e"] + .12) * 44100)], z(TAIL - .12)])
f = wave.open(f"{H}/voice.wav", "w"); f.setnchannels(1); f.setsampwidth(2); f.setframerate(44100); f.writeframes(out.tobytes()); f.close()
for x in w: x["s"] = round(x["s"] - first + LEAD, 3); x["e"] = round(x["e"] - first + LEAD, 3)
json.dump(w, open(f"{H}/words.json", "w"), indent=0); print(len(w), "words,", w[-1]["e"], "s")
