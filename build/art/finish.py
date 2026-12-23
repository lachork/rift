"""Mist, shafts of light, bloom, grade, and writing the files Rift loads."""
import numpy as np, json, os
from paint import *
from PIL import Image

def frame(k):
    y, x = np.mgrid[0:k['h'], 0:k['w']].astype(np.float32); return (x + .5) / k['w'], (y + .5) / k['h']

def mist(k, P, tau=1 / 900., top=40., near=(.006, .013, .022), glow=(.10, .26, .30), wide=.20, line=(.1, .5), src=None, sheets=(), far=2e4, sk=.35, seed=3, glow2=None):
    """Air. It thickens with distance and near the water, and it is lit by whatever burns behind it (src = that light, u). sheets: (distance, height, amount, size)."""
    x, y = frame(k); rgb = P['rgb'].copy(); D = P['z'].copy(); asp = k['h'] / k['w']; f = 36 / k['lens']; sky_ = D > far; D = np.minimum(D, far)
    dx = x - src; dy = (y - np.clip(y, *line)) * asp; r = np.hypot(dx, dy); ph = (np.exp(-r / (wide * .28)) * .55 + np.exp(-r / wide)) [..., None]; G = np.array(glow)
    if glow2 is not None: k_ = smooth(-.09, .09, dx)[..., None]; G = G * (1 - k_) + np.array(glow2) * k_  # one light each side
    col = np.array(near) + G * ph
    hz = np.where(sky_, 0, P['pos'][..., 2]); z0 = k['cz']; a = 1 / top; dz = np.where(np.abs(hz - z0) < .01, .01, hz - z0)
    dens = np.exp(-a * z0) * (1 - np.exp(-np.clip(a * dz, -4, 60))) / (a * dz); t = np.exp(-D * tau * (.25 + dens)); t = np.where(sky_, 1 - sk * np.exp(-np.maximum(0, k['hor'] - y) * 14), t)[..., None]
    rgb = rgb * t + col * (1 - t)
    ph2 = ph * 1.15
    for i, (d, h, am, size) in enumerate(sorted(sheets, reverse=True)):
        X = (x - k['vp']) * f * d; Z = z0 + (k['hor'] - y) * asp * f * d
        q = np.stack([X / size, Z / size * 2.6, np.full_like(X, seed * 7 + i * 3.3)], -1); n = fbm(q + fbm(q * .7 + 9, 3, seed + i)[..., None] * .9, 6, seed + 40 + i, .55)
        al = am * smooth(-.25, .55, n) * np.exp(-np.maximum(Z, 0) / h) * smooth(-h * .10, h * .12, Z) * smooth(d * .92, d * 1.25, D)
        rgb = rgb * (1 - al[..., None]) + (np.array(near) * 2.6 + G * ph2 * 1.2) * al[..., None]
    return rgb

def shafts(k, rgb, P, pts, amount=.5, color=(.5, .95, 1.), far=600., reach=.85, dist=160.):
    """What the light does in misty air: beams between the stones."""
    w = 480; h = 270; m = lum(np.minimum(rgb, 6)) * (P['z'] > far); s = shrink(m, h, w); s = np.maximum(s - .06, 0)
    r = gaussian_filter(rays(s, pts, reach=reach, steps=60), .8); R = _up(r, k['h'], k['w']); return rgb + (R * amount * (1 - np.exp(-np.minimum(P['z'], 5e3) / dist)))[..., None] * np.array(color)

def _up(a, h, w): import cv2; return cv2.resize(a.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)

