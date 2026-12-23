"""The Twin Lights: a rose moon and a silver one, and two rivers of their light that meet in a high valley."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.5, .13, .485); RO, SI = (1., .52, .62), (.74, .84, 1.)

def rivers():
    y = np.linspace(700, 9000, 90); t = np.clip((y - 2150) / 5000, 0, 1); w = np.sin(y * .0024) * 60 + np.sin(y * .0061) * 28
    one = np.stack([w, y], -1)[y < 2250]; q = y >= 2150; o = 900 * t ** .72; return one, np.stack([w - o - np.sin(y * .003) * 130 * t, y], -1)[q], np.stack([w + o * 1.05 + np.sin(y * .0034 + 1) * 140 * t, y], -1)[q]

def build(k):
    r = k.rng; k.camera(z=330, lens=26, hor=.50, vp=.5); k.world((.05, .045, .065), .12)
    k.sky(SEAM, light=RO, light2=SI, seed=34, cover=.55, lit=.9, star=1.1, ch=1.6, low=(.030, .022, .040), high=(.0045, .0045, .013), d=60000 * .5, moons=[(.285, .205, .098, (1.5, .72, .80), 5, .6), (.735, .165, .062, (1.15, 1.28, 1.5), 9, 2.5)])
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .37), 12, k=.05, core=.55, light=(.95, .86, 1.)), .5, .31, 14000, .2)
    n = (1500, 1400) if k.w > 1900 else (900, 900); X, Y = S.grid((-1, 1), (0, 1), n); Y = 500 + 11500 * Y ** 1.7; X = X * (1100 + Y * .78)
    c, a, b = rivers(); dc, da, db = [S.path_dist(X, Y, p) for p in (c, a, b)]; dr = np.minimum(dc, np.minimum(da, db)); mid = np.interp(Y, c[:, 1], c[:, 0])
    side = smooth(260, 1500 + Y * .12, np.abs(X - mid)); m = ridged(p2(X / 1500, Y / 1500, 2.), 8, 12, .5); far = smooth(4200, 9500, Y)
    Z = side ** 1.15 * (300 + 1500 * m) * (.75 + .5 * far) + far * 900 * m * smooth(200, 1800, np.minimum(da, db)) + smooth(60, 700, dr) * 90 * (fbm(p2(X / 420, Y / 420, 5.), 6, 31) + .35) + fbm(p2(X / 90, Y / 90, 1.), 5, 33) * 26 * smooth(20, 260, dr) + ridged(p2(X / 230, Y / 230, 7.), 5, 35) * 34 * smooth(40, 700, dr)
    Z = Z - 14 * np.exp(-(dr / 60) ** 2); wd = 15 + Y * .0028; br = .55 + .75 * ridged(p2(X / 60, Y / 420, 3.), 4, 50); g = np.exp(-(dr / wd) ** 4) * br + .10 * np.exp(-dr / (wd * 3))
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n[0] * n[1]).reshape(n); me = S.from_arrays('land', v, np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4))
    S.attr(me, 'glow', g); S.attr(me, 'hue', np.where(Y > 2200, (db < da) * 1., smooth(-30, 30, X - mid)))
    k.put(me, mat=k.stone(tint=(.050, .050, .064), scale=.012, cracks=.3, wet=-999, rough=.75, dust=(.30, .29, .36, .7), glow=((1., .30, .42), 1.5, 0, (.52, .72, 1.))))
    # the two stones at the meeting, each bowed to the other
    W, D, H = 9., 9., 60.; sp = (.35, 1.); gp = 1.5; ms = [S.monolith(f't{j}', 71 + j, W, D, H, k.vox(.22), sp, gp) for j in (0, 1)]
    for j, (x, s) in enumerate(((-88, 5.4), (92, 4.9))): k.put(ms[j], (x, 2330, -4), (0, -np.sign(x) * .16, .15 * np.sign(-x)), s, k.stone(gold=(W, D, H, sp, gp, 71 + j), scale=2., wet=-99))
    for j in range(16): t = r.uniform(0, 1); sd = r.choice([-1, 1]); k.put(ms[j % 2], (sd * (150 + 520 * t) + r.normal(0, 40), 2300 + 2300 * t, -5), (0, -sd * .1, r.uniform(0, 3)), r.uniform(1., 2.2), k.stone(gold=(W, D, H, sp, gp, 71 + j % 2), wet=-99))
    k.sun((.62, -.55, -.42), 2.4, RO, .03); k.sun((-.60, -.60, -.34), 2.1, SI, .03); k.sun((.1, .9, -.4), .10, (.55, .55, .9), .5)
    k.area((0, 2150, 60), (0, 2330, 220), (240, 60), 9e6, (1., .75, .88), glossy=False)
    rk = [S.rock(f'f{i}', 240 + i, (9, 7, 6), k.vox(.13), cuts=20) for i in range(2)]; st = k.stone(tint=(.04, .04, .052), scale=.5, wet=-9999)
    for i, (u, s, dz) in enumerate([(-.02, 2., -16), (1.03, 2.1, -17)]): x, y, _ = k.at(u, 0, 50); k.put(rk[i], (x, y, 330 + dz), (0, 0, i * 2.2), s, st, fg=True)

def finish(k, P, F, out):
    return std('duo', k, P, F, out, SEAM, (.026, .022, .036), (.19, .095, .13), light=[.285, .205], water=None, calm=(.0, .66, 1., 1.), far=20000,
        mst=dict(tau=1 / 5200., top=700, wide=.42, glow2=(.088, .115, .165), sk=.25, sheets=[(1500, 90, .55, 700), (2300, 120, .75, 900), (3300, 170, .8, 1200), (4800, 260, .85, 1800), (7000, 420, .85, 2600), (10000, 700, .8, 4200)]), ray=(.12, (1., .85, .95), 5000), gr=dict(exposure=1.25, k_bloom=.045, floor=(.58, .98, .30)))
