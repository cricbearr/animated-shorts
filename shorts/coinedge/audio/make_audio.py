# Sound for "Why He Wrote on the Edge of Every Coin": voice (gain only) + an original score (a tiptoe D-minor caper for
# the thief, a pompous little march for the mayor and the minter, a music-box idea for the apprentice, a bright
# F-major bounce for the reveal and the bakery payoff) ducked under the speech + synthesized SFX (shears snips, silver dust,
# coin clinks and spins, the scale, boots and staffs, the calendar page, the crank, the rolling die, the two cuts, the
# ticket, the sack, the glass cover, the broom, the coin flip). No synthesized laughs or crowd voices.
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends right after "ridges."; the last bar is a pickup that lands on the downbeat hit at frame 0.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, pad, m2f, cymbal, snare, snare_roll, musicbox
from sfx_gen import whoosh, bird_chirps, breeze, clink, crickets, boot, hammer_hit, stroll_step, rattle

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[19] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
SNIP = 13
DROP2, THUD, GUARD_IN = SEG[1] + 9, F["coins_2"] - 1, F["more"] - 4
FLIP_CAL, CRANK0 = F["one"] - 2, F["kid_2"] - 8
PUT10, PICK11, SLIDE11 = F["bread"] - 2, F["baker_2"] - 4, F["slides"]
CUT_P, CUT_E, BITE_AT = F["cut"] - 6, F["pattern"] + 4, F["bite"]
SNIPS = [F["them"] + 2, F["off"] - 6, F["their"] + 1, F["buttons"] + 3]
SACK, PULL, POUR0, POUR1, SWISH, OUT = F["sack"] + 1, F["one_4"] - 2, F["silver_2"] - 10, F["and_8"] + 4, F["baker_3"] + 4, SHOT[16] + 3
GIVE0, GIVE1, HAT = F["hands"] - 3, F["broom"] - 18, F["top"] - 3
FLIP = F["thats"] + 8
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
def snip(r, k=1.0):  # tiny shears: two blades sliding, then the click as they close
    y = np.zeros(ns(0.3)); t = tt(0.16)
    addm(y, fades(hp(r.standard_normal(len(t)), 4500) * np.interp(t, [0, 0.1, 0.16], [0, 0.35, 0]), 0.01, 0.01), 0)
    addm(y, clink(r, r.uniform(3300, 3900), 0.06, 1.3) * 0.9 * k, 0.15); addm(y, clink(r, 2100, 0.04, 0.8) * 0.5 * k, 0.16)
    return y
def coin(r, f=2400, dur=0.6, k=1.0):  # a ringing silver coin
    t = tt(dur); y = np.zeros(len(t))
    for m, a, d in [(1, 1, 0.16), (1.52, 0.6, 0.12), (2.31, 0.5, 0.09), (3.07, 0.3, 0.06)]:
        y += a * np.sin(2 * np.pi * f * m * r.uniform(0.995, 1.005) * t) * np.exp(-t / (d * dur / 0.6))
    return fades(y * 0.35 * k, 0.001, 0.05)
def coins(r, n, dur, lo=1800, hi=3600):  # a handful of coins landing
    y = np.zeros(ns(dur + 0.6))
    for k in range(n): addm(y, coin(r, r.uniform(lo, hi), 0.35) * r.uniform(0.3, 0.9), r.uniform(0, dur) ** 1.0)
    return y
def dust(r, dur=0.8, k=1.0):  # silver dust trickling: dense tiny bright grains
    y = np.zeros(ns(dur + 0.1)); t0 = 0.0
    while t0 < dur: addm(y, clink(r, r.uniform(5000, 9500), 0.012, 1.4) * r.uniform(0.05, 0.3) * k, t0); t0 += r.uniform(0.004, 0.016)
    t = tt(dur); addm(y, fades(hp(r.standard_normal(len(t)), 5500) * 0.09 * k, 0.05, 0.1), 0)
    return y
