# Sound for "The Stick That Caught a Thief" (a traditional folk tale, retold): voice (gain only) + an original score
# (a sly plucked trickster motif over a drone and a tabla-like groove in a raga-flavoured scale; a bouncy search; brass
# hits for the emperor; a hushed night with a heartbeat pulse; a warm sunrise; a sting on the short stick; a brass and
# tabla flourish into the loop) ducked under the speech + synthesized SFX (sticks clacking, the ring's magic shimmer and
# poof, the chest creak and lid bang, three rubber-stamp thumps, a cloth flap, footsteps on marble, crickets, the candle
# time-lapse ticks, the knife's shing, sawing, the snap and the piece dropping, the pillow rustle, the candle snuffed,
# birds at dawn, each stick dropping into its slot, sweat drips, the guards' running feet, the turban whoosh and the
# ring bouncing on marble). No synthesized laughs, sighs, snores or crowd voices (owner's notes on earlier drafts).
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends 0.8 s after "his."; the last bar is a pickup that lands on the downbeat hit at frame 0.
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
from sfx_gen import whoosh, bird_chirps, breeze, whoa, babble, clink, creak, bubbles, vox, vowel_track, stroll_step, rattle, crickets

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[4] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
POOF = F["vanished"] + 1
LID0, STAMP_CHEST, POCKET0, STAMP_POCKET, SHOE0, STAMP_SHOE = F["searched"] - 4, F["room"] + 2, F["pocket"] - 2, F["pocket"] + 8, F["shoe"] - 8, F["shoe"] + 6
EMP_RISE0 = SEG[3] - 8
WALK5_0, WALK5_1 = SEG[4] - 8, F["sticks5"] + 22
MELT0, MELT1 = F["stared"], F["then11"] + 2
CUT0, CUT1 = F["grabbed"] + 6, F["length11"] + 4
HIDE0, HIDE1 = F["hid"] - 2, F["pillow"] + 10
SNUFF = F["dark"] - 1
KC0 = F["hid"] + 6
WALK13_0, WALK13_1 = SEG[12] + 6, F["palace"] - 2
RUSH0, RUSH1 = F["always"] - 8, F["cut17"] + 2
POP_T = F["his"] + 1
SHORT_HIT = F["shorter"]
SLOTS = [-2.025 + 0.45 * i for i in range(10)]
def bir_rack_x(f):  # story.ts birRack (moveAt with ease 0.15), x only
    u = min(1, max(0, (f - WALK13_0) / max(1, WALK13_1 - WALK13_0))); e = 0.15; top = 1 / (1 - e)
    k = top * u * u / (2 * e) if u < e else 1 - top * (1 - u) ** 2 / (2 * e) if u > 1 - e else top * (u - e / 2)
    return -3.05 + (2.75 + 3.05) * k
DROPS = []
for x in SLOTS:
    f = WALK13_0
    while f <= WALK13_1 and bir_rack_x(f) < x - 0.2: f += 1
    DROPS.append(f)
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
def street(dur, seed):  # a snowy street: muffled far traffic + wind
    r = rng(seed); n = ns(dur)
    return st(lp(colored(n, r, 1.0), 500) * (0.4 + 0.3 * smooth_noise(n, r, 0.25))) * 0.6 + winter(dur, seed + 1, 0.8)
def ice_creaks(dur, seed):  # a frozen lake: wind + far groans of the ice
    r = rng(seed); y = np.zeros(ns(dur)); t0 = 0.6
    while t0 < dur - 1.2: addm(y, creak(1.0, r, 60, 120, scale=0.6) * 0.25, t0); t0 += r.uniform(2.5, 4.5)
    return winter(dur, seed, 1.2) + st(y)


# ---------------------------------------------------------------- this short's SFX generators
def handclap(r, g=1.0):  # one hand clap: a sharp band-passed noise burst with a few micro-reflections
    t = tt(0.14); y = np.zeros(len(t))
    for k, d in enumerate([0.0, 0.006, 0.013]): addm(y, bp(r.standard_normal(ns(0.05)), 900, 3200) * np.exp(-np.arange(ns(0.05)) / SR / 0.012) * (1.0, 0.6, 0.35)[k], d)
    return fades(y * 0.8 * g, 0.0005, 0.03)
