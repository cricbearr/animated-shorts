# Sound for "This Animal Literally Poops CUBES": voice (gain only) + an original bouncy pizzicato/marimba score ducked
# under the speech + synthesized SFX (our own "pickup" pops for every cube, plops, padding feet, gut gurgles and
# squelches, a rubbery stretch, factory clanks, a rolling ball, booms, birds and breeze). The music drops out for the
# dramatic pause before "stackable" and slams back in on it. All times come from video/src/videos/wombat/story.ts
# (30 fps). Master -15 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak
from instruments import pluck, vibes, glock, brush, timpani, pad, triangle, m2f, cymbal, snare
from sfx_gen import whoosh, bird_chirps, crickets, breeze, bubbles

FPS, TOTAL = 30, 2032
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
# picture beats (frames) -- mirror of story.ts SHOTS / F
SHOT = {1: 0, 2: 137, 3: 296, 4: 433, 5: 661, 6: 797, 7: 1180, 8: 1364, 9: 1504, 10: 1616, 11: 1738, 12: 1786, 13: 1943, 14: TOTAL}
CUTS = [58, 212, 296, 433, 524, 579, 661, 728, 901, 1012, 1250, 1364, 1418, 1474, 1504, 1616, 1943]
F = dict(geometry=109, flash=137, walk0=140, walkEnd=192, pops=[232, 244, 255, 265], float0=300, drop=403, how=514, butt=566, xray=579,
         weird=703, sciShock=752, stretch=935, stiffer=992, squeeze=1099, cubes=1152, dept0=1250, dept=1330, mark=1462, terr=1474,
         ball=1508, rollOff=1548, cubeOn=1556, easily=1592, pause=1690, stack=1738, gold=1786, factory=1886, lastPop=1996, black=2014)
TERR_N = 10  # territory cubes, one every 3 f from terr + 4
cues = []
def cue(t, name): cues.append((t, name))

# ---------------------------------------------------------------- voice
v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
v = v.mean(0)
v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX generators
def pickup(r, f0=620, f1=1500, dur=0.16, bright=1.0):
    """our own 'item pickup' pop: a fast upward blip (sine + soft square), a second higher blip, a sparkle tail"""
    out = np.zeros(ns(dur + 0.25))
    for k, (a, b, d, g) in enumerate([(f0, f1, 0.055, 1.0), (f1 * 0.9, f1 * 1.5, 0.05, 0.7)]):
        t = tt(d); f = a * (b / a) ** (t / d)
        y = 0.7 * np.sin(phase(f)) + 0.3 * bright * np.tanh(3 * np.sin(phase(f)))
        y *= np.exp(-t / (d * 0.6)) * g
        i = ns(k * 0.045); out[i:i + len(y)] += fades(y, 0.002, 0.01)
    sp = glock(m2f(100 + r.integers(0, 4)), 0.25, r, 0.35)
    i = ns(0.07); out[i:i + len(sp)] += 0.35 * sp[:len(out) - i]
    return lp(out, 9000)

def plop(r, f0=170, f1=80, dur=0.22, wet=0.4):
    t = tt(dur); f = f1 + (f0 - f1) * np.exp(-t / 0.03)
    y = np.sin(phase(f)) * np.exp(-t / 0.06) + wet * bp(r.standard_normal(len(t)), 300, 1800) * np.exp(-t / 0.015)
    return fades(np.tanh(1.5 * y), 0.001, 0.03)

def thunk(r):  # cube on stone / wood: drier, clickier
    t = tt(0.12); y = np.sin(phase(np.full(len(t), 240.0))) * np.exp(-t / 0.025) + 0.6 * bp(r.standard_normal(len(t)), 1200, 5000) * np.exp(-t / 0.006)
    return fades(y, 0.0005, 0.02)

def pad_step(r):
    t = tt(0.09); y = lp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.02) + 0.3 * np.sin(phase(np.full(len(t), 90.0))) * np.exp(-t / 0.03)
    return fades(y, 0.001, 0.02)

def boom(r, f0=82, f1=38, dur=1.1):
    t = tt(dur); f = f1 + (f0 - f1) * np.exp(-t / 0.18)
    y = np.sin(phase(f)) * np.exp(-t / 0.42)
    y = np.tanh(2.2 * y) * 0.8 + 0.3 * lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.02)
    return fades(y, 0.001, 0.2)

