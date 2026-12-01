# Sound for "This Shrimp Snaps as Hot as the Sun": voice (gain only) + an original score ducked under the speech
# (tense pulse for the cold open, a bouncy marimba/pizzicato theme for the shrimp, a low drone for the slow-mo, a big
# sun chord, a little military snare for WWII, a tuba "womp womp" at the end) + synthesized SFX: the snap, the fish's
# death bloop, sizzles, the slow-mo jet / bubble swell / suck-in, the BANG and shockwave, a record scratch, camera
# whir, sonar pings (garbled at "messed with sonar"), the reef crackle of the colony, the submarine hum, a sun-gun zap
# and a pathetic finger-snap "fft". All times from audio/beats.json (written by ../beats.py from words.json, 30 fps)
# and story.ts (cuts). Master -15 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak
from instruments import pluck, vibes, glock, brush, timpani, pad, triangle, m2f, cymbal, snare, snare_roll, brass
from sfx_gen import whoosh, bubbles

BJ = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL = 30, BJ["TOTAL"]
F = BJ["F"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
# mirror of story.ts SHOTS / K / cuts
SHOT = {1: 0, 2: 165, 3: 262, 4: 432, 5: 691, 6: 828, 7: 985, 8: 1235, 9: 1378, 10: 1500, 11: 1567, 12: 1809, 13: 1931, 14: 2122, 15: 2209, 16: 2315, 17: TOTAL}
K = dict(cut1b=53, cock=30, snap=F["snaps0"] + 1, hit=F["snaps0"] + 2, cut1c=93, cut3b=F["bubble0"], flash=428, thumbIn=F["smaller"] + 3, thumbOut=F["normal"] - 4,
         cut4c=F["normal"], cut4d=F["giant"], cut5b=F["slammed"] - 2, cut6b=F["wasnt"] - 6, cut8b=F["shockwave"], cut11b=F["scientists2"], cut11c=F["shrimpo"],
         replaySnap=1812, cut12b=F["claw3"] - 2, cut13b=F["ww"], cut16b=F["snap"], cut16c=F["properly"], black=TOTAL - 22)
CUTS = [K["cut1b"], K["cut1c"], SHOT[2], K["cut3b"], SHOT[4], F["smaller"], K["cut4c"], K["cut4d"], SHOT[5], K["cut5b"], SHOT[6], K["cut6b"], SHOT[7],
        K["cut8b"], SHOT[11], K["cut11b"], SHOT[12], K["cut12b"], SHOT[13], K["cut13b"], SHOT[14], SHOT[15], SHOT[16], K["cut16b"], K["cut16c"]]
PINGS = [1998, 2030, 2062, 2094, 2126, 2158, 2190]
cues = []
def cue(t, name): cues.append((t, name))

# ---------------------------------------------------------------- voice
v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
v = v.mean(0)
v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX generators
def snapclick(r, big=1.0):
    """the claw snap: a very short hard crack (broadband click + a 2-4 kHz ring) with a little low body"""
    t = tt(0.18)
    y = bp(r.standard_normal(len(t)), 1500, 9000) * np.exp(-t / 0.0025) * 1.4
    y += 0.5 * np.sin(2 * np.pi * 3100 * t) * np.exp(-t / 0.01) + 0.6 * big * np.sin(phase(180 * np.exp(-t / 0.04) + 60)) * np.exp(-t / 0.05)
    return fades(np.tanh(1.6 * y), 0.0003, 0.02)

def bloop(r, f0=900, f1=180, dur=0.45):
    """comic descending 'bloop' (the fish going belly-up)"""
    t = tt(dur); f = f1 + (f0 - f1) * np.exp(-t / (dur * 0.35))
    y = np.sin(phase(f)) * np.exp(-t / (dur * 0.5)) + 0.3 * bubbles(dur, r, 18, 300, 1200)[: len(t)]
    return fades(y, 0.002, 0.05)

def boom(r, f0=82, f1=34, dur=1.4):
    t = tt(dur); f = f1 + (f0 - f1) * np.exp(-t / 0.18)
    y = np.sin(phase(f)) * np.exp(-t / 0.5)
    y = np.tanh(2.2 * y) * 0.8 + 0.35 * lp(r.standard_normal(len(t)), 400) * np.exp(-t / 0.03)
    return fades(y, 0.001, 0.25)

def bang(r):
    """the bubble collapse: crack + boom + a muffled underwater roar and a high ring"""
    t = tt(3.0)
    crack = bp(r.standard_normal(len(t)), 800, 12000) * np.exp(-t / 0.006) * 1.6
    roar = lp(colored(len(t), r, 1.2), 900) * np.exp(-t / 0.7) * 0.7
    ring = 0.15 * np.sin(2 * np.pi * 2650 * t) * np.exp(-t / 0.5)
    y = crack + roar + ring
    y[: ns(1.4)] += boom(r, 95, 30, 1.4)
    return fades(np.tanh(1.3 * y), 0.0005, 0.6)

def sizzle(r, dur):
    t = tt(dur); env = np.interp(t, [0, 0.3, dur - 0.2, dur], [0, 1, 1, 0])
    crackle = np.zeros(len(t))
    for _ in range(int(60 * dur)):
        i = r.integers(0, len(t) - 400); crackle[i:i + 400] += r.uniform(0.2, 1) * np.exp(-np.arange(400) / 40) * r.standard_normal(400)
    return fades(hp(bp(r.standard_normal(len(t)), 3000, 11000), 2500) * 0.25 * env + 0.6 * hp(crackle, 1500) * env, 0.02, 0.1)

def riser(r, dur, f0=200, f1=1800, noise=0.6):
    t = tt(dur); f = f0 * (f1 / f0) ** (t / dur)
    y = 0.4 * np.sin(phase(f)) + noise * bp(r.standard_normal(len(t)), 600, 6000) * (t / dur) ** 2
    return fades(y * (t / dur) ** 1.5, 0.05, 0.02)

def suck(r, dur):
    """reversed swell into the bang: noise + falling-then-rising tone that ends abruptly"""
    t = tt(dur); y = bp(r.standard_normal(len(t)), 300, 4000) * (t / dur) ** 3 + 0.5 * np.sin(phase(120 + 900 * (t / dur) ** 3)) * (t / dur) ** 2
    return fades(y, 0.05, 0.004)

def swell(r, dur, f0=110, f1=320):
    """the bubble ripping open: a rising watery 'blooop'"""
    t = tt(dur); f = f0 + (f1 - f0) * (t / dur) ** 0.6
    y = np.sin(phase(f * (1 + 0.04 * np.sin(2 * np.pi * 7 * t)))) * np.sin(np.pi * np.minimum(1, t / dur * 1.15)) + 0.3 * bubbles(dur, r, 30, 200, 900)[: len(t)]
    return fades(lp(y, 1500), 0.01, 0.1)

def jet(r, dur):
    t = tt(dur); f_c = 400 + 3500 * (t / dur)
    y = np.zeros(len(t)); seg = ns(0.05)
    nz = r.standard_normal(len(t))
    for i in range(0, len(t), seg):
        fc = f_c[min(i, len(t) - 1)]; y[i:i + seg] = bp(nz[max(0, i - 2000):i + seg], fc * 0.6, fc * 1.4)[-len(y[i:i + seg]):]
    return fades(y * np.interp(t, [0, 0.1, dur * 0.8, dur], [0, 1, 1, 0]), 0.02, 0.1)

def scratch(r):
    """record scratch: a noisy pitch zig-zag"""
    t = tt(0.55); f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3.2 * t))
    y = np.tanh(3 * np.sin(phase(f))) * 0.4 + bp(r.standard_normal(len(t)), 800, 5000) * 0.5
    return fades(y * np.interp(t, [0, 0.05, 0.45, 0.55], [0, 1, 0.8, 0]), 0.002, 0.04)

