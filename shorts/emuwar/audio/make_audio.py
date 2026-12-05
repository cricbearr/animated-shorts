# Sound for "The War Australia Lost to Birds": voice (gain only) + an original comic military band score (plucked bass,
# vibes, glock and tuba in D, a snare march for the parade) ducked under the speech + synthesized SFX (outback breeze and
# birds, emu drum-booms and thundering feet, the truck engine, cartoon gunfire, the CLICK of the jam, the CLANK, bumps,
# the sad-tuba retreat, the scoreboard flip, emu cheers, the sandwich-mountain reveal, the hat pop, marching feet in
# step, crickets at dusk and the narrator's sandwich crunch). All times come from audio/beats.json (../beats.py) and
# audio/cuts.json (camera cuts from story.ts). The video hard-cuts 0.5 s after "there": no fade.
# Master -14 LUFS integrated, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, colored, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak
from instruments import pluck, vibes, glock, brush, timpani, pad, triangle, m2f, cymbal, brass, snare
from sfx_gen import whoosh, bird_chirps, crickets, breeze, wood_crack, whoa, babble, clink, boot, hurrah, applause, stroll_step, creak, splash_big, bubbles, rattle, column_stomp, hammer_hit
from dsp import smooth_noise

B = json.load(open(os.path.join(HERE, "beats.json")))
FPS, TOTAL, F, SEG = 30, B["TOTAL"], B["F"], B["SEG"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
cut = lambda i: SEG[i] - 3 if i < len(SEG) else TOTAL
# mirror of story.ts: shot starts and every camera cut (exported from SETUPS into cuts.json)
CJ = json.load(open(os.path.join(HERE, "cuts.json")))
SHOT = {i: a for i, a, b in CJ["shots"]}; SHOT[19] = TOTAL
CUTS = CJ["cuts"]
FIRE0, JAM, CLANK, FLIP, HAT_ON, SWAP = F["fire"] - 1, F["jams"], F["bolt"] + 6, F["one10"] - 2, F["wearing"] + 2, F["swap"] + 4
cues = []
def cue(t, name): cues.append((t, name))

# ---------------------------------------------------------------- voice
v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
v = v.mean(0) if v.ndim > 1 else v
v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX generators
def boom(r, f0=82, f1=38, dur=1.1):
    t = tt(dur); f = f1 + (f0 - f1) * np.exp(-t / 0.18)
    y = np.sin(phase(f)) * np.exp(-t / 0.42)
    y = np.tanh(2.2 * y) * 0.8 + 0.3 * lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.02)
    return fades(y, 0.001, 0.2)
def thunk(r, f=170, big=1.0):  # a rubber stamp hitting a wooden desk
    t = tt(0.25); y = np.sin(phase(np.full(len(t), f))) * np.exp(-t / (0.03 * big)) + 0.6 * bp(r.standard_normal(len(t)), 600, 3000) * np.exp(-t / 0.008)
    return fades(y, 0.0005, 0.03)
def page(r, dur=0.35):  # a page turning
    t = tt(dur); y = bp(r.standard_normal(len(t)), 1500, 7000) * np.interp(t, [0, 0.05, 0.15, dur], [0, 1, 0.5, 0]) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    return fades(y * 0.6, 0.005, 0.05)
def scratch(r, dur=0.8, rate=7.0):  # a pen writing: gritty bursts
    t = tt(dur); g = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rate * t + r.uniform(0, 6)))) * (0.7 + 0.3 * r.random(len(t)))
    return fades(bp(r.standard_normal(len(t)), 2500, 8000) * lp(g, 40) * 0.5, 0.01, 0.05)
def slide(r, dur=0.4):  # paper / envelope sliding on wood
    t = tt(dur); return fades(bp(r.standard_normal(len(t)), 400, 2500) * np.interp(t, [0, 0.1, dur], [0, 1, 0]) * 0.6, 0.01, 0.05)
def hiss(r, dur=1.0):  # steam
    t = tt(dur); return fades(hp(r.standard_normal(len(t)), 3500) * np.interp(t, [0, 0.05, dur], [0, 1, 0.2]) * 0.4, 0.01, 0.1)