def claps(r, dur, rate=3.0, people=1, jitter=0.03):
    y = np.zeros(ns(dur + 0.2))
    for p in range(people):
        t0 = r.uniform(0, 0.12); rr = rate * r.uniform(0.92, 1.08)
        while t0 < dur: addm(y, handclap(r, r.uniform(0.6, 1.0)), t0 + r.uniform(-jitter, jitter)); t0 += 1 / rr
    return y
def tap(r):  # a walker's rubber foot on a wooden floor
    t = tt(0.12); return fades(lp(r.standard_normal(len(t)), 700) * np.exp(-t / 0.018) + 0.5 * np.sin(phase(np.full(len(t), 180))) * np.exp(-t / 0.03), 0.001, 0.03)
def sigh_whistle(r, dur=0.7):  # a comic deflating sigh: a slide whistle falling, soft
    t = tt(dur); f = np.geomspace(900, 300, len(t)) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))
    return fades(np.sin(phase(f)) * 0.25 * np.interp(t, [0, 0.1, dur], [0, 1, 0.2]) + 0.06 * bp(r.standard_normal(len(t)), 800, 3000) * np.interp(t, [0, dur], [1, 0]), 0.02, 0.1)
def slosh(r):  # tea sloshing out of a cup
    y = bubbles(0.5, r, 40, 250, 1400) * 0.7
    t = tt(0.5); return fades(y[: len(t)] + 0.3 * lp(r.standard_normal(len(t)), 1200) * np.exp(-t / 0.12), 0.003, 0.08)
def patter(r, n=8, dur=0.5):  # peas pattering on a tray / table
    y = np.zeros(ns(dur + 0.1))
    for k in range(n): addm(y, clink(r, r.uniform(500, 1100), 0.04, 0.6) * r.uniform(0.3, 0.7), r.uniform(0, dur) ** 1.3 / dur ** 0.3)
    return y
def harp(r, notes, step=0.045, vel=0.35):  # a quick harp-like gliss (the "aww")
    y = np.zeros(ns(step * len(notes) + 1.5))
    for k, n in enumerate(notes): addm(y, pluck(m2f(n), vel, r, 1.2, 0.7), k * step)
    return y
def shutter(r):  # a phone camera shutter
    y = np.zeros(ns(0.2)); addm(y, clink(r, 3200, 0.03, 1.2) * 0.6, 0); addm(y, bp(r.standard_normal(ns(0.05)), 1500, 6000) * np.exp(-np.arange(ns(0.05)) / SR / 0.01) * 0.5, 0.06); return y
def crunch_bite(r):  # biting a cookie
    t = tt(0.25); y = np.zeros(len(t))
    for k in range(22): addm(y, clink(r, r.uniform(1200, 4200), 0.02, 0.7) * r.uniform(0.2, 0.6), r.uniform(0, 0.15))
    return fades(y + 0.4 * lp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.05), 0.002, 0.04)
def swell(r, dur=1.2):  # reverse cymbal swell (time warp)
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 2500) * (t / dur) ** 2.5 * 0.5, 0.05, 0.02)
def drawer_slide(r, dur=0.45):
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 300, 1800) * np.interp(t, [0, 0.05, dur - 0.05, dur], [0, 0.7, 0.5, 0]) + 0.3 * creak(dur, r, 140, 200, scale=0.5)[: len(t)], 0.01, 0.05)
def paper(r, dur=0.4):
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 2500, 9000) * (0.3 + 0.7 * np.abs(smooth_noise(len(t), r, 25))) * np.interp(t, [0, 0.05, dur], [0, 0.6, 0]), 0.005, 0.05)
def popper(r):  # a party popper: a sharp crack + a paper puff
    t = tt(0.3); return fades(bp(r.standard_normal(len(t)), 600, 5000) * np.exp(-t / 0.02) * 1.2 + 0.5 * bp(r.standard_normal(len(t)), 2000, 8000) * np.exp(-t / 0.12), 0.0005, 0.05)
