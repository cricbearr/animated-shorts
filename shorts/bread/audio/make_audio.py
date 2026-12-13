# Sound for "Why He Freezes His Bread": voice (gain only) + an original score (a cosy F-major music box for the hero,
# a sneaky A-minor caper for the roommate's mocking and his fridge, a bright C-major bounce for the shop and the toast,
# a warm pad for the oven, glassy cold tones for the fridge and the freezer) ducked under the speech + synthesized SFX
# (kitchen room tone and the fridge hum, freezer hiss, knocks on the frozen loaf, fridge doors, the slice snapping,
# crumbs, the shop's fluorescent buzz, stomping steps, bag crinkles, the door slam, the calendar page tear, the CLONK,
# the bread-box creak, the squish boing, the toaster lever, ticking and POP, water drips, crystals clicking into place,
# ice cracking, the door BONK, running steps and the freezer frost blast). No synthesized laughs or crowd voices.
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends right after "freezer."; the last bar is a pickup that lands on the downbeat hit at frame 0, and
# the kitchen bed at the end is the same as at the start.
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
from sfx_gen import whoosh, bird_chirps, breeze, whoa, babble, clink, creak, bubbles, vox, vowel_track, stroll_step, rattle, boot, wood_crack

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[13] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
KNOCK1, KNOCK2, IN0, IN1 = F["rock"] + 2, F["solid"] + 4, F["keep1"] - 6, F["soft1"] + 4
SLIDE0, SLIDE1, SNAP = F["next4"] - 4, F["milk"], F["snaps"] + 2
WALK_S0, WALK_S1, TAKE, SLAM = SHOT[3] - 2, F["buys"] - 4, F["buys"] + 2, F["again"] + 2
FLIP2, FLIP3, TILE0, CLONK = F["two8"] - 2, F["three9"] - 2, F["roof"] - 2, F["tile"] + 4
TOWEL0, SQUISH0, KC0 = F["few"] - 2, F["squishy"] - 4, F["heros"] - 6
STEP0, DROP0, LEVER, POP = SEG[9] - 2, F["drops"] + 2, F["toaster"] + 4, F["pops"]
WEDGE, BONK, RUN0, RUN1, ROOM0, SHOVE = F["loaf15"], F["door"] + 4, F["finally"] - 2, F["room"] - 2, F["room"] - 2, F["freezer15"] - 4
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

def power_down(r):  # a phone dying: a falling two-tone blip + a soft click
    y = np.zeros(ns(0.7)); t = tt(0.45)
    addm(y, fades(np.sin(phase(np.geomspace(1400, 300, len(t)))) * np.exp(-t / 0.2) * 0.4, 0.003, 0.05), 0)
    addm(y, clink(r, 1800, 0.03, 0.8) * 0.5, 0.42); return y
def power_up(r):  # a phone waking up: a bright rising chime
    y = np.zeros(ns(1.4))
    for k, n in enumerate([84, 88, 91, 96]): addm(y, glock(m2f(n), 0.5, r, 1.0), 0.07 * k)
    return y
def vibrate(r, dur):  # the phone buzzing under cloth: muffled 170 Hz pulses in bursts
    t = np.arange(ns(dur)) / SR
    gate = (np.sin(2 * np.pi * 2.6 * t) > -0.2).astype(float)
    y = np.sign(np.sin(2 * np.pi * 172 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)) * gate
    return fades(lp(y, 900) * 0.35, 0.01, 0.05)
def rustle(r, dur=0.5):  # puffer-jacket nylon rustle
    t = tt(dur); y = bp(r.standard_normal(len(t)), 1800, 7000) * (0.4 + 0.6 * np.abs(smooth_noise(len(t), r, 18))) * np.interp(t, [0, 0.08, dur], [0, 1, 0])
    return fades(y * 0.5, 0.005, 0.05)
def crunch(r):  # one boot step in snow
    t = tt(0.22); y = np.zeros(len(t))
    for k in range(18): addm(y, clink(r, r.uniform(900, 3200), 0.02, 0.6) * r.uniform(0.2, 0.6), r.uniform(0, 0.12))
    return fades(y + 0.5 * lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.05), 0.002, 0.04)
