"""The Divide: two cliffs lean at each other over a chasm, one lit by ember, one by cold, a split stone shared between them."""
import numpy as np, math
import stone as S
from noise import fbm, smooth
from paint import seam
from finish import *
SEAM = (.5, .20, .555); EM, CO = (1., .42, .12), (.40, .72, 1.)

def build(k):
    r = k.rng; k.camera(z=26, lens=24, hor=.585, vp=.5); k.world((.04, .045, .07), .10)
    k.sky(SEAM, light=EM, light2=CO, seed=21, cover=1.15, lit=2.3, star=.5, ch=2.2, scale=1.3, low=(.018, .018, .028), high=(.004, .005, .012))
    k.card(seam(int(k.w * .26), int(k.w * .5625 * .40), 8, k=.05, core=.9, light=(.95, .86, .85)), .5, .375, 900, .26)
    def cliff(sd):
        def f(x, y, z):
            t = np.clip((z + 6) / 92, 0, 1.2); inner = -74 + 60 * t ** 1.9 - 10 * np.exp(-((y - 205) / 22) ** 2 * 0) - np.abs(y - 205) * .34 + fbm(np.stack([y * .03, z * .03, y * 0 + sd], -1), 3, 4 + sd) * 9
            bd = z / 6.4 + fbm(np.stack([x * .012, y * .012, z * 0 + sd * 3], -1), 3, 14) * 2.4 + y * .010; bi = np.floor(bd); bf = bd - bi; hs = lambda q: (np.sin(q * 127.1 + sd * 31.7) * 43758.5) % 1  # beds of rock, each standing out or worn back
            jt = np.floor(y / 11. + hs(bi) * 7 + fbm(np.stack([y * .03, z * .03, x * 0], -1), 2, 6)); inner = inner + (hs(bi) - .45) * 9.5 + (hs(bi * 3.1 + jt * 1.7) - .5) * 5.5 + smooth(.80, .97, bf) * 2.2
            return np.maximum(np.maximum((x - inner) * .72, (z - 80 - 9 * fbm(np.stack([x * .02, y * .02, x * 0], -1), 3, 9 + sd) + (x + 14) * .16) * .8), np.abs(y - 215) - 74)
        return S.carve(f'c{sd}', (-215, 132, -14), (8, 298, 100), k.vox(.7), f, 17, 40 + sd, .42, z=.8)
    L, R = cliff(0), cliff(1); v = S.verts(L); q = v * [.055, .055, .035]; from noise import ridged
    S.attr(L, 'glow', np.clip(ridged(q, 4, 77, .45) - .80, 0, 1) * 8 * smooth(62, 4, v[:, 2]) * smooth(-.1, .3, fbm(v * .02, 3, 78)))
    for m_ in (L, R):  # belts and one great almond, let into the living rock
        q = S.verts(m_); w_ = fbm(q * .035, 3, 81); g_ = 0
        for zc, th in ((20, .85), (23, .45), (52, .85), (55, .45), (57, .3)): g_ = np.maximum(g_, np.exp(-((q[:, 2] - zc - w_ * 1.2) / th) ** 4))
        for a_, th in ((25, .8), (20.5, .4)): t_ = np.clip((q[:, 2] - 14) / 52, 0, 1); al = a_ * np.sin(np.pi * t_) ** .8; g_ = np.maximum(g_, np.exp(-((np.abs(q[:, 1] - 176 - S.bend(t_ * 60, 60, 5)) - al) / th) ** 4) * (t_ > 0) * (t_ < 1))
        S.attr(m_, 'gild', g_ * smooth(-.30, -.12, fbm(q * [.05, .05, .08], 4, 83)))
    k.put(L, mat=k.stone(tint=(.058, .046, .044), scale=.42, cracks=.8, bump=1., wet=4., gild=True, glow=((1., .22, .035), 9., 0)))
    k.put(R, (0, 0, 0), (0, 0, 0), (-1, 1, 1), k.stone(tint=(.045, .056, .075), scale=.42, cracks=.8, bump=1., wet=4., gild=True, dust=(.13, .17, .22, .6)))
    # one stone, broken between them: each side keeps a half and will not give it back
    W, D, H = 9., 9., 58.; sp = (.12, 1.); gp = 1.6
    for sd in (-1, 1):
        m = S.monolith(f'h{sd}', 61 + sd, W, D, H, k.vox(.22), sp, gp, wear=1.2); k.put(m, (sd * 27, 190, 62), (0, -sd * .27, sd * .12), .86, k.stone(gold=(W, D, H, sp, gp, 61 + sd), wet=-99))
        for j, (x, y, s) in enumerate([(52, 214, .62), (74, 226, .8), (44, 238, .5)]): k.put(m, (sd * x, y, 68), (r.normal(0, .06), -sd * r.uniform(.1, .3), r.normal(0, .3)), s, k.stone(gold=(W, D, H, sp, gp, 61 + sd), wet=-99))
    rocks = [S.rock(f'r{i}', 150 + i, (1, r.uniform(.6, 1), r.uniform(.5, 1.1)), cuts=14) for i in range(6)]; st = k.stone(tint=(.05, .052, .062), scale=.4, wet=-99)
    for i in range(170): h = r.uniform(5, 118); k.put(rocks[i % 6], (r.normal(0, 9 + h * .05), r.uniform(150, 300), h), r.uniform(0, 6, 3), r.lognormal(-.1, .75), st)
    # further walls, the same quarrel all the way down
    def far(x, y, z): return np.maximum((x + 95 - 70 * np.clip(z / 210, 0, 1.1) ** 1.6 + np.abs(y) * .4) * .7, z - 200 + x * .2)
    fm = S.carve('far', (-260, -70, -14), (10, 70, 230), k.vox(2.), far, 55, 90, .9, z=.5); fs = k.stone(tint=(.05, .052, .06), scale=.08, wet=3.)
    k.put(fm, (-60, 560, 0), mat=fs); k.put(fm, (75, 610, 0), scale=(-1.1, 1, 1.05), mat=fs); k.put(fm, (-150, 850, 0), scale=1.5, mat=fs); k.put(fm, (190, 900, 0), scale=(-1.5, 1.4, 1.3), mat=fs)
    k.water(calm=1.1, rough=.06)
    k.area((-16, 158, 6), (-70, 200, 45), (50, 16), 4.4e5, EM, glossy=False); k.area((14, 150, 60), (75, 205, 40), (30, 40), 2.6e5, CO, glossy=False)
    k.area((0, 420, 60), (0, 180, 60), (30, 120), 9e5, (1., .9, .9), glossy=False); k.area((-60, 40, 30), (-70, 200, 40), (60, 60), 1.0e4, (1., .6, .4), glossy=False); k.area((60, 40, 50), (70, 200, 40), (60, 60), 0.8e4, CO, glossy=False)
    fr = [S.rock(f'f{i}', 220 + i, (5, 4, 3), k.vox(.07), cuts=22) for i in range(2)]
    for i, (u, d, s, z) in enumerate([(-.03, 26, 2.1, 10), (1.02, 24, 2., 10.5)]): x, y, _ = k.at(u, .9, d); k.put(fr[i], (x, y, z), (0, .1, i * 2.), s, st, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): rgb = motes(k, rgb, 90, (1., .38, .08), 1, 1.0, (0, .25, .48, .95), 3., 5); return motes(k, rgb, 70, (.55, .8, 1.), 2, 1.1, (.52, .05, 1, .9), .8)
    return std('counter', k, P, F, out, SEAM, (.013, .015, .022), (.24, .09, .026), light=[.5, .38], water=[.70, 1.], calm=(.0, .64, 1., 1.), extra=ex,
        mst=dict(tau=1 / 520., top=60, wide=.24, glow2=(.040, .10, .17), sk=.2, sheets=[(110, 9, .6, 50), (180, 16, .75, 80), (300, 34, .8, 130), (480, 60, .8, 220), (760, 110, .8, 400)]), ray=(.25, (.95, .8, .8), 800), gr=dict(exposure=1.35, k_bloom=.05, floor=(.58, .98, .40)))
