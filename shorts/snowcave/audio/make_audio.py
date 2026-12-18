# Sound for "Why He Dug Into the Snow to Stay Warm": voice (gain only) + an original score (a plucky D-minor caper for the
# blizzard and the dig, a pompous little march for the rich climber's bragging, a hushed night under the frost, a warm
# F-major music box for the snow cave and the reveal, a bright bounce for next winter) ducked under the speech + synthesized
# SFX (the howling storm and the muffled wind indoors, shovel scoops and flung snow, the zipper, the pole through the roof,
# the thermometer falling, the helicopter, the heater's click, hum, cough and death, the tent pounding like a drum, frost
# crackle, chattering teeth, the candle, crystals and bubbles, the watch, the mitten slap, the "ka-ching" of the rent).
# No synthesized laughs or crowd voices.
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends 0.35 s after "digging."; the last bar's pickup lands on the downbeat hit at frame 0.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, pad, m2f, snare, snare_roll, musicbox, brass
from sfx_gen import whoosh, breeze, clink, bubbles, bird_chirps

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[15] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
DIG = 20
ZIP0, ZIP1 = F["unzips"] - 2, F["unzips"] + 12
POKE = F["small"] + 2
HEAT_ON, COUGH, DIES = F["heater"] - 2, F["coughs"], F["dies"] + 2
HELI_IN, HELI_TURN, HELI_OUT = 575, 606, 618
SLAP, UP0, UP1 = F["crawls"] + 2, F["into_2"], F["shaking"] + 4
DIG16 = SHOT[14]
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
def thump(r, f=70, dur=0.35, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 1.8, f, len(t)))) * np.exp(-t / 0.09) + 0.5 * lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.025)) * k, 0.001, 0.05)
def crunch(r, dur=0.25, k=1.0, lo=600, hi=5000):  # boots / a blade in packed snow: a cluster of tiny squeaky snaps
    y = np.zeros(ns(dur + 0.05)); t = tt(0.04)
    for j in range(int(30 * dur / 0.25)): addm(y, fades(bp(r.standard_normal(len(t)), r.uniform(lo, lo * 2), r.uniform(hi * 0.6, hi)) * np.exp(-t / r.uniform(0.003, 0.01)), 0.0005, 0.004) * r.uniform(0.3, 1.0), r.uniform(0, dur))
    return y * k
def scoop(r):  # the shovel bites into the drift: a soft "shff" with crunch
    t = tt(0.3); y = bp(r.standard_normal(len(t)), 500, 3500) * np.interp(t, [0, 0.04, 0.3], [0, 0.8, 0]) * 0.5
    c = crunch(r, 0.22, 0.7); y[: len(c)] += c[: len(y)]
    return fades(y, 0.002, 0.04)
def plop(r, k=1.0):  # a clump of snow landing on the pile
    t = tt(0.25); return fades((lp(r.standard_normal(len(t)), 700) * np.exp(-t / 0.05) * 0.8 + 0.4 * np.sin(phase(np.geomspace(140, 70, len(t)))) * np.exp(-t / 0.06)) * k, 0.001, 0.04)
def zipper(r, dur):  # teeth of a zip: a fast rasp of clicks, speeding up
    y = np.zeros(ns(dur + 0.1)); t0 = 0.0
    while t0 < dur: addm(y, clink(r, r.uniform(2800, 4200), 0.012, 1.2) * 0.5, t0); t0 += 1 / np.interp(t0, [0, dur], [45, 90])
    t = tt(dur); addm(y, fades(bp(r.standard_normal(len(t)), 2000, 7000) * 0.18, 0.01, 0.05), 0)
    return y
def flap(r, dur=0.4, k=1.0):  # nylon fabric flapping / thumping in the wind
    t = tt(dur); g = np.abs(smooth_noise(len(t), r, 30)) + 0.2
    return fades((bp(r.standard_normal(len(t)), 200, 2500) * g * np.interp(t, [0, 0.03, dur], [0, 1, 0]) * 0.6 + 0.5 * thump(r, 90, dur, 0.7)[: len(t)]) * k, 0.002, 0.05)
