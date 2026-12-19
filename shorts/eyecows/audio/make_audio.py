# Sound for "Why He Painted Eyes on His Cows' Butts": voice (gain only) + an original score (draft 2: sneaky detective
# jazz in D minor, after the owner turned down draft 1's suspense score), ducked under the speech. Synthesized SFX: the brush on the hide, the rope creak, the dull bell, thorn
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
from instruments import pluck, vibes, glock, brush, timpani, pad, m2f, snare, snare_roll, brass, cymbal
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

# ---------------------------------------------------------------- music: sneaky detective jazz (draft 2, 104 bpm swing, D minor)
# The owner didn't like draft 1's suspense score. This one is a cartoon-mystery jazz combo: a walking upright bass, swung
# brushes and a ride, muted vibes comping, a muted horn line on the big moments; sparse and eerie at night, stopping dead on
# the freeze; a full-band hit on "lion"; tiptoe bass for the cookie and the neighbour's night visit.
BPM = 104; BEAT = 60 / BPM; SW = 2 / 3   # swing: the off-beat eighth lands 2/3 through the beat
mus = np.zeros((2, N + ns(4))); MR = rng(87)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
PROG = [(38, [50, 53, 57, 60]), (34, [50, 53, 57, 58]), (31, [50, 53, 55, 58]), (33, [49, 52, 55, 57])]  # Dm7 Bbmaj7 Gm7 A7
def bar_at(t0, i): return PROG[i % len(PROG)]
def walk(t0, t1, vel=0.75, start=0, stac=False):  # walking bass, quarter notes, chromatic approach into each bar
    t, i = t0, start
    while t < t1 - 0.05:
        root, ch = bar_at(t, i); nxt = bar_at(t, i + 1)[0]
        notes = [root, root + (3 if (ch[1] - ch[0]) == 3 else 4), root + 7, nxt + (1 if (i % 2) else -1)]
        for k, n in enumerate(notes):
            tk = t + k * BEAT
            if tk < t1: mput(pluck(m2f(n), vel * (1.0 if k == 0 else 0.82), MR, 0.22 if stac else 0.55, 0.28, 0.13), tk, 1.0, -0.12)
        t += 4 * BEAT; i += 1
def drums(t0, t1, vel=0.6, ride=True):  # swung brushes: swish on 2 and 4, taps in swing eighths, a ride "ding-da-ding"
    t, j = t0, 0
    while t < t1 - 0.02:
        if j % 2 == 1: mput(brush(0.22 * vel, MR, 0.35, swish=True), t, 1.0, 0.05)
        else: mput(brush(0.12 * vel, MR, 0.2), t, 1.0, 0.05)
        if ride:
            mput(clink(MR, 6200, 0.25, 1.6) * 0.16 * vel, t, 1.0, 0.3)
            if j % 2 == 1: mput(clink(MR, 6000, 0.18, 1.6) * 0.1 * vel, t + SW * BEAT, 1.0, 0.3)
        t += BEAT; j += 1
def comp(t0, t1, vel=0.5, start=0):  # muted vibes stabs on the "and" of 2 and on 4
    t, i = t0, start
    while t < t1 - 0.05:
        _, ch = bar_at(t, i)
        for off in (1 + SW, 3):
            if t + off * BEAT < t1:
                for n in ch: mput(vibes(m2f(n + 12), 0.16 * vel, MR, 0.35, damp=0.12, trem_depth=0.0), t + off * BEAT, 1.0, 0.25)
        t += 4 * BEAT; i += 1
def horn(t0, phrase, vel=0.5):  # a muted horn line: (beat offset, midi, length in beats)
    for off, n, L in phrase: mput(brass(m2f(n), L * BEAT * 0.9, vel, MR, kind="soft", rel=0.12), t0 + off * BEAT, 0.8, 0.15)
THEME = [(0, 62, 1.5), (1 + SW, 65, 0.5), (2, 64, 0.5), (2 + SW, 62, 0.5), (3, 61, 1.0), (4, 62, 2.0), (6.5, 57, 0.5), (7, 60, 1.0)]
def sting(t, notes=(50, 57, 60, 65), g=0.8):  # a band hit: bass, kick, vibes cluster, horn stab
    mput(timpani(m2f(26), 0.7 * g, MR, 1.4), t); mput(pluck(m2f(38), 0.9 * g, MR, 1.0, 0.3), t, 1.0, -0.1)
    for n in notes: mput(vibes(m2f(n + 12), 0.3 * g, MR, 1.4, damp=0.6), t, 1.0, 0.2)
    for n in notes[1:]: mput(brass(m2f(n), 0.35, 0.45 * g, MR, kind="stab", rel=0.2), t, 0.6, 0.1)
