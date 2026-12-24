# Sound for "Why She Watered a Rock Every Night": the owner's voice take, an original score and synthesized SFX.
# Her tune (plucked, G major) belongs to the watering and always stops one note early; the mayor has a puffed-up little march. Before the crack there is nothing at all.
# After it her tune is whole for the first time; at the end it stops early again and frame 0 takes it up, so the loop closes.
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
from sfx_gen import whoosh, breeze, clink, bird_chirps, bubbles, creak, wood_crack, crickets, hammer_hit, stroll_step, bolt_snap, timber_tear, boot, chain_whip

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS, LAUGH = B["TOTAL"], B["WORDS"], B["LAUGH"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line): return [w["e"] for w in WORDS if w["line"] == line][-1]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]; HM, RP, CK, UN = CJ["hammer"], CJ["rope"], CJ["crack"], CJ["unveil"]
L = {i: at(i) for i in range(1, 20)}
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
def shower(dur, r, k=1.0):  # a watering can on stone: a soft hiss full of tiny drops
    n = ns(dur); y = 0.16 * bp(r.standard_normal(n), 1800, 8000) * (0.8 + 0.2 * smooth_noise(n, r, 6)); y += 0.55 * bubbles(dur, r, 42, 900, 4200, (0.003, 0.012))[:n] if len(bubbles(0.2, r, 10)) else 0; return y * k
def stream(dur, r, f0=500, f1=1000, k=1.0):  # a tap into a can that fills: the note climbs
    n = ns(dur); y = 0.1 * bp(r.standard_normal(n), 900, 6000); c = bubbles(dur, r, 55, f0, f1 * 2, (0.006, 0.02))[:n]; t = tt(dur)[:n]; f = np.geomspace(f0, f1, n); hum = bp(r.standard_normal(n), 300, 2400) * (0.6 + 0.4 * np.sin(phase(f))) * 0.16; y[:len(c)] += 0.6 * c; return fades((y + hum) * k, 0.03, 0.05)
def boom(r, f=38, dur=1.6, k=1.0):
    t = tt(dur); return fades((np.sin(phase(np.geomspace(f * 2.4, f, len(t)))) * np.exp(-t / 0.42) + 0.7 * lp(r.standard_normal(len(t)), 320) * np.exp(-t / 0.3)) * k, 0.001, 0.2)
def stonecrack(r, k=1.0):  # the bang: a dry snap, a ringing split, grit after it
    y = np.zeros(ns(1.5)); addm(y, wood_crack(r) * 1.0, 0); t = tt(0.05); addm(y, r.standard_normal(len(t)) * np.exp(-t / 0.006) * 1.2, 0); addm(y, bolt_snap(r) * 0.4, 0.004); addm(y, boom(r, 46, 1.2, 0.9), 0)
    for i in range(16): addm(y, clink(r, 900 + 2600 * r.random(), 0.03, 0.6) * 0.16 * (1 - i / 18), 0.06 + 0.055 * i * r.random() + 0.03 * i)
    return y * k
def grind(dur, r, k=1.0):  # stone moving against stone
    n = ns(dur); t = tt(dur)[:n]; g = np.maximum(0, smooth_noise(n, r, 34)) ** 1.4; return fades((lp(r.standard_normal(n), 420) * 1.1 + bp(r.standard_normal(n), 500, 2600) * 0.35) * (0.35 + g) * k, 0.03, 0.12)
def icecreak(r, k=1.0):
    t = tt(0.34); y = np.sin(phase(np.geomspace(2300, 620, len(t)) * (1 + 0.05 * smooth_noise(len(t), r, 60)))) * np.exp(-t / 0.09) * 0.4; addm(y, clink(r, 5200, 0.12, 1.2) * 0.35, 0); addm(y, clink(r, 3700, 0.1, 1.0) * 0.3, 0.05); return fades(y * k, 0.001, 0.05)
def rip(dur, r, k=1.0):
    t = tt(dur); n = len(t); g = 0.5 + 0.5 * signal.sawtooth(phase(np.geomspace(70, 150, n))); return fades(bp(r.standard_normal(n), 1200, 7000) * g * (0.5 + 0.5 * t / dur) * 0.8 * k, 0.005, 0.03)
