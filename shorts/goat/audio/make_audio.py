# Sound for "How to Win an Argument You Already Lost": the owner's voice take, an original score and synthesized SFX.
# One tune, a tango in A minor that thinks it is cleverer than it is. It laughs at him at dinner, goes on tiptoe with the plan, holds one high note as long as the eye contact lasts,
# and then belongs to the goat, who has two notes of its own (tuba, pluck) at the speed it chews. At three in the morning it is a lullaby; the comeback plays it in A major, the run twice as fast.
# No synthesized voices, laughs or crowd chatter: when the table laughs, hands slap it and the glasses jump. The one animal sound is the goat's.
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
from sfx_gen import crickets, bubbles, splash_big, water_bed, flag_flutter, applause, rattle, whoosh, breeze, clink, bird_chirps, creak, wood_crack, boot, timber_tear, stroll_step

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 20)}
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
X = {k: CJ[k] for k in CJ if k.isupper()}
def inhale(dur, r, k=1.0): t = tt(dur); return fades(bp(r.standard_normal(len(t)), 700, 4200) * (t / dur) ** 1.6 * k, 0.02, 0.03)
def gulp_(r, k=1.0): t = tt(0.32); return fades((np.sin(phase(np.interp(t, [0, 0.1, 0.16, 0.32], [180, 95, 300, 140]))) * np.interp(t, [0, 0.03, 0.12, 0.17, 0.32], [0, 1, 0.3, 1, 0]) + 0.25 * bp(r.standard_normal(len(t)), 200, 1200) * np.exp(-t / 0.05)) * k, 0.003, 0.05)
def boing(k=1.0, a=140, b=420, d=0.5): t = tt(d); return fades(np.sin(phase(np.geomspace(a, b, len(t)) * (1 + 0.09 * np.sin(2 * np.pi * 17 * t)))) * np.exp(-t / (0.32 * d)) * k, 0.002, 0.06)
def tick_(r, k=1.0, f=2600): t = tt(0.07); return fades((np.sin(2 * np.pi * f * t) * np.exp(-t / 0.007) + 0.5 * np.sin(2 * np.pi * f * 0.41 * t) * np.exp(-t / 0.018)) * k, 0.0005, 0.02)
def ring_(r, k=1.0, dur=1.4): t = tt(dur); return fades((np.sin(2 * np.pi * 2350 * t) + 0.7 * np.sin(2 * np.pi * 3120 * t)) * (0.5 + 0.5 * signal.square(2 * np.pi * 21 * t)) * k * 0.6, 0.002, 0.1)
def splash_(r, k=1.0, dur=0.4): t = tt(dur); return fades((bp(r.standard_normal(len(t)), 500, 6000) * np.interp(t, [0, 0.02, 0.12, dur], [0, 1, 0.35, 0]) ** 1.3 + 0.6 * lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.05)) * k, 0.002, 0.08)
def chomp(r, k=1.0):  # one turn of the jaw: wet leaf between flat teeth
    t = tt(0.24); n = len(t); g = np.interp(t, [0, 0.03, 0.09, 0.14, 0.24], [0, 1, 0.25, 0.7, 0]); return fades((bp(r.standard_normal(n), 900, 5200) * g * np.maximum(0, smooth_noise(n, r, 60)) ** 0.8 * 1.5 + 0.5 * lp(r.standard_normal(n), 420) * g) * k, 0.004, 0.04)
def squeak(k=1.0, a=900, b=1500, d=0.22): t = tt(d); return fades(signal.sawtooth(phase(np.geomspace(a, b, len(t)) * (1 + 0.02 * np.sin(2 * np.pi * 31 * t)))) * 0.25 * k, 0.01, 0.05)
def bleat(d, f0, r, k=1.0):  # a goat: a rough tone that shakes eight times a second, through the shape of its throat
    t = tt(d); n = len(t); sh = 0.5 + 0.5 * np.sin(2 * np.pi * 8.5 * t); f = f0 * np.interp(t, [0, 0.06, 0.7 * d, d], [0.86, 1.06, 1.0, 0.82]) * (1 + 0.035 * sh + 0.012 * smooth_noise(n, r, 30)); y = signal.sawtooth(phase(f)) + 0.35 * r.standard_normal(n) * (0.3 + 0.7 * sh)
    z = 1.0 * bp(y, 620, 980) + 0.8 * bp(y, 1350, 1900) + 0.35 * bp(y, 2500, 3300); return fades(z * (0.28 + 0.72 * sh ** 1.5) * np.interp(t, [0, 0.03, 0.8 * d, d], [0, 1, 0.8, 0]) * k, 0.005, 0.06)
