# Sound for "Cows Are Government Spies": voice (gain only) + an original sneaky pizzicato spy score ducked under the
# speech + synthesized SFX (moos, ear-tag beeps, chewing, steam, satellite bleeps, booms, crickets, birds, wink ding).
# All times come from the picture (video/src/videos/cows/story.ts, 30 fps). Master -15 LUFS integrated, <= -1 dBTP,
# exactly TOTAL/30 s, 48 kHz stereo 24-bit. Usage: python3 make_audio.py  (writes mix.wav, stems, cues.md here)
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "audio"))
from dsp import SR, ns, tt, dbg, rng, lp, hp, bp, peq, fades, place, pan, st, widen, colored, smooth_noise, phase, make_ir, convolve_st, read_wav, write_wav, integrated, true_peak
from instruments import pluck, vibes, glock, brush, snare, timpani, pad, triangle, m2f, cymbal
from sfx_gen import whoosh, vox, bird_chirps, crickets, breeze

FPS, TOTAL = 30, 2221
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
# picture beats (frames) -- mirror of story.ts F / SHOTS
SHOT = {1: 0, 2: 102, 3: 252, 4: 387, 5: 614, 6: 856, 7: 1119, 8: 1344, 9: 1493, 10: 1555, 11: 1705, 12: 1879, 13: 1954, 14: 2082, 15: TOTAL}
CUTS = [190, 293, 524, 734, 1046, 1300, 1410, 1614, 1820]
F = dict(flash=102, staring=355, eyeCut=524, cctv=577, moo1=803, processing=1079, sat=1300, whisper=1423, moo2=1516, unlucky=1614,
         turn=1885, spy=1905, window=2096, moo3=2160, wink=2184, black=2203)
cues = []
def cue(t, name): cues.append((t, name))

# ---------------------------------------------------------------- voice
v, vsr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
v = v.mean(0)
v = signal.resample_poly(v, SR, vsr) if vsr != SR else v
voice = np.zeros((2, N)); place(voice, v[:N], 0.0)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))

# ---------------------------------------------------------------- SFX generators
def moo(r, dur=1.25, f0=(150, 104), scale=1.0):
    n = ns(dur); t = np.arange(n) / SR
    f = np.interp(t, [0, 0.18 * dur, 0.7 * dur, dur], [f0[0] * 0.8, f0[0], f0[1] * 1.05, f0[1] * 0.9])
    m = np.array([250, 900, 2200, 3100.0]); u = np.array([330, 760, 2300, 3200.0])
    k = np.clip(t / (0.22 * dur), 0, 1)[:, None]
    forms = (m * (1 - k) + u * k) * scale
    amp = np.interp(t, [0, 0.08, 0.2, 0.75 * dur, dur], [0, 0.5, 1, 0.9, 0])
    y = vox(f, forms, amp, r, scale=1.0, tilt=1.3, breath=0.18, fmax=4200, jitter=0.03)
    y = lp(y, 2600) + 0.25 * lp(y * (1 + 0.5 * np.sin(2 * np.pi * 31 * t)), 900)  # a little growl
    return fades(y / (np.abs(y).max() + 1e-9), 0.01, 0.12)

def boom(r, f0=82, f1=38, dur=1.1):
    t = tt(dur); f = f1 + (f0 - f1) * np.exp(-t / 0.18)
    y = np.sin(phase(f)) * np.exp(-t / 0.42)
    y = np.tanh(2.2 * y) * 0.8 + 0.3 * lp(r.standard_normal(len(t)), 300) * np.exp(-t / 0.02)
    return fades(y, 0.001, 0.2)

def beep(f=2400, dur=0.07, vel=1.0):
    t = tt(dur); y = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * t) * 0.6
    return fades(lp(y, 6000) * vel, 0.002, 0.01)

def shutter(r):
    a = lp(hp(r.standard_normal(ns(0.03)), 1500), 7000) * np.exp(-tt(0.03) / 0.006)
    b = lp(hp(r.standard_normal(ns(0.05)), 900), 5000) * np.exp(-tt(0.05) / 0.01)
    y = np.zeros(ns(0.2)); y[:len(a)] += a; y[ns(0.09):ns(0.09) + len(b)] += 0.8 * b
    return y

