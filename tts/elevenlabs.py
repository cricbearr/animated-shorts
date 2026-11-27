"""ElevenLabs voiceover (replaces sarvam.py from the beer-flood short on). Needs ELEVENLABS_API_KEY in the environment.

Voices:    python3 elevenlabs.py voices
Samples:   python3 elevenlabs.py sample <outDir> "<text>" <voiceId> [<voiceId> ...]
Episode:   python3 elevenlabs.py episode <segments.json> <audioOutDir> <timing.json> <voiceId> <audioPrefix> [speed] [stability]

Each segment becomes segNN.wav (44.1 kHz mono, via ffmpeg) plus segNN.words.json: word start/end times from the
API's character alignment (with-timestamps endpoint), so no speech-to-text pass is needed.
timing.json gets voiceSeconds (+0.45 s pause) like sarvam.py.
"""
import base64, json, os, subprocess, sys, time, urllib.request, urllib.error, wave

API = "https://api.elevenlabs.io/v1"
KEY = os.environ["ELEVENLABS_API_KEY"]
MODEL = os.environ.get("ELEVEN_MODEL", "eleven_multilingual_v2")
PAUSE = 0.45


def call(path, body=None):
    for attempt in range(4):
        try:
            req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None,
                                         headers={"xi-api-key": KEY, "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="ignore")[:400]
            if e.code in (429, 500, 503) and attempt < 3:
                time.sleep(3 * (attempt + 1)); continue
            raise SystemExit(f"ElevenLabs error {e.code}: {msg}")


def tts(text, voice, speed=1.0, stability=0.6, prev=None, nxt=None):
    body = {"text": text, "model_id": MODEL,
            "voice_settings": {"stability": stability, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True, "speed": speed}}
    if prev: body["previous_text"] = prev
    if nxt: body["next_text"] = nxt
    d = call(f"/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128", body)
    return base64.b64decode(d["audio_base64"]), d.get("alignment") or d.get("normalized_alignment")


def words_of(al):
    """character alignment -> [{w, s, e}]"""
    out, cur, s0, e0 = [], "", None, None
    for ch, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur: out.append({"w": cur, "s": round(s0, 3), "e": round(e0, 3)})
            cur, s0 = "", None
            continue
        if s0 is None: s0 = a
        cur += ch; e0 = b
    if cur: out.append({"w": cur, "s": round(s0, 3), "e": round(e0, 3)})
    return out


def to_wav(mp3, path):
    tmp = path + ".mp3"
    open(tmp, "wb").write(mp3)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-ar", "44100", path], check=True)
    os.remove(tmp)


def wav_seconds(path):
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "voices":
        for v in call("/voices")["voices"]:
            L = v.get("labels", {})
            print(v["voice_id"], "|", v["name"], "|", v.get("category"), "|", L.get("gender"), L.get("accent"), L.get("age"), L.get("descriptive") or L.get("description"), L.get("use_case"))
    elif mode == "sample":
        out, text, voices = sys.argv[2], sys.argv[3], sys.argv[4:]
        os.makedirs(out, exist_ok=True)
        for v in voices:
            mp3, _ = tts(text, v)
            p = os.path.join(out, f"eleven_{v}.wav"); to_wav(mp3, p)
            print("OK", v, round(wav_seconds(p), 2), "s")
    elif mode == "episode":
        seg_path, out, timing_path, voice, prefix = sys.argv[2:7]
        speed = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0
        stab = float(sys.argv[8]) if len(sys.argv) > 8 else 0.6
        os.makedirs(out, exist_ok=True)
        segs = json.load(open(seg_path))
        timing, chars = [], 0
        for i, s in enumerate(segs):
            text = s.get("say", s["text"])
            chars += len(text)
            prev = " ".join(x.get("say", x["text"]) for x in segs[max(0, i - 2):i]) or None
            nxt = segs[i + 1].get("say", segs[i + 1]["text"]) if i + 1 < len(segs) else None
            mp3, al = tts(text, voice, speed, stab, prev, nxt)
            name = f"seg{s['id']:02d}.wav"
            p = os.path.join(out, name); to_wav(mp3, p)
            if al: json.dump(words_of(al), open(os.path.join(out, f"seg{s['id']:02d}.words.json"), "w"))
            sec = wav_seconds(p)
            timing.append({"id": s["id"], "audio": f"{prefix}/{name}", "voiceSeconds": round(sec, 3), "seconds": round(sec + PAUSE, 3)})
            print("SEG", s["id"], round(sec, 2))
        json.dump(timing, open(timing_path, "w"), indent=1)
        print("TOTAL", round(sum(t["seconds"] for t in timing) / 60, 2), "min,", chars, "characters")
