# Sound for "The Man Who Sold the Eiffel Tower": voice (gain only) + an original comic caper score (pizzicato bass,
# vibes, glock, brushes; a sneaky A-minor theme for the con, a bright C-major theme for the wins) ducked under the speech
# + synthesized SFX (park breeze and birds, Paris street, hotel room tone, the handshake, the SOLD! ding, the sign creak,
# the laugh, the limo, envelopes into the bid box, the bribe sting, the board, coins and the tip jar, the fish hook reel,
# money bags, the ka-ching, the train whistle and chuffs, the knock, all of Paris laughing, EXTRA! pops, page flips).
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (camera cuts, `node cuts.mjs`).
# LOOP: the video ends on the decay of "again." with no tail; the last bar of music is a pickup that lands on the
# downbeat hit at frame 0 (the SOLD! handshake), and the ambience at the end is the same park bed as at the start.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, pad, triangle, m2f, cymbal, brass, snare, snare_roll
from sfx_gen import whoosh, bird_chirps, breeze, whoa, babble, clink, creak, bubbles, hammer_hit, vox, vowel_track, stroll_step

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[14] = TOTAL
CUTS = CJ["cuts"]
LAUGH0, DROP, HOOK0, BITE, PAY, TRAIN0, KNOCK, HANG = F["laughs"] - 2, F["bids"], F["takes"] - 4, F["bait"], F["pays"] - 2, F["by10"] + 6, F["police"] - 4, F["sell13"] - 2
PARLOUR = F["wife"] - 2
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
def S(*xs):
    xs = [st(x) if np.asarray(x).ndim == 1 else np.asarray(x) for x in xs]
    n = max(x.shape[1] for x in xs); out = np.zeros((2, n))
    for x in xs: out[:, : x.shape[1]] += x
    return out
def thud(r, f=110, big=1.0):
    t = tt(0.3); return fades(np.sin(phase(np.full(len(t), f))) * np.exp(-t / (0.06 * big)) + 0.3 * lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.03), 0.001, 0.05)
def knock(r):  # knuckles on a wooden door
    t = tt(0.2); return fades(np.sin(phase(np.full(len(t), 190))) * np.exp(-t / 0.025) + 0.7 * bp(r.standard_normal(len(t)), 500, 2500) * np.exp(-t / 0.01), 0.0005, 0.03)
def page(r, dur=0.35):
    t = tt(dur); y = bp(r.standard_normal(len(t)), 1500, 7000) * np.interp(t, [0, 0.05, 0.15, dur], [0, 1, 0.5, 0]) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    return fades(y * 0.6, 0.005, 0.05)
def slide(r, dur=0.4):
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 400, 2500) * np.interp(t, [0, 0.1, dur], [0, 1, 0]) * 0.6, 0.01, 0.05)
def hiss(r, dur=1.0):
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 3500) * np.interp(t, [0, 0.05, dur], [0, 1, 0.2]) * 0.4, 0.01, 0.1)
def sniff(r):
    t = tt(0.35); return fades(bp(r.standard_normal(len(t)), 1800, 6000) * np.interp(t, [0, 0.08, 0.12, 0.2, 0.3, 0.35], [0, 1, 0.2, 1, 0.3, 0]) * 0.5, 0.005, 0.03)
def boing(r, f0=180, dur=0.4):
    t = tt(dur); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15))
    return fades(np.sin(phase(f)) * np.exp(-t / 0.18) * 0.5, 0.003, 0.05)
def slide_whistle(r, f0, f1, dur):
    t = tt(dur); return fades(np.sin(phase(np.geomspace(f0, f1, len(t)))) * 0.3 * (1 + 0.05 * np.sin(2 * np.pi * 6 * t)), 0.01, 0.05)
def pop(r):
    t = tt(0.2); return fades(np.sin(phase(np.linspace(400, 1200, len(t)))) * np.exp(-t / 0.05) * 0.6, 0.002, 0.03)
