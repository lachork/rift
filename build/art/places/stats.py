"""The Archive: a mirror sea under turning stars, and a ring of standing lights as uneven as a year of games."""
import numpy as np, math
import stone as S
from paint import seam
from finish import *
SEAM = (.5, .13, .548); IN = (.60, .64, 1.)

def build(k):
    r = k.rng; k.camera(z=27, lens=22, hor=.555, vp=.5); k.world((.035, .038, .085), .14)
    k.sky(SEAM, light=IN, seed=52, cover=.10, lit=.9, star=.12, pole=(.5, .16, 1.5), low=(.014, .014, .044), high=(.0025, .0025, .011), nebula=((.022, .012, .055), (.008, .014, .046)))
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .46), 17, k=.045, core=.55, light=(.72, .76, 1.)), .5, .336, 1500, .2)
    W, D, H = 7., 7., 46.; sp = (.10, .96); gp = 1.3; ms = [S.monolith(f'c{j}', 101 + j, W, D, H, k.vox(.18), sp, gp, wear=.8) for j in range(3)]; bl = S.monolith('b', 111, W, D, H, k.vox(.2), sp, gp, broken=.55, part='low'); li = k.emit((.62, .66, 1.), 5.5)
    N = 27; cy = 235.; Rx, Ry = 150., 165.
    for i in range(N):
        a = 2 * np.pi * (i + .5 + r.normal(0, .20)) / N; o_ = r.choice([1., 1., 1.09, 1.30, .90]); x, y = Rx * o_ * np.cos(a), cy + Ry * o_ * np.sin(a); w_ = r.choice([.7, .9, 1., 1.25])
        if y < 118 and abs(x) < 70: continue  # the ring stands open towards you
        h = .62 + .42 * np.sin(a * 2 + .6) * np.sin(a * 3 + 1.) + .30 * (r.random() - .3) + .45 * smooth(cy, cy + Ry, y); rz = (a - np.pi / 2 if a < np.pi * 1.5 else a - 2.5 * np.pi) * .42; b = i in (4, 19, 27)
        h = h * r.choice([.45, .75, 1., 1.2, 1.55]); sc = (1.6 * w_, 1.5 * w_, 1.25 * max(.30, h) * 1.25); k.put(bl if b else ms[i % 3], (x, y, -.5), (r.normal(0, .015), r.normal(0, .015), rz), sc, k.stone(gold=(W, D, H, sp, gp, 111 if b else 101 + i % 3), wet=3.))
        hh = H * sc[2] * (.5 if b else .93); z = np.linspace(H * .14 * sc[2], hh, 22); g_ = gp * .5 * 1.6 * w_ * np.clip((z / sc[2] / H - sp[0]) / (sp[1] - sp[0]), .04, 1) ** .7 * .5; bx = S.bend(z / sc[2], H, W * .1) * 1.6 * w_; c, s = np.cos(rz), np.sin(rz)
        V = np.concatenate([np.stack([(bx + q * g_) * c, (bx + q * g_) * s, z], -1) for q in (-1, 1)]); f = np.arange(21); k.put(S.from_arrays('l', V, np.stack([f, f + 22, f + 23, f + 1], -1)), (x, y, -.5), mat=li)
        k.point((x * .90, cy + (y - cy) * .90, hh * .5), 5.5e3, IN, 1.5)
    # what the ring looks at: rings on the water where something fell in
    sl = [S.slab(f's{i}', 190 + i, (7, 2.6, .8), k.vox(.09)) for i in range(4)]; sm = k.stone(tint=(.030, .032, .050), scale=1., wet=1.)
    for q, (R, n) in enumerate(((58, 40), (92, 66))):
        for i in range(n):
            if r.random() < .16: continue
            a = 6.2832 * i / n; k.put(sl[i % 4], (R * np.cos(a), cy + R * np.sin(a), -.15), (0, 0, a + 1.5708), 1.15, sm)
    y = 20.
    while y < cy - 95: k.put(sl[int(y) % 4], (r.normal(0, .3), y, -.2), (0, 0, r.normal(0, .06)), .8, sm); y += r.uniform(3.6, 4.4)
    k.water(calm=.35, rough=.015, tint=(.004, .005, .016))
    k.area((0, 700, 130), (0, 200, 20), (10, 200), 2.4e6, IN, glossy=False); k.sun((.3, .85, -.45), .7, (.45, .48, 1.), .6)
    rk = [S.rock(f'f{i}', 260 + i, (3.4, 2.6, 2.2), k.vox(.05), cuts=20) for i in range(2)]
    for i, (u, s) in enumerate([(-.02, 1.7), (1.03, 1.6)]): x, y, _ = k.at(u, 0, 21); k.put(rk[i], (x, y, .1), (0, 0, i * 2.2), s, sm, fg=True)

def finish(k, P, F, out):
    return std('stats', k, P, F, out, SEAM, (.010, .010, .026), (.045, .047, .14), light=[.5, .37], water=[.57, 1.], calm=(.0, .68, 1., 1.),
        mst=dict(tau=1 / 900., top=40, wide=.24, sk=.2, sheets=[(150, 4, .5, 60), (260, 7, .6, 90), (420, 14, .7, 160), (900, 40, .7, 400)]), ray=(.16, (.7, .74, 1.), 1000), gr=dict(exposure=1.3, k_bloom=.06, floor=(.62, 1., .45)))