def howl(r, dur, k=1.0, muffle=False):  # the blizzard: gusting band-passed wind with a whistling resonance
    n = ns(dur); t = np.arange(n) / SR
    g = 0.55 + 0.45 * smooth_noise(n, r, 0.35); g2 = 0.5 + 0.5 * smooth_noise(n, r, 0.12)
    out = np.zeros((2, n))
    for ch in range(2):
        base = lp(colored(n, r, 1.2), 700, 2) * g
        whis = bp(colored(n, r, 0.3), 900, 1500, 2) * (g * g2) ** 2 * 1.2
        hiss = hp(colored(n, r, 0.2), 3000) * g ** 3 * 0.25
        w = base + whis + hiss
        if muffle: w = lp(w, 380, 2) * 0.8
        out[ch] = w * k
    return out
def hum(r, dur, k=1.0):  # the heater: a warm electric hum with a fan whirr
    t = tt(dur); y = 0.3 * np.sin(2 * np.pi * 100 * t) + 0.12 * np.sin(2 * np.pi * 200 * t) + 0.25 * bp(r.standard_normal(len(t)), 300, 1200) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t))
    return fades(y * k, 0.08, 0.1)
def cough(r):  # the heater sputters: three dry bursts with a rattle
    y = np.zeros(ns(0.9))
    for j, (t0, a) in enumerate([(0, 1.0), (0.22, 0.7), (0.5, 0.85)]):
        t = tt(0.16); addm(y, fades(bp(r.standard_normal(len(t)), 150, 1800) * np.exp(-t / 0.05) * a, 0.002, 0.03), t0); addm(y, thump(r, 110, 0.15, 0.6 * a), t0)
    return y
def die(r):  # the hum winds down, a click, silence
    t = tt(0.9); y = 0.3 * np.sin(phase(np.geomspace(100, 30, len(t)))) * np.exp(-t / 0.35) + 0.15 * bp(r.standard_normal(len(t)), 200, 900) * np.exp(-t / 0.25)
    y = fades(y, 0.01, 0.1); addm(y, clink(r, 1400, 0.05, 0.7) * 0.6, 0.62); return y
def click(r, f=1800): return clink(r, f, 0.04, 0.9)
def frost(r, dur):  # ice crystals growing: a fine crackle of bright ticks
    y = np.zeros(ns(dur + 0.1)); t0 = 0.0
    while t0 < dur: addm(y, clink(r, r.uniform(5000, 10000), 0.01, 1.5) * r.uniform(0.05, 0.35) * np.interp(t0, [0, dur], [0.3, 1.0]), t0); t0 += r.uniform(0.008, 0.03)
    return y
def chatter(r, dur, rate=13):  # chattering teeth: quick clacks
    y = np.zeros(ns(dur + 0.1)); t0 = 0.0
    while t0 < dur: addm(y, clink(r, r.uniform(1900, 2500), 0.02, 1.0) * r.uniform(0.5, 0.9), t0); t0 += 1 / rate * r.uniform(0.85, 1.15)
    return y
def rotor(r, dur, rate=13.0):  # helicopter blades chopping the air, with a turbine whine
    t = tt(dur); chop = 0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * rate * t)) ** 3
    y = lp(colored(len(t), r, 1.0), 900) * chop * 0.9 + 0.08 * np.sin(phase(np.full(len(t), 1650.0) + 40 * np.sin(2 * np.pi * 0.7 * t)))
    return y
def tick(r, f=3200): return clink(r, f, 0.025, 1.0) * 0.7
def chime(r, notes=(84, 88, 91), g=0.5):  # a little magic / a "ka-ching"
    y = np.zeros(ns(1.4))
    for j, n in enumerate(notes): addm(y, glock(m2f(n), g, r, 1.0), 0.06 * j)
    return y
