# Sound for "Eight World Leaders, One Dinner Bill": the owner's voice take, an original score and synthesized SFX.
# One tune: a stiff little state minuet in C that thinks it is important. Every leader plays it on an instrument of their own; the spinning bill winds it up until the
# candles go out, the chairs sneak off to it on tiptoe, and the free dinner gets it in full. No synthesized voices, laughs or gasps: the gasp is an intake of air.
# Times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`). Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py
import os, sys, json
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, m2f, musicbox, cymbal, brass, pad, snare, fife, whistle
from sfx_gen import whoosh, breeze, clink, bird_chirps, creak, wood_crack, boot, timber_tear, stroll_step, bubbles, splash_big, applause

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 21)}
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
def rip(dur, r, k=1.0):
    t = tt(dur); n = len(t); g = 0.5 + 0.5 * signal.sawtooth(phase(np.geomspace(70, 150, n))); return fades(bp(r.standard_normal(n), 1200, 7000) * g * (0.5 + 0.5 * t / dur) * 0.8 * k, 0.005, 0.03)
def pop(k=1.0): t = tt(0.09); return fades(np.sin(phase(np.geomspace(380, 1150, len(t)))) * np.exp(-t / 0.03) * k, 0.001, 0.02)
def bonk(r, k=1.0):  # a hollow, comic knock: two wooden tones that drop, no crunch
    t = tt(0.3); y = np.sin(phase(np.geomspace(560, 330, len(t)))) * np.exp(-t / 0.055) + 0.6 * np.sin(phase(np.geomspace(1240, 820, len(t)))) * np.exp(-t / 0.03); addm(y, 0.5 * bp(r.standard_normal(ns(0.03)), 700, 3000), 0); return fades(y * k, 0.001, 0.05)
def boom(r, f=38, dur=1.6, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 2.4, f, len(t)))) * np.exp(-t / 0.42) + 0.7 * lp(r.standard_normal(len(t)), 320) * np.exp(-t / 0.3)) * k, 0.001, 0.2)
def knock(r, k=1.0, f=210):  # knuckles or iron on a hollow wooden box
    t = tt(0.5); y = np.sin(phase(np.geomspace(f * 1.12, f, len(t)))) * np.exp(-t / 0.07) + 0.6 * np.sin(phase(np.geomspace(f * 2.5, f * 2.4, len(t)))) * np.exp(-t / 0.035) + 0.35 * np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t / 0.14); addm(y, 0.6 * bp(r.standard_normal(ns(0.02)), 800, 5000), 0); return fades(y * k, 0.001, 0.08)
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
day = lambda a, b, s: 0.4 * breeze(D(a, b), rng(s), 0.6, 0.2, 1000) + 0.5 * st(bird_chirps(D(a, b), rng(s + 1), 0.35)); dusk = lambda a, b, s: 0.5 * breeze(D(a, b), rng(s), 0.7, 0.25, 900) + 0.3 * st(crickets(D(a, b), rng(s + 1), 3))


