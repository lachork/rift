"""Shade: a hollow under giant thorns, where the seam is only a crack and the light is the wrong colour."""
import numpy as np, math
import stone as S
from noise import fbm, p2, smooth
from paint import seam
from finish import *
SEAM = (.275, .15, .53); C = (.86, .20, .62)

def build(k):
    r = k.rng; k.camera(z=5, lens=23, hor=.60, vp=.5); k.world((.045, .025, .055), .14)
    k.sky(SEAM, light=(.90, .24, .70), seed=133, cover=1.4, lit=1.7, star=.0, ch=1.8, d=4000, low=(.030, .010, .030), high=(.007, .004, .013))
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .40), 59, k=.10, core=.8, light=(1., .26, .72), hot=(1., .86, .95)), SEAM[0], .34, 360, .2)
    th = k.stone(tint=(.032, .026, .038), scale=.9, wet=1.5, rough=.42, cracks=.5, bump=1.1); sd = 700
    def arcs(y, R, n, thick, xs=1.):
        nonlocal sd
        for i in range(n):
            s = r.choice([-1, 1]); x0 = s * R * r.uniform(.85, 1.25) * xs; top = R * r.uniform(.75, 1.15); x1 = s * R * r.uniform(-.25, .45); P = [(x0, y + r.normal(0, 3), -3), (x0 * r.uniform(1.0, 1.15), y + r.normal(0, 4), top * .45), (x0 * r.uniform(.65, .8), y + r.normal(0, 4), top * .92), (x1, y + r.normal(0, 5), top * r.uniform(.95, 1.12)), (x1 - s * R * .28, y + r.normal(0, 5), top * r.uniform(.55, .86))]; sd += 1; k.put(S.thorn(sd, P, thick * r.uniform(.6, 1.2), 24), mat=th)
    arcs(20, 14, 6, 1.0); arcs(36, 24, 7, 1.7); arcs(62, 40, 7, 2.6); arcs(105, 62, 8, 3.8); arcs(175, 96, 9, 5.5); arcs(280, 150, 9, 8)
    for i in range(34): y = r.uniform(18, 200); s = r.choice([-1, 1]); x = s * (8 + y * .32 + abs(r.normal(0, 6 + y * .1))); h = r.uniform(3, 9) * (1 + y / 90); sd += 1; k.put(S.thorn(sd, [(x, y, -2), (x + r.normal(0, 1), y, h * .4), (x - s * h * .25, y + r.normal(0, 1), h * .8), (x - s * h * .65, y, h)], h * .085, 12), mat=th)
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 211, W, D, H, k.vox(.2), (.35, 1.), 1.7, wear=1.6); lo = S.monolith('l', 212, W, D, H, k.vox(.2), (.35, 1.), 1.7, wear=1.6, broken=.55, part='low'); g1, g2 = [k.stone(gold=(W, D, H, (.35, 1.), 1.7, 211 + j), wet=2.) for j in (0, 1)]
    for m, x, y, s, l in ((mo, -46, 88, .72, .16), (lo, 28, 78, .62, -.12), (mo, 40, 150, .9, -.08), (lo, -62, 170, 1., .05), (mo, -8, 230, .85, .05), (mo, 80, 260, 1.2, -.1)): k.put(m, (x, y, -3), (.04, l, r.uniform(-.4, .4)), s, g1 if m is mo else g2)
    rk = [S.rock(f'r{i}', 380 + i, (2, 1.6, 1.1), k.vox(.05), cuts=18) for i in range(4)]
    for i in range(50): y = r.uniform(10, 140); s = r.choice([-1, 1]); k.put(rk[i % 4], (s * (4 + y * .2 + abs(r.normal(0, 4 + y * .1))), y, -.4), (0, 0, r.uniform(0, 6)), r.lognormal(0, .5) * (1 + y / 90), th)
    k.water(calm=.5, rough=.04, tint=(.006, .003, .008))
    k.area(k.at(SEAM[0], .3, 330), (0, 40, 5), (20, 110), 1.3e6, C, glossy=False); k.area((-30, 130, 60), (0, 30, 5), (30, 30), 9e4, (1., .30, .70), glossy=False); k.area((60, 60, 50), (0, 45, 10), (30, 30), 1.6e5, (.40, .34, 1.), glossy=False); k.area((0, -8, 14), (0, 30, 8), (34, 16), 12000, (.55, .45, .8), glossy=False)
    for u, s, q in ((-.03, 1, 1), (1.03, -1, 2)): x, y, _ = k.at(u, 0, 8); k.put(S.thorn(800 + q, [(x - s, y, 0), (x, y, 2.6), (x + s * .5, y, 5.2), (x + s * 1.9, y, 7.2), (x + s * 3.3, y, 7.6)], .34, 20), mat=th, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 60, (1., .35, .75), 14, 1.2, (0, .1, 1, .95), .7)
    return std('shade', k, P, F, out, SEAM, (.014, .009, .021), (.19, .042, .135), water=[.61, 1.], calm=(.0, .66, 1., 1.), extra=ex, far=1500, mst=dict(tau=1 / 230., top=50, wide=.30, sk=.45, sheets=[(30, 1.8, .5, 14), (55, 3, .65, 26), (95, 6, .75, 45), (160, 11, .8, 80), (260, 20, .8, 140)]), ray=(.42, (1., .45, .80), 320, .92, 80), gr=dict(exposure=1.6, k_bloom=.05, floor=(.60, 1., .42)))
