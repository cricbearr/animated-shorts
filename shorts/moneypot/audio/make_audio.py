# Sound for "Why She Boiled Her Money Every Night": the owner's voice take (Mike), an original score and synthesized SFX.
# Two tunes: her calm soup waltz in G (music box, plucks) and the thief's sneaking tuba in G minor, which gets faster with every try and always stops dead at the ring.
# The ring tells the secret by ear: a loose dull rattle in the steam, one tight ting in the cold. No synthesized voices or laughs.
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
from sfx_gen import whoosh, breeze, clink, bird_chirps, crickets, rattle, hammer_hit, creak, wood_crack, boot, timber_tear, stroll_step, bubbles, splash_big, water_bed

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 24)}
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


# ---- beds
def grains(dur, r, per_s, lo, hi, amp=1.0):  # a great many tiny ticks: fire, sand, grit
    n = ns(dur); x = np.zeros(n); k = int(per_s * dur); x[r.integers(0, n, k)] = r.standard_normal(k); return bp(x, lo, hi) * 6 * amp
sh = lambda i: SHOT[i][0]
X = CJ
def simmer(a, b, s, g=-19, name=None): bed(st(bubbles(D(a, b), rng(s), 15, 220, 1100)) + 0.35 * st(grains(D(a, b), rng(s + 1), 14, 900, 5000)), a, b, g, 0.05, 0.05, name)
def wind(a, b, s, g=-23, k=1.0): bed(k * breeze(D(a, b), rng(s), 0.9, 0.4, 700), a, b, g, 0.05, 0.05)
def den(a, b, s, g=-27): bed(st(lp(rng(s).standard_normal(ns(D(a, b))), 220)) + 0.5 * st(grains(D(a, b), rng(s + 1), 10, 900, 5000)), a, b, g, 0.05, 0.05)
simmer(0, X["carry"]["a"] + 24, 3, -15, "the soup simmers"); wind(X["carry"]["a"] + 10, sh("run"), 5, -23); wind(sh("run"), sh("pull"), 7, -17); den(sh("pull"), sh("donkeys"), 9); wind(sh("donkeys"), sh("cliff"), 11, -23); wind(sh("cliff"), sh("back"), 13, -18)
wind(sh("back"), sh("soup") + 15, 15, -26); simmer(sh("soup") + 5, sh("copy"), 17, -17); simmer(sh("copy"), sh("stuck"), 19, -17); den(sh("stuck"), sh("jar"), 21); bed(0.5 * st(bird_chirps(D(sh("jar"), sh("own")), rng(23), 0.4)), sh("jar"), sh("own"), -22, 0.05, 0.05); simmer(sh("own"), sh("home"), 25, -20); wind(sh("home"), sh("loop"), 27, -18); simmer(sh("loop"), TOTAL, 29, -15)
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -31, 0.25 * ((c % 3) - 1))
# ---- the sounds of this story
def iron(r, k=1.0, f=640, dur=0.5):  # the ring: five partials that don't fit together, short when it lies on stone
    t = tt(dur + 0.2); y = sum(a * np.sin(2 * np.pi * f * m * t * (1 + 0.002 * r.standard_normal())) * np.exp(-t / (dur * d)) for m, a, d in ((1, 1, 0.5), (2.32, 0.7, 0.36), (3.85, 0.5, 0.24), (5.6, 0.3, 0.14), (8.1, 0.2, 0.08))); addm(y, 0.6 * bp(r.standard_normal(ns(0.02)), 1500, 8000), 0); return fades(y * 0.5 * k, 0.001, 0.08)
def loose(a, b, s, g, every=5.0, name=None):  # hot: the ring dances on the stone, dull and quick
    q = rng(s); f = a
    while f < b: put(iron(q, 0.4 + 0.5 * q.random(), 420 + 60 * q.random(), 0.09), fr(f), g, 0.25 * (q.random() - 0.5), name if f == a else None); f += every * (0.5 + q.random())
