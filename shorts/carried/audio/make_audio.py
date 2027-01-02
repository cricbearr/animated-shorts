# Sound for "Why His Friends Carried Him to the Test": the owner's voice take (Alex), an original score and synthesized SFX.
# One tune: a small parade in B flat, played by tuba, snare and fife in the tempo of the four friends' feet. The officer has a fat stomp in G minor. In the evening the parade is his; at the very end it carries the officer, straight into frame 0.
# No cuts in the picture, so no cut sounds: every camera turn that is a transition gets one soft whoosh. No synthesized voices, laughs or crowd chatter: the queue is feet, cloth and hands.
# Times come from beats.json (../beats.py) and cuts.json (`node cuts.mjs`). Master -14 LUFS, <= -1 dBTP, exactly TOTAL/30 s, 48 kHz stereo 24-bit.
# Usage: node cuts.mjs && python3 make_audio.py
import os, sys, json
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, fades, place, pan, st, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak, smooth_noise
from instruments import triangle, snare_roll, pluck, vibes, glock, brush, timpani, m2f, musicbox, cymbal, brass, pad, snare, fife, whistle
from sfx_gen import applause, whoosh, breeze, clink, bird_chirps, crickets, rattle, hammer_hit, creak, wood_crack, boot, timber_tear, stroll_step, bubbles, splash_big, water_bed

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 18)}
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
def grains(dur, r, per_s, lo, hi, amp=1.0):
    n = ns(dur); x = np.zeros(n); k = int(per_s * dur); x[r.integers(0, n, k)] = r.standard_normal(k); return bp(x, lo, hi) * 6 * amp
X = CJ; sh = lambda i: SHOT[i][0]
def roomy(a, b, s, g=-28): bed(st(lp(rng(s).standard_normal(ns(D(a, b))), 220)) + 0.4 * st(grains(D(a, b), rng(s + 1), 8, 900, 4000)), a, b, g, 0.15, 0.15)
def crowd(a, b, s, g=-20, per=24, hands=0.0):  # feet, cloth and hands; no voices
    q = rng(s); x = np.zeros(ns(D(a, b))); n = int(per * D(a, b)); [addm(x, boot(rng(int(q.integers(1, 99999))), 0.5) * (0.25 + 0.6 * q.random()), q.random() * (D(a, b) - 0.2)) for _ in range(n)]; y = st(x) + 0.3 * st(rustle(D(a, b), rng(s + 1), 1.0, 500, 3500))
    if hands: c = applause(D(a, b), rng(s + 2), 30); m = min(c.shape[1], y.shape[1]); y[:, :m] += hands * c[:, :m]
    bed(y, a, b, g, 0.12, 0.2)
def rain(a, b, s, g=-21): bed(0.5 * st(hp(rng(s).standard_normal(ns(D(a, b))), 1800)) + 0.9 * st(grains(D(a, b), rng(s + 1), 160, 900, 6000)), a, b, g, 0.1, 0.4, "rain on the windows: yesterday")
turn, night, dawn, bed_a, bed_b, dusk, out = (X[k] for k in ("turn", "night", "dawn", "beda", "bedb", "dusk", "out"))
bed(day(0, turn + 8, 9), 0, turn + 8, -23, 0.02, 0.2); crowd(0, X["stop"], 11, -25, 14); rain(turn + 4, night + 6, 21); bed(0.6 * breeze(D(night, dawn + 10), rng(31), 0.6, 0.2, 800) + 0.6 * st(crickets(D(night, dawn + 10), rng(32), 3)), night, dawn + 10, -20, 0.15, 0.25, "one night goes over the line"); bed(0.7 * st(bird_chirps(D(dawn, at(8)), rng(33), 0.9)), dawn, at(8), -19, 0.1, 0.1, "birds: morning"); roomy(dawn, bed_a, 35)
bed(0.5 * breeze(D(bed_a, bed_b), rng(36), 0.5, 0.2, 700) + 0.55 * st(crickets(D(bed_a, bed_b), rng(37), 3)), bed_a + 8, bed_b + 4, -21, 0.3, 0.3); roomy(bed_b, out, 38); bed(0.4 * st(crickets(D(dusk, out), rng(39), 2)), dusk, out, -27, 0.3, 0.2); bed(day(out + 12, TOTAL, 41), out + 12, TOTAL, -23, 0.15, 0.02); crowd(out + 18, TOTAL, 43, -25, 14)
# ---- the sounds of this story
def ting(t, g=-14, n=(98, 105), name=None): [put(glock(m2f(x), 0.5, rng(int(t * 977) + x), 1.1), t + 0.05 * i, g - 3 * i, 0.15 * i, name if i == 0 else None) for i, x in enumerate(n)]
def steps(a, b, every, g, s, name=None, p=0.0, wood=0.0):  # four people in step
    f, i = a, 0
    while f < b:
        for k in range(3): put(boot(rng(s + 7 * i + k), 0.8), fr(f) + 0.012 * k, g - 2 * k, p + 0.25 * (k - 1), name if i == 0 and k == 0 else None)
        if i % 2 == 0: put(creak(0.12, rng(s + 500 + i), 90, 150), fr(f) + 0.05, g - 7 + wood, p)
        f += every; i += 1