def plink(r, f=1800):
    t = tt(0.25); return fades(np.sin(phase(np.geomspace(f, f * 1.6, len(t)))) * np.exp(-t / 0.05) * 0.4, 0.001, 0.03)
def ding(r, n1=96, n2=103):
    y = np.zeros(ns(1.3)); addm(y, glock(m2f(n1), 0.7, r, 1.2), 0); addm(y, 0.6 * glock(m2f(n2), 0.5, r, 1.2), 0); return y
def coins(r, n=6, spread=0.35):
    y = np.zeros(ns(spread + 0.3))
    for k in range(n): addm(y, clink(r, r.uniform(2600, 4200), 0.08, 1.2) * r.uniform(0.4, 1.0), r.uniform(0, spread))
    return y
def kaching(r):  # cash-register bell + drawer
    y = np.zeros(ns(1.2)); addm(y, slide(r, 0.25), 0); addm(y, coins(r, 4, 0.15), 0.12)
    addm(y, 0.8 * glock(m2f(100), 0.8, r, 1.0), 0.18); addm(y, 0.6 * glock(m2f(105), 0.6, r, 1.0), 0.18); return y
def reel(r, dur=0.5):  # fishing reel: fast clicks + a rising whistle
    y = np.zeros(ns(dur + 0.1)); n = int(dur * 38)
    for k in range(n): addm(y, clink(r, 3200, 0.02, 0.6) * 0.5, k * dur / n)
    addm(y, slide_whistle(r, 500, 1400, dur), 0); return y
def splash_small(r):
    t = tt(0.4); return fades(bp(r.standard_normal(len(t)), 600, 5000) * np.exp(-t / 0.08) * 0.7, 0.002, 0.05) + bubbles(0.4, r, 18)[: len(t)] * 0.4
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
def crowd_laugh(dur, seed, people=10):
    out = np.zeros((2, ns(dur)))
    for k in range(people):
        r = rng(seed + k); t0 = r.uniform(0, max(0.05, dur - 0.9))
        x = laugh(r, int(r.integers(4, 8)), r.uniform(110, 230), r.uniform(0.9, 1.25), r.uniform(0.11, 0.15))
        place(out, pan(x, r.uniform(-0.8, 0.8)), t0, r.uniform(0.4, 1.0))
    return out
def engine(dur, r, rpm=12.0, rough=0.5):
    t = np.arange(ns(dur)) / SR
    pulses = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rpm * t))) * (1 + rough * smooth_noise(ns(dur), r, 6))
    drone = np.sin(2 * np.pi * (rpm * 3) * t) + 0.5 * np.sin(2 * np.pi * (rpm * 6) * t)
    return lp(pulses * drone * 0.5 + 0.2 * lp(r.standard_normal(ns(dur)), 300), 700)
def squeak(r):  # brakes
    t = tt(0.45); return fades(np.sin(phase(np.full(len(t), 2300) * (1 + 0.02 * np.sin(2 * np.pi * 30 * t)))) * np.interp(t, [0, 0.1, 0.45], [0, 0.35, 0]), 0.01, 0.05)
def train_whistle(r, dur=1.1):
    t = tt(dur); y = sum(np.sin(2 * np.pi * f * t + r.uniform(0, 6)) for f in (523, 659, 784))
    y = y * np.interp(t, [0, 0.08, dur - 0.2, dur], [0, 1, 0.9, 0]) * (1 + 0.04 * np.sin(2 * np.pi * 5 * t))
    return lp(y * 0.25 + 0.15 * bp(r.standard_normal(len(t)), 1500, 5000) * np.interp(t, [0, 0.1, dur], [0, 1, 0]), 6000)
def chuffs(dur, r, rate0=2.0, rate1=5.0):
    out = np.zeros(ns(dur)); t = 0.0
    while t < dur - 0.2:
        x = bp(r.standard_normal(ns(0.18)), 200, 2500) * np.exp(-tt(0.18) / 0.05)
        addm(out, x * 0.6, t); t += 1 / (rate0 + (rate1 - rate0) * t / dur)
    return out
