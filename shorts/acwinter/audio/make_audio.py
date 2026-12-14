# Sound for "Why He Runs the AC in Winter": voice (gain only) + an original score (a cosy F-major music box for the
# calm hero, a sneaky A-minor caper for the friend's mocking, glassy cold tones as the fog rolls back and for the
# breath on the glass, a bright C-major bounce when the fog clears, a soft pad under the A/C cutaway) ducked under the
# speech + synthesized SFX (rain on the car roof and glass, a drizzle after the clearing, the sleeve squeaking on the
# glass, teeth chattering, the A/C button clicks and the compressor's hum, the slap, the heater dial ratchet and the
# heater roar, fog crackle, the dash clock beeps, the window motor, the drips plinking into the puddle, the breath
# puffs, the cutaway's fan, ice in the lemonade, birds in summer, the wipers' swish and the fog whoosh). No synthesized
# laughs or crowd voices.
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends right after "himself."; the last bar is a pickup that lands on the downbeat hit at frame 0, and
# the rain bed at the end continues into the rain bed at the start.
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
from sfx_gen import whoosh, bird_chirps, breeze, clink

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[8] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
PRESS1, KILL, TAP7, OFF16, PRESS17 = F["AC1"] - 2, F["AC4"] + 3, F["snowflake7"] + 3, F["squeezed"] + 10, F["AC17"] + 2
CRANK0, CRANK1 = F["heater4"] - 4, F["full"] + 2
WIPE2 = (F["sleeve"] - 4, F["streaks"] + 8)
DOOR0, BACK0 = SEG[8] - 4, SEG[10] - 5
DRIP_T, DRIP_HIT = 17, F["dripping"] + 4
KC0 = F["away"] - 2
PUFF0, PUFF_HIT = F["fog11"] - 6, F["breath"] - 2
WIPERS0 = PRESS17 + 6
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
def hiss(r, dur=1.0):
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 3500) * np.interp(t, [0, 0.05, dur], [0, 1, 0.2]) * 0.4, 0.01, 0.1)
def crackle(r, dur=0.8, density=40):  # fog / frost forming: tiny bright ticks + a cold hiss
    y = np.zeros(ns(dur)); n = int(dur * density)
    for k in range(n): addm(y, clink(r, r.uniform(3500, 7500), 0.03, 1.4) * r.uniform(0.2, 0.7), r.uniform(0, dur - 0.05))
    return y + 0.5 * hiss(r, dur)[: len(y)]
def boing(r, f0=180, dur=0.4):
    t = tt(dur); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15))
    return fades(np.sin(phase(f)) * np.exp(-t / 0.18) * 0.5, 0.003, 0.05)
def button(r, f=1500):  # a chunky dash button: click-clack
    y = np.zeros(ns(0.2)); addm(y, clink(r, f, 0.05, 0.8) * 0.8, 0); addm(y, clink(r, f * 0.7, 0.05, 0.6) * 0.5, 0.06); return y
def slap(r):  # a palm slapping the panel
    t = tt(0.25); y = lp(r.standard_normal(len(t)), 2500) * np.exp(-t / 0.02) * 1.2 + np.sin(phase(np.full(len(t), 140))) * np.exp(-t / 0.05)
    return fades(y * 0.8, 0.001, 0.04)
def compressor(dur, r, up=True):  # the A/C kicking in (or dropping out): a low motor hum sweeping
    t = tt(dur); f = np.linspace(60, 95, len(t)) if up else np.linspace(95, 50, len(t))
    env = np.interp(t, [0, 0.3, dur], [0, 1, 0.8]) if up else np.interp(t, [0, dur], [1, 0])
    y = (np.sin(phase(f)) + 0.4 * np.sin(phase(2 * f)) + 0.3 * lp(colored(len(t), r, 1.0), 400)) * env * 0.4
    return fades(y, 0.02, 0.1)
def fan_air(dur, seed, bright=1800):  # vent air: steady filtered rush
    r = rng(seed); n = ns(dur); return st(bp(colored(n, r, 0.6), 300, bright) * (0.8 + 0.2 * smooth_noise(n, r, 1.5)) * 0.5)
