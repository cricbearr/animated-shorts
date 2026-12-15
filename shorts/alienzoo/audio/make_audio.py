# Sound for "How to Keep a Human Alive": voice (gain only) + an original score (a curious plucky G-major lab groove that
# gains a layer with every step of the build, a hush for the night, a bright C-major lift for EARTH and the collection) ducked
# under the speech + synthesized SFX (the drop, a held-breath squeak, the spray can, the sky inflating, sizzle and frost,
# the flick and the whirl, the pour, the gulp and the spit, droplets and rain, the stomach, the seed shaker, trees popping,
# the sun's rays, the iron clunk and the molten bubble, the shield's hum and pings, the light switch, the sigh, a paper-horn
# squabble, the plate slap, the glass dome, the sign). No synthesized laughs or crowd voices.
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`, which also exports story.ts times).
# LOOP: the video ends right after "friends,"; the last bar is a pickup that lands on the downbeat hit at frame 0.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, pad, m2f, cymbal, snare, snare_roll, musicbox
from sfx_gen import whoosh, bird_chirps, breeze, clink

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}
CUTS, K = CJ["cuts"], CJ["K"]
cues = []
def cue(t, name): cues.append((t, name))

# ---------------------------------------------------------------- voice
v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
v = v.mean(0) if v.ndim > 1 else v
v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX generators
def addm(out, x, t):
    i = max(0, ns(t)); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += x[:n]
def hiss(r, dur=1.0, lo=3500):
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), lo) * np.interp(t, [0, 0.05, dur * 0.8, dur], [0, 1, 0.8, 0]) * 0.4, 0.01, 0.06)
def crackle(r, dur=0.8, density=40, lo=3500, hi=7500):
    y = np.zeros(ns(dur))
    for k in range(int(dur * density)): addm(y, clink(r, r.uniform(lo, hi), 0.03, 1.4) * r.uniform(0.2, 0.7), r.uniform(0, dur - 0.05))
    return y
def boing(r, f0=180, dur=0.4):
    t = tt(dur); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15))
    return fades(np.sin(phase(f)) * np.exp(-t / 0.18) * 0.5, 0.003, 0.05)
def popp(f0=420, dur=0.09):  # a cartoon pop: a quick upward blip
    t = tt(dur); return fades(np.sin(phase(np.geomspace(f0, f0 * 2.4, len(t)))) * np.exp(-t / 0.03) * 0.8, 0.002, 0.02)
def thump(f=90, dur=0.22):
    t = tt(dur); return fades(np.sin(phase(np.geomspace(f * 1.6, f, len(t)))) * np.exp(-t / 0.06), 0.002, 0.04)
def squeak(f0, f1, dur, k=0.3):  # a balloon-like squeal (cheeks filling)
    t = tt(dur); f = np.geomspace(f0, f1, len(t)) * (1 + 0.03 * np.sin(2 * np.pi * 11 * t)); return fades((np.sin(phase(f)) + 0.4 * np.sin(phase(2 * f))) * k * np.interp(t, [0, 0.05, dur], [0, 1, 0.4]), 0.01, 0.05)
def bubbles(r, dur, rate=14, lo=220, hi=700):
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur - 0.1:
        f = r.uniform(lo, hi); t = tt(0.08); addm(y, fades(np.sin(phase(np.geomspace(f, f * 1.7, len(t)))) * np.exp(-t / 0.03) * r.uniform(0.3, 0.7), 0.003, 0.02), t0); t0 += r.exponential(1 / rate)
    return y
def pour(r, dur):  # water out of a jug: a filtered rush with glugs
    n = ns(dur); t = tt(dur); g = 0.65 + 0.35 * np.sin(2 * np.pi * 5.5 * t + 1.5 * np.sin(2 * np.pi * 0.9 * t))
    return fades(bp(colored(n, r, 0.5), 350, 4200) * g * 0.6 + 0.6 * bubbles(r, dur, 22, 260, 620)[:n], 0.08, 0.15)
def gulp(r):
    t = tt(0.22); return fades(np.sin(phase(150 + 170 * np.sin(np.pi * t / 0.22) ** 2)) * np.interp(t, [0, 0.04, 0.22], [0, 0.9, 0]), 0.004, 0.04)
def spray(r, dur):
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 2600) * (0.85 + 0.15 * np.sin(2 * np.pi * 28 * t)) * 0.42, 0.015, 0.08)
def rain(dur, seed):
    r = rng(seed); n = ns(dur); y = 0.5 * bp(colored(n, r, 0.4), 900, 7000); t0 = 0.0
    while t0 < dur - 0.03: addm(y, clink(r, r.uniform(1800, 5000), 0.015, 0.7) * r.uniform(0.05, 0.25), t0); t0 += r.uniform(0.005, 0.022)
    return st(y)
def growl(r, dur=0.8):  # an empty stomach
    t = tt(dur); f = 62 + 26 * np.sin(2 * np.pi * 2.3 * t) + 12 * np.sin(2 * np.pi * 7 * t); return fades(lp(np.sign(np.sin(phase(f))) * (0.6 + 0.4 * np.sin(2 * np.pi * 19 * t)), 520) * 0.6, 0.05, 0.12)
def shake(r):
    t = tt(0.07); return fades(bp(r.standard_normal(len(t)), 2500, 9000) * np.exp(-t / 0.02) * 0.8, 0.002, 0.02)
def zap(r, dur=0.22):
    t = tt(dur); f = np.geomspace(1700, 380, len(t)); return fades((np.sin(phase(f)) + 0.5 * np.sign(np.sin(phase(f * 0.5)))) * np.exp(-t / 0.08) * 0.35, 0.002, 0.03)
def hum(dur, f=110):
    t = tt(dur); return fades((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 1.5 * f * t + np.sin(2 * np.pi * 3 * t)) + 0.3 * np.sin(2 * np.pi * 4 * f * t)) * 0.3, 0.15, 0.3)
def horn(r, f0, n):  # wordless squabble: a muted paper horn, one blat per syllable (clearly an instrument)
    y = np.zeros(ns(0.17 * n + 0.1))
    for k in range(n):
        t = tt(0.13); f = f0 * r.uniform(0.85, 1.3) * np.interp(t, [0, 0.03, 0.13], [0.9, 1.08, 0.92]); x = np.sign(np.sin(phase(f))) * 0.5 + np.sin(phase(f)) * 0.5
        addm(y, fades(bp(x, 420, 1900) * np.interp(t, [0, 0.02, 0.1, 0.13], [0, 1, 0.8, 0]), 0.004, 0.02), 0.17 * k)
    return y
def click(r, f=1500):
    y = np.zeros(ns(0.2)); addm(y, clink(r, f, 0.05, 0.8) * 0.8, 0); addm(y, clink(r, f * 0.7, 0.05, 0.6) * 0.5, 0.05); return y
def slap(r):
    t = tt(0.25); return fades((lp(r.standard_normal(len(t)), 2500) * np.exp(-t / 0.02) * 1.2 + np.sin(phase(np.full(len(t), 140))) * np.exp(-t / 0.05)) * 0.8, 0.001, 0.04)
def room(dur, seed, f=300):
    r = rng(seed); return st(lp(colored(ns(dur), r, 1.2), f) * 0.5)

# ---------------------------------------------------------------- SFX stem
sfx = np.zeros((2, N)); R = rng(51)
def put(x, t, g_db=0.0, p=0.0, name=None):
    x = np.asarray(x, float)
    place(sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)
def bed(x, a, b, g_db, fin=0.15, fout=0.15, name=None):
    x = st(x)[:, : ns(fr(b) - fr(a))]
    n = x.shape[1]; e = np.ones(n); fi, fo = min(ns(fin), n // 2), min(ns(fout), n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[n - fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
    if name: cue(fr(a), name)
D = lambda a, b: fr(b - a) + 0.5

D = lambda a, b: fr(b - a) + 0.3
# ---- a quiet lab room all the way through (the same seed at both ends keeps the loop seam clean) ----
bed(room(DUR + 0.5, 60), 0, TOTAL, -30, 0.0, 0.0, "room tone")
for c in CUTS: put(whoosh(0.3, rng(c), 0.2, 400, 2200), fr(c) - 0.15, -26, 0.25 * ((c % 3) - 1))
# L1 / L2 the drop, the cheeks, blue
put(whoosh(0.7, rng(100), 0.3, 250, 1600), 0.0, -18, 0.0, "he comes down (whoosh)")
put(thump(95), fr(K["LAND"]), -8, 0.0, "thump: feet on the rock"); put(popp(380), fr(K["RELEASE"]), -15, 0.1, "the fingers let go")
put(squeak(420, 980, 1.0), fr(F["turns"]) - 0.1, -21, 0.0, "cheeks: a straining squeak"); put(boing(rng(101), 240, 0.35), fr(F["look"]), -18, 0.0, "boing: the look")
# L3 the can
put(spray(rng(110), fr(K["SPRAY"][1] - K["SPRAY"][0])), fr(K["SPRAY"][0]), -17, 0.3, "PSSSH: the AIR can")
put(whoosh(1.0, rng(111), 0.45, 150, 2600, tail=0.4), fr(K["AIR0"]), -12, 0.0, "the sky inflates"); put(glock(m2f(91), 0.5, R, 0.9), fr(F["sky"]), -15, 0.2, "ding: sky")
# L4 relief; roast and freeze
put(whoosh(0.7, rng(120), 0.2, 250, 1500, tail=0.3), fr(F["breathes"]), -17, 0.0, "he breathes out")
put(hiss(rng(121), 1.6, 2500), fr(F["roasts"]) - 0.1, -19, -0.4, "sizzle (left)"); put(crackle(rng(122), 0.9, 30, 900, 2600), fr(F["roasts"]), -19, -0.4)
put(crackle(rng(123), 1.0, 45), fr(F["freezes"]) - 0.25, -15, 0.4, "frost crackle (right)")
# L5 the flick, the whirl, day and night
put(click(rng(130), 900), fr(K["FLICK"]), -8, 0.3, "FLICK"); put(whoosh(1.4, rng(131), 0.15, 300, 3000, tail=0.6), fr(K["FLICK"]), -13, 0.0, "the rock whirls")
for k in range(9): put(thump(150, 0.08), fr(K["FLICK"]) + 0.1 + 0.15 * k * (1 + 0.04 * k), -19, 0.2 * (-1) ** k, "running feet" if k == 0 else None)
put(glock(m2f(88), 0.4, R, 0.8), fr(F["day"]), -18, -0.2, "day"); put(glock(m2f(76), 0.45, R, 1.0), fr(F["night5"]), -17, 0.2, "night")
# L6 the jug
put(pour(rng(140), fr(K["POUR"][1] - K["POUR"][0])), fr(K["POUR"][0]) + 0.1, -13, 0.2, "the WATER jug pours"); put(glock(m2f(93), 0.5, R, 0.9), fr(F["ocean"]), -15, 0.2, "ding: ocean")
# L7 the sip, the spit
for k in range(3): put(gulp(rng(150 + k)), fr(F["sip"]) - 0.3 + 0.2 * k, -13, 0.0, "gulp, gulp, gulp" if k == 0 else None)
put(spray(rng(155), 0.4), fr(F["spits"]) - 0.02, -10, 0.2, "PFFT: the spit"); put(bubbles(rng(156), 0.6, 26, 700, 1500), fr(F["spits"]) + 0.2, -17, 0.4, "drops patter")
put(boing(rng(157), 200, 0.35), fr(F["salty"]), -18, 0.0, "boing: salty")
# L8 droplets up, salt, rain
for k in range(14): put(popp(500 + 45 * k, 0.07), fr(K["RISE"][0]) + 0.1 + 0.115 * k, -20, 0.3 * (-1) ** k, "droplets lift off (rising pops)" if k == 0 else None)
put(hum(fr(K["RISE"][1] - K["RISE"][0]), 98), fr(K["RISE"][0]), -25, -0.3, "the SUN lamp hums")
for k in range(8): put(clink(rng(160 + k), 3200 + 260 * k, 0.06, 1.2), fr(F["leave"]) + 0.08 * k, -18, 0.0, "salt crystals tinkle" if k == 0 else None)
bed(rain(D(K["RAIN0"], K["RAIN1"] + 6), 170), K["RAIN0"], K["RAIN1"] + 4, -15, 0.15, 0.35, "rain"); put(glock(m2f(95), 0.5, R, 0.9), fr(F["rain"]), -15, 0.2, "ding: rain")
# L9 stomach, seeds, trees, apple
put(growl(rng(180), 0.95), fr(F["stomach"]), -10, 0.1, "his stomach growls")
for k in range(9): put(shake(rng(181 + k)), fr(K["SEED"][0]) + 0.085 * k, -13, 0.2, "the SEEDS shaker" if k == 0 else None)
for k in range(16): put(popp(300 + 34 * (k % 8) + 12 * k, 0.09), fr(K["GROW0"] + 6) + 0.1 * k, -17 + (k % 3), 0.5 * np.sin(k * 2.1), "trees pop up" if k == 0 else None)
for k in range(2): put(crackle(rng(200 + k), 0.12, 90, 1200, 3200), fr(F["snacks"] + 6 + 7 * k), -11, 0.0, "apple crunch" if k == 0 else None)
bed(st(bird_chirps(D(F["fresh"], SEG[9]), rng(205), 0.9)) + st(breeze(D(F["fresh"], SEG[9]), rng(206), 0.6)), F["fresh"], SEG[9], -21, 0.2, 0.15, "birds, a breeze"); put(glock(m2f(96), 0.5, R, 0.9), fr(F["forest"]), -15, 0.2, "ding: forest")
# L10 rays, the cut, iron, melt, shield
for k in range(7): put(zap(rng(210 + k)), fr(K["RAYS0"]) + 0.12 + 0.27 * k, -15, -0.35 + 0.05 * k, "the SUN's rays: zap" if k == 0 else None)
put(whoosh(0.4, rng(220), 0.1, 500, 4000), fr(K["CUT0"]) - 0.1, -13, 0.0, "the planet opens")
put(thump(62, 0.4), fr(K["BALLIN"]), -5, 0.0, "CLUNK: the iron ball drops in"); put(clink(rng(221), 520, 0.5, 0.5), fr(K["BALLIN"]), -12, 0.0)
put(bubbles(rng(222), fr(K["CUT1"] - F["iron"]) + 0.3, 16, 90, 260), fr(F["iron"]), -11, 0.0, "molten iron glugs"); put(hiss(rng(223), 0.9, 2000), fr(F["iron"]) - 0.05, -20, 0.0)
put(hum(fr(SEG[10] - K["FIELD0"]), 132), fr(K["FIELD0"]), -17, 0.0, "the shield hums up"); put(whoosh(0.8, rng(224), 0.35, 300, 5000, tail=0.4), fr(K["FIELD0"]), -13, 0.0)
for k in range(4): put(clink(rng(225 + k), 1900 + 300 * k, 0.25, 1.0), fr(K["FIELD0"]) + 0.35 + 0.24 * k, -15, -0.3, "rays ping off the shield" if k == 0 else None)
# L11 dark, the Moon, the click
bed(room(D(SHOT[2], SHOT[3]), 61, 500), SHOT[2], SHOT[3], -24, 0.1, 0.2); put(click(rng(230), 700), fr(SHOT[2]) + 0.02, -12, -0.2, "lights out")
put(crackle(rng(231), 0.9, 22, 1500, 2300), fr(SHOT[2]) + 0.25, -18, 0.0, "teeth chatter"); put(whoosh(0.6, rng(232), 0.3, 300, 1500), fr(K["HANG0"]), -17, 0.2, "the Moon comes down")
put(click(rng(233), 1600), fr(K["CLICK"]), -7, 0.2, "CLICK: the night light")
for k, n in enumerate((84, 88, 91, 96)): put(glock(m2f(n), 0.4, R, 1.2), fr(K["CLICK"]) + 0.07 * k, -16, 0.2, "glow" if k == 0 else None)
# L12 the sigh (air, no voice)
put(whoosh(0.9, rng(240), 0.2, 180, 900, tail=0.5), fr(F["sighing"]) - 0.1, -15, 0.0, "a long sigh of air")
# L13 the second human, the squabble on paper horns
put(whoosh(0.6, rng(250), 0.3, 250, 1600), fr(K["SECOND0"]), -17, 0.2, "the second human comes down"); put(thump(105), fr(K["SECOND1"]), -9, 0.2, "thump")
put(horn(rng(251), 330, 5), fr(K["ARGUE0"]) + 0.1, -18, -0.35, "squabble: low paper horn"); put(horn(rng(252), 520, 5), fr(K["ARGUE0"]) + 0.55, -18, 0.35, "squabble: high paper horn")
put(horn(rng(253), 340, 4), fr(F["arguing"]) + 0.25, -19, -0.35); put(horn(rng(254), 540, 4), fr(F["arguing"]) + 0.5, -19, 0.35); put(glock(m2f(93), 0.4, R, 0.9), fr(F["happy"]), -16, 0.1, "ding: happy")
# L14 EARTH
put(slap(rng(260)), fr(K["SLAP"]), -6, 0.1, "SLAP: the EARTH plate"); put(cymbal(0.5, R, 1.4, 0.7), fr(K["SLAP"]), -17, 0)
# L15 the wave
for k in range(4): put(popp(620 + 60 * (k % 2), 0.06), fr(F["waves"]) + 0.14 * k, -20, 0.3, "finger wave" if k == 0 else None)
# L16 the dome, the keeper, the sign, the finger
put(whoosh(0.8, rng(270), 0.4, 300, 1800), fr(K["DOME0"]), -15, 0.0, "the dome comes down"); put(clink(rng(271), 1250, 0.9, 1.0), fr(K["DOME1"]), -8, 0.0, "CLINK: glass on brass"); put(thump(80), fr(K["DOME1"]), -10, 0.0)
put(boing(rng(272), 150, 0.45), fr(K["PEEK0"]) + 0.15, -17, 0.0, "the keeper pops up behind the rack"); put(slap(rng(273)), fr(F["rule"]), -12, 0.4, "the sign snaps in")
put(squeak(700, 520, 0.3, 0.2), fr(K["FINGER1"]) - 0.1, -20, 0.3, "the finger stops just short")
# L17 shh (air), the rock, the next human
put(hiss(rng(280), 0.55, 2400), fr(F["stay"]), -16, 0.0, "shh (air)"); put(whoosh(0.8, rng(281), 0.4, 200, 1500), fr(K["ROCK0"]), -15, 0.0, "another rock comes down"); put(thump(70, 0.35), fr(K["ROCK0"] + 26), -7, 0.0, "CLONK: it lands on the stand")

# ---------------------------------------------------------------- music (112 bpm)
BPM = 112; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(87)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
LAB = dict(root=55, bass=[0, 7, 12, 7, -3, 4, 9, 4, -7, 0, 5, 0, -5, 2, 7, 2],
           stabs=[(0.5, [67, 71, 74]), (1.5, [67, 71, 74]), (2.5, [67, 71, 76]), (3.5, [67, 71, 76]), (4.5, [67, 72, 76]), (5.5, [67, 72, 76]), (6.5, [66, 69, 74]), (7.5, [66, 69, 74])],
           hook=[(0, 79), (0.5, 83), (1, 86), (2, 83), (2.5, 81), (3, 79), (4, 84), (4.5, 83), (5, 81), (6, 78), (7, 74)])
GLOW = dict(root=48, bass=[0, 7, 12, 7, 5, 12, 9, 5, 7, 14, 11, 7, 0, 7, 4, 7],
            stabs=[(0.5, [72, 76, 79]), (1.5, [72, 76, 79]), (2.5, [72, 77, 81]), (3.5, [72, 77, 81]), (4.5, [71, 74, 79]), (5.5, [71, 74, 79]), (6.5, [72, 76, 79]), (7.5, [72, 76, 79])],
            hook=[(0, 79), (0.5, 84), (1, 88), (2, 86), (2.5, 84), (3, 81), (4, 83), (4.5, 86), (5, 83), (6, 84), (7, 79)])
HUSH = dict(root=52, bass=[0, 7, 12, 7, 0, 7, 12, 7, -2, 5, 10, 5, -2, 5, 10, 5], stabs=[(1.5, [71, 76, 79]), (5.5, [69, 74, 78])], hook=[(0, 83), (1.5, 79), (3, 76), (4, 81), (5.5, 78), (7, 74)])
def section(t0, t1, k, bass=True, chords=True, brushes=True, mel=False, vel=1.0, beat=BEAT, mel_fn="musicbox"):
    b = t0
    while b < t1 - 0.05:
        for i, s in enumerate(k["bass"]):
            x = b + i * beat / 2
            if bass and x < t1: mput(pluck(m2f(k["root"] - 12 + s), 0.7 * vel, MR, 0.4, 0.5), x, 1.0, -0.15)
        if chords:
            for off, notes in k["stabs"]:
                if b + off * beat < t1:
                    for nn in notes: mput(vibes(m2f(nn), 0.2 * vel, MR, 0.4, damp=0.14), b + off * beat, 1.0, 0.25)
        if brushes:
            for j in range(8):
                if b + j * beat < t1: mput(brush(0.17 * vel * (1.2 if j % 2 else 0.8), MR, 0.3, swish=(j % 2 == 1)), b + j * beat, 1.0, 0.05)
        if mel:
            for off, nn in k["hook"]:
                if b + off * beat < t1:
                    x = musicbox(m2f(nn), 0.3 * vel, MR, 1.0) if mel_fn == "musicbox" else glock(m2f(nn), 0.2 * vel, MR, 0.8) if mel_fn == "glock" else pluck(m2f(nn), 0.32 * vel, MR, 0.7, 0.85)
                    mput(x, b + off * beat, 1.0, 0.35)
        b += 8 * beat
def hit(t, notes=(53, 57, 60, 65), lo=29, g=1.0):
    mput(timpani(m2f(lo), 0.9 * g, MR, 1.8), t)
    for n in notes: mput(vibes(m2f(n), 0.45 * g, MR, 1.4), t, 1.0, 0.2)
hit(0.0, (55, 59, 62, 67), 31, 0.85)
L = lambda i: fr(SEG[i])
section(0.0, L(2), LAB, chords=False, brushes=True, mel=True, vel=0.8, mel_fn="pluck")          # bare rock: plucks only
section(L(2), L(5), LAB, brushes=True, mel=True, vel=0.8, mel_fn="pluck")                      # the sky: chords come in
hit(fr(F["sky"]), (59, 62, 67, 71), 31, 0.45)
section(L(5), L(8), LAB, mel=True, vel=0.85, mel_fn="musicbox")                                # water: the music box
section(L(8), L(9), LAB, mel=True, vel=0.9, mel_fn="glock")                                    # the forest: bells
section(L(9), fr(K["CUT0"]), HUSH, mel=False, vel=0.75); section(fr(K["CUT0"]), fr(K["FIELD0"]), HUSH, chords=False, mel=True, vel=0.7, mel_fn="pluck")
hit(fr(K["FIELD0"]), (60, 64, 67, 72), 36, 0.7); section(fr(K["FIELD0"]), fr(SHOT[2]), GLOW, mel=True, vel=0.85, mel_fn="glock")
mput(pad([m2f(n) for n in (64, 67, 71, 76)], fr(SHOT[3] - SHOT[2]) + 0.4, 0.2, MR, 0.2, 0.4, warm=1500), fr(SHOT[2]))                 # night
section(fr(SHOT[2]), fr(SHOT[3]), HUSH, bass=False, chords=False, brushes=False, mel=True, vel=0.6, mel_fn="musicbox")
section(fr(SHOT[3]), L(12), HUSH, chords=True, brushes=False, mel=True, vel=0.65, mel_fn="musicbox")                                  # he sighs
section(L(12), L(13), LAB, mel=True, vel=0.9, mel_fn="pluck")                                  # the second human
hit(fr(K["SLAP"]), (60, 64, 67, 72), 36, 0.95); section(L(13), L(16), GLOW, mel=True, vel=0.92, mel_fn="glock")                       # EARTH, the collection
section(L(16), fr(F["stay"]), HUSH, chords=False, brushes=False, mel=True, vel=0.7, mel_fn="musicbox")                                # anyone there?
mput(pad([m2f(n) for n in (64, 69, 71, 76)], fr(F["grab"] - F["stay"]) + 0.2, 0.18, MR, 0.1, 0.2, warm=1400), fr(F["stay"]))        # shh
section(fr(F["grab"]), DUR, LAB, chords=False, mel=True, vel=0.8, mel_fn="pluck")             # back to plucks: the loop
for k, n in enumerate([74, 76, 78]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.55, DUR - 0.03, 0.1, 0.55, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + plucky lab groove (bare rock: plucks only)"); cue(L(2), "chords join (sky)"); cue(L(5), "music box joins (water)"); cue(L(8), "bells (forest)")
cue(L(9), "tense (sun)"); cue(fr(K["FIELD0"]), "bright lift (shield)"); cue(fr(SHOT[2]), "hush (night)"); cue(L(12), "groove back (second human)"); cue(L(13), "full bright lift (EARTH, the collection)")
cue(L(16), "hush (anyone there?)"); cue(fr(F["grab"]), "plucks only: back to the start"); cue(DUR - 1.5 * BEAT, "pickup D-E-F# into the loop's downbeat")

key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]
sfx *= dbg(-3.0 * key)[None, :]

# ---------------------------------------------------------------- mix (music and SFX well under the voice), -14 LUFS
vl = integrated(voice)
mus *= dbg((vl - 11.0) - integrated(mus))
sfx *= dbg((vl - 8.0) - integrated(sfx))
mix = voice + mus + sfx
tail = ns(0.006); mix[:, N - tail:] *= np.linspace(1, 0.4, tail)[None, :]   # the cut lands on the loop; just no click
g = dbg(-14.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max(0)
lim = dbg(-1.2); gain = np.minimum(1, lim / np.maximum(pk, 1e-9))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004))
mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# How to Keep a Human Alive - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"friends,\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
