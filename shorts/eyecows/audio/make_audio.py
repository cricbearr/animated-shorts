# Sound for "Why He Painted Eyes on His Cows' Butts": voice (gain only) + an original score (draft 4: the coin-edge
# style the owner asked for: caper, march and music box), ducked under the speech. Synthesized SFX: the brush on the hide, the rope creak, the dull bell, thorn
# branches crashing and rustling, crickets and night wind, grass rustling under something moving, hooves shuffling, the
# jar lid, blinks, the bucket. No synthesized laughs, voices, moos or growls.
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends 0.35 s after "night?"; the last bar's pickup lands on the downbeat hit at frame 0.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, pad, m2f, snare, snare_roll, brass, cymbal, musicbox
from sfx_gen import whoosh, breeze, clink, bird_chirps, crickets, creak, stroll_step

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[10] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
BLINK2 = F["blinks"] + 2
HEAVE0, HEAVE1 = F["piles"] - 4, F["thorn"] + 6
SHAKE0, SHAKE1 = F["under"] - 2, F["fence_2"] + 10
FREEZE = F["freezes"] + 2
MUM_TURN = F["turns_2"] - 2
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
def stroke(r, dur=0.45, k=1.0):  # a wide paintbrush dragged over a cow's hide: a soft wet bristly "shhff"
    t = tt(dur); g = np.interp(t, [0, 0.05, dur * 0.7, dur], [0, 1, 0.8, 0]) * (0.75 + 0.25 * np.sin(phase(np.full(len(t), 23.0))))
    y = bp(r.standard_normal(len(t)), 900, 5000) * g * 0.5 + lp(r.standard_normal(len(t)), 500) * g * 0.25
    return fades(y * k, 0.004, 0.04)
def rustle(r, dur=0.5, k=1.0, lo=1200, hi=7000):  # grass / thorn branches brushing: dense crackly noise in bursts
    t = tt(dur); g = np.abs(smooth_noise(len(t), r, 18)) ** 1.5 * np.interp(t, [0, 0.06, dur * 0.6, dur], [0, 1, 0.7, 0])
    y = bp(r.standard_normal(len(t)), lo, hi) * g
    for _ in range(int(14 * dur)): addm(y, clink(r, r.uniform(2500, 6000), 0.012, 1.4) * r.uniform(0.05, 0.25), r.uniform(0, dur))
    return fades(y * k, 0.005, 0.05)
def snaps(r, n=6, dur=0.6, k=1.0):  # dry twigs cracking
    y = np.zeros(ns(dur + 0.1))
    for _ in range(n): t = tt(0.05); addm(y, fades(bp(r.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.006), 0.0005, 0.01) * r.uniform(0.4, 1.0), r.uniform(0, dur))
    return y * k
def crash_branch(r):  # a big thorn branch thrown onto the pile: whoosh, crash of twigs, a thud
    y = np.zeros(ns(1.2)); addm(y, rustle(r, 0.7, 1.0, 600, 6000), 0.0); addm(y, snaps(r, 14, 0.4, 0.9), 0.02); addm(y, thump(r, 80, 0.35, 0.7), 0.0)
    return y
def dull_bell(r):  # a cowbell in the grass: a dead, muffled clank
    t = tt(0.6); y = (np.sin(2 * np.pi * 820 * t) * 0.6 + np.sin(2 * np.pi * 1310 * t) * 0.4 + np.sin(2 * np.pi * 1990 * t) * 0.25) * np.exp(-t / 0.07)
    return fades(lp(y, 2500) + 0.3 * thump(r, 140, 0.6, 0.5)[: len(t)], 0.001, 0.05)
def hooves(r, n=5, span=0.8, k=1.0):  # cattle shuffling on dry ground
    y = np.zeros(ns(span + 0.3))
    for j in range(n): addm(y, thump(r, r.uniform(90, 140), 0.2, 0.5) + 0.0, j * span / n + r.uniform(0, 0.05)); addm(y, bp(r.standard_normal(ns(0.08)), 600, 3000) * np.exp(-tt(0.08) / 0.02) * 0.2, j * span / n)
    return y * k