def slide(dur, r, f0, f1, k=1.0):  # wood on brass: the bar runs along its rail, tooth by tooth
    n = ns(dur); x = np.zeros(n); d = 0.0; i = 0
    while d < dur - 0.03: addm(x, clink(rng(int(r.integers(1, 99999))), f0 + (f1 - f0) * d / dur, 0.05, 0.6) * 0.7, d); d += 0.032 + 0.022 * (d / dur) ** 2; i += 1
    return x + 0.25 * fades(bp(r.standard_normal(n), 500, 2600), 0.02, 0.05)
def tock(r, k=1.0): return knock(r, k, 330)
def puff(dur, r, f0=170, f1=330, k=1.0):  # a cushion fills: breath, and a soft tone that rises
    t = tt(dur); n = len(t); return fades((0.5 * np.sin(phase(np.geomspace(f0, f1, n))) * np.sin(np.pi * t / dur) ** 0.7 + 0.5 * bp(r.standard_normal(n), 350, 1900) * np.sin(np.pi * t / dur)) * 0.8 * k, 0.03, 0.06)
def squish(dur, r, f0=420, f1=190, k=1.0):
    t = tt(dur); n = len(t); g = 0.5 + 0.5 * np.sin(phase(np.geomspace(46, 20, n))); return fades((0.55 * np.sin(phase(np.geomspace(f0, f1, n))) * g + 0.4 * bp(r.standard_normal(n), 300, 1500) * g) * 0.9 * k, 0.02, 0.06)
def whirl(a, b, s, g, name):  # a hat spinning on a finger
    f, i = a, 0
    while f < b: put(whoosh(0.16, rng(s + i), 0.5, 320, 1500), fr(f), g, 0.35 * (-1) ** i, name if i == 0 else None); f += 5.7; i += 1
