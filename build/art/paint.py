"""Everything that is painted, not modelled: skies, the seam of light, gold inlay, mist and the final grade."""
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, zoom
from noise import fbm, ridged, value, cells, p2, smooth
from stone import bend

def inlay(W, H, split, gap, seed=0, px=512, side=False):
    """The gold drawing let into a stone's face: always the same idea, a line that parts and closes again. White = metal."""
    r = np.random.default_rng(seed + 77); h = int(px * H / W); h = min(h, 4096)
    x = (np.arange(px) + .5) / px * W - W / 2; z = (np.arange(h) + .5) / h * H; X, Z = np.meshgrid(x, z)
    b = bend(Z, H, W * (.05 if side else .10)); A = np.abs(X - b); m = np.zeros_like(X); aa = W / px * 1.2
    def line(f, w, on):  # a line where A == f(Z)
        nonlocal m
        g = np.gradient(f, z, axis=0); d = np.abs(A - f) / np.sqrt(1 + g * g); m = np.maximum(m, smooth(w / 2 + aa, w / 2 - aa * .3, d) * on)
    def almond(z0, z1, a): t = np.clip((Z - z0) / (z1 - z0), 0, 1); return a * np.sin(np.pi * t) ** .8, ((Z > z0) & (Z < z1)).astype(float)
    ins = W * (.3 if side else .29); w0 = W * .014
    if side:
        for k, (a, w) in enumerate([(.27, 2.1), (.225, .9), (.15, .9), (.045, 1.5)]):
            f, on = almond(H * (.1 + k * .035), H * (.8 - k * .06), W * a); line(f, w0 * w, on)
    else:
        s0 = H * split[0]; g = gap * .5 * np.clip((Z / H - split[0]) / (split[1] - split[0]), 0, 1) ** .7
        top = (Z > s0) & (Z < H * .93); line(g + W * .05, w0 * 1.6, top); line(g + W * .085, w0 * .8, top)
        f, on = almond(H * .1, s0 * 1.02, W * .2); line(f, w0 * 1.6, on); f, on = almond(H * .14, s0 * .92, W * .125); line(f, w0 * .8, on)
        line(X * 0, w0 * 1.4, ((Z > H * .06) & (Z < s0)).astype(float))
    for zc in np.cumsum(r.uniform(3.5, 9, 20)):  # belts of fine lines, stopping short of the opening
        if zc > H * .88: break
        for dz, w in ((0, 1.5), (.32, .7), (.55, .7)):
            on = (np.abs(X) < ins) & (A > W * .11)
            m = np.maximum(m, smooth(w0 * w / 2 + aa, w0 * w / 2, np.abs(Z - zc - dz)) * on * (r.random() > .15))
    wear = fbm(p2(X * .7, Z * .4, seed), 5, seed + 3)  # some of it was lost long ago
    return np.clip(m * smooth(-.42, -.2, wear), 0, 1).astype(np.float32)

def stars(shape, seed, n=5200, band=None):
    r = np.random.default_rng(seed); h, w = shape; im = np.zeros((h, w, 3), np.float32)
    y = r.uniform(0, 1, n); x = r.uniform(0, 1, n)
    if band: k = r.random(n) < .55; y = np.where(k, band[0] + band[1] * (x - .5) + r.normal(0, band[2], n), y)
    b = r.pareto(1.5, n) * .05; t = r.random(n); s = w / 2560.
    for i in range(n):
        X, Y = x[i] * w, y[i] * h; 
        if not (8 < X < w - 9 and 8 < Y < h - 9): continue
        xi, yi = int(X), int(Y); rr = 3 if b[i] < .8 else 6; sg = (.62 + min(b[i], 3) * .22) * max(s, .5)
        a = slice(max(0, yi - rr), yi + rr + 1); c = slice(max(0, xi - rr), xi + rr + 1); gy, gx = np.mgrid[a, c]
        gy = gy[:, :]; g = np.exp(-((gx - X) ** 2 + (gy - Y) ** 2) / (2 * sg * sg)); im[a, c][:g.shape[0], :g.shape[1]] += g[..., None] * min(b[i], 2.5) * (np.array([.75, .88, 1.]) * (1 - t[i]) + np.array([1., .86, .7]) * t[i])
    return im

