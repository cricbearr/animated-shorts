# Sound for "Why He Cut a Hole in His Umbrella": the owner's voice take, an original score and synthesized SFX.
# One tune, a rainy-day tango in D minor: plucked strings like drops on a roof. The seller plays it on a fat tuba (every coin is a note of it), every snap at the bus stop
# takes one instrument away, and when the wind reaches him only a drum roll is left. The little hat pops up on one small bell. Through the hole the tune comes out in D major,
# the seller goes up on a scale that never ends, and the whole band is back for the scissors, straight into frame 0.
# No synthesized voices, laughs or crowd chatter: the band laughs, and a brass slide screams.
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
from sfx_gen import rattle, whoosh, breeze, clink, bird_chirps, creak, wood_crack, boot, timber_tear, stroll_step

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
SN, POP, LIFT, STRAIN = CJ["snaps"], CJ["pop"], CJ["lift"], CJ["strain"]; WIND = np.array(CJ["wind"]); sh = lambda i: SHOT[i][0]
def grains(dur, r, per_s, lo, hi, amp=1.0):  # a great many tiny ticks: rain
    n = ns(dur); x = np.zeros(n); k = int(per_s * dur); x[r.integers(0, n, k)] = r.standard_normal(k); return bp(x, lo, hi) * 6 * amp
def snip_(r, k=1.0):  # two blades: a hiss that closes on a click
    t = tt(0.16); y = bp(r.standard_normal(len(t)), 2600, 9500) * np.interp(t, [0, 0.07, 0.085, 0.16], [0.05, 0.5, 0.9, 0]) ; addm(y, 0.8 * clink(r, 3100, 0.05, 0.8), 0.075); return fades(y * k, 0.003, 0.02)
def cloth(dur, r, rate=17, k=1.0):  # wet cloth that shivers on the wind
    t = tt(dur); n = len(t); g = (0.5 + 0.5 * np.sin(phase(rate * (1 + 0.25 * smooth_noise(n, r, 3))))) ** 3; return fades(bp(r.standard_normal(n), 250, 2600) * g * k, 0.02, 0.06)
def snapped(r, k=1.0):  # an umbrella turns inside out: a gulp of air, eight ribs, a slap of cloth
    y = np.zeros(ns(0.6)); addm(y, whoosh(0.16, r, 0.8, 300, 2400) * 0.8, 0); [addm(y, 0.55 * clink(r, 900 + 260 * i, 0.07, 1.0), 0.1 + 0.007 * i) for i in range(6)]; t = tt(0.3); addm(y, (np.sin(phase(np.geomspace(260, 90, len(t)))) * np.exp(-t / 0.05) * 1.3 + bp(r.standard_normal(len(t)), 500, 5200) * np.exp(-t / 0.028) * 1.5), 0.11); addm(y, 0.5 * cloth(0.4, r, 24), 0.17); return fades(y * k, 0.001, 0.06)
