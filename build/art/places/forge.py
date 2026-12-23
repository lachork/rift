"""Forge: a hall of bronze wheels taller than houses, turning by the light of a crack in the wall."""
import numpy as np, math
import stone as S
from noise import fbm, p2, smooth
from paint import seam
from finish import *
SEAM = (.415, .13, .515); C = (1., .60, .24)

def build(k):
    r = k.rng; k.camera(z=9, lens=23, hor=.60, vp=.5); k.world((.05, .04, .035), .12)
    k.card(np.ones((90, 160, 3), np.float32) * np.array([.010, .007, .006], np.float32), .5, .5, 900, 1.4, add=False)
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .41), 61, k=.06, core=1., light=(1., .62, .26), hot=(1., .95, .80)), SEAM[0], .32, 262, .2)
    br, dk = k.metal((.34, .205, .10), .40, .7), k.metal((.12, .095, .08), .5, .6); st = k.stone(tint=(.048, .043, .042), scale=.6, wet=.7, cracks=.6)
    gs = {(R, t): S.gear(f'g{R}', R, w, t, R, k.vox(R / 100.), sp) for R, w, t, sp in ((30, 5, 40, 8), (18, 4, 26, 6), (10, 3, 16, 5))}; G = lambda R: next(v for q, v in gs.items() if q[0] == R)
    for R, x, y, z, rz, a, m in ((30, -46, 74, 30, .42, .1, br), (18, -22, 92, 57, .25, .3, dk), (10, -37, 62, 5, .5, .2, dk), (30, 52, 80, 40, -.45, .5, br), (18, 41, 66, 4, -.5, .1, dk), (10, 30, 96, 66, -.2, .0, br), (30, -78, 150, 62, .2, .7, dk), (30, 88, 165, 20, -.2, .2, br), (18, -30, 210, 78, 0, .4, br), (18, 48, 215, 84, 0, .1, dk), (30, 14, 240, 112, 0, .9, br)):
        k.put(G(R), (x, y, z), (0, a, rz), mat=m); ax = S.tubes('ax', [(np.array([[0, -9, 0], [0, 0, 0], [0, 40, 0.]]), np.full(3, R * .07))], 20); k.put(ax, (x, y, z), (0, 0, rz), mat=dk)
    # the wall the crack is in, and the piers that carry the wheels
    def wall(x, y, z): return np.maximum(np.abs(y) - 8, np.where(np.abs(x + .0 - S.bend(z + 0, 130, 9) ) < 7 * np.clip(np.sin(np.pi * np.clip((z - 12) / 104, 0, 1)), 0, 1) ** .7, 6, -9))
    sx = k.at(SEAM[0], 0, 262)[0]; wl = S.carve('wall', (-150, -9, -4), (150, 9, 150), k.vox(1.), wall, 14, 5, .35, z=1.); k.put(wl, (sx, 275, 0), mat=st)
    W, D, H = 9., 10., 92.; mo = S.monolith('p', 221, W, D, H, k.vox(.24), (.45, 1.), 1.6, wear=1.); gm = k.stone(gold=(W, D, H, (.45, 1.), 1.6, 221), wet=1.2, tint=(.050, .046, .045))
    for y in (112, 168, 224):
        for s in (-1, 1): k.put(mo, (s * 34 + (s < 0) * -4, y, -2), (0, 0, s * .15), 1.05, gm)
        k.put(S.slab(f'b{y}', y, (92, 5, 6), k.vox(.35), 60), (0, y, 88), mat=st)
    ch = [S.chain(f'c{i}', n, 2.2, .24) for i, n in enumerate((22, 34, 28))]
    for i, (x, y, z, s) in enumerate(((-15, 46, 47, 1.), (-25, 62, 54, .9), (19, 44, 46, 1.), (25, 57, 52, 1.1), (-24, 40, 42, .9), (8, 104, 88, 1.3), (-34, 118, 90, 1.2), (30, 120, 92, 1.4), (13, 160, 98, 1.6))): k.put(ch[i % 3], (x, y, z), (r.normal(0, .03), r.normal(0, .03), i), s, dk)
    for a, b, h in (((-60, 86), (-33, 100), 24), ((60, 84), (22, 100), 20), ((70, 130), (30, 190), 46)): p = np.array([[*a, h], [*(np.add(a, b) / 2 + [0, 6]), h + 3], [*b, h - 4], [b[0], b[1] + 3, -2]], float); k.put(S.tubes('pi', [(p, np.full(4, 1.3)), (p + [0, 3.4, 1.5], np.full(4, .7))], 16), mat=dk)
    # molten metal in a channel, coming from the crack
    n = (500, 900); X, Y = S.grid((-70, 70), (6, 262), n); cx = sx * ((Y - 40) / 222).clip(0, 1) ** 1.3 - 3; d = np.abs(X - cx - np.sin(Y * .05) * 2.5); w = 2.4 + Y * .010; ed = smooth(w + .5, w, d); q = np.floor(X / 5.5) * 13.1 + np.floor(Y / 7.) * 7.7; gx, gy = np.abs((X / 5.5) % 1 - .5), np.abs((Y / 7.) % 1 - .5); Z = -ed * 1.6 + (np.sin(q * 12.9) * .5) * .16 - .35 * smooth(.462, .49, np.maximum(gx, gy)) + fbm(p2(X / 2, Y / 2, 1.), 4, 5) * .10
    me = S.from_arrays('fl', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)); S.attr(me, 'glow', smooth(w - .1, w - .8, d) * (.35 + .9 * smooth(-.3, .4, fbm(p2(X / 2.5, Y / 11, 1.), 5, 9))) * (.22 + .78 * smooth(30, 110, Y))); k.put(me, mat=k.stone(tint=(.040, .036, .036), scale=1., wet=.75, rough=.5, cracks=.4, glow=((1., .34, .06), 6., 0)))
    k.area((sx, 258, 58), (0, 60, 20), (8, 90), 9e5, C, glossy=False); k.area((-8, 128, 30), (-50, 70, 34), (20, 30), 5e4, C); k.area((12, 128, 40), (55, 75, 36), (20, 30), 2.6e4, (1., .66, .34)); k.area((0, 30, 90), (0, 100, 30), (60, 60), 3.2e4, (.40, .55, .85), glossy=False); k.area((0, -8, 26), (0, 60, 24), (50, 24), 7e3, (.55, .60, .80))
    for i, (x, y, z) in enumerate(((-24, 80, 2), (26, 92, 2))): k.point((x, y, z + 3), 6e3, C, 1.2)
    for u, q in ((.02, 0), (.975, 1)): x, y, _ = k.at(u, 0, 14); k.put(ch[q], (x, y, 19), (0, 0, q), .8, dk, fg=True); k.put(ch[2], (x + (1 - 2 * q) * 1.5, y + 2, 21), (0, .03, 1), .7, dk, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 150, (1., .55, .16), 15, .9, (0, .1, .62, .95), 3., 6)
    return std('forge', k, P, F, out, SEAM, (.013, .011, .012), (.185, .098, .038), water=None, calm=(.0, .66, 1., 1.), extra=ex, far=850, mst=dict(tau=1 / 260., top=120, wide=.30, sk=.2, sheets=[(70, 6, .4, 30), (120, 14, .5, 50), (190, 30, .55, 90)]), ray=(.75, (1., .70, .36), 258, .95, 90), gr=dict(exposure=1.3, k_bloom=.05, floor=(.60, 1., .42)))
