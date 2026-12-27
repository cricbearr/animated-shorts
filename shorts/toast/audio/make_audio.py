# Sound for "He Eats Breakfast on a 10-Foot Table": the owner's voice take, an original score and synthesized SFX.
# One lazy breakfast tune (F major, plucked strings, vibes and a small tuba) that belongs to him and never hurries. The neighbour gets it a little faster and a little too sure of itself;
# every time a slice lands on the floor the band stops dead. While the last slice falls there is only a slow downward scale and air. It lands on the first full chord, and the next morning the tune is whole.
# No synthesized voices, laughs or crowd chatter. Times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`).
# Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit. Usage: node cuts.mjs && python3 make_audio.py
import os, sys, json
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, m2f, musicbox, triangle, cymbal, brass, pad, snare
from sfx_gen import whoosh, breeze, clink, bird_chirps, bubbles, creak, wood_crack, crickets, hammer_hit, stroll_step, boot

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 19)}
cues = []
def cue(t, name): cues.append((t, name))
v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav")); v = v.mean(0) if v.ndim > 1 else v; v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0); words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX
def addm(out, x, t):
    i = max(0, ns(t)); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += x[:n]
def thump(r, f=70, dur=0.35, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 1.8, f, len(t)))) * np.exp(-t / 0.09) + 0.5 * lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.025)) * k, 0.001, 0.05)
def rustle(dur, r, k=1.0, lo=1500, hi=7500):
    t = tt(dur); n = len(t); return fades(bp(r.standard_normal(n), lo, hi) * np.maximum(0, smooth_noise(n, r, 22)) ** 1.5 * np.sin(np.pi * t / dur) ** 0.5 * 0.8 * k, 0.02, 0.08)
def pop(k=1.0): t = tt(0.09); return fades(np.sin(phase(np.geomspace(380, 1150, len(t)))) * np.exp(-t / 0.03) * k, 0.001, 0.02)
def bonk(r, k=1.0):  # a hollow, comic knock: two wooden tones that drop, no crunch
    t = tt(0.3); y = np.sin(phase(np.geomspace(560, 330, len(t)))) * np.exp(-t / 0.055) + 0.6 * np.sin(phase(np.geomspace(1240, 820, len(t)))) * np.exp(-t / 0.03); addm(y, 0.5 * bp(r.standard_normal(ns(0.03)), 700, 3000), 0); return fades(y * k, 0.001, 0.05)
def boom(r, f=38, dur=1.6, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 2.4, f, len(t)))) * np.exp(-t / 0.42) + 0.7 * lp(r.standard_normal(len(t)), 320) * np.exp(-t / 0.3)) * k, 0.001, 0.2)

def splat(r, k=1.0, wet=1.0):  # butter first: a soft slap, a short squelch, a tiny suck of air
    t = tt(0.42); y = lp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.022) * 1.2 + np.sin(phase(np.geomspace(210, 85, len(t)))) * np.exp(-t / 0.05) * 0.9
    q = bp(r.standard_normal(len(t)), 500, 2600) * np.maximum(0, smooth_noise(len(t), r, 38)) * np.exp(-((t - 0.09) / 0.07) ** 2) * 1.1 * wet; return fades((y + q) * k, 0.001, 0.06)
def toastfall(r, k=1.0):  # a dry slice: two light woody knocks
    y = np.zeros(ns(0.4))
    for d, a, f in ((0, 1.0, 520), (0.15, 0.42, 610), (0.23, 0.2, 660)):
        t = tt(0.09); addm(y, (np.sin(phase(np.geomspace(f, f * 0.8, len(t)))) * np.exp(-t / 0.014) + 0.8 * bp(r.standard_normal(len(t)), 900, 4200) * np.exp(-t / 0.012)) * a, d)
    return fades(y * k, 0.001, 0.03)
def scrape(dur, r, k=1.0, lo=1800, hi=6500):  # a knife over crisp toast, or toast over a table top
    n = ns(dur); t = tt(dur)[:n]; c = np.zeros(n); i = r.integers(0, n, int(dur * 700)); c[i] = r.standard_normal(len(i)); return fades((bp(r.standard_normal(n), lo, hi) * 0.4 + bp(c, lo * 0.6, hi) * 1.6) * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.7 * (0.65 + 0.35 * smooth_noise(n, r, 26)) * k, 0.01, 0.04)