def room_tone(dur, seed, lvl=1.0): return st(lp(colored(ns(dur), rng(seed), 1.2), 300) * 0.5 * lvl)
def crowd(dur, seed, people=8, base=140):
    out = np.zeros((2, ns(dur)))
    for k in range(people):
        r = rng(seed + k); x = babble(dur, r, base * r.uniform(0.7, 1.5), 1.0, 3.6, 0.7)
        out += pan(x[: out.shape[1]], r.uniform(-0.8, 0.8)) * r.uniform(0.4, 1.0)
    return out
def park(dur, seed, birds=0.6):
    return breeze(dur, rng(seed), 0.5, 0.15, 900) + st(birds * bird_chirps(dur, rng(seed + 1), 0.5)) + 0.25 * crowd(dur, seed + 2, 4)
def street(dur, seed, people=5):
    n = ns(dur); hooves = np.zeros(n); r = rng(seed + 9); t = r.uniform(0, 0.3)
    while t < dur - 0.2: addm(hooves, 0.25 * thud(r, 300, 0.25), t); t += 0.27 if int(t / 0.27) % 2 else 0.24
    return breeze(dur, rng(seed), 0.35, 0.12, 900) + st(0.25 * bird_chirps(dur, rng(seed + 1), 0.4)) + 0.5 * crowd(dur, seed + 2, people) + st(hooves * 0.5)
def clock_tick(dur, r):
    out = np.zeros(ns(dur)); t = 0.0
    while t < dur: addm(out, clink(r, 2400 if int(t) % 2 else 2000, 0.03, 0.35) * 0.4, t); t += 0.5
    return out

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
CUT = lambda i: CUTS[i]

# ambience beds per place (the opening and closing park beds use the same seed and level, so the loop seam is clean)
bed(park(D(0, SHOT[2]), 10), 0, SHOT[2], -18, 0.0, 0.05, "the tower: park breeze, birds, tourists")
bed(park(D(SHOT[2], 183), 12, 0.8), SHOT[2], 183, -18, 0.05, 0.05, "the Champ de Mars")
bed(room_tone(D(183, 435), 13) + 0.12 * crowd(D(183, 435), 14, 3, 120), 183, 435, -24, 0.05, 0.05, "hotel suite: room tone, murmurs")
bed(park(D(435, 533), 15, 0.7) + 0.6 * st(engine(D(435, 533), rng(16), 12)) * np.interp(np.arange(ns(D(435, 533))), [0, ns(0.9), ns(1.3)], [1, 1, 0.0])[None, :], 435, 533, -17, 0.05, 0.05, "the tour: the limo arrives")
bed(room_tone(D(533, PARLOUR), 17), 533, PARLOUR, -24, 0.05, 0.05)
bed(room_tone(D(PARLOUR, SHOT[6]), 18, 0.8) + st(clock_tick(D(PARLOUR, SHOT[6]), rng(19))), PARLOUR, SHOT[6], -22, 0.05, 0.05, "parlour: the clock")
bed(room_tone(D(SHOT[6], SHOT[7]), 20), SHOT[6], SHOT[7], -24, 0.05, 0.05)
bed(room_tone(D(SHOT[7], SHOT[8]), 21, 0.7), SHOT[7], SHOT[8], -27, 0.05, 0.05)
bed(S(street(D(SHOT[8], SHOT[9]), 22), 0.2 * st(coins(rng(23), 3, 2.5))), SHOT[8], SHOT[9], -17, 0.05, 0.05, "the cafe street")
bed(room_tone(D(SHOT[9], SHOT[10]), 24), SHOT[9], SHOT[10], -24, 0.05, 0.05)
bed(st(chuffs(D(SHOT[10], SHOT[11]), rng(25))) + 0.4 * crowd(D(SHOT[10], SHOT[11]), 26, 5) + st(0.5 * hiss(rng(27), D(SHOT[10], SHOT[11]))), SHOT[10], SHOT[11], -16, 0.05, 0.05, "the platform: chuffs, steam")
bed(street(D(SHOT[11], SHOT[12]), 28), SHOT[11], SHOT[12], -18, 0.05, 0.05, "the police street")
bed(street(D(SHOT[12], SHOT[13]), 29, 7), SHOT[12], SHOT[13], -16, 0.05, 0.05, "the kiosk")
bed(street(D(SHOT[13], 1436), 30), SHOT[13], 1436, -18, 0.05, 0.05, "the cafe again")
bed(park(D(1436, TOTAL), 10), 1436, TOTAL, -18, 0.05, 0.0, "the tower again (same bed as frame 0)")