def beep(f, dur, sq=True):
    t = tt(dur); y = np.sign(np.sin(2 * np.pi * f * t)) if sq else np.sin(2 * np.pi * f * t)
    return fades(lp(y, 3000) * 0.35, 0.003, 0.02)
def tick(r): return clink(r, 2400, 0.03, 0.35)
def fan(dur, r):
    n = ns(dur); t = np.arange(n) / SR
    return st(lp(colored(n, r, 1.0), 400) * (0.75 + 0.25 * np.sin(2 * np.pi * 4.6 * t)) * 0.5)
def room(dur, seed, lvl=1.0): return st(lp(colored(ns(dur), rng(seed), 1.2), 300) * 0.5 * lvl)
def crowd(dur, seed, people=8, base=140):
    out = np.zeros((2, ns(dur)))
    for k in range(people):
        r = rng(seed + k); x = babble(dur, r, base * r.uniform(0.7, 1.5), 1.0, 3.6, 0.7)
        out += pan(x[: out.shape[1]], r.uniform(-0.8, 0.8)) * r.uniform(0.4, 1.0)
    return out
def street(dur, seed, people=3):
    return breeze(dur, rng(seed), 0.5, 0.15, 900) + st(0.3 * bird_chirps(dur, rng(seed + 1), 0.5)) + 0.3 * crowd(dur, seed + 2, people)

# ---------------------------------------------------------------- emu sounds and props
def addm(out, x, t):  # mono place
    i = ns(t); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += x[:n]
def thud(r, f=110, big=1.0):  # soft heavy drop
    t = tt(0.3); return fades(np.sin(phase(np.full(len(t), f))) * np.exp(-t / (0.06 * big)) + 0.3 * lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.03), 0.001, 0.05)
def emu_boom(r, n=3):  # the emu's low drumming: a few resonant thumps
    y = np.zeros(ns(0.25 * n + 0.6))
    for k in range(n):
        t = tt(0.45); f = r.uniform(62, 78) * np.interp(t, [0, 0.45], [1.1, 0.9])
        addm(y, fades(np.sin(phase(f)) * np.exp(-t / 0.14) * 0.8, 0.01, 0.08), 0.24 * k)
    return lp(y, 400)
def feet(dur, r, density=14.0):  # emu feet thudding on dry ground
    out = np.zeros(ns(dur))
    for _ in range(int(dur * density)): addm(out, thud(r, r.uniform(80, 150), 0.6) * r.uniform(0.3, 0.8), r.uniform(0, max(0.01, dur - 0.3)))
    out += 0.25 * bp(colored(ns(dur), r, 0.8), 200, 1500)
    return out
def engine(dur, r, rpm=12.0, rough=0.5):  # an old truck engine: putter + low drone
    t = np.arange(ns(dur)) / SR
    pulses = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rpm * t))) * (1 + rough * smooth_noise(ns(dur), r, 6))
    drone = np.sin(2 * np.pi * (rpm * 3) * t) + 0.5 * np.sin(2 * np.pi * (rpm * 6) * t)
    return lp(pulses * drone * 0.5 + 0.2 * lp(r.standard_normal(ns(dur)), 300), 700)
def rattat(r, n=7, gap=0.085):  # cartoon gunfire burst (into the air)
    y = np.zeros(ns(n * gap + 0.4))
    for k in range(n):
        t = tt(0.12); x = hp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.012) * 0.9 + 0.7 * np.sin(phase(np.full(len(t), 95))) * np.exp(-t / 0.04)
        addm(y, fades(x, 0.0005, 0.02), k * gap + r.uniform(-0.005, 0.005))
    return y
def boing(r, f0=180, dur=0.4):
    t = tt(dur); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.15))
    return fades(np.sin(phase(f)) * np.exp(-t / 0.18) * 0.5, 0.003, 0.05)
def slide_whistle(r, f0, f1, dur):
    t = tt(dur); return fades(np.sin(phase(np.geomspace(f0, f1, len(t)))) * 0.3 * (1 + 0.05 * np.sin(2 * np.pi * 6 * t)), 0.01, 0.05)