# ---- the storm: rain all the time, wind as strong as in the picture
wk = np.interp(np.arange(N) / SR * 30, np.arange(len(WIND)), WIND); gust = np.clip((wk - 4) / 9, 0, 1)
rain = np.array([0.25 * bp(rng(401 + c).standard_normal(N), 900, 6500) + grains(DUR, rng(403 + c), 240, 1200, 7000, 0.8)[:N] + 0.5 * grains(DUR, rng(405 + c), 26, 500, 1800, 1.0)[:N] for c in (0, 1)]); under = np.ones(N)
place(sfx, rain * (0.8 + 0.5 * gust), 0, dbg(-20)); cue(0, "rain, from the first frame to the last")
low_ = breeze(DUR, rng(411), 1.0, 0.35, 480)[:, :N]; howl = np.zeros(N); hh = phase(np.interp(np.arange(N), np.linspace(0, N, 60), 300 + 260 * rng(412).random(60)) * (0.8 + 0.6 * gust)); howl = bp(rng(413).standard_normal(N), 280, 900) * (0.5 + 0.5 * np.sin(hh / 90)) * gust ** 1.5
place(sfx, low_ * (0.35 + 1.3 * gust), 0, dbg(-13)); place(sfx, st(howl), 0, dbg(-13)); cue(F(L[9]), "the wind rises with the picture")
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), F(c) - 0.13, -31, 0.25 * ((c % 3) - 1))
# 1 the scissors
for i, f in enumerate(np.arange(1, POP - 2, 13)): put(snip_(rng(20 + i), 1.1), F(f + 3), -9, -0.15, "snip, snip" if i == 0 else None)
put(rip(0.22, rng(30), 1.0), F(POP) - 0.2, -13, 0.1, "the last bit tears"); put(pop(1.0), F(POP), -11, 0.1); put(cloth(0.7, rng(31), 20), F(POP), -13, 0.4, "the round piece flies off"); put(whoosh(0.7, rng(32), 0.4, 300, 1500), F(sh("hook~top")), -20)
# 2 five wrecks
put(whoosh(0.3, rng(40), 0.3, 200, 1500), F(L[2]) - 0.15, -18, -0.3); put(cloth(2.0, rng(41), 15), F(sh("wreck")), -15, -0.2, "five wrecks shiver in the bin"); [put(clink(rng(42 + i), 1300 + 310 * i, 0.12, 0.8), F(at(2, 3) + 7 * i), -18, 0.5 * (-1) ** i) for i in range(6)]
put(whoosh(0.8, rng(50), 0.5, 250, 1600), F(sh("laugh")), -17, 0.3, "down the street")
# 3 the seller
for i in range(9): put(creak(0.12, rng(60 + i), 90, 150), F(at(3, 7)) + 0.115 * i, -21, 0.3, "the stall shakes with him" if i == 0 else None)
for i in range(5): put(thump(rng(70 + i), 150, 0.1, 0.8), F(L[3]) + 0.23 * i + 0.4, -18, 0.2)
# 4 coins
for i, f in enumerate([L[4] - 4, at(4, 1) + 2, at(4, 3), at(4, 4), at(4, 5) - 2, at(4, 5) + 7, at(4, 6) + 4]): put(clink(rng(80 + i), 2350 + 190 * i, 0.28, 1.0), F(f) + 0.21, -11, 0.15 * (-1) ** i, "a coin for every umbrella" if i == 0 else None); put(clink(rng(90 + i), 4100 + 200 * i, 0.12, 0.6), F(f) + 0.3, -17, 0.15)
put(whoosh(0.3, rng(100), 0.4, 400, 2200), F(at(4, 7)) - 0.25, -16, -0.2, "number seven"); put(knock(rng(101), 0.9, 330), F(at(4, 14)) + 0.24, -10, 0.2, "the price turns over"); put(whoosh(0.22, rng(102), 0.6, 700, 3000), F(at(4, 14)) - 0.02, -15, 0.2); put(clink(rng(103), 2100, 0.6, 1.0), F(at(4, 14)) + 0.27, -11, 0.2, "ka-ching", wet=True); put(whoosh(0.2, rng(104), 0.4, 300, 1800), F(L[5]) - 0.15, -14)
# 6-7 the grin, the little hat
for i, f in enumerate(range(L[6] + 4, L[7] - 8, 11)): put(snip_(rng(110 + i), 1.0), F(f), -12, -0.2, "he snips the air" if i == 0 else None)
put(cloth(0.4, rng(120), 12), F(CJ["cloth"]) - 0.05, -13, 0.0, "a scrap of cloth"); [put(whoosh(0.13, rng(122 + i), 0.5, 900, 3800), F(CJ["cloth"] + 11 + i * 7), -17, 0.2 * (-1) ** i, "four bows" if i == 0 else None) for i in range(4)]; [put(pop(0.7), F(CJ["cloth"] + 15 + i * 7), -19, 0.2 * (-1) ** i) for i in range(4)]
put(whoosh(0.35, rng(130), 0.6, 300, 2600), F(CJ["up"]) - 0.05, -19, 0.0, "up it goes"); put(cloth(0.3, rng(131), 26, 1.0), F(CJ["up"]) + 0.28, -19)
# 9 hat, bin
H9 = CJ["hat"]; put(whoosh(0.7, rng(140), 0.3, 250, 2400), F(H9) - 0.2, -7, -0.3, "the first gust"); put(pop(1.0), F(H9), -10, -0.2, "off comes the hat"); [put(whoosh(0.16, rng(141 + i), 0.5, 500, 1800), F(H9 + 6) + 0.2 * i, -17 - i, 0.15 * i) for i in range(4)]
put(whoosh(0.8, rng(150), 0.35, 200, 2000), F(CJ["tip"]) - 0.3, -8, -0.2, "the second one"); C9 = CJ["crash"]; put(boom(rng(151), 62, 0.6, 1.0), F(C9), -8); [put(clink(rng(152 + i), [180, 260, 415, 640, 1150, 1720][i], 0.6, 1.0), F(C9) + 0.01 * i, -11 - i, 0.1 * (-1) ** i, "the bin goes over" if i == 0 else None, wet=True) for i in range(6)]; put(rattle(0.5, rng(158), 30), F(C9) + 0.1, -13)
for i in range(16): f = C9 + 8 + 5.2 * i; put(clink(rng(160 + i), 1000 + 900 * rng(180 + i).random(), 0.08, 1.0), F(f), -16, np.clip(-0.4 + 0.07 * i, -0.6, 0.7), "five dead umbrellas roll off" if i == 0 else None); put(thump(rng(200 + i), 140, 0.09, 0.8), F(f), -18, np.clip(-0.4 + 0.07 * i, -0.6, 0.7))
put(cloth(2.4, rng(220), 14), F(C9), -14, 0.2)
for i in range(7): put(rustle(0.13, rng(230 + i), 1.0, 1200, 5000), F(L[10] + 2) + 0.16 * i, -17, 0.1 * (-1) ** i, "he rubs his hands" if i == 0 else None)
# 11 the biggest gust
t = tt(F(SN[0]) - F(sh("corner")) + 0.4); n = len(t); u = np.linspace(0, 1, n); roar = lp(rng(240).standard_normal(n), 420) * 2.2 + bp(rng(241).standard_normal(n), 300, 2600) * u; put(fades(roar * (0.12 + 0.88 * u ** 1.6), 0.1, 0.3), F(sh("corner")), -5, -0.3, "it comes down the side street"); [put(clink(rng(245 + i), 520 + 180 * i, 0.3, 0.9), F(at(11, 8)) + 0.14 * i, -15, -0.5 + 0.1 * i, "shop signs rattle" if i == 0 else None, wet=True) for i in range(6)]
# 12 snap, snap, snap
for i, f in enumerate(SN): put(snapped(rng(250 + i), 1.0 + 0.06 * i), F(f) - 0.1, -3, [-0.45, -0.2, 0.05, 0.25][i], "SNAP" if i < 3 else "and the last one", wet=False); put(boom(rng(260 + i), 74 - 5 * i, 0.4, 0.8), F(f), -9)
put(cloth(2.6, rng(265), 19), F(SN[0] + 6), -12, -0.2); [put(boot(rng(270 + i), 0.7), F(SN[3] + 6 + 6 * i), -13, 0.1 * i, "she is dragged off" if i == 0 else None) for i in range(5)]
# 13-15 everybody flies, he stands
put(whoosh(0.6, rng(280), 0.4, 150, 1800), F(CJ["hit"]) - 0.1, -4, -0.3, "it hits him"); [put(whoosh(0.5, rng(281 + i), 0.5, 300, 1500), F(f), -14, 0.4 * (-1) ** i) for i, f in enumerate((CJ["hit"] + 4, at(13, 5) + 2, at(14, 1), at(14, 8), L[15]))]
for i, f in enumerate(range(at(14, 3) + 4, at(14, 3) + 44, 5)): put(boot(rng(290 + i), 0.6), F(f), -16, -0.6 + 0.16 * i, "people run past" if i == 0 else None)
put(pop(1.1), F(CJ["flap"]), -7, 0.0, "the little hat pops up"); put(cloth(3.4, rng(300), 24), F(CJ["flap"]), -14, 0.0, "and flutters")
# 16 through the hole
t = tt(2.5); y = bp(rng(310).standard_normal(len(t)), 700, 3400) * (0.6 + 0.4 * np.sin(phase(np.geomspace(5, 9, len(t))))) + 0.5 * np.sin(phase(np.interp(t, [0, 0.4, 2.5], [420, 880, 990]))) * 0.25; put(fades(y, 0.12, 0.4), F(L[16]) - 0.05, -11, 0.0, "the air whistles out through the hole"); put(whoosh(0.5, rng(311), 0.6, 500, 3200), F(sh("out")) - 0.2, -13)
# 17 up he goes
put(clink(rng(320), 2500, 0.2, 0.8), F(L[17] + 6), -16, 0.2); t = tt(F(LIFT) - F(STRAIN) + 0.1); y = creak(len(t) / SR, rng(321), 60, 190)[: len(t)]; put(y * np.linspace(0.4, 1.3, len(y)), F(STRAIN), -11, 0.2, "the giant umbrella creaks"); put(cloth(F(LIFT) - F(STRAIN) + 0.3, rng(322), 9, 1.3), F(STRAIN), -10, 0.2); put(boom(rng(323), 48, 0.9, 1.2), F(LIFT), -5, 0.1, "off the ground"); put(whoosh(1.4, rng(324), 0.35, 200, 2600), F(LIFT) - 0.15, -8, 0.2)
for i in range(9): put(clink(rng(330 + i), 900 + 350 * i, 0.15, 0.9), F(LIFT + 4) + 0.06 * i, -15, 0.5 * np.sin(i * 2), "the whole stall follows" if i == 0 else None)
# 18-19
put(whoosh(0.9, rng(340), 0.5, 200, 1500), F(sh("wave~shout")), -17, 0.0, "down to him")
for i, f in enumerate(np.arange(CJ["loop"] + 4, TOTAL - 4, 13)): put(snip_(rng(350 + i), 1.1), F(f), -10, -0.1, "snip, snip again" if i == 0 else None)
sfx += 0.7 * room + 0.45 * convolve_st(room, hall)[:, :N]
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.55), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197)
def mput(x, t, g=1.0, p=0.0):
    if 0 <= t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