def ratchet(r, n=6, dur=0.6):  # the heater dial turning
    y = np.zeros(ns(dur + 0.1))
    for k in range(n): addm(y, clink(r, 1400, 0.03, 0.9) * 0.7, k * dur / n)
    return y
def roar(r, dur):  # heater fan coming up full
    t = tt(dur); return fades(lp(colored(len(t), r, 0.6), 1500) * np.interp(t, [0, 0.25, dur], [0, 1, 0.8]) * 0.5 + 0.12 * np.sin(2 * np.pi * 100 * t), 0.02, 0.2)
def motor(r, dur=0.6):  # car window motor
    t = tt(dur); return fades((np.sin(phase(np.geomspace(240, 200, len(t)))) * 0.25 + 0.15 * bp(r.standard_normal(len(t)), 300, 1800)) * np.interp(t, [0, 0.05, dur - 0.05, dur], [0, 1, 1, 0]), 0.01, 0.03)
def squeak_rub(r, dur=0.9, rate=4.5):  # a sleeve rubbing fogged glass: squeaky stick-slip bursts
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur - 0.12:
        t = tt(0.12); f = r.uniform(1100, 1700) * (1 + 0.08 * np.sin(2 * np.pi * 45 * t))
        addm(y, fades(np.sin(phase(f)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 90 * t))) * np.interp(t, [0, 0.02, 0.12], [0, 0.35, 0]), 0.004, 0.02), t0)
        t0 += 1 / rate * r.uniform(0.85, 1.15)
    return lp(y, 5000)
def chatter(r, dur, rate=18):  # teeth chattering
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur: addm(y, clink(r, r.uniform(1800, 2600), 0.02, 0.8) * r.uniform(0.4, 0.8), t0); t0 += 1 / rate * r.uniform(0.8, 1.2)
    return y
def beep(r, f=2400, n=1):
    y = np.zeros(ns(0.25 * n + 0.1))
    for k in range(n): t = tt(0.08); addm(y, fades(np.sin(2 * np.pi * f * t) * 0.25, 0.003, 0.02), 0.18 * k)
    return y
def plink(r, f=1100):  # a drop into a puddle
    t = tt(0.18); return fades(np.sin(phase(np.geomspace(f, f * 1.9, len(t)))) * np.exp(-t / 0.035) * 0.5 + 0.2 * bp(r.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.01), 0.002, 0.02)
def puff(r, dur=0.6):  # a breath puff
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 250, 2200) * np.interp(t, [0, 0.12, dur], [0, 0.6, 0]), 0.01, 0.05)
def ice_clink(r):
    y = np.zeros(ns(0.6))
    for k in range(3): addm(y, clink(r, r.uniform(2600, 4200), 0.12, 1.2) * r.uniform(0.4, 0.8), 0.07 * k + r.uniform(0, 0.03))
    return y
def wiper(r, dur=0.42):  # a rubber blade sweeping wet glass
    t = tt(dur); y = bp(r.standard_normal(len(t)), 500, 3500) * np.interp(t, [0, 0.1, dur - 0.05, dur], [0, 0.7, 0.5, 0]) + 0.15 * np.sin(phase(np.linspace(300, 420, len(t)))) * np.interp(t, [0, dur], [1, 0])
    return fades(y, 0.005, 0.04)
def rain(dur, seed, k=1.0, roof=1.0):  # rain on a car roof: dense soft ticks + filtered hiss
    r = rng(seed); n = ns(dur); y = 0.5 * bp(colored(n, r, 0.4), 800, 7000) * k
    t0 = 0.0
    while t0 < dur:
        addm(y, clink(r, r.uniform(1800, 5000), 0.015, 0.7) * r.uniform(0.05, 0.25) * roof * k, t0); t0 += r.uniform(0.004, 0.02) / max(0.2, k)
    return st(y)
def room(dur, seed):
    r = rng(seed); return st(lp(colored(ns(dur), r, 1.2), 300) * 0.5)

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