def thunder(r, d=3.0, k=1.0): t = tt(d); n = len(t); return fades((lp(r.standard_normal(n), 130) * 2.6 * np.exp(-t / 0.9) * (0.6 + 0.6 * np.abs(smooth_noise(n, r, 7))) + bp(r.standard_normal(n), 700, 7000) * np.exp(-t / 0.05) * 0.8) * k, 0.002, 0.5)
L19 = at(19)
# ---- the rooms: a low fire at dinner, crickets at the farm, nothing in the bedroom, rain in the street and behind the door
fire = lambda d, r: np.array([lp(rng(r + c).standard_normal(ns(d)), 220) * 0.35 + bp(rng(r + 9 + c).standard_normal(ns(d)), 1800, 7000) * (np.maximum(0, smooth_noise(ns(d), rng(r + 5), 40)) ** 6) * 1.6 for c in (0, 1)])
bed(fire(D(0, X["PEEK"]), 400), 0, X["PEEK"], -27, 0.01, 0.1, "a fire in the grate"); bed(fire(D(X["SEATED"], X["TUCK"]), 420), X["SEATED"], X["TUCK"], -27, 0.05, 0.05); bed(fire(D(X["KICK"], TOTAL), 440), X["KICK"], TOTAL, -29, 0.3, 0.01)
bed(crickets(D(at(8) - 2, X["SEATED"]), rng(450), 3), at(8) - 2, X["SEATED"], -25, 0.08, 0.05, "evening at the farm"); bed(breeze(D(at(8) - 2, X["SEATED"]), rng(451)), at(8) - 2, X["SEATED"], -24, 0.08, 0.05)
rainb = lambda d, r: np.array([bp(rng(r + c).standard_normal(ns(d)), 900, 9000) * (0.8 + 0.2 * smooth_noise(ns(d), rng(r + 5 + c), 12)) + 0.4 * lp(rng(r + 9 + c).standard_normal(ns(d)), 300) for c in (0, 1)])
bed(rainb(D(X["RUN0"], X["RUN1"]), 460), X["RUN0"], X["RUN1"], -15, 0.03, 0.05, "rain"); bed(rainb(D(X["KICK"], X["AGAIN"]), 480), X["KICK"], X["AGAIN"], -26, 0.05, 0.05, "rain through the open door")
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), F(c) - 0.13, -29, 0.25 * ((c % 3) - 1))
# 1-3 the insult
def table_laughs(a, b, seed, g=-14):  # nobody laughs on the soundtrack: hands slap the table, glasses and forks jump
    f = a; i = 0
    while f < b: put(knock(rng(seed + i), 0.9, 120 + 25 * (i % 3)), F(f), g - 3 * (i % 2), 0.6 * np.sin(i * 2.1), "the table shakes" if i == 0 else None); put(clink(rng(seed + 50 + i), 2100 + 500 * (i % 4), 0.2, 0.7), F(f) + 0.03, g - 9, 0.5 * np.sin(i * 1.3)); f += 5.1; i += 1
