# Sound for "Why She Buttered the King's Windows": the owner's voice take (Mike), an original score and synthesized SFX.
# Two tunes on one grid: her tiptoe in D (music box, plucks) and the king's fat march in D minor (tubas, timpani). Each order is his, each answer hers; at the gold hers gets his whole band, and his ends on a tiny fife.
# The clue by ear: his chair clinks when he bounces. An arrow is a finger squeaking on glass. No synthesized voices or laughs.
# Times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`). Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py
import os, sys, json
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, m2f, musicbox, cymbal, brass, pad, snare, fife, whistle
from sfx_gen import whoosh, breeze, clink, bird_chirps, crickets, rattle, hammer_hit, creak, wood_crack, boot, timber_tear, stroll_step, bubbles, splash_big, water_bed

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 28)}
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
def rustle(dur, r, k=1.0, lo=1500, hi=7500):
    t = tt(dur); n = len(t); return fades(bp(r.standard_normal(n), lo, hi) * np.maximum(0, smooth_noise(n, r, 22)) ** 1.5 * np.sin(np.pi * t / dur) ** 0.5 * 0.8 * k, 0.02, 0.08)
def rip(dur, r, k=1.0):
    t = tt(dur); n = len(t); g = 0.5 + 0.5 * signal.sawtooth(phase(np.geomspace(70, 150, n))); return fades(bp(r.standard_normal(n), 1200, 7000) * g * (0.5 + 0.5 * t / dur) * 0.8 * k, 0.005, 0.03)
def pop(k=1.0): t = tt(0.09); return fades(np.sin(phase(np.geomspace(380, 1150, len(t)))) * np.exp(-t / 0.03) * k, 0.001, 0.02)
def bonk(r, k=1.0):  # a hollow, comic knock: two wooden tones that drop, no crunch
    t = tt(0.3); y = np.sin(phase(np.geomspace(560, 330, len(t)))) * np.exp(-t / 0.055) + 0.6 * np.sin(phase(np.geomspace(1240, 820, len(t)))) * np.exp(-t / 0.03); addm(y, 0.5 * bp(r.standard_normal(ns(0.03)), 700, 3000), 0); return fades(y * k, 0.001, 0.05)
def boom(r, f=38, dur=1.6, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 2.4, f, len(t)))) * np.exp(-t / 0.42) + 0.7 * lp(r.standard_normal(len(t)), 320) * np.exp(-t / 0.3)) * k, 0.001, 0.2)
def knock(r, k=1.0, f=210):  # knuckles or iron on a hollow wooden box
    t = tt(0.5); y = np.sin(phase(np.geomspace(f * 1.12, f, len(t)))) * np.exp(-t / 0.07) + 0.6 * np.sin(phase(np.geomspace(f * 2.5, f * 2.4, len(t)))) * np.exp(-t / 0.035) + 0.35 * np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t / 0.14); addm(y, 0.6 * bp(r.standard_normal(ns(0.02)), 800, 5000), 0); return fades(y * k, 0.001, 0.08)
sfx = np.zeros((2, N)); room = np.zeros((2, N)); hall = make_ir(1.7, 11)
def put(x, t, g_db=0.0, p=0.0, name=None, wet=False):
    x = np.asarray(x, float); place(room if wet else sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)