# ambience beds (the closing drizzle bed continues into the opening rain: same seed, the loop seam is clean)
bed(rain(D(0, SHOT[2] + 6), 61, 1.0), 0, SHOT[2] + 6, -19, 0.0, 0.25, "heavy rain on the roof and glass")
bed(rain(D(SHOT[2], SHOT[3]), 62, 0.45), SHOT[2], SHOT[3], -21, 0.25, 0.05, "the rain eases to a drizzle")
bed(fan_air(D(SHOT[3], SHOT[4]), 63, 1400), SHOT[3], SHOT[4], -22, 0.05, 0.05, "the A/C box: fan air")
bed(fan_air(D(SHOT[4], SHOT[5]), 64, 2400) + rain(D(SHOT[4], SHOT[5]), 65, 0.3), SHOT[4], SHOT[5], -21, 0.05, 0.05, "the vent: warm air + drizzle")
bed(st(bird_chirps(D(SHOT[5], SHOT[6]), rng(66), 0.9)) + st(breeze(D(SHOT[5], SHOT[6]), rng(67), 0.6)), SHOT[5], SHOT[6], -21, 0.05, 0.05, "summer: birds, a breeze")
bed(fan_air(D(SHOT[6], SHOT[7]), 68, 1400), SHOT[6], SHOT[7], -22, 0.05, 0.05, "the A/C box again")
bed(rain(D(SHOT[7], TOTAL), 61, 0.7), SHOT[7], TOTAL, -20, 0.05, 0.0, "the drizzle (runs into the opening rain)")
bed(compressor(D(PRESS1, KILL), rng(69)), PRESS1, KILL, -24, 0.3, 0.1, "A/C hum (on)")
bed(compressor(D(TAP7, OFF16), rng(70)), TAP7, OFF16, -25, 0.3, 0.2, "A/C hum (on again)")
bed(roar(rng(71), D(CRANK1, TAP7)), CRANK1, TAP7, -20, 0.2, 0.3, "the heater roars on full")

for c in CUTS: put(whoosh(0.3, rng(c), 0.2, 400, 2200), fr(c) - 0.15, -25, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.15, "a soft whoosh on every cut")
# L1 frame 1: the sleeve squeaks on the glass; the snowflake button; teeth chattering
put(squeak_rub(rng(100), 1.1), 0.0, -17, -0.3, "sleeve squeaking on the fogged glass")
put(button(rng(101)), fr(PRESS1), -10, 0.0, "CLICK: the snowflake button")
put(compressor(0.6, rng(102)), fr(PRESS1) + 0.05, -16, 0.0, "the A/C kicks in")
put(chatter(rng(103), 1.4), fr(F["clear1"]), -22, -0.3, "teeth chattering")
# L2 the dash clock 8:58 -> 8:59
put(beep(rng(110), 2400), fr(F["late"] + 4), -16, 0.0, "clock flips: 8:59")
# L3 the friend shouting (voice) over chattering
put(chatter(rng(111), 0.9), fr(SEG[2]) - 0.3, -22, -0.3)
# L4 the slap: A/C off; the dial ratchets to the red; the heater roars
put(slap(rng(120)), fr(KILL), -8, 0.0, "SLAP: A/C off")
put(compressor(0.5, rng(121), up=False), fr(KILL) + 0.05, -17, 0.0, "the A/C dies")
put(ratchet(rng(122), 7, fr(CRANK1 - CRANK0)), fr(CRANK0), -12, -0.2, "heater dial ratchets to the red")
put(whoosh(0.8, rng(123), 0.25, 150, 1400, tail=0.4), fr(CRANK1) - 0.1, -14, 0.0, "WHOOSH: heat on full")
# L5 the fog rolls back, thicker
put(crackle(rng(130), 1.4, 45), fr(F["fogs"]), -17, 0.0, "fog creeping back over the glass")
put(crackle(rng(131), 0.8, 60), fr(F["thicker"]), -16, 0.0)
# L6 the sleeve smears it; 9:00 / 9:01
put(squeak_rub(rng(140), fr(WIPE2[1] - WIPE2[0]), 6), fr(WIPE2[0]), -14, -0.3, "frantic sleeve squeaks")
put(beep(rng(141), 2400), fr(F["smears"]), -18, 0.0, "clock: 9:00")
put(beep(rng(142), 2600, 2), fr(F["later"] + 2), -14, 0.0, "clock: 9:01 (double beep)")
# L7 the hero taps the snowflake: the fog shrinks away, sparkle
put(button(rng(150)), fr(TAP7), -9, 0.0, "CLICK: snowflake again")
put(whoosh(1.2, rng(151), 0.35, 300, 5000, tail=0.6), fr(TAP7) + 0.2, -13, 0.0, "the fog shrinks away (rising whoosh)")
put(glock(m2f(96), 0.5, R, 0.8), fr(F["seconds"]), -15, 0.2, "sparkle: hero's grin")
put(boing(rng(152), 360, 0.3), fr(KC0) + 0.3, -22, -0.4, "a tiny boing: KC waves")
# L9 the window motor, the drips (DRIP!); L10
put(motor(rng(160), 0.5), fr(DOOR0), -14, -0.3, "window rolls down")
for k in range(8):
    t0 = DRIP_HIT + k * DRIP_T
    if F["water9"] - 12 <= t0 < SEG[9] - 6: put(plink(rng(161 + k), 1000 + 80 * (k % 3)), fr(t0), -9 if t0 == DRIP_HIT else -13, -0.1, "PLINK: drips into the puddle" if k == 0 else None)
