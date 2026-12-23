"""Grove: old trees grown around old stones, and one shaft of light that found its way in."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.30, .10, .53); C = (.72, 1., .52)

def build(k):
    r = k.rng; k.camera(z=4.2, lens=23, hor=.60, vp=.5); k.world((.04, .06, .035), .12); big = k.w > 1900
    k.sky(SEAM, light=C, seed=93, cover=.9, lit=1.2, star=.2, d=4000, low=(.030, .050, .030), high=(.008, .016, .012))
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .45), 37, k=.07, core=1.25, light=(.75, 1., .60), hot=(1., 1., .88)), SEAM[0], .315, 210, .2)
    bk = k.stone(tint=(.042, .038, .030), scale=1.3, wet=0, rough=.8, moss=(.045, .085, .022), cracks=.5, bump=1.2)
    T = [S.tree(400 + i, 34, 2.3, 4, .62, .34, .30, .45, 3, 9) for i in range(4)]; lf = [S.leaves(t[1], 90000 if big else 45000, 2.6, .30, i, .5) for i, t in enumerate(T)]; lm = k.leaf((.070, .115, .034), .55)
    def tr(i, x, y, s, rz=0., l=0.): k.put(T[i][0], (x, y, -.4), (0, l, rz), s, bk); k.put(lf[i], (x, y, -.4), (0, l, rz), s, lm)
    for i, x, y, s, rz, l in ((0, -19.5, 22, 1.05, 0, .05), (1, 21.5, 23, 1.15, 1, -.06), (2, -30, 38, 1.2, 2, .03), (3, 32, 42, 1.25, 4, -.03), (1, -40, 68, 1.05, 5, 0), (0, 25, 72, 1.1, 3, 0), (2, 52, 82, 1.3, 1, 0), (3, -58, 78, 1.3, 2, 0)): tr(i, x, y, s, rz, l)
    for i in range(44): y = r.uniform(95, 290); x = r.uniform(-1, 1) * y * .9; (abs(x - k.at(SEAM[0], 0, y)[0]) > 11 + y * .11) and tr(i % 4, x, y, r.uniform(.8, 1.25), r.uniform(0, 6))
    n = (900, 900) if big else (600, 600); X, Y = S.grid((-1, 1), (0, 1), n); Y = 3 + 400 * Y ** 2.; X = X * (9 + Y * 1.0); st_ = np.abs(X - np.sin(Y * .06) * 3.5 + 4 - Y * .02) ; Z = fbm(p2(X / 14, Y / 14, 1.), 5, 5) * 1.3 + 2.4 * smooth(5, 34, np.abs(X)) + fbm(p2(X / 1.6, Y / 1.6, 1.), 4, 6) * .16 - 1.5 * np.exp(-(st_ / 3.4) ** 2)
    k.put(S.from_arrays('g', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=k.stone(tint=(.030, .030, .020), scale=1.2, wet=0, rough=.85, moss=(.030, .062, .016), cracks=.2)); k.water(-.75, calm=.7, rough=.05, tint=(.004, .009, .005))
    m = r.integers(0, X.size, 60000 if big else 26000); q = np.stack([X, Y, Z], -1).reshape(-1, 3)[m]; q = q[(q[:, 2] > -.5) & (q[:, 1] < 120) & (fbm(q * [.12, .12, 0], 3, 8) > -.12)]; fe = np.repeat(q, 5, 0) + [0, 0, .25]; k.put(S.leaves(fe, len(fe), .32, .22, 9, .5), mat=k.leaf((.035, .085, .020), .5))
    # what was here before the trees
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 161, W, D, H, k.vox(.18), (.35, 1.), 1.6, wear=1.7); gm = k.stone(gold=(W, D, H, (.35, 1.), 1.6, 161), wet=0, moss=(.040, .078, .020), tint=(.055, .060, .058))
    for x, y, s, l, rz in ((-10.5, 52, .42, .11, .3), (13.5, 58, .46, -.13, -.35), (-15, 100, .52, .05, .2), (10, 118, .55, -.06, -.2), (-3.5, 150, .42, .03, 0)): k.put(mo, (x, y, -2.4), (.03, l, rz), s, gm)
    rk = [S.rock(f'r{i}', 420 + i, (1.6, 1.3, 1.1), k.vox(.04), cuts=16) for i in range(4)]; rm = k.stone(tint=(.045, .05, .048), scale=1.6, wet=-.2, moss=(.040, .080, .020))
    for i in range(60): y = r.uniform(9, 90); x = r.normal(0, 4 + y * .3); k.put(rk[i % 4], (x, y, -.9 + r.uniform(0, .5)), (0, 0, r.uniform(0, 6)), r.lognormal(-.3, .5), rm)
    k.area(k.at(SEAM[0], .10, 175), (0, 30, 0), (16, 60), 9.5e5, (.80, 1., .62), glossy=False); k.area((-9, 78, 40), (-6, 30, 0), (9, 9), 2.4e4, (1., .95, .72), glossy=False); k.area((34, 96, 40), (24, 40, 6), (24, 24), 6e4, (.80, 1., .70), glossy=False); k.sun((.2, .8, -.8), .5, (.5, .8, .6), .6); k.area((0, -8, 14), (0, 30, 6), (34, 16), 26000, (.55, .75, .70), glossy=False)
    br = S.tree(440, 9, .28, 4, .7, .45, .1, .3, 3)
    for u, l, rz in ((-.02, .9, 0), (1.02, -.95, 2.)): x, y, _ = k.at(u, 0, 7); k.put(br[0], (x, y, 5.4), (0, l, rz), .42, k.flat((.012, .013, .010)), fg=True); k.put(S.leaves(br[1], 5000, .5, .14, 3), (x, y, 5.4), (0, l, rz), .42, k.leaf((.02, .045, .012), .4), fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 90, (.85, 1., .38), 8, 1.3, (0, .2, 1, .95), 1.5)
    return std('grove', k, P, F, out, SEAM, (.014, .022, .017), (.120, .150, .080), water=None, calm=(.0, .64, 1., 1.), extra=ex, far=1500, mst=dict(tau=1 / 210., top=26, wide=.26, sk=.5, sheets=[(24, 1.6, .4, 9), (48, 3, .6, 18), (85, 5, .7, 34), (140, 9, .75, 60), (210, 15, .7, 90)]), ray=(.75, (.80, 1., .55), 190, .95, 45), gr=dict(exposure=1.45, k_bloom=.05, floor=(.58, 1., .42)))
