#!/usr/bin/env python3
"""Shorten every pause in the owner's take so the narration runs continuously (skill/RETENTION.md: the reference has
0-3 gaps over 0.4 s per short; ours had 17-25).

  python3 tts/tighten_gaps.py <name> [--max 0.28] [--keep "word1,word2"]

Reads  shorts/<name>/voice/voice.wav + voice/words.json (hand-fixed Whisper times)
Writes shorts/<name>/voice/voice.wav (tightened; the original is kept as voice_untight.wav)
       shorts/<name>/voice/words.json (shifted; original kept as words_untight.json)
- Every gap between two words longer than --max (default 0.28 s) is cut down to --max, from the middle of the gap,
  with a 12 ms equal-power crossfade, so breaths and room tone at the edges stay natural.
- --keep lists words AFTER which the gap is left alone (one deliberate beat, e.g. before the punchline; max one or two).
- The 0.3 s lead and 1.7 s tail (CLAUDE.md) are re-applied.
Run pace_check.py afterwards; then seg_starts.json / beats.py / make_captions.py use the new words.json.
"""
import json
import os
import shutil
import sys
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(path):
    w = wave.open(path)
    sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
    a = np.frombuffer(w.readframes(w.getnframes()), {2: np.int16, 4: np.int32}[sw]).astype(np.float64)
    a = a.reshape(-1, ch) / (32768.0 if sw == 2 else 2147483648.0)
    return a, sr, sw


def write(path, a, sr, sw):
    scale = 32767.0 if sw == 2 else 2147483647.0
    data = (np.clip(a, -1, 1) * scale).astype(np.int16 if sw == 2 else np.int32)
    w = wave.open(path, "wb")
    w.setnchannels(a.shape[1]); w.setsampwidth(sw); w.setframerate(sr)
    w.writeframes(data.tobytes()); w.close()


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    name = sys.argv[1]
    mx, keep = 0.28, set()
    args = sys.argv[2:]
    for i, a in enumerate(args):
        if a == "--max": mx = float(args[i + 1])
        if a == "--keep": keep = {k.strip().lower() for k in args[i + 1].split(",")}
    vdir = os.path.join(ROOT, "shorts", name, "voice")
    wav, wj = os.path.join(vdir, "voice.wav"), os.path.join(vdir, "words.json")
    src_wav, src_wj = os.path.join(vdir, "voice_untight.wav"), os.path.join(vdir, "words_untight.json")
    if not os.path.exists(src_wav): shutil.copy(wav, src_wav)
    if not os.path.exists(src_wj): shutil.copy(wj, src_wj)
    a, sr, sw = read(src_wav)
    words = json.load(open(src_wj))
    xf = int(0.012 * sr)
    # cut list in seconds: (cut_from, cut_to) inside each long gap
    cuts = []
    for i in range(len(words) - 1):
        e, s = float(words[i]["e"]), float(words[i + 1]["s"])
        tag = "".join(c for c in str(words[i]["w"]).lower() if c.isalnum() or c == "'")
        if s - e > mx and tag not in keep:
            mid = (e + s) / 2
            cuts.append((mid - (s - e - mx) / 2, mid + (s - e - mx) / 2))
    # lead / tail
    lead_cut = max(0.0, float(words[0]["s"]) - 0.3)
    pieces, shift_at = [], []
    pos = int(lead_cut * sr)
    removed = lead_cut
    shift_at.append((0.0, lead_cut))
    for c0, c1 in cuts:
        i0, i1 = int(c0 * sr), int(c1 * sr)
        pieces.append(a[pos:i0 + xf])
        pos = i1
        removed += (i1 - i0) / sr
        shift_at.append((c1, removed))
    end = min(len(a), int((float(words[-1]["e"]) + 1.7) * sr))
    pieces.append(a[pos:end])
    # equal-power crossfades at the joins
    out = pieces[0]
    t = np.linspace(0, np.pi / 2, xf)[:, None]
    for p in pieces[1:]:
        if len(out) >= xf and len(p) >= xf:
            mixed = out[-xf:] * np.cos(t) + p[:xf] * np.sin(t)
            out = np.concatenate([out[:-xf], mixed, p[xf:]])
        else:
            out = np.concatenate([out, p])
    pad = int((float(words[-1]["e"]) + 1.7 - removed) * sr) - len(out)
    if pad > 0: out = np.concatenate([out, np.zeros((pad, out.shape[1]))])
    write(wav, out, sr, sw)

    def shift(t):
        r = 0.0
        for at, rem in shift_at:
            if t >= at - 1e-9: r = rem
        return round(t - r, 3)

    nw = [dict(w, s=shift(float(w["s"])), e=shift(float(w["e"]))) for w in words]
    json.dump(nw, open(wj, "w"), indent=0)
    print(f"{len(cuts)} gaps cut to {mx:.2f} s; {len(a) / sr:.2f} s -> {len(out) / sr:.2f} s. Now: python3 video/scripts/pace_check.py {name}")


if __name__ == "__main__":
    main()