def pop(r):  # hat pop
    t = tt(0.2); return fades(np.sin(phase(np.linspace(400, 1200, len(t)))) * np.exp(-t / 0.05) * 0.6, 0.002, 0.03)
def crunch(r, dur=0.5):  # biting a sandwich
    y = np.zeros(ns(dur))
    for k in range(6): addm(y, fades(bp(r.standard_normal(ns(0.05)), 1500, 6000) * np.exp(-tt(0.05) / 0.012) * r.uniform(0.4, 0.9), 0.001, 0.01), 0.05 + k * 0.06)
    return y
def ding(r):
    y = np.zeros(ns(1.3)); addm(y, glock(m2f(96), 0.7, r, 1.2), 0); addm(y, 0.6 * glock(m2f(103), 0.5, r, 1.2), 0); return y
def S(*xs):  # sum stereo/mono signals of different lengths (zero-padded to the longest)
    xs = [st(x) if np.asarray(x).ndim == 1 else np.asarray(x) for x in xs]
    n = max(x.shape[1] for x in xs); out = np.zeros((2, n))
    for x in xs: out[:, : x.shape[1]] += x
    return out
def outback(dur, seed, birds=0.6):
    return breeze(dur, rng(seed), 0.6, 0.18, 900) + st(birds * bird_chirps(dur, rng(seed + 1), 0.5))

# ---------------------------------------------------------------- SFX stem
sfx = np.zeros((2, N)); R = rng(41)
def put(x, t, g_db=0.0, p=0.0, name=None):
    x = np.asarray(x, float)
    place(sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)
