# Sound for "Why Babies Get Claps, Grandpas Get Sighs": voice (gain only) + an original score (a warm F-major holiday
# music box for the family, a sardonic A-minor pluck when the big brother is embarrassed, a lullaby while they doze, a
# bright C-major bounce for the claps, a wondering shimmer in the brain, glassy tones as the glow dims and the mirror
# ages him, a tender music box for the old photo, the bright bounce again for the payoff) ducked under the speech +
# synthesized SFX (fire crackle and room tones, hand claps, walker taps, step-count dings, the tea slosh, peas pattering,
# the "aww" harp, deflating slide-whistle sighs, camera shutters, the eye-roll whistle, the cookie pop and crunch, a
# time-warp swell for the mirror, the drawer, a paper rustle, a chair creak, the confetti popper and paper flutter).
# No synthesized laughs, sighs or crowd voices (owner's notes on earlier drafts).
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends right after "too."; the last bar is a pickup that lands on the downbeat hit at frame 0, and the
# living-room bed at the end is the same as at the start.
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
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[6] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
STEP_POPS = [F["three"], F["wobbly"] + 6, F["steps1"] + 6]
WALK1 = F["steps1"] + 26
SPILL = F["spills"] + 2
PEAS5, PEAS6, PHONES0 = F["drops5"] + 2, F["drops6"] + 2, F["out7"] - 4
KC0 = F["dozes8"] + 14
KIDUP0 = F["kid"] - 6
COOKIE0 = F["free"] - 4
AGE0, AGE1, PULL0 = F["whispers"] - 2, F["future"] + 12, F["pull"] - 4
DRAWER0, LIFT0 = F["finds"] - 2, F["photo"] - 6
RISE0 = F["stands"] - 6; RISE1 = RISE0 + 16
POP15 = F["cheers15"] - 2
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
living = lambda d: room_tone(d, 18) + fire(d, 19) * 0.8 + winter(d, 17, 0.3) * 0.25

# ambience beds (the opening and closing living-room beds share seeds, so the loop seam is clean)
bed(living(D(0, SHOT[2])), 0, SHOT[2], -22, 0.0, 0.05, "living room: fire crackle, room tone, wind outside")
bed(room_tone(D(SHOT[2], SHOT[3]), 20) + cutlery(D(SHOT[2], SHOT[3]), 21), SHOT[2], SHOT[3], -21, 0.05, 0.05, "dining room: room tone, cutlery clinks")
bed(hum(D(SHOT[3], SHOT[4]), 22, 90) * 0.6, SHOT[3], SHOT[4], -26, 0.05, 0.05, "inside the head: a soft hum")
bed(room_tone(D(SHOT[4], SHOT[5]), 23) + st(clock_tick(D(SHOT[4], SHOT[5]), rng(24))) * 0.5, SHOT[4], SHOT[5], -22, 0.05, 0.05, "hallway: room tone, a ticking clock")
bed(living(D(SHOT[5], TOTAL)), SHOT[5], TOTAL, -22, 0.05, 0.0, "the living room again (same bed as frame 0)")

for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.17, "a soft whoosh on every cut / place change")
# L1 the kid's claps, the walker taps, the step count
put(claps(rng(100), fr(F["see2"] + 40), 3.4, 1), 0.0, -12, 0.35, "the kid's claps")
put(claps(rng(101), fr(SEG[2]) - 0.3, 2.6, 2), 0.2, -24, -0.3, "Mom and Dad clapping (soft, far)")
for k, f0 in enumerate(STEP_POPS):
    put(tap(rng(110 + k)), fr(f0) - 0.05, -14, -0.1, "walker taps" if k == 0 else None)
    put(glock(m2f([84, 88, 91][k]), 0.6, R, 1.0), fr(f0), -14, 0.0, "step count dings 1-2-3" if k == 0 else None)