def sky(w, h, S, hor, light, seed=1, cover=.5, low=(.010, .026, .044), high=(.0022, .0045, .012), lit=1., star=1., scale=1., band=(.3, .25, .09), ch=1., light2=None, moons=(), pole=None, nebula=None, swirl=0., aurora=None, galaxy=None):
    """Night sky: clouds in perspective, lit from the seam at S (0..1, y down). hor = the horizon's height (0..1)."""
    asp = h / w; y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = (x + .5) / w; y = (y + .5) / h
    up = np.clip(hor - y, -.02, 1) * asp; k = 1 / (up + .13)
    q = np.stack([(x - S[0]) * k * 1.25 * scale, k * 1.05 * scale, np.full_like(x, seed * 3.7)], -1)
    if swirl:  # the whole sky turns about the seam's head
        X_, Y_ = (x - S[0]) * 1.0, (y - S[1]) * asp * 2.1; R_ = np.hypot(X_, Y_) + .03; T_ = np.arctan2(Y_, X_) + swirl / (R_ + .10); q = np.stack([np.cos(T_) * R_ * 3.4 * scale, np.sin(T_) * R_ * 3.4 * scale, np.full_like(x, seed * 3.7)], -1)
    wq = fbm(q * .8, 4, seed + 9)[..., None] * np.array([.75, .55, .2], np.float32); f = fbm(q + wq, 8, seed, .54)
    d = smooth(-.02 - cover * .28, .42 - cover * .18, f) ** 1.15
    dx, dy = x - S[0], (y - np.clip(y, S[1], S[2])) * asp; r = np.hypot(dx, dy)
    # how much cloud lies between here and the light
    sy = np.clip(y, S[1], S[2]); tau = np.zeros_like(x)
    for i in range(1, 11):
        t = (i / 10) ** 1.6 * .5; X = (x + (S[0] - x) * t) * w - .5; Y = (y + (sy - y) * t) * h - .5
        tau += map_coordinates(d, [Y, X], order=1, mode='nearest')
    T = np.exp(-tau * np.minimum(r * 2.6, .55) * ch); L = .0042 / (r * r + .0035) + .035 / (r + .12)
    g = smooth(0, 1, np.clip(up / .5, 0, 1))[..., None]; base = np.array(low) * (1 - g) + np.array(high) * g
    out = base * (1 - .45 * d[..., None])
    st = stars((h, w), seed + 5, band=band) * star; out = out + st * (np.clip(1 - d * 1.5, 0, 1) * smooth(.0, .16, up) * smooth(.03, .3, r))[..., None]
    c = np.array(light, np.float32)
    if light2 is not None: k_ = smooth(-.10, .10, x - S[0])[..., None]; c = c * (1 - k_) + np.array(light2, np.float32) * k_
    deep = c ** 1.7 * .85
    if pole: out = out + trails(x, y, asp, w, seed, pole) * (np.clip(1 - d * 1.3, 0, 1) * smooth(0, .10, up) * smooth(.01, .12, r))[..., None]
    if nebula is not None:  # coloured dust far behind the clouds
        q2 = np.stack([x * 3.2, y * asp * 3.2, np.full_like(x, seed * 1.9)], -1); q2 = q2 + fbm(q2 * 1.2, 4, seed + 61)[..., None] * .8; n1 = ridged(q2, 6, seed + 62, .55); n2 = smooth(-.3, .5, fbm(q2 * .7 + 4, 5, seed + 63)); out = out + (np.array(nebula[0]) * (n1 ** 2 * n2)[..., None] + np.array(nebula[1]) * (n1 ** 1.5 * (1 - n2))[..., None]) * (1 - .8 * d[..., None])
    if aurora is not None:  # curtains: a folded line, bright at its hem and fading upward
        for j, (c0, c1, v0, am) in enumerate(aurora):
            g_ = fbm(p2(x * 2.6, x * 0 + j * 3, seed), 4, seed + 70 + j) * .16 + fbm(p2(x * 9, x * 0 + j, seed), 3, seed + 80 + j) * .025; h_ = (v0 + g_ - y); ray_ = .35 + .9 * ridged(p2(x * 34 + g_ * 40, y * .8, seed + j), 4, seed + 90 + j); b_ = smooth(-.004, .012, h_) * np.exp(-np.maximum(h_, 0) / (.10 + .10 * ray_)) * ray_ * am * smooth(-.5, .2, fbm(p2(x * 1.7, x * 0, seed + j * 5), 3, seed + 95)); m_ = smooth(0, .22, h_)[..., None]; out = out + b_[..., None] * (np.array(c0) * (1 - m_) + np.array(c1) * m_)
    if galaxy is not None:  # a wheel of far suns, seen aslant
        gu, gv, gr, gt, c0, c1 = galaxy; X_, Y_ = x - gu, (y - gv) * asp; A_, B_ = X_ * np.cos(gt) + Y_ * np.sin(gt), (-X_ * np.sin(gt) + Y_ * np.cos(gt)) * 2.6; R_ = np.hypot(A_, B_) / gr; T_ = np.arctan2(B_, A_); arm = .5 + .5 * np.cos(2 * T_ + np.log(R_ + .04) * 5.2); n_ = fbm(np.stack([A_ / gr * 5, B_ / gr * 5, x * 0 + seed], -1), 6, seed + 33); v_ = np.exp(-R_ * 2.1) * (.18 + arm ** 1.6 * smooth(-.35, .4, n_) * 1.5) * smooth(1.7, .8, R_); core_ = np.exp(-(R_ * 7) ** 1.2) * 2.2; gst = stars((h, w), seed + 44, n=9000) * smooth(.02, .3, v_)[..., None]; out = out + v_[..., None] * (np.array(c0) * (1 - np.exp(-R_ * 3))[..., None] + np.array(c1) * np.exp(-R_ * 3)[..., None]) + core_[..., None] * np.array(c1) + gst * 1.6
    for mu, mv, mr_, mc, ms, mp in moons: m_, a_ = moon((x - mu) / mr_, (y - mv) * asp / mr_, mc, ms, mp); a_ = a_[..., None]; hz = np.exp(-np.maximum(np.hypot((x - mu), (y - mv) * asp) - mr_, 0) / (mr_ * .6))[..., None]; out = out * (1 - a_ * .97) + m_ * a_ * (1 - .75 * d[..., None]) + np.array(mc) * hz * (.02 + .10 * d[..., None])
    glow = np.exp(-r * 9)[..., None] * c * .10 + np.exp(-r * 3.0)[..., None] * deep * .035
    warm = np.clip(T * L, 0, 1.5)[..., None]
    out = out + (d ** .8 * T * L)[..., None] * (deep * (1 - np.clip(warm, 0, 1)) + c * np.clip(warm, 0, 1)) * .42 * lit + glow * lit
    return out.astype(np.float32)