def thump(r, f=70, dur=0.35, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 1.8, f, len(t)))) * np.exp(-t / 0.09) + 0.5 * lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.025)) * k, 0.001, 0.05)
def boing(r, f0=180, dur=0.4):
    t = tt(dur); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15))
    return fades(np.sin(phase(f)) * np.exp(-t / 0.18) * 0.5, 0.003, 0.05)
def page(r, dur=0.3):  # a paper page ripped off / flipped
    t = tt(dur); g = np.abs(smooth_noise(len(t), r, 60)) + 0.3
    return fades(bp(r.standard_normal(len(t)), 1200, 7500) * g * np.interp(t, [0, 0.05, dur], [0.2, 1, 0]) * 0.6, 0.003, 0.05)
def crunch(r, dur=0.42):  # biting a crisp cookie: a cluster of dry snaps over a soft thud
    y = np.zeros(ns(dur)); t = tt(0.05)
    for k in range(26): addm(y, fades(bp(r.standard_normal(len(t)), r.uniform(500, 1400), r.uniform(2600, 6000)) * np.exp(-t / r.uniform(0.004, 0.012)), 0.0005, 0.005) * r.uniform(0.3, 1.0), min(0.34, r.exponential(0.075)))
    addm(y, thump(r, 130, 0.12, 0.5), 0); return y
def slide(r, dur=0.4):  # a coin sliding over wood
    t = tt(dur); y = bp(r.standard_normal(len(t)), 900, 4200) * np.interp(t, [0, 0.06, dur], [0, 0.6, 0.1])
    return fades(y * 0.6 + 0.06 * np.sin(phase(np.linspace(2300, 1900, len(t)))) , 0.01, 0.05)
def ratchet(r, dur, rate=11):  # the crank's pawl
    y = np.zeros(ns(dur + 0.1)); t0 = 0.0; k = 0
    while t0 < dur: addm(y, clink(r, 1500 if k % 2 else 1250, 0.035, 0.8) * 0.6, t0); t0 += 1 / rate; k += 1
    return y
def rolling(r, dur, rate=9):  # the rim rolling through the die: a low rumble + a crisp tick for each ridge pressed
    n = ns(dur); y = 0.35 * bp(colored(n, r, 0.8), 120, 700); t0 = 0.0
    while t0 < dur - 0.05: addm(y, clink(r, r.uniform(2300, 2700), 0.03, 1.1) * 0.55, t0); t0 += 1 / rate
    return fades(y, 0.05, 0.08)
def broom(r, dur=0.4):
    t = tt(dur); g = 0.6 + 0.4 * np.abs(smooth_noise(len(t), r, 45))
    return fades(bp(r.standard_normal(len(t)), 700, 5200) * g * np.interp(t, [0, 0.13, dur], [0, 0.9, 0]), 0.01, 0.05)
def glass(r):  # a glass cover coming down on its stand
    y = np.zeros(ns(0.7)); addm(y, coin(r, 1750, 0.6) * 0.9, 0); addm(y, clink(r, 3900, 0.1, 1.2) * 0.5, 0); return y
def spin_ring(r, dur=1.5):  # a flipped coin: a ping, then a flutter that slows down
    t = tt(dur); rate = np.interp(t, [0, dur], [17, 4]); am = 0.55 + 0.45 * np.sin(phase(rate))
    y = (np.sin(2 * np.pi * 3150 * t) + 0.5 * np.sin(2 * np.pi * 4780 * t) + 0.25 * np.sin(2 * np.pi * 7230 * t)) * np.exp(-t / 0.5) * am * 0.4
    return fades(y, 0.001, 0.1)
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

