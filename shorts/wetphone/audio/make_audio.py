# Sound for "Why He Never Puts a Wet Phone in Rice": voice (gain only) + an original score in the coin-edge style the
# owner liked (a plucky tiptoe caper, a pompous little march for the buddy's rice plan, a bright music-box idea for the
# reveal), ducked under the speech. Synthesized SFX: the two phones plunking into the pool, drips, running steps on the
# deck, taps on the palm, the phone set on the sill, rice hissing and rattling in the sack, grains ticking into the port,
# the clock, the plug, the bang, the phone's wake-up chime, the call tone, sand pouring, a spoon in a bowl. No
# synthesized laughs, voices or crowd chatter (the owner had those removed before); the party gets a few claps only.
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends 0.35 s after "done?"; the last bar's pickup lands on the frame-0 hit and the splash.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, m2f, snare, snare_roll, musicbox, triangle
from sfx_gen import whoosh, breeze, clink, bird_chirps, crickets, stroll_step, bubbles, rattle, applause

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[15] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
REL1 = TOTAL - 4
TAP0, TAP1 = F["taps"] - 4, F["and_2"] - 2
ON_SILL = F["it_2"] + 2
DUMP = F["phone_3"] + 4
SHAKE0, SHAKE1 = F["shakes"] - 4, F["enjoy"] - 2
POUR0, POUR1 = F["tips"] - 6, F["nobody"] - 2
GRAIN_IN = [F["three"] + 2, F["grains"] + 4, F["straight"] + 4]
DIG = [F["digs"] - 2, F["again"] - 6, F["again_2"] - 6]
PLUG, BANG, ROLL0, LIGHTS_UP = F["plugs"] + 6, F["table"] - 2, F["and_6"] + 14, F["lights"]
SAND0, CALL0 = F["filling"] - 6, F["the_14"] - 4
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
def plunk(r, k=1.0):  # a phone dropping into a pool: a hollow "bloop", a slap, a bubble trail
    dur = 1.2; t = tt(dur); n = len(t)
    blo = np.sin(phase(np.geomspace(260, 900, n) * (1 + 0 * t))) * np.exp(-t / 0.05) * 0.9
    slap = bp(r.standard_normal(n), 400, 6000) * np.exp(-t / 0.025) * 0.8
    bub = bubbles(dur, r, 120 * np.exp(-t / 0.4) + 4, 500, 2600, (0.006, 0.025), np.exp(-t / 0.5)) * 0.7
    return fades((blo + slap + bub) * k, 0.0, 0.2)
def drip(r, k=1.0):  # one water drop landing
    t = tt(0.12); f = r.uniform(1300, 2200); return fades(np.sin(phase(f * (1 + 6 * t))) * np.exp(-t / 0.018) * k, 0.0005, 0.02)
def drips(r, dur, rate=4.0, k=1.0):
    y = np.zeros(ns(dur + 0.2)); t0 = r.uniform(0, 0.2)
    while t0 < dur: addm(y, drip(r, r.uniform(0.4, 1.0)), t0); t0 += r.exponential(1 / rate)
    return y * k
def slap_step(r, k=1.0):  # a wet bare foot / sneaker slapping the deck
    t = tt(0.12); return fades((bp(r.standard_normal(len(t)), 500, 4000) * np.exp(-t / 0.02) + 0.6 * thump(r, 110, 0.12, 0.5)) * k, 0.0005, 0.02)
def tap(r, k=1.0):  # a phone tapped on a palm: a soft dull pat
    t = tt(0.1); return fades((lp(r.standard_normal(len(t)), 1400) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.02)) * k, 0.0005, 0.02)
def set_down(r, k=1.0):  # the phone's edge set on the painted sill
    y = np.zeros(ns(0.2)); addm(y, clink(r, 2100, 0.06, 0.7) * 0.6, 0.0); addm(y, tap(r, 0.6), 0.0); return y * k