def crunch(r, vel=1.0):
    n = ns(0.09); t = np.arange(n) / SR
    y = bp(r.standard_normal(n), 900, 4200) * (np.abs(r.standard_normal(n)) > 1.4) * np.exp(-t / 0.03)
    y += 0.4 * lp(r.standard_normal(n), 400) * np.exp(-t / 0.015)
    return fades(y * vel, 0.001, 0.02)

def hiss(r, dur):
    n = ns(dur); t = np.arange(n) / SR
    env = np.interp(t, [0, 0.08, dur * 0.6, dur], [0, 1, 0.7, 0])
    return hp(colored(n, r, 0.3), 2500) * env

def whir(r, dur, f0=180):
    t = tt(dur); f = f0 * (1 + 0.6 * np.minimum(t / 0.6, 1))
    y = 0.6 * np.sin(phase(f)) + 0.3 * np.sin(phase(2 * f)) + 0.15 * bp(r.standard_normal(len(t)), 1500, 3500)
    return fades(y * np.interp(t, [0, 0.2, dur - 0.2, dur], [0, 1, 1, 0]), 0.01, 0.05)

def ding(r):
    y = np.zeros(ns(1.7))
    for x, g in [(glock(m2f(96), 0.9, r, 1.6), 1.0), (glock(m2f(103), 0.6, r, 1.2), 0.5), (triangle(0.5, r, 1.4, 2640.0), 0.6)]:
        y[: len(x)] += g * x[: len(y)]
    return y

def bleeps(r, dur, rate=9.0):
    y = np.zeros(ns(dur)); tm = 0.0
    while tm < dur - 0.08:
        b = beep(r.choice([1200, 1600, 2000, 2400, 3000]), 0.05, 0.6)
        i = ns(tm); y[i:i + len(b)] += b[:len(y) - i]; tm += 1.0 / rate * r.uniform(0.6, 1.4)
    return y

def amb_street(dur, r):
    out = breeze(dur, r, 0.5, 0.12, 700)
    n = ns(dur); hum = lp(colored(n, r, 1.2), 350) * 0.7  # distant traffic
    out += st(hum)
    horns = np.zeros(n); tm = 2.5
    while tm < dur - 1:
        L = r.uniform(0.25, 0.5); t = tt(L); f = r.uniform(380, 520)
        h = (np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 1.26 * t) * 0.5) * np.sin(np.pi * t / L) ** 0.5
        i = ns(tm); horns[i:i + len(h)] += lp(h, 1800)[:n - i] * r.uniform(0.15, 0.3); tm += r.uniform(5, 9)
    return out + st(lp(horns, 1500))

