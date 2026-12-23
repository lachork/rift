"""Bloom: white-barked trees in full flower round a still pool, on a night warm enough for petals to fall."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.285, .17, .53); C = (1., .72, .86)

def build(k):
    r = k.rng; big = k.w > 1900; k.camera(z=3.8, lens=24, hor=.585, vp=.5); k.world((.06, .055, .10), .20)
    k.sky(SEAM, light=(.86, .66, 1.), seed=143, cover=.4, lit=.9, star=1.4, d=6000, low=(.034, .026, .070), high=(.006, .008, .026), moons=[(.285, .235, .120, (1.25, 1.10, 1.25), 21, 1.9)])
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .39), 67, k=.08, core=.5, light=(1., .76, .92)), SEAM[0], .35, 420, .2)
    bk = k.stone(tint=(.070, .052, .060), scale=1.6, wet=0, rough=.7, cracks=.5, bump=1.1); pk = [k.leaf((.62, .22, .36), .55), k.leaf((.66, .36, .48), .55)]
    T = [S.tree(900 + i, 11, .62, 5, .80, .50, .10, .30, 3, 7) for i in range(4)]; lf = [S.leaves(t[1], 150000 if big else 60000, .85, .085 if big else .125, i, .55) for i, t in enumerate(T)]
    def tr(i, x, y, s, rz=0., l=0., z=0.): k.put(T[i][0], (x, y, z), (0, l, rz), s, bk); k.put(lf[i], (x, y, z), (0, l, rz), s, pk[i % 2])
    for i, x, y, s, rz, l in ((0, -13.5, 18, 1.12, .3, .14), (1, 14.5, 19, 1.18, 2., -.16), (2, -23, 32, 1.3, 1., .06), (3, 25, 35, 1.3, 4., -.06), (1, -33, 54, 1.4, 3., 0), (0, 36, 60, 1.4, 5., 0), (3, -13, 74, 1., 2., 0), (2, 52, 88, 1.5, 0., 0), (0, -62, 92, 1.6, 1., 0)): tr(i, x, y, s, rz, l, .2)
    for i in range(40): y = r.uniform(100, 230); x = r.uniform(-1, 1) * y * .85; tr(i % 4, x, y, r.uniform(1., 1.6), r.uniform(0, 6), 0, .5)
    n = (800, 800); X, Y = S.grid((-1, 1), (0, 1), n); Y = 3 + 600 * Y ** 2.; X = X * (10 + Y * .95); sh = np.hypot((X + 2) / (8 + Y * .16), 0 * Y) + fbm(p2(X / 9, Y / 14, 1.), 4, 5) * .35; Z = 1.1 * smooth(.75, 1.7, sh) - .45 + 2.5 * smooth(1.6, 5, sh) * (.5 + fbm(p2(X / 20, Y / 20, 1.), 4, 6)) + fbm(p2(X / 1.5, Y / 1.5, 1.), 4, 7) * .09 + smooth(230, 600, Y) * 60 * ridged(p2(X / 200, Y / 200, 1.), 5, 9)
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); k.put(S.from_arrays('g', v, np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=k.stone(tint=(.030, .036, .034), scale=1.2, wet=.12, rough=.85, moss=(.030, .050, .036), cracks=.1)); k.water(calm=.28, rough=.02, tint=(.004, .005, .012))
    m = r.integers(0, len(v), 50000 if big else 22000); q = v[m]; q = q[(q[:, 2] > .05) & (q[:, 1] < 110)]; k.put(S.leaves(q + [0, 0, .05], len(q) * 3, .22, .07, 5, .15), mat=pk[0]); g = np.random.default_rng(3)
    a = g.uniform(0, 1, 5200) ** 1.6 * 80 + 6; b = np.stack([g.normal(-2, 1, 5200) * (3.5 + a * .09), a, a * 0 + .02], -1); b = b[fbm(b * [.35, .2, 0], 3, 8) > .0]; k.put(S.leaves(b, len(b), .04, .075, 6, .02), mat=pk[1])
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 231, W, D, H, k.vox(.18), (.35, 1.), 1.7, wear=1.1); gm = k.stone(gold=(W, D, H, (.35, 1.), 1.7, 231), wet=1.2, tint=(.075, .070, .085), moss=(.030, .046, .034))
    for x, y, s, l in ((-21, 66, .30, .06), (13.5, 64, .32, -.05), (24, 110, .40, -.04), (-42, 130, .5, .03), (4, 170, .42, 0)): k.put(mo, (x, y, -.6), (0, l, r.uniform(-.4, .4)), s, gm)
    lt = k.emit((1., .72, .42), 9.); sp = S.rock('lamp', 3, (.22, .22, .30), .03, 10, .3)  # a few lamps on the water
    for x, y in ((-7.5, 24), (-3.4, 31), (-9.8, 38), (1.8, 44), (6.4, 33), (-5., 58)): k.put(sp, (x, y, .30), mat=lt); k.point((x, y, .75), 55, (1., .66, .36), .2)
    k.sun((.35, -.62, -.42), 1.5, (.92, .84, 1.), .06); k.area((-18, 105, 34), (0, 25, 6), (22, 22), 3.4e4, (1., .82, .94), glossy=False); k.area((0, -9, 13), (0, 25, 8), (34, 12), 2200, (.72, .62, .95), glossy=False); k.sun((-.3, .7, -.6), .22, (.55, .60, 1.), .5)
    bx = S.tree(950, 6, .16, 4, .75, .45, .05, .25, 3)
    for u, l, rz in ((-.03, 1.15, .3), (1.03, -1.2, 2.2)): x, y, _ = k.at(u, 0, 7); k.put(bx[0], (x, y, 6.6), (0, l, rz), .55, bk, fg=True); k.put(S.leaves(bx[1], 9000, .30, .055, 7), (x, y, 6.6), (0, l, rz), .55, pk[0], fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 90, (1., .62, .78), 16, 1.9, (0, 0, 1, .95), .7, 3)
    return std('bloom', k, P, F, out, SEAM, (.021, .018, .040), (.120, .082, .125), light=[.285, .235], water=[.60, 1.], calm=(.0, .66, 1., 1.), extra=ex, far=3000, mst=dict(tau=1 / 420., top=30, wide=.32, sk=.4, sheets=[(40, 1.6, .45, 18), (75, 3, .6, 32), (130, 6, .7, 60), (230, 14, .75, 120)]), ray=(.14, (1., .84, .95), 380, .8, 120), gr=dict(exposure=1.1, k_bloom=.05, floor=(.60, 1., .38)))