def rice_hiss(r, dur, k=1.0, lo=2500, hi=11000):  # rice pouring / shifting: a dense fine crackle
    t = tt(dur); g = np.interp(t, [0, 0.05, dur * 0.8, dur], [0, 1, 0.8, 0]) * (0.7 + 0.3 * np.abs(smooth_noise(len(t), r, 25)))
    y = hp(bp(r.standard_normal(len(t)), lo, hi), 1500) * g * 0.5
    for _ in range(int(60 * dur)): addm(y, clink(r, r.uniform(3500, 9000), 0.008, 1.5) * r.uniform(0.03, 0.12), r.uniform(0, dur))
    return fades(y * k, 0.005, 0.05)
def rice_shake(r, dur, rate=6.4, k=1.0):  # the sack shaken like popcorn: maraca-like rice bursts on each shake
    y = np.zeros(ns(dur + 0.3)); t0 = 0.0
    while t0 < dur: addm(y, rice_hiss(r, 0.13, 1.0, 2000, 10000) + thump(r, 140, 0.13, 0.3)[: ns(0.13)], t0); t0 += 1 / rate
    return y * k
def tick(r, f=3800, k=1.0):  # a tiny grain click / a clock tick
    return clink(r, f, 0.025, 1.3) * k
def clock_ticks(r, dur, k=1.0):
    y = np.zeros(ns(dur + 0.1))
    for j in range(int(dur)): addm(y, tick(r, 2600 if j % 2 else 3100, 0.5), j + 0.02)
    return y * k
def spin(r, dur):  # the clock hands spinning forward (time passes): a fast ratchet
    y = np.zeros(ns(dur + 0.1)); t0 = 0.0; i = 0
    while t0 < dur: addm(y, tick(r, 3000 + 200 * (i % 3), 0.35), t0); t0 += 0.045; i += 1
    return y
def plug_click(r): y = np.zeros(ns(0.3)); addm(y, clink(r, 1800, 0.04, 0.8) * 0.8, 0.0); addm(y, thump(r, 300, 0.05, 0.3), 0.0); return y
def sad_bwomp(r):  # "nothing": a comic droop, two plucks falling
    y = np.zeros(ns(1.2)); addm(y, pluck(m2f(50), 0.5, r, 0.6, 0.4), 0.0); addm(y, pluck(m2f(45), 0.55, r, 0.9, 0.35), 0.28); return y
def chime(r):  # the phone waking up: a bright three-note chime
    y = np.zeros(ns(1.6))
    for j, n in enumerate((84, 88, 91)): addm(y, glock(m2f(n), 0.55, r, 1.2), j * 0.11)
    addm(y, triangle(0.25, r, 1.2, 2640.0), 0.22); return y
def call_tone(r):  # a video call connecting: two soft blips
    y = np.zeros(ns(0.6)); addm(y, vibes(m2f(79), 0.4, r, 0.5), 0.0); addm(y, vibes(m2f(86), 0.45, r, 0.6), 0.16); return y
def spoon(r): return clink(r, 2900, 0.1, 1.0) * 0.6
def chomp(r): t = tt(0.16); return fades(bp(r.standard_normal(len(t)), 300, 2200) * np.sin(np.pi * t / 0.16) ** 2 * 0.35, 0.002, 0.02)
def sand_pour(r, dur): t = tt(dur); g = np.interp(t, [0, 0.1, dur * 0.85, dur], [0, 1, 1, 0]); return fades(lp(bp(r.standard_normal(len(t)), 600, 7000), 5000) * g * 0.45, 0.01, 0.06)
def shimmer(r, dur):  # the starch dust: a faint glittery air
    y = np.zeros(ns(dur + 0.2))
    for _ in range(int(14 * dur)): addm(y, glock(m2f(int(r.uniform(91, 100))), 0.08, r, 0.5), r.uniform(0, dur))
    return y
def bonk(r): y = np.zeros(ns(0.4)); addm(y, thump(r, 200, 0.2, 0.6), 0.0); addm(y, clink(r, 900, 0.06, 0.6) * 0.4, 0.0); return y

# ---------------------------------------------------------------- SFX stem
sfx = np.zeros((2, N)); R = rng(61)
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