def squeak(r, f0=900):  # rubber toy squeak
    t = tt(0.28); f = f0 * (1 + 0.25 * np.sin(np.pi * t / 0.28))
    return fades(np.sin(phase(f)) * 0.35 * (1 + 0.3 * np.sign(np.sin(2 * np.pi * 60 * t))), 0.01, 0.05)
def rec_beep(r):
    y = np.zeros(ns(0.5)); t = tt(0.12)
    for k, f in enumerate([1320, 1760]): addm(y, fades(np.sin(2 * np.pi * f * t) * 0.3, 0.003, 0.03), 0.13 * k)
    return y
def skate(r, dur=1.2):  # a skate carving across ice
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 2500, 9000) * np.interp(t, [0, 0.2, 0.5, 0.8, dur], [0, 0.6, 0.3, 0.7, 0]) * 0.4, 0.02, 0.1)
def hum(dur, seed, f=110):  # electronics hum inside the phone
    r = rng(seed); t = np.arange(ns(dur)) / SR
    return st(0.2 * np.sin(2 * np.pi * f * t) + 0.1 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * lp(colored(ns(dur), r, 1.0), 400))
def fizz(r, dur):  # ions streaming: soft bright ticks
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur: addm(y, clink(r, r.uniform(2500, 6000), 0.02, 1.2) * r.uniform(0.1, 0.35), t0); t0 += r.uniform(0.02, 0.07)
    return y
def err_beep(r):
    y = np.zeros(ns(0.6))
    for k in range(2): t = tt(0.14); addm(y, fades(np.sign(np.sin(2 * np.pi * 330 * t)) * 0.2, 0.003, 0.02), 0.2 * k)
    return lp(y, 3000)
def glug(r, dur):  # honey pouring: slow low glugs
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur:
        t = tt(0.16); addm(y, fades(np.sin(phase(np.geomspace(160, 260, len(t)))) * np.exp(-t / 0.07) * 0.5, 0.005, 0.03), t0); t0 += r.uniform(0.18, 0.3)
    return lp(y, 1200)
def skid(r, dur=0.6):  # tyres skidding on packed snow
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 600, 4000) * np.interp(t, [0, 0.1, dur], [0, 1, 0.2]) * 0.6, 0.01, 0.08)
def knock(r, f=420):  # knuckles on a rock-hard frozen loaf: a dull woody tock
    t = tt(0.18); y = np.sin(phase(np.full(len(t), f))) * np.exp(-t / 0.025) + 0.5 * bp(r.standard_normal(len(t)), 800, 3000) * np.exp(-t / 0.01)
    return fades(y * 0.7, 0.001, 0.03)
def snapc(r):  # a stale slice snapping like a cracker: a sharp crack + crumb ticks
    y = np.zeros(ns(0.6)); t = tt(0.08)
    addm(y, hp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.012) * 1.2, 0)
    for k in range(14): addm(y, clink(r, r.uniform(2500, 6000), 0.02, 1.0) * r.uniform(0.15, 0.4), r.uniform(0.02, 0.45))
    return y
def crinkle(r, dur=0.5):  # a plastic bread bag crinkling
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur - 0.02: addm(y, bp(r.standard_normal(ns(0.02)), 2000, 9000) * r.uniform(0.2, 0.7) * np.exp(-np.arange(ns(0.02)) / SR / 0.006), t0); t0 += r.uniform(0.008, 0.03)
    return y
def door_thump(r, big=1.0):  # a fridge / room door shutting: a low thud with a rubber-seal suck
    t = tt(0.4); y = np.sin(phase(np.full(len(t), 70))) * np.exp(-t / (0.07 * big)) + 0.4 * lp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.04)
    return fades(y, 0.001, 0.06)
def seal_pop(r):  # a fridge door unsticking
    t = tt(0.15); return fades(bp(r.standard_normal(len(t)), 200, 1500) * np.exp(-t / 0.03) * 0.8, 0.002, 0.03)
