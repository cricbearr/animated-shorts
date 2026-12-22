# Sound for "Why He Cut a Hole in His Parachute": the owner's voice take, an original score (a village-fair tune, a puffed-up
# little march for the champion, a see-saw that follows the swinging egg, a music box for the calm one) and synthesized SFX.
# "Without a sound" is real: music, wind and birds stop there, and the crack is the next thing heard.
# No synthesized voices, laughs or crowd chatter. All times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`).
# Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit. Usage: node cuts.mjs && python3 make_audio.py
import os, sys, json
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, m2f, snare, snare_roll, musicbox, triangle
from sfx_gen import whoosh, breeze, clink, bird_chirps, bubbles, creak, splash_big, water_bed, flag_flutter, wood_crack

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, word, n=1): return [w["f"] for w in WORDS if w["line"] == line and norm(w["w"]) == word][n - 1]
def start(line): return next(w["f"] for w in WORDS if w["line"] == line)
def end(line): return [w["e"] for w in WORDS if w["line"] == line][-1]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]; FAR = CJ["far"]; PIL, WNG, SHT, LIT = CJ["pillow"], CJ["wings"], CJ["sheet"], CJ["little"]
QUIET = (LIT["f1"] - 4, at(15, "crack"))   # the silence
cues = []
def cue(t, name): cues.append((t, name))

v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav")); v = v.mean(0) if v.ndim > 1 else v; v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0); words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX
def addm(out, x, t):
    i = max(0, ns(t)); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += x[:n]
def thump(r, f=70, dur=0.35, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 1.8, f, len(t)))) * np.exp(-t / 0.09) + 0.5 * lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.025)) * k, 0.001, 0.05)
def snip(r, k=1.0):  # scissors through cloth: a dry double click and a short rip
    y = np.zeros(ns(0.16)); addm(y, clink(r, r.uniform(3800, 4600), 0.03, 1.2) * 0.5, 0); addm(y, clink(r, r.uniform(5200, 6200), 0.03, 1.2) * 0.4, 0.05); t = tt(0.09); addm(y, bp(r.standard_normal(len(t)), 1800, 7500) * np.sin(np.pi * t / 0.09) * 0.35, 0.02); return y * k
def bell(f0=196, dur=3.2, k=1.0):  # the tower clock strikes
    t = tt(dur); y = sum(a * np.sin(2 * np.pi * f0 * m * t + p) * np.exp(-t / d) for m, a, d, p in [(0.5, 0.5, 2.2, 0), (1, 1, 1.6, 1), (1.19, 0.6, 1.2, 2), (1.5, 0.45, 0.9, 3), (2, 0.6, 0.8, 4), (2.74, 0.3, 0.5, 5), (4.07, 0.2, 0.25, 6)]); return fades(y * k * 0.4, 0.001, 0.4)
def fall_whistle(dur, r, f0=1750, f1=520, k=1.0):  # a comic slide down
    t = tt(dur); u = t / dur; f = f0 * (f1 / f0) ** (u ** 1.4) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)); return fades((np.sin(phase(f)) + 0.12 * np.sin(phase(2 * f)) + 0.05 * bp(r.standard_normal(len(t)), 800, 4000)) * (0.35 + 0.65 * u) * k * 0.5, 0.06, 0.02)
def splat(r, k=1.0):  # an egg: a wet slap, a shell tick, droplets
    t = tt(0.35); n = len(t); y = bp(r.standard_normal(n), 220, 3000) * np.exp(-t / 0.035) + lp(r.standard_normal(n), 500) * np.exp(-t / 0.06) * 0.7; addm(y, clink(r, 2900, 0.04, 1.0) * 0.4, 0); addm(y, bubbles(0.25, r, 40, 250, 900, (0.01, 0.03)) * 0.5, 0.05)
    for _ in range(5): addm(y, bp(r.standard_normal(ns(0.03)), 1200, 5000) * np.exp(-tt(0.03) / 0.006) * r.uniform(0.1, 0.3), r.uniform(0.05, 0.28))
    return fades(y * k, 0.0005, 0.05)
