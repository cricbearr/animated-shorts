# Sound for "Why Winter Mornings Feel So Cold": voice (gain only) + an original score (a cosy F-major music-box lullaby
# with pizzicato for the nights, a sneaky A-minor caper for the roommate's schemes, glassy cold tones for 5 a.m., a bright
# C-major bounce for the car) ducked under the speech + synthesized SFX (winter wind and room tone, the sock stretch,
# frost crackle, laughs, quilts thumping down, the hood pop, steam, the stopwatch ding, snoring + the tractor, the counter
# flip, the hot water bottle slosh, the clock beep, the heater dial clicks and roar, the alarm bell, teeth chatter, the
# inside-view shimmer, the thermometer slide, the car window motor + whoosh, the blanket whoosh, the drawer bang and
# the sock explosion).
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (camera cuts, `node cuts.mjs`).
# LOOP: the video ends right after "socks."; the last bar is a pickup that lands on the downbeat hit at frame 0, and the
# night room bed at the end is the same as at the start.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, pad, triangle, m2f, cymbal, brass, snare, snare_roll, musicbox
from sfx_gen import whoosh, bird_chirps, breeze, whoa, babble, clink, creak, bubbles, vox, vowel_track, stroll_step, rattle

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[10] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
QUILT = [F["three4"] - 3, F["blankets4"] - 2, F["blankets4"] + 10]
HOOD, BOTTLE, TURN0, TURN1 = F["hoodie"] - 1, F["bottle"] - 4, F["cranks"] - 2, F["max"]
RING, JUMP, FROST0 = F["alarm"] - 3, F["rings"] + 2, F["bites"] - 4
XRAY0, COOL0, COOL1, FLOW0 = F["see10"] + 6, F["core10"], F["cool10"] + 22, F["dumps"] - 4
WIDE0, ROLL0, DROP2, BOTTOM, YANKOFF, OPEN = F["vessels"] - 4, F["rolling"] - 1, F["coldest"] - 30, F["coldest"], F["blanket13"] + 2, F["steals"] - 2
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
def fabric(r, dur=0.4):  # a quilt landing: soft low whump + cloth rustle
    t = tt(dur); y = lp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.07) * 1.2 + bp(r.standard_normal(len(t)), 1500, 6000) * np.interp(t, [0, 0.03, 0.15, dur], [0, 0.5, 0.2, 0])
    return fades(y + 0.6 * np.sin(phase(np.full(len(t), 85))) * np.exp(-t / 0.08), 0.002, 0.05)
def stretch(r, dur=0.35, f0=260, f1=520):  # wool sock yanked: a rubbery rising squeak + fibre rustle
    t = tt(dur); f = np.geomspace(f0, f1, len(t)) * (1 + 0.03 * np.sin(2 * np.pi * 31 * t))
    y = np.sin(phase(f)) * np.interp(t, [0, 0.05, dur], [0, 0.35, 0]) + 0.4 * bp(r.standard_normal(len(t)), 2000, 7000) * np.interp(t, [0, 0.1, dur], [0, 0.6, 0])
    return fades(lp(y, 3500), 0.005, 0.04)
def hiss(r, dur=1.0):
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 3500) * np.interp(t, [0, 0.05, dur], [0, 1, 0.2]) * 0.4, 0.01, 0.1)
def crackle(r, dur=0.8, density=40):  # frost / ice forming: tiny bright ticks + a cold hiss
    y = np.zeros(ns(dur)); n = int(dur * density)
    for k in range(n): addm(y, clink(r, r.uniform(3500, 7500), 0.03, 1.4) * r.uniform(0.2, 0.7), r.uniform(0, dur - 0.05))
    return y + 0.5 * hiss(r, dur)[: len(y)]
def boing(r, f0=180, dur=0.4):
    t = tt(dur); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15))
    return fades(np.sin(phase(f)) * np.exp(-t / 0.18) * 0.5, 0.003, 0.05)