def bed(x, a, b, g_db, fin=0.15, fout=0.15, name=None):
    x = st(x)[:, : ns(fr(b) - fr(a))]; n = x.shape[1]; e = np.ones(n); fi, fo = min(ns(fin), n // 2), min(ns(fout), n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[n - fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
    if name: cue(fr(a), name)
D = lambda a, b: fr(b - a) + 0.5
day = lambda a, b, s: 0.4 * breeze(D(a, b), rng(s), 0.6, 0.2, 1000) + 0.5 * st(bird_chirps(D(a, b), rng(s + 1), 0.35)); dusk = lambda a, b, s: 0.5 * breeze(D(a, b), rng(s), 0.7, 0.25, 900) + 0.3 * st(crickets(D(a, b), rng(s + 1), 3))


# ---- beds
def grains(dur, r, per_s, lo, hi, amp=1.0):  # a great many tiny ticks: fire, sand, grit
    n = ns(dur); x = np.zeros(n); k = int(per_s * dur); x[r.integers(0, n, k)] = r.standard_normal(k); return bp(x, lo, hi) * 6 * amp
sh = lambda i: SHOT[i][0]
X = CJ

# ---- beds: a palace room with candles, night outside, winter wind
def roomy(a, b, s, g=-27): bed(st(lp(rng(s).standard_normal(ns(D(a, b))), 200)) + 0.5 * st(grains(D(a, b), rng(s + 1), 12, 900, 5000)), a, b, g, 0.05, 0.05)
def wind(a, b, s, g=-23, k=1.0): bed(k * breeze(D(a, b), rng(s), 0.9, 0.4, 700), a, b, g, 0.05, 0.05)
def night(a, b, s, g=-23): bed(0.6 * breeze(D(a, b), rng(s), 0.6, 0.2, 800) + 0.5 * st(crickets(D(a, b), rng(s + 1), 3)), a, b, g, 0.05, 0.05)
def crowd(a, b, s, g=-20, per=26):  # many feet, cloth and cutlery; no voices
    q = rng(s); x = np.zeros(ns(D(a, b))); n = int(per * D(a, b)); [addm(x, boot(rng(int(q.integers(1, 99999))), 0.5) * (0.25 + 0.6 * q.random()), q.random() * (D(a, b) - 0.2)) for _ in range(n)]; bed(st(x) + 0.3 * st(rustle(D(a, b), rng(s + 1), 1.0, 500, 3500)), a, b, g, 0.15, 0.15)
night(0, sh("hook~king") + 8, 3); roomy(sh("hook~king") + 4, sh("wipe"), 5); night(sh("wipe"), sh("village"), 7); bed(day(sh("village"), sh("knows"), 9), sh("village"), sh("knows"), -24, 0.05, 0.05); night(sh("knows"), sh("word"), 11); roomy(sh("word"), sh("next"), 12); night(sh("next"), sh("lock"), 14); roomy(sh("lock"), sh("butter"), 13); bed(st(bubbles(D(sh("butter"), sh("order")), rng(15), 18, 300, 1500)), sh("butter"), sh("order"), -24, 0.05, 0.05, "the kettle (the clue)"); roomy(sh("order"), sh("snow"), 17); night(sh("snow"), sh("snow") + 20, 19)
wind(sh("snow"), sh("feast"), 21, -17); crowd(X["enter"], sh("beds"), 23, -17); roomy(sh("beds"), sh("tea"), 25); roomy(sh("tea"), sh("patch"), 27); wind(sh("cups~cold"), sh("patch"), 29, -24); wind(sh("patch"), sh("heads"), 31, -17); roomy(sh("heads"), sh("cleaner"), 33); bed(day(sh("cleaner"), sh("mirror"), 35), sh("cleaner"), sh("mirror"), -22, 0.05, 0.05); bed(0.7 * st(hp(rng(37).standard_normal(ns(D(sh("mirror"), sh("loop")))), 2500)) + st(water_bed(D(sh("mirror"), sh("loop")), rng(38), 1.0, 1.2)), sh("mirror"), sh("loop"), -21, 0.1, 0.1, "the shower"); night(sh("loop"), TOTAL, 39)
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -31, 0.25 * ((c % 3) - 1))
# ---- the sounds of this story
def squeak(dur, r, f0=900, f1=1400, k=1.0):  # a finger on glass: a tone that catches and lets go
    t = tt(dur); n = len(t); f = np.geomspace(f0, f1, n) * (1 + 0.02 * smooth_noise(n, r, 18)); grip = 0.35 + 0.65 * np.maximum(0, np.sin(phase(np.full(n, 23.0) * (1 + 0.3 * smooth_noise(n, r, 6))))) ** 0.6; y = np.sin(phase(f)) + 0.45 * np.sin(phase(2.01 * f)) + 0.2 * np.sin(phase(3.03 * f)); return fades((0.5 * y * grip + 0.25 * bp(r.standard_normal(n), 1500, 6000) * grip) * 0.6 * k, 0.03, 0.06)
def smear(dur, r, k=1.0):  # butter: soft, thick, wet
    t = tt(dur); n = len(t); return fades((bp(r.standard_normal(n), 250, 1700) * (0.5 + 0.5 * np.maximum(0, smooth_noise(n, r, 14))) + 0.5 * lp(r.standard_normal(n), 300)) * k, 0.05, 0.1)
def wipe(a, b, s, g, name=None, every=7):  # the cloth: strokes to and fro, each with a small squeak at its end
    f, i = a, 0
    while f < b: put(bp(rng(s + i).standard_normal(ns(fr(every) * 0.9)), 700, 4200) * np.sin(np.pi * np.linspace(0, 1, ns(fr(every) * 0.9))) ** 0.8 * 0.7, fr(f), g, 0.3 * (-1) ** i, name if i == 0 else None); put(squeak(0.09, rng(s + 50 + i), 1500 + 200 * (i % 3), 2100, 0.7), fr(f + every - 3), g - 2, 0.3 * (-1) ** i); f += every; i += 1
def coin(r, k=1.0): return clink(r, 2300 + 900 * r.random(), 0.3, 1.0) * k
def purse(f, s, g, n=7, name=None): [put(coin(rng(s + i), 0.9), fr(f) + 0.035 * i + 0.02 * rng(s + i).random(), g - 0.8 * i, 0.15 * (-1) ** i, name if i == 0 else None) for i in range(n)]
def ting(t, g=-14, n=(98, 105)): [put(glock(m2f(x), 0.5, rng(int(t * 977) + x), 1.1), t + 0.05 * i, g - 3 * i, 0.15 * i) for i, x in enumerate(n)]
def frosty(f0, dur, s, g, name=None): put(fades(st(hp(grains(dur, rng(s), 120, 3000, 9000), 2500)) * np.linspace(0.2, 1, ns(dur))[None, :], 0.05, 0.1), fr(f0), g, 0.0, name)
def white(f0, s, p, note, name=None):  # a pane goes white: a breath and a glass note
    t = tt(0.9); put(fades(bp(rng(s).standard_normal(len(t)), 700, 5200) * np.sin(np.pi * np.minimum(1, t / 0.9)) ** 1.3 * 0.5, 0.05, 0.2), fr(f0), -11, p, name); put(fades(np.sin(2 * np.pi * m2f(note) * t) * (1 - np.exp(-t / 0.12)) * np.exp(-t / 0.5) * 0.6, 0.02, 0.1), fr(f0) + 0.05, -14, p, None, wet=True)
