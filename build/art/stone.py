"""Stone carved out of distance fields: monoliths, rocks, floating islands, arches."""
import numpy as np
from noise import fbm, ridged, value, cells, smooth

class Field:
    """A block of space sampled on a grid; negative is inside the stone."""
    def __init__(s, lo, hi, vox):
        s.lo = np.array(lo, float); s.vox = vox
        s.n = np.maximum(4, np.ceil((np.array(hi, float) - s.lo) / vox).astype(int) + 1)
        ax = [s.lo[k] + np.arange(s.n[k]) * vox for k in range(3)]
        s.ax = ax
        s.P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32)
        s.d = np.full(s.n, 1e3, np.float32); s.base = None

    def near(s, k=1.):  # only the shell matters, so noise is worked out there alone
        return np.abs(s.d) < k

    def shift(s, fn, k):
        """Push the surface by fn(points) (up to about k metres)."""
        m = s.near(k * 1.6 + 2 * s.vox); s.d[m] += fn(s.P[m])

    def keep(s): s.base = s.d.copy()

    def chip(s, c, size, R):
        """Take a turned box out of the stone: a flat, broken facet."""
        r = float(np.linalg.norm(size)); a = np.maximum(0, np.floor((c - r - s.lo) / s.vox).astype(int)); b = np.minimum(s.n, np.ceil((c + r - s.lo) / s.vox).astype(int) + 1)
        if (b <= a).any(): return
        w = tuple(slice(a[k], b[k]) for k in range(3))
        q = np.abs((s.P[w] - c) @ R.T) - size
        d = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0)
        s.d[w] = np.maximum(s.d[w], -d)

    def mesh(s, name, attr=True):
        import bpy
        from skimage.measure import marching_cubes
        d = s.d.copy()
        for k in range(3):  # close the shape at the edge of the grid
            i = [slice(None)] * 3; i[k] = 0; d[tuple(i)] = np.maximum(d[tuple(i)], s.vox * .5); i[k] = -1; d[tuple(i)] = np.maximum(d[tuple(i)], s.vox * .5)
        if d.min() >= 0: return None
        v, f, _, _ = marching_cubes(d, 0, spacing=(s.vox,) * 3)
        me = from_arrays(name, v + s.lo, f[:, ::-1])
        if attr and s.base is not None:
            from scipy.ndimage import map_coordinates
            w = np.clip(-map_coordinates(s.base, (v / s.vox).T, order=1), 0, 5)
            a = me.attributes.new('worn', 'FLOAT', 'POINT'); a.data.foreach_set('value', w.astype(np.float32))
        return me

def from_arrays(name, v, f):
    import bpy
    me = bpy.data.meshes.new(name); n = f.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, np.float32).ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.astype(np.int32).ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, n, dtype=np.int32))
    me.update(calc_edges=True); me.validate()
    me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); return me

def rot(rng, k=1.):
    a = rng.normal(size=3); a /= np.linalg.norm(a); t = rng.uniform(-np.pi, np.pi) * k
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K

def box(P, c, h):
    q = np.abs(P - np.array(c, np.float32)) - np.array(h, np.float32)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0)

def bend(z, H, k):  # the signature of this world: a tall line that is never quite straight
    t = z / H; return k * (np.sin(t * 3.0 + .4) * .7 + np.sin(t * 7.1 + 1.3) * .22 - .3)