def slide_whistle(r, f0, f1, dur):
    t = tt(dur); return fades(np.sin(phase(np.geomspace(f0, f1, len(t)))) * 0.3 * (1 + 0.05 * np.sin(2 * np.pi * 6 * t)), 0.01, 0.05)
def pop(r):
    t = tt(0.2); return fades(np.sin(phase(np.linspace(400, 1200, len(t)))) * np.exp(-t / 0.05) * 0.6, 0.002, 0.03)
def poof(r):  # soft puff (a sock flying out)
    t = tt(0.25); return fades(bp(r.standard_normal(len(t)), 300, 2500) * np.exp(-t / 0.05) * 0.7, 0.002, 0.04)
def ding(r, n1=96, n2=103):
    y = np.zeros(ns(1.3)); addm(y, glock(m2f(n1), 0.7, r, 1.2), 0); addm(y, 0.6 * glock(m2f(n2), 0.5, r, 1.2), 0); return y
def beep(r, n=3, f=2100):
    y = np.zeros(ns(0.2 * n + 0.2))
    for k in range(n): t = tt(0.09); addm(y, fades(np.sign(np.sin(2 * np.pi * f * t)) * 0.18, 0.002, 0.01), k * 0.2)
    return lp(y, 6000)
def laugh(r, n=6, base=None, scale=1.0, gap=0.13):  # "ha ha ha": aspirated "a" syllables, pitch falling
    base = base or r.uniform(130, 190)
    d = n * gap + 0.15; L = ns(d); y = np.zeros(L)
    for k in range(n):
        m = ns(0.11); t = np.arange(m) / SR
        f0 = base * (1.25 - 0.3 * k / n) * np.interp(t, [0, 0.11], [1.06, 0.92])
        amp = np.clip(t / 0.01, 0, 1) * np.clip((0.11 - t) / 0.04, 0, 1)
        syl = vox(f0, vowel_track(m, [(0, "a"), (0.11, "A")]), amp, r, scale, tilt=1.0, breath=0.55)
        addm(y, syl * r.uniform(0.7, 1.0), k * gap + r.uniform(-0.01, 0.01))
    return fades(y, 0.005, 0.05)
def snore(r, dur, rate=0.55):  # rumbling in-breath + whistling out-breath, looped
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur:
        m = ns(1.0); t = np.arange(m) / SR
        inb = lp(r.standard_normal(m), 260) * (1 + 0.8 * np.sign(np.sin(2 * np.pi * 34 * t))) * np.interp(t, [0, 0.15, 0.55, 0.65, 1.0], [0, 1, 1, 0, 0])
        outb = 0.25 * np.sin(phase(np.geomspace(900, 600, m))) * np.interp(t, [0, 0.65, 0.75, 0.95, 1.0], [0, 0, 0.6, 0.2, 0])
        addm(y, (inb * 0.9 + outb), t0); t0 += 1 / rate
    return y
def engine(dur, r, rpm=12.0, rough=0.5):
    t = np.arange(ns(dur)) / SR
    pulses = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rpm * t))) * (1 + rough * smooth_noise(ns(dur), r, 6))
    drone = np.sin(2 * np.pi * (rpm * 3) * t) + 0.5 * np.sin(2 * np.pi * (rpm * 6) * t)
    return lp(pulses * drone * 0.5 + 0.2 * lp(r.standard_normal(ns(dur)), 300), 700)
def bell(r, dur):  # alarm clock: a hammer between two bells at ~22 Hz
    y = np.zeros(ns(dur)); k = 0; t0 = 0.0
    while t0 < dur:
        addm(y, clink(r, 2600 if k % 2 else 3150, 0.09, 1.3) * 0.7, t0); t0 += 1 / 22; k += 1
    return y