# ambience beds
def night(a, b, s): bed(st(crickets(D(a, b), rng(s))) + 0.3 * st(breeze(D(a, b), rng(s + 1), 0.4)), a, b, -24, 0.0 if a == 0 else 0.2, 0.2, "night: crickets")
def outdoors(a, b, s, nm): bed(st(bird_chirps(D(a, b), rng(s), 0.7)) + 0.5 * st(breeze(D(a, b), rng(s + 1), 0.5)), a, b, -22, 0.1, 0.1, nm)
def mint(a, b, s): bed(room(D(a, b), s) + 0.35 * st(ratchet(rng(s + 1), D(a, b), 2.2))[:, : ns(D(a, b))], a, b, -25, 0.1, 0.1, "the mint: room tone, slow gears")
night(0, SHOT[2], 61); outdoors(SHOT[3], SHOT[4], 63, "the square: birds"); mint(SHOT[4], SHOT[5], 65)
night(SHOT[5], SHOT[6], 67); mint(SHOT[6], SHOT[9], 69); outdoors(SHOT[9], SHOT[10], 71, "the alley by day: birds")
mint(SHOT[11], SHOT[12], 73); outdoors(SHOT[16], SHOT[17], 77, "the street outside the bakery"); mint(SHOT[17], SHOT[18], 75)
outdoors(SHOT[18], TOTAL, 79, "a town today: birds")
for a in (2, 10, 15): bed(room(D(SHOT[a], SHOT[a + 1]), 80 + a), SHOT[a], SHOT[a + 1], -26, 0.1, 0.1, "the bakery: room tone" if a == 2 else None)