# ---- the room
sh = lambda i: SHOT[i][0]; K = CJ
def room_air(d, s): return 0.35 * breeze(d, rng(s), 0.4, 0.1, 700) + 0.25 * st(bird_chirps(d, rng(s + 1), 0.12))
bed(room_air(D(0, TOTAL), 3), 0, TOTAL, -34, 0.01, 0.01, "a quiet banquet room")
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -31, 0.25 * ((c % 3) - 1))
def ding(t, f=2100, g=-12, d=0.9, name=None, p=0.0): put(clink(rng(int(t * 1000) + 3), f, d, 0.9), t, g, p, name); put(clink(rng(int(t * 1000) + 4), f * 1.5, d * 0.7, 0.7), t + 0.004, g - 6, p)
def tremble(a, b, g, s): bed(st(np.concatenate([clink(rng(s + i), 2600 + 500 * (i % 3), 0.05, 0.6) if i % 2 == 0 else np.zeros(ns(0.03)) for i in range(int(fr(b - a) / 0.04) + 2)])), a, b, g, 0.05, 0.05)
def slide(t, d, g=-13, s=0, p=0.0, name=None): t0 = tt(d); put(fades(bp(rng(s).standard_normal(len(t0)), 500, 3800) * np.sin(np.pi * t0 / d) ** 0.6 * 0.8, 0.01, 0.05), t, g, p, name)
def scrape(r, k=1.0): return creak(0.16 + 0.1 * r.random(), r, 95 + 40 * r.random(), 150 + 60 * r.random()) * k
# 1-2 hands, bill
tremble(sh("hands") - 2, sh("bill"), -27, 20); put(whoosh(0.5, rng(21), 0.4, 200, 1500), fr(sh("hands")) - 0.1, -20); put(thump(rng(22), 95, 0.25, 1.0), fr(at(2, 7)), -10, 0.1, "the bill"); put(whoosh(0.7, rng(23), 0.5, 200, 1300), fr(sh("bill~in")), -20)
# 3-4 a toast, a handshake, a map, a spoon
for i in range(4): ding(fr(at(3, 7) + 7 + 3 * i), 1900 + 270 * i, -15, 0.6, "glasses" if i == 0 else None, 0.4 * (-1) ** i)
put(whoosh(0.9, rng(30), 0.5, 200, 1500), fr(sh("grand~toast")), -21); [put(rustle(0.1, rng(31 + i), 0.8, 400, 2400), fr(at(4) - 2 + 5 * i), -17, -0.1) for i in range(3)]; put(rustle(0.3, rng(35), 1.2, 1200, 7000), fr(K["map"]), -13, 0.0, "the map unfolds"); put(clink(rng(36), 3100, 0.12, 0.8), fr(at(4, 4)), -14, 0.2, "a spoon")
put(boom(rng(37), 46, 0.9, 0.8), fr(at(5, 5)), -12, 0.0, "this")
# 6 the King pats
f, i = at(6) + 4, 0
while f < at(6, 7) - 4: put(thump(rng(40 + i), 190 - 30 * (i % 2), 0.08, 0.8), fr(f), -15, 0.25 * (-1) ** i, "pat, pat, pat" if i == 0 else None); f += 5.2 - 1.2 * (f > at(6, 5)); i += 1
# 7 up to the ceiling
put(whoosh(1.1, rng(60), 0.5, 180, 1500), fr(sh("chan~up")), -17); [put(glock(m2f(n), 0.3, rng(61 + i), 1.4), fr(at(7, 8)) + 0.07 * i, -15, 0.2 * (-1) ** i, "a sparkle" if i == 0 else None) for i, n in enumerate((96, 100, 103, 108))]
# 8 salute, slide
put(whoosh(0.16, rng(70), 0.7, 700, 3200), fr(K["salute"] + 2), -13, -0.2, "a salute"); put(knock(rng(71), 0.8, 420), fr(K["salute"] + 6), -14, -0.2); slide(fr(K["slide"]), 0.85, -9, 72, 0.1, "the bill slides on")
# 9 the banana
def ring_(t, k=1.0): x = tt(0.42); y = (np.sin(2 * np.pi * 1320 * x) + 0.7 * np.sin(2 * np.pi * 1660 * x)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * x))); return fades(lp(y, 4200) * 0.35 * k, 0.004, 0.03)
put(ring_(0), fr(K["rings"]), -13, 0.2, "the banana rings"); put(pop(0.9), fr(K["call"] + 5), -13, 0.2, "she picks up"); slide(fr(at(10) - 14), 0.4, -14, 80, 0.1)
# 10 asleep: a slow breath in and out
for i in range(2): t0 = tt(0.9); put(fades(bp(rng(90 + i).standard_normal(len(t0)), 300 if i % 2 else 600, 1400 if i % 2 else 2400) * np.sin(np.pi * t0 / 0.9) * 0.5, 0.1, 0.1), fr(at(10, 1)) + 1.0 * i, -14, 0.15, "she breathes like somebody asleep" if i == 0 else None)
put(pop(0.5), fr(at(10, 8) + 3), -19, 0.0, "one blink")
# 11 down, laces that aren't there, a squeak of slippers
put(whoosh(0.4, rng(100), 0.4, 300, 1800), fr(K["duck"]), -15, -0.1, "down he goes"); [put(rustle(0.09, rng(101 + i), 0.8, 1500, 6000), fr(sh("floor") + 4 + 6 * i), -17, 0.1 * (-1) ** i) for i in range(5)]
for i, f in enumerate((at(11, 11) - 1, at(11, 11) + 6)): x = tt(0.11); put(fades(np.sin(phase(np.geomspace(900 + 160 * i, 1650 + 160 * i, len(x)))) * np.exp(-x / 0.05) * 0.6, 0.002, 0.02), fr(f), -12, 0.2 * (-1) ** i, "squeak, squeak" if i == 0 else None)
# 12 the coupon
put(clink(rng(110), 1500, 0.1, 0.8), fr(at(12, 1)), -15, 0.2, "the purse"); put(rustle(0.25, rng(111), 1.0, 1500, 7500), fr(K["coupon"]), -13, 0.0, "very old paper"); put(whoosh(0.5, rng(112), 0.25, 250, 1500), fr(K["dust"]) - 0.05, -10, 0.0, "a puff of dust")
# 13 the calculator, the lobsters, the till
put(thump(rng(120), 120, 0.2, 1.0), fr(K["calc"] + 6), -11, 0.2, "the calculator"); [put(clink(rng(121 + i), 2700 + 160 * (i % 4), 0.04, 0.7), fr(K["calc"] + 10 + 4 * i), -14, 0.2, "tap, tap" if i == 0 else None) for i in range(6)]
put(whoosh(0.5, rng(130), 0.5, 250, 1600), fr(sh("pres~shells")), -18); ding(fr(K["ding"]), 2350, -3, 1.3, "ding: the cash register", 0.05); put(knock(rng(131), 1.0, 260), fr(K["ding"]) - 0.09, -9); [put(clink(rng(132 + i), 3300 + 420 * i, 0.08, 0.8), fr(K["ding"]) + 0.12 + 0.05 * i, -14, 0.15 * i) for i in range(4)]
# 14 round and round: a whoosh each time it passes, faster and faster, and the flames go
th = np.array(K["bill"]); prev = None
for f in range(K["spin"], K["stop"]):
    n = int((th[f] - 60) // 180)
    if prev is not None and n != prev: put(whoosh(0.34, rng(140 + n), 0.45, 260, 2300), fr(f) - 0.14, -9, 0.6 * (-1) ** n, "round it goes" if n == prev + 1 and f < K["spin"] + 30 else None)
    prev = n
slide(fr(K["spin"]), 2.6, -15, 150)
for i in range(5): put(whoosh(0.12, rng(151 + i), 0.3, 900, 5000), fr(K["out"] + 1.5 * i) - 0.05, -9 - i, 0.15 * (-1) ** i, "five candles go out" if i == 0 else None)
# 15 a worse idea
x = tt(0.5); put(fades(bp(rng(160).standard_normal(len(x)), 700, 4200) * (x / 0.5) ** 1.5 * 0.8, 0.02, 0.02), fr(K["gasp"]) - 0.36, -4, 0.0, "everybody breathes in"); put(clink(rng(161), 1750, 0.3, 1.0), fr(K["gasp"]) + 0.12, -14, 0.3, "somebody drops a fork"); put(clink(rng(162), 2100, 0.2, 0.8), fr(K["gasp"]) + 0.22, -18, 0.3)
# 16 chairs on tiptoe: one hop every 13 frames, three groups
for h in range(8):
    for g3 in range(3):
        f = K["creep"] + 3 + 2 * g3 + 13 * h
        if f < sh("jam"): put(scrape(rng(170 + 3 * h + g3), 1.0), fr(f), -12 - 2 * g3, -0.4 + 0.1 * h, "eight chairs, very quietly" if h == g3 == 0 else None); put(boot(rng(200 + 3 * h + g3), 0.6), fr(f + 7), -17, -0.4 + 0.1 * h)
# 17 the door
[put(rustle(0.16, rng(230 + i), 1.0, 300, 2600), fr(sh("jam") + 4 + 7 * i), -15, 0.3 * (-1) ** i) for i in range(4)]; put(boom(rng(240), 58, 0.7, 1.3), fr(K["stuck"]), -3, 0.0, "stuck"); put(knock(rng(241), 1.3, 150), fr(K["stuck"]), -5); [put(creak(0.3, rng(242 + i), 70, 130), fr(K["stuck"] + 5 + 8 * i), -12, 0.3 * (-1) ** i, "the door frame" if i == 0 else None) for i in range(3)]
# 18 a sigh, the paper, the other side
x = tt(0.6); put(fades(bp(rng(250).standard_normal(len(x)), 350, 1900) * np.exp(-x / 0.28) * 0.7, 0.05, 0.1), fr(at(18, 2) + 5), -9, 0.0, "a sigh"); put(rustle(0.25, rng(251), 1.1, 1500, 7500), fr(K["pick"] + 2), -11, 0.1, "the paper comes out"); put(rustle(0.2, rng(252), 1.3, 1500, 8000), fr(K["flip"] + 1), -8, 0.0, "it turns over"); put(whoosh(0.25, rng(253), 0.5, 500, 2500), fr(K["flip"]), -14)
# 19 cheer, hug, sit
put(pop(1.3), fr(K["cheer"]), -5, -0.2, "confetti"); put(pop(1.1), fr(K["cheer"]) + 0.08, -8, 0.3); put(applause(fr(K["sit"] - K["cheer"]) + 0.3, rng(260), 30), fr(K["cheer"]), -9, 0.0, "applause"); put(thump(rng(261), 110, 0.25, 1.1), fr(K["hug"] + 5), -8, 0.0, "one big hug"); [put(scrape(rng(262 + i), 0.9), fr(K["sit"]) + 0.03 * i, -13, 0.5 * (-1) ** i, "back in their chairs" if i == 0 else None) for i in range(5)]; put(boom(rng(270), 70, 0.35, 0.8), fr(K["sit"] + 2), -11)
# 20 the jar
[put(clink(rng(280 + i), 2900 + 300 * (i % 3), 0.06, 0.6), fr(at(20, 2) + 9 * i), -18, 0.1, "coins in a jar" if i == 0 else None) for i in range(4)]; ding(fr(K["land"]) + 0.02, 1500, -6, 0.8, "the tip jar stands", 0.1); put(knock(rng(290), 0.7, 330), fr(K["land"]) + 0.02, -12); tremble(K["freeze"], TOTAL, -26, 20)
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197); F = fr
def mput(x, t, g=1.0, p=0.0):
    if 0 <= t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