put(motor(rng(170), 0.5), fr(BACK0) - 0.2, -18, -0.3, "window back up")
# L11 breath puffs bloom on the glass; L12 droplets
put(puff(rng(180), 0.7), fr(PUFF0), -15, -0.2, "two breath puffs")
put(puff(rng(181), 0.7), fr(PUFF0) + 0.08, -16, 0.2)
put(crackle(rng(182), 0.7, 50), fr(PUFF_HIT), -17, 0.0, "the puffs bloom into fog")
put(crackle(rng(183), 1.0, 30), fr(F["hits"]), -18, 0.0, "droplets bead on the glass")
put(plink(rng(184), 900), fr(F["droplets"]) + 0.3, -15, 0.1, "a droplet runs down")
# L13 the cutaway: the coil frosts, water beads and drips out of the drain
put(crackle(rng(190), 1.0, 50), fr(SHOT[3]) + 0.1, -16, -0.2, "the coil goes cold")
for k in range(5): put(plink(rng(191 + k), 900 + 60 * k), fr(F["pulls"]) + 0.3 + 0.35 * k, -15, 0.0, "drips in the drain" if k == 0 else None)
# L14 the vent: warm air
put(whoosh(0.9, rng(200), 0.3, 200, 2500, tail=0.4), fr(SHOT[4]) + 0.05, -15, 0.0, "warm, dry air up the glass")
put(glock(m2f(91), 0.45, R, 0.8), fr(F["nothing"]), -17, 0.1, "clear-glass sparkle")
# L15 summer: ice clinks in the lemonade; back to the coil sweating
put(ice_clink(rng(210)), fr(SHOT[5]) + 0.1, -12, 0.1, "ice clinks in the lemonade")
for k in range(3): put(plink(rng(211 + k), 950 + 70 * k), fr(SHOT[6]) + 0.2 + 0.4 * k, -14, 0.0, "the coil sweats, drips" if k == 0 else None)
# L16 the puddle drips; the hero taps it off; the fog creeps back
for k in range(4):
    t0 = SHOT[7] + 6 + k * DRIP_T
    if t0 < F["squeezed"] - 6: put(plink(rng(220 + k), 1050), fr(t0), -13, 0.0, "drips into the puddle" if k == 0 else None)