def flutter(r, dur):  # confetti fluttering down
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur - 0.05: addm(y, clink(r, r.uniform(4000, 9000), 0.02, 1.0) * r.uniform(0.05, 0.25) * (1 - t0 / dur), t0); t0 += r.uniform(0.01, 0.04)
    return y
def fire(dur, seed):  # fireplace: a soft roar + pops
    r = rng(seed); n = ns(dur); y = lp(colored(n, r, 1.0), 400) * (0.5 + 0.3 * smooth_noise(n, r, 1.5)) * 0.6
    t0 = 0.1
    while t0 < dur - 0.1: addm(y, clink(r, r.uniform(1500, 4000), 0.03, 0.9) * r.uniform(0.2, 0.6), t0); t0 += r.uniform(0.15, 0.6)
    return st(y)
def cutlery(dur, seed):  # dinner: soft clinks of forks on plates
    r = rng(seed); y = np.zeros(ns(dur)); t0 = 0.3
    while t0 < dur - 0.2: addm(y, clink(r, r.uniform(2200, 4200), 0.08, 1.0) * r.uniform(0.15, 0.4), t0); t0 += r.uniform(0.6, 1.6)
    return st(y)

# ---------------------------------------------------------------- this short's SFX generators
def clack(r, f=None, g=1.0):  # two sticks knocking: a dry hollow wood tock
    f = f or r.uniform(700, 1100); t = tt(0.12)
    y = np.sin(phase(np.full(len(t), f))) * np.exp(-t / 0.018) + 0.6 * np.sin(phase(np.full(len(t), f * 2.7))) * np.exp(-t / 0.01) + 0.3 * bp(r.standard_normal(len(t)), 800, 4000) * np.exp(-t / 0.008)
    return fades(y * 0.5 * g, 0.0005, 0.03)
def clatter(r, n=10, dur=0.5):
    y = np.zeros(ns(dur + 0.15))
    for k in range(n): addm(y, clack(r, None, r.uniform(0.4, 1.0)), r.uniform(0, dur) ** 1.2 / dur ** 0.2)
    return y
def stamp(r):  # a rubber stamp slammed down: a padded thump + the wooden handle knock
    t = tt(0.3); y = lp(r.standard_normal(len(t)), 500) * np.exp(-t / 0.03) * 1.2 + 0.8 * np.sin(phase(np.geomspace(140, 70, len(t)))) * np.exp(-t / 0.06)
    y2 = clack(r, 520, 0.8); y[: len(y2)] += y2
    return fades(y, 0.0005, 0.05)
def shimmer(r, notes, step=0.05, vel=0.35):
    y = np.zeros(ns(step * len(notes) + 1.4))
    for k, n in enumerate(notes): addm(y, glock(m2f(n), vel, r, 1.1), k * step)
    return y
def poofs(r):  # a magic puff: airy burst + a low pop
    t = tt(0.45); return fades(bp(r.standard_normal(len(t)), 400, 5000) * np.exp(-t / 0.09) * 0.8 + 0.5 * np.sin(phase(np.geomspace(300, 120, len(t)))) * np.exp(-t / 0.05), 0.002, 0.06)
def lid_bang(r):  # a wooden chest lid flung back against its stop
    t = tt(0.4); return fades(lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.04) + 0.7 * np.sin(phase(np.full(len(t), 95))) * np.exp(-t / 0.09), 0.001, 0.06)
def flap(r, dur=0.25):  # cloth flapping out (the pocket)
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 400, 3500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.interp(t, [0, 0.03, dur], [0, 0.6, 0]), 0.003, 0.04)
def step_marble(r, g=1.0):  # a leather slipper on marble: a soft slap with a stone ring
    t = tt(0.2); return fades((bp(r.standard_normal(len(t)), 500, 4000) * np.exp(-t / 0.012) + 0.25 * np.sin(phase(np.full(len(t), r.uniform(1800, 2200)))) * np.exp(-t / 0.05)) * 0.6 * g, 0.0005, 0.04)