def monolith(name, seed=0, W=8., D=11., H=58., vox=.2, split=(.42, 1.), gap=1.3, broken=None, lift=4., lean=0., wear=1., plinth=True, part='all'):
    """A cloven standing stone. W is what faces you, D runs along the avenue. broken: height (0..1) where the top has come off and hangs in the air."""
    r = np.random.default_rng(seed); m = 3.2
    lo, hi = (-W / 2 - m, -D / 2 - m, -4), (W / 2 + m, D / 2 + m, H + 5)
    if part == 'top': lo = (lo[0], lo[1], H * broken - 6)
    if part == 'low': hi = (hi[0], hi[1], H * broken + 8)
    F = Field(lo, hi, vox); P = F.P; x, y, z = P[..., 0], P[..., 1], P[..., 2]; t = np.clip(z / H, 0, 1)
    tw, td = W / 2 * (1 - .17 * t), D / 2 * (1 - .22 * t)
    d = np.maximum(np.abs(x) - tw, np.abs(y) - td)
    d = np.maximum(d, (np.abs(x) / tw * W / 2 + np.abs(y) / td * D / 2 - (W + D) / 2 + 1.1) * .7)  # cut corners
    slope = r.uniform(.35, .75) * r.choice([-1, 1]); d = np.maximum(d, (z - H + 2.5 + (x * slope + y * .18)) * .8)  # sloping crown
    if split:
        b = bend(z, H, W * .10); g = gap * .5 * np.clip((z / H - split[0]) / (split[1] - split[0]), 0, 1) ** .7
        d = np.maximum(d, np.where(z > H * split[0], g - np.abs(x - b), -9))
    rec = (np.abs(x) < tw * .66) & (z > H * .06) & (z < H * .9)  # a sunken face
    d = np.maximum(d, np.where(rec, np.abs(y) - td + .45, -9))
    rec = (np.abs(y) < td * .7) & (z > H * .06) & (z < H * .86)
    d = np.maximum(d, np.where(rec, np.abs(x) - tw + .5, -9))
    F.d = d.astype(np.float32); hz = []; h = r.uniform(4, 6)
    while h < H * .96: hz.append(h); h += r.uniform(3.6, 8.5)
    for h in hz:  # courses: the giants it is built from
        k = np.abs(z - h - r.normal(0, .02) * x) - .11; F.d = np.maximum(F.d, np.where(k < .3, -np.maximum(k, -(F.d + .42)), -9))
    if plinth:
        for i, (e, a, b) in enumerate([(2.6, -4, .7), (1.8, 0, 1.5), (1.0, 1, 2.4)]): F.d = np.minimum(F.d, box(P, (0, 0, (a + b) / 2), (W / 2 + e, D / 2 + e, (b - a) / 2)))
    F.keep()
    if broken:
        zc = H * broken; n = np.array([r.uniform(-.45, .45), r.uniform(-.2, .2), 1.]); n /= np.linalg.norm(n)
        c = P @ n.astype(np.float32) - zc * n[2] + fbm(P * .22, 4, seed + 5) * 2.2 + (ridged(P * .5, 3, seed + 8) - .4) * .9
        F.d = np.maximum(F.d, -c if part == 'top' else c)
    N = int(150 * wear)
    for i in range(N):  # broken edges, more of them near the ground, the crown and the split
        zz = r.choice([r.uniform(0, H), r.uniform(0, 10), r.uniform(H * .8, H), H * (broken or .5) + r.normal(0, 3)]); tt = np.clip(zz / H, 0, 1); a, b = W / 2 * (1 - .17 * tt), D / 2 * (1 - .22 * tt)
        s = r.lognormal(-.35, .6) * .8; k = r.random()
        if split and k < .22 and zz > H * split[0]: c = np.array([bend(zz, H, W * .1) + r.choice([-1, 1]) * gap * .4, r.choice([-1, 1]) * b, zz])
        elif k < .85: c = np.array([r.choice([-1, 1]) * a, r.choice([-1, 1]) * b, zz])
        else: c = np.array([r.uniform(-a, a), r.choice([-1, 1]) * b, H - 2.5 + r.normal(0, .6)])
        F.chip(c, np.array([s, s * r.uniform(.6, 1.6), s * r.uniform(.8, 3.2)]) * .8, rot(r, .35))
    F.shift(lambda p: fbm(p * [.16, .16, .1], 4, seed + 20) * .28 + np.clip(ridged(p * [.45, .45, .28], 3, seed + 30) - .55, 0, 1) * .55, 1.)
    F.shift(lambda p: fbm(p * .9, 3, seed + 40) * .1, .3)
    return F.mesh(name)

