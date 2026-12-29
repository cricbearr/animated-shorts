# Sound for "Why He Let Sheep Ruin His Dam": the owner's voice take, an original score and synthesized SFX.
# Two tunes: the herd's jig in D (6/8) that every whistle of the farmer calls up, and the engineer's stiff march. The march falls down the stairs with his dam; in spring his brass plays the jig.
# The whistle is an instrument. No synthesized voices, laughs or bleats: the sheep are hooves and bells.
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
from sfx_gen import whoosh, breeze, clink, bird_chirps, creak, wood_crack, boot, timber_tear, stroll_step, bubbles, splash_big, water_bed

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
sh = lambda i: SHOT[i][0]
air = lambda s, d, g=0.35, w=0.5: w * breeze(d, rng(s), 0.7, 0.25, 900) + 0.5 * st(bird_chirps(d, rng(s + 1), max(g, 0.02)))
storm = lambda a, b, s: st(0.24 * bp(rng(s).standard_normal(ns(D(a, b))), 700, 6500) + grains(D(a, b), rng(s + 1), 260, 1200, 7000, 0.7)) + 0.8 * breeze(D(a, b), rng(s + 2), 1.1, 0.6, 480)
def bedair(a, b, s, g=-26, birds=0.3, w=0.5): bed(air(s, D(a, b), birds, w), a, b, g, 0.05, 0.05)
bedair(0, sh("town"), 3); bedair(sh("town"), sh("pile"), 5, -24, 0.4); bedair(sh("pile"), sh("mud"), 7, -26, 0.3); bedair(sh("mud"), sh("street"), 9, -25, 0.15, 0.9); bedair(sh("stop"), sh("more"), 11, -26, 0.1); bedair(sh("more"), sh("night"), 13, -20, 0.0, 1.4)
bed(storm(sh("night"), sh("why"), 401), sh("night"), sh("why"), -19, 0.05, 0.05, "rain and wind"); bedair(sh("loose"), sh("hooves"), 15, -24, 0.5); bedair(sh("spring"), TOTAL, 17, -24, 0.7)
for c in CUTS: put(whoosh(0.26, rng(c), 0.2, 400, 1800), fr(c) - 0.13, -31, 0.25 * ((c % 3) - 1))
def hoof(r, k=1.0, wet=0.35):  # one small hoof on damp earth
    t = tt(0.09); y = np.sin(phase(np.geomspace(230, 95, len(t)))) * np.exp(-t / 0.016) + 0.5 * bp(r.standard_normal(len(t)), 500, 2600) * np.exp(-t / 0.012); addm(y, wet * bp(r.standard_normal(ns(0.05)), 900, 3800) * np.exp(-tt(0.05) / 0.02), 0.012); return fades(y * k, 0.001, 0.02)
def herd(a, b, g, per_s=38, s=0, run=1.0, name=None, fade=0.1):
    d = fr(b - a); q = rng(3000 + s + int(a)); n = int(per_s * d); x = np.zeros((2, ns(d) + ns(0.2)))
    for t0 in np.sort(q.random(n)) * d:
        h = hoof(q, (0.35 + 0.65 * q.random()) * run); p = 1.6 * (q.random() - 0.5); i = ns(t0); y = pan(h, p); m = min(y.shape[1], x.shape[1] - i); x[:, i:i + m] += y[:, :m]
    bed(x, a, b, g, fade, fade, name)
def bell(t, g=-17, p=0.0, f=1240, name=None): put(clink(rng(int(t * 1000) + 7), f, 0.35, 0.8), t, g, p, name); put(clink(rng(int(t * 1000) + 8), f * 1.52, 0.2, 0.6), t + 0.01, g - 5, p)
def bells(a, b, s, g=-19, every=13):
    q = rng(s); f = a + 3
    while f < b - 3: bell(fr(f), g - 4 * q.random(), 1.4 * (q.random() - 0.5), (980, 1180, 1390, 1560)[int(q.integers(0, 4))]); f += every * (0.6 + 0.9 * q.random())
