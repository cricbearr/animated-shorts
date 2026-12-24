# Sound for "Why Nobody Entered This House": the owner's voice take, an original score and synthesized SFX.
# First half: wind, crickets, a low drone and a music box that never finishes its tune. Shot 18 lets go of it. From the BARBER sign on the same
# tune comes back in major, as a barbershop shuffle. The last second sinks into the wind and the drone of frame 0, so the loop closes.
# No synthesized voices, laughs or crowd chatter. Times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`).
# Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit. Usage: node cuts.mjs && python3 make_audio.py
import os, sys, json
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import pluck, vibes, glock, brush, timpani, m2f, musicbox, triangle, cymbal
from sfx_gen import whoosh, breeze, clink, bird_chirps, bubbles, creak, flag_flutter, wood_crack, crickets, hammer_hit, stroll_step, bolt_snap, timber_tear

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line): return [w["e"] for w in WORDS if w["line"] == line][-1]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]; MY, BD, VN, TR = CJ["mayor"], CJ["bird"], CJ["vine"], CJ["tear"]; RUN = CJ["runs"]
L = {i: at(i) for i in range(1, 22)}
cues = []
def cue(t, name): cues.append((t, name))
v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav")); v = v.mean(0) if v.ndim > 1 else v; v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0); words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX
_creak = creak
def creak(*k): y = _creak(*k); return y / (np.abs(y).max() + 1e-9) * 0.55  # old wood carries this story: every creak at one known level
def addm(out, x, t):
    i = max(0, ns(t)); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += x[:n]
def thump(r, f=70, dur=0.35, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 1.8, f, len(t)))) * np.exp(-t / 0.09) + 0.5 * lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.025)) * k, 0.001, 0.05)
def slam(r, k=1.0):  # a wooden door
    y = np.zeros(ns(0.7)); addm(y, thump(r, 62, 0.6, 1.2), 0); addm(y, wood_crack(r) * 0.4, 0); addm(y, thump(r, 140, 0.2, 0.5), 0.03)
    for i in range(3): addm(y, clink(r, 1500 + 400 * i, 0.05, 0.8) * 0.12, 0.03 + 0.03 * i)
    return y * k
def snip(r, k=1.0, big=False):  # blades: a dry double click; the giant ones ring
    y = np.zeros(ns(0.5 if big else 0.16)); s = 0.62 if big else 1; addm(y, clink(r, 4200 * s, 0.09 if big else 0.03, 1.2) * 0.5, 0); addm(y, clink(r, 5700 * s, 0.14 if big else 0.03, 1.2) * 0.45, 0.06 if big else 0.05); t = tt(0.11); addm(y, bp(r.standard_normal(len(t)), 1500 if big else 1800, 7500) * np.sin(np.pi * t / 0.11) * 0.4, 0.0); return y * k
def heart(r, k=1.0):
    y = np.zeros(ns(0.5)); addm(y, thump(r, 46, 0.26, 1.0), 0); addm(y, thump(r, 52, 0.22, 0.6), 0.2); return lp(y, 220) * k
def rustle(dur, r, k=1.0, lo=1500, hi=7500):  # leaves
    t = tt(dur); n = len(t); return fades(bp(r.standard_normal(n), lo, hi) * np.maximum(0, smooth_noise(n, r, 22)) ** 1.5 * np.sin(np.pi * t / dur) ** 0.5 * 0.8 * k, 0.02, 0.08)
def rip(dur, r, k=1.0):  # cloth tears
    t = tt(dur); n = len(t); g = 0.5 + 0.5 * signal.sawtooth(phase(np.geomspace(55, 120, n))); return fades(bp(r.standard_normal(n), 700, 5200) * g * (0.5 + 0.5 * t / dur) * 0.8 * k, 0.01, 0.06)