put(button(rng(230)), fr(OFF16), -11, 0.0, "click: the hero turns it OFF")
put(compressor(0.5, rng(231), up=False), fr(OFF16) + 0.05, -19, 0.0)
put(crackle(rng(232), 1.6, 40), fr(OFF16) + 0.2, -18, 0.0, "fog creeping in from the edges")
# L17 the friend presses it himself: the fog whooshes off, the wipers sweep, the hit (biggest motion)
put(button(rng(240)), fr(PRESS17), -8, 0.0, "CLICK: the friend turns it ON")
put(whoosh(1.0, rng(241), 0.3, 200, 5500, tail=0.3), fr(PRESS17) + 0.05, -9, 0.0, "WHOOSH: the fog blasts off the glass")
put(wiper(rng(242)), fr(WIPERS0), -12, -0.3, "wipers swish")
put(wiper(rng(243)), fr(WIPERS0) + 0.38, -13, 0.3)
put(cymbal(0.5, R, 1.0, 0.7), fr(PRESS17), -20, 0)

# ---------------------------------------------------------------- music (100 bpm)
BPM = 100; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(87)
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
# the downbeat hit on frame 0 (the loop lands here), the cosy music box under the hook (the calm hero)
hit(0.0, (53, 57, 60, 65), 29, 0.85)
section(0.0, fr(SEG[1]), COSY, mel=True, vel=0.85)
section(fr(SEG[1]), fr(SEG[4]), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                       # the friend: lost it, freezing, the slap, the heater
hit(fr(KILL), (57, 60, 63, 69), 33, 0.5)
cold(fr(SEG[4]), fr(TAP7), 0.9)                                                                  # the fog rolls back; the sleeve smears it
section(fr(SEG[4]), fr(TAP7), SNEAK, chords=False, brushes=True, mel=False, vel=0.55)
hit(fr(TAP7), (60, 64, 67, 72), 36, 0.7)                                                         # the snowflake again
section(fr(TAP7), fr(SEG[8]), BRIGHT, mel=True, vel=0.85, mel_fn="glock")                        # the fog shrinks away, the magic snowflake
section(fr(SEG[8]), fr(SEG[10]), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                       # the drip, the leak
hit(fr(DRIP_HIT), (57, 60, 64, 69), 33, 0.45)
cold(fr(SEG[10]), fr(SHOT[3]), 0.9)                                                              # breath on the glass, droplets
mput(pad([m2f(n) for n in (60, 64, 67, 72)], fr(SHOT[4] - SHOT[3]) + 0.3, 0.2, MR, 0.3, 0.4, warm=1800), fr(SHOT[3]))   # the A/C box
section(fr(SHOT[3]), fr(SHOT[4]), COSY, bass=False, chords=False, brushes=False, mel=True, vel=0.55, mel_fn="glock")
section(fr(SHOT[4]), fr(SHOT[7]), BRIGHT, mel=True, vel=0.75, mel_fn="musicbox")                 # warm dry air, summer, the coil
section(fr(SHOT[7]), DUR, COSY, mel=True, vel=0.85)                                              # the smug hero, the sheepish friend, to the loop
hit(fr(PRESS17), (60, 64, 67, 72), 36, 0.6)
# the pickup: C-D-E on the last three half-beats, snare roll up, landing on the frame-0 hit (F) when the short loops
for k, n in enumerate([72, 74, 76]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + cosy music box (the calm hero)"); cue(fr(SEG[1]), "sneaky caper: the friend's mocking")
cue(fr(SEG[4]), "cold glass: the fog rolls back"); cue(fr(TAP7), "hit + bright bounce: the fog clears")
cue(fr(SEG[8]), "sneaky: the drip, the leak"); cue(fr(SEG[10]), "cold glass: breath, droplets"); cue(fr(SHOT[3]), "pad: the A/C box")
cue(fr(SHOT[4]), "bright music box: warm dry air, summer"); cue(fr(SHOT[7]), "cosy music box to the loop")
cue(DUR - 1.5 * BEAT, "pickup C-D-E + snare roll into the loop's downbeat")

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
    fh.write(f"# Why He Runs the AC in Winter - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"himself.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
