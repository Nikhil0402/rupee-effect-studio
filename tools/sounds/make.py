"""Makes every sound effect, room sound and music bed in public/sounds/ from scratch, in code.

Nothing is downloaded or sampled, so there is no licence to track and nothing for Content ID to match.
  python3 tools/sounds/make.py            all of them (about a minute)
  python3 tools/sounds/make.py bat coins  only these
What each one is for: tools/sounds/README.md
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public" / "sounds"
rng = np.random.default_rng(7)

# ---------- building blocks
t_ = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: rng.standard_normal(int(d * SR))
def band(x, lo, hi, order=2):
    if lo <= 0: s = butter(order, hi, "low", fs=SR, output="sos")
    elif hi >= SR / 2 - 100: s = butter(order, lo, "high", fs=SR, output="sos")
    else: s = butter(order, [lo, hi], "band", fs=SR, output="sos")
    return sosfilt(s, x)
def env(d, a=.003, r=None, curve=5.0):
    """quick attack, exponential fall over the whole length"""
    t = t_(d); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-curve * t / d)
    k = min(len(e), int(.01 * SR)); e[-k:] *= np.linspace(1, 0, k)
    return e
def modes(d, parts, detune=.0):
    """struck object: (frequency, decay in s, level) for each way it rings"""
    t = t_(d); y = np.zeros_like(t)
    for f, dec, a in parts:
        f *= 1 + detune * rng.uniform(-1, 1)
        y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, .4)) * np.exp(-t / dec)
    return y * np.minimum(1, t / .0006)
def put(y, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(y) - i)
    if n > 0: y[i:i + n] += g * x[:n]
    return y
def glide(f):  # frequency curve -> phase
    return 2 * np.pi * np.cumsum(f) / SR
def room(x, size=.25, wet=.2, bright=5000, pre=.008):
    n = int(size * 3 * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (size * SR / 2.2)); ir = band(ir, 180, bright); ir /= np.sqrt((ir ** 2).sum())
    w = fftconvolve(np.concatenate([np.zeros(int(pre * SR)), x, np.zeros(n // 2)]), ir)[: len(x) + n // 2]
    return np.concatenate([x, np.zeros(n // 2)]) + wet * w[: len(x) + n // 2]
def fades(x, i=.004, o=.03):
    a, b = int(i * SR), int(o * SR); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); return x
def loop(x, over=1.5):
    """makes the end run into the start without a click"""
    k = int(over * SR); r = np.sqrt(np.linspace(0, 1, k)); y = x[:-k].copy(); y[:k] = y[:k] * r + x[-k:] * r[::-1]; return y
def slow(d, lo, hi, period):  # a slow random wander between lo and hi
    n = max(4, int(d / period) + 3); p = rng.uniform(lo, hi, n); return np.interp(np.arange(int(d * SR)) / SR, np.arange(n) * period, p)
def saw(f, n=None, k=14):
    ph = glide(f); y = np.zeros_like(ph)
    for h in range(1, k + 1): y += np.sin(h * ph) / h * (h * f.max() < SR / 2.2)
    return y
def voices(d, count, f0=(180, 420), vowel=((800, 120), (1250, 150), (2600, 220)), rise=0.15, syll=0):
    """a group of far-off people: many buzzes through a mouth shape"""
    y = np.zeros(int(d * SR))
    for _ in range(count):
        n = int(d * SR); f = rng.uniform(*f0) * (1 + rise * np.sin(np.linspace(0, np.pi, n)) + .02 * np.sin(2 * np.pi * rng.uniform(4, 7) * np.arange(n) / SR + rng.uniform(0, 6))) * (1 + .03 * slow(d, -1, 1, .15)[:n])
        s = saw(f, k=18) + .25 * rng.standard_normal(n); v = np.zeros(n)
        for fc, bw in vowel:
            fc *= rng.uniform(.88, 1.14); v += band(s, fc - bw, fc + bw, 1) * (1000 / fc) ** .5
        a = np.minimum(1, np.maximum(0, (np.arange(n) / SR - rng.uniform(0, .25)) / rng.uniform(.08, .25)))
        if syll: a = a * np.clip(slow(d, -.6, 1.2, 1 / rng.uniform(syll * .8, syll * 1.3)), 0, 1)
        y += v * a * rng.uniform(.4, 1)
    return y

# ---------- things that happen on screen
def ring():  # Rahul's phone: an own marimba tune over the buzz of the table
    y = np.zeros(int(2.6 * SR))
    for i, (n, l) in enumerate([(76, 1), (83, .8), (81, .8), (76, 1), (79, .8), (86, .9), (None, 0), (83, .7), (76, 1), (83, .8), (81, .8), (88, 1)]):
        if n: f = 440 * 2 ** ((n - 69) / 12); y = put(y, modes(.5, [(f, .16, 1), (f * 3.93, .04, .35), (f * 9.2, .015, .15)]), i * .13, l)
    t = t_(1.7); b = np.tanh(3 * np.sin(2 * np.pi * 155 * t)) * (.6 + .4 * np.sin(2 * np.pi * 23 * t)); b = band(b, 120, 1800) * np.minimum(1, t / .03) * np.minimum(1, (1.7 - t) / .05)
    return room(put(y, b, 0, .22), .15, .15)
def buzz():
    y = np.zeros(int(1.1 * SR)); t = t_(.36); b = band(np.tanh(3 * np.sin(2 * np.pi * 160 * t)) + .15 * noise(.36), 120, 2200) * np.minimum(1, t / .02) * np.minimum(1, (.36 - t) / .04)
    return put(put(y, b, 0), b, .5)
def message():
    y = np.zeros(int(.7 * SR))
    for a, f in ((0, 1318.5), (.09, 1975.5)): y = put(y, modes(.5, [(f, .14, 1), (f * 2, .06, .3), (f * 3.01, .03, .12)]), a)
    return room(y, .12, .12)
def knock():
    y = np.zeros(int(1.1 * SR))
    for i, a in enumerate((0, .21, .42)):
        k = modes(.22, [(118, .05, 1), (196, .045, .8), (331, .03, .6), (540, .018, .4), (910, .01, .3)], .03) + .5 * band(noise(.22), 300, 2500) * env(.22, .0005, curve=60)
        y = put(y, k, a + rng.uniform(-.008, .008), (.85, .9, 1)[i])
    return room(y, .35, .35, 3000)
def bang():  # an angry knock
    y = np.zeros(int(1.0 * SR))
    for a, g in ((0, 1), (.17, .9), (.33, 1)):
        y = put(y, np.tanh(1.8 * (modes(.3, [(82, .08, 1.2), (138, .07, 1), (240, .04, .7), (410, .02, .5), (760, .012, .35)], .03) + .5 * band(noise(.3), 200, 2200) * env(.3, .0005, curve=50))), a, g)
    return room(y, .5, .45, 2600)
def whistle():  # umpire: one short, one long, with the pea rattling
    def blow(d):
        t = t_(d); f = 2750 + 90 * np.sin(2 * np.pi * 38 * t) + 60 * np.exp(-t / .03) * -8; a = (.62 + .38 * np.sin(2 * np.pi * 38 * t + 1)) * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .035)
        p = glide(f); return a * (np.sin(p) + .55 * np.sin(p * 1.115) + .12 * np.sin(2 * p) + .22 * band(noise(d), 2000, 6000))
    y = np.zeros(int(.95 * SR)); put(y, blow(.13), 0, .9); put(y, blow(.55), .2)
    return room(y, .5, .22, 6000)
def bat():  # leather on willow
    y = modes(.35, [(172, .03, .8), (455, .03, 1), (880, .02, .9), (1430, .012, .7), (2350, .007, .5)], .02) + .9 * band(noise(.35), 900, 7000) * env(.35, .0003, curve=110)
    y = np.tanh(1.6 * y); z = np.concatenate([y, np.zeros(int(.35 * SR))]); put(z, band(y, 300, 2200), .13, .16); put(z, band(y, 250, 1500), .24, .08); return z
def bounce():  # ball on hard ground, running on
    y = np.zeros(int(1.0 * SR))
    for a, g in ((0, 1), (.27, .55), (.45, .3), (.57, .16)): put(y, modes(.15, [(140, .025, 1), (310, .015, .6), (620, .008, .3)], .05) + .3 * band(noise(.15), 400, 3000) * env(.15, .0005, curve=70), a, g)
    return y
def coin_hit(g=1.0):
    b = rng.uniform(2600, 3900); return g * modes(.5, [(b, .11, 1), (b * 1.52, .09, .8), (b * 2.09, .06, .6), (b * 2.77, .04, .4), (b * 3.4, .02, .25)], .01)
def coins():
    y = np.zeros(int(1.2 * SR)); a = 0
    for i in range(11): put(y, coin_hit(rng.uniform(.35, 1)), a); a += rng.uniform(.025, .09)
    return room(y, .15, .12, 9000)
def coin():
    y = np.zeros(int(.7 * SR)); put(y, coin_hit(), 0); put(y, coin_hit(.55), .075); return y
def cash():  # till opening
    y = np.zeros(int(1.3 * SR))
    for a in (0, .055): put(y, band(noise(.06), 900, 6000) * env(.06, .0005, curve=14) + modes(.06, [(620, .01, .8)]), a, .7)
    for a, f in ((.12, 2093), (.2, 2637)): put(y, modes(1.0, [(f, .3, 1), (f * 2.01, .2, .4), (f * 2.98, .1, .25), (f * 4.2, .05, .12)]), a, .8)
    put(y, band(noise(.2), 200, 2500) * env(.2, .01, curve=9), .16, .3); return room(y, .15, .12, 9000)
def pen():  # highlighter across paper
    d = .55; t = t_(d); x = band(noise(d), 1500, 5200) * (.7 + .3 * slow(d, -1, 1, .02)) + .5 * band(noise(d), 300, 1100); f = 1850 + 500 * t / d
    return (x + .05 * np.sin(glide(f)) * slow(d, 0, 1, .04)) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .12) * (.75 + .25 * t / d)
def strike(): x = pen(); return x[: int(.34 * SR)] * np.minimum(1, (len(x[: int(.34 * SR)]) - np.arange(int(.34 * SR))) / (.05 * SR))
def chalk():
    d = 1.15; t = t_(d); x = band(noise(d), 1700, 7500) * np.clip(slow(d, .25, 1.2, .012), 0, 1) + .35 * band(noise(d), 350, 1200)
    y = x * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .1) * (.7 + .3 * np.sin(np.pi * t / d)); put(y, modes(.06, [(1500, .006, 1), (2900, .004, .6)]), 0, 1.2); return y
def flip():  # scoreboard tiles
    y = np.zeros(int(.5 * SR)); a = 0
    for i in range(6): put(y, modes(.09, [(410, .012, 1), (930, .009, .8), (1720, .006, .6)], .12) + .5 * band(noise(.09), 800, 6000) * env(.09, .0004, curve=45), a, .55 + .45 * (i == 5)); a += .045 + .006 * i
    return room(y, .2, .15)
def stamp():
    y = modes(.4, [(68, .07, 1.2), (125, .05, 1), (260, .025, .6), (560, .012, .35)]) + .7 * band(noise(.4), 200, 3500) * env(.4, .0006, curve=55); return room(np.tanh(1.7 * y), .25, .25, 3000)
def door():
    y = np.zeros(int(1.5 * SR)); put(y, modes(.1, [(900, .012, 1), (2100, .008, .7), (3600, .005, .4)]) + .4 * band(noise(.1), 1000, 6000) * env(.1, .0005, curve=40), 0, .9)
    d = 1.1; t = t_(d); rate = 55 + 70 * np.sin(np.pi * t / d) + slow(d, -12, 12, .06); p = np.maximum(0, np.sin(glide(rate))) ** 14  # hinge sticking and slipping
    c = sum(band(p - p.mean(), f - 60, f + 60, 1) * g for f, g in ((620, 1), (1130, .8), (1900, .45))); put(y, c * np.sin(np.pi * t / d) ** .7 * .5 / np.abs(c).max(), .14); return room(y, .4, .3, 4000)
def steps():  # heavy men on the stairs
    y = np.zeros(int(2.5 * SR))
    for i in range(6): put(y, modes(.25, [(72, .05, 1.2), (118, .04, 1), (230, .02, .4)], .05) + .25 * band(noise(.25), 300, 2600) * env(.25, .002, curve=30), i * .38 + rng.uniform(-.015, .015), .75 + .05 * i)
    return room(y, .7, .5, 2200)
def paper():
    d = .5; x = band(noise(d), 1200, 9000) * np.clip(slow(d, -.8, 1.3, .012), 0, 2); t = t_(d); return x * np.sin(np.pi * t / d) ** .8
def tick(): return room(np.concatenate([modes(.12, [(1047, .1, 1), (2094, .05, .35)]), modes(.5, [(1568, .16, 1), (3136, .07, .35), (4710, .03, .1)])]), .15, .15)
def tap(): return modes(.12, [(520, .018, 1), (1240, .01, .5)]) + .2 * band(noise(.12), 1500, 6000) * env(.12, .0004, curve=60)
def whoosh():
    d = .6; t = t_(d); x = noise(d); y = np.zeros(len(t))
    for k, fc in enumerate(np.geomspace(300, 3200, 9)): y += band(x, fc * .8, fc * 1.25) * np.exp(-((t / d - .15 - .55 * k / 8) / .17) ** 2)
    return fades(y * np.sin(np.pi * t / d) ** 1.2)
def boom():  # low hit; enough mid-range to be heard on a phone speaker
    d = 1.9; t = t_(d); p = glide(48 + 75 * np.exp(-t / .05)); y = np.tanh(2.4 * np.sin(p) * np.exp(-t / .45)) + .5 * band(noise(d), 120, 900) * np.exp(-t / .12) + .25 * modes(d, [(147, .5, 1), (220.5, .35, .6), (311, .25, .4)])
    return room(y, .9, .3, 2000)
def riser():
    d = 1.6; t = t_(d); u = t / d; x = noise(d); y = np.zeros(len(t))
    for k, fc in enumerate(np.geomspace(250, 5000, 10)): y += band(x, fc * .8, fc * 1.25) * np.exp(-((u - .1 - .9 * k / 9) / .22) ** 2)
    return fades((y * .8 + .35 * saw(110 * 2 ** (1.6 * u), k=8) * .4) * u ** 2, .01, .02)
def scratch():  # needle pulled off a record
    d = .55; t = t_(d); f = 700 + 1900 * np.abs(np.sin(2 * np.pi * 2.6 * t)) * np.exp(-t / .5); x = noise(d); y = np.sin(glide(f)) * .5
    y += sum(band(x, fc * .75, fc * 1.3) * np.exp(-((np.log(f / fc)) / .3) ** 2) for fc in (700, 1000, 1500, 2200, 3000)) * .9; return fades(np.tanh(1.4 * y) * np.minimum(1, (d - t) / .12))
def womp():  # "zero"
    y = np.zeros(int(1.2 * SR))
    for a, d, f0, f1 in ((0, .28, 233, 226), (.32, .75, 208, 172)):
        t = t_(d); s = saw(np.linspace(f0, f1, len(t)) * (1 + .012 * np.sin(2 * np.pi * 6 * t)), k=16); w = .5 + .5 * np.sin(np.pi * np.minimum(1, t / d * 1.1)); s = band(s, 150, 700) * (1 - w) + band(s, 250, 1700) * w
        put(y, s * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .09), a)
    return room(y, .2, .15, 3500)
def shimmer():  # too-good-to-be-true offer
    y = np.zeros(int(1.7 * SR))
    for i, n in enumerate((72, 76, 79, 83, 84, 88, 91, 95, 96)): f = 440 * 2 ** ((n - 69) / 12); put(y, modes(.9, [(f, .28, 1), (f * 2, .16, .3), (f * 3, .08, .12)]), i * .055, .8)
    return room(y, .6, .35, 9000)
def drumroll():
    y = np.zeros(int(2.3 * SR)); a = 0
    while a < 1.45: put(y, band(noise(.09), 180, 5500) * env(.09, .001, curve=7) + modes(.09, [(185, .03, .9), (330, .02, .5)]), a, (.5 + .9 * a / 1.45) * rng.uniform(.85, 1.1)); a += .041
    put(y, modes(.6, [(75, .15, 1.6), (150, .08, 1)]), 1.5); put(y, band(noise(.8), 3500, 14000) * env(.8, .001, curve=4.5), 1.5, .7); return room(y, .4, .22)
def cheer():  # the gully going wild
    d = 2.8; y = voices(d, 26, (230, 520), rise=.28) * .8; e = np.minimum(1, t_(d) / .25) * np.minimum(1, (d - t_(d)) / 1.3); y = y / np.abs(y).max() * e
    c = np.zeros(len(y))
    for _ in range(150): put(c, band(noise(.05), 700, rng.uniform(2400, 4200)) * env(.05, .0008, curve=10), rng.uniform(.1, 2.6), rng.uniform(.3, 1))
    return room(y * .8 + c / np.abs(c).max() * .6 * e, .6, .35, 5000)
def bangles():  # aunty's choodiyan: a handful of glass and metal rings sliding down the wrist
    y = np.zeros(int(1.0 * SR)); a = 0
    for i in range(16): f = rng.uniform(3800, 6800); put(y, modes(.25, [(f, .035, 1), (f * 1.43, .025, .7), (f * 1.91, .015, .4)], .01), a, rng.uniform(.3, 1) * (1 - i / 24)); a += rng.uniform(.012, .055)
    return room(y, .12, .12, 9000)
def clasp():  # handbag snapped open or shut
    y = np.zeros(int(.5 * SR))
    for a, g in ((0, .45), (.07, 1)): put(y, modes(.2, [(640, .02, .8), (1710, .03, 1), (2950, .02, .6)], .02) + .5 * band(noise(.2), 800, 6000) * env(.2, .0004, curve=90), a, g)
    return y + .12 * band(noise(.5), 300, 1800) * np.exp(-((t_(.5) - .16) / .06) ** 2)
def doorbell():  # ding-dong
    y = np.zeros(int(1.6 * SR))
    for a, f in ((0, 830.6), (.38, 659.3)): put(y, modes(1.1, [(f, .34, 1), (f * 2, .16, .35), (f * 3.01, .07, .18), (f * 5.2, .02, .1)]), a)
    return room(y, .3, .2)
def bite():  # a mouthful of pizza crust
    y = np.zeros(int(.5 * SR)); a = 0
    for i in range(12): d = rng.uniform(.012, .03); put(y, band(noise(.05), 900, 6500) * env(.05, .0006, curve=40), a, rng.uniform(.3, 1) * (1 - i / 16)); a += d
    return y
def dhol(beats=12):
    """a dhol at a baraat: thick bass side, sharp stick side"""
    step = 60 / 104 / 3 ; bar = [(0, "B"), (0, "t"), (2, "t"), (3, "B"), (5, "t"), (6, "t"), (8, "t"), (9, "B"), (9, "t"), (11, "t")]; bars = 6; y = np.zeros(int((12 * bars * step + .5) * SR))
    for b in range(bars):
        for s, k in bar:
            a = (12 * b + s) * step + rng.uniform(0, .006)
            if k == "B": d = .4; t = t_(d); put(y, np.tanh(1.8 * np.sin(glide(68 + 34 * np.exp(-t / .06))) * np.exp(-t / .13)) + .2 * modes(d, [(205, .05, 1), (290, .03, .5)]), a, 1)
            else: put(y, modes(.12, [(430, .02, 1), (745, .015, .8), (1260, .01, .5)], .01) + .8 * band(noise(.12), 1200, 6500) * env(.12, .0004, curve=30), a, .55 if s % 3 else .75)
        for q in range(4): put(y, modes(.15, [(5200, .04, 1), (7400, .03, .7), (9100, .02, .5)], .01), (12 * b + 3 * q) * step, .18)  # chimta
    return room(y, .3, .2)

# ---------- rooms (quiet, looping). Birds, keys and voices, hardly any air: steady air sounds like a fan running behind the voice.
def gully():
    d = 41.5; y = .5 * band(noise(d), 150, 900) * slow(d, .25, .8, 3) + .12 * band(noise(d), 2000, 6000) * slow(d, .1, .8, 2.5); b = np.zeros(len(y))
    a = .6
    while a < d - 1.5:  # sparrows
        f0 = rng.uniform(3300, 4700); g = rng.uniform(.25, 1)
        for i in range(rng.integers(1, 6)): n = rng.uniform(.045, .09); t = t_(n); put(b, np.sin(glide(f0 + rng.uniform(500, 1500) * np.sin(np.pi * t / n) - 600 * t / n)) * np.sin(np.pi * t / n), a + i * rng.uniform(.13, .17), g)
        a += rng.uniform(.7, 2.8)
    for s in (7, 8.6, 10.1, 27, 28.7):  # a koel in the next lane
        for x, n, f, e in ((0, .17, 950, 1030), (.24, .5, 1080, 1500)): t = t_(n); put(b, .7 * np.sin(glide(np.linspace(f, e, len(t)) ** 1.0)) * np.sin(np.pi * t / n) ** .6, s + x)
    k = np.zeros(len(y))
    for s in (3.2, 14.5, 19.8, 33.5): put(k, bat(), s, .8)  # another game further off
    for s in (15.0, 34.0): put(k, voices(1.4, 7, (290, 520), rise=.3) * np.sin(np.pi * t_(1.4) / 1.4) * .5, s)
    k = band(k, 300, 2300); return loop(y / np.std(y) * .006 + .16 * room(b, 1.0, .5, 7000)[: len(y)] + .22 * room(k, 1.1, 1.1, 2500)[: len(y)] / max(1e-6, np.abs(k).max()))
def night():
    d = 31.5; t = t_(d); y = .02 * band(noise(d), 80, 500)
    for f, r, p in ((4300, 2.1, 0), (4750, 1.6, .3), (3950, 2.6, .7)): y += .16 * np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * 27 * t) > -.2) * np.clip(np.sin(2 * np.pi * (r / 2 * t + p)) * 3, 0, 1) * slow(d, .3, 1, 4)
    return loop(band(y, 60, 9000))
def office():
    d = 31.5; t = t_(d); y = .008 * band(noise(d), 90, 700) + .012 * np.sin(2 * np.pi * 100 * t) + .006 * np.sin(2 * np.pi * 200 * t); a = 1
    while a < d - 3:
        for i in range(rng.integers(3, 11)): put(y, modes(.05, [(1900, .005, 1), (3300, .004, .7)], .2) + .4 * band(noise(.05), 1500, 7000) * env(.05, .0004, curve=30), a + i * rng.uniform(.11, .17), rng.uniform(.12, .3))
        a += rng.uniform(2, 5)
    return loop(y)
def callcentre():
    d = 14; y = voices(d, 16, (95, 230), ((550, 120), (1300, 200), (2400, 250)), .05, 4.2); y /= np.std(y); y = band(y, 200, 2600)
    for s in (2.5, 9): put(y, band(ring(), 500, 3500), s, 1.2)
    return loop(room(y, .4, .4, 2500)[: int(d * SR)])
def shop():
    """a phone shop on a market road: people talking far off in waves, horns outside, the till, a phone being tried"""
    d = 41.5; n = int(d * SR); y = np.zeros(n)
    for a, l, c in ((0, 9, 6), (7.5, 10, 7), (18, 8, 5), (26.5, 9, 7), (34, 7.5, 6)):
        v = voices(l, c, (105, 260), ((520, 120), (1250, 200), (2400, 250)), .05, 3.8)[: int(l * SR)]; put(y, v / np.std(v) * np.sin(np.pi * np.arange(len(v)) / len(v)) ** .8, a, .05)
    y = band(y, 220, 2400); o = np.zeros(n)
    for a, f, ds in ((4.1, 392, (.16, .28)), (15.2, 440, (.4,)), (23.6, 349, (.14, .14, .3)), (36.8, 415, (.2, .2))):  # horns on the road
        for l in ds: t = t_(l); put(o, (saw(np.full(len(t), f), k=8) + saw(np.full(len(t), f * 1.26), k=8)) * np.minimum(1, t / .02) * np.minimum(1, (l - t) / .05), a, .09); a += l + .09
    o = band(o, 250, 1500); q = np.zeros(n)
    for a in (11.3, 31.2): put(q, cash(), a, .1)
    for a, ms in ((8.2, (79, 84, 88)), (20.7, (88, 83, 86)), (28.9, (76, 83)), (38.6, (84, 88, 91))):  # demo phones
        for i, k in enumerate(ms): put(q, modes(.5, [(440 * 2 ** ((k - 69) / 12), .15, 1), (880 * 2 ** ((k - 69) / 12), .06, .3)]), a + i * .13, .08)
    return loop(room(y + o + q, .8, .6, 3000)[:n])

# ---------- music (soft, looping, only where tension builds)
N = lambda n: 440 * 2 ** ((n - 69) / 12)
def pad(notes, d, bright=900):
    n = int(d * SR); y = sum(saw(np.full(n, N(k) * q), k=10) * slow(d, .5, 1, 2.5)[:n] for k in notes for q in (.9965, 1.0036)); return band(y, 90, bright)
def tension():
    """D minor, 84 beats a minute: a low pulse, a clock, a held chord that leans"""
    beat = 60 / 84; bars = 8; d = bars * 4 * beat; y = np.zeros(int(d * SR))
    for b, ch in enumerate([(50, 57, 65), (50, 57, 65), (50, 58, 65), (50, 58, 64)] * 2):
        x = pad(ch, 4 * beat + .6); k = int(.6 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); i = int(b * 4 * beat * SR)
        m = min(len(x), len(y) - i); y[i:i + m] += x[:m] * .1; y[: len(x) - m] += x[m:] * .1  # the tail runs round to the start
        for e in range(8):
            n = (38, 38, 38, 38, 38, 38, 41 if b % 2 else 38, 37 if b % 4 == 3 else 38)[e]; t = t_(.3); s = band(saw(np.full(len(t), N(n)), k=16), 60, 700) * np.exp(-t / .11) * np.minimum(1, t / .004); put(y, s, (b * 4 + e / 2) * beat, .5 if e % 2 else .75)
        for q in range(4): put(y, modes(.05, [(2100 if q % 2 else 2600, .008, 1), (4300, .005, .5)]), (b * 4 + q) * beat, .16)
    return y
def threat():
    """lower and emptier: a heartbeat under a bent chord"""
    beat = 60 / 70; d = 16 * beat; y = np.zeros(int(d * SR)); n = len(y); t = np.arange(n) / SR
    for k, g in ((38, 1), (39, .45), (45, .6), (57, .22), (58, .16)): f = N(k); f = round(f * d) / d; y += g * band(np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t), 50, 900) * (.75 + .25 * np.sin(2 * np.pi * round(.2 * d) / d * t + k)) * .3
    for b in range(16):
        for a, g in ((0, 1), (.24, .65)): q = t_(.3); put(y, np.tanh(2 * np.sin(glide(52 + 40 * np.exp(-q / .03))) * np.exp(-q / .07)) + .3 * modes(.3, [(150, .04, 1)]), b * beat + a, g * (.9 if b % 2 == 0 else 0))
    return y

# peak level of each file: rooms and music are far below the effects already, the edit sets the rest
FX = "ring buzz message knock bang whistle bat bounce coins coin cash pen strike chalk flip stamp door steps paper tick tap whoosh boom riser scratch womp shimmer drumroll cheer dhol bangles clasp doorbell bite".split()
BEDS = "gully night shop office callcentre tension threat".split()

def save(name):
    x = globals()[name](); x = band(x, 35, SR)  # no rumble
    if name in BEDS: x = x / np.sqrt((x ** 2).mean()) * 10 ** (-24 / 20); x = x * min(1, .7 / np.abs(x).max())
    else: x = fades(x, .0008, .03); x = x / np.abs(x).max() * 10 ** (-3 / 20)
    x = np.clip(x, -.97, .97); OUT.mkdir(parents=True, exist_ok=True)
    if name in BEDS: sf.write(OUT / f"{name}.wav", resample_poly(x, 80, 147), 24000, subtype="PCM_16")  # wav: mp3 adds a gap at the loop point
    else:
        with tempfile.TemporaryDirectory() as d:
            sf.write(f"{d}/a.wav", x, SR); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.wav", "-b:a", "192k", str(OUT / f"{name}.mp3")], check=True)
    r = 20 * np.log10(np.sqrt((x ** 2).mean())); print(f"{name:11s} {len(x) / SR:5.1f}s rms {r:.0f} dB crest {20*np.log10(np.abs(x).max())-r:.0f}")

if __name__ == "__main__":
    for n in sys.argv[1:] or FX + BEDS: save(n)