def pop(k=1.0): t = tt(0.09); return fades(np.sin(phase(np.geomspace(380, 1150, len(t)))) * np.exp(-t / 0.03) * k, 0.001, 0.02)
def bonk(r, k=1.0):  # a hollow, comic knock: two wooden tones that drop, no crunch
    t = tt(0.3); y = np.sin(phase(np.geomspace(560, 330, len(t)))) * np.exp(-t / 0.055) + 0.6 * np.sin(phase(np.geomspace(1240, 820, len(t)))) * np.exp(-t / 0.03); addm(y, 0.5 * bp(r.standard_normal(ns(0.03)), 700, 3000), 0); return fades(y * k, 0.001, 0.05)
def hoof(r, k=1.0): y = np.zeros(ns(0.16)); addm(y, thump(r, 95, 0.14, 0.8), 0); addm(y, clink(r, 1300, 0.03, 0.5) * 0.22, 0.004); return y * k
def snort(r, k=1.0): t = tt(0.32); return fades(bp(r.standard_normal(len(t)), 180, 1500) * np.exp(-((t - 0.1) / 0.07) ** 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t)) * 1.0 * k, 0.01, 0.08)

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
dusk = lambda a, b, s: 0.5 * breeze(D(a, b), rng(s), 0.7, 0.25, 900) + 0.28 * st(crickets(D(a, b), rng(s + 1), 3)); day = lambda a, b, s: 0.4 * breeze(D(a, b), rng(s), 0.6, 0.2, 1000) + 0.55 * st(bird_chirps(D(a, b), rng(s + 1), 0.4)); wind = lambda a, b, s: breeze(D(a, b), rng(s), 0.9, 0.35, 700)
bed(dusk(0, L[3], 3), 0, L[3], -24, 0.0, 0.1, "night: a light wind, crickets"); bed(day(L[3], L[8], 5), L[3], L[8], -26, 0.1, 0.1); bed(dusk(L[8] - 3, LAUGH - 5, 7), L[8] - 3, LAUGH - 5, -24, 0.1, 0.1); bed(day(LAUGH - 5, L[12], 9), LAUGH - 5, L[12], -26, 0.1, 0.3)
bed(wind(L[12] - 3, L[13], 11), L[12] - 3, L[13], -21, 0.2, 0.2, "the wind that takes the leaves"); bed(0.8 * wind(L[13] - 3, CK["bang"], 13), L[13] - 3, at(15, 7), -25, 0.1, 0.5, "a still, empty night"); bed(day(CJ["dawn"]["f"], L[17] - 3, 15), CJ["dawn"]["f"], L[17] - 3, -25, 0.8, 0.1, "morning birds")
bed(0.7 * wind(L[17] - 3, SHOT["ice"][0], 17), L[17] - 3, SHOT["ice"][0], -24, 0.05, 0.05); bed(day(SHOT["ice"][0], L[19] - 4, 19), SHOT["ice"][0], L[19] - 4, -25, 0.1, 0.1); bed(dusk(L[19] - 4, TOTAL, 21), L[19] - 4, TOTAL, -24, 0.1, 0.0, "night again, into frame 0")
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -32, 0.25 * ((c % 3) - 1))
# 1-2 the shower; the lens backs off
bed(shower(D(0, L[3]), rng(30)), 0, L[3] - 2, -15, 0.0, 0.08, "water on stone"); put(whoosh(1.5, rng(31), 0.5, 160, 900, tail=0.3), fr(SHOT["size"][0]), -17, 0.0, "whoosh: and the rock gets bigger"); put(boom(rng(32), 44, 1.0), fr(at(2, 4)), -14, 0.0, "how big it is")
# 3-4 the mayor's boots, the threat
for i, f in enumerate(range(CJ["mwalk"]["a"] + 8, CJ["mwalk"]["b"], 8)): put(boot(rng(40 + i), 0.8), fr(f), -13, 0.12 * (-1) ** i, "boots on the new road" if i == 0 else None)
bed(shower(D(L[3] - 2, L[4] - 14), rng(50), 0.7), L[3] - 2, L[4] - 14, -21, 0.05, 0.15); put(whoosh(0.3, rng(51), 0.4, 500, 2600), fr(L[4] - 3), -19, 0.2, "he points"); put(thump(rng(52), 60, 0.5, 1.0), fr(at(4, 9)), -10, 0.0, "MINE")
# 5 the hammer
put(whoosh(0.5, rng(60), 0.8, 250, 1500), fr(HM["hit1"]) - 0.42, -10, 0.2); put(hammer_hit(rng(61), 1.2), fr(HM["hit1"]), -2, -0.1, "CLANG: it only rings", wet=True); put(clink(rng(62), 1250, 0.7, 1.0) * 0.8, fr(HM["hit1"]), -8, -0.1, wet=True); put(thump(rng(63), 80, 0.3, 1.0), fr(HM["hit1"]), -8)
put(whoosh(0.4, rng(64), 0.8, 250, 1700), fr(HM["hit2"]) - 0.33, -9, 0.2); put(hammer_hit(rng(65), 1.4), fr(HM["hit2"]), -3, -0.1, "CRACK: the handle snaps"); put(wood_crack(rng(66)), fr(HM["hit2"]) + 0.01, -3, 0.0); put(timber_tear(rng(67), 0.25) * 0.5, fr(HM["hit2"]) + 0.02, -10)
for i in range(4): put(whoosh(0.16, rng(68 + i), 0.5, 500, 1700), fr(HM["hit2"] + 5 + 6 * i), -20, 0.2 * i, "the head turns in the air" if i == 0 else None)
put(whoosh(0.3, rng(75), 0.85, 300, 1500), fr(HM["bonk"]) - 0.27, -11, 0.0); put(bonk(rng(76)), fr(HM["bonk"]), -1, 0.0, "BONK: it comes down on his own head"); put(thump(rng(77), 88, 0.25, 1.0), fr(HM["bonk"]), -7)
for i in range(7): put(glock(m2f([91, 95, 98, 95][i % 4]), 0.3, rng(78 + i), 0.5), fr(HM["bonk"] + 5) + 0.11 * i, -19 - 0.6 * i, 0.4 * (-1) ** i, "stars" if i == 0 else None)
put(thump(rng(73), 52, 0.5, 1.2), fr(HM["land"]), -8, 0.35, "THUD, behind him"); put(clink(rng(74), 700, 0.25, 0.7), fr(HM["land"]), -14, 0.35)
# 6 the oxen
for i in range(26): f = RP["pull"] - 2 + 3.4 * i; put(hoof(rng(80 + i), 0.8), fr(f), -13, 0.5 * np.sin(i * 2.1), "six oxen on the new road" if i == 0 else None) if f < RP["snap"] else None
for i, f in enumerate((RP["pull"] + 20, RP["pull"] + 41, RP["pull"] + 62)): put(snort(rng(110 + i)), fr(f), -13, 0.3 * (-1) ** i)
put(creak(fr(RP["snap"] - RP["pull"] - 14), rng(114), 40, 150) * 0.5, fr(RP["pull"] + 14), -7, 0.0, "the rope tightens"); put(chain_whip(rng(115)) * 0.6, fr(RP["snap"]), -7, 0.0, "TWANG: the rope breaks"); put(wood_crack(rng(116)), fr(RP["snap"]), -7); put(whoosh(0.7, rng(117), 0.3, 500, 3400, tail=0.4), fr(RP["snap"]), -10, 0.4, "and KC goes with it")
for i in range(12): put(hoof(rng(120 + i), 1.0), fr(RP["snap"] + 2 + 1.6 * i), -10 - 0.6 * i, 0.5 * np.sin(i * 1.7))
# 7 the bird; the barrel
put(whoosh(0.8, rng(140), 0.5, 200, 1200), fr(SHOT["still"][0]), -19)
for i in range(6): put(rustle(0.07, rng(141 + i), 1.3, 700, 4200), fr(L[7] + 3 + 2.4 * i), -17, 0.2, "a small bird lands on it" if i == 0 else None)
put(st(bird_chirps(0.7, rng(148), 1.6)), fr(L[7] + 20), -11, 0.1, "tweet"); FA, FB = at(7, 6) - 6, end(7) + 1; put(stream(fr(FB - FA), rng(149), 420, 1100), fr(FA), -9, 0.1, "the can fills, and the note climbs"); put(clink(rng(150), 1500, 0.2, 0.6), fr(FB + 3), -20, 0.1)
# 8 the ladder and the crack
CL = CJ["climb"]
for i in range(5): f = CL["a"] + 3 + i * (CL["b"] - CL["a"]) / 5; put(creak(0.16, rng(160 + i), 120, 200) * 0.5, fr(f), -12, 0.1 * (-1) ** i, "up the ladder" if i == 0 else None); put(thump(rng(166 + i), 190, 0.1, 0.6), fr(f), -13)
P0 = at(8, 9) - 3; bed(shower(D(P0, LAUGH - 5), rng(172)), P0, LAUGH - 5, -13, 0.1, 0.05, "the shower on the crack"); bed(bubbles(D(at(8, 12), LAUGH - 5), rng(173), 22, 250, 900, (0.012, 0.035)), at(8, 12), LAUGH - 5, -9, 0.2, 0.05, "it runs down inside")
# 9-11 mocked
put(thump(rng(180), 160, 0.14, 0.7), fr(at(9, 5)), -15); put(pop(0.8), fr(at(10, 1)), -15, 0.0, "a wink of a sound")
for i, f in enumerate(range(CJ["bwalk"]["a"] + 12, CJ["bwalk"]["b"], 7)): put(stroll_step(rng(185 + i), 0.6), fr(f), -13, -0.5 + 0.1 * i, "small steps with a big bag" if i == 0 else None)
put(thump(rng(192), 74, 0.35, 1.1), fr(CJ["bwalk"]["b"] + 7), -8, 0.1, "the bag of plant food"); put(rustle(0.3, rng(193), 1.0, 500, 3000), fr(CJ["bwalk"]["b"] + 6), -13, 0.1); [put(thump(rng(194 + i), 150, 0.1, 0.7), fr(at(11, 12) + 12 + 7 * i), -14, 0.1, "pat, pat" if i == 0 else None) for i in range(2)]
# 12 the leaves, the days
put(rustle(2.0, rng(200), 1.3, 1800, 8000), fr(L[12] - 2), -10, -0.2, "the leaves fall"); DA, DB = CJ["days"]["a"], CJ["days"]["b"]
for i in range(3): put(whoosh(fr(DB - DA) / 3 + 0.1, rng(205 + i), 0.5, 250, 1500 + 500 * i), fr(DA) + i * fr(DB - DA) / 3, -14, 0.5 * (i - 1), "three suns go over" if i == 0 else None)
for i in range(9): put(clink(rng(210 + i), 2100 + 500 * (i % 2), 0.025, 0.7), fr(DA + (DB - DA) * (i + 0.5) / 9), -18, 0.3 * (-1) ** i)
# 13-15 the last night
for i, f in enumerate(range(CJ["nwalk"]["a"] + 8, CJ["nwalk"]["b"], 9)): put(boot(rng(220 + i), 0.7), fr(f), -13, -0.5 + 0.06 * i, "boots in the dark" if i == 0 else None); put(clink(rng(232 + i), 1700 + 200 * (i % 2), 0.08, 0.6), fr(f + 3), -24, -0.4 + 0.06 * i)
put(rustle(0.25, rng(245), 1.0, 1500, 7000), fr(at(14, 3) - 3), -13, 0.1, "the papers"); put(rustle(0.18, rng(246), 0.8, 900, 4200), fr(at(15, 1)), -20)
put(icecreak(rng(247), 0.5), fr(CK["bang"] - 9), -17, 0.0, "something very small, inside the rock", wet=True)
# 16 CRACK
put(stonecrack(rng(250), 1.3), fr(CK["bang"]), 3, 0.0, "CRACK", wet=True); put(boom(rng(251), 34, 2.2, 1.2), fr(CK["bang"]), -2); put(grind(fr(CK["land"] - CK["bang"]) + 0.2, rng(252)), fr(CK["bang"] + 3), -4, 0.0, "stone on stone, tipping"); put(whoosh(0.7, rng(253), 0.8, 120, 900), fr(CK["land"]) - 0.6, -7)
for i, s in enumerate((-0.5, 0.5)): put(boom(rng(254 + i), 32 + 4 * i, 2.0, 1.3), fr(CK["land"] + 2 * i), 0, s, "BOOM, boom: two halves" if i == 0 else None); put(grind(0.8, rng(256 + i)), fr(CK["land"] + 2 * i), -8, s)
for i in range(22): put(clink(rng(260 + i), 700 + 130 * (i * 7 % 13), 0.04, 0.6), fr(CK["land"] + 6) + 0.05 * i + 0.02 * (i % 3), -17 - 0.4 * i, 0.6 * np.sin(i * 1.9))
put(whoosh(1.8, rng(290), 0.55, 160, 1300, tail=0.35), fr(SHOT["through"][0]), -11, 0.0, "whoosh: through the gap, down the road"); [put(rustle(0.07, rng(292 + i), 1.2, 700, 4200), fr(at(16, 9) + 8 + 3 * i), -21, 0.1) for i in range(8)]
# 17 inside the crack: water in, then four freezes, each a shove
put(stream(fr(at(17, 3) - at(17, 1)) + 0.3, rng(300), 300, 700), fr(at(17, 1) - 8), -8, 0.0, "water runs into the crack")
for i, f in enumerate((at(17, 3) - 2, at(17, 6) - 2, at(17, 11) - 2, at(17, 13) - 2)): put(icecreak(rng(305 + i), 1.0), fr(f), -5, 0.1 * (-1) ** i, "it freezes, and shoves" if i == 0 else None, wet=True); put(grind(0.35, rng(310 + i)), fr(f), -7); put(thump(rng(315 + i), 64 - 5 * i, 0.4, 0.9), fr(f + 1), -9)
put(glock(m2f(98), 0.4, rng(320), 1.2), fr(at(17, 13)), -15, -0.2, "the ice glints")
# 18 the papers, the bow, the statue
put(rip(0.3, rng(330)), fr(CJ["tear"]), -4, 0.0, "RIIIP: the papers"); put(rustle(0.8, rng(331), 0.6, 1500, 6000), fr(CJ["tear"] + 12), -19)
for i in range(3): put(pop(0.9), fr(at(18, 4) + 3 * i), -15, 0.4 * (i - 1), "paper confetti" if i == 0 else None)
put(whoosh(0.8, rng(340), 0.45, 180, 1500, tail=0.4), fr(UN), -5, 0.2, "whoosh: the sheet comes off"); put(rustle(0.8, rng(341), 1.1, 250, 1900), fr(UN + 2), -7, 0.2); put(boom(rng(342), 42, 1.0, 0.9), fr(UN + 14), -9, 0.0, "a very big stone mayor"); put(triangle(0.5, rng(343), 1.4), fr(UN + 20), -15, -0.2)
for i, f in enumerate(range(CJ["run"]["a"] + 5, CJ["run"]["b"], 5)): put(boot(rng(345 + i), 0.7), fr(f), -13, -0.1 * i, "he runs to his statue" if i == 0 else None)
# where the time runs while the lens goes on: a soft sweep over the change of light
for i, x in enumerate(CJ["times"]): put(whoosh(x["n"] / 30 + 0.5, rng(370 + i), 0.55, 140, 1100, tail=0.35), fr(x["f"]) - 0.1, -16, 0.2 * (-1) ** i, f"the light turns: {x['from']} to {x['to']}")
# 19 night, small steps, water
EA, EB = CJ["ewalk"]["a"], CJ["ewalk"]["b"]
for i, f in enumerate(range(EA + 6, EB, 6)): put(stroll_step(rng(350 + i), 0.5), fr(f), -14, 0.4 - 0.06 * i, "small steps, a full can" if i == 0 else None)
bed(shower(D(EB + 4, TOTAL), rng(30)), EB + 4, TOTAL, -15, 0.2, 0.0, "water on stone again")
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the crack and the hammer would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the water, steps and leaves stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.62), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(97)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
BT = 60 / 108
# her tune: eight beats, G major; it wants to end on G and stops on A until the rock has split
TUNE = [(0, 74, 1), (1, 79, 0.5), (1.5, 78, 0.5), (2, 76, 1), (3, 74, 1), (4, 71, 0.5), (4.5, 72, 0.5), (5, 74, 1), (6, 69, 2)]; HOME = [(0, 74, 1), (1, 79, 0.5), (1.5, 81, 0.5), (2, 83, 1), (3, 81, 0.5), (3.5, 79, 0.5), (4, 78, 0.5), (4.5, 76, 0.5), (5, 78, 1), (6, 79, 2)]
def tune(t0, notes=TUNE, inst="pluck", k=1.0, up=0, stop=1e9, sp=1.0):
    for b, n, _ in notes:
        t = t0 + b * BT * sp
        if t < stop - 0.03: mput(pluck(m2f(n + up - 12), 0.62 * k, MR, 0.9, 0.7) if inst == "pluck" else musicbox(m2f(n + up), 0.36 * k, MR, 1.6) if inst == "box" else glock(m2f(n + up), 0.3 * k, MR, 1.2), t, 1.0, 0.15)