def rock(name, seed=0, size=(4, 4, 3), vox=None, cuts=16, rough=1.):
    """A boulder: a ball cut flat many times, then weathered."""
    r = np.random.default_rng(seed); size = np.array(size, float); vox = vox or float(size.max()) / 34
    F = Field(-size * 1.25, size * 1.25, vox); q = F.P / size.astype(np.float32); s = float(size.min())
    d = np.linalg.norm(q, axis=-1) - 1
    for i in range(cuts):
        n = r.normal(size=3); n /= np.linalg.norm(n); d = np.maximum(d, q @ n.astype(np.float32) - r.uniform(.52, .9))
    F.d = (d * s).astype(np.float32); F.keep()
    k = 3.2 / size.max()
    F.shift(lambda p: fbm(p * k, 5, seed + 3) * .14 * s * rough + np.clip(ridged(p * k * 1.7, 4, seed + 9) - .5, 0, 1) * .3 * s * rough, .4 * s)
    return F.mesh(name)

def slab(name, seed=0, size=(3, 2, .6), vox=.08, chips=40):
    """A laid stone: flat, square once, chipped since."""
    r = np.random.default_rng(seed); h = np.array(size) / 2; F = Field(-h - .4, h + .4, vox); F.d = box(F.P, (0, 0, 0), h).astype(np.float32); F.keep()
    for i in range(chips):
        c = h * r.choice([-1, 1], 3); k = r.integers(0, 2); c[k] = r.uniform(-h[k], h[k]); c[2] = h[2]; s = r.lognormal(-2.3, .5) * size[0] / 2; F.chip(c, np.array([s, s * r.uniform(.6, 1.6), s * r.uniform(.4, 1)]), rot(r, .3))
    F.shift(lambda p: fbm(p * .7, 4, seed) * .07 + fbm(p * 4, 3, seed + 3) * .025, .12); return F.mesh(name)

def island(name, seed=0, R=40., up=8., down=55., vox=1.1):
    """A piece of broken land: ragged on top, a hanging root of rock underneath."""
    F = Field((-R * 1.35, -R * 1.35, -down * 1.15), (R * 1.35, R * 1.35, up * 3.2), vox); P = F.P; x, y, z = P[..., 0], P[..., 1], P[..., 2]
    ang = np.stack([x, y, z * 0], -1); rad = np.hypot(x, y)
    edge = R * (1 + .28 * fbm(ang * (2.2 / R), 4, seed)); h = np.clip(-z / down, 0, 1)
    prof = edge * (1 - h) ** .62 * (1 - .15 * np.sin(h * 14 + rad * .08))
    top = up * (.25 + 1.6 * ridged(ang * (1.7 / R) + 3, 4, seed + 4, .4)) * np.clip(1.25 - rad / edge, 0, 1)
    d = np.maximum((rad - prof) * .6, (z - top) * .7)
    F.d = d.astype(np.float32); F.keep(); q = np.array([1, 1, .33], np.float32)
    F.shift(lambda p: (.38 - ridged(p * q * (2.6 / R), 6, seed + 11, .45)) * R * .34 + fbm(p * (9 / R), 4, seed + 12) * R * .05, R * .25)
    F.shift(lambda p: np.sin(p[:, 2] * (55 / down) + fbm(p * (3 / R), 3, seed + 2) * 4) * R * .016 + (.4 - ridged(p * q * (12 / R), 4, seed + 15)) * R * .06, R * .07)
    def crag(p): a, b = cells(p * np.array([1, 1, .45], np.float32) * (7 / R) + fbm(p * (6 / R), 3, seed + 21)[..., None] * .5, seed + 22); return (.42 - (b - a)) * R * .07
    F.shift(crag, R * .06); F.shift(lambda p: fbm(p * (26 / R), 4, seed + 23) * R * .022, R * .03)
    from scipy.ndimage import label  # crumbs that came loose are dropped
    L, n = label(F.d < 0); F.d[(L != np.bincount(L[L > 0]).argmax()) & (F.d < 0)] = F.vox if n else 0
    return F.mesh(name)

def land(name, fn, x, y, n):
    """A height field: fn(X, Y) -> Z."""
    X, Y = np.meshgrid(np.linspace(*x, n[0]), np.linspace(*y, n[1]), indexing='ij'); Z = fn(X, Y)
    v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n[0] * n[1]).reshape(n)
    f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    return from_arrays(name, v, f)

