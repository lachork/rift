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