def steps(r, f0, f1, rate, g=1.0):
    y = np.zeros(ns(fr(f1 - f0) + 0.3)); t0 = 0.0
    while t0 < fr(f1 - f0): addm(y, step_marble(r, g * r.uniform(0.7, 1.0)), t0); t0 += 1 / rate
    return y
def heartbeat(r, dur, bpm=72):
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur - 0.4:
        for d, g in ((0.0, 1.0), (0.22, 0.7)): t = tt(0.25); addm(y, fades(np.sin(phase(np.full(len(t), 55))) * np.exp(-t / 0.07) * g, 0.002, 0.05), t0 + d)
        t0 += 60 / bpm
    return lp(y, 200)
def shing(r):  # a knife picked up: a bright metallic ring
    t = tt(0.7); f = 3100
    return fades((np.sin(phase(np.full(len(t), f))) + 0.6 * np.sin(phase(np.full(len(t), f * 1.51))) + 0.3 * np.sin(phase(np.full(len(t), f * 2.3)))) * np.exp(-t / 0.18) * 0.25 + 0.3 * hp(r.standard_normal(len(t)), 5000) * np.exp(-t / 0.05), 0.001, 0.08)
def saw(r, dur, rate=7.0):  # a knife sawing wood: rasping strokes
    t = np.arange(ns(dur)) / SR; env = 0.5 + 0.5 * np.abs(np.sin(np.pi * rate * t))
    return fades(bp(r.standard_normal(len(t)), 1200, 6000) * env * 0.45 + 0.1 * creak(dur, r, 300, 420, scale=0.4)[: len(t)], 0.01, 0.05)
def snap(r):  # the end piece breaks off
    t = tt(0.2); return fades(bp(r.standard_normal(len(t)), 900, 7000) * np.exp(-t / 0.012) * 1.3, 0.0003, 0.03)
def drip(r, f=None):  # a sweat drop: a tiny liquid plip
    f = f or r.uniform(900, 1300); t = tt(0.12); return fades(np.sin(phase(np.geomspace(f, f * 1.8, len(t)))) * np.exp(-t / 0.03) * 0.4, 0.001, 0.02)
def snuff(r):  # a candle pinched out: a short breath of air + a fizzle
    t = tt(0.35); return fades(bp(r.standard_normal(len(t)), 300, 2500) * np.exp(-t / 0.06) * 0.6 + 0.2 * hp(r.standard_normal(len(t)), 4000) * np.exp(-t / 0.12), 0.002, 0.05)
def ring_bounce(r, n=6):  # a gold ring bouncing on marble, faster and smaller, then a wobbling roll
    y = np.zeros(ns(1.6)); t0, gap, g = 0.0, 0.3, 1.0
    for k in range(n): addm(y, clink(r, r.uniform(3800, 4600), 0.25, 1.4) * g, t0); t0 += gap; gap *= 0.62; g *= 0.7
    t = tt(0.5); addm(y, fades(np.sin(phase(np.full(len(t), 4200))) * (0.5 + 0.5 * np.sin(2 * np.pi * np.geomspace(6, 30, len(t)) * t)) * np.exp(-t / 0.2) * 0.15, 0.01, 0.1), t0)
    return y
def tabla(r, kind="dha", g=1.0):  # tabla-like strokes: dha (low bend + ring), ge (low), na (ring), ti (dry tick)
    t = tt(0.4)
    if kind in ("dha", "ge"):
        lo = np.sin(phase(np.geomspace(150, 95, len(t)) * (1 + 0.04 * np.exp(-t / 0.05)))) * np.exp(-t / 0.18)
        y = lo + (0.5 * np.sin(phase(np.full(len(t), 520))) * np.exp(-t / 0.12) if kind == "dha" else 0)
    elif kind == "na": y = np.sin(phase(np.full(len(t), 520))) * np.exp(-t / 0.11) + 0.3 * np.sin(phase(np.full(len(t), 1040))) * np.exp(-t / 0.05)
    else: y = bp(r.standard_normal(len(t)), 1500, 5000) * np.exp(-t / 0.012) * 0.8
    return fades(y * 0.45 * g, 0.0007, 0.06)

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
hall = lambda d, seed: room_tone(d, seed) + st(breeze(d, rng(seed + 1), 0.4)) * 0.4 + st(bird_chirps(d, rng(seed + 2), 0.12)) * 0.25