def fwump(r, k=1.0):  # a big cloth fills with air
    t = tt(0.7); n = len(t); return fades((lp(r.standard_normal(n), 260) * np.exp(-((t - 0.1) / 0.09) ** 2) * 2.4 + np.sin(phase(np.geomspace(95, 48, n))) * np.exp(-((t - 0.12) / 0.1) ** 2) * 0.9 + bp(r.standard_normal(n), 500, 2600) * np.exp(-np.maximum(0, t - 0.06) / 0.16) * 0.22) * k, 0.004, 0.1)
def flutter(dur, r, rate=17, k=1.0):  # paper wings
    t = tt(dur); g = np.maximum(0, np.sin(2 * np.pi * rate * t * (1 + 0.05 * smooth_noise(len(t), r, 3)))) ** 3; return fades(bp(r.standard_normal(len(t)), 900, 5200) * g * 0.6 * k, 0.05, 0.05)
def air_whistle(dur, r, k=1.0):  # the wind through a small hole: a soft breathy note
    t = tt(dur); n = len(t); f = 930 * (1 + 0.03 * smooth_noise(n, r, 2.2)); body = bp(r.standard_normal(n), 780, 1150, 3) * 0.9; return fades((body + 0.16 * np.sin(phase(f))) * (0.75 + 0.25 * smooth_noise(n, r, 1.3)) * k, 0.15, 0.25)
def shell_crack(r, k=1.0):
    y = np.zeros(ns(0.4)); addm(y, wood_crack(r) * 0.35, 0)
    for i in range(6): addm(y, clink(r, r.uniform(2400, 5200), 0.018, 1.4) * r.uniform(0.3, 0.8), i * 0.022 + r.uniform(0, 0.012))
    return y * k
def peep(r, f=3300, k=1.0):  # one chick peep
    t = tt(0.11); u = t / 0.11; g = f * (1 + 0.22 * np.sin(np.pi * u) - 0.1 * u); return fades((np.sin(phase(g)) + 0.2 * np.sin(phase(2 * g))) * np.sin(np.pi * u) ** 0.7 * 0.45 * k, 0.004, 0.02)
def pop(k=1.0): t = tt(0.09); return fades(np.sin(phase(np.geomspace(380, 1150, len(t)))) * np.exp(-t / 0.03) * k, 0.001, 0.02)

sfx = np.zeros((2, N)); R = rng(73)
def put(x, t, g_db=0.0, p=0.0, name=None):
    x = np.asarray(x, float); place(sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)