def puff(r, k=1.0): t = tt(0.4); return fades(bp(r.standard_normal(len(t)), 260, 2400) * np.exp(-((t - 0.07) / 0.06) ** 2) * 1.1 * k, 0.005, 0.1)
def flare(dur, r, k=1.0): t = tt(dur); return fades((bp(r.standard_normal(len(t)), 900, 6000) * np.exp(-t / 0.13) * 0.7 + lp(r.standard_normal(len(t)), 420) * 0.5 * np.exp(-t / 0.5)) * k, 0.01, 0.15)
def pop(k=1.0): t = tt(0.09); return fades(np.sin(phase(np.geomspace(380, 1150, len(t)))) * np.exp(-t / 0.03) * k, 0.001, 0.02)
def squeak(dur, r, f0, f1, k=1.0): t = tt(dur); f = np.geomspace(f0, f1, len(t)) * (1 + 0.02 * smooth_noise(len(t), r, 30)); return fades((np.sin(phase(f)) + 0.4 * np.sin(phase(2.01 * f))) * (0.6 + 0.4 * smooth_noise(len(t), r, 40)) * 0.3 * k, 0.02, 0.05)

sfx = np.zeros((2, N)); room = np.zeros((2, N)); R = rng(73); hall = make_ir(1.5, 11)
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
IN, SIGN, DAY, NIGHT = SHOT["inside"][0], SHOT["sign"][0], SHOT["street"][0], RUN[2]["f"] + 14
# air: night on the hill, then shut-in quiet, then the hill again, then morning; the last second is the night of frame 0
night = lambda a, b, s: 0.75 * breeze(D(a, b), rng(s), 0.9, 0.3, 800) + 0.3 * st(crickets(D(a, b), rng(s + 1), 3))
EVE, TON = RUN[0]["f"] + 14, RUN[1]["f"] + 16
bed(night(0, EVE, 3), 0, EVE, -22, 0.0, 0.2, "night on the hill: wind, crickets"); bed(0.5 * breeze(D(EVE, TON), rng(5), 0.6, 0.2, 900) + 0.3 * st(bird_chirps(D(EVE, TON), rng(6), 0.3)), EVE, TON, -27, 0.1, 0.1)
bed(night(TON, IN, 7), TON, IN, -23, 0.1, 0.1); bed(lp(breeze(D(IN, SIGN), rng(9), 0.8, 0.25, 500), 420), IN, SIGN, -25, 0.1, 0.1); bed(night(SIGN, DAY, 11), SIGN, DAY, -25, 0.1, 0.2)
bed(0.35 * breeze(D(DAY, NIGHT), rng(13), 0.6, 0.2, 900) + 0.65 * st(bird_chirps(D(DAY, NIGHT), rng(14), 0.45)), DAY, NIGHT, -26, 0.2, 0.25, "morning: birds"); bed(night(NIGHT - 6, TOTAL, 15), NIGHT - 6, TOTAL, -22, 0.3, 0.0, "the night comes back, into frame 0")
for c in CUTS: put(whoosh(0.28, rng(c), 0.2, 400, 1800), fr(c) - 0.14, -31, 0.25 * ((c % 3) - 1))
# the time runs: a long breath of air, a hurry of small ticks, leaves that creep (forwards) or let go (backwards)
def run_time(i, g, name):
    a, n = RUN[i]["f"], RUN[i]["n"]; d = fr(n); put(whoosh(d + 0.3, rng(230 + i), 0.55, 260, 2600 if i else 3200, tail=0.3), fr(a) - 0.1, -13 + g, 0.0, name); put(rustle(d, rng(233 + i), 1.1), fr(a), -14 + g, 0.15)
    for k in range(9): u = (k + 0.5) / 9; put(clink(rng(236 + 10 * i + k), 2100 + 500 * (k % 2), 0.025, 0.7), fr(a + n * (0.5 + 0.5 * np.sign(u - 0.5) * abs(2 * u - 1) ** 1.6)), -20 + g, 0.3 * (-1) ** k)