def crag(F, R, seed=0, k=1., z=.33):
    """Weathering for big rock: buttresses, broken faces, beds and grit. R is the size of the largest features."""
    q = np.array([1, 1, z], np.float32)
    F.shift(lambda p: (.36 - ridged(p * q * (1.3 / R), 6, seed + 11, .47)) * R * .5 * k, R * .4 * k)
    F.shift(lambda p: np.sin(p[:, 2] * (9 / R) + fbm(p * (1.2 / R), 3, seed + 2) * 5) * R * .018 * k + (.4 - ridged(p * q * (5 / R), 4, seed + 15)) * R * .09 * k, R * .1 * k)
    def f(p): a, b = cells(p * q * (4.5 / R) + fbm(p * (4 / R), 3, seed + 21)[..., None] * .5, seed + 22); return (.42 - (b - a)) * R * .10 * k
    F.shift(f, R * .08 * k); F.shift(lambda p: fbm(p * (16 / R), 4, seed + 23) * R * .03 * k, R * .04 * k)

def carve(name, lo, hi, vox, fn, R, seed=0, k=1., z=.33, whole=True):
    """Any shape, fn(x, y, z) -> distance, given the look of old rock."""
    F = Field(lo, hi, vox); P = F.P; F.d = np.asarray(fn(P[..., 0], P[..., 1], P[..., 2]), np.float32); F.keep(); crag(F, R, seed, k, z)
    if whole:
        from scipy.ndimage import label
        L, n = label(F.d < 0)
        if n > 1: F.d[(L != np.bincount(L[L > 0]).argmax()) & (F.d < 0)] = F.vox
    return F.mesh(name)

def attr(me, name, v): a = me.attributes.new(name, 'FLOAT', 'POINT'); a.data.foreach_set('value', np.asarray(v, np.float32).ravel()); return me

def tubes(name, lines, n=9):
    """Round limbs: lines = [(points (m,3), radii (m,))]."""
    V, Fc, o = [], [], 0; a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    for p, r in lines:
        p = np.asarray(p, float); m = len(p); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
        ref = np.where(np.abs(t[:, 2:3]) > .9, [[1., 0, 0]], [[0, 0, 1.]]); s = np.cross(t, ref); s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-9
        for i in range(1, m): s[i] = s[i - 1] - t[i] * (s[i - 1] @ t[i]); s[i] /= np.linalg.norm(s[i]) + 1e-9
        b = np.cross(t, s); V.append((p[:, None] + (np.cos(a)[None, :, None] * s[:, None] + np.sin(a)[None, :, None] * b[:, None]) * np.asarray(r)[:, None, None]).reshape(-1, 3))
        i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); k = (j + 1) % n; Fc.append(np.stack([i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j], -1).reshape(-1, 4) + o); o += m * n
    return from_arrays(name, np.concatenate(V), np.concatenate(Fc))

def tree(seed=0, H=20., r=1., levels=5, spread=.75, gnarl=.35, up=.25, first=.35, kids=3, roots=0):
    """Grows a tree; returns its limbs and where the twigs end."""
    g = np.random.default_rng(seed); L, tips = [], []
    def grow(p, d, ln, rr, lv):
        m = 7 if lv else 14; P = [p]; q = p.copy(); e = d.copy()
        for i in range(m - 1): e = e + g.normal(0, gnarl * .45, 3) + [0, 0, up * .16]; e /= np.linalg.norm(e); q = q + e * ln / (m - 1); P.append(q.copy())
        t = np.linspace(0, 1, m); R = rr * (1 - .55 * t) * (1 + (1.3 * np.exp(-t * 9) if lv == 0 else 0)); L.append((np.array(P), R))
        if lv >= levels: tips.append(q); return
        for c in range(kids + (lv == 0) * 2):
            f = g.uniform(first if lv == 0 else .35, 1); j = min(m - 2, int(f * (m - 1))); b = np.array(P[j]) + (np.array(P[j + 1]) - P[j]) * (f * (m - 1) - j)
            a = g.normal(size=3); a -= e * (a @ e); a /= np.linalg.norm(a); n = e * (1 - spread) + a * spread; n /= np.linalg.norm(n); grow(b, n, ln * g.uniform(.5, .78), rr * (1 - .55 * f) * g.uniform(.45, .7), lv + 1)
        if lv: tips.append(q)
    grow(np.zeros(3), np.array([g.normal(0, .08), g.normal(0, .08), 1.]), H, r, 0)
    for i in range(roots):
        a = i / roots * 6.283 + g.normal(0, .25); t = np.linspace(0, 1, 12); w = np.cumsum(g.normal(0, .12, 12)); ln = H * g.uniform(.18, .38)
        L.append((np.stack([np.cos(a + w) * t * ln, np.sin(a + w) * t * ln, r * 1.3 * np.exp(-t * 5) - t * r * .5], -1), r * .55 * (1 - .75 * t)))
    return tubes('tree', L), np.array(tips)