def comp(t0, t1, roots, k=1.0, vib=True, br=False, sp=1.0):  # a soft bass and off-beat chords
    t, i = t0, 0
    while t < t1 - 0.05:
        r, ch = roots[i % len(roots)]; mput(pluck(m2f(r), 0.62 * k, MR, 0.6, 0.35), t, 1.0, -0.15)
        for b in (1, 1.5) if vib else ():
            if t + b * BT * sp < t1: [mput(vibes(m2f(c), 0.15 * k, MR, 0.5, damp=0.2), t + b * BT * sp, 1.0, 0.25) for c in ch]
        if br: mput(brush(0.15 * k, MR, 0.25), t + BT * sp, 1.0, 0.1)
        t += 2 * BT * sp; i += 1
G = (43, (62, 67, 71)); Em = (40, (64, 67, 71)); C = (36, (60, 64, 67)); Dd = (38, (62, 66, 69))
def march(t0, t1, k=1.0, step=0.27):  # the mayor: tuba and a snare that is a little too proud of itself
    for i in range(200):
        t = t0 + i * step
        if t > t1 - 0.05: break
        n = [31, 38, 31, 38, 36, 38, 31, 26][i % 8]; mput(brass(m2f(n + 12), 0.17, 0.7 * k, MR), t, 0.8, -0.1)
        if i % 2: [mput(vibes(m2f(c), 0.13 * k, MR, 0.3, damp=0.12), t, 1.0, 0.25) for c in (62, 67, 71)]
        mput(snare(0.22 * k, MR, 0.16), t + (step / 2 if i % 4 == 3 else 0), 0.6, 0.1)
