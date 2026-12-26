# Sound for "Why This Village Has 300 Graves": the owner's voice take, an original score and synthesized SFX.
# A mock-solemn funeral march (D minor, tuba and snare, one bell) belongs to the village; the collector has a stiff little fanfare. The dig is nearly bare: steps, soil, a drone.
# The grain is the one warm sound of the night. In the king's hall the village's march comes back in his mouth, and the last bell leads into frame 0.
# No synthesized voices, laughs or crowd chatter. Times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`).
# Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit. Usage: node cuts.mjs && python3 make_audio.py
import os, sys, json
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, m2f, musicbox, triangle, cymbal, brass, pad, snare
from sfx_gen import whoosh, breeze, clink, bird_chirps, bubbles, creak, wood_crack, crickets, hammer_hit, stroll_step, boot

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 19)}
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
def bell(f0, r, dur=3.2, k=1.0):  # a small church bell: a few partials that are not quite in tune
    t = tt(dur); y = sum(a * np.sin(2 * np.pi * f0 * m * t + p) * np.exp(-t / d) for m, a, d, p in ((0.5, 0.5, 1.7, 0), (1, 1, 1.3, 1), (1.19, 0.55, 0.9, 2), (1.5, 0.35, 0.7, 0.4), (2.0, 0.6, 0.6, 1.3), (2.74, 0.28, 0.35, 2.2), (3.76, 0.18, 0.2, 0.2))); y[: ns(0.012)] += 0.6 * r.standard_normal(ns(0.012)); return fades(y * 0.42 * k, 0.001, 0.4)
def hoof(r, k=1.0): y = np.zeros(ns(0.16)); addm(y, thump(r, 95, 0.14, 0.8), 0); addm(y, clink(r, 1300, 0.03, 0.5) * 0.22, 0.004); return y * k
def wheels(dur, r, k=1.0):  # wooden wheels on earth: a rumble and loose boards
    n = ns(dur); g = 0.5 + 0.5 * np.maximum(0, smooth_noise(n, r, 9)); y = lp(r.standard_normal(n), 260) * 1.3 * g + bp(r.standard_normal(n), 300, 1300) * 0.22 * g
    for i in range(int(dur * 9)): addm(y, thump(r, 190 + 90 * r.random(), 0.09, 0.45) + 0, r.random() * dur)
    return y * k
def soil(r, k=1.0):  # a shovelful that lands
    t = tt(0.5); y = lp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.07) * 0.9
    for i in range(14): addm(y, thump(r, 130 + 160 * r.random(), 0.05, 0.22), 0.02 + 0.3 * r.random() ** 1.5)
    return fades(y * k, 0.002, 0.08)
def dig(r, k=1.0):  # the blade goes in
    t = tt(0.28); return fades((bp(r.standard_normal(len(t)), 900, 5200) * np.sin(np.pi * t / 0.28) ** 0.7 * 0.7 + lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.05)) * k, 0.004, 0.05)
def knock(r, k=1.0, f=210):  # knuckles or iron on a hollow wooden box
    t = tt(0.5); y = np.sin(phase(np.geomspace(f * 1.12, f, len(t)))) * np.exp(-t / 0.07) + 0.6 * np.sin(phase(np.geomspace(f * 2.5, f * 2.4, len(t)))) * np.exp(-t / 0.035) + 0.35 * np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t / 0.14); addm(y, 0.6 * bp(r.standard_normal(ns(0.02)), 800, 5000), 0); return fades(y * k, 0.001, 0.08)
def grains(dur, r, k=1.0, dens=900):  # thousands of small dry kernels: a hiss made of clicks
    n = ns(dur); y = 0.13 * bp(r.standard_normal(n), 2200, 9000) * (0.75 + 0.25 * smooth_noise(n, r, 7)); m = int(dur * dens); c = np.zeros(n); i = r.integers(0, n, m); c[i] = r.standard_normal(m) * (0.3 + r.random(m)); y += bp(c, 1500, 7500) * 2.4 + bp(c, 500, 1500) * 1.3; return y * k
