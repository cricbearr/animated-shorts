# Sound for "Why Ten Suspects Pulled a Donkey's Tail": the owner's voice take, an original score and synthesized SFX.
# A cheeky market tune in F for tuba, plucks and glock. In the test the music tiptoes, and at every "Silence" it simply stops: the joke is the gap.
# The merchant struts to his own little tune, ten hands climb a scale and the last one is the wrong note. In the kitchen the market tune comes back on a music box
# and leads straight into frame 0. No synthesized voices, laughs, crowd chatter or donkey noises: the yawn is a breath of air.
# Times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`). Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py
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
L = {i: at(i) for i in range(1, 17)}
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

W = CJ["walk"]; HOME = L[14] - 3
bed(0.4 * breeze(D(0, HOME), rng(3), 0.6, 0.2, 1000) + 0.5 * st(bird_chirps(D(0, HOME), rng(4), 0.35)), 0, HOME, -26, 0.0, 0.08, "day: a light wind, a few birds"); bed(st(crickets(D(HOME, TOTAL), rng(6), 3)) * 0.35, HOME, TOTAL, -25, 0.08, 0.02, "night: crickets")
CR = np.zeros(ns(D(HOME, TOTAL)));  # the fire
for i in range(70): addm(CR, clink(rng(500 + i), 500 + 900 * rng(700 + i).random(), 0.02, 0.6) * rng(800 + i).random(), rng(900 + i).random() * D(HOME, TOTAL))
bed(st(CR + 0.05 * lp(rng(7).standard_normal(len(CR)), 240)), HOME, TOTAL, -22, 0.1, 0.02, "a fire crackles")
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -31, 0.25 * ((c % 3) - 1))
def chew(a, b, g=-18):
    for i, f in enumerate(np.arange(a, b, 15)): put(rustle(0.13, rng(1000 + int(f)), 1.0, 500, 2600), fr(f), g, 0.15, "chew, chew" if i == 0 else None); put(clink(rng(1100 + int(f)), 420, 0.03, 0.6), fr(f + 5), g - 4, 0.15)
def steps(w, every, g=-13, p0=-0.4, p1=0.1, name=None, s=0):
    fs = np.arange(w["a"] + 4, w["b"] - 3, every)
    for i, f in enumerate(fs): put(boot(rng(1200 + s + i), 0.65), fr(f), g, p0 + (p1 - p0) * i / max(1, len(fs) - 1), name if i == 0 else None)
def flap(f, s): put(rustle(0.3, rng(s), 1.1, 500, 3200), fr(f), -14, 0.0, "the tent flap")
# 1 the donkey, the line
chew(3, L[1] + 60); put(whoosh(0.6, rng(20), 0.5, 200, 1400), fr(SHOT["hook~line"][0]), -18, -0.2)
for i in range(6): put(pop(0.6), fr(at(1, 7) + 3 + 3 * i), -20, 0.5 * (-1) ** i, "six gulps" if i == 0 else None)
put(boom(rng(22), 46, 0.8), fr(at(1, 9)), -13, 0.0, "THIEF")
# 2 the empty chest
put(creak(0.3, rng(30), 90, 190) * 0.6, fr(L[2]), -14, 0.3, "the empty chest"); put(knock(rng(31), 1.0, 160), fr(at(2, 5) + 2), -8, 0.3); put(whoosh(0.28, rng(32), 0.45, 500, 2700), fr(at(2, 8) - 5), -15, -0.2, "he points"); put(rustle(0.2, rng(33), 0.9, 900, 4500), fr(at(2, 13)), -17, -0.3); put(boom(rng(34), 50, 0.9), fr(at(2, 16)), -8, 0.0, "LOCK HER UP")
# 3 the judge
put(knock(rng(40), 1.2, 230), fr(L[3] - 2), -9, 0.0, "a knock like a gavel"); put(rustle(0.3, rng(41), 1.0, 700, 3800), fr(at(3, 1) - 4), -17); put(whoosh(0.26, rng(42), 0.45, 500, 2700), fr(at(3, 11) - 5), -16, 0.2); put(knock(rng(43), 1.2, 230), fr(at(3, 12)), -9, 0.1, "you too")
# 4-5 the test
for i, e in enumerate(CJ["flaps"]):  # the cloth is pulled aside, and falls shut
    put(rustle(0.24, rng(1400 + i), 1.0, 700, 4200), fr(e["grab"]), -15, -0.3, "the flap, pulled aside" if i == 0 else None); put(rustle(0.34, rng(1420 + i), 1.1, 400, 2600), fr(e["rel"]), -14, -0.25, "it falls shut" if i == 0 else None); put(thump(rng(1440 + i), 90, 0.18, 0.5), fr(e["rel"] + 6), -19, -0.25)