# ---------------------------------------------------------------- SFX stem
sfx = np.zeros((2, N)); R = rng(7)
def put(x, t, g_db=0.0, p=0.0, name=None):
    x = np.asarray(x, float)
    place(sfx, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
    if name: cue(t, name)

# beds per place
def bed(x, a, b, g_db, fin=0.25, fout=0.25):
    x = st(x)[:, : ns(fr(b) - fr(a))]
    n = x.shape[1]; e = np.ones(n); fi, fo = ns(fin), ns(fout); e[:fi] = np.linspace(0, 1, fi); e[-fo:] = np.linspace(1, 0, fo)
    place(sfx, x * e, fr(a), dbg(g_db))
bed(amb_street(fr(SHOT[7]) + 1, rng(1)), 0, SHOT[7], -14)
bed(breeze(fr(SHOT[8] - SHOT[7]) + 1, rng(2), 0.8, 0.2, 1100) + st(0.15 * bird_chirps(fr(SHOT[8] - SHOT[7]) + 1, rng(3), 0.6, "blackbird")), SHOT[7], SHOT[8], -16)
bed(st(crickets(fr(SHOT[10] - SHOT[8]) + 1, rng(4), 4)) * 0.6 + breeze(fr(SHOT[10] - SHOT[8]) + 1, rng(5), 0.3, 0.1, 500), SHOT[8], SHOT[10], -20)
bed(amb_street(fr(SHOT[13] - SHOT[10]) + 1, rng(6)) + st(0.25 * bird_chirps(fr(SHOT[13] - SHOT[10]) + 1, rng(8), 0.9)), SHOT[10], SHOT[13], -15)
bed(st(lp(colored(ns(fr(TOTAL - SHOT[13]) + 1), rng(9), 1.0), 400)) * 0.5, SHOT[13], F["black"], -24)  # room tone

put(whoosh(0.5, R, 0.05, 900, 4000, tail=0.3), fr(F["flash"]) - 0.04, -10, 0, "flash"); put(glock(m2f(91), 0.6, R, 0.6), fr(F["flash"]), -14, 0.2)
for c in CUTS: put(whoosh(0.45, rng(c), 0.22, 400, 2200), fr(c) - 0.22, -18, 0.2 * ((c % 3) - 1), f"cut whoosh {c}")
put(boom(R), fr(F["staring"]) - 0.02, -9, 0, "boom: just staring")
put(whoosh(0.35, R, 0.3, 600, 3000), fr(F["eyeCut"]) - 0.3, -12, 0, "zoom into the eye")
put(shutter(R), fr(F["cctv"]), -8, 0.1, "camera shutter: CCTV")
put(beep(3000, 0.06), fr(F["cctv"]) + 0.25, -16, 0.1); put(beep(3000, 0.06), fr(F["cctv"]) + 0.38, -16, 0.1, "focus beeps")
put(moo(rng(11)), fr(F["moo1"]) - 0.05, -6, 0.15, "moo 1")
for k in range(0, 53, 10): put(beep(2600, 0.05), fr(F["moo1"] + k), -15, 0.35, "ear-tag beep" if k == 0 else None)
put(beep(1800, 0.09) + 0, fr(826), -13, 0.35, "signed report: confirm beep")
# chewing: jaw 1.6 Hz (crunch on every side swing), 3.2 Hz from "processing"; whir + steam
t = fr(SHOT[6]) + 0.2
while t < fr(SHOT[7]) - 0.1:
    fast = t >= fr(F["processing"]); put(crunch(rng(int(t * 100))), t, -16 if not fast else -13, 0.1)
    t += 1 / (2 * (3.2 if fast else 1.6))
cue(fr(SHOT[6]), "chewing")
put(whir(R, fr(SHOT[7]) - fr(F["processing"]) + 0.1), fr(F["processing"]) - 0.1, -20, 0.1, "processing whir")
put(hiss(R, 1.4), fr(F["processing"]), -19, 0.0, "steam hiss")
put(bleeps(rng(12), fr(F["sat"]) - fr(SHOT[7]) - 0.2), fr(SHOT[7]) + 0.1, -22, -0.2, "satellite data bleeps")
put(beep(1400, 0.12) , fr(F["sat"]) + 0.2, -15, 0.3); put(beep(1400, 0.12), fr(F["sat"]) + 0.5, -15, 0.3, "satellite beep-beep")
put(moo(rng(13), 1.5, (130, 92)), fr(F["moo2"]) - 0.05, -5, -0.1, "moo 2 (the answer)")
put(boom(rng(14), 70, 34, 1.3), fr(F["moo2"]), -11, 0, "boom under moo 2")
put(boom(rng(15)), fr(F["unlucky"]) - 0.02, -8, 0, "boom: five cows")
put(timpani(m2f(38), 0.8, R, 1.6), fr(F["spy"]), -12, 0, "timpani: spy's mum")
put(whoosh(0.6, R, 0.45, 300, 1400, tail=0.2), fr(F["window"]) - 0.1, -17, 0.3, "cow rises into the window")
put(moo(rng(16), 0.9, (165, 120)), fr(F["moo3"]) - 0.04, -6, 0.15, "moo 3")
put(ding(R), fr(F["wink"]), -9, 0.2, "wink ding")

# ---------------------------------------------------------------- music: sneaky spy groove, D minor, 104 bpm
BPM = 104; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = np.zeros((2, N + ns(4))); MR = rng(21)
def mput(x, t, g=1.0, p=0.0): place(mus, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
D2 = 38
bass_line = [0, 0, 3, 5, 6, 7, 6, 5]  # D D F G Ab A Ab G (semitones above D) -- eighths
stab = [(0.0, [62, 65]), (1.5, [62, 65]), (2.5, [61, 64]), (3.5, [62, 65])]
def section(t0, t1, bass=True, stabs=True, brushes=True, vel=1.0, glk=False, pad_ch=None):
    b = t0
    while b < t1 - 0.05:
        for i, s in enumerate(bass_line):
            tt0 = b + i * BEAT / 2
            if bass and tt0 < t1: mput(pluck(m2f(D2 + s), 0.75 * vel, MR, 0.5, 0.35), tt0, 1.0, -0.15)
        if stabs:
            for off, notes in stab:
                if b + off * BEAT < t1:
                    for nn in notes: mput(vibes(m2f(nn), 0.32 * vel, MR, 0.5, damp=0.18), b + off * BEAT, 1.0, 0.25)
        if brushes:
            for k in range(4):
                if b + k * BEAT < t1: mput(brush(0.25 * vel * (1.2 if k % 2 else 0.8), MR, 0.3, swish=(k % 2 == 1)), b + k * BEAT, 1.0, 0.05)
        if glk:
            for k, nn in enumerate([86, 89, 93, 89]):
                if b + (k + 0.5) * BEAT < t1: mput(glock(m2f(nn), 0.22, MR, 0.9), b + (k + 0.5) * BEAT, 1.0, 0.4)
        b += BAR
    if pad_ch: mput(pad([m2f(n) for n in pad_ch], t1 - t0, 0.3, MR, 1.0, 1.0), t0)
sting = lambda t: (mput(timpani(m2f(38), 0.9, MR, 1.8), t), [mput(vibes(m2f(n), 0.5, MR, 1.4), t, 1.0, 0.2) for n in [62, 65, 69]])
sting(0.05)
section(fr(SHOT[2]) - 0.15, fr(SHOT[7]))                              # the evidence
section(fr(SHOT[7]), fr(SHOT[8]), brushes=False, glk=True)           # satellites
section(fr(SHOT[8]), fr(SHOT[10]), bass=False, stabs=False, brushes=False, pad_ch=[50, 53, 57])  # night: pad only
sting(fr(F["unlucky"]))
section(fr(SHOT[10]), fr(SHOT[13]), vel=0.85)                        # morning, mum, the turn
section(fr(SHOT[13]), fr(F["moo3"]) - 0.1, stabs=False, brushes=False, vel=0.9)  # indoors: pizz ostinato
mus = mus[:, :N]
ir = make_ir(1.1, 3); mus = 0.8 * mus + 0.2 * convolve_st(mus, ir)[:, :N]

# duck the music under the words (key = words.json)
key = np.zeros(N)
for w in words:
    a, b = ns(max(0, w["s"] - 0.05)), ns(min(DUR, w["e"] + 0.12)); key[a:b] = 1
key = np.convolve(key, np.ones(ns(0.12)) / ns(0.12), "same")
mus *= dbg(-5.0 * key)[None, :]

# ---------------------------------------------------------------- mix
vl = integrated(voice)
mus *= dbg((vl - 10.0) - integrated(mus))   # music bed ~10 LU under the voice (+3 dB standard over the old -13)
sfx *= dbg(-1.0)
mix = voice + mus + sfx
mix[:, ns(fr(F["black"]) + 0.6):] *= np.linspace(1, 0, N - ns(fr(F["black"]) + 0.6))[None, :] ** 2
g = dbg(-15.0 - integrated(mix)); mix *= g; voice *= g; mus *= g; sfx *= g
# simple 4x-oversampled peak limiter to -1.2 dBTP
up = signal.resample_poly(mix, 4, 1, axis=-1); pk = np.abs(up).max(0)
lim = dbg(-1.2); gain = np.minimum(1, lim / np.maximum(pk, 1e-9))
gain = np.minimum.accumulate(np.r_[gain, 1][::-1])[::-1][:-1] if False else gain
from scipy.ndimage import minimum_filter1d, uniform_filter1d
gain = uniform_filter1d(minimum_filter1d(gain, 4 * ns(0.004)), 4 * ns(0.004))
mix = signal.resample_poly(up * gain[None, :], 1, 4, axis=-1)[:, :N]
write_wav(os.path.join(HERE, "mix.wav"), mix)
for nm, x in [("voice", voice), ("music", mus), ("sfx", sfx)]: write_wav(os.path.join(HERE, f"stem_{nm}.wav"), x)
with open(os.path.join(HERE, "cues.md"), "w") as fh:
    fh.write(f"# Cows Are Government Spies - sound cues\n\nLength {DUR:.3f} s, 48 kHz stereo 24-bit. Integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP.\n\n")
    for t0, nm in sorted(cues): fh.write(f"- {t0:6.2f} s (f{round(t0 * FPS)}): {nm}\n")
print("mix", round(integrated(mix), 2), "LUFS", round(true_peak(mix), 2), "dBTP", round(mix.shape[1] / SR, 3), "s")
