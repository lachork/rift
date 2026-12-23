"""Mist: a drowned wood where nothing has leaves, and pale light that comes from no fire."""
import numpy as np, math
import stone as S
from noise import fbm, p2, smooth
from paint import seam
from finish import *
SEAM = (.29, .14, .56); C = (.66, .92, .80)

def build(k):
    r = k.rng; k.camera(z=3.2, lens=24, hor=.60, vp=.5); k.world((.045, .06, .055), .16)
    k.sky(SEAM, light=C, seed=113, cover=1.1, lit=.9, star=.1, ch=1., d=5000, low=(.028, .040, .037), high=(.008, .013, .014), moons=[(.205, .235, .070, (.80, 1., .90), 15, 1.4)])
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .44), 47, k=.10, core=.62, light=(.70, .98, .85), hot=(.95, 1., .96)), SEAM[0], .35, 260, .2)
    bk = k.stone(tint=(.040, .041, .038), scale=1.5, wet=1.6, rough=.75, cracks=.6, bump=1.2); T = [S.tree(600 + i, 17, .95, 6 if k.w > 900 else 5, .80, .62, .04, .28, 3, 8)[0] for i in range(5)]
    for i, x, y, s, rz, l in ((0, -13.5, 17.5, 1.05, .4, .20), (1, 14.8, 18.5, 1.12, 2., -.24), (2, -24, 33, 1.15, 3., .10), (3, 26, 36, 1.2, 1., -.12), (4, -14, 58, .85, 4., -.05), (1, 33, 66, 1.05, 5., .05), (3, -46, 70, 1.3, 2., 0)): k.put(T[i], (x, y, -.7), (0, l, rz), s, bk)
    for i in range(46): y = r.uniform(80, 250); x = r.uniform(-1, 1) * y * .85; k.put(T[i % 5], (x, y, -.7), (r.normal(0, .08), r.normal(0, .1), r.uniform(0, 6)), r.uniform(.6, 1.25), bk)
    # leaning slabs, none of them level, all of them marked
    W, D, H = 9., 4., 26.; ms = [S.monolith(f'g{j}', 191 + j, W, D, H, k.vox(.13), (.45, 1.), 1.5, wear=1.4, plinth=False) for j in range(3)]
    for j in range(34): y = 22 + 150 * r.random() ** 1.3; sd = r.choice([-1, 1]); x = sd * (5.5 + y * .13 + abs(r.normal(0, 2 + y * .16))); q = j % 3; k.put(ms[q], (x, y, -1.2), (r.normal(0, .13), r.normal(0, .2), r.normal(0, .5)), r.uniform(.13, .24), k.stone(gold=(W, D, H, (.45, 1.), 1.5, 191 + q), wet=1.4, scale=.4, tint=(.055, .062, .060), cracks=.5))
    k.put(ms[0], (-13, 88, -2), (.04, .10, .25), .95, k.stone(gold=(W, D, H, (.45, 1.), 1.5, 191), wet=2.)); k.put(ms[1], (17, 112, -2), (0, -.13, -.2), 1.1, k.stone(gold=(W, D, H, (.45, 1.), 1.5, 192), wet=2.))
    rd = []; g = np.random.default_rng(9)  # reeds
    for i in range(1500): y = g.uniform(9, 85); x = g.choice([-1, 1]) * (3.2 + y * .22 + abs(g.normal(0, 3 + y * .12))); t = np.linspace(0, 1, 5); h = g.uniform(.5, 1.7); b = g.normal(0, .35, 2); rd.append((np.stack([x + b[0] * t ** 2, y + b[1] * t ** 2, t * h - .1], -1), .014 * (1 - t * .8)))
    k.put(S.tubes('reeds', rd, 4), mat=k.flat((.030, .032, .024))); k.water(calm=.35, rough=.03, tint=(.004, .007, .006))
    k.area(k.at(SEAM[0], .3, 230), (0, 30, 3), (20, 60), 7e5, C, glossy=False); k.area((-30, 95, 38), (0, 25, 2), (20, 20), 2.2e4, C, glossy=False); k.sun((.5, .75, -.55), .35, (.6, .85, .78), .3); k.area((0, -8, 14), (0, 25, 4), (30, 14), 2600, (.5, .7, .7), glossy=False)
    for u, l, rz, q in ((-.03, 1.25, .5, 2), (1.03, -1.2, 2.4, 4)): x, y, _ = k.at(u, 0, 7); k.put(T[q], (x, y, 5.0), (0, l, rz), .22, k.flat((.012, .014, .013)), fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 34, (.60, 1., .82), 12, 2.4, (0, .30, 1, .85), .55)
    return std('mist', k, P, F, out, SEAM, (.020, .029, .027), (.115, .165, .145), light=[.29, .35], water=[.61, 1.], calm=(.0, .66, 1., 1.), extra=ex, thin=True, far=1500, mst=dict(tau=1 / 120., top=30, wide=.30, sk=.55, sheets=[(20, 1.1, .45, 10), (34, 1.8, .7, 16), (56, 3, .8, 28), (90, 5, .85, 45), (140, 9, .85, 70), (210, 15, .8, 110)]), ray=(.30, (.75, 1., .88), 240, .9, 60), gr=dict(exposure=1.75, k_bloom=.05, floor=(.60, 1., .38), sat=.9))
