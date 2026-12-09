# Sound for "Never Lend Anything in This Society": voice (gain only) + an original score (a bouncy D-major colony tune on
# plucks, vibes and brushes for the scheme, a creeping B-minor theme whenever the secretary steps in, a fast chase in the
# last lines that ends on a pickup into the frame-0 hit) ducked under the speech + synthesized SFX (daytime courtyard:
# birds, distant traffic and horns, neighbours' chatter, a pressure-cooker whistle; the cup sliding out, the door burst,
# the sack thump and sugar hiss, the bulb ding, the coin flick and the coin rain, chairs clacking up the stack, the
# hammer THOK and the notices, scooter engines and horns up the stairs, the balloon cloud, the tank's creak and the water
# spill, the purple steam, the slap, every door banging open, the crowd and two hundred pairs of running feet).
# No synthesized laughing (owner's note on the socks short).
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (camera cuts, `node cuts.mjs`).
# LOOP: the video ends right after "rule."; the last bar is a pickup that lands on the downbeat hit at frame 0, and the
# courtyard bed at the end uses the same seeds as at the start.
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
from sfx_gen import whoosh, bird_chirps, breeze, babble, clink, creak, bubbles, rattle, hammer_hit, stroll_step, splash_big

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[7] = TOTAL
CUTS = CJ["cuts"]
# story timing (story.ts)
TAKE, SACK0, SACK_HIT, BULB = F["society1"] + 8, F["comes"] - 4, F["multiplied"] + 2, F["loophole"] - 2
FLICK, COIN_LAND, SPIT = F["one3"] - 4, F["rupee"] + 4, F["hundred3"] - 2
CHAIR_GIVE, CHAIR_FLY = F["chair"] - 8, F["forty"] - 6
NAIL0 = F["nails"] - 4
SCOOT_GIVE, SCOOT0, KC0 = F["scooter"] - 6, F["twelve"] - 4, F["honking"] - 2
BALLOON_GIVE, BURST, LIFT0 = F["balloon"] - 4, F["thousand"] - 4, F["lift"] - 2
PURPLE, GRAB, LEAN, SLAP = F["purple"] - 2, F["grabs"] - 2, F["leans"] - 2, F["slap"] - 1
DOORS0, CROWD0, RUN0 = F["bursts"] - 6, F["neighbours"] - 8, F["sprints"] - 10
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
def hiss(r, dur=1.0):
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 3500) * np.interp(t, [0, 0.05, dur], [0, 1, 0.2]) * 0.4, 0.01, 0.1)
def sugar(r, dur=0.8):  # sugar grains pattering down: fine bright ticks
    y = np.zeros(ns(dur))
    for k in range(int(dur * 160)): addm(y, clink(r, r.uniform(5000, 9000), 0.012, 1.5) * r.uniform(0.1, 0.35), r.uniform(0, dur - 0.02))
    return y * np.interp(np.arange(len(y)) / SR, [0, 0.05, dur], [1, 1, 0.1])
def boing(r, f0=180, dur=0.4):
    t = tt(dur); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15))
    return fades(np.sin(phase(f)) * np.exp(-t / 0.18) * 0.5, 0.003, 0.05)
def slide_whistle(r, f0, f1, dur):
    t = tt(dur); return fades(np.sin(phase(np.geomspace(f0, f1, len(t)))) * 0.3 * (1 + 0.05 * np.sin(2 * np.pi * 6 * t)), 0.01, 0.05)
def pop(r, f0=400, f1=1200):
    t = tt(0.2); return fades(np.sin(phase(np.linspace(f0, f1, len(t)))) * np.exp(-t / 0.05) * 0.6, 0.002, 0.03)
def ding(r, n1=96, n2=103):
    y = np.zeros(ns(1.3)); addm(y, glock(m2f(n1), 0.7, r, 1.2), 0); addm(y, 0.6 * glock(m2f(n2), 0.5, r, 1.2), 0); return y
