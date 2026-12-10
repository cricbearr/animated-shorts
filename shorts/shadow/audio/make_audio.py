# Sound for "Lies Make Your Shadow Grow": voice (gain only) + an original score (an eerie-fun A-minor pizzicato tune with
# vibes and a music box for the building and its rule, brighter glock for the neighbours, a slow pad for dad on the
# stairs, a tight ostinato at the bus stop, a sneaky hush under the table, then a tender F-major music-box theme in the
# flat that swells through the last two lines and ends on a pickup into the frame-0 hit) ducked under the speech +
# synthesized SFX (night: crickets, far traffic, a buzzing stair bulb; day: birds, traffic, neighbours far off; the flat:
# a fridge hum and a clock; dad's steps and his grocery bags, a deep "whoom" each time a shadow grows, the plant knocked
# off and smashed, the tape measure, the door chain, KC's ting, the kid sliding under the table, plates set down, the
# lamp creaking on its cord, the spoon, the plate pushed across the table).
# No synthesized laughing or crowd voices (owner's notes). All times from audio/beats.json (../beats.py) and
# audio/cuts.json (camera cuts, `node cuts.mjs`).
# LOOP: the video ends right after "too."; the last bar is a pickup that lands on the downbeat hit at frame 0, and the
# night bed at the start uses the same seeds as the stairwell bed later.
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
from sfx_gen import whoosh, bird_chirps, breeze, babble, clink, creak, rattle, stroll_step, crickets

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[7] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
KC0 = SEG[5] - 1
PLANT_HIT, PLANT_LAND = F["knocked"] + 2, F["plant"] + 4
SLIDE0, SLIDE1 = F["under"] - 8, F["table9"] + 4
PLATE_LAND = [F["me"], F["sister"], F["plate10"] - 2]
RICE_A, RICE_B = F["skipped"] - 6, F["onto"] - 2
PUSH0, PUSH1 = F["pushed"] - 2, F["across"] + 10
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
def thud(r, f=110, big=1.0):
    t = tt(0.3); return fades(np.sin(phase(np.full(len(t), f))) * np.exp(-t / (0.06 * big)) + 0.3 * lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.03), 0.001, 0.05)
def whoom(r, dur=1.0, f0=55, f1=38, big=1.0):  # a shadow swelling: a deep sub sweep under a dark breathy whoosh
    t = tt(dur); env = np.interp(t, [0, 0.12 * dur, dur], [0, 1, 0]) ** 1.3
    sub = np.sin(phase(np.geomspace(f0, f1, len(t)))) * env
    air = lp(colored(len(t), r, 1.0), 700) * env * 0.5
    return fades((sub + air) * 0.6 * big, 0.01, 0.1)
def slide_whistle(r, f0, f1, dur):
    t = tt(dur); return fades(np.sin(phase(np.geomspace(f0, f1, len(t)))) * 0.3 * (1 + 0.05 * np.sin(2 * np.pi * 6 * t)), 0.01, 0.05)
def pot_smash(r):  # terracotta breaking on paving: a thump, a cluster of hard clinks, soil patter
    y = np.zeros(ns(1.0)); addm(y, thud(r, 90, 1.2) * 1.2, 0)
    for k in range(14): addm(y, clink(r, r.uniform(1400, 3800), 0.07, 1.2) * r.uniform(0.3, 0.8), r.uniform(0, 0.12))
    addm(y, rattle(0.4, r, 60) * 0.25, 0.05)
    return y
def tape_zip(r, dur=0.45):  # a steel tape pulled out of its case: a fast ratchet
    t = tt(dur); rate = np.interp(t, [0, dur], [60, 30])
    clicks = (np.sin(phase(rate)) > 0.92).astype(float)
    return fades(bp(clicks, 1500, 6000) * 0.7 + 0.15 * bp(r.standard_normal(len(t)), 3000, 8000) * np.exp(-t / 0.3), 0.003, 0.05)
def chain_rattle(r):
    y = np.zeros(ns(0.6))
    for k in range(9): addm(y, clink(r, r.uniform(2500, 5000), 0.05, 1.3) * r.uniform(0.3, 0.7), 0.04 * k + r.uniform(0, 0.02))
    return y
def plate_down(r, empty=False):  # a steel plate set on a wooden table
    t = tt(0.6); f = r.uniform(900, 1200) if not empty else 760
    ring = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t / (0.18 if empty else 0.08)) * 0.25
    th = 0.5 * thud(r, 160, 0.5); th = np.pad(th, (0, max(0, len(t) - len(th))))[: len(t)]
    return fades(ring + th, 0.001, 0.05)