put(glock(m2f(96), 0.5, R, 0.8), fr(F["walk"]), -16, 0.2, "sparkle: like a baby's first walk")
# L2 the holiday tree twinkle; the facepalm
for k, n in enumerate([91, 96, 98, 103]): put(glock(m2f(n), 0.3, R, 0.9), fr(F["holidays"]) + 0.06 * k, -19, 0.3 * (k - 1.5), "tree lights twinkle" if k == 0 else None)
put(thud(R, 160, 0.4), fr(F["mortified"]) + 0.15, -16, 0.3, "facepalm slap")
# L3 "Stop it!": a sharp sting
put(whoosh(0.25, rng(120), 0.15, 800, 3500), fr(F["stop"]) - 0.15, -18, 0.3)
put(slide_whistle(R, 1100, 700, 0.2), fr(F["embarrassing"]) + 0.2, -22, 0.3)
# L4 the brother sighs (deflating whistle); the teacup rattles; the tea spills; another sigh
put(sigh_whistle(rng(130)), fr(F["sighs4"]), -17, 0.2, "deflating sigh (slide whistle)")
put(rattle(0.5, rng(131), 30), fr(SPILL) - 0.5, -18, -0.2, "teacup rattles on the saucer")
put(slosh(rng(132)), fr(SPILL), -12, -0.2, "tea sloshes out")
put(sigh_whistle(rng(133), 0.8), fr(F["tea"]) + 0.15, -17, 0.2)
# L5 dinner: the baby drops her peas; "aww" harp
put(patter(rng(140), 9, 0.6), fr(PEAS5) + 0.15, -14, 0.3, "peas patter on the tray")
put(harp(rng(141), [65, 69, 72, 77, 81, 84], 0.05, 0.4), fr(F["aww"]) - 0.1, -13, 0.0, "the 'aww' harp")
# L6 Grandpa drops his peas; the table sighs
put(patter(rng(150), 8, 0.6), fr(PEAS6) + 0.15, -14, -0.1, "peas patter on the table")
put(sigh_whistle(rng(151), 0.9), fr(F["sighs6"]), -14, 0.0, "the whole table sighs (deflating whistle)")
put(sigh_whistle(rng(152), 0.8) * 0.7, fr(F["sighs6"]) + 0.1, -17, 0.4)
# L7 the baby dozes; out come the phones: shutters
put(musicbox(m2f(84), 0.3, R, 1.2), fr(F["dozes7"]), -17, 0.2, "lullaby ping: the baby dozes")
for k in range(5): put(shutter(rng(160 + k)), fr(F["phones"]) + 0.27 * k, -14 if k % 2 else -16, 0.4 * ((k % 3) - 1), "camera shutters" if k == 0 else None)
# L8 Grandpa dozes; KC peeks (a tiny pop); the eye roll
put(musicbox(m2f(79), 0.3, R, 1.2), fr(F["dozes8"]), -17, -0.2, "lullaby ping: Grandpa dozes")
put(pop(R), fr(KC0) + 0.05, -20, 0.4, "KC peeks out (tiny pop)")
put(slide_whistle(R, 500, 1100, 0.4), fr(F["rolls"]), -17, 0.3, "eye-roll slide whistle")
# L9 the point
put(whoosh(0.25, rng(170), 0.15, 800, 3500), fr(F["wake"]) - 0.1, -19, -0.2)
# L10 the kid jumps up and claps louder; Grandpa beams
put(creak(0.35, rng(180), 120, 200, scale=0.6) * 0.4, fr(KIDUP0) + 0.05, -18, -0.3, "chair creak: the kid jumps up")
put(claps(rng(181), fr(F["louder"] - F["claps"]), 3.6, 1), fr(F["claps"]), -11, -0.3, "claps")
put(claps(rng(182), fr(SEG[10] - F["louder"]), 5.0, 1), fr(F["louder"]), -9, -0.3, "claps, louder and faster")
put(boing(rng(183), 240, 0.35), fr(F["grandpa10"]) + 0.1, -15, 0.2, "startled boing: Grandpa wakes up")
put(slide_whistle(R, 600, 900, 0.3) * 0.6, fr(F["beams"]) + 0.1, -20, 0.2, "embarrassed little whistle")
# L11 big head / huge eyes / chubby cheeks: a pop on each circle; the reward centre lights up; the cookie
for k, b in enumerate(["big11", "huge", "chubby"]): put(pop(R), fr(F[b]), -16, 0.2 * (k - 1), "pops on the circled features" if k == 0 else None)
for k, n in enumerate([72, 76, 79, 84, 88, 91]): put(glock(m2f(n), 0.35, R, 1.2), fr(F["light"]) + 0.07 * k, -15, 0.2 * (k - 2.5), "rising shimmer: the reward centre lights up" if k == 0 else None)
put(pop(R), fr(COOKIE0) + 0.1, -13, 0.0, "the cookie pops out")
put(crunch_bite(rng(190)), fr(F["treat"]) + 0.2, -13, 0.1, "cookie crunch")
# L12 old age: the glow dims; the mirror ages him; he pulls away
put(slide_whistle(R, 700, 260, 0.9) * 0.8, fr(F["opposite"]), -18, 0.0, "the glow dims (falling tone)")
put(swell(rng(200), fr(AGE1 - AGE0)), fr(AGE0), -14, 0.0, "time-warp swell: the reflection ages")
put(st(clock_tick(fr(AGE1 - AGE0), rng(201))) * 1.4, fr(AGE0), -14, 0.0, "fast clock ticks")
put(thud(R, 140, 0.5), fr(F["future"]) + 0.1, -16, 0.0)
for k in range(2): put(tap(rng(210 + k)) * 0.6, fr(PULL0) + 0.1 + 0.3 * k, -18, 0.2, "steps back" if k == 0 else None)
# L13 the photo wall: a soft whoosh along each frame
for k, b in enumerate(["baby13", "better", "day", "grandpa13"]): put(whoosh(0.3, rng(220 + k), 0.18, 500, 2500), fr(F[b]) - 0.2, -22, 0.3 * (k - 1.5), "glides along the photo wall" if k == 0 else None)
# L14 the drawer, the photo, the softening
put(drawer_slide(rng(230)), fr(DRAWER0), -13, -0.2, "the drawer slides out")
put(paper(rng(231), 0.5), fr(LIFT0) + 0.1, -14, -0.1, "paper rustle: the old photo")
# L15 the chair creaks as Grandpa stands; the confetti popper; everyone claps
put(creak(0.6, rng(240), 90, 150, scale=0.8) * 0.5, fr(RISE0) + 0.1, -16, -0.3, "armchair creak: Grandpa stands")
put(tap(rng(241)), fr(RISE1), -13, -0.3, "walker tap")
for k, n in enumerate([84, 88, 91, 96]): put(glock(m2f(n), 0.45, R, 1.1), fr(F["brother15"]) - 0.1 + 0.05 * k, -15, 0.2 * (k - 1.5), "sparkle chord: Grandpa's first smile" if k == 0 else None)
put(claps(rng(242), DUR - fr(F["now"]), 3.0, 3), fr(F["now"]), -14, 0.2, "the family claps")
put(claps(rng(243), DUR - fr(F["brother15"]), 4.0, 2), fr(F["brother15"]), -11, -0.1, "the brother claps too")
put(popper(rng(244)), fr(POP15), -8, 0.0, "confetti popper")
put(flutter(rng(245), DUR - fr(POP15)), fr(POP15) + 0.1, -16, 0.0, "confetti flutter")
put(cymbal(0.5, R, 1.4, 0.8), fr(POP15), -19, 0)