def coin_ping(r, f=None):  # a steel coin: two inharmonic partials, long ring
    f = f or r.uniform(3800, 5200); t = tt(0.5)
    return fades((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / 0.12) * 0.25, 0.001, 0.05)
def coin_rain(r, dur, n):
    y = np.zeros(ns(dur))
    for k in range(n): addm(y, coin_ping(r) * r.uniform(0.25, 0.8), (k / n) ** 0.8 * (dur - 0.4) + r.uniform(0, 0.05))
    return y
def plastic(r):  # a plastic chair clacking onto another
    t = tt(0.12); return fades(bp(r.standard_normal(len(t)), 900, 3200) * np.exp(-t / 0.018) * 0.8 + 0.3 * np.sin(2 * np.pi * r.uniform(420, 560) * t) * np.exp(-t / 0.03), 0.001, 0.02)
def door_bang(r, big=1.0):  # a wooden door flung open against the wall
    y = np.zeros(ns(0.7)); addm(y, creak(0.18, r, 160, 260) * 0.35, 0); addm(y, thud(r, r.uniform(90, 130), big) * 1.2, 0.12); addm(y, clink(r, 1200, 0.08, 0.6) * 0.3, 0.13)
    return y
def two_stroke(r, dur, rpm=38.0):  # a little scooter engine: buzzing pulse train + rattle
    t = np.arange(ns(dur)) / SR
    f = rpm * (1 + 0.15 * smooth_noise(len(t), r, 1.5))
    pulse = (np.sin(phase(f)) > 0.6).astype(float)
    return fades(lp(pulse * 0.6 + 0.25 * bp(r.standard_normal(len(t)), 800, 3000), 2400) * 0.5, 0.05, 0.1)
def horn(r, f=420, dur=0.22, honks=1):  # PEEP / POM POM: a square-ish horn tone
    y = np.zeros(ns(honks * (dur + 0.06) + 0.1))
    for k in range(honks):
        t = tt(dur); x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 1.5 * t) * 0.3
        addm(y, fades(lp(x, 2200) * 0.35, 0.005, 0.03), k * (dur + 0.06))
    return y
def squeak(r, dur=0.3):  # a rubber balloon being handled
    t = tt(dur); return fades(np.sin(phase(np.geomspace(900, 1400, len(t)) * (1 + 0.05 * np.sin(2 * np.pi * 40 * t)))) * 0.2, 0.01, 0.05)
def slap(r):  # a cartoon slap: a sharp skin clap + a ringing tone
    t = tt(0.35); clap = bp(r.standard_normal(len(t)), 1200, 6000) * np.exp(-t / 0.012) * 1.4
    return fades(clap + 0.25 * np.sin(2 * np.pi * 1760 * t) * np.exp(-t / 0.15), 0.0005, 0.05)
def cooker(r, dur=1.3):  # a pressure-cooker whistle from some flat: a rising hiss-whistle
    t = tt(dur); f = np.interp(t, [0, 0.3, dur], [1600, 2400, 2300])
    return fades((np.sin(phase(f)) * 0.25 + 0.3 * bp(r.standard_normal(len(t)), 2000, 5000)) * np.interp(t, [0, 0.2, dur - 0.2, dur], [0, 1, 1, 0]), 0.02, 0.1)
def run_steps(r, dur, rate, scuff=0.4):
    y = np.zeros(ns(dur)); t0 = 0.0
    while t0 < dur - 0.2: addm(y, stroll_step(r, scuff) * r.uniform(0.6, 1.0), t0); t0 += 1 / rate * r.uniform(0.9, 1.1)
    return y
def courtyard(dur, seed, people=1.0):  # birds, distant traffic, neighbours chatting far off
    r = rng(seed); n = ns(dur)
    traffic = lp(colored(n, r, 1.0), 500) * (0.5 + 0.3 * smooth_noise(n, r, 0.25))
    out = st(traffic * 0.6) + st(0.7 * bird_chirps(dur, rng(seed + 1), 0.7)) + breeze(dur, rng(seed + 2), 0.35, 0.12, 900)
    if people: out += st(people * 0.35 * babble(dur, rng(seed + 3), 150, 1.0, rate=3.8, active=0.5))
    return out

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