# ambience beds (the opening and closing hall beds share seeds, so the loop seam is clean)
bed(hall(D(0, SHOT[2]), 18), 0, SHOT[2], -23, 0.0, 0.05, "the throne hall by day: room tone, a breeze, far birds")
bed(room_tone(D(SHOT[2], SHOT[3]), 20) + st(crickets(D(SHOT[2], SHOT[3]), rng(21), 3)) * 0.6, SHOT[2], SHOT[3], -22, 0.05, 0.05, "the quarters at night: crickets, room tone")
bed(hall(D(SHOT[3], TOTAL), 18) + st(bird_chirps(D(SHOT[3], TOTAL), rng(23), 0.5)) * 0.5, SHOT[3], TOTAL, -22, 0.05, 0.0, "the hall at sunrise: birds (same bed as frame 0)")

for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.17, "a soft whoosh on every cut / place change")
# L1 the sticks fan out; "grow overnight": a rising shimmer
put(clatter(rng(100), 10, 0.45), 0.0, -13, -0.1, "the ten sticks clack as Birbal fans them out")
put(shimmer(rng(101), [72, 76, 79, 84, 88], 0.05, 0.3), fr(F["grow1"]) - 0.05, -18, 0.2, "shimmer: would grow overnight")
# L2 the ring glints, then vanishes in a poof; the emperor's shock
put(shimmer(rng(110), [91, 96], 0.08, 0.3), fr(F["gold"]), -18, 0.3, "ring glint")
put(poofs(rng(111)), fr(POOF), -10, 0.3, "poof: the ring vanishes")
put(shimmer(rng(112), [88, 84, 79, 76, 72], 0.04, 0.25), fr(POOF) + 0.05, -18, 0.3, "falling sparkle")
put(timpani(m2f(38), 0.6, R, 1.2), fr(POOF) + 0.3, -16, 0.0, "shock: the emperor")
put(rattle(0.6, rng(113), 25), fr(F["swore"]) - 0.05, -22, 0.0, "the row shuffles (hands up)")
# L3 the search: chest creak + lid bang, three stamps, the pocket flap, the shoe
put(creak(0.3, rng(120), 150, 260, scale=0.6) * 0.6, fr(LID0) - 0.05, -16, -0.3, "chest lid creaks")
put(lid_bang(rng(121)), fr(LID0) + 0.25, -11, -0.3, "lid bangs back")
for k, f0 in enumerate([STAMP_CHEST, STAMP_POCKET, STAMP_SHOE]): put(stamp(rng(122 + k)), fr(f0) + 0.08, -8, 0.15 * (k - 1), "SEARCHED stamp thumps" if k == 0 else None)
put(flap(rng(126)), fr(POCKET0), -14, 0.2, "pocket flaps out")
put(clack(rng(127), 420, 0.8), fr(SHOE0) + 0.1, -16, 0.0, "the shoe lifted")
put(brass(m2f(43), 0.45, 0.5, R, "tuba", -18, 0.08, -3.0), fr(F["nothing"]), -16, 0.0, "found nothing: a falling tuba")
# L4 the emperor stands and shouts: rumble + brass stabs; the row trembles
put(creak(0.4, rng(130), 80, 140, scale=0.8) * 0.4, fr(EMP_RISE0) + 0.05, -18, 0.0, "the throne creaks: he rises")
put(rattle(1.0, rng(131), 40), fr(F["all4"]), -20, 0.0, "the row trembles")
put(cymbal(0.6, R, 1.2, 1.0), fr(F["fired"]), -16, 0.0, "crash on FIRED")
# L5 Birbal walks in: slippers on marble, the bundle rattling
put(steps(rng(140), WALK5_0, WALK5_1, 2.2), fr(WALK5_0), -16, -0.1, "Birbal's footsteps on marble")
put(clatter(rng(141), 5, 0.3) * 0.6, fr(F["bundle"]), -18, 0.2, "the bundle rattles")
# L6 the rack: a soft tock passing each stick; a ding on "difference"
for k in range(10): put(clack(rng(150 + k), 900 + 30 * k, 0.5), fr(SEG[5]) + 0.08 + 0.17 * k, -20, 0.6 * (k / 9 - 0.5), "tocks along the rack" if k == 0 else None)
put(glock(m2f(96), 0.55, R, 1.2), fr(F["difference"]), -15, 0.0, "ding: not a hair of difference")
# L7 the claim: a magic rise on "grow", a pling on "one finger"
put(shimmer(rng(160), [72, 76, 79, 83, 86, 91], 0.06, 0.35), fr(F["grow7"]) - 0.05, -14, 0.3, "magic rise: the stick will grow")
put(glock(m2f(98), 0.6, R, 1.0), fr(F["one7"]), -14, 0.3, "pling: one finger")
# L8 (no laughs synthesized) the music stops dead on "nobody"; a sweat drip on the thief
put(drip(rng(170)), fr(F["loud"]) + 0.1, -14, 0.0, "sweat drip: the thief")
# L9-L12 night
put(heartbeat(rng(180), fr(F["grabbed"] - F["night"])), fr(F["night"]) + 0.5, -14, 0.0, "a heartbeat under the night")
put(drip(rng(181)), fr(F["didnt"]) + 0.1, -15, 0.0, "sweat drip")
tk = np.zeros(ns(fr(MELT1 - MELT0) + 0.2)); t0 = 0.0; rt = rng(184)
while t0 < fr(MELT1 - MELT0): addm(tk, clink(rt, 2200 if int(t0 * 8) % 2 else 1800, 0.03, 0.4) * 0.45, t0); t0 += 0.125
put(tk, fr(MELT0), -16, 0.2, "time-lapse ticking: for hours")
put(shing(rng(185)), fr(F["knife"]), -13, 0.1, "the knife: shing")
put(saw(rng(186), fr(CUT1 - CUT0) * 0.7), fr(CUT0), -13, 0.0, "sawing the stick")
put(snap(rng(187)), fr(CUT0) + fr(CUT1 - CUT0) * 0.7, -10, 0.0, "snap: the end piece breaks off")
put(clack(rng(188), 600, 0.9), fr(CUT0) + fr(CUT1 - CUT0) * 0.7 + 0.28, -13, 0.2, "...and drops on the mat")
put(rattle(0.4, rng(189), 30) * 0.5, fr(HIDE0) + 0.1, -18, -0.2, "pillow rustle: the shavings go under")
put(pop(rng(190)), fr(KC0) + 0.05, -20, 0.4, "KC peeks out (tiny pop)")
put(snuff(rng(191)), fr(SNUFF), -12, 0.2, "the candle snuffed out")
# L13 dawn: each stick drops into its slot (a wood tock), Birbal's steps
for k, f0 in enumerate(DROPS): put(clack(rng(200 + k), 700 + 25 * k, 0.9), fr(f0) + 0.12, -14, 0.6 * (k / 9 - 0.5), "each stick drops into its slot" if k == 0 else None)
put(steps(rng(210), WALK13_0, WALK13_1, 3.0, 0.8), fr(WALK13_0), -18, 0.0, "Birbal's steps along the rack")
# L14-L15 nine plucks... then the sting on the short one
for k in range(6): put(pluck(m2f([62, 65, 67, 69, 72, 74][k]), 0.35, R, 0.6, 0.6), fr(SEG[13]) + 0.13 * k, -17, 0.4 * (k / 5 - 0.5), "a pluck per stick: nine the same" if k == 0 else None)
put(timpani(m2f(36), 0.9, R, 1.8), fr(SHORT_HIT), -10, 0.0, "STING: one was shorter")
put(brass(m2f(48), 0.5, 0.75, R, "horn", -10, 0.1, -2.0), fr(SHORT_HIT), -14, 0.0)
put(cymbal(0.5, R, 1.6, 1.2), fr(SHORT_HIT), -18, 0.0)
# L16 sweat drips, faster
for k in range(5): put(drip(rng(220 + k)), fr(SEG[15]) + 0.4 * k, -14 + k, 0.2 * ((k % 3) - 1), "sweat drips, faster" if k == 0 else None)
# L17 the punchline; the guards run in; the turban flies; the ring bounces on the marble
put(steps(rng(230), RUSH0, RUSH1, 6.0, 1.1), fr(RUSH0), -13, -0.3, "the guards' running feet")
put(steps(rng(231), RUSH0, RUSH1, 6.4, 1.0), fr(RUSH0) + 0.04, -14, 0.3)
put(whoosh(0.4, rng(232), 0.2, 600, 3000), fr(POP_T) - 0.05, -12, -0.2, "whoosh: the turban flies off")
put(ring_bounce(rng(233)), fr(POP_T) + 0.35, -10, 0.2, "the ring bounces on the marble")
put(shimmer(rng(234), [84, 88, 91, 96], 0.05, 0.4), fr(POP_T) + 0.3, -15, 0.2, "sparkle: the ring")

