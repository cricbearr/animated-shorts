# Sound for "How to Find Your Way Home in Fog": the owner's voice take, an original score and synthesized SFX.
# One tune in G major. Alone in the fog he only has a broken piece of it on a music box; the whole tune is the party under his boat. It comes back wrong while he dances,
# in the minor and twice as fast in the race, and complete in the harbour. His shout is a horn call of two notes, and so is every echo: he and the dolphins do the same thing.
# No synthesized voices, laughs or crowd chatter: a horn shouts, a slide falls, flippers clap.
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
from sfx_gen import bubbles, splash_big, water_bed, flag_flutter, applause, rattle, whoosh, breeze, clink, bird_chirps, creak, wood_crack, boot, timber_tear, stroll_step

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 27)}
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
F = lambda f: fr(f)

C = CJ; X = {k: C[k] for k in C if k.isupper()}; SH, HC, EC = X["SHOUT"], X["HITS_CLIFF"], X["ECHO"]; UND = SHOT["dive"][0] + 24; OUT_ = X["BURST_UP"]; DN, UPP = X["DIP"], X["BACK"] - 3  # his own visit to the party
def cloth(dur, r, rate=17, k=1.0):  # wet cloth that shivers on the wind
    t = tt(dur); n = len(t); g = (0.5 + 0.5 * np.sin(phase(rate * (1 + 0.25 * smooth_noise(n, r, 3))))) ** 3; return fades(bp(r.standard_normal(n), 250, 2600) * g * k, 0.02, 0.06)
def inhale(dur, r, k=1.0): t = tt(dur); return fades(bp(r.standard_normal(len(t)), 700, 4200) * (t / dur) ** 1.6 * k, 0.02, 0.03)
def gulp_(r, k=1.0): t = tt(0.32); return fades((np.sin(phase(np.interp(t, [0, 0.1, 0.16, 0.32], [180, 95, 300, 140]))) * np.interp(t, [0, 0.03, 0.12, 0.17, 0.32], [0, 1, 0.3, 1, 0]) + 0.25 * bp(r.standard_normal(len(t)), 200, 1200) * np.exp(-t / 0.05)) * k, 0.003, 0.05)
def boing(k=1.0, a=140, b=420): t = tt(0.5); return fades(np.sin(phase(np.geomspace(a, b, len(t)) * (1 + 0.09 * np.sin(2 * np.pi * 17 * t)))) * np.exp(-t / 0.16) * k, 0.002, 0.06)
def click_(r, f=3800, k=1.0): t = tt(0.035); return fades((np.sin(2 * np.pi * f * t) + 0.6 * bp(r.standard_normal(len(t)), 2500, 11000)) * np.exp(-t / 0.006) * k, 0.0005, 0.01)
def tick_(r, k=1.0, f=2600): t = tt(0.07); return fades((np.sin(2 * np.pi * f * t) * np.exp(-t / 0.007) + 0.5 * np.sin(2 * np.pi * f * 0.41 * t) * np.exp(-t / 0.018)) * k, 0.0005, 0.02)
def splash_(r, k=1.0, dur=0.7): t = tt(dur); y = bp(r.standard_normal(len(t)), 450, 5200) * np.interp(t, [0, 0.03, 0.16, dur], [0, 1, 0.4, 0]) ** 1.3 + 0.7 * lp(r.standard_normal(len(t)), 260) * np.exp(-t / 0.09); addm(y, 0.35 * bubbles(dur * 0.8, r, 40)[: ns(dur * 0.8)], 0.1); return fades(y * k, 0.002, 0.1)
def paper(r, k=1.0): t = tt(0.26); return fades(bp(r.standard_normal(len(t)), 1400, 9000) * np.sin(np.pi * t / 0.26) ** 0.7 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)) * k, 0.01, 0.05)
def honk(d, k=1.0): # his shout: a horn, never a voice
    return brass(m2f(62), d, 1.0 * k, rng(77)) + 0.8 * np.pad(brass(m2f(57), d, 1.0 * k, rng(78)), (0, 0))