# the state minuet, eight bars of three: (beat, note, length)
TUNE = [(0, 79, 1), (1, 76, .5), (1.5, 77, .5), (2, 79, 1), (3, 72, 1), (4, 72, 1), (5, 74, .5), (5.5, 76, .5), (6, 77, 1), (7, 74, .5), (7.5, 76, .5), (8, 77, 1), (9, 71, 1), (10, 71, 1), (11, 67, 1), (12, 76, 1), (13, 79, .5), (13.5, 77, .5), (14, 76, 1), (15, 77, 1), (16, 81, .5), (16.5, 79, .5), (17, 77, 1), (18, 74, .5), (18.5, 76, .5), (19, 77, .5), (19.5, 74, .5), (20, 71, 1), (21, 72, 2)]
MIN = {76: 75, 81: 80, 71: 71}
CH = {"C": (36, (60, 64, 67)), "F": (41, (60, 65, 69)), "G": (43, (59, 65, 67)), "a": (45, (60, 64, 69)), "d": (38, (62, 65, 69)), "c": (36, (60, 63, 67)), "f": (41, (60, 65, 68)), "Ab": (44, (60, 63, 68))}
MAJ, MNR = ("C", "a", "d", "G", "C", "F", "G", "C"), ("c", "Ab", "f", "G", "c", "f", "G", "c")
def snd(inst, n, d, k):
    if inst == "pluck": return pluck(m2f(n), 0.66 * k, MR, 0.55, 0.6)
    if inst == "low": return pluck(m2f(n - 24), 0.85 * k, MR, 0.6, 0.4)
    if inst == "tuba": return brass(m2f(n - 36), max(0.12, d * 0.75), 0.75 * k, MR)
    if inst == "horn": return brass(m2f(n - 12), max(0.1, d * 0.7), 0.55 * k, MR)
    if inst == "fife": return fife(m2f(n), max(0.09, d * 0.8), 0.34 * k, MR)
    if inst == "glock": return glock(m2f(n + 12), 0.28 * k, MR, 0.9)
    if inst == "vibes": return vibes(m2f(n), 0.36 * k, MR, 1.3)
    return musicbox(m2f(n + 12), 0.36 * k, MR, 1.5)