def bed(x, a, b, g_db, fin=0.15, fout=0.15, name=None):
    x = st(x)[:, : ns(fr(b) - fr(a))]
    n = x.shape[1]; e = np.ones(n); fi, fo = min(ns(fin), n // 2), min(ns(fout), n // 2); e[:fi] = np.linspace(0, 1, fi); e[n - fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
    if name: cue(fr(a), name)
D = lambda a, b: fr(b - a) + 0.5

# ambience beds per place
bed(S(outback(D(0, SHOT[2]), 10), 0.9 * st(feet(D(0, CUTS[0]), rng(11), 30))), 0, F["army1"] - 2, -13, 0.02, 0.05, "hook: thundering emu feet")
bed(outback(D(CUTS[0], SHOT[2]), 12, 0.3), F["army1"] - 2, SHOT[2], -19, 0.05, 0.05)
bed(outback(D(SHOT[2], SHOT[3]), 13) + 0.6 * st(feet(D(SHOT[2], SHOT[3]), rng(14), 10)), SHOT[2], SHOT[3], -15, 0.05, 0.05, "the farm: breeze, birds, emus")
bed(outback(D(SHOT[3], SHOT[5]), 15, 0.4) + 0.5 * st(engine(D(SHOT[3], SHOT[5]), rng(16), 11)) * np.interp(np.arange(ns(D(SHOT[3], SHOT[5]))), [0, ns(1.4), ns(1.8), ns(3.0)], [1, 1, 0.25, 0.0])[None, :],
    SHOT[3], SHOT[5], -15, 0.05, 0.05, "the truck arrives, idles off")
bed(outback(D(SHOT[5], SHOT[6]), 17, 0.8) + 0.25 * st(bubbles(D(SHOT[5], SHOT[6]), rng(18), 2)), SHOT[5], SHOT[6], -17, 0.05, 0.05, "the waterhole")
bed(outback(D(SHOT[6], F["like"] - 4), 19, 0.3) + 0.8 * st(feet(D(SHOT[6], F["like"] - 4), rng(20), 26)), SHOT[6], F["like"] - 4, -13, 0.05, 0.05, "scatter: feet everywhere")
bed(st(lp(colored(ns(D(F["like"] - 4, SHOT[7])), rng(21), 1.2), 400)) * 0.4, F["like"] - 4, SHOT[7], -26, 0.05, 0.05)
bed(outback(D(SHOT[7], SHOT[9]), 22, 0.3) + 0.8 * st(engine(D(SHOT[7], SHOT[9]), rng(23), 16, 0.8)) * np.interp(np.arange(ns(D(SHOT[7], SHOT[9]))), [0, ns(fr(F["give"] - SHOT[7])), ns(fr(F["give"] - SHOT[7]) + 0.4)], [0.25, 0.25, 1.0])[None, :],
    SHOT[7], SHOT[9], -13, 0.05, 0.05, "engine: idle, then the chase")
bed(S(outback(D(SHOT[9], SHOT[11]), 24, 0.5), 0.5 * st(engine(D(SHOT[9], SHOT[10]), rng(25), 13))), SHOT[9], SHOT[11], -16, 0.05, 0.05, "the truck pulls out")
bed(outback(D(SHOT[11], SHOT[14]), 26, 0.7), SHOT[11], SHOT[14], -18, 0.05, 0.05, "the camp, the porch")
bed(outback(D(SHOT[14], SHOT[16]), 27, 1.0) + st(0.3 * bird_chirps(D(SHOT[14], SHOT[16]), rng(28), 1.0)), SHOT[14], SHOT[16], -17, 0.1, 0.05, "morning birds")
bed(breeze(D(SHOT[16], TOTAL), rng(29), 0.5, 0.15, 800) + st(0.4 * crickets(D(SHOT[16], TOTAL), rng(30), 3)), SHOT[16], TOTAL, -18, 0.1, 0.02, "sunset: crickets")

for c in CUTS: put(whoosh(0.35, rng(c), 0.2, 400, 2200), fr(c) - 0.17, -22, 0.25 * ((c % 3) - 1))
cue(0, "a soft whoosh on every cut")
# 1: the hook
put(emu_boom(R, 3), fr(F["birds1"]), -9, 0, "emu drum-booms"); put(timpani(m2f(38), 0.8, R, 1.4), fr(F["beat"]), -14, 0)
put(slide_whistle(R, 900, 1500, 0.3), fr(F["army1"]), -18, 0.2, "gunner gulps (whistle up)")
put(glock(m2f(98), 0.5, R, 0.8), fr(F["guns1"]), -15, 0.2, "smug sparkle")
put(whoosh(0.5, R, 0.05, 900, 4000, tail=0.3), fr(SHOT[2]) - 0.04, -11, 0, "flash")
# 2: the farm
put(emu_boom(rng(51), 2), fr(F["emus2"]), -12, 0.2)
for k in range(5): put(boing(rng(52 + k), 160 + 30 * k, 0.3), fr(F["stormed"]) + 0.14 * k, -17, 0.5 * ((k % 3) - 1), "emus hop the fence" if k == 0 else None)
for k in range(6): put(crunch(rng(60 + k), 0.3), fr(F["wheat"]) + 0.2 + 0.35 * k, -15, 0.3, "pecking crunches" if k == 0 else None)
put(whoa(rng(66)), fr(F["vanish"]) - 0.05, -13, 0, "the farmer gasps")
# 3-4: the army
put(brass(m2f(50), 0.25, 0.8, R, "tuba"), fr(F["army3"]), -14, 0); put(brass(m2f(57), 0.25, 0.8, R, "tuba"), fr(F["army3"]) + 0.28, -14, 0, "tuba: the army")
put(snare(0.6, R), fr(F["soldiers3"]), -14, 0.1); put(snare(0.6, R), fr(F["soldiers3"]) + 0.15, -15, 0.1)
put(clink(R, 1800, 0.15, 0.9), fr(F["two"]), -13, 0.1, "gun clank"); put(clink(rng(70), 1600, 0.15, 0.9), fr(F["two"]) + 0.2, -13, -0.1)
put(ding(R), fr(F["machine3"]), -18, 0.1)
put(brass(m2f(62), 0.2, 0.7, R, "tuba"), fr(F["afternoon"]), -16, 0)
# 5: open fire (into the air), the jam
put(rattat(R, 9), fr(FIRE0), -6, 0.1, "RAT-TAT-TAT (into the air)")
put(clink(rng(80), 2600, 0.08, 1.3), fr(JAM), -5, 0.1, "CLICK! the jam"); put(clink(rng(81), 2200, 0.06, 1.0), fr(JAM) + 0.25, -10, 0.1)
put(slide_whistle(R, 1200, 500, 0.5), fr(JAM) + 0.35, -16, 0, "deflating whistle")
for k in range(3): put(whoa(rng(82 + k)), fr(F["shots"]) + 0.1 * k, -18, 0.4 * (k - 1))
# 6: scatter; the frying pan
for k in range(6): put(whoosh(0.3, rng(90 + k), 0.12, 700, 3500), fr(F["scatter"]) + 0.16 * k, -16, 0.7 * ((k % 2) * 2 - 1), "emus zip past" if k == 0 else None)
put(boing(R, 220, 0.5), fr(F["everywhere"]), -16, 0)
put(whoosh(0.4, rng(97), 0.2, 300, 1500), fr(F["frying"]), -10, 0, "pan swing"); put(whoosh(0.3, rng(98), 0.15, 800, 4000), fr(F["pan"]) + 0.15, -14, 0, "WHIFF")
put(st(rattle(0.8, rng(99), 50)) * 0.4, fr(F["pan"]) + 0.2, -22, 0)
# 7: CLANK, chase
put(hammer_hit(R, 1.2), fr(CLANK), -6, 0.1, "CLANK!"); put(clink(rng(100), 1400, 0.25, 1.0), fr(CLANK) + 0.02, -10, 0.1)
put(brass(m2f(55), 0.15, 0.7, R, "tuba"), fr(F["give"]), -15, 0); put(brass(m2f(62), 0.3, 0.8, R, "tuba"), fr(F["chase"]), -14, 0, "off they go")
# 8: the bumps
t = fr(SHOT[8]) + 0.15
while t < fr(SHOT[9]) - 0.2: put(boing(rng(int(t * 97)), 140 + 60 * ((t * 7) % 2), 0.28), t, -18, 0.2 * np.sin(t)); put(thud(rng(int(t * 31)), 90), t, -16, 0); t += 0.37
cue(fr(SHOT[8]), "bump boings")
put(brass(m2f(43), 0.5, 0.6, R, "tuba", fall=-30), fr(F["aim"]), -16, 0, "wah: can't aim")
put(whoosh(0.5, rng(110), 0.25, 500, 2500), fr(F["outrun"]), -13, 0.3, "the emu overtakes"); put(glock(m2f(98), 0.5, R, 0.8), fr(F["anyway"]) + 0.2, -16, 0.2)
# 9: retreat
put(hiss(R, 1.0), fr(SHOT[9]) + 0.2, -15, 0, "steam hiss")
for k, n in enumerate([55, 54, 53, 47]): put(brass(m2f(n), 0.35 if k < 3 else 0.9, 0.8, R, "tuba", fall=-60 if k == 3 else 0), fr(F["fall1"]) + 0.38 * k, -11, 0, "sad tuba: fall back" if k == 0 else None)
# 10: the scoreboard
put(thunk(R, 160, 1.4), fr(FLIP), -6, 0, "scoreboard flips"); put(ding(rng(120)), fr(FLIP) + 0.05, -12, 0)
put(emu_boom(rng(121), 4), fr(FLIP) + 0.1, -10, 0, "emus cheer (booms)")
for k in range(4): put(whoosh(0.25, rng(122 + k), 0.1, 1500, 5000) * 0.6, fr(FLIP) + 0.1 * k, -18, 0.5 * ((k % 2) * 2 - 1))
# 11-13: the gun, the swap, the mountain
put(clink(R, 1700, 0.2, 0.8), fr(F["jammed"]), -14, 0.1); put(glock(m2f(98), 0.5, R, 0.8), fr(F["jammed"]) + 0.1, -16, 0.2)
put(slide(R, 0.5), fr(SWAP), -10, 0, "the gun slides across")
put(timpani(m2f(45), 0.7, R, 1.4), fr(F["sandwiches"]) - 0.05, -12, 0, "sandwich mountain reveal")
for k, n in enumerate([86, 90, 93, 98]): put(glock(m2f(n), 0.5, R, 0.9), fr(F["sandwiches"]) + 0.06 * k, -15, 0.3)
put(ding(rng(130)), fr(F["deal"]), -12, 0, "DEAL!"); put(st(hurrah(rng(131), 160, 1.0)), fr(F["deal"]) + 0.15, -18, 0)
# 14: gone
put(st(crickets(0.9, rng(140), 1)), fr(F["gone"]) - 0.1, -15, 0, "awkward crickets"); put(brass(m2f(45), 0.5, 0.6, R, "tuba", fall=-20), fr(F["gone"]), -15, 0)
put(slide_whistle(R, 600, 1100, 0.4), fr(F["nobody"]), -18, 0)
# 15-16: the hats, the parade
put(pop(R), fr(HAT_ON), -9, 0, "hat pop"); put(glock(m2f(98), 0.5, R, 0.8), fr(HAT_ON) + 0.08, -15, 0.2)
put(pop(rng(150)), fr(F["second"]) + fr(2), -10, 0, "second hat pop"); put(glock(m2f(101), 0.5, R, 0.8), fr(F["second"]) + fr(2) + 0.08, -16, 0.2)
beat_t = 1 / 1.6
t = np.ceil(fr(F["all16"] - 3) / (beat_t / 2)) * (beat_t / 2)  # on the parade's footfalls (visual phase t * 1.6)
while t < fr(SHOT[17]) - 0.1:
    cs, pre = column_stomp(rng(int(t * 113)), 0.7, int(t * 3.2) % 2, 24, 0.006, 0.6, 1.0); put(cs, t - pre, -10, 0); t += beat_t / 2
cue(fr(F["all16"] - 3), "marching feet in step")
# 17-18: the narrator
put(crunch(R, 0.6), fr(F["because"]) - 0.25, -12, 0.1, "sandwich crunch"); put(crunch(rng(160), 0.5), fr(F["there"]) + 0.35, -14, 0.1)

# ---------------------------------------------------------------- music: comic military band in D, 112 bpm
BPM = 112; BEAT = 60 / BPM
mus = np.zeros((2, N + ns(4))); MR = rng(77)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
D2 = 38
MAJ = dict(bass=[0, 7, 12, 7, 5, 12, 7, 5, 7, 14, 12, 7, 0, 7, 4, 7],
           stabs=[(0.5, [66, 69, 74]), (1.5, [66, 69, 74]), (2.5, [67, 71, 74]), (3.5, [67, 71, 74]), (4.5, [69, 73, 76]), (5.5, [69, 73, 76]), (6.5, [66, 69, 74]), (7.5, [66, 69, 74])],
           hook=[(0, 74), (0.5, 78), (1, 81), (2, 78), (2.5, 76), (3, 74), (4, 76), (4.5, 78), (5, 79), (6, 78), (7, 74)])
MIN = dict(bass=[0, 0, 12, 0, 1, 1, 13, 1, 0, 0, 12, 0, 1, 1, 10, 1], stabs=[(0.5, [62, 65, 69]), (2.5, [63, 67, 70]), (4.5, [62, 65, 69]), (6.5, [63, 67, 70])],
           hook=[(0, 62), (1, 63), (2, 62), (3, 60), (4, 62), (6, 63), (7, 65)])
def section(t0, t1, k=MAJ, bass=True, chords=True, brushes=True, mel=False, vel=1.0, beat=BEAT, mel_fn="glock", march=False):
    b = t0
    while b < t1 - 0.05:
        for i, s in enumerate(k["bass"]):
            x = b + i * beat / 2
            if bass and x < t1:
                mput(brass(m2f(D2 + s), 0.18, 0.55 * vel, MR, "tuba") if march and i % 2 == 0 else pluck(m2f(D2 + s), 0.7 * vel, MR, 0.45, 0.6), x, 1.0, -0.15)
        if chords:
            for off, notes in k["stabs"]:
                if b + off * beat < t1:
                    for nn in notes: mput(vibes(m2f(nn), 0.24 * vel, MR, 0.4, damp=0.14), b + off * beat, 1.0, 0.25)
        if brushes:
            for j in range(8):
                if b + j * beat < t1:
                    mput(snare(0.35 * vel, MR) if march else brush(0.2 * vel * (1.2 if j % 2 else 0.8), MR, 0.3, swish=(j % 2 == 1)), b + j * beat, 1.0, 0.05)
        if mel:
            for off, nn in k["hook"]:
                if b + off * beat < t1:
                    x = glock(m2f(nn), 0.22 * vel, MR, 0.8) if mel_fn == "glock" else pluck(m2f(nn), 0.35 * vel, MR, 0.7, 0.85)
                    mput(x, b + off * beat, 1.0, 0.35)
        b += 8 * beat
sting = lambda t, notes=(62, 66, 69, 74), lo=38, g=1.0: (mput(timpani(m2f(lo), 0.9 * g, MR, 1.8), t), [mput(vibes(m2f(n), 0.5 * g, MR, 1.4), t, 1.0, 0.2) for n in notes])
mput(pad([m2f(n) for n in (50, 57, 62, 66)], fr(SHOT[2]) + 0.2, 0.3, MR, 0.3, 0.3), 0.0); sting(fr(F["guns1"]), (62, 66, 69, 74), g=0.7)
section(fr(SHOT[2]), fr(SHOT[5]) - 0.05, MAJ, mel=True)                                          # the farm, the army: comic band
section(fr(SHOT[5]), fr(JAM), MIN, chords=True, brushes=False, mel=True, vel=0.8, mel_fn="pluck") # the ambush: sneaky
sting(fr(JAM), (62, 63, 66, 69), lo=37, g=0.8)
section(fr(F["shots"]) + 0.3, fr(SHOT[9]), MAJ, mel=True, vel=1.0, beat=BEAT * 0.8)               # scatter + chase: faster
mput(pad([m2f(n) for n in (50, 53, 57, 62)], fr(SHOT[10]) - fr(SHOT[9]), 0.3, MR, 0.3, 0.3), fr(SHOT[9]))  # the retreat: deflated pad
sting(fr(FLIP), (66, 69, 74, 78), g=0.9)
section(fr(SHOT[11]), fr(SHOT[14]), MAJ, chords=False, brushes=True, mel=True, vel=0.85)          # the swap: light
mput(pad([m2f(n) for n in (50, 54, 57, 62)], fr(SHOT[15]) - fr(SHOT[14]), 0.25, MR, 0.4, 0.3), fr(SHOT[14]))   # morning: a held pad
section(fr(SHOT[15]), fr(SHOT[17]), MAJ, mel=True, vel=1.0, march=True)                           # hats + parade: march (tuba + snare)
mput(pad([m2f(n) for n in (50, 57, 62, 69)], DUR - fr(SHOT[17]) + 0.5, 0.3, MR, 0.2, 0.2), fr(SHOT[17]))       # the narrator: suspended pad, cut hard
mus = mus[:, :N]
ir = make_ir(0.9, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]
cue(fr(SHOT[2]), "music: comic band"); cue(fr(SHOT[5]), "sneaky ambush"); cue(fr(JAM), "sting: the jam"); cue(fr(F["shots"]), "faster band: scatter + chase")
cue(fr(SHOT[9]), "deflated pad: retreat"); cue(fr(FLIP), "victory sting"); cue(fr(SHOT[11]), "light band: the swap"); cue(fr(SHOT[15]), "march: the hats and the parade")
cue(fr(SHOT[17]), "suspended pad to the hard cut")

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
tail = ns(0.012); mix[:, N - tail:] *= np.linspace(1, 0, tail)[None, :]   # hard cut, just no click
g = dbg(-14.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max(0)
lim = dbg(-1.2); gain = np.minimum(1, lim / np.maximum(pk, 1e-9))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004))
mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# The War Australia Lost to Birds - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
