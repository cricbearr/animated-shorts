# Sound for "Why He Threw His Soup at the Prison Bars": voice (gain only) + an original score in the coin-edge style
# (a sneaky tiptoe caper for the baker, a pompous little march for the jailer, a low storm pulse, a bright music-box
# idea for the reveal), ducked under the speech. Synthesized SFX: soup splats on iron, the fling, the ladle clanging the
# grille, the jar, salt pouring, drips, the rust crackling, rain, wind, thunder, the twist and the snap, flakes, the rope,
# boots on stone, the grille creaking, waves on the pier, the new bars, the ladle clattering on the floor. No synthesized
# laughs, voices or crowd chatter (the owner had those removed before).
# All times come from audio/beats.json (../beats.py) and audio/cuts.json (`node cuts.mjs`).
# LOOP: the video ends 0.35 s after "salt?"; the last bar's pickup lands on frame 0, where the soup splats on the bars.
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
from sfx_gen import whoosh, breeze, clink, bird_chirps, bubbles, rattle, creak, bolt_snap, boot, water_bed

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[23] = TOTAL
CUTS = CJ["cuts"]
SNAP, CRUMBLE, THROWS = CJ["snap"], CJ["crumble"], CJ["throws"]
STRIKES = [F["bangs"], F["bangs"] + 11, F["on"] - 2, F["bars_2"] + 1]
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
def ring(r, f0, dur=1.2, k=1.0):  # an iron bar ringing (inharmonic partials)
    t = tt(dur); y = sum(a * np.sin(2 * np.pi * f0 * m * t + r.uniform(0, 6)) * np.exp(-t / d) for m, a, d in [(1, 1, 0.35), (2.76, 0.6, 0.2), (5.4, 0.35, 0.1), (8.9, 0.2, 0.05)])
    return fades(y * k, 0.0005, 0.05)
def clang(r, k=1.0):  # the iron ladle on the grille bars
    y = np.zeros(ns(1.4)); addm(y, ring(r, r.uniform(310, 380), 1.3, 0.55), 0.0); addm(y, ring(r, r.uniform(560, 640), 0.8, 0.35), 0.0)
    addm(y, clink(r, 2400, 0.08, 1.4) * 0.7, 0.0); addm(y, rattle(0.35, r, 45) * 0.35, 0.02); return y * k
def splat(r, k=1.0):  # a splash of soup on iron: a wet slap, a tiny ting, droplets
    t = tt(0.3); n = len(t)
    y = bp(r.standard_normal(n), 250, 3500) * np.exp(-t / 0.03) * 0.9 + lp(r.standard_normal(n), 600) * np.exp(-t / 0.05) * 0.4
    addm(y, ring(r, r.uniform(900, 1300), 0.25, 0.12), 0.0)
    for _ in range(6): addm(y, bp(r.standard_normal(ns(0.03)), 1500, 6000) * np.exp(-tt(0.03) / 0.006) * r.uniform(0.1, 0.3), r.uniform(0.03, 0.22))
    return fades(y * k, 0.0005, 0.05)
def drip(r, k=1.0):
    t = tt(0.12); f = r.uniform(1100, 1900); return fades(np.sin(phase(f * (1 + 6 * t))) * np.exp(-t / 0.018) * k, 0.0005, 0.02)
def salt_pour(r, dur, k=1.0):  # salt pouring into soup: a fine hiss with grains ticking
    t = tt(dur); g = np.interp(t, [0, 0.08, dur * 0.85, dur], [0, 1, 0.9, 0]) * (0.75 + 0.25 * np.abs(smooth_noise(len(t), r, 18)))
    y = hp(bp(r.standard_normal(len(t)), 3000, 12000), 2000) * g * 0.45
    for _ in range(int(50 * dur)): addm(y, clink(r, r.uniform(4000, 9000), 0.006, 1.5) * r.uniform(0.02, 0.08), r.uniform(0, dur))
    return fades(y * k, 0.005, 0.05)
def crackle(r, dur, rate=30, k=1.0):  # rust crackling and flaking: dry little ticks
    y = np.zeros(ns(dur + 0.1)); t0 = 0.0
    while t0 < dur: addm(y, bp(r.standard_normal(ns(0.02)), 1200, 7000) * np.exp(-tt(0.02) / 0.004) * r.uniform(0.15, 0.6), t0); t0 += r.exponential(1 / rate)
    return y * k