BT = 0.4                                   # one beat; eight beats a phrase
# the tune: a man who walks between the drops. (beat, note, length)
TUNE = [(0, 74, .5), (.5, 73, .25), (.75, 74, .25), (1, 77, .5), (1.5, 74, .5), (2, 69, .75), (3, 70, .25), (3.25, 69, .25), (3.5, 67, .5), (4, 65, .5), (4.5, 67, .25), (4.75, 69, .25), (5, 70, .5), (5.5, 67, .5), (6, 69, .75), (7, 64, .5), (7.5, 61, .5)]
MAJ = {77: 78, 70: 71, 65: 66}
CH = {"d": (38, (62, 65, 69)), "D": (38, (62, 66, 69)), "g": (43, (62, 67, 70)), "G": (43, (62, 67, 71)), "A": (45, (61, 64, 69)), "Bb": (34, (62, 65, 70)), "b": (35, (62, 66, 71))}
PM, PJ = ("d", "g", "A", "d", "Bb", "g", "A", "A"), ("D", "G", "A", "D", "b", "G", "A", "A")
def comp(t0, t1, prog, k=1.0, kind="pluck", bt=BT, chords=True, drum=True):  # tango bass: one, the push before three, three, four
    j = 0
    while t0 + j * bt < t1 - 0.04:
        r, ch = CH[prog[j % 8]]; t = t0 + j * bt
        for b, v in ((0, 1.0), (0.75, 0.6)) if j % 2 == 0 else ((0, 0.8),):
            if t + b * bt < t1 - 0.04: mput(brass(m2f(r), 0.2, 0.6 * k * v, MR) if kind == "brass" else pluck(m2f(r + (12 if r < 40 else 0)), 0.75 * k * v, MR, 0.7, 0.35), t + b * bt, 0.9, -0.12)
        if chords and t + 0.5 * bt < t1 - 0.04: [mput(pluck(m2f(c), 0.24 * k, MR, 0.3, 0.55), t + 0.5 * bt, 1.0, 0.3) for c in ch]
        if drum: mput(brush(0.26 * k, MR, 0.16), t + 0.5 * bt, 0.8, 0.2)
        j += 1