def leaves(tips, n, blob, size, seed=0, flat=.6):
    """Foliage: n small blades scattered round the twig ends."""
    g = np.random.default_rng(seed); c = tips[g.integers(0, len(tips), n)] + g.normal(size=(n, 3)) * [blob, blob, blob * flat]; a = g.normal(size=(n, 3)); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(a, g.normal(size=(n, 3))); b /= np.linalg.norm(b, axis=1, keepdims=True)
    s = size * g.lognormal(0, .35, (n, 1)); V = np.stack([c - a * s, c + b * s * .45, c + a * s, c - b * s * .45], 1).reshape(-1, 3); return from_arrays('leaves', V, np.arange(n * 4).reshape(-1, 4))

def crystal(name, seed=0, n=1, H=10., r=1.6, lean=.35, facets=6):
    """A cluster of long faceted shards growing from one root."""
    g = np.random.default_rng(seed); V, Fc, o = [], [], 0
    for i in range(n):
        h = H * (1 if i == 0 else g.uniform(.25, .8)); w = r * (h / H) ** .7 * g.uniform(.7, 1.1); a = np.linspace(0, 6.283, facets, endpoint=False) + g.uniform(0, 6); rr = w * g.uniform(.75, 1.2, facets); d = np.array([g.normal(0, lean) * (i > 0), g.normal(0, lean) * (i > 0), 1]); d /= np.linalg.norm(d)
        x = np.cross(d, [0, 1, 0]); x /= np.linalg.norm(x); y = np.cross(d, x); ring = np.cos(a)[:, None] * x * rr[:, None] + np.sin(a)[:, None] * y * rr[:, None]; b = np.array([g.normal(0, r * .7), g.normal(0, r * .7), 0]) * (i > 0)
        top = h * g.uniform(.68, .86, facets); tip = b + d * h + x * w * g.normal(0, .3); v = np.concatenate([b + ring * .8 - d * h * .1, b + ring + d * top[:, None], [tip]]); V.append(v)
        for j in range(facets): k = (j + 1) % facets; Fc += [[o + j, o + k, o + facets + k], [o + j, o + facets + k, o + facets + j], [o + facets + j, o + facets + k, o + 2 * facets]]
        o += len(v)
    me = from_arrays(name, np.concatenate(V), np.array(Fc)); me.polygons.foreach_set('use_smooth', np.zeros(len(Fc), bool)); return me