# ambience (the opening and closing beds share seeds, so the loop seam is clean)
bed(courtyard(Dd(0, SHOT[2]), 61), 0, SHOT[2], -22, 0.0, 0.05, "courtyard: birds, far traffic, neighbours chatting")
bed(courtyard(Dd(SHOT[2], SHOT[3]), 62, 0.5), SHOT[2], SHOT[3], -23, 0.05, 0.05, "the shop (quieter)")
bed(courtyard(Dd(SHOT[3], SHOT[5]), 63), SHOT[3], SHOT[5], -22, 0.05, 0.05)
bed(courtyard(Dd(SHOT[5], SHOT[6]), 64, 0.6), SHOT[5], SHOT[6], -22, 0.05, 0.05)
bed(courtyard(Dd(SHOT[6], TOTAL), 61), SHOT[6], TOTAL, -21, 0.05, 0.0, "the street (same bed seed as frame 0)")
put(cooker(rng(70), 1.4), fr(SEG[4]) + 0.6, -27, 0.5, "a pressure cooker whistles somewhere upstairs")
put(horn(rng(71), 330, 0.3, 2), fr(SEG[9]) + 1.0, -30, -0.6, "a far horn on the road")
for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(0, "a soft whoosh on every cut")

# L1 the cup goes out, the next door bursts, the sack slams into him, sugar everywhere
put(clink(rng(100), 2400, 0.12, 1.0) * 0.6, 0.05, -20, 0.2, "the steel cup slides out")
put(st(whoosh(0.3, rng(101), 0.15, 600, 3000)), fr(TAKE) - 0.1, -22, 0.4, "a hand takes it")
put(door_bang(rng(102), 1.2), fr(SACK0) - 0.08, -10, 0.5, "the next door bursts open")
put(whoosh(0.4, rng(103), 0.2, 250, 1600, tail=0.2), fr(SACK0), -12, 0.3, "the sack flies")
put(thud(rng(104), 70, 1.6), fr(SACK_HIT), -6, -0.1, "WHUMP: the sack slams into him")
put(cymbal(0.5, R, 1.2, 0.6), fr(SACK_HIT), -20, 0)
put(sugar(rng(105), 1.1), fr(SACK_HIT) + 0.02, -14, 0, "sugar patters down")
put(glock(m2f(98), 0.5, R, 0.8), fr(SACK_HIT) + 0.7, -18, -0.2, "stars")
# L2 the bulb; the secretary below
put(ding(rng(110)), fr(BULB), -14, -0.2, "ding: the light bulb")
put(slide_whistle(R, 1200, 500, 0.5), fr(F["secretary2"]) - 0.4, -20, 0, "the crane down")
put(timpani(m2f(31), 0.7, R, 1.2), fr(F["found2"]), -15, 0, "found him (low thump)")
# L3 the coin, the cash box spits, the coin rain
put(coin_ping(rng(120), 4600), fr(FLICK) + 0.05, -14, -0.2, "the coin flicked")
put(coin_ping(rng(121), 4300), fr(COIN_LAND), -12, -0.3, "it lands on the counter")
put(pop(rng(122), 300, 900), fr(SPIT), -12, -0.3, "the cash box springs open")
put(st(coin_rain(rng(123), 2.4, 100)), fr(SPIT) + 0.05, -9, 0, "a hundred coins rain on his head")
# L4 the shopkeeper
put(boing(rng(130), 140, 0.4), fr(F["clutches"]), -18, -0.3, "clutches the box")
put(slide_whistle(R, 900, 300, 0.6), fr(F["khaali"]), -18, -0.3, "empty!")
# L5 one chair; forty clack up the stack
put(plastic(rng(140)), fr(CHAIR_GIVE) + 0.2, -14, -0.2, "one chair handed over")
for k in range(40):
    tk = fr(CHAIR_FLY) + (k * (fr(F["balcony"]) - fr(CHAIR_FLY) + 0.13)) / 40
    put(plastic(rng(141 + k)), tk + 0.32, -15 + 2 * np.sin(k), -0.3 + 0.015 * k, "forty chairs clack onto the stack" if k == 0 else None)
    if k % 5 == 0: put(whoosh(0.25, rng(190 + k), 0.12, 500, 2500), tk, -24, -0.2)