def scrape(r, dur):  # a plate slid across a table
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 500, 2500) * 0.25 * np.interp(t, [0, 0.1, dur - 0.1, dur], [0, 1, 1, 0]), 0.02, 0.05)
def cloth(r, dur=0.4):
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 300, 1800) * 0.3 * np.sin(np.pi * t / dur), 0.01, 0.05)
def bag_rustle(r, dur=0.3):
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 2500) * 0.18 * np.exp(-t / 0.12), 0.005, 0.05)
def steps(r, t0, t1, rate, g=1.0):
    y = np.zeros(ns(t1 - t0 + 0.3)); t = 0.0
    while t < t1 - t0: addm(y, stroll_step(r, 0.3) * r.uniform(0.7, 1.0) * g, t); t += 1 / rate * r.uniform(0.93, 1.07)
    return y
def night_bed(dur, seed, bulb=True):  # crickets, far traffic, a soft breeze, the buzzing stair bulb
    r = rng(seed); n = ns(dur)
    out = st(lp(colored(n, r, 1.0), 400) * 0.45) + st(0.12 * crickets(dur, rng(seed + 1), 3)) + breeze(dur, rng(seed + 2), 0.25, 0.1, 700)
    if bulb: out += st(0.025 * np.sign(np.sin(2 * np.pi * 100 * np.arange(n) / SR)) * (0.7 + 0.3 * smooth_noise(n, r, 0.5)))
    return out
def day_bed(dur, seed, people=0.6, kids=False):
    r = rng(seed); n = ns(dur)
    out = st(lp(colored(n, r, 1.0), 500) * 0.55) + st(0.6 * bird_chirps(dur, rng(seed + 1), 0.6)) + breeze(dur, rng(seed + 2), 0.3, 0.12, 900)
    if people: out += st(people * 0.3 * babble(dur, rng(seed + 3), 240 if kids else 150, 1.0, rate=4.2, active=0.5))
    return out
def flat_bed(dur, seed):  # a fridge hum and a wall clock
    r = rng(seed); n = ns(dur); t = np.arange(n) / SR
    hum = (np.sin(2 * np.pi * 50 * t) + 0.4 * np.sin(2 * np.pi * 100 * t)) * 0.05 + lp(colored(n, r, 1.0), 300) * 0.2
    y = st(hum)
    tick = np.zeros(n)
    for k in range(int(dur)): addm(tick, clink(r, 3200 if k % 2 else 2700, 0.03, 0.8) * 0.12, k + 0.05)
    return y + st(tick)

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
Dd = lambda a, b: fr(b - a) + 0.5

bed(night_bed(Dd(0, SHOT[2]), 61), 0, SHOT[2], -21, 0.0, 0.05, "night stairwell: crickets, far traffic, the buzzing bulb")
bed(day_bed(Dd(SHOT[2], SHOT[3]), 62), SHOT[2], SHOT[3], -22, 0.05, 0.05, "day: birds, traffic, neighbours far off")
bed(day_bed(Dd(SHOT[3], SHOT[4]), 63, 0.4), SHOT[3], SHOT[4], -22, 0.05, 0.05)
bed(night_bed(Dd(SHOT[4], SHOT[5]), 61), SHOT[4], SHOT[5], -21, 0.05, 0.05, "the stairwell again (same seed as frame 0)")
bed(day_bed(Dd(SHOT[5], SHOT[6]), 64, 0.7, True), SHOT[5], SHOT[6], -22, 0.05, 0.05, "bus stop: kids chattering far off (no laughs)")
bed(flat_bed(Dd(SHOT[6], TOTAL), 65), SHOT[6], TOTAL, -24, 0.05, 0.0, "the flat: fridge hum, wall clock")
for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -24, 0.25 * ((c % 3) - 1))
cue(0, "a soft whoosh on every cut")

