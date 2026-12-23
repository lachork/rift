"""Dawn: the first gold on a citadel of tall white stones, standing out of a sea of cloud."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.265, .10, .545); C = (1., .84, .56)

def build(k):
    r = k.rng; big = k.w > 1900; k.camera(z=150, lens=26, hor=.60, vp=.5); k.world((.12, .13, .19), .30)
    k.sky(SEAM, light=C, seed=152, cover=.45, lit=1.9, star=.5, ch=1.6, d=40000, low=(.170, .090, .058), high=(.012, .021, .052), scale=.9)
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .47), 71, k=.055, core=.95, light=(1., .82, .52), hot=(1., .98, .90)), SEAM[0], .32, 9000, .2)
    n = (1100, 900); X, Y = S.grid((-1, 1), (0, 1), n); Y = 130 + 14000 * Y ** 2.2; X = X * (190 + Y * .95); Z = (fbm(p2(X / 700, Y / 700, 1.), 6, 5) * 120 + ridged(p2(X / 300, Y / 300, 1.), 6, 7) * 90) * smooth(100, 900, Y) - 90 + fbm(p2(X / 70, Y / 70, 1.), 5, 8) * 16
    k.put(S.from_arrays('cl', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=k.flat((.24, .24, .30), 1.))
    W, D, H = 7., 7., 74.; ms = [S.monolith(f's{j}', 241 + j, W, D, H, k.vox(.22), (.40, 1.), 1.5, wear=.45) for j in range(3)]; gm = [k.stone(gold=(W, D, H, (.40, 1.), 1.5, 241 + j), wet=-9999, tint=(.30, .28, .265), rough=.6, cracks=.35, bump=.6) for j in range(3)]; tm = k.stone(tint=(.26, .245, .235), scale=.35, wet=-9999, cracks=.4, bump=.7)
    def hill(x, y, z): h = np.clip((z + 70) / 120, 0, 1); return (np.hypot(x, y) - 62 * (1 - h) ** .8 - 10 - 7 * np.floor(h * 9) % 2) * .7
    hl = [S.carve(f'h{i}', (-86, -86, -72), (86, 86, 58), k.vox(.9), hill, 26, 10 + i, .8, z=.4, whole=True) for i in range(2)]
    # terraces: courses of cut stone stepping up the crag, a crown of spires on top
    def drum(R, h): return S.carve(f'd{R}', (-R - 3, -R - 3, -h), (R + 3, R + 3, h), k.vox(.5), lambda x, y, z: np.maximum(np.hypot(x, y) - R + .5 * (np.abs((z / h * 3) % 1 - .5) < .08) + .8 * (np.abs((np.arctan2(y, x) * 9 / 3.1416) % 1 - .5) < .05), np.abs(z) - h * .9), 4, int(R), .10)
    dr = [drum(44, 9), drum(33, 9), drum(22, 8)]
    def citadel(x, y, z, s, sd, tall):
        g = np.random.default_rng(sd); k.put(hl[sd % 2], (x, y, z - 30 * s), (0, 0, sd), s, tm); t = z
        for j, d in enumerate(dr): t = z + (4 + j * 15) * s; k.put(d, (x + g.normal(0, 2) * s, y, t), (0, 0, g.uniform(0, 6)), s, tm)
        for j in range(16):
            lv = min(2, j // 6); R = (40, 28, 12)[lv] * s; a = g.uniform(0, 6.28) if lv else j / 6 * 6.28 + g.normal(0, .15); q = s * g.uniform(.45, .8) * (1, 1.05, 1.5)[lv] * tall; k.put(ms[j % 3], (x + R * math.cos(a), y + R * math.sin(a), z + (12 + lv * 15) * s), (0, 0, a), (q * .72, q * .72, q), gm[j % 3])
        k.put(ms[0], (x, y, z + 40 * s), (0, 0, .2), (1.2 * s, 1.2 * s, 1.75 * s * tall), gm[0])
    for u, v, d, s, sd, tl in ((.045, .60, 330, 1.02, 1, 1.), (.955, .63, 370, 1.05, 2, 1.05), (.135, .625, 900, 1.25, 3, 1.), (.875, .64, 1050, 1.2, 4, .9), (.42, .625, 2100, 1.5, 5, 1.), (.70, .63, 3000, 1.6, 6, .9), (.56, .62, 4300, 1.8, 7, 1.)): citadel(*k.at(u, v, d), s, sd, tl)
    # a long bridge from one side towards the light
    x0, y0, z0 = k.at(.10, .60, 420)
    pr = S.monolith('pier', 251, 6, 8, 60, k.vox(.3), None, 1., wear=.5, plinth=False)
    for i in range(15): x = x0 + 20 + i * 13; y = y0 + 40 + i * 62; k.put(pr, (x, y, z0 - 134), (0, 0, .25), (.95, .95, 2.4), tm); k.put(S.slab(f'br{i}', 5 + i, (8, 64, 3.2), .5, 14) if i < 3 else bridge, (x + 6, y + 31, z0 + 9), (0, 0, -.205), 1, tm); bridge = S.slab('br', 9, (8, 64, 3.2), .5, 14) if i == 0 else bridge
    k.sun((.72, .50, -.24), 2.8, (1., .78, .50), .03); k.sun((-.2, .5, -.8), .42, (.50, .62, 1.), .6); k.area(k.at(SEAM[0], .3, 5000), (0, 300, 150), (120, 1800), 2.6e8, C, glossy=False)
    rk = [S.rock(f'f{i}', 300 + i, (4, 3, 2.6), k.vox(.06), cuts=22) for i in range(2)]
    for i, (u, s) in enumerate([(-.02, 1.5), (1.02, 1.6)]): k.put(rk[i], k.at(u, .97, 20), (0, 0, i * 2.2), s, k.stone(tint=(.06, .058, .062), scale=.8, wet=-9999), fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 60, (1., .86, .55), 18, 1.2, (0, .1, 1, .9), .5)
    return std('dawn', k, P, F, out, SEAM, (.044, .046, .066), (.24, .165, .085), water=None, calm=(.0, .66, 1., 1.), extra=ex, far=20000, mst=dict(tau=1 / 4600., top=220, wide=.34, sk=.35, sheets=[(300, 12, .4, 200), (700, 26, .6, 420), (1500, 50, .7, 800), (3000, 90, .75, 1600), (6000, 170, .75, 3200)]), ray=(.18, (1., .88, .62), 7000), gr=dict(exposure=1.05, sat=1.35, k_bloom=.05, floor=(.56, .95, .24)))