def ring(name, R, w, h, a0=0., a1=6.2832, seed=0, vox=.4, chips=50):
    """Part of a great stone ring standing in the x-z plane: R radius, w across the band, h deep."""
    g = np.random.default_rng(seed); a = np.linspace(a0, a1, 200); px, pz = np.cos(a), np.sin(a); m = w * 1.2
    lo = ((px * R).min() - m, -h * .5 - 1, (pz * R).min() - m); hi = ((px * R).max() + m, h * .5 + 1, (pz * R).max() + m)
    F = Field(lo, hi, vox); x, y, z = F.P[..., 0], F.P[..., 1], F.P[..., 2]; r = np.hypot(x, z); mid = (a0 + a1) / 2; an = np.abs((np.arctan2(z, x) - mid + np.pi) % (2 * np.pi) - np.pi); half = (a1 - a0) / 2
    d = np.maximum(np.abs(r - R) - w / 2, np.abs(y) - h / 2); d = np.maximum(d, np.where(np.abs(r - R) < w * .3, np.abs(y) - h / 2 + h * .08, -9))
    if half < 3.1: d = np.maximum(d, (an - half) * r + fbm(F.P * (.9 / w), 4, seed) * w * .5)
    F.d = d.astype(np.float32); F.keep()
    for i in range(chips): t = g.uniform(a0, a1); e = R + g.choice([-1, 1]) * w / 2; s = g.lognormal(-.4, .5) * w * .14; F.chip(np.array([np.cos(t) * e, g.choice([-1, 1]) * h / 2, np.sin(t) * e]), np.array([s, s, s * 1.6]), rot(g, .5))
    F.shift(lambda p: fbm(p * (1.1 / w), 4, seed + 4) * w * .035 + np.clip(ridged(p * (2. / w), 3, seed + 5) - .55, 0, 1) * w * .08, w * .1); return F.mesh(name)

def grid(x, y, n): return np.meshgrid(np.linspace(*x, n[0]), np.linspace(*y, n[1]), indexing='ij')

def verts(me): v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); return v.reshape(-1, 3)

def firs(P, h, seed=0, n=6):
    """A far forest: thousands of little pointed trees standing at P."""
    g = np.random.default_rng(seed); m = len(P); H = h * g.lognormal(0, .3, m); a = np.linspace(0, 6.283, n, endpoint=False)[None] + g.uniform(0, 6, (m, 1)); w = H * .24
    base = np.stack([P[:, :1] + np.cos(a) * w[:, None], P[:, 1:2] + np.sin(a) * w[:, None], np.repeat(P[:, 2:], n, 1)], -1); tip = P + np.stack([H * 0, H * 0, H], -1)
    V = np.concatenate([base, tip[:, None]], 1).reshape(-1, 3); i = np.arange(m)[:, None] * (n + 1); j = np.arange(n)[None]; return from_arrays('firs', V, np.stack([i + j, i + (j + 1) % n, np.broadcast_to(i + n, (m, n))], -1).reshape(-1, 3))

def path_dist(X, Y, pts):
    """How far each spot is from a wandering line."""
    d = np.full(X.shape, 1e9, np.float32); p = np.asarray(pts, float)
    for a, b in zip(p[:-1], p[1:]): v = b - a; t = np.clip(((X - a[0]) * v[0] + (Y - a[1]) * v[1]) / (v @ v), 0, 1); d = np.minimum(d, np.hypot(X - a[0] - t * v[0], Y - a[1] - t * v[1]))
    return d

def basalt(name, x, y, r, top, seed=0, foot=-3.):
    """A wall of six-sided columns, as cooled lava makes; top(X, Y) says how high each stands."""
    g = np.random.default_rng(seed); dx, dy = r * 1.5, r * 1.732; V, Fc, o = [], [], 0; a = np.arange(6) / 6 * 6.2832
    for i in range(int((x[1] - x[0]) / dx)):
        for j in range(int((y[1] - y[0]) / dy)):
            cx, cy = x[0] + i * dx + g.normal(0, r * .05), y[0] + (j + (i % 2) * .5) * dy; h = top(cx, cy)
            if h <= foot + .5: continue
            h += g.normal(0, r * .55); rr = r * .985 * g.uniform(.93, 1.); tilt = g.normal(0, r * .12, 2); c, s = np.cos(a) * rr, np.sin(a) * rr; zs = [foot, h - r * .16, h]; ins = [1, 1, .84]
            for z, q in zip(zs, ins): V.append(np.stack([cx + c * q, cy + s * q, z + (c * tilt[0] + s * tilt[1]) / rr * (z > foot)], -1))
            V.append([[cx, cy, h]])
            for l in range(2):
                for k in range(6): m = (k + 1) % 6; p, q_ = o + l * 6, o + l * 6 + 6; Fc += [[p + k, p + m, q_ + m], [p + k, q_ + m, q_ + k]]
            for k in range(6): Fc.append([o + 12 + k, o + 12 + (k + 1) % 6, o + 18])
            o += 19
    me = from_arrays(name, np.concatenate(V), np.array(Fc)); me.polygons.foreach_set('use_smooth', np.zeros(len(Fc), bool)); return me