# L1-L3 dad's steps up the stairs, his bags; the shadows swell
put(st(steps(rng(100), 0.0, 4.0, 1.7, 0.9)), 0.02, -16, 0.2, "dad's tired steps up the stairs")
for k in range(4): put(bag_rustle(rng(101 + k)), 0.3 + 0.95 * k, -22, 0.25)
put(st(whoom(rng(105), 1.6, 60, 40, 0.8)), 0.0, -14, 0, "the giant shadow on frame 1 (low whoom)")
put(st(whoom(rng(106), 1.2, 58, 36, 1.0)), fr(F["grow1"]) - 0.1, -12, 0, "it swells on 'grow'")
put(whoosh(0.4, rng(107), 0.2, 900, 3000), fr(F["fib"]), -20, -0.2, "the tiny fib: a small stretch")
put(st(whoom(rng(108), 0.7, 90, 60, 0.5)), fr(F["stretches"]) - 0.05, -18, 0)
put(st(whoom(rng(109), 1.6, 50, 30, 1.2)), fr(F["big3"]) - 0.1, -10, 0, "the big one: the stairs swallowed (deep whoom)")
put(st(steps(rng(110), 0, 2.2, 3.0, 0.4)), fr(SEG[2]) + 0.1, -22, 0.5, "the resident tiptoes")
put(slide_whistle(R, 900, 1300, 0.5), fr(F["staircase"]), -24, -0.3, "the uncle whistles innocently")
# L4 the plant
put(st(whoom(rng(120), 0.8, 70, 45, 0.8)), fr(F["shadow4"]) - 0.05, -14, 0.3, "her shadow lunges")
put(clink(rng(121), 700, 0.2, 0.6) + 0.0, fr(PLANT_HIT), -12, 0.4, "knock: the pot leaves its bracket")
put(slide_whistle(R, 1400, 300, fr(PLANT_LAND - PLANT_HIT)), fr(PLANT_HIT) + 0.02, -18, 0.4, "the fall")
put(pot_smash(rng(122)), fr(PLANT_LAND), -6, 0.3, "CRASH: the pot smashes in the courtyard")
put(cymbal(0.4, R, 1.0, 0.8), fr(PLANT_LAND), -22, 0.3)
# L5 the tape measure
put(tape_zip(rng(130)), fr(F["checks"]), -14, 0.2, "zzzip: the landlord's tape")
put(tape_zip(rng(131), 0.35), fr(F["measuring"]) - 0.1, -14, -0.3, "zzzip: mom's tape")
put(glock(m2f(91), 0.4, R, 0.5), fr(F["grounded"]), -20, -0.2, "grounded (a ting)")
# L6-L7 dad again; KC; the gossips
put(st(steps(rng(140), 0, fr(SEG[7] - SEG[5]), 1.8, 0.9)), fr(SEG[5]) - 0.2, -16, 0.1, "dad's steps, across the courtyard and up")
for k in range(5): put(bag_rustle(rng(141 + k)), fr(SEG[5]) + 0.2 + 1.3 * k, -23, 0.2)
put(glock(m2f(100), 0.4, R, 0.6), fr(KC0) + 0.15, -20, 0.4, "KC peeks (ting)")
put(st(whoom(rng(150), 1.8, 52, 32, 1.1)), fr(F["biggest6"]) - 0.15, -11, 0, "the biggest shadow in the building")
put(st(whoom(rng(151), 2.0, 60, 40, 0.8)), fr(F["climbs"]) - 0.1, -14, 0, "it climbs ahead of him")
put(chain_rattle(rng(152)), fr(F["here"]) - 0.35, -14, -0.4, "the door chain rattles")
# L8 the bus stop (no laughs)
put(st(whoosh(0.3, rng(160), 0.15, 800, 3000)), fr(F["hey"]) - 0.1, -20, 0.3, "pointing")
put(glock(m2f(86), 0.4, R, 0.6), fr(F["boy"]) + 0.1, -21, -0.2, "sweat drop (plink)")
# L9-L10 under the table; three plates
put(st(steps(rng(170), 0, fr(SLIDE0 - SHOT[6]), 3.0, 0.4)), fr(SHOT[6]) + 0.05, -20, 0.4, "the kid creeps in")
put(cloth(rng(171), fr(SLIDE1 - SLIDE0)), fr(SLIDE0), -14, 0.2, "slides under the table")
put(st(whoosh(0.4, rng(172), 0.2, 300, 1500)), fr(SLIDE0) + 0.05, -20, 0.2)
for i, f0 in enumerate(PLATE_LAND): put(plate_down(rng(180 + i), i == 2), fr(f0), -11 if i < 2 else -9, -0.2 + 0.2 * i, "plates set down (the last one hollow)" if i == 0 else None)
put(glock(m2f(81), 0.35, R, 1.2), fr(PLATE_LAND[2]) + 0.1, -18, 0, "the empty plate (a soft note)")
# L11-L12 "I already ate." the lamp swings, the shadow rises
put(creak(1.6, rng(190), 60, 90) * 0.4, fr(F["shadow12"]) - 0.15, -18, 0, "the lamp creaks on its cord")
put(st(whoom(rng(191), 2.2, 48, 30, 1.3)), fr(F["grew12"]) - 0.2, -9, 0, "his shadow rises over the whole wall")
# L14 the spoon
for f0, p in ((RICE_A, -0.3), (RICE_B, 0.3)): put(clink(rng(200 + f0), 2600, 0.12, 0.8), fr(f0 + 12), -16, p, "his spoonfuls onto their plates" if f0 == RICE_A else None)
# L15-L16 the plate pushed across; the kid's shadow grows too
put(scrape(rng(210), fr(PUSH1 - PUSH0)), fr(PUSH0), -14, 0.2, "the plate slides across")
put(creak(1.4, rng(211), 60, 90) * 0.4, fr(F["first"]) - 0.2, -19, 0, "the lamp swings again")
put(st(whoom(rng(212), 2.0, 56, 36, 1.2)), fr(F["grew16"]) - 0.3, -10, 0, "his shadow grows too")