def voice_of(inst, n, d, k):
    if inst == "pluck": return pluck(m2f(n), 0.7 * k, MR, 0.7, 0.62)
    if inst == "glock": return glock(m2f(n + 12), 0.3 * k, MR, 0.9)
    if inst == "fife": return fife(m2f(n), max(0.1, d * 0.85), 0.36 * k, MR)
    if inst == "vibes": return vibes(m2f(n), 0.36 * k, MR, 1.1)
    if inst == "box": return musicbox(m2f(n + 12), 0.36 * k, MR, 1.3)
    return brass(m2f(n), max(0.11, d * 0.8), 0.56 * k, MR)
def tune(t0, t1, inst="pluck", k=1.0, up=0, bt=BT, major=False, first=0.0, p=0.1):
    for j in range(6):
        for b, n, d in TUNE:
            t = t0 + (j * 8 + b - first) * bt
            if t0 - 0.001 <= t < t1 - 0.05: mput(voice_of(inst, (MAJ.get(n, n) if major else n) + up, d * bt, k), t, 1.0, p)
def hit(t, notes, k=1.0, lo=38): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
def ha(t, notes, k=1.0, gap=0.13): [mput(brass(m2f(n), 0.09, 0.62 * k, MR), t + gap * i, 0.9, 0.15) for i, n in enumerate(notes)]   # the band laughs
def slide(t, d, a, b, k=1.0, wob=0.0):  # a trombone that slides: the scream
    x = tt(d); f = np.geomspace(m2f(a), m2f(b), len(x)) * (1 + wob * np.sin(2 * np.pi * 6.5 * x)); y = lp(signal.sawtooth(phase(f)) + 0.6 * signal.sawtooth(phase(f * 1.004)), 2300) * np.interp(x, [0, 0.05, d - 0.12, d], [0, 1, 0.9, 0]); mput(y * 0.3 * k, t, 1.0, 0.15)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