for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(0, "a soft whoosh on every cut")
# 1: the handshake under SOLD!
put(thud(R, 140, 0.6), 0.02, -12, 0, "handshake"); put(thud(rng(2), 150, 0.5), 0.4, -15, 0); put(thud(rng(3), 145, 0.5), 0.78, -16, 0)
put(creak(0.8, rng(4), 90, 140), 0.05, -20, 0.3, "the sign creaks on the leg")
put(ding(R), fr(F["sold"]), -14, 0.1, "SOLD! ding")
put(slide_whistle(R, 1200, 380, 0.55), fr(F["embarrassed"]), -14, 0, "embarrassed: whistle down")
put(plink(R), fr(F["embarrassed"]) + 0.5, -18, 0.2, "sweat drop")
put(coins(rng(5), 5, 0.4), fr(F["tell1"]), -18, -0.4, "the con man jingles off with the money")
put(whoosh(0.5, R, 0.05, 900, 4000, tail=0.3), fr(SHOT[2]) - 0.04, -11, 0, "flash")
# 2: 1925, the con man, the dealers
put(timpani(m2f(36), 0.6, R, 1.4), fr(F["y1925"]), -16, 0)
put(glock(m2f(96), 0.5, R, 0.8), fr(F["official2"]), -16, 0.2, "OFFICIAL card sparkle")
put(whoosh(0.3, rng(6), 0.12, 600, 2600), fr(F["offers"]), -16, 0.2, "he points at the poster")
put(st(crowd(1.0, 7, 6, 120)), fr(F["six"]), -18, 0, "dealers murmur")
# 3: the laugh
put(laugh(rng(8), 8, 150, 1.05, 0.13), fr(LAUGH0), -9, -0.2, "the dealer laughs")
put(laugh(rng(9), 6, 175, 1.1, 0.12), fr(F["sell3"]) + 0.15, -14, 0.3)
put(thud(rng(10), 120, 0.7), fr(F["sell3"]) + 0.3, -17, -0.2, "fist on the table")
put(glock(m2f(98), 0.5, R, 0.8), fr(F["believe"]) + 0.1, -16, 0.2, "smug sparkle")
# 4: the tour, 7,000 tons, bids
put(squeak(R), fr(SHOT[4]) + 0.9, -18, 0.2, "the limo stops")
put(st(crowd(0.9, 31, 6, 130)) * np.linspace(0, 1, ns(0.9)), fr(F["all4"]), -16, 0, "dealers: ooh")
put(cymbal(0.5, R, 2.0, 0.6), fr(F["tons"]) - 0.4, -18, 0, "cymbal swell"); put(timpani(m2f(31), 0.9, R, 1.8), fr(F["iron"]), -10, 0, "boom: 7,000 tons")
for k, f0 in enumerate([DROP - 10, DROP, DROP + 9]): put(slide(rng(40 + k), 0.25), fr(f0), -15, 0.1); put(thud(rng(44 + k), 170, 0.4), fr(f0) + 0.28, -13, 0.1, "envelopes into the bid box" if k == 0 else None)
# 5: Poisson dreams; the wife; fishy
put(glock(m2f(91), 0.5, R, 0.8), fr(F["andre"]) + 0.2, -17, 0.2); put(glock(m2f(96), 0.5, R, 0.8), fr(F["badly"]), -15, 0.2, "starry eyes")
put(boing(R, 170, 0.45), fr(F["wife"]) + 0.1, -16, 0, "the wife")
put(sniff(R), fr(F["smells"]), -12, 0, "sniff"); put(slide_whistle(R, 500, 900, 0.35), fr(F["fishy"]), -17, 0, "fishy?")
# 6: the bribe
put(creak(0.5, rng(50), 120, 180), fr(F["leans"]), -20, 0.2, "he leans in (chair creak)")
put(timpani(m2f(33), 0.9, R, 1.6), fr(F["bribe"]), -10, 0, "bribe sting"); put(whoa(rng(51), 150, 0.4), fr(F["bribe"]) + 0.15, -15, 0)
# 7: the board
put(pop(R), fr(SHOT[7]) + 0.05, -16, 0, "the board")
put(whoosh(0.4, rng(60), 0.25, 400, 1800), fr(F["no7"]) - 0.25, -14, 0, "NEVER ASK drops in"); put(thud(rng(61), 120, 0.8), fr(F["no7"]) + 0.12, -14, 0)
put(ding(rng(62), 98, 105), fr(F["dare"]) + fr(4), -14, 0.2, "light bulb ding")
# 8: the waiter
put(coins(rng(70), 3, 0.2), fr(F["tip"]), -15, 0.2, "coins in the tips jar")
put(hiss(rng(71), 0.7), fr(F["annoying"]), -16, -0.2, "steam: annoyed")
put(glock(m2f(98), 0.5, R, 0.8), fr(F["works"]), -16, 0.2, "STAFF sparkle")
# 9: the bait
put(pop(rng(80)), fr(F["fish"]) - fr(3), -12, -0.2, "the fish pops up"); put(st(bubbles(0.6, rng(81), 14)), fr(F["fish"]), -20, -0.2)
put(reel(rng(82), 0.45), fr(HOOK0), -14, 0.1, "the hook reels down")
put(splash_small(rng(83)), fr(BITE), -12, 0, "chomp: he takes the bait"); put(pop(rng(84)), fr(BITE) + 0.02, -12, 0)
put(slide(rng(85), 0.5), fr(PAY), -12, 0.1, "money bags slide"); put(kaching(rng(86)), fr(PAY) + 0.3, -10, 0.2, "ka-ching")
# 10: the train
put(train_whistle(R, 1.2), fr(SHOT[10]) + 0.1, -12, 0.3, "train whistle")
put(st(laugh(rng(90), 5, 140, 1.0, 0.14)), fr(F["train"]) + 0.1, -16, 0)
put(coins(rng(91), 10, 0.6), fr(F["cash"]) + 0.05, -12, 0.2, "suitcase of cash")
# 11: the police door; all of Paris laughing
for k in range(2): put(knock(rng(100 + k)), fr(KNOCK) + 0.35 + 0.18 * k, -12, -0.3, "a timid knock" if k == 0 else None)
put(crowd_laugh(1.9, 110, 12), fr(F["without"]) - 0.05, -10, 0, "all of Paris laughing")
for k, n in enumerate([45, 44, 43, 38]): put(brass(m2f(n), 0.3 if k < 3 else 0.8, 0.7, R, "tuba", fall=-50 if k == 3 else 0), fr(F["laughing"]) + 0.32 * k, -14, 0, "sad tuba" if k == 0 else None)
# 12: EXTRA! EXTRA!
put(page(R, 0.4), fr(SHOT[12]) + 0.05, -13, 0.2, "paper rustle")
put(pop(rng(120)), fr(F["extra1"]), -12, -0.2, "EXTRA! pop"); put(pop(rng(121)), fr(F["extra2"]), -11, 0.2)
put(st(crowd(0.6, 122, 4, 150)), fr(F["nothing"]), -22, 0)
put(slide_whistle(R, 900, 600, 0.4), fr(F["today"]) + 0.3, -18, 0, "nothing: whistle")
# 13: the papers; back to the tower
for k in range(4): put(page(rng(130 + k), 0.3), fr(SHOT[13]) + 0.05 + 0.23 * k, -14, 0.3 * ((k % 2) * 2 - 1), "page flips" if k == 0 else None)
put(glock(m2f(98), 0.5, R, 0.8), fr(F["word"]) + 0.1, -16, 0.2)
t = fr(F["goes"] - 2)
while t < fr(1455) - 0.1: put(stroll_step(rng(int(t * 97))), t, -16, 0); t += 0.26
put(creak(0.6, rng(140), 100, 150), fr(HANG) - 0.1, -18, 0.3, "the FOR SALE sign swings")
put(glock(m2f(96), 0.5, R, 0.8), fr(HANG) + 0.1, -16, 0.2)