def kaching(r):
    y = np.zeros(ns(1.2)); addm(y, clink(r, 2400, 0.08, 1.2) * 0.8, 0); addm(y, clink(r, 3100, 0.08, 1.2) * 0.6, 0.03)
    addm(y, glock(m2f(96), 0.6, r, 1.0), 0.09); addm(y, glock(m2f(100), 0.55, r, 1.0), 0.15); return y
def sip(r):  # a slurp of hot tea
    t = tt(0.4); y = bp(r.standard_normal(len(t)), 700, 3500) * np.interp(t, [0, 0.1, 0.3, 0.4], [0, 0.6, 0.4, 0]) * (0.7 + 0.3 * np.sin(phase(np.linspace(9, 20, len(t)))))
    return fades(y * 0.4, 0.01, 0.05)
def crackle(r, dur):  # a candle flame: rare soft pops
    y = np.zeros(ns(dur + 0.1)); t0 = r.uniform(0, 0.4)
    while t0 < dur: addm(y, fades(bp(r.standard_normal(ns(0.02)), 800, 4000) * r.uniform(0.1, 0.35), 0.0005, 0.01), t0); t0 += r.uniform(0.25, 0.9)
    return y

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

# ambience beds: the storm outside, muffled inside, a calm breeze next winter
for a, b, g, nm in [(0, SHOT[3], -19, "the blizzard howls"), (SHOT[4], SHOT[5], -15, "midnight: the storm at full force"), (SHOT[10], SHOT[11], -16, None), (SHOT[12], SHOT[13], -16, None)]:
    bed(howl(rng(a + 7), D(a, b), 1.0), a, b, g, 0.0 if a == 0 else 0.15, 0.15, nm)
for a, b, g, nm in [(SHOT[3], SHOT[4], -24, "inside the tent: the storm muffled"), (SHOT[5], SHOT[6], -21, None), (SHOT[6], SHOT[7], -28, "inside the snow: the storm far away"), (SHOT[9], SHOT[10], -28, None), (SHOT[13], SHOT[14], -27, None)]:
    bed(howl(rng(a + 9), D(a, b), 1.0, True), a, b, g, 0.15, 0.15, nm)
for a, b in [(SHOT[6], SHOT[7]), (SHOT[9], SHOT[10]), (SHOT[13], SHOT[14])]: bed(st(crackle(rng(a + 3), D(a, b))), a, b, -16, 0.1, 0.1, "the candle crackles" if a == SHOT[6] else None)
bed(0.6 * breeze(D(SHOT[14], TOTAL), rng(141), 0.6) + 0.5 * st(bird_chirps(D(SHOT[14], TOTAL), rng(142), 0.25)), SHOT[14], TOTAL, -24, 0.12, 0.0, "next winter: a calm breeze")
for c in CUTS: put(whoosh(0.3, rng(c), 0.2, 400, 2200), fr(c) - 0.15, -25, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.15, "a soft whoosh on every cut and place change")

# L1 the dig: a scoop into the drift, the fling, the clump plops on the pile
def dig(a, b, f0, period, s, g=-12, nm=None):
    k0 = int(np.floor((a - f0) / period)) - 1
    for k in range(k0, int((b - f0) / period) + 2):
        ts, tf = f0 + k * period, f0 + (k + 0.7) * period
        if a <= ts < b: put(scoop(rng(s + k)), fr(ts), g, -0.2)
        if a <= tf < b: put(whoosh(0.22, rng(s + 300 + k), 0.12, 600, 2600), fr(tf) - 0.08, g - 9, 0.2); put(plop(rng(s + 600 + k), 0.8), fr(tf + 17), g - 4, 0.35)
    if nm: cue(fr(max(a, 0)), nm)