def flap(dur, r, k=1.0):  # small wings
    n = ns(dur); t = tt(dur)[:n]; return fades(bp(r.standard_normal(n), 500, 3200) * np.maximum(0, np.sin(2 * np.pi * 15 * t)) ** 2 * (1 - t / dur) * k, 0.005, 0.05)
def squeak(r, f=2100, dur=0.12, k=1.0): t = tt(dur); return fades(np.sin(phase(f * (1 + 0.12 * np.sin(np.pi * t / dur)))) * np.sin(np.pi * t / dur) * 0.6 * k, 0.005, 0.03)

sfx = np.zeros((2, N)); room = np.zeros((2, N)); hall = make_ir(1.7, 11)
def put(x, t, g_db=0.0, p=0.0, name=None, wet=False):
    x = np.asarray(x, float); place(room if wet else sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)
def bed(x, a, b, g_db, fin=0.15, fout=0.15, name=None):
    x = st(x)[:, : ns(fr(b) - fr(a))]; n = x.shape[1]; e = np.ones(n); fi, fo = min(ns(fin), n // 2), min(ns(fout), n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[n - fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
    if name: cue(fr(a), name)
D = lambda a, b: fr(b - a) + 0.5

NEW = L[17] - 3; bed(0.4 * breeze(D(0, NEW), rng(3), 0.7, 0.2, 1000) + 0.55 * st(bird_chirps(D(0, NEW), rng(4), 0.4)), 0, NEW, -25, 0.0, 0.1, "a garden in the morning: a light wind, a few birds"); bed(0.3 * breeze(D(NEW, TOTAL), rng(5), 0.6, 0.2, 1000) + 0.8 * st(bird_chirps(D(NEW, TOTAL), rng(6), 0.8, "blackbird")), NEW, TOTAL, -23, 0.05, 0.0, "the next morning: a blackbird")
for c in CUTS: put(whoosh(0.24, rng(c), 0.2, 400, 1800), fr(c) - 0.12, -33, 0.25 * ((c % 3) - 1))
# 1-2 breakfast, three metres up
for i, f in enumerate(range(2, L[3] - 14, 19)): put(scrape(0.3, rng(20 + i)), fr(f), -13, 0.05 * (-1) ** i, "the knife over crisp toast" if i == 0 else None)
WB = CJ["wobble"]; put(whoosh(0.7, rng(40), 0.5, 200, 1200), fr(SHOT["ladder"][0]), -17, -0.2)
for i, d in enumerate((-2, 5, 12, 19, 27)): put(creak(0.3 - 0.03 * i, rng(41 + i), 90 + 12 * i, 230 - 14 * i) * 0.8, fr(WB + d), -5 - 2.4 * i, 0.3 * (-1) ** i, "the ladder: creak, creak" if i == 0 else None); put(thump(rng(50 + i), 150, 0.12, 0.8), fr(WB + d + 3), -11 - 2.4 * i, 0.25 * (-1) ** i)
put(flap(0.9, rng(56), 1.0), fr(WB), -9, -0.4, "the robin leaves"); put(clink(rng(57), 1900, 0.1, 0.7), fr(WB + 8), -17, 0.3, "the mug rattles")
# 3-4 the window
OA, OB = CJ["open"]["a"], CJ["open"]["b"]; put(clink(rng(60), 1100, 0.07, 0.8), fr(OA - 2), -14, 0.4, "a window catch"); put(creak(0.55, rng(61), 180, 320) * 0.7, fr(OA), -10, 0.4, "the window swings open"); put(thump(rng(62), 130, 0.2, 0.9), fr(OB), -11, 0.4)
put(clink(rng(63), 2600, 0.12, 0.7), fr(at(3, 8)), -17, -0.2, "the knife stops")
# 5-6 down to the lawn
put(whoosh(1.5, rng(70), 0.55, 140, 1100, tail=0.35), fr(SHOT["lawn"][0]), -12, 0.2, "whoosh: down to the lawn")
for i in range(9): put(pluck(m2f(77 - 2 * i if i < 8 else 60), 0.5, rng(71 + i), 0.25, 0.7), fr(at(6, 9)) + 0.115 * i, -15, 0.6 * np.sin(i * 0.8), "nine small notes, one for every slice" if i == 0 else None)
put(whoosh(0.5, rng(82), 0.5, 200, 1200), fr(SHOT["pair"][0]), -20)
# 7-9 her toast
put(whoosh(0.8, rng(90), 0.5, 160, 1300, tail=0.3), fr(SHOT["goesin"][0]), -14, 0.1, "down the wall to the kitchen")
CA, CB = CJ["comes"]["a"], CJ["comes"]["b"]
for i, f in enumerate(range(CA, CB, 8)): put(stroll_step(rng(91 + i), 0.9), fr(f), -12, 0.4 - 0.1 * i, "slippers on tiles" if i == 0 else None)
SL = CJ["slip"]; put(scrape((SL["tip"] - SL["slide"]) / 30 + 0.2, rng(100), 0.9, 700, 3800), fr(SL["slide"]), -9, 0.15, "her toast slides"); put(whoosh(0.3, rng(101), 0.6, 500, 2400), fr(SL["gone"] - 1), -12, 0.25)
put(splat(rng(102), 1.5), fr(SL["land"]), 0, 0.1, "SPLAT"); [put(splat(rng(103 + i), 0.4, 0.4), fr(SL["land"]) + 0.2 + 0.09 * i, -12, 0.4 * (-1) ** i, "drops of butter" if i == 0 else None) for i in range(4)]
# 10-11 the dry slice
PN = CJ["pen"]; [put(pop(0.7), fr(PN["eyes"] + 3 + 8 * i), -13, 0.1 * (-1) ** i, "dot, dot" if i == 0 else None) for i in range(2)]; put(squeak(rng(110), 900, (PN["done"] - PN["smile"]) / 30, 1.0), fr(PN["smile"]), -17, 0.1, "one line for the smile")
DR = CJ["dry"]; put(scrape(0.35, rng(111), 0.8, 900, 4200), fr(DR["slide"]), -10, 0.1); put(whoosh(0.28, rng(112), 0.6, 500, 2400), fr(DR["land"] - 9), -13, 0.2); put(toastfall(rng(113), 1.5), fr(DR["land"]), 0, 0.1, "clack: flat on its face")
# 12 back at the window
BU = CJ["back"]["a"]; [put(stroll_step(rng(120 + i), 1.0), fr(BU - 7 + 2.4 * i), -10 - i, 0.4, "she runs up the stairs" if i == 0 else None) for i in range(5)]; put(pop(1.0), fr(BU + 5), -9, 0.35, "and pops up"); put(rustle(0.2, rng(126), 0.8, 900, 4500), fr(BU + 9), -14, 0.35)
put(clink(rng(127), 1500, 0.08, 0.5), fr(L[13] + 6), -18, 0.15, "the mug goes down")
# 13-14 the last slice
LS = CJ["last"]; put(clink(rng(130), 2400, 0.16, 0.8), fr(LS["set"] + 3), -14, 0.0, "off the plate"); put(toastfall(rng(131), 0.7), fr(LS["set"] + 29), -9, 0.2, "it is set down on the edge"); put(scrape((LS["go"] - LS["nudge"]) / 30, rng(132), 0.8, 700, 3600), fr(LS["nudge"]), -9, 0.25, "one tiny nudge, and it slides")
n = D(LS["go"], LS["hold"]); put(whoosh(n, rng(133), 0.6, 90, 700, tail=0.5), fr(LS["go"]), -9, 0.2, "air: it falls, slowly")
for i in range(7): put(whoosh(0.22, rng(134 + i), 0.5, 260, 900 + 60 * i), fr(LS["go"]) + 0.27 * i, -15, 0.2 * (-1) ** i, "it turns" if i == 0 else None)
# 15 half a turn, then the whole one
DM = CJ["demo"]; put(scrape(0.7, rng(150), 0.7, 700, 3600), fr(DM["slide"]), -11, 0.1)
for i in range(4): put(whoosh(0.2, rng(151 + i), 0.5, 320, 1500), fr(DM["go"] + i * (DM["land"] - DM["go"]) / 4), -13, 0.2, "an eighth of a turn each" if i == 0 else None)
put(splat(rng(156), 1.2), fr(DM["land"]), -3, 0.15, "splat: half a turn")
for i in range(6): put(whoosh(0.2, rng(160 + i), 0.5, 320, 1500 + 120 * i), fr(LS["again"] + 4 + i * (LS["land"] - LS["again"] - 6) / 6), -12 + 0.6 * i, 0.2 * (-1) ** i)
put(whoosh(1.9, rng(170), 0.85, 120, 1800, tail=0.1), fr(LS["again"] + 8), -9, 0.0, "all the way down")
put(toastfall(rng(171), 1.4), fr(LS["land"]), -1, 0.0, "it lands, butter up"); put(thump(rng(172), 95, 0.25, 1.0), fr(LS["land"]), -7); [put(glock(m2f(x), 0.6, rng(173 + i), 1.4), fr(LS["land"] + 9) + 0.06 * i, -13, 0.2 * (-1) ** i, "a glint" if i == 0 else None) for i, x in enumerate((89, 93, 96, 101))]
put(flap(0.45, rng(180), 1.0)[::-1].copy(), fr(LS["land"] + 6), -11, -0.3, "the robin is back"); [put(clink(rng(181 + i), 1500, 0.03, 0.6), fr(LS["land"] + 23 + 11 * i), -15, -0.1) for i in range(2)]
# 17-18 next morning
for i, f in enumerate(range(NEW + 4, L[18] - 8, 19)): put(scrape(0.28, rng(190 + i)), fr(f), -14, -0.3, "two knives over toast" if i == 0 else None); put(scrape(0.28, rng(200 + i), 0.9, 2100, 7000), fr(f + 9), -14, 0.3)
put(creak(0.3, rng(210), 90, 190) * 0.6, fr(at(17, 6)), -12, 0.3, "two ladders creak"); put(creak(0.26, rng(211), 110, 210) * 0.5, fr(at(17, 6) + 9), -14, -0.3); put(clink(rng(212), 1300, 0.22, 0.9), fr(at(18, 2) + 1), -10, 0.0, "the butter dish"); put(clink(rng(213), 1700, 0.18, 0.7), fr(at(18, 2) + 20), -13, 0.2)
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(97)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
BT = 60 / 104
# his tune: (beat, note, length), F major, a little swung. It strolls up, thinks about it and comes home
TUNE = [(0, 65, 1), (1, 69, 0.66), (1.66, 72, 0.34), (2, 74, 1), (3, 72, 1), (4, 70, 0.66), (4.66, 69, 0.34), (5, 67, 1), (6, 72, 1.5), (8, 65, 1), (9, 69, 0.66), (9.66, 72, 0.34), (10, 77, 1), (11, 74, 1), (12, 72, 0.66), (12.66, 70, 0.34), (13, 67, 0.66), (13.66, 64, 0.34), (14, 65, 1.6)]
CH = {"F": (41, (57, 60, 65)), "Bb": (46, (58, 62, 65)), "C": (36, (58, 60, 64)), "Dm": (38, (57, 62, 65)), "Gm": (43, (58, 62, 67))}
PROG = ["F", "Dm", "Gm", "C", "F", "Bb", "C", "F"]  # two beats each
def stroll(t0, t1, k=1.0, bt=BT, up=0, tuba=True, start=0):
    i, t = start, t0
    while t < t1 - 0.05:
        r, ch = CH[PROG[(i // 2) % 8]]
        if i % 2 == 0: mput(brass(m2f(r + up), 0.2, 0.5 * k, MR) if tuba else pluck(m2f(r + up), 0.7 * k, MR, 0.5, 0.3), t, 0.8, -0.12)
        else: [mput(pluck(m2f(c + up), 0.3 * k, MR, 0.3, 0.45), t, 1.0, 0.25) for c in ch]
        mput(brush(0.24 * k, MR, 0.2), t + 0.66 * bt, 0.55, 0.15); t += bt; i += 1
def tune(t0, t1, inst="pluck", k=1.0, up=0, bt=BT, notes=TUNE):
    for b, n, d in notes:
        t = t0 + b * bt
        if t < t1 - 0.05: mput({"pluck": lambda: pluck(m2f(n + up), 0.66 * k, MR, 0.9, 0.6), "vibes": lambda: vibes(m2f(n + up), 0.42 * k, MR, 1.0), "box": lambda: musicbox(m2f(n + 12 + up), 0.36 * k, MR, 1.4), "glock": lambda: glock(m2f(n + 12 + up), 0.3 * k, MR, 1.0), "brass": lambda: brass(m2f(n + up), max(0.13, d * bt * 0.75), 0.5 * k, MR, "horn")}[inst](), t, 1.0, 0.1)
def stab(t, notes, k=1.0): [mput(vibes(m2f(n), 0.42 * k, MR, 0.9, damp=0.3), t, 1.0, 0.2 * (-1) ** i) for i, n in enumerate(notes)]; mput(pluck(m2f(notes[0] - 12), 0.9 * k, MR, 0.6, 0.4), t)
stroll(0.02, fr(L[3]) - 0.12); tune(0.02, fr(L[3]) - 0.1, "vibes", 1.1); cue(0.0, "music: his breakfast tune, in no hurry")
stab(fr(OB), (58, 62, 67, 69), 0.8); stroll(fr(at(3, 5)), fr(L[4]) - 0.05, 0.55, BT, tuba=False); cue(fr(OB), "the tune stops for the neighbour")
[mput(pluck(m2f(n), 0.5, MR, 0.5, 0.5), fr(end(4, 4)) + 0.05 + 0.13 * i, 1.0, 0.2) for i, n in enumerate((69, 72, 75))]; [mput(pluck(m2f(n), 0.55, MR, 0.5, 0.5), fr(end(4)) + 0.02 + 0.13 * i, 1.0, -0.2) for i, n in enumerate((67, 65))]; cue(fr(end(4, 4)), "a small question, a smaller answer")
stroll(fr(L[5]), fr(at(6, 15)), 0.75, BT, start=4); tune(fr(L[5]) + 2 * BT, fr(at(6, 9)) - 0.05, "pluck", 1.0); cue(fr(L[5]), "strolling down to the lawn"); [mput(brass(m2f(n), 0.26, 0.55, MR), fr(at(6, 15)) + 0.36 * i, 0.9, -0.1) for i, n in enumerate((53, 51, 50, 48, 46))]; stab(fr(at(6, 19)), (46, 58, 61, 64), 0.8); cue(fr(at(6, 15)), "every single one: the tuba walks down")
HB = 60 / 122; stroll(fr(L[7]), fr(SL["tip"]), 0.85, HB, 2); tune(fr(L[7]), fr(at(8, 0)), "brass", 0.95, 2, HB); tune(fr(L[8]) + 0.2, fr(SL["tip"]) - 0.04, "vibes", 1.0, 2, HB); tune(fr(L[8]) + 0.2, fr(SL["tip"]) - 0.04, "glock", 0.7, 2, HB); cue(fr(L[7]), "her version: faster, higher, very pleased with itself")
cue(fr(SL["land"]), "the band stops dead"); [mput(brass(m2f(n), d, 0.5, MR), fr(at(9, 1)) + t0, 0.85) for n, t0, d in ((51, 0.05, 0.2), (50, 0.36, 0.2), (48, 0.67, 0.5))]
for i in range(12):
    t = fr(L[10]) + i * 0.27
    if t < fr(DR["land"]) - 0.35: mput(pluck(m2f([53, 60, 56, 63, 55, 61, 58, 64, 60, 67, 62, 68][i]), 0.55, MR, 0.35, 0.5), t, 1.0, 0.15 * (-1) ** i)
tune(fr(PN["smile"]) - 0.1, fr(DR["slide"]) + 0.1, "box", 1.1, 0, BT * 0.45); cue(fr(L[10]), "her experiment: tiptoe, and a music box for the smile"); stab(fr(at(11, 5)) + 0.1, (47, 59, 62, 65), 0.7)
[mput(pluck(m2f(60 + 2 * i), 0.5 + 0.02 * i, MR, 0.25, 0.6), fr(L[12]) + 0.085 * i, 1.0, 0.3) for i in range(8)]; stab(fr(at(12, 5)), (55, 58, 64, 67), 0.6); cue(fr(L[12]), "up the stairs"); [mput(pluck(m2f(n), 0.55, MR, 0.6, 0.5), fr(end(12, 9)) + 0.02 + 0.12 * i, 1.0, 0.2) for i, n in enumerate((70, 67))]
stroll(fr(at(12, 10)), fr(LS["set"]) - 0.05, 0.6, BT * 1.1, tuba=False); tune(fr(at(12, 11)) + 0.1, fr(LS["set"]) + 0.2, "vibes", 0.7, 0, BT * 1.1); cue(fr(at(12, 10)), "his tune again: he knew")
for i in range(9):
    t = fr(LS["set"] + 4) + i * 0.4
    if t < fr(LS["nudge"]) - 0.1: mput(pluck(m2f([41, 48, 41, 47, 41, 46, 41, 45, 41][i]), 0.6, MR, 0.4, 0.3), t, 1.0, -0.1); mput(triangle(0.1, MR, 0.4), t + 0.2, 0.5, 0.3)
cue(fr(LS["set"]), "tick, tick: one slice left")
# the fall: a held chord and a scale that takes its time
A0, A1 = fr(LS["go"]), fr(LS["land"]); mput(pad([m2f(n) for n in (41, 53, 60, 64, 67)], A1 - A0 - 0.35, 0.8, MR, 0.5, 0.5), A0, 1.1); cue(A0, "the fall: a held chord, a slow scale down")
DOWN = [89, 88, 86, 84, 82, 81, 79, 77, 76, 74, 72, 70, 69, 67, 65]
for i, n in enumerate(DOWN[:5]): mput(musicbox(m2f(n), 0.42, MR, 1.8), A0 + 0.31 * i, 1.0, 0.3 * (-1) ** i)
for i, n in enumerate((77, 74, 71, 68)): mput(musicbox(m2f(n), 0.42, MR, 1.2), fr(DM["go"]) + i * (fr(DM["land"]) - fr(DM["go"])) / 4, 1.0, 0.2 * (-1) ** i)
stab(fr(DM["land"]), (47, 59, 62, 65), 0.6); [mput(musicbox(m2f(n), 0.4 + 0.01 * i, MR, 1.2), fr(LS["again"]) + 0.1 + i * (A1 - fr(LS["again"]) - 0.35) / 10, 1.0, 0.3 * (-1) ** i) for i, n in enumerate(DOWN[4:14])]
q0, q1 = ns(A1 - 0.22), ns(A1); mus[:, q0:q1] *= np.linspace(1, 0, q1 - q0)[None, :] ** 0.5
stab(A1 + 0.02, (53, 65, 69, 72, 77), 1.1); mput(cymbal(0.3, MR, 1.6), A1 + 0.02, 0.6); [mput(brass(m2f(n), d, 0.7, MR, "horn"), A1 + 0.02 + t0, 0.9, 0.12 * (-1) ** i) for i, (n, t0, d) in enumerate(((65, 0, 0.14), (69, 0.17, 0.14), (72, 0.34, 0.14), (77, 0.51, 0.6), (69, 0.51, 0.6)))]; cue(A1, "the first full chord: butter up")
# next morning
MO = fr(NEW) + 0.05; stroll(MO, DUR - 0.05, 0.95); tune(MO, DUR - 0.1, "vibes", 1.1); tune(MO, DUR - 0.1, "pluck", 0.8, -12); tune(MO, fr(L[18]) - 0.1, "glock", 0.6); cue(MO, "the tune, whole, for two; frame 0 starts it again")
mus = mus[:, :N]; mus = 0.82 * mus + 0.18 * convolve_st(mus, make_ir(1.1, 3))[:, :N]
for a, b in ((SL["gone"], at(9, 1)), (DR["land"] - 9, at(11, 5))):  # a slice is in the air, and on the floor: no band
    q = np.ones(N); x, y = ns(fr(a)), ns(fr(b)); m = ns(0.12); q[x:y] = 0; q[x:x + m] = np.linspace(1, 0, m); mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"breakfast", "ten", "feet", "ladder", "wobbles", "buttering", "toast", "neighbour", "window", "eye", "know", "probably", "not", "down", "good", "table", "lawn", "nine", "slices", "single", "butterside", "butter", "heavier", "pleased", "slides", "kitchen", "splat", "dry", "slice", "face", "top", "lands", "flat", "back", "isn't", "no", "one", "left", "edge", "up", "nudge", "tips", "watch", "go", "normal", "time", "half", "turn", "finishes", "whole", "morning", "two", "tables", "pass"}
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
    if norm(w["w"]) in KEYW: deep[ns(max(0, w["s"] - 0.12)):ns(min(DUR, w["e"] + 0.05))] = 1
sm = lambda x, d: np.convolve(x, np.ones(ns(d)) / ns(d), "same"); key, deep = sm(key, 0.12), sm(deep, 0.1)
mus *= dbg(-5.0 * key - 4.0 * deep)[None, :]; sfx *= dbg(-3.0 * key - 4.0 * deep)[None, :]
vl = integrated(voice); mus *= dbg((vl - 10.0) - integrated(mus)); sfx *= dbg((vl - 9.5) - integrated(sfx))
mix = voice + mus + sfx; e = ns(0.004); mix[:, :e] *= np.linspace(0, 1, e)[None, :]; mix[:, N - e:] *= np.linspace(1, 0, e)[None, :]
g = dbg(-14.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); gain = np.minimum(1, dbg(-1.3) / np.maximum(np.abs(up).max(0), 1e-9)); gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004)); mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# He Eats Breakfast on a 10-Foot Table - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 19): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