steps(W["cook"], 9, -12, -0.4, -0.2, "the cook goes in", 0); put(creak(0.55, rng(51), 70, 130) * 0.5, fr(at(4, 11)), -13, 0.0, "the whole market leans in"); put(rustle(0.4, rng(52), 1.2, 600, 3000), fr(at(4, 11) - 2), -14)
steps(W["gardener"], 8, -14, -0.6, -0.3, "the gardener", 20); steps(W["guardUp"], 6, -12, 0.0, -0.4, "the guard marches up", 30); steps(W["guard"], 8, -14, -0.6, -0.3, "the guard", 40)
for i, f in enumerate((at(4, 13) + 4, at(5, 2) + 6, at(5, 5) + 6)): put(clink(rng(60 + i), 3400, 0.05, 0.5), fr(f), -25, 0.3, "nothing at all" if i == 0 else None)
Y = CJ["yawn"]; t_ = tt(1.05); put(fades(bp(rng(70).standard_normal(len(t_)), 300, 1500) * np.sin(np.pi * t_ / 1.05) ** 1.3 * 0.7, 0.05, 0.2), fr(Y["a"] + 4), -14, 0.2, "the yawn: air only")
# 6 the girl
steps(W["girl"], 12, -14, 0.1, 0.0, "the girl, very small steps", 60)
for i in range(11): put(clink(rng(80 + i), 2300 + 300 * (i % 2), 0.02, 0.6), fr(at(6, 5)) + 0.062 * i, -21, 0.08 * (-1) ** i, "her teeth" if i == 0 else None)
for i in range(8): put(thump(rng(95 + i), 210, 0.07, 0.7), fr(at(6, 7) + 1 + 1.4 * i), -15, 0.6 * np.sin(i * 2.2), "hands over ears" if i == 0 else None)
chew(at(6, 11) - 5, at(6, 11) + 14, -15)
# 7 the merchant
steps(W["richIn"], 11, -11, 0.2, 0.0, "he strolls in", 80); steps({"a": W["richOut"]["a"] - 2, "b": W["richOut"]["b"] + 3}, 8, -12, 0.0, -0.1, "and out", 100); [put(glock(m2f(n), 0.5, rng(110 + i), 0.9), fr(at(7, 11) + 13) + 0.06 * i, -16, 0.1, "a wink" if i == 0 else None) for i, n in enumerate((89, 96))]
# 8-9 everybody laughs, and then nobody
for i in range(16): put(thump(rng(120 + i), 150 + 30 * (i % 4), 0.09, 0.8), fr(at(8, 11) - 4 + 3.4 * i), -16, 0.7 * np.sin(i * 1.9), "slapped knees, stamping feet" if i == 0 else None)
put(whoosh(0.5, rng(140), 0.5, 200, 1300), fr(SHOT["laugh"][0]), -17); put(knock(rng(141), 1.4, 180), fr(at(9, 3) - 3), -6, 0.0, "the judge", wet=True)
# 10 hand by hand
for i, u in enumerate(CJ["up"][:9]):
    if u < SHOT["row~clean"][0] + 8: put(knock(rng(150 + i), 0.8, 300 + 34 * i), fr(u + 4), -10, -0.5 + 0.1 * i, "black hands, one after another" if i == 0 else None); put(rustle(0.12, rng(165 + i), 0.9, 900, 4500), fr(u), -18, -0.5 + 0.1 * i)