# 1-2 him: strings and a small bell
T1 = 0.0; E1 = F(L[3]) - 0.25; comp(T1, E1, PM, 1.0); tune(T1, E1, "pluck", 1.0); tune(T1, E1, "glock", 0.7); tune(F(L[2]), E1, "vibes", 0.7, -12); cue(0.0, "music: a rainy-day tango, plucked"); [mput(brass(m2f(n), 0.12, 0.5, MR), F(at(2, 5)) + 0.13 * i, 0.9, -0.1) for i, n in enumerate((57, 56, 55, 54, 53))]
# 3-5 the seller: the same tune on a fat tuba
T3 = F(L[3]) - 0.12; E3 = F(at(3, 14)) - 0.15; comp(T3, E3, PM, 1.0, "brass", 0.42); tune(T3, E3, "brass", 1.0, -24, 0.42); cue(T3, "the seller: the tune on a tuba"); [ha(F(at(3, 3)) + 0.55 * i, (62, 62, 58, 57)[: 4 - i], 0.8) for i in range(3)]
hit(F(at(3, 14)), (62, 65, 69), 0.7); ha(F(end(3)) + 0.08, (69, 68, 65, 62), 0.9, 0.1); mput(pluck(m2f(50), 0.7, MR, 0.7, 0.4), F(at(3, 17)))
for i, f in enumerate([L[4] - 4, at(4, 1) + 2, at(4, 3), at(4, 4), at(4, 5) - 2, at(4, 5) + 7, at(4, 6) + 4]): mput(glock(m2f((74, 77, 81, 82, 81, 77, 86)[i]), 0.34, MR, 1.0), F(f) + 0.21, 1.0, 0.1); mput(pluck(m2f((50, 53, 57, 58, 57, 53, 50)[i]), 0.6, MR, 0.5, 0.4), F(f) + 0.21)
T4 = F(at(4, 7)) - 0.1; comp(T4, F(L[5]) - 0.05, PM, 0.95, "brass", 0.4); tune(T4, F(at(4, 14)) - 0.1, "brass", 0.85, -12, 0.4); cue(T4, "number seven"); [mput(brass(m2f(n), 0.3, 0.7, MR), F(at(4, 14)) + 0.02, 0.9, 0.1) for n in (57, 61, 64)]; hit(F(L[5]), (62, 65, 69, 74), 0.9); [mput(brass(m2f(n), d, 0.65, MR), F(at(5, 2)) + a, 0.9) for n, a, d in ((57, 0, .14), (57, .17, .14), (62, .36, .34))]
# 6 the grin: it stops, then on tiptoe
stop(at(5, 3) + 10, L[6] + 3)
for i, n in enumerate((50, 53, 56, 57, 59, 60, 62, 64)): mput(pluck(m2f(n), 0.5 + 0.03 * i, MR, 0.28, 0.5), F(L[6] + 5) + 0.17 * i, 1.0, 0.15 * (-1) ** i)
cue(F(L[6] + 5), "the grin, on tiptoe"); mput(vibes(m2f(74), 0.34, MR, 1.2), F(at(6, 7)) + 0.1); mput(vibes(m2f(68), 0.3, MR, 1.2), F(at(6, 7)) + 0.1)
# 7-8 the hat: the tune on a music box, then everybody giggles in fifes
T7 = F(L[7]); comp(T7, F(CJ["up"]) - 0.05, PM, 0.7, drum=False); tune(T7, F(CJ["up"]) - 0.05, "box", 1.0); tune(T7, F(CJ["up"]) - 0.05, "pluck", 0.7); cue(T7, "a bow for every bar"); U7 = F(CJ["up"]) + 0.3; [mput(glock(m2f(n), 0.2, MR, 1.2), F(CJ["up"]) + 0.045 * i, 1.0) for i, n in enumerate((74, 77, 81, 86, 89, 93))]; mput(brass(m2f(38), 0.3, 0.4, MR), F(at(7, 13)) + 0.1); [mput(vibes(m2f(n), 0.3, MR, 1.2), F(at(7, 13)) + 0.1) for n in (62, 66, 69)]; cue(F(CJ["up"]), "ta-da")
G8 = F(L[8]) + 0.05; [[mput(fife(m2f(n + 12), 0.07, 0.36, MR), G8 + 0.62 * j + 0.1 * i, 1.0, 0.4 * (-1) ** j) for i, n in enumerate(((74, 74, 70), (77, 76, 73), (81, 79, 77, 74))[j])] for j in range(3)]; comp(G8, F(H9) - 0.12, PM, 0.7); cue(G8, "the bus stop giggles in fifes")
# 9-10 two gusts: the tune is blown down the street
stop(H9 - 3, H9 + 2); [mput(fife(m2f(n), 0.09, 0.4, MR), F(H9) + 0.07 * i, 1.0, -0.4 + 0.08 * i) for i, n in enumerate((74, 77, 81, 84, 86, 89, 93))]; [mput(pluck(m2f(n), 0.6, MR, 0.3, 0.5), F(H9 + 20) + 0.13 * i, 1.0) for i, n in enumerate((57, 58, 60, 61, 62))]
hit(F(C9), (50, 56, 62), 1.1); R9 = F(C9 + 8); comp(R9, F(L[10]) - 0.05, PM, 1.0, "pluck", 0.29); tune(R9, F(L[10]) - 0.05, "pluck", 1.0, 0, 0.29); tune(R9, F(L[10]) - 0.05, "fife", 0.75, 0, 0.29); cue(R9, "five umbrellas run away with the tune")
T10 = F(L[10]) - 0.05; tune(T10, F(sh("corner")) - 0.05, "brass", 0.9, -24, 0.36); comp(T10, F(sh("corner")) - 0.05, PM, 0.7, "brass", 0.36, chords=False); cue(T10, "the tuba rubs its hands")
# 11 the gust: a low chord that climbs
def swell(a, b, notes, k=1.0):
    d = b - a; x = tt(d); y = np.zeros((2, len(x)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.996), (1, 1.004)): y[c] += signal.sawtooth(phase(np.geomspace(m2f(n), m2f(n + 5), len(x)) * det) + j) / len(notes)
    y = np.array([lp(c, 700) for c in y]) * (0.12 + 0.88 * (x / d) ** 1.7) * (0.8 + 0.2 * np.sin(2 * np.pi * np.interp(x, [0, d], [5, 14]) * x)); y[:, -ns(0.03):] *= np.linspace(1, 0, ns(0.03)); place(mus, y * 0.55 * k, a, 1.0)