put(cymbal(0.4, R, 1.0, 0.7), fr(F["balcony"]), -19, -0.3, "the tower tops out")
# L6 THOK THOK THOK, notices pop on every door, the secretary bans lending
for hit in (0, 9, 18): put(hammer_hit(rng(200 + hit), 1.0), fr(NAIL0 + hit), -10, -0.2, "THOK: the hammer" if hit == 0 else None)
for i in range(5): put(pop(rng(210 + i), 500, 1300), fr(NAIL0 + i * 7), -17, -0.6 + 0.3 * i, "notices pop onto the doors" if i == 0 else None)
put(timpani(m2f(33), 0.6, R, 1.0), fr(F["band1"]), -16, 0)
put(timpani(m2f(33), 0.8, R, 1.2), fr(F["band2"]), -14, 0, "BAND! (timpani)")
# L7 lends louder: the courtyard echoes
put(st(whoosh(0.5, rng(220), 0.3, 300, 2500)), fr(F["le1"]) - 0.2, -20, 0, "he leans over the railing")
put(st(0.6 * babble(1.4, rng(221), 170, 1.0, rate=4.5, active=0.8)), fr(F["lo2"]), -20, 0, "neighbours murmur on the galleries")
# L8 the rusty scooter, twelve scooters honk up the stairs (KC rides one)
put(creak(0.6, rng(230), 90, 140) * 0.5, fr(SCOOT_GIVE), -16, 0.4, "the rusty scooter squeaks over")
put(st(two_stroke(rng(231), fr(F["stairs"] + 30 - SCOOT0), 42)), fr(SCOOT0), -12, 0.4, "twelve scooter engines")
for i in range(12):
    if i % 3 == 0: put(horn(rng(240 + i), 520 if i % 2 == 0 else 380, 0.16 if i % 2 == 0 else 0.22, 1 if i % 2 == 0 else 2), fr(SCOOT0 + i * 5 + 6), -11, 0.5 - 0.06 * i, "PEEP / POM POM" if i == 0 else None)
