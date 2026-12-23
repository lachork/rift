"""Storm: the sky wound round the seam, needles of rock standing in a black running sea."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.27, .05, .53); C = (.62, .74, 1.)

def build(k):
    r = k.rng; k.camera(z=13, lens=23, hor=.575, vp=.5); k.world((.045, .055, .085), .10)
    k.sky(SEAM, light=C, seed=83, cover=1.5, lit=3.6, star=.4, ch=2.4, scale=1.1, swirl=.42, low=(.016, .021, .034), high=(.005, .007, .014))
    k.card(seam(int(k.w * .3), int(k.w * .5625 * .5), 31, k=.13, core=1.05, light=(.66, .78, 1.)), SEAM[0], .29, 1100, .3)
    for u, v, h, sd, w in ((.925, .20, .36, 41, .3), (.045, .17, .30, 44, .35)): k.card(seam(int(k.w * .24), int(k.w * .5625 * h), sd, k=.30, core=w, light=(.6, .72, 1.)) * .55, u, v, 3000, .24)
    # a heavy sea
    n = (1500, 1500) if k.w > 1900 else (950, 950); X, Y = S.grid((-1, 1), (0, 1), n); Y = 8 + 2600 * Y ** 2.5; X = X * (14 + Y * .98); q = fbm(p2(X / 60, Y / 60, 1.), 3, 3) * 5; W_ = 0
    for a, l, h in ((.35, 74, 3.1), (-.25, 43, 1.7), (.9, 25, .85), (-.7, 13, .55), (.2, 7.5, .22)): W_ = W_ + h * (1 - np.abs(np.sin((X * math.sin(a) + Y * math.cos(a)) / l * 3.1416 + q))) ** 1.6
    Z = (W_ + fbm(p2(X / 4, Y / 4, 0.), 4, 6) * .35 * smooth(400, 40, Y) - 2.) * smooth(2600, 700, Y); me = S.from_arrays('sea', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)); o = k.water(calm=1.4, rough=.10, tint=(.004, .008, .014)); o.hide_render = True; k.put(me, mat=o.data.materials[0])
    def needle(s, h, w): return S.carve(f'n{s}', (-w * 1.6, -w * 1.6, -10), (w * 1.6, w * 1.6, h * 1.08), k.vox(.45), lambda x, y, z: (np.maximum(np.abs(x + y * .4 - w * .35 * (z / h) ** 2) * 1.1, np.abs(y - x * .3) * .9) - w * (.05 + .95 * np.clip(1 - z / h, 0, 1) ** 1.05)) * .75, w * .7, s, .62, z=.16)
    ns = [needle(5, 92, 15), needle(6, 70, 17), needle(7, 112, 14)]; st = k.stone(tint=(.040, .046, .058), scale=.45, wet=9., cracks=.4)
    for x, y, s, i, l in ((-66, 88, 1.0, 0, .10), (-47, 128, .72, 1, -.04), (-128, 170, 1.45, 2, .06), (-150, 330, 1., 1, .05), (69, 92, 1.02, 2, -.09), (96, 134, 1.1, 0, -.05), (58, 170, .5, 1, .1), (180, 260, 1.6, 2, -.05), (20, 620, 1.1, 0, 0), (-250, 420, 2., 1, 0), (300, 560, 2.2, 0, 0)): k.put(ns[i], (x, y, -3), (0, l, i * 1.7 + x), s, st)
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 151, W, D, H, k.vox(.24), (.3, 1.), 1.8, wear=1.5, broken=.6, part='low'); mt = S.monolith('mt', 151, W, D, H, k.vox(.24), (.3, 1.), 1.8, wear=1.5, broken=.6, part='top', plinth=False); gm = k.stone(gold=(W, D, H, (.3, 1.), 1.8, 151), wet=5.)
    for x, y, s in ((-34, 205, 1.05), (44, 380, 1.3), (-150, 560, 2.)): k.put(mo, (x, y, -5), (.04, -.06, .2), s, gm); k.put(mt, (x + 3, y, 4 * s), (.1, .16, .3), s, gm)
    rocks = [S.rock(f'r{i}', 350 + i, (1, r.uniform(.6, 1), r.uniform(.5, 1.1)), cuts=14) for i in range(6)]; sx = k.at(SEAM[0], .3, 760)[0]
    for i in range(260): h = r.uniform(0, 1) ** .7; a = h * 13 + r.normal(0, .35) + (i % 2) * 3.14; R = 26 + 150 * h ** 1.4 + r.normal(0, 7); k.put(rocks[i % 6], (sx + R * math.cos(a), 760 + R * math.sin(a), 24 + h * 330), r.uniform(0, 6, 3), r.lognormal(.9, .7), st)
    k.area(k.at(SEAM[0], .3, 700), (0, 80, 20), (25, 420), 1.9e7, C, glossy=False); k.area((-30, 230, 80), (-70, 90, 40), (40, 60), 2e5, C, glossy=False); k.area((25, 230, 90), (80, 100, 40), (40, 60), 1.6e5, (.5, .62, 1.), glossy=False); k.sun((.3, .8, -.5), .9, (.45, .58, 1.), .3)
    rk = [S.rock(f'f{i}', 270 + i, (4, 3, 3.2), k.vox(.06), cuts=22) for i in range(2)]
    for i, (u, s) in enumerate([(-.02, 1.6), (1.02, 1.7)]): x, y, _ = k.at(u, 0, 20); k.put(rk[i], (x, y, 3.2), (0, 0, i * 2.2), s, st, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P):  # rain, in gusts
        x, y = frame(k); a = x + y * .11; n = fbm(np.stack([a * 210, y * 5.5, y * 0], -1), 3, 9) * smooth(-.2, .5, fbm(p2(a * 3, y * 1.2, 2.), 3, 8)); return rgb + (np.clip(n - .18, 0, 1) * .055)[..., None] * np.array([.7, .82, 1.])
    return std('storm', k, P, F, out, SEAM, (.013, .017, .026), (.085, .11, .17), water=[.58, 1.], calm=(.0, .64, 1., 1.), extra=ex, mst=dict(tau=1 / 800., top=130, wide=.26, sk=.25, sheets=[(110, 9, .5, 60), (220, 18, .7, 110), (420, 34, .75, 200), (800, 80, .75, 400), (1700, 160, .7, 900)]), ray=(.24, (.7, .8, 1.), 900), gr=dict(exposure=1.3, k_bloom=.05, floor=(.58, 1., .42)))