run_time(0, 0, "twenty years run backwards"); run_time(1, 0, "and on again, into tonight"); run_time(2, -2, "the time runs once more")
# the end runs backwards: window down, ivy up, three boards back on the door, the door shut
R2 = RUN[2]["f"]; put(creak(0.22, rng(310), 150, 260), fr(R2 + 10), -15, -0.3, "the window goes down"); put(rustle(0.55, rng(311), 1.2), fr(R2 + 9), -13, 0.2, "the ivy flies back up")
for i in range(3): put(thump(rng(312 + i), 170 - 15 * i, 0.12, 0.8), fr(R2 + 17 + 1.6 * i), -14, 0.1 * (i - 1), "the boards jump back" if i == 0 else None)
put(slam(rng(316), 0.6), fr(R2 + 22), -13, 0.05, "the door falls shut")
put(whoosh(1.0, rng(262), 0.55, 180, 900, tail=0.3), fr(SHOT["door"][0]), -20, 0.2, "whoosh: along the wall to the door")
# 1-2 the hill, the window, two eyes
put(whoosh(1.5, rng(20), 0.62, 180, 900, tail=0.3), fr(SHOT["window"][0]), -17, -0.2, "whoosh: over the grass to the window"); put(creak(0.7, rng(21), 60, 95), fr(70), -26, 0.3); put(whoosh(0.7, rng(22), 0.5, 2200, 6500, tail=0.3), fr(L[2] - 9), -16, 0.0, "a breath behind the glass"); put(thump(rng(23), 40, 0.6, 1.0), fr(L[2]), -10, 0.0, "two eyes open")
put(rustle(1.1, rng(24)), fr(SHOT["door"][0] + 8), -27, 0.1); put(creak(0.8, rng(25), 45, 70), fr(SHOT["door"][0] + 30), -25, 0.1)
# 4 the mayor
put(creak(0.45, rng(30), 120, 230), fr(MY["turn"] - 8), -7, 0.15, "the door opens by itself")
for i, f in enumerate(range(MY["turn"] + 6, MY["shut"], 7)): put(stroll_step(rng(31 + i), 0.4), fr(f), -15 - i)
put(slam(rng(35)), fr(MY["shut"] + 4), -10, 0.05, "SLAM: the door shuts behind the mayor"); put(slam(rng(36), 0.6), fr(MY["burst"] - 4), -13, 0.1); put(slam(rng(37), 1.1), fr(MY["burst"] + 2), -6, 0.2, "BANG: and out he comes")
for i, f in enumerate(range(MY["burst"] + 3, MY["stop"], 3)): put(stroll_step(rng(40 + i), 0.9), fr(f), -11)
put(whoosh(0.5, rng(46), 0.5, 300, 2400), fr(MY["burst"] + 2), -13); put(squeak(0.18, rng(47), 900, 500), fr(MY["stop"] - 2), -19, 0.0, "he skids to a stop"); put(snip(rng(48)), fr(at(4, 13) - 1), -15, 0.1); put(pop(0.7), fr(MY["sad"]), -20)
# 5 hammers on the words
for i, f in enumerate([at(5, k) for k in (1, 2, 3, 4, 5, 6)]): put(hammer_hit(rng(50 + i), 0.9), fr(f), -9, -0.35 if i % 2 == 0 else 0.35, "hammers on the words" if i == 0 else None); put(thump(rng(56 + i), 120, 0.18, 0.6), fr(f), -13)
put(bubbles(0.35, rng(62), 26, 500, 1500, (0.008, 0.02)), fr(at(5, 7) + 34), -23, 0.35, "sluuurp: KC and his chai")
# 6 the dog
for i in range(5): put(stroll_step(rng(264 + i), 0.35), fr(L[6] - 10 + 6 * i), -18, -0.4 + 0.12 * i, "small steps: somebody does go near it" if i == 0 else None)
for i in range(4): put(clink(rng(270 + i), 3400 + 250 * (i % 3), 0.06, 0.9), fr(L[6] - 4 + 6 * i), -27, -0.4 + 0.1 * i)
for i in range(6): put(clink(rng(64 + i), 3400 + 250 * (i % 3), 0.06, 0.9), fr(at(6, 5) - 4 + 5 * i), -25, -0.2 + 0.08 * i, "a dog tag jingles" if i == 0 else None)
put(whoosh(0.8, rng(70), 0.5, 200, 1100), fr(SHOT["hole"][0]), -20); put(wood_crack(rng(71)) * 0.7, fr(at(6, 8)), -13, 0.1, "crack: he squeezes through the broken board"); put(creak(0.5, rng(72), 150, 240), fr(at(6, 9)), -18, 0.1)
for i in range(4): put(rustle(0.09, rng(73 + i), 1.2, 700, 3000), fr(at(6, 8) + 4 + 5 * i), -17, 0.1)
put(thump(rng(78), 38, 0.8, 1.0), fr(at(6, 14)), -11, 0.0, "something looks back")
# 7 the candle, and through the flame
put(flare(0.8, rng(80)), fr(SHOT["candle"][0] - 1), -15, 0.2, "a match"); put(whoosh(0.9, rng(81), 0.75, 240, 2600, tail=0.35), fr(IN) - 0.62, -3, 0.0, "whoosh: through the flame"); put(flare(0.5, rng(82)), fr(IN) - 0.05, -13)
# 8-12 inside
put(creak(0.6, rng(90), 48, 80), fr(IN + 16), -19, -0.4, wet=True)
for i, n in enumerate((6, 7, 8)): put(snip(rng(92 + i), 1.0, True), fr(at(8, n) - 1), 1, 0.1, "SNIP. Snip. Snip." if i == 0 else None, wet=True); put(thump(rng(95 + i), 48, 0.4, 0.7), fr(at(8, n) - 1), -13)
put(thump(rng(99), 85, 0.2, 0.7), fr(at(9, 6) - 2), -8, 0.1, "clunk: the pedal", wet=True); put(creak(1.9, rng(100), 38, 74), fr(at(9, 6) + 4), 3, 0.0, "the chair turns", wet=True); put(thump(rng(101), 70, 0.3, 0.8), fr(at(9, 6) + 62), -12, 0.0, wet=True)
put(thump(rng(102), 36, 0.9, 1.1), fr(L[10] + 4), -8, 0.0, "a voice", wet=True); put(puff(rng(103)), fr(at(11, 2)), -9, 0.1, "pfff: the candle goes out"); put(whoosh(0.7, rng(104), 0.3, 300, 1300, tail=0.4), fr(at(11, 2) - 3), -16)
f = at(11, 2) + 14; k = 0
while f < L[13] + 8: put(heart(rng(110 + k)), fr(f), -7 + min(3, 0.5 * k), 0.0, "her heart" if k == 0 else None); f += max(13, 24 - 1.6 * k); k += 1
# 13 the brush, the scream, the curtain
put(rustle(0.8, rng(130), 0.8, 2200, 8000), fr(at(13, 1)), -20, -0.3, "something soft on her neck"); SC = at(13, 7); put(whoosh(0.7, rng(131), 0.3, 500, 4200, tail=0.4), fr(SC - 3), -9, 0.0, "she jumps"); put(whoosh(0.5, rng(132), 0.45, 400, 3200), fr(SHOT["curtain"][0]) - 0.3, -13, 0.3)
put(rip(fr(TR["let"] - TR["rip"]) + 0.15, rng(133)), fr(TR["rip"]), -1, 0.25, "RIIIP: the curtain")
for i in range(8): put(clink(rng(135 + i), 2300 + 170 * (i % 4), 0.09, 1.0), fr(TR["rip"] + 1 + 1.5 * i), -10, 0.1 + 0.07 * i, "the rings pop off" if i == 0 else None)
put(thump(rng(145), 60, 0.5, 0.9), fr(TR["let"] + 6), -13, 0.3); put(rustle(0.6, rng(146), 0.8, 400, 2200), fr(TR["let"] + 2), -17, 0.3)
# 14-16 the dog, the parrot, the evidence
put(rustle(0.3, rng(275), 0.8, 900, 4200), fr(at(14, 8) + 5), -20, 0.1); put(whoosh(0.7, rng(276), 0.5, 220, 1300), fr(SHOT["offer"][0]), -22); [put(stroll_step(rng(277 + i), 0.35), fr(SHOT["offer"][0] + 2 + 4 * i), -19, -0.4) for i in range(2)]; put(rustle(0.35, rng(279), 0.9, 700, 3200), fr(at(15, 11) + 3), -13, -0.3, "both hands on her hair")
put(whoosh(0.9, rng(150), 0.5, 200, 1200), fr(SHOT["haircut"][0]), -21)
for i in range(3): put(clink(rng(151 + i), 3500 + 200 * i, 0.05, 0.9), fr(at(14, 8) + 9 + 4 * i), -24, -0.1)
put(rustle(0.4, rng(155), 1.0, 900, 4200), fr(BD["turn"]), -11, 0.0, "feathers: he turns only his head"); put(pop(0.8), fr(BD["front"] + 2), -13); put(rustle(0.25, rng(156), 1.0, 900, 4200), fr(BD["comb"]), -17); put(clink(rng(157), 2600, 0.05, 0.6), fr(BD["comb"] + 7), -13, 0.2, "the comb")
put(thump(rng(160), 95, 0.2, 0.9), fr(L[16] + 8), -9, 0.1, "clunk: the pedal again"); put(creak(0.6, rng(161), 70, 150), fr(L[16] + 10), -7)
for i, q in enumerate((3, 10, 17)): put(snip(rng(162 + i), 0.9, i == 0), fr(at(16, 2) + q), -4, -0.1, "clack, clack: his beak" if i == 0 else None)
put(rustle(0.5, rng(166), 0.9, 500, 2600), fr(at(16, 4) - 5), -10, 0.2, "the last of the curtain slides off"); put(glock(m2f(91), 0.3, R, 0.7), fr(at(16, 4) + 8), -17, 0.1)
# 17 the sign
for i, f in enumerate((21, 22.6, 24.4)): put(thump(rng(281 + i), 170 - 20 * i, 0.22, 0.9), fr(VN["shove"] + f), -10 - i, -0.3 + 0.1 * i, "the boards land" if i == 0 else None); put(wood_crack(rng(284 + i)) * 0.35, fr(VN["shove"] + f), -14, -0.3 + 0.1 * i)
put(bolt_snap(rng(170)) * 0.6, fr(VN["shove"]), -12, 0.1, "the nails give"); put(slam(rng(171), 1.1), fr(VN["shove"] + 2), -5, 0.1, "CRACK: she shoves the door open"); put(timber_tear(rng(172), 0.5) * 0.6, fr(VN["shove"] + 1), -14, 0.0)
put(rustle(0.75, rng(173), 1.3), fr(VN["sign"] - 3), -8, 0.0, "the vine tears off the sign"); put(rustle(0.6, rng(174), 1.1), fr(VN["pole"]), -11, 0.35); put(rustle(0.35, rng(175), 1.4, 500, 4000), fr(VN["clear"] + 6), -12, 0.35); put(thump(rng(176), 90, 0.25, 0.6), fr(VN["clear"] + 7), -15, 0.35)
for i in range(5): put(squeak(0.12, rng(178 + i), 1300 + 60 * i, 1700 + 60 * i), fr(VN["pole"] + 5 + 7 * i), -26 - i, 0.4, "the pole spins free" if i == 0 else None)
put(squeak(0.22, rng(185), 420, 700), fr(at(17, 7) - 2), -14, -0.4, "the window goes up"); put(thump(rng(186), 150, 0.15, 0.8), fr(at(17, 7) + 7), -14, -0.4); put(whoosh(0.7, rng(187), 0.5, 250, 1400), fr(SHOT["open"][0]), -19, -0.2); put(rustle(0.2, rng(188), 1.0, 900, 4200), fr(at(17, 11)), -18, -0.1)
# 18-21 the town
for i, f in enumerate(range(DAY + 4, DAY + 100, 9)): put(stroll_step(rng(190 + i), 0.5), fr(f), -17, -0.3 + 0.05 * i, "he strolls past" if i == 0 else None)
put(whoosh(1.2, rng(205), 0.5, 220, 1300), fr(SHOT["queue"][0] + 2), -19, 0.0, "whoosh: up the hill, along the queue")
C1, C2 = at(20, 1) + 8, at(20, 4) + 5  # the two cuts, as in world.ts
put(rustle(0.32, rng(208), 0.8, 1200, 5200), fr(L[20] - 1), -15, 0.1, "the comb goes through his hair"); put(rustle(0.2, rng(209), 0.9, 1500, 6000), fr(C1 + 8), -16, 0.1)
for i, f in enumerate((C1, C2)): put(snip(rng(210 + i), 1.0, True), fr(f - 1), -5, 0.2, "snip: one side" if i == 0 else "snip: all of it"); put(rustle(0.45, rng(213 + i), 1.0, 500, 2600), fr(f + 2), -12, 0.1)
put(pop(0.8), fr(C2 + 1), -13, 0.0, "the topknot jumps up")
for i in range(5): put(stroll_step(rng(290 + i), 0.6), fr(SHOT["line"][0] + 1 + 5 * i), -14, 0.05, "the mayor and the dog come out" if i == 0 else None)
for i in range(4): put(clink(rng(296 + i), 3400 + 250 * (i % 3), 0.06, 0.9), fr(SHOT["line"][0] + 3 + 6 * i), -26, -0.35)
for i in range(2): put(rustle(0.25, rng(303 + i), 0.9, 700, 3200), fr(at(21, 3) + 4 + 2 * i), -14, 0.35 - 0.7 * i, "hands on their own hair" if i == 0 else None)
put(whoosh(0.4, rng(295), 0.5, 400, 3000), fr(SHOT["next"][0] - 1), -15, -0.3, "all heads turn to the window")
put(pop(0.7), fr(at(21, 5) + 5), -17); put(rustle(0.2, rng(220), 1.0, 900, 4200), fr(at(21, 5) + 4), -18); put(thump(rng(221), 44, 0.7, 1.0), fr(at(21, 7) + 11), -10, 0.0, "the word lands on them")
sfx += room + 0.55 * convolve_st(room, hall)[:, :N]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(4))); MR = rng(97)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
def drone(a, b, notes, k=1.0, fin=1.0, fout=0.6, dark=360):  # a low, slowly beating bed
    d = fr(b - a); t = tt(d); y = np.zeros((2, len(t)))
    for j, n in enumerate(notes):
        f = m2f(n)
        for c, det in ((0, 0.9971), (1, 1.0031)): y[c] += (signal.sawtooth(phase(np.full(len(t), f * det)) + j) * 0.5 + np.sin(2 * np.pi * f * det * t + j)) / len(notes)
    y = np.array([lp(c, dark) for c in y]) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.23 * t + 0.6)); e = np.ones(len(t)); fi, fo = ns(fin), ns(fout)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[-fo:] = np.linspace(1, 0, fo)
    place(mus, y * e * k * 0.5, fr(a), 1.0)