def tune(t0, t1, inst, bt=0.34, k=1.0, b0=0, minor=False, up=0, p=0.1):
    j = 0
    while t0 + (24 * j - b0) * bt < t1:
        for b, n, d in TUNE:
            t = t0 + (24 * j + b - b0) * bt
            if t0 - 1e-3 <= t < t1 - 0.05: mput(snd(inst, (MIN.get(n, n) if minor else n) + up, d * bt, k), t, 1.0, p)
        j += 1
def comp(t0, t1, prog, bt=0.34, k=1.0, b0=0, kind="pluck", drum=True):  # one deep note, two polite ones
    i = 0
    while t0 + i * bt < t1 - 0.05:
        b = b0 + i; r, ch = CH[prog[(b // 3) % 8]]; t = t0 + i * bt
        if b % 3 == 0: mput(brass(m2f(r), 0.2, 0.6 * k, MR) if kind == "brass" else pluck(m2f(r + 12), 0.8 * k, MR, 0.6, 0.35), t, 0.9, -0.15)
        else: [mput(pluck(m2f(c), 0.24 * k, MR, 0.3, 0.5), t, 1.0, 0.25) for c in ch]
        if drum: mput(brush((0.24 if b % 3 == 0 else 0.13) * k, MR, 0.13), t, 0.8, 0.2)
        i += 1
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
def hit(t, notes, k=1.0, lo=36): mput(timpani(m2f(lo), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
def low(a, b, notes, k=1.0, fin=0.2, fout=0.2):
    d = fr(b - a); t = tt(d); y = np.zeros((2, len(t)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.997), (1, 1.003)): y[c] += (0.5 * signal.sawtooth(phase(np.full(len(t), m2f(n) * det)) + j) + np.sin(2 * np.pi * m2f(n) * det * t + j)) / len(notes)
    y = np.array([lp(c, 340) for c in y]) * (0.75 + 0.25 * np.sin(2 * np.pi * 3.2 * t)); e = np.ones(len(t)); e[: ns(fin)] = np.linspace(0, 1, ns(fin)); e[-ns(fout):] = np.linspace(1, 0, ns(fout)); place(mus, y * e * 0.5 * k, fr(a), 1.0)
BT = 0.34; BAR = 3 * BT
# 1-2 nobody moves: the tune on tiptoe, in minor. The last bars of the short run into bar one
def tiptoe(t0, t1, b0=0, k=1.0): tune(t0, t1, "low", BT, 1.0 * k, b0, True); tune(t0, t1, "pluck", BT, 0.6 * k, b0, True, 0, -0.1); comp(t0, t1, MNR, BT, 0.6 * k, b0, "pluck", True)
G0 = F(sh("grand")); tiptoe(0.0, G0); cue(0.0, "music: the state minuet, on tiptoe"); hit(F(at(2, 7)), (60, 63, 66), 0.7)
# 3-4 in full dress, until the word this
E5 = F(at(5) - 2); comp(G0, E5, MAJ, BT * 0.93, 1.0, 0, "brass"); [tune(G0, E5, a, BT * 0.93, b) for a, b in (("horn", 0.8), ("fife", 0.8), ("glock", 0.6))]; cue(G0, "in full dress"); mput(cymbal(0.35, MR, 1.8), G0, 0.6)
low(at(5) - 2, sh("king") - 2, (36, 39, 42), 0.9); [mput(pluck(m2f(n), 0.6, MR, 0.4, 0.4), F(at(5)) + 0.34 * i, 1.0) for i, n in enumerate((48, 47, 46, 45, 44))]
# 6-13 eight excuses: two bars or more each, one instrument each
W = [("king", "chan", "tuba", MAJ, 1.0, 0), ("chan", "gen", "vibes", MAJ, 1.0, 0), ("pm", "queen", "fife", MAJ, 0.9, 12), ("emp", "duch", "low", MNR, 1.1, 0), ("duch", "pres", "box", MNR, 1.0, 0), ("pres", "pres~shells", "horn", MAJ, 1.1, 0)]
for a, b, inst, pr, k, b0 in W: t0, t1 = F(sh(a)), F(sh(b)); tune(t0, t1, inst, BT, k, b0, pr is MNR); comp(t0, t1, pr, BT, 0.7, b0); cue(t0, f"{a}: {inst}")
tune(F(sh("chan~up")), F(sh("gen")), "glock", BT, 0.5, 0)
g0, g1 = F(sh("gen")), F(sh("pm")); i = 0
while g0 + 0.17 * i < g1: mput(snare((0.34 if i % 4 == 0 else 0.17), MR), g0 + 0.17 * i, 0.7, 0.1); (mput(brass(m2f((60, 60, 64, 67, 64, 60, 55, 55)[(i // 2) % 8]), 0.13, 0.6, MR), g0 + 0.17 * i, 0.9) if i % 2 == 0 else None); i += 1
cue(g0, "gen: a march"); q0, q1 = F(sh("queen")), F(sh("emp")); tune(q0, q1, "box", 0.42, 1.0, 12); mput(pad([m2f(n) for n in (48, 55, 60, 64)], q1 - q0, 0.5, MR, 0.2, 0.3), q0, 0.8); cue(q0, "queen: a lullaby")
stop(K["ding"] - 9, K["ding"]); [mput(brass(m2f(n), 0.22, 0.7, MR, fall=0.3), F(K["ding"]) + 0.2 + 0.2 * i, 0.9) for i, n in enumerate((55, 54))]
# 14 wound up: the beat gets shorter with every note until the flames go
t, i, end14 = F(K["spin"]), 0, F(K["out"])
while t < end14 - 0.04:
    u = (t - F(K["spin"])) / (end14 - F(K["spin"])); d = 0.2 - 0.12 * u; n = [72, 76, 79, 76, 74, 77, 81, 77, 76, 79, 83, 79][i % 12] + 2 * int(3 * u); mput(pluck(m2f(n), 0.7, MR, 0.3, 0.6), t, 1.0, 0.4 * np.sin(i)); mput(fife(m2f(n), d * 0.8, 0.3, MR), t, 0.9)
    if i % 2 == 0: mput(brass(m2f(36 + 7 * (i % 4 == 2) + 2 * int(3 * u)), d * 0.8, 0.6, MR), t, 0.9)
    t += d; i += 1
cue(F(K["spin"]), "faster and faster"); hit(end14, (48, 51, 54), 0.8); stop(K["out"] + 16, at(15) - 3)
# 15 in the dark
low(at(15) - 3, K["gasp"] - 12, (36, 43), 0.8); [mput(vibes(m2f(n), 0.34, MR, 1.0), F(at(15, a)), 1.0) for a, n in ((2, 67), (3, 71), (4, 72), (8, 66), (9, 63))]; stop(K["gasp"] - 13, K["gasp"] - 1); hit(F(K["gasp"]), (59, 62, 65, 68, 71), 1.2); mput(cymbal(0.3, MR, 1.6), F(K["gasp"]), 0.5); stop(K["gasp"] + 11, sh("creep"))
# 16-17 tiptoe to the door; the cork
c0, c1 = F(sh("creep")), F(sh("jam")); tune(c0, c1, "low", 0.2167, 1.1, 0, True); tune(c0, c1, "box", 0.2167, 0.5, 0, True); [mput(brush(0.2, MR, 0.1), c0 + 0.2167 * j, 0.8) for j in range(int((c1 - c0) / 0.2167))]; cue(c0, "sneaking")
[mput(brass(m2f(n), 0.13, 0.7, MR), c1 + 0.15 * i, 0.9) for i, n in enumerate((55, 57, 59, 60, 62, 64, 65)) if c1 + 0.15 * i < F(K["stuck"]) - 0.05]; [mput(brass(m2f(n), 0.8, 0.8, MR, scoop=60, fall=1.0), F(K["stuck"]), 0.8, 0.3 * (-1) ** i) for i, n in enumerate((43, 49, 54))]; cue(F(K["stuck"]), "a very wrong chord")
# 18 one tired cello, then the other side of the paper
s0 = F(sh("sigh")); tune(s0, F(K["flip"]) - 0.1, "low", 0.4, 0.9, 0, True); stop(K["flip"] - 4, K["flip"] + 8); [mput(glock(m2f(n), 0.42, MR, 1.6), F(K["house"]) + 0.09 * i, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((84, 88, 91, 96))]; mput(pad([m2f(n) for n in (48, 55, 60, 64, 67)], 1.4, 0.6, MR, 0.1, 0.3), F(K["house"]), 1.0); cue(F(K["house"]), "the first real major chord")
# 19 the whole band
h0, h1 = F(K["cheer"]) - 0.03, F(at(20) - 4); comp(h0, h1, MAJ, 0.26, 1.2, 12, "brass"); [tune(h0, h1, a, 0.26, b, 12) for a, b in (("horn", 1.0), ("fife", 1.0), ("glock", 0.7), ("pluck", 0.8))]; mput(cymbal(0.5, MR, 2.0), h0, 0.6); cue(h0, "the whole band"); stop(at(20) - 4, at(20) + 1)
# 20 very gently, and the same trouble again
[mput(musicbox(m2f(n), 0.36, MR, 1.4), F(at(20)) + 0.42 * i, 1.0) for i, n in enumerate((79, 76, 72, 67)) if F(at(20)) + 0.42 * i < F(K["land"]) - 0.1]
[mput(pluck(m2f(n), 0.75, MR, 0.35, 0.4), F(K["freeze"]) + 0.02 + (DUR - F(K["freeze"])) * i / 3, 1.0) for i, n in enumerate((55, 54, 55))]; cue(F(K["land"]), "and the minuet starts again on tiptoe")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"eight","leaders","wallets","hand","bill","biggest","summit","trade","borders","soup","nobody","king","robe","pockets","chancellor","ceiling","general","salutes","left","prime","minister","urgent","banana","queen","asleep","eyes","emperor","shoes","slippers","duchess","coupon","expired","born","president","calculator","salad","four","lobsters","candles","split","population","chairs","small","door","stuck","waiter","around","house","cheer","hug","tip","jar"}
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
    fh.write(f"# Eight World Leaders, One Dinner Bill - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 21): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