for c in CUTS + [SHOT[i] for i in range(2, 19) if SHOT[i] not in CUTS]: put(whoosh(0.3, rng(c), 0.2, 400, 2200), fr(c) - 0.15, -25, 0.25 * ((c % 3) - 1))
cue(fr(SHOT[2]) - 0.15, "a soft whoosh on every cut and place change")
# the shears: one snip every SNIP frames while the thief works, silver dust trickling down
def shears(a, b, s, g=-11, nm=None):
    k0 = -(-a // SNIP)
    for k in range(k0, b // SNIP + 1):
        t0 = k * SNIP + 0.62 * SNIP
        if a <= t0 < b: put(snip(rng(s + k)), max(0.0, fr(t0) - 0.15), g, 0.15); put(dust(rng(s + 500 + k), 0.3, 0.8), fr(t0) + 0.04, g - 9, 0.2)
    cue(fr(a), nm or "shears: snip, snip; silver dust trickles")
shears(0, SHOT[2] - 4, 1000, -10, "SNIP, snip: the thief shaves the coin, silver dust trickles")
# L2 the scale: the coin drops on the pan, the beam wobbles; the calendar-style sign squeaks
put(coin(rng(110), 2300, 0.7), fr(DROP2), -9, 0.2, "CLINK: the coin on the scale")
put(boing(rng(111), 210, 0.5), fr(DROP2) + 0.08, -17, 0.1, "the beam wobbles")
put(thump(rng(113), 90, 0.25, 0.8), fr(F["lighter"]), -13, -0.1, "he bangs the counter"); put(boing(rng(114), 260, 0.4), fr(F["lighter"]) + 0.03, -17, 0.1)
put(boing(rng(112), 130, 0.4), fr(F["nobody"]), -21, -0.1)
# L3 the mayor's boots and staff
for k in range(5): put(boot(rng(120 + k), 0.8), fr(F["mayor"] + 4 + 8 * k), -15, -0.2 + 0.1 * k, "the mayor marches in" if k == 0 else None)
put(thump(rng(126), 60), fr(F["fix"] - 1), -10, -0.2, "the mayor's staff hits the floor")
put(page(rng(127)), fr(F["week"]), -15, -0.4, "the calendar")
put(thump(rng(128), 75), fr(F["shut"] + 1), -11, -0.2)
# L4-L5 the minter: the fat coin, the guards
put(thump(rng(130), 52, 0.5, 1.2), fr(THUD), -5, 0.2, "THUD: the fat coin"); put(coin(rng(131), 900, 0.8), fr(THUD) + 0.01, -10, 0.2)
for k in range(4): put(boot(rng(132 + k), 1.0), fr(GUARD_IN + 4 + 7 * k), -13, 0.5 * ((k % 2) * 2 - 1), "two guards stomp in" if k == 0 else None)
put(thump(rng(137), 62), fr(F["guards"] + 6), -11, 0.0, "staffs down")
# L5-L6 the apprentice sweeps, then the idea
for k in range(3): put(broom(rng(140 + k), 0.36), fr(F["sweeps"] - 4 + 15 * k) - 0.05, -17, 0.2 * (-1) ** k, "the kid sweeps" if k == 0 else None)
put(coin(rng(144), 2700, 0.6), fr(F["put"]), -15, 0.1, "the kid holds up a coin")
put(glock(m2f(91), 0.5, R, 0.9), fr(F["edge"]), -15, 0.2, "glint on the edge")
# L7 the watch marches past, the thief tiptoes behind
for k in range(int((SHOT[6] - SHOT[5]) / 13)): put(boot(rng(150 + k), 0.75), fr(SHOT[5] + 6 + 13 * k), -16, 0.25, "the night watch marches" if k == 0 else None)
for k in range(9):
    t0 = F["thief"] - 2 + 7 * k
    if t0 < F["them"] - 6: put(pluck(m2f(86 + 3 * (k % 2)), 0.5, R, 0.16, 0.6), fr(t0), -17, -0.35, "tiptoe, tiptoe" if k == 0 else None)
for k, s0 in enumerate(SNIPS):
    put(snip(rng(160 + k), 1.4), fr(s0) - 0.15, -6, 0.1, ["SNIP: a silver button", "SNIP: another one", "SNIP: and another", "SNIP: the last one"][k])
    put(coin(rng(163 + k), 3300 + 250 * k, 0.4), fr(s0) + 0.55, -11, 0.0, "the buttons ping on the cobbles" if k == 0 else None); put(coin(rng(166 + k), 3500 + 250 * k, 0.25), fr(s0) + 0.81, -17, -0.1)
# L8 the pile; the page; L9 the crank and the die
put(coins(rng(170), 7, 0.4), fr(F["morning"]), -15, 0.0, "the shaved coins clink in the pile")
put(boing(rng(171), 320, 0.3), fr(SHOT[6]) + 0.25, -23, -0.2)
put(page(rng(172), 0.35), fr(FLIP_CAL), -11, -0.4, "RIP: one day left")
put(ratchet(rng(173), fr(SHOT[7] - CRANK0), 11), fr(CRANK0), -15, -0.3, "the crank ratchets")
put(rolling(rng(174), fr(SHOT[8] - SHOT[7])), fr(SHOT[7]), -10, 0.0, "the rim rolls through the die: tick-tick-tick")
put(ratchet(rng(175), fr(F["rim"] - SHOT[8]), 11), fr(SHOT[8]), -17, -0.2)
put(coin(rng(176), 2900, 0.7), fr(F["rim"]) + 0.32, -12, 0.1, "a finished coin rings")
# L10 the thief shaves one; L10b strolls in, pays
shears(SHOT[9] + 2, SHOT[10] - 4, 2000, -11)
for k in range(5): put(stroll_step(rng(180 + k)), fr(SHOT[10] + 2 + 6 * k), -17, 0.4 - 0.05 * k, "he strolls in" if k == 0 else None)
put(coin(rng(186), 2500, 0.6), fr(PUT10), -10, 0.1, "CLINK: the coin on the counter")
put(slide(rng(187), 0.2), fr(PICK11), -18, 0.0, "the baker picks it up")
put(glock(m2f(88), 0.4, R, 0.7), fr(F["edge_3"]), -16, 0.0)
put(slide(rng(188), 0.5), fr(SLIDE11), -10, 0.2, "the coin slides right back")
put(coin(rng(189), 2300, 0.4), fr(SLIDE11) + 0.45, -15, 0.3)
# L12-L13 the two cuts, the reveal, the ticket
put(snip(rng(190), 1.4), fr(CUT_P) - 0.15, -7, -0.3, "SNIP: the plain edge"); put(whoosh(0.35, rng(191), 0.15, 500, 3000), fr(CUT_P), -18, -0.3)
put(snip(rng(192), 1.4), fr(CUT_E) - 0.15, -7, 0.3, "SNIP: the patterned edge"); put(glock(m2f(93), 0.6, R, 1.0), fr(F["shows"]), -11, 0.3, "ding: the pattern shows it")
shears(SHOT[13] + 1, SHOT[14] - 3, 3000, -11)
put(coin(rng(193), 3100, 0.4), fr(F["sliver"]), -15, 0.2, "the sliver drops")
put(boing(rng(194), 240, 0.35), fr(F["gone"]), -18, 0.2, "the lines are gone")
put(crunch(rng(195)), fr(BITE_AT), -5, 0.1, "CRUNCH: a bite out of the cookie")
# L14 the sack; the glass cover; L15 the dust, the broom, the door
put(thump(rng(200), 48, 0.5, 1.2), fr(SACK), -6, 0.2, "WHUMP: the sack on the counter"); put(coins(rng(201), 22, 0.35), fr(SACK) + 0.02, -9, 0.2, "coins jingle")
put(glass(rng(202)), fr(PULL), -8, -0.2, "CLINK: the glass cover comes down over the bun")
put(boing(rng(203), 150, 0.45), fr(F["bun"] + 4), -16, 0.2)
put(dust(rng(204), fr(POUR1 - POUR0), 1.4), fr(POUR0), -9, 0.2, "silver dust pours out of the pouch")
put(broom(rng(205), 0.35), fr(SWISH) - 0.1, -8, -0.1, "SWISH: the broom")
put(whoosh(0.7, rng(206), 0.2, 250, 3500, tail=0.35), fr(OUT) - 0.12, -7, 0.1, "WHOOSH: out of the door")
put(thump(rng(207), 58, 0.4), fr(OUT + 19), -8, 0.3, "he lands on the cobbles"); put(coins(rng(208), 9, 0.4), fr(OUT + 21), -14, 0.4)
put(dust(rng(209), 0.6), fr(OUT + 10), -16, 0.2)
# L15 the broom changes hands; the top hat spins in and lands
put(whoosh(0.45, rng(220), 0.2, 250, 1600), fr(GIVE0), -17, -0.1); put(thump(rng(221), 150, 0.16, 0.8), fr(GIVE1), -11, 0.1, "the broom lands in the minter's hand")
put(boing(rng(222), 120, 0.5), fr(GIVE1 + 8), -16, 0.2, "he sags")
put(whoosh(0.7, rng(223), 0.35, 400, 2600), fr(HAT - 20), -13, -0.2, "the top hat spins in"); put(thump(rng(224), 110, 0.2, 1.0), fr(HAT), -8, 0.0, "POMF: it lands on the kid"); put(glock(m2f(96), 0.6, R, 1.0), fr(HAT + 4), -13, 0.15, "sparkle")
for k in range(2): put(broom(rng(225 + k), 0.36), fr(F["kid_3"] + 18 * k), -18, 0.35, "the minter sweeps" if k == 0 else None)
# L16 the modern coin
put(coin(rng(210), 3150, 0.9), fr(FLIP), -9, 0.0, "PING: the coin flip"); put(spin_ring(rng(211), 1.5), fr(FLIP), -11, 0.0, "the spinning coin rings")
put(whoosh(1.5, rng(212), 0.7, 120, 700), fr(FLIP + 2), -15, 0.0, "a bus goes by")
put(glock(m2f(96), 0.5, R, 0.9), fr(F["ridges"]), -15, 0.1, "glint on the ridges")

# ---------------------------------------------------------------- music (112 bpm)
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

# the downbeat hit on frame 0 (the loop lands here), the thief's tiptoe caper under the hook
hit(0.0, (50, 57, 62, 65), 38, 0.85)
section(0.0, fr(SEG[2] - 3), CAPER, mel=True, vel=0.85, mel_fn="pluck")
section(fr(SEG[2] - 3), fr(SEG[4] - 3), MARCH, mel=True, vel=0.85, mel_fn="glock")             # the mayor, the proud minter
for k in range(14):
    t0 = fr(SEG[2] - 3) + k * BEAT
    if t0 < fr(SEG[3] - 3): mput(snare(0.28 if k % 2 else 0.16, MR, 0.2), t0, 0.7, 0.1)
hit(fr(THUD), (43, 50, 55, 59), 31, 0.6)
section(fr(SEG[4] - 3), fr(SEG[5]), IDEA, mel=True, vel=0.75)                                   # the kid and the idea
section(fr(SEG[5]), fr(SEG[6] - 3), MARCH, mel=True, vel=0.6, chords=False, mel_fn="pluck")     # the laugh, the kid looks at the edge
section(fr(SEG[6] - 3), fr(SEG[8] - 3), CAPER, mel=True, vel=0.8, mel_fn="pluck")               # the night, the shaved pile
hit(fr(FLIP_CAL), (53, 57, 60, 65), 41, 0.6)
section(fr(SEG[8] - 3), fr(SEG[9] - 3), IDEA, mel=True, vel=0.9, mel_fn="glock")                # the crank, the die
section(fr(SEG[9] - 3), fr(SEG[11] - 3), CAPER, mel=True, vel=0.75, mel_fn="pluck")             # shaves one, tries to buy bread
section(fr(SEG[11] - 3), fr(CUT_E), IDEA, bass=False, chords=False, brushes=True, mel=True, vel=0.6)
hit(fr(CUT_E), (53, 60, 65, 69), 41, 0.75)                                                      # the pattern shows it
section(fr(CUT_E), fr(SEG[13] - 3), IDEA, mel=True, vel=0.95, mel_fn="glock")                   # why it works
section(fr(SEG[13] - 3), fr(PULL), CAPER, mel=True, vel=0.8, mel_fn="pluck")                    # the sack
section(fr(PULL), fr(OUT), CAPER, mel=False, chords=False, vel=0.7)
hit(fr(OUT), (53, 57, 60, 65), 41, 0.7); hit(fr(HAT), (53, 60, 65, 69), 41, 0.6)
section(fr(OUT), DUR, IDEA, mel=True, vel=0.85)
# the pickup: A-B-C# on the last three half-beats, snare roll up, landing on the frame-0 hit (D) when the short loops
for k, n in enumerate([69, 71, 73]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + tiptoe caper (the thief)"); cue(fr(SEG[2] - 3), "march: the mayor, the proud minter")
cue(fr(SEG[4] - 3), "music box: the kid's idea"); cue(fr(SEG[6] - 3), "caper: the night"); cue(fr(SEG[8] - 3), "bright: the crank and the die")
cue(fr(SEG[9] - 3), "caper: he tries to buy bread"); cue(fr(CUT_E), "hit + bright bounce: the reveal"); cue(fr(SEG[13] - 3), "caper: the sack")
cue(fr(OUT), "hit + music box to the loop"); cue(DUR - 1.5 * BEAT, "pickup A-B-C# + snare roll into the loop's downbeat")

key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]
sfx *= dbg(-3.0 * key)[None, :]
# the words the music covered in draft 3 (Whisper heard "shaped", "room", "sleeps", "mentor"): a deeper dip under each
deep = np.zeros(N)
for w in words:
    if w["w"].strip('".,!?').lower() in ("shaved", "rim", "sweeps", "minter", "thicker"): deep[ns(max(0, w["s"] - 0.15)):ns(min(DUR, w["e"] + 0.1))] = 1
deep = np.convolve(deep, np.ones(ns(0.1)) / ns(0.1), "same")
mus *= dbg(-6.0 * deep)[None, :]; sfx *= dbg(-7.0 * deep)[None, :]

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
    fh.write(f"# Why He Wrote on the Edge of Every Coin - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"ridges.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