put(glock(m2f(100), 0.4, R, 0.6), fr(KC0), -20, 0.3, "KC rides pillion")
# L9 the balloon, the balloon cloud, the tank lifts, water spills
put(squeak(rng(250), 0.35), fr(BALLOON_GIVE) + 0.1, -17, 0.2, "a balloon handed over")
put(pop(rng(251), 700, 1800), fr(BURST), -10, 0.1, "POP: a thousand balloons burst out")
put(st(whoosh(1.2, rng(252), 0.7, 400, 3500, tail=0.4)), fr(BURST) + 0.05, -12, 0, "balloons stream up")
for k in range(10): put(squeak(rng(253 + k), 0.2), fr(BURST) + 0.1 + 0.11 * k, -22, -0.5 + 0.1 * k)
put(creak(1.2, rng(270), 70, 120) * 0.7, fr(LIFT0), -12, 0, "the tank creaks off its platform")
put(st(bubbles(1.6, rng(271), 14, 200, 1400)), fr(LIFT0) + 0.4, -16, 0.3, "water spills from the pipe")
put(slide_whistle(R, 400, 1100, 0.9), fr(F["lift"]), -19, 0, "up it goes")
# L10 purple, the collar, BAHAR
put(hiss(rng(280), 1.6), fr(PURPLE), -14, 0.2, "steam: he goes purple")
put(st(whoosh(0.25, rng(281), 0.1, 800, 3500)), fr(GRAB) - 0.05, -14, 0, "grabs the collar")
put(timpani(m2f(29), 0.9, R, 1.4), fr(F["bahar"]), -12, 0, "BAHAR! (timpani)")
# L11 the slap
put(slide_whistle(R, 300, 600, 0.6), fr(LEAN), -22, 0, "he leans in")
put(slap(rng(290)), fr(SLAP), -6, 0, "SLAP")
put(glock(m2f(103), 0.5, R, 1.0), fr(SLAP) + 0.25, -18, 0.2, "stars")
# L12 every door bangs open (a ripple)
for i in range(24): put(door_bang(rng(300 + i), 0.9), fr(DOORS0) + 0.02 * i + 0.4 * (i / 24) ** 1.5, -14, -0.8 + (i % 8) * 0.22, "every door bangs open" if i == 0 else None)
put(cymbal(0.6, R, 1.8, 0.8), fr(F["once"]), -16, 0)
# L13 two hundred neighbours come running
put(st(babble(3.2, rng(330), 160, 1.0, rate=5.0, active=0.9)), fr(CROWD0), -11, 0, "the crowd shouts")
put(st(run_steps(rng(331), 3.0, 9.0)), fr(CROWD0) + 0.2, -14, 0, "running feet")
# L14-L15 the sprint, the gate, the chase
put(st(run_steps(rng(340), fr(TOTAL - RUN0), 6.5, 0.6)), fr(RUN0), -12, -0.1, "his sprint")
put(clink(rng(341), 900, 0.4, 0.5) * 0.9 + 0.5 * np.pad(thud(rng(342), 80, 1.2), (0, ns(0.4) - ns(0.3))), fr(F["gate"]), -10, 0, "the iron gate clangs")
put(st(run_steps(rng(343), fr(TOTAL - RUN0) - 0.5, 14.0, 0.5)), fr(RUN0) + 0.5, -11, 0.1, "the whole society runs after him")
put(st(babble(fr(TOTAL - RUN0), rng(344), 150, 1.0, rate=5.5, active=0.95)), fr(RUN0) + 0.4, -12, 0, "two hundred voices")
put(st(whoosh(1.5, rng(345), 0.9, 200, 1500, tail=0.2)), fr(F["all15"]) - 1.4, -18, 0, "dust rushing past")

# ---------------------------------------------------------------- music (112 bpm): bouncy D major / creeping B minor / chase
BPM = 112; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(87)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
BOUNCE = dict(root=50, bass=[0, 7, 12, 7, 5, 12, 9, 5, 7, 14, 11, 7, 0, 7, 4, 7],
              stabs=[(0.5, [62, 66, 69]), (1.5, [62, 66, 69]), (2.5, [62, 67, 71]), (3.5, [62, 67, 71]), (4.5, [61, 64, 69]), (5.5, [61, 64, 69]), (6.5, [62, 66, 69]), (7.5, [62, 66, 69])],
              hook=[(0, 78), (0.5, 76), (1, 74), (1.5, 76), (2, 78), (3, 81), (4, 79), (4.5, 78), (5, 76), (6, 74), (7, 69)])
CREEP = dict(root=47, bass=[0, 7, 12, 7, 3, 10, 7, 3, 0, 7, 12, 7, -2, 5, 10, 5],
             stabs=[(0.5, [71, 74, 78]), (1.5, [71, 74, 78]), (2.5, [71, 74, 78]), (4.5, [69, 73, 76]), (5.5, [69, 73, 76]), (6.5, [69, 72, 76])],
             hook=[(0, 78), (0.75, 79), (1.5, 78), (2, 74), (3, 71), (4, 73), (4.75, 74), (5.5, 73), (6, 69), (7, 66)])
