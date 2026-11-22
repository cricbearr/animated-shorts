"""Sarvam Bulbul v3 voiceover. Needs SARVAM_API_KEY in the environment.

Samples:   python3 sarvam.py sample <outDir> "<text>" voice1 voice2 ...
Episode:   python3 sarvam.py episode <segments.json> <audioOutDir> <timing.json> <voice> <audioPrefix> [pace] [temperature]

Each segment becomes one WAV; timing.json gets voiceSeconds (+0.45 s pause) for the video composer.
"""
import base64, json, os, sys, time, urllib.request, wave

API = "https://api.sarvam.ai/text-to-speech"
KEY = os.environ["SARVAM_API_KEY"]
RATE = 44100
PAUSE = 0.45


def tts(text, speaker, pace=1.0, temperature=0.6):
    body = json.dumps({"text": text, "language_code": "en-IN", "model": "bulbul:v3", "speaker": speaker,
                       "pace": pace, "temperature": temperature, "speech_sample_rate": RATE}).encode()
    for attempt in range(4):
        try:
            req = urllib.request.Request(API, data=body, headers={"api-subscription-key": KEY, "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=120) as r:
                return base64.b64decode(json.load(r)["audios"][0])
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="ignore")[:300]
            if e.code in (429, 500, 503) and attempt < 3:
                time.sleep(2 * (attempt + 1)); continue
            raise SystemExit(f"Sarvam error {e.code}: {msg}")


def wav_seconds(path):
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "sample":
        out, text, voices = sys.argv[2], sys.argv[3], sys.argv[4:]
        os.makedirs(out, exist_ok=True)
        for v in voices:
            p = os.path.join(out, f"sarvam_{v}.wav")
            open(p, "wb").write(tts(text, v))
            print("OK", v, round(wav_seconds(p), 2), "s")
    elif mode == "episode":
        seg_path, out, timing_path, voice, prefix = sys.argv[2:7]
        pace = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0
        temp = float(sys.argv[8]) if len(sys.argv) > 8 else 0.6
        os.makedirs(out, exist_ok=True)
        timing, chars = [], 0
        for s in json.load(open(seg_path)):
            text = s.get("say", s["text"])
            chars += len(text)
            name = f"seg{s['id']:02d}.wav"
            p = os.path.join(out, name)
            open(p, "wb").write(tts(text, voice, pace, temp))
            sec = wav_seconds(p)
            timing.append({"id": s["id"], "audio": f"{prefix}/{name}", "voiceSeconds": round(sec, 3), "seconds": round(sec + PAUSE, 3)})
            print("SEG", s["id"], round(sec, 2))
        json.dump(timing, open(timing_path, "w"), indent=1)
        print("TOTAL", round(sum(t["seconds"] for t in timing) / 60, 2), "min,", chars, "characters")