def gear(name, R, w, teeth=24, seed=0, vox=.2, spokes=6):
    """A great cog lying in the x-z plane."""
    F = Field((-R * 1.12, -w, -R * 1.12), (R * 1.12, w, R * 1.12), vox); x, y, z = F.P[..., 0], F.P[..., 1], F.P[..., 2]; r = np.hypot(x, z); a = np.arctan2(z, x); t = np.cos(a * teeth); rim = R * (1 + .035 * np.clip(t * 3.2, -1, 1))
    d = np.maximum(r - rim, R * .80 - r); hub = np.maximum(r - R * .24, R * .10 - r); an = (a * spokes / 6.2832 + .5) % 1 - .5; sp = np.maximum(np.abs(an) * 6.2832 / spokes * r - R * .045 * (1.5 - r / R * .7), r - R * .85); d = np.minimum(d, np.minimum(hub, np.maximum(sp, R * .12 - r)))
    d = np.maximum(d, np.abs(y) - w * .5 * np.where((r > R * .84) & (r < R * .93), .72, np.where(r < R * .8, .6, 1.))); F.d = d.astype(np.float32); F.keep(); g = np.random.default_rng(seed)
    for i in range(40): q = g.uniform(0, 6.283); s = g.lognormal(-.7, .5) * R * .02; F.chip(np.array([np.cos(q) * R * 1.03, g.choice([-1, 1]) * w * .5, np.sin(q) * R * 1.03]), np.array([s, s, s * 1.5]), rot(g, .5))
    F.shift(lambda p: fbm(p * (6 / R), 4, seed) * R * .005, R * .01); return F.mesh(name)

def chain(name, n, L=1.6, r=.16, sag=0.):
    """n links hanging one from the next."""
    V = []; t = np.linspace(0, 6.2832, 21)
    for i in range(n):
        z = -i * (L - 2.2 * r); u, v = np.cos(t) * L * .30, np.sin(t) * L * .5; V.append((np.stack([u, u * 0, v + z], -1) if i % 2 else np.stack([u * 0, u, v + z], -1), np.full(21, r)))
    return tubes(name, V, 8)

def thorn(seed, pts, r, spikes=22):
    """A long black bramble following pts, set with hooks."""
    from scipy.interpolate import CubicSpline
    g = np.random.default_rng(seed); p = np.asarray(pts, float); u = np.linspace(0, len(p) - 1, 60); C = CubicSpline(np.arange(len(p)), p); c = C(u) + np.stack([np.sin(u * 5 + seed), np.cos(u * 4), np.sin(u * 6)], -1) * r * .5; R = r * (1 - .93 * (u / u[-1]) ** 1.4); L = [(c, R)]; tg = np.gradient(c, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True)
    for i in range(spikes): j = g.integers(3, 54); a = g.normal(size=3); a -= tg[j] * (a @ tg[j]); a /= np.linalg.norm(a); s = np.linspace(0, 1, 7)[:, None]; l = R[j] * g.uniform(2.2, 4.8) + r * .12; L.append((c[j] + a * s * l + tg[j] * s ** 2 * l * .7, R[j] * .55 * (1 - s[:, 0]) ** 1.2 + .004))
    return tubes('thorn', L, 10)

def billow(x, y, l, seed=0, n=5):
    """The tops of clouds: heaps upon heaps of round heads."""
    p = np.stack([x / l, y / l, x * 0 + seed], -1).astype(np.float32); p = p + np.stack([fbm(p * .7, 3, seed), fbm(p * .7 + 9, 3, seed + 1), x * 0], -1) * .8; s = 0; a = 1.
    for i in range(n): d, _ = cells(p, seed + i * 11); s = s + a * np.sqrt(np.clip(1 - (d / .95) ** 2, 0, 1)); a *= .46; p = p * 2.13 + 5.7
    return s