# ---------------------------------------------------------------- music: comic caper, 126 bpm (A minor / C major)
BPM = 126; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(77)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
SNEAK = dict(root=45, bass=[0, 7, 12, 7, 3, 10, 7, 3, 0, 7, 12, 7, -1, 7, 11, 7],
             stabs=[(0.5, [69, 72, 76]), (1.5, [69, 72, 76]), (2.5, [69, 72, 76]), (4.5, [68, 71, 74]), (5.5, [68, 71, 76]), (6.5, [68, 71, 74])],
             hook=[(0, 76), (0.75, 77), (1.5, 76), (2, 72), (3, 69), (4, 71), (4.75, 72), (5.5, 71), (6, 68), (7, 64)])
BRIGHT = dict(root=48, bass=[0, 7, 12, 7, 5, 12, 9, 5, 7, 14, 11, 7, 0, 7, 4, 7],
              stabs=[(0.5, [72, 76, 79]), (1.5, [72, 76, 79]), (2.5, [72, 77, 81]), (3.5, [72, 77, 81]), (4.5, [71, 74, 79]), (5.5, [71, 74, 79]), (6.5, [72, 76, 79]), (7.5, [72, 76, 79])],
              hook=[(0, 79), (0.5, 81), (1, 84), (2, 81), (2.5, 79), (3, 76), (4, 77), (4.5, 79), (5, 81), (6, 79), (7, 76)])