def chatter(r, dur, rate=18):  # teeth chattering
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur: addm(y, clink(r, r.uniform(1800, 2600), 0.02, 0.8) * r.uniform(0.4, 0.8), t0); t0 += 1 / rate * r.uniform(0.8, 1.2)
    return y
def ratchet(r, n=6, dur=0.6):  # the heater dial turning
    y = np.zeros(ns(dur + 0.1))
    for k in range(n): addm(y, clink(r, 1400, 0.03, 0.9) * 0.7, k * dur / n)
    return y
def roar(r, dur):  # heater fan + elements coming up
    t = tt(dur); return fades(lp(colored(len(t), r, 0.6), 1500) * np.interp(t, [0, 0.25, dur], [0, 1, 0.8]) * 0.5 + 0.15 * np.sin(2 * np.pi * 100 * t), 0.02, 0.2)
def motor(r, dur=0.6):  # car window motor
    t = tt(dur); return fades((np.sin(phase(np.geomspace(240, 200, len(t)))) * 0.25 + 0.15 * bp(r.standard_normal(len(t)), 300, 1800)) * np.interp(t, [0, 0.05, dur - 0.05, dur], [0, 1, 1, 0]), 0.01, 0.03)
def gulp(r):
    m = ns(0.32); t = np.arange(m) / SR
    y = vox(np.interp(t, [0, 0.32], [220, 120]), vowel_track(m, [(0, "u"), (0.32, "o")]), np.interp(t, [0, 0.03, 0.2, 0.32], [0, 1, 0.6, 0]), r, 1.0, tilt=1.2, breath=0.2)
    bo = boing(r, 120, 0.32); n2 = min(len(y), len(bo))
    return fades(y[:n2] * 0.8 + bo[:n2] * 0.5, 0.003, 0.03)
def room_tone(dur, seed, lvl=1.0): return st(lp(colored(ns(dur), rng(seed), 1.2), 300) * 0.5 * lvl)
def winter(dur, seed, howl=1.0):  # wind round the house: low gusts + a faint howl
    r = rng(seed); n = ns(dur); t = np.arange(n) / SR
    g = 0.6 + 0.4 * smooth_noise(n, r, 0.4)
    w = bp(colored(n, r, 0.8), 180, 900) * g
    h = howl * 0.12 * np.sin(phase(380 + 60 * smooth_noise(n, rng(seed + 1), 0.3))) * g ** 2
    return st(w * 0.6 + h)
def clock_tick(dur, r):
    out = np.zeros(ns(dur)); t = 0.0
    while t < dur: addm(out, clink(r, 2400 if int(t) % 2 else 2000, 0.03, 0.35) * 0.35, t); t += 0.5
    return out
def traffic(dur, seed):
    r = rng(seed); n = ns(dur)
    return st(lp(colored(n, r, 1.0), 600) * (0.5 + 0.3 * smooth_noise(n, r, 0.3)))

# ---------------------------------------------------------------- SFX stem
sfx = np.zeros((2, N)); R = rng(41)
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
NIGHT = lambda d, seed: room_tone(d, 13) + 0.8 * winter(d, 10) + st(0.6 * clock_tick(d, rng(seed)))

