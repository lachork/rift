"""The War Table: a night valley from high above, stepped like a carved map, its rivers and roads alight."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.44, -.02, .115); GR = (.20, 1., .52); STEP = 46.

def net():
    """Water comes from the seam's foot and parts like a root; roads cross it."""
    g = np.random.default_rng(6); R = []
    def go(p, a, n, st, w, home):  # it wanders, but always comes back to its heading
        P = [np.array(p, float)]; da = 0
        for i in range(n): da = da * .72 + g.normal(0, .30); a += da * .55 - (a - home) * .16; P.append(P[-1] + np.array([math.cos(a), math.sin(a)]) * st)
        P = np.array(P); u = np.linspace(0, len(P) - 1, len(P) * 4); from scipy.interpolate import CubicSpline; R.append((CubicSpline(np.arange(len(P)), P)(u), w)); return P
    def run(P, w): P = np.array(P, float); u = np.linspace(0, len(P) - 1, len(P) * 14); from scipy.interpolate import CubicSpline; c = CubicSpline(np.arange(len(P)), P)(u); c[:, 0] += np.sin(u * 5.1) * 45 + np.sin(u * 11.7 + 1) * 18; R.append((c, w))
    run([(-500, 10500), (-250, 9000), (-620, 7600), (-60, 6400), (-420, 5200), (260, 4250), (-280, 3400), (60, 2700), (640, 2150), (420, 1600), (760, 1200), (700, 850)], 1.)  # the long one, from the seam to your feet
    run([(3900, 6900), (3000, 6300), (2500, 5400), (1500, 5000), (900, 4500), (260, 4250)], .62); run([(-3600, 5400), (-2700, 5100), (-2100, 4300), (-1300, 4000), (-900, 3500), (-280, 3400)], .62); run([(2300, 2900), (1800, 2700), (1450, 2250), (1000, 2350), (640, 2150)], .5); run([(-2300, 8300), (-1600, 7500), (-1100, 7700), (-620, 7600)], .5); return R