# ---------------------------------------------------------------- music (100 bpm): warm F-major music box / sardonic A minor / lullaby / bright C major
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
# the downbeat hit on frame 0 (the loop lands here), the warm holiday music box under the hook
hit(0.0, (60, 64, 67, 72), 36, 0.85)
section(0.0, fr(SEG[2]), BRIGHT, mel=True, vel=0.85, mel_fn="musicbox")                         # cheering Grandpa's steps, the holidays
section(fr(SEG[2]), fr(SHOT[2]), SNEAK, mel=True, vel=0.75, mel_fn="pluck")                      # the brother: embarrassed, sighing
section(fr(SHOT[2]), fr(SEG[6]), COSY, mel=True, vel=0.8, mel_fn="glock")                         # dinner: aww / sigh
section(fr(SEG[6]), fr(SEG[9]), COSY, bass=False, brushes=False, mel=True, vel=0.6, mel_fn="musicbox")   # the lullaby: dozing
section(fr(SEG[9]), fr(SHOT[3]), BRIGHT, mel=True, vel=0.85, mel_fn="glock")                      # claps louder, Grandpa beams, baby features
mput(pad([m2f(n) for n in (53, 60, 65, 69, 72)], fr(F["opposite"]) - fr(SHOT[3]) + 0.3, 0.3, MR, 0.3, 0.4, warm=1800), fr(SHOT[3]))   # wonder: the reward centre
section(fr(SHOT[3]), fr(F["opposite"]), COSY, bass=False, chords=False, brushes=False, mel=True, vel=0.65, mel_fn="glock")
cold(fr(F["opposite"]), fr(SEG[12]), 0.9)                                                         # it dims; the mirror ages him
mput(pad([m2f(n) for n in (53, 57, 60, 65)], fr(F["first14"]) - fr(SEG[12]) + 0.4, 0.26, MR, 0.5, 0.5, warm=1200), fr(SEG[12]))   # tender: the photo wall, the old photo
section(fr(SEG[12]), fr(F["first14"]), COSY, bass=False, chords=False, brushes=False, mel=True, vel=0.6, mel_fn="musicbox")
hit(fr(F["first14"]), (65, 69, 72, 77), 41, 0.4)
section(fr(F["first14"]), DUR, BRIGHT, mel=True, vel=0.9, mel_fn="glock")                         # the payoff, to the loop
hit(fr(RISE1), (60, 64, 67, 72), 36, 0.55)
hit(fr(POP15), (64, 67, 72, 76), 40, 0.75)
# the pickup: G-A-B on the last three half-beats, snare roll up, landing on the frame-0 hit (C) when the short loops
for k, n in enumerate([67, 69, 71]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + bright music box"); cue(fr(SEG[2]), "sardonic pluck: the brother"); cue(fr(SHOT[2]), "warm glock: dinner")
cue(fr(SEG[6]), "lullaby: dozing"); cue(fr(SEG[9]), "bright bounce: claps louder"); cue(fr(SHOT[3]), "wonder pad: the reward centre")
cue(fr(F["opposite"]), "cold glass: it dims, the mirror"); cue(fr(SEG[12]), "tender music box: the photos"); cue(fr(F["first14"]), "hit + bright bounce to the loop")
cue(DUR - 1.5 * BEAT, "pickup G-A-B + snare roll into the loop's downbeat")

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
    fh.write(f"# Why Babies Get Claps, Grandpas Get Sighs - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"too.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