def moon(X, Y, c, seed, phase):
    """A small world: seas, craters, and light falling from one side (phase = that direction, radians)."""
    r2 = X * X + Y * Y; a = smooth(1.006, .994, np.sqrt(r2)); z = np.sqrt(np.clip(1 - r2, 0, 1)); P = np.stack([X, Y, z], -1).astype(np.float32) * 2.2 + seed; h = fbm(P, 7, seed) * .5; cr = 0
    for i, f in enumerate((1.3, 2.9, 6.)): d1, _ = cells(P * f, seed + i * 7); cr = cr + (smooth(.18, .30, d1) * 1.0 - smooth(.30, .42, d1) * .6) * (.10 / (i + 1))
    H = h * .10 + cr * .10; gy, gx = np.gradient(H); s = 1 / max(1e-6, np.abs(np.gradient(X, axis=1)).max()); lx, ly = np.cos(phase), -np.sin(phase)
    L = np.clip((X * lx * .75 + Y * ly * .75 + z * .62) - (gx * lx + gy * ly) * s * 1.1, 0, 1) ** .8; alb = .62 + .5 * smooth(-.25, .3, h) - .12
    return (np.array(c, np.float32) * (L * alb * (.75 + .25 * z))[..., None]).astype(np.float32), a

def trails(x, y, asp, w, seed, pole):
    """Stars left turning about one point all night."""
    g = np.random.default_rng(seed + 8); X, Y = (x - pole[0]) * w, (y - pole[1]) * asp * w; r = np.hypot(X, Y); th = np.arctan2(Y, X); s = 2560. / w * 1.3; out = np.zeros(x.shape + (3,), np.float32)
    for l in range(3):
        q = r * s / (5.4 + l * 2.1) + l * .37; i = q.astype(int); f = q - i; n = i.max() + 2; a0 = g.uniform(0, 6.283, n); ln = pole[2] * g.uniform(.5, 1.2, n); b = np.minimum(g.pareto(1.35, n) * .05, 1.6) * (g.random(n) < .75); t = g.random(n)
        p = (th - a0[i]) % (6.2832 / 3); on = smooth(0, .02, p) * smooth(1, .75, p / ln[i]) * (.35 + .65 * p / ln[i]); prof = np.exp(-((f - .5) / .15) ** 2) * .55; v = on * prof * b[i]
        out += v[..., None] * (np.array([.62, .74, 1.]) * (1 - t[i])[..., None] + np.array([1., .86, .74]) * t[i][..., None])
    return out