def whir(r, dur, f0=600, f1=2400):
    t = tt(dur); f = f0 * (f1 / f0) ** np.minimum(1, t / (dur * 0.6))
    y = 0.4 * np.sin(phase(f)) + 0.2 * np.sin(phase(2 * f)) + 0.15 * bp(r.standard_normal(len(t)), 2000, 6000)
    return fades(y * np.interp(t, [0, 0.15, dur - 0.15, dur], [0, 1, 1, 0]), 0.01, 0.05)

def beep(f=2000, dur=0.12):
    t = tt(dur); return fades(np.sin(2 * np.pi * f * t) * 0.5, 0.003, 0.02)

def tink(r, f=None):
    return glock(f or m2f(103 + r.integers(0, 5)), 0.4, r, 0.6)

def ping(r, broken=0.0):
    """sonar ping: a clean 1.25 kHz tone with a long echo; broken = warbled, noisy, chopped"""
    t = tt(2.0); f = 1250 * (1 + broken * 0.08 * np.sin(2 * np.pi * 13 * t + r.uniform(0, 6)))
    y = np.sin(phase(f)) * np.exp(-t / 0.35)
    if broken:
        chop = (np.sin(2 * np.pi * 9 * t) > -0.2 + 0.5 * r.uniform()).astype(float)
        y = y * (1 - broken * 0.6 * (1 - chop)) + broken * 0.35 * bp(r.standard_normal(len(t)), 900, 4000) * np.exp(-t / 0.3)
    return fades(y, 0.004, 0.2)

