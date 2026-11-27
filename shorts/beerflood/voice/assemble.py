# Joins the voice segments (ElevenLabs or Sarvam) (segs/segNN.wav) into voice.wav with hand-picked pauses, writes seg_starts.json.
# Leading/trailing silence of each segment is trimmed first (Sarvam pads ~0-0.5 s).
# Usage: python3 assemble.py            (needs segs/ from tts/sarvam.py episode)
#        python3 assemble.py --estimate  (no audio: writes est_words.json from timing.json for a provisional cut)
import json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = 0.30
GAP = 0.34
# pause BEFORE segment id (seconds)
PAUSE = {2: 0.55, 3: 0.3, 4: 0.3, 9: 0.55, 10: 0.45, 12: 0.3, 14: 0.45, 15: 0.6, 16: 1.0, 18: 0.3, 19: 0.25, 20: 0.55}
TAIL = 1.7


def read(p):
    with wave.open(p) as w:
        sr, n, ch = w.getframerate(), w.getnframes(), w.getnchannels()
        x = np.frombuffer(w.readframes(n), np.int16).astype(np.float32) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    return x, sr


def trim(x, sr, thr=0.012, pad=0.04):
    idx = np.where(np.abs(x) > thr)[0]
    a = max(0, idx[0] - int(pad * sr)); b = min(len(x), idx[-1] + int(pad * sr))
    return x[a:b], a / sr


segs = json.load(open(os.path.join(HERE, "segments.json")))
if "--estimate" in sys.argv:
    # provisional word times: each segment's (pace 1.0 voiceSeconds / 1.35) spread over its words by length
    tim = {t["id"]: t["voiceSeconds"] / 1.35 for t in json.load(open(os.path.join(HERE, "timing.json")))}
    t, out, starts = LEAD, [], []
    for s in segs:
        t += PAUSE.get(s["id"], GAP) if s["id"] > 1 else 0
        starts.append(round(t, 3))
        words = s.get("say", s["text"]).split()
        L = sum(len(w) + 1 for w in words); d = tim[s["id"]] * 0.94
        x = t
        for w in words:
            dw = d * (len(w) + 1) / L
            out.append({"w": w, "s": round(x, 3), "e": round(x + dw * 0.9, 3)}); x += dw
        t += d
    json.dump(out, open(os.path.join(HERE, "est_words.json"), "w"), indent=0)
    json.dump(starts, open(os.path.join(HERE, "seg_starts.json"), "w"))
    print("estimate total", round(t + TAIL, 2), "s")
    sys.exit()

parts, starts, sr0, t, words = [], [], None, LEAD, []
for s in segs:
    x, sr = read(os.path.join(HERE, "segs", f"seg{s['id']:02d}.wav"))
    sr0 = sr0 or sr
    x, cut0 = trim(x, sr)
    if s["id"] > 1: t += PAUSE.get(s["id"], GAP)
    starts.append(round(t, 3)); parts.append((t, x))
    wp = os.path.join(HERE, "segs", f"seg{s['id']:02d}.words.json")  # ElevenLabs alignment, if present
    if os.path.exists(wp):
        for w in json.load(open(wp)): words.append({"w": w["w"], "s": round(t + w["s"] - cut0, 3), "e": round(t + w["e"] - cut0, 3)})
    t += len(x) / sr
total = t + TAIL
y = np.zeros(int(total * sr0) + 1, np.float32)
for t0, x in parts:
    i = int(round(t0 * sr0)); y[i:i + len(x)] += x
with wave.open(os.path.join(HERE, "voice.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr0)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump(starts, open(os.path.join(HERE, "seg_starts.json"), "w"))
if words: json.dump(words, open(os.path.join(HERE, "words.json"), "w"), indent=0)
print("voice.wav", round(total, 2), "s,", len(words), "words")