def eerie(t0, t1, vel=0.18):  # far vibes with tremolo over the night
    t, k = t0, 0
    while t < t1 - 0.3:
        mput(vibes(m2f([86, 84, 81, 85][k % 4]), vel, MR, 2.0, trem=6.5, trem_depth=0.5), t, 1.0, 0.4 * (1 if k % 2 else -1)); t += 2 * BEAT; k += 1

S5, S8, S11, S12, S13, S14, S15, S16, S17, S19 = (fr(SEG[i] - 3) for i in (5, 8, 11, 12, 13, 14, 15, 16, 17, 19))
# day mystery: the combo sneaks in; the horn plays the theme under the hook
sting(0.0, (50, 57, 60, 65), 0.6)
walk(0.0, S5, 0.78); drums(0.0, S5, 0.6); comp(0.0, S5, 0.5); horn(0.0, THEME, 0.32)
cue(0, "music: walking bass + swung brushes + muted vibes, a muted horn theme (sneaky detective jazz)")
mput(vibes(m2f(81), 0.35, MR, 1.6, trem=7, trem_depth=0.5), fr(BLINK2), 1.0, 0.3); cue(fr(BLINK2), "a trembling vibes note: something blinks")
sting(fr(HEAVE1 + 4), (41, 48, 53, 57), 0.4)
# sunset: the groove carries on, lighter (no mocking stings)
walk(S5, S8, 0.6, 2); drums(S5, S8, 0.45); comp(S5, S8, 0.4, 2)
# night: bass and eerie vibes only, a brush pulse; everything stops on the freeze
walk(S8, fr(FREEZE), 0.55, 0, stac=True); drums(S8, fr(FREEZE), 0.3, ride=False); eerie(S8, fr(FREEZE))
cue(S8, "night: sparse staccato bass, a soft brush pulse, far trembling vibes")
sting(fr(F["gone"]), (50, 53, 56, 60), 0.45)
mput(st(cymbal(0.12, MR, 1.2, 0.5)), fr(FREEZE) - 0.4, 0.4)
mput(vibes(m2f(87), 0.25, MR, 3.0, trem=9, trem_depth=0.6), fr(FREEZE), 1.0, 0.0); cue(fr(FREEZE), "the band stops dead: it freezes")
for k, n in enumerate((50, 48, 46, 45, 43, 41, 38)): mput(pluck(m2f(n), 0.5, MR, 0.5, 0.3), fr(F["backs"]) + 0.3 * k, 1.0, -0.1)
cue(fr(F["backs"]), "a falling bass line: it backs away")
# morning: the groove comes back, relaxed
walk(S11, S12, 0.55); drums(S11, S12, 0.35); comp(S11, S12, 0.35)
# the reveal: a band hit on "lion", the full groove with the horn theme up an octave of energy
sting(fr(F["lion"]), (50, 57, 60, 65), 1.0); cue(fr(F["lion"]), "BAND HIT: the thief was a lion")
walk(fr(F["lion"]), S14, 0.85); drums(fr(F["lion"]), S14, 0.75); comp(fr(F["lion"]), S14, 0.55); horn(fr(F["lion"]) + BEAT, THEME, 0.45)
mput(vibes(m2f(93), 0.4, MR, 1.2), fr(F["spotted"]), 1.0, 0.2)
# the cookie: tiptoe staccato bass, then a hit as Mom turns
walk(S14, fr(MUM_TURN), 0.6, 1, stac=True); comp(S14, fr(MUM_TURN), 0.35, 1)
sting(fr(MUM_TURN), (49, 52, 55, 58), 0.6); cue(fr(MUM_TURN), "hit: Mom turns around")
# never blink: just vibes
for t0 in (F["eyes_3"], F["blink"]): mput(vibes(m2f(86), 0.3, MR, 1.2), fr(t0), 1.0, 0.2)
# the neighbour's night visit: tiptoe bass and brushes
walk(S16, S17, 0.55, 3, stac=True); drums(S16, S17, 0.35, ride=False)
# morning, the bad eyes and the confused lion: the groove, light
walk(S17, S19, 0.6, 0); drums(S17, S19, 0.45); comp(S17, S19, 0.4)
# into the loop: the theme again, a snare pickup landing on the frame-0 hit
walk(S19, DUR, 0.75, 0); drums(S19, DUR, 0.55); comp(S19, DUR, 0.45); horn(S19, THEME[:5], 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.5, MR): mput(snare(vv, MR, 0.2), t0, 0.5, 0.0)
mus = mus[:, :N]
ir = make_ir(0.8, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(DUR - 0.62, "snare pickup into the loop's downbeat")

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