# ambience beds (the opening and closing night beds share seeds, so the loop seam is clean)
bed(NIGHT(D(0, SHOT[2]), 19), 0, SHOT[2], -22, 0.0, 0.05, "night room: winter wind, clock tick")
bed(NIGHT(D(SHOT[2], SHOT[4]), 20), SHOT[2], SHOT[4], -22, 0.05, 0.05, "nights two and three")
bed(room_tone(D(SHOT[4], SHOT[5]), 21) + 1.3 * winter(D(SHOT[4], SHOT[5]), 22, 1.6), SHOT[4], SHOT[5], -20, 0.05, 0.05, "5 a.m.: colder wind")
bed(room_tone(D(SHOT[5], SHOT[6]), 23, 0.7) + 0.5 * winter(D(SHOT[5], SHOT[6]), 24, 0.5), SHOT[5], SHOT[6], -25, 0.05, 0.05, "the inside view: hushed")
bed(traffic(D(SHOT[6], SHOT[7]), 25) + st(0.5 * bird_chirps(D(SHOT[6], SHOT[7]), rng(26), 0.6)) + breeze(D(SHOT[6], SHOT[7]), rng(27), 0.4, 0.1, 900), SHOT[6], SHOT[7], -18, 0.05, 0.05, "sunny street")
bed(NIGHT(D(SHOT[7], SHOT[8]), 28), SHOT[7], SHOT[8], -22, 0.05, 0.05)
bed(room_tone(D(SHOT[8], SHOT[9]), 29) + 1.3 * winter(D(SHOT[8], SHOT[9]), 30, 1.6), SHOT[8], SHOT[9], -20, 0.05, 0.05, "dawn again")
bed(NIGHT(D(SHOT[9], TOTAL), 19), SHOT[9], TOTAL, -22, 0.05, 0.0, "night room again (same bed as frame 0)")

for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(0, "a soft whoosh on every cut")
# L1 the socks
for k in range(int(fr(SEG[1]) * 2.4)):
    t0 = k / 2.4 + 0.02
    if t0 < fr(F["colder"]) - 0.2: put(stretch(rng(200 + k), 0.32, 240 + 30 * (k % 3), 500 + 40 * (k % 2)), t0, -17, -0.2, "wool sock stretch (each yank)" if k == 0 else None)
