"""Frost: great shards of old ice thrown up at the edges of a snowfield, under curtains of cold light."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.31, .12, .50); C = (.55, .90, 1.)

def build(k):
    r = k.rng; k.camera(z=6, lens=24, hor=.57, vp=.5); k.world((.05, .08, .12), .16)
    k.sky(SEAM, light=C, seed=71, cover=.25, lit=1.1, star=1.2, low=(.018, .036, .056), high=(.003, .007, .017), aurora=[((.10, .62, .52), (.10, .20, .55), .36, .55), ((.08, .40, .60), (.24, .16, .52), .24, .38)])
    k.card(seam(int(k.w * .22), int(k.w * .5625 * .42), 23, k=.07, core=.9, light=C), SEAM[0], .31, 1500, .22)
    n = (800, 800); X, Y = S.grid((-1, 1), (0, 1), n); Y = 6 + 1500 * Y ** 2.2; X = X * (12 + Y * .95); Z = fbm(p2(X / 60, Y / 60, 1.), 4, 5) * 7 * smooth(20, 200, Y) + 26 * smooth(18, 110, np.abs(X)) * smooth(20, 160, Y) * (.4 + ridged(p2(X / 90, Y / 90, 2.), 4, 6)) + np.sin((Y + X * .4) * 1.3 + fbm(p2(X / 9, Y / 9, 0.), 3, 8) * 6) * .05 - 1 + fbm(p2(X / 5, Y / 5, 0.), 4, 9) * .5
    sn = k.stone(tint=(.28, .35, .45), rough=.62, scale=.8, wet=0, cracks=0, bump=.35); k.put(S.from_arrays('snow', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=sn)
    def ridge(a, b): return (ridged(p2(a / 1100, b / 1100, 2.), 8, 12, .52) * 900 - 60) * smooth(1700, 2700, b) * (.45 + .55 * smooth(100, 1700, np.abs(a - 250)))
    k.put(S.land('mt', ridge, (-4200, 4200), (1700, 4800), (900, 420)), mat=k.stone(tint=(.06, .075, .10), scale=.012, wet=0, cracks=.2, dust=(.42, .50, .60, .7)))
    ic = k.ice((.16, .36, .50), .10, .45, .5, .012); cl = [S.crystal(f'i{i}', 300 + i, 9, 40, 5.2, .55, 6) for i in range(4)]; sm = [S.crystal(f'j{i}', 320 + i, 7, 7, .9, .6, 5) for i in range(3)]
    for x, y, s, ty, i in ((-49, 54, .92, .62, 0), (-80, 92, 1.45, .55, 1), (-66, 140, .8, .40, 2), (-120, 190, 2.1, .30, 3), (43, 50, .95, -.52, 1), (66, 88, 1.5, -.44, 0), (60, 150, .9, -.2, 3), (140, 220, 2.2, -.28, 2)): k.put(cl[i], (x, y, 0), (r.normal(0, .08), ty, r.uniform(0, 6) * 0 + i), s, ic)
    for i in range(46): sd = r.choice([-1, 1]); y = r.uniform(24, 260); k.put(sm[i % 3], (sd * (13 + y * .32 + abs(r.normal(0, 9))), y, -.5), (r.normal(0, .15), -sd * r.uniform(-.1, .4), r.uniform(0, 6)), r.lognormal(0, .4), ic)
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 141, W, D, H, k.vox(.24), (.35, 1.), 1.5, wear=1.2)
    for x, y, s, l in ((-104, 250, 1.05, .10), (-128, 420, 1.3, -.06), (96, 400, 1.2, -.08), (22, 640, 1.5, .03)): k.put(mo, (x, y, -5), (0, l, r.uniform(-.3, .3)), s, k.stone(gold=(W, D, H, (.35, 1.), 1.5, 141), wet=0, dust=(.42, .50, .60, .7)))
    k.area(k.at(SEAM[0], .3, 900), (0, 60, 10), (30, 420), 1.5e7, C, glossy=False); k.area((-20, 190, 70), (-50, 70, 20), (40, 60), 1.3e5, (.5, .9, 1.)); k.area((30, 190, 70), (60, 80, 20), (40, 60), 9e4, (.45, .65, 1.)); k.sun((.3, .8, -.6), .30, (.45, .65, 1.), .5)
    for u, i in ((-.01, 0), (1.01, 1)): x, y, _ = k.at(u, 0, 13); k.put(sm[i], (x, y, .8), (0, .25 if u < .5 else -.25, i * 2.), .62, k.ice((.10, .22, .32), .12, .2, .5), fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 260, (.7, .88, 1.), 6, 1.1, (0, 0, 1, 1), .55)
    return std('frost', k, P, F, out, SEAM, (.013, .024, .036), (.075, .15, .18), water=None, calm=(.0, .62, 1., 1.), extra=ex, mst=dict(tau=1 / 1300., top=60, wide=.24, sk=.25, sheets=[(60, 3, .5, 30), (130, 6, .7, 60), (280, 14, .75, 130), (620, 40, .8, 320), (1500, 150, .7, 800)]), ray=(.2, (.6, .9, 1.), 1100), gr=dict(exposure=1.15, k_bloom=.05, floor=(.54, .95, .24)))
