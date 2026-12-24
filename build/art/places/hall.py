"""The Gallery: an avenue of cloven stones in black water, the seam burning at its end."""
import numpy as np, math
import stone as S
from paint import sky, seam
from finish import *
SEAM = (.585, .045, .485)

def build(k):
    r = k.rng; k.camera(z=5.5, lens=21, hor=.535, vp=.58); q = max(1, int(2560 / k.w * .7))
    k.world((.03, .05, .09), .10)
    # sky and seam
    k.sky(SEAM, light=(.42, .92, 1.), seed=3, cover=.75, lit=2.0, star=1.5, ch=2.2)
    sm = seam(int(k.w * .42), int(k.w * .5625 * .49), 3, k=.10, core=1.7); D = 620.
    k.card(sm, SEAM[0], .268, D, .42)
    # the stones
    gap = 2.4; sp = (.40, 1.); W, Dp = 9., 12.; ms = []
    for i, H in enumerate((56, 50, 66, 60)): ms.append((S.monolith(f'm{i}', 10 + i, W, Dp, H, k.vox(.2), sp, gap), H, k.stone(gold=(W, Dp, H, sp, gap, 10 + i), wet=3.)))
    H = 62; bm = k.stone(gold=(W, Dp, H, sp, gap, 31), wet=3.); lowm = S.monolith('low', 31, W, Dp, H, k.vox(.2), sp, gap, broken=.60, part='low', wear=1.3); topm = S.monolith('top', 31, W, Dp, H, k.vox(.2), sp, gap, broken=.60, part='top', wear=1.3, plinth=False)
    y = 44.; i = 0; X = 25.
    while y < 500:
        for sd in (-1, 1):
            j = i * 2 + (sd > 0); x = sd * (X + r.normal(0, 1.2) + i * .8); rz = r.normal(0, .035) - sd * .10; ln = r.normal(0, .012)
            if j in (2, 7, 12): k.put(lowm, (x, y, -.4), (0, 0, rz), mat=bm); k.put(topm, (x + sd * 1.2, y + .5, 5.5 + r.uniform(0, 3)), (.03, sd * .07, rz + .08), mat=bm)
            elif j in (5, 14): k.put(lowm, (x, y, -.4), (0, sd * .03, rz + 3.14), mat=bm)
            else: me, H, mt = ms[(j * 7 + i) % 4]; k.put(me, (x, y, -.4), (ln, r.normal(0, .012), rz + (3.14159 if r.random() < .5 else 0)), (1, 1, r.uniform(.92, 1.08)), mt)
        y += 44 + i * 2.; i += 1
    for sd, H_, a in ((-1, 4.6, .07), (1, 3.9, -.05)): me, H, mt = ms[2 if sd < 0 else 0]; k.put(me, (4 + sd * 80, 575, -8), (0, a, sd * .3), H_, k.stone(gold=(W, Dp, H, sp, gap, 12 if sd < 0 else 10), scale=2.5, wet=3.))  # the two great ones that hold the way open
    # debris that never fell
    rocks = [S.rock(f'r{i}', 50 + i, (1, r.uniform(.6, 1), r.uniform(.5, 1.1)), cuts=14) for i in range(6)]; st = k.stone(tint=(.045, .055, .072), scale=.5, wet=.2)
    for i in range(70):
        sd = r.choice([-1, 1]); y = r.choice([88, 186, 330]) + r.normal(0, 5); k.put(rocks[i % 6], (sd * (X + r.normal(0, 5)), y, 38 + r.normal(0, 7)), r.uniform(0, 6, 3), r.lognormal(-.6, .7), st)
    far = []
    for i in range(130):  # and what drifts around the seam
        a = r.normal(0, 1); h = r.uniform(0, 1); p = k.at(SEAM[0] + a * .05 + np.sign(a) * .012, SEAM[2] - h * .46, D * r.uniform(.8, .97)); far.append(k.put(rocks[i % 6], p, r.uniform(0, 6, 3), r.lognormal(.5, .8), st))
    isl = [S.island(f'i{i}', 70 + i, 40, 7, 60, .55 if k.w > 1900 else .9) for i in range(3)]; im = k.stone(tint=(.028, .034, .045), rough=.85, scale=.16, wet=.6)
    for n, (u, v, d, s) in enumerate([(.075, .20, 900, 3.1), (.375, .215, 1000, 1.9), (.86, .235, 1200, 2.6), (.70, .11, 1500, 1.7), (.475, .33, 1900, 2.0), (.665, .345, 1500, 1.2), (.27, .37, 2100, 2.6), (.955, .40, 2000, 2.4)]):
        far.append(k.put(isl[n % 3], k.at(u, v, d), (0, 0, n * 1.3), (s, s, s * .9), im))
        for j in range(3): me, H, mt = ms[(n + j) % 4]; x, y_, z = k.at(u, v, d); far.append(k.put(me, (x + r.normal(0, 13) * s, y_ + r.normal(0, 13) * s - 10, z - 3), (r.normal(0, .07), r.normal(0, .07), r.uniform(0, 3)), s * r.uniform(.25, .5), mt))
    k.point(k.at(SEAM[0], .24, D + 30), 4e7, (.55, .92, 1.), 40, only=far)
    # the far shore
    def ridge(X_, Y_): return (ridged(p2(X_ / 900, Y_ / 900, 3), 6, 5) * 420 - 60) * smooth(0, 700, Y_ - 2600) * (.35 + .65 * smooth(300, 2400, np.abs(X_ - 350)))
    k.put(S.land('shore', ridge, (-5200, 5200), (2600, 5200), (500, 120)), mat=k.flat((.03, .04, .055)))
    # a way across: flat stones a stride apart
    slab = [S.slab(f's{i}', 90 + i, (4.2, 2.3, .7), k.vox(.05)) for i in range(5)]; sm_ = k.stone(tint=(.030, .036, .046), scale=1.2, wet=.9)
    y = 13.; n = 0
    while y < 480:
        if r.random() > .10: k.put(slab[n % 5], (r.normal(0, .25) + 3.5 * math.sin(y * .02), y, -.20 + r.normal(0, .07)), (r.normal(0, .02), r.normal(0, .03), r.normal(0, .09) + (3.14159 if r.random() < .5 else 0)), 1, sm_)
        y += r.uniform(3.0, 3.5); n += 1
    k.water(calm=.8)
    # light
    c = (.50, .90, 1.); k.area(k.at(SEAM[0], .27, D - 60), (0, 0, 40), (14, 300), 1.6e7, c, glossy=False); c2 = (.66, .93, 1.); k.area((0, 262, 75), (0, 0, 20), (5, 90), 2.6e5, c2); k.area((1, 118, 60), (0, 0, 15), (3, 70), 9e3, c2)
    k.sun((.35, .9, -.55), .5, (.40, .60, 1.), .6); k.area((-24, -14, 26), (-26, 40, 22), (26, 22), 5200, (.45, .62, 1.), glossy=False)
    # what you stand among
    fr = [S.rock(f'f{i}', 120 + i, (3.4, 2.6, 2.4), k.vox(.05), cuts=20) for i in range(3)]; fs = k.stone(tint=(.03, .036, .048), scale=1.6, wet=.7)
    for i, (u, v, d, s, z) in enumerate([(-.01, 0, 15, 1.5, -.9), (.09, 0, 19, .8, -.8), (1.0, 0, 14, 1.35, -.9), (.93, 0, 18, .6, -.6)]): x, y, _ = k.at(u, .8, d); k.put(fr[i % 3], (x, y, z), (0, .1, i * 1.7), s, fs, fg=True)