# ambience: the backyard (birds, a breeze, the pool lapping), the kitchen by day (room tone, far birds), at night
# (crickets through the open window, the breeze), in the morning (birds)
for a, b in [(0, SHOT[2]), (SHOT[11], SHOT[12]), (SHOT[14], TOTAL)]:
    bed(0.6 * breeze(D(a, b), rng(a + 3), 0.5, 0.15, 1300) + 0.5 * st(bird_chirps(D(a, b), rng(a + 4), 0.4)) + 0.4 * st(bubbles(D(a, b), rng(a + 5), 2.0, 300, 900, (0.01, 0.04))), a, b, -27, 0.0 if a == 0 else 0.15, 0.0 if b == TOTAL else 0.15, "backyard: breeze, birds, the pool lapping" if a == 0 else None)
for a, b in [(SHOT[2], SHOT[4]), (SHOT[6], SHOT[7]), (SHOT[8], SHOT[9]), (SHOT[12], SHOT[13])]:
    bed(0.35 * breeze(D(a, b), rng(a + 7), 0.4, 0.1, 500) + 0.3 * st(bird_chirps(D(a, b), rng(a + 8), 0.15)), a, b, -30, 0.15, 0.15, "kitchen: room tone, birds outside" if a == SHOT[2] else None)
for a, b in [(SHOT[5], SHOT[6]), (SHOT[13], SHOT[14])]:
    bed(0.5 * breeze(D(a, b), rng(a + 9), 0.7, 0.2, 600) + 0.35 * st(crickets(D(a, b), rng(a + 10), 3)), a, b, -26, 0.2, 0.2, "night: crickets through the open window, the breeze" if a == SHOT[5] else None)
for c in CUTS: put(whoosh(0.3, rng(c), 0.2, 400, 2200), fr(c) - 0.15, -27, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.15, "a soft whoosh on every cut and place change")