put(glock(m2f(96), 0.5, R, 0.8), fr(F["colder"]), -16, 0.2, "grin sparkle")
put(whoosh(0.5, R, 0.05, 900, 4000, tail=0.3), fr(SEG[1]) - 0.12, -11, 0, "flash")
# L2 freezing window; the roommate
put(crackle(rng(210), 1.0), fr(F["freezing"]) - 0.1, -14, 0, "frost crackles across the glass")
put(st(winter(1.2, 211, 2.0)), fr(F["freezing"]), -14, 0, "a gust")
put(slide_whistle(R, 500, 900, 0.35), fr(F["lost"]) + 0.1, -18, 0.3, "hm? (finger at the temple)")
# L3 the laugh
put(laugh(rng(220), 8, 150, 1.05, 0.13), fr(F["socks3"]) - 0.25, -12, 0.3, "the roommate laughs")
put(laugh(rng(221), 6, 175, 1.1, 0.12), fr(F["heat3"]), -15, 0.3)
put(stretch(rng(222), 0.32), fr(SEG[2]) + 0.2, -19, -0.3); put(stretch(rng(223), 0.32), fr(SEG[2]) + 0.6, -19, -0.3)
put(glock(m2f(98), 0.5, R, 0.8), fr(F["works"]) + 0.05, -16, -0.2, "smug sparkle")
# L4 three quilts, the hood, sweat
for k, f0 in enumerate(QUILT): put(whoosh(0.3, rng(230 + k), 0.2, 300, 1500), fr(f0), -18, 0.2); put(fabric(rng(234 + k), 0.4), fr(f0 + 7), -9, 0.2, "quilt thumps down" if k == 0 else None)
put(pop(R), fr(HOOD), -12, 0.2, "the hood pops up")
put(hiss(rng(240), 1.2), fr(F["sweating"]), -17, 0.2, "steam off his head")
put(boing(rng(241), 300, 0.35), fr(F["awake4"]), -16, 0.2, "eyes pop: wide awake")
# L5 asleep in four minutes; snoring; the tractor; KC peek
put(ding(rng(250)), fr(F["four"]), -15, -0.3, "stopwatch ding: 4:00")
put(snore(rng(251), fr(F["tractor"] - F["snoring"]) + 0.3), fr(F["snoring"]) - 0.1, -12, -0.2, "snoring")
put(st(engine(1.4, rng(252), 11, 0.6)), fr(F["tractor"]), -9, -0.2, "BRRRM: tractor snore")
put(rattle(0.9, rng(253), 30), fr(F["tractor"]) + 0.1, -18, -0.3, "the bed rattles")
put(glock(m2f(100), 0.4, R, 0.6), fr(SEG[4] + 12), -20, 0.3, "KC peeks out of the basket")
# L6 night two
put(bp(rng(261).standard_normal(ns(0.3)), 1500, 7000) * np.interp(tt(0.3), [0, 0.05, 0.3], [0, 0.6, 0]), fr(F["night2"]) + 0.12, -14, 0.3, "the counter flips to 2")
put(st(bubbles(0.7, rng(262), 10, 200, 1200)), fr(BOTTLE) + 0.05, -14, 0.2, "hot water bottle slosh")
put(snore(rng(263), 2.0, 0.6), fr(SHOT[2]) + 0.5, -24, -0.4)
put(beep(rng(264), 3), fr(F["two"]), -14, 0.3, "2:00 beeps")
# L7 night three: the dial, the heater
put(bp(rng(270).standard_normal(ns(0.3)), 1500, 7000) * np.interp(tt(0.3), [0, 0.05, 0.3], [0, 0.6, 0]), fr(F["night3"]) + 0.12, -14, 0.3, "the counter flips to 3")
put(ratchet(rng(271), 7, fr(TURN1 - TURN0)), fr(TURN0), -12, 0.1, "dial clicks to MAX")
put(roar(rng(272), 2.6), fr(TURN1), -11, 0.0, "the heater roars up")
put(timpani(m2f(33), 0.7, R, 1.4), fr(F["max"]), -14, 0)
put(snore(rng(273), 1.5, 0.6), fr(F["out"]), -16, -0.3, "out cold: snore")
# L8 5 a.m.
put(bell(rng(280), fr(JUMP + 30 - RING)), fr(RING), -9, -0.3, "the alarm bell")
put(boing(rng(281), 160, 0.5), fr(JUMP), -12, -0.2, "he leaps out")
put(crackle(rng(282), 1.4, 60), fr(FROST0), -10, 0, "ice creaks over the window + heater")
put(chatter(rng(283), 1.6), fr(F["ice"]) - 0.2, -14, -0.2, "teeth chatter")
# L9 why
put(st(winter(1.6, 290, 2.4)), fr(SHOT[4] + 116), -13, 0, "the wind howls")
put(chatter(rng(291), 1.2), fr(F["why"]) + 0.2, -16, 0.3)
# L10-L11a the inside view
for k, n in enumerate([84, 88, 91, 96, 100]): put(glock(m2f(n), 0.35, R, 0.9), fr(XRAY0) + 0.07 * k, -17, 0.2 * (k - 2), "shimmer: the inside view" if k == 0 else None)
put(slide_whistle(R, 900, 520, fr(COOL1 - COOL0)), fr(COOL0), -17, 0, "the core cools (slide down)")
put(whoosh(1.0, rng(300), 0.5, 300, 2400, tail=0.4), fr(FLOW0), -14, 0.4, "heat flows down the legs, out of the feet")
put(pop(rng(301)), fr(F["feet"]), -15, 0.4)
put(whoosh(0.8, rng(302), 0.6, 200, 1800), fr(WIDE0), -15, 0.3, "vessels open wide")
# L11b the car window
put(motor(rng(310), 0.55), fr(ROLL0), -12, 0.1, "window motor")
put(whoosh(0.9, rng(311), 0.2, 600, 4000, tail=0.4), fr(ROLL0) + 0.15, -10, 0.2, "the heat whooshes out")
# L12 trapped
put(hiss(rng(320), 1.4), fr(SHOT[7]) + 0.1, -16, 0.2, "steam under the pile")
for k in range(4): put(boing(rng(321 + k), 220 + 30 * k, 0.25), fr(F["trap"]) - 0.3 + 0.18 * k, -19, 0.2, "heat bounces back" if k == 0 else None)
# L13 coldest; the blanket flies
put(slide_whistle(R, 700, 260, fr(BOTTOM - DROP2)), fr(DROP2), -16, -0.3, "thermometer sinks")
put(glock(m2f(103), 0.6, R, 1.2), fr(BOTTOM), -12, -0.3, "ting: the coldest point"); put(crackle(rng(330), 0.6), fr(BOTTOM), -16, -0.3)
put(whoosh(0.7, rng(331), 0.25, 300, 2800, tail=0.4), fr(YANKOFF) - 0.05, -10, 0.2, "the blanket flies off")
put(st(winter(1.2, 332, 2.6)) + st(crackle(rng(333), 1.2, 50)), fr(F["off"]), -10, 0, "a blast of cold")
put(chatter(rng(334), 1.0), fr(F["off"]) + 0.3, -15, -0.2)
# L14 tiptoe, gulp, the drawer, the sock explosion
t = fr(SEG[13]) - 0.05
while t < fr(F["swallows"]) - 0.2: put(stroll_step(rng(int(t * 97)), 0.2), t, -24, -0.2); t += 0.34
cue(fr(SEG[13]), "tiptoe steps")
put(gulp(rng(340)), fr(F["pride"]) - 0.05, -12, -0.3, "GULP")
put(thud(rng(341), 130, 0.8), fr(OPEN) + 0.08, -9, -0.3, "the drawer bangs open")
put(cymbal(0.6, R, 1.6, 0.8), fr(OPEN) + 0.08, -16, 0)
for k in range(14): put(poof(rng(350 + k)), fr(OPEN) + 0.05 + 0.06 * k, -14, -0.6 + 0.09 * k, "the sock explosion" if k == 0 else None)
put(laugh(rng(370), 6, 165, 1.05, 0.12), fr(OPEN) + 0.4, -14, -0.3)

