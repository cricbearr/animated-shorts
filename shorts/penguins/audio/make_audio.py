# Sound for "Why 200 Prisoners Walked Like Penguins": the owner's voice take, an original score and synthesized SFX.
# One tune, the penguin waddle in G: a tuba and a rocking third, one beat for every step they take (13.3 frames). It goes through rain (minor, plucked), snow (glass)
# and summer (brass), is whistled by the man who is jailed for whistling, and stops dead when somebody finds the dirt. The warden laughs to it, the old man hums it
# back slowly, two hundred men step over the wall to it, and the warden starts to waddle to it, straight into frame 0.
# No synthesized voices, laughs or crowd chatter: the band laughs. The whistle is an instrument.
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
from sfx_gen import whoosh, breeze, clink, bird_chirps, creak, wood_crack, boot, timber_tear, stroll_step

B = json.load(open(os.path.join(HERE, "beats.json"))); CJ = json.load(open(os.path.join(HERE, "cuts.json")))
TOTAL, WORDS = B["TOTAL"], B["WORDS"]; DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
norm = lambda w: "".join(c for c in w.lower() if c.isalpha() or c == "'")
def at(line, n=0): return [w["f"] for w in WORDS if w["line"] == line][n]
def end(line, n=-1): return [w["e"] for w in WORDS if w["line"] == line][n]
SHOT = {i: (a, b) for i, a, b in CJ["shots"]}; CUTS = CJ["cuts"]
L = {i: at(i) for i in range(1, 17)}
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
def grains(dur, r, per_s, lo, hi, amp=1.0):  # a great many tiny ticks: rain, sand, grit
    n = ns(dur); x = np.zeros(n); k = int(per_s * dur); x[r.integers(0, n, k)] = r.standard_normal(k); return bp(x, lo, hi) * 6 * amp
def rainbed(a, b): return st(0.25 * bp(rng(401).standard_normal(ns(D(a, b))), 900, 6500) + grains(D(a, b), rng(402), 260, 1200, 7000, 0.8))
SE = CJ["seas"]; sh = lambda i: SHOT[i][0]
yard = lambda s, d, g=0.35: 0.4 * breeze(d, rng(s), 0.6, 0.2, 1000) + 0.5 * st(bird_chirps(d, rng(s + 1), g))
bed(yard(3, D(0, L[2] - 3)), 0, L[2] - 3, -26, 0.02, 0.08, "the yard: light wind, birds"); bed(yard(5, D(L[2] - 3, CJ["slam"])), L[2] - 3, CJ["slam"], -25, 0.05, 0.02); bed(yard(7, D(L[3] - 3, SE["rain"]["a"]), 0.2), L[3] - 3, SE["rain"]["a"], -27, 0.05, 0.05)
bed(rainbed(SE["rain"]["a"], SE["rain"]["b"]), SE["rain"]["a"], SE["rain"]["b"], -17, 0.03, 0.05, "rain"); bed(0.8 * breeze(D(SE["snow"]["a"], SE["snow"]["b"]), rng(9), 1.0, 0.5, 520), SE["snow"]["a"], SE["snow"]["b"], -18, 0.05, 0.05, "snow: the wind goes soft")
bed(yard(11, D(SE["summer"]["a"], sh("rip")), 0.8), SE["summer"]["a"], sh("rip"), -24, 0.05, 0.05, "summer: birds"); bed(yard(13, D(sh("out"), sh("rebuilt")), 0.4), sh("out"), sh("rebuilt"), -25, 0.08, 0.08, "evening air"); bed(yard(15, D(sh("rebuilt"), TOTAL)), sh("rebuilt"), TOTAL, -26, 0.08, 0.02)
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -31, 0.25 * ((c % 3) - 1))
STEPF = 0.22 / 0.0165  # frames between two steps of the waddle
def waddle(a, b, g=-19, many=3, splash=0, soft=0, name=None, s=0):
    for i, f in enumerate(np.arange(np.ceil(a / STEPF) * STEPF, b, STEPF)):
        for j in range(many):
            q = rng(2000 + s + 10 * i + j); put((stroll_step(q, 0.9) if not soft else lp(q.standard_normal(ns(0.12)), 1300) * np.exp(-tt(0.12) / 0.03) * 0.7), fr(f) + 0.018 * j * q.random() * many, g - 1.5 * j, 0.5 * (-1) ** (i + j) * q.random(), name if i == 0 and j == 0 else None)
            if splash: put(bp(q.standard_normal(ns(0.14)), 500, 4200) * np.exp(-tt(0.14) / 0.035), fr(f) + 0.02 * j, g - 3, 0.4 * (-1) ** j)
