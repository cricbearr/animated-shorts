#!/usr/bin/env python3
"""Pace gate for a voice take, run right after words.json is hand-fixed and BEFORE any picture work.

  python3 video/scripts/pace_check.py <name>

Targets measured on the reference channel's 10 most-viewed shorts (skill/RETENTION.md):
  length 42-55 s of speech (target 45-55 s; up to 65 s with --story, RETENTION.md §0/§1c), 3.4-4.2 words/s, at most 3 gaps over 0.4 s, no gap over 0.7 s, first word by 0.4 s.
Our first five shorts measured 67-85 s, 2.6-3.0 words/s and 17-25 gaps over 0.4 s.
Exit code 1 if any hard target fails -> ask the owner for a faster take (or trim the script) before building shots.
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


MAXLEN = 55


def main():
    global MAXLEN
    if "--story" in sys.argv:
        sys.argv.remove("--story")
        MAXLEN = 65
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    path = sys.argv[1]
    if not path.endswith(".json"):
        path = os.path.join(ROOT, "shorts", path, "voice", "words.json")
    w = [x for x in json.load(open(path)) if str(x["w"]).strip()]
    s0, e1 = float(w[0]["s"]), float(w[-1]["e"])
    dur = e1 - s0
    wps = len(w) / dur
    gaps = [(float(w[i + 1]["s"]) - float(w[i]["e"]), w[i]["w"], w[i + 1]["w"], float(w[i]["e"])) for i in range(len(w) - 1)]
    long_gaps = [g for g in gaps if g[0] > 0.4]
    checks = [
        (f"speech length 42-{MAXLEN} s", 42 <= dur <= MAXLEN, f"{dur:.1f} s"),
        ("words/s 3.4-4.2", 3.4 <= wps <= 4.2, f"{wps:.2f}"),
        ("gaps > 0.4 s: max 3", len(long_gaps) <= 3, f"{len(long_gaps)}"),
        ("longest gap <= 0.7 s", max(g[0] for g in gaps) <= 0.7, f"{max(g[0] for g in gaps):.2f} s"),
        ("first word by 0.4 s", s0 <= 0.4, f"{s0:.2f} s"),
    ]
    ok = True
    for name, good, val in checks:
        ok &= good
        print(f"{'PASS' if good else 'FAIL'}  {name:24s} {val}")
    if long_gaps:
        print("\nlong gaps (cut them in the edit or ask for a re-take):")
        for g in sorted(long_gaps, reverse=True)[:12]:
            print(f"  {g[0]:.2f} s at {g[3]:6.2f} s  '{g[1]}' -> '{g[2]}'")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