def cluster(t, notes, k=1.0, lo=26): mput(timpani(m2f(lo), 0.9 * k, MR, 2.0), t); [mput(vibes(m2f(n), 0.42 * k, MR, 1.6), t, 1.0, 0.3 * (-1) ** i) for i, n in enumerate(notes)]
# the tune, in the minor, on a tired music box; it always stops one note early
EERIE = [(0, 74), (0.5, 77), (1.0, 81), (1.75, 80), (2.5, 77), (3.0, 74), (3.75, 73)]
def box(t0, k=1.0, up=0, n=7, slow=1.0): [mput(musicbox(m2f(x + up), 0.42 * k, MR, 2.0), t0 + b * 0.62 * slow, 1.0, 0.25 * (-1) ** i) for i, (b, x) in enumerate(EERIE[:n])]
drone(0, SHOT["mayor"][0], [38, 45], 0.8, 0.0, 0.3); box(0.35, 0.9); cue(0.0, "music: a low drone, a tired music box"); cluster(fr(L[2]), (62, 63, 69), 0.6); box(fr(L[3]) + 0.1, 0.7, 0, 6)
POMP = [43, 43, 50, 50, 43, 43, 50, 55]  # the mayor's march, two bars, cut off by the door
for i, n in enumerate(POMP[:6]):
    t = fr(L[4] - 1) + i * 0.24
    if t < fr(MY["shut"]) - 0.05: mput(pluck(m2f(n), 0.75, MR, 0.35, 0.5), t, 1.0, -0.15); mput(vibes(m2f([67, 71, 74][i % 3]), 0.2, MR, 0.3, damp=0.12), t + 0.12, 1.0, 0.2)