# ---------------------------------------------------------------- music (108 bpm): a sly trickster motif in a raga-flavoured scale
BPM = 108; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(77)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
# scale: D Bhairav-ish (D Eb F# G A Bb C#), root 50
SLY = [(0, 62), (0.5, 63), (1, 66), (1.5, 67), (2, 69), (3, 67), (3.5, 66), (4, 63), (5, 62), (6, 69), (6.5, 70), (7, 69)]
SEARCH = [(0, 69), (0.5, 66), (1, 69), (1.5, 67), (2, 66), (2.5, 63), (3, 62), (4, 74), (4.5, 73), (5, 70), (5.5, 69), (6, 67), (7, 66)]
DAWN = [(0, 66), (1, 69), (2, 74), (3, 73), (4, 70), (5, 69), (6, 66), (7, 69)]
def drone(t0, t1, root=50, vel=0.22):  # a tanpura-like drone: root + fifth + octave
    mput(pad([m2f(root - 12), m2f(root - 5), m2f(root)], t1 - t0 + 0.3, vel, MR, 0.4, 0.5, warm=1400, detune=4.0), t0, 1.0, 0.0)
def groove(t0, t1, vel=1.0, beat=BEAT, fill=False):
    pat = ["dha", "ti", "na", "ti", "dha", "dha", "na", "ti"]
    b = t0; k = 0
    while b < t1 - 0.05:
        for j, kind in enumerate(pat):
            x = b + j * beat / 2
            if x < t1: mput(tabla(MR, kind, vel * (1.1 if j == 0 else 0.85)), x, 1.0, -0.1 if kind in ("dha", "ge") else 0.15)
        b += 4 * beat; k += 1