def section(t0, t1, k, bass=True, chords=True, brushes=True, mel=False, vel=1.0, beat=BEAT, mel_fn="glock"):
    b = t0
    while b < t1 - 0.05:
        for i, s in enumerate(k["bass"]):
            x = b + i * beat / 2
            if bass and x < t1: mput(pluck(m2f(k["root"] - 12 + s), 0.75 * vel, MR, 0.4, 0.55), x, 1.0, -0.15)
        if chords:
            for off, notes in k["stabs"]:
                if b + off * beat < t1:
                    for nn in notes: mput(vibes(m2f(nn), 0.22 * vel, MR, 0.35, damp=0.12), b + off * beat, 1.0, 0.25)
        if brushes:
            for j in range(8):
                if b + j * beat < t1: mput(brush(0.2 * vel * (1.2 if j % 2 else 0.8), MR, 0.3, swish=(j % 2 == 1)), b + j * beat, 1.0, 0.05)
        if mel:
            for off, nn in k["hook"]:
                if b + off * beat < t1:
                    x = glock(m2f(nn), 0.2 * vel, MR, 0.8) if mel_fn == "glock" else pluck(m2f(nn), 0.32 * vel, MR, 0.7, 0.85)
                    mput(x, b + off * beat, 1.0, 0.35)
        b += 8 * beat