def squelch(r, dur=0.45):
    t = tt(dur); f = 120 + 260 * np.sin(np.pi * t / dur) ** 2
    y = np.sin(phase(f)) * np.sin(np.pi * t / dur) ** 0.6 * (1 + 0.6 * np.sin(2 * np.pi * 23 * t))
    y = lp(y, 900) + 0.4 * bubbles(dur, r, 26, 200, 1200)
    return fades(y, 0.01, 0.06)

def stretch(r, dur=0.9):  # rubbery balloon stretch: slow rising, wobbling squeak
    t = tt(dur); f = 220 * (1 + 0.8 * t / dur) * (1 + 0.03 * np.sin(2 * np.pi * 9 * t))
    y = np.sign(np.sin(phase(f))) * 0.3 + np.sin(phase(f)) * 0.7
    y = bp(y, 300, 2500) * np.interp(t, [0, 0.1, dur * 0.8, dur], [0, 1, 0.8, 0]) + 0.3 * squelch(r, dur)[:len(t)]
    return fades(y, 0.01, 0.05)

def boing(r, f=180, dur=0.6):
    t = tt(dur); y = np.sin(phase(f * (1 + 0.25 * np.exp(-t / 0.1) * np.sin(2 * np.pi * 14 * t)))) * np.exp(-t / 0.2)
    return fades(y, 0.002, 0.05)

def clank(r, f=900):
    t = tt(0.25); y = sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t / (0.06 / m)) for m in (1.0, 2.76, 5.4)) + 0.4 * bp(r.standard_normal(len(t)), 2000, 7000) * np.exp(-t / 0.005)
    return fades(y * 0.4, 0.0005, 0.03)

def whir(r, dur, f0=140):
    t = tt(dur); f = f0 * (1 + 0.1 * np.sin(2 * np.pi * 0.7 * t))
    y = 0.5 * np.sin(phase(f)) + 0.25 * np.sin(phase(2 * f)) + 0.15 * bp(r.standard_normal(len(t)), 1500, 3500)
    return fades(y * np.interp(t, [0, 0.2, dur - 0.2, dur], [0, 1, 1, 0]), 0.01, 0.05)

def scratch(r, dur):  # pencil / ruler scratching in the geometry department
    t = tt(dur); env = (0.5 + 0.5 * np.sin(2 * np.pi * 3.5 * t)) ** 2
    return hp(bp(r.standard_normal(len(t)), 2500, 8000) * env, 2000) * 0.5

def roll(r, dur):
    t = tt(dur); y = lp(colored(len(t), r, 1.0), 260) * (1 + 0.5 * np.sin(2 * np.pi * 7 * t))
    return fades(y * np.interp(t, [0, 0.1, dur * 0.7, dur], [0, 1, 0.8, 0]), 0.02, 0.1)

def ding(r):
    y = np.zeros(ns(1.7))
    for x, g in [(glock(m2f(96), 0.9, r, 1.6), 1.0), (glock(m2f(103), 0.6, r, 1.2), 0.5), (triangle(0.5, r, 1.4, 2640.0), 0.6)]:
        y[: len(x)] += g * x[: len(y)]
    return y

def sweat_strain(r, dur):  # a muffled, quivering "nnngh" bed: low buzzing hum, not a voice
    t = tt(dur); f = 95 * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    y = lp(np.tanh(3 * np.sin(phase(f))), 600) * np.interp(t, [0, 0.3, dur - 0.2, dur], [0, 1, 1, 0]) * (1 + 0.3 * np.sin(2 * np.pi * 9 * t))
    return fades(y, 0.02, 0.1)

# ---------------------------------------------------------------- SFX stem
sfx = np.zeros((2, N)); R = rng(7)
def put(x, t, g_db=0.0, p=0.0, name=None):
    x = np.asarray(x, float)
    place(sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)