def chew(r, dur, rate=1.6):  # a cow chewing its cud: soft wet grinds
    y = np.zeros(ns(dur + 0.3)); t0 = 0.1
    while t0 < dur: t = tt(0.22); addm(y, bp(r.standard_normal(len(t)), 300, 1800) * np.sin(np.pi * t / 0.22) ** 2 * 0.25, t0); t0 += 1 / rate
    return y
def swish(r, k=1.0): return whoosh(0.35, r, 0.15, 300, 1600) * k  # a tail flick
def blink_tick(r): return clink(r, 5200, 0.02, 1.0) * 0.4
def boing(r, f0=180, dur=0.7):  # comic spring wobble
    t = tt(dur); f = f0 * (1 + 0.6 * np.exp(-t / 0.25) * np.sin(2 * np.pi * 11 * t)); return fades(np.sin(phase(f)) * np.exp(-t / 0.3) * 0.7, 0.002, 0.05)
def slide_up(r, f0=500, f1=1300, dur=0.7):  # a slide whistle asking a question
    t = tt(dur); f = np.geomspace(f0, f1, len(t)) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)); y = np.sin(phase(f)) + 0.2 * np.sin(2 * phase(f))
    return fades(y * np.interp(t, [0, 0.05, dur * 0.8, dur], [0, 0.6, 0.6, 0]) + 0.05 * bp(r.standard_normal(len(t)), 800, 4000), 0.01, 0.05)
def sting_hi(r):  # "!" alarm: a bright cluster
    y = np.zeros(ns(1.0))
    for j, n in enumerate((84, 90, 96)): addm(y, glock(m2f(n), 0.6, r, 0.9), 0.0)
    addm(y, clink(r, 3600, 0.1, 1.2) * 0.6, 0.0); return y
def lid(r):  # a ceramic lid lifted and set down
    y = np.zeros(ns(0.6)); addm(y, clink(r, 2300, 0.08, 0.9) * 0.6, 0.0); addm(y, clink(r, 1900, 0.1, 0.8) * 0.5, 0.25); return y