# ---------------------------------------------------------------- music (100 bpm): cosy F-major lullaby / sneaky A minor / cold / bright C major
BPM = 100; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(77)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
COSY = dict(root=53, bass=[0, 7, 12, 7, 5, 12, 9, 5, -2, 5, 10, 5, 0, 7, 4, 7],
            stabs=[(0.5, [65, 69, 72]), (1.5, [65, 69, 72]), (2.5, [65, 70, 74]), (3.5, [65, 70, 74]), (4.5, [62, 65, 70]), (5.5, [62, 65, 70]), (6.5, [64, 67, 72]), (7.5, [64, 67, 72])],
            hook=[(0, 81), (0.5, 79), (1, 77), (2, 72), (3, 74), (3.5, 77), (4, 82), (5, 81), (6, 79), (7, 76)])
SNEAK = dict(root=45, bass=[0, 7, 12, 7, 3, 10, 7, 3, 0, 7, 12, 7, -1, 7, 11, 7],
             stabs=[(0.5, [69, 72, 76]), (1.5, [69, 72, 76]), (2.5, [69, 72, 76]), (4.5, [68, 71, 74]), (5.5, [68, 71, 76]), (6.5, [68, 71, 74])],
             hook=[(0, 76), (0.75, 77), (1.5, 76), (2, 72), (3, 69), (4, 71), (4.75, 72), (5.5, 71), (6, 68), (7, 64)])
