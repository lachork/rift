"""Dune: a sea of sand at last light, and the ribs of a great broken ring going under."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.24, .12, .50); C = (1., .72, .36)

def build(k):
    r = k.rng; k.camera(z=14, lens=25, hor=.555, vp=.5); k.world((.09, .06, .05), .20)
    k.sky(SEAM, light=C, seed=101, cover=.45, lit=2.2, star=.5, low=(.42, .185, .070), high=(.022, .026, .062), scale=.8)
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .41), 41, k=.07, core=.85, light=(1., .74, .40), hot=(1., .97, .86)), SEAM[0], .31, 2600, .2)
    n = (1500, 1500) if k.w > 1900 else (950, 950); X, Y = S.grid((-1, 1), (0, 1), n); Y = 10 + 4200 * Y ** 2.3; X = X * (15 + Y * .92)
    def dunes(X, Y):
        a = X * .90 + Y * .30; w = fbm(p2(X / 260, Y / 260, 1.), 3, 5) * 1.5; Z = 0
        for l, h, s in ((210, 40, 0), (74, 8, 2.1)): t = (a / l + w * (1 if l > 100 else 1.7) + s) % 1; Z = Z + h * np.where(t < .74, np.clip(t / .74, 0, 1) ** 1.35, 1 - np.clip((t - .74) / .26, 0, 1) ** .9) * (.55 + .6 * fbm(p2(X / (l * 2), Y / (l * 2), s + 3), 3, 6))  # a long windward slope and a sharp lee
        return Z - 17
    Z = dunes(X, Y) + np.sin(X * .9 + Y * 3.1 + fbm(p2(X / 5, Y / 5, 2.), 3, 8) * 5) * .05 * smooth(120, 20, Y) + fbm(p2(X / 30, Y / 30, 2.), 4, 9) * .5
    k.put(S.from_arrays('sand', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=k.stone(tint=(.36, .215, .115), rough=.85, scale=.5, wet=0, cracks=0, bump=.12))
    st = k.stone(tint=(.085, .068, .058), scale=.4, wet=0, dust=(.24, .15, .085, .85))
    for i, (x, y, R, a0, a1, rz, t) in enumerate(((-72, 128, 62, -.22, 1.72, .35, .10), (-72, 128, 62, 2.05, 2.75, .35, .10), (118, 170, 74, 1.15, 2.95, -.45, -.12), (118, 170, 74, .35, .80, -.45, -.12), (-190, 560, 120, .1, 2.3, .2, .05), (330, 760, 130, .9, 2.9, -.2, 0))):
        k.put(S.ring(f'r{i}', R, R * .17, R * .15, a0, a1, 450 + i, k.vox(.35 * R / 62)), (x, y, -14), (t, 0, rz), 1, st)
        for q, wd in ((.93, .012), (1.065, .006), (.955, .004)): a = np.linspace(a0 + .07, a1 - .07, 90); g = S.tubes('g', [(np.stack([np.cos(a) * R * q, a * 0 - R * .0755, np.sin(a) * R * q], -1), a * 0 + R * wd * .5)], 6); k.put(g, (x, y, -14), (t, 0, rz), mat=k.gold())
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 171, W, D, H, k.vox(.24), (.35, 1.), 1.6, wear=1.5); gm = k.stone(gold=(W, D, H, (.35, 1.), 1.6, 171), wet=0, tint=(.085, .068, .058))
    for x, y, s, l, z in ((-18, 330, .9, .22, -26), (46, 420, 1., -.12, -24), (-300, 900, 1.8, .1, -30), (150, 1200, 2.2, -.08, -30), (72, 236, .75, .5, -20)): k.put(mo, (x, y, z), (.06, l, r.uniform(-.4, .4)), s, gm)
    def mesa(a, b): t = ridged(p2(a / 1500, b / 1500, 2.), 6, 12, .42); return (smooth(.34, .44, t) * 330 + smooth(.50, .56, t) * 190 + fbm(p2(a / 120, b / 120, 1.), 4, 4) * 26) * smooth(3700, 4300, b) - 30
    k.put(S.land('mesa', mesa, (-5600, 5600), (3700, 6500), (1000, 420)), mat=k.stone(tint=(.12, .075, .055), scale=.01, wet=0, cracks=.2))
    k.sun((.90, .30, -.20), 9., (1., .58, .27), .02); k.sun((.3, .8, -.6), .5, (.42, .48, .90), .5); k.area(k.at(SEAM[0], .3, 1500), (0, 100, 10), (40, 500), 2.2e7, C, glossy=False)
    rk = [S.rock(f'f{i}', 280 + i, (4, 3, 2.6), k.vox(.06), cuts=22) for i in range(2)]
    for i, (u, s) in enumerate([(-.02, 1.4), (1.02, 1.5)]): x, y, _ = k.at(u, 0, 18); k.put(rk[i], (x, y, 6.3), (0, 0, i * 2.2), s, st, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 120, (1., .72, .38), 9, 1., (0, .1, 1, .95), .7, 4)
    return std('dune', k, P, F, out, SEAM, (.085, .045, .026), (.40, .22, .085), water=None, calm=(.0, .62, 1., 1.), extra=ex, mst=dict(tau=1 / 1700., top=90, wide=.30, sk=.3, sheets=[(110, 5, .45, 60), (200, 11, .55, 110), (420, 22, .7, 200), (900, 48, .75, 420), (2200, 120, .75, 1000)]), ray=(.16, (1., .78, .48), 1800), gr=dict(exposure=.92, k_bloom=.05, floor=(.55, .95, .20), vig=.5))
