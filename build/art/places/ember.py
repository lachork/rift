"""Ember: black columns of cooled lava, a split mountain, and the crust of a lake that never went cold."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, cells, p2, smooth
from paint import seam
from finish import *
SEAM = (.255, .10, .43); C = (1., .40, .11)

def build(k):
    r = k.rng; k.camera(z=9, lens=24, hor=.565, vp=.5); k.world((.06, .035, .03), .10)
    k.sky(SEAM, light=C, seed=63, cover=1.2, lit=2.4, star=.25, ch=1.7, scale=1.25, low=(.030, .014, .012), high=(.007, .004, .006))
    k.card(seam(int(k.w * .24), int(k.w * .5625 * .36), 5, k=.09, core=1.15, light=(1., .45, .14), hot=(1., .90, .70)), SEAM[0], .265, 2600, .24)
    n = (900, 500); X, Y = S.grid((-3600, 3600), (1500, 5200), n); cx = k.at(SEAM[0], 0, 2750)[0]; R = np.hypot(X - cx, (Y - 3000) * 1.1); Z = 780 * np.exp(-np.maximum(R - 170, 0) / 560) * (1 - .42 * np.exp(-(R / 190) ** 4)) - 260 * np.exp(-((X - cx) / 70) ** 2) * (Y < 3100)
    Z = Z * (1 + .35 * (ridged(p2(X / 420, Y / 420, 1.), 6, 3) - .4)) + 330 * ridged(p2(X / 900, Y / 900, 3.), 7, 5) * smooth(600, 2300, R) + 30 * fbm(p2(X / 90, Y / 90, 0.), 5, 6) - 30
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n[0] * n[1]).reshape(n); me = S.from_arrays('m', v, np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)); an = np.arctan2(Y - 3000, X - cx)
    S.attr(me, 'glow', smooth(.86, .97, ridged(np.stack([an * 3.2 + fbm(p2(X / 200, Y / 200, 2.), 4, 8) * .8, R / 1500, X * 0], -1), 4, 9, .35)) * np.exp(-np.maximum(R - 120, 0) / 420)); k.put(me, mat=k.stone(tint=(.05, .042, .042), scale=.02, wet=0, cracks=.3, glow=((1., .24, .03), 6., 0)))
    # the crust: dark plates, light in the seams between them, dying out towards you
    n = (1400, 1400) if k.w > 1900 else (850, 850); X, Y = S.grid((-1, 1), (0, 1), n); Y = 9 + 1700 * Y ** 2.3; X = X * (14 + Y * .95); s_ = 13.; P_ = p2(X / s_, Y / s_, 5.); P_ = P_ + np.stack([fbm(P_ * .9, 4, 2), fbm(P_ * .9 + 7, 4, 3), P_[..., 0] * 0], -1) * .8; a, b = cells(P_, 14); e = b - a
    Z = smooth(0, .16, e) * .8 - .8 + fbm(p2(X / 7, Y / 7, 1.), 5, 4) * .5 + fbm(p2(X / 1.4, Y / 1.4, 1.), 4, 9) * .10; me = S.from_arrays('crust', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4))
    S.attr(me, 'glow', smooth(.085, .0, e) * smooth(-.25, .35, fbm(p2(X / 60, Y / 60, 2.), 4, 6)) * (.25 + .75 * smooth(30, 160, Y))); k.put(me, mat=k.stone(tint=(.030, .027, .028), scale=.5, wet=0, rough=.55, cracks=.4, glow=((1., .22, .03), 5., 0)))
    # organ walls on both sides, with fire running down them
    def L(x, y): return 74 * smooth(-44, -92, x + (y - 60) * -.18) * (1 + .3 * fbm(np.array([x * .04, y * .04, 1.]), 3, 5)) - 2.9 + 10 * smooth(-30, -60, x)
    bm = k.stone(tint=(.040, .037, .040), scale=.7, wet=0, rough=.5, cracks=.6); w = S.basalt('w', (-150, -24), (40, 190), 2.3, L, 4); k.put(w, mat=bm); k.put(w, (6, 6, 0), (0, 0, 0), (-.94, 1.05, 1.08), bm)
    fl = k.emit((1., .30, .05), 7.)
    for x, y, h, q in ((-55, 92, 46, 1.5), (-61, 120, 60, 2.2), (63, 112, 62, 2.), (52, 78, 38, 1.1)):
        z = np.linspace(0, h, 40); V = np.concatenate([np.stack([x + sd * q * (1 + .4 * np.sin(z * .4 + sd)) * (1.5 - z / h * .8) + np.sin(z * .17) * 1.2, y - 5 * (1 - z / h) ** 2 - 1.5 + z * 0, z], -1) for sd in (-1, 1)]); f = np.arange(39); k.put(S.from_arrays('fall', V, np.stack([f, f + 40, f + 41, f + 1], -1)), mat=fl); k.point((x * .93, y - 11, 9), 2.6e4, C, 2)
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 131, W, D, H, k.vox(.25), (.35, 1.), 1.5, wear=1.4)
    for x, y, s, l in ((-33, 210, 1., .12), (30, 330, 1.1, -.1), (-96, 420, 1.5, -.05), (120, 520, 1.6, .06)): k.put(mo, (x, y, -4), (.05, l, r.uniform(-.4, .4)), s, k.stone(gold=(W, D, H, (.35, 1.), 1.5, 131), wet=0))
    k.area(k.at(SEAM[0], .25, 1500), (0, 100, 20), (60, 500), 3.2e7, (1., .55, .25), glossy=False); k.area((-60, 230, 70), (0, 90, 10), (60, 60), 9e4, C, glossy=False); k.sun((.4, .8, -.5), .18, (.8, .6, .7), .6)
    rk = S.basalt('f', (-7, 7), (-5, 5), .9, lambda x, y: 3.5 - .055 * (x * x + y * y), 9, -8)
    for u, s in ((-.02, 1.15), (1.02, 1.25)): x, y, _ = k.at(u, 0, 19); k.put(rk, (x, y, 1.2), (0, 0, u * 2), s, bm, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 170, (1., .36, .07), 5, 1.0, (0, 0, 1, .98), 3.2, 5)
    return std('ember', k, P, F, out, SEAM, (.018, .010, .010), (.26, .085, .022), water=None, calm=(.0, .60, 1., 1.), extra=ex, mst=dict(tau=1 / 1100., top=80, wide=.26, sk=.3, sheets=[(120, 7, .5, 50), (240, 16, .7, 90), (480, 40, .75, 200), (1100, 110, .75, 500)]), ray=(.22, (1., .6, .35), 1800), gr=dict(exposure=1.3, k_bloom=.055, floor=(.58, 1., .42)))
