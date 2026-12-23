"""Seeded gradient-like noise in numpy, for carving stone and painting skies."""
import numpy as np
from functools import lru_cache

@lru_cache(maxsize=64)
def _lat(seed, n=32):
    return np.random.default_rng(seed).random((n, n, n), dtype=np.float32)

def value(p, seed=0):
    """Smooth 3D noise -1..1; p is (...,3) and one unit is one cell."""
    L = _lat(seed); n = L.shape[0]
    p = np.asarray(p, np.float32); i = np.floor(p).astype(np.int32); f = p - i
    f = f * f * f * (f * (f * 6 - 15) + 10)
    i &= n - 1; j = (i + 1) & (n - 1)
    x0, y0, z0 = i[..., 0], i[..., 1], i[..., 2]; x1, y1, z1 = j[..., 0], j[..., 1], j[..., 2]
    fx, fy, fz = f[..., 0], f[..., 1], f[..., 2]
    a = L[x0, y0, z0] * (1 - fx) + L[x1, y0, z0] * fx
    b = L[x0, y1, z0] * (1 - fx) + L[x1, y1, z0] * fx
    c = L[x0, y0, z1] * (1 - fx) + L[x1, y0, z1] * fx
    d = L[x0, y1, z1] * (1 - fx) + L[x1, y1, z1] * fx
    return ((a * (1 - fy) + b * fy) * (1 - fz) + (c * (1 - fy) + d * fy) * fz) * 2 - 1

R = np.array([[0, .8, .6], [-.8, .36, -.48], [-.6, -.48, .64]], np.float32)

def fbm(p, oct=5, seed=0, gain=.5, lac=2.02):
    p = np.asarray(p, np.float32); s = 0; a = 1; t = 0
    for o in range(oct):
        s = s + a * value(p, seed + o); t += a; a *= gain
        p = (p @ R) * lac + 7.3
    return s / t

def ridged(p, oct=5, seed=0, gain=.5, lac=2.05):
    p = np.asarray(p, np.float32); s = 0; a = 1; t = 0; w = 1
    for o in range(oct):
        v = 1 - np.abs(value(p, seed + o)) * 1.6; v = np.clip(v, 0, 1) ** 2 * w
        w = np.clip(v * 1.6, 0, 1); s = s + a * v; t += a; a *= gain
        p = (p @ R) * lac + 3.1
    return s / t

def cells(p, seed=0):
    """Distance to the nearest and second point (Worley)."""
    p = np.asarray(p, np.float32); i = np.floor(p).astype(np.int32)
    d1 = np.full(p.shape[:-1], 9., np.float32); d2 = d1.copy()
    LX, LY, LZ = _lat(seed + 91), _lat(seed + 92), _lat(seed + 93)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i + np.array([a, b, c]); k = q & 31
                o = np.stack([LX[k[..., 0], k[..., 1], k[..., 2]], LY[k[..., 0], k[..., 1], k[..., 2]], LZ[k[..., 0], k[..., 1], k[..., 2]]], -1)
                d = np.linalg.norm(q + o - p, axis=-1)
                n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); d1 = np.where(n, d, d1)
    return d1, d2

def p2(x, y, z=0.):
    x, y = np.broadcast_arrays(x, y)
    return np.stack([x, y, np.full(x.shape, z)], -1).astype(np.float32)

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