# L1 the two phones plunk into the pool (frame 0: they hit the water ~0.3 s in); drips; the buddy sprints for the house
put(plunk(rng(100), 1.0), fr(9), -9, -0.15, "BLOOP, BLOOP: the two phones hit the pool")
put(plunk(rng(101), 0.9), fr(12), -10, 0.2)
put(drips(rng(102), fr(F["near"] - F["and"]), 5.0), fr(F["and"] - 2), -18, -0.1, "drip drip: the phone held up dripping")
for k in range(7): put(slap_step(rng(110 + k)), fr(F["and"] + 2 + 7 * k), -18 - 1.5 * k, 0.15 + 0.06 * k, "slap slap: the buddy sprints for the house" if k == 0 else None)
# L2 the taps on the palm, the droplets; the phone set on the sill; the breeze at the window
f0 = TAP0
while f0 < TAP1: put(tap(rng(120 + f0)), fr(f0 + 2), -12, 0.0); put(drip(rng(130 + f0), 0.6), fr(f0 + 5), -18, 0.1); f0 += 10
cue(fr(TAP0 + 2), "pat, pat: he taps it on his palm, drops flick out")
put(set_down(rng(140)), fr(ON_SILL), -12, -0.2, "tik: the phone stands on the sill")
put(breeze(1.8, rng(141), 0.8, 0.3, 1500), fr(F["open"]) - 0.2, -22, -0.3, "the breeze at the open window")
# L3 the buddy dripping on the floor
put(drips(rng(150), fr(F["and_3"] - SEG[2]), 4.0), fr(SEG[2]), -17, 0.2, "drip drip: the buddy dripping by the fridge")
# L4 into the sack (a rice crunch), the bag thumps; the shaking like popcorn
put(rice_hiss(rng(160), 0.5, 1.0) + 0, fr(DUMP), -10, -0.1, "SHHK: the phone plunges into the rice")
put(thump(rng(161), 90, 0.3, 0.8), fr(DUMP), -12, -0.1)
put(rice_shake(rng(162), fr(SHAKE1 - SHAKE0), 6.4), fr(SHAKE0), -10, 0.0, "chk-chk-chk: he shakes the sack like popcorn")
# L6 the party: a few claps; another bag poured in (a long rice hiss)
put(applause(2.2, rng(170), 22), fr(F["the_4"] - 4), -15, 0.0, "the party claps and cheers along (claps only, no voices)")
put(rice_hiss(rng(171), fr(POUR1 - POUR0 - 8), 0.9), fr(POUR0 + 8), -11, -0.1, "shhhh: another bag of rice pours in")
# L7 macro: three grains tick into the port
for k, g0 in enumerate(GRAIN_IN): put(tick(rng(180 + k), 3400 + 300 * k, 1.0), fr(g0 + 12), -10, -0.2 + 0.2 * k, "tik, tik, tik: grains slide into the port" if k == 0 else None)
put(rice_hiss(rng(183), 1.2, 0.4, 3000, 9000), fr(SHOT[4]) + 0.2, -22, 0.0)
# L8 the night: the clock ticking, the hands spinning to two and four, rice rustling each dig
put(clock_ticks(rng(190), fr(SHOT[6] - SHOT[5])), fr(SHOT[5]), -20, 0.3, "tick, tock: the kitchen clock at midnight")
for k, (a, b) in enumerate([(F["at_3"] - 8, F["two"] + 4), (F["at_4"] - 8, F["four"] + 4)]): put(spin(rng(195 + k), fr(b - a)), fr(a), -17, 0.3, "the hands whirl forward" if k == 0 else None)
for k, d in enumerate(DIG): put(rice_hiss(rng(200 + k), 0.6, 0.8), fr(d), -13, -0.1, "rice rustles: he digs the phone out again" if k == 0 else None)
# L9 the window phone in the breeze; KC peeks (a tiny glock blip)
put(breeze(2.4, rng(210), 1.0, 0.4, 1600), fr(F["the_5"] - 4), -18, -0.2, "the night breeze over the window phone")
put(glock(m2f(91), 0.35, R, 0.6), fr(F["just_2"]), -16, 0.3, "ting: KC peeks over the sill")
# L10 morning: tick at 8:55, the plug clicks in, "nothing" droops
put(clock_ticks(rng(220), 1.0), fr(SHOT[6]), -18, 0.3, "the clock: 8:55")
put(plug_click(rng(221)), fr(PLUG), -11, 0.1, "klik: the plug goes in")
put(sad_bwomp(rng(222)), fr(F["nothing"]), -12, 0.0, "bwomp: nothing")
# L11 the bang on the table, rice rattles; the grain rolls out of the port (macro)
put(thump(rng(230), 65, 0.4, 1.0), fr(BANG), -6, 0.0, "BANG: the phone on the table")
put(rattle(0.3, rng(231), 40), fr(BANG), -16, 0.1)
put(tick(rng(232), 3600, 1.0), fr(ROLL0 + 6), -10, 0.0, "tik: a grain pops out of the port")
for k in range(9): put(tick(rng(233 + k), 2600, 0.5), fr(ROLL0 + 14 + 6 * k), -16 - 0.6 * k, 0.05 * k, "tk-tk-tk: it rolls" if k == 0 else None)
# L12 the window phone wakes up
put(chime(rng(240)), fr(LIGHTS_UP + 2), -9, -0.15, "DING-DING-DING: the window phone lights up")
# L13 the explainer: the rice bounces off the shell
for k in range(4): put(bonk(rng(250 + k)), fr(SHOT[9] + 12 + 6 * k), -15, (-1 if k % 2 else 1) * 0.3, "bonk: rice can't get in" if k == 0 else None)
# L14 starch dust shimmer, grains tick in; the sand pours into the shoe
put(shimmer(rng(260), fr(SHOT[11] - SHOT[10])), fr(SHOT[10]), -16, 0.0, "a faint glitter: starch dust drifts into the port")
for k in range(2): put(tick(rng(262 + k), 3200 + 400 * k, 0.9), fr(SHOT[10] + 18 + 9 * k), -12, 0.1)
put(sand_pour(rng(265), fr(SHOT[12] - SAND0) - 0.2), fr(SAND0 + 2), -12, -0.1, "shhhh: sand pours into the wet shoe")
put(thump(rng(266), 120, 0.25, 0.6), fr(SAND0 + 30), -14, -0.1, "thup: he turns the shoe over, wet sand slumps out")
put(sand_pour(rng(267), 0.6), fr(SAND0 + 30), -16, -0.1)
put(drips(rng(268), 0.8, 6.0), fr(SAND0 + 32), -16, -0.1)
# L15 the breeze; L16 nine sharp (a single bell), the call connects
put(breeze(2.0, rng(270), 1.0, 0.35, 1600), fr(SHOT[12]), -18, -0.2, "the breeze dries the window phone")
put(triangle(0.5, R, 1.6, 1760.0), fr(F["sharp"]), -14, 0.3, "ding: nine sharp")
put(call_tone(rng(272)), fr(CALL0 + 4), -12, 0.0, "bloop-bleep: the interview call connects")
# L17 dinner: spoon clinks, chomps
for k in range(4): put(spoon(rng(280 + k)), fr(F["eats"] - 2 + 18 * k), -14, 0.1, "clink: spoon in the bowl" if k == 0 else None); put(chomp(rng(290 + k)), fr(F["eats"] + 8 + 18 * k), -16, 0.0)
# L18 the selfie at the pool: the phone camera shutter; the phones slip (the loop)
put(clink(rng(300), 4200, 0.05, 1.2) * 0.6, fr(F["honest"]), -16, 0.1, "the selfie shutter")
put(whoosh(0.35, rng(301), 0.25, 500, 3000), fr(REL1) - 0.05, -18, 0.0, "whff: the phones slip (into the loop's splash)")