def tear(r, dur=0.35):  # a calendar page tearing off
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 1500, 7000) * (0.5 + 0.5 * np.abs(smooth_noise(len(t), r, 40))) * np.interp(t, [0, 0.05, dur], [0, 1, 0.1]) * 0.6, 0.003, 0.04)
def clonk(r):  # a hollow tile clonk
    y = np.zeros(ns(0.5))
    for f, a in [(380, 1.0), (920, 0.5), (1480, 0.3)]: t = tt(0.45); addm(y, np.sin(phase(np.full(len(t), f))) * np.exp(-t / 0.09) * a * 0.5, 0)
    return y
def tick_loop(dur, r, rate=6):
    out = np.zeros(ns(dur)); t = 0.0
    while t < dur: addm(out, clink(r, 3000, 0.02, 0.6) * 0.3, t); t += 1 / rate
    return out
def drip(r, f=900):
    t = tt(0.15); return fades(np.sin(phase(np.geomspace(f, f * 1.8, len(t)))) * np.exp(-t / 0.03) * 0.5, 0.002, 0.02)
def ice_crack(r):
    y = np.zeros(ns(0.8)); addm(y, wood_crack(r) * 0.5, 0)
    for k in range(10): addm(y, clink(r, r.uniform(3000, 7000), 0.04, 1.4) * r.uniform(0.2, 0.5), r.uniform(0, 0.5))
    return y
def kitchen(dur, seed):  # a kitchen at rest: room tone + the fridge's low hum
    r = rng(seed); t = np.arange(ns(dur)) / SR
    return room_tone(dur, seed) + st(0.12 * np.sin(2 * np.pi * 100 * t) + 0.05 * np.sin(2 * np.pi * 200 * t) + 0.08 * lp(colored(ns(dur), r, 1.0), 250))
def store(dur, seed):  # the shop: fluorescent buzz + far music-less air
    r = rng(seed); t = np.arange(ns(dur)) / SR
    return st(0.06 * np.sign(np.sin(2 * np.pi * 120 * t)) * (0.6 + 0.4 * smooth_noise(ns(dur), r, 2)) + 0.3 * lp(colored(ns(dur), r, 1.0), 700))
def oven(dur, seed):  # oven roar + warm crackle
    r = rng(seed); return st(lp(colored(ns(dur), r, 0.7), 900) * 0.5) + st(tick_loop(dur, r, 9) * 0.3)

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

# ambience beds (the opening and closing kitchen beds share a seed, so the loop seam is clean)
bed(kitchen(D(0, SHOT[3]), 19), 0, SHOT[3], -22, 0.0, 0.05, "kitchen: room tone, fridge hum")
bed(st(bird_chirps(D(SHOT[2], SHOT[3]), rng(23), 0.6)), SHOT[2], SHOT[3], -24, 0.3, 0.05, "morning birds outside")
bed(store(D(SHOT[3], SHOT[4]), 20), SHOT[3], SHOT[4], -22, 0.05, 0.05, "the shop: fluorescent buzz")
bed(kitchen(D(SHOT[4], SHOT[5]), 21), SHOT[4], SHOT[5], -22, 0.05, 0.05, "kitchen, day")
bed(oven(D(SHOT[5], SHOT[6]), 24), SHOT[5], SHOT[6], -24, 0.05, 0.2, "the giant slice: oven warmth")
bed(kitchen(D(SHOT[6], SHOT[11]), 25), SHOT[6], SHOT[11], -21, 0.05, 0.05, "kitchen: cooling, the fridge, the jelly, the freezer")
bed(st(hiss(rng(26), D(SHOT[11], SHOT[12]))) * 0.6, SHOT[11], SHOT[12], -24, 0.05, 0.05, "the freezer diagram: icy hiss")
bed(kitchen(D(SHOT[12], TOTAL), 19), SHOT[12], TOTAL, -22, 0.05, 0.0, "the kitchen again (same bed as frame 0)")