def hit(t, notes=(60, 64, 67, 72), lo=36, g=1.0):
    mput(timpani(m2f(lo), 0.9 * g, MR, 1.8), t)
    for n in notes: mput(vibes(m2f(n), 0.45 * g, MR, 1.4), t, 1.0, 0.2)
# the downbeat hit on frame 0 (the loop lands here), then the bright theme under the hook
hit(0.0, (60, 64, 67, 72), 36, 0.9)
section(0.0, fr(SHOT[2]), BRIGHT, mel=True, vel=0.85)
mput(slide_whistle(MR, 1000, 420, 0.5), fr(F["embarrassed"]) + 0.05, 0.0)
section(fr(SHOT[2]), fr(LAUGH0), SNEAK, mel=True, vel=0.9, mel_fn="pluck")                      # the con: sneaky
hit(fr(LAUGH0), (57, 60, 64, 69), 33, 0.6)
section(fr(LAUGH0) + 0.2, fr(SHOT[4]), SNEAK, chords=False, mel=False, vel=0.7)
section(fr(SHOT[4]), fr(533), BRIGHT, mel=True, vel=0.9)                                        # the tour: bright
section(fr(533), fr(PARLOUR), SNEAK, mel=True, vel=0.8, mel_fn="pluck")                          # bids
mput(pad([m2f(n) for n in (45, 52, 57, 60)], fr(SHOT[6]) - fr(PARLOUR) + 0.2, 0.3, MR, 0.2, 0.2), fr(PARLOUR))   # the parlour: a doubtful pad
section(fr(SHOT[6]), fr(F["bribe"]), SNEAK, chords=True, brushes=False, mel=False, vel=0.7)        # he leans in
hit(fr(F["bribe"]), (56, 59, 63, 68), 32, 0.9)                                                    # the bribe sting
section(fr(SHOT[7]), fr(SHOT[9]), BRIGHT, chords=True, mel=True, vel=0.75, mel_fn="pluck")        # the board, the waiter: light
section(fr(SHOT[9]), fr(PAY), SNEAK, mel=True, vel=0.85, mel_fn="pluck")                          # the bait
hit(fr(PAY) + 0.3, (60, 64, 67, 72), 36, 0.7)
section(fr(SHOT[10]), fr(SHOT[11]), BRIGHT, mel=True, vel=1.0, beat=BEAT * 0.85)                 # the getaway: faster
mput(pad([m2f(n) for n in (45, 48, 52, 57)], fr(SHOT[12]) - fr(SHOT[11]) + 0.2, 0.3, MR, 0.2, 0.2), fr(SHOT[11]))  # the police door: deflated
for k, t0 in enumerate([F["extra1"], F["extra2"]]): hit(fr(t0), (60, 64, 67, 72) if k else (55, 60, 64, 67), 36 if k else 31, 0.55)
section(fr(F["nothing"]), fr(SHOT[13]), BRIGHT, chords=False, mel=False, vel=0.7)
section(fr(SHOT[13]), DUR, SNEAK, mel=True, vel=0.9, mel_fn="pluck")                               # at it again: sneaky, to the loop
# the pickup: G-A-B on the last three half-beats, snare roll up, landing on the frame-0 hit when the short loops
for k, n in enumerate([67, 69, 71]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: downbeat hit + bright caper"); cue(fr(SHOT[2]), "sneaky caper: the con"); cue(fr(LAUGH0), "hit: the laugh"); cue(fr(SHOT[4]), "bright: the tour")
cue(fr(PARLOUR), "doubtful pad: the parlour"); cue(fr(F["bribe"]), "sting: the bribe"); cue(fr(SHOT[7]), "light: board + waiter")
cue(fr(SHOT[10]), "fast bright: the getaway"); cue(fr(SHOT[11]), "deflated pad: the police door"); cue(fr(SHOT[13]), "sneaky caper to the loop")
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
    fh.write(f"# The Man Who Sold the Eiffel Tower - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends on the decay of \"again.\" (no tail); the last bar's pickup lands on the frame-0 hit when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