def grade(k, rgb, exposure=1., k_bloom=.08, vig=.45, floor=(.55, 1., .35), tint=(1., 1., 1.), sat=1.05, contrast=1.06, grain=.006, thr=1., top=0., quiet=.72):
    """floor=(from, to, how bright at the bottom) keeps the ground quiet where the words sit."""
    x, y = frame(k); im = bloom(np.maximum(rgb, 0), k_bloom, thr=thr) * exposure * np.array(tint)
    q = smooth(quiet, 1., y)[..., None]; im = im / (1 + lum(im)[..., None] * q * 9)  # glints die away where words are
    v = 1 - vig * smooth(.35, .85, np.hypot((x - .5) * 1.0, (y - .45) * .8)); f = 1 - (1 - floor[2]) * smooth(floor[0], floor[1], y); t = 1 - top * smooth(.12, 0, y)
    c = srgb(aces(im * (v * f * t)[..., None])); L = lum(c)[..., None]; c = L + (c - L) * sat; c = np.clip(c, 0, 1); c = np.where(c < .35, .35 * (np.clip(c, 0, 1) / .35) ** contrast, c)
    c = c + np.random.default_rng(1).normal(0, grain, c.shape[:2])[..., None]; c = np.maximum(c, np.array([5, 9, 15]) / 255 * .8); return np.clip(c, 0, 1)

def _size(a, h, w): import cv2; return a if a.shape == (h, w) else cv2.resize(a.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA if a.shape[0] > h else cv2.INTER_LINEAR)