def groan(dur, r, f0=70, f1=190, k=1.0):  # a lid that has not been opened for a long time
    n = ns(dur); t = tt(dur)[:n]; f = np.geomspace(f0, f1, n) * (1 + 0.16 * smooth_noise(n, r, 9)); saw = signal.sawtooth(phase(f)); y = (bp(saw, 350, 2600) * 0.9 + bp(saw, 1200, 5200) * 0.4) * (0.35 + 0.65 * np.maximum(0, smooth_noise(n, r, 13)) ** 0.8); return fades(y * np.sin(np.pi * np.minimum(1, t / dur * 1.02)) ** 0.4 * k, 0.03, 0.1)
def sniff(r, k=1.0):  # forty noses, as one breath of air: noise only
    t = tt(0.34); return fades(bp(r.standard_normal(len(t)), 1400, 6200) * np.sin(np.pi * t / 0.34) ** 1.6 * (0.6 + 0.4 * t / 0.34) * k, 0.02, 0.05)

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
EVE, SEC, KNEW, HALL = L[10] - 4, L[13] - 3, L[14] - 3, L[17] - 3
bed(day(0, EVE, 3), 0, EVE, -26, 0.0, 0.1, "day: a light wind, a few birds"); bed(dusk(EVE, SEC, 5), EVE, SEC, -23, 0.1, 0.05, "evening: crickets"); bed(day(SEC, KNEW, 7), SEC, KNEW, -26, 0.05, 0.05); bed(dusk(KNEW, HALL, 9), KNEW, HALL, -24, 0.05, 0.05)
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -32, 0.25 * ((c % 3) - 1))
# 1 the bell, the ropes
put(bell(m2f(62), rng(20)), 0.0, -9, 0.1, "the funeral bell", wet=True); put(bell(m2f(62), rng(21)), fr(58), -13, 0.1, wet=True)
for i, f in enumerate(range(4, L[2] + 6, 22)): put(creak(0.42, rng(30 + i), 60, 130) * 0.5, fr(f), -12, 0.3 * (-1) ** i, "ropes: the coffin goes down" if i == 0 else None)
put(rustle(0.22, rng(40), 1.0, 900, 4500), fr(at(1, 8) + 3), -14, -0.2, "a shrug"); put(rustle(0.22, rng(41), 0.8, 900, 4500), fr(at(1, 10) + 4), -17, 0.2)
# 2 horse and ten carts
RA, RB = CJ["ride"]["a"] + 24, CJ["ride"]["b"]
bed(st(wheels(D(RA, RB + 6), rng(50))), RA, RB + 6, -9, 0.7, 0.35, "ten carts on a dirt road"); put(whoosh(0.9, rng(51), 0.5, 180, 1200), fr(SHOT["ride"][0]), -16, 0.3)
for i, f in enumerate([x for x in CJ["hoofs"] if x >= RA]): put(hoof(rng(60 + i), 0.9 if i % 2 else 0.7), fr(f), -13 + 4 * min(1, i / 9), 0.3 - 0.02 * min(15, i), "hooves, on the drawn steps" if i == 0 else None)
for k, f in enumerate((at(2, 5), at(2, 9) + 4)): put(rustle(0.34, rng(105 + k), 1.0, 260, 1700), fr(f), -14 + 2 * k, 0.2, "the horse snorts: air only" if k else None)
put(creak(0.5, rng(110), 90, 200) * 0.6, fr(RB - 6), -11, 0.3, "they stop"); put(clink(rng(111), 1500, 0.2, 0.7), fr(RB), -15, 0.3)
# 3-5 the king's share
put(whoosh(0.28, rng(120), 0.45, 500, 2700), fr(L[3] - 4), -16, 0.2, "he points"); put(boom(rng(121), 48, 0.9), fr(at(3, 5)), -9, 0.0, "SHARE")
put(sniff(rng(130), 1.0), fr(at(4, 3) - 7), -11, 0.0, "the whole village sniffs: air only"); put(rustle(0.4, rng(131), 1.2, 900, 5000), fr(at(4, 3) + 2), -12, 0.0, "forty handkerchiefs")
put(whoosh(0.5, rng(132), 0.4, 200, 1300), fr(SHOT["elder"][0]), -21); put(rustle(0.2, rng(133), 0.8, 900, 4000), fr(at(4, 7) - 3), -19, 0.2)
for i in range(9): put(rustle(0.12, rng(140 + i), 1.0, 700, 3800), fr(at(5, 8) + 7 + 5 * i), -15, 0.6 * (-1) ** i, "heads turn, everybody at everybody" if i == 0 else None); put(clink(rng(150 + i), 900 + 140 * (i % 4), 0.03, 0.5), fr(at(5, 8) + 9 + 5 * i), -23, 0.5 * (-1) ** i)
put(pop(0.9), fr(at(5, 13) - 3), -14, -0.3, "a small hand goes up")
# 6 the giggle
for i in range(10): put(rustle(0.06, rng(160 + i), 0.9, 1200, 5200), fr(L[6] + 3 + 3.6 * i), -19, -0.2, "shaking shoulders" if i == 0 else None)
for i in range(3): put(thump(rng(172 + i), 170, 0.1, 0.7), fr(at(6, 6) + 9 * i), -15, 0.1, "pat, pat" if i == 0 else None)
put(whoosh(0.5, rng(176), 0.5, 300, 2000), fr(SHOT["giggle"][0]), -17); put(rustle(0.2, rng(177), 1.0, 1200, 6000), fr(at(6, 8)), -15, 0.0, "the handkerchief slips")
# 7 counting
CA, CB = CJ["count"]["a"], CJ["count"]["b"]
for i, f in enumerate(range(CA + 5, CB, 7)): put(boot(rng(180 + i), 0.7), fr(f), -13, 0.3 - 0.12 * i, "he walks along the row" if i == 0 else None); put(clink(rng(190 + i), 1900 + 90 * i, 0.03, 0.8), fr(f + 2), -15, 0.3 - 0.12 * i)
put(clink(rng(200), 2700, 0.25, 1.0), fr(at(7, 5)), -13, 0.0, "forty"); put(whoosh(1.4, rng(201), 0.5, 170, 1500, tail=0.35), fr(SHOT["stones"][0]), -11, 0.0, "whoosh: the flight over the graveyard")
for i in range(14): put(clink(rng(205 + i), 1500 + 110 * i, 0.022, 0.8), fr(at(7, 8) + 1.9 * i), -18, 0.5 * np.sin(i * 1.7), "tick tick tick: the stones" if i == 0 else None)
put(pop(0.9), fr(CJ["drone"]["f"] + 14), -13, 0.4, "KC pops up"); put(boom(rng(220), 42, 1.4), fr(at(7, 12)), -11, 0.0, "three hundred")
# 8-9 Old Tom
put(clink(rng(230), 2300, 0.04, 0.8), fr(at(8, 2)), -16, 0.2, "pencil on paper"); put(rustle(0.16, rng(231), 0.9, 2500, 8000), fr(at(8, 9)), -17, 0.2)
put(pop(1.0), fr(at(9, 0) - 2), -13, -0.1); put(thump(rng(232), 80, 0.4, 1.0), fr(at(9, 3)), -10, 0.1, "the penny drops"); [put(glock(m2f(n), 0.5, rng(233 + i), 1.0), fr(at(9, 6) + 8) + 0.07 * i, -15, 0.1, "a wink" if i == 0 else None) for i, n in enumerate((86, 93))]
# 10 on tiptoe, then the dig
SA, SB = CJ["sneak"]["a"], CJ["sneak"]["b"]
for i, f in enumerate(range(SA + 6, SB, 11)): put(stroll_step(rng(240 + i), 0.7), fr(f), -12, -0.4 + 0.08 * i, "on tiptoe in the grass" if i == 0 else None); put(clink(rng(255 + i), 1600 + 180 * (i % 2), 0.07, 0.6), fr(f + 5), -22, -0.3 + 0.07 * i)
put(clink(rng(270), 1200, 0.2, 0.8), fr(SB - 2), -16, -0.3, "the lantern goes down")
for i, x in enumerate(CJ["strokes"]): put(dig(rng(280 + i)), fr(x + 1), -6, 0.0, "the shovel bites" if i == 0 else None); put(whoosh(0.25, rng(285 + i), 0.5, 400, 2000), fr(x + 7), -18, 0.2); put(soil(rng(290 + i)), fr(x + 22), -8, 0.4)
for i, x in enumerate(CJ["lights"]): put(whoosh(x["n"] / 30 + 0.6, rng(296 + i), 0.5, 120, 800, tail=0.35), fr(x["f"]) - 0.1, -17, 0.2 * (-1) ** i, f"the light goes: {x['from']} to {x['to']}")
# 11 wood
CK, LD = CJ["clonk"], CJ["lid"]
put(knock(rng(300), 1.5, 175), fr(CK), -1, 0.0, "CLONK: wood", wet=True); put(clink(rng(301), 2100, 0.4, 1.0), fr(CK), -10, 0.0, wet=True)
for i in range(5): put(thump(rng(305 + i), 52, 0.22, 1.1), fr(at(11, 5)) + 0.42 * i, -8 + 0.5 * i, 0.0, "a heart" if i == 0 else None); put(thump(rng(312 + i), 46, 0.2, 0.8), fr(at(11, 5)) + 0.42 * i + 0.13, -11 + 0.5 * i)
for i in range(16): put(knock(rng(320 + i), 0.35, 420 + 40 * (i % 3)), fr(at(11, 5) + 3 + 2.1 * i), -20, 0.1 * (-1) ** i, "his hands rattle on the lid" if i == 0 else None)
for i in range(6): put(clink(rng(340 + i), 700 + 120 * i, 0.05, 0.6) + 0, fr(LD["up"] + 2 + 1.5 * i), -13, 0.2 * (-1) ** i, "the clay seal cracks" if i == 0 else None)
put(groan(fr(LD["open"] - LD["up"]) + 0.15, rng(350)), fr(LD["up"]) - 0.02, -3, 0.0, "CREEEAK: the lid", wet=True); put(knock(rng(351), 0.9, 120), fr(LD["open"]), -8, 0.25, "it falls open")
# 12 grain
SP = CJ["spill"]; GR = grains(D(SP, SEC), rng(360)); ge = np.minimum(1, np.arange(len(GR)) / ns(0.8)); bed(st(GR * ge), SP, SEC, -7, 0.1, 0.04, "golden grain, pouring"); put(st(grains(0.5, rng(361), 0.8, 500)), fr(at(12, 5) - 6), -14)
for i in range(5): put(clink(rng(365 + i), 3000 + 350 * i, 0.12, 0.9), fr(at(12, 6)) + 0.09 * i, -21, 0.3 * (-1) ** i, "a glint" if i == 0 else None)
# 13 the secret
PO = CJ["pour"]; bed(st(grains(D(SEC, PO["b"]), rng(370), 1.0, 1200)), SEC, PO["b"] + 2, -9, 0.03, 0.12, "sacks into the coffin"); put(creak(0.3, rng(371), 120, 220) * 0.6, fr(PO["b"] + 6), -12); put(knock(rng(372), 1.3, 150), fr(PO["shut"] + 6), -4, 0.0, "THUMP: the lid"); [put(thump(rng(373 + i), 200, 0.08, 0.7), fr(PO["shut"] + 12 + 5 * i), -14, 0.2 * (-1) ** i, "clay, pressed on" if i == 0 else None) for i in range(3)]
for i in range(9): put(rustle(0.16, rng(380 + i), 1.1, 900, 5200), fr(CJ["sad"] - 3) + 0.035 * i, -14, 0.7 * np.sin(i * 2.1), "forty sad faces go on" if i == 0 else None)
# 14 sure of himself, and then not
put(st(grains(0.9, rng(390), 0.7, 420)), fr(L[14]), -12, 0.0, "a fistful in the air"); TU = CJ["turn"]
put(whoosh(1.2, rng(391), 0.6, 110, 700, tail=0.4), fr(TU["a"]), -12, -0.2, "he turns, slowly")
put(boom(rng(400), 36, 2.2, 1.2), fr(L[15]), -3, 0.0, "DOOM: all of them", wet=True)
for i in range(12): put(clink(rng(402 + i), 1300 + 170 * (i * 5 % 7), 0.12, 0.7), fr(at(15, 5)) + 0.07 * i, -19, 0.8 * np.sin(i * 2.4), "lanterns" if i == 0 else None)
put(whoosh(0.7, rng(416), 0.5, 150, 1000), fr(SHOT["box"][0]), -14, 0.3); put(knock(rng(417), 1.2, 105), fr(at(15, 11)), -4, 0.1, "one empty coffin", wet=True)
# 16 the deal
for i in range(2): put(knock(rng(420 + i), 1.0, 190), fr(at(16, 4)) + 0.02 + 0.14 * i, -8, -0.2, "knock knock on the box" if i == 0 else None)
put(pop(0.7)[::-1].copy(), fr(at(16, 5)), -13, 0.2, "he swallows"); put(thump(rng(425), 95, 0.2, 0.8), fr(at(16, 5) + 2), -12, 0.2); [put(glock(m2f(n), 0.5, rng(426 + i), 0.9), fr(end(16)) + 0.06 * i, -16, -0.1) for i, n in enumerate((86, 93))]
# 17 the king's hall
BU = CJ["button"]; put(creak(0.6, rng(430), 80, 210) * 0.6, fr(at(17, 7)), -10, 0.1, "the belt is under strain"); put(pop(1.2), fr(BU), -4, 0.0, "POP: a button"); put(whoosh(0.3, rng(431), 0.3, 800, 4200), fr(BU + 1), -15, -0.3)
for i, (d, k) in enumerate(((0.62, 1.0), (0.86, 0.7), (1.02, 0.5), (1.12, 0.35))): put(clink(rng(432 + i), 2600 + 120 * i, 0.3, 1.0) * k, fr(BU) + d, -10, -0.4, "ting, ting on the marble" if i == 0 else None, wet=True)
# 18 the handkerchief, the bell again
put(rustle(0.25, rng(440), 1.2, 900, 5200), fr(L[18] - 6), -13, 0.1, "out comes the handkerchief"); put(bell(m2f(62), rng(441), 3.2), fr(end(18)) - 0.02, -13, 0.1, "the bell again, into frame 0", wet=True)
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(97)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
BT = 60 / 96
# the village's funeral march: a sad tune that keeps wanting to be a polka. (beat, note, length); d minor
SADT = [(0, 62, 1), (1, 62, 0.75), (1.75, 62, 0.25), (2, 62, 1), (3, 65, 0.75), (3.75, 64, 0.25), (4, 64, 0.75), (4.75, 62, 0.25), (5, 62, 0.75), (5.75, 61, 0.25), (6, 62, 2)]
CHORD = {0: (38, (62, 65, 69)), 1: (43, (62, 67, 70)), 2: (45, (61, 64, 69)), 3: (41, (60, 65, 69))}
def march(t0, t1, k=1.0, bt=BT, prog=(0, 0, 2, 0), light=False, up=0):
    i, t = 0, t0
    while t < t1 - 0.06:
        r, ch = CHORD[prog[(i // 4) % len(prog)]]; lo = r if i % 2 == 0 else r + 7
        mput(brass(m2f(lo + up), 0.24, 0.55 * k, MR), t, 0.85, -0.15) if not light else mput(pluck(m2f(lo + up), 0.6 * k, MR, 0.5, 0.35), t, 1.0, -0.1)
        if t + bt / 2 < t1: [mput(vibes(m2f(c + up), 0.13 * k, MR, 0.4, damp=0.15), t + bt / 2, 1.0, 0.25) for c in ch]
        if not light: mput(snare(0.16 * k, MR, 0.14), t + bt / 2, 0.6, 0.1); mput(snare(0.09 * k, MR, 0.1), t + bt * 0.75, 0.5, 0.1) if i % 4 == 3 else None
        t += bt; i += 1
def tune(t0, t1, notes=SADT, inst="pluck", k=1.0, up=0, bt=BT):
    for b, n, d in notes:
        t = t0 + b * bt
        if t < t1 - 0.04: mput({"pluck": lambda: pluck(m2f(n + up), 0.62 * k, MR, 0.8, 0.6), "box": lambda: musicbox(m2f(n + 12 + up), 0.36 * k, MR, 1.5), "glock": lambda: glock(m2f(n + 12 + up), 0.3 * k, MR, 1.0), "brass": lambda: brass(m2f(n + up), max(0.14, d * bt * 0.8), 0.5 * k, MR)}[inst](), t, 1.0, 0.12)
def hit(t, notes, k=1.0, lo=26): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.8), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.4), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
march(0.02, fr(L[2]) - 0.05, 1.0); tune(0.02, fr(L[2]), inst="brass", k=0.95); cue(0.0, "music: the funeral march, almost a polka")
# the collector: a stiff fanfare on top of hooves
G0 = fr(L[2]) + 0.2; march(G0, fr(L[3]) - 0.1, 0.9, 0.31, (0, 3, 1, 2)); [mput(brass(m2f(n), d, 0.75, MR), G0 + 0.31 * b, 0.9, 0.2) for b, n, d in ((2, 69, 0.14), (2.5, 69, 0.1), (3, 74, 0.4), (5, 69, 0.14), (5.5, 69, 0.1), (6, 77, 0.45), (8, 74, 0.14), (8.5, 76, 0.1), (9, 77, 0.5))]; cue(G0, "the collector's fanfare")
hit(fr(at(3, 5)), (62, 65, 68), 0.9)
MT = fr(at(4, 3)); [mput(vibes(m2f(n), 0.3, MR, 1.0), MT + 0.05 + 0.1 * i, 1.0, 0.1) for i, n in enumerate((74, 70, 65))]; march(fr(L[4]) + 1.1, fr(at(5, 7)) - 0.1, 0.62, BT, (0, 1, 2, 0), True); tune(fr(L[4]) + 1.1, fr(at(5, 7)) - 0.1, inst="pluck", k=0.9); cue(fr(L[4]), "the march again, on tiptoe")
for i in range(9): mput(pluck(m2f((62, 65, 63, 66, 64, 67, 65, 68, 66)[i]), 0.42, MR, 0.3, 0.5), fr(at(5, 8) + 7 + 5 * i), 1.0, 0.5 * (-1) ** i)
cue(fr(at(5, 9)), "one note for every head that turns"); [mput(pluck(m2f(n), 0.5, MR, 0.5, 0.5), fr(at(5, 13)) + 0.13 * i, 1.0, -0.2) for i, n in enumerate((74, 73))]
# the giggle: the same tune, twice as fast, in a music box that can hardly hold it in
tune(fr(L[6]), fr(at(6, 8)) - 0.05, inst="pluck", k=0.8); march(fr(L[6]), fr(at(6, 8)) - 0.05, 0.5, BT, (0, 1), True); FT = fr(at(6, 8)); tune(FT, fr(L[7]) - 0.1, [(b, n + (1 if n in (65,) else 0), d) for b, n, d in SADT], "box", 1.1, 0, BT * 0.42); march(FT, fr(L[7]) - 0.1, 0.6, BT * 0.5, (0, 2), True); cue(FT, "the tune starts to giggle")
for i in range(18):
    t = fr(L[7]) + i * 0.155
    if t < fr(at(7, 12)) - 0.08: mput(pluck(m2f(50 + [0, 3, 7, 10, 12, 15, 19, 22, 24][i // 2] + (i % 2) * 2), 0.42 + 0.01 * i, MR, 0.3, 0.5), t, 1.0, 0.12 * (-1) ** i)
cue(fr(L[7]), "the sum climbs"); hit(fr(at(7, 12)), (62, 68, 74), 0.9)
march(fr(L[8]), fr(L[9]) - 0.1, 0.6, BT * 0.8, (0, 2), True); hit(fr(at(9, 3)), (61, 64, 70), 0.6); tune(fr(at(9, 4)) + 0.1, fr(EVE), [(0, 74, 0.5), (0.5, 78, 0.5), (1, 81, 1), (2, 78, 0.5), (2.5, 81, 0.5), (3, 86, 1)], "glock", 1.0, -12, 0.3); cue(fr(at(9, 4)), "Old Tom, in major")
# the dig: tiptoe plucks, then a drone, then nothing but a heart
def low(a, b, notes, k=1.0, fin=0.5, fout=0.4):
    d = fr(b - a); t = tt(d); y = np.zeros((2, len(t)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.997), (1, 1.003)): y[c] += (0.5 * signal.sawtooth(phase(np.full(len(t), m2f(n) * det)) + j) + np.sin(2 * np.pi * m2f(n) * det * t + j)) / len(notes)
    y = np.array([lp(c, 340) for c in y]) * (0.78 + 0.22 * np.sin(2 * np.pi * 0.4 * t)); e = np.ones(len(t)); e[: ns(fin)] = np.linspace(0, 1, ns(fin)); e[-ns(fout):] = np.linspace(1, 0, ns(fout)); place(mus, y * e * 0.5 * k, fr(a), 1.0)
for i, f in enumerate(range(SA + 6, SB, 11)): mput(pluck(m2f([50, 53, 56, 53, 49, 52, 55, 58, 57][i % 9]), 0.62, MR, 0.35, 0.45), fr(f), 1.0, -0.2)
cue(fr(SA), "tiptoe"); low(CJ["strokes"][0] - 4, LD["open"] + 6, [26, 33, 38], 0.95); cue(fr(CJ["strokes"][0]), "a low drone under the dig"); [mput(musicbox(m2f(n), 0.24, MR, 1.8), fr(at(11, 5)) + 0.36 * i, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((86, 85, 86, 82))]
# gold
GO = fr(at(12, 4)); mput(pad([m2f(n) for n in (38, 50, 57, 62, 66, 69)], fr(SEC) - GO + 0.2, 0.8, MR), GO - 0.1, 1.2); mput(cymbal(0.3, MR, 2.2), fr(at(12, 6)), 0.6); [mput(glock(m2f(n), 0.3, MR, 1.4), GO + 0.16 * i, 1.0, 0.3 * (-1) ** i) for i, n in enumerate((74, 78, 81, 86, 90, 86, 81, 78, 81, 86, 90, 93, 90, 86, 81, 86, 90))]; cue(GO, "gold: the first warm chord of the night")
# the secret: the march in major, quick and sly, until the faces go on
PJ = {0: (38, (62, 66, 69)), 1: (43, (62, 67, 71)), 2: (45, (61, 64, 69)), 3: (43, (62, 67, 71))}; KEEP = dict(CHORD); CHORD.update(PJ); SD = fr(CJ["sad"]) - 0.1; march(fr(SEC), SD, 0.95, 0.33, (0, 1, 2, 0)); tune(fr(SEC), SD, [(b, {65: 66}.get(n, n), d) for b, n, d in SADT] + [(b + 8, {65: 66}.get(n, n) + 0, d) for b, n, d in SADT], "pluck", 1.0, 12, 0.33); CHORD.update(KEEP); march(SD + 0.1, fr(KNEW) - 0.05, 0.9, 0.5); tune(SD + 0.1, fr(KNEW), inst="brass", k=0.8, bt=0.5); cue(fr(SEC), "the march in major, until the sad faces go on")
# he has won; no he hasn't
[mput(brass(m2f(n), d, 0.8, MR), fr(L[14]) + t0, 0.9, 0.1) for n, t0, d in ((69, 0, 0.12), (69, 0.16, 0.12), (74, 0.32, 0.5))]; cue(fr(L[14]), "his fanfare, cut off")
hit(fr(L[15]), (50, 56, 62, 65), 1.2); low(L[15], L[16] - 2, [26, 32, 38], 1.05, 0.1, 0.5); tune(fr(L[15]) + 0.45, fr(at(15, 11)) - 0.1, inst="box", k=0.95, bt=BT * 0.62); cue(fr(L[15]), "the funeral march on a music box, for him this time"); hit(fr(at(15, 11)), (50, 53, 56), 0.8)
for i in range(9):
    t = fr(L[16]) + i * 0.34
    if t < fr(HALL) - 0.1: mput(pluck(m2f([38, 45, 38, 44, 38, 45, 43, 45, 38][i]), 0.6, MR, 0.45, 0.35), t, 1.0, -0.1)
[mput(vibes(m2f(n), 0.24, MR, 1.0), fr(at(16, 8)) + 0.2 * i, 1.0, 0.1) for i, n in enumerate((66, 69, 74, 78))]
# the king, and the oldest excuse in the village
[mput(brass(m2f(n), d, 0.8, MR), fr(L[17]) + t0, 0.9, 0.12 * (-1) ** i) for i, (n, t0, d) in enumerate(((62, 0, 0.13), (66, 0.15, 0.13), (69, 0.3, 0.13), (74, 0.46, 0.55), (66, 0.46, 0.55)))]; march(fr(L[17]) + 1.05, fr(BU) - 0.05, 0.7, 0.34, (0, 2)); cue(fr(L[17]), "a royal fanfare")
LT = fr(L[18]) - 0.02; march(LT, DUR - 0.05, 0.9); tune(LT, DUR - 0.05, inst="brass", k=0.8); cue(LT, "the funeral march; frame 0 goes on with it")
mus = mus[:, :N]; mus = 0.82 * mus + 0.18 * convolve_st(mus, make_ir(1.1, 3))[:, :N]
q = np.ones(N); a, b = ns(fr(at(14, 5) - 2)), ns(fr(L[15]) - 0.01); q[a:b] = np.maximum(0, 1 - np.arange(b - a) / ns(0.3)); mus *= q[None, :]  # he turns round: nothing

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"forty", "people", "crying", "funeral", "nobody", "died", "king's", "tax", "collector", "ten", "empty", "carts", "share", "village", "sniffs", "terrible", "year", "another", "last", "everybody", "old", "tom", "somebody", "mourner", "shaking", "laugh", "counts", "villagers", "graves", "three", "hundred", "back", "row", "name", "lovely", "evening", "lantern", "shovel", "freshest", "grave", "digs", "hits", "wood", "hands", "lid", "creaks", "open", "inside", "grain", "golden", "pouring", "boots", "sealed", "underground", "good", "months", "searches", "knew", "turns", "around", "standing", "lanterns", "coffin", "lie", "it", "us", "autumn", "fatter", "bows", "king"}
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
    fh.write(f"# Why This Village Has 300 Graves - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 19): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