def squeak(r):  # the bucket's wire handle
    t = tt(0.25); return fades(np.sin(phase(1800 + 400 * np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / 0.25) * 0.25, 0.01, 0.03)
def heartbeat(r, k=1.0):  # lub-dub
    y = np.zeros(ns(0.6)); addm(y, thump(r, 52, 0.3, 1.0), 0.0); addm(y, thump(r, 58, 0.25, 0.7), 0.17); return y * k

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

# ambience: a dry breeze and far birds by day, crickets and a low wind at night, a quiet room in the kitchen
DAYS = [(0, SHOT[2]), (SHOT[4], SHOT[5]), (SHOT[7], SHOT[8]), (SHOT[9], TOTAL)]
for a, b in DAYS: bed(0.7 * breeze(D(a, b), rng(a + 3), 0.6, 0.2, 1100) + 0.5 * st(bird_chirps(D(a, b), rng(a + 4), 0.35)), a, b, -26, 0.0 if a == 0 else 0.15, 0.0 if b == TOTAL else 0.15, "day: a dry breeze, far birds" if a == 0 else None)
bed(0.8 * breeze(D(SHOT[2], SHOT[3]), rng(23), 0.7, 0.25, 900) + 0.4 * st(bird_chirps(D(SHOT[2], SHOT[3]), rng(24), 0.2, "blackbird")), SHOT[2], SHOT[3], -26, 0.15, 0.15, "sunset: breeze, an evening bird")
for a, b in [(SHOT[3], SHOT[4]), (SHOT[8], SHOT[9])]:
    bed(0.6 * breeze(D(a, b), rng(a + 7), 0.8, 0.12, 500) + 0.35 * st(crickets(D(a, b), rng(a + 8), 4)), a, b, -24, 0.2, 0.2, "night: crickets, a low wind" if a == SHOT[3] else None)
bed(0.3 * breeze(D(SHOT[6], SHOT[7]), rng(66), 0.4, 0.1, 400), SHOT[6], SHOT[7], -32, 0.1, 0.1, "kitchen: room tone")
for c in CUTS: put(whoosh(0.3, rng(c), 0.2, 400, 2200), fr(c) - 0.15, -26, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.15, "a soft whoosh on every cut and place change")

# L1 the brush on the hide (the stroke loops round the eye), the cow chewing, the tail; L2 the eyes blink in the grass
for k in range(6): put(stroke(rng(100 + k), 0.38, 1.0), fr(2 + 12 * k), -13, -0.2, "SHHF, SHHF: the brush round the second eye" if k == 0 else None)
put(st(chew(rng(106), fr(F["and"] - F["turns"]))), fr(F["turns"]), -20, 0.2, "the cow chews, unimpressed")
put(swish(rng(107)), fr(F["unimpressed"]), -18, -0.1, "a tail flick")
put(blink_tick(rng(108)), fr(BLINK2), -14, 0.1, "tik: something blinks in the grass")
put(rustle(rng(109), 0.8, 0.8, 800, 5000), fr(F["grass"]) - 0.1, -20, 0.2, "the grass rustles")
# L3 the board, the rope creaking, a dead bell
put(creak(1.2, rng(110), 60, 90), fr(F["month"] - 8), -18, 0.3, "the snapped rope creaks on its stake")
put(dull_bell(rng(111)), fr(F["sound"] + 2), -14, 0.2, "clunk: the bell lies dead in the grass")
# L4 the thorn fence: branches rustle up, crash onto the pile; the lens cranes up
put(rustle(rng(120), 0.9, 1.0, 600, 6000), fr(HEAVE0), -14, 0.2, "he heaves a thorn branch (rustle)")
put(crash_branch(rng(121)), fr(HEAVE1 + 4), -9, 0.2, "KRSSH: the branch crashes onto the fence")
put(whoosh(1.1, rng(122), 0.5, 300, 1800), fr(F["taller"] - 10), -18, 0.0, "whoosh: up the fence, taller than his hut")
# L6-L8 sunset: hooves shuffling, tail flicks; the kid's moo is in the voice, a tail flick answers it
put(hooves(rng(130), 4, 1.0, 1.0), fr(F["painted"] - 6), -18, 0.0, "the painted herd shuffles")
put(swish(rng(131), 1.2), fr(F["right"]), -14, -0.2, "the cow's tail flicks at the kid")
# L9 night: something slips under the fence (thorns rustle and snap), the cows startle; a cow is gone
put(rustle(rng(140), fr(F["under"] - F["something_2"]) + 0.2, 0.7, 500, 3000), fr(F["something_2"]), -18, 0.0, "rustle: something moving low through the grass")
put(rustle(rng(141), fr(SHAKE1 - SHAKE0), 1.0, 600, 6000), fr(SHAKE0), -12, 0.2, "the thorns rustle and snap as it squeezes under")
put(snaps(rng(142), 8, 0.7, 1.0), fr(SHAKE0 + 6), -14, 0.2)
put(hooves(rng(143), 6, 0.7, 1.2), fr(F["the_7"]), -16, -0.2, "hooves stamp inside the ring")
put(dull_bell(rng(144)), fr(F["gone"]), -13, 0.0, "clunk: a fallen bell where a cow stood")
# L10 it creeps: grass rustling in slow steps; the freeze: silence; L11 backing off into the dark
for k in range(7): put(rustle(rng(150 + k), 0.3, 0.6, 1000, 6000), fr(F["creeps"] + 9 * k), -20, -0.3 + 0.1 * k, "slow rustling steps in the grass" if k == 0 else None)
put(whoosh(0.6, rng(158), 0.1, 200, 900), fr(FREEZE) - 0.05, -18, 0.0, "the freeze")
for k in range(4): put(rustle(rng(160 + k), 0.3, 0.5, 1000, 6000), fr(F["backs"] + 10 * k), -22 - 2 * k, 0.2, "rustling away" if k == 0 else None)
# L12 morning: the cows chewing; L13 the lion licks its paw; stalks
put(st(chew(rng(170), 1.8)), fr(SHOT[4] + 6), -20, 0.0, "morning: all three chewing")
put(rustle(rng(171), 1.2, 0.6, 900, 5000), fr(F["you"]), -20, 0.0, "the grass parts on the lion")
for k in range(4): put(rustle(rng(172 + k), 0.3, 0.7, 900, 5000), fr(F["hunt"] + 8 * k), -19, -0.2, "the lion stalks" if k == 0 else None)
# L14 the explainer: spotted!
put(sting_hi(rng(180)), fr(F["spotted"]), -12, 0.0, "TING: spotted!")
# L15 the kitchen: the jar lid, the freeze
put(lid(rng(190)), fr(F["sneaking"]), -14, -0.2, "the cookie jar lid clinks")
put(clink(rng(191), 2600, 0.12, 1.0) * 0.7, fr(MUM_TURN), -12, 0.0, "clink: frozen with a hand in the jar")
# L16 the real eyes blink, the painted ones never
for t0 in (F["never"], F["blink"]): put(blink_tick(rng(200 + t0)), fr(t0 + 1), -12, -0.2, "tik, tik: the real eyes blink" if t0 == F["never"] else None)
# L17 the neighbour tiptoes, the bucket squeaks
for k in range(6): put(stroll_step(rng(210 + k), 0.3) * 0.5, fr(F["the_14"] + 10 * k), -22, 0.1, "tiptoe steps" if k == 0 else None)
put(squeak(rng(217)), fr(F["paintbrush"] - 4), -16, -0.2, "the bucket handle squeaks")
# L18 the bad eyes; L19 the confused lion; L20 the brush again (the loop)
put(boing(rng(220), 160), fr(F["crosseyed"]), -12, 0.0, "BOING: cross-eyed")
put(glock(m2f(96), 0.6, R, 1.0), fr(F["winking"] + 2), -14, 0.2, "ting: winking")
put(slide_up(rng(222)), fr(F["confused"] - 4), -14, 0.0, "a slide whistle: totally confused")
for k in range(3): put(stroke(rng(230 + k), 0.38, 1.0), fr(F["walking"] + 12 * k), -14, -0.2, "SHHF: the brush starts the next eye (into the loop)" if k == 0 else None)

# ---------------------------------------------------------------- music (draft 4: the coin-edge style, 112 bpm)
# The owner asked for music like the coin-edge short: a plucky D-minor tiptoe caper (the painting, the mystery, the night,
# the sneaking), a pompous little march (the neighbour and his fence, the mockery, his proud morning), a bright music-box
# idea (morning, the reveal, why it works, the loop); hits on the big moments.
BPM = 112; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(87)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
CAPER = dict(root=50, bass=[0, 7, 12, 7, 0, 7, 10, 7, 5, 12, 8, 5, 7, 11, 7, -5],
             stabs=[(0.5, [65, 69, 74]), (1.5, [65, 69, 74]), (2.5, [65, 69, 74]), (4.5, [67, 70, 74]), (5.5, [67, 70, 74]), (6.5, [64, 69, 73])],
             hook=[(0, 74), (0.5, 76), (1, 77), (1.75, 76), (2.5, 74), (3, 69), (4, 70), (4.5, 74), (5, 79), (6, 73), (7, 69)])
MARCH = dict(root=43, bass=[0, 7, 0, 7, 5, 0, 5, 0, 7, 2, 7, 2, 0, 7, 0, -5],
             stabs=[(0.5, [67, 71, 74]), (1.5, [67, 71, 74]), (2.5, [67, 72, 76]), (3.5, [67, 72, 76]), (4.5, [66, 69, 74]), (5.5, [66, 69, 74]), (6.5, [67, 71, 74]), (7.5, [67, 71, 74])],
             hook=[(0, 74), (0.75, 74), (1, 79), (2, 78), (2.5, 76), (3, 74), (4, 76), (4.75, 76), (5, 74), (6, 71), (7, 67)])
IDEA = dict(root=53, bass=[0, 7, 12, 7, 5, 12, 9, 5, -2, 5, 10, 5, 0, 7, 4, 7],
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
SG = lambda i: fr(SEG[i] - 3)
hit(0.0, (50, 57, 62, 65), 38, 0.85)                                                        # the loop lands here
section(0.0, SG(3), CAPER, mel=True, vel=0.85, mel_fn="pluck")                              # painting, the eyes, MISSING
section(SG(3), SG(5), MARCH, mel=True, vel=0.85, mel_fn="glock")                            # the neighbour's fence
for k in range(12):
    t0 = SG(3) + k * BEAT
    if t0 < SG(4): mput(snare(0.26 if k % 2 else 0.15, MR, 0.2), t0, 0.7, 0.1)
hit(fr(HEAVE1 + 4), (43, 50, 55, 59), 31, 0.6)
section(SG(5), SG(8), MARCH, mel=True, vel=0.6, chords=False, mel_fn="pluck")               # sunset: the village laughs
section(SG(8), fr(FREEZE), CAPER, mel=True, vel=0.55, chords=False, mel_fn="pluck")         # night: tiptoe, it creeps
hit(fr(F["gone"]), (50, 53, 57, 62), 38, 0.5)
hit(fr(FREEZE), (49, 56, 61, 64), 37, 0.5)                                                  # it freezes; the band stops
for k, n in enumerate((74, 72, 70, 69, 67, 65, 62)): mput(pluck(m2f(n), 0.4, MR, 0.6, 0.8), fr(F["backs"]) + 0.3 * k, 1.0, 0.3)
section(SG(11), fr(F["lion"]), IDEA, mel=True, vel=0.6, chords=False)                       # morning, all three there
hit(fr(F["lion"]), (53, 60, 65, 69), 41, 0.9)                                               # the thief was a lion
section(fr(F["lion"]), SG(14), IDEA, mel=True, vel=0.95, mel_fn="glock")                    # why it works
section(SG(14), fr(MUM_TURN), CAPER, mel=True, vel=0.7, chords=False, mel_fn="pluck")       # sneaking a cookie
hit(fr(MUM_TURN), (49, 52, 55, 58), 37, 0.6)
section(SG(15), SG(16), IDEA, mel=True, vel=0.6, bass=False)                                 # never blink
section(SG(16), SG(17), CAPER, mel=True, vel=0.6, chords=False, mel_fn="pluck")             # the neighbour sneaks
section(SG(17), SG(18), MARCH, mel=True, vel=0.7, mel_fn="glock")                           # his proud morning, the bad eyes
section(SG(18), SG(19), IDEA, mel=True, vel=0.55, chords=False)                             # the confused lion
section(SG(19), DUR, CAPER, mel=True, vel=0.8, mel_fn="pluck")                              # back to the brush, into the loop
for k, n in enumerate([69, 71, 73]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + tiptoe caper"); cue(SG(3), "march: the neighbour's fence"); cue(SG(8), "caper, soft: the night")
cue(fr(FREEZE), "hit: it freezes"); cue(fr(F["lion"]), "hit + bright glock idea: the reveal"); cue(SG(14), "caper: the cookie")
cue(SG(17), "march: his proud morning"); cue(SG(19), "caper into the loop"); cue(DUR - 1.5 * BEAT, "pickup + snare roll into the loop's downbeat")

key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]
sfx *= dbg(-3.0 * key)[None, :]
# a deeper dip under the words the music could cover (Whisper's listener test)
deep = np.zeros(N)
for w in words:
    if w["w"].strip('".,!?:').lower() in ("butt", "eyes", "vanished", "thorn", "fence", "lion", "lions", "surprise", "spotted", "blink", "moos", "cross-eyed", "winking", "confused", "freezes", "herd", "herd.", "brains", "stares"): deep[ns(max(0, w["s"] - 0.15)):ns(min(DUR, w["e"] + 0.1))] = 1
deep = np.convolve(deep, np.ones(ns(0.1)) / ns(0.1), "same")
mus *= dbg(-6.0 * deep)[None, :]; sfx *= dbg(-6.0 * deep)[None, :]

# ---------------------------------------------------------------- mix (music and SFX under the voice), -14 LUFS
vl = integrated(voice)
mus *= dbg((vl - 10.0) - integrated(mus))
sfx *= dbg((vl - 9.0) - integrated(sfx))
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
    fh.write(f"# Why He Painted Eyes on His Cows' Butts - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends 0.35 s after \"night?\"; the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