def hit(t, notes, k=1.0, lo=31): mput(timpani(m2f(lo), 0.9 * k, MR, 1.8), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.4), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
tune(0.02); comp(0.02, fr(L[3]) - 0.1, [G, Em, C, Dd], 0.9); tune(8 * BT, stop=fr(L[3])); cue(0.0, "music: her tune, plucked; it stops one note early")
march(fr(L[3]), fr(L[4] - 4), 0.95); cue(fr(L[3]), "the mayor's march"); hit(fr(at(4, 9)), (55, 58, 62), 0.8, 31); [mput(pluck(m2f(n), 0.5, MR, 0.6, 0.4), fr(L[4]) + i * 0.42, 1.0, -0.1) for i, n in enumerate((43, 42, 41, 40, 39))]
# two failures: a drum that climbs to each blow, and a comic fall after it
def climb(t0, t1, n0, k=1.0):
    n = max(3, int((t1 - t0) / 0.19)); [mput(pluck(m2f(n0 + i), 0.42 * k + 0.25 * i / n, MR, 0.35, 0.5), t0 + (t1 - t0) * i / n, 1.0, 0.1 * (-1) ** i) for i in range(n)]
climb(fr(L[5]), fr(HM["hit1"]) - 0.1, 50); hit(fr(HM["hit1"]), (62, 67), 0.6); climb(fr(HM["hit1"] + 9), fr(HM["hit2"]) - 0.08, 57); hit(fr(HM["hit2"]), (61, 62, 68), 0.9); [mput(brass(m2f(n), 0.16, 0.6, MR), fr(HM["bonk"] + 4) + i * 0.16, 0.8, 0.1) for i, n in enumerate((55, 53, 51, 48))]; cue(fr(L[5]), "a climb to each blow, a fall after it")
climb(fr(L[6] + 4), fr(RP["snap"]) - 0.1, 43, 1.1)
for i in range(11): mput(timpani(m2f(31 if i % 2 else 26), 0.35 + 0.03 * i, MR, 0.6), fr(L[6]) + i * 0.27)
hit(fr(RP["snap"]), (61, 62, 68), 1.0); [mput(brass(m2f(n), 0.15, 0.6, MR), fr(RP["snap"] + 5) + i * 0.13, 0.8, 0.1) for i, n in enumerate((60, 58, 55, 53, 50))]
tune(fr(at(7, 5)), stop=fr(L[8]) - 0.05, k=0.9); comp(fr(at(7, 5)), fr(L[8]) - 0.1, [G, C], 0.7); cue(fr(at(7, 5)), "her tune, as if nothing had happened")
tune(fr(L[8]) - 0.05, inst="box", k=1.0, stop=fr(LAUGH) - 0.1); comp(fr(L[8]) - 0.05, fr(LAUGH) - 0.15, [Em, C, G, Dd], 0.75); tune(fr(L[8]) + 8 * BT, inst="box", k=0.9, stop=fr(LAUGH) - 0.1); cue(fr(L[8]), "night: her tune on a music box")
march(fr(LAUGH), fr(L[10]) - 0.1, 0.95, 0.25); [mput(musicbox(m2f(n), 0.4, MR, 1.6), fr(L[10]) + i * 0.24, 1.0, 0.1) for i, n in enumerate((74, 79, 78))]; march(fr(L[11]), fr(L[12]) - 0.3, 1.0, 0.25); cue(fr(L[11]), "the whole town marches along"); mput(pluck(m2f(43), 0.6, MR, 0.8, 0.3), fr(CJ["bwalk"]["b"] + 7))
mput(pad([m2f(n) for n in (52, 59, 64, 67)], fr(L[13] - L[12]) + 0.4, 0.5, MR), fr(L[12]) - 0.2, 0.9); [mput(musicbox(m2f(n), 0.3, MR, 1.6), fr(L[12]) + 0.2 + b * BT * 1.15, 1.0, 0.15) for b, n in ((0, 71), (1, 76), (1.5, 74), (2, 72), (3, 71), (4, 67), (5, 69))]; cue(fr(L[12]), "the year runs out")
def low(a, b, notes, k=1.0, fin=0.5, fout=0.4):
    d = fr(b - a); t = tt(d); y = np.zeros((2, len(t)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.997), (1, 1.003)): y[c] += (0.5 * signal.sawtooth(phase(np.full(len(t), m2f(n) * det)) + j) + np.sin(2 * np.pi * m2f(n) * det * t + j)) / len(notes)
    y = np.array([lp(c, 340) for c in y]) * (0.78 + 0.22 * np.sin(2 * np.pi * 0.4 * t)); e = np.ones(len(t)); e[: ns(fin)] = np.linspace(0, 1, ns(fin)); e[-ns(fout):] = np.linspace(1, 0, ns(fout)); place(mus, y * e * 0.5 * k, fr(a), 1.0)