def crackle_bed(dur, r, rate_env):
    """reef crackle: thousands of tiny clicks (the real sound of snapping-shrimp colonies)"""
    n = ns(dur); y = np.zeros(n); tm = 0.0
    while tm < dur:
        k = ns(tm); L = 120
        if k + L < n:
            y[k:k + L] += r.uniform(0.15, 1.0) * bp(r.standard_normal(L), 2000, 12000) * np.exp(-np.arange(L) / 12)
        tm += r.exponential(1.0 / max(1.0, rate_env[min(k, n - 1)]))
    return y

def hum(r, dur, f=48):
    t = tt(dur); y = 0.5 * np.sin(phase(f * (1 + 0.01 * np.sin(2 * np.pi * 0.5 * t)))) + 0.25 * np.sin(phase(2 * f)) + 0.2 * lp(colored(len(t), r, 1.0), 200)
    return fades(y, 0.3, 0.3)

def zap(r, dur=0.7):
    t = tt(dur); f = 300 * (12 ** (t / dur))
    y = 0.4 * np.sign(np.sin(phase(f))) * 0.3 + 0.5 * np.sin(phase(f)) + 0.3 * hp(r.standard_normal(len(t)), 4000) * (t / dur)
    return fades(lp(y, 9000) * np.interp(t, [0, dur * 0.85, dur], [0.2, 1, 0]), 0.01, 0.03)

def fft(r):
    """a sad little non-snap: a soft noise puff"""
    t = tt(0.16); return fades(bp(r.standard_normal(len(t)), 500, 3000) * np.exp(-t / 0.04) * 0.6, 0.004, 0.04)

def slide(r, dur=0.35):
    return whoosh(dur, r, 0.4, 250, 1500, tail=0.1)

# ---------------------------------------------------------------- SFX stem
sfx = np.zeros((2, N)); R = rng(11)
def put(x, t, g_db=0.0, p=0.0, name=None):
    x = np.asarray(x, float)
    if t < 0: x = x[..., ns(-t):]; t = 0.0
    place(sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)