for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.17, "a soft whoosh on every place change")
# L1 the frozen loaf: freezer hiss, two knocks, into the freezer
put(hiss(rng(200), 1.6), 0.0, -22, 0.3, "open freezer hiss")
put(knock(rng(201), 380), fr(KNOCK1), -9, 0.15, "KNOCK (rock)")
put(knock(rng(202), 360), fr(KNOCK2), -8, 0.15, "KNOCK (solid)")
put(whoosh(0.35, rng(203), 0.2, 500, 2500), fr(IN0) + 0.1, -18, 0.2, "slides it into the freezer")
put(knock(rng(204), 200), fr(IN1) - 0.05, -13, 0.25)
put(door_thump(rng(205)), fr(IN1 + 6) + 0.25, -15, 0.25, "freezer door shuts")
put(glock(m2f(96), 0.5, R, 0.8), fr(F["soft1"]), -17, 0.2, "smug sparkle")
# L2 his fridge opens (crammed); he laughs (picture only)
put(seal_pop(rng(210)), fr(F["fridge2"] - 8), -15, 0.3, "fridge door unsticks")
put(rattle(0.5, rng(211), 30), fr(F["everything"]) - 0.05, -18, 0.3, "stuff shifts on the shelves")
put(boing(rng(212), 200, 0.35), fr(F["laughs"]), -19, 0.3)
# L3 the point / wag
put(whoosh(0.25, rng(220), 0.15, 800, 3500), fr(F["genius"]) - 0.15, -20, 0.3)
# L4 his new loaf onto the shelf next to the milk; door shuts
put(crinkle(rng(230), 0.6), fr(F["puts"]), -16, 0.3, "bag crinkle")
put(crinkle(rng(231), 0.4) + 0.0, fr(SLIDE0) + 0.1, -18, 0.3)
put(clink(rng(232), 1800, 0.1, 0.8), fr(SLIDE1), -16, 0.3, "loaf bumps the milk")
put(door_thump(rng(233)), fr(F["milk"] + 9), -14, 0.3, "fridge door shuts")
# L5 next morning: fridge open, the slice snaps, crumbs
put(seal_pop(rng(240)), fr(SHOT[2]) + 0.1, -15, 0.3)
put(crinkle(rng(241), 0.5), fr(F["grabs"]), -17, 0.3)
put(creak(0.4, rng(242), 200, 120, scale=0.5) * 0.4, fr(SNAP) - 0.35, -16, 0.3, "the slice resists")
put(snapc(rng(243)), fr(SNAP), -7, 0.3, "SNAP like a cracker")
# L6 "Who sold me this brick?"
put(hiss(rng(250), 0.7), fr(F["brick"]), -18, 0.3, "steam hiss")
# L7 the shop: stomping steps, grabs CLOUD; home: into the fridge, SLAM
for k in range(9):
    t0 = fr(WALK_S0) + 0.1 + k * 0.28
    if t0 < fr(WALK_S1): put(boot(rng(260 + k), 1.0), t0, -14 if k % 2 else -16, 0.2 * ((k % 2) * 2 - 1), "stomping steps" if k == 0 else None)