def tight(f, g=-9, name=None): put(iron(rng(int(f)), 1.0, 1320, 0.7), fr(f), g, 0.0, name, wet=True)
def plop(r, k=1.0, f=170):
    t = tt(0.34); y = np.sin(phase(np.concatenate([np.geomspace(f * 1.6, f, len(t) // 3), np.geomspace(f, f * 3.4, len(t) - len(t) // 3)]))) * np.exp(-t / 0.1); addm(y, 0.5 * bp(r.standard_normal(ns(0.2)), 500, 4000) * np.exp(-tt(0.2) / 0.05), 0.01); return fades(y * k, 0.001, 0.06)
def crunch(r, k=1.0, dur=0.16): t = tt(dur); return fades((bp(r.standard_normal(len(t)), 700, 5200) * (0.4 + 0.6 * np.maximum(0, smooth_noise(len(t), r, 60))) * np.exp(-t / 0.06) + 0.7 * np.sin(phase(np.geomspace(150, 70, len(t)))) * np.exp(-t / 0.025)) * k, 0.002, 0.03)
def hiss(dur, r, k=1.0): t = tt(dur); return fades(hp(r.standard_normal(len(t)), 2600) * np.exp(-t / (dur * 0.4)) * 0.5 * k, 0.01, 0.1)
def hoof(r, k=1.0):
    t = tt(0.1); y = np.sin(phase(np.geomspace(230, 90, len(t)))) * np.exp(-t / 0.018) + 0.5 * bp(r.standard_normal(len(t)), 500, 2800) * np.exp(-t / 0.016); return fades(y * k, 0.001, 0.02)
def coin(r, k=1.0): return clink(r, 2300 + 500 * r.random(), 0.3, 1.0) * k
strain = lambda a, b, s, g, name=None: [put(creak(fr(b - a) * 0.95, rng(s), 60, 170), fr(a), g, 0.0, name), put(creak(fr(b - a) * 0.8, rng(s + 1), 90, 240), fr(a) + 0.05, g - 5, 0.15)]
def ting(t, g=-14, n=(98, 105)): [put(glock(m2f(x), 0.5, rng(int(t * 977) + x), 1.1), t + 0.05 * i, g - 3 * i, 0.15 * i) for i, x in enumerate(n)]
# 1 gold into the soup: a coin lands every few frames
q = rng(29); f = 0.0; k = 0
while f < X["dip"] - 6: put(coin(q, 0.55 + 0.45 * q.random()), fr(f), -10 - 3 * (k % 2), 0.12 * (-1) ** k, "gold rains into the pot" if k == 0 else None); f += 2.2 + 2.0 * q.random(); k += 1
put(boom(rng(30), 58, 0.5, 0.6), 0.0, -12); put(hiss(0.9, rng(31)), fr(sh("hook~pot")), -22, 0.1); put(plop(rng(32), 1.1, 130), fr(X["dip"] + 2), -7, 0.0, "she dips it in the soup"); put(plop(rng(33), 0.6, 170), fr(X["dip"] + 15), -15)
# 2 shut, still in the soup; then out into the snow
put(knock(rng(42), 1.0, 330), fr(X["shut"]["cap"] + 11), -10, 0.0, "the stone cap"); put(whoosh(0.3, rng(41), 0.4, 300, 1500), fr(X["shut"]["ring"] - 8), -19, 0.2); put(knock(rng(43), 1.0, 200), fr(X["shut"]["snap"]), -11, 0.1); put(iron(rng(44), 1.0, 440, 0.15), fr(X["shut"]["snap"]), -9, 0.1, "the ring goes on"); loose(X["shut"]["snap"] + 5, X["carry"]["b"], 30, -13, 4.6, "and rattles (the clue)")
put(plop(rng(34), 0.8, 210), fr(X["carry"]["a"] + 5), -10, 0.0, "out of the soup"); put(whoosh(1.3, rng(46), 0.5, 200, 1400), fr(X["carry"]["a"] + 8), -17, 0.1, "across the kitchen"); put(knock(rng(47), 0.9, 190), fr(X["carry"]["b"]), -12); put(crunch(rng(48), 0.8), fr(X["carry"]["b"]), -13); put(hiss(0.9, rng(45), 1.3), fr(X["cold"]), -13, 0.1, "it hisses in the snow"); tight(X["cold"] + 20, -12, "tight: one clean ting")
# 3 the thief
put(whoosh(0.35, rng(50), 0.4, 300, 1700), fr(X["peek"]), -15, 0.2, "up he pops"); put(pop(0.8), fr(X["peek"]) + 0.12, -16, 0.2)
put(iron(rng(51), 0.5, 900, 0.2), fr(X["grab"]["a"] + 3), -15, 0.0, "off the sill"); put(whoosh(0.55, rng(52), 0.55, 250, 3200), fr(sh("run")) - 0.28, -10, 0.3, "gone: the lens is thrown after him")
# 4 he runs
put(rustle(0.2, rng(60), 1.2), fr(at(4, 2)), -13); f, i = X["run"]["a"], 0
while f < sh("pull") - 2: put(crunch(rng(61 + i), 0.9), fr(f), -11, 0.25 * (-1) ** i, "feet in the snow" if i == 0 else None); (put(coin(rng(161 + i), 0.5), fr(f) + 0.05, -20) if i % 2 else None); f += 6; i += 1
# 5 he pulls
strain(X["pull"]["a"], X["pull"]["b"] - 4, 70, -13, "he pulls"); strain(sh("pull~feet") + 8, X["pull"]["let"] - 2, 72, -11, "with his feet"); put(whoosh(0.3, rng(74), 0.3, 300, 2000), fr(X["pull"]["let"]), -14); put(thump(rng(75), 75, 0.35, 1.2), fr(X["pull"]["let"]) + 0.26, -9, -0.2, "down he sits"); tight(at(5, 7), -12, "the ring doesn't care")
# 6 the hammer
put(whoosh(0.3, rng(80), 0.7, 200, 1500), fr(X["blow"][0]) - 0.24, -12); put(whoosh(0.3, rng(81), 0.7, 200, 1500), fr(X["blow"][1]) - 0.24, -11)
for i, f in enumerate(X["blow"]): put(hammer_hit(rng(82 + i), 1.0 + 0.3 * i), fr(f), -6, 0.0, ("the hammer", "the hammer breaks")[i], wet=True); put(iron(rng(84 + i), 1.0, 1180, 0.9), fr(f), -9, 0.0, None, wet=True)
put(wood_crack(rng(86)), fr(X["blow"][1]) + 0.02, -8, 0.1); put(whoosh(0.6, rng(87), 0.3, 500, 2500), fr(X["blow"][1]) + 0.1, -16, -0.4); put(iron(rng(88), 0.9, 300, 0.3), fr(X["blow"][1]) + 0.75, -13, -0.6, "its head lands somewhere")
# 7 the saw
a, b = X["saw"]["a"], X["saw"]["b"]; per = 2 * np.pi / 0.62 / 2; f, i = a, 0
while f < b: n = tt(fr(per) * 0.85); q = rng(90 + i); put(fades(bp(q.standard_normal(len(n)), 2200 - 500 * (i % 2), 7500) * (0.5 + 0.5 * signal.sawtooth(2 * np.pi * (95 + 20 * (i % 2)) * n)) * np.sin(np.pi * n / n[-1]) ** 0.7 * 0.8, 0.005, 0.02), fr(f), -13, 0.2 * (-1) ** i, "the saw, all night" if i == 0 else None); f += per; i += 1
for i, f in enumerate(X["teeth"] + [X["saw"]["last"]]): put(clink(rng(110 + i), 3100 - 90 * i, 0.16, 1.0), fr(f), -11, 0.6 * (-1) ** i, "a tooth" if i == 0 else None)
put(whoosh(0.35, rng(126), 0.4, 300, 1600), fr(sh("hammer")), -18, 0.0, "back out: a hammer"); put(whoosh(0.35, rng(127), 0.4, 300, 1600), fr(sh("saw")), -18, 0.0, "back out: a saw"); put(whoosh(1.2, rng(125), 0.5, 200, 900), fr(sh("saw~dawn")), -19, 0.0, "the night goes by"); tight(X["saw"]["last"] - 6, -14)
# 8 the donkeys
q = rng(130); f = sh("donkeys") + 1
while f < X["snap"] - 2: put(hoof(q, 0.5 + 0.5 * q.random()), fr(f), -10, 0.2 + 0.5 * q.random(), "eight hooves" if f == sh("donkeys") + 1 else None); f += 2.6 + 1.6 * q.random()
strain(sh("donkeys") + 14, X["snap"] - 1, 131, -10, "the rope"); put(whoosh(0.22, rng(133), 0.2, 900, 5200), fr(X["snap"]), -7, 0.0, "it snaps"); t = tt(0.4); put(fades(np.sin(phase(np.geomspace(190, 90, len(t)) * (1 + 0.05 * np.sin(2 * np.pi * 22 * t)))) * np.exp(-t / 0.12), 0.001, 0.05), fr(X["snap"]), -8, 0.0, "twang"); put(thump(rng(134), 60, 0.3, 1.0), fr(X["snap"]) + 0.18, -10, 0.5); f = X["snap"] + 3
while f < sh("cliff") + 12: put(hoof(q, 0.9), fr(f), -10 - 0.35 * (f - X["snap"]), 0.8); f += 1.9
# 9 the cliff
put(whoosh(0.4, rng(135), 0.4, 300, 2200), fr(sh("donkeys~snap")), -14, -0.3, "back with the rope"); f, i = X["go"]["a"], 0
while f < X["go"]["b"]: put(crunch(rng(136 + i), 1.0), fr(f), -11, 0.2 * (-1) ** i, "he runs to the edge" if i == 0 else None); f += 4; i += 1
th, la = X["throw"], X["land"]; put(whoosh(0.4, rng(140), 0.4, 200, 1500), fr(th) - 0.12, -12, 0.0, "over it goes"); t = tt(fr(la - th) - 0.05); put(fades(np.sin(phase(np.geomspace(1500, 420, len(t)) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)))) * 0.4, 0.05, 0.04), fr(th) + 0.05, -13, 0.0, "falling, whistling")
put(boom(rng(141), 42, 1.0, 1.1), fr(la), -5, 0.0, "it lands", wet=True); put(knock(rng(142), 1.2, 160), fr(la), -7); put(iron(rng(143), 1.0, 900, 1.1), fr(la), -9, 0.0, None, wet=True); put(st(grains(0.7, rng(144), 160, 400, 3600)), fr(la) + 0.05, -15, 0.0, "crumbs of the boulder"); tight(at(9, 9), -11, "not a scratch")
# 10 how
put(thump(rng(150), 90, 0.18, 0.9), fr(at(10)), -14, 0.0, "he stamps"); put(crunch(rng(151), 1.0), fr(at(10)), -13); put(crunch(rng(152), 1.0), fr(at(10, 3)), -13)
f = at(10, 1)
while f < end(10): put(iron(rng(int(153 + f)), 0.7, 900, 0.12), fr(f), -14, 0.15 * (-1) ** int(f), "he shakes it" if f == at(10, 1) else None); put(knock(rng(int(154 + f)), 0.7, 170), fr(f), -15); f += 6.5
# 11 back, and into the sacks
put(knock(rng(160), 0.9, 220), fr(X["back"]["put"]), -12, 0.0, "back on the sill"); put(whoosh(0.35, rng(161), 0.4, 250, 1300), fr(X["back"]["duck"]), -15); put(rustle(0.4, rng(162), 1.3, 300, 2600), fr(at(11, 5)) + 0.05, -12, 0.3, "into the sacks"); [put(thump(rng(163 + i), 95, 0.16, 0.8), fr(at(11, 5)) + 0.16 + 0.14 * i, -14, 0.3) for i in range(2)]
# 12 into the soup, and the wait
put(knock(rng(168), 0.5, 220), fr(X["fetch"]["a"] + 2), -16, -0.2, "she takes it off the sill"); put(whoosh(0.8, rng(169), 0.5, 200, 1300), fr(X["fetch"]["a"] + 6), -18, -0.1)
put(plop(rng(170), 1.2, 120), fr(X["drop"]), -6, 0.0, "plop"); put(st(splash_big(rng(171)))[:, : ns(0.6)] * 0.4, fr(X["drop"]), -16); f = at(12, 6); [put(fades(iron(rng(172 + i), 0.35, 260, 0.1), 0.001, 0.02), fr(f + 9 * i), -18, 0.2 * (-1) ** i, "she stirs" if i == 0 else None) for i in range(3)]
loose(X["rattle"], X["lift"]["a"], 175, -12, 6, "the ring starts to rattle")
# 13 up it goes
loose(X["lift"]["a"], X["lift"]["a"] + 10, 176, -9, 2.6); put(whoosh(0.8, rng(177), 0.5, 300, 1800), fr(X["lift"]["a"]) + 0.1, -16, 0.0, "off, like nothing"); f0 = fr(X["lift"]["b"] - 4); k = 0; d = 0.0
while d < 1.25 and f0 + d < fr(sh("key")): put(iron(rng(178 + k), 0.6 * 0.94 ** k, 700 + 12 * k, 0.12), f0 + d, -12, 0.1, "it spins round her spoon" if k == 0 else None); d += 0.16 * 0.985 ** k; k += 1
# 14 the sacks explode
put(boom(rng(190), 60, 0.6, 0.9), fr(X["jump"]), -9, 0.3, "out of the sacks"); put(rustle(0.45, rng(191), 1.6, 400, 4500), fr(X["jump"]), -9, 0.3); put(st(grains(0.8, rng(192), 220, 1200, 6000)), fr(X["jump"]) + 0.08, -18); ting(fr(at(14, 7)), -11, (91, 98)); cue(fr(at(14, 7)), "he has it (he thinks)")
# 15 the same soup
put(plop(rng(198), 1.2, 110), fr(sh("copy")) - 0.05, -8, 0.0, "into her soup, out of his"); put(st(bubbles(0.6, rng(199), 60, 300, 1800)), fr(sh("copy")) - 0.3, -13)
[put(fades(iron(rng(200 + i), 0.4, 250, 0.1), 0.001, 0.02), fr(sh("copy") + 6 + 11 * i), -16, 0.2 * (-1) ** i, "he stirs" if i == 0 else None) for i in range(5)]; [put(plop(rng(206 + i), 1.0, 190 + 45 * i), fr(f + 8), -8, -0.2, f"carrot {i + 1}") for i, f in enumerate(X["carrot"])]; loose(at(15, 9), X["pop"] - 4, 210, -13, 4.5, "his ring dances too")
# 16-17 pop, in goes the arm
t = tt(0.16); put(fades(np.sin(phase(np.geomspace(240, 1100, len(t)))) * np.exp(-t / 0.05) * 1.2, 0.001, 0.03), fr(X["pop"]), -4, 0.0, "pop!"); put(iron(rng(220), 0.9, 700, 0.5), fr(X["pop"]) + 0.03, -10); put(whoosh(0.5, rng(221), 0.4, 400, 2200), fr(X["pop"]) + 0.02, -14)
put(rustle(fr(X["shove"]["b"] - X["shove"]["a"]), rng(222), 1.4, 300, 2400), fr(X["shove"]["a"]), -12, 0.0, "his arm goes in"); [put(coin(rng(223 + i), 0.9), fr(at(16, 8)) + 0.09 * i, -11 - (i % 3), 0.2 * (-1) ** i, "gold" if i == 0 else None) for i in range(8)]
sa, sb = X["slide"]["a"], X["slide"]["b"]; n = tt(fr(sb - sa)); put(fades(np.sin(phase(np.geomspace(1000, 330, len(n)))) * 0.35 + 0.25 * bp(rng(232).standard_normal(len(n)), 900, 3000), 0.03, 0.03), fr(sa), -15, 0.0, "the ring slides down his sleeve"); put(iron(rng(233), 1.0, 440, 0.2), fr(sb), -8, 0.0, "clink"); put(knock(rng(234), 0.9, 240), fr(sb), -11); put(hiss(0.7, rng(235), 1.0), fr(sb) + 0.1, -17, 0.0, "and it goes cold"); tight(sb + 9, -9, "tight")
# 18 the first try once more
put(plop(rng(236), 1.0, 160), fr(X["yank"]["a"] + 2), -9, 0.2, "out of the soup with it"); put(whoosh(0.5, rng(237), 0.5, 250, 1800), fr(X["yank"]["a"] + 3), -13, 0.0, "to the block"); put(knock(rng(238), 1.1, 180), fr(X["yank"]["b"]), -9); [put(boot(rng(239 + i)), fr(X["yank"]["a"] + 3 + 4 * i), -15) for i in range(3)]
strain(X["tug"]["a"], X["tug"]["b"] - 4, 240, -13, "he pulls"); strain(sh("stuck~feet") + 8, at(18, 7) - 2, 242, -11, "with his feet"); tight(at(18, 7), -12, "the ring doesn't care")
# 19 the reason
t = tt(fr(at(19, 9) - at(19, 7)) + 0.5); put(hiss(1.0, rng(250), 0.9), fr(at(19, 7)), -16, 0.0, "hot"); put(creak(0.5, rng(251), 60, 90), fr(at(19, 9)), -12, 0.0, "it grows"); loose(at(19, 9) + 4, at(19, 10) - 1, 252, -11, 3.5); put(creak(0.45, rng(253), 170, 90), fr(at(19, 12)) - 0.1, -11, 0.0, "it shrinks"); tight(at(19, 12) + 9, -8, "tight")
# 20 the jam jar
put(whoosh(0.5, rng(258), 0.5, 300, 2600), fr(sh("jar")) - 0.3, -14, 0.0, "his ring becomes her lid"); put(glock(m2f(91), 0.6, rng(259), 1.2), fr(sh("jar")), -12)
[put(creak(0.22, rng(260 + i), 200, 300), fr(at(20, 1) + 6 * i), -15, 0.1, "stuck" if i == 0 else None) for i in range(2)]; bed(st(water_bed(D(at(20, 4), sh("own")), rng(262), 1.0, 1.4)) + 0.25 * st(hp(rng(263).standard_normal(ns(D(at(20, 4), sh("own")))), 2500)), at(20, 4), sh("own"), -14, 0.1, 0.05, "the hot tap"); put(pop(1.2), fr(X["lid"]), -7, 0.1, "pop goes the lid"); [put(creak(0.1, rng(264 + i), 260, 360), fr(X["lid"] - 9 + 4 * i), -16, 0.1) for i in range(2)]
# 21 his arm
put(creak(0.4, rng(270), 70, 60), fr(at(21, 5)), -17); put(iron(rng(271), 0.6, 440, 0.12), fr(at(21, 11)), -13, -0.2, "the pot dangles")
# 22 back to her door
f, i = sh("home") + 2, 0
while f < X["home"]["b"]: put(crunch(rng(280 + i), 1.1, 0.24), fr(f), -10, 0.2 * (-1) ** i, "slow feet" if i == 0 else None); (put(iron(rng(290 + i), 0.3, 440, 0.08), fr(f) + 0.12, -19) if i % 2 else None); f += 9; i += 1
for i, f in enumerate(X["knock"]): put(knock(rng(300 + i), 1.3, 150), fr(f), -5, 0.1, f"knock {i + 1}"); put(iron(rng(303 + i), 0.5, 900, 0.2), fr(f), -13, 0.1)
# 23 soup?
put(whoosh(0.5, rng(309), 0.5, 160, 1100), fr(sh("loop")) - 0.28, -12, 0.0, "through the door with the knock"); put(creak(0.5, rng(310), 60, 110), fr(sh("loop") + 4), -13, -0.4, "her door"); [put(boot(rng(313 + i)), fr(X["come"]["a"] + 6 + 8 * i), -15, -0.3 + 0.1 * i) for i in range(4)]; pl = X["plunge"]; put(whoosh(0.3, rng(318), 0.5, 200, 1500), fr(pl) - 0.25, -14); put(plop(rng(311), 1.4, 110), fr(pl), -4, 0.0, "the pot goes back into the soup"); put(st(splash_big(rng(319)))[:, : ns(0.45)] * 0.5, fr(pl), -13); loose(pl + 5, TOTAL - 1, 312, -10, 3.0, "and the ring rattles")
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
E = 0.17  # one eighth of her waltz; four bars of 3/4 = 24 eighths
HERS = [(0, 67, 2), (2, 71, 2), (4, 74, 2), (6, 72, 2), (8, 69, 2), (10, 66, 2), (12, 69, 2), (14, 72, 1), (15, 74, 1), (16, 72, 2), (18, 71, 2), (20, 67, 4)]
HCH = [(43, (59, 62, 67)), (38, (60, 62, 66)), (38, (60, 62, 66)), (43, (59, 62, 67))]
HIS = [(0, 43, 1), (2, 46, 1), (3, 45, 1), (4, 43, 1), (6, 50, 1), (7, 49, 1), (8, 48, 1), (10, 45, 1), (11, 46, 1), (12, 43, 1), (14, 38, 1)]
HISC = [(55, 58, 62), (55, 58, 62), (57, 60, 63), (54, 57, 62)]
def snd(inst, n, d, k):
    if inst == "pluck": return pluck(m2f(n), 0.62 * k, MR, 0.8, 0.55)
    if inst == "box": return musicbox(m2f(n + 12), 0.42 * k, MR, 1.6)
    if inst == "glock": return glock(m2f(n + 12), 0.28 * k, MR, 0.9)
    if inst == "vibes": return vibes(m2f(n), 0.36 * k, MR, 1.3)
    if inst == "fife": return fife(m2f(n + 12), max(0.09, d * 0.85), 0.3 * k, MR)
    return brass(m2f(n), max(0.1, d * 0.75), 0.6 * k, MR)
def hers(t0, t1, insts, k=1.0, e=E, first=0, up=0, bass="pluck", wrong=()):
    j = 0
    while t0 + (j * 24 - first) * e < t1:
        for b, n, d in HERS:
            t = t0 + (j * 24 + b - first) * e
            if t0 - 1e-3 <= t < t1 - 0.05: [mput(snd(i, n + up + (-1 if b in wrong else 0), d * e, k * g), t, 1.0, 0.12) for i, g in insts]
        for q in range(12):
            t = t0 + (j * 24 + 2 * q - first) * e; r, ch = HCH[q // 3]
            if not t0 - 1e-3 <= t < t1 - 0.05: continue
            if q % 3 == 0: mput(snd(bass, r, 2 * e, 0.95 * k), t, 1.0, -0.12)
            else: [mput(pluck(m2f(c), 0.2 * k, MR, 0.4), t, 1.0, 0.22) for c in ch]
        j += 1
def his(t0, t1, e, k=1.0, lay=0, first=0):  # the tuba sneaks; every layer makes it bigger, not better
    i = first
    while t0 + (i - first) * e < t1 - 0.05:
        t = t0 + (i - first) * e; b = i % 16; up = 1 if lay >= 3 else 0
        for bb, n, d in HIS:
            if bb == b: mput(brass(m2f(n + up), max(0.09, d * e * 0.75), 0.7 * k, MR), t, 1.0, -0.1); (mput(pluck(m2f(n + 24 + up), 0.4 * k, MR, 0.4), t, 1.0, 0.2) if lay >= 1 else None); (mput(fife(m2f(n + 36 + up), e * 0.8, 0.22 * k, MR), t, 1.0, 0.25) if lay >= 2 else None)
        if b % 4 == 2: [mput(pluck(m2f(c + up), 0.26 * k, MR, 0.25), t, 1.0, 0.25) for c in HISC[b // 4]]
        if lay >= 1: mput(brush((0.24 if b % 4 == 0 else 0.13) * k, MR, 0.1), t, 0.8, 0.2)
        if lay >= 2 and b % 4 == 0: mput(timpani(m2f(31 + up), 0.45 * k, MR, 0.5), t, 0.9)
        if lay >= 3 and b % 2 == 1: mput(snare(0.2 * k, MR), t, 0.6, 0.2)
        i += 1
def hit(t, notes, k=1.0, lo=31): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
def fan(t, notes, k=0.8, gap=0.14): [mput(brass(m2f(n), gap * 0.85 if i < len(notes) - 1 else 0.45, k, MR), t + gap * i, 0.95, -0.1) for i, n in enumerate(notes)]
def nothing(f, g=0.6): mput(pluck(m2f(43), g, MR, 0.7, 0.3), fr(f) + 0.12, 1.0); mput(pluck(m2f(42), g * 0.9, MR, 0.9, 0.3), fr(f) + 0.34, 1.0); cue(fr(f), "nothing: two dry plucks")
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
# 1-2 her waltz
hers(0.0, fr(at(2, 10)), (("box", 1.0), ("pluck", 0.8)), 1.05); cue(0.0, "music: her soup waltz"); [mput(snd("vibes", 43, 0.3, 0.7), fr(x), 1.0) for x in (8, 32)]; stop(at(2, 10) + 1, at(2, 11) - 1); [mput(pluck(m2f(n), 0.5, MR, 0.5, 0.3), fr(at(2, x)), 1.0, 0.2 * (-1) ** i) for i, (n, x) in enumerate(((55, 11), (54, 12), (52, 13), (51, 14)))]; cue(fr(at(2, 11)), "no lock, no keyhole: four steps down")
# 3-4 the thief
P = fr(L[3] - 3); his(P, fr(at(3, 9)) - 0.03, 0.165, 0.85, 0); cue(P, "the thief's tuba"); fan(fr(at(3, 10)) + 0.05, (55, 58, 62), 0.6, 0.12)
R = fr(sh("run") - 1); his(R, fr(L[5] - 2), 0.112, 0.95, 2); cue(R, "he runs")
# 5-9 five tries: faster, bigger, and each one stops dead
his(fr(L[5]), fr(at(5, 7)) - 0.05, 0.165, 0.9, 0); stop(at(5, 7) - 1, at(5, 7) + 3); nothing(at(5, 7))
his(fr(L[6] - 2), fr(X["blow"][1]) - 0.03, 0.15, 0.95, 1); stop(X["blow"][1], X["blow"][1] + 3); mput(brass(m2f(31), 0.5, 0.8, MR, scoop=-60, fall=0.6), fr(X["blow"][1]) + 0.12, 0.9)
his(fr(L[7] - 2), fr(at(7, 7)), 0.14, 0.95, 1); [mput(glock(m2f(n), 0.3, MR, 0.6), fr(f), 1.0, 0.3 * (-1) ** i) for i, (n, f) in enumerate(zip((91, 90, 88, 87, 86, 85, 83, 82, 81, 79, 78), X["teeth"]))]; mput(brass(m2f(33), 0.45, 0.7, MR, scoop=-60, fall=0.6), fr(X["saw"]["last"]), 0.9)
his(fr(L[8] - 2), fr(X["snap"]) - 0.03, 0.125, 1.0, 3); cue(fr(L[8] - 2), "the whole band pulls"); stop(X["snap"] - 1, X["snap"] + 4); hit(fr(X["snap"]) + 0.14, (58, 61, 64), 0.8)
A0, i = fr(L[9] - 2), 0
while A0 + 0.12 * i < fr(th) - 0.04: mput(timpani(m2f(31 + i // 2), 0.4 + 0.05 * i, MR, 0.5), A0 + 0.12 * i, 0.9); i += 1
nf = 12; [mput(pluck(m2f(86 - 2 * i), 0.5, MR, 0.35, 0.5), fr(th) + (fr(la) - fr(th)) * i / nf, 1.0, 0.3 * (-1) ** i) for i in range(nf)]; cue(fr(th), "all the way down"); hit(fr(la), (43, 50, 55, 58, 62), 1.2, 26); mput(cymbal(0.45, MR, 1.8), fr(la), 0.6); stop(at(9, 7) - 1, at(9, 7) + 5); mput(musicbox(m2f(86), 0.4, MR, 1.4), fr(at(9, 9)), 1.0); mput(musicbox(m2f(91), 0.4, MR, 1.4), fr(at(9, 9)) + 0.17, 1.0); cue(fr(at(9, 9)), "two notes of her waltz")
# 10 how
fan(fr(L[10]), (50, 51, 53, 54, 56, 57), 0.7, 0.16); hit(fr(at(10, 5)), (54, 60, 63), 0.8)
# 11 he hides
his(fr(L[11] - 2), fr(L[12] - 3), 0.17, 0.75, 0); cue(fr(L[11] - 2), "tiptoe"); stop(L[12] - 3, L[12])
# 12-13 her waltz again, slower, one note at a time while she waits
hers(fr(X["drop"]) + 0.05, fr(at(12, 7)), (("box", 0.9),), 0.85); mput(pad([m2f(n) for n in (55, 62, 66)], fr(L[13]) - fr(at(12, 7)) + 0.3, 0.55, MR, 0.2, 0.3), fr(at(12, 7)), 1.0); [mput(musicbox(m2f(86), 0.3, MR, 0.8), fr(at(12, 7)) + 0.34 * i, 1.0) for i in range(3)]; cue(fr(at(12, 7)), "she waits")
nn = (67, 69, 71, 74, 76, 79, 81, 83, 86, 91); [mput(musicbox(m2f(n), 0.42, MR, 1.3), fr(L[13]) + (fr(at(13, 7)) - fr(L[13])) * i / len(nn), 1.0, 0.25 * (-1) ** i) for i, n in enumerate(nn)]; hers(fr(at(13, 7)), fr(L[14] - 3), (("box", 1.0), ("glock", 0.8), ("pluck", 0.7)), 1.1); mput(pad([m2f(n) for n in (55, 59, 62, 67, 74)], 1.4, 0.7, MR, 0.1, 0.4), fr(at(13, 7)), 1.0); cue(fr(at(13, 7)), "off it comes: the first big major chord")
# 14 he has it
hit(fr(X["jump"]), (55, 59, 62, 67), 1.0); fan(fr(at(14, 2)), (55, 59, 62), 0.75, 0.13); fan(fr(at(14, 7)), (62, 67, 71), 0.75, 0.12)
# 15 her waltz on his tuba, with wrong notes
W1 = fr(L[15] - 2); hers(W1, fr(X["pop"]) - 0.08, (("brass", 0.95),), 0.95, 0.16, 0, -12, "brass", (4, 10, 15)); cue(W1, "her waltz, on his tuba"); stop(X["pop"] - 3, X["pop"] + 1)
# 16 pop: he wins
[mput(glock(m2f(n), 0.35, MR, 1.0), fr(X["pop"]) + 0.06 * i, 1.0, 0.2 * i) for i, n in enumerate((79, 83, 86, 91))]; hers(fr(at(16, 1)), fr(L[17] - 4), (("brass", 0.9), ("fife", 0.9), ("glock", 0.6)), 1.05, 0.135, 0, 0, "brass"); cue(fr(at(16, 1)), "his victory march")
# 17 the slide
ns_ = 9; [mput(pluck(m2f(74 - 2 * i), 0.5, MR, 0.5, 0.5), fr(sa) + (fr(sb) - fr(sa)) * i / ns_, 1.0, 0.2 * (-1) ** i) for i in range(ns_)]; mput(fife(m2f(79), fr(sa) - fr(L[17]) + 0.1, 0.14, MR), fr(L[17]), 0.8); stop(sb - 1, sb + 12); cue(fr(sb), "clink, and silence")
# 18
his(fr(L[18]), fr(at(18, 7)) - 0.05, 0.165, 0.9, 0); stop(at(18, 7) - 1, at(18, 7) + 3); nothing(at(18, 7)); cue(fr(L[18]), "the first try, note for note")
# 19 the reason: the chord opens, the chord closes
mput(pad([m2f(n) for n in (43, 55, 62, 66)], fr(at(19, 7)) - fr(L[19]) + 0.3, 0.7, MR, 0.15, 0.3), fr(L[19]), 1.0); [mput(vibes(m2f(n), 0.3, MR, 1.2), fr(f), 1.0) for n, f in ((62, L[19]), (66, at(19, 2)), (69, at(19, 4)), (67, at(19, 6)))]
[mput(vibes(m2f(n), 0.42, MR, 1.4), fr(at(19, 7)) + 0.09 * i, 1.0, 0.3 * (-1) ** i) for i, n in enumerate((62, 66, 67, 71, 74, 79, 83, 86))]; mput(pad([m2f(n) for n in (43, 55, 59, 62, 67, 74, 79)], fr(at(19, 10)) - fr(at(19, 7)), 0.8, MR, 0.15, 0.2), fr(at(19, 7)), 1.1); cue(fr(at(19, 7)), "the chord opens wide")
[mput(vibes(m2f(n), 0.42, MR, 0.9), fr(at(19, 10)) + 0.09 * i, 1.0, 0.3 * (-1) ** i) for i, n in enumerate((86, 82, 79, 74, 70, 67, 66))]; hit(fr(at(19, 12) + 9), (61, 62, 63), 0.6); cue(fr(at(19, 10)), "and closes on three notes side by side")
# 20 the jar: her waltz in daylight
hers(fr(L[20] - 1), fr(L[21] - 3), (("glock", 1.0), ("pluck", 0.8)), 0.95, 0.15); cue(fr(L[20] - 1), "her waltz, by daylight")
# 21-22 he knows
hers(fr(L[21] - 1), fr(at(21, 5)) - 0.05, (("brass", 0.7),), 0.7, 0.16, 0, -12); mput(pad([m2f(n) for n in (43, 55, 58, 62)], fr(L[22]) - fr(at(21, 5)), 0.6, MR, 0.15, 0.3), fr(at(21, 5)), 1.0); fan(fr(at(21, 8)), (55, 53, 51, 50), 0.6, 0.2); cue(fr(at(21, 5)), "a long sigh on the tuba")
his(fr(L[22] - 1), fr(X["knock"][0]) - 0.1, 0.2, 0.75, 0); stop(X["knock"][0] - 1, L[23] - 3)
# 23 her waltz again; it ends exactly where frame 0 begins
nb = int((DUR - fr(L[23] - 2)) / E); T0 = DUR - nb * E; hers(T0, DUR, (("box", 1.0), ("pluck", 0.8)), 1.05, E, 24 - nb % 24); cue(T0, "her waltz, straight into frame 0")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"night","old","lady","boils","money","soup","stone","iron","ring","lock","keyhole","thief","laughs","easy","grabs","runs","pulls","feet","nothing","hammer","breaks","saws","saw","teeth","donkeys","rope","snaps","throws","cliff","scratch","open","back","hides","watches","drops","waits","lifts","off","spoon","key","steals","cooks","carrots","pop","arm","gold","sleeve","clink","never","hot","grows","cold","shrinks","jar","lid","water","trick","own","knocks","pot","stirring"}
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
    fh.write(f"# Why She Boiled Her Money Every Night - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 24): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