# ---------------------------------------------------------------- music (92 bpm)
BPM = 92; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(87)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
# chords as (root midi, triad offsets); one chord per bar (4 beats) unless `beats` says otherwise
AMIN = [(45, [0, 3, 7]), (41, [0, 4, 7]), (48, [0, 4, 7]), (40, [0, 4, 7])]          # Am F C E
DADP = [(45, [0, 3, 7]), (43, [0, 4, 7]), (41, [0, 4, 7]), (40, [0, 4, 7])]          # Am G F E
TENDER = [(41, [0, 4, 7]), (45, [0, 3, 7]), (46, [0, 4, 7]), (48, [0, 4, 7])]        # F Am Bb C
TEARS = [(50, [0, 3, 7]), (46, [0, 4, 7]), (41, [0, 4, 7]), (48, [0, 4, 7])]         # Dm Bb F C
HOOK_A = [(0, 76), (0.75, 72), (1.5, 69), (2, 71), (3, 72), (4, 77), (4.75, 76), (5.5, 72), (6, 74), (7, 68)]
HOOK_T = [(0, 72), (1, 69), (1.5, 70), (2, 72), (3, 77), (4, 76), (5, 72), (6, 74), (6.5, 72), (7, 70)]
def section(t0, t1, prog, bass="walk", stabs=True, padv=0.0, mel=None, mel_fn="musicbox", vel=1.0, brushes=False, arps=False):
    b, k = t0, 0
    while b < t1 - 0.05:
        for ci in range(2):  # two chords per 8-beat phrase
            root, tri = prog[(k * 2 + ci) % len(prog)]; cb = b + ci * 4 * BEAT
            if cb >= t1: break
            if bass == "walk":
                for j, s in enumerate([0, 7, 12, 7]): x = cb + j * BEAT; x < t1 and mput(pluck(m2f(root - 12 + s), 0.65 * vel, MR, 0.45, 0.45), x, 1.0, -0.15)
            elif bass == "ostinato":
                for j in range(8): x = cb + j * BEAT / 2; x < t1 and mput(pluck(m2f(root - 12 + (0 if j % 2 == 0 else 12)), 0.55 * vel, MR, 0.25, 0.5), x, 1.0, -0.15)
            elif bass == "soft":
                mput(pluck(m2f(root - 12), 0.5 * vel, MR, 1.2, 0.3), cb, 1.0, -0.1)
            if stabs:
                for off in (1, 3):
                    if cb + off * BEAT < t1:
                        for nn in tri: mput(vibes(m2f(root + 12 + nn), 0.16 * vel, MR, 0.5, damp=0.18), cb + off * BEAT, 1.0, 0.25)
            if arps:
                for j in range(8):
                    x = cb + j * BEAT / 2
                    if x < t1: mput(glock(m2f(root + 24 + tri[j % 3] + (12 if j >= 6 else 0)), 0.12 * vel, MR, 0.6), x, 1.0, 0.3)
            if padv > 0: mput(pad([m2f(root + nn) for nn in tri], min(4 * BEAT, t1 - cb), padv * vel, MR, att=0.5, rel=0.8, warm=800), cb)
            if brushes:
                for j in range(4):
                    if cb + j * BEAT < t1: mput(brush(0.13 * vel * (1.2 if j % 2 else 0.8), MR, 0.3, swish=(j % 2 == 1)), cb + j * BEAT, 1.0, 0.05)
        if mel:
            for off, nn in mel:
                if b + off * BEAT < t1:
                    x = musicbox(m2f(nn), 0.3 * vel, MR, 1.2) if mel_fn == "musicbox" else glock(m2f(nn), 0.2 * vel, MR, 0.8) if mel_fn == "glock" else pluck(m2f(nn), 0.32 * vel, MR, 0.7, 0.85)
                    mput(x, b + off * BEAT, 1.0, 0.35)
        b += 8 * BEAT; k += 1