cue(fr(L[4]), "a puffed-up little march"); cluster(fr(MY["burst"] + 1), (59, 60, 66), 1.0)
for i, n in enumerate((71, 70, 69, 68)): mput(pluck(m2f(n - 12), 0.5, MR, 0.5, 0.4), fr(at(4, 13)) + i * 0.24, 1.0, -0.1)
drone(L[5] - 4, IN, [38, 41], 0.7, 0.5, 0.2)
for i, k in enumerate((1, 2, 3, 4, 5, 6)): mput(timpani(m2f(38 if i % 2 else 33), 0.5, MR, 0.8), fr(at(5, k)))
box(fr(at(5, 7)) + 0.1, 0.55, -12, 5); box(fr(L[6]) + 0.15, 0.7, 5, 6, 0.8); cluster(fr(at(6, 14)), (61, 62, 68), 0.45); box(fr(L[7]) + 0.2, 0.6, 0, 5)
drone(IN, at(11, 2), [33, 34, 45], 0.95, 0.15, 0.08, 300); cue(fr(IN), "inside: the drone goes sour")
for i in range(3): cluster(fr(at(8, 6 + i) - 1), (50, 51), 0.5, 26 + i)
for i, n in enumerate((62, 63, 64, 65, 66, 67, 68, 69)): mput(vibes(m2f(n), 0.13 + 0.025 * i, MR, 1.4), fr(at(9, 6)) + i * 0.24, 1.0, 0.4 * (-1) ** i)
cluster(fr(L[10] + 2), (49, 55, 56), 0.8); drone(at(11, 2) + 20, SC, [29, 30], 0.8, 1.2, 0.05, 240); cluster(fr(SC - 1), (72, 73, 78, 79, 84), 1.3, 31); cue(fr(SC - 1), "the scare")
for i in range(9): mput(vibes(m2f(66 + i), 0.24, MR, 0.5), fr(TR["grab"]) + i * 0.055, 1.0, -0.4 + 0.1 * i)
for i, n in enumerate((62, 69, 74, 78, 81, 86, 90)): mput(vibes(m2f(n), 0.32, MR, 2.4), fr(L[14] - 2) + i * 0.07, 1.0, -0.5 + 0.16 * i)
cue(fr(L[14] - 2), "moonlight"); [mput(pluck(m2f(n), 0.55, MR, 0.5, 0.5), fr(at(14, 9)) + i * 0.26, 1.0, 0.1) for i, n in enumerate((55, 54, 53, 52))]; mput(pluck(m2f(40), 0.7, MR, 0.8, 0.3), fr(at(14, 9)) + 4 * 0.26)
# the parrot: the same tune, plucked, dry, in no hurry
BEAT = 60 / 112; TUNE = [(0, 74), (0.67, 77), (1, 79), (1.67, 81), (2, 79), (2.67, 77), (3, 74), (4, 72), (4.67, 74), (5, 76), (5.67, 79), (6, 77), (7, 74)]
for i in range(8):
    t = fr(BD["turn"] + 10) + i * BEAT
    if t < fr(L[16]): mput(pluck(m2f([46, 53, 50, 53][i % 4]), 0.55, MR, 0.35, 0.5), t, 1.0, -0.2); mput(brush(0.14, MR, 0.25, swish=i % 2 == 1), t)