def bed(x, a, b, g_db, fin=0.25, fout=0.25):
    x = st(x)[:, : ns(fr(b) - fr(a))]
    n = x.shape[1]; e = np.ones(n); fi, fo = ns(fin), ns(fout); e[:fi] = np.linspace(0, 1, fi); e[-fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
def bush(a, b, seed, birds=0.7):
    d = fr(b - a) + 1
    return breeze(d, rng(seed), 0.6, 0.15, 900) + st(0.25 * bird_chirps(d, rng(seed + 1), birds))
# ambience beds
bed(bush(0, SHOT[6], 1), 0, SHOT[6], -16)
gut = st(lp(colored(ns(fr(SHOT[7] - SHOT[6]) + 1), rng(3), 1.6), 220)) * 0.9 + st(0.5 * bubbles(fr(SHOT[7] - SHOT[6]) + 1, rng(4), 3.0, 150, 900))
bed(gut, SHOT[6], SHOT[7], -14, 0.15, 0.15); cue(fr(SHOT[6]), "gut rumble + gurgles")
bed(st(lp(colored(ns(fr(F["dept0"] - SHOT[7]) + 1), rng(5), 1.0), 400)) * 0.5, SHOT[7], F["dept0"], -24)  # room tone
bed(bush(F["dept0"], SHOT[12], 6), F["dept0"], SHOT[12], -16)
bed(st(crickets(fr(TOTAL - SHOT[12]) + 1, rng(8), 4)) * 0.5 + breeze(fr(TOTAL - SHOT[12]) + 1, rng(9), 0.4, 0.1, 600), SHOT[12], TOTAL, -19)

for c in CUTS: put(whoosh(0.4, rng(c), 0.2, 400, 2200), fr(c) - 0.2, -19, 0.2 * ((c % 3) - 1), f"cut whoosh {c}")
# 1: strain, the cube on the rock, flash
put(sweat_strain(R, fr(58) - 0.1), 0.1, -15, 0, "strain hum")
put(pickup(rng(10), 520, 1300), fr(F["geometry"]) - 0.02, -9, 0.1, "pickup: geometry")
put(boom(R, 70, 36, 0.9), fr(F["geometry"]), -14, 0)
put(whoosh(0.5, R, 0.05, 900, 4000, tail=0.3), fr(F["flash"]) - 0.04, -10, 0, "flash"); put(glock(m2f(91), 0.6, R, 0.6), fr(F["flash"]), -14, 0.2)
# 2: padding out of the burrow, then the cube pops (pickup + plop on landing)
t = fr(F["walk0"]) + 0.1
while t < fr(F["walkEnd"]): put(pad_step(rng(int(t * 100))), t, -16, 0.1); t += 1 / 4.4
cue(fr(F["walk0"]), "padding feet")
for i, p0 in enumerate(F["pops"]):
    put(pickup(rng(20 + i), 600 + 60 * i, 1400 + 120 * i), fr(p0) - 0.01, -8, -0.2, f"pickup pop {i + 1}")
    put(plop(rng(30 + i)), fr(p0 + 7), -12, -0.2)
# 3: the floating cube appears, drops
put(pickup(rng(40), 700, 1700), fr(F["float0"]), -11, 0.25, "pickup: floating cube")
put(thunk(R), fr(F["drop"] + 7), -8, 0.2, "cube lands"); put(boom(R, 60, 34, 0.7), fr(F["drop"] + 7), -16, 0)
# 4: how? / butt / factory
put(timpani(m2f(40), 0.7, R, 1.2), fr(F["how"]), -15, 0, "timpani: how")
put(boing(R, 150), fr(F["butt"]), -11, 0, "boing: butt")
put(whir(R, fr(SHOT[5] - F["xray"]) + 0.1), fr(F["xray"]), -19, 0.1, "factory whir")
for k in range(9): put(clank(rng(50 + k), 780 if k % 2 else 1040), fr(F["xray"]) + 0.25 + k * 0.29, -17, 0.2 * ((k % 3) - 1))
# 5: weird, scientist gasp sting
put(whoosh(0.7, R, 0.5, 300, 1500, tail=0.2), fr(F["weird"]) - 0.4, -15, 0, "weird swell")
put(vibes(m2f(80), 0.5, R, 1.0), fr(F["sciShock"]), -14, 0.3, "scientist shock")
# 6: gut squelches, the stretch, stiff boings, the squeeze, the cube
put(squelch(R), fr(SHOT[6]) + 0.1, -14, 0, "squelch in")
put(stretch(R, 1.6), fr(F["stretch"]) - 0.05, -10, 0, "rubbery stretch")
for k in range(3): put(boing(rng(60 + k), 240 + 30 * k, 0.4), fr(F["stiffer"]) + k * 0.18, -15, 0.2 * (k - 1), "stiff boings" if k == 0 else None)
for k in range(4): put(squelch(rng(70 + k), 0.4), fr(F["squeeze"] - 40) + k * 0.42, -13, 0.15 * (k - 1.5), "squeeze squelches" if k == 0 else None)
put(pickup(rng(80), 520, 1300), fr(F["cubes"]) - 0.01, -8, 0, "pickup: cube formed"); put(boom(R, 70, 36, 0.9), fr(F["cubes"]), -14, 0)
# 7: room lick, geometry department
for k in range(4): put(hp(bp(rng(90 + k).standard_normal(ns(0.12)), 2000, 6000) * np.exp(-tt(0.12) / 0.04), 1500), fr(1190 + 28 * k), -24, 0.1)
put(scratch(R, fr(SHOT[8] - F["dept0"])), fr(F["dept0"]), -24, 0.1, "pencil scratching")
for k in range(5): put(thunk(rng(100 + k)), fr(F["dept0"]) + 0.3 + k * 0.45, -22, 0.2)
put(timpani(m2f(43), 0.8, R, 1.4), fr(F["dept"]), -13, 0, "timpani: department")
# 8: mark the log, territory pops
put(pickup(rng(110), 650, 1500), fr(F["mark"]), -9, -0.1, "pickup: log"); put(thunk(R), fr(F["mark"] + 1), -14, -0.1)
for k in range(TERR_N): put(pickup(rng(120 + k), 700 + 40 * k, 1500 + 80 * k, 0.12, 0.7), fr(F["terr"] + 4 + 3 * k), -15, 0.6 * np.sin(k * 1.9), "territory pops" if k == 0 else None)
# 9: ball rolls off, cube stays
put(pickup(rng(130), 500, 1000), fr(F["ball"]), -14, 0.0, "ball appears")
put(roll(R, fr(F["rollOff"] + 45 - F["ball"] - 8)), fr(F["ball"] + 8), -9, 0.2, "ball rolling away")
put(plop(rng(131), 140, 70, 0.2, 0.2), fr(F["rollOff"]), -16, 0.4)
put(pickup(rng(132), 600, 1500), fr(F["cubeOn"]), -9, -0.1, "pickup: cube on the slope"); put(thunk(R), fr(F["cubeOn"] + 2), -13, -0.1)
put(ding(R), fr(F["easily"]), -11, 0, "ding: stays put")
# 10-11: the pause, then STACKABLE
put(whoosh(1.5, R, 0.95, 200, 1200, tail=0.05), fr(F["stack"]) - 1.45, -20, 0, "riser into the hit")
put(boom(R, 90, 34, 1.6), fr(F["stack"]), -6, 0, "BOOM: stackable"); put(cymbal(0.8, R, 2.4), fr(F["stack"]), -14, 0)
put(pickup(rng(140), 500, 1200), fr(F["stack"]) + 0.02, -10, 0.15)
# 12-13: factory pops at sunset, the last cube
for c in range(4):
    for k in range(1 + ((c + 5) * 5) % 4):
        put(pickup(rng(150 + c * 7 + k), 650 + 50 * k, 1450 + 100 * k, 0.12, 0.7), fr(F["factory"] + c * 7 + k * 2), -15, 0.4 * (c - 1.5), "factory pops" if c == 0 and k == 0 else None)
put(pickup(rng(170), 560, 1350), fr(F["lastPop"]), -9, -0.1, "pickup: the last cube"); put(plop(rng(171)), fr(F["lastPop"] + 6), -13, -0.1)

# ---------------------------------------------------------------- music: bouncy pizzicato + marimba-ish vibes, C major, 112 bpm
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = np.zeros((2, N + ns(4))); MR = rng(21)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
C2 = 36
bass_line = [0, 7, 12, 7, 5, 9, 12, 9, 7, 11, 14, 11, 0, 7, 4, 7]  # C-G-C-G, F-A-C-A, G-B-D-B, C (eighths, two bars)
stabs = [(0.5, [64, 67, 72]), (1.5, [64, 67, 72]), (2.5, [65, 69, 72]), (3.5, [65, 69, 72]), (4.5, [67, 71, 74]), (5.5, [67, 71, 74]), (6.5, [64, 67, 72]), (7.5, [64, 67, 72])]
hook = [(0, 79), (0.5, 76), (1, 79), (1.5, 81), (2, 79), (3, 76), (4, 77), (4.5, 81), (5, 84), (6, 83), (6.5, 79), (7, 76)]
def section(t0, t1, bass=True, chords=True, brushes=True, mel=False, vel=1.0, pad_ch=None):
    b = t0
    while b < t1 - 0.05:
        for i, s in enumerate(bass_line):
            x = b + i * BEAT / 2
            if bass and x < t1: mput(pluck(m2f(C2 + s), 0.7 * vel, MR, 0.45, 0.4), x, 1.0, -0.15)
        if chords:
            for off, notes in stabs:
                if b + off * BEAT < t1:
                    for nn in notes: mput(vibes(m2f(nn), 0.26 * vel, MR, 0.4, damp=0.14), b + off * BEAT, 1.0, 0.25)
        if brushes:
            for k in range(8):
                if b + k * BEAT < t1: mput(brush(0.22 * vel * (1.2 if k % 2 else 0.8), MR, 0.3, swish=(k % 2 == 1)), b + k * BEAT, 1.0, 0.05)
        if mel:
            for off, nn in hook:
                if b + off * BEAT < t1: mput(glock(m2f(nn), 0.22 * vel, MR, 0.8), b + off * BEAT, 1.0, 0.35)
        b += 2 * BAR
    if pad_ch: mput(pad([m2f(n) for n in pad_ch], t1 - t0, 0.3, MR, 1.0, 1.0), t0)
sting = lambda t, notes=(60, 64, 67, 72): (mput(timpani(m2f(36), 0.9, MR, 1.8), t), [mput(vibes(m2f(n), 0.5, MR, 1.4), t, 1.0, 0.2) for n in notes])
sting(0.05)
section(fr(SHOT[2]) - 0.1, fr(SHOT[6]), mel=True)                                        # meet the wombat .. scientist
section(fr(SHOT[6]), fr(SHOT[7]), chords=False, brushes=False, vel=0.8, pad_ch=[48, 55, 64]) # the gut: bass + pad
sting(fr(F["cubes"]), (60, 67, 72, 76))
section(fr(SHOT[7]), fr(F["pause"]) - 0.25, mel=True, vel=0.95)                           # you, geometry, territory, slope
# (dramatic pause: no music from ~pause to stack)
sting(fr(F["stack"]), (60, 64, 67, 72, 76))
section(fr(F["stack"]), fr(SHOT[12]), vel=1.1)                                            # STACKABLE
section(fr(SHOT[12]), fr(F["black"]), chords=False, brushes=False, mel=True, vel=0.7, pad_ch=[48, 52, 55, 60])  # sunset
mput(vibes(m2f(72), 0.5, MR, 2.0), fr(F["lastPop"]) + 0.3, 1.0, 0.2); mput(glock(m2f(84), 0.5, MR, 1.6), fr(F["lastPop"]) + 0.3, 1.0, 0.3)
mus = mus[:, :N]
# hard stop for the pause (short fade so plucks don't click)
a, b = ns(fr(F["pause"]) - 0.25), ns(fr(F["stack"]) - 0.01)
env = np.ones(N); env[a:a + ns(0.15)] = np.linspace(1, 0, ns(0.15)); env[a + ns(0.15):b] = 0; mus *= env[None, :]
ir = make_ir(1.0, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(fr(F["pause"]) - 0.25, "music cuts out: dramatic pause"); cue(fr(F["stack"]), "music slams back")

# duck the music under the words
key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]

# ---------------------------------------------------------------- mix (standard: music +3 dB vs the old -13 LU bed, SFX -6 dB from the old 0)
vl = integrated(voice)
mus *= dbg((vl - 10.0) - integrated(mus))
sfx *= dbg(-1.0)
mix = voice + mus + sfx
mix[:, ns(fr(F["black"]) + 0.6):] *= np.linspace(1, 0, N - ns(fr(F["black"]) + 0.6))[None, :] ** 2
g = dbg(-15.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max(0)
lim = dbg(-1.2); gain = np.minimum(1, lim / np.maximum(pk, 1e-9))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004))
mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# This Animal Literally Poops CUBES - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