put(crinkle(rng(270), 0.5), fr(TAKE), -14, 0.2, "grabs the CLOUD loaf")
put(crinkle(rng(271), 0.4), fr(F["fridges"]), -17, 0.3)
put(door_thump(rng(272), 1.6), fr(SLAM), -7, 0.3, "SLAM")
# L8 DAY 2: page tears off; the tile pops up; CLONK; blames the baker (steam)
put(tear(rng(280)), fr(FLIP2), -13, -0.2, "calendar page tears: DAY 2")
put(pop(rng(281)), fr(TILE0), -16, 0.3, "roof tile pops up")
put(clonk(rng(282)), fr(CLONK), -8, 0.3, "CLONK")
put(hiss(rng(283), 0.8), fr(F["baker"]) - 0.1, -17, 0.3, "angry steam")
# L9 KC in the bread box; the towel; squish BOING; DAY 3
put(creak(0.35, rng(290), 160, 260, scale=0.4) * 0.5, fr(KC0) - 0.1, -17, -0.4, "bread-box lid creaks (KC)")
put(boing(rng(291), 320, 0.3), fr(KC0) + 0.6, -21, -0.4)
put(whoosh(0.3, rng(292), 0.15, 600, 3000), fr(TOWEL0), -19, 0.1, "tea towel off")
put(boing(rng(293), 170, 0.45), fr(F["squishy"]), -11, 0.1, "BOING: still squishy")
put(tear(rng(294)), fr(FLIP3), -13, 0.0, "calendar page tears: DAY 3")
# L10 a step, the frozen slice in, lever click, ticking, POP + ding
for k in range(3): put(stroll_step(rng(300 + k)) if callable(stroll_step) else boot(rng(300 + k), 0.6), fr(STEP0) + 0.12 + 0.2 * k, -18, -0.1)
put(clink(rng(305), 1500, 0.08, 0.8), fr(DROP0) + 0.15, -15, 0.1, "slice drops into the slot")
put(clink(rng(306), 900, 0.1, 0.7) + 0.0, fr(LEVER), -11, 0.15, "lever click")
put(tick_loop(fr(POP - LEVER), rng(307), 7), fr(LEVER) + 0.1, -19, 0.15, "toaster ticking")
put(pop(rng(308)), fr(POP), -8, 0.15, "POP")
put(ding(rng(309), 96, 103), fr(POP) + 0.05, -13, 0.1, "ding")
# L11-L13a the giant slice: drips, soaking bubbles, crystals clicking into place, fridge crackle
put(drip(rng(320), 900), fr(F["dry"]) + 0.5, -15, 0.3, "a water bead drips off the stale slice")
put(bubbles(1.4, rng(325), 14), fr(F["soak"]), -18, 0.0, "the starch soaks up water")
for k in range(10): put(clink(rng(330 + k), 2400 + 250 * k, 0.05, 1.1) * 0.6, fr(F["locks"]) + 0.12 * k, -18, 0.3 * ((k % 3) - 1), "crystals click into place" if k == 0 else None)
put(crackle(rng(340), 1.2, 60), fr(F["cold13"]), -14, 0.2, "fridge cold crackles in")
for k in range(6): put(clink(rng(341 + k), 3000 + 300 * k, 0.04, 1.2) * 0.7, fr(F["lock13"]) + 0.06 * k, -15, 0.3, "snap-snap: locks faster" if k == 0 else None)
# L13b the jelly wobbles and sets
put(boing(rng(350), 140, 0.6), fr(SHOT[9]) + 0.05, -14, 0.0, "jelly wobble")
put(boing(rng(351), 220, 0.25), fr(F["fridge13b"]), -17, 0.0)
# L14 the freezer: ice cracks, nothing moves
put(seal_pop(rng(359)), fr(SHOT[10]) + 0.05, -14, -0.1, "the hero opens the freezer")
put(crackle(rng(360), 1.0, 70), fr(SHOT[11]) + 0.05, -14, 0.0, "frost spreads")
put(seal_pop(rng(358)), fr(SHOT[8]) + 0.05, -14, 0.3, "he opens the fridge again")
put(ice_crack(rng(361)), fr(F["ice"]), -9, 0.0, "the water turns to ice")
put(chatter(rng(362), 0.5), fr(F["move"]) - 0.2, -19, 0.2, "tries to move: teeth chatter, then nothing")
# L15 the doorstop BONK; running steps; the freezer flung open, frost blast
put(whoosh(0.3, rng(370), 0.15, 300, 1800), fr(WEDGE), -17, 0.3, "kicks the loaf under the door")
put(door_thump(rng(371), 1.3), fr(BONK), -9, 0.3, "BONK")
put(boing(rng(372), 120, 0.5), fr(BONK) + 0.05, -14, 0.3)
for k in range(5): put(boot(rng(375 + k), 0.8), fr(RUN0) + 0.1 + 0.19 * k, -15, 0.3 - 0.15 * k, "running steps" if k == 0 else None)
put(seal_pop(rng(381)), fr(ROOM0), -10, -0.1, "freezer flung open")
put(whoosh(0.9, rng(382), 0.2, 200, 4500, tail=0.5), fr(ROOM0), -7, -0.1, "WHOOSH: frost blast")
put(hiss(rng(383), 1.4), fr(ROOM0) + 0.1, -13, -0.1)
put(crinkle(rng(384), 0.4), fr(SHOVE), -15, -0.1, "his loaf goes in")
put(cymbal(0.5, R, 1.4, 0.7), fr(ROOM0), -18, 0)

