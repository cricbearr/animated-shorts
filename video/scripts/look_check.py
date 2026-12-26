#!/usr/bin/env python3
"""Look gate for a rendered draft (or any mp4): is the picture bright, and is darkness kept to the night scenes?

  python3 video/scripts/look_check.py <draft.mp4> [--night 28.8-42.6,47-56.2] [--json out.json]

--night lists the scenes the script sets in the evening, at night or in the dark (seconds). They are meant to be dark (owner,
2026-12-26), so they are left out of both gates and never flagged. Only darkness that nobody planned is a fault.

Method (the one used for the 2026-12-13 check, skill/RETENTION.md): one frame every 0.5 s, area-averaged down to
36x64 RGB. brightness = mean of R, G, B over the frame (0-255); a "dark sample" has brightness < 110;
a "cool sample" has mean B - mean R > 25 (blue or violet cast).
Measured:
  reference burglar short (58 s): brightness 144, dark 20 % (only the scenes the story sets at night), cool 26 %
  our sticks / claps / socks uploads: brightness 108 / 92 / 94
  bread draft 1 (52 s): brightness 124, dark 31 %; its first 17 s (the `night` preset) 102 and 88 % dark
Gates, on everything outside --night: mean brightness >= 130, dark samples <= 30 %.
The 6 s windows are printed so a dark stretch can be matched to its shots: a dark window is fine only where the
script says night (RETENTION.md 4f). A draft at --scale 0.5 measures the same as the final.
Exit code 1 if a gate fails -> switch day scenes to the `day` preset, lift the night key, and remove grade tint
and vignette before the draft goes out.
"""
import json
import subprocess
import sys

import numpy as np

W, H, STEP, WIN = 36, 64, 0.5, 6.0
DARK, COOL = 110, 25
MIN_BRIGHT, MAX_DARK = 130, 0.30


def samples(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={1 / STEP},scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H * W, 3).astype(np.float32).mean(axis=1)  # mean RGB per sample


def main():
    night = []
    if "--night" in sys.argv:
        night = [tuple(float(x) for x in r.split("-")) for r in sys.argv[sys.argv.index("--night") + 1].split(",")]
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    rgb = samples(args[0])
    if len(rgb) < 4:
        sys.exit("look_check: could not read at least 2 s of video from " + args[0])
    bright = rgb.mean(axis=1)
    cool = (rgb[:, 2] - rgb[:, 0]) > COOL
    dark = bright < DARK

    planned = np.array([any(a <= i * STEP < b for a, b in night) for i in range(len(bright))])
    if planned.all():
        sys.exit("look_check: the whole video is planned night, nothing to judge")
    mean_b, dark_share, cool_share = float(bright[~planned].mean()), float(dark[~planned].mean()), float(cool.mean())
    checks = [
        (f"mean brightness >= {MIN_BRIGHT}", mean_b >= MIN_BRIGHT, f"{mean_b:.0f}"),
        (f"dark samples <= {MAX_DARK * 100:.0f} %", dark_share <= MAX_DARK, f"{dark_share * 100:.0f} %"),
    ]
    ok = True
    for name, good, val in checks:
        ok &= good
        print(f"{'PASS' if good else 'FAIL'}  {name:28s} {val}")
    print(f"info  cool-cast samples            {cool_share * 100:.0f} %  (reference 26 %, all night scenes)")

    per = int(WIN / STEP)
    windows = []
    print("\n6 s windows (brightness, dark %, cool %); planned night is never flagged:")
    for i in range(0, len(bright), per):
        b, d, c = bright[i:i + per], dark[i:i + per], cool[i:i + per]
        a, e = i * STEP, min(len(bright), i + per) * STEP
        pl = planned[i:i + per]
        flag = "  <- dark, not planned" if (d & ~pl).mean() > 0.5 else "  night, as planned" if pl.mean() > 0.5 else ""
        print(f"  {a:5.1f}-{e:5.1f} s   {b.mean():4.0f}   {d.mean() * 100:3.0f} %   {c.mean() * 100:3.0f} %{flag}")
        windows.append({"from": a, "to": e, "brightness": round(float(b.mean()), 1), "dark": round(float(d.mean()), 3), "cool": round(float(c.mean()), 3)})

    if "--json" in sys.argv:
        out = sys.argv[sys.argv.index("--json") + 1]
        with open(out, "w") as fh:
            json.dump({"brightness": round(mean_b, 1), "dark": round(dark_share, 3), "cool": round(cool_share, 3), "pass": bool(ok), "windows": windows}, fh, indent=1)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
