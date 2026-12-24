"""Deep: a drowned gallery on the sea floor, light coming down through the skin of the water."""
import numpy as np, math
import stone as S
from noise import fbm, ridged, p2, smooth
from paint import seam
from finish import *
SEAM = (.28, .07, .52); C = (.30, .92, .95)

def surface(w, h, S0, hor):
    """The sea's skin from below: a bright net of light, closing up with distance."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = (x + .5) / w; y = (y + .5) / h; asp = h / w; up = np.clip(hor - y, 0, 1) * asp; kk = 1 / (up + .05); q = np.stack([(x - S0[0]) * kk * 1.9, kk * 1.5, x * 0], -1); q = q + fbm(q * .7, 3, 5)[..., None] * .7
    net = ridged(q, 4, 7, .45) ** 3 * 1.6 + ridged(q * 2.3, 3, 9, .4) ** 4 * .7; r = np.hypot(x - S0[0], (y - S0[1]) * asp); f = smooth(.20, .40, up); g = np.exp(-r * 3.2)
    return ((np.array([.004, .030, .044]) * (.35 + 1.1 * smooth(0, .4, up))[..., None]) + np.array([.10, .60, .62]) * (net * f * (g * 1.5 + .05) + g * .16)[..., None]).astype(np.float32)

def build(k):
    r = k.rng; k.camera(z=7, lens=23, hor=.60, vp=.5); k.world((.02, .06, .075), .22); big = k.w > 1900
    k.card(surface(int(k.w * 1.3), int(k.w * .8), ((SEAM[0] - .5) / 1.3 + .5, .28), .66), .5, .37, 3000, 1.3, add=False)
    k.card(seam(int(k.w * .2), int(k.w * .5625 * .46), 43, k=.09, core=.8, light=(.35, .95, 1.), hot=(.88, 1., 1.)), SEAM[0], .295, 330, .2)
    n = (900, 900) if big else (650, 650); X, Y = S.grid((-1, 1), (0, 1), n); Y = 5 + 700 * Y ** 2.; X = X * (12 + Y * .95); Z = fbm(p2(X / 40, Y / 40, 1.), 5, 5) * 5 + 12 * smooth(20, 90, np.abs(X)) * ridged(p2(X / 50, Y / 50, 1.), 4, 6) + np.sin(Y * 1.6 + X * .3 + fbm(p2(X / 6, Y / 6, 1.), 3, 8) * 5) * .06 - 1.5
    k.put(S.from_arrays('bed', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([(j := np.arange(n[0] * n[1]).reshape(n))[:-1, :-1], j[1:, :-1], j[1:, 1:], j[:-1, 1:]], -1).reshape(-1, 4)), mat=k.stone(tint=(.075, .085, .075), rough=.85, scale=.7, wet=0, cracks=.1, bump=.5))
    def arch(x, y, z):  # a sea arch, worn through
        a = np.hypot((x + 4) / 42, (z - 2) / 50); return np.maximum(np.maximum((1 - a) * 26, (np.hypot((x) / 62, z / 66) - 1) * 40), np.abs(y) - 13 + 3 * np.sin(x * .1))
    ar = S.carve('arch', (-72, -20, -8), (72, 20, 74), k.vox(.6), arch, 17, 8, .8, z=.6); st = k.stone(tint=(.055, .068, .070), scale=.7, wet=0, moss=(.030, .075, .055), rough=.75, cracks=.5)
    k.put(ar, (-86, 100, -5), (0, 0, .30), 1.0, st); k.put(ar, (118, 132, -6), (0, 0, -.35), (-1.25, 1.2, 1.2), st); k.put(ar, (60, 420, -6), (0, 0, .15), 1.5, st)
    W, D, H = 9., 9., 58.; mo = S.monolith('m', 181, W, D, H, k.vox(.22), (.35, 1.), 1.6, wear=1.7); lo = S.monolith('l', 182, W, D, H, k.vox(.22), (.35, 1.), 1.6, wear=1.7, broken=.5, part='low'); gm = k.stone(gold=(W, D, H, (.35, 1.), 1.6, 181), wet=0, tint=(.055, .068, .072), moss=(.030, .075, .055)); g2 = k.stone(gold=(W, D, H, (.35, 1.), 1.6, 182), wet=0, tint=(.055, .068, .072), moss=(.030, .075, .055))
    for m, x, y, s, l in ((mo, -37, 118, .62, .10), (lo, 30, 122, .7, -.05), (lo, -52, 180, .85, -.08), (mo, 45, 205, .8, -.14), (mo, -20, 250, .85, .04), (lo, 14, 270, .8, .05)): k.put(m, (x, y, -3), (.05, l, r.uniform(-.4, .4)), s, gm if m is mo else g2)
    k.put(mo, (26, 74, -1.2), (1.45, .1, .9), .5, gm)
    # long weed, all leaning with one current
    def weed(seed, h): g = np.random.default_rng(seed); L = []; [L.append((np.stack([g.normal(0, 1.6) + np.sin(t * 5 + i) * .5 * t + t ** 2 * h * .16, g.normal(0, 1.2) + np.cos(t * 4 + i) * .4 * t, t * h * q], -1), .10 * (1 - t * .8))) for i in range(16) for t, q in [(np.linspace(0, 1, 22), g.uniform(.5, 1))]]; return L
    kp = []
    for i in range(3): L = weed(500 + i, 30); P_ = np.concatenate([p[2:] for p, _ in L]); kp.append((S.tubes('w', L, 5), S.leaves(P_, 5200, .28, .62, i, 1.8)))
    wm, lm = k.flat((.012, .030, .024)), k.leaf((.022, .062, .040), .6)
    for i in range(34): sd = -1 if i % 2 else 1; y = r.uniform(24, 130); x = sd * (17 + y * .42 + abs(r.normal(0, 7))); s = r.uniform(.5, 1.05); a, b = kp[i % 3]; rz = r.normal(0, .3); k.put(a, (x, y, -1), (0, 0, rz), s, wm); k.put(b, (x, y, -1), (0, 0, rz), s, lm)
    k.area(k.at(SEAM[0], .1, 260), (0, 60, 0), (14, 120), 2.0e6, C, glossy=False); k.area((-12, 130, 74), (-8, 60, 0), (60, 60), 2.2e5, (.35, .95, .95), glossy=False); k.sun((.15, .25, -1), .8, (.25, .75, .8), .3); k.area((0, -5, 25), (0, 40, 6), (40, 20), 5e3, (.3, .7, .8), glossy=False)
    a, b = kp[0]
    for u, s in ((.0, .32), (1.0, .34)): x, y, _ = k.at(u, 0, 13); k.put(a, (x, y, .6), (0, 0, u * 3), s, wm, fg=True); k.put(b, (x, y, .6), (0, 0, u * 3), s, lm, fg=True)

def finish(k, P, F, out):
    def ex(k, rgb, P): return motes(k, rgb, 150, (.55, .95, .95), 10, 1.2, (0, 0, 1, .95), .38)
    return std('deep', k, P, F, out, SEAM, (.006, .026, .035), (.035, .17, .185), water=None, calm=(.0, .64, 1., 1.), extra=ex, far=1200, mst=dict(tau=1 / 190., top=300, wide=.30, sk=.25, sheets=[(70, 5, .4, 30), (130, 9, .5, 60), (230, 20, .55, 110)]), ray=(.95, (.40, .95, .95), 250, .98, 90), gr=dict(exposure=1.35, k_bloom=.05, floor=(.60, 1., .40)))