table_laughs(3, 92, 500); put(squeak(0.9, 700, 1250, 0.16), 0.02, -14, 0.3, "a thumb in a napkin")
put(bubbles(0.5, rng(560), 20), F(at(2, 2)), -18, 0, "gravy"); [put(pop(0.7), F(at(2, 3) + 9 * i), -17, 0.1, "drip" if i == 0 else None) for i in range(2)]; put(whoosh(0.3, rng(561), 0.6, 300, 1800), F(at(2, 8)) - 0.2, -12, 0.3, "up comes the thumb"); put(squeak(1.0, 800, 1450, 0.2), F(at(2, 12)) - 0.02, -11, 0.3)
for f in (at(3, 2), at(3, 6) + 1): put(tick_(rng(570 + f), 0.8, 1900), F(f), -15, -0.3, "two blinks at once" if f == at(3, 2) else None); put(tick_(rng(571 + f), 0.8, 2300), F(f) + 0.01, -15, 0.3)
# 4 too loud; an empty glass
table_laughs(at(4) + 2, X["LOUD"] - 2, 600, -16); put(boing(0.8, 180, 300), F(at(4, 12)), -16, 0, "a laugh that isn't one"); [put(knock(rng(660 + i), 1.1, 150), F(X["LOUD"] + 4.2 * i), -9, 0.1 * (-1) ** i, "much too loud" if i == 0 else None) for i in range(4)]; put(creak(0.3, rng(665), 240, 200), F(X["LOUD"] + 20), -18, 0.5, "everybody else has stopped")
put(clink(rng(670), 2500, 0.4, 0.8), F(at(4, 18)) + 0.08, -15, 0.2); t = tt(1.3); put(fades(bp(rng(671).standard_normal(len(t)), 900, 3600) * (0.5 + 0.5 * np.sin(2 * np.pi * (9 + 6 * t) * t)) * np.interp(t, [0, 0.1, 1.1, 1.3], [0, 1, 0.7, 0]), 0.02, 0.05), F(at(4, 20)), -13, 0.1, "a long sip of nothing"); [put(clink(rng(672 + i), 3100, 0.2, 0.9), F(at(4, 24) + 5 * i), -15, 0.1, "tap, tap on the bottom" if i == 0 else None) for i in range(3)]
# 5
put(creak(0.35, rng(690), 300, 160), F(X["SLIDE5"]), -17, 0, "his eyes slide over"); put(clink(rng(691), 2300, 0.3, 0.8), F(at(5, 5)), -16, 0.2, "the glass goes down"); put(rustle(0.25, rng(692), 0.9), F(at(5, 6)), -17, 0.2)
# 6 the eye contact
[put(tick_(rng(700 + i), 0.7, 1700), F(at(6, 2) + 8 * i), -19, 0.4 * (-1) ** i, "left, right" if i == 0 else None) for i in range(5)]; put(boing(1.2, 90, 520, 0.9), F(X["EYES"]), -6, 0, "his eyes grow"); put(creak(0.8, rng(706), 50, 130), F(X["EYES"]) + 0.1, -10, 0, "like balloons"); put(squeak(0.9, 300, 1100, 0.55), F(X["EYES"]) + 0.05, -15, 0)
for f in (X["EYES"] + 36, X["EYES"] + 46): put(pop(1.0), F(f), -12, -0.2 + 0.4 * (f % 2), "one eye at a time" if f == X["EYES"] + 36 else None)
put(creak(1.0, rng(710), 120, 60), F(X["SINK"]), -10, -0.2, "down goes the ship"); put(boing(0.7, 420, 120, 0.9), F(X["SINK"]) + 0.1, -15, -0.2); put(bubbles(0.9, rng(711), 26), F(X["SINK"]) + 0.3, -16, -0.2)
put(pop(1.2), F(X["GONE"] + 1), -9, -0.3, "shut"); put(pop(1.2), F(X["GONE"] + 6), -9, -0.1, "and shut"); put(boing(1.0, 700, 160, 0.3), F(X["GONE"] + 8), -8, -0.2, "slurp")
# 7 under the table
put(whoosh(0.35, rng(720), 0.5, 300, 2600), F(X["PEEK"]) - 0.1, -9, 0, "the cloth goes up"); [put(pop(1.1), F(X["PEEK"] + 2 + 3 * i), -9, [0.5, -0.5, 0.8, -0.8][i], "four faces" if i == 0 else None) for i in range(4)]; put(creak(0.22, rng(725), 260, 200), F(at(7, 3)), -18, 0, "a very small wave")
# 8 the goat
def chews(a, b, g=-15, seed=800, p=0.0):
    f = np.ceil(a / 21) * 21 + 5; i = 0
    while f < b: put(chomp(rng(seed + i), 1.2), F(f), g, p, "it chews" if i == 0 else None); f += 21; i += 1