dig(0, F["the"] - 6, -15, DIG, 1000, -11, "SHFF, SHFF: he digs into the drift, snow flies and plops on the pile")
# L2 the zipper, the flap, the price tag; L3 his mockery
put(zipper(rng(110), fr(ZIP1 - ZIP0)), fr(ZIP0), -11, 0.3, "ZZZIP: the tent door")
put(flap(rng(111), 0.35, 1.0), fr(ZIP1), -12, 0.3, "the flaps fall open")
put(chime(rng(112), (91, 96), 0.5), fr(F["tenthousanddollar"]), -15, 0.2, "ding: the price tag")
for k in range(4): put(crunch(rng(113 + k), 0.12, 0.8), fr(F["tent"] - 2 + 7 * k), -18, 0.3, "his boots crunch in the snow" if k == 0 else None)
# L4 the smile; the pole through the roof
put(crunch(rng(120), 0.3, 1.0, 400, 3500), fr(POKE) - 0.12, -9, -0.2, "CRUNCH: the pole through the drift's roof"); put(thump(rng(121), 120, 0.2, 0.6), fr(POKE), -14, -0.2)
put(chime(rng(122), (88, 91, 96), 0.45), fr(F["hole"]), -16, -0.1, "a little sparkle on the hole")
# L5 the thermometer falls; the helicopter fights the gusts and turns back
for k in range(8): put(glock(m2f(88 - 2 * k), 0.4, R, 0.5), fr(F["drops"] - 2 + 4 * k), -19, 0.1, "the thermometer slides down" if k == 0 else None)
put(frost(rng(130), 1.0), fr(F["minus"]), -14, 0.1, "frost crackles on it")
h_dur = fr(HELI_OUT - HELI_IN + 24)
hy = rotor(rng(131), h_dur); ht = tt(h_dur); hy *= np.interp(ht, [0, 0.4, fr(HELI_TURN - HELI_IN), h_dur], [0, 1, 1, 0])
hy *= 1 - 0.5 * np.exp(-((ht - fr(HELI_TURN - HELI_IN)) / 0.12) ** 2)
put(hy, fr(HELI_IN) - 0.2, -11, 0.4, "thwp-thwp-thwp: the helicopter, it sputters and turns back")
# L6 the brag
put(brass(m2f(55), 0.25, 0.6, R), fr(F["everest"]), -20, 0.0)
put(chime(rng(140), (91, 95, 98), 0.5), fr(F["everest"]) + 0.05, -16, -0.3, "ta-da: RATED FOR EVEREST")
# L6b the heater: the button clicks, it hums on and glows
put(click(rng(150)), fr(F["switching"] + 2), -10, 0.2, "click: the heater's button")
put(hum(rng(151), fr(SHOT[4] - HEAT_ON) + 0.2), fr(HEAT_ON), -15, 0.2, "the heater hums")
# L7 midnight: the tent pounds like a drum in the gusts
for k in range(9): put(flap(rng(160 + k), 0.3, 0.7 + 0.3 * (k % 2)), fr(SHOT[4] + 6 + 9 * k), -10, 0.15 * ((k % 3) - 1), "WHUMP, WHUMP: the tent pounds in the wind" if k == 0 else None)
put(timpani(m2f(38), 0.8, R, 1.2), fr(F["drum"]), -12, 0.0, "BOOM: like a drum")
# L8 frost, chattering teeth, the heater coughs and dies
put(hum(rng(170), fr(COUGH - SHOT[5])), fr(SHOT[5]), -17, 0.2)
put(frost(rng(171), fr(F["eyebrows"] - F["frost"]) + 0.5), fr(F["frost"]), -11, -0.1, "frost crackles over his eyebrows")
put(chatter(rng(172), fr(F["and_4"] - F["teeth"]) + 0.2), fr(F["teeth"] - 2), -10, 0.0, "clack-clack-clack: chattering teeth")
put(cough(rng(173)), fr(COUGH), -8, 0.2, "KHH-KHH: the heater coughs"); put(die(rng(174)), fr(DIES - 8), -9, 0.2, "...and dies")
# L9 the cave: a sip of hot tea
put(sip(rng(180)), fr(F["sipping"] + 4), -13, 0.0, "a slurp of hot tea"); put(sip(rng(181)), fr(F["calm"] - 6), -16, 0.0)
# L10 the crystals and the air; the blanket
put(chime(rng(190), (84, 88, 91, 96), 0.45), fr(SHOT[7]), -14, 0.0, "shimmer: into the snow crystals")
put(st(bubbles(0.9, rng(191), 14, 900, 2600)), fr(F["trapped"] - 2), -20, 0.0, "bubbles of trapped air")
put(whoosh(0.5, rng(192), 0.25, 200, 900), fr(F["wraps"] - 3), -14, 0.0, "fwump: the blanket wraps round")
# L12 the hole: air out, fresh air in
put(whoosh(0.8, rng(200), 0.35, 500, 2400, air=0.3), fr(F["hole_2"] - 4), -16, 0.2, "the stale warm air whooshes out of the vent")
put(whoosh(0.9, rng(201), 0.4, 900, 4200, air=0.4), fr(F["fresh"] - 8), -15, -0.3, "fresh cold air flows in")
# L13 the watch at 2 a.m.; the mitten slaps the lip; he climbs out of the tunnel; L15 rent
for k in range(4): put(tick(rng(210 + k), 3200 if k % 2 else 2700), fr(SHOT[12] + 1 + 6 * k), -12, 0.2, "tick, tock: 2:00 AM" if k == 0 else None)
put(thump(rng(220), 95, 0.3, 1.0), fr(SLAP), -8, -0.2, "SLAP: a frozen mitten on the lip"); put(crunch(rng(221), 0.2, 1.0), fr(SLAP), -12, -0.2)
for k in range(4): put(crunch(rng(222 + k), 0.18, 0.8, 500, 4000), fr(UP0 + 8 * k), -15, -0.2, "he scrabbles up out of the tunnel" if k == 0 else None)
put(chatter(rng(227), fr(F["please"] - UP0)), fr(UP0), -17, -0.2)
put(kaching(rng(230)), fr(F["due"]) + 0.05, -10, 0.1, "KA-CHING: rent's due")
# L16 next winter: he digs, faster
dig(SHOT[14], TOTAL, DIG16 - 4, 15, 2000, -11, "next winter: the rich man digs, SHFF SHFF")