put(rustle(0.16, rng(180), 0.9, 900, 4500), fr(CJ["up"][9]), -15); [put(clink(rng(181 + i), 3000 + 420 * i, 0.16, 0.9), fr(at(10, 15) + 2) + 0.07 * i, -17, 0.25 * (-1) ** i, "clean as a whistle" if i == 0 else None) for i in range(4)]
put(boom(rng(190), 40, 1.6, 1.1), fr(at(10, 20)), -5, 0.0, "the merchant's", wet=True)
# 11 in the tent
for i in range(6): put(rustle(0.2, rng(200 + i), 1.3, 1300, 6000), fr(at(11, 1) + 8 * i), -13, 0.15 * (-1) ** i, "brush, brush" if i == 0 else None)
put(clink(rng(210), 900, 0.12, 0.7), fr(at(11, 6)), -17, -0.3, "the bucket"); put(creak(0.4, rng(211), 60, 110) * 0.4, fr(at(11, 9)), -15); put(whoosh(0.22, rng(212), 0.3, 600, 3200), fr(at(11, 13)), -14, 0.0, "he snatches his hand back"); put(thump(rng(213), 120, 0.15, 0.9), fr(at(11, 13) + 3), -13)
# 12 gold
R = CJ["run"]; put(whoosh(0.35, rng(220), 0.3, 400, 2400), fr(CJ["spin"]), -13, 0.2, "he spins round"); put(whoosh(0.35, rng(219), 0.35, 400, 2400), fr(R["a"]), -14, 0.3, "off he goes"); steps(CJ["after"]["judge"], 13, -17, -0.4, 0.0, "the judge, in no hurry", 700); put(rustle(0.3, rng(218), 1.2, 300, 1800), fr(R["b"] - 5), -13, 0.4, "he skids")
for i, f in enumerate(np.arange(R["a"] + 2, R["b"] - 2, 6.5)): put(boot(rng(221 + i), 0.9), fr(f), -10, 0.0)
SP = CJ["spill"]
for i in range(64):
    q = rng(240 + i); a = fr(SP) + 0.36 + 1.15 * (i / 64) ** 0.8; put(clink(q, 2600 + 2200 * q.random(), 0.10 + 0.12 * q.random(), 0.9), a, -14 + 3 * q.random(), 0.5 * (q.random() * 2 - 1), "it rains gold" if i == 0 else None); put(clink(q, 3300 + 1500 * q.random(), 0.06, 0.7), a + 0.26, -20, 0.5 * (q.random() * 2 - 1))
