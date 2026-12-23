"""Dawn: the first gold on a citadel of tall white stones, standing out of a sea of cloud."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.265, .10, .545); C = (1., .80, .50)

def build(k):
    r = k.rng; big = k.w > 1900; k.camera(z=150, lens=26, hor=.60, vp=.5); k.world((.30, .40, .62), .55)
    k.sky(SEAM, light=C, seed=152, cover=.45, lit=3.4, star=.15, ch=1.6, d=40000, low=(.46, .29, .17), high=(.022, .085, .26), scale=.9)
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .47), 71, k=.055, core=.95, light=(1., .82, .52), hot=(1., .98, .90)), SEAM[0], .32, 9000, .2)
    n = (1300, 1100); X, Y = S.grid((-1, 1), (0, 1), n); Y = 130 + 14000 * Y ** 2.2; X = X * (190 + Y * .95); Z = (S.billow(X, Y, 620, 5) * 110 + S.billow(X, Y, 210, 9) * 32) * smooth(60, 900, Y) - 130 + fbm(p2(X / 45, Y / 45, 1.), 5, 8) * 7
    k.put(S.from_arrays('cl', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=k.flat((.62, .60, .62), 1.))
    W, D, H = 7., 7., 74.; ms = [S.monolith(f's{j}', 241 + j, W, D, H, k.vox(.22), (.40, 1.), 1.5, wear=.45) for j in range(3)]; gm = [k.stone(gold=(W, D, H, (.40, 1.), 1.5, 241 + j), wet=-9999, tint=(.52, .49, .45), rough=.6, cracks=.35, bump=.6) for j in range(3)]; tm = k.stone(tint=(.44, .42, .39), scale=.35, wet=-9999, cracks=.4, bump=.7)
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
    k.sun((.72, .50, -.24), 6.5, (1., .82, .56), .03); k.sun((-.2, .5, -.8), 1.3, (.50, .66, 1.), .6); k.area(k.at(SEAM[0], .3, 5000), (0, 300, 150), (120, 1800), 2.6e8, C, glossy=False)
    rk = [S.rock(f'f{i}', 300 + i, (4, 3, 2.6), k.vox(.06), cuts=22) for i in range(2)]
    for i, (u, s) in enumerate([(-.02, 1.5), (1.02, 1.6)]): k.put(rk[i], k.at(u, .97, 20), (0, 0, i * 2.2), s, k.stone(tint=(.06, .058, .062), scale=.8, wet=-9999), fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 60, (1., .86, .55), 18, 1.2, (0, .1, 1, .9), .5)
    # the sky is coloured here: white-gold round the seam, pale blue away from it; the clouds keep their shapes and lose their brown
    x, y = frame(k); sk = P['z'] > 20000; L = lum(P['rgb']); sm_ = sk & (lum(P['emit']) > 1.6); r_ = np.hypot(x - SEAM[0], (y - np.clip(y, SEAM[1], SEAM[2])) * .5625); w_ = np.exp(-(r_ / .20) ** 1.25)[..., None]; up = smooth(.62, .0, y)[..., None]
    tone = np.clip(L / .22, 0, 6) ** .62; blue = np.array([.135, .235, .400]) * (1 - up) + np.array([.050, .115, .270]) * up; gold = np.array([1.05, .80, .47]); pink = np.array([.10, .035, .02]) * np.exp(-((y - .50) / .10) ** 2)[..., None]
    new = tone[..., None] * (blue + pink) * (1 - w_) + tone[..., None] * gold * .62 * w_; P = {**P, 'rgb': np.where((sk & ~sm_)[..., None], new, P['rgb'])}
    return std('dawn', k, P, F, out, SEAM, (.075, .125, .215), (.58, .42, .21), water=None, calm=(.0, .66, 1., 1.), extra=ex, far=20000, mst=dict(tau=1 / 4600., top=220, wide=.26, sk=.25, sheets=[(300, 26, .5, 200), (700, 48, .75, 420), (1500, 80, .8, 800), (3000, 130, .85, 1600), (6000, 210, .85, 3200)]), ray=(.18, (1., .88, .62), 7000), gr=dict(exposure=.88, sat=1.3, k_bloom=.05, floor=(.55, .95, .20), vig=.35))