# 1-3 butter on the window, and off again
put(smear(2.1, rng(50), 1.2), 0.0, -9, 0.1, "butter on glass"); put(squeak(0.5, rng(51), 700, 980, 0.7), 0.35, -18, 0.1); put(squeak(0.45, rng(52), 760, 1100, 0.7), 1.35, -18, 0.2); put(whoosh(0.5, rng(53), 0.5, 250, 2200), fr(sh("hook~king")) - 0.02, -12, 0.0, "past her, into his face")
put(thump(rng(54), 80, 0.3, 1.2), fr(X["pound"]), -7, 0.1, "his fist on the chair")
for i, f in enumerate(X["clink"]): purse(f + 4, 60 + 10 * i, -12 if i != 3 else -15, 6, "the chair clinks (the clue)")
wipe(X["wipe1"]["a"] + 3, X["wipe1"]["b"] - 2, 110, -11, "her cloth"); ting(fr(X["wipe1"]["b"] + 4), -10); cue(fr(X["wipe1"]["b"] + 4), "clean")
# 4-6 the village; her eyes; the next window
put(creak(0.4, rng(130), 70, 120), fr(X["shake"]["a"]), -12, 0.0, "the chest is turned over"); [put(rattle(0.13, rng(1300 + i), 26), fr(X["shake"]["a"] + 9 + 5 * i), -13, 0.2 * (-1) ** i, "they shake it" if i == 0 else None) for i in range(4)]; put(rustle(0.5, rng(1306), 0.7, 2500, 9000), fr(X["shake"]["a"] + 12), -20, 0.2, "a moth"); put(clink(rng(131), 1250, 0.16, 0.9), fr(X["button"] + 9), -10, 0.0, "one button"); put(whoosh(0.9, rng(132), 0.6, 200, 2400), fr(sh("knows")) - 0.5, -11, 0.0, "up to the lit window and through it"); put(coin(rng(1310), 1.1), fr(X["coin"]), -10, 0.25, "the king tosses a gold coin"); put(coin(rng(1311), 0.9), fr(X["coin"] + 15), -12, 0.25, "and catches it"); put(whoosh(0.18, rng(1312), 0.5, 400, 2600), fr(X["cross"]) - 0.02, -12); [put(clink(rng(1313 + i), q, 0.7, 1.0), fr(X["cross"] + 3) + 0.012 * i, -6 - 2 * i, 0.15 * (-1) ** i, "two halberds cross in front of her" if i == 0 else None, True) for i, q in enumerate((1450, 2210, 3170))]; put(hammer_hit(rng(1318), 0.5), fr(X["cross"] + 3), -11); put(boot(rng(1319), 0.8), fr(X["cross"] + 5), -14, -0.3, "she starts back")
put(whoosh(1.0, rng(135), 0.5, 200, 1200), fr(sh("next")), -16, -0.1, "along the wall"); put(smear(1.3, rng(136), 1.1), fr(at(6, 1)), -10, 0.0, "butter again"); put(squeak(0.5, rng(137), 720, 1050, 0.7), fr(at(6, 2)), -18, 0.1)
# 7-8 lock, cap, guard
for i, f in enumerate(X["throws"]): put(whoosh(0.16, rng(1400 + i), 0.5, 250, 1500), fr(f - 1), -14, 0.1); put(thump(rng(1410 + i), 95 + 8 * i, 0.16, 1.0), fr(f + 6), -8, 0.3, "butter, block after block" if i == 0 else None); put(smear(0.12, rng(1420 + i), 1.0), fr(f + 6), -13, 0.3)
put(creak(0.16, rng(1430), 120, 260), fr(X["slam"] - 5), -13, 0.3); put(boom(rng(1431), 70, 0.5, 1.0), fr(X["slam"]), -5, 0.3, "the iron door slams", wet=True); put(rattle(0.35, rng(1432), 30), fr(X["slam"]) + 0.01, -12, 0.3); put(hammer_hit(rng(140), 0.5), fr(X["snap"]), -9, 0.3, "the padlock snaps shut"); put(rustle(0.25, rng(142), 1.3, 900, 5000), fr(X["capup"]), -12, 0.0, "up goes the cap"); put(pop(1.0), fr(X["capup"] + 4), -11, 0.0); ting(fr(X["capup"] + 7), -14, (91, 98)); put(thump(rng(143), 75, 0.3, 1.2), fr(at(8, 2)), -10)
for i in range(6): put(boot(rng(1440 + i), 1.0), fr(X["march"] + 2.4 * i), -11 + (i % 2), 0.5 - 0.15 * i, "three guards march in" if i == 0 else None)
put(boom(rng(1450), 62, 0.5, 1.0), fr(X["plant"]), -5, 0.0, "three halberds on stone", wet=True); [put(clink(rng(1451 + i), 1700 + 330 * i, 0.3, 0.7), fr(X["plant"]) + 0.015 * i, -14, 0.4 * (i - 1)) for i in range(3)]
[put(rustle(0.12, rng(1460 + i), 1.0, 1500, 7000), fr(X["grab"] - 3 + 4 * i), -13, 0.5 - 0.5 * i, "three hands, three slices" if i == 0 else None) for i in range(3)]; put(fades(bp(rng(1470).standard_normal(ns(0.16)), 1400, 7500) * np.exp(-tt(0.16) / 0.045), 0.001, 0.03), fr(X["bite"]), -6, 0.0, "one crunch, all together")
f, i = X["bite"] + 7, 0
while f < sh("snow") - 1: put(fades(bp(rng(146 + i).standard_normal(ns(0.09)), 500, 3200) * np.exp(-tt(0.09) / 0.03), 0.002, 0.02), fr(f), -13, 0.3 * (-1) ** i, "they chew" if i == 0 else None); f += 5.5; i += 1
put(smear(0.5, rng(156), 0.9), fr(at(8, 6)), -15, 0.0, "and behind them she butters on")
# 9 a whole autumn along the wall
put(whoosh(2.0, rng(160), 0.5, 180, 1100), fr(X["walk"]["a"]), -14, 0.0, "window after window"); put(smear(0.5, rng(161), 1.0), fr(at(9)), -13); wipe(at(9, 4) - 6, at(9, 4) + 10, 162, -14); put(smear(0.45, rng(166), 1.0), fr(at(9, 6)), -14); wipe(at(9, 8), at(9, 10), 168, -14)
for i, f in enumerate([at(9, 11) + 5 * k for k in range(5)]): put(glock(m2f(86 + [0, 3, 5, 8, 12][i]), 0.4, rng(172 + i), 1.0), fr(f) + 0.15, -14, 0.4 - 0.2 * i, "every pane is clean" if i == 0 else None)
# 10-11 the feast
put(timber_tear(rng(180), 0.5) * 0.3, fr(X["enter"]), -18, 0.0); put(creak(0.35, rng(181), 50, 90), fr(X["enter"]), -11, 0.0, "the big doors"); put(boom(rng(1800), 52, 0.8, 1.0), fr(X["doors"] + 7), -6, 0.0, "fly open", wet=True); put(whoosh(1.1, rng(1801), 0.5, 250, 2200), fr(X["doors"]), -12, 0.0, "and the winter comes in with them"); [put(clink(rng(183 + i), 1500 + 170 * (i % 4), 0.25, 0.8), fr(at(10, 3)) + 0.19 * i, -20, 0.5 * (-1) ** i, "cups" if i == 0 else None) for i in range(8)]; [put(coin(rng(1900 + i), 0.8), fr(at(11, 1) + 4 * i) + 0.02 * (i % 3), -13 - (i % 3), 0.4, "his keys jingle" if i == 0 else None) for i in range(8)]; put(whoosh(0.5, rng(190), 0.6, 300, 2600), fr(X["keys"]), -9, 0.1, "he throws them his keys"); [put(coin(rng(1910 + i), 0.9), fr(X["keys"]) + 0.07 * i, -12 - 0.8 * i, 0.1 * i) for i in range(7)]
# 12 they search
put(whoosh(0.5, rng(200), 0.55, 250, 3200), fr(sh("beds")) - 0.24, -9, 0.4, "the lens is thrown after them"); put(whoosh(0.32, rng(201), 0.5, 200, 1400), fr(X["flip"]), -10, 0.0, "up goes the mattress"); put(thump(rng(202), 70, 0.35, 1.2), fr(X["flip"] + 9), -7); put(rustle(0.5, rng(203), 1.2, 1500, 8000), fr(X["flip"] + 8), -14); put(whoosh(0.4, rng(204), 0.5, 250, 2200), fr(sh("beds~barrels")), -13, 0.2); put(creak(0.2, rng(205), 120, 220), fr(X["lid"]), -12, 0.0, "the lid"); put(knock(rng(206), 1.0, 190), fr(X["popkc"]), -9); put(fades(bp(rng(207).standard_normal(ns(0.28)), 900, 3600) * np.linspace(0.2, 1, ns(0.28)), 0.03, 0.03), fr(X["popkc"] + 8), -14, 0.0, "somebody sips his chai"); put(whoosh(0.4, rng(208), 0.5, 250, 2200), fr(sh("beds~chimney")), -13, 0.2)
[put(knock(rng(209 + i), 0.6, 300 + 40 * i), fr(X["upch"] + 3 + 5 * i), -14, 0.1 * (-1) ** i, "feet in the chimney" if i == 0 else None) for i in range(4)]; put(st(grains(0.9, rng(215), 150, 500, 4200)), fr(X["dropch"] - 4), -12, 0.0, "soot"); put(whoosh(0.28, rng(216), 0.8, 200, 1400), fr(X["dropch"]), -12); put(boom(rng(217), 55, 0.6, 1.0), fr(X["dropch"] + 7), -6, 0.0, "and the man")
# 13-14 tea
put(clink(rng(220), 1900, 0.35, 0.8), fr(at(13)), -13, 0.0, "the teapot"); put(st(bubbles(1.0, rng(221), 26, 500, 2400)), fr(at(14)) - 0.1, -12, 0.1, "she pours"); q = rng(222); f = at(14)
while f < at(14, 4): put(clink(q, 1500 + 900 * q.random(), 0.22, 0.8), fr(f), -14, 0.8 * (q.random() - 0.5), "two hundred cups" if f == at(14) else None); f += 2.1 + 2.0 * q.random()
frosty(at(14, 4) - 2, 1.5, 224, -13, "ice on the glass"); put(whoosh(0.7, rng(225), 0.5, 200, 1300), fr(sh("cups~cold")), -17)
# 15 one by one
for i, (f, p, n) in enumerate([(X["fog"]["left"], -0.5, 74), (X["fog"]["right"], 0.5, 77), (X["fog"]["round"], 0.0, 81)]): white(f, 230 + i, p, n, ("the left window goes white", "the right one", "the round one")[i])
# 16-17 something draws itself
dl, dr_, do_ = X["draw"]["left"], X["draw"]["right"], X["draw"]["round"]; L1 = fr(dl[1] - dl[0]); put(squeak(L1 * 0.6, rng(240), 620, 820, 1.2), fr(dl[0]), -9, -0.2, "a finger on glass, and nobody there", wet=True); put(squeak(L1 * 0.18, rng(241), 1000, 800, 1.2), fr(dl[0]) + 0.62 * L1, -9, -0.1, None, wet=True); put(squeak(L1 * 0.18, rng(242), 1100, 850, 1.2), fr(dl[0]) + 0.82 * L1, -9, -0.1, None, wet=True)
put(squeak(0.3, rng(243), 700, 980, 1.2), fr(dr_[0]), -9, 0.4, "another", wet=True); put(squeak(0.1, rng(244), 1150, 900, 1.1), fr(dr_[0]) + 0.33, -10, 0.4, None, wet=True); put(whoosh(0.6, rng(245), 0.5, 200, 1600), fr(sh("all")), -13, 0.0, "back: all of them")
for i in range(6): put(squeak(0.22, rng(246 + i), 760 + 60 * i, 1150 + 70 * i, 1.0), fr(X["draw"]["side"][0]) + 0.06 * i, -14, 0.8 * (-1) ** i, "every pane in the hall" if i == 0 else None, wet=True)
put(boom(rng(253), 44, 1.1, 1.0), fr(at(17, 7)), -7, 0.0, "all at his chair", wet=True)
# 18 wipe it off, once more
put(thump(rng(260), 80, 0.3, 1.1), fr(at(18, 2)), -9); wipe(X["wipe2"]["a"], X["wipe2"]["b"], 261, -10, "the cloth opens a hole in the white", 5); white(X["wipe2"]["back"] - 2, 270, 0.0, 79, "the white closes"); put(squeak(0.4, rng(271), 640, 900, 1.2), fr(X["wipe2"]["back"]), -10, 0.1, "and the arrow is back", wet=True)
# 19 the reason
put(whoosh(0.6, rng(280), 0.6, 300, 2600), fr(sh("patch~grease")), -15); n_ = ns(fr(X["macro"]["off"] - X["macro"]["rag"])); put(fades(bp(rng(281).standard_normal(n_), 400, 2600) * np.sin(np.pi * np.linspace(0, 1, n_)) ** 0.6 * 0.9, 0.05, 0.05), fr(X["macro"]["rag"]), -9, 0.0, "the cloth, very close"); ting(fr(at(19, 7)), -13, (93, 100)); frosty(X["macro"]["drops"], 1.6, 283, -10, "fine drops, everywhere but there")
# 20-22 every head
put(rustle(0.7, rng(290), 1.8, 400, 3800), fr(X["turn"]), -7, 0.0, "two hundred heads turn"); [put(boot(rng(291 + i), 0.7), fr(X["turn"] + 3 * i), -15, 0.5 * (-1) ** i) for i in range(4)]; ting(fr(X["glint"]), -11, (103, 110)); cue(fr(X["glint"]), "a coin in the seam"); purse(at(20, 9), 300, -16, 4); put(creak(0.4, rng(310), 80, 120), fr(at(21, 1)), -13, 0.0, "he shifts on his seat"); purse(at(21, 4), 312, -16, 4); put(boot(rng(318), 0.9), fr(sh("please")), -11, 0.0, "she steps up")
# 23 gold
bu = fr(X["burst"]); put(creak(0.3, rng(320), 90, 190), bu - 0.34, -10, 0.0, "the seat gives way"); put(wood_crack(rng(321)), bu, -5, 0.0, "crack", wet=True); put(boom(rng(322), 46, 1.2, 1.2), bu, -5, 0.0, None, wet=True); q = rng(323); d = 0.03; k = 0
while bu + d < fr(sh("cleaner")) + 0.05: put(coin(q, 0.6 + 0.5 * q.random()), bu + d, -7 - 2.5 * q.random(), 1.2 * (q.random() - 0.5), "gold, gold, gold" if k == 0 else None); d += 0.014 + 0.016 * q.random() + 0.012 * max(0, d - 1.2); k += 1
put(st(hp(grains(1.9, rng(324), 420, 2500, 9000), 1800)), bu + 0.1, -13); put(thump(rng(325), 65, 0.3, 1.1), bu + 0.75, -10, 0.3, "the cushion lands")
# 24-25 a winter morning
wipe(at(24) - 1, at(24, 5) + 8, 330, -11, "his cloth", 8); [put(hiss_, fr(X["breath"]) - 0.05, -11, 0.1, "she breathes on the pane") for hiss_ in [fades(bp(rng(340).standard_normal(ns(0.6)), 600, 3600) * np.sin(np.pi * np.linspace(0, 1, ns(0.6))) ** 1.2 * 0.8, 0.05, 0.1)]]; put(squeak(0.3, rng(341), 1100, 1700, 0.9), fr(X["smile"]), -12, 0.1, "a smiley"); ting(fr(X["smile"] + 12), -10, (96, 103))
# 26-27 your own mirror; round again
white(X["mist"], 350, 0.0, 84, "a mirror goes white"); put(squeak(0.3, rng(351), 1000, 1500, 0.9), fr(X["grin"] + 3), -12, 0.0, "the same smile"); put(whoosh(0.8, rng(352), 0.5, 200, 2400), fr(sh("loop")) - 0.4, -11, 0.0, "into the white and out of the king's window"); put(smear(DUR - fr(sh("loop")) - 0.25, rng(353), 1.2), fr(sh("loop")) + 0.25, -9, 0.1, "butter on glass")
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
# her tune: a tiptoe in D, four bars of 2/4, 32 sixteenths; his: a fat march in D minor on the same grid
E = 0.118
HERS = [(0, 74, 2), (2, 78, 2), (4, 81, 3), (7, 79, 1), (8, 78, 2), (10, 76, 2), (12, 74, 4), (16, 76, 2), (18, 79, 2), (20, 83, 3), (23, 81, 1), (24, 79, 2), (26, 76, 2), (28, 78, 1), (29, 76, 1), (30, 73, 2)]
HCH = [(50, (62, 66, 69)), (50, (62, 66, 69)), (43, (62, 67, 71)), (45, (61, 64, 67))]
HIS = [(0, 38, 3), (4, 38, 1), (5, 38, 1), (6, 41, 2), (8, 45, 3), (12, 43, 2), (14, 41, 2), (16, 40, 3), (20, 37, 2), (22, 40, 2), (24, 38, 3), (28, 33, 2), (30, 36, 2)]
HISC = [(62, 65, 69), (62, 65, 69), (61, 64, 67), (62, 65, 69)]
def snd(inst, n, d, k):
    if inst == "pluck": return pluck(m2f(n), 0.6 * k, MR, 0.6, 0.55)
    if inst == "box": return musicbox(m2f(n + 12), 0.42 * k, MR, 1.3)
    if inst == "glock": return glock(m2f(n + 12), 0.28 * k, MR, 0.8)
    if inst == "vibes": return vibes(m2f(n), 0.36 * k, MR, 1.1)
    if inst == "fife": return fife(m2f(n + 12), max(0.09, d * 0.85), 0.28 * k, MR)
    return brass(m2f(n), max(0.1, d * 0.75), 0.6 * k, MR)