put(boot(rng(730), 0.5), F(at(8, 2) - 6), -16, -0.3); chews(at(8, 2), X["SEATED"], -13, 800, 0.3); put(bleat(0.34, 235, rng(735), 0.55), F(at(8, 4)) + 0.28, -13, 0.3, "any goat"); put(rustle(0.4, rng(736), 1.1, 900, 5200), F(X["HOODUP"]) - 0.12, -10, 0, "hood up"); [put(knock(rng(737 + i), 0.6, 260), F(X["SEATED"] + 2 + 5 * i), -14, 0.1, "hooves on the table" if i == 0 else None) for i in range(2)]; put(boing(0.7, 300, 120, 0.3), F(X["DUCK"]), -13, 0, "and he is gone"); chews(X["SEATED"] + 8, X["HA"], -12, 830)
# 9-11
put(squeak(1.0, 800, 1450, 0.2), F(at(9, 4)) - 0.05, -12, 0.3, "the thumb again"); [put(knock(rng(750 + i), 1.0, 130), F(X["JOKE2"] + 8 + 6 * i), -12, 0.2, "one man laughs" if i == 0 else None) for i in range(6)]
[put(knock(rng(760 + i), 1.1, 140), F(X["HA"] + 2 + 5 * i), -9, 0.2, "ha" if i == 0 else None) for i in range(3)]; put(chomp(rng(765), 1.8), F(at(10, 3)), -5, 0, "chomp"); put(chomp(rng(766), 1.6), F(at(10, 3) + 14), -8, 0); put(knock(rng(767), 0.7, 140), F(X["STOPS"] + 2), -13, 0.2, "ha."); put(creak(0.4, rng(768), 130, 90), F(X["STOPS"] + 8), -16, 0.2)
chews(at(11), X["TUCK"], -13, 860, -0.3); put(clink(rng(770), 2200, 0.3, 0.7), F(at(11, 1)), -17, -0.3); [put(pop(0.6), F(at(11, 5) + 7 * i), -15, 0.4, "sweat" if i == 0 else None) for i in range(4)]
# 12-14 the night
put(rustle(0.5, rng(780), 1.1, 500, 3200), F(X["TUCK"]) - 0.02, -10, 0, "tucked in"); [put(rustle(0.28, rng(781 + i), 0.8, 500, 3000), F(at(13) + 17 * i), -17, 0.3 * (-1) ** i, "he turns over" if i == 0 else None) for i in range(4)]
i, t0 = 0, F(at(13, 2))
while t0 < F(X["SPIN"]): put(tick_(rng(790 + i), 1.0, 2900 if i % 2 else 2300), t0, -17, 0.5, "tick, tock" if i == 0 else None); t0 += 0.5; i += 1
t0, dt = F(X["SPIN"]), 0.09
while t0 < F(X["THREE"]): put(tick_(rng(820 + i), 1.0, 3100 if i % 2 else 2500), t0, -11, 0.1, "a whole night" if dt == 0.09 else None); t0 += dt; dt = max(0.028, dt * 0.95) if t0 < F(X["THREE"]) - 0.35 else dt * 1.3; i += 1
put(knock(rng(880), 1.0, 420), F(X["THREE"]), -8, 0.1, "three o'clock"); [put(tick_(rng(881 + i), 0.8, 2600), F(X["THREE"]) + 0.6 + 0.6 * i, -20, 0.5) for i in range(5)]; [put(fades(lp(rng(890 + i).standard_normal(ns(1.0)), 900) * np.sin(np.pi * np.linspace(0, 1, ns(1.0))), 0.02, 0.02), F(X["THREE"]) + 0.5 + 1.15 * i, -17, 0, "asleep" if i == 0 else None) for i in range(3)]
put(pop(1.4), F(X["SNAP"]), -5, 0, "his eyes snap open"); put(clink(rng(900), 3600, 0.8, 1.0), F(X["SNAP"]) + 0.03, -9, 0, None, True); put(cymbal(0.5, rng(901), 2.6)[: ns(2.0)], F(X["SNAP"]) + 0.02, -16, 0, "golden light"); put(whoosh(0.4, rng(902), 0.6, 250, 2200), F(X["UP"]) - 0.1, -9, 0, "bolt upright"); put(creak(0.3, rng(903), 200, 320), F(X["UP"] + 3), -14)
# 15 nine streets
put(thunder(rng(910), 2.6, 1.0), F(X["RUN0"]) + 0.03, -8, 0, "thunder")
for n in range(22): f0 = X["RUN0"] - 3 + n * 4.6; (put(splash_(rng(920 + n), 1.0), F(f0), -9 if n % 2 else -11, 0.12 * (-1) ** n, "one shoe, one sock" if n == 0 else None) if F(f0) > 0 and f0 < X["RUN1"] else None)
[put(whoosh(0.16, rng(950 + i), 0.5, 500, 2600), F(X["RUN0"] + 9.5 * (i + 0.6)), -18, 0.6, "nine signs go by" if i == 0 else None) for i in range(9)]
K = X["KICK"]; put(whoosh(0.2, rng(960), 0.8, 200, 1600), F(K) - 0.19, -8, 0.2); put(boom(rng(961), 46, 0.9), F(K), -3, 0.2, "the door"); put(wood_crack(rng(962)), F(K) + 0.01, -6, 0.2); put(knock(rng(963), 1.1, 90), F(K) + 0.16, -8, -0.3, "and the wall behind it"); put(thunder(rng(964), 2.6, 0.9), F(K + 3), -8, 0.1)
# 16-18
chews(X["KICK"] + 20, X["HERO"], -13, 1000, -0.2)
for i in range(7): put(bubbles(0.14, rng(1020 + i), 30), F(at(16, 5) + 9 * i), -18, 0.3, "tears" if i == 0 else None); put(squeak(0.35, 520 - 20 * i, 420, 0.13), F(at(16, 9) + 8 * i), -19, 0.3)
put(thunder(rng(1030), 2.4, 0.8), F(X["HERO"] + 12), -11, 0, "lightning behind him"); put(whoosh(0.26, rng(1031), 0.75, 300, 2600), F(X["YOU"]) - 0.16, -7, -0.2, "YOU"); put(boom(rng(1032), 50, 0.6), F(X["YOU"]), -6); put(thunder(rng(1033), 1.6, 0.9), F(X["YOU"] + 1), -9)
put(clink(rng(1040), 2750, 0.9, 1.0), F(X["CLANG"]), -5, 0.3, "one fork", True); put(clink(rng(1041), 3300, 0.5, 0.9), F(X["CLANG"] + 7), -9, 0.3, None, True); put(clink(rng(1042), 3050, 0.4, 0.8), F(X["CLANG"] + 11), -13, 0.3)
# 19
put(creak(0.9, rng(1050), 60, 110), F(X["TURN"] + 2), -10, 0, "the chair turns"); put(creak(0.25, rng(1051), 200, 170), F(X["LOOKS"] + 6), -16, 0, "it tips its head"); put(rustle(0.3, rng(1052), 0.8), F(X["LOOKS"] + 13), -17, 0, "he feels his hood")
for i, (d_, f_, g_) in enumerate(((0.3, 250, -3), (0.24, 265, -5), (0.24, 255, -6), (0.5, 240, -5))): put(bleat(d_, f_, rng(1060 + i), 1.3), F(X["LAUGH"]) + [0, 0.33, 0.6, 0.87][i], g_, 0, "the goat laughs" if i == 0 else None)
table_laughs(X["AGAIN"] + 1, TOTAL - 1, 1100, -12); put(squeak(1.0, 700, 1250, 0.16), F(X["AGAIN"]) + 0.02, -12, 0.3, "the thumb is back")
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
CH = {"a": (45, (57, 60, 64)), "d": (38, (57, 62, 65)), "E": (40, (56, 59, 64)), "E7": (40, (56, 62, 64)), "F": (41, (57, 60, 65)), "C": (48, (55, 60, 64)), "G": (43, (55, 59, 62)), "A": (45, (57, 61, 64)), "D": (38, (57, 62, 66)), "B": (47, (57, 59, 63))}
# the tune: a tango that thinks it is cleverer than it is: (beat, note, length); 16 beats, A minor. It is his until line 5, the goat's from line 8, and the comeback has it in A major
TUNE = [(0, 76, .75), (.75, 75, .25), (1, 76, .5), (1.5, 72, .5), (2, 69, 1.5), (3.5, 71, .5), (4, 72, .75), (4.75, 71, .25), (5, 72, .5), (5.5, 69, .5), (6, 64, 2), (8, 77, .75), (8.75, 76, .25), (9, 77, .5), (9.5, 74, .5), (10, 69, 1.5), (11.5, 74, .5), (12, 71, .5), (12.5, 76, .5), (13, 75, .5), (13.5, 71, .5), (14, 69, 1.5)]
MAJOR = {72: 73, 77: 78, 75: 76, 74: 74}; PR = ("a", "a", "d", "E7"); PM = ("A", "A", "D", "E7")
def voice_of(inst, n, d, k): return {"pluck": lambda: pluck(m2f(n), 0.7 * k, MR, 0.6, 0.6), "glock": lambda: glock(m2f(n + 12), 0.28 * k, MR, 0.8), "fife": lambda: fife(m2f(n + 12), max(0.08, d * 0.85), 0.34 * k, MR), "vibes": lambda: vibes(m2f(n), 0.42 * k, MR, 0.9), "box": lambda: musicbox(m2f(n + 12), 0.36 * k, MR, 1.2), "brass": lambda: brass(m2f(n), max(0.09, d * 0.8), 0.55 * k, MR), "tuba": lambda: brass(m2f(n - 24), max(0.12, d * 0.8), 0.7 * k, MR)}[inst]()
def tune(t0, t1, inst="vibes", k=1.0, up=0, bt=0.3, major=False, start=0.0, p=0.1):
    for j in range(8):
        for b, n, d in TUNE:
            t = t0 + (j * 16 + b - start) * bt
            if t0 - 0.001 <= t < t1 - 0.05: mput(voice_of(inst, (MAJOR.get(n, n) if major else n) + up, d * bt, k), t, 1.0, p)
