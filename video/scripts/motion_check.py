#!/usr/bin/env python3
"""Motion gate for a rendered draft (or any mp4): is the picture always moving, and how often does it hard-cut?

  python3 video/scripts/motion_check.py <draft.mp4> [--json out.json]

Method (the same one used for the 2026-12-08 check, skill/RETENTION.md): one frame every 0.25 s, area-averaged down
to 36x64 grey; "change" = mean absolute difference between neighbouring samples (0-255).
  near-static step = change < 8     frozen run = change < 6 for 1 s or more
  hard cut = change >= 35 and more than 3x the calmer neighbouring step
Measured on the 720p uploads:
  reference railroad short (65 s): 11 % near-static, median change 21, 12 hard cuts (0.18 /s), 0 frozen runs
  our Eiffel short (49 s):         55 % near-static, median change  7, 38 hard cuts (0.77 /s), 5 frozen runs
Gates: near-static <= 25 %, median change >= 14, hard cuts <= 1 per 3 s, no frozen run.
A draft at --scale 0.5 measures the same as the final (frames are shrunk to 36x64 anyway).
Exit code 1 if a gate fails -> turn cuts into camera travel and add motion to the listed holds before the draft goes out.
"""
import json
import subprocess
import sys

import numpy as np

W, H, STEP = 36, 64, 0.25
STATIC, FROZEN, CUT, RATIO = 8, 6, 35, 3.0


def samples(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={1 / STEP},scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
    return (f[..., 0] * 3 + f[..., 1] * 6 + f[..., 2]) / 10


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    g = samples(args[0])
    if len(g) < 8:
        sys.exit("motion_check: could not read at least 2 s of video from " + args[0])
    d = np.abs(g[1:] - g[:-1]).mean(axis=(1, 2))
    n, dur = len(d), len(d) * STEP

    cuts = []
    for i in range(n):
        prev = d[i - 1] if i > 0 else d[min(i + 1, n - 1)]
        nxt = d[i + 1] if i < n - 1 else d[i - 1]
        if d[i] >= CUT and d[i] > RATIO * max(1.0, min(prev, nxt)):
            cuts.append(i)
    static, frozen = d < STATIC, d < FROZEN
    runs, i = [], 0  # frozen runs of 1 s or more (4+ steps in a row)
    while i < n:
        if frozen[i]:
            j = i
            while j < n and frozen[j]:
                j += 1
            if j - i >= 4:
                runs.append((i * STEP, j * STEP))
            i = j
        else:
            i += 1

    share, med, rate = float(static.mean()), float(np.median(d)), len(cuts) / dur
    checks = [
        ("near-static steps <= 25 %", share <= 0.25, f"{share * 100:.0f} %"),
        ("median change >= 14", med >= 14, f"{med:.0f}"),
        ("hard cuts <= 1 per 3 s", rate <= 1 / 3, f"{len(cuts)} in {dur:.0f} s ({rate:.2f} /s)"),
        ("no frozen run >= 1 s", not runs, f"{len(runs)}"),
    ]
    ok = True
    for name, good, val in checks:
        ok &= good
        print(f"{'PASS' if good else 'FAIL'}  {name:28s} {val}")
    if runs:
        print("\nfrozen runs (add a push-in, an orbit or character/prop motion):")
        for a, b in runs:
            print(f"  {a:6.2f}-{b:6.2f} s")
    if cuts:
        print("\nhard cuts at (s): " + " ".join(f"{(i + 1) * STEP:.2f}" for i in cuts))
    if "--json" in sys.argv:
        out = sys.argv[sys.argv.index("--json") + 1]
        json.dump({"duration": dur, "static_share": share, "median_change": med, "hard_cuts": [(i + 1) * STEP for i in cuts],
                   "frozen_runs": runs, "change": [round(float(x), 1) for x in d]}, open(out, "w"))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