def squelch(r, k=1.0, dur=0.22): t = tt(dur); n = len(t); return fades((bp(r.standard_normal(n), 220, 1500) * np.exp(-t / 0.05) * 1.2 + np.sin(phase(np.geomspace(260, 90, n))) * np.exp(-t / 0.05) * 0.8) * k, 0.002, 0.05)
def roar(dur, r, k=1.0): n = ns(dur); return st(lp(r.standard_normal(n), 420) * 1.4 + 0.4 * bp(r.standard_normal(n), 500, 3800) * (0.6 + 0.4 * smooth_noise(n, r, 9))) * k
def surf(t, s, k=1.0, name=None, g=-5): put(st(splash_big(rng(s))) * k, t, g, 0.0, name); put(boom(rng(s + 1), 40, 1.5, k), t, g); n = tt(1.5); put(fades(bp(rng(s + 2).standard_normal(len(n)), 700, 7000) * np.exp(-n / 0.42) * 0.7 * k, 0.004, 0.3), t, g - 2)
def thunder(f, k=1.0, name=None): t = tt(2.2); q = rng(int(f) + 5); put(fades(lp(q.standard_normal(len(t)), 190) * 2.4 * k * np.maximum(0, 0.6 + 0.6 * smooth_noise(len(t), q, 7)) * np.exp(-t / 0.8), 0.01, 0.6), fr(f), -5, 0.0, name)
def ting(t, g=-14, n=(98, 105)): [put(glock(m2f(x), 0.5, rng(int(t * 977) + x), 1.1), t + 0.05 * i, g - 3 * i, 0.15 * i) for i, x in enumerate(n)]

# 1 five hundred sheep
def quake(a, b, k0, k1, s, name=None):  # the ground under a stampede: a low tremble and one dull thump for every hoofbeat (3.3 frames, as in story.ts)
    n = ns(fr(b - a)); q = rng(s); x = lp(q.standard_normal(n), 95) * 3.0 * (0.7 + 0.5 * np.maximum(0, smooth_noise(n, q, 9))); f = 0.0
    while f < b - a: h = thump(q, 46 + 14 * q.random(), 0.16, 0.6 + 0.5 * q.random()); i = ns(fr(f)); m = min(len(h), n - i); x[i:i + m] += h[:m]; f += 3.3
    bed(st(x * np.linspace(k0, k1, n)), a, b, -5, 0.004, 0.004, name)