# ---------------------------------------------------------------- music (coin-edge style, 112 bpm)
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
hit(0.27, (50, 57, 62, 65), 38, 0.85)                                                       # the splash (the loop lands here)
section(0.0, SG(2), CAPER, mel=True, vel=0.85, mel_fn="pluck")                              # the pool, the calm hero, the sill
section(SG(2), SG(6), MARCH, mel=True, vel=0.8, mel_fn="glock")                             # the buddy's big rice plan, the party
hit(fr(DUMP), (43, 50, 55, 59), 31, 0.5)
section(SG(6), SG(9), CAPER, mel=True, vel=0.5, chords=False, mel_fn="pluck")               # the grains, the night of checking
section(SG(9), fr(F["nothing"]), CAPER, mel=False, vel=0.5, chords=False)                   # the morning: dread
hit(fr(BANG), (49, 52, 55, 58), 37, 0.55)
hit(fr(LIGHTS_UP + 2), (53, 60, 65, 69), 41, 0.85)                                          # the window phone wakes up
section(fr(LIGHTS_UP + 2), SG(15), IDEA, mel=True, vel=0.85)                                # Good morning! why it works
section(SG(15), SG(17), MARCH, mel=True, vel=0.65, mel_fn="glock")                          # the interview, rice for dinner
section(SG(17), DUR, CAPER, mel=True, vel=0.75, mel_fn="pluck")                             # the selfie, into the loop
for k, n in enumerate([69, 71, 73]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: splash hit + tiptoe caper"); cue(SG(2), "march: the buddy's rice plan"); cue(SG(6), "caper, soft: the grains, the night")
cue(fr(LIGHTS_UP + 2), "hit + bright music-box idea: Good morning!"); cue(SG(15), "march: the interview, dinner"); cue(SG(17), "caper into the loop")
cue(DUR - 1.5 * BEAT, "pickup + snare roll into the loop's splash")

key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]
sfx *= dbg(-3.0 * key)[None, :]
# a deeper dip under the words the music could cover (Whisper's listener test)
deep = np.zeros(N)
for w in words:
    if w["w"].strip('".,!?:').lower() in ("drowned", "rice", "palm", "port", "window", "interview", "nine", "popcorn", "genius", "grains", "midnight", "two", "four", "breeze", "fifty-five", "nothing", "bangs", "grain", "morning", "inside", "starch", "sand", "air", "evidence", "dinner", "honest", "done", "lights", "up", "real", "drying"): deep[ns(max(0, w["s"] - 0.15)):ns(min(DUR, w["e"] + 0.1))] = 1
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
    fh.write(f"# Why He Never Puts a Wet Phone in Rice - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends 0.35 s after \"done?\"; the last bar's pickup lands on the frame-0 splash when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
