# Sound for "Why Phones Die in the Cold": voice (gain only) + an original score (a wintry F-major music-box tune for the
# hero, a sneaky A-minor caper for the friend's mocking and filming, glassy cold tones as the battery freezes, a bright
# C-major bounce when the charge comes back) ducked under the speech + synthesized SFX (winter wind and street, snow
# crunch steps, phone power-down and power-up chimes, the vibration buzz, jacket rustles, a toy squeak for the teddy
# bear, the eye-roll slide whistle, the record beep, the skate scrape, battery hum and fizz, ice crackle, the error
# beep, the sparkle chord, the freezer hum, the jar rattle, honey glugs, the car engine, the skid and the snow wave).
# No synthesized laughs or crowd voices (owner's notes on earlier drafts).
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends right after "shirt."; the last bar is a pickup that lands on the downbeat hit at frame 0, and the
# bus-stop street bed at the end is the same as at the start.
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
DEAD1, STUFF0, STUFF1 = F["forty"] + 8, F["shoves1"] - 8, F["shirt1"] + 2
BUBBLE0, SNOW0, SNOW1, BUZZ0 = F["ride"] - 4, SEG[4] - 2, F["shirt5"] - 4, F["buzzing"] - 8
OUT6, ON6 = SEG[5] - 2, F["flicks"]
WALK0, WALK1, KC0 = SEG[7] - 2, F["phone8"] - 2, F["then8"] + 24
LIFT8, DEAD8, PIT0, FILM0 = F["phone8"] - 2, F["dies8"] + 4, F["jams"] - 2, F["friend9"] + 2
BUZZ11, OUT11, ON11 = F["buzzes"] - 4, F["lights"] - 8, F["lights"]
HUG0, POUR0 = SEG[14] - 2, F["flows"] - 6
DEAD16, LOOK16, HIDE0, HIDE1 = F["pct50"] + 8, F["pct50"] + 14, F["quietly"] + 2, F["shoves16"] + 14
CAR0, CAR1 = F["shirt16"] - 26, F["shirt16"] + 2
WAVE0 = CAR1 - 8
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

# ambience beds (the opening and closing bus-stop beds share a seed, so the loop seam is clean)
bed(street(D(0, SHOT[2]), 19), 0, SHOT[2], -21, 0.0, 0.05, "snowy street: wind, muffled traffic")
bed(ice_creaks(D(SHOT[2], SHOT[3]), 20), SHOT[2], SHOT[3], -20, 0.05, 0.05, "frozen lake: open wind, far ice groans")
bed(hum(D(SHOT[3], SHOT[4]), 21), SHOT[3], SHOT[4], -24, 0.05, 0.05, "inside the phone: electronics hum")
bed(room_tone(D(SHOT[4], SHOT[5]), 22) + st(0.4 * np.sin(2 * np.pi * 120 * np.arange(ns(D(SHOT[4], SHOT[5]))) / SR)) * 0.3, SHOT[4], SHOT[5], -24, 0.05, 0.05, "kitchen: room tone, fridge hum")
bed(street(D(SHOT[5], TOTAL), 19), SHOT[5], TOTAL, -21, 0.05, 0.0, "the street again (same bed as frame 0)")