def write(k, pid, c, P, light, out, cap=440, d0=60.):
    os.makedirs(f'{out}/p', exist_ok=True); im = Image.fromarray((c * 255 + .5).astype(np.uint8)); f = f'{out}/p/{pid}.webp'
    for q in range(90, 40, -4):
        im.save(f, quality=q, method=6)
        if os.path.getsize(f) < cap * 1024: break
    D = np.minimum(P['z'], 1e6); dep = np.where(P['z'] > 1.5e4, 0, 1 / (1 + (D / d0) ** .85)); lo, hi = np.percentile(dep[dep > 0], [1, 99.5]) if (dep > 0).any() else (0, 1)
    dep = np.where(dep > 0, .08 + .92 * np.clip((dep - lo) / (hi - lo), 0, 1), 0); m = np.concatenate([_size(dep, 1080, 1920), _size(np.clip(light, 0, 1), 1080, 1920)], 1)
    Image.fromarray((np.clip(m, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{out}/p/{pid}-map.webp', lossless=True, quality=90, method=6)
    im.resize((1280, 720), Image.LANCZOS).save(f'{out}/{pid}.jpg', quality=88)

def write_fg(k, pid, F, out, exposure=1., tint=(1, 1, 1)):
    a = F['a'][..., None]; c = srgb(aces(F['rgb'] / np.maximum(a, 1e-3) * exposure * np.array(tint))); q = np.concatenate([c, a], -1); Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{out}/p/{pid}-fg.webp', quality=80, method=6)

def edges(raw, out, z):
    """Along an outline a pixel holds a little of what is near and a little of what is far, but only one distance; give it the right share of each one's air."""
    from scipy.ndimage import minimum_filter, maximum_filter
    z = np.minimum(z, 1e5); hot = maximum_filter(z, 3) > minimum_filter(z, 3) * 1.12; ys, xs = np.nonzero(hot); h, w = z.shape; o = np.array([(a, b) for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2)])
    for s in range(0, len(ys), 400000):
        y, x = ys[s:s + 400000], xs[s:s + 400000]; Y, X = np.clip(y[:, None] + o[:, 0], 0, h - 1), np.clip(x[:, None] + o[:, 1], 0, w - 1); Z = z[Y, X]; i = np.arange(len(y)); n, f = Z.argmin(1), Z.argmax(1); ny, nx, fy, fx = Y[i, n], X[i, n], Y[i, f], X[i, f]
        N, Fr = raw[ny, nx], raw[fy, fx]; d = N - Fr; a = np.clip(((raw[y, x] - Fr) * d).sum(1) / ((d * d).sum(1) + 1e-7), 0, 1)[:, None]; bad = (d * d).sum(1)[:, None] < 1e-6; a = np.where(bad, .5, a); yield_ = a * out[ny, nx] + (1 - a) * out[fy, fx]; res = yield_ if s == 0 else np.concatenate([res, yield_])
    q = out.copy()
    if len(ys): q[ys, xs] = res
    return q

def twigs(raw, out, z, far):
    """Twigs thinner than a pixel leave a dark dot with the sky's distance; they take the air of the nearest real branch."""
    from scipy.ndimage import maximum_filter, distance_transform_edt
    s = z > far; L = lum(raw); a = np.clip(1 - L / (maximum_filter(np.where(s, L, 0), 7) * .85 + 1e-6), 0, 1); d, (iy, ix) = distance_transform_edt(s, return_indices=True); a = np.where(s & (d < 22), a, 0)[..., None]
    m = maximum_filter(np.where(s, lum(out), 0), 7)[..., None]; clear = out * m / (lum(out)[..., None] + 1e-6); return np.where(a > .08, clear * (1 - a) + out[iy, ix] * a, out)

def lights(k, P):
    """What shines: the seam, the sky's glow and glints on water at full, gold at a third, stone not at all."""
    e = lum(P['emit']); L = lum(P['rgb']); water = np.abs(P['pos'][..., 2] - k['wz']) < .06; gold = P['gloss'][..., 0] > .35
    return np.clip(np.where(e > .02, np.maximum(e, 0) * 1.1, np.where(water, L * smooth(.10, .6, L), np.where(gold, .33 * L * smooth(.10, .6, L), 0))), 0, 1)

def motes(k, rgb, n, color, seed=0, size=1.6, box=(0, 0, 1, 1), bright=1.5, tail=0.):
    """Sparks, drifting light, dust: small lights hanging near the lens."""
    g = np.random.default_rng(seed + 400); s = k['w'] / 1280.; im = np.zeros((k['h'], k['w']), np.float32)
    for i in range(n):
        x = g.uniform(box[0], box[2]) * k['w']; y = g.uniform(box[1], box[3]) * k['h']; r = size * s * g.lognormal(0, .55); b = bright * g.uniform(.2, 1) ** 2; R = int(r * 3 + abs(tail) * s * 2 + 2); x0, x1, y0, y1 = max(0, int(x) - R), min(k['w'], int(x) + R), max(0, int(y) - R), min(k['h'], int(y) + R)
        if x1 <= x0 or y1 <= y0: continue
        Y, X = np.mgrid[y0:y1, x0:x1]; a = g.normal(-1.2, .5); u = (X - x) * np.cos(a) + (Y - y) * np.sin(a); v = -(X - x) * np.sin(a) + (Y - y) * np.cos(a); im[y0:y1, x0:x1] += b * np.exp(-(u / (r + tail * s * g.random())) ** 2 - (v / r) ** 2)
    return rgb + im[..., None] * np.array(color, np.float32)

def std(pid, k, P, F, out, seam, near, glow, light=None, water=None, calm=(0, .62, 1, 1), mst={}, ray=None, gr={}, extra=None, far=8000, fgx=.7, thin=False):
    """The usual finish: air, beams, grade, files."""
    rgb = mist(k, P, near=near, glow=glow, src=seam[0], line=seam[1:], far=far, **mst)
    if ray: rgb = shafts(k, rgb, P, [(seam[0], seam[1] + (seam[2] - seam[1]) * t, 1) for t in (.15, .4, .65, .9)], *ray)
    rgb = edges(np.minimum(P['rgb'], 8), rgb, P['z'])
    if thin: rgb = twigs(np.minimum(P['rgb'], 8), rgb, P['z'], far)
    if extra: rgb = extra(k, rgb, P)
    write(k, pid, grade(k, rgb, **gr), P, lights(k, P), out)
    if F: write_fg(k, pid, F, out, exposure=fgx)
    return dict(light=light or [seam[0], round((seam[1] + seam[2]) / 2, 3)], water=water, calm=list(calm))
