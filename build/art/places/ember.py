"""Ember: black columns of cooled lava, a split mountain, and the crust of a lake that never went cold."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, cells, p2, smooth
from paint import seam
from finish import *
SEAM = (.30, .08, .42); C = (1., .40, .11)

def build(k):
    r = k.rng; k.camera(z=9, lens=24, hor=.565, vp=.5); k.world((.06, .035, .03), .10)
    k.sky(SEAM, light=C, seed=63, cover=.6, lit=3.2, star=.25, ch=1.7, scale=1.25, low=(.030, .014, .012), high=(.007, .004, .006))
    k.card(seam(int(k.w * .24), int(k.w * .5625 * .36), 5, k=.09, core=1.15, light=(1., .45, .14), hot=(1., .90, .70)), SEAM[0], .25, 2600, .24)
    n = (900, 500); X, Y = S.grid((-3600, 3600), (1500, 5200), n); cx = k.at(SEAM[0], 0, 2750)[0]; R = np.hypot(X - cx, (Y - 3000) * 1.1); Z = 780 * np.exp(-np.maximum(R - 170, 0) / 560) * (1 - .42 * np.exp(-(R / 190) ** 4)) - 260 * np.exp(-((X - cx) / 70) ** 2) * (Y < 3100)
    Z = Z * (1 + .35 * (ridged(p2(X / 420, Y / 420, 1.), 6, 3) - .4)) + 330 * ridged(p2(X / 900, Y / 900, 3.), 7, 5) * smooth(600, 2300, R) + 30 * fbm(p2(X / 90, Y / 90, 0.), 5, 6) - 30
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n[0] * n[1]).reshape(n); me = S.from_arrays('m', v, np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)); an = np.arctan2(Y - 3000, X - cx)
    S.attr(me, 'glow', smooth(.86, .97, ridged(np.stack([an * 3.2 + fbm(p2(X / 200, Y / 200, 2.), 4, 8) * .8, R / 1500, X * 0], -1), 4, 9, .35)) * np.exp(-np.maximum(R - 120, 0) / 420)); k.put(me, mat=k.stone(tint=(.05, .042, .042), scale=.02, wet=0, cracks=.3, glow=((1., .24, .03), 6., 0)))
    # the crust: dark plates, light in the seams between them, dying out towards you
    n = (1500, 2400) if k.w > 1900 else (900, 1700); X, Y = S.grid((-1, 1), (0, 1), n); Y = 9 + 1700 * Y ** 2.9; X = X * (14 + Y * .95) + 0; s_ = 13.; P_ = p2(X / s_, Y / s_, 5.); P_ = P_ + np.stack([fbm(P_ * .9, 4, 2), fbm(P_ * .9 + 7, 4, 3), P_[..., 0] * 0], -1) * .8; a, b = cells(P_, 14); e = b - a
    Z = smooth(0, .16, e) * .8 - .8 + fbm(p2(X / 7, Y / 7, 1.), 5, 4) * .5 + fbm(p2(X / 1.4, Y / 1.4, 1.), 4, 9) * .10; me = S.from_arrays('crust', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4))
    S.attr(me, 'glow', smooth(.085, .0, e) * smooth(-.25, .35, fbm(p2(X / 60, Y / 60, 2.), 4, 6)) * (.25 + .75 * smooth(30, 160, Y))); cr = k.put(me, mat=k.stone(tint=(.030, .027, .028), scale=.5, wet=0, rough=.55, cracks=.4, glow=((1., .22, .03), 5., 0))); cr.cycles.shadow_terminator_offset = .5; cr.cycles.shadow_terminator_geometry_offset = .5
    # organ walls on both sides, with fire running down them
    def L(x, y): return 74 * smooth(-44, -92, x + (y - 60) * -.18) * (1 + .3 * fbm(np.array([x * .04, y * .04, 1.]), 3, 5)) - 2.9 + 10 * smooth(-30, -60, x)
    bm = k.stone(tint=(.040, .037, .040), scale=.7, wet=0, rough=.5, cracks=.6); w = S.basalt('w', (-150, -24), (40, 150), 2.3, L, 4); k.put(w, (-20, 0, 0), mat=bm); k.put(w, (24, 6, 0), (0, 0, 0), (-.94, 1.05, 1.08), bm)
    fl = k.stone(tint=(.03, .02, .02), wet=0, glow=((1., .22, .03), 4.5, 0))
    for sd_, y, h, q in ((-1, 74, 52, 1.0), (-1, 104, 66, 1.6), (1, 98, 64, 1.5), (1, 72, 46, .9)):
        def edge(z): c = np.clip(z / 74, 0, 1); a_ = -44 - 48 * (.5 - np.sin(np.arcsin(1 - 2 * c) / 3)) + (y - 60) * .18; return a_ - 20 + 3.2 if sd_ < 0 else -.94 * a_ + 24 - 3.2
        def ledge(z): e_ = edge(z) / 3.24; q_ = np.floor(e_); return (q_ + smooth(.72, .98, e_ - q_)) * 3.24  # it drops from ledge to ledge
        x = float(edge(8.))
        # a sheet that splits and joins, skinned with dark crust that tears as it runs
        m_, u_ = np.meshgrid(np.linspace(0, 1, 420), np.linspace(-1, 1, 110), indexing='ij'); z = h * m_; w_ = q * (2.6 - 1.2 * m_) * (1 + .55 * fbm(p2(z * .16, z * 0 + x), 4, 21)); wob = fbm(p2(z * .07, z * 0 + y), 3, 22) * 3.2; fl_ = u_ * w_
        X_ = edge(z) - sd_ * 1.0 + wob + fl_ + fbm(p2(fl_ * .8, z * .30, x), 4, 23) * .7; Y_ = y - 6 * (1 - m_) ** 2 - 3.4 - 1.5 * np.sqrt(np.clip(1 - u_ ** 2, 0, 1)) + ridged(p2(fl_ * .9, z * .16, x), 4, 24) * 1.1
        cr_ = fbm(p2(fl_ * 1.1 + fbm(p2(fl_ * .5, z * .12, 3.), 3, 25) * 1.6, z * .17, x), 6, 26, .6); g_ = smooth(-.06, .30, cr_) * smooth(1., .82, np.abs(u_)) * (.35 + .9 * ridged(p2(fl_ * 1.6, z * .10, x), 3, 27)) + .02
        n_ = np.arange(420 * 110).reshape(420, 110); me = S.from_arrays('fall', np.stack([X_, Y_, z], -1).reshape(-1, 3), np.stack([n_[:-1, :-1], n_[1:, :-1], n_[1:, 1:], n_[:-1, 1:]], -1).reshape(-1, 4)); S.attr(me, 'glow', g_); k.put(me, mat=fl)
        k.point((x * .95, y - 13, 9), 1.8e4, C, 2)
    # horns of old rock, curling in over the lake
    def horn(x, y, z): t = np.clip(z / 128, 0, 1.05); return (np.hypot(x - 46 * t ** 2.1 + 9 * np.sin(t * 5), (y + 6 * np.sin(t * 4)) * .8) - 21 * np.clip(1 - t, 0, 1) ** .62) * .72
    hn = S.carve('horn', (-34, -34, -6), (72, 34, 134), k.vox(.6), horn, 13, 17, .55, z=.45); hs_ = k.stone(tint=(.046, .040, .042), scale=.6, wet=0, rough=.6, cracks=.8)
    k.put(hn, (-122, 176, -3), (0, 0, .2), 1.0, hs_); k.put(hn, (-168, 330, -3), (0, 0, -.2), 1.35, hs_); k.put(hn, (178, 300, -3), (0, 0, 3.3), 1.25, hs_)
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 131, W, D, H, k.vox(.25), (.35, 1.), 1.5, wear=1.4)
    for x, y, s, l in ((-33, 210, 1., .12), (30, 330, 1.1, -.1), (-96, 420, 1.5, -.05), (120, 520, 1.6, .06)): k.put(mo, (x, y, -4), (.05, l, r.uniform(-.4, .4)), s, k.stone(gold=(W, D, H, (.35, 1.), 1.5, 131), wet=0))
    k.area(k.at(SEAM[0], .25, 1500), (0, 100, 20), (60, 500), 3.2e7, (1., .55, .25), glossy=False); k.area((-60, 230, 70), (0, 90, 10), (60, 60), 9e4, C, glossy=False); k.sun((.4, .8, -.5), .18, (.8, .6, .7), .6)
    rk = S.basalt('f', (-7, 7), (-5, 5), .9, lambda x, y: 3.5 - .055 * (x * x + y * y), 9, -8)
    for u, s in ((-.02, 1.15), (1.02, 1.25)): x, y, _ = k.at(u, 0, 19); k.put(rk, (x, y, 1.2), (0, 0, u * 2), s, bm, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 170, (1., .36, .07), 5, 1.0, (0, 0, 1, .98), 3.2, 5)
    return std('ember', k, P, F, out, SEAM, (.018, .010, .010), (.26, .085, .022), water=None, calm=(.0, .60, 1., 1.), extra=ex, mst=dict(tau=1 / 1100., top=80, wide=.26, sk=.3, sheets=[(120, 7, .5, 50), (240, 16, .7, 90), (480, 40, .75, 200), (1100, 110, .75, 500)]), ray=(.22, (1., .6, .35), 1800), gr=dict(exposure=1.3, k_bloom=.055, floor=(.58, 1., .42)))