def hers(t0, t1, insts, k=1.0, e=E, first=0, up=0, bass="pluck"):
    i = first
    while t0 + (i - first) * e < t1 - 0.04:
        t, b = t0 + (i - first) * e, i % 32
        for bb, n, d in HERS:
            if bb == b: [mput(snd(j, n + up, d * e, k * g), t, 1.0, 0.12) for j, g in insts]
        r, ch = HCH[b // 8]
        if b % 8 == 0: mput(snd(bass, r + up, 2 * e, 0.9 * k), t, 1.0, -0.12)
        if b % 4 == 2: [mput(pluck(m2f(c + up), 0.19 * k, MR, 0.3), t, 1.0, 0.22) for c in ch]
        i += 1
def his(t0, t1, k=1.0, lay=0, e=E, first=0):
    i = first
    while t0 + (i - first) * e < t1 - 0.05:
        t, b = t0 + (i - first) * e, i % 32
        for bb, n, d in HIS:
            if bb == b: mput(brass(m2f(n), max(0.09, d * e * 0.8), 0.75 * k, MR), t, 1.0, -0.1); (mput(brass(m2f(n + 12), max(0.09, d * e * 0.7), 0.4 * k, MR), t, 1.0, 0.1) if lay else None)
        if b % 4 == 2: [mput(pluck(m2f(c), 0.24 * k, MR, 0.25), t, 1.0, 0.25) for c in HISC[b // 8]]
        if b % 8 == 0: mput(timpani(m2f(38), 0.45 * k, MR, 0.6), t, 0.9)
        if lay and b % 4 == 0: mput(snare(0.2 * k, MR), t + 2 * e, 0.6, 0.2)
        i += 1
def hit(t, notes, k=1.0, lo=26): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
def fan(t, notes, k=0.8, gap=0.12): [mput(brass(m2f(n), gap * 0.85 if i < len(notes) - 1 else 0.45, k, MR), t + gap * i, 0.95, -0.1) for i, n in enumerate(notes)]
def chord(t, dur, notes, k=0.6): mput(pad([m2f(n) for n in notes], dur, k, MR, 0.15, 0.35), t, 1.0)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
BOX = (("box", 1.0), ("pluck", 0.7))
# 1-3 her tiptoe; his two words; her tiptoe goes on as if nothing had happened
hers(0.0, fr(at(2)) - 0.06, BOX, 1.05); cue(0.0, "music: her tiptoe"); fan(fr(at(2)), (50, 53, 57, 62), 0.85, 0.11); hit(fr(at(2, 2)), (50, 53, 57), 0.9); hit(fr(at(2, 4)), (49, 52, 58), 0.8); stop(at(2, 4) + 9, at(3) - 1); hers(fr(at(3)), fr(at(4) - 3), BOX, 1.0); cue(fr(at(3)), "her tiptoe goes on")
# 4-6 the village in minor; her word, his word
chord(fr(at(4)), fr(at(4, 7) - at(4)) + 0.3, (38, 50, 57, 62, 65), 0.75); [mput(vibes(m2f(n), 0.38, MR, 1.2), fr(at(4, x)), 1.0) for n, x in ((74, 0), (72, 2), (69, 5))]; hers(fr(at(4, 7)), fr(at(5) - 2), (("box", 0.7),), 0.7, 0.15); mput(musicbox(m2f(93), 0.5, MR, 1.2), fr(at(5, 1)), 1.0, 0.1); fan(fr(at(5, 3)), (38, 33, 26), 0.95, 0.2); cue(fr(at(5, 1)), "her word: one small note; his: the whole tuba"); [mput(pluck(m2f(n), 0.6, MR, 0.5, 0.3), fr(at(5, x)), 1.0) for n, x in ((45, 5), (38, 6))]; stop(at(5, 6) + 8, at(6) - 2); hers(fr(at(6) - 1), fr(at(7) - 3), BOX, 1.0)
# 7-8 two orders, two answers
his(fr(at(7) - 2), fr(at(7, 4)) - 0.08, 1.0, 1); hers(fr(at(7, 4)), fr(at(8) - 2), (("box", 1.0), ("glock", 0.8)), 1.0); his(fr(at(8) - 2), fr(at(8, 3)) - 0.06, 1.1, 1); hers(fr(at(8, 3)), fr(at(9) - 2), (("brass", 0.6), ("box", 0.8)), 0.95, E, 0, 0); cue(fr(at(8, 3)), "her tune, with butter in the tuba")
# 9 the seasons: fuller, then alone in the snow
hers(fr(at(9) - 1), fr(at(9, 10)), (("box", 1.0), ("glock", 0.7), ("pluck", 0.8), ("vibes", 0.6)), 1.1); [mput(musicbox(m2f(n), 0.42, MR, 1.6), fr(f), 1.0, 0.2 * (-1) ** i) for i, (n, f) in enumerate(((86, at(9, 10)), (83, at(9, 11)), (81, at(9, 11) + 8), (78, at(9, 13)), (74, at(9, 13) + 9)))]; cue(fr(at(9, 10)), "alone in the snow")
# 10-11 the feast: his march in major clothes, and the dare
fan(fr(at(10) - 3), (62, 66, 69, 74), 0.7, 0.11); his(fr(at(10, 2) - 2), fr(at(11) - 2), 1.05, 1); cue(fr(at(10, 2)), "his march, all of it"); stop(at(11) - 2, at(11, 1) - 2); his(fr(at(11, 1)), fr(at(12) - 4), 0.85, 0); hit(fr(at(11, 8)), (50, 57, 62), 0.9)
# 12 three rooms, three steps up, and nothing
[(hers(fr(at(12, a)), fr(at(12, b)) - 0.03, (("fife", 0.9), ("pluck", 1.0)), 1.05, 0.105, 0, u)) for a, b, u in ((1, 4, 0), (4, 7, 2), (7, 10, 4))]; cue(fr(at(12, 1)), "faster, higher, room by room"); stop(at(12, 10) - 2, at(12, 10) + 3); mput(pluck(m2f(45), 0.7, MR, 0.7, 0.3), fr(at(12, 10)) + 0.14, 1.0); mput(pluck(m2f(38), 0.7, MR, 0.9, 0.3), fr(at(12, 10)) + 0.34, 1.0); cue(fr(at(12, 10)), "nothing: two dry plucks")
# 13-14 her smile: her tune at half speed over a held chord
hers(fr(at(13)), fr(at(14)), (("box", 1.0),), 0.85, 0.17); chord(fr(at(13, 2)), fr(at(14) - at(13, 2)) + 0.3, (50, 57, 64, 69), 0.55); hers(fr(at(14)), fr(at(14, 4) - 2), (("glock", 0.8), ("pluck", 0.9)), 0.9); chord(fr(at(14, 4) - 2), fr(at(15) - at(14, 4)) + 0.4, (38, 50, 57, 62, 64), 0.7)
# 15 white: one glass note for each window over a bass that waits. 16: her tune, one note for each part of the line
chord(fr(at(15)), fr(at(16) - at(15)) + 0.3, (38, 45, 57, 62, 67), 0.75); [mput(vibes(m2f(n), 0.42, MR, 1.6), fr(f), 1.0, p) for n, f, p in ((74, CJ["fog"]["left"], -0.4), (77, CJ["fog"]["right"], 0.4), (81, CJ["fog"]["round"], 0.0))]; cue(fr(at(15)), "one note for each window")
chord(fr(at(16)), fr(at(17) - at(16)) + 0.2, (38, 50, 56, 62), 0.7); [mput(musicbox(m2f(n + 12), 0.4, MR, 1.2), fr(CJ["draw"]["left"][0]) + 0.3 * i, 1.0, -0.2) for i, n in enumerate((74, 78, 81, 79, 78))]; cue(fr(CJ["draw"]["left"][0]), "her tune, one note at a time: she did this")
# 17 three arrows, three hits, and the big chord
hit(fr(at(17, 1)), (62, 66, 69), 0.9); hit(fr(at(17, 3)), (64, 67, 71), 1.0); i, a0, b0 = 0, fr(at(17, 4)), fr(at(17, 7))
while a0 + 0.1 * i < b0 - 0.03: mput(timpani(m2f(38 + i), 0.35 + 0.08 * i, MR, 0.5), a0 + 0.1 * i, 0.9); i += 1
hit(b0, (50, 57, 62, 66, 69, 74), 1.3); mput(cymbal(0.45, MR, 1.8), b0, 0.6); chord(b0, fr(at(18) - at(17, 7)), (38, 50, 57, 62, 66, 69, 74), 0.85); hers(b0, fr(at(18) - 3), (("glock", 1.0), ("fife", 0.9), ("brass", 0.5)), 1.05); cue(b0, "every arrow: her tune with the whole band")
# 18 the first order, note for note
stop(at(18) - 2, at(18)); fan(fr(at(18)), (50, 53, 57, 62), 0.85, 0.1); hit(fr(at(18, 2)), (49, 52, 58), 0.8); stop(at(18, 2) + 8, at(18, 3) - 1); hers(fr(at(18, 3)), fr(at(18, 6)) - 0.05, BOX, 1.0); [mput(musicbox(m2f(n), 0.42, MR, 1.2), fr(at(18, 6)) + 0.16 * i, 1.0) for i, n in enumerate((86, 90, 93, 98))]; cue(fr(at(18, 6)), "and it's back")
# 19 the reason: warm and still
chord(fr(at(19)), fr(at(19, 8) - at(19)) + 0.3, (43, 55, 59, 62, 66), 0.7); chord(fr(at(19, 8)), fr(at(20) - at(19, 8)) + 0.2, (45, 57, 61, 64, 67), 0.7); hers(fr(at(19, 2)), fr(at(20) - 3), (("vibes", 0.9),), 0.8, 0.15)
# 20-22 heads, the chair, two words
i, a0, b0 = 0, fr(at(20)), fr(at(20, 5))
while a0 + 0.16 * i < b0: mput(brush(0.3, MR, 0.1), a0 + 0.16 * i, 0.8, 0.3 * (-1) ** i); mput(pluck(m2f(38 + (i // 2)), 0.5, MR, 0.3, 0.3), a0 + 0.16 * i, 1.0); i += 1
chord(fr(at(20, 5)), fr(at(22) - at(20, 5)), (38, 45, 51, 57), 0.7); [mput(pluck(m2f(38), 0.55, MR, 0.5, 0.3), fr(f), 1.0) for f in range(at(20, 5), at(22) - 6, 15)]; cue(fr(at(20, 5)), "a slow heartbeat"); stop(at(22) - 5, CJ["burst"] - 18); mput(timpani(m2f(33), 0.5, MR, 0.7), fr(CJ["burst"] - 16), 1.0)
# 23 gold: her tune, as big as it gets
b0 = fr(CJ["burst"]); hit(b0, (50, 57, 62, 66, 69, 74, 78), 1.3); mput(cymbal(0.6, MR, 2.0), b0, 0.7); hers(b0, fr(at(24) - 3), (("glock", 1.0), ("fife", 1.0), ("brass", 0.8), ("pluck", 0.8)), 1.15, E, 0, 0, "brass"); chord(b0, fr(at(24)) - b0, (50, 57, 62, 66, 69, 74), 0.7); cue(b0, "gold: her tune, as big as it gets")
# 24-25 his march on a very small fife, then her last word
his(fr(at(24) - 2), fr(at(25) - 3), 0.55, 0, 0.135); [mput(fife(m2f(n + 48), 0.14, 0.2, MR), fr(at(24) - 2) + b * 0.135, 1.0, 0.2) for b, n, d in HIS if b < 11]; cue(fr(at(24)), "his march has got small"); hers(fr(at(25) - 2), fr(at(25, 4)) - 0.05, (("box", 1.0),), 0.9); [mput(musicbox(m2f(n), 0.45, MR, 1.2), fr(at(25, 4)) + 0.11 * i, 1.0) for i, n in enumerate((86, 90, 93))]; hers(fr(at(25, 6)), fr(at(26) - 3), BOX, 0.95)
# 26-27 straight on into frame 0
nb = int((DUR - fr(at(26) - 2)) / E); T0 = DUR - nb * E; hers(T0, DUR, (("box", 1.0), ("pluck", 0.7), ("vibes", 0.4)), 1.0, E, (32 - nb % 32) % 32); cue(T0, "her tiptoe, straight into frame 0")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = set("butters king's window toast wipe shines gold missing knows who word against chance another lock butter cap guard loves snow every buttered wiped forgotten invites feast want search palace flip beds barrels chimney nothing tea anyone smiling hundred cups freezing glass white drawing arrow points chair comes back wiping grease fog sit heads turn nobody searched asks king stand up please crashing windows breathes smiley missed spot bathroom mirror draw tonight wait".split())
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
    if norm(w["w"]) in KEYW: deep[ns(max(0, w["s"] - 0.12)):ns(min(DUR, w["e"] + 0.05))] = 1
sm = lambda x, d: np.convolve(x, np.ones(ns(d)) / ns(d), "same"); key, deep = sm(key, 0.12), sm(deep, 0.1)
mus *= dbg(-5.0 * key - 4.0 * deep)[None, :]; sfx *= dbg(-3.0 * key - 4.0 * deep)[None, :]
vl = integrated(voice); mus *= dbg((vl - 10.0) - integrated(mus)); sfx *= dbg((vl - 9.5) - integrated(sfx))
mix = voice + mus + sfx; e = ns(0.004); mix[:, :e] *= np.linspace(0, 1, e)[None, :]; mix[:, N - e:] *= np.linspace(1, 0, e)[None, :]
g = dbg(-14.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); gain = np.minimum(1, dbg(-1.3) / np.maximum(np.abs(up).max(0), 1e-9)); gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004)); mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# Why She Buttered the King's Windows - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 28): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