def melody(t0, t1, mel, vel=1.0, beat=BEAT, inst="pluck", octave=0):
    b = t0
    while b < t1 - 0.05:
        for off, n in mel:
            x = b + off * beat
            if x < t1:
                y = pluck(m2f(n + octave), 0.36 * vel, MR, 0.75, 0.75) if inst == "pluck" else glock(m2f(n + 12 + octave), 0.24 * vel, MR, 0.9)
                mput(y, x, 1.0, 0.3)
        b += 8 * beat
def hit(t, notes=(50, 57, 62), lo=38, g=1.0):
    mput(timpani(m2f(lo), 0.9 * g, MR, 1.8), t)
    for n in notes: mput(vibes(m2f(n), 0.42 * g, MR, 1.3), t, 1.0, 0.2)
def stab(t, notes=(50, 57, 62, 66), g=1.0, dur=0.35):
    for n in notes: mput(brass(m2f(n), dur, 0.55 * g, MR, "horn", -12, 0.06), t, 1.0, 0.0)
# the downbeat hit on frame 0 (the loop lands here); the sly motif under the hook
hit(0.0, (50, 57, 62, 66), 38, 0.85)
drone(0.0, fr(SEG[2])); groove(0.0, fr(SEG[2]), 0.9); melody(0.0, fr(SEG[2]), SLY, 0.9)                  # hook + the ring
groove(fr(SEG[2]), fr(SEG[3]), 1.0, BEAT * 0.75); melody(fr(SEG[2]), fr(SEG[3]), SEARCH, 0.9, BEAT * 0.75)   # the search: bouncy, faster
for f0 in (F["ring4"], F["ten4"]): stab(fr(f0), (50, 56, 62), 0.8, 0.25)                                   # the emperor's outburst
stab(fr(F["fired"]), (50, 56, 62, 68), 1.1, 0.6); hit(fr(F["fired"]), (50, 56, 62), 38, 0.9)
drone(fr(SEG[4]), fr(F["nobody"])); groove(fr(SEG[4]), fr(F["nobody"]), 0.9); melody(fr(SEG[4]), fr(F["nobody"]), SLY, 0.95)   # Birbal: the sly motif
cue(fr(F["nobody"]), "the music stops dead: nobody laughed too loud")
drone(fr(SHOT[2]), fr(SHOT[3]), 50, 0.16); melody(fr(SHOT[2]), fr(F["grabbed"]), [(0, 62), (2, 66), (4, 63), (6, 62)], 0.55, BEAT, "glock")   # the night: hushed
mput(pad([m2f(n) for n in (38, 45, 51)], fr(SHOT[3]) - fr(F["grabbed"]) + 0.3, 0.3, MR, 0.1, 0.4, warm=700), fr(F["grabbed"]))   # tension: the knife
hit(fr(SNUFF), (50, 57), 38, 0.4)
drone(fr(SHOT[3]), fr(SHORT_HIT)); melody(fr(SHOT[3]), fr(SEG[13]), DAWN, 0.8, BEAT, "glock"); groove(fr(SEG[12]) + 0.6, fr(SEG[13]), 0.6)   # sunrise
drone(fr(SHORT_HIT), DUR, 50, 0.2)
mput(pad([m2f(n) for n in (50, 51, 57)], fr(SEG[16]) - fr(SHORT_HIT) + 0.2, 0.26, MR, 0.1, 0.3, warm=900), fr(SHORT_HIT))   # the thief sweats
groove(fr(SEG[16]), DUR, 1.0); melody(fr(SEG[16]), DUR, SLY, 1.0)                                          # the punchline, to the loop
hit(fr(F["his"]), (50, 57, 62, 66), 38, 0.9); stab(fr(F["his"]), (50, 57, 62, 66), 1.0, 0.5)
# the pickup: A-C#-D on the last three half-beats, a snare roll up, landing on the frame-0 hit (D) when the short loops
for k, n in enumerate([69, 73, 74]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.6, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(1.1, 3); mus = 0.78 * mus + 0.22 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + sly plucked motif over a drone and tabla"); cue(fr(SEG[2]), "bouncy search"); cue(fr(F["fired"]), "brass + timpani: FIRED")
cue(fr(SEG[4]), "the sly motif: Birbal"); cue(fr(SHOT[2]), "hushed night: drone, glock"); cue(fr(F["grabbed"]), "low tension pad: the knife")
cue(fr(SHOT[3]), "sunrise: glock over the drone"); cue(fr(SHORT_HIT), "sting + tension"); cue(fr(SEG[16]), "the punchline groove to the loop")
cue(DUR - 1.5 * BEAT, "pickup A-C#-D + snare roll into the loop's downbeat")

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
    fh.write(f"# The Stick That Caught a Thief - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends 0.8 s after \"his.\"; the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
