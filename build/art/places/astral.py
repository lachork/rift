"""Astral: far above everything, broken land adrift between a wheel of suns and a floor of cloud."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.265, .06, .50); C = (.72, .60, 1.)

def build(k):
    r = k.rng; k.camera(z=120, lens=25, hor=.60, vp=.5); k.world((.05, .045, .09), .16)
    k.sky(SEAM, light=C, seed=122, cover=-.6, lit=.4, star=2.6, d=40000, band=(.35, .3, .16), low=(.034, .020, .070), high=(.004, .004, .015), nebula=((.120, .030, .150), (.010, .050, .120)), galaxy=(.265, .235, .34, -.32, (.50, .42, 1.), (1., .84, .72)), moons=[(.885, .15, .040, (.70, .85, 1.1), 19, 2.6)])
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .45), 53, k=.06, core=.6, light=(.80, .70, 1.)), SEAM[0], .28, 7000, .2)
    n = (900, 700); X, Y = S.grid((-1, 1), (0, 1), n); Y = 150 + 12000 * Y ** 2.; X = X * (200 + Y * .95); Z = (fbm(p2(X / 900, Y / 900, 1.), 6, 5) * 190 + ridged(p2(X / 420, Y / 420, 1.), 5, 7) * 80) * smooth(100, 900, Y) - 130 + fbm(p2(X / 90, Y / 90, 1.), 4, 8) * 16
    k.put(S.from_arrays('cl', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=k.flat((.22, .20, .34), 1.))
    isl = [S.island(f'i{i}', 130 + i, 40, 7, 62, k.vox(.6)) for i in range(3)]; im = k.stone(tint=(.050, .046, .068), rough=.75, scale=.35, wet=-9999, cracks=.4, moss=(.050, .042, .100))
    W, D, H = 9., 9., 58.; ms = [S.monolith(f'm{j}', 201 + j, W, D, H, k.vox(.24), (.35, 1.), 1.7, wear=1.3) for j in range(2)]; gm = [k.stone(gold=(W, D, H, (.35, 1.), 1.7, 201 + j), wet=-9999) for j in range(2)]; cr = [S.crystal(f'c{i}', 340 + i, 7, 26, 3.2, .5, 6) for i in range(2)]; cm = k.ice((.36, .22, .72), .1, .4, .4, .10)
    for q, (u, v, d, s) in enumerate(((.055, .36, 230, .92), (.965, .40, 250, 1.05), (.15, .60, 520, .9), (.86, .64, 620, .95), (.40, .53, 1100, 1.0), (.62, .565, 1500, 1.0), (.03, .10, 600, .8), (.985, .02, 520, .8), (.50, .13, 2400, 1.2), (.73, .47, 2600, 1.8))):
        x, y, z = k.at(u, v, d); k.put(isl[q % 3], (x, y, z), (0, r.normal(0, .06), q * 1.3), (s, s, s * .85), im)
        for j in range(4 if q < 4 else 3): a = r.uniform(0, 6.28); R = 20 * s * r.random() ** .5; k.put(ms[j % 2], (x + R * math.cos(a), y + R * math.sin(a) - 8, z + 1), (r.normal(0, .06), r.normal(0, .09), r.normal(0, .5)), s * r.uniform(.30, .72), gm[j % 2])
        if q < 5: a = r.uniform(3.5, 5.6); k.put(cr[q % 2], (x + 27 * s * math.cos(a), y + 27 * s * math.sin(a), z), (0, r.normal(0, .3), q), s * .75, cm)
    rocks = [S.rock(f'r{i}', 360 + i, (1, r.uniform(.6, 1), r.uniform(.5, 1.1)), cuts=14) for i in range(6)]
    for i in range(230):  # crumbs, strung along slow orbits
        a = r.uniform(0, 6.28); e = r.choice([0, 1, 2]); R = (.17, .27, .42)[e] * (1 + r.normal(0, .02)); k.put(rocks[i % 6], k.at(SEAM[0] + R * math.cos(a), .28 + R * .52 * math.sin(a) - R * .28 * math.cos(a), 900 + 260 * math.sin(a)), r.uniform(0, 6, 3), r.lognormal(1.0, .7), im)
    k.sun((.55, -.42, -.42), 1.7, (.86, .74, 1.), .05); k.sun((-.6, .35, -.35), .55, (.35, .50, 1.), .3); k.area(k.at(SEAM[0], .3, 4000), (0, 200, 60), (100, 1500), 2.4e8, C, glossy=False)
    rk = [S.rock(f'f{i}', 290 + i, (4, 3, 2.6), k.vox(.06), cuts=22) for i in range(2)]
    for i, (u, s) in enumerate([(-.02, 1.5), (1.02, 1.6)]): k.put(rk[i], k.at(u, .97, 20), (0, 0, i * 2.2), s, im, fg=True)

def finish(k, P, F, out):
    return std('astral', k, P, F, out, SEAM, (.020, .014, .038), (.080, .055, .135), light=[.265, .25], water=None, calm=(.0, .66, 1., 1.), far=20000, mst=dict(tau=1 / 5200., top=160, wide=.34, sk=.4, sheets=[(500, 20, .5, 300), (1100, 40, .65, 600), (2400, 70, .75, 1200), (5000, 130, .75, 2600)]), ray=(.12, (.85, .75, 1.), 5000), gr=dict(exposure=1.3, k_bloom=.05, floor=(.58, .96, .28)))