def bed(x, a, b, g_db, fin=0.15, fout=0.15, name=None):
    x = st(x)[:, : ns(fr(b) - fr(a))]; n = x.shape[1]; e = np.ones(n); fi, fo = min(ns(fin), n // 2), min(ns(fout), n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[n - fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
    if name: cue(fr(a), name)
D = lambda a, b: fr(b - a) + 0.5
L = {i: start(i) for i in range(1, 21)}
# ambience: high up there is more wind, on the square there are birds; all of it stops before the egg touches down
bed(0.6 * breeze(D(0, QUIET[0]), rng(3), 0.8, 0.25, 1100) + 0.4 * st(bird_chirps(D(0, QUIET[0]), rng(4), 0.35)), 0, QUIET[0], -27, 0.0, 0.5, "the tower: a light wind, birds")
bed(0.4 * breeze(D(L[16], TOTAL), rng(5), 0.6, 0.2, 900) + 0.6 * st(bird_chirps(D(L[16], TOTAL), rng(6), 0.4)), L[16], TOTAL, -28, 0.4, 0.0)
for a, b in [(0, 108), (L[20] + 4, TOTAL - 4)]:
    for i, f in enumerate(range(a + 6, b, 14)): put(snip(rng(20 + f), 0.9 if i % 2 else 1.0), fr(f), -15, 0.12, "snip, snip: scissors through cloth" if i == 0 else None)
for c in CUTS: put(whoosh(0.28, rng(c), 0.2, 400, 2000), fr(c) - 0.14, -28, 0.25 * ((c % 3) - 1))
put(whoosh(1.5, rng(31), 0.6, 250, 1500, tail=0.4), fr(SHOT["height"][0] + 4), -17, 0.0, "whoosh: the lens falls back from the tower")
put(whoosh(1.1, rng(32), 0.55, 300, 1900, tail=0.3), fr(SHOT["prize"][0]), -19, -0.15, "whoosh: down to the bread")
put(whoosh(1.3, rng(33), 0.6, 1700, 350, tail=0.3), fr(SHOT["champion"][0]), -18, 0.1, "whoosh: back up the tower")
put(glock(m2f(88), 0.35, R, 0.6), fr(at(4, "before") + 2), -19, 0.0, "ting: KC in the doorway")
for t0, vv in snare_roll(fr(L[5] - 3), fr(at(5, "over") - 7), 0.35, 0.85, rng(41)): put(snare(vv, rng(int(t0 * 1000)), 0.2) * 0.8, t0, -9, 0.1)
cue(fr(L[5] - 3), "drum roll"); put(bell(), fr(at(5, "over") - 7), -8, 0.0, "BONG: the clock strikes twelve")
put(whoosh(0.5, rng(42), 0.2, 500, 2200), fr(PIL["f0"] - 4), -14, -0.2, "over they go")
put(fall_whistle(fr(PIL["f1"] - PIL["f0"]) - 0.02, rng(43)), fr(PIL["f0"]), -19, -0.1, "wheeee: the pillow falls")
put(thump(rng(44), 90, 0.3, 0.8), fr(PIL["f1"]), -9); put(splat(rng(45)), fr(PIL["f1"]), -5, 0.0, "SPLAT"); put(whoosh(0.6, rng(46), 0.08, 1500, 5000, tail=0.5), fr(PIL["f1"]), -20, 0.0, "poof: feathers")
put(flutter(fr(WNG["f1"] - WNG["f0"] - 8), rng(47)), fr(WNG["f0"]), -17, -0.1, "flap flap: paper wings")
bed(water_bed(D(WNG["f1"] - 40, SHOT["wings"][1]), rng(48), 0.5, 0.8), WNG["f1"] - 40, SHOT["wings"][1], -24, 0.6, 0.05); put(splash_big(rng(49)), fr(WNG["f1"]), -9, -0.1, "SPLASH: straight into the fountain")
put(whoosh(0.45, rng(50), 0.25, 300, 1500), fr(SHT["f0"] - 2), -14); put(fwump(rng(51)), fr(SHT["f0"] + 8), -5, 0.1, "FWUMP: the giant sheet fills")
bed(0.7 * st(flag_flutter(D(SHT["f0"] + 20, SHT["f1"]), rng(52))) + 0.5 * breeze(D(SHT["f0"] + 20, SHT["f1"]), rng(53), 1.0, 0.4, 1400), SHT["f0"] + 20, SHT["f1"], -24, 0.4, 0.1)
for i, (f, s) in enumerate([[at(9, "spills") + 8, 0.3]] + FAR): put(whoosh(0.9, rng(60 + i), 0.45, 260 + 40 * i, 1700 + 350 * i, tail=0.4), fr(f) - 0.45, -15 + 1.3 * i, 0.55 * np.sign(s), "whoosh: the wind spills out, wider every time" if i == 0 else None); 
for i, (f, s) in enumerate(FAR): put(creak(0.4, rng(70 + i), 190, 260), fr(f) - 0.2, -25 + i, 0.4 * np.sign(s))
put(splat(rng(80), 1.0), fr(SHT["f1"]), -4, 0.0, "SPLAT: on the mayor's hat"); put(thump(rng(81), 130, 0.25, 0.7), fr(SHT["f1"]), -9)
for k in range(2): put(bubbles(0.2, rng(82 + k), 20, 300, 800, (0.01, 0.03)), fr(SHT["f1"] + 14 + 11 * k), -20)
put(pop(0.8), fr(at(13, "puffs") - 1), -13, 0.0, "pop: the little parachute opens"); put(fwump(rng(90), 0.6), fr(at(13, "puffs") - 3), -14)
put(air_whistle(fr(QUIET[0] - at(13, "wind")), rng(91)), fr(at(13, "wind") - 2), -21, 0.0, "a soft whistle: the wind goes out through the hole")
cue(fr(QUIET[0]), "silence: no music, no wind, no birds")
put(shell_crack(rng(100)), fr(at(15, "crack") + 1), -4, 0.0, "CRACK"); put(shell_crack(rng(101), 0.4), fr(at(15, "crack") + 15), -10)
for i, f in enumerate([L[17] + 1, at(17, "a") + 4, at(17, "tiny") + 2]): put(shell_crack(rng(102 + i), 0.5), fr(f), -11, 0.0, "tick, tick: the shell moves" if i == 0 else None)
put(pop(), fr(at(17, "beak") - 1), -8, 0.0, "pop: a beak")
for i, f in enumerate([at(17, "beak") + 7, at(17, "beak") + 13, at(17, "beak") + 27, at(17, "beak") + 32, L[18] + 24, L[18] + 30, end(18) + 3, end(18) + 8]): put(peep(rng(110 + i), 3200 + 150 * (i % 3)), fr(f), -13, -0.1, "peep peep" if i == 0 else None)
for i, f in enumerate([L[19] + 6, L[19] + 12, at(19, "chick") - 4, at(19, "chick") + 2, at(19, "slice") + 10]): put(peep(rng(120 + i), 3300 + 120 * (i % 3)), fr(f), -15, -0.2)
put(thump(rng(130), 260, 0.12, 0.5), fr(at(19, "first")), -16, 0.0, "the slice lands")
for i in range(3): put(clink(rng(131 + i), 1500, 0.03, 0.7), fr(at(19, "first") + 7 + 15 * i), -21, -0.1)

# ---------------------------------------------------------------- music, 116 bpm
BPM = 116; BEAT = 60 / BPM; mus = np.zeros((2, N + ns(4))); MR = rng(97)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
FAIR = dict(root=48, bass=[0, 7, 4, 7, 5, 12, 9, 5, 7, 14, 11, 7, 0, 7, 4, 7], stabs=[(0.5, [64, 67, 72]), (1.5, [64, 67, 72]), (2.5, [65, 69, 72]), (3.5, [65, 69, 72]), (4.5, [65, 67, 71]), (5.5, [65, 67, 71]), (6.5, [64, 67, 72]), (7.5, [64, 67, 72])],
            hook=[(0, 79), (0.5, 76), (1, 79), (1.5, 81), (2, 77), (3, 72), (3.5, 74), (4, 74), (4.5, 71), (5, 74), (5.5, 77), (6, 76), (6.75, 74), (7, 72)])
POMP = dict(root=43, bass=[0, 0, 7, 7, 0, 0, 7, 7, 5, 5, 0, 0, 2, 2, 7, 7], stabs=[(0.5, [67, 71, 74]), (1.5, [67, 71, 74]), (2.5, [67, 71, 74]), (3.5, [67, 71, 74]), (4.5, [67, 72, 76]), (5.5, [67, 71, 74]), (6.5, [66, 69, 72]), (7.5, [66, 69, 74])],
            hook=[(0, 74), (0.5, 74), (0.75, 74), (1, 79), (2, 83), (2.5, 81), (3, 79), (4, 84), (4.5, 83), (5, 79), (6, 81), (6.5, 78), (7, 74)])
def section(t0, t1, k, bass=True, chords=True, brushes=True, mel=None, vel=1.0):
    b = t0
    while b < t1 - 0.05:
        for i, s in enumerate(k["bass"]):
            x = b + i * BEAT / 2
            if bass and x < t1: mput(pluck(m2f(k["root"] - 12 + s), 0.7 * vel, MR, 0.4, 0.5), x, 1.0, -0.15)
        for off, notes in k["stabs"] if chords else []:
            if b + off * BEAT < t1:
                for nn in notes: mput(vibes(m2f(nn), 0.2 * vel, MR, 0.4, damp=0.14), b + off * BEAT, 1.0, 0.25)
        for j in range(8 if brushes else 0):
            if b + j * BEAT < t1: mput(brush(0.17 * vel * (1.2 if j % 2 else 0.8), MR, 0.3, swish=(j % 2 == 1)), b + j * BEAT, 1.0, 0.05)
        for off, nn in k["hook"] if mel else []:
            if b + off * BEAT < t1: mput(musicbox(m2f(nn), 0.3 * vel, MR, 1.0) if mel == "musicbox" else glock(m2f(nn), 0.2 * vel, MR, 0.8) if mel == "glock" else pluck(m2f(nn), 0.34 * vel, MR, 0.7, 0.85), b + off * BEAT, 1.0, 0.35)
        b += 8 * BEAT
def hit(t, notes=(60, 64, 67, 72), lo=36, g=1.0):
    mput(timpani(m2f(lo), 0.9 * g, MR, 1.8), t)
    for n in notes: mput(vibes(m2f(n), 0.45 * g, MR, 1.4), t, 1.0, 0.2)
S = lambda i: fr(L[i] - 3)
section(0.0, S(3), FAIR, mel="pluck", vel=0.85); hit(fr(SHOT["height"][0] + 40), g=0.5); cue(0, "music: the fair")
section(S(3), fr(L[5] - 4), POMP, mel="glock", vel=0.8); cue(S(3), "a puffed-up march: the champion")
hit(fr(at(5, "over") - 7), (55, 59, 62, 67), 31, 0.8)
section(fr(PIL["f0"]), fr(PIL["f1"]), FAIR, vel=0.7, mel=None); section(S(7), fr(WNG["f1"]), FAIR, bass=False, brushes=False, mel="musicbox", vel=0.75); cue(S(7), "music box waltzes with the paper wings")
hit(fr(PIL["f1"]), (55, 58, 61, 66), 31, 0.6); hit(fr(WNG["f1"]), (55, 58, 61, 66), 31, 0.5)
section(S(8), fr(at(9, "spills")), POMP, mel="glock", vel=0.75); cue(S(8), "the march again, proud")
# the see-saw: two chords that lean left and right with the egg, rising and faster as it swings wider
pts = [[at(9, "spills"), 0.1]] + FAR
for i, (f, s) in enumerate(pts):
    nxt = pts[i + 1][0] if i + 1 < len(pts) else SHT["f1"]; ch = ([55, 59, 62], [56, 60, 63])[i % 2]; up = i // 2 * 2 + i
    for n in ch: mput(vibes(m2f(n + up), 0.27 + 0.035 * i, MR, 1.2), fr(f), 1.0, 0.5 * np.sign(s))
    mput(timpani(m2f(31 + (i % 2)), 0.34 + 0.05 * i, MR, 1.0), fr(f)); m = 6
    for j in range(m): mput(pluck(m2f(67 + up + [0, 4, 7, 9, 7, 4][j]), 0.2 + 0.025 * i, MR, 0.35, 0.8), fr(f + (nxt - f) * j / m), 1.0, 0.5 * np.sign(s) * (1 - 2 * j / m))
cue(fr(pts[0][0]), "a see-saw that follows the egg, wider and faster")
hit(fr(SHT["f1"]), (54, 57, 60, 63), 30, 0.9); cue(fr(SHT["f1"]), "hit: on the mayor")
mput(vibes(m2f(67), 0.3, MR, 2.2), S(12) + 0.1); mput(vibes(m2f(71), 0.28, MR, 2.2), S(12) + 1.2); mput(vibes(m2f(74), 0.3, MR, 2.4), fr(at(12, "opens")))
# the calm one: a music box stepping down with the egg, slower and slower, then nothing
t, i, seq = fr(LIT["f0"]), 0, [88, 84, 79, 86, 83, 79, 84, 81, 76, 83, 79, 74, 81, 77, 72, 79, 76, 72, 77, 74, 67, 76, 72, 67]
while t < fr(QUIET[0]) - 0.1:
    mput(musicbox(m2f(seq[i % len(seq)]), 0.42, MR, 1.5), t, 1.0, 0.2 * (1 if i % 2 else -1))
    if i % 6 == 0: mput(vibes(m2f([60, 59, 57, 55][(i // 6) % 4]), 0.32, MR, 2.4), t, 1.0, -0.2)
    t += BEAT / 2 * (1 + 0.02 * i); i += 1
cue(fr(LIT["f0"]), "a music box steps down with the egg")
for k, n in enumerate([67, 66, 65, 64]): mput(pluck(m2f(n - 7), 0.5, MR, 0.6, 0.4), S(16) + 0.1 + k * 0.24, 1.0, -0.1)
hit(fr(at(16, "ha") - 2), (55, 59, 62, 67), 31, 0.6); hit(fr(at(16, "broken") - 1), (55, 59, 62, 67), 31, 0.6)
for k in range(5): mput(pluck(m2f(60 + [0, 2, 4, 5, 7][k]), 0.45, MR, 0.3, 0.6), fr(L[17] + (at(17, "beak") - L[17]) * k / 5), 1.0, 0.1)
hit(fr(at(17, "beak") - 1), (64, 67, 72, 76), 36, 0.6)
for k, n in enumerate([84, 88, 91, 96]): mput(glock(m2f(n), 0.4, MR, 1.0), fr(at(17, "beak")) + 0.07 * k, 1.0, 0.2)
section(S(18), S(19) - 0.05, FAIR, chords=False, brushes=False, vel=0.55)
section(S(19), S(20), FAIR, mel="glock", vel=0.9); cue(S(19), "the fair tune in full: he wins")
section(S(20), DUR, POMP, mel="pluck", vel=0.8); cue(S(20), "the march, now with scissors, into the loop")
for k, n in enumerate([74, 76, 77]): mput(glock(m2f(n + 12), 0.45, MR, 0.6), DUR - (3 - k) * BEAT / 2, 1.0, 0.3)
mus = mus[:, :N]; ir = make_ir(0.9, 3); mus = 0.82 * mus + 0.18 * convolve_st(mus, ir)[:, :N]
q = np.ones(N); a, b = ns(fr(QUIET[0])), ns(fr(QUIET[1])); q[a:b] = np.maximum(0, 1 - np.arange(b - a) / ns(0.45)); mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"hole", "parachute", "drop", "whole", "bread", "bedsheet", "howls", "broke", "drums", "pillow", "splat", "wings", "fountain", "sheet", "wind", "spills", "side", "swings", "other", "back", "wider", "mayor", "left", "hand", "puffs", "whistles", "through", "straight", "string", "stones", "sound", "crack", "groans", "broken", "beak", "count", "slice", "scissors"}
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
    if norm(w["w"]) in KEYW: deep[ns(max(0, w["s"] - 0.12)):ns(min(DUR, w["e"] + 0.05))] = 1
sm = lambda x, d: np.convolve(x, np.ones(ns(d)) / ns(d), "same"); key, deep = sm(key, 0.12), sm(deep, 0.1)
mus *= dbg(-5.0 * key - 5.0 * deep)[None, :]; sfx *= dbg(-3.0 * key - 4.0 * deep)[None, :]
vl = integrated(voice); mus *= dbg((vl - 10.0) - integrated(mus)); sfx *= dbg((vl - 9.5) - integrated(sfx))
mix = voice + mus + sfx; tail = ns(0.006); mix[:, N - tail:] *= np.linspace(1, 0.4, tail)[None, :]
g = dbg(-14.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); gain = np.minimum(1, dbg(-1.2) / np.maximum(np.abs(up).max(0), 1e-9)); gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004)); mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# Why He Cut a Hole in His Parachute - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 21): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