def ring_(r, k=1.0, dur=1.4): t = tt(dur); return fades((np.sin(2 * np.pi * 2350 * t) + 0.7 * np.sin(2 * np.pi * 3120 * t)) * (0.5 + 0.5 * signal.square(2 * np.pi * 21 * t)) * k * 0.6, 0.002, 0.1)
# ---- the sea, above and below
wb = water_bed(DUR + 0.5, rng(401), 1.0); wb = st(wb)[:, :N] if np.asarray(wb).ndim > 1 or len(wb) >= N else st(np.pad(wb, (0, N - len(wb))))
g_ = np.ones(N) * 0.6; g_[ns(F(UND)):ns(F(OUT_))] = 0; g_[ns(F(DN)):ns(F(UPP))] = 0; race = np.zeros(N); race[ns(F(X["GO"])):ns(F(X["HARBOUR"] + 40))] = 1; race = uniform_filter1d(race, ns(0.3)); g_ = uniform_filter1d(g_, ns(0.12)); lvl = np.sqrt(np.mean(wb ** 2)) + 1e-9
place(sfx, wb / lvl * 0.05 * (g_ + 0.5 * race), 0, dbg(-2)); cue(0, "small waves on the hull")
wind = np.array([bp(rng(405 + c).standard_normal(N), 300, 2600) for c in (0, 1)]) * race; place(sfx, wind, 0, dbg(-13)); cue(F(X["GO"]), "the boat takes off: wind and spray")
bed(np.array([lp(rng(407 + c).standard_normal(ns(D(UND, OUT_))), 240) for c in (0, 1)]), UND, OUT_, -9, 0.1, 0.03, "under water"); b_ = bubbles(D(UND, OUT_), rng(409), 13); bed(b_, UND, OUT_, -13, 0.1, 0.03)
bed(np.array([lp(rng(807 + c).standard_normal(ns(D(DN, UPP))), 240) for c in (0, 1)]), DN, UPP, -11, 0.1, 0.05, "he is under water too"); bed(bubbles(D(DN, UPP), rng(809), 9), DN, UPP, -17, 0.1, 0.05)
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), F(c) - 0.13, -29, 0.25 * ((c % 3) - 1))
# 1-2 hands in the fog
[put(creak(0.12, rng(820 + i), 520 + 60 * i, 380), F(3 + 7 * i), -15, 0.4 * (-1) ** i, "somebody's hands on his face" if i == 0 else None) for i in range(3)]; put(whoosh(0.35, rng(825), 0.35, 300, 2600), F(25), -9, 0.2, "and gone"); put(boing(0.8, 260, 170), F(26), -15)
for i, f in enumerate((6, at(1, 10) + 6, at(1, 13), at(1, 16) - 2, at(1, 18) + 4)): put(whoosh(0.3, rng(20 + i), 0.5, 250, 1100), F(f), -17, 0.4 * (-1) ** i, "hands in and out of the fog" if i == 0 else None)
put(inhale(0.5, rng(30), 1.3), F(at(1, 19)) - 0.1, -8, 0, "a very deep breath"); put(creak(0.25, rng(31), 300, 420), F(L[2]) + 0.05, -20, 0, "cheeks under pressure"); put(whoosh(0.18, rng(32), 0.4, 900, 3500), F(at(2, 1)) + 0.15, -18)
# 3 the shout and the echo: one horn call, there and back
put(inhale(0.2, rng(40), 1.0), F(SH) - 0.2, -11); put(honk(0.5), F(SH), -5, -0.1, "THE SHOUT"); put(whoosh(0.7, rng(41), 0.3, 200, 2600), F(SH), -8, 0.1); put(thump(rng(42), 80, 0.3), F(HC), -8, 0.5, "it hits the cliff"); put(rattle(0.4, rng(43), 26), F(HC) + 0.03, -17, 0.5)
put(lp(honk(0.4, 0.9), 1500), F(HC) + 0.02, -10, 0.5, "and comes back", wet=True); put(whoosh(0.4, rng(44), 0.7, 300, 3000), F(EC) - 0.3, -7, 0.1); put(thump(rng(45), 120, 0.2), F(EC), -9); put(flag_flutter(0.5, rng(46)), F(EC), -12, -0.2, "his hair")
put(knock(rng(50), 0.7, 420), F(at(4, 1)) - 0.12, -15, 0.2, "tap, tap on the clever head"); put(knock(rng(51), 0.7, 420), F(at(4, 1)) + 0.16, -15, 0.2)
# 5 down
put(splash_(rng(60), 1.0, 0.6), F(UND) - 0.08, -9, 0, "through the surface"); put(bubbles(1.3, rng(61), 60), F(UND), -11)
put(clink(rng(62), 2600, 0.5, 1.0), F(at(5, 9)), -12, 0.2, "ting on the glass"); put(clink(rng(63), 2600, 0.5, 1.0), F(at(5, 9)) + 0.2, -12, 0.2)
R5 = X["RUIN"]; put(whoosh(0.5, rng(64), 0.85, 200, 1600), F(R5) - 0.42, -6, 0, "the shout comes down"); put(lp(honk(0.3, 0.8), 900), F(R5) - 0.2, -9, 0); put(boom(rng(65), 52, 0.8, 1.0), F(R5), -5, 0, "everything breaks")
for i in range(16): put(clink(rng(66 + i), 1700 + 2900 * rng(90 + i).random(), 0.25, 1.0), F(R5) + 0.022 * i * (1 + 0.6 * rng(95 + i).random()), -12 - 0.4 * i, 0.5 * (-1) ** i, wet=i % 3 == 0)
put(knock(rng(84), 0.8, 130), F(R5) + 0.16, -11, -0.2, "the cake"); put(clink(rng(85), 3300, 0.6, 0.8), F(at(5, 18)) + 0.25, -17, 0.2, "the last piece of glass")
# 6-7
put(splash_(rng(100), 1.3, 0.9), F(OUT_) - 0.02, -4, 0.2, "the best man"); put(boom(rng(101), 46, 0.5), F(OUT_), -10); put(flag_flutter(0.55, rng(102)), F(at(6, 1)), -13, -0.2)
for i in range(10): put(splash_(rng(110 + i), 0.8, 0.4), F(X["POPUP"] + 2.2 * i), -13, 0.6 * np.sin(i * 2.3), "eleven more" if i == 0 else None)
put(rustle(0.3, rng(125), 1.0), F(at(7, 3)) - 0.1, -13, 0, "the little book"); put(knock(rng(126), 0.6, 300), F(at(7, 4)), -17)
# 8 the flag
for i, f in enumerate((L[8] - 1, L[10] - 1, L[14] - 1)): put(paper(rng(130 + i), 1.2), F(f), -9, 0.1, "a page turns")
put(flag_flutter(0.6, rng(135)), F(X["YANK"]) - 0.45, -14, -0.4); put(rip(0.24, rng(136), 1.1), F(X["YANK"]) - 0.02, -7, -0.3, "he tears down his own flag"); [put(rustle(0.1, rng(137 + i), 1.1, 900, 5000), F(X["YANK"] + 5 + 4 * i), -13, 0.1 * (-1) ** i) for i in range(4)]; put(whoosh(0.14, rng(142), 0.6, 700, 3200), F(X["KNOT"]), -12, 0, "zip")
# 9 judged
put(creak(0.3, rng(145), 180, 120), F(at(9, 5)), -17, 0.3, "one eyebrow"); put(pop(1.1), F(X["HATTED"]), -9, 0, "a hat"); put(boing(0.7, 220, 330), F(X["HATTED"]) + 0.02, -18)
# 10-13 the present
put(whoosh(0.4, rng(150), 0.6, 250, 1500), F(X["RISE"]), -9, 0.5, "the groom swims in"); put(bubbles(0.5, rng(149), 45), F(X["RISE"]) + 0.1, -13, 0.3); [put(clink(rng(151 + i), 2100 + 420 * i, 0.4, 0.8), F(at(10, 6)) + 0.06 * i, -19, 0.3) for i in range(4)]
for i in range(5): f0 = L[11] - 4 + 4.5 * i; put(whoosh(0.22, rng(160 + i), 0.3, 400, 2200), F(f0), -13, 0.4 * (-1) ** i, "everything floats away" if i == 0 else None); put(pop(0.8), F(f0 + 3), -12, 0.5 * (-1) ** i); put(bubbles(0.5, rng(165 + i), 40), F(f0 + 4), -15, 0.5 * (-1) ** i)
def quack(k=1.0): t = tt(0.16); return fades(signal.sawtooth(phase(np.interp(t, [0, 0.05, 0.16], [620, 820, 560]))) * np.exp(-t / 0.07) * 0.5 * k, 0.003, 0.03)
put(bp(quack(), 700, 3800), F(L[11]) + 0.02, -9, 0.4, "a rubber duck"); put(clink(rng(171), 640, 0.5, 1.0), F(L[11] + 32), -13, 0.4)
[put(tick_(rng(172 + i), 0.8, 3400), F(at(11, 4)) + 0.055 * i * (1 + 0.12 * i), -15, 0) for i in range(6)]; put(clink(rng(180), 2900, 0.9, 0.9), F(at(11, 5)) + 0.1, -11, 0, "it points home", wet=True)
G13 = X["GULP"]; put(boing(0.5, 300, 180), F(X["GIVEN"]), -18, 0.3); put(knock(rng(181), 1.0, 170), F(G13) + 0.06, -5, 0.2, "snap"); put(gulp_(rng(182), 1.3), F(G13 + 6), -3, 0.2, "gulp"); [put(tick_(rng(183 + i), 0.7, 1500), F(G13 + 8 + 2 * i), -18, 0.2) for i in range(5)]
t = tt(0.3); put(fades(signal.sawtooth(phase(np.interp(t, [0, 0.3], [105, 70]) * (1 + 0.1 * np.sin(2 * np.pi * 26 * t)))) * 0.5, 0.01, 0.08), F(X["BURP"]), -11, 0.2, "pardon"); [put(tick_(rng(190 + i), 0.9, 3400), F(X["BURP"] + 6 + 2 * i), -13, 0.3, "now he points home" if i == 0 else None) for i in range(5)]
# 14-16 dancing
for i, f in enumerate(np.arange(X["DANCE"], X["WORSE1"] - 4, 7.5)): put(boot(rng(200 + i), 0.45), F(f), -18, 0.15 * (-1) ** i, "very small steps" if i == 0 else None)
[put(knock(rng(215 + i), 0.9, 260 - 40 * i), F(L[15] + 1 + 5 * i), -10, 0.4 * (2 * i - 1), "1. 0." if i == 0 else None) for i in range(2)]
for i, f in enumerate(np.arange(X["WORSE1"], X["WORSE2"], 6.6)): put(creak(0.13, rng(220 + i), 300, 420), F(f), -14, 0.2 * (-1) ** i, "like a chicken" if i == 0 else None)
for i, f in enumerate(np.arange(X["WORSE2"], X["TENS"], 3.3)): put(whoosh(0.16, rng(230 + i), 0.4, 500, 2600), F(f), -12, 0.4 * (-1) ** i, "all arms" if i == 0 else None); put(boot(rng(240 + i), 0.8), F(f), -13)
[put(knock(rng(250 + i), 1.0, 380 + 60 * i), F(X["TENS"] + 4 * i), -8, 0.4 * (2 * i - 1), "10. 10." if i == 0 else None) for i in range(2)]; [put(pop(1.0), F(X["TENS"]) + 0.05 * i, -12, 0.3 * (-1) ** i) for i in range(4)]
bed(applause(2.4, rng(255), 26), X["TENS"], L[17], -13, 0.1, 0.4, "flippers clap")
for i in range(6): f0 = X["LEAPS"] - 4 + 5 * i; put(bubbles(0.6, rng(260 + i), 50), F(f0), -13, 0.5 * (-1) ** i, "round and round him" if i == 0 else None); put(whoosh(0.5, rng(266 + i), 0.5, 250, 1500), F(f0 + 6), -16, 0.3 * (-1) ** i);
# 17 tears, a hug, a watch
for i in range(8): put(pop(0.5), F(at(17, 1) + 5 * i), -19, -0.4 + 0.1 * i, "tears" if i == 0 else None)
put(creak(0.7, rng(280), 70, 150), F(at(17, 6)) + 0.1, -9, 0.4, "the poor boat"); T17 = F(SHOT["cry~time"][0] + 8); tk = np.arange(T17, F(X["ALARM"]) - 0.05, 0.25); [put(tick_(rng(290 + i), 1.0, 2900 if i % 2 else 2300), t_, -15 + 9 * i / max(1, len(tk) - 1), 0.2, "tick, tock" if i == 0 else None) for i, t_ in enumerate(tk)]
put(ring_(rng(300), 1.0, 0.5), F(at(18, 1) + 9), -15, 0.1, "three o'clock"); put(boom(rng(301), 60, 0.3), F(X["ALARM"]) - 0.05, -13)
# 19-20 the race
for i in range(12): put(splash_(rng(310 + i), 0.7, 0.3), F(L[19] + 1.6 * i), -15, 0.5 * np.sin(i)); 
put(creak(0.55, rng(325), 90, 260), F(X["GRAB"]) + 0.05, -9, 0, "the rope goes tight"); put(boing(1.0, 110, 240), F(X["GRAB"] + 14), -9, 0.1, "twang"); put(whoosh(0.9, rng(326), 0.25, 200, 3400), F(X["GO"]) - 0.08, -3, 0, "GO"); put(boom(rng(327), 50, 0.6), F(X["GO"]), -7); bed(flag_flutter(1.6, rng(328)), X["GO"] + 6, L[20], -10, 0.1, 0.1, "he flutters")
for i, (f, p) in enumerate(((X["CLIFF_L"] - 3, -0.8), (X["CLIFF_R"] - 3, 0.8), (X["SWERVE"] + 2, 0.4))): put(whoosh(0.75, rng(330 + i), 0.45, 120, 1500), F(f) - 0.32, -2, p, "a cliff, very close"); put(boom(rng(335 + i), 44, 0.5, 0.7), F(f), -11, p)
for i, f in enumerate(np.arange(X["GO"] + 8, X["HARBOUR"], 8.7)): put(splash_(rng(340 + i), 0.6, 0.35), F(f), -15, 0.5 * np.sin(i * 1.9))
# 21 the noise and the echo: clicks go out, and come back softer
CL, HD = X["CLICK"], X["HEARD"]; [put(click_(rng(370 + i), 3300 + 60 * i, 1.0), F(CL) + 0.055 * i, -6, 0.1 + 0.03 * i, "click, click, click" if i == 0 else None) for i in range(15)]; [put(click_(rng(390 + i), 2700, 0.8), F(HD - 1) + 0.045 * i, -11, 0.5 - 0.03 * i, "and back" if i == 0 else None, wet=True) for i in range(12)]
# 22 the thought
put(creak(0.5, rng(410), 60, 110), F(at(22, 1)) - 0.05, -14, 0, "he turns, slowly"); put(honk(0.22, 0.5), F(at(22, 5)) + 0.03, -11, 0.1, "his own shout, very small"); [put(clink(rng(415 + i), 3000 + 500 * i, 0.2, 0.5), F(at(22, 6)) + 0.12 * i, -20, 0.4, "the best man looks at the sky" if i == 0 else None) for i in range(3)]
# 23-24 home
HB = X["HARBOUR"]; put(whoosh(0.9, rng(420), 0.3, 200, 3600), F(HB) - 0.22, -2, 0, "out of the fog"); put(boom(rng(421), 55, 0.7), F(HB), -8); put(splash_big(rng(422)), F(HB + 25), -4, 0, "and down"); put(splash_(rng(423), 1.3, 1.0), F(X["MOOR"]) - 0.12, -6, 0.1, "it slides in"); put(knock(rng(424), 1.0, 120), F(X["MOOR"]) + 0.1, -9, 0.2)
bed(bird_chirps(D(HB, TOTAL), rng(425), 0.5), HB + 20, TOTAL, -24, 0.4, 0.05)
def gull_(r, k=1.0): t = tt(0.42); return fades((signal.sawtooth(phase(np.interp(t, [0, 0.06, 0.2, 0.42], [900, 1500, 1300, 850]))) * 0.4) * np.interp(t, [0, 0.04, 0.3, 0.42], [0, 1, 0.7, 0]) * k, 0.01, 0.05)
for i, f in enumerate((HB + 44, HB + 58, at(23, 14), at(26, 11), at(26, 13) + 4)): put(bp(gull_(rng(430 + i)), 700, 5200), F(f), -21, 0.6 * (-1) ** i, "gulls" if i == 0 else None, wet=True)
put(whoosh(0.4, rng(440), 0.4, 300, 1500), F(X["HOP"]), -14); put(boot(rng(441), 1.0), F(X["LANDED"]), -6, 0, "solid ground"); put(knock(rng(442), 0.8, 150), F(X["LANDED"] + 7), -9, 0, "flat on the pier"); [put(pop(0.9), F(X["LANDED"] + 11 + 6 * i), -13, 0.2, "kiss" if i == 0 else None) for i in range(2)]
# 25-26
[put(splash_(rng(450 + i), 0.9, 0.5), F(L[25] - 6 + 4 * i), -12, 0.5 - i) for i in range(2)]; [put(knock(rng(452 + i), 0.8, 140), F(L[25] + 7 + 4 * i), -12, 0.4 - 0.8 * i) for i in range(2)]
[put(rustle(0.09, rng(455 + i), 1.1, 1200, 6000), F(X["FIX"] + 4 * i), -13, 0.2 * (-1) ** i, "brush, brush" if i == 0 else None) for i in range(5)]; put(whoosh(0.14, rng(462), 0.6, 700, 3200), F(X["FIX"] + 18), -13, 0, "zip"); [put(boot(rng(463 + i), 0.6), F(at(25, 4) + 6 * i), -15) for i in range(4)]
put(whoosh(0.2, rng(470), 0.5, 500, 2600), F(X["SASH"]) - 0.08, -10); put(thump(rng(471), 160, 0.15), F(X["SASH"] + 7), -8, 0, "best man")
put(creak(0.14, rng(480), 240, 200), F(at(26, 11)), -21, 0.5, "somebody coughs, nearly"); put(pop(0.5), F(at(26, 13)) + 0.1, -21, -0.4, "one bubble")
# his way down and his way up
put(inhale(0.22, rng(830), 1.2), F(X["PLUNGE"]) - 0.1, -12); put(whoosh(0.32, rng(831), 0.6, 300, 2200), F(X["PLUNGE"]), -11, 0, "off the boat"); put(splash_(rng(832), 1.4, 0.8), F(DN) - 0.03, -4, 0, "in he goes"); put(bubbles(1.1, rng(833), 90), F(DN) + 0.05, -8, 0, "all the way down"); put(pop(1.2), F(X["AIR"] + 2), -10, 0, "a bubble of air")
put(splash_(rng(835), 1.4, 0.8), F(X["BACK"]) - 0.02, -5, -0.2, "back up"); put(whoosh(0.4, rng(836), 0.5, 300, 2400), F(X["BACK"]), -10, -0.1); put(boot(rng(837), 1.0), F(X["INBOAT"]), -8, 0, "into the boat")
put(whoosh(0.7, rng(838), 0.75, 150, 1200), F(X["SPEECH"] + 6), -9, 0, "the fog comes back in")
put(gulp_(rng(481), 0.8), F(X["SPEECH"] + 4), -9, 0, "he swallows"); put(inhale(F(TOTAL) - F(X["SPEECH"] + 9), rng(482), 1.5), F(X["SPEECH"] + 9), -5, 0, "the deep breath again, into frame 0")
sfx += 0.7 * room + 0.45 * convolve_st(room, hall)[:, :N]
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.55), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197)
def mput(x, t, g=1.0, p=0.0):
    if 0 <= t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