for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.17, "a soft whoosh on every place change")
# L1 the phone dies at 40 %, down his shirt
put(chatter(rng(200), 1.0), 0.05, -21, -0.2, "teeth chatter (40 %)")
put(power_down(rng(201)), fr(DEAD1), -11, 0.2, "phone powers down")
put(whoosh(0.4, rng(202), 0.2, 500, 3000), fr(STUFF0) + 0.2, -17, -0.1)
put(rustle(rng(203), 0.7), fr(STUFF0) + 0.45, -12, -0.1, "jacket rustle: down his shirt")
put(glock(m2f(96), 0.5, R, 0.8), fr(STUFF1), -16, 0.2, "smug sparkle")
# L2 -15, the ride bubble, the friend loses it
put(crackle(rng(210), 1.0), fr(F["minus"]) - 0.1, -14, 0.3, "icy crackle on -15")
put(st(winter(1.3, 211, 2.0)), fr(F["minus"]), -14, 0, "a gust")
put(pop(R), fr(BUBBLE0), -14, 0.2, "thought bubble pops up")
put(beep(rng(212), 2, 1600), fr(BUBBLE0) + 0.3, -20, 0.25, "the little car on the map")
put(boing(rng(213), 200, 0.35), fr(F["losing"]), -18, 0.3)
# L3 "Bro, it's dead!": the point at the poster
put(whoosh(0.25, rng(220), 0.15, 800, 3500), fr(F["battery3"]) - 0.15, -19, 0.3)
# L4 the teddy bear
put(squeak(rng(230), 900), fr(F["teddy"]), -16, 0.3, "toy squeak: teddy bear")
put(squeak(rng(231), 760), fr(F["mocking"]), -19, 0.3)
# L5 two minutes later: a fast clock + snow piling; the shirt buzzes
put(clock_tick(fr(SNOW1 - SNOW0) + 0.2, rng(240)) * 1.0, fr(SNOW0), -14, 0, "time passes: fast ticking")
put(whoosh(0.9, rng(241), 0.5, 300, 1500, tail=0.4), fr(SNOW0) + 0.1, -18, 0, "snow settles on their heads")
put(vibrate(rng(242), fr(SEG[5] - BUZZ0)), fr(BUZZ0), -9, -0.15, "BZZZ: the shirt buzzes")
# L6 the screen flicks back on; the eye roll
put(rustle(rng(250), 0.5), fr(OUT6), -14, -0.1)
put(power_up(rng(251)), fr(ON6), -11, -0.1, "power-up chime: 39 %")
put(slide_whistle(R, 500, 1100, 0.4), fr(F["rolls"]), -17, 0.3, "eye-roll slide whistle")
# L7 "Lucky glitch."
put(boing(rng(260), 260, 0.3), fr(F["glitch"]), -19, 0.3)
# L8 snow steps across the lake; KC skates past; it dies again
for k in range(14):
    t0 = fr(WALK0) + 0.08 + k * 0.29
    if t0 < fr(WALK1): put(crunch(rng(270 + k)), t0, -15 if k % 2 else -17, 0.2 * ((k % 2) * 2 - 1), "boot steps crunching" if k == 0 else None)
put(skate(rng(285), 1.3), fr(KC0), -18, -0.4, "KC skates past")
put(power_down(rng(286)), fr(DEAD8), -11, -0.1, "phone dies again")
# L9 into the armpit; the friend starts filming
put(rustle(rng(290), 0.6), fr(PIT0) + 0.1, -12, -0.1, "jacket squish: armpit")
put(rec_beep(rng(291)), fr(FILM0), -15, 0.3, "record beep")
# L10 hatching it like an egg: little rocking boings
for k in range(3): put(boing(rng(300 + k), 150 + 25 * k, 0.25), fr(SEG[9]) + 0.3 + 0.45 * k, -21, -0.2)
# L11 the armpit buzzes; 38 %
put(vibrate(rng(310), fr(OUT11 - BUZZ11)), fr(BUZZ11), -9, -0.15, "BZZZ: the armpit buzzes")
put(power_up(rng(311)), fr(ON11), -10, -0.1, "power-up chime: 38 %")
put(ding(rng(312), 96, 103), fr(F["pct38"]), -13, 0, "DING")
# L12-L14a inside the battery
for k, n in enumerate([84, 88, 91, 96, 100]): put(glock(m2f(n), 0.35, R, 0.9), fr(SHOT[3]) + 0.07 * k, -18, 0.2 * (k - 2), "shimmer: inside the battery" if k == 0 else None)
put(fizz(rng(320), fr(F["cold13"] - SHOT[3])), fr(SHOT[3]), -18, 0.1, "ions fizz through the gel")
put(fizz(rng(321), 1.6) * np.linspace(1, 0.1, ns(1.6)), fr(F["cold13"]), -19, 0.1)
put(crackle(rng(322), 1.6, 60), fr(F["cold13"]), -12, 0, "frost creeps in")
put(slide_whistle(R, 900, 240, fr(F["drops"] - F["voltage"]) + 0.3), fr(F["voltage"]), -15, 0, "the needle drops")
put(err_beep(rng(323)), fr(F["empty"]), -13, 0.3, "error beep: 0 %")
for k, n in enumerate([77, 81, 84, 89]): put(glock(m2f(n), 0.4, R, 1.2), fr(F["charge"]) + 0.05 * k, -14, 0.2 * (k - 1.5), "sparkle chord: the charge never left" if k == 0 else None)
# L14b-L15 the kitchen: freezer mist; the jar won't pour; body heat; it flows
put(hiss(rng(330), 1.4), fr(SHOT[4]) + 0.05, -20, 0.3, "freezer mist hiss")
put(rattle(0.8, rng(331), 34), fr(F["pour"]) - 0.1, -14, 0.1, "the jar rattles (nothing comes out)")
put(clink(rng(332), 2600, 0.12, 1.2), fr(F["full"]), -14, 0.1, "glass tap: still full")
put(whoosh(0.7, rng(333), 0.4, 200, 1200, tail=0.3), fr(HUG0), -17, -0.2, "warm whoosh: body heat")
put(glug(rng(334), 1.2), fr(POUR0) + 0.15, -11, 0.0, "honey glugs out")
# L16 the friend's phone dies at 50 %; the shove; the ride; the snow wave
put(power_down(rng(340)), fr(DEAD16), -11, 0.25, "his phone dies")
for k in range(2): put(whoosh(0.22, rng(341 + k), 0.12, 600, 2800), fr(LOOK16) + 0.25 * k, -21, 0.4 * (k * 2 - 1))
put(rustle(rng(343), 0.6), fr(HIDE0) + 0.35, -12, 0.25, "jacket rustle: down his own shirt")
put(st(engine(fr(CAR1 - CAR0) + 0.4, rng(344), 14, 0.4)) * np.linspace(0.2, 1.0, ns(fr(CAR1 - CAR0) + 0.4))[None, :], fr(CAR0), -12, 0.4, "the ride approaches")
put(skid(rng(345), 0.6), fr(CAR1) - 0.45, -9, 0.3, "skid on packed snow")
put(whoosh(0.8, rng(346), 0.2, 200, 4000, tail=0.4), fr(WAVE0), -7, 0.1, "the snow wave")
for k in range(10): put(poof(rng(350 + k)), fr(WAVE0) + 0.04 + 0.05 * k, -12, -0.5 + 0.1 * k)
put(cymbal(0.5, R, 1.4, 0.7), fr(WAVE0), -18, 0)