def trickle(a, b, g, p=0.0, name=None): d = fr(b - a); x = grains(d, rng(int(a)), 700, 1800, 7500, 0.6) + grains(d, rng(int(a) + 1), 60, 500, 1800, 0.9); put(fades(x, 0.05, 0.2), fr(a), g, p, name)
def shut(t, k=1.0, name=None, g=-5):  # a cell door
    for i, f0 in enumerate((172, 389, 611, 934, 1530)): put(clink(rng(600 + i), f0, 0.7 - 0.09 * i, 0.9) * k, t, g - 2 * i, 0.1 * (-1) ** i, name if i == 0 else None, wet=True)
    put(boom(rng(610), 52, 0.7, k), t, g - 2)
# 1 the yard
waddle(0, L[2] - 6, -18, 3, name="two hundred pairs of shoes, all in step"); put(whoosh(1.5, rng(20), 0.45, 160, 1700), fr(sh("hook~drone")) - 0.05, -13, 0.0, "straight up into the air"); bed(1.0 * breeze(D(sh("hook~drone") + 24, sh("hook~guards") + 14), rng(23), 1.0, 0.5, 700), sh("hook~drone") + 24, sh("hook~guards") + 14, -19, 0.4, 0.35, "wind, high over the jail"); put(whoosh(1.0, rng(21), 0.62, 200, 2100), fr(sh("hook~guards")) - 0.02, -13, 0.1, "and down like a bird"); put(whoosh(0.35, rng(22), 0.4, 400, 2200), fr(sh("hook~guards")) + 0.6, -20, 0.2)
for i in range(7): put(thump(rng(120 + i), 150 + 30 * (i % 3), 0.09, 0.8), fr(at(1, 11) + 5 * i), -17, 0.5 * np.sin(i * 1.9), "slapped knees" if i == 0 else None)
# 2 the whistler
for i, f in enumerate(range(L[2], CJ["slam"] - 4, 9)): put(boot(rng(30 + i), 0.4), fr(f), -20, 0.1)
shut(fr(CJ["slam"]), 1.1, "the bars fall", -6); put(clink(rng(41), 700, 0.2, 0.8), fr(CJ["slam"]) + 0.16, -15, 0.2, wet=True)
# 3 the warden and his wall
put(thump(rng(50), 120, 0.2, 1.0), fr(L[3]), -13, 0.0, "heels together"); put(whoosh(0.4, rng(51), 0.4, 500, 2600), fr(at(3, 6) - 8), -17, 0.2); put(whoosh(1.1, rng(52), 0.5, 160, 1000), fr(sh("boast~wall")), -18, 0.0, "back and up, to the wall")
# 4 the seasons
waddle(SE["rain"]["a"], SE["rain"]["b"], -16, 3, splash=1, name="puddles", s=300); waddle(SE["snow"]["a"], SE["snow"]["b"], -17, 3, soft=1, name="crunch, crunch", s=400); waddle(SE["summer"]["a"], L[5] - 4, -18, 3, name="dry ground again", s=500)
for f in (SE["snow"]["a"], SE["summer"]["a"]): put(whoosh(0.4, rng(f), 0.5, 300, 2600), fr(f) - 0.2, -13, 0.0, "a post passes the lens")
for i in range(5): put(clink(rng(70 + i), 1900 + 600 * rng(75 + i).random(), 0.05, 0.6), fr(SE["rain"]["a"] + 4 + 7 * i), -22, 0.5 * (-1) ** i)
put(boom(rng(78), 60, 0.5, 0.8), fr(at(4, 16)), -13, 0.0, "the guard waddles too")
# 5-6 the leg
put(clink(rng(80), 1500, 0.2, 0.7), fr(L[5] + 8), -20, 0.2, "his tea"); put(whoosh(0.4, rng(81), 0.4, 300, 1500), fr(sh("spot~leg")), -19); trickle(at(5, 8) - 3, L[6] - 2, -10, 0.05, "dirt runs out of a trouser leg")
put(whoosh(0.22, rng(82), 0.3, 600, 3200), fr(sh("spot~shout")), -13); put(clink(rng(83), 1100, 0.3, 1.0), fr(L[6]) + 0.12, -12, 0.3, "the cup falls", wet=True); put(boom(rng(84), 50, 0.8), fr(at(6, 3)), -10)
# 7 the floor
RP = CJ["rip"]
for i in range(RP["n"]): f = RP["a"] + i * RP["every"]; put(boom(rng(700 + i), 58 - 4 * i, 0.6, 0.9 + 0.15 * i), fr(f), -8 + i, 0.0, "a heave: the camera jerks" if i == 0 else None); put(timber_tear(rng(90 + i), 0.4), fr(f), -8, 0.4 * (-1) ** i, "boards fly" if i == 0 else None); put(knock(rng(96 + i), 1.0, 170 + 20 * i), fr(f + 13), -13, -0.5 * (-1) ** i)
put(whoosh(0.7, rng(101), 0.5, 120, 800), fr(sh("rip~hole")), -14, 0.0, "down into the hole", wet=True); put(boom(rng(102), 36, 1.2, 0.8), fr(at(7, 12)), -10, wet=True)
# 8 the tunnel
for i, f in enumerate(np.arange(sh("crawl"), CJ["bonk"] - 2, 4.5)): put(rustle(0.13, rng(1000 + i), 1.1, 300, 2000), fr(f), -13, 0.2 * (-1) ** i, "hands and knees" if i == 0 else None); put(thump(rng(1050 + i), 130, 0.1, 0.8), fr(f), -16, 0.2 * (-1) ** i)
put(bonk(rng(110), 1.2), fr(CJ["bonk"]), -5, 0.0, "BONK", wet=True); trickle(CJ["bonk"] + 2, CJ["bonk"] + 18, -15); put(clink(rng(111), 2850, 0.9, 1.0), fr(at(8, 12)), -8, 0.1, "a spoon", wet=True); put(clink(rng(112), 5700, 0.5, 0.6), fr(at(8, 12)), -16, 0.1, wet=True)
# 9-11 cell nine
put(clink(rng(120), 2700, 0.25, 0.7), fr(L[9] + 4), -17, -0.2, "he waves the spoon"); put(whoosh(0.3, rng(121), 0.4, 500, 2400), fr(at(9, 6)), -18, 0.1); [put(thump(rng(122 + i), 160, 0.09, 0.8), fr(end(9)) + 0.13 * i, -15, 0.0, "he slaps the floor" if i == 0 else None) for i in range(4)]
put(pop(0.7), fr(at(10, 3)), -17, 0.1, "the old man smiles"); trickle(at(10, 18) + 3, L[11] - 2, -14, 0.0, "the last of the dirt"); put(clink(rng(130), 2400, 0.35, 0.8), fr(at(11, 3) + 5), -13, 0.0, "the spoon drops", wet=True)
put(wood_crack(rng(131)), fr(CJ["burst"]), -9, 0.0, "the shutters burst open"); put(thump(rng(132), 80, 0.3, 1.2), fr(CJ["burst"] + 10), -8, 0.0, "he lands at once"); [put(boot(rng(133 + i), 0.9), fr(CJ["burst"] + 13 + 6 * i), -13, 0.0) for i in range(4)]
# 12 the sum
for i, n in enumerate((0, 2, 5)): put(boom(rng(140 + i), 44 - 3 * i, 1.0, 0.9 + 0.1 * i), fr(at(12, n)), -10 + i, 0.0, ("three years", "two hundred men", "two trouser legs each")[i], wet=True)
put(whoosh(1.3, rng(145), 0.35, 200, 1500), fr(sh("legs")), -15, 0.0, "through the ranks"); trickle(at(12, 5), at(13, 2) - 4, -11, 0.0, "it runs out of every leg"); put(whoosh(1.4, rng(146), 0.5, 180, 1400), fr(sh("legs~free")), -16, 0.0, "over the wall")
# 14 home
for i in range(12): put(rustle(0.12, rng(150 + i), 1.0, 700, 4200), fr(at(14, 3)) + 0.03 * i, -16, 0.7 * np.sin(i * 1.7), "two hundred caps" if i == 0 else None)
for i in range(26): put(boot(rng(170 + i), 0.55), fr(CJ["step"] + 6) + 0.085 * i, -16, 0.6 * np.sin(i * 2.3), "over the wall" if i == 0 else None)
waddle(at(14, 9), L[15] - 5, -18, 2, soft=1, name="grass", s=600)
# 15 the new wall
G_ = CJ["grow"]; nb = 15
for i in range(nb): f = G_["a"] + (G_["b"] - G_["a"]) * (i / nb) ** 0.9; put(knock(rng(200 + i), 1.1, 120 + 9 * i), fr(f), -10, 0.35 * (-1) ** i, "stone on stone" if i == 0 else None); put(grains(0.12, rng(220 + i), 500, 600, 4000, 0.8), fr(f), -17, 0.3 * (-1) ** i)
put(boom(rng(240), 42, 1.0, 1.1), fr(G_["b"]), -7, 0.0, "the last block", wet=True); put(whoosh(1.3, rng(241), 0.6, 150, 1100), fr(sh("rebuilt~down")), -16, 0.0, "all the way down"); shut(fr(at(15, 12)), 0.8, "locked up", -11)
# 16
waddle(CJ["loop"] + 2, TOTAL, -16, 1, name="one pair of shoes", s=700); trickle(at(16, 6), TOTAL - 2, -18, -0.2, "and a little dirt")
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
BT = STEPF / 30  # one beat = one step
# the waddle: it leans left, it leans right, and trips over its own feet at the end of the line. (beat, note, length); G major, eight steps
TUNE = [(0, 67, .6), (.67, 71, .3), (1, 74, .8), (2, 71, .6), (2.67, 74, .3), (3, 71, .8), (4, 72, .6), (4.67, 76, .3), (5, 72, .6), (5.67, 69, .3), (6, 66, .3), (6.33, 69, .3), (6.67, 66, .3), (7, 62, .8)]
MINOR = {71: 70, 76: 75, 66: 66, 69: 69}
CH = {"G": (43, (62, 67, 71)), "g": (43, (62, 67, 70)), "D": (38, (62, 66, 69)), "C": (36, (64, 67, 72)), "c": (36, (63, 67, 72)), "e": (40, (64, 67, 71)), "Eb": (39, (63, 67, 70))}
def oom(t0, t1, prog, k=1.0, bt=BT, light=False, up=0, chord=True):
    i, t = 0, t0
    while t < t1 - 0.05:
        r, ch = CH[prog[(i // 2) % len(prog)]]; lo = r + (0 if i % 2 == 0 else -5 if r > 40 else 7) + up
        if light: mput(pluck(m2f(lo + 12), 0.6 * k, MR, 0.45, 0.35), t, 1.0, -0.1)
        else: mput(brass(m2f(lo), 0.17, 0.62 * k, MR), t, 0.85, -0.15); mput(brush(0.28 * k, MR, 0.2), t + bt * 0.5, 0.8, 0.2)
        if chord and t + bt * 0.5 < t1 - 0.03: [mput((pluck if not light else vibes)(m2f(c + up), (0.26 if not light else 0.11) * k, MR, 0.25), t + bt * 0.5, 1.0, 0.25) for c in ch]
        t += bt; i += 1
def voice_of(inst, n, d, k):
    if inst == "pluck": return pluck(m2f(n), 0.66 * k, MR, 0.7, 0.6)
    if inst == "box": return musicbox(m2f(n + 12), 0.36 * k, MR, 1.4)
    if inst == "glock": return glock(m2f(n + 12), 0.3 * k, MR, 0.9)
    if inst == "fife": return fife(m2f(n + 12), max(0.1, d * 0.8), 0.34 * k, MR)
    if inst == "vibes": return vibes(m2f(n), 0.34 * k, MR, 1.2)
    return brass(m2f(n), max(0.11, d * 0.78), 0.55 * k, MR)
def tune(t0, t1, inst="pluck", k=1.0, up=0, bt=BT, first=0, minor=False, rep=4):
    for j in range(rep):
        for b, n, d in TUNE:
            t = t0 + (j * 8 + b - first) * bt
            if t0 - 0.001 <= t < t1 - 0.04: mput(voice_of(inst, (MINOR.get(n, n) if minor else n) + up, d * bt, k), t, 1.0, 0.12)
def hit(t, notes, k=1.0, lo=31): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
def low(a, b, notes, k=1.0, fin=0.3, fout=0.3):
    d = fr(b - a); t = tt(d); y = np.zeros((2, len(t)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.997), (1, 1.003)): y[c] += (0.5 * signal.sawtooth(phase(np.full(len(t), m2f(n) * det)) + j) + np.sin(2 * np.pi * m2f(n) * det * t + j)) / len(notes)
    y = np.array([lp(c, 340) for c in y]) * (0.78 + 0.22 * np.sin(2 * np.pi * 0.4 * t)); e = np.ones(len(t)); e[: ns(fin)] = np.linspace(0, 1, ns(fin)); e[-ns(fout):] = np.linspace(1, 0, ns(fout)); place(mus, y * e * 0.5 * k, fr(a), 1.0)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
P0 = lambda f: np.ceil(f / STEPF - 1e-6) * STEPF / 30  # the first step at or after a frame
# 1 the walk
oom(0.0, fr(L[2] - 6), ("G", "G", "C", "D"), 1.0); tune(0.0, fr(L[2] - 6), "pluck", 1.0); tune(0.0, fr(L[2] - 6), "glock", 0.6); tune(8 * BT, fr(L[2] - 6), "fife", 0.8); cue(0.0, "music: the waddle, one beat a step")
# 2 the whistle is the same tune; the door falls in the middle of it, and it goes straight on
stop(L[2] - 5, L[2] - 3); W0 = fr(L[2] - 2); wn = [(W0 + b * 0.27, d * 0.27, n + 12, 0.8) for b, n, d in TUNE[:12] if W0 + b * 0.27 + d * 0.27 < fr(L[3] - 5)]; wt, wx = whistle(wn, rng(198)); mput(wx * 0.55, wt, 1.0, 0.1); cue(W0, "he whistles the same tune, before the door and after it")
oom(W0, fr(CJ["slam"]) - 0.05, ("G",), 0.4, 0.27, True)
# 3 the warden: the tune in boots
M0 = fr(L[3]); oom(M0, fr(at(3, 5)), ("g", "D"), 0.95, 0.4, chord=False); tune(M0, fr(at(3, 5)), "brass", 0.85, -12, 0.4, minor=True); cue(M0, "the warden: the tune in boots, in minor"); [mput(brass(m2f(n), 0.5, 0.75, MR), fr(at(3, 6)) + 0.42 * i, 0.9, -0.1) for i, n in enumerate((43, 46, 50))]; mput(brass(m2f(55), 0.6, 0.9, MR), fr(at(3, 12)), 1.0); mput(brass(m2f(43), 0.6, 0.9, MR), fr(at(3, 12)), 1.0); mput(timpani(m2f(43), 0.9, MR, 1.4), fr(at(3, 12)))
# 4 one tune, three seasons
Ra, Rb, Sa, Sb, Ua = (fr(x) for x in (SE["rain"]["a"], SE["rain"]["b"], SE["snow"]["a"], SE["snow"]["b"], SE["summer"]["a"]))
oom(Ra, Rb, ("g", "D"), 0.8, BT, True); tune(Ra, Rb, "pluck", 0.95, 0, minor=True); cue(Ra, "rain: plucked, in minor"); oom(Sa, Sb, ("Eb", "c"), 0.5, BT, True); tune(Sa, Sb, "glock", 0.9, 0, minor=True); tune(Sa, Sb, "box", 0.8, -12, minor=True); cue(Sa, "snow: on glass")
Ue = fr(at(4, 16) - 2); oom(Ua, Ue, ("G", "C"), 1.05); tune(Ua, Ue, "brass", 0.9); tune(Ua, Ue, "fife", 0.8); cue(Ua, "summer: the whole band"); [mput(brass(m2f(n), d, 0.75, MR), fr(at(4, 16)) + t0, 0.95, 0.1) for n, t0, d in ((43, 0, .2), (47, .22, .2), (43, .44, .4))]; cue(fr(at(4, 16)), "the tuba, for the guard")
# 5 tiptoe, and it stops for the dirt
def tiptoe(a, b, root, k=1.0, sp=0.2):
    seq = [0, 3, 6, 7, 6, 9, 10, 12, 13, 15, 16, 18, 19, 21]; t = fr(a); i = 0
    while t < fr(b) - 0.06: mput(pluck(m2f(root + seq[min(i, 13)]), (0.42 + 0.02 * i) * k, MR, 0.28, 0.5), t, 1.0, 0.15 * (-1) ** i); t += sp; i += 1
[mput(vibes(m2f(n), 0.2, MR, 1.2), fr(L[5]) + 0.44 * i, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((67, 70, 74))]; tiptoe(at(5, 4), at(5, 8) - 2, 50, 1.0, 0.18); stop(at(5, 8) - 2, at(5, 13) - 3); cue(fr(at(5, 8)), "SILENCE: only the dirt"); low(at(5, 11), L[6] - 2, (31, 38), 0.9, 0.2, 0.05)
hit(fr(L[6]), (67, 70, 73), 0.9); [mput(brass(m2f(n), 0.09, 0.8, MR), fr(L[6]) + 0.125 * i, 0.9, 0.2 * (-1) ** i) for i, n in enumerate((62, 68, 62, 68, 62, 68, 62, 68))]; cue(fr(L[6]), "alarm")
# 7 boards: a note a board
oom(fr(L[7]), fr(at(7, 9)) - 0.05, ("g", "g", "D"), 0.9, RP["every"] / 60, chord=False)
for i in range(RP["n"]): f = RP["a"] + i * RP["every"]; [mput(brass(m2f(n + 2 * i), 0.16, 0.75, MR), fr(f), 1.0, 0.1) for n in (58, 62)]
cue(fr(L[7]), "he tears up the floor"); stop(at(7, 9) - 2, at(7, 10) - 1); hit(fr(at(7, 12)), (55, 61, 64), 1.0); low(at(7, 10), L[8] - 2, (31, 37), 0.9, 0.05, 0.1)
# 8 the crawl, and the end of it
CB = 0.148; seq = [0, 1, 3, 1, 5, 3, 6, 5]; t, i = fr(L[8] - 2), 0
while t < fr(CJ["bonk"]) - 0.05: mput(pluck(m2f(43 + seq[i % 8] + 2 * (i // 8)), 0.7, MR, 0.25, 0.4), t, 1.0, 0.2 * (-1) ** i); (mput(brass(m2f(31 + 2 * (i // 8)), 0.12, 0.55, MR), t, 0.8) if i % 4 == 0 else None); t += CB; i += 1
cue(fr(L[8]), "he crawls"); stop(CJ["bonk"], CJ["bonk"] + 12); [mput(pluck(m2f(n), 0.6, MR, 0.35, 0.5), fr(at(8, 10)) + 0.16 * j, 1.0) for j, n in enumerate((62, 61))]; mput(glock(m2f(98), 0.42, MR, 1.8), fr(at(8, 12))); cue(fr(at(8, 12)), "ping")
# the laugh: the band does it, on the waddle
H0 = fr(end(8) + 7); oom(H0, fr(at(9, 8)) + 0.4, ("G", "C", "G", "D"), 0.95, 0.36); tune(H0, fr(at(9, 8)) + 0.4, "brass", 0.95, -12, 0.36); cue(H0, "the warden laughs to their tune"); [mput(brass(m2f(n), d, 0.7, MR), fr(at(9, 8)) + 0.45 + t0, 0.95, 0.1) for n, t0, d in ((55, 0, .1), (55, .14, .1), (43, .28, .4))]
# 10 the old man hums it back, slowly
O0 = fr(L[10]) + 0.1; tune(O0, fr(at(10, 12)) - 0.1, "vibes", 0.95, 0, 0.5); tune(O0, fr(at(10, 12)) - 0.1, "box", 0.7, -12, 0.5); [mput(pluck(m2f(n), 0.42, MR, 0.9, 0.3), O0 + 1.0 * i, 1.0, -0.1) for i, n in enumerate((43, 40, 36, 38))]; cue(O0, "the old man: the same tune, slowly")
[mput(vibes(m2f(n), 0.24, MR, 1.0), fr(at(10, 12)) + 0.2 * i, 1.0) for i, n in enumerate((67, 66, 64, 61))]; mput(pluck(m2f(31 + 12), 0.8, MR, 1.2, 0.3), fr(at(10, 18))); mput(vibes(m2f(61), 0.35, MR, 1.6), fr(at(10, 18))); stop(at(10, 18) + 8, L[11] - 1)
# 11 nothing, then out
[mput(brass(m2f(n), 0.28, 0.6 - 0.12 * i, MR), fr(L[11]) + 0.4 * i, 0.9) for i, n in enumerate((47, 46, 42))]; cue(fr(L[11]), "the laugh runs out of air"); RN = fr(at(11, 4)); [mput(pluck(m2f(55 + [0, 1, 3, 4, 6, 7, 9, 10][i % 8]), 0.55, MR, 0.25, 0.6), RN + 0.1 * i, 1.0, 0.2) for i in range(8)]
# 12 the sum: three notes, each one bigger
low(at(12, 0) - 4, at(13, 0) - 2, (31, 38), 0.8, 0.3, 0.2)
for i, (n, c) in enumerate(((0, (55, 62)), (2, (55, 62, 67)), (5, (55, 62, 67, 73)))): hit(fr(at(12, n)), c, 0.8 + 0.15 * i); mput(pad([m2f(x) for x in c], 1.2, 0.5 + 0.1 * i, MR, 0.05, 0.5), fr(at(12, n)), 0.9)
t, i = fr(at(12, 5)), 0
while t < fr(at(13, 2)): mput(pluck(m2f(50 + i), 0.34 + 0.02 * i, MR, 0.2, 0.55), t, 1.0, 0.2 * (-1) ** i); t += 0.11; i += 1
cue(fr(at(12, 0)), "the sum")
# 13 the world outside: the first wide major chord
[mput(brass(m2f(n), 0.35, 0.6, MR), fr(at(13, 2)) + 0.4 * i, 0.9) for i, n in enumerate((43, 42, 40))]; V0 = fr(sh("legs~free") + 16); mput(pad([m2f(n) for n in (43, 50, 55, 59, 62, 67, 71)], fr(L[14]) - V0 + 1.0, 0.95, MR, 0.35, 0.6), V0, 1.25); mput(cymbal(0.22, MR, 2.0), V0 + 0.2, 0.6); [mput(glock(m2f(n), 0.32, MR, 1.4), V0 + 0.1 + 0.09 * i, 1.0, 0.3 * (-1) ** i) for i, n in enumerate((79, 83, 86, 91))]; cue(V0, "the first wide major chord: the world outside")
# 14 home: everybody
[mput(brass(m2f(n), 0.3, 0.55, MR), fr(at(14, 3)) + 0.0 * i, 0.9, 0.2 * (-1) ** i) for i, n in enumerate((55, 59, 62))]; mput(snare(0.35, MR), fr(at(14, 3)), 0.6); HM = fr(L[14] + 58); HE = fr(L[15] - 4); oom(HM, HE, ("G", "C", "D", "G"), 1.2, 0.4); [tune(HM, HE, a, b, c, 0.4) for a, b, c in (("brass", 1.05, 0), ("fife", 1.0, 0), ("glock", 0.7, 0))]; mput(pad([m2f(n) for n in (55, 62, 67)], HE - HM, 0.45, MR, 0.2, 0.3), HM); cue(HM, "two hundred men and the whole band")
# 15 stone by stone
for i in range(nb): f = G_["a"] + (G_["b"] - G_["a"]) * (i / nb) ** 0.9; mput(pluck(m2f((43, 45, 47, 48, 50, 52, 54, 55, 57, 59, 60, 62, 64, 66, 67)[i]), 0.7, MR, 0.5, 0.55), fr(f), 1.0, 0.2 * (-1) ** i); mput(brass(m2f((43, 45, 47, 48, 50, 52, 54, 55, 57, 59, 60, 62, 64, 66, 67)[i]), 0.1, 0.4, MR), fr(f), 0.8)
cue(fr(G_["a"]), "a note for every course"); hit(fr(G_["b"]), (55, 62, 67, 71), 1.1); DN = fr(sh("rebuilt~down") + 4); [mput(vibes(m2f(n), 0.26, MR, 0.9), DN + 0.16 * i, 1.0, 0.15 * (-1) ** i) for i, n in enumerate((79, 78, 76, 74, 72, 71, 69, 67, 66, 64))]; [mput(brass(m2f(n), d, 0.65, MR), fr(at(15, 18)) + t0, 0.95) for n, t0, d in ((46, 0, .16), (45, .2, .16), (43, .4, .3))]; cue(fr(at(15, 18)), "the warden's boots, very small")
# 16 the first steps: tuba alone, then the tune is back in frame 0
[mput(vibes(m2f(n), 0.24, MR, 1.0), fr(L[16]) + 0.27 * i, 1.0) for i, n in enumerate((67, 71, 74))]; LP = DUR - 3 * BT; [mput(brass(m2f(n), 0.17, 0.6, MR), LP + BT * i, 0.85, -0.15) for i, n in enumerate((43, 38, 43))]; [mput(pluck(m2f(n), 0.55, MR, 0.5, 0.6), LP + BT * b, 1.0, 0.12) for b, n in ((1, 62), (2, 66), (2.33, 69), (2.67, 66))]; cue(LP, "three steps, and into the tune of frame 0")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"prisoners", "penguins", "guards", "laughing", "jailed", "whistling", "waddle", "over", "wall", "rain", "snow", "summer", "waddling", "dirt", "trickling", "trouser", "leg", "digging", "tunnel", "rips", "floor", "nine", "crawls", "dead", "end", "spoon", "three", "years", "nowhere", "oldest", "smiles", "never", "way", "out", "got", "stops", "runs", "outside", "hundred", "men", "legs", "giant", "knees", "hats", "step", "home", "rebuilt", "twice", "high", "first", "locked", "warden", "starts"}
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
    fh.write(f"# Why 200 Prisoners Walked Like Penguins - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 17): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