def rain(r, dur, k=1.0):  # steady rain on stone with gusts
    n = ns(dur); t = tt(dur); y = np.zeros((2, n))
    for ch in range(2):
        g = 0.75 + 0.25 * smooth_noise(n, r, 0.4)
        y[ch] = (bp(colored(n, r, 0.4), 800, 9000) * 0.5 + lp(colored(n, r, 1.5), 500) * 0.4) * g
    for _ in range(int(60 * dur)): addm(y[int(r.uniform(0, 2))], drip(r, r.uniform(0.05, 0.2)), r.uniform(0, dur))
    return y * k
def thunder(r, k=1.0, crack=True):  # a crack and a long low roll
    dur = 3.5; t = tt(dur); n = len(t)
    roll = lp(colored(n, r, 2.0), 160) * (1 - np.exp(-t / 0.08)) * np.exp(-t / 1.1) * (0.7 + 0.3 * smooth_noise(n, r, 3))
    y = roll * 1.6
    if crack: y += bp(r.standard_normal(n), 600, 9000) * np.exp(-t / 0.05) * 0.9
    return fades(y * k, 0.001, 0.4)
def squeak(r, f0=900, f1=1500, dur=0.35):  # a comic squeeze squeak
    t = tt(dur); f = np.geomspace(f0, f1, len(t)) * (1 + 0.03 * np.sin(2 * np.pi * 30 * t)); return fades(np.sin(phase(f)) * np.sin(np.pi * t / dur) * 0.4, 0.01, 0.03)
def gulls(r, dur):  # far gulls: falling cries
    y = np.zeros(ns(dur)); t0 = r.uniform(0.2, 0.8)
    while t0 < dur - 0.5:
        d = r.uniform(0.25, 0.45); t = tt(d); f = np.interp(t, [0, d * 0.3, d], [1500, 1900, 1100]) * (1 + 0.02 * np.sin(2 * np.pi * 40 * t))
        addm(y, fades(bp(np.sign(np.sin(phase(f))) * 0.3, 900, 4000) * np.sin(np.pi * t / d), 0.01, 0.05), t0); t0 += r.uniform(0.6, 1.6)
    return y
def sting(r):  # a short shocked stab (no voice)
    y = np.zeros(ns(1.4)); [addm(y, vibes(m2f(n), 0.55, r, 1.2), 0.0) for n in (61, 64, 67, 70)]; addm(y, timpani(m2f(37), 0.7, r, 1.2), 0.0); return y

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

# ambience: the cell (wind through the bars, far birds at sunset), the corridor (room tone), the storm (rain, wind),
# the morning (birds), the pier (waves, gulls, breeze)
for a, b in [(0, SHOT[12]), (SHOT[19], TOTAL)]:
    bed(0.7 * breeze(D(a, b), rng(a + 3), 0.6, 0.2, 900) + 0.3 * st(bird_chirps(D(a, b), rng(a + 4), 0.15)), a, b, -28, 0.0 if a == 0 else 0.15, 0.0 if b == TOTAL else 0.15, "the cell: wind through the bars, far birds" if a == 0 else None)
bed(rain(rng(5), D(SHOT[12], SHOT[15])) + 0.8 * breeze(D(SHOT[12], SHOT[15]), rng(6), 1.2, 0.4, 1500), SHOT[12], SHOT[15], -20, 0.1, 0.1, "the storm: rain on stone, wind")
for a, b in [(SHOT[15], SHOT[16]), (SHOT[18], SHOT[19])]:
    bed(0.4 * breeze(D(a, b), rng(a + 7), 0.4, 0.1, 700) + 0.6 * st(bird_chirps(D(a, b), rng(a + 8), 0.5)), a, b, -27, 0.15, 0.15, "morning: birds outside the window" if a == SHOT[15] else None)
bed(water_bed(D(SHOT[16], SHOT[18]), rng(9), 0.6, 0.5) + 0.5 * st(gulls(rng(10), D(SHOT[16], SHOT[18]))) + 0.5 * breeze(D(SHOT[16], SHOT[18]), rng(11), 0.8, 0.3, 1400), SHOT[16], SHOT[18], -24, 0.1, 0.1, "the pier: waves, far gulls, sea breeze")
for c in CUTS: put(whoosh(0.3, rng(c), 0.2, 400, 2200), fr(c) - 0.15, -27, 0.25 * ((c % 3) - 1))
cue(fr(CUTS[0]) - 0.15, "a soft whoosh on every cut and place change")