cue(fr(BD["turn"] + 10), "the same tune, plucked, bored")
for i, k in enumerate((0, 2, 4)): cluster(fr(at(16, k)), ((58, 62, 65), (59, 63, 66), (60, 64, 67))[i], 0.55, (34, 35, 36)[i])
# the barbershop shuffle, B flat major: bass on 1 and 3, chords off the beat, the tune whole at last
CH = [(46, (65, 70, 74)), (43, (65, 70, 74)), (48, (64, 70, 74)), (41, (63, 69, 72))]
def shuffle(t0, t1, vel=1.0, lead="glock", chords=True, brushes=True, up=0):
    bar = 0; t = t0
    while t < t1 - 0.05:
        root, ch = CH[bar % 4]
        for b, n in ((0, root), (1, root + 7)):
            x = t + b * BEAT
            if x < t1: mput(pluck(m2f(n - (12 if n > 46 else 0)), 0.75 * vel, MR, 0.42, 0.45), x, 1.0, -0.15)
            if chords and x + 0.5 * BEAT < t1: [mput(vibes(m2f(c), 0.19 * vel, MR, 0.35, damp=0.13), x + 0.5 * BEAT, 1.0, 0.25) for c in ch]
            if brushes and x < t1: mput(brush(0.2 * vel, MR, 0.28, swish=b == 1), x, 1.0, 0.05); mput(brush(0.1 * vel, MR, 0.16), x + 0.67 * BEAT, 1.0, 0.1)
        t += 2 * BEAT; bar += 1
    if lead:
        t = t0
        while t < t1:
            for b, n in TUNE:
                x = t + b * BEAT
                if x < t1: mput(glock(m2f(n + 12 + up), 0.22 * vel, MR, 0.8) if lead == "glock" else pluck(m2f(n + up), 0.42 * vel, MR, 0.7, 0.8), x, 1.0, 0.3)
            t += 8 * BEAT