ST = X["step"]
# 1 the march; two people jump aside
steps(1, X["stop"] - 1, ST, -12, 50, "four friends in step, a door that creaks"); put(whoosh(0.3, rng(60), 0.5, 300, 1900), fr(3), -18, -0.4, "somebody jumps aside"); put(boot(rng(61), 1.0), fr(13), -14, -0.5); put(rustle(0.35, rng(62), 1.0, 1200, 6000), fr(5), -17, 0.1, "he waves")
# 2 the hand of the law
put(whoosh(0.16, rng(63), 0.5, 300, 1800), fr(at(2)) - 0.12, -12, -0.2); put(thump(rng(64), 75, 0.3, 1.1), fr(at(2)), -8, -0.2, "his arm shoots out: stop"); [put(boot(rng(65 + i), 1.0), fr(X["stop"]) + 0.07 * i, -12 - i, 0.2 * (-1) ** i) for i in range(4)]; put(creak(0.25, rng(70), 70, 120), fr(X["stop"] + 2), -12, 0.1, "the door rocks"); put(tock(rng(71), 0.6), fr(at(2, 7) - 1), -15, 0.2, "one finger")
# 3-4 up the steps, past everybody
steps(X["go"] + 2, turn, 7.4, -12, 80, "up the steps", 0.0, 2.0); [put(tock(rng(90 + i), 0.5), fr(X["go"] + 12 + 15 * i), -17, 0.1 * (-1) ** i) for i in range(5)]; crowd(at(2, 7), turn + 6, 95, -17, 20, 0.35); cue(fr(at(2, 7)), "the queue: feet and clapping hands, no voices"); put(rustle(0.5, rng(98), 1.0, 1200, 6000), fr(at(4, 1)), -15, 0.3, "a royal wave"); put(rustle(0.5, rng(99), 1.0, 1200, 6000), fr(at(4, 3)), -15, 0.3)
# 5 yesterday
put(whoosh(0.75, rng(100), 0.5, 220, 2400), fr(turn) - 0.05, -9, 0.0, "the lens turns round: yesterday"); put(slide(fr(at(5, 4) + 5 - at(5, 2)), rng(101), 1500, 1900), fr(at(5, 2)), -13, 0.1, "the bar comes down"); put(tock(rng(102), 0.9), fr(at(5, 4) + 5), -10, 0.1, "on his hair"); put(whoosh(0.6, rng(103), 0.6, 250, 1400), fr(sh("gap") + 8), -18); put(squish(0.22, rng(104), 300, 200, 0.6), fr(at(5, 8)), -16, 0.0, "one finger too low")
# 6-7 the bet
put(rustle(0.2, rng(110), 1.2, 900, 5000), fr(X["spin1a"] - 3), -12, 0.2, "off comes the hat"); whirl(X["spin1a"] + 4, X["spin1b"], 111, -13, "it spins on his finger"); crowd(at(7), night, 120, -13, 30, 0.9); cue(fr(at(7)), "the whole hall")
# 7 the night
put(whoosh(1.3, rng(125), 0.5, 160, 900), fr(night) + 0.1, -15, 0.0, "the light goes"); [put(tock(rng(126 + i), 0.35), fr(night) + 0.25 * i, -19, 0.2 * (-1) ** i, "a clock" if i == 0 else None) for i in range(6)]; steps(dawn + 2, dawn + 14, ST, -18, 130)
# 8-9 today
put(thump(rng(140), 80, 0.25, 1.0), fr(at(8)), -10, 0.3, "next!"); put(rustle(0.4, rng(141), 1.3, 600, 4200), fr(X["offa"]), -11, 0.0, "he slides off the door"); put(boot(rng(142), 1.2), fr(X["offb"] - 1), -7, -0.1, "two feet on the floor", wet=True); put(boot(rng(143), 1.1), fr(X["offb"]), -8, 0.1); put(slide(fr(at(9, 2) - at(8, 5)), rng(144), 1400, 2100), fr(at(8, 5)), -11, 0.1, "the bar comes down"); put(tock(rng(145), 1.1), fr(at(9, 2) + 2), -6, 0.0, "and stops", wet=True); ting(fr(at(9, 5)), -8, (91, 98, 103), "on the line")
# 10 he looks for the trick
put(thump(rng(150), 75, 0.3, 1.2), fr(at(10)), -8, 0.2); put(boot(rng(151), 1.0), fr(X["feet"] + 2), -11, 0.3, "down on his knees"); put(tock(rng(152), 0.7), fr(X["feet"] + 8), -13, 0.0, "knocks on the sole"); put(rustle(0.35, rng(153), 1.5, 2000, 8500), fr(X["hair"] + 1), -9, 0.1, "both hands in his hair"); put(rattle(0.35, rng(154), 32), fr(X["ruler"]), -9, 0.2, "he shakes the ruler"); put(slide(0.33, rng(155), 1900, 1400), fr(X["all"] + 2), -13, 0.1, "bar up"); put(slide(0.36, rng(156), 1400, 2100), fr(X["all"] + 14), -12, 0.1, "bar down"); put(tock(rng(157), 1.1), fr(X["all"] + 26), -7, 0.0, "same place", wet=True); ting(fr(at(10, 11)), -11, (91, 98, 103)); put(fades(bp(rng(158).standard_normal(ns(0.28)), 900, 3600) * np.linspace(0.2, 1, ns(0.28)), 0.03, 0.03), fr(X["all"] + 30), -17, 0.5, "somebody in the queue sips his chai")
# 11-13 the reason
put(pop(0.9), fr(X["point"] + 5), -11, 0.0, "he points at us"); put(whoosh(1.0, rng(160), 0.5, 180, 1300), fr(bed_a), -12, 0.0, "the room tips over and is a bed"); put(rustle(0.6, rng(161), 1.3, 500, 3500), fr(bed_a + 14), -12, 0.0, "the quilt"); [put(puff(0.24, rng(162 + i), 150 + 26 * i, 270 + 50 * i), fr(X["puff"] - 2 + 6.2 * i), -8, 0.3 - 0.15 * i, "five cushions fill up" if i == 0 else None) for i in range(5)]
put(whoosh(0.8, rng(170), 0.5, 200, 1500), fr(bed_b - 4), -13, 0.0, "and up again"); sa, sb = X["squash"]; f, i = sa, 0
while f < sb: put(tock(rng(171 + i), 0.45), fr(f), -15, 0.4 * (-1) ** i, "the clock runs" if i == 0 else None); f += 4.0; i += 1
[put(squish(0.26, rng(190 + i), 430 - 36 * i, 250 - 24 * i), fr(sa + 4 + (sb - sa - 8) * i / 5), -9, 0.15 * (-1) ** i, "and they go flat" if i == 0 else None) for i in range(5)]
steps(X["jumpa"] - 15, X["jumpa"] - 1, 4.6, -12, 200, "the friends run in"); put(whoosh(0.42, rng(210), 0.45, 300, 2400), fr(X["jumpa"]), -8, 0.0, "he leaps"); put(boom(rng(211), 60, 0.5, 1.0), fr(X["jumpb"] - 1), -7, 0.0, "onto the door", wet=True); put(creak(0.3, rng(212), 70, 130), fr(X["jumpb"]), -10); steps(X["jumpb"] + 8, X["jumpb"] + 28, 4.6, -14, 215, "and away with him", 0.3)
# 14 the hat
put(rustle(0.25, rng(220), 1.2, 900, 5000), fr(at(14) - 3), -12, 0.1, "the officer takes off his hat"); put(whoosh(0.85, rng(221), 0.5, 220, 1700), fr(X["hata"]), -8, 0.1, "the hat flies, out of the morning"); put(thump(rng(222), 95, 0.25, 1.0), fr(X["hatb"]), -7, -0.1, "and lands in the evening"); ting(fr(X["hatb"]) + 0.05, -12, (94, 101)); put(whoosh(0.18, rng(223), 0.5, 500, 2600), fr(at(14, 8) - 3), -14, -0.1, "the baton"); put(tock(rng(224), 0.9), fr(at(14, 11)), -12, 0.0)
# 15 his turn
[put(boot(rng(230 + i), 1.3), fr(X["marcha"] + 2 + 6.5 * i), -7 - (i % 2), 0.4 - 0.08 * i, "he marches under the bar" if i == 0 else None) for i in range(5)]; put(slide(fr(at(15, 8) - at(15, 5) + 10), rng(240), 2000, 1100), fr(at(15, 5) - 12), -11, 0.1, "down comes the bar, and down"); put(tock(rng(241), 1.1), fr(at(15, 8) - 2), -6, 0.0, "on his hair", wet=True); put(squish(0.3, rng(242), 330, 160, 0.9), fr(at(15, 8) + 6), -11, 0.0, "one finger too low")
# 16 and back
whirl(X["spin2a"] + 6, out, 250, -12, "the same hat, another finger"); crowd(at(16) - 2, out + 10, 260, -12, 32, 1.1); cue(fr(at(16)), "the whole queue")
# 17 out into the next morning
put(whoosh(1.1, rng(270), 0.5, 180, 2600), fr(out), -7, 0.0, "out of the hall, into the next morning"); steps(X["loop0"], TOTAL - 2, ST, -12, 280, "the same four friends, in step"); put(rustle(0.4, rng(290), 1.0, 1200, 6000), fr(at(17, 4)), -15, 0.2, "the officer waves like a king")

sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
# the parade: B flat, 32 half-steps of the march; E = half a step of the four friends, so the tuba falls on their feet
E = fr(CJ["step"]) / 2
PAR = [(0, 70, 2), (2, 70, 1), (3, 72, 1), (4, 74, 2), (6, 77, 2), (8, 75, 3), (11, 74, 1), (12, 72, 4), (16, 72, 2), (18, 72, 1), (19, 74, 1), (20, 75, 2), (22, 79, 2), (24, 77, 2), (26, 74, 1), (27, 72, 1), (28, 70, 4)]
CH = [(46, (62, 65, 70)), (51, (63, 67, 70)), (41, (60, 65, 69)), (46, (62, 65, 70))]
BOSS = [(0, 43, 3), (3, 43, 1), (4, 46, 2), (6, 45, 2), (8, 43, 2), (10, 42, 2), (12, 43, 2), (14, 38, 2)]
def snd(inst, n, d, k):
    if inst == "fife": return fife(m2f(n + 12), max(0.09, d * 0.85), 0.26 * k, MR)
    if inst == "glock": return glock(m2f(n + 12), 0.28 * k, MR, 0.8)
    if inst == "box": return musicbox(m2f(n + 12), 0.42 * k, MR, 1.3)
    if inst == "pluck": return pluck(m2f(n), 0.6 * k, MR, 0.6, 0.55)
    if inst == "vibes": return vibes(m2f(n), 0.36 * k, MR, 1.1)
    return brass(m2f(n), max(0.1, d * 0.75), 0.5 * k, MR, "horn")