def seam(w, h, seed=0, k=.09, core=1.4, light=(.55, .95, 1.), hot=(1., .97, .9)):
    """The tear itself: a thin bright opening with torn threads of light either side. Returns HDR light on black; the middle of the picture is the tear."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); X = ((x + .5) / w - .5) * w / h; t = 1 - (y + .5) / h  # t: 0 at the foot, 1 at the head
    b = (np.sin(t * 3.0 + .4) * .7 + np.sin(t * 7.1 + 1.3) * .22 - .3) * k + fbm(p2(t * 9, t * 0, seed), 4, seed) * .012 + fbm(p2(t * 40, t * 0 + 5, seed), 3, seed + 1) * .0028
    a = np.clip(np.sin(np.pi * np.clip(t, 0, 1)), 0, 1); wd = .017 * core * a ** 1.35 * (1 + .35 * fbm(p2(t * 6, t * 0 + 9, seed), 3, seed + 2)) * (1.25 - .5 * t)
    d = np.abs(X - b); s = np.sign(X - b)
    e = d / (wd + 1e-5); rag = 1 + .22 * fbm(p2(t * 26, s * 3, seed), 4, seed + 5); e = e * rag; on = smooth(0, .06, a)
    inside = smooth(1.06, .92, e); ins = .55 + 1.1 * np.clip(ridged(np.stack([(X - b) * 55, t * 2.0, np.full_like(X, seed)], -1), 4, seed + 7), 0, 1)
    c = (inside * (ins * .16 + smooth(.40, 1., e) ** 2.2 * .62) + .10 * np.exp(-((e - 1) / .5) ** 2)) * on
    # threads that peel away from the edge and climb
    th = np.zeros_like(X)
    for i, (sp, fr, am) in enumerate([(.030, 5, 1.), (.07, 3.4, .55), (.15, 2.2, .26)]):
        q = np.stack([(X - b) / sp + s * 3 + fbm(p2(t * fr * 1.5, s * 2 + i, seed), 3, seed + 20 + i) * 2.6, t * fr, np.full_like(X, seed + i * 5.)], -1)
        th += am * ridged(q * np.array([1.1, .8, 1], np.float32), 5, seed + 30 + i) ** 2.4 * np.exp(-d / sp * 1.25)
    halo = np.exp(-d / (.006 + wd)) * .55 + np.exp(-d / .035) * .13 + np.exp(-d / .12) * .030
    f = a ** .8; edge = smooth(0, .16, .5 * w / h - np.abs(X)) * smooth(0, .03, t) * smooth(1, .96, t)
    L, Hh = np.array(light, np.float32), np.array(hot, np.float32)
    return ((c * 9)[..., None] * Hh + ((th * 1.7 + halo * .42) * f)[..., None] * L) * edge[..., None]

# ---------- finishing ----------
def aces(x):
    M = np.array([[.59719, .35458, .04823], [.076, .90834, .01566], [.0284, .13383, .83777]]); N = np.array([[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]])
    v = x @ M.T; v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081); return np.clip(v @ N.T, 0, 1)
def srgb(x): return np.where(x <= .0031308, x * 12.92, 1.055 * np.clip(x, 1e-9, 1) ** (1 / 2.4) - .055)
def lum(c): return c @ np.array([.2126, .7152, .0722])

def bloom(im, k=.10, w=2560., thr=1.):
    h, W = im.shape[:2]; s = W / w; b = np.minimum(np.maximum(im - thr, 0), 14); out = np.zeros_like(im)
    for r, a in ((5, .34), (18, .28), (60, .22), (190, .16)):
        z = max(1, int(r * s / 4)); q = b[:h // z * z, :W // z * z].reshape(h // z, z, W // z, z, 3).mean((1, 3)); q = gaussian_filter(q, (r * s / z, r * s / z, 0))
        out += a * np.stack([_fit(q[..., c], h, W) for c in range(3)], -1)
    return im + out * k * 10

def _fit(a, h, w):
    y = (np.arange(h) + .5) * a.shape[0] / h - .5; x = (np.arange(w) + .5) * a.shape[1] / w - .5
    return map_coordinates(a, np.meshgrid(y, x, indexing='ij'), order=1, mode='nearest')
def shrink(a, h, w):
    import cv2; return cv2.resize(a.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)

def rays(src, pts, steps=40, reach=.9, decay=.965):
    """Shafts: smear what is bright away from the light. src is small and grey; pts are light points (0..1)."""
    h, w = src.shape; y, x = np.mgrid[0:h, 0:w].astype(np.float32); out = np.zeros_like(src); n = 0
    for px, py, a in pts:
        for i in range(steps):
            t = i / steps * reach; k = decay ** i; X = x + (px * w - x) * t; Y = y + (py * h - y) * t
            out += a * k * map_coordinates(src, [Y, X], order=1, mode='constant'); n += a * k
    return out / n