def hit(t, notes=(57, 60, 64, 69), lo=33, g=1.0):
    mput(timpani(m2f(lo), 0.8 * g, MR, 1.8), t)
    for n in notes: mput(vibes(m2f(n), 0.4 * g, MR, 1.4), t, 1.0, 0.2)
hit(0.0, (57, 60, 64, 69), 33, 0.8)                                                            # frame 0: the loop lands here (A minor)
section(0.0, fr(SEG[3]), AMIN, mel=HOOK_A, mel_fn="musicbox", vel=0.85, brushes=True)           # the building and its rule
section(fr(SEG[3]), fr(SEG[5]), AMIN, mel=HOOK_A, mel_fn="glock", vel=0.9, brushes=True)        # the neighbours
hit(fr(PLANT_LAND), (60, 64, 69, 72), 36, 0.5)
section(fr(SEG[5]), fr(SEG[7]), DADP, bass="soft", stabs=False, padv=0.12, mel=HOOK_A, mel_fn="pluck", vel=0.8)   # dad on the stairs
section(fr(SEG[7]), fr(SEG[8]), AMIN, bass="ostinato", stabs=True, vel=0.85)                   # the bus stop
section(fr(SEG[8]), fr(SEG[10]), AMIN, bass="soft", stabs=True, padv=0.06, vel=0.6)             # hiding under the table, the plates
section(fr(SEG[10]), fr(SEG[12]), TENDER, bass="soft", stabs=False, padv=0.12, mel=HOOK_T, mel_fn="musicbox", vel=0.85)   # "I already ate."
mput(timpani(m2f(29), 0.5, MR, 2.0), fr(F["grew12"]) - 0.1)
section(fr(SEG[12]), fr(SEG[14]), TEARS, bass="soft", stabs=False, padv=0.15, mel=HOOK_T, mel_fn="musicbox", vel=0.9)      # he never ate
section(fr(SEG[14]), DUR, TENDER, bass="walk", stabs=True, padv=0.17, mel=HOOK_T, mel_fn="glock", vel=1.0, arps=True)       # "I'm full, Dad." -> both shadows
mput(cymbal(0.5, MR, 2.5, 0.6), fr(F["grew16"]) - 0.2, 0.6)
# the pickup: G#-B-C on the last three half-beats with a soft snare roll, landing on the frame-0 A-minor hit when it loops
for k, n in enumerate([68, 71, 72]): mput(glock(m2f(n + 12), 0.45, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.6, DUR - 0.03, 0.08, 0.4, MR): mput(snare(vv, MR, 0.2), t0, 0.5, 0.0)
mus = mus[:, :N]
ir = make_ir(1.2, 3); mus = 0.75 * mus + 0.25 * convolve_st(mus, ir)[:, :N]
cue(0, "music: A-minor hit + eerie-fun pizzicato, music box"); cue(fr(SEG[3]), "brighter glock: the neighbours")
cue(fr(SEG[5]), "slow pad: dad on the stairs"); cue(fr(SEG[7]), "ostinato: the bus stop"); cue(fr(SEG[8]), "hush: under the table")
cue(fr(SEG[10]), "tender F major music box"); cue(fr(SEG[12]), "D minor: he never ate"); cue(fr(SEG[14]), "swell to the end")
cue(DUR - 1.5 * BEAT, "pickup G#-B-C + soft snare roll into the loop's downbeat")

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
tail = ns(0.006); mix[:, N - tail:] *= np.linspace(1, 0.4, tail)[None, :]
g = dbg(-14.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max(0)
lim = dbg(-1.2); gain = np.minimum(1, lim / np.maximum(pk, 1e-9))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004))
mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# Lies Make Your Shadow Grow - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"too.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