for i, d in enumerate((0, 0.12, 0.2, 0.26, 0.30, 0.33, 0.35)): put(clink(rng(310 + i), 3900, 0.07, 0.8), fr(at(12, 12) + 6) + d, -19, 0.4, "the last coin spins" if i == 0 else None)
# 13 pay her
put(whoosh(0.4, rng(319), 0.4, 500, 1900), fr(CJ["bag"]["a"]), -19, 0.2, "the bag flies"); put(thump(rng(318), 150, 0.16, 0.9), fr(CJ["bag"]["b"]), -11, 0.0, "caught"); put(clink(rng(320), 2700, 0.2, 0.9), fr(CJ["bag"]["b"]), -14, -0.1); put(whoosh(0.3, rng(321), 0.4, 400, 2000), fr(CJ["give"]), -17, -0.2); put(thump(rng(322), 130, 0.2, 1.0), fr(CJ["give"] + 12), -9, -0.2, "into her hands"); [put(clink(rng(323 + i), 2500 + 300 * i, 0.18, 0.9), fr(CJ["give"] + 12) + 0.03 * i, -14, -0.2) for i in range(4)]
# 14 the tin
LD = CJ["lids"]; put(creak(0.12, rng(330), 200, 420) * 0.5, fr(LD["a"]), -14, -0.1); put(clink(rng(331), 1250, 0.45, 1.0), fr(LD["a"] + 5), -8, -0.1, "the lid of the tin", wet=True); put(clink(rng(332), 1700, 0.25, 0.8), fr(LD["b"] + 1), -12, -0.3)
put(knock(rng(333), 1.0, 330), fr(at(14, 11)), -8, 0.0, "empty", wet=True); put(clink(rng(334), 1500, 0.4, 0.7), fr(at(14, 11)), -13, 0.0, wet=True); put(whoosh(0.35, rng(335), 0.4, 300, 1600), fr(SHOT["tin~who"][0]), -20)
# 15 innocent
[put(pop(1.0), fr(CJ["handsK"] + 3 + 3 * i), -9, 0.3 * (-1) ** i, "two black hands" if i == 0 else None) for i in range(2)]; [put(glock(m2f(n), 0.5, rng(341 + i), 1.0), fr(at(15, 9)) + 0.09 * i, -15, 0.1, "so proud" if i == 0 else None) for i, n in enumerate((84, 88, 91, 96))]
# 16 the tin turns
for i in range(7): put(creak(0.09, rng(350 + i), 240, 300) * 0.5, fr(at(16, 4) + 2.2 * i), -15, -0.1, "she turns the tin round" if i == 0 else None)
put(boom(rng(360), 44, 1.0, 1.0), fr(at(16, 6) + 1), -9, 0.0, "soot", wet=True); put(pop(0.8)[::-1].copy(), fr(at(16, 9)), -12, 0.2, "the penny drops"); put(whoosh(0.8, rng(361), 0.5, 200, 1400), fr(SHOT["loop"][0]), -19, 0.2, "to the window"); chew(TOTAL - 12, TOTAL - 1, -17)
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(97)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
BT = 60 / 112
# the market tune: a tuba that walks and a tune that shrugs. (beat, note, length); F major, eight beats
TUNE = [(0, 72, .5), (.5, 74, .5), (1, 72, .5), (1.5, 69, .5), (2, 65, 1), (3, 67, .5), (3.5, 69, .5), (4, 70, .5), (4.5, 69, .5), (5, 67, .5), (5.5, 64, .5), (6, 65, 1), (7, 60, .5)]
CH = {"F": (41, (65, 69, 72)), "C": (36, (64, 67, 70)), "Bb": (34, (65, 70, 74)), "d": (38, (65, 69, 74)), "g": (43, (67, 70, 74)), "A": (33, (64, 69, 73))}
def oom(t0, t1, prog, k=1.0, bt=BT, light=False, up=0):
    i, t = 0, t0
    while t < t1 - 0.05:
        r, ch = CH[prog[(i // 4) % len(prog)]]; lo = r + (0 if i % 2 == 0 else 7) + up
        if light: mput(pluck(m2f(lo + 12), 0.6 * k, MR, 0.45, 0.35), t, 1.0, -0.1)
        else: mput(brass(m2f(lo), 0.2, 0.6 * k, MR), t, 0.85, -0.15); mput(brush(0.3 * k, MR, 0.2), t + bt / 2, 0.8, 0.2)
        if t + bt / 2 < t1 - 0.03: [mput((pluck if not light else vibes)(m2f(c + up), (0.3 if not light else 0.12) * k, MR, 0.3), t + bt / 2, 1.0, 0.25) for c in ch]
        t += bt; i += 1
def tune(t0, t1, inst="pluck", k=1.0, up=0, bt=BT, notes=TUNE, rep=4):
    span = 8 * bt
    for j in range(rep):
        for b, n, d in notes:
            t = t0 + j * span + b * bt
            if t < t1 - 0.04: mput({"pluck": lambda: pluck(m2f(n + up), 0.66 * k, MR, 0.7, 0.6), "box": lambda: musicbox(m2f(n + 12 + up), 0.36 * k, MR, 1.4), "glock": lambda: glock(m2f(n + 12 + up), 0.3 * k, MR, 0.9), "brass": lambda: brass(m2f(n + up), max(0.12, d * bt * 0.8), 0.55 * k, MR)}[inst](), t, 1.0, 0.12)
def hit(t, notes, k=1.0, lo=29): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
stops = []  # (from, to) in seconds: the music is cut dead
def stop(a, b): stops.append((fr(a), fr(b)))
# 1 the hook: the tune, straight away; the tuba stays on one note when the word thief falls
oom(0.0, fr(at(1, 9)) - 0.03, ("F", "C", "F"), 1.0); tune(0.0, fr(at(1, 9)) - 0.03, "pluck", 1.0); tune(0.0, fr(at(1, 9)) - 0.03, "glock", 0.6); cue(0.0, "music: the market tune"); hit(fr(at(1, 9)), (65, 68, 71), 0.9)
# 2 the merchant's huff
G0 = fr(L[2]) + 0.05; oom(G0, fr(at(2, 14)) - 0.1, ("d", "A", "d", "g"), 0.85, 0.44); [mput(brass(m2f(n), d, 0.7, MR), G0 + 0.44 * b, 0.9, 0.15) for b, n, d in ((1, 62, .2), (1.5, 65, .2), (2, 69, .35), (3, 68, .2), (3.5, 69, .2), (4, 74, .4), (5.5, 73, .2), (6, 74, .4))]; cue(G0, "the merchant, offended, in a minor key"); hit(fr(at(2, 16)), (62, 65, 68), 1.0)
# 3 the judge: slow, square, sure of itself
J0 = fr(L[3]); oom(J0, fr(at(3, 11)) - 0.1, ("F", "Bb"), 0.7, 0.5, True); [mput(brass(m2f(n), 0.4, 0.55, MR), J0 + 0.5 * i, 0.85, -0.1) for i, n in enumerate((53, 57, 60, 58))]; cue(J0, "the judge"); [mput(pluck(m2f(n), 0.6, MR, 0.5, 0.5), fr(at(3, 11)) + 0.16 * i, 1.0, 0.1) for i, n in enumerate((65, 60))]
# 4-7 the test: tiptoe upward, then nothing
def tiptoe(a, b, root, k=1.0, sp=0.2):
    seq = [0, 3, 6, 7, 6, 9, 10, 12, 13, 15, 16, 18, 19, 21]; t = fr(a); i = 0
    while t < fr(b) - 0.06: mput(pluck(m2f(root + seq[min(i, 13)]), (0.42 + 0.02 * i) * k, MR, 0.28, 0.5), t, 1.0, 0.15 * (-1) ** i); t += sp; i += 1
tiptoe(L[4], at(4, 13) - 4, 50, 1.0); cue(fr(L[4]), "tiptoe up, and up");
stop(at(4, 13) - 4, L[5] - 1); tiptoe(L[5], at(5, 2) - 3, 53, 1.0, 0.16); stop(at(5, 2) - 3, at(5, 3) - 1); tiptoe(at(5, 3), at(5, 5) - 3, 55, 1.0, 0.16); stop(at(5, 5) - 3, at(5, 6) - 2)
cue(fr(at(4, 13)), "SILENCE: the music stops dead, every time"); [mput(brass(m2f(n), d, 0.6, MR), fr(at(5, 7)) + t0, 0.9, 0.1) for n, t0, d in ((53, 0, 0.5), (48, 0.5, 0.75))]; cue(fr(at(5, 7)), "the donkey's two notes")
[mput(musicbox(m2f(n), 0.3, MR, 1.4), fr(L[6]) + 0.27 * i, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((81, 80, 81, 77, 76, 77))]; tiptoe(at(6, 5), at(6, 11) - 4, 52, 1.1, 0.14); stop(at(6, 11) - 7, L[7] - 2); cue(fr(L[6]), "a music box for the girl")
S0 = fr(L[7]); oom(S0, fr(at(7, 9)) - 0.05, ("F", "C", "Bb", "F"), 0.85, 0.42, True); tune(S0, fr(at(7, 9)) - 0.05, "pluck", 1.0, -12, 0.42); cue(S0, "his stroll: the same tune, hands behind its back"); stop(at(7, 9) - 3, at(7, 11) + 12); [mput(vibes(m2f(n), 0.26, MR, 0.8), fr(at(7, 11) + 13) + 0.08 * i, 1.0) for i, n in enumerate((77, 81))]
# 8 everybody laughs: the tune, much too loud
B0 = fr(L[8]); oom(B0, fr(at(8, 5)) - 0.05, ("F", "C"), 0.75, 0.42, True); LA = fr(at(8, 7)); QT = 0.4; oom(LA, fr(at(9, 2)), ("F", "C", "F", "C"), 1.25, QT); tune(LA, fr(at(9, 2)), "brass", 1.1, -12, QT); tune(LA, fr(at(9, 2)), "glock", 1.0, 0, QT); cue(LA, "the whole market laughs: the band does it"); stop(at(9, 2) + 2, at(9, 3) - 4)
# 9-10 show me your hands: a scale, one note a hand, and the wrong one
def low(a, b, notes, k=1.0, fin=0.3, fout=0.3):
    d = fr(b - a); t = tt(d); y = np.zeros((2, len(t)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.997), (1, 1.003)): y[c] += (0.5 * signal.sawtooth(phase(np.full(len(t), m2f(n) * det)) + j) + np.sin(2 * np.pi * m2f(n) * det * t + j)) / len(notes)
    y = np.array([lp(c, 340) for c in y]) * (0.78 + 0.22 * np.sin(2 * np.pi * 0.4 * t)); e = np.ones(len(t)); e[: ns(fin)] = np.linspace(0, 1, ns(fin)); e[-ns(fout):] = np.linspace(1, 0, ns(fout)); place(mus, y * e * 0.5 * k, fr(a), 1.0)
low(at(9, 3) - 3, L[10] + 4, (29, 36, 41), 0.8); low(L[10], at(10, 12) - 2, (29, 36, 41), 0.6)
for i, u in enumerate(CJ["up"][:9]): mput(pluck(m2f((53, 55, 57, 58, 60, 62, 64, 65, 67)[i]), 0.75, MR, 0.7, 0.6), fr(u + 4), 1.0, -0.4 + 0.09 * i); mput(vibes(m2f((65, 67, 69, 70, 72, 74, 76, 77, 79)[i]), 0.26, MR, 0.8), fr(u + 4), 1.0, -0.4 + 0.09 * i)
cue(fr(CJ["up"][0]), "one note for every pair of hands"); [mput(musicbox(m2f(n), 0.36, MR, 1.6), fr(at(10, 15)) + 0.2 * i, 1.0, 0.1) for i, n in enumerate((84, 83, 78))]; cue(fr(at(10, 15)), "the wrong note"); hit(fr(at(10, 20)), (53, 59, 62, 68), 1.2); low(at(10, 20), L[11] - 2, (29, 35), 0.9, 0.05, 0.3)
# 11 the trick: the tiptoe tune again, but now we are in on it
tune(fr(L[11]), fr(at(11, 7)) - 0.05, "pluck", 0.95, -12, 0.33); oom(fr(L[11]), fr(at(11, 7)) - 0.05, ("F", "C"), 0.7, 0.33, True); cue(fr(L[11]), "the trick, very pleased with itself")
for i in range(26):
    t = fr(at(11, 7)) + 0.075 * i
    if t < fr(at(11, 13)) - 0.03: mput(pluck(m2f(62 + (i % 2)), 0.3 + 0.012 * i, MR, 0.2, 0.5), t, 1.0, 0.2 * (-1) ** i)
[mput(pluck(m2f(n), 0.7, MR, 0.4, 0.5), fr(at(11, 13)) + 0.09 * i, 1.0, 0) for i, n in enumerate((68, 62, 57, 53))]
# 12 run
RN = fr(L[12]); oom(RN, fr(SP) - 0.02, ("d", "A", "d"), 1.0, 0.27); [mput(pluck(m2f(62 + [0, 1, 2, 3, 4, 5, 6, 7][i % 8] + 12 * (i // 8)), 0.5, MR, 0.25, 0.6), RN + 0.135 * i, 1.0, 0.2) for i in range(9)]; cue(RN, "he runs"); [mput(glock(m2f(n), 0.32, MR, 1.2), fr(SP) + 0.3 + 0.075 * i, 1.0, 0.3 * (-1) ** i) for i, n in enumerate((101, 98, 96, 93, 89, 86, 84, 81, 77, 74, 72, 69, 65))]; mput(cymbal(0.25, MR, 1.8), fr(SP) + 0.35, 0.6); cue(fr(SP), "gold")
# 13 pay her
PY = fr(L[13]); [mput(brass(m2f(n), d, 0.55, MR), PY + t0, 0.85, -0.1) for n, t0, d in ((53, 0.1, 0.4), (57, 0.55, 0.35), (60, 0.95, 0.35))]; GV = fr(CJ["give"] + 12); mput(pad([m2f(n) for n in (53, 57, 60, 65, 69)], fr(L[14]) - GV + 0.35, 0.8, MR, 0.12, 0.4), GV - 0.08, 1.1); [mput(glock(m2f(n), 0.34, MR, 1.2), GV + 0.07 * i, 1.0, 0.25 * (-1) ** i) for i, n in enumerate((77, 81, 84, 89))]; cue(GV, "the first warm chord, for the girl")
# 14-16 the kitchen: the market tune, asleep, on a music box
KN = fr(L[14]); KB = 0.46; tune(KN, fr(LD["b"]) - 0.05, "box", 1.0, 0, KB); oom(KN, fr(LD["b"]) - 0.05, ("F", "C"), 0.55, KB, True); cue(KN, "night: the tune on a music box"); [mput(vibes(m2f(n), 0.32, MR, 1.0), fr(at(14, 9)) + 0.16 * i, 1.0, 0) for i, n in enumerate((69, 68, 63))]
[mput(pluck(m2f(n), 0.6, MR, 0.4, 0.45), fr(at(14, 12)) + 0.15 * i, 1.0, -0.1) for i, n in enumerate((50, 53, 56, 59))]; HK = fr(CJ["handsK"]); oom(fr(L[15]) + 0.1, fr(at(15, 8)) - 0.1, ("F", "C", "F"), 0.8, 0.42, True); tune(fr(L[15]) + 0.1, fr(at(15, 8)) - 0.1, "pluck", 0.95, -12, 0.42); cue(fr(L[15]), "his own trick, his own tune"); [mput(brass(m2f(n), d, 0.6, MR), fr(at(15, 9)) + t0, 0.9, 0.1) for n, t0, d in ((65, 0.05, 0.12), (69, 0.18, 0.12), (72, 0.31, 0.3))]
W0 = fr(L[16]); [mput(musicbox(m2f(n), 0.32, MR, 1.6), W0 + 0.3 * i, 1.0, 0.15 * (-1) ** i) for i, n in enumerate((81, 84, 82))]; tiptoe(at(16, 3), at(16, 6) - 1, 53, 1.0, 0.11); hit(fr(at(16, 6)), (65, 68, 71), 0.8); [mput(brass(m2f(n), d, 0.6, MR), fr(at(16, 8)) + t0, 0.9, 0.1) for n, t0, d in ((60, 0.05, 0.14), (58, 0.22, 0.14), (55, 0.39, 0.14), (52, 0.56, 0.2))]; [mput(pluck(m2f(n), 0.5, MR, 0.5, 0.6), DUR - 0.28 + 0.14 * i, 1.0, 0.1) for i, n in enumerate((67, 70))]; cue(fr(at(16, 8)), "down the stairs, and into the tune of frame 0")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"pull", "donkey's", "tail", "screams", "thief", "merchant's", "gold", "gone", "servant", "girl", "lock", "up", "ten", "people", "tested", "you", "too", "cook", "dark", "tent", "market", "leans", "silence", "gardener", "guard", "yawns", "shaking", "covers", "ears", "nothing", "merchant", "strolls", "smiles", "sound", "magic", "donkey", "broken", "laughs", "doesn't", "show", "hands", "nine", "pairs", "black", "one", "pair", "clean", "covered", "soot", "only", "scared", "touch", "run", "falls", "coat", "good", "judge", "pay", "her", "wife", "cake", "tin", "empty", "who", "ate", "proudly", "see", "innocent", "today", "put"}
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
    fh.write(f"# Why Ten Suspects Pulled a Donkey's Tail - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 17): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