# ---------------------------------------------------------------- music (112 bpm)
BPM = 112; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(87)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
CAPER = dict(root=50, bass=[0, 7, 12, 7, 0, 7, 10, 7, 5, 12, 8, 5, 7, 11, 7, -5],
             stabs=[(0.5, [65, 69, 74]), (1.5, [65, 69, 74]), (2.5, [65, 69, 74]), (4.5, [67, 70, 74]), (5.5, [67, 70, 74]), (6.5, [64, 69, 73])],
             hook=[(0, 74), (0.5, 72), (1, 69), (1.75, 72), (2.5, 74), (3, 77), (4, 76), (4.5, 74), (5, 70), (6, 73), (7, 69)])
MARCH = dict(root=43, bass=[0, 7, 0, 7, 5, 0, 5, 0, 7, 2, 7, 2, 0, 7, 0, -5],
             stabs=[(0.5, [67, 71, 74]), (1.5, [67, 71, 74]), (2.5, [67, 72, 76]), (3.5, [67, 72, 76]), (4.5, [66, 69, 74]), (5.5, [66, 69, 74]), (6.5, [67, 71, 74]), (7.5, [67, 71, 74])],
             hook=[(0, 74), (0.75, 74), (1, 79), (2, 78), (2.5, 76), (3, 74), (4, 76), (4.75, 76), (5, 74), (6, 71), (7, 67)])
