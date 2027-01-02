# The documented last resort (RETENTION.md 3: atempo up to 1.08): 1.06, after tighten_gaps.py. Keeps the 0.3 s lead; the word times are divided by 1.06.
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); K = 1.06
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{H}/voice.wav", "-af", f"atempo={K},adelay={round(300 - 300 / K)}:all=1", "-c:a", "pcm_s16le", f"{H}/v2.wav"], check=True); os.replace(f"{H}/v2.wav", f"{H}/voice.wav")
w = json.load(open(f"{H}/words.json")); o = 0.3 - 0.3 / K
json.dump([dict(x, s=round(x["s"] / K + o, 3), e=round(x["e"] / K + o, 3)) for x in w], open(f"{H}/words.json", "w"), indent=0)