def build(k):
    r = k.rng; k.camera(z=1050, lens=26, hor=.125, vp=.5); k.world((.03, .055, .05), .14)
    k.sky(SEAM, light=(.62, 1., .80), seed=41, cover=.8, lit=1.6, star=1., mid=.2, d=50000, low=(.012, .030, .028), high=(.003, .008, .010))
    k.card(seam(int(k.w * .12), int(k.w * .5625 * .22), 14, k=.05, core=.8, light=(.7, 1., .85)), SEAM[0], .03, 15000, .12)
    n = (1900, 1900) if k.w > 1900 else (1150, 1150); X, Y = S.grid((-1, 1), (0, 1), n); Y = 900 + 12500 * Y ** 1.6; X = X * (900 + Y * .82)
    dr = np.full(X.shape, 1e9, np.float32); gl = np.zeros(X.shape, np.float32); N = net()
    for p, w in N: d = S.path_dist(X, Y, p); dr = np.minimum(dr, d); W = (17 + Y * .0055) * w; gl = np.maximum(gl, np.exp(-(d / W) ** 4) * (.5 + .5 * w) * (.45 + .9 * ridged(p2(X / 45, Y / 160, 3.), 4, 55)) + .07 * np.exp(-d / (W * 3.4)))
    base = 620 * smooth(30, 1500, dr) * (.35 + 1.1 * ridged(p2(X / 1700, Y / 1700, 1.), 5, 8, .42)) + 60 * fbm(p2(X / 500, Y / 500, 4.), 4, 9) * smooth(20, 260, dr)
    rim = smooth(1500, 4200, np.abs(X - 100) - Y * .06) + smooth(7200, 11000, Y); base = base + rim * 1500 * ridged(p2(X / 2600, Y / 2600, 6.), 7, 19); base = np.maximum(base, 2)
    f = base / STEP; i_ = np.floor(f); t = f - i_; Z = STEP * (i_ + smooth(.42, .98, t)); Z = Z * .25 + base * .75; fade = smooth(900, 1500, base); Z = Z * (1 - fade) + base * fade; Z = Z + fbm(p2(X / 60, Y / 60, 2.), 5, 23) * 5
    road = np.zeros(X.shape, np.float32); hubs = [(-900, 2500), (430, 3150), (1300, 3000), (-1650, 4650), (900, 5300), (-1100, 5900), (2300, 4300), (-200, 1750), (700, 7000)]
    for a, b in ((3, 0), (0, 7), (7, 1), (1, 4), (4, 8), (4, 6)):
        A, B = np.array(hubs[a], float), np.array(hubs[b], float); u = np.linspace(0, 1, 24)[:, None]; m = np.array([-(B - A)[1], (B - A)[0]]) * .13 * r.normal(0, 1); P = A + (B - A) * u + np.sin(u * 3.1416) * m + np.stack([np.sin(u[:, 0] * 17), np.cos(u[:, 0] * 13)], -1) * 26
        d = S.path_dist(X, Y, P); road = np.maximum(road, .62 * np.exp(-(d / (3.4 + Y * .0013)) ** 2) + .10 * np.exp(-d / (16 + Y * .006)))
    for hx, hy in [hubs[q] for q in (0, 1, 3, 4, 6, 7, 8)]: d = np.hypot(X - hx, Y - hy); Q = 6 + Y * .0018; road = np.maximum(road, np.maximum(.8 * np.exp(-((d - 66) / (Q * .6)) ** 2), .55 * np.exp(-d / 60)))
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n[0] * n[1]).reshape(n); me = S.from_arrays('land', v, np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4))
    S.attr(me, 'glow', np.maximum(gl, road * .8)); S.attr(me, 'hue', road > gl)
    k.put(me, mat=k.stone(tint=(.030, .044, .040), scale=.012, cracks=.3, wet=-999, rough=.8, dust=(.040, .085, .060, .85), glow=((.06, .85, .42), 1.5, 0, (1., .60, .20))))
    s = r.integers(0, X.size, 420000 if k.w > 1900 else 200000); q = v[s]; sl = np.gradient(Z)[0].ravel()[s]; ok = (fbm(q * [.0013, .0013, 0], 4, 66) > .0) & (dr.ravel()[s] > 60) & (road.ravel()[s] < .05) & (q[:, 2] < 900) & (np.abs(sl) < 7); k.put(S.firs(q[ok], 17, 4), mat=k.flat((.012, .034, .024)))
    from kit import Nodes; import bpy; beam = bpy.data.materials.new('beam'); t = Nodes(beam); t.l(t.n('ShaderNodeAddShader', _0=t.n('ShaderNodeEmission', Color=(1., .66, .28, 1), Strength=t.m('MULTIPLY', t.n('ShaderNodeAttribute', attribute_name='glow').outputs['Fac'], 1.1)).outputs[0], _1=t.n('ShaderNodeBsdfTransparent').outputs[0]).outputs[0], t.out.inputs[0])
    W, D, H = 9., 9., 60.; sp = (.35, 1.); mo = S.monolith('m', 81, W, D, H, k.vox(.3), sp, 1.5)
    for hx, hy in [hubs[q] for q in (0, 1, 3, 4, 6, 7, 8)]: j = np.argmin(np.hypot(X - hx, Y - hy)); z = Z.ravel()[j]; k.put(mo, (hx, hy, z - 4), (0, 0, r.uniform(-.4, .4)), 3.2, k.stone(gold=(W, D, H, sp, 1.5, 81), scale=2., wet=-9999)); k.point((hx, hy - 60, z + 60), 1.1e6, (1., .62, .25), 6); b_ = np.linspace(0, 1, 24); V = np.concatenate([np.stack([hx + sd * (5 + hy * .0012) * (1 - b_) ** .5, hy + b_ * 0 - 20, z + 150 + b_ * (260 + hy * .02)], -1) for sd in (-1, 1)]); f_ = np.arange(23); bm = S.attr(S.from_arrays('beam', V, np.stack([f_, f_ + 24, f_ + 25, f_ + 1], -1)), 'glow', np.tile((1 - b_) ** 2, 2)); k.put(bm, mat=beam)
    k.sun((.25, -.80, -.42), 1.5, (.66, 1., .84), .05); k.sun((-.6, .3, -.6), .16, (.45, .7, .75), .4)
    rk = [S.rock(f'f{i}', 250 + i, (9, 7, 6), k.vox(.13), cuts=20) for i in range(2)]; st = k.stone(tint=(.03, .042, .040), scale=.5, wet=-9999)
    for i, (u, vv, s) in enumerate([(-.03, .98, 1.6), (1.03, 1., 1.7)]): k.put(rk[i], k.at(u, vv, 50), (0, 0, i * 2.2), s, st, fg=True)

def finish(k, P, F, out):
    return std('game', k, P, F, out, SEAM, (.006, .016, .015), (.055, .17, .115), light=[.44, .06], water=None, calm=(.0, .62, 1., 1.), far=20000,
        mst=dict(tau=1 / 9000., top=1200, wide=.30, sk=.3, sheets=[(6000, 260, .5, 1700), (8500, 420, .75, 2600), (12000, 900, .8, 4000)]), ray=(.14, (.7, 1., .85), 8000), gr=dict(exposure=1.3, k_bloom=.05, floor=(.42, .98, .42), vig=.55))