COZY = dict(root=53, bass=[0, 7, 12, 7, 5, 12, 9, 5, -2, 5, 10, 5, 0, 7, 4, 7],
            stabs=[(0.5, [65, 69, 72]), (1.5, [65, 69, 72]), (2.5, [65, 70, 74]), (3.5, [65, 70, 74]), (4.5, [62, 65, 70]), (5.5, [62, 65, 70]), (6.5, [64, 67, 72]), (7.5, [64, 67, 72])],
            hook=[(0, 77), (0.5, 79), (1, 81), (2, 84), (3, 82), (3.5, 81), (4, 79), (5, 77), (5.5, 79), (6, 81), (7, 76)])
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
def night_pad(t0, t1, chords, vel=0.35):  # a hushed held pad, one chord per 4 beats
    t = t0; i = 0
    while t < t1 - 0.1:
        d = min(4 * BEAT, t1 - t); mput(pad([m2f(n) for n in chords[i % len(chords)]], d, vel, MR, 0.5, 0.8, 700.0), t, 1.0); t += 4 * BEAT; i += 1

# the downbeat hit on frame 0 (the loop lands here), the plucky caper under the storm and the dig
hit(0.0, (50, 57, 62, 65), 38, 0.85)
section(0.0, fr(SEG[4] - 3), CAPER, mel=True, vel=0.8, mel_fn="pluck")
hit(fr(POKE), (50, 57, 62, 69), 38, 0.5)
section(fr(SEG[4] - 3), fr(SEG[6] - 3), MARCH, mel=True, vel=0.7, mel_fn="glock")                # -30, the helicopter, the brag
night_pad(fr(SEG[6] - 3), fr(SEG[8] - 3), [(50, 57, 62, 65), (46, 53, 58, 62), (48, 55, 60, 64), (45, 52, 57, 61)], 0.3)   # midnight, frost
section(fr(SEG[6] - 3), fr(SEG[8] - 3), CAPER, bass=True, chords=False, brushes=False, vel=0.4)
hit(fr(DIES), (45, 52, 57, 61), 33, 0.6)
section(fr(SEG[8] - 3), fr(SEG[9] - 3), COZY, mel=True, vel=0.6, chords=False)                  # tea in the snow cave
hit(fr(SEG[9] - 3), (53, 57, 60, 65), 41, 0.6)
section(fr(SEG[9] - 3), fr(SEG[12] - 3), COZY, mel=True, vel=0.85, mel_fn="glock")               # why it works
section(fr(SEG[12] - 3), fr(SEG[15] - 3), CAPER, mel=True, chords=False, vel=0.6, mel_fn="pluck")  # 2 a.m., he begs
hit(fr(F["due"]), (53, 60, 65, 69), 41, 0.7)
section(fr(SEG[16] - 3), DUR, COZY, mel=True, vel=0.9, mel_fn="glock")                           # next winter
# the pickup: A-B-C# on the last three half-beats, snare roll up, landing on the frame-0 hit (D) when the short loops
for k, n in enumerate([69, 71, 73]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + plucky caper (the storm, the dig)"); cue(fr(SEG[4] - 3), "march: -30, the helicopter, the brag")
cue(fr(SEG[6] - 3), "hushed pad: midnight and the frost"); cue(fr(SEG[8] - 3), "music box: tea in the snow cave")
cue(fr(SEG[9] - 3), "hit + bright glock: why it works"); cue(fr(SEG[12] - 3), "caper: 2 a.m., he begs"); cue(fr(F["due"]), "hit: rent's due")
cue(fr(SEG[16] - 3), "bright bounce: next winter"); cue(DUR - 1.5 * BEAT, "pickup A-B-C# + snare roll into the loop's downbeat")

key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]
sfx *= dbg(-3.0 * key)[None, :]
# a deeper dip under the words the storm and music could cover
deep = np.zeros(N)
for w in words:
    if w["w"].strip('".,!?').lower() in ("guide", "snowdrift", "minus", "thirty", "forty", "trapped", "air", "freezing", "due"): deep[ns(max(0, w["s"] - 0.15)):ns(min(DUR, w["e"] + 0.1))] = 1
deep = np.convolve(deep, np.ones(ns(0.1)) / ns(0.1), "same")
mus *= dbg(-6.0 * deep)[None, :]; sfx *= dbg(-7.0 * deep)[None, :]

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
    fh.write(f"# Why He Dug Into the Snow to Stay Warm - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends 0.35 s after \"digging.\"; the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