swell(F(sh("corner")) + 0.05, F(SN[0]) - 0.04, (38, 45, 50, 56), 1.0); cue(F(sh("corner")), "a low chord climbs"); t0, i = F(sh("corner")) + 0.1, 0
while t0 < F(SN[0]) - 0.08: g_ = 0.3 * (1 - 0.72 * (t0 - F(sh("corner"))) / (F(SN[0]) - F(sh("corner")))); mput(timpani(m2f(50), 0.35 + 0.02 * i, MR, 0.5), t0, 0.7); t0 += g_; i += 1
# 12 a chord on every snap, one voice fewer each time
for i, (f, c) in enumerate(zip(SN, ((50, 57, 62, 65, 69, 74), (50, 56, 62, 65, 68), (50, 55, 61, 64), (49, 56, 61, 68)))): hit(F(f), c[:4], 1.0, 38 - i); [mput(brass(m2f(n), 0.12, 0.7, MR), F(f), 0.9, 0.12 * (-1) ** j) for j, n in enumerate(c)]
cue(F(SN[0]), "a chord a snap"); t0, i = F(SN[2] + 9), 0
while t0 < F(SN[3]) - 0.1: mput(pluck(m2f((50, 51, 53, 54, 56, 57, 59, 60)[i % 8] + 12 * (i // 8)), 0.6, MR, 0.25, 0.6), t0, 1.0, 0.2 * (-1) ** i); t0 += 0.13; i += 1
slide(F(SN[3]) + 0.12, 0.8, 74, 62, 0.8, 0.02); cue(F(SN[3]) + 0.12, "the lady: a slide downhill")
# 13-15 only a roll, then one small bell, then nothing
x0, x1 = F(CJ["hit"]) + 0.1, F(CJ["flap"]) - 0.06; t0 = x0
while t0 < x1: u = (t0 - x0) / (x1 - x0); mput(snare(0.14 + 0.3 * u, MR, 0.12), t0, 0.7); t0 += 0.045
swell(x0, x1, (50, 53, 59), 0.7); cue(x0, "a drum roll"); stop(CJ["flap"] - 2, CJ["flap"] - 1); mput(glock(m2f(93), 0.5, MR, 2.0), F(CJ["flap"])); mput(musicbox(m2f(81), 0.4, MR, 1.6), F(CJ["flap"])); cue(F(CJ["flap"]), "one small bell")
[mput(musicbox(m2f(n), 0.34, MR, 1.4), F(at(14, 5)) + BT * b, 1.0, 0.1) for b, n in ((0, 74), (.5, 73), (.75, 74), (1, 77), (1.5, 74), (2, 69))]; cue(F(at(14, 5)), "the tune, very small, not moved at all")
[mput(pluck(m2f(n), 0.45, MR, 0.3, 0.5), F(L[15]) + 0.24 * i, 1.0) for i, n in enumerate((62, 64))]; mput(vibes(m2f(81), 0.38, MR, 1.4), F(CJ["eye"]) + 0.05); cue(F(CJ["eye"]), "one eye")
# 16 through the hole: D major at last
V0 = F(L[16]) + 0.05; mput(pad([m2f(n) for n in (38, 50, 57, 62, 66, 69, 74)], F(sh("lift")) - V0 + 0.4, 0.95, MR, 0.3, 0.5), V0, 1.15); [mput(vibes(m2f(n), 0.32, MR, 1.2), V0 + 0.085 * i, 1.0, 0.3 * (-1) ** i) for i, n in enumerate((62, 66, 69, 74, 78, 81, 86, 90, 93))]; tune(F(at(16, 7)) - 0.05, F(sh("lift")) - 0.05, "vibes", 0.9, 0, 0.36, True); tune(F(at(16, 7)) - 0.05, F(sh("lift")) - 0.05, "pluck", 0.9, 0, 0.36, True); cue(V0, "through the hole into D major")
# 17 the seller: his tuba, then a scale that never ends
T17 = F(sh("lift")) + 0.02; tune(T17, F(STRAIN), "brass", 0.95, -24, 0.34); cue(T17, "the tuba has no idea"); i, t0 = 0, F(STRAIN) + 0.05
while t0 < F(L[18]) - 0.35: mput(pluck(m2f(45 + i), 0.55, MR, 0.25, 0.7), t0, 1.0, 0.2 * (-1) ** i); (mput(brass(m2f(45 + i), 0.08, 0.5, MR), t0, 0.8, 0.1) if t0 > F(LIFT) else None); t0 += 0.125 if t0 < F(LIFT) else 0.075; i += 1
hit(F(LIFT), (57, 61, 67), 1.1); slide(F(at(17, 14)) - 0.1, 1.0, 69, 86, 1.15, 0.03); cue(F(at(17, 14)), "the scream: a trombone slides up")
# 18-19 everybody, in major, into frame 0
T18 = F(L[18]) - 0.02; E18 = F(at(18, 11)) - 0.1; comp(T18, E18, PJ, 1.0); tune(T18, E18, "pluck", 1.0, 0, BT, True); tune(T18, E18, "fife", 0.85, 0, BT, True); cue(T18, "him, in major"); [mput(brass(m2f(n), d, 0.65, MR), F(at(18, 13)) + a, 0.9) for n, a, d in ((57, 0, .14), (57, .17, .14), (62, .36, .34))]; hit(F(at(18, 14)) + 0.12, (62, 66, 69, 74), 0.9)
LP = DUR - 8 * BT * (F(TOTAL) - F(CJ["loop"])) / (8 * BT); LB = (DUR - LP) / 8; comp(LP, DUR, ("D", "G", "A", "D", "b", "G", "A", "A"), 1.1, "brass", LB); [tune(LP, DUR, a, b, 0, LB, c, 0.0, d) for a, b, c, d in (("pluck", 1.0, True, 0.1), ("glock", 0.7, True, 0.2), ("fife", 0.85, True, -0.2), ("brass", 0.55, True, 0.0))]; cue(LP, "the whole band, and round again")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"like", "silly", "pouring", "cutting", "hole", "umbrella", "wind", "wrecked", "five", "seller", "laughs", "stall", "broke", "before", "sold", "seven", "double", "price", "buy", "better", "one", "scissors", "grins", "flap", "cloth", "hat", "giggling", "gust", "steals", "bin", "rolling", "hands", "biggest", "corner", "snap", "flips", "inside", "out", "eyes", "shut", "tight", "pops", "up", "move", "eye", "through", "nothing", "push", "giant", "screaming", "waves", "below", "lining"}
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
    fh.write(f"# Why He Cut a Hole in His Umbrella - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 20): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