def parade(t0, t1, insts, k=1.0, e=E, first=0, drum=1, up=0, tuba=1):
    i = first
    while t0 + (i - first) * e < t1 - 0.04:
        t, b = t0 + (i - first) * e, i % 32
        for bb, n, d in PAR:
            if bb == b: [mput(snd(j, n + up, d * e, k * g), t, 1.0, 0.12) for j, g in insts]
        r, ch = CH[b // 8]
        if b % 4 == 0: mput(brass(m2f((r if b % 8 == 0 else r - 5 if r > 45 else r + 7) + up), 1.5 * e, 0.62 * k, MR), t, 1.0, -0.15) if tuba else (mput(pluck(m2f(r + up), 0.7 * k, MR, 0.5, 0.35), t, 1.0, -0.12) if b % 8 == 0 else None)
        if b % 4 == 2: [mput(pluck(m2f(c + up), 0.2 * k, MR, 0.28), t, 1.0, 0.22) for c in ch]
        if drum: mput(snare((0.26 if b % 4 == 2 else 0.1) * k, MR, 0.2), t, 0.55, 0.2) if b % 2 == 0 or b % 16 in (13, 15) else None; (mput(cymbal(0.14 * k, MR, 0.7), t, 0.5) if b % 16 == 0 else None)
        i += 1
def boss(t0, t1, k=1.0, e=E, first=0):
    i = first
    while t0 + (i - first) * e < t1 - 0.05:
        t, b = t0 + (i - first) * e, i % 16
        for bb, n, d in BOSS:
            if bb == b: mput(brass(m2f(n), max(0.09, d * e * 0.8), 0.8 * k, MR), t, 1.0, -0.1); mput(brass(m2f(n - 12), max(0.09, d * e * 0.7), 0.5 * k, MR), t, 1.0, 0.1)
        if b % 4 == 2: [mput(pluck(m2f(c), 0.22 * k, MR, 0.25), t, 1.0, 0.25) for c in (62, 67, 70)]
        if b % 8 == 0: mput(timpani(m2f(43), 0.45 * k, MR, 0.6), t, 0.9)
        i += 1
def hit(t, notes, k=1.0, lo=26): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
def fan(t, notes, k=0.8, gap=0.12): [mput(brass(m2f(n), gap * 0.85 if i < len(notes) - 1 else 0.45, k, MR), t + gap * i, 0.95, -0.1) for i, n in enumerate(notes)]
def chord(t, dur, notes, k=0.6): mput(pad([m2f(n) for n in notes], dur, k, MR, 0.15, 0.35), t, 1.0)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
BOX = (("box", 1.0), ("pluck", 0.7))
BAND = (("fife", 1.0), ("brass", 0.7)); F = lambda f: fr(f)
def wah(t, k=0.8): [mput(brass(m2f(n), 0.24 if i < 3 else 0.6, k, MR, "horn", -22.0, 0.07, 0.0 if i < 3 else -260.0), t + 0.26 * i, 0.95, -0.05) for i, n in enumerate((58, 57, 56, 55))]
# 1 straight in from the last frame; 2 the officer stops it, he starts it again on one fife
parade(0.0, F(at(2)) - 0.05, BAND, 1.05); cue(0.0, "music: the parade, on their feet"); hit(F(at(2)), (55, 58, 62), 1.0); fan(F(at(2, 1)), (43, 38), 0.9, 0.16); stop(at(2, 1) + 12, at(2, 2) - 1); parade(F(at(2, 2)), F(at(2, 6)) - 0.04, (("fife", 1.0),), 0.75, E, 0, 0, 0, 0); hit(F(at(2, 6)), (55, 58), 0.7); stop(at(2, 6) + 8, at(2, 7) - 1); parade(F(at(2, 7)), F(at(3)) - 0.04, (("fife", 1.0), ("pluck", 0.8)), 0.9, E, 16, 0, 0, 0)
# 3-4 up the steps, a tone higher, and as grand as a coronation
parade(F(at(3)), F(at(4)) - 0.04, BAND, 1.1, E, 0, 1, 2); fan(F(at(4)) - 0.05, (65, 70, 74, 77), 0.75, 0.13); hit(F(at(4, 4)), (58, 62, 65, 70), 1.0); cue(F(at(4)), "a fanfare for one")
# 5 yesterday: the same tune on one music box in the rain
chord(F(at(5)), F(at(5, 5) - at(5)) + 0.2, (43, 50, 58, 62), 0.7); [mput(musicbox(m2f(n), 0.42, MR, 1.5), F(at(5)) + 0.26 * i, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((82, 82, 84, 85, 82))]; cue(F(at(5)), "the tune on a music box, in minor"); chord(F(at(5, 5)), F(at(6) - at(5, 5)), (38, 49, 55, 61), 0.75); mput(timpani(m2f(38), 0.5, MR, 1.2), F(at(5, 8)), 1.0)
# 6-7 the bet, the laugh, the night
boss(F(at(6) - 2), F(at(7)) - 0.05, 1.0); boss(F(at(7)), F(at(7, 2)) - 0.1, 1.2); hit(F(at(7)), (55, 58, 62, 67), 1.0); stop(at(7, 2) - 3, at(7, 2) - 1); chord(F(at(7, 2)), F(at(8) - at(7, 2)) - 0.1, (43, 50, 57, 62, 65), 0.7); [mput(musicbox(m2f(n), 0.42, MR, 1.6), F(at(7, 2)) + 0.24 * i, 1.0, 0.25 * (-1) ** i) for i, n in enumerate((89, 86, 84, 82, 86))]; cue(F(at(7, 2)), "one night, on a music box")
# 8-9 a drum roll until the bar stops
hit(F(at(8)), (53, 57, 60), 0.7); parade(F(at(8, 1)), F(at(8, 5)) - 0.03, (("fife", 1.0), ("pluck", 0.8)), 0.95, E, 0, 1); i, a0, b0 = 0, F(at(8, 5)), F(at(9, 2))
while a0 + 0.045 * i < b0 - 0.02: mput(snare(0.1 + 0.2 * (0.045 * i / (b0 - a0)), MR, 0.16), a0 + 0.045 * i, 0.6, 0.1); i += 1
cue(a0, "a drum roll"); stop(at(9, 2), at(9, 2) + 5); [mput(vibes(m2f(n), 0.42, MR, 1.6), F(at(9, 2)) + 0.18 + 0.1 * i, 1.0, 0.15 * (-1) ** i) for i, n in enumerate((70, 74, 77, 82))]; hit(F(at(9, 5)), (58, 65, 70, 74, 77), 1.2); mput(cymbal(0.4, MR, 1.4), F(at(9, 5)), 0.6); cue(F(at(9, 5)), "on the line")
# 10 he looks everywhere: his stomp on tiptoe, three steps up
fan(F(at(10)), (43, 42, 41, 38), 0.9, 0.12)
for w, n in ((1, 50), (2, 53), (3, 56)): [mput(pluck(m2f(n + q), 0.7, MR, 0.4, 0.4), F(at(10, w)) + 0.11 * j, 1.0, 0.2 * (-1) ** j) for j, q in enumerate((0, 3, 6, 3))]
boss(F(at(10, 4)), F(at(10, 8)) - 0.05, 0.6); hit(F(at(10, 11)), (58, 65, 70, 74), 0.9); cue(F(at(10, 1)), "his stomp on tiptoe"); stop(at(10, 11) + 9, at(11) - 1)
# 11-13 the reason: warm; the cushions climb a scale, and come down again
chord(F(at(11)), F(at(12) - at(11)) + 0.1, (46, 53, 58, 62, 65), 0.6); parade(F(at(11, 2)), F(at(12) - 3), (("vibes", 1.0),), 0.8, E * 1.15, 0, 0, 0, 0); chord(F(at(12)), F(at(13) - at(12)) + 0.1, (51, 58, 63, 67, 70), 0.65); [mput(musicbox(m2f(n), 0.42, MR, 1.4), F(CJ["puff"] - 2 + 6.2 * i), 1.0, 0.2 - 0.1 * i) for i, n in enumerate((75, 79, 82, 84, 87))]; cue(F(CJ["puff"]), "one note up for every cushion")
chord(F(at(13)), F(at(13, 10) - at(13)) + 0.1, (41, 53, 57, 60, 63), 0.65); [mput(pluck(m2f(n), 0.6, MR, 0.6, 0.4), F(CJ["squash"][0] + 4 + (CJ["squash"][1] - CJ["squash"][0] - 8) * i / 5), 1.0, 0.1 * (-1) ** i) for i, n in enumerate((75, 72, 70, 67, 63))]; cue(F(CJ["squash"][0]), "and one note down"); fan(F(CJ["jumpa"] - 2), (65, 70, 74, 77), 0.8, 0.09); hit(F(CJ["jumpb"] - 1), (58, 62, 65, 70, 74), 1.2); mput(cymbal(0.45, MR, 1.6), F(CJ["jumpb"] - 1), 0.6); cue(F(CJ["jumpb"]), "he didn't stand: the whole band")
# 14 the hat flies; the evening belongs to him
parade(F(CJ["jumpb"] + 3), F(at(14, 3)), BAND, 1.1, E, 16); i = 0
while F(CJ["hata"]) + 0.05 * i < F(CJ["hatb"]) - 0.02: mput(glock(m2f([82, 84, 86, 87, 89, 91, 93, 94, 96, 98, 99, 101, 103, 105, 106, 108][min(15, i)]), 0.2, MR, 0.5), F(CJ["hata"]) + 0.05 * i, 1.0, 0.4 - 0.05 * i); i += 1
hit(F(CJ["hatb"]), (58, 62, 65, 70), 1.0); parade(F(at(14, 5)), F(at(14, 12)) - 0.05, (("brass", 1.0), ("vibes", 0.7)), 0.95, E * 1.2, 0, 1); cue(F(at(14, 5)), "the parade in the evening, slower, his"); stop(at(14, 12) - 1, at(14, 14)); mput(timpani(m2f(43), 0.6, MR, 1.0), F(at(14, 14)), 1.0)
# 15 the officer's stomp, sure of itself; then the floor goes
boss(F(at(15)), F(at(15, 5)) - 0.05, 1.2); wah(F(at(15, 5))); cue(F(at(15, 5)), "four notes down"); mput(timpani(m2f(31), 0.7, MR, 1.4), F(at(15, 8)), 1.0); stop(at(15, 8) + 14, at(16) - 1)
# 16 his bet, played by the other band
hit(F(at(16)), (58, 62, 65, 70), 1.0); parade(F(at(16)), F(CJ["out"]), BAND + (("glock", 0.7),), 1.15, E, 16, 1, 2); cue(F(at(16)), "the officer's words, the parade's tune")
# 17 straight on into frame 0
nb = int((DUR - F(CJ["out"] + 2)) / E); T0 = DUR - nb * E; parade(T0, DUR, BAND, 1.05, E, (32 - nb % 32) % 32); cue(T0, "the parade, straight into frame 0")

mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in [s for s in stops if s[1] > s[0]]: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = set("man arrives police test lying door get up my turn no wait carry stairs past everybody waves like king yesterday officer measured one centimetre too short grow tomorrow hat laughed nobody grows night next gets bar comes down stops line impossible feet hair ruler checks still trick you did last while lie cushions back puff stand hour lose about didn't his evening points now sir stood day yourself morning again".split())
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
    fh.write(f"# Why His Friends Carried Him to the Test - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 18): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