REV = fr(at(17, 6)); [mput(vibes(m2f(n), 0.4, MR, 1.6), fr(VN["pole"]) + i * 0.06, 1.0, -0.3 + 0.12 * i) for i, n in enumerate((58, 62, 65, 70, 74, 77))]; mput(timpani(m2f(34), 0.7, MR, 1.6), fr(VN["pole"])); drone(SIGN, VN["pole"], [34, 41], 0.6, 0.1, 0.2)
shuffle(REV, fr(DAY) - 0.02, 0.8, "pluck"); cue(REV, "BARBER: the tune in major, a barbershop shuffle"); shuffle(fr(DAY), fr(at(21, 4)), 1.0, "glock"); cue(fr(DAY), "the whole town, the whole tune")
for i, n in enumerate((74, 72, 70)): mput(pluck(m2f(n - 12), 0.45, MR, 0.4, 0.5), fr(at(21, 4)) + i * 0.17)
cluster(fr(at(21, 6)), (58, 62, 65, 68), 0.45, 34); drone(NIGHT - 10, TOTAL, [38, 45], 0.8, 0.35, 0.0); cue(fr(at(21, 4)), "the tune stops one note early again"); mput(musicbox(m2f(73), 0.4, MR, 1.2), DUR - 0.62, 1.0, 0.2)
mus = mus[:, :N]; mus = 0.8 * mus + 0.2 * convolve_st(mus, make_ir(1.1, 3))[:, :N]
# black for a moment when the flame dies: no music, only a heart
q = np.ones(N); a, b = ns(fr(at(11, 2) + 1)), ns(fr(at(11, 2) + 22)); q[a:b] = np.maximum(0, 1 - np.arange(b - a) / ns(0.3)); mus *= q[None, :]; cue(fr(at(11, 2) + 8), "nothing")

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"house", "hill", "whispers", "you're", "next", "nobody", "mayor", "screaming", "half", "beard", "nailed", "dark", "dog", "squeezes", "board", "back", "candle", "climbs", "chair", "turns", "around", "sit", "down", "out", "still", "hurt", "neck", "screams", "curtain", "moonlight", "terrible", "haircut", "parrot", "top", "mirrors", "scissors", "haunted", "barbershop", "closed", "hair", "knees", "town", "lined", "first", "hears"}
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
    if norm(w["w"]) in KEYW: deep[ns(max(0, w["s"] - 0.12)):ns(min(DUR, w["e"] + 0.05))] = 1
sm = lambda x, d: np.convolve(x, np.ones(ns(d)) / ns(d), "same"); key, deep = sm(key, 0.12), sm(deep, 0.1)
mus *= dbg(-5.0 * key - 4.0 * deep)[None, :]; sfx *= dbg(-3.0 * key - 4.0 * deep)[None, :]
vl = integrated(voice); mus *= dbg((vl - 10.0) - integrated(mus)); sfx *= dbg((vl - 9.5) - integrated(sfx))
mix = voice + mus + sfx; e = ns(0.004); mix[:, :e] *= np.linspace(0, 1, e)[None, :]; mix[:, N - e:] *= np.linspace(1, 0, e)[None, :]  # both ends meet at zero: no click in the loop
g = dbg(-14.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
up = signal.resample_poly(mix, 4, 1, axis=-1); gain = np.minimum(1, dbg(-1.2) / np.maximum(np.abs(up).max(0), 1e-9)); gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004)); mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# Why Nobody Entered This House - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 22): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
edge = np.abs(mix[:, 0] - mix[:, -1]).max(); print("step at the loop", round(float(edge), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