def bed(x, a, b, g_db, fin=0.25, fout=0.25):
    x = st(x)[:, : ns(fr(b) - fr(a))]
    n = x.shape[1]; e = np.ones(n); fi, fo = ns(fin), ns(fout); e[:fi] = np.linspace(0, 1, fi); e[-fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
def under(a, b, seed):
    d = fr(b - a) + 1
    lo = st(lp(colored(ns(d), rng(seed), 1.4), 300)) * 0.8
    bub = st(0.3 * bubbles(d, rng(seed + 1), 1.5, 200, 1400))
    rate = np.full(ns(d), 25.0)
    crk = st(0.12 * crackle_bed(d, rng(seed + 2), rate))
    return lo + bub + crk
# ambience beds per place
for a, b, sd in [(0, SHOT[5], 1), (SHOT[7], SHOT[10], 3), (SHOT[12], SHOT[13], 5), (SHOT[15], SHOT[16], 7)]:
    bed(under(a, b, sd), a, b, -17)
cue(0.0, "underwater bed (low rumble, bubbles, faint reef crackle)")
room = lambda a, b, s: st(lp(colored(ns(fr(b - a) + 1), rng(s), 1.0), 500)) * 0.4 + st(0.15 * np.sin(2 * np.pi * 120 * tt(fr(b - a) + 1)))
for a, b, sd in [(SHOT[5], SHOT[7], 20), (SHOT[11], SHOT[12], 21), (SHOT[16], TOTAL, 22)]: bed(room(a, b, sd), a, b, -26)
bed(st(lp(colored(ns(fr(SHOT[11] - SHOT[10]) + 1), rng(23), 1.8), 120)), SHOT[10], SHOT[11], -14, 0.05, 0.2); cue(fr(SHOT[10]), "space: deep sun rumble")
# colony crackle: grows on "crackling" and "loud", stays under the sub
d = fr(SHOT[15] - SHOT[13]) + 1; tc = tt(d) + fr(SHOT[13])
rate = 300 + 1200 * np.clip((tc - fr(F["crackling"])) / 0.7, 0, 1) + 800 * np.clip((tc - fr(F["loud"])) / 0.3, 0, 1)
bed(st(crackle_bed(d, rng(31), rate)) * 0.6 + st(lp(colored(ns(d), rng(32), 1.4), 300)) * 0.5, SHOT[13], SHOT[15], -13, 0.4, 0.3)
cue(fr(SHOT[13]), "colony crackle bed (grows on crackling / loud)")

for c in CUTS: put(lp(whoosh(0.4, rng(c), 0.2, 300, 1800), 2500), fr(c) - 0.2, -21, 0.2 * ((c % 3) - 1))
# 1: the fish swims in; the snap; it dies
put(lp(whoosh(1.4, R, 0.5, 200, 900), 1200), 0.1, -20, 0.4, "fish swims in")
put(snapclick(rng(40), 0.6), fr(K["snap"]), -12, -0.1, "the snap (small, muffled)")
put(bloop(rng(41)), fr(K["hit"] + 4), -11, 0.25, "bloop: fish goes belly-up")
put(lp(whoosh(2.2, R, 0.3, 150, 500), 800), fr(K["hit"] + 10), -24, 0.2)
# 2: no bite, no touch, nothing: three soft ticks
for i, k in enumerate(["noBite", "noTouch", "nothing"]): put(tink(rng(50 + i), m2f(84 - 3 * i)), fr(F[k]), -20, 0.2 * (i - 1), "ticks" if i == 0 else None)
# 3: what killed it? -> the glowing bubble
put(timpani(m2f(38), 0.8, R, 1.6), fr(F["killed"]), -15, 0, "timpani: killed")
put(riser(rng(60), fr(K["cut3b"] - F["so"])), fr(F["so"]), -24, 0)
put(sizzle(rng(61), fr(K["flash"] - K["cut3b"]) + 0.2), fr(K["cut3b"]), -17, 0.1, "bubble sizzle")
put(boom(rng(62), 70, 32, 1.1), fr(F["hot0"]), -18, 0)
put(whoosh(0.6, R, 0.05, 900, 5000, tail=0.3), fr(K["flash"]) - 0.05, -11, 0, "flash"); put(glock(m2f(91), 0.6, R, 0.8), fr(K["flash"]), -14, 0.2)
# 4: meet the shrimp: thumb slides in/out, small claw clicks, giant claw boing + flex
put(slide(rng(70)), fr(K["thumbIn"]) - 0.1, -15, 0.4, "thumb slides in"); put(slide(rng(71)), fr(K["thumbOut"]) - 0.05, -17, 0.4)
for k in range(4): put(snapclick(rng(72 + k), 0.0) * 0.4, fr(K["cut4c"] + 4 + 8 * k), -22, 0.3)
cue(fr(K["cut4c"]), "tiny claw clicks")
put(brass(m2f(34), 0.7, 0.8, rng(76), "tuba", scoop=-30), fr(F["giant"]), -12, 0, "tuba bwomp: giant claw")
put(boom(rng(77), 80, 36, 1.0), fr(F["claw2"]), -14, 0)
# 5: lab: "slammed shut" clack, "the noise"
put(snapclick(rng(80), 0.4), fr(F["slammed"] + 4), -14, -0.2, "clack: slammed shut"); put(snapclick(rng(81), 0.4), fr(F["shut"] + 2), -17, -0.2)
# 6: rec beep, the 40,000 fps whir, record scratch
put(beep(1800), fr(F["filmed"]), -15, -0.3, "rec beep"); put(beep(2400, 0.08), fr(F["filmed"]) + 0.16, -17, -0.3)
put(whir(rng(90), fr(F["wasnt"] - F["forty"]) + 0.1), fr(F["forty"]), -18, -0.3, "high-speed camera whir")
put(scratch(rng(91)), fr(F["wasnt"]) - 0.05, -10, 0, "record scratch: it wasn't the claw")
# 7: slow-mo: claw closing groan, jet rush, bubble swell, wobble, suck-in
put(lp(np.sin(phase(np.linspace(70, 40, ns(1.0)))) * np.hanning(ns(1.0)), 400), fr(F["snaps1"]), -14, 0, "slow-mo claw groan")
put(jet(rng(100), fr(F["rips"] - F["fires"]) + 0.6), fr(F["fires"]), -12, 0.2, "jet rush")
put(swell(rng(101), fr(F["open"] - F["rips"]) + 0.9), fr(F["rips"]), -10, 0.15, "bubble swell")
put(lp(np.sin(phase(np.full(ns(1.4), 90.0))) * np.hanning(ns(1.4)) * (1 + 0.2 * np.sin(2 * np.pi * 3 * tt(1.4))), 300), fr(F["andThen"]), -20, 0, "wobble")
put(suck(rng(102), fr(F["bang"] - F["collapses"])), fr(F["collapses"]), -10, 0, "suck-in to the bang")
# 8: BANG + shockwave
put(bang(rng(110)), fr(F["bang"] + 1), -3, 0, "BANG")
put(cymbal(0.7, R, 2.6), fr(F["bang"] + 1), -16, 0.2)
put(whoosh(1.2, R, 0.1, 300, 3000, tail=0.6), fr(F["shockwave"]), -12, 0, "shockwave whoosh")
put(boom(rng(111), 70, 30, 1.6), fr(F["loudest"]), -12, 0, "second boom: loudest")
# 9: inside the bubble: heat whine + crackle
put(riser(rng(120), fr(SHOT[10] - F["inside"]), 300, 4000, 0.3), fr(F["inside"]), -18, 0, "heat whine")
put(sizzle(rng(121), fr(SHOT[10] - F["split"])), fr(F["split"]), -16, 0.1)
put(timpani(m2f(40), 0.8, R, 1.4), fr(F["thousands"]), -15, 0)
# 10: the sun
put(boom(rng(130), 55, 25, 2.5), fr(SHOT[10]), -10, 0, "sun boom")
put(whoosh(1.6, R, 0.3, 200, 1600, tail=0.8), fr(F["sun1"]) - 0.3, -16, 0.3)
# 11: faint flashes, the serious name
for i, f0 in enumerate([F["flash"], F["light"] + 10, F["faint"] + 8]): put(tink(rng(140 + i), m2f(108)), fr(f0), -24, 0.2, "faint tinks" if i == 0 else None)
put(timpani(m2f(36), 0.6, R, 1.2), fr(F["seriously"]), -17, 0, "stern timpani: seriously")
for i in range(3): put(tink(rng(150 + i), m2f(96 + 4 * i)), fr(K["cut11c"] + 2 + 5 * i), -14, 0.3 * (i - 1), "sparkles: shrimpoluminescence" if i == 0 else None)
# 12: replay
put(snapclick(rng(160), 0.6), fr(K["replaySnap"]), -13, -0.1, "replay snap"); put(lp(whoosh(0.9, R, 0.6, 200, 1200), 1500), fr(K["replaySnap"]), -17, 0.1)
put(bloop(rng(161), 800, 160, 0.4), fr(F["hit"] + 1), -12, 0.2, "bonk: the fish")
put(tink(rng(162), m2f(100)), fr(F["claw3"]), -18, 0, "gap pop")
# 13-14: sonar pings (garbled after "sonar"), sub hum
for i, p0 in enumerate(PINGS):
    br = 0.0 if p0 < F["sonar"] - 12 else 1.0
    put(ping(rng(170 + i), br), fr(p0), -14, -0.2, "sonar ping" if i == 0 else ("pings garbled" if br and PINGS[i - 1] < F["sonar"] - 12 else None))
put(hum(rng(180), fr(SHOT[15] - SHOT[14]) + 0.6), fr(SHOT[14]) - 0.3, -15, 0, "submarine hum")
put(lp(whoosh(1.2, R, 0.5, 150, 700), 900), fr(F["hid"]) - 0.3, -16, 0)
# 15: the sun gun
put(zap(rng(190)), fr(F["sunGun"]) - 0.35, -11, 0.1, "sun-gun zap")
put(snapclick(rng(191), 1.0), fr(F["gun"]), -13, 0.1)
put(lp(whoosh(1.4, R, 0.5, 150, 800), 1000), fr(F["cover"]), -17, -0.3, "sub glides by")
# 16: the pathetic snap
put(fft(rng(200)), fr(K["cut16b"] + 8), -11, 0.1, "fft: failed finger snap")

# ---------------------------------------------------------------- music
BPM = 116; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = np.zeros((2, N + ns(5))); MR = rng(23)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
# bouncy shrimp theme, F major
F2 = 41
bass_line = [0, 7, 12, 7, 5, 9, 12, 9, 7, 11, 14, 11, 0, 7, 4, 7]
stabs = [(0.5, [69, 72, 77]), (1.5, [69, 72, 77]), (2.5, [70, 74, 77]), (3.5, [70, 74, 77]), (4.5, [72, 76, 79]), (5.5, [72, 76, 79]), (6.5, [69, 72, 77]), (7.5, [69, 72, 77])]
hook = [(0, 84), (0.5, 81), (1, 84), (1.5, 86), (2, 84), (3, 81), (4, 82), (4.5, 86), (5, 89), (6, 88), (6.5, 84), (7, 81)]
def section(t0, t1, bass=True, chords=True, brushes=True, mel=False, vel=1.0, root=F2):
    b = t0
    while b < t1 - 0.05:
        for i, s in enumerate(bass_line):
            x = b + i * BEAT / 2
            if bass and x < t1: mput(pluck(m2f(root + s), 0.7 * vel, MR, 0.45, 0.4), x, 1.0, -0.15)
        if chords:
            for off, notes in stabs:
                if b + off * BEAT < t1:
                    for nn in notes: mput(vibes(m2f(nn + root - F2), 0.26 * vel, MR, 0.4, damp=0.14), b + off * BEAT, 1.0, 0.25)
        if brushes:
            for k in range(8):
                if b + k * BEAT < t1: mput(brush(0.22 * vel * (1.2 if k % 2 else 0.8), MR, 0.3, swish=(k % 2 == 1)), b + k * BEAT, 1.0, 0.05)
        if mel:
            for off, nn in hook:
                if b + off * BEAT < t1: mput(glock(m2f(nn + root - F2), 0.22 * vel, MR, 0.8), b + off * BEAT, 1.0, 0.35)
        b += 2 * BAR
def pulse(t0, t1, note=38, vel=0.7, every=BEAT):  # tense low pizzicato pulse
    x = t0
    while x < t1: mput(pluck(m2f(note), vel, MR, 0.35, 0.25), x, 1.0, -0.1); x += every
def sting(t, notes, tim=36, g=1.0):
    mput(timpani(m2f(tim), 0.9 * g, MR, 1.8), t)
    for n in notes: mput(vibes(m2f(n), 0.5 * g, MR, 1.4), t, 1.0, 0.2)
# cold open: tense pulse + pad, stops dead on the snap; a sad little descending glock for the fish
pulse(0.1, fr(K["snap"]) - 0.05, 38, 0.6)
mput(pad([m2f(n) for n in (50, 53, 57)], fr(K["snap"]), 0.25, MR, 0.8, 0.1), 0.0)
for i, n in enumerate([84, 81, 77, 72]): mput(glock(m2f(n), 0.35, MR, 0.9), fr(K["hit"] + 8) + i * 0.16, 1.0, 0.3)
# "no bite..": light tick-tock suspense
for i in range(int((fr(SHOT[3]) - fr(SHOT[2])) / (BEAT))): mput(pluck(m2f(62 if i % 2 else 57), 0.3, MR, 0.3, 0.6), fr(SHOT[2]) + i * BEAT, 1.0, 0.2 * (1 if i % 2 else -1))
pulse(fr(SHOT[3]), fr(K["flash"]) - 0.05, 38, 0.5, BEAT / 2)
mput(pad([m2f(n) for n in (50, 57, 62)], fr(K["flash"]) - fr(K["cut3b"]), 0.3, MR, 1.0, 0.1), fr(K["cut3b"]))
sting(fr(K["flash"]), (65, 69, 72, 77), 41)
section(fr(SHOT[4]) + 0.05, fr(SHOT[5]), mel=True)                                       # meet the pistol shrimp
section(fr(SHOT[5]), fr(F["wasnt"]) - 0.05, mel=False, vel=0.75)                         # the lab (cut by the scratch)
mput(pad([m2f(n) for n in (38, 45, 50)], fr(F["bang"]) - fr(SHOT[7]) - 1.2, 0.35, MR, 1.2, 1.0), fr(SHOT[7]))  # slow-mo drone
for k in range(6): mput(timpani(m2f(33), 0.35, MR, 0.9), fr(SHOT[7]) + 0.4 + k * 1.15)     # heartbeat
sting(fr(F["bang"] + 1), (50, 57, 62, 65), 33, 1.2)
mput(pad([m2f(n) for n in (38, 50, 53, 57)], fr(SHOT[9]) - fr(F["shockwave"]), 0.4, MR, 0.3, 1.0), fr(F["shockwave"]))
mput(pad([m2f(n) for n in (40, 52, 55, 59)], fr(SHOT[10]) - fr(SHOT[9]), 0.35, MR, 1.0, 0.3), fr(SHOT[9]))
mput(pad([m2f(n) for n in (41, 53, 57, 60, 65)], fr(SHOT[11]) - fr(SHOT[10]) + 0.6, 0.6, MR, 0.15, 0.8), fr(SHOT[10]))  # the sun chord
mput(cymbal(0.4, MR, 3.0), fr(SHOT[10]), 1.0, 0.2)
section(fr(SHOT[11]) + 0.1, fr(F["seriously"]) - 0.05, chords=True, brushes=True, mel=False, vel=0.7)  # lab again
sting(fr(K["cut11c"]), (65, 69, 72, 77, 81), 41)                                         # shrimpoluminescence!
mput(pad([m2f(n) for n in (50, 53, 57)], fr(SHOT[13]) - fr(SHOT[12]), 0.3, MR, 0.6, 0.6), fr(SHOT[12]))
sting(fr(F["hit"] + 1), (62, 65, 69), 38, 0.7)
# WWII: a quiet military snare + low pizz in D minor under the pings
x = fr(K["cut13b"])
while x < fr(SHOT[15]) - 0.2:
    for k, vv in enumerate([0.5, 0.25, 0.35, 0.25]): mput(snare(vv * 0.6, MR, 0.25), x + k * BEAT, 1.0, 0.1)
    for k, n in enumerate([38, 38, 45, 41]): mput(pluck(m2f(n), 0.6, MR, 0.5, 0.3), x + k * BEAT, 1.0, -0.15)
    x += BAR
mput(pad([m2f(n) for n in (38, 45, 50)], fr(K["cut13b"]) - fr(SHOT[13]), 0.3, MR, 0.5, 0.5), fr(SHOT[13]))
sting(fr(F["sunGun"]), (65, 69, 72, 77), 41)
section(fr(F["sunGun"]), fr(SHOT[16]), mel=True, vel=1.05)                                # A shrimp. With a sun gun.
# ending: the theme thins out, then a tuba "womp womp" on "properly"
section(fr(SHOT[16]), fr(K["cut16b"]), chords=False, brushes=False, mel=False, vel=0.6)
mput(brass(m2f(46), 0.45, 0.7, MR, "tuba", scoop=-20, fall=0.0), fr(F["properly"]) - 0.05, 1.0, 0)
mput(brass(m2f(44), 0.7, 0.7, MR, "tuba", scoop=-20, fall=-180.0), fr(F["properly"]) + 0.42, 1.0, 0)
cue(fr(F["properly"]), "tuba womp womp")
mus = mus[:, :N]
# hard stops: the snap (cold open) and the record scratch, silence before the bang
env = np.ones(N)
for a0, b0 in [(fr(K["snap"]), fr(K["hit"] + 8)), (fr(F["wasnt"]), fr(SHOT[7])), (fr(F["collapses"]), fr(F["bang"] + 1)), (fr(F["seriously"]), fr(K["cut11c"]))]:
    a, b = ns(a0), ns(b0); f_ = min(ns(0.04), b - a); env[a:a + f_] = np.linspace(1, 0, f_); env[a + f_:b] = 0
mus *= env[None, :]
ir = make_ir(1.4, 5); mus = 0.78 * mus + 0.22 * convolve_st(mus, ir)[:, :N]
cue(fr(K["snap"]), "music stops dead on the snap"); cue(fr(F["collapses"]), "silence before the bang")

# duck the music under the words
key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]

# ---------------------------------------------------------------- mix (standard: music +3 dB vs the old -13 LU bed, SFX -6 dB)
vl = integrated(voice)
mus *= dbg((vl - 10.0) - integrated(mus))
sfx *= dbg(-1.0)
mix = voice + mus + sfx
mix[:, ns(fr(K["black"]) + 0.2):] *= np.linspace(1, 0, N - ns(fr(K["black"]) + 0.2))[None, :] ** 2
g = dbg(-15.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max(0)
lim = dbg(-1.2); gain = np.minimum(1, lim / np.maximum(pk, 1e-9))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004))
mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# This Shrimp Snaps as Hot as the Sun - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