def section(t0, t1, k, bass=True, chords=True, brushes=True, mel=False, vel=1.0, beat=BEAT, mel_fn="pluck"):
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
                    x = musicbox(m2f(nn), 0.3 * vel, MR, 1.0) if mel_fn == "musicbox" else glock(m2f(nn), 0.2 * vel, MR, 0.8) if mel_fn == "glock" else pluck(m2f(nn), 0.34 * vel, MR, 0.7, 0.85)
                    mput(x, b + off * beat, 1.0, 0.35)
        b += 8 * beat
def hit(t, notes=(50, 54, 57, 62), lo=26, g=1.0):
    mput(timpani(m2f(lo), 0.9 * g, MR, 1.8), t)
    for n in notes: mput(vibes(m2f(n), 0.45 * g, MR, 1.4), t, 1.0, 0.2)
def chase(t0, t1, vel=1.0):  # running 8ths in the bass, snare on 2 and 4, the hook doubled on glock
    b = t0; k = 0
    while b < t1 - 0.05:
        for i in range(16):
            x = b + i * BEAT / 2
            if x < t1: mput(pluck(m2f(38 + [0, 0, 7, 0, 5, 0, 7, 12][i % 8]), 0.75 * vel, MR, 0.3, 0.6), x, 1.0, -0.15)
            if x < t1 and i % 4 == 2: mput(snare(0.45 * vel, MR, 0.2), x, 1.0, 0.0)
        for off, nn in BOUNCE["hook"]:
            if b + off * BEAT < t1: mput(glock(m2f(nn + 12), 0.22 * vel, MR, 0.6), b + off * BEAT, 1.0, 0.35); mput(pluck(m2f(nn), 0.3 * vel, MR, 0.5, 0.85), b + off * BEAT, 1.0, -0.2)
        b += 8 * BEAT; k += 1
# the downbeat hit on frame 0 (the loop lands here); the bouncy tune for the scheme
hit(0.0, (50, 54, 57, 62), 26, 0.85)
section(0.0, fr(SEG[1]), BOUNCE, mel=True, vel=0.85, mel_fn="musicbox")
section(fr(SEG[1]), fr(SEG[2]), CREEP, mel=False, vel=0.75)                                   # the secretary has found him
section(fr(SEG[2]), fr(SEG[5]), BOUNCE, mel=True, vel=0.85)                                   # the rupee, the chairs
hit(fr(SPIT), (54, 57, 62, 66), 30, 0.55)
section(fr(SEG[5]), fr(SEG[6]), CREEP, mel=True, vel=0.8, mel_fn="pluck")                     # the notices
section(fr(SEG[6]), fr(SEG[9]), BOUNCE, mel=True, vel=0.9, mel_fn="glock")                    # louder, scooters, balloons
hit(fr(BURST), (57, 62, 66, 69), 33, 0.6)
section(fr(SEG[9]), fr(SEG[11]), CREEP, mel=True, vel=0.85, mel_fn="pluck")                   # purple, the collar, the slap
hit(fr(SLAP), (59, 62, 66, 71), 35, 0.7)
hit(fr(DOORS0) + 0.4, (50, 54, 57, 62), 26, 0.8)                                               # every door
chase(fr(SEG[11]) + 0.5, DUR, 0.95)                                                            # the crowd and the chase, to the loop
# the pickup: A-B-C# on the last three half-beats, snare roll up, landing on the frame-0 hit (D) when the short loops
for k, n in enumerate([69, 71, 73]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + bouncy D-major colony tune"); cue(fr(SEG[1]), "creeping B minor: the secretary"); cue(fr(SEG[2]), "bouncy: the scheme")
cue(fr(SEG[5]), "creeping: the notices"); cue(fr(SEG[6]), "bouncy, brighter: louder, scooters, balloons"); cue(fr(SEG[9]), "creeping: the collar, the slap")
cue(fr(SEG[11]) + 0.5, "chase to the loop"); cue(DUR - 1.5 * BEAT, "pickup A-B-C# + snare roll into the loop's downbeat")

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
    fh.write(f"# Never Lend Anything in This Society - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends right after \"rule.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