def comp(t0, t1, prog, k=1.0, bt=0.3, kind="pluck", drum=True, sway=False):  # bass on one and three, chords on two and four; sway = a calypso push
    j = 0
    while t0 + j * bt < t1 - 0.04:
        r, ch = CH[prog[(j // 4) % len(prog)]]; t = t0 + j * bt; b = j % 4
        if b in (0, 2) and t < t1 - 0.05:
            n = r + (7 if b == 2 else 0); mput(brass(m2f(n - 12 if n > 47 else n), 0.16, 0.55 * k, MR) if kind == "brass" else pluck(m2f(n), 0.75 * k, MR, 0.45, 0.35), t, 0.9, -0.1)
            if sway and b == 0 and t + 1.5 * bt < t1 - 0.04: mput(pluck(m2f(r + 4), 0.55 * k, MR, 0.4, 0.35), t + 1.5 * bt, 0.9, -0.1)
        else: [mput(pluck(m2f(c), 0.22 * k, MR, 0.22, 0.6), t, 1.0, 0.28) for c in ch]
        if drum: mput(brush((0.3 if b % 2 else 0.18) * k, MR, 0.12), t, 0.8, 0.2); (mput(brush(0.13 * k, MR, 0.08), t + bt / 2, 0.8, -0.2) if t + bt / 2 < t1 - 0.04 else None)
        j += 1
CH = {"G": (43, (59, 62, 67)), "C": (48, (60, 64, 67)), "D": (50, (57, 62, 66)), "e": (40, (59, 64, 67)), "g": (43, (58, 62, 67)), "c": (48, (60, 63, 67)), "D7": (38, (60, 62, 66)), "Eb": (39, (58, 63, 67)), "A": (45, (57, 61, 64)), "Bb": (46, (58, 62, 65))}
# the tune everybody knows: (beat, note, length); 16 beats, G major
TUNE = [(0, 67, .5), (.5, 71, .5), (1, 74, .75), (1.75, 71, .25), (2, 72, .5), (2.5, 71, .5), (3, 69, 1), (4, 66, .5), (4.5, 69, .5), (5, 72, .75), (5.75, 69, .25), (6, 71, .5), (6.5, 69, .5), (7, 67, 1), (8, 67, .5), (8.5, 71, .5), (9, 74, .75), (9.75, 76, .25), (10, 79, .5), (10.5, 76, .5), (11, 74, 1), (12, 72, .5), (12.5, 71, .5), (13, 69, .5), (13.5, 66, .5), (14, 67, 1.5)]
MINOR = {71: 70, 76: 75}; PR = ("G", "D", "C", "D")
def voice_of(inst, n, d, k): return {"pluck": lambda: pluck(m2f(n), 0.7 * k, MR, 0.6, 0.6), "glock": lambda: glock(m2f(n + 12), 0.28 * k, MR, 0.8), "fife": lambda: fife(m2f(n + 12), max(0.08, d * 0.85), 0.34 * k, MR), "vibes": lambda: vibes(m2f(n), 0.42 * k, MR, 0.9), "box": lambda: musicbox(m2f(n + 12), 0.36 * k, MR, 1.2), "brass": lambda: brass(m2f(n), max(0.09, d * 0.8), 0.55 * k, MR)}[inst]()
def tune(t0, t1, inst="vibes", k=1.0, up=0, bt=0.3, minor=False, start=0.0, p=0.1):
    for j in range(8):
        for b, n, d in TUNE:
            t = t0 + (j * 16 + b - start) * bt
            if t0 - 0.001 <= t < t1 - 0.05: mput(voice_of(inst, (MINOR.get(n, n) if minor else n) + up, d * bt, k), t, 1.0, p)
def chord(t, notes, d=0.3, k=1.0): [mput(brass(m2f(n), d, 0.6 * k, MR), t, 0.9, 0.12 * (-1) ** i) for i, n in enumerate(notes)]; mput(timpani(m2f(43), 0.7 * k, MR, 1.2), t)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
def slide(t, d, a, b, k=1.0, wob=0.0):  # a trombone that slides: the scream
    x = tt(d); f = np.geomspace(m2f(a), m2f(b), len(x)) * (1 + wob * np.sin(2 * np.pi * 6.5 * x)); y = lp(signal.sawtooth(phase(f)) + 0.6 * signal.sawtooth(phase(f * 1.004)), 2300) * np.interp(x, [0, 0.05, d - 0.12, d], [0, 1, 0.9, 0]); mput(y * 0.3 * k, t, 1.0, 0.15)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
def swell(a, b, notes, k=1.0):
    d = b - a; x = tt(d); y = np.zeros((2, len(x)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.996), (1, 1.004)): y[c] += signal.sawtooth(phase(np.geomspace(m2f(n), m2f(n + 5), len(x)) * det) + j) / len(notes)
    y = np.array([lp(c, 700) for c in y]) * (0.12 + 0.88 * (x / d) ** 1.7) * (0.8 + 0.2 * np.sin(2 * np.pi * np.interp(x, [0, d], [5, 14]) * x)); y[:, -ns(0.03):] *= np.linspace(1, 0, ns(0.03)); place(mus, y * 0.55 * k, a, 1.0)
def ding(f, n): mput(glock(m2f(n), 0.42, MR, 1.6), F(f) + 0.02); mput(vibes(m2f(n - 12), 0.4, MR, 1.2), F(f) + 0.02)
# 1-2 alone in the fog: one low note, a music box that has lost the tune
E1 = F(at(1, 19)); mput(pad([m2f(n) for n in (43, 50, 58, 62)], E1 + 0.4, 0.8, MR, 0.05, 0.3), 0.0, 1.0); [mput(musicbox(m2f(n), 0.38, MR, 1.6), t_, 1.0, 0.2) for t_, n in ((0.02, 79), (0.4, 82), (0.8, 86), (1.4, 82), (1.75, 84), (2.3, 82), (2.75, 81), (3.4, 79), (3.8, 78))]; cue(0, "music: a music box that has lost its way"); [mput(pluck(m2f(n), 0.55, MR, 0.3, 0.5), 0.02 + 0.6 * i, 1.0) for i, n in enumerate((43, 46, 50, 46, 43, 46, 50))]
i, t0 = 0, E1
while t0 < F(L[2]): mput(pluck(m2f(55 + i), 0.45 + 0.03 * i, MR, 0.2, 0.7), t0); t0 += 0.1; i += 1
cue(E1, "higher, and higher, and it stops"); [mput(pluck(m2f(n), 0.5, MR, 0.25, 0.6), F(L[2]) + 0.17 * i) for i, n in enumerate((67, 66, 67))]
# 3-4 the call comes back on the vibes
mput(vibes(m2f(62), 0.5, MR, 1.4), F(EC)); mput(vibes(m2f(57), 0.5, MR, 1.4), F(EC)); T3 = F(EC + 6); tune(T3, F(SHOT["dive"][0]), "pluck", 0.9, 0, 0.27, start=8); comp(T3, F(SHOT["dive"][0]), PR, 0.8, 0.27); cue(T3, "very pleased with himself"); [mput(glock(m2f(n), 0.34, MR, 1.2), F(at(4, 1)) - 0.1 + 0.09 * i) for i, n in enumerate((79, 83, 86))]
# 5 the party
T5 = F(UND) - 0.1; E5 = F(R5) - 0.06; [mput(pluck(m2f(67 - i), 0.45, MR, 0.2, 0.6), F(SHOT["dive"][0]) + 0.075 * i) for i in range(10)]; comp(T5, E5, ("G", "D", "C", "D"), 1.1, 0.27, "brass", sway=True); tune(T5, E5, "vibes", 1.1, 0, 0.27); tune(T5, E5, "brass", 0.55, 0, 0.27, p=-0.2); tune(T5, E5, "glock", 0.6, 0, 0.27); cue(T5, "the party: the whole tune, at last"); i = 0
while F(at(5, 9)) + 0.05 * i < E5: mput(snare(0.12 + 0.012 * i, MR, 0.1), F(at(5, 9)) + 0.3 + 0.05 * i, 0.6) if F(at(5, 9)) + 0.3 + 0.05 * i < E5 else None; i += 1
stop(R5 - 1, R5 + 2); slide(F(R5) + 0.12, 0.7, 67, 43, 0.9, 0.02); cue(F(R5), "and it is over"); [mput(pluck(m2f(n), 0.6, MR, 0.3, 0.5), F(at(5, 18)) + 0.16 * i) for i, n in enumerate((43, 42))]
# 6
stop(OUT_ - 3, OUT_); chord(F(OUT_), (43, 49, 55, 61, 67), 0.5, 1.1); [mput(brass(m2f(n), d, 0.75, MR), F(at(6, i)), 0.9) for i, (n, d) in enumerate(((55, .1), (56, .12), (61, .45)))]; cue(F(OUT_), "the best man has a very loud opinion")
# 7-13 the three steps: a school film on tiptoe
[mput(pluck(m2f(40 + i), 0.55, MR, 0.25, 0.6), F(X["POPUP"] + 2.2 * i)) for i in range(11)]; T7 = F(at(7, 3)) - 0.02; comp(T7, F(L[8]) - 0.1, PR, 0.8, 0.27); tune(T7, F(L[8]) - 0.1, "fife", 0.8, 0, 0.27); tune(T7, F(L[8]) - 0.1, "glock", 0.7, 0, 0.27); cue(T7, "a cheerful school film")
for f, n in ((L[8], 79), (L[10], 83), (L[14], 86)): ding(f, n)
T8 = F(at(8, 1)) + 0.28; comp(T8, F(X["HATTED"]) - 0.05, PR, 0.75, 0.27); tune(T8, F(L[9]) - 0.05, "pluck", 0.95, 0, 0.27, start=4); tune(F(L[9]), F(X["HATTED"]) - 0.2, "brass", 0.6, -24, 0.27); cue(T8, "step one"); chord(F(X["HATTED"]), (55, 59, 62), 0.12, 0.6)
T10 = F(at(10, 1)) + 0.2; comp(T10, F(L[11]) - 0.1, PR, 0.75, 0.27); tune(T10, F(L[11]) - 0.1, "box", 1.0, 0, 0.27); cue(T10, "step two")
T11 = F(L[11]) - 0.05; comp(T11, F(at(11, 4)) - 0.1, ("g", "D7"), 1.0, 0.16, "pluck"); [mput(vibes(m2f(n), 0.42, MR, 1.6), F(at(11, 5)) + 0.07 * i) for i, n in enumerate((67, 71, 74, 79, 83))]; mput(pad([m2f(n) for n in (43, 50, 59, 62, 67)], 1.0, 0.8, MR, 0.1, 0.4), F(at(11, 4))); cue(F(at(11, 5)), "it shines")
[mput(vibes(m2f(n), 0.36, MR, 1.0), F(L[12]) + 0.27 * i, 1.0, 0.2) for i, n in enumerate((67, 66, 65, 64, 63))]; swell_end = F(X["GULP"]) - 0.02; swell(F(X["GIVE"]), swell_end, (43, 50, 58), 0.5); stop(X["GULP"] - 1, X["GULP"] + 12); cue(F(X["GULP"]), "nothing: he ate it"); [mput(brass(m2f(n), 0.12, 0.55, MR), F(X["BURP"] + 6) + 0.12 * i, 0.9) for i, n in enumerate((55, 54, 53))]
# 14-16 the dance: the same tune, more and more wrong
T14 = F(X["DANCE"]); E14 = F(L[15]) - 0.05; comp(T14, E14, PR, 0.6, 0.31, drum=False); tune(T14, E14, "pluck", 0.7, 0, 0.31); cue(T14, "a very small dance"); [mput(brass(m2f(n), 0.14, 0.6, MR), F(L[15]) + 0.17 * i, 0.9) for i, n in enumerate((50, 49))]; tune(F(at(15, 1)), F(X["WORSE1"]) - 0.05, "pluck", 0.5, 0, 0.36)
W1, W2, TE = F(X["WORSE1"]), F(X["WORSE2"]), F(X["TENS"]); comp(W1, W2 - 0.02, PR, 1.0, 0.22, "brass"); tune(W1, W2 - 0.02, "brass", 0.9, -12, 0.22); tune(W1, W2 - 0.02, "fife", 0.8, 1, 0.22); cue(W1, "worse"); comp(W2, TE - 0.04, PR, 1.2, 0.15, "brass"); tune(W2, TE - 0.04, "brass", 1.0, 0, 0.15); tune(W2, TE - 0.04, "fife", 0.9, 1, 0.15); cue(W2, "WORSE")
chord(TE, (55, 59, 62, 67, 71), 0.4, 1.1); [mput(brass(m2f(n), 0.1, 0.6, MR), TE + 0.42 + 0.09 * i, 0.9) for i, n in enumerate((62, 67, 71))]; TL = F(L[16]) + 0.75; E16 = F(L[17]) - 0.05; comp(TL, E16, PR, 1.15, 0.25, "brass", sway=True); [tune(TL, E16, a, b, 0, 0.25, p=c) for a, b, c in (("vibes", 1.0, 0.1), ("fife", 0.9, -0.2), ("glock", 0.7, 0.3), ("brass", 0.6, 0.0))]; cue(TL, "the party is back")
# 17 sentimental, then only a clock
S17, E17 = F(L[17]), F(SHOT["cry~time"][0] + 6); mput(pad([m2f(n) for n in (43, 50, 59, 62, 67, 71)], E17 - S17, 0.9, MR, 0.15, 0.4), S17); tune(S17, E17, "vibes", 0.9, 0, 0.42); tune(S17, E17, "fife", 0.5, -12, 0.42); cue(S17, "so beautiful"); swell(F(X["TICK"]) - 0.3, F(X["ALARM"]) - 0.03, (43, 49, 55), 0.6)
chord(F(X["ALARM"]) - 0.08, (43, 49, 55, 61, 67), 0.12, 0.8); chord(F(at(18, 1)) + 0.38, (43, 49, 55, 58, 61, 67, 73), 0.3, 0.9); cue(F(X["ALARM"]), "THE WEDDING")
# 19-21 the race: the tune in the minor, twice as fast
G0 = F(L[19]) - 0.03; GO_ = F(X["GO"]); i, t0 = 0, G0
while t0 < GO_ - 0.05: mput(snare(0.2 + 0.016 * i, MR, 0.12), t0, 0.7); mput(pluck(m2f(43 + i), 0.5, MR, 0.3, 0.5), t0); t0 += 0.075; i += 1
Y = F(L[22]) - 0.08; comp(GO_, Y, ("g", "D7", "c", "D7"), 1.15, 0.155, "brass"); [tune(GO_, Y, a, b, 0, 0.155, True, p=c) for a, b, c in (("brass", 0.9, 0.0), ("fife", 0.8, 0.2), ("pluck", 0.9, -0.1))]; cue(GO_, "the race: the same tune, in the minor, flat out")
for f in (X["CLIFF_L"], X["CLIFF_R"], X["HEARD"] + 4): chord(F(f), (43, 49, 55), 0.12, 0.7)
# 22 stop. The call and its answer once more
cue(Y, "stop"); [mput(pluck(m2f(n), 0.6, MR, 0.28, 0.5), F(L[22]) + 0.2 + 0.24 * i) for i, n in enumerate((50, 51, 52, 53, 54, 55))]; mput(vibes(m2f(62), 0.45, MR, 1.2), F(at(22, 6)) + 0.1); mput(vibes(m2f(57), 0.45, MR, 1.2), F(at(22, 6)) + 0.1); swell(F(at(22, 7)), F(HB) - 0.02, (43, 50, 54, 60), 1.0)
# 23-24 home: everything in G major, wide open
H0 = F(HB); mput(cymbal(0.7, MR, 2.4), H0, 0.7); chord(H0, (43, 55, 59, 62, 67, 71, 74), 0.7, 1.2); mput(pad([m2f(n) for n in (43, 50, 55, 59, 62, 67, 71)], F(L[25]) - H0, 1.0, MR, 0.05, 0.5), H0); E24 = F(L[25]) - 0.1; comp(H0 + 0.02, E24, ("G", "C", "G", "D"), 1.2, 0.25, "brass", sway=True); [tune(H0 + 0.02, E24, a, b, u_, 0.25, p=c) for a, b, u_, c in (("brass", 0.9, 0, 0.0), ("fife", 0.95, 0, 0.25), ("glock", 0.8, 0, -0.25), ("vibes", 0.8, 0, 0.1))]; cue(H0, "home, in G major, everybody")
# 25-26 hurry; a fanfare; and nobody makes a sound
comp(F(L[25]), F(X["SASH"]) - 0.1, PR, 0.9, 0.2); tune(F(L[25]), F(X["SASH"]) - 0.1, "pluck", 0.95, 0, 0.2); cue(F(L[25]), "tidied up in a hurry"); [mput(brass(m2f(n), d, 0.7, MR), F(X["SASH"]) + a, 0.9) for n, a, d in ((62, 0, .09), (62, .12, .09), (62, .24, .09), (67, .36, .4), (71, .36, .4), (74, .36, .4))]; cue(F(X["SASH"]), "the best man's fanfare"); stop(L[26] + 38, at(26, 9) + 10)
[mput(pluck(m2f(n), 0.4, MR, 0.25, 0.5), F(at(26, 11)) + 0.42 * i) for i, n in enumerate((43, 42))]; i, t0 = 0, F(X["SPEECH"] + 9)
while t0 < DUR - 0.05: mput(pluck(m2f(55 + i), 0.45 + 0.03 * i, MR, 0.2, 0.7), t0); t0 += 0.1; i += 1
cue(F(X["SPEECH"] + 9), "higher, and higher, as at the start")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"lost","sea","fog","thick","see","hands","not","shout","know","echo","bounce","cliffs","clever","underneath","twelve","dolphins","bachelor","party","ruined","toast","do","mind","worry","three","easy","steps","home","one","tie","terrible","two","groom","present","compass","perfect","hand","ate","dance","worse","love","crying","hugging","checked","time","wedding","rope","flying","cliff","left","right","slow","way","noise","listening","yes","exact","yelled","burst","sunshine","harbour","fix","best","man","ocean","speech"}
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
    fh.write(f"# How to Find Your Way Home in Fog - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 27): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))