def chord(t, notes, d=0.3, k=1.0): [mput(brass(m2f(n), d, 0.6 * k, MR), t, 0.9, 0.12 * (-1) ** i) for i, n in enumerate(notes)]; mput(timpani(m2f(45), 0.7 * k, MR, 1.2), t)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
def swell(a, b, notes, k=1.0):
    d = b - a; x = tt(d); y = np.zeros((2, len(x)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.996), (1, 1.004)): y[c] += signal.sawtooth(phase(np.geomspace(m2f(n), m2f(n + 5), len(x)) * det) + j) / len(notes)
    y = np.array([lp(c, 700) for c in y]) * (0.12 + 0.88 * (x / d) ** 1.7) * (0.8 + 0.2 * np.sin(2 * np.pi * np.interp(x, [0, d], [5, 14]) * x)); y[:, -ns(0.03):] *= np.linspace(1, 0, ns(0.03)); place(mus, y * 0.55 * k, a, 1.0)
def ding(f, n): mput(glock(m2f(n), 0.42, MR, 1.6), F(f) + 0.02); mput(vibes(m2f(n - 12), 0.4, MR, 1.2), F(f) + 0.02)
def goat_theme(t0, t1, k=1.0, bt=0.35):  # two notes of a tuba and a dry pluck, as fast as it chews. It does not care
    j = 0
    while t0 + j * bt < t1 - 0.04: t = t0 + j * bt; (mput(brass(m2f([33, 28][(j // 2) % 2]), 0.2, 0.75 * k, MR), t, 0.95, -0.1) if j % 2 == 0 else mput(pluck(m2f([57, 56][(j // 2) % 2]), 0.45 * k, MR, 0.16, 0.7), t, 0.9, 0.2)); j += 1
BT = 0.285
# 1-2 the dinner tango, in full swing from frame 0
E1 = F(SHOT["gravy"][0]); comp(0.0, E1, PR, 1.0, BT, sway=True); tune(0.0, E1, "vibes", 1.0, 0, BT); tune(0.0, E1, "pluck", 0.8, -12, BT, p=-0.2); cue(0, "music: a tango for a dinner table"); T2 = E1; comp(T2, F(at(3)) - 0.05, ("d", "E7", "a", "a"), 0.8, BT); tune(T2, F(at(3)) - 0.05, "pluck", 0.9, 0, BT, start=8)
# 3 two of everything
[mput(vibes(m2f(n), 0.42, MR, 1.2), F(at(3, 2)) + 0.3 * i, 1.0, -0.3) for i, n in enumerate((64, 63, 62))]; [mput(pluck(m2f(n + 12), 0.5, MR, 0.5, 0.6), F(at(3, 2)) + 0.3 * i + 0.02, 1.0, 0.3) for i, n in enumerate((64, 63, 62))]; mput(brass(m2f(45), 0.35, 0.6, MR), F(at(3, 6)) + 0.05); cue(F(at(3, 2)), "he and the thumb play in unison")
# 4 the tango laughs at him
T4 = F(at(4)) - 0.06; E4 = F(X["LOUD"] + 18); comp(T4, E4, PR, 1.1, 0.26, "brass", sway=True); tune(T4, E4, "vibes", 1.0, 0, 0.26); tune(T4, E4, "fife", 0.7, 0, 0.26, p=-0.2); cue(T4, "the tango joins in"); stop(X["LOUD"] + 17, X["LOUD"] + 30); cue(F(X["LOUD"] + 18), "and stops dead"); [mput(pluck(m2f(n), 0.4, MR, 0.25, 0.5), F(at(4, 20)) + 0.33 * i) for i, n in enumerate((57, 56, 55, 54, 53))]
# 5 the plan
T5 = F(at(5, 3)) - 0.02; comp(T5, F(at(6)) - 0.08, PR, 0.85, BT); tune(T5, F(at(6)) - 0.08, "pluck", 0.95, 0, BT); tune(T5, F(at(6)) - 0.08, "glock", 0.6, 0, BT); cue(T5, "he has a plan")
for f, n in ((at(6), 76), (at(8), 79), (at(12), 83)): ding(f, n)
# 6 on tiptoe; then one note that will not blink
T6 = F(at(6, 2)); comp(T6, F(X["EYES"]) - 0.02, PR, 0.7, BT, drum=False); tune(T6, F(X["EYES"]) - 0.02, "pluck", 0.8, 0, BT); EY = F(X["EYES"]); GN = F(X["GONE"] + 8); swell(EY, EY + 0.9, (45, 51, 57), 0.6); x_ = tt(GN - EY); y_ = np.sin(phase(m2f(81) * (1 + 0.012 * np.sin(2 * np.pi * np.interp(x_, [0, GN - EY], [3.5, 7.5]) * x_)) * np.ones(len(x_)))) + 0.4 * np.sin(phase(m2f(87) * np.ones(len(x_)))); mput(fades(y_ * np.interp(x_, [0, 0.4, GN - EY - 0.1, GN - EY], [0, 0.2, 0.3, 0]), 0.02, 0.05), EY, 1.0); cue(EY, "one high note that does not blink")
i, t0 = 0, F(X["SINK"])
while t0 < GN: mput(brass(m2f(57 - i), 0.16, 0.6, MR), t0, 0.9, -0.1); t0 += 0.13; i += 1
cue(F(X["SINK"]), "step by step, under the table")
# 7
chord(F(X["PEEK"]) + 0.05, (45, 51, 57, 60, 63), 0.35, 0.9); cue(F(X["PEEK"]), "everyone noticed"); [mput(pluck(m2f(n), 0.5, MR, 0.3, 0.5), F(at(7, 3)) + 0.2 * i) for i, n in enumerate((57, 52))]
# 8 the goat's own music
T8 = F(at(8, 2)) - 0.05; goat_theme(T8, F(X["SEATED"]), 0.8); mput(pad([m2f(n) for n in (45, 52, 57, 61, 64)], F(X["SEATED"]) - F(at(8)), 0.55, MR, 0.2, 0.3), F(at(8))); cue(T8, "the goat has two notes of its own"); T8b = F(X["SEATED"]); comp(T8b, F(X["JOKE2"]), PR, 0.9, BT); tune(T8b, F(X["JOKE2"]), "pluck", 0.9, 0, BT); tune(T8b, F(X["JOKE2"]), "tuba", 0.7, 0, BT); cue(T8b, "the tango, on a tuba: nobody suspects a thing")
# 9-10 the joke, and two notes that do not find it funny
T9 = F(X["JOKE2"]); E9 = F(at(9, 7)) - 0.08; comp(T9, E9, PR, 1.0, 0.26, "brass"); tune(T9, E9, "vibes", 0.9, 0, 0.26); goat_theme(E9 + 0.08, F(X["HA"]) - 0.03, 1.0); cue(E9, "two notes"); [mput(brass(m2f(n), 0.1, 0.7, MR), F(X["HA"]) + 0.06 + 0.13 * i, 0.9) for i, n in enumerate((69, 72, 76, 72))]; goat_theme(F(at(10, 2)) - 0.02, F(X["STOPS"]), 1.1); [mput(brass(m2f(n), 0.12, 0.6, MR), F(X["STOPS"]) + 0.1 + 0.26 * i, 0.9) for i, n in enumerate((69, 66, 63))]
# 11 its table now
T11 = F(at(11)) - 0.04; E11 = F(X["TUCK"]) - 0.05; comp(T11, E11, PR, 1.0, BT, sway=True); tune(T11, E11, "tuba", 0.9, 0, BT); tune(T11, E11, "glock", 0.5, 0, BT); cue(T11, "the tango belongs to the goat")
# 12-13 a lullaby on a music box; then the clock; then nearly nothing
TB = F(at(12, 2)); EB = F(X["SPIN"]) - 0.02; tune(TB, EB, "box", 0.9, -12, 0.42); mput(pad([m2f(n) for n in (45, 52, 57, 60, 64)], EB - TB, 0.5, MR, 0.5, 0.4), TB); cue(TB, "the same tune as a lullaby"); i, t0 = 0, F(X["SPIN"])
while t0 < F(X["THREE"]) - 0.02: mput(pluck(m2f(57 + (i * 3) % 24), 0.5, MR, 0.15, 0.7), t0, 0.9, 0.3 * (-1) ** i); t0 += 0.07; i += 1
mput(musicbox(m2f(88), 0.4, MR, 1.6), F(X["THREE"])); TC = F(X["THREE"]) + 0.5; mput(pad([m2f(n) for n in (45, 57, 60, 64, 71)], F(X["SNAP"]) - TC + 0.1, 0.45, MR, 0.9, 0.2), TC); tune(TC, F(X["SNAP"]) - 0.3, "box", 0.55, 0, 0.6); cue(TC, "calm"); swell(F(at(13, 24)), F(X["SNAP"]) - 0.02, (45, 52, 57), 0.45)
# 14 the greatest comeback in human history
S0 = F(X["SNAP"]); mput(cymbal(0.7, MR, 2.4), S0, 0.7); chord(S0, (45, 57, 61, 64, 69, 73, 76), 0.9, 1.2); mput(pad([m2f(n) for n in (45, 52, 57, 61, 64, 69, 73)], F(X["RUN0"]) - S0, 1.1, MR, 0.03, 0.2), S0); U0 = F(X["UP"]); E14 = F(X["RUN0"]) - 0.06; comp(U0, E14, PM, 1.1, 0.27, "brass"); [tune(U0, E14, a, b, 0, 0.27, True, p=c) for a, b, c in (("brass", 1.0, 0.0), ("fife", 0.8, 0.2), ("glock", 0.7, -0.2), ("vibes", 0.7, 0.1))]; cue(S0, "A major, with everything")
# 15 flat out
R0 = F(X["RUN0"]); RE = F(X["KICK"]) - 0.02; comp(R0, RE, PR, 1.2, 0.15, "brass"); [tune(R0, RE, a, b, 0, 0.15, p=c) for a, b, c in (("brass", 0.9, 0.0), ("fife", 0.8, 0.2), ("pluck", 0.9, -0.2))]; i, t0 = 0, R0
while t0 < RE - 0.04: mput(snare(0.16 + 0.006 * i, MR, 0.1), t0, 0.6); t0 += 0.075; i += 1
cue(R0, "the tango as an action film"); chord(F(X["KICK"]), (33, 45, 52, 57, 60, 64, 69), 0.5, 1.3); stop(at(16) - 4, at(16))
# 16 a funeral for his dignity; the goat's two notes go on underneath
T16 = F(at(16, 1)); E16 = F(X["HERO"]) - 0.05; goat_theme(T16, E16, 0.75); tune(F(at(16, 4)), E16, "fife", 0.55, -12, 0.42); mput(pad([m2f(n) for n in (45, 52, 57, 60, 64)], E16 - T16, 0.5, MR, 0.4, 0.3), T16); cue(T16, "two notes, and a very sorry fife")
# 17 the fanfare he has been saving up
H0 = F(X["HERO"]); swell(H0, F(X["YOU"]) - 0.04, (45, 52, 57, 61), 0.9); [mput(snare(0.14 + 0.012 * j, MR, 0.1), H0 + 0.08 * j, 0.6) for j in range(int((F(X["YOU"]) - H0) / 0.08))]; chord(F(X["YOU"]), (45, 57, 61, 64, 69, 73, 76), 0.4, 1.3); [mput(brass(m2f(n), d, 0.75, MR), F(at(17, 9)) + a, 0.9) for n, a, d in ((69, 0, .1), (73, .13, .1), (76, .26, .1), (81, .39, .45))]; cue(F(X["YOU"]), "the fanfare"); stop(at(18) - 3, X["TURN"])
cue(F(at(18)), "nothing at all")
# 19
goat_theme(F(X["TURN"]) + 0.15, F(X["LAUGH"]) - 0.12, 0.9); swell(F(X["LOOKS"]), F(X["LAUGH"]) - 0.02, (45, 51, 57), 0.5); stop(X["LAUGH"] - 1, X["LAUGH"] + 3); A0 = F(X["AGAIN"]) - 0.02; n16 = DUR - A0; [mput(brass(m2f(n), 0.12, 0.7, MR), F(X["LAUGH"]) + 0.12 + 0.14 * i, 0.8) for i, n in enumerate((69, 72, 76, 81))]
b0 = 16 - n16 / BT; comp(A0, DUR - 0.02, ("E7",), 1.0, n16 / 3.0, sway=True); tune(A0, DUR - 0.02, "vibes", 1.0, 0, BT, start=b0); tune(A0, DUR - 0.02, "pluck", 0.8, -12, BT, start=b0, p=-0.2); cue(A0, "the tango again, straight into frame 0")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"insulted","dinner","everyone","gravy","tie","thumb","hoodie","worst","right","laughing","laugh","loud","sip","empty","glass","worry","three","steps","perfect","comeback","one","leave","noticing","eye","contact","slide","table","noticed","fine","two","goat","chair","nobody","joke","looks","chews","laughs","stops","better","bed","never","arrives","morning","calm","use","greatest","history","nine","streets","rain","shoe","kick","door","home","knees","tears","apologising","say","no","you","quiet","turns","head","starts"}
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
    fh.write(f"# How to Win an Argument You Already Lost - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 20): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))