def finish(k, P, F, out):
    x, y = frame(k); raw = P['rgb']
    # the stone nearest you on the left gets a little light on its face, so it reads as stone
    p = P['pos']; near = (p[..., 0] > -36) & (p[..., 0] < -17) & (p[..., 1] > 25) & (p[..., 1] < 58) & (p[..., 2] > .3); lift = 1.9 * smooth(.035, .004, lum(raw)) * near * smooth(0., 7., p[..., 2]) * np.where(P['gloss'][..., 0] > .35, .10, 1); raw = raw + (lift * lum(raw))[..., None] * np.array([.95, 1.15, 1.35]); P = {**P, 'rgb': raw}
    rgb = mist(k, P, tau=1 / 700., top=95, src=SEAM[0], line=SEAM[1:], near=(.007, .016, .027), glow=(.045, .13, .155), wide=.20, sk=.15, sheets=[(58, 3.5, .7, 30), (95, 6, .8, 44), (150, 9, .8, 60), (240, 15, .8, 90), (380, 24, .8, 130), (640, 45, .8, 240), (1500, 110, .6, 600)], far=8000)
    rgb = shafts(k, rgb, P, [(SEAM[0], v, 1) for v in (.12, .22, .32, .42)], .22, (.45, .9, 1.), far=560)
    rgb = edges(np.minimum(raw, 8), rgb, P['z']); c = grade(k, rgb, exposure=1.3, k_bloom=.05, floor=(.55, .95, .34))
    write(k, 'hall', c, P, lights(k, P), out)
    if F: write_fg(k, 'hall', F, out, exposure=.6)
    return dict(light=[SEAM[0], .28], water=[.55, 1.], calm=[.0, .62, 1., 1.])