quake(0, 64, 1.0, 0.45, 23, "the ground shakes"); quake(64, sh("town") - 1, 0.45, 0.25, 24); herd(0, 50, -5, 95, 2, 1.3, "two thousand hooves, right at the lens", 0.004); herd(50, sh("town") - 1, -10, 62, 1, 1.0, None, 0.1); put(boom(rng(25), 44, 0.9, 0.9), 0.0, -6); [put(squelch(rng(26 + i), 0.9), fr(3 + 9 * i), -12, 0.6 * (-1) ** i, "mud flies" if i == 0 else None) for i in range(4)]; bells(2, sh("town"), 21)
put(whoosh(1.3, rng(20), 0.45, 160, 1700), fr(sh("hook~air")) - 0.02, -14, 0.0, "up over the herd"); put(whoosh(0.9, rng(21), 0.62, 200, 2100), fr(sh("hook~sign")) - 0.05, -14, 0.1, "and down to the sign"); put(knock(rng(22), 0.9, 240), fr(at(1, 11)), -13, 0.3, "he pats his sign")
# 2 the valley
put(whoosh(1.1, rng(30), 0.5, 180, 1500), fr(sh("town~two")), -15, 0.0, "up the valley"); put(whoosh(1.3, rng(31), 0.6, 130, 1000), fr(sh("town~flood")), -13, 0.0, "up to the cloud"); thunder(at(2, 8) - 2, 0.9, "thunder behind the hills")
# 3 one heap in one day
for i in range(9): f = CJ["pile"]["a"] + 6 + i * 7.5; put(squelch(rng(50 + i), 0.8), fr(f), -13, 0.5 * (-1) ** i, "earth lands on the heap" if i == 0 else None); put(grains(0.3, rng(60 + i), 500, 500, 3600, 0.8), fr(f), -17, 0.4 * (-1) ** i)
put(whoosh(2.0, rng(70), 0.6, 200, 900), fr(CJ["pile"]["a"] + 4), -20, 0.0, "the sun runs across the sky")
ra, rb = CJ["roll"]["a"] + 6, CJ["roll"]["b"]; bed(st(lp(rng(71).standard_normal(ns(D(ra, rb))), 260) * 1.8 + 0.5 * grains(D(ra, rb), rng(72), 420, 300, 2200)), ra, rb, -10, 0.05, 0.08, "the giant roller"); [put(creak(0.2, rng(73 + i), 90, 140), fr(ra + 5 + 11 * i), -19, 0.2) for i in range(3)]
ting(fr(at(3, 16)), -9, (91, 98, 103)); cue(fr(at(3, 16)), "it shines")
# 4 the laugh
[put(thump(rng(80 + i), 150, 0.09, 0.8), fr(end(3) + 6) + 0.13 * i, -16, 0.0, "he slaps his belly" if i == 0 else None) for i in range(3)]; put(whoosh(0.9, rng(84), 0.55, 200, 1700), fr(sh("laugh~dam")), -15, -0.2, "down to the ugly one"); herd(sh("laugh~dam") + 4, sh("mud"), -13, 34, 4, 0.9); put(rustle(0.25, rng(85), 1.2, 1800, 8000), fr(at(4, 10)), -11, 0.0, "a newspaper"); put(pop(0.8), fr(at(4, 10) + 2), -15)
# 5 mud
for i, f in enumerate((L[5] - 4, at(5, 3) - 2, at(5, 5) + 4)): put(rustle(0.16, rng(90 + i), 1.2, 300, 2400), fr(f + 2), -13, 0.2, "the shovel" if i == 0 else None); (put(squelch(rng(95 + i), 1.3), fr(f + 21), -8, -0.35, "splat" if i == 0 else None) if f + 21 < at(5, 9) else None)
herd(at(5, 8) + 4, sh("street"), -8, 85, 5, 1.2, "here they come", 0.05); bells(sh("come"), sh("street"), 25, -15, 6); put(boom(rng(99), 48, 0.9, 0.8), fr(sh("come")), -11)
# 6 the street
put(whoosh(0.5, rng(100), 0.5, 300, 2000), fr(at(6, 6)), -18, 0.3); put(whoosh(0.5, rng(101), 0.5, 300, 2000), fr(at(6, 10)), -17, 0.3); put(clink(rng(102), 1500, 0.35, 0.9), fr(L[6] + 2), -14, 0.0, "the bakery's door bell"); put(rustle(0.14, rng(103), 1.0, 1200, 5000), fr(at(6, 6) + 2), -15, -0.2, "crust"); bell(fr(at(6, 9)), -12, 0.0, 1760, "the school bell"); bell(fr(at(6, 9)) + 0.14, -14, 0.0, 1760)
bed(st(bubbles(D(sh("street~bath"), sh("stop")), rng(104), 26, 500, 2600)), sh("street~bath"), sh("stop"), -14, 0.05, 0.05, "the bath"); t = tt(0.16); put(fades(np.sin(phase(np.concatenate([np.geomspace(900, 1500, len(t) // 2), np.geomspace(1500, 800, len(t) - len(t) // 2)]))) * np.hanning(len(t)), 0.002, 0.02), fr(at(6, 14)), -14, 0.2, "the rubber duck")
# 7 the mayor
put(boom(rng(110), 50, 0.7, 1.0), fr(L[7]), -9, 0.0, "stop!"); herd(L[7] + 12, sh("more"), -15, 32, 7, 0.8); bells(L[7] + 20, sh("more"), 27, -21); put(whoosh(0.5, rng(111), 0.5, 200, 1500), fr(sh("stop~holes")), -17); [put(squelch(rng(112 + i), 0.9), fr(at(7, 4) + 7 * i), -14, 0.3 * (-1) ** i, "holes" if i == 0 else None) for i in range(4)]
# 8 one more
thunder(L[8] - 2, 0.8, "thunder, nearer"); put(thump(rng(120), 120, 0.15, 1.0), fr(at(8, 0)), -14); herd(at(8, 7) + 5, sh("night"), -10, 70, 8, 1.1, "again")
# 9 the flood
a, h = CJ["wave"]["a"], CJ["wave"]["hit"]; bed(roar(D(a, h + 30), rng(130)) * np.linspace(0.1, 1, ns(D(a, h + 30))) ** 1.6, a, h + 30, -7, 0.05, 0.9, "the flood in both valleys"); thunder(L[9] + 5, 1.2, "lightning"); surf(fr(h), 131, 1.0, "it hits both dams", -4); surf(fr(h) + 0.09, 134, 0.8, None, -7)
# 10 drip, spray, gone
for n in range(5):
    f = CJ["drip"] + n * 11 + 4
    if f < CJ["spray"]: t = tt(0.12); put(fades(np.sin(phase(np.geomspace(700 + 90 * n, 1500 + 120 * n, len(t)))) * np.exp(-t / 0.03), 0.001, 0.02), fr(f), -7, 0.1 * (-1) ** n, "drip" if n == 0 else None, wet=True)
for i, d0 in enumerate((0, 5, 8, 11, 14, 17, 19)): f = CJ["spray"] + d0; n = tt(fr(CJ["slide"] + 8 - f)); put(fades(hp(rng(140 + i).standard_normal(len(n)), 2300) * 0.55 * (0.8 + 0.2 * np.sin(2 * np.pi * (7 + i) * n)), 0.004, 0.1), fr(f), -13, 0.6 * (-1) ** i, "it sprays" if i == 0 else None); put(pop(0.8), fr(f), -14, 0.6 * (-1) ** i)
sl, cr = CJ["slide"], CJ["crash"]; [put(squelch(rng(150 + i), 1.6, 0.4), fr(sl + 6 * i), -6 - 0.5 * i, 0.4 * (-1) ** i, "like wet cake" if i == 0 else None) for i in range(6)]; put(boom(rng(157), 34, 2.0, 1.2), fr(sl + 2), -5, 0.0, "the shining dam goes", wet=True); bed(roar(D(sl, cr), rng(158)) * np.linspace(0.25, 1, ns(D(sl, cr))), sl, cr, -6, 0.05, 0.05, "all that water")
# 11 the ugly one
surf(fr(cr), 160, 1.3, "into the ugly dam", -1); surf(fr(cr) + 0.24, 163, 0.9, None, -6); thunder(at(11, 6), 0.9)
bed(st(water_bed(D(cr + 12, sh("why")), rng(166), 0.8, 0.7)), cr + 12, sh("why"), -15, 0.4, 0.1, "it slaps at the brim")
# 12 silence, and a breath
n = tt(0.55); put(fades(bp(rng(170).standard_normal(len(n)), 700, 3800) * (n / 0.55) ** 1.6 * 0.6, 0.02, 0.03), fr(L[12]) - 0.05, -10, 0.0, "the town breathes in"); put(whoosh(1.2, rng(171), 0.5, 160, 1000), fr(sh("breath~dry")), -17, 0.0, "down the dry side"); ting(fr(at(12, 10) + 3), -12, (86, 93))
# 13-14 inside
put(whoosh(0.4, rng(180), 0.4, 300, 1500), fr(sh("why")), -17); w0, w1 = sh("why"), sh("why~inside") + 10; bed(st(lp(rng(181).standard_normal(ns(D(w0, w1))), 260) * 1.8 + 0.5 * grains(D(w0, w1), rng(182), 420, 300, 2200)), w0, w1, -13, 0.05, 0.3, "the roller again"); put(whoosh(0.7, rng(183), 0.5, 140, 900), fr(sh("why~inside")), -14, 0.0, "down through the skin")
x = grains(D(sh("why~inside") + 8, sh("hooves")), rng(184), 170, 500, 5200, 0.8); bed(st(x), sh("why~inside") + 8, sh("hooves"), -13, 0.15, 0.05, "crumbs")
for i, f in enumerate(CJ["tread"]): put(squelch(rng(190 + i), 1.2), fr(f), -8, 0.0, "a layer is trodden in" if i == 0 else None); put(boom(rng(195 + i), 62 - 5 * i, 0.4, 0.9 + 0.1 * i), fr(f + 5), -8)
herd(sh("hooves"), sh("spring"), -11, 30, 14, 1.0)
# 15-16 little wooden feet
sp = sh("spring"); q = rng(200); f = sp
while f < CJ["spring"]["b"]: put(knock(q, 0.5 + 0.3 * q.random(), 300 + 160 * q.random()), fr(f), -17, 0.7 * (q.random() - 0.5), "little wooden feet" if f == sp else None); f += 2.6 + 1.6 * q.random()
[put(creak(0.22, rng(210 + i), 100, 160), fr(sp + 12 + 26 * i), -18, 0.2) for i in range(4)]; put(whoosh(0.9, rng(215), 0.55, 200, 1600), fr(sh("loop")), -16, 0.2, "back past him"); herd(sh("loop") - 6, sh("loop~herd") + 10, -11, 52, 16, 1.0, "and who comes behind it", 0.06); herd(sh("loop~herd") + 6, TOTAL, -5, 95, 17, 1.3, "straight at the lens again", 0.3); quake(sh("loop~herd"), TOTAL, 0.05, 1.0, 218); bells(L[16], TOTAL, 29)
sfx += 0.75 * room + 0.5 * convolve_st(room, hall)[:, :N]
# the big hits would eat the whole loudness budget: everything over a reference level is pulled down by ratio, so the small sounds stay audible
env = np.sqrt(uniform_filter1d((sfx ** 2).max(0), ns(0.03)) + 1e-12); ref = np.percentile(env[env > 1e-4], 55); sfx *= uniform_filter1d(np.minimum(1, (env / ref) ** -0.6), ns(0.012))[None, :]

# ---------------------------------------------------------------- music
mus = np.zeros((2, N + ns(5))); MR = rng(197)
def mput(x, t, g=1.0, p=0.0):
    if t < DUR + 1: place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, max(0, t), g)
E8 = 0.132  # one eighth of the jig
# the herd's jig in D: four bars of 6/8 (place, note, length)
JIG = [(0, 69, 1), (1, 74, 1), (2, 74, 1), (3, 76, 1), (4, 74, 1), (5, 71, 1), (6, 69, 2), (8, 66, 1), (9, 69, 3), (12, 71, 1), (13, 74, 1), (14, 71, 1), (15, 69, 1), (16, 66, 1), (17, 64, 1), (18, 62, 1), (19, 64, 1), (20, 66, 1), (21, 64, 3)]
DARK = {66: 65, 71: 70, 76: 75, 64: 63}
CH = {"D": (38, (62, 66, 69)), "G": (43, (62, 67, 71)), "A": (45, (61, 64, 69)), "d": (38, (62, 65, 69)), "g": (43, (62, 67, 70)), "Bb": (46, (62, 65, 70)), "b": (47, (62, 66, 71))}
def snd(inst, n, d, k):
    if inst == "pluck": return pluck(m2f(n), 0.66 * k, MR, 0.55, 0.65)
    if inst == "fife": return fife(m2f(n + 12), max(0.09, d * 0.85), 0.36 * k, MR)
    if inst == "glock": return glock(m2f(n + 12), 0.28 * k, MR, 0.8)
    if inst == "vibes": return vibes(m2f(n), 0.36 * k, MR, 1.2)
    if inst == "box": return musicbox(m2f(n + 12), 0.36 * k, MR, 1.4)
    return brass(m2f(n), max(0.1, d * 0.8), 0.55 * k, MR)
def jig(t0, t1, inst, k=1.0, up=0, e=E8, first=0, dark=False):
    j = 0
    while t0 + (j * 24 - first) * e < t1:
        for b, n, d in JIG:
            t = t0 + (j * 24 + b - first) * e
            if t0 - 1e-3 <= t < t1 - 0.05: mput(snd(inst, (DARK.get(n, n) if dark else n) + up, d * e, k), t, 1.0, 0.12)
        j += 1
def oom(t0, t1, prog, k=1.0, e=E8, light=False, first=0):  # bass on 1 and 4, the chord on 3 and 6, a brush on every eighth
    i = first
    while t0 + (i - first) * e < t1 - 0.05:
        t = t0 + (i - first) * e; r, ch = CH[prog[(i // 6) % len(prog)]]
        if i % 6 in (0, 3): mput(pluck(m2f(r + 12 - (0 if i % 6 == 0 else 5)), 0.7 * k, MR, 0.5, 0.35) if light else brass(m2f(r - (0 if i % 6 == 0 else 5)), 0.17, 0.6 * k, MR), t, 0.9, -0.15)
        if i % 6 in (2, 5): [mput(pluck(m2f(c), 0.26 * k, MR, 0.25), t, 1.0, 0.25) for c in ch]
        if not light: mput(brush((0.26 if i % 3 == 0 else 0.14) * k, MR, 0.12), t, 0.8, 0.2)
        i += 1
def call(t, k=1.0, name=None):  # his whistle: the same three notes every time
    wt, wx = whistle([(t, 0.1, 86, 0.8), (t + 0.11, 0.13, 93, 0.9), (t + 0.25, 0.26, 90, 0.85)], rng(198)); mput(wx * 0.6 * k, wt, 1.0, 0.05)
    if name: cue(t, name)
def hit(t, notes, k=1.0, lo=31): mput(timpani(m2f(lo + 12), 0.9 * k, MR, 1.6), t); [mput(vibes(m2f(n), 0.4 * k, MR, 1.2), t, 1.0, 0.25 * (-1) ** i) for i, n in enumerate(notes)]
def low(a, b, notes, k=1.0, fin=0.3, fout=0.3):
    d = fr(b - a); t = tt(d); y = np.zeros((2, len(t)))
    for j, n in enumerate(notes):
        for c, det in ((0, 0.997), (1, 1.003)): y[c] += (0.5 * signal.sawtooth(phase(np.full(len(t), m2f(n) * det)) + j) + np.sin(2 * np.pi * m2f(n) * det * t + j)) / len(notes)
    y = np.array([lp(c, 340) for c in y]) * (0.78 + 0.22 * np.sin(2 * np.pi * 0.4 * t)); e = np.ones(len(t)); e[: ns(fin)] = np.linspace(0, 1, ns(fin)); e[-ns(fout):] = np.linspace(1, 0, ns(fout)); place(mus, y * e * 0.5 * k, fr(a), 1.0)
stops = []
def stop(a, b): stops.append((fr(a), fr(b)))
def fan(t, notes, k=0.8, gap=0.14): [mput(brass(m2f(n), gap * 0.85 if i < len(notes) - 1 else 0.45, k, MR), t + gap * i, 0.95, -0.1) for i, n in enumerate(notes)]
def march(t0, t1, k=1.0, bt=0.3):  # the engineer: stiff, in four, proud of every note
    T = [(0, 62), (1, 66), (2, 69), (2.5, 69), (3, 74), (4, 73), (4.5, 71), (5, 69), (6, 66), (7, 64)]
    for j in range(4):
        for b, n in T:
            t = t0 + (8 * j + b) * bt
            if t < t1 - 0.06: mput(brass(m2f(n), 0.19, 0.62 * k, MR), t, 1.0, 0.1)
    i = 0
    while t0 + i * bt < t1 - 0.06: mput(brass(m2f((38, 45)[i % 2]), 0.16, 0.55 * k, MR), t0 + i * bt, 0.85, -0.15); mput(snare(0.22 * k, MR), t0 + (i + 0.5) * bt, 0.5, 0.2); i += 1
# 1 the whistle, and the jig is there at once
T2 = fr(sh("town") - 1); call(fr(at(1, 9)) - 0.22, 1.1, "his whistle"); oom(0.0, T2, ("D", "D", "G", "A"), 1.0); [jig(0.0, T2, a, b, c) for a, b, c in (("pluck", 1.0, 0), ("fife", 0.85, 0), ("glock", 0.5, 0))]; cue(0.0, "music: the herd's jig")
# 2 the valley
V0 = fr(sh("town") - 1); mput(pad([m2f(n) for n in (50, 57, 62, 66, 69, 74)], fr(at(2, 7)) - V0 + 0.5, 0.75, MR, 0.12, 0.4), V0, 1.1); [mput(glock(m2f(n), 0.3, MR, 1.2), V0 + 0.13 * i, 1.0, 0.3 * (-1) ** i) for i, n in enumerate((74, 78, 81, 86))]; cue(V0, "the wide chord: the whole valley")
[mput(vibes(m2f(n), 0.32, MR, 1.0), fr(at(2, 5)) + 0.27 * i, 1.0) for i, n in enumerate((69, 62))]; low(at(2, 7), L[3] - 2, (26, 33, 38), 1.1, 0.4, 0.1); hit(fr(at(2, 10)), (62, 65, 68), 0.9); cue(fr(at(2, 7)), "the cloud")
# 3-4 the engineer's march
M0 = fr(L[3] - 2); march(M0, fr(at(3, 14)), 1.0); cue(M0, "the engineer's march"); [mput(glock(m2f(n), 0.4, MR, 1.4), fr(at(3, 16)) + 0.05 * i, 1.0, 0.2 * i) for i, n in enumerate((86, 90, 93, 98))]; stop(at(3, 16) + 14, end(3) + 3)
march(fr(end(3) + 4), fr(at(4, 6)) - 0.05, 0.75, 0.27); fan(fr(at(4, 8)), (57, 57, 50), 0.75, 0.17); mput(brass(m2f(38), 0.5, 0.9, MR, scoop=-60, fall=0.6), fr(at(4, 10)), 1.0); cue(fr(at(4, 10)), "a rude tuba")
# 5 he works; whistle; they come
W0 = fr(L[5] - 3); oom(W0, fr(at(5, 7)), ("d", "g"), 0.6, 0.17, True); jig(W0, fr(at(5, 7)), "pluck", 0.7, -12, 0.17, 0, True); stop(at(5, 7) + 2, at(5, 8) - 1); call(fr(at(5, 8)) + 0.12, 1.15, "the whistle again"); C0 = fr(sh("come")); C1 = fr(sh("stop") - 3)
oom(C0, C1, ("D", "G", "D", "A"), 1.15, E8 * 0.94); [jig(C0, C1, a, b, c, E8 * 0.94) for a, b, c in (("brass", 0.9, 0), ("fife", 1.0, 0), ("glock", 0.6, 0))]; cue(C0, "the whole band runs")
# 7 stop!
stop(sh("stop") - 3, L[7]); hit(fr(L[7]), (62, 66, 68, 73), 1.0); [mput(pluck(m2f(n), 0.55, MR, 0.35, 0.5), fr(L[7]) + 0.5 + 0.21 * i, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((50, 53, 56, 59, 56, 53))]; fan(fr(at(7, 5)), (58, 57, 56, 55), 0.65, 0.16)
# 8 one more
low(sh("more"), sh("night"), (26, 33), 0.8, 0.2, 0.1); [mput(vibes(m2f(n), 0.34, MR, 1.2), fr(at(8, 0)) + 0.2 * i, 1.0) for i, n in enumerate((62, 65, 69))]; call(fr(at(8, 7)) + 0.1, 1.15, "and again")
# 9-11 the flood
tn = fr(sh("night")); i = 0
while tn < fr(h) - 0.05: mput(timpani(m2f(38 + (i % 4 == 3) * 1), 0.4 + 0.02 * i, MR, 0.5), tn, 0.8, 0.2 * (-1) ** i); mput(brass(m2f((38, 41, 44, 45)[i % 4]), 0.1, 0.45 + 0.015 * i, MR), tn, 0.8); tn += 0.17; i += 1
cue(fr(sh("night")), "the race of the two waves"); hit(fr(h), (62, 65, 68, 74), 1.2, 26); mput(cymbal(0.45, MR, 2.2), fr(h), 0.6); stop(sh("drip") - 1, CJ["drip"] - 1)
for i in range(6): mput(pluck(m2f(50 + 3 * i), 0.4 + 0.05 * i, MR, 0.3, 0.6), fr(CJ["drip"] + 4 + 11 * i) if i < 3 else fr(CJ["spray"] + 6 * (i - 3)), 1.0, 0.2 * (-1) ** i)
[mput(brass(m2f(n), 0.16, 0.7, MR), fr(CJ["spray"]) + 0.16 * i, 0.9) for i, n in enumerate((74, 73, 72, 71, 70))]; [mput(brass(m2f(n), 0.24, 0.8 - 0.05 * i, MR, scoop=40), fr(sl) + 0.22 * i, 0.95) for i, n in enumerate((69, 66, 62, 57, 54, 50, 45, 38))]; cue(fr(sl), "his march falls down the stairs")
i, tn = 0, fr(L[11] - 6)
while tn < fr(cr) - 0.04: mput(timpani(m2f(33 + i // 2), 0.5 + 0.05 * i, MR, 0.4), tn, 0.9); mput(brass(m2f(50 + i), 0.09, 0.5 + 0.04 * i, MR), tn, 0.8); tn += 0.11; i += 1
hit(fr(cr), (50, 57, 62, 65, 69), 1.4, 26); mput(cymbal(0.6, MR, 2.6), fr(cr), 0.7); cue(fr(cr), "the biggest hit")
# 12 nothing at all, one held note, and then the first major chord
stop(L[12] - 2, L[12] + 6); mput(fife(m2f(81), fr(at(12, 6)) - fr(L[12]) - 0.3, 0.16, MR), fr(L[12]) + 0.25, 0.8); cue(fr(L[12]), "one held note"); [mput(pluck(m2f(n), 0.5, MR, 0.6, 0.5), fr(at(12, 6)) + 0.18 * i, 1.0) for i, n in enumerate((62, 66, 69, 74, 78))]; mput(pad([m2f(n) for n in (50, 57, 62, 66, 69)], 1.3, 0.8, MR, 0.1, 0.4), fr(at(12, 9)), 1.1); cue(fr(at(12, 9)), "it holds")
# 13-14 the reason: the march is hollow, the jig builds up layer by layer
Y0 = fr(sh("why")); [mput(brass(m2f(n), 0.15, 0.5, MR), Y0 + 0.3 * i, 0.9) for i, n in enumerate((62, 66, 69, 69))]; low(at(13, 7), at(13, 13), (33, 36), 0.7, 0.3, 0.2); [mput(vibes(m2f(n), 0.28, MR, 0.9), fr(at(13, 8)) + 0.24 * i, 1.0, 0.2 * (-1) ** i) for i, n in enumerate((74, 71, 68, 65, 62, 59))]; cue(fr(at(13, 8)), "hollow")
H0, H1 = fr(sh("hooves")), fr(sh("spring") - 2); TR = [fr(x) for x in CJ["tread"]]; jig(H0, H1, "pluck", 1.0); oom(H0, TR[1], ("D", "G"), 0.5, E8, True); oom(TR[1], H1, ("G", "D", "A"), 1.0, E8, False, int(round((TR[1] - H0) / E8))); f0 = (TR[2] - H0) / E8; jig(H0 + np.ceil(f0) * E8, H1, "fife", 0.9, 0, E8, int(np.ceil(f0)) % 24); cue(H0, "the jig, a layer at a time")
[mput(timpani(m2f(38 + 2 * i), 0.8, MR, 0.9), t0 + 5 / 30, 1.0) for i, t0 in enumerate(TR)]
call(fr(at(16)) + 0.2, 1.0, "the engineer whistles")
# 15 the engineer learns the jig: his brass, their tune
S0 = fr(sh("spring")); BAR4 = 24 * E8; T0 = DUR - BAR4  # the last four bars end exactly where frame 0 begins
S1 = T0; lead = (S1 - S0) / E8; e2 = (S1 - S0) / max(1, round(lead / 6) * 6); oom(S0, S1, ("D", "G", "A"), 0.85, e2); jig(S0, S1, "brass", 0.8, 0, e2); jig(S0, S1, "glock", 0.45, 0, e2); cue(S0, "his brass, their tune")
oom(T0, DUR, ("D", "D", "G", "A"), 1.0); [jig(T0, DUR, a, b, c) for a, b, c in (("pluck", 1.0, 0), ("fife", 0.85, 0), ("glock", 0.5, 0))]; cue(T0, "four bars, straight into frame 0")
mus = mus[:, :N]; mus = 0.85 * mus + 0.15 * convolve_st(mus, make_ir(1.0, 3))[:, :N]
q = np.ones(N)
for a, b in stops: i, j = ns(a), min(N, ns(b)); fo = min(ns(0.05), j - i); q[i:i + fo] = np.minimum(q[i:i + fo], np.linspace(1, 0, fo)); q[i + fo:j] = 0
mus *= q[None, :]

# ---------------------------------------------------------------- ducking and mix
key = np.zeros(N); deep = np.zeros(N)
KEYW = {"five","hundred","sheep","trampling","dam","invited","town","two","streams","builders","big","flood","engineer","piles","day","rolls","shines","built","toilet","farmer","layer","mud","whistles","bakery","school","bath","stop","mayor","holes","one","more","night","hits","both","shiny","drips","sprays","slides","away","cake","water","crashes","ugly","holds","breath","drop","through","roller","only","pressed","top","inside","loose","little","hooves","push","deep","packed","every","single","spring","back","wooden","feet","behind","safe"}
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
    fh.write(f"# Why He Let Sheep Ruin His Dam - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * 30)}): {nm}\n")
rms = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[:, ns(a):ns(b)] ** 2)) + 1e-9)
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s"); print("levels (voice / music / sfx) per line:")
for i in range(1, 17): a, b = fr(L[i]), fr(end(i)); print(i, *[round(rms(x, a, b)) for x in (voice, mus, sfx)])
print("step at the loop", round(float(np.abs(mix[:, 0] - mix[:, -1]).max()), 4), "first / last 0.2 s", round(rms(mix, 0, 0.2)), round(rms(mix, DUR - 0.2, DUR)))