# ---------------------------------------------------------------- music (100 bpm): cosy F-major music box / sneaky A minor / bright C major / warm pad / cold glass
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
# the downbeat hit on frame 0 (the loop lands here), the cosy music box under the hook
hit(0.0, (53, 57, 60, 65), 29, 0.85)
section(0.0, fr(SEG[1]), COSY, mel=True, vel=0.85)
section(fr(SEG[1]), fr(SHOT[2]), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                       # his fridge, his mocking, his loaf
hit(fr(SNAP), (57, 60, 63, 69), 33, 0.6)                                                       # SNAP
section(fr(SHOT[2]), fr(SHOT[3]), SNEAK, chords=False, mel=False, vel=0.7)                      # morning: a thin bass under the snap
section(fr(SHOT[3]), fr(SEG[8]), SNEAK, mel=True, vel=0.85, mel_fn="pluck")                     # storms, buys, slams, blames
hit(fr(CLONK), (57, 60, 64, 69), 33, 0.5)
section(fr(SEG[8]), fr(POP), COSY, mel=True, vel=0.8)                                           # meanwhile: the hero's soft slices
hit(fr(POP), (60, 64, 67, 72), 36, 0.65)                                                       # POP
section(fr(POP) + 0.1, fr(SHOT[5]), BRIGHT, mel=True, vel=0.85, mel_fn="glock")                 # golden toast
mput(pad([m2f(n) for n in (53, 60, 65, 69)], fr(F["cooling"] - SHOT[5]) + 0.3, 0.26, MR, 0.3, 0.3), fr(SHOT[5]))   # oven: warm pad
section(fr(SHOT[5]), fr(F["cooling"]), COSY, bass=False, chords=False, brushes=False, mel=True, vel=0.65)
cold(fr(F["cooling"]), fr(SHOT[9]), 0.8)                                                        # cooling, the fridge
hit(fr(F["crystals"]), (57, 60, 64, 69), 33, 0.4)
section(fr(SHOT[9]), fr(SHOT[10]), BRIGHT, bass=False, chords=False, brushes=False, mel=True, vel=0.6, mel_fn="glock")   # jelly
cold(fr(SHOT[10]), fr(SHOT[12]), 1.0)                                                             # the freezer
hit(fr(F["ice"]), (65, 69, 72, 77), 41, 0.45)
section(fr(SHOT[12]), DUR, SNEAK, mel=True, vel=0.85, mel_fn="pluck")                            # the doorstop, the run, to the loop
hit(fr(BONK), (57, 60, 64, 69), 33, 0.55)
hit(fr(ROOM0), (60, 64, 67, 72), 36, 0.7)
# the pickup: C-D-E on the last three half-beats, snare roll up, landing on the frame-0 hit (F) when the short loops
for k, n in enumerate([72, 74, 76]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + cosy music box"); cue(fr(SEG[1]), "sneaky caper: the roommate and his fridge"); cue(fr(SNAP), "hit: SNAP")
cue(fr(SHOT[3]), "sneaky: storms to the shop"); cue(fr(SEG[8]), "music box: the hero's soft slices"); cue(fr(POP), "hit + bright bounce: golden toast")
cue(fr(SHOT[5]), "warm pad: the oven"); cue(fr(F["cooling"]), "cold glass: cooling, the fridge"); cue(fr(SHOT[9]), "glock: jelly")
cue(fr(SHOT[10]), "cold: the freezer"); cue(fr(SHOT[12]), "sneaky to the loop"); cue(DUR - 1.5 * BEAT, "pickup C-D-E + snare roll into the loop's downbeat")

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
    fh.write(f"# Why He Freezes His Bread - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"freezer.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