# ---------------------------------------------------------------- music (100 bpm): wintry F-major music box / sneaky A minor / cold glass / bright C major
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
# the downbeat hit on frame 0 (the loop lands here), the wintry music box under the hook
hit(0.0, (53, 57, 60, 65), 29, 0.85)
section(0.0, fr(SEG[1]), COSY, mel=True, vel=0.85)
section(fr(SEG[1]), fr(SEG[4]), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                       # the friend laughs, mocks
section(fr(SEG[4]), fr(SHOT[2]), COSY, mel=True, vel=0.8)                                      # two minutes later, the buzz
hit(fr(ON6), (57, 60, 64, 69), 33, 0.5)
section(fr(SHOT[2]), fr(ON11), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                        # the lake: filming him
hit(fr(ON11), (60, 64, 67, 72), 36, 0.65)                                                      # 38 %!
section(fr(ON11) + 0.15, fr(SHOT[3]), BRIGHT, mel=True, vel=0.85, mel_fn="glock")
mput(pad([m2f(n) for n in (53, 60, 65, 69)], fr(F["cold13"]) - fr(SHOT[3]) + 0.3, 0.26, MR, 0.3, 0.3), fr(SHOT[3]))   # inside: warm pad
section(fr(SHOT[3]), fr(F["cold13"]), COSY, bass=False, chords=False, brushes=False, mel=True, vel=0.65)
cold(fr(F["cold13"]), fr(F["charge"]))                                                         # the gel freezes
hit(fr(F["charge"]), (65, 69, 72, 77), 41, 0.45)
cold(fr(SHOT[4]), fr(HUG0), 0.9)                                                               # frozen honey
section(fr(HUG0), fr(SHOT[5]), BRIGHT, mel=True, vel=0.85, mel_fn="glock")                      # body heat: it flows
section(fr(SHOT[5]), DUR, SNEAK, mel=True, vel=0.85, mel_fn="pluck")                            # his phone dies too, to the loop
hit(fr(WAVE0), (57, 60, 64, 69), 33, 0.7)
# the pickup: C-D-E on the last three half-beats, snare roll up, landing on the frame-0 hit (F) when the short loops
for k, n in enumerate([72, 74, 76]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + wintry music box"); cue(fr(SEG[1]), "sneaky caper: the friend mocks"); cue(fr(SEG[4]), "music box: two minutes later")
cue(fr(SHOT[2]), "sneaky: the lake, filming"); cue(fr(ON11), "hit + bright bounce: 38 %"); cue(fr(SHOT[3]), "warm pad: inside the battery")
cue(fr(F["cold13"]), "cold glass tones: the gel freezes"); cue(fr(F["charge"]), "hit: the charge never left"); cue(fr(SHOT[4]), "cold: frozen honey")
cue(fr(HUG0), "bright: body heat, it flows"); cue(fr(SHOT[5]), "sneaky to the loop"); cue(DUR - 1.5 * BEAT, "pickup C-D-E + snare roll into the loop's downbeat")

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
    fh.write(f"# Why Phones Die in the Cold - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"shirt.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
