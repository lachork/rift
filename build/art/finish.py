"""Mist, shafts of light, bloom, grade, and writing the files Rift loads."""
import numpy as np, json, os
from paint import *
from PIL import Image

def frame(k):
    y, x = np.mgrid[0:k['h'], 0:k['w']].astype(np.float32); return (x + .5) / k['w'], (y + .5) / k['h']

def mist(k, P, tau=1 / 900., top=40., near=(.006, .013, .022), glow=(.10, .26, .30), wide=.20, line=(.1, .5), src=None, sheets=(), far=2e4, sk=.35, seed=3):
    """Air. It thickens with distance and near the water, and it is lit by whatever burns behind it (src = that light, u). sheets: (distance, height, amount, size)."""
    x, y = frame(k); rgb = P['rgb'].copy(); D = P['z'].copy(); asp = k['h'] / k['w']; f = 36 / k['lens']; sky_ = D > far; D = np.minimum(D, far)
    dx = x - src; dy = (y - np.clip(y, *line)) * asp; r = np.hypot(dx, dy); ph = (np.exp(-r / (wide * .28)) * .55 + np.exp(-r / wide)) [..., None]; col = np.array(near) + np.array(glow) * ph
    hz = np.where(sky_, 0, P['pos'][..., 2]); z0 = k['cz']; a = 1 / top; dz = np.where(np.abs(hz - z0) < .01, .01, hz - z0)
    dens = np.exp(-a * z0) * (1 - np.exp(-np.clip(a * dz, -4, 60))) / (a * dz); t = np.exp(-D * tau * (.25 + dens)); t = np.where(sky_, 1 - sk * np.exp(-np.maximum(0, k['hor'] - y) * 14), t)[..., None]
    rgb = rgb * t + col * (1 - t)
    ph2 = ph * 1.15
    for i, (d, h, am, size) in enumerate(sorted(sheets, reverse=True)):
        X = (x - k['vp']) * f * d; Z = z0 + (k['hor'] - y) * asp * f * d
        q = np.stack([X / size, Z / size * 2.6, np.full_like(X, seed * 7 + i * 3.3)], -1); n = fbm(q + fbm(q * .7 + 9, 3, seed + i)[..., None] * .9, 6, seed + 40 + i, .55)
        al = am * smooth(-.25, .55, n) * np.exp(-np.maximum(Z, 0) / h) * smooth(-h * .10, h * .12, Z) * smooth(d * .92, d * 1.25, D)
        rgb = rgb * (1 - al[..., None]) + (np.array(near) * 2.6 + np.array(glow) * ph2 * 1.2) * al[..., None]
    return rgb

def shafts(k, rgb, P, pts, amount=.5, color=(.5, .95, 1.), far=600., reach=.85, dist=160.):
    """What the light does in misty air: beams between the stones."""
    w = 480; h = 270; m = lum(np.minimum(rgb, 6)) * (P['z'] > far); s = shrink(m, h, w); s = np.maximum(s - .06, 0)
    r = gaussian_filter(rays(s, pts, reach=reach, steps=60), .8); R = _up(r, k['h'], k['w']); return rgb + (R * amount * (1 - np.exp(-np.minimum(P['z'], 5e3) / dist)))[..., None] * np.array(color)

def _up(a, h, w): import cv2; return cv2.resize(a.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)

def grade(k, rgb, exposure=1., k_bloom=.08, vig=.45, floor=(.55, 1., .35), tint=(1., 1., 1.), sat=1.05, contrast=1.06, grain=.006, thr=1., top=0.):
    """floor=(from, to, how bright at the bottom) keeps the ground quiet where the words sit."""
    x, y = frame(k); im = bloom(np.maximum(rgb, 0), k_bloom, thr=thr) * exposure * np.array(tint)
    v = 1 - vig * smooth(.35, .85, np.hypot((x - .5) * 1.0, (y - .45) * .8)); f = 1 - (1 - floor[2]) * smooth(floor[0], floor[1], y); t = 1 - top * smooth(.12, 0, y)
    c = srgb(aces(im * (v * f * t)[..., None])); L = lum(c)[..., None]; c = L + (c - L) * sat; c = np.clip(c, 0, 1); c = np.where(c < .35, .35 * (np.clip(c, 0, 1) / .35) ** contrast, c)
    c = c + np.random.default_rng(1).normal(0, grain, c.shape[:2])[..., None]; c = np.maximum(c, np.array([5, 9, 15]) / 255 * .8); return np.clip(c, 0, 1)

def write(k, pid, c, P, light, out, cap=440, d0=60.):
    os.makedirs(f'{out}/p', exist_ok=True); im = Image.fromarray((c * 255 + .5).astype(np.uint8)); f = f'{out}/p/{pid}.webp'
    for q in range(90, 40, -4):
        im.save(f, quality=q, method=6)
        if os.path.getsize(f) < cap * 1024: break
    D = np.minimum(P['z'], 1e6); dep = np.where(P['z'] > 1.5e4, 0, 1 / (1 + (D / d0) ** .85)); lo, hi = np.percentile(dep[dep > 0], [1, 99.5]) if (dep > 0).any() else (0, 1)
    dep = np.where(dep > 0, .08 + .92 * np.clip((dep - lo) / (hi - lo), 0, 1), 0); m = np.concatenate([shrink(dep, 540, 960), shrink(np.clip(light, 0, 1), 540, 960)], 1)
    Image.fromarray((np.clip(m, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{out}/p/{pid}-map.webp', quality=88, method=6)
    im.resize((1280, 720), Image.LANCZOS).save(f'{out}/{pid}.jpg', quality=88)

def write_fg(k, pid, F, out, exposure=1., tint=(1, 1, 1)):
    a = F['a'][..., None]; c = srgb(aces(F['rgb'] / np.maximum(a, 1e-3) * exposure * np.array(tint))); q = np.concatenate([c, a], -1); Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{out}/p/{pid}-fg.webp', quality=80, method=6)