# L1 the soup hits the bars (frame 0 is mid-air: the first splat lands ~0.2 s in), the second fling
for tf in THROWS:
    if tf > 0: put(whoosh(0.35, rng(tf + 1), 0.3, 500, 2600), fr(tf - 4), -16, 0.2, "fwoosh: the bowl flings")
    for k in range(3): put(splat(rng(5000 + tf * 3 + k), 1.0 - 0.25 * k), max(0.0, fr(tf + 10 + 2 * k)), -8 - 3 * k, -0.25 + 0.15 * k, "SPLAT: soup on the bars" if k == 0 else None)
    for k in range(5): put(drip(rng(5100 + tf + k), 0.5), fr(tf + 24 + 9 * k), -20, -0.2)
# L2 the tower: a gust of wind
put(breeze(1.4, rng(20), 1.4, 0.6, 1800), fr(SHOT[3]), -18, 0.0, "whoosh of wind round the keep")
# L3 the ladle clangs on the grille, the grille rattles
for k, s in enumerate(STRIKES): put(clang(rng(30 + k), 1.0), fr(s), -6 - k, 0.15, "CLANG CLANG: the ladle on the grille" if k == 0 else None)
# L6 the jar: a ceramic knock as it is set on the floor (off screen) after "jar"
put(thump(rng(40), 160, 0.25, 0.5), fr(F["jar"] + 10), -18, 0.2, "the SALT jar thunks down")
# L7 salt pours in, the fling, the splat
put(salt_pour(rng(41), fr(676 - 612)), fr(612), -11, -0.1, "shhhh: salt pours into the soup")
# L8 the jailer's laughter is the voice only; the window: KC peeks (a tiny glock blip)
put(glock(m2f(91), 0.35, R, 0.6), fr(704), -17, -0.3, "ting: KC peeks over the sill")
# L10 the drop runs down the bar, the soup pools, the iron crackles orange
for k in range(4): put(drip(rng(60 + k), 0.7), fr(850 + 16 * k), -16, -0.1, "plip: the drop runs down the bar" if k == 0 else None)
put(bubbles(1.0, rng(64), 30, 500, 1800, (0.01, 0.03)), fr(SHOT[11]), -20, -0.1, "the soup pools at the bar feet")
put(crackle(rng(65), fr(SHOT[12] - F["iron"]), 40), fr(F["iron"] - 8), -16, 0.0, "crackle: the iron turns orange")
# L11 the storm: lightning cracks, the thunder that shakes the tower
put(thunder(rng(70), 0.8), fr(1003), -10, -0.2, "CRACK: lightning over the keep")
put(thunder(rng(71), 1.0), fr(F["thunder"]), -6, 0.0, "BOOM: thunder shakes the tower")
# L12 the grip, the twist (iron groaning), the SNAP, the flakes
put(clink(rng(80), 1600, 0.08, 0.8) * 0.7, fr(SNAP["grip"]), -14, 0.0, "tink: hands on the bar")
put(creak(fr(SNAP["snap"] - SNAP["twist0"]) + 0.1, rng(81), 120, 260), fr(SNAP["twist0"]), -9, 0.0, "grrrnk: he twists the bar")
put(bolt_snap(rng(82)), fr(SNAP["snap"]), -5, 0.0, "SNAP: the bar breaks off")
put(thunder(rng(83), 0.7), fr(SNAP["snap"]), -14, 0.2)
put(crackle(rng(84), 1.2, 60), fr(SNAP["snap"]), -12, 0.0, "rust flakes shower down")
# L13 the squeeze, the slide down the rope
put(squeak(rng(90), 700, 1300, 0.5), fr(1262), -14, 0.0, "eeek: he squeezes through the gap")
put(whoosh(1.4, rng(91), 0.6, 300, 1800, tail=0.4), fr(1292), -12, -0.1, "zzzip: down the blanket rope")
put(thunder(rng(92), 0.6), fr(1296), -14, 0.3)
# L14 morning: the grille creaks open, boots on stone, the shocked sting; the full bowl
put(creak(0.9, rng(100), 60, 140), fr(SHOT[15]), -14, 0.2, "creak: the grille swings open")
for k in range(6): put(boot(rng(101 + k), 0.8), fr(1340 + 8 * k), -15, 0.1, "boots on stone: the jailer walks in" if k == 0 else None)
put(sting(rng(110)), fr(F["empty"]), -12, 0.0, "stab: an empty cell")
# L15 the pier: the salt-water nail rusting (a crackle), L16 a creaky bike
put(crackle(rng(120), 2.2, 25), fr(1452), -18, 0.1, "crackle: the nail in salt water rusts")
put(creak(0.5, rng(121), 300, 420), fr(SHOT[17] + 20), -22, -0.2, "a rusty creak")
# L17 the ladle pokes, the bars crumble to flakes
put(clink(rng(130), 2100, 0.1, 1.0) * 0.8, fr(CRUMBLE["poke"]), -10, 0.1, "tink: the ladle pokes the bar")
put(crackle(rng(131), fr(CRUMBLE["f1"] - CRUMBLE["poke"]), 70), fr(CRUMBLE["poke"]), -8, 0.0, "crrrrumble: the bars fall to flakes")
put(rattle(0.8, rng(132), 40), fr(CRUMBLE["f0"] + 10), -16, 0.0)
# L18 new bars (a smith's tap), the new prisoner's steps, the grille clangs shut
for k in range(3): put(ring(rng(140 + k), 520 + 40 * k, 0.8, 0.4), fr(SHOT[19] + 10 + 12 * k), -18, -0.2, "ting ting: shiny new bars" if k == 0 else None)
for k in range(4): put(boot(rng(150 + k), 0.6), fr(1764 + 8 * k), -17, 0.1, "steps: the new prisoner walks in" if k == 0 else None)
put(clang(rng(160), 0.8), fr(1796), -12, 0.25, "CLANK: the grille shuts")
# L19 the sparkle on his grin
put(glock(m2f(96), 0.4, R, 0.7), fr(F["smiles"]), -14, 0.1, "ting: the sly grin")
# L20 the jailer's ladle clatters on the floor (into the loop's splat)
put(clang(rng(170), 0.7), fr(F["salt_4"] + 14), -10, 0.2, "CLATTER: the ladle hits the floor")
put(whoosh(0.35, rng(171), 0.25, 500, 3000), DUR - 0.2, -18, 0.0, "fwoosh into the loop's fling")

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
hit(0.2, (50, 57, 62, 65), 38, 0.8)                                                         # the splat (the loop lands here)
section(0.0, SG(2), CAPER, mel=True, vel=0.85, mel_fn="pluck")                              # the baker and his soup
section(SG(2), SG(6), MARCH, mel=True, vel=0.8, mel_fn="glock")                             # the jailer, the salt jar
section(SG(6), SG(10), CAPER, mel=True, vel=0.55, chords=False, mel_fn="pluck")             # six years of salty soup
hit(fr(F["iron"]), (49, 53, 56, 61), 37, 0.5)
for k in range(int((fr(SEG[13]) - SG(10)) / (BEAT * 2))): mput(timpani(m2f(31 + (k % 2) * 2), 0.5, MR, 1.0), SG(10) + k * BEAT * 2)  # the storm pulse
hit(fr(SNAP["snap"]), (50, 57, 62, 66), 38, 0.9)                                            # the snap
section(fr(SEG[13]) - 0.1, SG(14), MARCH, mel=False, vel=0.5, chords=False)                 # the morning: the empty cell
section(SG(14), SG(17), IDEA, mel=True, vel=0.85)                                           # why it works
section(SG(17), DUR, CAPER, mel=True, vel=0.75, mel_fn="pluck")                             # the new prisoner, into the loop
for k, n in enumerate([69, 71, 73]): mput(glock(m2f(n + 12), 0.5, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
for t0, vv in snare_roll(DUR - 0.62, DUR - 0.03, 0.1, 0.6, MR): mput(snare(vv, MR, 0.2), t0, 0.6, 0.0)
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(0, "music: splat hit + sneaky caper"); cue(SG(2), "march: the jailer"); cue(SG(6), "caper, soft: six years of soup")
cue(SG(10), "timpani pulse: the storm"); cue(fr(SNAP["snap"]), "hit: the snap"); cue(SG(14), "bright music-box idea: why it works")
cue(SG(17), "caper into the loop"); cue(DUR - 1.5 * BEAT, "pickup + snare roll into the loop's splat")

key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]
sfx *= dbg(-3.0 * key)[None, :]
# a deeper dip under the words the music could cover (Whisper's listener test)
deep = np.zeros(N)
for w in words:
    if w["w"].strip('".,!?:').lower() in ("soup", "bars", "baker", "salt", "jar", "half", "saltier", "orange", "stone", "thunder", "twists", "snaps", "breadstick", "rain", "empty", "salty", "water", "rusts", "rust", "flakes", "stains", "smiles", "extra", "excuse", "laughing", "window"): deep[ns(max(0, w["s"] - 0.15)):ns(min(DUR, w["e"] + 0.1))] = 1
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
    fh.write(f"# Why He Threw His Soup at the Prison Bars - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n")
    fh.write("The mix ends 0.35 s after \"salt?\"; the last bar's pickup lands on the frame-0 splat when the short loops.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