low(L[13] - 3, at(15, 7) - 4, [28, 35, 40], 0.95); cue(fr(L[13]), "the last night: a low drone, the march in the dark")
for i in range(18):
    t = fr(L[13]) + i * 0.3
    if t < fr(L[15]) - 0.1: mput(pluck(m2f([40, 47, 40, 46][i % 4]), 0.5, MR, 0.45, 0.35), t, 1.0, -0.1)
for i, n in enumerate((71, 72, 71)): mput(vibes(m2f(n - 12), 0.2, MR, 1.4), fr(L[15]) + i * 0.36, 1.0, 0.1)
cue(fr(at(15, 7)), "nothing")
# the crack: one blow, then her tune, whole
hit(fr(CK["bang"]), (43, 50, 55), 1.2, 31); hit(fr(CK["land"]), (43, 50, 55, 59), 1.1, 31); DW = fr(at(16, 7)); mput(pad([m2f(n) for n in (43, 55, 62, 67, 71, 74)], fr(L[17]) - DW + 0.2, 0.8, MR), DW - 0.1, 1.2); mput(cymbal(0.45, MR, 2.4), DW, 0.7); tune(DW, HOME, "pluck", 1.15, stop=fr(L[17]) + 0.3, sp=0.72); tune(DW, HOME, "glock", 0.8, 0, stop=fr(L[17]) + 0.3, sp=0.72); comp(DW, fr(L[17]) - 0.05, [G, C, Dd, G], 1.0, sp=0.72); cue(DW, "morning: her tune, whole for the first time")
for i, f in enumerate((at(17, 3) - 2, at(17, 6) - 2, at(17, 11) - 2, at(17, 13) - 2)): hit(fr(f), ((62, 66), (64, 67), (66, 69), (67, 71, 74))[i], 0.55, 31 + 2 * i)
[mput(musicbox(m2f(n), 0.32, MR, 1.2), fr(L[17]) + i * 0.27, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((74, 78, 76, 74, 78, 81, 79, 78, 81, 83, 81))]
tune(fr(SHOT["ice"][0]), HOME[:6], "pluck", 1.0, stop=fr(at(18, 4)) - 0.05, sp=0.9); comp(fr(SHOT["ice"][0]), fr(at(18, 4)) - 0.1, [G, C, G], 0.85, sp=0.9)
march(fr(at(18, 4)), fr(UN) - 0.05, 1.15, 0.24); [mput(brass(m2f(n), d, 0.85, MR), fr(UN + 5) + t0, 0.9, 0.1 * (-1) ** i) for i, (n, t0, d) in enumerate(((55, 0, 0.16), (59, 0.17, 0.16), (62, 0.34, 0.2), (67, 0.56, 0.6), (59, 0.56, 0.6)))]; hit(fr(UN + 5) + 0.56, (55, 59, 62), 0.8, 31); cue(fr(at(18, 4)), "the march again, twice as proud, with a fanfare")
LT = fr(L[19]) - 0.05; tune(LT, [(0, 74, 1), (1, 79, 1), (1.5, 78, 1), (2, 76, 1)], "box", 1.0, stop=DUR - 0.1, sp=0.9); comp(LT, DUR - 0.2, [Em, Dd], 0.7, sp=0.9); cue(LT, "her tune again; frame 0 goes on with it")
mus = mus[:, :N]; mus = 0.82 * mus + 0.18 * convolve_st(mus, make_ir(1.1, 3))[:, :N]
q = np.ones(N); a, b = ns(fr(at(15, 7) - 2)), ns(fr(CK["bang"]) - 0.01); q[a:b] = np.maximum(0, 1 - np.arange(b - a) / ns(0.25)); mus *= q[None, :]  # she says "listen": nothing

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"waters", "rock", "plant", "house", "land", "road", "move", "spring", "mine", "strongman", "hammer", "snaps", "half", "oxen", "rope", "breaks", "inch", "refills", "can", "ladder", "pours", "crack", "growing", "granny", "little", "laughing", "food", "leaves", "days", "last", "night", "papers", "pen", "time's", "sign", "finger", "lips", "listen", "halves", "straight", "between", "water", "grows", "freezes", "pushing", "winter", "keeps", "credit", "giant", "stone", "statue", "himself", "went", "up"}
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
    fh.write(f"# Why She Watered a Rock Every Night - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 20): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
C0 = fr(CK["bang"]); print("the crack", *[round(rms(x, C0, C0 + 0.35)) for x in (voice, mus, sfx)], "the silence before it", round(rms(mix, C0 - 0.4, C0 - 0.05))); print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