BRIGHT = dict(root=48, bass=[0, 7, 12, 7, 5, 12, 9, 5, 7, 14, 11, 7, 0, 7, 4, 7],
              stabs=[(0.5, [72, 76, 79]), (1.5, [72, 76, 79]), (2.5, [72, 77, 81]), (3.5, [72, 77, 81]), (4.5, [71, 74, 79]), (5.5, [71, 74, 79]), (6.5, [72, 76, 79]), (7.5, [72, 76, 79])],
              hook=[(0, 79), (0.5, 81), (1, 84), (2, 81), (2.5, 79), (3, 76), (4, 77), (4.5, 79), (5, 81), (6, 79), (7, 76)])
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
def cold(t0, t1, vel=1.0):  # glassy: high glock clusters + a thin pad, no rhythm section
    mput(pad([m2f(n) for n in (69, 72, 76, 81)], t1 - t0 + 0.2, 0.22 * vel, MR, 0.15, 0.3, warm=2500), t0)
    k = 0; t = t0
    while t < t1 - 0.1: mput(glock(m2f([93, 96, 100, 98][k % 4]), 0.22 * vel, MR, 1.0), t, 1.0, 0.4 * ((k % 2) * 2 - 1)); t += BEAT; k += 1
# the downbeat hit on frame 0 (the loop lands here), the cosy lullaby under the hook
hit(0.0, (53, 57, 60, 65), 29, 0.85)
section(0.0, fr(SEG[1]), COSY, mel=True, vel=0.85)
section(fr(SEG[1]), fr(SEG[3]), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                       # the roommate doubts + laughs
section(fr(SEG[3]), fr(SEG[4]), SNEAK, chords=True, brushes=False, mel=False, vel=0.75)         # the pile
section(fr(SEG[4]), fr(SHOT[2]), COSY, mel=True, vel=0.85)                                     # asleep in four minutes
section(fr(SHOT[2]), fr(TURN1), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                       # nights two, three: scheming
hit(fr(TURN1), (57, 60, 64, 69), 33, 0.6)
section(fr(TURN1) + 0.2, fr(SHOT[4]), COSY, chords=True, mel=True, vel=0.7)                     # out cold
hit(fr(SHOT[4]), (69, 72, 76, 81), 33, 0.55)                                                   # 5 a.m. sting
cold(fr(SHOT[4]), fr(SHOT[5]))
mput(pad([m2f(n) for n in (53, 60, 65, 69)], fr(SHOT[6]) - fr(SHOT[5]) + 0.2, 0.28, MR, 0.3, 0.3), fr(SHOT[5]))   # the inside view: warm pad
section(fr(SHOT[5]), fr(SHOT[6]), COSY, bass=False, chords=False, brushes=False, mel=True, vel=0.7)
section(fr(SHOT[6]), fr(SHOT[7]), BRIGHT, mel=True, vel=0.9, mel_fn="glock")                    # the car: bright
section(fr(SHOT[7]), fr(SHOT[8]), SNEAK, chords=True, mel=False, vel=0.7)                       # trapped
cold(fr(SHOT[8]), fr(SHOT[9]), 1.1)
hit(fr(BOTTOM), (69, 72, 76, 81), 33, 0.5)
section(fr(SHOT[9]), DUR, SNEAK, mel=True, vel=0.85, mel_fn="pluck")                            # the sock heist, to the loop
hit(fr(OPEN) + 0.08, (57, 60, 64, 69), 33, 0.7)
# the pickup: C-D-E on the last three half-beats, snare roll up, landing on the frame-0 hit (F) when the short loops
for k, n in enumerate([72, 74, 76]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + cosy music-box lullaby"); cue(fr(SEG[1]), "sneaky caper: the roommate"); cue(fr(SEG[4]), "cosy: asleep")
cue(fr(SHOT[2]), "sneaky: nights two and three"); cue(fr(TURN1), "hit: MAX"); cue(fr(SHOT[4]), "cold glass tones: 5 a.m.")
cue(fr(SHOT[5]), "warm pad: the inside view"); cue(fr(SHOT[6]), "bright: the car window"); cue(fr(SHOT[8]), "cold again: dawn")
cue(fr(SHOT[9]), "sneaky heist to the loop"); cue(DUR - 1.5 * BEAT, "pickup C-D-E + snare roll into the loop's downbeat")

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
    fh.write(f"# Why Winter Mornings Feel So Cold - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"socks.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
